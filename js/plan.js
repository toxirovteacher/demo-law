/* DEMO-LAW · plans, trial, sign-up and payment (database addition 008). Before it, and for free teachers, students and the sample class, nothing of this shows.
   #/boshlash a new teacher · #/tiklash forgotten password · (#/oferta and #/kelishuv: papers.js) · #/t/obuna the teacher's own plan · #/t/savdo the owner: door, payments, offers */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M, call = (fn, a) => M.call(fn, a), DAY = 864e5;
const eight = () => !!(S.info && S.info.v >= 8);
M.sale = () => (eight() && S.info.sale && S.info.sale.open ? S.info.sale : null);      // what the front pages may offer; null = the door is shut
const som = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0so‘m'; M.som = som;
const day = (d) => M.fmtDate(d), plus = (d, n) => new Date(new Date(d).getTime() + n * DAY), short = (id) => String(id).slice(0, 8).toUpperCase(), ext = { target: '_blank', rel: 'noopener' };
const tel9 = (t) => { const d = String(t || '').replace(/\D/g, ''); return /^998\d{9}$/.test(d) ? d.slice(3) : /^\d{9}$/.test(d) ? d : ''; }, telShow = (p) => `+998 ${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5, 7)} ${p.slice(7)}`;
let stops = []; const before = M.stopAll; M.stopAll = () => { stops.forEach((f) => f()); stops = []; if (before) before(); };
/* ask again every few seconds, and at once when the page is looked at again (back from Telegram or from the bank) */
const every = (ms, fn) => { const see = () => { if (!document.hidden) fn(); }, t = setInterval(see, ms); document.addEventListener('visibilitychange', see); stops.push(() => { clearInterval(t); document.removeEventListener('visibilitychange', see); }); };
/* on a computer the phone reads the address from the screen (hidden on a phone by CSS) */
const qr = (url, say) => { const q = M.qr(url, 'M'), n = q.size + 4; return h('figure', { class: 'jqr' }, M.svgEl(`<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QR kod"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#0F2A21" d="${M.qrPath(q, 2, 2, 1)}"/></svg>`), h('figcaption', null, say)); };
const hello = (h1, p) => h('div', { class: 'hello' }, M.mark(), h('h1', null, h1), p ? h('p', null, p) : null);
/* the seller: a teacher asks him, sends him the receipt. null = he has given no way to reach him, then nothing on the page may lead there */
const seller = (tg, t = 'Telegramda yozish') => (tg ? Object.assign({ t, href: M.tgUrl(tg), tg }, ext) : M.askTeacher(t)), sellerLink = (w, cls, label) => h('a', { class: cls, href: w.href, target: w.target, rel: w.rel }, label || w.t);
const errBox = () => h('div', { class: 'err', role: 'alert' }), num = (t) => +String(t).replace(/\D/g, '');

/* ------------------------------------------------------------ the state of a class, and the slim line on every teacher page */
const KEYS = ['state', 'until', 'max', 'plan', 'plan_title', 'held', 'since', 'next', 'days', 'used'], early = (p) => p.state === 'trial' && !p.held && new Date(p.until) - Date.now() > 14 * DAY, waiting = (p) => early(p) && !p.next;      // early: the trial has not begun, so every day after it is only the latest possible one; waiting: and nothing is paid yet
M.paying = () => { const p = !M.demo && S.tme && !S.tme.owner && S.tme.plan; return p && p.state !== 'free' ? p : null; };
const readOnly = () => (M.paying() || {}).state === 'read_only'; M.readOnly = readOnly;
const full = (p) => (p.next ? Math.ceil((new Date(p.next.ends) - Date.now()) / DAY) : p.days);      // days that are paid, the next period too
function lineOf(p) {
  if (p.held) return ['', 'Muddat tugagan, kabinet ishlayapti'];
  if (p.state === 'trial') return p.next ? ['', 'Obuna to‘langan'] : [p.days <= 4 ? 'warn' : '', waiting(p) ? 'Bepul sinov: 14 kun' : p.days <= 1 ? 'Bepul sinov: oxirgi kun' : `Bepul sinov: ${p.days} kun qoldi`];
  if (p.state === 'active') return [full(p) <= 7 ? 'warn' : '', full(p) <= 1 ? 'Obuna: oxirgi kun' : `Obuna: ${full(p)} kun qoldi`];
  return p.state === 'grace' ? ['bad', `Obuna tugadi, yana ${p.days} kun ishlaydi`] : ['bad', `${p.plan ? 'Obuna' : 'Sinov'} tugadi: faqat o‘qish`];
}
function drawLine() {
  const box = document.getElementById('planBox'); if (!box) return; const p = M.paying(); if (!p) { fill(box); return; }
  const [cls, say] = lineOf(p); fill(box, h('a', { class: 'planbar ' + cls, href: '#/t/obuna' }, h('b', null, say), p.max ? h('span', { class: p.used > p.max ? 'over' : null }, `${p.used} / ${p.max} o‘quvchi`) : null, icon('next', 's')));
}
M.planBar = () => {
  if (!eight() || M.demo || !S.tme || S.tme.owner || (S.tme.plan && S.tme.plan.state === 'free')) return null;
  const box = h('div', { id: 'planBox' }); if (/^#\/t\/obuna/.test(location.hash)) return null; setTimeout(() => { drawLine(); M.planFresh(); }, 0); return box;
};
/* the numbers come with the sign-in check; asked again after five minutes, or at once when something was changed here (now) */
let asking = null;
M.planFresh = (now) => {
  const me = S.tme; if (!eight() || M.demo || !me || me.owner || !M.tTok()) return Promise.resolve();
  if (asking) return now ? asking.then(() => M.planFresh(true)) : asking;
  if (!me.planAt && me.plan) me.planAt = Date.now(); if (!now && me.plan && Date.now() - me.planAt < 3e5) return Promise.resolve(); me.planAt = Date.now();
  return (asking = rpc('whoami', { p_token: M.tTok() }).then((w) => { if (w && w.role === 'teacher' && w.plan && S.tme === me) { me.plan = w.plan; drawLine(); } }).catch(() => {}).finally(() => { asking = null; }));
};
M.planReady = () => (S.tme && S.tme.plan ? Promise.resolve() : M.planFresh());      // right after a sign-in it is not known yet
/* why something was refused, with the way out */
const WHY = {
  read_only: () => (M.paying() && M.paying().state === 'grace' ? 'Obuna muddati tugagan: yangi o‘quvchi qo‘shilmaydi.' : M.MSG.read_only),
  plan_full: () => 'O‘quvchilar soni chegaraga yetdi. Yana qo‘shish uchun kattaroq tarif kerak.', not_in_trial: () => M.MSG.not_in_trial };
M.planWhy = (e, more) => { const w = WHY[e && e.code]; return w && !M.demo && M.tTok() ? [w() + (more || '') + ' ', h('a', { href: '#/t/obuna' }, 'Obuna sahifasi')] : null; };
M.planStop = (e) => (!WHY[e && e.code] || e.code === 'plan_full' ? null : h('div', { class: 'card center', id: 'planStop' }, icon('lock', 'l'), h('h2', null, e.code === 'read_only' ? 'Muddat tugagan' : 'Bu material sinovga kirmaydi'),
  h('p', { class: 'muted' }, e.code === 'read_only' ? 'Kabinet faqat o‘qish uchun ochiq. Savollar to‘lovdan keyin yana ochiladi.' : 'Sinov davrida faqat sinov uchun ajratilgan materiallar ochiq.'), h('a', { class: 'btn', href: '#/t/obuna' }, 'Obuna sahifasi')));
/* read only: what still works, what does not */
const list = (cls, ic, l) => h('ul', { class: 'rules ' + cls }, l.map((x) => h('li', null, icon(ic, 's'), h('span', null, x))));
function whatWorks(p) {
  const end = p.since ? plus(p.since, 7) : null, kids = end && end > new Date();
  return h('div', { class: 'two' }, h('div', null, h('h3', null, 'Ishlaydi'), list('', 'check', ['Natijalar, reyting va hisobotlar', 'Natijalarni yuklab olish va chop etish', 'O‘quvchini o‘chirish', kids ? `O‘quvchilar boshlagan ishini tugatadi: ${day(end)} gacha` : null].filter(Boolean))),
    h('div', null, h('h3', null, 'Yopiq'), list('no', 'lock', ['Yangi topshiriq berish', 'Yangi o‘quvchi qo‘shish', 'Yangi qog‘oz test natijasi', kids ? 'O‘quvchilar uchun yangi topshiriqlar' : 'O‘quvchilar uchun topshiriqlar'])));
}
M.shutCard = () => (readOnly() ? h('section', { class: 'card', id: 'roCard' }, h('h2', null, 'Kabinet faqat o‘qish uchun ochiq'), whatWorks(M.paying()), h('a', { class: 'btn', href: '#/t/obuna' }, 'Obuna sahifasi')) : null);

/* ------------------------------------------------------------ #/t/obuna */
/* the days as the bubbles of an answer sheet: filled = still there */
const bubbles = (left, of) => (left >= 0 && left <= of && of <= 31 ? h('div', { class: 'bubs', 'aria-hidden': 'true' }, Array.from({ length: of }, (_, i) => h('i', { class: i < left ? 'on' : '' }))) : null);
const span = (n) => Math.round((new Date(n.ends) - new Date(n.starts)) / DAY);
function headOf(p) {
  if (p.state === 'free') return ['Kabinetingiz bepul', 'Muddati ham, to‘lovi ham yo‘q.'];
  if (p.held) return ['Muddat tugagan, kabinet ishlayapti', 'Hozir to‘lov qabul qilinmaydi, shuning uchun hech narsa yopilmaydi: o‘quvchilar ham, topshiriqlar ham oldingidek ishlaydi.'];
  const begins = early(p) ? `birinchi o‘quvchingiz parol qo‘ygan kuni boshlanadi, kechi bilan ${day(plus(p.until, -14))}.` : '';
  if (begins && p.next) return ['Obuna to‘langan', `Sinov ${begins} To‘langan ${span(p.next)} kun sinov tugagach boshlanadi.`];
  if (p.state === 'trial' && p.next) return ['Obuna to‘langan', `Sinov ${day(p.until)} gacha davom etadi, keyin to‘langan davr boshlanadi: ${day(p.next.ends)} gacha.`];
  if (begins) return ['14 kun bepul sinov', `Sinov ${begins}`];
  if (p.state === 'trial') return [p.days <= 1 ? 'Bepul sinov: oxirgi kun' : `Bepul sinov: ${p.days} kun qoldi`, `${day(p.until)}, ${M.fmtTime(p.until)} gacha. Avtomatik pul yechilmaydi.`];
  if (p.state === 'active') return [p.days <= 1 ? 'Obuna: oxirgi kun' : `Obuna: ${p.days} kun qoldi`, p.next ? `${day(p.until)} gacha. Keyingi davr ham to‘langan: ${day(p.next.ends)} gacha.` : `${day(p.until)}, ${M.fmtTime(p.until)} gacha. Avtomatik pul yechilmaydi.`];
  if (p.state === 'grace') return [`Obuna tugadi, yana ${p.days} kun ishlaydi`, `${day(p.until)} gacha hammasi ochiq, faqat yangi o‘quvchi qo‘shilmaydi.${p.pay === null ? '' : ' Keyin kabinet faqat o‘qish uchun ochiq qoladi.'}`];
  return ['Kabinet faqat o‘qish uchun ochiq', 'Hech narsa o‘chirilmaydi. To‘lovdan keyin hammasi yana ochiladi.'];
}
function stateCard(p, ordered) {
  const [h2, say] = headOf(p), pct = p.max ? Math.min(100, Math.round(p.used / p.max * 100)) : 0, run = !p.held && (p.state === 'trial' || p.state === 'active') && !(p.state === 'trial' && p.next);
  return h('section', { class: 'card pst ' + (p.held ? '' : p.state), id: 'planState' }, h('h2', null, h2), h('p', { class: 'muted' }, say), run ? bubbles(waiting(p) ? 14 : p.days, p.state === 'trial' ? 14 : 30) : null,
    p.max ? h('div', { class: 'use' }, h('div', { class: 'row between' }, h('span', null, 'Faol o‘quvchilar'), h('b', { class: 'num' }, `${p.used} / ${p.max}`)), h('div', { class: 'bar' + (p.used >= p.max ? ' max' : '') }, h('i', { style: `width:${pct}%` })), p.state === 'active' && p.used >= p.max ? h('p', { class: 'small muted' }, 'Tarifdan 2 nafar ortiq o‘quvchi ham qo‘shiladi.') : null) : null,
    p.state === 'read_only' && !ordered ? whatWorks(p) : null);      // an order is open: how to pay comes first
}
/* one order: what, how much, how; the money itself goes to the seller's official page or account, never through this site.
   «To‘ladim» is written down in the database: the order then waits for the seller on every device */
const slow = (o) => !!o && o.status === 'reserved' && !!o.reserved_at && Date.now() - new Date(o.reserved_at) > 15 * 6e4;      // Click has said nothing for a quarter of an hour: the money may be taken and not written down
function orderCard(d, act) {
  const o = d.order, pay = d.pay, res = o.status === 'reserved', said = res || !!o.said, late = slow(o), w = seller(d.offer_tg, 'Sotuvchiga yozish'), no = short(o.id), hand = pay && pay.ways.includes('hand'), host = (u) => { try { return new URL(u).host; } catch (e) { return ''; } };
  const wayUrl = (u, id, t, cls) => [h('a', Object.assign({ class: 'btn block ' + (cls || ''), id, href: u }, ext), t), h('p', { class: 'small muted center', style: 'margin:6px 0 0' }, 'Ochiladigan manzil: ', h('b', null, host(u))), qr(u, 'Telefondan to‘lash uchun kamerani tuting')];
  const write = (cls, t, end) => (w && w.tg ? h('a', Object.assign({ class: 'btn block ' + cls, href: `${w.href}?text=${encodeURIComponent(`Buyurtma ${no}, ${som(o.amount).replace(/\u00a0/g, ' ')}. ${end}`)}` }, ext), icon('send', 's'), t) : w ? sellerLink(w, 'btn block ' + cls) : null), receipt = (cls) => write(cls, 'Chekni yuborish', 'Chek:');
  return h('section', { class: 'card', id: 'order' }, h('div', { class: 'osum' }, h('span', null, `${o.title}, ${o.days} kun`), h('b', { class: 'num' }, som(o.amount))), o.credit ? h('p', { class: 'small muted' }, `${som(o.price)} − ${som(o.credit)}: qolgan kunlaringiz hisobga olindi.${d.state === 'active' ? ` Yangi ${o.days} kun to‘lov tasdiqlangan kuni boshlanadi.` : ''}`) : null,
    d.state === 'trial' && !d.held ? h('p', { class: 'small muted', id: 'afterTrial' }, early(d) ? `To‘langan ${o.days} kun sinov tugagach boshlanadi, kechi bilan ${day(d.until)}. Bepul kunlar yo‘qolmaydi.` : `To‘langan ${o.days} kun sinov tugagach, ${day(d.next ? d.next.starts : d.until)} dan boshlanadi. Bepul kunlar yo‘qolmaydi.`) : null,
    d.state === 'trial' && !d.next && !said ? h('p', { class: 'small muted' }, `To‘lovdan keyin sinfda ko‘pi bilan ${o.max + 2} o‘quvchi bo‘ladi (hozir sinovda ${d.max}).`) : null,
    pay && pay.away ? h('div', { class: 'proof' }, icon('calendar'), h('div', null, `Sotuvchi ${day(pay.away)} gacha to‘lovlarni ko‘ra olmaydi. To‘lov undan keyin tasdiqlanadi.`)) : null,
    !pay && !said ? [h('p', { class: 'muted' }, 'Hozir to‘lov qabul qilinmaydi. Oldin to‘lab bo‘lgan bo‘lsangiz, bildiring.'), h('button', { class: 'btn soft block', type: 'button', id: 'iPaid', onclick: (e) => act.said(true, e.currentTarget) }, icon('check', 's'), 'To‘ladim')]
    : said ? h('div', { id: 'payWait', class: 'waitbox', role: 'status' }, h('h3', null, icon('clock', 's'), 'To‘lov tekshirilmoqda'), h('p', null, late ? [h('b', null, 'Qayta to‘lamang.'), ' Click’dan javob kechikyapti. Pul yechilgan bo‘lsa, sotuvchi uni topib yozadi.'] : res ? 'Bank to‘lovni o‘tkazmoqda. Tugagach, obuna o‘zi ochiladi.' : 'Sotuvchi pul kelganini ko‘rib tasdiqlaydi, keyin obuna ochiladi. Sahifani yopsangiz ham bo‘ladi.'),
        h('p', { class: 'small' }, 'Buyurtma raqami: ', h('b', { class: 'num' }, no)), res ? (late ? write('ghost', 'Sotuvchiga yozish', 'Click orqali to‘ladim, obuna ochilmadi.') : null) : [receipt('ghost'), h('button', { class: 'link', type: 'button', id: 'notPaid', onclick: (e) => act.said(false, e.currentTarget) }, 'Hali to‘lamadim')])
    : [o.link ? [h('p', null, 'Click orqali to‘lasangiz, obuna o‘zi ochiladi.'), wayUrl(o.link, 'clickLink', 'Click orqali to‘lash')] : null,
        hand ? [o.link ? h('h3', { style: 'margin-top:22px' }, 'Yoki o‘tkazma bilan') : null, h('ol', { class: 'jsteps' },
          h('li', null, h('b', null, 'To‘lang'), pay.seller ? h('p', { class: 'small muted' }, `Sotuvchi: ${pay.seller}`) : null, pay.text ? h('p', { class: 'linkbox paytext' }, pay.text) : null, pay.url && !/^https:\/\/my\.click\.uz\//.test(pay.url) ? wayUrl(pay.url, 'payLink', 'To‘lov sahifasini ochish') : null),
          h('li', null, h('b', null, 'Izohga buyurtma raqamini yozing'), h('div', { class: 'row ono' }, h('code', { class: 'num' }, no), h('button', { class: 'btn ghost', type: 'button', id: 'copyNo', onclick: () => M.copy(no, 'Raqam nusxalandi') }, icon('copy', 's'), 'Nusxalash'))),
          h('li', null, h('b', null, 'To‘laganingizni bildiring'), h('div', { class: 'stack' }, h('button', { class: 'btn soft block', type: 'button', id: 'iPaid', onclick: (e) => act.said(true, e.currentTarget) }, icon('check', 's'), 'To‘ladim'), receipt('ghost'))))] : null,
        h('p', { class: 'small muted' }, 'Faqat shu sahifadagi ma’lumot bo‘yicha to‘lang.')],
    res && Date.now() - new Date(o.reserved_at || Date.now()) < 36e5 ? null : h('p', { class: 'row between small ofoot' }, h('span', { class: 'muted' }, res ? 'Pul yechilmagan bo‘lsa:' : o.said && o.credit ? 'Narx chekdagi sana bo‘yicha tekshiriladi.' : `Buyurtma ${day(o.until)}, ${M.fmtTime(o.until)} gacha turadi.`), h('button', { class: 'link', type: 'button', id: 'orderNo', onclick: act.cancel }, 'Bekor qilish')));
}
function planRows(d, act) {
  const best = d.plans.filter((p) => p.fits && !p.own).sort((a, b) => a.max - b.max)[0], w = seller(d.offer_tg), cur = d.state === 'active' ? d.plan : d.next && d.next.plan;
  const later = (p) => (d.state === 'trial' && d.next ? (cur === p.id ? (early(d) ? `To‘langan ${span(d.next)} kun sinov tugagach boshlanadi, kechi bilan ${day(d.next.starts)}.` : `To‘langan: ${day(d.next.starts)} dan ${day(d.next.ends)} gacha.`) : `Keyingi to‘lov ${early(d) ? 'kechi bilan ' : ''}${day(plus(d.next.ends, -7))} dan ochiladi.`) : d.next ? 'Bu davr va keyingisi to‘langan.' : d.until ? `Keyingi to‘lov ${day(plus(d.until, -7))} dan ochiladi.` : 'Hozir olib bo‘lmaydi.');
  return d.plans.map((p) => { const ordered = d.order && d.order.plan === p.id && d.order.max === p.max, fit = p === best && !p.why && !ordered && cur !== p.id, no = !p.fits ? `Sizda ${d.used} nafar faol o‘quvchi bor, bu tarifga sig‘maydi.` : p.why === 'too_early' ? later(p) : p.why === 'ask_owner' ? M.MSG.ask_owner : p.why ? 'Hozir olib bo‘lmaydi.' : null;
    return h('div', { class: 'plan' + (fit ? ' fit' : '') + (no ? ' off' : ''), 'data-plan': p.id }, h('div', { class: 'grow' }, h('b', null, p.title), h('div', { class: 'pr num' }, p.credit && !no ? [h('s', null, som(p.price)), ' ', som(p.amount)] : som(p.price), h('small', null, ` / ${p.days} kun`)),
        no ? h('small', { class: 'wy' }, no) : p.credit ? h('small', { class: 'wy' }, `Qolgan kunlaringiz hisobga olindi: ${som(p.credit)}.`) : null),
      h('div', { class: 'pact' }, p.own ? h('span', { class: 'badge go' }, 'Siz uchun') : cur === p.id ? h('span', { class: 'badge done' }, 'Hozirgi') : fit ? h('span', { class: 'badge new' }, 'Sizga mos') : null,
        no && p.fits && p.why === 'ask_owner' && w ? sellerLink(w, 'btn ghost') : no ? null : h('button', { class: 'btn' + (fit || p.own ? '' : ' ghost'), type: 'button', disabled: !d.pay || ordered, onclick: (e) => act.order(p.id, e.currentTarget) }, ordered ? 'Tanlangan' : cur === p.id ? `Yana ${p.days} kunga uzaytirish` : 'Tanlash'))); });
}
const PST = { to_refund: ['warn', 'qaytariladi'], refunded: ['', 'qaytarilgan'] };
async function viewPlan() {
  if (!eight() || S.tme.owner) { location.hash = eight() ? '#/t/savdo' : '#/t'; return; }
  const main = M.page({ title: 'Obuna', back: '#/t/sozlamalar', tabs: 'teacher' }); M.loading(main);
  const get = async () => { const x = await call('t_plan'); if (S.tme && !S.tme.owner) { S.tme.plan = {}; for (const k of KEYS) S.tme.plan[k] = x[k]; S.tme.planAt = Date.now(); } return x; }, err = h('div', { class: 'err', id: 'planErr', role: 'alert' });
  let d = await get(), busy = false, wasSlow = false; if (!main.isConnected) return;
  const paidN = (x) => x.payments.filter((p) => p.state === 'booked').length;
  const again = async () => { if (busy) return; const x = await get().catch(() => null); if (!x || busy || !main.isConnected || (JSON.stringify(x) === JSON.stringify(d) && slow(d.order) === wasSlow)) return; const more = paidN(x) > paidN(d); d = x; draw(); if (more) { M.snd('cert'); M.toast('To‘lov qabul qilindi. Obuna ochildi.', 'ok'); window.scrollTo(0, 0); } };
  const act = {
    said: async (on, b) => { busy = true; err.textContent = ''; M.busy(b, true, ''); let why = null; try { await call('t_order_said', { p_on: on }); } catch (e) { why = e; M.busy(b, false, on ? 'To‘ladim' : 'Hali to‘lamadim'); } const x = await get().catch(() => null); busy = false; if (!main.isConnected) return; if (x) { d = x; draw(); } if (!why && !on && x && !x.order) why = { code: 'expired', message: 'expired' };      // taken back when its time was over: the order is gone at once
      if (why && why.code === 'expired' && err.isConnected) { err.textContent = M.msgOf(why); M.snd('no'); err.scrollIntoView({ block: 'center' }); } else if (why) M.toast(M.msgOf(why), 'bad'); },      // the order is gone from the page: what to do now stays there to be read
    order: async (id, b) => { err.textContent = ''; busy = true; M.busy(b, true, ''); let why = null; try { await call('t_order', { p_plan: id }); } catch (e) { why = e; }
      const x = await get().catch(() => null); busy = false; if (!main.isConnected) return; if (x) d = x; draw(); if (why) { err.textContent = M.msgOf(why); M.snd('no'); err.scrollIntoView({ block: 'center' }); } else { const o = document.getElementById('order'); if (o) o.scrollIntoView({ block: 'start', behavior: M.reduced() ? 'auto' : 'smooth' }); } },
    cancel: async () => { if (!(await M.confirm('To‘lab bo‘lgan bo‘lsangiz, bekor qilmang.', 'Ha, bekor qilish', true, 'Buyurtmani bekor qilish'))) return; busy = true; try { await call('t_order_cancel'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } const x = await get().catch(() => null); busy = false; if (x && main.isConnected) { d = x; draw(); } } };
  function draw() {
    wasSlow = slow(d.order);
    const free = d.state === 'free', w = seller(d.offer_tg), paidUp = d.state === 'active' || !!d.next, top = d.plans.filter((p) => !p.own).reduce((a, p) => Math.max(a, p.max), 0);
    fill(main, stateCard(d, !!d.order), d.order ? orderCard(d, act) : null,
      d.plans.length ? h('section', { class: 'card', id: 'plans' }, h('h2', null, d.order ? 'Boshqa tarif' : 'Tariflar'), h('p', { class: 'small muted' }, 'Har birida ustozlar uchun ochilgan barcha testlar, qog‘oz testni tekshirish va hisobotlar bor.'), d.pay ? null : h('div', { class: 'proof', id: 'noPay' }, icon('info'), h('div', null, 'Hozir to‘lov qabul qilinmaydi.')),
          planRows(d, act), err, !w ? null : h('div', { class: 'planx' }, h('div', { class: 'grow' }, h('b', null, `${top} nafardan ko‘p o‘quvchi`), h('small', { class: 'wy' }, 'Shaxsiy taklif: soni va narxi kelishiladi.')), sellerLink(w, 'btn ghost')),
          h('p', { class: 'small ofoot' }, h('a', { href: '#/oferta' }, 'Oferta: shartlar va pulni qaytarish')))
      : free ? null : h('div', { class: 'card', id: 'noSale' }, h('p', { style: 'margin:0' }, paidUp ? 'Hozir yangi obuna sotilmaydi. To‘langan davringiz davom etadi.' : d.state === 'grace' && !d.held ? 'Hozir yangi obuna sotilmaydi. To‘lov yana ochilguncha kabinetingiz ishlashda davom etadi.' : 'Hozir obuna sotilmaydi. Kabinetingiz to‘lovsiz ishlaydi.')),
      d.payments.length ? h('section', { class: 'card', id: 'payments' }, h('h3', null, 'To‘lovlaringiz'), d.payments.map((p) => h('div', { class: 'payrow' }, h('span', null, h('b', null, p.title || 'To‘lov'), h('small', null, day(p.at))), h('span', null, h('b', { class: 'num' }, som(p.amount)), PST[p.state] ? h('span', { class: 'badge ' + PST[p.state][0] }, PST[p.state][1]) : null)))) : null);
  }
  draw(); every(15000, again);
}

/* ------------------------------------------------------------ #/boshlash and #/tiklash: the phone number is confirmed in Telegram, the rest happens here.
   What was begun waits on this device for half an hour (name, link, nothing secret), so leaving for Telegram or a page that loads again loses nothing. */
const begun = (kind) => { const x = LS.json('signup', null); if (x && x.at > Date.now() - 30 * 6e4 && x.kind === kind) return x; return null; };
const J = { bad_code: 'Kod noto‘g‘ri. Telegramdagi eng oxirgi kodni yozing.', bad_name: 'Ism-familiya 2–60 belgi bo‘lsin.', weak_password: 'Parol 8–72 belgi bo‘lsin.', no_offer: 'Davom etish uchun belgi qo‘ying.', closed: 'Ro‘yxatdan o‘tish hozir yopiq.', busy: 'Bugungi joylar to‘lgan yoki so‘rovlar juda ko‘p. Keyinroq urinib ko‘ring.' };
const jSay = (e) => J[e && (e.code || e)] || M.msgOf(e);
async function viewJoin(kind) {
  const isNew = kind === 'new'; if (!eight()) { location.replace('#/ustozlar'); return; }
  const main = M.page({ title: isNew ? 'Bepul boshlash' : 'Parolni tiklash', back: isNew ? '#/ustozlar' : M.teacherDoor(), cls: 'narrow' }); M.loading(main);
  try { S.info = await rpc('app_info'); } catch (e) { /* what is known already is good enough */ } if (!main.isConnected) return;
  const put = (...x) => { fill(main, h('div', { class: 'auth' }, x)); window.scrollTo(0, 0); }, w = M.askTeacher('Telegramda yozish');
  const shut = () => put(h('div', { class: 'card center', id: 'joinShut' }, h('h2', null, isNew ? 'Ro‘yxatdan o‘tish hozir yopiq' : 'Parolni bu yerda tiklab bo‘lmaydi'), h('p', { class: 'muted' }, isNew ? 'Kabinetni ' + M.whoOpens() : 'Platforma egasidan yangi kabinet havolasini so‘rang.'), w ? h('a', { class: 'btn block', href: w.href, target: w.target, rel: w.rel }, w.t) : null, isNew ? h('a', { class: 'btn ghost block', href: '#/namuna' }, 'Namuna sinfni ochish') : null));
  const known = M.tTok() ? S.tme || await rpc('whoami', { p_token: M.tTok() }).catch(() => null) : null; if (!main.isConnected) return;
  if (known && known.role === 'teacher') { put(h('div', { class: 'card center', id: 'joinIn' }, h('h2', null, `Bu qurilmada ${known.name} kabineti ochiq`), h('div', { class: 'stack' }, h('a', { class: 'btn block', href: '#/t' }, 'Kabinetga o‘tish'),
    h('button', { class: 'btn ghost block', type: 'button', onclick: () => { const t = M.tTok(); LS.del('t'); S.tme = null; M.forget(); rpc('logout', { p_token: t }).catch(() => {}); M.route(true); } }, isNew ? 'Undan chiqib, yangi kabinet ochish' : 'Undan chiqib, parolni tiklash')))); return; }
  if (isNew && !M.sale()) return shut();
  let lost = false, on = null;      // lost: an answer to the last step never came, so the class may exist already
  const begin = async (name) => { const r = await rpc('signup_begin', { p_kind: kind }), bot = r.bot || (S.info.sale && S.info.sale.bot); if (!bot) return false; LS.put('signup', { key: r.key, start: r.start, kind, name, bot, at: Date.now() }); return true; };
  const taken = (sure) => put(h('div', { class: 'card center', id: 'joinTaken' }, h('h2', null, sure ? 'Bu raqam bilan kabinet bor' : isNew ? 'Kabinetingiz ochilgan bo‘lishi mumkin' : 'Yangi parol saqlangan bo‘lishi mumkin'), h('p', { class: 'muted' }, 'Telefon raqamingiz va parolingiz bilan kiring.'), h('div', { class: 'stack' }, h('a', { class: 'btn block', href: '#/ustoz?tel' }, 'Kirish'), h('a', { class: 'btn ghost block', href: '#/tiklash' }, 'Parolni unutdim'))));
  const old = (x) => { on = null; LS.del('signup'); put(h('div', { class: 'card center', id: 'joinOld' }, h('h2', null, 'Kod eskirgan'), h('p', { class: 'muted' }, 'Kod 10 daqiqa ishlaydi va besh marta noto‘g‘ri yozilsa, yopiladi. Yangisini olish bir daqiqa.'), h('button', { class: 'btn block', type: 'button', id: 'joinAgain', onclick: async (e) => { const b = e.currentTarget; M.busy(b, true, ''); try { if (await begin(x.name)) return toBot(); shut(); } catch (er) { M.toast(jSay(er), 'bad'); M.busy(b, false, 'Yangi kod olish'); } } }, 'Yangi kod olish'))); };
  const restart = () => { on = null; LS.del('signup'); first(); };
  /* 1: who */
  function first(say) {
    const last = LS.json('signup', null), nm = h('input', { class: 'inp', id: 'jName', maxlength: '60', autocomplete: 'name', placeholder: 'Karimova Nodira', value: (last && last.name) || '' }), err = errBox(), next = h('button', { class: 'btn block big', type: 'submit', id: 'jNext' }, 'Davom etish'); if (say) err.textContent = say;
    put(isNew ? hello('14 kun bepul', '60 nafargacha o‘quvchi. Karta so‘ralmaydi.') : hello('Parolni tiklash', 'Kabinet ochgan Telegram hisobingiz kerak bo‘ladi.'), h('form', { class: 'card', onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const name = nm.value.trim(); if (isNew && name.length < 2) { err.textContent = 'Ism-familiyangizni yozing.'; nm.focus(); return; }
      M.busy(next, true, ''); try { if (await begin(isNew ? name : '')) return toBot(); return shut(); } catch (x) { if (x.code === 'closed') return shut(); err.textContent = jSay(x); } M.busy(next, false, 'Davom etish'); } },
      isNew ? h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm, h('div', { class: 'hint' }, 'O‘quvchilarning kirish kartalarida shu ism yoziladi.')) : h('p', { style: 'margin-top:0' }, 'Telegram raqamingizni tasdiqlaydi, keyin shu yerda yangi parol qo‘yasiz.'), err, next),
      isNew ? h('p', { class: 'center' }, 'Kabinetingiz bormi? ', h('a', { href: '#/ustoz?tel' }, 'Kirish')) : null);
  }
  /* 2: Telegram confirms the number */
  function toBot() {
    const x = begun(kind); if (!x) return first(); const url = `${M.tgUrl(x.bot)}?start=${x.start}`; on = 'bot';
    put(hello('Raqamni Telegramda tasdiqlang'), h('div', { class: 'card' }, h('ol', { class: 'jsteps' }, h('li', null, 'Botni oching va ', h('b', null, 'Start'), ' tugmasini bosing.'), h('li', null, h('b', null, 'Raqamni yuborish'), ' tugmasini bosing.'), h('li', null, 'Bot bergan kod bilan shu sahifaga qayting.')),
        h('a', Object.assign({ class: 'btn block big', id: 'jBot', href: url }, ext), icon('send', 's'), 'Telegram botini ochish'), qr(url, 'Telegram telefoningizda bo‘lsa, kamerani shu kodga tuting'), h('p', { class: 'jwait', role: 'status' }, h('span', { class: 'spin dark' }), 'Tasdiqlashingiz kutilmoqda')),
      h('div', { class: 'row between' }, h('button', { class: 'link', type: 'button', onclick: restart }, 'Boshidan boshlash'), h('button', { class: 'link', type: 'button', id: 'jHave', onclick: () => toCode() }, 'Kod keldi')));
  }
  /* 3: the code and the password */
  function toCode() {
    const x = begun(kind); if (!x) return first(); on = 'code';
    const code = h('input', { class: 'inp big num', id: 'jCode', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '7', placeholder: '000000' }), pw = M.pwField({ id: 'jPw', autocomplete: 'new-password', placeholder: 'kamida 8 belgi', maxlength: '72' }), tick = h('input', { type: 'checkbox', id: 'jOffer' }), err = errBox(), label = isNew ? 'Kabinetni ochish' : 'Parolni saqlash', go = h('button', { class: 'btn block big', type: 'submit', id: 'jGo' }, label);
    pw.inp.type = 'text'; fill(pw.el.lastChild, icon('eyeoff'));      // shown while it is made up: no second field, no slip of the finger
    put(hello(isNew ? 'Kod va parol' : 'Kod va yangi parol'), h('form', { class: 'card', novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; const c = code.value.replace(/\D/g, ''), no = (t, f) => { err.textContent = t; M.snd('no'); if (f) f.focus(); };
      if (c.length !== 6) return no('Telegramdagi kodni yozing: 6 ta raqam.', code); if (pw.inp.value.length < 8) return no(J.weak_password, pw.inp); if (isNew && !tick.checked) return no(J.no_offer, tick);
      M.busy(go, true, ''); on = null;
      try {
        const r = await rpc('signup_finish', { p_key: x.key, p_code: c, p_name: x.name || null, p_password: pw.inp.value, p_offer: isNew ? true : null });
        if (r.ok) { LS.del('signup'); telIn(r); if (!isNew) M.toast('Yangi parol saqlandi. Boshqa qurilmalardagi kirishlar yopildi.', 'ok'); return; }
        if (r.err === 'code_old') { if (lost) { LS.del('signup'); return taken(false); } return old(x); } if (r.err === 'phone_taken') { LS.del('signup'); return taken(true); } if (r.err === 'closed') return shut(); if (r.err === 'bad_name') return first(J.bad_name);
        no(jSay(r.err), r.err === 'bad_code' ? code : null);
      } catch (er) { lost = lost || !!er.net; no(jSay(er)); }
      on = 'code'; M.busy(go, false, label);
    } }, h('label', { class: 'field' }, h('span', null, 'Telegramdagi kod'), code), h('label', { class: 'field' }, h('span', null, isNew ? 'O‘zingizga parol' : 'Yangi parol'), pw.el),
      isNew ? h('div', { id: 'jRules' }, h('h3', null, 'Qoidalar'), h('ul', { class: 'rules' }, M.RULES.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))), h('label', { class: 'agree' }, tick, h('span', null, 'Shu qoidalarga, ', h('a', Object.assign({ href: '#/oferta' }, ext), 'ofertaga'), ', ', h('a', Object.assign({ href: '#/kelishuv' }, ext), 'o‘quvchilar ma’lumotlari kelishuviga'), ' va ', h('a', Object.assign({ href: '#/maxfiylik' }, ext), 'maxfiylik shartlariga'), ' roziman'))) : null, err, go),
      h('div', { class: 'row between' }, h('button', { class: 'link', type: 'button', onclick: restart }, 'Boshidan boshlash'), h('button', { class: 'link', type: 'button', onclick: toBot }, 'Kod kelmadi')));
    setTimeout(() => { if (code.isConnected) code.focus({ preventScroll: true }); }, 60);
  }
  const ask = async () => {
    const x = begun(kind); if (!on) return; if (!x) return old({ name: '' }); const was = on, r = await rpc('signup_state', { p_key: x.key }).catch(() => null); if (!r || on !== was || !main.isConnected) return;
    if (r.state === 'dead') { if (M.tTok()) { location.hash = '#/t'; return; } if (was === 'bot' || !document.getElementById('jCode').value) old(x); } else if (r.state === 'code') { if (Date.now() - x.at > 3e5) LS.put('signup', Object.assign(x, { at: Date.now() })); if (was === 'bot') { M.snd('ok'); toCode(); } }      // the server says how long it lives, this device only how long it asks
  };
  if (begun(kind)) { toBot(); await ask(); } else first();
  if (main.isConnected) every(3000, ask);
}
/* under the password form of #/ustoz: teachers who signed up themselves come with their phone number. While the sale is closed nobody else has one, so it shows only on a device where somebody came in that way before ('bytel').
   The addresses #/ustoz?tel and #/tiklash work all the same: whoever signed up by phone is not locked out when the sale is closed again */
M.telDoor = () => eight() && !!(M.sale() || LS.get('bytel') || /\?tel\b/.test(location.hash));
const telIn = (r) => { LS.set('bytel', r.no); M.teacherIn(r, true); };      // the number of the class, not of the phone
M.phoneIn = () => {
  if (!M.telDoor()) return null; const box = h('div', { id: 'phBox', style: 'margin-top:14px' });
  const open = () => { const nm = h('input', { class: 'inp', id: 'phNum', type: 'tel', inputmode: 'tel', autocomplete: 'username', placeholder: '+998 90 123 45 67' }), pw = M.pwField({ id: 'phPw', autocomplete: 'current-password', placeholder: 'Parol' }), err = errBox(), go = h('button', { class: 'btn block big', type: 'submit', id: 'phGo' }, 'Kirish');
    fill(box, h('form', { class: 'card', onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const p = tel9(nm.value); if (!p) { err.textContent = M.MSG.phone_format; nm.focus(); return; } M.busy(go, true, '');
      try { const r = await rpc('teacher_signin_phone', { p_phone: p, p_password: pw.inp.value }); if (r.ok) return telIn(r); err.textContent = r.err === 'bad_login' ? 'Telefon raqami yoki parol noto‘g‘ri.' : M.msgOf(r.err); M.snd('no'); } catch (x) { err.textContent = M.msgOf(x); } M.busy(go, false, 'Kirish'); } },
      h('h2', null, 'Telefon raqami bilan'), h('label', { class: 'field' }, h('span', null, 'Telefon raqami'), nm), h('label', { class: 'field' }, h('span', null, 'Parol'), pw.el), err, go, h('p', { class: 'center', style: 'margin:14px 0 0' }, h('a', { href: '#/tiklash' }, 'Parolni unutdim'))), start()); return nm; };
  const start = () => (M.sale() ? h('p', { class: 'center', style: 'margin:14px 0 0' }, 'Kabinetingiz yo‘qmi? ', h('a', { href: '#/boshlash' }, 'Bepul boshlash')) : null);
  if (/\?tel\b/.test(location.hash)) setTimeout(() => { const n = open(); setTimeout(() => n.focus(), 90); }, 0);
  fill(box, h('button', { class: 'btn ghost block', type: 'button', id: 'phOpen', onclick: () => open().focus() }, icon('phone', 's'), 'Telefon raqami bilan kirish'), start()); return box;
};
M.resetLink = () => (M.telDoor() ? h('span', null, 'Telefon raqami bilan ro‘yxatdan o‘tgan bo‘lsangiz, uni ', h('a', { href: '#/tiklash' }, 'o‘zingiz tiklang'), '.') : null);
/* prices on #/ustozlar, only while the door is open */
M.priceBand = () => { const s = M.sale(); if (!s) return null; return h('section', { class: 'lp-sec', id: 'narx' }, h('h2', null, 'Narxlar'), h('div', { class: 'prices' }, s.plans.map((p) => h('div', null, h('span', null, p.title), h('b', { class: 'num' }, som(p.price))))), h('p', { class: 'more' }, `${s.plans[0].days} kun uchun. Avval 14 kun bepul, karta kerak emas. `, h('a', { href: '#/oferta' }, 'Oferta'))); };

/* ------------------------------------------------------------ #/t/savdo: the owner */
const WHAT = { settings: 'Sozlama o‘zgardi', signup: 'Yangi kabinet', reset: 'Parol tiklandi', booked: 'To‘lov yozildi', to_refund: 'Qaytariladigan pul', refunded: 'Pul qaytarildi', undone: 'To‘lov bekor qilindi', offer: 'Shaxsiy taklif', free: 'Bepul qilindi', not_free: 'Bepulligi tugatildi', unlink: 'Telefon va Telegram uzildi', add_days: 'Kun qo‘shildi', click_cancelled: 'Click to‘lovni bekor qildi', click_lost: 'Click: buyurtmasi topilmagan to‘lov', click_kept: 'Click to‘lovi joyida' };
const BACK = { paid_twice: 'ikki marta to‘langan', amount: 'summa buyurtmanikidan boshqa', class_closed: 'kabinet yopilgan', free: 'kabinet bepul', too_early: 'muddatidan oldin to‘langan', changed: 'buyurtma o‘zgargan yoki chegirma muddati o‘tgan', click_cancelled: 'Click bekor qilgan: avval Click ro‘yxatini tekshiring' }, backWhy = (w) => BACK[w] || w || 'davrga yozib bo‘lmadi';
const ANY = 'min-width:0;overflow-wrap:anywhere';      // a name is typed by the teacher: also a long one without a space stays on the screen
const saleOwner = () => { if (eight() && S.tme && S.tme.owner) return true; location.hash = '#/t'; return false; };
const chip = (t) => (!t.active ? ['bad', 'yopilgan'] : t.state === 'free' ? ['', 'bepul'] : t.held ? ['warn', 'muddati tugagan'] : t.state === 'trial' ? (t.next ? ['done', 'to‘langan'] : ['new', `sinov: ${t.days} kun`]) : t.state === 'active' ? ['done', `${full(t)} kun`] : t.state === 'grace' ? ['warn', `tugadi, yana ${t.days} kun`] : ['bad', 'faqat o‘qish']);
const chipEl = (t) => { const [c, x] = chip(t); return h('span', { class: 'badge ' + c }, x); };
const heldSay = (n) => `${n} ta sinfning muddati tugagan. Savdo ochiq bo‘lib, sotuvchi va to‘lov usuli yozilgan zahoti ular faqat o‘qish holatiga o‘tadi.`;
const canPay = (s) => !!(s.open && s.seller && (s.pay_text || s.pay_url));
async function viewSale() {
  if (!saleOwner()) return; const main = M.page({ title: 'Savdo', back: '#/t/sozlamalar', tabs: 'teacher' }); M.loading(main);
  const [d, mats, now] = await Promise.all([call('o_sales'), call('t_materials'), rpc('app_info').catch(() => null)]); if (now) S.info = now; if (!main.isConnected) return;
  let s = d.sale; const trial = mats.filter((m) => m.role === 'study' && m.trial && m.open && (m.status === 'approved' || m.give_draft)), mocks = trial.filter((m) => m.sections.some((x) => x.kind === 'mock')), held = d.list.filter((t) => t.held && t.active).length;
  const inp = (id, v, a) => h('input', Object.assign({ class: 'inp', id, value: v == null ? '' : String(v) }, a || {})), field = (t, el, hint) => h('label', { class: 'field' }, h('span', null, t), el, hint ? h('div', { class: 'hint' }, hint) : null);
  const F = { seller: inp('svSeller', s.seller, { maxlength: '120', placeholder: 'YaTT yoki F.I.Sh.' }), pay_text: h('textarea', { class: 'inp', id: 'svText', maxlength: '600', placeholder: 'Hisob raqami, bank, kimga', style: 'min-height:96px' }, s.pay_text || ''), pay_url: inp('svUrl', s.pay_url, { inputmode: 'url', autocapitalize: 'none', placeholder: 'https://' }), bot: inp('svBot', s.bot, { autocapitalize: 'none', placeholder: '@bot_nomi' }),
    daily_max: inp('svDaily', s.daily_max, { inputmode: 'numeric' }), away_until: inp('svAway', s.away_until, { type: 'date' }), offer_version: inp('svOffer', s.offer_version, { maxlength: '20', placeholder: '1, 15.01.2027' }), owner_tg: inp('svTg', '', { inputmode: 'numeric', placeholder: s.owner_tg ? 'kiritilgan' : 'faqat raqam' }), server_hash: inp('svHash', '', { autocapitalize: 'none', autocomplete: 'off', placeholder: s.server ? 'kiritilgan' : '64 ta belgi' }) };
  const was = {}; for (const k in F) was[k] = F[k].value;
  const err = h('div', { class: 'err', id: 'svErr', role: 'alert' }), top = h('div'), save = h('button', { class: 'btn block', type: 'submit', id: 'svSave' }, 'Saqlash'), sw = h('input', { type: 'checkbox', id: 'svOpen', checked: s.open });
  const CHECK = () => [[!!s.seller, 'Sotuvchi nomi', 'svSeller'], [!!(s.pay_text || s.pay_url), 'To‘lov usuli', 'svText'], [!!s.bot, 'Telegram bot', 'svBot'], [s.server, 'Server kaliti', 'svHash'], [mocks.length >= 2, `Sinov uchun kamida 2 ta mock (hozir ${mocks.length} ta)`, '#/t/topshiriqlar'], [!!s.offer_version, 'Oferta tahriri', 'svOffer'], [!!(S.info && (S.info.tg || S.info.phone)), 'Telegram yoki telefoningiz', '#/t/sozlamalar'], [!M.PAPER_DRAFT, 'Oferta: yurist tasdig‘i', '#/oferta']];
  const to = (id) => { const e = document.getElementById(id), x = e.closest('details'); if (x) x.open = true; e.scrollIntoView({ block: 'center', behavior: M.reduced() ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); };
  /* the daily messages (database addition 009 says when they ran). Nothing while no server key is stored: then they are not switched on */
  const runLine = () => { if (!s.server || !('notices_at' in s)) return null; const at = s.notices_at, late = at && Date.now() - new Date(at) > 2 * DAY, when = at && `${day(at)}, ${M.fmtTime(at)}`;
    return h('p', { class: late ? 'bak late' : 'small muted', id: 'svRun', style: 'margin:0 0 10px' }, late ? icon('info', 's') : null, h('span', null, !at ? 'Kunlik xabarlar hali bir marta ham yuborilmagan.' : late ? `Kunlik xabarlar ${Math.floor((Date.now() - new Date(at)) / DAY)} kundan beri ishlamayapti, oxirgisi: ${when}. Serverdagi kunlik ishga tushirishni tekshiring.` : `Kunlik xabarlar oxirgi marta ishladi: ${when}.`)); };
  const drawTop = () => { const c = CHECK(), miss = c.filter((x) => !x[0]).length; sw.checked = s.open;
    fill(top, h('p', { class: 'muted', id: 'svState', style: 'margin:0 0 6px' }, s.open ? (canPay(s) ? 'Savdo ochiq: ustozlar o‘zi ro‘yxatdan o‘tadi va to‘laydi.' : 'Savdo ochiq, lekin to‘lov usuli yo‘q: ustozlar ro‘yxatdan o‘tadi, to‘lay olmaydi.') : 'Savdo yopiq: narxlar, ro‘yxatdan o‘tish va oferta hech kimga ko‘rinmaydi.'), runLine(),
      h('h3', null, miss ? `Yetishmaydi: ${miss} ta` : 'Hammasi tayyor'), h('ul', { class: 'chk', id: 'svList' }, c.map(([done, t, go]) => h('li', { class: done ? 'yes' : 'no' }, icon(done ? 'check' : 'minus', 's'), done ? h('span', null, t) : go.startsWith('#') ? h('a', { href: go }, t) : h('button', { class: 'link', type: 'button', onclick: () => to(go) }, t)))),
      held && !canPay(s) ? h('div', { class: 'proof', id: 'svHeld' }, icon('info'), h('div', null, heldSay(held))) : null); };
  const ends = (next) => (held && canPay(next) && !canPay(s) ? ' ' + `${held} ta sinfning muddati tugagan: ular hozir faqat o‘qish holatiga o‘tadi.` : '');
  /* what the front pages know about the sale is asked again; until the answer is here the old one stays */
  const news = () => rpc('app_info').then((i) => { S.info = i; if (main.isConnected) drawTop(); }).catch(() => { S.info = null; });
  const off = (o) => o.status === 'cancelled', owed = d.list.flatMap((t) => (t.orders || []).filter((o) => o.said || o.status === 'open' || o.status === 'reserved').map((o) => ({ t, o }))).sort((a, b) => off(a.o) - off(b.o) || !!b.o.said - !!a.o.said), due = owed.filter((x) => !off(x.o)).length;      // who says «paid» stands first, what was cancelled after it last
  sw.onchange = async () => { const on = sw.checked, miss = CHECK().filter((x) => !x[0]).map((x) => x[1]), next = Object.assign({}, s, { open: on }); sw.checked = s.open;
    if (!(await M.confirm(on ? `Narxlar va «Bepul boshlash» hammaga ko‘rinadi.${miss.length ? ` Hali yetishmaydi: ${miss.join(', ')}.` : ''}${ends(next)}` : 'Ro‘yxatdan o‘tish, buyurtma va to‘lov to‘xtaydi. To‘langan davrlar davom etadi, muddati tugaganlar ham yopilmaydi.' + (due ? ` ${due} ta buyurtma to‘lov kutmoqda: pul kelsa, «To‘landi» deb yozaverasiz.` : ''), on ? 'Ochish' : 'Yopish', !on || miss.length > 0, on ? 'Savdoni ochish' : 'Savdoni yopish'))) return;
    try { s = await call('o_sale_set', { p_set: { open: on } }); news(); M.toast(on ? 'Savdo ochildi' : 'Savdo yopildi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } drawTop(); };
  const form = h('form', { class: 'card', id: 'svForm', novalidate: true, onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const p = {}; for (const k in F) if (F[k].value.trim() !== was[k].trim()) p[k] = F[k].value.trim(); if (!Object.keys(p).length) { M.toast('O‘zgarish yo‘q'); return; }
      if (p.server_hash && !/^[0-9a-f]{64}$/i.test(p.server_hash)) { err.textContent = 'Server kalitining tekshiruv qiymati 64 ta belgi: 0–9 va a–f.'; return; } if (p.pay_url && !/^https:\/\//.test(p.pay_url)) { err.textContent = M.MSG.bad_url; return; }
      const more = ends(Object.assign({}, s, p)); if (more && !(await M.confirm(more.trim(), 'Saqlash', true, 'To‘lov ochiladi'))) return;
      M.busy(save, true, ''); try { s = await call('o_sale_set', { p_set: p }); for (const k in F) { if (k === 'server_hash' || k === 'owner_tg') { F[k].value = ''; if (p[k]) F[k].placeholder = 'kiritilgan'; } else F[k].value = s[k] == null ? '' : String(s[k]); was[k] = F[k].value; } news(); M.toast('Saqlandi', 'ok'); drawTop(); } catch (x) { err.textContent = M.msgOf(x); M.snd('no'); } M.busy(save, false, 'Saqlash'); } },
    h('h2', null, 'To‘lov va bot'), field('Sotuvchi', F.seller, 'Ustozga to‘lov yonida ko‘rinadi.'), field('O‘tkazma uchun ma’lumot', F.pay_text), field('Rasmiy to‘lov havolasi', F.pay_url, 'Click bo‘lsa: https://my.click.uz/services/pay?service_id=…&merchant_id=…'), field('Telegram bot', F.bot, 'Ustozning telefon raqamini tasdiqlaydi.'),
    h('details', { class: 'more-d', id: 'svMore' }, h('summary', null, 'Qo‘shimcha'), field('Bir kunda nechta yangi kabinet', F.daily_max), field('To‘lovlarni qaysi kungacha ko‘rmayman', F.away_until, 'Ta’til yoki imtihon kunlari: ustoz buni to‘lov yonida o‘qiydi.'), field('Oferta tahriri', F.offer_version, 'Bitta raqam ofertaga ham, o‘quvchilar ma’lumotlari kelishuviga ham tegishli. Matn o‘zgarsa, yangisini yozing.'), field('Telegram hisobingiz raqami', F.owner_tg, 'Botga /id deb yozing, raqamni aytadi. Bot sizga yangi kabinet va to‘lovlar haqida yozadi.'), field('Server kalitining tekshiruv qiymati', F.server_hash, 'Maxfiy emas: server sozlanganda chiqadi. Kalitning o‘zini bu yerga yozmang.'),
      h('div', { class: 'row between' }, h('span', null, h('b', null, 'Dastur ishlamagan kunlar'), h('span', { class: 'small muted', style: 'display:block' }, 'To‘langan davrlarga kun qo‘shiladi.')), h('button', { class: 'btn ghost', type: 'button', id: 'svDays', onclick: addDays }, 'Kun qo‘shish'))), err, save);
  const row = (t) => h('a', { class: 'tch', href: '#/t/savdo/' + t.id }, h('span', { class: 'grow' }, h('b', null, t.name), h('small', null, [t.max ? `${t.used} / ${t.max} o‘quvchi` : `${t.used} o‘quvchi`, t.seen ? M.ago(t.seen) : null].filter(Boolean).join(' · '))), chipEl(t), icon('next', 's'));
  const name = (l) => (l.data && l.data.name) || '', KEY = { open: l => (l.data.open === true || l.data.open === 'true' ? 'Savdo ochildi' : 'Savdo yopildi') };
  const back = (r, btns) => h('div', { class: 'payrow' }, h('span', null, h('b', { style: ANY }, r.name), h('small', null, `${day(r.at)}, ${r.provider === 'click' ? 'Click' : 'chek'} ${r.ext}: ${backWhy(r.why)}`)), h('b', { class: 'num' }, som(r.amount)), h('div', { class: 'row pbtn' }, btns)), odd = d.refunds.filter(doubt), give = d.refunds.filter((r) => !doubt(r));
  fill(main, odd.length ? h('section', { class: 'card warnc', id: 'svClick' }, h('h2', null, 'Click to‘lovini tekshiring'), h('p', { class: 'small muted' }, 'To‘lovni Click ro‘yxatidan toping va holatiga qarab bittasini bosing.'), odd.map((r) => back(r, clickBtns(r)))) : null,
    give.length ? h('section', { class: 'card warnc', id: 'svRef' }, h('h2', null, 'Pulni qaytarish kerak'), give.map((r) => back(r, h('button', { class: 'btn', type: 'button', onclick: () => refund(r) }, 'Pulni qaytardim')))) : null,
    owed.length ? h('section', { class: 'card tchs', id: 'svOrders' }, h('h2', null, 'To‘lov kutilmoqda'), owed.map(({ t, o }) => h('a', { class: 'tch', href: '#/t/savdo/' + t.id }, h('span', { class: 'grow' }, h('b', null, t.name), h('small', null, `№ ${short(o.id)}${o.said ? `, «To‘ladim»: ${day(o.said)}` : ''}${off(o) ? ', bekor qilingan' : ''}`)), h('b', { class: 'num' }, som(o.amount)), icon('next', 's')))) : null,
    h('section', { class: 'card' }, h('label', { class: 'switch', style: 'margin:-8px 0 2px' }, sw, h('b', { style: 'font-size:19px' }, 'Savdo ochiq')), top),
    h('p', { class: 'small muted', id: 'svMonth', style: 'margin:0 4px 14px' }, d.month.n ? `Shu oyda ${d.month.n} ta to‘lov: ${som(d.month.sum)}.` : 'Shu oyda to‘lov yo‘q.'),
    h('section', { class: 'card tchs', id: 'svTeachers' }, h('h2', null, 'Ustozlar'), d.list.length ? d.list.map(row) : h('p', { class: 'muted' }, 'Hozircha faqat siz. Yangi kabinetlar shu yerda chiqadi.')), form,
    d.log.length ? h('details', { class: 'card more-d', id: 'svLog' }, h('summary', null, 'Oxirgi o‘zgarishlar'), h('ul', { class: 'slog' }, d.log.map((l) => h('li', null, h('span', { style: ANY }, l.what === 'settings' && l.data && 'open' in l.data ? KEY.open(l) : l.what === 'refunded' && l.data.why === 'click_cancelled' ? 'Click pulni qaytargan' : WHAT[l.what] || l.what, name(l) ? `: ${name(l)}` : '', l.data && l.data.amount ? `, ${som(l.data.amount)}` : '', l.data && l.data.click ? `, Click № ${l.data.click}` : '', l.what === 'add_days' ? `: ${l.data.days} kun, ${l.data.n} ta kabinet. ${l.data.why || ''}` : l.data && l.data.uncovered ? `. Keyingi tarifda ${som(l.data.uncovered)} chegirma qoplanmay qoldi` : ''), h('small', null, `${day(l.at)}, ${M.fmtTime(l.at)}`))))) : null);
  drawTop();
}
/* has the owner dealt with this order already? The money is written down as «to give back», or was given back after her word. «Savdo» names no order beside a payment: when it was written (the log, else its day) tells whether it can be for this one */
const dealt = (d, t) => { const o = t.order, x = (t.orders || []).find((k) => k.id === o.id), ms = (v) => +new Date(v);      // x is missing when money for this very order was given back
  return (t.pays || []).some((y) => { const l = (d.log || []).find((k) => k.data && k.data.payment === y.id && (k.what === 'to_refund' || k.what === 'booked')), w = ms(l ? l.at : y.at + 'T23:59:59+05:00');
    return y.state === 'to_refund' ? !x || w >= ms(x.at) : y.state === 'refunded' && !x && (!l || w >= ms(o.said)); }); };
/* on the owner's overview: somebody says «To‘ladim». Asked beside the page, which does not wait for it; works with 008 alone */
M.paidSay = () => {
  if (!eight() || M.demo || !(S.tme && S.tme.owner)) return null; const box = h('div');
  call('o_sales').then((d) => { const l = d.list.filter((t) => t.order && t.order.said && !dealt(d, t)); if (!l.length) return;
    fill(box, h('a', { class: 'card warnc row nw', id: 'paidSay', href: '#/t/savdo' + (l.length === 1 ? '/' + l[0].id : ''), style: 'color:var(--ink);text-decoration:none' }, h('span', { class: 'grow', style: ANY }, h('b', { style: 'display:block' }, l.length === 1 ? `${l[0].name}: «To‘ladim»` : `${l.length} ta ustoz «To‘ladim» dedi`), h('span', { class: 'small muted' }, 'Pul kelganini tekshirib, «To‘landi» deb yozing.')), icon('next', 's'))); }).catch(() => { /* only a reminder: «Savdo» itself says what is wrong */ });
  return box;
};
/* a small form in a window: fields, one button, errors where they belong. act: words = what is wrong, false = stay as it is, nothing = done */
function ask(title, go, id, body, act, danger) {
  const err = errBox(), b = h('button', { class: 'btn grow' + (danger ? ' danger' : ''), type: 'button', id }, go), m = M.modal({ title, body: [body, err], foot: [h('button', { class: 'btn ghost', onclick: () => m.close() }, danger ? 'Yopish' : 'Bekor qilish'), b] });
  b.onclick = async () => { err.textContent = ''; M.busy(b, true, ''); try { const w = await act(); if (w === false) M.busy(b, false, go); else if (w) { err.textContent = w; M.snd('no'); M.busy(b, false, go); } else m.close(); } catch (e) { err.textContent = M.msgOf(e); M.busy(b, false, go); } };
}
const ownPw = (id) => { const pw = M.pwField({ id, autocomplete: 'current-password', placeholder: 'Kabinet parolingiz' }); return [pw.inp, h('label', { class: 'field' }, h('span', null, 'Parolingiz'), pw.el)]; }, ownErr = (r) => (r.err === 'bad_login' ? 'Parol noto‘g‘ri.' : r.err === 'plan_small' ? 'Bu tarif ustozning faol o‘quvchilari soniga yetmaydi. To‘lov yozilmadi: ustoz bilan gaplashing.' : M.msgOf(r.err));      // the owner's own words where the teacher's would be wrong
/* money given back. Money that opened nothing is only ticked off; a payment in use closes its period at once and for good: the password, in red */
async function refund(r) {
  if (r.state !== 'booked') {
    if (!(await M.confirm(`${r.name}: ${som(r.amount)} qaytarib yuborildimi? Bu yerda faqat belgilanadi, pulni o‘zingiz o‘tkazasiz.`, 'Ha, qaytardim', false, 'Pul qaytarildi'))) return;
    try { await call('o_refunded', { p_payment: r.id }); M.toast('Belgilandi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } M.route(true); return;
  }
  const [pi, pw] = ownPw('rPw'); ask('Pulni qaytarish', 'Qaytardim, davr yopilsin', 'rGo', [h('p', { style: 'margin-top:0' }, h('b', { style: ANY }, r.name), `: ${som(r.amount)}. Pulni avval o‘zingiz qaytarasiz.`),
    h('p', null, 'Bu to‘lov ochgan davr shu zahoti tugaydi. Boshqa to‘langan davri yoki sinovi bo‘lmasa, kabinet faqat o‘qish holatiga o‘tadi. ', h('b', null, 'Buni ortga qaytarib bo‘lmaydi.')), pw],
  async () => { const x = await call('o_refunded', { p_payment: r.id, p_password: pi.value }); if (x && x.ok === false) return ownErr(x); M.toast('Yozildi: pul qaytarildi', 'ok'); setTimeout(() => M.route(true), 0); }, true);
}
/* Click took the money back, so it says. Its own list decides which of the two it is; here nobody is told to send money himself */
const doubt = (r) => r.why === 'click_cancelled' && r.state !== 'refunded';
const clickBtns = (r) => [h('button', { class: 'btn ghost', type: 'button', 'data-kept': r.id, onclick: () => settle(r, false) }, 'To‘lov joyida'), h('button', { class: 'btn ghost', type: 'button', 'data-gone': r.id, onclick: () => settle(r, true) }, 'Click qaytargan')];
function settle(r, gone) {
  const [pi, pw] = ownPw('cPw'), used = r.state === 'booked', who = [h('b', { style: ANY }, r.name), `: ${som(r.amount)}. `];
  ask(gone ? 'Click qaytargan' : 'To‘lov joyida', gone && used ? 'Tasdiqlash, davr yopilsin' : 'Tasdiqlash', 'cGo', [h('p', { style: 'margin-top:0' }, who, gone ? 'Click ro‘yxatida pul qaytarilgan bo‘lsa, tasdiqlang. Siz pul yubormaysiz.' : 'Click ro‘yxatida to‘lov o‘tgan bo‘lsa, tasdiqlang.'),
    gone && used ? h('p', null, 'Bu to‘lov ochgan davr shu zahoti tugaydi, keyingi to‘langan tarifi bo‘lsa, qoladi. Boshqa to‘langan davri yoki sinovi bo‘lmasa, kabinet faqat o‘qish holatiga o‘tadi. ', h('b', null, 'Buni ortga qaytarib bo‘lmaydi.')) : gone ? null : h('p', null, used ? 'Obuna o‘zgarmaydi, faqat belgi olinadi.' : 'Bu to‘lov obunaga yozilmagan: keyin uni ustozga qaytarish kerak bo‘ladi.'), pw],
  async () => { const x = await call('o_click_settle', { p_password: pi.value, p_payment: r.id, p_back: gone }); if (!x.ok) return x.err === 'not_found' ? 'Bu to‘lov bo‘yicha javob berilgan. Sahifani yangilang.' : ownErr(x); M.toast(gone ? 'Yozildi: Click qaytargan' : 'Yozildi: to‘lov joyida', 'ok'); setTimeout(() => M.route(true), 0); }, gone);
}
/* §8 of the offer: days the site did not work are given back, to everybody at once. The key goes with every try until an answer has come, also from a window opened anew: the days are added once */
let dayKey = null;
function addDays() {
  const dd = h('input', { class: 'inp num', id: 'adDays', inputmode: 'numeric', placeholder: '1–30' }), why = h('input', { class: 'inp', id: 'adWhy', maxlength: '200', placeholder: 'Masalan: server ikki kun ishlamadi' }), [pi, pw] = ownPw('adPw');
  ask('Kun qo‘shish', 'Qo‘shish', 'adGo', [h('p', { style: 'margin-top:0' }, 'Barcha ustozlarning to‘langan davri uzayadi, keyingisi suriladi. Oxirgi 7 kunda tugagan davrga ham qo‘shiladi, bepul sinovga qo‘shilmaydi.'), h('label', { class: 'field' }, h('span', null, 'Necha kun'), dd), h('label', { class: 'field' }, h('span', null, 'Sabab'), why), pw], async () => {
    const n = num(dd.value); if (!(n >= 1 && n <= 30)) return 'Kunlar soni 1–30 bo‘lsin.'; if (why.value.trim().length < 3) return M.MSG.bad_reason;
    const put = (p_try) => call('o_add_days', { p_password: pi.value, p_days: n, p_reason: why.value.trim(), p_key: dayKey = dayKey || M.uuid(), p_try });
    let r = await put(true); if (!r.ok) return ownErr(r);
    if (!r.again) {
      if (!r.n) return 'Hozir to‘langan davri bor kabinet yo‘q.';
      if (!(await M.confirm(`${n} kun ${r.n} ta kabinetga qo‘shiladi. Ortga qaytarib bo‘lmaydi.`, 'Ha, qo‘shish', false, 'Kun qo‘shilsinmi?'))) return false;
      try { r = await put(false); } catch (e) { if (e.net || e.status >= 500) return 'Javob kelmadi. Yana bosing: kunlar ikki marta qo‘shilmaydi.'; throw e; } if (!r.ok) return ownErr(r);
    }
    dayKey = null; M.toast(`${r.again ? 'Oldin qo‘shilgan' : 'Qo‘shildi'}: ${r.days} kun, ${r.n} ta kabinet`, 'ok'); setTimeout(() => M.route(true), 0); });
}
/* a stolen or passed on Telegram account opens the class no more. Only for those who sign in that way. Once it is cut, a new link is the next step; at: the row of «Ustozlar», where the link is made */
const cutSay = (t, at) => { const say = 'Uzilgan: yangi havola bering', small = h('p', { class: 'small muted center', style: 'margin:0' }, 'Bergan bo‘lsangiz, qayta kerak emas.');
  return !t.cut || !t.active ? h('p', { class: 'small muted center', id: 'tCut', style: 'margin:0' }, 'Telefon va Telegram uzilgan.') : at ? h('div', { class: 'center', id: 'tCut' }, h('b', null, say), small) : h('div', { class: 'stack' }, h('a', { class: 'btn ghost block', id: 'tCut', href: '#/t/ustozlar/' + t.id }, say, icon('next', 's')), small); };
M.unlinkBtn = (t, at) => (!eight() || !t || t.source !== 'self' ? null : !t.linked ? cutSay(t, at) : h('button', { class: 'btn ghost block', type: 'button', id: 'tUnlink', onclick: async () => {
  if (!(await M.confirm('Telefon raqami va Telegram bilan kirish to‘xtaydi, hamma qurilmalar kabinetdan chiqadi. Keyin ustozga yangi kabinet havolasini bering.', 'Uzish', true, `${t.name}: telefon va Telegram`))) return;
  try { await call('o_teacher_unlink', { p_teacher: t.id }); M.toast('Uzildi. Endi yangi havola bering.', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } M.route(true); } }, 'Telefon va Telegramni uzish'));
const OST = { open: 'ochiq', reserved: 'Click o‘tkazmoqda', expired: 'muddati o‘tgan', cancelled: 'bekor qilingan' };
async function viewSaleOne(id) {
  if (!saleOwner()) return; const main = M.page({ title: 'Ustoz', back: '#/t/savdo', tabs: 'teacher' }); M.loading(main);
  const d = await call('o_sales'), t = d.list.find((x) => x.id === +id); if (!t) { location.hash = '#/t/savdo'; return; } const o = t.order, more = (t.orders || []).filter((x) => !o || x.id !== o.id), free = t.state === 'free', ph = tel9(t.phone), shown = () => M.route(true);
  const paid = (o) => { const sum = h('input', { class: 'inp num', id: 'pSum', inputmode: 'numeric', placeholder: 'chekdagi summa' }), date = h('input', { class: 'inp', id: 'pDate', type: 'date', value: o.credit > 0 ? '' : M.today(), max: M.today() }), no = h('input', { class: 'inp', id: 'pNo', maxlength: '60', autocapitalize: 'characters' }), [pi, pw] = ownPw('pPw');
    ask('To‘lov keldi', 'Tasdiqlash', 'pGo', [h('p', { style: 'margin-top:0' }, h('b', { style: ANY }, t.name), `, buyurtma ${short(o.id)}. Avval pul kelganini bank ilovasida ko‘ring.`), h('label', { class: 'field' }, h('span', null, 'Kelgan summa'), sum), h('label', { class: 'field' }, h('span', null, 'To‘lov sanasi'), date, o.credit > 0 ? h('div', { class: 'hint' }, 'Chegirmali buyurtma: chekdagi sanani yozing, narx shu sanaga qarab tekshiriladi.') : null), h('label', { class: 'field' }, h('span', null, 'Chek yoki o‘tkazma raqami'), no), pw], async () => {
      if (!num(sum.value)) return 'Kelgan summani yozing.'; if (!date.value) return 'To‘lov sanasini yozing.';
      const r = await call('o_paid', { p_password: pi.value, p_order: o.id, p_amount: num(sum.value), p_date: date.value, p_receipt: no.value.trim() });
      if (!r.ok) return r.err === 'bad_amount' ? `Buyurtma summasi ${som(r.amount)}. Boshqa summa kelgan bo‘lsa, yozmang: ustoz bilan gaplashing.` : r.err === 'bad_date' ? 'To‘lov sanasi bugun yoki oxirgi 60 kun ichida bo‘lsin.' : ownErr(r);
      if (r.state === 'to_refund') M.toast(`Pulni qaytarish kerak: ${backWhy(r.why)}.`, 'bad'); else M.toast(`To‘landi: ${early(t) ? 'kechi bilan ' : ''}${day(r.ends)} gacha`, 'ok'); setTimeout(shown, 0); }); };
  const undo = (l) => { const why = h('input', { class: 'inp', id: 'uWhy', maxlength: '200', placeholder: 'Masalan: boshqa ustozniki edi' }), [pi, pw] = ownPw('uPw'); ask('To‘lovni bekor qilish', 'Ha, bekor qilish', 'uGo', [h('p', { style: 'margin-top:0' }, `${som(l.amount)}, chek ${l.ext}. Xato yozilgan to‘lov uchun: u ochgan davr yopiladi. Pul haqiqatan qaytarilsa, «Pulni qaytardim» ni tanlang.`), h('label', { class: 'field' }, h('span', null, 'Sabab'), why), pw],
    async () => { if (why.value.trim().length < 3) return M.MSG.bad_reason; const r = await call('o_unpaid', { p_password: pi.value, p_payment: l.id, p_reason: why.value.trim() }); if (!r.ok) return ownErr(r); M.toast('Bekor qilindi', 'ok'); setTimeout(shown, 0); }, true); };
  const offer = () => { const f = t.offer || {}, mx = h('input', { class: 'inp num', id: 'ofMax', inputmode: 'numeric', value: f.max || '' }), sum = h('input', { class: 'inp num', id: 'ofSum', inputmode: 'numeric', value: f.price || '' }), dd = h('input', { class: 'inp num', id: 'ofDays', inputmode: 'numeric', value: f.days || 30 }); ask('Shaxsiy taklif', 'Saqlash', 'ofGo', [h('p', { class: 'muted', style: 'margin-top:0' }, 'Faqat shu ustoz ko‘radi. Yangisi eskisining o‘rniga o‘tadi.'), h('label', { class: 'field' }, h('span', null, 'O‘quvchilar soni'), mx), h('label', { class: 'field' }, h('span', null, 'Narx, so‘m'), sum), h('label', { class: 'field' }, h('span', null, 'Necha kunga'), dd)],
    async () => { const m = num(mx.value), p = num(sum.value), n = num(dd.value); if (!(m >= 1 && m <= 2000)) return 'O‘quvchilar soni 1–2000 bo‘lsin.'; if (!(p >= 1000 && p <= 1e8)) return 'Narx kamida 1 000 so‘m bo‘lsin.'; if (!(n >= 1 && n <= 366)) return 'Muddat 1–366 kun bo‘lsin.'; await call('o_offer', { p_teacher: t.id, p_max: m, p_price: p, p_days: n }); M.toast('Taklif saqlandi', 'ok'); setTimeout(shown, 0); }); };
  const fs = h('input', { type: 'checkbox', id: 'sFree', checked: free, onchange: async () => { const on = fs.checked; fs.checked = free; if (!(await M.confirm(on ? `${t.name}: muddat ham, to‘lov ham bo‘lmaydi.` : `${t.name}: bepulligi tugaydi. Oldin sinovi bo‘lmagan bo‘lsa, 14 kun bepul sinov boshlanadi. Sinovi o‘tib ketgan va to‘lovi bo‘lmasa, kabinet shu zahoti faqat o‘qish holatiga o‘tadi: o‘quvchilar boshlagan ishini 7 kun ichida tugatadi.`, on ? 'Bepul qilish' : 'Tugatish', !on, 'Bepul, muddatsiz'))) return; try { await call('o_free', { p_teacher: t.id, p_on: on }); M.toast('Saqlandi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } shown(); } });
  fill(main, h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', { style: 'margin:0;' + ANY }, t.name), chipEl(t)), h('p', { class: 'muted', style: 'margin:8px 0 0' }, headOf(t)[0] === 'Kabinetingiz bepul' ? 'Bepul, muddatsiz.' : t.next ? `To‘langan: ${early(t) ? 'kechi bilan ' : ''}${day(t.next.ends)} gacha.` : early(t) ? `Sinov birinchi o‘quvchi parol qo‘ygan kuni boshlanadi, kechi bilan ${day(plus(t.until, -14))}.` : t.until ? `${day(t.until)} gacha.` : t.since ? `${day(t.since)} dan beri faqat o‘qish.` : ''), h('p', { class: 'small muted', style: 'margin:6px 0 0' }, `${t.max ? `${t.used} / ${t.max}` : t.used} faol o‘quvchi. ${t.source === 'self' ? 'O‘zi ro‘yxatdan o‘tgan' : 'Havolangiz bilan kirgan'}: ${day(t.created)}.`),
      ph || t.tg ? h('div', { class: 'row', style: 'margin-top:12px' }, ph ? h('a', { class: 'btn ghost', href: 'tel:+998' + ph }, icon('phone', 's'), telShow(ph)) : null, t.tg ? h('a', Object.assign({ class: 'btn ghost', href: M.tgUrl(t.tg) }, ext), icon('send', 's'), '@' + t.tg) : null) : null),
    /* the money may come for any of them, also for one that was cancelled or is over */
    o || more.length ? h('section', { class: 'card', id: 'sOrders' }, o ? [h('div', { class: 'osum' }, h('span', null, `${o.title}, ${o.days} kun`), h('b', { class: 'num' }, som(o.amount))), h('p', { class: 'small muted' }, `Buyurtma ${short(o.id)}. ${o.status === 'reserved' ? 'Click hozir pulni o‘tkazmoqda.' : `${o.said ? `Ustoz ${day(o.said)} kuni «To‘ladim» dedi. ` : ''}${o.said && o.credit ? 'Narx chekdagi sana bo‘yicha tekshiriladi.' : `${day(o.until)} gacha turadi.`}`}`), h('button', { class: 'btn block', type: 'button', id: 'sPaid', 'data-pay': o.id, onclick: () => paid(o) }, icon('check', 's'), 'To‘landi')] : null,
      more.length ? [h('h3', { style: o ? 'margin-top:20px' : null }, 'Oldingi buyurtmalar'), h('p', { class: 'small muted' }, 'Pul shulardan biri uchun kelgan bo‘lsa, shu yerda yozing.'), more.map((x) => h('div', { class: 'payrow' }, h('span', null, h('b', { class: 'num' }, som(x.amount)), h('small', null, `№ ${short(x.id)}, ${day(x.at)}: ${x.said ? '«To‘ladim» degan, ' : ''}${OST[x.status] || x.status}`)), h('button', { class: 'btn ghost', type: 'button', 'data-pay': x.id, onclick: () => paid(x) }, 'To‘landi')))] : null) : null,
    (t.pays || []).length ? h('section', { class: 'card', id: 'sPays' }, h('h3', null, 'To‘lovlar'), t.pays.map((l) => h('div', { class: 'payrow' }, h('span', null, h('b', { class: 'num' }, som(l.amount)), h('small', null, `${day(l.at)}, ${l.provider === 'click' ? 'Click' : 'chek'} ${l.ext}${l.why && l.state !== 'refunded' && BACK[l.why] ? ': ' + BACK[l.why] : ''}`)), h('span', { class: 'badge ' + (doubt(l) ? 'warn' : l.state === 'booked' ? 'done' : l.state === 'to_refund' ? 'warn' : '') }, doubt(l) ? 'tekshirish kerak' : l.state === 'booked' ? 'to‘langan' : l.state === 'to_refund' ? 'qaytarish kerak' : 'qaytarilgan'),
      l.state === 'refunded' ? null : h('div', { class: 'row pbtn' }, doubt(l) ? clickBtns(Object.assign({ name: t.name }, l)) : [l.provider === 'hand' ? h('button', { class: 'btn ghost', type: 'button', 'data-undo': l.id, onclick: () => undo(l) }, 'Xato yozilgan') : null, h('button', { class: 'btn ghost', type: 'button', 'data-refund': l.id, onclick: () => refund({ id: l.id, name: t.name, amount: l.amount, state: l.state }) }, 'Pulni qaytardim')])))) : null,
    free ? null : h('section', { class: 'card' }, h('div', { class: 'row between' }, h('span', null, h('b', null, 'Shaxsiy taklif'), h('span', { class: 'small muted', style: 'display:block' }, t.offer ? `${t.offer.max} o‘quvchigacha, ${som(t.offer.price)}, ${t.offer.days} kun` : 'Yo‘q')), h('button', { class: 'btn ghost', type: 'button', id: 'sOffer', onclick: offer }, t.offer ? 'O‘zgartirish' : 'Taklif berish'))),
    h('section', { class: 'card' }, h('label', { class: 'switch', style: 'padding:0' }, fs, h('span', null, h('b', null, 'Bepul, muddatsiz'), h('span', { class: 'small muted', style: 'display:block' }, 'To‘lamaydi, muddati tugamaydi.')))), M.unlinkBtn(t), h('p', { class: 'center', style: 'margin-top:16px' }, h('a', { href: '#/t/ustozlar/' + t.id }, 'Kabinetni yopish yoki ochish')));
}
/* the cards in Sozlamalar */
M.saleCard = (st) => { if (!eight()) return null; const card = (id, href, ic, t, sub) => h('a', { class: 'card row nw', id, href, style: 'text-decoration:none;color:var(--ink)' }, icon(ic), h('span', { class: 'grow' }, h('b', null, t), h('span', { class: 'small muted', style: 'display:block' }, sub)), icon('next'));
  return st.owner ? card('ownSale', '#/t/savdo', 'chart', 'Savdo', S.info.sale && S.info.sale.open ? 'Ochiq: to‘lovlar, takliflar, sozlash' : 'Yopiq: ro‘yxatdan o‘tish va to‘lovni sozlash') : M.paying() ? card('myPlan', '#/t/obuna', 'calendar', 'Obuna', lineOf(M.paying())[1]) : null; };

M.on(/^boshlash$/, () => viewJoin('new')); M.on(/^tiklash$/, () => viewJoin('reset'));
M.on(/^t\/obuna$/, viewPlan, 'teacher'); M.on(/^t\/savdo$/, viewSale, 'teacher'); M.on(/^t\/savdo\/(\d+)$/, viewSaleOne, 'teacher');
})();
