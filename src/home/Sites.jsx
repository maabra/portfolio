import { useRef, useState } from 'react';
import { Arrow, asset, Reveal, useT } from '../lib.jsx';

export default function Sites() {
  const t = useT();
  const sites = [
    { id: 'vila', name: 'Vila Sanja', url: 'https://www.vilasanja.com', src: 'https://github.com/maabra/vila-sanja-web',
      text: t('The apartments I manage in Premantura. English, Croatian and German live in one file. A Python script shrinks the photos so the page opens fast on a phone.', 'Apartmani koje vodim u Premanturi. Engleski, hrvatski i njemački žive u jednoj datoteci, a Python skripta smanjuje slike da se stranica na mobitelu otvori brzo.') },
    { id: 'angels', name: 'Matej’s Angels', url: 'https://www.matejsangels.com', src: 'https://github.com/maabra/matejs-angels-web',
      text: t('My kennel. Each English page knows its Croatian twin. If I change one and forget the other, the build stops and tells me.', 'Moja uzgajivačnica. Svaka engleska stranica zna svoju hrvatsku blizanku. Ako jednu promijenim, a drugu zaboravim, izrada stane i javi mi.') },
    { id: 'metal', name: 'A.S. Metal', url: 'https://www.asmetal.hr', src: 'https://github.com/maabra/testasmetal',
      text: t('A metalwork shop from Pula. Seven plain HTML pages and two small scripts. It did not need more, so it did not get more.', 'Bravarija iz Pule. Sedam običnih HTML stranica i dvije male skripte. Više joj nije trebalo pa više nije ni dobila.') },
  ];
  const [on, setOn] = useState(0);
  const [shot, setShot] = useState(0);
  const start = useRef(null);
  const s = sites[on];
  const turn = (d) => setShot((v) => (v + d + 3) % 3);
  return (
    <section className="sites" id="sites">
      <i className="snap" />
      <Reveal as="header" className="head">
        <h2>{t('Out in the world', 'Pušteno u svijet')}</h2>
        <p>{t('Three websites that real people use to book a room, meet a dog and ask for a new gate.', 'Tri stranice preko kojih pravi ljudi rezerviraju sobu, upoznaju psa i traže novu ogradu.')}</p>
      </Reveal>
      <Reveal className="cinema">
        <div className="tabs" role="tablist" aria-label={t('Websites', 'Web stranice')}>
          {sites.map((x, i) => <button key={x.id} role="tab" type="button" aria-selected={i === on} onClick={() => { setOn(i); setShot(0); }}>{x.name}</button>)}
        </div>
        <div className="screen" onPointerDown={(e) => (start.current = e.clientX)} onPointerUp={(e) => { const d = e.clientX - (start.current ?? e.clientX); turn(d > 30 ? -1 : 1); }}>
          <div className="desk">
            {sites.map((x, i) => [0, 1, 2].map((k) => (Math.abs(i - on) + (i === on ? 0 : k) === 0 || i === on) && (
              <img key={x.id + k} src={asset(`web/${x.id}${k}.webp`)} alt={k === shot ? `${x.name}, ${t('screen', 'zaslon')} ${k + 1}` : ''} className={i === on && k === shot ? 'on' : ''} loading="lazy" draggable="false" />
            )))}
          </div>
          <div className="hand"><img key={s.id} src={asset(`web/${s.id}m.webp`)} alt="" loading="lazy" draggable="false" /></div>
          <div className="dots" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} className={k === shot ? 'on' : ''} />)}</div>
        </div>
        <div className="site-text" key={s.id}>
          <p>{s.text}</p>
          <div><a className="go" href={s.url} target="_blank" rel="noreferrer"><span>{s.url.replace('https://', '')}</span><Arrow /></a>
            <a className="plain" href={s.src} target="_blank" rel="noreferrer">{t('Source', 'Kod')}</a></div>
        </div>
      </Reveal>
    </section>
  );
}
