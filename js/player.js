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
  root.append(body);
  if (ctx.mode !== 'student') return;
  const key = `open:${ctx.map.id}:${ctx.step}`;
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
      h('div', { class: 'face back' }, h('p', null, c.b), h('small', null, c.ref), watermark(who)));
    const know = h('button', { class: 'btn grow', disabled: true }, icon('check', 's'), 'Bilaman'), again = h('button', { class: 'btn ghost grow', disabled: true }, icon('refresh', 's'), 'Takrorlayman');
    const turn = () => { flip.classList.toggle('on'); M.snd('tap'); know.disabled = again.disabled = false; };
    flip.onclick = turn; flip.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); } };
    const mark = (v) => { res[order[i]] = v; M.snd(v ? 'ok' : 'open'); i++; draw(); };
    know.onclick = () => mark(true); again.onclick = () => mark(false);
    fill(wrap, h('div', { class: 'row between' }, h('b', null, `${i + 1} / ${order.length}`), pass ? h('span', { class: 'badge go' }, 'Takrorlash') : h('span', { class: 'small muted' }, sec.title)),
      h('div', { class: 'dots' }, order.map((k, j) => h('i', { class: (res[k] === true ? 'k' : res[k] === false ? 'r' : '') + (j === i ? ' c' : '') }))),
      h('div', { class: 'flipwrap' }, flip), h('div', { class: 'cardnav' }, again, know));
  };
  const summary = async () => {
    const known = res.filter((x) => x === true).length, rep = res.map((x, k) => (x === false ? k : -1)).filter((k) => k >= 0);
    if (!sent && ctx.mode === 'student') {
      sent = true;
      const att = { id: M.uuid(), kind: 'cards', material: ctx.mat.id, section: sec.id, map: ctx.map.id, step: ctx.step, score: known, total: cards.length, secs: Math.round((Date.now() - t0) / 1000), answers: [] };
      const r = await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; });
      if (r && r.queued) M.toast('Internet yo‘q — natija saqlandi, keyin yuboriladi');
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
  let ans = new Array(sec.questions.length).fill(null); const t0 = Date.now();
  const wrap = protect(h('div'), null);
  root.append(wrap);
  const draw = () => {
    const list = sec.questions.map((q, i) => h('div', { class: 'qcard' }, h('div', { class: 'qn' }, h('b', null, i + 1), h('div', null, q.q)),
      answerControl(q, i, () => ans[i], (v) => { ans[i] = v; upd(); })));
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
      const r = await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; });
      if (r && r.queued) M.toast('Internet yo‘q — natija saqlandi, keyin yuboriladi');
    }
    const items = sec.questions.map((q, i) => h('div', { class: 'qcard ' + (res[i] ? 'ok' : 'no') }, h('div', { class: 'qn' }, h('b', null, i + 1), h('div', null, q.q)),
      h('div', { class: 'why' }, givenText(q, ans[i]) ? h('div', { style: res[i] ? 'color:var(--ok);font-weight:650' : 'color:var(--red);font-weight:650' }, (res[i] ? '✓ ' : '✗ ') + givenText(q, ans[i])) : h('div', { class: 'muted' }, '— javob berilmagan'),
        res[i] ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rightText(q)), q.src ? h('q', null, q.src) : null, h('small', { class: 'muted' }, q.ref))));
    fill(wrap, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 40 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, score, h('small', null, '/' + total))),
        h('h2', null, pct >= 90 ? 'Ajoyib!' : pct >= 70 ? 'Yaxshi natija' : pct >= 40 ? 'Yomon emas' : 'Yana bir urinib ko‘ring'),
        h('p', { class: 'muted' }, `${pct}% to‘g‘ri. Har bir savol ostida modda matni keltirilgan.`)),
      items,
      h('div', { class: 'donebar' }, h('button', { class: 'btn ghost grow big', onclick: () => { ans = ans.map(() => null); draw(); window.scrollTo(0, 0); } }, icon('refresh', 's'), 'Qayta urinish'),
        ctx.mode === 'student' ? h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${score}/${total}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim') : null));
    window.scrollTo(0, 0);
  };
  draw();
}

/* ------------------------------------------------------------ mock exam */
function renderMock(root, sec, ctx) {
  const key = `mock:${ctx.mat.id}:${sec.id}`;
  const pend = `mockpend:${ctx.mat.id}:${sec.id}`, lastKey = `mocklast:${ctx.mat.id}:${sec.id}`;
  const total = sec.questions.length, secsAll = (sec.minutes || 90) * 60;
  const pending = LS.json(pend, null);
  if (ctx.mode !== 'student') return previewMock(root, sec);
  if (pending) return submit(pending, true);
  const st = LS.json(key, null);
  rules(st);

  function rules(st0) {
    fill(root, h('div', { class: 'card' }, h('div', { class: 'row', style: 'gap:14px;align-items:flex-start' }, h('div', { class: 'sheet-step', style: 'margin:0' }, h('div', { class: 'kind' }, icon('clock'))),
        h('div', { class: 'grow' }, h('h2', { style: 'margin:0 0 4px' }, sec.title), h('div', { class: 'muted' }, `${total} topshiriq · ${sec.minutes} daqiqa`))),
      h('hr', { class: 'sep' }), h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))),
      h('div', { class: 'row' }, sec.parts.map((p) => h('span', { class: 'badge new' }, `${p.title}: ${p.from}–${p.to}`))),
      (() => { const last = LS.json(lastKey, null); return last && last.total ? h('div', { class: 'proof', style: 'margin:14px 0 0' }, icon('check'),
        h('div', null, `Oxirgi natijangiz: ${last.score}/${last.total} (${Math.round(last.score / last.total * 100)}%) · ${M.fmtDate(last.at)}. Qayta topshirsangiz, yangi natija ham saqlanadi.`)) : null; })(),
      h('div', { style: 'height:16px' }),
      st0 ? h('div', { class: 'stack' }, h('button', { class: 'btn big block', onclick: () => exam(st0) }, icon('play', 's'), `Davom etish (${M.mmss(secsAll - (Date.now() - st0.start) / 1000)} qoldi)`),
        h('button', { class: 'btn ghost block', onclick: async () => { if (await M.confirm('Boshlangan urinish o‘chirilib, yangi imtihon boshlansinmi?', 'Yangidan boshlash', true)) { LS.del(key); exam(null); } } }, 'Yangidan boshlash'))
        : h('button', { class: 'btn big block', id: 'mockStart', onclick: () => exam(null) }, icon('play', 's'), ctx.done ? 'Qayta topshirish' : 'Imtihonni boshlash')));
  }
  function exam(st0) {
    const s = st0 || { id: M.uuid(), start: Date.now(), answers: new Array(total).fill('') };
    LS.put(key, s);
    let part = 0;
    const save = () => LS.put(key, s);
    const timer = h('span', { class: 'mtimer' }, icon('clock', 's'), h('span'));
    const sendBtn = h('button', { class: 'btn sm', id: 'mockSend' }, 'Topshirish');
    const tabs = h('div', { class: 'ptab' });
    const grid = h('div', { class: 'qgrid', style: 'margin:10px 0 4px' });
    const mapSum = h('summary', null, 'Savollar xaritasi');
    const mapBox = h('details', { class: 'card qmap', style: 'padding:12px 14px', open: innerWidth > 700 }, mapSum, grid);
    const qbox = h('div');
    const bar = h('div', { class: 'mockbar' }, h('div', { class: 'row between nw' }, timer, sendBtn), h('div', { style: 'height:8px' }), tabs);
    qbox.style.position = 'relative';
    fill(root, bar, mapBox, protect(qbox, null));
    const answered = (a, b) => s.answers.slice(a - 1, b).filter((x) => String(x).trim()).length;
    const drawTabs = () => fill(tabs, sec.parts.map((p, k) => h('button', { class: k === part ? 'on' : '', onclick: () => { part = k; M.snd('tap'); drawPart(); window.scrollTo(0, 0); } }, p.title, h('small', null, `${answered(p.from, p.to)}/${p.to - p.from + 1} javob`))));
    const drawGrid = () => { const p = sec.parts[part]; mapSum.textContent = `Savollar xaritasi · ${answered(1, total)}/${total} javob`;
      fill(grid, sec.questions.slice(p.from - 1, p.to).map((q, j) => { const i = p.from - 1 + j; return h('button', { class: String(s.answers[i]).trim() ? 'a' : '', onclick: () => {
        const el = document.getElementById('mq' + (i + 1)); if (el) el.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' });
      } }, i + 1); })); };
    const drawPart = () => {
      const p = sec.parts[part];
      fill(qbox, sec.questions.slice(p.from - 1, p.to).map((q, j) => {
        const i = p.from - 1 + j;
        const body = q.o ? q.o.map((o, k) => h('button', { class: 'opt' + (s.answers[i] === 'ABCD'[k] ? ' on' : ''), 'data-k': 'ABCD'[k], onclick: (e) => {
            s.answers[i] = 'ABCD'[k]; save(); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.k === s.answers[i])); drawTabs(); drawGrid(); } },
            h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, o)))
          : h('input', { class: 'inp', placeholder: 'Javobni yozing', value: s.answers[i] || '', autocomplete: 'off', oninput: (e) => { s.answers[i] = e.target.value.slice(0, 200); save(); }, onchange: () => { drawTabs(); drawGrid(); } });
        return h('div', { class: 'qcard', id: 'mq' + (i + 1) }, h('div', { class: 'qn' }, h('b', null, i + 1), h('div', null, q.q)), body);
      }), h('div', { class: 'row', style: 'margin:8px 0 30px' }, part > 0 ? h('button', { class: 'btn ghost grow', onclick: () => { part--; drawPart(); window.scrollTo(0, 0); } }, icon('back', 's'), sec.parts[part - 1].title) : null,
        part < sec.parts.length - 1 ? h('button', { class: 'btn grow', onclick: () => { part++; drawPart(); window.scrollTo(0, 0); } }, sec.parts[part + 1].title, icon('next', 's')) : h('button', { class: 'btn gold grow', onclick: () => sendBtn.click() }, 'Topshirish')));
      qbox.append(watermark(ctx.who));
      drawTabs(); drawGrid();
    };
    let warned = false;
    const tick = () => {
      const left = secsAll - (Date.now() - s.start) / 1000;
      timer.lastChild.textContent = M.mmss(left);
      timer.classList.toggle('low', left < 300);
      if (left < 300 && !warned) { warned = true; M.snd('lock'); M.vib([60, 40, 60]); M.toast('5 daqiqa qoldi'); }
      if (left <= 0) { clearInterval(iv); M.toast('Vaqt tugadi — ish topshirildi'); finish(true); }
    };
    const iv = setInterval(tick, 1000); stops.push(() => clearInterval(iv)); tick();
    const finish = (auto) => { clearInterval(iv); const p = { id: s.id, answers: s.answers.map((x) => String(x || '').trim()), secs: Math.min(secsAll, Math.round((Date.now() - s.start) / 1000)) }; LS.put(pend, p); LS.del(key); submit(p, false, auto); };
    sendBtn.onclick = async () => {
      const blank = s.answers.filter((x) => !String(x).trim()).length;
      if (!(await M.confirm(blank ? `${blank} ta topshiriq javobsiz. Ish topshirilsinmi?` : 'Barcha javoblar belgilandi. Ish topshirilsinmi?', 'Topshirish'))) return;
      finish(false);
    };
    drawPart();
  }
  async function submit(p, resumed) {
    fill(root, h('div', { class: 'card center', style: 'padding:40px' }, h('span', { class: 'spin dark' }), h('p', { class: 'muted', style: 'margin-top:12px' }, 'Natija hisoblanmoqda…')));
    try {
      const r = await rpc('s_mock_submit', { p_token: tok(), p_id: p.id, p_material: ctx.mat.id, p_section: sec.id, p_answers: p.answers, p_secs: p.secs, p_map: ctx.map.id, p_step: ctx.step });
      LS.del(pend); if (r && r.total) LS.put(lastKey, { score: r.score, total: r.total, at: new Date().toISOString() }); result(r);
    } catch (e) {
      if (e.net) {
        fill(root, h('div', { class: 'card center', style: 'padding:30px 18px' }, icon('info', 'l'), h('h2', null, 'Ish saqlandi'), h('p', { class: 'muted' }, 'Internet yo‘q. Javoblaringiz telefonda saqlandi — internet qaytgach, shu sahifani oching yoki «Qayta yuborish»ni bosing.'),
          h('button', { class: 'btn', onclick: () => submit(p, true) }, icon('refresh', 's'), 'Qayta yuborish')));
        return;
      }
      LS.del(pend); M.toast(M.msgOf(e), 'bad'); rules(null);
    }
    void resumed;
  }
  function result(r) {
    const pct = Math.round(r.score / r.total * 100);
    M.snd(pct >= 60 ? 'cert' : 'done'); if (pct >= 60) M.confetti();
    let onlyWrong = false;
    const rev = h('div');
    const drawRev = () => fill(rev, r.review.filter((x) => !onlyWrong || !x.ok).map((x) => {
      const q = sec.questions[x.n - 1];
      const gv = q.o && x.given ? `${x.given}) ${q.o['ABCD'.indexOf(x.given)] || ''}` : x.given;
      const rt = q.o ? `${x.right}) ${q.o['ABCD'.indexOf(x.right)] || ''}` : x.right;
      return h('div', { class: 'qcard ' + (x.ok ? 'ok' : 'no') }, h('div', { class: 'qn' }, h('b', null, x.n), h('div', null, q.q)),
        h('div', { class: 'why' }, gv ? h('div', { style: `font-weight:650;color:var(${x.ok ? '--ok' : '--red'})` }, (x.ok ? '✓ ' : '✗ ') + gv) : h('div', { class: 'muted' }, '— javob berilmagan'),
          x.ok ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rt), x.src ? h('q', null, x.src) : null, h('small', { class: 'muted' }, x.ref)));
    }));
    const tog = h('label', { class: 'switch' }, h('input', { type: 'checkbox', onchange: (e) => { onlyWrong = e.target.checked; drawRev(); } }), h('span', null, 'Faqat xatolarni ko‘rsatish'));
    fill(root, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 45 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, r.score, h('small', null, '/' + r.total))),
        h('h2', null, sec.title + ' natijasi'), h('p', { class: 'muted' }, `${pct}% · ${M.mmss(r.secs || 0)} vaqt sarflandi`)),
      h('div', { class: 'card' }, h('h3', null, 'Qismlar bo‘yicha'), h('table', { class: 'tbl' }, h('tbody', null,
        r.parts.map((p) => h('tr', null, h('td', null, p.title), h('td', { class: 'num' }, h('b', null, `${p.score}/${p.total}`)))),
        Object.keys(r.areas).sort().map((a) => h('tr', null, h('td', { class: 'muted' }, M.AREA[a] || a), h('td', { class: 'num' }, `${r.areas[a].score}/${r.areas[a].total}`)))))),
      h('div', { class: 'row between', style: 'margin:18px 2px 6px' }, h('h3', { style: 'margin:0' }, 'Javoblar tahlili'), tog), rev,
      h('div', { class: 'donebar' }, h('button', { class: 'btn ghost grow big', onclick: async () => { if (await M.confirm('Yangi urinish boshlansinmi? Bu natija profilingizda saqlanib qoladi.', 'Qayta topshirish')) rules(null); } }, icon('refresh', 's'), 'Qayta topshirish'),
        h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${r.score}/${r.total}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim')));
    drawRev(); window.scrollTo(0, 0);
  }
}
function previewMock(root, sec) {
  root.append(h('div', { class: 'card' }, h('h2', null, sec.title), h('p', { class: 'muted' }, `${sec.questions.length} topshiriq · ${sec.minutes} daqiqa. Ko‘rib chiqish rejimi: to‘g‘ri javoblar belgilangan.`),
    h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r))))),
    ...sec.questions.map((q, i) => h('div', { class: 'qcard' }, h('div', { class: 'qn' }, h('b', null, i + 1), h('div', null, q.q, h('div', { class: 'tiny muted' }, M.AREA[q.area]))),
      q.o ? q.o.map((o, k) => h('div', { class: 'opt' + ('ABCD'[k] === q.answer ? ' right' : '') }, h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, o)))
        : h('div', { class: 'why' }, h('div', { class: 'ra' }, 'Qabul qilinadi: ', (q.accept || []).join('; '))),
      h('div', { class: 'why' }, q.src ? h('q', null, q.src) : null, h('small', { class: 'muted' }, q.ref)))));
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
  const step = +stepStr;
  const d = await M.loadHome();
  const m = d.maps.find((x) => x.id === mapId);
  if (!m || !m.steps[step]) { location.hash = '#/s'; return; }
  const next = M.nextStep(m), done = m.done.includes(step);
  if (step > next) { M.toast('Avval oldingi qadamni bajaring', 'bad'); location.hash = '#/s/map/' + mapId; return; }
  const s = m.steps[step];
  const main = M.page({ title: s.t, sub: `${step + 1}/${m.steps.length} · ${m.title}`, back: '#/s/map/' + mapId, cls: 'player' });
  M.loading(main);
  const mat = await material(s.m);
  const sec = mat.content.sections.find((x) => x.id === s.x);
  if (!sec) { fill(main, h('div', { class: 'card empty' }, h('h3', null, 'Bo‘lim topilmadi'))); return; }
  if (!done) rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: false, p_info: null }).catch(() => {});
  fill(main);
  const top = document.querySelector('.top'); if (top && (sec.kind === 'lesson' || sec.kind === 'cards' || sec.kind === 'exercise')) top.insertBefore(fontTools(main), top.lastChild);
  if (mat.status === 'draft') main.append(h('div', { class: 'proof' }, icon('info'), h('div', null, sec.kind === 'lesson' ? 'Qonun matni o‘zgarishsiz. Material ustoz tekshiruvida.' : 'Bu savollar ustoz tekshiruvida.')));
  const ctx = { mode: 'student', map: m, step, mat, who: mat.who, done,
    finish: async (btn, info) => {
      M.busy(btn, true, '');
      try {
        const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: true, p_info: info });
        S.home = null; LS.del(`open:${m.id}:${step}`); M.celebrate(r.gain, r.finished);
        setTimeout(() => { location.hash = r.finished ? `#/s/sert/${m.id}` : `#/s/map/${m.id}`; }, r.gain ? 1300 : 200);
      } catch (e) {
        M.busy(btn, false, 'Bajardim');
        if (e.code === 'need_proof') { M.snd('no'); M.toast(sec.kind === 'lesson' ? 'Dars kamida 1 daqiqa ochiq turishi kerak.' : 'Natija hali saqlanmadi. Internetni tekshirib, qayta urinib ko‘ring.', 'bad'); }
        else M.toast(M.msgOf(e), 'bad');
      }
    } };
  renderSection(main, sec, ctx);
}

M.on(/^s\/o\/([0-9a-f-]{36})\/(\d+)$/, viewStep, 'student');
M.protect = protect; M.fontTools = fontTools;
})();
