import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { githubApi } from './github-api.mjs';
const config = JSON.parse(
  readFileSync(new URL('../infra/domains.json', import.meta.url)),
);
export async function reconcilePages(api, repo) {
  const site = config.domains.find((site) => site.repo === repo);
  if (!site) throw new Error('Repository is not a Circumscope Pages site.');
  const { domain } = site;
  const endpoint = `repos/circumscope/${repo}/pages`;
  const current = await api(endpoint);
  if (current.cname && current.cname !== domain)
    throw new Error(`${repo} has an unexpected custom domain; preserved.`);
  if (config.pages.https_enforced !== true)
    throw new Error('The Pages declaration must enforce HTTPS.');

  let settings = current;
  let changed = false;
  if (
    current.cname !== domain ||
    current.build_type !== config.pages.build_type
  ) {
    await api(endpoint, {
      method: 'PUT',
      body: { cname: domain, build_type: config.pages.build_type },
    });
    settings = await api(endpoint);
    changed = true;
  }
  if (
    settings.cname !== domain ||
    settings.protected_domain_state !== 'verified'
  ) {
    throw new Error(
      `${domain}: verify the custom domain before enforcing HTTPS.`,
    );
  }
  if (!settings.https_enforced) {
    if (settings.https_certificate?.state !== 'approved')
      throw new Error(
        `${domain}: wait for its Pages certificate before enforcing HTTPS.`,
      );
    await api(endpoint, { method: 'PUT', body: { https_enforced: true } });
    settings = await api(endpoint);
    changed = true;
  }
  if (
    settings.cname !== domain ||
    settings.build_type !== config.pages.build_type ||
    !settings.https_enforced
  ) {
    throw new Error(`${domain}: Pages did not return the declared settings.`);
  }
  return { domain, changed };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  if (!process.env.GH_TOKEN)
    throw new Error('Missing Pages settings installation token.');
  const { domain, changed } = await reconcilePages(
    githubApi(process.env.GH_TOKEN),
    process.env.PUBLISHER_REPO,
  );
  console.log(
    `${domain}: ${changed ? 'applied declared Pages settings' : 'no Pages settings changes'}.`,
  );
}
