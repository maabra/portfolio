import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Layers } from 'lucide-react';

function SandwichCard({ item, forceOpen }) {
  const [localOpen, setLocalOpen] = useState(false);
  const [activeSlice, setActiveSlice] = useState(0);

  const isOpen = forceOpen !== null ? forceOpen : localOpen;
  const layer = item.layers[activeSlice] || item.layers[0];

  return (
    <div className={`sandwich-card ${isOpen ? 'open' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div>
          <span className="pill" style={{ marginBottom: '0.45rem' }}>
            {item.category}
          </span>
          <h3 style={{ fontSize: '1.22rem' }}>{item.name}</h3>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem' }}>{item.tagline}</p>
        </div>
        <button
          className={`btn btn-sm ${isOpen ? 'btn-primary' : ''}`}
          onClick={() => setLocalOpen((o) => !o)}
          style={{ flexShrink: 0 }}
        >
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {isOpen ? 'Stack' : 'Open'}
        </button>
      </div>

      {/* 3D ISOMETRIC EXPLODED SANDWICH */}
      <div
        className="sandwich-stage"
        onClick={() => {
          if (!isOpen) setLocalOpen(true);
        }}
        title={isOpen ? 'Click any slice to inspect' : 'Click to open sandwich layers'}
      >
        <div className="sandwich-stack">
          {item.layers.map((slice, idx) => {
            // Top bun is index 0 (highest Z), bottom bun is index 3 (lowest Z)
            const reverseIdx = item.layers.length - 1 - idx;
            const zGap = isOpen ? 56 : 16;
            const zOffset = reverseIdx * zGap - (isOpen ? 65 : 18);
            const selected = isOpen && activeSlice === idx;

            return (
              <div
                key={slice.slice}
                className={`sandwich-slice ${selected ? 'selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setLocalOpen(true);
                  setActiveSlice(idx);
                }}
                style={{
                  transform: `translateZ(${zOffset}px) ${selected ? 'translateX(14px)' : ''}`,
                  background: `linear-gradient(135deg, ${slice.color}dd, ${slice.color}88)`,
                  zIndex: item.layers.length - idx,
                }}
              >
                <span style={{ fontSize: '0.62rem', opacity: 0.9, textTransform: 'uppercase' }}>
                  Layer {idx + 1} · {slice.badge}
                </span>
                <span style={{ marginTop: 2 }}>{slice.slice.split('·')[0].trim()}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SLICE SELECTOR PILLS WHEN OPEN */}
      {isOpen && (
        <div className="slice-inspector">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
            {item.layers.map((slice, idx) => (
              <button
                key={slice.slice}
                onClick={() => setActiveSlice(idx)}
                className="btn btn-sm"
                style={{
                  fontSize: '0.72rem',
                  padding: '0.28rem 0.55rem',
                  borderColor: activeSlice === idx ? slice.color : 'var(--border)',
                  background: activeSlice === idx ? `${slice.color}28` : 'transparent',
                }}
              >
                L{idx + 1}: {slice.badge}
              </button>
            ))}
          </div>

          <div className="mono" style={{ fontSize: '0.75rem', color: layer.color, marginBottom: '0.3rem' }}>
            {layer.slice}
          </div>
          <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: '#e2e8f0' }}>{layer.summary}</p>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', color: '#cbd5e1', fontSize: '0.83rem', lineHeight: 1.55 }}>
            {layer.details.map((d, di) => (
              <li key={di} style={{ marginBottom: '0.25rem' }}>
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* STACK TAGS & REPO LINKS */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <div className="tag-list">
          {item.stack.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a className="btn btn-sm" href={item.repo} target="_blank" rel="noreferrer">
            GitHub <ExternalLink size={13} />
          </a>
          {item.secondaryRepo && (
            <a className="btn btn-sm" href={item.secondaryRepo} target="_blank" rel="noreferrer">
              Backend Repo <ExternalLink size={13} />
            </a>
          )}
          {item.liveUrl && (
            <a className="btn btn-sm btn-primary" href={item.liveUrl} target="_blank" rel="noreferrer">
              Live Site <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SandwichExplorer({ items, showCategories = false }) {
  const [category, setCategory] = useState('All');
  const [forceOpen, setForceOpen] = useState(null);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}
      >
        {showCategories ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <span className="pill">
            <Layers size={13} /> Click any sandwich to slice open its architecture
          </span>
        )}

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button className="btn btn-sm" onClick={() => setForceOpen(true)}>
            Explode All
          </button>
          <button className="btn btn-sm" onClick={() => setForceOpen(false)}>
            Stack All
          </button>
        </div>
      </div>

      <div className="sandwich-grid">
        {filtered.map((item) => (
          <SandwichCard key={item.id} item={item} forceOpen={forceOpen} />
        ))}
      </div>
    </div>
  );
}
