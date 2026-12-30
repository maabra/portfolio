import React from 'react';
import { ArrowLeft, Globe } from 'lucide-react';
import SandwichExplorer from '../components/SandwichExplorer.jsx';
import { websiteSandwiches } from '../data/sandwichData.js';

export default function WebsitesPage({ onNavigate }) {
  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Websites · 3 Production Repos</span>
      </div>

      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Globe size={14} /> Exploded Sandwich Architecture
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>
            Client & Hospitality Websites
          </h1>
          <p style={{ maxWidth: 740, marginTop: '0.5rem' }}>
            Instead of static screenshots, each website is built as an interactive 4-layer sandwich:
            open any card to inspect the real problem solved, visual/i18n craft, custom static-site
            or enquiry engine, and zero-dependency hosting pipeline.
          </p>
        </div>
      </div>

      <SandwichExplorer items={websiteSandwiches} />
    </div>
  );
}
