// Builds ctrblaze.com into dist/. No dependencies: `node build.mjs`
// --noindex  staging copy that search engines should skip
// --files    link to index.html files directly (for opening from disk)
import { mkdirSync, writeFileSync, readFileSync, readdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');
// The server caches CSS and JS, so their links carry a version that changes when they do
const CODE = readdirSync(join(root, 'static')).filter(f => /\.(css|js)$/.test(f)).sort();
const V = '?v=' + createHash('sha256').update(CODE.map(f => readFileSync(join(root, 'static', f))).join('')).digest('hex').slice(0, 8);
const NOINDEX = process.argv.includes('--noindex');
const FILES = process.argv.includes('--files');
const SITE = 'https://ctrblaze.com/';
const CALL = 'https://calendly.com/ctrblaze/first';
const REPO = 'https://github.com/MotherDoge/SEO/tree/main/';

// Set this to true once the game is in static/search-blitz-game/
const BLITZ_READY = false;

/* ---------- content ---------- */
// hidden: true keeps a tool off the site
const allTools = [
  {
    slug: 'schema-architect', name: 'Schema Architect', tone: 'lemon',
    live: 'seo-schema-architect/', code: 'schema-architect',
    short: 'Finds what\'s missing or broken in a page\'s schema, then writes the fix.',
    title: 'Schema Architect: free JSON-LD schema audit | CTR Blaze',
    desc: 'Audit the structured data on one page or many. See missing properties and errors, then copy corrected JSON-LD.',
    does: ['Audits one page, or many from a CSV or list of URLs', 'Works from JSON-LD, rendered HTML, plain text or a PDF', 'Separates critical errors from recommended properties', 'Cross-checks the issues Search Console gives you'],
    steps: ['Choose a single page or a bulk audit.', 'Paste the schema or the page\'s rendered HTML.', 'Read the findings, most serious first.', 'Copy the corrected JSON-LD into your page.'],
    ui: `<figure class="ui" aria-label="Example audit"><div class="h"><span>Product schema, example page</span></div><div><span>name</span><em>Found</em></div><div><span>image</span><em>Found</em></div><div><span>offers.price</span><em class="no">Missing</em></div></figure>`,
  },
  {
    hidden: true, slug: 'page-template-identifier', name: 'Page Template Identifier', tone: 'ice',
    // live: 'page-template-identifier/' once its /api server is running
    live: null, code: 'page-template-identifier',
    short: 'Groups a site\'s URLs into page templates and suggests a Schema.org type for each one.',
    title: 'Page Template Identifier: group URLs by template | CTR Blaze',
    desc: 'Turn a sitemap into a short list of page templates, with URL patterns, page counts and a suggested Schema.org type.',
    does: ['Reads robots.txt and nested sitemaps from a domain', 'Scans header and footer menus for pages the sitemap misses', 'Shows the URL pattern and page count for each template', 'Lists required and recommended schema properties'],
    steps: ['Enter a domain, scan its menus, or paste URLs.', 'Review the templates it finds.', 'Add your own pattern if one is missing.', 'Take each template to Schema Architect.'],
    ui: `<figure class="ui three pat" aria-label="Example result"><div class="h"><span>Pattern</span><span>Pages</span><span>Schema</span></div><div><span>/product/*</span><span>1,240</span><em class="n">Product</em></div><div><span>/blog/*</span><span>318</span><em class="n">BlogPosting</em></div><div><span>/stores/*</span><span>96</span><em class="n">LocalBusiness</em></div></figure>`,
  },
  {
    hidden: true, slug: 'js-website-audit', name: 'JS Heavy Website Audit', tone: 'pink',
    live: null, code: 'audit-js-heavy-websites',
    short: 'Compares a page before and after JavaScript runs, so you can see what a crawler might miss.',
    title: 'JavaScript SEO audit: raw vs rendered HTML | CTR Blaze',
    desc: 'Compare raw HTML with the JavaScript-rendered page and find titles, canonicals and schema that only appear after rendering.',
    does: ['Compares titles, descriptions and canonicals side by side', 'Finds JSON-LD that only exists after rendering', 'Accepts pasted HTML when a site blocks crawlers', 'Points out scripts the page depends on'],
    steps: ['Fetch the raw HTML, or paste the page source.', 'Paste the rendered HTML from your browser.', 'Run the comparison.', 'Fix what only appears in the rendered version.'],
    ui: `<figure class="ui three" aria-label="Example comparison"><div class="h"><span></span><span>Raw HTML</span><span>Rendered</span></div><div><span>Title</span><em>Found</em><em>Found</em></div><div><span>Canonical</span><em class="no">Missing</em><em>Found</em></div><div><span>JSON-LD</span><em class="no">Missing</em><em>Found</em></div></figure>`,
  },
  {
    slug: 'content-orchestrator', name: 'Aura Content Orchestrator', tone: 'peach',
    live: null, code: 'aura-content-orchestrator',
    short: 'Turns one goal and one audience into a content plan.',
    title: 'Aura Content Orchestrator: content plans from a goal | CTR Blaze',
    desc: 'Enter a site, a goal and an audience. Get content ideas with on-site, technical, community and outreach recommendations.',
    does: ['Builds ideas around one goal, audience and core message', 'Covers on-site work, technical SEO, community and outreach', 'Suggests media formats as well as pages', 'Saves your plans when you sign in with Google'],
    steps: ['Enter the site you want to improve.', 'Pick a goal and describe the audience.', 'Say the one thing people should remember.', 'Refine the plan and save it.'],
    ui: `<figure class="ui" aria-label="Example plan"><div class="h"><span>Goal: more demo requests</span></div><div><span>Comparison page</span><em class="n">On-site</em></div><div><span>Answer buyer questions</span><em class="n">Community</em></div><div><span>Two-minute product tour</span><em class="n">Video</em></div></figure>`,
  },
];
const tools = allTools.filter(t => !t.hidden);

// [screenshot in static/shots/, name, link, what it is, what Rahul did]
// Only fill the last part with work that is on record. Leave it empty otherwise.
const sites = [
  ['capykind', 'Capykind', 'https://capykind.com/', 'Job search with AI companions.', 'Product'],
  ['seafoodtrades', 'SeafoodTrades', 'https://www.seafoodtrades.com/', 'A marketplace for wholesale seafood.', 'Product'],
  ['concretedirect', 'ConcreteDirect', 'https://concretedirect.com/', 'Holcim\'s concrete ordering app.', 'Resource hub and LinkedIn content'],
  ['maqer', 'Holcim MAQER Ventures', 'https://holcimmaqerventures.com/', 'Holcim\'s startup fund.', 'Website pages, event launches and LinkedIn ads'],
  ['concretely', 'Concretely', SITE + 'concretely/', 'Software for concrete plants.', 'Website'],
  ['tattoopro', 'TattooPro', 'https://tattoopro.io/', 'Booking and payments for tattoo studios.', ''],
  ['thrillark', 'Thrillark', 'https://www.thrillark.com/', 'Tours and attraction tickets.', ''],
  ['mace', 'Mace', 'https://www.mace.com/', 'Personal safety products.', ''],
  ['snowfish', 'Snowfish', '', 'Seafood brand.', ''],
  ['punchey', 'Punchey', 'https://www.punchey.com/', 'Payments for local businesses.', ''],
  ['beamable', 'Beamable', 'https://beamable.com/', 'Backend tools for game studios.', ''],
];
// verb, skills, number, where the number comes from, scene in static/scenes.js, what the scene shows
const skills = [
  ['Get found', ['Technical SEO', 'AI search', 'Structured data', 'International SEO'], '30%', 'organic growth a year at Merkle, across 15+ countries', 'found', 'Search bots cross a city of web pages at night, find one client and light it up. It grows 30% taller.'],
  ['Build', ['AI agents', 'Automations', 'Websites', 'SEO tools'], '25', 'agents and sub-agents built for Capykind', 'build', 'Five agents direct twenty smaller ones as they fly in blocks and build a capybara.'],
  ['Lead', ['Roadmaps', 'Client reviews', 'Site migrations', 'Small teams'], '5', 'people on the team I led at Merkle', 'lead', 'One person shows a route on a board, runs ahead of a team of five and leads them up a mountain to plant a flag.'],
];
// dates, title, role, one line, screenshots, kind
// kind: job = left branch, build = right branch, one = no second branch at that time.
// start = the right branch begins here (open = still running), join = it rejoins the left one here.
const path = [
  ['Aug 2026 to now', 'Capykind', 'Product', 'Nobody should job hunt alone. So I built five AI companions to do it with you.', ['capykind'], 'build start open'],
  ['Sep 2025 to now', 'seoClarity', 'Enterprise SEO & Value Enablement Manager', 'I help big brands get found, and automate the audits and reviews that used to eat the week.', ['seoclarity'], 'job'],
  ['2025', 'SeafoodTrades', 'Product', 'It started as Whalelord. Now it matches seafood buyers with suppliers.', ['seafoodtrades'], 'build'],
  ['Apr to Dec 2025', 'Kelly Services', 'Business development rep for DoorDash', 'Signed up dozens of restaurants while I looked for my next SEO job.', [], 'job'],
  ['Feb 2025', 'Laid off', '', 'Eight months of looking. 150+ interviews. That search is why Capykind exists.', [], 'gap join'],
  ['Sep 2024 to Feb&nbsp;2025', 'MeanPug', 'SEO Account Strategist', 'SEO for law firms, plus Python scripts that saved 10+ hours a week.', ['meanpug'], 'one'],
  ['2023 to 2024', 'University of Illinois', 'M.S. Management', 'Moved from Kerala to Illinois.', [], 'one'],
  ['2020 to 2023', 'CTR Blaze', 'SEO Manager', 'An SEO agency. 10+ websites and platforms launched with a remote team.', ['concretedirect', 'maqer', 'concretely', 'tattoopro', 'beamable', 'thrillark'], 'build start tall'],
  ['2021 to 2023', 'Merkle', 'SEO Product Lead', 'Led five people on SEO for sites with over a million visits a month.', [], 'job fork'],
  ['2020 to 2021', 'ContentNinja', 'Project Manager', 'SEO and web projects across four industries.', [], 'job'],
  ['2017 to 2019', 'GrowthClub', 'SEO Content & Outreach Manager', '1M+ search impressions from content and links.', [], 'one join'],
  ['Sep 2018 to Sep 2019', 'Hapiens', 'Growth', 'Grew a trivia community to 10,000+ followers on WhatsApp and Instagram.', [], 'one'],
  ['Sep 2017 to Sep 2018', 'TechWyse', 'SEO', 'SEO at a digital marketing agency.', [], 'one'],
  ['Jul 2016 to May 2017', 'Sutherland', '', 'My first job after college.', [], 'one'],
  ['2012 to 2016', 'Mahatma Gandhi University', 'B.Tech, Electronics & Communication', 'Where it started, in Kerala.', [], 'one'],
];

/* ---------- shared pieces ---------- */
const FL = 'M3 3C38 1 79 9 95 42C99 50 98 56 96 61C91 55 85 53 79 55C86 61 89 68 88 77C81 70 74 70 68 73C61 77 57 73 51 73C46 74 46 79 50 82C55 86 58 92 56 99C24 92 4 56 3 3Z';
const CU = 'M23 23L60 37L46 43L60 57L53 64L39 50L34 63Z';
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset=".15" stop-color="#FFA51F"/><stop offset=".55" stop-color="#FF4B1A"/><stop offset="1" stop-color="#FF1467"/></linearGradient><symbol id="mark" viewBox="0 0 100 100"><path fill="url(#g)" d="${FL}"/><path fill="#fff" d="${CU}"/></symbol><symbol id="mag" viewBox="0 0 24 24"><g fill="none" stroke="#6A7296" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L22 22"/></g></symbol></defs></svg>`;
const logo = `<svg viewBox="0 0 596 92" aria-hidden="true"><g fill="none" stroke="#022386" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M45 24V18Q45 6 33 6H18Q6 6 6 18V74Q6 86 18 86H33Q45 86 45 74V68"/><path d="M62 6H112M87 6V86"/><path d="M130 86V6H156Q170 6 170 20V36Q170 50 156 50H130M152 50L172 86"/><path d="M308 46H336Q346 46 346 56V74Q346 86 334 86H308V6H332Q344 6 344 18V34Q344 46 334 46"/><path d="M368 6V86H406"/><path d="M424 86V20Q424 6 438 6H452Q466 6 466 20V86M424 58H466"/><path d="M482 6H528L482 86H530"/><path d="M590 6H550V86H590M550 46H584"/></g><svg x="188" y="-4" width="100" height="100" viewBox="0 0 100 100"><use href="#mark"/></svg></svg>`;

// link from a page at `depth` folders down to a site path like 'tools/'
const link = (depth, path) => {
  const [p, hash] = path.split('#');
  const base = (depth ? '../'.repeat(depth) : './') + p + (FILES && (p === '' || p.endsWith('/')) ? 'index.html' : '');
  return base + (hash ? '#' + hash : '');
};
const ext = t => (t.live ? SITE + t.live : REPO + t.code);

const tester = `<div class="test">
<div class="in"><label for="q">What someone searches</label><input id="q" autocomplete="off" value="seo tools">
<label for="t">Page title</label><input id="t" autocomplete="off" value="CTR Blaze: SEO tools and a game for learning search">
<label for="d">Meta description</label><textarea id="d" rows="4">Test a search snippet, try free SEO tools and learn search by playing Search Blitz. Built by Rahul Joseph.</textarea>
<div class="acts"><button class="btn" id="copy" type="button">Copy HTML tags</button><button class="link" id="long" type="button">Try one that's too long</button></div></div>
<div class="out"><div class="serp" aria-label="Preview of the search result"><div class="u"><svg aria-hidden="true"><use href="#mark"/></svg><div>Your site<small>https://example.com</small></div></div><div class="t" id="pt">CTR Blaze: SEO tools and a game for learning search</div><div class="d" id="pd">Test a search snippet, try free SEO tools and learn search by playing Search Blitz. Built by Rahul Joseph.</div></div>
<div class="fuse"><b id="px" aria-live="polite">Title width</b><div class="track"><i id="bar"></i><div class="lim"><span>about 580 px</span></div><svg id="tip" aria-hidden="true"><use href="#mark"/></svg></div><div style="height:26px"></div><ul class="checks" id="checks"></ul></div></div>
</div>
<p class="note">Google has <a href="https://developers.google.com/search/docs/appearance/title-link">no fixed title length</a> and trims to fit the screen. 580 pixels and 160 characters are common desktop estimates, and Google can rewrite either one.</p>`;

const blitzBox = `<div class="box" aria-hidden="true"><div><svg><use href="#mag"/></svg>search blitz<svg><use href="#mark"/></svg></div><div><svg><use href="#mag"/></svg>search blitz learning game</div><div><svg><use href="#mag"/></svg>search blitz ctr blaze</div><div><svg><use href="#mag"/></svg>search blitz by rahul joseph</div></div>`;
const blitzMail = `<a class="btn lem" href="mailto:rahul@ctrblaze.com?subject=Tell%20me%20when%20Search%20Blitz%20is%20live">Email me when it's live</a>`;

function page({ path, title, desc, body, depth, current = '', index = true, script = false, module = false, crumbs = null }) {
  const L = p => link(depth, p);
  const asset = p => (depth ? '../'.repeat(depth) : '') + p + (/\.(css|js)$/.test(p) ? V : '');
  const at = h => (h === '#contact' || (h[0] === '#' && !path) ? h : L(h));
  const items = [['#work', 'Work'], ['#skills', 'Skills'], ['#path', 'My path'], ['tools/', 'Tools'], ['search-blitz/', 'Search Blitz'], ['#contact', 'Contact']];
  const bar = `<${path ? 'header' : 'div'} class="w bar"><a class="logo" href="${L('')}" aria-label="CTR Blaze home">${logo}</a></${path ? 'header' : 'div'}>
<button class="mbtn" id="mbtn" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><i aria-hidden="true"></i></button>
<nav id="menu" class="menu" aria-label="Main" hidden><div class="w"><ul>${items.map(([h, n]) => `<li><a href="${at(h)}"${h === current ? ' aria-current="page"' : ''}>${n}</a></li>`).join('')}</ul><div class="mside"><a href="${CALL}">Book a call</a><a href="mailto:rahul@ctrblaze.com">rahul@ctrblaze.com</a><a href="https://www.linkedin.com/in/rahul-v-j/">LinkedIn</a><a href="https://github.com/MotherDoge">GitHub</a></div></div></nav>`;
  const ld = [];
  if (!path) ld.push({ '@type': 'WebSite', '@id': SITE + '#site', url: SITE, name: 'CTR Blaze', publisher: { '@id': SITE + '#org' }, author: { '@type': 'Person', name: 'Rahul Joseph', sameAs: ['https://www.linkedin.com/in/rahul-v-j/', 'https://github.com/MotherDoge'] } },
    { '@type': 'Organization', '@id': SITE + '#org', name: 'CTR Blaze', url: SITE, email: 'rahul@ctrblaze.com', telephone: '+12179543811' });
  if (crumbs) ld.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + p })) });
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${desc}">
${index && !NOINDEX ? `<link rel="canonical" href="${SITE + path}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#C1D9F0">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE + path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('fonts/barlow-semi-condensed-latin-700-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('style.css')}"><noscript><style>.mbtn{display:none}</style></noscript><script>try{if(document.createElement("canvas").getContext("webgl2")&&!navigator.connection?.saveData)document.documentElement.classList.add("can3d")}catch(e){}</script>
${ld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${sprite}
${body(L, bar)}
<footer id="contact"><div class="w"><h2>Say hello</h2>
<div class="ways"><a href="mailto:rahul@ctrblaze.com">rahul@ctrblaze.com</a><a href="https://wa.me/12179543811">WhatsApp +1 217 954 3811</a><a href="${CALL}">Book a call</a></div>
<div class="foot"><span>© ${new Date().getFullYear()} CTR Blaze</span><a href="https://github.com/MotherDoge/SEO">GitHub</a><a href="https://www.linkedin.com/in/rahul-v-j/">LinkedIn</a></div></div></footer>
<script type="module" src="${asset('site.js')}"></script>
${script ? `<script src="${asset('snippet.js')}"></script>` : ''}${module ? `<script type="module" src="${asset('home.js')}"></script>` : ''}
</body>
</html>
`;
}

const card = (t, L, h = 'h3') => `<article class="tool ${t.tone}"><${h}>${t.name}</${h}><p>${t.short}</p><div class="go"><a href="${ext(t)}">${t.live ? 'Open the tool' : 'Get the code'}</a><a href="${L(`tools/${t.slug}/`)}" aria-label="How it works: ${t.name}">How it works</a></div>${t.ui}</article>`;

/* ---------- pages ---------- */
const pages = [];

const shot = (f, alt, extra = '') => `<img src="shots/${f}.webp" alt="${alt}" width="1120" height="700"${extra}>`;
const nameOf = f => (sites.find(x => x[0] === f) || path.find(x => x[4][0] === f))[1];
pages.push({
  path: '', depth: 0, module: true,
  title: 'Rahul Joseph: SEO, AI search and agents | CTR Blaze',
  desc: 'Rahul Joseph gets brands found in search and AI answers. See the sites he has worked on, his path so far and free SEO tools.',
  body: (L, nav) => `<header class="hero" id="top">${nav}
<div class="w lead"><h1>I'm Rahul.<br>I get brands found.</h1><a class="btn" href="${CALL}">Book a call</a></div>
<section id="work" class="deck" aria-label="Work"><ul id="deck">${sites.map(([f, n, u, what, did], i) => `<li><${u ? `a href="${u}"` : 'div'} class="win">${shot(f, `${n} website`, i > 4 ? ' loading="lazy"' : '')}</${u ? 'a' : 'div'}><div class="cap"><h2>${n}</h2><p>${what}${did ? ` <b>${did}.</b>` : ''}</p></div></li>`).join('')}</ul>
<div class="ctl" hidden><button type="button" id="prev" aria-label="Previous site"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12l8 8"/></svg></button><button type="button" id="next" aria-label="Next site"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button></div></section></header>
<main id="main">
<p class="w note shots">Screenshots from December 2026. Some sites have changed since I worked on them.</p>
<section id="skills"><h2 class="w">What I'm good at</h2>${skills.map(([v, list, num, src, scene, alt]) => `<div class="band ${scene}"><canvas data-scene="${scene}" role="img" aria-label="${alt}"></canvas><div class="w"><div class="say"><h3>${v}</h3><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul><p><b>${num}</b> <span>${src}</span></p></div></div><button class="hold" type="button" aria-label="Pause animations" hidden><i aria-hidden="true"></i></button></div>`).join('')}</section>
<section class="w sec" id="path"><h2>My path</h2><div class="lanes"><p>Jobs</p><p>Builds</p></div><div class="path" id="fuse"><div class="wick" aria-hidden="true"><svg><use href="#mark"/></svg></div><ol>${path.map(([when, n, role, line, pics, kind]) => `<li class="${kind}${pics.length > 1 ? ' many' : ''}"><div class="what"><p class="when">${when}</p><h3>${n}</h3>${role ? `<p class="role">${role}</p>` : ''}<p>${line}</p></div>${pics.length ? `<div class="pics">${pics.map(f => shot(f, `${nameOf(f)} website`, ' loading="lazy"')).join('')}</div>` : ''}</li>`).join('')}</ol></div></section>
<section class="w sec" id="tools"><h2>Free tools</h2>
<div class="trio"><a class="tl ice" href="${L('tools/snippet-tester/')}"><h3>Snippet Tester</h3><p>See where Google cuts your title.</p></a>${tools.map(t => `<a class="tl ${t.tone}" href="${t.live ? ext(t) : L(`tools/${t.slug}/`)}"><h3>${t.name}</h3><p>${t.short}</p></a>`).join('')}</div></section>
<div class="w"><section class="blitz" id="search-blitz"><div><h2>Search Blitz</h2><p class="lede">A game for learning how search works.${BLITZ_READY ? '' : ' Coming soon.'}</p>${BLITZ_READY ? `<a class="btn lem" href="${L('search-blitz/')}">Play Search Blitz</a>` : blitzMail}</div><div class="keys">${blitzBox}<canvas id="keys" role="img" aria-label="Five keys that spell BLITZ. Type or press them."></canvas><p id="hint">Press the keys, or type them.</p></div></section></div>
</main>`,
});

pages.push({
  path: 'tools/', depth: 1, current: 'tools/',
  title: 'Free SEO tools for audits and content | CTR Blaze',
  desc: 'Free SEO tools: test a search snippet, audit and fix schema, and plan content around one goal.',
  crumbs: [['Home', ''], ['Tools', 'tools/']],
  body: (L, nav) => `${nav}<main id="main" class="w page"><h1>Free SEO tools</h1><p class="lede" style="margin:14px 0 34px">Start with the <a href="${L('tools/snippet-tester/')}">search snippet tester</a>, or pick the part of an audit you're stuck on.</p><div class="grid">${tools.map(t => card(t, L, 'h2')).join('\n')}</div><p class="note">The results shown are examples, not real sites.</p></main>`,
});

pages.push({
  path: 'tools/snippet-tester/', depth: 2, script: true, current: 'tools/',
  title: 'Search snippet tester: check title width | CTR Blaze',
  desc: 'See how your page title and meta description could look in Google, measured in pixels, before you publish.',
  crumbs: [['Home', ''], ['Tools', 'tools/'], ['Snippet tester', 'tools/snippet-tester/']],
  body: (L, nav) => `${nav}<main id="main" class="w page plain"><p class="crumb"><a href="${L('tools/')}">All tools</a></p><h1>Search snippet tester</h1><p class="lede" style="margin-top:14px">See where your title gets cut before Google does it for you.</p>${tester}
<div class="how"><div><h2>Why pixels, not characters</h2><p>Search results have a fixed width, and letters don't. A title full of W's runs out of room long before one full of i's, so counting characters only gets you close.</p></div><div><h2>Write the title first</h2><p>Put the words people search near the front, say what the page is, and leave the brand for the end. If something gets cut, it should be the part you can lose.</p></div></div></main>`,
});

for (const t of tools) pages.push({
  path: `tools/${t.slug}/`, depth: 2, current: 'tools/', title: t.title, desc: t.desc,
  crumbs: [['Home', ''], ['Tools', 'tools/'], [t.name, `tools/${t.slug}/`]],
  body: (L, nav) => `${nav}<main id="main" class="w page"><p class="crumb"><a href="${L('tools/')}">All tools</a></p>
<section class="two ${t.tone}"><div class="cp"><h1>${t.name}</h1><p class="lede">${t.short}</p><a class="btn" href="${ext(t)}">${t.live ? 'Open the tool' : 'Get the code on GitHub'}</a></div>${t.ui}</section><p class="note">The result shown is an example, not a real site.</p>
<div class="how"><div><h2>What it does</h2><ul>${t.does.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>How to use it</h2><ol>${t.steps.map(x => `<li>${x}</li>`).join('')}</ol></div></div>
<section class="more"><h2>Other tools</h2><ul><li><a href="${L('tools/snippet-tester/')}">Search snippet tester</a></li>${tools.filter(o => o !== t).map(o => `<li><a href="${L(`tools/${o.slug}/`)}">${o.name}</a></li>`).join('')}</ul></section></main>`,
});

pages.push({
  path: 'search-blitz/', depth: 1, current: 'search-blitz/', index: BLITZ_READY,
  title: 'Search Blitz: a game for learning search | CTR Blaze',
  desc: 'Search Blitz is a game for learning how search works, made by Rahul Joseph.',
  body: (L, nav) => `${nav}<main id="main" class="w page"><section class="blitz" style="margin-top:0"><div><h1>Search Blitz</h1><p class="lede">A game for learning how search works. ${BLITZ_READY ? '' : 'Coming soon.'}</p>${BLITZ_READY ? `<a class="btn lem" href="${L('search-blitz-game/')}">Start playing</a>` : blitzMail}</div>${blitzBox}</section></main>`,
});

/* ---------- write ---------- */
rmSync(out, { recursive: true, force: true });
cpSync(join(root, 'static'), out, { recursive: true });
for (const f of CODE.filter(f => f.endsWith('.js') && f !== 'three.min.js')) writeFileSync(join(out, f), readFileSync(join(out, f), 'utf8').replace(/'(\.\/[\w.-]+\.js)'/g, `'$1${V}'`));
for (const p of pages) {
  const dir = join(out, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(p));
}
writeFileSync(join(out, '404.html'), page({
  path: '404.html', depth: 0, index: false, title: 'Page not found | CTR Blaze', desc: 'This page has moved or no longer exists.',
  body: (L, nav) => `${nav}<main id="main" class="w page"><h1>That page is gone</h1><p class="lede" style="margin:14px 0 24px">The site has been rebuilt, and some old pages didn't come along.</p><a class="btn" href="/">Go to the home page</a></main>`,
}).replaceAll('href="./', 'href="/').replace(/(href|src)="(style\.css|site\.js|favicon\.svg|fonts\/)/g, '$1="/$2'));

if (!NOINDEX) {
  const urls = pages.filter(p => p.index !== false).map(p => SITE + p.path);
  urls.push(...tools.filter(t => t.live).map(t => SITE + t.live));
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  writeFileSync(join(out, '.htaccess'), `DirectoryIndex index.html index.php
ErrorDocument 404 /404.html

RewriteEngine On

# Old WordPress pages
RewriteRule ^services/?$ /#skills [R=301,L,NE]
RewriteRule ^contact/?$ /#contact [R=301,L,NE]
RewriteRule ^(portfolio|work)(/.*)?$ /#work [R=301,L,NE]
RewriteRule ^tools/(page-template-identifier|js-website-audit)/?$ /tools/ [R=302,L]
RewriteRule ^enterprise-seo-conusltants-mpg-city-of-mpg-state-name/?$ / [R=301,L]
RewriteRule ^(sitemap_index|page-sitemap|elemenfolio-sitemap)\\.xml$ /sitemap.xml [R=301,L]

# Generated Illinois city pages: gone for good
RewriteRule ^il(/.*)?$ - [G,L]
RewriteRule ^mpg-sitemap-il-cities\\.xml$ - [G,L]
`);
}
console.log(`Built ${pages.length + 1} pages into dist/`);
