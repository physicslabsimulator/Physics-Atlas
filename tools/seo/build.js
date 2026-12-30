/* Writes the search-engine parts of every page from pages.txt and the catalogue in atlas.js:
   title, description, canonical, Open Graph and structured data in <head>; related links at the foot of each page;
   the full directory on the home page; sitemap.xml. Safe to run again: it replaces its own blocks.
   Usage, from the repository root:  node tools/seo/build.js  */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), SITE = 'https://physicslabsimulator.github.io/Physics-Atlas/';
const BRAND = 'Physics Atlas';
const HOME = {
  title: 'Physics Atlas: Free Virtual Physics Lab and Simulations',
  desc: 'Physics Atlas is a free virtual physics lab: 92 interactive simulations and practicals for classes 8 to 12, with theory, formulae and solved problems. No install.'
};
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

/* ---------- inputs ---------- */
const pages = {};
fs.readFileSync(path.join(__dirname, 'pages.txt'), 'utf8').split('\n').forEach(l => {
  if (!l.trim() || l[0] === '#') return;
  const [file, title, desc] = l.split('|').map(s => s.trim());
  pages[file] = { file, title, desc, name: title.split(': ')[0] };
});
const src = read('atlas.js'), a = src.indexOf('var CATALOG = ') + 14, b = src.indexOf('\n  ];', a) + 4;
const CATALOG = vm.runInNewContext('(' + src.slice(a, b) + ')', { G: {} });
const sections = CATALOG.map(d => {
  const files = [];
  d.groups.forEach(g => g.items.forEach(it => {
    const list = (it.sims || (it.file ? [it] : [])).map(s => s.file).filter(Boolean);
    list.forEach(f => { files.push(f); if (pages[f]) Object.assign(pages[f], { disc: d, topic: it.sims ? it.sims.map(s => s.file) : [], group: g.items.flatMap(i => (i.sims || [i]).map(s => s.file)).filter(Boolean) }); });
  }));
  return { title: d.title, files };
}).filter(s => s.files.length);

/* every page in the folder must be described and catalogued, and the reverse */
const onDisk = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'index.html' && !/^google[0-9a-f]+\.html$/.test(f));
const listed = new Set(sections.flatMap(s => s.files)), errs = [];
onDisk.forEach(f => { if (!pages[f]) errs.push(f + ': add a line to tools/seo/pages.txt'); if (!listed.has(f)) errs.push(f + ': not in the atlas.js catalogue'); });
Object.keys(pages).forEach(f => { if (!onDisk.includes(f)) errs.push(f + ': in pages.txt but there is no such page'); });
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }

/* ---------- blocks ---------- */
const S = '<!-- seo:start (written by tools/seo/build.js) -->', E = '<!-- seo:end -->';
const strip = (h, s, e) => { const i = h.indexOf(s); return i < 0 ? h : h.slice(0, i) + h.slice(h.indexOf(e, i) + e.length).replace(/^\n/, ''); };
function head(full, desc, url, data) {
  return [S, `<title>${esc(full)}</title>`, `<meta name="description" content="${esc(desc)}">`, `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">', `<meta property="og:site_name" content="${BRAND}">`, `<meta property="og:title" content="${esc(full)}">`,
    `<meta property="og:description" content="${esc(desc)}">`, `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${SITE}og-image.png">`,
    '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': data })}</script>`, E, ''].join('\n');
}
function setHead(h, block) {
  h = strip(h, S, E).replace(/<title>[\s\S]*?<\/title>\n?/, '');
  const m = h.match(/<meta name="?viewport"?[^>]*>\n?/), at = m.index + m[0].length;
  return h.slice(0, at) + block + h.slice(at);
}
const NS = '<!-- links:start (written by tools/seo/build.js) -->', NE = '<!-- links:end -->';
const site = { '@type': 'WebSite', '@id': SITE + '#site', name: BRAND, alternateName: 'Physics Atlas Virtual Physics Lab', url: SITE, inLanguage: 'en', description: HOME.desc };

/* ---------- topic pages ---------- */
Object.values(pages).forEach(p => {
  const url = SITE + p.file;
  let h = setHead(read(p.file), head(`${p.title} | ${BRAND}`, p.desc, url, [
    { '@type': 'LearningResource', '@id': url, name: p.name, headline: p.title, description: p.desc, url, inLanguage: 'en', isAccessibleForFree: true,
      learningResourceType: ['Simulation', 'Practice problem'], interactivityType: 'active', about: { '@type': 'Thing', name: 'Physics' }, isPartOf: site },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: BRAND, item: SITE }, { '@type': 'ListItem', position: 2, name: p.name, item: url }] }
  ]));
  /* neighbours: the same topic first, then the pages that follow this one in its group, then in its discipline */
  const all = sections.find(s => s.title === p.disc.title).files, turn = l => { const i = l.indexOf(p.file); return i < 0 ? l : l.slice(i + 1).concat(l.slice(0, i)); };
  const near = [...new Set([...turn(p.topic), ...turn(p.group), ...turn(all)])].filter(f => f !== p.file).slice(0, 6);
  const nav = `${NS}\n<nav class="at-more" aria-label="More simulations"><h2>More simulations in ${esc(p.disc.title)}</h2><ul>` +
    near.map(f => `<li><a href="${f}">${esc(pages[f].name)}</a></li>`).join('') + `</ul><p><a href="./">All Physics Atlas simulations</a></p></nav>\n${NE}\n`;
  h = strip(h, NS, NE);
  const i = h.lastIndexOf('<script src="phone.js">'), at = i < 0 ? h.lastIndexOf('</body>') : i;
  write(p.file, h.slice(0, at) + nav + h.slice(at));
});

/* ---------- home page ---------- */
let h = setHead(read('index.html'), head(HOME.title, HOME.desc, SITE, [site,
  { '@type': 'ItemList', name: 'Physics simulations', itemListElement: sections.flatMap(s => s.files).map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: pages[f].name, url: SITE + f })) }]));
h = strip(h, NS, NE);
const dir = `${NS}\n<details class="at-dir"><summary>List of all ${listed.size} simulations</summary>` + sections.map(s =>
  `<section><h3>${esc(s.title)}</h3><ul>` + s.files.map(f => `<li><a href="${f}">${esc(pages[f].name)}</a></li>`).join('') + '</ul></section>').join('') + `</details>\n${NE}\n`;
const f = h.indexOf('  <footer class="foot">');
write('index.html', h.slice(0, f) + dir + h.slice(f));

/* ---------- sitemap ---------- */
const git = (...x) => execFileSync('git', ['-C', ROOT, ...x], { encoding: 'utf8' }).trim();
const today = new Date().toISOString().slice(0, 10);
const day = f => git('status', '--porcelain', '--', f) ? today : git('log', '-1', '--format=%cs', '--', f) || today;
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['index.html', ...sections.flatMap(s => s.files)].map(f => `<url><loc>${SITE}${f === 'index.html' ? '' : f}</loc><lastmod>${day(f)}</lastmod></url>`).join('\n') + '\n</urlset>\n');
console.log(`${Object.keys(pages).length} pages, ${listed.size} catalogued`);
Object.values(pages).forEach(p => { if (p.title.length > 65) console.log('long title', p.title.length, p.file); if (p.desc.length > 165) console.log('long description', p.desc.length, p.file); });
