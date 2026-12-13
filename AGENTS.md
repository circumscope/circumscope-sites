# Circumscope source repository

- This repository owns the four Astro sites, the shared design system, and the reusable release workflows. See [the README](README.md).
- Put shared UI and accessibility changes in `packages/ui/`. Keep the observatory data simulated and clearly labeled. Preserve the current analytics consent choices and verify them with the browser tests.
- Use Node.js 24 and `npm ci --ignore-scripts`. Before a release, run the checks, tests, build, link check, and browser tests documented in the README.
- Deploy through GitHub Actions. Keep publisher workflow references pinned to an immutable source revision. Follow the [deployment runbook](docs/deployment.md) for DNS, Pages, and rollback operations.
- Keep repository guidance at the repository root. Publish only the intended site output from each app's `dist/` directory.
