/* DEMO-LAW · classes of other teachers (database addition 007): the door behind a personal link, the owner's page «Ustozlar», a closed class.
   The code of a link stands after the # of the address, so no server and no link preview ever gets it. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const call = (fn, a) => M.call(fn, a);
const brand = () => (S.info && S.info.brand) || 'DEMO-LAW';
M.many = () => !!(S.info && S.info.v >= 7);                                 // is there more than one class at all?
M.invited = () => !!(S.tme && S.tme.no != null && !S.tme.owner);
M.siteBase = () => location.origin + location.pathname.replace(/[^/]*$/, '');
M.kabinetLink = (code) => M.siteBase() + 'kabinet#' + code;
M.copy = async (text, said) => { try { await navigator.clipboard.writeText(text); M.toast(said || 'Nusxalandi', 'ok'); } catch (e) { prompt('Nusxalang:', text); } };
/* the phone's own share window, else the clipboard; false = closed without sending */
M.share = async (x, said) => { if (navigator.share) { try { await navigator.share(x); return true; } catch (e) { if (e.name === 'AbortError') return false; } } await M.copy([x.text, x.url].filter(Boolean).join('\n'), said); return true; };
const invite = (name, code) => ({ title: brand(), text: `${name}, ${brand()} kabinetingiz havolasi:`, url: M.kabinetLink(code) });
const linkBox = (name, code) => [h('p', { class: 'linkbox num', id: 'tchLink' }, M.kabinetLink(code)),
  h('div', { class: 'row', style: 'gap:8px' }, h('button', { class: 'btn grow', type: 'button', id: 'tchSend', onclick: () => M.share(invite(name, code)) }, icon('send', 's'), 'Yuborish'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => M.copy(M.kabinetLink(code), 'Havola nusxalandi') }, icon('copy', 's'), 'Nusxalash'))];
/* a teacher keeps the own link: sent to oneself, from the card after the first password and from Sozlamalar */
const sendMine = (code, id, then) => h('button', { class: 'btn grow', type: 'button', id, style: 'padding:0 10px', onclick: async () => { if (await M.share({ title: brand(), text: `${brand()}: kabinetimga kirish havolasi. Hech kimga bermang.`, url: M.kabinetLink(code) }, 'Havola nusxalandi. Uni o‘zingizga yuborib qo‘ying.') && then) then(); } }, icon('send', 's'), 'Havolani o‘zimga yuborish');
/* 'keep' holds only the number of the class. The card does not show the link: students may be looking at the screen */
const keepCard = () => {
  if (M.demo || !S.tme || !S.tme.code || LS.get('keep') !== String(S.tme.no)) return null;
  const off = () => { LS.del('keep'); el.remove(); }, el = h('section', { class: 'card', id: 'keepCard' }, h('div', { class: 'row between nw' }, h('h2', { style: 'margin:0' }, 'Havolangizni saqlab qo‘ying'), h('button', { class: 'iconbtn', type: 'button', id: 'keepNo', 'aria-label': 'Yopish', style: 'width:44px;height:44px;flex:none;margin:-6px -8px 0 0;align-self:flex-start', onclick: off }, icon('x'))), h('p', { class: 'muted', style: 'margin:6px 0 14px' }, 'Boshqa telefon yoki kompyuterda shu havola va parolingiz bilan kirasiz. Havola Sozlamalarda ham turadi.'),
    h('div', { class: 'row' }, sendMine(S.tme.code, 'keepSend', off)));
  return el;
};

/* ------------------------------------------------------------ the door: #/ustoz/<code> */
const RULES = ['Faqat o‘z darslarim uchun foydalanaman', '18 yoshga to‘lmaganlar uchun ota-onaning yozma roziligini olaman', 'Natijalarni roziliksiz boshqalarga bermayman', 'So‘ralganda o‘quvchining ma’lumotlarini o‘chiraman'];
M.RULES = RULES;
const hello = (h1, p) => h('div', { class: 'hello' }, M.mark(), h('h1', null, h1), p ? h('p', null, p) : null);
const oldLink = () => h('div', { class: 'card center', style: 'padding:26px 18px' }, h('h2', null, 'Bu havola eskirgan'), h('p', { class: 'muted', style: 'margin:0' }, 'Platforma egasidan yangi havola so‘rang.'), S.info && S.info.tg ? h('a', { class: 'btn block', style: 'margin-top:14px', href: 'https://t.me/' + S.info.tg, target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Telegramda yozish') : null);
const closed = (again) => h('div', { class: 'card center', id: 'closedCard', style: 'padding:26px 18px' }, h('h2', null, 'Kabinetingiz yopilgan'), h('p', { class: 'muted' }, 'Kabinetingiz yopilgan. Ma’lumotlaringiz saqlanmoqda. Qayta ochish uchun platforma egasiga yozing.'),
  h('div', { class: 'stack' }, S.info && S.info.tg ? h('a', { class: 'btn block', href: 'https://t.me/' + S.info.tg, target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Telegramda yozish') : null, h('button', { class: 'btn ghost block', id: 'closedAgain', onclick: again }, icon('refresh', 's'), 'Qayta tekshirish')));
M.closedPage = () => { S.tme = null; const main = M.page({ title: 'Ustoz kabineti', back: '#/', cls: 'narrow' }); main.append(closed(() => M.route(true)), h('button', { class: 'btn danger soft block', onclick: M.logoutTeacher }, icon('out', 's'), 'Kabinetdan chiqish')); };
/* signed in: this device remembers the link of an invited teacher; the address keeps it too, so «open in browser» in Telegram finds the same door */
M.teacherIn = (r, viaLink) => {
  M.forget(); LS.set('t', r.token); S.tme = { role: 'teacher', name: r.name, no: r.no, code: r.code, owner: r.owner };
  if (r.no != null && !r.owner) LS.put('tw', { code: r.code, name: r.name }); else LS.del('tw');
  M.Q.flush(); M.snd('done'); location.hash = viaLink && r.code ? '#/t/k/' + r.code : '#/t';
};

async function viewDoor(raw) {
  const code = raw.toUpperCase(); if (!M.many()) { location.hash = '#/ustoz'; return; }
  const main = M.page({ title: 'Ustoz kabineti', back: '#/ustozlar', cls: 'narrow' }); M.loading(main);
  const d = await rpc('teacher_door', { p_code: code }); if (!main.isConnected) return;   // opened twice at once: only the page that is still there goes on
  if (d.state === 'closed') { fill(main, closed(() => M.route(true))); return; }
  if (d.state === 'old') { const tw = LS.json('tw', null); if (tw && tw.code === code) LS.del('tw'); fill(main, oldLink()); return; }
  if (M.tTok()) {
    const me = S.tme || await rpc('whoami', { p_token: M.tTok() }).catch(() => null); if (!main.isConnected) return;
    if (me && me.role === 'teacher') {
      if (me.code === code) { S.tme = me; location.hash = '#/t/k/' + code; return; }
      const at = location.hash, yes = await M.confirm(`Bu qurilmada ${me.name} kabineti ochiq. Undan chiqib, davom etasizmi?`, 'Ha, davom etish', false, 'Boshqa kabinet'); if (!main.isConnected || location.hash !== at) return;   // closed because another page opened: that is no answer
      if (!yes) { location.hash = '#/t'; return; }
      const t = M.tTok(); LS.del('t'); S.tme = null; M.forget(); rpc('logout', { p_token: t }).catch(() => {});
    } else LS.del('t');
  }
  const err = h('div', { class: 'err', role: 'alert' });
  if (d.state === 'password') { fill(main, h('div', { class: 'auth' }, hello('Ustoz kabineti', d.name), pwForm(code, err))); return; }
  const nm = h('input', { class: 'inp', id: 'dName', value: d.name, maxlength: '60', autocomplete: 'name' }), pw = M.pwField({ id: 'dPw', autocomplete: 'new-password', placeholder: 'kamida 6 belgi' }),
    tg = h('input', { class: 'inp', id: 'dTg', placeholder: '@nomingiz', autocapitalize: 'none', maxlength: '60' }), go = h('button', { class: 'btn block big', type: 'submit', id: 'dGo' }, 'Roziman, kabinetni ochish');
  fill(main, h('div', { class: 'auth' }, hello('Assalomu alaykum!', 'Kabinetingiz tayyor. O‘zingiz uchun parol o‘ylab toping.'), h('form', { class: 'card', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = '';
    const name = nm.value.trim(), t = tg.value.trim().replace(/^(https?:\/\/)?(t\.me\/|telegram\.me\/)?@?/, '');
    if (name.length < 2) { err.textContent = 'Ism-familiyangizni yozing.'; return; }
    if (pw.inp.value.length < 6) { err.textContent = M.MSG.weak_password; return; }
    if (t && !/^[A-Za-z0-9_]{4,40}$/.test(t)) { err.textContent = M.MSG.bad_tg; return; }
    M.busy(go, true, '');
    try {
      const r = await rpc('teacher_setup', { p_code: code, p_login: null, p_password: pw.inp.value, p_name: name });
      if (r.ok) { if (!r.owner) { LS.set('keep', r.no); if (LS.get('bytel') === String(r.no)) LS.set('bytel', 'x'); }      // a new link: whether the phone number still opens this class is not known here
        if (t && !r.owner) await rpc('t_settings_save', { p_token: r.token, p_set: { teacher: r.name, tg: t } }).catch(() => M.toast('Telegram saqlanmadi. Uni Sozlamalarda yozing.', 'bad')); return M.teacherIn(r, true); }
      if (r.err === 'old_link') { fill(main, oldLink()); return; } err.textContent = M.msgOf(r.err); M.snd('no');
    } catch (x) { err.textContent = M.msgOf(x); }
    M.busy(go, false, 'Roziman, kabinetni ochish');
  } }, h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm), h('label', { class: 'field' }, h('span', null, 'Yangi parol'), pw.el),
    h('label', { class: 'field' }, h('span', null, 'Telegramingiz (ixtiyoriy)'), tg, h('div', { class: 'hint' }, 'Bo‘lmasa, o‘quvchilar sizga ilovadan yoza olmaydi.')),
    h('h3', { style: 'margin:18px 0 6px' }, 'Qoidalar'), h('ul', { class: 'rules' }, RULES.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))),
    h('p', { class: 'small muted' }, 'O‘quvchilaringizni boshqa ustozlar ko‘rmaydi. Platforma egasi bazani boshqaradi, ilovada esa faqat sonlarni ko‘radi.'), err, go)));
}
function pwForm(code, err) {
  const pw = M.pwField({ id: 'tPw', autocomplete: 'current-password', placeholder: 'Parol' }), go = h('button', { class: 'btn block big', type: 'submit', id: 'tGo' }, 'Kirish');
  setTimeout(() => pw.inp.focus(), 60);
  return h('form', { class: 'card', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ''; M.busy(go, true, '');
    try { const r = await rpc('teacher_signin', { p_password: pw.inp.value, p_code: code }); if (r.ok) return M.teacherIn(r, true);
      if (r.err === 'blocked' || r.err === 'old_link') return M.route(true); err.textContent = r.err === 'bad_login' ? 'Parol noto‘g‘ri.' : M.msgOf(r.err); M.snd('no'); }
    catch (x) { err.textContent = M.msgOf(x); }
    M.busy(go, false, 'Kirish');
  } }, h('label', { class: 'field' }, h('span', null, 'Parol'), pw.el), err, go, forgot());
}
/* where teachers have phone numbers the own reset comes first; the owner's button only when there is a way to reach him */
function forgot() {
  const own = M.resetLink(), w = M.askTeacher('Platforma egasiga yozish'), line = (...x) => h('p', { class: 'small muted', style: 'margin:14px 0 0' }, x);
  return [own ? line('Parolni unutdingizmi? ', own) : null, line(own ? 'Kabinetni havola bilan olgan bo‘lsangiz, platforma egasidan yangi havola so‘rang.' : 'Parolni unutdingizmi? Platforma egasidan yangi havola so‘rang.'),
    w ? h('a', { class: 'btn ghost block', id: 'askOwner', style: 'margin-top:12px;padding:0 10px', href: w.href, target: w.target, rel: w.rel }, icon(w.target ? 'send' : 'phone', 's'), w.t) : null];
}
/* #/ustoz on a device that knows an invited teacher; «Boshqa ustoz» goes to the plain screen */
M.knownDoor = async () => {
  const tw = M.many() && LS.json('tw', null); if (!tw || !tw.code) return false;
  const main = M.page({ title: 'Ustoz kabineti', back: '#/ustozlar', cls: 'narrow' }); M.loading(main);
  const d = await rpc('teacher_door', { p_code: tw.code }), other = h('p', { class: 'center' }, h('button', { class: 'link', type: 'button', id: 'tOther', onclick: () => { LS.del('tw'); const to = M.teacherDoor(); if (location.hash === to) M.route(true); else location.hash = to; } }, 'Boshqa ustoz'));
  if (d.state === 'closed') fill(main, closed(() => M.route(true)), other);
  else if (d.state === 'old') fill(main, oldLink(), other);
  else if (d.state === 'setup') { location.hash = '#/ustoz/' + tw.code; }
  else fill(main, h('div', { class: 'auth' }, hello('Ustoz kabineti', d.name), pwForm(tw.code, h('div', { class: 'err', role: 'alert' })), other));
  return true;
};
/* under the plain screen: a link somebody has only as text */
M.haveLink = () => {
  if (!M.many()) return null;
  const box = h('div', { class: 'center', style: 'margin-top:14px' }), inp = h('input', { class: 'inp', id: 'linkIn', placeholder: 'Havolani shu yerga qo‘ying', 'aria-label': 'Kabinet havolasi', autocapitalize: 'none' }), err = h('div', { class: 'err' });
  fill(box, h('button', { class: 'link', type: 'button', id: 'haveLink', onclick: () => { fill(box, h('form', { class: 'card', style: 'text-align:left', onsubmit: (e) => { e.preventDefault(); const x = /([2-9A-HJKMNP-Z]{8})\s*$/i.exec(inp.value.trim()); if (x) location.hash = '#/ustoz/' + x[1].toUpperCase(); else err.textContent = 'Havola to‘liq emas.'; } },
    h('label', { class: 'field' }, h('span', null, 'Kabinet havolasi'), inp), err, h('button', { class: 'btn block', type: 'submit', id: 'linkGo' }, 'Davom etish'))); inp.focus(); } }, 'Kabinet havolam bor'));
  return box;
};
const inTelegram = () => /Telegram/i.test(navigator.userAgent) || !!(window.TelegramWebview || window.TelegramWebviewProxy);
/* what stands first on the overview: here, and (owner only, plan.js) who says that he has paid */
M.telegramHint = () => [inTgHint(), M.paidSay ? M.paidSay() : null];
const inTgHint = () => (M.many() && !M.demo && inTelegram() ? h('div', { class: 'proof', id: 'tgHint' }, icon('info'), h('div', null, 'Siz Telegram ichidasiz. Kamera va chop etish uchun sahifani Chrome yoki Safari’da oching: yuqoridagi menyu, so‘ng «Brauzerda ochish».')) : null);
async function viewHomeOf(code) {
  if (!M.many()) { location.hash = '#/t'; return; }
  code = code.toUpperCase(); if (!M.tTok()) { location.hash = '#/ustoz/' + code; return; }
  if (!S.tme) { const w = await rpc('whoami', { p_token: M.tTok() }); if (!w || w.role !== 'teacher') { LS.del('t'); location.hash = '#/ustoz/' + code; return; } S.tme = w; }
  if (S.tme.blocked) return M.closedPage();
  if (S.tme.code !== code) { location.hash = '#/ustoz/' + code; return; }
  await M.viewOverview();
}

/* ------------------------------------------------------------ first steps of an invited teacher, from the numbers of the server */
M.startCard = (o) => {
  const inn = o.students - o.no_pw, own = M.paying(), steps =     // own: a class with a plan. In its trial Mock test 1 may be closed, so the way goes to the list
    [[o.students > 0, 'O‘quvchilarni qo‘shing', '#/t/oquvchilar', o.students ? `${o.students} o‘quvchi` : null], [o.maps > 0, own ? 'Birinchi mock testni guruhga bering' : 'Mock test 1 ni guruhga bering', own ? '#/t/topshiriqlar' : '#/t/material/mock-1', null],
    [o.students > 0 && !o.no_pw, 'Kirish kartalarini bering', '#/t/oquvchilar', o.students ? `${inn} / ${o.students} o‘quvchi kirdi` : null]];
  const keep = keepCard(); if (steps.every((s) => s[0])) return keep; const now = steps.findIndex((s) => !s[0]);
  const card = h('section', { class: 'card', id: 'startCard' }, h('h2', null, 'Boshlash'), h('p', { class: 'small muted', style: 'margin:0 0 8px' }, 'Avval rozilik varaqalarini tarqating va imzolangan holda yig‘ib oling.'), h('button', { class: 'btn sm ghost', type: 'button', id: 'slipStart', onclick: () => M.slipPrint() }, icon('doc', 's'), 'Rozilik varaqasini chop etish'),
    h('ol', { class: 'steps3' }, steps.map(([d, t, href, sub], i) => h('li', { class: d ? 'd' : i === now ? 'n' : '' }, h('a', { href }, h('i', null, d ? icon('check', 's') : 'ABC'[i]), h('span', null, h('b', null, t), sub ? h('small', null, sub) : null), icon('next', 's'))))));
  return o.students ? [card, keep] : [keep, card];      // the link first, but only until the work has begun
};

/* ------------------------------------------------------------ the owner: «Ustozlar» */
const state = (t) => (!t.active ? ['bad', 'yopilgan'] : t.ready ? null : t.until ? ['warn', 'parol kutilmoqda'] : ['bad', 'havola eskirgan']);
const numbers = (t) => [`${t.students} o‘quvchi`, `${t.maps} topshiriq`, t.tests ? `${t.tests} qog‘oz test` : null, t.seen ? M.ago(t.seen) : null].filter(Boolean).join(' · ');
const onlyOwner = () => { if (M.many() && S.tme && S.tme.owner) return true; location.hash = '#/t'; return false; };
const made = (r, title) => { const m = M.modal({ title, onClose: () => M.route(true), body: [h('p', { style: 'margin-top:0' }, 'Bu havola faqat ', h('b', null, r.name), ' uchun. U 7 kun ichida parol o‘rnatadi, keyin ham shu havoladan kiradi.'), linkBox(r.name, r.code)], foot: [h('button', { class: 'btn ghost grow', onclick: () => m.close() }, 'Yopish')] }); };
function addTeacher() {
  const nm = h('input', { class: 'inp', id: 'tchName', maxlength: '60', placeholder: 'Karimova Nodira' }), err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow', id: 'tchMake' }, 'Havola yaratish');
  const m = M.modal({ title: 'Ustoz qo‘shish', body: [h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm, h('div', { class: 'hint' }, 'Kirish kartalari va sertifikatlarda shu ism yoziladi.')), err], foot: [h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => { err.textContent = ''; if (nm.value.trim().length < 2) { err.textContent = 'Ism-familiya kamida 2 belgi bo‘lsin.'; return; }
    M.busy(go, true, ''); try { const r = await call('o_teacher_add', { p_name: nm.value }); m.close(); made(r, 'Havola tayyor'); } catch (e) { err.textContent = M.msgOf(e); M.busy(go, false, 'Havola yaratish'); } };
  setTimeout(() => nm.focus(), 60);
}
async function viewTeachers() {
  if (!onlyOwner()) return; const main = M.page({ title: 'Ustozlar', back: '#/t/sozlamalar', tabs: 'teacher' }); M.loading(main);
  const d = await call('o_teachers'), id = h('input', { class: 'inp num', id: 'delId', inputmode: 'numeric', maxlength: '5', placeholder: 'ID', 'aria-label': 'O‘quvchi ID raqami', style: 'width:120px' }), msg = h('p', { class: 'small', id: 'delMsg', role: 'status', style: 'margin:10px 0 0' });
  const late = !d.backup || Date.now() - new Date(d.backup) > 7 * 864e5, row = (t) => { const s = state(t); return h(t.owner ? 'div' : 'a', { class: 'tch', href: t.owner ? null : '#/t/ustozlar/' + t.id }, h('span', { class: 'grow' }, h('b', null, t.name, t.owner ? h('span', { class: 'badge', style: 'margin-left:8px' }, 'Siz') : null, s ? h('span', { class: 'badge ' + s[0], style: 'margin-left:8px' }, s[1]) : null), h('small', null, numbers(t))), t.owner ? null : icon('next', 's')); };
  fill(main, h('button', { class: 'btn block', id: 'tchAdd', style: 'margin-bottom:14px', onclick: addTeacher }, icon('plus', 's'), 'Ustoz qo‘shish'), h('div', { class: 'card tchs' }, d.list.map(row)),
    d.list.length < 2 ? h('p', { class: 'muted center' }, 'Hozircha faqat siz.') : null, h('p', { class: 'small muted' }, 'Boshqa ustozlar bo‘yicha faqat sonlar ko‘rinadi. O‘quvchilarining ismi va natijalari sizga ko‘rinmaydi.'),
    h('p', { id: 'bak', class: 'bak' + (late ? ' late' : '') }, icon('down', 's'), d.backup ? `Oxirgi zaxira nusxa: ${M.fmtDate(d.backup)}` : 'Zaxira nusxa hali olinmagan'),
    h('div', { class: 'card' }, h('h3', null, 'Ma’lumotni o‘chirish'), h('p', { class: 'small muted' }, 'O‘quvchi yoki ota-onasi so‘rasa: ID bo‘yicha barcha ma’lumoti o‘chiriladi.'), h('div', { class: 'row nw', style: 'gap:8px' }, id, h('button', { class: 'btn danger soft', id: 'delGo', onclick: async () => {
      const v = id.value.replace(/\D/g, ''); msg.textContent = ''; if (v.length !== 5) { msg.textContent = M.MSG.bad_id; return; }
      if (!(await M.confirm(`ID ${v}: ism, javoblar va barcha natijalar butunlay o‘chirilsinmi? Qaytarib bo‘lmaydi.`, 'O‘chirish', true))) return;
      try { const r = await call('o_student_delete', { p_id: v }); msg.textContent = `ID ${v}: ${r.found ? 'o‘chirildi' : 'topilmadi'}.`; if (r.found) { id.value = ''; S.students = null; S.results = {}; } } catch (e) { msg.textContent = M.msgOf(e); } } }, 'O‘chirish')), msg));
}
async function viewTeacher(id) {
  if (!onlyOwner()) return; const main = M.page({ title: 'Ustoz', back: '#/t/ustozlar', tabs: 'teacher' }); M.loading(main);
  const [d, sl] = await Promise.all([call('o_teachers'), S.info && S.info.v >= 8 ? call('o_sales') : null]), [t, own] = [d, sl].map((l) => l && l.list.find((x) => x.id === +id)); if (!t || t.owner) { location.hash = '#/t/ustozlar'; return; }
  const s = state(t), live = t.active && (t.ready || t.until), inOrder = (send, make, c) => (fresh ? [c, make, send] : [send, make, c]), cut = M.unlinkBtn(own, t), fresh = !!cut && !own.linked && own.cut && t.active /* cut and no new link yet: that comes first, not the old link */, say = (e) => M.toast(M.msgOf(e), 'bad'), set = async (on) => { try { await call('o_teacher_active', { p_id: t.id, p_active: on }); M.toast(on ? 'Kabinet ochildi' : 'Kabinet yopildi', 'ok'); M.route(true); } catch (e) { say(e); } };
  fill(main, h('div', { class: 'card' }, h('h2', { style: 'margin:0 0 6px' }, t.name), s ? h('span', { class: 'badge ' + s[0] }, s[1]) : null, h('p', { class: 'muted', style: 'margin:10px 0 0' }, numbers(t)),
      t.until ? h('p', { class: 'small muted', style: 'margin:6px 0 0' }, `Havola ${M.fmtDate(t.until)} gacha amal qiladi.`) : null, !t.active && t.closed ? h('p', { class: 'small muted', style: 'margin:6px 0 0' }, `Yopilgan: ${M.fmtDate(t.closed)}`) : null),
    h('div', { class: 'stack' }, inOrder(live ? h('button', { class: 'btn block' + (fresh ? ' ghost' : ''), id: 'tSend', onclick: () => M.share(invite(t.name, t.code)) }, icon('send', 's'), 'Havolani yuborish') : null,
      t.active ? h('button', { class: 'btn block' + (fresh ? '' : ' ghost'), id: 'tNew', onclick: async () => { if (!(await M.confirm('Eski havola, parol va ochiq kirishlar hozir to‘xtaydi. O‘quvchilarga ta’sir qilmaydi.', 'Yangi havola yaratish', false, 'Yangi havola'))) return; try { made(await call('o_teacher_link', { p_id: t.id }), 'Yangi havola tayyor'); } catch (e) { say(e); } } }, icon('refresh', 's'), 'Yangi havola') : null, cut),
      t.active ? h('button', { class: 'btn danger soft block', id: 'tClose', onclick: async () => { if (await M.confirm(`${t.name} kira olmaydi. O‘quvchilari, topshiriqlari va natijalari saqlanadi.`, 'Kabinetni yopish', true, 'Kabinetni yopish')) set(false); } }, icon('lock', 's'), 'Kabinetni yopish')
        : h('button', { class: 'btn block', id: 'tOpen', onclick: () => set(true) }, 'Qayta ochish')),
    h('p', { class: 'small muted', style: 'margin-top:14px' }, 'O‘quvchilarining ismi va natijalari sizga ko‘rinmaydi.'));
}
/* cards in Sozlamalar */
M.ownerCards = (st) => (!M.many() ? null : [st.owner ? h('a', { class: 'card row nw', id: 'ownTeachers', href: '#/t/ustozlar', style: 'text-decoration:none;color:var(--ink)' }, icon('users'), h('span', { class: 'grow' }, h('b', null, 'Ustozlar'), h('span', { class: 'small muted', style: 'display:block' }, 'Boshqa ustozlarga alohida kabinet')), icon('next')) : null, M.saleCard(st),
  st.code ? h('div', { class: 'card', id: 'myLink' }, h('h2', null, 'Mening havolam'), h('p', { class: 'small muted' }, howIn()), h('p', { class: 'linkbox num' }, M.kabinetLink(st.code)),
    h('div', { class: 'row', style: 'gap:8px' }, sendMine(st.code, 'mySend'), h('button', { class: 'btn ghost', type: 'button', onclick: () => M.copy(M.kabinetLink(st.code), 'Havola nusxalandi') }, icon('copy', 's'), 'Nusxalash'))) : null]);
/* the server does not say whether a class has a phone number. Seen here at the sign-in: said plainly; a class with a plan: only «if»; the others came by a link */
const howIn = () => (S.tme && LS.get('bytel') === String(S.tme.no) ? 'Boshqa telefon yoki kompyuterda telefon raqamingiz va parolingiz bilan kirasiz. Shu havola va parol bilan ham kirish mumkin. Uni hech kimga bermang.'
  : M.paying() ? 'Telefon raqami bilan ro‘yxatdan o‘tgan bo‘lsangiz, boshqa telefon yoki kompyuterda ham raqam va parol bilan kirasiz. Shu havola va parol bilan ham kirish mumkin. Uni hech kimga bermang.'
  : 'Boshqa telefon yoki kompyuterda shu havola va parolingiz bilan kirasiz. Uni hech kimga bermang.');

M.on(/^ustoz\/([0-9A-Za-z]{8})$/, viewDoor);
M.on(/^t\/k\/([0-9A-Za-z]{8})$/, viewHomeOf);
M.on(/^t\/ustozlar$/, viewTeachers, 'teacher');
M.on(/^t\/ustozlar\/(\d+)$/, viewTeacher, 'teacher');
})();
