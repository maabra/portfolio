import React, { useEffect, useState } from 'react';
import { AUTOMAT_SANDWICHES } from '../data/sandwichData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

/**
 * Simple Web Audio note sequence for Algorithmic Music (Euterpea MIDI preview)
 */
function playSampleNotes() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  // 8-note C-major evolved melody matching Genetic.hs melodyLen = 8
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

const COPY = {
  en: {
    back: 'Back to the pool',
    title: 'The automat',
    lead: 'Eleven smaller projects behind glass doors (twelve repositories, because the Pedigree frontend and backend sit in one sandwich). Turn a butter knob to open a door and pull the sandwich layers apart. Use Up/Down arrow keys to step through slices, Escape to close.',
    openDoor: 'Turn knob',
    closeDoor: 'Close door',
    repo: 'Open the source',
    backendRepo: 'Open backend source',
    live: 'Open live site',
    playNotes: 'Play 8-note sample melody',
    eyeNote: 'Eye-level door',
  },
  hr: {
    back: 'Natrag na bazen',
    title: 'Automat',
    lead: 'Jedanaest manjih projekata iza staklenih vrata (dvanaest repozitorija, jer su frontend i backend za rodovnice u jednom sendviču). Okreni žuti gumb za otvaranje vrata i razdvajanje slojeva. Strelice gore/dolje pomiču slojeve, Escape zatvara.',
    openDoor: 'Okreni gumb',
    closeDoor: 'Zatvori vrata',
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

  const [openId, setOpenId] = useState('dualsense-customizer');
  const [sliceIdx, setSliceIdx] = useState(0);

  const activeItem = AUTOMAT_SANDWICHES.find((s) => s.id === openId) || null;

  useEffect(() => {
    const onKey = (e) => {
      if (!activeItem) return;
      if (e.key === 'Escape') {
        setOpenId(null);
      } else if (e.key === 'ArrowDown') {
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
    <div style={{ backgroundColor: 'var(--pool)', color: 'var(--tile)', minHeight: '100vh' }} className="on-dark">
      {/* Automat header */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '1.5rem 1.25rem 1.25rem' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <button type="button" className="pool-action-btn" onClick={() => onNavigate('#/')}>
            {t.back}
          </button>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--tile)' }}>
          {t.title}
        </h1>
        <p style={{ color: 'var(--tile)', marginTop: '0.45rem', marginBottom: 0 }}>{t.lead}</p>
      </div>

      <div className="tile-band" aria-hidden="true" />

      {/* OPENED SANDWICH TRAY (when a door is open) */}
      {activeItem && (
        <section
          aria-live="polite"
          style={{
            backgroundColor: 'var(--tile)',
            color: 'var(--ink)',
            borderBottom: '4px solid var(--ink)',
            padding: '1.75rem 1.25rem',
          }}
        >
          <div style={{ maxWidth: 1240, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.85rem', color: 'var(--pool)' }}>
                  {activeItem.name} ({activeItem.layers.length} slices)
                </h2>
                <p style={{ margin: '0.35rem 0 0' }}>{activeItem.note[lang]}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <a
                  href={activeItem.repo}
                  target="_blank"
                  rel="noreferrer"
                  style={{ background: 'var(--ink)', color: 'var(--tile)', padding: '0.4rem 0.8rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  {t.repo}
                </a>
                {activeItem.secondaryRepo && (
                  <a
                    href={activeItem.secondaryRepo}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: 'var(--pool)', color: 'var(--tile)', padding: '0.4rem 0.8rem', fontWeight: 700, textDecoration: 'none' }}
                  >
                    {t.backendRepo}
                  </a>
                )}
                {activeItem.liveUrl && (
                  <a
                    href={activeItem.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: 'var(--butter)', color: 'var(--ink)', padding: '0.4rem 0.8rem', fontWeight: 700, textDecoration: 'none' }}
                  >
                    {t.live}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  style={{ border: '2px solid var(--ink)', background: 'var(--tile)', color: 'var(--ink)', padding: '0.4rem 0.8rem', fontWeight: 700 }}
                >
                  {t.closeDoor}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
              {/* Pulled-apart flat Deco sandwich stack */}
              <div style={{ background: 'var(--ink)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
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
                        padding: idx === 0 ? '0.9rem 0.9rem 0.65rem' : '0.6rem 0.9rem',
                        backgroundColor: layer.color,
                        color: darkBg ? 'var(--tile)' : 'var(--ink)',
                        border: selected ? '3px solid var(--butter)' : '2px solid var(--ink)',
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

              {/* Active slice explanation */}
              <div style={{ border: '2px solid var(--ink)', padding: '1.15rem', background: '#fff' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--pool)', marginBottom: '0.45rem' }}>
                  {sliceIdx + 1}. {activeItem.layers[sliceIdx]?.label}
                </div>
                <p style={{ marginBottom: activeItem.playableMidi ? '1rem' : 0 }}>
                  {activeItem.layers[sliceIdx]?.detail}
                </p>
                {activeItem.playableMidi && (
                  <button type="button" className="pool-action-btn" onClick={playSampleNotes}>
                    {t.playNotes}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* THE AUTOMAT WALL: SMALL GLASS DOORS */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.25rem 3.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: '1rem',
          }}
        >
          {AUTOMAT_SANDWICHES.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: 'var(--ink)',
                  border: isOpen ? '3px solid var(--butter)' : '3px solid var(--mint)',
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 205,
                }}
              >
                {/* Flat Deco triangular-topped sandwich inside the glass door */}
                <svg
                  viewBox="0 0 180 110"
                  style={{ width: '100%', height: 105, display: 'block' }}
                  aria-hidden="true"
                >
                  {/* Top bread triangle */}
                  <polygon points="90,14 22,52 158,52" fill="#E2B877" />
                  {/* Distinct flat ingredient layers */}
                  {item.layers.slice(1, -1).map((layer, idx) => (
                    <rect
                      key={idx}
                      x="22"
                      y={54 + idx * 9}
                      width="136"
                      height="8"
                      fill={layer.color}
                    />
                  ))}
                  {/* Bottom crust */}
                  <rect
                    x="22"
                    y={54 + Math.max(1, item.layers.length - 2) * 9}
                    width="136"
                    height="9"
                    fill="#E2B877"
                  />
                </svg>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '0.65rem' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--tile)', lineHeight: 1.15 }}>
                      {item.shortName}
                    </div>
                    {item.eyeLevel && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--mint)' }}>{t.eyeNote}</div>
                    )}
                  </div>

                  {/* Butter knob that rotates 90 degrees when opened */}
                  <button
                    type="button"
                    aria-label={`${isOpen ? t.closeDoor : t.openDoor}: ${item.name}`}
                    onClick={() => {
                      if (isOpen) {
                        setOpenId(null);
                      } else {
                        setOpenId(item.id);
                        setSliceIdx(0);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: '2px solid var(--ink)',
                      backgroundColor: 'var(--butter)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        width: 18,
                        height: 4,
                        backgroundColor: 'var(--ink)',
                      }}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
