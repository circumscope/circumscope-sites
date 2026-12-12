export type Section = { id: string; title: string; html: string };
export type Page = {
  slug: string;
  title: string;
  intro: string;
  sections: Section[];
};
export const inspirePages: Page[] = [
  {
    slug: 'about',
    title: 'An instrument for your curiosity.',
    intro:
      'Circumscope is a personal observatory for the world around you. The idea is simple: help people notice more, remember what happened, and understand the evidence.',
    sections: [
      {
        id: 'awareness',
        title: 'Augmented awareness',
        html: '<p>A telescope extends how far you see. A microscope opens up the very small. Circumscope explores another direction: a richer awareness of your own surroundings.</p><p>Cameras are its eyes. Recordings are its memory. Scientific analysis and conversation are the means of making sense of what was observed. The backyard is where those pieces meet the world.</p>',
      },
      {
        id: 'questions',
        title: 'Questions before conclusions',
        html: '<p>“What was that?” deserves a careful answer. A bright streak might invite several explanations. A good observatory preserves what you saw, distinguishes a hypothesis from a measurement, and leaves room for “we don’t know yet.”</p><p>Our initial <a href="https://circumscope.app/">interactive demonstration</a> lets you explore that experience using simulated events and authored explanations. It is not a live observatory or a connected AI service.</p>',
      },
      {
        id: 'name',
        title: 'Around you. Open to discovery.',
        html: '<p>The name combines <em>circum</em>, around, and <em>skopein</em>, to observe. The mark puts the observer at the center of a conceptual celestial sphere. A teal discovery and a line of sight give the question a shape.</p><p>The sky is our starting point. Birds, weather, and other changes in the world around us belong in the longer-term vision too.</p><p><a href="https://circumscope.org/">Help shape what comes next.</a></p>',
      },
    ],
  },
  {
    slug: 'accessibility',
    title: 'Curiosity should be accessible.',
    intro:
      'The websites are designed for different screens, input methods, and motion preferences. Accessibility is part of the instrument, not an optional overlay.',
    sections: [
      {
        id: 'navigation',
        title: 'Find your way',
        html: '<p>Use the skip link to reach the main content. Every interactive control has a text label and a visible keyboard focus state. On small screens, the Menu disclosure opens the same navigation as the desktop header; Escape closes it.</p><p>The observatory offers an event list alongside the visual sky. You can select an event without finding or clicking a small point in an image. Native range controls support arrow keys.</p>',
      },
      {
        id: 'motion',
        title: 'Motion and alternatives',
        html: '<p>The simulated session starts paused. Playback is explicitly controlled by you. Reduced-motion preferences suppress decorative motion. Prose, observation details, and navigation remain readable without JavaScript; playback, search, and Wonder require it.</p><p>We target WCAG 2.2 AA. Automated checks support this work, but do not establish a comprehensive accessibility certification.</p>',
      },
      {
        id: 'feedback',
        title: 'Tell us where the experience falls short',
        html: '<p><a href="https://github.com/circumscope/circumscope-sites/issues">Report an accessibility issue</a> with the page, what you tried, what you expected, and any browser or assistive technology details you are comfortable sharing. Please omit private recordings or personal information.</p>',
      },
    ],
  },
  {
    slug: 'privacy',
    title: 'A clear view of what is happening.',
    intro:
      'Circumscope uses Google Analytics only if you allow it. The websites have no accounts or advertising trackers.',
    sections: [
      {
        id: 'demo',
        title: 'Your demo questions stay in your browser',
        html: '<p>Wonder matches questions to authored explanations locally. Your text is not sent to an AI service or stored by this application. Reloading clears the conversation. The observatory does not request your location or connect to cameras.</p><p>Event links include a sample event identifier in the URL. Avoid putting private information into URLs, because URLs may appear in browser history or hosting logs.</p>',
      },
      {
        id: 'analytics',
        title: 'Optional Google Analytics',
        html: '<p>If you select Allow, Google Analytics uses cookies to recognize browsers. It collects page visits, engagement, and basic browser and device information. Google uses your IP address to estimate your location. Page addresses exclude query strings and fragments. Referrers include only the source website address. Analytics excludes demo conversations, search terms, form entries, and link clicks. We disable Google Signals and ad personalization.</p><p>Your browser saves your choice for each Circumscope website. To change it, select Analytics preferences in that website’s footer. Decline stops Analytics on that site and removes its Analytics cookies. See <a href="https://policies.google.com/technologies/partner-sites">how Google handles data from sites that use its services</a>.</p>',
      },
      {
        id: 'hosting',
        title: 'Hosting and external links',
        html: '<p>GitHub Pages serves the websites. GitHub may record request information, including IP addresses, for security and service operation. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a>. Following external links takes you to services with their own policies.</p>',
      },
      {
        id: 'licenses',
        title: 'Open code. Clear attribution.',
        html: '<p>New website source code is licensed under MIT. Newly authored explanatory content is available under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a>; attribute Circumscope and link to the source page and license, noting changes.</p><p>The Circumscope logos and original brand artwork are reserved to their owner and excluded from these grants. Third-party fonts and dependencies retain their own licenses. Consult the <a href="https://github.com/circumscope/circumscope-sites/blob/main/THIRD_PARTY.md">repository notices</a> for details.</p>',
      },
    ],
  },
];
export const communityPages: Page[] = [
  {
    slug: 'citizen-science',
    title: 'Make a useful observation.',
    intro:
      'You do not need a dramatic discovery to contribute to science. A careful record of an ordinary event is a good place to begin.',
    sections: [
      {
        id: 'record',
        title: 'Keep the observation and its context',
        html: '<p>Start with what is visible, before deciding what it is. Record the date, time and timezone, approximate observing location, viewing direction, duration, weather, and instrument settings. Preserve the original recording alongside any crop or annotation.</p><ul><li>Check the device clock against a reliable time source.</li><li>Describe obstructions and missing coverage.</li><li>Record changes to exposure, optics, or camera position.</li><li>Keep processing steps reproducible.</li></ul>',
      },
      {
        id: 'example',
        title: 'A field note, with room for uncertainty',
        html: '<blockquote><p><strong>Illustrative field note — not a real observation.</strong><br />December 11, 2026, 9:12 PM EST. A brief streak appears in the northeast of the simulated sky. The source frames are synthetic. The scene is authored as a meteor example; no independent detection or measurement took place.</p></blockquote><p>Notice the distinction between appearance and interpretation. A useful record explains what evidence is available and what cannot be concluded from it.</p>',
      },
      {
        id: 'share',
        title: 'Share carefully and reproducibly',
        html: '<p>Before sharing camera data, check for people, neighboring properties, identifying landmarks, and embedded location metadata. Choose the least precise location that still serves the scientific purpose.</p><p>This initial project does not operate a citizen-science data submission service. Start by <a href="https://github.com/circumscope/circumscope-sites/issues">proposing a workflow or improving the guidance</a>. Choose an established research program and follow its submission requirements when contributing real observations.</p>',
      },
    ],
  },
  {
    slug: 'hardware',
    title: 'A backyard observatory, piece by piece.',
    intro:
      'An approachable instrument starts with clear responsibilities: capture, compute, remember, and connect. This is an illustrative architecture, not a certified hardware kit.',
    sections: [
      {
        id: 'capture',
        title: 'Give the instrument a view',
        html: '<p>A wide-angle camera captures a large portion of the sky; multiple cameras can extend coverage. Lens distortion, obstructions, overlap, exposure, and weather protection all affect what you can observe.</p><p>Do not assume that a camera marketed for night vision can resolve faint astronomical events. Start by evaluating real recordings. Preserve honest gaps in coverage rather than synthesizing evidence into them.</p>',
      },
      {
        id: 'compute',
        title: 'Put each responsibility in the right place',
        html: '<ul><li><strong>Capture:</strong> acquire timestamped frames with known camera settings.</li><li><strong>Compute:</strong> perform decoding, calibration, and any analysis supported by the hardware.</li><li><strong>Storage:</strong> keep recordings, metadata, and retention decisions explicit.</li><li><strong>Network:</strong> provide the bandwidth and access controls required by the cameras and viewer.</li></ul><p>Keep capture independent of the presentation layer. A future viewer should be able to consume recorded data without owning the camera configuration.</p>',
      },
      {
        id: 'build',
        title: 'Start small. Learn from the sky.',
        html: '<p>Evaluate one camera and a short recording first. Check focus, timing, condensation, power, and storage use before expanding. Outdoor installations need appropriate electrical and weather protection; follow equipment instructions and local requirements.</p><p>No particular camera or compute board is claimed as validated by these websites. Share reproducible measurements and build notes through <a href="https://github.com/circumscope/circumscope-sites/issues">the project issue tracker</a>. See the <a href="https://circumscope.dev/architecture/">software boundaries</a> before integrating a new source.</p>',
      },
    ],
  },
  {
    slug: 'contribute',
    title: 'Bring a question. Leave something clearer.',
    intro:
      'There is useful work here for observers, writers, designers, scientists, and engineers. You do not have to contribute code to improve the instrument.',
    sections: [
      {
        id: 'paths',
        title: 'Choose a contribution',
        html: '<ul><li><strong>Observe:</strong> improve the field-note checklist and explain what context makes a recording useful.</li><li><strong>Explain:</strong> review scientific descriptions, identify unsupported claims, and add authoritative references.</li><li><strong>Make accessible:</strong> try the websites with a keyboard, screen reader, or small screen and report friction.</li><li><strong>Build:</strong> improve the demo, shared components, tests, or deployment automation.</li></ul>',
      },
      {
        id: 'workflow',
        title: 'Make the next step concrete',
        html: '<p><a href="https://github.com/circumscope/circumscope-sites/issues">Open an issue</a> describing the problem, why it matters, and a small example. For design changes, discuss the proposed behavior before implementing it. For a bug, include the page, steps to reproduce, and expected result.</p><p>Pull requests should explain the behavior change and how it was checked. Keep simulated examples labeled and distinguish observation from inference. Be constructive, curious, and respectful of other contributors.</p>',
      },
      {
        id: 'local',
        title: 'Work on the websites',
        html: '<p>The four sites share one source repository. <a href="https://circumscope.dev/getting-started/">Set up local development</a>, run the relevant checks, and submit your change. Source code is MIT licensed; explanatory content is CC BY 4.0; original brand artwork is reserved.</p><p>The initial project has no separate community forum or data upload service. GitHub issues and pull requests are the available contribution channels.</p>',
      },
    ],
  },
];
export const developerPages: Page[] = [
  {
    slug: 'getting-started',
    title: 'Start with a working sky.',
    intro:
      'Run any of the four sites locally. The same static output can be served by GitHub Pages or a web server you operate.',
    sections: [
      {
        id: 'requirements',
        title: 'Get the source',
        html: '<p>Use Node.js 22.23.4 or later and npm. The lockfile pins the workspace dependency graph. No camera connection, API key, or AI account is needed.</p><pre><code>git clone https://github.com/circumscope/circumscope-sites.git\ncd circumscope-sites\nnpm ci</code></pre>',
      },
      {
        id: 'develop',
        title: 'Choose a site',
        html: '<pre><code>npm run dev --workspace=@circumscope/inspire\nnpm run dev --workspace=@circumscope/observe\nnpm run dev --workspace=@circumscope/participate\nnpm run dev --workspace=@circumscope/engineer</code></pre><p>The local servers use ports 4321 through 4324 respectively. Shared cross-domain navigation intentionally points to the public domains; open the corresponding local port to review another local site.</p>',
      },
      {
        id: 'verify',
        title: 'Check the change',
        html: '<pre><code>npm run check\nnpm test\nnpm run build\nnpm run test:links\nnpx playwright install chromium\nnpm run test:browser</code></pre><p>Production output lives under each application’s <code>dist</code> directory. The browser suite starts the four local preview servers and exercises navigation, responsive layout, accessibility, and the observatory.</p>',
      },
    ],
  },
  {
    slug: 'architecture',
    title: 'One system. Four perspectives.',
    intro:
      'Share what should stay consistent. Keep each site responsible for its own audience, content, and release.',
    sections: [
      {
        id: 'sites',
        title: 'Static at the boundary',
        html: '<p>Astro renders the pages ahead of time. The shared UI package owns brand tokens, typography, navigation, and layout. Authored content lives separately from presentation. The observatory hydrates only its interaction code.</p><pre><code>apps/\n  inspire/      → circumscope.com\n  observe/      → circumscope.app\n  participate/  → circumscope.org\n  engineer/     → circumscope.dev\npackages/\n  ui/           → shared identity and components\n  content/      → editorial and technical content\n  demo/         → simulated session and behavior</code></pre>',
      },
      {
        id: 'data',
        title: 'One observation state',
        html: '<p>A deterministic dataset feeds the sky, timeline, event list, Insight details, and Wonder explanations. Selecting an event updates the time and pauses playback. Overlay preferences change presentation without altering the evidence.</p><p>All observations in this initial release are synthetic. No frames are fetched from a camera, and no classifier or external assistant runs behind the interface.</p>',
      },
      {
        id: 'future',
        title: 'Leave the edges replaceable',
        html: '<p>A future self-hosted application can provide capture, storage, and analysis behind dedicated adapters. These websites do not define those production service contracts. The recorder should own recordings; the analysis service should own its evidence and uncertainty; the viewer should consume both.</p><p>Foresight, notifications, persistent Field Notes, and live Wonder remain future capabilities. They are not implied by the working static demo.</p>',
      },
    ],
  },
  {
    slug: 'science',
    title: 'The picture is not the measurement.',
    intro:
      'Useful scientific software makes coordinate conventions, evidence, and uncertainty visible. An attractive overlay should never imply precision it has not earned.',
    sections: [
      {
        id: 'projection',
        title: 'An observer-centered sky',
        html: '<p>The demonstration uses a circular azimuthal equidistant projection. Zenith is at the center and the horizon is at the edge. Radius is proportional to 90° minus altitude. North is at the top; east is to the right in this schematic convention. A real camera image may require a different orientation and a calibrated mapping.</p><p>For azimuth A clockwise from north and altitude h, the rendered offsets are x = r sin A and y = −r cos A, with r proportional to (90° − h). The scene and constellation guide are illustrative, not an ephemeris or a calibrated star chart.</p>',
      },
      {
        id: 'evidence',
        title: 'Separate what happened from what it means',
        html: '<p>A streak’s duration, apparent path, brightness, and repetition can inform an interpretation, but a single property does not prove an identity. Camera artifacts and missing coverage can change the picture. This demo authors its event categories rather than demonstrating a scientific detector.</p><p>The unresolved event intentionally stays unresolved. A percentage would be misleading without a specified model, validation data, and calibration procedure.</p>',
      },
      {
        id: 'foundations',
        title: 'Build on established foundations',
        html: '<p>For actual astronomical calculations, consult the <a href="https://www.iausofa.org/">IAU SOFA standards library</a> and <a href="https://aa.usno.navy.mil/">US Naval Observatory astronomical applications</a>. Record the time scale, location, coordinate frame, and transformation used.</p><p>These sources are references for future rigorous implementations, not a claim that the illustrative demo uses their calculations. A real instrument also needs lens calibration, clock validation, and an explicit uncertainty budget.</p>',
      },
    ],
  },
  {
    slug: 'interfaces',
    title: 'Small, explicit interfaces.',
    intro:
      'The initial release is a collection of static websites. It does not expose a production observation API or promise endpoints that do not exist.',
    sections: [
      {
        id: 'links',
        title: 'Link to a demo event',
        html: '<p>The observatory accepts an <code>event</code> query parameter. Supported sample IDs are <code>meteor</code>, <code>satellite</code>, <code>cloud</code>, and <code>unknown</code>.</p><pre><code>https://circumscope.app/?event=meteor</code></pre><p>An absent ID opens the default meteor example. An unrecognized ID also opens that example and displays a notice. These identifiers describe an authored session, not persistent production observations.</p>',
      },
      {
        id: 'boundaries',
        title: 'Keep internal code internal',
        html: '<p>The workspace’s component props, session data, and playback helpers are implementation details. They are not a published SDK. Consumers should not couple future camera or inference services to these demonstration structures.</p><p>Any production API should be designed around explicit ownership, stable identifiers, timestamps, evidence provenance, and uncertainty. Its public contract must be reviewed before implementation.</p>',
      },
      {
        id: 'errors',
        title: 'Honest failure surfaces',
        html: '<p>Unsupported Wonder questions receive an explanation of the scripted demo’s limits. Empty questions receive an inline prompt. The event list supplies the same discovery choices as the visual markers. Static event descriptions remain available if scripts fail.</p><p>Each domain provides a helpful 404 page with navigation back to its own home.</p>',
      },
    ],
  },
  {
    slug: 'deployment',
    title: 'Publish independently. Reproduce exactly.',
    intro:
      'Each domain has its own GitHub Pages deployment. Shared source does not require shared release timing.',
    sections: [
      {
        id: 'source',
        title: 'Separate source from publishing',
        html: '<p>The <code>circumscope-sites</code> repository owns source and publishes the marketing site. <code>circumscope-app</code>, <code>circumscope-org</code>, and <code>circumscope-dev</code> are thin publishing repositories.</p><p>A reusable workflow builds the selected application from an immutable source commit, validates it, uploads the static output, and deploys Pages in the calling repository. Independent deployment history supports per-site rollback.</p>',
      },
      {
        id: 'infrastructure',
        title: 'Configuration is code',
        html: '<p>Ansible and CI reconcile targeted DNS records from the declared domain configuration. Pages settings also have a reconciliation workflow. Existing unrelated records must be preserved. Domain verification precedes web DNS cutover; HTTPS is checked after certificate issuance.</p><p>Repository creation, initial Pages settings, and secret delivery received explicit one-time bootstrap exceptions. GitHub’s ownership challenges use its supported verification interface. Credentials must come from an approved CI secret source, not from committed files or browser bundles. The repository deployment runbook records prerequisites and current verification status.</p>',
      },
      {
        id: 'self-host',
        title: 'Bring your own server',
        html: '<p>Run the production build and serve the selected application’s <code>dist</code> directory from an ordinary static HTTP server. No GitHub-specific runtime API is required by the sites. Configure the server to resolve directory indexes and serve the generated 404 page.</p><p>Canonical URLs and cross-site links target the four public domains. An alternative domain deployment must update those presentation settings. Live camera and assistant services are a separate future deployment concern.</p>',
      },
    ],
  },
  {
    slug: 'decisions',
    title: 'Decisions with their reasons attached.',
    intro:
      'Architecture is easier to evolve when the tradeoffs stay visible. These records describe the approved initial website design.',
    sections: [
      {
        id: 'records',
        title: 'Accepted decisions',
        html: '<ul><li><a href="/decisions/shared-source/">ADR 001: Shared source, independent publishing</a></li><li><a href="/decisions/static-first/">ADR 002: Static output and self-hosting</a></li><li><a href="/decisions/honest-demo/">ADR 003: Explicit simulation and scripted Wonder</a></li><li><a href="/decisions/ci-infrastructure/">ADR 004: CI owns persistent infrastructure</a></li></ul>',
      },
      {
        id: 'change',
        title: 'Change the decision when the evidence changes',
        html: '<p>An accepted decision is not a permanent constraint. Propose a replacement with the new context, alternatives, consequences, and migration path. Preserve the older record so future contributors can understand why the system changed.</p>',
      },
    ],
  },
];
export const decisions: Page[] = [
  {
    slug: 'shared-source',
    title: 'ADR 001: Shared source, independent publishing',
    intro: 'Accepted · December 11, 2026',
    sections: [
      {
        id: 'context',
        title: 'Context',
        html: '<p>Four domains need a consistent brand without coupling every release. GitHub Pages supports one site per repository.</p>',
      },
      {
        id: 'decision',
        title: 'Decision',
        html: '<p>Keep all application source and the design system in one workspace. Use four publishing repositories, with the source repository also publishing the marketing site. Deploy a chosen source commit independently for each site.</p>',
      },
      {
        id: 'consequences',
        title: 'Consequences',
        html: '<p>Shared changes are atomic in source. Each publisher checks for verified source every 15 minutes, subject to GitHub scheduling delays, without a cross-repository credential. Manual workflow dispatch supports immediate deployment or rollback. A rollback holds until a newer source release passes verification. An alternative of four full source repositories would reduce this coordination but introduce package versioning and repeated dependency updates.</p>',
      },
    ],
  },
  {
    slug: 'static-first',
    title: 'ADR 002: Static output and self-hosting',
    intro: 'Accepted · December 11, 2026',
    sections: [
      {
        id: 'context',
        title: 'Context',
        html: '<p>The initial experience needs rich interaction but no accounts, live cameras, or hosted inference.</p>',
      },
      {
        id: 'decision',
        title: 'Decision',
        html: '<p>Use Astro to generate static pages and client-side code for the observatory and documentation search. Host assets locally and avoid dependence on a hosting-specific runtime.</p>',
      },
      {
        id: 'consequences',
        title: 'Consequences',
        html: '<p>The output can move to a conventional web server. Real-time capabilities will require separate services and explicitly designed contracts. The static demo does not pretend to provide those services.</p>',
      },
    ],
  },
  {
    slug: 'honest-demo',
    title: 'ADR 003: Explicit simulation and scripted Wonder',
    intro: 'Accepted · December 11, 2026',
    sections: [
      {
        id: 'context',
        title: 'Context',
        html: '<p>A convincing demonstration can accidentally imply real observations, calibrated measurements, or unrestricted AI.</p>',
      },
      {
        id: 'decision',
        title: 'Decision',
        html: '<p>Use a fixed authored session, persistent simulated-data labeling, separate observation/interpretation/uncertainty, and a visibly scripted Wonder interface. Unsupported questions receive a truthful limitation response.</p>',
      },
      {
        id: 'consequences',
        title: 'Consequences',
        html: '<p>The demonstration is reproducible, private in its question handling, and independent of service credentials. It illustrates a product philosophy rather than validating a scientific pipeline.</p>',
      },
    ],
  },
  {
    slug: 'ci-infrastructure',
    title: 'ADR 004: CI owns persistent infrastructure',
    intro: 'Accepted · December 11, 2026',
    sections: [
      {
        id: 'context',
        title: 'Context',
        html: '<p>Repository settings and DNS must remain reproducible and must preserve unrelated state.</p>',
      },
      {
        id: 'decision',
        title: 'Decision',
        html: '<p>Declare infrastructure in code, run persistent changes through CI, and verify the resulting services. Explicit one-time exceptions cover repository creation, initial Pages enablement/domain/HTTPS settings, and DNS credential delivery. Ownership challenges use GitHub’s supported verification interface; DNS records and website deployments run through CI.</p>',
      },
      {
        id: 'consequences',
        title: 'Consequences',
        html: '<p>Future Pages settings reconciliation requires an approved CI identity with Pages and Administration permissions. The initial launch uses the recorded bootstrap exceptions. Missing authority is a deployment blocker, not permission to improvise a manual change. Existing DNS records are inventoried before adopting or altering records owned by the sites.</p>',
      },
    ],
  },
];
