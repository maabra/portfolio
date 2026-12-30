// Verified Section 8 layer tables for the three shop windows and eleven automat sandwiches.

export const WEBSITE_WINDOWS = [
  {
    id: 'vila-sanja-web',
    name: 'Vila Sanja',
    repo: 'https://github.com/maabra/vila-sanja-web',
    liveUrl: 'https://www.vilasanja.com',
    problem: {
      en: 'Guests looking for an apartment in Premantura visit from phones on slow coastal connections, and they speak English, Croatian or German. I kept all three languages in one translations.js file and ran the photos through tools/optimize_images.py so the rooms stay clear without megabyte downloads.',
      hr: 'Gosti koji traže apartman u Premanturi otvaraju stranicu na mobitelu uz slab signal i govore engleski, hrvatski ili njemački. Sva tri jezika drži translations.js, a fotografije prolaze kroz tools/optimize_images.py da ostanu oštre bez teških datoteka.',
    },
    layers: [
      { label: 'The page as a guest sees it', color: '#E2B877', artifact: 'index.html, duplex-apartment.html, one-bedroom.html, room.html, booking.html' },
      { label: 'English, Croatian and German texts', color: '#86CFAE', artifact: 'translations.js (EN / HR / DE keys hydrated on the client)' },
      { label: 'Gallery and enquiry form', color: '#F2C53D', artifact: 'gallery.js and contact-enquiry.js' },
      { label: 'Consent handling', color: '#DCEAE0', artifact: 'privacy-consent.js (no tracking cookies)' },
      { label: 'Pictures and optimiser', color: '#A82C20', artifact: 'tools/optimize_images.py (resizes and writes WebP copies)' },
      { label: 'Browser tests', color: '#0C4A4E', artifact: 'tests/browser_contact.py, browser_edge_cases.py, browser_refinement.py, browser_theme.py' },
    ],
  },
  {
    id: 'matejs-angels-web',
    name: "Matej's Angels",
    repo: 'https://github.com/maabra/matejs-angels-web',
    liveUrl: 'https://www.matejsangels.com',
    problem: {
      en: 'A bilingual kennel site easily drifts apart when you edit one language and forget the other. content/routes.json pairs every English and Croatian page, and tools/build_site.py builds both using only the Python standard library. If a generated file no longer matches its template, the check option stops with "Generated pages out of date".',
      hr: 'Dvojezična stranica lako se raziđe čim urediš jedan jezik a zaboraviš drugi. content/routes.json sparuje svaku englesku i hrvatsku stranicu, a tools/build_site.py gradi obje koristeći samo standardnu Python biblioteku. Ako generirana stranica više ne prati predložak, provjera staje porukom „Generated pages out of date“.',
    },
    layers: [
      { label: 'The page', color: '#E2B877', artifact: 'Static HTML under /en/ and /hr/, zero framework runtime' },
      { label: 'Exact language partners', color: '#86CFAE', artifact: 'content/routes.json + content/strings.json + content/page-copy.json' },
      { label: 'Templates and Python builder', color: '#F2C53D', artifact: 'templates/header.html, footer.html, pages/ + tools/build_site.py' },
      { label: 'Media preparation', color: '#A82C20', artifact: 'tools/prepare_media.py (WebP variants and 96x96 navbar logo)' },
      { label: 'Pixel-comparison tests', color: '#0C4A4E', artifact: 'tests/ verifying routes, links and rendered layout' },
    ],
  },
  {
    id: 'testasmetal',
    name: 'ASMetal',
    repo: 'https://github.com/maabra/testasmetal',
    liveUrl: 'https://www.asmetal.hr',
    problem: {
      en: 'ASMetal needed a straightforward metalwork company site with services, references, news, gallery and contact. It is plain HTML, CSS and two small scripts, with no build step and no framework.',
      hr: 'ASMetal je trebao jednostavnu stranicu za obradu metala s uslugama, referencama, novostima, galerijom i kontaktom. Čisti HTML, CSS i dvije male skripte, bez build alata i bez okvira.',
    },
    layers: [
      { label: 'The page', color: '#E2B877', artifact: 'index.html (live at www.asmetal.hr)' },
      { label: 'Seven HTML files', color: '#86CFAE', artifact: 'index, about, services, references, gallery, news, contact' },
      { label: 'Styles and two scripts', color: '#0C4A4E', artifact: 'styles/ + scripts/gallery.js + scripts/mobile-menu.js' },
    ],
  },
];

// DualSense Studio is first (eye-level door, per Matej's choice #5)
export const AUTOMAT_SANDWICHES = [
  {
    id: 'dualsense-customizer',
    shortName: 'DualSense',
    name: 'DualSense Studio',
    repo: 'https://github.com/maabra/dualsense-customizer',
    eyeLevel: true,
    note: {
      en: 'Browser 3D controller customizer. The WebHID light bar feature is experimental and has only been tested against a simulated controller.',
      hr: '3D prilagodba DualSense kontrolera u pregledniku. WebHID svjetlosna traka je eksperimentalna i testirana samo na simuliranom kontroleru.',
    },
    layers: [
      { label: 'The controller you turn', color: '#E2B877', detail: 'Original (36.6 MB) and Low Definition (7.2 MB) models with device auto-suggestion.' },
      { label: '8 groups and 25 paintable pieces', color: '#86CFAE', detail: 'Click parts directly on the 3D mesh, mirror left to right, lock parts, undo and redo.' },
      { label: '15 retail colours and 28 limited editions', color: '#F2C53D', detail: 'Per-part finishes plus separate finish for printed edition artwork.' },
      { label: 'A link that contains your design', color: '#DCEAE0', detail: 'Short share links that never overwrite your own saved design.' },
      { label: 'Experimental WebHID light bar', color: '#A82C20', detail: 'Follows the Linux driver packet format over USB or Bluetooth in Chrome/Edge (tested on a simulated controller).' },
      { label: 'Vue 3 and three.js', color: '#E2B877', detail: 'Static Vite build tested with unit tests and Playwright.' },
    ],
  },
  {
    id: 'white_icon_maker',
    shortName: 'Icons',
    name: 'White Icon Maker',
    repo: 'https://github.com/maabra/white_icon_maker',
    note: {
      en: '"From 2015 I\'ve been creating white icons in Photoshop so the desktop looks sleeker. I\'ve grown tired of constant updating."',
      hr: '„Od 2015. radim bijele ikone u Photoshopu da radna površina izgleda čišće. Dosadilo mi je stalno ručno ažuriranje.“',
    },
    layers: [
      { label: 'A desktop with white icons', color: '#E2B877', detail: 'Outputs ready-to-use .ico files into Processed_Icons/.' },
      { label: 'Several versions per icon', color: '#DCEAE0', detail: 'Generates multiple white variants so you can pick the clearest silhouette.' },
      { label: 'Contours, thresholds and clean-up', color: '#86CFAE', detail: 'Handles pixel art, two-tone icons, gradients and dense colour designs.' },
      { label: 'Finding icons across Windows', color: '#F2C53D', detail: 'Reads shortcuts, searches separate drives for .exe files and checks Steam web shortcuts.' },
      { label: 'Python (app_icon.py)', color: '#E2B877', detail: 'Single local script you drop on the desktop and run.' },
    ],
  },
  {
    id: 'strabrata',
    shortName: 'Strabrata',
    name: 'Strabrata',
    repo: 'https://github.com/maabra/strabrata',
    note: {
      en: 'An educational key-value database written using only the Python 3.11 standard library, with no database underneath it.',
      hr: 'Edukacijska key-value baza napisana samo u standardnoj Python 3.11 biblioteci, bez ikakve baze ispod nje.',
    },
    layers: [
      { label: 'The command line', color: '#E2B877', detail: 'python -m strabrata demo | put | get | examples.transfer' },
      { label: 'Transactions and conflict checks', color: '#A82C20', detail: 'Optimistic validation rejects conflicting writes and detects changes to scanned ranges.' },
      { label: 'MVCC versions for readers', color: '#86CFAE', detail: 'Old values stay available so readers keep a consistent snapshot during concurrent writes.' },
      { label: 'Write-ahead log and checksums', color: '#F2C53D', detail: 'Changes hit the framed log before "saved" is reported; torn tails are handled on restart.' },
      { label: 'Sorted segments and compaction', color: '#E2B877', detail: 'Checkpointing and compaction merge old files without losing acknowledged commits.' },
    ],
  },
  {
    id: 'abra-tools',
    shortName: 'Abra Tools',
    name: 'Abra Tools',
    repo: 'https://github.com/maabra/abra-tools',
    liveUrl: 'https://abra-tools.onrender.com',
    note: {
      en: 'One workbench for PDFs, images, video and GIFs. Hosted on a free Render server that sleeps, so the first visit can take a while.',
      hr: 'Jedno mjesto za PDF-ove, slike, video i GIF-ove. Radi na besplatnom Render poslužitelju koji spava, pa prvo otvaranje može potrajati.',
    },
    layers: [
      { label: 'One page with four tools', color: '#E2B877', detail: 'Drop any file or paste an image and the right tool opens.' },
      { label: 'PDF, picture, video and GIF jobs', color: '#86CFAE', detail: 'PDF playground, Image squish, Video squeeze, Actually a GIF.' },
      { label: 'What runs in the browser', color: '#DCEAE0', detail: 'PDF reordering/shrinking and WebP/AVIF/JPEG/PNG compression stay local.' },
      { label: 'What the server does with ffmpeg', color: '#A82C20', detail: 'server/ trims videos to a size limit and converts clips or X posts into real GIFs.' },
      { label: 'Docker and Render hosting', color: '#E2B877', detail: 'Dockerfile, render.yaml and local Windows start.cmd.' },
    ],
  },
  {
    id: 'abraquizdabra',
    shortName: 'QuizDabra',
    name: 'AbraQuizDabra',
    repo: 'https://github.com/maabra/abraquizdabra',
    note: {
      en: 'A programming quiz site with a Windows XP interface, 34 topics and 6,800 audited questions.',
      hr: 'Kviz za programiranje s Windows XP sučeljem, 34 teme i 6.800 provjerenih pitanja.',
    },
    layers: [
      { label: 'A Windows XP desktop', color: '#E2B877', detail: 'Styled with xp.css and plain HTML/JS.' },
      { label: 'The quiz window', color: '#F2C53D', detail: 'Theory questions, code exercises, explanations, saved questions and progress.' },
      { label: '34 programming topics', color: '#86CFAE', detail: 'Each topic holds 200 questions split evenly across four difficulty levels.' },
      { label: '6,800 question records', color: '#0C4A4E', detail: '50 Easy, 50 Medium, 50 Hard and 50 Very hard per topic.' },
      { label: 'Review and audit files', color: '#E2B877', detail: 'audit/ runtime and npm run audit:native check the bank before packaging dist/.' },
    ],
  },
  {
    id: 'algorithmic_music_composition',
    shortName: 'Haskell MIDI',
    name: 'Algorithmic music',
    repo: 'https://github.com/maabra/algorithmic_music_composition',
    playableMidi: true,
    note: {
      en: 'Functional programming team project with Loris Lukić and Daniel Vorić. Compares a genetic algorithm against a constraint solver in Haskell.',
      hr: 'Timski projekt iz Funkcijskog programiranja s Lorisom Lukićem i Danielom Vorićem. Uspoređuje genetski algoritam i rješavač ograničenja u Haskellu.',
    },
    layers: [
      { label: 'A MIDI file you can play', color: '#E2B877', detail: 'Exports gen_output.mid, smt_output.mid and melodija_1..5.mid.' },
      { label: 'Euterpea', color: '#F2C53D', detail: 'Turns pitch lists and rhythms into standard MIDI tracks (mainmidi.hs).' },
      { label: 'Genetic algorithm (Genetic.hs)', color: '#86CFAE', detail: 'Evolves populations of 8-note phrases via fitness, crossover and mutation.' },
      { label: 'Rules checked by Z3 via Data.SBV', color: '#A82C20', detail: 'Constraint.hs encodes key, chord progression and rhythm constraints.' },
      { label: 'Haskell (Stack / Cabal)', color: '#E2B877', detail: 'Written with Loris Lukić and Daniel Vorić.' },
    ],
  },
  {
    id: 'Battery-Taskbar-Indicator',
    shortName: 'TrayCharge',
    name: 'TrayCharge',
    repo: 'https://github.com/maabra/Battery-Taskbar-Indicator',
    note: {
      en: 'Shows wireless peripheral battery levels in the Windows taskbar, Linux tray or macOS menu bar.',
      hr: 'Prikazuje razinu baterije bežičnih uređaja u Windows taskbaru, Linux traci ili macOS izborniku.',
    },
    layers: [
      { label: 'The battery symbol in the tray', color: '#E2B877', detail: 'Keeps controllers, mice and keyboards visible in one small tray icon.' },
      { label: 'Low-battery alert', color: '#F2C53D', detail: 'Warns before a wireless device dies mid-session.' },
      { label: 'Reading device batteries', color: '#86CFAE', detail: 'Queries whatever battery telemetry the OS exposes for connected devices.' },
      { label: 'Windows, Linux and macOS', color: '#0C4A4E', detail: 'Self-contained win-x64, linux-x64, osx-arm64 and osx-x64 archives.' },
      { label: '.NET (C#)', color: '#E2B877', detail: 'TrayCharge.slnx with no separate .NET runtime installation needed.' },
    ],
  },
  {
    id: 'paperplane',
    shortName: 'Paperplane',
    name: 'Paperplane',
    repo: 'https://github.com/maabra/paperplane',
    note: {
      en: 'A buildless browser poster maker with 216 presets, local EN/HR prompt parsing and measured text wrapping.',
      hr: 'Izrađivač postera u pregledniku bez build koraka s 216 predložaka, lokalnim EN/HR parsiranjem i mjerenim prijelomom teksta.',
    },
    layers: [
      { label: 'The poster', color: '#E2B877', detail: 'Simple editor for quick text changes and Advanced editor for layers and masks.' },
      { label: '384 phrases in English and Croatian', color: '#F2C53D', detail: 'Local heuristics extract prices, dates, locations, emails and phone numbers.' },
      { label: '12 families x 18 categories = 216 variants', color: '#A82C20', detail: 'Plus 171 searchable SVG assets and custom SVG import up to 2 MB.' },
      { label: 'Photo preparation', color: '#86CFAE', detail: 'prepare_photos.py and measured wrapping in text-layout.js.' },
      { label: 'Python checks', color: '#E2B877', detail: 'verify_canvas.py, verify_designs.py and verify_studio.py check layouts.' },
    ],
  },
  {
    id: 'saas-project',
    shortName: 'Orbit',
    name: 'Orbit',
    repo: 'https://github.com/maabra/saas-project',
    note: {
      en: 'Static task workspace paired with a SaaS and CPaaS debugging challenge lab stored in local storage.',
      hr: 'Statični prostor za zadatke uz laboratorij zadataka za rješavanje SaaS i CPaaS kvarova u lokalnoj pohrani.',
    },
    layers: [
      { label: 'The task workspace', color: '#E2B877', detail: 'index.html runs locally with no backend or shared accounts.' },
      { label: 'Challenge lab (9 missions per track)', color: '#F2C53D', detail: 'Beginner, Intermediate and Hard tracks with repair, diagnosis and customer reply.' },
      { label: 'The lab engine (lab-engine.js)', color: '#86CFAE', detail: 'Runs regression checks and scores correctness (50), reasoning (15), verification (15), communication (15), speed (5).' },
      { label: 'Plain JavaScript without a build step', color: '#E2B877', detail: 'Open index.html or run-local.bat; deployed via GitHub Pages.' },
    ],
  },
  {
    id: 'taskbra',
    shortName: 'Taskbra',
    name: 'Taskbra',
    repo: 'https://github.com/maabra/taskbra',
    note: {
      en: 'Personal task manager in strict TypeScript and plain HTML/CSS with cross-tab conflict detection.',
      hr: 'Osobni upravitelj zadataka u strogom TypeScriptu i čistom HTML/CSS-u s prepoznavanjem izmjena u drugoj kartici.',
    },
    layers: [
      { label: 'The task list', color: '#E2B877', detail: 'Three statuses, three priorities, tags, deadlines, search and undo.' },
      { label: 'Import and export', color: '#86CFAE', detail: 'Validated JSON import (up to 5 MB / 5,000 tasks) and backup export.' },
      { label: 'Noticing edits in another tab', color: '#F2C53D', detail: 'Checks for concurrent changes from other tabs before writing so nothing is overwritten.' },
      { label: 'Strict TypeScript and local storage', color: '#E2B877', detail: 'src/tasks.ts, src/main.ts and src/tasks.test.ts built with Vite.' },
    ],
  },
  {
    id: 'wa-pedigree-database',
    shortName: 'Pedigree DB',
    name: 'Pedigree database',
    repo: 'https://github.com/maabra/WA_PedigreeDatabase_FRONTEND',
    secondaryRepo: 'https://github.com/maabra/WA_PedigreeDatabase_BACKEND',
    note: {
      en: 'Two repositories combined into one sandwich: a Vue frontend and Express + MongoDB backend for purebred Cavalier King Charles Spaniel pedigrees.',
      hr: 'Dva repozitorija spojena u jedan sendvič: Vue frontend i Express + MongoDB backend za rodovnice čistokrvnih Cavalier King Charles španijela.',
    },
    layers: [
      { label: 'Dogs and their pages (Vue)', color: '#E2B877', detail: 'Profiles with name, sex, birth date, family tree and submission form.' },
      { label: 'Comparing two dogs for inbreeding', color: '#A82C20', detail: 'Checks shared ancestors across family trees to avoid inbreeding.' },
      { label: 'The CAC and CACIB list', color: '#F2C53D', detail: 'Separate ranking of dogs by show achievements.' },
      { label: 'Express server', color: '#0C4A4E', detail: 'REST routes to list, fetch, add, update and delete dog records.' },
      { label: 'MongoDB (Mongoose)', color: '#E2B877', detail: 'Backed by mongodb and mongoose in WA_PedigreeDatabase_BACKEND.' },
    ],
  },
];
