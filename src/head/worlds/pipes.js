import * as THREE from 'three';
import { clamp, damp, tone } from '../../lib.jsx';
import { Build, canvasTexture } from '../build.js';

// From ear to ear: a ball hops across eight pipes, their height is the melody.
// Port of Genetic.hs, run like the original with evolve 100 20: 100 generations of 20 melodies
// with 8 notes. The better half stays, children are cut from two parents and get one new note.
const GENS = 100;
const POP = 20;
const HALF = POP / 2;
const R = Math.random;
const note = () => 60 + Math.floor(R() * 24);
const count = (m, f) => m.slice(1).filter((n, i) => f(Math.abs(n - m[i]))).length;
const score = (m) => count(m, (d) => d <= 3) - 0.5 * count(m, (d) => d === 0) + 0.3 * new Set(m).size;
const step = (pop) => {
  const best = [...pop].sort((a, b) => score(b) - score(a)).slice(0, HALF);
  const pick = () => best[Math.floor(R() * HALF)];
  return [...best, ...Array.from({ length: HALF }, () => {
    const p = 1 + Math.floor(R() * 7);
    const c = [...pick().slice(0, p), ...pick().slice(p)];
    c[Math.floor(R() * 8)] = note();
    return c;
  })];
};
const first = () => Array.from({ length: POP }, () => Array.from({ length: 8 }, note));
const SAVED = { m1: [60, 64, 62, 60, 62, 64, 65, 67], v3: [66, 64, 62, 68, 66, 64, 62, 61] };
const BEAT = 0.34;
const COLORS = ['#e2492a', '#f08a1d', '#f7c23c', '#8fb53a', '#2f9e8a', '#3b86c4', '#7a5bb5', '#d1477f'];

export function pipes(ctx) {
  const { group, inner } = ctx;
  ctx.floor((x) => {
    x.fillStyle = '#8c2231';
    x.fillRect(-12, -12, 24, 24);
    // rings of sound around the middle
    for (let r = 12; r > 0.2; r -= 0.42) {
      x.fillStyle = Math.round(r / 0.42) % 2 ? '#a32c3b' : '#7a1b2a';
      x.beginPath();
      x.arc(0, 0.4, r, 0, 7);
      x.fill();
    }
    x.strokeStyle = 'rgba(247,212,140,.8)';
    x.lineWidth = 0.05;
    for (let i = 0; i < 5; i++) { x.beginPath(); for (let q = -6; q <= 6; q += 0.1) x.lineTo(q, 2.9 + i * 0.24 + Math.sin(q * 0.75) * 0.32); x.stroke(); }
  });
  const X = (i) => -3.5 + i;
  const Z = (i) => -0.55 - Math.cos((i - 3.5) * 0.42) * 0.75;
  const H = (n) => 1 + (n - 60) * 0.155;

  // horns, one for each ear: they face each other, and even the tallest pipe stands clear of them
  const b = new Build();
  const BELL = 0.85;
  const LEAN = 1.1;
  const DEEP = 0.36; // the bottom of the throat and...
  const RIM = 1.2; // ...the mouth, both along the axis of the horn
  const axis = (k, d, v) => v.set(k * (4.5 + (RIM - d) * Math.sin(LEAN)), 3.9 - (RIM - d) * Math.cos(LEAN), -0.75);
  for (const k of [-1, 1]) {
    const x = k * (inner(k > 0 ? 0 : Math.PI) - 0.35);
    const o = axis(k, 0, new THREE.Vector3());
    const e = axis(k, -0.35, new THREE.Vector3());
    const pose = { rz: k * LEAN, s: BELL };
    const pts = [[0.2, 0], [0.24, 0.5], [0.36, 0.9], [0.62, 1.22], [1.02, 1.42], [1.12, 1.4], [1.04, 1.36], [0.64, 1.14], [0.3, 0.8], [0.16, 0.4]];
    b.lathe(pts, '#e9b45a', o.x, o.y, o.z, pose).lathe([[0.17, 0.42], [0, 0.42]], '#2a1206', o.x, o.y, o.z, pose);
    b.tube([[o.x - k * 0.05, o.y + 0.02, o.z], [e.x, e.y - 0.04, -0.77], [e.x - k * 0.02, 2.35, -0.82], [x - k * 0.05, 1.2, -0.9], [x, 0, -0.9]], 0.18, '#c98a35');
    b.cyl(0.55, 0.16, '#5a2415', x, 0, -0.9).cyl(0.4, 0.14, '#e9b45a', x, 0.16, -0.9);
  }
  b.soft(8.9, 0.34, 1.9, 0.15, '#4a1d10', 0, 0, -1.05);
  const horns = b.mesh(ctx.std({ metalness: 0.85, roughness: 0.3 }));
  group.add(horns);

  const pipeGeo = new THREE.CylinderGeometry(0.4, 0.4, 1, 28).translate(0, 0.5, 0);
  const lipGeo = new THREE.TorusGeometry(0.4, 0.07, 10, 32).rotateX(Math.PI / 2);
  const capGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.05, 28);
  const mouthGeo = new THREE.BoxGeometry(0.34, 0.16, 0.1);
  const hitGeo = new THREE.BoxGeometry(1, 5, 1.6).translate(0, 2.5, 0);
  const none = new THREE.MeshBasicMaterial({ visible: false });
  const dark = ctx.std({ color: 0x1c0d06, vertexColors: false });
  const gold = ctx.std({ color: 0xf0c477, vertexColors: false, metalness: 0.9, roughness: 0.25 });
  const all = COLORS.map((c, i) => {
    const g = new THREE.Group();
    g.position.set(X(i), 0.3, Z(i));
    const mat = ctx.phys({ color: c, vertexColors: false, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: c, emissiveIntensity: 0 });
    const tube = new THREE.Mesh(pipeGeo, mat);
    const lip = new THREE.Mesh(lipGeo, gold);
    const cap = new THREE.Mesh(capGeo, dark);
    const mouth = new THREE.Mesh(mouthGeo, dark);
    mouth.position.set(0, 0.38, 0.38);
    const hit = new THREE.Mesh(hitGeo, none);
    [tube, lip].forEach((m) => (m.castShadow = m.receiveShadow = true));
    g.add(tube, lip, cap, mouth, hit);
    group.add(g);
    ctx.tap(hit, i);
    return { g, tube, lip, cap, mat, n: 60, y: 1, glow: 0, dip: 0 };
  });

  // one peg for each of the twenty melodies, one row for each of the last five generations
  const pegGeo = new THREE.CylinderGeometry(0.1, 0.12, 1, 10).translate(0, 0.5, 0);
  const pegs = new THREE.InstancedMesh(pegGeo, ctx.std({ vertexColors: false, color: 0xffffff, roughness: 0.4 }), 100);
  pegs.castShadow = true;
  pegs.frustumCulled = false;
  group.add(pegs);
  const place = Array.from({ length: 100 }, (_, i) => new THREE.Vector3(-0.15 + ((i % 20) - 9.5) * 0.34, 0, 1.35 + Math.floor(i / 20) * 0.36));
  const pegH = new Float32Array(100).fill(0.12);
  const pegTo = new Float32Array(100).fill(0.12);
  const strong = new THREE.Color('#ffd06a');
  const weak = new THREE.Color('#c9584a');
  const q = new THREE.Color();
  for (let i = 0; i < 100; i++) pegs.setColorAt(i, weak);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 20), ctx.phys({ color: 0xffe2a0, vertexColors: false, metalness: 1, roughness: 0.14, clearcoat: 1 }));
  ball.castShadow = true;
  group.add(ball);
  // rings that spread where the ball lands
  const waves = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false }));
    m.userData.t = 9;
    group.add(m);
    return m;
  });
  let wi = 0;

  let m = [...SAVED.m1];
  let which = 'm1';
  let gen;
  let pop = null;
  let genT = 0;
  let sound = false;
  let beat = -2;
  let last = -9;
  const tell = () => ctx.state({ which, gen, sound });
  const ring = (i, vol = 1) => {
    const p = all[i];
    p.glow = 1;
    p.dip = 1;
    const w = waves[wi++ % 5];
    w.userData.t = 0;
    w.position.set(X(i), 0.3 + p.y + 0.12, Z(i));
    if (!sound) return;
    const f = 440 * 2 ** ((m[i] - 69) / 12);
    tone(f, 0.7, { type: 'triangle', vol: 0.15 * vol });
    tone(f * 2, 0.35, { vol: 0.05 * vol });
    if (i % 4 === 0) tone(f / 4, 0.8, { type: 'triangle', vol: 0.11 * vol });
  };
  const breed = () => {
    const s = pop.map(score);
    const lo = Math.min(...s);
    const hi = Math.max(...s);
    pegTo.copyWithin(POP, 0, 100 - POP);
    s.forEach((v, i) => (pegTo[i] = 0.1 + ((v - lo) / (hi - lo || 1)) * 0.75));
    m = [...pop[s.indexOf(hi)]];
  };
  const top = (i, v) => v.set(X(i), 0.3 + all[i].y + 0.4, Z(i));
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const M = new THREE.Matrix4();
  // the way between the throat of a horn (u = 0) and the pipe next to it (u = 1)
  const FLY = 1.4; // beats
  const OUT = 0.3; // this part of it inside the horn
  const BORE = [[0.36, 0.1], [0.68, 0.24], [0.97, 0.45], [1.1, 1]]; // how big the ball may be how far up the horn
  const through = (k, u) => {
    let size = 0.33;
    if (u < OUT) {
      const d = DEEP + (RIM - DEEP) * (u / OUT);
      axis(k, d, ball.position);
      const n = Math.max(1, BORE.findIndex((p) => p[0] >= d));
      const [[d0, r0], [d1, r1]] = d > 1.1 ? [[0, 1], [9, 1]] : [BORE[n - 1], BORE[n]];
      size = Math.min(size, r0 + ((r1 - r0) * (d - d0)) / (d1 - d0));
    } else {
      const t = (u - OUT) / (1 - OUT);
      axis(k, RIM, A);
      top(k < 0 ? 0 : 7, B);
      // leaves along the horn, steeper only for a pipe that is higher than the horn
      const rise = Math.max(Math.abs(B.x - A.x) / Math.tan(LEAN), B.y - A.y + 0.6);
      ball.position.lerpVectors(A, B, t).setY(A.y + rise * t - (rise - B.y + A.y) * t * t);
    }
    return size / 0.33;
  };
  // five generations next to each other, the newest at the pipes
  const rest = () => {
    let p = first();
    for (let row = 4; row >= 0; row--) {
      p = step(p);
      p.map(score).forEach((v, i) => (pegTo[row * POP + i] = 0.12 + Math.max(0, v / 8.6) * 0.7));
    }
  };
  rest();
  return {
    pitch: 0.56,
    act(what, value) {
      if (what === 'sound') sound = !sound;
      if (what === 'melody') {
        m = [...SAVED[value]];
        which = value;
        gen = undefined;
        pop = null;
        sound = true;
        beat = -1.6;
        rest();
      }
      if (what === 'evolve') {
        pop = first();
        pegTo.fill(0.12);
        which = 'new';
        gen = 0;
        genT = 0;
        sound = true;
        breed();
      }
      if (sound) tone(30, 0.02, { vol: 0.001 });
      tell();
    },
    tap(i) {
      sound = true;
      m[i] = m[i] + 2 > 83 ? 60 + (i % 2) : m[i] + 2;
      which = 'own';
      gen = undefined;
      ring(i);
      tell();
    },
    active(on) { if (on) tell(); else { sound = false; } },
    tick(dt, time, on) {
      if (pop && gen < GENS) {
        genT += dt;
        if (genT > 0.055) {
          genT = 0;
          pop = step(pop);
          gen++;
          breed();
          if (sound && gen < GENS && gen % 5 === 0) tone(200 + gen * 4.4, 0.06, { type: 'triangle', vol: 0.05 });
          if (gen === GENS) beat = -1.6;
          tell();
        }
      }
      beat += dt / BEAT;
      if (beat > 9.6) beat = -1.6;
      const f = Math.floor(beat);
      if (f !== last) {
        last = f;
        if (f >= 0 && f < 8 && on) ring(f);
      }
      const k = clamp(beat - f);
      let size = 1;
      if (beat < 0) size = through(-1, clamp(1 + beat / FLY));
      else if (beat >= 7) size = through(1, clamp(1 - (beat - 7) / FLY));
      else {
        top(f, A);
        top(f + 1, B);
        ball.position.lerpVectors(A, B, k);
        ball.position.y += Math.sin(k * Math.PI) * (0.75 + Math.abs(A.y - B.y) * 0.25);
      }
      ball.visible = beat > -FLY && beat < 7 + FLY;
      const sq = f >= 0 && f < 8 && k < 0.14 ? 1 - Math.sin((k / 0.14) * Math.PI) * 0.35 : 1;
      ball.scale.set(size / Math.sqrt(sq), size * sq, size / Math.sqrt(sq));
      all.forEach((p, j) => {
        p.y = damp(p.y, H(m[j]), 9, dt);
        p.glow = Math.max(0, p.glow - dt * 2.4);
        p.dip = Math.max(0, p.dip - dt * 5);
        const y = p.y - Math.sin(p.dip * Math.PI) * 0.1;
        p.tube.scale.y = y;
        p.lip.position.y = y;
        p.cap.position.y = y + 0.01;
        p.mat.emissiveIntensity = p.glow * 0.9;
      });
      waves.forEach((w) => {
        w.userData.t += dt;
        const t = w.userData.t / 0.7;
        w.visible = t < 1;
        w.scale.setScalar(1 + t * 2.2);
        w.material.opacity = Math.max(0, 1 - t) * 0.8;
      });
      const order = pegTo;
      for (let j = 0; j < 100; j++) {
        pegH[j] = damp(pegH[j], order[j], 10, dt);
        const wob = pop ? 0 : Math.max(0, Math.sin(time * 3 - (j % 20) * 0.4)) * 0.1;
        M.makeScale(1, pegH[j] + wob, 1).setPosition(place[j]);
        pegs.setMatrixAt(j, M);
        pegs.setColorAt(j, q.lerpColors(weak, strong, clamp((pegH[j] + wob) * 1.5)));
      }
      pegs.instanceMatrix.needsUpdate = true;
      pegs.instanceColor.needsUpdate = true;
      horns.scale.y = 1 + (all[0].glow + all[7].glow) * 0.015;
    },
  };
}
