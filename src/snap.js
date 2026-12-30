import { reduced } from './lib.jsx';

// The page scrolls inside <main>, so a phone's address bar never changes the layout.
export const view = () => document.querySelector('.view');
export const onScroll = (f) => {
  window.addEventListener('scroll', f, { passive: true, capture: true });
  window.addEventListener('resize', f);
  return () => {
    window.removeEventListener('scroll', f, { capture: true });
    window.removeEventListener('resize', f);
  };
};

// The last movement of the finger decides: down goes to the next view, up to the one before,
// no matter how far the swipe went or where it started.
function thumb(el) {
  let y = 0;
  let dir = 0;
  const start = (e) => {
    y = e.touches[0].clientY;
    dir = 0;
  };
  const move = (e) => {
    const d = y - e.touches[0].clientY;
    if (Math.abs(d) < 3) return;
    dir = Math.sign(d);
    y = e.touches[0].clientY;
  };
  const end = () => {
    const h = el.clientHeight;
    const views = el.querySelectorAll('.snap').length - 1;
    const now = el.scrollTop / h;
    if (!dir || now > views - 0.01 || Math.abs(now - Math.round(now)) < 0.012) return;
    const to = dir > 0 ? Math.ceil(now) : Math.floor(now);
    requestAnimationFrame(() => el.scrollTo({ top: to * h, behavior: 'smooth' }));
  };
  el.addEventListener('touchstart', start, { passive: true });
  el.addEventListener('touchmove', move, { passive: true });
  el.addEventListener('touchend', end, { passive: true });
  return () => {};
}

// Magnetic views. Phones use the browser's own scroll snapping (see .snap in styles.css).
// With a mouse or trackpad the page finishes the movement by itself, always in the direction
// of the last scroll.
export function magnet(el) {
  if (reduced()) return () => {};
  if (!window.matchMedia('(pointer: fine)').matches) return thumb(el);
  let timer = 0;
  let raf = 0;
  let dir = 0;
  let seen = el.scrollTop;
  let going = 0;
  let pushed = false; // only the visitor's own scrolling is finished, never a jump from the menu
  const stop = () => {
    cancelAnimationFrame(raf);
    going = 0;
  };
  const glide = (to) => {
    const from = el.scrollTop;
    const len = 420 + Math.min(420, Math.abs(to - from) * 0.55);
    const t0 = performance.now();
    going = Math.sign(to - from);
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / len);
      el.scrollTop = from + (to - from) * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        going = 0;
        seen = to;
      }
    };
    raf = requestAnimationFrame(tick);
  };
  const settle = () => {
    if (going || !pushed) return;
    pushed = false;
    const y = el.scrollTop;
    const h = el.clientHeight;
    const top = el.getBoundingClientRect().top;
    const stops = [...el.querySelectorAll('.snap')].map((s) => Math.round(s.getBoundingClientRect().top - top + y));
    const last = stops.at(-1); // after this one the page scrolls freely
    if (last === undefined) return;
    if (y < last) {
      if (stops.some((s) => Math.abs(s - y) < 2)) return;
      const below = stops.findLast((s) => s <= y) ?? stops[0];
      const above = stops.find((s) => s > y) ?? last;
      return glide(dir < 0 ? below : above);
    }
    // further down only a light pull, when something is nearly in place and lies ahead
    const ahead = (to) => Math.abs(to - y) > 2 && Math.abs(to - y) < h * 0.14 && Math.sign(to - y) === dir;
    if (ahead(last)) return glide(last);
    for (const s of el.querySelectorAll('[data-magnet]')) {
      const b = s.getBoundingClientRect();
      if (b.height > h) continue;
      const to = Math.round(y + b.top - top - Math.max(64, (h - b.height) / 2));
      if (ahead(to)) return glide(to);
    }
  };
  const later = () => {
    if (going) return;
    clearTimeout(timer);
    timer = setTimeout(settle, 110);
  };
  const wheel = (e) => {
    if (e.ctrlKey) return;
    if (going && Math.sign(e.deltaY) === going) e.preventDefault();
    else {
      if (going) stop();
      pushed = true;
      if (e.deltaY) dir = Math.sign(e.deltaY);
      later();
    }
  };
  const scrolled = (e) => {
    if (e.target !== el) return;
    if (!going && Math.abs(el.scrollTop - seen) > 1) dir = Math.sign(el.scrollTop - seen);
    seen = el.scrollTop;
    later();
  };
  let held = false;
  const down = () => { held = true; stop(); clearTimeout(timer); };
  const up = () => { if (held) { held = false; pushed = true; later(); } };
  const key = (e) => {
    if (!/^(Arrow(Up|Down)|Page(Up|Down)|Space|Home|End)$/.test(e.code)) return;
    stop();
    pushed = true;
  };
  el.addEventListener('wheel', wheel, { passive: false });
  el.addEventListener('scroll', scrolled, { passive: true });
  el.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('keydown', key);
  return () => {
    stop();
    clearTimeout(timer);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('keydown', key);
  };
}
