// Smart100 smoke test. Usage: node smoke.js <distDir> <baseUrl>
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const dist = process.argv[2], base = process.argv[3];
const pages = fs.readdirSync(dist).filter(f => f.endsWith('.html'));
const arts = pages.filter(f => /^\d{3}-/.test(f)).sort();
const problems = [], stats = { loads: 0, links: 0, anchors: 0, quizClicks: 0, figures: 0, tables: 0 };
const note = m => { problems.push(m); console.log('PROBLEM', m); };
(async () => {
  const browser = await chromium.launch();
  const idsByFile = {};
  for (const mode of ['desktop', 'phone']) {
    const ctx = await browser.newContext(mode === 'phone' ? { ...devices['iPhone 13'], colorScheme: 'dark' } : { viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('requestfailed', r => errs.push('requestfailed ' + r.url()));
    page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    for (const f of pages) {
      errs.length = 0;
      await page.goto(base + f, { waitUntil: 'load' }); stats.loads++;
      await page.waitForTimeout(150);
      const info = await page.evaluate(() => {
        const de = document.documentElement;
        const wide = [];
        document.querySelectorAll('body *').forEach(n => { const r = n.getBoundingClientRect(); if (r.width > 0 && r.right > innerWidth + 1) { let p = n, ok = false; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX) && p !== n) { ok = true; break; } p = p.parentElement; } if (!ok) wide.push(n.tagName + '.' + n.className + ' ' + Math.round(r.right)); } });
        return {
          overflow: de.scrollWidth - innerWidth, wide: wide.slice(0, 5),
          title: document.title, h1: document.querySelectorAll('h1').length,
          ids: Array.from(document.querySelectorAll('[id]')).map(n => n.id),
          links: Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')),
          text: document.body.innerText,
          figs: document.querySelectorAll('figure, .fig').length, tables: document.querySelectorAll('table').length,
          emptyFig: Array.from(document.querySelectorAll('figure')).filter(n => n.getBoundingClientRect().height < 20).length,
        };
      });
      if (errs.length) note(mode + ' ' + f + ' console: ' + errs.join(' | '));
      if (info.overflow > 1) note(mode + ' ' + f + ' horizontal overflow ' + info.overflow + 'px ' + info.wide.join('; '));
      if (info.h1 !== 1) note(mode + ' ' + f + ' has ' + info.h1 + ' h1');
      if (!info.title) note(mode + ' ' + f + ' no title');
      if (/undefined|NaN|\[object Object\]|:::|```|\{\{/.test(info.text)) { const m = info.text.match(/.{0,40}(undefined|NaN|\[object Object\]|:::|```|\{\{).{0,40}/); note(mode + ' ' + f + ' suspicious text: ' + (m && m[0].replace(/\n/g, ' '))); }
      if (info.emptyFig) note(mode + ' ' + f + ' empty figures ' + info.emptyFig);
      const dup = info.ids.filter((x, i) => info.ids.indexOf(x) !== i); if (dup.length) note(mode + ' ' + f + ' duplicate ids ' + dup.slice(0, 5));
      idsByFile[f] = new Set(info.ids);
      if (mode === 'desktop') { stats.figures += info.figs; stats.tables += info.tables; info._links = info.links; fs.writeFileSync(require('os').tmpdir() + '/s100-links-' + f + '.json', JSON.stringify(info.links)); }
    }
    // article behaviour
    for (const f of arts) {
      errs.length = 0;
      await page.goto(base + f, { waitUntil: 'load' });
      await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' });
      const nq = await page.locator('#quizBody fieldset.q').count();
      if (nq < 8) note(mode + ' ' + f + ' quiz has ' + nq + ' questions');
      let right = 0;
      for (let q = 0; q < nq; q++) {
        const data = await page.evaluate(() => JSON.parse(document.getElementById('pageData').textContent));
        const pick = q % 2 === 0 ? data.quiz[q].a : (data.quiz[q].a + 1) % data.quiz[q].o.length;
        await page.locator('#q-' + q + '-' + pick).click(); stats.quizClicks++;
        const why = await page.locator('#why-' + q).innerText();
        const expect = pick === data.quiz[q].a ? 'Correct.' : 'Not quite.';
        if (!why.startsWith(expect)) note(mode + ' ' + f + ' q' + q + ' feedback wrong: ' + why.slice(0, 40));
        if (why.length < 40) note(mode + ' ' + f + ' q' + q + ' explanation too short');
        if (pick === data.quiz[q].a) right++;
        const cls = await page.locator('#q-' + q + '-' + data.quiz[q].a).getAttribute('class');
        if (!/is-right/.test(cls)) note(mode + ' ' + f + ' q' + q + ' right answer not marked');
      }
      const foot = await page.locator('.quiz-foot span').first().innerText();
      if (!foot.startsWith(right + ' of ' + nq + ' correct')) note(mode + ' ' + f + ' quiz score text: ' + foot);
      await page.reload({ waitUntil: 'load' });
      if (await page.locator('#quizBody .why').count() !== nq) note(mode + ' ' + f + ' quiz answers not persisted');
      await page.locator('#quizClear').click();
      if (await page.locator('#quizBody .why').count() !== 0) note(mode + ' ' + f + ' quiz clear failed');
      // mark as read
      await page.locator('#doneBtn').scrollIntoViewIfNeeded();
      await page.locator('#doneBtn').click();
      const st = await page.locator('#doneState').innerText(); if (!/Read/.test(st)) note(mode + ' ' + f + ' done state not shown');
      const tp = await page.locator('#topProgress').innerText(); if (!/^1 \/ /.test(tp)) note(mode + ' ' + f + ' top progress ' + tp);
      await page.goto(base + 'index.html', { waitUntil: 'load' });
      const doneOnIndex = await page.locator('[data-art].is-done').count(); if (doneOnIndex < 1) note(mode + ' ' + f + ' index does not show read');
      const cont = await page.locator('#continueBtn').innerText(); if (!/Continue with number|Read again/.test(cont)) note(mode + ' ' + f + ' continue button: ' + cont);
      await page.goto(base + f, { waitUntil: 'load' });
      await page.locator('#undoDone').click();
      if (await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('s100:v1')).done).length) !== 0) note(mode + ' ' + f + ' undo failed');
      // reading position + resume
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.4)); await page.waitForTimeout(1800);
      await page.evaluate(() => window.scrollBy(0, 200)); await page.waitForTimeout(300);
      const pos = await page.evaluate(() => JSON.parse(localStorage.getItem('s100:v1')).pos); 
      if (!Object.keys(pos).length) note(mode + ' ' + f + ' reading position not saved');
      await page.goto(base + f, { waitUntil: 'load' });
      if (await page.locator('#resume').isHidden()) note(mode + ' ' + f + ' resume prompt hidden');
      else { await page.locator('#resumeBtn').click(); await page.waitForTimeout(200); const y = await page.evaluate(() => scrollY); if (y < 500) note(mode + ' ' + f + ' resume did not scroll'); }
      // toc anchors
      const toc = await page.evaluate(() => Array.from(document.querySelectorAll('.toc-link, .toc-inline a')).map(a => a.getAttribute('href')));
      for (const h of toc) { stats.anchors++; if (!(await page.locator(h.replace(/^#/, '#')).count())) note(mode + ' ' + f + ' toc target missing ' + h); }
      if (toc.length < 10) note(mode + ' ' + f + ' toc has only ' + toc.length);
      if (errs.length) note(mode + ' ' + f + ' behaviour console: ' + errs.join(' | '));
    }
    // theme toggle + menu + glossary filter
    await page.goto(base + 'glossary.html', { waitUntil: 'load' });
    const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (mode === 'phone') { await page.locator('#menuBtn').click(); if (!(await page.locator('#rail.is-open').count())) note('phone menu did not open'); await page.keyboard.press('Escape'); }
    await page.locator('#themeBtn').click();
    const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (before === after) note(mode + ' theme toggle did not change background');
    await page.reload({ waitUntil: 'load' });
    if (await page.evaluate(() => getComputedStyle(document.body).backgroundColor) !== after) note(mode + ' theme not persisted');
    const total = await page.locator('#gloss>div').count();
    await page.fill('#glossSearch', 'filibuster'); const hit = await page.locator('#gloss>div:not([hidden])').count();
    if (!(hit >= 1 && hit < total)) note(mode + ' glossary filter hits ' + hit + ' of ' + total);
    await page.fill('#glossSearch', 'zzzzqq'); if (await page.locator('#glossEmpty').isHidden()) note(mode + ' glossary empty message hidden');
    await ctx.close();
  }
  // links
  for (const f of pages) {
    const links = JSON.parse(fs.readFileSync(require('os').tmpdir() + '/s100-links-' + f + '.json', 'utf8'));
    for (const h of links) {
      stats.links++;
      if (/^(https?:|mailto:)/.test(h)) continue;
      const [file, hash] = h.split('#'); const target = file || f;
      if (!fs.existsSync(path.join(dist, target))) { note(f + ' broken link ' + h); continue; }
      if (hash && target.endsWith('.html') && idsByFile[target] && !idsByFile[target].has(hash)) note(f + ' broken anchor ' + h);
    }
  }
  // file:// load
  const ctx = await browser.newContext(); const p = await ctx.newPage(); const e2 = [];
  p.on('console', m => { if (m.type() === 'error') e2.push(m.text()); }); p.on('pageerror', e => e2.push(e.message));
  await p.goto('file://' + path.resolve(dist, arts[0])); await p.waitForTimeout(200);
  const fonts = await p.evaluate(() => document.fonts.size);
  if (e2.length) note('file:// errors ' + e2.join(' | '));
  if (!(await p.locator('#quizBody fieldset.q').count())) note('file:// quiz did not render');
  await browser.close();
  console.log(JSON.stringify({ pages: pages.length, articles: arts.length, stats, fonts, problems: problems.length }));
  process.exit(problems.length ? 1 : 0);
})();
