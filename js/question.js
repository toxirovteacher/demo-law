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
