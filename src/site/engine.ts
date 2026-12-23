// @ts-nocheck -- imperative animation code, ported from the reference design's vanilla script.
// Each init* attaches to markup that React has rendered and returns a cleanup function.

const $ = (s, r = document) => r.querySelector(s);
const mq = (q) => matchMedia(q).matches;
export const reduced = () => mq('(prefers-reduced-motion: reduce)');
const canHover = () => mq('(hover: hover) and (pointer: fine)');
const root = () => document.documentElement;

/* ---------- scroll lock shared by overlays ---------- */
let locks = 0;
export function stopScroll() { locks++; Object.assign(root().style, { position: 'relative', overflow: 'hidden', height: '100%' }); }
export function startScroll() {
  locks = Math.max(0, locks - 1); if (locks) return;
  ['position', 'overflow', 'height'].forEach((p) => root().style.removeProperty(p));
}
export function resetScrollLock() { locks = 1; startScroll(); }
export function scrollToId(id) {
  const el = document.getElementById(id); if (!el) return;
  setTimeout(() => window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset, behavior: reduced() ? 'auto' : 'smooth' }), 50);
}

/* ---------- light / dark ---------- */
export const MODE_KEY = 'theme';
export const getMode = () => (root().dataset.mode === 'dark' ? 'dark' : 'light');
export function setMode(m, animate = true) {
  if (animate && !reduced() && document.startViewTransition) { document.startViewTransition(() => setMode(m, false)); return; }
  if (m === 'dark') root().dataset.mode = 'dark'; else delete root().dataset.mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'dark' ? '#1A1818' : '#EEEAE6');
  document.querySelectorAll('#cordHit').forEach((b) => { b.setAttribute('aria-checked', String(m === 'dark')); b.setAttribute('aria-label', m === 'dark' ? 'Switch to light mode (pull the cord)' : 'Switch to dark mode (pull the cord)'); });
  try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
}
export const toggleMode = () => setMode(getMode() === 'dark' ? 'light' : 'dark');

/* ---------- spring + declarative hovers ---------- */
export function spring({ tension, friction }, render) {
  let x = 0, v = 0, target = 0, raf = 0;
  const step = () => {
    const dt = 1 / 60, a = tension * (target - x) - friction * v;
    v += a * dt; x += v * dt; render(x);
    if (Math.abs(target - x) < 0.001 && Math.abs(v) < 0.001) { x = target; v = 0; render(x); raf = 0; return; }
    raf = requestAnimationFrame(step);
  };
  render(0);
  return { set(t) { target = t; if (!raf) raf = requestAnimationFrame(step); }, stop() { cancelAnimationFrame(raf); raf = 0; } };
}
export function initHovers(scope) {
  if (!canHover()) return () => {};
  const ac = new AbortController(), o = { signal: ac.signal };
  scope.querySelectorAll('[data-h]').forEach((el) => {
    const props = el.dataset.h.split('|').map((p) => { const [k, a, b] = p.trim().split(/\s+/); return { k, a: +a, b: +b }; });
    const [tension, friction] = (el.dataset.hs || '320 18').split(/\s+/).map(Number);
    const trig = el.dataset.ht ? el.closest(el.dataset.ht) || el : el;
    const s = spring({ tension, friction }, (p) => {
      const v = { s: 1, x: 0, y: 0, r: 0 }; let op = null;
      props.forEach(({ k, a, b }) => { const val = a + (b - a) * p; if (k === 'o') op = val; else v[k] = val; });
      el.style.transform = `translate(${v.x}px,${v.y}px) rotate(${v.r}deg) scale(${v.s})`;
      if (op !== null) el.style.opacity = op;
    });
    trig.addEventListener('mouseenter', () => s.set(1), o);
    trig.addEventListener('mouseleave', () => s.set(0), o);
    trig.addEventListener('focusin', () => s.set(1), o);
    trig.addEventListener('focusout', () => s.set(0), o);
  });
  return () => ac.abort();
}

/* ---------- clock ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function initClock() {
  const tick = () => {
    const d = new Date(), h = d.getHours();
    const time = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
    document.querySelectorAll('[data-time],[data-ftime]').forEach((e) => (e.textContent = time));
    document.querySelectorAll('[data-date]').forEach((e) => (e.textContent = `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`));
    document.querySelectorAll('[data-dshort]').forEach((e) => (e.textContent = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`));
    document.querySelectorAll('[data-navtime]').forEach((e) => (e.textContent = ' — ' + time));
  };
  tick(); const t = setInterval(tick, 1000);
  return () => clearInterval(t);
}

/* ---------- header backing, footer corners, back-to-top ---------- */
export function initChrome() {
  const ac = new AbortController(), o = { signal: ac.signal, passive: true };
  const hdr = $('.hp .hdr');
  const stuck = () => hdr?.classList.toggle('stuck', scrollY > 24);
  addEventListener('scroll', stuck, o); stuck();

  const sfw = $('.hp .sfw');
  const above = () => {
    if (!sfw) return;
    const solid = (e) => { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); return m && !(m.length > 3 && +m[3] < 0.05) ? c : ''; };
    let col = '', e = sfw.previousElementSibling;
    while (e) { if (e.getBoundingClientRect().width >= innerWidth * 0.9) { const c = solid(e); if (c) col = c; } e = e.lastElementChild; }
    const bg = col || solid(document.body) || getComputedStyle(root()).backgroundColor;
    sfw.style.setProperty('--above', bg);
    const m = (bg.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
    sfw.classList.toggle('sfw--dark', (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.25);
  };
  above(); addEventListener('resize', above, o);
  const mo = new MutationObserver(above); mo.observe(root(), { attributes: true, attributeFilter: ['data-mode'] });

  const tt = $('.hp .totop'); let raf = 0, mo2;
  if (tt) {
    tt.style.setProperty('--len', (2 * Math.PI * 24).toFixed(2));
    const lum = (el) => {
      for (let e = el; e && e !== root(); e = e.parentElement) {
        const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (!m) continue;
        if (m.length > 3 && +m[3] < 0.5) continue; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
      }
      return getMode() === 'dark' ? 0 : 1;
    };
    const upd = () => {
      raf = 0;
      const max = root().scrollHeight - innerHeight, y = scrollY, bot = $('.hp .sf__bot');
      tt.classList.toggle('show', y > innerHeight * 0.9 && !(bot && bot.getBoundingClientRect().top < innerHeight - 8));
      tt.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      const r = tt.getBoundingClientRect();
      tt.style.pointerEvents = 'none';
      const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      tt.style.pointerEvents = '';
      if (under) tt.dataset.on = lum(under) < 0.45 ? 'dark' : 'light';
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('scroll', q, o); addEventListener('resize', q, o);
    mo2 = new MutationObserver(q); mo2.observe(root(), { attributes: true, attributeFilter: ['data-mode', 'class'] });
    upd();
  }
  return () => { ac.abort(); mo.disconnect(); mo2?.disconnect(); cancelAnimationFrame(raf); };
}

/* ---------- flip calendar ---------- */
export function initCalendar(cal, SKILLS) {
  if (!cal || !SKILLS.length) return () => {};
  const HOLD = 1700, FLIP = 1250;
  const body = $('.cal__body', cal), leaf = $('.cal__leaf', cal);
  const under = $('[data-under]', cal), face = $('.cal__face', cal);
  const measure = $('.cal__measure', cal), rings = $('.cal__rings', cal);
  const n = SKILLS.length;
  let i = 0, timer = 0, dead = false, rt = 0;
  const paint = (page, k) => {
    $('.cal__word', page).textContent = SKILLS[k];
    $('.cal__no', page).textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  };
  paint(face, 0); paint(under, 1 % n);
  function fit() {
    if (dead) return;
    cal.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(cal).fontSize);
    let max = 0;
    for (const w of SKILLS) { measure.textContent = w; max = Math.max(max, measure.getBoundingClientRect().width); }
    const wEm = max / fs + 0.8 + 0.06;
    body.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    cal.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    const avail = cal.closest('.h1').getBoundingClientRect().width - fs * 0.25;
    if (wEm * fs > avail && avail > 0) cal.style.fontSize = ((fs * avail) / (wEm * fs)).toFixed(2) + 'px';
    const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
    rings.innerHTML = '<i></i>'.repeat(count);
    cal.querySelectorAll('.cal__holes').forEach((h) => (h.innerHTML = '<i></i>'.repeat(count)));
  }
  fit(); document.fonts?.ready.then(fit);
  const onResize = () => { clearTimeout(rt); rt = setTimeout(fit, 120); };
  addEventListener('resize', onResize);
  function flip() {
    if (dead) return;
    if (document.hidden) { timer = setTimeout(flip, 600); return; }
    const next = (i + 1) % n;
    if (reduced()) { i = next; paint(face, i); paint(under, (i + 1) % n); timer = setTimeout(flip, HOLD + 700); return; }
    face.animate([{ opacity: 1 }, { opacity: 1, offset: 0.285 }, { opacity: 0, offset: 0.295 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    $('.cal__rear', leaf).animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.02)', offset: 0.29 }, { filter: 'brightness(.96)', offset: 0.45 }, { filter: 'brightness(.9)' }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    const a = leaf.animate([{ transform: 'translateZ(.004em) rotateX(0deg)' }, { transform: 'translateZ(.004em) rotateX(352deg)' }], { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' });
    $('.cal__shade', face).animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.2 }, { opacity: 0, offset: 0.275 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    $('.cal__shade', under).animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = () => {
      if (dead) return;
      i = next; paint(face, i);
      leaf.getAnimations({ subtree: true }).forEach((x) => x.cancel());
      cal.querySelectorAll('.cal__shade').forEach((sh) => sh.getAnimations().forEach((x) => x.cancel()));
      paint(under, (i + 1) % n);
      timer = setTimeout(flip, HOLD);
    };
  }
  const start = () => { timer = setTimeout(flip, 1300); };
  if (document.body.classList.contains('ready')) start(); else addEventListener('intro:ready', start, { once: true });
  return () => { dead = true; clearTimeout(timer); clearTimeout(rt); removeEventListener('resize', onResize); removeEventListener('intro:ready', start); };
}

/* ---------- pull cord: a verlet rope that toggles light / dark ---------- */
export function initCord(wrap) {
  if (!wrap) return () => {};
  const ac = new AbortController(), o = { signal: ac.signal };
  const cv = $('.cord__cv', wrap), hit = $('#cordHit', wrap), ctx = cv.getContext('2d');
  if (!ctx) return () => {};
  const R = reduced();
  const N = 26, G = 4600, STEP = 1 / 120, ITER = 16;
  let dpr = 1, W = 300, H = 500, L = 220, EXT_MAX = 46, HIDDEN = 70, seg = 10, ax = 200, thick = 3.2, knobS = 1;
  let pts = [], ext = 0, extV = 0, armed = true;
  let grab = -1, grabOff = { x: 0, y: 0 }, target = null, ptr = null, ptrPrev = null;
  let downAt = 0, downPos = null, moved = 0, acc = 0, lastT = 0, t = 0, dropped = false, live = false, dead = false, lt = 0;
  function layout() {
    const rem = parseFloat(getComputedStyle(root()).fontSize) || 16, vw = innerWidth, vh = innerHeight;
    let offset;
    if (vw >= 1024) { offset = 4.25 * rem; L = Math.min(270, Math.max(190, vh * 0.3)); EXT_MAX = 72; thick = 3.7; knobS = 1.3; }
    else if (vw >= 640) { offset = 5.9 * rem; L = Math.min(220, Math.max(160, vh * 0.2)); EXT_MAX = 62; thick = 3.4; knobS = 1.2; }
    else { offset = 5.7 * rem; L = 70; EXT_MAX = 54; thick = 3.1; knobS = 1.1; }
    HIDDEN = EXT_MAX + 18; W = Math.min(vw, 340); H = Math.round(L + EXT_MAX + 170);
    wrap.style.height = H + 'px';
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ck = $('.hp .hdr .clock');
    if (ck && ck.offsetWidth) offset = vw >= 1200 ? Math.max(1.2 * rem, vw - ck.getBoundingClientRect().right - 1.4 * rem) : 2.4 * rem;
    const newAx = W - offset;
    seg = (L + HIDDEN) / N;
    if (!pts.length) { for (let i = 0; i <= N; i++) { const x = newAx, y = -HIDDEN + i * seg; pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i === N ? 0.28 : 1 }); } }
    else { const dx = newAx - ax; for (const p of pts) { p.x += dx; p.px += dx; } }
    ax = newAx;
  }
  function step(dt) {
    if (!dropped) return;
    t += dt;
    if (grab < 0) { const K = 760, C = 21; extV += (-K * ext - C * extV) * dt; ext += extV * dt; }
    if (ext > EXT_MAX * 0.8 && armed && live) { armed = false; toggleMode(); try { navigator.vibrate?.(12); } catch (e) {} }
    if (ext < EXT_MAX * 0.22) armed = true;
    const a = pts[0]; a.x = a.px = ax; a.y = a.py = -HIDDEN + ext;
    const wind = R ? 0 : Math.sin(t * 0.63) * 16 + Math.sin(t * 1.71 + 1.3) * 7;
    const damp = grab >= 0 ? 0.992 : 0.9875;
    for (let i = 1; i <= N; i++) {
      if (i === grab) continue;
      const p = pts[i], vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
      p.px = p.x; p.py = p.y; p.x += vx + wind * dt * dt * (i / N); p.y += vy + G * dt * dt;
    }
    if (grab >= 0 && target) { const g = pts[grab]; g.px = g.x; g.py = g.y; g.x = target.x; g.y = target.y; }
    for (let k = 0; k < ITER; k++) for (let i = 0; i < N; i++) {
      const p1 = pts[i], p2 = pts[i + 1];
      const w1 = i === grab ? 0 : p1.w, w2 = i + 1 === grab ? 0 : p2.w, sw = w1 + w2; if (!sw) continue;
      const dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.hypot(dx, dy) || 1e-6, diff = (d - seg) / d / sw;
      p1.x += dx * diff * w1; p1.y += dy * diff * w1; p2.x -= dx * diff * w2; p2.y -= dy * diff * w2;
    }
    for (let i = 1; i <= N; i++) { const p = pts[i]; if (p.x < 14) p.x = 14; else if (p.x > W - 14) p.x = W - 14; if (p.y > H - 46) p.y = H - 46; }
  }
  function updateDrag() {
    if (grab < 0 || !ptr) return;
    let tx = ptr.x - grabOff.x, ty = ptr.y - grabOff.y;
    const bx = ax, by = -HIDDEN, reach = grab * seg;
    const dx = tx - bx, dy = ty - by, d = Math.hypot(dx, dy) || 1e-6;
    let need = d - reach;
    if (need > EXT_MAX) { const over = need - EXT_MAX, allowed = reach + EXT_MAX + (over * 0.14) / (1 + over / 160); tx = bx + (dx / d) * allowed; ty = by + (dy / d) * allowed; need = EXT_MAX; }
    const prevExt = ext; ext += (Math.max(0, need) - ext) * 0.55; extV = (ext - prevExt) * 60;
    target = { x: Math.max(14, Math.min(W - 14, tx)), y: Math.min(H - 46, ty) };
  }
  const local = (e) => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function startDrag(e, idx) {
    wake(); grab = idx;
    const p = local(e), g = pts[idx];
    grabOff = { x: p.x - g.x, y: p.y - g.y }; ptr = ptrPrev = p; target = { x: g.x, y: g.y };
    downAt = performance.now(); downPos = p; moved = 0;
    wrap.classList.add('dragging');
    addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  }
  function onMove(e) { if (grab < 0) return; e.preventDefault(); ptrPrev = ptr; ptr = local(e); moved = Math.max(moved, Math.hypot(ptr.x - downPos.x, ptr.y - downPos.y)); }
  function endDrag() {
    if (grab < 0) return;
    const g = pts[grab];
    if (ptr && ptrPrev) { g.px = g.x - (ptr.x - ptrPrev.x) * 0.5; g.py = g.y - (ptr.y - ptrPrev.y) * 0.5; }
    const tap = moved < 6 && performance.now() - downAt < 300;
    grab = -1; target = null; ptr = ptrPrev = null;
    wrap.classList.remove('dragging');
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', endDrag); removeEventListener('pointercancel', endDrag);
    if (tap) tug();
  }
  function tug() { wake(); extV = EXT_MAX * 44; pts[N].px = pts[N].x + 1.5; }
  hit.addEventListener('pointerdown', (e) => { if (!dropped) return; e.preventDefault(); try { hit.setPointerCapture(e.pointerId); } catch (_) {} startDrag(e, N); }, o);
  hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tug(); } }, o);
  hit.addEventListener('click', (e) => e.preventDefault(), o);
  document.addEventListener('pointerdown', (e) => {
    if (!dropped || e.pointerType !== 'mouse' || e.button !== 0 || grab >= 0 || e.target === hit) return;
    const p = local(e); if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    let best = -1, bd = 11;
    for (let i = 2; i <= N; i++) { if (pts[i].y < 0) continue; const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y); if (d < bd) { bd = d; best = i; } }
    if (best > 0) { e.preventDefault(); startDrag(e, best); }
  }, o);
  const brush = { last: null };
  addEventListener('pointermove', (e) => {
    if (grab >= 0 || e.pointerType !== 'mouse') return;
    const p = local(e);
    if (p.x < -20 || p.y < -20 || p.x > W + 20 || p.y > H + 20) { brush.last = null; return; }
    if (brush.last) {
      wake();
      const vx = p.x - brush.last.x, vy = p.y - brush.last.y;
      for (let i = 2; i <= N; i++) { const q = pts[i], d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 16) { const f = (1 - d / 16) * 0.35; q.x += vx * f; q.y += vy * f * 0.5; } }
    }
    brush.last = p;
  }, { passive: true, signal: ac.signal });

  function pathThrough(c, ps) {
    c.beginPath(); c.moveTo(ps[0].x, ps[0].y);
    for (let i = 1; i < ps.length - 1; i++) c.quadraticCurveTo(ps[i].x, ps[i].y, (ps[i].x + ps[i + 1].x) / 2, (ps[i].y + ps[i + 1].y) / 2);
    const l = ps[ps.length - 1]; c.lineTo(l.x, l.y);
  }
  function samples(ps, spacing) {
    const out = []; let carry = 0;
    for (let i = 0; i < ps.length - 1; i++) {
      const a = ps[i], b = ps[i + 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-6;
      let s = carry;
      while (s < len) { out.push({ x: a.x + (dx * s) / len, y: a.y + (dy * s) / len, tx: dx / len, ty: dy / len }); s += spacing; }
      carry = s - len;
    }
    return out;
  }
  function knobPath(c) {
    c.beginPath(); c.moveTo(-3.1, 6.2);
    c.bezierCurveTo(-3.6, 10.5, -9.6, 13.5, -9.6, 22.5); c.bezierCurveTo(-9.6, 30.5, -5.4, 35, 0, 35);
    c.bezierCurveTo(5.4, 35, 9.6, 30.5, 9.6, 22.5); c.bezierCurveTo(9.6, 13.5, 3.6, 10.5, 3.1, 6.2); c.closePath();
  }
  function drawKnob(c, x, y, ang, shadowOnly) {
    c.save(); c.translate(x, y); c.rotate(ang - Math.PI / 2); c.scale(knobS, knobS);
    if (shadowOnly) { knobPath(c); c.fill(); c.fillRect(-3.4, -0.5, 6.8, 7.5); c.restore(); return; }
    const fg = c.createLinearGradient(-3.6, 0, 3.6, 0);
    fg.addColorStop(0, '#5b4a2c'); fg.addColorStop(0.3, '#e8d59e'); fg.addColorStop(0.55, '#b0924f'); fg.addColorStop(1, '#4a3a1f');
    c.fillStyle = fg; c.beginPath(); c.roundRect ? c.roundRect(-3.5, -0.6, 7, 7.6, 1.2) : c.rect(-3.5, -0.6, 7, 7.6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-3.5, 2.6, 7, 0.7); c.fillRect(-3.5, 4.4, 7, 0.6);
    knobPath(c);
    const bg = c.createLinearGradient(-9.6, 0, 9.6, 0);
    bg.addColorStop(0, '#24150c'); bg.addColorStop(0.22, '#6b3f22'); bg.addColorStop(0.4, '#a8693d'); bg.addColorStop(0.58, '#7c4828'); bg.addColorStop(0.85, '#3b2213'); bg.addColorStop(1, '#1d110a');
    c.fillStyle = bg; c.fill();
    c.save(); knobPath(c); c.clip();
    c.strokeStyle = 'rgba(30,14,6,.28)'; c.lineWidth = 0.55;
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 2.4 - 0.6, 8); c.bezierCurveTo(k * 2.9 + 1, 16, k * 2.2 - 1, 26, k * 1.6, 35); c.stroke(); }
    const hl = c.createRadialGradient(-3.6, 17, 0.5, -3.6, 17, 9);
    hl.addColorStop(0, 'rgba(255,226,190,.42)'); hl.addColorStop(1, 'rgba(255,226,190,0)'); c.fillStyle = hl; c.fillRect(-10, 6, 20, 30);
    const bo = c.createLinearGradient(0, 24, 0, 35.5);
    bo.addColorStop(0, 'rgba(0,0,0,0)'); bo.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = bo; c.fillRect(-10, 6, 20, 30);
    c.restore();
    c.fillStyle = 'rgba(255,240,220,.38)'; c.beginPath(); c.ellipse(-4.4, 20.5, 1.1, 5.2, -0.08, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function draw() {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const ps = pts, last = ps[N], prev = ps[N - 1], ang = Math.atan2(last.y - prev.y, last.x - prev.x);
    const sa = parseFloat(getComputedStyle(root()).getPropertyValue('--cord-shadow')) || 0.2;
    c.save(); c.translate(7, 11); if ('filter' in c) c.filter = 'blur(3px)';
    c.strokeStyle = `rgba(0,0,0,${sa * 0.8})`; c.lineWidth = thick + 1; c.lineCap = 'round'; pathThrough(c, ps); c.stroke();
    c.fillStyle = `rgba(0,0,0,${sa})`; drawKnob(c, last.x, last.y, ang, true); c.restore();
    c.lineCap = 'round'; c.lineJoin = 'round';
    pathThrough(c, ps);
    c.strokeStyle = '#6f6455'; c.lineWidth = thick + 1.3; c.stroke();
    c.strokeStyle = '#d6ccba'; c.lineWidth = thick; c.stroke();
    const sm = samples(ps, thick * 1.05);
    c.lineWidth = Math.max(0.6, thick * 0.24); c.strokeStyle = 'rgba(96,82,64,.55)'; c.beginPath();
    for (const q of sm) {
      if (q.y < -2) continue;
      const nx = -q.ty, ny = q.tx, h = thick * 0.5;
      c.moveTo(q.x - nx * h - q.tx * h * 0.7, q.y - ny * h - q.ty * h * 0.7); c.lineTo(q.x + nx * h + q.tx * h * 0.7, q.y + ny * h + q.ty * h * 0.7);
    }
    c.stroke();
    c.save(); c.translate(-thick * 0.2, -thick * 0.05); pathThrough(c, ps); c.strokeStyle = 'rgba(255,252,244,.55)'; c.lineWidth = thick * 0.28; c.stroke(); c.restore();
    drawKnob(c, last.x, last.y, ang, false);
    hit.style.transform = `translate(${last.x + Math.cos(ang) * 20 * knobS}px, ${last.y + Math.sin(ang) * 20 * knobS}px)`;
  }
  let sleeping = false, still = 0, touchedAt = 0;
  function wake() { still = 0; touchedAt = performance.now(); if (!sleeping || dead) return; sleeping = false; lastT = 0; acc = 0; requestAnimationFrame(loop); }
  function loop(now) {
    if (dead) return;
    if (!lastT) lastT = now;
    const dt = Math.min((now - lastT) / 1000, 1 / 20); lastT = now;
    updateDrag(); acc += dt;
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    if (dropped && live && grab < 0 && now - touchedAt > 2500) for (const q of pts) { q.px += (q.x - q.px) * 0.06; q.py += (q.y - q.py) * 0.06; }
    draw();
    let motion = Math.abs(extV) + Math.abs(ext);
    for (const q of pts) motion = Math.max(motion, Math.abs(q.x - q.px) + Math.abs(q.y - q.py));
    if (dropped && live && grab < 0 && motion < 0.06) { if (++still > 30) { for (const q of pts) { q.px = q.x; q.py = q.y; } sleeping = true; return; } } else still = 0;
    requestAnimationFrame(loop);
  }
  layout();
  pts.forEach((p, i) => { p.y = p.py = -HIDDEN - i * seg * 0.98; p.x = p.px = ax + Math.sin(i * 0.5) * 1.5; });
  let dt0 = 0, lv = 0;
  const drop = () => { dropped = true; for (const p of pts) p.px = p.x - 0.45; lv = setTimeout(() => { live = true; }, 900); };
  const onReady = () => { dt0 = setTimeout(drop, 650); };
  if (document.body.classList.contains('ready')) drop(); else addEventListener('intro:ready', onReady, { once: true, signal: ac.signal });
  addEventListener('resize', () => { wake(); clearTimeout(lt); lt = setTimeout(() => { layout(); wake(); }, 100); }, o);
  const mo = new MutationObserver(wake); mo.observe(root(), { attributes: true, attributeFilter: ['data-mode'] });
  requestAnimationFrame(loop);
  return () => { dead = true; ac.abort(); mo.disconnect(); clearTimeout(dt0); clearTimeout(lv); clearTimeout(lt); endDrag(); };
}

/* ---------- doors: hover cracks a door open; click swings it open and carries you through ---------- */
export function initDoors(sec, INFO, onThrough) {
  if (!sec) return () => {};
  const ac = new AbortController(), o = { signal: ac.signal }, op = { signal: ac.signal, passive: true };
  const timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; };
  const R = reduced(), HOVER = canHover();
  const units = [...sec.querySelectorAll('.unit')];
  const ANG = 70;
  let busy = false;
  const doorsState = units.map((u) => {
    const door = $('.door', u);
    const s = spring({ tension: 120, friction: 14 }, (v) => { door.style.transform = `rotateY(${Math.max(0, v) * ANG}deg)`; u.style.setProperty('--o', Math.max(0, v).toFixed(4)); });
    return { u, s, way: $('.doorway', u) };
  });
  let io;
  if ('IntersectionObserver' in window && !R) {
    sec.classList.add('pre');
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { sec.classList.add('in'); requestAnimationFrame(() => sec.classList.remove('pre')); io.disconnect(); } }, { threshold: 0.18 });
    io.observe(sec);
  }
  const badge = $('#doorCursor');
  let over = false;
  const place = (e) => { badge.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`; };
  const showBadge = (on) => { over = on; badge?.classList.toggle('on', on); };
  if (HOVER && badge) {
    addEventListener('pointermove', (e) => { if (over) place(e); }, op);
    units.forEach((u) => {
      const w = $('.doorway', u);
      w.addEventListener('pointerenter', (e) => { place(e); if (!busy) showBadge(true); }, o);
      w.addEventListener('pointerleave', () => showBadge(false), o);
    });
  }
  const lift = () => sec.classList.add('lift');
  sec.addEventListener('pointerenter', lift, o);
  doorsState.forEach((d, i) => {
    d.way.addEventListener('focus', lift, o);
    if (HOVER) {
      d.way.addEventListener('mouseenter', () => { if (!busy) d.s.set(0.1); }, o);
      d.way.addEventListener('mouseleave', () => { if (!busy) d.s.set(0); }, o);
    }
    d.way.addEventListener('click', () => enter(i), o);
  });

  const dinfo = $('#dinfo'), wallEl = $('.doors__wall', sec), MOBQ = matchMedia('(max-width: 639.98px)');
  units.forEach((u, i) => $('.doorway', u).setAttribute('aria-description', INFO[i][1] + ': ' + INFO[i][2].join(', ')));
  const setInfo = (i) => {
    dinfo.querySelector('.dinfo__h').textContent = INFO[i][0];
    dinfo.querySelector('.dinfo__t').textContent = INFO[i][1];
    const ul = dinfo.querySelector('.dinfo__p'); ul.textContent = '';
    INFO[i][2].forEach((s) => { const li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
  };
  let hoverSet = null;
  if (HOVER) {
    let active = -1, token = 0, px = -1, py = -1;
    const show = (i) => {
      const my = ++token;
      units.forEach((u, k) => u.classList.toggle('on', k === i));
      sec.classList.add('focus');
      const visible = units.filter((u) => getComputedStyle(u).visibility !== 'hidden');
      const vi = visible.indexOf(units[i]); if (vi < 0) return;
      const wr = wallEl.getBoundingClientRect(), r = units[i].getBoundingClientRect();
      const toRight = vi < 2 && visible[vi + 2];
      const a = toRight ? visible[vi + 1].getBoundingClientRect() : (visible[vi - 2] || visible[vi - 1]).getBoundingClientRect();
      const b = toRight ? visible[vi + 2].getBoundingClientRect() : visible[vi - 1].getBoundingClientRect();
      const left = Math.min(a.left, b.left), right = Math.max(a.right, b.right);
      const put = () => {
        if (my !== token || active !== i) return;
        setInfo(i);
        const w = Math.min(right - left, 22 * 16);
        dinfo.style.width = w + 'px';
        dinfo.style.left = left - wr.left + (right - left - w) / 2 + 'px';
        dinfo.style.top = r.top - wr.top + r.height * 0.5 - dinfo.offsetHeight / 2 + 'px';
        dinfo.classList.add('on');
      };
      if (dinfo.classList.contains('on')) { dinfo.classList.remove('on'); later(put, 130); } else put();
    };
    const hide = () => { token++; sec.classList.remove('focus'); units.forEach((u) => u.classList.remove('on')); dinfo.classList.remove('on'); };
    const set = (i) => { if (busy) i = -1; if (i === active) return; active = i; if (i < 0) hide(); else show(i); };
    const under = (el) => { const w = el && el.closest ? el.closest('.doorway') : null; return w ? units.findIndex((u) => u.contains(w)) : -1; };
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; set(under(e.target)); }, op);
    addEventListener('scroll', () => { if (px >= 0) set(under(document.elementFromPoint(px, py))); }, op);
    root().addEventListener('pointerleave', () => set(-1), o);
    addEventListener('blur', () => set(-1), o);
    units.forEach((u, i) => {
      const w = $('.doorway', u);
      w.addEventListener('focus', () => { if (w.matches(':focus-visible')) set(i); }, o);
      w.addEventListener('blur', () => { if (px < 0 || under(document.elementFromPoint(px, py)) !== i) set(-1); }, o);
    });
    hoverSet = set;
  } else if (!MOBQ.matches) dinfo.style.display = 'none';

  // phones: the wall stays pinned while you scroll; each stretch of scrolling (or a sideways swipe) moves one door along
  const mRow = $('.doors__row', sec), mPin = $('.doors__pin', sec), mDots = $('.doors__dots', sec);
  let mIdx = 0, mForce = -1, mShown = -1, mCur = 0, mRaf = 0, mLast = 0, mSettle = 0, swipeLock = 0;
  const mSpan = () => Math.max(1, sec.offsetHeight - innerHeight);
  const mobY = (i) => sec.getBoundingClientRect().top + pageYOffset + (Math.min(3, Math.max(0, i)) / 3) * mSpan();
  const mDwell = (f) => { const i = Math.floor(f), t = f - i, u = Math.min(1, Math.max(0, (t - 0.2) / 0.6)); return i + u * u * (3 - 2 * u); };
  const mProgress = () => Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / mSpan()));
  const mTarget = () => (mForce >= 0 ? mForce : mDwell(mProgress() * 3));
  function mShow(i) {
    if (i === mShown) return;
    mShown = i; setInfo(i);
    mDots?.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === Math.min(3, i)));
    dinfo.getAnimations().forEach((a) => a.cancel());
    if (!R) dinfo.animate([{ opacity: 0, transform: 'translateY(.4rem)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function mFrame(now) {
    mRaf = 0;
    if (!MOBQ.matches) { mRow.style.transform = ''; return; }
    const dt = Math.min(64, now - (mLast || now)); mLast = now;
    const t = mTarget();
    mCur = R ? t : mCur + (t - mCur) * Math.min(1, (dt / 1000) * 10);
    mCur = Math.max(t - 1, Math.min(t + 1, mCur));
    if (Math.abs(t - mCur) < 0.001) mCur = t;
    const stepW = units[1].offsetLeft - units[0].offsetLeft;
    mRow.style.transform = `translate3d(${(-mCur * stepW).toFixed(2)}px,0,0)`;
    mIdx = Math.round(t); mShow(mForce >= 0 ? mForce : mIdx);
    if (mCur !== t) mRaf = requestAnimationFrame(mFrame);
  }
  const mApply = () => { if (!mRaf) mRaf = requestAnimationFrame(mFrame); };
  function mSize() {
    if (!MOBQ.matches) { mPin.style.removeProperty('--uw'); sec.classList.remove('compact'); return; }
    const fit = () => { const pr = mPin.getBoundingClientRect(), rr = mRow.getBoundingClientRect(); return Math.min(innerWidth * 0.6, (pr.bottom - rr.top - parseFloat(getComputedStyle(mRow).paddingTop) - 2) / 2.25); };
    sec.classList.remove('compact');
    let w = fit();
    if (w < 150) { sec.classList.add('compact'); w = fit(); }
    mPin.style.setProperty('--uw', Math.max(110, w).toFixed(1) + 'px');
    mApply();
  }
  mSize(); addEventListener('resize', mSize, o); document.fonts?.ready.then(() => { if (!ac.signal.aborted) mSize(); });
  const snapTo = (top) => scrollTo({ top, behavior: R ? 'auto' : 'smooth' });
  let touching = false;
  addEventListener('touchstart', () => { touching = true; }, { ...op, capture: true });
  addEventListener('touchend', () => { touching = false; }, { ...op, capture: true });
  function mFromScroll() {
    if (!MOBQ.matches || busy) return;
    mApply(); clearTimeout(mSettle);
    mSettle = later(function settle() {
      if (touching) { mSettle = later(settle, 120); return; }
      if (busy || mForce >= 0 || performance.now() < swipeLock) return;
      const r = sec.getBoundingClientRect(); if (r.top > 0 || r.bottom < innerHeight) return;
      const want = mobY(Math.round(mProgress() * 3));
      if (Math.abs(pageYOffset - want) > 2) snapTo(want);
    }, 220);
  }
  addEventListener('scroll', mFromScroll, op);
  addEventListener('resize', () => { mFromScroll(); mApply(); }, o);
  let tx0 = 0, ty0 = 0, i0 = 0;
  sec.addEventListener('touchstart', (e) => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; i0 = Math.round(mProgress() * 3); }, op);
  sec.addEventListener('touchend', (e) => {
    if (!MOBQ.matches || busy || mForce >= 0) return;
    const dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    swipeLock = performance.now() + 700;
    snapTo(mobY(Math.min(3, Math.max(0, i0 + (dx < 0 ? 1 : -1)))));
  }, op);
  if (MOBQ.matches) { mShown = -1; mShow(0); dinfo.classList.add('on'); mCur = mTarget(); mApply(); }

  const SECRET = 4, secretUnit = units[SECRET];
  const reveal = (on) => { sec.classList.toggle('reveal', on); if (on) secretUnit.removeAttribute('inert'); else secretUnit.setAttribute('inert', ''); };
  const openDoor = (i) => {
    if (busy) return;
    const top = MOBQ.matches ? mobY(Math.min(i, 3)) : sec.getBoundingClientRect().top + pageYOffset;
    if (Math.abs(pageYOffset - top) > 4) scrollTo({ top, behavior: R ? 'auto' : 'smooth' });
    const t0 = performance.now();
    const settle = () => {
      if (ac.signal.aborted) return;
      if (Math.abs(pageYOffset - top) > 24 && performance.now() - t0 < 1500) return requestAnimationFrame(settle);
      let wait = 0;
      if (MOBQ.matches) {
        const before = mForce >= 0 ? mForce : mIdx;
        if (i === SECRET) { reveal(true); mForce = SECRET; } else mIdx = i;
        mApply();
        if (i !== before) wait = R ? 0 : 560;
      } else if (i === SECRET && !sec.classList.contains('reveal')) { reveal(true); wait = R ? 0 : 850; }
      later(() => enter(i), wait);
    };
    requestAnimationFrame(settle);
  };
  function enter(i) {
    if (busy) return;
    busy = true; lift(); showBadge(false);
    hoverSet?.(-1); sec.classList.remove('focus'); units.forEach((u) => u.classList.remove('on')); dinfo.classList.remove('on');
    const d = doorsState[i];
    doorsState.forEach((x, k) => { if (k !== i) x.s.set(0); });
    d.u.classList.add('press'); later(() => d.u.classList.remove('press'), 380);
    later(() => d.s.set(1), R ? 0 : 170);
    later(() => through(i), R ? 0 : 760);
  }
  const swallow = (e) => e.preventDefault();
  let walkRaf = 0;
  function through(i) {
    const u = units[i], r = $('.opening', u).getBoundingClientRect(), dr = $('.door', u).getBoundingClientRect();
    const gapL = Math.min(Math.max(dr.right, r.left), r.right - 6);
    const gw = Math.max(r.right - gapL, 10), gh = r.height;
    const cx = (gapL + r.right) / 2, cy = r.top + gh * 0.5;
    addEventListener('wheel', swallow, { passive: false, signal: ac.signal }); addEventListener('touchmove', swallow, { passive: false, signal: ac.signal });
    $('.hp #cord')?.classList.add('away'); $('.hp .hdr')?.classList.add('away');
    const sr = sec.getBoundingClientRect();
    sec.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
    sec.classList.add('through');
    const tx = innerWidth / 2 - cx, ty = innerHeight / 2 - cy;
    const sEnd = Math.max(innerWidth / gw, innerHeight / gh) * 1.15;
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const t0 = performance.now(), D = R ? 1 : 1500;
    let handed = false;
    const step = (now) => {
      if (ac.signal.aborted) return;
      const p = Math.min(1, (now - t0) / D), e = ease(p), sc = Math.exp(Math.log(sEnd) * e), f = Math.min(1, e * 1.6);
      sec.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${sc})`;
      if (!handed && (sc >= sEnd / 1.15 || p >= 1)) { handed = true; $('#wallv')?.classList.add('on'); onThrough(i); }
      if (p < 1) walkRaf = requestAnimationFrame(step);
    };
    walkRaf = requestAnimationFrame(step);
  }
  window.openDoor = openDoor;
  return () => {
    ac.abort(); io?.disconnect(); timers.forEach(clearTimeout); cancelAnimationFrame(walkRaf); cancelAnimationFrame(mRaf);
    doorsState.forEach((d) => d.s.stop());
    if (window.openDoor === openDoor) delete window.openDoor;
  };
}

/* ---------- my story: dot on the line, rolling year, clock tunnel ---------- */
export function initStory(sec) {
  if (!sec) return () => {};
  const ac = new AbortController(), o = { signal: ac.signal };
  const line = sec.querySelector('.story__line'), list = sec.querySelector('.story__list');
  const chs = [...list.querySelectorAll('.ch')], N = chs.length;
  const cols = [...sec.querySelectorAll('.dg__c')], when = sec.querySelector('.story__when'), count = sec.querySelector('.story__count');
  const rail = sec.querySelector('.story__rail'), cv = sec.querySelector('.story__bg'), ctx = cv.getContext('2d');
  let shownYear = '', shown = -1;
  const setYear = (y) => { if (y === shownYear) return; shownYear = y; String(y).split('').forEach((d, k) => cols[k] && cols[k].style.setProperty('--d', d)); };
  const show = (i) => {
    if (i === shown) return; shown = i;
    chs.forEach((c, k) => c.classList.toggle('on', k === i));
    setYear(chs[i].dataset.y); when.textContent = chs[i].dataset.when; count.textContent = String(i + 1).padStart(2, '0');
    sec.classList.toggle('is-now', i === 0); sec.dataset.ch = i;
  };
  let W = 0, H = 0, dpr = 1, rgb = '26,24,24';
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const readRgb = () => { rgb = (getComputedStyle(root()).getPropertyValue('--fg-rgb') || '26,24,24').trim(); };
  const RINGS = 16, GAP = 340, FOCAL = 520, RR = 620, TICKS = 60;
  const dust = Array.from({ length: 70 }, () => ({ a: Math.random() * Math.PI * 2, r: 120 + Math.random() * 760, z: Math.random() * RINGS * GAP, s: 0.6 + Math.random() * 1.4 }));
  function tunnel(p, t) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.55, k = Math.min(W, H) / 900;
    const camZ = p * (N - 1) * GAP * 1.6 + t * 18, spin = -p * Math.PI * 1.5 - t * 0.02, len = RINGS * GAP;
    ctx.lineCap = 'round';
    for (let i = 0; i < RINGS; i++) {
      const z = (((i * GAP - camZ) % len) + len) % len + 60;
      const s = (FOCAL / z) * k, fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);
      if (fog <= 0.01) continue;
      const rr = RR * s, rot = spin + i * 0.21;
      ctx.strokeStyle = `rgba(${rgb},${(fog * 0.12).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 1.2 * s);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      const T = W < 768 ? 36 : TICKS, every = T / 12;
      for (const hour of [false, true]) {
        const l = (hour ? 46 : 18) * s;
        ctx.beginPath();
        for (let j = 0; j < T; j++) {
          if ((j % every === 0) !== hour) continue;
          const a = rot + (j / T) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
          ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l)); ctx.lineTo(cx + c * rr, cy + d * rr);
        }
        ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? 0.3 : 0.14)).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, (hour ? 3 : 1.4) * s); ctx.stroke();
      }
      const ha = rot * 3 + i;
      ctx.strokeStyle = `rgba(${rgb},${(fog * 0.16).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 2 * s);
      if (rr < Math.min(W, H) * 0.45) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * rr * 0.55, cy + Math.sin(ha) * rr * 0.55); ctx.stroke(); }
    }
    for (const q of dust) {
      const z = (((q.z - camZ * 1.1) % len) + len) % len + 40, s = (FOCAL / z) * k, fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
      const a = q.a + spin * 0.3;
      ctx.fillStyle = `rgba(${rgb},${(fog * 0.35).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(0.4, q.s * s * 2.2), 0, Math.PI * 2); ctx.fill();
    }
  }
  let firstY = 0, lastY = 0, endY = 0;
  const measure = () => {
    const mark = (c) => list.offsetTop + c.offsetTop + c.firstElementChild.offsetTop + 8;
    firstY = mark(chs[0]); lastY = mark(chs[N - 1]);
    const last = chs[N - 1]; endY = list.offsetTop + last.offsetTop + last.offsetHeight - parseFloat(getComputedStyle(last).paddingBottom);
    for (const el of [rail, sec.querySelector('.story__dtrack'), sec.querySelector('.story__ttrack')]) { el.style.setProperty('--r0', firstY + 'px'); el.style.setProperty('--rh', endY - firstY + 'px'); }
    if (innerWidth >= 768) size();
  };
  const RM = reduced();
  let raf = 0;
  function update() {
    raf = 0;
    const lr = line.getBoundingClientRect(), mid = innerHeight * 0.5;
    const y = Math.min(lastY, Math.max(firstY, mid - lr.top));
    const p = (y - firstY) / Math.max(1, lastY - firstY);
    sec.style.setProperty('--p', p.toFixed(4)); sec.style.setProperty('--warm', p.toFixed(3));
    sec.classList.toggle('at-start', p < 0.002);
    let i = 0; for (let k = 0; k < N; k++) if (lr.top + list.offsetTop + chs[k].offsetTop < mid + 40) i = k;
    show(i);
    if (innerWidth >= 768 && !RM && !root().classList.contains('lite')) tunnel(p, 0);
  }
  const q = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', q, { passive: true, signal: ac.signal });
  addEventListener('resize', () => { measure(); q(); }, o);
  const mo = new MutationObserver(() => { readRgb(); q(); }); mo.observe(root(), { attributes: true, attributeFilter: ['data-mode'] });
  readRgb(); measure(); show(0); update();
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) { measure(); q(); } });
  addEventListener('load', () => { measure(); q(); }, o);
  return () => { ac.abort(); mo.disconnect(); cancelAnimationFrame(raf); };
}

/* ---------- loader: the doors' colours stack up, then slide apart to open the page ---------- */
let introPlayed = false;
export function initLoader(loader, skip) {
  const ready = () => { document.body.classList.add('ready'); dispatchEvent(new Event('intro:ready')); };
  let seen = introPlayed;
  try { seen = seen || sessionStorage.getItem('introSeen') === '1'; sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (!loader || skip || seen) { loader?.remove(); introPlayed = true; ready(); return () => {}; }
  introPlayed = true;
  stopScroll();
  let done = false, dead = false;
  const timers = [];
  const bail = () => { if (done) return; done = true; loader.remove(); document.body.classList.add('ready'); startScroll(); dispatchEvent(new Event('intro:ready')); };
  timers.push(setTimeout(bail, 9000));
  const num = $('#ldCount', loader), pills = [...loader.querySelectorAll('.ld__pill')];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let got = 0.55;
  document.fonts?.ready.then(() => { got = Math.max(got, 0.85); });
  const loaded = () => { got = 1; };
  if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded, { once: true });
  timers.push(setTimeout(loaded, 5000));
  const paint = (p) => { loader.style.setProperty('--p', p.toFixed(3)); pills.forEach((el, k) => el.classList.toggle('on', p >= k / 6 + 0.02 || p >= 1)); };
  const FILL = 1600;
  let t0 = null, shown = 0;
  function tick(now) {
    if (dead) return;
    if (t0 === null) t0 = now;
    const want = Math.min(ease(Math.min(1, (now - t0) / FILL)), got);
    shown += (want - shown) * 0.18; if (want - shown < 0.002) shown = want;
    paint(shown); num.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    if (shown < 1) requestAnimationFrame(tick); else timers.push(setTimeout(finish, 520));
  }
  function finish() {
    loader.classList.add('out');
    timers.push(setTimeout(() => document.body.classList.add('ready'), 260));
    timers.push(setTimeout(bail, 1250));
  }
  if (reduced()) { num.textContent = '100'; paint(1); timers.push(setTimeout(finish, 500)); } else requestAnimationFrame(tick);
  return () => { dead = true; timers.forEach(clearTimeout); removeEventListener('load', loaded); bail(); };
}
