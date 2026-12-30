import React, { useState } from 'react';
import { BOTTLE_SAMPLES, BOTTLE_SUMMARY, ENSEMBLE_ABS_ERRORS } from '../data/bottleData.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const COPY = {
  en: {
    back: 'Back to the pool',
    repo: 'Open the source',
    title: 'Bottle levels',
    lead: 'Master thesis, Juraj Dobrila University of Pula, 2026. I took 36 photos of 65 bottles with a phone in ordinary rooms and tested four classical OpenCV methods with no machine learning.',
    precomputed:
      'All processed photos and numbers below were calculated beforehand by running the Python code in the repository on the real test set.',
    windowHeading: 'The measuring window',
    pickBottle: 'Pick a bottle from the set:',
    pickMethod: 'Method:',
    stepLabels: ['1. Original photo', '2. Pre-computed output', '3. Hand-marked level'],
    gtLabel: 'Hand-marked level',
    estLabel: 'Estimated level',
    errLabel: 'Error (points)',
    iouLabel: 'Box IoU',
    compareHeading: 'Same bottle, four methods',
    compareSub: 'Every method sees the exact same photograph. Pick one of the failure cases above to see how reflections, labels and clear liquid break the meniscus line.',
    factoryHeading: 'Would it pass on a real bottling line?',
    factoryBody:
      'No. Across the 44 bottles covered by the median of the four methods, the mean error is 14.2 percentage points. Slide the allowed error tolerance below to see how many good bottles would be thrown out purely by measurement error.',
    toleranceLabel: 'Allowed error tolerance:',
    rejectedStat: (rej, total) => `${rej} of ${total} bottles would be falsely rejected`,
    fixNote:
      'What would fix it for a real line: a fixed camera at one distance, even backlighting behind the glass, and one known bottle shape instead of mixed phone photos.',
    resultsHeading: 'Results on 36 photos (65 bottles)',
    resultsCaveat:
      'A bottle counts as found from an IoU of 0.4. Fill error is calculated only on bottles the method found, so Chan-Vese has the smallest error (14.53 points) while also missing the most bottles (39 of 65).',
    formulaNote: 'Fill formula used across all four methods:',
    chartTitle: 'Bottles found (of 65) vs mean fill error (percentage points)',
  },
  hr: {
    back: 'Natrag na bazen',
    repo: 'Otvori izvorni kod',
    title: 'Razina u bocama',
    lead: 'Diplomski rad, Sveučilište Jurja Dobrile u Puli, 2026. Fotografirao sam 36 slika sa 65 boca mobitelom u običnim prostorijama i testirao četiri klasične OpenCV metode bez strojnog učenja.',
    precomputed:
      'Sve obrađene slike i brojevi ispod izračunati su unaprijed pokretanjem Python koda iz repozitorija na stvarnom skupu fotografija.',
    windowHeading: 'Mjerni prozor',
    pickBottle: 'Odaberi bocu iz skupa:',
    pickMethod: 'Metoda:',
    stepLabels: ['1. Izvorna fotografija', '2. Obrađeni rezultat', '3. Ručno označena razina'],
    gtLabel: 'Stvarna razina',
    estLabel: 'Procijenjena razina',
    errLabel: 'Pogreška (bodovi)',
    iouLabel: 'IoU okvira',
    compareHeading: 'Ista boca, četiri metode',
    compareSub: 'Svaka metoda dobiva istu fotografiju. Odaberi jedan od neuspjelih primjera iznad da vidiš kako odsjaji, etikete i prozirna tekućina kvare crtu razine.',
    factoryHeading: 'Bi li ovo prošlo na pravoj punionici?',
    factoryBody:
      'Ne. Na 44 boce koje pokriva medijan četiriju metoda prosječna pogreška iznosi 14,2 postotna boda. Pomiči dopuštenu toleranciju ispod da vidiš koliko bi ispravnih boca bilo odbačeno samo zbog pogreške mjerenja.',
    toleranceLabel: 'Dopuštena tolerancija pogreške:',
    rejectedStat: (rej, total) => `${rej} od ${total} boca bilo bi lažno odbačeno`,
    fixNote:
      'Što bi pomoglo na stvarnoj traci: fiksna kamera na jednoj udaljenosti, ujednačeno pozadinsko osvjetljenje iza stakla i jedan poznati oblik boce umjesto različitih fotografija mobitelom.',
    resultsHeading: 'Rezultati na 36 fotografija (65 boca)',
    resultsCaveat:
      'Boca se računa kao pronađena od IoU 0,4. Pogreška razine računa se samo na pronađenim bocama, pa Chan-Vese ima najmanju pogrešku (14,53 boda), ali ujedno promašuje najviše boca (39 od 65).',
    formulaNote: 'Formula za razinu punjenja u sve četiri metode:',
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
    <div style={{ backgroundColor: 'var(--tile)', color: 'var(--ink)' }}>
      {/* Bar header */}
      <div style={{ backgroundColor: 'var(--ink)', color: 'var(--tile)', padding: '1.5rem 1.25rem' }} className="on-dark">
        <div style={{ maxWidth: 1220, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <button
              type="button"
              className="pool-action-btn"
              onClick={() => onNavigate('#/')}
            >
              {t.back}
            </button>
            <a
              href="https://github.com/maabra/bottle-fill-level-detection"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--mint)', fontWeight: 700, alignSelf: 'center' }}
            >
              {t.repo}
            </a>
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--tile)' }}>
            {t.title}
          </h1>
          <p style={{ color: 'var(--tile)', marginTop: '0.6rem', marginBottom: 0 }}>{t.lead}</p>
        </div>
      </div>

      <div className="tile-band" aria-hidden="true" />

      {/* 1. THE MEASURING WINDOW (first screen: the real bottle being measured) */}
      <section style={{ maxWidth: 1220, margin: '0 auto', padding: '2rem 1.25rem' }}>
        <h2 style={{ fontSize: '1.85rem', color: 'var(--pool)', marginBottom: '0.4rem' }}>
          {t.windowHeading}
        </h2>
        <p style={{ marginBottom: '1.25rem' }}>{t.precomputed}</p>

        {/* Belt selector of 5 real bottles */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>{t.pickBottle}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {BOTTLE_SAMPLES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSampleIdx(idx)}
                style={{
                  background: sampleIdx === idx ? 'var(--butter)' : 'var(--ink)',
                  color: sampleIdx === idx ? 'var(--ink)' : 'var(--tile)',
                  border: '2px solid var(--ink)',
                  padding: '0.4rem 0.75rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                }}
              >
                {s.label[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Method & step controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1.25rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ fontWeight: 700 }}>{t.pickMethod}</span>
            {BOTTLE_SUMMARY.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethodId(m.id)}
                style={{
                  background: methodId === m.id ? 'var(--pool)' : 'var(--tile)',
                  color: methodId === m.id ? 'var(--tile)' : 'var(--ink)',
                  border: '2px solid var(--ink)',
                  padding: '0.3rem 0.65rem',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                }}
              >
                {m.name[lang]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {t.stepLabels.map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(idx)}
                style={{
                  background: step === idx ? 'var(--butter)' : 'var(--tile)',
                  color: 'var(--ink)',
                  border: '2px solid var(--ink)',
                  padding: '0.3rem 0.65rem',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Measuring window display */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.5rem',
            border: '3px solid var(--ink)',
            backgroundColor: 'var(--ink)',
            color: 'var(--tile)',
            padding: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#071413', padding: '0.5rem' }}>
            <img
              src={step === 0 ? origSrc : procSrc}
              alt={`${sample.label[lang]} (${step === 0 ? 'original' : methodId})`}
              style={{ maxHeight: 420, maxWidth: '100%', width: 'auto', display: 'block' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--mint)', marginBottom: '0.35rem' }}>
                {sample.label[lang]}
              </h3>
              <p style={{ color: 'var(--tile)', marginBottom: '0.75rem' }}>{sample.condition[lang]}</p>
              <p style={{ color: 'var(--tile)' }}>{sample.note[lang]}</p>
            </div>

            <div style={{ borderTop: '2px solid var(--mint)', paddingTop: '0.9rem', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--mint)' }}>{t.estLabel}</div>
                <div className="code-val" style={{ fontSize: '1.35rem' }}>
                  {step === 0 ? '...' : `${activeRes.est.toFixed(1)}%`}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--mint)' }}>{t.iouLabel}</div>
                <div className="code-val" style={{ fontSize: '1.35rem' }}>
                  {step === 0 ? '...' : activeRes.iou.toFixed(3)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--butter)' }}>{t.gtLabel}</div>
                <div className="code-val" style={{ fontSize: '1.35rem', color: 'var(--butter)' }}>
                  {step === 2 ? `${sample.groundTruth.toFixed(1)}%` : '...'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--butter)' }}>{t.errLabel}</div>
                <div
                  className="code-val"
                  style={{
                    fontSize: '1.35rem',
                    color: step === 2 && Math.abs(activeRes.err) > 15 ? '#ff8b80' : 'var(--tile)',
                  }}
                >
                  {step === 2 ? `${activeRes.err > 0 ? '+' : ''}${activeRes.err.toFixed(1)}` : '...'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SAME BOTTLE, FOUR METHODS */}
      <section style={{ maxWidth: 1220, margin: '0 auto', padding: '1rem 1.25rem 2.5rem' }}>
        <h2 style={{ fontSize: '1.85rem', color: 'var(--pool)', marginBottom: '0.4rem' }}>
          {t.compareHeading}
        </h2>
        <p style={{ marginBottom: '1.25rem' }}>{t.compareSub}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {BOTTLE_SUMMARY.map((m) => {
            const res = sample.results[m.id];
            return (
              <div key={m.id} style={{ border: '2px solid var(--ink)', backgroundColor: '#fff', padding: '0.75rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.4rem', color: 'var(--ink)' }}>{m.name[lang]}</div>
                <img
                  src={`${base}bottle/${m.id}/${sample.id}.png`}
                  alt={`${sample.label[lang]} processed with ${m.name[lang]}`}
                  loading="lazy"
                  style={{ width: '100%', height: 220, objectFit: 'contain', background: 'var(--ink)', display: 'block' }}
                />
                <div className="code-val" style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--ink)' }}>
                  est {res.est.toFixed(1)}% | err {res.err > 0 ? '+' : ''}
                  {res.err.toFixed(1)} | IoU {res.iou.toFixed(2)}
                </div>
                <p style={{ fontSize: '0.86rem', margin: '0.45rem 0 0', color: 'var(--ink)' }}>
                  {m.explain[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="handrail" aria-hidden="true">
        <span className="handrail-bar" />
        <span className="handrail-bar" />
        <span className="handrail-bar" />
      </div>

      {/* 3. THE FACTORY QUESTION */}
      <section style={{ backgroundColor: 'var(--pool)', color: 'var(--tile)', padding: '2.5rem 1.25rem' }} className="on-dark">
        <div style={{ maxWidth: 1220, margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.85rem', color: 'var(--tile)', marginBottom: '0.5rem' }}>
            {t.factoryHeading}
          </h2>
          <p style={{ color: 'var(--tile)' }}>{t.factoryBody}</p>

          <div style={{ border: '2px solid var(--mint)', backgroundColor: 'var(--ink)', padding: '1.25rem', maxWidth: 740, marginBottom: '1.25rem' }}>
            <label htmlFor="tol-slider" style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>
              {t.toleranceLabel} <span className="code-val" style={{ color: 'var(--butter)' }}>+/- {tolerance} pp</span>
            </label>
            <input
              id="tol-slider"
              type="range"
              min="2"
              max="35"
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              style={{ width: '100%' }}
            />
            <div style={{ marginTop: '0.75rem', fontSize: '1.15rem', fontWeight: 700, color: 'var(--butter)' }}>
              {t.rejectedStat(rejectedCount, ENSEMBLE_ABS_ERRORS.length)} (
              {Math.round((rejectedCount / ENSEMBLE_ABS_ERRORS.length) * 100)}%)
            </div>

            {/* 44 real bottles visualised as flat Deco bars */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: '0.85rem' }} aria-hidden="true">
              {ENSEMBLE_ABS_ERRORS.map((err, i) => (
                <span
                  key={i}
                  title={`Bottle #${i + 1}: error ${err} pp`}
                  style={{
                    width: 12,
                    height: 22,
                    display: 'inline-block',
                    backgroundColor: err > tolerance ? 'var(--lacquer)' : 'var(--mint)',
                  }}
                />
              ))}
            </div>
          </div>

          <p style={{ color: 'var(--tile)', margin: 0 }}>{t.fixNote}</p>
        </div>
      </section>

      {/* 4. REAL BENCHMARK TABLE & SVG CHART */}
      <section style={{ maxWidth: 1220, margin: '0 auto', padding: '2.5rem 1.25rem 3.5rem' }}>
        <h2 style={{ fontSize: '1.85rem', color: 'var(--pool)', marginBottom: '0.5rem' }}>
          {t.resultsHeading}
        </h2>
        <p>{t.resultsCaveat}</p>

        <p style={{ marginBottom: '0.4rem', fontWeight: 700 }}>{t.formulaNote}</p>
        <pre
          className="code-val"
          style={{
            background: 'var(--ink)',
            color: 'var(--tile)',
            padding: '0.85rem 1rem',
            margin: '0 0 1.5rem',
            overflowX: 'auto',
            maxWidth: 680,
          }}
        >
          fill (%) = 100 * (bottom - liquid) / height
        </pre>

        {/* Redrawn SVG comparison chart from sazetak.csv */}
        <div style={{ border: '2px solid var(--ink)', padding: '1rem', marginBottom: '1.5rem', background: '#fff' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.75rem' }}>{t.chartTitle}</div>
          <svg viewBox="0 0 680 190" style={{ width: '100%', maxWidth: 680, height: 'auto', display: 'block' }} role="img" aria-label={t.chartTitle}>
            {BOTTLE_SUMMARY.map((m, idx) => {
              const y = 16 + idx * 42;
              const foundW = (m.found / 65) * 260;
              const errW = (m.mae / 25) * 180;
              return (
                <g key={m.id}>
                  <text x="0" y={y + 16} fill="#10201F" fontSize="14" fontFamily="Alegreya Sans, serif" fontWeight="700">
                    {m.name[lang]}
                  </text>
                  <rect x="145" y={y} width={foundW} height="22" fill="#0C4A4E" />
                  <text x={152 + foundW} y={y + 16} fill="#10201F" fontSize="13" fontFamily="Courier Prime, monospace">
                    {m.found}/65
                  </text>
                  <rect x="465" y={y} width={errW} height="22" fill="#A82C20" />
                  <text x={472 + errW} y={y + 16} fill="#10201F" fontSize="13" fontFamily="Courier Prime, monospace">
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
  );
}
