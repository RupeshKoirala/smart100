/* Smart100: theme, menu, reading progress, resume, quizzes. No dependencies. State lives in localStorage. */
(function () {
  'use strict';
  var D = window.S100 || { articles: [], tracks: [] }, KEY = 's100:v1', THEME = 's100:theme';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, props, kids) {
    var n = document.createElement(tag), k;
    if (props) for (k in props) {
      if (k === 'text') n.textContent = props[k]; else if (k === 'cls') n.className = props[k];
      else if (k === 'on') { for (var e in props.on) n.addEventListener(e, props.on[e]); }
      else if (props[k] != null && props[k] !== false) n.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ---------- Store ---------- */
  function blank() { return { v: 1, done: {}, quiz: {}, pos: {} }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) { var b = blank(); for (var k in b) if (s[k] != null && typeof s[k] === typeof b[k]) b[k] = s[k]; return b; } } catch (e) {}
    return blank();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
  function doneCount() { return D.articles.filter(function (a) { return S.done[a.n]; }).length; }
  function nextUnread() { for (var i = 0; i < D.articles.length; i++) if (!S.done[D.articles[i].n]) return D.articles[i]; return null; }

  /* ---------- Theme and menu ---------- */
  var themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME, next); } catch (e) {}
  });
  var rail = $('#rail'), menuBtn = $('#menuBtn');
  function setMenu(open) { if (!rail) return; rail.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); menuBtn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu'); }
  if (menuBtn) {
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!rail.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (rail.classList.contains('is-open') && (!rail.contains(e.target) || (e.target.closest && e.target.closest('a')))) setMenu(false); });
  }

  /* ---------- Progress ---------- */
  var page = document.body.getAttribute('data-page'), art = parseInt(document.body.getAttribute('data-art'), 10) || 0, P = null;
  try { var pd = $('#pageData'); if (pd) P = JSON.parse(pd.textContent); } catch (e) {}
  function paintProgress() {
    var n = doneCount(), tp = $('#topProgress');
    if (tp) { tp.textContent = n + ' / ' + D.articles.length; tp.title = n + ' of ' + D.articles.length + ' published articles read'; }
    $$('[data-art]').forEach(function (a) { if (a !== document.body) a.classList.toggle('is-done', !!S.done[a.getAttribute('data-art')]); });
    var cb = $('#continueBtn');
    if (cb) {
      var next = nextUnread(), note = $('#continueNote');
      if (!D.articles.length) return;
      if (!next) { cb.textContent = 'Read again from number ' + D.articles[0].n; cb.href = D.articles[0].file; note.textContent = 'You have read everything published so far.'; }
      else if (n === 0) { cb.textContent = 'Start with number ' + next.n; cb.href = next.file; note.textContent = 'No account. Your place is saved in this browser.'; }
      else { cb.textContent = 'Continue with number ' + next.n; cb.href = next.file; note.textContent = n + ' of ' + D.articles.length + ' published articles read.'; }
    }
  }

  /* ---------- Article ---------- */
  function paintParts() {
    var read = $('.chips a[href="#article"]'), quiz = $('.chips a[data-part="quiz"]');
    if (read) read.classList.toggle('is-done', !!S.done[art]);
    if (quiz && P) quiz.classList.toggle('is-done', Object.keys(S.quiz[art] || {}).length >= P.quiz.length);
  }
  function renderQuiz(focusQ) {
    var box = $('#quizBody'); if (!box || !P) return;
    var ans = S.quiz[art] || {}, right = 0, answered = 0; box.textContent = '';
    P.quiz.forEach(function (item, qi) {
      var chosen = ans[qi], isA = chosen != null; if (isA) { answered++; if (chosen === item.a) right++; }
      var opts = el('div', { cls: 'opts' });
      item.o.forEach(function (text, oi) {
        var cls = 'opt', mark = 'ABCDE'.charAt(oi);
        if (isA) { if (oi === item.a) { cls += ' is-right'; mark = '✓'; } else if (oi === chosen) { cls += ' is-wrong'; mark = '✕'; } }
        var b = el('button', { cls: cls, type: 'button', id: 'q-' + qi + '-' + oi }, [el('span', { cls: 'mark', text: mark }), el('span', { text: text })]);
        if (isA) { b.disabled = true; if (oi === item.a) b.setAttribute('aria-label', text + ' (correct answer)'); else if (oi === chosen) b.setAttribute('aria-label', text + ' (your answer, incorrect)'); }
        else b.addEventListener('click', function () { S.quiz[art] = S.quiz[art] || {}; S.quiz[art][qi] = oi; save(); renderQuiz(qi); paintParts(); });
        opts.appendChild(b);
      });
      var fs = el('fieldset', { cls: 'q' }, [el('legend', { text: (qi + 1) + '. ' + item.q }), opts]);
      if (isA) fs.appendChild(el('p', { cls: 'why', tabindex: '-1', id: 'why-' + qi }, [el('b', { text: chosen === item.a ? 'Correct. ' : 'Not quite. ' }), item.why]));
      box.appendChild(fs);
    });
    var foot = el('div', { cls: 'quiz-foot' }, [el('span', { text: answered === 0 ? 'Choose an answer to see the explanation.' : right + ' of ' + answered + ' correct' + (answered < P.quiz.length ? ' so far' : '') })]);
    if (answered) foot.appendChild(el('button', { cls: 'linkish', type: 'button', id: 'quizClear', text: 'Clear my answers', on: { click: function () { delete S.quiz[art]; save(); renderQuiz(); paintParts(); } } }));
    box.appendChild(foot);
    if (focusQ != null) { var w = $('#why-' + focusQ); if (w) try { w.focus({ preventScroll: true }); } catch (e) {} }
  }
  function paintDone() {
    var btn = $('#doneBtn'), st = $('#doneState'); if (!btn) return;
    st.textContent = '';
    if (S.done[art]) {
      st.appendChild(el('span', { cls: 'done-tag', text: 'Read' }));
      st.appendChild(el('button', { cls: 'linkish', type: 'button', id: 'undoDone', text: 'Undo', on: { click: function () { delete S.done[art]; save(); paintDone(); paintProgress(); paintParts(); } } }));
      btn.textContent = btn.getAttribute('data-next') === 'index.html' ? 'Back to all 100 →' : 'Next article →';
    } else btn.textContent = 'Mark as read';
  }
  if (page === 'article') {
    renderQuiz(); paintParts(); paintDone();
    $('#doneBtn').addEventListener('click', function () { if (S.done[art]) { location.href = this.getAttribute('data-next'); return; } S.done[art] = true; save(); paintDone(); paintProgress(); paintParts(); });

    /* reading bar, saved position, contents highlight */
    var bar = $('#readBar'), body = $('#article'), ticking = false, lastSave = 0;
    var ratio = function () { var top = body.getBoundingClientRect().top + window.scrollY, h = body.offsetHeight - window.innerHeight * 0.6; return h > 0 ? Math.max(0, Math.min(1, (window.scrollY - top) / h)) : 0; };
    var onScroll = function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false; var r = ratio(); if (bar) bar.style.transform = 'scaleX(' + r.toFixed(4) + ')';
        var now = Date.now(); if (now - lastSave > 1500 && r > 0.02) { lastSave = now; S.pos[art] = +r.toFixed(3); save(); }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    var saved = S.pos[art] || 0, res = $('#resume');
    if (res && saved > 0.04 && saved < 0.96 && !location.hash && !S.done[art]) {
      res.hidden = false; $('#resumeBtn').textContent = 'Continue where you stopped (' + Math.round(saved * 100) + '%)';
      $('#resumeBtn').addEventListener('click', function () { var top = body.getBoundingClientRect().top + window.scrollY, h = body.offsetHeight - window.innerHeight * 0.6; window.scrollTo(0, top + saved * h); res.hidden = true; });
    }
    var links = {}; $$('.toc-link').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var heads = $$('#article h2[id]'), curLink = null;
    var mark = function () {
      var y = window.scrollY + 120, id = null;
      for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top + window.scrollY <= y) id = heads[i].id; else break; }
      var a = id ? links[id] : null; if (a === curLink) return;
      if (curLink) curLink.classList.remove('is-active'); if (a) a.classList.add('is-active'); curLink = a;
    };
    window.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
    onScroll(); mark();
  }

  /* ---------- Glossary ---------- */
  var gs = $('#glossSearch');
  if (gs) gs.addEventListener('input', function () {
    var q = this.value.trim().toLowerCase(), shown = 0;
    $$('#gloss>div').forEach(function (d) { var hit = !q || d.textContent.toLowerCase().indexOf(q) >= 0; d.hidden = !hit; if (hit) shown++; });
    $('#glossEmpty').hidden = shown > 0; $('#gloss').hidden = shown === 0;
  });

  paintProgress();
})();
