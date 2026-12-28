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
  /* a full phone: the kept reviews of old mocks ('korib:') give way to everything else, an exam above all */
  set(k, v) { const m = own(k); if (m) { m.set(k, String(v)); return; } const put = () => { try { localStorage.setItem(P + k, v); return true; } catch (e) { return false; } }; if (!put() && !k.startsWith('korib:')) { LS.keys('korib:').forEach((x) => LS.del(x)); put(); } },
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
  const m = M.modal({ title, body: h('p', { style: 'margin:4px 0 8px;font-size:16px' }, text),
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
/* An answer that arrives after somebody has gone into the sample class, or out of it, belongs to a page that is no longer
   there: it never comes back (the page that waits is gone). `keep`: the queue, which has to know what became of a sheet. */
M.rpc = async (fn, args = {}, keep = false) => {
  const side = M.demo, crossed = () => M.demo !== side, never = () => new Promise(() => {});
  if (args && args.p_token === M.DEMO) return M.demoCall(fn, args);   // the sample class never reaches the server
  let r;
  try {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), 25000) : 0;   // a hung request counts as no connection
    try {
      r = await fetch(`${CFG.api}/rest/v1/rpc/${fn}`, { method: 'POST', signal: ac ? ac.signal : undefined,
        headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    } finally { clearTimeout(timer); }
  } catch (e) { const er = new Error('net'); er.code = 'net'; er.net = true; if (crossed() && !keep) return never(); throw er; }
  const t = await r.text(); if (crossed() && !keep) return never();
  let j = null; if (t) { try { j = JSON.parse(t); } catch (e) { j = null; } }
  if (!r.ok) {
    const m = (j && j.message) || ('HTTP ' + r.status); const er = new Error(m); er.code = m; er.status = r.status; er.pg = (j && j.code) || '';
    if (m === 'auth' && !crossed()) M.onAuthLost(fn);
    if (m === 'blocked' && location.hash.startsWith('#/t')) { M.S.tme = null; setTimeout(() => M.closedPage(), 0); }   // the class was closed while the page was open
    throw er;
  }
  return j;
};
M.S = { info: null, me: null, home: null, tme: null };
M.tTok = () => LS.get('t'); M.sTok = () => LS.get('s');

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
M.forget = () => { const S = M.S; S.home = null; S.addKeep = null; S.students = S.tests = null; S.results = {}; S.mat = {}; for (const k of ['tgrp', 'tsort', 'rgrp', 'grp', 'test']) LS.del(k); };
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
M.xpFly = (n) => { const el = h('div', { class: 'xpfly' }, `+${n} XP`); document.body.append(el); setTimeout(() => el.remove(), 1500); };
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
  const T = [['t', 'grid', 'Umumiy'], ['t/oquvchilar', 'users', 'O‘quvchilar'], ['t/topshiriqlar', 'layers', 'Topshiriqlar'], ['t/reyting', 'trophy', 'Reyting'],
    ['t/faollik', 'activity', 'Faollik'], ['t/mehmonlar', 'guest', 'Mehmonlar'], ['t/qogoz', 'scan', 'Qog‘oz test'], ['t/sozlamalar', 'gear', 'Sozlamalar']].filter(([p]) => p !== 't/mehmonlar' || !M.invited());
  const on = (p) => (p === 't' ? cur === 't' || cur.startsWith('t/k/') : cur === p || cur.startsWith(p + '/') || (p === 't/oquvchilar' && cur.startsWith('t/oquvchi/')) || (p === 't/topshiriqlar' && cur.startsWith('t/material/')) || (p === 't/sozlamalar' && /^t\/(ustozlar|obuna|savdo)/.test(cur)) || (p === 't/qogoz' && /^t\/(skaner|natijalar|testlar)/.test(cur)));
  const nav = h('nav', { class: 'tnav', 'aria-label': 'Kabinet bo‘limlari' }, T.map(([p, ic, l]) => h('a', { href: '#/' + p, class: on(p) ? 'on' : '' }, icon(ic), l)));
  setTimeout(() => { const a = nav.querySelector('.on'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  return nav;
};
M.loading = (main) => fill(main, calm || h('div', { class: 'card center', style: 'padding:40px' }, h('span', { class: 'spin dark' })));
const retry = (same) => { if (M.S.info && M.S.info.none) M.S.info = null; return M.route(same); };      // asked once more too: what the platform says about itself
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
M.route = async (same, quiet) => {
  const my = ++seq;
  if (M.stopAll) M.stopAll();
  M.closeModals();
  let path = here();
  if (M.demoSwitch) M.demoSwitch(/^namuna(\/|$)/.test(path)); if (M.demo) { path = path.replace(/^namuna/, 't'); if (!M.demoHas(path)) { location.replace('#/namuna'); return; } }
  const r = ROUTES.find((x) => x.re.test(path)) || ROUTES.find((x) => x.re.test(''));   // an unknown address opens the landing page
  const args = path.match(r.re) || [];
  if (!M.S.info) { try { M.S.info = await M.rpc('app_info'); } catch (e) { M.S.info = { brand: 'DEMO-LAW', ready: true, counts: {}, materials: [], none: true }; } }
  if (my !== seq) return;   // somebody has gone on to another page meanwhile: this one no longer decides anything
  if (M.S.me && M.sTok() && M.S.me.id !== M.meId()) { M.forget(); M.S.me = null; }      // somebody else signed in in another tab: this one goes on as them
  if (r.guard === 'teacher') {
    if (!M.tTok()) { location.hash = '#/ustoz'; return; }
    if (!M.S.tme) {
      let who = null, err = null; try { who = await M.rpc('whoami', { p_token: M.tTok() }); } catch (e) { err = e; }
      if (my !== seq) return; if (err && M.later(err) && err.code !== 'auth') return M.offline(); M.S.tme = who;
      if (!M.S.tme || M.S.tme.role !== 'teacher') { LS.del('t'); M.S.tme = null; location.hash = '#/ustoz'; return; }
    }
    if (M.S.tme.blocked) return M.closedPage();
    if (M.invited()) LS.put('tw', { code: M.S.tme.code, name: M.S.tme.name });
  }
  if (r.guard === 'student') {
    if (!M.sTok()) { location.hash = '#/kirish'; return; }
    if (!M.S.me) {
      let who = null, err = null; try { who = await M.rpc('whoami', { p_token: M.sTok() }); } catch (e) { err = e; }
      if (my !== seq) return; if (err && M.later(err) && err.code !== 'auth') { who = LS.json('me', null); if (!who) return M.offline(); } M.S.me = who;
      if (!M.S.me || M.S.me.role !== 'student') { LS.del('s'); M.S.me = null; location.hash = '#/kirish'; return; }
      LS.put('me', M.S.me);
      M.Q.flush();
    }
    if (shelf !== M.S.me.id) { shelf = M.S.me.id; LS.keys('korib:').forEach((k) => { if (!k.startsWith(`korib:${shelf}:`)) LS.del(k); }); }      // another student: the last one's reviews go
    if (path === 's') setTimeout(() => { if (my === seq) M.Q.claim(); }, 500);
  }
  if (my !== seq) return;
  if (!same || path !== lastPath) window.scrollTo(0, 0);
  const old = quiet && path === lastPath && document.getElementById('main'), stays = !!old && !!old.firstChild && !old.querySelector('.spin.dark'); lastPath = path;
  try { calm = stays ? [...old.childNodes] : null; let p; try { p = r.fn(...args.slice(1)); } finally { calm = null; } await p; }
  catch (e) {
    if (e.code === 'auth' || e.code === 'blocked') return; if (stays && broke(e)) { if (my === seq && quiet === 'say') M.toast(M.msgOf(e), 'bad'); return; } console.error(e); if (my !== seq) return;
    const main = document.getElementById('main');
    if (e.net || (broke(e) && !(main && main.querySelector('.spin.dark')))) return M.offline();
    M.toast(M.msgOf(e), 'bad');
    /* never leave a page spinning: offer a retry where the loader was */
    if (main && main.querySelector('.spin.dark')) fill(main, h('div', { class: 'card center', style: 'padding:30px 18px' }, h('h2', null, 'Sahifa ochilmadi'),
      h('p', { class: 'muted' }, M.msgOf(e)), h('button', { class: 'btn', onclick: () => retry(true) }, icon('refresh'), 'Qayta urinish')));
  }
};
M.onAuthLost = (fn) => {
  const teacher = String(fn || '').startsWith('t_') || location.hash.startsWith('#/t');
  if (teacher) { LS.del('t'); M.S.tme = null; } else { LS.del('s'); LS.del('me'); M.S.me = null; }
  M.forget();
  M.toast(M.MSG.auth, 'bad'); location.hash = teacher ? '#/ustoz' : '#/kirish';
};
window.addEventListener('hashchange', () => M.route());
M.start = () => { M.route(); setTimeout(() => M.Q.flush(), 1500); };
})();
