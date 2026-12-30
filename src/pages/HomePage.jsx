import React, { useEffect, useState } from 'react';
import BustWaterScene from '../three/BustWaterScene.jsx';
import { cvData } from '../data/cv.js';
import { homeText } from '../i18n/homeText.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const FINISH_PRESETS = [
  { id: 'brass', en: 'Burnished brass', hr: 'Mjed' },
  { id: 'mint', en: 'Original mint PLA', hr: 'Original mint PLA' },
  { id: 'walnut', en: 'Dark walnut', hr: 'Tamni orah' },
  { id: 'ivory', en: 'Ivory filament', hr: 'Slonovača' },
];

const MOOD_PRESETS = [
  { id: 'goldwood', en: 'Gold and wood', hr: 'Zlato i drvo' },
  { id: 'amber', en: 'Warm mahogany', hr: 'Topli mahagonij' },
  { id: 'midnight', en: 'Midnight emerald', hr: 'Noćni smaragd' },
];

export default function HomePage({ onNavigate }) {
  const { lang } = useLanguage();
  const t = homeText[lang];
  const [splashCount, setSplashCount] = useState(0);
  const [bustFinish, setBustFinish] = useState('brass');
  const [poolMood, setPoolMood] = useState('goldwood');
  const [autoSpin, setAutoSpin] = useState(true);
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [depthMark, setDepthMark] = useState('0.5');

  useEffect(() => {
    const onScroll = () => {
      const ratio = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      if (ratio < 0.33) setDepthMark('0.5');
      else if (ratio < 0.68) setDepthMark('1.0');
      else setDepthMark('1.5');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div>
      <aside className="depth-rail" aria-hidden="true">
        {['0.5', '1.0', '1.5'].map((d) => (
          <span key={d} className={`depth-mark ${depthMark === d ? 'active' : ''}`}>
            {d}
          </span>
        ))}
      </aside>

      {/* HERO: 3D BUST & POOL WITH INSTANT MATERIAL & LIGHTING PRESETS */}
      <section className="pool-stage">
        <div className="pool-canvas-layer">
          <BustWaterScene
            splashTrigger={splashCount}
            bustFinish={bustFinish}
            poolMood={poolMood}
            autoSpin={autoSpin}
            onSelectRoom={onNavigate}
            onHoverRoom={setHoveredRoom}
            fallbackText={t.webglFallback}
          />
        </div>

        <div className="pool-wall-header">
          <h1 className="pool-name">{cvData.name}</h1>
          <p className="pool-intro">{t.intro}</p>
        </div>

        <div aria-hidden="true" />

        <div className="pool-controls-bar">
          {/* Interactive Premade Presets Bar */}
          <div className="preset-bar" style={{ pointerEvents: 'auto' }}>
            <span className="preset-label">{lang === 'en' ? 'Bust finish:' : 'Materijal:'}</span>
            {FINISH_PRESETS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`deco-btn ${bustFinish === f.id ? 'active' : ''}`}
                onClick={() => setBustFinish(f.id)}
              >
                {f[lang]}
              </button>
            ))}

            <span className="preset-label" style={{ marginLeft: '0.5rem' }}>
              {lang === 'en' ? 'Lighting:' : 'Svjetlo:'}
            </span>
            {MOOD_PRESETS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`deco-btn ${poolMood === m.id ? 'active' : ''}`}
                onClick={() => setPoolMood(m.id)}
              >
                {m[lang]}
              </button>
            ))}

            <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="deco-btn primary"
                onClick={() => setSplashCount((c) => c + 1)}
              >
                {t.splashBtn}
              </button>
              <button
                type="button"
                className={`deco-btn ${autoSpin ? 'active' : ''}`}
                onClick={() => setAutoSpin((s) => !s)}
              >
                {autoSpin
                  ? lang === 'en'
                    ? 'Pause turn'
                    : 'Zaustavi okret'
                  : lang === 'en'
                  ? 'Auto turn'
                  : 'Automatski okret'}
              </button>
            </div>
          </div>

          <div className="pool-utility-row">
            <div className="pool-extra-links">
              <button type="button" className="deco-btn" onClick={() => onNavigate('#/websites')}>
                {t.moreWebsites}
              </button>
              <button type="button" className="deco-btn" onClick={() => onNavigate('#/lab')}>
                {t.moreAutomat}
              </button>
            </div>
          </div>

          <ul className="pool-room-list">
            {t.rooms.map((room) => (
              <li key={room.id}>
                <a
                  href={room.route}
                  className={`pool-room-link ${hoveredRoom === room.id ? 'highlighted' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(room.route);
                  }}
                >
                  <span className="pool-room-title">{room.title}</span>
                  <span className="pool-room-sub">{room.sub}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="handrail" aria-hidden="true">
        <span className="handrail-bar" />
        <span className="handrail-bar" />
        <span className="handrail-bar" />
      </div>
      <div className="tile-band" aria-hidden="true" />

      {/* PRINTED PROGRAMME CV */}
      <section className="programme-sheet" aria-labelledby="cv-heading">
        <div className="programme-inner">
          <header className="programme-head">
            <div>
              <h2 id="cv-heading" className="programme-title">
                {t.cvHeading}
              </h2>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--parchment)' }}>
                {cvData.degree}, {cvData.location[lang]}
              </p>
            </div>
            <div className="programme-contact">
              <a href={`mailto:${cvData.email}`}>{cvData.email}</a>
              <a href={cvData.linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={cvData.githubUrl} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </div>
          </header>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.profileHeading}</h3>
            <p className="programme-entry-text">{cvData.profile[lang]}</p>
          </div>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.papersHeading}</h3>
            {cvData.publishedPapers.map((paper) => (
              <div key={paper.title} className="programme-row">
                <div className="programme-year">{paper.year}</div>
                <div className="programme-entry-text">{paper.title}</div>
              </div>
            ))}
          </div>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.workHeading}</h3>
            {cvData.experience.map((exp) => (
              <div key={exp.org} className="programme-row">
                <div className="programme-year">{exp.period[lang]}</div>
                <div>
                  <div className="programme-entry-title">{exp.title[lang]}</div>
                  <div className="programme-entry-org">{exp.org}</div>
                  <p className="programme-entry-text">{exp.text[lang]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.educationHeading}</h3>
            {cvData.education.map((edu) => (
              <div key={edu.title.en} className="programme-row">
                <div className="programme-year">{edu.period[lang]}</div>
                <div>
                  <div className="programme-entry-title">{edu.title[lang]}</div>
                  <div className="programme-entry-org">{edu.org[lang]}</div>
                  {edu.text[lang] && <p className="programme-entry-text">{edu.text[lang]}</p>}
                </div>
              </div>
            ))}
          </div>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.skillsHeading}</h3>
            {cvData.skillSentences.map((group) => (
              <div key={group.label.en} className="programme-row">
                <div className="programme-year">{group.label[lang]}</div>
                <p className="programme-entry-text">{group.text[lang]}</p>
              </div>
            ))}
          </div>

          <div className="programme-section">
            <h3 className="programme-section-title">{t.languagesHeading}</h3>
            <p className="programme-entry-text">{cvData.spokenLanguages[lang]}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
