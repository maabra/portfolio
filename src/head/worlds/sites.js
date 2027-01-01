import * as THREE from 'three';
import { clamp, damp, seeded, tone } from '../../lib.jsx';
import { dog } from '../animals.js';
import { sailboat } from '../boat.js';
import { Build } from '../build.js';

// On the shoulders: three small businesses, each with its real website on a big board.
const X = [-3.85, 0.1, 4.8];
const SPOT = [[-3.75, -1.7, 0.8], [0.1, -0.55, 1], [4.8, -0.35, 0.85]];

export function sites(ctx) {
  const { group, inner } = ctx;
  const rnd = seeded(21);
  ctx.floor((x) => {
    x.fillStyle = '#8fb35a';
    x.fillRect(-12, -12, 24, 24);
    x.fillStyle = '#e9cf9a';
    x.fillRect(-12, -12, 9.75, 24);
    x.fillStyle = '#a99b88';
    x.fillRect(2.55, -12, 10, 24);
    // the sea follows the edge of the shoulder and opens into a bay in front of the villa
    const shore = new THREE.SplineCurve([[-7.4, -3.4], [-6.2, -2.15], [-5.3, -1.17], [-4.6, -0.55], [-3.9, -0.2], [-3.1, -0.06], [-2, 0]].map((p) => new THREE.Vector2(...p)));
    const coast = (d) => { for (let i = 0; i <= 60; i++) { const p = shore.getPoint(i / 60); const t = shore.getTangent(i / 60); const w = d + Math.sin(i * 0.55 + d * 4) * 0.05; x.lineTo(p.x - t.y * w, p.y + t.x * w); } };
    const sea = (d, color) => { x.fillStyle = color; x.beginPath(); coast(d); x.lineTo(-2, 12); x.lineTo(-12, 12); x.lineTo(-12, -3.4); x.fill(); };
    x.save();
    x.beginPath();
    x.rect(-12, -12, 9.75, 24);
    x.clip();
    sea(-0.12, '#d9b677');
    sea(0, '#35b0bf');
    sea(0.42, '#2aa3b8');
    sea(0.9, '#2093ae');
    x.strokeStyle = 'rgba(255,255,255,.8)';
    x.lineWidth = 0.07;
    for (const k of [0.05, 0.42]) { x.beginPath(); coast(k); x.stroke(); }
    x.restore();
    for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(50,90,30,.25)' : 'rgba(220,240,150,.3)'; x.fillRect(-2.25 + rnd() * 4.8, rnd() * 12 - 6, 0.035, 0.12); }
    x.strokeStyle = 'rgba(70,58,46,.35)';
    x.lineWidth = 0.05;
    for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(2.55, -6 + i * 0.8); x.lineTo(12, -6 + i * 0.8); x.stroke(); for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(2.55 + k * 1.2 + (i % 2) * 0.6, -6 + i * 0.8); x.lineTo(2.55 + k * 1.2 + (i % 2) * 0.6, -5.2 + i * 0.8); x.stroke(); } }
    x.fillStyle = '#fff3d6';
    x.fillRect(-2.31, -12, 0.12, 24);
    x.fillRect(2.49, -12, 0.12, 24);
  });
  const spots = SPOT.map(([x, z, s]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); group.add(g); return g; });
  const paint = ctx.std({ roughness: 0.6 });
  const load = new THREE.TextureLoader();
  const boards = ['vila', 'angels', 'metal'].map((id, i) => {
    let done;
    ctx.wait(new Promise((r) => (done = r)));
    const t = load.load(`${import.meta.env.BASE_URL}web/${id}0.webp`, done, undefined, done);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const g = new THREE.Group();
    g.position.set(i === 1 ? 0.37 : i === 2 ? -0.55 : 0, 0, i === 1 ? -2.75 : -2.1); // the middle one stands halfway between the others, metal stays clear of the right wall
    g.rotation.x = -0.12;
    const b = new Build().cyl(0.11, 1.9, '#5a2f17', -1.5, 0, 0).cyl(0.11, 1.9, '#5a2f17', 1.5, 0, 0).soft(4.7, 2.98, 0.22, 0.1, '#f0c477', 0, 1.55, 0);
    g.add(b.mesh(paint));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.42, 2.7), ctx.basic({ map: t, toneMapped: false }));
    m.material.color.setScalar(0.92);
    m.position.set(0, 3.04, 0.13);
    g.add(m);
    ctx.tap(m, `board${i}`); // opens the large preview
    spots[i].add(g);
    return g;
  });

  // ---- the villa by the sea ----
  {
    const b = new Build();
    b.box(2.5, 1.35, 1.35, '#fff6e6', -0.35, 0, -0.75).box(1.5, 1.0, 1.25, '#fff6e6', -0.35, 1.35, -0.75);
    const roof = (w, d, h, x, y, z) => { const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map((p) => new THREE.Vector2(...p))); b.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), '#c9542a', x, y, z); };
    roof(1.95, 1.6, 0.55, -0.35, 2.35, -0.75);
    b.box(2.7, 0.1, 0.55, '#e7d3ae', -0.35, 1.3, 0.1);
    for (let i = 0; i < 9; i++) b.box(0.05, 0.3, 0.05, '#ffffff', -1.6 + i * 0.31, 1.4, 0.33);
    b.box(2.6, 0.05, 0.07, '#ffffff', -0.35, 1.7, 0.33);
    for (const x of [-1.2, 0.5]) b.box(0.46, 0.6, 0.05, '#2f7f93', x, 0.42, -0.07).box(0.13, 0.62, 0.07, '#2f9e8a', x - 0.32, 0.41, -0.06).box(0.13, 0.62, 0.07, '#2f9e8a', x + 0.32, 0.41, -0.06);
    b.box(0.5, 0.95, 0.05, '#8a4a22', -0.35, 0, -0.07).box(0.7, 0.62, 0.05, '#2f7f93', -0.35, 1.45, -0.11);
    // pines
    for (const [x, z, s] of [[1.35, -1.1, 0.9], [1.45, 0.2, 0.62], [-1.95, -1.3, 0.8]]) {
      b.cyl(0.09 * s, 1.5 * s, '#7a4a24', x, 0, z, { r2: 0.06 * s, seg: 8 });
      b.ball(0.7 * s, '#4c8b35', x, 1.72 * s, z, { sy: 0.5 }).ball(0.5 * s, '#6aa63f', x + 0.2 * s, 1.95 * s, z + 0.1, { sy: 0.5 });
    }
    // parasol and two beds
    b.cyl(0.035, 1.1, '#ffffff', 0.98, 0, 0.88).add(new THREE.ConeGeometry(0.62, 0.32, 8), '#e2492a', 0.98, 1.2, 0.88);
    for (const x of [0.53, 1.43]) b.box(0.32, 0.1, 0.8, '#fffaf0', x, 0.14, 0.93).box(0.32, 0.36, 0.08, '#fffaf0', x, 0.18, 0.55, { rx: -0.4 });
    spots[0].add(b.mesh(paint));
  }
  const boat = sailboat(ctx, paint);
  group.add(boat);
  const glow = ctx.std({ color: 0xffd98a, vertexColors: false, emissive: 0xffb84a, emissiveIntensity: 0 });
  for (const x of [-1.2, 0.5]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), glow); m.position.set(x, 0.72, -0.035); spots[0].add(m); }

  // ---- the kennel ----
  {
    const b = new Build();
    b.box(1.5, 1.1, 1.3, '#d8502e', -1.35, 0, -1.0);
    const s = new THREE.Shape([[-0.95, 0], [0.95, 0], [0, 0.75]].map((p) => new THREE.Vector2(...p)));
    b.add(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }).translate(0, 0, -0.8), '#fff3d6', -1.35, 1.08, -1.0);
    b.cyl(0.36, 0.06, '#2a140a', -1.35, 0.55, -0.37, { rx: Math.PI / 2 }).box(0.72, 0.56, 0.06, '#2a140a', -1.35, 0, -0.34);
    b.lathe([[0, 0], [0.34, 0], [0.42, 0.22], [0.34, 0.22], [0.3, 0.08], [0, 0.08]], '#3b86c4', 1.7, 0, 1.9).cyl(0.31, 0.14, '#a8652c', 1.7, 0.05, 1.9);
    for (let i = 0; i < 22; i++) { const x = rnd() * 4.8 - 2.4; const z = rnd() * 5 - 1.9; b.cyl(0.015, 0.16, '#3f7a30', x, 0, z, { seg: 5 }).ball(0.06, i % 2 ? '#ffffff' : '#ffcf4d', x, 0.18, z, { seg: 7, sy: 0.6 }); }
    spots[1].add(b.mesh(paint));
  }
  const cav = dog(ctx, 'cavalier');
  cav.position.set(-0.75, 0, 1.35);
  cav.scale.setScalar(1.15);
  const pom = dog(ctx, 'pom');
  pom.position.set(1.0, 0, 0.7);
  spots[1].add(cav, pom);
  const toy = new Build().ball(0.2, '#e2492a', 0, 0, 0).ring(0.2, 0.03, '#fff3d6', 0, 0, 0).mesh(paint);
  spots[1].add(toy);

  // ---- the metalwork shop ----
  const iron = ctx.std({ color: 0xffffff, metalness: 0.85, roughness: 0.38 });
  {
    const b = new Build();
    for (const k of [-1, 1]) b.box(0.5, 1.9, 0.5, '#d9c3a0', k * 1.72, 0, -0.6).box(0.62, 0.14, 0.62, '#b4431f', k * 1.72, 1.9, -0.6).ball(0.17, '#f0c477', k * 1.72, 2.18, -0.6);
    b.box(0.75, 0.5, 0.42, '#7a4a24', -1.25, 0, 1.35);
    spots[2].add(b.mesh(paint));
    const c = new Build();
    c.box(0.9, 0.2, 0.36, '#6c7078', -1.25, 0.72, 1.35).box(0.36, 0.26, 0.28, '#565a62', -1.25, 0.5, 1.35).add(new THREE.ConeGeometry(0.15, 0.5, 12), '#6c7078', -0.6, 0.82, 1.35, { rz: -Math.PI / 2 });
    spots[2].add(c.mesh(iron));
  }
  const wings = [-1, 1].map((k) => {
    const b = new Build();
    b.box(1.4, 0.09, 0.09, '#3a3d44', -k * 0.72, 0.16, 0).box(1.4, 0.09, 0.09, '#3a3d44', -k * 0.72, 1.18, 0);
    for (let i = 0; i < 6; i++) { const h = 1.38 + Math.sin(((i + 0.5) / 6) * 1.57) * 0.35; b.cyl(0.035, h, '#3a3d44', -k * (0.09 + i * 0.255), 0.1, 0, { seg: 8 }).add(new THREE.ConeGeometry(0.07, 0.2, 6), '#f0c477', -k * (0.09 + i * 0.255), h + 0.18, 0); }
    b.ring(0.26, 0.035, '#f0c477', -k * 0.72, 0.68, 0);
    const g = new THREE.Group();
    g.position.set(k * 1.46, 0, -0.6);
    g.add(b.mesh(iron));
    spots[2].add(g);
    return g;
  });
  const hammer = new THREE.Group();
  hammer.add(new Build().cyl(0.045, 0.95, '#a8652c', 0, 0, 0, { rz: Math.PI / 2, seg: 8 }).box(0.24, 0.42, 0.24, '#6c7078', -0.95, -0.2, 0).mesh(iron));
  hammer.position.set(-0.3, 1.05, 1.35);
  spots[2].add(hammer);
  const SP = 26;
  const sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2, 0.5) }), SP);
  sparks.frustumCulled = false;
  spots[2].add(sparks);
  const fire = Array.from({ length: SP }, () => ({ t: 9, p: new THREE.Vector3(), v: new THREE.Vector3() }));

  const none = new THREE.MeshBasicMaterial({ visible: false });
  X.forEach((x, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 4.6 : 3.9, 1.7, 7).translate(0, 0.7, 0), none);
    m.position.x = x;
    group.add(m);
    ctx.tap(m, i);
  });

  let on = 0;
  let hop = [0, 0, 0];
  let open = 0;
  let strike = 0;
  let touched = false;
  const M = new THREE.Matrix4();
  const bark = () => { if (touched) { tone(420, 0.09, { type: 'sawtooth', vol: 0.05, slide: -160 }); tone(460, 0.1, { type: 'sawtooth', vol: 0.05, slide: -190, when: 0.17 }); } };
  const pick = (i) => {
    on = i;
    hop[i] = 1;
    touched = true;
    if (i === 0) [523, 659, 784].forEach((f, k) => tone(f, 0.3, { type: 'triangle', vol: 0.07, when: k * 0.09 }));
    if (i === 1) bark();
    if (i === 2) strike = 0;
    ctx.state({ on });
  };
  const tap = (i) => {
    const board = String(i).startsWith('board');
    pick(board ? +i.slice(5) : i);
    if (board) ctx.state({ on, sheet: true });
  };
  return {
    pitch: 0.6,
    look: (wide) => (wide ? { x: X[on] * 0.1, w: 18.4, h: 8 } : { x: X[on], w: 5.4, h: 7.4 }),
    act(what, i) { if (what === 'pick') pick(i); },
    tap,
    active(v) { if (v) ctx.state({ on }); },
    tick(dt, time) {
      hop = hop.map((h) => Math.max(0, h - dt * 1.8));
      boards.forEach((b, i) => {
        const s = (i === 1 ? 0.84 : 1) * (1 + Math.sin(hop[i] * Math.PI) * 0.05);
        b.scale.setScalar(s);
        b.children[1].material.color.setScalar(damp(b.children[1].material.color.r, i === on ? 0.95 : 0.6, 6, dt));
      });
      // the boat lies in the bay and drifts a little
      const drift = Math.sin(time * 0.35) * 0.1;
      boat.rotation.y = -0.76 + Math.sin(time * 0.27) * 0.05;
      boat.position.set(-3.16 + drift * 0.45, 0, 0.9 + drift * 0.45);
      boat.sail(time, Math.sin(hop[0] * Math.PI));
      glow.emissiveIntensity = damp(glow.emissiveIntensity, on === 0 ? 1.3 : 0.1, 5, dt);
      // the ball goes from dog to dog
      const live = on === 1 ? 1 : 0.35;
      const t = (time * 0.5 * (on === 1 ? 1 : 0.6)) % 2;
      const f = t < 1 ? t : 2 - t;
      toy.position.set(-0.3 + f * 1.05, 0.235 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.8 * live, 2.2 - f * 0.65); // turns around its centre, so it never dips into the grass
      toy.rotation.z = -f * 8;
      [cav, pom].forEach((d, i) => {
        const near = i ? f : 1 - f;
        // the long tail of the cavalier swings, the short one of the pom wiggles
        if (i) d.tail.rotation.z = Math.sin(time * (on === 1 ? 17 : 7) + i) * 0.55;
        else d.tail.rotation.set(0, Math.sin(time * (on === 1 ? 10 : 5)) * 0.3, Math.sin(time * (on === 1 ? 10 : 5) - 0.9) * 0.1);
        d.head.rotation.set(-0.12 + near * 0.3, Math.sin(time * 0.8 + i * 2) * 0.25 + (i ? -0.4 : 0.4), Math.sin(time * 0.6 + i) * 0.14);
        d.position.y = Math.abs(Math.sin(time * (i ? 7.5 : 6) + i)) * (0.03 + near * 0.18 * live) + Math.sin(hop[1] * Math.PI) * 0.7;
        d.rotation.y = i ? -0.55 : 0.4;
      });
      open = damp(open, on === 2 ? 1 : 0.06, 2.6, dt);
      wings[0].rotation.y = -open * 1.35;
      wings[1].rotation.y = open * 1.35;
      strike += dt * (on === 2 ? 1.5 : 0);
      const k = strike % 1;
      hammer.rotation.z = on === 2 ? (k < 0.75 ? -(k / 0.75) * 1.1 : -1.1 * (1 - (k - 0.75) / 0.25) ** 0.5) + 0.02 : -0.25;
      if (on === 2 && k < 0.05 && fire[0].t > 0.3) {
        fire.forEach((q) => { q.t = 0; q.p.set(-1.25, 0.98, 1.35); q.v.set((Math.random() - 0.5) * 4, 1.5 + Math.random() * 3, (Math.random() - 0.3) * 4); });
        if (touched) [1900, 2700, 4100].forEach((h) => tone(h, 0.18, { vol: 0.012 }));
      }
      fire.forEach((q, i) => {
        q.t += dt;
        q.v.y -= 12 * dt;
        q.p.addScaledVector(q.v, dt);
        if (q.p.y < 0.03) { q.p.y = 0.03; q.v.y *= -0.4; }
        sparks.setMatrixAt(i, M.makeScale(...Array(3).fill(Math.max(1e-4, clamp(1 - q.t / 0.8)))).setPosition(q.p));
      });
      sparks.instanceMatrix.needsUpdate = true;
    },
  };
}
