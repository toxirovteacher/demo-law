/* DEMO-LAW · the sample class (#/namuna…): a teacher looks around without signing up. The real pages of the cabinet with a
   made-up class that is worked out here, in the browser. Nothing goes to the server, nothing stays on the device.
   How it holds together: the sample's token is M.DEMO, and M.rpc answers every call that carries it from here (core.js);
   its sign-in and choices live in M.demo.mem; what the pages keep in memory (M.S) is put aside on entering and back on leaving. */
(function () {
'use strict';
const { h, fill, icon, S } = M;
const DAY = 864e5, GR = ['Huquq-1', 'Huquq-2'], TEACHER = 'Aziz Karimov';
/* name, group, avatar, how strong (0–100), most days in a row, last seen (hours), mocks taken */
const PEOPLE = [['Valiyev Ali', 0, 'a1', 78, 4, 2, 3], ['Karimova Aziza', 0, 'a12', 93, 30, 1, 4], ['Rahimov Jasur', 0, 'a3', 64, 1, 26, 2], ['Usmonova Dilnoza', 0, 'a5', 86, 14, 4, 3], ['Qodirov Sardor', 0, 'a9', 47, 1, 74, 1],
  ['Ergasheva Madina', 0, 'a7', 71, 3, 6, 2], ['Tursunov Bekzod', 0, 'a2', 55, 1, 210, 1], ['Hamidova Nilufar', 0, 'a8', 82, 7, 3, 3], ['Sobirov Doston', 1, 'a4', 69, 2, 5, 2], ['Yo‘ldosheva Sevara', 1, 'a11', 89, 14, 1, 3],
  ['Nazarov Otabek', 1, 'a6', 58, 1, 22, 1], ['Islomova Zarina', 1, 'a10', 76, 3, 7, 2], ['Mirzayev Shoxrux', 1, 'a3', 42, 1, 190, 1], ['Rustamova Kamola', 1, 'a13', 80, 7, 2, 2]];
/* the same numbers every time: a small generator with a fixed start */
const rnd = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const ABCD = 'ABCD', KEY = (() => { const r = rnd(2027); return Array.from({ length: 35 }, () => ABCD[Math.floor(r() * 4)]).join(''); })(), AREAS = '1'.repeat(12) + '2'.repeat(12) + '3'.repeat(11) + '1112223333';   // a made-up key: it belongs to no real test
const iso = (ms) => new Date(ms).toISOString(), dayOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const OPEN = ['3', '15', '2', '30', '5', '7', '10', '18', '6', '12'];      // made-up written answers, also of no real test
/* one answer sheet for somebody who knows `skill` percent */
function sheet(skill, seed) {
  const r = rnd(seed); let answers = '', open = '';
  for (let i = 0; i < 35; i++) answers += r() * 100 < skill ? KEY[i] : r() < .06 ? '-' : ABCD[(ABCD.indexOf(KEY[i]) + 1 + Math.floor(r() * 3)) % 4];
  for (let i = 0; i < 10; i++) open += r() * 100 < skill - 8 ? '1' : '0';
  const a = [0, 0, 0, 0]; let mcq = 0, open_ok = 0;
  for (let i = 0; i < 35; i++) if (answers[i] === KEY[i]) { mcq++; a[AREAS[i]]++; }
  for (let i = 0; i < 10; i++) if (open[i] === '1') { open_ok++; a[AREAS[35 + i]]++; }
  return { answers, open, mcq, open_ok, total: mcq + open_ok, a1: a[1], a2: a[2], a3: a[3] };
}
function make() {
  const now = Date.now(), dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }, daysAgo = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() - n); return d.getTime(); }, today = dayStart(now);
  const people = PEOPLE.map(([name, g, avatar, skill, best, ago, mocks], i) => {
    const id = String(10001 + i), r = rnd(77 + i * 13);
    let seen = now - ago * 36e5; if (new Date(seen).getHours() < 9) seen = dayStart(seen) - (2.5 + r() * 2) * 36e5;   // nobody studies at night
    const base = dayStart(seen), days = []; for (let d = 0; d < best; d++) days.push(d);                              // the days in a row end at the last visit
    for (let d = best + 1 + Math.floor(r() * 2); days.length < best + 4 + skill / 12 && d < 36; d += 1 + Math.ceil(r() * 3)) days.push(d);   // before them some single days
    const at = [0, 3, 6, 9].slice(0, mocks).map((k) => Math.min(k, days.length - 1));                                 // the visits on which a mock was written
    const secs = days.map((_, k) => (at.includes(k) ? 3300 + Math.floor(r() * 1900) : 0));
    const visits = days.map((d, k) => { const last = k ? daysAgo(base, d) + (17 + r() * 4) * 36e5 : seen; return { day: dayOf(last), first: iso(last - secs[k] * 1e3 - (12 + r() * 20) * 6e4), last: iso(last), n: 1 + Math.floor(r() * 3) }; });
    const sheets = at.map((_, k) => sheet(Math.min(96, skill - 9 + k * 4), 500 + i * 31 + k)).sort((x, y) => y.total - x.total);   // newest first, and practice helps
    const attempts = at.map((v, k) => { const s = sheets[k]; return { id: `${id}-${k}`, kind: 'mock', material: 'mock-1', section: 'mock', score: s.total, total: 45, secs: secs[v], at: iso(Date.parse(visits[v].last) - 4 * 6e4), title: 'Mock test 1', mtitle: 'Mock test 1',
      answers: [...s.answers].map((a, q) => [q + 1, a === '-' ? '' : a, a === KEY[q], KEY[q]]).concat([...s.open].map((o, q) => [36 + q, o === '1' ? OPEN[q] : q % 2 ? String(+OPEN[q] + 1) : '', o === '1', OPEN[q]])) }; });
    const first = attempts[mocks - 1], xp = 50 + [[3, 5], [7, 10], [14, 15], [30, 20]].reduce((s, [n, x]) => s + (best >= n ? x : 0), 0);   // as on the server: 50 for the mock, presents for days in a row
    return { id, name, group: GR[g], avatar, active: true, phone: '', pw: true, code: null, trial: false, created: iso(now - 40 * DAY), seen: iso(seen), xp, steps: 1, cur: Math.round((today - base) / DAY) <= 1 ? best : 0, best, n: 2, tries: mocks,
      avg: Math.round(attempts.reduce((s, a) => s + a.score, 0) / (45 * mocks) * 100), visits, attempts, total: visits.length, info: `${attempts[0].score}/45`, opened: iso(Date.parse(first.at) - first.secs * 1e3 - 6e4), done: first.at };
  });
  for (const p of people) p.place = 1 + people.filter((x) => x.group === p.group && x.xp > p.xp).length;
  const tests = [['n2', 'Qog‘oz test 2', 3, 2], ['n1', 'Qog‘oz test 1', 17, -4]].map(([id, title, ago, more], k) => {
    const at = now - ago * DAY, rows = people.filter((_, i) => (i + k * 5) % 7 !== 6).map((p) => Object.assign({ id: p.id, name: p.name, group: p.group, at: iso(at) }, sheet(PEOPLE[+p.id - 10001][3] + more, 900 + k * 100 + +p.id))).sort((a, b) => b.total - a.total || b.mcq - a.mcq || a.name.localeCompare(b.name, 'uz'));
    return { id, title, date: dayOf(at), key: KEY, open: [], areas: AREAS, released: true, released_at: iso(at), show_key: true, n: rows.length, avg: +(rows.reduce((s, r) => s + r.total, 0) / rows.length).toFixed(1), rows };
  });
  return { people, tests, now };
}

const on = (p, d) => p.visits.find((v) => v.day === d), brief = (p) => { const { visits, attempts, info, opened, done, total, cur, best, ...x } = p; return Object.assign(x, { streak: cur }); };
const ANSWER = {
  t_overview: (d) => ({ students: d.people.length, no_pw: 0, groups: GR.map((g) => ({ group: g, n: d.people.filter((p) => p.group === g).length })), today: d.people.filter((p) => on(p, M.today())).length, maps: 1, attempts: d.people.flatMap((p) => p.attempts).filter((a) => Date.parse(a.at) > d.now - 7 * DAY).length }),
  t_students: (d) => d.people.map(brief),
  t_ranking: (d, a) => { const l = d.people.filter((p) => p.group === a.p_group).sort((x, y) => y.xp - x.xp || x.name.localeCompare(y.name, 'uz')); return l.map((p) => ({ id: p.id, name: p.name, xp: p.xp, avatar: p.avatar, rank: p.place })); },
  t_student: (d, a) => { const p = d.people.find((x) => x.id === a.p_id); if (!p) throw refuse('not_found');
    return { me: Object.assign(brief(p), { kind: 'student', streak: { cur: p.cur, best: p.best, total: p.total } }), maps: [{ id: 'm1', title: 'Mock test 1', total: 1, done: 1, steps: [{ t: 'Mock test 1', opened: p.opened, done: p.done, info: p.info }] }], attempts: p.attempts, visits: p.visits,
      paper: d.tests.slice().reverse().flatMap((t) => t.rows.filter((r) => r.id === p.id).map((r) => ({ title: t.title, date: t.date, total: r.total, mcq: r.mcq, open: r.open_ok }))) }; },
  t_activity: (d) => ({ days: Array.from({ length: 14 }, (_, i) => { const day = dayOf(d.now - (13 - i) * DAY); return { day, n: d.people.filter((p) => on(p, day)).length }; }),
    today: d.people.filter((p) => on(p, M.today())).map((p) => { const v = on(p, M.today()); return { id: p.id, name: p.name, group: p.group, kind: 'student', first: v.first, last: v.last, n: v.n }; }).sort((x, y) => y.last.localeCompare(x.last)),
    away: d.people.filter((p) => Date.parse(p.seen) < d.now - 7 * DAY).map((p) => ({ id: p.id, name: p.name, group: p.group, phone: '', seen: p.seen })).sort((x, y) => x.seen.localeCompare(y.seen)),
    feed: d.people.flatMap((p) => p.attempts.map((a) => ({ type: 'mock', at: a.at, id: p.id, name: p.name, group: p.group, score: a.score, total: 45, title: a.title }))).sort((x, y) => y.at.localeCompare(x.at)) }),
  t_tests: (d) => d.tests.map(({ rows, ...t }) => t),
  t_results: (d, a) => (d.tests.find((t) => t.id === a.p_test) || { rows: [] }).rows,
};
const refuse = (code) => { const e = new Error(code); e.code = code; return e; };
M.demoCall = async (fn, args) => { if (!M.demo || !Object.prototype.hasOwnProperty.call(ANSWER, fn)) { if (M.demo) box(); throw refuse('demo'); } return JSON.parse(JSON.stringify(ANSWER[fn](M.demo.data, args))); };

/* ------------------------------------------------------------ in and out */
const HERE = [['t', 'grid', 'Umumiy'], ['t/oquvchilar', 'users', 'O‘quvchilar'], ['t/reyting', 'trophy', 'Reyting'], ['t/faollik', 'activity', 'Faollik'], ['t/qogoz', 'scan', 'Qog‘oz test']], KEEP = ['tme', 'students', 'tests', 'results', 'mat', 'addKeep'];
M.demoHas = (path) => HERE.some(([p]) => p === path) || PEOPLE.some((_, i) => path === 't/oquvchi/' + (10001 + i));
M.demoSwitch = (want) => {
  if (want && !M.demo) { const kept = {}; for (const k of KEEP) kept[k] = S[k]; M.demo = { mem: new Map([['t', M.DEMO]]), data: make(), kept }; Object.assign(S, { students: null, tests: null, results: {}, mat: {}, addKeep: null }); }
  else if (!want && M.demo) { const { kept } = M.demo; M.demo = null; for (const k of KEEP) S[k] = kept[k]; setTimeout(() => M.Q.flush(), 0); }
  if (want) S.tme = { role: 'teacher', name: TEACHER, no: 0, owner: false };
  document.title = want ? 'Namuna sinf — DEMO-LAW' : /^Namuna sinf/.test(document.title) ? 'DEMO-LAW — Huquqshunoslik' : document.title;
};
M.demoNav = () => {
  const cur = location.hash.replace(/^#\/?/, '').replace(/\?.*$/, '').replace(/^namuna/, 't'), is = (p) => cur === p || (p === 't/oquvchilar' && cur.startsWith('t/oquvchi/'));
  const nav = h('nav', { class: 'tnav', 'aria-label': 'Namuna sinf bo‘limlari' }, HERE.map(([p, ic, l]) => h('a', { href: '#/' + p.replace(/^t/, 'namuna'), class: is(p) ? 'on' : '' }, icon(ic), l)));
  setTimeout(() => { const a = nav.querySelector('.on'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  const f = document.createDocumentFragment(); f.append(h('div', { class: 'demobar' }, h('p', null, h('b', null, 'Namuna: '), 'hammasi o‘ylab topilgan'), h('a', { href: '#/ustozlar' }, 'Chiqish')), nav); return f;
};

/* the first page of the sample: where to look, and how to get an own class */
const how = () => { const w = M.askTeacher('Telegramda kabinet so‘rash'); return M.sale() ? h('a', { class: 'btn block', href: '#/boshlash' }, 'Bepul boshlash') : w ? h('a', { class: 'btn block', href: w.href, target: w.target, rel: w.rel }, w.t) : h('p', { class: 'muted', style: 'margin-bottom:0' }, 'Kabinetni ' + M.whoOpens()); };
const start = M.startCard; M.startCard = (o) => (M.demo ? tour() : start(o));
const tour = () => h('section', { class: 'card', id: 'demoTour' }, h('h2', null, 'Nimani ko‘rish mumkin'), h('ol', { class: 'steps3' }, [['O‘quvchining har bir javobi', 'oquvchi/10002'], ['Qog‘oz test natijalari jadvali', 'qogoz'], ['Guruh reytingi', 'reyting']].map(([t, to], i) => h('li', null, h('a', { href: '#/namuna/' + to }, h('i', null, 'ABC'[i]), h('span', null, h('b', null, t)), icon('next', 's'))))), h('div', { style: 'margin-top:14px' }, how()));

/* ------------------------------------------------------------ a button that needs an own class */
let shown = null;
function box() {
  if (shown) return;
  shown = M.modal({ title: 'Bu namuna sinf', onClose: () => { shown = null; }, body: h('div', { id: 'demoBox' }, h('p', { style: 'margin-top:0' }, 'Bu tugma o‘z kabinetingizda ishlaydi: o‘quvchilaringizni qo‘shasiz, kirish kartalarini chop etasiz, testni telefon bilan tekshirasiz.'),
    how()) });
}
/* everything that would change something is stopped here; looking, choosing and the two downloads go through */
const elsewhere = (a) => a.matches('a[href^="#/namuna"]') && !M.demoHas(a.getAttribute('href').slice(2).replace(/\?.*$/, '').replace(/^namuna/, 't'));   // a part of the cabinet the sample does not have
const FREE = '.chip, .xbtn, .iconbtn, #imgBtn, #csvBtn, .demobar a, #demoBox a, #demoTour a, .modal .mf .btn:not(.danger)';
document.addEventListener('click', (e) => {
  if (!M.demo || !(e.target instanceof Element)) return; const el = e.target.closest('button, label.switch, input[type="checkbox"], a');
  if (!el || !el.closest('#app, .modal') || (el.matches('a') ? !elsewhere(el) && !el.matches('a[href^="tel:"]') : false) || el.matches(FREE)) return; e.preventDefault(); e.stopPropagation(); box();
}, true);
})();
