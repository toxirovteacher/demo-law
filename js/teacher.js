/* DEMO-LAW · teacher panel: overview, students, ranking, activity, guests, settings (the materials and maps are in library.js) */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const T = () => M.tTok();
const call = (fn, args = {}) => rpc(fn, Object.assign({ p_token: T() }, args));
const groupsOf = (list) => [...new Set(list.filter((s) => s.active !== false).map((s) => s.group))].sort((a, b) => a.localeCompare(b, 'uz'));
M.groupsOf = groupsOf;
const telLink = (ph) => (ph ? 'tel:+998' + ph : null);
const fmtPhone = (ph) => (ph ? `+998 ${ph.slice(0, 2)} ${ph.slice(2, 5)} ${ph.slice(5, 7)} ${ph.slice(7)}` : '');

/* ------------------------------------------------------------ overview */
async function viewOverview() {
  const main = M.page({ title: 'Ustoz kabineti', sub: (S.tme && S.tme.name) || '', tabs: 'teacher', cls: 'wide' });
  M.loading(main);
  if (M.invited()) {
    await M.planReady(); const o = await call('t_overview'), k = (n, s, href) => (n ? h('a', { class: 'k', href, style: 'text-decoration:none;color:var(--ink)' }, h('b', null, n), h('span', null, s)) : null);
    const ks = [k(o.students, 'o‘quvchi', '#/t/oquvchilar'), k(o.today, 'bugun kirdi', '#/t/faollik'), k(o.maps, 'berilgan topshiriq', '#/t/topshiriqlar'), k(o.attempts, 'natija (7 kun)', '#/t/faollik')].filter(Boolean);
    fill(main, M.telegramHint(), M.shutCard() || M.startCard(o), ks.length ? h('div', { class: 'kgrid4' }, ks) : null,
      o.groups.length ? h('div', { class: 'card' }, h('h3', null, 'Guruhlar'), h('div', { class: 'row' }, o.groups.map((g) => h('a', { class: 'chip', href: '#/t/reyting?g=' + encodeURIComponent(g.group) }, `${g.group || 'Guruhsiz'} · ${g.n}`)))) : null);
    return;
  }
  const [o, mats] = await Promise.all([call('t_overview'), call('t_materials')]);
  const drafts = mats.filter((m) => m.status === 'draft'), g = M.libGroups(mats), bak = h('div'); backupLine(bak);
  const k = (b, s, alert, href) => h(href ? 'a' : 'div', { class: 'k' + (alert ? ' alert' : ''), href, style: href ? 'text-decoration:none;color:var(--ink)' : null }, h('b', null, b), h('span', null, s));
  fill(main, M.telegramHint(),
    h('div', { class: 'kgrid4' }, k(o.students, 'o‘quvchi', false, '#/t/oquvchilar'), k(o.today, 'bugun kirdi', false, '#/t/faollik'), k(o.week, 'shu hafta faol', false, '#/t/faollik'), k(o.maps, 'berilgan topshiriq', false, '#/t/topshiriqlar')),
    h('div', { class: 'kgrid4' }, k(o.no_pw, 'parol yaratmagan', o.no_pw > 0, '#/t/oquvchilar'), k(o.guests, 'faol mehmon', false, '#/t/mehmonlar'), k(o.steps, 'bajarilgan qadam'), k(o.attempts, 'natija (7 kun)', false, '#/t/faollik')), bak,
    drafts.length ? h('div', { class: 'card', id: 'toCheck', style: 'border-left:5px solid var(--gold-b)' }, h('h3', null, `Tekshiruv kutmoqda: ${drafts.length} ta material`),
      h('p', { class: 'muted small' }, 'Qonun matnlari o‘zgarishsiz olingan. Tushuntirishlar, kartochka sarlavhalari va savollar sizning tasdig‘ingizdan keyin «tasdiqlangan» bo‘ladi. Har bir fakt va modda raqamini tekshiring.'),
      h('div', { class: 'row' }, [[g.mocks, 'mock'], [g.drills, 'mavzu mashqi']].map(([l, t]) => { const n = l.filter((m) => m.status === 'draft').length; return n ? h('a', { class: 'chip on', href: '#/t/topshiriqlar' }, `${n} ta ${t}`) : null; }),
        g.rest.filter((m) => m.status === 'draft').map((m) => h('a', { class: 'chip', href: '#/t/material/' + m.id }, m.title)))) : null,
    !o.students ? h('div', { class: 'card' }, h('h3', null, 'Boshlash uchun'), h('ol', { style: 'margin:0;padding-left:20px;line-height:1.9' },
      h('li', null, h('a', { href: '#/t/oquvchilar' }, 'O‘quvchilarni qo‘shing'), ' — ID ni ular parol yaratishda ishlatadi.'),
      h('li', null, h('a', { href: '#/t/topshiriqlar' }, 'Materiallarni ko‘rib chiqing va guruhga bering.')),
      h('li', null, h('a', { href: '#/t/sozlamalar' }, 'Sozlamalarda'), ' aloqa ma’lumotlari, rasm va mehmon kodini kiriting.'))) : null,
    o.groups.length ? h('div', { class: 'card' }, h('h3', null, 'Guruhlar'), h('div', { class: 'row' }, o.groups.map((g) => h('a', { class: 'chip', href: '#/t/reyting?g=' + encodeURIComponent(g.group) }, `${g.group || 'Guruhsiz'} · ${g.n}`)))) : null);
}

/* the owner: the last checked copy of the database is missing or older than a week. Asked beside the page, which does not wait for it */
async function backupLine(box) {
  if (!M.many() || M.demo || !(S.tme && S.tme.owner)) return;
  try { const at = (await call('o_teachers')).backup; if (at && Date.now() - new Date(at) <= 7 * 864e5) return;
    fill(box, h('p', { class: 'bak late', id: 'bakLine' }, icon('down', 's'), h('span', null, (at ? `Oxirgi zaxira nusxa: ${M.fmtDate(at)}.` : 'Zaxira nusxa hali olinmagan.') + ' zaxira.cmd ni ikki marta bosing.'))); } catch (e) { /* only a reminder */ }
}

/* ------------------------------------------------------------ students */
async function viewStudents() {
  const main = M.page({ title: 'O‘quvchilar', tabs: 'teacher', cls: 'wide' });
  M.loading(main);
  let list = await call('t_students'); S.students = list;
  let group = LS.get('tgrp') || '', sort = LS.get('tsort') || 'name', shownNow = [];
  const q = h('input', { class: 'inp', placeholder: 'Ism, ID yoki telefon bo‘yicha qidirish', id: 'stuSearch', oninput: () => draw() });
  const chips = h('div', { class: 'chips' }), sorts = h('div', { class: 'chips' }), box = h('div', { class: 'card', style: 'padding:6px 14px' }), trialBox = h('div');
  const SORTS = [['name', 'Ism'], ['xp', 'XP'], ['seen', 'Oxirgi kirish'], ['avg', 'O‘rtacha %'], ['pw', 'Parolsizlar']];
  function draw() {
    const groups = groupsOf(list); if (group && !groups.includes(group)) group = '';
    fill(chips, h('button', { class: 'chip' + (group ? '' : ' on'), onclick: () => { group = ''; LS.del('tgrp'); draw(); } }, `Hammasi (${list.length})`),
      groups.map((g) => h('button', { class: 'chip' + (g === group ? ' on' : ''), onclick: () => { group = g; LS.set('tgrp', g); draw(); } }, `${g || 'Guruhsiz'} (${list.filter((s) => s.group === g).length})`)));
    fill(sorts, h('span', { class: 'small muted', style: 'align-self:center' }, 'Saralash:'), SORTS.map(([k, l]) => h('button', { class: 'chip' + (sort === k ? ' on' : ''), onclick: () => { sort = k; LS.set('tsort', k); draw(); } }, l)));
    const t = q.value.trim().toLowerCase();
    let shown = list.filter((s) => (!group || s.group === group) && (!t || s.name.toLowerCase().includes(t) || s.id.includes(t) || (s.phone || '').includes(t.replace(/\D/g, '') || '~')));
    const cmp = { name: (a, b) => a.name.localeCompare(b.name, 'uz'), xp: (a, b) => b.xp - a.xp, seen: (a, b) => (b.seen || '').localeCompare(a.seen || ''), avg: (a, b) => (b.avg ?? -1) - (a.avg ?? -1), pw: (a, b) => (a.pw - b.pw) || a.name.localeCompare(b.name, 'uz') }[sort];
    shown = shown.slice().sort(cmp); shownNow = shown;
    fill(box, shown.length ? shown.map((s) => h('div', { class: 'srow', onclick: () => { location.hash = M.at('#/t/oquvchi/' + s.id); } },
      M.ava(s.avatar, s.xp, 's'),
      h('div', { style: 'min-width:0' }, h('div', { class: 'nm' }, s.name, s.active ? null : h('span', { class: 'badge bad', style: 'margin-left:6px' }, 'nofaol'), s.trial ? h('span', { class: 'badge', style: 'margin-left:6px' }, 'sinov') : null),
        h('div', { class: 'meta' }, h('span', { class: 'num' }, 'ID ' + s.id), h('span', null, s.group || 'Guruhsiz'), s.pw ? h('span', { style: 'color:var(--ok)' }, icon('key', 's'), 'parol bor') : h('span', { style: 'color:var(--warn)' }, icon('key', 's'), 'parol yo‘q'),
          h('span', null, icon('flame', 's'), s.streak), h('span', null, `${s.steps} qadam`), s.avg != null ? h('span', null, `${s.avg}%`) : null, h('span', null, M.ago(s.seen)))),
      h('div', { class: 'right row nw' }, h('div', null, h('b', null, s.xp + ' XP'), h('small', { class: 'muted' }, `${s.place}-o‘rin`)),
        s.phone ? h('a', { class: 'callbtn', href: telLink(s.phone), 'aria-label': 'Qo‘ng‘iroq', onclick: (e) => e.stopPropagation() }, icon('phone', 's')) : null)))
      : h('div', { class: 'empty' }, icon('users'), h('p', null, list.length ? 'Hech kim topilmadi.' : 'Hali o‘quvchi yo‘q. «O‘quvchi qo‘shish» tugmasini bosing.')));
  }
  fill(main, h('div', { class: 'row', style: 'margin-bottom:12px' }, h('button', { class: 'btn grow', id: 'addBtn', onclick: () => addStudents(async () => { list = S.students = await call('t_students'); draw(); drawTrial(); }) }, icon('plus', 's'), 'O‘quvchi qo‘shish'),
      h('button', { class: 'btn ghost', id: 'cardsBtn', onclick: () => { const l = shownNow.filter((s) => s.active); if (!l.length) return M.toast('Ro‘yxat bo‘sh', 'bad'); printCards(l); } }, icon('doc', 's'), 'Kirish kartalari')),
    trialBox, q, h('div', { style: 'height:10px' }), chips, sorts, box);
  const drawTrial = () => { const l = list.filter((s) => s.trial); fill(trialBox, l.length ? h('p', { style: 'margin:0 0 8px' }, h('button', { class: 'link', type: 'button', id: 'delTrial', onclick: async () => {
    if (!(await M.confirm(`${l.length} ta sinov o‘quvchisi (${l.map((s) => s.name).join(', ')}) natijalari bilan o‘chirilsinmi?`, 'O‘chirish', true))) return;
    try { for (const s of l) await call('t_student_delete', { p_id: s.id }); M.toast('O‘chirildi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } list = S.students = await call('t_students'); drawTrial(); draw(); } }, `Sinov o‘quvchilarini o‘chirish (${l.length})`)) : null); };
  draw(); drawTrial();
}
function parseRoster(text) {
  const rows = [], bad = [];
  text.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).forEach((l, i) => {
    l = l.replace(/^[•●▪◦·*–—-]+\s*/, '').replace(/^\d{1,3}(\s*[.)\]:]\s*|\s*[–—-]\s+|\s+[–—-]\s*|\s+)(?=\d{5}(?!\d)|[^\d\s])/, '');   // «1. Ism», «5 - Ism», «• Ism» from a list; a number of five digits is the owner's own ID
    let m = l.match(/^(\d{5})[\s,;.\t-]+(.+)$/), id = '', name = l, phone = '';
    if (m) { id = m[1]; name = m[2]; }
    const pm = name.match(/[\s,;]+(\+?\d[\d\s()-]{7,})$/); if (pm) { phone = pm[1]; name = name.slice(0, pm.index).trim().replace(/[\s,;]+(tel|telefon|тел|телефон)\.?\s*:?$/i, ''); }
    name = name.replace(/[,;]+$/, '').trim();
    if (id && id[0] === '0') bad.push(`${i + 1}-qator: ID 0 bilan boshlanmasin`);
    else if (name.length < 2 || name.length > 80) bad.push(`${i + 1}-qator: ism 2–80 belgi bo‘lsin`);
    else if (/:$/.test(name) || /(^|[\s-])(sinf|sinfi|guruh|guruhi|ro.?yxat|ro.?yxati|o.?quvchilar|o.?quvchilari|синф|синфи|гуруҳ|гуруҳи|рўйхат|рўйхати|ўқувчилар|ўқувчилари)([\s:.,]|$)/i.test(name)) bad.push(`${i + 1}-qatorda sinf yoki guruh yozilgan: «${name.slice(0, 40)}». Faqat ism qolsin; bu sarlavha bo‘lsa, qatorni o‘chiring`);
    else if (name.split(/\s*[,;]\s*/).filter((x) => /\S\s+\S/.test(x) && !/^\S+\s+(o.?g.?li|qizi|ўғли|қизи)$/i.test(x)).length > 1) bad.push(`${i + 1}-qatorda bir nechta ism bor. Har bir ism alohida qatorda bo‘lsin.`);
    else rows.push({ id, name, phone });
  });
  return { rows, bad };
}
/* with several classes (addition 007) every new student gets a start code; an invited teacher also confirms the signed consent slips */
function addStudents(after) {
  const groups = groupsOf(S.students || []).filter(Boolean), many = M.many(), inv = M.invited(), taken = new Set((S.students || []).map((s) => s.name.toLowerCase()));
  const ta = h('textarea', { class: 'inp', id: 'addNames', placeholder: inv ? 'Har bir qatorga bitta o‘quvchi:\nAliyev Sardor\nKarimova Aziza' : 'Har bir qatorga bitta o‘quvchi:\n10001 Aliyev Sardor\n10002 Karimova Aziza +998 90 123 45 67\nyoki faqat ism: Rahimov Jasur' });
  const gr = h('input', { class: 'inp', id: 'addGroup', list: 'grpList', placeholder: 'Masalan: Huquq-1', value: inv ? (groups.length === 1 ? groups[0] : groups.length ? '' : '1-guruh') : '' });
  const err = h('div', { class: 'err', role: 'alert' }), prev = h('div', { class: 'small muted' }), keep = S.addKeep, hush = () => { err.textContent = ''; }, slip = h('input', { type: 'checkbox', id: 'addSlip', onchange: hush }), trial = h('input', { type: 'checkbox', id: 'addTrial', onchange: () => { hush(); slipRow.classList.toggle('hidden', trial.checked); } });
  const slipRow = h('div', null, h('label', { class: 'switch' }, slip, h('span', null, 'Har bir o‘quvchining rozilik varaqasi imzolangan va menda saqlanadi')), h('button', { class: 'link', type: 'button', id: 'slipPrint', onclick: () => M.slipPrint() }, 'Rozilik varaqasini chop etish'));
  const wrong = (rows) => (inv && rows.some((r) => r.id) ? M.MSG.no_own_id : '');
  ta.addEventListener('input', hush); gr.addEventListener('input', hush);      // something was changed: the old reason goes (not in oninput below, which is also called when a refusal shortens the list)
  ta.oninput = () => { const { rows, bad } = parseRoster(ta.value), seen = new Set(), twice = []; for (const r of rows) { const k = r.name.toLowerCase(); if (seen.has(k) && !twice.includes(r.name)) twice.push(r.name); seen.add(k); } const here = rows.filter((r) => taken.has(r.name.toLowerCase())).map((r) => r.name);
    fill(prev, rows.length ? (inv ? `${rows.length} ta o‘quvchi.` : `${rows.length} ta o‘quvchi: ${rows.filter((r) => r.id).length} tasida o‘z ID, ${rows.filter((r) => !r.id).length} tasiga yangi ID beriladi.`) : '',
      rows.length ? h('div', { id: 'addPrev', class: 'addprev' }, rows.map((r, i) => `${i + 1}. ${r.name}`).join('\n')) : null,
      twice.length ? h('div', { style: 'color:var(--warn)' }, `Ikki marta yozilgan: ${twice.slice(0, 3).join(', ')}`) : null, here.length ? h('div', { style: 'color:var(--warn)' }, `Ro‘yxatda allaqachon bor: ${here.slice(0, 3).join(', ')}`) : null,
      bad.length || wrong(rows) ? h('div', { style: 'color:var(--red)' }, [wrong(rows), ...bad].filter(Boolean).slice(0, 3).join('; ')) : null); };
  const go = h('button', { class: 'btn grow', id: 'addGo' }, 'Qo‘shish'), made = [], by = M.tTok(); let shown = false, saving = false, gone = false;
  const finish = async () => { gone = true; if (saving || by !== M.tTok()) return; S.addKeep = ta.value.trim() ? { text: ta.value, group: gr.value } : null; if (shown || !made.length) return; shown = true; M.planFresh(true); await after(); showNew(made); };
  const m = M.modal({ title: 'O‘quvchi qo‘shish', onClose: finish, body: [h('label', { class: 'field' }, h('span', null, inv ? 'Ro‘yxat (har qatorda bitta ism)' : 'Ro‘yxat («ID Familiya Ism» yoki faqat ism)'), ta, inv ? h('div', { class: 'hint' }, 'To‘liq ism shart emas: “Aliyev S.” ham bo‘ladi.') : null, prev),
      h('label', { class: 'field' }, h('span', null, 'Guruh'), gr, h('datalist', { id: 'grpList' }, groups.map((g) => h('option', { value: g })))),
      groups.length ? h('div', { class: 'chips' }, groups.map((g) => h('button', { class: 'chip', type: 'button', onclick: () => { gr.value = g; hush(); } }, g))) : null, many ? slipRow : null,
      many ? h('label', { class: 'switch' }, trial, h('span', null, 'Sinov o‘quvchisi', h('span', { class: 'small muted', style: 'display:block' }, 'Haqiqiy odam emas, o‘zingiz sinab ko‘rish uchun. 5 tagacha.'))) : null,
      h('p', { class: 'small muted' }, many ? 'Har bir o‘quvchiga ID va bir martalik kirish kodi beriladi. Parolni o‘zi yaratadi, u sizga ko‘rinmaydi.' : 'O‘quvchilar birinchi kirishda o‘z parolini o‘zlari yaratadi. Sizga parol ko‘rinmaydi — unutsa, uni o‘chirib berasiz.')],
    foot: h('div', { class: 'grow' }, err, h('div', { class: 'row nw' }, h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Bekor qilish'), go)) });      // the reason stands above the buttons: the list above may be long
  if (keep) { ta.value = keep.text; gr.value = keep.group; ta.oninput(); }   // closed by mistake: the list is still here (until somebody else signs in)
  go.onclick = async () => {
    err.textContent = '';
    const { rows, bad } = parseRoster(ta.value), all = rows.length;
    if (bad.length || wrong(rows)) { err.textContent = wrong(rows) || bad[0]; return; }
    if (!rows.length) { err.textContent = 'Kamida bitta o‘quvchi yozing.'; return; }
    if (gr.value.trim().length > 40) { err.textContent = 'Guruh nomi 40 belgidan oshmasin.'; return; }
    if (inv && !slip.checked && !trial.checked) { err.textContent = 'Avval rozilik varaqalari imzolanganini belgilang.'; return; }
    M.busy(go, true, `0 / ${all}`); saving = true; let k = 0;
    try {
      while (rows.length) {
        const part = await call('t_students_add', { p_rows: rows.slice(0, 40).map((r) => Object.assign({ id: r.id, name: r.name, phone: r.phone, group: gr.value.trim() }, many ? { code: true, slip: slip.checked, trial: trial.checked } : {})) });
        made.push(...part); rows.splice(0, 40); k += part.length; go.replaceChildren(h('span', { class: 'spin' }), ` ${k} / ${all}`);
      }
      saving = false; ta.value = ''; if (gone) finish(); else m.close();   // closed while saving: the new codes are shown all the same
    } catch (e) {   /* what is stored leaves the list, so a second try adds nobody twice */
      const more = k ? ` ${k} tasi qo‘shildi, qolgan ${rows.length} tasi ro‘yxatda turibdi.` : ''; fill(err, M.planWhy(e, more) || M.msgOf(e) + more);
      if (k) { ta.value = rows.map((r) => [r.id, r.name, r.phone].filter(Boolean).join(' ')).join('\n'); ta.oninput(); } M.busy(go, false, 'Qo‘shish'); saving = false;
      if (gone && by === M.tTok()) { M.toast(err.textContent, 'bad'); finish(); }
    }
  };
}
/* a student's own link with number and start code, ready to send */
const sendCode = async (s) => { const x = { title: 'DEMO-LAW', text: `${s.name}, DEMO-LAW’ga birinchi kirish. ID: ${s.id}, kod: ${M.fmtCode(s.code)}`, url: `${M.siteBase()}#/k/${s.id}/${s.code}` };
  if (!navigator.share) return void await M.share(x);      // only copied
  try { await navigator.share(x); return true; } catch (e) { if (e.name !== 'AbortError') await M.copy(x.text + '\n' + x.url); } };
/* what really went out keeps a check mark and «Yuborildi»; a closed share window leaves none */
const sendBtn = (s, attrs, label) => { const b = h('button', Object.assign({ type: 'button', onclick: async () => { if (!(await sendCode(s))) return; b.setAttribute('aria-label', `Yuborildi: ${s.name}`); fill(b, icon('check', 's'), h('span', label ? null : { class: 'tiny', style: 'font-weight:650' }, 'Yuborildi')); if (!label) b.style.color = 'var(--ok)'; } }, attrs), icon('send', 's'), label); return b; };
function showNew(list) {
  const code = list.some((s) => s.code);
  const m = M.modal({ title: 'Yangi o‘quvchilar', body: [h('p', { class: 'muted' }, code ? 'Har biriga kartasini yoki havolasini bering. Kod faqat birinchi kirishda kerak.' : 'Har biriga ID ni bering. Birinchi kirishda ular o‘z parolini yaratadi.'),
    h('div', { class: 'card flat scroll-x' }, h('table', { class: 'tbl', id: 'newTbl' }, h('thead', null, h('tr', null, h('th', null, 'O‘quvchi'), h('th', { class: 'num' }, code ? 'ID va kod' : 'ID'), code ? h('th', null) : null)),
      h('tbody', null, list.map((s) => h('tr', null, h('td', null, s.name, h('div', { class: 'tiny muted' }, s.group || '')), h('td', { class: 'num' }, h('b', null, s.id), code ? h('div', { style: 'white-space:nowrap' }, M.fmtCode(s.code)) : null), code ? h('td', null, sendBtn(s, { class: 'iconbtn', style: 'width:auto;min-width:44px;height:auto;min-height:44px', 'aria-label': `Yuborish: ${s.name}` })) : null)))))],
    foot: [h('button', { class: 'btn ghost grow', onclick: () => m.close() }, 'Yopish'), h('button', { class: 'btn gold grow', onclick: () => printCards(list) }, icon('doc', 's'), 'Kartalarni chop etish')] });
}
const printCards = (list) => M.printCards(list.map((s) => ({ id: s.id, name: s.name, group: s.group || '', code: (!s.pw && s.code) || '' })));
async function resetPassword(me) {
  if (!M.many()) {
    if (!(await M.confirm(`${me.name} ning paroli o‘chirilsinmi? U keyingi kirishda yangi parol yaratadi.`, 'Parolni o‘chirish', true))) return;
    try { await call('t_student_reset_password', { p_id: me.id }); M.toast('Parol o‘chirildi', 'ok'); M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); } return;
  }
  if (!(await M.confirm(`${me.name} uchun yangi kirish kodi yaratiladi. ${me.pw ? 'Eski parol o‘chadi, ochiq kirishlar yopiladi.' : 'Eski kod o‘chadi.'}`, 'Yangi kod yaratish', true))) return;
  try {
    const s = { id: me.id, name: me.name, group: me.group, pw: false, code: (await call('t_student_reset_password', { p_id: me.id, p_code: true })).code };
    M.modal({ title: 'Yangi kirish kodi', onClose: () => M.route(true), body: [h('p', { style: 'margin-top:0' }, h('b', null, s.name), `, ID ${s.id}`), h('p', { class: 'linkbox num', id: 'newCode', style: 'font-size:28px;text-align:center' }, M.fmtCode(s.code)), h('p', { class: 'small muted' }, 'Eski kartadagi kod endi ishlamaydi. Yangi kod 30 kun amal qiladi.')],
      foot: [h('button', { class: 'btn ghost grow', id: 'newCard', onclick: () => printCards([s]) }, icon('doc', 's'), 'Yangi kartani chop etish'), sendBtn(s, { class: 'btn grow' }, 'Yuborish')] });
  } catch (e) { M.toast(M.msgOf(e), 'bad'); }
}

/* a student's maps: many mocks fold into one line with the scores, the topic drills into another */
function stMaps(maps) {
  const fold = (sum, body) => h('details', { style: 'margin-bottom:10px' }, h('summary', { style: 'cursor:pointer;font-weight:650' }, sum), body);
  const isMock = (m) => m.total === 1 && /mock/i.test(m.title), isDrill = (m) => /^\d\.\d\b/.test(m.title), mk = maps.filter(isMock), dr = maps.filter(isDrill), mocks = mk.length > 3 ? mk : [], drills = dr.length > 3 ? dr : [];
  const done = (l) => l.filter((m) => m.done >= m.total).length, line = (m) => h('div', null, h('i', { class: m.done >= m.total ? 'd' : m.steps.some((s) => s.opened) ? 'o' : '' }), m.title, m.total > 1 ? h('span', { class: 'badge' }, `${m.done}/${m.total}`) : m.steps[0].info ? h('span', { class: 'badge' }, m.steps[0].info) : null,
    h('small', null, m.steps[0].done ? 'bajardi ' + M.ago(m.steps[0].done) : m.steps[0].opened ? 'ochdi ' + M.ago(m.steps[0].opened) : '—'));
  return [mocks.length ? fold(`Mock imtihonlar — ${done(mocks)}/${mocks.length}`, h('div', { class: 'stepl', style: 'margin:10px 0 4px 6px' }, mocks.map(line))) : null,
    drills.length ? fold(`Mavzu mashqlari — ${done(drills)}/${drills.length}`, h('div', { class: 'stepl', style: 'margin:10px 0 4px 6px' }, drills.map(line))) : null,
    maps.filter((m) => !mocks.includes(m) && !drills.includes(m)).map((m) => fold(`${m.title} — ${m.done}/${m.total}`,
      h('div', { class: 'stepl', style: 'margin:10px 0 4px 6px' }, m.steps.map((s, i) => h('div', null, h('i', { class: s.done ? 'd' : s.opened ? 'o' : '' }), `${i + 1}. ${s.t}`, s.info ? h('span', { class: 'badge' }, s.info) : null,
        h('small', null, s.done ? 'bajardi ' + M.ago(s.done) : s.opened ? 'ochdi ' + M.ago(s.opened) : '—'))))))];
}
async function viewStudent(id) {
  const main = M.page({ title: 'O‘quvchi', back: '#/t/oquvchilar', tabs: 'teacher' });
  M.loading(main);
  const inv = M.invited(), [d, mats] = await Promise.all([call('t_student', { p_id: id }), inv && !M.demo ? M.planReady().then(() => (M.readOnly() ? [] : call('t_materials'))).catch(() => []) : null]); const me = d.me, lv = M.level(me.xp);
  const opens = (a) => !M.demo && a.mtitle && (!inv || mats.some((x) => x.id === a.material));      // may this teacher look at the questions?
  const nm = h('input', { class: 'inp', value: me.name }), gr = h('input', { class: 'inp', value: me.group }), ph = h('input', { class: 'inp', inputmode: 'tel', value: me.phone ? fmtPhone(me.phone) : '', placeholder: '+998 90 123 45 67' });
  const act = h('input', { type: 'checkbox', checked: me.active }); const err = h('div', { class: 'err' });
  const attempts = d.attempts.map((a) => {
    const l = a.answers || [], det = h('div', { class: 'ansline hidden', style: 'flex:1 0 100%;margin:0 0 4px' }, l.some((x) => !x[2]) ? h('small', { class: 'small muted', style: 'flex:1 0 100%' }, 'Xatolarda: chapda o‘quvchi javobi, o‘ngda to‘g‘ri javob.') : null,
      l.map((x) => (x[2] ? h('span', null, `${x[0]}✓`) : h('span', { class: 'no', style: 'font-size:14px;overflow-wrap:anywhere' }, `${x[0]}✗ ${x[1] || '—'} → `, h('b', { style: 'color:var(--ok)' }, x[3])))),
      l.length && opens(a) ? h('a', { href: '#/t/material/' + a.material, style: 'flex:1 0 100%;min-height:44px;display:flex;align-items:center;font-weight:650', onclick: (e) => e.stopPropagation() }, 'Savollarni ko‘rish') : null);
    return h('div', { class: 'li', style: 'cursor:pointer;flex-wrap:wrap', onclick: () => det.classList.toggle('hidden') },
      h('span', { class: 'badge ' + (a.score / a.total >= .8 ? 'done' : a.score / a.total >= .5 ? 'go' : 'bad') }, Math.round(a.score / a.total * 100) + '%'),
      h('div', { class: 't' }, h('b', null, a.title || a.mtitle || a.kind), h('small', null, `${a.kind === 'mock' ? 'Mock · ' : a.kind === 'cards' ? 'Kartochkalar · ' : ''}${M.ago(a.at)}${a.secs ? ' · ' + M.mmss(a.secs) : ''}`)),
      h('span', { class: 'sc' }, `${a.score}/${a.total}`), det);
  });
  fill(main,
    h('div', { class: 'card' }, h('div', { class: 'row nw', style: 'gap:14px' }, M.ava(me.avatar, me.xp), h('div', { class: 'grow' }, h('h2', { style: 'margin:0' }, me.name),
        h('div', { class: 'muted small' }, `${me.group || 'Guruhsiz'} · ID ${me.id} · ${lv.name}`)), me.phone ? h('a', { class: 'callbtn', href: telLink(me.phone), 'aria-label': 'Qo‘ng‘iroq' }, icon('phone', 's')) : null),
      h('div', { class: 'kpis', style: 'margin-top:14px' }, [[me.xp, 'XP'], [me.streak.cur, 'seriya'], [me.streak.total, 'jami kun'], [d.maps.reduce((s, m) => s + m.done, 0), 'qadam']].map(([b, s]) => h('div', null, h('b', null, b), h('span', null, s)))),
      h('p', { class: 'small muted', style: 'margin:12px 0 0' }, `Oxirgi kirish: ${M.ago(me.seen)} · Qo‘shilgan: ${M.fmtDate(me.created)}`)),
    h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, 'Parol'), me.pw ? h('span', { class: 'badge done' }, 'yaratilgan') : h('span', { class: 'badge warn' }, 'hali yaratilmagan')),
      h('p', { class: 'small muted' }, me.pw ? (M.many() ? 'O‘quvchi parolni unutsa, unga yangi kirish kodi bering.' : 'O‘quvchi parolni unutsa, uni o‘chiring — keyingi kirishda yangisini yaratadi. Barcha qurilmalardagi kirish yopiladi.') : me.code ? 'O‘quvchi ID va shu kod bilan birinchi marta kirib, o‘z parolini yaratadi.' : 'O‘quvchi ID bilan birinchi kirganda parol yaratadi.'),
      !me.pw && me.code ? h('p', { id: 'stCode', class: 'row nw', style: 'gap:12px;margin:0 0 12px' }, h('span', null, new Date(me.code_until) < new Date() ? 'Kod muddati o‘tgan: ' : 'Birinchi kirish kodi: ', h('b', { class: 'num', style: 'white-space:nowrap' }, M.fmtCode(me.code))), sendBtn(me, { class: 'btn sm ghost' }, 'Yuborish')) : null,
      h('div', { class: 'row' }, h('button', { class: 'btn soft', onclick: () => printCards([me]) }, icon('doc', 's'), 'Kirish kartasini chop etish'),
      me.pw || (M.many() && me.active) ? h('button', { class: 'btn soft', id: 'pwReset', onclick: () => resetPassword(me) }, icon('key', 's'), me.pw ? 'Parolni qayta tiklash' : 'Yangi kod') : null)),
    h('div', { class: 'card', id: 'stMaps' }, h('h3', null, 'Topshiriqlar'), d.maps.length ? stMaps(d.maps) : h('p', { class: 'muted small' }, 'Bu o‘quvchiga hali topshiriq berilmagan.')),
    h('div', { class: 'card lastres' }, h('h3', null, 'Natijalar'), h('p', { class: 'tiny muted', style: 'margin-top:-6px' }, 'Bosing — har bir javob ko‘rinadi.'), attempts.length ? attempts : h('p', { class: 'muted small' }, 'Hali natija yo‘q.')),
    h('div', { class: 'card' }, h('h3', null, 'Kirishlar (12 hafta)'), d.visits.length ? h('div', { class: 'lastres' }, d.visits.slice(0, 10).map((v) => h('div', { class: 'li' }, icon('calendar', 's'), h('div', { class: 't' }, h('b', null, M.fmtDate(v.day)), h('small', null, `${M.fmtTime(v.first)} – ${M.fmtTime(v.last)} · ${v.n} marta`)))))
      : h('p', { class: 'muted small' }, 'Hali kirmagan.')),
    d.paper.length ? h('div', { class: 'card' }, h('h3', null, 'Qog‘oz testlar'), d.paper.map((p) => h('div', { class: 'row between', style: 'padding:6px 0' }, h('span', null, `${p.title} · ${M.fmtDate(p.date)}`), h('b', null, `${p.total}/45`)))) : null,
    h('div', { class: 'card' }, h('h3', null, 'Ma’lumotlar'), h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm), h('label', { class: 'field' }, h('span', null, 'Guruh'), gr),
      h('label', { class: 'field' }, h('span', null, 'Telefon'), ph), h('label', { class: 'switch' }, act, h('span', null, 'Faol (o‘chirilsa, kira olmaydi)')), err,
      h('button', { class: 'btn block', onclick: async () => {
        err.textContent = '';
        try { await call('t_student_update', { p_id: me.id, p_name: nm.value, p_group: gr.value, p_active: act.checked }); await call('t_student_phone', { p_id: me.id, p_phone: ph.value }); S.students = null; M.toast('Saqlandi', 'ok'); M.planFresh(true); M.route(true); }
        catch (e) { fill(err, M.planWhy(e) || M.msgOf(e)); } } }, 'Saqlash')),
    h('button', { class: 'btn danger soft block', onclick: async () => {
      if (!(await M.confirm(`${me.name} o‘chirilsinmi? Uning barcha natijalari, XP va qadamlari ham o‘chadi.`, 'O‘chirish', true))) return;
      try { await call('t_student_delete', { p_id: me.id }); M.planFresh(true); M.toast('O‘chirildi', 'ok'); location.hash = '#/t/oquvchilar'; } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, icon('trash', 's'), 'O‘quvchini o‘chirish'));
}

/* ------------------------------------------------------------ ranking, activity, guests */
async function viewRanking() {
  const main = M.page({ title: 'Reyting', tabs: 'teacher' });
  M.loading(main);
  const students = await call('t_students'); S.students = students;
  const groups = groupsOf(students);
  const want = decodeURIComponent((location.hash.split('?g=')[1] || ''));
  let g = groups.includes(want) ? want : (LS.get('rgrp') != null && groups.includes(LS.get('rgrp')) ? LS.get('rgrp') : (groups.find((x) => x) ?? groups[0]));
  const box = h('div');
  const chips = h('div', { class: 'chips' });
  const draw = async () => {
    fill(chips, groups.map((x) => h('button', { class: 'chip' + (x === g ? ' on' : ''), onclick: () => { g = x; LS.set('rgrp', x); draw(); } }, x || 'Guruhsiz')));
    if (g == null) { fill(box, h('div', { class: 'card empty' }, icon('trophy'), h('p', null, 'Hali o‘quvchi yo‘q.'))); return; }
    const rows = await call('t_ranking', { p_group: g });
    const pod = (x, cls) => x ? h('div', { class: 'p ' + cls }, M.ava(x.avatar, x.xp, x.rank === 1 ? 'l' : ''), h('div', { class: 'nm' }, x.name), h('div', { class: 'xp' }, x.xp + ' XP'), h('div', { class: 'st' }, x.rank)) : h('div');
    fill(box, rows.some((x) => x.xp > 0) ? h('div', { class: 'podium' }, pod(rows[1], 'p2'), pod(rows[0], 'p1'), pod(rows[2], 'p3')) : null,
      h('div', { class: 'rlist' }, rows.map((x) => h('a', { class: 'rrow', href: '#/t/oquvchi/' + x.id, style: 'text-decoration:none;color:var(--ink)' }, h('span', { class: 'pl' }, x.rank), M.ava(x.avatar, x.xp, 's'), h('span', { class: 'nm' }, x.name), h('span', { class: 'xp' }, x.xp + ' XP')))));
  };
  fill(main, chips, box); draw();
}
async function viewActivity() {
  const main = M.page({ title: 'Faollik', tabs: 'teacher', cls: 'wide' });
  M.loading(main);
  const a = await call('t_activity');
  const max = Math.max(1, ...a.days.map((d) => d.n));
  const ICONS = { step: 'check', exercise: 'pen', cards: 'cards', mock: 'clock' };
  /* a line leads to the student; a guest has no page, and somebody deleted neither */
  const line = (f) => { const st = /^[1-9]\d{4}$/.test(f.id || ''); return h(st ? 'a' : 'div', { class: 'li', href: st ? '#/t/oquvchi/' + f.id : null, style: st ? 'text-decoration:none;color:var(--ink)' : null }, icon(ICONS[f.type] || 'activity', 's'),
    h('div', { class: 'grow' }, h('b', null, f.name), ' ', f.type === 'step' ? 'qadamni bajardi: ' : f.type === 'mock' ? 'mock topshirdi: ' : f.type === 'cards' ? 'kartochkalar: ' : 'mashq: ', f.title || '',
      f.total ? h('span', { class: 'badge ' + (f.score / f.total >= .8 ? 'done' : f.score / f.total >= .5 ? 'go' : 'bad'), style: 'margin-left:6px' }, `${f.score}/${f.total}`) : null,
      h('div', null, h('small', null, [f.group, M.ago(f.at)].filter(Boolean).join(' · ')))), st ? icon('next', 's') : null); };
  const feed = a.feed.slice(0, 50), more = feed.length > 10 ? feed.splice(8) : [];
  fill(main,
    h('div', { class: 'card feed' }, h('h3', null, 'Jonli lenta'), feed.length ? feed.map(line) : h('p', { class: 'muted small' }, 'Hali faollik yo‘q.'),
      more.length ? h('details', null, h('summary', { style: 'cursor:pointer;font-weight:650;color:var(--brand);padding:12px 0' }, `Yana ${more.length} ta`), more.map(line)) : null),
    h('div', { class: 'card' }, h('h3', null, 'So‘nggi 14 kun: kirgan o‘quvchilar'), h('div', { class: 'bars' }, a.days.map((d, i) => h('div', null, h('b', null, d.n || ''), h('i', { class: i === a.days.length - 1 ? 't' : '', style: `height:${d.n / max * 100}%` }),
      h('small', null, String(d.day).slice(8, 10)))))),
    h('div', { class: 'kgrid4', style: 'grid-template-columns:1fr' },
      h('div', { class: 'card', style: 'margin:0' }, h('h3', null, `Bugun kirganlar (${a.today.length})`), a.today.length ? h('div', { class: 'lastres' }, a.today.map((v) => h('a', { class: 'li', href: v.kind === 'guest' ? '#/t/mehmonlar' : '#/t/oquvchi/' + v.id, style: 'text-decoration:none;color:var(--ink)' },
        icon(v.kind === 'guest' ? 'guest' : 'user', 's'), h('div', { class: 't' }, h('b', null, v.name), h('small', null, `${v.group || (v.kind === 'guest' ? 'mehmon' : 'guruhsiz')} · ${M.fmtTime(v.first)} – ${M.fmtTime(v.last)} · ${v.n} marta`)))))
        : h('p', { class: 'muted small' }, 'Bugun hali hech kim kirmagan.'))),
    h('div', { class: 'card' }, h('h3', null, `7 kundan beri kirmaganlar (${a.away.length})`), a.away.length ? h('div', { class: 'lastres' }, a.away.map((v) => h('div', { class: 'li' }, icon('user', 's'),
      h('a', { class: 't', href: '#/t/oquvchi/' + v.id, style: 'text-decoration:none;color:var(--ink)' }, h('b', null, v.name), h('small', null, `${v.group || 'guruhsiz'} · ${M.ago(v.seen)}`)),
      v.phone ? h('a', { class: 'callbtn', href: telLink(v.phone), 'aria-label': 'Qo‘ng‘iroq' }, icon('phone', 's')) : null))) : h('p', { class: 'muted small' }, 'Hamma faol — zo‘r!')));
}
async function viewGuests() {
  if (M.invited()) { location.hash = '#/t'; return; }   // guests come through the front page: they belong to the owner
  const main = M.page({ title: 'Mehmonlar', tabs: 'teacher' });
  M.loading(main);
  const [list, st] = await Promise.all([call('t_guests'), call('t_settings')]);
  const now = Date.now(), expired = list.filter((g) => new Date(g.until) < now).length;
  fill(main,
    h('div', { class: 'card' }, h('h3', null, 'Mehmon kodi'), st.guest_code ? h('div', { class: 'row between' }, h('b', { class: 'num', style: 'font-size:24px;letter-spacing:.06em' }, st.guest_code), h('a', { class: 'btn sm ghost', href: '#/t/sozlamalar' }, 'O‘zgartirish'))
      : h('p', { class: 'muted small' }, 'Kod o‘rnatilmagan — mehmon sifatida kirish yopiq. ', h('a', { href: '#/t/sozlamalar' }, 'Sozlamalarda kod kiriting.')),
      h('p', { class: 'small muted', style: 'margin:10px 0 0' }, 'Mehmon ism, telefon va kodni yozadi, 3 kunlik G-ID oladi. U faqat «Hamma (mehmonlar ham)» tanlab berilgan topshiriqlarni ko‘radi.')),
    list.length ? h('div', { class: 'card lastres' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, `Mehmonlar (${list.length})`),
        expired ? h('button', { class: 'btn sm danger soft', onclick: async () => { if (!(await M.confirm(`Muddati tugagan ${expired} ta mehmon o‘chirilsinmi?`, 'O‘chirish', true))) return; const r = await call('t_guests_purge'); M.toast(`${r.deleted} ta o‘chirildi`, 'ok'); M.route(true); } }, icon('trash', 's'), `Muddati tugaganlar (${expired})`) : null),
      list.map((g) => { const live = new Date(g.until) > now; return h('div', { class: 'li' }, icon('guest', 's'),
        h('div', { class: 't' }, h('b', null, g.name, ' ', h('span', { class: 'badge ' + (live ? 'new' : '') }, g.id)), h('small', null, `${fmtPhone(g.phone)} · ${M.ago(g.created)} · ${live ? 'tugashi: ' + M.fmtDate(g.until) : 'muddati tugagan'} · ${g.steps} qadam, ${g.tries} natija`)),
        g.phone ? h('a', { class: 'callbtn', href: telLink(g.phone), 'aria-label': 'Qo‘ng‘iroq' }, icon('phone', 's')) : null); }))
      : h('div', { class: 'card empty' }, icon('guest'), h('p', null, 'Hali mehmon yo‘q.')));
}

/* ------------------------------------------------------------ settings */
function resizePhoto(file) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); let q = .84, d = c.toDataURL('image/jpeg', q); while (d.length > 650000 && q > .4) { q -= .08; d = c.toDataURL('image/jpeg', q); } URL.revokeObjectURL(img.src); res(d);
    }; img.onerror = () => rej(new Error('Rasmni ochib bo‘lmadi')); img.src = URL.createObjectURL(file);
  });
}
async function viewSettings() {
  const main = M.page({ title: 'Sozlamalar', tabs: 'teacher' });
  M.loading(main);
  const st = await call('t_settings');
  const f = (v, attrs) => h('input', Object.assign({ class: 'inp', value: v || '' }, attrs || {}));
  const mine = st.owner === false;   // an invited teacher: nothing of the platform itself
  const brand = f(st.brand), name = f(st.teacher, { id: 'setName', maxlength: '60' }), phone = f(st.phone, { id: 'setPhone', inputmode: 'tel', placeholder: '+998 90 123 45 67' }), tg = f(st.tg, { id: 'setTg', placeholder: 'kanal_yoki_username' }), addr = f(st.addr, { placeholder: 'Shahar, ko‘cha, mo‘ljal' });
  const about = h('textarea', { class: 'inp', placeholder: 'Bosh sahifadagi bog‘lanish bo‘limi uchun 1–2 gap', style: 'min-height:90px' }, st.about || '');
  const code = f(st.guest_code, { id: 'setGuest', placeholder: 'masalan HUQUQ-25', autocapitalize: 'characters' });
  const rank = h('input', { type: 'checkbox', checked: st.show_rank });
  const e1 = h('div', { class: 'err' }), e2 = h('div', { class: 'err' });
  const gen = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(6)); code.value = 'HUQ-' + [...b].map((x) => A[x % A.length]).join(''); };
  const old = M.pwField({ autocomplete: 'current-password' }), nw = M.pwField({ autocomplete: 'new-password' });
  const photoBox = h('div', { class: 'row' });
  const drawPhoto = (has) => fill(photoBox, has ? h('span', { class: 'badge done' }, 'Rasm qo‘yilgan') : h('span', { class: 'badge' }, 'Rasm yo‘q — bosh sahifada belgi ko‘rinadi'),
    h('label', { class: 'btn sm ghost', style: 'cursor:pointer' }, icon('upload', 's'), has ? 'Almashtirish' : 'Rasm yuklash', h('input', { type: 'file', accept: 'image/*', class: 'hidden', onchange: async (e) => {
      const file = e.target.files[0]; if (!file) return;
      try { const d = await resizePhoto(file); await call('t_photo_save', { p_data: d }); S.info = null; M.toast('Rasm saqlandi', 'ok'); drawPhoto(true); } catch (er) { M.toast(M.msgOf(er), 'bad'); } } })),
    has ? h('button', { class: 'btn sm danger soft', onclick: async () => { if (!(await M.confirm('Rasm o‘chirilsinmi?', 'O‘chirish', true))) return; await call('t_photo_save', { p_data: null }); S.info = null; drawPhoto(false); } }, 'O‘chirish') : null);
  drawPhoto(st.photo);
  fill(main, M.ownerCards(st),
    mine ? h('div', { class: 'card' }, h('h2', null, 'Men haqimda'), h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), name, h('div', { class: 'hint' }, 'Kirish kartalari va sertifikatlarda shu ism yoziladi.')), h('label', { class: 'field' }, h('span', null, 'Telegram'), tg, h('div', { class: 'hint' }, 'O‘quvchilaringiz profilida ko‘rinadi.')), h('label', { class: 'field' }, h('span', null, 'Telefon'), phone)) :
    h('div', { class: 'card' }, h('h2', null, 'Bosh sahifa'), h('label', { class: 'field' }, h('span', null, 'Markaz nomi'), brand), h('label', { class: 'field' }, h('span', null, 'Ustoz ismi'), name),
      h('label', { class: 'field' }, h('span', null, 'Qisqacha (bog‘lanish bo‘limida)'), about), h('div', { class: 'field' }, h('span', null, 'Ustoz rasmi'), photoBox,
        h('div', { class: 'hint' }, 'Rasm faqat bosh sahifada ko‘rinadi. Yonida hech narsa chiqmaydi.'))),
    mine ? null : h('div', { class: 'card' }, h('h2', null, 'Aloqa'), h('label', { class: 'field' }, h('span', null, 'Telefon'), phone), h('label', { class: 'field' }, h('span', null, 'Telegram'), tg, h('div', { class: 'hint' }, '«Darsga yozilish» tugmasi shu manzilga olib boradi.')),
      h('label', { class: 'field' }, h('span', null, 'Manzil'), addr)),
    h('div', { class: 'card' }, h('h2', null, mine ? 'Reyting' : 'Mehmonlar va reyting'), mine ? null : h('label', { class: 'field' }, h('span', null, 'Mehmon kodi'), h('div', { class: 'row nw' }, code, h('button', { class: 'btn ghost sm', type: 'button', onclick: gen }, 'Yangi kod')),
        h('div', { class: 'hint' }, 'Bo‘sh qoldirilsa, mehmon sifatida kirish yopiladi. Kodni faqat siz yozasiz — u hech qayerda ko‘rinmaydi.')),
      h('label', { class: 'switch' }, rank, h('span', null, 'Qog‘oz test natijasida o‘quvchiga o‘rnini ko‘rsatish'))),
    e1, h('button', { class: 'btn block big', id: 'setSave', onclick: async (ev) => {
      const b = ev.currentTarget; e1.textContent = ''; M.busy(b, true, '');
      try { await call('t_settings_save', { p_set: mine ? { teacher: name.value, phone: phone.value, tg: tg.value, show_rank: rank.checked } : { brand: brand.value, teacher: name.value, about: about.value, phone: phone.value, tg: tg.value, addr: addr.value, guest_code: code.value, show_rank: rank.checked } });
        S.info = null; S.tme = null; M.toast('Saqlandi', 'ok'); M.route(true); }
      catch (e) { e1.textContent = M.msgOf(e); M.busy(b, false, 'Saqlash'); } } }, 'Saqlash'),
    h('div', { class: 'card', style: 'margin-top:14px' }, h('h2', null, 'Parolni almashtirish'), h('label', { class: 'field' }, h('span', null, 'Hozirgi parol'), old.el), h('label', { class: 'field' }, h('span', null, 'Yangi parol (kamida 6 belgi)'), nw.el), e2,
      h('button', { class: 'btn ghost block', onclick: async () => {
        e2.textContent = '';
        try { const r = await call('t_password', { p_old: old.inp.value, p_new: nw.inp.value });
          if (!r.ok) { e2.textContent = r.err === 'bad_login' ? 'Hozirgi parol noto‘g‘ri.' : M.msgOf(r.err); return; }
          old.inp.value = nw.inp.value = ''; M.toast('Parol almashtirildi. Boshqa qurilmalardagi kirishlar yopildi.', 'ok'); }
        catch (e) { e2.textContent = M.msgOf(e); } } }, 'Parolni almashtirish')),
    h('button', { class: 'btn danger soft block', onclick: M.logoutTeacher }, icon('out', 's'), 'Kabinetdan chiqish'));
}

M.on(/^t$/, viewOverview, 'teacher');
M.on(/^t\/oquvchilar$/, viewStudents, 'teacher');
M.on(/^t\/oquvchi\/([1-9]\d{4})$/, viewStudent, 'teacher');
M.on(/^t\/reyting$/, viewRanking, 'teacher');
M.on(/^t\/faollik$/, viewActivity, 'teacher');
M.on(/^t\/mehmonlar$/, viewGuests, 'teacher');
M.on(/^t\/sozlamalar$/, viewSettings, 'teacher');
M.call = call; M.viewOverview = viewOverview;
})();
