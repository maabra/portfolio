import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, Factory, Pause, Play, Sliders } from 'lucide-react';

const METHODS = {
  cielab: {
    name: 'CIELAB Gradient',
    file: 'algoritmi/lab_euklidska.py',
    matched: 32,
    precision: 0.696,
    recall: 0.492,
    iou: 0.752,
    mae: 16.69,
    rmse: 22.72,
    time: 0.255,
    color: '#38bdf8',
    errorJitter: 2.2,
    how: 'Computes Euclidean color distance between neighboring pixels in perceptually uniform CIELAB space (ΔE), suppressing illumination shifts compared to raw RGB.',
    finding: 'Fastest high-precision method (0.696 precision, 0.255 s/img). Ideal for controlled factory conveyor lighting.',
  },
  rgb: {
    name: 'RGB Gradient',
    file: 'algoritmi/rgb_euklidska.py',
    matched: 29,
    precision: 0.617,
    recall: 0.446,
    iou: 0.767,
    mae: 17.02,
    rmse: 23.71,
    time: 0.249,
    color: '#f59e0b',
    errorJitter: 4.5,
    how: 'Runs the same Euclidean neighbor-gradient detector directly in BGR/RGB space as a color-space ablation baseline.',
    finding: 'Slightly faster (0.249 s/img) but noticeably lower precision and recall when shadows or reflections hit the bottle.',
  },
  kmeans: {
    name: 'K-means Clustering',
    file: 'algoritmi/kmeans_euklidska.py',
    matched: 39,
    precision: 0.684,
    recall: 0.6,
    iou: 0.767,
    mae: 15.77,
    rmse: 21.32,
    time: 2.199,
    color: '#a78bfa',
    errorJitter: 2.8,
    how: 'Groups pixels by Euclidean distance to cluster centers combining color, saturation, and spatial coordinates to localize bottles even on cluttered backgrounds.',
    finding: 'Highest recall (39/65 bottles matched, 0.600) at the cost of longest compute time (2.199 s/img).',
  },
  chanvese: {
    name: 'Chan–Vese Segmentation',
    file: 'algoritmi/chanvese_euklidska.py',
    matched: 26,
    precision: 0.684,
    recall: 0.4,
    iou: 0.738,
    mae: 14.53,
    rmse: 19.29,
    time: 1.04,
    color: '#10b981',
    errorJitter: 1.4,
    how: 'Iteratively separates foreground/background regions via squared Euclidean distance to regional mean colors with morphological smoothing.',
    finding: 'Lowest fill-level error among matched detections (14.53 pp MAE / 19.29 pp RMSE).',
  },
};

export default function BottleProject({ onNavigate }) {
  const [methodKey, setMethodKey] = useState('cielab');
  const [lighting, setLighting] = useState('factory');
  const [liquidType, setLiquidType] = useState('amber');
  const [targetMinFill, setTargetMinFill] = useState(65);
  const [running, setRunning] = useState(true);
  const [stats, setStats] = useState({ inspected: 12, passed: 9, rejected: 3, lastFill: 74, estMl: 372 });
  const canvasRef = useRef(null);

  const method = METHODS[methodKey];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId = 0;
    let lastTime = performance.now();
    const bottles = [
      { x: 90, trueFill: 76, measured: null, status: null },
      { x: 290, trueFill: 48, measured: null, status: null },
      { x: 490, trueFill: 81, measured: null, status: null },
      { x: 690, trueFill: 69, measured: null, status: null },
    ];

    const render = (now) => {
      animId = requestAnimationFrame(render);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const w = canvas.width;
      const h = canvas.height;

      // Factory backdrop based on lighting mode
      ctx.fillStyle = lighting === 'factory' ? '#0b1324' : lighting === 'backlit' ? '#172554' : '#1f1926';
      ctx.fillRect(0, 0, w, h);

      // Clutter grid if cluttered mode
      if (lighting === 'cluttered') {
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.14)';
        for (let i = 0; i < w; i += 24) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 40, h);
          ctx.stroke();
        }
      }

      // Vision inspection zone in center
      const camX = w * 0.5;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.fillRect(camX - 85, 22, 170, h - 78);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(camX - 85, 22, 170, h - 78);
      ctx.setLineDash([]);

      // Camera housing label
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(camX - 58, 8, 116, 22);
      ctx.strokeStyle = method.color;
      ctx.strokeRect(camX - 58, 8, 116, 22);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CV CAM · ' + methodKey.toUpperCase(), camX, 23);

      // Conveyor belt
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, h - 54, w, 54);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, h - 54, w, 6);
      const beltOffset = running ? (now * 0.085) % 40 : 0;
      ctx.fillStyle = '#475569';
      for (let rx = -40 + beltOffset; rx < w + 40; rx += 40) {
        ctx.fillRect(rx, h - 42, 14, 24);
      }

      // Update & draw bottles
      bottles.forEach((b) => {
        if (running) {
          b.x += 82 * dt;
          if (b.x > w + 70) {
            b.x = -70;
            b.trueFill = Math.round(28 + Math.random() * 58);
            b.measured = null;
            b.status = null;
          }
        }

        const bw = 54;
        const bh = 128;
        const bx = b.x - bw / 2;
        const by = h - 54 - bh;

        // Inspect when passing through CV camera zone
        const inZone = Math.abs(b.x - camX) < 76;
        if (inZone && b.measured === null) {
          const noiseMult = lighting === 'cluttered' ? 1.8 : lighting === 'backlit' ? 1.2 : 0.8;
          const jitter = (Math.random() - 0.5) * method.errorJitter * 2 * noiseMult;
          const est = Math.max(5, Math.min(98, Math.round(b.trueFill + jitter)));
          b.measured = est;
          b.status = est >= targetMinFill ? 'PASS' : 'REJECT';
          setStats((prev) => ({
            inspected: prev.inspected + 1,
            passed: prev.passed + (b.status === 'PASS' ? 1 : 0),
            rejected: prev.rejected + (b.status === 'REJECT' ? 1 : 0),
            lastFill: est,
            estMl: Math.round(est * 5.0),
          }));
        }

        // Bottle silhouette
        ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by + 24, bw, bh - 24, 8);
        ctx.fill();
        ctx.stroke();

        // Bottle neck & cap
        ctx.fillRect(b.x - 11, by + 6, 22, 18);
        ctx.strokeRect(b.x - 11, by + 6, 22, 18);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(b.x - 13, by, 26, 8);

        // Liquid fill
        const fillH = ((bh - 28) * b.trueFill) / 100;
        const liquidY = by + bh - fillH;
        ctx.fillStyle =
          liquidType === 'amber'
            ? 'rgba(245, 158, 11, 0.82)'
            : liquidType === 'clear'
            ? 'rgba(186, 230, 253, 0.42)'
            : 'rgba(16, 185, 129, 0.78)';
        ctx.fillRect(bx + 3, liquidY, bw - 6, fillH - 2);

        // CV overlay when inside or after camera
        if (inZone || b.measured !== null) {
          // Bounding box
          ctx.strokeStyle = method.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(bx - 5, by - 4, bw + 10, bh + 6);

          // Vertical search segments (actual algorithm behavior!)
          if (inZone) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 1;
            for (let s = 1; s <= 4; s++) {
              const sx = bx + (bw * s) / 5;
              ctx.beginPath();
              ctx.moveTo(sx, by + 24);
              ctx.lineTo(sx, by + bh);
              ctx.stroke();
            }
          }

          // Detected horizontal meniscus line
          const detY = by + bh - ((bh - 28) * (b.measured ?? b.trueFill)) / 100;
          ctx.strokeStyle = b.status === 'REJECT' ? '#ef4444' : '#22c55e';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(bx - 8, detY);
          ctx.lineTo(bx + bw + 8, detY);
          ctx.stroke();

          // Tag badge
          ctx.fillStyle = b.status === 'REJECT' ? '#991b1b' : '#065f46';
          ctx.fillRect(bx - 6, by - 26, bw + 12, 18);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${b.measured ?? b.trueFill}% ${b.status ?? ''}`, b.x, by - 13);
        }
      });
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [methodKey, lighting, liquidType, targetMinFill, running, method]);

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Project 01 · Master’s Thesis (2026)</span>
        <a
          className="btn btn-sm"
          href="https://github.com/maabra/bottle-fill-level-detection"
          target="_blank"
          rel="noreferrer"
          style={{ marginLeft: 'auto' }}
        >
          GitHub Repo <ExternalLink size={14} />
        </a>
      </div>

      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Factory size={14} /> Classical Computer Vision · OpenCV & NumPy
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>Bottle Fill-Level Detection</h1>
          <p style={{ maxWidth: 740, marginTop: '0.5rem' }}>
            Industrial visual inspection without deep-learning training overhead: detects bottles,
            divides each silhouette into vertical search segments, combines them into a horizontal
            air-liquid meniscus line, and computes fill percentage & rotational volume approximation.
          </p>
        </div>
      </div>

      {/* INTERACTIVE FACTORY CONVEYOR SIMULATOR */}
      <div className="card" style={{ marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Interactive Factory Inspection Line</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem' }}>
              Switch algorithms & lighting to watch bounding-box localization, vertical segment
              meniscus detection, and automated Pass/Reject gating.
            </p>
          </div>
          <button className="btn btn-sm" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={14} /> : <Play size={14} />}
            {running ? 'Pause Belt' : 'Resume Belt'}
          </button>
        </div>

        {/* Method selector pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          {Object.entries(METHODS).map(([key, m]) => (
            <button
              key={key}
              className={`btn btn-sm ${methodKey === key ? 'btn-primary' : ''}`}
              onClick={() => setMethodKey(key)}
            >
              {m.name}
            </button>
          ))}
        </div>

        <div style={{ width: '100%', overflow: 'hidden', borderRadius: 12, border: '1px solid var(--border)' }}>
          <canvas
            ref={canvasRef}
            width={780}
            height={250}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Controls & Live Telemetry */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginTop: '1rem',
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>
              <Sliders size={12} style={{ verticalAlign: 'middle' }} /> Lighting Condition
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {['factory', 'backlit', 'cluttered'].map((l) => (
                <button
                  key={l}
                  className={`btn btn-sm ${lighting === l ? 'btn-primary' : ''}`}
                  onClick={() => setLighting(l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>
              Liquid Appearance
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {['amber', 'clear', 'emerald'].map((liq) => (
                <button
                  key={liq}
                  className={`btn btn-sm ${liquidType === liq ? 'btn-primary' : ''}`}
                  onClick={() => setLiquidType(liq)}
                >
                  {liq}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>
              QA Min Fill Threshold: {targetMinFill}%
            </div>
            <input
              type="range"
              min="30"
              max="85"
              value={targetMinFill}
              onChange={(e) => setTargetMinFill(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div
            style={{
              background: 'rgba(7, 11, 20, 0.7)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '0.65rem 0.85rem',
            }}
          >
            <div className="mono" style={{ fontSize: '0.72rem', color: '#38bdf8' }}>
              LIVE TELEMETRY ({method.time}s/img)
            </div>
            <div style={{ fontSize: '0.86rem', marginTop: '0.2rem' }}>
              Last: <strong>{stats.lastFill}%</strong> (~{stats.estMl} mL) · Pass:{' '}
              <span style={{ color: '#10b981' }}>{stats.passed}</span> / Reject:{' '}
              <span style={{ color: '#ef4444' }}>{stats.rejected}</span>
            </div>
          </div>
        </div>
      </div>

      {/* HOW THE SELECTED ALGORITHM WORKS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.75rem',
        }}
      >
        <div className="card">
          <div className="eyebrow">Selected Method · {method.file}</div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{method.name}</h3>
          <p style={{ margin: '0 0 0.75rem' }}>{method.how}</p>
          <div
            style={{
              padding: '0.75rem',
              borderRadius: 10,
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              fontSize: '0.88rem',
            }}
          >
            <strong>Key Finding:</strong> {method.finding}
          </div>
        </div>

        <div className="card">
          <div className="eyebrow">Fill & Volume Math</div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>From Pixels to Percentage</h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            After localizing each bottle, vertical strips vote on the strongest air-to-liquid
            boundary and combine into a horizontal meniscus estimate:
          </p>
          <pre
            style={{
              background: '#050811',
              padding: '0.8rem',
              borderRadius: 10,
              border: '1px solid var(--border)',
              overflowX: 'auto',
              fontSize: '0.8rem',
              color: '#7dd3fc',
              margin: 0,
            }}
          >
{`fill (%) = 100 × (box_bottom − liquid_y) / box_height
volume   ≈ Σ π · (silhouette_width(y) / 2)² · Δy`}
          </pre>
        </div>
      </div>

      {/* REAL BENCHMARK RESULTS TABLE */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: '1rem' }}>
          <div>
            <div className="eyebrow">Thesis Evaluation · 36 Photos / 65 Annotated Bottles</div>
            <h2 style={{ fontSize: '1.3rem' }}>Real Benchmark Results (IoU ≥ 0.4)</h2>
          </div>
          <span className="pill success">Zero ML Training Required</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Matched / 65</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>Mean IoU</th>
                <th>MAE (pp)</th>
                <th>RMSE (pp)</th>
                <th>Time / Image</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(METHODS).map(([k, m]) => (
                <tr
                  key={k}
                  onClick={() => setMethodKey(k)}
                  style={{
                    cursor: 'pointer',
                    background: methodKey === k ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                  }}
                >
                  <td>
                    <strong style={{ color: m.color }}>{m.name}</strong>
                  </td>
                  <td className="mono">{m.matched === 39 ? <strong>39</strong> : m.matched}</td>
                  <td className="mono">{m.precision === 0.696 ? <strong>0.696</strong> : m.precision.toFixed(3)}</td>
                  <td className="mono">{m.recall === 0.6 ? <strong>0.600</strong> : m.recall.toFixed(3)}</td>
                  <td className="mono">{m.iou.toFixed(3)}</td>
                  <td className="mono">{m.mae === 14.53 ? <strong>14.53</strong> : m.mae.toFixed(2)}</td>
                  <td className="mono">{m.rmse === 19.29 ? <strong>19.29</strong> : m.rmse.toFixed(2)}</td>
                  <td className="mono">{m.time === 0.249 ? <strong>0.249s</strong> : `${m.time.toFixed(3)}s`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
