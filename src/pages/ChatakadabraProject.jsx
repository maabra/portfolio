import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const STATIONS = [
  {
    id: 'frontend',
    label: 'frontend :3000',
    kind: 'React',
    env: 'REACT_APP_API_BACKENDS=http://localhost:8001,http://localhost:8002,http://localhost:8003',
    role: { en: 'Windows 95 client. Picks a random backend per request.', hr: 'Windows 95 sučelje. Za svaki zahtjev bira nasumični backend.' },
  },
  {
    id: 'b1',
    label: 'backend-1 :8001',
    kind: 'FastAPI',
    env: 'DYNAMO_ENDPOINT=http://dynamodb-local:8000 | DYNAMO_ENDPOINT_SECONDARY=http://dynamodb-local-2:8000',
    role: { en: 'Stateless FastAPI node with local messages_by_room cache.', hr: 'FastAPI čvor bez dijeljenog stanja uz lokalnu mapu messages_by_room.' },
  },
  {
    id: 'b2',
    label: 'backend-2 :8002',
    kind: 'FastAPI',
    env: 'DYNAMO_ENDPOINT=http://dynamodb-local:8000 | DYNAMO_ENDPOINT_SECONDARY=http://dynamodb-local-2:8000',
    role: { en: 'Second identical FastAPI instance.', hr: 'Druga identična FastAPI instanca.' },
  },
  {
    id: 'b3',
    label: 'backend-3 :8003',
    kind: 'FastAPI',
    env: 'DYNAMO_ENDPOINT=http://dynamodb-local:8000 | DYNAMO_ENDPOINT_SECONDARY=http://dynamodb-local-2:8000',
    role: { en: 'Third identical FastAPI instance.', hr: 'Treća identična FastAPI instanca.' },
  },
  {
    id: 'db1',
    label: 'dynamodb-local :8000',
    kind: 'Primary DB',
    env: '-jar DynamoDBLocal.jar -sharedDb -inMemory',
    role: { en: 'Primary store. All consistent reads and required writes hit this node.', hr: 'Primarna baza. Sva konzistentna čitanja i obavezni upisi idu ovdje.' },
  },
  {
    id: 'db2',
    label: 'dynamodb-local-2 :8004',
    kind: 'Secondary DB',
    env: '-jar DynamoDBLocal.jar -sharedDb -inMemory',
    role: { en: 'Best-effort copy wrapped in try/except. Never used for reads or failover.', hr: 'Kopija unutar try/except bloka. Ne koristi se za čitanje ni za failover.' },
  },
];

const BOOT_LINES = [
  { stage: 1, line: '[+] Running 6/6  Network chatakadabra_default  Created' },
  { stage: 1, line: 'Container dynamodb-local-1    Started (port 8000, inMemory)' },
  { stage: 1, line: 'Container dynamodb-local-2-1  Started (port 8004, inMemory)' },
  { stage: 2, line: 'Container backend-1-1         Started (port 8001 -> db1 + db2)' },
  { stage: 2, line: 'Container backend-2-1         Started (port 8002 -> db1 + db2)' },
  { stage: 2, line: 'Container backend-3-1         Started (port 8003 -> db1 + db2)' },
  { stage: 3, line: 'Container frontend-1          Started (port 3000 -> 8001,8002,8003)' },
];

const RND_TEXTS = [
  'test 1',
  'radi li baza?',
  'poruka s drugog porta',
  'win95 prozor',
  'ping',
  'spam provjera',
  'novi zapis',
  'isti ms?',
];

const COPY = {
  en: {
    back: 'Back to the pool',
    repo: 'Open the source',
    title: 'Chatakadabra',
    lead: 'A distributed systems course project: one Windows 95 React frontend, three FastAPI backends and two DynamoDB Local instances wired together in Docker Compose. This page is a browser simulation, because GitHub Pages cannot run the servers.',
    setupHeading: '1. Setting it up (docker compose up --build)',
    stepBoot: 'Advance boot step',
    resetBoot: 'Reset boot',
    switchHeading: '2. The switchboard (toggle any server or database)',
    switchHint: 'Click a station to inspect its environment variables, or use the switch below it to cut its power.',
    sendHeading: '3. Sending a message and watching what breaks',
    reopenRoom: 'Reopen room on Monitor 2',
    spamBtn: 'Spam 10 RND',
    sendBtn: 'Send',
    monitor1: 'Monitor 1 (Matej)',
    monitor2: 'Monitor 2 (Other browser, loads only when room is reopened)',
    traceHeading: 'Last request trace (actual JSON payload)',
    honestyHeading: 'What is missing (and how the code actually behaves)',
    honestyPoints: [
      'Login hashes the username ("maltene RNG" in the comment) to pick a backend and hands back a plain numeric ID. There is no authentication, no JWT and no session security.',
      'There are no WebSockets or push updates. Monitor 2 only sees new messages when the user opens the room again, because App.js fetches messages on room selection.',
      'Database 2 is a best-effort copy inside try/except. If database 2 goes down, writes still succeed, and when it comes back up it never catches up on missed messages.',
      'If database 1 goes down, sending and reading fail completely. Nothing fails over to database 2.',
      'If one backend goes down and pickRandomBackend selects it, api.js does not retry another backend and App.js has an empty catch block, so the message silently never appears.',
      'Spam 10 RND fires requests concurrently. Two messages landing in the same room within the same millisecond get the same ID.',
    ],
    failoverFix:
      'For real failover this would need a health-checked load balancer (or retry loop in api.js), a primary/replica promotion mechanism with catch-up log replay, UUIDs instead of millisecond clocks, and WebSockets or polling.',
  },
  hr: {
    back: 'Natrag na bazen',
    repo: 'Otvori izvorni kod',
    title: 'Chatakadabra',
    lead: 'Projekt za kolegij Raspoređeni sustavi: jedan Windows 95 React frontend, tri FastAPI backenda i dvije DynamoDB Local baze povezane kroz Docker Compose. Ovo na stranici je simulacija u pregledniku jer GitHub Pages ne može pokretati poslužitelje.',
    setupHeading: '1. Pokretanje sustava (docker compose up --build)',
    stepBoot: 'Sljedeći korak pokretanja',
    resetBoot: 'Ispočetka',
    switchHeading: '2. Telefonska centrala (isključi bilo koji čvor)',
    switchHint: 'Klikni na stanicu za prikaz njenih varijabli okruženja ili koristi prekidač ispod za gašenje.',
    sendHeading: '3. Slanje poruke i stvarno ponašanje kod kvarova',
    reopenRoom: 'Ponovno otvori sobu na Monitoru 2',
    spamBtn: 'Spam 10 RND',
    sendBtn: 'Pošalji',
    monitor1: 'Monitor 1 (Matej)',
    monitor2: 'Monitor 2 (Drugi preglednik, učitava tek ponovnim otvaranjem sobe)',
    traceHeading: 'Trag zadnjeg zahtjeva (stvarni JSON)',
    honestyHeading: 'Što nedostaje i kako se kod stvarno ponaša',
    honestyPoints: [
      'Prijava računa hash korisničkog imena („maltene RNG“ u komentaru) za odabir backenda i vraća običan ID. Nema autentikacije, JWT-a ni sigurnosti sesije.',
      'Nema WebSocketa ni automatskog osvježavanja. Monitor 2 vidi nove poruke tek kad korisnik ponovno otvori sobu, jer App.js dohvaća poruke pri odabiru sobe.',
      'Baza 2 je kopija u try/except bloku. Ako se ugasi, upis i dalje prolazi, a kad se vrati, propuštene poruke ostaju nedostajuće.',
      'Ako se ugasi baza 1, slanje i čitanje padaju. Sustav ne prebacuje rad na bazu 2.',
      'Ako se ugasi jedan backend i pickRandomBackend ga odabere, api.js ne pokušava drugi, a App.js ima prazan catch blok, pa poruka samo tiho nestane.',
      'Gumb Spam 10 RND šalje zahtjeve istovremeno. Dvije poruke u istoj sobi u istoj milisekundi dobiju isti ID.',
    ],
    failoverFix:
      'Za pravi failover trebali bi load balancer s provjerom zdravlja (ili retry u api.js), replikacija s nadoknadom propuštenih zapisa, UUID umjesto milisekundi te WebSocket ili polling.',
  },
};

export default function ChatakadabraProject({ onNavigate }) {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const [bootStage, setBootStage] = useState(3);
  const [selectedStation, setSelectedStation] = useState('b1');
  const [power, setPower] = useState({ frontend: true, b1: true, b2: true, b3: true, db1: true, db2: true });
  const [text, setText] = useState('');

  // Separate simulated storage for DB1 and DB2 so turning DB2 off leaves real gaps!
  const [db1Rows, setDb1Rows] = useState([
    { id: 1761551990100, roomId: 'general', user: 'Matej', text: 'Pozdrav iz kontejnera.' },
  ]);
  const [db2Rows, setDb2Rows] = useState([
    { id: 1761551990100, roomId: 'general', user: 'Matej', text: 'Pozdrav iz kontejnera.' },
  ]);
  const [monitor2Rows, setMonitor2Rows] = useState([
    { id: 1761551990100, roomId: 'general', user: 'Matej', text: 'Pozdrav iz kontejnera.' },
  ]);
  const [trace, setTrace] = useState({
    backend: 'backend-1 :8001',
    steps: ['Ready. Type a message or press Spam 10 RND.'],
    json: null,
    collision: false,
  });

  const togglePower = (id) => {
    if (id === 'frontend') return;
    setPower((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSend = (overrideText, forcedMs) => {
    const clean = (overrideText ?? text).trim() || '...';
    // Real api.js behaviour: picks randomly from ALL 3 configured backends without health check
    const allBackends = ['b1', 'b2', 'b3'];
    const picked = allBackends[Math.floor(Math.random() * allBackends.length)];
    const port = picked === 'b1' ? '8001' : picked === 'b2' ? '8002' : '8003';
    const steps = [`1. frontend :3000 -> pickRandomBackend() chose ${picked} (:${port})`];

    if (!power[picked]) {
      steps.push(`2. POST http://localhost:${port}/rooms/general/messages -> ERR_CONNECTION_REFUSED`);
      steps.push('3. api.js does not retry another backend. App.js empty catch {} hides the error. Message does not appear.');
      setTrace({ backend: `${picked} :${port} (OFF)`, steps, json: null, collision: false });
      if (!overrideText) setText('');
      return;
    }

    const msgId = forcedMs ?? Date.now();
    const payload = { id: msgId, roomId: 'general', user: 'Matej', text: clean, timestamp: msgId / 1000 };
    const hadCollision = db1Rows.some((r) => r.id === msgId);

    steps.push(`2. ${picked} creates MessageOut with id = ${msgId} (currentTimeMillis) and appends to messages_by_room.`);

    if (!power.db1) {
      steps.push('3. Primary dynamodb-local :8000 is OFF -> put_item raises EndpointConnectionError. Request fails (HTTP 500). No failover to db2.');
      setTrace({ backend: `${picked} :${port}`, steps, json: payload, collision: false });
      if (!overrideText) setText('');
      return;
    }

    steps.push('3. Primary dynamodb-local :8000 -> put_item OK (ConsistentRead table).');
    setDb1Rows((prev) => [...prev.slice(-15), payload]);

    if (power.db2) {
      steps.push('4. Secondary dynamodb-local-2 :8004 -> put_item OK (best-effort copy).');
      setDb2Rows((prev) => [...prev.slice(-15), payload]);
    } else {
      steps.push('4. Secondary dynamodb-local-2 :8004 is OFF -> caught inside try/except and ignored. Missing row will NOT sync later.');
    }

    steps.push('5. HTTP 200 JSON returned to Monitor 1. Monitor 2 stays stale until room is reopened.');
    if (hadCollision) {
      steps.push('WARNING: Same-millisecond ID collision in room general! DynamoDB overwrites the earlier key.');
    }

    setTrace({ backend: `${picked} :${port}`, steps, json: payload, collision: hadCollision });
    if (!overrideText) setText('');
  };

  const handleSpam10 = () => {
    const sharedMs = Date.now();
    for (let i = 0; i < 10; i++) {
      // Simulate realistic collision on items 4 and 5 landing in the same millisecond
      const ms = i === 4 || i === 5 ? sharedMs + 40 : sharedMs + i * 17;
      setTimeout(() => {
        const msg = `${RND_TEXTS[i % RND_TEXTS.length]} #${i + 1}`;
        handleSend(msg, ms);
      }, i * 65);
    }
  };

  const reopenMonitor2 = () => {
    const allBackends = ['b1', 'b2', 'b3'];
    const picked = allBackends[Math.floor(Math.random() * allBackends.length)];
    if (!power[picked] || !power.db1) {
      setTrace({
        backend: `${picked} (Monitor 2 GET)`,
        steps: [
          `Monitor 2 called GET /rooms/general/messages via ${picked}.`,
          !power[picked]
            ? 'Backend is OFF. Monitor 2 gets no update.'
            : 'Primary dynamodb-local :8000 is OFF. GET returns empty list [].',
        ],
        json: [],
        collision: false,
      });
      if (!power.db1) setMonitor2Rows([]);
      return;
    }
    setMonitor2Rows([...db1Rows]);
    setTrace({
      backend: `${picked} (Monitor 2 GET)`,
      steps: [
        `Monitor 2 reopened room general via ${picked}.`,
        'GET /rooms/general/messages queried dynamodb-local :8000 with ConsistentRead=True.',
        `Returned ${db1Rows.length} messages.`,
      ],
      json: db1Rows[db1Rows.length - 1] || null,
      collision: false,
    });
  };

  const activeStationObj = STATIONS.find((s) => s.id === selectedStation) || STATIONS[0];

  return (
    <div style={{ backgroundColor: 'var(--mint)', color: 'var(--ink)' }}>
      {/* Telephone exchange header */}
      <div style={{ backgroundColor: 'var(--ink)', color: 'var(--tile)', padding: '1.5rem 1.25rem' }} className="on-dark">
        <div style={{ maxWidth: 1260, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <button type="button" className="pool-action-btn" onClick={() => onNavigate('#/')}>
              {t.back}
            </button>
            <a
              href="https://github.com/maabra/Chatakadabra"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--mint)', fontWeight: 700, alignSelf: 'center' }}
            >
              {t.repo}
            </a>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', color: 'var(--tile)' }}>
            {t.title}
          </h1>
          <p style={{ color: 'var(--tile)', marginTop: '0.55rem', marginBottom: 0 }}>{t.lead}</p>
        </div>
      </div>

      <div className="tile-band" aria-hidden="true" />

      <div style={{ maxWidth: 1260, margin: '0 auto', padding: '2rem 1.25rem 3.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* 1. DOCKER COMPOSE BOOT SEQUENCE */}
        <section style={{ border: '3px solid var(--ink)', backgroundColor: 'var(--tile)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h2 style={{ fontSize: '1.55rem', color: 'var(--ink)' }}>{t.setupHeading}</h2>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="pool-action-btn"
                onClick={() => setBootStage((s) => (s >= 3 ? 1 : s + 1))}
              >
                {t.stepBoot} ({bootStage}/3)
              </button>
              <button
                type="button"
                onClick={() => setBootStage(1)}
                style={{ background: 'var(--ink)', color: 'var(--tile)', border: '2px solid var(--ink)', padding: '0.4rem 0.75rem', fontWeight: 700 }}
              >
                {t.resetBoot}
              </button>
            </div>
          </div>

          <pre
            className="code-val"
            style={{
              background: 'var(--ink)',
              color: 'var(--tile)',
              padding: '0.9rem 1rem',
              margin: 0,
              overflowX: 'auto',
              fontSize: '0.85rem',
              lineHeight: 1.55,
            }}
          >
            {BOOT_LINES.filter((b) => b.stage <= bootStage)
              .map((b) => b.line)
              .join('\n')}
          </pre>
        </section>

        {/* 2. SWITCHBOARD WALL WITH 6 STATIONS */}
        <section style={{ border: '3px solid var(--ink)', backgroundColor: 'var(--ink)', color: 'var(--tile)', padding: '1.25rem' }} className="on-dark">
          <h2 style={{ fontSize: '1.55rem', color: 'var(--mint)', marginBottom: '0.35rem' }}>{t.switchHeading}</h2>
          <p style={{ color: 'var(--tile)', marginBottom: '1rem' }}>{t.switchHint}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
            {STATIONS.map((st) => {
              const isLit =
                (st.id === 'db1' || st.id === 'db2' ? bootStage >= 1 : st.id === 'frontend' ? bootStage >= 3 : bootStage >= 2) &&
                power[st.id];
              const isSelected = selectedStation === st.id;
              return (
                <div
                  key={st.id}
                  style={{
                    border: isSelected ? '3px solid var(--butter)' : '2px solid var(--mint)',
                    backgroundColor: isLit ? 'var(--pool)' : '#231616',
                    padding: '0.7rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedStation(st.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--tile)',
                      textAlign: 'left',
                      padding: 0,
                      fontWeight: 700,
                    }}
                  >
                    <div className="code-val" style={{ fontSize: '0.85rem', color: isLit ? 'var(--butter)' : '#ff8b80' }}>
                      {st.kind} ({isLit ? 'ON' : 'OFF'})
                    </div>
                    <div style={{ marginTop: 2 }}>{st.label}</div>
                  </button>
                  {st.id !== 'frontend' && (
                    <button
                      type="button"
                      onClick={() => togglePower(st.id)}
                      style={{
                        marginTop: 'auto',
                        background: power[st.id] ? 'var(--lacquer)' : 'var(--butter)',
                        color: power[st.id] ? 'var(--tile)' : 'var(--ink)',
                        border: 'none',
                        padding: '0.3rem 0.5rem',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                      }}
                    >
                      {power[st.id] ? `Stop ${st.id}` : `Start ${st.id}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '2px solid var(--mint)', paddingTop: '0.85rem', fontSize: '0.9rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--butter)' }}>
              {activeStationObj.label}: {activeStationObj.role[lang]}
            </div>
            <div className="code-val" style={{ fontSize: '0.82rem', marginTop: '0.25rem', color: 'var(--tile)', wordBreak: 'break-word' }}>
              {activeStationObj.env}
            </div>
            <div className="code-val" style={{ fontSize: '0.82rem', marginTop: '0.35rem', color: 'var(--mint)' }}>
              Rows stored: dynamodb-local = {db1Rows.length} | dynamodb-local-2 = {db2Rows.length}
              {db1Rows.length !== db2Rows.length ? ' (out of sync: db2 does not catch up)' : ''}
            </div>
          </div>
        </section>

        {/* 3. TWO WINDOWS 95 MONITORS (real Win95 #c0c0c0 / #008080 look) */}
        <section>
          <h2 style={{ fontSize: '1.55rem', color: 'var(--ink)', marginBottom: '0.85rem' }}>{t.sendHeading}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {/* Monitor 1 */}
            <div style={{ background: '#008080', padding: '0.85rem', border: '3px solid var(--ink)' }}>
              <div className="win95-window" style={{ padding: 4 }}>
                <div className="win95-titlebar" style={{ fontSize: '0.85rem' }}>
                  <span>{t.monitor1}</span>
                  <span className="code-val">_ [ ] X</span>
                </div>
                <div style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div
                    className="win95-inset"
                    style={{ height: 190, overflowY: 'auto', padding: '0.45rem', fontSize: '0.82rem', fontFamily: 'Tahoma, sans-serif' }}
                  >
                    {db1Rows.map((m, idx) => (
                      <div key={`${m.id}-${idx}`} style={{ marginBottom: '0.35rem', background: '#d9f99d', padding: '0.25rem 0.4rem', border: '1px solid #808080' }}>
                        <span style={{ fontWeight: 700 }}>{m.user}:</span> {m.text}{' '}
                        <span className="code-val" style={{ fontSize: '0.72rem', color: '#404040' }}>
                          (id {m.id})
                        </span>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}
                  >
                    <input
                      className="win95-inset"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Write message..."
                      style={{ flex: 1, minWidth: 120, padding: '0.25rem 0.4rem', color: '#000', fontSize: '0.85rem' }}
                    />
                    <button type="submit" className="win95-btn" style={{ fontSize: '0.82rem' }}>
                      {t.sendBtn}
                    </button>
                    <button type="button" className="win95-btn" style={{ fontSize: '0.82rem' }} onClick={handleSpam10}>
                      {t.spamBtn}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Monitor 2 */}
            <div style={{ background: '#008080', padding: '0.85rem', border: '3px solid var(--ink)' }}>
              <div className="win95-window" style={{ padding: 4 }}>
                <div className="win95-titlebar" style={{ fontSize: '0.85rem' }}>
                  <span>{t.monitor2}</span>
                  <span className="code-val">_ [ ] X</span>
                </div>
                <div style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div
                    className="win95-inset"
                    style={{ height: 190, overflowY: 'auto', padding: '0.45rem', fontSize: '0.82rem', fontFamily: 'Tahoma, sans-serif' }}
                  >
                    {monitor2Rows.length === 0 ? (
                      <div style={{ color: '#808080' }}>(Empty list returned)</div>
                    ) : (
                      monitor2Rows.map((m, idx) => (
                        <div key={`${m.id}-${idx}`} style={{ marginBottom: '0.35rem', background: '#e5e7eb', padding: '0.25rem 0.4rem', border: '1px solid #808080' }}>
                          <span style={{ fontWeight: 700 }}>{m.user}:</span> {m.text}{' '}
                          <span className="code-val" style={{ fontSize: '0.72rem', color: '#404040' }}>
                            (id {m.id})
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                  <button type="button" className="win95-btn" style={{ fontSize: '0.82rem', alignSelf: 'flex-start' }} onClick={reopenMonitor2}>
                    {t.reopenRoom}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Trace log */}
          <div style={{ marginTop: '1rem', border: '2px solid var(--ink)', backgroundColor: 'var(--ink)', color: 'var(--tile)', padding: '1rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--butter)', marginBottom: '0.4rem' }}>
              {t.traceHeading} ({trace.backend})
            </div>
            {trace.steps.map((s, i) => (
              <div key={i} className="code-val" style={{ fontSize: '0.82rem', marginBottom: '0.2rem', color: s.startsWith('WARNING') ? '#ff8b80' : 'var(--tile)' }}>
                {s}
              </div>
            ))}
            {trace.json && (
              <pre className="code-val" style={{ margin: '0.6rem 0 0', fontSize: '0.78rem', color: 'var(--mint)', overflowX: 'auto' }}>
                {JSON.stringify(trace.json, null, 2)}
              </pre>
            )}
          </div>
        </section>

        {/* 4. HONEST ARCHITECTURAL LIMITS */}
        <section style={{ border: '3px solid var(--ink)', backgroundColor: 'var(--tile)', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.55rem', color: 'var(--ink)', marginBottom: '0.75rem' }}>{t.honestyHeading}</h2>
          <ul style={{ margin: '0 0 1rem', paddingLeft: '1.25rem', maxWidth: '66ch' }}>
            {t.honestyPoints.map((pt, i) => (
              <li key={i} style={{ marginBottom: '0.5rem' }}>
                {pt}
              </li>
            ))}
          </ul>
          <p style={{ margin: 0 }}>{t.failoverFix}</p>
        </section>
      </div>
    </div>
  );
}
