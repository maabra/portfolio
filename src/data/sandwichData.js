// ============================================================================
// SANDWICH LAYER DATA
// Each repository is represented as a 4-slice "sandwich" that opens vertically
// to reveal: Top Bun (Surface & Problem) -> UX/Design Slice -> Core Engine Slice
// -> Bottom Bun (Build, Tests & Infrastructure).
// ============================================================================

export const websiteSandwiches = [
  {
    id: 'vila-sanja-web',
    name: 'Vila Sanja Premantura',
    repo: 'https://github.com/maabra/vila-sanja-web',
    liveUrl: 'https://maabra.github.io/vila-sanja-web/',
    tagline: 'Hospitality & apartment booking site for coastal Premantura',
    category: 'Hospitality Website',
    accent: '#0ea5e9',
    stack: ['HTML5', 'CSS3', 'Vanilla JS', 'i18n', 'SEO / llms.txt'],
    layers: [
      {
        slice: 'Top Bun · Problem & Surface',
        badge: 'Guest Experience',
        color: '#f59e0b',
        summary:
          'Replaced a dated rental listing with a fast, multi-page coastal showcase covering Duplex Apartment, One-Bedroom, Room, Reviews, Booking, and a local Premantura guide (beaches, attractions, towns).',
        details: [
          'Structured landing & room pages with clear availability enquiry paths.',
          'Dedicated local guide pages (premantura-beaches, attractions, towns) to drive organic travel discovery.',
          'Built-in review bubbles & light/dark theme visual parity.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Visual Craft & Theme',
        badge: 'UI & i18n',
        color: '#10b981',
        summary:
          'Custom coastal design system with light/dark theme support, responsive mobile spacing, and client-side multi-language switching via translations.js.',
        details: [
          'Dedicated review-theme.css and styles.css tuned across desktop & mobile preview snapshots.',
          'Interactive photo gallery (gallery.js) optimized for quick browsing of apartment interiors.',
          'Privacy-respecting consent banner (privacy-consent.js) without bloated third-party scripts.',
        ],
      },
      {
        slice: 'Savory Filling · Enquiry & Routing Logic',
        badge: 'Client JS',
        color: '#3b82f6',
        summary:
          'Zero-framework JavaScript handles structured booking enquiries, dynamic translation hydration, and clean room navigation.',
        details: [
          'contact-enquiry.js validates and formats guest stay enquiries cleanly.',
          'site.js coordinates theme persistence, mobile navigation, and interactive state.',
          'Semantic .htaccess, robots.txt, sitemap.xml, and llms.txt for modern search & AI indexing.',
        ],
      },
      {
        slice: 'Bottom Bun · Verification & Hosting',
        badge: 'QA & Deploy',
        color: '#8b5cf6',
        summary:
          'Backed by automated visual/layout verification scripts (tools/ & tests/) and hosting-report.json audits, shipping as pure static assets.',
        details: [
          'Zero runtime dependencies — instant load times on slow coastal mobile networks.',
          'Visual regression screenshots captured for desktop, mobile, light, and dark modes.',
          'Deployed cleanly to static hosting / GitHub Pages.',
        ],
      },
    ],
  },
  {
    id: 'matejs-angels-web',
    name: "Matej's Angels Kennel",
    repo: 'https://github.com/maabra/matejs-angels-web',
    liveUrl: 'https://maabra.github.io/matejs-angels-web/',
    tagline: 'Bilingual EN/HR static editorial site with custom Python SSG & WebP pipeline',
    category: 'Editorial & SSG',
    accent: '#d97706',
    stack: ['Python SSG', 'WebP Pipeline', 'HTML/CSS', 'Bilingual JSON', 'Zero-Framework'],
    layers: [
      {
        slice: 'Top Bun · Problem & Surface',
        badge: 'Bilingual Editorial',
        color: '#f59e0b',
        summary:
          'Family kennel website in Premantura needing effortless English/Croatian parity, litter photo albums, dog profiles, and pedigree transparency without a fragile CMS.',
        details: [
          'Exact 1:1 language partner routing between /en/ and /hr/ defined in content/routes.json.',
          'Warm editorial typography and structured dog profiles with pedigree records.',
          'Independent litter album pages linked through shared index cards.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Editorial Design & UX',
        badge: 'Design System',
        color: '#10b981',
        summary:
          'Paired css/editorial.css and css/style.css with keyboard-accessible profile tabs and a built-in email composer (js/refinements.js).',
        details: [
          'Shared header.html & footer.html templates guarantee visual consistency across every route.',
          'Keyboard-navigable dog profile tabs for accessible browsing.',
          'Zero popups or trackers — calm, trustworthy breeder presentation.',
        ],
      },
      {
        slice: 'Savory Filling · Custom Python Static Generator',
        badge: 'tools/build_site.py',
        color: '#3b82f6',
        summary:
          'Instead of pulling in heavy JS bundlers, Matej wrote a Python standard-library static site generator driven by structured JSON copy files.',
        details: [
          'content/strings.json, page-copy.json, and litter-albums.json separate data from HTML templates.',
          'build_site.py renders all EN/HR pages, injects intrinsic width/height image attributes (preventing CLS), and bumps asset cache versions.',
          'tools/prepare_media.py automatically generates responsive WebP variants & 96×96 navbar logos.',
        ],
      },
      {
        slice: 'Bottom Bun · Tests & Zero-Dep Deploy',
        badge: 'CI & Static Host',
        color: '#8b5cf6',
        summary:
          'Compiled static HTML/WebP ships directly to GitHub Pages with automated tests/ validating links, routes, and bilingual integrity.',
        details: [
          'No Node/CMS server required in production — immune to CMS security patches.',
          'Includes robots.txt, sitemap.xml, and llms.txt.',
          'Automated checks in tests/ catch missing translations or broken image paths before publish.',
        ],
      },
    ],
  },
  {
    id: 'testasmetal',
    name: 'ASMetal Web',
    repo: 'https://github.com/maabra/testasmetal',
    liveUrl: 'https://maabra.github.io/testasmetal/',
    tagline: 'Industrial metalwork & fabrication company website redesign',
    category: 'Industrial Corporate',
    accent: '#64748b',
    stack: ['HTML5', 'Modular CSS', 'Vanilla JS', 'GitHub Pages'],
    layers: [
      {
        slice: 'Top Bun · Problem & Surface',
        badge: 'Industrial Showcase',
        color: '#f59e0b',
        summary:
          'Modernized web presence for a metalwork business — clearly structuring Services, References, Gallery, News, About, and Contact.',
        details: [
          'Clear B2B information hierarchy so industrial clients find fabrication capabilities immediately.',
          'Dedicated references.html and gallery.html to prove craftsmanship visually.',
          'Direct contact & inquiry pathways without unnecessary friction.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Visual Identity',
        badge: 'Industrial UI',
        color: '#10b981',
        summary:
          'Clean metallic palette and structured grid layouts inside styles/ reflecting precision engineering and fabrication.',
        details: [
          'High-contrast typography readable on office monitors and shop-floor mobile screens.',
          'Consistent multi-page navigation across 7 core sections.',
          'Responsive gallery layout for project photography.',
        ],
      },
      {
        slice: 'Savory Filling · Interactive Scripts',
        badge: 'Vanilla JS',
        color: '#3b82f6',
        summary:
          'Lightweight modular scripts/ handle navigation states, gallery interactions, and form UX with zero framework overhead.',
        details: [
          'Clean separation of markup (HTML), presentation (styles/), and behavior (scripts/).',
          'Fast first-contentful-paint with no megabyte JS bundles.',
        ],
      },
      {
        slice: 'Bottom Bun · Staging & Deployment',
        badge: 'Test Environment',
        color: '#8b5cf6',
        summary:
          'Structured as a dedicated staging/testing environment on GitHub Pages for client review before production handoff.',
        details: [
          'Versioned asset directory (images/) and straightforward static deployment.',
          'Easy for non-technical stakeholders to preview live changes via URL.',
        ],
      },
    ],
  },
];

export const miniProjectSandwiches = [
  {
    id: 'dualsense-customizer',
    name: 'DualSense Studio',
    repo: 'https://github.com/maabra/dualsense-customizer',
    tagline: '3D PlayStation DualSense controller customizer with 25 paintable parts & finishes',
    category: 'Creative & 3D',
    accent: '#3b82f6',
    stack: ['Vue 3', 'Three.js', 'Vite', 'Playwright'],
    layers: [
      {
        slice: 'Top Bun · Surface & Goal',
        badge: '3D Studio',
        color: '#f59e0b',
        summary:
          'Interactive browser 3D studio for mixing DualSense controller colors, 15 retail palettes, 28 limited editions, custom hex colors, and surface finishes.',
        details: [
          'Click directly on any of 25 individual 3D pieces or 8 part groups to paint.',
          'Copy left-side styling to right counterpart, lock parts, randomize, and full undo/redo.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Rendering & Material Polish',
        badge: 'Three.js PBR',
        color: '#10b981',
        summary:
          'Studio reflections, area lights, glossy face buttons, illuminated PlayStation player light bar, and custom session texture uploads.',
        details: [
          'Per-part matte/metallic/gloss finishes plus separate finish control for printed edition art.',
          'Front, rear, perspective camera presets + touch gesture support (1-finger orbit, 2-finger pan/zoom).',
        ],
      },
      {
        slice: 'Savory Filling · Adaptive Model Pipeline',
        badge: 'Performance',
        color: '#3b82f6',
        summary:
          'Ships two 3D models — Original (36.6 MB) and Low Definition (7.2 MB) — auto-suggesting the right tier for the user’s device.',
        details: [
          'Remembers user’s quality preference across visits.',
          'Runs 100% client-side with zero backend needed.',
        ],
      },
      {
        slice: 'Bottom Bun · Tests & Static Build',
        badge: 'Playwright + Vite',
        color: '#8b5cf6',
        summary:
          'Built with Vite and verified with Playwright end-to-end tests and GitHub Actions deployment.',
        details: [
          'Automated browser checks verify 3D canvas loading and part customization.',
          'Published as a static site with custom 404 fallback.',
        ],
      },
    ],
  },
  {
    id: 'strabrata',
    name: 'Strabrata DB',
    repo: 'https://github.com/maabra/strabrata',
    tagline: 'From-scratch MVCC key-value storage engine in pure Python stdlib',
    category: 'Systems & DB',
    accent: '#ef4444',
    stack: ['Python 3.11+', 'MVCC', 'WAL & Checksums', 'Crash Recovery'],
    layers: [
      {
        slice: 'Top Bun · Problem & Goal',
        badge: 'Storage Engine',
        color: '#f59e0b',
        summary:
          'Educational database built from scratch with zero external dependencies to explore durability, isolation, and crash recovery internals.',
        details: [
          'CLI and Python API supporting put, get, range scans, and atomic money transfers.',
          'Interactive `python -m strabrata demo` walks through commits, conflicts, and recovery.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Concurrency & MVCC',
        badge: 'Transactions',
        color: '#10b981',
        summary:
          'Multi-Version Concurrency Control (MVCC) with optimistic validation so readers always see a consistent snapshot while writers run concurrently.',
        details: [
          'Detects write-write conflicts and phantom changes to scanned key ranges.',
          'Atomic transfer example with bounded retries under contention.',
        ],
      },
      {
        slice: 'Savory Filling · WAL, Framing & Compaction',
        badge: 'Disk Format',
        color: '#3b82f6',
        summary:
          'Append-only framed log with checksums, torn-tail recovery on crash, checkpointing, and safe log compaction.',
        details: [
          'Changes hit the durable log before commit acknowledgment.',
          'Cross-platform Windows/POSIX process ownership locking.',
        ],
      },
      {
        slice: 'Bottom Bun · Reference Model Verification',
        badge: 'Correctness',
        color: '#8b5cf6',
        summary:
          'Validated against an in-memory reference model plus comprehensive unittest suites for concurrency, torn writes, and CLI checks.',
        details: [
          'Zero third-party packages at runtime — 100% Python standard library.',
          'Explicitly documented guarantees and design limits.',
        ],
      },
    ],
  },
  {
    id: 'abra-tools',
    name: 'Abra Tools',
    repo: 'https://github.com/maabra/abra-tools',
    tagline: 'All-in-one privacy-friendly file workbench (PDF, Images, Video, GIFs)',
    category: 'Web Tools',
    accent: '#06b6d4',
    stack: ['Vite', 'Node.js Server', 'Docker', 'Render'],
    layers: [
      {
        slice: 'Top Bun · Unified Workbench',
        badge: 'Daily Utility',
        color: '#f59e0b',
        summary:
          'Single hub replacing ad-riddled online converters: PDF Playground, Image Squish, Video Squeeze, and Actually a GIF — no sign-ups, no watermarks.',
        details: [
          'Drop any file anywhere on the page (or paste an image) and it auto-routes to the right tool.',
          'Deep-linkable tool routes (e.g. /#images) with persisted browser preferences.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Client-Side Processing',
        badge: 'In-Browser',
        color: '#10b981',
        summary:
          'PDF page reordering/merging/shrinking and WebP/AVIF/JPEG/PNG batch compression with before/after visual comparison run directly in the browser.',
        details: [
          'Files never leave your device for PDF & image workflows.',
          'Target file-size limiter automatically tunes compression quality.',
        ],
      },
      {
        slice: 'Savory Filling · Hybrid Processing Server',
        badge: 'Server Engine',
        color: '#3b82f6',
        summary:
          'Heavy media tasks (trimming/squeezing videos to exact MB targets and converting videos or X/Twitter posts into real GIFs) offload cleanly to server/.',
        details: [
          'Smart client/server split balances speed, privacy, and codec support.',
          'Local Windows launcher (start.cmd) for instant offline desktop use.',
        ],
      },
      {
        slice: 'Bottom Bun · Docker & Render Deploy',
        badge: 'DevOps',
        color: '#8b5cf6',
        summary:
          'Containerized with Dockerfile and render.yaml for live cloud hosting alongside automated tests.',
        details: [
          'Live deployment at abra-tools.onrender.com.',
          'CI workflow validates builds and tests.',
        ],
      },
    ],
  },
  {
    id: 'paperplane',
    name: 'Paperplane Poster Studio',
    repo: 'https://github.com/maabra/paperplane',
    tagline: 'Buildless 90s-vaporwave browser poster maker with 216 presets & smart text engine',
    category: 'Creative & 3D',
    accent: '#ec4899',
    stack: ['Buildless JS', 'SVG Engine', 'Custom Text Layout', 'Python Verifiers'],
    layers: [
      {
        slice: 'Top Bun · Simple & Advanced Modes',
        badge: 'Poster Studio',
        color: '#f59e0b',
        summary:
          'Two-tier editor: Simple mode for rapid message-to-poster creation, Advanced mode for full layers, transforms, grouping, masks, and wireframe inspection.',
        details: [
          '12 layout families × 18 categories = 216 starting presets + 171 searchable SVG assets.',
          'Pastel 90s desktop / vaporwave UI chrome with reduced-motion toggle.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Local Prompt & Heuristics',
        badge: 'EN/HR Parser',
        color: '#10b981',
        summary:
          '384 curated phrases with English/Croatian keywords and local heuristic extraction of prices, dates, locations, emails, and phones.',
        details: [
          'Prioritizes discounted/new prices over old prices automatically.',
          'Sanitizes all user input and rejects active content/CSS in imported custom SVGs (up to 2 MB).',
        ],
      },
      {
        slice: 'Savory Filling · Measured Text-Layout Engine',
        badge: 'text-layout.js',
        color: '#3b82f6',
        summary:
          'Custom measured text wrapping and auto-fitting engine shared between template generation and live user edits.',
        details: [
          'Preserves whole words, safely breaks oversized unbroken tokens, and fits font sizes to bounding boxes.',
          'Reset-layout preserves copy and photos with full Undo support.',
        ],
      },
      {
        slice: 'Bottom Bun · Buildless Dist & Verification',
        badge: 'Zero Build Step',
        color: '#8b5cf6',
        summary:
          'Serves dist/ directly from any static server, backed by Python verification scripts (verify_canvas.py, verify_designs.py, verify_studio.py).',
        details: [
          'Automated screenshot/layout checks across design variants.',
          'LocalStorage draft backup migration when upgrading design systems.',
        ],
      },
    ],
  },
  {
    id: 'abraquizdabra',
    name: 'AbraQuizDabra',
    repo: 'https://github.com/maabra/abraquizdabra',
    tagline: 'Windows XP-styled programming quiz platform with 6,800 audited questions',
    category: 'Web Tools',
    accent: '#22c55e',
    stack: ['Vanilla JS', 'XP.css', 'Node Audit', 'Browser Tests'],
    layers: [
      {
        slice: 'Top Bun · Retro Study Platform',
        badge: '6,800 Questions',
        color: '#f59e0b',
        summary:
          'Programming quiz web app spanning 34 CS/dev topics × 200 questions each (50 Easy, 50 Medium, 50 Hard, 50 Very Hard).',
        details: [
          'Combines theory questions, interactive code exercises, detailed explanations, bookmarks, and progress tracking.',
          'Nostalgic Windows XP desktop window aesthetic (xp.css).',
        ],
      },
      {
        slice: 'Crisp Lettuce · Interactive Quiz UX',
        badge: 'Frontend',
        color: '#10b981',
        summary:
          'Snappy client-side state in app.js and lib.js with instant feedback, saved question decks, and topic mastery tracking.',
        details: [
          'Zero-latency question filtering by topic and difficulty.',
          'Clean separation between UI rendering and quiz data loading.',
        ],
      },
      {
        slice: 'Savory Filling · Native Content Audit',
        badge: 'Quality Pipeline',
        color: '#3b82f6',
        summary:
          'Dedicated audit/ runtime and CONTENT_REVIEW.md verify question integrity, code exercise correctness, and schema validity across all 6,800 records.',
        details: [
          '`npm run audit:native` programmatically validates question banks.',
          'Allowlist-based packager ensures dist/ never ships stale or unverified files.',
        ],
      },
      {
        slice: 'Bottom Bun · CI & Browser Verification',
        badge: 'GitHub Actions',
        color: '#8b5cf6',
        summary:
          'Full CI pipeline runs build, native audit, unit tests, packaging, and headless Chrome/Edge browser tests before deploying to GitHub Pages.',
        details: [
          'Pull requests execute full verification without deploying.',
          'Main branch auto-publishes only when every check passes.',
        ],
      },
    ],
  },
  {
    id: 'algorithmic_music_composition',
    name: 'Algorithmic Music (Haskell)',
    repo: 'https://github.com/maabra/algorithmic_music_composition',
    tagline: 'Genetic algorithms vs. Constraint Satisfaction (CSP) MIDI composition in Haskell',
    category: 'Desktop & CS',
    accent: '#a855f7',
    stack: ['Haskell', 'Euterpea / MIDI', 'Genetic Algorithm', 'CSP Solver'],
    layers: [
      {
        slice: 'Top Bun · Musical Goal',
        badge: 'Functional FP',
        color: '#f59e0b',
        summary:
          'Final Functional Programming project comparing two distinct algorithmic composition paradigms in pure Haskell, exporting playable MIDI tracks.',
        details: [
          'Generates original melodies (melodija_1..5.mid, gen_output.mid, smt_output.mid) alongside classical references like FurElise.mid.',
          'Includes visual poster & documentation (DOKUMENTACIJA.md, plakat.png).',
        ],
      },
      {
        slice: 'Crisp Lettuce · Genetic Algorithm (Genetic.hs)',
        badge: 'Evolutionary',
        color: '#10b981',
        summary:
          'Evolves populations of musical phrases via fitness scoring, crossover recombination, and stochastic mutation over generations.',
        details: [
          'Fitness function evaluates melodic contour, interval consonance, and rhythmic coherence.',
          'Tracks multi-generation convergence (v1, v2, v3 evolved outputs).',
        ],
      },
      {
        slice: 'Savory Filling · Constraint Solver (Constraint.hs)',
        badge: 'CSP / SMT',
        color: '#3b82f6',
        summary:
          'Declaratively encodes music theory rules — key signature, chord progressions, and rhythmic bounds — and solves for valid compositions.',
        details: [
          'Guarantees strict harmonic rule adherence by construction.',
          'Direct side-by-side comparison of stochastic creativity vs. formal constraints.',
        ],
      },
      {
        slice: 'Bottom Bun · MIDI Serialization & Stack',
        badge: 'mainmidi.hs',
        color: '#8b5cf6',
        summary:
          'Built with Stack/Cabal (package.yaml, funkprog-project.cabal) and Euterpea/Haskore to write standard `.mid` files.',
        details: [
          'Reproducible Haskell toolchain with locked stack.yaml.lock.',
          'Exports directly to any DAW or MIDI synthesizer.',
        ],
      },
    ],
  },
  {
    id: 'Battery-Taskbar-Indicator',
    name: 'TrayCharge',
    repo: 'https://github.com/maabra/Battery-Taskbar-Indicator',
    tagline: 'Cross-platform C# system tray battery monitor for wireless peripherals',
    category: 'Desktop & CS',
    accent: '#eab308',
    stack: ['C# / .NET', 'Cross-Platform', 'Win/Linux/macOS', 'Self-Contained'],
    layers: [
      {
        slice: 'Top Bun · Everyday Annoyance Solved',
        badge: 'System Tray App',
        color: '#f59e0b',
        summary:
          'Shows live battery levels of all wireless PC peripherals — controllers, mice, keyboards, headsets — right in your taskbar or menu bar.',
        details: [
          'Spot low-battery controllers or mice before they die mid-game or mid-work.',
          'Minimal, customizable tray footprint.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Cross-OS Tray UX',
        badge: 'Desktop UI',
        color: '#10b981',
        summary:
          'Clean tray icon and popup menu tailored for Windows 10/11, Linux desktop sessions, and macOS (Intel & Apple Silicon).',
        details: [
          'Consistent battery glanceability across all three desktop OSes.',
          'Extract-and-run UX with zero installer bloat.',
        ],
      },
      {
        slice: 'Savory Filling · OS Hardware Abstraction',
        badge: 'C# Solution',
        color: '#3b82f6',
        summary:
          'Modular .NET architecture (TrayCharge.slnx, src/, Directory.Build.props) querying OS-exposed Bluetooth/HID battery telemetry.',
        details: [
          'Gracefully handles platform differences in peripheral battery reporting.',
          'Unit-tested core logic in tests/.',
        ],
      },
      {
        slice: 'Bottom Bun · Multi-Target Release Packaging',
        badge: '4 OS Binaries',
        color: '#8b5cf6',
        summary:
          'Automated GitHub Releases produce self-contained builds for win-x64, linux-x64, osx-arm64, and osx-x64 — no .NET runtime install required.',
        details: [
          'Dedicated packaging/ scripts and CI workflows.',
          'Single archive download per OS architecture.',
        ],
      },
    ],
  },
  {
    id: 'saas-project',
    name: 'Orbit (SaaS/CPaaS Lab)',
    repo: 'https://github.com/maabra/saas-project',
    tagline: 'Game-like incident & debugging challenge lab for SaaS & CPaaS systems',
    category: 'Web Tools',
    accent: '#6366f1',
    stack: ['Vanilla JS', 'Simulation Engine', 'LocalStorage', 'GitHub Pages'],
    layers: [
      {
        slice: 'Top Bun · Gamified Engineering Lab',
        badge: 'Challenge Lab',
        color: '#f59e0b',
        summary:
          'Project-and-task workspace paired with an interactive SaaS/CPaaS incident-response training game across Beginner, Intermediate, and Hard tracks.',
        details: [
          'Nine required missions per track plus optional bonus missions.',
          'Simulates real support-engineering workflow: diagnose, apply repair, verify regressions, write customer reply.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Rubric & Debrief UX',
        badge: 'Scoring System',
        color: '#10b981',
        summary:
          'Weighted 100-point scoring rubric (Correctness 50, Reasoning 15, Verification 15, Communication 15, Speed 5) with penalty-free hints.',
        details: [
          'Mission timers, draft autosaving, and full post-mission debrief export.',
          'Dedicated lab.html and workspace index.html views.',
        ],
      },
      {
        slice: 'Savory Filling · Lab Simulation Engine',
        badge: 'lab-engine.js',
        color: '#3b82f6',
        summary:
          'Client-side simulation engine (lab-engine.js + lab-fixes.js) runs deterministic regression checks against chosen repairs.',
        details: [
          'Evaluates written diagnosis/communication heuristics locally.',
          'Zero backend or account lock-in — all state persists in browser LocalStorage.',
        ],
      },
      {
        slice: 'Bottom Bun · Static CI & Local Runner',
        badge: 'Zero-Dep Deploy',
        color: '#8b5cf6',
        summary:
          'Auto-deploys to GitHub Pages via workflow, with tests/ suite and run-local.bat for instant offline execution.',
        details: [
          'Works directly from file or simple static server.',
          'Exportable progress snapshots for sharing or backup.',
        ],
      },
    ],
  },
  {
    id: 'taskbra',
    name: 'Taskbra',
    repo: 'https://github.com/maabra/taskbra',
    tagline: 'Strict-TypeScript personal task manager with zero UI framework overhead',
    category: 'Web Tools',
    accent: '#14b8a6',
    stack: ['Strict TypeScript', 'Plain HTML/CSS', 'Vite', 'Unit Tests'],
    layers: [
      {
        slice: 'Top Bun · Focused Productivity',
        badge: 'Task Manager',
        color: '#f59e0b',
        summary:
          'Crisp personal task manager supporting 3 statuses, 3 priority tiers, rich descriptions, tags, optional deadlines, and safe delete confirmations.',
        details: [
          'Create, edit, complete, reopen, and filter tasks without visual clutter.',
          'Instant responsiveness with zero framework hydration lag.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Hand-Crafted HTML/CSS',
        badge: 'Plain CSS',
        color: '#10b981',
        summary:
          'Purpose-built styling without Tailwind or component library bloat, keeping DOM updates lean and predictable.',
        details: [
          'Accessible keyboard flows and clear status/priority visual hierarchy.',
          'Custom SVG branding and lightweight bundle footprint.',
        ],
      },
      {
        slice: 'Savory Filling · Strict TypeScript Core',
        badge: 'Type Safety',
        color: '#3b82f6',
        summary:
          'Built with strict TypeScript compiler checks (tsconfig.json) enforcing airtight domain models for task state transitions.',
        details: [
          'Clean separation of domain types, storage, and DOM rendering in src/.',
          'Predictable state mutations free of runtime type surprises.',
        ],
      },
      {
        slice: 'Bottom Bun · Vite Build & Tests',
        badge: 'Tooling',
        color: '#8b5cf6',
        summary:
          'Modern Vite build pipeline with automated unit tests (`npm test`) and CI workflow.',
        details: [
          'Sub-second dev server startup and tiny production bundle.',
          'Clean npm scripts for test, build, and preview.',
        ],
      },
    ],
  },
  {
    id: 'wa-pedigree-database',
    name: 'Pedigree Database (Full-Stack)',
    repo: 'https://github.com/maabra/WA_PedigreeDatabase_FRONTEND',
    secondaryRepo: 'https://github.com/maabra/WA_PedigreeDatabase_BACKEND',
    tagline: 'Vue + Node/Express pedigree registry & inbreeding-check system for Cavalier King Charles Spaniels',
    category: 'Systems & DB',
    accent: '#f97316',
    stack: ['Vue.js', 'Node / Express', 'REST API', 'Pedigree Trees'],
    layers: [
      {
        slice: 'Top Bun · Domain Problem',
        badge: 'Full-Stack App',
        color: '#f59e0b',
        summary:
          'Combines WA_PedigreeDatabase_FRONTEND & WA_PedigreeDatabase_BACKEND into a dedicated registry for purebred Cavalier King Charles Spaniels.',
        details: [
          'Helps breeders compare family trees to prevent inbreeding.',
          'Dedicated leaderboard of dogs ranked by CACIB and CAC show achievements.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Vue.js Frontend',
        badge: 'FRONTEND Repo',
        color: '#10b981',
        summary:
          'Interactive dog profile pages displaying name, sex, birth date, multi-generation pedigree family tree, and a user submission form for adding new dogs.',
        details: [
          'Built with Vue CLI, Babel, and modular components in src/.',
          'Achievement filtering and side-by-side lineage comparison views.',
        ],
      },
      {
        slice: 'Savory Filling · REST API Backend',
        badge: 'BACKEND Repo',
        color: '#3b82f6',
        summary:
          'Node/Express REST backend exposing full CRUD routes: list all dogs, fetch individual dog profile, add, update, and delete records.',
        details: [
          'Clean JSON API contract bridging pedigree tree storage and Vue views.',
          'Environment-configured database connection via .env.',
        ],
      },
      {
        slice: 'Bottom Bun · Coupled Full-Stack Architecture',
        badge: '2-Repo System',
        color: '#8b5cf6',
        summary:
          'Demonstrates decoupled frontend/backend repository design with independent build lifecycles (yarn/npm + Babel) talking over HTTP.',
        details: [
          'Frontend builds static dist/ bundle; backend serves stateless JSON endpoints.',
          'Built for the University Web Applications (WA) course.',
        ],
      },
    ],
  },
  {
    id: 'white_icon_maker',
    name: 'White Icon Maker',
    repo: 'https://github.com/maabra/white_icon_maker',
    tagline: 'Python desktop icon automation turning any Windows .ico/.exe into sleek pure-white icons',
    category: 'Desktop & CS',
    accent: '#e2e8f0',
    stack: ['Python', 'Image Processing', 'Windows .ico', 'Automation'],
    layers: [
      {
        slice: 'Top Bun · 10-Year Workflow Automated',
        badge: 'Desktop Utility',
        color: '#f59e0b',
        summary:
          'Born from 10 years of manually creating monochrome white desktop icons in Photoshop — automates extracting and converting desktop icons in one run.',
        details: [
          'Drop on desktop, run `app_icon.py`, and collect clean `.ico` files in `Processed_Icons/`.',
          'Handles tricky Windows shortcuts, Steam web shortcuts, and executables across separate disk drives.',
        ],
      },
      {
        slice: 'Crisp Lettuce · Multi-Method Visual Pipeline',
        badge: 'Image Algorithms',
        color: '#10b981',
        summary:
          'Runs multiple thresholding, edge/luminance, and silhouette extraction methods to handle pixel art, gradients, two-tone logos, and dense colorful icons.',
        details: [
          'Outputs an assortment of white-icon candidates per app so the cleanest silhouette wins.',
          'Preserves sharp alpha transparency for sleek minimalist Windows desktops.',
        ],
      },
      {
        slice: 'Savory Filling · Shortcut & Exe Resolver',
        badge: 'app_icon.py',
        color: '#3b82f6',
        summary:
          'Scans Windows desktop `.lnk` / `.url` shortcuts and hunts across drives to extract high-resolution icon resources directly from binaries.',
        details: [
          'Single-file Python tool tailored to real Windows desktop edge cases.',
          'Eliminates tedious manual icon extraction before styling.',
        ],
      },
      {
        slice: 'Bottom Bun · Zero-Ceremony Execution',
        badge: 'Local Script',
        color: '#8b5cf6',
        summary:
          'Self-contained script outputting directly into `Processed_Icons/` ready to assign to desktop shortcuts.',
        details: [
          'Includes visual before/after desktop comparisons in README.',
          'Pure pragmatic personal-productivity engineering.',
        ],
      },
    ],
  },
];
