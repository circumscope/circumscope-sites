import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { githubApi } from './github-api.mjs';

const config = JSON.parse(
  readFileSync(new URL('../infra/domains.json', import.meta.url)),
);

export async function dispatchPublisher(api, repo, releaseRunId) {
  if (
    !config.domains.some(
      (site) => site.site !== 'inspire' && site.repo === repo,
    )
  ) {
    throw new Error('Repository is not a Circumscope publisher.');
  }
  if (!/^[1-9][0-9]*$/.test(releaseRunId ?? '')) {
    throw new Error('Expected a source release run ID.');
  }

  const workflow = `repos/circumscope/${repo}/actions/workflows/publish.yml`;
  let { state } = await api(workflow);
  if (state === 'disabled_inactivity') {
    await api(`${workflow}/enable`, { method: 'PUT' });
    ({ state } = await api(workflow));
  }
  if (state === 'disabled_manually') return { paused: true };
  if (state !== 'active')
    throw new Error(`${repo} publisher has state ${state}.`);

  const run = await api(`${workflow}/dispatches`, {
    method: 'POST',
    body: { ref: 'main', inputs: { release_run_id: releaseRunId } },
  });
  return { runId: run?.workflow_run_id };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  if (!process.env.GH_TOKEN)
    throw new Error('Missing publisher installation token.');
  const result = await dispatchPublisher(
    githubApi(process.env.GH_TOKEN),
    process.env.PUBLISHER_REPO,
    process.env.RELEASE_RUN_ID,
  );
  if (result.paused) console.log('Publisher is disabled by an operator.');
  else
    console.log(
      `Dispatched publisher workflow${result.runId ? ` (run ${result.runId})` : ''}.`,
    );
}
