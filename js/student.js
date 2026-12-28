/* DEMO-LAW · student app: home, journey maps, ranking, profile, certificate, paper results */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const tok = () => M.sTok();
const firstName = (n) => { const p = String(n || '').trim().split(/\s+/); return p.length > 1 && /(ov|ev|ova|eva|iy|yeva|yev)$/i.test(p[0]) ? p[1] : p[0]; };
M.firstName = firstName;

async function loadHome(force) {
  if (!force && S.home && Date.now() - S.home._at < 15000) return S.home;
  const d = await rpc('s_home', { p_token: tok() }); d._at = Date.now(); S.home = d;
  const seenGifts = LS.json('gifts:' + d.me.id, null);
  if (seenGifts && d.gifts.length > seenGifts.length) {
    const g = M.GIFTS.find(([s]) => s === d.gifts[d.gifts.length - 1]);
    setTimeout(() => { M.snd('streak'); M.vib([30, 50, 30]); M.toast(`🔥 ${g[0]} kun ketma-ket! Sovg‘a: +${g[1]} km va yangi avatar`, 'ok'); M.confetti(); }, 500);
  }
  LS.put('gifts:' + d.me.id, d.gifts);
  return d;
}
M.loadHome = loadHome;

/* "Xatolarim": wrong answers from checked exercises and finished mocks, one list per student on this device (cleared at sign-out).
   An item waits ("due") until the student answers that question right: in the list's own practice or in a later attempt. */
/* spaced: a right answer brings the question back in 3 days, then in 7; right on three different days = fixed; wrong = from the start */
const GAPS = [3, 7], dayAt = (plus) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (plus || 0)); return d.getTime(); };
const isDue = (x) => x.due && !(x.next > Date.now());
M.xato = {
  key: () => 'xato:' + ((M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id || ''),
  all() { return LS.json(M.xato.key(), []); },
  put(l) { LS.put(M.xato.key(), l.slice(-400)); },
  stats() { const l = M.xato.all(), w = l.filter((x) => x.due), due = w.filter(isDue); return { all: l.length, due: due.length, later: w.length - due.length, rep: due.filter((x) => x.n > 1).length }; },
  note(it, right) {
    const l = M.xato.all(), i = l.findIndex((x) => x.k === it.k);
    if (i >= 0 && it.att && l[i].att === it.att) return;          // the same attempt seen again (a mock result opened twice)
    if (right) {
      const x = l[i]; if (!x || !x.due || x.okDay === dayAt()) return x;      // one right answer a day counts
      x.box = (x.box || 0) + 1; x.okDay = dayAt(); x.att = it.att;
      if (x.box > GAPS.length) { x.due = false; x.fixedAt = Date.now(); delete x.next; } else x.next = dayAt(GAPS[x.box - 1]);
      M.xato.put(l); return x;
    }
    if (!String(it.given || '').trim()) return;                     // left empty: not a mistake to work on (a mock handed in early)
    const o = i >= 0 ? l.splice(i, 1)[0] : { n: 0 };
    l.push(Object.assign(o, it, { n: (o.n || 0) + 1, due: true, at: Date.now(), box: 0, next: 0, okDay: 0 }));
    M.xato.put(l);
  },
};
const stateOf = (m) => (m.done.length >= m.steps.length ? 'done' : m.done.length ? 'go' : 'new');
const BADGE = { new: ['new', 'Yangi'], go: ['go', 'Jarayonda'], done: ['done', 'Tugallangan'] };
const isAt = (d, m, i) => { const s = m.steps[i], o = s.k === 'mock' ? M.examHome(d.maps, s.m, s.x) : null; return !!o && o.m.id === m.id && o.i === i; };      // the exam that is going on (or waits) belongs to this step: the same mock may stand in two tasks
const runAt = (d, m) => m.steps.findIndex((s, i) => s.k === 'mock' && M.examRuns(s.m, s.x) && isAt(d, m, i));      // the step whose exam is going on right now, -1: none
const runSay = (s) => `Imtihon davom etmoqda, soat ${M.fmtTime(M.examRuns(s.m, s.x))} gacha`;
const nextStep = (m) => { for (let i = 0; i < m.steps.length; i++) if (!m.done.includes(i)) return i; return m.steps.length; };

/* ------------------------------------------------------------ the student's own numbers (home and Tahlil)
   Built only from what the server sends about this student: maps and steps (s_home), checked results, km log and
   visit days (s_profile), released paper tests (s_results). A number shows only when there is data behind it. */
const pctOf = (a) => (a && a.total ? Math.round(a.score / a.total * 100) : 0);
const avgOf = (xs) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : null);
const dkey = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const asDate = (d) => (typeof d === 'string' && d.length === 10 ? new Date(d + 'T12:00:00') : new Date(d));
const dm = (d) => { const x = asDate(d); return `${String(x.getDate()).padStart(2, '0')}.${String(x.getMonth() + 1).padStart(2, '0')}`; };
const monday = (back) => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7) - 7 * (back || 0)); return t; };
const inWeek = (d, back) => { const m = monday(back), e = new Date(m); e.setDate(m.getDate() + 7); const x = asDate(d); return x >= m && x < e; };
const trendTxt = (v, u) => (v > 0 ? `▲ +${v}${u}` : v < 0 ? `▼ ${v}${u}` : `= 0${u}`);
const AREA_C = { 1: 'ac1', 2: 'ac2', 3: 'ac3', 0: 'ac0' };
const AREA_I = { 1: 'book', 2: 'scale', 3: 'layers', 0: 'clock' };
const AREA_T = { 1: 'Nazariya', 2: 'Konstitutsiyaviy huquq', 3: 'Huquq sohalari', 0: 'Mock imtihon' };
/* checked exercises of one area, oldest first (term cards are a self-check, so they are not counted) */
const exOf = (p, a) => ((p && p.attempts) || []).filter((x) => x.kind === 'exercise' && x.area === a).reverse();
/* newest k results against the k before them (k up to 5), once there are at least 4 */
const exTrend = (ex) => { const k = Math.min(5, Math.floor(ex.length / 2)); return k < 2 ? null : { v: avgOf(ex.slice(-k).map(pctOf)) - avgOf(ex.slice(-2 * k, -k).map(pctOf)), k }; };
/* every mock exam, oldest first: online mocks and released paper tests (45 points each) */
const mocksOf = (p) => ((p && p.attempts) || []).filter((a) => a.kind === 'mock').map((a) => ({ at: a.at, score: a.score, total: a.total, src: 'onlayn' }))
  .concat(((p && p.paper) || []).map((x) => ({ at: x.date, score: x.total, total: 45, src: 'qog‘oz' }))).sort((a, b) => asDate(a.at) - asDate(b.at));
const meId = () => (M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id || '';
const bar = (pc) => h('span', { class: 'skb' }, h('i', { class: pc >= 80 ? 'g' : pc >= 50 ? 'y' : 'r', style: `width:${Math.max(3, Math.min(100, pc))}%` }));
const ringSvg = (pc) => M.svgEl(`<svg class="shr" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18.5" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/>${pc > 0
  ? `<circle cx="22" cy="22" r="18.5" fill="none" stroke="#E9B949" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(Math.min(100, pc) / 100 * 116.24).toFixed(2)} 200" transform="rotate(-90 22 22)"/>` : ''}</svg>`);
const countUp = (el, key, to) => {
  const from = +(LS.get(key) || 0); LS.set(key, String(to));
  if (!(to > from) || M.reduced()) return;
  const t0 = performance.now(), f = (n) => { const q = Math.min(1, (n - t0) / 1100); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - q, 3))); if (q < 1 && el.isConnected) requestAnimationFrame(f); };
  el.textContent = from; requestAnimationFrame(f);
};

/* ------------------------------------------------------------ home: the dashboard */
function heroCard(d) {
  const me = d.me, guest = me.kind === 'guest', lv = M.level(me.xp), nx = M.LEVELS[lv.i + 1];
  const all = d.maps.reduce((s, m) => s + m.steps.length, 0), dn = d.maps.reduce((s, m) => s + m.done.length, 0), pc = all ? Math.round(dn / all * 100) : 0;
  const hr = new Date().getHours(), hi = hr < 11 ? 'Xayrli tong' : hr < 17 ? 'Salom' : 'Xayrli kech';
  const lvPct = lv.to ? Math.round((me.xp - lv.from) / (lv.to - lv.from) * 100) : 100;
  const daysLeft = guest && me.until ? Math.max(0, Math.ceil((new Date(me.until) - Date.now()) / 864e5)) : null;
  const cta = guest ? 'Hamma uchun ochilgan topshiriqlar. Guruhga qo‘shilish uchun ustozga yozing.'
    : me.gap ? ['🎯 Keyingi o‘ringacha ', h('span', { style: 'white-space:nowrap' }, `yana ${me.gap} km`)] : !me.xp ? '⚡ Birinchi km ni hozir bosib o‘ting' : me.of > 1 ? '🏆 Birinchi o‘rindasiz — shunday davom eting!' : '🏆 Guruh reytingida birinchisiz';
  const xpB = h('b', { class: 'num' }, me.xp);
  const el = h('section', { class: 'sthero' },
    h('div', { class: 'sh-top' },
      h('a', { class: 'sh-av', href: '#/s/profil', 'aria-label': 'Profil' }, M.ava(me.avatar, me.xp)),
      h('div', { class: 'sh-hi' }, h('small', null, hi + ','), h('h1', null, firstName(me.name)),
        h('div', { class: 'sh-meta' }, guest ? [h('span', null, 'Mehmon'), h('span', null, `${daysLeft} kun qoldi`)] : [h('span', null, 'ID ' + me.id), h('span', null, me.group || 'Guruhsiz')],
          h('span', { class: 'sh-fire' + (me.streak.cur ? ' on' : ''), title: `${me.streak.cur} kun ketma-ket` }, icon('flame', 's'), `${me.streak.cur} kun`))),
      h('div', { class: 'sh-ring', title: 'Umumiy progress' }, ringSvg(pc), h('div', null, h('b', null, pc + '%'), h('small', null, 'bajarildi')))),
    h('div', { class: 'sh-stats' },
      guest ? h('div', null, h('b', null, daysLeft), h('span', null, 'kun qoldi'))
        : h('a', { href: '#/s/reyting' }, h('b', null, me.rank || 1, h('i', null, '-o‘rin')), h('span', null, `${me.of || 1} kishi ichida`)),
      h('div', null, xpB, h('span', null, 'jami km')),
      h('div', null, h('b', null, dn, h('i', null, '/' + all)), h('span', null, 'qadam'))),
    h('div', { class: 'sh-lv' }, h('div', { class: 'sh-lvr' }, h('span', { class: 'sh-lvb', style: `--lc:${lv.color}` }, lv.name),
      h('small', null, nx ? `«${nx[1]}» darajasigacha ${nx[0] - me.xp} km` : 'Eng yuqori daraja!')),
      h('div', { class: 'prog gold' }, h('i', { style: `width:${lvPct}%` }))),
    h('p', { class: 'sh-cta' }, cta));
  setTimeout(() => countUp(xpB, 'xpseen:' + me.id, me.xp), 120);
  return el;
}
/* are the full answers of the last hand-in still on this phone, and the step they belong to (none while its questions are paused: the page would be closed) */
const answersKept = (mt, x) => !!LS.get(M.exKey('korib', mt, x));
const lastAt = (d, mt, x) => { const l = LS.json(M.exKey('mocklast', mt, x), null) || {}, is = (m, i) => { const s = m.steps[i]; return !!s && s.k === 'mock' && s.m === mt && s.x === x; }, m = d.maps.find((y) => y.id === l.map && is(y, l.step)); return m && !m.paused ? `#/s/o/${m.id}/${l.step}` : null; };
/* the map to continue: the one whose exam is running, else the unfinished one with the newest checked result, else one already started, else the first;
   for somebody who has not begun anything the first one that does not open with a 90-minute mock */
function nextCard(d, p) {
  const open = d.maps.filter((m) => m.done.length < m.steps.length), atts = (p && p.attempts) || [], last = atts[0], run = d.maps.find((m) => runAt(d, m) >= 0);
  /* the last result; of a mock it leads to its page, while the answers are still on this phone */
  const lm = last && last.kind === 'mock' && answersKept(last.material, last.section) && !M.examHome(d.maps, last.material, last.section) ? lastAt(d, last.material, last.section) : null;
  const lastLine = last ? h(lm ? 'a' : 'p', { class: 'dn-last', href: lm, style: lm ? 'min-height:44px' : null }, icon('check', 's'), h('span', null, 'Oxirgi: ', h('b', null, last.title || last.mtitle || 'Mashq'), ` · ${last.score}/${last.total} · ${M.ago(last.at)}`)) : null;
  if (!open.length && !run) return h('section', { class: 'card dnext' }, h('div', { class: 'dn-h' }, h('span', { class: 'dn-k' }, 'Keyingi qadam')),
    h('p', { class: 'dn-all' }, '🏆 Barcha topshiriqlarni tugatdingiz! Yangilarini ustoz beradi.'), lastLine);
  let m = null, bt = 0;
  for (const x of open) {
    const keys = new Set(x.steps.map((s) => s.m + ':' + s.x));
    for (const a of atts) if (keys.has(a.material + ':' + a.section)) { const t = Date.parse(a.at); if (t > bt) { bt = t; m = x; } }
  }
  m = run || m || open.find((x) => x.done.length) || (!atts.length && !d.maps.some((x) => x.done.length) && open.find((x) => x.steps[0].k !== 'mock')) || open[0];
  const i = run ? runAt(d, run) : nextStep(m), s = m.steps[i], [ic, kl] = M.KIND[s.k] || ['book', 'Dars'];
  return h('section', { class: 'card dnext' },
    h('div', { class: 'dn-h' }, h('span', { class: 'dn-k' }, 'Keyingi qadam'), h('span', { class: 'dn-sec' }, AREA_T[m.area])),
    h('a', { class: 'dn-main', href: run || (M.isMock(m) && M.hasHub(d)) ? `#/s/o/${m.id}/${i}` : `#/s/map/${m.id}?q=${i}`, onclick: () => M.snd('open') },
      h('span', { class: 'dn-cov bn-' + (m.banner || 'emerald') }, icon(ic)),
      h('span', { class: 'dn-tx' }, h('b', null, m.title), h('small', run ? { style: 'white-space:normal' } : null, run ? runSay(s) : `${i + 1}-qadam / ${m.steps.length} · ${s.t}`),
        h('span', { class: 'dn-meta' }, String(s.t).toLowerCase().startsWith(kl.toLowerCase()) ? null : h('em', null, kl), h('em', { class: 'xp' }, `+${m.xp} km`), h('em', null, `${m.done.length}/${m.steps.length} bajarildi`))),
      h('span', { class: 'dn-go' }, h('span', null, s.k === 'mock' && M.examWaits(s.m, s.x) && isAt(d, m, i) ? 'Yuborish' : run || m.done.length ? 'Davom etish' : 'Boshlash'), icon('next', 's'))),
    lastLine);
}
function xatoCard() {
  const st = M.xato.stats();
  return h('a', { class: 'card dxato', href: '#/s/xatolar', onclick: () => M.snd('open') },
    h('span', { class: 'dx-ic' }, icon('xbook')),
    h('span', { class: 'dx-t' }, h('b', null, 'Xatolarim'), h('small', null, !st.all ? 'Mashq va mock imtihondagi xatolaringiz bir joyda: savol, javobingiz va to‘g‘ri javob.'
      : st.due ? `${st.due} ta xato takrorlashni kutmoqda${st.rep ? ` · ${st.rep} tasi qayta xato qilingan` : ''}` : st.later ? `Bugungi takrorlash tugadi. ${st.later} ta savol keyinroq qaytadi.` : 'Hamma xatolar tuzatilgan. Barakalla!')),
    h('span', { class: 'dx-go' }, h('span', null, st.due ? 'Ishlash' : 'Ochish'), icon('next', 's')));
}
/* this week (Monday to Sunday) next to last week: days on the platform, checked results, finished steps, km */
function weekCard(d, p) {
  const days = new Set((p.days || []).map((x) => String(x).slice(0, 10))), mon = monday(0), today = dkey(new Date());
  const giftAt = new Set((p.gifts || []).map((g) => g.at)), steps = (p.xplog || []).filter((e) => !giftAt.has(e.at));
  const cnt = (b) => ({ days: [...days].filter((x) => inWeek(x, b)).length, ex: (p.attempts || []).filter((a) => a.kind !== 'cards' && inWeek(a.at, b)).length,
    st: steps.filter((e) => inWeek(e.at, b)).length, xp: (p.xplog || []).filter((e) => inWeek(e.at, b)).reduce((s, e) => s + e.xp, 0) });
  const c = cnt(0), l = cnt(1), had = [...days].some((x) => asDate(x) < mon) || (p.attempts || []).some((a) => asDate(a.at) < mon);
  const cmp = (x, y) => (had ? h('small', { class: x > y ? 'up' : x < y ? 'dn' : '' }, `o‘tgan hafta: ${y}`) : null);
  const cells = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((w, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dkey(x), on = days.has(k);
    return h('span', { class: 'dw-d' + (on ? ' on' : '') + (k === today ? ' td' : '') + (k > today ? ' fu' : '') }, h('i', null, on ? icon('check', 's') : null), h('small', null, w)); });
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const nx = M.GIFTS.find((g) => d.me.streak.best < g[0]);
  return h('section', { class: 'card dweek' },
    h('div', { class: 'dw-h' }, h('h2', null, 'Bu hafta'), h('small', null, `${dm(mon)} – ${dm(sun)}`)),
    h('div', { class: 'dw-days', role: 'img', 'aria-label': `Bu hafta ${c.days} kun platformaga kirdingiz` }, cells),
    h('div', { class: 'dw-n' },
      h('div', null, h('b', null, c.days, h('i', null, '/7')), h('span', null, 'kun faol'), cmp(c.days, l.days)),
      h('div', null, h('b', null, c.ex), h('span', null, 'mashq tekshirildi'), cmp(c.ex, l.ex)),
      h('div', null, h('b', null, c.st), h('span', null, 'qadam bajarildi'), cmp(c.st, l.st)),
      h('div', null, h('b', null, c.xp), h('span', null, 'km bosib o‘tildi'), cmp(c.xp, l.xp))),
    nx && d.me.kind !== 'guest' ? h('p', { class: 'dw-g' }, '🎁 Keyingi sovg‘a: ', h('b', null, `${nx[0]} kun ketma-ket`), ` — yana ${Math.max(1, nx[0] - d.me.streak.cur)} kun. +${nx[1]} km va yangi avatar.`) : null);
}
function areaTile(a, p) {
  let s = null;
  if (a === 0) {
    const ms = mocksOf(p);
    if (ms.length) { const l = ms[ms.length - 1], pv = ms[ms.length - 2]; s = { big: l.score, of: '/' + l.total, sub: `oxirgi mock · ${l.src}`, pc: pctOf(l), tr: pv ? { v: l.score - pv.score, u: ' ball', w: 'oldingisidan' } : null }; }
  } else {
    const ex = exOf(p, a);
    if (ex.length) { const pc = avgOf(ex.slice(-10).map(pctOf)), t = exTrend(ex); s = { big: pc, of: '%', sub: `${ex.length} ta mashq o‘rtachasi`, pc, tr: t ? { v: t.v, u: '%', w: `oldingi ${t.k} tadan` } : null }; }
  }
  return h('a', { class: 'dtile ' + AREA_C[a] + (s ? '' : ' none'), href: '#/s/tahlil?a=' + a, onclick: () => M.snd('tap') },
    h('span', { class: 'di' }, icon(AREA_I[a])), h('b', { class: 'dt-n' }, AREA_T[a]),
    s ? [h('strong', null, s.big, h('small', null, s.of)), h('span', { class: 'ds' }, s.sub), h('span', { class: 'dbar' }, h('i', { style: `width:${Math.max(4, Math.min(100, s.pc))}%` })),
      s.tr ? h('span', { class: 'dtr ' + (s.tr.v > 0 ? 'up' : s.tr.v < 0 ? 'dn' : '') }, trendTxt(s.tr.v, s.tr.u), ' ', h('small', null, s.tr.w)) : null]
      : [h('strong', { class: 'na' }, '—'), h('span', { class: 'ds' }, 'Hali natija yo‘q')]);
}
const tilesCard = (p) => h('section', { class: 'dsk' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Yo‘nalishlarim'), h('a', { href: '#/s/tahlil' }, 'Batafsil tahlil', icon('next', 's'))),
  h('div', { class: 'dsk-g' }, [1, 2, 3, 0].map((a) => areaTile(a, p))));

/* one line: the laws, with the next exam's date while there is one */
const lawLine = () => { const e = M.examNext(); return h('a', { class: 'card row nw dpaper', href: '#/qonunlar', onclick: () => M.snd('open') }, icon('scale'), h('div', { class: 'grow' }, h('b', null, 'Imtihon uchun qonunlar'), h('div', { class: 'small muted' }, e ? `Keyingi imtihon: ${e.test}. ${e.say}.` : '40 ta hujjat, lex.uz havolalari va o‘zgargan moddalar')), icon('next')); };
/* an exam that has not arrived: said on top, also when its map is gone. A running one only when no map leads to it any more */
function unsentCard(d) {
  const at = (w) => d.maps.find((m) => m.steps.some((s) => s.m === w.mt && s.x === w.x)), l = M.exams().filter((w) => w.kind !== 'run' || !at(w)); if (!l.length) return null;
  return h('section', { class: 'card warnc', id: 'unsent' }, h('h2', null, 'Yuborilmagan imtihon'), l.map((w) => h('div', { class: 'payrow' }, h('span', null, h('b', null, w.p.t || (at(w) || {}).title || 'Mock imtihon'), h('small', null, w.kind === 'lost' ? 'U siznikimi?' : `${w.of} tadan ${w.n} ta javob, shu telefonda saqlangan`)), h('a', { class: 'btn', href: w.href }, w.kind === 'done' ? 'Yuborish' : 'Ochish'))));
}
async function viewHome() {
  const main = M.page({ title: S.info.brand || 'DEMO-LAW', sub: 'Huquqshunoslik', tabs: 'student' });
  M.loading(main);
  const [d, p] = await Promise.all([loadHome(true), rpc('s_profile', { p_token: tok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }), M.mockFeed()]);
  /* the tasks come right after the next step. A full set of mocks gets one block with a bubble per mock; topic drills get one line each */
  const hub = M.hasHub(d), cards = d.maps.filter((m) => !(hub && M.isMock(m)) && !M.isDrill(m)), drl = M.drillHome(d, p);
  const tasks = [1, 2, 3, 0].map((a) => { const ms = cards.filter((m) => m.area === a); return ms.length ? [h('div', { class: 'sec-h' }, h('h2', null, M.AREA[a]), h('span', null, `${ms.filter((m) => stateOf(m) === 'done').length}/${ms.length} tugallangan`)), h('div', { class: 'maps', style: 'margin-bottom:14px' }, ms.map((m) => mapCard(d, m)))] : null; });
  fill(main, heroCard(d), unsentCard(d),
    d.maps.length ? nextCard(d, p) : h('div', { class: 'card empty' }, icon('map'), h('h3', null, 'Hali topshiriq yo‘q'), h('p', null, 'Ustoz topshiriq berganda shu yerda paydo bo‘ladi.')),
    hub ? M.mockHome(d, p) : null, cards.length ? h('h2', { class: 'allh' }, hub || drl ? 'Darslar va topshiriqlar' : 'Barcha topshiriqlar') : null, tasks, drl,
    d.maps.length ? xatoCard() : null, p ? weekCard(d, p) : null, p && d.maps.length ? tilesCard(p) : null,
    lawLine(),
    d.paper ? h('a', { class: 'card row nw dpaper', href: '#/s/qogoz' }, icon('doc'), h('div', { class: 'grow' }, h('b', null, 'Qog‘oz test natijalari'), h('div', { class: 'small muted' }, `${d.paper} ta natija e’lon qilingan`)), icon('next')) : null);
}
function mapCard(d, m) {
  const run = runAt(d, m), st = run >= 0 ? 'go' : stateOf(m), [bc, bl] = BADGE[st], pct = Math.round(m.done.length / m.steps.length * 100);
  const href = run >= 0 ? `#/s/o/${m.id}/${run}` : st === 'done' ? `#/s/sert/${m.id}` : `#/s/map/${m.id}`;
  return h('a', { class: 'mapcard', href, onclick: () => M.snd('open') },
    h('div', { class: 'ban bn-' + (m.banner || 'emerald') }, h('span', { class: 'area' }, M.AREA_S[m.area]), h('span', { class: 'badge ' + bc }, bl),
      M.svgEl(`<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${M.ICONS[m.area ? 'scale' : 'clock']}</svg>`)),
    h('div', { class: 'bd' }, h('h3', null, m.title), m.note ? h('p', null, m.note) : null,
      m.paused ? h('span', { class: 'draftnote' }, icon('clock', 's'), 'Savollar yangilanmoqda') : m.draft ? h('span', { class: 'draftnote' }, icon('info', 's'), M.draftSay('Ustoz tekshiruvida')) : null,
      h('div', { class: 'prog' + (st === 'done' ? ' gold' : '') }, h('i', { style: `width:${pct}%` })),
      h('div', { class: 'foot' }, h('small', null, `${m.done.length}/${m.steps.length} qadam · har qadam ${m.xp} km`),
        h('span', { class: 'btn sm' + (st === 'done' ? ' gold' : '') }, st === 'new' ? 'Boshlash' : st === 'go' ? 'Davom etish' : 'Sertifikat'))));
}

/* ------------------------------------------------------------ journey map */
const PROOF = {
  lesson: 'Darsni oching va kamida 1 daqiqa o‘qing — shundan keyin «Bajardim» ishlaydi.',
  cards: 'Kartochkalarni oxirigacha ko‘rib, o‘zingizni tekshiring.',
  exercise: 'Mashqni bajaring va «Tekshirish»ni bosing.',
  mock: 'Mock imtihonni oxirigacha topshiring.',
};
async function viewMap(id) {
  const from = location.hash, d = await loadHome(); if (location.hash !== from) return;      // gone on meanwhile: this page does not cover the next one
  const m = d.maps.find((x) => x.id === id);
  if (!m) { M.toast(M.MSG.not_found, 'bad'); location.hash = '#/s'; return; }
  const main = M.page({ title: m.title, sub: M.AREA_S[m.area], back: '#/s', tabs: 'student' });
  const n = m.steps.length, cur = nextStep(m), finished = cur >= n, run = runAt(d, m);
  main.append(...[h('div', { class: 'jhead bn-' + (m.banner || 'emerald') },
    h('span', { class: 'badge', style: 'background:rgba(255,255,255,.92);color:#10261E' }, BADGE[run >= 0 ? 'go' : stateOf(m)][1]),
    h('h1', null, m.title), m.note ? h('p', null, m.note) : null,
    h('div', { class: 'prog' }, h('i', { style: `width:${Math.round(m.done.length / n * 100)}%` })),
    h('div', { class: 'row between', style: 'margin-top:8px' }, h('small', null, `${m.done.length}/${n} qadam`), h('small', null, `har qadam ${m.xp} km`))),
    run >= 0 ? h('section', { class: 'card', id: 'mapRun' }, h('p', { style: 'margin:0 0 12px;font-weight:650' }, runSay(m.steps[run])), h('a', { class: 'btn big block', href: `#/s/o/${m.id}/${run}`, onclick: () => M.snd('open') }, icon('play', 's'), 'Davom etish')) : null,
    m.draft ? h('div', { class: 'proof' }, icon('info'), h('div', null, M.draftSay('Bu materialdagi tushuntirish va savollar ustoz tekshiruvida. Qonun matnlari o‘zgarishsiz keltirilgan.'))) : null].filter(Boolean));

  /* winding path */
  const pts = []; const GAP = 172, TOP = 80;
  for (let i = 0; i <= n; i++) pts.push([50 + Math.sin(i * 1.15) * 26, TOP + i * GAP]);
  const H = TOP + n * GAP + 90;
  const wrap = h('div', { class: 'jmap', style: `height:${H}px` });
  const W = 100; // percent space for x
  const toX = (x) => x; // percent
  let dDone = '', dRest = '';
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], my = (y1 + y2) / 2;
    const seg = `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2} `;
    if (i < m.done.length && m.done.includes(i)) dDone += seg; else dRest += seg;
  }
  const svg = M.svgEl(`<svg class="path" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${dRest}" fill="none" stroke="var(--line2)" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 16" vector-effect="non-scaling-stroke"/>
    <path d="${dDone}" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
  wrap.append(svg);
  m.steps.forEach((s, i) => {
    const done = m.done.includes(i), isCur = i === cur, lock = !done && !isCur;
    const [ic] = M.KIND[s.k] || ['book'];
    const btn = h('button', { 'aria-label': `${i + 1}-qadam: ${s.t}${done ? ' (bajarilgan)' : lock ? ' (yopiq)' : ''}` }, icon(done ? 'check' : lock ? 'lock' : ic));
    const node = h('div', { class: 'jnode ' + (done ? 'done' : isCur ? 'cur' : 'lock'), style: `left:${toX(pts[i][0])}%;top:${pts[i][1]}px` },
      isCur ? h('span', { class: 'here' }, 'Siz shu yerdasiz') : null, btn, h('span', { class: 'lbl' }, s.t));
    btn.onclick = () => {
      if (lock) { M.snd('lock'); M.vib([20, 30, 20]); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); M.toast('Avval oldingi qadamni bajaring'); return; }
      M.snd('open'); stepSheet(d, m, i, done);
    };
    wrap.append(node);
  });
  const cert = h('div', { class: 'jnode cert ' + (finished ? 'done' : 'lock'), style: `left:${pts[n][0]}%;top:${pts[n][1]}px` },
    h('button', { 'aria-label': 'Sertifikat', onclick: (e) => {
      if (finished) { M.snd('cert'); location.hash = `#/s/sert/${m.id}`; return; }
      M.snd('lock'); M.vib([20, 30, 20]); const nd = e.currentTarget; nd.classList.remove('shake'); void nd.offsetWidth; nd.classList.add('shake'); M.toast('Sertifikat barcha qadamlar bajarilganda ochiladi');
    } }, icon('award', 'l')), h('span', { class: 'lbl' }, 'Sertifikat'));
  wrap.append(cert);
  main.append(wrap);
  setTimeout(() => { const c = wrap.querySelector('.jnode.cur'); if (c && cur > 1) c.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' }); }, 120);
  /* "Keyingi qadam" on the home page: #/s/map/<id>?q=<step> opens that step's sheet (once: the address loses ?q=) */
  const q = /[?&]q=(\d+)/.exec(location.hash);
  if (q) {
    history.replaceState(null, '', '#/s/map/' + id);
    const i = +q[1];
    if (m.steps[i] && (i === cur || m.done.includes(i))) setTimeout(() => { if (location.hash === '#/s/map/' + id) stepSheet(d, m, i, m.done.includes(i)); }, 380);
  }
}
function stepSheet(d, m, i, done) {
  const s = m.steps[i], [ic, kl] = M.KIND[s.k] || ['book', 'Dars'];
  const open = h('a', { class: 'btn grow', href: `#/s/o/${m.id}/${i}` }, icon('play', 's'), i === runAt(d, m) ? 'Davom etish' : done ? 'Qayta ochish' : 'Ochish');
  const mark = h('button', { class: 'btn soft grow', disabled: done }, done ? 'Bajarilgan' : 'Bajardim');
  const sh = M.modal({ title: `${i + 1}-qadam`, sheet: true, body: [
    h('div', { class: 'sheet-step' }, h('div', { class: 'kind' }, icon(ic)), h('div', null, h('h3', { style: 'margin:0' }, s.t), h('div', { class: 'muted small' }, `${kl} · +${m.xp} km`))),
    h('div', { class: 'proof' }, icon(done ? 'check' : 'info'), h('div', null, done ? 'Bu qadam bajarilgan. Takrorlash uchun yana ochishingiz mumkin.' : PROOF[s.k] || PROOF.lesson))],
    foot: [mark, open] });
  mark.onclick = async () => {
    M.busy(mark, true, '');
    try {
      const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: i, p_done: true, p_info: null });
      sh.close(); S.home = null; M.celebrate(r.gain, r.finished);
      if (r.finished) { const from = location.hash; setTimeout(() => { if (location.hash === from) location.hash = `#/s/sert/${m.id}`; }, 1300); } else M.route(true);
    } catch (e) {
      M.busy(mark, false, 'Bajardim');
      if (e.code === 'need_proof') { M.snd('no'); M.vib(50); M.toast(PROOF[s.k] || M.MSG.need_proof, 'bad'); }
      else M.toast(M.msgOf(e), 'bad');
    }
  };
}

/* ------------------------------------------------------------ Tahlil: results by area, from the student's own data */
const jump = (a) => { const el = document.getElementById('tl-' + a); if (el) el.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'start' }); };
/* mock answers by area: released paper tests (server) and online mocks scored on this device (kept at hand-in) */
function mockArea(paper, a) {
  let ok = 0, of = 0, n = 0;
  for (const r of paper || []) { const mx = [...String(r.areas || '')].filter((c) => c === String(a)).length; if (mx) { ok += r['a' + a] || 0; of += mx; n++; } }
  for (const r of LS.json('mockar:' + meId(), [])) { const x = r.areas && r.areas[a]; if (x && x.total) { ok += x.score; of += x.total; n++; } }
  return n ? { ok, of, n, pc: Math.round(ok / of * 100) } : null;
}
const tlHead = (a, title, sub) => h('div', { class: 'tls-h' }, h('span', { class: 'di' }, icon(AREA_I[a])), h('div', null, h('h2', null, title), h('small', null, sub)));
const startLink = (d, a) => { const mp = d.maps.find((m) => m.area === a && m.done.length < m.steps.length) || d.maps.find((m) => m.area === a);
  return mp ? h('a', { href: '#/s/map/' + mp.id }, `Boshlash: ${mp.title} →`) : null; };
function areaSection(a, d, p, paper) {
  const ex = exOf(p, a), wrap = (...kids) => h('section', { class: 'card tls ' + AREA_C[a], id: 'tl-' + a }, ...kids);
  const head = tlHead(a, M.AREA[a], `${ex.length} ta tekshirilgan mashq`);
  const pm = mockArea(paper, a);
  const mockLine = pm ? h('div', { class: 'tlx' }, h('span', null, h('b', null, 'Mock imtihonlarda'), h('small', null, `${pm.n} ta mock · ${pm.ok}/${pm.of} to‘g‘ri`)), bar(pm.pc), h('em', null, pm.pc + '%')) : null;
  if (!ex.length) return wrap(head, h('p', { class: 'muted tl-empty' }, 'Bu yo‘nalishda hali mashq natijasi yo‘q. ', startLink(d, a)), mockLine);
  const avg = avgOf(ex.slice(-10).map(pctOf)), best = Math.max(...ex.map(pctOf)), t = exTrend(ex);
  const T = {};
  for (const x of ex) { const o = (T[x.material] = T[x.material] || { k: x.material, t: x.mtitle || x.title, ok: 0, of: 0, n: 0 }); o.ok += x.score; o.of += x.total; o.n++; }
  const rows = Object.values(T).map((o) => Object.assign(o, { pc: Math.round(o.ok / o.of * 100) })).sort((x, y) => x.pc - y.pc);
  const weak = rows.find((o) => o.n >= 2 && o.pc < 60), wm = weak && d.maps.find((m) => m.steps.some((s) => s.m === weak.k));
  return wrap(head,
    h('div', { class: 'tls-n' }, h('div', null, h('b', null, avg, h('i', null, '%')), h('span', null, `o‘rtacha · oxirgi ${Math.min(10, ex.length)} ta`)),
      h('div', null, h('b', null, best, h('i', null, '%')), h('span', null, 'eng yaxshi')),
      t ? h('div', null, h('b', { class: t.v > 0 ? 'up' : t.v < 0 ? 'dn' : '' }, (t.v > 0 ? '+' : '') + t.v, h('i', null, '%')), h('span', null, `oldingi ${t.k} tadan`)) : h('div', null, h('b', null, ex.length), h('span', null, 'urinish'))),
    ex.length > 1 ? h('div', { class: 'cwrap' }, barChart(ex.slice(-12).map(pctOf), { suffix: '%', labels: ex.slice(-12).map((x) => dm(x.at)), color: 'var(--sc)', h: 120 })) : null,
    h('h3', { class: 'tl-h3' }, 'Mavzular'),
    h('div', { class: 'tlp' }, rows.map((o) => h('div', { class: 'tlp-r' }, h('span', { class: 'tlp-l' }, h('b', null, o.t, o.n >= 2 && o.pc < 60 ? h('i', { class: 'tag w' }, 'Zaif joy') : o.n >= 2 && o.pc >= 80 ? h('i', { class: 'tag s' }, 'Kuchli') : null),
      h('small', null, `${o.n} ta urinish · ${o.ok}/${o.of} to‘g‘ri`)), bar(o.pc), h('em', null, o.pc + '%')))),
    weak ? h('div', { class: 'tlw' }, h('b', null, `Zaif joy: ${weak.t}`), h('small', null, `${weak.n} ta urinishda ${weak.pc}% to‘g‘ri. Darsni qayta o‘qib, mashqni yana ishlang.`),
      wm ? h('a', { class: 'btn sm', href: '#/s/map/' + wm.id }, 'Topshiriqni ochish', icon('next', 's')) : null) : null,
    mockLine);
}
function mockSection(d, p, paper) {
  const ms = mocksOf(p), wrap = (...k) => h('section', { class: 'card tls ac0', id: 'tl-0' }, ...k);
  const head = tlHead(0, 'Mock imtihonlar', `${ms.length} ta natija · onlayn va qog‘oz`);
  if (!ms.length) return wrap(head, h('p', { class: 'muted tl-empty' }, 'Hali mock imtihon natijasi yo‘q. ', startLink(d, 0)));
  const l = ms[ms.length - 1], pv = ms[ms.length - 2], best = Math.max(...ms.map((x) => x.score));
  const rows = [1, 2, 3].map((a) => ({ a, x: mockArea(paper, a) })).filter((r) => r.x);
  return wrap(head,
    h('div', { class: 'tls-n' }, h('div', null, h('b', null, l.score, h('i', null, '/' + l.total)), h('span', null, `oxirgi · ${l.src}`)), h('div', null, h('b', null, best), h('span', null, 'eng yaxshi')),
      pv ? h('div', null, h('b', { class: l.score > pv.score ? 'up' : l.score < pv.score ? 'dn' : '' }, (l.score > pv.score ? '+' : '') + (l.score - pv.score)), h('span', null, 'oldingisidan')) : h('div', null, h('b', null, ms.length), h('span', null, 'mock'))),
    ms.length > 1 ? h('div', { class: 'cwrap' }, barChart(ms.slice(-10).map((x) => x.score), { max: 45, labels: ms.slice(-10).map((x) => dm(x.at)), color: 'var(--sc)', h: 120 })) : null,
    rows.length ? [h('h3', { class: 'tl-h3' }, 'Yo‘nalishlar bo‘yicha'), h('div', { class: 'tlp' }, rows.map(({ a, x }) => {
      const weak = x.n >= 2 && x.pc < 60, strong = x.n >= 2 && x.pc >= 80;
      return h('div', { class: 'tlp-r' }, h('span', { class: 'tlp-l' }, h('b', null, AREA_T[a], weak ? h('i', { class: 'tag w' }, 'Zaif joy') : strong ? h('i', { class: 'tag s' }, 'Kuchli') : null),
        h('small', null, `${x.n} ta mock · ${x.ok}/${x.of} to‘g‘ri`)), bar(x.pc), h('em', null, x.pc + '%'));
    })), rows.some((r) => r.x.n < 2) ? h('p', { class: 'muted tl-note' }, 'Zaif joyni aniqlash uchun kamida 2 ta mock kerak.') : null] : null);
}
async function viewTahlil() {
  const main = M.page({ title: 'Tahlil', sub: 'Natijalaringiz bo‘yicha', tabs: 'student' });
  M.loading(main);
  const [d, p, paper] = await Promise.all([loadHome(), rpc('s_profile', { p_token: tok() }), rpc('s_results', { p_token: tok() }).catch((e) => { if (e.code === 'auth') throw e; return []; })]);
  fill(main, h('p', { class: 'muted tl-sub' }, 'Barcha raqamlar faqat sizning natijalaringizdan hisoblanadi.'),
    xatoCard(),
    h('nav', { class: 'tl-nav', 'aria-label': 'Yo‘nalishlar' }, [1, 2, 3, 0].map((a) => h('a', { class: AREA_C[a], href: '#/s/tahlil?a=' + a, onclick: (e) => { e.preventDefault(); M.snd('tap'); jump(a); } }, icon(AREA_I[a], 's'), AREA_T[a]))),
    M.topicCard(d, p), [1, 2, 3].map((a) => areaSection(a, d, p, paper)), mockSection(d, p, paper));
  const f = /[?&]a=(\d)/.exec(location.hash);
  if (f) { history.replaceState(null, '', '#/s/tahlil'); setTimeout(() => jump(+f[1]), 90); }
}

/* ------------------------------------------------------------ Xatolarim: every wrong answer, kept on this device per student */
const xRight = (q, v) => (q.t === 'gap' ? (q.accept || []).some((a) => M.ansOk(v, a)) : q.t === 'mw' ? (q.accept || [q.a]).some((a) => M.ansOk(v, a)) : v === q.a);
function xControl(q, set) {
  const pick = (val, label, lt) => h('button', { class: 'opt', onclick: (e) => { set(val); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } },
    lt ? h('span', { class: 'l' }, lt) : null, h('span', null, label));
  if (q.t === 'choice') return h('div', null, q.o.map((o, k) => pick(k, o, 'ABCD'[k])));
  if (q.t === 'mc') return h('div', null, q.o.map((o, k) => pick('ABCD'[k], o, 'ABCD'[k])));
  if (q.t === 'tf') return h('div', { class: 'tfrow' }, pick(true, 'To‘g‘ri'), pick(false, 'Noto‘g‘ri'));
  const inp = h('input', { class: 'inp', placeholder: 'Javobingiz', autocomplete: 'off', oninput: () => set(inp.value) });
  setTimeout(() => inp.focus(), 80);
  return inp;
}
function xWhy(x) {
  return h('div', { class: 'why' }, x.given ? h('div', { class: 'xg-no' }, '✗ ', x.given) : h('div', { class: 'muted' }, '— javob berilmagan'),
    h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', x.right), M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: x.q.lx }));
}
/* a stored question with its statements, table, diagram and case, exactly as in the exercise or exam */
const xBody = (q, n) => [q.ct ? h('div', { class: 'qcase in' }, String(q.ct).split('\n').map((t) => h('p', null, t))) : null, M.qbody(q, { n })];
async function viewXato() {
  const main = M.page({ title: 'Xatolarim', sub: 'Mashq va mock imtihonlar', back: '#/s/tahlil', tabs: 'student' });
  const me = M.S.me || LS.json('me', {}) || {};
  let tab = 'due'; const left = (x) => GAPS.length + 1 - (x.box || 0);
  const item = (x) => h('div', { class: 'qcard xi ' + (!x.due ? 'ok' : isDue(x) ? 'no' : 'wait') }, xBody(x.q, !x.due ? '✓' : x.n > 1 ? '×' + x.n : '!'),
    xWhy(x), h('div', { class: 'xi-m' }, !x.due ? `Tuzatildi · ${M.ago(x.fixedAt || x.at)}` : isDue(x) ? `${x.n} marta xato · ${M.ago(x.at)}` : `${dm(new Date(x.next))} kuni qaytadi · yana ${left(x)} marta to‘g‘ri javob kerak`, x.st ? ` · ${x.st}` : ''));
  const draw = () => {
    const l = M.xato.all(), due = l.filter(isDue), later = l.filter((x) => x.due && !isDue(x)).sort((a, b) => b.next - a.next), fixed = l.filter((x) => !x.due), nx = later[later.length - 1];
    if (!l.length) {
      fill(main, h('div', { class: 'card empty' }, icon('xbook'), h('h3', null, 'Hali xato yo‘q'), h('p', null, 'Mashq yoki mock imtihonda xato qilgan savollaringiz shu yerda to‘planadi: savol, javobingiz va to‘g‘ri javob.'),
        h('a', { class: 'btn', href: '#/s' }, 'Topshiriqlarga o‘tish')));
      return;
    }
    const shown = ({ due, later, fixed })[tab].slice().reverse(), groups = {};
    shown.forEach((x) => { (groups[x.mt || 'Material'] = groups[x.mt || 'Material'] || []).push(x); });
    fill(main,
      h('div', { class: 'card xsum' }, h('div', { class: 'xs-n' }, h('b', null, due.length), h('span', null, 'ta xato takrorlashni kutmoqda')),
        h('p', { class: 'small muted' }, 'To‘g‘ri javobdan keyin savol 3 kunda, so‘ng 7 kunda qaytadi. Uch xil kunda to‘g‘ri javob bersangiz, xato tuzatilgan bo‘ladi. Ro‘yxat shu qurilmada saqlanadi.'),
        due.length ? h('button', { class: 'btn big block', id: 'xStart', onclick: () => practice(due.slice().reverse()) }, icon('play', 's'), 'Takrorlashni boshlash')
          : h('p', { class: 'ok-msg', style: 'margin:0' }, nx ? `Bugungi takrorlash tugadi. Keyingisi ${dm(new Date(nx.next))} kuni: ${later.filter((x) => x.next === nx.next).length} ta savol.` : 'Hamma xatolar tuzatilgan. Barakalla!')),
      h('div', { class: 'seg xseg', role: 'tablist' }, [['due', `Bugun · ${due.length}`], ['later', `Keyinroq · ${later.length}`], ['fixed', `Tuzatilgan · ${fixed.length}`]].map(([k, t]) =>
        h('button', { class: tab === k ? 'on' : '', role: 'tab', onclick: () => { tab = k; M.snd('tap'); draw(); } }, t))),
      M.protect(h('div', { class: 'xlist' }, Object.keys(groups).length ? Object.entries(groups).map(([mt, xs]) => [h('h3', { class: 'xgh' }, mt), xs.map(item)])
        : h('p', { class: 'muted center small', style: 'padding:22px 0' }, ({ due: 'Bugun takrorlanadigan savol yo‘q.', later: 'Keyinroq qaytadigan savol yo‘q.', fixed: 'Hali tuzatilgan xato yo‘q.' })[tab])), me));
  };
  /* one question at a time; a right answer moves it on, a wrong one starts it again */
  const practice = (list) => {
    let i = 0, fixed = 0, val = null;
    const one = () => {
      if (i >= list.length) {
        M.snd(fixed === list.length ? 'done' : 'ok'); if (fixed === list.length && list.length > 2) M.confetti();
        fill(main, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${Math.round(fixed / list.length * 100)};--c:var(--ok)` }, h('b', null, fixed, h('small', null, '/' + list.length))),
          h('h2', null, fixed === list.length ? 'Hammasi to‘g‘ri!' : 'Takrorlash tugadi'), h('p', { class: 'muted' }, fixed === list.length ? 'Bu savollar o‘z kunida yana qaytadi.' : `${list.length - fixed} ta savolda yana xato bor, ular bugungi ro‘yxatda qoldi.`),
          h('button', { class: 'btn', onclick: () => { tab = 'due'; draw(); window.scrollTo(0, 0); } }, 'Ro‘yxatga qaytish')));
        return;
      }
      const x = list[i]; val = null;
      const chk = h('button', { class: 'btn grow big', id: 'xCheck' }, 'Tekshirish');
      const fb = h('div');
      const box = h('div', { class: 'qcard' }, xBody(x.q, i + 1), xControl(x.q, (v) => { val = v; }), fb);
      chk.onclick = () => {
        if (chk.dataset.next) { i++; one(); window.scrollTo(0, 0); return; }
        if (val === null || val === '') { M.toast('Avval javob bering'); return; }
        const before = M.xato.all(), ok = xRight(x.q, val), mark = (r) => M.xato.note(Object.assign({}, x, { given: x.q.t === 'choice' ? x.q.o[val] : x.q.t === 'mc' ? `${val}) ${x.q.o['ABCD'.indexOf(val)] || ''}` : x.q.t === 'tf' ? (val ? 'To‘g‘ri' : 'Noto‘g‘ri') : String(val), att: 'p' + Date.now() }), r), now = mark(ok);
        if (ok) fixed++;
        M.snd(ok ? 'ok' : 'no'); M.vib(ok ? 25 : [30, 40, 30]);
        box.classList.add(ok ? 'ok' : 'no'); box.querySelectorAll('.opt, .inp').forEach((b) => { b.disabled = true; });
        const good = (w) => h('div', { class: 'xg-ok' }, w && !w.due ? '✓ To‘g‘ri! Uch kun to‘g‘ri javob berdingiz: xato tuzatildi.' : `✓ To‘g‘ri! ${GAPS[((w && w.box) || 1) - 1]} kundan keyin yana so‘raladi.`);
        const head = ok ? good(now) : h('div', { class: 'xg-no' }, '✗ Yana xato. Bugungi ro‘yxatda qoladi.');
        /* where only the main form of a written answer is known, the student may say that another wording means the same */
        const same = !ok && x.q.t === 'mw' && !x.q.accept ? h('button', { class: 'link same', type: 'button', onclick: () => { M.xato.put(before); fixed++; M.snd('ok'); box.classList.replace('no', 'ok'); head.replaceWith(good(mark(true))); same.remove(); } }, 'Mazmunan shuni yozgandim: to‘g‘ri deb belgilash') : null;
        fill(fb, h('div', { class: 'why' }, head, ok ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', x.right), same,
          M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: x.q.lx })), /:\d+$/.test(x.k) ? M.repBtn({ mt: x.mt, n: +/(\d+)$/.exec(x.k)[1] + 1, q: x.q.q, right: x.right }) : null);
        chk.dataset.next = '1'; chk.textContent = i + 1 < list.length ? 'Keyingisi' : 'Natijani ko‘rish';
      };
      fill(main, h('div', { class: 'row between', style: 'margin:2px 2px 10px' }, h('b', null, `${i + 1} / ${list.length}`), h('button', { class: 'link', onclick: () => { draw(); window.scrollTo(0, 0); } }, 'To‘xtatish')),
        h('div', { class: 'dots' }, list.map((_, j) => h('i', { class: j < i ? 'k' : j === i ? 'c' : '' }))),
        M.protect(h('div', { class: 'xlist' }, h('p', { class: 'small muted', style: 'margin:0 2px 10px' }, [x.mt, x.st].filter(Boolean).join(' · ')), box), me),
        h('div', { class: 'donebar' }, chk));
    };
    one(); window.scrollTo(0, 0);
  };
  draw();
}

/* ------------------------------------------------------------ ranking: a race (1 XP on the server = 1 km here)
   The road runs from the start to the next post after the leader. The posts are the levels (M.LEVELS); past the last level the next round 500.
   Every stretch between two posts is equally long on the picture, so that the first kilometres are seen as well as the thousandth;
   inside a stretch a runner stands exactly where the km put him. */
const roadOf = (top) => { const p = M.LEVELS.map(([km, name]) => ({ km, name })), i = p.findIndex((x) => x.km > top); return i > 0 ? p.slice(0, i + 1) : p.concat({ km: (Math.floor(top / 500) + 1) * 500, name: '' }); };
const along = (road, km) => { let i = road.length - 2; while (i > 0 && km < road[i].km) i--; return (i + Math.max(0, Math.min(1, (km - road[i].km) / (road[i + 1].km - road[i].km)))) / (road.length - 1); };
/* who is on the picture: the first n; for somebody further back the first ones, a gap, then the one before, «siz» and the one after. A number = so many are left out here */
const onRoad = (rows, n) => { const i = rows.findIndex((x) => x.me), cut = i < n ? [...rows.slice(0, n)] : [...rows.slice(0, n - 2 - (n > 5 ? 1 : 0)), 0, ...rows.slice(i - 1, i + 2)], z = cut.indexOf(0), last = rows.indexOf(cut[cut.length - 1]);
  if (z > 0) cut[z] = i - 1 - z; if (last < rows.length - 1) cut.push(rows.length - 1 - last); return cut; };
/* the words on the card «Siz»: the same reckoning as `gap` on home (the nearest one with more km), and the place that stands there */
function raceSay(me, rows) {
  const up = rows.filter((x) => x.xp > me.xp).pop(), same = rows.filter((x) => x.xp === me.xp).length - 1, next = rows.find((x) => x.xp < me.xp);
  const one = (s) => h('span', { style: 'white-space:nowrap' }, s), no = (x, to) => one(`${x.rank}-${to}`);
  if (up) return [no(up, 'o‘ringa'), ' chiqish uchun yana ', one(`${up.xp - me.xp} km`)];
  if (!me.xp) return same ? 'Hamma start chizig‘ida. Birinchi bo‘lib yo‘lga chiqing!' : 'Birinchi km ni bosib o‘ting: har bir qadam sizni oldinga olib boradi.';
  return same ? `Birinchi o‘rinni yana ${same} kishi bilan bo‘lishyapsiz.` : next ? ['Birinchisiz, ', no(next, 'o‘rindan'), ' ', one(`${me.xp - next.xp} km`), ' oldindasiz.'] : 'Hozircha yo‘lda bir o‘zingizsiz.';
}
/* what a km is, under the list (student, teacher, sample class) */
M.KMRULE = 'Har bir bajarilgan qadam uchun km beriladi: km qancha ko‘p bo‘lsa, shuncha oldinda.';
M.race = (rows, { n = 5 } = {}) => {
  const top = rows[0].xp, road = roadOf(top), many = road.length > 4, me = rows.find((x) => x.me), list = onRoad(rows, n), pc = (v) => (v * 100).toFixed(2) + '%', run = list.filter((x) => typeof x !== 'number');
  const lane = (x) => { if (typeof x === 'number') return h('div', { class: 'r-more' }, `yana ${x} kishi`);
    const at = along(road, x.xp), lead = x.rank === 1 && x.xp > 0, back = at > .56;
    return h('div', { class: 'r-lane' + (x.me ? ' me' : '') + (lead ? ' lead' : '') + (back ? ' back' : ''), style: `--x:${pc(at)}`, 'data-i': rows.indexOf(x) }, h('span', { class: 'r-pl' + (x.rank > 99 ? ' l' : '') }, x.rank),
      h('div', { class: 'r-in' }, x.xp ? h('i', { class: 'r-trail' }) : null, h('div', { class: 'r-run' }, M.ava(x.avatar, x.xp)),
        h('div', { class: 'r-tag' }, h('b', { class: 'r-nm', title: x.name }, x.name), h('div', { class: 'r-l2' }, h('span', { class: 'r-km' }, x.xp + ' km'), x.me ? h('span', { class: 'r-me' }, 'siz') : null)))); };
  const el = h('section', { class: 'race' + (many ? ' many' : '') + (me ? '' : ' solo') },
    me ? h('div', { class: 'r-you' + (me.rank === 1 && me.xp ? ' lead' : '') }, h('div', { class: 'bib' + (me.rank > 99 ? ' l' : '') }, h('i', null, 'DEMO-LAW'), h('b', null, me.rank), h('span', null, 'o‘rin')),
      h('div', { class: 'r-say' }, h('small', null, 'Siz'), h('strong', null, me.xp + ' km'), h('p', null, raceSay(me, rows)))) : null,
    h('div', { class: 'r-view', role: 'img', 'aria-label': 'Poyga yo‘li. ' + run.map((x) => `${x.rank}-o‘rin: ${x.name}, ${x.xp} km`).join('; ') },
      h('div', { class: 'r-sky' }, h('i', { class: 'r-hills' })),
      h('div', { class: 'r-posts' }, road.map((p, i) => h('div', { class: 'r-post' + (i ? '' : ' first') + (i === road.length - 1 ? ' last' : i === road.length - 2 ? ' pass' : ''), style: `left:${pc(i / (road.length - 1))}` }, h('div', { class: 'r-plate' }, i ? [h('b', null, p.km, h('small', null, ' km')), p.name ? h('span', null, p.name) : null] : h('b', null, 'Start')), h('i', { class: 'r-pole' }), h('i', { class: 'r-line' })))),
      h('div', { class: 'r-road' }, list.map(lane))),
    !me && !top ? h('p', { class: 'r-note' }, 'Hali hech kim yo‘lga chiqmagan: hamma start chizig‘ida.') : null);
  el.race = { rows, road }; return el;
};
/* the run: once, from `from` (km, one for each row) to where they stand now. Only transform moves; with reduced motion they simply stand there */
M.raceGo = (box, from) => {
  const el = box.querySelector('.race'); if (!el || M.reduced() || !el.animate) return;
  const { rows, road } = el.race, w = el.querySelector('.r-in').clientWidth, t = { duration: 1200, delay: 120, easing: 'cubic-bezier(.3, .2, .15, 1)', fill: 'backwards' };
  el.querySelectorAll('.r-lane').forEach((l) => {
    const i = +l.dataset.i, a = along(road, from[i]), b = along(road, rows[i].xp); if (!(b > a)) return;
    const way = [{ transform: `translateX(${((a - b) * w).toFixed(1)}px)` }, { transform: 'none' }]; l.querySelector('.r-run').animate(way, t); if (!l.classList.contains('back')) l.querySelector('.r-tag').animate(way, t);      // a name that ends up left of the runner waits in its place: he runs up to it
    l.querySelector('.r-trail').animate([{ transform: `scaleX(${(a / b).toFixed(4)})` }, { transform: 'none' }], t);
    l.querySelector('.ava').animate([0, -6, 0, -6, 0, -4, 0, -2, 0].map((y, k) => ({ transform: `translateY(${y}px) rotate(${y ? (k % 4 === 1 ? 5 : -5) : 0}deg)` })), { duration: 1000, delay: 120 });
  });
};
/* where everybody stood at the last visit on this phone: only km under a short sign made from the name, no names; goes at sign-out */
const raceKey = () => 'race:' + meId(), signOf = (s) => { let a = 5381; for (const c of String(s)) a = ((a * 33) ^ c.codePointAt(0)) >>> 0; return a.toString(36); };
const stood = (rows) => { const was = LS.json(raceKey(), null); return was && rows.map((x) => Math.min(x.xp, (was[signOf(x.name)] || []).shift() || 0)); };
const keepRace = (rows) => { const now = {}; for (const x of rows) (now[signOf(x.name)] = now[signOf(x.name)] || []).push(x.xp); LS.put(raceKey(), now); };
async function viewRanking() {
  const main = M.page({ title: 'Reyting', sub: 'Guruh poygasi', tabs: 'student' }), again = !main.classList.contains('fade');      // again: the open page drawn once more, nobody goes back to the start
  M.loading(main);
  const r = await rpc('s_ranking', { p_token: tok() }), rows = r.rows;
  if (!r.group && !rows.length) { fill(main, h('div', { class: 'card empty' }, icon('trophy'), h('h3', null, 'Reyting guruh o‘quvchilari uchun'), h('p', null, 'Mehmonlar reytingda qatnashmaydi. Guruhga qo‘shilish uchun ustozga yozing.'))); return; }
  fill(main, h('div', { class: 'sec-h', style: 'margin-top:4px' }, h('h2', null, r.group || 'Guruhsiz'), h('span', null, `${rows.length} o‘quvchi`)),
    rows.length ? M.race(rows, { n: matchMedia('(min-width: 760px)').matches ? 8 : 5 }) : null,
    h('div', { class: 'rlist' }, rows.map((x) => h('div', { class: 'rrow' + (x.me ? ' me' : '') }, h('span', { class: 'pl' }, x.rank), M.ava(x.avatar, x.xp, 's'), h('span', { class: 'nm' }, x.name), x.me ? h('span', { class: 'badge new', style: 'flex:none' }, 'siz') : null, h('span', { class: 'xp' }, x.xp + ' km')))),
    h('p', { class: 'small muted center', style: 'margin-top:14px' }, M.KMRULE + ' Bir xil masofani bosib o‘tganlar bir o‘rinni bo‘lishadi.'));
  const from = stood(rows); keepRace(rows);      // the first visit: from the start; later only those who have run since then move
  if (from || !again) M.raceGo(main, from || rows.map(() => 0));
}

/* ------------------------------------------------------------ small SVG charts */
function barChart(vals, { max = 100, labels = [], suffix = '', color = 'var(--brand)', h: HH = 150 } = {}) {
  const n = Math.max(vals.length, 1), W = 320, bw = Math.min(28, (W - 20) / n - 6), T0 = 18;   // T0: room above the tallest bar for its number
  let s = `<svg class="chart" viewBox="0 0 ${W} ${HH + T0 + 16}" role="img">`;
  [0, .5, 1].forEach((k) => { const y = T0 + (1 - k) * HH; s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/>`; });
  vals.forEach((v, i) => {
    const x = 10 + i * ((W - 20) / n) + ((W - 20) / n - bw) / 2, bh = Math.max(3, Math.min(1, v / max) * HH), y = T0 + HH - bh;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${color}"/><text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle">${Math.round(v)}${suffix}</text>`;
    if (labels[i]) s += `<text x="${x + bw / 2}" y="${HH + T0 + 14}" text-anchor="middle">${M.esc(labels[i])}</text>`;
  });
  return M.svgEl(s + '</svg>');
}
function lineChart(points, { h: HH = 150 } = {}) {
  const W = 320; if (points.length < 2) points = [[0, 0]].concat(points.length ? points : [[1, 0]]);
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(10, ...ys);
  const X = (x) => 12 + (x - x0) / ((x1 - x0) || 1) * (W - 24), Y = (y) => 10 + (1 - y / y1) * HH;
  const d = points.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  const area = d + ` L${X(x1).toFixed(1)} ${10 + HH} L${X(x0).toFixed(1)} ${10 + HH} Z`;
  return M.svgEl(`<svg class="chart" viewBox="0 0 ${W} ${HH + 26}" role="img"><defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".28"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${10 + HH}" y2="${10 + HH}" stroke="var(--line)"/><path d="${area}" fill="url(#lg)"/><path d="${d}" fill="none" stroke="var(--brand)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(points[points.length - 1][0])}" cy="${Y(points[points.length - 1][1])}" r="5" fill="var(--gold-b)"/><text x="${W - 12}" y="${Y(points[points.length - 1][1]) - 10}" text-anchor="end">${points[points.length - 1][1]} km</text></svg>`);
}
function calendar(days) {
  const set = new Set((days || []).map((d) => String(d).slice(0, 10)));
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const dow = (t.getDay() + 6) % 7;               // Monday = 0
  const start = new Date(t); start.setDate(t.getDate() - dow - 7 * 11);
  const cal = h('div', { class: 'cal', 'aria-label': '12 haftalik faollik' });
  for (let i = 0; i < 84; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    cal.append(h('i', { class: (d > t ? 'fut' : set.has(k) ? 'on' : '') + (d.getTime() === t.getTime() ? ' today' : ''), title: k }));
  }
  return cal;
}

/* ------------------------------------------------------------ profile */
/* a request to delete the own data: a ready text for the own teacher, or for the owner of the platform when the teacher cannot be reached */
function askDelete(me, home) {
  const to = home.tg || (S.info && S.info.tg), ta = h('textarea', { class: 'inp', rows: '4' }, `Assalomu alaykum! Men ${me.name}, ID ${me.id}. DEMO-LAW platformasidagi barcha ma’lumotlarimni o‘chirishingizni so‘rayman.`), copy = () => M.copy(ta.value, 'Matn nusxalandi');
  const md = M.modal({ title: 'O‘chirishni so‘rash', body: [h('p', { class: 'muted', style: 'margin-top:0' }, `Ism, javoblar va natijalaringiz butunlay o‘chiriladi. Matnni ${home.tg ? 'ustozingizga' : 'platforma egasiga'} yuboring.`), ta],
    foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), to ? h('a', { class: 'btn grow', href: 'https://t.me/' + to, target: '_blank', rel: 'noopener', onclick: copy }, icon('send', 's'), 'Nusxalab, yozish') : h('button', { class: 'btn grow', onclick: copy }, icon('copy', 's'), 'Nusxalash')] });
}
async function viewProfile() {
  const main = M.page({ title: 'Profil', tabs: 'student' });
  M.loading(main);
  const [p, home] = await Promise.all([rpc('s_profile', { p_token: tok() }), loadHome()]);
  const me = p.me, lv = M.level(me.xp), gifts = new Set(p.gifts.map((g) => g.streak));
  const pct = lv.to ? Math.round((me.xp - lv.from) / (lv.to - lv.from) * 100) : 100;
  const ex = p.attempts.filter((a) => a.kind === 'exercise').slice(0, 12).reverse();
  const mocks = p.attempts.filter((a) => a.kind === 'mock').slice(0, 8).reverse();
  let cum = 0; const xpPts = p.xplog.map((e, i) => [i + 1, (cum += e.xp)]);
  const areaPct = [1, 2, 3].map((a) => { const xs = p.attempts.filter((x) => x.area === a); const s = xs.reduce((k, x) => k + x.score, 0), t = xs.reduce((k, x) => k + x.total, 0); return [a, t ? Math.round(s / t * 100) : null]; });
  const swRow = (label, ic, key, onChange) => { const inp = h('input', { type: 'checkbox', checked: LS.get(key) !== '0' }); inp.onchange = () => { LS.set(key, inp.checked ? '1' : '0'); if (onChange) onChange(inp.checked); M.snd('toggle'); }; return h('label', { class: 'switch' }, inp, icon(ic), h('span', { class: 'grow' }, label)); };
  const themeSw = h('input', { type: 'checkbox', checked: M.theme() === 'dark' }); themeSw.onchange = () => M.toggleTheme();
  fill(main,
    h('div', { class: 'phead' }, h('button', { style: 'border:0;background:none;cursor:pointer;padding:0', 'aria-label': 'Avatarni almashtirish', onclick: () => avatarPicker(me, gifts) }, M.ava(me.avatar, me.xp, 'l')),
      h('h1', null, me.name), h('div', { class: 'muted' }, me.kind === 'guest' ? `Mehmon · ID ${me.id}` : `${me.group || 'Guruhsiz'} · ID ${me.id}`),
      h('div', { class: 'lvl', style: 'margin-top:6px' }, h('span', { class: 'badge', style: `background:${lv.color};color:${M.inkOn(lv.color)}` }, lv.name)),
      h('div', { class: 'lvlbar' }, h('div', { class: 'row between' }, h('span', null, `${me.xp} km`), h('span', null, lv.to ? `${lv.to} km — keyingi daraja` : 'Eng yuqori daraja')), h('div', { class: 'prog gold' }, h('i', { style: `width:${pct}%` })))),
    h('div', { class: 'kpis', style: 'margin:18px 0 14px' }, [[me.xp, 'km'], [me.streak.cur, 'seriya'], [me.streak.best, 'rekord'], [me.streak.total, 'jami kun']].map(([b, s]) => h('div', null, h('b', null, b), h('span', null, s)))),
    h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, 'Seriya sovg‘alari'), h('span', { class: 'small muted' }, `Bu hafta: ${me.streak.week} kun`)),
      h('p', { class: 'small muted', style: 'margin:4px 0 12px' }, 'Ketma-ket kunlar rekordi 3, 7, 14, 30 va 60 kunga yetganda — bir martalik qo‘shimcha km va maxsus avatar.'),
      h('div', { class: 'gifts' }, M.GIFTS.map(([d, x, a]) => h('div', { class: 'gift' + (gifts.has(d) ? ' on' : '') }, h('div', { class: 'e' }, M.AVATARS[a]), h('b', null, d + ' kun'), h('span', null, '+' + x + ' km'))))),
    h('div', { class: 'card' }, h('h3', null, 'Mashqlar natijasi'), ex.length ? barChart(ex.map((a) => a.score / a.total * 100), { suffix: '%', labels: ex.map((a, i) => String(i + 1)) }) : h('p', { class: 'muted small' }, 'Mashq bajarilganda shu yerda foizlar chiqadi.')),
    h('div', { class: 'card' }, h('h3', null, 'Bosib o‘tilgan yo‘l'), xpPts.length ? lineChart(xpPts) : h('p', { class: 'muted small' }, 'Birinchi qadamdan keyin chiziq o‘sa boshlaydi.')),
    h('div', { class: 'card' }, h('h3', null, 'Mock imtihonlar'), (mocks.length || p.paper.length) ? barChart(mocks.map((a) => a.score).concat(p.paper.map((x) => x.total)), { max: 45, color: 'var(--gold-b)', labels: mocks.map(() => 'onlayn').concat(p.paper.map(() => 'qog‘oz')) }) : h('p', { class: 'muted small' }, 'Mock imtihon topshirilgach, ballar shu yerda ko‘rinadi (45 balldan).')),
    h('div', { class: 'card' }, h('h3', null, 'Yo‘nalishlar bo‘yicha'), areaPct.map(([a, v]) => h('div', { class: 'skill' }, h('div', { class: 'row between' }, h('span', null, M.AREA[a]), h('span', { class: 'muted' }, v == null ? '—' : v + '%')), h('div', { class: 'prog' }, h('i', { style: `width:${v || 0}%` }))))),
    h('div', { class: 'card' }, h('h3', null, '12 haftalik faollik'), calendar(p.days), h('p', { class: 'tiny muted', style: 'margin:10px 0 0' }, 'Har bir katak — bitta kun. Yashil — platformaga kirgan kun.')),
    h('div', { class: 'card lastres' }, h('h3', null, 'Oxirgi natijalar'), p.attempts.length ? p.attempts.slice(0, 10).map((a) => h('div', { class: 'li' },
      h('span', { class: 'badge ' + (a.score / a.total >= .8 ? 'done' : a.score / a.total >= .5 ? 'go' : 'bad') }, Math.round(a.score / a.total * 100) + '%'),
      h('div', { class: 't' }, h('b', null, a.title || a.mtitle || 'Mashq'), h('small', null, `${a.mtitle && a.title !== a.mtitle ? a.mtitle + ' · ' : ''}${M.ago(a.at)}`)), h('span', { class: 'sc' }, `${a.score}/${a.total}`)))
      : h('p', { class: 'muted small' }, 'Hali natija yo‘q.')),
    h('div', { class: 'card' }, h('h3', null, 'Sozlamalar'), swRow('Ovozlar', 'sound', 'snd', (on) => { if (on) M.snd('ok'); }), swRow('Tebranish', 'vib', 'vib', (on) => { if (on) M.vib(40); }),
      h('label', { class: 'switch' }, themeSw, icon('moon'), h('span', { class: 'grow' }, 'Tungi rejim')),
      home.paper ? h('a', { class: 'btn soft block', href: '#/s/qogoz', style: 'margin-top:8px' }, icon('doc', 's'), 'Qog‘oz test natijalari') : null),
    M.many() ? h('div', { class: 'card', id: 'myTeacher' }, me.kind === 'guest' ? null : [h('h3', null, `Ustozingiz: ${home.teacher || '—'}`), home.tg ? h('a', { class: 'btn soft block', href: 'https://t.me/' + home.tg, target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Telegramda yozish') : null],
      h('div', { class: 'row', style: 'gap:4px 18px;margin-top:8px' }, h('a', { class: 'link', href: '#/maxfiylik' }, 'Maxfiylik'), me.kind === 'guest' ? null : h('button', { class: 'link', type: 'button', id: 'askDelete', onclick: () => askDelete(me, home) }, 'Ma’lumotlarimni o‘chirishni so‘rash'))) : null,
    h('button', { class: 'btn ghost block', onclick: async () => { if (await M.confirm(`Platformadan chiqilsinmi? Qayta kirish uchun ID va parolingiz kerak bo‘ladi.${M.goes(me.id)}`, 'Chiqish')) M.logoutStudent(); } }, icon('out', 's'), 'Chiqish'));
}
function avatarPicker(me, gifts) {
  const grid = h('div', { class: 'avagrid' });
  const opts = Object.keys(M.AVATARS);
  const m = M.modal({ title: 'Avatar tanlang', sheet: true, body: [grid, h('p', { class: 'small muted', style: 'margin-top:12px' }, 'Pastki qatordagi avatarlar seriya sovg‘alari bilan ochiladi.')] });
  opts.forEach((k) => {
    const giftIdx = k.startsWith('g') ? +k.slice(1) - 1 : -1, locked = giftIdx >= 0 && !gifts.has(M.GIFTS[giftIdx][0]);
    grid.append(h('button', { class: k === me.avatar ? 'on' : '', disabled: locked, title: locked ? `${M.GIFTS[giftIdx][0]} kunlik seriya bilan ochiladi` : '', onclick: async () => {
      try { await rpc('s_set_avatar', { p_token: tok(), p_avatar: k }); M.snd('ok'); m.close(); S.home = null; M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); }
    } }, M.AVATARS[k], locked ? icon('lock', 'lk') : null));
  });
}

/* ------------------------------------------------------------ certificate (2000×1414 PNG drawn in the browser) */
async function drawCert(m, me, teacher, num, res) {      // res: [«12/45», what it is], for a map that ends with a mock
  try { await Promise.all([document.fonts.load('700 80px Literata'), document.fonts.load('700 40px Golos'), document.fonts.load('500 30px Golos')]); } catch (e) {}
  const W = 2000, H = 1414, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const SER = (w, s) => `${w} ${s}px Literata, Georgia, serif`, SAN = (w, s) => `${w} ${s}px Golos, system-ui, Arial, sans-serif`;
  x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H);
  /* guilloche-like border */
  x.strokeStyle = '#0E7C5A'; x.lineWidth = 14; x.strokeRect(60, 60, W - 120, H - 120);
  x.strokeStyle = '#C98F12'; x.lineWidth = 3; x.strokeRect(92, 92, W - 184, H - 184);
  x.save(); x.strokeStyle = 'rgba(14,124,90,.10)'; x.lineWidth = 2;
  for (let i = 0; i < 46; i++) { x.beginPath(); x.ellipse(W / 2, H / 2 + 40, 300 + i * 9, 170 + i * 5, 0, 0, Math.PI * 2); x.stroke(); }
  x.restore();
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(M.markSVG('#0E7C5A', '#C98F12').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" '));
  await new Promise((r) => { img.onload = r; img.onerror = r; });
  try { x.drawImage(img, W / 2 - 90, 150, 180, 180); } catch (e) {}
  x.textAlign = 'center';
  x.fillStyle = '#0F2A21'; x.font = SAN(800, 40); x.fillText(((S.info && S.info.brand) || 'DEMO-LAW').split('').join(' '), W / 2, 395);
  x.fillStyle = '#0E7C5A'; x.font = SER(800, 118); x.fillText('SERTIFIKAT', W / 2, 545);
  x.fillStyle = '#55665E'; x.font = SAN(500, 36); x.fillText('Ushbu sertifikat', W / 2, 630);
  x.fillStyle = '#12211B'; let fs = 96; x.font = SER(700, fs); while (x.measureText(me.name).width > 1500 && fs > 50) { fs -= 4; x.font = SER(700, fs); } x.fillText(me.name, W / 2, 745);
  x.strokeStyle = '#C98F12'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 520, 778); x.lineTo(W / 2 + 520, 778); x.stroke();
  x.fillStyle = '#3E5149'; x.font = SAN(500, 38); x.fillText('quyidagi topshiriqni to‘liq yakunlagani uchun beriladi:', W / 2, 850);
  x.fillStyle = '#0F2A21'; fs = 58; x.font = SAN(750, fs); while (x.measureText(`«${m.title}»`).width > 1600 && fs > 34) { fs -= 2; x.font = SAN(750, fs); } x.fillText(`«${m.title}»`, W / 2, 935);
  /* stats */
  const stats = [[`${m.steps.length}`, 'qadam'], [`${m.steps.length * m.xp}`, 'km'], res, [M.fmtDate(new Date()), 'sana']].filter(Boolean), gap = stats.length > 3 ? 360 : 420;
  stats.forEach(([b, s], i) => { const cx = W / 2 + (i - (stats.length - 1) / 2) * gap; x.fillStyle = '#0E7C5A'; x.font = SAN(800, 52); x.fillText(b, cx, 1060); x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText(s, cx, 1102); });
  /* signature + number */
  x.textAlign = 'left'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Ustoz', 220, 1206);
  x.strokeStyle = '#9AA8A2'; x.lineWidth = 2; x.beginPath(); x.moveTo(220, 1268); x.lineTo(720, 1268); x.stroke();
  x.fillStyle = '#12211B'; fs = 46; let tn = teacher || ''; x.font = 'italic ' + SER(600, fs); while (x.measureText(tn).width > 480 && fs > 30) { fs -= 2; x.font = 'italic ' + SER(600, fs); }
  const cut = (t) => { if (x.measureText(t).width <= 480) return t; while (t && x.measureText(t + '…').width > 480) t = t.slice(0, -1); return t.trim() + '…'; };
  if (x.measureText(tn).width <= 480) x.fillText(tn, 230, 1255);
  else { x.font = 'italic ' + SER(600, 26); const w = tn.split(' '); let one = w.shift(); while (w.length && x.measureText(one + ' ' + w[0]).width <= 480) one += ' ' + w.shift(); x.fillText(cut(one), 230, 1236); if (w.length) x.fillText(cut(w.join(' ')), 230, 1260); }
  x.textAlign = 'right'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Sertifikat raqami', W - 220, 1210);
  x.fillStyle = '#0F2A21'; x.font = SAN(800, 44); x.fillText(num, W - 220, 1262);
  x.textAlign = 'center'; x.fillStyle = '#9AA8A2'; x.font = SAN(500, 24); x.fillText(M.AREA[m.area] + ' · Huquqshunoslik', W / 2, 1290);
  return c;
}
/* the mock at the end of a map: its best result as the server knows it; more than one try: said so */
async function certScore(m, me) {
  const s = m.steps[m.steps.length - 1]; if (s.k !== 'mock') return null; await M.mockFeed(); let r = LS.json('mockbest:' + me.id, {})[s.m];
  if (!r) { const l = ((await rpc('s_profile', { p_token: tok() }).catch(() => ({}))).attempts || []).filter((a) => a.kind === 'mock' && a.material === s.m); if (l.length) r = { b: Math.max(...l.map((a) => a.score)), t: l[0].total, l: l[0].score, f: l[l.length - 1].score }; }
  return r && r.t ? [`${r.b}/${r.t}`, r.l < r.b || r.f < r.b ? 'eng yaxshi natija' : 'natija'] : null;
}
async function viewCert(id) {
  const from = location.hash, d = await loadHome(true); if (location.hash !== from) return;
  const m = d.maps.find((x) => x.id === id);
  if (!m) { location.hash = '#/s'; return; }
  const main = M.page({ title: 'Sertifikat', sub: m.title, back: '#/s/map/' + id, tabs: 'student' });
  if (m.done.length < m.steps.length) { main.append(h('div', { class: 'card empty' }, icon('lock'), h('h3', null, 'Sertifikat hali yopiq'), h('p', null, `Barcha ${m.steps.length} qadamni bajaring.`), h('a', { class: 'btn', href: '#/s/map/' + id }, 'Topshiriqqa qaytish'))); return; }
  M.loading(main);
  const c = await drawCert(m, d.me, d.teacher, m.cert, await certScore(m, d.me));
  const url = c.toDataURL('image/png'), ex = m.steps[m.steps.length - 1], runs = ex.k === 'mock' && M.examRuns(ex.m, ex.x);      // a task that ends with an exam: its answers and another try are one tap away; questions that are paused open neither. An exam that is running goes first, in whichever task
  const fname = `Sertifikat ${m.title} ${d.me.name}.png`.replace(/[\\/:*?"<>|]/g, '_');
  const dl = async () => {
    const blob = await new Promise((r) => c.toBlob(r, 'image/png')), f = new File([blob], fname, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Sertifikat' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = h('a', { href: URL.createObjectURL(blob), download: fname }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  fill(main, h('div', { class: 'card pad0' }, h('img', { src: url, alt: `Sertifikat: ${m.title}`, style: 'display:block;width:100%' })),
    h('div', { class: 'row' }, h('button', { class: 'btn gold grow big', onclick: dl }, icon('down', 's'), 'Yuklab olish (PNG)'), h('a', { class: 'btn ghost grow big', href: '#/s' }, 'Bosh sahifa')),
    ex.k === 'mock' && (runs || !m.paused) ? h('a', { class: 'btn soft block', id: 'certRes', style: 'margin-top:10px', href: `#/s/o/${m.id}/${m.steps.length - 1}`, onclick: () => M.snd('open') }, runs ? 'Imtihon davom etmoqda' : answersKept(ex.m, ex.x) ? 'Natija va javoblar' : 'Qayta topshirish') : null,
    h('p', { class: 'small muted center', style: 'margin-top:12px' }, `Sertifikat raqami: ${m.cert}`));
  if (!LS.get('certseen:' + m.cert)) { LS.set('certseen:' + m.cert, '1'); M.snd('cert'); M.confetti(); }
}

/* ------------------------------------------------------------ paper (scanned) results */
async function viewPaper() {
  const main = M.page({ title: 'Qog‘oz test natijalari', back: '#/s/profil', tabs: 'student' });
  M.loading(main);
  const list = await rpc('s_results', { p_token: tok() });
  if (!list.length) { fill(main, h('div', { class: 'card empty' }, icon('doc'), h('h3', null, 'Hali natija yo‘q'), h('p', null, 'Ustoz qog‘oz testni tekshirib, natijani e’lon qilganda shu yerda ko‘rinadi.'))); return; }
  fill(main, list.map((r) => {
    const mx = { 1: 0, 2: 0, 3: 0 }; for (const ch of r.areas || '') mx[ch]++;
    const grid = h('div', { class: 'agrid', style: 'margin-top:10px' });
    for (let i = 0; i < 35; i++) { const a = r.answers[i], k = r.key ? r.key[i] : null, okk = k ? a === k : null;
      grid.append(h('div', { class: 'ac ' + (a === '-' || a === '*' ? '' : okk === null ? '' : okk ? 'ok' : 'bad') }, h('small', null, i + 1), a === '-' ? '—' : a === '*' ? '×2' : a, k && a !== k ? h('small', null, '✓ ' + k) : null)); }
    const det = h('div', { class: 'hidden' }, grid, h('div', { class: 'agrid', style: 'margin-top:8px' }, Array.from({ length: 10 }, (_, i) => h('div', { class: 'ac ' + (r.open[i] === '1' ? 'ok' : 'bad') }, h('small', null, 36 + i), r.open[i] === '1' ? '✓' : '✗'))));
    return h('div', { class: 'card' }, h('div', { class: 'row between' }, h('div', null, h('h3', { style: 'margin:0' }, r.title), h('div', { class: 'small muted' }, M.fmtDate(r.date))),
        h('div', { class: 'center' }, h('b', { style: 'font-size:30px;letter-spacing:-.02em' }, r.total), h('span', { class: 'muted' }, ' / 45'))),
      h('div', { class: 'stat', style: 'margin-top:12px' }, h('div', null, h('b', null, r.rank != null ? `${r.rank}/${r.of}` : '—'), h('span', null, 'o‘rin')), h('div', null, h('b', null, r.avg), h('span', null, 'o‘rtacha')), h('div', null, h('b', null, r.best), h('span', null, 'eng yuqori'))),
      [1, 2, 3].map((a) => h('div', { class: 'skill', style: 'margin-top:12px' }, h('div', { class: 'row between' }, h('span', null, M.AREA[a]), h('span', { class: 'muted' }, `${r['a' + a]}/${mx[a]}`)), h('div', { class: 'prog' }, h('i', { style: `width:${mx[a] ? r['a' + a] / mx[a] * 100 : 0}%` })))),
      h('button', { class: 'btn soft block', style: 'margin-top:10px', onclick: (e) => { det.classList.toggle('hidden'); e.currentTarget.textContent = det.classList.contains('hidden') ? 'Javoblarni ko‘rish' : 'Yashirish'; } }, 'Javoblarni ko‘rish'), det);
  }));
}

M.on(/^s$/, viewHome, 'student');
M.on(/^s\/map\/([0-9a-f-]{36})$/, viewMap, 'student');
M.on(/^s\/tahlil$/, viewTahlil, 'student');
M.on(/^s\/xatolar$/, viewXato, 'student');
M.on(/^s\/reyting$/, viewRanking, 'student');
M.on(/^s\/profil$/, viewProfile, 'student');
M.on(/^s\/sert\/([0-9a-f-]{36})$/, viewCert, 'student');
M.on(/^s\/qogoz$/, viewPaper, 'student');
M.drawCert = drawCert; M.nextStep = nextStep; M.barChart = barChart;
})();
