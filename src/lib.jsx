import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const asset = (p) => `${import.meta.env.BASE_URL}${p}`;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small seeded random generator (mulberry32), so every preset always looks the same.
export function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const Lang = createContext({ lang: 'en', setLang() {} });
export const useT = () => {
  const { lang } = useContext(Lang);
  return (en, hr) => (lang === 'hr' ? hr : en);
};

// True once the element has been seen, so entrances play a single time.
export function useSeen(margin = '-12% 0px') {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, seen] = useSeen();
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

// Runs fn(dt, time) every frame, only while the element is on screen and the tab is open.
export function useFrame(ref, fn, deps = []) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    let id = 0;
    let last = 0;
    let visible = false;
    const tick = (now) => {
      id = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      cb.current(dt, now / 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      if (visible) {
        last = performance.now();
        id = requestAnimationFrame(tick);
      }
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(id);
    };
  }, deps);
}

// Keeps a 2D canvas as sharp as the screen. Returns the context scaled to CSS pixels.
export function fitCanvas(canvas, max = 2) {
  const r = Math.min(max, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
    canvas.width = Math.round(w * r);
    canvas.height = Math.round(h * r);
  }
  const c = canvas.getContext('2d');
  c.setTransform(r, 0, 0, r, 0, 0);
  return [c, w, h];
}

// The row of ready-made settings under every demo.
export function Presets({ label, items, value, onPick }) {
  const row = useRef(null);
  useEffect(() => {
    const el = row.current?.querySelector('[aria-pressed="true"]');
    if (el) row.current.scrollTo({ left: el.offsetLeft - row.current.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  return (
    <div className="presets" role="group" aria-label={label} ref={row}>
      {items.map((p) => (
        <button key={p.id} type="button" aria-pressed={p.id === value} onClick={() => onPick(p.id, p)}>
          {p.icon && <i aria-hidden="true">{p.icon}</i>}
          {p.name}
        </button>
      ))}
    </div>
  );
}

export function Dial({ label, value, min, max, step = 1, onChange, unit = '', show }) {
  return (
    <label className="dial" style={{ '--v': (value - min) / (max - min) }}>
      <span>{label}</span>
      <output>{show ? show(value) : value}{unit}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

// Tiny sound kit. Nothing plays before the visitor has touched something.
let ac;
export const audio = () => {
  ac ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
};
export function tone(freq, len = 0.2, { type = 'sine', vol = 0.12, when = 0, slide = 0 } = {}) {
  try {
    const a = audio();
    const t = a.currentTime + when;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + len + 0.02);
  } catch { /* no sound, no problem */ }
}
export const clink = (v = 1) => [2100, 3170, 4430].forEach((f, i) => tone(f * (0.96 + Math.random() * 0.08), 0.35 - i * 0.08, { vol: 0.035 * v }));

export const Arrow = ({ back }) => (
  <svg className="arrow" viewBox="0 0 44 16" aria-hidden="true" style={back && { transform: 'scaleX(-1)' }}>
    <path d="M0 8h41M34 1l7 7-7 7M27 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
