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
