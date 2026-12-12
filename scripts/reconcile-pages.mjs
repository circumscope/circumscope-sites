import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const config = JSON.parse(
  readFileSync(new URL('../infra/domains.json', import.meta.url)),
);
const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });
for (const { domain, repo } of config.domains) {
  const endpoint = `repos/circumscope/${repo}/pages`;
  const current = JSON.parse(gh(['api', endpoint]));
  if (current.cname && current.cname !== domain)
    throw new Error(`${repo} has an unexpected custom domain; preserved.`);
  if (
    current.cname !== domain ||
    current.build_type !== config.pages.build_type
  ) {
    gh([
      'api',
      '--method',
      'PUT',
      endpoint,
      '-f',
      `cname=${domain}`,
      '-f',
      `build_type=${config.pages.build_type}`,
    ]);
  }
  const updated = JSON.parse(gh(['api', endpoint]));
  if (!updated.https_enforced) {
    if (updated.https_certificate?.state !== 'approved')
      throw new Error(
        `${domain}: wait for its Pages certificate before enforcing HTTPS.`,
      );
    gh(['api', '--method', 'PUT', endpoint, '-F', 'https_enforced=true']);
  }
  console.log(`${domain}: Pages domain and HTTPS settings reconciled.`);
}
