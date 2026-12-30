import { useState } from 'react';
import { Presets, useT } from '../lib.jsx';
const LAYOUTS = 5;
export default function Posters() {
  const t = useT();
  const all = {
    jazz: { a: '#17243a', b: '#f0b64a', c: '#f8edd4', big: t('Late jazz', 'Kasni jazz'), mid: t('Friday at nine', 'Petak u devet'), low: t('Free entry, bring a friend', 'Ulaz slobodan, povedi nekoga') },
    bread: { a: '#f4dfb8', b: '#b2431c', c: '#3a1d0c', big: t('Warm bread', 'Topli kruh'), mid: t('Every morning from six', 'Svako jutro od šest'), low: t('Until it runs out', 'Dok ga ima') },
    boat: { a: '#0f6c74', b: '#ffd9a0', c: '#ffffff', big: t('Boat trip', 'Izlet brodom'), mid: t('Three bays, one lunch', 'Tri uvale, jedan ručak'), low: t('We leave at ten', 'Krećemo u deset') },
    cat: { a: '#f2c230', b: '#1b1b1b', c: '#1b1b1b', big: t('Lost cat', 'Izgubljen mačak'), mid: t('Orange, answers to food', 'Narančast, odaziva se na hranu'), low: t('Please check your garage', 'Molim pogledajte u garažu') },
  };
  const [id, setId] = useState('jazz');
  const [n, setN] = useState(0);
  const [own, setOwn] = useState({});
  const p = all[id];
  return (
    <>
      <div className="toy-stage wall">
        <div key={id + n} className={`poster l${n}`} style={{ '--a': p.a, '--b': p.b, '--c': p.c }}>
          <i /><i /><i />
          <strong>{own[id] || p.big}</strong><span>{p.mid}</span><small>{p.low}</small>
        </div>
      </div>
      <div className="poster-tools">
        <input value={own[id] ?? p.big} maxLength={22} onChange={(e) => setOwn({ ...own, [id]: e.target.value })} aria-label={t('Headline', 'Naslov')} />
        <button type="button" className="go" onClick={() => setN((n + 1) % LAYOUTS)}>{t('Next layout', 'Drugi raspored')}</button>
      </div>
      <Presets label={t('Posters', 'Plakati')} value={id} onPick={setId} items={[{ id: 'jazz', name: t('Concert', 'Koncert') }, { id: 'bread', name: t('Bakery', 'Pekara') }, { id: 'boat', name: t('Boat trip', 'Izlet') }, { id: 'cat', name: t('Lost cat', 'Mačak') }]} />
    </>
  );
}
