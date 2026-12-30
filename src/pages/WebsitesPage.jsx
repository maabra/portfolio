import React, { useState } from 'react';
import { WEBSITE_WINDOWS } from '../data/sandwichData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const COPY = {
  en: {
    back: 'Back to the pool',
    title: 'Three websites',
    lead: 'Three shop windows on the promenade. Open any window to stand its layers one behind another, from what the visitor sees down to the scripts and tests behind it.',
    openBtn: 'Open window layers',
    closeBtn: 'Close window',
    liveLink: 'Open live site',
    repoLink: 'Open the source',
    builderDemoTitle: 'Try Matej\'s Angels template check (tools/build_site.py --check)',
    builderEditBtn: 'Edit one line in templates/header.html',
    builderRebuildBtn: 'Run python tools/build_site.py',
    builderOk: 'Status: all generated /en/ and /hr/ pages match templates.',
    builderDrift: 'Exit code 1: Generated pages out of date. Run python tools/build_site.py.',
    optTitle: 'Vila Sanja image optimisation (tools/optimize_images.py)',
    optText: 'Converts original phone/camera JPEGs into sized WebP images so room galleries load quickly on coastal mobile networks.',
  },
  hr: {
    back: 'Natrag na bazen',
    title: 'Tri web stranice',
    lead: 'Tri izloga na šetnici. Otvori bilo koji izlog da se slojevi poslože jedan iza drugog, od onoga što gost vidi do skripti i testova iza stranice.',
    openBtn: 'Otvori slojeve izloga',
    closeBtn: 'Zatvori izlog',
    liveLink: 'Otvori stranicu',
    repoLink: 'Otvori izvorni kod',
    builderDemoTitle: 'Provjera predložaka na Matej\'s Angels (tools/build_site.py --check)',
    builderEditBtn: 'Promijeni jedan red u templates/header.html',
    builderRebuildBtn: 'Pokreni python tools/build_site.py',
    builderOk: 'Status: sve generirane /en/ i /hr/ stranice odgovaraju predlošcima.',
    builderDrift: 'Exit code 1: Generated pages out of date. Pokreni python tools/build_site.py.',
    optTitle: 'Optimizacija slika na Vili Sanji (tools/optimize_images.py)',
    optText: 'Pretvara izvorne JPEG fotografije u prilagođene WebP datoteke kako bi se galerije soba brzo učitavale na mobilnoj mreži.',
  },
};

export default function WebsitesPage({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const [openId, setOpenId] = useState('vila-sanja-web');
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [templateDirty, setTemplateDirty] = useState(false);

  return (
    <div style={{ backgroundColor: 'var(--tile)', color: 'var(--ink)', minHeight: '100vh' }}>
      <div style={{ backgroundColor: 'var(--pool)', color: 'var(--tile)', padding: '1.5rem 1.25rem' }} className="on-dark">
        <div style={{ maxWidth: 1220, margin: '0 auto' }}>
          <div style={{ marginBottom: '0.85rem' }}>
            <button type="button" className="pool-action-btn" onClick={() => onNavigate('#/')}>
              {t.back}
            </button>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--tile)' }}>
            {t.title}
          </h1>
          <p style={{ color: 'var(--tile)', marginTop: '0.5rem', marginBottom: 0 }}>{t.lead}</p>
        </div>
      </div>

      <div className="tile-band" aria-hidden="true" />

      <div style={{ maxWidth: 1220, margin: '0 auto', padding: '2rem 1.25rem 3.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {WEBSITE_WINDOWS.map((site) => {
          const isOpen = openId === site.id;
          const layerIdx = isOpen ? Math.min(activeLayerIdx, site.layers.length - 1) : 0;
          const currentLayer = site.layers[layerIdx];

          return (
            <article
              key={site.id}
              style={{
                border: '3px solid var(--ink)',
                backgroundColor: isOpen ? '#fff' : 'var(--tile)',
                padding: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontSize: '1.85rem', color: 'var(--pool)', marginBottom: '0.35rem' }}>
                    {site.name} ({site.layers.length} layers)
                  </h2>
                  <p style={{ marginBottom: '0.75rem' }}>{site.problem[lang]}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="pool-action-btn"
                    onClick={() => {
                      if (isOpen) {
                        setOpenId(null);
                      } else {
                        setOpenId(site.id);
                        setActiveLayerIdx(0);
                      }
                    }}
                  >
                    {isOpen ? t.closeBtn : t.openBtn}
                  </button>
                  <a
                    href={site.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: 'var(--ink)',
                      color: 'var(--tile)',
                      padding: '0.4rem 0.8rem',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      textDecoration: 'none',
                    }}
                  >
                    {t.liveLink}
                  </a>
                  <a
                    href={site.repo}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      border: '2px solid var(--ink)',
                      color: 'var(--ink)',
                      padding: '0.4rem 0.8rem',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      textDecoration: 'none',
                    }}
                  >
                    {t.repoLink}
                  </a>
                </div>
              </div>

              {/* STANDING SHOP WINDOW LAYERS (front to back) */}
              {isOpen && (
                <div style={{ marginTop: '1.25rem', borderTop: '2px solid var(--ink)', paddingTop: '1.25rem' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '1.25rem',
                      alignItems: 'center',
                    }}
                  >
                    {/* Visual standing panes */}
                    <div
                      style={{
                        background: 'var(--ink)',
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                      }}
                    >
                      {site.layers.map((layer, idx) => (
                        <button
                          key={layer.label}
                          type="button"
                          onClick={() => setActiveLayerIdx(idx)}
                          style={{
                            textAlign: 'left',
                            padding: '0.55rem 0.8rem',
                            border: layerIdx === idx ? '3px solid var(--butter)' : '2px solid var(--tile)',
                            backgroundColor: layer.color,
                            color: layer.color === '#0C4A4E' || layer.color === '#A82C20' ? 'var(--tile)' : 'var(--ink)',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            marginLeft: idx * 10,
                          }}
                        >
                          {idx + 1}. {layer.label}
                        </button>
                      ))}
                    </div>

                    {/* Active layer inspection */}
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--pool)', marginBottom: '0.4rem' }}>
                        {layerIdx + 1}. {currentLayer.label}
                      </div>
                      <pre
                        className="code-val"
                        style={{
                          background: 'var(--ink)',
                          color: 'var(--mint)',
                          padding: '0.85rem',
                          margin: '0 0 1rem',
                          whiteSpace: 'pre-wrap',
                          fontSize: '0.84rem',
                        }}
                      >
                        {currentLayer.artifact}
                      </pre>

                      {site.id === 'matejs-angels-web' && (
                        <div style={{ border: '2px solid var(--ink)', padding: '0.85rem', background: 'var(--tile)' }}>
                          <div style={{ fontWeight: 700, marginBottom: '0.45rem' }}>{t.builderDemoTitle}</div>
                          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                            <button
                              type="button"
                              onClick={() => setTemplateDirty(true)}
                              style={{ background: 'var(--lacquer)', color: 'var(--tile)', border: 'none', padding: '0.35rem 0.65rem', fontWeight: 700, fontSize: '0.82rem' }}
                            >
                              {t.builderEditBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setTemplateDirty(false)}
                              style={{ background: 'var(--pool)', color: 'var(--tile)', border: 'none', padding: '0.35rem 0.65rem', fontWeight: 700, fontSize: '0.82rem' }}
                            >
                              {t.builderRebuildBtn}
                            </button>
                          </div>
                          <div
                            className="code-val"
                            style={{
                              fontSize: '0.82rem',
                              color: templateDirty ? 'var(--lacquer)' : 'var(--pool)',
                              fontWeight: 700,
                            }}
                          >
                            {templateDirty ? t.builderDrift : t.builderOk}
                          </div>
                        </div>
                      )}

                      {site.id === 'vila-sanja-web' && (
                        <div style={{ border: '2px solid var(--ink)', padding: '0.85rem', background: 'var(--tile)' }}>
                          <div style={{ fontWeight: 700, marginBottom: '0.3rem' }}>{t.optTitle}</div>
                          <p style={{ margin: 0, fontSize: '0.88rem' }}>{t.optText}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
