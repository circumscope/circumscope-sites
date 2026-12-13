import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

export const sourceRepo = 'circumscope/circumscope-sites';
export const sourceReleases = `repos/${sourceRepo}/actions/workflows/release.yml/runs`;
const shaPattern = /^[0-9a-f]{40}$/;
const config = JSON.parse(
  readFileSync(new URL('../infra/domains.json', import.meta.url)),
);
export const publishers = config.domains.filter(
  ({ site }) => site !== 'inspire',
);

export function isAncestor(sha, ref = 'origin/main') {
  if (!shaPattern.test(sha)) return false;
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', sha, ref], {
      stdio: 'ignore',
    });
    return true;
  } catch (error) {
    if (error.status === 1 || error.status === 128) return false;
    throw error;
  }
}

function isVerified(run, ancestor) {
  return (
    run?.conclusion === 'success' &&
    run.head_branch === 'main' &&
    ['push', 'workflow_dispatch'].includes(run.event) &&
    run.head_repository?.full_name === sourceRepo &&
    ancestor(run.head_sha)
  );
}

export async function verifyRelease(
  api,
  { runId = '', sha = '', ancestor = isAncestor } = {},
) {
  if (sha && !shaPattern.test(sha))
    throw new Error('Use a complete immutable source commit.');
  if (runId && !/^[1-9][0-9]*$/.test(runId))
    throw new Error('Invalid source release run ID.');
  if (runId) {
    const run = await api(`repos/${sourceRepo}/actions/runs/${runId}`);
    if (
      !isVerified(run, ancestor) ||
      run.path !== '.github/workflows/release.yml' ||
      (sha && sha !== run.head_sha)
    ) {
      throw new Error('The run does not verify a release from source main.');
    }
    return run;
  }
  const query = `branch=main&status=success&per_page=100${sha ? `&head_sha=${sha}` : ''}`;
  const { workflow_runs: runs } = await api(`${sourceReleases}?${query}`);
  const release = runs
    .filter(
      (run) => isVerified(run, ancestor) && (!sha || run.head_sha === sha),
    )
    .reduce(
      (latest, run) =>
        !latest ||
        (latest.head_sha !== run.head_sha &&
          ancestor(latest.head_sha, run.head_sha))
          ? run
          : latest,
      null,
    );
  if (!release) throw new Error('No successful release verifies this source.');
  return release;
}

export async function currentRevision(domain) {
  try {
    const response = await fetch(`https://${domain}/source-revision.txt`, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) {
      const revision = (await response.text()).trim();
      if (shaPattern.test(revision)) return revision;
    }
  } catch {
    // Initial publication and temporary CDN errors have no usable baseline.
  }
  return '';
}

export function affectsPublisher(previous, sha, site) {
  if (!previous) return true;
  if (previous === sha || isAncestor(sha, previous)) return false;
  if (!isAncestor(previous, sha)) return true;
  const changed = execFileSync(
    'git',
    ['diff', '--name-only', '-z', previous, sha],
    { encoding: 'utf8' },
  );
  return changed
    .split('\0')
    .some(
      (path) =>
        path && (!path.startsWith('apps/') || path.startsWith(`apps/${site}/`)),
    );
}

export async function holdsManualRollout(api, repo, release, runId) {
  // Automated dispatches carry a distinct run name. Legacy manual runs have no marker.
  const base = `repos/${repo}/actions/workflows/publish.yml/runs?branch=main&event=workflow_dispatch&status=success&per_page=100`;
  for (let page = 1; page <= 10; page += 1) {
    const { workflow_runs: runs } = await api(`${base}&page=${page}`);
    const manual = runs.find(
      (run) =>
        String(run.id) !== runId &&
        !run.display_title?.startsWith('Automatic release '),
    );
    if (manual)
      return Date.parse(manual.updated_at) >= Date.parse(release.updated_at);
    if (runs.length < 100) return false;
  }
  throw new Error('Unable to verify manual rollback history.');
}
