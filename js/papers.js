/* DEMO-LAW · the three papers of docs/papers, word for word: the offer (#/oferta), the agreement about students' data (#/kelishuv), the teacher part of #/maxfiylik.
   The papers are the source: change them there first, then here. test/sales_test.js compares every line.
   '# …' a heading, 'text' a paragraph, [ … ] a list, { rows } a table, { ol } numbered points (some with a list of their own) */
(function () {
'use strict';
const { h, icon } = M;
const OFFER = { title: 'Ommaviy oferta: DEMO-LAW dasturidan foydalanish', parts: [
  'Tahrir: [raqam], sana: [kun.oy.yil]',
  '# 1. Sotuvchi',
  '[F.I.Sh. yoki YaTT nomi], [o‘zini o‘zi band qilgan shaxs / yakka tartibdagi tadbirkor: TEKSHIRILSIN], STIR/JSHSHIR: [raqam], manzil: [manzil] [TEKSHIRILSIN: uy manzili yozilishi shartmi], telefon: [raqam], Telegram: [@nom].',
  '# 2. Nima sotiladi',
  'Internetdagi DEMO-LAW dasturiga vaqtincha kirish huquqi: mock testlar, javoblarni tekshirish va natijalar. Xaridor — ustoz. U dasturdan o‘z o‘quvchilari bilan foydalanadi.',
  ['Dastur mashq qilish uchun. Imtihon natijasi va sertifikat olish kafolatlanmaydi.', 'Dastur rasmiy imtihon tashkilotchisiga tegishli emas.', 'Yozma javoblarni qog‘oz testda ustozning o‘zi tasdiqlaydi.', 'Huquqshunos hali tasdiqlamagan testda bu ochiq yozib qo‘yiladi.'],
  '# 3. Narxlar, 30 kun uchun',
  { rows: [['O‘quvchilar soni', 'Narx'], ['15 nafargacha', '99 000 so‘m'], ['30 nafargacha', '178 000 so‘m'], ['60 nafargacha', '246 000 so‘m'], ['60 nafardan ko‘p', 'alohida taklif, kelishuv bo‘yicha']] },
  ['30 kun — 30 marta 24 soat. Faqat faol o‘quvchilar hisoblanadi.', 'Tarif olinayotganda sinfdagi faol o‘quvchilar soni undan oshmasligi kerak. To‘langan davrda ular tarifdan 2 nafargacha oshishi mumkin, keyingisi uchun kattaroq tarif kerak.', 'Keyingi davr uchun kichikroq tarif to‘langan bo‘lsa, yangi o‘quvchi qo‘shishda shu kichik tarif soni hisobga olinadi.', 'Kattaroq tarifga davr ichida o‘tilsa, yangi 30 kun shu kundan boshlanadi. Foydalanilmagan kunlar puli narxdan ayriladi. Masalan, 99 000 so‘mlik tarifdan 12 kun qolgan bo‘lsa: 178 000 − 99 000 × 12 / 30 = 138 400 so‘m. Ayriladigan pul 100 so‘mgacha pastga yaxlitlanadi. U yangi narxga yaqin yoki undan katta bo‘lsa, almashtirish sotuvchi bilan kelishiladi.'],
  '# 4. Bepul sinov',
  '14 kun, 60 nafargacha o‘quvchi, sinov uchun ochilgan mock testlar. Karta so‘ralmaydi. Sinov birinchi o‘quvchi parol qo‘ygan kundan, kechi bilan ro‘yxatdan o‘tgandan 14 kun keyin boshlanadi. Bir ustozga bir marta beriladi.',
  '# 5. To‘lov va boshlanish',
  ['To‘lov faqat kabinetda ko‘rsatilgan rasmiy usulda qabul qilinadi. **Hech qachon avtomatik pul yechilmaydi**: har bir davr uchun ustozning o‘zi to‘laydi.', 'Ustoz ro‘yxatdan o‘tishda belgi qo‘yib, shu ofertani va o‘quvchilar ma’lumotlari haqidagi kelishuvni qabul qiladi. Sotib olish to‘lov bilan tasdiqlanadi [TEKSHIRILSIN: qabul qilish (aksept) qaysi paytdan].', 'To‘lovdan keyin elektron chek beriladi [TEKSHIRILSIN: chekni kim beradi].', 'To‘lov xizmati orqali to‘langanda tarif o‘zi ochiladi. Boshqa usulda sotuvchi pul kelganini tekshirgach ochiladi. Davr boshlanishida to‘lov tasdiqlangan payt hisobga olinadi.', 'Tarifni uzaytirish davr tugashiga 7 kun qolganda ochiladi.', 'Sinov yoki to‘langan davr tugamay to‘lansa, yangi davr uning oxiridan boshlanadi. Qo‘shimcha 7 kunda to‘lansa, eski davr tugagan paytdan. Undan keyin to‘lansa, to‘lov tasdiqlangan paytdan.', 'Sinov paytida to‘lansa, tanlangan tarifning o‘quvchilar soni va materiallari shu kundan amal qiladi, 30 kun esa sinov tugagach boshlanadi.'],
  '# 6. Davr tugaganda',
  ['To‘langan davrdan keyin yana 7 kun ishlash mumkin, faqat yangi o‘quvchi qo‘shilmaydi va yopilgani qayta ochilmaydi. Bepul sinovdan keyin bunday 7 kun yo‘q.', 'So‘ng kabinet «faqat o‘qish» holatiga o‘tadi: yangi topshiriq, yangi o‘quvchi va yangi qog‘oz test yopiladi. O‘quvchilar oldin ochgan ishini 7 kun ichida tugatadi.', 'Eski natijalarni ko‘rish, yuklab olish va o‘chirish har doim ochiq. To‘lansa, hammasi yana ochiladi.', 'Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin sotuvchi uni o‘chirishi mumkin, oldin ustozga o‘zi yozadi [TEKSHIRILSIN: muddat].'],
  '# 7. Pulni qaytarish [TEKSHIRILSIN: butun band]',
  ['Birinchi to‘lovdan keyin 7 kun ichida to‘liq qaytariladi, agar sinovdagilardan tashqari ko‘pi bilan 2 ta mock test berilgan yoki chop etilgan bo‘lsa.', 'Ikki marta to‘langan yoki dastur bizning aybimiz bilan ishlamagan bo‘lsa, to‘liq qaytariladi.', 'Boshqa hollarda sotuvchi so‘rovni alohida ko‘rib chiqadi. Qonunda berilgan huquqlaringiz saqlanadi.', 'Pul qaytarilsa, shu to‘lov ochgan davr darhol tugaydi, kabinet o‘chirilmaydi. Sinov yoki boshqa to‘langan davr hali tugamagan bo‘lsa, u davom etadi, aks holda kabinet «faqat o‘qish» holatiga o‘tadi. So‘rov: Telegram [@nom] yoki telefon [raqam].'],
  '# 8. Tanaffuslar',
  'Dastur bir kundan uzoq ishlamasa, yo‘qotilgan kunlar to‘langan davrga so‘rov bo‘yicha qo‘shiladi: Telegram [@nom] yoki telefon [raqam].',
  '# 9. Ustozning majburiyatlari',
  ['Dasturdan faqat o‘z o‘quvchilari uchun foydalanish, testlarni boshqalarga sotmaslik va ommaga tarqatmaslik.', 'Haqiqiy o‘quvchini faqat rozilik varaqasi imzolangandan keyin qo‘shish. 18 yoshga to‘lmaganlar uchun ota-ona yoki vasiy imzolaydi. Batafsil: «O‘quvchilar ma’lumotlari haqida kelishuv».', 'Parolni boshqalarga bermaslik.'],
  '# 10. Murojaat va nizolar',
  'Savol va shikoyatlarga 2 ish kunida javob beriladi: Telegram [@nom], telefon [raqam]. Kelishib bo‘lmasa, nizo O‘zbekiston Respublikasi qonunlariga ko‘ra hal qilinadi [TEKSHIRILSIN: sud va tartib].',
  '# 11. O‘zgarishlar',
  'Yangi tahrir saytda sanasi bilan e’lon qilinadi. To‘langan davr uchun shartlar va narx o‘zgarmaydi. Oferta va o‘quvchilar ma’lumotlari haqidagi kelishuvning tahriri bitta: ular birga o‘zgaradi.'] };
const AGREE = { title: 'O‘quvchilar ma’lumotlari haqida kelishuv', parts: [
  'Tahrir: [raqam], sana: [kun.oy.yil]. Kelishuv va ofertaning tahriri bitta: ular birga o‘zgaradi.',
  'Tomonlar: **Platforma** — [F.I.Sh. yoki YaTT nomi], DEMO-LAW egasi. **Ustoz** — saytda o‘zi ro‘yxatdan o‘tib kabinet ochgan shaxs. [TEKSHIRILSIN: qonun bo‘yicha kim «mulkdor», kim «operator»]',
  { ol: [
    '**Qaysi ma’lumotlar.** O‘quvchining ismi (yoki familiya va ismning bosh harfi), guruhi, ID raqami, javoblari, natijalari, kirgan kunlari. Telefon raqami faqat ustoz yozsa. Rasm, pasport va sog‘liq haqidagi ma’lumotlar kiritilmaydi.',
    '**Nima uchun.** Faqat imtihonga tayyorgarlik va natijani kuzatish uchun.',
    ['**Ustoz va’dasi**', ['Haqiqiy o‘quvchini faqat rozilik varaqasi imzolangandan keyin qo‘shadi. 18 yoshga to‘lmaganlar uchun ota-ona yoki vasiy yozma imzo qo‘yadi [TEKSHIRILSIN: 16–17 yosh, elektron rozilik].', 'Varaqalarni saqlaydi va so‘ralganda ko‘rsatadi [TEKSHIRILSIN: qancha vaqt].', 'Varaqasiz ko‘pi bilan 5 ta o‘ylab topilgan o‘quvchi bilan sinab ko‘radi.', 'Natijalarni roziliksiz boshqalarga bermaydi, parolini hech kimga aytmaydi.']],
    ['**Platforma va’dasi**', ['Ma’lumotlarni sotmaydi, reklama uchun ishlatmaydi, boshqa ustozlarga ko‘rsatmaydi.', 'Bazaga faqat texnik ish, zaxira nusxa va xavfsizlik uchun kiradi.', 'Mas’ul shaxs: [F.I.Sh., telefon].']],
    '**Qayerda saqlanadi.** Germaniyada, Supabase xizmatida. O‘quvchi va ota-ona bundan rozilik varaqasida xabar topadi [TEKSHIRILSIN].',
    '**Sizib chiqsa.** Buni birinchi sezgan tomon ikkinchisiga darhol aytadi. Platforma vakolatli organga 24 soat ichida, tafsilotlarni 72 soat ichida xabar qiladi [TEKSHIRILSIN: qaysi organ, qanday shaklda].',
    '**O‘chirish.** O‘quvchi yoki ota-ona so‘rasa, ustoz o‘quvchini o‘chiradi; qila olmasa, platforma 2 ish kunida yordam beradi. Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin platforma egasi uni o‘chirishi mumkin, oldin ustozga o‘zi yozadi [TEKSHIRILSIN: muddat]. Zaxira nusxalardan 8 haftagacha o‘chadi.',
    '**Javobgarlik.** Rozilik olinmagani uchun ustoz, dastur xavfsizligi uchun platforma javob beradi [TEKSHIRILSIN: bunday taqsimlash haqiqiymi].',
    '**Qabul qilish va muddat.** Ustoz ro‘yxatdan o‘tishda belgi qo‘yib qabul qiladi. Qabul qilingan sana va tahrir kabinet bilan birga saqlanadi va birga o‘chiriladi. Kelishuv kabinet ochilgandan ma’lumotlar o‘chirilguncha amal qiladi.'] }] };
const TEACHER = { title: 'Ustoz ma’lumotlari haqida', parts: [
  '# Nimalar saqlanadi',
  ['Ismingiz va parolingizning shifrlangan izi (parolning o‘zi saqlanmaydi).', 'Telegram orqali tasdiqlangan telefon raqamingiz va Telegram hisobingizning raqami.', 'Tarif, buyurtmalar va to‘lovlar: summa, sana, chek yoki to‘lov raqami.', 'Ro‘yxatdan o‘tgan va oxirgi kirgan vaqtingiz, oferta va kelishuv qabul qilingan sana, ularning tahriri.', 'Suiiste’molning oldini olish uchun: noto‘g‘ri urinishlar soni va internet manzilingizning (IP) shifrlangan izi, qisqa vaqt.'],
  '# Nimalar saqlanmaydi',
  'Karta raqami. Uni faqat to‘lov xizmati ko‘radi. Telegramdagi yozishmalaringiz va kontaktlaringiz ham olinmaydi: faqat o‘zingiz yuborgan raqam.',
  '# Nima uchun',
  'Kabinetga kirish, parolni tiklash, tarifni ochish, muddat haqida eslatish va soliq hisobi uchun. Reklama uchun boshqalarga berilmaydi.',
  '# Kim ko‘radi',
  'Platforma egasi [F.I.Sh.]. O‘quvchilar va boshqa ustozlar tasdiqlangan telefoningizni, Telegram raqamingizni va to‘lovlaringizni ko‘rmaydi. O‘quvchilaringiz faqat Sozlamalarda o‘zingiz yozgan aloqa ma’lumotini ko‘radi. To‘lovni to‘lov xizmati [nomi], xabarlarni Telegram olib boradi: ularning o‘z qoidalari bor.',
  '# Qayerda',
  'Germaniyadagi serverda, Supabase xizmatida. [TEKSHIRILSIN: Vazirlar Mahkamasining 415-son qarori oddiy bulut xizmatiga ham tegishlimi]',
  '# Qancha vaqt',
  ['Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin platforma egasi uni o‘chirishi mumkin, oldin sizga o‘zi yozadi [TEKSHIRILSIN: muddat].', 'Ro‘yxatdan o‘tish tugallanmasa, telefon va Telegram raqami bir necha kunda o‘chiriladi.', 'To‘lov yozuvlari (ismingiz, summa, sana, chek yoki to‘lov raqami) kabinet o‘chirilgandan keyin ham soliq hisobi uchun qoladi [TEKSHIRILSIN: necha yil].', 'Zaxira nusxalar: 8 haftagacha.'],
  '# Huquqlaringiz',
  'Ma’lumotingizni ko‘rish, tuzatish, yuklab olish va o‘chirishni so‘rashingiz mumkin: Telegram [@nom], telefon [raqam]. Javob: 2 ish kuni.'] };
M.PAPER_DRAFT = true;      // until a lawyer has read them. «Savdo» lists it as missing as long as this stands
M.paperDraft = () => (M.PAPER_DRAFT ? h('div', { class: 'proof' }, icon('info'), h('div', null, h('b', null, 'Qoralama. '), 'Yurist o‘qimaguncha kuchga kirmaydi.')) : null);
/* the offer names the agreement: there it is a link */
const link = (t) => t.split('«' + AGREE.title + '»').flatMap((x, i) => (i ? ['«', h('a', { href: '#/kelishuv' }, AGREE.title), '»', x] : [x])), rich = (t) => t.split('**').map((x, i) => (i % 2 ? h('b', null, x) : link(x)));
const EDITION = /^Tahrir: \[raqam\], sana: \[kun\.oy\.yil\](\. )?/;
/* head: the tag of the headings; version: which edition stands now (null = not known here, then nothing is said about it) */
function part(x, head, version) {
  if (Array.isArray(x)) return h('ul', null, x.map((t) => h('li', null, rich(t))));
  if (x.rows) return h('table', { class: 'tbl' }, h('tbody', null, x.rows.map((r, i) => h('tr', null, r.map((c) => h(i ? 'td' : 'th', null, c))))));
  if (x.ol) return h('ol', null, x.ol.map((t) => (Array.isArray(t) ? h('li', null, rich(t[0]), part(t[1])) : h('li', null, rich(t)))));
  if (x.startsWith('# ')) return h(head, null, x.slice(2));
  if (!EDITION.test(x)) return h('p', null, rich(x)); const t = x.replace(EDITION, (m, dot) => (version ? `Tahrir: ${version}${dot || ''}` : '')); return t ? h('p', { class: 'muted' }, t) : null;
}
M.paper = (p, head, version) => p.parts.map((x) => part(x, head, version)); M.PAPERS = { offer: OFFER, agree: AGREE, teacher: TEACHER };
/* #/oferta and #/kelishuv: while the sale is open; when it is closed, for the owner and for a teacher who has a plan */
const page = (p, id, title) => async () => {
  try { M.S.info = await M.rpc('app_info'); } catch (e) { /* what is known already is good enough */ }      // the edition that stands now, and whether the sale is open now
  const s = M.sale(), me = s ? null : M.S.tme || (M.tTok() ? await M.rpc('whoami', { p_token: M.tTok() }).catch(() => null) : null);
  if (!s && !(M.S.info && M.S.info.v >= 8 && me && (me.owner || (me.plan && me.plan.state !== 'free')))) { location.replace('#/ustozlar'); return; }
  M.page({ title, back: () => (history.length > 1 ? history.back() : (location.hash = '#/ustozlar')), cls: 'narrow' }).append(h('article', { id, class: 'offer' }, M.paperDraft(), h('h1', null, p.title), M.paper(p, 'h2', s && s.offer)));
};
M.on(/^oferta$/, page(OFFER, 'offer', 'Oferta')); M.on(/^kelishuv$/, page(AGREE, 'agree', 'Kelishuv'));
})();
