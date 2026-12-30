import React, { useState } from 'react';
import { WEBSITE_WINDOWS } from '../data/sandwichData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const COPY = {
  en: {
    back: 'Back to the pool',
    title: 'Three websites',
    lead: 'Three shop windows on the promenade. Pick any site below to stand its layers one behind another, from what the visitor sees down to the scripts and tests behind it.',
    presetsTitle: 'Jump to window:',
    openBtn: 'Open layers',
    closeBtn: 'Close layers',
    liveLink: 'Open live site',
    repoLink: 'Open the source',
    builderDemoTitle: "Try Matej's Angels template check (tools/build_site.py --check)",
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
    lead: 'Tri izloga na šetnici. Odaberi bilo koju stranicu ispod da se slojevi poslože jedan iza drugog, od onoga što gost vidi do skripti i testova iza stranice.',
    presetsTitle: 'Odaberi izlog:',
    openBtn: 'Otvori slojeve',
    closeBtn: 'Zatvori slojeve',
    liveLink: 'Otvori stranicu',
    repoLink: 'Otvori izvorni kod',
    builderDemoTitle: "Provjera predložaka na Matej's Angels (tools/build_site.py --check)",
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
        <div className="preset-bar">
          <span className="preset-label">{t.presetsTitle}</span>
          {WEBSITE_WINDOWS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`deco-btn ${openId === s.id ? 'active' : ''}`}
              onClick={() => {
                setOpenId(s.id);
                setActiveLayerIdx(0);
              }}
            >
              {s.name} ({s.layers.length})
            </button>
          ))}
        </div>

        {WEBSITE_WINDOWS.map((site) => {
          const isOpen = openId === site.id;
          const layerIdx = isOpen ? Math.min(activeLayerIdx, site.layers.length - 1) : 0;
          const currentLayer = site.layers[layerIdx];

          return (
            <article key={site.id} className="wood-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontSize: '1.75rem', color: 'var(--gold-bright)', marginBottom: '0.35rem' }}>
                    {site.name} ({site.layers.length} layers)
                  </h2>
                  <p style={{ color: 'var(--parchment)', marginBottom: '0.75rem' }}>{site.problem[lang]}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="deco-btn primary"
                    onClick={() => {
                      if (isOpen) setOpenId(null);
                      else {
                        setOpenId(site.id);
                        setActiveLayerIdx(0);
                      }
                    }}
                  >
                    {isOpen ? t.closeBtn : t.openBtn}
                  </button>
                  <a href={site.liveUrl} target="_blank" rel="noreferrer" className="deco-btn">
                    {t.liveLink}
                  </a>
                  <a href={site.repo} target="_blank" rel="noreferrer" className="deco-btn">
                    {t.repoLink}
                  </a>
                </div>
              </div>

              {isOpen && (
                <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--bronze)', paddingTop: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', alignItems: 'center' }}>
                    <div style={{ background: 'var(--obsidian)', border: '1px solid var(--wood-border)', padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {site.layers.map((layer, idx) => (
                        <button
                          key={layer.label}
                          type="button"
                          onClick={() => setActiveLayerIdx(idx)}
                          style={{
                            textAlign: 'left',
                            padding: '0.55rem 0.8rem',
                            border: layerIdx === idx ? '2px solid var(--gold-bright)' : '1px solid var(--obsidian)',
                            backgroundColor: layer.color,
                            color: layer.color === '#0C4A4E' || layer.color === '#A82C20' ? '#F4EBDC' : '#0E0B09',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            marginLeft: idx * 8,
                          }}
                        >
                          {idx + 1}. {layer.label}
                        </button>
                      ))}
                    </div>

                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-bright)', marginBottom: '0.4rem' }}>
                        {layerIdx + 1}. {currentLayer.label}
                      </div>
                      <pre className="code-val" style={{ background: 'var(--obsidian)', color: 'var(--gold)', border: '1px solid var(--wood-border)', padding: '0.85rem', margin: '0 0 1rem', whiteSpace: 'pre-wrap', fontSize: '0.84rem' }}>
                        {currentLayer.artifact}
                      </pre>

                      {site.id === 'matejs-angels-web' && (
                        <div className="wood-panel-alt">
                          <div style={{ fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '0.45rem' }}>{t.builderDemoTitle}</div>
                          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                            <button type="button" className="deco-btn danger" onClick={() => setTemplateDirty(true)}>
                              {t.builderEditBtn}
                            </button>
                            <button type="button" className="deco-btn primary" onClick={() => setTemplateDirty(false)}>
                              {t.builderRebuildBtn}
                            </button>
                          </div>
                          <div className="code-val" style={{ fontSize: '0.82rem', color: templateDirty ? '#e06c60' : 'var(--gold-bright)', fontWeight: 700 }}>
                            {templateDirty ? t.builderDrift : t.builderOk}
                          </div>
                        </div>
                      )}

                      {site.id === 'vila-sanja-web' && (
                        <div className="wood-panel-alt">
                          <div style={{ fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '0.3rem' }}>{t.optTitle}</div>
                          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--parchment)' }}>{t.optText}</p>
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
