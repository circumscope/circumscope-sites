# Circumscope Websites Implementation Plan

> **For agentic workers:** Use executing-plans in this session. The user approved implementation and deployment; no additional execution-method approval is required.

**Goal:** Build, validate, and independently deploy the four approved websites.

**Architecture:** Four Astro applications consume shared UI/brand and content packages. The observatory uses a deterministic local dataset. Each publishing repository invokes a reusable workflow against a pinned source revision.

**Tech Stack:** Astro, TypeScript, npm workspaces, Playwright, axe, Ansible and GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-11-circumscope-websites-design.md`, approved Option A and licensing split.

## Global Constraints

- Preserve original SVG artwork and the four exact brand colors.
- Explicit simulated-data and scripted-Wonder labels; no live/backend claims.
- 320 px responsive layout, keyboard access, reduced motion, readable fallback.
- New code MIT, new explanatory content CC BY 4.0, brand assets reserved.
- Persistent configuration through CI. User explicitly excepted creation of the four repositories by one-off gh commands.
- Never output secrets. Verify existing DNS and preserve unrelated records.

## Review Focus

- Unknown deep-link event IDs must recover visibly without breaking playback.
- End-of-session playback and rapid event selection must remain consistent.
- Unsupported Wonder questions must not fabricate answers or transmit text.
- Small screens, no JavaScript, and keyboard-only use must retain readable content.
- Cross-repository builds must use immutable trusted source revisions; missing credentials must fail explicitly.

## Task 1: Shared foundation and editorial sites

Files: root package/config files; `packages/ui/{src,assets}`; `packages/content/src`; `apps/{inspire,participate,engineer}`; `tests/sites.spec.ts`.

Internal interfaces: Base layout accepts title/description/site; shared page data supplies title, intro, and authored sections. These are private workspace interfaces, not a published library API.

- [x] Create browser checks for expected navigation, page destinations, mobile overflow and accessibility.
- [x] Create workspace setup, original SVG assets, local fonts and approved licenses.
- [x] Implement cinematic homepage, editorial pages, searchable documentation, error pages and shared navigation.
- [x] Build all apps and validate actual browser output; inspect representative screenshots.
- [x] Commit source after checks pass.

## Task 2: Functional observatory

Files: `packages/demo/src/{session,model}.ts`, `apps/observe/src/{pages,components,scripts}`, `tests/demo.test.ts`, `tests/observatory.spec.ts`.

Internal interfaces: deterministic session entries drive selected event, playback time, rendering and authored explanations. Demo model is private, not a production API.

- [x] Write/run failing model tests for event resolution, bounded playback, empty and unsupported Wonder questions.
- [x] Implement the model and authored dataset, then run tests to green.
- [x] Implement SVG sky projection, overlays, range controls, event list, Insight and Wonder.
- [x] Verify browser interactions, keyboard operation, deep-link recovery, script-disabled fallback and axe.
- [x] Commit the working demo.

## Task 3: CI and infrastructure

Files: `.github/workflows/{checks,pages,dispatch,infrastructure}.yml`, `infra/`, `scripts/`, deployment ADR and runbook.

- [x] Define reusable selected-site build/deploy with pinned actions and immutable source revisions.
- [x] Define independent calling workflows and source-change routing.
- [x] Codify Pages, canonical domains, HTTPS and targeted DNS ownership; validate locally.
- [x] Inspect actual available CI credential names and DNSimple access without values. Surface missing access to user; do not silently borrow personal infrastructure authority.
- [x] Publish code and workflows; execute available CI. Reproduce failures locally before fixes.
- [x] Verify each domain's DNS/HTTPS/content; track any unresolved deployment blocker as an issue.

## Task 4: Final verification and review

- [x] Run type checks, model/browser/accessibility/link checks and all four production builds.
- [x] Fresh reviewer inspects the whole implementation; fix or file every finding.
- [x] Record deployment status, workflow URLs, known limits and recovery commands.

## Execution ledger

- Plan accepted by existing user instruction to proceed with approved Option A.
- Four repositories created successfully under explicit one-off gh exception.
- Owner approved additional bootstrap exceptions: initial Pages enablement/domain/HTTPS settings, one-off DNSimple token delivery, and GitHub ownership-verification UI.
- Owner approved full-account classic DNSimple token, DNS activation charges, and consumer-owned scheduled publishing.
- Shared foundation and four applications implemented; the no-JavaScript fallback test was corrected and passed against the actual paragraph.
- DNS reconciler and CI workflows implemented; activation, web cutover, and a no-op reconciliation succeeded through CI.

- Final local validation: four type checks/builds, 3 model tests, 4 DNS preservation tests, 9 browser tests, 730 link/asset checks, zero npm audit advisories, Ansible syntax and actionlint passed.
- Fresh review disposition: rollback completion race fixed and independently reproduced; satellite motion/unresolved flash implemented and regression tested; SVG targets verified at 44 CSS pixels on 320px viewport; footer target size and search JSON escaping fixed. No unaddressed reviewer findings.
- One-time Pages enablement completed for all four repositories. CI rollout follows.

- All four ownership challenges verified in GitHub; custom domains bound; certificates issued for apex and www; HTTPS enforcement enabled under the approved one-time exception.
- All four launch deployment workflows succeeded. Live HTTPS checks cover 21 content pages and four custom 404s; live controls/search/navigation verified.
- Remaining future Pages administration identity filed as https://github.com/circumscope/circumscope-sites/issues/1; normal publishing and DNS do not depend on it.

- GitHub’s public-repository schedule inactivity limit is documented and tracked as a future operating decision in https://github.com/circumscope/circumscope-sites/issues/2.
- Scheduled selection checked against real public release histories for all three publishers; each selected the latest successful source revision.
