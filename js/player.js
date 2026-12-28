/* DEMO-LAW · player: lessons (exact article text), term cards, exercises, mock exam mode.
   Content is fetched after sign-in, shown with a name + ID watermark, and copying is blocked. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const tok = () => M.sTok();
S.mat = S.mat || {};
let stops = [];
const prevStop = M.stopAll;
M.stopAll = () => { stops.forEach((f) => { try { f(); } catch (e) {} }); stops = []; if (prevStop) prevStop(); };

async function material(id) {
  if (S.mat[id] && Date.now() - S.mat[id]._at < 10 * 60e3) return S.mat[id];
  const m = await rpc('s_material', { p_token: tok(), p_material: id }); m._at = Date.now(); S.mat[id] = m; return m;
}

/* ------------------------------------------------------------ protection + reading tools */
function protect(el, who) {
  ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach((ev) => el.addEventListener(ev, (e) => {
    const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!t || !t.closest('input,textarea')) e.preventDefault();
  }));
  if (who) el.append(watermark(who));
  return el;
}
function watermark(who) {
  const t = `${who.name} · ${who.id} · `.repeat(8);
  const wm = h('div', { class: 'wm', 'aria-hidden': 'true' });
  for (let i = 0; i < 14; i++) wm.append(h('div', { style: `top:${i * 9 - 10}%` }, t));
  return wm;
}
const FS = () => Math.min(1.45, Math.max(.85, +(LS.get('fs') || 1)));
function fontTools(target) {
  const set = (d) => { const v = Math.round((FS() + d) * 100) / 100; LS.set('fs', String(Math.min(1.45, Math.max(.85, v)))); target.style.setProperty('--fs', FS()); M.snd('tap'); };
  target.style.setProperty('--fs', FS());
  return h('div', { class: 'ptools' }, h('button', { class: 'iconbtn', 'aria-label': 'Matnni kichraytirish', onclick: () => set(-.1) }, h('b', { style: 'font-size:14px' }, 'A−')),
    h('button', { class: 'iconbtn', 'aria-label': 'Matnni kattalashtirish', onclick: () => set(.1) }, h('b', { style: 'font-size:18px' }, 'A+')));
}
/* ------------------------------------------------------------ highlighter: mark important words in law texts and questions
   One colour, whole words. Phone: hold a word ~0.4 s, slide, lift → «Belgilash». Computer: drag over the words or
   double-click one. Tap / click a highlight → «O‘chirish» or «Hammasini o‘chirish». The copy protection stays on (no
   browser selection, no copy menu). Kept on this device per student and section; a block whose text changed loses its
   marks. Uses the browser's Custom Highlight API; where it is missing, nothing is offered. */
const HL = (() => {
  const ON = typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight === 'function';
  const isW = (c) => !!c && /[\p{L}\p{N}'’‘ʻʼ-]/u.test(c);
  const NOGO = 'input, textarea, button, a, label, .opt, .badge, .wm';
  let C = null, sel = null, menu = null, hold = 0, sx = 0, sy = 0, dragging = false, moved = false;
  const hash = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
  const nodes = (b) => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('.wm') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) }); const o = []; let n; while ((n = w.nextNode())) o.push(n); return o; };
  const textOf = (b) => nodes(b).map((n) => n.data).join('');
  const blocks = () => (C ? [...C.root.querySelectorAll(C.sel)] : []);
  const idOf = (b) => b.dataset.hlid || 'b' + blocks().indexOf(b);
  const data = () => LS.json('hl:' + C.key, {});
  const save = (d) => { if (Object.keys(d).length) LS.put('hl:' + C.key, d); else LS.del('hl:' + C.key); };
  const range = (b, s, e) => { const r = document.createRange(); let pos = 0, set = false; for (const n of nodes(b)) { const L = n.data.length;
    if (!set && s <= pos + L) { r.setStart(n, s - pos); set = true; } if (set && e <= pos + L) { r.setEnd(n, e - pos); return r; } pos += L; } return set ? r : null; };
  const offsetIn = (b, node, off) => { let pos = 0; for (const n of nodes(b)) { if (n === node) return pos + off; pos += n.data.length; } return -1; };
  const caret = (x, y) => {
    let r = null;
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) r = { node: p.offsetNode, off: p.offset }; }
    else if (document.caretRangeFromPoint) { const p = document.caretRangeFromPoint(x, y); if (p) r = { node: p.startContainer, off: p.startOffset }; }
    if (!r || r.node.nodeType !== 3) return null;
    const b = r.node.parentElement && r.node.parentElement.closest(C.sel);
    if (!b || !C.root.contains(b)) return null;
    const o = offsetIn(b, r.node, r.off); return o < 0 ? null : { b, o };
  };
  const word = (t, o) => { if (!isW(t[o]) && isW(t[o - 1])) o--; if (!isW(t[o])) return null; let s = o, e = o; while (s > 0 && isW(t[s - 1])) s--; while (e < t.length && isW(t[e])) e++; return [s, e]; };
  function paint() {
    if (!ON || !C) return;
    const d = data(), rs = [];
    for (const b of blocks()) { const x = d[idOf(b)]; if (!x) continue; if (x.t !== hash(textOf(b))) { delete d[idOf(b)]; continue; } for (const [s, e] of x.r) { const r = range(b, s, e); if (r) rs.push(r); } }
    CSS.highlights.set('dl-hl', new Highlight(...rs));
  }
  const showSel = () => { if (sel) { const r = range(sel.b, sel.s, sel.e); CSS.highlights.set('dl-hlsel', r ? new Highlight(r) : new Highlight()); } else CSS.highlights.delete('dl-hlsel'); };
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; } };
  const drop = () => { sel = null; showSel(); closeMenu(); };
  function openMenu(r, items) {
    closeMenu();
    const box = r.getBoundingClientRect();
    menu = h('div', { class: 'hlmenu', role: 'menu' }, items.map(([t, f]) => h('button', { role: 'menuitem', onclick: (e) => { e.stopPropagation(); f(); closeMenu(); } }, t)));
    document.body.append(menu);
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    const x = Math.min(innerWidth - mw - 8, Math.max(8, box.left + box.width / 2 - mw / 2)), y = box.top > mh + 70 ? box.top - mh - 10 : box.bottom + 10;
    menu.style.left = x + 'px'; menu.style.top = Math.min(innerHeight - mh - 8, y) + 'px';
  }
  function mark() {
    const d = data(), id = idOf(sel.b), x = d[id] || { t: hash(textOf(sel.b)), r: [] };
    let rs = x.r.concat([[sel.s, sel.e]]).sort((a, b) => a[0] - b[0]); const out = [];
    for (const r of rs) { const l = out[out.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else out.push(r.slice()); }
    x.r = out; d[id] = x; save(d); LS.set('hlknown', '1');
    document.querySelectorAll('.hlhint').forEach((n) => n.remove());
    M.snd('tap'); M.vib(8); drop(); paint();
  }
  function select(b, a, o) {   // a, o: offsets of the first and the current word
    const t = textOf(b), w1 = word(t, a) || [a, a], w2 = word(t, o) || [o, o];
    sel = { b, s: Math.min(w1[0], w2[0]), e: Math.max(w1[1], w2[1]) }; if (sel.e <= sel.s) { sel = null; } showSel();
  }
  function hitMark(p) {
    const x = data()[idOf(p.b)]; if (!x) return null;
    const r = x.r.find(([s, e]) => p.o >= s && p.o < e); return r ? { id: idOf(p.b), r } : null;
  }
  function offerClear(p, hit) {
    const r = range(p.b, hit.r[0], hit.r[1]); if (!r) return;
    openMenu(r, [['O‘chirish', () => { const d = data(); d[hit.id].r = d[hit.id].r.filter((q) => q !== hit.r && !(q[0] === hit.r[0] && q[1] === hit.r[1])); if (!d[hit.id].r.length) delete d[hit.id]; save(d); paint(); M.snd('tap'); }],
      ['Hammasini o‘chirish', () => { save({}); paint(); M.snd('tap'); }]]);
  }
  const offerMark = () => { const r = sel && range(sel.b, sel.s, sel.e); if (r) openMenu(r, [['Belgilash', mark]]); };
  const startAt = (e) => !e.target.closest(NOGO) && C && C.root.contains(e.target);
  /* mouse */
  function md(e) { if (e.button !== 0 || !startAt(e)) return; closeMenu(); const p = caret(e.clientX, e.clientY); if (!p) { drop(); return; } dragging = p; moved = false; sx = e.clientX; sy = e.clientY; }
  function mm(e) { if (!dragging) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 4) return; moved = true; const p = caret(e.clientX, e.clientY); if (p && p.b === dragging.b) select(p.b, dragging.o, p.o); }
  function mu(e) { const st = dragging; dragging = false; if (!st) return; if (moved && sel) { offerMark(); return; } drop(); const hit = hitMark(st); if (hit) offerClear(st, hit); void e; }
  function dbl(e) { if (!startAt(e)) return; const p = caret(e.clientX, e.clientY); if (!p) return; select(p.b, p.o, p.o); if (sel) offerMark(); }
  /* touch: a finger that moves at once scrolls as always */
  let tp = null, selecting = false;
  function ts(e) { if (e.touches.length !== 1 || !startAt(e)) { clearTimeout(hold); return; } closeMenu(); const t = e.touches[0]; sx = t.clientX; sy = t.clientY; tp = caret(sx, sy); moved = false;
    clearTimeout(hold); if (!tp) return; hold = setTimeout(() => { selecting = true; M.vib(10); select(tp.b, tp.o, tp.o); }, 380); }
  function tm(e) { const t = e.touches[0]; if (!t) return; if (selecting) { e.preventDefault(); const p = caret(t.clientX, t.clientY); if (p && p.b === tp.b) select(p.b, tp.o, p.o); return; }
    if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) { moved = true; clearTimeout(hold); } }
  function te() { clearTimeout(hold); if (selecting) { selecting = false; if (sel) offerMark(); return; } if (!moved && tp) { const hit = hitMark(tp); if (hit) offerClear(tp, hit); } tp = null; }
  function attach(root, key, selector) {
    if (!ON) return false;
    if (C && C.root !== root) detach();
    C = { root, key, sel: selector };
    root.classList.add('hlon');
    root.addEventListener('mousedown', md); document.addEventListener('mousemove', mm); document.addEventListener('mouseup', mu); root.addEventListener('dblclick', dbl);
    root.addEventListener('touchstart', ts, { passive: true }); root.addEventListener('touchmove', tm, { passive: false }); root.addEventListener('touchend', te); root.addEventListener('touchcancel', te);
    C.mo = new MutationObserver(() => { cancelAnimationFrame(C.raf); C.raf = requestAnimationFrame(paint); }); C.mo.observe(root, { childList: true, subtree: true });
    stops.push(detach);
    paint(); return true;
  }
  function detach() {
    if (!C) return; const r = C.root;
    r.removeEventListener('mousedown', md); document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu); r.removeEventListener('dblclick', dbl);
    r.removeEventListener('touchstart', ts); r.removeEventListener('touchmove', tm); r.removeEventListener('touchend', te); r.removeEventListener('touchcancel', te);
    if (C.mo) C.mo.disconnect(); C = null; drop(); CSS.highlights.delete('dl-hl');
  }
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) drop(); }, true);
  addEventListener('scroll', () => { if (menu) closeMenu(); }, { passive: true });
  return { ON, attach, detach, paint, clear: (key) => LS.del('hl:' + key) };
})();
M.hl = HL;
const hlKey = (ctx, sec) => `${(ctx.who && ctx.who.id) || 'u'}:${(ctx.mat && ctx.mat.id) || 'x'}:${sec.id}`;
const hlHint = () => (HL.ON && !LS.get('hlknown') ? h('p', { class: 'hlhint' }, icon('mark', 's'),
  matchMedia('(pointer: coarse)').matches ? 'Muhim joyni belgilash: so‘zni bosib turing va barmoqni suring.' : 'Muhim joyni belgilash: so‘zlar ustidan sichqonchani bosib suring.') : null);

/* BMBA marks from the teacher's notes become a badge; the words stay exactly as written */
function titleNodes(t) {
  if (!t) return [];
  const parts = String(t).split(/(\bBMBA\b)/);
  return parts.map((p) => (p === 'BMBA' ? h('span', { class: 'badge bmba', title: 'Ustoz izohi: BMBA imtihonida kelgan' }, 'BMBA') : p));
}

/* ------------------------------------------------------------ lesson */
function renderLesson(root, sec, ctx) {
  const body = protect(h('div', { class: 'lesson' }), ctx.who);
  for (const b of sec.blocks) {
    if (b.k === 'p') body.append(h('p', { class: 'intro' }, b.text));
    if (b.k === 'art') body.append(h('article', { class: 'art' },
      h('div', { class: 'ah' }, h('span', { class: 'no' }, b.n), b.title ? h('span', { class: 'at' }, titleNodes(b.title)) : null),
      h('div', { class: 'law' }, b.law),
      b.paras.map((p) => (p === '(…)' ? h('p', { class: 'gap' }, '• • •') : h('p', { class: /^(\d+\)|•|➢|-\s)/.test(p) ? 'li' : '' }, titleNodes(p))))));
  }
  const hint = hlHint(); if (hint) root.append(hint);
  root.append(body);
  HL.attach(body, hlKey(ctx, sec), '.intro, .ah .at, .law, .art p:not(.gap)');
  if (ctx.mode !== 'student') return;
  const key = M.exKey('open', ctx.map.id, ctx.step);
  let t0 = +(LS.get(key) || 0); if (!t0) { t0 = Date.now(); LS.set(key, String(t0)); }
  const btn = h('button', { class: 'btn grow big', id: 'lessonDone' }, 'Bajardim');
  const tm = h('span', { class: 'tm' });
  const bar = h('div', { class: 'donebar' }, tm, btn);
  const done = ctx.done;
  const tick = () => {
    t0 = Math.min(t0, +(LS.get(key) || t0));
    const left = Math.ceil(60 - (Date.now() - t0) / 1000);
    if (done) { btn.disabled = true; btn.textContent = 'Bajarilgan'; tm.textContent = ''; return true; }
    if (left > 0) { btn.disabled = true; tm.textContent = M.mmss(left); btn.textContent = 'Bajardim'; return false; }
    btn.disabled = false; tm.textContent = ''; return true;
  };
  if (!tick()) { const iv = setInterval(() => { if (tick()) clearInterval(iv); }, 500); stops.push(() => clearInterval(iv)); }
  btn.onclick = () => ctx.finish(btn, null);
  root.append(bar);
}

/* ------------------------------------------------------------ term cards with self-test */
function renderCards(root, sec, ctx) {
  const cards = sec.cards; let i = 0; const res = new Array(cards.length).fill(null); let pass = 0, sent = false; let order = cards.map((_, k) => k);
  const t0 = Date.now();
  const wrap = protect(h('div'), null);
  root.append(wrap);
  const draw = () => {
    if (i >= order.length) return summary();
    const c = cards[order[i]];
    const who = ctx.who || { name: '', id: '' };
    const flip = h('div', { class: 'flip', role: 'button', tabindex: '0', 'aria-label': 'Kartani aylantirish' },
      h('div', { class: 'face front' }, h('b', null, c.f), h('small', null, 'Bosing — ta’rifni ko‘rasiz')),
      h('div', { class: 'face back' + (c.b.length > 320 ? ' long' : '') }, h('p', null, c.b), h('small', null, c.ref), watermark(who)));
    const law = h('div', { class: 'cardlaw' });   // the article itself, only after the card is turned
    const know = h('button', { class: 'btn grow', disabled: true }, icon('check', 's'), 'Bilaman'), again = h('button', { class: 'btn ghost grow', disabled: true }, icon('refresh', 's'), 'Takrorlayman');
    const turn = () => { flip.classList.toggle('on'); M.snd('tap'); know.disabled = again.disabled = false; if (c.lx && !law.firstChild) fill(law, M.refNode('Qonun matni', c.lx)); };
    flip.onclick = turn; flip.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); } };
    const mark = (v) => { res[order[i]] = v; M.snd(v ? 'ok' : 'open'); i++; draw(); };
    know.onclick = () => mark(true); again.onclick = () => mark(false);
    fill(wrap, h('div', { class: 'row between' }, h('b', null, `${i + 1} / ${order.length}`), pass ? h('span', { class: 'badge go' }, 'Takrorlash') : h('span', { class: 'small muted' }, sec.title)),
      h('div', { class: 'dots' }, order.map((k, j) => h('i', { class: (res[k] === true ? 'k' : res[k] === false ? 'r' : '') + (j === i ? ' c' : '') }))),
      h('div', { class: 'flipwrap' }, flip), h('div', { class: 'cardnav' }, again, know), c.lx ? law : null);
  };
  const summary = async () => {
    const known = res.filter((x) => x === true).length, rep = res.map((x, k) => (x === false ? k : -1)).filter((k) => k >= 0);
    if (!sent && ctx.mode === 'student') {
      sent = true;
      const att = { id: M.uuid(), kind: 'cards', material: ctx.mat.id, section: sec.id, map: ctx.map.id, step: ctx.step, score: known, total: cards.length, secs: Math.round((Date.now() - t0) / 1000), answers: [] };
      const r = await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; });
      if (r && r.queued) M.toast(M.notSent(r));
    }
    const pct = Math.round(known / cards.length * 100);
    M.snd(pct >= 70 ? 'done' : 'open');
    fill(wrap, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct}` }, h('b', null, known, h('small', null, '/' + cards.length))),
        h('h2', null, pct === 100 ? 'Hammasini bilasiz!' : 'Kartochkalar tugadi'), h('p', { class: 'muted' }, rep.length ? `${rep.length} ta kartani takrorlash foydali.` : 'Endi mashqqa o‘tishingiz mumkin.'),
        h('div', { class: 'row', style: 'justify-content:center' },
          rep.length ? h('button', { class: 'btn ghost', onclick: () => { order = rep; i = 0; pass++; rep.forEach((k) => (res[k] = null)); draw(); } }, icon('refresh', 's'), 'Takrorlash') : null,
          h('button', { class: 'btn ghost', onclick: () => { order = cards.map((_, k) => k); res.fill(null); i = 0; pass = 0; draw(); } }, 'Boshidan'))),
      ctx.mode === 'student' ? h('div', { class: 'donebar' }, h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${known}/${cards.length}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim')) : null);
  };
  const keys = (e) => { if (e.key === 'ArrowRight') { const b = wrap.querySelector('.cardnav .btn:not(.ghost)'); if (b && !b.disabled) b.click(); } if (e.key === 'ArrowLeft') { const b = wrap.querySelector('.cardnav .ghost'); if (b && !b.disabled) b.click(); } };
  document.addEventListener('keydown', keys); stops.push(() => document.removeEventListener('keydown', keys));
  draw();
}

/* ------------------------------------------------------------ exercise: check answers */
function answerControl(q, i, get, set) {
  if (q.t === 'choice') return q.o.map((o, k) => h('button', { class: 'opt' + (get() === k ? ' on' : ''), 'data-k': k, onclick: (e) => { set(k); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', +b.dataset.k === k)); } },
    h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, o)));
  if (q.t === 'tf') return h('div', { class: 'tfrow' }, [[true, 'To‘g‘ri'], [false, 'Noto‘g‘ri']].map(([v, l]) => h('button', { class: 'opt' + (get() === v ? ' on' : ''), 'data-v': v, onclick: (e) => { set(v); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.v === String(v))); } }, l)));
  const inp = h('input', { class: 'inp', placeholder: 'Javobingiz', value: get() || '', autocomplete: 'off', oninput: () => set(inp.value) });
  return inp;
}
const isRight = (q, v) => (q.t === 'gap' ? q.accept.some((a) => M.ansOk(v, a)) : v === q.a);
const rightText = (q) => (q.t === 'choice' ? q.o[q.a] : q.t === 'tf' ? (q.a ? 'To‘g‘ri' : 'Noto‘g‘ri') : q.accept[0]);
const givenText = (q, v) => (v == null || v === '' ? '' : q.t === 'choice' ? q.o[v] : q.t === 'tf' ? (v ? 'To‘g‘ri' : 'Noto‘g‘ri') : String(v));

function renderExercise(root, sec, ctx) {
  let ans = new Array(sec.questions.length).fill(null); const t0 = Date.now(), at = tok(), who = M.who('s');
  const wrap = protect(h('div'), null);
  root.append(wrap);
  HL.attach(wrap, hlKey(ctx, sec), M.QHL);
  const draw = () => {
    const list = M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => h('div', { class: 'qcard' }, M.qbody(sec.questions[n - 1], { n, sec, hl: 'q' + n }),
      answerControl(sec.questions[n - 1], n - 1, () => ans[n - 1], (v) => { ans[n - 1] = v; upd(); })), true);
    const chk = h('button', { class: 'btn grow big', id: 'exCheck' }, 'Tekshirish');
    const cnt = h('span', { class: 'tm' });
    const upd = () => { cnt.textContent = `${ans.filter((v) => v !== null && v !== '').length}/${ans.length}`; };
    chk.onclick = async () => {
      const blanks = ans.filter((v) => v === null || v === '').length;
      if (blanks && !(await M.confirm(`${blanks} ta savolga javob berilmagan. Baribir tekshirilsinmi?`, 'Tekshirish'))) return;
      check();
    };
    fill(wrap, h('p', { class: 'muted small' }, `${sec.questions.length} ta savol. Javoblarni belgilang va «Tekshirish»ni bosing.`), list, h('div', { class: 'donebar' }, cnt, chk));
    upd();
  };
  const check = async () => {
    const res = sec.questions.map((q, i) => isRight(q, ans[i]));
    const score = res.filter(Boolean).length, total = res.length, pct = Math.round(score / total * 100);
    M.snd(pct >= 70 ? 'done' : pct >= 40 ? 'ok' : 'no'); M.vib(pct >= 70 ? [30, 40, 30] : 40);
    if (ctx.mode === 'student') {
      const att = { id: M.uuid(), kind: 'exercise', material: ctx.mat.id, section: sec.id, map: ctx.map.id, step: ctx.step, score, total, secs: Math.round((Date.now() - t0) / 1000),
        answers: sec.questions.map((q, i) => [i + 1, givenText(q, ans[i]), res[i], rightText(q)]) };
      const same = tok() === at;      // somebody else signed in meanwhile: nothing goes into their list or their results, it waits for the one who did it
      if (M.xato && same) sec.questions.forEach((q, i) => M.xato.note({ k: `${ctx.mat.id}:${sec.id}:${i}`, att: att.id, mt: ctx.mat.title, st: sec.title, area: ctx.mat.area,
        q: Object.assign(M.qkeep(q, sec, i + 1), { t: q.t, a: q.a, accept: q.accept }), given: givenText(q, ans[i]), right: rightText(q), why: q.why, src: q.src, ref: q.ref }, res[i]));
      if (!same) M.Q.add('s_attempt', { p_att: att }, att.id, who);
      const r = same ? await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; }) : null;
      if (r && r.queued) M.toast(M.notSent(r));
    }
    const items = M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => { const i = n - 1, q = sec.questions[i]; return h('div', { class: 'qcard ' + (res[i] ? 'ok' : 'no') }, M.qbody(q, { n, sec, hl: 'q' + n }),
      h('div', { class: 'why' }, givenText(q, ans[i]) ? h('div', { style: res[i] ? 'color:var(--ok);font-weight:650' : 'color:var(--red);font-weight:650' }, (res[i] ? '✓ ' : '✗ ') + givenText(q, ans[i])) : h('div', { class: 'muted' }, '— javob berilmagan'),
        res[i] ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rightText(q)), M.whyParts(q)), ctx.mode === 'student' ? M.repBtn({ mt: `${ctx.mat.title}, ${sec.title}`, n, q: q.q, right: rightText(q) }) : null); }, true);
    fill(wrap, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 40 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, score, h('small', null, '/' + total))),
        h('h2', null, pct >= 90 ? 'Ajoyib!' : pct >= 70 ? 'Yaxshi natija' : pct >= 40 ? 'Yomon emas' : 'Yana bir urinib ko‘ring'),
        h('p', { class: 'muted' }, `${pct}% to‘g‘ri.`, sec.questions.every((q) => q.src) ? ' Har bir savol ostida modda matni keltirilgan.' : sec.questions.every((q) => q.why && q.ref) ? ' Har bir savol ostida izoh va manba bor.' : '')),
      items,
      h('div', { class: 'donebar' }, h('button', { class: 'btn ghost grow big', onclick: () => { ans = ans.map(() => null); draw(); window.scrollTo(0, 0); } }, icon('refresh', 's'), 'Qayta urinish'),
        ctx.mode === 'student' ? h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${score}/${total}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim') : null));
    window.scrollTo(0, 0);
  };
  draw();
}

/* ------------------------------------------------------------ exams that wait on this phone
   'mock' = begun, 'mockpend' = finished but not sent, 'mockpend:?' = finished before exams carried their student. None of them goes away by itself:
   it arrives, or it stays with the reason until the student says «delete». The class may have run out, the questions may be paused, the exam taken
   away, the internet gone: then the answers are sent without the questions (the database takes what was opened in time). */
const endOf = (r) => r.end || r.start + 90 * 6e4, count = (a) => (a || []).filter((x) => String(x || '').trim()).length, lostKey = (mt, x) => `mockpend:?:${mt}:${x}`;
function waits(mt, x) {
  const p = LS.json(M.exKey('mockpend', mt, x), null), l = LS.json(lostKey(mt, x), null), r = LS.json(M.exKey('mock', mt, x), null); if (p) return { kind: 'done', p };
  if (l && !(l.no || []).includes(M.meId())) return { kind: 'lost', p: l };
  return r && r.start && count(r.answers) ? { kind: Date.now() < endOf(r) ? 'run' : 'late', p: r } : null;      // begun without a single answer: nothing to lose
}
M.exams = () => {      // all of this student's, for the home page
  const me = M.meId(); if (!me) return []; const ids = new Set([`mockpend:${me}:`, `mock:${me}:`, 'mockpend:?:'].flatMap((k) => LS.keys(k)).map((k) => k.split(':').slice(2).join(':')));
  return [...ids].map((id) => { const i = id.lastIndexOf(':'), mt = id.slice(0, i), x = id.slice(i + 1), w = waits(mt, x); return w && Object.assign(w, { mt, x, n: count(w.p.answers), of: (w.p.answers || []).length, href: `#/s/ish/${encodeURIComponent(mt)}/${encodeURIComponent(x)}` }); }).filter(Boolean);
};
M.examWaits = (mt, x) => { const w = waits(mt, x); return !!w && w.kind !== 'run'; };
M.examRuns = (mt, x) => { const r = LS.json(M.exKey('mock', mt, x), null); return r && r.start && Date.now() < endOf(r) && !M.examWaits(mt, x) ? endOf(r) : 0; };      // begun and still going, also without an answer: until when
/* where an exam that is not over belongs: the task and step it was begun in. One that does not say (older), or whose task is gone (`sure` is false): the first task with this mock that is open now; when none is, the first of them, but only for an exam with answers (one without has nothing to send, and the closed step would refuse it) */
M.examHome = (maps, mt, x) => {
  const w = waits(mt, x), r = w ? w.p : M.examRuns(mt, x) ? LS.json(M.exKey('mock', mt, x), null) : null; if (!r) return null;
  const l = maps.flatMap((m) => m.steps.map((s, i) => ({ m, i, s }))).filter(({ s }) => s.k === 'mock' && s.m === mt && s.x === x), at = l.find((y) => y.m.id === r.map && y.i === r.step) || l.find((y) => y.m.id === r.map);
  if (at) return { m: at.m, i: at.i, sure: true };
  const y = l.find((z) => z.i === M.nextStep(z.m)) || l.find((z) => z.i < M.nextStep(z.m)) || (w ? l[0] : null); return y ? { m: y.m, i: y.i, sure: false } : null;
};
/* The page of an exam belongs to the student it was opened by (`me`). Another tab may have signed somebody else in since: then nothing is sent, it waits under the ID of the one who sat it */
const keyOf = (me, kind, mt, x) => [kind, me || '?', mt, x].join(':'), other = (me) => !!tok() && M.meId() !== me;
function notYours(root, me, again) {
  fill(root, sayCard('info', 'Imtihon yuborilmadi', `Bu telefonda endi boshqa o‘quvchi kirgan. Javoblaringiz telefonda saqlandi: ID ${me} bilan qayta kirsangiz, bosh sahifada «Yuborilmagan imtihon» bo‘lib turadi.`,
    /^[1-9]\d{4}$/.test(me) ? h('a', { class: 'btn block', id: 'backIn', href: '#/kirish/' + me }, `ID ${me} bilan kirish`) : null, h('button', { class: 'btn ghost block', id: 'sendAgain', onclick: again }, icon('refresh', 's'), 'Qayta yuborish')));
}
/* a begun exam is closed: its answers as they stand are the paper that is sent. The old note goes only when the new one is really there (a full phone stores nothing) */
function toPaper(me, mt, x, r) {
  const k = keyOf(me, 'mockpend', mt, x), p = { id: r.id, answers: Array.from(r.answers, (a) => String(a || '').trim()), secs: Math.max(0, Math.round((Math.min(Date.now(), endOf(r)) - r.start) / 1000)), t: r.t, map: r.map, step: r.step };
  LS.put(k, p); if (LS.get(k)) LS.del(keyOf(me, 'mock', mt, x)); return p;
}
async function handIn(me, p, mt, x, map, step, codes) {
  const [pend, run, last, rev] = ['mockpend', 'mock', 'mocklast', 'korib'].map((k) => keyOf(me, k, mt, x));
  const r = await rpc('s_mock_submit', { p_token: tok(), p_id: p.id, p_material: mt, p_section: x, p_answers: p.answers, p_secs: p.secs, p_map: map, p_step: step });
  LS.del(pend); if ((LS.json(run, null) || {}).id === p.id) LS.del(run); LS.del(rev); if (r && r.total) LS.put(last, { score: r.score, total: r.total, at: new Date().toISOString(), map, step });
  /* the area split of this mock, for the Tahlil page (the server keeps the answers; this device keeps the split) */
  if (r && r.areas && me) { const k = 'mockar:' + me, l = LS.json(k, []).filter((y) => y.id !== p.id); l.push({ id: p.id, m: mt, at: r.at, areas: r.areas, codes: codes ? codes(r) : {} }); LS.put(k, l.slice(-60)); }
  if (M.mockSeen && r && r.total) M.mockSeen({ id: me }, mt, r.score, r.total, r.at);
  return r;
}
/* a mock that has been handed in is a step that is done: counted here, once; the review stays where it is. `t`: the sign-in it was handed in with (somebody else may be here by now).
   The home data is only old now, not gone: the teacher's contact in it is still needed on this page. Counted after the student went back to home or to the task: that page is drawn again. Refused (an earlier step is open, the map is gone, no connection): null, and «Bajardim» stays for later */
async function counted(main, map, step, r, t) {
  if (!map || step == null || !t || tok() !== t) return null;
  try {
    const c = await rpc('s_mark', { p_token: t, p_map: map, p_step: step, p_done: true, p_info: `${r.score}/${r.total}` }); if (S.home) S.home._at = 0; if (tok() === t) LS.del(M.exKey('open', map, step));
    if (c.gain > 0 && main.isConnected) { M.xpFly(c.gain); M.snd('xp'); M.vib([30, 40, 50]); } if (tok() === t) M.news('s', 's/map/' + map); return c;
  } catch (e) { return null; }
}
/* the button under a result: it waits while the step is being counted, then leads on; not counted: «Bajardim» */
function doneBtn(ctx, r, t, cls) {
  const box = h('span', { style: 'display:contents' }), draw = () => fill(box, ctx.done ? ctx.onward(cls) : h('button', { class: cls, onclick: (e) => ctx.finish(e.currentTarget, `${r.score}/${r.total}`) }, 'Bajardim'));
  if (!t || ctx.done) draw(); else { fill(box, h('button', { class: cls, disabled: true, 'aria-label': 'Saqlanmoqda' }, h('span', { class: 'spin' }))); ctx.count(r, t).then(draw); }
  return box;
}
const sayCard = (ic, t, say, ...foot) => h('div', { class: 'card center', style: 'padding:30px 18px' }, icon(ic, 'l'), h('h2', null, t), h('p', { class: 'muted' }, say), h('div', { class: 'stack' }, foot));
const counting = (root) => fill(root, h('div', { class: 'card center', style: 'padding:40px' }, h('span', { class: 'spin dark' }), h('p', { class: 'muted', style: 'margin-top:12px' }, 'Natija hisoblanmoqda…')));
const sureDrop = () => M.confirm('Belgilagan javoblaringiz butunlay o‘chiriladi. Qaytarib bo‘lmaydi.', 'O‘chirish', true, 'Imtihonni o‘chirish');
/* not sent: said why, kept; only an exam that was refused may be deleted, by the student */
function kept(root, e, again, drop) {
  const wait = M.later(e);
  fill(root, sayCard('info', wait ? 'Ish saqlandi' : 'Hozir qabul qilinmadi', e.net && M.noNet() ? 'Internet yo‘q. Javoblaringiz telefonda saqlandi — internet qaytgach, shu sahifani oching yoki «Qayta yuborish»ni bosing.'
    : e.code === 'paused' ? 'Savollar yangilanmoqda. Javoblaringiz telefonda saqlandi — ustozingiz qayta ochgach, «Qayta yuborish»ni bosing.' : wait ? `${M.away(e) || 'Server hozir javob bermadi'}. Javoblaringiz telefonda saqlandi — birozdan so‘ng «Qayta yuborish»ni bosing.`
    : `${e.code === 'not_found' ? 'Ustozingiz bu imtihonni yopgan bo‘lishi mumkin.' : M.msgOf(e)} Javoblaringiz telefonda saqlandi. Ustozingizga ayting, keyin qayta yuboring.`,
    h('button', { class: 'btn block', id: 'sendAgain', onclick: again }, icon('refresh', 's'), 'Qayta yuborish'), wait ? null : h('button', { class: 'btn ghost block', id: 'dropPaper', onclick: drop }, 'O‘chirish')));
}
/* a finished exam from before exams carried their student: ask, never guess */
function whose(root, t, p, mt, x, yes, no) {
  const me = M.meId();
  fill(root, sayCard('info', 'Bu telefonda yuborilmagan imtihon bor', `${t}. U siznikimi?`, h('button', { class: 'btn block', id: 'pendYes', onclick: () => { const k = keyOf(me, 'mockpend', mt, x); delete p.no; LS.put(k, p); if (LS.get(k)) LS.del(lostKey(mt, x)); yes(p); } }, 'Ha, meniki. Yuborish'),
    h('button', { class: 'btn ghost block', id: 'pendNo', onclick: () => { p.no = (p.no || []).concat(me); LS.put(lostKey(mt, x), p); no(); } }, 'Yo‘q, meniki emas')));
}
/* the time ran out while the page was closed: a glance of one minute is not handed in without asking */
const late = (root, t, r, send, drop, label) => fill(root, sayCard('clock', 'Imtihon vaqti tugagan', `${t}: ${r.answers.length} tadan ${count(r.answers)} ta javob belgilangan. Shu holicha topshiriladi.`,
  h('button', { class: 'btn block', id: 'lateSend', onclick: send }, 'Topshirish'), h('button', { class: 'btn ghost block', id: 'lateDrop', onclick: drop }, label)));
/* the questions cannot be opened, but an exam waits */
function closedExam(main, o) {
  const w = waits(o.mt, o.x), me = M.meId(); if (!w) return false; const t = w.p.t || o.t || 'Mock imtihon', again = () => M.route(true), drop = async () => { if (!(await sureDrop())) return; for (const k of ['mockpend', 'mock']) { const y = keyOf(me, k, o.mt, o.x); if ((LS.json(y, null) || {}).id === w.p.id) LS.del(y); } location.hash = '#/s'; };      // only the one that was shown
  const send = async (p) => { if (other(me)) return notYours(main, me, () => send(p)); const at = tok(); counting(main); let r; try { r = await handIn(me, p, o.mt, o.x, o.map, o.step); } catch (e) { if (e.code !== 'auth') kept(main, e, again, drop); return; }
    S.home = null; M.snd('done'); fill(main, resHead(t, r), resParts(r), h('p', { class: 'muted center' }, 'Savollar hozir yopiq, shuning uchun faqat ball ko‘rinadi.'),
      h('div', { class: 'stack' }, o.ctx ? doneBtn(o.ctx, r, at, 'btn block') : null, h('a', { class: 'btn ghost block', href: '#/s' }, 'Topshiriqlarga qaytish'))); window.scrollTo(0, 0); if (!o.ctx) counted(main, o.map, o.step, r, at); };
  if (w.kind === 'done') send(w.p); else if (w.kind === 'lost') whose(main, t, w.p, o.mt, o.x, send, again); else if (w.kind === 'late') late(main, t, w.p, () => send(toPaper(me, o.mt, o.x, w.p)), drop, 'O‘chirish');
  else fill(main, sayCard('lock', 'Savollar hozir ochilmadi', `${o.err && M.away(o.err) ? M.away(o.err) + '. ' : ''}${t}: ${w.p.answers.length} tadan ${count(w.p.answers)} ta javob belgilangan, ular telefonda saqlangan. Vaqt ${M.fmtTime(endOf(w.p))} gacha.`, h('button', { class: 'btn block', onclick: again }, icon('refresh', 's'), 'Qayta ochib ko‘rish'),
    h('button', { class: 'btn ghost block', id: 'runSend', onclick: async () => { if (await M.confirm('Keyin javoblarni o‘zgartirib bo‘lmaydi. Ish topshirilsinmi?', 'Topshirish')) send(toPaper(me, o.mt, o.x, w.p)); } }, 'Shu holicha topshirish')));
  return true;
}
const resHead = (t, r, more) => { const pct = Math.round(r.score / r.total * 100); return h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 45 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, r.score, h('small', null, '/' + r.total))),
  h('h2', null, t + ' natijasi'), h('p', { class: 'muted' }, `${pct}% · ${M.mmss(r.secs || 0)} vaqt sarflandi`), more); };
const resParts = (r) => h('div', { class: 'card' }, h('h3', null, 'Qismlar bo‘yicha'), h('table', { class: 'tbl' }, h('tbody', null, r.parts.map((p) => h('tr', null, h('td', null, p.title), h('td', { class: 'num' }, h('b', null, `${p.score}/${p.total}`)))),
  Object.keys(r.areas).sort().map((a) => h('tr', null, h('td', { class: 'muted' }, M.AREA[a] || a), h('td', { class: 'num' }, `${r.areas[a].score}/${r.areas[a].total}`))))));

/* ------------------------------------------------------------ mock exam */
/* the full review of the last hand-in stays on this phone ('korib:<ID>:…'), one per mock, until the student signs out. Changed questions: it no longer fits, so it is not shown */
const sumOf = (sec) => { let x = 0; for (const c of JSON.stringify(sec.questions.map((q) => [q.q, q.o]))) x = (x * 31 + c.charCodeAt(0)) | 0; return x; };
function renderMock(root, sec, ctx) {
  if (ctx.mode !== 'student') return previewMock(root, sec, ctx);
  const mt = ctx.mat.id, me = M.meId(), [key, pend, lastKey, revKey] = ['mock', 'mockpend', 'mocklast', 'korib'].map((k) => keyOf(me, k, mt, sec.id));
  const total = sec.questions.length, secsAll = (sec.minutes || 90) * 60, w = waits(mt, sec.id), st = LS.json(key, null);
  if (w && w.kind === 'done') return submit(w.p);
  if (w && w.kind === 'lost') return whose(root, sec.title, w.p, mt, sec.id, submit, () => renderMock(root, sec, ctx));
  if (w && w.kind === 'late') return late(root, sec.title, w.p, () => submit(toPaper(me, mt, sec.id, w.p)), async () => { if (await sureDrop()) { LS.del(key); rules(null); } }, 'O‘chirib, yangidan boshlash');
  rules(st && Date.now() < endOf(st) ? st : null);

  function rules(st0) {
    const last = LS.json(lastKey, null), old = st0 || !last ? null : LS.json(revKey, null), rev = old && old.r && old.r.score === last.score && old.q === sumOf(sec) ? old : null;
    const mine = !!last && ((last.map === ctx.map.id && last.step === ctx.step) || (!!S.home && !S.home.maps.some((y) => y.id === last.map)));      // the result is this step's; also when the task it was sat in has been taken away since
    fill(root, st0 ? h('section', { class: 'card', id: 'mockRun' }, h('h2', { style: 'margin:0 0 4px' }, 'Imtihon davom etmoqda'), h('p', { class: 'muted', style: 'margin:0 0 14px' }, `${total} tadan ${count(st0.answers)} ta javob belgilangan. Vaqt ${M.fmtTime(endOf(st0))} gacha.`),
        h('div', { class: 'stack' }, h('button', { class: 'btn big block', onclick: () => exam(st0) }, icon('play', 's'), `Davom etish (${M.mmss(secsAll - (Date.now() - st0.start) / 1000)} qoldi)`),
          h('button', { class: 'btn ghost block', onclick: async () => { if (await M.confirm('Boshlangan urinish o‘chirilib, yangi imtihon boshlansinmi?', 'Yangidan boshlash', true)) { if (!other(me)) LS.del(key); exam(null); } } }, 'Yangidan boshlash'))) : null,
      h('div', { class: 'card' }, h('div', { class: 'row', style: 'gap:14px;align-items:flex-start' }, h('div', { class: 'sheet-step', style: 'margin:0' }, h('div', { class: 'kind' }, icon('clock'))),
        h('div', { class: 'grow' }, h('h2', { style: 'margin:0 0 4px' }, sec.title), h('div', { class: 'muted' }, `${total} topshiriq · ${sec.minutes} daqiqa`))),
      h('hr', { class: 'sep' }), h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))),
      h('div', { class: 'row' }, sec.parts.map((p) => h('span', { class: 'badge new' }, `${p.title}: ${p.from}–${p.to}`))),
      ctx.mat && ctx.mat.status === 'draft' ? h('div', { class: 'proof', style: 'margin:14px 0 0' }, icon('info'), h('div', null, M.draftSay('Bu savollar ustoz tekshiruvida.'))) : null,
      last && last.total ? h('div', { class: 'proof', style: 'margin:14px 0 0' }, icon('check'),
        h('div', null, `Oxirgi natijangiz: ${last.score}/${last.total} (${Math.round(last.score / last.total * 100)}%) · ${M.fmtDate(last.at)}. Qayta topshirsangiz, yangi natija ham saqlanadi.`,
          h('div', { class: 'row', style: 'margin-top:10px' }, rev ? h('button', { class: 'btn soft', id: 'openRev', onclick: () => { M.snd('open'); result(rev.r, rev.id, { mine }); } }, 'Javoblar tahlilini ochish') : null,
            !ctx.done && mine ? h('button', { class: 'btn soft', id: 'mockDone', onclick: (e) => ctx.finish(e.currentTarget, `${last.score}/${last.total}`) }, 'Bajardim') : null))) : null,
      st0 ? null : h('div', { style: 'height:16px' }),
      st0 ? null : h('button', { class: 'btn big block', id: 'mockStart', onclick: () => exam(null) }, icon('play', 's'), ctx.done ? 'Qayta topshirish' : 'Imtihonni boshlash')));
  }
  function exam(st0) {
    if (other(me)) return M.route(true);      // an old page: drawn anew for the student who is here now
    if (!st0) HL.clear(hlKey(ctx, sec));   // a new attempt starts with a clean paper
    const s = st0 || { id: M.uuid(), start: Date.now(), answers: new Array(total).fill('') };
    Object.assign(s, { end: s.start + secsAll * 1000, t: ctx.mat.title || sec.title, map: ctx.map.id, step: ctx.step });      // so that it can be sent without the questions, whatever becomes of the class
    LS.put(key, s);
    let part = 0;
    const save = () => LS.put(key, s);
    const timer = h('button', { class: 'mtimer', type: 'button', onclick: () => { s.hide = !s.hide; save(); M.snd('tap'); tick(); } }, icon('clock', 's'), h('span'));
    const sendBtn = h('button', { class: 'btn sm', id: 'mockSend' }, 'Topshirish');
    const tabs = h('div', { class: 'ptab' });
    const grid = h('div', { class: 'qgrid', style: 'margin:10px 0 4px' });
    const mapSum = h('summary', null, 'Savollar xaritasi');
    const mapBox = h('details', { class: 'card qmap', style: 'padding:12px 14px', open: innerWidth > 700 }, mapSum, grid);
    const qbox = h('div');
    const bar = h('div', { class: 'mockbar' }, h('div', { class: 'row between nw' }, timer, sendBtn), h('div', { style: 'height:8px' }), tabs);
    qbox.style.position = 'relative';
    fill(root, bar, mapBox, protect(qbox, null));
    HL.attach(qbox, hlKey(ctx, sec), M.QHL);
    const answered = (a, b) => s.answers.slice(a - 1, b).filter((x) => String(x).trim()).length;
    const flags = () => s.flags || [];
    const flagBtn = (n) => h('button', { class: 'fl', type: 'button', 'aria-pressed': String(flags().includes(n)), 'aria-label': `${n}-savolga keyin qaytish`, title: 'Keyin qaytish', onclick: (e) => {
      const on = !flags().includes(n); s.flags = on ? flags().concat(n) : flags().filter((x) => x !== n); save(); M.snd('tap'); e.currentTarget.setAttribute('aria-pressed', String(on)); drawGrid(); } }, icon('flag', 's'));
    const drawTabs = () => fill(tabs, sec.parts.map((p, k) => h('button', { class: k === part ? 'on' : '', onclick: () => { part = k; M.snd('tap'); drawPart(); window.scrollTo(0, 0); } }, p.title, h('small', null, `${answered(p.from, p.to)}/${p.to - p.from + 1} javob`))));
    const drawGrid = () => { const p = sec.parts[part]; mapSum.textContent = `Savollar xaritasi · ${answered(1, total)}/${total} javob`;
      fill(grid, sec.questions.slice(p.from - 1, p.to).map((q, j) => { const i = p.from - 1 + j, fl = flags().includes(i + 1); return h('button', { class: [String(s.answers[i]).trim() ? 'a' : '', fl ? 'fl' : ''].join(' ').trim(), 'aria-label': `${i + 1}-savol${fl ? ', belgilangan' : ''}`, onclick: () => {
        const el = document.getElementById('mq' + (i + 1)); if (el) el.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' });
      } }, i + 1); })); };
    const drawPart = () => {
      const p = sec.parts[part];
      fill(qbox, M.withCases(sec, sec.questions.slice(p.from - 1, p.to).map((_, j) => p.from + j), (n) => {
        const i = n - 1, q = sec.questions[i];
        const body = q.o ? q.o.map((o, k) => h('button', { class: 'opt' + (s.answers[i] === 'ABCD'[k] ? ' on' : ''), 'data-k': 'ABCD'[k], onclick: (e) => {
            s.answers[i] = 'ABCD'[k]; save(); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.k === s.answers[i])); drawTabs(); drawGrid(); } },
            h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, M.optNodes(o))))
          : h('input', { class: 'inp', placeholder: 'Javobni yozing', value: s.answers[i] || '', autocomplete: 'off', oninput: (e) => { s.answers[i] = e.target.value.slice(0, 200); save(); }, onchange: () => { drawTabs(); drawGrid(); } });
        return h('div', { class: 'qcard', id: 'mq' + n }, flagBtn(n), M.qbody(q, { n, sec, hl: 'q' + n }), body);
      }, true), h('div', { class: 'row', style: 'margin:8px 0 30px' }, part > 0 ? h('button', { class: 'btn ghost grow', onclick: () => { part--; drawPart(); window.scrollTo(0, 0); } }, icon('back', 's'), sec.parts[part - 1].title) : null,
        part < sec.parts.length - 1 ? h('button', { class: 'btn grow', onclick: () => { part++; drawPart(); window.scrollTo(0, 0); } }, sec.parts[part + 1].title, icon('next', 's')) : h('button', { class: 'btn gold grow', onclick: () => sendBtn.click() }, 'Topshirish')));
      qbox.append(watermark(ctx.who));
      drawTabs(); drawGrid();
    };
    let warned = false;
    const tick = () => {
      const left = secsAll - (Date.now() - s.start) / 1000;
      const hid = s.hide && left >= 300;                                   // the last five minutes always show
      timer.lastChild.textContent = hid ? 'Vaqt' : M.mmss(left); timer.classList.toggle('hid', !!hid);
      timer.setAttribute('aria-label', hid ? 'Vaqtni ko‘rsatish' : 'Vaqtni yashirish'); timer.title = timer.getAttribute('aria-label');
      timer.classList.toggle('low', left < 300);
      if (left < 900 && left >= 300 && !s.w15) { s.w15 = 1; save(); M.snd('tap'); M.vib(40); M.toast('15 daqiqa qoldi. Qog‘oz imtihonda javoblarni varaqaga ko‘chirish vaqti.'); }
      if (left < 300 && !warned) { warned = true; M.snd('lock'); M.vib([60, 40, 60]); M.toast('5 daqiqa qoldi'); }
      if (left <= 0) { clearInterval(iv); M.toast(other(me) ? 'Vaqt tugadi' : 'Vaqt tugadi — ish topshirildi'); finish(); }
    };
    const iv = setInterval(tick, 1000); stops.push(() => clearInterval(iv)); tick();
    const finish = () => { clearInterval(iv); submit(toPaper(me, mt, sec.id, s)); };
    sendBtn.onclick = async () => {
      const blank = s.answers.filter((x) => !String(x).trim()).length;
      const fl = flags().length ? ` ${flags().length} ta savol «keyin qaytish» deb belgilangan.` : '';
      if (!(await M.confirm(`${blank ? `${blank} ta topshiriq javobsiz.` : 'Barcha javoblar belgilandi.'}${fl} Ish topshirilsinmi?`, 'Topshirish'))) return;
      finish();
    };
    drawPart();
  }
  async function submit(p) {
    if (other(me)) return notYours(root, me, () => submit(p));
    const at = tok(); counting(root); let r;
    try { r = await handIn(me, p, mt, sec.id, ctx.map.id, ctx.step, topicsOf); }
    catch (e) { if (e.code !== 'auth') kept(root, e, () => submit(p), async () => { if (await sureDrop()) { LS.del(pend); rules(null); } }); return; }      // auth: the exam waits and goes out after the next sign-in
    if (r.review && tok() === at) LS.put(revKey, { r, id: p.id, q: sumOf(sec) });
    result(r, p.id, { at });
  }
  /* a function, not a const: a saved exam is handed in before this line would run */
  function topicsOf(r) { const ok = {}; (r.review || []).forEach((x) => { ok[x.n] = x.ok; }); return M.byTopic(sec.questions, (i) => ok[i + 1]); }
  /* at: just handed in, with this sign-in: celebrated, noted, counted. Without it: the kept review, opened again; mine: it belongs to this step */
  function result(r, attId, { at, mine }) {
    const pct = Math.round(r.score / r.total * 100), topics = topicsOf(r);
    if (at) { M.snd(pct >= 60 ? 'cert' : 'done'); if (pct >= 60) M.confetti(); }
    if (at && tok() === at && M.xato && r.review) r.review.forEach((x) => {
      const q = sec.questions[x.n - 1]; if (!q) return;
      const L = (c) => (q.o && c ? `${c}) ${q.o['ABCD'.indexOf(c)] || ''}` : c || '');
      M.xato.note({ k: `${ctx.mat.id}:${sec.id}:${x.n - 1}`, att: attId || '', mt: ctx.mat.title, st: sec.title, area: q.area,
        q: Object.assign(M.qkeep(q, sec, x.n), { t: q.o ? 'mc' : 'mw', a: x.right, accept: x.acc }), given: L(x.given), right: L(x.right), why: x.why || undefined, src: x.src, ref: x.ref }, x.ok);
    });
    let onlyWrong = false;
    const rev = h('div');
    const byN = {}; r.review.forEach((x) => { byN[x.n] = x; });
    const drawRev = () => fill(rev, M.withCases(sec, r.review.filter((x) => !onlyWrong || !x.ok).map((x) => x.n), (n) => {
      const x = byN[n], q = sec.questions[n - 1];
      const gv = q.o && x.given ? `${x.given}) ${q.o['ABCD'.indexOf(x.given)] || ''}` : x.given;
      const rt = q.o ? `${x.right}) ${q.o['ABCD'.indexOf(x.right)] || ''}` : x.right, more = x.ok ? [] : (x.acc || []).filter((a) => a !== x.right).slice(0, 6);
      return h('div', { class: 'qcard ' + (x.ok ? 'ok' : 'no') }, M.qbody(q, { n, sec }),
        h('div', { class: 'why' }, gv ? h('div', { style: `font-weight:650;color:var(${x.ok ? '--ok' : '--red'})` }, (x.ok ? '✓ ' : '✗ ') + gv) : h('div', { class: 'muted' }, '— javob berilmagan'),
          x.ok ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rt), more.length ? h('div', { class: 'acc' }, `Shunday yozilsa ham qabul qilinadi: ${more.join('; ')}`) : null, M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: q.lx })), M.repBtn({ mt: ctx.mat.title, n, q: q.q, right: rt }));
    }));
    const tog = h('label', { class: 'switch' }, h('input', { type: 'checkbox', onchange: (e) => { onlyWrong = e.target.checked; drawRev(); } }), h('span', null, 'Faqat xatolarni ko‘rsatish'));
    fill(root, resHead(sec.title, r, r.secs >= 60 ? h('p', { class: 'muted small' }, `O‘rtacha har topshiriqqa ${M.mmss(r.secs / r.total)}. Imtihonda bittasiga ${M.mmss(secsAll / r.total)} to‘g‘ri keladi.`) : null), resParts(r),
      Object.keys(topics).length ? h('div', { class: 'card' }, h('h3', null, 'Mavzular bo‘yicha'), M.topicRows(topics)) : null,
      h('div', { class: 'row between', style: 'margin:18px 2px 6px' }, h('h3', { style: 'margin:0' }, 'Javoblar tahlili'), tog), rev,
      h('div', { class: 'donebar' }, !at ? h('button', { class: 'btn ghost grow big', onclick: () => { rules(null); window.scrollTo(0, 0); } }, icon('back', 's'), 'Orqaga') : h('button', { class: 'btn ghost grow big', style: 'padding:0 12px', onclick: async () => { if (await M.confirm('Yangi urinish boshlansinmi? Bu natija profilingizda saqlanib qoladi.', 'Qayta topshirish')) rules(null); } }, icon('refresh', 's'), 'Qayta topshirish'),
        at || mine || ctx.done ? doneBtn(ctx, r, at, 'btn grow big') : null));
    drawRev(); window.scrollTo(0, 0);
  }
}
/* bare: without the head card; after(q, n): the teacher's check under a question (library.js) */
function previewMock(root, sec, { bare, after } = {}) {
  root.append(...(bare ? [] : [h('div', { class: 'card' }, h('h2', null, sec.title), h('p', { class: 'muted' }, `${sec.questions.length} topshiriq · ${sec.minutes} daqiqa. Ko‘rib chiqish rejimi: to‘g‘ri javoblar belgilangan.`),
    h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))))]),
    ...M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => { const q = sec.questions[n - 1]; return h('div', { class: 'qcard', id: 'mq' + n }, M.qbody(q, { n, sec, after: h('div', { class: 'tiny muted' }, q.code ? `${q.code} ${M.TOPIC[q.code] || ''}` : M.AREA[q.area]) }),
      q.o ? q.o.map((o, k) => h('div', { class: 'opt' + ('ABCD'[k] === q.answer ? ' right' : '') }, h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, M.optNodes(o))))
        : h('div', { class: 'why' }, h('div', { class: 'ra' }, 'Qabul qilinadi: ', (q.accept || []).join('; '))),
      h('div', { class: 'why' }, M.whyParts(q)), after ? after(q, n) : null); }));
}

/* ------------------------------------------------------------ one player for every section kind */
function renderSection(root, sec, ctx) {
  if (sec.kind === 'lesson') return renderLesson(root, sec, ctx);
  if (sec.kind === 'cards') return renderCards(root, sec, ctx);
  if (sec.kind === 'exercise') return renderExercise(root, sec, ctx);
  if (sec.kind === 'mock') return renderMock(root, sec, ctx);
}
M.renderSection = renderSection;

async function viewStep(mapId, stepStr) {
  const step = +stepStr, all = M.exams(), here = all.find((x) => x.p.map === mapId && x.p.step === step) || all.find((x) => !x.p.map);      // an exam that was begun at this address (older ones do not say where)
  const from = location.hash; let d; try { d = await M.loadHome(); } catch (e) { if (location.hash !== from) return; if (e.net && here) { location.replace(here.href); return; } throw e; } if (location.hash !== from) return;
  const m = d.maps.find((x) => x.id === mapId);
  if (!m || !m.steps[step]) { if (here) location.replace(here.href); else location.hash = '#/s'; return; }
  const s = m.steps[step], next = M.nextStep(m), done = m.done.includes(step), own = s.k === 'mock' ? M.examHome(d.maps, s.m, s.x) : null;
  if (own && (own.m !== m || own.i !== step) && (own.sure || step > next)) { location.replace(`#/s/o/${own.m.id}/${own.i}`); return; }      // this mock is going on (or waits) in another task: there it counts
  const wait = s.k === 'mock' && !!waits(s.m, s.x);      // what waits comes before every «not now»
  if (step > next && !wait) { M.toast('Avval oldingi qadamni bajaring', 'bad'); location.hash = '#/s/map/' + mapId; return; }
  const main = M.page({ title: s.t, sub: `${step + 1}/${m.steps.length} · ${m.title}`, back: M.isMock(m) && M.hasHub(d) ? '#/s/mocklar' : '#/s/map/' + mapId, cls: 'player' });
  /* where a done step leads: to the next one, after the last to the certificate (or the set of mocks) */
  let fin = m.done.length >= m.steps.length; const hub = M.isMock(m) && M.hasHub(d), on = () => (!fin ? `#/s/map/${m.id}` : hub ? '#/s/mocklar' : `#/s/sert/${m.id}`);
  const finish = async (btn, info) => {
    M.busy(btn, true, '');
    try {
      const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: true, p_info: info });
      S.home = null; LS.del(M.exKey('open', m.id, step)); fin = r.finished; M.celebrate(r.gain, r.finished);
      const from = location.hash;   // don't pull the student back if they already went elsewhere
      setTimeout(() => { if (location.hash === from) location.hash = on(); }, r.gain ? 1300 : 200);
    } catch (e) {
      M.busy(btn, false, 'Bajardim');
      if (e.code === 'need_proof') { M.snd('no'); M.toast(s.k === 'lesson' ? 'Dars kamida 1 daqiqa ochiq turishi kerak.' : `Natija hali yetib bormadi. ${M.noNet() ? 'Internetni tekshirib' : 'Birozdan so‘ng'} qayta urinib ko‘ring.`, 'bad'); }
      else M.toast(M.msgOf(e), 'bad');
    }
  };
  const ctx = { mode: 'student', map: m, step, done, finish, onward: (cls) => h('a', { class: cls, id: 'mockOn', href: on(), style: 'flex-shrink:0;padding:0 14px' }, !fin ? 'Davom etish' : hub ? 'Mocklar' : 'Sertifikat', icon('next', 's')),
    count: async (r, t) => { const c = await counted(main, m.id, step, r, t); if (c) { ctx.done = true; fin = c.finished; } } };
  const sendOnly = (err) => wait && closedExam(main, { mt: s.m, x: s.x, t: m.title, map: m.id, step, ctx, err });
  M.loading(main);
  let mat; try { mat = await material(s.m); } catch (e) { if (e.code === 'auth') throw e; if (sendOnly(e)) return; if (e.code !== 'read_only') throw e;
    const last = s.k === 'mock' ? LS.json(M.exKey('mocklast', s.m, s.x), null) : null, safe = !last || !last.total ? '' : ` Natijangiz saqlangan: ${last.score}/${last.total}.${LS.get(M.exKey('korib', s.m, s.x)) ? ' Javoblar tahlili shu telefonda turibdi, topshiriq qayta ochilganda ko‘rinadi.' : ''}`;
    fill(main, h('div', { class: 'card center', style: 'padding:30px 18px' }, icon('lock', 'l'), h('h2', null, 'Hozir yopiq'), h('p', { class: 'muted' }, 'Bu topshiriq hozir yopiq. Ustozingizdan so‘rang.' + safe), h('a', { class: 'btn', href: '#/s' }, 'Topshiriqlarga qaytish'))); return; }
  const sec = mat.content.sections.find((x) => x.id === s.x);
  if (!sec || (wait && sec.kind !== 'mock')) { if (!sendOnly()) fill(main, h('div', { class: 'card empty' }, h('h3', null, 'Bo‘lim topilmadi'))); return; }
  if (!done) rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: false, p_info: null }).catch(() => {});
  fill(main);
  const top = document.querySelector('.top'); if (top && main.isConnected && (sec.kind === 'lesson' || sec.kind === 'cards' || sec.kind === 'exercise')) top.insertBefore(fontTools(main), top.lastChild);
  if (mat.status === 'draft') main.append(h('div', { class: 'proof' }, icon('info'), h('div', null, M.draftSay(sec.kind === 'lesson' ? 'Qonun matni o‘zgarishsiz. Material ustoz tekshiruvida.' : 'Bu savollar ustoz tekshiruvida.'))));
  renderSection(main, sec, Object.assign(ctx, { mat, who: mat.who }));
}
/* an exam that waits, by its material: its step when the student still has one (then the full review comes), else it is sent from here */
async function viewPaper(a, b) {
  const mt = decodeURIComponent(a), x = decodeURIComponent(b), w = waits(mt, x); if (!w) { location.replace('#/s'); return; }
  const main = M.page({ title: w.p.t || 'Mock imtihon', back: '#/s', cls: 'player' }); M.loading(main); let d = null, err = null; try { d = await M.loadHome(); } catch (e) { if (e.code === 'auth') throw e; err = e; } if (!main.isConnected) return;
  const own = d && M.examHome(d.maps, mt, x); if (own) { location.replace(`#/s/o/${own.m.id}/${own.i}`); return; }
  closedExam(main, { mt, x, map: w.p.map || null, step: w.p.step == null ? null : w.p.step, err });
}

M.on(/^s\/o\/([0-9a-f-]{36})\/(\d+)$/, viewStep, 'student'); M.on(/^s\/ish\/([^/]+)\/([^/]+)$/, viewPaper, 'student');
M.protect = protect; M.fontTools = fontTools;
})();
