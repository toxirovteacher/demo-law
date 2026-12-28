/* DEMO-LAW · teacher: the materials in groups (mocks, topic drills, lessons), publishing without duplicates, the maps, checking a
   mock question by question, its printed booklet and key, and a paper test for the scanner made from it */
(function () {
'use strict';
const { h, fill, icon, S, LS } = M;
const call = (fn, args) => M.call(fn, args);
const BANNER = { emerald: '#12916A', teal: '#12857E', sky: '#2377B5', rose: '#B0465D', amber: '#C7861A', violet: '#6A4BB8', ink: '#2C443A' };
const TALL = 'min-height:44px', SLIM = TALL + ';padding:0 10px';   // small buttons of these pages: high enough for a finger; SLIM: two of them beside a text at 320 px
const MANY = 4;   // from this many mocks on they are shown as numbers, not as cards
const kindsOf = (secs) => { const k = {}; (secs || []).forEach((s) => { k[s.kind] = (k[s.kind] || 0) + 1; }); const q = (secs || []).filter((s) => s.kind === 'exercise' || s.kind === 'mock').reduce((a, s) => a + s.n, 0), c = (secs || []).filter((s) => s.kind === 'cards').reduce((a, s) => a + s.n, 0);
  return [k.lesson ? `${k.lesson} dars` : null, c ? `${c} kartochka` : null, q ? `${q} savol` : null, k.mock ? 'mock' : null].filter(Boolean).join(' · '); };
const noOf = (title) => { const x = /(\d{1,3})\s*$/.exec(title || ''); return x ? +x[1] : 0; };
const isMock = (mt) => mt.role === 'study' && mt.sections.length === 1 && mt.sections[0].kind === 'mock';
const isDrill = (mt) => /^mavzu-\d-\d$/.test(mt.id);
const codeOf = (id) => { const x = /^mavzu-(\d)-(\d)$/.exec(id || ''); return x ? `${x[1]}.${x[2]}` : ''; };

/* several classes (addition 007): what may be given to students; an unchecked draft only when the owner allows it */
const gives = (mt) => mt.give !== false;
const label = () => (M.invited() ? `«${M.UNCHECKED}» yozuvini` : '«ustoz tekshiruvida» belgisini');
const ALL = () => (M.invited() ? 'Hamma o‘quvchilarim' : 'Hamma (mehmonlar ham)');
const notYet = () => h('div', { class: 'proof', id: 'notYet' }, icon('lock'), h('div', null, 'Tekshirilmagan: o‘quvchilarga berilmaydi. Ko‘rib chiqish mumkin.'));

/* ------------------------------------------------------------ who sees it */
function groupPicker(groups, sel, everyone, onchange) {
  const nameless = groups.length > 0; groups = groups.filter(Boolean);   // a map cannot be given to "no group"; those students are reached with "Hamma"
  const st = { groups: new Set((sel || []).filter(Boolean)), everyone: !!everyone }, tell = () => { if (onchange) onchange(); };
  const box = h('div');
  const draw = () => fill(box, h('div', { class: 'chips', style: 'flex-wrap:wrap' }, groups.length ? groups.map((g) => h('button', { type: 'button', class: 'chip' + (st.groups.has(g) ? ' on' : ''), onclick: () => { st.groups.has(g) ? st.groups.delete(g) : st.groups.add(g); draw(); tell(); } }, g))
      : h('span', { class: 'small muted' }, nameless ? 'O‘quvchilaringizga guruh yozilmagan. «Hamma» ni tanlang yoki o‘quvchi sahifasida guruhini yozing.' : 'Hali guruh yo‘q — avval o‘quvchi qo‘shing yoki «Hamma» ni tanlang.')),
    h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: st.everyone, onchange: (e) => { st.everyone = e.target.checked; tell(); } }), h('span', null, h('b', null, ALL()), h('br'), h('span', { class: 'small muted' }, M.invited() ? 'Barcha o‘quvchilaringiz ko‘radi' : 'Barcha o‘quvchilar va mehmonlar ko‘radi'))));
  draw();
  return { el: box, get: () => ({ groups: [...st.groups], everyone: st.everyone }) };
}
/* the map that shows exactly this material; whether it reaches the chosen students already */
const mapOf = (maps, mt) => maps.find((m) => m.steps.length === mt.steps.length && m.steps.every((s) => s.m === mt.id));
const sees = (m, v) => !!m && !m.hidden && (m.everyone || (!v.everyone && v.groups.length > 0 && v.groups.every((g) => m.groups.includes(g))));
/* one material has one map: a new audience joins it instead of getting a second copy */
async function show(mt, v, maps) {
  const m = mapOf(maps, mt); if (sees(m, v)) return;
  if (!m) { await call('t_publish', { p_material: mt.id, p_groups: v.groups, p_everyone: v.everyone }); return; }
  const groups = m.hidden ? v.groups : [...new Set([...m.groups, ...v.groups])], everyone = m.hidden ? v.everyone : m.everyone || v.everyone;
  await call('t_map_save', { p_map: { id: m.id, title: m.title, note: m.note, area: m.area, xp: m.xp, banner: m.banner, steps: m.steps.map((s) => ({ m: s.m, x: s.x, t: s.t })), groups, everyone, material: mt.id } });
  if (m.hidden) await call('t_map_hide', { p_id: m.id, p_hidden: false });
}
/* to whom a material is given now. Hidden: nobody sees it; paused: the text changed and the owner has not allowed it again */
const paused = (mt) => M.invited() && mt.status !== 'approved' && mt.give_draft === false;
function givenTo(mt, maps) {
  const l = maps.filter((m) => m.steps.some((s) => s.m === mt.id)), on = l.filter((m) => !m.hidden), who = on.some((m) => m.everyone) ? 'hammaga' : [...new Set(on.flatMap((m) => m.groups))].map((g) => g || 'Guruhsiz').join(', ');
  return h('p', { id: 'matGiven', class: 'small', style: 'margin:12px 0 0;font-weight:650;color:var(--ink2);overflow-wrap:anywhere' }, !l.length ? 'Hali hech kimga berilmagan.' : !on.length ? 'Yashirilgan: o‘quvchilar ko‘rmaydi.' : paused(mt) ?'Vaqtincha to‘xtatilgan: o‘quvchilar ocholmaydi.' : `Berilgan: ${who}`);
}
const audience = (v) => v.everyone || v.groups.length > 0;
const NOBODY = 'Kamida bitta guruh yoki «Hamma» ni tanlang.';

function publishOne(mt, maps, groups) {
  const pk = groupPicker(groups, groups.filter(Boolean).length === 1 ? groups : [], false), err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow' }, 'Guruhga berish');
  const md = M.modal({ title: 'Guruhga berish', body: [h('p', null, h('b', null, mt.title), h('br'), h('span', { class: 'small muted' }, `${mt.steps.length} qadam${mt.xp ? ` × ${mt.xp} km` : ''}`)),
    mt.status === 'draft' ? h('div', { class: 'proof' }, icon('info'), h('div', null, `Material hali tasdiqlanmagan: o‘quvchilar ${label()} ko‘radi.`)) : null,
    h('h4', null, 'Kimlar ko‘radi?'), pk.el, err], foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => { const v = pk.get(); if (!audience(v)) { err.textContent = NOBODY; return; }
    if (sees(mapOf(maps, mt), v)) { md.close(); M.toast('Bu o‘quvchilar uni allaqachon ko‘radi', 'ok'); return; }
    M.busy(go, true, ''); try { await show(mt, v, maps); md.close(); M.toast(v.everyone ? 'Hammaga berildi' : 'Guruhga berildi', 'ok'); M.route(true); } catch (e) { err.textContent = M.msgOf(e); M.busy(go, false, 'Guruhga berish'); } };
}
/* list: materials in their order; the teacher chooses who and how many of those that these students do not see yet */
function publishMany(list, maps, groups, one, title) {
  let n = 0; const info = h('p', { id: 'pubList', class: 'pubinfo' }), cnts = h('div', { class: 'row', style: 'gap:8px' }), err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow', id: 'pubGo', disabled: true }, 'Guruhga berish');
  const left = () => { const v = pk.get(); return audience(v) ? list.filter((mt) => !sees(mapOf(maps, mt), v)) : null; };
  const draw = () => {
    const l = left(), todo = l ? l.slice(0, n) : []; go.disabled = !todo.length;
    fill(cnts, l && l.length ? [1, 5, 10].filter((k) => k < l.length).concat(l.length).map((k) => h('button', { type: 'button', class: 'chip cnt' + (n === k ? ' on' : ''), onclick: () => { n = k; draw(); } }, k === l.length ? `Hammasi (${k})` : `Keyingi ${k}`)) : null);
    const names = todo.length > 2 ? `${todo[0].title} — ${todo[todo.length - 1].title}` : todo.map((x) => x.title).join(', '), dr = todo.filter((x) => x.status === 'draft').length;
    fill(info, !l ? 'Avval kimlar ko‘rishini tanlang.' : !l.length ? 'Tanlangan o‘quvchilarga hammasi ko‘rinadi.' : !todo.length ? `Nechta ${one} ochilishini tanlang.` : [h('b', null, names), dr ? h('span', null, ` ${dr} tasi hali tasdiqlanmagan: o‘quvchilar ${label()} ko‘radi.`) : null]);
  };
  const pk = groupPicker(groups, [], false, () => { n = 0; draw(); });
  const md = M.modal({ title, body: [h('h4', { style: 'margin-top:0' }, 'Kimlar ko‘radi?'), pk.el, h('h4', { style: 'margin-top:16px' }, `Nechta ${one}?`), cnts, info, err], foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => {
    const v = pk.get(), todo = left().slice(0, n); let k = 0; M.busy(go, true, `0 / ${todo.length}`);
    try { for (const mt of todo) { await show(mt, v, maps); k++; go.replaceChildren(h('span', { class: 'spin' }), ` ${k} / ${todo.length}`); } md.close(); M.toast(`${k} ta ${one} berildi`, 'ok'); }
    catch (e) { md.close(); M.toast(`${k} tasi berildi, keyin to‘xtadi: ${M.msgOf(e)}`, 'bad'); }
    M.route(true);
  };
  draw();
}
async function approve(mt) {
  const back = mt.status === 'approved';
  if (back) { if (!(await M.confirm(`«${mt.title}» tasdig‘i bekor qilinsinmi? O‘quvchilar yana «ustoz tekshiruvida» belgisini ko‘radi.`, 'Bekor qilish'))) return; }
  else if (!(await M.confirm(`«${mt.title}»: barcha qonun faktlari, modda raqamlari, savollar va javoblarni tekshirdingizmi? Tasdiqlangach, o‘quvchilarda «tekshiruvda» belgisi yo‘qoladi.`, 'Ha, tasdiqlayman', false, 'Materialni tasdiqlash'))) return;
  try { await call('t_material_status', { p_id: mt.id, p_status: back ? 'draft' : 'approved' }); M.toast(back ? 'Qoralamaga qaytarildi' : 'Tasdiqlandi', 'ok'); M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); }
}
/* the owner's two switches on one material, and one window for all of them */
async function setOpen(ids, on, draft) { await call('o_material_open', { p_ids: ids, p_on: on, p_draft: draft }); }
function switches(mt) {
  if (!M.many() || M.invited() || mt.role !== 'study') return null;
  const box = h('div', { class: 'card', id: 'forOthers' }), save = async (on, draft) => { try { await setOpen([mt.id], on, draft); if (on != null) mt.open = on; if (draft != null) mt.give_draft = draft; M.toast('Saqlandi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } draw(); },
    trial = async (on) => { try { await call('o_trial', { p_ids: [mt.id], p_on: on }); mt.trial = on; M.toast('Saqlandi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } draw(); };      // addition 008: what a new teacher gets in the 14 free days
  const draw = () => fill(box, h('label', { class: 'switch' }, h('input', { type: 'checkbox', id: 'swOpen', checked: mt.open, onchange: (e) => save(e.target.checked, null) }), h('span', null, h('b', null, 'Boshqa ustozlarga ochiq'), h('span', { class: 'small muted', style: 'display:block' }, 'Ular ko‘radi, tekshiradi va chop etadi.'))),
    mt.open && mt.status === 'draft' ? h('label', { class: 'switch' }, h('input', { type: 'checkbox', id: 'swDraft', checked: mt.give_draft, onchange: (e) => save(null, e.target.checked) }), h('span', null, h('b', null, 'Tasdiqlanmasdan ham berishlari mumkin'), h('span', { class: 'small muted', style: 'display:block' }, `O‘quvchilari «${M.UNCHECKED}» yozuvini ko‘radi.`))) : null,
    S.info.v >= 8 && mt.open ? h('label', { class: 'switch' }, h('input', { type: 'checkbox', id: 'swTrial', checked: mt.trial, onchange: (e) => trial(e.target.checked) }), h('span', null, h('b', null, 'Sinovda'), h('span', { class: 'small muted', style: 'display:block' }, '14 kunlik bepul sinovda ham ochiq.'))) : null);
  draw(); return box;
}
function openMany(parts) {
  const now = {}, was = {}, err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow', id: 'omSave' }, 'Saqlash'), body = h('div');
  for (const [, l] of parts) for (const mt of l) was[mt.id] = now[mt.id] = !!mt.open;
  const draw = () => fill(body, parts.filter(([, l]) => l.length).map(([t, l]) => { const all = l.every((m) => now[m.id]); return [h('div', { class: 'row between', style: 'margin-top:14px' }, h('h4', { style: 'margin:0' }, `${t} (${l.filter((m) => now[m.id]).length}/${l.length})`), h('button', { class: 'link', type: 'button', onclick: () => { l.forEach((m) => { now[m.id] = !all; }); draw(); } }, all ? 'Hammasini yopish' : 'Hammasini ochish')),
    h('div', { class: 'picker' }, l.map((m) => h('label', null, h('input', { type: 'checkbox', 'data-id': m.id, checked: now[m.id], onchange: (e) => { now[m.id] = e.target.checked; draw(); } }), m.title)))]; }));
  const md = M.modal({ title: 'Boshqa ustozlarga ochish', full: true, body: [h('p', { class: 'muted', style: 'margin-top:0' }, 'Belgilanganini boshqa ustozlar ko‘radi, tekshiradi va chop etadi. O‘quvchilariga tasdiqlanganini yoki siz alohida ruxsat berganingizni beradi.'), body, err], foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => { const ch = Object.keys(now).filter((k) => now[k] !== was[k]), on = ch.filter((k) => now[k]), off = ch.filter((k) => !now[k]); if (!ch.length) return md.close(); M.busy(go, true, '');
    try { if (on.length) await setOpen(on, true, null); if (off.length) await setOpen(off, false, null); md.close(); M.toast(`${on.length} ta ochildi, ${off.length} ta yopildi`, 'ok'); M.route(true); } catch (e) { err.textContent = M.msgOf(e); M.busy(go, false, 'Saqlash'); } };
  draw();
}
const stBadge = (mt) => (mt.status === 'approved' ? h('span', { class: 'badge done' }, 'tasdiqlangan') : h('span', { class: 'badge warn' }, 'tekshirilmagan'));

/* ------------------------------------------------------------ page: Topshiriqlar */
async function viewLibrary() {
  const main = M.page({ title: 'Topshiriqlar', tabs: 'teacher', cls: 'wide' });
  M.loading(main);
  const [mats, maps, students] = await Promise.all([call('t_materials'), call('t_maps'), S.students ? Promise.resolve(S.students) : call('t_students')]);
  S.students = students; if (M.invited()) await M.planReady();
  const ro = M.readOnly(), groups = M.groupsOf(students), study = mats.filter((m) => m.role === 'study'), landing = M.invited() ? [] : mats.filter((m) => m.role === 'landing');
  const all = study.filter(isMock).sort((a, b) => noOf(a.title) - noOf(b.title)), mocks = all.length >= MANY ? all : [], drills = study.filter(isDrill).sort((a, b) => a.id.localeCompare(b.id)), rest = study.filter((m) => !mocks.includes(m) && !drills.includes(m));
  const pub = (mt) => { const m = mapOf(maps, mt); return !!m && !m.hidden && !paused(mt); }, okN = (l) => l.filter((m) => m.status === 'approved').length, pubN = (l) => l.filter(pub).length;
  const libCard = (mt) => h('div', { class: 'libcard' },
    h('div', { class: 'sw', style: `background:${BANNER[mt.banner] || BANNER.emerald}` }, icon(mt.area ? 'scale' : mt.role === 'landing' ? 'spark' : 'clock')),
    h('div', { style: 'min-width:0' }, h('div', { class: 'row', style: 'gap:6px;margin-bottom:4px' }, h('span', { class: 'badge' }, mt.role === 'landing' ? 'Bosh sahifa sinovi' : M.AREA_S[mt.area]), stBadge(mt), mt.maps ? h('span', { class: 'badge new' }, `${mt.maps} ta topshiriqda`) : null),
      h('h3', null, mt.title), M.many() && !M.invited() && mt.open ? h('span', { class: 'badge', style: 'margin-bottom:4px' }, 'boshqa ustozlarga ochiq') : null, gives(mt) ? null : h('p', { class: 'small muted', style: 'margin:0 0 4px' }, 'Tekshirilmagan: o‘quvchilarga berilmaydi.'), h('div', { class: 'small muted' }, kindsOf(mt.sections), mt.role === 'study' ? ` · ${mt.steps.length} qadam × ${mt.xp} km` : '')),
    h('div', { class: 'acts' }, h('a', { style: TALL, class: 'btn sm ghost', href: '#/t/material/' + mt.id }, icon('eye', 's'), 'Ko‘rib chiqish'),
      mt.role === 'study' && gives(mt) ? h('button', { style: TALL, class: 'btn sm', onclick: () => publishOne(mt, maps, groups) }, icon('send', 's'), 'Guruhga berish') : null,
      M.invited() ? null : h('button', { style: TALL, class: 'btn sm soft', onclick: () => approve(mt) }, icon('check', 's'), mt.status === 'approved' ? 'Tasdiqni bekor qilish' : 'Tasdiqlash')));
  const mapRow = (m) => h('div', { class: 'libcard', style: m.hidden ? 'opacity:.62' : '' },
    h('div', { class: 'sw', style: `background:${BANNER[m.banner] || BANNER.emerald}` }, icon('map')),
    h('div', { style: 'min-width:0' }, h('div', { class: 'row', style: 'gap:6px;margin-bottom:4px' }, m.hidden ? h('span', { class: 'badge bad' }, 'yashirin') : h('span', { class: 'badge done' }, 'ko‘rinadi'),
        m.everyone ? h('span', { class: 'badge new' }, ALL()) : null, m.groups.map((g) => h('span', { class: 'badge' }, g || 'Guruhsiz'))),
      h('h3', null, m.title), h('div', { class: 'small muted' }, `${m.steps.length} qadam × ${m.xp} km · ${m.started} boshlagan · ${m.finished} tugatgan · ${M.fmtDate(m.created)}`)),
    h('div', { class: 'acts' }, ro ? null : h('button', { style: TALL, class: 'btn sm ghost', onclick: () => mapEditor(study.filter((mt) => gives(mt) || m.steps.some((st) => st.m === mt.id)), groups, m) }, icon('pen', 's'), 'Tahrirlash'),
      ro && m.hidden ? null : h('button', { style: TALL, class: 'btn sm soft', onclick: async () => { try { await call('t_map_hide', { p_id: m.id, p_hidden: !m.hidden }); M.toast(m.hidden ? 'Topshiriq ko‘rinadi' : 'Topshiriq yashirildi', 'ok'); M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, icon(m.hidden ? 'eye' : 'eyeoff', 's'), m.hidden ? 'Ko‘rsatish' : 'Yashirish'),
      h('button', { style: TALL, class: 'btn sm danger soft', onclick: async () => {
        if (!(await M.confirm(`«${m.title}» topshirig‘i o‘chirilsinmi? O‘quvchilarning bu topshiriqdagi qadamlari va shu yerda bosib o‘tgan km lari ham o‘chadi. Mashq natijalari profilda qoladi.`, 'O‘chirish', true))) return;
        try { await call('t_map_delete', { p_id: m.id }); M.toast('Topshiriq o‘chirildi', 'ok'); M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, icon('trash', 's'), 'O‘chirish')));
  const isMockMap = (m) => mocks.length > 0 && m.area === 0 && m.steps.length === 1 && m.steps[0].k === 'mock', isDrillMap = (m) => m.steps.length > 0 && m.steps.every((s) => codeOf(s.m));
  const fold = (title, list) => (list.length ? h('details', { class: 'mapgrp' }, h('summary', null, title, ' ', h('span', { class: 'badge' }, list.length)), list.map(mapRow)) : null);
  const mm = maps.filter(isMockMap).sort((a, b) => noOf(a.title) - noOf(b.title)), dm = maps.filter(isDrillMap), om = maps.filter((m) => !mm.includes(m) && !dm.includes(m));
  /* read only: the names of what a plan opens, and the maps that are there */
  if (ro) { fill(main, M.shutCard(), h('section', { class: 'card', id: 'roTitles' }, h('h2', null, 'Obuna bilan ochiladi'), h('p', { class: 'muted' }, [all.length ? `${all.length} ta mock test` : null, drills.length ? `${drills.length} ta mavzu mashqi` : null].filter(Boolean).join(', ')), h('ul', { class: 'names' }, study.map((m) => h('li', null, m.title)))),
    maps.length ? [h('div', { class: 'sec-h' }, h('h2', null, 'Topshiriqlar ro‘yxati'), h('span', null, `${maps.length} ta`)), maps.map(mapRow)] : null); return; }
  fill(main, M.many() && !M.invited() ? h('p', { style: 'margin:0 0 12px' }, h('button', { class: 'btn ghost', id: 'openMany', onclick: () => openMany([['Mock imtihonlar', all], ['Mavzu mashqlari', drills], ['Darslar', study.filter((m) => !all.includes(m) && !drills.includes(m))]]) }, icon('users', 's'), 'Boshqa ustozlarga ochish')) : null,
    mocks.length ? h('section', { class: 'card', id: 'mockLib' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Mock imtihonlar'), h('span', { class: 'small muted' }, `${mocks.length} ta`)),
      h('div', { class: 'tgrid' }, mocks.map((mt) => { const p = pub(mt), a = mt.status === 'approved'; return h('a', { class: 'tmb' + (p ? ' pub' : '') + (a ? ' ok' : '') + (gives(mt) ? '' : ' off'), href: '#/t/material/' + mt.id, 'aria-label': `${mt.title}: ${p ? 'berilgan' : 'berilmagan'}, ${a ? 'tasdiqlangan' : 'tekshirilmagan'}${gives(mt) ? '' : ', berilmaydi'}` }, h('b', null, noOf(mt.title) || '•'), a ? icon('check', 's') : null); })),
      h('p', { class: 'mleg tleg' }, h('span', null, h('i', { class: 'p' }), `${pubN(mocks)} tasi berilgan`), h('span', null, icon('check', 's'), `${okN(mocks)} tasi tasdiqlangan`), mocks.some((m) => !gives(m)) ? h('span', null, h('i', { class: 'o' }), `${mocks.filter((m) => !gives(m)).length} tasi hali berilmaydi`) : null),
      h('p', { class: 'small muted', style: 'margin:-6px 0 14px' }, 'Raqamni bosing: savollarni tekshirish, chop etish va qog‘oz test shu yerda.'),
      h('button', { class: 'btn', id: 'pubMocks', onclick: () => publishMany(mocks.filter(gives), maps, groups, 'mock', 'Mocklarni guruhga berish') }, icon('send', 's'), 'Mocklarni guruhga berish')) : null,
    drills.length ? h('section', { class: 'card drl', id: 'drillLib' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Mavzu mashqlari'), h('span', { class: 'small muted' }, `${pubN(drills)}/${drills.length} berilgan`)),
      drills.map((mt) => h('a', { class: 'drl-r', href: '#/t/material/' + mt.id }, h('i', null, codeOf(mt.id)), h('span', null, h('b', null, M.TOPIC[codeOf(mt.id)] || mt.title), h('small', null, [kindsOf(mt.sections), pub(mt) ? 'berilgan' : null, mt.status === 'approved' ? 'tasdiqlangan' : null].filter(Boolean).join(' · '))), null, icon('next', 's'))),
      h('button', { class: 'btn', id: 'pubDrills', style: 'margin-top:14px', onclick: () => publishMany(drills.filter(gives), maps, groups, 'mashq', 'Mashqlarni guruhga berish') }, icon('send', 's'), 'Mashqlarni guruhga berish')) : null,
    h('div', { class: 'sec-h', style: mocks.length || drills.length ? '' : 'margin-top:4px' }, h('h2', null, mocks.length || drills.length ? 'Darslar' : 'Tayyor materiallar'), h('span', null, `${rest.length} ta`)),
    h('div', { class: 'row', style: 'margin-bottom:12px' }, rest.filter(gives).length > 1 ? h('button', { class: 'btn', onclick: () => publishMany(rest.filter(gives), maps, groups, 'material', 'Materiallarni guruhga berish') }, icon('send', 's'), 'Bir nechtasini guruhga berish') : null,
      h('button', { class: 'btn ghost', onclick: () => mapEditor(study.filter(gives), groups, null) }, icon('plus', 's'), 'Yangi topshiriq')),
    rest.map(libCard),
    landing.length ? [h('div', { class: 'sec-h' }, h('h2', null, 'Bosh sahifadagi 1 daqiqalik sinov')), landing.map(libCard)] : null,
    h('div', { class: 'sec-h' }, h('h2', null, 'Topshiriqlar ro‘yxati'), h('span', null, `${maps.length} ta`)),
    maps.length ? [fold('Mock imtihonlar', mm), fold('Mavzu mashqlari', dm), om.map(mapRow)] : h('div', { class: 'card empty' }, icon('map'), h('p', null, 'Hali topshiriq yo‘q. Tayyor materialda «Guruhga berish» tugmasini bosing.')));
}
function mapEditor(study, groups, m) {
  const ttl = h('input', { class: 'inp', value: m ? m.title : '', placeholder: 'Masalan: Takrorlash — 1-hafta' });
  const note = h('input', { class: 'inp', value: m ? m.note : '', placeholder: 'Qisqa izoh (ixtiyoriy)' });
  const area = h('select', { class: 'inp' }, [1, 2, 3, 0].map((a) => h('option', { value: a, selected: m ? m.area === a : a === 1 }, M.AREA[a])));
  const xp = h('input', { class: 'inp', type: 'number', min: '1', max: '200', value: m ? m.xp : 10 });
  const banner = h('select', { class: 'inp' }, Object.keys(BANNER).map((b) => h('option', { value: b, selected: m ? m.banner === b : b === 'emerald' }, b)));
  const chosen = m ? m.steps.map((s) => ({ m: s.m, x: s.x, t: s.t })) : [];
  const list = h('div', { class: 'stepl', style: 'margin:8px 0' });
  const drawList = () => fill(list, chosen.length ? chosen.map((s, i) => h('div', null, h('b', { style: 'width:22px' }, i + 1), h('span', { class: 'grow' }, s.t),
      h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Yuqoriga', disabled: i === 0, onclick: () => { [chosen[i - 1], chosen[i]] = [chosen[i], chosen[i - 1]]; drawList(); } }, '↑'),
      h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Olib tashlash', onclick: () => { chosen.splice(i, 1); drawList(); drawPick(); } }, icon('x', 's')))) : h('p', { class: 'small muted' }, 'Pastdagi ro‘yxatdan qadamlarni tanlang.'));
  const pick = h('div', { class: 'picker' });
  const secs = (mt) => mt.sections.map((s) => {
    const on = chosen.some((c) => c.m === mt.id && c.x === s.id);
    return h('label', null, h('input', { type: 'checkbox', checked: on, onchange: (e) => { if (e.target.checked) chosen.push({ m: mt.id, x: s.id, t: s.title }); else { const k = chosen.findIndex((c) => c.m === mt.id && c.x === s.id); if (k >= 0) chosen.splice(k, 1); } drawList(); } }),
      icon((M.KIND[s.kind] || ['book'])[0], 's'), s.title);
  });
  const mocks = study.filter(isMock).length >= MANY ? study.filter(isMock).sort((a, b) => noOf(a.title) - noOf(b.title)) : [], drills = study.filter(isDrill);
  const drawPick = () => fill(pick, study.filter((mt) => !mocks.includes(mt) && !drills.includes(mt)).map((mt) => [h('h4', null, mt.title), secs(mt)]),
    drills.length ? h('details', { open: drills.some((d) => chosen.some((c) => c.m === d.id)) }, h('summary', null, 'Mavzu mashqlari'), drills.map((mt) => [h('h4', null, mt.title), secs(mt)])) : null,
    mocks.length ? h('details', { open: mocks.some((d) => chosen.some((c) => c.m === d.id)) }, h('summary', null, 'Mock imtihonlar'), mocks.map(secs)) : null);
  drawList(); drawPick();
  const pk = groupPicker(groups, m ? m.groups : [], m ? m.everyone : false);
  const err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow' }, 'Saqlash');
  const md = M.modal({ title: m ? 'Topshiriqni tahrirlash' : 'Yangi topshiriq', full: true, body: [
    h('label', { class: 'field' }, h('span', null, 'Nomi'), ttl), h('label', { class: 'field' }, h('span', null, 'Izoh'), note),
    h('div', { class: 'row nw' }, h('label', { class: 'field grow' }, h('span', null, 'Yo‘nalish'), area), h('label', { class: 'field', style: 'width:120px' }, h('span', null, 'km / qadam'), xp)),
    h('p', { class: 'small muted', style: 'margin:-4px 0 14px' }, 'O‘quvchi har bir qadamni bajarganda shuncha km oldinga siljiydi.'),
    h('label', { class: 'field' }, h('span', null, 'Rang'), banner),
    m && (m.started || m.finished) ? h('div', { class: 'proof' }, icon('info'), h('div', null, 'Bu topshiriqni o‘quvchilar boshlagan. Qadamlar tartibini o‘zgartirsangiz, ularning belgilari qadam raqami bo‘yicha qoladi.')) : null,
    h('h4', null, 'Qadamlar'), list, pick, h('h4', { style: 'margin-top:16px' }, 'Kimlar ko‘radi?'), pk.el, err],
    foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => {
    err.textContent = ''; const v = pk.get();
    if (!chosen.length) { err.textContent = 'Kamida bitta qadam tanlang.'; return; }
    if (!audience(v)) { err.textContent = NOBODY; return; }
    M.busy(go, true, '');
    try { await call('t_map_save', { p_map: { id: m ? m.id : null, title: ttl.value, note: note.value, area: +area.value, xp: +xp.value, banner: banner.value, steps: chosen, groups: v.groups, everyone: v.everyone, material: chosen[0].m } });
      md.close(); M.toast('Topshiriq saqlandi', 'ok'); M.route(true); }
    catch (e) { err.textContent = M.msgOf(e); M.busy(go, false, 'Saqlash'); }
  };
}

/* ------------------------------------------------------------ page: one material */
async function viewMaterial(id, secId) {
  const main = M.page({ title: 'Ko‘rib chiqish', back: secId ? '#/t/material/' + id : '#/t/topshiriqlar', tabs: 'teacher', cls: 'player' });
  M.loading(main);
  let mt, maps; try { [mt, maps] = await Promise.all([call('t_material', { p_id: id }), secId ? null : call('t_maps').catch(() => null)]); } catch (e) { const no = M.invited() && M.planStop(e); if (!no) throw e; fill(main, no); return; }
  const secs = mt.content.sections;
  if (mt.role === 'study' && secs.length === 1 && secs[0].kind === 'mock') return mockPage(main, mt, secs[0], maps);
  if (secId) {
    const sec = secs.find((s) => s.id === secId); if (!sec) { location.hash = '#/t/material/' + id; return; }
    fill(main, h('div', { class: 'proof' }, icon('eye'), h('div', null, 'Ko‘rib chiqish rejimi: o‘quvchi aynan shunday ko‘radi. Natijalar saqlanmaydi.')));
    const top = document.querySelector('.top'); if (top && sec.kind !== 'mock') top.insertBefore(M.fontTools(main), top.lastChild);
    M.renderSection(main, sec, { mode: 'preview', mat: mt, who: mt.who, step: 0, map: null, done: false, finish: () => {} });
    return;
  }
  const dated = secs.find((s) => s.asOf);
  fill(main, h('div', { class: 'card' }, stBadge(mt), h('h2', { style: 'margin:10px 0 4px' }, mt.title), h('p', { class: 'muted small', style: 'margin:0' }, mt.role === 'landing' ? 'Bosh sahifadagi ochiq sinov.' : M.AREA[mt.area]), maps && mt.role === 'study' ? givenTo(mt, maps) : null), switches(mt), gives(mt) ? null : notYet(),
    h('div', { class: 'proof' }, icon('info'), h('div', null, M.invited() ? 'Har bir savol ostida isbotlovchi modda matni bor. Xato topsangiz, platforma egasiga yozing.' : dated ? FROM_LEX(dated.asOf) : 'Qonun matnlari sizning fayllaringizdan so‘zma-so‘z olingan. Kartochka sarlavhalari, savollar va javob variantlari alohida tuzilgan — har birining ostida isbotlovchi modda matni bor. Har bir fakt va modda raqamini tekshirib, so‘ng «Tasdiqlash»ni bosing.')),
    secs.map((s) => { const [ic, kl] = M.KIND[s.kind] || ['book', '']; const n = s.questions ? s.questions.length + ' savol' : s.cards ? s.cards.length + ' kartochka' : s.blocks ? s.blocks.filter((b) => b.k === 'art').length + ' modda' : '';
      return h('a', { class: 'card row nw', href: `#/t/material/${id}/${s.id}`, style: 'text-decoration:none;color:var(--ink)' }, h('div', { class: 'sheet-step', style: 'margin:0' }, h('div', { class: 'kind' }, icon(ic))),
        h('div', { class: 'grow' }, h('b', null, s.title), h('div', { class: 'small muted' }, `${kl} · ${n}`)), icon('next')); }));
}
const FROM_LEX = (d) => `Savollar lex.uz’dagi rasmiy qonun matnlari asosida tuzilgan (${d} holatiga). Har bir javob ostida modda matni va lex.uz havolasi bor. ${M.invited() ? 'Xato topsangiz, savol ostida belgilab, tekshiruvni yuboring.' : 'Har bir faktni tekshirib, so‘ng «Tasdiqlash»ni bosing.'}`;

/* the teacher's marks on a mock stay on this device: number → [ok | no, fingerprint of the question, note] */
const rk = (id) => M.revKey(id);
const print32 = (o) => { let x = 5381; for (const c of JSON.stringify(o)) x = ((x << 5) + x + c.charCodeAt(0)) | 0; return (x >>> 0).toString(36); };
M.reviewText = (title, marks) => { const l = Object.keys(marks || {}).map(Number).sort((a, b) => a - b).filter((n) => marks[n][0] === 'no').map((n) => `${n}-savol: ${marks[n][2] || 'to‘g‘ri emas'}`); return l.length ? `${title}, tekshiruv izohlari\n${l.join('\n')}` : ''; };
function mockPage(main, mt, sec, given) {
  const total = sec.questions.length, fp = (n) => print32([sec.questions[n - 1], (M.caseOf(sec, n) || {}).text]), saved = LS.json(rk(mt.id), {}), marks = {};
  for (const n of Object.keys(saved)) if (saved[n][1] === fp(+n)) marks[n] = saved[n];   // a changed question has to be checked again
  const keep = () => LS.put(rk(mt.id), marks), bar = h('div', { class: 'mockbar', id: 'revBar' });
  const drawBar = () => { const n = Object.keys(marks).length, no = Object.values(marks).filter((x) => x[0] === 'no').length;
    fill(bar, h('div', { class: 'row between nw' }, h('div', null, h('b', null, `${n}/${total}`), ' tekshirildi', no ? h('span', { class: 'muted' }, ` · ${no} ta izoh`) : null),
      h('div', { class: 'row nw', style: 'gap:6px' }, M.invited() ? (n ? h('button', { style: SLIM, class: 'btn sm ghost', id: 'revSend', onclick: tell }, 'Yuborish') : null) : no ? h('button', { style: SLIM, class: 'btn sm ghost', id: 'revSend', onclick: send }, 'Izohlar') : null,
        n < total ? h('button', { style: SLIM, class: 'btn sm', onclick: next }, 'Keyingisi', icon('next', 's')) : null)), h('div', { class: 'bar', style: 'margin-top:8px' }, h('i', { style: `width:${n / total * 100}%` }))); };
  const next = () => { for (let n = 1; n <= total; n++) if (!marks[n]) { document.getElementById('mq' + n).scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' }); return; } };
  const send = async () => { const text = M.reviewText(mt.title, marks);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); M.toast('Izohlar nusxalandi', 'ok'); } catch (e) { prompt('Izohlarni nusxalang:', text); } };
  /* an invited teacher sends the check to the owner of the platform, also one without remarks */
  const tell = () => { const n = Object.keys(marks).length, no = Object.values(marks).filter((x) => x[0] === 'no').length, to = S.info && S.info.tg, ta = h('textarea', { class: 'inp', rows: '6' }, [`${mt.title}: ${n}/${total} tekshirildi, ${no} izoh`, M.reviewText(mt.title, marks).split('\n').slice(1).join('\n')].filter(Boolean).join('\n')), copy = () => M.copy(ta.value, 'Matn nusxalandi');
    const md = M.modal({ title: 'Tekshiruvni yuborish', body: [h('p', { class: 'muted', style: 'margin-top:0' }, 'Matnni platforma egasiga yuboring.'), ta], foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), to ? h('a', { class: 'btn grow', href: 'https://t.me/' + to, target: '_blank', rel: 'noopener', onclick: copy }, icon('send', 's'), 'Nusxalab, yozish') : h('button', { class: 'btn grow', onclick: copy }, icon('copy', 's'), 'Nusxalash')] }); };
  const publish = async (e) => { const b = e.currentTarget; M.busy(b, true, ''); try { const [maps, st] = await Promise.all([call('t_maps'), S.students ? Promise.resolve(S.students) : call('t_students')]); S.students = st; publishOne(mt, maps, M.groupsOf(st)); } catch (x) { M.toast(M.msgOf(x), 'bad'); } b.disabled = false; fill(b, icon('send', 's'), 'Guruhga berish'); };
  const row = (q, n) => {
    const box = h('div', { class: 'rv' });
    const set = (v, t) => { if (v) marks[n] = [v, fp(n), t || '']; else delete marks[n]; keep(); drawBar(); };
    const draw = () => { const m = marks[n], st = m ? m[0] : '';
      fill(box, h('div', { class: 'row', style: 'gap:8px' }, h('button', { style: TALL, class: 'btn sm rv-ok ' + (st === 'ok' ? '' : 'ghost'), type: 'button', 'aria-pressed': String(st === 'ok'), onclick: () => { M.snd('tap'); set(st === 'ok' ? '' : 'ok'); draw(); } }, icon('check', 's'), 'To‘g‘ri'),
        h('button', { style: TALL, class: 'btn sm rv-no ' + (st === 'no' ? 'danger' : 'ghost'), type: 'button', 'aria-pressed': String(st === 'no'), onclick: () => { M.snd('tap'); set(st === 'no' ? '' : 'no'); draw(); const a = box.querySelector('textarea'); if (a) a.focus(); } }, icon('pen', 's'), 'Tuzatish kerak')),
        st === 'no' ? h('textarea', { class: 'inp', rows: '2', maxlength: '600', placeholder: 'Nimasi noto‘g‘ri? Masalan: 14-moddada muddat 10 kun', value: m[2], oninput: (e) => set('no', e.target.value) }) : null); };
    draw(); return box;
  };
  const body = h('div'), rep = h('div');
  M.renderSection(body, sec, { mode: 'preview', bare: true, after: row, mat: mt, who: mt.who });
  fill(main, h('div', { class: 'card' }, stBadge(mt), h('h2', { style: 'margin:10px 0 4px' }, mt.title), h('p', { class: 'muted small', style: 'margin:0 0 14px' }, `${total} topshiriq, ${sec.minutes} daqiqa`),
      h('div', { class: 'row', style: 'gap:8px' }, M.many() && gives(mt) ? h('button', { style: TALL, class: 'btn sm', id: 'matPub', onclick: publish }, icon('send', 's'), 'Guruhga berish') : null,
        M.invited() ? null : h('button', { style: TALL, class: 'btn sm' + (M.many() ? ' soft' : ''), id: 'matOk', onclick: () => approve(mt) }, icon('check', 's'), mt.status === 'approved' ? 'Tasdiqni bekor qilish' : 'Tasdiqlash'),
        h('button', { style: TALL, class: 'btn sm ghost', id: 'matPrint', onclick: () => printMock(mt, sec) }, icon('doc', 's'), 'Chop etish'),
        gives(mt) ? h('button', { style: TALL, class: 'btn sm ghost', id: 'matPaper', onclick: () => paperTest(mt, sec) }, icon('scan', 's'), 'Qog‘oz test yaratish') : null), given ? givenTo(mt, given) : null), switches(mt), gives(mt) ? null : notYet(),
    rep, sec.asOf ? h('div', { class: 'proof' }, icon('info'), h('div', null, FROM_LEX(sec.asOf))) : null, bar, body);
  drawBar(); mockReport(rep, mt, sec);
}
/* how the students did on this mock (database addition 006): first attempts only, the hardest tasks on top */
const comma = (x) => String(x).replace('.', ',');
async function mockReport(box, mt, sec) {
  if (!(S.info && S.info.v >= 6)) return;
  let g = null, all = false, r = null; const wrong = (x) => { const q = sec.questions[x.n - 1] || {}; return x.topn ? `Ko‘p uchragan xato: ${q.o ? M.optText(q, x.top) : x.top} (${x.topn} ta)` : `${x.blank} kishi javob yozmagan`; };
  const load = async () => { try { r = await call('t_mock_report', { p_material: mt.id, p_group: g }); draw(); } catch (e) { if (e.code !== 'auth') fill(box, h('p', { class: 'muted small' }, M.msgOf(e))); } };
  const draw = () => {
    const of = r.students, bad = r.rows.filter((x) => x.ok < of).sort((a, b) => a.ok - b.ok || a.n - b.n), shown = all ? bad : bad.slice(0, 8);
    fill(box, h('section', { class: 'card', id: 'mockRep' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Natijalar'), of ? h('span', { class: 'small muted' }, `${of} o‘quvchi, o‘rtacha ${comma(r.avg)}/${sec.questions.length}`) : null),
      groups.length > 1 ? h('div', { class: 'chips', style: 'flex-wrap:wrap' }, [null, ...groups].map((x) => h('button', { class: 'chip' + (x === g ? ' on' : ''), type: 'button', 'aria-pressed': String(x === g), onclick: () => { g = x; M.snd('tap'); load(); } }, x || 'Hamma'))) : null,
      !of ? h('p', { class: 'muted', style: 'margin:0' }, 'Bu mockni hali hech kim topshirmagan.') : [h('p', { class: 'muted small', style: 'margin:0 0 4px' }, 'Faqat birinchi urinishlar hisobga olinadi.'), h('h3', null, 'Eng ko‘p xato qilingan topshiriqlar'),
        shown.length ? shown.map((x) => h('button', { class: 'mrp', type: 'button', onclick: () => { const e = document.getElementById('mq' + x.n); if (e) e.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' }); } }, h('b', null, x.n), h('span', null, cut((sec.questions[x.n - 1] || {}).q), h('small', null, wrong(x))), h('em', { class: x.ok / of >= 0.8 ? 'g' : x.ok / of >= 0.5 ? 'y' : 'r' }, `${x.ok}/${of}`))) : h('p', { class: 'ok-msg' }, 'Hamma topshiriqlar to‘g‘ri bajarilgan.'),
        bad.length > 8 ? h('button', { class: 'link', type: 'button', onclick: () => { all = !all; draw(); } }, all ? 'Kamroq ko‘rsatish' : `Yana ${bad.length - 8} ta`) : null, h('h3', { style: 'margin-top:18px' }, 'O‘quvchilar'),
        r.list.map((x) => h('a', { class: 'mrs', href: '#/t/oquvchi/' + x.id }, h('b', null, x.name), h('span', null, `${x.score}/${x.total}`, x.tries > 1 ? h('small', null, ` eng yaxshi ${x.best}, ${x.tries} urinish`) : null)))]));
  };
  if (!S.students) { try { S.students = await call('t_students'); } catch (e) { return; } }
  const groups = M.groupsOf(S.students).filter(Boolean); load();
}
const cut = (t) => { const s = String(t || '').replace(/\s+/g, ' '); return s.length > 92 ? s.slice(0, 92).replace(/\s\S*$/, '') + ' …' : s; };

/* ------------------------------------------------------------ the mock on paper */
const openKey = (q) => { let s = ''; for (const a of q.accept || []) { const x = s ? s + '; ' + a : a; if (x.length > 120) break; s = x; } return s; };   // the database keeps 120 characters
async function paperTest(mt, sec) {
  const qs = sec.questions, mc = qs.slice(0, 35), op = qs.slice(35);
  if (!gives(mt)) return M.toast(M.MSG.not_checked, 'bad');
  if (qs.length !== 45 || mc.some((q) => !q.answer) || op.some((q) => !q.accept)) return M.toast('Bu mock javoblar varaqasiga mos emas (35 test + 10 yozma javob kerak)', 'bad');
  try {
    if ((await call('t_tests')).some((x) => x.title === mt.title)) { M.toast('Bu nomli qog‘oz test allaqachon bor: «Qog‘oz testlar» bo‘limiga qarang'); return; }
    if (!(await M.confirm(`«${mt.title}» uchun qog‘oz test yaratiladi: kalit va yozma javoblar o‘zi to‘ldiriladi. Keyin varaqalarni telefon kamerasi bilan tekshirasiz.`, 'Yaratish', false, 'Qog‘oz test'))) return;
    await call('t_test_save', { p_id: null, p_title: mt.title, p_date: null, p_key: mc.map((q) => q.answer).join(''), p_open: op.map(openKey), p_areas: qs.map((q) => q.area).join('') });
    S.tests = null; M.toast('Qog‘oz test tayyor', 'ok'); location.hash = '#/t/testlar';
  } catch (e) { M.toast(M.msgOf(e), 'bad'); }
}
const unprint = () => { const s = document.getElementById('bkPage'); if (s) s.remove(); document.body.classList.remove('bk-print'); document.getElementById('print').replaceChildren(); };
async function toPrinter(node, foot) {
  unprint(); document.getElementById('print').append(node);
  const st = document.createElement('style'); st.id = 'bkPage'; st.textContent = foot == null ? '@page { size: A4 portrait; margin: 0; }' : `@page { size: A4 portrait; margin: 13mm 12mm 15mm; @bottom-left { content: "${foot}"; font: 500 8pt Golos, sans-serif; color: #5A6B63; } @bottom-right { content: counter(page) " / " counter(pages); font: 700 8pt Golos, sans-serif; color: #12211B; } }`;
  document.head.append(st); document.body.classList.add('bk-print');
  if (document.fonts && document.fonts.load) await Promise.all(['400 12px Golos', '700 12px Golos', '400 12px Literata'].map((f) => document.fonts.load(f).catch(() => {})));
  setTimeout(() => window.print(), 80);
}
M.toPrinter = toPrinter;
const head = (mt, sub) => h('header', { class: 'bkh' }, M.mark(), h('div', null, h('b', null, (S.info && S.info.brand) || 'DEMO-LAW'), h('span', null, 'Huquqshunoslik')), h('div', { class: 't' }, h('h1', null, mt.title), h('p', null, sub)));
/* the rules of the paper test (those of the section speak about the screen) */
const PAPER = ['Test 45 ta topshiriqdan iborat. Bajarish vaqti — 90 daqiqa.', '1–32-topshiriqlar: berilgan to‘rtta javobdan bittasi to‘g‘ri. 33–35-topshiriqlar: vaziyatni o‘qing va to‘g‘ri javobni tanlang.', '36–45-topshiriqlar: javobni javoblar varaqasidagi tegishli katakka qisqa yozing (son, so‘z yoki ibora).',
  'Javoblarni faqat javoblar varaqasiga belgilang: doirachani qora yoki ko‘k ruchka bilan to‘liq bo‘yang. Har bir savolga faqat bitta doiracha.', 'Javoblar varaqasining yuqorisiga 5 xonali ID raqamingizni yozing va har bir xona ostidagi mos doirachani bo‘yang.', 'Kitobchadagi belgilar hisobga olinmaydi.'];
const paperRules = (sec) => (sec.questions.length === 45 && sec.questions.slice(0, 35).every((q) => q.o) && sec.questions.slice(35).every((q) => q.accept) ? PAPER : sec.rules || []);
/* like in the printed exam: short options stand in one or two lines */
const wide = (s) => [...String(s)].reduce((n, c) => n + (/[ ,.;:()il1‘’–-]/.test(c) ? .5 : 1), 0);   // narrow signs count half
const optRow = (o) => { const w = o.map(wide); return w.reduce((a, b) => a + b, 0) <= 30 ? ' r4' : Math.max(...w) <= 17 ? ' r2' : ''; };
function bookNode(mt, sec) {
  return h('div', { class: 'bk' }, head(mt, `${sec.questions.length} topshiriq · ${sec.minutes} daqiqa`),
    h('div', { class: 'bkw' }, ['Ism-familiya', 'ID', 'Guruh', 'Sana'].map((x) => h('span', null, x, h('i')))),
    h('ul', { class: 'bkr' }, paperRules(sec).map((r) => h('li', null, r))),
    h('div', { class: 'bkc' }, sec.questions.map((q, i) => { const c = (sec.cases || []).find((x) => x.from === i + 1);
      return [sec.parts.some((p) => p.from === i + 1) ? h('h2', null, sec.parts.find((p) => p.from === i + 1).title, h('small', null, ` ${sec.parts.find((p) => p.from === i + 1).from}–${sec.parts.find((p) => p.from === i + 1).to}`)) : null,
        c ? h('div', { class: 'pcase' }, M.caseBox(c)) : null,
        h('div', { class: 'pq' }, M.qbody(q, { n: i + 1, sec }), q.o ? h('ol', { class: 'po' + optRow(q.o) }, q.o.map((o, k) => h('li', null, h('b', null, 'ABCD'[k] + ')'), h('span', null, M.optNodes(o))))) : h('p', { class: 'pw' }, 'Javob:', h('i')))]; })));
}
function keyNode(mt, sec) {
  const qs = sec.questions, mc = qs.map((q, i) => [q, i + 1]).filter(([q]) => q.answer), op = qs.map((q, i) => [q, i + 1]).filter(([q]) => q.accept);
  return h('div', { class: 'bk key' }, head(mt, 'Javoblar kaliti · faqat ustoz uchun'), h('div', { class: 'kt' }, mc.map(([q, n]) => h('span', null, h('b', null, n), h('i', null, q.answer)))),
    h('ol', { class: 'ko', start: op.length ? op[0][1] : 36 }, op.map(([q]) => h('li', null, q.accept.slice(0, 3).join(' / ')))),
    h('h2', null, 'Izohlar'), h('div', { class: 'bkc' }, qs.map((q, i) => h('div', { class: 'pw-y' }, h('b', null, `${i + 1}. ${q.answer || q.accept[0]}`), q.why ? String(q.why).split('\n').map((x) => h('p', null, x)) : null, q.ref ? h('small', null, q.ref) : null))));
}
function printMock(mt, sec) {
  const pre = gives(mt) ? '' : 'Tekshirish uchun nusxa · ';
  M.modal({ title: 'Chop etish', onClose: unprint, body: [h('p', { class: 'muted', style: 'margin-top:0' }, 'A4 qog‘oz. Chop etish oynasida «PDF sifatida saqlash» ni tanlasangiz, fayl bo‘lib saqlanadi.'),
    h('div', { class: 'stack' }, h('button', { class: 'btn block', id: 'prBook', onclick: () => toPrinter(bookNode(mt, sec), `${pre}${(S.info && S.info.brand) || 'DEMO-LAW'} · ${mt.title}`) }, icon('doc', 's'), 'Savollar kitobchasi'),
      h('button', { class: 'btn ghost block', id: 'prKey', onclick: () => toPrinter(keyNode(mt, sec), `${pre}${mt.title} · javoblar kaliti`) }, icon('key', 's'), 'Kalit va izohlar (ustoz uchun)'),
      h('a', { class: 'btn ghost block', href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, icon('down', 's'), 'Bo‘sh javoblar varaqasi (PDF)'))] });
}

M.on(/^t\/topshiriqlar$/, viewLibrary, 'teacher');
M.on(/^t\/material\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/, viewMaterial, 'teacher');
M.libGroups = (mats) => { const st = mats.filter((m) => m.role === 'study'), all = st.filter(isMock), mocks = all.length >= MANY ? all : [], drills = st.filter(isDrill); return { mocks, drills, rest: mats.filter((m) => !mocks.includes(m) && !drills.includes(m)) }; };
})();
