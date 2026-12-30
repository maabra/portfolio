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

// A slow short swipe would slide back. From a tenth of the screen on it goes to the next view.
function thumb(el) {
  let from = 0;
  let y0 = 0;
  const start = (e) => {
    from = Math.round(el.scrollTop / el.clientHeight);
    y0 = e.touches[0].clientY;
  };
  const end = (e) => {
    const h = el.clientHeight;
    const views = el.querySelectorAll('.snap').length - 1;
    const moved = (y0 - e.changedTouches[0].clientY) / h;
    const to = from + Math.sign(moved);
    const now = el.scrollTop / h;
    if (Math.abs(moved) < 0.1 || to < 0 || to > views || from > views || now > views - 0.02) return;
    if (Math.abs(now - from) < 0.04 || Math.sign(now - from) !== Math.sign(moved)) return; // the swipe was for something else
    requestAnimationFrame(() => el.scrollTo({ top: to * h, behavior: 'smooth' }));
  };
  el.addEventListener('touchstart', start, { passive: true });
  el.addEventListener('touchend', end, { passive: true });
  return () => {};
}

// Magnetic views. Phones use the browser's own scroll snapping (see .snap in styles.css).
// With a mouse or trackpad the page finishes the movement by itself: a small push into the
// next full view, or back to the last one if the push was tiny.
export function magnet(el) {
  if (reduced()) return () => {};
  if (!window.matchMedia('(pointer: fine)').matches) return thumb(el);
  let timer = 0;
  let raf = 0;
  let rest = el.scrollTop;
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
        rest = to;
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
      if (stops.some((s) => Math.abs(s - y) < 2)) return void (rest = y);
      const below = stops.findLast((s) => s <= y) ?? stops[0];
      const above = stops.find((s) => s > y) ?? last;
      const part = (y - below) / (above - below);
      glide(y > rest ? (part > 0.06 ? above : below) : part < 0.94 ? below : above);
      return;
    }
    rest = y;
    // further down only a light pull, when something to play with is nearly in place
    for (const s of el.querySelectorAll('[data-magnet]')) {
      const b = s.getBoundingClientRect();
      if (b.height > h) continue;
      const to = Math.round(y + b.top - top - Math.max(64, (h - b.height) / 2));
      if (Math.abs(to - y) > 2 && Math.abs(to - y) < h * 0.14) return glide(to);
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
      later();
    }
  };
  const scrolled = (e) => e.target === el && later();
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
