/* DEMO-LAW · landing page, 1-minute quiz, free guide */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const LAWS = ["O‘zbekiston Respublikasi Konstitutsiyasi", "“O‘zbekiston Respublikasining Davlat bayrog‘i to‘g‘risida”gi qonun", "“O‘zbekiston Respublikasining Davlat gerbi to‘g‘risida”gi qonun", "“O‘zbekiston Respublikasining Davlat madhiyasi to‘g‘risida”gi qonun", "“Vijdon erkinligi va diniy tashkilotlar to‘g‘risida”gi qonun", "“Siyosiy partiyalar to‘g‘risida”gi qonun", "“O‘zbekiston Respublikasi Vazirlar Mahkamasi to‘g‘risida”gi qonun", "“Advokatura to‘g‘risida”gi qonun", "O‘zbekiston Respublikasining Budjet kodeksi", "O‘zbekiston Respublikasining Fuqarolik kodeksi", "“O‘zbekiston Respublikasining Fuqaroligi to‘g‘risida”gi qonun", "“Iste’molchilarning huquqlarini himoya qilish to‘g‘risida”gi qonun", "O‘zbekiston Respublikasining Jinoyat kodeksi", "O‘zbekiston Respublikasining Jinoyat-protsessual kodeksi", "O‘zbekiston Respublikasining Ma’muriy javobgarlik to‘g‘risidagi kodeksi", "O‘zbekiston Respublikasining Mehnat kodeksi", "Inson huquqlari bo‘yicha O‘zbekiston Respublikasi Milliy markazi to‘g‘risida NIZOM", "“Mualliflik huquqi va turdosh huquqlar to‘g‘risida”gi qonun", "“Normativ-huquqiy hujjatlar to‘g‘risida”gi qonun", "“Notariat to‘g‘risida”gi qonun", "O‘zbekiston Respublikasining Oila kodeksi", "“Oliy Majlisning inson huquqlari bo‘yicha vakili (Ombudsman) to‘g‘risida”gi qonun", "“Prokuratura to‘g‘risida”gi qonun", "“O‘zbekiston Respublikasining referendumi to‘g‘risida”gi qonun", "O‘zbekiston Respublikasining Saylov kodeksi", "O‘zbekiston Respublikasining Soliq kodeksi", "“Sudlar to‘g‘risida”gi qonun", "O‘zbekiston Respublikasi Adliya vazirligi to‘g‘risida NIZOM", "“O‘zbekiston Respublikasining Xalqaro shartnomalari to‘g‘risida”gi qonun", "“Tabiatni muhofaza qilishi to‘g‘risida”gi qonun", "“Jamiyatda huquqiy ong va huquqiy madaniyatni yuksaltirish tizimini tubdan takomillashtirish to‘g‘risida”gi Prezident farmoni", "“Jismoniy va yuridik shaxslarning murojaatlari to‘g‘risida”gi qonun", "“O‘zbekiston Respublikasida jamoat birlashmalari to‘g‘risida”gi qonun", "“Fuqarolarning o‘zini o‘zi boshqarish organlari to‘g‘risida”gi qonun", "“Mahalliy davlat hokimiyati to‘g‘risida”gi qonun"];

const brand = () => (S.info && S.info.brand) || 'DEMO-LAW';
const tgUrl = (u) => 'https://t.me/' + u;
const telUrl = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
const signUp = () => { const i = S.info || {}; return i.tg ? tgUrl(i.tg) : i.phone ? telUrl(i.phone) : null; };

function topbar(menuItems) {
  const open = () => {
    const ov = h('div', { class: 'lp-menu', role: 'dialog', 'aria-label': 'Menyu' },
      h('button', { class: 'xbtn', 'aria-label': 'Yopish', onclick: () => ov.remove() }, '×'),
      menuItems.map(([href, label]) => h('a', { href, onclick: (e) => { ov.remove(); if (href.startsWith('#') && !href.startsWith('#/')) { e.preventDefault(); const el = document.getElementById(href.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); } } }, label)),
      h('div', { class: 'lp-menu-cta' }, h('a', { href: '#/kirish', class: 'btn big' }, 'O‘quvchi ID bilan kirish'), h('a', { href: '#/ustoz', class: 'btn big ghost' }, 'Ustoz kabinetiga kirish')));
    document.body.append(ov);
  };
  return h('header', { class: 'lp-top' },
    h('a', { class: 'logo', href: '#/', 'aria-label': brand() }, M.mark(), h('div', null, h('b', null, brand()), h('span', null, 'Huquqshunoslik'))),
    h('nav', null, menuItems.map(([href, label]) => h('a', { href, onclick: (e) => { if (href.startsWith('#') && !href.startsWith('#/')) { e.preventDefault(); const el = document.getElementById(href.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); } } }, label))),
    h('div', { class: 'grow' }), M.themeBtn(),
    h('a', { class: 'btn sm', href: '#/kirish', style: 'margin-left:4px' }, 'Kirish'),
    h('button', { class: 'iconbtn menu', 'aria-label': 'Menyu', onclick: open }, icon('menu')));
}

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
const TEACHER = [['students', 'users', 'O‘quvchilar'], ['tasks', 'layers', 'Topshiriqlar'], ['results', 'chart', 'Natijalar'], ['scan', 'scan', 'Skaner']];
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
  return h('div', { class: 'tpanel' }, h('div', { class: 'tside' }, h('h2', null, 'Ustozlar uchun'), tabs), frame);
}

async function viewLanding() {
  const info = S.info || {}; const mats = info.materials || [];
  const contacts = info.phone || info.tg || info.addr;
  document.title = `${brand()} — Huquqshunoslik`;
  const root = document.getElementById('app'); root.replaceChildren();
  const menu = [['#ustozlar', 'Ustozlar uchun'], ['#oquvchilar', 'O‘quvchilar uchun'], ['#materiallar', 'Materiallar'], info.quiz ? ['#sinov', '1 daqiqalik sinov'] : null,
    contacts ? ['#aloqa', 'Bog‘lanish'] : null].filter(Boolean);
  const lp = h('div', { class: 'lp' });
  root.append(lp);
  lp.append(topbar(menu));

  /* hero: what it is, the two ways in, and the product itself (or the teacher's photo, once one is set) */
  const shot = h('div', { class: 'lp-shot', 'aria-hidden': 'true' }, h('img', { class: 'lap', src: 'img/teacher-results-d.webp', alt: '' }), h('img', { class: 'ph', src: 'img/shot-home.webp', alt: '' }));
  let visual = shot;
  if (info.photo) {
    visual = h('div', { class: 'lp-photo' });
    rpc('landing_photo').then((src) => { if (src) fill(visual, h('img', { src, alt: info.teacher ? `Ustoz ${info.teacher}` : 'Ustoz' })); else visual.replaceWith(shot); }).catch(() => visual.replaceWith(shot));
  }
  const su = signUp();
  lp.append(h('section', { class: 'lp-sec lp-hero' },
    h('div', null,
      h('h1', null, 'Huquqshunoslik imtihoniga tizimli tayyorgarlik'),
      h('p', { class: 'lead' }, 'Ustoz dars va topshiriqlarni boshqaradi, o‘quvchi ID bilan kirib tayyorlanadi.'),
      h('div', { class: 'cta2' }, h('a', { class: 'btn big', href: '#/ustoz' }, 'Ustoz kabinetiga kirish'), h('a', { class: 'btn big ghost', href: '#/kirish' }, 'O‘quvchi ID bilan kirish')),
      info.teacher || su ? h('p', { class: 'who' }, info.teacher ? `Ustoz ${info.teacher}` : null, info.teacher && su ? ' · ' : null,
        su ? h('a', { href: su, target: '_blank', rel: 'noopener' }, 'Darsga yozilish') : null) : null),
    visual));

  /* for teachers: the real panel, one tab per section */
  lp.append(h('section', { class: 'lp-sec', id: 'ustozlar' }, teacherPanel()));

  /* for students: how to get in, and three screens (a row on a computer, one at a time on a phone) */
  const shots = [['img/shot-map.webp', 'Xarita: dars, kartochkalar, mashq'], ['img/shot-lesson.webp', 'Dars: qonun matni o‘zgarishsiz'], ['img/shot-mock.webp', 'Mock natijasi va tahlil']];
  const strip = h('div', { class: 'shots scroll-x' }, shots.map(([src, cap]) => h('figure', null, h('button', { class: 'shot', 'aria-label': cap + ' — kattalashtirish', onclick: () => zoom(src) },
    h('img', { src, alt: cap, loading: 'lazy', onerror: (e) => { e.target.closest('figure').remove(); } })), h('figcaption', null, cap))));
  const dots = h('div', { class: 'sdots', 'aria-hidden': 'true' }, shots.map((_, i) => h('i', { class: i ? null : 'on' })));
  let raf = 0;
  strip.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    const mid = strip.scrollLeft + strip.clientWidth / 2; let best = 0, bd = Infinity;
    [...strip.children].forEach((f, i) => { const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === best)); }); }, { passive: true });
  lp.append(h('section', { class: 'lp-sec', id: 'oquvchilar' }, h('h2', null, 'O‘quvchilar uchun'),
    h('p', { class: 'lead' }, 'Ustozingiz bergan 5 xonali ID bilan kiring. Birinchi kirishda o‘zingiz uchun parol yaratasiz.'), strip, dots));

  /* what is available now: the published mocks and the free guide; study topics join once the teacher publishes them */
  const mockCard = (m) => h('article', { class: 'mat mock' }, h('h3', null, m.title), m.note ? h('p', null, m.note) : null,
    h('a', { class: 'btn white', href: '#/kirish' }, 'Platformaga kirish', icon('next', 's')));
  const areas = [1, 2, 3].map((a) => [a, mats.filter((m) => m.area === a)]).filter(([, l]) => l.length);
  lp.append(h('section', { class: 'lp-sec', id: 'materiallar' }, h('h2', null, 'Materiallar'),
    h('div', { class: 'mats' }, mats.filter((m) => !m.area).map(mockCard),
      h('article', { class: 'mat free' }, h('h3', null, 'Bepul qo‘llanma'), h('p', null, 'Imtihon formati, javoblar varaqasi va 35 ta qonun.'),
        h('a', { class: 'btn ghost', href: '#/qollanma' }, 'Qo‘llanmani ochish', icon('next', 's')))),
    areas.length ? h('div', { class: 'topics' }, areas.map(([a, l]) => h('div', null, h('h3', null, M.AREA[a]), h('ul', null, l.map((m) => h('li', null, m.title)))))) : null));

  /* quiz */
  if (info.quiz) { const q = h('section', { class: 'lp-sec', id: 'sinov' }); lp.append(q); quizBlock(q); }

  /* contacts */
  if (contacts) lp.append(h('section', { class: 'lp-sec', id: 'aloqa' }, h('h2', null, 'Bog‘lanish'),
    info.about ? h('p', { class: 'lead' }, info.about) : null,
    h('div', { class: 'contacts' },
      info.tg ? h('a', { class: 'contact', href: tgUrl(info.tg), target: '_blank', rel: 'noopener' }, icon('send'), h('div', null, h('b', null, 'Telegram'), h('span', null, '@' + info.tg))) : null,
      info.phone ? h('a', { class: 'contact', href: telUrl(info.phone) }, icon('phone'), h('div', null, h('b', null, 'Telefon'), h('span', null, info.phone))) : null,
      info.addr ? h('div', { class: 'contact' }, icon('pin'), h('div', null, h('b', null, 'Manzil'), h('span', null, info.addr))) : null)));

  lp.append(h('footer', { class: 'lp-foot' }, h('span', null, `© ${new Date().getFullYear()} ${brand()} · Huquqshunoslik`),
    h('span', { class: 'row' }, h('a', { href: '#/qollanma' }, 'Bepul qo‘llanma'), h('a', { href: '#/ustoz' }, 'Ustoz kabineti'))));
}

/* ------------------------------------------------------------ 1-minute quiz */
async function quizBlock(sec) {
  const box = h('div', { class: 'quiz' });
  fill(sec, box);
  let data = null;
  const start = async () => {
    if (!data) { try { data = await rpc('landing_quiz'); } catch (e) { M.toast(M.msgOf(e), 'bad'); return; } }
    run(data);
  };
  fill(box, h('div', { class: 'qintro' }, h('div', null, h('h2', null, '1 daqiqalik sinov'), h('p', null, '6 ta savol, 60 soniya. Ro‘yxatdan o‘tish shart emas.')),
    h('button', { class: 'btn big', onclick: start }, icon('play', 's'), 'Sinovni boshlash')));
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
    const lvl = ok >= 5 ? ['Imtihonga yaqin', 'Asos mustahkam. Mock imtihon va murakkab mavzular bilan davom eting.'] :
      ok >= 3 ? ['Yaxshi poydevor', 'Asosiy tushunchalar tanish. Xaritalar bo‘yicha muntazam mashq natijani tez oshiradi.'] :
      ['Endi boshlayapsiz', 'Darslar qonun moddalaridan boshlanadi — qadamma-qadam yurish uchun ayni vaqt.'];
    M.snd(ok >= 4 ? 'done' : 'open');
    const wrong = qs.map((q, k) => [q, k]).filter(([q, k]) => picks[k] !== q.a);
    const su = signUp();
    fill(box, h('div', { class: 'result-head' }, h('div', { class: 'ring', style: `--p:${Math.round(ok / qs.length * 100)}` }, h('b', null, ok, h('small', null, '/' + qs.length))),
        h('h3', null, lvl[0]), h('p', { class: 'muted' }, lvl[1])),
      wrong.length ? h('div', { style: 'margin-top:8px' }, h('h4', null, 'Xatolar va to‘g‘ri javoblar'), wrong.map(([q, k]) => h('div', { class: 'why', style: 'margin-bottom:10px' },
        h('b', null, q.q), h('div', { style: 'margin-top:6px' }, picks[k] != null ? h('div', { style: 'color:var(--red)' }, '✗ ', q.o[picks[k]]) : h('div', { class: 'muted' }, '— javob berilmadi'),
          h('div', { class: 'ra' }, '✓ ', q.o[q.a])), h('q', null, q.src), h('small', { class: 'muted' }, q.ref)))) : h('p', { class: 'center ok-msg' }, 'Hammasi to‘g‘ri — zo‘r natija!'),
      status === 'draft' ? h('p', { class: 'tiny muted center' }, 'Sinov savollari ustoz tekshiruvidan o‘tmoqda.') : null,
      h('div', { class: 'row', style: 'justify-content:center;margin-top:14px' }, su ? h('a', { class: 'btn', href: su, target: '_blank', rel: 'noopener' }, 'Darsga yozilish') : null,
        h('a', { class: 'btn ghost', href: '#/kirish' }, 'Platformaga kirish'), h('button', { class: 'btn ghost', onclick: () => quizBlock(box.parentNode) }, icon('refresh', 's'), 'Qayta')));
  }
}

/* ------------------------------------------------------------ free guide (public, shareable) */
async function viewGuide() {
  const root = document.getElementById('app'); root.replaceChildren();
  document.title = `Bepul qo‘llanma — ${brand()}`;
  const lp = h('div', { class: 'lp' }); root.append(lp);
  lp.append(topbar([['#/', 'Bosh sahifa'], ['#format', 'Format'], ['#varaq', 'Javoblar varaqasi'], ['#qonunlar', '35 ta qonun']]));
  const share = async () => {
    const url = location.origin + location.pathname + '#/qollanma', title = 'Huquqshunoslik imtihoni: bepul qo‘llanma';
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); M.toast('Havola nusxalandi', 'ok'); } catch (e) { prompt('Havolani nusxalang:', url); }
  };
  const su = signUp();
  lp.append(h('section', { class: 'lp-sec guide' },
    h('h1', null, 'Huquqshunoslik imtihoni: bepul qo‘llanma'),
    h('p', { class: 'lead', style: 'color:var(--ink2);font-size:18px' }, 'Imtihon tuzilishi, javoblar varaqasini to‘g‘ri to‘ldirish va imtihon dasturidagi qonunchilik hujjatlari ro‘yxati.'),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: share }, icon('share', 's'), 'Ulashish'), h('a', { class: 'btn ghost', href: '#/kirish' }, 'Platformaga kirish')),
    h('h2', { id: 'format', style: 'margin-top:40px' }, 'Format'),
    h('p', null, 'Platformadagi mock imtihonlar rasmiy formatda o‘tadi:'),
    h('div', { class: 'factgrid' }, [['45', 'topshiriq'], ['90', 'daqiqa'], ['1–35', 'test: A, B, C yoki D'], ['36–45', 'ochiq javob: son yoki so‘z']].map(([b, s]) => h('div', null, h('b', null, b), h('span', { class: 'muted' }, s)))),
    h('p', null, 'Topshiriqlar uchta yo‘nalishdan olinadi:'),
    h('ol', null, [1, 2, 3].map((a) => h('li', null, h('b', null, M.AREA[a]), ' — ', AREA_TEXT[a]))),
    h('h2', { id: 'varaq', style: 'margin-top:40px' }, 'Javoblar varaqasini to‘ldirish'),
    h('ol', null,
      h('li', null, 'Yuqoridagi kataklarga ism-familiya va guruhingizni yozing.'),
      h('li', null, 'ID ustunlarida har bir raqam uchun bitta doirachani to‘liq bo‘yang.'),
      h('li', null, '1–35-topshiriqlarda har bir qatorda faqat bitta doirachani to‘q rangli ruchka bilan to‘liq bo‘yang. Ikkita belgi xato hisoblanadi.'),
      h('li', null, '36–45-topshiriqlarda javobni katak ichiga aniq yozing.'),
      h('li', null, 'Varaqni bukmang va burchaklardagi qora belgilarni yopmang — varaq telefon kamerasi bilan tekshiriladi.')),
    h('p', null, h('a', { href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, icon('down', 's'), ' Javoblar varaqasini yuklab olish (PDF, A4)')),
    h('h2', { id: 'qonunlar', style: 'margin-top:40px' }, 'Imtihon dasturidagi qonunchilik hujjatlari'),
    h('p', { class: 'muted' }, 'Ushbu hujjatlarga o‘quv dasturidagi mavzular doirasida murojaat qilinadi. Matnlar bilan lex.uz saytida tanishish mumkin.'),
    h('ol', { class: 'laws' }, LAWS.map((t) => h('li', null, t))),
    h('div', { class: 'lp-cta-band', style: 'margin-top:40px' }, h('div', null, h('h2', null, 'Mashq qilishni boshlang'), h('p', null, 'Darslar, kartochkalar va 90 daqiqalik mock imtihon — ustoz bergan ID bilan.')),
      h('div', { class: 'row' }, h('a', { class: 'btn big white', href: '#/kirish' }, 'Platformaga kirish'), su ? h('a', { class: 'btn big line-w', href: su, target: '_blank', rel: 'noopener' }, 'Darsga yozilish') : null))));
  lp.append(h('footer', { class: 'lp-foot' }, h('span', null, `© ${new Date().getFullYear()} ${brand()} · Huquqshunoslik`), h('a', { href: '#/' }, 'Bosh sahifa')));
}

M.on(/^$/, viewLanding);
M.on(/^qollanma$/, viewGuide);
const prevStop = M.stopAll;
M.stopAll = () => { if (M.stopQuiz) M.stopQuiz(); if (prevStop) prevStop(); };
})();
