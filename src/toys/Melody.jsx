import { useEffect, useRef, useState } from 'react';
import { damp, fitCanvas, Presets, tone, useFrame, useT } from '../lib.jsx';

// Port of Genetic.hs: 100 melodies of 8 notes, the better half stays, children are cut
// from two parents and get one new note.
const R = Math.random;
const note = () => 60 + Math.floor(R() * 24);
const count = (m, f) => m.slice(1).filter((n, i) => f(Math.abs(n - m[i]))).length;
const RULES = {
  first: (m) => count(m, (d) => d <= 2),
  final: (m) => count(m, (d) => d <= 3) - 0.5 * count(m, (d) => d === 0) + 0.3 * new Set(m).size,
};
const step = (pop, f) => {
  const best = [...pop].sort((a, b) => f(b) - f(a)).slice(0, 50);
  const pick = () => best[Math.floor(R() * 50)];
  return [...best, ...Array.from({ length: 50 }, () => {
    const p = 1 + Math.floor(R() * 7);
    const c = [...pick().slice(0, p), ...pick().slice(p)];
    c[Math.floor(R() * 8)] = note();
    return c;
  })];
};
const SAVED = { m1: [60, 64, 62, 60, 62, 64, 65, 67], v3: [66, 64, 62, 68, 66, 64, 62, 61] };

export default function Melody() {
  const t = useT();
  const ref = useRef(null);
  const [id, setId] = useState('m1');
  const [gen, setGen] = useState(null);
  const [playing, setPlaying] = useState(false);
  const s = useRef({ m: SAVED.m1, y: SAVED.m1.map((n) => n), ghosts: [], hit: Array(8).fill(0), timers: [] });
  const stop = () => { s.current.timers.forEach(clearTimeout); s.current.timers = []; };
  useEffect(() => stop, []);
  const play = () => {
    stop();
    setPlaying(true);
    const m = s.current.m;
    for (let i = 0; i < 16; i++) s.current.timers.push(setTimeout(() => {
      const k = i % 8;
      s.current.hit[k] = 1;
      const f = 440 * 2 ** ((m[k] - 69) / 12);
      tone(f, 0.55, { type: 'triangle', vol: 0.16 });
      tone(f * 2, 0.3, { vol: 0.05 });
      if (k % 4 === 0) tone(f / 4, 0.7, { type: 'triangle', vol: 0.12 });
    }, i * 250));
    s.current.timers.push(setTimeout(() => setPlaying(false), 4100));
  };
  const pick = (i) => {
    setId(i);
    stop();
    setPlaying(false);
    const S = s.current;
    if (SAVED[i]) {
      S.m = SAVED[i];
      S.ghosts = [];
      setGen(null);
      return play();
    }
    let pop = Array.from({ length: 100 }, () => Array.from({ length: 8 }, note));
    const show = (g) => {
      const f = RULES[i];
      S.m = [...pop].sort((a, b) => f(b) - f(a))[0];
      S.ghosts = pop.slice(0, 26);
      setGen(g);
    };
    show(0);
    for (let g = 1; g <= 20; g++) S.timers.push(setTimeout(() => { pop = step(pop, RULES[i]); show(g); if (g === 20) play(); }, g * 130));
  };
  useFrame(ref, (dt) => {
    const [c, w, h] = fitCanvas(ref.current);
    const S = s.current;
    c.fillStyle = '#170d07';
    c.fillRect(0, 0, w, h);
    const Y = (n) => h - 34 - ((n - 60) / 23) * (h - 68);
    const cw = (w - 24) / 8;
    for (let n = 60; n < 84; n++) {
      c.fillStyle = [1, 3, 6, 8, 10].includes(n % 12) ? 'rgba(0,0,0,.35)' : 'rgba(236,203,134,.06)';
      c.fillRect(12, Y(n) - (h - 68) / 48, w - 24, (h - 68) / 24 - 1);
    }
    c.fillStyle = 'rgba(236,203,134,.13)';
    for (const g of S.ghosts) g.forEach((n, i) => c.fillRect(14 + i * cw, Y(n) - 3, cw - 4, 6));
    S.m.forEach((n, i) => {
      S.y[i] = damp(S.y[i], n, 14, dt);
      S.hit[i] = Math.max(0, S.hit[i] - dt * 2.6);
      const x = 14 + i * cw;
      const y = Y(S.y[i]);
      const g = c.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0, '#b98438'); g.addColorStop(0.4, '#fbeec6'); g.addColorStop(1, '#cf9d4e');
      c.shadowColor = '#ffcf70';
      c.shadowBlur = S.hit[i] * 40;
      c.fillStyle = S.hit[i] > 0.6 ? '#fffbe8' : g;
      const e = S.hit[i] * 5;
      c.fillRect(x - e / 2, y - 9 - e, cw - 5 + e, 18 + e * 2);
      c.shadowBlur = 0;
    });
  });
  const say = gen !== null ? `${t('Generation', 'Generacija')} ${gen} ${t('of 20', 'od 20')}` : t('A melody the program really saved', 'Melodija koju je program stvarno spremio');
  return (
    <>
      <button type="button" className="toy-stage roll" onClick={play} aria-label={t('Play the melody', 'Pusti melodiju')}><canvas ref={ref} /><b>{say}</b>{!playing && <i>{t('Tap to hear it', 'Dodirni i poslušaj')}</i>}</button>
      <Presets label={t('Melodies', 'Melodije')} value={id} onPick={pick} items={[{ id: 'm1', name: t('Saved melody 1', 'Spremljena 1') }, { id: 'v3', name: t('Saved melody 2', 'Spremljena 2') }, { id: 'final', name: t('Evolve a new one', 'Razvij novu') }, { id: 'first', name: t('With the first rule', 'Po prvom pravilu') }]} />
    </>
  );
}
