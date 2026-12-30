import React from 'react';
import { ArrowLeft, Layers } from 'lucide-react';
import SandwichExplorer from '../components/SandwichExplorer.jsx';
import { miniProjectSandwiches } from '../data/sandwichData.js';

export default function MiniProjectsPage({ onNavigate }) {
  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Multi-Repo Mashup · 11 Projects (12 Repos)</span>
      </div>

      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Layers size={14} /> The Sandwich Bar · Slice by Slice
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>
            Mini-Projects & Systems Mashup
          </h1>
          <p style={{ maxWidth: 760, marginTop: '0.5rem' }}>
            Eleven distinct engineering projects — from a pure-Python MVCC database and Haskell
            genetic music composer to a 3D DualSense studio and full-stack Pedigree registry —
            deconstructed into 4 interactive sandwich slices each.
          </p>
        </div>
      </div>

      <SandwichExplorer items={miniProjectSandwiches} showCategories />
    </div>
  );
}
