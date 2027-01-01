import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { asset, clamp, Lang, useT } from './lib.jsx';
import { magnet } from './snap.js';
import { mountStage } from './head/stage.js';
import { CHAPTERS } from './Chapters.jsx';
import About from './About.jsx';
import Profile from './Profile.jsx';

// the dark edge of each poster, for the ground under the words in tall windows
const EDGE = ['#0b0705', '#0a241b', '#260c04', '#2a190b', '#22060b', '#052a2a', '#0b1d31', '#180c05', '#07100d'];

export default function App() {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('lang') || (navigator.language?.startsWith('hr') ? 'hr' : 'en'); } catch { return 'en'; } });
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* private window */ }
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <Lang.Provider value={value}><Head lang={lang} setLang={setLang} /></Lang.Provider>;
}

function Head({ lang, setLang }) {
  const t = useT();
  const canvas = useRef(null);
  const view = useRef(null);
  const stage = useRef(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [states, setStates] = useState({});
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(null);

  useEffect(() => {
    const s = mountStage(canvas.current, {
      onReady: () => { setReady(true); s.start(); },
      onState: (i, v) => { setStates((o) => ({ ...o, [i]: v })); if (v.sheet) setSheet(i); },
    });
    stage.current = s;
    const el = view.current;
    const scroll = () => {
      const y = el.scrollTop / el.clientHeight;
      s.scroll(y);
      setNow(Math.min(CHAPTERS.length + 1, Math.round(y)));
      el.parentElement.style.setProperty('--end', clamp((y - CHAPTERS.length - 1) * 1.8));
    };
    scroll();
    el.focus({ preventScroll: true });
    el.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    const off = magnet(el);
    return () => {
      el.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      off();
      s.dispose();
    };
  }, []);
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && (setMenu(false), setSheet(null));
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const go = useCallback((i) => {
    setMenu(false);
    view.current.scrollTo({ top: i * view.current.clientHeight, behavior: 'smooth' });
  }, []);
  const free = (e) => !e.target.closest('.words, .about, header, .menu, .sheet');
  const hand = (f) => (e) => free(e) && stage.current?.[f](e);
  const hover = useRef(0);
  const move = (e) => {
    stage.current?.move(e);
    if (e.pointerType !== 'mouse' || performance.now() - hover.current < 60) return;
    hover.current = performance.now();
    view.current.style.cursor = free(e) && stage.current?.over(e) ? 'pointer' : '';
  };
  const last = CHAPTERS.length + 1;
  const names = [t('The head', 'Glava'), ...CHAPTERS.map((c) => c.name(t)), t('Who made this', 'Tko je ovo napravio')];
  const Sheet = sheet !== null && CHAPTERS[sheet].Story;
  return (
    <div className={`app ${ready ? 'ready' : ''}`} style={{ '--now': now }}>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div className="ground" style={{ background: EDGE[now] }} aria-hidden="true" />
      <div className="shade" aria-hidden="true" />
      <main className="view" ref={view} tabIndex={-1} onPointerDown={hand('down')} onPointerMove={move} onPointerUp={(e) => stage.current?.up(e)} onPointerCancel={(e) => stage.current?.up(e)}>
        <section className={`floor hero snap ${now === 0 ? 'on' : ''}`}>
          <div className="words">
            <h1><span>Matej</span> <span>Abramović</span></h1>
            <p>{t('I write software, in Premantura. Everything below can be experienced.', 'Pišem softver, u Premanturi. Sve ispod možeš doživjeti.')}</p>
            <div className="keys">
              <button type="button" className="key" onClick={() => go(1)}>{t('Open my head', 'Otvori mi glavu')}</button>
              <a className="key thin" href={asset(t('cv/Matej-Abramovic-CV-EN.pdf', 'cv/Matej-Abramovic-CV-HR.pdf'))} download>{t('Download CV', 'Preuzmi CV')}</a>
            </div>
          </div>
        </section>
        {CHAPTERS.map((C, i) => (
          <section key={C.id} id={C.id} className={`floor snap ${now === i + 1 ? 'on' : ''}`} aria-label={C.name(t)}>
            <div className="words">
              <h2>{C.name(t)}</h2>
              <C.Body t={t} s={states[i] ?? {}} act={(...a) => stage.current?.act(i, ...a)} more={C.Story && (() => setSheet(i))} />
            </div>
          </section>
        ))}
        <section className={`last snap ${now === last ? 'on' : ''}`} id="about"><About /></section>
      </main>
      <header>
        <button type="button" className="home" onClick={() => go(0)} tabIndex={now ? 0 : -1} data-show={now > 0}>Matej Abramović</button>
        <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'hr' : 'en')} aria-label={lang === 'en' ? 'Prebaci na hrvatski' : 'Switch to English'}><b aria-hidden="true" data-on={lang === 'en'}>EN</b><b aria-hidden="true" data-on={lang === 'hr'}>HR</b></button>
        <Profile now={now} open={menu} onClick={() => setMenu(!menu)} label={t('All parts of the head', 'Svi dijelovi glave')} />
      </header>
      <nav className={`menu ${menu ? 'open' : ''}`} inert={!menu} onClick={(e) => e.target === e.currentTarget && setMenu(false)}>
        <ol>{names.map((n, i) => <li key={i} style={{ '--i': i }}><button type="button" aria-current={i === now} onClick={() => go(i)}>{n}</button></li>)}</ol>
      </nav>
      {Sheet && (
        <div className={`sheet ${CHAPTERS[sheet].wide ? 'wide' : ''}`} onClick={(e) => e.target === e.currentTarget && setSheet(null)} role="dialog" aria-modal="true" aria-label={CHAPTERS[sheet].name(t)}>
          <article>
            <button type="button" className="close" autoFocus onClick={() => setSheet(null)}>{t('Close', 'Zatvori')}</button>
            <h2>{CHAPTERS[sheet].name(t)}</h2>
            <Sheet t={t} s={states[sheet] ?? {}} />
          </article>
        </div>
      )}
      <div className="wait" aria-hidden={ready}><i /><p>{t('Printing my head…', 'Printam si glavu…')}</p></div>
    </div>
  );
}
