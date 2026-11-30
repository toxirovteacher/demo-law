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
    setTimeout(() => { M.snd('streak'); M.vib([30, 50, 30]); M.toast(`🔥 ${g[0]} kun ketma-ket! Sovg‘a: +${g[1]} XP va yangi avatar`, 'ok'); M.confetti(); }, 500);
  }
  LS.put('gifts:' + d.me.id, d.gifts);
  return d;
}
M.loadHome = loadHome;
const stateOf = (m) => (m.done.length >= m.steps.length ? 'done' : m.done.length ? 'go' : 'new');
const BADGE = { new: ['new', 'Yangi'], go: ['go', 'Jarayonda'], done: ['done', 'Tugallangan'] };
const nextStep = (m) => { for (let i = 0; i < m.steps.length; i++) if (!m.done.includes(i)) return i; return m.steps.length; };

/* ------------------------------------------------------------ home */
async function viewHome() {
  const main = M.page({ title: S.info.brand || 'DEMO-LAW', sub: 'Huquqshunoslik', tabs: 'student' });
  M.loading(main);
  const d = await loadHome(true);
  const me = d.me, lv = M.level(me.xp);
  const guest = me.kind === 'guest';
  const daysLeft = guest && me.until ? Math.max(0, Math.ceil((new Date(me.until) - Date.now()) / 864e5)) : null;
  fill(main,
    h('div', { class: 'hello-row' }, h('a', { href: '#/s/profil', 'aria-label': 'Profil' }, M.ava(me.avatar, me.xp)),
      h('div', null, h('h1', null, `Salom, ${firstName(me.name)}!`), h('p', null, guest ? `Mehmon · ${daysLeft} kun qoldi` : `${me.group || 'Guruhsiz'} · ID ${me.id}`))),
    h('div', { class: 'rankcard' },
      guest ? h('div', null, h('div', { class: 'big' }, 'Mehmon'), h('div', { class: 'sub' }, 'Hamma uchun ochilgan xaritalar. Guruhga qo‘shilish uchun ustozga yozing.'))
        : h('div', null, h('div', { class: 'big' }, `${me.rank || 1}-o‘rin`, h('small', null, `/ ${me.of || 1}`)),
          h('div', { class: 'sub' }, me.gap ? `Keyingi o‘ringa ${me.gap} XP qoldi` : (me.of > 1 ? 'Guruhda birinchisiz — shunday davom eting!' : 'Guruh reytingi'))),
      h('div', { class: 'xp' }, h('b', null, me.xp + ' XP'), h('span', null, lv.name)),
      h('div', { class: 'meta' }, h('span', null, '🔥 ', me.streak.cur, ' kun ketma-ket'), h('span', null, 'Bu hafta: ', me.streak.week, ' kun'), h('span', null, 'Rekord: ', me.streak.best))),
    d.paper ? h('a', { class: 'card row nw', href: '#/s/qogoz', style: 'text-decoration:none;color:var(--ink)' }, icon('doc'), h('div', { class: 'grow' }, h('b', null, 'Qog‘oz test natijalari'), h('div', { class: 'small muted' }, `${d.paper} ta natija e’lon qilingan`)), icon('next')) : null);
  if (!d.maps.length) {
    main.append(h('div', { class: 'card empty' }, icon('map'), h('h3', null, 'Hali topshiriq yo‘q'), h('p', null, 'Ustoz xarita e’lon qilganda shu yerda paydo bo‘ladi.')));
    return;
  }
  for (const a of [1, 2, 3, 0]) {
    const ms = d.maps.filter((m) => m.area === a); if (!ms.length) continue;
    const done = ms.filter((m) => stateOf(m) === 'done').length;
    main.append(h('div', { class: 'sec-h' }, h('h2', null, M.AREA[a]), h('span', null, `${done}/${ms.length} tugallangan`)),
      h('div', { class: 'maps' }, ms.map(mapCard)));
  }
}
function mapCard(m) {
  const st = stateOf(m), [bc, bl] = BADGE[st], pct = Math.round(m.done.length / m.steps.length * 100);
  const href = st === 'done' ? `#/s/sert/${m.id}` : `#/s/map/${m.id}`;
  return h('a', { class: 'mapcard', href, onclick: () => M.snd('open') },
    h('div', { class: 'ban bn-' + (m.banner || 'emerald') }, h('span', { class: 'area' }, M.AREA_S[m.area]), h('span', { class: 'badge ' + bc }, bl),
      M.svgEl(`<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${M.ICONS[m.area ? 'scale' : 'clock']}</svg>`)),
    h('div', { class: 'bd' }, h('h3', null, m.title), m.note ? h('p', null, m.note) : null,
      m.draft ? h('span', { class: 'draftnote' }, icon('info', 's'), 'Ustoz tekshiruvida') : null,
      h('div', { class: 'prog' + (st === 'done' ? ' gold' : '') }, h('i', { style: `width:${pct}%` })),
      h('div', { class: 'foot' }, h('small', null, `${m.done.length}/${m.steps.length} qadam · ${m.xp} XP har qadam`),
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
  const d = await loadHome();
  const m = d.maps.find((x) => x.id === id);
  if (!m) { M.toast(M.MSG.not_found, 'bad'); location.hash = '#/s'; return; }
  const main = M.page({ title: m.title, sub: M.AREA_S[m.area], back: '#/s', tabs: 'student' });
  const n = m.steps.length, cur = nextStep(m), finished = cur >= n;
  main.append(h('div', { class: 'jhead bn-' + (m.banner || 'emerald') },
    h('span', { class: 'badge', style: 'background:rgba(255,255,255,.92);color:#10261E' }, BADGE[stateOf(m)][1]),
    h('h1', null, m.title), m.note ? h('p', null, m.note) : null,
    h('div', { class: 'prog' }, h('i', { style: `width:${Math.round(m.done.length / n * 100)}%` })),
    h('div', { class: 'row between', style: 'margin-top:8px' }, h('small', null, `${m.done.length}/${n} qadam`), h('small', null, `har qadam ${m.xp} XP`))),
    m.draft ? h('div', { class: 'proof' }, icon('info'), h('div', null, 'Bu materialdagi tushuntirish va savollar ustoz tekshiruvida. Qonun matnlari o‘zgarishsiz keltirilgan.')) : null);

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
      M.snd('open'); stepSheet(m, i, done);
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
}
function stepSheet(m, i, done) {
  const s = m.steps[i], [ic, kl] = M.KIND[s.k] || ['book', 'Dars'];
  const open = h('a', { class: 'btn grow', href: `#/s/o/${m.id}/${i}` }, icon('play', 's'), done ? 'Qayta ochish' : 'Ochish');
  const mark = h('button', { class: 'btn soft grow', disabled: done }, done ? 'Bajarilgan' : 'Bajardim');
  const sh = M.modal({ title: `${i + 1}-qadam`, sheet: true, body: [
    h('div', { class: 'sheet-step' }, h('div', { class: 'kind' }, icon(ic)), h('div', null, h('h3', { style: 'margin:0' }, s.t), h('div', { class: 'muted small' }, `${kl} · +${m.xp} XP`))),
    h('div', { class: 'proof' }, icon(done ? 'check' : 'info'), h('div', null, done ? 'Bu qadam bajarilgan. Takrorlash uchun yana ochishingiz mumkin.' : PROOF[s.k] || PROOF.lesson))],
    foot: [mark, open] });
  mark.onclick = async () => {
    M.busy(mark, true, '');
    try {
      const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: i, p_done: true, p_info: null });
      sh.close(); S.home = null; M.celebrate(r.gain, r.finished);
      if (r.finished) setTimeout(() => { location.hash = `#/s/sert/${m.id}`; }, 1300); else M.route(true);
    } catch (e) {
      M.busy(mark, false, 'Bajardim');
      if (e.code === 'need_proof') { M.snd('no'); M.vib(50); M.toast(PROOF[s.k] || M.MSG.need_proof, 'bad'); }
      else M.toast(M.msgOf(e), 'bad');
    }
  };
}

/* ------------------------------------------------------------ ranking */
async function viewRanking() {
  const main = M.page({ title: 'Reyting', sub: 'Guruh bo‘yicha XP', tabs: 'student' });
  M.loading(main);
  const r = await rpc('s_ranking', { p_token: tok() });
  if (!r.group && !r.rows.length) { fill(main, h('div', { class: 'card empty' }, icon('trophy'), h('h3', null, 'Reyting guruh o‘quvchilari uchun'), h('p', null, 'Mehmonlar reytingda qatnashmaydi. Guruhga qo‘shilish uchun ustozga yozing.'))); return; }
  const rows = r.rows, top = rows.slice(0, 3);
  const pod = (x, cls) => x ? h('div', { class: 'p ' + cls }, M.ava(x.avatar, x.xp, x.rank === 1 ? 'l' : ''), h('div', { class: 'nm' }, x.name, x.me ? ' (siz)' : ''), h('div', { class: 'xp' }, x.xp + ' XP'), h('div', { class: 'st' }, x.rank)) : h('div');
  fill(main, h('div', { class: 'sec-h', style: 'margin-top:4px' }, h('h2', null, r.group || 'Guruhsiz'), h('span', null, `${rows.length} o‘quvchi`)),
    rows.some((x) => x.xp > 0) ? h('div', { class: 'podium' }, pod(top[1], 'p2'), pod(top[0], 'p1'), pod(top[2], 'p3')) : h('div', { class: 'card small muted center' }, 'Hali hech kim XP to‘plamagan. Birinchi qadamni siz qo‘ying!'),
    h('div', { class: 'rlist' }, rows.map((x) => h('div', { class: 'rrow' + (x.me ? ' me' : '') }, h('span', { class: 'pl' }, x.rank), M.ava(x.avatar, x.xp, 's'), h('span', { class: 'nm' }, x.name), x.me ? h('span', { class: 'badge new', style: 'flex:none' }, 'siz') : null, h('span', { class: 'xp' }, x.xp + ' XP')))),
    h('p', { class: 'small muted center', style: 'margin-top:14px' }, 'Bir xil XP to‘plaganlar bir o‘rinni bo‘lishadi.'));
}

/* ------------------------------------------------------------ small SVG charts */
function barChart(vals, { max = 100, labels = [], suffix = '', color = 'var(--brand)', h: HH = 150 } = {}) {
  const n = Math.max(vals.length, 1), W = 320, bw = Math.min(28, (W - 20) / n - 6);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${HH + 24}" role="img">`;
  [0, .5, 1].forEach((k) => { const y = 8 + (1 - k) * HH; s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/>`; });
  vals.forEach((v, i) => {
    const x = 10 + i * ((W - 20) / n) + ((W - 20) / n - bw) / 2, bh = Math.max(3, v / max * HH), y = 8 + HH - bh;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${color}"/><text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle">${Math.round(v)}${suffix}</text>`;
    if (labels[i]) s += `<text x="${x + bw / 2}" y="${HH + 22}" text-anchor="middle">${M.esc(labels[i])}</text>`;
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
    <circle cx="${X(points[points.length - 1][0])}" cy="${Y(points[points.length - 1][1])}" r="5" fill="var(--gold-b)"/><text x="${W - 12}" y="${Y(points[points.length - 1][1]) - 10}" text-anchor="end">${points[points.length - 1][1]} XP</text></svg>`);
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
      h('div', { class: 'lvlbar' }, h('div', { class: 'row between' }, h('span', null, `${me.xp} XP`), h('span', null, lv.to ? `${lv.to} XP — keyingi daraja` : 'Eng yuqori daraja')), h('div', { class: 'prog gold' }, h('i', { style: `width:${pct}%` })))),
    h('div', { class: 'kpis', style: 'margin:18px 0 14px' }, [[me.xp, 'XP'], [me.streak.cur, 'seriya'], [me.streak.best, 'rekord'], [me.streak.total, 'jami kun']].map(([b, s]) => h('div', null, h('b', null, b), h('span', null, s)))),
    h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, 'Seriya sovg‘alari'), h('span', { class: 'small muted' }, `Bu hafta: ${me.streak.week} kun`)),
      h('p', { class: 'small muted', style: 'margin:4px 0 12px' }, 'Ketma-ket kunlar rekordi 3, 7, 14, 30 va 60 kunga yetganda — bir martalik XP va maxsus avatar.'),
      h('div', { class: 'gifts' }, M.GIFTS.map(([d, x, a]) => h('div', { class: 'gift' + (gifts.has(d) ? ' on' : '') }, h('div', { class: 'e' }, M.AVATARS[a]), h('b', null, d + ' kun'), h('span', null, '+' + x + ' XP'))))),
    h('div', { class: 'card' }, h('h3', null, 'Mashqlar natijasi'), ex.length ? barChart(ex.map((a) => a.score / a.total * 100), { suffix: '%', labels: ex.map((a, i) => String(i + 1)) }) : h('p', { class: 'muted small' }, 'Mashq bajarilganda shu yerda foizlar chiqadi.')),
    h('div', { class: 'card' }, h('h3', null, 'XP o‘sishi'), xpPts.length ? lineChart(xpPts) : h('p', { class: 'muted small' }, 'Birinchi qadamdan keyin chiziq o‘sa boshlaydi.')),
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
    h('button', { class: 'btn ghost block', onclick: async () => { if (await M.confirm('Platformadan chiqilsinmi? Qayta kirish uchun ID va parolingiz kerak bo‘ladi.', 'Chiqish')) M.logoutStudent(); } }, icon('out', 's'), 'Chiqish'));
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
async function drawCert(m, me, teacher, num) {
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
  x.fillStyle = '#3E5149'; x.font = SAN(500, 38); x.fillText('quyidagi xaritani to‘liq yakunlagani uchun beriladi:', W / 2, 850);
  x.fillStyle = '#0F2A21'; fs = 58; x.font = SAN(750, fs); while (x.measureText(`«${m.title}»`).width > 1600 && fs > 34) { fs -= 2; x.font = SAN(750, fs); } x.fillText(`«${m.title}»`, W / 2, 935);
  /* stats */
  const stats = [[`${m.steps.length}`, 'qadam'], [`${m.steps.length * m.xp}`, 'XP'], [M.fmtDate(new Date()), 'sana']];
  stats.forEach(([b, s], i) => { const cx = W / 2 + (i - 1) * 420; x.fillStyle = '#0E7C5A'; x.font = SAN(800, 52); x.fillText(b, cx, 1060); x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText(s, cx, 1102); });
  /* signature + number */
  x.textAlign = 'left'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Ustoz', 220, 1210);
  x.strokeStyle = '#9AA8A2'; x.lineWidth = 2; x.beginPath(); x.moveTo(220, 1268); x.lineTo(720, 1268); x.stroke();
  x.fillStyle = '#12211B'; x.font = 'italic ' + SER(600, 46); x.fillText(teacher || '', 230, 1255);
  x.textAlign = 'right'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Sertifikat raqami', W - 220, 1210);
  x.fillStyle = '#0F2A21'; x.font = SAN(800, 44); x.fillText(num, W - 220, 1262);
  x.textAlign = 'center'; x.fillStyle = '#9AA8A2'; x.font = SAN(500, 24); x.fillText(M.AREA[m.area] + ' · Huquqshunoslik', W / 2, 1290);
  return c;
}
async function viewCert(id) {
  const d = await loadHome(true);
  const m = d.maps.find((x) => x.id === id);
  if (!m) { location.hash = '#/s'; return; }
  const main = M.page({ title: 'Sertifikat', sub: m.title, back: '#/s/map/' + id, tabs: 'student' });
  if (m.done.length < m.steps.length) { main.append(h('div', { class: 'card empty' }, icon('lock'), h('h3', null, 'Sertifikat hali yopiq'), h('p', null, `Barcha ${m.steps.length} qadamni bajaring.`), h('a', { class: 'btn', href: '#/s/map/' + id }, 'Xaritaga qaytish'))); return; }
  M.loading(main);
  const c = await drawCert(m, d.me, d.teacher, m.cert);
  const url = c.toDataURL('image/png');
  const fname = `Sertifikat ${m.title} ${d.me.name}.png`.replace(/[\\/:*?"<>|]/g, '_');
  const dl = async () => {
    const blob = await new Promise((r) => c.toBlob(r, 'image/png')), f = new File([blob], fname, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Sertifikat' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = h('a', { href: URL.createObjectURL(blob), download: fname }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  fill(main, h('div', { class: 'card pad0' }, h('img', { src: url, alt: `Sertifikat: ${m.title}`, style: 'display:block;width:100%' })),
    h('div', { class: 'row' }, h('button', { class: 'btn gold grow big', onclick: dl }, icon('down', 's'), 'Yuklab olish (PNG)'), h('a', { class: 'btn ghost grow big', href: '#/s' }, 'Bosh sahifa')),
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
M.on(/^s\/reyting$/, viewRanking, 'student');
M.on(/^s\/profil$/, viewProfile, 'student');
M.on(/^s\/sert\/([0-9a-f-]{36})$/, viewCert, 'student');
M.on(/^s\/qogoz$/, viewPaper, 'student');
M.drawCert = drawCert; M.nextStep = nextStep;
})();
