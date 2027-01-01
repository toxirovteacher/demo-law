if (window.M && M.build === 'bbd74d8972') {
/* DEMO-LAW · QR code generator (byte mode, versions 1–40, error correction L/M/Q/H, best mask).
   Written for the printed login cards; follows ISO/IEC 18004. M.qr(text) → { size, dark(x, y) }, M.qrPath(qr, x, y, cell) → SVG path data. */
(function () {
'use strict';
const ECL = { L: [0, 1], M: [1, 0], Q: [2, 3], H: [3, 2] };   // [table row, format bits]
const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]];
const BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]];

const rawModules = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
const dataCodewords = (v, e) => Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[e][v] * BLOCKS[e][v];
const gfMul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
function rsDivisor(deg) {
  const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1;
  for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = gfMul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = gfMul(root, 2); }
  return r;
}
function rsRemainder(data, div) {
  const r = div.map(() => 0);
  for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gfMul(c, f); }); }
  return r;
}

function encode(text, level = 'M', minVer = 1) {
  const bytes = [...new TextEncoder().encode(String(text))];
  let e = ECL[level][0], ver = 0;
  for (let v = minVer; v <= 40; v++) { const cap = dataCodewords(v, e) * 8; if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap) { ver = v; break; } }
  if (!ver) throw new Error('QR: matn juda uzun');
  for (const up of ['M', 'Q', 'H']) { const k = ECL[up][0]; if (k > e && 4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= dataCodewords(ver, k) * 8) e = k; }   // stronger error correction when it fits
  const fmtBits = Object.values(ECL).find((x) => x[0] === e)[1];
  // bit stream
  const bits = []; const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
  const cap = dataCodewords(ver, e) * 8;
  put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  // blocks + error correction, interleaved
  const nb = BLOCKS[e][ver], el = ECC_PER_BLOCK[e][ver], raw = Math.floor(rawModules(ver) / 8);
  const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDivisor(el);
  const blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += dat.length;
    const ecc = rsRemainder(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(ecc));
  }
  const cw = [];
  for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });
  // matrix
  const size = ver * 4 + 17;
  const mod = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, d) => { mod[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const align = []; if (ver > 1) { const n = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2; align.push(6); for (let p = size - 7; align.length < n; p -= step) align.splice(1, 0, p); }
  align.forEach((ay, i) => align.forEach((ax, j) => { if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = (mask) => {
    const d = (fmtBits << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (ver << 12) | r;
    for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
  // data, zig-zag from the bottom right
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!fn[y][x] && i < cw.length * 8) { mod[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
    (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
  const applyMask = (k) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[k](x, y)) mod[y][x] = !mod[y][x]; };
  const penalty = () => {
    let p = 0, dark = 0;
    const line = (get) => { for (let a = 0; a < size; a++) { let run = 1; for (let b = 1; b <= size; b++) { if (b < size && get(a, b) === get(a, b - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; } }
      for (let b = 0; b + 10 < size; b++) { let s = ''; for (let c = 0; c < 11; c++) s += get(a, b + c) ? '1' : '0'; if (s === '10111010000' || s === '00001011101') p += 40; } } };
    line((a, b) => mod[a][b]); line((a, b) => mod[b][a]);
    for (let y = 0; y + 1 < size; y++) for (let x = 0; x + 1 < size; x++) { const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3; }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (mod[y][x]) dark++;
    return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
  };
  let best = 0, bestP = Infinity;
  for (let k = 0; k < 8; k++) { applyMask(k); format(k); const p = penalty(); if (p < bestP) { bestP = p; best = k; } applyMask(k); }
  applyMask(best); format(best);
  return { size, version: ver, level: Object.keys(ECL).find((k) => ECL[k][0] === e), mask: best, dark: (x, y) => mod[y][x] };
}

/* SVG path for the dark modules, merging runs in each row */
function path(q, ox = 0, oy = 0, cell = 1) {
  let d = '';
  for (let y = 0; y < q.size; y++) {
    for (let x = 0; x < q.size; x++) {
      if (!q.dark(x, y)) continue;
      let w = 1; while (x + w < q.size && q.dark(x + w, y)) w++;
      d += `M${+(ox + x * cell).toFixed(3)} ${+(oy + y * cell).toFixed(3)}h${+(w * cell).toFixed(3)}v${+cell.toFixed(3)}h${-(w * cell).toFixed(3)}z`;
      x += w - 1;
    }
  }
  return d;
}

const M = window.M || (window.M = {});
M.qr = encode;
M.qrPath = path;
})();
/* DEMO-LAW · printed login cards: A4 portrait, 4 portrait cards per sheet (88 × 128 mm, 3 mm bleed, crop marks),
   each with the student's name, ID, a QR code that opens sign-in with the ID filled in, and three how-to steps.
   Everything is drawn as SVG, so it prints the same with or without the browser's "background graphics" option. */
(function () {
'use strict';
const { h, icon } = M;
const C = { W: 88, H: 128, B: 3, G: 6, PW: 210, PH: 297, P: 6 };
C.X0 = (C.PW - (2 * C.W + C.G)) / 2; C.Y0 = (C.PH - (2 * C.H + C.G)) / 2;
const STEPS = ['Telefon kamerasini QR kodga tuting yoki pastdagi saytni oching.',
  'ID raqamingiz bilan kiring va o‘zingiz uchun 4–8 xonali parol yarating.',
  'Ustoz bergan topshiriqlarni bajaring va natijangizni ko‘ring.'];
const STEP_CODE = 'ID va kodni yozing, so‘ng o‘z parolingizni yarating.';
const NOTE = 'Parolingizni hech kimga aytmang. Unutsangiz, ustozga ayting.';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n2 = (v) => +v.toFixed(2);
/* Chrome lays SVG text out at its literal size, so millimetre text (2–7 units) gets pixel-rounded glyph widths.
   Text is therefore set at 10× size and scaled back down: spacing stays smooth and matches the canvas measurements. */
const TXT = (x, y, mm, attrs, body) => `<text transform="translate(${n2(x)} ${n2(y)}) scale(.1)" font-size="${n2(mm * 10)}" ${attrs}>${body}</text>`;
const GO = (w, fill, extra = '') => `font-family="Golos, system-ui, sans-serif" font-weight="${w}" fill="${fill}"${extra ? ' ' + extra : ''}`;
let cv = null;
const textW = (t, font) => { cv = cv || document.createElement('canvas').getContext('2d'); cv.font = font; return cv.measureText(t).width / 10; };   // fonts set at 10 px per mm
const golos = (w) => (mm) => `${w} ${mm * 10}px Golos, system-ui, sans-serif`;
const serif = (w) => (mm) => `${w} ${mm * 10}px Literata, Georgia, serif`;
function wrap(text, font, maxW) {
  const lines = []; let cur = '';
  for (const w of String(text).trim().split(/\s+/).filter(Boolean)) { const t = cur ? cur + ' ' + w : w; if (!cur || textW(t, font) <= maxW) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur); return lines;
}
function fit(text, fontOf, maxMm, minMm, maxW, maxLines) {
  for (let s = maxMm; s > minMm + 1e-6; s = Math.round((s - 0.1) * 100) / 100) {
    const f = fontOf(s), lines = wrap(text, f, maxW);
    if (lines.length <= maxLines && lines.every((l) => textW(l, f) <= maxW)) return { size: s, lines };
  }
  const f = fontOf(minMm); let lines = wrap(text, f, maxW);
  if (lines.length > maxLines) lines = lines.slice(0, maxLines - 1).concat(lines.slice(maxLines - 1).join(' '));
  lines = lines.map((l) => { if (textW(l, f) <= maxW) return l; while (l.length > 1 && textW(l + '…', f) > maxW) l = l.slice(0, -1); return l.trimEnd() + '…'; });
  return { size: minMm, lines };
}

/* guilloche: interlaced sine rings and waves, as on banknotes and diplomas */
const trace = (f, n) => { let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); d += (i ? 'L' : 'M') + n2(x) + ' ' + n2(y); } return d; };
const ring = (cx, cy, r, amp, lobes, strands) => { let d = ''; for (let j = 0; j < strands; j++) { const ph = (j / strands) * (Math.PI * 2 / lobes);
  d += trace((t) => { const a = t * Math.PI * 2, rr = r + amp * Math.sin(lobes * (a + ph)); return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; }, 300); } return d; };
const waves = (x0, x1, y, amp, len, strands) => { let d = ''; for (let j = 0; j < strands; j++) { const ph = (j / strands) * Math.PI;
  d += trace((t) => { const x = x0 + (x1 - x0) * t; return [x, y + amp * Math.sin((x / len) * Math.PI * 2 + ph)]; }, 140); } return d; };
let ART = null;
const art = () => ART || (ART = { rose: ring(71, 25, 21, 3.1, 16, 8) + ring(71, 25, 12.6, 2.1, 11, 6), band: waves(-3, C.W + 3, 78, 1.5, 21, 5) });

function defs(u) {
  const a = art();
  return `<defs>
<linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E096"/><stop offset=".42" stop-color="#D6A642"/><stop offset=".7" stop-color="#B3821F"/><stop offset="1" stop-color="#EFCF72"/></linearGradient>
<radialGradient id="d${u}" cx=".86" cy=".1" r="1.08"><stop offset="0" stop-color="#22735A"/><stop offset=".52" stop-color="#133B2D"/><stop offset="1" stop-color="#0A1F18"/></radialGradient>
<clipPath id="c${u}"><rect x="${-C.B}" y="${-C.B}" width="${C.W + 2 * C.B}" height="${C.H + 2 * C.B}"/></clipPath>
<clipPath id="k${u}"><rect x="${-C.B}" y="${-C.B}" width="${C.W + 2 * C.B}" height="${78 + C.B}"/></clipPath>
<path id="r${u}" d="${a.rose}"/><path id="w${u}" d="${a.band}"/>
</defs>`;
}

/* one card, drawn in its own trim coordinates (0..88 × 0..128 mm; the bleed reaches 3 mm further) */
function card(s, o, u) {
  const { W, H, B, P } = C;
  const nm = fit(s.name, serif(600), 7.4, 4.4, W - 2 * P, 2);
  const b1 = 24.3 + nm.size * 0.82, lh = nm.size * 1.12;
  const metaText = [s.group, o.teacher ? 'Ustoz: ' + o.teacher : null].filter(Boolean).join(' · ');
  const meta = metaText ? fit(metaText, golos(500), 2.5, 2.5, W - 2 * P, 1) : null;
  const metaY = b1 + (nm.lines.length - 1) * lh + 5.2;
  const q = M.qr(o.base + (s.code ? `#/k/${s.id}/${s.code}` : '#/kirish/' + s.id), 'M'), cd = s.code;   // a new student's card signs in with the start code, once
  const T = 29, qx = W - P - T, qy = 46.5, quiet = 3, cell = T / (q.size + 2 * quiet);
  const colW = qx - P - 3; let idMm = cd ? 8.6 : 10.4; while (idMm > 6 && textW(s.id, golos(800)(idMm)) + 4 * 0.9 > colW) idMm -= 0.2;
  // steps
  let y = 92.4; const tx = 12.8, tw = W - P - tx, sf = golos(500)(2.45);
  const steps = STEPS.map((t, i) => {
    const lines = wrap(cd && i === 1 ? STEP_CODE : t, sf, tw).slice(0, 2); const top = y;
    const out = `<circle cx="8.3" cy="${n2(top - 0.85)}" r="2.15" fill="url(#g${u})"/>${TXT(8.3, top, 2.3, GO(800, '#10261E', 'text-anchor="middle"'), i + 1)}`
      + lines.map((l, k) => TXT(tx, top + k * 3.25, 2.45, GO(500, '#14251E'), esc(l))).join('');
    y += lines.length * 3.25 + 1.6; return out;
  }).join('');
  const noteY = Math.max(y + 1.6, 115.6);
  const scales = M.SCALES('#E9C566', 4.4);
  return `<g clip-path="url(#c${u})">
<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="#EEF4F1"/>
<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${78 + B}" fill="url(#d${u})"/>
<g clip-path="url(#k${u})" fill="none" stroke="#E7B33A" stroke-width=".13" opacity=".3"><use href="#r${u}"/></g>
<circle cx="71" cy="25" r="5.2" fill="none" stroke="#E7B33A" stroke-width=".13" opacity=".35"/>
<use href="#w${u}" fill="none" stroke="url(#g${u})" stroke-width=".2"/>
<svg x="${P}" y="5.6" width="10.2" height="10.2" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#E9C566" stroke-width="5"/><circle cx="50" cy="50" r="37.5" fill="none" stroke="#E9C566" stroke-width="1.8"/>${scales}</svg>
${TXT(P + 12.6, 10.5, 3.9, GO(800, '#FFFFFF', 'letter-spacing="1.8"'), esc(o.brand))}
${TXT(P + 12.6, 14.5, 2.45, GO(500, '#9FD3BE'), 'Huquqshunoslik')}
${TXT(P, 22.4, 2.45, GO(600, '#E9C566', 'letter-spacing=".8"'), 'Shaxsiy kirish kartasi')}
${nm.lines.map((l, k) => TXT(P, b1 + k * lh, nm.size, 'font-family="Literata, Georgia, serif" font-weight="600" fill="#FFFFFF"', esc(l))).join('')}
${meta ? TXT(P, metaY, 2.5, GO(500, '#A9CFC0'), esc(meta.lines[0])) : ''}
${TXT(P, cd ? 49 : 53.6, 2.45, GO(600, '#E9C566'), 'ID raqamingiz')}
${TXT(P - 0.3, cd ? 58.6 : 66, idMm, GO(800, '#EBC768', 'letter-spacing="9"'), esc(s.id))}
${cd ? TXT(P, 64.4, 2.3, GO(600, '#E9C566'), 'Birinchi kirish kodi (faqat bir marta)') + TXT(P - 0.1, 71.6, 6, GO(800, '#FFFFFF', 'letter-spacing="5"'), esc(M.fmtCode(cd))) : TXT(P, 72.2, 2.3, GO(500, '#A9CFC0'), 'Kirishda shu raqamni yozasiz')}
<rect x="${qx}" y="${qy}" width="${T}" height="${T}" rx="2.2" fill="#FFFFFF"/>
<rect x="${n2(qx - 0.9)}" y="${n2(qy - 0.9)}" width="${T + 1.8}" height="${T + 1.8}" rx="2.8" fill="none" stroke="url(#g${u})" stroke-width=".35"/>
<path fill="#0F2A21" d="${M.qrPath(q, qx + quiet * cell, qy + quiet * cell, cell)}"/>
${TXT(P, 86.2, 2.8, GO(700, '#0F2A21'), 'Qanday boshlash')}
${steps}
<g transform="translate(${P + 0.2} ${n2(noteY - 2.15)})" fill="none" stroke="#5A6B63" stroke-width=".32" stroke-linecap="round"><rect x=".2" y="1" width="2.4" height="1.9" rx=".35"/><path d="M.75 1V.55a.65.65 0 0 1 1.3 0V1"/></g>
${TXT(P + 4, noteY, 2.2, GO(500, '#4E5F57'), esc(NOTE))}
<rect x="${-B}" y="121" width="${W + 2 * B}" height="${7 + B}" fill="#0F2A21"/>
<rect x="${-B}" y="121" width="${W + 2 * B}" height=".35" fill="url(#g${u})"/>
${TXT(W / 2, 125.75, 2.5, GO(600, '#FFFFFF', 'text-anchor="middle" letter-spacing=".5"'), esc(o.short))}
</g>`;
}

function marks(n) {
  const out = [], gap = C.B + 1.2, len = 4.5;
  for (let i = 0; i < n; i++) {
    const col = i % 2, row = i >> 1, x = C.X0 + col * (C.W + C.G), y = C.Y0 + row * (C.H + C.G);
    for (const xx of [x, x + C.W]) out.push(row === 0 ? [xx, y - gap - len, xx, y - gap] : [xx, y + C.H + gap, xx, y + C.H + gap + len]);
    for (const yy of [y, y + C.H]) out.push(col === 0 ? [x - gap - len, yy, x - gap, yy] : [x + C.W + gap, yy, x + C.W + gap + len, yy]);
  }
  return out.map(([a, b, c, d]) => `<line x1="${n2(a)}" y1="${n2(b)}" x2="${n2(c)}" y2="${n2(d)}"/>`).join('');
}
function sheetSVG(list, o, u, print) {
  const size = print ? 'width="210mm" height="297mm"' : 'width="100%"';
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${C.PW} ${C.PH}" role="img" aria-label="Kirish kartalari varag‘i">${defs(u)}<rect width="${C.PW}" height="${C.PH}" fill="#FFFFFF"/>
${list.map((s, i) => `<g transform="translate(${n2(C.X0 + (i % 2) * (C.W + C.G))} ${n2(C.Y0 + (i >> 1) * (C.H + C.G))})">${card(s, o, u)}</g>`).join('')}
<g stroke="#1A1A1A" stroke-width=".2">${marks(list.length)}</g></svg>`;
}
const cardSVG = (s, o, u) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 ${C.W} ${C.H}" role="img" aria-label="Kirish kartasi: ${esc(s.name)}">${defs(u)}${card(s, o, u)}</svg>`;

function options() {
  const base = location.origin + location.pathname.replace(/index\.html$/, '');
  return { base, short: base.replace(/^https?:\/\//, '').replace(/\/$/, ''), brand: (M.S.info && M.S.info.brand) || 'DEMO-LAW',
    teacher: (M.S.tme && M.S.tme.name) || (M.S.info && M.S.info.teacher) || '' };
}
const fontsReady = () => Promise.all(['600 20px Literata', '500 20px Golos', '600 20px Golos', '700 20px Golos', '800 20px Golos']
  .map((f) => (document.fonts && document.fonts.load ? document.fonts.load(f) : Promise.resolve()).catch(() => {})));

const unprint = () => { const s = document.getElementById('lcPage'); if (s) s.remove(); document.body.classList.remove('lc-print'); };
function print() {
  let st = document.getElementById('lcPage');
  if (!st) { st = document.createElement('style'); st.id = 'lcPage'; st.textContent = '@page { size: A4 portrait; margin: 0; }'; document.head.append(st); }
  document.body.classList.add('lc-print');
  const done = () => { window.removeEventListener('afterprint', done); unprint(); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 60);
}

/* list: [{ id, name, group }] → preview window, then print */
M.printCards = async (list) => {
  list = (list || []).filter((s) => s && s.id);
  if (!list.length) return M.toast('Ro‘yxat bo‘sh', 'bad');
  await fontsReady();
  const o = options(), sheets = [], tag = Date.now().toString(36);
  for (let i = 0; i < list.length; i += 4) sheets.push(list.slice(i, i + 4));
  document.getElementById('print').innerHTML = sheets.map((c, k) => `<div class="lsheet">${sheetSVG(c, o, `${tag}s${k}`, true)}</div>`).join('');
  const one = h('div', { class: 'lcone' }); one.innerHTML = cardSVG(list[0], o, tag + 'c');
  const page = h('div', { class: 'lcpage' }); page.innerHTML = sheetSVG(sheets[0], o, tag + 'p', false);
  const go = h('button', { class: 'btn grow', id: 'lcPrint', onclick: print }, icon('doc', 's'), 'Chop etish');
  const m = M.modal({ title: 'Kirish kartalari', cls: 'lcmodal', onClose: unprint, body: [
    h('p', { class: 'muted', style: 'margin-top:0' }, list.length > 1 ? `${list.length} ta karta · ${sheets.length} ta A4 varaq, har birida 4 tadan.` : '1 ta karta · A4 varaqning chap yuqori burchagiga chiqadi.'),
    h('div', { class: 'lcprev' }, h('figure', null, one, h('figcaption', null, list.length > 1 ? `Namuna: ${list[0].name}` : list[0].name)),
      h('figure', null, page, h('figcaption', null, sheets.length > 1 ? `1-varaq (${sheets.length} tadan)` : 'A4 varaq'))),
    h('ul', { class: 'lctips' }, h('li', null, 'Qog‘oz: A4, yaltiroq (glossy) fotoqog‘oz.'), h('li', null, 'Chop etish oynasida masshtab 100% (Actual size) bo‘lsin.'),
      h('li', null, 'Kartalarni chetdagi ingichka chiziqlar bo‘ylab qirqing — ortiqcha qog‘ozda hech qanday yozuv yo‘q.'))],
    foot: [h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Yopish'), go] });
};
M.cardParts = { C, card, sheetSVG, cardSVG, options };
})();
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
async function viewClass() { if (!M.isOwner()) { location.replace('#/t'); return; } return viewOverview(true); }
async function viewOverview(old) {
  if (M.isOwner() && !old) { location.replace('#/owner'); return; }
  const main = M.page({ title: old ? 'Eski sinfim' : 'Ustoz kabineti', sub: (S.tme && S.tme.name) || '', tabs: 'teacher', cls: 'wide' });
  M.loading(main);
  if (M.invited()) {
    await M.planReady(); const o = await call('t_overview'), k = (n, s, href) => (n ? h('a', { class: 'k', href, style: 'text-decoration:none;color:var(--ink)' }, h('b', null, n), h('span', null, s)) : null);
    const ks = [k(o.students, 'o‘quvchi', '#/t/oquvchilar'), k(o.today, 'bugun kirdi', '#/t/faollik'), k(o.maps, 'berilgan topshiriq', '#/t/topshiriqlar'), k(o.attempts, 'natija (7 kun)', '#/t/faollik')].filter(Boolean);
    fill(main, M.telegramHint(), M.shutCard() || M.startCard(o), ks.length ? h('div', { class: 'kgrid4' }, ks) : null,
      o.groups.length ? h('div', { class: 'card' }, h('h3', null, 'Guruhlar'), h('div', { class: 'row' }, o.groups.map((g) => h('a', { class: 'chip', href: '#/t/reyting?g=' + encodeURIComponent(g.group) }, `${g.group || 'Guruhsiz'} · ${g.n}`)))) : null);
    return;
  }
  const hint = M.telegramHint(), bak = h('div'), late = backupLine(bak), [o, mats] = await Promise.all([call('t_overview'), call('t_materials')]);
  await M.beside(Promise.all([late, ...hint.map((x) => x && x.come)]));      // the two reminders are asked together with the page and wait for each other a moment, so that nothing jumps
  const drafts = mats.filter((m) => m.status === 'draft'), g = M.libGroups(mats);
  const k = (b, s, alert, href) => h(href ? 'a' : 'div', { class: 'k' + (alert ? ' alert' : ''), href, style: href ? 'text-decoration:none;color:var(--ink)' : null }, h('b', null, b), h('span', null, s));
  fill(main, hint,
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

/* the owner: the last checked copy of the database is missing or older than a week. Asked beside the page, which waits for it only a moment */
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
  const SORTS = [['name', 'Ism'], ['xp', 'km'], ['seen', 'Oxirgi kirish'], ['avg', 'O‘rtacha %'], ['pw', 'Parolsizlar']];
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
      h('div', { class: 'right row nw' }, h('div', null, h('b', null, s.xp + ' km'), h('small', { class: 'muted' }, `${s.place}-o‘rin`)),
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
      const more = k ? ` ${k} tasi qo‘shildi, qolgan ${rows.length} tasi ro‘yxatda turibdi.` : ''; if (e.code === 'plan_full') await M.planFresh(true); fill(err, M.planWhy(e, more, rows.length) || M.msgOf(e) + more);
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
  const m = M.modal({ title: 'Yangi o‘quvchilar', body: [h('p', { class: 'muted' }, code ? 'Har biriga kartasini yoki havolasini bering. Kod faqat birinchi kirishda kerak.' : 'Har biriga ID ni bering. Birinchi kirishda ular o‘z parolini yaratadi.'), M.overNote ? M.overNote() : null,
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
      h('div', { class: 'kpis', style: 'margin-top:14px' }, [[me.xp, 'km'], [me.streak.cur, 'seriya'], [me.streak.total, 'jami kun'], [d.maps.reduce((s, m) => s + m.done, 0), 'qadam']].map(([b, s]) => h('div', null, h('b', null, b), h('span', null, s)))),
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
      if (!(await M.confirm(`${me.name} o‘chirilsinmi? Uning barcha natijalari, qadamlari va bosib o‘tgan km lari ham o‘chadi.`, 'O‘chirish', true))) return;
      try { await call('t_student_delete', { p_id: me.id }); M.planFresh(true); M.toast('O‘chirildi', 'ok'); location.hash = '#/t/oquvchilar'; } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, icon('trash', 's'), 'O‘quvchini o‘chirish'));
}

/* ------------------------------------------------------------ ranking, activity, guests */
async function viewRanking() {
  const main = M.page({ title: 'Reyting', tabs: 'teacher' });
  M.loading(main);
  const ask = LS.get('rgrp'), known = S.students && groupsOf(S.students), mine = known ? (known.includes(ask) ? ask : known.find((x) => x) ?? known[0]) : ask; if (mine != null && !/\?g=/.test(location.hash)) M.ahead('t_ranking', { p_token: M.tTok(), p_group: mine });      // most likely this group: asked together with the list
  const students = await call('t_students'); S.students = students;
  const groups = groupsOf(students);
  const want = decodeURIComponent((location.hash.split('?g=')[1] || ''));
  let g = groups.includes(want) ? want : (LS.get('rgrp') != null && groups.includes(LS.get('rgrp')) ? LS.get('rgrp') : (groups.find((x) => x) ?? groups[0]));
  const box = h('div');
  const chips = h('div', { class: 'chips' });
  const draw = async () => {
    fill(chips, groups.map((x) => h('button', { class: 'chip' + (x === g ? ' on' : ''), onclick: () => { g = x; LS.set('rgrp', x); if (/\?g=/.test(location.hash)) history.replaceState(null, '', location.hash.replace(/\?.*$/, '')); draw(); } }, x || 'Guruhsiz')));
    if (g == null) { fill(box, h('div', { class: 'card empty' }, icon('trophy'), h('p', null, 'Hali o‘quvchi yo‘q.'))); return; }
    const rows = await call('t_ranking', { p_group: g });
    fill(box, rows.length ? M.race(rows, { n: 8 }) : null,
      h('div', { class: 'rlist' }, rows.map((x) => h('a', { class: 'rrow', href: '#/t/oquvchi/' + x.id, style: 'text-decoration:none;color:var(--ink)' }, h('span', { class: 'pl' }, x.rank), M.ava(x.avatar, x.xp, 's'), h('span', { class: 'nm' }, x.name), h('span', { class: 'xp' }, x.xp + ' km')))),
      rows.length ? h('p', { class: 'small muted center', style: 'margin-top:14px' }, M.KMRULE) : null);
    M.raceGo(box, rows.map(() => 0));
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
    h('div', { class: 'card' }, h('h2', null, 'Bosh sahifa'), h('label', { class: 'field' }, h('span', null, 'Markaz nomi'), brand), h('label', { class: 'field' }, h('span', null, M.isOwner() ? 'Ismingiz' : 'Ustoz ismi'), name),
      h('label', { class: 'field' }, h('span', null, 'Qisqacha (bog‘lanish bo‘limida)'), about), h('div', { class: 'field' }, h('span', null, 'Ustoz rasmi'), photoBox,
        h('div', { class: 'hint' }, 'Rasm faqat bosh sahifada ko‘rinadi. Yonida hech narsa chiqmaydi.'))),
    mine ? null : h('div', { class: 'card' }, h('h2', null, 'Aloqa'), h('label', { class: 'field' }, h('span', null, 'Telefon'), phone), h('label', { class: 'field' }, h('span', null, 'Telegram'), tg, h('div', { class: 'hint' }, '«Darsga yozilish» tugmasi shu manzilga olib boradi.')),
      h('label', { class: 'field' }, h('span', null, 'Manzil'), addr)),
    h('div', { class: 'card' }, h('h2', null, mine ? 'Reyting' : 'Mehmonlar va reyting'), mine ? null : h('label', { class: 'field' }, h('span', null, 'Mehmon kodi'), h('div', { class: 'row nw' }, code, h('button', { class: 'btn ghost sm', type: 'button', onclick: gen }, 'Yangi kod')),
        h('div', { class: 'hint' }, 'Bo‘sh qoldirilsa, mehmon sifatida kirish yopiladi. Kodni faqat siz yozasiz — u hech qayerda ko‘rinmaydi.')),
      h('label', { class: 'switch' }, rank, h('span', null, 'Qog‘oz test natijasida o‘quvchiga o‘rnini ko‘rsatish'))),
    e1, h('button', { class: 'btn block big', id: 'setSave', onclick: async (ev) => {
      const b = ev.currentTarget; e1.textContent = '';
      if (!mine && st.tg && !tg.value.trim() && M.sale && M.sale() && !(await M.confirm('Savdo ochiq. Telegramingizsiz ustozlar sizga yoza olmaydi.', 'Baribir olib tashlash', true, 'Telegram olib tashlanadi'))) return;
      M.busy(b, true, '');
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
    M.isOwner() ? h('p', { class: 'center' }, h('a', { id: 'oldClass', href: '#/t/sinfim', class: 'small' }, 'Eski sinfim va o‘quvchilari')) : null,
    h('button', { class: 'btn danger soft block', onclick: M.logoutTeacher }, icon('out', 's'), M.isOwner() ? 'Chiqish' : 'Kabinetdan chiqish'));
}

M.on(/^t$/, () => viewOverview(), 'teacher'); M.on(/^t\/sinfim$/, viewClass, 'teacher');
M.on(/^t\/oquvchilar$/, viewStudents, 'teacher');
M.on(/^t\/oquvchi\/([1-9]\d{4})$/, viewStudent, 'teacher');
M.on(/^t\/reyting$/, viewRanking, 'teacher');
M.on(/^t\/faollik$/, viewActivity, 'teacher');
M.on(/^t\/mehmonlar$/, viewGuests, 'teacher');
M.on(/^t\/sozlamalar$/, viewSettings, 'teacher');
M.call = call; M.viewOverview = viewOverview;
})();
/* DEMO-LAW · classes of other teachers (database addition 007): the door behind a personal link, the owner's page «Ustozlar», a closed class.
   The code of a link stands after the # of the address, so no server and no link preview ever gets it. */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const call = (fn, a) => M.call(fn, a);
const brand = () => (S.info && S.info.brand) || 'DEMO-LAW';
M.kabinetLink = (code) => M.siteBase() + 'kabinet#' + code;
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
  if (r.owner && M.many()) LS.set('own', '1'); else LS.del('own');
  M.Q.flush(); M.snd('done'); const to = r.owner && M.many() ? '#/owner' : viaLink && r.code ? '#/t/k/' + r.code : '#/t'; if (location.hash === to) M.route(true); else location.hash = to;
};

/* in through the own link: the owner may have cut the phone number off meanwhile, so what this device knew about it counts no more ('x': teachers with a phone number do come here) */
const noTel = (r) => { if (LS.get('bytel') === String(r.no)) LS.set('bytel', 'x'); };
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
      if (r.ok) { if (!r.owner) { LS.set('keep', r.no); if (r.name !== d.name) LS.set('nobot', r.no); noTel(r); }      // another name: the server takes the phone number and Telegram off the class (teachers_successor); the same name: not known here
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
    try { const r = await rpc('teacher_signin', { p_password: pw.inp.value, p_code: code }); if (r.ok) { noTel(r); return M.teacherIn(r, true); }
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
M.haveLink = (open) => {
  if (!M.many()) return null;
  const box = h('div', { class: 'center', style: 'margin-top:14px' }), inp = h('input', { class: 'inp', id: 'linkIn', placeholder: 'Havolani shu yerga qo‘ying', 'aria-label': 'Kabinet havolasi', autocapitalize: 'none' }), err = h('div', { class: 'err' });
  fill(box, h('button', { class: 'link', type: 'button', id: 'haveLink', onclick: () => { fill(box, h('form', { class: 'card', style: 'text-align:left', onsubmit: (e) => { e.preventDefault(); const x = /([2-9A-HJKMNP-Z]{8})\s*$/i.exec(inp.value.trim()); if (x) location.hash = '#/ustoz/' + x[1].toUpperCase(); else err.textContent = 'Havola to‘liq emas.'; } },
    h('label', { class: 'field' }, h('span', null, 'Kabinet havolasi'), inp), err, h('button', { class: 'btn block', type: 'submit', id: 'linkGo' }, 'Davom etish'))); inp.focus(); } }, 'Kabinet havolam bor'));
  if (open) box.querySelector('#haveLink').click();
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
  const nm = h('input', { class: 'inp', id: 'tchName', maxlength: '60', placeholder: 'Karimova Nodira' }), sale = M.sale(), tr = S.info && S.info.trials ? h('input', { type: 'checkbox', id: 'tchTrial', checked: !!sale }) : null, err = h('div', { class: 'err' }), go = h('button', { class: 'btn grow', id: 'tchMake' }, 'Havola yaratish');
  const m = M.modal({ title: 'Ustoz qo‘shish', body: [h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm, h('div', { class: 'hint' }, 'Kirish kartalari va sertifikatlarda shu ism yoziladi.')), tr ? h('label', { class: 'switch' }, tr, h('span', null, h('b', null, '14 kunlik sinov bilan'), h('br'), h('span', { class: 'small muted' }, 'Faqat «Sinovda» belgilangan testlar ochiq bo‘ladi, keyin obuna kerak. Belgi bo‘lmasa: bepul, muddatsiz.'))) : null, err], foot: [h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Bekor qilish'), go] });
  go.onclick = async () => { err.textContent = ''; if (nm.value.trim().length < 2) { err.textContent = 'Ism-familiya kamida 2 belgi bo‘lsin.'; return; }
    M.busy(go, true, ''); try { const r = await call('o_teacher_add', Object.assign({ p_name: nm.value }, tr ? { p_trial: tr.checked } : {})); m.close(); made(r, 'Havola tayyor'); } catch (e) { err.textContent = M.msgOf(e); M.busy(go, false, 'Havola yaratish'); } };
  setTimeout(() => nm.focus(), 60);
}
async function viewOwner() {
  if (!S.info || S.info.none) try { S.info = await rpc('app_info'); } catch (e) { return M.offline(); }
  if (!M.many()) { location.hash = '#/t'; return; }
  return M.isOwner() && M.tTok() ? viewTeachers() : M.ownerDoor(M.tTok() && S.tme ? S.tme.name : '');
}
async function viewTeachers() {
  if (!onlyOwner()) return; const main = M.page({ title: 'Ustozlar', sub: 'Platforma egasi', tabs: 'teacher' }); M.loading(main);
  const hint = M.telegramHint(), [d, sl] = await Promise.all([call('o_teachers'), S.info.v >= 8 ? call('o_sales') : null]), list = d.list.filter((t) => !t.owner), plan = (t) => { const p = sl && sl.list.find((x) => x.id === t.id); return p && t.active && t.ready ? M.planChip(p) : null; };
  await M.beside(Promise.all(hint.map((x) => x && x.come))); if (!main.isConnected) return;
  const id = h('input', { class: 'inp num', id: 'delId', inputmode: 'numeric', maxlength: '5', placeholder: 'ID', 'aria-label': 'O‘quvchi ID raqami', style: 'width:120px' }), msg = h('p', { class: 'small', id: 'delMsg', role: 'status', style: 'margin:10px 0 0' });
  const late = !d.backup || Date.now() - new Date(d.backup) > 7 * 864e5, row = (t) => { const s = state(t); return h('a', { class: 'tch', href: '#/t/ustozlar/' + t.id }, h('span', { class: 'grow' }, h('b', null, t.name, s ? h('span', { class: 'badge ' + s[0], style: 'margin-left:8px' }, s[1]) : null), h('small', null, numbers(t))), plan(t), icon('next', 's')); };
  fill(main, hint, h('button', { class: 'btn block', id: 'tchAdd', style: 'margin-bottom:14px', onclick: addTeacher }, icon('plus', 's'), 'Ustoz qo‘shish'), list.length ? h('div', { class: 'card tchs' }, list.map(row)) : h('p', { class: 'muted center' }, 'Hozircha ustoz yo‘q.'), h('p', { class: 'small muted' }, 'Faqat sonlar ko‘rinadi. Ustozlar o‘quvchilarining ismi va natijalari sizga ko‘rinmaydi.'),
    h('p', { id: 'bak', class: 'bak' + (late ? ' late' : '') }, icon('down', 's'), h('span', null, (d.backup ? `Oxirgi zaxira nusxa: ${M.fmtDate(d.backup)}` : 'Zaxira nusxa hali olinmagan') + (late ? '. Kompyuterda zaxira.cmd ni ikki marta bosing.' : ''))),
    h('div', { class: 'card' }, h('h3', null, 'Ma’lumotni o‘chirish'), h('p', { class: 'small muted' }, 'O‘quvchi yoki ota-onasi so‘rasa: ID bo‘yicha barcha ma’lumoti o‘chiriladi.'), h('div', { class: 'row nw', style: 'gap:8px' }, id, h('button', { class: 'btn danger soft', id: 'delGo', onclick: async () => {
      const v = id.value.replace(/\D/g, ''); msg.textContent = ''; if (v.length !== 5) { msg.textContent = M.MSG.bad_id; return; }
      if (!(await M.confirm(`ID ${v}: ism, javoblar va barcha natijalar butunlay o‘chirilsinmi? Qaytarib bo‘lmaydi.`, 'O‘chirish', true))) return;
      try { const r = await call('o_student_delete', { p_id: v }); msg.textContent = `ID ${v}: ${r.found ? 'o‘chirildi' : 'topilmadi'}.`; if (r.found) { id.value = ''; S.students = null; S.results = {}; } } catch (e) { msg.textContent = M.msgOf(e); } } }, 'O‘chirish')), msg));
}
async function viewTeacher(id) {
  if (!onlyOwner()) return; const main = M.page({ title: 'Ustoz', back: '#/owner', tabs: 'teacher' }); M.loading(main);
  const [d, sl] = await Promise.all([call('o_teachers'), S.info && S.info.v >= 8 ? call('o_sales') : null]), [t, own] = [d, sl].map((l) => l && l.list.find((x) => x.id === +id)); if (!t || t.owner) { location.hash = '#/owner'; return; }
  const s = state(t), live = t.active && (t.ready || t.until), inOrder = (send, make, c) => (fresh ? [c, make, send] : [send, make, c]), cut = M.unlinkBtn(own, t), fresh = !!cut && !own.linked && own.cut && t.active /* cut and no new link yet: that comes first, not the old link */, say = (e) => M.toast(M.msgOf(e), 'bad'), set = async (on) => { try { await call('o_teacher_active', { p_id: t.id, p_active: on }); M.toast(on ? 'Kabinet ochildi' : 'Kabinet yopildi', 'ok'); M.route(true); } catch (e) { say(e); } };
  fill(main, h('div', { class: 'card' }, h('h2', { style: 'margin:0 0 6px' }, t.name), s ? h('span', { class: 'badge ' + s[0] }, s[1]) : null, h('p', { class: 'muted', style: 'margin:10px 0 0' }, numbers(t)),
      t.until ? h('p', { class: 'small muted', style: 'margin:6px 0 0' }, `Havola ${M.fmtDate(t.until)} gacha amal qiladi.`) : null, !t.active && t.closed ? h('p', { class: 'small muted', style: 'margin:6px 0 0' }, `Yopilgan: ${M.fmtDate(t.closed)}`) : null),
    own ? h('a', { class: 'btn ghost block', id: 'toPay', href: '#/t/savdo/' + t.id, style: 'margin-bottom:12px' }, icon('calendar', 's'), 'To‘lov va obuna') : null,
    h('div', { class: 'stack' }, inOrder(live ? h('button', { class: 'btn block' + (fresh ? ' ghost' : ''), id: 'tSend', onclick: () => M.share(invite(t.name, t.code)) }, icon('send', 's'), 'Havolani yuborish') : null,
      t.active ? h('button', { class: 'btn block' + (fresh ? '' : ' ghost'), id: 'tNew', onclick: async () => { if (!(await M.confirm('Eski havola, parol va ochiq kirishlar hozir to‘xtaydi.' + (own && own.linked && 'tel' in S.info ? ' Telefon va Telegram ham uziladi, ustoz ularni o‘zi qayta ulaydi.' : '') + ' O‘quvchilarga ta’sir qilmaydi.', 'Yangi havola yaratish', false, 'Yangi havola'))) return; try { made(await call('o_teacher_link', { p_id: t.id }), 'Yangi havola tayyor'); } catch (e) { say(e); } } }, icon('refresh', 's'), 'Yangi havola') : null, cut),
      t.active ? h('button', { class: 'btn danger soft block', id: 'tClose', onclick: async () => { if (await M.confirm(`${t.name} kira olmaydi. O‘quvchilari, topshiriqlari va natijalari saqlanadi.`, 'Kabinetni yopish', true, 'Kabinetni yopish')) set(false); } }, icon('lock', 's'), 'Kabinetni yopish')
        : h('button', { class: 'btn block', id: 'tOpen', onclick: () => set(true) }, 'Qayta ochish')),
    h('p', { class: 'small muted', style: 'margin-top:14px' }, 'O‘quvchilarining ismi va natijalari sizga ko‘rinmaydi.'));
}
/* cards in Sozlamalar */
M.ownerCards = (st) => (!M.many() ? null : (S.tme && !S.tme.owner && S.tme.plan && S.tme.plan.state === 'free' && !('tg' in S.tme.plan) && S.info.v >= 8 && setTimeout(() => M.planFresh(true), 0), [M.saleCard(st),
  st.code && !st.owner ? h('div', { class: 'card', id: 'myLink' }, h('h2', null, 'Mening havolam'), h('div', { class: 'small muted', id: 'myHow', style: 'margin-bottom:10px' }, howIn()), h('p', { class: 'linkbox num' }, M.kabinetLink(st.code)),
    h('div', { class: 'row', style: 'gap:8px' }, sendMine(st.code, 'mySend'), h('button', { class: 'btn ghost', type: 'button', onclick: () => M.copy(M.kabinetLink(st.code), 'Havola nusxalandi') }, icon('copy', 's'), 'Nusxalash'))) : null]));
/* the server does not say whether a class has a phone number. Seen here at the sign-in: said plainly; a class with a plan: only «if»; the others came by a link */
const howIn = () => { const p = S.tme && !S.tme.owner && S.tme.plan; return !p || !('tg' in p) ? howGuess() : [p.tel ? `Boshqa telefon yoki kompyuterda ${M.telEnd(p.tel)} raqamingiz va parolingiz bilan kirasiz. Shu havola va parol bilan ham kirish mumkin. Uni hech kimga bermang.` : 'Boshqa telefon yoki kompyuterda shu havola va parolingiz bilan kirasiz. Uni hech kimga bermang.',
  p.bot ? h('a', { class: 'keepn', id: 'telLink', href: '#/t/ulash' }, p.tg ? 'Telefon va Telegramni almashtirish' : 'Telegramni ulash') : null]; };      // 010: the server says it
M.howIn = howIn;
const howGuess = () => (S.tme && LS.get('bytel') === String(S.tme.no) ? 'Boshqa telefon yoki kompyuterda ro‘yxatdan o‘tgan telefon raqamingiz va parolingiz bilan kirasiz. Shu havola va parol bilan ham kirish mumkin. Uni hech kimga bermang.'
  : M.paying() ? 'Telefon raqami bilan ro‘yxatdan o‘tgan bo‘lsangiz, boshqa telefon yoki kompyuterda ham o‘sha raqam va parol bilan kirasiz. Shu havola va parol bilan ham kirish mumkin. Uni hech kimga bermang.'
  : 'Boshqa telefon yoki kompyuterda shu havola va parolingiz bilan kirasiz. Uni hech kimga bermang.');

M.on(/^ustoz\/([0-9A-Za-z]{8})$/, viewDoor);
M.on(/^t\/k\/([0-9A-Za-z]{8})$/, viewHomeOf);
M.on(/^owner$/, viewOwner);
M.on(/^t\/ustozlar$/, viewTeachers, 'teacher');
M.on(/^t\/ustozlar\/(\d+)$/, viewTeacher, 'teacher');
})();
/* DEMO-LAW · the three papers of docs/papers, word for word: the offer (#/oferta), the agreement about students' data (#/kelishuv), the teacher part of #/maxfiylik.
   The papers are the source: change them there first, then here. test/sales_test.js compares every line.
   '# …' a heading, 'text' a paragraph, [ … ] a list, { rows } a table, { ol } numbered points (some with a list of their own) */
(function () {
'use strict';
const { h, icon } = M;
const OFFER = { title: 'Ommaviy oferta: DEMO-LAW dasturidan foydalanish', parts: [
  'Tahrir: [raqam], sana: [kun.oy.yil]',
  '# 1. Sotuvchi',
  'A’zamjon Toxirov. Telegram: @teachertx.',
  '# 2. Nima sotiladi',
  'Internetdagi DEMO-LAW dasturiga vaqtincha kirish huquqi: mock testlar, javoblarni tekshirish va natijalar. Xaridor — ustoz. U dasturdan o‘z o‘quvchilari bilan foydalanadi.',
  ['Dastur mashq qilish uchun. Imtihon natijasi va sertifikat olish kafolatlanmaydi.', 'Dastur rasmiy imtihon tashkilotchisiga tegishli emas.', 'Yozma javoblarni qog‘oz testda ustozning o‘zi tasdiqlaydi.', 'Huquqshunos hali tasdiqlamagan testda bu ochiq yozib qo‘yiladi.'],
  '# 3. Narxlar',
  { prices: true, rows: [['O‘quvchilar soni', '30 kun uchun'], ['15 nafargacha', '99 000 so‘m'], ['30 nafargacha', '178 000 so‘m'], ['60 nafargacha', '246 000 so‘m'], ['60 nafardan ko‘p', 'alohida taklif, kelishuv bo‘yicha']] },
  ['Bir kun — 24 soat. 30 kundan uzoqroq muddat ham sotilsa, narxi jadvalda turadi va hisob shu kunlar soni bo‘yicha yuritiladi. Faqat faol o‘quvchilar hisoblanadi.', 'Tarif olinayotganda sinfdagi faol o‘quvchilar soni undan oshmasligi kerak. To‘langan davrda ular tarifdan 2 nafargacha oshishi mumkin, keyingisi uchun kattaroq tarif kerak.', 'Keyingi davr uchun kichikroq tarif to‘langan bo‘lsa, yangi o‘quvchi qo‘shishda shu kichik tarif soni hisobga olinadi.', 'Kattaroq tarifga davr ichida o‘tilsa, yangi davr shu kundan boshlanadi. Foydalanilmagan kunlar puli narxdan ayriladi. Masalan, 99 000 so‘mlik tarifdan 12 kun qolgan bo‘lsa: 178 000 − 99 000 × 12 / 30 = 138 400 so‘m. Ayriladigan pul 100 so‘mgacha pastga yaxlitlanadi. U yangi narxga yaqin yoki undan katta bo‘lsa, almashtirish sotuvchi bilan kelishiladi.'],
  '# 4. Bepul sinov',
  '14 kun, 60 nafargacha o‘quvchi, sinov uchun ochilgan mock testlar. Karta so‘ralmaydi. Sinov birinchi o‘quvchi parol qo‘ygan kundan, kechi bilan ro‘yxatdan o‘tgandan 14 kun keyin boshlanadi. Bir ustozga bir marta beriladi.',
  '# 5. To‘lov va boshlanish',
  ['To‘lov faqat kabinetda ko‘rsatilgan usulda yoki sotuvchining @teachertx hisobi yuborgan ma’lumot bo‘yicha qabul qilinadi. **Hech qachon avtomatik pul yechilmaydi**: har bir davr uchun ustozning o‘zi to‘laydi.', 'Ustoz ro‘yxatdan o‘tishda yoki birinchi buyurtmada belgi qo‘yib, shu ofertani va o‘quvchilar ma’lumotlari haqidagi kelishuvni qabul qiladi. Sotib olish to‘lov bilan tasdiqlanadi.', 'To‘lov xizmati orqali to‘langanda tarif o‘zi ochiladi. Boshqa usulda sotuvchi pul kelganini tekshirgach ochiladi. Davr boshlanishida to‘lov tasdiqlangan payt hisobga olinadi.', 'Tarifni uzaytirish davr tugashiga 7 kun qolganda ochiladi.', 'Sinov yoki to‘langan davr tugamay to‘lansa, yangi davr uning oxiridan boshlanadi. Qo‘shimcha 7 kunda to‘lansa, eski davr tugagan paytdan. Undan keyin to‘lansa, to‘lov tasdiqlangan paytdan.', 'Sinov paytida to‘lansa, tanlangan tarifning o‘quvchilar soni va materiallari shu kundan amal qiladi, to‘langan kunlar esa sinov tugagach boshlanadi.'],
  '# 6. Davr tugaganda',
  ['To‘langan davrdan keyin yana 7 kun ishlash mumkin, faqat yangi o‘quvchi qo‘shilmaydi va yopilgani qayta ochilmaydi. Bepul sinovdan keyin bunday 7 kun yo‘q.', 'So‘ng kabinet «faqat o‘qish» holatiga o‘tadi: yangi topshiriq, yangi o‘quvchi va yangi qog‘oz test yopiladi. O‘quvchilar oldin ochgan ishini 7 kun ichida tugatadi.', 'Eski natijalarni ko‘rish, yuklab olish va o‘chirish har doim ochiq. To‘lansa, hammasi yana ochiladi.', 'Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin sotuvchi uni o‘chirishi mumkin, oldin ustozga o‘zi yozadi.'],
  '# 7. Pulni qaytarish',
  ['Birinchi to‘lovdan keyin 7 kun ichida to‘liq qaytariladi, agar sinovdagilardan tashqari ko‘pi bilan 2 ta mock test berilgan yoki chop etilgan bo‘lsa.', 'Ikki marta to‘langan yoki dastur bizning aybimiz bilan ishlamagan bo‘lsa, to‘liq qaytariladi.', 'Boshqa hollarda sotuvchi so‘rovni alohida ko‘rib chiqadi. Qonunda berilgan huquqlaringiz saqlanadi.', 'Pul qaytarilsa, shu to‘lov ochgan davr darhol tugaydi, kabinet o‘chirilmaydi. Sinov yoki boshqa to‘langan davr hali tugamagan bo‘lsa, u davom etadi, aks holda kabinet «faqat o‘qish» holatiga o‘tadi. So‘rov: Telegram @teachertx.'],
  '# 8. Tanaffuslar',
  'Dastur bir kundan uzoq ishlamasa, yo‘qotilgan kunlar to‘langan davrga so‘rov bo‘yicha qo‘shiladi: Telegram @teachertx.',
  '# 9. Ustozning majburiyatlari',
  ['Dasturdan faqat o‘z o‘quvchilari uchun foydalanish, testlarni boshqalarga sotmaslik va ommaga tarqatmaslik.', 'Haqiqiy o‘quvchini faqat rozilik varaqasi imzolangandan keyin qo‘shish. 18 yoshga to‘lmaganlar uchun ota-ona yoki vasiy imzolaydi. Batafsil: «O‘quvchilar ma’lumotlari haqida kelishuv».', 'Parolni boshqalarga bermaslik.'],
  '# 10. Murojaat va nizolar',
  'Savol va shikoyatlarga 2 ish kunida javob beriladi: Telegram @teachertx. Kelishib bo‘lmasa, nizo O‘zbekiston Respublikasi qonunlariga ko‘ra hal qilinadi.',
  '# 11. O‘zgarishlar',
  'Yangi tahrir saytda sanasi bilan e’lon qilinadi. To‘langan davr uchun shartlar va narx o‘zgarmaydi. Oferta va o‘quvchilar ma’lumotlari haqidagi kelishuvning tahriri bitta: ular birga o‘zgaradi.'] };
const AGREE = { title: 'O‘quvchilar ma’lumotlari haqida kelishuv', parts: [
  'Tahrir: [raqam], sana: [kun.oy.yil]. Kelishuv va ofertaning tahriri bitta: ular birga o‘zgaradi.',
  'Tomonlar: **Platforma** — A’zamjon Toxirov, DEMO-LAW egasi. **Ustoz** — saytda kabinet ochgan shaxs.',
  { ol: [
    '**Qaysi ma’lumotlar.** O‘quvchining ismi (yoki familiya va ismning bosh harfi), guruhi, ID raqami, javoblari, natijalari, kirgan kunlari. Telefon raqami faqat ustoz yozsa. Rasm, pasport va sog‘liq haqidagi ma’lumotlar kiritilmaydi.',
    '**Nima uchun.** Faqat imtihonga tayyorgarlik va natijani kuzatish uchun.',
    ['**Ustoz va’dasi**', ['Haqiqiy o‘quvchini faqat rozilik varaqasi imzolangandan keyin qo‘shadi. 18 yoshga to‘lmaganlar uchun ota-ona yoki vasiy yozma imzo qo‘yadi.', 'Varaqalarni saqlaydi va so‘ralganda ko‘rsatadi.', 'Varaqasiz ko‘pi bilan 5 ta o‘ylab topilgan o‘quvchi bilan sinab ko‘radi.', 'Natijalarni roziliksiz boshqalarga bermaydi, parolini hech kimga aytmaydi.']],
    ['**Platforma va’dasi**', ['Ma’lumotlarni sotmaydi, reklama uchun ishlatmaydi, boshqa ustozlarga ko‘rsatmaydi.', 'Bazaga faqat texnik ish, zaxira nusxa va xavfsizlik uchun kiradi.', 'Mas’ul shaxs: A’zamjon Toxirov, @teachertx.']],
    '**Qayerda saqlanadi.** Germaniyada, Supabase xizmatida. O‘quvchi va ota-ona bundan rozilik varaqasida xabar topadi.',
    '**Sizib chiqsa.** Buni birinchi sezgan tomon ikkinchisiga darhol aytadi.',
    '**O‘chirish.** O‘quvchi yoki ota-ona so‘rasa, ustoz o‘quvchini o‘chiradi; qila olmasa, platforma 2 ish kunida yordam beradi. Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin platforma egasi uni o‘chirishi mumkin, oldin ustozga o‘zi yozadi. Zaxira nusxalardan 8 haftagacha o‘chadi.',
    '**Javobgarlik.** Rozilik olinmagani uchun ustoz, dastur xavfsizligi uchun platforma javob beradi.',
    '**Qabul qilish va muddat.** Ustoz ro‘yxatdan o‘tishda yoki birinchi buyurtmada belgi qo‘yib qabul qiladi. Qabul qilingan sana va tahrir kabinet bilan birga saqlanadi va birga o‘chiriladi. Kelishuv kabinet ochilgandan ma’lumotlar o‘chirilguncha amal qiladi.'] }] };
const TEACHER = { title: 'Ustoz ma’lumotlari haqida', parts: [
  '# Nimalar saqlanadi',
  ['Ismingiz va parolingizning shifrlangan izi (parolning o‘zi saqlanmaydi).', 'Telegram orqali tasdiqlangan telefon raqamingiz va Telegram hisobingizning raqami.', 'Tarif, buyurtmalar va to‘lovlar: summa, sana, chek yoki to‘lov raqami.', 'Ro‘yxatdan o‘tgan va oxirgi kirgan vaqtingiz, oferta va kelishuv qabul qilingan sana, ularning tahriri.', 'Suiiste’molning oldini olish uchun: noto‘g‘ri urinishlar soni va internet manzilingizning (IP) shifrlangan izi, qisqa vaqt.'],
  '# Nimalar saqlanmaydi',
  'Karta raqami. Uni faqat to‘lov xizmati ko‘radi. Telegramdagi yozishmalaringiz va kontaktlaringiz ham olinmaydi: faqat o‘zingiz yuborgan raqam.',
  '# Nima uchun',
  'Kabinetga kirish, parolni tiklash, tarifni ochish, muddat haqida eslatish va soliq hisobi uchun. Reklama uchun boshqalarga berilmaydi.',
  '# Kim ko‘radi',
  'Platforma egasi A’zamjon Toxirov. O‘quvchilar va boshqa ustozlar tasdiqlangan telefoningizni, Telegram raqamingizni va to‘lovlaringizni ko‘rmaydi. O‘quvchilaringiz faqat Sozlamalarda o‘zingiz yozgan aloqa ma’lumotini ko‘radi. To‘lovni bank yoki to‘lov xizmati, xabarlarni Telegram olib boradi: ularning o‘z qoidalari bor.',
  '# Qayerda',
  'Germaniyadagi serverda, Supabase xizmatida.',
  '# Qancha vaqt',
  ['Kabinet «faqat o‘qish» holatiga o‘tgandan keyin kamida 6 oy saqlanadi. Shundan keyin platforma egasi uni o‘chirishi mumkin, oldin sizga o‘zi yozadi.', 'Ro‘yxatdan o‘tish tugallanmasa, telefon va Telegram raqami bir necha kunda o‘chiriladi.', 'To‘lov yozuvlari (ismingiz, summa, sana, chek yoki to‘lov raqami) kabinet o‘chirilgandan keyin ham soliq hisobi uchun qoladi.', 'Zaxira nusxalar: 8 haftagacha.'],
  '# Huquqlaringiz',
  'Ma’lumotingizni ko‘rish, tuzatish, yuklab olish va o‘chirishni so‘rashingiz mumkin: Telegram @teachertx. Javob: 2 ish kuni.'] };
M.PAPER_DRAFT = false;      // 31 Dec 2026: the owner decided to sell without a lawyer reading them first. true = marked as a draft again
M.paperDraft = () => (M.PAPER_DRAFT ? h('div', { class: 'proof' }, icon('info'), h('div', null, h('b', null, 'Qoralama. '), 'Yurist o‘qimaguncha kuchga kirmaydi.')) : null);
/* the offer names the agreement: there it is a link */
const link = (t) => t.split('«' + AGREE.title + '»').flatMap((x, i) => (i ? ['«', h('a', { href: '#/kelishuv' }, AGREE.title), '»', x] : [x])), rich = (t) => t.split('**').map((x, i) => (i % 2 ? h('b', null, x) : link(x)));
const EDITION = /^Tahrir: \[raqam\], sana: \[kun\.oy\.yil\](\. )?/;
/* head: the tag of the headings; version: which edition stands now (null = not known here, then nothing is said about it) */
/* the prices of today while the sale is open: the owner may change them in «Savdo» */
const priceRows = (rows) => { const s = M.sale(); if (!s || !s.plans) return rows; const days = [...new Set(s.plans.map((p) => p.days))].sort((a, b) => a - b), sizes = [...new Set(s.plans.map((p) => p.max))].sort((a, b) => a - b), last = rows[rows.length - 1];
  return [[rows[0][0], ...days.map((d) => `${d} kun uchun`)], ...sizes.map((m) => [`${m} nafargacha`, ...days.map((d) => { const p = s.plans.find((x) => x.max === m && x.days === d); return p ? M.som(p.price) : '—'; })]), [last[0], { span: days.length, t: last[1] }]]; };
function part(x, head, version) {
  if (x.prices) x = { rows: priceRows(x.rows) };
  if (Array.isArray(x)) return h('ul', null, x.map((t) => h('li', null, rich(t))));
  if (x.rows) return h('table', { class: 'tbl' }, h('tbody', null, x.rows.map((r, i) => h('tr', null, r.map((c) => h(i ? 'td' : 'th', c.span ? { colspan: String(c.span) } : null, c.span ? c.t : c))))));
  if (x.ol) return h('ol', null, x.ol.map((t) => (Array.isArray(t) ? h('li', null, rich(t[0]), part(t[1])) : h('li', null, rich(t)))));
  if (x.startsWith('# ')) return h(head, null, x.slice(2));
  if (!EDITION.test(x)) return h('p', null, rich(x)); const t = x.replace(EDITION, (m, dot) => (version ? `Tahrir: ${version}${dot || ''}` : '')); return t ? h('p', { class: 'muted' }, t) : null;
}
M.paper = (p, head, version) => p.parts.map((x) => part(x, head, version)); M.PAPERS = { offer: OFFER, agree: AGREE, teacher: TEACHER };
/* #/oferta and #/kelishuv: while the sale is open; when it is closed, for the owner and for a teacher who has a plan */
const page = (p, id, title) => async () => {
  try { M.S.info = await M.rpc('app_info'); } catch (e) { /* what is known already is good enough */ }      // the edition that stands now, and whether the sale is open now
  const s = M.sale(), me = s ? null : M.S.tme || (M.tTok() ? await M.rpc('whoami', { p_token: M.tTok() }).catch(() => null) : null);
  if (!s && !(M.S.info && M.S.info.v >= 8 && me && (me.owner || (me.plan && me.plan.state !== 'free')))) { location.replace('#/ustozlar'); return; }
  M.page({ title, back: () => (history.length > 1 ? history.back() : (location.hash = '#/ustozlar')), cls: 'narrow' }).append(h('article', { id, class: 'offer' }, M.paperDraft(), h('h1', null, p.title), M.paper(p, 'h2', s && s.offer)));
};
M.on(/^oferta$/, page(OFFER, 'offer', 'Oferta')); M.on(/^kelishuv$/, page(AGREE, 'agree', 'Kelishuv'));
})();
/* DEMO-LAW · plans, trial, sign-up and payment (database addition 008). Before it, and for free teachers, students and the sample class, nothing of this shows.
   #/boshlash a new teacher · #/tiklash forgotten password · (#/oferta and #/kelishuv: papers.js) · #/t/obuna the teacher's own plan · #/t/savdo the owner: door, payments, offers */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M, call = (fn, a) => M.call(fn, a), DAY = 864e5;
const eight = () => !!(S.info && S.info.v >= 8);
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
/* a sentence that is true for the way there is: Telegram, or only a phone number; without any no button */
const askLine = (w, q, none) => (w ? `${q} Platforma egasiga ${/^tel:/.test(w.href) ? 'qo‘ng‘iroq qiling' : 'yozing'}.` : `${q} ${none}`);
/* plans for 1, 2 and 3 months (database step 011): s15, s15-2, s15-3. A private offer («o12-3») is no longer plan */
const months = (p) => (p.own ? 1 : Math.round(p.days / 30)), sizeOf = (id) => String(id || '').replace(/^(s\d+)-[23]$/, '$1'), monthsOf = (l) => [...new Set(l.filter((p) => !p.own).map(months))].sort(), plain = (n) => som(n).replace(/\u00a0/g, ' ');
const longSay = (p, l) => { const n = months(p), one = l.find((x) => !x.own && x.max === p.max && months(x) === 1); return n < 2 ? null : `oyiga ${som(Math.round(p.price / n))}${one && one.price * n > p.price ? `, ${som(one.price * n - p.price)} tejaysiz` : ''}`; };
const errBox = () => h('div', { class: 'err', role: 'alert' }), num = (t) => +String(t).replace(/\D/g, '');

/* ------------------------------------------------------------ the state of a class, and the slim line on every teacher page */
const KEYS = ['state', 'until', 'max', 'plan', 'plan_title', 'held', 'since', 'next', 'days', 'used'], early = (p) => p.state === 'trial' && !p.held && new Date(p.until) - Date.now() > 14 * DAY, waiting = (p) => early(p) && !p.next;      // early: the trial has not begun, so every day after it is only the latest possible one; waiting: and nothing is paid yet
M.paying = () => { const p = !M.demo && S.tme && !S.tme.owner && S.tme.plan; return p && p.state !== 'free' ? p : null; };
const readOnly = () => (M.paying() || {}).state === 'read_only'; M.readOnly = readOnly;
const full = (p) => (p.next ? Math.ceil((new Date(p.next.ends) - Date.now()) / DAY) : p.days);      // days that are paid, the next period too
/* she said «To‘ladim», or Click is at it: the order waits for the seller, and every page says so (the order comes with t_plan) */
const inCheck = (o) => (o ? { paid: !!(o.said || o.status === 'reserved'), busy: o.status === 'reserved' } : { paid: false, busy: false });
function lineOf(p) {
  if (p.paid) { const rest = () => lineOf(Object.assign({}, p, { paid: false }))[1]; return ['', `To‘lov tekshirilmoqda${p.held ? ', kabinet ishlayapti' : p.state === 'grace' ? `, yana ${p.days} kun ishlaydi` : p.state === 'read_only' ? ': faqat o‘qish' : ', ' + rest().replace(/^./, (c) => c.toLowerCase())}`]; }      // what is left of the days is said all the same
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
/* the numbers come with the sign-in check, the order only with t_plan (it knows everything the sign-in check says of a plan): asked once, again after five minutes, while a payment is checked after half a minute, or at once when something was changed here (now) */
let asking = null; const pick = (x) => { const p = inCheck(x.order); for (const k of KEYS) p[k] = x[k]; if ('tg' in x) for (const k of ['tg', 'tel', 'bot']) p[k] = x[k]; return p; };      // tg, tel, bot: from database step 010 on
M.planFresh = (now) => {
  const me = S.tme; if (!eight() || M.demo || !me || me.owner || !M.tTok()) return Promise.resolve();
  if (asking) return now ? asking.then(() => M.planFresh(true)) : asking;
  if (!me.planAt && me.plan) me.planAt = Date.now(); if (!now && me.plan && (me.plan.state === 'free' || 'paid' in me.plan) && Date.now() - me.planAt < (me.plan.paid ? 3e4 : 3e5)) return Promise.resolve(); me.planAt = Date.now();
  return (asking = rpc('t_plan', { p_token: M.tTok() }).then((x) => { if (x && x.state && S.tme === me) { me.plan = pick(x); drawLine(); drawShut(); const e = document.querySelector('#myPlan .small'), l = document.getElementById('myHow'); if (e && M.paying()) fill(e, lineOf(M.paying())[1]); if (l) fill(l, M.howIn()); } }).catch(() => {}).finally(() => { asking = null; }));
};
M.planReady = () => (!S.tme || !S.tme.plan ? M.planFresh() : readOnly() && !('paid' in S.tme.plan) ? M.beside(M.planFresh()) : Promise.resolve());      // right after a sign-in it is not known yet
/* why something was refused, with the way out */
const WHY = {
  read_only: () => (M.paying() && M.paying().state === 'grace' ? 'Obuna muddati tugagan: yangi o‘quvchi qo‘shilmaydi.' : M.MSG.read_only),
  plan_full: () => 'O‘quvchilar soni chegaraga yetdi. Yana qo‘shish uchun kattaroq tarif kerak.', not_in_trial: () => M.MSG.not_in_trial };
/* how many more fit, where the answer is sure: the same rule as guard_students in the database. left: names still on the list */
const room = () => { const p = M.paying(); return !p || p.busy || (p.next && p.next.max < p.max) ? 0 : Math.max(0, (p.state === 'trial' && !p.next ? 60 : p.max + 2) - p.used); };
M.planWhy = (e, more, left) => { const w = WHY[e && e.code], n = w && left && e.code === 'plan_full' ? room() : 0; if (n && n < left && !M.demo && M.tTok()) return [`${(more || '').trim()} Yana ${n} nafar qo‘shish mumkin, ro‘yxatda ${left} ta ism bor. `.trim() + ' ', h('a', { href: '#/t/obuna' }, 'Obuna sahifasi')]; return w && !M.demo && M.tTok() ? [w() + (more || '') + ' ', h('a', { href: '#/t/obuna' }, 'Obuna sahifasi')] : null; };
M.planStop = (e) => (!WHY[e && e.code] || e.code === 'plan_full' ? null : h('div', { class: 'card center', id: 'planStop' }, icon('lock', 'l'), h('h2', null, e.code === 'read_only' ? 'Muddat tugagan' : 'Bu material sinovga kirmaydi'),
  h('p', { class: 'muted' }, e.code === 'read_only' ? 'Kabinet faqat o‘qish uchun ochiq. Savollar to‘lovdan keyin yana ochiladi.' : 'Sinov davrida faqat sinov uchun ajratilgan materiallar ochiq.'), h('a', { class: 'btn', href: '#/t/obuna' }, 'Obuna sahifasi')));
/* more students than the plan is for (two more are let in): paying for the same plan again needs the number of the plan */
const overSay = (p) => (p && p.state === 'active' && !p.held && !p.next && p.used > p.max ? `Shu tarifni uzaytirish uchun faol o‘quvchilar ${p.max} nafardan oshmasin, hozir ${p.used} nafar.` : '');
M.overNote = () => { const box = h('div'); if (M.paying()) M.planFresh().then(() => { const t = overSay(M.paying()); if (t) fill(box, h('div', { class: 'proof', id: 'overNote' }, icon('info'), h('div', null, t))); }); return box; };
/* read only: what still works, what does not */
const list = (cls, ic, l) => h('ul', { class: 'rules ' + cls }, l.map((x) => h('li', null, icon(ic, 's'), h('span', null, x))));
function whatWorks(p) {
  const end = p.since ? plus(p.since, 7) : null, kids = end && end > new Date();
  return h('div', { class: 'two' }, h('div', null, h('h3', null, 'Ishlaydi'), list('', 'check', ['Natijalar, reyting va hisobotlar', 'Natijalarni yuklab olish va chop etish', 'O‘quvchini o‘chirish', kids ? `O‘quvchilar boshlagan ishini tugatadi: ${day(end)} gacha` : null].filter(Boolean))),
    h('div', null, h('h3', null, 'Yopiq'), list('no', 'lock', ['Yangi topshiriq berish', 'Yangi o‘quvchi qo‘shish', 'Yangi qog‘oz test natijasi', kids ? 'O‘quvchilar uchun yangi topshiriqlar' : 'O‘quvchilar uchun topshiriqlar'])));
}
M.shutCard = () => { if (!readOnly()) return null; const p = M.paying();
  return h('section', { class: 'card', id: 'roCard' }, h('h2', null, p.paid ? 'To‘lov tekshirilmoqda' : 'Kabinet faqat o‘qish uchun ochiq'), p.paid ? h('p', { class: 'muted' }, 'To‘lov tasdiqlangach, kabinet yana to‘liq ochiladi. Hozircha faqat o‘qish uchun ochiq.') : null, whatWorks(p), h('a', { class: 'btn', href: '#/t/obuna' }, p.paid ? 'Buyurtmani ko‘rish' : 'Obuna sahifasi')); };
const drawShut = () => { const e = document.getElementById('roCard'), n = e && (M.paying() || {}).paid && M.shutCard(); if (n) e.replaceWith(n); };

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
/* 010: t_plan says whether the class has Telegram. Before that step the server does not say it. A new link takes it off only when somebody with another name opens the class with it (viewDoor in owner.js remembers that); where it is not known: only «if» */
const botNote = (p) => { const no = String((S.tme || {}).no); if (p.state === 'free') return null;
  if ('tg' in p) return p.tg ? null : h('div', { id: 'botNote', style: 'margin-top:12px' }, h('p', { class: 'small muted', style: 'margin:0' }, 'Bot xabarlari ulanmagan. Muddatni shu yerda ko‘rasiz.'), p.bot ? h('a', { class: 'btn ghost block', id: 'botLink', href: '#/t/ulash', style: 'margin-top:10px' }, icon('send', 's'), 'Telegramni ulash') : null);
  if (LS.get('bytel') === no) return null;
  return h('p', { class: 'small muted', id: 'botNote', style: 'margin:12px 0 0' }, (LS.get('nobot') === no ? 'Bot xabarlari ulanmagan.' : 'Kabinetga havola bilan kirgan bo‘lsangiz, bot xabarlari ulanmagan bo‘lishi mumkin.') + ' Muddatni shu yerda ko‘rasiz.'); };
function stateCard(p, ordered) {
  const [h2, say] = headOf(p), pct = p.max ? Math.min(100, Math.round(p.used / p.max * 100)) : 0, run = !p.held && (p.state === 'trial' || p.state === 'active') && !(p.state === 'trial' && p.next);
  return h('section', { class: 'card pst ' + (p.held ? '' : p.state), id: 'planState' }, h('h2', null, h2), h('p', { class: 'muted' }, say), run ? bubbles(waiting(p) ? 14 : p.days, p.state === 'trial' ? 14 : 30) : null,
    p.max ? h('div', { class: 'use' }, h('div', { class: 'row between' }, h('span', null, 'Faol o‘quvchilar'), h('b', { class: 'num' }, `${p.used} / ${p.max}`)), h('div', { class: 'bar' + (p.used >= p.max ? ' max' : '') }, h('i', { style: `width:${pct}%` })), p.state === 'active' && p.used >= p.max ? h('p', { class: 'small muted' }, 'Tarifdan 2 nafar ortiq o‘quvchi ham qo‘shiladi.', overSay(p) ? ' ' + overSay(p) : null) : null) : null,
    botNote(p),
    p.state === 'read_only' && !ordered ? whatWorks(p) : null);      // an order is open: how to pay comes first
}
/* An order that nobody reported as paid is gone from the answer when its time is over. This device remembers the last one, so that somebody who has paid finds the way: number, sum and end, nothing else */
const ordKey = () => 'ord:' + S.tme.no;
const oldKey = () => 'ordx:' + S.tme.no;      // the card about it was closed on this device
function lapsed(x) {
  if ('last' in x) { LS.del(ordKey()); return x.last && LS.get(oldKey()) !== x.last.id ? Object.assign({ over: true }, x.last) : null; }      // 010: the server knows it, on every device
  const o = x.order, n = x.payments.length; if (o) { LS.put(ordKey(), { id: o.id, amount: o.amount, until: o.until, n }); return null; }
  const k = LS.json(ordKey(), null); if (!k) return null; const late = Date.now() - new Date(k.until); if (late < 0 || late > 30 * DAY || n !== k.n) { LS.del(ordKey()); return null; } return k;      // gone before its time: paid or cancelled
}
function oldOrder(k, w, close) {      // «yopilgan»: its time is over, or it was cancelled on another device; that is not known here. over: the server says that its time is over
  const no = short(k.id), text = `Buyurtma ${no}, ${som(k.amount).replace(/\u00a0/g, ' ')}. Pul o‘tkazganman, buyurtma yopilgan.`;
  return h('section', { class: 'card', id: 'oldOrder' }, h('p', { style: 'margin:0' }, `Oldingi buyurtma № ${no} ${k.over ? 'muddati o‘tdi' : 'yopilgan'}. To‘lagan bo‘lsangiz, qayta to‘lamang${w ? `, ${/^tel:/.test(w.href) ? 'qo‘ng‘iroq qiling' : 'yozing'}.` : ': platforma egasiga ayting.'}`),
    w ? h('a', { class: 'btn ghost block', style: 'margin-top:12px', href: w.tg ? `${w.href}?text=${encodeURIComponent(text)}` : w.href, target: w.target, rel: w.rel }, icon(w.tg ? 'send' : 'phone', 's'), w.tg ? 'Sotuvchiga yozish' : w.t) : null,
    h('button', { class: 'btn ghost block', type: 'button', style: 'margin-top:8px', onclick: close }, 'Yopish'));
}
/* one order: what, how much, how; the money itself goes to the seller's official page or account, never through this site.
   «To‘ladim» is written down in the database: the order then waits for the seller on every device */
const slow = (o) => !!o && o.status === 'reserved' && !!o.reserved_at && Date.now() - new Date(o.reserved_at) > 15 * 6e4;      // Click has said nothing for a quarter of an hour: the money may be taken and not written down
function orderCard(d, act) {
  const o = d.order, pay = d.pay, res = o.status === 'reserved', said = res || !!o.said, late = slow(o), w = seller(d.offer_tg, 'Sotuvchiga yozish'), no = short(o.id), hand = pay && pay.ways.includes('hand'), chat = pay && pay.ways.includes('chat') && w && w.tg, host = (u) => { try { return new URL(u).host; } catch (e) { return ''; } };
  const wayUrl = (u, id, t, cls) => [h('a', Object.assign({ class: 'btn block ' + (cls || ''), id, href: u }, ext), t), h('p', { class: 'small muted center', style: 'margin:6px 0 0' }, 'Ochiladigan manzil: ', h('b', null, host(u))), qr(u, 'Telefondan to‘lash uchun kamerani tuting')];
  const write = (cls, t, end) => (w && w.tg ? h('a', Object.assign({ class: 'btn block ' + cls, href: `${w.href}?text=${encodeURIComponent(`Buyurtma ${no}, ${som(o.amount).replace(/\u00a0/g, ' ')}. ${end}`)}` }, ext), icon('send', 's'), t) : w ? sellerLink(w, 'btn block ' + cls) : null), receipt = (cls) => write(cls, 'Chekni yuborish', 'Chek:');
  const wish = chat ? `Assalomu alaykum! ${(S.info && S.info.brand) || 'DEMO-LAW'} obunasini olmoqchiman.\nTarif: ${o.title}, ${o.days % 30 ? o.days + ' kun' : o.days / 30 + ' oy'}\nSumma: ${plain(o.amount)}\nBuyurtma: ${no}\nUstoz: ${S.tme.name}\nMuddat: ${day(o.until)} gacha\nTo‘lov ma’lumotlarini yuboring, iltimos.` : '';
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
        chat && hand ? [h('h3', { style: 'margin-top:22px' }, 'Yoki Telegramda kelishib'), h('p', { class: 'small muted' }, `Xabar tayyor, to‘lov ma’lumotlarini @${w.tg} yuboradi.`), h('a', Object.assign({ class: 'btn ghost block', id: 'chatGo', href: `${w.href}?text=${encodeURIComponent(wish)}` }, ext), icon('send', 's'), 'Telegramda yozish')] : null,
        chat && !hand ? [o.link ? h('h3', { style: 'margin-top:22px' }, 'Yoki Telegramda kelishib') : null, h('ol', { class: 'jsteps', id: 'chatPay' },
          h('li', null, h('b', null, 'Sotuvchiga yozing'), h('p', { class: 'small muted' }, `Xabar tayyor, yuborsangiz bo‘ldi. Sotuvchi: ${pay.seller}, @${w.tg}`), h('a', Object.assign({ class: 'btn block', id: 'chatGo', href: `${w.href}?text=${encodeURIComponent(wish)}` }, ext), icon('send', 's'), 'Telegramda yozish')),
          h('li', null, h('b', null, 'To‘lang va chekni o‘sha yerga yuboring'), h('p', { class: 'small muted' }, 'To‘lov ma’lumotlarini sotuvchi yuboradi.')),
          h('li', null, h('b', null, 'To‘laganingizni bildiring'), h('button', { class: 'btn soft block', type: 'button', id: 'iPaid', onclick: (e) => act.said(true, e.currentTarget) }, icon('check', 's'), 'To‘ladim')))] : null,
        h('p', { class: 'small muted' }, chat ? `Faqat ${hand || o.link ? 'shu sahifadagi yoki ' : ''}@${w.tg} yuborgan ma’lumot bo‘yicha to‘lang.` : 'Faqat shu sahifadagi ma’lumot bo‘yicha to‘lang.')],
    res && Date.now() - new Date(o.reserved_at || Date.now()) < 36e5 ? null : h('p', { class: 'row between small ofoot' }, h('span', { class: 'muted' }, res ? 'Pul yechilmagan bo‘lsa:' : o.said && o.credit ? 'Narx chekdagi sana bo‘yicha tekshiriladi.' : `Buyurtma ${day(o.until)}, ${M.fmtTime(o.until)} gacha turadi.${said ? '' : ' To‘lagan bo‘lsangiz, «To‘ladim»ni bosing, aks holda buyurtma yopiladi.'}`), h('button', { class: 'link', type: 'button', id: 'orderNo', onclick: act.cancel }, 'Bekor qilish')));
}
function planRows(d, act, span1 = 1) {
  const list = d.plans.filter((p) => p.own || months(p) === span1), best = list.filter((p) => p.fits && !p.own).sort((a, b) => a.max - b.max)[0], w = seller(d.offer_tg), cur = sizeOf(d.state === 'active' ? d.plan : d.next && d.next.plan);
  const later = (p) => (d.state === 'trial' && d.next ? (cur === sizeOf(p.id) ? (early(d) ? `To‘langan ${span(d.next)} kun sinov tugagach boshlanadi, kechi bilan ${day(d.next.starts)}.` : `To‘langan: ${day(d.next.starts)} dan ${day(d.next.ends)} gacha.`) : `Keyingi to‘lov ${early(d) ? 'kechi bilan ' : ''}${day(plus(d.next.ends, -7))} dan ochiladi.`) : d.next ? 'Bu davr va keyingisi to‘langan.' : d.until ? `Keyingi to‘lov ${day(plus(d.until, -7))} dan ochiladi.` : 'Hozir olib bo‘lmaydi.');
  const other = (p) => d.plans.filter((x) => !x.own && x.max === p.max && x.fits && !x.why).map((x) => `${months(x)} oylik`).join(' yoki ');      // another length of this size can be bought
  return list.map((p) => { const ordered = d.order && d.order.plan === p.id && d.order.max === p.max && (d.order.price === p.price || !!d.order.said || d.order.status === 'reserved'), now = cur === sizeOf(p.id), fit = p === best && !p.why && !ordered && !now, long = longSay(p, d.plans), no = !p.fits ? `Sizda ${d.used} nafar faol o‘quvchi bor, bu tarifga sig‘maydi.` : p.why === 'too_early' ? later(p) : p.why === 'ask_owner' ? (other(p) ? `Qolgan kunlaringiz puli bu narxdan ko‘p. ${other(p)} muddatni tanlang.` : M.MSG.ask_owner) : p.why ? 'Hozir olib bo‘lmaydi.' : null;
    return h('div', { class: 'plan' + (fit ? ' fit' : '') + (no ? ' off' : ''), 'data-plan': p.id }, h('div', { class: 'grow' }, h('b', null, p.title), h('div', { class: 'pr num' }, p.credit && !no ? [h('s', null, som(p.price)), ' ', som(p.amount)] : som(p.price), h('small', null, ` / ${p.days} kun`)),
        no ? [h('small', { class: 'wy' }, no), !p.fits && sizeOf(p.id) === sizeOf(d.plan) && !d.next ? h('a', { class: 'keepn', href: '#/t/oquvchilar' }, `Shu tarifda qolish uchun ${d.used - p.max} nafar o‘quvchini «Faol»dan chiqaring`) : null] : [long ? h('small', { class: 'wy' }, long) : null, p.credit ? h('small', { class: 'wy' }, `Qolgan kunlaringiz hisobga olindi: ${som(p.credit)}.`) : null]),
      h('div', { class: 'pact' }, p.own ? h('span', { class: 'badge go' }, 'Siz uchun') : now ? h('span', { class: 'badge done' }, 'Hozirgi') : fit ? h('span', { class: 'badge new' }, 'Sizga mos') : null,
        no && p.fits && p.why === 'ask_owner' && !other(p) && w ? sellerLink(w, 'btn ghost') : no ? null : h('button', { class: 'btn' + (fit || p.own ? '' : ' ghost'), type: 'button', disabled: !d.pay || ordered, onclick: (e) => act.order(p.id, e.currentTarget) }, ordered ? 'Tanlangan' : now ? `Yana ${p.days} kunga uzaytirish` : 'Tanlash'))); });
}
const PST = { to_refund: ['warn', 'qaytariladi'], refunded: ['', 'qaytarilgan'] };
async function viewPlan() {
  if (!eight() || S.tme.owner) { location.hash = eight() ? '#/t/savdo' : '#/t'; return; }
  const main = M.page({ title: 'Obuna', back: '#/t/sozlamalar', tabs: 'teacher' }); M.loading(main);
  const get = async () => { const x = await call('t_plan'); if (S.tme && !S.tme.owner) { S.tme.plan = pick(x); S.tme.planAt = Date.now(); x.old = lapsed(x); } return x; }, err = h('div', { class: 'err', id: 'planErr', role: 'alert' });
  let d = await get(), busy = false, wasSlow = false; if (!main.isConnected) return;
  const paidN = (x) => x.payments.filter((p) => p.state === 'booked').length;
  const again = async () => { if (busy) return; const x = await get().catch(() => null); if (!x || busy || !main.isConnected || (JSON.stringify(x) === JSON.stringify(d) && slow(d.order) === wasSlow)) return; const more = paidN(x) > paidN(d); d = x; draw(); if (more) { M.snd('cert'); M.toast('To‘lov qabul qilindi. Obuna ochildi.', 'ok'); window.scrollTo(0, 0); } };
  /* came by a link of the owner, so she has seen no sign-up page: the offer and the agreement are accepted here, once */
  const accept = () => new Promise((res) => { let done = false; const tick = h('input', { type: 'checkbox', id: 'ofTick' }), e3 = errBox(), go = h('button', { class: 'btn grow', type: 'button', id: 'ofYes', onclick: async () => { if (!tick.checked) { e3.textContent = J.no_offer; return; } M.busy(go, true, ''); try { await call('t_offer'); done = true; m.close(); res(true); } catch (x) { e3.textContent = M.msgOf(x); M.busy(go, false, 'Davom etish'); } } }, 'Davom etish');
    const m = M.modal({ title: 'Shartlar', onClose: () => { if (!done) res(false); }, body: [h('label', { class: 'switch' }, tick, h('span', null, h('a', Object.assign({ href: '#/oferta' }, ext), 'Oferta'), ' va ', h('a', Object.assign({ href: '#/kelishuv' }, ext), 'o‘quvchilar ma’lumotlari kelishuvi'), 'ni o‘qidim va qabul qilaman.')), e3], foot: [h('button', { class: 'btn ghost', type: 'button', onclick: () => m.close() }, 'Bekor qilish'), go] }); });
  const act = {
    said: async (on, b) => { busy = true; err.textContent = ''; M.busy(b, true, ''); let why = null; try { await call('t_order_said', { p_on: on }); } catch (e) { why = e; M.busy(b, false, on ? 'To‘ladim' : 'Hali to‘lamadim'); } const x = await get().catch(() => null); busy = false; if (!main.isConnected) return; if (x) { d = x; draw(); } if (!why && !on && x && !x.order) why = { code: 'expired', message: 'expired' };      // taken back when its time was over: the order is gone at once
      if (why && why.code === 'expired' && err.isConnected) { err.textContent = M.msgOf(why); M.snd('no'); err.scrollIntoView({ block: 'center' }); } else if (why) M.toast(M.msgOf(why), 'bad'); },      // the order is gone from the page: what to do now stays there to be read
    order: async (id, b) => { err.textContent = ''; if (d.offer_ok === false) { if (!(await accept())) return; d.offer_ok = true; } busy = true; M.busy(b, true, ''); let why = null; try { await call('t_order', { p_plan: id }); } catch (e) { why = e; }
      const x = await get().catch(() => null); busy = false; if (!main.isConnected) return; if (x) d = x; draw(); if (why) { err.textContent = M.msgOf(why); M.snd('no'); err.scrollIntoView({ block: 'center' }); } else { const o = document.getElementById('order'); if (o) o.scrollIntoView({ block: 'start', behavior: M.reduced() ? 'auto' : 'smooth' }); } },
    cancel: async () => { if (!(await M.confirm('To‘lab bo‘lgan bo‘lsangiz, bekor qilmang.', 'Ha, bekor qilish', true, 'Buyurtmani bekor qilish'))) return; busy = true; try { await call('t_order_cancel'); LS.del(ordKey()); } catch (e) { M.toast(M.msgOf(e), 'bad'); } const x = await get().catch(() => null); busy = false; if (x && main.isConnected) { d = x; draw(); } } };
  let len = 0;      // the length that is looked at: her own choice, else that of the order
  function draw() {
    wasSlow = slow(d.order); const spans = monthsOf(d.plans), chosen = d.order && d.order.days % 30 === 0 ? d.order.days / 30 : 1, at = spans.includes(len) ? len : spans.includes(chosen) ? chosen : spans[0] || 1;
    const free = d.state === 'free', w = seller(d.offer_tg), paidUp = d.state === 'active' || !!d.next, top = d.plans.filter((p) => !p.own).reduce((a, p) => Math.max(a, p.max), 0);
    fill(main, stateCard(d, !!d.order), d.order ? orderCard(d, act) : d.old ? oldOrder(d.old, seller(d.offer_tg, 'Qo‘ng‘iroq qilish'), () => { if (d.old.over) LS.set(oldKey(), d.old.id); LS.del(ordKey()); d.old = null; draw(); }) : null,
      d.plans.length ? h('section', { class: 'card', id: 'plans' }, h('h2', null, d.order ? 'Boshqa tarif' : 'Tariflar'), h('p', { class: 'small muted' }, 'Har birida ustozlar uchun ochilgan barcha testlar, qog‘oz testni tekshirish va hisobotlar bor.'), d.pay ? null : h('div', { class: 'proof', id: 'noPay' }, icon('info'), h('div', null, 'Hozir to‘lov qabul qilinmaydi.')),
          spans.length > 1 ? h('div', { class: 'seg', id: 'months', role: 'group', 'aria-label': 'Muddat' }, spans.map((n) => h('button', { type: 'button', class: n === at ? 'on' : '', 'aria-pressed': String(n === at), onclick: () => { len = n; draw(); const b = document.querySelector('#months .on'); if (b) b.focus({ preventScroll: true }); } }, `${n} oy`))) : null, planRows(d, act, at), err, !w ? null : h('div', { class: 'planx' }, h('div', { class: 'grow' }, h('b', null, `${top} nafardan ko‘p o‘quvchi`), h('small', { class: 'wy' }, 'Shaxsiy taklif: soni va narxi kelishiladi.')), sellerLink(w, 'btn ghost')),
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
const telEnd = (t) => `oxiri ${t.slice(0, 2)} ${t.slice(2)}`; M.telEnd = telEnd;      // the page gets only the last four digits
const botCard = (url) => h('div', { class: 'card' }, h('ol', { class: 'jsteps' }, h('li', null, 'Botni oching va ', h('b', null, 'Start'), ' tugmasini bosing.'), h('li', null, h('b', null, 'Raqamni yuborish'), ' tugmasini bosing.'), h('li', null, 'Bot bergan kod bilan shu sahifaga qayting.')),
  h('a', Object.assign({ class: 'btn block big', id: 'jBot', href: url }, ext), icon('send', 's'), 'Telegram botini ochish'), qr(url, 'Telegram telefoningizda bo‘lsa, kamerani shu kodga tuting'), h('p', { class: 'jwait', role: 'status' }, h('span', { class: 'spin dark' }), 'Tasdiqlashingiz kutilmoqda'));
/* #/t/ulash (database step 010): a class that is signed in gets a phone number and a Telegram account, or other ones than before. The password is asked, because Telegram can set a new one */
async function viewLink() {
  if (!eight() || S.tme.owner) { location.hash = '#/t'; return; }
  const main = M.page({ title: 'Telegramni ulash', back: S.tme.plan && S.tme.plan.state === 'free' ? '#/t/sozlamalar' : '#/t/obuna', cls: 'narrow' }); M.loading(main); let p = await call('t_plan'); if (!main.isConnected) return; if (!('tg' in p)) { location.hash = '#/t/obuna'; return; }
  const home = p.state === 'free' ? '#/t/sozlamalar' : '#/t/obuna', key = 'ulash:' + S.tme.no; let lost = false;      // lost: an answer did not arrive, so it may be done already
  const done = (tel) => { LS.del(key); LS.set('bytel', S.tme.no); LS.del('nobot'); if (S.tme.plan) Object.assign(S.tme.plan, { tg: true, tel }); S.tme.planAt = 0; M.toast(`Ulandi. Kirish raqamingiz: ${telEnd(tel)} raqam.`, 'ok'); location.hash = home; };
  const put = (...x) => { fill(main, h('div', { class: 'auth' }, x)); window.scrollTo(0, 0); }, now = () => { const x = LS.json(key, null); return x && x.at > Date.now() - 30 * 6e4 ? x : null; }; let on = null;
  const shut = () => { on = null; put(h('div', { class: 'card center' }, h('h2', null, 'Hozir ulab bo‘lmaydi'), h('p', { class: 'muted' }, 'Kabinetingiz odatdagidek ishlaydi. Keyinroq urinib ko‘ring.'), h('a', { class: 'btn block', href: home }, 'Orqaga'))); };
  const first = (why) => { on = null; LS.del(key); const err = errBox(), next = h('button', { class: 'btn block big', type: 'button', id: 'lkNext', onclick: async () => { M.busy(next, true, ''); err.textContent = '';
      try { const r = await call('t_link_begin'); LS.put(key, { key: r.key, start: r.start, bot: r.bot, at: Date.now() }); toBot(); } catch (e) { if (e.code === 'closed') return shut(); err.textContent = M.msgOf(e); M.busy(next, false, 'Davom etish'); } } }, 'Davom etish'); if (why) err.textContent = why;
    put(hello('Telegramni ulash', p.tg ? `Hozir ${telEnd(p.tel || '    ')} raqam ulangan. Yangisi uning o‘rniga o‘tadi.` : (p.state === 'free' ? 'P' : 'Muddat haqida bot xabar beradi, p') + 'arolni unutsangiz, o‘zingiz tiklaysiz.'), h('div', { class: 'card' }, h('p', { style: 'margin-top:0' }, 'Telegram raqamingizni tasdiqlaydi. Keyin boshqa qurilmada shu raqam va hozirgi parolingiz bilan kirasiz.'), err, next)); };
  const toBot = () => { const x = now(); if (!x) return first(); on = 'bot'; put(hello('Raqamni Telegramda tasdiqlang'), botCard(`${M.tgUrl(x.bot)}?start=${x.start}`), h('div', { class: 'row between' }, h('button', { class: 'link', type: 'button', onclick: () => first() }, 'Boshidan boshlash'), h('button', { class: 'link', type: 'button', onclick: toCode }, 'Kod keldi'))); };
  const toCode = () => { const x = now(); if (!x) return first(); on = 'code'; const code = h('input', { class: 'inp big num', id: 'lkCode', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '7', placeholder: '000000' }), pw = M.pwField({ id: 'lkPw', autocomplete: 'current-password', placeholder: 'Parol', maxlength: '72' }), err = errBox(), go = h('button', { class: 'btn block big', type: 'submit', id: 'lkGo' }, 'Ulash');
    put(hello('Kod va parol'), h('form', { class: 'card', novalidate: true, onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const c = code.value.replace(/\D/g, ''); if (c.length !== 6) { err.textContent = 'Telegramdagi kodni yozing: 6 ta raqam.'; code.focus(); return; } M.busy(go, true, ''); on = null;
        try { const r = await call('t_link_finish', { p_key: x.key, p_code: c, p_password: pw.inp.value });
          if (r.ok) return done(r.tel); if (lost && r.err === 'code_old') { const n = await call('t_plan'); if (n.tg && n.tel && n.tel !== p.tel) return done(n.tel); p = n; }
          if (r.err === 'code_old' || /_taken$/.test(r.err)) return first(M.msgOf(r.err)); err.textContent = r.err === 'bad_login' ? 'Parol noto‘g‘ri.' : jSay(r.err); M.snd('no'); } catch (er) { lost = true; err.textContent = M.msgOf(er); }
        on = 'code'; M.busy(go, false, 'Ulash'); } },
      h('label', { class: 'field' }, h('span', null, 'Telegramdagi kod'), code), h('label', { class: 'field' }, h('span', null, 'Kabinet paroli'), pw.el), err, go), h('div', { class: 'row between' }, h('button', { class: 'link', type: 'button', onclick: () => first() }, 'Boshidan boshlash'), h('button', { class: 'link', type: 'button', onclick: toBot }, 'Kod kelmadi')));
    setTimeout(() => { if (code.isConnected) code.focus({ preventScroll: true }); }, 60); };
  const ask = async () => { if (!on) return; const x = now(); if (!x) return first(M.MSG.code_old); const was = on, r = await rpc('signup_state', { p_key: x.key }).catch(() => null); if (!r || on !== was || !main.isConnected) return; if (r.state === 'dead') { if (was === 'bot' || !document.getElementById('lkCode').value) first(M.MSG.code_old); } else if (r.state === 'code') { if (Date.now() - x.at > 3e5) LS.put(key, Object.assign(x, { at: Date.now() })); if (was === 'bot') { M.snd('ok'); toCode(); } } };      // the server says how long the code lives
  if (now()) { toBot(); await ask(); } else first(); if (main.isConnected) every(3000, ask);
}
async function viewJoin(kind) {
  const isNew = kind === 'new'; if (!eight()) { location.replace('#/ustozlar'); return; }
  const main = M.page({ title: isNew ? 'Bepul boshlash' : 'Parolni tiklash', back: isNew ? '#/ustozlar' : M.teacherDoor(), cls: 'narrow' }); M.loading(main);
  try { S.info = await rpc('app_info'); } catch (e) { /* what is known already is good enough */ } if (!main.isConnected) return;
  const put = (...x) => { fill(main, h('div', { class: 'auth' }, x)); window.scrollTo(0, 0); }, w = M.askTeacher('Telegramda yozish');
  const shut = () => put(h('div', { class: 'card center', id: 'joinShut' }, h('h2', null, isNew ? 'Ro‘yxatdan o‘tish hozir yopiq' : 'Parolni bu yerda tiklab bo‘lmaydi'), h('p', { class: 'muted' }, isNew ? 'Kabinetni ' + M.whoOpens() : 'Platforma egasidan yangi kabinet havolasini so‘rang.'), w ? h('a', { class: 'btn block', href: w.href, target: w.target, rel: w.rel }, w.t) : null, isNew ? h('a', { class: 'btn ghost block', href: '#/namuna' }, 'Namuna sinfni ochish') : null));
  const noTg = () => (isNew ? null : h('div', { class: 'card center', id: 'noOldTg' }, h('p', { style: 'margin:0' }, askLine(w, 'Eski Telegram hisobingiz yo‘qmi?', 'Platforma egasidan yangi havola so‘rang.')), w ? h('a', { class: 'btn ghost block', style: 'margin-top:12px', href: w.href, target: w.target, rel: w.rel }, w.t) : null));
  const known = M.tTok() ? S.tme || await rpc('whoami', { p_token: M.tTok() }).catch(() => null) : null; if (!main.isConnected) return;
  if (known && known.role === 'teacher') { put(h('div', { class: 'card center', id: 'joinIn' }, h('h2', null, `Bu qurilmada ${known.name} kabineti ochiq`), h('div', { class: 'stack' }, h('a', { class: 'btn block', href: '#/t' }, 'Kabinetga o‘tish'),
    h('button', { class: 'btn ghost block', type: 'button', onclick: () => { const t = M.tTok(); LS.del('t'); S.tme = null; M.forget(); rpc('logout', { p_token: t }).catch(() => {}); M.route(true); } }, isNew ? 'Undan chiqib, yangi kabinet ochish' : 'Undan chiqib, parolni tiklash')))); return; }
  if (isNew && !M.canJoin()) return shut();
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
      isNew ? h('label', { class: 'field' }, h('span', null, 'Ism-familiya'), nm, h('div', { class: 'hint' }, 'O‘quvchilarning kirish kartalarida shu ism yoziladi.')) : h('p', { style: 'margin-top:0' }, 'Telegram raqamingizni tasdiqlaydi, keyin shu yerda yangi parol qo‘yasiz.'), err, next, isNew ? h('p', { class: 'small muted center', style: 'margin:12px 0 0' }, 'Sinov davrida faqat sinov uchun ajratilgan materiallar ochiq.') : null), noTg(),
      isNew ? h('p', { class: 'center' }, 'Kabinetingiz bormi? ', h('a', { href: '#/ustoz?tel' }, 'Kirish')) : null);
  }
  /* 2: Telegram confirms the number */
  function toBot() {
    const x = begun(kind); if (!x) return first(); const url = `${M.tgUrl(x.bot)}?start=${x.start}`; on = 'bot';
    put(hello('Raqamni Telegramda tasdiqlang'), botCard(url),
      h('div', { class: 'row between' }, h('button', { class: 'link', type: 'button', onclick: restart }, 'Boshidan boshlash'), h('button', { class: 'link', type: 'button', id: 'jHave', onclick: () => toCode() }, 'Kod keldi')), noTg());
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
        if (r.ok) { LS.del('signup'); telIn(r); if (!isNew) M.toast(`Yangi parol saqlandi. ${!r.tel ? 'Kirish raqami o‘zgarmadi: ro‘yxatdan o‘tgan raqamingiz bilan kirasiz.' : r.tel_new ? `Endi ${telEnd(r.tel)} raqam bilan kirasiz.` : `Kirish raqamingiz: ${telEnd(r.tel)} raqam.`} Boshqa qurilmalardagi kirishlar yopildi.`, 'ok'); return; }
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
/* under the password form of #/ustoz: teachers who signed up themselves come with their phone number. While the sale is closed it shows only when the server says that somebody signs in by number (tel, from step 010 on) or on a device where somebody came in that way before ('bytel').
   The addresses #/ustoz?tel and #/tiklash work all the same: whoever signed up by phone is not locked out when the sale is closed again */
M.telDoor = () => eight() && !!(M.canJoin() || (S.info && 'tel' in S.info) || LS.get('bytel') || /\?tel\b/.test(location.hash));
const telIn = (r) => { LS.set('bytel', r.no); if (LS.get('nobot') === String(r.no)) LS.del('nobot'); M.teacherIn(r, true); };      // the number of the class, not of the phone
M.phoneIn = () => {
  if (!M.telDoor()) return null; const box = h('div', { id: 'phBox', style: 'margin-top:14px' });
  const open = () => { const nm = h('input', { class: 'inp', id: 'phNum', type: 'tel', inputmode: 'tel', autocomplete: 'username', placeholder: '+998 90 123 45 67' }), pw = M.pwField({ id: 'phPw', autocomplete: 'current-password', placeholder: 'Parol' }), err = errBox(), go = h('button', { class: 'btn block big', type: 'submit', id: 'phGo' }, 'Kirish');
    fill(box, h('form', { class: 'card', onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const p = tel9(nm.value); if (!p) { err.textContent = M.MSG.phone_format; nm.focus(); return; } M.busy(go, true, '');
      try { const r = await rpc('teacher_signin_phone', { p_phone: p, p_password: pw.inp.value }); if (r.ok) return telIn(r); err.textContent = r.err === 'bad_login' ? 'Telefon raqami yoki parol noto‘g‘ri. Ro‘yxatdan o‘tgan raqamingizni yozing.' : M.msgOf(r.err); M.snd('no'); } catch (x) { err.textContent = M.msgOf(x); } M.busy(go, false, 'Kirish'); } },
      h('h2', null, 'Telefon raqami bilan'), h('label', { class: 'field' }, h('span', null, 'Telefon raqami'), nm), h('label', { class: 'field' }, h('span', null, 'Parol'), pw.el), err, go, h('p', { class: 'center', style: 'margin:14px 0 0' }, h('a', { href: '#/tiklash' }, 'Parolni unutdim'))), start()); return nm; };
  const start = () => (M.canJoin() ? h('p', { class: 'center', style: 'margin:14px 0 0' }, 'Kabinetingiz yo‘qmi? ', h('a', { href: '#/boshlash' }, 'Bepul boshlash')) : null);
  if (/\?tel\b/.test(location.hash)) setTimeout(() => { const n = open(); setTimeout(() => n.focus(), 90); }, 0);
  fill(box, h('button', { class: 'btn ghost block', type: 'button', id: 'phOpen', onclick: () => open().focus() }, icon('phone', 's'), 'Telefon raqami bilan kirish'), start()); return box;
};
M.resetLink = () => (M.telDoor() && !(S.info && S.info.tel === false) ? h('span', null, 'Telefon raqami bilan ro‘yxatdan o‘tgan bo‘lsangiz, uni ', h('a', { href: '#/tiklash' }, 'o‘zingiz tiklang'), '.') : null);
/* prices on #/ustozlar, only while the door is open */
M.priceBand = () => { const s = M.sale(); if (!s) return null; return h('section', { class: 'lp-sec', id: 'narx' }, h('h2', null, 'Narxlar'), h('div', { class: 'prices' }, s.plans.filter((p) => months(p) === 1).map((p) => { const more = s.plans.filter((x) => x.max === p.max && months(x) > 1).sort((a, b) => a.days - b.days); return h('div', null, h('span', null, p.title), h('b', { class: 'num' }, som(p.price)), more.length ? h('small', { class: 'num' }, more.map((x) => h('span', null, `${months(x)} oy: ${som(x.price)}`))) : null); })), h('p', { class: 'more' }, `${s.plans.reduce((a, p) => Math.min(a, p.days), 366)} kun uchun. Avval 14 kun bepul, karta kerak emas. `, h('a', { href: '#/narxlar' }, 'Tariflarni solishtirish'))); };

/* ------------------------------------------------------------ #/t/savdo: the owner */
const WHAT = { settings: 'Sozlama o‘zgardi', prices: 'Narxlar o‘zgardi', accepted: 'Oferta qabul qilindi', signup: 'Yangi kabinet', reset: 'Parol tiklandi', booked: 'To‘lov yozildi', to_refund: 'Qaytariladigan pul', refunded: 'Pul qaytarildi', undone: 'To‘lov bekor qilindi', offer: 'Shaxsiy taklif', free: 'Bepul qilindi', not_free: 'Bepulligi tugatildi', unlink: 'Telefon va Telegram uzildi', linked: 'Telefon va Telegram ulandi', add_days: 'Kun qo‘shildi', click_cancelled: 'Click to‘lovni bekor qildi', click_lost: 'Click: buyurtmasi topilmagan to‘lov', click_kept: 'Click to‘lovi joyida' };
const BACK = { paid_twice: 'ikki marta to‘langan', amount: 'summa buyurtmanikidan boshqa', class_closed: 'kabinet yopilgan', free: 'kabinet bepul', too_early: 'muddatidan oldin to‘langan', changed: 'buyurtma o‘zgargan yoki chegirma muddati o‘tgan', click_cancelled: 'Click bekor qilgan: avval Click ro‘yxatini tekshiring' }, backWhy = (w) => BACK[w] || w || 'davrga yozib bo‘lmadi';
const ANY = 'min-width:0;overflow-wrap:anywhere';      // a name is typed by the teacher: also a long one without a space stays on the screen
const saleOwner = () => { if (eight() && S.tme && S.tme.owner) return true; location.hash = '#/t'; return false; };
const chip = (t) => (!t.active ? ['bad', 'yopilgan'] : t.state === 'free' ? ['', 'bepul'] : t.held ? ['warn', 'muddati tugagan'] : t.state === 'trial' ? (t.next ? ['done', 'to‘langan'] : ['new', `sinov: ${t.days} kun`]) : t.state === 'active' ? ['done', `${full(t)} kun`] : t.state === 'grace' ? ['warn', `tugadi, yana ${t.days} kun`] : ['bad', 'faqat o‘qish']);
const chipEl = (t) => { const [c, x] = chip(t); return h('span', { class: 'badge ' + c }, x); };
M.planChip = chipEl;
const heldSay = (n) => `${n} ta sinfning muddati tugagan. Savdo ochiq bo‘lib, sotuvchi va to‘lov usuli yozilgan zahoti ular faqat o‘qish holatiga o‘tadi.`;
const way = (s) => !!(s.pay_text || (s.pay_url && (s.server || !/^https:\/\/my\.click\.uz\//.test(s.pay_url))) || (s.chat && s.tg));      // as dl_raw.ways: Click only with the server key
const canPay = (s) => !!(s.open && s.seller && way(s));
async function viewSale() {
  if (!saleOwner()) return; const main = M.page({ title: 'Savdo', tabs: 'teacher' }); M.loading(main);
  const [d, mats, now] = await Promise.all([call('o_sales'), call('t_materials'), rpc('app_info').catch(() => null)]); if (now) S.info = now; if (!main.isConnected) return;
  let s = d.sale; const trial = mats.filter((m) => m.role === 'study' && m.trial && m.open && (m.status === 'approved' || m.give_draft)), mocks = trial.filter((m) => m.sections.some((x) => x.kind === 'mock')), held = d.list.filter((t) => t.held && t.active).length;
  const inp = (id, v, a) => h('input', Object.assign({ class: 'inp', id, value: v == null ? '' : String(v) }, a || {})), field = (t, el, hint) => h('label', { class: 'field' }, h('span', null, t), el, hint ? h('div', { class: 'hint' }, hint) : null);
  const F = { seller: inp('svSeller', s.seller, { maxlength: '120', placeholder: 'YaTT yoki F.I.Sh.' }), pay_text: h('textarea', { class: 'inp', id: 'svText', maxlength: '600', placeholder: 'Hisob raqami, bank, kimga', style: 'min-height:96px' }, s.pay_text || ''), pay_url: inp('svUrl', s.pay_url, { inputmode: 'url', autocapitalize: 'none', placeholder: 'https://' }), bot: inp('svBot', s.bot, { autocapitalize: 'none', placeholder: '@bot_nomi' }),
    daily_max: inp('svDaily', s.daily_max, { inputmode: 'numeric' }), away_until: inp('svAway', s.away_until, { type: 'date' }), offer_version: inp('svOffer', s.offer_version, { maxlength: '20', placeholder: '1, 15.01.2027' }), owner_tg: inp('svTg', '', { inputmode: 'numeric', placeholder: s.owner_tg ? 'kiritilgan' : 'faqat raqam' }), server_hash: inp('svHash', '', { autocapitalize: 'none', autocomplete: 'off', placeholder: s.server ? 'kiritilgan' : '64 ta belgi' }) };
  const was = {}; for (const k in F) was[k] = F[k].value;
  const err = h('div', { class: 'err', id: 'svErr', role: 'alert' }), top = h('div'), save = h('button', { class: 'btn block', type: 'submit', id: 'svSave' }, 'Saqlash'), sw = h('input', { type: 'checkbox', id: 'svOpen', checked: s.open });
  const CHECK = () => [[!!s.seller, 'Sotuvchi nomi', 'svSeller'], [way(s), 'To‘lov usuli', 'chat' in s ? 'svChat' : 'svText'], [!!s.bot, s.chat ? 'Telegram bot (busiz ustozlarni o‘zingiz qo‘shasiz)' : 'Telegram bot', 'svBot'], [s.server, 'Server kaliti', 'svHash'], [mocks.length >= 2, `Sinov uchun kamida 2 ta mock (hozir ${mocks.length} ta)`, '#/t/topshiriqlar'], [!!s.offer_version, 'Oferta tahriri', 'svOffer'], [!!(S.info && (S.info.tg || S.info.phone)), 'Telegram yoki telefoningiz', '#/t/sozlamalar'], ...(M.PAPER_DRAFT ? [[false, 'Oferta: yurist tasdig‘i', '#/oferta']] : [])];      // no tick for a lawyer who has not read them
  const to = (id) => { const e = document.getElementById(id), x = e.closest('details'); if (x) x.open = true; e.scrollIntoView({ block: 'center', behavior: M.reduced() ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); };
  /* the daily messages (database addition 009 says when they ran). Nothing while no server key is stored: then they are not switched on */
  const runLine = () => { if (!s.server || !('notices_at' in s)) return null; const at = s.notices_at, late = at && Date.now() - new Date(at) > 2 * DAY, when = at && `${day(at)}, ${M.fmtTime(at)}`;
    return h('p', { class: late ? 'bak late' : 'small muted', id: 'svRun', style: 'margin:0 0 10px' }, late ? icon('info', 's') : null, h('span', null, !at ? 'Kunlik xabarlar hali bir marta ham yuborilmagan.' : late ? `Kunlik xabarlar ${Math.floor((Date.now() - new Date(at)) / DAY)} kundan beri ishlamayapti, oxirgisi: ${when}. Serverdagi kunlik ishga tushirishni tekshiring.` : `Kunlik xabarlar oxirgi marta ishladi: ${when}.`)); };
  const drawTop = () => { const c = CHECK(), miss = c.filter((x) => !x[0]).length; sw.checked = s.open;
    fill(top, h('p', { class: 'muted', id: 'svState', style: 'margin:0 0 6px' }, s.open ? (canPay(s) ? (s.bot ? 'Savdo ochiq: ustozlar o‘zi ro‘yxatdan o‘tadi va to‘laydi.' : 'Savdo ochiq. Bot yo‘q: yangi ustozni «Ustozlar» bo‘limida o‘zingiz qo‘shasiz.') : 'Savdo ochiq, lekin to‘lov usuli yo‘q: ustozlar to‘lay olmaydi.') : 'Savdo yopiq: narxlar, ro‘yxatdan o‘tish va oferta hech kimga ko‘rinmaydi.'), runLine(),
      h('h3', null, miss ? `Yetishmaydi: ${miss} ta` : 'Hammasi tayyor'), h('ul', { class: 'chk', id: 'svList' }, c.map(([done, t, go]) => h('li', { class: done ? 'yes' : 'no' }, icon(done ? 'check' : 'minus', 's'), done ? h('span', null, t) : go.startsWith('#') ? h('a', { href: go }, t) : h('button', { class: 'link', type: 'button', onclick: () => to(go) }, t)))),
      held && !canPay(s) ? h('div', { class: 'proof', id: 'svHeld' }, icon('info'), h('div', null, heldSay(held))) : null); };
  const ends = (next) => (held && canPay(next) && !canPay(s) ? ' ' + `${held} ta sinfning muddati tugagan: ular hozir faqat o‘qish holatiga o‘tadi.` : '');
  /* what the front pages know about the sale is asked again; until the answer is here the old one stays */
  const news = () => rpc('app_info').then((i) => { S.info = i; if (main.isConnected) drawTop(); }).catch(() => { S.info = null; });
  /* its money is written down as «to give back»: it stands in that card, not here too, until she says anew that she has paid. A payment does not name its order, so only where the class has no other one: nothing booked, and not the second payment of a paid order (those are not in t.orders). In doubt both are shown */
  const inBack = (t, o) => t.orders.length === 1 && !(t.pays || []).some((y) => y.state === 'booked') && (t.pays || []).some((y) => { const l = y.state === 'to_refund' && y.why !== 'paid_twice' && d.log.find((k) => k.what === 'to_refund' && k.data && k.data.payment === y.id); return l && new Date(l.at) >= new Date(o.said || o.at); });
  const off = (o) => o.status === 'cancelled', owed = d.list.flatMap((t) => (t.orders || []).filter((o) => (o.said || o.status === 'open' || o.status === 'reserved') && !inBack(t, o)).map((o) => ({ t, o }))).sort((a, b) => off(a.o) - off(b.o) || !!b.o.said - !!a.o.said), due = owed.filter((x) => !off(x.o)).length;      // who says «paid» stands first, what was cancelled after it last
  sw.onchange = async () => { const on = sw.checked, miss = CHECK().filter((x) => !x[0]).map((x) => x[1]), next = Object.assign({}, s, { open: on }); sw.checked = s.open;
    if (!(await M.confirm(on ? `Narxlar${s.bot ? ' va «Bepul boshlash»' : ''} hammaga ko‘rinadi.${miss.length ? ` Hali yetishmaydi: ${miss.join(', ')}.` : ''}${ends(next)}` : 'Ro‘yxatdan o‘tish, buyurtma va to‘lov to‘xtaydi. To‘langan davrlar davom etadi, muddati tugaganlar ham yopilmaydi.' + (due ? ` ${due} ta buyurtma to‘lov kutmoqda: pul kelsa, «To‘landi» deb yozaverasiz.` : ''), on ? 'Ochish' : 'Yopish', !on || miss.length > 0, on ? 'Savdoni ochish' : 'Savdoni yopish'))) return;
    try { s = await call('o_sale_set', { p_set: { open: on } }); news(); M.toast(on ? 'Savdo ochildi' : 'Savdo yopildi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } drawTop(); };
  /* step 011: the teacher writes to the owner with a ready message, and he sends the details */
  const chatRow = () => { const c = h('input', { type: 'checkbox', id: 'svChat', checked: s.chat, onchange: async () => { const on = c.checked, next = Object.assign({}, s, { chat: on }), more = on ? ends(next) : ''; c.checked = s.chat; if (on && !s.tg) { M.toast(M.MSG.no_tg, 'bad'); return; }
      if (more && !(await M.confirm(more.trim(), 'Yoqish', true, 'To‘lov ochiladi'))) return; try { s = await call('o_sale_set', { p_set: { chat: on } }); M.toast('Saqlandi', 'ok'); } catch (e) { M.toast(M.msgOf(e), 'bad'); } c.checked = s.chat; drawTop(); } });
    return h('label', { class: 'switch', style: 'margin:0 0 14px' }, c, h('span', { style: 'min-width:0' }, h('b', null, 'Telegramda kelishib to‘lash'), h('br'), h('span', { class: 'small muted' }, s.tg ? `Ustoz @${s.tg} ga tayyor xabar yuboradi, to‘lov ma’lumotini siz yozasiz. Bu kanal emas, shaxsiy hisobingiz bo‘lsin.` : 'Avval Sozlamalarda Telegramingizni yozing.'))); };
  /* step 011: what 1, 2 and 3 months cost. An empty field = that length is not offered */
  const priceForm = () => { if (!s.prices) return null; const sizes = s.prices.filter((p) => p.days === 30), I = {}, was2 = {}, clean = (v) => v.replace(/so.?m\s*$/i, '').replace(/[\s\u00a0]/g, ''), e2 = h('div', { class: 'err', id: 'prErr', role: 'alert' }), go = h('button', { class: 'btn block', type: 'submit', id: 'prSave' }, 'Narxlarni saqlash'), nice = (n) => (n ? som(n).replace(/\u00a0so‘m$/, '') : '');
    const val = (id) => { const x = s.prices.find((p) => p.id === id); return x && x.active ? nice(x.price) : ''; };
    const box = (z, n) => { const id = n > 1 ? `${z.id}-${n}` : z.id; I[id] = h('input', { class: 'inp num', id: 'pr-' + id, inputmode: 'numeric', value: val(id), placeholder: '—', 'aria-label': `${z.title}, ${n} oy` }); was2[id] = val(id); return h('label', null, h('span', null, `${n} oy`), I[id]); };
    return h('form', { class: 'card', id: 'prForm', novalidate: true, onsubmit: async (e) => { e.preventDefault(); e2.textContent = ''; const set = {}, odd = Object.keys(I).find((id) => !/^\d*$/.test(clean(I[id].value))); if (odd) { e2.textContent = `Narxni faqat raqam bilan yozing: ${I[odd].value}`; I[odd].focus(); M.snd('no'); return; } for (const id in I) { const n = num(I[id].value); if (nice(n) !== nice(num(was2[id]))) set[id] = n || null; }
        if (!Object.keys(set).length) { M.toast('O‘zgarish yo‘q'); return; } const v = (z, n) => num(I[n > 1 ? `${z.id}-${n}` : z.id].value);
        for (const z of sizes) { const one = v(z, 1), bad = (t) => { e2.textContent = `${z.title}: ${t}`; M.snd('no'); }; if (one < 1000) return bad('1 oylik narx kerak.'); let last = one, ln = 1; for (const n of [2, 3]) { const x = v(z, n); if (!x) continue; if (x <= last) return bad(`${n} oy ${ln} oydan qimmatroq bo‘lsin.`); const top = n === 3 && v(z, 2) ? Math.min(one * 3, v(z, 2) + one) : one * n; if (x > top) return bad(`${n} oy ko‘pi bilan ${som(top)} bo‘lsin, aks holda bo‘lib to‘lash arzonroq.`); last = x; ln = n; }
          for (const n of [1, 2, 3]) { const less = sizes.filter((y) => y.max < z.max && v(y, n) >= v(z, n) && v(z, n)); if (less.length) return bad(`${n} oylik narx ${less[0].title} narxidan qimmatroq bo‘lsin.`); } }
        const far = Object.keys(set).filter((id) => { const a = num(was2[id]), b = set[id]; return a && b && (b > a * 2 || b < a / 2); }); if (far.length && !(await M.confirm(far.map((id) => `${was2[id]} → ${nice(set[id])} so‘m`).join(', '), 'To‘g‘ri', false, 'Narx keskin o‘zgaradi'))) return;
        M.busy(go, true, ''); try { s = await call('o_prices', { p_set: set }); for (const id in I) { was2[id] = val(id); I[id].value = was2[id]; } news(); M.toast('Saqlandi', 'ok'); } catch (x) { e2.textContent = M.msgOf(x); M.snd('no'); } M.busy(go, false, 'Narxlarni saqlash'); } },
      h('h2', null, 'Narxlar, so‘m'), sizes.map((z) => h('div', { class: 'prt', role: 'group', 'aria-label': z.title }, h('b', null, z.title), [1, 2, 3].map((n) => box(z, n)))), h('p', { class: 'small muted' }, 'Bo‘sh joy: bu muddat sotilmaydi. Berilgan buyurtmalar narxi o‘zgarmaydi.'), e2, go); };
  const form = h('form', { class: 'card', id: 'svForm', novalidate: true, onsubmit: async (e) => { e.preventDefault(); err.textContent = ''; const p = {}; for (const k in F) if (F[k].value.trim() !== was[k].trim()) p[k] = F[k].value.trim(); if (!Object.keys(p).length) { M.toast('O‘zgarish yo‘q'); return; }
      if (p.server_hash && !/^[0-9a-f]{64}$/i.test(p.server_hash)) { err.textContent = 'Server kalitining tekshiruv qiymati 64 ta belgi: 0–9 va a–f.'; return; } if (p.pay_url && !/^https:\/\//.test(p.pay_url)) { err.textContent = M.MSG.bad_url; return; }
      const more = ends(Object.assign({}, s, p, { server: s.server || !!p.server_hash })); if (more && !(await M.confirm(more.trim(), 'Saqlash', true, 'To‘lov ochiladi'))) return;
      M.busy(save, true, ''); try { s = await call('o_sale_set', { p_set: p }); for (const k in F) { if (k === 'server_hash' || k === 'owner_tg') { F[k].value = ''; if (p[k]) F[k].placeholder = 'kiritilgan'; } else F[k].value = s[k] == null ? '' : String(s[k]); was[k] = F[k].value; } news(); M.toast('Saqlandi', 'ok'); drawTop(); } catch (x) { err.textContent = M.msgOf(x); M.snd('no'); } M.busy(save, false, 'Saqlash'); } },
    h('h2', null, 'To‘lov va bot'), field('Sotuvchi', F.seller, 'Ustozga to‘lov yonida ko‘rinadi.'), 'chat' in s ? chatRow() : null, field('O‘tkazma uchun ma’lumot', F.pay_text), field('Rasmiy to‘lov havolasi', F.pay_url, 'Click bo‘lsa: https://my.click.uz/services/pay?service_id=…&merchant_id=…'), field('Telegram bot', F.bot, 'Ustozning telefon raqamini tasdiqlaydi.'),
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
    h('section', { class: 'card tchs', id: 'svTeachers' }, h('h2', null, 'Ustozlar'), d.list.length ? d.list.map(row) : h('p', { class: 'muted' }, 'Hozircha faqat siz. Yangi kabinetlar shu yerda chiqadi.')), priceForm(), form,
    d.log.length ? h('details', { class: 'card more-d', id: 'svLog' }, h('summary', null, 'Oxirgi o‘zgarishlar'), h('ul', { class: 'slog' }, d.log.map((l) => h('li', null, h('span', { style: ANY }, l.what === 'settings' && l.data && 'open' in l.data ? KEY.open(l) : l.what === 'refunded' && l.data.why === 'click_cancelled' ? 'Click pulni qaytargan' : WHAT[l.what] || l.what, name(l) ? `: ${name(l)}` : '', l.data && l.data.amount ? `, ${som(l.data.amount)}` : '', l.data && l.data.click ? `, Click № ${l.data.click}` : '', l.what === 'add_days' ? `: ${l.data.days} kun, ${l.data.n} ta kabinet. ${l.data.why || ''}` : l.data && l.data.uncovered ? `. Keyingi tarifda ${som(l.data.uncovered)} chegirma qoplanmay qoldi` : ''), h('small', null, `${day(l.at)}, ${M.fmtTime(l.at)}`))))) : null);
  drawTop();
}
/* has the owner dealt with this order already? The money is written down as «to give back», or was given back after her word. «Savdo» names no order beside a payment: when it was written (the log, else its day) tells whether it can be for this one */
const dealt = (d, t) => { const o = t.order, x = (t.orders || []).find((k) => k.id === o.id), ms = (v) => +new Date(v);      // x is missing when money for this very order was given back
  return (t.pays || []).some((y) => { const l = (d.log || []).find((k) => k.data && k.data.payment === y.id && (k.what === 'to_refund' || k.what === 'booked')), w = ms(l ? l.at : y.at + 'T23:59:59+05:00');
    return y.state === 'to_refund' ? !x || w >= ms(x.at) : y.state === 'refunded' && !x && (!l || w >= ms(o.said)); }); };
/* on the owner's overview: somebody says «To‘ladim». Asked beside the page, which waits for it only a moment (box.come); works with 008 alone */
M.paidSay = () => {
  if (!eight() || M.demo || !(S.tme && S.tme.owner)) return null; const box = h('div');
  box.come = call('o_sales').then((d) => { const l = d.list.filter((t) => t.order && t.order.said && !dealt(d, t)); if (!l.length) return;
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
/* a stolen or passed on Telegram account opens the class no more. Only for those who sign in that way (from step 010 on also a class that came by a link). Once it is cut, a new link is the next step; at: the row of «Ustozlar», where the link is made */
const cutSay = (t, at) => { const say = 'Uzilgan: yangi havola bering', small = h('p', { class: 'small muted center', style: 'margin:0' }, 'Bergan bo‘lsangiz, qayta kerak emas.');
  return !t.cut || !t.active ? h('p', { class: 'small muted center', id: 'tCut', style: 'margin:0' }, 'Telefon va Telegram uzilgan.') : at ? h('div', { class: 'center', id: 'tCut' }, h('b', null, say), small) : h('div', { class: 'stack' }, h('a', { class: 'btn ghost block', id: 'tCut', href: '#/t/ustozlar/' + t.id }, say, icon('next', 's')), small); };
M.unlinkBtn = (t, at) => (!eight() || !t || (t.source !== 'self' && !t.linked && !t.cut) ? null : !t.linked ? cutSay(t, at) : h('button', { class: 'btn ghost block', type: 'button', id: 'tUnlink', onclick: async () => {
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
  return st.owner ? null : M.paying() ? card('myPlan', '#/t/obuna', 'calendar', 'Obuna', lineOf(M.paying())[1]) : null; };

M.on(/^boshlash$/, () => viewJoin('new')); M.on(/^tiklash$/, () => viewJoin('reset'));
M.on(/^t\/obuna$/, viewPlan, 'teacher'); M.on(/^t\/ulash$/, viewLink, 'teacher'); M.on(/^t\/savdo$/, viewSale, 'teacher'); M.on(/^t\/savdo\/(\d+)$/, viewSaleOne, 'teacher');
})();
/* DEMO-LAW · #/narxlar: the page that sells, only while the sale is open. Short address to send: …/demo-law/narxlar (web/narxlar.html).
   Nothing here is made up: prices, days and savings are reckoned from the plans of today, the screens are real. What stands in «Nima ochiladi» is what other teachers may give now:
   when the owner opens more mocks to them, change INSIDE too. */
(function () {
'use strict';
const { h, fill, icon, S } = M;
const INSIDE = '6 ta mock test, har birida 45 ta savol';      // open to them since 1 Jan 2027: mock-1, 2, 3, 6, 7, 8; in the free 14 days only mock-1
const CHECKED = false;      // true only when a law teacher has approved all of them

const span = (p) => Math.round(p.days / 30), plain = (n) => M.som(n).replace(/\u00a0/g, ' ');
const hello = (more) => `Assalomu alaykum! ${(S.info && S.info.brand) || 'DEMO-LAW'}’da ustoz kabineti ochmoqchiman.\n${more}\nAvval 14 kun bepul sinab ko‘raman.\nIsmim: `;

/* what a button does: a teacher who is signed in goes to the own plans; with a bot everybody signs up alone; otherwise the owner's Telegram opens with the wish already written */
function door(label, wish, cls, id) {
  if (M.tTok()) return h('a', { class: cls, id, href: '#/t/obuna' }, 'Tarifimni ochish');
  if (M.canJoin()) return h('a', { class: cls, id, href: '#/boshlash' }, label);
  const o = M.askTeacher(label, hello(wish)); return o ? h('a', { class: cls, id, href: o.href, target: o.target, rel: o.rel }, o.t) : null;
}

/* the plans: one question as in the exam, three answers */
function plans(list) {
  const lens = [...new Set(list.map(span))].sort((a, b) => a - b), box = h('div', { class: 'nx-plans', id: 'nxPlans' }), one = (p) => list.find((x) => x.max === p.max && span(x) === 1);
  const off = (n) => Math.max(0, ...list.filter((p) => span(p) === n && one(p)).map((p) => Math.floor((1 - p.price / (one(p).price * n)) * 100)));
  const draw = (n) => fill(box, list.filter((p) => span(p) === n).sort((a, b) => a.max - b.max).map((p) => { const o = one(p), less = o ? o.price * n - p.price : 0;
    return h('article', { class: 'nx-plan', 'data-plan': p.id }, h('h3', null, p.title), h('p', { class: 'nx-sum num' }, M.som(p.price)), h('p', { class: 'nx-per' }, n > 1 ? `${p.days} kun, oyiga ${M.som(Math.round(p.price / n))}` : `${p.days} kun`),
      n > 1 && less > 0 ? h('p', { class: 'nx-less num' }, `${M.som(less)} tejaysiz`) : null, door('Shu tarifni tanlash', `Tarif: ${p.title}, ${n} oy (${plain(p.price)})`, 'btn block big')); }));
  const pick = h('div', { class: 'nx-pick', role: 'radiogroup', 'aria-label': 'Necha oyga' }, lens.map((n, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': i ? 'false' : 'true', tabindex: i ? '-1' : '0', 'data-n': n,
    onclick: (e) => { for (const b of pick.children) { const on = b === e.currentTarget; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; } draw(n); },
    onkeydown: (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = pick.children[(i + d + lens.length) % lens.length]; b.focus(); b.click(); } },
  h('i', { 'aria-hidden': 'true' }, 'ABCDEF'[i]), h('b', null, `${n} oy`), off(n) ? h('span', null, `${off(n)}% gacha arzon`) : null)));
  draw(lens[0]); return [lens.length > 1 ? h('p', { class: 'nx-ask' }, 'Necha oyga olasiz?') : null, lens.length > 1 ? pick : null, box];
}

const feature = (src, alt, title, text, cls) => h('article', { class: 'nx-f ' + (cls || '') }, h('div', { class: 'nx-pic' }, h('img', { src, alt, loading: 'lazy' })), h('h3', null, title), h('p', null, text));
const qa = (q, ...a) => h('details', { class: 'nx-q' }, h('summary', null, q), h('p', null, a));

async function viewPrices() {
  const sale = M.sale(); if (!sale || !(sale.plans || []).length) { location.replace('#/ustozlar'); return; }
  const F = M.front, more = M.askTeacher('Telegramda yozish', hello('O‘quvchilarim 60 nafardan ko‘p: ').replace('\nAvval 14 kun bepul sinab ko‘raman.', '')), top = Math.max(...sale.plans.map((p) => p.max));
  const lp = F.blank('lp-n', `${(S.info && S.info.brand) || 'DEMO-LAW'} — narxlar`, [['#tariflar', 'Tariflar'], ['#imkon', 'Nima ochiladi'], ['#savollar', 'Savollar'], ['#/ustozlar', 'Ustozlar uchun']], 't');
  lp.append(h('div', { class: 'lp-band' }, h('section', { class: 'lp-sec lp-hero nx-hero' }, h('div', null, h('h1', null, 'Test varaqlarini qo‘lda tekshirmang'),
    h('p', { class: 'lead' }, 'Telefon kamerasini tuting: 1–35-javoblar shu zahoti tekshiriladi. Yozma javoblarni siz tasdiqlaysiz.'),
    h('div', { class: 'cta2' }, door('14 kun bepul sinash', 'Tarifni keyin tanlayman.', 'btn big gold', 'nxTry'), h('a', { class: 'btn big line-w', href: '#/namuna' }, 'Namuna sinfni ko‘rish')),
    M.tTok() ? null : h('p', { class: 'who' }, 'Karta so‘ralmaydi.')),
  h('div', { class: 'nx-show', 'aria-hidden': 'true' }, h('img', { class: 'lap', src: 'img/teacher-results-d.webp', alt: '' }), h('img', { class: 'ph', src: 'img/teacher-camera-m.webp', alt: '' })))));
  lp.append(h('section', { class: 'lp-sec', id: 'tariflar' }, h('h2', null, 'Narx faqat o‘quvchilar soniga bog‘liq'), plans(sale.plans),
    more ? h('p', { class: 'more' }, `${top} nafardan ko‘pmi? Narxni kelishamiz: `, h('a', { href: more.href, target: more.target, rel: more.rel }, more.t)) : null));
  lp.append(h('section', { class: 'lp-sec', id: 'imkon' }, h('h2', null, 'Tariflarning ichi bir xil'), h('div', { class: 'nx-fs' },
    feature('img/teacher-camera-m.webp', 'Telefon javoblar varaqasini tekshirmoqda', 'O‘z testingizni tekshirasiz', 'Kalitni kiritasiz, varaqani chop etasiz, telefon tekshiradi. Testlar soni cheklanmagan.', 'nx-own'),
    feature('img/teacher-results-d.webp', 'Natijalar jadvali', 'Natijalar bitta jadvalda', 'Kim nechta topdi, qaysi bo‘limda qiynaldi: o‘zi hisoblanadi.', 'nx-tab'),
    feature('img/sertifikat.webp', 'O‘quvchining sertifikati', 'O‘quvchiga sertifikat', 'Topshiriqni tugatgan o‘quvchi uni telefoniga yuklab oladi. Bu davlat sertifikati emas.', 'nx-cert')),
  h('p', { class: 'more', id: 'nxInside' }, h('b', null, INSIDE), ` ham ichida: ekranda yoki qog‘ozda, 90 daqiqa. Bepul 14 kunda Mock test 1 ochiq.${CHECKED ? '' : ' Savollarini huquqshunos hali tasdiqlamagan.'}`)));
  lp.append(h('section', { class: 'lp-sec' }, h('h2', null, 'Boshlash uch qadam'), h('ol', { class: 'nx-steps' },
    (M.canJoin() ? ['Telefon raqamingiz bilan ro‘yxatdan o‘tasiz.', 'O‘zingizga parol qo‘yasiz.'] : ['Telegramda yozasiz, sizga shaxsiy havola keladi.', 'Havolani ochib, parol qo‘yasiz.']).concat('O‘quvchilaringizni qo‘shasiz: ularga ID va parol yetarli.').map((t) => h('li', null, t)))));
  lp.append(h('section', { class: 'lp-sec', id: 'savollar' }, h('h2', null, 'Savollar'), h('div', { class: 'nx-qs' },
    qa('Qanday to‘layman?', 'Kabinetda tarifni tanlaysiz va to‘lov ma’lumotini olasiz. To‘lov tasdiqlangach muddat qo‘shiladi. Pul hech qachon avtomatik yechilmaydi.'),
    qa('14 kundan keyin nima bo‘ladi?', 'Davom etsangiz, tarif tanlaysiz. To‘lamasangiz, natijalar ko‘rinib turadi, lekin yangi topshiriq va yangi qog‘oz test yopiladi.'),
    qa('O‘quvchilar ham to‘laydimi?', 'Yo‘q, faqat ustoz to‘laydi.'),
    qa('Pulni qaytarib olsam bo‘ladimi?', 'Birinchi to‘lovdan keyin 7 kun ichida, ', h('a', { href: '#/oferta' }, 'oferta'), 'dagi shart bilan.'))));
  lp.append(h('section', { class: 'lp-sec join' }, h('div', { class: 'lp-cta-band' }, h('div', null, h('h2', null, 'Birinchi varaqani bugun tekshiring'), h('p', null, '14 kun bepul, 60 nafargacha o‘quvchi.')), h('div', { class: 'row' }, door('14 kun bepul sinash', 'Tarifni keyin tanlayman.', 'btn big gold')))),
    F.foot([['#/ustozlar', 'Ustozlar uchun'], ['#/oferta', 'Oferta'], ['#/maxfiylik', 'Maxfiylik']]));
}
M.on(/^narxlar$/, viewPrices);
})();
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
  const main = M.page({ title: M.isOwner() ? 'Materiallar' : 'Topshiriqlar', tabs: 'teacher', cls: 'wide' });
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
/* DEMO-LAW · paper tests: answer-sheet scanner (camera or photo), results, release, tests editor.
   Kept from version 1, restyled. The sheet reader runs in a worker (omr.js). */
(function () {
'use strict';
const { h, fill, icon, rpc, S, LS } = M;
const T = () => M.tTok();
const call = (fn, args = {}) => rpc(fn, Object.assign({ p_token: T() }, args));
const PPM_MIN = 3.0;
S.results = S.results || {};
const areaMax = (areas) => { const m = { 1: 0, 2: 0, 3: 0 }; for (const c of areas || '') m[c] = (m[c] || 0) + 1; return m; };
const score = (test, answers, open) => { const s = { mcq: 0, open_ok: 0, a1: 0, a2: 0, a3: 0 };
  for (let i = 0; i < 35; i++) if (answers[i] === test.key[i]) { s.mcq++; s['a' + test.areas[i]]++; }
  for (let i = 0; i < 10; i++) if (open[i] === 1 || open[i] === '1') { s.open_ok++; s['a' + test.areas[35 + i]]++; }
  s.total = s.mcq + s.open_ok; return s; };
const ranks = (rows) => { let last = null, r = 0; return rows.map((x, i) => { if (x.total !== last) { r = i + 1; last = x.total; } return r; }); };
async function loadTeacher(force) {
  if (!force && !M.demo && S.tests && S.students) return;
  const [tests, students] = await Promise.all([call('t_tests'), call('t_students')]); S.tests = tests; S.students = students;
}
async function loadResults(id, force) { if (!force && !M.demo && S.results[id]) return S.results[id]; S.results[id] = await call('t_results', { p_test: id }); return S.results[id]; }
const curTest = () => { const id = LS.get('test'); return (S.tests || []).find((t) => t.id === id) || (S.tests || [])[0] || null; };
const subnav = (cur) => h('div', { class: 'seg', style: 'margin-bottom:14px' }, [['t/qogoz', 'Natijalar'], ['t/skaner', 'Tekshirish'], ['t/testlar', 'Testlar']].map(([p, l]) => h('button', { class: cur === p ? 'on' : '', onclick: () => { location.hash = '#/' + p; } }, l)));
const page = (cur, title) => { const main = M.page({ title, tabs: 'teacher' }); if (!M.demo) main.append(subnav(cur)); return main; };

/* no paper test yet: the ready Mock test 1 first (its key is filled in there), an own key typed by hand second. Only what this teacher may do now */
async function noTest() {
  if (M.invited()) await M.planReady();
  const box = (...x) => h('div', { class: 'card empty', id: 'noTest' }, icon('doc'), h('h3', null, 'Hali test yo‘q'), x);
  if (M.readOnly()) return box(h('p', null, 'Kabinet faqat o‘qish uchun ochiq.'), h('a', { class: 'btn', href: '#/t/obuna' }, 'Obuna sahifasi'));
  const ready = (await call('t_materials').catch(() => [])).some((x) => x.id === 'mock-1' && x.give !== false);
  return box(ready ? [h('p', null, 'Kalit tayyor, javoblarni kiritish shart emas.'), h('a', { class: 'btn block', id: 'readyTest', href: '#/t/material/mock-1' }, 'Mock test 1 dan yaratish')] : h('p', null, 'Tekshirish uchun javoblar kaliti kerak.'),
    h('button', { class: 'btn block' + (ready ? ' ghost' : ''), id: 'newTest', style: 'margin-top:10px', onclick: () => testEditor(null) }, 'O‘z testim (kalitni o‘zim kiritaman)'));
}

/* ------------------------------------------------------------ worker + camera */
const OMRW = {
  w: null, seq: 0, pend: new Map(),
  init() { if (this.w) return; this.w = new Worker('worker.js?v=3a3a4d328d');
    this.w.onmessage = (e) => { const m = e.data, p = this.pend.get(m.id); if (!p) return; this.pend.delete(m.id); m.error ? p.rej(new Error(m.error)) : p.res(m); };
    this.w.onerror = () => { for (const p of this.pend.values()) p.rej(new Error('worker')); this.pend.clear(); this.w.terminate(); this.w = null; }; },   // could not be loaded: the next photo starts a new one
  call(type, g, w, hh) { this.init(); const id = ++this.seq; return new Promise((res, rej) => { this.pend.set(id, { res, rej }); this.w.postMessage({ type, id, w, h: hh, buf: g.buffer }, [g.buffer]); }); },
};
function toGray(img, w, hh) { const d = img.data, g = new Uint8Array(w * hh); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return g; }
const work = document.createElement('canvas');
function grabFrom(src, sw, sh, maxSide) {
  const sc = Math.min(1, maxSide / Math.max(sw, sh)), w = Math.round(sw * sc), hh = Math.round(sh * sc);
  work.width = w; work.height = hh; const ctx = work.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0, w, hh); return { g: toGray(ctx.getImageData(0, 0, w, hh), w, hh), w, h: hh, sc };
}
const Cam = {
  st: null, video: null, ov: null, say: null, timer: null, busy: false, hist: [], needClear: false, paused: false, onShot: null, lastC: null,
  async start(video, ov, say, onShot) {
    this.video = video; this.ov = ov; this.say = say; this.onShot = onShot; this.hist = []; this.needClear = false; this.paused = false;
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
    this.st = st; video.srcObject = st; video.setAttribute('playsinline', ''); video.muted = true;
    await video.play().catch(() => {});
    try { const tr = st.getVideoTracks()[0], caps = tr.getCapabilities ? tr.getCapabilities() : {}; if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
    this.loop();
  },
  stop() { clearTimeout(this.timer); this.timer = null; if (this.st) this.st.getTracks().forEach((t) => t.stop()); this.st = null; if (this.video) this.video.srcObject = null; },
  on() { return !!this.st; },
  async loop() {
    if (!this.st) return; const v = this.video;
    if (!this.paused && !this.busy && v.videoWidth) {
      this.busy = true;
      try { const fr = grabFrom(v, v.videoWidth, v.videoHeight, 960); const r = await OMRW.call('preview', fr.g, fr.w, fr.h); if (!this.paused) { this.draw(r, fr); this.decide(r, fr); } } catch (e) { console.warn(e); }
      this.busy = false;
    }
    if (this.st) this.timer = setTimeout(() => this.loop(), 160);
  },
  draw(r, fr) {
    const c = this.ov, W = c.clientWidth, H = c.clientHeight; if (!W) return;
    const dpr = window.devicePixelRatio || 1; c.width = W * dpr; c.height = H * dpr;
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!r.found) return;
    const k = W / fr.w; ctx.lineWidth = 4; ctx.strokeStyle = '#2FBF8A'; ctx.fillStyle = 'rgba(47,191,138,.14)';
    ctx.beginPath(); r.q.forEach((p, i) => (i ? ctx.lineTo(p[0] * k, p[1] * k) : ctx.moveTo(p[0] * k, p[1] * k))); ctx.closePath(); ctx.fill(); ctx.stroke();
  },
  decide(r, fr) {
    if (!r.found) { this.hist = []; this.needClear = false; this.say('Varaqni ramkaga joylang — 4 ta qora burchak ko‘rinsin'); return; }
    const v = this.video, capSc = Math.min(1, 2600 / Math.max(v.videoWidth, v.videoHeight)), ppm = r.ppm / fr.sc * capSc;
    const c = [(r.q[0][0] + r.q[2][0]) / 2 / fr.w, (r.q[0][1] + r.q[2][1]) / 2 / fr.h];
    if (this.needClear) { if (this.lastC && Math.hypot(c[0] - this.lastC[0], c[1] - this.lastC[1]) > 0.22) this.needClear = false; else { this.say('Keyingi varaqni qo‘ying (yoki «Suratga olish»)'); return; } }
    if (ppm < PPM_MIN * 1.08) { this.hist = []; this.say('Telefonni varaqqa yaqinroq tuting'); return; }
    this.hist.push(r.q.map((p) => [p[0] / fr.w, p[1] / fr.h])); if (this.hist.length > 3) this.hist.shift();
    const steady = this.hist.length === 3 && this.hist.every((q, i) => i === 0 || q.every((p, j) => Math.hypot(p[0] - this.hist[i - 1][j][0], p[1] - this.hist[i - 1][j][1]) < 0.012));
    if (steady) { this.say('Ushlab turing…', true); this.lastC = c; this.shoot(); } else this.say('Varaq topildi — qimirlatmang', true);
  },
  shoot() { if (!this.st) return; this.paused = true; this.hist = []; const v = this.video, fr = grabFrom(v, v.videoWidth, v.videoHeight, 2600); const ctx = this.ov.getContext('2d'); ctx.clearRect(0, 0, this.ov.width, this.ov.height); this.onShot(fr); },
  resume(needClear) { this.paused = false; this.needClear = !!needClear; this.hist = []; },
};
const prevStop = M.stopAll; M.stopAll = () => { Cam.stop(); if (prevStop) prevStop(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && Cam.on()) { Cam.stop(); if (location.hash === '#/t/skaner') M.route(true); } });
async function fileToFrame(file) {
  let src, W, H;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); W = src.width; H = src.height; }
  catch (e) { src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Rasmni ochib bo‘lmadi')); im.src = URL.createObjectURL(file); }); W = src.naturalWidth; H = src.naturalHeight; }
  return grabFrom(src, W, H, 2600);
}
function cropCanvas(res, box, pad = 1.2) {
  const { PW, PH, S: s } = res, rect = res.rectArr;
  const x0 = Math.max(0, Math.floor((box[0] - pad) * s)), y0 = Math.max(0, Math.floor((box[1] - pad) * s)), x1 = Math.min(PW, Math.ceil((box[2] + pad) * s)), y1 = Math.min(PH, Math.ceil((box[3] + pad) * s));
  const w = x1 - x0, hh = y1 - y0, c = h('canvas', { class: 'crop' }); c.width = w; c.height = hh;
  const vals = []; for (let y = 0; y < hh; y += 2) for (let x = 0; x < w; x += 2) vals.push(rect[(y0 + y) * PW + x0 + x]);
  vals.sort((a, b) => a - b); const lo = vals[Math.floor(vals.length * 0.01)] || 0, hi = Math.max(lo + 40, vals[Math.floor(vals.length * 0.92)] || 255);
  const ctx = c.getContext('2d'), im = ctx.createImageData(w, hh);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { let v = (rect[(y0 + y) * PW + x0 + x] - lo) * 255 / (hi - lo); v = v < 0 ? 0 : v > 255 ? 255 : v; const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  ctx.putImageData(im, 0, 0); return c;
}

/* ------------------------------------------------------------ scanner page */
async function viewScan() {
  const main = page('t/skaner', 'Qog‘oz test');
  await loadTeacher();
  if (!S.tests.length) { main.append(await noTest()); return; }
  let test = curTest();
  const qBox = h('div');
  const waiting = () => M.Q.mine('t_result_save');
  const bad = (x) => h('div', { class: 'queue' }, h('span', { class: 'grow' }, h('b', null, `ID ${x.args.p_student}`), ` varaqasi saqlanmadi: ${M.msgOf(x.err)}`), h('button', { class: 'link', onclick: async () => { if (await M.confirm(`ID ${x.args.p_student} varaqasining natijasi bu qurilmadan o‘chirilsinmi?`, 'O‘chirish', true)) { M.Q.del(x.qid); showQueue(); } } }, 'O‘chirish'));
  const others = () => { const me = M.who('t'), n = me ? M.Q.all().filter((x) => x.fn === 't_result_save' && x.who !== me).length : 0; return n ? h('p', { class: 'small muted others' }, `Bu qurilmada boshqa ustozning ${n} ta varaqasi turibdi. U kirganda yuboriladi.`) : null; };
  const showQueue = () => { const l = waiting(), n = l.filter((x) => !x.err).length; fill(qBox, others(), l.filter((x) => x.err).map(bad), n ? h('div', { class: 'queue' }, h('span', { class: 'grow' }, `${n} ta natija hali yuborilmagan. Ular shu qurilmada saqlanib turibdi.`),
    h('button', { class: 'btn sm', onclick: async () => { const k = await M.Q.flush(); S.results = {}; const left = waiting().some((x) => !x.err); M.toast(k ? `${k} ta yuborildi` : !left ? 'Hammasi yuborilgan' : 'Hozircha yuborilmadi. Birozdan so‘ng yana urinib ko‘ring.', k || !left ? 'ok' : 'bad'); showQueue(); updCount(); } }, 'Yuborish')) : null); };
  const count = h('span', { class: 'badge' });
  const updCount = async () => { try { const r = await loadResults(test.id); count.textContent = `Tekshirilgan: ${r.length}`; } catch (e) { count.textContent = ''; } };
  const sent = () => { if (!qBox.isConnected) { window.removeEventListener('demolaw-sent', sent); return; } S.results = {}; showQueue(); updCount(); }; window.addEventListener('demolaw-sent', sent);   // sent by itself: the line goes away
  const sel = h('select', { class: 'inp', id: 'testSel', onchange: () => { LS.set('test', sel.value); test = curTest(); updCount(); } }, S.tests.map((t) => h('option', { value: t.id, selected: t.id === test.id }, `${t.title} (${M.fmtDate(t.date)})`)));
  const video = h('video', { muted: true, autoplay: true, playsinline: true }), ov = h('canvas', { class: 'ov' }), msg = h('div', { class: 'scanmsg' }, 'Kamera yoqilmoqda…');
  const wrap = h('div', { class: 'scanwrap hidden' }, video, ov, msg);
  const say = (t, good) => { msg.textContent = t; msg.classList.toggle('go', !!good); };
  const file = h('input', { type: 'file', accept: 'image/*', class: 'hidden', id: 'fileIn' });
  const bCam = h('button', { class: 'btn block big', id: 'camBtn' }, icon('cam', 's'), 'Kamera bilan tekshirish');
  const bShot = h('button', { class: 'btn gold grow hidden', id: 'shotBtn' }, 'Suratga olish'), bStop = h('button', { class: 'btn ghost hidden', id: 'stopBtn' }, 'To‘xtatish');
  const bFile = h('button', { class: 'btn ghost block big', id: 'fileBtn', onclick: () => file.click() }, icon('img', 's'), 'Rasm orqali tekshirish');
  main.append(qBox, h('div', { class: 'card' }, h('div', { class: 'row between', style: 'margin-bottom:8px' }, h('h3', { style: 'margin:0' }, 'Varaqlarni tekshirish'), count),
      h('label', { class: 'field', style: 'margin-bottom:0' }, h('span', null, 'Qaysi test?'), sel)),
    wrap, h('div', { class: 'row', style: 'margin-bottom:10px' }, bShot, bStop), bCam, h('div', { style: 'height:10px' }), bFile, file,
    h('div', { class: 'card small muted', style: 'margin-top:14px' }, h('b', null, 'Maslahat: '), 'varaqni tekis stolga qo‘ying, yorug‘ joyda, telefonni varaq ustida ushlang — 4 ta qora burchak ekranda ko‘rinsin. Varaq topilgach, ilova o‘zi suratga oladi.',
      h('div', { style: 'margin-top:8px' }, h('a', { href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, 'Javoblar varaqasini yuklab olish (PDF, A4)'))));
  showQueue(); updCount();
  const camUi = (on) => { wrap.classList.toggle('hidden', !on); bShot.classList.toggle('hidden', !on); bStop.classList.toggle('hidden', !on); bCam.classList.toggle('hidden', on); };
  const process = async (fr, fromCam) => {
    const wait = M.modal({ title: 'O‘qilmoqda…', body: h('div', { class: 'center', style: 'padding:24px' }, h('span', { class: 'spin dark' }), h('p', { class: 'muted' }, 'Varaq o‘qilmoqda, bir necha soniya…')) });
    let res;
    try { res = await OMRW.call('analyze', fr.g, fr.w, fr.h); } catch (e) { wait.close(); M.toast('Varaqni o‘qib bo‘lmadi: ' + e.message, 'bad'); if (fromCam) Cam.resume(false); return; }
    wait.close();
    review(res, test, (outcome) => { if (outcome === 'saved') { updCount(); showQueue(); } if (fromCam && Cam.on()) Cam.resume(outcome === 'saved'); });
  };
  bCam.onclick = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { M.toast('Bu brauzerda kamera ishlamaydi — «Rasm orqali tekshirish»dan foydalaning.', 'bad'); return; }
    camUi(true); say('Kamera yoqilmoqda…');
    try { await Cam.start(video, ov, say, (fr) => process(fr, true)); } catch (e) { camUi(false); M.toast('Kamerani ochib bo‘lmadi. Brauzerga kameraga ruxsat bering yoki rasm yuklang.', 'bad'); }
  };
  bStop.onclick = () => { Cam.stop(); camUi(false); };
  bShot.onclick = () => { if (Cam.on()) Cam.shoot(); };
  file.onchange = async () => { const f = file.files && file.files[0]; file.value = ''; if (!f) return; try { const fr = await fileToFrame(f); process(fr, false); } catch (e) { M.toast(e.message || 'Rasmni ochib bo‘lmadi', 'bad'); } };
}
function review(res, test, done) {
  const fail = (title, text) => { const m = M.modal({ title, body: h('p', null, text), foot: h('button', { class: 'btn block', onclick: () => m.close() }, 'Qayta urinish'), onClose: () => done('retry') }); };
  if (!res.found) return fail('Varaq topilmadi', 'Javoblar varaqasi topilmadi. Varaqning 4 ta qora burchagi suratda to‘liq ko‘rinishi kerak.');
  if (res.far) return fail('Varaq juda kichik', 'Varaq suratda juda kichik chiqdi. Telefonni yaqinroq tuting yoki suratni sifatliroq oling.');
  if (!res.dec.aligned) return fail('Varaqni aniq o‘qib bo‘lmadi', 'Varaq bukilgan yoki surat xira. Varaqni tekis stolga qo‘yib, yorug‘ joyda qayta suratga oling.');
  res.rectArr = new Uint8Array(res.rect);
  const d = res.dec;
  const ans = d.answers.map((a) => a || '-'), flag = d.flags.map((f) => f === 'multi' || f === 'faint' || f === 'blank'), edited = new Set();
  const open = d.open.map((o) => (o.blank ? 0 : null));
  const students = (S.students || []).filter((s) => s.active !== false);
  const byId = (id) => students.find((s) => s.id === id);
  const idRead = d.idDigits.map((x) => (/^\d$/.test(x) ? x : '?')).join('');
  let student = /^\d{5}$/.test(idRead) ? byId(idRead) : null;
  const sc = h('div', { class: 'sc' }), save = h('button', { class: 'btn', id: 'rvSave' }, 'Saqlash');
  const idShow = h('div', { class: 'idbox' }, d.idDigits.map((x, i) => h('span', { class: d.idFlags[i] && d.idFlags[i] !== '' ? 'flag' : '' }, /^\d$/.test(x) ? x : x === '*' ? '×' : '?')));
  const whoLine = h('div', { class: 'wl', id: 'rvWho' });
  const idIn = h('input', { class: 'inp num', inputmode: 'numeric', maxlength: '5', value: idRead.replace(/\?/g, ''), id: 'rvId', placeholder: 'ID' });
  const pick = h('select', { class: 'inp', id: 'rvPick' }, h('option', { value: '' }, '— ro‘yxatdan tanlang —'),
    M.groupsOf(students).map((g) => h('optgroup', { label: g || 'Guruhsiz' }, students.filter((s) => s.group === g).map((s) => h('option', { value: s.id }, `${s.name} (${s.id})`)))));
  const prev = () => (student && S.results[test.id] ? S.results[test.id].find((r) => r.id === student.id) : null);
  const showWho = () => {
    if (student) { const p = prev(); whoLine.className = 'wl ok'; fill(whoLine, '✓ ', student.name, student.group ? `, ${student.group}` : '', p ? h('div', { class: 'small', style: 'color:var(--warn);margin-top:4px' }, `Bu o‘quvchining natijasi bor (${p.total}/45). Saqlasangiz, yangisi bilan almashtiriladi.`) : null); pick.value = student.id; }
    else { whoLine.className = 'wl bad'; fill(whoLine, idRead.includes('?') ? '⚠ ID to‘liq o‘qilmadi. ID ni yozing yoki ro‘yxatdan tanlang.' : M.many() ? `⚠ ${idRead} ID sizning ro‘yxatingizda yo‘q. ID xato bo‘yalgan bo‘lsa, o‘quvchini tanlang. Varaqa boshqa ustozning o‘quvchisiniki bo‘lsa, saqlamang.` : `⚠ ${idRead} ID li o‘quvchi ro‘yxatda yo‘q. To‘g‘ri o‘quvchini tanlang.`); }
    upd();
  };
  idIn.oninput = () => { const v = idIn.value.replace(/\D/g, ''); idIn.value = v; student = v.length === 5 ? byId(v) || null : null; if (!student) pick.value = ''; showWho(); };
  pick.onchange = () => { student = byId(pick.value) || null; if (student) idIn.value = student.id; showWho(); };
  const grid = h('div', { class: 'agrid', id: 'rvGrid' }), cells = [];
  const paint = (i) => { const a = ans[i], k = test.key[i], c = cells[i];
    c.className = 'ac ' + (a === '-' || a === '*' ? 'none' : a === k ? 'ok' : 'bad') + (edited.has(i) ? ' edited' : flag[i] && a !== '-' ? ' flag' : a === '*' ? ' flag' : '');
    c.replaceChildren(h('small', null, i + 1), a === '-' ? '—' : a === '*' ? '×2' : a); };
  for (let i = 0; i < 35; i++) { const c = h('button', { class: 'ac', 'data-q': i + 1, onclick: (e) => pickAnswer(e.currentTarget, ans[i], (v) => { ans[i] = v; edited.add(i); paint(i); upd(); }) }); cells.push(c); grid.append(c); paint(i); }
  const nFlag = ans.filter((a, i) => a === '*' || (flag[i] && a !== '-')).length, nEmpty = ans.filter((a) => a === '-').length;
  const openBox = h('div');
  d.open.forEach((o, k) => {
    const yes = h('button', { class: 'y', 'aria-label': 'to‘g‘ri' }, '✓'), no = h('button', { class: 'n', 'aria-label': 'noto‘g‘ri' }, '✗');
    const set = (v) => { open[k] = v; yes.classList.toggle('on', v === 1); no.classList.toggle('on', v === 0); upd(); };
    yes.onclick = () => set(1); no.onclick = () => set(0); set(open[k]);
    openBox.append(h('div', { class: 'openrow', 'data-open': 36 + k }, h('div', { class: 'n' }, 36 + k),
      h('div', null, cropCanvas(res, o.r, 1.0), h('div', { class: 'keyl' }, 'Kalit: ', h('b', null, (test.open && test.open[k]) || '—'), o.blank ? h('span', { class: 'badge', style: 'margin-left:8px' }, 'bo‘sh') : null), h('div', { class: 'tick' }, yes, no))));
  });
  function upd() { const s = score(test, ans, open), undecided = open.filter((v) => v === null).length;
    sc.replaceChildren(h('b', null, `${s.total}/45`), h('br'), h('span', { class: 'muted' }, `test ${s.mcq}/35, yozma ${s.open_ok}/10` + (undecided ? `; ${undecided} ta yozma javob baholanmagan` : '')));
    save.disabled = !student || undecided > 0; }
  const m = M.modal({ title: test.title, full: true, onClose: () => done(m.saved ? 'saved' : 'closed'), body: [
      h('div', { class: 'card flat' }, h('h3', null, 'O‘quvchi'), h('div', { class: 'row', style: 'align-items:flex-start' }, h('div', null, h('div', { class: 'small muted' }, 'Varaqdan o‘qilgan ID'), idShow),
          h('div', { class: 'grow', style: 'min-width:150px' }, cropCanvas(res, res.dec.boxes.idBox, 1.5))),
        h('div', { style: 'margin:10px 0' }, cropCanvas(res, res.dec.boxes.nameBox, 1.0)), whoLine, h('div', { class: 'row', style: 'margin-top:10px' }, h('div', { style: 'width:110px' }, idIn), h('div', { class: 'grow' }, pick))),
      h('div', { class: 'card flat' }, h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, 'Test javoblari (1–35)'), nFlag ? h('span', { class: 'badge warn' }, `${nFlag} ta savolni tekshiring`) : null),
        h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:var(--ok-t)' }), 'to‘g‘ri'), h('span', null, h('i', { style: 'background:var(--red-t)' }), 'xato'), h('span', null, h('i', { style: 'background:var(--bg2)' }), `bo‘sh (${nEmpty})`),
          h('span', null, h('i', { style: 'box-shadow:inset 0 0 0 2px var(--warn)' }), 'aniq emas — bosib tuzating')), grid),
      h('div', { class: 'card flat' }, h('h3', null, 'Yozma javoblar (36–45)'), h('p', { class: 'small muted', style: 'margin-top:-4px' }, 'Har bir javobni ko‘rib ✓ yoki ✗ ni bosing. Bo‘sh kataklar avtomatik ✗.'), openBox)],
    foot: [sc, save] });
  m.el.querySelector('.mf').classList.add('scorebar');
  showWho();
  save.onclick = async () => {
    if (!student) return;
    const payload = { p_test: test.id, p_student: student.id, p_answers: ans.join(''), p_open: open.map((v) => (v ? '1' : '0')).join('') };
    M.busy(save, true, '');
    try {
      const out = await M.Q.send('t_result_save', payload, `${test.id}:${student.id}`);
      if (out.queued) { M.toast(M.notSent(out, 'telefonda '), 'bad'); m.saved = true; m.close(); return; }
      const r = out.r, list = S.results[test.id];
      if (list) { const row = { id: student.id, name: student.name, group: student.group, answers: payload.p_answers, open: payload.p_open, mcq: r.mcq, open_ok: r.open_ok, total: r.total, a1: r.a1, a2: r.a2, a3: r.a3 };
        const i = list.findIndex((x) => x.id === student.id); if (i >= 0) list[i] = row; else list.push(row); list.sort((a, b) => b.total - a.total || b.mcq - a.mcq); }
      M.snd('ok'); M.toast(`Saqlandi: ${student.name} — ${r.total}/45`, 'ok'); m.saved = true; m.close();
    } catch (e) { M.busy(save, false, 'Saqlash'); M.toast(M.msgOf(e), 'bad'); }
  };
}
function pickAnswer(anchor, cur, cb) {
  document.querySelectorAll('.pop').forEach((p) => p.remove());
  const pop = h('div', { class: 'pop', id: 'pop' });
  ['A', 'B', 'C', 'D', '-'].forEach((v) => pop.append(h('button', { class: v === cur ? 'on' : '', 'data-v': v, onclick: (e) => { e.stopPropagation(); cb(v); pop.remove(); } }, v === '-' ? '—' : v)));
  document.body.append(pop);
  const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + 'px'; pop.style.top = (r.top - ph - 8 > 8 ? r.top - ph - 8 : r.bottom + 8) + 'px';
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!pop.contains(ev.target)) { pop.remove(); document.removeEventListener('click', off, true); } }, true), 0);
}

/* ------------------------------------------------------------ results */
async function viewResults() {
  const main = page('t/qogoz', 'Qog‘oz test');
  await loadTeacher();
  if (!S.tests.length) { main.append(await noTest()); return; }
  let test = curTest();
  const body = h('div');
  const sel = h('select', { class: 'inp', id: 'resSel', onchange: () => { LS.set('test', sel.value); test = curTest(); draw(true); } }, S.tests.map((t) => h('option', { value: t.id, selected: t.id === test.id }, `${t.title} (${M.fmtDate(t.date)})`)));
  main.append(h('div', { class: 'card' }, h('label', { class: 'field', style: 'margin:0' }, h('span', null, 'Test'), sel)), body);
  let group = LS.get('grp') || '';
  async function draw(force) {
    M.loading(body);
    const rows = await loadResults(test.id, force), mx = areaMax(test.areas);
    const groups = [...new Set(rows.map((r) => r.group))].sort(); if (group && !groups.includes(group)) group = '';
    const shown = rows.filter((r) => !group || r.group === group), rk = ranks(shown);
    const avg = shown.length ? (shown.reduce((s, r) => s + r.total, 0) / shown.length).toFixed(1) : '—', best = shown.length ? shown[0].total : '—';
    const rel = h('input', { type: 'checkbox', checked: test.released, id: 'relSw' }), key = h('input', { type: 'checkbox', checked: test.show_key, id: 'keySw' });
    const setRel = async (on, showKey) => {
      try { const r = await call('t_release', { p_id: test.id, p_on: on, p_show_key: showKey }); test.released = r.released; test.show_key = r.show_key;
        M.toast(on === null ? (r.show_key ? 'To‘g‘ri javoblar ko‘rsatiladi' : 'To‘g‘ri javoblar yashirildi') : r.released ? 'Natijalar e’lon qilindi' : 'Natijalar yashirildi', 'ok'); }
      catch (e) { M.toast(M.msgOf(e), 'bad'); rel.checked = test.released; key.checked = test.show_key; }
    };
    rel.onchange = () => setRel(rel.checked, null); key.onchange = () => setRel(null, key.checked);
    const tb = h('tbody');
    shown.forEach((r, i) => tb.append(h('tr', { class: 'click', onclick: () => resultDetail(test, r, () => draw(false)) }, h('td', null, h('span', { class: 'rank' + (rk[i] <= 3 ? ' r' + rk[i] : '') }, rk[i])),
      h('td', { style: 'min-width:150px' }, h('div', { style: 'font-weight:650' }, r.name), h('div', { class: 'tiny muted num' }, (r.group ? r.group + ', ' : '') + 'ID ' + r.id)),
      h('td', { class: 'num' }, h('b', null, r.total)), h('td', { class: 'num' }, r.mcq), h('td', { class: 'num' }, r.open_ok), h('td', { class: 'num' }, `${r.a1}/${mx[1]}`), h('td', { class: 'num' }, `${r.a2}/${mx[2]}`), h('td', { class: 'num' }, `${r.a3}/${mx[3]}`))));
    const tbl = h('table', { class: 'tbl', id: 'resTbl' }, h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, 'O‘quvchi'), h('th', { class: 'num' }, 'Jami'), h('th', { class: 'num' }, 'Test'), h('th', { class: 'num' }, 'Yozma'),
      h('th', { class: 'num', title: M.AREA[1] }, 'Naz.'), h('th', { class: 'num', title: M.AREA[2] }, 'Kons.'), h('th', { class: 'num', title: M.AREA[3] }, 'Soh.'))), tb);
    fill(body, h('div', { class: 'card' }, h('div', { class: 'stat' }, h('div', null, h('b', null, shown.length), h('span', null, 'o‘quvchi')), h('div', null, h('b', null, avg), h('span', null, 'o‘rtacha / 45')), h('div', null, h('b', null, best), h('span', null, 'eng yuqori'))),
        h('hr', { class: 'sep' }), h('label', { class: 'switch' }, rel, h('span', null, h('b', null, 'Natijalarni e’lon qilish'), h('br'), h('span', { class: 'small muted' }, 'Yoqilsa, o‘quvchilar o‘z ballini va javoblarini ko‘radi'))),
        h('label', { class: 'switch' }, key, h('span', null, h('b', null, 'To‘g‘ri javoblarni ham ko‘rsatish'), h('br'), h('span', { class: 'small muted' }, 'O‘chirilsa, o‘quvchi faqat qaysi javobi xato ekanini ko‘radi')))),
      groups.length > 1 ? h('div', { class: 'chips' }, h('button', { class: 'chip' + (group ? '' : ' on'), onclick: () => { group = ''; LS.del('grp'); draw(false); } }, 'Hammasi'),
        groups.map((g) => h('button', { class: 'chip' + (g === group ? ' on' : ''), onclick: () => { group = g; LS.set('grp', g); draw(false); } }, g || 'Guruhsiz'))) : null,
      h('div', { class: 'card' }, shown.length ? h('div', { class: 'scroll-x' }, tbl) : h('p', { class: 'muted center' }, 'Bu test bo‘yicha hali natija yo‘q. «Tekshirish» bo‘limida varaqlarni skanerlang.'),
        shown.length ? h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn gold grow', id: 'imgBtn', onclick: () => rankingImage(test, shown, rk, group) }, 'Reyting rasmi'),
          h('button', { class: 'btn ghost grow', id: 'csvBtn', onclick: () => csv(test, shown, rk) }, 'Excel (CSV)')) : null));
  }
  await draw(false);
}
function resultDetail(test, r, after) {
  const grid = h('div', { class: 'agrid' });
  for (let i = 0; i < 35; i++) { const a = r.answers[i], k = test.key[i]; grid.append(h('div', { class: 'ac ' + (a === '-' || a === '*' ? '' : a === k ? 'ok' : 'bad') }, h('small', null, i + 1), a === '-' ? '—' : a === '*' ? '×2' : a, a !== k ? h('small', null, '✓ ' + k) : null)); }
  const og = h('div', { class: 'agrid' }); for (let i = 0; i < 10; i++) og.append(h('div', { class: 'ac ' + (r.open[i] === '1' ? 'ok' : 'bad') }, h('small', null, 36 + i), r.open[i] === '1' ? '✓' : '✗'));
  const m = M.modal({ title: r.name, body: [h('div', { class: 'row between' }, h('span', { class: 'muted num' }, (r.group ? r.group + ', ' : '') + 'ID ' + r.id), h('b', { style: 'font-size:26px' }, r.total + '/45')),
      h('h4', { style: 'margin-top:12px' }, 'Test (1–35)'), grid, h('h4', { style: 'margin-top:12px' }, 'Yozma (36–45)'), og],
    foot: [h('button', { class: 'btn danger soft grow', onclick: async () => { if (!(await M.confirm(`${r.name} ning bu testdagi natijasi o‘chirilsinmi?`, 'O‘chirish', true))) return;
        try { await call('t_result_delete', { p_test: test.id, p_student: r.id }); delete S.results[test.id]; M.toast('O‘chirildi', 'ok'); m.close(); after(); } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, 'Natijani o‘chirish'),
      h('button', { class: 'btn grow', onclick: () => m.close() }, 'Yopish')] });
}
function csv(test, rows, rk) {
  const esc = (v) => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const mx = areaMax(test.areas);
  const lines = [['O‘rin', 'ID', 'F.I.Sh.', 'Guruh', 'Jami (45)', 'Test (35)', 'Yozma (10)', `Nazariya (${mx[1]})`, `Konstitutsiyaviy (${mx[2]})`, `Sohalar (${mx[3]})`, 'Javoblar 1-35', 'Yozma 36-45'].join(',')];
  rows.forEach((r, i) => lines.push([rk[i], r.id, r.name, r.group, r.total, r.mcq, r.open_ok, r.a1, r.a2, r.a3, r.answers, r.open].map(esc).join(',')));
  download(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `${test.title} natijalar.csv`.replace(/[\\/:*?"<>|]/g, '_'));
}
function download(blob, name) { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
async function rankingImage(test, rows, rk, group) {
  try { await Promise.all([document.fonts.load('800 60px Literata'), document.fonts.load('700 28px Golos'), document.fonts.load('500 24px Golos')]); } catch (e) {}
  const n = Math.min(rows.length, 60), W = 1080, RH = 70, TOP = 300, H = TOP + n * RH + 120;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const SER = (w, s) => `${w} ${s}px Literata, Georgia, serif`, SAN = (w, s) => `${w} ${s}px Golos, system-ui, Arial, sans-serif`;
  x.fillStyle = '#EEF3F0'; x.fillRect(0, 0, W, H); x.fillStyle = '#0F2A21'; x.fillRect(0, 0, W, 250);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(M.markSVG('#fff', '#E7B33A').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" '));
  await new Promise((res) => { img.onload = res; img.onerror = res; }); try { x.drawImage(img, W - 180, 56, 120, 120); } catch (e) {}
  x.fillStyle = '#fff'; x.font = SER(800, 60); x.fillText((S.info && S.info.brand) || 'DEMO-LAW', 60, 106);
  x.fillStyle = '#E7B33A'; x.font = SER(700, 36); x.fillText(`${test.title}: reyting`, 60, 160);
  x.fillStyle = '#A9C7B9'; x.font = SAN(500, 25); x.fillText(`${M.fmtDate(test.date)}${group ? ', ' + group : ''}. ${rows.length} ta o‘quvchi, 45 balldan`, 60, 206);
  x.fillStyle = '#C98F12'; x.fillRect(60, 248, W - 120, 4);
  for (let i = 0; i < n; i++) {
    const r = rows[i], y = TOP - 10 + i * RH, mid = y + (RH - 8) / 2;
    x.fillStyle = i % 2 ? '#FFFFFF' : '#E4ECE7'; x.fillRect(40, y, W - 80, RH - 8);
    x.fillStyle = rk[i] === 1 ? '#E7B33A' : rk[i] === 2 ? '#C9D2CE' : rk[i] === 3 ? '#DDAE86' : '#CDE9DC'; x.beginPath(); x.arc(94, mid, 25, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0F2A21'; x.font = SAN(800, 24); x.textAlign = 'center'; x.fillText(String(rk[i]), 94, mid + 8.5);
    x.textAlign = 'left'; x.font = SAN(650, 29); x.fillStyle = '#12211B'; let name = r.name; while (x.measureText(name).width > 600 && name.length > 4) name = name.slice(0, -2) + '…'; x.fillText(name, 140, mid + 10);
    x.font = SAN(500, 23); x.fillStyle = '#66786F'; x.fillText(r.group || '', 770, mid + 9);
    x.textAlign = 'right'; x.font = SER(800, 36); x.fillStyle = '#0E7C5A'; x.fillText(String(r.total), W - 70, mid + 13); x.textAlign = 'left';
  }
  x.font = SAN(500, 23); x.fillStyle = '#66786F'; if (rows.length > n) x.fillText(`Yana ${rows.length - n} ta o‘quvchi ro‘yxatda`, 60, TOP + n * RH + 40);
  const blob = await new Promise((res) => c.toBlob(res, 'image/png')), name = `${test.title} reyting.png`.replace(/[\\/:*?"<>|]/g, '_'), f = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: test.title }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  download(blob, name);
}

/* ------------------------------------------------------------ tests (answer keys) */
async function viewTests() {
  const main = page('t/testlar', 'Qog‘oz test');
  await loadTeacher(true);
  const list = h('div', { class: 'lastres', id: 'testList' });
  for (const t of S.tests) list.append(h('div', { class: 'li', style: 'cursor:pointer', onclick: () => testEditor(t) }, icon('doc', 's'),
    h('div', { class: 't' }, h('b', null, t.title), h('small', { style: 'display:block' }, `${M.fmtDate(t.date)}, ${t.n} ta natija` + (t.avg != null ? `, o‘rtacha ${t.avg}` : '')),
      h('span', { class: 'badge' + (t.released ? ' done' : ''), style: 'white-space:normal;margin-top:6px' }, t.released ? 'e’lon qilingan' : 'natijalar o‘quvchilarga ko‘rinmaydi'))));
  main.append(...(S.tests.length ? [h('button', { class: 'btn block', id: 'newTest', style: 'margin-bottom:12px', onclick: () => testEditor(null) }, icon('plus', 's'), 'Yangi test'), h('div', { class: 'card' }, list)] : [await noTest()]),
    h('div', { class: 'card small' }, h('b', null, 'Javoblar varaqasi. '), 'Har bir test uchun bir xil varaq: 1–35 doirachalar (A–D), 36–45 yozma javob. ', h('a', { href: 'javoblar-varaqasi.pdf', target: '_blank', rel: 'noopener' }, 'PDF ni yuklab olish (A4)')));
}
function testEditor(t) {
  const base = t || { title: '', date: M.today(), key: '', open: [], areas: (S.tests[0] && S.tests[0].areas) || '1'.repeat(7) + '2'.repeat(19) + '3'.repeat(19) };
  const key = (base.key || '').padEnd(35, ' ').split('').map((c) => ('ABCD'.includes(c) ? c : '')), areas = base.areas.split('');
  const title = h('input', { class: 'inp', value: base.title, id: 'teTitle', placeholder: 'Masalan: Mock test 2' }), date = h('input', { class: 'inp', type: 'date', value: String(base.date).slice(0, 10), id: 'teDate' });
  const keyTxt = h('input', { class: 'inp num', id: 'teKeyTxt', placeholder: '35 ta harf: ABCD…', autocapitalize: 'characters', maxlength: '60' });
  const kg = h('div', { class: 'kgrid', id: 'teKey' }), rows = [];
  const syncTxt = () => { keyTxt.value = key.map((c) => c || '·').join(''); };
  for (let i = 0; i < 35; i++) { const bs = 'ABCD'.split('').map((L) => h('button', { type: 'button', class: key[i] === L ? 'on' : '', onclick: () => { key[i] = L; bs.forEach((b) => b.classList.toggle('on', b.textContent === L)); syncTxt(); cnt(); } }, L)); rows.push(bs); kg.append(h('div', { class: 'krow' }, h('b', null, i + 1), bs)); }
  keyTxt.oninput = () => { const v = keyTxt.value.toUpperCase().replace(/[^ABCD·.]/g, ''); for (let i = 0; i < 35; i++) { const c = v[i]; key[i] = 'ABCD'.includes(c || '-') ? c : ''; rows[i].forEach((b) => b.classList.toggle('on', b.textContent === key[i])); } cnt(); };
  syncTxt();
  const opens = Array.from({ length: 10 }, (_, i) => h('input', { class: 'inp', value: (base.open && base.open[i]) || '', placeholder: `${36 + i}-javob`, 'data-open': 36 + i, style: 'margin-bottom:6px' }));
  const ag = h('div', { class: 'argrid', id: 'teAreas' }), acnt = h('div', { class: 'small muted', style: 'margin-top:6px' });
  const cnt = () => { const m = areaMax(areas.join('')); fill(acnt, [1, 2, 3].map((a) => h('div', null, h('b', { class: 'ar' + a, style: 'padding:0 6px;border-radius:5px;margin-right:6px' }, a), `${M.AREA[a]}: ${m[a]} ta`)), h('div', { style: 'margin-top:4px' }, `Kalitda belgilangan: ${key.filter(Boolean).length}/35`)); };
  areas.forEach((a, i) => { const b = h('button', { type: 'button', class: 'ar' + a, onclick: () => { areas[i] = String((+areas[i] % 3) + 1); b.className = 'ar' + areas[i]; b.replaceChildren(h('small', null, i + 1), areas[i]); cnt(); } }, h('small', null, i + 1), a); ag.append(b); });
  cnt();
  const err = h('div', { class: 'err' }), save = h('button', { class: 'btn grow', id: 'teSave' }, 'Saqlash'), foot = [save];
  if (t) foot.unshift(h('button', { class: 'btn danger soft', onclick: async () => { if (!(await M.confirm(`«${t.title}» testi va uning ${t.n} ta natijasi o‘chirilsinmi?`, 'O‘chirish', true))) return;
    try { await call('t_test_delete', { p_id: t.id }); delete S.results[t.id]; M.toast('Test o‘chirildi', 'ok'); m.close(); M.route(true); } catch (e) { M.toast(M.msgOf(e), 'bad'); } } }, 'O‘chirish'));
  const m = M.modal({ title: t ? 'Testni tahrirlash' : 'Yangi test', full: true, body: [
      h('label', { class: 'field' }, h('span', null, 'Test nomi'), title), h('label', { class: 'field' }, h('span', null, 'Sana'), date),
      h('h3', null, 'Javoblar kaliti (1–35)'), t && t.n ? h('p', { class: 'small', style: 'color:var(--warn)' }, `Kalit o‘zgarsa, ${t.n} ta natija avtomatik qayta hisoblanadi.`) : null,
      h('label', { class: 'field' }, h('span', null, 'Tez kiritish (matn)'), keyTxt), kg,
      h('h3', { style: 'margin-top:18px' }, 'Yozma javoblar (36–45)'), h('p', { class: 'small muted', style: 'margin-top:-4px' }, 'Tekshirishda ko‘rsatiladi. Bir nechta variantni «;» bilan yozing.'), opens,
      h('h3', { style: 'margin-top:18px' }, 'Bo‘limlar'), h('p', { class: 'small muted', style: 'margin-top:-4px' }, 'Katakni bosib 1 → 2 → 3 almashtiring.'), ag, acnt, err], foot });
  save.onclick = async () => {
    err.textContent = '';
    if (key.filter(Boolean).length !== 35) { err.textContent = `Kalitda ${35 - key.filter(Boolean).length} ta savol belgilanmagan.`; return; }
    M.busy(save, true, 'Saqlanmoqda…');
    try { await call('t_test_save', { p_id: t ? t.id : null, p_title: title.value, p_date: date.value || null, p_key: key.join(''), p_open: opens.map((o) => o.value.trim()), p_areas: areas.join('') });
      if (t) delete S.results[t.id]; M.toast('Test saqlandi', 'ok'); m.close(); M.route(true); }
    catch (e) { err.textContent = M.msgOf(e); M.busy(save, false, 'Saqlash'); }
  };
}

M.on(/^t\/qogoz$/, viewResults, 'teacher');
M.on(/^t\/natijalar$/, viewResults, 'teacher');
M.on(/^t\/skaner$/, viewScan, 'teacher');
M.on(/^t\/testlar$/, viewTests, 'teacher');
M.APP = { Cam, OMRW };
})();
/* DEMO-LAW · the sample class (#/namuna…): a teacher looks around without signing up. The real pages of the cabinet with a
   made-up class that is worked out here, in the browser. Nothing goes to the server, nothing stays on the device.
   How it holds together: the sample's token is M.DEMO, and M.rpc answers every call that carries it from here (core.js);
   its sign-in and choices live in M.demo.mem; what the pages keep in memory (M.S) is put aside on entering and back on leaving. */
(function () {
'use strict';
const { h, fill, icon, S } = M;
const DAY = 864e5, GR = ['Huquq-1', 'Huquq-2'], TEACHER = 'Aziz Karimov';
/* name, group, avatar, how strong (0–100), most days in a row, last seen (hours), mocks taken */
const PEOPLE = [['Valiyev Ali', 0, 'a1', 78, 4, 2, 3], ['Karimova Aziza', 0, 'a12', 93, 30, 1, 4], ['Rahimov Jasur', 0, 'a3', 64, 1, 26, 2], ['Usmonova Dilnoza', 0, 'a5', 86, 14, 4, 3], ['Qodirov Sardor', 0, 'a9', 47, 1, 74, 1],
  ['Ergasheva Madina', 0, 'a7', 71, 3, 6, 2], ['Tursunov Bekzod', 0, 'a2', 55, 1, 210, 1], ['Hamidova Nilufar', 0, 'a8', 82, 7, 3, 3], ['Sobirov Doston', 1, 'a4', 69, 2, 5, 2], ['Yo‘ldosheva Sevara', 1, 'a11', 89, 14, 1, 3],
  ['Nazarov Otabek', 1, 'a6', 58, 1, 22, 1], ['Islomova Zarina', 1, 'a10', 76, 3, 7, 2], ['Mirzayev Shoxrux', 1, 'a3', 42, 1, 190, 1], ['Rustamova Kamola', 1, 'a13', 80, 7, 2, 2]];
/* the same numbers every time: a small generator with a fixed start */
const rnd = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const ABCD = 'ABCD', KEY = (() => { const r = rnd(2027); return Array.from({ length: 35 }, () => ABCD[Math.floor(r() * 4)]).join(''); })(), AREAS = '1'.repeat(12) + '2'.repeat(12) + '3'.repeat(11) + '1112223333';   // a made-up key: it belongs to no real test
const iso = (ms) => new Date(ms).toISOString(), dayOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const OPEN = ['3', '15', '2', '30', '5', '7', '10', '18', '6', '12'];      // made-up written answers, also of no real test
/* one answer sheet for somebody who knows `skill` percent */
function sheet(skill, seed) {
  const r = rnd(seed); let answers = '', open = '';
  for (let i = 0; i < 35; i++) answers += r() * 100 < skill ? KEY[i] : r() < .06 ? '-' : ABCD[(ABCD.indexOf(KEY[i]) + 1 + Math.floor(r() * 3)) % 4];
  for (let i = 0; i < 10; i++) open += r() * 100 < skill - 8 ? '1' : '0';
  const a = [0, 0, 0, 0]; let mcq = 0, open_ok = 0;
  for (let i = 0; i < 35; i++) if (answers[i] === KEY[i]) { mcq++; a[AREAS[i]]++; }
  for (let i = 0; i < 10; i++) if (open[i] === '1') { open_ok++; a[AREAS[35 + i]]++; }
  return { answers, open, mcq, open_ok, total: mcq + open_ok, a1: a[1], a2: a[2], a3: a[3] };
}
function make() {
  const now = Date.now(), dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }, daysAgo = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() - n); return d.getTime(); }, today = dayStart(now);
  const people = PEOPLE.map(([name, g, avatar, skill, best, ago, mocks], i) => {
    const id = String(10001 + i), r = rnd(77 + i * 13);
    let seen = now - ago * 36e5; if (new Date(seen).getHours() < 9) seen = dayStart(seen) - (2.5 + r() * 2) * 36e5;   // nobody studies at night
    const base = dayStart(seen), days = []; for (let d = 0; d < best; d++) days.push(d);                              // the days in a row end at the last visit
    for (let d = best + 1 + Math.floor(r() * 2); days.length < best + 4 + skill / 12 && d < 36; d += 1 + Math.ceil(r() * 3)) days.push(d);   // before them some single days
    const at = [0, 3, 6, 9].slice(0, mocks).map((k) => Math.min(k, days.length - 1));                                 // the visits on which a mock was written
    const secs = days.map((_, k) => (at.includes(k) ? 3300 + Math.floor(r() * 1900) : 0));
    const visits = days.map((d, k) => { const last = k ? daysAgo(base, d) + (17 + r() * 4) * 36e5 : seen; return { day: dayOf(last), first: iso(last - secs[k] * 1e3 - (12 + r() * 20) * 6e4), last: iso(last), n: 1 + Math.floor(r() * 3) }; });
    const sheets = at.map((_, k) => sheet(Math.min(96, skill - 9 + k * 4), 500 + i * 31 + k)).sort((x, y) => y.total - x.total);   // newest first, and practice helps
    const attempts = at.map((v, k) => { const s = sheets[k]; return { id: `${id}-${k}`, kind: 'mock', material: 'mock-1', section: 'mock', score: s.total, total: 45, secs: secs[v], at: iso(Date.parse(visits[v].last) - 4 * 6e4), title: 'Mock test 1', mtitle: 'Mock test 1',
      answers: [...s.answers].map((a, q) => [q + 1, a === '-' ? '' : a, a === KEY[q], KEY[q]]).concat([...s.open].map((o, q) => [36 + q, o === '1' ? OPEN[q] : q % 2 ? String(+OPEN[q] + 1) : '', o === '1', OPEN[q]])) }; });
    const first = attempts[mocks - 1], xp = 50 + [[3, 5], [7, 10], [14, 15], [30, 20]].reduce((s, [n, x]) => s + (best >= n ? x : 0), 0);   // as on the server: 50 for the mock, presents for days in a row
    return { id, name, group: GR[g], avatar, active: true, phone: '', pw: true, code: null, trial: false, created: iso(now - 40 * DAY), seen: iso(seen), xp, steps: 1, cur: Math.round((today - base) / DAY) <= 1 ? best : 0, best, n: 2, tries: mocks,
      avg: Math.round(attempts.reduce((s, a) => s + a.score, 0) / (45 * mocks) * 100), visits, attempts, total: visits.length, info: `${attempts[0].score}/45`, opened: iso(Date.parse(first.at) - first.secs * 1e3 - 6e4), done: first.at };
  });
  for (const p of people) p.place = 1 + people.filter((x) => x.group === p.group && x.xp > p.xp).length;
  const tests = [['n2', 'Qog‘oz test 2', 3, 2], ['n1', 'Qog‘oz test 1', 17, -4]].map(([id, title, ago, more], k) => {
    const at = now - ago * DAY, rows = people.filter((_, i) => (i + k * 5) % 7 !== 6).map((p) => Object.assign({ id: p.id, name: p.name, group: p.group, at: iso(at) }, sheet(PEOPLE[+p.id - 10001][3] + more, 900 + k * 100 + +p.id))).sort((a, b) => b.total - a.total || b.mcq - a.mcq || a.name.localeCompare(b.name, 'uz'));
    return { id, title, date: dayOf(at), key: KEY, open: [], areas: AREAS, released: true, released_at: iso(at), show_key: true, n: rows.length, avg: +(rows.reduce((s, r) => s + r.total, 0) / rows.length).toFixed(1), rows };
  });
  return { people, tests, now };
}

const on = (p, d) => p.visits.find((v) => v.day === d), brief = (p) => { const { visits, attempts, info, opened, done, total, cur, best, ...x } = p; return Object.assign(x, { streak: cur }); };
const ANSWER = {
  t_overview: (d) => ({ students: d.people.length, no_pw: 0, groups: GR.map((g) => ({ group: g, n: d.people.filter((p) => p.group === g).length })), today: d.people.filter((p) => on(p, M.today())).length, maps: 1, attempts: d.people.flatMap((p) => p.attempts).filter((a) => Date.parse(a.at) > d.now - 7 * DAY).length }),
  t_students: (d) => d.people.map(brief),
  t_ranking: (d, a) => { const l = d.people.filter((p) => p.group === a.p_group).sort((x, y) => y.xp - x.xp || x.name.localeCompare(y.name, 'uz')); return l.map((p) => ({ id: p.id, name: p.name, xp: p.xp, avatar: p.avatar, rank: p.place })); },
  t_student: (d, a) => { const p = d.people.find((x) => x.id === a.p_id); if (!p) throw refuse('not_found');
    return { me: Object.assign(brief(p), { kind: 'student', streak: { cur: p.cur, best: p.best, total: p.total } }), maps: [{ id: 'm1', title: 'Mock test 1', total: 1, done: 1, steps: [{ t: 'Mock test 1', opened: p.opened, done: p.done, info: p.info }] }], attempts: p.attempts, visits: p.visits,
      paper: d.tests.slice().reverse().flatMap((t) => t.rows.filter((r) => r.id === p.id).map((r) => ({ title: t.title, date: t.date, total: r.total, mcq: r.mcq, open: r.open_ok }))) }; },
  t_activity: (d) => ({ days: Array.from({ length: 14 }, (_, i) => { const day = dayOf(d.now - (13 - i) * DAY); return { day, n: d.people.filter((p) => on(p, day)).length }; }),
    today: d.people.filter((p) => on(p, M.today())).map((p) => { const v = on(p, M.today()); return { id: p.id, name: p.name, group: p.group, kind: 'student', first: v.first, last: v.last, n: v.n }; }).sort((x, y) => y.last.localeCompare(x.last)),
    away: d.people.filter((p) => Date.parse(p.seen) < d.now - 7 * DAY).map((p) => ({ id: p.id, name: p.name, group: p.group, phone: '', seen: p.seen })).sort((x, y) => x.seen.localeCompare(y.seen)),
    feed: d.people.flatMap((p) => p.attempts.map((a) => ({ type: 'mock', at: a.at, id: p.id, name: p.name, group: p.group, score: a.score, total: 45, title: a.title }))).sort((x, y) => y.at.localeCompare(x.at)) }),
  t_tests: (d) => d.tests.map(({ rows, ...t }) => t),
  t_results: (d, a) => (d.tests.find((t) => t.id === a.p_test) || { rows: [] }).rows,
};
const refuse = (code) => { const e = new Error(code); e.code = code; return e; };
M.demoCall = async (fn, args) => { if (!M.demo || !Object.prototype.hasOwnProperty.call(ANSWER, fn)) { if (M.demo) box(); throw refuse('demo'); } return JSON.parse(JSON.stringify(ANSWER[fn](M.demo.data, args))); };

/* ------------------------------------------------------------ in and out */
const HERE = [['t', 'grid', 'Umumiy'], ['t/oquvchilar', 'users', 'O‘quvchilar'], ['t/reyting', 'trophy', 'Reyting'], ['t/faollik', 'activity', 'Faollik'], ['t/qogoz', 'scan', 'Qog‘oz test']], KEEP = ['tme', 'students', 'tests', 'results', 'mat', 'addKeep'];
M.demoHas = (path) => HERE.some(([p]) => p === path) || PEOPLE.some((_, i) => path === 't/oquvchi/' + (10001 + i));
M.demoSwitch = (want) => {
  if (want && !M.demo) { const kept = {}; for (const k of KEEP) kept[k] = S[k]; M.demo = { mem: new Map([['t', M.DEMO]]), data: make(), kept }; Object.assign(S, { students: null, tests: null, results: {}, mat: {}, addKeep: null }); }
  else if (!want && M.demo) { const { kept } = M.demo; M.demo = null; for (const k of KEEP) S[k] = kept[k]; setTimeout(() => M.Q.flush(), 0); }
  if (want) S.tme = { role: 'teacher', name: TEACHER, no: 0, owner: false };
  document.title = want ? 'Namuna sinf — DEMO-LAW' : /^Namuna sinf/.test(document.title) ? 'DEMO-LAW — Huquqshunoslik' : document.title;
};
M.demoNav = () => {
  const cur = location.hash.replace(/^#\/?/, '').replace(/\?.*$/, '').replace(/^namuna/, 't'), is = (p) => cur === p || (p === 't/oquvchilar' && cur.startsWith('t/oquvchi/'));
  const nav = h('nav', { class: 'tnav', 'aria-label': 'Namuna sinf bo‘limlari' }, HERE.map(([p, ic, l]) => h('a', { href: '#/' + p.replace(/^t/, 'namuna'), class: is(p) ? 'on' : '' }, icon(ic), l)));
  setTimeout(() => { const a = nav.querySelector('.on'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  const f = document.createDocumentFragment(); f.append(h('div', { class: 'demobar' }, h('p', null, h('b', null, 'Namuna: '), 'hammasi o‘ylab topilgan'), h('a', { href: '#/ustozlar' }, 'Chiqish')), nav); return f;
};

/* the first page of the sample: where to look, and how to get an own class */
const how = () => { const w = M.askCabinet(); return M.canJoin() ? h('a', { class: 'btn block', href: '#/boshlash' }, 'Bepul boshlash') : w ? h('a', { class: 'btn block', href: w.href, target: w.target, rel: w.rel }, w.t) : h('p', { class: 'muted', style: 'margin-bottom:0' }, 'Kabinetni ' + M.whoOpens()); };
const start = M.startCard; M.startCard = (o) => (M.demo ? tour() : start(o));
const tour = () => h('section', { class: 'card', id: 'demoTour' }, h('h2', null, 'Nimani ko‘rish mumkin'), h('ol', { class: 'steps3' }, [['O‘quvchining har bir javobi', 'oquvchi/10002'], ['Qog‘oz test natijalari jadvali', 'qogoz'], ['Guruh reytingi', 'reyting']].map(([t, to], i) => h('li', null, h('a', { href: '#/namuna/' + to }, h('i', null, 'ABC'[i]), h('span', null, h('b', null, t)), icon('next', 's'))))), h('div', { style: 'margin-top:14px' }, how()));

/* ------------------------------------------------------------ a button that needs an own class */
let shown = null;
function box() {
  if (shown) return;
  shown = M.modal({ title: 'Bu namuna sinf', onClose: () => { shown = null; }, body: h('div', { id: 'demoBox' }, h('p', { style: 'margin-top:0' }, 'Bu tugma o‘z kabinetingizda ishlaydi: o‘quvchilaringizni qo‘shasiz, kirish kartalarini chop etasiz, testni telefon bilan tekshirasiz.'),
    how()) });
}
/* everything that would change something is stopped here; looking, choosing and the two downloads go through */
const elsewhere = (a) => a.matches('a[href^="#/namuna"]') && !M.demoHas(a.getAttribute('href').slice(2).replace(/\?.*$/, '').replace(/^namuna/, 't'));   // a part of the cabinet the sample does not have
const FREE = '.chip, .xbtn, .iconbtn, #imgBtn, #csvBtn, .demobar a, #demoBox a, #demoTour a, .modal .mf .btn:not(.danger)';
document.addEventListener('click', (e) => {
  if (!M.demo || !(e.target instanceof Element)) return; const el = e.target.closest('button, label.switch, input[type="checkbox"], a');
  if (!el || !el.closest('#app, .modal') || (el.matches('a') ? !elsewhere(el) && !el.matches('a[href^="tel:"]') : false) || el.matches(FREE)) return; e.preventDefault(); e.stopPropagation(); box();
}, true);
})();
M.partIn = true;
}
