# Circumscope: four websites, one observatory

Status: accepted. The owner approved Option A and the licensing split, then authorized implementation and deployment. Later approved amendments are recorded below.

## Intent and established constraints

Build four polished, independently deployed initial websites that introduce Circumscope as a personal observatory and an instrument of augmented awareness. The experience extends what people notice, remember, and understand. Its voice is a curious science educator: inviting, evidence-led, and candid about uncertainty.

The user requested implementation and deployment, including GitHub Pages, custom domains, DNSimple DNS, ownership verification, and HTTPS. Their AGENTS.md requires explicit interface design approval before implementation and requires all persistent infrastructure changes to be codified and applied through CI.

Source: Obsidian `07_projects/allsky-live/circumscope-brand.md` and its six associated SVG assets, read December 11, 2026. Preserve the original artwork and brand meaning. Do not publish the internal brand document wholesale: it includes administrative and preliminary research material.

Inspection: the local workspace is empty and not a Git repository. Authenticated GitHub inspection reports zero public and zero private repositories in `circumscope`; the authenticated user is an active organization administrator. No existing Circumscope architecture needs migration. A local infrastructure project contains OpenTofu/GitHub Actions provisioning patterns, but its current credentials, state, and applicability to this organization have not been verified. DNSimple account 180391 has not yet been inspected.

## Design choice

**A — Planetarium, recommended.** Spacious cinematic storytelling on `.com`; a precise, immersive observatory on `.app`; generous editorial layouts on `.org` and `.dev`. Shared navigation and visual language connect four distinct purposes. More bespoke layout work, strongest match to the brand brief.

**B — Field guide.** The same content and functionality with a uniform, restrained editorial layout across all four domains. Easier visual maintenance and less motion, but a less cinematic introduction.

The remainder specifies A. B would retain the functional contract and replace the cinematic presentation with static editorial imagery.

## Shared visual and interaction system

- Preserve the lowercase wordmark and original observer-centered celestial-sphere geometry. The mark is not Earth and is not a calibrated scientific diagram. Use responsive arrangements of the existing symbol and wordmark; do not redesign the mark.
- Preserve Midnight `#091522`, Starlight `#DBE8EB`, Discovery `#68D5BF`, Twilight `#456580`. Twilight is structure and decoration, not small body text on Midnight. Derived accessible neutrals may support borders, disabled states, and secondary text.
- Proposed typography: locally hosted Inter for interface and prose, locally hosted IBM Plex Mono for times and scientific annotations; retain the supplied logo artwork. Preserve font licenses. Large, calm headings, readable line lengths, subtle instrument rules, and restrained teal highlights.
- Persistent shared header: symbol/wordmark linked to `.com`, then **Inspire**, **Observe**, **Participate**, **Engineer**, with the current destination clearly indicated. On narrow screens, an accessible **Menu** disclosure contains the same links. Escape closes it and returns focus to its trigger.
- Shared footer links the four domains, GitHub, accessibility information, and demo/data provenance. No invented community counts, testimonials, product availability, or hardware certifications.
- Keyboard-operable controls, visible focus, skip links, semantic headings, non-color status cues, target WCAG 2.2 AA contrast and touch targets of at least 44 CSS pixels. Support 320 px screens without horizontal page overflow, zoom, and reduced motion. Code blocks may scroll locally.
- Restrained ambient motion only; reduced-motion users receive a static composition. No essential information depends on animation, hover, canvas, or drag gestures.
- Local fonts and assets; no third-party analytics or account collection in the initial release. Privacy copy accurately acknowledges GitHub hosting rather than claiming no server logging.

## circumscope.com — Inspire

Routes: `/`, `/about/`, `/accessibility/`, `/privacy/`, and a useful 404 page.

The homepage opens with the exact tagline **Observe everything. Wonder about anything.** over a cinematic night-sky composition and a quiet horizon. Artwork is illustrative, never presented as a camera recording. The primary action **Explore the observatory** opens `.app`; **Meet Circumscope** leads into the story.

The scroll narrative connects three acts: notice a discovery, revisit its history, understand the evidence. Introduce Hindsight, Insight, and Foresight as the platform vision, explicitly distinguishing initial demo capabilities from future functionality. A featured illustrated event links into the corresponding demo event. Close with invitations to build, contribute, and explore the engineering.

The about page explains augmented awareness and the observer-centered mark without unsupported historical or commercial claims. All visible calls to action have real destinations.

## circumscope.app — Observe

Routes: `/` for the observatory, `/about-the-demo/` for provenance and limitations, plus a 404 page. No login or backend is required.

Desktop composition: compact shared navigation; persistent **Simulated observatory · Demo data** banner; large circular all-sky view with cardinal directions; an adjacent Insight/Wonder panel; Hindsight timeline beneath the viewer. On mobile, stack viewer, playback controls, event list, then details/Wonder. The viewer remains usable without opening a modal.

The dataset is one explicitly fictional observation session, pinned to a stated example location, date, and timezone. The default is paused on a selected illustrative meteor event. Dates use month names and 12-hour times with an explicit timezone. There is no misleading Live indicator.

Working controls:

- **Play / Pause**, **Previous event**, **Next event**, a labeled time slider, and playback speed choices **1× / 5× / 20×** (default 1×). Scrubbing changes the rendered scene and selected evidence; playback stops at the session end.
- Overlay switches **Horizon**, **Coordinate grid**, **Constellations**, **Event tracks**. Horizon and event tracks start enabled; other overlays start disabled. Overlays use a coherent projection and documented conventions, but are explicitly illustrative and unsuitable for scientific measurement.
- The initial viewer uses a fixed full-sky composition, without pan or zoom. Selecting an event marker or its keyboard-accessible list item selects the same event, pauses playback at it, and opens its details. No precision pointer gesture is required.
- An event list includes a meteor, a satellite-like trail, passing cloud, and an unresolved transient. Labels distinguish a scripted scenario from an identification demonstrated by a real detector.
- Insight shows **Observation**, **Interpretation**, and **Uncertainty** separately. Do not invent model confidence percentages or imply live analysis.

Wonder is a working, local, deterministic demonstration of conversational interpretation, visibly labeled **Scripted demo · No AI service connected**. It offers suggested questions and a text input with **Ask Wonder**. Supported topics return authored explanations tied to the selected sample event; unsupported questions explicitly explain the demo's limits and offer supported questions. No fake thinking delay, external transmission, or claim of unrestricted intelligence. Empty input produces an inline prompt; conversation changes are announced accessibly. This behavior requires approval as part of this design.

The provenance page explains how the scene, events, and responses were authored. Shareable `?event=<id>` links identify demo events; unknown IDs fall back to the default event with a readable notice. No location permission is requested. Essential event information remains readable if rendering fails or JavaScript is disabled; playback and Wonder clearly require JavaScript.

## circumscope.org — Participate

Routes: `/`, `/citizen-science/`, `/hardware/`, `/contribute/`, plus shared accessibility/privacy links and a 404 page.

Homepage: **A little more wonder. A lot we can discover together.** Introduce three real contribution paths: observe and document, build an observatory, improve the software.

Citizen science explains reproducible observations, timestamps, calibration, uncertainty, and responsible sharing. Include a practical observation checklist and a clearly marked example field note, without implying an active survey or scientific partnership.

Hardware describes an approachable camera/compute/storage/network architecture and build considerations. Separate an illustrative build from tested support; do not advertise a validated bill of materials without evidence.

Contributions explain local development, documentation, accessibility testing, scientific review, and bug reports. Link to the actual repositories and available issue channels after provisioning. Do not fabricate a forum, roadmap status, license, or existing community. Any reuse of existing all-sky product code requires inspection and license verification first.

Licensing proposal requiring user approval: MIT for newly authored website code; CC BY 4.0 for newly authored explanatory content; original logos and brand artwork reserved to the owner rather than included in those grants. Third-party fonts, media, and dependencies retain their own licenses and attribution. No license is applied until the user approves these terms.

## circumscope.dev — Engineer

Routes: `/`, `/getting-started/`, `/architecture/`, `/science/`, `/interfaces/`, `/deployment/`, `/decisions/`, and individual ADR pages, plus a 404 page.

Desktop: left section navigation, readable article column, right on-page contents when useful. Mobile: labeled navigation disclosure and an inline contents list. Provide local, keyboard-accessible documentation search with empty/no-result states and links to actual headings.

Document the implemented static architecture, data flow, projection and coordinate conventions, simulation limitations, accessibility approach, and independent deployment process. Distinguish current website interfaces from future production APIs. Do not publish invented endpoints or promises about the existing all-sky platform.

The interfaces page documents only interfaces actually shipped by this website project. Exact public types, fields, or new CLI surfaces discovered during implementation must be presented for separate approval before implementation, consistent with AGENTS.md. Internal module structures are builder choices.

ADRs cover shared source versus publishing boundaries, static rendering and self-hosting, demo provenance and Wonder behavior, and CI-owned infrastructure/DNS. Describe decisions as accepted only after approval.

## Proposed engineering and repository boundaries

Use Astro static generation with TypeScript, a workspace containing four applications, and shared packages for brand assets, tokens, layout/components, and demo/science utilities. Hydrate only interactive areas. Prefer framework-light browser code unless complexity justifies an isolated component framework. Pin dependencies and commit the lockfile.

Recommended repository model: public `circumscope/circumscope-sites` owns all four applications, the shared system, tests, content, and reusable build/deploy workflow. It also hosts `.com`. Three thin publishing repositories, `circumscope-app`, `circumscope-org`, and `circumscope-dev`, host the other Pages sites. Publishing repositories contain only their declared deployment configuration and the minimum metadata required to operate; they do not fork the design system.

Each publishing workflow builds its selected application from an explicit immutable source commit. Each domain has an independent deployment history and rollback. A normal source change dispatches only affected sites; a shared-system change dispatches all four. Reusable workflows keep the build and verification logic in one place. Privileged cross-repository dispatch requires a narrowly scoped CI identity provisioned as code.

Alternative: four full source repositories and a versioned shared design-system package. It gives stronger source-level independence but adds package publishing and coordinated version updates. Prefer the shared source model for this initial launch.

Static output runs on any ordinary HTTP server. Future camera recordings, analysis, and Wonder services sit behind replaceable adapters; Pages remains a demonstration, and production integration must not require secrets in browser bundles. No production API contract is introduced in this release without additional approval.

## Infrastructure and verification boundary

Declare repository creation, Pages settings, custom domains, environments/identities, and DNS records in OpenTofu or Ansible and execute changes through CI. Use remote state, locking appropriate to that backend, least-privilege credentials, and destruction guards. Do not write secret values to logs or commit them.

Before DNS changes, obtain an authenticated inventory and adopt only records explicitly owned by these sites. Preserve unrelated records, nameservers, mail, renewal, and account settings. Report conflicting existing web records before replacing them. Prefer canonical apex domains with `www` redirects where there is no conflict.

Establish domain ownership verification before public DNS cutover; configure the Pages custom domain before pointing web DNS at it. Preserve verification TXT records. Confirm certificate issuance and then enforce HTTPS through CI. Verify authoritative/public DNS, HTTPS, redirects, actual page content, and critical interactions for each domain. An issued certificate is a requirement, not an assumption based on a green workflow.

Unresolved deployment prerequisites: choose an existing CI bootstrap authority able to create the first Circumscope repository; verify organization provisioning permissions, access to DNSimple account 180391, secret delivery, and remote state. The local infrastructure project offers a pattern, not proof of current access. Inspect its current owning repository before adopting it. Do not silently extend personal infrastructure credentials into the organization.

Initial DNS check: the execution environment's default resolver returned SERVFAIL for NS queries on all four domains. This does not establish that registrations or authoritative DNS are broken. Track as unresolved: compare independent public resolvers and authoritative delegation, then inspect the authenticated DNSimple inventory before choosing any repair. No DNS changes have been made.

GitHub documents Pages ownership verification via organization settings. An automated supported route has not yet been established. Investigate provider/API capabilities; if a required step cannot be automated, report the precise blocker and request a decision. Do not substitute UI clicks for the user's IaC invariant. A blocker here must not prevent building and validating the approved websites locally.

## Completion criteria and deferred scope

All four sites must contain substantial working content and responsive layouts, with no dead controls or placeholder pages. Verify production builds; internal and cross-domain links; keyboard navigation; contrast and basic automated accessibility; representative desktop/mobile screenshots; timeline/overlay/event/Wonder behavior; deep links and 404 handling. Verify actual CI runs and all four public HTTPS destinations before claiming deployment complete.

Defer live camera integration, accounts, persistent personal journals, notifications, real-time AI, actual inference or forecasting, and backend hosting. These are product capabilities, not features to fake. Found issues must be fixed or filed in the owning repository when it exists; pending infrastructure limitations remain explicitly tracked here until they can be resolved or filed.

## Approved amendments

- Option A and the proposed licensing split are accepted.
- One-time exceptions permit gh repository creation and initial Pages enablement, custom domain bindings, and HTTPS enforcement.
- One-off DNSimple classic token creation and delivery to the source repository Actions secret is approved, including its full-account scope.
- Only GitHub ownership-verification steps may use its settings UI; DNS records and deployments run through CI.
- DNS zone activation is approved at $2/month for four zones, including the Solo query allowance and overage pricing.
- Publishers pull verified source on a 15-minute CI schedule, with manual immediate deployment/rollback, instead of requiring a cross-repository dispatch credential. Scheduling may be delayed by GitHub.
- Ansible performs additive DNS reconciliation without a remote state file; conflicting records stop changes and unrelated records remain untouched.

The runbook describes the implemented workflow and supersedes the original bootstrap prerequisites below.

## Original approval request (accepted)

Approve A or B, including the shared navigation, page map, functional demo controls, explicit scripted Wonder behavior, shared-source/four-publishing-repository approach, and the proposed licensing split (or specify different licenses). Approval permits implementation of this described surface; infrastructure automation still must satisfy the existing IaC constraints. Design decisions discovered later that change the public or operator experience return for approval.

Builder review completed: the implied but undefined zoom interaction was removed; licensing is explicitly included in the approval request. The remaining infrastructure prerequisites require investigation rather than an assumed manual workaround.

## Platform references checked

- [GitHub Pages site types and one-site-per-repository limit](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Pages domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Custom domain configuration and DNS ordering](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Astro static deployment to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
