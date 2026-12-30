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

// Magnetic views. One piece of code does all of it, for finger, wheel, keys and scroll bar,
// so nothing can pull against it. The page always finishes in the direction of the last movement.
export function magnet(el) {
  if (reduced()) return () => {};
  let timer = 0;
  let raf = 0;
  let dir = 0; // the last movement: 1 down, -1 up
  let seen = el.scrollTop;
  let going = 0;
  let since = 0;
  let against = 0;
  let quiet = 0; // until then the tail of a trackpad swipe is swallowed
  let wheeled = 0;
  let pushed = false; // only the visitor's own scrolling is finished, never a jump from the menu
  const stops = () => {
    const top = el.getBoundingClientRect().top - el.scrollTop;
    return [...el.querySelectorAll('.snap')].map((s) => Math.round(s.getBoundingClientRect().top - top));
  };
  // turning the phone or changing the window keeps the view that was open
  let tall = el.clientHeight;
  let open = 0;
  const note = () => {
    if (el.clientHeight === tall) open = stops().findIndex((s) => Math.abs(s - el.scrollTop) < 2);
  };
  const resized = () => {
    if (el.clientHeight === tall) return;
    tall = el.clientHeight;
    if (open < 0) return;
    stop();
    el.scrollTop = seen = stops()[open] ?? el.scrollTop;
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    going = 0;
  };
  const glide = (to, soft) => {
    stop();
    const from = el.scrollTop;
    if (Math.abs(to - from) < 1) return;
    const len = 380 + Math.min(420, Math.abs(to - from) * 0.55);
    const t0 = performance.now();
    going = Math.sign(to - from);
    since = t0;
    against = 0;
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / len));
      el.scrollTop = from + (to - from) * (soft ? 1 - (1 - k) ** 3 : k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        going = 0;
        pushed = false;
        seen = to;
      }
    };
    raf = requestAnimationFrame(tick);
  };
  const next = (soft) => {
    const y = el.scrollTop;
    const all = stops();
    if (!all.length || y >= all.at(-1) || all.some((s) => Math.abs(s - y) < 2)) return false;
    const below = all.findLast((s) => s <= y) ?? all[0];
    const above = all.find((s) => s > y);
    glide(dir > 0 || (!dir && above - y < y - below) ? above : below, soft);
    return true;
  };
  const settle = () => {
    if (going || !pushed || finger) return;
    pushed = false;
    if (next()) return;
    const y = el.scrollTop;
    const h = el.clientHeight;
    const last = stops().at(-1); // after this one the page scrolls freely
    if (last === undefined || y < last) return;
    // further down only a light pull, when something is nearly in place and lies ahead
    const ahead = (to) => Math.abs(to - y) > 2 && Math.abs(to - y) < h * 0.14 && Math.sign(to - y) === dir;
    if (ahead(last)) return glide(last);
    const top = el.getBoundingClientRect().top;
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

  // ---------- wheel and trackpad ----------
  const wheel = (e) => {
    if (e.ctrlKey || !e.deltaY) return;
    const now = performance.now();
    const d = Math.sign(e.deltaY);
    if (going) {
      e.preventDefault();
      if (d === going) {
        against = 0;
        quiet = now + 160;
        return;
      }
      // turning round takes a real push, not the bounce of a wheel
      against += Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1);
      if (now - since < 160 || against < 50) return;
      dir = d;
      next();
      return;
    }
    if (now < quiet && d === dir) {
      e.preventDefault();
      quiet = now + 90;
      return;
    }
    pushed = true;
    against = d === dir || now - wheeled > 300 ? 0 : against + Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1);
    if (!against || against > 24) dir = d;
    wheeled = now;
    later();
  };
  const scrolled = (e) => {
    if (e.target !== el) return;
    const d = el.scrollTop - seen;
    if (!going && !finger && Math.abs(d) > 1 && performance.now() - wheeled > 400) dir = Math.sign(d);
    seen = el.scrollTop;
    note();
    if (!finger) later();
  };

  // ---------- finger ----------
  // Between the full views the page follows the finger itself. Below them the browser scrolls.
  let finger = null;
  const own = (n) => {
    for (; n && n !== el; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.touchAction === 'none' || (/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 1)) return true;
    }
    return false;
  };
  const start = (e) => {
    clearTimeout(timer);
    stop();
    const p = e.touches[0];
    finger = { x: p.clientX, y: p.clientY, turn: p.clientY, from: el.scrollTop, t: performance.now(), hold: e.target.closest('[data-hold]') };
    finger.how = e.touches.length > 1 || (!finger.hold && own(e.target)) ? 'browser' : '';
  };
  const move = (e) => {
    const f = finger;
    if (!f || f.how === 'browser') return;
    const p = e.touches[0];
    const dy = f.y - p.clientY;
    if (!f.how) {
      if (Math.max(Math.abs(dy), Math.abs(p.clientX - f.x)) < (f.hold ? 18 : 4)) return;
      // a button that wants to be held: only a quick swipe over it scrolls
      if (f.hold && performance.now() - f.t > 260) {
        f.how = 'browser';
        return;
      }
      const last = stops().at(-1) ?? -1;
      const inside = f.from < last - 1 || (f.from < last + 1.5 && dy < 0);
      if (e.touches.length > 1 || !e.cancelable || !inside || Math.abs(p.clientX - f.x) > Math.abs(dy)) {
        f.how = 'browser';
        return;
      }
      f.how = 'mine';
      f.last = last;
      dir = Math.sign(dy);
      f.turn = p.clientY;
      f.y = p.clientY + dir * 4; // even the shortest swipe has a direction
    }
    if (e.cancelable) e.preventDefault();
    el.scrollTop = Math.min(f.last, f.from + f.y - p.clientY);
    // a change of direction counts after a few pixels, so a shaking thumb changes nothing
    f.turn = dir > 0 ? Math.min(f.turn, p.clientY) : Math.max(f.turn, p.clientY);
    if (Math.abs(p.clientY - f.turn) > 7) {
      dir = -dir;
      f.turn = p.clientY;
    }
  };
  const end = (e) => {
    if (e.touches.length || !finger) return;
    const mine = finger.how !== 'browser';
    finger = null;
    pushed = true;
    if (!mine || !next(true)) later();
  };

  // ---------- keys and scroll bar ----------
  let held = false;
  const down = (e) => {
    if (e.pointerType === 'touch') return;
    held = true;
    stop();
    clearTimeout(timer);
  };
  const up = () => {
    if (!held) return;
    held = false;
    pushed = true;
    later();
  };
  const key = (e) => {
    if (!/^(Arrow(Up|Down)|Page(Up|Down)|Space|Home|End)$/.test(e.code)) return;
    stop();
    pushed = true;
    wheeled = 0;
  };
  const off = new AbortController();
  const on = (who, what, f, passive = true) => who.addEventListener(what, f, { passive, signal: off.signal });
  on(el, 'wheel', wheel, false);
  on(el, 'scroll', scrolled);
  on(el, 'touchstart', start);
  on(el, 'touchmove', move, false);
  on(el, 'touchend', end);
  on(el, 'touchcancel', end);
  on(el, 'pointerdown', down);
  on(window, 'pointerup', up);
  on(window, 'keydown', key);
  on(window, 'resize', resized);
  note();
  return () => {
    stop();
    clearTimeout(timer);
    off.abort();
  };
}
