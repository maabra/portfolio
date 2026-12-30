import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bug, Car, Compass, Pause, Play, ShieldAlert, Terminal, Zap } from 'lucide-react';

const SYSTEMS = [
  {
    id: 'vehicle',
    hierarchyName: 'PlayerVehicle (RaycastCarController)',
    icon: Car,
    script: 'Assets/Scripts/Vehicle/RaycastCarController.cs',
    title: 'GTA IV-Inspired Raycast Suspension & Tire Slip',
    summary:
      'Custom 4-wheel raycast suspension with spring/damper forces, lateral tire-slip curves, weight-transfer body roll, and bottom-out depenetration — giving heavy, playful arcade handling.',
    deepDive:
      'Instead of relying on rigid WheelColliders, every wheel casts a ground ray each FixedUpdate, computes compression velocity for the damper (fixing an early inverted damper sign bug that caused oscillation launches!), and balances forward traction against drift slip.',
  },
  {
    id: 'roadgraph',
    hierarchyName: 'CoastalRoadGraph (DynamicWorldEvents)',
    icon: Compass,
    script: 'Assets/Scripts/World/DynamicWorldEventsDirector.cs',
    title: 'Graph-Driven District Event Loops (47 Nodes / 51 Segments)',
    summary:
      'All 10 district event loops derive directly from CoastalRoadGraph.asset cycles via ApplyGraphLoops(), with authored rects as fallback and 2.6m overhead clearance validation.',
    deepDive:
      'During validation, Italia Riviera sample i=157 triggered a false reject under the 2.76m I3_Borgo_HillLoop_3 underpass because the ray origin had a +0.4m offset (effective gate 3.0m). Lowering ray origin to sp + 0.05f restored true 2.6m headroom — 10/10 loops validated with 0 invalid samples.',
  },
  {
    id: 'pursuit',
    hierarchyName: 'PursuitDirector (HarborBay HidingSpot)',
    icon: ShieldAlert,
    script: 'Assets/Scripts/Pursuit/PursuitHidingSpot.cs',
    title: 'Police Heat State Machine & Line-of-Sight Hiding',
    summary:
      'Dynamic police escalation (Patrol → Chase → Search → Escape) paired with authored PursuitHidingSpot volumes like Harbor Bay that accelerate cooldown when sightlines break.',
    deepDive:
      'Police units transition cleanly between direct pursuit and last-known-position search cones. Pulling into a hiding spot cuts engine signature and drains heat once patrol cones sweep past.',
  },
  {
    id: 'integrity',
    hierarchyName: 'RaceDirector + PowerUpService',
    icon: Zap,
    script: 'Assets/Scripts/Events/PowerUpService.cs',
    title: 'Race Events, Power-Ups & Scene GUID Forensics',
    summary:
      'Coordinates branch races, optional power-up pickups, and clean scene wiring — verified with automated Play-Mode smoke tests achieving 0 console warnings across 30 scenes/prefabs.',
    deepDive:
      'A classic Unity refactoring trap left 2 orphaned script GUIDs pointing at enum/comment stubs (PowerUpSystem.cs & PursuitWorldFeatures.cs), silently breaking FindAnyObjectByType<PowerUpService>() at runtime. Re-pointing the 3 GUIDs + migrating 44× CS0618 APIs brought Play Mode to 0 warnings.',
  },
];

export default function CarThingProject({ onNavigate }) {
  const [selectedId, setSelectedId] = useState('vehicle');
  const [isPlaying, setIsPlaying] = useState(true);

  // Live Inspector parameters
  const [springStiffness, setSpringStiffness] = useState(32000);
  const [damperStrength, setDamperStrength] = useState(4200);
  const [tireGrip, setTireGrip] = useState(0.72);
  const [steerInput, setSteerInput] = useState(0.45);
  const [rayOriginOffset, setRayOriginOffset] = useState(0.05);
  const [heatLevel, setHeatLevel] = useState(2);
  const [inHidingSpot, setInHidingSpot] = useState(false);

  const [consoleLogs, setConsoleLogs] = useState([
    '[Info] Unity 6000.7.0f1 · CoastalDistrict.unity loaded',
    '[Info] P3-A2b: 10/10 graph loops validated (47 nodes / 51 segments, invalid=0)',
    '[Info] P7-F: PowerUpService resolved · PursuitHidingSpot count = 1 · 0 warnings',
  ]);

  const canvasRef = useRef(null);
  const activeSystem = SYSTEMS.find((s) => s.id === selectedId) || SYSTEMS[0];

  const pushLog = (msg) => {
    setConsoleLogs((prev) => [msg, ...prev].slice(0, 8));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;

    const draw = (now) => {
      animId = requestAnimationFrame(draw);
      const t = isPlaying ? now * 0.001 : 2.1;
      const w = canvas.width;
      const h = canvas.height;

      // Unity Scene Grid background
      ctx.fillStyle = '#1e242b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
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

      if (selectedId === 'vehicle') {
        // Live GTA IV Raycast suspension & body-roll visualizer
        const groundY = h - 55;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, groundY);
        ctx.lineTo(w - 20, groundY);
        ctx.stroke();

        const bump = Math.sin(t * 4.2) * (1 - damperStrength / 8000) * 18;
        const roll = steerInput * (1.2 - tireGrip * 0.5) * 0.24;
        const rideH = 44 + (springStiffness - 20000) / 1400 + bump;

        ctx.save();
        ctx.translate(w / 2, groundY - rideH);
        ctx.rotate(roll);

        // Car chassis
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(-85, -36, 170, 38, 10);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-48, -64, 96, 30, 8);
        ctx.fill();

        // Raycast suspension lasers
        [-58, 58].forEach((wx) => {
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(wx, 2);
          ctx.lineTo(wx, rideH);
          ctx.stroke();

          // Wheel
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.arc(wx, rideH - 16, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.stroke();
        });

        // Slip vector arrow
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(steerInput * 110 * (1.2 - tireGrip), -18);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px JetBrains Mono, monospace';
        ctx.fillText(
          `Body Roll: ${(roll * 57.3).toFixed(1)}°  |  Slip Factor: ${(1 - tireGrip).toFixed(2)}  |  Rays: 4/4 Grounded`,
          14,
          24
        );
      } else if (selectedId === 'roadgraph') {
        // CoastalRoadGraph loop + underpass headroom ray visualization
        const cx = w * 0.42;
        const cy = h * 0.54;
        const rx = 125;
        const ry = 76;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Graph nodes
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const nx = cx + Math.cos(a) * rx;
          const ny = cy + Math.sin(a) * ry;
          ctx.fillStyle = i === 3 ? '#f59e0b' : '#e2e8f0';
          ctx.beginPath();
          ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Moving AI traffic marker
        const carAng = t * 1.1;
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(carAng) * rx, cy + Math.sin(carAng) * ry, 7, 0, Math.PI * 2);
        ctx.fill();

        // Underpass headroom diagram on right
        const ux = w - 125;
        const effectiveGate = 2.6 + rayOriginOffset;
        const passes = effectiveGate <= 2.76;
        ctx.fillStyle = '#334155';
        ctx.fillRect(ux - 45, 70, 90, 22);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText('Underpass 2.76m', ux - 44, 64);

        ctx.strokeStyle = passes ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ux, h - 42 - rayOriginOffset * 40);
        ctx.lineTo(ux, h - 42 - effectiveGate * 48);
        ctx.stroke();

        ctx.fillStyle = passes ? '#22c55e' : '#ef4444';
        ctx.fillText(
          `Gate: ${effectiveGate.toFixed(2)}m (${passes ? 'VALID' : 'FALSE REJECT'})`,
          ux - 65,
          h - 18
        );
      } else if (selectedId === 'pursuit') {
        // Police chase / hiding spot sight cone
        const hideX = w * 0.74;
        const hideY = h * 0.56;
        ctx.fillStyle = inHidingSpot ? 'rgba(16, 185, 129, 0.28)' : 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hideX, hideY, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.fillText('Harbor Bay HidingSpot', hideX - 68, hideY - 52);

        // Player dot
        const px = inHidingSpot ? hideX : w * 0.35 + Math.sin(t * 1.4) * 50;
        const py = inHidingSpot ? hideY : h * 0.56 + Math.cos(t * 1.1) * 35;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();

        // Police unit + sweep cone
        const copX = w * 0.28 + Math.cos(t * 0.9) * 35;
        const copY = h * 0.32;
        const sweep = Math.atan2(py - copY, px - copX) + (inHidingSpot ? Math.sin(t * 2.2) * 0.9 : 0);
        ctx.fillStyle = inHidingSpot ? 'rgba(245, 158, 11, 0.22)' : 'rgba(239, 68, 68, 0.28)';
        ctx.beginPath();
        ctx.moveTo(copX, copY);
        ctx.arc(copX, copY, 130, sweep - 0.32, sweep + 0.32);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = Math.sin(t * 12) > 0 ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(copX, copY, 8, 0, Math.PI * 2);
        ctx.fill();

        const state = inHidingSpot ? 'SEARCH / COOLDOWN' : heatLevel >= 3 ? 'INTERCEPTOR CHASE' : 'ACTIVE CHASE';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '12px JetBrains Mono, monospace';
        ctx.fillText(`Pursuit State: ${state}  |  Heat ★${heatLevel}`, 14, 24);
      } else {
        // Scene integrity & PowerUpService graph
        const nodes = [
          { x: 110, y: 120, label: 'RaceDirector', ok: true },
          { x: 310, y: 80, label: 'PowerUpService', ok: true },
          { x: 310, y: 185, label: 'PursuitHidingSpot', ok: true },
          { x: 510, y: 130, label: 'CoastalDistrict.unity', ok: true },
        ];
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 3],
        ].forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(nodes[a].x, nodes[a].y);
          ctx.lineTo(nodes[b].x, nodes[b].y);
          ctx.stroke();
        });
        nodes.forEach((n) => {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#38bdf8';
          ctx.beginPath();
          ctx.roundRect(n.x - 68, n.y - 20, 136, 40, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f1f5f9';
          ctx.font = '11px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(n.label, n.x, n.y + 4);
        });
        ctx.textAlign = 'left';
        ctx.fillStyle = '#6ee7b7';
        ctx.fillText('30/30 Scenes & Prefabs Audited · 0 Orphaned GUIDs · 0 CS0618 Warnings', 14, 24);
      }
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [selectedId, isPlaying, springStiffness, damperStrength, tireGrip, steerInput, rayOriginOffset, heatLevel, inHidingSpot]);

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Project 02 · Unity 6 & C# (Private Repo)</span>
      </div>

      <div className="section-header">
        <div>
          <div className="eyebrow">Interactive Unity Editor Replica</div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>Car-Thing</h1>
          <p style={{ maxWidth: 740, marginTop: '0.5rem' }}>
            An expansive open-world driving game built in Unity 6 & C#. Click systems in the{' '}
            <strong>Hierarchy</strong> below and tune live serialized fields in the{' '}
            <strong>Inspector</strong> to see how the underlying gameplay systems work.
          </p>
        </div>
      </div>

      {/* UNITY EDITOR REPLICA WINDOW */}
      <div className="unity-window" style={{ marginBottom: '1.75rem' }}>
        <div className="unity-topbar">
          <div className="mono" style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
            Unity 6000.7.0f1 — Car-Thing · CoastalDistrict.unity
          </div>
          <div className="unity-play-controls">
            <button
              className={`unity-btn ${isPlaying ? 'active' : ''}`}
              onClick={() => {
                setIsPlaying((p) => !p);
                pushLog(isPlaying ? '[Editor] Exited Play Mode' : '[Editor] Entered Play Mode — 0 warnings');
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              {isPlaying ? 'Playing' : 'Play'}
            </button>
            <button
              className="unity-btn"
              onClick={() =>
                pushLog('[SmokeTest] CoastalDistrict: 0 null components, 10/10 graph loops OK')
              }
            >
              <Bug size={13} /> Run Smoke Test
            </button>
          </div>
          <div className="mono" style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
            URP · PC / Standalone
          </div>
        </div>

        <div className="unity-layout">
          {/* LEFT: HIERARCHY */}
          <div className="unity-pane">
            <div className="unity-pane-header">Hierarchy</div>
            <div style={{ padding: '0.45rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: '#9ca3af', padding: '0.2rem 0.4rem' }}>
                ▼ CoastalDistrict.unity
              </div>
              {SYSTEMS.map((sys) => {
                const Icon = sys.icon;
                const active = sys.id === selectedId;
                return (
                  <button
                    key={sys.id}
                    onClick={() => {
                      setSelectedId(sys.id);
                      pushLog(`[Selection] Inspecting ${sys.script}`);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.45rem 0.55rem',
                      borderRadius: 5,
                      border: 'none',
                      textAlign: 'left',
                      background: active ? '#2c5d87' : 'transparent',
                      color: active ? '#fff' : '#d4d4d4',
                      fontSize: '0.78rem',
                    }}
                  >
                    <Icon size={14} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sys.hierarchyName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER: SCENE / GAME VIEWPORT */}
          <div className="unity-pane" style={{ background: '#1e242b' }}>
            <div className="unity-pane-header">
              <span>Scene / Game View</span>
              <span className="mono" style={{ color: '#38bdf8' }}>{activeSystem.script}</span>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
              <canvas
                ref={canvasRef}
                width={620}
                height={300}
                style={{ width: '100%', height: 'auto', borderRadius: 6 }}
              />
            </div>
          </div>

          {/* RIGHT: INSPECTOR */}
          <div className="unity-pane">
            <div className="unity-pane-header">Inspector</div>
            <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.8rem' }}>
              <div className="mono" style={{ color: '#7dd3fc', fontSize: '0.74rem' }}>
                Component: {activeSystem.hierarchyName}
              </div>

              {selectedId === 'vehicle' && (
                <>
                  <label>
                    Spring Stiffness: <span className="mono">{springStiffness} N/m</span>
                    <input
                      type="range"
                      min="18000"
                      max="48000"
                      step="1000"
                      value={springStiffness}
                      onChange={(e) => setSpringStiffness(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                  <label>
                    Damper Strength: <span className="mono">{damperStrength} N·s/m</span>
                    <input
                      type="range"
                      min="1200"
                      max="7500"
                      step="200"
                      value={damperStrength}
                      onChange={(e) => setDamperStrength(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                  <label>
                    Tire Grip: <span className="mono">{tireGrip.toFixed(2)}</span>
                    <input
                      type="range"
                      min="0.3"
                      max="1.0"
                      step="0.02"
                      value={tireGrip}
                      onChange={(e) => setTireGrip(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                  <label>
                    Steer Angle: <span className="mono">{steerInput.toFixed(2)}</span>
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.05"
                      value={steerInput}
                      onChange={(e) => setSteerInput(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                </>
              )}

              {selectedId === 'roadgraph' && (
                <>
                  <label>
                    Clearance Ray Origin Offset: <span className="mono">+{rayOriginOffset.toFixed(2)} m</span>
                    <input
                      type="range"
                      min="0.05"
                      max="0.45"
                      step="0.05"
                      value={rayOriginOffset}
                      onChange={(e) => setRayOriginOffset(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                  <div style={{ color: '#cbd5e1', lineHeight: 1.5 }}>
                    Slide to <strong>+0.40m</strong> to reproduce the original Italia Riviera
                    underpass false-reject bug, then back to <strong>+0.05m</strong> for the fix!
                  </div>
                </>
              )}

              {selectedId === 'pursuit' && (
                <>
                  <label>
                    Heat Level: <span className="mono">★ {heatLevel}</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={heatLevel}
                      onChange={(e) => setHeatLevel(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </label>
                  <button
                    className={`unity-btn ${inHidingSpot ? 'active' : ''}`}
                    onClick={() => {
                      setInHidingSpot((v) => !v);
                      pushLog(
                        !inHidingSpot
                          ? '[Pursuit] Entered Harbor Bay PursuitHidingSpot — cooldown accelerated'
                          : '[Pursuit] Exited hiding spot — visual re-acquired'
                      );
                    }}
                  >
                    {inHidingSpot ? 'Leave Harbor Bay Hiding Spot' : 'Enter Harbor Bay Hiding Spot'}
                  </button>
                </>
              )}

              {selectedId === 'integrity' && (
                <div style={{ color: '#cbd5e1', lineHeight: 1.55 }}>
                  <div>• PowerUpService: <span style={{ color: '#6ee7b7' }}>Resolved</span></div>
                  <div>• PursuitHidingSpot: <span style={{ color: '#6ee7b7' }}>1 Active</span></div>
                  <div>• CS0618 APIs Migrated: <span style={{ color: '#6ee7b7' }}>44 / 44</span></div>
                  <div>• Console Warnings: <span style={{ color: '#6ee7b7' }}>0</span></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM: CONSOLE */}
        <div className="unity-console">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', marginBottom: '0.35rem' }}>
            <Terminal size={13} /> Console
          </div>
          {consoleLogs.map((line, i) => (
            <div key={i} style={{ color: i === 0 ? '#7dd3fc' : '#9ca3af', marginBottom: '0.18rem' }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* 4 DEEP-DIVE SYSTEM CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '1.15rem',
        }}
      >
        {SYSTEMS.map((sys) => (
          <div
            key={sys.id}
            className="card"
            onClick={() => setSelectedId(sys.id)}
            style={{
              cursor: 'pointer',
              borderColor: selectedId === sys.id ? 'rgba(56, 189, 248, 0.55)' : 'var(--border)',
            }}
          >
            <div className="mono" style={{ fontSize: '0.73rem', color: '#38bdf8', marginBottom: '0.35rem' }}>
              {sys.script}
            </div>
            <h3 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{sys.title}</h3>
            <p style={{ fontSize: '0.88rem', margin: '0 0 0.6rem' }}>{sys.summary}</p>
            <p style={{ fontSize: '0.83rem', margin: 0, color: '#cbd5e1' }}>{sys.deepDive}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
