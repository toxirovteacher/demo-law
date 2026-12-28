/* DEMO-LAW · sign-in: students (ID + own password), guests (name + phone + code), teacher (password) */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;

function signedIn(r) {
  M.forget(); LS.set('s', r.token); M.S.me = { role: 'student', id: r.id, name: r.name, group: r.group, kind: r.kind }; LS.put('me', M.S.me); M.Q.flush();
  M.snd('done'); M.vib(30); location.hash = '#/s';
}

async function viewStudentLogin(qrId, qrCode) {
  if (M.sTok()) {
    const me = M.S.me || LS.json('me', null);
    if (!qrId || (me && me.id === qrId)) { location.hash = '#/s'; return; }
    /* a login card was scanned on a phone where someone else is signed in */
    const at = location.hash;
    if (!(await M.confirm(`Bu telefonda ${me && me.name ? me.name : 'boshqa o‘quvchi'} kirgan. Chiqib, ${qrId} ID bilan kirasizmi?${me && me.id ? M.goes(me.id, true) : ''}`, 'Ha, almashtirish', false, 'Boshqa ID'))) { if (location.hash === at) location.hash = '#/s'; return; }   // closed because another address was opened: that one goes on
    const t = M.sTok(); if (me && me.id) { LS.del('xato:' + me.id); LS.del('mockar:' + me.id); LS.del('race:' + me.id); } LS.del('s'); LS.del('me'); M.S.me = null; M.forget(); rpc('logout', { p_token: t }).catch(() => {});
  }
  const info = S.info || {};
  const main = M.page({ title: 'Kirish', back: '#/oquvchilar', cls: 'narrow' });
  const box = h('div');
  const seg = h('div', { class: 'seg', role: 'tablist' });
  const tabs = [['stu', 'O‘quvchi'], info.guests ? ['guest', 'Mehmon'] : null].filter(Boolean);
  let mode = 'stu', pre = qrId || null, kod = (M.many() && qrCode) || '';   // the start code of a new card, used once
  const draw = () => { fill(seg, tabs.map(([k, l]) => h('button', { class: mode === k ? 'on' : '', role: 'tab', onclick: () => { mode = k; M.snd('tap'); draw(); } }, l)));
    if (mode === 'stu') { stepId(pre, !!pre); pre = null; } else guest(); };
  main.append(h('div', { class: 'auth' },
    h('div', { class: 'hello' }, M.mark(), h('h1', null, 'Platformaga kirish'), h('p', null, 'Ustoz bergan ID bilan kiring.')),
    tabs.length > 1 ? seg : null, h('div', { style: 'height:14px' }), box,
    h('a', { class: 'btn ghost block', id: 'toTeacher', href: M.teacherDoor(), style: 'margin-top:14px' }, 'Men ustozman: kabinetga kirish')));

  function stepId(prefill, auto) {
    const id = h('input', { class: 'inp big', inputmode: 'numeric', autocomplete: 'username', placeholder: '12345', id: 'sid', 'aria-label': 'ID', value: prefill || LS.get('lastid') || '' });
    const err = h('div', { class: 'err', role: 'alert' });
    const go = h('button', { class: 'btn block big', type: 'submit', id: 'sidGo' }, 'Davom etish');
    const form = h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      const v = id.value.replace(/\D/g, '');
      if (v.length !== 5) { err.textContent = 'ID 5 ta raqamdan iborat.' + (v.length > 5 ? ' Ustoz bo‘lsangiz, pastdagi tugmani bosing.' : ''); M.vib(40); return; }
      M.busy(go, true, '');
      try {
        const c = kod; kod = '';
        const r = await rpc('s_check', c ? { p_id: v, p_code: c } : { p_id: v });
        if (r.state === 'ready') { LS.set('lastid', v); return stepPw(v); }
        if (r.state === 'new') { LS.set('lastid', v); return r.code && !r.name ? stepCode(v) : stepNew(v, r.name, c, r.teacher); }
        if (r.state === 'bad_code') return stepCode(v, 'Kod noto‘g‘ri.');
        if (r.state === 'old_code') return stepCode(v, M.MSG.old_code);
        err.textContent = r.state === 'locked' ? 'ID ni tekshirib, qayta yozing. To‘g‘ri bo‘lsa, 15 daqiqadan keyin urinib ko‘ring.' : 'Bunday ID topilmadi. ID ni ustozdan tekshirib oling.'; M.snd('no'); M.vib(60);
      } catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Davom etish');
    } }, h('label', { class: 'field' }, h('span', null, 'ID raqamingiz'), id), err, go);
    /* more than five digits: a teacher with a phone number, most likely. Nothing is cut in silence */
    id.addEventListener('input', () => { const d = id.value.replace(/\D/g, '').slice(0, 15); if (id.value !== d) id.value = d; err.textContent = d.length > 5 ? 'Bu o‘quvchi ID raqami uchun. Ustoz bo‘lsangiz, pastdagi tugmani bosing.' : ''; });
    fill(box, form);
    if (auto && id.value.length === 5) setTimeout(() => (form.requestSubmit ? form.requestSubmit() : go.click()), 40); else setTimeout(() => id.focus(), 60);
  }
  /* the 6-digit code printed on the card: only then the name is shown and a password can be made */
  function stepCode(v, say) {
    const inp = h('input', { class: 'inp big num', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '7', id: 'kod', placeholder: '000 000', 'aria-label': 'Kirish kodi' });
    const err = h('div', { class: 'err', role: 'alert' }, say || null), go = h('button', { class: 'btn block big', type: 'submit', id: 'kodGo' }, 'Davom etish');
    fill(box, h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; const c = inp.value.replace(/\D/g, '');
      if (c.length !== 6) { err.textContent = 'Kod 6 ta raqamdan iborat.'; M.vib(40); return; }
      M.busy(go, true, '');
      try {
        const r = await rpc('s_check', { p_id: v, p_code: c });
        if (r.state === 'ready') return stepPw(v);
        if (r.state === 'new') return stepNew(v, r.name, c, r.teacher);
        err.textContent = r.state === 'bad_code' ? 'Kod noto‘g‘ri. Kartangizdagi 6 ta raqamni yozing.' : r.state === 'old_code' ? M.MSG.old_code : r.state === 'locked' ? M.MSG.locked : 'Bunday ID topilmadi. ID ni ustozdan tekshirib oling.'; M.snd('no'); M.vib(60);
      } catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Davom etish');
    } }, h('div', { class: 'row between', style: 'margin-bottom:12px' }, h('b', null, 'ID ', h('span', { class: 'num' }, v)), h('button', { type: 'button', class: 'link', onclick: () => stepId('') }, 'Boshqa ID')),
      h('label', { class: 'field' }, h('span', null, 'Kartangizdagi 6 xonali kirish kodi'), inp), err, go, h('p', { class: 'small muted', style: 'margin:14px 0 0' }, 'Kod faqat birinchi kirishda kerak. Kartangiz bo‘lmasa, ustozdan so‘rang.')));
    setTimeout(() => inp.focus(), 60);
  }
  function stepPw(v) {
    const pw = M.pwField({ inputmode: 'numeric', autocomplete: 'current-password', maxlength: '8', id: 'spw', placeholder: '••••', 'aria-label': 'Parol' });
    pw.inp.classList.add('big');
    const err = h('div', { class: 'err', role: 'alert' });
    const go = h('button', { class: 'btn block big', type: 'submit', id: 'spwGo' }, 'Kirish');
    fill(box, h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      M.busy(go, true, '');
      try {
        const r = await rpc('s_login', { p_id: v, p_password: pw.inp.value.trim() });
        if (r.ok) return signedIn(r);
        if (r.err === 'set_password') return r.code ? stepCode(v) : stepNew(v, r.name);
        err.textContent = r.err === 'bad_login' ? (M.many() && /^\d{6}$/.test(pw.inp.value.trim()) ? 'Parol noto‘g‘ri. Kartadagi 6 xonali kod parol emas: o‘zingiz yaratgan parolni yozing.' : 'Parol noto‘g‘ri.') : M.msgOf(r.err); M.snd('no'); M.vib(60);
      } catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Kirish');
    } }, h('div', { class: 'row between', style: 'margin-bottom:12px' }, h('b', null, 'ID ', h('span', { class: 'num' }, v)), h('button', { type: 'button', class: 'link', onclick: () => stepId('') }, 'Boshqa ID')),
      h('label', { class: 'field' }, h('span', null, 'Parolingiz'), pw.el), err, go,
      h('p', { class: 'small muted', style: 'margin:14px 0 0' }, M.many() ? 'Parolni unutdingizmi? Ustozga ayting: u yangi kirish kodi beradi.' : 'Parolni unutdingizmi? Ustozga ayting — u parolni o‘chiradi va siz yangisini yaratasiz.')));
    setTimeout(() => pw.inp.focus(), 60);
  }
  function stepNew(v, name, code, teacher) {
    const p1 = M.pwField({ inputmode: 'numeric', autocomplete: 'new-password', maxlength: '8', id: 'np1', placeholder: '4–8 raqam' });
    const p2 = M.pwField({ inputmode: 'numeric', autocomplete: 'new-password', maxlength: '8', id: 'np2', placeholder: 'yana bir marta' });
    const err = h('div', { class: 'err', role: 'alert' });
    const go = h('button', { class: 'btn block big', type: 'submit', id: 'npGo' }, 'Parolni saqlash va kirish');
    [p1.inp, p2.inp].forEach((i) => i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 8); }));
    fill(box, h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      const a = p1.inp.value, b = p2.inp.value;
      if (!/^\d{4,8}$/.test(a)) { err.textContent = M.MSG.pw_format; return; }
      if (a !== b) { err.textContent = M.MSG.pw_mismatch; return; }
      M.busy(go, true, '');
      try {
        const r = await rpc('s_set_password', Object.assign({ p_id: v, p_pw: a, p_pw2: b }, code ? { p_code: code } : {}));
        if (r.ok) return signedIn(r);
        if (r.err === 'already_set') return stepPw(v);
        if (r.err === 'old_code' || r.err === 'bad_code') return stepCode(v, M.msgOf(r.err));
        err.textContent = M.msgOf(r.err); M.snd('no'); M.vib(60);
      } catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Parolni saqlash va kirish');
    } }, h('h2', { style: 'margin-bottom:4px' }, 'Salom!'), h('p', { class: 'muted' }, name ? h('span', null, 'ID egasi: ', h('b', { style: 'color:var(--ink)' }, name), /\.$/.test(name) ? ' ' : '. ') : null, 'Bu birinchi kirishingiz — o‘zingiz uchun parol o‘ylab toping.'),
      h('label', { class: 'field' }, h('span', null, 'Yangi parol'), p1.el), h('label', { class: 'field' }, h('span', null, 'Parolni takrorlang'), p2.el),
      h('ul', { class: 'pwrules' }, h('li', null, '4 dan 8 tagacha raqam'), h('li', null, '1111, 1234, 2580 kabi oson parollar qabul qilinmaydi'), h('li', null, 'Parolni hech kimga aytmang')),
      M.many() ? h('p', { class: 'small muted' }, `Ismingiz, guruhingiz, javob va natijalaringiz saqlanadi. Ularni ustozingiz${teacher ? ' ' + teacher : ''} va platforma egasi ko‘ra oladi. Batafsil: `, h('a', { href: '#/maxfiylik' }, 'Maxfiylik')) : null,
      err, go, h('button', { type: 'button', class: 'link', style: 'margin-top:10px', onclick: () => stepId('') }, 'Boshqa ID bilan kirish')));
    setTimeout(() => p1.inp.focus(), 60);
  }
  function guest() {
    const nm = h('input', { class: 'inp', autocomplete: 'name', id: 'gName', placeholder: 'Familiya Ism' });
    const ph = h('input', { class: 'inp', inputmode: 'tel', autocomplete: 'tel', id: 'gPhone', placeholder: '+998 90 123 45 67', value: '+998 ' });
    const cd = h('input', { class: 'inp', id: 'gCode', autocapitalize: 'characters', placeholder: 'Ustoz bergan kod' });
    const err = h('div', { class: 'err', role: 'alert' });
    const go = h('button', { class: 'btn block big', type: 'submit', id: 'gGo' }, 'Mehmon sifatida kirish');
    fill(box, h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      if (nm.value.trim().length < 3) { err.textContent = 'Ism-familiyangizni yozing.'; return; }
      if (ph.value.replace(/\D/g, '').length < 9) { err.textContent = M.MSG.phone_format; return; }
      M.busy(go, true, '');
      try {
        const r = await rpc('s_guest', { p_name: nm.value, p_phone: ph.value, p_code: cd.value });
        if (r.ok) { M.forget(); LS.set('s', r.token); M.S.me = { role: 'student', id: r.id, name: r.name, group: '', kind: 'guest' }; LS.put('me', M.S.me); M.snd('done'); M.toast(`Mehmon ID: ${r.id} — 3 kun amal qiladi`, 'ok'); location.hash = '#/s'; return; }
        err.textContent = M.msgOf(r.err); M.snd('no'); M.vib(60);
      } catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Mehmon sifatida kirish');
    } }, h('p', { class: 'muted', style: 'margin-top:0' }, 'Mehmonlar 3 kun davomida hamma uchun ochilgan materiallarni ko‘radi. Bir telefon raqami — bitta mehmon.'),
      h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm), h('label', { class: 'field' }, h('span', null, 'Telefon raqami'), ph), h('label', { class: 'field' }, h('span', null, 'Mehmon kodi'), cd), err, go));
  }
  draw();
}

async function viewTeacherLogin() {
  if (M.tTok()) { location.hash = '#/t'; return; }
  try { S.info = await rpc('app_info'); } catch (e) {}
  const info = S.info || {};
  if (!info.setup && !/\?tel\b/.test(location.hash) && await M.knownDoor()) return;      // ?tel: somebody comes with a phone number, whoever used this device before
  const main = M.page({ title: 'Ustoz kabineti', back: '#/ustozlar', cls: 'narrow' });
  const err = h('div', { class: 'err', role: 'alert' });
  const done = (r) => M.teacherIn(r);
  if (info.setup) {
    const code = h('input', { class: 'inp', id: 'suCode', autocapitalize: 'characters', autocomplete: 'one-time-code', placeholder: 'Bir martalik kod' });
    const pw = M.pwField({ id: 'suPw', autocomplete: 'new-password', placeholder: 'kamida 6 belgi' });
    const nm = h('input', { class: 'inp', id: 'suName', placeholder: 'Masalan: Aziz Karimov' });
    const go = h('button', { class: 'btn block big', type: 'submit', id: 'suGo' }, 'Kabinetni ochish');
    main.append(h('div', { class: 'auth' }, h('div', { class: 'hello' }, M.mark(), h('h1', null, 'Kabinetni sozlash'), h('p', null, 'Bir martalik kod bilan o‘z parolingizni o‘rnating.')),
      h('form', { class: 'card', onsubmit: async (e) => {
        e.preventDefault(); err.textContent = ''; M.busy(go, true, '');
        try { const r = await rpc('teacher_setup', { p_code: code.value, p_login: null, p_password: pw.inp.value, p_name: nm.value }); if (r.ok) return done(r); err.textContent = M.msgOf(r.err); }
        catch (e2) { err.textContent = M.msgOf(e2); }
        M.busy(go, false, 'Kabinetni ochish');
      } }, h('label', { class: 'field' }, h('span', null, 'Bir martalik kod'), code), h('label', { class: 'field' }, h('span', null, 'Yangi parol'), pw.el),
        h('label', { class: 'field' }, h('span', null, 'Ismingiz (ixtiyoriy)'), nm), err, go)));
    return;
  }
  const pw = M.pwField({ id: 'tPw', autocomplete: 'current-password', placeholder: 'Parol' });
  const go = h('button', { class: 'btn block big', type: 'submit', id: 'tGo' }, 'Kirish');
  const tel = info.v >= 8 && /\?tel\b/.test(location.hash);      // the phone number first: the owner's field, and his name, only behind a small link (ten wrong tries there would lock him out)
  const form = h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; M.busy(go, true, '');
      try { const r = await rpc('teacher_signin', { p_password: pw.inp.value }); if (r.ok) return done(r); err.textContent = r.err === 'bad_login' ? 'Parol noto‘g‘ri.' + (M.many() ? ' Sizga kabinet havolasi yuborilgan bo‘lsa, o‘sha havoladan kiring.' : '') + (M.telDoor() ? ' O‘zingiz ro‘yxatdan o‘tgan bo‘lsangiz, «Telefon raqami bilan kirish»ni tanlang.' : '') : M.msgOf(r.err); M.snd('no'); }
      catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Kirish');
    } }, h('label', { class: 'field' }, h('span', null, 'Parol'), pw.el), err, go,
      h('p', { class: 'small muted', style: 'margin:14px 0 0' }, 'Bu qurilmada kabinet 90 kun ochiq turadi; har kirganingizda muddat yangilanadi.'));
  if (tel) {
    const head = () => h('div', { class: 'hello' }, M.mark(), h('h1', null, 'Ustoz kabineti'));
    fill(main, h('div', { class: 'auth' }, head(), M.phoneIn(), M.haveLink(), h('p', { class: 'center', style: 'margin:6px 0 0' }, h('button', { class: 'link', type: 'button', id: 'pwOpen', onclick: () => {
      fill(main, h('div', { class: 'auth' }, head(), form, h('p', { style: 'margin:14px 0 0' }, h('button', { class: 'btn ghost block', type: 'button', id: 'phBack', onclick: () => M.route(true) }, icon('phone', 's'), 'Telefon raqami bilan kirish')))); pw.inp.focus(); } }, 'Platforma egasi sifatida kirish')))); return;
  }
  main.append(h('div', { class: 'auth' }, h('div', { class: 'hello' }, M.mark(), h('h1', null, 'Ustoz kabineti'), h('p', null, info.teacher ? `Xush kelibsiz, ${info.teacher}.` : 'Parolingiz bilan kiring.')), form, M.haveLink(), M.phoneIn()));
  setTimeout(() => pw.inp.focus(), 60);
}

/* what leaves the phone with a student: said before, at sign-out and (`other`: whose it is) when a second login card is scanned */
M.goes = (id, other) => {
  const n = LS.json('xato:' + id, []).length, rev = LS.keys(`korib:${id}:`).length, list = `Xatolarim ro‘yxati (${n} ta savol)`; if (!n && !rev) return '';
  const what = !rev ? list : n ? `${list} va mock javoblari tahlili` : `${other ? 'mock' : 'Mock'} javoblari tahlili`;
  return other ? ` ${id} ID egasining ${what} bu telefondan o‘chadi, natijalari (ballar) saqlanib qoladi.` : ` ${what} bu telefondan o‘chadi, natijalaringiz ${rev ? '(ballar)' : 'esa'} saqlanib qoladi.`;
};
M.logoutStudent = async () => { const t = M.sTok(), id = (M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id; if (id) { LS.del('xato:' + id); LS.del('mockar:' + id); LS.del('race:' + id); } LS.keys('korib:').forEach((k) => LS.del(k)); LS.del('s'); LS.del('me'); M.S.me = null; M.forget(); try { await rpc('logout', { p_token: t }); } catch (e) {} location.hash = '#/'; };
M.logoutTeacher = async () => { const t = M.tTok(); LS.del('t'); M.S.tme = null; M.forget(); try { await rpc('logout', { p_token: t }); } catch (e) {} location.hash = '#/'; };
M.on(/^kirish$/, viewStudentLogin);
M.on(/^kirish\/([1-9]\d{4})$/, viewStudentLogin);   // from the QR code on a login card
M.on(/^k\/([1-9]\d{4})\/(\d{6})$/, viewStudentLogin);   // the same for a new student: number and start code
M.on(/^ustoz$/, viewTeacherLogin);
})();
