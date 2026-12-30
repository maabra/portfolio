import { useEffect, useRef, useState } from 'react';
import { Presets, tone, useT } from '../lib.jsx';
// The one idea to feel: a change counts as saved only once it is in the log.
export default function Log() {
  const t = useT();
  const [log, setLog] = useState([['user:1', 'Matej']]);
  const [mem, setMem] = useState({ 'user:1': 'Matej' });
  const [on, setOn] = useState(true);
  const [say, setSay] = useState('');
  const [busy, setBusy] = useState(false);
  const [preset, setPreset] = useState('');
  const timers = useRef([]);
  const box = useRef(null);
  const later = (f, ms) => timers.current.push(setTimeout(f, ms));
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; setBusy(false); };
  useEffect(() => clear, []);
  useEffect(() => { box.current.scrollTop = 1e6; }, [log]);
  const put = (k, v) => {
    setLog((l) => [...l, [k, v]]);
    tone(300, 0.05, { type: 'square', vol: 0.03 });
    later(() => { setMem((m) => ({ ...m, [k]: v })); setSay(t(`Saved ${k}.`, `Spremljeno: ${k}.`)); tone(620, 0.09, { vol: 0.07 }); }, 420);
  };
  const off = () => { clear(); setOn(false); setMem({}); setLog((l) => l.filter((x) => !x[2])); setSay(t('Power off. The memory is empty, the log is still on the disk.', 'Nema struje. Memorija je prazna, dnevnik je još na disku.')); tone(200, 0.4, { type: 'triangle', slide: -150, vol: 0.12 }); };
  const start = (from = log) => {
    setOn(true);
    setMem({});
    setBusy(true);
    setSay(t('Reading the log…', 'Čitam dnevnik…'));
    from.forEach(([k, v], i) => later(() => { setMem((m) => ({ ...m, [k]: v })); tone(400 + i * 60, 0.06, { vol: 0.06 }); }, 300 + i * 260));
    later(() => { setSay(t('Everything is back.', 'Sve je opet tu.')); setBusy(false); }, 420 + from.length * 260);
  };
  const lists = { shop: [['milk', '2'], ['bread', '1'], ['coffee', t('a lot', 'puno')]], guests: [['room:1', 'Ana'], ['room:2', 'Klaus'], ['room:1', 'Ivan']], crash: [['score', '10'], ['score', '20']] };
  const pick = (id) => {
    clear();
    setOn(true);
    setPreset(id);
    setLog([]);
    setMem({});
    setBusy(true);
    lists[id].forEach(([k, v], i) => later(() => put(k, v), 200 + i * 800));
    const end = 400 + lists[id].length * 800;
    if (id === 'crash') { later(() => { clear(); setOn(false); setMem({}); setSay(t('Power cut!', 'Nestalo struje!')); tone(200, 0.4, { type: 'triangle', slide: -150, vol: 0.12 }); later(() => start(lists.crash), 1500); }, end); } else later(() => setBusy(false), end);
  };
  const [k, setK] = useState('color');
  const [v, setV] = useState('gold');
  return (
    <>
      <div className={`toy-stage db ${on ? '' : 'off'}`}>
        <div className="mem"><b>{t('Memory', 'Memorija')}</b>{Object.entries(mem).map(([a, b]) => <p key={a + b}><span>{a}</span><em>{b}</em></p>)}</div>
        <div className="logf" ref={box}><b>{t('Log on disk', 'Dnevnik na disku')}</b><ol>{log.map(([a, b], i) => <li key={i}>put {a} “{b}”</li>)}</ol></div>
        <form onSubmit={(e) => { e.preventDefault(); if (on && !busy && k.trim()) put(k.trim(), v); }}>
          <input value={k} onChange={(e) => setK(e.target.value)} maxLength={12} aria-label={t('Key', 'Ključ')} /><input value={v} onChange={(e) => setV(e.target.value)} maxLength={12} aria-label={t('Value', 'Vrijednost')} />
          <button disabled={!on || busy}>put</button>
        </form>
        <button type="button" className="lever" onClick={() => (on ? off() : start())}>{on ? t('Pull the plug', 'Iščupaj kabel') : t('Plug it back in', 'Vrati kabel')}</button>
        <p className="db-say" role="status">{say || t('Every change is written to the log first.', 'Svaka promjena prvo ide u dnevnik.')}</p>
      </div>
      <Presets label={t('Examples', 'Primjeri')} value={preset} onPick={pick} items={[{ id: 'shop', name: t('Shopping list', 'Popis za kupnju') }, { id: 'guests', name: t('Guest changes', 'Promjena gosta') }, { id: 'crash', name: t('Power cut', 'Nestane struje') }]} />
    </>
  );
}
