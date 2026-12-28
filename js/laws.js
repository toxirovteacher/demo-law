/* DEMO-LAW · the laws of the exam: official list, lex.uz links, what has changed since 1 August 2026 */
(function () {
'use strict';
const { h, fill, icon } = M;
/* written by content/bank/tools/site_laws.mjs: [group, key, title, number and date, lex.uz id, date of the version, changed articles, coming changes] */
const LAWS = /*LAWS*/[
  ["k","konstitutsiya","O‘zbekiston Respublikasi Konstitutsiyasi","30.04.2023",6445145,"2026-07-25","",[]],
  ["k","fk","O‘zbekiston Respublikasining Fuqarolik kodeksi","21.12.1995, 29.08.1996",111189,"2026-09-12","136",[["2027-01-28","15"]]],
  ["k","oila","O‘zbekiston Respublikasining Oila kodeksi","30.04.1998",104720,"2026-09-12","5, 69, 105, 106, 146, 148–150, 152, 161, 174, 194–200, 227, 237",[]],
  ["k","mehnat","O‘zbekiston Respublikasining Mehnat kodeksi","28.10.2022",6257288,"2026-11-13","4, 8¹, 36, 161, 186, 398, 570, 576, 577, 581–593",[]],
  ["k","jk","O‘zbekiston Respublikasining Jinoyat kodeksi","22.09.1994",111453,"2026-11-03","10, 50, 51, 57¹, 64, 69, 72, 73, 88, 104, 105, 118, 119, 129, 218, 218¹, 230³, 236, 244¹, 244², 246, 276¹⁰",[["2026-12-30","229³"],["2027-02-05","229⁷"]]],
  ["k","jpk","O‘zbekiston Respublikasining Jinoyat-protsessual kodeksi","22.09.1994",111460,"2026-10-15","4, 15, 16, 19, 55, 60, 66, 84, 91, 121, 123, 218, 223, 239, 321, 364, 389, 531, 546²–546¹², 549",[["2026-12-30","345, 381²"],["2027-01-28","305"],["2027-02-05","345"]]],
  ["k","mjtk","O‘zbekiston Respublikasining Ma’muriy javobgarlik to‘g‘risidagi kodeksi","22.09.1994",97664,"2026-12-11","9, 16¹, 29¹, 41¹, 47, 47¹–47³, 88, 125, 180, 184⁵, 188³, 189³, 192, 198¹⁰, 201², 245, 245¹³, 247, 248, 248¹, 255, 271, 282, 287, 288, 305, 313¹⁰–313¹⁴, 346¹",[["2026-12-30","99, 245, 245¹², 266⁴"],["2027-02-05","99¹, 101¹, 211¹, 211², 245, 249, 249¹, 260², 340"]]],
  ["k","msiyuk","O‘zbekiston Respublikasining Ma’muriy sud ishlarini yuritish to‘g‘risidagi kodeksi","25.01.2018",3527353,"2026-08-14","7, 11¹, 33, 105, 130, 139, 140, 140¹, 148¹, 174, 188",[["2027-01-28","278"]]],
  ["k","saylov","O‘zbekiston Respublikasining Saylov kodeksi","25.06.2019",4386848,"2025-12-30","",[]],
  ["r","bayroq","“O‘zbekiston Respublikasining Davlat bayrog‘i to‘g‘risida”gi qonun","407-XII, 18.11.1991",100122,"2024-10-10","",[]],
  ["r","gerb","“O‘zbekiston Respublikasi Davlat gerbi to‘g‘risida”gi qonun","616-XII, 02.07.1992",17260,"2023-11-29","",[]],
  ["r","madhiya","“O‘zbekiston Respublikasining Davlat madhiyasi to‘g‘risida”gi qonun","768-XII, 10.12.1992",38608,"2024-09-09","",[]],
  ["o","vm","“O‘zbekiston Respublikasi Vazirlar Mahkamasi to‘g‘risida”gi qonun","O‘RQ-982, 25.10.2024",7172667,"2026-08-14","20",[]],
  ["o","senat","“O‘zbekiston Respublikasi Oliy Majlisining Senati to‘g‘risida”gi konstitutsiyaviy qonun","432-II, 12.12.2002",51799,"2024-02-19","",[]],
  ["o","palata","“O‘zbekiston Respublikasi Oliy Majlisining Qonunchilik palatasi to‘g‘risida”gi konstitutsiyaviy qonun","434-II, 12.12.2002",51961,"2025-07-31","",[]],
  ["o","sudlar","“Sudlar to‘g‘risida”gi qonun","O‘RQ-703, 28.07.2021",5534923,"2026-10-15","2, 39–42, 90",[]],
  ["o","ks","“O‘zbekiston Respublikasining Konstitutsiyaviy sudi to‘g‘risida”gi konstitutsiyaviy qonun","O‘RQ-1181, 14.10.2026",8536927,"2026-10-15","new:2026-10-15",[]],
  ["o","sok","“O‘zbekiston Respublikasi Sudyalar oliy kengashi to‘g‘risida”gi qonun","O‘RQ-427, 06.04.2017",3153668,"2026-09-12","34",[]],
  ["o","prokuratura","“Prokuratura to‘g‘risida”gi qonun","257-II, 29.08.2001",106197,"2025-08-15","",[]],
  ["o","mahalliy","“Mahalliy davlat hokimiyati to‘g‘risida”gi qonun","913-XII, 02.09.1993",112170,"2026-11-12","16¹–16⁵, 17, 20, 21, 25⁹",[]],
  ["o","ombudsman","“O‘zbekiston Respublikasi Oliy Majlisining Inson huquqlari bo‘yicha vakili (ombudsman) to‘g‘risida”gi qonun","O‘RQ-1002, 15.11.2024",7223219,"","",[]],
  ["o","milliymarkaz","Inson huquqlari bo‘yicha O‘zbekiston Respublikasi Milliy markazi to‘g‘risidagi nizom","PQ-4056, 10.12.2018",4098056,"2025-03-01","",[]],
  ["o","adliya","O‘zbekiston Respublikasi Adliya vazirligi to‘g‘risidagi nizom","PQ-3666, 13.04.2018",3681790,"2026-05-07","",[]],
  ["o","dxx","“O‘zbekiston Respublikasi Davlat xavfsizlik xizmati to‘g‘risida”gi qonun","O‘RQ-471, 05.04.2018",3610935,"2024-02-19","",[]],
  ["o","mudofaa","“Mudofaa to‘g‘risida”gi qonun","211-II, 11.05.2001",108083,"2025-12-30","",[]],
  ["f","fuqaroligi","“O‘zbekiston Respublikasining fuqaroligi to‘g‘risida”gi qonun","O‘RQ-610, 13.03.2020",4761984,"2024-09-21","",[]],
  ["f","chetel","“O‘zbekiston Respublikasida chet el fuqarolarining va fuqaroligi bo‘lmagan shaxslarning huquqiy holati to‘g‘risida”gi qonun","O‘RQ-692, 04.06.2021",5443899,"2024-11-15","",[]],
  ["f","partiya","“Siyosiy partiyalar to‘g‘risida”gi qonun","337-I, 26.12.1996",54191,"2025-07-31","",[]],
  ["f","jamoat","“O‘zbekiston Respublikasida jamoat birlashmalari to‘g‘risida”gi qonun","223-XII, 15.02.1991",111825,"2026-09-12","6",[]],
  ["f","referendum","“O‘zbekiston Respublikasining referendumi to‘g‘risida”gi qonun","265-II, 30.08.2001",81253,"2026-10-15","3",[]],
  ["f","murojaat","“Jismoniy va yuridik shaxslarning murojaatlari to‘g‘risida”gi qonun","O‘RQ-445, 11.09.2017",3336169,"2026-10-15","27",[]],
  ["f","istemolchi","“Iste’molchilarning huquqlarini himoya qilish to‘g‘risida”gi qonun","221-I, 26.04.1996",4704,"2026-02-02","",[]],
  ["f","mualliflik","“Mualliflik huquqi va turdosh huquqlar to‘g‘risida”gi qonun","O‘RQ-42, 20.07.2006",1022944,"2021-08-21","",[]],
  ["f","bandlik","“Aholi bandligi to‘g‘risida”gi qonun","O‘RQ-642, 20.10.2020",5055690,"2026-11-03","104",[]],
  ["f","bolaaxborot","“Bolalarni ularning sog‘lig‘iga zarar yetkazuvchi axborotdan himoya qilish to‘g‘risida”gi qonun","O‘RQ-444, 08.09.2017",3333797,"2025-12-30","",[]],
  ["f","tabiat","“Tabiatni muhofaza qilish to‘g‘risida”gi qonun","754-XII, 09.12.1992",107115,"2026-08-05","34, 49, 54–61",[]],
  ["f","profilaktika","“Huquqbuzarliklar profilaktikasi to‘g‘risida”gi qonun","O‘RQ-371, 14.05.2014",2387357,"2026-11-03","10",[]],
  ["h","nhh","“Normativ-huquqiy hujjatlar to‘g‘risida”gi qonun","O‘RQ-682, 20.04.2021",5378966,"2026-11-14","6, 12¹, 16, 24, 28, 36",[]],
  ["h","xalqaroshartnoma","“O‘zbekiston Respublikasining xalqaro shartnomalari to‘g‘risida”gi qonun","O‘RQ-518, 06.02.2019",4193761,"2023-11-29","",[]],
  ["h","advokatura","“Advokatura to‘g‘risida”gi qonun","349-I, 27.12.1996",54503,"2025-05-08","",[]],
  ["h","notariat","“Notariat to‘g‘risida”gi qonun","343-I, 26.12.1996",54458,"2026-09-12","6, 18, 26",[]],
  ["x","udhr","Inson huquqlari umumjahon deklaratsiyasi","10.12.1948",7338189,"","",[]],
  ["x","iccpr","Fuqaroviy va siyosiy huquqlar to‘g‘risidagi xalqaro pakt","16.12.1966",2640479,"","",[]],
  ["x","icescr","Iqtisodiy, ijtimoiy va madaniy huquqlar to‘g‘risidagi xalqaro pakt","16.12.1966",2686000,"","",[]],
  ["x","crc","Bola huquqlari to‘g‘risidagi konvensiya","20.11.1989",2595913,"","",[]],
  ["x","bolakafolat","“Bola huquqlarining kafolatlari to‘g‘risida”gi qonun","O‘RQ-139, 07.01.2008",1297315,"2026-09-12","3, 24, 29",[]],
  ["x","voyaga","“Voyaga yetmaganlar o‘rtasida nazoratsizlik va huquqbuzarliklarning profilaktikasi to‘g‘risida”gi qonun","O‘RQ-263, 29.09.2010",1685726,"2026-10-15","6, 11–14, 16, 17¹, 19, 20, 24, 28–31",[]],
  ["x","talim","“Ta’lim to‘g‘risida”gi qonun","O‘RQ-637, 23.09.2020",5013007,"2026-11-03","14¹, 38",[]],
  ["x","vijdon","“Vijdon erkinligi va diniy tashkilotlar to‘g‘risida”gi qonun","O‘RQ-699, 05.07.2021",5491534,"","",[]],
  ["x","uzini","“Fuqarolarning o‘zini o‘zi boshqarish organlari to‘g‘risida”gi qonun","O‘RQ-350, 22.04.2013",2156899,"2026-07-19","",[]],
  ["x","oav","“Ommaviy axborot vositalari to‘g‘risida”gi qonun","O‘RQ-78, 15.01.2007",1106870,"2024-09-21","",[]],
  ["x","bank","“Banklar va bank faoliyati to‘g‘risida”gi qonun","O‘RQ-580, 05.11.2019",4581969,"2026-07-25","",[]],
  ["x","mtt","“Ma’muriy tartib-taomillar to‘g‘risida”gi qonun","O‘RQ-457, 08.01.2018",3492199,"2026-07-25","",[]],
  ["x","prezadm","“O‘zbekiston Respublikasi Prezidenti Administratsiyasi to‘g‘risida”gi konstitutsiyaviy qonun","O‘RQ-1166, 14.08.2026",8405413,"","new:2026-08-14",[]],
  ["x","pf269","“Yangi O‘zbekiston ma’muriy islohotlarini amalga oshirish chora-tadbirlari to‘g‘risida”gi farmon","PF-269, 21.12.2022",6324756,"2026-11-23","",[]]]/*END*/;
const CHECKED = '2026-yil 23-dekabr';
const GROUPS = [['k', 'Konstitutsiya va kodekslar'], ['r', 'Davlat ramzlari'], ['o', 'Davlat hokimiyati organlari'], ['f', 'Fuqaro, jamiyat va tabiat'], ['h', 'Huquqiy hujjatlar va yuridik yordam']];
const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const longDay = (d) => { const [y, m, x] = d.split('-').map(Number); return `${y}-yil ${x}-${MON[m - 1]}`; };
const arts = (l) => `${l}-modda${/[,–]/.test(l) ? 'lar' : ''}`;
const plain = (s) => String(s).toLowerCase().replace(/[‘’ʻʼ`´'“”"«»]/g, '').replace(/\s+/g, ' ').trim();
M.LAWS = LAWS;

function row(l, ids) {
  const [, key, title, num, lex, ed, ch, soon] = l, isNew = /^new:/.test(ch), book = ids.has(key), out = { href: 'https://lex.uz/uz/docs/-' + lex, target: '_blank', rel: 'noopener' };
  return h('div', { class: 'lawrow' + (book ? ' bk' : ''), 'data-t': plain(title + ' ' + num), 'data-new': ch || soon.length ? '1' : null },
    h('a', book ? { href: '#/qonun/' + key } : out, h('b', null, title), h('small', null, [num, ed && !isNew ? `${longDay(ed)} tahriri` : null].filter(Boolean).join(' · ')), book ? null : h('i', null, 'lex.uz')),
    book ? h('a', Object.assign({ class: 'lx', 'aria-label': title + ', lex.uz' }, out), 'lex.uz') : null,
    isNew ? h('p', null, `Yangi qonun: ${longDay(ch.slice(4))}dan amalda. Barcha moddalar yangi.`) : ch ? h('p', null, `1-avgustdan keyin o‘zgardi: ${arts(ch)}`) : null,
    soon.map(([d, a]) => h('p', { class: 'soon' }, `${longDay(d)}dan ${dayNo(d) <= today() ? 'o‘zgardi' : 'o‘zgaradi'}: ${arts(a)}`)));
}
async function viewLaws() {
  const inApp = !!M.sTok(), main = M.page({ title: 'Imtihon uchun qonunlar', back: inApp ? '#/s' : '#/qollanma', tabs: inApp ? 'student' : undefined, cls: 'lawpage' });
  document.title = 'Huquqshunoslik imtihoni qonunlari';
  let ids = new Set(); if (M.lawBook()) { M.loading(main); ids = await M.lawIds().catch((e) => { if (e.code === 'auth') throw e; return ids; }); }   // signed in and the texts are there: laws open in the app
  const book = ids.size > 0, what = book ? 'Qonun nomi, so‘z yoki modda' : 'Qonunni izlash', hits = h('div', { id: 'lawHits' });
  let fresh = false, found = 0; const find = h('input', { class: 'inp', id: 'lawFind', type: 'search', placeholder: what, 'aria-label': what, autocomplete: 'off', oninput: () => draw() });
  const chip = h('button', { class: 'chip', id: 'lawNew', type: 'button', 'aria-pressed': 'false', onclick: () => { fresh = !fresh; chip.classList.toggle('on', fresh); chip.setAttribute('aria-pressed', String(fresh)); M.snd('tap'); draw(); } }, 'Faqat o‘zgarganlari');
  const none = h('p', { class: 'muted center', id: 'lawNone', hidden: true }, 'Bunday qonun topilmadi.');
  const sec = (k, t) => h('section', { class: 'card lawsec' }, h('h2', null, t), LAWS.filter((l) => l[0] === k).map((l) => row(l, ids)));
  fill(main, h('p', { class: 'muted lawlead' }, `Imtihon dasturidagi rasmiy ro‘yxat: 40 ta hujjat va dastur mavzusida nomi keltirilgan profilaktika qonuni. ${book ? 'Matnlar lex.uz bilan bir xil' : 'Matnlar lex.uz’da ochiladi'}. ${CHECKED} holatiga tekshirildi.`),
    h('div', { class: 'lawtools' }, find, chip), none,
    h('div', { id: 'lawsOfficial' }, GROUPS.map(([k, t]) => sec(k, t))),
    h('div', { id: 'lawsMore' }, h('section', { class: 'card lawsec' }, h('h2', null, 'Qo‘shimcha manbalar'), h('p', { class: 'muted small' }, 'Rasmiy ro‘yxatda yo‘q, mavzularni chuqurroq o‘rganish uchun.'), LAWS.filter((l) => l[0] === 'x').map((l) => row(l, ids)))), hits);
  if (book) M.lawFinder(find, hits, null, (k) => { found = k; draw(); });
  function draw() {
    const q = plain(find.value); let n = 0;
    main.querySelectorAll('.lawsec').forEach((s) => { let k = 0; s.querySelectorAll('.lawrow').forEach((r) => { const ok = (!q || r.dataset.t.includes(q)) && (!fresh || r.dataset.new); r.hidden = !ok; if (ok) k++; }); s.hidden = !k; n += k; });
    none.hidden = n > 0 || found > 0;
  }
}
M.on(/^qonunlar$/, viewLaws);

/* ------------------------------------------------------------ the next exam: every date from the agency's own post; the card disappears when the exam is over */
const EXAM = { reg: ['2027-02-05', '2027-02-20'], pay: '2027-02-21', test: ['2027-03-13', '2027-04-11'], src: 'https://t.me/BaholashUz/12556' };
const dayNo = (d) => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5), today = () => Math.floor((Date.now() + 5 * 36e5) / 864e5);   // Tashkent time
const short = (d) => { const [, m, x] = d.split('-').map(Number); return `${x}-${MON[m - 1]}`; };
M.examNext = () => {
  const t = today(), [r0, r1] = EXAM.reg.map(dayNo), [e0, e1] = EXAM.test.map(dayNo); if (t > e1) return null;
  const say = t < r0 ? `Ro‘yxatdan o‘tish boshlanishiga ${r0 - t} kun qoldi` : t <= r1 ? `Ro‘yxatdan o‘tish davom etmoqda: ${short(EXAM.reg[1])}gacha` : t < e0 ? `Imtihongacha ${e0 - t} kun qoldi` : 'Imtihonlar davom etmoqda';
  return { say, reg: `${+EXAM.reg[0].slice(8)}–${short(EXAM.reg[1])}`, pay: short(EXAM.pay), test: `${short(EXAM.test[0])} – ${short(EXAM.test[1])}`, year: EXAM.test[0].slice(0, 4), src: EXAM.src, checked: CHECKED };
};
M.examCard = () => { const e = M.examNext(); return !e ? null : h('section', { class: 'examc', id: 'sana' }, h('h2', null, 'Keyingi imtihon'), h('p', { class: 'say' }, e.say),
  h('dl', null, [['Ro‘yxatdan o‘tish', `${e.year}-yil ${e.reg}`], ['To‘lov', `${e.pay}gacha`], ['Imtihon kunlari', e.test], ['Shakli', 'Qog‘ozda']].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b.split(' ').flatMap((w, i) => [i ? ' ' : '', h('span', { class: 'nowrap' }, w)]))))),
  h('p', { class: 'small muted' }, 'Manba: ', h('a', { href: e.src, target: '_blank', rel: 'noopener' }, 'Bilim va malakalarni baholash agentligi'), `, ${e.checked} holatiga ko‘ra. Sanalar o‘zgarishi mumkin.`)); };
})();
