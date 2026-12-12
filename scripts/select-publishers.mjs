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
const latest = await verifyRelease(api);
const selected = process.env.RELEASE_RUN_ID
  ? await verifyRelease(api, { runId: process.env.RELEASE_RUN_ID })
  : latest;
const eligible = await Promise.all(
  publishers.map(async ({ repo, site, domain }) => {
    if (latest.head_sha !== selected.head_sha) return null;
    if (await holdsManualRollout(api, `circumscope/${repo}`, latest))
      return null;
    return affectsPublisher(
      await currentRevision(domain),
      latest.head_sha,
      site,
    )
      ? { repo }
      : null;
  }),
);
const targets = eligible.filter(Boolean);
appendFileSync(
  process.env.GITHUB_OUTPUT,
  `release_run_id=${selected.id}\ntargets=${JSON.stringify(targets)}\n`,
);
console.log(
  `${targets.length} publishers need verified source ${selected.head_sha}.`,
);
