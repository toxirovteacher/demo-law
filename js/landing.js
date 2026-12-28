/* DEMO-LAW · the front pages: who are you? (#/), for teachers (#/ustozlar), for students (#/oquvchilar); the 1-minute quiz and the free guide.
   Each page has a short address to share: …/demo-law/ustozlar and …/demo-law/oquvchilar (web/ustozlar.html, web/oquvchilar.html). */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;

const brand = () => (S.info && S.info.brand) || 'DEMO-LAW';
const tgUrl = M.tgUrl;
const telUrl = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
/* how to reach the teacher: Telegram first, then the phone; nothing when the settings have neither */
const ask = (t) => { const i = S.info || {}; return i.tg ? { t: t || 'Ustozga yozish', href: tgUrl(i.tg), target: '_blank', rel: 'noopener' } : i.phone ? { t: 'Qo‘ng‘iroq qilish', href: telUrl(i.phone) } : null; };
M.askTeacher = ask; M.whoOpens = () => `platforma egasi${S.info && S.info.teacher ? ' ' + nice(S.info.teacher) : ''} ochib beradi.`;   // the link may come from a student: never "ask whoever sent it"
const askLink = (o, cls) => h('a', { class: cls, href: o.href, target: o.target, rel: o.rel }, o.t);
const nice = (t) => String(t || '').replace(/([oOgG])['`ʻʼ’]/g, '$1‘').replace(/['`ʼ]/g, '’');   // a name typed with the straight sign

/* the button at the top: into the own cabinet when somebody is signed in, otherwise to the sign-in that fits the page ('t' teachers, 's' students) */
/* while teachers can sign up themselves most of them come with a phone number; the plain #/ustoz is the owner's own field, where their password would be wrong. A device that remembers a personal link keeps that way */
M.teacherDoor = () => (M.sale() && !LS.get('tw') ? '#/ustoz?tel' : '#/ustoz');
const entry = (who) => (who !== 's' && M.tTok() ? ['#/t', 'Kabinetim'] : who !== 't' && M.sTok() ? ['#/s', 'Kabinetim'] : [who === 't' ? M.teacherDoor() : '#/kirish', 'Kirish']);
const toPart = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
function topbar(menuItems, who) {
  const [href, label] = entry(who), link = (cls, done) => ([to, text]) => h('a', { class: cls, href: to, onclick: (e) => { if (done) done(); if (to.startsWith('#') && !to.startsWith('#/')) { e.preventDefault(); toPart(to.slice(1)); } } }, text);
  const open = () => {
    const ov = h('div', { class: 'lp-menu', role: 'dialog', 'aria-label': 'Menyu' },
      h('button', { class: 'xbtn', 'aria-label': 'Yopish', onclick: () => ov.remove() }, '×'), menuItems.map(link(null, () => ov.remove())),
      h('div', { class: 'lp-menu-cta' }, who !== 't' ? h('a', { href: '#/kirish', class: 'btn big' }, 'ID bilan kirish') : null, who !== 's' ? h('a', { href: M.teacherDoor(), class: 'btn big' + (who ? '' : ' ghost') }, 'Ustoz kabinetiga kirish') : null));
    document.body.append(ov);
  };
  return h('header', { class: 'lp-top' },
    h('a', { class: 'logo', href: '#/', 'aria-label': brand() }, M.mark(), h('div', null, h('b', null, brand()), h('span', null, 'Huquqshunoslik'))),
    h('nav', null, menuItems.map(link())), h('div', { class: 'grow' }), M.themeBtn(), h('a', { class: 'btn sm', href, style: 'margin-left:4px' }, label),
    h('button', { class: 'iconbtn menu', 'aria-label': 'Menyu', onclick: open }, icon('menu')));
}
/* an empty page with its top bar, and the last line of every page */
function blank(cls, title, items, who) { const lp = h('div', { class: 'lp ' + cls }); document.title = title; document.getElementById('app').replaceChildren(lp); lp.append(topbar(items.filter(Boolean), who)); return lp; }
const foot = (links) => h('footer', { class: 'lp-foot' }, h('span', null, `© ${new Date().getFullYear()} ${brand()} · Huquqshunoslik`), h('span', { class: 'row' }, links.map(([href, text]) => h('a', { href }, text))));

/* run once, when an element first comes into view */
const seen = (el, fn) => { if (!('IntersectionObserver' in window)) return fn(); const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: .35 }); io.observe(el); };

/* the exam's three areas (the free guide lists them) */
const AREA_TEXT = {
  1: 'Huquqiy ong va huquqiy madaniyat, davlat va huquqning asosiy tushunchalari.',
  2: 'Davlat ramzlari, saylov va referendum, davlat organlari to‘g‘risidagi qonunlar.',
  3: 'Jinoyat, oila, fuqarolik, ma’muriy va mehnat huquqi.',
};

const zoom = (src) => { const z = h('div', { class: 'zoom', onclick: () => z.remove() }, h('img', { src, alt: '' })); document.body.append(z); };
/* teacher panel: real screens of a made-up demo class (test/demo_shots.js); each tab swaps the screen */
const TEACHER = [['students', 'users', 'O‘quvchilar'], ['tasks', 'layers', 'Topshiriqlar'], ['results', 'chart', 'Natijalar'], ['scan', 'scan', 'Tekshirish']];
function teacherPanel() {
  const src = h('source', { media: '(min-width: 760px)', srcset: `img/teacher-${TEACHER[0][0]}-d.webp` });
  const img = h('img', { src: `img/teacher-${TEACHER[0][0]}-m.webp`, alt: `Ustoz kabineti: ${TEACHER[0][2]}`, loading: 'lazy' });
  const frame = h('button', { class: 'tframe', id: 'tshot', 'aria-label': 'Ekranni kattalashtirish', onclick: () => zoom(img.currentSrc || img.src) },
    h('span', { class: 'tbar', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('picture', null, src, img));
  const tabs = h('div', { class: 'ttabs' }, TEACHER.map(([k, ic, t], i) => h('button', { class: 'ttab' + (i ? '' : ' on'), 'aria-pressed': i ? 'false' : 'true', 'aria-controls': 'tshot',
    onclick: (e) => {
      const on = e.currentTarget;
      tabs.querySelectorAll('.ttab').forEach((b) => { b.classList.toggle('on', b === on); b.setAttribute('aria-pressed', String(b === on)); });
      src.srcset = `img/teacher-${k}-d.webp`; img.src = `img/teacher-${k}-m.webp`; img.alt = `Ustoz kabineti: ${t}`;
    } }, icon(ic, 's'), h('span', null, t))));
  // fetch the other three screens once the section is on screen, so switching is instant
  seen(frame, () => { const big = matchMedia('(min-width: 760px)').matches; TEACHER.slice(1).forEach(([k]) => { const im = new Image(); im.src = `img/teacher-${k}-${big ? 'd' : 'm'}.webp`; }); });
  return h('div', { class: 'tpanel' }, h('div', { class: 'tside' }, h('h2', null, 'Kabinet ichida'), tabs), frame);
}

/* three screens: a row on a computer, one at a time on a phone */
function strip(shots) {
  const row = h('div', { class: 'shots scroll-x' }, shots.map(([src, cap]) => h('figure', null, h('button', { class: 'shot', 'aria-label': cap + ' — kattalashtirish', onclick: () => zoom(src) },
    h('img', { src, alt: cap, loading: 'lazy', onerror: (e) => { e.target.closest('figure').remove(); } })), h('figcaption', null, cap))));
  const dots = h('div', { class: 'sdots', 'aria-hidden': 'true' }, shots.map((_, i) => h('i', { class: i ? null : 'on' })));
  let raf = 0;
  row.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    const mid = row.scrollLeft + row.clientWidth / 2; let best = 0, bd = Infinity;
    [...row.children].forEach((f, i) => { const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === best)); }); }, { passive: true });
  return [row, dots];
}
/* the assigned mocks: one card each, or one for the whole set. A draft says so (the database tells it from addition 006 on) */
const mockCards = (mats, say, btn) => { const l = mats.filter((m) => !m.area), card = (t, draft) => h('article', { class: 'mat' + (btn ? ' mock' : '') }, h('h3', null, t), h('p', null, say, draft ? ' Savollar ustoz tekshiruvida.' : null), btn ? btn() : null); return l.length > 3 ? [card(`${l.length} ta mock imtihon`, l.some((m) => m.status === 'draft'))] : l.map((m) => card(m.title, m.status === 'draft')); };

/* ------------------------------------------------------------ #/ : one test question with two answers */
const door = (letter, cls, href, who, say, ...src) => h('a', { class: 'door ' + cls, href }, h('span', { class: 'say' }, h('i', { class: 'bub', 'aria-hidden': 'true' }, letter), h('b', null, who), h('span', null, say)), src.map((x) => h('img', { src: x, alt: '' })));
async function viewFront() {
  const lp = blank('lp-f', `${brand()} — Huquqshunoslik`, [['#/qollanma', 'Bepul qo‘llanma'], ['#/qonunlar', 'Imtihon uchun qonunlar']]);
  lp.append(h('section', { class: 'lp-sec lp-front' }, h('h1', null, 'Huquqshunoslik imtihoniga tizimli tayyorgarlik'), h('p', { class: 'men', 'aria-hidden': 'true' }, 'Men . . .'),
    h('div', { class: 'doors' }, door('A', 'for-t', '#/ustozlar', 'Ustozman', 'Guruhimni imtihonga tayyorlayapman', 'img/teacher-results-d.webp'),
      door('B', 'for-s', '#/oquvchilar', 'O‘quvchiman', 'Milliy sertifikatga tayyorlanyapman', 'img/shot-mock.webp', 'img/shot-home.webp'))),
    foot([['#/qollanma', 'Bepul qo‘llanma'], ['#/qonunlar', 'Imtihon uchun qonunlar']]));
}

/* ------------------------------------------------------------ #/ustozlar : what a teacher gets, and how to ask for it */
async function viewForTeachers() {
  const info = S.info || {}, mats = info.materials || [], contacts = info.phone || info.tg || info.addr, name = nice(info.teacher);
  const lp = blank('lp-t', `${brand()} — ustozlar uchun`, [['#qogoz', 'Qog‘oz test'], ['#kabinet', 'Kabinet'], ['#materiallar', 'Materiallar'], M.sale() ? ['#narx', 'Narxlar'] : null, contacts ? ['#aloqa', 'Bog‘lanish'] : null, ['#/oquvchilar', 'O‘quvchilar uchun']], 't');
  const [cab, mine] = entry('t'), write = ask('Telegramda kabinet so‘rash'), inside = cab === '#/t', sale = M.sale();   // sale: teachers may sign up alone (plan.js). Until then first the sample class (demo.js), open to everybody; then how to ask for an own one
  lp.append(h('div', { class: 'lp-band' }, h('section', { class: 'lp-sec lp-hero' },
    h('div', null, h('h1', null, 'Guruhingizni huquqshunoslik imtihoniga tayyorlang'),
      h('p', { class: 'lead' }, 'Topshiriq bering, qog‘oz testni telefon bilan tekshiring, natijalarni bitta jadvalda ko‘ring.'),
      h('div', { class: 'cta2' }, inside ? h('a', { class: 'btn big gold', href: cab }, mine) : sale ? [h('a', { class: 'btn big gold', href: '#/boshlash' }, 'Bepul boshlash'), h('a', { class: 'btn big line-w', href: '#/namuna' }, 'Namuna sinfni ochish')] : [h('a', { class: 'btn big gold', href: '#/namuna' }, 'Namuna sinfni ochish'), write ? askLink(write, 'btn big line-w') : h('a', { class: 'btn big line-w', href: cab }, 'Ustoz kabinetiga kirish')]),
      inside ? null : h('p', { class: 'who' }, sale ? 'Namunani ro‘yxatdan o‘tmasdan ko‘rasiz.' : 'Ro‘yxatdan o‘tmasdan ko‘rasiz.'),
      write || inside || sale ? null : h('p', { class: 'who' }, 'Kabinetingiz yo‘qmi? Uni ' + M.whoOpens()),
      h('p', { class: 'who' }, 'O‘quvchimisiz? ', h('a', { href: '#/oquvchilar' }, 'O‘quvchilar sahifasi'))),
    h('div', { class: 'lp-shot', 'aria-hidden': 'true' }, h('img', { class: 'lap', src: 'img/teacher-results-d.webp', alt: '' }), h('img', { class: 'ph', src: 'img/teacher-camera-m.webp', alt: '' })))));
  lp.append(h('section', { class: 'lp-sec', id: 'qogoz' }, h('h2', null, 'Qog‘oz testni telefon tekshiradi'),
    strip([['img/varaqa.webp', '1. O‘quvchi varaqani to‘ldiradi'], ['img/teacher-camera-m.webp', '2. Telefon 1–35-javoblarni tekshiradi'], ['img/teacher-tekshir-m.webp', '3. Yozma javoblarni siz tasdiqlaysiz']]),
    h('p', { class: 'more' }, 'O‘z testingizni ham tekshirasiz: 35 ta yopiq, 10 ta ochiq savol. Kalitni o‘zingiz kiritasiz.'),
    h('p', { class: 'more' }, h('a', { href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, 'Javoblar varaqasini ko‘rish (PDF)'))));
  lp.append(h('section', { class: 'lp-sec', id: 'kabinet' }, teacherPanel()));
  const areas = [1, 2, 3].map((a) => [a, mats.filter((m) => m.area === a && !/^\d\.\d /.test(m.title))]).filter(([, l]) => l.length);   // topic drills stay out
  lp.append(h('section', { class: 'lp-sec', id: 'materiallar' }, h('h2', null, 'Materiallar'),
    h('div', { class: 'mats' }, mockCards(mats, '45 ta savol, 90 daqiqa. Ekranda ham, qog‘ozda ham o‘tkazish mumkin.'),
      h('article', { class: 'mat' }, h('h3', null, 'Imtihon uchun qonunlar'), h('p', null, '40 ta hujjat: har birining lex.uz havolasi va o‘zgargan moddalari.'), h('a', { class: 'btn ghost', href: '#/qonunlar' }, 'Ro‘yxatni ochish', icon('next', 's')))),
    areas.length ? h('div', { class: 'topics' }, areas.map(([a, l]) => h('div', null, h('h3', null, M.AREA[a]), h('ul', null, l.map((m) => h('li', null, m.title)))))) : null,
    h('p', { class: 'more' }, h('a', { href: '#/qollanma' }, 'Imtihon sanalari va formati'))));
  if (sale) lp.append(M.priceBand());
  if (contacts) lp.append(h('section', { class: 'lp-sec', id: 'aloqa' }, h('h2', null, 'Bog‘lanish'),
    h('p', { class: 'lead' }, info.about || (sale ? 'Savolingiz bo‘lsa, yozing yoki qo‘ng‘iroq qiling.' : null) || (info.tg && info.phone ? 'Kabinet olish uchun yozing yoki qo‘ng‘iroq qiling.' : info.tg ? 'Kabinet olish uchun Telegramda yozing.' : info.phone ? 'Kabinet olish uchun qo‘ng‘iroq qiling.' : null)),
    h('div', { class: 'contacts' },
      info.tg ? h('a', { class: 'contact', href: tgUrl(info.tg), target: '_blank', rel: 'noopener' }, icon('send'), h('div', null, h('b', null, name || 'Telegram'), h('span', null, (name ? 'Telegram: @' : '@') + info.tg))) : null,
      info.phone ? h('a', { class: 'contact', href: telUrl(info.phone) }, icon('phone'), h('div', null, h('b', null, 'Telefon'), h('span', null, info.phone))) : null,
      info.addr ? h('div', { class: 'contact' }, icon('pin'), h('div', null, h('b', null, 'Manzil'), h('span', null, info.addr))) : null)));
  lp.append(foot([['#/', 'Bosh sahifa'], ['#/oquvchilar', 'O‘quvchilar uchun']]));
}

/* a student sends the teachers' page to the own teacher, from the own phone: nobody's number is asked */
async function tellTeacher() {
  const text = 'Ustoz, huquqshunoslik imtihoniga tayyorlanish uchun sayt topdim: mock test, qog‘oz testni telefon bilan tekshirish, natijalar. Namuna sinfni ro‘yxatdan o‘tmasdan ko‘rsa bo‘ladi.', url = M.siteBase() + 'ustozlar';
  if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  await M.copy(text + '\n' + url, 'Xabar nusxalandi. Uni ustozingizga yuboring.');
}

/* ------------------------------------------------------------ #/oquvchilar : how to get in, what is open without an ID, the exam dates */
async function viewForStudents() {
  const info = S.info || {}, mats = info.materials || [], write = M.many() ? null : ask(), name = M.many() ? '' : nice(info.teacher), [cab, mine] = entry('s')   /* several teachers: everybody asks the own one */, inside = cab === '#/s', exam = M.examCard(), topics = mats.some((m) => m.area && !/^\d\.\d /.test(m.title));
  const lp = blank('lp-s', `${brand()} — o‘quvchilar uchun`, [info.quiz ? ['#sinov', '1 daqiqalik sinov'] : null, exam ? ['#sana', 'Keyingi imtihon'] : null, ['#/qonunlar', 'Qonunlar'], ['#ichida', 'Platforma ichida'], ['#/ustozlar', 'Ustozlar uchun']], 's');
  const phones = h('div', { class: 'lp-phones', 'aria-hidden': 'true' }, (topics ? ['shot-mock', 'shot-home'] : ['shot-reyting', 'shot-mock']).map((x) => h('img', { src: `img/${x}.webp`, alt: '' }))); let visual = phones, quizGo = null;   // only what is there: lessons show once topics are assigned
  if (info.photo) { visual = h('div', { class: 'lp-photo' }); rpc('landing_photo').then((src) => { if (src) fill(visual, h('img', { src, alt: name ? `Ustoz ${name}` : 'Ustoz' })); else visual.replaceWith(phones); }).catch(() => visual.replaceWith(phones)); }
  lp.append(h('section', { class: 'lp-sec lp-hero' },
    h('div', null, h('h1', null, 'Huquqshunoslik imtihoniga telefoningizda tayyorlaning'),
      h('p', { class: 'lead' }, 'Milliy sertifikat imtihonidagidek 45 ta savol, 90 daqiqa. Kirish uchun ustozingiz bergan 5 xonali ID kerak.'),
      h('div', { class: 'cta2' }, h('a', { class: 'btn big', href: cab }, inside ? mine : 'ID bilan kirish'), info.quiz ? h('button', { class: 'btn big ghost', type: 'button', onclick: () => { toPart('sinov'); if (quizGo) quizGo(); } }, '1 daqiqalik sinov') : null),
      inside ? null : h('p', { class: 'who' }, name ? `ID yo‘qmi? Uni ustoz ${name} beradi. ` : 'ID yo‘qmi? Uni ustozingiz beradi. ', write ? askLink(write) : [info.quiz ? 'Sinov va ' : '', h('a', { href: '#/qollanma' }, info.quiz ? 'qo‘llanma' : 'Qo‘llanma'), ' IDsiz ochiq.']),
      h('p', { class: 'who' }, 'Ustozmisiz? ', h('a', { href: '#/ustozlar' }, 'Ustozlar sahifasi'))),
    visual));
  if (info.quiz) { const q = h('section', { class: 'lp-sec', id: 'sinov' }); lp.append(q); quizGo = quizBlock(q); }
  if (exam) lp.append(h('section', { class: 'lp-sec join' }, exam));
  lp.append(h('section', { class: 'lp-sec join', id: 'materiallar' }, h('div', { class: 'mats' },
    h('article', { class: 'mat free' }, h('h3', null, 'Bepul qo‘llanma'), h('p', null, 'Imtihon formati, sertifikat darajalari va 40 ta hujjat ro‘yxati.'), h('a', { class: 'btn ghost', href: '#/qollanma' }, 'Qo‘llanmani ochish', icon('next', 's'))),
    mockCards(mats, '45 ta savol, 90 daqiqa. Natija darhol ko‘rinadi.', () => h('a', { class: 'btn white', href: cab }, inside ? mine : 'ID bilan kirish', icon('next', 's'))),
    inside || !ask() ? null : h('article', { class: 'mat' }, h('h3', null, 'Ustozingizga ayting'),   // only while a teacher who gets interested can reach the owner
      h('button', { class: 'btn ghost', type: 'button', id: 'tellTeacher', onclick: tellTeacher }, icon('send', 's'), 'Ustozimga yuborish')))));
  lp.append(h('section', { class: 'lp-sec', id: 'ichida' }, h('h2', null, 'Platforma ichida'),
    strip(topics ? [['img/shot-map.webp', 'Topshiriq: darslar, kartochkalar, mashqlar'], ['img/shot-lesson.webp', 'Dars: qonunning asl matni'], ['img/shot-mock.webp', 'Mock imtihon natijasi va tahlili']]
      : [['img/shot-start.webp', 'Imtihondagidek 90 daqiqa'], ['img/shot-mock.webp', 'Natija va xatolar tahlili'], ['img/shot-reyting.webp', 'Guruhdagi o‘rningiz']])));
  lp.append(foot([['#/', 'Bosh sahifa'], ['#/ustozlar', 'Ustozlar uchun']]));
}

/* ------------------------------------------------------------ 1-minute quiz */
function quizBlock(sec) {   // returns what starts the quiz, for a button elsewhere on the page
  const box = h('div', { class: 'quiz' });
  fill(sec, box);
  let data = null; const go = h('button', { class: 'btn big', onclick: () => start() }, icon('play', 's'), 'Sinovni boshlash');
  const start = async () => {
    if (go.disabled) return; go.disabled = true;
    if (!data) { try { data = await rpc('landing_quiz'); } catch (e) { go.disabled = false; M.toast(M.msgOf(e), 'bad'); return; } }
    run(data);
  };
  fill(box, h('div', { class: 'qintro' }, h('div', null, h('h2', null, '1 daqiqalik sinov'), h('p', null, '6 ta savol, 60 soniya. ID kerak emas.')), go));
  function run(d) {
    const qs = d.questions || []; let i = 0, timer = null, left = 60; const picks = [];
    const tEl = h('span', { class: 'timer' }), bar = h('i', { style: 'width:0%' });
    const finish = () => { clearInterval(timer); M.stopQuiz = null; result(qs, picks, d.status); };
    M.stopQuiz = () => clearInterval(timer);
    timer = setInterval(() => { left--; tEl.textContent = M.mmss(left); tEl.classList.toggle('low', left <= 10); if (left <= 0) finish(); }, 1000);
    tEl.textContent = M.mmss(left);
    const show = () => {
      if (i >= qs.length) return finish();
      const q = qs[i]; bar.style.width = (i / qs.length * 100) + '%';
      fill(box, h('div', { class: 'qtop' }, h('span', null, `${i + 1} / ${qs.length}`), h('span', null, icon('clock', 's'), ' ', tEl)), h('div', { class: 'bar' }, bar),
        h('div', { class: 'qq' }, q.q), q.o.map((o, k) => h('button', { class: 'opt', onclick: (e) => { picks[i] = k; M.snd('tap'); e.currentTarget.classList.add('on'); setTimeout(() => { i++; show(); }, 180); } },
          h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, o))));
    };
    show();
  }
  function result(qs, picks, status) {
    const ok = qs.filter((q, k) => picks[k] === q.a).length;
    const lvl = ok >= 5 ? ['Juda yaxshi', 'Endi 45 savolli mock imtihonni topshirib ko‘ring.'] :
      ok >= 3 ? ['Yaxshi', 'Xato javoblaringizni quyida ko‘rib chiqing.'] :
      ['Takrorlash kerak', 'To‘g‘ri javoblar va qonun moddalari quyida berilgan.'];
    M.snd(ok >= 4 ? 'done' : 'open');
    const wrong = qs.map((q, k) => [q, k]).filter(([q, k]) => picks[k] !== q.a);
    fill(box, h('div', { class: 'result-head' }, h('div', { class: 'ring', style: `--p:${Math.round(ok / qs.length * 100)}` }, h('b', null, ok, h('small', null, '/' + qs.length))),
        h('h3', null, lvl[0]), h('p', { class: 'muted' }, lvl[1])),
      wrong.length ? h('div', { style: 'margin-top:8px' }, h('h4', null, 'Xatolar va to‘g‘ri javoblar'), wrong.map(([q, k]) => h('div', { class: 'why', style: 'margin-bottom:10px' },
        h('b', null, q.q), h('div', { style: 'margin-top:6px' }, picks[k] != null ? h('div', { style: 'color:var(--red)' }, '✗ ', q.o[picks[k]]) : h('div', { class: 'muted' }, '— javob berilmadi'),
          h('div', { class: 'ra' }, '✓ ', q.o[q.a])), h('q', null, q.src), h('small', { class: 'muted' }, q.ref)))) : h('p', { class: 'center ok-msg' }, 'Hammasi to‘g‘ri — zo‘r natija!'),
      status === 'draft' ? h('p', { class: 'tiny muted center' }, 'Sinov savollari ustoz tekshiruvidan o‘tmoqda.') : null,
      h('div', { class: 'row', style: 'justify-content:center;margin-top:14px' }, h('a', { class: 'btn', href: '#/qollanma' }, 'Bepul qo‘llanma'),
        h('a', { class: 'btn ghost', href: entry('s')[0] }, M.sTok() ? 'Kabinetim' : 'ID bilan kirish'), h('button', { class: 'btn ghost', onclick: () => quizBlock(box.parentNode)() }, icon('refresh', 's'), 'Sinovni takrorlash')));
  }
  return start;
}

/* ------------------------------------------------------------ free guide (public, shareable) */
async function viewGuide() {
  const root = document.getElementById('app'); root.replaceChildren();
  document.title = `Bepul qo‘llanma — ${brand()}`;
  const lp = h('div', { class: 'lp' }); root.append(lp);
  lp.append(topbar([['#/', 'Bosh sahifa'], ['#format', 'Format'], ['#darajalar', 'Darajalar'], ['#varaq', 'Javoblar varaqasi'], ['#/qonunlar', 'Qonunlar']]));
  const share = async () => {
    const url = location.origin + location.pathname + '#/qollanma', title = 'Huquqshunoslik imtihoni: bepul qo‘llanma';
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); M.toast('Havola nusxalandi', 'ok'); } catch (e) { prompt('Havolani nusxalang:', url); }
  };
  const su = ask();
  lp.append(h('section', { class: 'lp-sec guide' },
    h('h1', null, 'Huquqshunoslik imtihoni: bepul qo‘llanma'),
    h('p', { class: 'lead', style: 'color:var(--ink2);font-size:18px' }, 'Imtihon sanalari va tuzilishi, sertifikat darajalari, javoblar varaqasi va dasturdagi qonunlar.'),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: share }, icon('share', 's'), 'Ulashish'), h('a', { class: 'btn ghost', href: '#/kirish' }, 'Platformaga kirish')),
    M.examCard(),
    h('h2', { id: 'format', style: 'margin-top:40px' }, 'Format'),
    h('div', { class: 'factgrid' }, [['45', 'topshiriq'], ['90', 'daqiqa'], ['1–35', 'test: A, B, C yoki D'], ['36–45', 'yozma javob: son yoki so‘z']].map(([b, s]) => h('div', null, h('b', null, b), h('span', { class: 'muted' }, s)))),
    h('p', null, '33–35-topshiriqlar bitta vaziyat asosida tuziladi. Javoblarni varaqaga ko‘chirish ham 90 daqiqa ichiga kiradi, shuning uchun oxirgi 10–15 daqiqani varaqaga qoldiring.'),
    h('p', null, 'Topshiriqlar uchta yo‘nalishdan olinadi:'),
    h('ol', null, [1, 2, 3].map((a) => h('li', null, h('b', null, M.AREA[a]), ' — ', AREA_TEXT[a]))),
    h('h2', { id: 'darajalar', style: 'margin-top:40px' }, 'Sertifikat darajalari'),
    h('table', { class: 'lvls' }, h('tbody', null, [['A+', '70 dan yuqori'], ['A', '65–69,9'], ['B+', '60–64,9'], ['B', '55–59,9'], ['C+', '50–54,9'], ['C', '46–49,9']].map(([a, b]) => h('tr', null, h('th', { scope: 'row' }, a), h('td', null, b + ' ball'))))),
    h('p', null, 'Ball to‘g‘ri javoblar foizi emas: u Rash modeli bo‘yicha, topshiriqlarning qiyinligini hisobga olib chiqariladi. Shuning uchun mock natijasi necha ball olishingizni aytib bermaydi, u qaysi mavzuni takrorlash kerakligini ko‘rsatadi. Bo‘sh qoldirilgan topshiriq ball keltirmaydi, javobni har doim belgilang.'),
    h('p', { class: 'small muted' }, 'Sertifikat 3 yil amal qiladi. Manba: ', h('a', { href: 'https://lex.uz/uz/docs/-5044726', target: '_blank', rel: 'noopener' }, 'Vazirlar Mahkamasining 646-son qarori'), ', 1-ilova.'),
    h('h2', { id: 'varaq', style: 'margin-top:40px' }, 'Javoblar varaqasini to‘ldirish'),
    h('p', { class: 'muted' }, 'Bu platformaning qog‘oz testlari uchun varaqa. Rasmiy imtihonda beriladigan varaqa boshqacha ko‘rinishda bo‘lishi mumkin.'),
    h('ol', null,
      h('li', null, 'Yuqoridagi kataklarga ism-familiya va guruhingizni yozing.'),
      h('li', null, 'ID ustunlarida har bir raqam uchun bitta doirachani to‘liq bo‘yang.'),
      h('li', null, '1–35-topshiriqlarda har bir qatorda faqat bitta doirachani to‘q rangli ruchka bilan to‘liq bo‘yang. Ikkita belgi xato hisoblanadi.'),
      h('li', null, '36–45-topshiriqlarda javobni katak ichiga aniq yozing.'),
      h('li', null, 'Varaqni bukmang va burchaklardagi qora belgilarni yopmang — varaq telefon kamerasi bilan tekshiriladi.')),
    h('p', null, h('a', { href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, icon('down', 's'), ' Javoblar varaqasini yuklab olish (PDF, A4)')),
    h('h2', { id: 'qonunlar', style: 'margin-top:40px' }, 'Dasturdagi qonunlar'),
    h('p', null, 'Rasmiy ro‘yxatda 40 ta hujjat bor: Konstitutsiya, 8 ta kodeks, qonunlar va nizomlar. Ro‘yxatda har birining lex.uz havolasi va 2026-yil 1-avgustdan keyin o‘zgargan moddalari ko‘rsatilgan.'),
    h('p', null, h('a', { class: 'btn ghost', href: '#/qonunlar' }, icon('scale', 's'), 'Qonunlar ro‘yxatini ochish')),
    h('div', { class: 'lp-cta-band', style: 'margin-top:40px' }, h('div', null, h('h2', null, 'Mashq qilishni boshlang'), h('p', null, 'Darslar, kartochkalar va 90 daqiqalik mock imtihon — ustoz bergan ID bilan.')),
      h('div', { class: 'row' }, h('a', { class: 'btn big white', href: '#/kirish' }, 'Platformaga kirish'), su ? askLink(su, 'btn big line-w') : null))));
  lp.append(h('footer', { class: 'lp-foot' }, h('span', null, `© ${new Date().getFullYear()} ${brand()} · Huquqshunoslik`), h('a', { href: '#/' }, 'Bosh sahifa')));
}

M.on(/^$/, viewFront); M.on(/^ustozlar$/, viewForTeachers); M.on(/^oquvchilar$/, viewForStudents);
M.on(/^qollanma$/, viewGuide);
const prevStop = M.stopAll;
M.stopAll = () => { if (M.stopQuiz) M.stopQuiz(); if (prevStop) prevStop(); };
})();
