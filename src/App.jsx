import React, { Suspense, lazy, useEffect, useState } from 'react';
import HomePage from './pages/HomePage.jsx';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.jsx';
import { navText } from './i18n/homeText.js';

const BottleProject = lazy(() => import('./pages/BottleProject.jsx'));
const CarThingProject = lazy(() => import('./pages/CarThingProject.jsx'));
const SolitaireProject = lazy(() => import('./pages/SolitaireProject.jsx'));
const ChatakadabraProject = lazy(() => import('./pages/ChatakadabraProject.jsx'));
const WebsitesPage = lazy(() => import('./pages/WebsitesPage.jsx'));
const MiniProjectsPage = lazy(() => import('./pages/MiniProjectsPage.jsx'));

function PavilionShell() {
  const { lang, setLang } = useLanguage();
  const t = navText[lang];
  const [route, setRoute] = useState(() => window.location.hash || '#/');
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { hash: '#/', label: t.home, title: 'Matej Abramović' },
    { hash: '#/bottle', label: t.bottle, title: `${t.bottle} | Matej Abramović` },
    { hash: '#/car-thing', label: t.car, title: `${t.car} | Matej Abramović` },
    { hash: '#/solitaire', label: t.solitaire, title: `${t.solitaire} | Matej Abramović` },
    { hash: '#/chatakadabra', label: t.chat, title: `${t.chat} | Matej Abramović` },
    { hash: '#/websites', label: t.websites, title: `${t.websites} | Matej Abramović` },
    { hash: '#/lab', label: t.automat, title: `${t.automat} | Matej Abramović` },
  ];

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash || '#/');
      window.scrollTo({ top: 0 });
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const current = navItems.find((item) => item.hash === route) || navItems[0];
    document.title = current.title;
    document.documentElement.lang = lang;
  }, [route, lang]);

  const navigate = (hash) => {
    if (window.location.hash === hash) {
      window.scrollTo({ top: 0 });
    } else {
      window.location.hash = hash;
    }
    setMenuOpen(false);
  };

  let content;
  if (route === '#/bottle') content = <BottleProject onNavigate={navigate} />;
  else if (route === '#/car-thing') content = <CarThingProject onNavigate={navigate} />;
  else if (route === '#/solitaire') content = <SolitaireProject onNavigate={navigate} />;
  else if (route === '#/chatakadabra') content = <ChatakadabraProject onNavigate={navigate} />;
  else if (route === '#/websites') content = <WebsitesPage onNavigate={navigate} />;
  else if (route === '#/lab') content = <MiniProjectsPage onNavigate={navigate} />;
  else content = <HomePage onNavigate={navigate} />;

  return (
    <div>
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>

      <header className="pavilion-nav">
        <div className="pavilion-nav-inner">
          <a
            href="#/"
            className="enamel-brand"
            aria-label="Matej Abramović home"
            onClick={(e) => {
              e.preventDefault();
              navigate('#/');
            }}
          >
            MA
          </a>

          <nav className={`enamel-links ${menuOpen ? 'open' : ''}`} aria-label="Rooms">
            {navItems.map((item) => (
              <a
                key={item.hash}
                href={item.hash}
                className={`enamel-sign ${route === item.hash ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.hash);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="lang-switch" role="group" aria-label="Language">
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'hr' ? 'active' : ''}`}
                onClick={() => setLang('hr')}
                aria-pressed={lang === 'hr'}
              >
                HR
              </button>
            </div>

            <button
              type="button"
              className="nav-toggle"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? t.closeMenu : t.menu}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <Suspense fallback={<div className="container">Loading...</div>}>{content}</Suspense>
      </main>

      <footer className="pavilion-footer">
        <div className="pavilion-footer-inner">
          <span>{t.footerLine}</span>
          <a href="https://github.com/maabra/portfolio" target="_blank" rel="noreferrer">
            github.com/maabra/portfolio
          </a>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PavilionShell />
    </LanguageProvider>
  );
}
