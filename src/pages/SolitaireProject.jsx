import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, RotateCcw, ShieldCheck, Sparkles, Undo2 } from 'lucide-react';

const SUITS = ['♥', '♦', '♣', '♠'];
const LABELS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const rankLabel = (r) => LABELS[r] || String(r);
const isRed = (s) => s === '♥' || s === '♦';
const isAdjacent = (a, b) => Math.abs(a - b) === 1 || (a === 1 && b === 13) || (a === 13 && b === 1);

function createInitialBoard() {
  // 9-card playable mini Tri-Peaks pyramid + stock pile
  const tableau = [
    { id: 0, rank: 7, suit: '♥', row: 0, blockedBy: [3, 4], cleared: false },
    { id: 1, rank: 5, suit: '♠', row: 0, blockedBy: [4, 5], cleared: false },
    { id: 2, rank: 9, suit: '♦', row: 0, blockedBy: [5, 6], cleared: false },
    { id: 3, rank: 6, suit: '♣', row: 1, blockedBy: [], cleared: false },
    { id: 4, rank: 8, suit: '♦', row: 1, blockedBy: [], cleared: false },
    { id: 5, rank: 4, suit: '♥', row: 1, blockedBy: [], cleared: false },
    { id: 6, rank: 10, suit: '♠', row: 1, blockedBy: [], cleared: false },
  ];
  const stock = [
    { rank: 11, suit: '♥' },
    { rank: 3, suit: '♣' },
    { rank: 8, suit: '♠' },
    { rank: 5, suit: '♦' },
    { rank: 12, suit: '♠' },
  ];
  return { tableau, stock, waste: { rank: 7, suit: '♣' }, streak: 0, history: [] };
}

const CSHARP_FEATURES = [
  {
    file: 'DesktopGameWindow.cs + DesktopProfileBridge.cs',
    title: 'Dual-Runtime C# (.NET + WebView2) & Browser Parity',
    body: 'Meadow Peaks runs natively as a self-contained Windows .exe bundling .NET & WebView2 offline, AND as a zero-install static web build — sharing deterministic rules and exportable JSON save profiles between both.',
    snippet: `// DesktopProfileBridge.cs — deterministic save handoff
public SaveMigrationResult ImportProfile(string json)
{
    var parsed = ProfileValidator.ParseOrThrow(json);
    return SaveMigrator.UpgradePreservingProgress(parsed);
}`,
  },
  {
    file: 'MeadowPeaks.Core / Save Migration',
    title: 'Bulletproof 10,000-Level Save Migration & Stale-Tab Guard',
    body: 'Upgrading campaigns never wipes coins, hearts, or helpers. Retired level records archive cleanly into exported backups, unfinished hands past level 10,000 continue as endless boards, and stale-tab checks prevent overwriting newer progress.',
    snippet: `// Core rule: reject corrupt saves, preserve earned art
if (save.Level > 10_000 && save.HasUnfinishedHand)
    return BoardMode.EndlessContinuation(save.ActiveBoard);`,
  },
  {
    file: 'GameWindow.Animation.cs + Composition.cs',
    title: 'Fixed 1280×720 Illustrated Frame & Motion Craft',
    body: 'Instead of crushing typography on small viewports, the illustrated meadow occupies a crisp 1280×720 frame centered over blurred scenery. Cards arc along Bézier paths, flip, and sparkle into the waste — with full Reduced Motion support.',
    snippet: `// Card flight interpolation with accessibility toggle
float t = settings.ReducedMotion ? 1f : EaseOutCubic(elapsed / duration);
card.Position = QuadraticBezier(start, peakControl, wasteSlot, t);`,
  },
  {
    file: 'GameWindow.Journal.cs + GameWindow.Wheel.cs',
    title: 'Offline Meta-Game Loops — Zero Ads, Zero Tracking',
    body: 'Daily Picnic, Gem Garden, Bingo, Treasure Trail, and Regatta with offline CPU crews give full cozy-game progression with zero cookies, zero accounts, and 100% local player ownership.',
    snippet: `// Deterministic offline Regatta CPU rivals
var rivalScore = RegattaCpuCrew.Advance(seed, chapterId, elapsedDays);`,
  },
];

export default function SolitaireProject({ onNavigate }) {
  const [game, setGame] = useState(createInitialBoard);
  const [activeFeature, setActiveFeature] = useState(0);

  const isUnlocked = (card, tableau) =>
    card.blockedBy.every((bid) => tableau.find((c) => c.id === bid)?.cleared);

  const playCard = (cardId) => {
    setGame((prev) => {
      const card = prev.tableau.find((c) => c.id === cardId);
      if (!card || card.cleared || !isUnlocked(card, prev.tableau)) return prev;
      if (!isAdjacent(card.rank, prev.waste.rank)) return prev;

      const nextTableau = prev.tableau.map((c) => (c.id === cardId ? { ...c, cleared: true } : c));
      return {
        tableau: nextTableau,
        stock: prev.stock,
        waste: { rank: card.rank, suit: card.suit },
        streak: prev.streak + 1,
        history: [...prev.history, { tableau: prev.tableau, stock: prev.stock, waste: prev.waste, streak: prev.streak }],
      };
    });
  };

  const drawStock = () => {
    setGame((prev) => {
      if (prev.stock.length === 0) return prev;
      const [next, ...rest] = prev.stock;
      return {
        tableau: prev.tableau,
        stock: rest,
        waste: next,
        streak: 0,
        history: [...prev.history, { tableau: prev.tableau, stock: prev.stock, waste: prev.waste, streak: prev.streak }],
      };
    });
  };

  const undo = () => {
    setGame((prev) => {
      if (prev.history.length === 0) return prev;
      const last = prev.history[prev.history.length - 1];
      return { ...last, history: prev.history.slice(0, -1) };
    });
  };

  const clearedCount = game.tableau.filter((c) => c.cleared).length;
  const won = clearedCount === game.tableau.length;

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button className="btn btn-sm" onClick={() => onNavigate('#/')}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="pill">Project 03 · C# (.NET + WebView2) & JS</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
          <a
            className="btn btn-sm btn-primary"
            href="https://maabra.github.io/solitaire-tri-peaks-unlimited/"
            target="_blank"
            rel="noreferrer"
          >
            Play Live <ExternalLink size={14} />
          </a>
          <a
            className="btn btn-sm"
            href="https://github.com/maabra/solitaire-tri-peaks-unlimited"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> Meadow Peaks · Care to Detail
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.75rem)' }}>Solitaire Story — Meadow Peaks</h1>
          <p style={{ maxWidth: 740, marginTop: '0.5rem' }}>
            A cozy Tri-Peaks solitaire journey engineered in C# and JavaScript with 10,000+ levels,
            illustrated villages, offline CPU Regatta crews, and defensive save-data engineering.
          </p>
        </div>
      </div>

      {/* INTERACTIVE MINI TRI-PEAKS BOARD */}
      <div
        className="card"
        style={{
          marginBottom: '1.75rem',
          background: 'linear-gradient(160deg, rgba(20, 83, 45, 0.45), rgba(15, 23, 42, 0.92))',
          borderColor: 'rgba(251, 191, 36, 0.3)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.1rem',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>Interactive Mini Tri-Peaks Demo</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem' }}>
              Click any uncovered card that is <strong>±1 rank</strong> from the active waste card
              (Ace wraps with King).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span className="pill warn">Streak: {game.streak}×</span>
            <button className="btn btn-sm" onClick={undo} disabled={game.history.length === 0}>
              <Undo2 size={14} /> Undo
            </button>
            <button className="btn btn-sm" onClick={() => setGame(createInitialBoard())}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Pyramid rows */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem', padding: '0.5rem 0 1.25rem' }}>
          {[0, 1].map((row) => (
            <div key={row} style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {game.tableau
                .filter((c) => c.row === row)
                .map((card) => {
                  const unlocked = isUnlocked(card, game.tableau);
                  const playable = unlocked && !card.cleared && isAdjacent(card.rank, game.waste.rank);
                  return (
                    <button
                      key={card.id}
                      onClick={() => playCard(card.id)}
                      disabled={card.cleared || !unlocked}
                      style={{
                        width: 68,
                        height: 96,
                        borderRadius: 10,
                        border: playable ? '2px solid #fbbf24' : '2px solid rgba(148,163,184,0.3)',
                        background: card.cleared
                          ? 'rgba(255,255,255,0.03)'
                          : unlocked
                          ? '#fdf6e3'
                          : '#14532d',
                        color: card.cleared ? 'transparent' : isRed(card.suit) ? '#dc2626' : '#0f172a',
                        opacity: card.cleared ? 0.2 : 1,
                        transform: playable ? 'translateY(-4px)' : 'none',
                        boxShadow: playable ? '0 0 18px rgba(251, 191, 36, 0.45)' : '0 6px 14px rgba(0,0,0,0.35)',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '1.25rem',
                      }}
                    >
                      {!card.cleared && unlocked ? (
                        <>
                          <span>{rankLabel(card.rank)}</span>
                          <span style={{ fontSize: '1.35rem', lineHeight: 1 }}>{card.suit}</span>
                        </>
                      ) : !card.cleared ? (
                        <span style={{ color: '#fde68a', fontSize: '1.4rem' }}>✦</span>
                      ) : null}
                    </button>
                  );
                })}
            </div>
          ))}

          {/* Stock & Waste */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.85rem' }}>
            <button
              onClick={drawStock}
              disabled={game.stock.length === 0}
              style={{
                width: 72,
                height: 100,
                borderRadius: 10,
                background: game.stock.length > 0 ? '#14532d' : 'rgba(255,255,255,0.05)',
                border: '2px solid #fbbf24',
                color: '#fde68a',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              {game.stock.length > 0 ? `STOCK (${game.stock.length})` : 'EMPTY'}
            </button>

            <div
              style={{
                width: 76,
                height: 104,
                borderRadius: 10,
                background: '#fdf6e3',
                border: '3px solid #38bdf8',
                color: isRed(game.waste.suit) ? '#dc2626' : '#0f172a',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.4rem',
                boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
              }}
            >
              <span>{rankLabel(game.waste.rank)}</span>
              <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{game.waste.suit}</span>
            </div>
          </div>

          {won && (
            <div className="pill success" style={{ marginTop: '0.5rem' }}>
              Board Cleared! Peak Streak: {game.streak}× — Nice play!
            </div>
          )}
        </div>
      </div>

      {/* 4 C# ARCHITECTURE & CARE-TO-DETAIL FEATURES */}
      <div className="section-header" style={{ marginBottom: '1rem' }}>
        <div>
          <div className="eyebrow">
            <ShieldCheck size={14} /> Inside the C# Codebase
          </div>
          <h2 style={{ fontSize: '1.4rem' }}>4 Engineering & Craft Highlights</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.15rem' }}>
        {CSHARP_FEATURES.map((feat, idx) => (
          <div
            key={feat.title}
            className="card"
            onClick={() => setActiveFeature(idx)}
            style={{
              cursor: 'pointer',
              borderColor: activeFeature === idx ? 'rgba(251, 191, 36, 0.5)' : 'var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            <span className="mono" style={{ fontSize: '0.73rem', color: '#fbbf24' }}>
              {feat.file}
            </span>
            <h3 style={{ fontSize: '1.1rem' }}>{feat.title}</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>{feat.body}</p>
            <pre
              style={{
                margin: 'auto 0 0',
                padding: '0.7rem',
                borderRadius: 10,
                background: '#050811',
                border: '1px solid var(--border)',
                fontSize: '0.74rem',
                color: '#a7f3d0',
                overflowX: 'auto',
              }}
            >
              {feat.snippet}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
