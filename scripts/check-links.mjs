import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const domains = {
  'circumscope.com': 'inspire',
  'circumscope.app': 'observe',
  'circumscope.org': 'participate',
  'circumscope.dev': 'engineer',
};
let checked = 0;
const failures = [];
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? walk(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      ),
    )
  ).flat();
}
for (const [domain, site] of Object.entries(domains)) {
  const root = path.resolve(`apps/${site}/dist`);
  for (const file of await walk(root)) {
    if (path.basename(file).toLowerCase() === 'agents.md') {
      failures.push(`${site}/${path.relative(root, file)}: repository guidance in site output`);
    }
    if (!file.endsWith('.html')) continue;
    const html = await readFile(file, 'utf8');
    const relative = path.relative(root, file).replace(/index.html$/, '');
    for (const match of html.matchAll(/(?:href|src)="([^"<>]+)"/g)) {
      const href = match[1].replaceAll('&amp;', '&');
      if (/^(data:|mailto:|tel:)/.test(href)) continue;
      const url = new URL(href, `https://${domain}/${relative}`);
      const destination = domains[url.hostname];
      if (!destination) continue;
      let target = path.resolve(
        `apps/${destination}/dist`,
        '.' + decodeURIComponent(url.pathname),
      );
      try {
        if ((await stat(target)).isDirectory())
          target = path.join(target, 'index.html');
        const targetData = await readFile(target);
        checked++;
        if (
          url.hash &&
          target.endsWith('.html') &&
          !targetData
            .toString()
            .includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)
        )
          failures.push(`${site}/${relative}: missing anchor ${href}`);
      } catch {
        failures.push(`${site}/${relative}: missing ${href}`);
      }
    }
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Verified ${checked} internal links and assets across all four sites.`,
  );
