/*
  Project content for the portfolio.

  To add a project later: copy one entry below, change the fields, and save.
  The card on the main page and the full detail view are both built from this.

  Fields
    id         short, lowercase, no spaces. Used in the shareable link: yoursite/#id
    title      project name
    badge      small tag next to the title (e.g. "in progress"), or null
    oneLiner   one plain-English sentence shown on the card
    stats      up to 4 { value, label } pairs shown as the number row
    tags       tech tags
    simple     plain-language description (for non-technical readers)
    technical  list of paragraphs; light HTML allowed (<strong>, <code>)
    caseStudy  { problem, constraint, decision, result, resultLabel? } short plain text; resultLabel defaults to "result"
    gallery    list of { src, thumb, label, alt }; opens in the full-size image viewer
    diagrams   one or more flow diagrams shown under "how it works" (tabs appear if there are 2+)
    links      buttons in the detail view; `contact` must be a key in main.js `contacts`

  A diagram
    id, label     tab name; `tag` adds a small badge to the tab (e.g. "planned")
    caption       one line shown above the diagram
    image         optional full flowchart image, opened by "View full flowchart"
    note          optional small footnote under the diagram
    nodes         the boxes, top to bottom:
        { title, sub }                 a normal step
        tag                            small label on the box (e.g. "cache level 1")
        io: true                       highlight as a start/end point
        planned: true                  dashed box = not built yet
        arrow: 'label'                 text on the arrow leaving this box
        exit: { label, text, tone }    a side branch; tone = good | warn | planned | neutral
        { divider: 'text' }            a labelled break (e.g. "for each site")
*/
window.PROJECTS = [
  {
    id: 'scrollping',
    title: 'ScrollPing',
    badge: 'live',
    oneLiner: 'A free Telegram bot that messages you when a manga, manhwa or manhua you follow gets a new chapter.',
    stats: [
      { value: '9', label: 'supported sites' },
      { value: '30 days', label: 'burn-in before release' },
      { value: '732', label: 'scraper runs in burn-in' },
      { value: '419', label: 'test alerts sent' }
    ],
    tags: ['Python', 'BeautifulSoup', 'PostgreSQL', 'Supabase', 'Telegram Bot API', 'GitHub Actions', 'Docker'],
    simple:
      'Readers of manga, manhwa and manhua keep refreshing sites to see if a new chapter is out. With ScrollPing you ' +
      'paste a link to a series into a Telegram bot, and it messages you when a new chapter appears, with a link to ' +
      'the original site. Sites are checked about every hour, and trouble on one site does not stop the others.',
    technical: [
      'Two programs share one Supabase database: an <strong>hourly scraper</strong> on GitHub Actions and an ' +
        '<strong>always-on bot</strong> on Render, both on free tiers.',
      'Alerts go into a <strong>database queue</strong> before a chapter is marked as seen, so a crash does not lose ' +
        'them. Rows are claimed with <code>FOR UPDATE SKIP LOCKED</code>, retried on failure and recovered if a run dies ' +
        'halfway. Early-access chapters are timed per reader.',
      'Each site has its own health status, with admin alerts, a daily digest and outage notices to followers. ' +
        'The code went through a security audit before release and is covered by automated tests run on every push.'
    ],
    gallery: [
      { src: 'images/scrollping-landing.webp', thumb: 'images/thumb-scrollping-landing.webp', label: 'Website',
        alt: 'ScrollPing landing page on desktop' },
      { src: 'images/scrollping-landing-mobile.webp', thumb: 'images/thumb-scrollping-landing-mobile.webp', label: 'Website on phone',
        alt: 'ScrollPing landing page on a phone' },
      { src: 'images/scrollping-start.webp', thumb: 'images/thumb-scrollping-start.webp', label: 'Starting the bot',
        alt: 'ScrollPing welcome message in Telegram' },
      { src: 'images/scrollping-add.webp', thumb: 'images/thumb-scrollping-add.webp', label: 'Following a series',
        alt: 'Adding a series to ScrollPing by pasting its link' },
      { src: 'images/scrollping-alert.webp', thumb: 'images/thumb-scrollping-alert.webp', label: 'A new chapter alert',
        alt: 'ScrollPing new chapter alert in Telegram' }
    ],
    caseStudy: {
      problem: 'Readers keep revisiting several manga, manhwa and manhua sites to check whether a new chapter is out.',
      constraint: 'Free-tier services only, and third-party sites that can change, block or fail at any time.',
      decision: 'Write every alert to a queue before marking the chapter as seen, and fetch and parse each site on its own, so one broken site or a crashed run does not take the rest with it.',
      result: 'A 30-day burn-in on 3 test accounts had no missed, wrongful or early alerts. Core delivery passed, with exceptions: two sites were blocked for days, and a setup mistake of mine stopped runs for 5.5 hours. Released in December 2026.'
    },
    diagrams: [
      {
        id: 'overview',
        label: 'System overview',
        caption: 'The main parts and how they connect.',
        nodes: [
          { io: true, title: 'cron-job.org', sub: 'Triggers a check every hour.' },
          { title: 'Scraper on GitHub Actions', sub: 'Reads the 9 sites and queues alerts for new chapters.' },
          { title: 'Supabase (PostgreSQL)', sub: 'Holds series, readers and the alert queue.' },
          { title: 'Alerts go out through Telegram', sub: 'The scraper takes due alerts from the queue and sends them with the Bot API.' },
          { io: true, title: 'Reader', sub: 'Gets alerts, and manages series through the bot on Render, which reads and writes the same database.' }
        ]
      },
      {
        id: 'backend',
        label: 'Scraper run',
        caption: 'One hourly run, from trigger to alerts.',
        nodes: [
          { io: true, title: 'Hourly trigger', sub: 'cron-job.org starts a GitHub Actions workflow.' },
          { title: 'Open the run log and tidy the queue', sub: 'Recovers rows a dead run left half-sent, cancels ended subscriptions and expires stale alerts.' },
          { divider: 'for each site' },
          { title: 'Fetch and parse', sub: 'Retries temporary failures, then reads chapter links and lock state.',
            exit: { label: 'site fails', tone: 'warn', text: 'Marked as failed. The other sites carry on.' } },
          { title: 'Compare with the database', sub: 'Finds chapters newer than the last one seen.' },
          { divider: 'all sites done' },
          { title: 'Queue, then update', sub: 'One queue row per chapter and reader is inserted before the series is updated.' },
          { title: 'Claim and send', sub: 'Due rows are claimed, sent through Telegram and acknowledged one by one.',
            exit: { label: 'send fails', tone: 'warn', text: 'The row stays in the queue and is retried.' } },
          { io: true, title: 'Health and notices', sub: 'Alerts the admin about failing sites, tells followers about long outages and closes the run log.' }
        ]
      },
      {
        id: 'user-flow',
        label: 'User flow',
        caption: 'How a reader uses ScrollPing.',
        nodes: [
          { io: true, title: 'Open the bot', sub: 'Tapping Start in Telegram is the whole sign-up.' },
          { title: 'Paste a link', sub: '/add with a series or chapter link from a supported site.' },
          { title: 'Manage', sub: 'List or remove series, change reading status and early-access settings, or send feedback.' },
          { io: true, title: 'Get pinged', sub: 'New chapters arrive in one message, with links to the original site.' }
        ]
      }
    ],
    links: [
      { label: 'Website \u2197', contact: 'scrollping-site' },
      { label: 'Telegram bot \u2197', contact: 'scrollping-bot' },
      { label: 'Public repo \u2197', contact: 'scrollping-github' }
    ]
  },
  {
    id: 'crashlab',
    title: 'CrashLab',
    badge: 'hackathon \u00b7 CodeOlympics',
    oneLiner: 'Crashes a small database on purpose to find the bugs that lose your data.',
    stats: [
      { value: '6', label: 'switchable bugs' },
      { value: '100K', label: 'seeded cases, fixed store: no failures' },
      { value: '106K', label: 'exhaustive crash cases' },
      { value: '163\u21922', label: 'ops after shrinking one failure' }
    ],
    tags: ['TypeScript', 'Node.js', 'React', 'Vitest'],
    simple:
      'When a computer crashes mid-save, a database can lose or damage data it said was safe. CrashLab runs a small ' +
      'database on a pretend disk, crashes it at chosen moments and checks what survived. When something breaks, it ' +
      'cuts the steps down to the fewest that still show the problem, so it is easy to understand.',
    technical: [
      'A deterministic test harness for a <strong>write-ahead-log</strong> key-value store. The simulated disk can ' +
        'drop, reorder or tear writes that were not yet synced, and the same seed always gives the same run.',
      'I built the test machinery: <strong>generator, runner, shrinker, statistics and CLI</strong>. My teammate built ' +
        'the system under test. Passing these finite searches is not a proof of correctness.'
    ],
    gallery: [
      { src: 'images/crashlab-replay.webp', thumb: 'images/thumb-crashlab-replay.webp', label: 'Replaying a crash',
        alt: 'CrashLab Replay screen showing writes across the database files' },
      { src: 'images/crashlab-compare.webp', thumb: 'images/thumb-crashlab-compare.webp', label: 'Bug against fix',
        alt: 'CrashLab Compare screen showing a failing and a passing run' },
      { src: 'images/crashlab-stats.webp', thumb: 'images/thumb-crashlab-stats.webp', label: 'Failure rates',
        alt: 'CrashLab statistics screen with failure rates per bug' },
      { src: 'images/crashlab-run.webp', thumb: 'images/thumb-crashlab-run.webp', label: 'Start screen',
        alt: 'CrashLab start screen with sample traces' }
    ],
    caseStudy: {
      problem: 'Durability bugs only show up if a crash lands at exactly the wrong moment, so normal tests rarely catch them.',
      constraint: 'Every failure has to be reproducible from a seed, with no real disk, clock or randomness inside the database being tested.',
      decision: 'Put the whole store on a simulated disk behind one pure function, then search many seeded workloads and shrink each failure.',
      result: 'All 6 planted bugs are found in multi-crash runs, and no failures were found in the fixed store across 100,000 seeded cases.'
    },
    diagrams: [
      {
        id: 'loop',
        label: 'Test loop',
        caption: 'What happens for each seed.',
        nodes: [
          { io: true, title: 'Seed', sub: 'Decides the whole run.' },
          { title: 'Generate a workload', sub: 'Operations plus the points where the disk crashes.' },
          { title: 'Run on the fake disk', sub: 'Unsynced writes may be dropped, reordered or torn.' },
          { title: 'Recover and check', sub: 'Compares what survived with what the store had confirmed.',
            exit: { label: 'all rules hold', tone: 'good', text: 'Move on to the next seed.' }, arrow: 'failure' },
          { title: 'Shrink', sub: 'Removes steps and crashes while the same failure still happens.' },
          { io: true, title: 'Minimal trace', sub: 'Replayable in the web app, with a plain-words explanation.' }
        ]
      }
    ],
    links: [
      { label: 'Live demo \u2197', contact: 'crashlab-demo' },
      { label: 'GitHub \u2197', contact: 'crashlab-github' }
    ]
  },
  {
    id: 'geocoderz',
    title: 'GeoCoderZ',
    badge: null,
    oneLiner: 'Finds the real place behind vague location names in Indian incident reports.',
    stats: [
      { value: '2813\u21921391ms', label: 'repeat-lookup latency' },
      { value: '780K+', label: 'gazetteer rows' },
      { value: '121K+', label: 'alternate names' },
      { value: '21', label: 'automated tests' }
    ],
    tags: ['FastAPI', 'spaCy', 'PostGIS', 'Supabase', 'React-Leaflet'],
    simple:
      'Incident reports often mention a place by name, but many towns share the same name. ' +
      'GeoCoderZ works out which one is meant and puts it on the map. Instead of just guessing ' +
      'the biggest town, it looks at clues like the region mentioned and which places are nearby. ' +
      'Places it has looked up before come back about twice as fast. When it isn\u2019t sure, it says ' +
      'so and gives a reason, instead of showing a wrong location with confidence.',
    technical: [
      'Automatically identifies the correct location from ambiguous incident reports \u2014 like two towns ' +
        'sharing a name \u2014 through a four-stage pipeline backed by a 780K+ row gazetteer. A two-level cache ' +
        'cuts repeat-lookup time roughly in half, and a scoring engine weighs regional context over guessing ' +
        'by population alone.',
      'Schema: <strong>6-table PostgreSQL/PostGIS</strong> design with a <code>121K+</code> row alternate-name ' +
        'table feeding candidate lookup. Disambiguation scoring combines <strong>region hints</strong>, ' +
        '<strong>spatial proximity</strong>, and population priors, with confidence capped on unsupported ' +
        'matches \u2014 verified by a <strong>21-case automated test suite</strong> (unit + live integration). ' +
        'Out-of-scope queries degrade gracefully via a local-to-Nominatim fallback, returning a stated reason ' +
        'instead of a silently wrong coordinate.'
    ],
    gallery: [
      { src: 'images/geomapai-workspace.webp', thumb: 'images/thumb-geomapai-workspace.webp', label: 'GeoMapAI workspace: a real run',
        alt: 'GeoMapAI workspace after a run: 19 locations found, 12 resolved, 7 need review, 73% average confidence' },
      { src: 'images/geomapai-map.webp', thumb: 'images/thumb-geomapai-map.webp', label: 'Resolved places on the map',
        alt: 'GeoMapAI map view with 12 resolved locations plotted across India' },
      { src: 'images/geomapai-landing.webp', thumb: 'images/thumb-geomapai-landing.webp', label: 'GeoMapAI landing page',
        alt: 'GeoMapAI landing page: find every affected place without reading every report' },
      { src: 'images/geocoderz-flow.webp', thumb: 'images/thumb-geocoderz-flow.webp', label: 'GeoCoderZ backend flowchart',
        alt: 'GeoCoderZ backend request flowchart' }
    ],
    caseStudy: {
      problem: 'Incident reports name towns and landmarks without enough context to say which place is meant, and many names are shared by several places.',
      constraint: 'A wrong match is worse than admitting doubt, so every answer needs a confidence and a reason. It also had to run against a 780K+ row local gazetteer without leaning on an external geocoder.',
      decision: 'Check two caches first, then the local gazetteer, and use India-scoped Nominatim only as a fallback (failed lookups are not cached). Ambiguous names are scored on population, proximity and region hints, not \u201cbiggest wins\u201d.',
      result: 'Repeat-lookup latency went from 2813 ms to 1391 ms, and a 21-case test suite covers unit and live paths. The GeoMapAI screenshots show a real run: 19 places found, 12 resolved, 7 flagged for review.'
    },
    diagrams: [
      {
        id: 'request-flow',
        label: 'Request flow',
        caption: 'What happens to every text sent to POST /resolve, one place name at a time.',
        image: 'images/geocoderz-flow.webp',
        imageAlt: 'Full GeoCoderZ backend flowchart',
        nodes: [
          { io: true, title: 'POST /resolve',
            sub: 'Receives the text and logs a resolution_requests row (position tracking starts here). spaCy then pulls out the place-name spans.' },
          { divider: 'for each extracted name' },
          { title: 'Fast-path check', tag: 'cache level 1',
            sub: 'Looks the raw name up in the raw_name_fast_path view.',
            arrow: 'miss',
            exit: { label: 'hit', tone: 'good', text: 'Use the stored result directly. Skips cleanup, lookup and disambiguation.' } },
          { title: 'rapidfuzz cleanup',
            sub: 'Normalizes spelling and matches known aliases.' },
          { title: 'Resolved-places check', tag: 'cache level 2',
            sub: 'Does the cleaned name already exist in resolved_places?',
            arrow: 'miss',
            exit: { label: 'hit', tone: 'good', text: 'Reuse the existing resolution. Skips lookup and disambiguation, and writes a new raw_name_aliases row.' } },
          { title: 'Local GeoNames lookup',
            sub: 'Searches the local 780K+ row gazetteer first.',
            arrow: 'not found',
            exit: { label: 'found', tone: 'neutral', text: 'Skips the fallback and goes straight to disambiguation.' } },
          { title: 'Nominatim fallback', tag: 'India-scoped',
            sub: 'Only used when the local lookup finds nothing.',
            arrow: 'found',
            exit: { label: 'not found', tone: 'warn', text: 'Marks this one name as failed. It is not cached, so it gets a fresh retry next time.' } },
          { title: 'Disambiguate & store',
            sub: 'Scores the candidates by population, proximity and region hints, and returns a confidence and a reason. Then writes a new resolved_places row, followed by a new raw_name_aliases row.' },
          { divider: 'all names done' },
          { io: true, title: 'Response assembly',
            sub: 'Combines every name\u2019s result using its original position in the text, and returns JSON per the API contract.' }
        ]
      }
    ],
    links: [
      { label: 'Live demo \u2197', contact: 'geocoderz-demo' },
      { label: 'GitHub \u2197', contact: 'geocoderz-github' }
    ]
  }
];
