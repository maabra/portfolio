import React, { useEffect, useState } from 'react';
import { AUTOMAT_SANDWICHES } from '../data/sandwichData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

function playSampleNotes() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const freqs = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 523.25];
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + i * 0.22);
    osc.stop(ctx.currentTime + i * 0.22 + 0.21);
  });
}

const GROUPS = {
  all: { en: 'All 11 doors', hr: 'Svih 11 vrata' },
  'dualsense-customizer': 'creative',
  paperplane: 'creative',
  algorithmic_music_composition: 'creative',
  strabrata: 'systems',
  'wa-pedigree-database': 'systems',
  'Battery-Taskbar-Indicator': 'desktop',
  white_icon_maker: 'desktop',
  'abra-tools': 'web',
  abraquizdabra: 'web',
  'saas-project': 'web',
  taskbra: 'web',
};

const FILTER_TABS = [
  { id: 'all', en: 'All 11', hr: 'Svih 11' },
  { id: 'creative', en: '3D & Creative', hr: '3D i kreativni' },
  { id: 'systems', en: 'Databases & Systems', hr: 'Baze i sustavi' },
  { id: 'web', en: 'Web tools', hr: 'Web alati' },
  { id: 'desktop', en: 'Desktop tools', hr: 'Desktop alati' },
];

const COPY = {
  en: {
    back: 'Back to the pool',
    title: 'The automat',
    lead: 'Eleven smaller projects behind brass-framed glass doors (twelve repositories, because the Pedigree frontend and backend sit in one sandwich). Turn a gold knob to open a door, or step through with Previous / Next and Arrow keys.',
    filterLabel: 'Filter doors:',
    openDoor: 'Turn knob',
    closeDoor: 'Close door',
    prevDoor: 'Previous door',
    nextDoor: 'Next door',
    repo: 'Open the source',
    backendRepo: 'Open backend source',
    live: 'Open live site',
    playNotes: 'Play 8-note sample melody',
    eyeNote: 'Eye-level door',
  },
  hr: {
    back: 'Natrag na bazen',
    title: 'Automat',
    lead: 'Jedanaest manjih projekata iza staklenih vrata s mjedenim okvirom (dvanaest repozitorija, jer su frontend i backend za rodovnice u jednom sendviču). Okreni zlatni gumb za otvaranje vrata ili listaj gumbima Prethodno / Sljedeće.',
    filterLabel: 'Filtriraj:',
    openDoor: 'Okreni gumb',
    closeDoor: 'Zatvori vrata',
    prevDoor: 'Prethodna vrata',
    nextDoor: 'Sljedeća vrata',
    repo: 'Otvori izvorni kod',
    backendRepo: 'Otvori backend kod',
    live: 'Otvori stranicu',
    playNotes: 'Odsviraj 8-notnu melodiju',
    eyeNote: 'Vrata u razini očiju',
  },
};

export default function MiniProjectsPage({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState('dualsense-customizer');
  const [sliceIdx, setSliceIdx] = useState(0);

  const visibleItems =
    filter === 'all' ? AUTOMAT_SANDWICHES : AUTOMAT_SANDWICHES.filter((s) => GROUPS[s.id] === filter);
  const activeIndex = AUTOMAT_SANDWICHES.findIndex((s) => s.id === openId);
  const activeItem = activeIndex >= 0 ? AUTOMAT_SANDWICHES[activeIndex] : null;

  const stepDoor = (dir) => {
    const nextIdx = (activeIndex + dir + AUTOMAT_SANDWICHES.length) % AUTOMAT_SANDWICHES.length;
    setOpenId(AUTOMAT_SANDWICHES[nextIdx].id);
    setSliceIdx(0);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!activeItem) return;
      if (e.key === 'Escape') setOpenId(null);
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSliceIdx((i) => Math.min(activeItem.layers.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSliceIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItem]);

  return (
    <div className="room-page">
      <div className="room-hero">
        <div className="room-hero-inner">
          <div style={{ marginBottom: '0.85rem' }}>
            <button type="button" className="deco-btn primary" onClick={() => onNavigate('#/')}>
              {t.back}
            </button>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: 'var(--gold-bright)' }}>{t.title}</h1>
          <p style={{ color: 'var(--parchment)', marginTop: '0.45rem', marginBottom: 0 }}>{t.lead}</p>
        </div>
      </div>

      <div className="tile-band" aria-hidden="true" />

      <div className="room-body">
        {/* CATEGORY FILTER BAR */}
        <div className="preset-bar">
          <span className="preset-label">{t.filterLabel}</span>
          {FILTER_TABS.map((tab) => (
            <button key={tab.id} type="button" className={`deco-btn ${filter === tab.id ? 'active' : ''}`} onClick={() => setFilter(tab.id)}>
              {tab[lang]}
            </button>
          ))}
        </div>

        {/* OPENED SANDWICH TRAY */}
        {activeItem && (
          <section aria-live="polite" className="wood-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.75rem', color: 'var(--gold-bright)' }}>
                  {activeItem.name} ({activeItem.layers.length} slices)
                </h2>
                <p style={{ color: 'var(--parchment)', margin: '0.35rem 0 0' }}>{activeItem.note[lang]}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button type="button" className="deco-btn" onClick={() => stepDoor(-1)}>{t.prevDoor}</button>
                <button type="button" className="deco-btn" onClick={() => stepDoor(1)}>{t.nextDoor}</button>
                <a href={activeItem.repo} target="_blank" rel="noreferrer" className="deco-btn primary">{t.repo}</a>
                {activeItem.secondaryRepo && (
                  <a href={activeItem.secondaryRepo} target="_blank" rel="noreferrer" className="deco-btn">{t.backendRepo}</a>
                )}
                {activeItem.liveUrl && (
                  <a href={activeItem.liveUrl} target="_blank" rel="noreferrer" className="deco-btn">{t.live}</a>
                )}
                <button type="button" className="deco-btn" onClick={() => setOpenId(null)}>{t.closeDoor}</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
              <div style={{ background: 'var(--obsidian)', border: '1px solid var(--wood-border)', padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {activeItem.layers.map((layer, idx) => {
                  const selected = sliceIdx === idx;
                  const darkBg = layer.color === '#0C4A4E' || layer.color === '#A82C20';
                  return (
                    <button
                      key={layer.label}
                      type="button"
                      onClick={() => setSliceIdx(idx)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: idx === 0 ? '0.85rem 0.9rem 0.65rem' : '0.6rem 0.9rem',
                        backgroundColor: layer.color,
                        color: darkBg ? '#F4EBDC' : '#0E0B09',
                        border: selected ? '2px solid var(--gold-bright)' : '1px solid var(--obsidian)',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        transform: selected ? 'translateX(10px)' : 'none',
                      }}
                    >
                      {idx + 1}. {layer.label}
                    </button>
                  );
                })}
              </div>

              <div className="wood-panel-alt">
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-bright)', marginBottom: '0.45rem' }}>
                  {sliceIdx + 1}. {activeItem.layers[sliceIdx]?.label}
                </div>
                <p style={{ color: 'var(--ivory)', marginBottom: activeItem.playableMidi ? '1rem' : 0 }}>
                  {activeItem.layers[sliceIdx]?.detail}
                </p>
                {activeItem.playableMidi && (
                  <button type="button" className="deco-btn primary" onClick={playSampleNotes}>
                    {t.playNotes}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* AUTOMAT GLASS DOORS */}
        <section>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}>
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: 'var(--walnut)',
                    borderWidth: isOpen ? '3px 2px 2px 2px' : '3px 1.5px 1.5px 1.5px',
                    borderStyle: 'solid',
                    borderColor: isOpen
                      ? 'var(--gold-bright)'
                      : 'var(--gold) var(--bronze) var(--bronze) var(--bronze)',
                    padding: '0.9rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 205,
                  }}
                >
                  <svg viewBox="0 0 180 110" style={{ width: '100%', height: 105, display: 'block', background: 'var(--obsidian)', border: '1px solid var(--wood-border)' }} aria-hidden="true">
                    <polygon points="90,14 22,52 158,52" fill="#D9A760" />
                    {item.layers.slice(1, -1).map((layer, idx) => (
                      <rect key={idx} x="22" y={54 + idx * 9} width="136" height="8" fill={layer.color} />
                    ))}
                    <rect x="22" y={54 + Math.max(1, item.layers.length - 2) * 9} width="136" height="9" fill="#D9A760" />
                  </svg>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '0.65rem' }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--ivory)', lineHeight: 1.15 }}>
                        {item.shortName}
                      </div>
                      {item.eyeLevel && <div style={{ fontSize: '0.75rem', color: 'var(--gold-bright)' }}>{t.eyeNote}</div>}
                    </div>

                    <button
                      type="button"
                      aria-label={`${isOpen ? t.closeDoor : t.openDoor}: ${item.name}`}
                      onClick={() => {
                        if (isOpen) setOpenId(null);
                        else {
                          setOpenId(item.id);
                          setSliceIdx(0);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        border: '2px solid var(--obsidian)',
                        backgroundColor: 'var(--gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s ease',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ display: 'block', width: 18, height: 4, backgroundColor: 'var(--obsidian)' }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
