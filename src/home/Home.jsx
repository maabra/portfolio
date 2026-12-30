import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Arrow, asset, clamp, Reveal, smooth, useFrame, useSeen, useT } from '../lib.jsx';
import { Factory, SHIFTS } from '../bottles/factory.js';
import Sites from './Sites.jsx';
import About from './About.jsx';
import { onScroll, view } from '../snap.js';

const Toys = lazy(() => import('../toys/Toys.jsx'));

function Hero({ ready, open }) {
  const t = useT();
  const wrap = useRef(null);
  const canvas = useRef(null);
  const text = useRef(null);
  const scene = useRef(null);

  useEffect(() => {
    let gone = false;
    import('./hero-scene.js').then(({ mountHero }) => {
      if (gone) return;
      scene.current = mountHero(canvas.current, ready);
      f();
    }).catch(ready);
    const f = () => {
      const p = clamp(view().scrollTop / view().clientHeight);
      scene.current?.scroll(p);
      text.current.style.opacity = 1 - smooth(0.04, 0.4, p);
      wrap.current.style.setProperty('--fade', p * 0.6);
    };
    const off = onScroll(f);
    f();
    return () => {
      off();
      gone = true;
      scene.current?.dispose();
    };
  }, []);
  useEffect(() => {
    if (open) scene.current?.start();
  }, [open]);

  return (
    <section className={`hero ${open ? 'on' : ''}`} ref={wrap} id="top">
      <i className="snap" />
      <div className="hero-pin">
        <canvas ref={canvas} role="img" aria-label={t('My 3D printed bust, scanned from photos, standing in a dark pool. Drag to turn it, tap to change the material.', 'Moja 3D isprintana bista, skenirana s fotografija, u tamnom bazenu. Povuci za okretanje, dodirni za promjenu materijala.')} />
        <div className="hero-shade" />
        <div className="hero-text" ref={text}>
          <h1><span><b>Matej</b></span> <span><b>Abramović</b></span></h1>
          <p>{t('I write software, in Premantura. Everything below can be experienced.', 'Pišem softver, u Premanturi. Sve ispod može se doživjeti.')}</p>
          <small>{t('Tap my head, it is a scan of a 3D print', 'Dodirni mi glavu, to je sken 3D printa')}</small>
        </div>
      </div>
    </section>
  );
}

// Each project fills the screen. The next one slides over it.
function Scene({ id, href, title, line, cta, className, children }) {
  const ref = useRef(null);
  const inner = useRef(null);
  useEffect(() => {
    const f = () => {
      const r = ref.current.getBoundingClientRect();
      const h = view().clientHeight;
      inner.current.style.setProperty('--in', clamp(1 - r.top / h));
      inner.current.classList.toggle('waiting', r.top > h - 2);
      // fully covered by the next scene: nothing in it has to move
      const covered = r.top < 2 - h;
      if (covered === inner.current.classList.contains('covered')) return;
      inner.current.classList.toggle('covered', covered);
      const film = inner.current.querySelector('video');
      if (film) covered ? film.pause() : film.play().catch(() => {});
    };
    f();
    return onScroll(f);
  }, []);
  const words = useRef(null);
  useEffect(() => {
    const ro = new ResizeObserver(() => inner.current?.style.setProperty('--text', `${words.current.offsetHeight - 100}px`));
    ro.observe(words.current);
    return () => ro.disconnect();
  }, []);
  const [seenRef, seen] = useSeen('-35% 0px');
  return (
    <section className={`scene ${className}`} ref={ref} id={id}>
      <i className="snap" />
      <div ref={inner} className="scene-pin" data-in={seen || undefined}>
        <div className="scene-art" ref={seenRef}>{children}</div>
        <div className="scene-text" ref={words}>
          <h2>{title}</h2>
          <p>{line}</p>
          <a className="go" href={href}><span>{cta}</span><Arrow /></a>
        </div>
      </div>
    </section>
  );
}

function BottleArt() {
  const ref = useRef(null);
  const f = useRef(null);
  useEffect(() => {
    f.current = new Factory(ref.current, { demo: true });
    f.current.set(SHIFTS[0].id, 2);
    return () => f.current.dispose();
  }, []);
  useFrame(ref, (dt) => !ref.current || ref.current.closest('.covered') || f.current?.frame(dt));
  return <canvas ref={ref} aria-hidden="true" />;
}

export function Clip({ name, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? ref.current?.play().catch(() => {}) : ref.current?.pause()), { threshold: 0.15 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [name]);
  return <video key={name} ref={ref} className={className} src={asset(`game/${name}.mp4`)} poster={asset(`game/${name}.webp`)} muted loop playsInline preload="none" />;
}

function CardArt() {
  const [up, setUp] = useState(null);
  const faces = [['9', '♣', -1], ['10', '♥', -1], ['J', '♠', 0], ['Q', '♦', 1], ['K', '♠', 2]];
  return (
    <>
      <img className="far" src={asset('cards/story-meadow.webp')} alt="" loading="lazy" />
      <div className="fan">
        {faces.map(([r, s, court], i) => (
          <button key={r} type="button" className={`pc ${'♥♦'.includes(s) ? 'red' : ''} ${up === i ? 'flip' : ''}`} style={{ '--i': i - 2 }} onClick={() => setUp(up === i ? null : i)} aria-label={`${r} ${s}`}>
            <span className="pc-in">
              <span className="pc-face"><b>{r}</b><i>{s}</i>{court >= 0 ? <em className="court" style={{ backgroundPosition: `${court * 50}% 0`, backgroundImage: `url(${asset('cards/courts.webp')})` }} /> : <em className="pip-suit">{s}</em>}</span>
              <span className="pc-back" style={{ backgroundImage: `url(${asset('cards/back.webp')})` }} />
            </span>
          </button>
        ))}
      </div>
      <span className="pip" style={{ backgroundImage: `url(${asset('cards/pip.webp')})`, backgroundPosition: '33.33% 0' }} />
    </>
  );
}

function ChatArt() {
  const t = useT();
  const lines = [['Matej', t('Is server 2 still alive?', 'Je li server 2 još živ?')], [t('Guest', 'Gost'), t('No. Message arrived anyway.', 'Nije. Poruka je svejedno stigla.')], ['Matej', t('Good. Now pull out database 1.', 'Dobro. Sad iščupaj bazu 1.')], [t('Guest', 'Gost'), '...']];
  return (
    <div className="retro-desk">
      <div className="retro w1"><header><span>Chatakadabra</span><i>_</i><i>□</i><i>×</i></header>
        <div className="retro-body">{lines.map(([u, m], i) => <p key={i} style={{ '--i': i }}><b>{u}:</b> {m}</p>)}</div>
      </div>
      <div className="retro w2"><header><span>docker compose up</span><i>×</i></header>
        <div className="retro-net">{['3000', '8001', '8002', '8003', '8000', '8004'].map((p, i) => <span key={p} className={i === 2 ? 'dead' : ''} style={{ '--i': i }}><u />:{p}</span>)}</div>
      </div>
      <div className="retro w3"><header><span>{t('Error', 'Greška')}</span><i>×</i></header>
        <div className="retro-err"><s>×</s><p>{t('backend-2 has left the chat.', 'backend-2 je napustio razgovor.')}</p></div>
      </div>
      <div className="retro w4"><header><span>{t('Copying', 'Kopiranje')}</span><i>×</i></header>
        <div className="retro-copy"><p>{t('Database 1 to database 2', 'Baza 1 u bazu 2')}</p><div>{Array.from({ length: 14 }, (_, i) => <u key={i} style={{ '--i': i }} />)}</div></div>
      </div>
    </div>
  );
}

export default function Home({ ready, open }) {
  const t = useT();
  useEffect(() => {
    const id = sessionStorage.getItem('jump');
    if (!id) return;
    sessionStorage.removeItem('jump');
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), 350);
  }, []);
  return (
    <>
      <Hero ready={ready} open={open} />
      <div className="scenes">
        <Scene id="work" className="s-bottles" href="#/bottles" title={t('Bottle levels', 'Razina u boci')}
          line={t('My master thesis: can a program tell how full a bottle is from an ordinary photo? Take a shift on the line and compete with it.', 'Moj diplomski rad: može li program s obične fotografije reći koliko je boca puna? Odradi smjenu na traci i natječi se s njim.')} cta={t('Start a shift', 'Počni smjenu')}>
          <BottleArt />
        </Scene>
        <Scene className="s-revolo" href="#/revolo" title="Honkatsu Revolo"
          line={t('A driving game I am making in Unity. One of its cars is parked in this browser, with the real handling numbers.', 'Igra vožnje koju radim u Unityju. Jedan njezin auto parkiran je u ovom pregledniku, s pravim brojkama za vožnju.')} cta={t('Take it for a drive', 'Provozaj ga')}>
          <Clip name="chase" />
          <img className="car" src={asset('game/car.webp')} alt="" loading="lazy" />
        </Scene>
        <Scene className="s-cards" href="#/cards" title="Meadow Peaks"
          line={t('A card game with 10,000 levels. Every hand can be won, because the program plays it once before it deals it to you.', 'Kartaška igra s 10.000 razina. Svaku ruku moguće je dobiti jer je program jednom odigra prije nego što je podijeli.')} cta={t('Play a hand', 'Odigraj ruku')}>
          <CardArt />
        </Scene>
        <Scene className="s-chat" href="#/chat" title="Chatakadabra"
          line={t('A chat on three servers and two databases, dressed as retro software. Switch parts of it off and see who still gets the message.', 'Chat na tri servera i dvije baze u ruhu retro softvera. Gasi mu dijelove i gledaj tko još dobiva poruku.')} cta={t('Break it', 'Pokvari ga')}>
          <ChatArt />
        </Scene>
      </div>
      <div className="rest">
      <i className="snap" />
      <Sites />
      <section className="toys" id="toys">
        <Reveal as="header" className="head">
          <h2>{t('Smaller things', 'Manji projekti')}</h2>
          <p>{t('Pick one, it runs right here.', 'Odaberi jedan, radi odmah ovdje.')}</p>
        </Reveal>
        <Suspense fallback={<div className="toy-hold" />}><Toys /></Suspense>
      </section>
      <About />
      </div>
    </>
  );
}
