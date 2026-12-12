import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const api = (path) =>
  JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8' }));
const source = 'circumscope/circumscope-sites';
const site = process.env.SITE;
const publisher = process.env.GITHUB_REPOSITORY;
const allowed = {
  observe: 'circumscope/circumscope-app',
  participate: 'circumscope/circumscope-org',
  engineer: 'circumscope/circumscope-dev',
};
if (allowed[site] !== publisher)
  throw new Error('Site does not belong to this publishing repository.');
const requested = process.env.REQUESTED_SHA || '';
if (requested && !/^[0-9a-f]{40}$/.test(requested))
  throw new Error('Use a complete immutable source commit.');
const runs = api(
  `repos/${source}/actions/workflows/release.yml/runs?branch=main&status=success&per_page=1${requested ? `&head_sha=${requested}` : ''}`,
).workflow_runs;
const release = runs[0];
if (!release || (requested && release.head_sha !== requested))
  throw new Error('No successful main-branch release verifies this source.');
const sha = release.head_sha;
execFileSync('git', ['merge-base', '--is-ancestor', sha, 'origin/main']);
let deploy = true;
if (process.env.GITHUB_EVENT_NAME === 'schedule') {
  const previous = api(
    `repos/${publisher}/actions/workflows/publish.yml/runs?branch=main&event=workflow_dispatch&status=success&per_page=1`,
  ).workflow_runs[0];
  // A manual rollback holds until the next newly verified source release.
  if (previous && new Date(previous.updated_at) >= new Date(release.updated_at))
    deploy = false;
  if (deploy) {
    const domains = {
      observe: 'circumscope.app',
      participate: 'circumscope.org',
      engineer: 'circumscope.dev',
    };
    let current = '';
    try {
      const response = await fetch(
        `https://${domains[site]}/source-revision.txt`,
        { signal: AbortSignal.timeout(10000) },
      );
      if (response.ok) current = (await response.text()).trim();
    } catch {
      /* Initial deployment or temporarily unavailable site: rebuild verified source. */
    }
    if (/^[0-9a-f]{40}$/.test(current)) {
      try {
        const changed = execFileSync(
          'git',
          ['diff', '--name-only', current, sha],
          { encoding: 'utf8' },
        )
          .trim()
          .split('\n')
          .filter(Boolean);
        deploy = changed.some(
          (path) =>
            !path.startsWith('apps/') || path.startsWith(`apps/${site}/`),
        );
      } catch {
        /* Unknown historic commit: rebuild instead of assuming no change. */
      }
    }
  }
}
appendFileSync(
  process.env.GITHUB_OUTPUT,
  `source_sha=${sha}\ndeploy=${deploy}\n`,
);
console.log(
  `${site}: ${deploy ? 'deploy' : 'unchanged'} at verified source ${sha}`,
);
