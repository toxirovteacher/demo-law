window.M = { build: 'bbd74d8972' };
/* DEMO-LAW · core: DOM helpers, icons, API, storage, queue, theme, sounds, router, page frame.
   Plain JS, no build step. Everything lives on window.M so the page scripts can share it. */
(function () {
'use strict';
const M = (window.M = window.M || {});
const CFG = Object.assign({ api: '', key: '' }, window.DEMOLAW || {}, window.DEMOLAW_TEST || {});
M.CFG = CFG;

/* ------------------------------------------------------------------ storage (one prefix) */
const P = 'demolaw.';
/* the sample class (demo.js) has its own sign-in and choices, in memory only; everything else on the device stays what it is */
const own = (k) => (M.demo && /^(t|tw|tgrp|tsort|rgrp|grp|test)$/.test(k) ? M.demo.mem : null);
const LS = {
  get(k) { const m = own(k); if (m) return m.has(k) ? m.get(k) : null; try { return localStorage.getItem(P + k); } catch (e) { return null; } },
  /* a full phone: first the kept answers ('kept:', only for speed), then the kept reviews of old mocks ('korib:') give way to everything else, an exam above all */
  set(k, v) { const m = own(k); if (m) { m.set(k, String(v)); return; } const put = () => { try { localStorage.setItem(P + k, v); return true; } catch (e) { return false; } }; const room = (p) => !k.startsWith(p) && (LS.keys(p).forEach((x) => LS.del(x)), put()); if (!put() && !k.startsWith('kept:')) room('kept:') || room('korib:'); },
  del(k) { const m = own(k); if (m) { m.delete(k); return; } try { localStorage.removeItem(P + k); } catch (e) {} },
  json(k, d) { try { const v = LS.get(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  put(k, v) { LS.set(k, JSON.stringify(v)); },
  keys(prefix) { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + prefix)) out.push(k.slice(P.length)); } } catch (e) {} return out; },
};
M.LS = LS;

/* ------------------------------------------------------------------ DOM */
/* a page of the cabinet; inside the sample class (demo.js) the same page of the sample */
M.at = (to) => (M.demo && typeof to === 'string' ? to.replace(/^#\/t(?=[/?]|$)/, '#/namuna') : to);
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'href') el.setAttribute(k, M.at(v));
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'html') el.innerHTML = v;
    else if (['checked', 'disabled', 'selected', 'muted', 'autoplay', 'hidden'].includes(k)) el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) { if (c == null || c === false) continue; el.append(c instanceof Node ? c : document.createTextNode(String(c))); }
  return el;
}
const fill = (el, ...kids) => { el.replaceChildren(...kids.flat(9).filter((k) => k != null && k !== false).map((k) => (k instanceof Node ? k : document.createTextNode(String(k))))); return el; };
const svgEl = (markup) => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstChild; };
Object.assign(M, { h, fill, svgEl });

/* line icons (24px grid, stroke) */
const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', map: '<path d="M9 4L3 6.5v13L9 17l6 3 6-2.5v-13L15 7z"/><path d="M9 4v13M15 7v13"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.6 4M16 6h3.5a3 3 0 0 1-3.6 4M12 13v4M8.5 20h7M9.5 17h5"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7.5h8M8 11h6"/>',
  cards: '<rect x="3" y="6" width="13" height="15" rx="2.2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>', pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.8 5 2.8-1.5-7.5"/>',
  flame: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.5 2.6-5.6 4.2-8.8.4 2 1.6 3.2 2.8 3.8.4-2.6 1.6-4.6 3.3-6.3.3 3.6 4.7 6 4.7 11.3 0 3.5-2.6 6.2-8.5 6.2z"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>', phone: '<path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
  send: '<path d="M21 3L3 10.5l7 3 3 7z"/><path d="M10 13.5L21 3"/>', pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/>',
  down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6a9 9 0 0 1 1.4-.1C18 5.9 21.5 12 21.5 12a17 17 0 0 1-3 3.6M6.5 7.6A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3a6.5 6.5 0 0 1 3.5 5.7"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2 1.2M17.8 15.3l2 1.2M4.2 16.5l2-1.2M17.8 8.7l2-1.2"/><circle cx="12" cy="12" r="7.2"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/>',
  doc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>', play: '<path d="M7 4.5v15l12.5-7.5z"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.6 6.5a8 8 0 0 1 0 11"/>', vib: '<rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M4.5 8v8M19.5 8v8M2 10v4M22 10v4"/>',
  out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', guest: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/><path d="M17.5 3.5l3 3M20.5 3.5l-3 3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>', minus: '<path d="M5 12h14"/>', textup: '<path d="M4 19l5-13 5 13M6 14h6M17 11V5M14 8h6"/>',
  textdn: '<path d="M4 19l5-13 5 13M6 14h6M14 8h6"/>', next: '<path d="M9 5l7 7-7 7"/>', upload: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  xbook: '<path d="M6.5 3.5H18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>',
  mark: '<path d="M4 20h4.5l10-10a2.6 2.6 0 0 0-3.7-3.7l-10 10z"/><path d="M13.5 7.5l3 3M3 22h18"/>', scale: '<path d="M12 4v16M8 20h8M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
};
const icon = (n, cls) => svgEl(`<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`);
M.icon = icon; M.ICONS = I;
/* the mark: double ring + scales (DEMO-LAW's own) */
const SCALES = (c, sw) => `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M50 36v30M41 70h18" stroke-width="${sw}"/><path d="M33 40h34" stroke-width="${sw}"/><path d="M37 40l-6 14M37 40l6 14M63 40l-6 14M63 40l6 14" stroke-width="${sw * 0.6}"/></g><circle cx="50" cy="33.5" r="2.6" fill="${c}"/><path d="M29.5 54a7.5 4.5 0 0 0 15 0zM55.5 54a7.5 4.5 0 0 0 15 0z" fill="${c}"/>`;
M.markSVG = (c = '#0E7C5A', ring2 = null) => `<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="${c}" stroke-width="5"/><circle cx="50" cy="50" r="37.5" fill="none" stroke="${ring2 || c}" stroke-width="1.8"/>${SCALES(c, 4)}</svg>`;
M.mark = (c, r2) => svgEl(M.markSVG(c, r2));
M.SCALES = SCALES;

/* ------------------------------------------------------------------ words + formats */
M.AREA = { 0: 'Mock imtihonlar', 1: 'Davlat va huquq nazariyasi asoslari', 2: 'Konstitutsiyaviy huquq asoslari', 3: 'Huquq sohalari' };
M.AREA_S = { 0: 'Mock', 1: 'Nazariya', 2: 'Konstitutsiyaviy huquq', 3: 'Huquq sohalari' };
M.KIND = { lesson: ['book', 'Dars'], cards: ['cards', 'Kartochkalar'], exercise: ['pen', 'Mashq'], mock: ['clock', 'Mock imtihon'] };
M.AVATARS = { a1: '🦁', a2: '🐯', a3: '🦊', a4: '🐼', a5: '🐨', a6: '🐸', a7: '🐧', a8: '🐬', a9: '🦒', a10: '🐢', a11: '🐝', a12: '🦋',
  g1: '🦉', g2: '🦅', g3: '🐆', g4: '🐉', g5: '🦄' };
M.GIFTS = [[3, 5, 'g1'], [7, 10, 'g2'], [14, 15, 'g3'], [30, 20, 'g4'], [60, 30, 'g5']];
M.LEVELS = [[0, 'Yangi', '#B7C4BE'], [50, 'Izlanuvchi', '#3DB47F'], [150, 'Bilimdon', '#1C9C9A'], [350, 'Huquq bilimdoni', '#2D7BC4'], [700, 'Ekspert', '#7A57C9'], [1200, 'Oltin daraja', '#E0A82E']];
M.level = (xp) => { let i = 0; for (let k = 0; k < M.LEVELS.length; k++) if (xp >= M.LEVELS[k][0]) i = k; const next = M.LEVELS[i + 1]; return { i, name: M.LEVELS[i][1], color: M.LEVELS[i][2], from: M.LEVELS[i][0], to: next ? next[0] : null }; };
/* readable text on a coloured badge: white or dark ink, whichever contrasts more */
M.inkOn = (hex) => { const c = String(hex).replace('#', ''); const L = (i) => { let v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const l = 0.2126 * L(0) + 0.7152 * L(2) + 0.0722 * L(4), dark = 0.0158; return (1.05) / (l + 0.05) >= (l + 0.05) / (dark + 0.05) ? '#fff' : '#10261E'; };
M.ava = (code, xp, cls) => h('span', { class: 'ava' + (cls ? ' ' + cls : ''), style: `--fr:${M.level(xp || 0).color}`, 'aria-hidden': 'true' }, M.AVATARS[code] || M.AVATARS.a1);
const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const pad = (n) => String(n).padStart(2, '0');
M.fmtCode = (c) => String(c || '').replace(/^(\d{3})(\d{3})$/, '$1 $2');
M.fmtDate = (d) => { if (!d) return ''; const x = new Date(d); if (isNaN(x)) { const [y, m, dd] = String(d).slice(0, 10).split('-'); return `${+dd}-${OY[+m - 1]}, ${y}`; } return `${x.getDate()}-${OY[x.getMonth()]}, ${x.getFullYear()}`; };
M.fmtTime = (d) => { const x = new Date(d); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };
M.ago = (d) => {
  if (!d) return 'hech kirmagan';
  const x = new Date(d), now = new Date(), s = (now - x) / 1000;
  if (s < 90) return 'hozirgina'; if (s < 3600) return `${Math.round(s / 60)} daqiqa oldin`;
  const day = (a) => new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime(), dd = Math.round((day(now) - day(x)) / 864e5);
  if (dd === 0) return 'bugun ' + M.fmtTime(x); if (dd === 1) return 'kecha ' + M.fmtTime(x); if (dd < 7) return `${dd} kun oldin`;
  return M.fmtDate(x);
};
M.today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
M.mmss = (s) => { s = Math.max(0, Math.round(s)); const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60; return (hh ? hh + ':' + pad(mm) : mm) + ':' + pad(ss); };
M.uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
/* answers are compared like the server does: lower case, no apostrophes/quotes, single spaces, no end marks */
M.norm = (t) => String(t || '').toLowerCase().replace(/[‘’ʻʼ`´'«»“”"]/g, '').replace(/\s+/g, ' ').replace(/^[ .,;:!?]+|[ .,;:!?]+$/g, '');
/* written answers: same rules as the database (sql/005): number words = digits, the unit may be left out or joined
   ("30yosh" = "30 yosh" = "30"), an explanation after the right number is fine, a different unit or number is not */
const NUM_U = { bir: 1, ikki: 2, uch: 3, tort: 4, besh: 5, olti: 6, yetti: 7, sakkiz: 8, toqqiz: 9 };
const NUM_D = { on: 10, yigirma: 20, ottiz: 30, qirq: 40, ellik: 50, oltmish: 60, yetmish: 70, sakson: 80, toqson: 90 };
M.numify = (t) => {
  const o = []; let acc = null; const flush = () => { if (acc !== null) { o.push(String(acc)); acc = null; } };
  for (const w of String(t || '').replace(/([0-9])([a-z])/g, '$1 $2').replace(/([a-z])([0-9])/g, '$1 $2').trim().split(/\s+/)) {
    if (!w) continue;
    if (w in NUM_D) { flush(); acc = NUM_D[w]; }
    else if (w in NUM_U) { if (acc !== null && acc >= 10 && acc <= 90 && acc % 10 === 0) { acc += NUM_U[w]; flush(); } else { flush(); acc = NUM_U[w]; } }
    else if (w === 'yuz') { if (acc !== null && acc >= 1 && acc <= 9) acc *= 100; else { flush(); acc = 100; } }
    else { flush(); o.push(w); }
  }
  flush(); return o.join(' ');
};
M.ansOk = (given, acc) => {
  const g = M.numify(M.norm(given)), a = M.numify(M.norm(acc));
  if (!g) return false; if (g === a) return true;
  const lead = /^([0-9]+(?:[.,:][0-9]+)?)/, all = /[0-9]+(?:[.,:][0-9]+)?/g;
  const ng = (g.match(lead) || [])[1], na = (a.match(lead) || [])[1];
  if (!ng || !na || (g.match(all) || []).length !== 1 || (a.match(all) || []).length !== 1) return false;
  const val = (s) => Number(s.replace(/[,:]/g, '.'));
  if (val(ng) !== val(na)) return false;
  const ug = (g.match(/^[^ ]+ ([^ ]+)/) || [])[1], ua = (a.match(/^[^ ]+ ([^ ]+)/) || [])[1];
  return !ua || !ug || ug.startsWith(ua);
};
M.tgUrl = (u) => 'https://t.me/' + u;
M.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------------------------------------------ feedback: toast, modal, confirm */
let toastTimer = null;
M.toast = (text, kind) => {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = h('div', { class: 'toast ' + (kind || ''), role: 'status' }, text);
  document.body.append(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), Math.max(kind === 'bad' ? 4400 : 2700, String(text).length * 75));
};
const openModals = [];
M.modal = ({ title, body, foot, full, onClose, cls, sheet }) => {
  let closed = false;
  const close = () => { if (closed) return; closed = true; back.remove(); const i = openModals.indexOf(api); if (i >= 0) openModals.splice(i, 1); document.body.style.overflow = openModals.length ? 'hidden' : ''; if (onClose) onClose(); };
  const mb = h('div', { class: 'mb' }, body);
  const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back && !full) close(); } },
    h('div', { class: 'modal' + (full ? ' full' : '') + (cls ? ' ' + cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '' },
      sheet ? h('div', { class: 'grab' }) : null,
      h('div', { class: 'mh' }, h('h2', null, title || ''), h('button', { class: 'xbtn', 'aria-label': 'Yopish', onclick: close }, '×')),
      mb, foot ? h('div', { class: 'mf' }, foot) : null));
  document.body.append(back); document.body.style.overflow = 'hidden';
  const api = { el: back, body: mb, close };
  openModals.push(api);
  return api;
};
M.closeModals = () => openModals.slice().forEach((m) => m.close());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openModals.length) openModals[openModals.length - 1].close(); });
/* the left button only closes the window. When the right one says «cancel», the left one may not say the same word */
M.confirm = (text, yes = 'Ha', danger = false, title = 'Tasdiqlang') => new Promise((res) => {
  let done = false;
  const m = M.modal({ title, cls: 'ask', body: h('p', { style: 'margin:4px 0 8px;font-size:16px' }, text),
    foot: [h('button', { class: 'btn ghost grow', onclick: () => { done = true; m.close(); res(false); } }, /bekor qilish$/i.test(yes) ? 'Yopish' : 'Bekor qilish'),
           h('button', { class: 'btn grow ' + (danger ? 'danger' : ''), onclick: () => { done = true; m.close(); res(true); } }, yes)],
    onClose: () => { if (!done) res(false); } });
});
M.busy = (btn, on, label) => {
  if (on) { btn.dataset.label = btn.textContent; btn.disabled = true; btn.replaceChildren(h('span', { class: 'spin' }), label || ''); }
  else { btn.disabled = false; btn.textContent = label || btn.dataset.label || ''; }
};
M.pwField = (attrs) => {
  const inp = h('input', Object.assign({ class: 'inp', type: 'password', style: 'padding-right:52px' }, attrs));
  const tog = h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Ko‘rsatish', style: 'position:absolute;right:4px;top:4px',
    onclick: () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; fill(tog, icon(show ? 'eyeoff' : 'eye')); inp.focus(); } }, icon('eye'));
  return { inp, el: h('div', { style: 'position:relative' }, inp, tog) };
};

/* ------------------------------------------------------------------ errors */
M.MSG = {
  auth: 'Sessiya tugagan. Qaytadan kiring.', net: 'Internet bilan bog‘lanib bo‘lmadi.', down: 'Platforma vaqtincha ishlamayapti. Birozdan so‘ng qayta urinib ko‘ring.',
  locked: 'Juda ko‘p urinish. 15 daqiqadan keyin qayta urinib ko‘ring.', bad_login: 'ID yoki parol noto‘g‘ri.',
  bad_code: 'Kod noto‘g‘ri.', claimed: 'Kabinet allaqachon sozlangan. Parol bilan kiring.', weak_password: 'Parol kamida 6 ta belgidan iborat bo‘lsin.',
  not_ready: 'Kabinet hali sozlanmagan.', bad_name: 'Ism-familiya 2–80 belgi, guruh nomi 40 belgigacha bo‘lsin.', bad_input: 'Ma’lumot noto‘g‘ri kiritildi.',
  bad_title: 'Nomi 2–80 belgi bo‘lsin.', bad_key: 'Javoblar kaliti 35 ta harfdan (A–D) iborat bo‘lsin.', bad_areas: 'Bo‘limlar 45 ta raqamdan (1–3) iborat bo‘lsin.',
  bad_open: 'Yozma javoblar ro‘yxati noto‘g‘ri.', not_found: 'Topilmadi (yashirilgan yoki o‘chirilgan bo‘lishi mumkin).', no_student: 'Bunday ID li o‘quvchi yo‘q.',
  pw_format: 'Parol 4–8 ta raqamdan iborat bo‘lsin.', pw_mismatch: 'Ikki marta yozilgan parol bir xil emas.', pw_easy: 'Bu parol juda oson (masalan 1111 yoki 1234). Boshqasini o‘ylang.',
  already_set: 'Bu ID uchun parol allaqachon yaratilgan. Parol bilan kiring.', set_password: 'Avval parol yarating.', guest_off: 'Mehmon sifatida kirish hozir yopiq.',
  guest_expired: 'Mehmon kirishining 3 kuni tugagan. Darsga yozilish uchun ustoz bilan bog‘laning.', phone_format: 'Telefon raqamini to‘liq yozing (9 ta raqam).',
  bad_id: 'ID 5 ta raqamdan iborat bo‘lsin (0 bilan boshlanmasin).', id_taken: 'Bu ID band. Boshqa ID yozing.', bad_steps: 'Qadamlar noto‘g‘ri tanlangan.',
  locked_step: 'Avval oldingi qadamni bajaring.', need_proof: 'Avval topshiriqni bajaring.', locked_avatar: 'Bu avatar hali ochilmagan.',
  bad_photo: 'Faqat JPG, PNG yoki WEBP rasm (600 KB gacha).', bad_tg: 'Telegram nomi 4–40 ta lotin harf, raqam yoki _ belgisidan iborat bo‘lsin.',
  bad_phone: 'Telefon raqami noto‘g‘ri.', id_space: 'Bo‘sh ID qolmadi.',
  blocked: 'Kabinetingiz yopilgan. Qayta ochish uchun platforma egasiga yozing.', old_link: 'Bu havola eskirgan. Platforma egasidan yangisini so‘rang.', owner_only: 'Buni faqat platforma egasi qila oladi.',
  not_checked: 'Bu material hali tekshirilmagan: o‘quvchilarga berilmaydi.', no_slip: 'Avval rozilik varaqalari imzolanganini belgilang.', no_own_id: 'ID raqamni platforma beradi: ro‘yxatda faqat ismlarni yozing.',
  old_code: 'Karta eskirgan. Ustozdan yangi kod so‘rang.', trial_full: 'Sinov o‘quvchilari 5 tadan oshmaydi.', demo: 'Bu namuna sinf: hech narsa saqlanmaydi.', paused: 'Savollar yangilanmoqda. Birozdan so‘ng yana oching.',
  /* plans and payment (addition 008) */
  read_only: 'Muddat tugagan: kabinet faqat o‘qish uchun ochiq.', plan_full: 'O‘quvchilar soni chegaraga yetdi.', not_in_trial: 'Bu material sinovga kirmaydi. U obuna bilan ochiladi.', shut: 'Bu topshiriq hozir yopiq. Ustozingizdan so‘rang.',
  closed: 'Hozir bu yopiq.', plan_small: 'Bu tarif faol o‘quvchilaringiz soniga yetmaydi.', too_early: 'Hozir to‘lash erta: muddat tugashiga 7 kun qolganda oching.', order_busy: 'To‘lov hozir o‘tkazilmoqda. Bir necha daqiqadan keyin qayta urinib ko‘ring.',
  busy: 'So‘rovlar juda ko‘p. Keyinroq urinib ko‘ring.', free: 'Kabinet bepul: to‘lov kerak emas.', code_old: 'Kod eskirgan. Yangisini oling.', no_offer: 'Davom etish uchun belgi qo‘ying.', phone_taken: 'Bu raqam bilan kabinet bor.', tg_taken: 'Bu Telegram hisobi boshqa kabinetga ulangan.',
  no_seller: 'Avval sotuvchi nomini yozing.', receipt_used: 'Bu chek raqami oldin yozilgan.', bad_amount: 'Summa buyurtmanikiga to‘g‘ri kelmaydi.', bad_date: 'Sanani tekshiring.', bad_receipt: 'Chek raqamini yozing: 3–60 belgi.', bad_reason: 'Sababni yozing: kamida 3 belgi.',
  ask_owner: 'Qolgan kunlaringiz hisobini sotuvchi bilan kelishing.', later_first: 'Avval keyingi to‘lovni bekor qiling yoki qaytaring: u shu to‘lovga suyangan.', order_said: 'Oldingi buyurtmaga «To‘ladim» degansiz. To‘lamagan bo‘lsangiz, avval «Hali to‘lamadim»ni bosing.',
  expired: 'Buyurtma muddati tugadi. To‘lamagan bo‘lsangiz, tarifni qaytadan tanlang. To‘lab bo‘lgan bo‘lsangiz, chekni sotuvchiga yuboring.',
  no_version: 'Avval «Oferta tahriri»ni yozing: ustozlar aynan shu tahrirni qabul qiladi.', bad_password: 'Parol noto‘g‘ri.',
  no_tg: 'Avval Sozlamalarda Telegramingizni yozing.', bad_prices: 'Uzunroq muddat qisqasidan qimmat, lekin oyma-oy to‘lashdan arzon yoki teng bo‘lsin.',
  bad_url: 'Havola https:// bilan boshlansin. Click havolasida faqat service_id va merchant_id bo‘lsin.',
};
/* a student never reads about plans: the teacher's class has run out, for the student the work is just closed */
const mild = (c) => ((c === 'read_only' || c === 'plan_full') && !/^#\/(t([/?]|$)|namuna)/.test(location.hash) ? 'shut' : c);
/* no answer, or not a sensible one. «No internet» is said only when the phone itself says so; else it is the server that is down or asleep */
const broke = (e) => !!e && (e.net || e.status >= 500 || e.pg === '57014' || /^PGRST/.test(e.pg || ''));
M.noNet = () => navigator.onLine === false;
M.away = (e) => (broke(e) ? (e.net && M.noNet() ? 'Internet yo‘q' : 'Platforma vaqtincha ishlamayapti') : '');
M.msgOf = (e) => { const t = M.MSG[mild(e && (e.code || e.message || e))]; return broke(e) && (!t || e.net) ? (e.net && M.noNet() ? M.MSG.net : M.MSG.down) : t || (e && e.message) || 'Xatolik yuz berdi.'; };

/* ------------------------------------------------------------------ API */
M.onAuthLost = () => {}; M.DEMO = 'namuna'; M.demo = null;
/* one question to the server: { text, j } or { err }. It never throws, and nothing else happens here */
const ask = async (fn, args) => {
  let r, t;
  try {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), 25000) : 0;   // a hung request counts as no connection
    try {
      r = await fetch(`${CFG.api}/rest/v1/rpc/${fn}`, { method: 'POST', signal: ac ? ac.signal : undefined,
        headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    } finally { clearTimeout(timer); }
    t = await r.text();
  } catch (e) { const err = new Error('net'); err.code = 'net'; err.net = true; return { err }; }
  let j = null; if (t) { try { j = JSON.parse(t); } catch (e) { j = null; } }
  if (r.ok) return { text: t, j };
  const m = (j && j.message) || ('HTTP ' + r.status), err = new Error(m); err.code = m; err.status = r.status; err.pg = (j && j.code) || ''; return { err };
};
/* ---- answers that are kept (docs/PROJECT.md → How the site stays fast). READS only look; every other question may change something.
   A student's own pages: on the device, under the student's ID, gone at sign-out. A teacher's pages: in memory only, gone with the page, and after every change. */
const READS = /^(app_info|whoami|landing_(photo|quiz)|teacher_door|signup_state|s_(check|home|profile|results|ranking|mock_best|material|laws?|law_\w+)|t_(overview|materials?|maps|students?|ranking|activity|guests|settings|tests|results|mock_report|plan)|o_(teachers|sales))$/;
const MINE = /^s_(home|profile|results|ranking|mock_best)$/, CLASS = /^(t_(overview|materials|maps|students?|ranking|activity|guests|settings|tests|results)|o_(teachers|sales))$/, WEEK = 7 * 864e5;
const memory = new Map(), flying = new Map(); let gen = 0;      // gen: goes up with every change, so an answer from before it is never kept
const keyOf = (fn, args) => fn + ' ' + JSON.stringify(args || {}), parse = (t) => { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const own1 = (fn, args) => MINE.test(fn) && Object.keys(args).length === 1 && !!args.p_token && args.p_token === LS.get('s') && !!M.meId();
const kept = {
  get(fn, args) {
    if (CLASS.test(fn)) return memory.get(keyOf(fn, args)) || null; if (!own1(fn, args)) return null;
    const v = LS.get(`kept:${M.meId()}:${fn}`), i = v ? v.indexOf(' ') : -1, at = +String(v).slice(0, i); return i > 0 && Date.now() - at < WEEK ? { at, text: v.slice(i + 1) } : null;
  },
  put(fn, args, text) { const at = Date.now(); if (CLASS.test(fn)) memory.set(keyOf(fn, args), { at, text }); else if (own1(fn, args) && text.length < 4e5) LS.set(`kept:${M.meId()}:${fn}`, at + ' ' + text); },
  del(fn, args) { memory.delete(keyOf(fn, args)); if (own1(fn, args)) LS.del(`kept:${M.meId()}:${fn}`); },
  wipe() { gen++; flying.clear(); memory.clear(); LS.keys('kept:').forEach((k) => LS.del(k)); },
};
/* something was changed here, or is being changed: what was known no longer counts. Opening a step (p_done: false) changes no number on any page */
const changed = (fn, args) => { if (fn === 's_mark' && args.p_done === false) return; gen++; flying.clear(); memory.clear(); run.replay = null; run.early.clear(); run.all.clear(); if (fn.startsWith('s_')) LS.keys('kept:').forEach((k) => LS.del(k)); else if (fn !== 'logout') LS.del('info'); };
/* the same question asked twice at once goes out once */
const share = (fn, args) => {
  const key = keyOf(fn, args), f = flying.get(key), side = M.demo, g = gen; if (f && f.side === side) return f.p;
  const p = ask(fn, args).then((x) => { if (flying.get(key) === me) flying.delete(key); if (!x.err && x.j != null && g === gen && M.demo === side) { if (fn === 'app_info') LS.set('info', x.text); else kept.put(fn, args, x.text); } return x; });
  const me = { p, side }; flying.set(key, me); return p;
};
/* the page that is being drawn: what it has asked, and what it was drawn with (the router fills it in) */
let run = { early: new Map(), all: new Map(), wait: [], replay: null, kept: false, live: false };
/* what a refusal means for the whole page */
const refused = (er, fn, crossed) => {
  if (er.code === 'auth' && !crossed) M.onAuthLost(fn);
  if (er.code === 'blocked' && location.hash.startsWith('#/t')) { M.S.tme = null; setTimeout(() => { if (M.closedPage) M.closedPage(); }, 0); }   // the class was closed while the page was open
};
/* An answer that arrives after somebody has gone into the sample class, or out of it, belongs to a page that is no longer
   there: it never comes back (the page that waits is gone). `keep`: the queue, which has to know what became of a sheet. */
M.rpc = async (fn, args = {}, keep = false) => {
  const side = M.demo, crossed = () => M.demo !== side, R = run;
  if (args && args.p_token === M.DEMO) return M.demoCall(fn, args);   // the sample class never reaches the server
  let p;
  if (!READS.test(fn)) { changed(fn, args); p = ask(fn, args).then((x) => { changed(fn, args); return x; }); }
  else {
    const key = keyOf(fn, args); p = (R.replay && R.replay.get(key)) || R.early.get(key) || share(fn, args); R.early.delete(key);
    if (R.live) {
      const k = R.kept ? kept.get(fn, args) : null; R.all.set(key, p);
      if (k) { R.wait.push({ fn, args, was: k.text, p }); const j = parse(k.text); if (j && typeof j === 'object') j._at = k.at; return j; }
    }
  }
  const x = await p; if (crossed() && !keep) return new Promise(() => {});
  if (x.err) { refused(x.err, fn, crossed()); throw x.err; }
  const j = 'j' in x ? x.j : parse(x.text); delete x.j; return j;      // everybody gets an own copy: pages write into it
};
/* asked now, needed in a moment: the page itself takes the answer */
M.ahead = (fn, args) => { const key = keyOf(fn, args); if (args.p_token !== M.DEMO && run.live && !run.replay && !run.early.has(key) && !(run.kept && kept.get(fn, args))) run.early.set(key, share(fn, args)); };
M.keptHome = () => { const k = M.demo ? null : kept.get('s_home', { p_token: M.sTok() }); return k && parse(k.text); };
M.S = { info: null, me: null, home: null, tme: null };
M.tTok = () => LS.get('t'); M.sTok = () => LS.get('s');
M.many = () => !!(M.S.info && M.S.info.v >= 7);                                 // is there more than one class at all?
M.isOwner = () => !!(M.many() && !M.demo && M.S.tme && M.S.tme.owner);           // the owner of the platform: an own page (#/owner), no class in the menu
M.invited = () => !!(M.S.tme && M.S.tme.no != null && !M.S.tme.owner);
M.canJoin = () => !!(M.sale() && M.sale().bot);      // signing up alone needs the bot; without it a teacher writes to the owner
M.sale = () => { const i = M.S.info; return i && i.v >= 8 && i.sale && i.sale.open ? i.sale : null; };      // what the front pages may offer; null = the door is shut
M.siteBase = () => location.origin + location.pathname.replace(/[^/]*$/, '');
M.copy = async (text, said) => { try { await navigator.clipboard.writeText(text); M.toast(said || 'Nusxalandi', 'ok'); } catch (e) { prompt('Nusxalang:', text); } };

/* Who is it? A phone or computer is often shared, so everything that waits or belongs to an exam carries its owner:
   's:<ID>' a student, 't' the owner of the platform, 't:<no>' another teacher, null = not known (yet): then nothing is sent. */
M.meId = () => (LS.json('me', null) || {}).id || (M.S.me && M.S.me.id) || '';      // what is stored comes first: another tab may have signed somebody else in, and the sign-in that is sent is the stored one
M.who = (role) => {
  if (role === 's') return M.sTok() && M.meId() ? 's:' + M.meId() : null;
  const t = M.S.tme; return M.tTok() && t && t.role === 'teacher' ? (t.no == null || t.owner ? 't' : 't:' + t.no) : null;
};
M.exKey = (kind, ...rest) => [kind, M.meId() || '?', ...rest].join(':');   // 'mock:10001:mock-3:mock'
M.revKey = (id) => `review:${M.who('t') || 't'}:${id}`;
/* another person on this device: nothing of the last one stays in memory */
M.forget = () => { const S = M.S; kept.wipe(); meP = null; S.home = null; S.left = null; S.addKeep = null; S.students = S.tests = null; S.results = {}; S.mat = {}; for (const k of ['tgrp', 'tsort', 'rgrp', 'grp', 'test']) LS.del(k); };
/* not a refusal: no connection, a slow or busy server, a sign-in that ran out, material that is paused, a class that has to be paid. The same thing sent later will go through. */
/* what a student reads on material nobody has approved: in the owner's class the teacher checks it, in other classes a lawyer has to */
M.UNCHECKED = 'Savollar hali huquqshunos tomonidan tasdiqlanmagan';
M.draftSay = (own) => (M.S.home && M.S.home.invited ? M.UNCHECKED : own);
M.later = (e) => !!e && (e.net || e.code === 'auth' || e.code === 'locked' || e.code === 'paused' || e.code === 'read_only' || e.code === 'plan_full' || e.status >= 500 || e.status === 408 || e.status === 429 || e.pg === '57014' || /^PGRST/.test(e.pg || ''));

/* results queue: stored until the server confirms (attempts, mock papers, scanned sheets) */
let sending = null;
M.Q = {
  all() { return LS.json('queue', []); }, put(l) { LS.put('queue', l); },
  role: (fn) => (fn.startsWith('t_') ? 't' : 's'), tok: (fn) => (fn.startsWith('t_') ? M.tTok() : M.sTok()),
  mine(fn) { const me = M.who(M.Q.role(fn)); return M.Q.all().filter((x) => x.fn === fn && me && x.who === me); },
  add(fn, args, key, who) { who = who || M.who(M.Q.role(fn)) || '?'; const l = M.Q.all().filter((x) => !(key && x.key === key && x.who === who)); l.push({ qid: M.uuid(), fn, args, key: key || null, at: Date.now(), who }); M.Q.put(l); },
  del(qid) { M.Q.put(M.Q.all().filter((x) => x.qid !== qid)); },
  flush() { return sending || (sending = M.Q.run().then((n) => { if (n) setTimeout(() => window.dispatchEvent(new Event('demolaw-sent')), 0); return n; }).finally(() => { sending = null; })); },
  async run() {
    if (M.demo || !M.Q.all().length) return 0;   // inside the sample class nothing is sent: it goes out after leaving it
    if (M.tTok() && !M.S.tme && M.Q.all().some((x) => x.fn.startsWith('t_'))) { try { const w = await M.rpc('whoami', { p_token: M.tTok() }, true); if (M.demo) return 0; if (w && w.role === 'teacher') M.S.tme = w; } catch (e) { /* not known yet: nothing goes out */ } }
    let sent = 0, lost = 0;
    for (const it of M.Q.all()) {
      if (M.demo) break;
      const tok = M.Q.tok(it.fn); if (it.err || !tok || it.who !== M.who(M.Q.role(it.fn))) continue;
      try { await M.rpc(it.fn, Object.assign({}, it.args, { p_token: tok }), true); M.Q.del(it.qid); sent++; }
      catch (e) {
        if (M.later(e)) { if (e.net || e.code === 'auth') break; continue; }
        /* refused for good: a sheet stays listed with the reason, the teacher decides; a pupil's exercise is dropped, with a word about it */
        if (it.fn.startsWith('t_')) M.Q.put(M.Q.all().map((x) => (x.qid === it.qid ? Object.assign({}, x, { err: e.code || e.message }) : x))); else { M.Q.del(it.qid); lost++; }
      }
    }
    if (lost) setTimeout(() => M.toast(`${lost > 1 ? lost + ' ta mashq' : 'Mashq'} natijasi qabul qilinmadi: topshiriq yopilgan bo‘lishi mumkin. Ustozingizga ayting.`, 'bad'), 50);      // after «sent», which would cover it
    return sent;
  },
  /* exercise results from before they carried their student: ask each student once, never guess */
  async claim() {
    const me = M.meId(), l = M.Q.all().filter((x) => x.who === '?' && !x.fn.startsWith('t_') && !(x.no || []).includes(me)); if (!me || !l.length) return;
    const yes = await M.confirm(`Bu telefonda yuborilmagan ${l.length} ta mashq natijasi bor. Ular siznikimi?`, 'Ha, meniki', false, 'Yuborilmagan natija'), ids = l.map((x) => x.qid);
    M.Q.put(M.Q.all().map((x) => (ids.includes(x.qid) ? Object.assign({}, x, yes ? { who: 's:' + me } : { no: (x.no || []).concat(me) }) : x))); if (yes) M.Q.flush();
  },
  /* try now; keep it when it can go through later */
  async send(fn, args, key) {
    const who = M.who(M.Q.role(fn));   // asked first: a sign-in that ran out is forgotten right away
    try { return { ok: true, r: await M.rpc(fn, Object.assign({}, args, { p_token: M.Q.tok(fn) }), true) }; }
    catch (e) { if (M.later(e)) { M.Q.add(fn, args, key, who); return { ok: false, queued: true, net: !!e.net, code: e.code }; } throw e; }
  },
};
M.notSent = (out, where) => (mild(out.code) === 'read_only' ? `Muddat tugagan: natija ${where || ''}saqlandi, to‘lovdan keyin yuboriladi.` : `${out.net ? M.away(out) : 'Hozir yuborilmadi'} — natija ${where || ''}saqlandi, keyin yuboriladi.`);
/* once per device: things stored before they carried an owner */
(function () {
  if (LS.get('dev') === '2') return;
  const me = M.sTok() ? M.meId() : '', old = (p) => LS.keys(p).filter((k) => !/^\w+:([1-9]\d{4}|\?|t(:\d+)?):/.test(k)), move = (k, to) => { const v = LS.get(k); LS.del(k); if (to && v != null) LS.set(to, v); };
  M.Q.put(M.Q.all().map((x) => Object.assign({ qid: M.uuid() }, x, { who: x.who || (x.fn.startsWith('t_') ? 't' : me ? 's:' + me : '?') })));
  if (!me) for (const k of old('mock:')) { const r = LS.json(k, null), to = 'mockpend:?' + k.slice(4); if (r && r.start && (r.answers || []).some((x) => String(x || '').trim()) && !LS.get(to) && !LS.get('mockpend' + k.slice(4))) LS.put(to, { id: r.id, answers: r.answers, secs: 5400 }); }      // begun, nobody signed in: kept as finished, its student is asked too
  for (const p of ['mock:', 'mocklast:', 'open:']) for (const k of old(p)) move(k, me ? p + me + k.slice(p.length - 1) : null);
  for (const k of old('mockpend:')) move(k, 'mockpend:?' + k.slice(8));   // a finished exam: its student is asked
  for (const k of old('review:')) move(k, 'review:t' + k.slice(6));
  LS.set('dev', '2');
})();
window.addEventListener('online', async () => { const n = await M.Q.flush(); if (n) M.toast(`${n} ta saqlanmagan natija yuborildi`, 'ok'); });

/* ------------------------------------------------------------------ theme (follows the phone on first visit) */
M.theme = () => LS.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
M.applyTheme = () => { document.documentElement.dataset.theme = M.theme(); const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = M.theme() === 'dark' ? '#0C1613' : '#EEF3F0'; };
M.toggleTheme = () => { LS.set('theme', M.theme() === 'dark' ? 'light' : 'dark'); M.applyTheme(); M.snd('toggle'); M.route(true); };
M.themeBtn = () => h('button', { class: 'iconbtn', 'aria-label': M.theme() === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim', title: 'Rejim', onclick: M.toggleTheme }, icon(M.theme() === 'dark' ? 'sun' : 'moon'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!LS.get('theme')) { M.applyTheme(); } });
M.applyTheme();

/* ------------------------------------------------------------------ sounds (WebAudio, 10 short cues) + vibration */
const SND = {
  tap: [[660, .05, 'sine', .07]], ok: [[660, .09, 'sine', .12], [990, .15, 'sine', .12, .08]], no: [[230, .16, 'triangle', .12], [170, .22, 'triangle', .1, .12]],
  done: [[523, .1, 'sine', .11], [659, .1, 'sine', .11, .1], [784, .2, 'sine', .12, .2]], xp: [[1046, .06, 'square', .04], [1318, .14, 'square', .045, .06]],
  open: [[440, .07, 'sine', .06], [660, .08, 'sine', .06, .05]], lock: [[140, .14, 'sawtooth', .05], [110, .14, 'sawtooth', .05, .09]],
  cert: [[523, .12, 'triangle', .11], [659, .12, 'triangle', .11, .12], [784, .12, 'triangle', .11, .24], [1046, .45, 'triangle', .12, .36]],
  streak: [[880, .08, 'sine', .09], [1175, .08, 'sine', .09, .07], [1568, .18, 'sine', .1, .14]], toggle: [[520, .035, 'square', .03]],
};
let actx = null;
M.sndOn = () => LS.get('snd') !== '0'; M.vibOn = () => LS.get('vib') !== '0';
M.snd = (name) => {
  if (!M.sndOn() || !SND[name]) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + .01;
    for (const [f, d, type, g, dl] of SND[name]) {
      const o = actx.createOscillator(), gn = actx.createGain(), t = t0 + (dl || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g || .1, t + .012); gn.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(gn).connect(actx.destination); o.start(t); o.stop(t + d + .02);
    }
  } catch (e) {}
};
M.vib = (p) => { if (M.vibOn() && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
M.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
M.confetti = () => {
  if (M.reduced()) return;
  const c = h('canvas', { class: 'confetti' }), x = c.getContext('2d'), W = c.width = innerWidth * (devicePixelRatio || 1), H = c.height = innerHeight * (devicePixelRatio || 1);
  document.body.append(c);
  const cols = ['#0E7C5A', '#2FBF8A', '#E7B33A', '#F06A6A', '#2D7BC4', '#7A57C9'], ps = [];
  for (let i = 0; i < 150; i++) ps.push({ x: W / 2 + (Math.random() - .5) * W * .2, y: H * .45, vx: (Math.random() - .5) * W * .022, vy: -Math.random() * H * .02 - H * .006, s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
  let t = 0;
  const step = () => {
    t++; x.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += H * .00055; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - t / 110); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (t < 110) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
};
M.xpFly = (n) => { const el = h('div', { class: 'xpfly' }, `+${n} km`); document.body.append(el); setTimeout(() => el.remove(), 1500); };
M.celebrate = (gain, big) => { if (gain > 0) { M.xpFly(gain); M.snd(big ? 'cert' : 'done'); setTimeout(() => M.snd('xp'), 260); M.vib(big ? [40, 60, 40, 60, 90] : [30, 40, 50]); M.confetti(); } };

/* ------------------------------------------------------------------ page frame */
let calm = null;      // a page that is loaded anew: what stands on it stays until the new data has come (M.again)
const app = () => document.getElementById('app');
M.page = ({ title, sub, back, tabs, cls, actions } = {}) => {
  const root = app(); root.replaceChildren();
  const top = h('header', { class: 'top' },
    back ? h('button', { class: 'iconbtn', 'aria-label': 'Orqaga', onclick: () => { M.snd('tap'); if (typeof back === 'function') back(); else location.hash = M.at(back); } }, icon('back'))
         : h('a', { class: 'logo', href: '#/', 'aria-label': 'Bosh sahifa', style: 'padding-left:4px' }, M.mark()),
    h('div', { class: 'ttl' }, title || '', sub ? h('small', null, sub) : null),
    actions || null, M.themeBtn());
  const main = h('main', { class: (cls || '') + (tabs === 'student' ? ' withtabs' : '') + (calm ? '' : ' fade'), id: 'main' });
  root.append(top);
  if (tabs === 'teacher') { root.append(M.teacherNav()); const line = M.planBar && M.planBar(); if (line) root.append(line); }
  root.append(main);
  if (tabs === 'student') root.append(M.studentTabs());
  return main;
};
M.studentTabs = () => {
  const cur = location.hash.replace(/^#\/?/, '');
  const t = (path, ic, label, on) => h('a', { href: '#/' + path, class: on ? 'on' : '', onclick: (e) => { M.snd('tap'); if (here() === path) { e.preventDefault(); window.scrollTo(0, 0); M.again(true); } } }, icon(ic), label);      // the open tab: what is new
  return h('nav', { class: 'tabbar', 'aria-label': 'Bo‘limlar' },
    t('s', 'map', 'Topshiriqlar', cur === 's' || cur.startsWith('s/map') || cur.startsWith('s/mocklar')), t('s/tahlil', 'chart', 'Tahlil', cur.startsWith('s/tahlil') || cur.startsWith('s/xatolar')),
    t('s/reyting', 'trophy', 'Reyting', cur === 's/reyting'), t('s/profil', 'user', 'Profil', cur.startsWith('s/profil')));
};
/* press feedback on phones: iOS Safari shows :active only when the page listens to touches */
document.addEventListener('touchstart', () => {}, { passive: true });
M.teacherNav = () => {
  if (M.demo) return M.demoNav();
  const cur = location.hash.replace(/^#\/?/, '');
  const own = M.isOwner(), inClass = own && /^t\/(sinfim|oquvchi|reyting|faollik|mehmonlar|qogoz|skaner|natijalar|testlar)/.test(cur);      // the owner's old class keeps its own menu, behind Sozlamalar
  const T = own && !inClass ? [['owner', 'users', 'Ustozlar'], ['t/savdo', 'chart', 'Savdo'], ['t/topshiriqlar', 'layers', 'Materiallar'], ['t/sozlamalar', 'gear', 'Sozlamalar']].filter(([p]) => p !== 't/savdo' || M.S.info.v >= 8) : [...(own ? [['owner', 'back', 'Boshqaruv']] : []), [own ? 't/sinfim' : 't', 'grid', 'Umumiy'], ['t/oquvchilar', 'users', 'O‘quvchilar'], ['t/topshiriqlar', 'layers', 'Topshiriqlar'], ['t/reyting', 'trophy', 'Reyting'],
    ['t/faollik', 'activity', 'Faollik'], ['t/mehmonlar', 'guest', 'Mehmonlar'], ['t/qogoz', 'scan', 'Qog‘oz test'], ['t/sozlamalar', 'gear', 'Sozlamalar']].filter(([p]) => p !== 't/mehmonlar' || !M.invited());
  const on = (p) => (p === 't' ? cur === 't' || cur.startsWith('t/k/') : cur === p || cur.startsWith(p + '/') || (p === 't/oquvchilar' && cur.startsWith('t/oquvchi/')) || (p === 't/topshiriqlar' && cur.startsWith('t/material/')) || (p === 'owner' && !inClass && cur.startsWith('t/ustozlar')) || (!own && p === 't/sozlamalar' && /^t\/(ustozlar|obuna|savdo)/.test(cur)) || (p === 't/qogoz' && /^t\/(skaner|natijalar|testlar)/.test(cur)));
  const nav = h('nav', { class: 'tnav' + (own && !inClass ? ' four' : ''), 'aria-label': own ? 'Bo‘limlar' : 'Kabinet bo‘limlari' }, T.map(([p, ic, l]) => h('a', { href: '#/' + p, class: on(p) ? 'on' : '' }, icon(ic), l)));
  setTimeout(() => { const a = nav.querySelector('.on'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  return nav;
};
M.loading = (main) => fill(main, calm || h('div', { class: 'card center', style: 'padding:40px' }, h('span', { class: 'spin dark' })));
/* a page asks a second thing that may only change what stands above the rest: waited for a moment, so that nothing jumps */
M.beside = (p, ms = 400) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ms))]);
const retry = (same) => { if (stale) return location.reload(); if (M.S.info && M.S.info.none) M.S.info = null; return M.route(same); };      // asked once more too: what the platform says about itself
M.offline = () => {
  const off = M.noNet(), t = M.away({ net: true }), main = M.page({ title: off ? t : 'DEMO-LAW', back: '#/' });
  main.append(h('div', { class: 'card center', style: 'padding:30px 18px' }, h('h2', null, t), h('p', { class: 'muted' }, off ? 'Sahifani ochish uchun internet kerak. Ulanib, qayta urinib ko‘ring.' : 'Birozdan so‘ng qayta urinib ko‘ring. Boshqa saytlar ham ochilmasa, internetni tekshiring.'),
    h('button', { class: 'btn', onclick: () => retry() }, icon('refresh'), 'Qayta urinish')));
};

/* ------------------------------------------------------------------ router */
const ROUTES = [];
M.on = (re, fn, guard) => ROUTES.push({ re, fn, guard });
let seq = 0, lastPath = null, shelf = '';
const here = () => location.hash.replace(/^#\/?/, '').replace(/\?.*$/, '');
/* the page that is open, once more: no spinner, and it stays when nothing comes (`say`: with a word about it) */
M.again = (say) => { if (M.S.home) M.S.home._at = 0; return M.route(true, say ? 'say' : 'still'); };
/* may this page of a student be drawn again by itself? Only while it is the open one, never under an open window or a hand that types */
const idle = (path) => here() === path && lastPath === path && !!M.sTok() && !openModals.length && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
M.news = (...paths) => { if (paths.some(idle)) M.again(); };
/* back to the phone: a student's home older than a minute brings its news by itself */
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !idle('s')) return;
  if (!M.S.home || Date.now() - M.S.home._at > 60000) M.again();
});
/* What a page asks, so that it can be asked at the same moment as «who is it?» (ask: a list of [question, more than the token]).
   keep: a page that may stand on kept answers until the new ones come. front: seen at once, before the platform has said anything about itself. form: may be drawn with what the platform said last time. self: asks about the platform by itself.
   Every page behind a sign-in stands here (s: a student, t: a teacher); an address that does not, opens the landing page.
   Never keep: a page of an exam, a task or its map, a certificate, money, or a form with settings in it. */
const ver = () => (M.S.info || LS.json('info', null) || {}).v || 99;      // not known yet: the newest is the likely one
const some = (...l) => () => l.filter(Boolean).map((x) => (Array.isArray(x) ? x : [x]));
const PAGES = [
  { re: /^$/, front: 1 }, { re: /^ustozlar$/, front: 1 }, { re: /^oquvchilar$/, front: 1 }, { re: /^qollanma$/, front: 1 }, { re: /^(kirish|qonunlar)$/, form: 1 }, { re: /^ustoz$/, self: 1 },
  { re: /^owner$/, if: () => !!M.tTok(), keep: 1, ask: () => (LS.get('tw') ? [] : [['o_teachers'], ...(ver() >= 8 ? [['o_sales']] : [])]) }, { re: /^owner$/, self: 1 },
  { re: /^s$/, keep: 1, ask: some('s_home', 's_profile', 's_mock_best') }, { re: /^s\/tahlil$/, keep: 1, ask: some('s_home', 's_profile', 's_results') }, { re: /^s\/reyting$/, keep: 1, ask: some('s_ranking') },
  { re: /^s\/profil$/, keep: 1, ask: some('s_home', 's_profile') }, { re: /^s\/mocklar$/, keep: 1, ask: some('s_home', 's_profile', 's_mock_best') }, { re: /^s\/qogoz$/, keep: 1, ask: some('s_results') },
  { re: /^s\/xatolar$/ }, { re: /^s\/((map|sert)\/[0-9a-f-]{36}|ish\/[^/]+\/[^/]+)$/, ask: some('s_home') }, { re: /^s\/o\/([0-9a-f-]{36})\/(\d+)$/, ask: (p, map, i) => { const m = M.stepGuess(map, +i); return [['s_home']].concat(m ? [['s_material', { p_material: m }]] : []); } },
  { re: /^t$/, keep: 1, ask: () => [['t_overview']].concat(LS.get('tw') ? [] : [['t_materials']], !LS.get('tw') && ver() >= 7 ? [['o_teachers']] : [], !LS.get('tw') && ver() >= 8 ? [['o_sales']] : []) },      // tw: this device belongs to a teacher who was invited; the owner asks more
  { re: /^t\/sinfim$/, keep: 1, ask: some('t_overview', 't_materials') },
  { re: /^t\/oquvchilar$/, keep: 1, ask: some('t_students') }, { re: /^t\/oquvchi\/([1-9]\d{4})$/, keep: 1, ask: (p, id) => [['t_student', { p_id: id }]].concat(LS.get('tw') ? [['t_materials']] : []) },
  { re: /^t\/topshiriqlar$/, keep: 1, ask: some('t_materials', 't_maps', 't_students') }, { re: /^t\/reyting$/, keep: 1, ask: () => [['t_students']].concat(LS.get('rgrp') != null ? [['t_ranking', { p_group: LS.get('rgrp') }]] : []) },
  { re: /^t\/faollik$/, keep: 1, ask: some('t_activity') }, { re: /^t\/mehmonlar$/, keep: 1, ask: () => (LS.get('tw') ? [] : [['t_guests'], ['t_settings']]) }, { re: /^t\/sozlamalar$/, ask: some('t_settings') }, { re: /^t\/ustozlar(\/\d+)?$/, ask: some('o_teachers') }, { re: /^t\/(obuna|ulash|savdo|savdo\/\d+|material\/[a-z0-9-]+(\/[a-z0-9-]+)?)$/ },
  { re: /^t\/(qogoz|natijalar|skaner|testlar)$/, ask: some('t_tests', 't_students') },
];
/* the step somebody opens: its material is asked together with the home page when the last home page says so. Only a guess: what is open is decided by the new answer, and the server refuses what is closed */
M.stepGuess = (map, i) => { const d = M.S.home || M.keptHome(), m = d && d.maps.find((x) => x.id === map), s = m && m.steps[i]; return s && i <= M.nextStep(m) ? s.m : null; };

/* the part for teachers (js/ustoz.js: cabinet, owner, plans, papers, library, scanner, sample class) comes when such a page is opened; for somebody signed in as a teacher ahead of time */
const PART = /^(t|namuna|ustoz)(\/|$)|^(owner|boshlash|tiklash|oferta|kelishuv|maxfiylik|narxlar)$/;
let part = null, stale = false; M.partIn = false;
M.need = () => {
  if (M.partIn) return Promise.resolve();
  const at = document.querySelector('meta[name=ustoz]'); if (!at) { M.partIn = true; return Promise.resolve(); }
  return part || (part = new Promise((ok, no) => {
    const fail = (stale) => { el.remove(); part = null; const e = new Error('net'); e.code = 'net'; e.net = true; e.stale = stale; no(e); }, el = document.createElement('script');
    el.src = at.content; el.onload = () => { if (!M.partIn) return fail(true); try { sessionStorage.removeItem('demolaw.anew'); } catch (e) { /* no matter */ } ok(); }; el.onerror = () => fail(false); document.head.append(el);
  }));
};
/* it did not come. When a new version was published meanwhile, the file no longer fits this page: the page is loaded anew, once */
const noPart = (e) => { if (e.stale) { stale = true; try { if (!sessionStorage.getItem('demolaw.anew')) { sessionStorage.setItem('demolaw.anew', '1'); location.reload(); return; } } catch (x) { /* then the button */ } } M.offline(); };

/* what the platform says about itself: kept on the device, asked again at every visit */
const NOTHING = (wait) => ({ brand: 'DEMO-LAW', ready: true, counts: {}, materials: [], none: true, wait });      // wait: the answer is on its way, so a page leaves room for what it will say
let infoP = null, infoGen = -1, infoText = '';
const freshInfo = () => {
  if (infoP && infoGen === gen) return infoP; infoGen = gen;
  const p = infoP = share('app_info', {}).then((x) => { if (infoP !== p) return; infoP = null; if (!x.text || !parse(x.text)) { if (!M.S.info || M.S.info.wait) { M.S.info = NOTHING(); infoText = '?'; } return; } M.S.info = parse(x.text); infoText = x.text; });
  return p;
};
/* who it is, as the server says. true = go on */
let meP = null;
const isTeacher = (x) => {
  const err = x.err, S = M.S; if (err && err.code !== 'auth' && M.later(err)) { M.offline(); return false; }
  S.tme = err ? null : parse(x.text); if (S.tme && S.tme.role === 'teacher') return true;
  LS.del('t'); S.tme = null; location.hash = '#/ustoz'; return false;
};
const isStudent = (x) => {
  const err = x.err, S = M.S; let who = err ? null : parse(x.text);
  if (err && err.code !== 'auth' && M.later(err)) { who = LS.json('me', null); if (!who) { M.offline(); return false; } }
  S.me = who; if (!who || who.role !== 'student') { LS.del('s'); S.me = null; kept.wipe(); location.hash = '#/kirish'; return false; }
  LS.put('me', who); M.Q.flush(); return true;
};
const sameMe = (a, b) => ['id', 'name', 'group', 'kind'].every((k) => (a || {})[k] === (b || {})[k]);

/* has somebody done something on the page since it was drawn? Then it is not drawn again under their hands: a button says that there is news */
let touched = false;
for (const ev of ['click', 'input']) document.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest('#main')) touched = true; }, true);
const busyNow = () => { const a = document.activeElement; return openModals.length > 0 || touched || (!!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !!a.closest('#main')); };
const pill = (go) => { document.querySelectorAll('.newpill').forEach((x) => x.remove()); if (go) document.body.append(h('button', { class: 'newpill', type: 'button', onclick: go }, icon('refresh', 's'), 'Yangi ma’lumot bor. Ko‘rsatish')); };

/* The page stands on kept answers (or was drawn before the platform had said anything); the new ones have been asked at the same time.
   All the same: nothing happens. Something else: the page is drawn again in its place, in one go. A refusal: as if it had been opened now. No answer: it stays, with a word about it. */
const settle = async (R, view) => {
  if (R.info && R.front) {
    await R.info.p; if (R !== run || infoText === R.info.was) return;
    const go = () => { if (R !== run) return; if (openModals.length || document.querySelector('.lp-menu, .zoom')) setTimeout(go, 400); else M.frontAgain(view); }; go(); return;
  }
  const l = await Promise.all(R.wait.map(async (w) => Object.assign({ x: await w.p }, w))); if (R.info) await R.info.p; const me = R.me && !(await R.me.p).err ? !sameMe(R.me.was, M.S.me) : false;
  if (R !== run || (R.me && !M.S.me)) return;
  const bad = l.filter((w) => w.x.err), no = bad.find((w) => !broke(w.x.err));
  if (no) { const c = no.x.err.code; if (c === 'auth' || c === 'blocked') return refused(no.x.err, no.fn, false); kept.del(no.fn, no.args); return M.route(true, '', R); }
  if (bad.length) { R.old = true; M.toast(`${M.away(bad[0].x.err)}. Oxirgi ma’lumot ko‘rsatilmoqda.`); return; }
  if (M.S.home && l.some((w) => w.fn === 's_home' && w.x.text === w.was)) M.S.home._at = Date.now();
  if (!me && !(R.info && infoText !== R.info.was) && !l.some((w) => w.x.text !== w.was)) return;
  const go = () => { if (M.S.home) M.S.home._at = 0; M.route(true, 'still', R); };
  if (R.form && !touched) {      // the sign-in page: the cursor in the empty field is no reason to hide a tab «Mehmon» that has come meanwhile
    const id = document.querySelector('#main #sid'), had = parse(R.info ? R.info.was : ''); if (id && id.value === (LS.get('lastid') || '') && !openModals.length && had && !!had.guests !== !!(M.S.info || {}).guests) return go();
  }
  if (busyNow()) { if (!R.form) pill(go); } else go();
};
window.addEventListener('online', () => { if (run.old && !busyNow()) M.again(); });

M.route = async (same, quiet, replay) => {
  const my = ++seq, S = M.S, R = run = { replay: replay ? replay.all : null, early: new Map(), all: new Map(), wait: [], kept: false, live: true };
  if (M.stopAll) M.stopAll();
  M.closeModals(); pill(); touched = false;
  let path = here(), come = PART.test(path) && !M.partIn ? M.need().then(() => null, (e) => e) : null;
  if (come) { const seen = document.querySelector('#app > main, #app > .lp'); if (seen) setTimeout(() => { if (my === seq && !M.partIn && seen.isConnected) app().replaceChildren(h('div', { style: 'min-height:100vh;display:grid;place-items:center' }, h('span', { class: 'spin dark' }))); }, 300); }      // a click is answered, also when the part comes slowly
  const partCame = async () => { const e = await come; come = null; if (my !== seq) return false; if (e) noPart(e); return !e; };
  if (come && /^namuna/.test(path) && !(await partCame())) return;
  if (M.demoSwitch) M.demoSwitch(/^namuna(\/|$)/.test(path)); if (M.demo) { path = path.replace(/^namuna/, 't'); if (!M.demoHas(path)) { location.replace('#/namuna'); return; } }
  const pg = (!M.demo && PAGES.find((x) => x.re.test(path) && (!x.if || x.if()))) || {}, role = M.demo ? 't' : pg.re && /^[st](\/|$)/.test(path) ? path[0] : path === 'owner' && M.tTok() ? 't' : '';
  if (S.me && M.sTok() && S.me.id !== M.meId()) { M.forget(); S.me = null; }      // somebody else signed in in another tab: this one goes on as them
  const tok = role === 't' ? M.tTok() : role ? M.sTok() : '';
  if (role && !tok) { location.hash = role === 't' ? M.doorOf() : '#/kirish'; return; }
  R.front = pg.front; R.form = pg.form; const fast = !!pg.keep && !quiet && !replay;
  /* everything that is needed is asked at the same moment */
  let who = null, inf = null;
  if (role && !(role === 't' ? S.tme : S.me)) {
    who = share('whoami', { p_token: tok }); const last = role === 's' && fast ? LS.json('me', null) : null;
    if (last && last.id && last.role === 'student') {      // a student this device knows sees the own kept page meanwhile; the answer counts as always, on whatever page it arrives
      S.me = last; R.me = { was: last, p: who }; const p = meP = who.then((x) => { if (meP !== p) return true; meP = null; if (M.sTok() !== tok || S.me !== last) return true; if (x.err) refused(x.err, 'whoami', !!M.demo); return isStudent(x); }); who = null;
    }
  }
  if (!S.info) {
    const old = LS.json('info', null), p = freshInfo();
    if (pg.self) { S.info = old || NOTHING(); infoText = LS.get('info') || ''; } else if (old && (fast || pg.form || pg.front)) { S.info = old; infoText = LS.get('info'); R.info = { was: infoText, p }; } else if (pg.front) { S.info = NOTHING(true); infoText = ''; R.info = { was: '', p }; } else inf = p;
  } else if (infoP && !pg.self) { if (fast || pg.form || pg.front) R.info = { was: infoText, p: infoP }; else inf = infoP; }
  if (role && pg.ask && !quiet && (who || inf || come || (meP && !fast))) for (const [fn, more] of pg.ask(...path.match(pg.re))) { const a = Object.assign({ p_token: tok }, more); if (!(fast && kept.get(fn, a))) R.early.set(keyOf(fn, a), share(fn, a)); }
  if (come && !(await partCame())) return;
  if (inf) await inf; if (my !== seq) return;   // somebody has gone on to another page meanwhile: this one no longer decides anything
  if (who) { const x = await who; if (x.err) refused(x.err, 'whoami', !!M.demo); if (my !== seq || !(role === 't' ? isTeacher(x) : isStudent(x))) return; }
  else if (role === 's' && meP && !fast) { if (!(await meP) || my !== seq) return; }
  if (role === 't') { if (S.tme.blocked) return M.closedPage(); if (M.isOwner()) LS.set('own', '1'); if (M.invited()) LS.put('tw', { code: S.tme.code, name: S.tme.name }); }
  if (role === 's') {
    if (!S.me) return;      // the sign-in turned out to have ended while the rest was on its way: the door is opening already
    if (shelf !== S.me.id) { shelf = S.me.id; LS.keys('korib:').forEach((k) => { if (!k.startsWith(`korib:${shelf}:`)) LS.del(k); }); }      // another student: the last one's reviews go
    if (path === 's') setTimeout(() => { if (my === seq) M.Q.claim(); }, 500);
  }
  const r = ROUTES.find((x) => x.re.test(path)) || ROUTES.find((x) => x.re.test('')), args = path.match(r.re) || [];   // an unknown address opens the landing page
  if (r.guard && !(r.guard === 'teacher' ? S.tme : S.me)) { location.hash = '#/'; return; }      // a guarded page that PAGES does not know: nobody gets in by mistake
  if (!same || path !== lastPath) window.scrollTo(0, 0);
  const old = quiet && path === lastPath && document.getElementById('main'), stays = !!old && !!old.firstChild && !old.querySelector('.spin.dark'); lastPath = path; R.kept = fast;
  try { calm = stays ? [...old.childNodes] : null; let p; try { p = r.fn(...args.slice(1)); } finally { calm = null; } await p; R.live = false; if (my === seq && (R.wait.length || R.info || R.me)) settle(R, r.fn); }
  catch (e) {
    R.live = false;
    if (e.code === 'auth' || e.code === 'blocked') return; if (stays && broke(e)) { if (my === seq && quiet === 'say') M.toast(M.msgOf(e), 'bad'); return; } console.error(e); if (my !== seq) return;
    const main = document.getElementById('main');
    if (e.net || (broke(e) && !(main && main.querySelector('.spin.dark')))) return M.offline();
    M.toast(M.msgOf(e), 'bad');
    /* never leave a page spinning: offer a retry where the loader was */
    if (main && main.querySelector('.spin.dark')) fill(main, h('div', { class: 'card center', style: 'padding:30px 18px' }, h('h2', null, 'Sahifa ochilmadi'),
      h('p', { class: 'muted' }, M.msgOf(e)), h('button', { class: 'btn', onclick: () => retry(true) }, icon('refresh'), 'Qayta urinish')));
  }
};
/* a finger on a link into that part: it is fetched while the finger is still down */
document.addEventListener('pointerdown', (e) => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && PART.test(a.getAttribute('href').slice(2).replace(/\?.*$/, ''))) M.need().catch(() => {}); }, { passive: true });
M.doorOf = () => (LS.get('own') ? '#/owner' : '#/ustoz');      // own: this device was last used by the owner of the platform
M.onAuthLost = (fn) => {
  const teacher = /^[to]_/.test(String(fn || '')) || /^#\/(t|owner)/.test(location.hash);
  if (teacher) { LS.del('t'); M.S.tme = null; } else { LS.del('s'); LS.del('me'); M.S.me = null; }
  M.forget();
  M.toast(M.MSG.auth, 'bad'); const to = teacher ? M.doorOf() : '#/kirish'; if (location.hash === to) M.route(true); else location.hash = to;
};
window.addEventListener('hashchange', () => M.route());
M.start = () => { M.route(); setTimeout(() => M.Q.flush(), 1500); if (M.tTok()) (window.requestIdleCallback || ((f) => setTimeout(f, 2500)))(() => M.need().catch(() => {}), { timeout: 6000 }); };
})();
/* DEMO-LAW · one renderer for every kind of exam question: plain text, numbered or lettered statements, true/false sets,
   tables, quoted norms with a marked part, Euler–Venn diagrams, terms with definitions, and a case shared by several
   questions. Used by exercises, the mock exam, its result, the teacher's preview, Xatolarim and the printed booklet.

   Question keys (all optional except q): cite (law and article, shown during the test like in the real exam),
   qt (quoted norm, marked part in [[ ]]), tb {h, r} (table), vn [A, B] (diagram), tl / td (terms / definitions),
   st (statements) with sty: 'I' Roman numerals, 'a' letters, otherwise 1) 2) 3); lx (lex.uz address, a link only after
   the test); code (exam topic). A section may carry asOf (date of the law texts) and cases [{from, to, text}]. */
(function () {
'use strict';
const { h, icon } = M;
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], ABC = 'abcdefghijklmnop';
/* exam topics: codes and names of the official programme */
M.TOPIC = { '1.1': 'Shaxs, jamiyat va davlat', '1.2': 'Huquq va huquq normalari', '1.3': 'Huquqbuzarlik va yuridik javobgarlik', '1.4': 'Voyaga yetmaganlarning huquq va burchlari',
  '2.1': 'Konstitutsiya va huquqiy davlat', '2.2': 'O‘zbekiston Respublikasi fuqaroligi', '2.3': 'Inson va fuqaroning huquq, erkinlik va burchlari', '2.4': 'Fuqarolik jamiyati va davlat hokimiyati', '2.5': 'O‘zbekiston va xalqaro hamjamiyat',
  '3.1': 'Oila huquqi', '3.2': 'Fuqarolik huquqi', '3.3': 'Mehnat huquqi', '3.4': 'Ma’muriy huquq', '3.5': 'Jinoyat va jinoyat-protsessual huquqi', '3.6': 'Tabiatni muhofaza qilish', '4.1': 'Jazo turlari, atamalar va diagramma' };

const citeOf = (q, sec) => { const d = q.asOf || (sec && sec.asOf); return q.cite ? `(${q.cite}${d ? `, ${d} holatiga ko‘ra` : ''})` : ''; };
const tight = (t) => String(t).replace(/\. \. \./g, '.\u00A0.\u00A0.');   // the blank ". . ." stays on one line
const marked = (t) => tight(t).split(/\[\[|\]\]/).map((x, i) => (i % 2 ? h('b', { class: 'qmk' }, x) : x));
const paras = (t) => String(t).split('\n').map((x) => h('p', null, x));
const list = (items, label, cls, id) => h('ol', { class: cls }, items.map((t, i) => h('li', null, h('i', null, label(i)), h('span', id ? { 'data-hlid': id + i } : null, t))));
const venn = () => M.svgEl(`<svg viewBox="0 0 300 150" role="img" aria-label="Eyler–Venn diagrammasi: I va II doira, umumiy qismi III"><circle class="va" cx="112" cy="75" r="68"/><circle class="vb" cx="188" cy="75" r="68"/>
  <text x="76" y="83">I</text><text x="150" y="83">III</text><text x="224" y="83">II</text></svg>`);

/* the parts of a question besides its text; null when there are none (plain questions look exactly as before) */
function extras(q, sec, hl) {
  const c = citeOf(q, sec), id = (k) => (hl ? hl + k : null), out = [];
  if (c) out.push(h('p', { class: 'qcite' }, c));
  if (q.qt) out.push(h('blockquote', { class: 'qqt', 'data-hlid': id('t') }, marked(q.qt)));
  if (q.tb) out.push(h('div', { class: 'qtw' }, h('table', { class: 'qtb' }, h('thead', null, h('tr', null, q.tb.h.map((x) => h('th', null, x)))), h('tbody', null, q.tb.r.map((r) => h('tr', null, r.map((x, k) => h('td', { 'data-l': q.tb.h[k] }, x))))))));
  if (q.vn) out.push(h('figure', { class: 'qvn' }, venn(), h('figcaption', null, h('span', { class: 'a' }, h('b', null, 'I'), q.vn[0]), h('span', { class: 'b' }, h('b', null, 'II'), q.vn[1]), h('span', { class: 'c' }, h('b', null, 'III'), 'ikkalasi uchun umumiy'))));
  if (q.tl) out.push(h('h4', { class: 'qh' }, 'Atamalar'), list(q.tl, (i) => i + 1 + '.', 'qst qtl'));
  if (q.td) out.push(h('h4', { class: 'qh' }, 'Izohlar'), list(q.td, (i) => ABC[i] + ')', 'qst qtd', id('d')));
  if (q.st) out.push(list(q.st, q.sty === 'I' ? (i) => ROM[i] + '.' : q.sty === 'a' ? (i) => ABC[i] + ')' : (i) => i + 1 + ')', 'qst', id('s')));
  return out.length ? h('div', { class: 'qx' }, out) : null;
}
/* n: number or sign in front; hl: id for the highlighter (only where highlighting is on); after: node next to the text */
M.qbody = (q, { n, sec, hl, after } = {}) => [
  h('div', { class: 'qn' }, h('b', null, n), h('div', hl ? { 'data-hlid': hl } : null, tight(q.q), after || null)), extras(q, sec, hl)];
/* option text: "I – to‘g‘ri; II – noto‘g‘ri" breaks between the pairs, never inside one */
M.optNodes = (t) => { const p = String(t).split('; '); return p.length > 1 && p.every((x) => /^(?:[IVX]+|[a-d]) – /.test(x) && x.length < 28) ? p.map((x, i) => [h('span', { class: 'nb' }, x + (i < p.length - 1 ? ';' : '')), ' ']) : t; };
M.optText = (q, letter) => (q.o && letter ? `${letter}) ${q.o['ABCD'.indexOf(letter)] || ''}` : letter || '');

M.caseOf = (sec, n) => ((sec && sec.cases) || []).find((c) => n >= c.from && n <= c.to) || null;
M.caseBox = (c, hl) => h('div', { class: 'qcase' }, h('h4', null, `${c.from}–${c.to}-topshiriqlar uchun matn`), h('div', { class: 'qct', 'data-hlid': hl ? 'c' + c.from : null }, paras(c.text)));
/* cards for the question numbers ns, with each case shown once, right before its first question in the list */
M.withCases = (sec, ns, card, hl) => { let last = null; return ns.map((n) => { const c = M.caseOf(sec, n), show = c && c !== last; last = c; return show ? [M.caseBox(c, hl), card(n)] : card(n); }).flat(); };
/* what can be highlighted in a question */
M.QHL = '.qn > div, .qct, .qqt, .qst span[data-hlid]';

/* "111453#-1067" → the article on lex.uz (Uzbek, Latin) */
M.lawUrl = (lx) => (/^\d+(#-\d+)?$/.test(String(lx || '')) ? 'https://lex.uz/uz/docs/-' + lx : null);
/* with the law library the article opens over the page, without it the link leads to lex.uz */
M.refNode = (ref, lx) => { const u = M.lawUrl(lx); return !ref ? null : u && /#/.test(lx) && M.lawBook() ? h('button', { class: 'lawlink', type: 'button', onclick: () => { M.snd('tap'); M.lawOpen(lx); } }, icon('scale', 's'), h('span', null, ref), h('small', null, 'matnini o‘qish')) : u ? h('a', { class: 'lawlink', href: u, target: '_blank', rel: 'noopener' }, icon('scale', 's'), h('span', null, ref), h('small', null, 'lex.uz')) : h('small', { class: 'muted' }, ref); };
/* under an answer: the explanation, the words of the law, the article (a link to lex.uz where there is one) */
M.whyParts = (q) => [q.why ? h('p', { class: 'wx' }, String(q.why).split('\n').map((x) => h('span', null, x))) : null, q.src ? h('q', null, q.src) : null, M.refNode(q.ref, q.lx)];
/* "is there a mistake in this question?": a ready text for the teacher. Nothing is stored or sent by the site itself. */
M.repBtn = (o) => h('button', { class: 'link rep', type: 'button', onclick: () => report(o) }, 'Savolda xato bormi?');
async function report({ mt, n, q, right }) {
  const st = /^#\/s\//.test(location.hash), hm = st ? M.S.home || (M.many() ? await M.loadHome().catch(() => null) : null) : null, own = (M.S.info || {}).tg;   // a student writes to the own teacher, never to somebody else's
  const ta = h('textarea', { class: 'inp', rows: 3, maxlength: 300, placeholder: 'Masalan: B javob ham to‘g‘ri, chunki …' }), tgName = !st ? own : hm ? hm.tg || (hm.invited ? null : own) : M.many() ? null : own;
  const text = () => [`${(M.S.info || {}).brand || 'DEMO-LAW'}: savolni tekshirib bering.`, `${mt}, ${n}-topshiriq`, `«${String(q).replace(/\s+/g, ' ').slice(0, 140)}${String(q).length > 140 ? '…' : ''}»`, `Platformadagi javob: ${String(right).slice(0, 90)}`, ta.value.trim() ? `Izoh: ${ta.value.trim()}` : ''].filter(Boolean).join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text()); M.toast('Matn nusxalandi. Ustozga yuboring.', 'ok'); } catch (e) { prompt('Matnni nusxalang:', text()); } };
  const tg = tgName ? h('a', { class: 'btn grow', target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Telegram') : null, upd = () => { if (tg) tg.href = `${M.tgUrl(tgName)}?text=${encodeURIComponent(text())}`; };
  ta.addEventListener('input', upd); upd();
  M.modal({ title: 'Savolda xato bormi?', body: [h('p', { class: 'muted', style: 'margin:0 0 10px' }, `${mt}, ${n}-topshiriq. Nima noto‘g‘ri ekanini yozing va tayyor matnni ustozga yuboring.`), ta],
    foot: [h('button', { class: 'btn grow' + (tg ? ' ghost' : ''), id: 'repCopy', onclick: copy }, 'Nusxalash'), tg] });
}
/* what a stored question (Xatolarim) needs to be shown again */
M.qkeep = (q, sec, n) => { const o = {}; for (const k of ['q', 'o', 'cite', 'qt', 'tb', 'vn', 'tl', 'td', 'st', 'sty', 'lx', 'code']) if (q[k] !== undefined) o[k] = q[k];
  if (sec && sec.asOf) o.asOf = sec.asOf; const c = M.caseOf(sec, n); if (c) o.ct = c.text; return o; };
/* right / total per exam topic, from a mock's answers */
M.byTopic = (qs, okAt) => { const t = {}; qs.forEach((q, i) => { if (!q.code) return; const x = (t[q.code] = t[q.code] || [0, 0]); x[1]++; if (okAt(i)) x[0]++; }); return t; };
M.topicRows = (t, more) => h('div', { class: 'tpcs' }, Object.keys(t).sort().map((c) => { const [a, b] = t[c], pc = Math.round(a / b * 100);
  return h('div', { class: 'tpc-r' }, h('i', null, c), h('span', null, M.TOPIC[c] || c, more ? more(c, pc, b) : null), h('span', { class: 'skb' }, h('i', { class: pc >= 80 ? 'g' : pc >= 50 ? 'y' : 'r', style: `width:${Math.max(3, pc)}%` })), h('em', null, `${a}/${b}`)); }));
})();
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
/* DEMO-LAW · the law library inside the app (needs the database addition 006): every act of the exam list by chapters,
   search in the texts, and the article behind an answer. Until the addition is there, and for visitors who are not
   signed in, nothing of it shows and every link leads to lex.uz. The texts are exactly those of lex.uz; each page says
   which edition it is and that the official text is the one on lex.uz. */
(function () {
'use strict';
const { h, fill, icon, S } = M;
const C = { list: null, law: {}, part: {}, art: {}, at: {} };   // kept while the site is open
const tok = () => (location.hash.startsWith('#/t') ? M.tTok() || M.sTok() : M.sTok() || M.tTok());
const ask = (fn, a) => M.rpc(fn, Object.assign({ p_token: tok() }, a));
const once = async (box, key, get) => box[key] || (box[key] = await get());
const law = (id) => once(C.law, id, () => ask('s_law', { p_law: id })), part = (id, n) => once(C.part, id + '/' + n, () => ask('s_law_part', { p_law: id, p_n: n }));
M.lawBook = () => !!(S.info && S.info.v >= 6 && S.info.laws > 0 && tok());
M.lawIds = async () => { if (!M.lawBook()) return new Set(); C.list = C.list || await ask('s_laws', {}); return new Set(C.list.map((x) => x.id)); };

const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const day = (d) => { const [y, m, x] = d.split('-').map(Number); return `${y}-yil ${x}-${MON[m - 1]}`; };
const today = () => new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);   // Tashkent
const lexUrl = (doc, el) => `https://lex.uz/uz/docs/-${doc}${el ? '#-' + el : ''}`;
const lexA = (doc, el, cls, label) => h('a', { class: cls || 'lx', href: lexUrl(doc, el), target: '_blank', rel: 'noopener' }, label || 'lex.uz');
/* “Ta’lim to‘g‘risida”gi Qonun → Ta’lim to‘g‘risida;  O‘zbekiston Respublikasining Jinoyat kodeksi → Jinoyat kodeksi */
const short = (t) => { const m = /“(.+)”/.exec(t); return (m ? m[1] : t).replace(/^O‘zbekiston Respublikasi(ning)? /, ''); };
const range = (p) => { const [a, b] = [p.a, p.b].map((x) => /^(.+)-([a-z]+)$/.exec(x)); return p.a === p.b || !a || !b ? p.a : `${a[1]}–${b[1]}-${b[2]}lar`; };

/* the same rule as in the database: letter size, apostrophes and quotation marks do not matter */
const DROP = /[‘’ʻʼ`´'«»“”"]/;
const norm = (s) => String(s || '').toLowerCase().replace(new RegExp(DROP, 'g'), '').replace(/\s+/g, ' ').replace(/^[ .,;:!?]+|[ .,;:!?]+$/g, '');
const asked = (q) => /^\d+(-? ?modda)?$/.test(q) || q.length > 2;
/* the found words marked in the original text, with a little of the text around them */
function snip(text, q) {
  let s = '', k; const at = []; for (let i = 0; i < text.length; i++) { const c = text[i], sp = /\s/.test(c); if (DROP.test(c) || (sp && s.endsWith(' '))) continue; s += sp ? ' ' : c.toLowerCase(); at.push(i); }
  k = /^\d/.test(q) ? -1 : s.indexOf(q); if (k < 0) return text.length > 190 ? text.slice(0, 190).replace(/\s\S*$/, '') + ' …' : text;
  const a = at[k], b = at[k + q.length - 1] + 1, from = a > 90 ? text.indexOf(' ', a - 80) + 1 : 0, to = text.length - b > 130 ? b + text.slice(b, b + 120).lastIndexOf(' ') : text.length;
  return [from ? '… ' : '', text.slice(from, a), h('mark', null, text.slice(a, b)), text.slice(b, to), to < text.length ? ' …' : ''];
}
/* a search field for texts: one law or all of them; the hits go into box */
M.lawFinder = (input, box, id, state) => {
  let t = 0, my = 0; const names = {}; M.LAWS.forEach((l) => { names[l[1]] = l[2]; });
  const run = async () => {
    const q = norm(input.value), k = ++my; if (!asked(q)) { fill(box); if (state) state(0); return; }
    let r; try { r = await ask('s_law_find', { p_law: id, p_q: input.value }); } catch (e) { if (k === my) fill(box, h('p', { class: 'muted none' }, M.msgOf(e))); return; }
    if (k !== my) return; if (state) state(r.length);
    fill(box, h('section', { class: 'card hits' }, h('h2', null, 'Moddalar'), r.length ? r.map((x) => h('a', { class: 'hit', href: `#/qonun/${x.law}/${x.p}/${x.n}` }, h('b', null, x.l, x.t ? h('span', null, ' ' + x.t) : null), id ? null : h('small', null, short(names[x.law] || x.law)), h('p', null, snip(x.x, q))))
      : h('p', { class: 'muted none' }, 'Matnlarda bunday so‘z yoki modda topilmadi.'), r.length >= 40 ? h('p', { class: 'muted small' }, 'Birinchi 40 ta natija. Aniqroq so‘z yozing.') : null));
  };
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 300); });
};

/* ------------------------------------------------------------ an article */
const changed = (c) => (!c ? null : c > today() ? h('p', { class: 'chg soon' }, `${day(c)}dan o‘zgaradi`) : h('p', { class: 'chg' }, `Bu tahriri ${day(c)}dan amalda`));
const artNode = (a, doc, on) => h('article', { class: 'art lart' + (on ? ' on' : ''), id: 'm' + a.n }, h('div', { class: 'ah' }, h('b', { class: 'no' }, a.l), a.t ? h('span', { class: 'at' }, a.t) : null),
  changed(a.c), h('div', { class: 'tx' }, a.x.split('\n').map((x) => h('p', null, x))), lexA(a.d || doc, a.i));
/* the article behind an answer, over the page the student is on */
M.lawOpen = async (lx) => {
  const el = +(/#-(\d+)$/.exec(lx) || [])[1] || 0, box = h('div', { class: 'lsheet' }, h('div', { class: 'center', style: 'padding:30px' }, h('span', { class: 'spin dark' }))), more = h('span', { class: 'grow' });
  const md = M.modal({ title: 'Qonun matni', body: box, sheet: true, foot: [more, h('a', { class: 'btn ghost', href: M.lawUrl(lx), target: '_blank', rel: 'noopener' }, 'lex.uz')] });
  try {
    const a = await once(C.art, el, () => ask('s_law_art', { p_lx: el }));
    md.el.querySelector('.mh h2').textContent = short(a.title); fill(box, artNode(a, a.lex));
    more.replaceWith(h('a', { class: 'btn soft grow', href: `#/qonun/${a.law}/${a.p}/${a.n}`, target: '_blank', rel: 'noopener' }, 'Butun bobni ochish'));
  } catch (e) { fill(box, h('p', { class: 'none', style: 'margin:0' }, e.code === 'not_found' ? 'Bu modda matni platformada yo‘q. Uni lex.uz saytida o‘qing.' : M.msgOf(e))); }
};

/* ------------------------------------------------------------ pages */
const missing = (main) => fill(main, h('div', { class: 'card empty' }, icon('book'), h('h3', null, 'Bunday qonun topilmadi'), h('a', { class: 'btn soft', href: '#/qonunlar' }, 'Qonunlar ro‘yxati')));
const enter = () => { if (!tok()) { location.hash = '#/kirish'; return false; } if (!M.lawBook()) { location.hash = '#/qonunlar'; return false; } return true; };
const frame = (o) => M.page(Object.assign({ tabs: M.sTok() ? 'student' : undefined, cls: 'lawpage' }, o));
const fontBtns = (main) => { const top = document.querySelector('.top'); if (top) top.insertBefore(M.fontTools(main), top.lastChild); };

async function viewLaw(id) {
  if (!enter()) return; let main = frame({ title: 'Qonun matni', back: '#/qonunlar' }); M.loading(main);
  let w; try { w = await law(id); } catch (e) { if (e.code !== 'not_found') throw e; return missing(main); }
  const one = w.parts.length === 1 ? await part(id, 1) : null; document.title = short(w.title); main = frame({ title: short(w.title), back: '#/qonunlar' }); if (one) fontBtns(main);
  const q = h('input', { class: 'inp', id: 'lawQ', type: 'search', placeholder: 'So‘z yoki modda raqami', 'aria-label': 'Shu qonun matnidan izlash', autocomplete: 'off' }), hits = h('div', { id: 'lawHits' }), last = C.at[id];
  const nb = (t) => t && h('span', { class: 'nb' }, t), facts = [['Raqami va sanasi', w.num || w.date ? [w.num ? w.num + (w.date ? ', ' : '') : null, nb(w.date && day(w.date))] : null], ['Amalda', nb(w.since && day(w.since) + 'dan')], ['Tahriri', nb(w.edition && day(w.edition))], ['Tekshirilgan', nb(day(w.checked))]].filter((x) => x[1]);
  let sec = null; const rows = w.parts.map((p) => { const top = p.s && p.s !== sec ? h('h3', null, p.s) : null; sec = p.s || sec; return [top, h('a', { class: 'lch' + (p.n === last ? ' on' : ''), href: `#/qonun/${id}/${p.n}` }, h('span', null, p.t), h('i', null, range(p)))]; });
  const body = h('div', null, one ? one.map((a) => artNode(a, w.lex)) : h('section', { class: 'card ltoc' }, rows));
  fill(main, h('section', { class: 'card lpass' }, h('h1', null, w.title), h('dl', null, facts.map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b)))),
    w.pub ? h('details', null, h('summary', null, 'Rasmiy e’lon qilingan manba'), h('p', null, w.pub)) : null, w.note ? h('p', { class: 'small' }, w.note) : null, h('p', { class: 'small muted' }, 'Norasmiy nashr. Rasmiy matn: ', lexA(w.lex, null, null, 'lex.uz'))), h('div', { class: 'lawtools' }, q), hits, body);
  M.lawFinder(q, hits, id, (n) => { body.hidden = norm(q.value) !== '' && n > 0; });
  const row = main.querySelector('.lch.on'); if (row) row.scrollIntoView({ block: 'center', behavior: 'instant' });
}
async function viewPart(id, n, art) {
  if (!enter()) return; n = +n; let main = frame({ title: 'Qonun matni', back: '#/qonun/' + id }); M.loading(main);
  let w; try { w = await law(id); } catch (e) { if (e.code !== 'not_found') throw e; return missing(main); }
  const p = w.parts.find((x) => x.n === n); if (!p) return missing(main); const l = await part(id, n); C.at[id] = n;
  document.title = `${p.t} — ${short(w.title)}`; main = frame({ title: short(w.title), sub: range(p), back: '#/qonun/' + id }); fontBtns(main);
  const go = (x, label, cls) => (x ? h('a', { class: cls, href: `#/qonun/${id}/${x.n}` }, h('small', null, label), h('span', null, x.t)) : h('span'));
  fill(main, h('header', { class: 'lhead' }, p.s ? h('p', { class: 'small muted' }, p.s) : null, h('h1', null, p.t), h('p', { class: 'small muted' }, `${w.edition ? day(w.edition) + ' tahriri. ' : ''}Norasmiy nashr.`)), l.map((a) => artNode(a, w.lex, a.n === art)),
    h('nav', { class: 'lnav', 'aria-label': 'Boblar' }, go(w.parts.find((x) => x.n === n - 1), 'Oldingi', 'pv'), go(w.parts.find((x) => x.n === n + 1), 'Keyingi', 'nx')));
  const on = main.querySelector('.art.on'); if (on) scrollTo({ top: on.getBoundingClientRect().top + scrollY - 76, behavior: 'instant' });
}
M.on(/^qonun\/([a-z0-9-]+)$/, viewLaw); M.on(/^qonun\/([a-z0-9-]+)\/(\d+)(?:\/([0-9-]+))?$/, viewPart);
})();
/* DEMO-LAW · the two moving scenes of the front pages. scan: a phone reads the paper answer sheet (1–35). score: a tapped answer, then the result.
   Rule: without any class the page IS the finished picture. A run puts `pre` on a scene (its first moment) and takes it back, piece by piece; whenever a run is
   stopped, by a tap, a key, scrolling, a hidden tab, leaving the page or a fault, the classes go and the finished picture stands there. Nothing else to undo.
   Words inside a scene are drawn from data-w by the stylesheet: they are part of the picture, not of the page's text. */
(function () {
'use strict';
const { h, svgEl } = M;
const PAPER = 'cubic-bezier(.16, 1, .3, 1)', AWAY = 'cubic-bezier(.5, 0, .9, .5)', PEN = 'cubic-bezier(.3, .55, .35, 1)';
const w = (text, cls, tag = 'i') => h(tag, { class: cls, 'data-w': text }), bar = (cls) => h('i', { class: 'z-ln ' + (cls || '') }), group = (n, cls) => Array.from({ length: n }, (_, i) => bar(typeof cls === 'function' ? cls(i) : cls));

/* ---------------------------------------------------------------- one run at a time: cues on one timer, all its animations and listeners in one hand.
   A cue's time counts from the moment of the cue that sets it (r.at inside r.at), so a show can be told turn by turn. */
let now = null, waiting = null;
function reel(off) {
  const cues = [], live = [], ctl = new AbortController(); let timer = 0, T0 = performance.now(), at = 0;
  const r = {
    at(ms, fn) { cues.push([at + ms, fn]); cues.sort((a, b) => a[0] - b[0]); return r; },
    until(ok, max, fn, idle) { const t = at, look = () => { if (ok() || at - t >= max) return fn(ok()); if (idle) idle(at - t); r.at(100, look); }; look(); },   // wait for something, but not for ever
    move(el, frames, ms, easing = PAPER, more) { const a = el.animate(frames, Object.assign({ duration: ms, easing }, more)); live.push(a); return a; },
    stop() { if (now === r) now = null; clearTimeout(timer); cues.length = 0; ctl.abort(); live.forEach((a) => a.cancel()); off(); },
    go() {   // a tap calms it when the finger is lifted: a finger that swipes the page is no tap (the browser takes it away: pointercancel)
      const on = (e, fn) => document.addEventListener(e, fn, { signal: ctl.signal, capture: true, passive: true });
      on('pointerdown', (e) => { if (e.pointerType !== 'touch') r.stop(); }); on('pointerup', r.stop); on('keydown', r.stop); on('visibilitychange', r.stop); tick();
    },
  };
  const tick = () => {
    const late = cues.length ? performance.now() - T0 - cues[0][0] : 0; if (late > 200) T0 += late;   // the phone was busy: go on from here, do not run after the clock
    try { while (now === r && cues.length && cues[0][0] <= performance.now() - T0) { const c = cues.shift(); at = c[0]; c[1](); } } catch (e) { console.error(e); return r.stop(); }
    if (now !== r) return; if (cues.length) timer = setTimeout(tick, Math.max(0, cues[0][0] - (performance.now() - T0))); else r.stop();
  };
  if (now) now.stop(); return (now = r);
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate || !('IntersectionObserver' in window);
/* play once when `need` of it is on the screen (never in a hidden tab), calm down when it is scrolled away.
   On the first screen the beginning stands there before anything is painted (arm); the observer only starts the clock. Elsewhere the finished picture waits. */
function whenSeen(el, need, arm, play, calm) {
  if (still()) return;
  let on = false, done = false, armed = false, guard = 0; const ctl = new AbortController(), enough = (h, b, H) => h > 0 && h >= need * Math.min(b.height, H);
  const drop = () => { clearTimeout(guard); if (armed) { armed = false; calm(); } }, start = () => { if (on && !done && !document.hidden) { done = true; clearTimeout(guard); const fresh = armed; armed = false; play(fresh); } };
  const io = new IntersectionObserver((es) => { const e = es[es.length - 1], b = e.boundingClientRect; on = enough(e.intersectionRect.height, b, innerHeight); if (!on && !done) drop(); if (!e.isIntersecting && done && now) now.stop(); start(); }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); start(); }, { signal: ctl.signal });
  if (waiting) waiting(); waiting = () => { ctl.abort(); io.disconnect(); clearTimeout(guard); waiting = null; };
  queueMicrotask(() => { if (!el.isConnected || document.hidden) return; const b = el.getBoundingClientRect(); if (enough(Math.min(b.bottom, innerHeight) - Math.max(b.top, 0), b, innerHeight)) { armed = true; arm(); guard = setTimeout(drop, 2000); } });   // the page has just been put together, nothing of it is painted yet
  io.observe(el);
}
M.stopScene = () => { if (waiting) waiting(); if (now) now.stop(); };
/* a mouse that comes in and moves, or the keyboard's focus. Browsers also report a mouse that only rests where a new page appears: that one does not count */
const onPoint = (el, play) => { if (still()) return; let came = false;
  el.addEventListener('pointerenter', (e) => { came = e.pointerType === 'mouse'; }); el.addEventListener('pointermove', (e) => { if (came && (e.movementX || e.movementY)) { came = false; play(); } }, { passive: true }); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) play(); }); };

/* ---------------------------------------------------------------- the phone both scenes share */
const phone = (cls, ...kids) => h('div', { class: 'z-ph ' + cls }, h('div', { class: 'z-scr' }, kids));
const top = (t) => h('div', { class: 'z-hd' }, M.mark(), w(t));

/* ---------------------------------------------------------------- scan. Same places as the answer sheet (mm on A4) and the same made-up answers as img/varaqa.svg: test/front_scene.py */
const WRONG = [6, 14, 23, 31], RIGHT = 35 - WRONG.length, PAPER_SRC = 'img/varaqa.svg';
function scan() {
  const pic = () => h('img', { src: PAPER_SRC, alt: '', width: 840, height: 1188 }), marks = Array.from({ length: 35 }, (_, i) => { const c = Math.floor(i / 12), y = 140 + (i % 12) * 7.2; return h('i', { class: 'z-mk' + (WRONG.includes(i + 1) ? ' no' : ''), style: `left:${((65.2 + c * 57) / 210 * 100).toFixed(2)}%;top:${(y / 297 * 100).toFixed(2)}%` }); });
  const img = pic(), total = w(String(RIGHT), 'n', 'b'), sheet = h('div', { class: 'z-sheet' }, img, marks, h('i', { class: 'z-beam' }));
  const frame = svgEl('<svg class="z-frm" viewBox="0 0 100 141" preserveAspectRatio="none"><path pathLength="100" d="M7 7H93V134H7Z"/></svg>');
  const ph = phone('dark', top('Qog‘oz test'), h('div', { class: 'z-cam' }, h('div', { class: 'z-mini' }, pic(), frame), h('i', { class: 'z-beam' })), h('div', { class: 'z-tot' }, total, w('/35')), w('✓ Karimova Aziza, Huquq-1', 'z-who'),
    h('div', { class: 'z-next' }, w('Yozma javoblar: 36–45'), h('div', null, Array.from({ length: 10 }, () => h('u')))));   // what the teacher judges next, still open
  const el = h('div', { class: 'zsc scan blank', 'aria-hidden': 'true' }, h('div', { class: 'z-win' }, h('div', { class: 'z-sheet z-under' }, pic()), sheet), ph);
  /* blank: the picture of the sheet is not there (yet). No paper and no checks are shown then, and nothing is scanned */
  const ready = () => !el.classList.contains('blank'), got = () => { const ok = () => el.classList.remove('blank'); if (img.naturalWidth) (img.decode ? img.decode() : Promise.resolve()).then(ok, ok); }; if (img.complete) got(); img.addEventListener('load', got);
  const off = () => { el.classList.remove('pre', 'on', 'seen', 'known', 'next'); marks.forEach((m) => m.classList.remove('in')); total.dataset.w = RIGHT; };
  const clear = () => { off(); el.classList.add('pre'); total.dataset.w = 0; };
  /* fresh: nobody has seen the finished picture yet. Otherwise the checked sheet goes first, and the next pupil's comes */
  const run = (r, t, fresh) => { const t0 = t;
    if (!fresh) { r.at(t, () => { r.move(sheet, [{ transform: 'none' }, { transform: 'translate(-70%, 26%) rotate(-12deg)' }], 300, AWAY); }); t += 280; }
    r.at(t, () => { clear(); el.classList.add('on'); r.move(sheet, [{ transform: 'translate(-46%, 60%) rotate(-19deg)' }, { transform: 'none' }], 620); r.move(ph, [{ transform: 'translateY(1.3em)' }, { transform: 'none' }], 700); });
    r.at(t + 420, () => { el.classList.add('seen'); r.move(frame.firstChild, [{ strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], 420, PEN); });
    r.at(t + 640, () => el.querySelectorAll('.z-beam').forEach((b) => r.move(b, [{ transform: 'translateY(-100%)', opacity: 1 }, { transform: 'translateY(0)', opacity: 1, offset: .92 }, { transform: 'translateY(6%)', opacity: 0 }], 1150, 'cubic-bezier(.35, .1, .5, 1)')));
    r.at(t + 1010, () => el.classList.add('known'));   // the line has passed the ID: now the phone can say whose sheet it is
    let at = t + 1020, n = 0;   // an eye that goes down the rows: quick, a little uneven, and it stops for a moment at a mistake
    marks.forEach((m, i) => { const bad = WRONG.includes(i + 1); at += 20 + (i * 37 % 23) + (i % 12 ? 0 : 55) + (bad ? 95 : 0); r.at(at, () => { m.classList.add('in'); if (!bad) total.dataset.w = ++n; }); });
    r.at(at + 60, () => { el.classList.add('next'); r.move(total, [{ transform: 'scale(1.14)' }, { transform: 'none' }], 420); }); r.at(at + 480, off); return at + 480 - t0;
  };
  return { el, run, off, clear, ready };
}

/* ---------------------------------------------------------------- score: one question, one tap, the result as on the real page: 42/45 */
const LOST = [12, 27, 38], SCORE = 45 - LOST.length, PARTS = [['Test topshiriqlari', '33/35'], ['Ochiq topshiriqlar', '9/10'], ['Davlat va huquq nazariyasi', '6/7'], ['Konstitutsiyaviy huquq', '18/19'], ['Huquq sohalari', '18/19']];   // the made-up result of img/shot-mock.webp
function score() {
  const dots = Array.from({ length: 45 }, (_, i) => h('i', { class: LOST.includes(i + 1) ? 'no' : null })), n = w(String(SCORE), 'n', 'b');
  const ring = svgEl(`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="z-arc" cx="50" cy="50" r="44" pathLength="100" stroke-dashoffset="${(100 - SCORE / 45 * 100).toFixed(2)}"/></svg>`), arc = ring.lastChild;
  const opts = [...'ABCD'].map((l, i) => h('div', { class: 'z-op' + (i === 1 ? ' me' : '') }, w(l), bar('o' + i)));
  const ask = h('div', { class: 'z-v z-ask' }, h('div', { class: 'z-q' }, group(3, (i) => 'q' + i)), opts), res = h('div', { class: 'z-v z-res' }, h('div', { class: 'z-big' }, h('div', { class: 'z-rg' }, ring, h('div', null, n, w('/45'))), w('Mock test 1 natijasi', 'tt'), w('93%', 't2')), h('div', { class: 'z-rows' }, PARTS.map(([a, b]) => h('div', { class: 'z-row' }, w(a), w(b)))), w('Davom etish', 'z-bt')), tap = h('i', { class: 'z-tap' });
  const ph = phone('', top('Mock test 1'), h('div', { class: 'z-vs' }, res, ask, tap)), el = h('div', { class: 'zsc score', 'aria-hidden': 'true' }, h('div', { class: 'z-d45' }, dots), ph);
  const off = () => { el.classList.remove('pre', 'on', 'sel', 'end', 'sum'); dots.forEach((d) => d.classList.remove('in')); n.dataset.w = SCORE; };
  const clear = () => { off(); el.classList.add('pre'); n.dataset.w = 0; };
  const swap = (r, a, b, back) => { const s = back ? -1 : 1; r.move(a, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-32 * s}%)`, opacity: 0 }], 380); r.move(b, [{ transform: `translateX(${100 * s}%)`, opacity: 1 }, { transform: 'none', opacity: 1 }], 480); };
  let drawn = null;   // the ring's drawing holds its last moment until the next run
  const run = (r, t, fresh) => { const t0 = t;
    r.at(t, () => { if (drawn) drawn.cancel(); clear(); el.classList.add('on'); if (!fresh) swap(r, res, ask, true); r.move(ph, [{ transform: 'translateY(1.3em)' }, { transform: 'none' }], 700); });
    if (!fresh) t += 260;
    r.at(t + 260, () => r.move(tap, [{ transform: 'translate(5em, 7em) scale(1.25)', opacity: 0, easing: PAPER }, { transform: 'none', opacity: 1, offset: .6, easing: 'ease-in' }, { transform: 'scale(.72)', opacity: 1, offset: .72, easing: 'ease-out' }, { transform: 'scale(1.5)', opacity: 0 }], 1040, 'linear'));
    r.at(t + 1000, () => el.classList.add('sel'));
    r.at(t + 1400, () => { el.classList.add('end'); swap(r, ask, res); });
    const T = t + 1640, D = 1350, right = dots.filter((d) => !d.className);   // the ring, the number and the bubbles come to rest together
    r.at(T, () => { drawn = r.move(arc, [{ strokeDashoffset: 100 }, { strokeDashoffset: 100 - SCORE / 45 * 100 }], D, 'cubic-bezier(.33, .8, .5, 1)', { fill: 'both' }); });
    right.forEach((d, i) => r.at(T + D * (1 - Math.pow(1 - (i + 1) / SCORE, .52)) * .94, () => { d.classList.add('in'); n.dataset.w = i + 1; }));
    r.at(T + D, () => { el.classList.add('sum'); r.move(n, [{ transform: 'scale(1.1)' }, { transform: 'none' }], 420); }); r.at(T + D + 440, off); return T + D + 440 - t0;
  };
  return { el, run, off, clear, ready: () => true };
}

/* one scene for the first screen of a page: once when most of it is seen, again under the mouse */
M.oneScene = (kind, cls) => {
  const s = kind === 'scan' ? scan() : score(), box = h('div', { class: 'lp-scene ' + cls, 'aria-hidden': 'true' }, s.el);
  const play = (fresh) => { const r = reel(s.off); if (fresh) s.clear(); r.at(0, () => r.until(s.ready, 4000, (ok) => { if (ok) s.run(r, 40, fresh); })); r.go(); };   // no picture of the sheet in four seconds: the finished phone stands there
  whenSeen(box, .6, s.clear, play, s.off); onPoint(box, () => { if (s.ready()) play(false); }); return box;
};

/* ---------------------------------------------------------------- the first page: «Men . . .» is answered twice, once for each door */
/* the letter's bubble is filled the way a pupil fills it: a thick pen, to and fro */
const SCRIBBLE = (() => { const R = 23, p = []; for (let k = -4; k <= 4; k++) { const d = k * 5.4, l = Math.sqrt(R * R - d * d), a = [24 + (d - l) * .7071, 24 + (d + l) * .7071], b = [24 + (d + l) * .7071, 24 + (d - l) * .7071]; p.push(...(k % 2 ? [b, a] : [a, b])); } return 'M' + p.map((x) => x.map((v) => v.toFixed(1)).join(' ')).join('L'); })();
M.bubble = (letter) => h('i', { class: 'bub', 'aria-hidden': 'true' }, letter, svgEl(`<svg class="ink" viewBox="0 0 48 48"><path pathLength="100" d="${SCRIBBLE}"/></svg>`), h('em', { 'data-w': letter }));
M.men = () => h('p', { class: 'men', 'aria-hidden': 'true' }, 'Men ', h('span', { class: 'gap' }, h('span', { class: 'wait' }, h('i', null, '.'), ' ', h('i', null, '.'), ' ', h('i', null, '.')), w('ustozman', 'wa', 'b'), w('o‘quvchiman', 'wb', 'b')));
M.twoDoors = (men, doors, again) => {
  const D = [...doors.children].map((el, i) => { const s = i ? score() : scan(); el.append(s.el); return { el, s, bub: el.querySelector('.bub'), word: men.querySelector(i ? '.wb' : '.wa') }; });
  const wait = men.querySelector('.wait'), off = () => { men.classList.remove('said'); D.forEach((d) => { d.s.off(); d.el.classList.remove('hush'); d.bub.classList.remove('inked'); d.word.classList.remove('in'); }); };
  const dots = (r) => [...wait.children].forEach((d, i) => r.move(d, [{ opacity: .15, transform: 'translateY(.1em)' }, { opacity: 1, transform: 'translateY(-.12em)', offset: .45 }, { opacity: 1, transform: 'none' }], 420, 'ease-out', { delay: i * 130, fill: 'backwards' }));
  const say = (r, d) => { men.classList.add('said'); d.word.classList.add('in'); r.move(d.word, [{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -5% -20% 0)' }], 520, PEN); };
  const ink = (r, d) => { d.bub.classList.add('inked'); r.move(d.bub.querySelector('path'), [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], 560, PEN); r.move(d.bub.querySelector('em'), [{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], 560, 'linear'); };
  const dry = (r, d) => { r.move(d.bub.querySelector('path'), [{ strokeDashoffset: 0 }, { strokeDashoffset: -100 }], 300, 'ease-in').onfinish = () => d.bub.classList.remove('inked'); r.move(d.bub.querySelector('em'), [{ opacity: 1 }, { opacity: 0, offset: .5 }, { opacity: 0 }], 300, 'linear'); d.word.classList.remove('in'); };
  const turn = (d) => D.forEach((x) => x.el.classList.toggle('hush', !!d && x !== d));
  /* one door's turn, then what comes after it. again: its finished picture has been seen, so the next sheet or question comes */
  const act = (r, d, again, then) => { ink(r, d); say(r, d); const t = again && d === D[0] ? 0 : 20, ms = t + d.s.run(r, t, !again) + (d === D[0] ? 120 : 340); r.at(ms, () => { dry(r, d); then(); }); };
  const begin = () => { D.forEach((d) => d.s.clear()); turn(D[0]); };
  const show = () => {
    const r = reel(off), [a, b] = D, played = new Set(); let last = null; begin();
    const next = (list, pause) => { let d = list.shift(); while (d && !d.s.ready()) d = list.shift();   // still no paper: that door has no turn
      const anew = d === a || d === last; last = d;   // a new round begins with the waiting dots; from A to B the ink just moves over
      turn(d); if (!d || anew) men.classList.remove('said'); if (!d) return r.at(340, () => {}); if (anew && pause) dots(r);
      r.at(pause ? (anew ? 560 : 180) : 0, () => { const seen = played.has(d); played.add(d); act(r, d, seen, () => next(list, true)); }); };
    r.at(0, () => dots(r)); r.at(560, () => r.until(a.s.ready, 1500, (ok) => next(ok ? [a, b, a, b] : [b, a, b, a]), (ms) => { if (ms && ms % 900 === 0) dots(r); })); r.go();
  };
  if (!again) whenSeen(doors, .3, begin, show, off);
  D.forEach((d) => onPoint(d.el, () => { if (!d.s.ready()) return; const r = reel(off); r.at(0, () => say(r, d)); const ms = d.s.run(r, 0, false); r.at(ms + 200, () => {}); r.go(); }));
};

const prevStop = M.stopAll; M.stopAll = () => { M.stopScene(); if (prevStop) prevStop(); };
})();
/* DEMO-LAW · the front pages: who are you? (#/), for teachers (#/ustozlar), for students (#/oquvchilar); the 1-minute quiz and the free guide.
   Each page has a short address to share: …/demo-law/ustozlar and …/demo-law/oquvchilar (web/ustozlar.html, web/oquvchilar.html). */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;

const brand = () => (S.info && S.info.brand) || 'DEMO-LAW';
const tgUrl = M.tgUrl;
const telUrl = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
/* how to reach the teacher: Telegram first, then the phone; nothing when the settings have neither */
const ask = (t, say) => { const i = S.info || {}; return i.tg ? { t: t || 'Ustozga yozish', href: tgUrl(i.tg) + (say ? '?text=' + encodeURIComponent(say) : ''), target: '_blank', rel: 'noopener' } : i.phone ? { t: 'Qo‘ng‘iroq qilish', href: telUrl(i.phone) } : null; };
/* a line that says something the platform has not said yet (first visit only): its room is left free */
const soon = (el) => { if (el && S.info && S.info.wait) el.style.visibility = 'hidden'; return el; };
M.askTeacher = ask; M.askCabinet = () => ask('Telegramda kabinet so‘rash', `Assalomu alaykum! ${(S.info && S.info.brand) || 'DEMO-LAW'}’da ustoz kabineti ochmoqchiman.\nIsmim: \nO‘quvchilarim soni: `); M.whoOpens = () => `platforma egasi${S.info && S.info.wait ? ' ' + 'o'.repeat(16) : ''}${S.info && S.info.teacher ? ' ' + nice(S.info.teacher) : ''} ochib beradi.`;   // the link may come from a student: never "ask whoever sent it"
const askLink = (o, cls) => h('a', { class: cls, href: o.href, target: o.target, rel: o.rel }, o.t);
const nice = (t) => String(t || '').replace(/([oOgG])['`ʻʼ’]/g, '$1‘').replace(/['`ʼ]/g, '’');   // a name typed with the straight sign

/* the button at the top: into the own cabinet when somebody is signed in, otherwise to the sign-in that fits the page ('t' teachers, 's' students) */
/* while teachers can sign up themselves most of them come with a phone number; the plain #/ustoz is the owner's own field, where their password would be wrong. A device that remembers a personal link keeps that way */
M.teacherDoor = () => ((M.canJoin() || (S.info && 'tel' in S.info && M.sale())) && !LS.get('tw') ? '#/ustoz?tel' : '#/ustoz');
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
/* The platform has said something else about itself than what the page was drawn with (or it has spoken for the first time): the page is built once more beside the one
   that stands, and only what differs is put in. What moves, or what somebody may be using (the scenes, the pictures, a running quiz), stays as it is. */
let beside = null;
const STAYS = '.lp-scene, .lp-front, #qogoz, #kabinet, #sinov', sign = (el) => el.tagName + '#' + el.id + '.' + el.className;
function graft(a, b) {
  const was = [...a.children]; let at = a.firstElementChild;
  for (const n of [...b.children]) {
    const i = was.findIndex((x) => sign(x) === sign(n)), o = i < 0 ? null : was.splice(i, 1)[0]; let put = n;
    if (o && (o.matches(STAYS) || o.isEqualNode(n))) put = o; else if (o && o.matches('.lp-band, .lp-hero')) { graft(o, n); put = o; } else if (o) { if (at === o) at = o.nextElementSibling; o.remove(); }
    if (put === at) at = at.nextElementSibling; else a.insertBefore(put, at);
  }
  was.forEach((x) => x.remove());
}
M.frontAgain = async (view) => {
  const old = document.querySelector('#app > .lp'); if (!old) return;
  const b = beside = {}; let p; try { p = view(); } finally { beside = null; } await p; if (!old.isConnected || !b.lp) return;
  graft(old, b.lp); old.querySelectorAll('.lp-scene:empty').forEach((x) => x.replaceWith(M.oneScene(x.dataset.k, x.dataset.c)));
};
const scene = (kind, cls) => (beside ? h('div', { class: 'lp-scene ' + cls, 'aria-hidden': 'true', 'data-k': kind, 'data-c': cls }) : M.oneScene(kind, cls));
/* an empty page with its top bar, and the last line of every page */
function blank(cls, title, items, who) { const lp = h('div', { class: ('lp ' + cls).trim() }); document.title = title; if (beside) beside.lp = lp; else document.getElementById('app').replaceChildren(lp); lp.append(topbar(items.filter(Boolean), who)); return lp; }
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
const mockCards = (mats, say, btn) => { const l = mats.filter((m) => !m.area), card = (t, draft, one) => h('article', { class: 'mat' + (btn ? ' mock' : '') }, h('h3', null, t), h('p', null, one || say, draft ? ' Savollar ustoz tekshiruvida.' : null), btn ? btn() : null); return l.length > (btn ? 1 : 3) ? [card(`${l.length} ta mock imtihon`, l.some((m) => m.status === 'draft'), btn && 'Natija darhol ko‘rinadi.')] : l.map((m) => card(m.title, m.status === 'draft')); };

/* ------------------------------------------------------------ #/ : one test question with two answers */
const door = (letter, cls, href, who, say) => h('a', { class: 'door ' + cls, href }, h('span', { class: 'say' }, M.bubble(letter), h('b', null, who), h('span', null, say)));
async function viewFront() {
  const again = !!document.querySelector('.lp-front'), lp = blank('lp-f', `${brand()} — Huquqshunoslik`, [['#/qollanma', 'Bepul qo‘llanma'], ['#/qonunlar', 'Imtihon uchun qonunlar']]);
  const men = M.men(), doors = h('div', { class: 'doors' }, door('A', 'for-t', '#/ustozlar', 'Ustozman', 'Guruhimni imtihonga tayyorlayapman'), door('B', 'for-s', '#/oquvchilar', 'O‘quvchiman', 'Milliy sertifikatga tayyorlanyapman'));
  lp.append(h('section', { class: 'lp-sec lp-front' }, h('h1', null, 'Huquqshunoslik imtihoniga tizimli tayyorgarlik'), men, doors), foot([['#/qollanma', 'Bepul qo‘llanma'], ['#/qonunlar', 'Imtihon uchun qonunlar']]));
  /* very large letters on a small phone: where the words would run into the drawn phone, it stands under them */
  M.twoDoors(men, doors, again); const roomy = () => { for (const d of doors.children) { d.classList.remove('big'); const w = document.createRange(), ph = d.querySelector('.z-ph'); w.selectNodeContents(d.querySelector('.say > span')); const a = w.getBoundingClientRect(), b = ph.getBoundingClientRect(), D = d.getBoundingClientRect(); if (a.bottom > b.top && (a.right > b.left - 1 || b.right > D.right + 1)) d.classList.add('big'); } }; roomy(); if (document.fonts) document.fonts.ready.then(() => { if (doors.isConnected) roomy(); });   // the question answers itself, twice, then rests (scene.js); the page drawn again, with the other colours, does not start it anew
}

/* ------------------------------------------------------------ #/ustozlar : what a teacher gets, and how to ask for it */
async function viewForTeachers() {
  const info = S.info || {}, mats = info.materials || [], contacts = info.phone || info.tg || info.addr, name = nice(info.teacher);
  const lp = blank('lp-t', `${brand()} — ustozlar uchun`, [['#qogoz', 'Qog‘oz test'], ['#kabinet', 'Kabinet'], ['#materiallar', 'Materiallar'], M.sale() ? ['#/narxlar', 'Narxlar'] : null, contacts ? ['#aloqa', 'Bog‘lanish'] : null, ['#/oquvchilar', 'O‘quvchilar uchun']], 't');
  const [cab, mine] = entry('t'), write = M.askCabinet(), inside = cab === '#/t', sale = M.canJoin();   // sale: teachers may sign up alone (plan.js). Until then first the sample class (demo.js), open to everybody; then how to ask for an own one
  lp.append(h('div', { class: 'lp-band' }, h('section', { class: 'lp-sec lp-hero' },
    h('div', null, h('h1', null, 'Guruhingizni huquqshunoslik imtihoniga tayyorlang'),
      h('p', { class: 'lead' }, 'Topshiriq bering, qog‘oz testni telefon bilan tekshiring, natijalarni bitta jadvalda ko‘ring.'),
      h('div', { class: 'cta2' }, inside ? h('a', { class: 'btn big gold', href: cab }, mine) : sale ? [h('a', { class: 'btn big gold', href: '#/boshlash' }, 'Bepul boshlash'), h('a', { class: 'btn big line-w', href: '#/namuna' }, 'Namuna sinfni ochish')] : [h('a', { class: 'btn big gold', href: '#/namuna' }, 'Namuna sinfni ochish'), write ? askLink(write, 'btn big line-w') : h('a', { class: 'btn big line-w', href: cab }, 'Ustoz kabinetiga kirish')]),
      inside ? null : h('p', { class: 'who' }, sale ? 'Namunani ro‘yxatdan o‘tmasdan ko‘rasiz.' : 'Ro‘yxatdan o‘tmasdan ko‘rasiz.'),
      write || inside || sale ? null : soon(h('p', { class: 'who' }, 'Kabinetingiz yo‘qmi? Uni ' + M.whoOpens())),
      h('p', { class: 'who' }, 'O‘quvchimisiz? ', h('a', { href: '#/oquvchilar' }, 'O‘quvchilar sahifasi'))),
    scene('scan', 'a'))));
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
  if (M.sale()) { try { await M.need(); lp.append(M.priceBand()); } catch (e) { /* without the prices: they stand behind «Bepul boshlash» too */ } }
  if (contacts) lp.append(h('section', { class: 'lp-sec', id: 'aloqa' }, h('h2', null, 'Bog‘lanish'),
    h('p', { class: 'lead' }, info.about || (sale && (info.tg || info.phone) ? `Savolingiz bo‘lsa, ${[info.tg ? 'yozing' : '', info.phone ? 'qo‘ng‘iroq qiling' : ''].filter(Boolean).join(' yoki ')}.` : null) || (info.tg && info.phone ? 'Kabinet olish uchun yozing yoki qo‘ng‘iroq qiling.' : info.tg ? 'Kabinet olish uchun Telegramda yozing.' : info.phone ? 'Kabinet olish uchun qo‘ng‘iroq qiling.' : null)),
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
  let visual; const moving = () => { if (!visual || visual.isConnected) { const s = scene('score', 'b'); if (visual) visual.replaceWith(s); return s; } };
  if (info.photo) { visual = h('div', { class: 'lp-photo' }); rpc('landing_photo').then((src) => { if (src) fill(visual, h('img', { src, alt: name ? `Ustoz ${name}` : 'Ustoz' })); else moving(); }).catch(moving); } else visual = moving();
  lp.append(h('section', { class: 'lp-sec lp-hero' },
    h('div', null, h('h1', null, 'Huquqshunoslik imtihoniga telefoningizda tayyorlaning'),
      h('p', { class: 'lead' }, 'Milliy sertifikat imtihonidagidek 45 ta savol, 90 daqiqa. Kirish uchun ustozingiz bergan 5 xonali ID kerak.'),
      h('div', { class: 'cta2' }, h('a', { class: 'btn big', href: cab }, inside ? mine : 'ID bilan kirish'), info.quiz || info.wait ? soon(h('button', { class: 'btn big ghost', type: 'button', onclick: () => { toPart('sinov'); const go = document.querySelector('#sinov .qintro .btn'); if (go) go.click(); } }, '1 daqiqalik sinov')) : null),
      inside ? null : soon(h('p', { class: 'who' }, name ? `ID yo‘qmi? Uni ustoz ${name} beradi. ` : 'ID yo‘qmi? Uni ustozingiz beradi. ', write ? askLink(write) : [info.quiz ? 'Sinov va ' : '', h('a', { href: '#/qollanma' }, info.quiz ? 'qo‘llanma' : 'Qo‘llanma'), ' IDsiz ochiq.'])),
      h('p', { class: 'who' }, 'Ustozmisiz? ', h('a', { href: '#/ustozlar' }, 'Ustozlar sahifasi'))),
    visual));
  if (info.quiz) { const q = h('section', { class: 'lp-sec', id: 'sinov' }); lp.append(q); quizBlock(q); }
  if (exam) lp.append(h('section', { class: 'lp-sec join' }, exam));
  lp.append(h('section', { class: 'lp-sec join', id: 'materiallar' }, h('div', { class: 'mats' },
    h('article', { class: 'mat free' }, h('h3', null, 'Bepul qo‘llanma'), h('p', null, 'Imtihon formati, sertifikat darajalari va 40 ta hujjat ro‘yxati.'), h('a', { class: 'btn ghost', href: '#/qollanma' }, 'Qo‘llanmani ochish', icon('next', 's'))),
    mockCards(mats, '45 ta savol, 90 daqiqa. Natija darhol ko‘rinadi.', () => h('a', { class: 'btn white', href: cab }, inside ? mine : 'ID bilan kirish', icon('next', 's'))),
    inside || !ask() ? null : h('article', { class: 'mat' }, h('h3', null, 'Ustozingizga ayting'),   // only while a teacher who gets interested can reach the owner
      h('button', { class: 'btn ghost', type: 'button', id: 'tellTeacher', onclick: tellTeacher }, icon('send', 's'), 'Ustozimga yuborish')))));
  lp.append(h('section', { class: 'lp-sec', id: 'ichida' }, h('h2', null, 'Platforma ichida'),
    strip(topics ? [['img/shot-map.webp', 'Darslar, kartochkalar, mashqlar'], ['img/shot-lesson.webp', 'Qonunning asl matni'], ['img/shot-mock.webp', 'Mock natijasi va tahlili']]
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
  const lp = blank('', `Bepul qo‘llanma — ${brand()}`, [['#/', 'Bosh sahifa'], ['#format', 'Format'], ['#darajalar', 'Darajalar'], ['#varaq', 'Javoblar varaqasi'], ['#/qonunlar', 'Qonunlar']]);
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

M.front = { blank, foot };
M.on(/^$/, viewFront); M.on(/^ustozlar$/, viewForTeachers); M.on(/^oquvchilar$/, viewForStudents);
M.on(/^qollanma$/, viewGuide);
const prevStop = M.stopAll;
M.stopAll = () => { if (M.stopQuiz) M.stopQuiz(); if (prevStop) prevStop(); };
})();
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
    if (!(await M.leave(`Bu telefonda ${me && me.name ? me.name : 'boshqa o‘quvchi'} kirgan. Chiqib, ${qrId} ID bilan kirasizmi?${me && me.id ? M.goes(me.id, true) : ''}`, 'Ha, almashtirish', 'Boshqa ID', qrId))) { if (location.hash === at) location.hash = '#/s'; return; }   // closed because another address was opened: that one goes on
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

/* the teachers' door (#/ustoz) and the owner's (#/owner, `own`). Where there are several classes the owner's password field stands only at the owner's door */
async function viewTeacherLogin(own, open) {
  if (M.tTok() && !own) { location.hash = '#/t'; return; }
  try { S.info = await rpc('app_info'); } catch (e) {}
  const info = S.info || {};
  if (!own && !info.setup && !/\?tel\b/.test(location.hash) && await M.knownDoor()) return;      // ?tel: somebody comes with a phone number, whoever used this device before
  const main = M.page({ title: own ? 'Platforma egasi' : 'Ustoz kabineti', back: own ? '#/' : '#/ustozlar', cls: 'narrow' });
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
  if (!own && M.many()) {      // a teacher comes with a phone number or with the own link
    const tel = M.phoneIn(), link = M.haveLink(!tel); fill(main, h('div', { class: 'auth' }, h('div', { class: 'hello' }, M.mark(), h('h1', null, 'Ustoz kabineti'), tel ? null : h('p', null, 'Sizga yuborilgan shaxsiy havola bilan kiring.')), tel, link)); return;
  }
  const pw = M.pwField({ id: 'tPw', autocomplete: 'current-password', placeholder: 'Parol' });
  const go = h('button', { class: 'btn block big', type: 'submit', id: 'tGo' }, 'Kirish');
  const form = h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; M.busy(go, true, '');
      try { const r = await rpc('teacher_signin', { p_password: pw.inp.value }); if (r.ok) return done(r); err.textContent = r.err === 'bad_login' ? 'Parol noto‘g‘ri.' : M.msgOf(r.err); M.snd('no'); }
      catch (e2) { err.textContent = M.msgOf(e2); }
      M.busy(go, false, 'Kirish');
    } }, h('label', { class: 'field' }, h('span', null, 'Parol'), pw.el), err, go,
      h('p', { class: 'small muted', style: 'margin:14px 0 0' }, 'Bu qurilmada 90 kun ochiq turadi; har kirganingizda muddat yangilanadi.'));
  main.append(h('div', { class: 'auth' }, h('div', { class: 'hello' }, M.mark(), h('h1', null, own ? 'Platforma egasi' : 'Ustoz kabineti'), h('p', null, open ? `Bu qurilmada ${open} kabineti ochiq. Kirsangiz, u yopiladi.` : own || !info.teacher ? 'Parolingiz bilan kiring.' : `Xush kelibsiz, ${info.teacher}.`)), form,
    own ? h('p', { class: 'center small' }, h('a', { href: M.tTok() ? '#/t' : M.teacherDoor() }, 'Men ustozman')) : null));
  setTimeout(() => pw.inp.focus(), 60);
}
M.ownerDoor = (open) => viewTeacherLogin(true, open);

/* what leaves the phone with a student: said before, at sign-out and (`other`: whose it is) when a second login card is scanned */
M.goes = (id, other) => {
  const n = LS.json('xato:' + id, []).length, rev = LS.keys(`korib:${id}:`).length, list = `Xatolarim ro‘yxati (${n} ta savol)`; if (!n && !rev) return '';
  const what = !rev ? list : n ? `${list} va mock javoblari tahlili` : `${other ? 'mock' : 'Mock'} javoblari tahlili`;
  return other ? ` ${id} ID egasining ${what} bu telefondan o‘chadi, natijalari (ballar) saqlanib qoladi.` : ` ${what} bu telefondan o‘chadi, natijalaringiz ${rev ? '(ballar)' : 'esa'} saqlanib qoladi.`;
};
/* the question before somebody leaves this phone (`next`: the ID that comes instead). An exam of theirs that has not arrived is said first, and sending it is the main button: it opens the exam's own page, which sends it and says what happened. Leaving stays possible (no internet, refused): the exam waits on the phone under its ID; when sending fails, that page has the way out too (S.left). true = leave */
M.leave = (text, yes, title, next) => {
  const all = M.exams().filter((w) => w.kind !== 'lost'), late = all.filter((w) => w.kind !== 'run'), l = late.length ? late : all; if (!l.length) return M.confirm(text, yes, false, title);
  const names = [...new Set(l.map((w) => w.p.t || 'Mock imtihon'))].join(', '), kind = late.length ? 'Yuborilmagan' : 'Boshlangan', stay = next ? 'Baribir almashtirish' : 'Baribir chiqish';
  return new Promise((res) => {
    let said = false; const end = (v, to) => { said = true; m.close(); res(v); if (to) location.hash = to; };
    const m = M.modal({ title, cls: 'ask', onClose: () => { if (!said) res(false); }, body: [
      h('div', { class: 'proof', style: 'margin:4px 0 12px' }, icon('info'), h('div', null, h('b', null, `${kind} imtihon bor: ${names}.`), ` U faqat shu telefonda turadi, chiqqandan keyin ham o‘chmaydi. Yuborilmaguncha ustoz natijani ko‘rmaydi.${next ? ` Yuborgach, ${next} ID havolasini yana oching.` : ''}`)),
      h('p', { style: 'margin:4px 0 8px;font-size:16px' }, text)],
      foot: [h('button', { class: 'btn ghost grow', onclick: () => end(true) }, stay), h('button', { class: 'btn grow', id: 'sendFirst', onclick: () => { const at = location.hash; M.S.left = { id: M.meId(), say: stay, go: next ? () => { location.hash = at; } : M.logoutStudent }; end(false, l[0].href); } }, late.length ? 'Avval yuborish' : 'Imtihonga qaytish')] });
  });
};
M.logoutStudent = async () => { const t = M.sTok(), id = (M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id; if (id) { LS.del('xato:' + id); LS.del('mockar:' + id); LS.del('race:' + id); } LS.keys('korib:').forEach((k) => LS.del(k)); LS.del('s'); LS.del('me'); M.S.me = null; M.forget(); try { await rpc('logout', { p_token: t }); } catch (e) {} location.hash = '#/'; };
M.logoutTeacher = async () => { const t = M.tTok(); LS.del('t'); M.S.tme = null; M.forget(); try { await rpc('logout', { p_token: t }); } catch (e) {} location.hash = '#/'; };
M.on(/^kirish$/, viewStudentLogin);
M.on(/^kirish\/([1-9]\d{4})$/, viewStudentLogin);   // from the QR code on a login card
M.on(/^k\/([1-9]\d{4})\/(\d{6})$/, viewStudentLogin);   // the same for a new student: number and start code
M.on(/^ustoz$/, () => viewTeacherLogin());
})();
/* DEMO-LAW · student app: home, journey maps, ranking, profile, certificate, paper results */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const tok = () => M.sTok();
const firstName = (n) => { const p = String(n || '').trim().split(/\s+/); return p.length > 1 && /(ov|ev|ova|eva|iy|yeva|yev)$/i.test(p[0]) ? p[1] : p[0]; };
M.firstName = firstName;

async function loadHome(force) {
  if (!force && S.home && Date.now() - S.home._at < 15000) return S.home;
  const d = await rpc('s_home', { p_token: tok() }); d._at = d._at || Date.now(); S.home = d;      // _at stands already on a kept answer: when it really came
  const seenGifts = LS.json('gifts:' + d.me.id, null);
  if (seenGifts && d.gifts.length > seenGifts.length) {
    const g = M.GIFTS.find(([s]) => s === d.gifts[d.gifts.length - 1]);
    setTimeout(() => { M.snd('streak'); M.vib([30, 50, 30]); M.toast(`🔥 ${g[0]} kun ketma-ket! Sovg‘a: +${g[1]} km va yangi avatar`, 'ok'); M.confetti(); }, 500);
  }
  LS.put('gifts:' + d.me.id, d.gifts);
  return d;
}
M.loadHome = loadHome;

/* "Xatolarim": wrong answers from checked exercises and finished mocks, one list per student on this device (cleared at sign-out).
   An item waits ("due") until the student answers that question right: in the list's own practice or in a later attempt. */
/* spaced: a right answer brings the question back in 3 days, then in 7; right on three different days = fixed; wrong = from the start */
const GAPS = [3, 7], dayAt = (plus) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (plus || 0)); return d.getTime(); };
/* answers given in the practice of mistakes today: on this phone only, for the daily goal */
const bump = () => { const k = 'bugun:' + M.meId(), t = dayAt(0), x = LS.json(k, null); LS.put(k, { d: t, n: (x && x.d === t ? x.n : 0) + 1 }); };
const isDue = (x) => x.due && !(x.next > Date.now());
M.xato = {
  key: () => 'xato:' + ((M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id || ''),
  all() { return LS.json(M.xato.key(), []); },
  put(l) { LS.put(M.xato.key(), l.slice(-400)); },
  stats() { const l = M.xato.all(), w = l.filter((x) => x.due), due = w.filter(isDue); return { all: l.length, due: due.length, later: w.length - due.length, rep: due.filter((x) => x.n > 1).length }; },
  note(it, right) {
    const l = M.xato.all(), i = l.findIndex((x) => x.k === it.k);
    if (i >= 0 && it.att && l[i].att === it.att) return;          // the same attempt seen again (a mock result opened twice)
    if (right) {
      const x = l[i]; if (!x || !x.due || x.okDay === dayAt()) return x;      // one right answer a day counts
      x.box = (x.box || 0) + 1; x.okDay = dayAt(); x.att = it.att;
      if (x.box > GAPS.length) { x.due = false; x.fixedAt = Date.now(); delete x.next; } else x.next = dayAt(GAPS[x.box - 1]);
      M.xato.put(l); return x;
    }
    if (!String(it.given || '').trim()) return;                     // left empty: not a mistake to work on (a mock handed in early)
    const o = i >= 0 ? l.splice(i, 1)[0] : { n: 0 };
    l.push(Object.assign(o, it, { n: (o.n || 0) + 1, due: true, at: Date.now(), box: 0, next: 0, okDay: 0 }));
    M.xato.put(l);
  },
};
const stateOf = (m) => (m.done.length >= m.steps.length ? 'done' : m.done.length ? 'go' : 'new');
const BADGE = { new: ['new', 'Yangi'], go: ['go', 'Jarayonda'], done: ['done', 'Tugallangan'] };
const isAt = (d, m, i) => { const s = m.steps[i], o = s.k === 'mock' ? M.examHome(d.maps, s.m, s.x) : null; return !!o && o.m.id === m.id && o.i === i; };      // the exam that is going on (or waits) belongs to this step: the same mock may stand in two tasks
const runAt = (d, m) => m.steps.findIndex((s, i) => s.k === 'mock' && M.examRuns(s.m, s.x) && isAt(d, m, i));      // the step whose exam is going on right now, -1: none
const runSay = (s) => `Imtihon davom etmoqda, soat ${M.fmtTime(M.examRuns(s.m, s.x))} gacha`;
const nextStep = (m) => { for (let i = 0; i < m.steps.length; i++) if (!m.done.includes(i)) return i; return m.steps.length; };

/* ------------------------------------------------------------ the student's own numbers (home and Tahlil)
   Built only from what the server sends about this student: maps and steps (s_home), checked results, km log and
   visit days (s_profile), released paper tests (s_results). A number shows only when there is data behind it. */
const pctOf = (a) => (a && a.total ? Math.round(a.score / a.total * 100) : 0);
const avgOf = (xs) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : null);
const dkey = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const asDate = (d) => (typeof d === 'string' && d.length === 10 ? new Date(d + 'T12:00:00') : new Date(d));
const dm = (d) => { const x = asDate(d); return `${String(x.getDate()).padStart(2, '0')}.${String(x.getMonth() + 1).padStart(2, '0')}`; };
const monday = (back) => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7) - 7 * (back || 0)); return t; };
const inWeek = (d, back) => { const m = monday(back), e = new Date(m); e.setDate(m.getDate() + 7); const x = asDate(d); return x >= m && x < e; };
const trendTxt = (v, u) => (v > 0 ? `▲ +${v}${u}` : v < 0 ? `▼ ${v}${u}` : `= 0${u}`);
const AREA_C = { 1: 'ac1', 2: 'ac2', 3: 'ac3', 0: 'ac0' };
const AREA_I = { 1: 'book', 2: 'scale', 3: 'layers', 0: 'clock' };
const AREA_T = { 1: 'Nazariya', 2: 'Konstitutsiyaviy huquq', 3: 'Huquq sohalari', 0: 'Mock imtihon' };
/* checked exercises of one area, oldest first (term cards are a self-check, so they are not counted) */
const exOf = (p, a) => ((p && p.attempts) || []).filter((x) => x.kind === 'exercise' && x.area === a).reverse();
/* newest k results against the k before them (k up to 5), once there are at least 4 */
const exTrend = (ex) => { const k = Math.min(5, Math.floor(ex.length / 2)); return k < 2 ? null : { v: avgOf(ex.slice(-k).map(pctOf)) - avgOf(ex.slice(-2 * k, -k).map(pctOf)), k }; };
/* every mock exam, oldest first: online mocks and released paper tests (45 points each) */
const mocksOf = (p) => ((p && p.attempts) || []).filter((a) => a.kind === 'mock').map((a) => ({ at: a.at, score: a.score, total: a.total, src: 'onlayn' }))
  .concat(((p && p.paper) || []).map((x) => ({ at: x.date, score: x.total, total: 45, src: 'qog‘oz' }))).sort((a, b) => asDate(a.at) - asDate(b.at));
const meId = () => (M.S.me && M.S.me.id) || (LS.json('me', null) || {}).id || '';
const bar = (pc) => h('span', { class: 'skb' }, h('i', { class: pc >= 80 ? 'g' : pc >= 50 ? 'y' : 'r', style: `width:${Math.max(3, Math.min(100, pc))}%` }));
const ringSvg = (pc) => M.svgEl(`<svg class="shr" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18.5" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/>${pc > 0
  ? `<circle cx="22" cy="22" r="18.5" fill="none" stroke="#E9B949" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(Math.min(100, pc) / 100 * 116.24).toFixed(2)} 200" transform="rotate(-90 22 22)"/>` : ''}</svg>`);
const countUp = (el, key, to) => {
  const from = +(LS.get(key) || 0); LS.set(key, String(to));
  if (!(to > from) || M.reduced()) return;
  const t0 = performance.now(), f = (n) => { const q = Math.min(1, (n - t0) / 1100); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - q, 3))); if (q < 1 && el.isConnected) requestAnimationFrame(f); };
  el.textContent = from; requestAnimationFrame(f);
};

/* ------------------------------------------------------------ home: the dashboard */
const GOAL = 20;
const todayN = (p) => { const t = dayAt(0), x = LS.json('bugun:' + M.meId(), null); return ((p && p.attempts) || []).filter((a) => a.kind !== 'cards' && Date.parse(a.at) >= t).reduce((s, a) => s + a.total, 0) + (x && x.d === t ? x.n : 0); };
function goalPart(d, p) {
  if (!d.maps.length || !p) return null;
  const n = todayN(p), full = n >= GOAL, due = M.xato.stats().due;
  return h('div', { class: 'daygoal' + (full ? ' full' : ''), id: 'goal' },
    h('div', { class: 'go-t' }, h('b', null, 'Bugungi maqsad'), h('span', null, full ? 'Bajarildi!' : `yana ${GOAL - n} ta savol`)),
    h('div', { class: 'go-n' }, h('strong', null, n), h('i', null, `/ ${GOAL} savol`), full ? icon('check') : null),
    h('div', { class: 'go-b', role: 'progressbar', 'aria-label': 'Bugungi maqsad', 'aria-valuemin': 0, 'aria-valuemax': GOAL, 'aria-valuenow': Math.min(n, GOAL) }, h('i', { style: `width:${Math.min(100, n / GOAL * 100)}%` })),
    due ? h('a', { class: 'btn big block white', id: 'goalGo', href: '#/s/xatolar', onclick: () => M.snd('open') }, `${due} ta xatoni takrorlash`, icon('next', 's')) : null);
}
/* four big doors under the next step */
function doors(d, p) {
  const st = d.maps.length ? M.mockStats(d, p) : [], e = M.examNext(), x = M.xato.stats(), dr = d.maps.filter(M.isDrill), one = st.length === 1 ? st[0] : null;
  const door = (c, ic, t, say, href) => h('a', { class: `hq ${c}`, href, onclick: (ev) => { M.snd('open'); const to = c === 'd-drill' && dr.length && document.querySelector('.drl'); if (to) { ev.preventDefault(); to.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth' }); } } }, h('span', { class: 'do-i' }, icon(ic)), h('b', null, t), h('small', null, say));
  return h('nav', { class: 'hqs', 'aria-label': 'Tez kirish' },
    st.length ? door('d-mock', 'clock', 'Mock imtihon', `${st.filter((m) => m.done).length}/${st.length} topshirildi`, one ? `#/s/map/${one.map.id}` : '#/s/mocklar') : null,
    d.maps.length ? door('d-xato dxato', 'xbook', 'Xatolarim', !x.all ? 'Hali xato yo‘q' : x.due ? `${x.due} ta xato takrorlashni kutmoqda` : x.later ? 'Bugungisi tugadi' : 'Hammasi tuzatilgan', '#/s/xatolar') : null,
    dr.length ? door('d-drill', 'layers', 'Mavzu mashqlari', `${dr.length} ta mavzu`, '#/s') : d.maps.length ? door('d-drill', 'chart', 'Tahlil', 'Kuchli va zaif mavzular', '#/s/tahlil') : null,
    door('d-law', 'scale', 'Qonunlar', e ? e.say : '40 ta hujjat', '#/qonunlar'));
}
function heroCard(d, p) {
  const me = d.me, guest = me.kind === 'guest', lv = M.level(me.xp), nx = M.LEVELS[lv.i + 1];
  const all = d.maps.reduce((s, m) => s + m.steps.length, 0), dn = d.maps.reduce((s, m) => s + m.done.length, 0), pc = all ? Math.round(dn / all * 100) : 0;
  const hr = new Date().getHours(), hi = hr < 11 ? 'Xayrli tong' : hr < 17 ? 'Salom' : 'Xayrli kech';
  const lvPct = lv.to ? Math.round((me.xp - lv.from) / (lv.to - lv.from) * 100) : 100;
  const daysLeft = guest && me.until ? Math.max(0, Math.ceil((new Date(me.until) - Date.now()) / 864e5)) : null;
  const cta = guest ? 'Hamma uchun ochilgan topshiriqlar. Guruhga qo‘shilish uchun ustozga yozing.'
    : me.gap ? ['🎯 Keyingi o‘ringacha ', h('span', { style: 'white-space:nowrap' }, `yana ${me.gap} km`)] : !me.xp ? '⚡ Birinchi km ni hozir bosib o‘ting' : me.of > 1 ? '🏆 Birinchi o‘rindasiz — shunday davom eting!' : '🏆 Guruh reytingida birinchisiz';
  const xpB = h('b', { class: 'num' }, me.xp);
  const el = h('section', { class: 'sthero hero1' },
    h('div', { class: 'sh-top' },
      h('a', { class: 'sh-av', href: '#/s/profil', 'aria-label': 'Profil' }, M.ava(me.avatar, me.xp)),
      h('div', { class: 'sh-hi' }, h('small', null, hi + ','), h('h1', null, firstName(me.name)),
        h('div', { class: 'sh-meta' }, guest ? [h('span', null, 'Mehmon'), h('span', null, `${daysLeft} kun qoldi`)] : [h('span', null, 'ID ' + me.id), h('span', null, me.group || 'Guruhsiz')],
          h('span', { class: 'sh-fire' + (me.streak.cur ? ' on' : ''), title: `${me.streak.cur} kun ketma-ket` }, icon('flame', 's'), `${me.streak.cur} kun`))),
      h('div', { class: 'sh-ring', title: 'Umumiy progress' }, ringSvg(pc), h('div', null, h('b', null, pc + '%'), h('small', null, 'bajarildi')))),
    goalPart(d, p));
  const low = h('section', { class: 'sthero low' },
    h('div', { class: 'sh-stats' },
      guest ? h('div', null, h('b', null, daysLeft), h('span', null, 'kun qoldi'))
        : h('a', { href: '#/s/reyting' }, h('b', null, me.rank || 1, h('i', null, '-o‘rin')), h('span', null, `${me.of || 1} kishi ichida`)),
      h('div', null, xpB, h('span', null, 'jami km')),
      h('div', null, h('b', null, dn, h('i', null, '/' + all)), h('span', null, 'qadam'))),
    h('div', { class: 'sh-lv' }, h('div', { class: 'sh-lvr' }, h('span', { class: 'sh-lvb', style: `--lc:${lv.color}` }, lv.name),
      h('small', null, nx ? `«${nx[1]}» darajasigacha ${nx[0] - me.xp} km` : 'Eng yuqori daraja!')),
      h('div', { class: 'prog gold' }, h('i', { style: `width:${lvPct}%` }))),
    h('p', { class: 'sh-cta' }, cta));
  setTimeout(() => countUp(xpB, 'xpseen:' + me.id, me.xp), 120);
  return [el, low];
}
/* are the full answers of the last hand-in still on this phone, and the step they belong to (none while its questions are paused: the page would be closed) */
const answersKept = (mt, x) => !!LS.get(M.exKey('korib', mt, x));
const lastAt = (d, mt, x) => { const l = LS.json(M.exKey('mocklast', mt, x), null) || {}, is = (m, i) => { const s = m.steps[i]; return !!s && s.k === 'mock' && s.m === mt && s.x === x; }, m = d.maps.find((y) => y.id === l.map && is(y, l.step)); return m && !m.paused ? `#/s/o/${m.id}/${l.step}` : null; };
/* the map to continue: the one whose exam is running, else the unfinished one with the newest checked result, else one already started, else the first;
   for somebody who has not begun anything the first one that does not open with a 90-minute mock */
function nextCard(d, p) {
  const open = d.maps.filter((m) => m.done.length < m.steps.length), atts = (p && p.attempts) || [], last = atts[0], run = d.maps.find((m) => runAt(d, m) >= 0);
  /* the last result; of a mock it leads to its page, while the answers are still on this phone */
  const lm = last && last.kind === 'mock' && answersKept(last.material, last.section) && !M.examHome(d.maps, last.material, last.section) ? lastAt(d, last.material, last.section) : null;
  const lastLine = last ? h(lm ? 'a' : 'p', { class: 'dn-last', href: lm, style: lm ? 'min-height:44px' : null }, icon('check', 's'), h('span', null, 'Oxirgi: ', h('b', null, last.title || last.mtitle || 'Mashq'), ` · ${last.score}/${last.total} · ${M.ago(last.at)}`)) : null;
  if (!open.length && !run) return h('section', { class: 'card dnext' }, h('div', { class: 'dn-h' }, h('span', { class: 'dn-k' }, 'Keyingi qadam')),
    h('p', { class: 'dn-all' }, '🏆 Barcha topshiriqlarni tugatdingiz! Yangilarini ustoz beradi.'), lastLine);
  let m = null, bt = 0;
  for (const x of open) {
    const keys = new Set(x.steps.map((s) => s.m + ':' + s.x));
    for (const a of atts) if (keys.has(a.material + ':' + a.section)) { const t = Date.parse(a.at); if (t > bt) { bt = t; m = x; } }
  }
  m = run || m || open.find((x) => x.done.length) || (!atts.length && !d.maps.some((x) => x.done.length) && open.find((x) => x.steps[0].k !== 'mock')) || open[0];
  const i = run ? runAt(d, run) : nextStep(m), s = m.steps[i], [ic, kl] = M.KIND[s.k] || ['book', 'Dars'];
  return h('section', { class: 'card dnext' },
    h('div', { class: 'dn-h' }, h('span', { class: 'dn-k' }, 'Keyingi qadam'), h('span', { class: 'dn-sec' }, AREA_T[m.area])),
    h('a', { class: 'dn-main', href: run || (M.isMock(m) && M.hasHub(d)) ? `#/s/o/${m.id}/${i}` : `#/s/map/${m.id}?q=${i}`, onclick: () => M.snd('open') },
      h('span', { class: 'dn-cov bn-' + (m.banner || 'emerald') }, icon(ic)),
      h('span', { class: 'dn-tx' }, h('b', null, m.title), h('small', run ? { style: 'white-space:normal' } : null, run ? runSay(s) : `${i + 1}-qadam / ${m.steps.length} · ${s.t}`),
        h('span', { class: 'dn-meta' }, String(s.t).toLowerCase().startsWith(kl.toLowerCase()) ? null : h('em', null, kl), h('em', { class: 'xp' }, `+${m.xp} km`), h('em', null, `${m.done.length}/${m.steps.length} bajarildi`))),
      h('span', { class: 'dn-go' + (M.isShut(s) ? ' shut' : '') }, h('span', null, M.isShut(s) ? 'Hozir yopiq' : s.k === 'mock' && M.examWaits(s.m, s.x) && isAt(d, m, i) ? 'Yuborish' : run || m.done.length ? 'Davom etish' : 'Boshlash'), icon('next', 's'))),
    lastLine);
}
function xatoCard() {
  const st = M.xato.stats();
  return h('a', { class: 'card dxato', href: '#/s/xatolar', onclick: () => M.snd('open') },
    h('span', { class: 'dx-ic' }, icon('xbook')),
    h('span', { class: 'dx-t' }, h('b', null, 'Xatolarim'), h('small', null, !st.all ? 'Mashq va mock imtihondagi xatolaringiz bir joyda: savol, javobingiz va to‘g‘ri javob.'
      : st.due ? `${st.due} ta xato takrorlashni kutmoqda${st.rep ? ` · ${st.rep} tasi qayta xato qilingan` : ''}` : st.later ? `Bugungi takrorlash tugadi. ${st.later} ta savol keyinroq qaytadi.` : 'Hamma xatolar tuzatilgan. Barakalla!')),
    h('span', { class: 'dx-go' }, h('span', null, st.due ? 'Ishlash' : 'Ochish'), icon('next', 's')));
}
/* this week (Monday to Sunday) next to last week: days on the platform, checked results, finished steps, km */
function weekCard(d, p) {
  const days = new Set((p.days || []).map((x) => String(x).slice(0, 10))), mon = monday(0), today = dkey(new Date());
  const giftAt = new Set((p.gifts || []).map((g) => g.at)), steps = (p.xplog || []).filter((e) => !giftAt.has(e.at));
  const cnt = (b) => ({ days: [...days].filter((x) => inWeek(x, b)).length, ex: (p.attempts || []).filter((a) => a.kind !== 'cards' && inWeek(a.at, b)).length,
    st: steps.filter((e) => inWeek(e.at, b)).length, xp: (p.xplog || []).filter((e) => inWeek(e.at, b)).reduce((s, e) => s + e.xp, 0) });
  const c = cnt(0), l = cnt(1), had = [...days].some((x) => asDate(x) < mon) || (p.attempts || []).some((a) => asDate(a.at) < mon);
  const cmp = (x, y) => (had ? h('small', { class: x > y ? 'up' : x < y ? 'dn' : '' }, `o‘tgan hafta: ${y}`) : null);
  const cells = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((w, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dkey(x), on = days.has(k);
    return h('span', { class: 'dw-d' + (on ? ' on' : '') + (k === today ? ' td' : '') + (k > today ? ' fu' : '') }, h('i', null, on ? icon('check', 's') : null), h('small', null, w)); });
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const nx = M.GIFTS.find((g) => d.me.streak.best < g[0]);
  return h('section', { class: 'card dweek' },
    h('div', { class: 'dw-h' }, h('h2', null, 'Bu hafta'), h('small', null, `${dm(mon)} – ${dm(sun)}`)),
    h('div', { class: 'dw-days', role: 'img', 'aria-label': `Bu hafta ${c.days} kun platformaga kirdingiz` }, cells),
    h('div', { class: 'dw-n' },
      h('div', null, h('b', null, c.days, h('i', null, '/7')), h('span', null, 'kun faol'), cmp(c.days, l.days)),
      h('div', null, h('b', null, c.ex), h('span', null, 'mashq tekshirildi'), cmp(c.ex, l.ex)),
      h('div', null, h('b', null, c.st), h('span', null, 'qadam bajarildi'), cmp(c.st, l.st)),
      h('div', null, h('b', null, c.xp), h('span', null, 'km bosib o‘tildi'), cmp(c.xp, l.xp))),
    nx && d.me.kind !== 'guest' ? h('p', { class: 'dw-g' }, '🎁 Keyingi sovg‘a: ', h('b', null, `${nx[0]} kun ketma-ket`), ` — yana ${Math.max(1, nx[0] - d.me.streak.cur)} kun. +${nx[1]} km va yangi avatar.`) : null);
}
function areaTile(a, p) {
  let s = null;
  if (a === 0) {
    const ms = mocksOf(p);
    if (ms.length) { const l = ms[ms.length - 1], pv = ms[ms.length - 2]; s = { big: l.score, of: '/' + l.total, sub: `oxirgi mock · ${l.src}`, pc: pctOf(l), tr: pv ? { v: l.score - pv.score, u: ' ball', w: 'oldingisidan' } : null }; }
  } else {
    const ex = exOf(p, a);
    if (ex.length) { const pc = avgOf(ex.slice(-10).map(pctOf)), t = exTrend(ex); s = { big: pc, of: '%', sub: `${ex.length} ta mashq o‘rtachasi`, pc, tr: t ? { v: t.v, u: '%', w: `oldingi ${t.k} tadan` } : null }; }
  }
  return h('a', { class: 'dtile ' + AREA_C[a] + (s ? '' : ' none'), href: '#/s/tahlil?a=' + a, onclick: () => M.snd('tap') },
    h('span', { class: 'di' }, icon(AREA_I[a])), h('b', { class: 'dt-n' }, AREA_T[a]),
    s ? [h('strong', null, s.big, h('small', null, s.of)), h('span', { class: 'ds' }, s.sub), h('span', { class: 'dbar' }, h('i', { style: `width:${Math.max(4, Math.min(100, s.pc))}%` })),
      s.tr ? h('span', { class: 'dtr ' + (s.tr.v > 0 ? 'up' : s.tr.v < 0 ? 'dn' : '') }, trendTxt(s.tr.v, s.tr.u), ' ', h('small', null, s.tr.w)) : null]
      : [h('strong', { class: 'na' }, '—'), h('span', { class: 'ds' }, 'Hali natija yo‘q')]);
}
const tilesCard = (p) => h('section', { class: 'dsk' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Yo‘nalishlarim'), h('a', { href: '#/s/tahlil' }, 'Batafsil tahlil', icon('next', 's'))),
  h('div', { class: 'dsk-g' }, [1, 2, 3, 0].map((a) => areaTile(a, p))));

/* an exam that has not arrived: said on top, also when its map is gone. A running one only when no map leads to it any more */
function unsentCard(d) {
  const at = (w) => d.maps.find((m) => m.steps.some((s) => s.m === w.mt && s.x === w.x)), l = M.exams().filter((w) => w.kind !== 'run' || !at(w)); if (!l.length) return null;
  return h('section', { class: 'card warnc', id: 'unsent' }, h('h2', null, 'Yuborilmagan imtihon'), l.map((w) => h('div', { class: 'payrow' }, h('span', null, h('b', null, w.p.t || (at(w) || {}).title || 'Mock imtihon'), h('small', null, w.kind === 'lost' ? 'U siznikimi?' : `${w.of} tadan ${w.n} ta javob, shu telefonda saqlangan`)), h('a', { class: 'btn', href: w.href }, w.kind === 'done' ? 'Yuborish' : 'Ochish'))));
}
async function viewHome() {
  S.left = null;
  const main = M.page({ title: S.info.brand || 'DEMO-LAW', sub: 'Huquqshunoslik', tabs: 'student' });
  M.loading(main);
  const [d, p] = await Promise.all([loadHome(true), rpc('s_profile', { p_token: tok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }), M.mockFeed()]);
  /* the tasks come right after the next step. A full set of mocks gets one block with a bubble per mock; topic drills get one line each */
  const hub = M.hasHub(d), cards = d.maps.filter((m) => !(hub && M.isMock(m)) && !M.isDrill(m)), drl = M.drillHome(d, p);
  const tasks = [1, 2, 3, 0].map((a) => { const ms = cards.filter((m) => m.area === a); return ms.length ? [h('div', { class: 'sec-h' }, h('h2', null, M.AREA[a]), h('span', null, `${ms.filter((m) => stateOf(m) === 'done').length}/${ms.length} tugallangan`)), h('div', { class: 'maps', style: 'margin-bottom:14px' }, ms.map((m) => mapCard(d, m)))] : null; });
  const [top, low] = heroCard(d, p);
  fill(main, top, unsentCard(d),
    d.maps.length ? nextCard(d, p) : h('div', { class: 'card empty' }, icon('map'), h('h3', null, 'Hali topshiriq yo‘q'), h('p', null, 'Ustoz topshiriq berganda shu yerda paydo bo‘ladi.')),
    doors(d, p), hub ? M.mockHome(d, p) : null, cards.length ? h('h2', { class: 'allh' }, hub || drl ? 'Darslar va topshiriqlar' : 'Barcha topshiriqlar') : null, tasks, drl,
    low, p ? weekCard(d, p) : null, p && d.maps.length ? tilesCard(p) : null,
    d.paper ? h('a', { class: 'card row nw dpaper', href: '#/s/qogoz' }, icon('doc'), h('div', { class: 'grow' }, h('b', null, 'Qog‘oz test natijalari'), h('div', { class: 'small muted' }, `${d.paper} ta natija e’lon qilingan`)), icon('next')) : null);
  M.shutAsk();
}
function mapCard(d, m) {
  const run = runAt(d, m), st = run >= 0 ? 'go' : stateOf(m), [bc, bl] = BADGE[st], pct = Math.round(m.done.length / m.steps.length * 100), shut = st !== 'done' && M.isShut(m.steps[nextStep(m)]);
  const href = run >= 0 ? `#/s/o/${m.id}/${run}` : st === 'done' ? `#/s/sert/${m.id}` : `#/s/map/${m.id}`;
  return h('a', { class: 'mapcard', href, onclick: () => M.snd('open') },
    h('div', { class: 'ban bn-' + (m.banner || 'emerald') }, h('span', { class: 'area' }, M.AREA_S[m.area]), h('span', { class: 'badge ' + bc }, bl),
      M.svgEl(`<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${M.ICONS[m.area ? 'scale' : 'clock']}</svg>`)),
    h('div', { class: 'bd' }, h('h3', null, m.title), m.note ? h('p', null, m.note) : null,
      m.paused ? h('span', { class: 'draftnote' }, icon('clock', 's'), 'Savollar yangilanmoqda') : m.draft ? h('span', { class: 'draftnote' }, icon('info', 's'), M.draftSay('Ustoz tekshiruvida')) : null,
      h('div', { class: 'prog' + (st === 'done' ? ' gold' : '') }, h('i', { style: `width:${pct}%` })),
      h('div', { class: 'foot' }, h('small', null, `${m.done.length}/${m.steps.length} qadam · har qadam ${m.xp} km`),
        h('span', { class: 'btn sm' + (shut ? ' ghost' : st === 'done' ? ' gold' : '') }, shut ? 'Hozir yopiq' : st === 'new' ? 'Boshlash' : st === 'go' ? 'Davom etish' : 'Sertifikat'))));
}

/* ------------------------------------------------------------ journey map */
const PROOF = {
  lesson: 'Darsni oching va kamida 1 daqiqa o‘qing — shundan keyin «Bajardim» ishlaydi.',
  cards: 'Kartochkalarni oxirigacha ko‘rib, o‘zingizni tekshiring.',
  exercise: 'Mashqni bajaring va «Tekshirish»ni bosing.',
  mock: 'Mock imtihonni oxirigacha topshiring.',
};
async function viewMap(id) {
  const from = location.hash, was = S.home, slow = !was || Date.now() - was._at >= 15000; if (slow) M.loading(M.page({ title: '', back: '#/s', tabs: 'student' }));      // a tap is answered at once
  const d = await loadHome(); if (location.hash !== from) return;      // gone on meanwhile: this page does not cover the next one
  const m = d.maps.find((x) => x.id === id);
  if (!m) { M.toast(M.MSG.not_found, 'bad'); location.hash = '#/s'; return; }
  const main = M.page({ title: m.title, sub: M.AREA_S[m.area], back: '#/s', tabs: 'student' });
  const n = m.steps.length, cur = nextStep(m), finished = cur >= n, run = runAt(d, m);
  main.append(...[h('div', { class: 'jhead bn-' + (m.banner || 'emerald') },
    h('span', { class: 'badge', style: 'background:rgba(255,255,255,.92);color:#10261E' }, BADGE[run >= 0 ? 'go' : stateOf(m)][1]),
    h('h1', null, m.title), m.note ? h('p', null, m.note) : null,
    h('div', { class: 'prog' }, h('i', { style: `width:${Math.round(m.done.length / n * 100)}%` })),
    h('div', { class: 'row between', style: 'margin-top:8px' }, h('small', null, `${m.done.length}/${n} qadam`), h('small', null, `har qadam ${m.xp} km`))),
    run >= 0 ? h('section', { class: 'card', id: 'mapRun' }, h('p', { style: 'margin:0 0 12px;font-weight:650' }, runSay(m.steps[run])), h('a', { class: 'btn big block', href: `#/s/o/${m.id}/${run}`, onclick: () => M.snd('open') }, icon('play', 's'), 'Davom etish')) : null,
    m.draft ? h('div', { class: 'proof' }, icon('info'), h('div', null, M.draftSay('Bu materialdagi tushuntirish va savollar ustoz tekshiruvida. Qonun matnlari o‘zgarishsiz keltirilgan.'))) : null].filter(Boolean));

  /* winding path */
  const pts = []; const GAP = 172, TOP = 80;
  for (let i = 0; i <= n; i++) pts.push([50 + Math.sin(i * 1.15) * 26, TOP + i * GAP]);
  const H = TOP + n * GAP + 90;
  const wrap = h('div', { class: 'jmap', style: `height:${H}px` });
  const W = 100; // percent space for x
  const toX = (x) => x; // percent
  let dDone = '', dRest = '';
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], my = (y1 + y2) / 2;
    const seg = `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2} `;
    if (i < m.done.length && m.done.includes(i)) dDone += seg; else dRest += seg;
  }
  const svg = M.svgEl(`<svg class="path" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${dRest}" fill="none" stroke="var(--line2)" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 16" vector-effect="non-scaling-stroke"/>
    <path d="${dDone}" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
  wrap.append(svg);
  m.steps.forEach((s, i) => {
    const done = m.done.includes(i), isCur = i === cur, lock = !done && !isCur;
    const [ic] = M.KIND[s.k] || ['book'];
    const btn = h('button', { 'aria-label': `${i + 1}-qadam: ${s.t}${done ? ' (bajarilgan)' : lock ? ' (yopiq)' : ''}` }, icon(done ? 'check' : lock ? 'lock' : ic));
    const node = h('div', { class: 'jnode ' + (done ? 'done' : isCur ? 'cur' : 'lock'), style: `left:${toX(pts[i][0])}%;top:${pts[i][1]}px` },
      isCur ? h('span', { class: 'here' }, 'Siz shu yerdasiz') : null, btn, h('span', { class: 'lbl' }, s.t));
    btn.onclick = () => {
      if (lock) { M.snd('lock'); M.vib([20, 30, 20]); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); M.toast('Avval oldingi qadamni bajaring'); return; }
      M.snd('open'); stepSheet(d, m, i, done);
    };
    wrap.append(node);
  });
  const cert = h('div', { class: 'jnode cert ' + (finished ? 'done' : 'lock'), style: `left:${pts[n][0]}%;top:${pts[n][1]}px` },
    h('button', { 'aria-label': 'Sertifikat', onclick: (e) => {
      if (finished) { M.snd('cert'); location.hash = `#/s/sert/${m.id}`; return; }
      M.snd('lock'); M.vib([20, 30, 20]); const nd = e.currentTarget; nd.classList.remove('shake'); void nd.offsetWidth; nd.classList.add('shake'); M.toast('Sertifikat barcha qadamlar bajarilganda ochiladi');
    } }, icon('award', 'l')), h('span', { class: 'lbl' }, 'Sertifikat'));
  wrap.append(cert);
  main.append(wrap);
  setTimeout(() => { const c = wrap.querySelector('.jnode.cur'); if (c && cur > 1) c.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' }); }, 120);
  /* "Keyingi qadam" on the home page: #/s/map/<id>?q=<step> opens that step's sheet (once: the address loses ?q=) */
  const q = /[?&]q=(\d+)/.exec(location.hash);
  if (q) {
    history.replaceState(null, '', '#/s/map/' + id);
    const i = +q[1];
    if (m.steps[i] && (i === cur || m.done.includes(i))) setTimeout(() => { if (location.hash === '#/s/map/' + id) stepSheet(d, m, i, m.done.includes(i)); }, 380);
  }
}
function stepSheet(d, m, i, done) {
  const s = m.steps[i], [ic, kl] = M.KIND[s.k] || ['book', 'Dars'];
  const open = h('a', { class: 'btn grow', href: `#/s/o/${m.id}/${i}` }, icon('play', 's'), i === runAt(d, m) ? 'Davom etish' : done ? 'Qayta ochish' : 'Ochish');
  const mark = h('button', { class: 'btn soft grow', disabled: done }, done ? 'Bajarilgan' : 'Bajardim');
  const sh = M.modal({ title: `${i + 1}-qadam`, sheet: true, body: [
    h('div', { class: 'sheet-step' }, h('div', { class: 'kind' }, icon(ic)), h('div', null, h('h3', { style: 'margin:0' }, s.t), h('div', { class: 'muted small' }, `${kl} · +${m.xp} km`))),
    h('div', { class: 'proof' }, icon(done ? 'check' : 'info'), h('div', null, M.isShut(s) ? M.MSG.shut : done ? 'Bu qadam bajarilgan. Takrorlash uchun yana ochishingiz mumkin.' : PROOF[s.k] || PROOF.lesson))],
    foot: [mark, open] });
  mark.onclick = async () => {
    M.busy(mark, true, '');
    try {
      const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: i, p_done: true, p_info: null });
      sh.close(); S.home = null; M.celebrate(r.gain, r.finished);
      if (r.finished) { const from = location.hash; setTimeout(() => { if (location.hash === from) location.hash = `#/s/sert/${m.id}`; }, 1300); } else M.route(true);
    } catch (e) {
      M.busy(mark, false, 'Bajardim');
      if (e.code === 'need_proof') { M.snd('no'); M.vib(50); M.toast(PROOF[s.k] || M.MSG.need_proof, 'bad'); }
      else M.toast(M.msgOf(e), 'bad');
    }
  };
}

/* ------------------------------------------------------------ Tahlil: results by area, from the student's own data */
const jump = (a) => { const el = document.getElementById('tl-' + a); if (el) el.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'start' }); };
/* mock answers by area: released paper tests (server) and online mocks scored on this device (kept at hand-in) */
function mockArea(paper, a) {
  let ok = 0, of = 0, n = 0;
  for (const r of paper || []) { const mx = [...String(r.areas || '')].filter((c) => c === String(a)).length; if (mx) { ok += r['a' + a] || 0; of += mx; n++; } }
  for (const r of LS.json('mockar:' + meId(), [])) { const x = r.areas && r.areas[a]; if (x && x.total) { ok += x.score; of += x.total; n++; } }
  return n ? { ok, of, n, pc: Math.round(ok / of * 100) } : null;
}
const tlHead = (a, title, sub) => h('div', { class: 'tls-h' }, h('span', { class: 'di' }, icon(AREA_I[a])), h('div', null, h('h2', null, title), h('small', null, sub)));
const startLink = (d, a) => { const mp = d.maps.find((m) => m.area === a && m.done.length < m.steps.length) || d.maps.find((m) => m.area === a);
  return mp ? h('a', { href: '#/s/map/' + mp.id }, `Boshlash: ${mp.title} →`) : null; };
function areaSection(a, d, p, paper) {
  const ex = exOf(p, a), wrap = (...kids) => h('section', { class: 'card tls ' + AREA_C[a], id: 'tl-' + a }, ...kids);
  const head = tlHead(a, M.AREA[a], `${ex.length} ta tekshirilgan mashq`);
  const pm = mockArea(paper, a);
  const mockLine = pm ? h('div', { class: 'tlx' }, h('span', null, h('b', null, 'Mock imtihonlarda'), h('small', null, `${pm.n} ta mock · ${pm.ok}/${pm.of} to‘g‘ri`)), bar(pm.pc), h('em', null, pm.pc + '%')) : null;
  if (!ex.length) return wrap(head, h('p', { class: 'muted tl-empty' }, 'Bu yo‘nalishda hali mashq natijasi yo‘q. ', startLink(d, a)), mockLine);
  const avg = avgOf(ex.slice(-10).map(pctOf)), best = Math.max(...ex.map(pctOf)), t = exTrend(ex);
  const T = {};
  for (const x of ex) { const o = (T[x.material] = T[x.material] || { k: x.material, t: x.mtitle || x.title, ok: 0, of: 0, n: 0 }); o.ok += x.score; o.of += x.total; o.n++; }
  const rows = Object.values(T).map((o) => Object.assign(o, { pc: Math.round(o.ok / o.of * 100) })).sort((x, y) => x.pc - y.pc);
  const weak = rows.find((o) => o.n >= 2 && o.pc < 60), wm = weak && d.maps.find((m) => m.steps.some((s) => s.m === weak.k));
  return wrap(head,
    h('div', { class: 'tls-n' }, h('div', null, h('b', null, avg, h('i', null, '%')), h('span', null, `o‘rtacha · oxirgi ${Math.min(10, ex.length)} ta`)),
      h('div', null, h('b', null, best, h('i', null, '%')), h('span', null, 'eng yaxshi')),
      t ? h('div', null, h('b', { class: t.v > 0 ? 'up' : t.v < 0 ? 'dn' : '' }, (t.v > 0 ? '+' : '') + t.v, h('i', null, '%')), h('span', null, `oldingi ${t.k} tadan`)) : h('div', null, h('b', null, ex.length), h('span', null, 'urinish'))),
    ex.length > 1 ? h('div', { class: 'cwrap' }, barChart(ex.slice(-12).map(pctOf), { suffix: '%', labels: ex.slice(-12).map((x) => dm(x.at)), color: 'var(--sc)', h: 120 })) : null,
    h('h3', { class: 'tl-h3' }, 'Mavzular'),
    h('div', { class: 'tlp' }, rows.map((o) => h('div', { class: 'tlp-r' }, h('span', { class: 'tlp-l' }, h('b', null, o.t, o.n >= 2 && o.pc < 60 ? h('i', { class: 'tag w' }, 'Zaif joy') : o.n >= 2 && o.pc >= 80 ? h('i', { class: 'tag s' }, 'Kuchli') : null),
      h('small', null, `${o.n} ta urinish · ${o.ok}/${o.of} to‘g‘ri`)), bar(o.pc), h('em', null, o.pc + '%')))),
    weak ? h('div', { class: 'tlw' }, h('b', null, `Zaif joy: ${weak.t}`), h('small', null, `${weak.n} ta urinishda ${weak.pc}% to‘g‘ri. Darsni qayta o‘qib, mashqni yana ishlang.`),
      wm ? h('a', { class: 'btn sm', href: '#/s/map/' + wm.id }, 'Topshiriqni ochish', icon('next', 's')) : null) : null,
    mockLine);
}
function mockSection(d, p, paper) {
  const ms = mocksOf(p), wrap = (...k) => h('section', { class: 'card tls ac0', id: 'tl-0' }, ...k);
  const head = tlHead(0, 'Mock imtihonlar', `${ms.length} ta natija · onlayn va qog‘oz`);
  if (!ms.length) return wrap(head, h('p', { class: 'muted tl-empty' }, 'Hali mock imtihon natijasi yo‘q. ', startLink(d, 0)));
  const l = ms[ms.length - 1], pv = ms[ms.length - 2], best = Math.max(...ms.map((x) => x.score));
  const rows = [1, 2, 3].map((a) => ({ a, x: mockArea(paper, a) })).filter((r) => r.x);
  return wrap(head,
    h('div', { class: 'tls-n' }, h('div', null, h('b', null, l.score, h('i', null, '/' + l.total)), h('span', null, `oxirgi · ${l.src}`)), h('div', null, h('b', null, best), h('span', null, 'eng yaxshi')),
      pv ? h('div', null, h('b', { class: l.score > pv.score ? 'up' : l.score < pv.score ? 'dn' : '' }, (l.score > pv.score ? '+' : '') + (l.score - pv.score)), h('span', null, 'oldingisidan')) : h('div', null, h('b', null, ms.length), h('span', null, 'mock'))),
    ms.length > 1 ? h('div', { class: 'cwrap' }, barChart(ms.slice(-10).map((x) => x.score), { max: 45, labels: ms.slice(-10).map((x) => dm(x.at)), color: 'var(--sc)', h: 120 })) : null,
    rows.length ? [h('h3', { class: 'tl-h3' }, 'Yo‘nalishlar bo‘yicha'), h('div', { class: 'tlp' }, rows.map(({ a, x }) => {
      const weak = x.n >= 2 && x.pc < 60, strong = x.n >= 2 && x.pc >= 80;
      return h('div', { class: 'tlp-r' }, h('span', { class: 'tlp-l' }, h('b', null, AREA_T[a], weak ? h('i', { class: 'tag w' }, 'Zaif joy') : strong ? h('i', { class: 'tag s' }, 'Kuchli') : null),
        h('small', null, `${x.n} ta mock · ${x.ok}/${x.of} to‘g‘ri`)), bar(x.pc), h('em', null, x.pc + '%'));
    })), rows.some((r) => r.x.n < 2) ? h('p', { class: 'muted tl-note' }, 'Zaif joyni aniqlash uchun kamida 2 ta mock kerak.') : null] : null);
}
async function viewTahlil() {
  const main = M.page({ title: 'Tahlil', sub: 'Natijalaringiz bo‘yicha', tabs: 'student' });
  M.loading(main);
  const [d, p, paper] = await Promise.all([loadHome(), rpc('s_profile', { p_token: tok() }), rpc('s_results', { p_token: tok() }).catch((e) => { if (e.code === 'auth') throw e; return []; })]);
  fill(main, h('p', { class: 'muted tl-sub' }, 'Barcha raqamlar faqat sizning natijalaringizdan hisoblanadi.'),
    xatoCard(),
    h('nav', { class: 'tl-nav', 'aria-label': 'Yo‘nalishlar' }, [1, 2, 3, 0].map((a) => h('a', { class: AREA_C[a], href: '#/s/tahlil?a=' + a, onclick: (e) => { e.preventDefault(); M.snd('tap'); jump(a); } }, icon(AREA_I[a], 's'), AREA_T[a]))),
    M.topicCard(d, p), [1, 2, 3].map((a) => areaSection(a, d, p, paper)), mockSection(d, p, paper));
  const f = /[?&]a=(\d)/.exec(location.hash);
  if (f) { history.replaceState(null, '', '#/s/tahlil'); setTimeout(() => jump(+f[1]), 90); }
}

/* ------------------------------------------------------------ Xatolarim: every wrong answer, kept on this device per student */
const xRight = (q, v) => (q.t === 'gap' ? (q.accept || []).some((a) => M.ansOk(v, a)) : q.t === 'mw' ? (q.accept || [q.a]).some((a) => M.ansOk(v, a)) : v === q.a);
function xControl(q, set) {
  const pick = (val, label, lt) => h('button', { class: 'opt', onclick: (e) => { set(val); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } },
    lt ? h('span', { class: 'l' }, lt) : null, h('span', null, label));
  if (q.t === 'choice') return h('div', null, q.o.map((o, k) => pick(k, o, 'ABCD'[k])));
  if (q.t === 'mc') return h('div', null, q.o.map((o, k) => pick('ABCD'[k], o, 'ABCD'[k])));
  if (q.t === 'tf') return h('div', { class: 'tfrow' }, pick(true, 'To‘g‘ri'), pick(false, 'Noto‘g‘ri'));
  const inp = h('input', { class: 'inp', placeholder: 'Javobingiz', autocomplete: 'off', oninput: () => set(inp.value) });
  setTimeout(() => inp.focus(), 80);
  return inp;
}
function xWhy(x) {
  return h('div', { class: 'why' }, x.given ? h('div', { class: 'xg-no' }, '✗ ', x.given) : h('div', { class: 'muted' }, '— javob berilmagan'),
    h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', x.right), M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: x.q.lx }));
}
/* a stored question with its statements, table, diagram and case, exactly as in the exercise or exam */
const xBody = (q, n) => [q.ct ? h('div', { class: 'qcase in' }, String(q.ct).split('\n').map((t) => h('p', null, t))) : null, M.qbody(q, { n })];
async function viewXato() {
  const main = M.page({ title: 'Xatolarim', sub: 'Mashq va mock imtihonlar', back: '#/s/tahlil', tabs: 'student' });
  const me = M.S.me || LS.json('me', {}) || {};
  let tab = 'due'; const left = (x) => GAPS.length + 1 - (x.box || 0);
  const item = (x) => h('div', { class: 'qcard xi ' + (!x.due ? 'ok' : isDue(x) ? 'no' : 'wait') }, xBody(x.q, !x.due ? '✓' : x.n > 1 ? '×' + x.n : '!'),
    xWhy(x), h('div', { class: 'xi-m' }, !x.due ? `Tuzatildi · ${M.ago(x.fixedAt || x.at)}` : isDue(x) ? `${x.n} marta xato · ${M.ago(x.at)}` : `${dm(new Date(x.next))} kuni qaytadi · yana ${left(x)} marta to‘g‘ri javob kerak`, x.st ? ` · ${x.st}` : ''));
  const draw = () => {
    const l = M.xato.all(), due = l.filter(isDue), later = l.filter((x) => x.due && !isDue(x)).sort((a, b) => b.next - a.next), fixed = l.filter((x) => !x.due), nx = later[later.length - 1];
    if (!l.length) {
      fill(main, h('div', { class: 'card empty' }, icon('xbook'), h('h3', null, 'Hali xato yo‘q'), h('p', null, 'Mashq yoki mock imtihonda xato qilgan savollaringiz shu yerda to‘planadi: savol, javobingiz va to‘g‘ri javob.'),
        h('a', { class: 'btn', href: '#/s' }, 'Topshiriqlarga o‘tish')));
      return;
    }
    const shown = ({ due, later, fixed })[tab].slice().reverse(), groups = {};
    shown.forEach((x) => { (groups[x.mt || 'Material'] = groups[x.mt || 'Material'] || []).push(x); });
    fill(main,
      h('div', { class: 'card xsum' }, h('div', { class: 'xs-n' }, h('b', null, due.length), h('span', null, 'ta xato takrorlashni kutmoqda')),
        h('p', { class: 'small muted' }, 'To‘g‘ri javobdan keyin savol 3 kunda, so‘ng 7 kunda qaytadi. Uch xil kunda to‘g‘ri javob bersangiz, xato tuzatilgan bo‘ladi. Ro‘yxat shu qurilmada saqlanadi.'),
        due.length ? h('button', { class: 'btn big block', id: 'xStart', onclick: () => practice(due.slice().reverse()) }, icon('play', 's'), 'Takrorlashni boshlash')
          : h('p', { class: 'ok-msg', style: 'margin:0' }, nx ? `Bugungi takrorlash tugadi. Keyingisi ${dm(new Date(nx.next))} kuni: ${later.filter((x) => x.next === nx.next).length} ta savol.` : 'Hamma xatolar tuzatilgan. Barakalla!')),
      h('div', { class: 'seg xseg', role: 'tablist' }, [['due', `Bugun · ${due.length}`], ['later', `Keyinroq · ${later.length}`], ['fixed', `Tuzatilgan · ${fixed.length}`]].map(([k, t]) =>
        h('button', { class: tab === k ? 'on' : '', role: 'tab', onclick: () => { tab = k; M.snd('tap'); draw(); } }, t))),
      M.protect(h('div', { class: 'xlist' }, Object.keys(groups).length ? Object.entries(groups).map(([mt, xs]) => [h('h3', { class: 'xgh' }, mt), xs.map(item)])
        : h('p', { class: 'muted center small', style: 'padding:22px 0' }, ({ due: 'Bugun takrorlanadigan savol yo‘q.', later: 'Keyinroq qaytadigan savol yo‘q.', fixed: 'Hali tuzatilgan xato yo‘q.' })[tab])), me));
  };
  /* one question at a time; a right answer moves it on, a wrong one starts it again */
  const practice = (list) => {
    let i = 0, fixed = 0, val = null;
    const one = () => {
      if (i >= list.length) {
        M.snd(fixed === list.length ? 'done' : 'ok'); if (fixed === list.length && list.length > 2) M.confetti();
        fill(main, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${Math.round(fixed / list.length * 100)};--c:var(--ok)` }, h('b', null, fixed, h('small', null, '/' + list.length))),
          h('h2', null, fixed === list.length ? 'Hammasi to‘g‘ri!' : 'Takrorlash tugadi'), h('p', { class: 'muted' }, fixed === list.length ? 'Bu savollar o‘z kunida yana qaytadi.' : `${list.length - fixed} ta savolda yana xato bor, ular bugungi ro‘yxatda qoldi.`),
          h('button', { class: 'btn', onclick: () => { tab = 'due'; draw(); window.scrollTo(0, 0); } }, 'Ro‘yxatga qaytish')));
        return;
      }
      const x = list[i]; val = null;
      const chk = h('button', { class: 'btn grow big', id: 'xCheck' }, 'Tekshirish');
      const fb = h('div');
      const box = h('div', { class: 'qcard' }, xBody(x.q, i + 1), xControl(x.q, (v) => { val = v; }), fb);
      chk.onclick = () => {
        if (chk.dataset.next) { i++; one(); window.scrollTo(0, 0); return; }
        if (val === null || val === '') { M.toast('Avval javob bering'); return; }
        const before = M.xato.all(), ok = xRight(x.q, val), mark = (r) => M.xato.note(Object.assign({}, x, { given: x.q.t === 'choice' ? x.q.o[val] : x.q.t === 'mc' ? `${val}) ${x.q.o['ABCD'.indexOf(val)] || ''}` : x.q.t === 'tf' ? (val ? 'To‘g‘ri' : 'Noto‘g‘ri') : String(val), att: 'p' + Date.now() }), r), now = mark(ok);
        if (ok) fixed++; bump();
        M.snd(ok ? 'ok' : 'no'); M.vib(ok ? 25 : [30, 40, 30]);
        box.classList.add(ok ? 'ok' : 'no'); box.querySelectorAll('.opt, .inp').forEach((b) => { b.disabled = true; });
        const good = (w) => h('div', { class: 'xg-ok' }, w && !w.due ? '✓ To‘g‘ri! Uch kun to‘g‘ri javob berdingiz: xato tuzatildi.' : `✓ To‘g‘ri! ${GAPS[((w && w.box) || 1) - 1]} kundan keyin yana so‘raladi.`);
        const head = ok ? good(now) : h('div', { class: 'xg-no' }, '✗ Yana xato. Bugungi ro‘yxatda qoladi.');
        /* where only the main form of a written answer is known, the student may say that another wording means the same */
        const same = !ok && x.q.t === 'mw' && !x.q.accept ? h('button', { class: 'link same', type: 'button', onclick: () => { M.xato.put(before); fixed++; M.snd('ok'); box.classList.replace('no', 'ok'); head.replaceWith(good(mark(true))); same.remove(); } }, 'Mazmunan shuni yozgandim: to‘g‘ri deb belgilash') : null;
        fill(fb, h('div', { class: 'why' }, head, ok ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', x.right), same,
          M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: x.q.lx })), /:\d+$/.test(x.k) ? M.repBtn({ mt: x.mt, n: +/(\d+)$/.exec(x.k)[1] + 1, q: x.q.q, right: x.right }) : null);
        chk.dataset.next = '1'; chk.textContent = i + 1 < list.length ? 'Keyingisi' : 'Natijani ko‘rish';
      };
      fill(main, h('div', { class: 'row between', style: 'margin:2px 2px 10px' }, h('b', null, `${i + 1} / ${list.length}`), h('button', { class: 'link', onclick: () => { draw(); window.scrollTo(0, 0); } }, 'To‘xtatish')),
        h('div', { class: 'dots' }, list.map((_, j) => h('i', { class: j < i ? 'k' : j === i ? 'c' : '' }))),
        M.protect(h('div', { class: 'xlist' }, h('p', { class: 'small muted', style: 'margin:0 2px 10px' }, [x.mt, x.st].filter(Boolean).join(' · ')), box), me),
        h('div', { class: 'donebar' }, chk));
    };
    one(); window.scrollTo(0, 0);
  };
  draw();
}

/* ------------------------------------------------------------ ranking: a race (1 XP on the server = 1 km here)
   The road runs from the start to the next post after the leader. The posts are the levels (M.LEVELS); past the last level the next round 500.
   Every stretch between two posts is equally long on the picture, so that the first kilometres are seen as well as the thousandth;
   inside a stretch a runner stands exactly where the km put him. */
const roadOf = (top) => { const p = M.LEVELS.map(([km, name]) => ({ km, name })), i = p.findIndex((x) => x.km > top); return i > 0 ? p.slice(0, i + 1) : p.concat({ km: (Math.floor(top / 500) + 1) * 500, name: '' }); };
const along = (road, km) => { let i = road.length - 2; while (i > 0 && km < road[i].km) i--; return (i + Math.max(0, Math.min(1, (km - road[i].km) / (road[i + 1].km - road[i].km)))) / (road.length - 1); };
/* who is on the picture: the first n; for somebody further back the first ones, a gap, then the one before, «siz» and the one after. A number = so many are left out here */
const onRoad = (rows, n) => { const i = rows.findIndex((x) => x.me), cut = i < n ? [...rows.slice(0, n)] : [...rows.slice(0, n - 2 - (n > 5 ? 1 : 0)), 0, ...rows.slice(i - 1, i + 2)], z = cut.indexOf(0), last = rows.indexOf(cut[cut.length - 1]);
  if (z > 0) cut[z] = i - 1 - z; if (last < rows.length - 1) cut.push(rows.length - 1 - last); return cut; };
/* the words on the card «Siz»: the same reckoning as `gap` on home (the nearest one with more km), and the place that stands there */
function raceSay(me, rows) {
  const up = rows.filter((x) => x.xp > me.xp).pop(), same = rows.filter((x) => x.xp === me.xp).length - 1, next = rows.find((x) => x.xp < me.xp);
  const one = (s) => h('span', { style: 'white-space:nowrap' }, s), no = (x, to) => one(`${x.rank}-${to}`);
  if (up) return [no(up, 'o‘ringa'), ' chiqish uchun yana ', one(`${up.xp - me.xp} km`)];
  if (!me.xp) return same ? 'Hamma start chizig‘ida. Birinchi bo‘lib yo‘lga chiqing!' : 'Birinchi km ni bosib o‘ting: har bir qadam sizni oldinga olib boradi.';
  return same ? `Birinchi o‘rinni yana ${same} kishi bilan bo‘lishyapsiz.` : next ? ['Birinchisiz, ', no(next, 'o‘rindan'), ' ', one(`${me.xp - next.xp} km`), ' oldindasiz.'] : 'Hozircha yo‘lda bir o‘zingizsiz.';
}
/* what a km is, under the list (student, teacher, sample class) */
M.KMRULE = 'Har bir bajarilgan qadam uchun km beriladi: km qancha ko‘p bo‘lsa, shuncha oldinda.';
M.race = (rows, { n = 5 } = {}) => {
  const top = rows[0].xp, road = roadOf(top), many = road.length > 4, me = rows.find((x) => x.me), list = onRoad(rows, n), pc = (v) => (v * 100).toFixed(2) + '%', run = list.filter((x) => typeof x !== 'number');
  const lane = (x) => { if (typeof x === 'number') return h('div', { class: 'r-more' }, `yana ${x} kishi`);
    const at = along(road, x.xp), lead = x.rank === 1 && x.xp > 0, back = at > .56;
    return h('div', { class: 'r-lane' + (x.me ? ' me' : '') + (lead ? ' lead' : '') + (back ? ' back' : ''), style: `--x:${pc(at)}`, 'data-i': rows.indexOf(x) }, h('span', { class: 'r-pl' + (x.rank > 99 ? ' l' : '') }, x.rank),
      h('div', { class: 'r-in' }, x.xp ? h('i', { class: 'r-trail' }) : null, h('div', { class: 'r-run' }, M.ava(x.avatar, x.xp)),
        h('div', { class: 'r-tag' }, h('b', { class: 'r-nm', title: x.name }, x.name), h('div', { class: 'r-l2' }, h('span', { class: 'r-km' }, x.xp + ' km'), x.me ? h('span', { class: 'r-me' }, 'siz') : null)))); };
  const el = h('section', { class: 'race' + (many ? ' many' : '') + (me ? '' : ' solo') },
    me ? h('div', { class: 'r-you' + (me.rank === 1 && me.xp ? ' lead' : '') }, h('div', { class: 'bib' + (me.rank > 99 ? ' l' : '') }, h('i', null, 'DEMO-LAW'), h('b', null, me.rank), h('span', null, 'o‘rin')),
      h('div', { class: 'r-say' }, h('small', null, 'Siz'), h('strong', null, me.xp + ' km'), h('p', null, raceSay(me, rows)))) : null,
    h('div', { class: 'r-view', role: 'img', 'aria-label': 'Poyga yo‘li. ' + run.map((x) => `${x.rank}-o‘rin: ${x.name}, ${x.xp} km`).join('; ') },
      h('div', { class: 'r-sky' }, h('i', { class: 'r-hills' })),
      h('div', { class: 'r-posts' }, road.map((p, i) => h('div', { class: 'r-post' + (i ? '' : ' first') + (i === road.length - 1 ? ' last' : i === road.length - 2 ? ' pass' : ''), style: `left:${pc(i / (road.length - 1))}` }, h('div', { class: 'r-plate' }, i ? [h('b', null, p.km, h('small', null, ' km')), p.name ? h('span', null, p.name) : null] : h('b', null, 'Start')), h('i', { class: 'r-pole' }), h('i', { class: 'r-line' })))),
      h('div', { class: 'r-road' }, list.map(lane))),
    !me && !top ? h('p', { class: 'r-note' }, 'Hali hech kim yo‘lga chiqmagan: hamma start chizig‘ida.') : null);
  el.race = { rows, road }; return el;
};
/* the run: once, from `from` (km, one for each row) to where they stand now. Only transform moves; with reduced motion they simply stand there */
M.raceGo = (box, from) => {
  const el = box.querySelector('.race'); if (!el || M.reduced() || !el.animate) return;
  const { rows, road } = el.race, w = el.querySelector('.r-in').clientWidth, t = { duration: 1200, delay: 120, easing: 'cubic-bezier(.3, .2, .15, 1)', fill: 'backwards' };
  el.querySelectorAll('.r-lane').forEach((l) => {
    const i = +l.dataset.i, a = along(road, from[i]), b = along(road, rows[i].xp); if (!(b > a)) return;
    const way = [{ transform: `translateX(${((a - b) * w).toFixed(1)}px)` }, { transform: 'none' }]; l.querySelector('.r-run').animate(way, t); if (!l.classList.contains('back')) l.querySelector('.r-tag').animate(way, t);      // a name that ends up left of the runner waits in its place: he runs up to it
    l.querySelector('.r-trail').animate([{ transform: `scaleX(${(a / b).toFixed(4)})` }, { transform: 'none' }], t);
    l.querySelector('.ava').animate([0, -6, 0, -6, 0, -4, 0, -2, 0].map((y, k) => ({ transform: `translateY(${y}px) rotate(${y ? (k % 4 === 1 ? 5 : -5) : 0}deg)` })), { duration: 1000, delay: 120 });
  });
};
/* where everybody stood at the last visit on this phone: only km under a short sign made from the name, no names; goes at sign-out */
const raceKey = () => 'race:' + meId(), signOf = (s) => { let a = 5381; for (const c of String(s)) a = ((a * 33) ^ c.codePointAt(0)) >>> 0; return a.toString(36); };
const stood = (rows) => { const was = LS.json(raceKey(), null); return was && rows.map((x) => Math.min(x.xp, (was[signOf(x.name)] || []).shift() || 0)); };
const keepRace = (rows) => { const now = {}; for (const x of rows) (now[signOf(x.name)] = now[signOf(x.name)] || []).push(x.xp); LS.put(raceKey(), now); };
async function viewRanking() {
  const main = M.page({ title: 'Reyting', sub: 'Guruh poygasi', tabs: 'student' }), again = !main.classList.contains('fade');      // again: the open page drawn once more, nobody goes back to the start
  M.loading(main);
  const r = await rpc('s_ranking', { p_token: tok() }), rows = r.rows;
  if (!r.group && !rows.length) { fill(main, h('div', { class: 'card empty' }, icon('trophy'), h('h3', null, 'Reyting guruh o‘quvchilari uchun'), h('p', null, 'Mehmonlar reytingda qatnashmaydi. Guruhga qo‘shilish uchun ustozga yozing.'))); return; }
  fill(main, h('div', { class: 'sec-h', style: 'margin-top:4px' }, h('h2', null, r.group || 'Guruhsiz'), h('span', null, `${rows.length} o‘quvchi`)),
    rows.length ? M.race(rows, { n: matchMedia('(min-width: 760px)').matches ? 8 : 5 }) : null,
    h('div', { class: 'rlist' }, rows.map((x) => h('div', { class: 'rrow' + (x.me ? ' me' : '') }, h('span', { class: 'pl' }, x.rank), M.ava(x.avatar, x.xp, 's'), h('span', { class: 'nm' }, x.name), x.me ? h('span', { class: 'badge new', style: 'flex:none' }, 'siz') : null, h('span', { class: 'xp' }, x.xp + ' km')))),
    h('p', { class: 'small muted center', style: 'margin-top:14px' }, M.KMRULE + ' Bir xil masofani bosib o‘tganlar bir o‘rinni bo‘lishadi.'));
  const from = stood(rows); keepRace(rows);      // the first visit: from the start; later only those who have run since then move
  if (from || !again) M.raceGo(main, from || rows.map(() => 0));
}

/* ------------------------------------------------------------ small SVG charts */
function barChart(vals, { max = 100, labels = [], suffix = '', color = 'var(--brand)', h: HH = 150 } = {}) {
  const n = Math.max(vals.length, 1), W = 320, bw = Math.min(28, (W - 20) / n - 6), T0 = 18;   // T0: room above the tallest bar for its number
  let s = `<svg class="chart" viewBox="0 0 ${W} ${HH + T0 + 16}" role="img">`;
  [0, .5, 1].forEach((k) => { const y = T0 + (1 - k) * HH; s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/>`; });
  vals.forEach((v, i) => {
    const x = 10 + i * ((W - 20) / n) + ((W - 20) / n - bw) / 2, bh = Math.max(3, Math.min(1, v / max) * HH), y = T0 + HH - bh;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${color}"/><text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle">${Math.round(v)}${suffix}</text>`;
    if (labels[i]) s += `<text x="${x + bw / 2}" y="${HH + T0 + 14}" text-anchor="middle">${M.esc(labels[i])}</text>`;
  });
  return M.svgEl(s + '</svg>');
}
function lineChart(points, { h: HH = 150 } = {}) {
  const W = 320; if (points.length < 2) points = [[0, 0]].concat(points.length ? points : [[1, 0]]);
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(10, ...ys);
  const X = (x) => 12 + (x - x0) / ((x1 - x0) || 1) * (W - 24), Y = (y) => 10 + (1 - y / y1) * HH;
  const d = points.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  const area = d + ` L${X(x1).toFixed(1)} ${10 + HH} L${X(x0).toFixed(1)} ${10 + HH} Z`;
  return M.svgEl(`<svg class="chart" viewBox="0 0 ${W} ${HH + 26}" role="img"><defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".28"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${10 + HH}" y2="${10 + HH}" stroke="var(--line)"/><path d="${area}" fill="url(#lg)"/><path d="${d}" fill="none" stroke="var(--brand)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(points[points.length - 1][0])}" cy="${Y(points[points.length - 1][1])}" r="5" fill="var(--gold-b)"/><text x="${W - 12}" y="${Y(points[points.length - 1][1]) - 10}" text-anchor="end">${points[points.length - 1][1]} km</text></svg>`);
}
function calendar(days) {
  const set = new Set((days || []).map((d) => String(d).slice(0, 10)));
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const dow = (t.getDay() + 6) % 7;               // Monday = 0
  const start = new Date(t); start.setDate(t.getDate() - dow - 7 * 11);
  const cal = h('div', { class: 'cal', 'aria-label': '12 haftalik faollik' });
  for (let i = 0; i < 84; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    cal.append(h('i', { class: (d > t ? 'fut' : set.has(k) ? 'on' : '') + (d.getTime() === t.getTime() ? ' today' : ''), title: k }));
  }
  return cal;
}

/* ------------------------------------------------------------ profile */
/* a request to delete the own data: a ready text for the own teacher, or for the owner of the platform when the teacher cannot be reached */
function askDelete(me, home) {
  const to = home.tg || (S.info && S.info.tg), ta = h('textarea', { class: 'inp', rows: '4' }, `Assalomu alaykum! Men ${me.name}, ID ${me.id}. DEMO-LAW platformasidagi barcha ma’lumotlarimni o‘chirishingizni so‘rayman.`), copy = () => M.copy(ta.value, 'Matn nusxalandi');
  const md = M.modal({ title: 'O‘chirishni so‘rash', body: [h('p', { class: 'muted', style: 'margin-top:0' }, `Ism, javoblar va natijalaringiz butunlay o‘chiriladi. Matnni ${home.tg ? 'ustozingizga' : 'platforma egasiga'} yuboring.`), ta],
    foot: [h('button', { class: 'btn ghost', onclick: () => md.close() }, 'Bekor qilish'), to ? h('a', { class: 'btn grow', href: 'https://t.me/' + to, target: '_blank', rel: 'noopener', onclick: copy }, icon('send', 's'), 'Nusxalab, yozish') : h('button', { class: 'btn grow', onclick: copy }, icon('copy', 's'), 'Nusxalash')] });
}
async function viewProfile() {
  const main = M.page({ title: 'Profil', tabs: 'student' });
  M.loading(main);
  const [p, home] = await Promise.all([rpc('s_profile', { p_token: tok() }), loadHome()]);
  const me = p.me, lv = M.level(me.xp), gifts = new Set(p.gifts.map((g) => g.streak));
  const pct = lv.to ? Math.round((me.xp - lv.from) / (lv.to - lv.from) * 100) : 100;
  const ex = p.attempts.filter((a) => a.kind === 'exercise').slice(0, 12).reverse();
  const mocks = p.attempts.filter((a) => a.kind === 'mock').slice(0, 8).reverse();
  let cum = 0; const xpPts = p.xplog.map((e, i) => [i + 1, (cum += e.xp)]);
  const areaPct = [1, 2, 3].map((a) => { const xs = p.attempts.filter((x) => x.area === a); const s = xs.reduce((k, x) => k + x.score, 0), t = xs.reduce((k, x) => k + x.total, 0); return [a, t ? Math.round(s / t * 100) : null]; });
  const swRow = (label, ic, key, onChange) => { const inp = h('input', { type: 'checkbox', checked: LS.get(key) !== '0' }); inp.onchange = () => { LS.set(key, inp.checked ? '1' : '0'); if (onChange) onChange(inp.checked); M.snd('toggle'); }; return h('label', { class: 'switch' }, inp, icon(ic), h('span', { class: 'grow' }, label)); };
  const themeSw = h('input', { type: 'checkbox', checked: M.theme() === 'dark' }); themeSw.onchange = () => M.toggleTheme();
  fill(main,
    h('div', { class: 'phead' }, h('button', { style: 'border:0;background:none;cursor:pointer;padding:0', 'aria-label': 'Avatarni almashtirish', onclick: () => avatarPicker(me, gifts) }, M.ava(me.avatar, me.xp, 'l')),
      h('h1', null, me.name), h('div', { class: 'muted' }, me.kind === 'guest' ? `Mehmon · ID ${me.id}` : `${me.group || 'Guruhsiz'} · ID ${me.id}`),
      h('div', { class: 'lvl', style: 'margin-top:6px' }, h('span', { class: 'badge', style: `background:${lv.color};color:${M.inkOn(lv.color)}` }, lv.name)),
      h('div', { class: 'lvlbar' }, h('div', { class: 'row between' }, h('span', null, `${me.xp} km`), h('span', null, lv.to ? `${lv.to} km — keyingi daraja` : 'Eng yuqori daraja')), h('div', { class: 'prog gold' }, h('i', { style: `width:${pct}%` })))),
    h('div', { class: 'kpis', style: 'margin:18px 0 14px' }, [[me.xp, 'km'], [me.streak.cur, 'seriya'], [me.streak.best, 'rekord'], [me.streak.total, 'jami kun']].map(([b, s]) => h('div', null, h('b', null, b), h('span', null, s)))),
    h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, 'Seriya sovg‘alari'), h('span', { class: 'small muted' }, `Bu hafta: ${me.streak.week} kun`)),
      h('p', { class: 'small muted', style: 'margin:4px 0 12px' }, 'Ketma-ket kunlar rekordi 3, 7, 14, 30 va 60 kunga yetganda — bir martalik qo‘shimcha km va maxsus avatar.'),
      h('div', { class: 'gifts' }, M.GIFTS.map(([d, x, a]) => h('div', { class: 'gift' + (gifts.has(d) ? ' on' : '') }, h('div', { class: 'e' }, M.AVATARS[a]), h('b', null, d + ' kun'), h('span', null, '+' + x + ' km'))))),
    h('div', { class: 'card' }, h('h3', null, 'Mashqlar natijasi'), ex.length ? barChart(ex.map((a) => a.score / a.total * 100), { suffix: '%', labels: ex.map((a, i) => String(i + 1)) }) : h('p', { class: 'muted small' }, 'Mashq bajarilganda shu yerda foizlar chiqadi.')),
    h('div', { class: 'card' }, h('h3', null, 'Bosib o‘tilgan yo‘l'), xpPts.length ? lineChart(xpPts) : h('p', { class: 'muted small' }, 'Birinchi qadamdan keyin chiziq o‘sa boshlaydi.')),
    h('div', { class: 'card' }, h('h3', null, 'Mock imtihonlar'), (mocks.length || p.paper.length) ? barChart(mocks.map((a) => a.score).concat(p.paper.map((x) => x.total)), { max: 45, color: 'var(--gold-b)', labels: mocks.map(() => 'onlayn').concat(p.paper.map(() => 'qog‘oz')) }) : h('p', { class: 'muted small' }, 'Mock imtihon topshirilgach, ballar shu yerda ko‘rinadi (45 balldan).')),
    h('div', { class: 'card' }, h('h3', null, 'Yo‘nalishlar bo‘yicha'), areaPct.map(([a, v]) => h('div', { class: 'skill' }, h('div', { class: 'row between' }, h('span', null, M.AREA[a]), h('span', { class: 'muted' }, v == null ? '—' : v + '%')), h('div', { class: 'prog' }, h('i', { style: `width:${v || 0}%` }))))),
    h('div', { class: 'card' }, h('h3', null, '12 haftalik faollik'), calendar(p.days), h('p', { class: 'tiny muted', style: 'margin:10px 0 0' }, 'Har bir katak — bitta kun. Yashil — platformaga kirgan kun.')),
    h('div', { class: 'card lastres' }, h('h3', null, 'Oxirgi natijalar'), p.attempts.length ? p.attempts.slice(0, 10).map((a) => h('div', { class: 'li' },
      h('span', { class: 'badge ' + (a.score / a.total >= .8 ? 'done' : a.score / a.total >= .5 ? 'go' : 'bad') }, Math.round(a.score / a.total * 100) + '%'),
      h('div', { class: 't' }, h('b', null, a.title || a.mtitle || 'Mashq'), h('small', null, `${a.mtitle && a.title !== a.mtitle ? a.mtitle + ' · ' : ''}${M.ago(a.at)}`)), h('span', { class: 'sc' }, `${a.score}/${a.total}`)))
      : h('p', { class: 'muted small' }, 'Hali natija yo‘q.')),
    h('div', { class: 'card' }, h('h3', null, 'Sozlamalar'), swRow('Ovozlar', 'sound', 'snd', (on) => { if (on) M.snd('ok'); }), swRow('Tebranish', 'vib', 'vib', (on) => { if (on) M.vib(40); }),
      h('label', { class: 'switch' }, themeSw, icon('moon'), h('span', { class: 'grow' }, 'Tungi rejim')),
      home.paper ? h('a', { class: 'btn soft block', href: '#/s/qogoz', style: 'margin-top:8px' }, icon('doc', 's'), 'Qog‘oz test natijalari') : null),
    M.many() ? h('div', { class: 'card', id: 'myTeacher' }, me.kind === 'guest' ? null : [h('h3', null, `Ustozingiz: ${home.teacher || '—'}`), home.tg ? h('a', { class: 'btn soft block', href: 'https://t.me/' + home.tg, target: '_blank', rel: 'noopener' }, icon('send', 's'), 'Telegramda yozish') : null],
      h('div', { class: 'row', style: 'gap:4px 18px;margin-top:8px' }, h('a', { class: 'link', href: '#/maxfiylik' }, 'Maxfiylik'), me.kind === 'guest' ? null : h('button', { class: 'link', type: 'button', id: 'askDelete', onclick: () => askDelete(me, home) }, 'Ma’lumotlarimni o‘chirishni so‘rash'))) : null,
    h('button', { class: 'btn ghost block', onclick: async () => { if (await M.leave(`Platformadan chiqilsinmi? Qayta kirish uchun ID va parolingiz kerak bo‘ladi.${M.goes(me.id)}`, 'Chiqish', 'Tasdiqlang')) M.logoutStudent(); } }, icon('out', 's'), 'Chiqish'));
}
function avatarPicker(me, gifts) {
  const grid = h('div', { class: 'avagrid' });
  const opts = Object.keys(M.AVATARS);
  const m = M.modal({ title: 'Avatar tanlang', sheet: true, body: [grid, h('p', { class: 'small muted', style: 'margin-top:12px' }, 'Pastki qatordagi avatarlar seriya sovg‘alari bilan ochiladi.')] });
  opts.forEach((k) => {
    const giftIdx = k.startsWith('g') ? +k.slice(1) - 1 : -1, locked = giftIdx >= 0 && !gifts.has(M.GIFTS[giftIdx][0]);
    grid.append(h('button', { class: k === me.avatar ? 'on' : '', disabled: locked, title: locked ? `${M.GIFTS[giftIdx][0]} kunlik seriya bilan ochiladi` : '', onclick: async () => {
      try { await rpc('s_set_avatar', { p_token: tok(), p_avatar: k }); M.snd('ok'); m.close(); S.home = null; M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); }
    } }, M.AVATARS[k], locked ? icon('lock', 'lk') : null));
  });
}

/* ------------------------------------------------------------ certificate (2000×1414 PNG drawn in the browser) */
async function drawCert(m, me, teacher, num, res) {      // res: [«12/45», what it is], for a map that ends with a mock
  try { await Promise.all([document.fonts.load('700 80px Literata'), document.fonts.load('700 40px Golos'), document.fonts.load('500 30px Golos')]); } catch (e) {}
  const W = 2000, H = 1414, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const SER = (w, s) => `${w} ${s}px Literata, Georgia, serif`, SAN = (w, s) => `${w} ${s}px Golos, system-ui, Arial, sans-serif`;
  x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H);
  /* guilloche-like border */
  x.strokeStyle = '#0E7C5A'; x.lineWidth = 14; x.strokeRect(60, 60, W - 120, H - 120);
  x.strokeStyle = '#C98F12'; x.lineWidth = 3; x.strokeRect(92, 92, W - 184, H - 184);
  x.save(); x.strokeStyle = 'rgba(14,124,90,.10)'; x.lineWidth = 2;
  for (let i = 0; i < 46; i++) { x.beginPath(); x.ellipse(W / 2, H / 2 + 40, 300 + i * 9, 170 + i * 5, 0, 0, Math.PI * 2); x.stroke(); }
  x.restore();
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(M.markSVG('#0E7C5A', '#C98F12').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" '));
  await new Promise((r) => { img.onload = r; img.onerror = r; });
  try { x.drawImage(img, W / 2 - 90, 150, 180, 180); } catch (e) {}
  x.textAlign = 'center';
  x.fillStyle = '#0F2A21'; x.font = SAN(800, 40); x.fillText(((S.info && S.info.brand) || 'DEMO-LAW').split('').join(' '), W / 2, 395);
  x.fillStyle = '#0E7C5A'; x.font = SER(800, 118); x.fillText('SERTIFIKAT', W / 2, 545);
  x.fillStyle = '#55665E'; x.font = SAN(500, 36); x.fillText('Ushbu sertifikat', W / 2, 630);
  x.fillStyle = '#12211B'; let fs = 96; x.font = SER(700, fs); while (x.measureText(me.name).width > 1500 && fs > 50) { fs -= 4; x.font = SER(700, fs); } x.fillText(me.name, W / 2, 745);
  x.strokeStyle = '#C98F12'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 520, 778); x.lineTo(W / 2 + 520, 778); x.stroke();
  x.fillStyle = '#3E5149'; x.font = SAN(500, 38); x.fillText('quyidagi topshiriqni to‘liq yakunlagani uchun beriladi:', W / 2, 850);
  x.fillStyle = '#0F2A21'; fs = 58; x.font = SAN(750, fs); while (x.measureText(`«${m.title}»`).width > 1600 && fs > 34) { fs -= 2; x.font = SAN(750, fs); } x.fillText(`«${m.title}»`, W / 2, 935);
  /* stats */
  const stats = [[`${m.steps.length}`, 'qadam'], [`${m.steps.length * m.xp}`, 'km'], res, [M.fmtDate(new Date()), 'sana']].filter(Boolean), gap = stats.length > 3 ? 360 : 420;
  stats.forEach(([b, s], i) => { const cx = W / 2 + (i - (stats.length - 1) / 2) * gap; x.fillStyle = '#0E7C5A'; x.font = SAN(800, 52); x.fillText(b, cx, 1060); x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText(s, cx, 1102); });
  /* signature + number */
  x.textAlign = 'left'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Ustoz', 220, 1206);
  x.strokeStyle = '#9AA8A2'; x.lineWidth = 2; x.beginPath(); x.moveTo(220, 1268); x.lineTo(720, 1268); x.stroke();
  x.fillStyle = '#12211B'; fs = 46; let tn = teacher || ''; x.font = 'italic ' + SER(600, fs); while (x.measureText(tn).width > 480 && fs > 30) { fs -= 2; x.font = 'italic ' + SER(600, fs); }
  const cut = (t) => { if (x.measureText(t).width <= 480) return t; while (t && x.measureText(t + '…').width > 480) t = t.slice(0, -1); return t.trim() + '…'; };
  if (x.measureText(tn).width <= 480) x.fillText(tn, 230, 1255);
  else { x.font = 'italic ' + SER(600, 26); const w = tn.split(' '); let one = w.shift(); while (w.length && x.measureText(one + ' ' + w[0]).width <= 480) one += ' ' + w.shift(); x.fillText(cut(one), 230, 1236); if (w.length) x.fillText(cut(w.join(' ')), 230, 1260); }
  x.textAlign = 'right'; x.fillStyle = '#66786F'; x.font = SAN(600, 28); x.fillText('Sertifikat raqami', W - 220, 1210);
  x.fillStyle = '#0F2A21'; x.font = SAN(800, 44); x.fillText(num, W - 220, 1262);
  x.textAlign = 'center'; x.fillStyle = '#9AA8A2'; x.font = SAN(500, 24); x.fillText(M.AREA[m.area] + ' · Huquqshunoslik', W / 2, 1290);
  return c;
}
/* the mock at the end of a map: its best result as the server knows it; more than one try: said so */
async function certScore(m, me) {
  const s = m.steps[m.steps.length - 1]; if (s.k !== 'mock') return null; await M.mockFeed(); let r = LS.json('mockbest:' + me.id, {})[s.m];
  if (!r) { const l = ((await rpc('s_profile', { p_token: tok() }).catch(() => ({}))).attempts || []).filter((a) => a.kind === 'mock' && a.material === s.m); if (l.length) r = { b: Math.max(...l.map((a) => a.score)), t: l[0].total, l: l[0].score, f: l[l.length - 1].score }; }
  return r && r.t ? [`${r.b}/${r.t}`, r.l < r.b || r.f < r.b ? 'eng yaxshi natija' : 'natija'] : null;
}
async function viewCert(id) {
  const from = location.hash, d = await loadHome(true); if (location.hash !== from) return;
  const m = d.maps.find((x) => x.id === id);
  if (!m) { location.hash = '#/s'; return; }
  const main = M.page({ title: 'Sertifikat', sub: m.title, back: '#/s/map/' + id, tabs: 'student' });
  if (m.done.length < m.steps.length) { main.append(h('div', { class: 'card empty' }, icon('lock'), h('h3', null, 'Sertifikat hali yopiq'), h('p', null, `Barcha ${m.steps.length} qadamni bajaring.`), h('a', { class: 'btn', href: '#/s/map/' + id }, 'Topshiriqqa qaytish'))); return; }
  M.loading(main);
  const c = await drawCert(m, d.me, d.teacher, m.cert, await certScore(m, d.me));
  const url = c.toDataURL('image/png'), ex = m.steps[m.steps.length - 1], runs = ex.k === 'mock' && M.examRuns(ex.m, ex.x);      // a task that ends with an exam: its answers and another try are one tap away; questions that are paused open neither. An exam that is running goes first, in whichever task
  const fname = `Sertifikat ${m.title} ${d.me.name}.png`.replace(/[\\/:*?"<>|]/g, '_');
  const dl = async () => {
    const blob = await new Promise((r) => c.toBlob(r, 'image/png')), f = new File([blob], fname, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Sertifikat' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = h('a', { href: URL.createObjectURL(blob), download: fname }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  fill(main, h('div', { class: 'card pad0' }, h('img', { src: url, alt: `Sertifikat: ${m.title}`, style: 'display:block;width:100%' })),
    h('div', { class: 'row' }, h('button', { class: 'btn gold grow big', onclick: dl }, icon('down', 's'), 'Yuklab olish (PNG)'), h('a', { class: 'btn ghost grow big', href: '#/s' }, 'Bosh sahifa')),
    ex.k === 'mock' && (runs || !m.paused) ? h('a', { class: 'btn soft block', id: 'certRes', style: 'margin-top:10px', href: `#/s/o/${m.id}/${m.steps.length - 1}`, onclick: () => M.snd('open') }, runs ? 'Imtihon davom etmoqda' : answersKept(ex.m, ex.x) ? 'Natija va javoblar' : 'Qayta topshirish') : null,
    h('p', { class: 'small muted center', style: 'margin-top:12px' }, `Sertifikat raqami: ${m.cert}`));
  if (!LS.get('certseen:' + m.cert)) { LS.set('certseen:' + m.cert, '1'); M.snd('cert'); M.confetti(); }
}

/* ------------------------------------------------------------ paper (scanned) results */
async function viewPaper() {
  const main = M.page({ title: 'Qog‘oz test natijalari', back: '#/s/profil', tabs: 'student' });
  M.loading(main);
  const list = await rpc('s_results', { p_token: tok() });
  if (!list.length) { fill(main, h('div', { class: 'card empty' }, icon('doc'), h('h3', null, 'Hali natija yo‘q'), h('p', null, 'Ustoz qog‘oz testni tekshirib, natijani e’lon qilganda shu yerda ko‘rinadi.'))); return; }
  fill(main, list.map((r) => {
    const mx = { 1: 0, 2: 0, 3: 0 }; for (const ch of r.areas || '') mx[ch]++;
    const grid = h('div', { class: 'agrid', style: 'margin-top:10px' });
    for (let i = 0; i < 35; i++) { const a = r.answers[i], k = r.key ? r.key[i] : null, okk = k ? a === k : null;
      grid.append(h('div', { class: 'ac ' + (a === '-' || a === '*' ? '' : okk === null ? '' : okk ? 'ok' : 'bad') }, h('small', null, i + 1), a === '-' ? '—' : a === '*' ? '×2' : a, k && a !== k ? h('small', null, '✓ ' + k) : null)); }
    const det = h('div', { class: 'hidden' }, grid, h('div', { class: 'agrid', style: 'margin-top:8px' }, Array.from({ length: 10 }, (_, i) => h('div', { class: 'ac ' + (r.open[i] === '1' ? 'ok' : 'bad') }, h('small', null, 36 + i), r.open[i] === '1' ? '✓' : '✗'))));
    return h('div', { class: 'card' }, h('div', { class: 'row between' }, h('div', null, h('h3', { style: 'margin:0' }, r.title), h('div', { class: 'small muted' }, M.fmtDate(r.date))),
        h('div', { class: 'center' }, h('b', { style: 'font-size:30px;letter-spacing:-.02em' }, r.total), h('span', { class: 'muted' }, ' / 45'))),
      h('div', { class: 'stat', style: 'margin-top:12px' }, h('div', null, h('b', null, r.rank != null ? `${r.rank}/${r.of}` : '—'), h('span', null, 'o‘rin')), h('div', null, h('b', null, r.avg), h('span', null, 'o‘rtacha')), h('div', null, h('b', null, r.best), h('span', null, 'eng yuqori'))),
      [1, 2, 3].map((a) => h('div', { class: 'skill', style: 'margin-top:12px' }, h('div', { class: 'row between' }, h('span', null, M.AREA[a]), h('span', { class: 'muted' }, `${r['a' + a]}/${mx[a]}`)), h('div', { class: 'prog' }, h('i', { style: `width:${mx[a] ? r['a' + a] / mx[a] * 100 : 0}%` })))),
      h('button', { class: 'btn soft block', style: 'margin-top:10px', onclick: (e) => { det.classList.toggle('hidden'); e.currentTarget.textContent = det.classList.contains('hidden') ? 'Javoblarni ko‘rish' : 'Yashirish'; } }, 'Javoblarni ko‘rish'), det);
  }));
}

M.on(/^s$/, viewHome, 'student');
M.on(/^s\/map\/([0-9a-f-]{36})$/, viewMap, 'student');
M.on(/^s\/tahlil$/, viewTahlil, 'student');
M.on(/^s\/xatolar$/, viewXato, 'student');
M.on(/^s\/reyting$/, viewRanking, 'student');
M.on(/^s\/profil$/, viewProfile, 'student');
M.on(/^s\/sert\/([0-9a-f-]{36})$/, viewCert, 'student');
M.on(/^s\/qogoz$/, viewPaper, 'student');
M.drawCert = drawCert; M.nextStep = nextStep; M.barChart = barChart;
})();
/* DEMO-LAW · player: lessons (exact article text), term cards, exercises, mock exam mode.
   Content is fetched after sign-in, shown with a name + ID watermark, and copying is blocked. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const tok = () => M.sTok();
S.mat = S.mat || {};
let stops = [];
const prevStop = M.stopAll;
M.stopAll = () => { stops.forEach((f) => { try { f(); } catch (e) {} }); stops = []; if (prevStop) prevStop(); };

async function material(id) {
  if (S.mat[id] && Date.now() - S.mat[id]._at < 10 * 60e3) return S.mat[id];
  const t = tok(), k = shutKey(); let m; try { m = await rpc('s_material', { p_token: t, p_material: id }); } catch (e) { if (e.code === 'read_only') LS.put(k, [...new Set(LS.json(k, []).concat(id))]); throw e; }
  if (LS.json(k, []).includes(id)) LS.del(k); m._at = Date.now(); if (tok() === t) S.mat[id] = m; return m;
}
/* What was refused because the class is closed ('shut:<ID>'): the cards say «Hozir yopiq» instead of «Boshlash». Before step 010 the home data does not tell it, so home and the page of mocks ask quietly for what was refused; the first of it that opens again clears the list.
   An exam that waits or runs is never called closed: it can still be sent */
const shutKey = () => 'shut:' + M.meId();
const shutList = () => (S.home && S.home.shut) || LS.json(shutKey(), []);      // 010: the home data says it, for every student and before the first tap; then nothing is asked and nothing is kept
M.isShut = (s) => shutList().includes(s.m) && !(s.k === 'mock' && (M.examWaits(s.m, s.x) || M.examRuns(s.m, s.x)));
let asking = false;
M.shutAsk = async () => {
  const k = shutKey(); if (S.home && S.home.shut) { LS.del(k); return; } if (asking) return; asking = true;
  try { for (const id of LS.json(k, [])) { try { await material(id); M.news('s', 's/mocklar'); return; } catch (e) { if (e.code === 'not_found') LS.put(k, LS.json(k, []).filter((x) => x !== id)); else if (e.code !== 'paused') return; } } } finally { asking = false; }
};

/* ------------------------------------------------------------ protection + reading tools */
function protect(el, who) {
  ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach((ev) => el.addEventListener(ev, (e) => {
    const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!t || !t.closest('input,textarea')) e.preventDefault();
  }));
  if (who) el.append(watermark(who));
  return el;
}
function watermark(who) {
  const t = `${who.name} · ${who.id} · `.repeat(8);
  const wm = h('div', { class: 'wm', 'aria-hidden': 'true' });
  for (let i = 0; i < 14; i++) wm.append(h('div', { style: `top:${i * 9 - 10}%` }, t));
  return wm;
}
const FS = () => Math.min(1.45, Math.max(.85, +(LS.get('fs') || 1)));
function fontTools(target) {
  const set = (d) => { const v = Math.round((FS() + d) * 100) / 100; LS.set('fs', String(Math.min(1.45, Math.max(.85, v)))); target.style.setProperty('--fs', FS()); M.snd('tap'); };
  target.style.setProperty('--fs', FS());
  return h('div', { class: 'ptools' }, h('button', { class: 'iconbtn', 'aria-label': 'Matnni kichraytirish', onclick: () => set(-.1) }, h('b', { style: 'font-size:14px' }, 'A−')),
    h('button', { class: 'iconbtn', 'aria-label': 'Matnni kattalashtirish', onclick: () => set(.1) }, h('b', { style: 'font-size:18px' }, 'A+')));
}
/* ------------------------------------------------------------ highlighter: mark important words in law texts and questions
   One colour, whole words. Phone: hold a word ~0.4 s, slide, lift → «Belgilash». Computer: drag over the words or
   double-click one. Tap / click a highlight → «O‘chirish» or «Hammasini o‘chirish». The copy protection stays on (no
   browser selection, no copy menu). Kept on this device per student and section; a block whose text changed loses its
   marks. Uses the browser's Custom Highlight API; where it is missing, nothing is offered. */
const HL = (() => {
  const ON = typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight === 'function';
  const isW = (c) => !!c && /[\p{L}\p{N}'’‘ʻʼ-]/u.test(c);
  const NOGO = 'input, textarea, button, a, label, .opt, .badge, .wm';
  let C = null, sel = null, menu = null, hold = 0, sx = 0, sy = 0, dragging = false, moved = false;
  const hash = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
  const nodes = (b) => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('.wm') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) }); const o = []; let n; while ((n = w.nextNode())) o.push(n); return o; };
  const textOf = (b) => nodes(b).map((n) => n.data).join('');
  const blocks = () => (C ? [...C.root.querySelectorAll(C.sel)] : []);
  const idOf = (b) => b.dataset.hlid || 'b' + blocks().indexOf(b);
  const data = () => LS.json('hl:' + C.key, {});
  const save = (d) => { if (Object.keys(d).length) LS.put('hl:' + C.key, d); else LS.del('hl:' + C.key); };
  const range = (b, s, e) => { const r = document.createRange(); let pos = 0, set = false; for (const n of nodes(b)) { const L = n.data.length;
    if (!set && s <= pos + L) { r.setStart(n, s - pos); set = true; } if (set && e <= pos + L) { r.setEnd(n, e - pos); return r; } pos += L; } return set ? r : null; };
  const offsetIn = (b, node, off) => { let pos = 0; for (const n of nodes(b)) { if (n === node) return pos + off; pos += n.data.length; } return -1; };
  const caret = (x, y) => {
    let r = null;
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) r = { node: p.offsetNode, off: p.offset }; }
    else if (document.caretRangeFromPoint) { const p = document.caretRangeFromPoint(x, y); if (p) r = { node: p.startContainer, off: p.startOffset }; }
    if (!r || r.node.nodeType !== 3) return null;
    const b = r.node.parentElement && r.node.parentElement.closest(C.sel);
    if (!b || !C.root.contains(b)) return null;
    const o = offsetIn(b, r.node, r.off); return o < 0 ? null : { b, o };
  };
  const word = (t, o) => { if (!isW(t[o]) && isW(t[o - 1])) o--; if (!isW(t[o])) return null; let s = o, e = o; while (s > 0 && isW(t[s - 1])) s--; while (e < t.length && isW(t[e])) e++; return [s, e]; };
  function paint() {
    if (!ON || !C) return;
    const d = data(), rs = [];
    for (const b of blocks()) { const x = d[idOf(b)]; if (!x) continue; if (x.t !== hash(textOf(b))) { delete d[idOf(b)]; continue; } for (const [s, e] of x.r) { const r = range(b, s, e); if (r) rs.push(r); } }
    CSS.highlights.set('dl-hl', new Highlight(...rs));
  }
  const showSel = () => { if (sel) { const r = range(sel.b, sel.s, sel.e); CSS.highlights.set('dl-hlsel', r ? new Highlight(r) : new Highlight()); } else CSS.highlights.delete('dl-hlsel'); };
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; } };
  const drop = () => { sel = null; showSel(); closeMenu(); };
  function openMenu(r, items) {
    closeMenu();
    const box = r.getBoundingClientRect();
    menu = h('div', { class: 'hlmenu', role: 'menu' }, items.map(([t, f]) => h('button', { role: 'menuitem', onclick: (e) => { e.stopPropagation(); f(); closeMenu(); } }, t)));
    document.body.append(menu);
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    const x = Math.min(innerWidth - mw - 8, Math.max(8, box.left + box.width / 2 - mw / 2)), y = box.top > mh + 70 ? box.top - mh - 10 : box.bottom + 10;
    menu.style.left = x + 'px'; menu.style.top = Math.min(innerHeight - mh - 8, y) + 'px';
  }
  function mark() {
    const d = data(), id = idOf(sel.b), x = d[id] || { t: hash(textOf(sel.b)), r: [] };
    let rs = x.r.concat([[sel.s, sel.e]]).sort((a, b) => a[0] - b[0]); const out = [];
    for (const r of rs) { const l = out[out.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else out.push(r.slice()); }
    x.r = out; d[id] = x; save(d); LS.set('hlknown', '1');
    document.querySelectorAll('.hlhint').forEach((n) => n.remove());
    M.snd('tap'); M.vib(8); drop(); paint();
  }
  function select(b, a, o) {   // a, o: offsets of the first and the current word
    const t = textOf(b), w1 = word(t, a) || [a, a], w2 = word(t, o) || [o, o];
    sel = { b, s: Math.min(w1[0], w2[0]), e: Math.max(w1[1], w2[1]) }; if (sel.e <= sel.s) { sel = null; } showSel();
  }
  function hitMark(p) {
    const x = data()[idOf(p.b)]; if (!x) return null;
    const r = x.r.find(([s, e]) => p.o >= s && p.o < e); return r ? { id: idOf(p.b), r } : null;
  }
  function offerClear(p, hit) {
    const r = range(p.b, hit.r[0], hit.r[1]); if (!r) return;
    openMenu(r, [['O‘chirish', () => { const d = data(); d[hit.id].r = d[hit.id].r.filter((q) => q !== hit.r && !(q[0] === hit.r[0] && q[1] === hit.r[1])); if (!d[hit.id].r.length) delete d[hit.id]; save(d); paint(); M.snd('tap'); }],
      ['Hammasini o‘chirish', () => { save({}); paint(); M.snd('tap'); }]]);
  }
  const offerMark = () => { const r = sel && range(sel.b, sel.s, sel.e); if (r) openMenu(r, [['Belgilash', mark]]); };
  const startAt = (e) => !e.target.closest(NOGO) && C && C.root.contains(e.target);
  /* mouse */
  function md(e) { if (e.button !== 0 || !startAt(e)) return; closeMenu(); const p = caret(e.clientX, e.clientY); if (!p) { drop(); return; } dragging = p; moved = false; sx = e.clientX; sy = e.clientY; }
  function mm(e) { if (!dragging) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 4) return; moved = true; const p = caret(e.clientX, e.clientY); if (p && p.b === dragging.b) select(p.b, dragging.o, p.o); }
  function mu(e) { const st = dragging; dragging = false; if (!st) return; if (moved && sel) { offerMark(); return; } drop(); const hit = hitMark(st); if (hit) offerClear(st, hit); void e; }
  function dbl(e) { if (!startAt(e)) return; const p = caret(e.clientX, e.clientY); if (!p) return; select(p.b, p.o, p.o); if (sel) offerMark(); }
  /* touch: a finger that moves at once scrolls as always */
  let tp = null, selecting = false;
  function ts(e) { if (e.touches.length !== 1 || !startAt(e)) { clearTimeout(hold); return; } closeMenu(); const t = e.touches[0]; sx = t.clientX; sy = t.clientY; tp = caret(sx, sy); moved = false;
    clearTimeout(hold); if (!tp) return; hold = setTimeout(() => { selecting = true; M.vib(10); select(tp.b, tp.o, tp.o); }, 380); }
  function tm(e) { const t = e.touches[0]; if (!t) return; if (selecting) { e.preventDefault(); const p = caret(t.clientX, t.clientY); if (p && p.b === tp.b) select(p.b, tp.o, p.o); return; }
    if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) { moved = true; clearTimeout(hold); } }
  function te() { clearTimeout(hold); if (selecting) { selecting = false; if (sel) offerMark(); return; } if (!moved && tp) { const hit = hitMark(tp); if (hit) offerClear(tp, hit); } tp = null; }
  function attach(root, key, selector) {
    if (!ON) return false;
    if (C && C.root !== root) detach();
    C = { root, key, sel: selector };
    root.classList.add('hlon');
    root.addEventListener('mousedown', md); document.addEventListener('mousemove', mm); document.addEventListener('mouseup', mu); root.addEventListener('dblclick', dbl);
    root.addEventListener('touchstart', ts, { passive: true }); root.addEventListener('touchmove', tm, { passive: false }); root.addEventListener('touchend', te); root.addEventListener('touchcancel', te);
    C.mo = new MutationObserver(() => { cancelAnimationFrame(C.raf); C.raf = requestAnimationFrame(paint); }); C.mo.observe(root, { childList: true, subtree: true });
    stops.push(detach);
    paint(); return true;
  }
  function detach() {
    if (!C) return; const r = C.root;
    r.removeEventListener('mousedown', md); document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu); r.removeEventListener('dblclick', dbl);
    r.removeEventListener('touchstart', ts); r.removeEventListener('touchmove', tm); r.removeEventListener('touchend', te); r.removeEventListener('touchcancel', te);
    if (C.mo) C.mo.disconnect(); C = null; drop(); CSS.highlights.delete('dl-hl');
  }
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) drop(); }, true);
  addEventListener('scroll', () => { if (menu) closeMenu(); }, { passive: true });
  return { ON, attach, detach, paint, clear: (key) => LS.del('hl:' + key) };
})();
M.hl = HL;
const hlKey = (ctx, sec) => `${(ctx.who && ctx.who.id) || 'u'}:${(ctx.mat && ctx.mat.id) || 'x'}:${sec.id}`;
const hlHint = () => (HL.ON && !LS.get('hlknown') ? h('p', { class: 'hlhint' }, icon('mark', 's'),
  matchMedia('(pointer: coarse)').matches ? 'Muhim joyni belgilash: so‘zni bosib turing va barmoqni suring.' : 'Muhim joyni belgilash: so‘zlar ustidan sichqonchani bosib suring.') : null);

/* BMBA marks from the teacher's notes become a badge; the words stay exactly as written */
function titleNodes(t) {
  if (!t) return [];
  const parts = String(t).split(/(\bBMBA\b)/);
  return parts.map((p) => (p === 'BMBA' ? h('span', { class: 'badge bmba', title: 'Ustoz izohi: BMBA imtihonida kelgan' }, 'BMBA') : p));
}

/* ------------------------------------------------------------ lesson */
function renderLesson(root, sec, ctx) {
  const body = protect(h('div', { class: 'lesson' }), ctx.who);
  for (const b of sec.blocks) {
    if (b.k === 'p') body.append(h('p', { class: 'intro' }, b.text));
    if (b.k === 'art') body.append(h('article', { class: 'art' },
      h('div', { class: 'ah' }, h('span', { class: 'no' }, b.n), b.title ? h('span', { class: 'at' }, titleNodes(b.title)) : null),
      h('div', { class: 'law' }, b.law),
      b.paras.map((p) => (p === '(…)' ? h('p', { class: 'gap' }, '• • •') : h('p', { class: /^(\d+\)|•|➢|-\s)/.test(p) ? 'li' : '' }, titleNodes(p))))));
  }
  const hint = hlHint(); if (hint) root.append(hint);
  root.append(body);
  HL.attach(body, hlKey(ctx, sec), '.intro, .ah .at, .law, .art p:not(.gap)');
  if (ctx.mode !== 'student') return;
  const key = M.exKey('open', ctx.map.id, ctx.step);
  let t0 = +(LS.get(key) || 0); if (!t0) { t0 = Date.now(); LS.set(key, String(t0)); }
  const btn = h('button', { class: 'btn grow big', id: 'lessonDone' }, 'Bajardim');
  const tm = h('span', { class: 'tm' });
  const bar = h('div', { class: 'donebar' }, tm, btn);
  const done = ctx.done;
  const tick = () => {
    t0 = Math.min(t0, +(LS.get(key) || t0));
    const left = Math.ceil(60 - (Date.now() - t0) / 1000);
    if (done) { btn.disabled = true; btn.textContent = 'Bajarilgan'; tm.textContent = ''; return true; }
    if (left > 0) { btn.disabled = true; tm.textContent = M.mmss(left); btn.textContent = 'Bajardim'; return false; }
    btn.disabled = false; tm.textContent = ''; return true;
  };
  if (!tick()) { const iv = setInterval(() => { if (tick()) clearInterval(iv); }, 500); stops.push(() => clearInterval(iv)); }
  btn.onclick = () => ctx.finish(btn, null);
  root.append(bar);
}

/* ------------------------------------------------------------ term cards with self-test */
function renderCards(root, sec, ctx) {
  const cards = sec.cards; let i = 0; const res = new Array(cards.length).fill(null); let pass = 0, sent = false; let order = cards.map((_, k) => k);
  const t0 = Date.now();
  const wrap = protect(h('div'), null);
  root.append(wrap);
  const draw = () => {
    if (i >= order.length) return summary();
    const c = cards[order[i]];
    const who = ctx.who || { name: '', id: '' };
    const flip = h('div', { class: 'flip', role: 'button', tabindex: '0', 'aria-label': 'Kartani aylantirish' },
      h('div', { class: 'face front' }, h('b', null, c.f), h('small', null, 'Bosing — ta’rifni ko‘rasiz')),
      h('div', { class: 'face back' + (c.b.length > 320 ? ' long' : '') }, h('p', null, c.b), h('small', null, c.ref), watermark(who)));
    const law = h('div', { class: 'cardlaw' });   // the article itself, only after the card is turned
    const know = h('button', { class: 'btn grow', disabled: true }, icon('check', 's'), 'Bilaman'), again = h('button', { class: 'btn ghost grow', disabled: true }, icon('refresh', 's'), 'Takrorlayman');
    const turn = () => { flip.classList.toggle('on'); M.snd('tap'); know.disabled = again.disabled = false; if (c.lx && !law.firstChild) fill(law, M.refNode('Qonun matni', c.lx)); };
    flip.onclick = turn; flip.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); } };
    const mark = (v) => { res[order[i]] = v; M.snd(v ? 'ok' : 'open'); i++; draw(); };
    know.onclick = () => mark(true); again.onclick = () => mark(false);
    fill(wrap, h('div', { class: 'row between' }, h('b', null, `${i + 1} / ${order.length}`), pass ? h('span', { class: 'badge go' }, 'Takrorlash') : h('span', { class: 'small muted' }, sec.title)),
      h('div', { class: 'dots' }, order.map((k, j) => h('i', { class: (res[k] === true ? 'k' : res[k] === false ? 'r' : '') + (j === i ? ' c' : '') }))),
      h('div', { class: 'flipwrap' }, flip), h('div', { class: 'cardnav' }, again, know), c.lx ? law : null);
  };
  const summary = async () => {
    const known = res.filter((x) => x === true).length, rep = res.map((x, k) => (x === false ? k : -1)).filter((k) => k >= 0);
    if (!sent && ctx.mode === 'student') {
      sent = true;
      const att = { id: M.uuid(), kind: 'cards', material: ctx.mat.id, section: sec.id, map: ctx.map.id, step: ctx.step, score: known, total: cards.length, secs: Math.round((Date.now() - t0) / 1000), answers: [] };
      const r = await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; });
      if (r && r.queued) M.toast(M.notSent(r));
    }
    const pct = Math.round(known / cards.length * 100);
    M.snd(pct >= 70 ? 'done' : 'open');
    fill(wrap, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct}` }, h('b', null, known, h('small', null, '/' + cards.length))),
        h('h2', null, pct === 100 ? 'Hammasini bilasiz!' : 'Kartochkalar tugadi'), h('p', { class: 'muted' }, rep.length ? `${rep.length} ta kartani takrorlash foydali.` : 'Endi mashqqa o‘tishingiz mumkin.'),
        h('div', { class: 'row', style: 'justify-content:center' },
          rep.length ? h('button', { class: 'btn ghost', onclick: () => { order = rep; i = 0; pass++; rep.forEach((k) => (res[k] = null)); draw(); } }, icon('refresh', 's'), 'Takrorlash') : null,
          h('button', { class: 'btn ghost', onclick: () => { order = cards.map((_, k) => k); res.fill(null); i = 0; pass = 0; draw(); } }, 'Boshidan'))),
      ctx.mode === 'student' ? h('div', { class: 'donebar' }, h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${known}/${cards.length}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim')) : null);
  };
  const keys = (e) => { if (e.key === 'ArrowRight') { const b = wrap.querySelector('.cardnav .btn:not(.ghost)'); if (b && !b.disabled) b.click(); } if (e.key === 'ArrowLeft') { const b = wrap.querySelector('.cardnav .ghost'); if (b && !b.disabled) b.click(); } };
  document.addEventListener('keydown', keys); stops.push(() => document.removeEventListener('keydown', keys));
  draw();
}

/* ------------------------------------------------------------ exercise: check answers */
function answerControl(q, i, get, set) {
  if (q.t === 'choice') return q.o.map((o, k) => h('button', { class: 'opt' + (get() === k ? ' on' : ''), 'data-k': k, onclick: (e) => { set(k); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', +b.dataset.k === k)); } },
    h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, o)));
  if (q.t === 'tf') return h('div', { class: 'tfrow' }, [[true, 'To‘g‘ri'], [false, 'Noto‘g‘ri']].map(([v, l]) => h('button', { class: 'opt' + (get() === v ? ' on' : ''), 'data-v': v, onclick: (e) => { set(v); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.v === String(v))); } }, l)));
  const inp = h('input', { class: 'inp', placeholder: 'Javobingiz', value: get() || '', autocomplete: 'off', oninput: () => set(inp.value) });
  return inp;
}
const isRight = (q, v) => (q.t === 'gap' ? q.accept.some((a) => M.ansOk(v, a)) : v === q.a);
const rightText = (q) => (q.t === 'choice' ? q.o[q.a] : q.t === 'tf' ? (q.a ? 'To‘g‘ri' : 'Noto‘g‘ri') : q.accept[0]);
const givenText = (q, v) => (v == null || v === '' ? '' : q.t === 'choice' ? q.o[v] : q.t === 'tf' ? (v ? 'To‘g‘ri' : 'Noto‘g‘ri') : String(v));

function renderExercise(root, sec, ctx) {
  let ans = new Array(sec.questions.length).fill(null); const t0 = Date.now(), at = tok(), who = M.who('s');
  const wrap = protect(h('div'), null);
  root.append(wrap);
  HL.attach(wrap, hlKey(ctx, sec), M.QHL);
  const draw = () => {
    const list = M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => h('div', { class: 'qcard' }, M.qbody(sec.questions[n - 1], { n, sec, hl: 'q' + n }),
      answerControl(sec.questions[n - 1], n - 1, () => ans[n - 1], (v) => { ans[n - 1] = v; upd(); })), true);
    const chk = h('button', { class: 'btn grow big', id: 'exCheck' }, 'Tekshirish');
    const cnt = h('span', { class: 'tm' });
    const upd = () => { cnt.textContent = `${ans.filter((v) => v !== null && v !== '').length}/${ans.length}`; };
    chk.onclick = async () => {
      const blanks = ans.filter((v) => v === null || v === '').length;
      if (blanks && !(await M.confirm(`${blanks} ta savolga javob berilmagan. Baribir tekshirilsinmi?`, 'Tekshirish'))) return;
      check();
    };
    fill(wrap, h('p', { class: 'muted small' }, `${sec.questions.length} ta savol. Javoblarni belgilang va «Tekshirish»ni bosing.`), list, h('div', { class: 'donebar' }, cnt, chk));
    upd();
  };
  const check = async () => {
    const res = sec.questions.map((q, i) => isRight(q, ans[i]));
    const score = res.filter(Boolean).length, total = res.length, pct = Math.round(score / total * 100);
    M.snd(pct >= 70 ? 'done' : pct >= 40 ? 'ok' : 'no'); M.vib(pct >= 70 ? [30, 40, 30] : 40);
    if (ctx.mode === 'student') {
      const att = { id: M.uuid(), kind: 'exercise', material: ctx.mat.id, section: sec.id, map: ctx.map.id, step: ctx.step, score, total, secs: Math.round((Date.now() - t0) / 1000),
        answers: sec.questions.map((q, i) => [i + 1, givenText(q, ans[i]), res[i], rightText(q)]) };
      const same = tok() === at;      // somebody else signed in meanwhile: nothing goes into their list or their results, it waits for the one who did it
      if (M.xato && same) sec.questions.forEach((q, i) => M.xato.note({ k: `${ctx.mat.id}:${sec.id}:${i}`, att: att.id, mt: ctx.mat.title, st: sec.title, area: ctx.mat.area,
        q: Object.assign(M.qkeep(q, sec, i + 1), { t: q.t, a: q.a, accept: q.accept }), given: givenText(q, ans[i]), right: rightText(q), why: q.why, src: q.src, ref: q.ref }, res[i]));
      if (!same) M.Q.add('s_attempt', { p_att: att }, att.id, who);
      const r = same ? await M.Q.send('s_attempt', { p_att: att }, att.id).catch((e) => { M.toast(M.msgOf(e), 'bad'); return null; }) : null;
      if (r && r.queued) M.toast(M.notSent(r));
    }
    const items = M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => { const i = n - 1, q = sec.questions[i]; return h('div', { class: 'qcard ' + (res[i] ? 'ok' : 'no') }, M.qbody(q, { n, sec, hl: 'q' + n }),
      h('div', { class: 'why' }, givenText(q, ans[i]) ? h('div', { style: res[i] ? 'color:var(--ok);font-weight:650' : 'color:var(--red);font-weight:650' }, (res[i] ? '✓ ' : '✗ ') + givenText(q, ans[i])) : h('div', { class: 'muted' }, '— javob berilmagan'),
        res[i] ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rightText(q)), M.whyParts(q)), ctx.mode === 'student' ? M.repBtn({ mt: `${ctx.mat.title}, ${sec.title}`, n, q: q.q, right: rightText(q) }) : null); }, true);
    fill(wrap, h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 40 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, score, h('small', null, '/' + total))),
        h('h2', null, pct >= 90 ? 'Ajoyib!' : pct >= 70 ? 'Yaxshi natija' : pct >= 40 ? 'Yomon emas' : 'Yana bir urinib ko‘ring'),
        h('p', { class: 'muted' }, `${pct}% to‘g‘ri.`, sec.questions.every((q) => q.src) ? ' Har bir savol ostida modda matni keltirilgan.' : sec.questions.every((q) => q.why && q.ref) ? ' Har bir savol ostida izoh va manba bor.' : '')),
      items,
      h('div', { class: 'donebar' }, h('button', { class: 'btn ghost grow big', onclick: () => { ans = ans.map(() => null); draw(); window.scrollTo(0, 0); } }, icon('refresh', 's'), 'Qayta urinish'),
        ctx.mode === 'student' ? h('button', { class: 'btn grow big', disabled: ctx.done, onclick: (e) => ctx.finish(e.currentTarget, `${score}/${total}`) }, ctx.done ? 'Bajarilgan' : 'Bajardim') : null));
    window.scrollTo(0, 0);
  };
  draw();
}

/* ------------------------------------------------------------ exams that wait on this phone
   'mock' = begun, 'mockpend' = finished but not sent, 'mockpend:?' = finished before exams carried their student. None of them goes away by itself:
   it arrives, or it stays with the reason until the student says «delete». The class may have run out, the questions may be paused, the exam taken
   away, the internet gone: then the answers are sent without the questions (the database takes what was opened in time). */
const endOf = (r) => r.end || r.start + 90 * 6e4, count = (a) => (a || []).filter((x) => String(x || '').trim()).length, lostKey = (mt, x) => `mockpend:?:${mt}:${x}`;
function waits(mt, x) {
  const p = LS.json(M.exKey('mockpend', mt, x), null), l = LS.json(lostKey(mt, x), null), r = LS.json(M.exKey('mock', mt, x), null); if (p) return { kind: 'done', p };
  if (l && !(l.no || []).includes(M.meId())) return { kind: 'lost', p: l };
  return r && r.start && count(r.answers) ? { kind: Date.now() < endOf(r) ? 'run' : 'late', p: r } : null;      // begun without a single answer: nothing to lose
}
M.exams = () => {      // all of this student's, for the home page
  const me = M.meId(); if (!me) return []; const ids = new Set([`mockpend:${me}:`, `mock:${me}:`, 'mockpend:?:'].flatMap((k) => LS.keys(k)).map((k) => k.split(':').slice(2).join(':')));
  return [...ids].map((id) => { const i = id.lastIndexOf(':'), mt = id.slice(0, i), x = id.slice(i + 1), w = waits(mt, x); return w && Object.assign(w, { mt, x, n: count(w.p.answers), of: (w.p.answers || []).length, href: `#/s/ish/${encodeURIComponent(mt)}/${encodeURIComponent(x)}` }); }).filter(Boolean);
};
M.examWaits = (mt, x) => { const w = waits(mt, x); return !!w && w.kind !== 'run'; };
M.examRuns = (mt, x) => { const r = LS.json(M.exKey('mock', mt, x), null); return r && r.start && Date.now() < endOf(r) && !M.examWaits(mt, x) ? endOf(r) : 0; };      // begun and still going, also without an answer: until when
/* where an exam that is not over belongs: the task and step it was begun in. One that does not say (older), or whose task is gone (`sure` is false): the first task with this mock that is open now; when none is, the first of them, but only for an exam with answers (one without has nothing to send, and the closed step would refuse it) */
M.examHome = (maps, mt, x) => {
  const w = waits(mt, x), r = w ? w.p : M.examRuns(mt, x) ? LS.json(M.exKey('mock', mt, x), null) : null; if (!r) return null;
  const l = maps.flatMap((m) => m.steps.map((s, i) => ({ m, i, s }))).filter(({ s }) => s.k === 'mock' && s.m === mt && s.x === x), at = l.find((y) => y.m.id === r.map && y.i === r.step) || l.find((y) => y.m.id === r.map);
  if (at) return { m: at.m, i: at.i, sure: true };
  const y = l.find((z) => z.i === M.nextStep(z.m)) || l.find((z) => z.i < M.nextStep(z.m)) || (w ? l[0] : null); return y ? { m: y.m, i: y.i, sure: false } : null;
};
/* The page of an exam belongs to the student it was opened by (`me`). Another tab may have signed somebody else in since: then nothing is sent, it waits under the ID of the one who sat it */
const keyOf = (me, kind, mt, x) => [kind, me || '?', mt, x].join(':'), other = (me) => !!tok() && M.meId() !== me;
function notYours(root, me, again) {
  fill(root, sayCard('info', 'Imtihon yuborilmadi', `Bu telefonda endi boshqa o‘quvchi kirgan. Javoblaringiz telefonda saqlandi: ID ${me} bilan qayta kirsangiz, bosh sahifada «Yuborilmagan imtihon» bo‘lib turadi.`,
    /^[1-9]\d{4}$/.test(me) ? h('a', { class: 'btn block', id: 'backIn', href: '#/kirish/' + me }, `ID ${me} bilan kirish`) : null, h('button', { class: 'btn ghost block', id: 'sendAgain', onclick: again }, icon('refresh', 's'), 'Qayta yuborish')));
}
/* a begun exam is closed: its answers as they stand are the paper that is sent. The old note goes only when the new one is really there (a full phone stores nothing) */
function toPaper(me, mt, x, r) {
  const k = keyOf(me, 'mockpend', mt, x), p = { id: r.id, answers: Array.from(r.answers, (a) => String(a || '').trim()), secs: Math.max(0, Math.round((Math.min(Date.now(), endOf(r)) - r.start) / 1000)), t: r.t, map: r.map, step: r.step };
  LS.put(k, p); if (LS.get(k)) LS.del(keyOf(me, 'mock', mt, x)); return p;
}
async function handIn(me, p, mt, x, map, step, codes) {
  const [pend, run, last, rev] = ['mockpend', 'mock', 'mocklast', 'korib'].map((k) => keyOf(me, k, mt, x));
  const r = await rpc('s_mock_submit', { p_token: tok(), p_id: p.id, p_material: mt, p_section: x, p_answers: p.answers, p_secs: p.secs, p_map: map, p_step: step });
  S.left = null; LS.del(pend); if ((LS.json(run, null) || {}).id === p.id) LS.del(run); LS.del(rev); if (r && r.total) LS.put(last, { score: r.score, total: r.total, at: new Date().toISOString(), map, step });
  /* the area split of this mock, for the Tahlil page (the server keeps the answers; this device keeps the split) */
  if (r && r.areas && me) { const k = 'mockar:' + me, l = LS.json(k, []).filter((y) => y.id !== p.id); l.push({ id: p.id, m: mt, at: r.at, areas: r.areas, codes: codes ? codes(r) : {} }); LS.put(k, l.slice(-60)); }
  if (M.mockSeen && r && r.total) M.mockSeen({ id: me }, mt, r.score, r.total, r.at);
  return r;
}
/* a mock that has been handed in is a step that is done: counted here, once; the review stays where it is. `t`: the sign-in it was handed in with (somebody else may be here by now).
   The home data is only old now, not gone: the teacher's contact in it is still needed on this page. Counted after the student went back to home or to the task: that page is drawn again. Refused (an earlier step is open, the map is gone, no connection): null, and «Bajardim» stays for later */
async function counted(main, map, step, r, t) {
  if (!map || step == null || !t || tok() !== t) return null;
  try {
    const c = await rpc('s_mark', { p_token: t, p_map: map, p_step: step, p_done: true, p_info: `${r.score}/${r.total}` }); if (S.home) S.home._at = 0; if (tok() === t) LS.del(M.exKey('open', map, step));
    if (c.gain > 0 && main.isConnected) { M.xpFly(c.gain); M.snd('xp'); M.vib([30, 40, 50]); } if (tok() === t) M.news('s', 's/map/' + map); return c;
  } catch (e) { return null; }
}
/* the button under a result: it waits while the step is being counted, then leads on; not counted: «Bajardim» */
function doneBtn(ctx, r, t, cls) {
  const box = h('span', { style: 'display:contents' }), draw = () => fill(box, ctx.done ? ctx.onward(cls) : h('button', { class: cls, onclick: (e) => ctx.finish(e.currentTarget, `${r.score}/${r.total}`) }, 'Bajardim'));
  if (!t || ctx.done) draw(); else { fill(box, h('button', { class: cls, disabled: true, 'aria-label': 'Saqlanmoqda' }, h('span', { class: 'spin' }))); ctx.count(r, t).then(draw); }
  return box;
}
const sayCard = (ic, t, say, ...foot) => h('div', { class: 'card center', style: 'padding:30px 18px' }, icon(ic, 'l'), h('h2', null, t), h('p', { class: 'muted' }, say), h('div', { class: 'stack' }, foot));
const counting = (root) => fill(root, h('div', { class: 'card center', style: 'padding:40px' }, h('span', { class: 'spin dark' }), h('p', { class: 'muted', style: 'margin-top:12px' }, 'Natija hisoblanmoqda…')));
const sureDrop = () => M.confirm('Belgilagan javoblaringiz butunlay o‘chiriladi. Qaytarib bo‘lmaydi.', 'O‘chirish', true, 'Imtihonni o‘chirish');
/* not sent: said why, kept; only an exam that was refused may be deleted, by the student */
function kept(root, e, again, drop) {
  const wait = M.later(e), left = S.left && S.left.id === M.meId() ? S.left : null;
  fill(root, sayCard('info', wait ? 'Ish saqlandi' : 'Hozir qabul qilinmadi', e.net && M.noNet() ? 'Internet yo‘q. Javoblaringiz telefonda saqlandi — internet qaytgach, shu sahifani oching yoki «Qayta yuborish»ni bosing.'
    : e.code === 'paused' ? 'Savollar yangilanmoqda. Javoblaringiz telefonda saqlandi — ustozingiz qayta ochgach, «Qayta yuborish»ni bosing.' : wait ? `${M.away(e) || 'Server hozir javob bermadi'}. Javoblaringiz telefonda saqlandi — birozdan so‘ng «Qayta yuborish»ni bosing.`
    : `${e.code === 'not_found' ? 'Ustozingiz bu imtihonni yopgan bo‘lishi mumkin.' : M.msgOf(e)} Javoblaringiz telefonda saqlandi. Ustozingizga ayting, keyin qayta yuboring.`,
    h('button', { class: 'btn block', id: 'sendAgain', onclick: again }, icon('refresh', 's'), 'Qayta yuborish'), left ? h('button', { class: 'btn ghost block', id: 'leaveNow', onclick: () => left.go() }, left.say) : null, wait ? null : h('button', { class: 'btn ghost block', id: 'dropPaper', onclick: drop }, 'O‘chirish')));
}
/* a finished exam from before exams carried their student: ask, never guess */
function whose(root, t, p, mt, x, yes, no) {
  const me = M.meId();
  fill(root, sayCard('info', 'Bu telefonda yuborilmagan imtihon bor', `${t}. U siznikimi?`, h('button', { class: 'btn block', id: 'pendYes', onclick: () => { const k = keyOf(me, 'mockpend', mt, x); delete p.no; LS.put(k, p); if (LS.get(k)) LS.del(lostKey(mt, x)); yes(p); } }, 'Ha, meniki. Yuborish'),
    h('button', { class: 'btn ghost block', id: 'pendNo', onclick: () => { p.no = (p.no || []).concat(me); LS.put(lostKey(mt, x), p); no(); } }, 'Yo‘q, meniki emas')));
}
/* the time ran out while the page was closed: a glance of one minute is not handed in without asking */
const late = (root, t, r, send, drop, label) => fill(root, sayCard('clock', 'Imtihon vaqti tugagan', `${t}: ${r.answers.length} tadan ${count(r.answers)} ta javob belgilangan. Shu holicha topshiriladi.`,
  h('button', { class: 'btn block', id: 'lateSend', onclick: send }, 'Topshirish'), h('button', { class: 'btn ghost block', id: 'lateDrop', onclick: drop }, label)));
/* the last result of this mock, as the server has taken it: safe whatever becomes of the questions */
const lastSaid = (me, mt, x) => { const l = LS.json(keyOf(me, 'mocklast', mt, x), null); return l && l.total ? ` Oldingi natijangiz saqlangan: ${l.score}/${l.total}.` : ''; };
/* the questions cannot be opened, but an exam waits */
function closedExam(main, o) {
  const w = waits(o.mt, o.x), me = M.meId(); if (!w) return false; const t = w.p.t || o.t || 'Mock imtihon', again = () => M.route(true), drop = async () => { if (!(await sureDrop())) return; for (const k of ['mockpend', 'mock']) { const y = keyOf(me, k, o.mt, o.x); if ((LS.json(y, null) || {}).id === w.p.id) LS.del(y); } location.hash = '#/s'; };      // only the one that was shown
  const send = async (p) => { if (other(me)) return notYours(main, me, () => send(p)); const at = tok(); counting(main); let r; try { r = await handIn(me, p, o.mt, o.x, o.map, o.step); } catch (e) { if (e.code !== 'auth') kept(main, e, again, drop); return; }
    S.home = null; M.snd('done'); fill(main, resHead(t, r), resParts(r), h('p', { class: 'muted center' }, 'Savollar hozir yopiq, shuning uchun faqat ball ko‘rinadi.'),
      h('div', { class: 'stack' }, o.ctx ? doneBtn(o.ctx, r, at, 'btn block') : null, h('a', { class: 'btn ghost block', href: '#/s' }, 'Topshiriqlarga qaytish'))); window.scrollTo(0, 0); if (!o.ctx) counted(main, o.map, o.step, r, at); };
  if (w.kind === 'done') send(w.p); else if (w.kind === 'lost') whose(main, t, w.p, o.mt, o.x, send, again); else if (w.kind === 'late') late(main, t, w.p, () => send(toPaper(me, o.mt, o.x, w.p)), drop, 'O‘chirish');
  else fill(main, sayCard('lock', 'Savollar hozir ochilmadi', `${o.err && o.err.code === 'paused' ? 'Savollar yangilanmoqda. ' : o.err && M.away(o.err) ? M.away(o.err) + '. ' : ''}${t}: ${w.p.answers.length} tadan ${count(w.p.answers)} ta javob belgilangan, ular telefonda saqlangan. Vaqt ${M.fmtTime(endOf(w.p))} gacha.${lastSaid(me, o.mt, o.x)}`, h('button', { class: 'btn block', onclick: again }, icon('refresh', 's'), 'Qayta ochib ko‘rish'),
    h('button', { class: 'btn ghost block', id: 'runSend', onclick: async () => { if (await M.confirm('Keyin javoblarni o‘zgartirib bo‘lmaydi. Ish topshirilsinmi?', 'Topshirish')) send(toPaper(me, o.mt, o.x, w.p)); } }, 'Shu holicha topshirish')));
  return true;
}
const resHead = (t, r, more) => { const pct = Math.round(r.score / r.total * 100); return h('div', { class: 'card result-head' }, h('div', { class: 'ring', style: `--p:${pct};--c:${pct >= 70 ? 'var(--ok)' : pct >= 45 ? 'var(--gold-b)' : 'var(--red)'}` }, h('b', null, r.score, h('small', null, '/' + r.total))),
  h('h2', null, t + ' natijasi'), h('p', { class: 'muted' }, `${pct}% · ${M.mmss(r.secs || 0)} vaqt sarflandi`), more); };
const resParts = (r) => h('div', { class: 'card' }, h('h3', null, 'Qismlar bo‘yicha'), h('table', { class: 'tbl' }, h('tbody', null, r.parts.map((p) => h('tr', null, h('td', null, p.title), h('td', { class: 'num' }, h('b', null, `${p.score}/${p.total}`)))),
  Object.keys(r.areas).sort().map((a) => h('tr', null, h('td', { class: 'muted' }, M.AREA[a] || a), h('td', { class: 'num' }, `${r.areas[a].score}/${r.areas[a].total}`))))));

/* ------------------------------------------------------------ mock exam */
/* the full review of the last hand-in stays on this phone ('korib:<ID>:…'), one per mock, until the student signs out. Changed questions: it no longer fits, so it is not shown */
const sumOf = (sec) => { let x = 0; for (const c of JSON.stringify(sec.questions.map((q) => [q.q, q.o]))) x = (x * 31 + c.charCodeAt(0)) | 0; return x; };
function renderMock(root, sec, ctx) {
  if (ctx.mode !== 'student') return previewMock(root, sec, ctx);
  const mt = ctx.mat.id, me = M.meId(), [key, pend, lastKey, revKey] = ['mock', 'mockpend', 'mocklast', 'korib'].map((k) => keyOf(me, k, mt, sec.id));
  const total = sec.questions.length, secsAll = (sec.minutes || 90) * 60, w = waits(mt, sec.id), st = LS.json(key, null);
  if (w && w.kind === 'done') return submit(w.p);
  if (w && w.kind === 'lost') return whose(root, sec.title, w.p, mt, sec.id, submit, () => renderMock(root, sec, ctx));
  if (w && w.kind === 'late') return late(root, sec.title, w.p, () => submit(toPaper(me, mt, sec.id, w.p)), async () => { if (await sureDrop()) { LS.del(key); rules(null); } }, 'O‘chirib, yangidan boshlash');
  rules(st && Date.now() < endOf(st) ? st : null);

  function rules(st0) {
    const last = LS.json(lastKey, null), old = st0 || !last ? null : LS.json(revKey, null), rev = old && old.r && old.r.score === last.score && old.q === sumOf(sec) ? old : null;
    const mine = !!last && ((last.map === ctx.map.id && last.step === ctx.step) || (!!S.home && !S.home.maps.some((y) => y.id === last.map)));      // the result is this step's; also when the task it was sat in has been taken away since
    fill(root, st0 ? h('section', { class: 'card', id: 'mockRun' }, h('h2', { style: 'margin:0 0 4px' }, 'Imtihon davom etmoqda'), h('p', { class: 'muted', style: 'margin:0 0 14px' }, `${total} tadan ${count(st0.answers)} ta javob belgilangan. Vaqt ${M.fmtTime(endOf(st0))} gacha.`),
        h('div', { class: 'stack' }, h('button', { class: 'btn big block', onclick: () => exam(st0) }, icon('play', 's'), `Davom etish (${M.mmss(secsAll - (Date.now() - st0.start) / 1000)} qoldi)`),
          h('button', { class: 'btn ghost block', onclick: async () => { if (await M.confirm('Boshlangan urinish o‘chirilib, yangi imtihon boshlansinmi?', 'Yangidan boshlash', true)) { if (!other(me)) LS.del(key); exam(null); } } }, 'Yangidan boshlash'))) : null,
      h('div', { class: 'card' }, h('div', { class: 'row', style: 'gap:14px;align-items:flex-start' }, h('div', { class: 'sheet-step', style: 'margin:0' }, h('div', { class: 'kind' }, icon('clock'))),
        h('div', { class: 'grow' }, h('h2', { style: 'margin:0 0 4px' }, sec.title), h('div', { class: 'muted' }, `${total} topshiriq · ${sec.minutes} daqiqa`))),
      h('hr', { class: 'sep' }), h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))),
      h('div', { class: 'row' }, sec.parts.map((p) => h('span', { class: 'badge new' }, `${p.title}: ${p.from}–${p.to}`))),
      ctx.mat && ctx.mat.status === 'draft' ? h('div', { class: 'proof', style: 'margin:14px 0 0' }, icon('info'), h('div', null, M.draftSay('Bu savollar ustoz tekshiruvida.'))) : null,
      last && last.total ? h('div', { class: 'proof', style: 'margin:14px 0 0' }, icon('check'),
        h('div', null, `Oxirgi natijangiz: ${last.score}/${last.total} (${Math.round(last.score / last.total * 100)}%) · ${M.fmtDate(last.at)}. Qayta topshirsangiz, yangi natija ham saqlanadi.`,
          h('div', { class: 'row', style: 'margin-top:10px' }, rev ? h('button', { class: 'btn soft', id: 'openRev', onclick: () => { M.snd('open'); result(rev.r, rev.id, { mine }); } }, 'Javoblar tahlilini ochish') : null,
            !ctx.done && mine ? h('button', { class: 'btn soft', id: 'mockDone', onclick: (e) => ctx.finish(e.currentTarget, `${last.score}/${last.total}`) }, 'Bajardim') : null))) : null,
      st0 ? null : h('div', { style: 'height:16px' }),
      st0 ? null : h('button', { class: 'btn big block', id: 'mockStart', onclick: () => exam(null) }, icon('play', 's'), ctx.done ? 'Qayta topshirish' : 'Imtihonni boshlash')));
  }
  function exam(st0) {
    if (other(me)) return M.route(true);      // an old page: drawn anew for the student who is here now
    if (!st0) HL.clear(hlKey(ctx, sec));   // a new attempt starts with a clean paper
    const s = st0 || { id: M.uuid(), start: Date.now(), answers: new Array(total).fill('') };
    Object.assign(s, { end: s.start + secsAll * 1000, t: ctx.mat.title || sec.title, map: ctx.map.id, step: ctx.step });      // so that it can be sent without the questions, whatever becomes of the class
    LS.put(key, s);
    let part = 0;
    const save = () => LS.put(key, s);
    const timer = h('button', { class: 'mtimer', type: 'button', onclick: () => { s.hide = !s.hide; save(); M.snd('tap'); tick(); } }, icon('clock', 's'), h('span'));
    const sendBtn = h('button', { class: 'btn sm', id: 'mockSend' }, 'Topshirish');
    const tabs = h('div', { class: 'ptab' });
    const grid = h('div', { class: 'qgrid', style: 'margin:10px 0 4px' });
    const mapSum = h('summary', null, 'Savollar xaritasi');
    const mapBox = h('details', { class: 'card qmap', style: 'padding:12px 14px', open: innerWidth > 700 }, mapSum, grid);
    const qbox = h('div');
    const bar = h('div', { class: 'mockbar' }, h('div', { class: 'row between nw' }, timer, sendBtn), h('div', { style: 'height:8px' }), tabs);
    qbox.style.position = 'relative';
    fill(root, bar, mapBox, protect(qbox, null));
    HL.attach(qbox, hlKey(ctx, sec), M.QHL);
    const answered = (a, b) => s.answers.slice(a - 1, b).filter((x) => String(x).trim()).length;
    const flags = () => s.flags || [];
    const flagBtn = (n) => h('button', { class: 'fl', type: 'button', 'aria-pressed': String(flags().includes(n)), 'aria-label': `${n}-savolga keyin qaytish`, title: 'Keyin qaytish', onclick: (e) => {
      const on = !flags().includes(n); s.flags = on ? flags().concat(n) : flags().filter((x) => x !== n); save(); M.snd('tap'); e.currentTarget.setAttribute('aria-pressed', String(on)); drawGrid(); } }, icon('flag', 's'));
    const drawTabs = () => fill(tabs, sec.parts.map((p, k) => h('button', { class: k === part ? 'on' : '', onclick: () => { part = k; M.snd('tap'); drawPart(); window.scrollTo(0, 0); } }, p.title, h('small', null, `${answered(p.from, p.to)}/${p.to - p.from + 1} javob`))));
    const drawGrid = () => { const p = sec.parts[part]; mapSum.textContent = `Savollar xaritasi · ${answered(1, total)}/${total} javob`;
      fill(grid, sec.questions.slice(p.from - 1, p.to).map((q, j) => { const i = p.from - 1 + j, fl = flags().includes(i + 1); return h('button', { class: [String(s.answers[i]).trim() ? 'a' : '', fl ? 'fl' : ''].join(' ').trim(), 'aria-label': `${i + 1}-savol${fl ? ', belgilangan' : ''}`, onclick: () => {
        const el = document.getElementById('mq' + (i + 1)); if (el) el.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'center' });
      } }, i + 1); })); };
    const drawPart = () => {
      const p = sec.parts[part];
      fill(qbox, M.withCases(sec, sec.questions.slice(p.from - 1, p.to).map((_, j) => p.from + j), (n) => {
        const i = n - 1, q = sec.questions[i];
        const body = q.o ? q.o.map((o, k) => h('button', { class: 'opt' + (s.answers[i] === 'ABCD'[k] ? ' on' : ''), 'data-k': 'ABCD'[k], onclick: (e) => {
            s.answers[i] = 'ABCD'[k]; save(); M.snd('tap'); e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.toggle('on', b.dataset.k === s.answers[i])); drawTabs(); drawGrid(); } },
            h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, M.optNodes(o))))
          : h('input', { class: 'inp', placeholder: 'Javobni yozing', value: s.answers[i] || '', autocomplete: 'off', oninput: (e) => { s.answers[i] = e.target.value.slice(0, 200); save(); }, onchange: () => { drawTabs(); drawGrid(); } });
        return h('div', { class: 'qcard', id: 'mq' + n }, flagBtn(n), M.qbody(q, { n, sec, hl: 'q' + n }), body);
      }, true), h('div', { class: 'row', style: 'margin:8px 0 30px' }, part > 0 ? h('button', { class: 'btn ghost grow', onclick: () => { part--; drawPart(); window.scrollTo(0, 0); } }, icon('back', 's'), sec.parts[part - 1].title) : null,
        part < sec.parts.length - 1 ? h('button', { class: 'btn grow', onclick: () => { part++; drawPart(); window.scrollTo(0, 0); } }, sec.parts[part + 1].title, icon('next', 's')) : h('button', { class: 'btn gold grow', onclick: () => sendBtn.click() }, 'Topshirish')));
      qbox.append(watermark(ctx.who));
      drawTabs(); drawGrid();
    };
    let warned = false;
    const tick = () => {
      const left = secsAll - (Date.now() - s.start) / 1000;
      const hid = s.hide && left >= 300;                                   // the last five minutes always show
      timer.lastChild.textContent = hid ? 'Vaqt' : M.mmss(left); timer.classList.toggle('hid', !!hid);
      timer.setAttribute('aria-label', hid ? 'Vaqtni ko‘rsatish' : 'Vaqtni yashirish'); timer.title = timer.getAttribute('aria-label');
      timer.classList.toggle('low', left < 300);
      if (left < 900 && left >= 300 && !s.w15) { s.w15 = 1; save(); M.snd('tap'); M.vib(40); M.toast('15 daqiqa qoldi. Qog‘oz imtihonda javoblarni varaqaga ko‘chirish vaqti.'); }
      if (left < 300 && !warned) { warned = true; M.snd('lock'); M.vib([60, 40, 60]); M.toast('5 daqiqa qoldi'); }
      if (left <= 0) { clearInterval(iv); M.toast(other(me) ? 'Vaqt tugadi' : 'Vaqt tugadi — ish topshirildi'); finish(); }
    };
    const iv = setInterval(tick, 1000); stops.push(() => clearInterval(iv)); tick();
    const finish = () => { clearInterval(iv); submit(toPaper(me, mt, sec.id, s)); };
    sendBtn.onclick = async () => {
      const blank = s.answers.filter((x) => !String(x).trim()).length;
      const fl = flags().length ? ` ${flags().length} ta savol «keyin qaytish» deb belgilangan.` : '';
      if (!(await M.confirm(`${blank ? `${blank} ta topshiriq javobsiz.` : 'Barcha javoblar belgilandi.'}${fl} Ish topshirilsinmi?`, 'Topshirish'))) return;
      finish();
    };
    drawPart();
  }
  async function submit(p) {
    if (other(me)) return notYours(root, me, () => submit(p));
    const at = tok(); counting(root); let r;
    try { r = await handIn(me, p, mt, sec.id, ctx.map.id, ctx.step, topicsOf); }
    catch (e) { if (e.code !== 'auth') kept(root, e, () => submit(p), async () => { if (await sureDrop()) { LS.del(pend); rules(null); } }); return; }      // auth: the exam waits and goes out after the next sign-in
    if (r.review && tok() === at) LS.put(revKey, { r, id: p.id, q: sumOf(sec) });
    result(r, p.id, { at });
  }
  /* a function, not a const: a saved exam is handed in before this line would run */
  function topicsOf(r) { const ok = {}; (r.review || []).forEach((x) => { ok[x.n] = x.ok; }); return M.byTopic(sec.questions, (i) => ok[i + 1]); }
  /* at: just handed in, with this sign-in: celebrated, noted, counted. Without it: the kept review, opened again; mine: it belongs to this step */
  function result(r, attId, { at, mine }) {
    const pct = Math.round(r.score / r.total * 100), topics = topicsOf(r);
    if (at) { M.snd(pct >= 60 ? 'cert' : 'done'); if (pct >= 60) M.confetti(); }
    if (at && tok() === at && M.xato && r.review) r.review.forEach((x) => {
      const q = sec.questions[x.n - 1]; if (!q) return;
      const L = (c) => (q.o && c ? `${c}) ${q.o['ABCD'.indexOf(c)] || ''}` : c || '');
      M.xato.note({ k: `${ctx.mat.id}:${sec.id}:${x.n - 1}`, att: attId || '', mt: ctx.mat.title, st: sec.title, area: q.area,
        q: Object.assign(M.qkeep(q, sec, x.n), { t: q.o ? 'mc' : 'mw', a: x.right, accept: x.acc }), given: L(x.given), right: L(x.right), why: x.why || undefined, src: x.src, ref: x.ref }, x.ok);
    });
    let onlyWrong = false;
    const rev = h('div');
    const byN = {}; r.review.forEach((x) => { byN[x.n] = x; });
    const drawRev = () => fill(rev, M.withCases(sec, r.review.filter((x) => !onlyWrong || !x.ok).map((x) => x.n), (n) => {
      const x = byN[n], q = sec.questions[n - 1];
      const gv = q.o && x.given ? `${x.given}) ${q.o['ABCD'.indexOf(x.given)] || ''}` : x.given;
      const rt = q.o ? `${x.right}) ${q.o['ABCD'.indexOf(x.right)] || ''}` : x.right, more = x.ok ? [] : (x.acc || []).filter((a) => a !== x.right).slice(0, 6);
      return h('div', { class: 'qcard ' + (x.ok ? 'ok' : 'no') }, M.qbody(q, { n, sec }),
        h('div', { class: 'why' }, gv ? h('div', { style: `font-weight:650;color:var(${x.ok ? '--ok' : '--red'})` }, (x.ok ? '✓ ' : '✗ ') + gv) : h('div', { class: 'muted' }, '— javob berilmagan'),
          x.ok ? null : h('div', { class: 'ra' }, '✓ To‘g‘ri javob: ', rt), more.length ? h('div', { class: 'acc' }, `Shunday yozilsa ham qabul qilinadi: ${more.join('; ')}`) : null, M.whyParts({ why: x.why, src: x.src, ref: x.ref, lx: q.lx })), M.repBtn({ mt: ctx.mat.title, n, q: q.q, right: rt }));
    }));
    const tog = h('label', { class: 'switch' }, h('input', { type: 'checkbox', onchange: (e) => { onlyWrong = e.target.checked; drawRev(); } }), h('span', null, 'Faqat xatolarni ko‘rsatish'));
    fill(root, resHead(sec.title, r, r.secs >= 60 ? h('p', { class: 'muted small' }, `O‘rtacha har topshiriqqa ${M.mmss(r.secs / r.total)}. Imtihonda bittasiga ${M.mmss(secsAll / r.total)} to‘g‘ri keladi.`) : null), resParts(r),
      Object.keys(topics).length ? h('div', { class: 'card' }, h('h3', null, 'Mavzular bo‘yicha'), M.topicRows(topics)) : null,
      h('div', { class: 'row between', style: 'margin:18px 2px 6px' }, h('h3', { style: 'margin:0' }, 'Javoblar tahlili'), tog), rev,
      h('div', { class: 'donebar' }, !at ? h('button', { class: 'btn ghost grow big', onclick: () => { rules(null); window.scrollTo(0, 0); } }, icon('back', 's'), 'Orqaga') : h('button', { class: 'btn ghost grow big', style: 'padding:0 12px', onclick: async () => { if (await M.confirm('Yangi urinish boshlansinmi? Bu natija profilingizda saqlanib qoladi.', 'Qayta topshirish')) rules(null); } }, icon('refresh', 's'), 'Qayta topshirish'),
        at || mine || ctx.done ? doneBtn(ctx, r, at, 'btn grow big') : null));
    drawRev(); window.scrollTo(0, 0);
  }
}
/* bare: without the head card; after(q, n): the teacher's check under a question (library.js) */
function previewMock(root, sec, { bare, after } = {}) {
  root.append(...(bare ? [] : [h('div', { class: 'card' }, h('h2', null, sec.title), h('p', { class: 'muted' }, `${sec.questions.length} topshiriq · ${sec.minutes} daqiqa. Ko‘rib chiqish rejimi: to‘g‘ri javoblar belgilangan.`),
    h('ul', { class: 'mrules' }, sec.rules.map((r) => h('li', null, icon('check', 's'), h('span', null, r)))))]),
    ...M.withCases(sec, sec.questions.map((_, i) => i + 1), (n) => { const q = sec.questions[n - 1]; return h('div', { class: 'qcard', id: 'mq' + n }, M.qbody(q, { n, sec, after: h('div', { class: 'tiny muted' }, q.code ? `${q.code} ${M.TOPIC[q.code] || ''}` : M.AREA[q.area]) }),
      q.o ? q.o.map((o, k) => h('div', { class: 'opt' + ('ABCD'[k] === q.answer ? ' right' : '') }, h('span', { class: 'l' }, 'ABCD'[k]), h('span', null, M.optNodes(o))))
        : h('div', { class: 'why' }, h('div', { class: 'ra' }, 'Qabul qilinadi: ', (q.accept || []).join('; '))),
      h('div', { class: 'why' }, M.whyParts(q)), after ? after(q, n) : null); }));
}

/* ------------------------------------------------------------ one player for every section kind */
function renderSection(root, sec, ctx) {
  if (sec.kind === 'lesson') return renderLesson(root, sec, ctx);
  if (sec.kind === 'cards') return renderCards(root, sec, ctx);
  if (sec.kind === 'exercise') return renderExercise(root, sec, ctx);
  if (sec.kind === 'mock') return renderMock(root, sec, ctx);
}
M.renderSection = renderSection;

async function viewStep(mapId, stepStr) {
  const step = +stepStr, all = M.exams(), here = all.find((x) => x.p.map === mapId && x.p.step === step) || all.find((x) => !x.p.map);      // an exam that was begun at this address (older ones do not say where)
  const guess = M.stepGuess(mapId, step); if (guess && !(S.home && Date.now() - S.home._at < 15000) && !S.mat[guess]) M.ahead('s_material', { p_token: tok(), p_material: guess });      // most likely needed next: asked at the same moment as the home page
  if (!here && !(S.home && Date.now() - S.home._at < 15000)) M.loading(M.page({ title: '', back: '#/s', cls: 'player' }));
  const from = location.hash; let d; try { d = await M.loadHome(); } catch (e) { if (location.hash !== from) return; if (e.net && here) { location.replace(here.href); return; } throw e; } if (location.hash !== from) return;
  const m = d.maps.find((x) => x.id === mapId);
  if (!m || !m.steps[step]) { if (here) location.replace(here.href); else location.hash = '#/s'; return; }
  const s = m.steps[step], next = M.nextStep(m), done = m.done.includes(step), own = s.k === 'mock' ? M.examHome(d.maps, s.m, s.x) : null;
  if (own && (own.m !== m || own.i !== step) && (own.sure || step > next)) { location.replace(`#/s/o/${own.m.id}/${own.i}`); return; }      // this mock is going on (or waits) in another task: there it counts
  const wait = s.k === 'mock' && !!waits(s.m, s.x);      // what waits comes before every «not now»
  if (step > next && !wait) { M.toast('Avval oldingi qadamni bajaring', 'bad'); location.hash = '#/s/map/' + mapId; return; }
  const main = M.page({ title: s.t, sub: `${step + 1}/${m.steps.length} · ${m.title}`, back: M.isMock(m) && M.hasHub(d) ? '#/s/mocklar' : '#/s/map/' + mapId, cls: 'player' });
  /* where a done step leads: to the next one, after the last to the certificate (or the set of mocks) */
  let fin = m.done.length >= m.steps.length; const hub = M.isMock(m) && M.hasHub(d), on = () => (!fin ? `#/s/map/${m.id}` : hub ? '#/s/mocklar' : `#/s/sert/${m.id}`);
  const finish = async (btn, info) => {
    M.busy(btn, true, '');
    try {
      const r = await rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: true, p_info: info });
      S.home = null; LS.del(M.exKey('open', m.id, step)); fin = r.finished; M.celebrate(r.gain, r.finished);
      const from = location.hash;   // don't pull the student back if they already went elsewhere
      setTimeout(() => { if (location.hash === from) location.hash = on(); }, r.gain ? 1300 : 200);
    } catch (e) {
      M.busy(btn, false, 'Bajardim');
      if (e.code === 'need_proof') { M.snd('no'); M.toast(s.k === 'lesson' ? 'Dars kamida 1 daqiqa ochiq turishi kerak.' : `Natija hali yetib bormadi. ${M.noNet() ? 'Internetni tekshirib' : 'Birozdan so‘ng'} qayta urinib ko‘ring.`, 'bad'); }
      else M.toast(M.msgOf(e), 'bad');
    }
  };
  const ctx = { mode: 'student', map: m, step, done, finish, onward: (cls) => h('a', { class: cls, id: 'mockOn', href: on(), style: 'flex-shrink:0;padding:0 14px' }, !fin ? 'Davom etish' : hub ? 'Mocklar' : 'Sertifikat', icon('next', 's')),
    count: async (r, t) => { const c = await counted(main, m.id, step, r, t); if (c) { ctx.done = true; fin = c.finished; } } };
  const sendOnly = (err) => wait && closedExam(main, { mt: s.m, x: s.x, t: m.title, map: m.id, step, ctx, err });
  M.loading(main);
  let mat; try { mat = await material(s.m); } catch (e) { if (e.code === 'auth') throw e; if (sendOnly(e)) return;
    if (e.code === 'paused') { fill(main, sayCard('clock', 'Savollar yangilanmoqda', 'Birozdan so‘ng yana oching.' + (s.k === 'mock' ? lastSaid(M.meId(), s.m, s.x) : ''), h('button', { class: 'btn block', onclick: () => M.route(true) }, icon('refresh', 's'), 'Qayta urinish'), h('a', { class: 'btn ghost block', href: '#/s' }, 'Topshiriqlarga qaytish'))); return; }
    if (e.code !== 'read_only') throw e;
    const last = s.k === 'mock' ? LS.json(M.exKey('mocklast', s.m, s.x), null) : null, safe = !last || !last.total ? '' : ` Natijangiz saqlangan: ${last.score}/${last.total}.${LS.get(M.exKey('korib', s.m, s.x)) ? ' Javoblar tahlili shu telefonda turibdi, topshiriq qayta ochilganda ko‘rinadi.' : ''}`;
    fill(main, h('div', { class: 'card center', style: 'padding:30px 18px' }, icon('lock', 'l'), h('h2', null, 'Hozir yopiq'), h('p', { class: 'muted' }, 'Bu topshiriq hozir yopiq. Ustozingizdan so‘rang.' + safe), h('a', { class: 'btn', href: '#/s' }, 'Topshiriqlarga qaytish'))); return; }
  const sec = mat.content.sections.find((x) => x.id === s.x);
  if (!sec || (wait && sec.kind !== 'mock')) { if (!sendOnly()) fill(main, h('div', { class: 'card empty' }, h('h3', null, 'Bo‘lim topilmadi'))); return; }
  if (!done) rpc('s_mark', { p_token: tok(), p_map: m.id, p_step: step, p_done: false, p_info: null }).catch(() => {});
  fill(main);
  const top = document.querySelector('.top'); if (top && main.isConnected && (sec.kind === 'lesson' || sec.kind === 'cards' || sec.kind === 'exercise')) top.insertBefore(fontTools(main), top.lastChild);
  if (mat.status === 'draft') main.append(h('div', { class: 'proof' }, icon('info'), h('div', null, M.draftSay(sec.kind === 'lesson' ? 'Qonun matni o‘zgarishsiz. Material ustoz tekshiruvida.' : 'Bu savollar ustoz tekshiruvida.'))));
  renderSection(main, sec, Object.assign(ctx, { mat, who: mat.who }));
}
/* an exam that waits, by its material: its step when the student still has one (then the full review comes), else it is sent from here */
async function viewPaper(a, b) {
  const mt = decodeURIComponent(a), x = decodeURIComponent(b), w = waits(mt, x); if (!w) { location.replace('#/s'); return; }
  const main = M.page({ title: w.p.t || 'Mock imtihon', back: '#/s', cls: 'player' }); M.loading(main); let d = null, err = null; try { d = await M.loadHome(); } catch (e) { if (e.code === 'auth') throw e; err = e; } if (!main.isConnected) return;
  const own = d && M.examHome(d.maps, mt, x); if (own) { location.replace(`#/s/o/${own.m.id}/${own.i}`); return; }
  closedExam(main, { mt, x, map: w.p.map || null, step: w.p.step == null ? null : w.p.step, err });
}

M.on(/^s\/o\/([0-9a-f-]{36})\/(\d+)$/, viewStep, 'student'); M.on(/^s\/ish\/([^/]+)\/([^/]+)$/, viewPaper, 'student');
M.protect = protect; M.fontTools = fontTools;
})();
/* DEMO-LAW · mock exams as a set: the hub (one bubble per mock, like the paper answer sheet), best scores, results by
   exam topic, and the topic drills. With fewer than HUB mocks nothing here shows and the home page keeps its cards.
   The server sends a student's newest 80 results only, so this device also remembers the best score of every mock. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const HUB = 4;
const isMock = (m) => m.area === 0 && m.steps.length === 1 && m.steps[0].k === 'mock';
const drillCode = (m) => { const x = m.steps.length ? /^mavzu-(\d)-(\d)$/.exec(m.steps[0].m) : null; return x ? `${x[1]}.${x[2]}` : null; };
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const tone = (pc) => (pc >= 80 ? 'g' : pc >= 50 ? 'y' : 'r');
const meId = () => M.meId();

/* ------------------------------------------------------------ the student's results per mock */
const bk = (id) => 'mockbest:' + id;
M.mockSeen = (who, mat, score, total, at) => {
  if (!who || !who.id || !mat) return;
  const d = LS.json(bk(who.id), {}), r = d[mat] || (d[mat] = { b: 0 }), t = Date.parse(at) || Date.now(), first = !(r.fa <= t);
  if (r.b === Math.max(r.b, score) && r.at >= t && r.t === total && !first) return;
  if (first) { r.f = score; r.fa = t; }                                   // the first try: later ones are helped by memory
  r.b = Math.max(r.b, score); r.t = total; if (!(r.at > t)) { r.l = score; r.at = t; }
  LS.put(bk(who.id), d);
};
/* the first, best and last score of every mock as the server knows them (database addition 006), once per visit: a new or cleaned
   phone has no notes of its own, and the profile lists only the newest results */
let fed = null;
M.mockFeed = async () => {
  const who = meId(); if (!(S.info && S.info.v >= 6) || !who || fed === who) return;
  const l = await rpc('s_mock_best', { p_token: M.sTok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }); if (!l) return; if (!l._at || Date.now() - l._at < 60000) fed = who;      // a kept answer: asked once more when the new one is here
  const d = LS.json(bk(who), {}); for (const x of l) { const r = d[x.m] || (d[x.m] = { b: 0 }), la = Date.parse(x.la); r.b = Math.max(r.b, x.best); r.t = x.total; r.f = x.first; r.fa = Date.parse(x.fa); if (!(r.at > la)) { r.l = x.last; r.at = la; } } LS.put(bk(who), d);
};
M.mockMaps = (d) => d.maps.filter(isMock);
M.isMock = isMock; M.isDrill = (m) => !!drillCode(m);
M.hasHub = (d) => M.mockMaps(d).length >= HUB;
M.mockStats = (d, p) => {
  ((p && p.attempts) || []).filter((a) => a.kind === 'mock').forEach((a) => M.mockSeen(d.me, a.material, a.score, a.total, a.at));
  const best = LS.json(bk(d.me.id), {});
  return M.mockMaps(d).map((m, i) => { const s = m.steps[0], r = best[s.m], x = /(\d{1,3})\s*$/.exec(m.title);
    return { map: m, mat: s.m, n: x ? +x[1] : i + 1, best: r ? r.b : null, last: r ? r.l : null, first: r && r.fa ? r.f : null, fa: r ? r.fa || 0 : 0, total: r ? r.t : 45, at: r ? r.at : 0, shut: M.isShut(s), run: !!LS.json(M.exKey('mock', s.m, s.x), null) && !M.examWaits(s.m, s.x), wait: M.examWaits(s.m, s.x), done: !!r || m.done.length > 0 };
  }).sort((a, b) => a.n - b.n);
};
const nextMock = (st) => st.find((x) => x.wait && !x.map.paused) || st.find((x) => x.run && !x.map.paused) || st.find((x) => !x.done && !x.map.paused) || null;
const goLabel = (x) => (x.wait ? `Yuborish: ${x.map.title}` : x.run ? `Davom ettirish: ${x.map.title}` : x.shut ? `Hozir yopiq: ${x.map.title}` : `Boshlash: ${x.map.title}`);

/* results by exam topic: every mock scored on this device (kept at hand-in) and the topic drills */
M.topicStats = (p) => {
  const t = {}, add = (c, ok, of) => { const x = (t[c] = t[c] || [0, 0]); x[0] += ok; x[1] += of; };
  for (const r of LS.json('mockar:' + meId(), [])) for (const [c, [ok, of]] of Object.entries(r.codes || {})) add(c, ok, of);
  for (const a of (p && p.attempts) || []) { const x = /^mavzu-(\d)-(\d)$/.exec(a.material || ''); if (x && a.kind === 'exercise') add(`${x[1]}.${x[2]}`, a.score, a.total); }
  return t;
};
const drills = (d) => { const o = {}; d.maps.forEach((m) => { const c = drillCode(m); if (c) o[c] = m; }); return o; };
/* the exam programme with the student's result on every topic; weak ones link to their drill */
M.topicCard = (d, p) => {
  const t = M.topicStats(p), dr = drills(d); if (!Object.keys(t).length) return null;
  const weak = Object.keys(t).filter((c) => t[c][1] >= 4 && pct(...t[c]) < 60).sort((a, b) => pct(...t[a]) - pct(...t[b]));
  return h('section', { class: 'card', id: 'tl-mavzu' }, h('h2', { class: 'tpc-t' }, 'Imtihon mavzulari'),
    h('p', { class: 'muted small' }, weak.length ? `Eng ko‘p ball yo‘qotayotgan mavzu: ${M.TOPIC[weak[0]]}.` : 'Mock va mavzu mashqlaridagi to‘g‘ri javoblaringiz.'),
    M.topicRows(t, (c) => (dr[c] ? h('a', { class: 'tpc-a', href: '#/s/map/' + dr[c].id }, 'Mashq qilish') : null)));
};

/* ------------------------------------------------------------ home block */
M.mockHome = (d, p) => {
  const st = M.mockStats(d, p), taken = st.filter((x) => x.done), nx = nextMock(st), best = Math.max(0, ...st.map((x) => x.best || 0));
  return h('section', { class: 'card mhome' },
    h('div', { class: 'dsk-h' }, h('h2', null, 'Mock imtihonlar'), h('a', { href: '#/s/mocklar' }, 'Hammasini ko‘rish', icon('next', 's'))),
    h('a', { class: 'mh-sheet', href: '#/s/mocklar', 'aria-label': `${st.length} ta mock, ${taken.length} tasi topshirilgan`, onclick: () => M.snd('open') },
      st.map((x) => h('i', { class: x.best != null ? tone(pct(x.best, x.total)) : x.done ? 'g' : x.run || x.wait ? 'run' : '' }, x.n))),
    h('p', { class: 'mh-n' }, h('b', null, `${taken.length}/${st.length}`), ' topshirildi', best ? [' · eng yaxshi natija ', h('b', null, `${best}/45`)] : null),
    nx ? h('a', { class: 'btn big block' + (nx.shut ? ' ghost' : ''), href: `#/s/o/${nx.map.id}/0`, onclick: () => M.snd('open') }, icon(nx.shut ? 'lock' : 'play', 's'), goLabel(nx)) : null);
};
/* topic drills on the home page: one line per topic instead of a big card */
M.drillHome = (d, p) => {
  const dr = drills(d), codes = Object.keys(dr).sort(); if (!codes.length) return null;
  const t = {}; for (const a of (p && p.attempts) || []) if (a.kind === 'exercise') { const x = (t[a.material] = t[a.material] || [0, 0]); x[0] += a.score; x[1] += a.total; }
  return h('section', { class: 'card drl' }, h('div', { class: 'dsk-h' }, h('h2', null, 'Mavzu mashqlari'), h('span', { class: 'small muted' }, 'javob darhol tekshiriladi')),
    codes.map((c) => { const m = dr[c], r = t[m.steps[0].m], done = m.done.length;
      return h('a', { class: 'drl-r', href: '#/s/map/' + m.id, onclick: () => M.snd('open') }, h('i', null, c), h('span', null, h('b', null, M.TOPIC[c] || m.title), h('small', null, `${done}/${m.steps.length} to‘plam`)),
        r ? h('em', { class: tone(pct(...r)) }, pct(...r) + '%') : null, icon('next', 's')); }));
};

/* ------------------------------------------------------------ hub */
const bubble = (x) => { const pc = x.best == null ? 0 : pct(x.best, x.total);
  return h('a', { class: 'mb' + (x.best != null ? ' ' + tone(pc) : x.done ? ' g' : '') + (x.run || x.wait ? ' run' : ''), href: `#/s/o/${x.map.id}/0`, onclick: () => M.snd('open'),
    'aria-label': `${x.map.title}: ${x.wait ? 'yuborilmagan' : x.run ? 'boshlangan' : x.best != null ? `eng yaxshi natija ${x.best}/${x.total}` : x.done ? 'topshirilgan' : 'hali ishlanmagan'}` },
    h('span', { style: `--p:${x.best != null ? pc : x.done ? 100 : 0}` }, h('b', null, x.n)), h('small', null, x.wait ? 'yuboring' : x.run ? 'davom' : x.best != null ? x.best : '')); };
async function viewMocks() {
  const main = M.page({ title: 'Mock imtihonlar', sub: '45 topshiriq · 90 daqiqa', back: '#/s', tabs: 'student' });
  M.loading(main);
  const [d, p] = await Promise.all([M.loadHome(), rpc('s_profile', { p_token: M.sTok() }).catch((e) => { if (e.code === 'auth') throw e; return null; }), M.mockFeed()]);
  const st = M.mockStats(d, p), nx = nextMock(st), res = st.filter((x) => x.best != null);
  if (!st.length) { fill(main, h('div', { class: 'card empty' }, icon('clock'), h('h3', null, 'Hali mock imtihon yo‘q'), h('p', null, 'Ustoz mock imtihonni berganda shu yerda paydo bo‘ladi.'))); return; }
  const recent = res.slice().sort((a, b) => a.at - b.at).slice(-10), avg = res.length ? Math.round(res.slice().sort((a, b) => b.at - a.at).slice(0, 5).reduce((s, x) => s + x.last / x.total, 0) / Math.min(5, res.length) * 45) : null;
  const tries = st.filter((x) => x.first != null).sort((a, b) => b.fa - a.fa).slice(0, 3).map((x) => x.first), lo = Math.min(...tries), hi = Math.max(...tries);
  fill(main,
    h('section', { class: 'card mhub' },
      h('div', { class: 'mhub-n' }, h('div', null, h('b', null, st.filter((x) => x.done).length, h('i', null, '/' + st.length)), h('span', null, 'topshirildi')),
        h('div', null, h('b', null, res.length ? Math.max(...res.map((x) => x.best)) : '—', res.length ? h('i', null, '/45') : null), h('span', null, 'eng yaxshi')),
        h('div', null, h('b', null, avg == null ? '—' : avg, avg == null ? null : h('i', null, '/45')), h('span', null, res.length > 1 ? `oxirgi ${Math.min(5, res.length)} ta o‘rtacha` : 'o‘rtacha'))),
      h('div', { class: 'mgrid', role: 'list' }, st.map((x) => h('div', { role: 'listitem' }, bubble(x)))),
      h('p', { class: 'mleg' }, [['g', '36–45 ball'], ['y', '23–35 ball'], ['r', '22 ballgacha']].map(([c, t]) => h('span', null, h('i', { class: c }), t))),
      tries.length === 3 ? h('p', { class: 'mrng', id: 'mockRange' }, 'Oxirgi uchta mockni birinchi urinishda: ', h('b', null, lo === hi ? `${lo} ta to‘g‘ri` : `${lo}–${hi} ta to‘g‘ri`), '. Imtihon balli savollarning qiyinligiga ham bog‘liq. ', h('a', { href: '#/qollanma' }, 'Ball qanday hisoblanadi?')) : null,
      nx ? h('a', { class: 'btn big block' + (nx.shut ? ' ghost' : ''), id: 'mockNext', href: `#/s/o/${nx.map.id}/0`, onclick: () => M.snd('open') }, icon(nx.shut ? 'lock' : 'play', 's'), goLabel(nx)) : h('p', { class: 'ok-msg', style: 'margin:0' }, 'Barcha mock imtihonlarni topshirdingiz. Natijani yaxshilash uchun istalganini qayta ishlang.')),
    recent.length > 1 ? h('section', { class: 'card' }, h('h2', { class: 'tpc-t' }, 'Oxirgi natijalar'), h('div', { class: 'cwrap' }, M.barChart(recent.map((x) => x.last), { max: 45, labels: recent.map((x) => '№' + x.n), color: 'var(--brand)', h: 110 }))) : null,
    M.topicCard(d, p));
  M.shutAsk();
}
M.on(/^s\/mocklar$/, viewMocks, 'student');
})();
