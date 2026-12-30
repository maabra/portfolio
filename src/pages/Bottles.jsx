import { useEffect, useRef, useState } from 'react';
import { Arrow, asset, clamp, clink, fitCanvas, Presets, Reveal, tone, useFrame, useT } from '../lib.jsx';
import { Factory, METHODS, ROUND, SHIFTS, TARGET } from '../bottles/factory.js';
import errors from '../data/errors.json';
import photos from '../data/photos.json';
import Next from '../Next.jsx';
import './bottles.css';

function Line() {
  const t = useT();
  const canvas = useRef(null);
  const game = useRef(null);
  const [shift, setShift] = useState('bright');
  const [method, setMethod] = useState(2);
  const [s, setS] = useState({ playing: false, done: 0, you: 0, program: 0, log: [] });
  const names = { bright: t('Bright wall', 'Svijetli zid'), kitchen: t('Kitchen', 'Kuhinja'), night: t('Night shift', 'Noćna smjena'), rush: t('Rush hour', 'Gužva') };

  useEffect(() => {
    game.current = new Factory(canvas.current, { onState: setS });
    if (import.meta.env.DEV) window.__line = game.current;
    const key = (e) => {
      if (e.code === 'Space' && game.current.playing && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        game.current.kickFirst();
      }
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      game.current.dispose();
    };
  }, []);
  useEffect(() => {
    game.current.playing = false;
    game.current.set(shift, method);
    setS({ playing: false, done: 0, you: 0, program: 0, log: [] });
  }, [shift, method]);
  useFrame(canvas, (dt) => game.current?.frame(dt));

  const lost = s.log.filter((l) => l.est === null).length;
  const verdict = s.you > s.program
    ? t('You keep your job.', 'Zadržavaš posao.')
    : s.you === s.program ? t('A draw. You will be sharing the line.', 'Neriješeno. Dijelit ćete traku.') : t('The program takes over your shift.', 'Program preuzima tvoju smjenu.');
  return (
    <section className="stage line">
      <canvas ref={canvas} aria-label={t('Bottling line. Tap a bottle to knock it off the belt, or press space.', 'Traka s bocama. Dodirni bocu da je izbaciš s trake ili pritisni razmaknicu.')} />
      {(s.playing || s.over) && (
        <div className="tally" aria-live="off">
          <div><span>{t('You', 'Ti')}</span><b key={s.you}>{s.you}</b></div>
          <div className="pips">{Array.from({ length: ROUND }, (_, i) => <i key={i} className={s.log[i] ? (s.log[i].right ? 'ok' : 'no') : ''} />)}</div>
          <div><span>{METHODS[method].name}</span><b key={s.program}>{s.program}</b></div>
        </div>
      )}
      {!s.playing && (
        <div className="sign">
          {s.over ? (
            <>
              <h2>{s.you} : {s.program}</h2>
              <p>{verdict} {lost > 0 && t(`${lost === 1 ? 'One bottle' : `${lost} bottles`} it did not even see.`, lost === 1 ? 'Jednu bocu nije ni vidio.' : `Boca koje nije ni vidio: ${lost}.`)}</p>
            </>
          ) : (
            <>
              <h1>{t('Bottle levels', 'Razina u boci')}</h1>
              <p>{t(`Tap every bottle that is filled below the ${TARGET}% line. The lamp shows what my program thinks. Do not trust it too much.`, `Dodirni svaku bocu koja je punjena ispod crte od ${TARGET} %. Lampa pokazuje što misli moj program. Nemoj mu previše vjerovati.`)}</p>
            </>
          )}
          <button type="button" className="go" onClick={() => game.current.start()}><span>{s.over ? t('Another shift', 'Još jedna smjena') : t('Start the belt', 'Pokreni traku')}</span><Arrow /></button>
        </div>
      )}
      <div className="deck">
        <Presets label={t('Shift', 'Smjena')} value={shift} onPick={setShift} items={SHIFTS.map((x) => ({ id: x.id, name: names[x.id] }))} />
        <Presets label={t('Method', 'Metoda')} value={method} onPick={setMethod} items={METHODS} />
      </div>
    </section>
  );
}

function Guess() {
  const t = useT();
  const [i, setI] = useState(0);
  const [g, setG] = useState(82);
  const [show, setShow] = useState(false);
  const [seen, setSeen] = useState(null);
  const [score, setScore] = useState([]);
  const box = useRef(null);
  const p = photos[i];
  const [bx, by, bw, bh] = p.box;
  const drag = (e) => {
    if (show || (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId))) return;
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    const r = box.current.getBoundingClientRect();
    setG(Math.round(clamp((by + bh - (e.clientY - r.top) / r.height) / bh) * 100));
  };
  const check = () => {
    setShow(true);
    const mine = Math.abs(g - p.truth);
    setScore([...score, mine]);
    mine < 6 ? clink(1.5) : tone(240, 0.3, { slide: -60 });
  };
  const next = () => {
    setI((i + 1) % photos.length);
    setShow(false);
    setSeen(null);
    setG(82);
  };
  const y = (v) => `${(by + bh * (1 - v / 100)) * 100}%`;
  const line = { left: `${(bx - 0.06) * 100}%`, width: `${(bw + 0.12) * 100}%` };
  const ids = ['lab', 'rgb', 'kmeans', 'chanvese'];
  const best = show && p.est.map((v, k) => [v === null ? 999 : Math.abs(v - p.truth), k]).sort((a, b) => a[0] - b[0])[0];
  const me = Math.abs(g - p.truth);
  return (
    <section className="block guess">
      <Reveal as="h2">{t('Can you do it better?', 'Možeš li ti bolje?')}</Reveal>
      <p>{t('These are photos from the thesis. Drag the line to where you think the liquid ends.', 'Ovo su fotografije iz diplomskog. Povuci crtu tamo gdje misliš da tekućina završava.')}</p>
      <div className="guess-grid">
        <div className={`photo ${show ? 'shown' : ''}`} ref={box} style={{ aspectRatio: `${p.w}/${p.h}` }} onPointerDown={drag} onPointerMove={drag}
          role="slider" tabIndex={0} aria-label={t('Your guess', 'Tvoja procjena')} aria-valuenow={g} aria-valuemin={0} aria-valuemax={100}
          onKeyDown={(e) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d && !show) { e.preventDefault(); setG(clamp(g + d, 0, 100)); } }}>
          <img src={asset(`bottles/${i}.webp`)} alt={t('Photo of a bottle', 'Fotografija boce')} draggable="false" key={i} />
          {seen !== null && <img src={asset(`bottles/${i}-${ids[seen]}.webp`)} alt="" className="saw" draggable="false" />}
          {seen === null && <>
            <div className="frame" style={{ left: `${bx * 100}%`, top: `${by * 100}%`, width: `${bw * 100}%`, height: `${bh * 100}%` }} />
            <div className="mark mine" style={{ ...line, top: y(g) }}><b>{show ? t('You', 'Ti') : ''} {g}%</b></div>
            {show && <div className="mark real" style={{ ...line, top: y(p.truth) }}><b>{Math.round(p.truth)}%</b></div>}
          </>}
        </div>
        <div className="guess-side">
          {!show ? (
            <><p className="big">{g}%</p><button type="button" className="go" onClick={check}><span>{t('Check', 'Provjeri')}</span><Arrow /></button></>
          ) : (
            <>
              <p className="say">{me < best[0]
                ? t(`You were off by ${me.toFixed(0)} points. The best program was off by ${best[0].toFixed(0)}.`, `Promašaj ti je ${me.toFixed(0)} bodova. Najbolji program promašio je za ${best[0].toFixed(0)}.`)
                : t(`${METHODS[best[1]].name} was off by ${best[0].toFixed(0)}, you by ${me.toFixed(0)}. This one goes to the machine.`, `${METHODS[best[1]].name} je promašio za ${best[0].toFixed(0)}, ti za ${me.toFixed(0)}. Ovu dobiva stroj.`)}</p>
              <p className="hint">{t('Tap a method to see what it saw.', 'Dodirni metodu da vidiš što je ona vidjela.')}</p>
              <ul className="rows">
                {METHODS.map((m, k) => (
                  <li key={m.id}><button type="button" aria-pressed={seen === k} onClick={() => setSeen(seen === k ? null : k)}>
                    <span>{m.name}</span>
                    <i><u style={{ left: `${p.truth}%` }} />{p.est[k] !== null && <s style={{ left: `${p.est[k]}%`, transitionDelay: `${k * 90}ms` }} />}</i>
                    <b>{p.est[k] === null ? t('not found', 'nije našla') : `${Math.round(p.est[k])}%`}</b>
                  </button></li>
                ))}
              </ul>
              <button type="button" className="go" onClick={next}><span>{t('Next bottle', 'Sljedeća boca')}</span><Arrow /></button>
            </>
          )}
          <p className="avg">{score.length > 0 && t(`Your average miss after ${score.length}: ${(score.reduce((a, b) => a + b) / score.length).toFixed(1)} points`, `Tvoj prosječni promašaj (${score.length}): ${(score.reduce((a, b) => a + b) / score.length).toFixed(1)} bodova`)}</p>
        </div>
      </div>
    </section>
  );
}

// Every dot is one of the 65 bottles. Height = how far the method was off.
function Dots() {
  const t = useT();
  const ref = useRef(null);
  const [m, setM] = useState(2);
  const pos = useRef([]);
  useFrame(ref, (dt) => {
    const [c, w, h] = fitCanvas(ref.current);
    c.clearRect(0, 0, w, h);
    const left = 34;
    const base = h - 64;
    const top = 14;
    c.font = '15px Jost';
    c.fillStyle = '#cdb48c';
    c.strokeStyle = 'rgba(201,151,74,.25)';
    for (const v of [0, 20, 40, 60]) {
      const y = base - (v / 62) * (base - top);
      c.beginPath();
      c.moveTo(left, y);
      c.lineTo(w, y);
      c.stroke();
      c.fillText(v, 4, y + 5);
    }
    const sorted = errors.map((e, i) => [e[4 + m] === null ? 999 : Math.abs(e[4 + m]), i]).sort((a, b) => a[0] - b[0]);
    const r = Math.min(8, (w - left) / 65 / 1.7);
    let miss = 0;
    sorted.forEach(([v, i], k) => {
      const lost = v === 999;
      const tx = lost ? left + r * 2 + (miss % 22) * r * 2.5 : left + ((k + 0.7) / 65) * (w - left - 8);
      const ty = lost ? base + 24 + Math.floor(miss / 22) * r * 2.6 : base - (v / 62) * (base - top);
      if (lost) miss++;
      const p = (pos.current[i] ??= { x: tx, y: base });
      const f = 1 - Math.exp(-dt * (3.4 + (k % 9) * 0.35));
      p.x += (tx - p.x) * f;
      p.y += (ty - p.y) * f;
      if (!lost) {
        c.strokeStyle = 'rgba(236,203,134,.28)';
        c.beginPath();
        c.moveTo(p.x, base);
        c.lineTo(p.x, p.y);
        c.stroke();
      }
      c.beginPath();
      c.arc(p.x, p.y, r, 0, 7);
      c.fillStyle = lost ? '#6b2a1a' : v <= 5 ? '#a9d98a' : v <= 20 ? '#eccb86' : '#d8643c';
      c.fill();
    });
  });
  const k = METHODS[m];
  const good = errors.filter((e) => e[4 + m] !== null && Math.abs(e[4 + m]) <= 5).length;
  return (
    <section className="block dots-block">
      <Reveal as="h2">{t('All 65 bottles', 'Svih 65 boca')}</Reveal>
      <p>{t(`${k.name} found ${k.found} of 65. ${good} of them it read to within five points (green). The red ones in the bottom row it never saw.`, `${k.name}: nađeno ${k.found} od 65. Na pet bodova točno očitanih je ${good} (zeleno). Crvene u donjem redu nije ni vidjela.`)}</p>
      <Presets label={t('Method', 'Metoda')} value={m} onPick={setM} items={METHODS} />
      <canvas ref={ref} className="dots-canvas" role="img" aria-label={t('Error of each bottle in percentage points', 'Pogreška za svaku bocu u postotnim bodovima')} />
      <p className="cap">{t('Error in percentage points, best bottle on the left.', 'Pogreška u postotnim bodovima, najbolja boca lijevo.')}</p>
    </section>
  );
}

export default function Bottles() {
  const t = useT();
  return (
    <>
      <Line />
      <Guess />
      <Dots />
      <section className="block words">
        <Reveal as="h2">{t('What I was after', 'Što sam tražio')}</Reveal>
        <div className="cols">
          <p>{t('No machine learning, on purpose. I wanted to know how far four classical methods get with 36 phone photos taken in ordinary rooms. I marked 65 bottles by hand, ran every method on every photo and counted.', 'Bez strojnog učenja, namjerno. Htio sam znati dokle četiri klasične metode dođu s 36 fotografija s mobitela, slikanih u običnim sobama. Ručno sam označio 65 boca, pustio svaku metodu na svaku sliku i brojao.')}</p>
          <p>{t('With an average error of 14 to 17 points none of them is ready for a real line. A fixed camera, even light and one type of bottle would help more than a fifth method.', 'S prosječnom pogreškom od 14 do 17 bodova nijedna nije spremna za pravu traku. Nepomična kamera, ravnomjerno svjetlo i jedna vrsta boce pomogli bi više od pete metode.')}</p>
        </div>
        <a className="go" href="https://github.com/maabra/bottle-fill-level-detection" target="_blank" rel="noreferrer"><span>{t('Code and data', 'Kod i podaci')}</span><Arrow /></a>
      </section>
      <Next floor={1} />
    </>
  );
}
