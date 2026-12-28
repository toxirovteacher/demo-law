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
