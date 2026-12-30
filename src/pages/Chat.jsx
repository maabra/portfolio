import { useEffect, useRef, useState } from 'react';
import { Presets, reduced, Reveal, tone, useT } from '../lib.jsx';
import Next from '../Next.jsx';
import './chat.css';

const AT = { you: [60, 26], guest: [300, 26], s0: [60, 118], s1: [180, 118], s2: [300, 118], d0: [110, 212], d1: [250, 212] };
const RND = ['hello??', 'is this on', 'test', 'test 2', 'why is it teal', 'brb', 'lol', 'server 3 says hi', 'one more', 'ok last one', '42', 'anyone here'];

function Net({ on, rows, flip, layer, labels }) {
  const box = (id, w, h, label, sub) => {
    const [x, y] = AT[id];
    const user = id === 'you' || id === 'guest';
    const live = user || on[id];
    return (
      <g key={id} transform={`translate(${x} ${y})`} className={`node ${live ? 'live' : 'off'} ${user ? '' : 'tap'}`} role={user ? undefined : 'button'} tabIndex={user ? undefined : 0} aria-label={`${label}: ${live ? 'on' : 'off'}`}
        onClick={user ? undefined : () => flip(id)} onKeyDown={user ? undefined : (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip(id))}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#c0c0c0" />
        <path d={`M${-w / 2} ${h / 2}V${-h / 2}H${w / 2}`} stroke="#fff" fill="none" strokeWidth="2" />
        <path d={`M${-w / 2} ${h / 2}H${w / 2}V${-h / 2}`} stroke="#404040" fill="none" strokeWidth="2" />
        {!user && <circle className="lamp" cx={w / 2 - 9} cy={-h / 2 + 9} r="4" />}
        <text y={sub ? -1 : 5} textAnchor="middle" fontWeight="700">{label}</text>
        {sub && <text y="13" textAnchor="middle" className="sub">{sub}</text>}
      </g>
    );
  };
  const line = (a, b) => <line key={a + b} x1={AT[a][0]} y1={AT[a][1]} x2={AT[b][0]} y2={AT[b][1]} className={(on[a] ?? true) && (on[b] ?? true) ? '' : 'cut'} />;
  return (
    <svg viewBox="0 0 360 244" className="net">
      {['you', 'guest'].flatMap((u) => ['s0', 's1', 's2'].map((s) => line(u, s)))}
      {['s0', 's1', 's2'].flatMap((s) => ['d0', 'd1'].map((d) => line(s, d)))}
      {box('you', 84, 34, labels.you)}{box('guest', 84, 34, labels.guest)}
      {[0, 1, 2].map((i) => box(`s${i}`, 92, 44, `Server ${i + 1}`, `:800${i + 1}`))}
      {[0, 1].map((i) => box(`d${i}`, 122, 48, `${labels.db} ${i + 1}`, `${rows[i]} ${labels.rows(rows[i])}`))}
      <g ref={layer} />
    </svg>
  );
}

function Desk() {
  const t = useT();
  const all = { s0: true, s1: true, s2: true, d0: true, d1: true };
  const [on, setOn] = useState(all);
  const live = useRef(all);
  const first = [{ id: 1, who: 'guest', text: t('welcome to the lobby', 'dobrodošao u lobby') }];
  const db = useRef([[...first], [...first]]);
  const [rows, setRows] = useState([1, 1]);
  const [mine, setMine] = useState(first);
  const [theirs, setTheirs] = useState(first);
  const [text, setText] = useState('');
  const [log, setLog] = useState('');
  const [preset, setPreset] = useState('all');
  const layer = useRef(null);
  const boxes = [useRef(null), useRef(null)];
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { boxes[0].current.scrollTop = 1e6; }, [mine]);
  useEffect(() => { boxes[1].current.scrollTop = 1e6; }, [theirs]);

  const fly = (a, b, color, ms = 420) => new Promise((done) => {
    if (!layer.current) return done();
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = `<rect x="-9" y="-6" width="18" height="12" fill="${color}" stroke="#000"/><path d="M-9 -6L0 1L9 -6" fill="none" stroke="#000"/>`;
    layer.current.append(el);
    const at = (k) => ({ transform: `translate(${AT[k][0]}px, ${AT[k][1]}px)` });
    const an = el.animate([at(a), at(b)], { duration: reduced() ? 60 : ms, easing: 'ease-in-out' });
    an.onfinish = () => { el.remove(); done(); };
    an.oncancel = done;
  });
  const boom = (k) => {
    if (!layer.current) return;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = `<g transform="translate(${AT[k][0]} ${AT[k][1]})"><path d="M-13 -13L13 13M13 -13L-13 13" stroke="#e00000" stroke-width="7"/></g>`;
    layer.current.append(el);
    setTimeout(() => el.remove(), 900);
  };
  const anyServer = () => `s${Math.floor(Math.random() * 3)}`;
  const put = (k, m) => {
    const list = db.current[k];
    const i = list.findIndex((x) => x.id === m.id);
    if (i >= 0) list[i] = m; else list.push(m);
    setRows([db.current[0].length, db.current[1].length]);
    return i >= 0;
  };
  // follows the path of the real backend: any server, then database 1, then database 2
  const send = async (msg, id = Date.now(), quiet) => {
    const s = anyServer();
    await fly('you', s, '#ffff66');
    if (!live.current[s]) {
      boom(s);
      if (!quiet) setLog(t(`Server ${+s[1] + 1} is off. The message is gone and nobody is told.`, `Server ${+s[1] + 1} je ugašen. Poruka je nestala i nitko ne javlja.`));
      return 'lost';
    }
    await fly(s, 'd0', '#ffff66');
    if (!live.current.d0) {
      boom('d0');
      if (!quiet) setLog(t('Database 1 is off. Nothing is saved. It does not switch to number 2.', 'Baza 1 je ugašena. Ništa se ne sprema, a na bazu 2 se ne prebacuje.'));
      return 'lost';
    }
    const m = { id, who: 'you', text: msg };
    const over = put(0, m);
    await fly(s, 'd1', '#66ddff');
    if (live.current.d1) put(1, m); else boom('d1');
    await fly(s, 'you', '#66ff88');
    if (!alive.current) return 'ok';
    setMine([...db.current[0]].sort((a, b) => a.id - b.id));
    if (!quiet) {
      tone(880, 0.09, { type: 'square', vol: 0.03 });
      setLog(live.current.d1 ? t('Saved twice, once in each database.', 'Spremljeno dvaput, u svaku bazu jednom.') : t('Saved in database 1. The copy failed. It will not catch up later.', 'Spremljeno u bazu 1. Kopija nije uspjela i kasnije se neće nadoknaditi.'));
    }
    return over ? 'over' : 'ok';
  };
  const spam = async () => {
    let clock = Date.now();
    setLog(t('Ten messages at once…', 'Deset poruka odjednom…'));
    const r = await Promise.all(RND.slice(0, 10).map((m, i) => {
      if (Math.random() < 0.7) clock += 1;
      const id = clock;
      return new Promise((ok) => setTimeout(() => ok(send(m, id, true)), i * 45));
    }));
    const lost = r.filter((x) => x === 'lost').length;
    const over = r.filter((x) => x === 'over').length;
    setLog(lost ? t(`${10 - lost} of 10 arrived. The rest hit a machine that is off.`, `Stiglo je ${10 - lost} od 10. Ostale su naletjele na ugašen stroj.`)
      : over ? t(`10 sent, ${10 - over} left. Two in the same millisecond get the same id, so one overwrites the other.`, `Poslano 10, ostalo ${10 - over}. Dvije u istoj milisekundi dobiju isti id pa jedna prebriše drugu.`) : t('All 10 arrived. Try again, sometimes two get the same id.', 'Svih 10 je stiglo. Probaj opet, ponekad dvije dobiju isti id.'));
  };
  const reopen = async () => {
    const s = anyServer();
    await fly('guest', s, '#ffffff', 300);
    if (!live.current[s] || !live.current.d0) {
      boom(live.current[s] ? 'd0' : s);
      return setLog(t('The room stays empty. The page does not say why.', 'Soba ostaje prazna. Stranica ne kaže zašto.'));
    }
    await fly(s, 'd0', '#ffffff', 300);
    await fly(s, 'guest', '#66ff88', 300);
    setTheirs([...db.current[0]].sort((a, b) => a.id - b.id));
    setLog(t('The guest reopened the room and now sees everything.', 'Gost je ponovno otvorio sobu i sad vidi sve.'));
  };
  const set = (next) => { live.current = next; setOn(next); };
  const flip = (id) => {
    const v = !live.current[id];
    set({ ...live.current, [id]: v });
    setPreset('');
    tone(v ? 520 : 200, 0.12, { type: 'square', vol: 0.03 });
    setLog(v && id === 'd1' ? t('Database 2 is back, but it does not fetch what it missed.', 'Baza 2 je opet tu, ali ne dohvaća što je propustila.') : v ? t('Back on.', 'Opet radi.') : t('Off. Now send something.', 'Ugašeno. Sad pošalji nešto.'));
  };
  const pick = (id) => {
    setPreset(id);
    set({ ...all, ...(id === 'db2' && { d1: false }), ...(id === 'db1' && { d0: false }), ...(id === 'srv' && { s1: false }) });
    if (id === 'spam') return void spam();
    if (id === 'all') setLog(t('Everything is on.', 'Sve radi.'));
    else if (id === 'srv') {
      const now = Date.now();
      Promise.all(['one', 'two', 'three', 'four'].map((m, i) => send(m, now + i, true))).then((r) => {
        const ok = r.filter((x) => x !== 'lost').length;
        setLog(ok < 4 ? t(`${ok} of 4 arrived. The others picked server 2. Nobody is told.`, `Stiglo je ${ok} od 4. Ostale su odabrale server 2, a nitko ne javlja.`) : t('All 4 arrived, by luck. Each one picks a server at random.', 'Sve 4 su stigle, srećom. Svaka nasumce bira server.'));
      });
    } else send(t({ db2: 'is anyone there?', db1: 'hello?' }[id], { db2: 'ima li koga?', db1: 'halo?' }[id]));
  };
  const win = (cls, title, children) => (
    <div className={`retro ${cls}`}><header><span>{title}</span><i>_</i><i>×</i></header>{children}</div>
  );
  const list = (msgs, me, ref) => <div className="retro-body msgs" ref={ref}>{msgs.map((m) => <p key={m.id}><b className={m.who}>{m.who === 'you' ? t('You', 'Ti') : t('Guest', 'Gost')}:</b> {m.text}</p>)}</div>;
  return (
    <section className="stage chat-stage">
      <div className="retro-desk">
        <h1>Chatakadabra</h1>
        {win('c-net', t('Network. Tap a machine to switch it off', 'Mreža. Dodirni stroj da ga ugasiš'), <>
          <div className="retro-body"><Net on={on} rows={rows} flip={flip} layer={layer} labels={{ you: t('You', 'Ti'), guest: t('Guest', 'Gost'), db: t('Database', 'Baza'), rows: (n) => t(n === 1 ? "message" : "messages", n % 10 === 1 && n !== 11 ? "poruka" : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? "poruke" : "poruka") }} /></div>
          <p className="retro-status" role="status">{log || t('Send a message and follow the envelope.', 'Pošalji poruku i prati omotnicu.')}</p></>)}
        {win('c-you', t('Lobby: you', 'Lobby: ti'), <>
          {list(mine, 'you', boxes[0])}
          <form onSubmit={(e) => { e.preventDefault(); const m = text.trim(); if (m) { send(m.slice(0, 80)); setText(''); } }}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder={t('Say something', 'Napiši nešto')} aria-label={t('Message', 'Poruka')} />
            <button className="bRetro">{t('Send', 'Pošalji')}</button>
          </form></>)}
        {win('c-guest', t('Lobby: guest', 'Lobby: gost'), <>
          {list(theirs, 'guest', boxes[1])}
          <form onSubmit={(e) => { e.preventDefault(); reopen(); }}><button className="bRetro wide">{t('Reopen the room', 'Otvori sobu ponovno')}</button></form></>)}
      </div>
      <div className="deck"><Presets label={t('What is broken', 'Što je pokvareno')} value={preset} onPick={pick} items={[
        { id: 'all', name: t('All on', 'Sve radi') }, { id: 'db2', name: t('Database 2 off', 'Baza 2 ugašena') }, { id: 'db1', name: t('Database 1 off', 'Baza 1 ugašena') }, { id: 'srv', name: t('One server off', 'Jedan server ugašen') }, { id: 'spam', name: t('Spam 10', 'Spam 10') },
      ]} /></div>
    </section>
  );
}

export default function Chat() {
  const t = useT();
  return (
    <>
      <Desk />
      <section className="block">
        <Reveal as="h2">{t('What this is', 'Što je ovo')}</Reveal>
        <div className="cols">
          <p>{t('A chat I built for a university course on distributed systems: one page, three copies of the server and two databases. Above is a simulation in your browser. It fails in the same places as the original.', 'Chat koji sam napravio za kolegij o raspodijeljenim sustavima: jedna stranica, tri kopije servera i dvije baze. Gore je simulacija u tvom pregledniku. Puca na istim mjestima kao original.')}</p>
          <p>{t('The second database is a copy, not a rescue. If the first one stops, everything stops. That is the part I would build differently today.', 'Druga baza je kopija, a ne spas. Ako prva stane, stane sve. Taj bih dio danas napravio drukčije.')}</p>
          <p>{t('It looks like retro software on purpose. A comment in the CSS says “I’m afraid I spent too much time on the design”.', 'Namjerno izgleda kao retro softver. U CSS-u piše komentar „Bojim se da sam previše vremena potrošio na design”.')}</p>
          <p><a className="plain" href="https://github.com/maabra/Chatakadabra" target="_blank" rel="noreferrer">{t('Code on GitHub', 'Kod na GitHubu')}</a></p>
        </div>
      </section>
      <Next floor={4} />
    </>
  );
}
