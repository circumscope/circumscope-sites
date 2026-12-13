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
   The long-term operating decision is tracked in [issue #2](https://github.com/circumscope/circumscope-sites/issues/2).
3. Application-only changes affect that application. Shared-source changes affect
   all publishers. Each artifact includes `source-revision.txt` and license notices.
4. A manually supplied `source_sha` must be a complete 40-character commit with a
   successful source release. This provides immediate deployment and rollback.
   A successful manual rollback remains until a newer source release is verified.
   Longer freezes require disabling the scheduled workflow in the publisher's
   reviewed configuration. The default blank input selects the latest verified release.

The source repository uses its own `GITHUB_TOKEN`; each publisher uses its own token.
Publishers pin both reusable workflows and the resolver script to the same automation
revision. Review and update those pins in the three publishing repositories when
deployment logic changes. Application source revisions advance independently of the
automation pin.

### App-based publishing rollout

Keep the scheduled publisher workflows until the App passes the deployment checks.
First, update the publisher workflows from `infra/publish.yml.template` with their
approved automation revision. They accept a release run ID from source CI and validate
the source workflow, branch, result, and commit. The manual `source_sha` input still
selects a verified commit for rollback.

Run **Dispatch verified website publishers** on source `main` to retry the latest
verified release. Source CI selects affected sites. Each publisher repeats the
selection after earlier deploys finish. This preserves a recent manual rollback and
prevents an old dispatch from deploying an older release. CI enables a publisher in
the `disabled_inactivity` state. A publisher in the `disabled_manually` state stays
paused. The publisher deploys with its own `GITHUB_TOKEN`.

The dispatcher runs automatically after a successful source release on `main`.
The existing `CIRCUMSCOPE_DISPATCH_ENABLED` override can pause automatic dispatch
when set to `false` through approved infrastructure CI. Keep publisher schedules
until the live test confirms that automatic dispatch publishes the verified source
revision on all affected sites. Remove schedules through a separate review.
Do the inactivity and operator pause tests on a test workflow before removing the
schedules. Do not disable a production publisher to simulate inactivity.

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

The initial Pages settings are declared in `infra/domains.json`. The approved App
registration is in `infra/github-app-manifest.json`. Install the private App on only
the four declared repositories. Keep its key in the approved broker.

The source jobs use GitHub Actions OIDC to request installation tokens. Configure the
broker so that each `circumscope-pages-<repo>` role can read only its Pages and
Administration token, and each `circumscope-dispatch-<repo>` role can read only its
Actions token. Scope each token to its one repository. Bind each role to the source
repository ID, `refs/heads/main`, the exact workflow reference, and the audience
`circumscope-openbao`. Use a service token with a TTL of five minutes. Revoke its
leases when the job ends. Confirm that each role cannot read paths for other roles.

The enrollment CI reports a non-secret Tailscale client ID and audience. Record
both values in the reviewed `.github/actions/broker-network/action.yml` action.
The runner uses them to join Tailscale with GitHub OIDC. It then uses the
`openbao` MagicDNS name on the connected tailnet for HTTPS. The tailnet policy
permits `tag:circumscope-ci` to connect only to the broker HTTPS endpoint. A
broker connection and the seven token roles are prerequisites for live verification.
See [issue #1](https://github.com/circumscope/circumscope-sites/issues/1).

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

All four sites were deployed through GitHub Actions on December 12, 2026 UTC
(December 11 in US Eastern time). Ownership is verified for all four domains.
Certificates cover each apex and its www alias, and HTTPS enforcement is enabled.

| Site                                    | Successful launch workflow                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [Inspire](https://circumscope.com/)     | [Source release](https://github.com/circumscope/circumscope-sites/actions/runs/48927321731)        |
| [Observe](https://circumscope.app/)     | [App publisher](https://github.com/circumscope/circumscope-app/actions/runs/48927322923)           |
| [Participate](https://circumscope.org/) | [Community publisher](https://github.com/circumscope/circumscope-org/actions/runs/48927327455)     |
| [Engineer](https://circumscope.dev/)    | [Documentation publisher](https://github.com/circumscope/circumscope-dev/actions/runs/48927332022) |

DNS evidence: [ownership and activation](https://github.com/circumscope/circumscope-sites/actions/runs/48927063319),
[web records](https://github.com/circumscope/circumscope-sites/actions/runs/48927321743),
and [idempotent second application](https://github.com/circumscope/circumscope-sites/actions/runs/48927503827)
(the final run reported changed=0). Public and authoritative A, AAAA, www CNAME, and
ownership TXT records matched the committed configuration. No record deletions or
replacement operations were performed.

Local and CI checks passed: four type checks/builds, 3 model tests, 4 DNS preservation
tests, 9 browser/accessibility tests, 730 internal links/assets, and zero npm audit
advisories. All 21 content pages and four custom 404 pages were checked live over
HTTPS. Live browser checks exercised event selection, playback, overlays, Wonder,
documentation search, and the hardware contribution path. Desktop and 320-pixel
mobile screenshots were reviewed for all four homepages.

Initial HTTPS provisioning stalled after binding domains before web DNS propagation.
After verifying DNS and HTTP routing, the approved one-time gh setup exception was
used to remove and immediately restore each binding once, following GitHub’s
documented certificate recovery. Ownership TXT records stayed intact. Certificates
then issued successfully; no TLS verification was bypassed.

The source release is independently versioned from each publisher. Launch artifacts
record their exact source commit in source-revision.txt; the thin publishers initially
pin automation to 10e937dd0f660bd3c70d9dd3cdc1c2d1f87898f1.

The scheduled release selector was also exercised read-only against real release
histories for all three publishers. It selected the latest verified source revision.
The initial deployments were manual CI dispatches; timer execution is subject to
GitHub scheduling delays.

Final redirect verification passed for every domain: HTTP apex, HTTP www, and
HTTPS www each returned 301 to the canonical HTTPS apex. Previously cached HTTP
responses expired within their advertised 600-second lifetime.
