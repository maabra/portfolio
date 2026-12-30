import React, { useState } from 'react';
import { ArrowLeft, Container, Database, ExternalLink, Power, Send, Server, Zap } from 'lucide-react';

const BOOT_STEPS = [
  {
    step: 1,
    title: 'Spin Up Primary & Secondary DynamoDB',
    services: ['dynamodb-local :8000', 'dynamodb-local-2 :8004'],
    desc: 'Two in-memory Amazon DynamoDB Local containers start first (`-sharedDb -inMemory`) so message and room tables can replicate.',
  },
  {
    step: 2,
    title: 'Launch 3 Stateless FastAPI Backends',
    services: ['backend-1 :8001', 'backend-2 :8002', 'backend-3 :8003'],
    desc: 'Each FastAPI node connects to `DYNAMO_ENDPOINT` (primary) and `DYNAMO_ENDPOINT_SECONDARY` (best-effort try/except mirror) while maintaining local `messages_by_room` cache.',
  },
  {
    step: 3,
    title: 'Connect Windows 95 React Frontend',
    services: ['frontend :3000'],
    desc: 'Frontend reads `REACT_APP_API_BACKENDS=8001,8002,8003`, routing room creation, consistent reads, and `POST /rooms/{id}/messages` across live nodes.',
  },
];

const RANDOM_MSGS = [
  'Ping from node cluster!',
  'DynamoDB consistent read OK',
  'Win95 vibes > modern bloat',
  'Testing failover across 3 FastAPI ports',
  'Docker Compose all green',
  'Best-effort secondary mirror synced',
  'Room state hydrated!',
  'Packet delivered in 14ms',
];

export default function ChatakadabraProject({ onNavigate }) {
  const [bootStage, setBootStage] = useState(3);
  const [nodes, setNodes] = useState({
    b1: true,
    b2: true,
    b3: true,
    db1: true,
    db2: true,
  });
  const [room, setRoom] = useState('General');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, user: 'Matej', text: 'Cluster initialized across 6 Docker containers.', node: 'backend-1', replica: 'Primary + Secondary' },
  ]);
  const [activeFlow, setActiveFlow] = useState({ backend: 'b1', db1: true, db2: true, pulse: 0 });
  const [rrIndex, setRrIndex] = useState(0);

  const toggleNode = (key) => {
    setNodes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sendMessage = (textOverride) => {
    const cleanText = (textOverride ?? input).trim() || '...';
    const healthyBackends = ['b1', 'b2', 'b3'].filter((k) => nodes[k]);
    if (healthyBackends.length === 0) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), user: 'SYSTEM', text: '503 — All 3 FastAPI backends are offline!', node: 'NONE', replica: 'Failed' },
      ]);
      return;
    }

    const chosen = healthyBackends[rrIndex % healthyBackends.length];
    setRrIndex((i) => i + 1);
    const backendLabel = chosen === 'b1' ? 'backend-1 :8001' : chosen === 'b2' ? 'backend-2 :8002' : 'backend-3 :8003';

    let replicaStatus = 'Memory Only (Primary DB down)';
    if (nodes.db1 && nodes.db2) replicaStatus = 'Primary :8000 + Secondary :8004';
    else if (nodes.db1 && !nodes.db2) replicaStatus = 'Primary :8000 (Secondary skipped safely)';

    setActiveFlow({ backend: chosen, db1: nodes.db1, db2: nodes.db2, pulse: Date.now() });
    setMessages((prev) => [
      ...prev.slice(-14),
      { id: Date.now() + Math.random(), user: 'Matej', text: cleanText, node: backendLabel, replica: replicaStatus },
    ]);
    if (!textOverride) setInput('');
  };

  const spam10 = () => {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const msg = RANDOM_MSGS[Math.floor(Math.random() * RANDOM_MSGS.length)] + ` #${i + 1}`;
        sendMessage(msg);
      }, i * 110);
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Project 04 · Distributed Systems · Docker + FastAPI + DynamoDB</span>
        <a
          className="btn btn-sm"
          href="https://github.com/maabra/Chatakadabra"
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
            <Container size={14} /> 6-Container Distributed Architecture
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>Chatakadabra</h1>
          <p style={{ maxWidth: 760, marginTop: '0.5rem' }}>
            A Windows 95-styled distributed chat platform built with React, 3 replicated FastAPI
            backends, and dual DynamoDB Local databases. Walk through the Docker Compose setup,
            send messages (or fire <strong>Spam 10 RND</strong>), and kill nodes to watch failover.
          </p>
        </div>
      </div>

      {/* STEP 1: DOCKER COMPOSE BOOT SEQUENCE */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <h2 style={{ fontSize: '1.15rem' }}>1. Docker Compose System Bring-Up (`docker-compose.yml`)</h2>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                className={`btn btn-sm ${bootStage === s ? 'btn-primary' : ''}`}
                onClick={() => setBootStage(s)}
              >
                Stage {s}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.9rem' }}>
          {BOOT_STEPS.map((b) => {
            const active = bootStage >= b.step;
            return (
              <div
                key={b.step}
                onClick={() => setBootStage(b.step)}
                style={{
                  cursor: 'pointer',
                  padding: '0.9rem',
                  borderRadius: 12,
                  border: active ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border)',
                  background: active ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 23, 42, 0.4)',
                }}
              >
                <div className="mono" style={{ fontSize: '0.73rem', color: active ? '#6ee7b7' : '#94a3b8' }}>
                  STEP 0{b.step} · {active ? 'RUNNING' : 'WAITING'}
                </div>
                <div style={{ fontWeight: 700, margin: '0.3rem 0' }}>{b.title}</div>
                <div className="tag-list" style={{ marginBottom: '0.45rem' }}>
                  {b.services.map((svc) => (
                    <span key={svc} className="tag">{svc}</span>
                  ))}
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem' }}>{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 2: LIVE WIN95 CLIENT + INTERCONNECTED TOPOLOGY */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {/* LEFT: WIN95 CHATAKADABRA CLIENT */}
        <div className="win95-window" style={{ padding: 4, display: 'flex', flexDirection: 'column' }}>
          <div className="win95-titlebar">
            <span>💬 Chatakadabra — User: Matej ({room})</span>
            <span style={{ fontFamily: 'monospace' }}>_ □ X</span>
          </div>
          <div style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {['General', 'Distributed-Lab', 'Load-Test'].map((r) => (
                <button
                  key={r}
                  className="win95-btn"
                  style={{ background: room === r ? '#000080' : '#c0c0c0', color: room === r ? '#fff' : '#000' }}
                  onClick={() => setRoom(r)}
                >
                  #{r}
                </button>
              ))}
            </div>

            <div
              className="win95-inset"
              style={{
                height: 240,
                overflowY: 'auto',
                padding: '0.5rem',
                fontSize: '0.8rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
              }}
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: '0.35rem 0.5rem',
                    background: m.user === 'SYSTEM' ? '#fee2e2' : '#dcfce7',
                    border: '1px solid #9ca3af',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#374151' }}>
                    <strong>USER {m.user}</strong>
                    <span className="mono">{m.node}</span>
                  </div>
                  <div style={{ marginTop: 2 }}>{m.text}</div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: '#065f46', marginTop: 2 }}>
                    ↳ {m.replica}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}
            >
              <input
                className="win95-inset"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                style={{ flex: 1, minWidth: 140, padding: '0.3rem 0.45rem', color: '#000' }}
              />
              <button type="submit" className="win95-btn">
                <Send size={12} style={{ verticalAlign: 'middle' }} /> Send
              </button>
              <button type="button" className="win95-btn" onClick={spam10}>
                <Zap size={12} style={{ verticalAlign: 'middle' }} /> Spam 10 RND
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: LIVE INTERCONNECTED TOPOLOGY & NODE FAULT INJECTION */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem' }}>2. Live Interconnected Topology & Fault Injection</h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
              Click any backend or database container below to take it offline/online, then send a
              message to observe round-robin routing and best-effort secondary replication.
            </p>
          </div>

          {/* Frontend node */}
          <div
            style={{
              padding: '0.65rem 0.85rem',
              borderRadius: 10,
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong>frontend (React Win95 UI)</strong>
            <span className="mono" style={{ fontSize: '0.76rem', color: '#7dd3fc' }}>:3000 → 8001,8002,8003</span>
          </div>

          {/* 3 FastAPI Backends */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.6rem' }}>
            {[
              { key: 'b1', name: 'backend-1', port: ':8001' },
              { key: 'b2', name: 'backend-2', port: ':8002' },
              { key: 'b3', name: 'backend-3', port: ':8003' },
            ].map((b) => {
              const up = nodes[b.key];
              const hit = activeFlow.backend === b.key && up;
              return (
                <button
                  key={b.key}
                  onClick={() => toggleNode(b.key)}
                  style={{
                    padding: '0.7rem 0.5rem',
                    borderRadius: 10,
                    textAlign: 'left',
                    color: '#fff',
                    background: !up
                      ? 'rgba(239, 68, 68, 0.15)'
                      : hit
                      ? 'rgba(16, 185, 129, 0.22)'
                      : 'rgba(15, 23, 42, 0.85)',
                    border: !up
                      ? '1px solid #ef4444'
                      : hit
                      ? '2px solid #10b981'
                      : '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Server size={14} />
                    <Power size={13} color={up ? '#10b981' : '#ef4444'} />
                  </div>
                  <div className="mono" style={{ fontSize: '0.76rem', marginTop: 4, fontWeight: 600 }}>
                    {b.name}
                  </div>
                  <div className="mono" style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                    FastAPI {b.port} · {up ? 'UP' : 'DOWN'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2 DynamoDB Instances */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
            {[
              { key: 'db1', name: 'dynamodb-local (Primary)', port: ':8000', role: 'Consistent Read/Write' },
              { key: 'db2', name: 'dynamodb-local-2 (Mirror)', port: ':8004', role: 'Best-Effort try/except' },
            ].map((db) => {
              const up = nodes[db.key];
              return (
                <button
                  key={db.key}
                  onClick={() => toggleNode(db.key)}
                  style={{
                    padding: '0.8rem',
                    borderRadius: 10,
                    textAlign: 'left',
                    color: '#fff',
                    background: up ? 'rgba(167, 139, 250, 0.14)' : 'rgba(239, 68, 68, 0.15)',
                    border: up ? '1px solid rgba(167, 139, 250, 0.45)' : '1px solid #ef4444',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Database size={15} />
                    <span className="mono" style={{ fontSize: '0.7rem', color: up ? '#6ee7b7' : '#fca5a5' }}>
                      {up ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginTop: 4 }}>{db.name}</div>
                  <div className="mono" style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: 2 }}>
                    {db.port} · {db.role}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
