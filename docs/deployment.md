# Deployment and recovery

The source workspace owns the design system and all four applications. Each Pages
repository owns its deployment history and invokes the shared workflow at an
explicit automation commit. `infra/domains.json` declares the domain/repository map,
GitHub Pages addresses, ownership TXT challenges, and intended HTTPS settings.

## Release flow

1. `release.yml` on source `main` runs type checks, unit tests, all production builds,
   the link audit, and Chromium/axe checks. It then deploys Inspire.
2. Each thin publisher runs `publish.yml` on a 15-minute schedule and on manual
   workflow dispatch. It resolves a successful source release on `main`, verifies
   source ancestry, and builds only its selected app. GitHub may delay schedules;
   public repositories can have schedules disabled after 60 days without activity.
3. Application-only changes affect that application. Shared-source changes affect
   all publishers. Each artifact includes `source-revision.txt` and license notices.
4. A manually supplied `source_sha` must be a complete 40-character commit with a
   successful source release. This provides immediate deployment and rollback.
   A successful manual rollback remains until a newer source release is verified.
   Longer freezes require disabling the scheduled workflow in the publisher's
   reviewed configuration. The default blank input selects the latest verified release.

The source repository uses its own `GITHUB_TOKEN`; each publisher uses its own token.
No cross-repository write credential is needed. Publishers pin both reusable workflows
and the resolver script to the same automation revision. Review and update those pins
in the three publishing repositories when deployment logic changes. Application source
revisions advance independently of the automation pin.

## Initial bootstrap and recorded exceptions

The organization started with no repositories or CI authority. The owner explicitly
authorized one-time `gh` repository creation and Pages enablement, later extended to
custom domain bindings and HTTPS enforcement. The owner also authorized one-off
DNSimple token creation/delivery, and GitHub ownership-verification UI steps only.
These are launch exceptions, not permission for future manual infrastructure changes.

The classic DNSimple token is stored only as `DNSIMPLE_TOKEN` in this source
repository's Actions secrets. The owner explicitly approved its full-account access
because scoped tokens require a paid plan upgrade. It is never included in artifacts
or browser code. DNS activation was approved at $2/month for four zones, with the Solo
query allowance and overage pricing. No plan upgrade was made.

The initial Pages settings are declared in `infra/domains.json`. Future changes use
`pages-settings.yml` with an approved `PAGES_ADMIN_TOKEN` (Pages and Administration
write on these four repositories). That secret is intentionally not provisioned by
borrowing a developer's broader authentication. Normal deployments do not need it.

## DNS ordering and preservation

`dns.yml` runs the Ansible playbook on changes to infrastructure code or manual dispatch.
The playbook uses `infra/library/dnsimple_website.py`, with its token marked `no_log`.
API errors omit bodies and headers. Logs contain domain names and record counts only.

1. Inventory all pages of each zone's records. Refuse secondary zones or conflicts.
2. With `web_dns_enabled: false`, add only ownership TXT records and activate the
   approved zones. Confirm ownership in GitHub before proceeding.
3. Bind each custom domain to its Pages repository. Commit `web_dns_enabled: true`
   only after all four domains are verified and bound.
4. CI adds the four apex A records, four apex AAAA records, and `www` CNAME pointing
   to `circumscope.github.io`. GitHub redirects `www` to the canonical apex.
5. Wait for issued Pages certificates, enforce HTTPS, and verify live content.

The reconciler never deletes records, overwrites a destination, changes nameservers,
registration, renewal, billing configuration, mail, or unrelated TXT records. Existing
conflicting apex/`www`/ownership records stop reconciliation for that zone and require
an explicit reviewed migration. Existing matching records are adopted without changes.
Reapplying desired state is a no-op. No remote state or state-file secret storage is
needed because Ansible reads provider state each run.

## Verification and recovery

```sh
gh workflow run publish.yml --repo circumscope/circumscope-app -f source_sha=<verified-40-character-commit>
gh run list --repo circumscope/circumscope-app --workflow publish.yml
```

Use the analogous publisher for `.org` or `.dev`. For Inspire, revert the source change
through review and run the normal release workflow. Inspect workflow logs and the
published `source-revision.txt`; a green build alone is not evidence of a working domain.

Check authoritative and independent public DNS, apex and `www` HTTPS, HTTP redirects,
the page heading and static assets, custom 404 status, and the observatory interactions.
Certificate provisioning and resolver caches can lag a successful DNS workflow.

Local infrastructure validation (no credentials or external mutations):

```sh
uv run --with ansible-core==2.20.1 python -m unittest discover -s tests -p 'test_dns.py'
uv run --with ansible-core==2.20.1 ansible-playbook -i localhost, infra/dns.yml --syntax-check
actionlint .github/workflows/*.yml
```

## Self-hosting

Build with `npm run build --workspace=@circumscope/<app>` and serve that app's `dist/`
with directory indexes and its `404.html`. Copy the license notices as the reusable
workflow does. Change the app's Astro `site` URL and shared cross-domain navigation
when serving under alternative domains. There is no GitHub runtime dependency.

## Launch status

Implementation and local validation are complete except for final deployment review.
Infrastructure rollout and live verification are in progress; this section is updated
with observed results before the launch is declared complete.
