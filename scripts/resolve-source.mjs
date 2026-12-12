import { appendFileSync } from 'node:fs';
import { githubApi } from './github-api.mjs';
import {
  affectsPublisher,
  currentRevision,
  holdsManualRollout,
  publishers,
  verifyRelease,
} from './release-selection.mjs';

const api = githubApi(process.env.GH_TOKEN);
const site = publishers.find(({ site }) => site === process.env.SITE);
const repo = process.env.GITHUB_REPOSITORY;
if (!site || `circumscope/${site.repo}` !== repo) {
  throw new Error('Site does not belong to this publishing repository.');
}

const runId = process.env.RELEASE_RUN_ID || '';
const sha = process.env.REQUESTED_SHA || '';
if (runId && sha)
  throw new Error('Select a source release run or a manual commit.');
const automatic = runId || process.env.GITHUB_EVENT_NAME === 'schedule';
const release = await verifyRelease(api, { runId, sha });
let deploy = true;
if (automatic) {
  const latest = runId ? await verifyRelease(api) : release;
  deploy =
    release.head_sha === latest.head_sha &&
    !(await holdsManualRollout(api, repo, latest, process.env.GITHUB_RUN_ID)) &&
    affectsPublisher(
      await currentRevision(site.domain),
      latest.head_sha,
      site.site,
    );
}

appendFileSync(
  process.env.GITHUB_OUTPUT,
  `source_sha=${release.head_sha}\ndeploy=${deploy}\n`,
);
console.log(
  `${site.site}: ${deploy ? 'deploy' : 'skip'} at verified source ${release.head_sha}`,
);
