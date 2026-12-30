import { useEffect, useMemo, useRef, useState } from 'react';
import { asset, clink, Presets, Reveal, tone, useT } from '../lib.jsx';
import { deal, FORMATIONS, near } from '../cards/deal.js';
import Next from '../Next.jsx';
import './cards.css';

const RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUIT = ['♠\uFE0E', '♥\uFE0E', '♣\uFE0E', '♦\uFE0E'];

function Face({ c }) {
  return (
    <span className={`pc-face ${c.suit % 2 ? 'red' : ''}`}>
      <b>{RANK[c.rank]}</b><i>{SUIT[c.suit]}</i>
      {c.rank > 9 ? <em className="court" style={{ backgroundImage: `url(${asset('cards/courts.webp')})`, backgroundPosition: `${(c.rank - 10) * 50}% 100%` }} /> : <em className="pip-suit">{SUIT[c.suit]}</em>}
    </span>
  );
}

function Hand() {
  const t = useT();
  const [shape, setShape] = useState('peaks');
  const [seed, setSeed] = useState(7);
  const form = FORMATIONS.find((f) => f.id === shape);
  const d = useMemo(() => deal(form.slots, seed), [shape, seed]);
  const start = () => ({ gone: [], waste: [d.first], drawn: 0, run: 0, best: 0 });
  const [g, setG] = useState(start);
  const [past, setPast] = useState([]);
  const [hint, setHint] = useState(null);
  const [say, setSay] = useState('');
  const [auto, setAuto] = useState(false);
  const [dealt, setDealt] = useState(false);
  const [shake, setShake] = useState(-1);
  const area = useRef(null);
  const [box, setBox] = useState([350, 300]);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox([e.contentRect.width, e.contentRect.height]));
    ro.observe(area.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    setG(start());
    setPast([]);
    setHint(null);
    setDealt(false);
    const id = setTimeout(() => setDealt(true), 60);
    return () => clearTimeout(id);
  }, [d]);

  const tall = Math.max(...form.slots.map((s) => s.y)) + 1;
  const cw = Math.min(box[0] / 7.15, (box[1] - 12) / (tall + 1.28) / 1.4, window.innerWidth > window.innerHeight ? 124 : 160);
  const ch = cw * 1.4;
  const left = (box[0] - cw * 7) / 2;
  const by = d.by;
  const open = (i, gone = g.gone) => by[i].every((j) => gone.includes(j));
  const top = g.waste.at(-1);
  const won = g.gone.length === form.slots.length;
  const moves = form.slots.map((_, i) => i).filter((i) => !g.gone.includes(i) && open(i) && near(d.cards[i].rank, top.rank));
  const stuck = !won && !moves.length && g.drawn >= d.stock.length;

  const play = (i) => {
    if (i >= 0) {
      if (g.gone.includes(i)) return;
      if (!open(i) || !near(d.cards[i].rank, top.rank)) {
        setShake(i);
        setTimeout(() => setShake(-1), 400);
        tone(150, 0.12, { type: 'triangle', vol: 0.08 });
        return;
      }
      const run = g.run + 1;
      setPast([...past, g]);
      setG({ ...g, gone: [...g.gone, i], waste: [...g.waste, d.cards[i]], run, best: Math.max(g.best, run) });
      tone(420 * 2 ** ((Math.min(run, 14) * 2) / 12), 0.22, { type: 'triangle', vol: 0.12 });
      if (g.gone.length + 1 === form.slots.length) [0, 1, 2, 3].forEach((k) => setTimeout(clink, k * 130));
    } else if (g.drawn < d.stock.length) {
      setPast([...past, g]);
      setG({ ...g, waste: [...g.waste, d.stock[g.drawn]], drawn: g.drawn + 1, run: 0 });
      tone(240, 0.07, { type: 'triangle', vol: 0.09 });
    }
    setHint(null);
    setSay('');
  };
  const undo = () => {
    if (!past.length) return;
    setG(past.at(-1));
    setPast(past.slice(0, -1));
    setHint(null);
  };
  const ask = () => {
    if (moves.length) {
      const i = moves.sort((a, b) => by.filter((l) => l.includes(b)).length - by.filter((l) => l.includes(a)).length)[0];
      setHint(i);
      setSay(t(`The ${RANK[d.cards[i].rank]} fits on the ${RANK[top.rank]}.`, `${RANK[d.cards[i].rank]} ide na ${RANK[top.rank]}.`));
    } else {
      setHint(-1);
      setSay(stuck ? t('Nothing left. Undo a few cards?', 'Nema više poteza. Vrati nekoliko karata?') : t('Nothing fits. Take a new card.', 'Ništa ne pristaje. Uzmi novu kartu.'));
    }
  };
  // plays the winning hand the cards were dealt from
  useEffect(() => {
    if (!auto) return;
    const n = g.gone.length + g.drawn;
    if (n >= d.path.length) return void setAuto(false);
    const id = setTimeout(() => play(d.path[n]), n ? 330 : 900);
    return () => clearTimeout(id);
  }, [auto, g]);
  const show = () => {
    if (auto) return setAuto(false);
    setG(start());
    setPast([]);
    setAuto(true);
    setSay(t('This is the hand the cards were dealt from.', 'Od ove su ruke karte podijeljene.'));
  };
  const drop = Math.max(0, (box[1] - (tall + 1.28) * ch) * 0.4); // the hand sits in the middle of the free space
  const pileY = drop + tall * ch + ch * 0.24;
  const wasteX = left + cw * 3.6;
  const pos = (i) => {
    const s = form.slots[i];
    const k = g.gone.indexOf(i);
    if (k >= 0) return { x: wasteX, y: pileY, z: 200 + g.waste.indexOf(d.cards[i]), r: ((i * 37) % 9) - 4 };
    return { x: left + s.x * cw, y: drop + s.y * ch, z: 10 + s.row * 10, r: 0 };
  };
  const names = { peaks: t('Three peaks', 'Tri vrha'), diamond: t('Diamond', 'Dijamant'), butterfly: t('Butterfly', 'Leptir'), garland: t('Garland', 'Girlanda'), fence: t('Fence', 'Ograda') };
  const speech = won ? t(`Cleared! Longest run: ${g.best}.`, `Sve čisto! Najduži niz: ${g.best}.`) : stuck ? t('Nothing left. Undo, or deal again.', 'Nema više poteza. Vrati ili podijeli ponovno.') : say || (g.run > 2 ? t(`${g.run} in a row!`, `${g.run} u nizu!`) : t('One higher or one lower. Tap a card.', 'Jedan više ili jedan manje. Dodirni kartu.'));
  const mood = won ? 5 : stuck ? 9 : g.run > 2 ? 4 : hint !== null ? 1 : 0;
  return (
    <section className="stage cards-stage">
      <div className="scenery">{['story-meadow', 'enchanted-forest', 'adventure-village'].map((a) => <img key={a} src={asset(`cards/${a}.webp`)} alt="" className={a === form.art ? 'on' : ''} />)}</div>
      <h1>Meadow <br />Peaks</h1>
      <div className="felt" ref={area} style={{ '--cw': `${cw}px` }}>
        {form.slots.map((s, i) => {
          const p = pos(i);
          const up = open(i) || g.gone.includes(i);
          return (
            <button key={`${shape}${seed}-${i}`} type="button" tabIndex={g.gone.includes(i) ? -1 : 0} aria-label={up ? `${RANK[d.cards[i].rank]} ${SUIT[d.cards[i].suit]}` : t('Face down', 'Okrenuta')}
              className={`tp ${up ? 'up' : ''} ${hint === i ? 'hint' : ''} ${shake === i ? 'no' : ''}`} onClick={() => !auto && play(i)}
              style={{ zIndex: p.z, transform: dealt ? `translate(${p.x}px,${p.y}px) rotate(${p.r}deg)` : `translate(${left + cw * 2.2}px,${pileY}px)`, transitionDelay: g.gone.length + g.drawn ? '0s' : `${i * 26}ms` }}>
              <span className="tp-in"><Face c={d.cards[i]} /><span className="pc-back" style={{ backgroundImage: `url(${asset('cards/back.webp')})` }} /></span>
            </button>
          );
        })}
        <button type="button" className={`tp stock ${hint === -1 ? 'hint' : ''}`} onClick={() => !auto && play(-1)} style={{ transform: `translate(${left + cw * 2.2}px,${pileY}px)` }} aria-label={t('Take a new card', 'Uzmi novu kartu')}>
          {g.drawn < d.stock.length && <span className="pc-back flat" style={{ backgroundImage: `url(${asset('cards/back.webp')})` }} />}
          <b>{d.stock.length - g.drawn}</b>
        </button>
        {g.waste.map((c, i) => (d.cards.includes(c) ? null : (
          <span key={`${shape}${seed}w${c.id}`} className="tp up drawn" style={{ zIndex: 200 + i, transform: `translate(${wasteX}px,${pileY}px) rotate(${((c.id * 31) % 9) - 4}deg)`, '--from': `${-cw * 1.4}px` }}><span className="tp-in"><Face c={c} /></span></span>
        )))}
      </div>
      <div className="bird">
        <i key={mood} style={{ backgroundImage: `url(${asset('cards/pip.webp')})`, backgroundPosition: `${(mood % 4) * 33.333}% ${Math.floor(mood / 4) * 33.333}%` }} />
        <p role="status">{speech}</p>
      </div>
      <div className="deck">
        <div className="tools">
          <button type="button" onClick={ask}>{t('Hint', 'Savjet')}</button>
          <button type="button" onClick={undo} disabled={!past.length || auto}>{t('Undo', 'Vrati')}</button>
          <button type="button" onClick={() => { setAuto(false); setSay(''); setSeed(seed + 1); }}>{t('New hand', 'Nova ruka')}</button>
          <button type="button" aria-pressed={auto} onClick={show}>{auto ? t('Stop', 'Stani') : t('Solve it', 'Riješi')}</button>
        </div>
        <Presets label={t('Card layouts', 'Rasporedi')} value={shape} onPick={(id) => { setAuto(false); setSay(''); setShape(id); }} items={FORMATIONS.map((f) => ({ id: f.id, name: names[f.id] }))} />
      </div>
    </section>
  );
}

// What happens to the save file when the power goes at the worst moment
function Save() {
  const t = useT();
  const [how, setHow] = useState('safe');
  const [cut, setCut] = useState(2);
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    if (n > cut) return void setOn(false);
    const id = setTimeout(() => setN(n + 1), 620);
    return () => clearTimeout(id);
  }, [on, n]);
  const dead = !on && n > cut;
  const files = how === 'naive'
    ? [{ id: 'save', name: 'save.json', state: n === 0 ? 41 : n > 3 ? 42 : 'half' }]
    : [
      { id: 'temp', name: 'save.tmp', state: n === 0 || n > 3 ? null : n === 1 ? 'half' : 42 },
      { id: 'save', name: 'save.json', state: n < 3 ? 41 : n === 3 ? null : 42 },
      { id: 'bak', name: 'save.bak', state: n < 3 ? null : 41 },
    ];
  const ok = files.some((f) => typeof f.state === 'number' && f.id !== 'temp');
  const loaded = files.find((f) => f.id === 'save' && typeof f.state === 'number') || files.find((f) => f.id === 'bak' && f.state);
  const run = (h = how, c = cut) => { setHow(h); setCut(c); setN(0); setOn(true); };
  const items = [
    { id: 'safe-1', name: t('While writing', 'Usred pisanja') }, { id: 'safe-3', name: t('During the swap', 'Usred zamjene') }, { id: 'naive-1', name: t('Without the trick', 'Bez trika') },
  ];
  return (
    <div className={`plug ${dead ? 'dead' : ''}`}>
      <Presets label={t('When the power goes', 'Kad nestane struje')} items={items} value={`${how}-${cut}`} onPick={(id) => { const [h, c] = id.split('-'); run(h, +c); }} />
      <div className="files">
        {files.map((f) => (
          <div key={f.id} className={`doc ${f.state === null ? 'none' : ''} ${f.state === 'half' ? 'half' : ''} ${dead && loaded?.id === f.id ? 'win' : ''}`}>
            <b>{f.state === 'half' ? '4…' : f.state ?? ''}</b><small>{f.state === 'half' ? t('half written', 'dopola') : f.state ? t('coins', 'novčića') : ''}</small><code>{f.name}</code>
          </div>
        ))}
        {dead && <p className="dark">{t('Power off', 'Nema struje')}</p>}
      </div>
      <p className="verdict" role="status">{!dead ? (on ? t('Saving 42 coins…', 'Spremam 42 novčića…') : t('Pick a moment to pull the plug.', 'Odaberi kad ćeš iščupati kabel.'))
        : ok ? t(`After the restart: ${loaded.state} coins, read from ${loaded.name}.`, `Nakon pokretanja: ${loaded.state} novčića, iz ${loaded.name}.`) : t('After the restart: the only file is broken. Everything is gone.', 'Nakon pokretanja: jedina datoteka je pokvarena. Sve je nestalo.')}</p>
    </div>
  );
}

export default function Cards() {
  const t = useT();
  const [shot, setShot] = useState('map');
  return (
    <>
      <Hand />
      <section className="block">
        <Reveal as="h2">{t('The full game', 'Cijela igra')}</Reveal>
        <p>{t('10,000 levels in 100 chapters, a garden to restore, a bird called Pip. Made in Unity, free to play in the browser.', '10 000 razina u 100 poglavlja, vrt koji obnavljaš i ptica Pip. Napravljeno u Unityju, besplatno u pregledniku.')}</p>
        <Presets label={t('Pictures', 'Slike')} value={shot} onPick={setShot} items={[{ id: 'home', name: t('Start', 'Početak') }, { id: 'map', name: t('Map', 'Karta') }, { id: 'garden', name: t('Garden', 'Vrt') }]} />
        <div className="shots">{['home', 'map', 'garden'].map((s) => <img key={s} src={asset(`cards/shot-${s}.webp`)} className={s === shot ? 'on' : ''} alt={s === shot ? t('Screenshot of the game', 'Slika igre') : ''} loading="lazy" />)}</div>
        <div className="outs">
          <a className="go" href="https://maabra.github.io/solitaire-tri-peaks-unlimited/" target="_blank" rel="noreferrer">{t('Play the full game', 'Zaigraj cijelu igru')}</a>
          <a className="plain" href="https://github.com/maabra/solitaire-tri-peaks-unlimited" target="_blank" rel="noreferrer">{t('Code on GitHub', 'Kod na GitHubu')}</a>
        </div>
      </section>
      <section className="block">
        <Reveal as="h2">{t('Every hand can be won', 'Svaka se ruka može dobiti')}</Reveal>
        <div className="cols">
          <p>{t('Shuffled cards are often impossible. So the game does it the other way round: it first walks through a winning hand, notes every card on the way. Only then does it put them on the table.', 'Promiješane karte često se ne mogu riješiti. Zato igra radi obrnuto: prvo prođe kroz dobitnu ruku, zapiše svaku kartu usput i tek ih onda stavi na stol.')}</p>
          <p>{t('Press “Solve it” above and you will see that hand. It works for every layout and every new hand.', 'Pritisni „Riješi” gore i vidjet ćeš tu ruku. Radi za svaki raspored i svaku novu ruku.')}</p>
        </div>
      </section>
      <section className="block">
        <Reveal as="h2">{t('Pull the plug', 'Iščupaj kabel')}</Reveal>
        <p>{t('Phones die while a game is saving. The new save goes into a temporary file first, the old one is kept as a backup. Then they swap.', 'Mobiteli se gase dok igra sprema. Nova verzija prvo ide u privremenu datoteku, stara ostaje kao kopija, pa se zamijene.')}</p>
        <Save />
      </section>
      <Next floor={3} />
    </>
  );
}
