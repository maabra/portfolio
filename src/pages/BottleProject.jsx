import React, { useState } from 'react';
import { BOTTLE_SAMPLES, BOTTLE_SUMMARY, ENSEMBLE_ABS_ERRORS } from '../data/bottleData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const QUICK_SCENARIOS = [
  { label: { en: 'Best case (within 1.4 pp)', hr: 'Najbolji slučaj (unutar 1,4 boda)' }, sample: 0, method: 'lab', step: 2 },
  { label: { en: 'Three bottles at once', hr: 'Tri boce odjednom' }, sample: 1, method: 'kmeans', step: 2 },
  { label: { en: 'Label clutter failure (-31.8 pp)', hr: 'Greška zbog etikete (-31,8)' }, sample: 3, method: 'rgb', step: 2 },
  { label: { en: 'Clear glass failure (-44.2 pp)', hr: 'Greška na prozirnom (-44,2)' }, sample: 4, method: 'kmeans', step: 2 },
];

const TOLERANCE_PRESETS = [
  { label: { en: 'Strict (+/- 3 pp)', hr: 'Strogo (+/- 3)' }, value: 3 },
  { label: { en: 'Standard (+/- 10 pp)', hr: 'Standardno (+/- 10)' }, value: 10 },
  { label: { en: 'Loose (+/- 20 pp)', hr: 'Široko (+/- 20)' }, value: 20 },
];

const COPY = {
  en: {
    back: 'Back to the pool',
    repo: 'Open the source',
    title: 'Bottle levels',
    lead: 'Master thesis, Juraj Dobrila University of Pula, 2026. I took 36 photos of 65 bottles with a phone in ordinary rooms and tested four classical OpenCV methods with no machine learning.',
    precomputed: 'All processed photos and numbers below were calculated beforehand by running the Python code in the repository on the real test set.',
    presetsTitle: 'Quick scenarios:',
    windowHeading: 'The measuring window',
    pickBottle: 'Bottle photo:',
    pickMethod: 'Method:',
    stepLabels: ['1. Original photo', '2. Pre-computed output', '3. Hand-marked level'],
    gtLabel: 'Hand-marked level',
    estLabel: 'Estimated level',
    errLabel: 'Error (points)',
    iouLabel: 'Box IoU',
    compareHeading: 'Same bottle, four methods',
    compareSub: 'Every method sees the exact same photograph. Pick one of the failure scenarios above to see how reflections, labels and clear liquid break the meniscus line.',
    factoryHeading: 'Would it pass on a real bottling line?',
    factoryBody: 'No. Across the 44 bottles covered by the median of the four methods, the mean error is 14.2 percentage points. Pick a tolerance preset or move the slider to see how many good bottles would be thrown out.',
    toleranceLabel: 'Allowed error tolerance:',
    rejectedStat: (rej, total) => `${rej} of ${total} bottles would be falsely rejected`,
    fixNote: 'What would fix it for a real line: a fixed camera at one distance, even backlighting behind the glass, and one known bottle shape instead of mixed phone photos.',
    resultsHeading: 'Results on 36 photos (65 bottles)',
    resultsCaveat: 'A bottle counts as found from an IoU of 0.4. Fill error is calculated only on bottles the method found, so Chan-Vese has the smallest error (14.53 points) while also missing the most bottles (39 of 65).',
    chartTitle: 'Bottles found (of 65) vs mean fill error (percentage points)',
  },
  hr: {
    back: 'Natrag na bazen',
    repo: 'Otvori izvorni kod',
    title: 'Razina u bocama',
    lead: 'Diplomski rad, Sveučilište Jurja Dobrile u Puli, 2026. Fotografirao sam 36 slika sa 65 boca mobitelom u običnim prostorijama i testirao četiri klasične OpenCV metode bez strojnog učenja.',
    precomputed: 'Sve obrađene slike i brojevi ispod izračunati su unaprijed pokretanjem Python koda iz repozitorija na stvarnom skupu fotografija.',
    presetsTitle: 'Brzi primjeri:',
    windowHeading: 'Mjerni prozor',
    pickBottle: 'Fotografija boce:',
    pickMethod: 'Metoda:',
    stepLabels: ['1. Izvorna fotografija', '2. Obrađeni rezultat', '3. Ručno označena razina'],
    gtLabel: 'Stvarna razina',
    estLabel: 'Procijenjena razina',
    errLabel: 'Pogreška (bodovi)',
    iouLabel: 'IoU okvira',
    compareHeading: 'Ista boca, četiri metode',
    compareSub: 'Svaka metoda dobiva istu fotografiju. Odaberi jedan od neuspjelih primjera iznad da vidiš kako odsjaji, etikete i prozirna tekućina kvare crtu razine.',
    factoryHeading: 'Bi li ovo prošlo na pravoj punionici?',
    factoryBody: 'Ne. Na 44 boce koje pokriva medijan četiriju metoda prosječna pogreška iznosi 14,2 postotna boda. Odaberi gotovu toleranciju ili pomiči klizač da vidiš koliko bi ispravnih boca bilo odbačeno.',
    toleranceLabel: 'Dopuštena tolerancija pogreške:',
    rejectedStat: (rej, total) => `${rej} od ${total} boca bilo bi lažno odbačeno`,
    fixNote: 'Što bi pomoglo na stvarnoj traci: fiksna kamera na jednoj udaljenosti, ujednačeno pozadinsko osvjetljenje iza stakla i jedan poznati oblik boce umjesto različitih fotografija mobitelom.',
    resultsHeading: 'Rezultati na 36 fotografija (65 boca)',
    resultsCaveat: 'Boca se računa kao pronađena od IoU 0,4. Pogreška razine računa se samo na pronađenim bocama, pa Chan-Vese ima najmanju pogrešku (14,53 boda), ali ujedno promašuje najviše boca (39 od 65).',
    chartTitle: 'Pronađene boce (od 65) i prosječna pogreška (postotni bodovi)',
  },
};

export default function BottleProject({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  const base = import.meta.env.BASE_URL;

  const [sampleIdx, setSampleIdx] = useState(0);
  const [methodId, setMethodId] = useState('lab');
  const [step, setStep] = useState(2);
  const [tolerance, setTolerance] = useState(10);

  const sample = BOTTLE_SAMPLES[sampleIdx];
  const activeRes = sample.results[methodId];
  const rejectedCount = ENSEMBLE_ABS_ERRORS.filter((e) => e > tolerance).length;

  const origSrc = `${base}bottle/orig/${sample.id}.webp`;
  const procSrc = `${base}bottle/${methodId}/${sample.id}.png`;

  return (
    <div className="room-page">
      <div className="room-hero">
        <div className="room-hero-inner">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
            <button type="button" className="deco-btn primary" onClick={() => onNavigate('#/')}>
              {t.back}
            </button>
            <a href="https://github.com/maabra/bottle-fill-level-detection" target="_blank" rel="noreferrer" className="deco-btn">
              {t.repo}
            </a>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: 'var(--gold-bright)' }}>{t.title}</h1>
          <p style={{ color: 'var(--parchment)', marginTop: '0.5rem', marginBottom: 0 }}>{t.lead}</p>
        </div>
      </div>

      <div className="tile-band" aria-hidden="true" />

      <div className="room-body">
        {/* PREMADE QUICK SCENARIOS */}
        <div className="preset-bar">
          <span className="preset-label">{t.presetsTitle}</span>
          {QUICK_SCENARIOS.map((sc) => (
            <button
              key={sc.label.en}
              type="button"
              className={`deco-btn ${sampleIdx === sc.sample && methodId === sc.method ? 'active' : ''}`}
              onClick={() => {
                setSampleIdx(sc.sample);
                setMethodId(sc.method);
                setStep(sc.step);
              }}
            >
              {sc.label[lang]}
            </button>
          ))}
        </div>

        {/* 1. MEASURING WINDOW */}
        <section className="wood-panel">
          <h2 style={{ fontSize: '1.7rem', color: 'var(--gold-bright)', marginBottom: '0.35rem' }}>{t.windowHeading}</h2>
          <p style={{ color: 'var(--parchment)', marginBottom: '1rem' }}>{t.precomputed}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem', alignItems: 'center' }}>
            <span className="preset-label">{t.pickBottle}</span>
            {BOTTLE_SAMPLES.map((s, idx) => (
              <button key={s.id} type="button" className={`deco-btn ${sampleIdx === idx ? 'active' : ''}`} onClick={() => setSampleIdx(idx)}>
                {s.label[lang]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.15rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span className="preset-label">{t.pickMethod}</span>
              {BOTTLE_SUMMARY.map((m) => (
                <button key={m.id} type="button" className={`deco-btn ${methodId === m.id ? 'active' : ''}`} onClick={() => setMethodId(m.id)}>
                  {m.name[lang]}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {t.stepLabels.map((lbl, idx) => (
                <button key={lbl} type="button" className={`deco-btn ${step === idx ? 'primary' : ''}`} onClick={() => setStep(idx)}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', background: 'var(--obsidian)', border: '1px solid var(--wood-border)', padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#070504', padding: '0.5rem' }}>
              <img
                src={step === 0 ? origSrc : procSrc}
                alt={`${sample.label[lang]} (${step === 0 ? 'original' : methodId})`}
                style={{ maxHeight: 400, maxWidth: '100%', width: 'auto', display: 'block' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--gold)', marginBottom: '0.35rem' }}>{sample.label[lang]}</h3>
                <p style={{ color: 'var(--parchment)', marginBottom: '0.7rem' }}>{sample.condition[lang]}</p>
                <p style={{ color: 'var(--ivory)', margin: 0 }}>{sample.note[lang]}</p>
              </div>

              <div style={{ borderTop: '1px solid var(--bronze)', paddingTop: '0.85rem', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.85rem' }}>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--parchment)' }}>{t.estLabel}</div>
                  <div className="code-val" style={{ fontSize: '1.35rem', color: 'var(--ivory)' }}>
                    {step === 0 ? '...' : `${activeRes.est.toFixed(1)}%`}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--parchment)' }}>{t.iouLabel}</div>
                  <div className="code-val" style={{ fontSize: '1.35rem', color: 'var(--ivory)' }}>
                    {step === 0 ? '...' : activeRes.iou.toFixed(3)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>{t.gtLabel}</div>
                  <div className="code-val" style={{ fontSize: '1.35rem', color: 'var(--gold-bright)' }}>
                    {step === 2 ? `${sample.groundTruth.toFixed(1)}%` : '...'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>{t.errLabel}</div>
                  <div className="code-val" style={{ fontSize: '1.35rem', color: step === 2 && Math.abs(activeRes.err) > 15 ? '#e06c60' : 'var(--gold-bright)' }}>
                    {step === 2 ? `${activeRes.err > 0 ? '+' : ''}${activeRes.err.toFixed(1)}` : '...'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FOUR METHODS SIDE BY SIDE */}
        <section className="wood-panel">
          <h2 style={{ fontSize: '1.7rem', color: 'var(--gold-bright)', marginBottom: '0.35rem' }}>{t.compareHeading}</h2>
          <p style={{ color: 'var(--parchment)', marginBottom: '1rem' }}>{t.compareSub}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {BOTTLE_SUMMARY.map((m) => {
              const res = sample.results[m.id];
              return (
                <div key={m.id} className="wood-panel-alt">
                  <div style={{ fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '0.4rem' }}>{m.name[lang]}</div>
                  <img
                    src={`${base}bottle/${m.id}/${sample.id}.png`}
                    alt={`${sample.label[lang]} processed with ${m.name[lang]}`}
                    loading="lazy"
                    style={{ width: '100%', height: 210, objectFit: 'contain', background: 'var(--obsidian)', display: 'block' }}
                  />
                  <div className="code-val" style={{ fontSize: '0.82rem', marginTop: '0.5rem', color: 'var(--gold)' }}>
                    est {res.est.toFixed(1)}% | err {res.err > 0 ? '+' : ''}{res.err.toFixed(1)} | IoU {res.iou.toFixed(2)}
                  </div>
                  <p style={{ fontSize: '0.85rem', margin: '0.4rem 0 0', color: 'var(--parchment)' }}>{m.explain[lang]}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. FACTORY QUESTION WITH PRESET TOLERANCES */}
        <section className="wood-panel">
          <h2 style={{ fontSize: '1.7rem', color: 'var(--gold-bright)', marginBottom: '0.4rem' }}>{t.factoryHeading}</h2>
          <p style={{ color: 'var(--parchment)' }}>{t.factoryBody}</p>

          <div className="wood-panel-alt" style={{ maxWidth: 760, marginBottom: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
              {TOLERANCE_PRESETS.map((p) => (
                <button key={p.value} type="button" className={`deco-btn ${tolerance === p.value ? 'active' : ''}`} onClick={() => setTolerance(p.value)}>
                  {p.label[lang]}
                </button>
              ))}
            </div>

            <label htmlFor="tol-slider" style={{ display: 'block', fontWeight: 700, marginBottom: '0.4rem' }}>
              {t.toleranceLabel} <span className="code-val" style={{ color: 'var(--gold-bright)' }}>+/- {tolerance} pp</span>
            </label>
            <input id="tol-slider" type="range" min="2" max="35" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} style={{ width: '100%' }} />
            <div style={{ marginTop: '0.65rem', fontSize: '1.1rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
              {t.rejectedStat(rejectedCount, ENSEMBLE_ABS_ERRORS.length)} ({Math.round((rejectedCount / ENSEMBLE_ABS_ERRORS.length) * 100)}%)
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: '0.85rem' }} aria-hidden="true">
              {ENSEMBLE_ABS_ERRORS.map((err, i) => (
                <span
                  key={i}
                  title={`Bottle #${i + 1}: error ${err} pp`}
                  style={{ width: 12, height: 22, display: 'inline-block', backgroundColor: err > tolerance ? 'var(--crimson)' : 'var(--gold)' }}
                />
              ))}
            </div>
          </div>

          <p style={{ color: 'var(--parchment)', margin: 0 }}>{t.fixNote}</p>
        </section>

        {/* 4. BENCHMARKS & SVG CHART */}
        <section className="wood-panel">
          <h2 style={{ fontSize: '1.7rem', color: 'var(--gold-bright)', marginBottom: '0.4rem' }}>{t.resultsHeading}</h2>
          <p style={{ color: 'var(--parchment)' }}>{t.resultsCaveat}</p>

          <div className="wood-panel-alt" style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--gold)', marginBottom: '0.65rem' }}>{t.chartTitle}</div>
            <svg viewBox="0 0 680 190" style={{ width: '100%', maxWidth: 680, height: 'auto', display: 'block' }} role="img" aria-label={t.chartTitle}>
              {BOTTLE_SUMMARY.map((m, idx) => {
                const y = 16 + idx * 42;
                const foundW = (m.found / 65) * 260;
                const errW = (m.mae / 25) * 180;
                return (
                  <g key={m.id}>
                    <text x="0" y={y + 16} fill="#F4EBDC" fontSize="14" fontFamily="Alegreya Sans, serif" fontWeight="700">
                      {m.name[lang]}
                    </text>
                    <rect x="145" y={y} width={foundW} height="22" fill="#D4A853" />
                    <text x={152 + foundW} y={y + 16} fill="#F0CF85" fontSize="13" fontFamily="Courier Prime, monospace">
                      {m.found}/65
                    </text>
                    <rect x="465" y={y} width={errW} height="22" fill="#B5382B" />
                    <text x={472 + errW} y={y + 16} fill="#F4EBDC" fontSize="13" fontFamily="Courier Prime, monospace">
                      {m.mae.toFixed(1)} pp
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Found / 65</th>
                  <th>Precision</th>
                  <th>Recall</th>
                  <th>Mean IoU</th>
                  <th>Mean error (pp)</th>
                  <th>Time / photo</th>
                </tr>
              </thead>
              <tbody>
                {BOTTLE_SUMMARY.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name[lang]}</td>
                    <td className="code-val">{m.found}</td>
                    <td className="code-val">{m.precision.toFixed(3)}</td>
                    <td className="code-val">{m.recall.toFixed(3)}</td>
                    <td className="code-val">{m.iou.toFixed(3)}</td>
                    <td className="code-val">{m.mae.toFixed(2)}</td>
                    <td className="code-val">{m.time.toFixed(2)} s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
