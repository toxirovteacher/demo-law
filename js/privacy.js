/* DEMO-LAW · privacy page (#/maxfiylik) and the printed consent slip. Drafts: a lawyer reads both before other teachers' real students come. */
(function () {
'use strict';
const { h, icon, S } = M;
const brand = () => (S.info && S.info.brand) || 'DEMO-LAW', owner = () => (S.info && S.info.teacher) || '';
const PARTS = () => [
  ['Nimalar saqlanadi', 'Ism (yoki familiya va ismning bosh harfi), guruh, ID raqam, javoblar, natijalar va kirgan kunlaringiz. Telefon raqami faqat ustoz yozgan bo‘lsa.'],
  ['Nima uchun', 'Imtihonga tayyorgarlik va ustozingiz natijangizni ko‘rib borishi uchun.'],
  ['Kim ko‘radi', `O‘z ustozingiz va ma’lumotlar bazasini boshqaradigan platforma egasi${owner() ? ` (${owner()})` : ''}. Boshqa ustozlar ko‘rmaydi. Guruhdoshlaringiz reytingda ismingiz va ballingizni ko‘radi.`],
  ['Qayerda', 'Germaniyadagi serverda, Supabase xizmatida. Bu Singapur kompaniyasi, texnik yordami AQShdan ishlashi mumkin.'],
  ['Qancha vaqt', 'Ustozingiz yoki platforma egasi o‘chirguncha. Zaxira nusxalar 8 haftagacha saqlanadi va keyingi zaxira olinganda o‘chadi.'],
  ['Huquqlaringiz', 'Ma’lumotingizni ko‘rish, tuzatish va o‘chirishni so‘rashingiz mumkin: ustozingizga yoki platforma egasiga yozing. Profilda tayyor so‘rov bor.']];
/* a teacher who signs up alone: docs/papers/maxfiylik-ustoz.md word for word, a draft like the offer. Shown only while the sale is open, or to a teacher who has a plan */
const forTeachers = () => (M.sale() || M.paying() ? h('section', { class: 'card', id: 'privTeacher' }, h('h2', null, M.PAPERS.teacher.title), M.paperDraft(), M.paper(M.PAPERS.teacher, 'h3')) : null);      // docs/papers/maxfiylik-ustoz.md, in papers.js
async function viewPrivacy() {
  const main = M.page({ title: 'Maxfiylik', back: () => (history.length > 1 ? history.back() : (location.hash = '#/')), cls: 'narrow' });
  main.append(...[h('h1', null, 'Ma’lumotlaringiz haqida'), h('div', { class: 'card' }, PARTS().map(([t, x], i) => [h('h3', { style: i ? 'margin:18px 0 4px' : 'margin:0 0 4px' }, t), h('p', { style: 'margin:0' }, x)])), forTeachers(),
    S.info && S.info.tg ? h('a', { class: 'btn ghost block', href: 'https://t.me/' + S.info.tg, target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Platforma egasiga yozish') : null].filter(Boolean));
}
const line = (w) => h('i', { class: 'ln', style: `width:${w}` });
function slip() {
  const me = (S.tme && S.tme.name) || '';
  return h('section', { class: 'slip' }, h('header', null, M.mark(), h('b', null, brand()), h('span', null, 'Huquqshunoslik')), h('h1', null, 'Rozilik varaqasi'),
    h('p', null, 'Men, ', line('92mm'), ' (F.I.Sh.),'), h('p', { class: 'ch' }, h('span', null, h('i', { class: 'bx' }), 'o‘zim haqimdagi'), h('span', null, h('i', { class: 'bx' }), 'farzandim ', line('74mm'), ' (F.I.Sh.) haqidagi')),
    h('p', null, `ma’lumotlar (ism, guruh, ID raqam, yozilgan bo‘lsa telefon raqami, javoblar, natijalar, kirgan kunlar) imtihonga tayyorgarlik uchun ${brand()} platformasida saqlanishi va ishlatilishiga roziman.`),
    h('p', null, 'Ma’lumotlar Germaniyadagi serverda, Supabase xizmatida saqlanadi. Ularni o‘qituvchi ', me ? h('b', null, me) : line('50mm'), ' va platforma egasi ', owner() ? h('b', null, owner()) : line('50mm'), ' ko‘radi.'),
    h('p', null, 'Muddat: ', line('60mm')), h('p', null, 'Rozilikni istalgan vaqtda qaytarib olishim mumkin, shunda ma’lumotlar o‘chiriladi.'), h('p', { class: 'sg' }, 'Sana: ', line('38mm'), ' Imzo: ', line('48mm')));
}
M.slipPrint = () => M.toPrinter(h('div', { class: 'slips' }, slip(), slip()), null);
M.on(/^maxfiylik$/, viewPrivacy);
})();
