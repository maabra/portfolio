import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const DEFAULT_HANDLING = `name = Picnic Panorama
mass = 1400
engineForce = 9500
topSpeed = 50
driveLayout = RWD
brakeForce = 13000
brakeBias = 0.58
handbrakeGripMult = 0.34
maxSteerAngle = 31
steerResponse = 4.2
springRate = 34300
damperRate = 4500
suspensionTravel = 0.40
bumpStopRate = 994000
restLength = 0.50
frontGrip = 1.74
rearGrip = 1.62`;

function parseHandling(text) {
  const out = {};
  text.split('\n').forEach((line) => {
    const idx = line.indexOf('=');
    if (idx === -1) return;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim();
    const num = Number(v);
    out[k] = Number.isNaN(num) ? v : num;
  });
  return out;
}

/**
 * Pure port of RivalTacticSelector.Select from ArchRivalSystem.cs
 */
function selectRivalTactic({ distance, shortcutsUsed, overtakeSide, recovering, branchNearby, powerUpReady, aggression }) {
  if (recovering) {
    return {
      tactic: 'HoldRacingLine',
      reason: 'Recovery guard active: rival never attacks while either car is recovering.',
    };
  }
  const scores = {
    HoldRacingLine: 25,
    PressureFromBehind: distance <= 16 ? 55 + (16 - distance) * 1.8 + aggression * 10 : 10,
    DefendKnownShortcut: shortcutsUsed >= 2 ? 48 + shortcutsUsed * 12 : 8,
    ContestBranchGate: branchNearby ? 64 + aggression * 12 : 5,
    UseLegalPowerUp: powerUpReady && distance <= 22 ? 60 + aggression * 8 : 0,
  };
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  const reasons = {
    HoldRacingLine: `Gap ${distance}m with no opening: holding clean racing line.`,
    PressureFromBehind: `Within ${distance}m: applying fair draft pressure (watching ${overtakeSide} overtake habit).`,
    DefendKnownShortcut: `Player used shortcuts ${shortcutsUsed} times: defending known shortcut entry.`,
    ContestBranchGate: 'Approaching branch junction: contesting branch gate cleanly.',
    UseLegalPowerUp: `Within ${distance}m with pickup ready: deploying legal power-up.`,
  };
  return { tactic: best, reason: reasons[best] };
}

const BUILDINGS = [
  { x: 140, y: 75, w: 95, h: 70 },
  { x: 315, y: 120, w: 105, h: 75 },
];

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

function hasLineOfSight(ax, ay, bx, by) {
  for (const r of BUILDINGS) {
    const edges = [
      [r.x, r.y, r.x + r.w, r.y],
      [r.x + r.w, r.y, r.x + r.w, r.y + r.h],
      [r.x + r.w, r.y + r.h, r.x, r.y + r.h],
      [r.x, r.y + r.h, r.x, r.y],
    ];
    for (const [cx, cy, dx, dy] of edges) {
      if (segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy)) return false;
    }
  }
  return true;
}

const COPY = {
  en: {
    back: 'Back to the pool',
    title: 'Honkatsu Revolo',
    lead: 'A driving game I am making in Unity and C# (private repository). The window below is a copy of the editor, and the four systems in the Hierarchy calculate from the real formulas in the project.',
    clipsLabel: 'Gameplay clip:',
    dropCar: 'Drop car from 0.6 m',
    damperBug: 'Put minus sign bug back on damper',
    applyF5: 'Apply handling.txt (F5)',
    swapGrip: 'Swap frontGrip and rearGrip',
    dragHint: 'Drag the yellow player car behind a grey building to break police sight lines (5 s LosingSight, 8 s Cooldown).',
  },
  hr: {
    back: 'Natrag na bazen',
    title: 'Honkatsu Revolo',
    lead: 'Igra vožnje koju radim u Unityju i C#-u (privatni repozitorij). Prozor ispod je kopija editora, a četiri sustava u hijerarhiji računaju po stvarnim formulama iz projekta.',
    clipsLabel: 'Snimka igre:',
    dropCar: 'Pusti auto s 0,6 m',
    damperBug: 'Vrati grešku s minusom na amortizer',
    applyF5: 'Primijeni handling.txt (F5)',
    swapGrip: 'Zamijeni frontGrip i rearGrip',
    dragHint: 'Povuci žuti auto iza sive zgrade da prekineš policijsku liniju pogleda (5 s LosingSight, 8 s Cooldown).',
  },
};

export default function CarThingProject({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  const base = import.meta.env.BASE_URL;

  const [selected, setSelected] = useState('suspension');
  const [viewMode, setViewMode] = useState('scene'); // 'scene' | 'game'
  const [mobilePane, setMobilePane] = useState('scene'); // 'hierarchy' | 'scene' | 'inspector'
  const [clip, setClip] = useState('chase');
  const [playing, setPlaying] = useState(true);

  // 1. Suspension state (SuspensionModel.cs)
  const [springRate, setSpringRate] = useState(34300);
  const [damperRate, setDamperRate] = useState(4500);
  const [damperBug, setDamperBug] = useState(false);
  const suspRef = useRef({ y: 0.45, vy: 0, force: 0 });

  // 2. Handling text state
  const [handlingText, setHandlingText] = useState(DEFAULT_HANDLING);
  const [appliedHandling, setAppliedHandling] = useState(() => parseHandling(DEFAULT_HANDLING));

  // 3. Pursuit state (PursuitDirector.cs)
  const [playerPos, setPlayerPos] = useState({ x: 90, y: 170 });
  const [heat, setHeat] = useState(2);
  const [chaseSeconds, setChaseSeconds] = useState(45);
  const [lostSeconds, setLostSeconds] = useState(0);
  const [draggingCar, setDraggingCar] = useState(false);

  // 4. ArchRival state (ArchRivalSystem.cs)
  const [rivalCfg, setRivalCfg] = useState({
    distance: 14,
    shortcutsUsed: 1,
    overtakeSide: 'left',
    recovering: false,
    branchNearby: false,
    powerUpReady: false,
    aggression: 0.5,
  });

  const [logs, setLogs] = useState([
    '[Info] Honkatsu Revolo · Picnic Panorama loaded from handling.txt',
    '[Info] Select any system in Hierarchy or press Play for Game view.',
  ]);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);

  const pushLog = (line) => setLogs((prev) => [line, ...prev].slice(0, 7));

  const rivalResult = selectRivalTactic(rivalCfg);

  useEffect(() => {
    if (selected === 'rivals') {
      pushLog(`[ArchRival] ${rivalResult.tactic} -> ${rivalResult.reason}`);
    }
  }, [selected, rivalResult.tactic, rivalResult.reason]);

  // Pursuit state timer (5s LosingSight, 8s Cooldown)
  const copPos = { x: 470, y: 70 };
  const canSee = hasLineOfSight(copPos.x, copPos.y, playerPos.x, playerPos.y);

  useEffect(() => {
    if (selected !== 'pursuit' || !playing) return;
    const id = setInterval(() => {
      setLostSeconds((s) => (canSee ? 0 : Math.min(14, s + 0.5)));
    }, 500);
    return () => clearInterval(id);
  }, [selected, playing, canSee]);

  const pursuitState = canSee
    ? 'Pursuing'
    : lostSeconds < 5
    ? `LosingSight (${(5 - lostSeconds).toFixed(1)}s)`
    : lostSeconds < 13
    ? `Cooldown (${(13 - lostSeconds).toFixed(1)}s)`
    : 'Escaped';

  const xpReward = Math.round(
    120 * Math.pow(heat, 1.5) * (1 + Math.min(1.5, Math.max(0, chaseSeconds) * 0.015))
  );
  const cashReward = Math.max(150, Math.floor(xpReward / 2));

  // Scene Canvas loop for Suspension & Handling
  useEffect(() => {
    if (viewMode !== 'scene' || (selected !== 'suspension' && selected !== 'handling')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;
    let last = performance.now();

    const draw = (now) => {
      animId = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#232629';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (selected === 'suspension') {
        const st = suspRef.current;
        const rest = 0.5;
        const travel = 0.4;
        const mass = 350; // per corner (1400 / 4)
        if (playing) {
          const compression = Math.max(0, rest - st.y);
          const compVel = -st.vy;
          const spring = springRate * compression;
          const damper = (damperBug ? -1 : 1) * damperRate * compVel;
          const bumpStart = travel * 0.75;
          const over = compression - bumpStart;
          let bump = over > 0 ? 994000 * over * over : 0;
          if (compVel < 0) bump *= 0.3;
          const force = Math.max(0, spring + damper + bump);
          const acc = force / mass - 9.81;
          st.vy += acc * dt;
          st.y += st.vy * dt;
          if (st.y < 0.08) {
            st.y = 0.08;
            st.vy = Math.abs(st.vy) * 0.3;
          }
          if (st.y > 1.8) {
            st.y = 1.8;
            st.vy = -0.2;
          }
          st.force = force;
        }

        const groundY = h - 44;
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, groundY);
        ctx.lineTo(w - 30, groundY);
        ctx.stroke();

        const carY = groundY - st.y * 130;
        // 4 raycast springs
        [-70, -25, 25, 70].forEach((ox) => {
          ctx.strokeStyle = damperBug ? '#ef4444' : '#86cfae';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(w / 2 + ox, carY);
          ctx.lineTo(w / 2 + ox, groundY);
          ctx.stroke();
        });

        // Champagne car body
        ctx.fillStyle = '#e2d7be';
        ctx.fillRect(w / 2 - 90, carY - 34, 180, 34);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(w / 2 - 48, carY - 60, 96, 26);

        ctx.fillStyle = '#e5e7eb';
        ctx.font = '12px Courier Prime, monospace';
        ctx.fillText(
          `height: ${st.y.toFixed(2)} m | corner force: ${Math.round(st.force)} N | damper sign: ${damperBug ? '-1 (LAUNCH BUG)' : '+1 (stable)'}`,
          14,
          24
        );
      } else if (selected === 'handling') {
        // Top-down bend showing understeer vs oversteer based on frontGrip vs rearGrip
        const fg = Number(appliedHandling.frontGrip) || 1.74;
        const rg = Number(appliedHandling.rearGrip) || 1.62;
        const balance = fg - rg; // positive = oversteer, negative = understeer
        const tSec = (now * 0.0007) % 1;

        // Road arc
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 64;
        ctx.beginPath();
        ctx.arc(w * 0.5, h + 50, 210, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Tyre marks
        ctx.strokeStyle = balance > 0.05 ? '#f2c53d' : '#86cfae';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const p = i / 36;
          const ang = Math.PI * (1.18 + p * 0.64);
          const driftR = 210 + (balance < 0 ? Math.abs(balance) * 48 * p : -balance * 24 * Math.sin(p * Math.PI));
          const px = w * 0.5 + Math.cos(ang) * driftR;
          const py = h + 50 + Math.sin(ang) * driftR;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const ang = Math.PI * (1.18 + tSec * 0.64);
        const driftR = 210 + (balance < 0 ? Math.abs(balance) * 48 * tSec : -balance * 24 * Math.sin(tSec * Math.PI));
        const cx = w * 0.5 + Math.cos(ang) * driftR;
        const cy = h + 50 + Math.sin(ang) * driftR;
        const slipAngle = balance * 0.55;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang + Math.PI / 2 + slipAngle);
        ctx.fillStyle = '#e2d7be';
        ctx.fillRect(-12, -22, 24, 44);
        ctx.restore();

        const label =
          balance > 0.04
            ? `Oversteer (frontGrip ${fg} > rearGrip ${rg}): tail steps out`
            : balance < -0.04
            ? `Understeer (frontGrip ${fg} < rearGrip ${rg}): pushes wide`
            : `Neutral balance (frontGrip ${fg}, rearGrip ${rg})`;
        ctx.fillStyle = '#f2c53d';
        ctx.font = '12px Courier Prime, monospace';
        ctx.fillText(label, 14, 24);
      }
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [viewMode, selected, playing, springRate, damperRate, damperBug, appliedHandling]);

  const handlePursuitPointer = (e) => {
    if (!draggingCar) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(20, Math.min(540, ((e.clientX - rect.left) / rect.width) * 560));
    const y = Math.max(20, Math.min(240, ((e.clientY - rect.top) / rect.height) * 260));
    setPlayerPos({ x, y });
  };

  return (
    <div style={{ backgroundColor: 'var(--butter)', color: 'var(--ink)', minHeight: '100vh' }}>
      {/* Garage header */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '1.5rem 1.25rem 1.25rem' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <button
            type="button"
            onClick={() => onNavigate('#/')}
            style={{ background: 'var(--ink)', color: 'var(--tile)', border: '2px solid var(--ink)', padding: '0.35rem 0.8rem', fontWeight: 700 }}
          >
            {t.back}
          </button>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--ink)' }}>
          {t.title}
        </h1>
        <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>{t.lead}</p>
      </div>

      {/* UNITY EDITOR COPY ON THE GARAGE WORKBENCH */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.25rem 3rem' }}>
        <div className="unity-window">
          {/* Toolbar */}
          <div className="unity-topbar">
            <div className="code-val" style={{ fontSize: '0.8rem' }}>
              Editor · Honkatsu Revolo · CoastalDistrict.unity
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`unity-btn ${viewMode === 'game' ? 'active' : ''}`}
                onClick={() => {
                  setViewMode((m) => (m === 'game' ? 'scene' : 'game'));
                  setPlaying(true);
                  pushLog(viewMode === 'game' ? '[Editor] Returned to Scene view' : '[Editor] Play Mode: playing gameplay capture');
                }}
              >
                {viewMode === 'game' ? 'Stop Play' : 'Play (Game View)'}
              </button>
              <button
                type="button"
                className="unity-btn"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? 'Pause' : 'Resume'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              {['hierarchy', 'scene', 'inspector'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`unity-btn ${mobilePane === tab ? 'active' : ''}`}
                  onClick={() => setMobilePane(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="unity-layout">
            {/* HIERARCHY */}
            <div className="unity-pane" style={{ padding: '0.5rem' }}>
              <div className="unity-pane-header" style={{ margin: '-0.5rem -0.5rem 0.5rem' }}>
                Hierarchy
              </div>
              {[
                { id: 'suspension', name: '1. PicnicPanorama (SuspensionModel)' },
                { id: 'handling', name: '2. handling.txt (TireModel)' },
                { id: 'pursuit', name: '3. PursuitDirector (Line of Sight)' },
                { id: 'rivals', name: '4. ArchRivalSystem (Tactics)' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelected(item.id);
                    setViewMode('scene');
                    pushLog(`[Hierarchy] Selected ${item.name}`);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.55rem',
                    marginBottom: '0.25rem',
                    border: 'none',
                    background: selected === item.id && viewMode === 'scene' ? '#2c5d87' : 'transparent',
                    color: '#e5e5e5',
                    fontSize: '0.82rem',
                  }}
                >
                  {item.name}
                </button>
              ))}

              <div className="unity-pane-header" style={{ margin: '0.9rem -0.5rem 0.5rem' }}>
                Project (Clips)
              </div>
              {['chase', 'garage', 'ice'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClip(c);
                    setViewMode('game');
                    pushLog(`[Game] Loaded ${c}.mp4`);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.35rem 0.55rem',
                    marginBottom: '0.2rem',
                    border: 'none',
                    background: viewMode === 'game' && clip === c ? '#2c5d87' : 'transparent',
                    color: '#d4d4d4',
                    fontSize: '0.8rem',
                  }}
                >
                  {c}.mp4
                </button>
              ))}
            </div>

            {/* SCENE / GAME VIEW */}
            <div className="unity-pane" style={{ background: '#232629', padding: '0.6rem' }}>
              <div className="unity-pane-header" style={{ margin: '-0.6rem -0.6rem 0.6rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>{viewMode === 'game' ? `Game (${clip}.mp4)` : `Scene (${selected})`}</span>
                <span className="code-val">960x540</span>
              </div>

              {viewMode === 'game' ? (
                <div>
                  <video
                    ref={videoRef}
                    key={clip}
                    src={`${base}game/${clip}.mp4`}
                    poster={`${base}game/${clip}_poster.jpg`}
                    controls
                    controlsList="nodownload"
                    muted
                    playsInline
                    preload="none"
                    style={{ width: '100%', height: 'auto', display: 'block', background: '#000' }}
                  />
                  <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem' }}>{t.clipsLabel}</span>
                    {['chase', 'garage', 'ice'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`unity-btn ${clip === c ? 'active' : ''}`}
                        onClick={() => setClip(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              ) : selected === 'suspension' || selected === 'handling' ? (
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={280}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              ) : selected === 'pursuit' ? (
                <div>
                  <p style={{ fontSize: '0.8rem', margin: '0 0 0.5rem', color: '#d4d4d4' }}>{t.dragHint}</p>
                  <svg
                    viewBox="0 0 560 260"
                    style={{ width: '100%', height: 'auto', background: '#1a1d20', display: 'block', touchAction: 'none' }}
                    onPointerMove={handlePursuitPointer}
                    onPointerUp={() => setDraggingCar(false)}
                    onPointerLeave={() => setDraggingCar(false)}
                  >
                    {BUILDINGS.map((b, i) => (
                      <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill="#4b5563" stroke="#9ca3af" strokeWidth="2" />
                    ))}
                    <line
                      x1={copPos.x}
                      y1={copPos.y}
                      x2={playerPos.x}
                      y2={playerPos.y}
                      stroke={canSee ? '#ef4444' : '#6b7280'}
                      strokeDasharray={canSee ? '' : '6 4'}
                      strokeWidth="2.5"
                    />
                    <circle cx={copPos.x} cy={copPos.y} r="10" fill="#ef4444" />
                    <text x={copPos.x - 18} y={copPos.y - 16} fill="#fca5a5" fontSize="11" fontFamily="Courier Prime, monospace">
                      Police
                    </text>
                    <g
                      transform={`translate(${playerPos.x}, ${playerPos.y})`}
                      style={{ cursor: 'grab' }}
                      onPointerDown={() => setDraggingCar(true)}
                    >
                      <circle r="13" fill="#f2c53d" stroke="#10201f" strokeWidth="2" />
                      <text x="-14" y="-18" fill="#f2c53d" fontSize="11" fontFamily="Courier Prime, monospace">
                        You
                      </text>
                    </g>
                    <text x="12" y="22" fill="#e5e7eb" fontSize="12" fontFamily="Courier Prime, monospace">
                      State: {pursuitState} | Heat: {heat} | Payout: {xpReward} XP / ${cashReward}
                    </text>
                  </svg>
                </div>
              ) : (
                <div style={{ padding: '0.75rem', fontSize: '0.86rem' }}>
                  <div className="code-val" style={{ color: '#f2c53d', marginBottom: '0.5rem' }}>
                    Selected Tactic: {rivalResult.tactic}
                  </div>
                  <div className="code-val" style={{ color: '#86cfae', marginBottom: '0.9rem' }}>
                    Reason: "{rivalResult.reason}"
                  </div>
                  <pre className="code-val" style={{ background: '#16181a', padding: '0.75rem', fontSize: '0.76rem', overflowX: 'auto', margin: 0 }}>
{`// ArchRivalSystem.cs / RivalTacticSelector.Select
// Scores: HoldRacingLine, PressureFromBehind,
// DefendKnownShortcut, ContestBranchGate, UseLegalPowerUp
// Rule: never attacks while either car is recovering.`}
                  </pre>
                </div>
              )}
            </div>

            {/* INSPECTOR */}
            <div className="unity-pane" style={{ padding: '0.6rem', fontSize: '0.82rem' }}>
              <div className="unity-pane-header" style={{ margin: '-0.6rem -0.6rem 0.6rem' }}>
                Inspector
              </div>

              {selected === 'suspension' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="unity-btn active"
                    onClick={() => {
                      suspRef.current = { y: 0.95, vy: 0, force: 0 };
                      pushLog('[Suspension] Dropped car from 0.6 m above rest length');
                    }}
                  >
                    {t.dropCar}
                  </button>
                  <label>
                    springRate: <span className="code-val">{springRate}</span>
                    <input type="range" min="18000" max="55000" step="500" value={springRate} onChange={(e) => setSpringRate(Number(e.target.value))} style={{ width: '100%' }} />
                  </label>
                  <label>
                    damperRate: <span className="code-val">{damperRate}</span>
                    <input type="range" min="1000" max="8000" step="200" value={damperRate} onChange={(e) => setDamperRate(Number(e.target.value))} style={{ width: '100%' }} />
                  </label>
                  <label style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={damperBug}
                      onChange={(e) => {
                        setDamperBug(e.target.checked);
                        suspRef.current = { y: 0.8, vy: 0, force: 0 };
                        pushLog(
                          e.target.checked
                            ? '[Suspension] Inverted damper sign (-c*v): car gains energy on every bounce'
                            : '[Suspension] Fixed damper sign (+c*v): energy dissipates cleanly'
                        );
                      }}
                    />
                    <span>{t.damperBug}</span>
                  </label>
                </div>
              )}

              {selected === 'handling' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <textarea
                    value={handlingText}
                    onChange={(e) => setHandlingText(e.target.value)}
                    rows={10}
                    className="code-val"
                    style={{ width: '100%', background: '#1e1e1e', color: '#86cfae', border: '1px solid #111', padding: '0.4rem', fontSize: '0.74rem' }}
                  />
                  <button
                    type="button"
                    className="unity-btn active"
                    onClick={() => {
                      setAppliedHandling(parseHandling(handlingText));
                      pushLog('[HandlingTextParser] Reloaded handling.txt (F5)');
                    }}
                  >
                    {t.applyF5}
                  </button>
                  <button
                    type="button"
                    className="unity-btn"
                    onClick={() => {
                      const p = parseHandling(handlingText);
                      const swapped = handlingText
                        .replace(`frontGrip = ${p.frontGrip}`, `frontGrip = ${p.rearGrip}`)
                        .replace(new RegExp(`rearGrip = ${p.rearGrip}$`, 'm'), `rearGrip = ${p.frontGrip}`);
                      setHandlingText(swapped);
                      setAppliedHandling(parseHandling(swapped));
                      pushLog('[TireModel] Swapped frontGrip and rearGrip');
                    }}
                  >
                    {t.swapGrip}
                  </button>
                </div>
              )}

              {selected === 'pursuit' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <label>
                    Heat (0 to 5): <span className="code-val">{heat}</span>
                    <input type="range" min="0" max="5" value={heat} onChange={(e) => setHeat(Number(e.target.value))} style={{ width: '100%' }} />
                  </label>
                  <label>
                    chaseSeconds: <span className="code-val">{chaseSeconds}s</span>
                    <input type="range" min="0" max="150" value={chaseSeconds} onChange={(e) => setChaseSeconds(Number(e.target.value))} style={{ width: '100%' }} />
                  </label>
                  <div className="code-val" style={{ fontSize: '0.75rem', color: '#86cfae' }}>
                    xpReward = {xpReward}
                    <br />
                    cashReward = {cashReward}
                  </div>
                </div>
              )}

              {selected === 'rivals' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <label>
                    Distance: <span className="code-val">{rivalCfg.distance}m</span>
                    <input type="range" min="4" max="40" value={rivalCfg.distance} onChange={(e) => setRivalCfg((c) => ({ ...c, distance: Number(e.target.value) }))} style={{ width: '100%' }} />
                  </label>
                  <label>
                    Shortcuts used: <span className="code-val">{rivalCfg.shortcutsUsed}</span>
                    <input type="range" min="0" max="5" value={rivalCfg.shortcutsUsed} onChange={(e) => setRivalCfg((c) => ({ ...c, shortcutsUsed: Number(e.target.value) }))} style={{ width: '100%' }} />
                  </label>
                  <label style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="checkbox" checked={rivalCfg.recovering} onChange={(e) => setRivalCfg((c) => ({ ...c, recovering: e.target.checked }))} />
                    <span>Either car recovering</span>
                  </label>
                  <label style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="checkbox" checked={rivalCfg.branchNearby} onChange={(e) => setRivalCfg((c) => ({ ...c, branchNearby: e.target.checked }))} />
                    <span>Branch gate nearby</span>
                  </label>
                  <label style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="checkbox" checked={rivalCfg.powerUpReady} onChange={(e) => setRivalCfg((c) => ({ ...c, powerUpReady: e.target.checked }))} />
                    <span>Legal power-up ready</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* CONSOLE */}
          <div className="unity-console">
            <div style={{ color: '#9ca3af', marginBottom: '0.25rem' }}>Console</div>
            {logs.map((l, i) => (
              <div key={i} style={{ color: i === 0 ? '#f2c53d' : '#d4d4d4', marginBottom: '0.15rem' }}>
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* REAL C# EXCERPTS (<= 25 lines each, private repo) */}
        <div style={{ marginTop: '1.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
          <div style={{ background: 'var(--ink)', color: 'var(--tile)', padding: '1.15rem', border: '2px solid var(--ink)' }}>
            <div className="code-val" style={{ color: 'var(--butter)', fontSize: '0.85rem', marginBottom: '0.45rem' }}>
              Vehicle/SuspensionModel.cs
            </div>
            <pre className="code-val" style={{ margin: 0, fontSize: '0.78rem', overflowX: 'auto', color: 'var(--tile)' }}>
{`float spring = s.springRate * Mathf.Max(0f, compression);
float damper = s.damperRate * compressionVelocity; // sign matters
float bumpStart = s.suspensionTravel * 0.75f;
float over = compression - bumpStart;
float bump = over > 0f ? s.bumpStopRate * over * over : 0f;
if (compressionVelocity < 0f) bump *= 0.3f;
return Mathf.Max(0f, spring + damper + bump);`}
            </pre>
          </div>

          <div style={{ background: 'var(--ink)', color: 'var(--tile)', padding: '1.15rem', border: '2px solid var(--ink)' }}>
            <div className="code-val" style={{ color: 'var(--butter)', fontSize: '0.85rem', marginBottom: '0.45rem' }}>
              Pursuit/PursuitDirector.cs
            </div>
            <pre className="code-val" style={{ margin: 0, fontSize: '0.78rem', overflowX: 'auto', color: 'var(--tile)' }}>
{`// States: Unaware, Searching, Pursuing,
// LosingSight (5s), Cooldown (8s), Escaped, Busted
xpReward = Mathf.RoundToInt(
  120f * Mathf.Pow(h, 1.5f) *
  (1f + Mathf.Min(1.5f, Mathf.Max(0f, chaseSeconds) * 0.015f))
);
cashReward = Mathf.Max(150, xpReward / 2);`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
