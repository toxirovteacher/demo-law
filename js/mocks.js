/* DEMO-LAW · mock exams as a set: the hub (one bubble per mock, like the paper answer sheet), best scores, results by
   exam topic, and the topic drills. With fewer than HUB mocks nothing here shows and the home page keeps its cards.
   The server sends a student's newest 80 results only, so this device also remembers the best score of every mock. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const HUB = 4;
const isMock = (m) => m.area === 0 && m.steps.length === 1 && m.steps[0].k === 'mock';
const drillCode = (m) => { const x = m.steps.length ? /^mavzu-(\d)-(\d)$/.exec(m.steps[0].m) : null; return x ? `${x[1]}.${x[2]}` : null; };
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const tone = (pc) => (pc >= 80 ? 'g' : pc >= 50 ? 'y' : 'r');
const meId = () => M.meId();

/* ------------------------------------------------------------ the student's results per mock */
const bk = (id) => 'mockbest:' + id;
M.mockSeen = (who, mat, score, total, at) => {
  if (!who || !who.id || !mat) return;
  const d = LS.json(bk(who.id), {}), r = d[mat] || (d[mat] = { b: 0 }), t = Date.parse(at) || Date.now(), first = !(r.fa <= t);
  if (r.b === Math.max(r.b, score) && r.at >= t && r.t === total && !first) return;
  if (first) { r.f = score; r.fa = t; }                                   // the first try: later ones are helped by memory
  r.b = Math.max(r.b, score); r.t = total; if (!(r.at > t)) { r.l = score; r.at = t; }
  LS.put(bk(who.id), d);
};
/* the first, best and last score of every mock as the server knows them (database addition 006), once per visit: a new or cleaned
   phone has no notes of its own, and the profile lists only the newest results */
let fed = null;
M.mockFeed = async () => {
  const who = meId(); if (!(S.info && S.info.v >= 6) || !who || fed === who) return;
  const l = await rpc('s_mock_best', { p_token: M.sTok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }); if (!l) return; fed = who;
  const d = LS.json(bk(who), {}); for (const x of l) { const r = d[x.m] || (d[x.m] = { b: 0 }), la = Date.parse(x.la); r.b = Math.max(r.b, x.best); r.t = x.total; r.f = x.first; r.fa = Date.parse(x.fa); if (!(r.at > la)) { r.l = x.last; r.at = la; } } LS.put(bk(who), d);
};
M.mockMaps = (d) => d.maps.filter(isMock);
M.isMock = isMock; M.isDrill = (m) => !!drillCode(m);
M.hasHub = (d) => M.mockMaps(d).length >= HUB;
M.mockStats = (d, p) => {
  ((p && p.attempts) || []).filter((a) => a.kind === 'mock').forEach((a) => M.mockSeen(d.me, a.material, a.score, a.total, a.at));
  const best = LS.json(bk(d.me.id), {});
  return M.mockMaps(d).map((m, i) => { const s = m.steps[0], r = best[s.m], x = /(\d{1,3})\s*$/.exec(m.title);
    return { map: m, mat: s.m, n: x ? +x[1] : i + 1, best: r ? r.b : null, last: r ? r.l : null, first: r && r.fa ? r.f : null, fa: r ? r.fa || 0 : 0, total: r ? r.t : 45, at: r ? r.at : 0, run: !!LS.json(M.exKey('mock', s.m, s.x), null) && !M.examWaits(s.m, s.x), wait: M.examWaits(s.m, s.x), done: !!r || m.done.length > 0 };
  }).sort((a, b) => a.n - b.n);
};
const nextMock = (st) => st.find((x) => x.wait && !x.map.paused) || st.find((x) => x.run && !x.map.paused) || st.find((x) => !x.done && !x.map.paused) || null;
const goLabel = (x) => (x.wait ? `Yuborish: ${x.map.title}` : x.run ? `Davom ettirish: ${x.map.title}` : `Boshlash: ${x.map.title}`);

/* results by exam topic: every mock scored on this device (kept at hand-in) and the topic drills */
M.topicStats = (p) => {
  const t = {}, add = (c, ok, of) => { const x = (t[c] = t[c] || [0, 0]); x[0] += ok; x[1] += of; };
  for (const r of LS.json('mockar:' + meId(), [])) for (const [c, [ok, of]] of Object.entries(r.codes || {})) add(c, ok, of);
  for (const a of (p && p.attempts) || []) { const x = /^mavzu-(\d)-(\d)$/.exec(a.material || ''); if (x && a.kind === 'exercise') add(`${x[1]}.${x[2]}`, a.score, a.total); }
  return t;
};
const drills = (d) => { const o = {}; d.maps.forEach((m) => { const c = drillCode(m); if (c) o[c] = m; }); return o; };
/* the exam programme with the student's result on every topic; weak ones link to their drill */
M.topicCard = (d, p) => {
  const t = M.topicStats(p), dr = drills(d); if (!Object.keys(t).length) return null;
  const weak = Object.keys(t).filter((c) => t[c][1] >= 4 && pct(...t[c]) < 60).sort((a, b) => pct(...t[a]) - pct(...t[b]));
  return h('section', { class: 'card', id: 'tl-mavzu' }, h('h2', { class: 'tpc-t' }, 'Imtihon mavzulari'),
    h('p', { class: 'muted small' }, weak.length ? `Eng ko‘p ball yo‘qotayotgan mavzu: ${M.TOPIC[weak[0]]}.` : 'Mock va mavzu mashqlaridagi to‘g‘ri javoblaringiz.'),
    M.topicRows(t, (c) => (dr[c] ? h('a', { class: 'tpc-a', href: '#/s/map/' + dr[c].id }, 'Mashq qilish') : null)));
};

/* ------------------------------------------------------------ home block */
M.mockHome = (d, p) => {
  const st = M.mockStats(d, p), taken = st.filter((x) => x.done), nx = nextMock(st), best = Math.max(0, ...st.map((x) => x.best || 0));
  return h('section', { class: 'card mhome' },
    h('div', { class: 'dsk-h' }, h('h2', null, 'Mock imtihonlar'), h('a', { href: '#/s/mocklar' }, 'Hammasini ko‘rish', icon('next', 's'))),
    h('a', { class: 'mh-sheet', href: '#/s/mocklar', 'aria-label': `${st.length} ta mock, ${taken.length} tasi topshirilgan`, onclick: () => M.snd('open') },
      st.map((x) => h('i', { class: x.best != null ? tone(pct(x.best, x.total)) : x.done ? 'g' : x.run || x.wait ? 'run' : '' }, x.n))),
    h('p', { class: 'mh-n' }, h('b', null, `${taken.length}/${st.length}`), ' topshirildi', best ? [' · eng yaxshi natija ', h('b', null, `${best}/45`)] : null),
    nx ? h('a', { class: 'btn big block', href: `#/s/o/${nx.map.id}/0`, onclick: () => M.snd('open') }, icon('play', 's'), goLabel(nx)) : null);
};
/* topic drills on the home page: one line per topic instead of a big card */
M.drillHome = (d, p) => {
  const dr = drills(d), codes = Object.keys(dr).sort(); if (!codes.length) return null;
  const t = {}; for (const a of (p && p.attempts) || []) if (a.kind === 'exercise') { const x = (t[a.material] = t[a.material] || [0, 0]); x[0] += a.score; x[1] += a.total; }
  return h('section', { class: 'card drl' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Mavzu mashqlari'), h('span', { class: 'small muted' }, 'javob darhol tekshiriladi')),
    codes.map((c) => { const m = dr[c], r = t[m.steps[0].m], done = m.done.length;
      return h('a', { class: 'drl-r', href: '#/s/map/' + m.id, onclick: () => M.snd('open') }, h('i', null, c), h('span', null, h('b', null, M.TOPIC[c] || m.title), h('small', null, `${done}/${m.steps.length} to‘plam`)),
        r ? h('em', { class: tone(pct(...r)) }, pct(...r) + '%') : null, icon('next', 's')); }));
};

/* ------------------------------------------------------------ hub */
const bubble = (x) => { const pc = x.best == null ? 0 : pct(x.best, x.total);
  return h('a', { class: 'mb' + (x.best != null ? ' ' + tone(pc) : x.done ? ' g' : '') + (x.run || x.wait ? ' run' : ''), href: `#/s/o/${x.map.id}/0`, onclick: () => M.snd('open'),
    'aria-label': `${x.map.title}: ${x.wait ? 'yuborilmagan' : x.run ? 'boshlangan' : x.best != null ? `eng yaxshi natija ${x.best}/${x.total}` : x.done ? 'topshirilgan' : 'hali ishlanmagan'}` },
    h('span', { style: `--p:${x.best != null ? pc : x.done ? 100 : 0}` }, h('b', null, x.n)), h('small', null, x.wait ? 'yuboring' : x.run ? 'davom' : x.best != null ? x.best : '')); };
async function viewMocks() {
  const main = M.page({ title: 'Mock imtihonlar', sub: '45 topshiriq · 90 daqiqa', back: '#/s', tabs: 'student' });
  M.loading(main);
  const [d, p] = await Promise.all([M.loadHome(), rpc('s_profile', { p_token: M.sTok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }), M.mockFeed()]);
  const st = M.mockStats(d, p), nx = nextMock(st), res = st.filter((x) => x.best != null);
  if (!st.length) { fill(main, h('div', { class: 'card empty' }, icon('clock'), h('h3', null, 'Hali mock imtihon yo‘q'), h('p', null, 'Ustoz mock imtihonni e’lon qilganda shu yerda paydo bo‘ladi.'))); return; }
  const recent = res.slice().sort((a, b) => a.at - b.at).slice(-10), avg = res.length ? Math.round(res.slice().sort((a, b) => b.at - a.at).slice(0, 5).reduce((s, x) => s + x.last / x.total, 0) / Math.min(5, res.length) * 45) : null;
  const tries = st.filter((x) => x.first != null).sort((a, b) => b.fa - a.fa).slice(0, 3).map((x) => x.first), lo = Math.min(...tries), hi = Math.max(...tries);
  fill(main,
    h('section', { class: 'card mhub' },
      h('div', { class: 'mhub-n' }, h('div', null, h('b', null, st.filter((x) => x.done).length, h('i', null, '/' + st.length)), h('span', null, 'topshirildi')),
        h('div', null, h('b', null, res.length ? Math.max(...res.map((x) => x.best)) : '—', res.length ? h('i', null, '/45') : null), h('span', null, 'eng yaxshi')),
        h('div', null, h('b', null, avg == null ? '—' : avg, avg == null ? null : h('i', null, '/45')), h('span', null, res.length > 1 ? `oxirgi ${Math.min(5, res.length)} ta o‘rtacha` : 'o‘rtacha'))),
      h('div', { class: 'mgrid', role: 'list' }, st.map((x) => h('div', { role: 'listitem' }, bubble(x)))),
      h('p', { class: 'mleg' }, [['g', '36–45 ball'], ['y', '23–35 ball'], ['r', '22 ballgacha']].map(([c, t]) => h('span', null, h('i', { class: c }), t))),
      tries.length === 3 ? h('p', { class: 'mrng', id: 'mockRange' }, 'Oxirgi uchta mockni birinchi urinishda: ', h('b', null, lo === hi ? `${lo} ta to‘g‘ri` : `${lo}–${hi} ta to‘g‘ri`), '. Imtihon balli savollarning qiyinligiga ham bog‘liq. ', h('a', { href: '#/qollanma' }, 'Ball qanday hisoblanadi?')) : null,
      nx ? h('a', { class: 'btn big block', id: 'mockNext', href: `#/s/o/${nx.map.id}/0`, onclick: () => M.snd('open') }, icon('play', 's'), goLabel(nx)) : h('p', { class: 'ok-msg', style: 'margin:0' }, 'Barcha mock imtihonlarni topshirdingiz. Natijani yaxshilash uchun istalganini qayta ishlang.')),
    recent.length > 1 ? h('section', { class: 'card' }, h('h2', { class: 'tpc-t' }, 'Oxirgi natijalar'), h('div', { class: 'cwrap' }, M.barChart(recent.map((x) => x.last), { max: 45, labels: recent.map((x) => '№' + x.n), color: 'var(--brand)', h: 110 }))) : null,
    M.topicCard(d, p));
}
M.on(/^s\/mocklar$/, viewMocks, 'student');
})();
