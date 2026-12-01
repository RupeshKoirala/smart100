/* Build-time generators for diagrams and illustrations.
   Diagrams are HTML so they reflow on phones; charts and art are inline SVG coloured by CSS variables. */
const { marked } = require('marked');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = s => marked.parseInline(String(s || ''));
const num = s => parseFloat(String(s).replace(/[^0-9.\-]/g, ''));
const fmt = n => Math.abs(n) >= 1000 ? Math.round(n).toLocaleString('en-US') : String(+n.toFixed(2));

function parseSpec(spec) {
  const o = { rows: [] };
  String(spec).split('\n').forEach(l => {
    l = l.trim(); if (!l) return;
    if (l.startsWith('- ')) { o.rows.push(l.slice(2).split('|').map(s => s.trim())); return; }
    const m = l.match(/^(\w+):\s*(.*)$/); if (m) o[m[1]] = m[2];
  });
  if (o.items) o.items = o.items.split('|').map(s => s.trim());
  return o;
}
function wrap(type, o, inner) {
  return '<figure class="fig fig-' + type + '">' + (o.title ? '<p class="fig-title">' + md(o.title) + '</p>' : '') + inner + (o.caption ? '<figcaption>' + md(o.caption) + '</figcaption>' : '') + '</figure>';
}

const T = {};
T.flow = o => {
  const rows = o.rows.length ? o.rows : (o.items || []).map(i => [i]);
  return wrap('flow', o, '<ol class="flow' + (o.loop ? ' is-loop' : '') + '">' + rows.map(r => '<li><b>' + md(r[0]) + '</b>' + (r[1] ? '<span>' + md(r[1]) + '</span>' : '') + '</li>').join('') + '</ol>' + (o.loop ? '<p class="flow-loop">' + md(o.loop) + '</p>' : ''));
};
T.steps = o => wrap('steps', o, '<ol class="steps" style="--cols:' + (parseInt(o.cols, 10) || Math.min(o.rows.length, 4)) + '">' + o.rows.map(r => '<li><b>' + md(r[0]) + '</b><span>' + md(r[1] || '') + '</span></li>').join('') + '</ol>');
T.cards = o => T.steps(o).replace('class="steps"', 'class="steps plain"');
T.ladder = o => {
  const n = o.rows.length;
  return wrap('ladder', o, (o.top ? '<p class="axis-note">' + md(o.top) + '</p>' : '') + '<ol class="ladder">' + o.rows.map((r, i) => '<li style="--w:' + Math.round(58 + 42 * (i / Math.max(1, n - 1))) + '%;--k:' + (1 - i / Math.max(1, n - 1)).toFixed(2) + '"><b>' + md(r[0]) + '</b><span>' + md(r[1] || '') + '</span></li>').join('') + '</ol>' + (o.bottom ? '<p class="axis-note">' + md(o.bottom) + '</p>' : ''));
};
T.matrix = o => {
  const x = String(o.x || '').split('->').map(s => s.trim()), y = String(o.y || '').split('->').map(s => s.trim());
  return wrap('matrix', o, '<div class="matrix"><div class="mx-y"><span>' + esc(y[0] || '') + '</span><span>' + esc(y[1] || '') + '</span></div><div class="mx-cells">' + o.rows.slice(0, 4).map((r, i) => '<div class="mx-cell q' + (i + 1) + (r[2] ? ' is-key' : '') + '"><b>' + md(r[0]) + '</b><span>' + md(r[1] || '') + '</span></div>').join('') + '</div><div class="mx-x"><span>' + esc(x[0] || '') + '</span><span>' + esc(x[1] || '') + '</span></div></div>');
};
T.funnel = o => {
  const vals = o.rows.map(r => num(r[1])), top = vals[0] || 1;
  return wrap('funnel', o, '<ol class="funnel">' + o.rows.map((r, i) => {
    const w = Math.max(5, vals[i] / top * 100), conv = i ? ' <i>' + (vals[i] / vals[i - 1] * 100).toFixed(vals[i] / vals[i - 1] < 0.1 ? 1 : 0) + '% of previous</i>' : '';
    return '<li><div class="fn-label"><b>' + md(r[0]) + '</b>' + (r[2] ? '<span>' + md(r[2]) + '</span>' : '') + '</div><div class="fn-track"><div class="fn-bar" style="width:' + w.toFixed(1) + '%"></div></div><div class="fn-val">' + esc((o.prefix || '') + fmt(vals[i]) + (o.unit || '')) + conv + '</div></li>';
  }).join('') + '</ol>');
};
T.bars = o => {
  const vals = o.rows.map(r => num(r[1])), max = num(o.max) || Math.max.apply(null, vals) || 1;
  return wrap('bars', o, '<div class="hbars">' + o.rows.map((r, i) => '<div class="hb-row' + (r[3] ? ' is-key' : '') + '"><div class="hb-label">' + md(r[0]) + '</div><div class="hb-track"><div class="hb-bar" style="width:' + Math.max(1.5, vals[i] / max * 100).toFixed(1) + '%"></div></div><div class="hb-val">' + esc((o.prefix || '') + fmt(vals[i]) + (o.unit || '')) + '</div>' + (r[2] ? '<div class="hb-note">' + md(r[2]) + '</div>' : '') + '</div>').join('') + '</div>');
};
T.timeline = o => wrap('timeline', o, '<ol class="timeline">' + o.rows.map(r => '<li><b>' + md(r[0]) + '</b><span>' + md(r[1] || '') + '</span></li>').join('') + '</ol>');
T.stats = o => wrap('stats', o, '<dl class="stat-tiles">' + o.rows.map(r => '<div><dd>' + md(r[0]) + '</dd><dt>' + md(r[1] || '') + '</dt>' + (r[2] ? '<p>' + md(r[2]) + '</p>' : '') + '</div>').join('') + '</dl>');
T.curve = o => {
  const W = 680, H = 320, L = 52, R = 150, Tp = 18, B = 46;
  const series = o.rows.map((r, i) => ({ name: r[0], ys: r[1].split(',').map(num), cls: 'c' + (i + 1) }));
  const n = Math.max.apply(null, series.map(s => s.ys.length));
  const x0 = num(o.xstart) || 0, xs = num(o.xstep) || 1, suf = o.ysuffix || '', pre = o.yprefix || '';
  const niceStep = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(c => c >= f - 1e-9) * p; };
  const ymin = num(o.ymin) || 0, ymax = num(o.ymax) || ymin + 4 * niceStep((Math.max.apply(null, series.map(s => Math.max.apply(null, s.ys))) - ymin) / 4);
  const yfmt = v => v === 0 ? '0' : ymax >= 1e6 ? +(v / 1e6).toFixed(2) + 'M' : ymax >= 1e4 ? +(v / 1e3).toFixed(1) + 'K' : fmt(v);
  const X = i => L + (W - L - R) * (n > 1 ? i / (n - 1) : 0), Y = v => Tp + (H - Tp - B) * (1 - (v - ymin) / (ymax - ymin));
  let s = '<div class="svg-scroll"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc((o.title || 'Chart') + '. ' + series.map(a => a.name + ': from ' + a.ys[0] + ' to ' + a.ys[a.ys.length - 1]).join('; ')) + '">';
  for (let g = 0; g <= 4; g++) { const v = ymin + (ymax - ymin) * g / 4, y = Y(v); s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="tick" x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + esc(pre + yfmt(v) + suf) + '</text>'; }
  const every = Math.ceil(n / 7);
  for (let i = 0; i < n; i += every) s += '<text class="tick" x="' + X(i).toFixed(1) + '" y="' + (H - B + 18) + '" text-anchor="middle">' + (o.xplain ? String(+(x0 + i * xs).toFixed(2)) : fmt(x0 + i * xs)) + '</text>';
  s += '<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(ymin) + '" y2="' + Y(ymin) + '"/>';
  if (o.x) s += '<text class="axis-label" x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(o.x) + '</text>';
  if (o.y) s += '<text class="axis-label" x="' + L + '" y="12" text-anchor="start">' + esc(o.y) + '</text>';
  const ends = series.map(a => Y(a.ys[a.ys.length - 1]));
  const order = ends.map((y, i) => i).sort((a, b) => ends[a] - ends[b]); let last = -99; const ly = [];
  order.forEach(i => { const y = Math.max(ends[i], last + 17); ly[i] = y; last = y; });
  series.forEach((a, k) => {
    const pts = a.ys.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
    const ex = X(a.ys.length - 1), ey = Y(a.ys[a.ys.length - 1]);
    s += '<polyline class="ln ' + a.cls + '" points="' + pts + '"/><circle class="dot ' + a.cls + '" cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="4.5"/><text class="end-label" x="' + (ex + 10).toFixed(1) + '" y="' + ((a.ys.length < n ? ey - 12 : ly[k]) + 4).toFixed(1) + '">' + esc(a.name) + '</text>';
  });
  s += '</svg></div>';
  if (series.length > 1) s += '<p class="legend">' + series.map(a => '<span><i class="sw ' + a.cls + '"></i>' + esc(a.name) + '</span>').join('') + '</p>';
  return wrap('curve', o, s);
};
exports.render = (type, spec, ctx) => { const f = T[type]; if (!f) throw new Error('Unknown figure type: ' + type); return f(parseSpec(spec), ctx || {}).replace(/\n+/g, ' '); };

/* ---------- Illustrations ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ridge(r, W, base, amp, rise, step) {
  const pts = []; let v = 0;
  for (let x = 0; x <= W; x += step) { v = v * 0.55 + (r() - 0.5) * amp; pts.push([x, base - rise * (x / W) + v]); }
  return pts;
}
const poly = (pts, H) => 'M0 ' + H + ' L' + pts.map(p => p[0].toFixed(0) + ' ' + p[1].toFixed(1)).join(' L') + ' L' + pts[pts.length - 1][0] + ' ' + H + ' Z';
exports.heroArt = (day, camp) => {
  const W = 900, H = 240, r = rng(day * 7919 + 13);
  const layers = [ridge(r, W, 120, 46, 40, 30), ridge(r, W, 150, 40, 62, 36), ridge(r, W, 182, 30, 84, 45)];
  const front = ridge(r, W, 222, 16, 132, 50);
  const t = day <= 30 ? (day - 1) / 29 : (day - 31) / 14, mx = 250 + (W - 500) * t;
  let my = front[0][1];
  for (let i = 1; i < front.length; i++) if (front[i][0] >= mx) { const a = front[i - 1], b = front[i], k = (mx - a[0]) / (b[0] - a[0]); my = a[1] + (b[1] - a[1]) * k; break; }
  const route = front.filter(p => p[0] < mx).concat([[mx, my]]);
  const alt = day <= 30 ? Math.round(day / 30 * 8849).toLocaleString('en-US') + ' m' : camp;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" class="hero-svg" focusable="false">';
  s += '<rect width="' + W + '" height="' + H + '" class="sky"/><circle cx="' + (W - 140 - day * 9) + '" cy="' + (64 + (day % 5) * 6) + '" r="30" class="sun"/>';
  layers.forEach((l, i) => { s += '<path d="' + poly(l, H) + '" class="ridge r' + (i + 1) + '"/>'; });
  s += '<path d="' + poly(front, H) + '" class="ridge r4"/>';
  s += '<polyline points="' + route.map(p => p[0].toFixed(0) + ',' + (p[1] - 1).toFixed(1)).join(' ') + '" class="route"/>';
  s += '<line x1="' + mx.toFixed(0) + '" y1="' + my.toFixed(1) + '" x2="' + mx.toFixed(0) + '" y2="' + (my - 30).toFixed(1) + '" class="pole"/><path d="M' + mx.toFixed(0) + ' ' + (my - 30).toFixed(1) + ' l20 7 -20 7z" class="flag"/>';
  s += '<text x="' + (mx > W - 220 ? mx - 12 : mx + 28).toFixed(0) + '" y="' + (my - 20).toFixed(1) + '" text-anchor="' + (mx > W - 220 ? 'end' : 'start') + '" class="alt">Day ' + day + ' · ' + alt + '</text>';
  return s + '</svg>';
};
exports.coverArt = (stages, small) => {
  const camps = [[150, 352], [232, 300], [300, 238], [352, 178], [398, 122], [430, 62]];
  const far = [[466, 128], [505, 178], [540, 235]];
  let s = '<svg viewBox="0 0 640 400" class="cover-svg' + (small ? ' is-small' : '') + '" focusable="false">';
  s += '<circle cx="96" cy="84" r="36" class="sun"/>';
  s += '<path d="M0 400 L0 300 L70 250 L130 290 L210 215 L260 255 L330 190 L640 330 L640 400Z" class="ridge r1"/>';
  s += '<path d="M300 400 L420 250 L470 290 L540 200 L600 255 L640 230 L640 400Z" class="ridge r2"/>';
  s += '<path d="M40 400 L150 352 L232 300 L300 238 L352 178 L398 122 L430 62 L466 128 L514 190 L556 262 L640 400Z" class="ridge r4"/>';
  s += '<path d="M430 62 L452 104 L440 96 L430 114 L418 94 L404 112 L398 122Z" class="snow"/>';
  s += '<polyline points="' + camps.map(c => (c[0] + 10) + ',' + (c[1] + 9)).join(' ') + '" class="route"/>';
  s += '<polyline points="440,71 ' + far.map(c => (c[0] + 10) + ',' + (c[1] + 9)).join(' ') + '" class="route route2"/>';
  s += '<line x1="430" y1="62" x2="430" y2="26" class="pole"/><path d="M430 26 l30 9 -30 9z" class="flag"/>';
  camps.forEach((c, i) => {
    const st = stages[i];
    s += '<circle cx="' + (c[0] + 10) + '" cy="' + (c[1] + 9) + '" r="11" class="camp st' + (i + 1) + '"/><text x="' + (c[0] + 10) + '" y="' + (c[1] + 13.5) + '" text-anchor="middle" class="camp-n">' + (i + 1) + '</text>';
    if (!small) s += '<text x="' + (c[0] - 20) + '" y="' + (c[1] - 10) + '" text-anchor="end" class="cover-label"><tspan class="cl-a">' + esc(st.name) + '</tspan><tspan x="' + (c[0] - 20) + '" dy="14" class="cl-b">Days ' + st.from + '–' + st.to + '</tspan></text>';
  });
  far.forEach((c, i) => {
    const st = stages[6 + i]; if (!st) return;
    s += '<circle cx="' + (c[0] + 10) + '" cy="' + (c[1] + 9) + '" r="11" class="camp st' + (7 + i) + '"/><text x="' + (c[0] + 10) + '" y="' + (c[1] + 13.5) + '" text-anchor="middle" class="camp-n">' + (7 + i) + '</text>';
    if (!small) s += '<text x="' + (c[0] + 26) + '" y="' + (c[1] + 6) + '" text-anchor="start" class="cover-label"><tspan class="cl-a">' + esc(st.name) + '</tspan><tspan x="' + (c[0] + 26) + '" dy="14" class="cl-b">Days ' + st.from + '–' + st.to + '</tspan></text>';
  });
  if (!small) s += '<text x="468" y="40" class="cover-label"><tspan class="cl-a">$1B</tspan></text>';
  return s + '</svg>';
};
exports.mark = () => '<svg viewBox="0 0 32 32" width="30" height="30" focusable="false"><rect width="32" height="32" rx="7" class="mk-bg"/><path d="M4 25 13 9l5 8 3-4 7 12z" class="mk-mt"/><path d="M13 9l2.2 3.6-2.2 1.6-2-1.8z" class="mk-cap"/></svg>';
exports.icon = name => ({
  theme: '<svg viewBox="0 0 24 24" width="20" height="20" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" focusable="false" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
})[name] || '';
