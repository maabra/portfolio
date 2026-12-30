import { useRef, useState } from 'react';
import { Presets, clink, useT } from '../lib.jsx';

// My own simple drawing. The real studio turns a full 3D model.
const SETS = {
  white: { shell: '#f2f2ef', panel: '#15161a', touch: '#ececea', stick: '#1a1b1f', dpad: '#ecedee', face: '#ecedee', light: '#3d8bff' },
  night: { shell: '#23252b', panel: '#0d0e11', touch: '#1d1f24', stick: '#0f1013', dpad: '#2b2d33', face: '#2b2d33', light: '#7fd0ff' },
  red: { shell: '#b3142b', panel: '#120b0d', touch: '#a51026', stick: '#151013', dpad: '#c11d35', face: '#c11d35', light: '#ff8a5c' },
  lobby: { shell: '#5a2f17', panel: '#150c07', touch: '#e2b765', stick: '#d9a64f', dpad: '#ecc987', face: '#ecc987', light: '#ffd27a' },
  candy: { shell: '#ff9ec4', panel: '#fff3da', touch: '#8fd8ff', stick: '#ffd257', dpad: '#a88bff', face: '#7ee0b0', light: '#ff5fa2' },
};
const INKS = ['#f2f2ef', '#23252b', '#b3142b', '#e2b765', '#5a2f17', '#1f5fd6', '#7ee0b0', '#ff9ec4', '#a88bff', '#e8641b'];

export default function Pad() {
  const t = useT();
  const [c, setC] = useState(SETS.lobby);
  const [id, setId] = useState('lobby');
  const [part, setPart] = useState('shell');
  const ref = useRef(null);
  const names = { shell: t('Shell', 'Kućište'), panel: t('Middle', 'Sredina'), touch: t('Touchpad', 'Touchpad'), stick: t('Sticks', 'Palice'), dpad: t('Arrows', 'Strelice'), face: t('Buttons', 'Tipke'), light: t('Light', 'Svjetlo') };
  const on = (p) => ({ onClick: () => { setPart(p); clink(0.4); }, className: `part ${p === part ? 'sel' : ''}`, fill: c[p] });
  const tilt = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 34}deg`);
    ref.current.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -26}deg`);
  };
  return (
    <>
      <div className="toy-stage pad3" ref={ref} onPointerMove={tilt} onPointerLeave={() => { ref.current.style.setProperty('--ry', '0deg'); ref.current.style.setProperty('--rx', '0deg'); }}>
        <svg viewBox="0 0 420 280" role="group" aria-label={t('Controller', 'Kontroler')}>
          <defs>
            <linearGradient id="gl" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.35" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#000" stopOpacity="0.42" /></linearGradient>
            <radialGradient id="dome" cx="0.38" cy="0.3"><stop offset="0" stopColor="#fff" stopOpacity="0.6" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.35" /></radialGradient>
            <path id="shellp" d="M96 38C62 40 44 62 34 104C22 154 12 212 26 244C36 266 62 264 80 238C94 216 108 196 132 190H288C312 196 326 216 340 238C358 264 384 266 394 244C408 212 398 154 386 104C376 62 358 40 324 38C304 34 290 34 280 38H140C130 34 116 34 96 38Z" />
          </defs>
          <path d="M70 46C78 24 108 20 128 30L126 46ZM350 46C342 24 312 20 292 30L294 46Z" fill="#17181c" />
          <use href="#shellp" {...on('shell')} /><use href="#shellp" fill="url(#gl)" className="gloss" />
          <path d="M132 64C138 120 128 150 100 172C112 192 130 196 146 192H274C290 196 308 192 320 172C292 150 282 120 288 64Z" {...on('panel')} />
          <path d="M136 40H284L276 116Q274 124 264 124H156Q146 124 144 116Z" {...on('light')} style={{ filter: `drop-shadow(0 0 9px ${c.light})` }} />
          <path d="M142 38H278L271 112Q269 119 261 119H159Q151 119 149 112Z" {...on('touch')} /><path d="M142 38H278L271 112Q269 119 261 119H159Q151 119 149 112Z" fill="url(#gl)" className="gloss" opacity="0.7" />
          {[[154, 158], [266, 158]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}><circle r="33" fill="#08080a" /><circle r="26" {...on('stick')} /><circle r="26" fill="url(#dome)" className="gloss" /><circle r="17" fill="#000" opacity="0.25" className="gloss" /></g>
          ))}
          <g transform="translate(92 98)">{[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M-9 -30H9V-17L0 -8L-9 -17Z" {...on('dpad')} /><path d="M0 -26L4 -20H-4Z" fill="#000" opacity="0.35" className="gloss" /></g>)}</g>
          <g transform="translate(328 98)">{[[0, -23, 'M0 -5L5 4H-5Z'], [23, 0, 'M-4 0A4 4 0 1 0 4 0A4 4 0 1 0 -4 0Z'], [0, 23, 'M-4 -4L4 4M4 -4L-4 4'], [-23, 0, 'M-4 -4H4V4H-4Z']].map(([x, y, d]) => <g key={d} transform={`translate(${x} ${y})`}><circle r="11.5" {...on('face')} /><circle r="11.5" fill="url(#dome)" className="gloss" /><path d={d} stroke="#000" strokeOpacity="0.55" strokeWidth="1.8" fill="none" className="gloss" /></g>)}</g>
          {[122, 298].map((x) => <rect key={x} x={x - 3} y="54" width="6" height="16" rx="3" fill="#888" className="gloss" />)}
        </svg>
      </div>
      <div className="inks" role="group" aria-label={names[part]}><b>{names[part]}</b>{INKS.map((k) => <button key={k} type="button" aria-label={k} aria-pressed={c[part] === k} style={{ background: k }} onClick={() => { setC({ ...c, [part]: k }); setId(''); }} />)}</div>
      <Presets label={t('Colour sets', 'Boje')} value={id} onPick={(i) => { setId(i); setC(SETS[i]); clink(0.6); }} items={[{ id: 'lobby', name: t('Walnut and gold', 'Orah i zlato') }, { id: 'white', name: t('White', 'Bijeli') }, { id: 'night', name: t('Night', 'Noć') }, { id: 'red', name: t('Red', 'Crveni') }, { id: 'candy', name: t('Candy', 'Bombon') }]} />
    </>
  );
}
