#!/usr/bin/env node
/* Smart100 site generator. Markdown long reads in src/articles -> a static site in dist/smart100.
   An article may be split across files that share its number: 001-a.md, 001-b.md, 001-c.md. They are joined in name order. */
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const fig = require('./src/figures.js');
const { TRACKS, ARTICLES, pad3 } = require('./src/syllabus.js');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'dist', 'smart100');
const SITE = { name: 'Smart100', tagline: 'One hundred long reads on how the world works', author: 'Rupesh Koirala', authorUrl: 'https://rupeshkoirala.com', repo: 'https://github.com/RupeshKoirala/smart100', year: 2026 };
const WPM = 170;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => marked.parseInline(String(s));
const unent = s => String(s).replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const slugify = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&(#39|#x27|rsquo|lsquo|apos);/g, '').replace(/&#?[a-z0-9]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hrs = m => (m / 60).toFixed(1).replace(/\.0$/, '');

/* ---------- Parse an article ---------- */
function parseDoc(raw, name) {
  raw = raw.replace(/\r/g, '');
  const cut = raw.indexOf('\n---\n');
  if (cut < 0) throw new Error('Missing --- after the header in article ' + name);
  const meta = {};
  raw.slice(0, cut).split('\n').forEach(line => { const m = line.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim(); });
  const chunks = raw.slice(cut + 5).split(/^=== */m);
  const d = { meta, body: chunks[0], quiz: [], terms: [], deeper: '', sources: [] };
  chunks.slice(1).forEach(ch => {
    const nl = ch.indexOf('\n'), kind = ch.slice(0, nl).trim().split(':')[0].trim(), text = ch.slice(nl + 1);
    const lines = text.split('\n').map(l => l.trimEnd()).filter(l => l.trim() !== '');
    if (kind === 'quiz') {
      let cur = null;
      lines.forEach(l => {
        if (/^\? /.test(l)) { cur = { q: l.slice(2), o: [], a: -1, why: '' }; d.quiz.push(cur); }
        else if (/^[-*] /.test(l) && cur) { if (l[0] === '*') cur.a = cur.o.length; cur.o.push(l.slice(2).trim()); }
        else if (/^! /.test(l) && cur) cur.why = l.slice(2);
      });
    } else if (kind === 'terms') {
      lines.forEach(l => { const i = l.indexOf(': '); if (i > 0) d.terms.push({ term: l.slice(0, i).trim(), def: l.slice(i + 2).trim() }); });
    } else if (kind === 'deeper') d.deeper = text.trim();
    else if (kind === 'sources') {
      lines.forEach(l => { const m = l.match(/^- \[(.+?)\]\((https?:\/\/[^)]+)\)\s*(.*)$/); if (m) d.sources.push({ title: m[1], url: m[2], note: m[3] || '' }); });
    } else throw new Error('Unknown section "=== ' + kind + '" in article ' + name);
  });
  return d;
}

/* ---------- Markdown body -> HTML (figures and callout boxes first, then heading ids) ---------- */
function renderBody(md) {
  const slots = [], toc = [], used = {};
  const hold = html => { slots.push(html); return '\n\nS100SLOT' + (slots.length - 1) + 'END\n\n'; };
  md = md.replace(/```fig +(\w+)\n([\s\S]*?)```/g, (_, type, spec) => hold(fig.render(type, spec, {})));
  md = md.replace(/^:::(\w+)(?: +(.*))?\n([\s\S]*?)\n:::[ \t]*$/gm, (_, kind, title, inner) => {
    const labels = { example: 'Example', case: 'Case', warn: 'Watch out', note: 'Note', data: 'The numbers', takeaways: 'Key takeaways', tip: 'In practice', phrase: 'Phrases you will hear', myth: 'Common mistake', compare: 'Compared with elsewhere' };
    const head = '<p class="box-label">' + esc(labels[kind] || 'Note') + '</p>' + (title ? '<p class="box-title">' + inline(title) + '</p>' : '');
    return hold('<aside class="box ' + kind + '">' + head + marked.parse(inner) + '</aside>');
  });
  let html = marked.parse(md);
  html = html.replace(/<p>S100SLOT(\d+)END<\/p>/g, (_, i) => slots[+i]).replace(/S100SLOT(\d+)END/g, (_, i) => slots[+i]);
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => { let id = slugify(inner) || 'section'; while (used[id]) id += '-2'; used[id] = 1; toc.push({ id, text: unent(inner.replace(/<[^>]+>/g, '')) }); return '<h2 id="' + id + '">' + inner + '</h2>'; });
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (m, inner) => { const cols = ((inner.match(/<thead>[\s\S]*?<\/thead>/) || [''])[0].match(/<th[ >]/g) || []).length; return '<div class="table-wrap"><table' + (cols && cols <= 2 ? ' class="narrow"' : '') + '>' + inner + '</table></div>'; });
  html = html.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
  return { html, toc };
}
const countWords = md => md.replace(/```fig[\s\S]*?```/g, m => m.replace(/^(```.*|\w+:)/gm, ' ')).replace(/[#*_>`|:\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;

/* Authors tend to put the right answer third. Spread it evenly across the positions, in an order fixed per article,
   keeping the wrong options in the order they were written. */
function spreadAnswers(quiz, seed) {
  let s = Math.imul(seed + 1, 2654435761) >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const slots = quiz.map((q, i) => i % 4);
  for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
  quiz.forEach((q, i) => { const right = q.o[q.a], rest = q.o.filter((_, k) => k !== q.a), at = Math.min(slots[i], rest.length); rest.splice(at, 0, right); q.o = rest; q.a = at; });
}

/* ---------- Load content ---------- */
const groups = {};
fs.readdirSync(path.join(SRC, 'articles')).filter(f => /^\d{3}(-[a-z0-9]+)?\.md$/.test(f)).sort().forEach(f => { (groups[f.slice(0, 3)] = groups[f.slice(0, 3)] || []).push(f); });
const docs = Object.keys(groups).sort().map(key => {
  const raw = groups[key].map(f => fs.readFileSync(path.join(SRC, 'articles', f), 'utf8').trim()).join('\n\n');
  const d = parseDoc(raw, key), n = parseInt(d.meta.n || key, 10), entry = ARTICLES.find(a => a.n === n);
  if (!entry) throw new Error('Article ' + key + ' is not in the syllabus');
  if (n !== parseInt(key, 10)) throw new Error('Article ' + key + ' has n: ' + d.meta.n);
  if (d.quiz.length < 8) throw new Error('Article ' + key + ' needs at least 8 quiz questions, has ' + d.quiz.length);
  d.quiz.forEach((q, i) => { if (q.a < 0 || q.o.length < 3 || !q.why) throw new Error('Article ' + key + ': quiz question ' + (i + 1) + ' needs options, one * answer and a ! explanation'); });
  spreadAnswers(d.quiz, n);
  const words = countWords(d.body), rendered = renderBody(d.body);
  return Object.assign(d, entry, { title: d.meta.title || entry.title, summary: d.meta.summary || '', updated: d.meta.updated || '', words, min: Math.max(1, Math.round(words / WPM)), html: rendered.html, toc: rendered.toc, trackObj: TRACKS[entry.track - 1] });
});
const byN = {}; docs.forEach(d => { byN[d.n] = d; });
const totals = { words: docs.reduce((a, d) => a + d.words, 0), min: docs.reduce((a, d) => a + d.min, 0), questions: docs.reduce((a, d) => a + d.quiz.length, 0) };

/* ---------- Art ---------- */
const mark = () => '<svg viewBox="0 0 32 32" width="30" height="30" focusable="false"><rect width="32" height="32" rx="7" class="mk-bg"/>' + [0, 1, 2].map(r => [0, 1, 2].map(c => '<rect x="' + (7 + c * 6.5) + '" y="' + (7 + r * 6.5) + '" width="5" height="5" rx="1.2" class="' + (r === 1 && c === 1 ? 'mk-cap' : 'mk-mt') + '"/>').join('')).join('') + '</svg>';
// A banner of all 100: ten tracks side by side, each two columns of five cells.
function bannerArt(current) {
  const W = 900, H = 240, cell = 34, gap = 8, x0 = (W - (20 * cell + 19 * gap + 9 * 6)) / 2, y0 = (H - (5 * cell + 4 * gap)) / 2;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" class="banner-svg" focusable="false"><rect width="' + W + '" height="' + H + '" class="sky"/>';
  ARTICLES.forEach(a => {
    const t = a.track - 1, k = (a.n - 1) % 10, col = t * 2 + Math.floor(k / 5), row = k % 5;
    const x = x0 + col * (cell + gap) + t * 6, y = y0 + row * (cell + gap);
    s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + cell + '" height="' + cell + '" rx="7" class="bcell st' + a.track + (a.n === current ? ' is-here' : byN[a.n] ? ' is-pub' : '') + '"/>';
    if (a.n === current) s += '<text x="' + (x + cell / 2).toFixed(1) + '" y="' + (y + cell / 2 + 4.5).toFixed(1) + '" text-anchor="middle" class="bnum">' + a.n + '</text>';
  });
  return s + '</svg>';
}

function gridArt() {
  const c = 30, g = 6, W = 10 * c + 9 * g;
  let s = '<svg viewBox="0 0 ' + W + ' ' + W + '" class="cover-grid" focusable="false">';
  ARTICLES.forEach(a => { const r = a.track - 1, k = (a.n - 1) % 10; s += '<rect x="' + k * (c + g) + '" y="' + r * (c + g) + '" width="' + c + '" height="' + c + '" rx="7" class="bcell st' + a.track + (byN[a.n] ? ' is-pub' : '') + '"/>'; });
  return s + '</svg>';
}

/* ---------- Shared chrome ---------- */
const themeBoot = "<script>try{var t=localStorage.getItem('s100:theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>";
function head(title, desc) {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:type" content="article">\n<meta name="author" content="' + SITE.author + '">\n<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">\n<link rel="stylesheet" href="assets/site.css">\n' + themeBoot + '\n</head>\n';
}
function topbar(active) {
  const links = [['index.html', 'All 100', 'home'], ['glossary.html', 'Glossary', 'glossary'], ['about.html', 'About', 'about']];
  return '<a class="skip" href="#content">Skip to content</a>\n<div class="read-bar" id="readBar" aria-hidden="true"></div>\n<header class="top"><div class="top-in">' +
    '<a class="home-link" href="' + SITE.authorUrl + '/">rupeshkoirala.com</a>' +
    '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">' + mark() + '</span><span class="brand-text"><b>' + SITE.name + '</b><small>by ' + SITE.author + '</small></span></a>' +
    '<nav class="top-nav" aria-label="Site">' + links.map(l => '<a href="' + l[0] + '"' + (active === l[2] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>').join('') + '</nav>' +
    '<div class="top-tools"><a class="pill" id="topProgress" href="index.html#map" title="Articles you have read">0 / ' + docs.length + '</a><button class="icon-btn" id="themeBtn" type="button" aria-label="Switch between light and dark theme">' + fig.icon('theme') + '</button><button class="icon-btn menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="rail" aria-label="Open the menu">' + fig.icon('menu') + '</button></div>' +
    '</div></header>\n';
}
function rail(cur) {
  let h = '<aside class="rail" id="rail" aria-label="Contents"><div class="rail-in"><a class="rail-home" href="' + SITE.authorUrl + '/">Back to rupeshkoirala.com</a>';
  h += '<nav class="rail-site">' + [['index.html', 'All 100'], ['glossary.html', 'Glossary'], ['about.html', 'About']].map(l => '<a href="' + l[0] + '">' + l[1] + '</a>').join('') + '</nav>';
  if (cur && cur.toc.length) h += '<nav class="rail-toc" aria-label="In this article"><p class="rail-part">In this article</p>' + cur.toc.map(t => '<a class="toc-link" href="#' + t.id + '">' + esc(t.text) + '</a>').join('') + '<a class="toc-link" href="#quiz">Quiz</a></nav>';
  h += '<p class="rail-part">The hundred</p>';
  TRACKS.forEach(t => {
    const open = cur ? cur.track === t.n : t.n === 1;
    h += '<details class="rail-track s' + t.n + '"' + (open ? ' open' : '') + '><summary class="rail-stage-name"><span>Track ' + t.n + '</span> ' + esc(t.name) + '</summary>';
    ARTICLES.filter(a => a.track === t.n).forEach(a => {
      const inner = '<span class="rail-n">' + a.n + '</span><span class="rail-t">' + esc(a.title) + '</span>';
      h += byN[a.n] ? '<a class="rail-day" href="' + a.file + '" data-art="' + a.n + '"' + (cur && cur.n === a.n ? ' aria-current="page"' : '') + '>' + inner + '</a>' : '<span class="rail-day is-soon">' + inner + '</span>';
    });
    h += '</details>';
  });
  return h + '</div></aside>\n';
}
function footer() {
  return '<footer class="foot"><div class="foot-in"><p><b>' + SITE.name + '</b> is a project by <a href="' + SITE.authorUrl + '">' + SITE.author + '</a>. &copy; ' + SITE.year + '. More at <a href="' + SITE.authorUrl + '/">rupeshkoirala.com</a>.</p><p class="small">For education. Nothing here is legal, medical, tax or investment advice. What you have read and your quiz answers are stored in this browser and are never sent anywhere.</p></div></footer>\n';
}
function page(o) {
  return head(o.title, o.desc) + '<body data-page="' + o.kind + '"' + (o.n ? ' data-art="' + o.n + '"' : '') + ' class="' + (o.cls || '') + '">\n' + topbar(o.active) + '<div class="shell">\n' + rail(o.doc || null) + '<main class="main" id="content">\n' + o.html + '\n</main>\n</div>\n' + footer() + (o.json ? '<script type="application/json" id="pageData">' + JSON.stringify(o.json).replace(/</g, '\\u003c') + '</script>\n' : '') + '<script src="assets/data.js"></script>\n<script src="assets/app.js"></script>\n</body>\n</html>\n';
}
const fmtDate = s => { const m = String(s).match(/^(\d{4})-(\d{2})/); return m ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1] + ' ' + m[1] : ''; };

/* ---------- Article page ---------- */
function articlePage(d) {
  const t = d.trackObj, prev = docs.filter(x => x.n < d.n).pop(), next = docs.find(x => x.n > d.n);
  let h = '<article class="day art s' + t.n + '">';
  h += '<header class="hero"><div class="hero-art" aria-hidden="true">' + bannerArt(d.n) + '</div><div class="hero-text"><p class="eyebrow">Track ' + t.n + ' &middot; ' + esc(t.name) + ' &middot; ' + d.n + ' of 100</p><h1>' + esc(d.title) + '</h1><p class="lede">' + inline(d.summary) + '</p>' +
    '<ul class="chips"><li><a href="#article"><span class="chip-tick" aria-hidden="true"></span>Read <b>' + d.min + ' min</b></a></li><li><a href="#quiz" data-part="quiz"><span class="chip-tick" aria-hidden="true"></span>Quiz <b>' + d.quiz.length + ' questions</b></a></li><li class="chip-total">' + d.words.toLocaleString('en-US') + ' words' + (d.updated ? ' &middot; checked ' + fmtDate(d.updated) : '') + '</li></ul>' +
    '<p class="resume" id="resume" hidden><button class="btn ghost small-btn" id="resumeBtn" type="button">Continue where you stopped</button></p></div></header>';
  h += '<details class="toc-inline"><summary>In this article</summary><ol>' + d.toc.map(x => '<li><a href="#' + x.id + '">' + esc(x.text) + '</a></li>').join('') + '</ol></details>';
  h += '<section class="prose" id="article">' + d.html + '</section>';
  h += '<section class="card quiz" id="quiz"><div class="card-head"><p class="kicker">Quiz &middot; ' + d.quiz.length + ' questions</p><h2>Check what stayed</h2></div><div id="quizBody"></div></section>';
  if (d.terms.length) h += '<section class="terms"><h2>Names and terms to keep</h2><dl>' + d.terms.map(x => '<div><dt>' + esc(x.term) + '</dt><dd>' + inline(x.def) + '</dd></div>').join('') + '</dl></section>';
  if (d.deeper) h += '<section class="sources deeper"><h2>Go deeper</h2>' + marked.parse(d.deeper) + '</section>';
  if (d.sources.length) h += '<section class="sources"><h2>Sources for current facts</h2><ul>' + d.sources.map(x => '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a>' + (x.note ? ' ' + inline(x.note) : '') + '</li>').join('') + '</ul></section>';
  h += '<nav class="pager" aria-label="Article navigation">' + (prev ? '<a class="btn ghost" href="' + prev.file + '">&larr; ' + prev.n + '. ' + esc(prev.title) + '</a>' : '<a class="btn ghost" href="index.html">&larr; All 100</a>') + '<div class="pager-right"><span id="doneState"></span><button class="btn" id="doneBtn" type="button" data-next="' + (next ? next.file : 'index.html') + '">Mark as read</button></div></nav>';
  h += '</article>';
  return page({ kind: 'article', n: d.n, doc: d, active: 'home', title: d.title + ' | ' + SITE.name, desc: d.summary, html: h, json: { n: d.n, quiz: d.quiz } });
}

/* ---------- Index ---------- */
function indexPage() {
  const first = docs[0];
  let h = '<section class="home-hero"><div class="home-hero-text"><p class="eyebrow">' + SITE.tagline + '</p><h1>' + SITE.name + '</h1><p class="lede">One hundred hour-long reads on the things nobody teaches engineers: how governments, law, history, science, industries and culture work. Ten tracks of ten. Each article ends with a quiz, the names worth remembering and where to go deeper.</p>' +
    '<div class="cta">' + (first ? '<a class="btn big" id="continueBtn" href="' + first.file + '">Start with number ' + first.n + '</a>' : '') + '<span class="small" id="continueNote"></span></div>' +
    '<ul class="facts"><li><b>' + docs.length + '</b> of 100 published</li><li><b>About ' + Math.round(totals.min / 60) + '</b> hours of reading so far</li><li><b>' + totals.questions + '</b> quiz questions</li></ul></div>' +
    '<div class="home-hero-art" aria-hidden="true">' + gridArt() + '</div></section>';
  h += '<section class="climb" id="map"><div class="section-head"><h2>The map</h2><p class="small" id="mapNote">Each row is a track. Filled squares are published.</p></div><div class="grid100" role="list">' +
    TRACKS.map(t => '<div class="g-row s' + t.n + '" role="listitem"><span class="g-label">' + t.n + '. ' + esc(t.name) + '</span><span class="g-cells">' + ARTICLES.filter(a => a.track === t.n).map(a => byN[a.n] ? '<a href="' + a.file + '" data-art="' + a.n + '" title="' + a.n + '. ' + esc(a.title) + '"><span>' + a.n + '</span></a>' : '<span class="is-soon" title="' + a.n + '. ' + esc(a.title) + ' (not yet published)"><span>' + a.n + '</span></span>').join('') + '</span></div>').join('') + '</div></section>';
  h += '<section class="stages"><h2>Ten tracks</h2>';
  TRACKS.forEach(t => {
    const list = ARTICLES.filter(a => a.track === t.n), pub = list.filter(a => byN[a.n]);
    h += '<div class="stage s' + t.n + '" id="track-' + t.n + '"><div class="stage-head"><p class="stage-camp">Track ' + t.n + '</p><h3>' + esc(t.name) + '</h3><p>' + esc(t.blurb) + '</p><p class="small">' + pub.length + ' of 10 published</p></div><ol class="day-list">' +
      list.map(a => { const d = byN[a.n]; return d ? '<li><a href="' + a.file + '" data-art="' + a.n + '"><span class="dl-n">' + a.n + '</span><span class="dl-body"><b>' + esc(d.title) + '</b><span>' + inline(d.summary) + '</span></span><span class="dl-m">' + d.min + ' min</span></a></li>' : '<li><span class="dl-row is-soon"><span class="dl-n">' + a.n + '</span><span class="dl-body"><b>' + esc(a.title) + '</b></span><span class="dl-m">Coming</span></span></li>'; }).join('') + '</ol></div>';
  });
  h += '</section>';
  h += '<section class="honest prose"><h2>What this is</h2><p>Smart100 is a general education in one hundred sittings, written for technically trained people who find gaps outside their field: in civics, law, history, the sciences they did not study, how industries work, and the cultural references that others take for granted. Each piece aims to be deep enough that you could hold a conversation with a practitioner, and no deeper.</p><p>Contested subjects, including politics, religion and recent history, are presented with the strongest case each side makes and with sources. Facts that change, such as who holds an office, carry the month they were last checked. Material about law, tax and institutions describes the United States unless it says otherwise.</p></section>';
  return page({ kind: 'home', active: 'home', title: SITE.name + ' | ' + SITE.tagline, desc: 'One hundred hour-long reads on how governments, law, history, science, industries and culture work, written for engineers.', html: h, cls: 'home' });
}

/* ---------- Glossary, About ---------- */
function glossaryPage() {
  const all = []; docs.forEach(d => d.terms.forEach(t => all.push(Object.assign({ n: d.n, file: d.file }, t))));
  const seen = {}; const uniq = all.filter(t => { const k = t.term.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const h = '<header class="page-head"><p class="eyebrow">' + uniq.length + ' names and terms</p><h1>Glossary</h1><p class="lede">Every name and term the articles ask you to keep, with the article that introduces it.</p><label class="small" for="glossSearch">Filter the glossary</label><input class="search" id="glossSearch" type="search" placeholder="Type a term, for example filibuster" autocomplete="off"></header><dl class="gloss" id="gloss">' +
    uniq.map(t => '<div><dt>' + esc(t.term) + '</dt><dd>' + inline(t.def) + ' <a class="gloss-day" href="' + t.file + '">No. ' + t.n + '</a></dd></div>').join('') + '</dl><p class="small" id="glossEmpty" hidden>No term matches that. Try a shorter word.</p>';
  return { html: page({ kind: 'glossary', active: 'glossary', title: 'Glossary | ' + SITE.name, desc: 'Names and terms from the Smart100 articles, explained in plain language.', html: h }), count: uniq.length };
}
function aboutPage() {
  let h = '<header class="page-head"><p class="eyebrow">How it is put together</p><h1>About</h1><p class="lede">' + SITE.name + ' is a plan for one hundred long reads in ten tracks. ' + docs.length + (docs.length === 1 ? ' is' : ' are') + ' published so far.</p></header><div class="prose">';
  h += '<h2>How each article is built</h2><ul><li>About ten thousand words, an hour of reading at an unhurried pace.</li><li>Written to be read in order within a track, and to stand alone if you arrive from a search.</li><li>Diagrams and tables carry structure. Boxes mark examples, common mistakes and the phrases you will hear.</li><li>A quiz at the end checks what stayed. A short list of names and terms is worth memorizing. A reading list points to the best next step.</li></ul>';
  h += '<h2>Accuracy and balance</h2><ul><li>Facts about the present, such as who holds an office or what a law currently says, are dated with the month they were last checked and listed with sources.</li><li>On contested questions the articles describe the strongest version of each position and say where the evidence is settled and where it is disputed. They do not tell you what to conclude.</li><li>Law, tax and institutional detail describe the United States unless stated. Nothing here is legal, medical, tax or investment advice.</li><li>Found an error? <a href="' + SITE.repo + '/issues">Open an issue</a>.</li></ul>';
  h += '<h2>Your data</h2><p>Which articles you have read, your quiz answers and your place in each article are stored in your browser&rsquo;s local storage. Nothing is sent to a server and there are no trackers.</p>';
  h += '<h2>Published so far</h2><div class="table-wrap"><table class="narrow"><thead><tr><th>Article</th><th class="n">Words</th><th class="n">Minutes</th></tr></thead><tbody>' + docs.map(d => '<tr><th><a href="' + d.file + '">' + d.n + '. ' + esc(d.title) + '</a></th><td class="n">' + d.words.toLocaleString('en-US') + '</td><td class="n">' + d.min + '</td></tr>').join('') + '<tr><th>Total</th><td class="n">' + totals.words.toLocaleString('en-US') + '</td><td class="n">' + totals.min.toLocaleString('en-US') + '</td></tr></tbody></table></div>';
  const src = []; docs.forEach(d => d.sources.forEach(s => src.push(Object.assign({ n: d.n }, s))));
  if (src.length) h += '<h2 id="sources">Sources for current facts</h2><ul class="source-list">' + src.map(s => '<li><span class="gloss-day">No. ' + s.n + '</span> <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' + (s.note ? ' ' + inline(s.note) : '') + '</li>').join('') + '</ul>';
  h += '<h2>Credits</h2><p>Text typeface: Literata. Interface typeface: Hanken Grotesk. Figures: JetBrains Mono. All three are open source under the SIL Open Font License and are served from this site. Diagrams are original and generated with the site.</p></div>';
  return page({ kind: 'about', active: 'about', title: 'About | ' + SITE.name, desc: 'How the Smart100 articles are written, checked and sourced.', html: h });
}

/* ---------- Write ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
['', 'assets', 'assets/fonts', 'assets/img'].forEach(d => fs.mkdirSync(path.join(OUT, d), { recursive: true }));
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
docs.forEach(d => write(d.file, articlePage(d)));
write('index.html', indexPage());
const g = glossaryPage(); write('glossary.html', g.html);
write('about.html', aboutPage());
write('404.html', page({ kind: 'missing', active: '', title: 'Page not found | ' + SITE.name, desc: 'Page not found.', html: '<header class="page-head"><p class="eyebrow">Not on the map</p><h1>Page not found</h1><p class="lede">That page does not exist, or the article is not published yet. Go back to <a href="index.html">all 100</a>.</p></header>' }));
write('assets/site.css', fs.readFileSync(path.join(SRC, 'fonts.css'), 'utf8') + fs.readFileSync(path.join(SRC, 'course.css'), 'utf8') + fs.readFileSync(path.join(SRC, 'smart100.css'), 'utf8'));
write('assets/app.js', fs.readFileSync(path.join(SRC, 'app.js'), 'utf8'));
write('assets/img/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#16232b"/>' + [0, 1, 2].map(r => [0, 1, 2].map(c => '<rect x="' + (7 + c * 6.5) + '" y="' + (7 + r * 6.5) + '" width="5" height="5" rx="1.2" fill="' + (r === 1 && c === 1 ? '#e5582b' : '#f4f6f5') + '"/>').join('')).join('') + '</svg>');
write('assets/data.js', 'window.S100=' + JSON.stringify({ site: SITE, tracks: TRACKS.map(t => ({ n: t.n, name: t.name })), articles: docs.map(d => ({ n: d.n, title: d.title, track: d.track, file: d.file, min: d.min, quiz: d.quiz.length })) }).replace(/</g, '\\u003c') + ';\n');
[['literata', 'literata-latin-wght-normal.woff2'], ['literata', 'literata-latin-wght-italic.woff2'], ['hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2'], ['jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2']].forEach(f => { const from = path.join(__dirname, 'node_modules', '@fontsource-variable', f[0], 'files', f[1]); if (fs.existsSync(from)) fs.copyFileSync(from, path.join(OUT, 'assets/fonts', f[1])); else console.warn('Font missing:', f[1]); });
['literata', 'hanken-grotesk', 'jetbrains-mono'].forEach(f => { const lic = path.join(__dirname, 'node_modules', '@fontsource-variable', f, 'LICENSE'); if (fs.existsSync(lic)) fs.copyFileSync(lic, path.join(OUT, 'assets/fonts', 'LICENSE-' + f + '.txt')); });
console.log(JSON.stringify({ published: docs.length, words: totals.words, hours: +(totals.min / 60).toFixed(1), quiz: totals.questions, glossary: g.count, perArticle: docs.map(d => d.n + ':' + d.words + 'w/' + d.min + 'm/' + d.toc.length + 'h2') }));
