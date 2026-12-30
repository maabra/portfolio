import { useEffect, useRef, useState } from 'react';
import { Dial, Presets, useT } from '../lib.jsx';

const S = 256;
const grad = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const DRAW = {
  record(c) {
    c.fillStyle = grad(c, '#b3271d', '#5e0f0a'); c.beginPath(); c.roundRect(8, 8, 240, 240, 44); c.fill();
    for (const [r, k] of [[100, '#17120f'], [80, '#38302a'], [76, '#17120f'], [58, '#443a32'], [54, '#17120f'], [36, '#ffd06a'], [8, '#17120f']]) { c.fillStyle = k; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; for (const a of [-0.9, 2.24]) { c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 98, a, a + 0.3); c.fill(); }
  },
  folder(c) {
    c.fillStyle = '#c4790f'; c.beginPath(); c.roundRect(14, 46, 110, 60, 14); c.roundRect(14, 66, 228, 150, 14); c.fill();
    c.fillStyle = '#f7f3e4'; c.fillRect(38, 80, 180, 90);
    c.fillStyle = grad(c, '#ffd968', '#f0a51f'); c.beginPath(); c.roundRect(14, 104, 228, 116, 14); c.fill();
    c.fillStyle = '#a45f06'; c.beginPath(); c.arc(128, 162, 24, 0, 7); c.fill();
  },
  cat(c) {
    c.fillStyle = grad(c, '#2a4ca8', '#132255'); c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill();
    c.fillStyle = grad(c, '#ffb45c', '#e0701f'); c.beginPath(); c.moveTo(56, 44); c.lineTo(104, 80); c.lineTo(152, 80); c.lineTo(200, 44); c.lineTo(206, 150); c.arc(128, 146, 78, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = '#fff'; for (const x of [96, 160]) { c.beginPath(); c.ellipse(x, 134, 17, 21, 0, 0, 7); c.fill(); }
    c.fillStyle = '#101010'; for (const x of [98, 158]) { c.beginPath(); c.ellipse(x, 137, 8, 14, 0, 0, 7); c.fill(); }
    c.fillStyle = '#742a10'; c.beginPath(); c.moveTo(116, 166); c.lineTo(140, 166); c.lineTo(128, 180); c.fill();
  },
  chart(c) {
    c.fillStyle = grad(c, '#0f7a55', '#063d2b'); c.beginPath(); c.roundRect(10, 10, 236, 236, 30); c.fill();
    [[44, 70, '#9ff0c0'], [92, 120, '#ffe08a'], [140, 96, '#ff9d7a'], [188, 160, '#ffffff']].forEach(([x, h, k]) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, 212 - h, 30, h, 6); c.fill(); });
  },
};
export default function Icons() {
  const t = useT();
  const [id, setId] = useState('record');
  const [cut, setCut] = useState(15);
  const a = useRef(null);
  const b = useRef(null);
  useEffect(() => {
    const c = a.current.getContext('2d', { willReadFrequently: true });
    c.clearRect(0, 0, S, S);
    DRAW[id](c);
    const im = c.getImageData(0, 0, S, S);
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 2.55;
      d[i + 3] = Math.min(d[i + 3], Math.max(0, Math.min(255, (l - cut) * 40 + 128)));
      d[i] = d[i + 1] = d[i + 2] = 255;
    }
    b.current.getContext('2d').putImageData(im, 0, 0);
  }, [id, cut]);
  return (
    <>
      <div className="toy-stage icons"><canvas ref={a} width={S} height={S} /><svg viewBox="0 0 44 16" className="arrow" aria-hidden="true"><path d="M0 8h41M34 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg><canvas ref={b} width={S} height={S} /></div>
      <div className="toy-dial"><Dial label={t('How bright a colour must be to stay', 'Koliko svijetla boja mora biti da ostane')} value={cut} min={4} max={96} onChange={setCut} /></div>
      <Presets label={t('Icons', 'Ikone')} value={id} onPick={(i) => { setId(i); setCut({ record: 15, folder: 20, cat: 44, chart: 56 }[i]); }} items={[{ id: 'record', name: t('Record', 'Ploča') }, { id: 'folder', name: t('Folder', 'Mapa') }, { id: 'cat', name: t('Cat', 'Mačka') }, { id: 'chart', name: t('Chart', 'Graf') }]} />
    </>
  );
}
