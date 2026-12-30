import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import HomePage from './pages/HomePage.jsx';
import BottleProject from './pages/BottleProject.jsx';
import CarThingProject from './pages/CarThingProject.jsx';
import SolitaireProject from './pages/SolitaireProject.jsx';
import ChatakadabraProject from './pages/ChatakadabraProject.jsx';
import WebsitesPage from './pages/WebsitesPage.jsx';
import MiniProjectsPage from './pages/MiniProjectsPage.jsx';

const NAV_ITEMS = [
  { hash: '#/', label: 'Home' },
  { hash: '#/bottle', label: '01 · Bottle CV' },
  { hash: '#/car-thing', label: '02 · Car-Thing' },
  { hash: '#/solitaire', label: '03 · Solitaire' },
  { hash: '#/chatakadabra', label: '04 · Chatakadabra' },
  { hash: '#/websites', label: 'Websites' },
  { hash: '#/lab', label: '11-Repo Lab' },
];

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (hash) => {
    if (window.location.hash === hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <header className="navbar">
        <div className="navbar-inner">
          <button
            className="brand"
            onClick={() => navigate('#/')}
            style={{ background: 'none', border: 'none', color: 'inherit', padding: 0 }}
          >
            <span className="brand-dot" />
            Matej Abramović
          </button>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.hash}
                className={`nav-link ${route === item.hash ? 'active' : ''}`}
                onClick={() => navigate(item.hash)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <main className="page-shell">{content}</main>

      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '1.75rem 1.25rem',
          textAlign: 'center',
          color: '#64748b',
          fontSize: '0.84rem',
        }}
      >
        Built for <strong style={{ color: '#cbd5e1' }}>Matej Abramović</strong> · Three.js + React +
        Vite ·{' '}
        <a
          href="https://github.com/maabra/portfolio"
          target="_blank"
          rel="noreferrer"
          style={{ color: '#38bdf8' }}
        >
          maabra/portfolio
        </a>
      </footer>
    </div>
  );
}
