import React, { useMemo, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const SUITS = ['♥', '♦', '♣', '♠'];
const LABELS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const fmtRank = (r) => LABELS[r] || String(r);
const isRed = (s) => s === '♥' || s === '♦';
const isAdjacent = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === 12;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mirrors SeededDealProvider.cs:
 * "Construct a legal removal path first, then fill it with a unique 52-card deck."
 */
function buildBackwardsDeal(seed) {
  const rng = mulberry32(seed);
  // 7-card mini pyramid: row 0 (0,1,2) covered by row 1 (3,4,5,6)
  const slots = [
    { id: 0, row: 0, blockedBy: [3, 4] },
    { id: 1, row: 0, blockedBy: [4, 5] },
    { id: 2, row: 0, blockedBy: [5, 6] },
    { id: 3, row: 1, blockedBy: [] },
    { id: 4, row: 1, blockedBy: [] },
    { id: 5, row: 1, blockedBy: [] },
    { id: 6, row: 1, blockedBy: [] },
  ];

  // Step 1: pick a legal removal order from uncovered slots
  const removed = new Set();
  const order = [];
  while (order.length < slots.length) {
    const free = slots.filter((s) => !removed.has(s.id) && s.blockedBy.every((b) => removed.has(b)));
    const pick = free[Math.floor(rng() * free.length)];
    removed.add(pick.id);
    order.push(pick.id);
  }

  // Step 2: assign adjacent ranks along that removal path so the hand is guaranteed winnable
  const startRank = 1 + Math.floor(rng() * 13);
  const startSuit = SUITS[Math.floor(rng() * 4)];
  const cardsBySlot = {};
  let currRank = startRank;
  const steps = [];

  order.forEach((slotId, idx) => {
    const dir = rng() > 0.5 ? 1 : -1;
    let nextRank = currRank + dir;
    if (nextRank < 1) nextRank = 13;
    if (nextRank > 13) nextRank = 1;
    const suit = SUITS[(idx + Math.floor(rng() * 4)) % 4];
    cardsBySlot[slotId] = { id: slotId, rank: nextRank, suit, cleared: false };
    steps.push({ slotId, rank: nextRank, suit, fromRank: currRank });
    currRank = nextRank;
  });

  const tableau = slots.map((s) => ({ ...s, ...cardsBySlot[s.id] }));
  const stock = [
    { rank: ((startRank + 3) % 13) + 1, suit: '♣' },
    { rank: ((startRank + 7) % 13) + 1, suit: '♦' },
    { rank: ((startRank + 10) % 13) + 1, suit: '♠' },
  ];

  return {
    tableau,
    stock,
    waste: { rank: startRank, suit: startSuit },
    steps,
  };
}

const SAVE_STEPS = [
  {
    id: 0,
    en: '1. Write new save to profile.json.tmp',
    hr: '1. Zapiši novo stanje u profile.json.tmp',
    survives: {
      en: 'profile.json (old valid save) is untouched. The half-written .tmp file is ignored on next launch.',
      hr: 'profile.json (stari ispravan zapis) ostaje netaknut. Polovična .tmp datoteka zanemaruje se pri sljedećem pokretanju.',
    },
  },
  {
    id: 1,
    en: '2. Validate existing profile.json and copy it to profile.json.bak',
    hr: '2. Provjeri postojeći profile.json i kopiraj ga u profile.json.bak',
    survives: {
      en: 'profile.json is still intact, and profile.json.tmp already holds the complete new save.',
      hr: 'profile.json je još uvijek čitav, a profile.json.tmp već sadrži cijeli novi zapis.',
    },
  },
  {
    id: 2,
    en: '3. Atomically replace profile.json with profile.json.tmp',
    hr: '3. Atomično zamijeni profile.json s profile.json.tmp',
    survives: {
      en: 'Either the old save (plus .bak) or the complete new save is on disk. Never a half-written JSON file.',
      hr: 'Na disku je ili stari zapis (uz .bak) ili potpuni novi zapis. Nikad polovična JSON datoteka.',
    },
  },
  {
    id: 3,
    en: '4. Play the coin and star reward animation',
    hr: '4. Pokreni animaciju novčića i zvjezdica',
    survives: {
      en: 'Rewards were already written in step 3. Closing the window mid-animation loses nothing.',
      hr: 'Nagrade su već spremljene u koraku 3. Zatvaranje prozora usred animacije ne gubi ništa.',
    },
  },
];

const COPY = {
  en: {
    back: 'Back to the pool',
    playLive: 'Play in the browser',
    repo: 'Open the source',
    title: 'Meadow Peaks',
    lead: 'A Tri-Peaks card game with 10,000 levels across 100 chapters, 128 formation families and a guide bird named Pip. It runs in the browser and as a standalone Windows program.',
    dealHeading: '1. Dealt backwards (SeededDealProvider.cs)',
    dealBody:
      'In SeededDealProvider.cs the comment states the whole trick: "Construct a legal removal path first, then fill it with a unique 52-card deck." Newer story levels also use StoryDealProvider.cs, so this exact generator applies to seeded deals. Change the seed, step through how the hand is built backwards, then play it.',
    seedLabel: 'Seed:',
    stepBtn: 'Place next card',
    revealAll: 'Finish deal and play',
    resetHand: 'Reset hand',
    drawStock: 'Draw from stock',
    clearedMsg: 'Hand cleared. That path existed before the first card was dealt.',
    coverHeading: '2. What is covered? (TriPeaksRules.cs)',
    coverBody:
      'On flat pyramids, checking whether another card sits one row lower and within distance < 0.6f works. On fans and rotated formations that guess fails, so the layout lists covering cards explicitly in BlockedBy. Also, Ace and King are neighbours (Math.Abs(a - b) == 12).',
    ruleNaive: 'Row + distance (< 0.6f)',
    ruleExplicit: 'Explicit BlockedBy list',
    plugHeading: '3. Pull the plug (JsonProfileStore.cs)',
    plugBody:
      'Saving writes a temporary file first, copies the previous save to .bak only if it validates, then swaps the files before any reward animation starts. Pick a step and pull the plug to see what survives.',
    pullBtn: 'Pull the plug at this step',
    parityHeading: '4. Two languages, one rule book',
    parityBody:
      'The core rules exist in C# (MeadowPeaks.Core) and in the browser JavaScript port. Both run the same test hands and must return the same result. On Windows, DesktopGameWindow.cs hosts the interface inside WebView2 and serves the files straight from memory without starting a local web server.',
  },
  hr: {
    back: 'Natrag na bazen',
    playLive: 'Igraj u pregledniku',
    repo: 'Otvori izvorni kod',
    title: 'Meadow Peaks',
    lead: 'Kartaška igra Tri-Peaks s 10.000 razina kroz 100 poglavlja, 128 oblika rasporeda i pticom vodičem Pip. Radi u pregledniku i kao samostalni Windows program.',
    dealHeading: '1. Dijeljenje unatrag (SeededDealProvider.cs)',
    dealBody:
      'Komentar u SeededDealProvider.cs sažima cijeli trik: „Construct a legal removal path first, then fill it with a unique 52-card deck.“ Novije razine koriste i StoryDealProvider.cs. Promijeni seed, prođi korak po korak kako se ruka slaže unatrag, a zatim je odigraj.',
    seedLabel: 'Seed:',
    stepBtn: 'Postavi sljedeću kartu',
    revealAll: 'Završi dijeljenje i igraj',
    resetHand: 'Resetiraj ruku',
    drawStock: 'Izvuci iz špila',
    clearedMsg: 'Ruka je očišćena. Taj je put postojao prije nego je prva karta podijeljena.',
    coverHeading: '2. Što je pokriveno? (TriPeaksRules.cs)',
    coverBody:
      'Na običnim piramidama provjera reda i udaljenosti (< 0.6f) radi. Na lepezama i zakrenutim rasporedima ta procjena griješi, pa raspored sam navodi pokrivajuće karte u polju BlockedBy. Također, as i kralj su susjedi (Math.Abs(a - b) == 12).',
    ruleNaive: 'Red + udaljenost (< 0.6f)',
    ruleExplicit: 'Eksplicitni popis BlockedBy',
    plugHeading: '3. Izvuci utikač (JsonProfileStore.cs)',
    plugBody:
      'Spremanje prvo zapisuje privremenu datoteku, kopira stari zapis u .bak samo ako je ispravan, a zatim zamjenjuje datoteke prije početka animacije nagrada. Odaberi korak i prekini struju da vidiš što preživljava.',
    pullBtn: 'Prekini struju na ovom koraku',
    parityHeading: '4. Dva jezika, ista pravila',
    parityBody:
      'Pravila postoje u C# kodu (MeadowPeaks.Core) i u JavaScript verziji za preglednik. Isti testni rasporedi prolaze kroz obje verzije i moraju dati isti ishod. Na Windowsu DesktopGameWindow.cs pokreće sučelje unutar WebView2 i poslužuje datoteke izravno iz memorije bez lokalnog web poslužitelja.',
  },
};

export default function SolitaireProject({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const [seed, setSeed] = useState(42);
  const initialDeal = useMemo(() => buildBackwardsDeal(seed), [seed]);
  const [revealCount, setRevealCount] = useState(7);
  const [tableau, setTableau] = useState(initialDeal.tableau);
  const [stock, setStock] = useState(initialDeal.stock);
  const [waste, setWaste] = useState(initialDeal.waste);

  const [useExplicitBlocked, setUseExplicitBlocked] = useState(true);
  const [plugStep, setPlugStep] = useState(2);
  const [pulled, setPulled] = useState(false);

  const applyNewSeed = (nextSeed) => {
    const clean = Math.max(1, Math.min(9999, Number(nextSeed) || 1));
    setSeed(clean);
    const d = buildBackwardsDeal(clean);
    setTableau(d.tableau);
    setStock(d.stock);
    setWaste(d.waste);
    setRevealCount(1);
  };

  const resetCurrentHand = () => {
    const d = buildBackwardsDeal(seed);
    setTableau(d.tableau);
    setStock(d.stock);
    setWaste(d.waste);
    setRevealCount(7);
  };

  const isFree = (card) => card.blockedBy.every((bid) => tableau.find((c) => c.id === bid)?.cleared);

  const playCard = (id) => {
    if (revealCount < 7) return;
    const card = tableau.find((c) => c.id === id);
    if (!card || card.cleared || !isFree(card)) return;
    if (!isAdjacent(card.rank, waste.rank)) return;
    setTableau((prev) => prev.map((c) => (c.id === id ? { ...c, cleared: true } : c)));
    setWaste({ rank: card.rank, suit: card.suit });
  };

  const drawFromStock = () => {
    if (stock.length === 0) return;
    setWaste(stock[0]);
    setStock(stock.slice(1));
  };

  const visibleSlotIds = new Set(initialDeal.steps.slice(0, revealCount).map((s) => s.slotId));
  const clearedAll = tableau.every((c) => c.cleared);

  return (
    <div style={{ backgroundColor: 'var(--ink)', color: 'var(--tile)', minHeight: '100vh' }} className="on-dark">
      {/* Card room header */}
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '1.5rem 1.25rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <button type="button" className="pool-action-btn" onClick={() => onNavigate('#/')}>
            {t.back}
          </button>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <a
              href="https://maabra.github.io/solitaire-tri-peaks-unlimited/"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--butter)', fontWeight: 700 }}
            >
              {t.playLive}
            </a>
            <a
              href="https://github.com/maabra/solitaire-tri-peaks-unlimited"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--mint)', fontWeight: 700 }}
            >
              {t.repo}
            </a>
          </div>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--tile)' }}>
          {t.title}
        </h1>
        <p style={{ color: 'var(--tile)', marginTop: '0.5rem', marginBottom: 0 }}>{t.lead}</p>
      </div>

      {/* ONE LIT CARD TABLE */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '1rem 1.25rem 2.5rem' }}>
        <div
          style={{
            backgroundColor: 'var(--pool)',
            border: '4px solid var(--butter)',
            padding: '1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1.65rem', color: 'var(--butter)', marginBottom: '0.45rem' }}>
            {t.dealHeading}
          </h2>
          <p style={{ color: 'var(--tile)', marginBottom: '1rem' }}>{t.dealBody}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginBottom: '1.25rem' }}>
            <label htmlFor="deal-seed" style={{ fontWeight: 700 }}>
              {t.seedLabel}
            </label>
            <input
              id="deal-seed"
              type="number"
              value={seed}
              onChange={(e) => applyNewSeed(e.target.value)}
              className="code-val"
              style={{ width: 90, padding: '0.3rem 0.5rem', background: 'var(--ink)', color: 'var(--tile)', border: '2px solid var(--mint)' }}
            />
            <button
              type="button"
              className="pool-action-btn"
              onClick={() => setRevealCount((c) => Math.min(7, c + 1))}
              disabled={revealCount >= 7}
            >
              {t.stepBtn} ({revealCount}/7)
            </button>
            <button
              type="button"
              onClick={resetCurrentHand}
              style={{ background: 'var(--ink)', color: 'var(--tile)', border: '2px solid var(--mint)', padding: '0.4rem 0.75rem', fontWeight: 700 }}
            >
              {revealCount < 7 ? t.revealAll : t.resetHand}
            </button>
          </div>

          {/* Pyramid on the baize table */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0' }}>
            {[0, 1].map((row) => (
              <div key={row} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {tableau
                  .filter((c) => c.row === row)
                  .map((card) => {
                    const placed = visibleSlotIds.has(card.id);
                    const unlocked = isFree(card);
                    const playable = revealCount === 7 && !card.cleared && unlocked && isAdjacent(card.rank, waste.rank);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => playCard(card.id)}
                        disabled={!placed || card.cleared || !unlocked}
                        style={{
                          width: 72,
                          height: 102,
                          border: playable ? '3px solid var(--butter)' : '2px solid var(--ink)',
                          background: !placed
                            ? 'rgba(16, 32, 31, 0.45)'
                            : card.cleared
                            ? 'transparent'
                            : unlocked || revealCount < 7
                            ? 'var(--tile)'
                            : 'var(--ink)',
                          color: isRed(card.suit) ? 'var(--lacquer)' : 'var(--ink)',
                          opacity: card.cleared ? 0.15 : 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '1.35rem',
                        }}
                      >
                        {placed && !card.cleared ? (
                          unlocked || revealCount < 7 ? (
                            <>
                              <span>{fmtRank(card.rank)}</span>
                              <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{card.suit}</span>
                            </>
                          ) : (
                            <span style={{ color: 'var(--mint)', fontSize: '0.9rem' }}>BACK</span>
                          )
                        ) : null}
                      </button>
                    );
                  })}
              </div>
            ))}

            {/* Stock and Waste */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
              <button
                type="button"
                onClick={drawFromStock}
                disabled={stock.length === 0 || revealCount < 7}
                style={{
                  width: 76,
                  height: 104,
                  background: 'var(--ink)',
                  color: 'var(--mint)',
                  border: '2px solid var(--mint)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}
              >
                {t.drawStock} ({stock.length})
              </button>

              <div
                style={{
                  width: 76,
                  height: 104,
                  background: 'var(--tile)',
                  color: isRed(waste.suit) ? 'var(--lacquer)' : 'var(--ink)',
                  border: '3px solid var(--butter)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.45rem',
                }}
              >
                <span>{fmtRank(waste.rank)}</span>
                <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{waste.suit}</span>
              </div>
            </div>

            {clearedAll && (
              <div style={{ marginTop: '0.5rem', color: 'var(--butter)', fontWeight: 700 }}>
                {t.clearedMsg}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="handrail" aria-hidden="true">
        <span className="handrail-bar" />
        <span className="handrail-bar" />
        <span className="handrail-bar" />
      </div>

      {/* 2. COVERING RULES + 3. PULL THE PLUG + 4. TWO LANGUAGES */}
      <div style={{ backgroundColor: 'var(--tile)', color: 'var(--ink)', padding: '2.5rem 1.25rem 3.5rem' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.75rem' }}>
          {/* Covered fan formation */}
          <div style={{ border: '2px solid var(--ink)', padding: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--pool)', marginBottom: '0.5rem' }}>{t.coverHeading}</h2>
            <p style={{ fontSize: '0.94rem' }}>{t.coverBody}</p>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() => setUseExplicitBlocked(false)}
                style={{
                  background: !useExplicitBlocked ? 'var(--lacquer)' : 'var(--tile)',
                  color: !useExplicitBlocked ? 'var(--tile)' : 'var(--ink)',
                  border: '2px solid var(--ink)',
                  padding: '0.3rem 0.65rem',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                }}
              >
                {t.ruleNaive}
              </button>
              <button
                type="button"
                onClick={() => setUseExplicitBlocked(true)}
                style={{
                  background: useExplicitBlocked ? 'var(--pool)' : 'var(--tile)',
                  color: useExplicitBlocked ? 'var(--tile)' : 'var(--ink)',
                  border: '2px solid var(--ink)',
                  padding: '0.3rem 0.65rem',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                }}
              >
                {t.ruleExplicit}
              </button>
            </div>

            <svg viewBox="0 0 320 150" style={{ width: '100%', maxWidth: 320, height: 'auto', background: '#10201F', display: 'block' }} role="img" aria-label="Rotated fan card overlap diagram">
              <g transform="translate(88, 78) rotate(-22)">
                <rect x="-26" y="-38" width="52" height="76" fill="#DCEAE0" stroke={useExplicitBlocked ? '#A82C20' : '#86CFAE'} strokeWidth="3" />
                <text x="0" y="6" textAnchor="middle" fill="#10201F" fontSize="14" fontWeight="700">A♥</text>
              </g>
              <g transform="translate(142, 72) rotate(12)">
                <rect x="-26" y="-38" width="52" height="76" fill="#DCEAE0" stroke="#F2C53D" strokeWidth="3" />
                <text x="0" y="6" textAnchor="middle" fill="#A82C20" fontSize="14" fontWeight="700">K♦</text>
              </g>
              <text x="16" y="138" fill="#DCEAE0" fontSize="12" fontFamily="Courier Prime, monospace">
                {useExplicitBlocked
                  ? 'BlockedBy: A♥ is blocked by K♦ (correct)'
                  : 'row+dist < 0.6f: A♥ marked FREE (wrong)'}
              </text>
            </svg>
          </div>

          {/* Pull the plug atomic save */}
          <div style={{ border: '2px solid var(--ink)', padding: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--pool)', marginBottom: '0.5rem' }}>{t.plugHeading}</h2>
            <p style={{ fontSize: '0.94rem' }}>{t.plugBody}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.85rem' }}>
              {SAVE_STEPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setPlugStep(st.id);
                    setPulled(false);
                  }}
                  style={{
                    textAlign: 'left',
                    background: plugStep === st.id ? 'var(--butter)' : 'var(--tile)',
                    color: 'var(--ink)',
                    border: '2px solid var(--ink)',
                    padding: '0.35rem 0.6rem',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  {st[lang]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPulled(true)}
              style={{ background: 'var(--lacquer)', color: 'var(--tile)', border: '2px solid var(--ink)', padding: '0.4rem 0.8rem', fontWeight: 700 }}
            >
              {t.pullBtn}
            </button>
            {pulled && (
              <p style={{ marginTop: '0.75rem', marginBottom: 0, padding: '0.65rem', background: 'var(--ink)', color: 'var(--tile)', fontSize: '0.88rem' }}>
                {SAVE_STEPS[plugStep].survives[lang]}
              </p>
            )}
          </div>

          {/* Two languages, one rule book */}
          <div style={{ border: '2px solid var(--ink)', padding: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--pool)', marginBottom: '0.5rem' }}>{t.parityHeading}</h2>
            <p style={{ fontSize: '0.94rem' }}>{t.parityBody}</p>
            <pre
              className="code-val"
              style={{
                background: 'var(--ink)',
                color: 'var(--mint)',
                padding: '0.75rem',
                fontSize: '0.78rem',
                overflowX: 'auto',
                margin: 0,
              }}
            >
{`// TriPeaksRules.cs
public static bool IsAdjacent(int a, int b)
{
    int diff = Math.Abs(a - b);
    return diff == 1 || diff == 12;
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
