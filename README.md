# Circumscope

**Observe everything. Wonder about anything.**

Four static websites for a personal observatory, sharing one design system:

| Application   | Purpose                                           | Domain          |
| ------------- | ------------------------------------------------- | --------------- |
| `inspire`     | Cinematic introduction and augmented awareness    | circumscope.com |
| `observe`     | Interactive simulated observatory                 | circumscope.app |
| `participate` | Community, observations and hardware              | circumscope.org |
| `engineer`    | Architecture, science and developer documentation | circumscope.dev |

## Develop

Use Node.js 22.23.4 or newer and npm. CI uses Node.js 24.

```sh
npm ci
npm run dev --workspace=@circumscope/inspire
npm run dev --workspace=@circumscope/observe
npm run dev --workspace=@circumscope/participate
npm run dev --workspace=@circumscope/engineer
```

These servers use localhost ports 4321–4324 respectively. Public cross-domain links
remain pointed at the real domains. Local development needs no service credentials.

## Verify

```sh
npm run check
npm test
npm run build
npm run test:links
npx playwright install chromium
npm run test:browser
```

The browser suite starts and stops its own preview servers, checks mobile overflow,
navigation, accessibility, search, event selection, playback, and Wonder. Screenshots
and failure traces are written to `test-results/`.

## Architecture

`apps/` owns the four sites. `packages/ui/` owns shared presentation and original
brand assets. `packages/content/` owns authored editorial content. `packages/demo/`
owns deterministic simulation state. Workspace internals are not a public SDK.

Production output is ordinary static HTML, CSS, SVG, fonts, and JavaScript under each
application's `dist/`. It can be self-hosted with directory-index and 404 support.

See the approved [design](docs/superpowers/specs/2026-12-11-circumscope-websites-design.md),
[implementation plan](docs/superpowers/plans/2026-12-11-circumscope-websites.md), and
[deployment runbook](docs/deployment.md). Published ADRs are sourced from
`packages/content/src/pages.ts`.

## Scientific honesty

Every observation in the demo is synthetic. The fixed sky projection and constellation
guides are illustrative, not calibrated. Wonder matches a small set of question topics
to authored responses in the browser. It neither calls an AI service nor sends questions
over the network. Unsupported questions receive an explicit limitation response.

## Licenses

- New source code: [MIT](LICENSE).
- New explanatory content: [CC BY 4.0](CONTENT_LICENSE.md).
- Original logos and brand assets: [reserved](packages/ui/assets/NOTICE.md).
- Fonts and dependencies: [third-party notices](THIRD_PARTY.md).

The `css-what` override pins 8.1.0 to address GHSA-4x64-245j-54h4,
GHSA-2xp8-p559-r942, and GHSA-9j36-46c5-8qff in Astro's SVG optimizer dependency tree.
Revisit the override when the upstream dependency ranges include the patched release.
