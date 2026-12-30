import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { floors, floorOf } from './routes.js';
import { Lang, reduced } from './lib.jsx';
import Doors from './Doors.jsx';
import { magnet, onScroll, view } from './snap.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [lang, setLangState] = useState(() => localStorage.getItem('lang') || (navigator.language?.startsWith('hr') ? 'hr' : 'en'));
  const [floor, setFloor] = useState(() => floorOf(location.hash));
  const [target, setTarget] = useState(floor);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [top, setTop] = useState(true);
  const busy = useRef(0);
  const t = (en, hr) => (lang === 'hr' ? hr : en);

  const setLang = (l) => {
    localStorage.setItem('lang', l);
    setLangState(l);
  };

  // The home page reports when its scene is drawn. The doors never wait longer than that or 3.5 s.
  const ready = useCallback(() => setOpen(true), []);
  useEffect(() => {
    if (floor !== 0) floors[floor].load().then(() => wait(350)).then(ready);
    const id = setTimeout(ready, 3500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const go = async () => {
      const next = floorOf(location.hash);
      setMenu(false);
      if (next === floor) return;
      const run = ++busy.current;
      setTarget(next);
      setOpen(false);
      await Promise.all([floors[next].load?.(), wait(reduced() ? 120 : 780)]);
      if (run !== busy.current) return;
      setFloor(next);
      await wait(next === 0 ? 500 : 260);
      if (run === busy.current) setOpen(true);
    };
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [floor]);

  useEffect(() => {
    const el = view();
    const f = () => setTop(el.scrollTop < el.clientHeight * 0.7);
    f();
    el.focus({ preventScroll: true });
    const off = [onScroll(f), magnet(el)];
    return () => off.forEach((x) => x());
  }, [floor]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = floor ? `${floors[floor].name[lang]} · Matej Abramović` : 'Matej Abramović';
  }, [floor, lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('locked', menu);
    const esc = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [menu]);

  const jump = (id) => (e) => {
    setMenu(false);
    if (floor === 0) {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else sessionStorage.setItem('jump', id);
  };

  const Page = floors[floor].page;
  return (
    <Lang.Provider value={{ lang, setLang }}>
      <header className={`bar ${floor === 0 && top ? 'bare' : ''} ${menu ? 'menu-open' : ''}`}>
        <a href="#/" className="mono" aria-label={t('Matej Abramović, home', 'Matej Abramović, početna')} onClick={jump('top')}>
          <svg viewBox="0 0 48 40" aria-hidden="true">
            <path d="M2 38V4l11 19L24 4l11 34M24 4v34M28 26h9" fill="none" stroke="currentColor" strokeWidth="3" />
            <path d="M7 38V20M46 38 35 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
        <div className="bar-right">
          <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'hr' : 'en')} aria-label={t('Prebaci na hrvatski', 'Switch to English')}>
            <span className={lang === 'en' ? 'on' : ''}>EN</span>
            <span className={lang === 'hr' ? 'on' : ''}>HR</span>
          </button>
          <button type="button" className="burger" aria-expanded={menu} onClick={() => setMenu(!menu)} aria-label={menu ? t('Close menu', 'Zatvori izbornik') : t('Open menu', 'Otvori izbornik')}>
            <i /><i /><i />
          </button>
        </div>
      </header>

      <nav className={`menu ${menu ? 'show' : ''}`} inert={!menu} aria-label={t('Main menu', 'Glavni izbornik')}>
        <div className="menu-in">
          {floors.slice(1).map((f, i) => (
            <a key={f.hash} href={f.hash} style={{ '--i': i }} aria-current={floor === i + 1 ? 'page' : undefined}>{f.name[lang]}</a>
          ))}
          <div className="menu-small" style={{ '--i': 5 }}>
            <a href="#/" onClick={jump('top')}>{t('Home', 'Početna')}</a>
            <a href="#/" onClick={jump('sites')}>{t('Websites', 'Web stranice')}</a>
            <a href="#/" onClick={jump('toys')}>{t('Smaller things', 'Manji projekti')}</a>
            <a href="#/" onClick={jump('about')}>{t('About and contact', 'O meni i kontakt')}</a>
          </div>
        </div>
      </nav>

      <main key={floor} className={`view ${floor ? '' : 'home'}`} tabIndex={-1}>
        <Suspense fallback={null}>
          <Page ready={ready} open={open} />
        </Suspense>
      </main>
      <Doors open={open} floor={target} />
    </Lang.Provider>
  );
}
