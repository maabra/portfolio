import { useEffect, useRef, useState } from 'react';
import { Arrow, asset, clamp, Dial, fitCanvas, Presets, Reveal, useFrame, useT } from '../lib.jsx';
import { CARS, FILE, mountDrive } from '../revolo/drive.js';
import { Clip } from '../home/Home.jsx';
import Next from '../Next.jsx';
import { view } from '../snap.js';
import './revolo.css';

const DIALS = [['mass', 700, 5000, 50, ' kg'], ['engineForce', 3000, 26000, 500, ' N'], ['frontGrip', 0.2, 2.4, 0.02, ''], ['rearGrip', 0.2, 2.4, 0.02, ''], ['springRate', 12000, 80000, 500, ''], ['damperRate', 500, 12000, 100, '']];

function Yard() {
  const t = useT();
  const canvas = useRef(null);
  const g = useRef(null);
  const [car, setCar] = useState('file');
  const [vals, setVals] = useState(FILE);
  const [hud, setHud] = useState({ speed: 0, left: 28, air: 0, best: 0 });
  const [note, setNote] = useState('');
  const [sheet, setSheet] = useState(false);
  const [touched, setTouched] = useState(false);
  const [sound, setSound] = useState(false);
  const [stick, setStick] = useState(null);
  const names = { file: t('As in the file', 'Kao u datoteci'), drift: t('Drift', 'Drift'), ice: t('Ice rink', 'Klizalište'), truck: t('Overloaded', 'Pretovaren'), moon: t('Moon', 'Mjesec'), minus: t('Wrong minus', 'Krivi minus') };
  const notes = {
    file: '', drift: t('Less grip behind, more engine.', 'Manje prianjanja straga, više motora.'), ice: t('Grip 0.4 instead of 1.7. Good luck.', 'Prianjanje 0,4 umjesto 1,7. Sretno.'),
    truck: t('4.2 tonnes on the same springs.', '4,2 tone na istim oprugama.'), moon: t('Gravity divided by six. Find a ramp.', 'Gravitacija podijeljena sa šest. Nađi rampu.'),
    minus: t('One wrong minus in front of the damper. Watch the springs.', 'Jedan krivi minus ispred amortizera. Gledaj opruge.'),
  };

  useEffect(() => {
    g.current = mountDrive(canvas.current, {
      onReady: () => {},
      onHud: (h) => {
        if (h.event === 'all') setNote(t('All 28 down. Standing them up again.', 'Svih 28 srušeno. Opet ih slažem.'));
        else if (h.event === 'lost') setNote(t('It left the atmosphere. Here is a new one.', 'Napustio je atmosferu. Evo novog.'));
        else setHud(h);
      },
    });
    const held = {};
    const keys = (e) => {
      const map = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'h' };
      const k = map[e.code];
      if (!k || e.target.tagName === 'INPUT' || view().scrollTop > window.innerHeight * 0.5) return;
      e.preventDefault();
      held[k] = e.type === 'keydown';
      setTouched(true);
      g.current.input({ gas: held.u ? 1 : 0, brake: held.d ? 1 : 0, steer: (held.l ? 1 : 0) - (held.r ? 1 : 0), hand: held.h ? 1 : 0 });
    };
    window.addEventListener('keydown', keys);
    window.addEventListener('keyup', keys);
    return () => {
      window.removeEventListener('keydown', keys);
      window.removeEventListener('keyup', keys);
      g.current.dispose();
    };
  }, []);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(''), 4200);
    return () => clearTimeout(id);
  }, [note]);

  const pick = (id) => {
    const v = { ...FILE, ...CARS.find((c) => c.id === id).set };
    setCar(id);
    setVals(v);
    g.current.car(id, v);
    setNote(notes[id]);
  };
  const tune = (k, v) => {
    const n = { ...vals, [k]: v };
    setVals(n);
    g.current.car(car, n);
  };
  const pad = {
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const r = e.currentTarget.getBoundingClientRect();
      setStick({ x: e.clientX - r.left, y: e.clientY - r.top, dx: 0, dy: -22 });
      setTouched(true);
      g.current.input({ gas: 0.7, steer: 0, brake: 0 });
    },
    onPointerMove: (e) => {
      if (!stick) return;
      const r = e.currentTarget.getBoundingClientRect();
      let dx = e.clientX - r.left - stick.x;
      let dy = e.clientY - r.top - stick.y;
      const l = Math.hypot(dx, dy);
      if (l > 56) [dx, dy] = [(dx / l) * 56, (dy / l) * 56];
      setStick({ ...stick, dx, dy });
      const back = dy > 26;
      g.current.input({ steer: -clamp(dx / 46, -1, 1), gas: back ? 0 : clamp(0.45 + l / 80), brake: back ? 1 : 0 });
    },
    onPointerUp: () => { setStick(null); g.current.input({ gas: 0, steer: 0, brake: 0 }); },
    onPointerCancel: () => { setStick(null); g.current.input({ gas: 0, steer: 0, brake: 0 }); },
  };
  return (
    <section className={`stage yard ${sheet ? 'tuning' : ''}`}>
      <canvas ref={canvas} role="img" aria-label={t('A toy car in a small town. Drive with the arrow keys and space.', 'Autić u malom gradu. Vozi strelicama i razmaknicom.')} />
      <h1 className={touched ? 'gone' : ''}>Honkatsu <br />Revolo</h1>
      <div className="meter" style={{ '--a': clamp(hud.speed / 180) }}>
        <svg viewBox="0 0 120 74" aria-hidden="true"><path d="M10 66A50 50 0 0 1 110 66" pathLength="1" /><path d="M10 66A50 50 0 0 1 110 66" pathLength="1" className="val" /></svg>
        <b>{hud.speed}</b><span>km/h</span>
      </div>
      <p className="toast" role="status" key={note}>{note || (hud.air ? `${t('Air', 'Zrak')} ${hud.air.toFixed(1)} s` : '')}</p>
      <div className="cones"><b>{hud.left}</b> {t('still standing', 'još stoji')}{hud.best > 0 && <><br /><b>{hud.best.toFixed(1)} s</b> {t('best jump', 'najduži skok')}</>}</div>
      <div className="pad" {...pad}>
        {stick ? <i className="ring" style={{ left: stick.x, top: stick.y }}><u style={{ transform: `translate(${stick.dx}px,${stick.dy}px)` }} /></i>
          : <i className="ring idle"><u /></i>}
        {!touched && <span>{t('Put your thumb here and drive', 'Stavi palac ovdje i vozi')}</span>}
      </div>
      <button type="button" className="hand-brake" onPointerDown={() => { setTouched(true); g.current.input({ hand: 1 }); }} onPointerUp={() => g.current.input({ hand: 0 })} onPointerLeave={() => g.current.input({ hand: 0 })} onContextMenu={(e) => e.preventDefault()}>{t('Slide', 'Šlajf')}</button>
      <p className="keys">{t('Arrow keys to drive, space to slide', 'Strelice za vožnju, razmaknica za šlajf')}</p>
      <div className="deck">
        <div className="file" inert={!sheet}>
          <code>handling.txt</code>
          <div>{DIALS.map(([k, a, b, s, u]) => <Dial key={k} label={k} value={vals[k]} min={a} max={b} step={s} unit={u} onChange={(v) => tune(k, v)} />)}</div>
        </div>
        <div className="tools">
          <button type="button" aria-pressed={sheet} onClick={() => setSheet(!sheet)}>handling.txt</button>
          <button type="button" onClick={() => { g.current.reset(); setNote(''); }}>{t('Start again', 'Ispočetka')}</button>
          <button type="button" aria-pressed={sound} onClick={() => { setSound(!sound); g.current.sound(!sound); }}>{sound ? t('Sound on', 'Zvuk radi') : t('Sound off', 'Bez zvuka')}</button>
        </div>
        <Presets label={t('Car settings', 'Postavke auta')} value={car} onPick={pick} items={CARS.map((c) => ({ id: c.id, name: names[c.id] }))} />
      </div>
    </section>
  );
}

// Police sight, seen from above. Drag the car behind a house and the line breaks.
const HOUSES = [[0.14, 0.16, 0.2, 0.2], [0.44, 0.1, 0.16, 0.26], [0.72, 0.18, 0.18, 0.18], [0.1, 0.52, 0.16, 0.3], [0.38, 0.5, 0.24, 0.16], [0.74, 0.5, 0.14, 0.32], [0.4, 0.78, 0.2, 0.12]];
function Sight() {
  const t = useT();
  const ref = useRef(null);
  const s = useRef({ x: 0.31, y: 0.44, tx: 0.31, ty: 0.44, a: 0, heat: 1.2, lost: 0, mode: 'free', cops: [{ x: 0.05, y: 0.45, vx: 0, vy: 0, a: 0 }, { x: 0.94, y: 0.44, vx: 0, vy: 0, a: 0 }, { x: 0.65, y: 0.95, vx: 0, vy: 0, a: 0 }] });
  const [mode, setMode] = useState('free');
  const label = { free: t('Nobody has seen you yet.', 'Još te nitko nije vidio.'), chase: t('They see you.', 'Vide te.'), losing: t('Line of sight broken. Stay hidden.', 'Izgubili su te iz vida. Ostani skriven.'), cool: t('They are searching in the wrong street.', 'Traže u krivoj ulici.'), away: t('You got away.', 'Pobjegao si.'), caught: t('Busted.', 'Uhvaćen.') };
  useFrame(ref, (dt, time) => {
    const [c, w, h] = fitCanvas(ref.current);
    const S = s.current;
    const inside = (x, y, m = 0.028) => HOUSES.some(([a, b, d, e]) => x > a - m && x < a + d + m && y > b - m * (w / h) && y < b + e + m * (w / h));
    const px = S.x;
    const py = S.y;
    let dx = S.tx - S.x;
    let dy = S.ty - S.y;
    const l = Math.hypot(dx, dy);
    const v = Math.min(l * 6, 0.62) * dt;
    if (l > 0.004) {
      dx = (dx / l) * v;
      dy = (dy / l) * v;
      if (!inside(S.x + dx, S.y)) S.x += dx;
      if (!inside(S.x, S.y + dy)) S.y += dy;
      if (Math.hypot(S.x - px, S.y - py) > 0.0008) S.a = Math.atan2((S.y - py) * h, (S.x - px) * w);
    }
    const blocked = (x, y) => {
      for (let i = 1; i < 40; i++) if (inside(x + ((S.x - x) * i) / 40, y + ((S.y - y) * i) / 40, 0)) return true;
      return false;
    };
    let see = false;
    c.fillStyle = '#3a2718';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(236,203,134,.25)';
    c.lineWidth = 2;
    c.setLineDash([12, 12]);
    for (const q of [0.45, 0.72]) { c.beginPath(); c.moveTo(0, h * q); c.lineTo(w, h * q); c.stroke(); }
    for (const q of [0.33, 0.67]) { c.beginPath(); c.moveTo(w * q, 0); c.lineTo(w * q, h); c.stroke(); }
    c.setLineDash([]);
    const chasing = S.mode !== 'free' && S.mode !== 'away' && S.mode !== 'caught';
    S.cops.forEach((p, i) => {
      p.sees = S.mode !== 'caught' && Math.hypot((p.x - S.x) * w, (p.y - S.y) * h) < Math.max(w, h) * 0.62 && !blocked(p.x, p.y);
      see ||= p.sees;
      if (p.sees) S.last = [S.x, S.y];
      const goal = chasing && S.last && S.mode !== 'cool' ? S.last : [0.5 + Math.cos(time * 0.25 + i * 2.1) * 0.46, 0.5 + Math.sin(time * 0.33 + i * 2.1) * 0.46];
      const ga = Math.atan2(goal[1] - p.y, goal[0] - p.x);
      const sp = (chasing ? 0.17 : 0.08) * dt;
      // feel for the free direction closest to the goal
      for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) {
        const nx = p.x + Math.cos(ga + o) * sp;
        const ny = p.y + Math.sin(ga + o) * sp;
        if (!inside(p.x + Math.cos(ga + o) * 0.04, p.y + Math.sin(ga + o) * 0.04, 0.02)) {
          p.x = clamp(nx, 0.02, 0.98);
          p.y = clamp(ny, 0.03, 0.97);
          p.a = Math.atan2(Math.sin(ga + o) * h, Math.cos(ga + o) * w);
          break;
        }
      }
      if (p.sees) {
        const g = c.createLinearGradient(p.x * w, p.y * h, S.x * w, S.y * h);
        g.addColorStop(0, 'rgba(255,90,50,.9)');
        g.addColorStop(1, 'rgba(255,200,110,.5)');
        c.strokeStyle = g;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(p.x * w, p.y * h);
        c.lineTo(S.x * w, S.y * h);
        c.stroke();
      }
      if (chasing && Math.hypot((p.x - S.x) * w, (p.y - S.y) * h) < 26) S.near = (S.near || 0) + dt;
    });
    // the same steps as PursuitDirector.cs: 5 s without sight, then 8 s cooldown
    if (S.mode === 'caught' || S.mode === 'away') {
      if ((S.t += dt) > 2.6) Object.assign(S, { mode: 'free', t: 0, near: 0, lost: 0, x: 0.31, y: 0.44, tx: 0.31, ty: 0.44, cops: S.cops.map((p, i) => ({ ...p, x: [0.05, 0.94, 0.65][i], y: [0.45, 0.94, 0.95][i] })) });
    } else if (see) {
      S.mode = 'chase';
      S.lost = 0;
    } else if (S.mode !== 'free') {
      S.lost += dt;
      S.mode = S.lost > 13 ? 'away' : S.lost > 5 ? 'cool' : 'losing';
      S.t = 0;
    }
    if (S.near > 0.9 && S.mode !== 'caught') Object.assign(S, { mode: 'caught', t: 0 });
    HOUSES.forEach(([a, b, d, e], i) => {
      const [x, y, q, r] = [a * w, b * h, d * w, e * h];
      c.fillStyle = 'rgba(0,0,0,.4)';
      c.fillRect(x + 7, y + 9, q, r);
      c.fillStyle = ['#a96a3a', '#d3a869', '#7c4427', '#c58e54'][i % 4];
      c.fillRect(x, y, q, r);
      c.strokeStyle = 'rgba(255,230,180,.5)';
      c.lineWidth = 1.5;
      for (let k = 1; k < 3; k++) c.strokeRect(x + k * 6, y + k * 6, q - k * 12, r - k * 12);
    });
    const draw = (x, y, a, col, cop) => {
      c.save();
      c.translate(x * w, y * h);
      c.rotate(a);
      c.fillStyle = 'rgba(0,0,0,.4)';
      c.fillRect(-13, -6, 30, 18);
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(-15, -9, 30, 18, 5);
      c.fill();
      c.fillStyle = '#1d110a';
      c.fillRect(2, -7, 6, 14);
      if (cop) {
        c.fillStyle = Math.sin(time * 14) > 0 ? '#ff4a2a' : '#4a9dff';
        c.fillRect(-7, -7, 5, 14);
      }
      c.restore();
    };
    S.cops.forEach((p) => draw(p.x, p.y, p.a, '#f1eadb', chasing));
    if (S.lost > 0 && chasing) {
      c.strokeStyle = '#a9e08a';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(S.x * w, S.y * h, 26, -1.57, -1.57 + (S.lost / 13) * 6.283);
      c.stroke();
    }
    draw(S.x, S.y, S.a, '#eccb86');
    if (S.mode !== mode) setMode(S.mode);
  });
  const go = (e) => {
    if (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    Object.assign(s.current, { tx: clamp((e.clientX - r.left) / r.width, 0.03, 0.97), ty: clamp((e.clientY - r.top) / r.height, 0.03, 0.97) });
  };
  return (
    <>
      <p className={`sight-say ${mode}`} role="status">{label[mode]}</p>
      <canvas ref={ref} className="sight" onPointerDown={go} onPointerMove={go} role="img" aria-label={t('Small town seen from above. Drag the gold car.', 'Gradić odozgo. Povlači zlatni auto.')} />
    </>
  );
}

export default function Revolo() {
  const t = useT();
  const [clip, setClip] = useState('chase');
  return (
    <>
      <Yard />
      <section className="block">
        <Reveal as="h2">{t('From the game', 'Iz igre')}</Reveal>
        <p>{t('The real thing runs in Unity with C#. These two clips are recorded straight from it.', 'Prava igra radi u Unityju, pisana u C#. Ove dvije snimke dolaze ravno iz nje.')}</p>
        <Presets label={t('Clips', 'Snimke')} value={clip} onPick={setClip} items={[{ id: 'chase', name: t('Police chase', 'Potjera') }, { id: 'ice', name: t('On ice', 'Na ledu') }]} />
        <div className="film"><Clip name={clip} /></div>
      </section>
      <section className="block">
        <Reveal as="h2">{t('The police have to see you', 'Policija te mora vidjeti')}</Reveal>
        <p>{t('In the game a patrol does not know where you are. It needs a clear line. Drag the gold car behind a house and count to thirteen.', 'Patrola u igri ne zna gdje si. Treba joj čist pogled. Povuci zlatni auto iza kuće i broji do trinaest.')}</p>
        <Sight />
      </section>
      <section className="block words">
        <Reveal as="h2">{t('Why a text file', 'Zašto tekstualna datoteka')}</Reveal>
        <div className="cols">
          <p>{t('Every car in the game is a text file. I change a number, press F5 and the car that is already driving changes under me. The dials above do the same thing, with the same names.', 'Svaki auto u igri je tekstualna datoteka. Promijenim broj, pritisnem F5 i auto koji već vozi promijeni se poda mnom. Kotačići gore rade isto, s istim imenima.')}</p>
          <p>{t('The car has no ready-made wheel physics. Four rays point down and each one is a spring. The preset “Wrong minus” shows what one sign can do: the damper adds energy instead of taking it. The car leaves.', 'Auto nema gotovu fiziku kotača. Četiri zrake gledaju dolje i svaka je opruga. „Krivi minus” pokazuje što može jedan predznak: amortizer dodaje energiju umjesto da je oduzima i auto ode.')}</p>
        </div>
      </section>
      <Next floor={2} />
    </>
  );
}
