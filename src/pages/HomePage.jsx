import React, { useState } from 'react';
import { ArrowRight, BookOpen, Droplets, ExternalLink, Layers, Mail, Phone, Sparkles, UserCheck } from 'lucide-react';
import BustWaterScene from '../three/BustWaterScene.jsx';
import MiniObjectCanvas from '../three/MiniObjectCanvas.jsx';
import { cvData } from '../data/cv.js';

const PORTAL_OBJECTS = [
  {
    id: 'bottle',
    route: '#/bottle',
    type: 'bottle',
    badge: 'Project 01 · Computer Vision',
    title: 'Bottle Fill-Level Detection',
    desc: 'Classical CV algorithms (CIELAB, RGB, K-means, Chan–Vese) tested on an industrial factory inspection simulation.',
    repo: 'bottle-fill-level-detection',
  },
  {
    id: 'car-thing',
    route: '#/car-thing',
    type: 'car',
    badge: 'Project 02 · Unity 6 & C#',
    title: 'Car-Thing',
    desc: 'Expansive open-world driving game inspected inside an interactive Unity Editor replica with live C# systems.',
    repo: 'Car-Thing (Private)',
  },
  {
    id: 'solitaire',
    route: '#/solitaire',
    type: 'card',
    badge: 'Project 03 · C# & Web',
    title: 'Meadow Peaks Solitaire',
    desc: 'Cozy Tri-Peaks card game with dual C#/.NET + browser parity, 10,000+ levels, and bulletproof save migration.',
    repo: 'solitaire-tri-peaks-unlimited',
  },
  {
    id: 'chatakadabra',
    route: '#/chatakadabra',
    type: 'bubble',
    badge: 'Project 04 · Distributed Systems',
    title: 'Chatakadabra',
    desc: 'Windows 95 retro chat app powered by 3 FastAPI backends, 2 DynamoDB nodes, and Docker Compose.',
    repo: 'Chatakadabra',
  },
];

export default function HomePage({ onNavigate }) {
  const [splashCount, setSplashCount] = useState(0);

  return (
    <div>
      {/* HERO: Scanned 3D-Printed Bust Floating in Graham Norton Splashy Water */}
      <section className="hero-stage">
        <div className="hero-canvas-wrap">
          <BustWaterScene splashTrigger={splashCount} />
        </div>

        <div className="hero-overlay">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles size={14} /> My 3D-Printed Bust · Scanned from 31 Photos
            </div>
            <h1>{cvData.name}</h1>
            <p style={{ marginTop: 0, marginBottom: '1rem', color: '#cbd5e1' }}>
              <strong>{cvData.title}</strong> · {cvData.role} — floating in a Three.js splashy
              studio water tank. Click or tap the water anywhere to trigger a splash, or drag to
              turn the bust.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const el = document.getElementById('flagship-objects');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore 3D Projects <ArrowRight size={16} />
              </button>
              <button className="btn" onClick={() => setSplashCount((c) => c + 1)}>
                <Droplets size={16} /> Make a Splash
              </button>
              <a
                className="btn"
                href={cvData.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <ExternalLink size={15} />
              </a>
              <a
                className="btn"
                href={cvData.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn <ExternalLink size={15} />
              </a>
            </div>
          </div>

          <div className="hero-controls">
            <span className="pill success">univ. mag. ing. comp. · 2 Published Papers</span>
            <span className="pill">Three.js · Adaptive Desktop & Mobile DPR</span>
          </div>
        </div>
      </section>

      {/* 4 SEPARATE MINI 3D OBJECTS */}
      <section id="flagship-objects" className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">Interactive 3D Portals</div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.35rem)' }}>
              Four Flagship Projects in 3D
            </h2>
            <p style={{ maxWidth: 640, marginTop: '0.45rem' }}>
              Each object below is rendered as its own interactive Three.js mini-scene. Pick one to
              dive into the live visualizer, Unity inspector, playable cards, or distributed topology.
            </p>
          </div>
        </div>

        <div className="objects-grid">
          {PORTAL_OBJECTS.map((item) => (
            <button
              key={item.id}
              className="object-portal"
              onClick={() => onNavigate(item.route)}
            >
              <div className="object-canvas-box">
                <MiniObjectCanvas type={item.type} />
              </div>
              <div className="object-portal-body">
                <span className="pill" style={{ alignSelf: 'flex-start' }}>
                  {item.badge}
                </span>
                <h3 style={{ fontSize: '1.15rem', marginTop: '0.25rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', margin: 0, flex: 1 }}>{item.desc}</p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.75rem',
                    fontSize: '0.8rem',
                    color: '#38bdf8',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <span>{item.repo}</span>
                  <ArrowRight size={15} />
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* SANDWICH SHOWCASE PORTALS: WEBSITES + 11 MINI-PROJECTS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.25rem',
            marginTop: '2rem',
          }}
        >
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="eyebrow">
              <Layers size={14} /> Layered Sandwich Architecture
            </div>
            <h3 style={{ fontSize: '1.35rem' }}>Client & Production Websites (3 Repos)</h3>
            <p style={{ margin: 0, fontSize: '0.92rem' }}>
              <strong>Vila Sanja Premantura</strong>, <strong>Matej’s Angels</strong>, and{' '}
              <strong>ASMetal</strong> — open each site like a layered sandwich to inspect the
              problem solved, visual craft, custom Python SSG / JS logic, and zero-dep deployment.
            </p>
            <div style={{ marginTop: 'auto' }}>
              <button className="btn btn-primary" onClick={() => onNavigate('#/websites')}>
                Open Website Sandwiches <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="eyebrow">
              <Layers size={14} /> Multi-Repo Mashup · 11 Projects
            </div>
            <h3 style={{ fontSize: '1.35rem' }}>The Mini-Projects Sandwich Lab</h3>
            <p style={{ margin: 0, fontSize: '0.92rem' }}>
              <strong>DualSense Studio</strong>, <strong>Strabrata DB</strong>,{' '}
              <strong>Abra Tools</strong>, <strong>Paperplane</strong>, <strong>AbraQuizDabra</strong>,{' '}
              <strong>Haskell Music</strong>, <strong>TrayCharge</strong>, <strong>Orbit</strong>,{' '}
              <strong>Taskbra</strong>, <strong>Pedigree DB (FE+BE)</strong>, and{' '}
              <strong>White Icon Maker</strong>.
            </p>
            <div style={{ marginTop: 'auto' }}>
              <button className="btn btn-primary" onClick={() => onNavigate('#/lab')}>
                Open 11-Repo Sandwich Lab <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CV SECTION (PLACEHOLDER) */}
      <section className="container" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <UserCheck size={14} /> Curriculum Vitae
            </div>
            <h2 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)' }}>Background & Skills</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <a className="btn btn-sm" href={`mailto:${cvData.email}`}>
              <Mail size={14} /> {cvData.email}
            </a>
            <a className="btn btn-sm" href={`tel:${cvData.phone.replace(/\s+/g, '')}`}>
              <Phone size={14} /> {cvData.phone}
            </a>
          </div>
        </div>

        <div className="cv-grid">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <h3 style={{ marginBottom: '0.45rem' }}>Profile</h3>
              <p style={{ margin: 0 }}>{cvData.summary}</p>
            </div>

            <div>
              <h3 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <BookOpen size={17} color="#38bdf8" /> Published Scientific Papers
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {cvData.publishedPapers.map((paper, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.7rem 0.85rem',
                      borderRadius: 10,
                      background: 'rgba(56, 189, 248, 0.08)',
                      border: '1px solid rgba(56, 189, 248, 0.22)',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>
                      {paper.year}
                    </span>
                    <div style={{ fontSize: '0.9rem', color: '#f1f5f9', marginTop: '0.15rem' }}>
                      {paper.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ marginBottom: '0.75rem' }}>Work Experience</h3>
              {cvData.experience.map((exp, idx) => (
                <div key={idx} style={{ marginBottom: '1rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <strong>{exp.title}</strong>
                    <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8' }}>
                      {exp.period}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '0.45rem' }}>
                    {exp.org}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                    {exp.bullets.map((b, bi) => (
                      <li key={bi} style={{ marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div>
              <h3 style={{ marginBottom: '0.75rem' }}>Education</h3>
              {cvData.education.map((edu, idx) => (
                <div key={idx} style={{ marginBottom: '0.9rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <strong>{edu.title}</strong>
                    <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8' }}>
                      {edu.period}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#94a3b8' }}>{edu.org}</div>
                  {edu.details && (
                    <p style={{ margin: '0.3rem 0 0', fontSize: '0.88rem' }}>{edu.details}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h3 style={{ marginBottom: '0.85rem' }}>Quick Profile</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {cvData.highlights.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      paddingBottom: '0.65rem',
                      borderBottom:
                        i < cvData.highlights.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>
                      {h.label}
                    </div>
                    <div style={{ fontSize: '0.92rem', marginTop: '0.15rem' }}>{h.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '0.85rem' }}>Technical Stack</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cvData.skills.map((s) => (
                  <div key={s.group}>
                    <div
                      className="mono"
                      style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.45rem' }}
                    >
                      {s.group}
                    </div>
                    <div className="tag-list">
                      {s.items.map((item) => (
                        <span key={item} className="tag">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '0.85rem' }}>Languages</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.65rem' }}>
                {cvData.spokenLanguages.map((lang) => (
                  <div
                    key={lang.name}
                    style={{
                      padding: '0.6rem 0.75rem',
                      borderRadius: 10,
                      background: 'rgba(148, 163, 184, 0.08)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{lang.name}</div>
                    <div className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>
                      {lang.level}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
