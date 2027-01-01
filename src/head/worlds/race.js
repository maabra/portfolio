import * as THREE from 'three';
import { audio, clamp, clink, damp, seeded, tone } from '../../lib.jsx';
import { loadModel } from '../../three/kit.js';
import { Build } from '../build.js';

// Behind the forehead: the driving game runs round the brain all day.
const N = 360;
const SETUPS = { rubber: { grip: 27, gas: 7.5, top: 10.5 }, ice: { grip: 11, gas: 6, top: 10 }, rocket: { grip: 33, gas: 15, top: 17 } };

function brain() {
  const g = new THREE.SphereGeometry(1, 150, 96);
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  const hi = new THREE.Color('#f7a9a0');
  const lo = new THREE.Color('#8e2f3c');
  const t = new THREE.Color();
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const wx = v.x * 3 + Math.sin(v.y * 5.1 + v.z * 3) * 0.55;
    const wy = v.y * 3 + Math.sin(v.z * 4.7 + v.x * 4) * 0.55;
    const wz = v.z * 3 + Math.sin(v.x * 5.3 + v.y * 3.3) * 0.55;
    const n = Math.sin(wx * 2.3 + Math.sin(wz * 1.7) * 1.2) * Math.sin(wy * 2.5 + 1) + Math.sin(wz * 2.6 + Math.sin(wx * 1.9) * 1.3) * 0.8;
    const fold = Math.min(1, Math.abs(n) * 1.7);
    const mid = Math.min(1, Math.abs(v.x) / 0.16);
    const r = 0.9 + 0.1 * fold ** 0.6 - (1 - mid) ** 2 * 0.2;
    p.setXYZ(i, v.x * r * 0.92, Math.max(v.y * r * 0.86, -0.42), v.z * r * 1.16);
    t.lerpColors(lo, hi, (0.2 + 0.8 * fold ** 0.8) * (0.45 + 0.55 * mid)).toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export function race(ctx) {
  const { group, inner } = ctx;
  const rnd = seeded(8);
  // the line: along the inside of the forehead, with bends to both sides. First the narrowest place nearby,
  // then the average of it twice: round everywhere and never over the edge. A bend tighter than half the
  // road (0.86) would fold the asphalt over itself.
  const near = (list, w, f) => list.map((_, i) => f(Array.from({ length: 2 * w + 1 }, (__, k) => list[(i + k - w + N) % N])));
  const mean = (q) => q.reduce((a, b) => a + b) / q.length;
  const edge = near(Array.from({ length: N }, (_, i) => inner((i / N) * Math.PI * 2) - 1.02), 24, (q) => Math.min(...q));
  const calm = near(near(edge, 12, mean), 12, mean);
  const raw = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const r = calm[i] - 0.44 * (1 + Math.sin(a * 4 + 5.2));
    return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
  });
  const P = raw.map((_, i) => {
    const v = new THREE.Vector3();
    for (let k = -4; k <= 4; k++) v.add(raw[(i + k + N) % N]);
    return v.multiplyScalar(1 / 9);
  });
  const T = P.map((_, i) => P[(i + 1) % N].clone().sub(P[(i + N - 1) % N]).normalize());
  const L = P.map((p, i) => p.distanceTo(P[(i + 1) % N]));
  const K = P.map((_, i) => {
    let sum = 0;
    for (let k = -3; k <= 3; k++) {
      const q = (i + k + N) % N;
      const n = T[(q + 3) % N];
      const m = T[(q + N - 3) % N];
      sum += Math.atan2(m.x * n.z - m.z * n.x, m.dot(n)) / (6 * L[q]);
    }
    return sum / 7;
  });
  const strip = (w0, w1, y, color) => {
    const p = [];
    const c = [];
    const idx = [];
    const q = new THREE.Color();
    for (let i = 0; i <= N; i++) {
      const k = i % N;
      const nx = -T[k].z;
      const nz = T[k].x;
      p.push(P[k].x + nx * w0, y, P[k].z + nz * w0, P[k].x + nx * w1, y, P[k].z + nz * w1);
      q.set(typeof color === 'function' ? color(k) : color);
      c.push(q.r, q.g, q.b, q.r, q.g, q.b);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, ctx.std({ roughness: 0.75, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    group.add(m);
  };
  ctx.floor((x) => {
    x.fillStyle = '#e7b45c';
    x.fillRect(-12, -12, 24, 24);
    for (let i = 0; i < 3500; i++) {
      x.fillStyle = rnd() < 0.5 ? 'rgba(150,90,30,.16)' : 'rgba(255,235,180,.2)';
      x.beginPath();
      x.arc(rnd() * 14 - 7, rnd() * 14 - 7, 0.02 + rnd() * 0.06, 0, 7);
      x.fill();
    }
    x.strokeStyle = 'rgba(150,80,24,.4)';
    x.lineWidth = 0.035;
    for (let r = 0.4; r < 3.4; r += 0.26) { x.beginPath(); x.ellipse(0, -0.1, r, r * 1.15, 0, 0, 7); x.stroke(); }
  });
  strip(-0.86, 0.86, 0.04, (k) => (Math.floor(k / 4) % 2 ? '#fff3df' : '#d2371f'));
  strip(-0.7, 0.7, 0.07, '#3a3331');
  strip(-0.05, 0.05, 0.095, '#0d0a08');
  strip(-0.13, -0.08, 0.095, '#e9b45a');
  strip(0.08, 0.13, 0.095, '#e9b45a');

  const b = new Build();
  // start line and gate
  const s0 = 90; // straight in front of the viewer
  const gx = P[s0];
  const ry = Math.atan2(T[s0].x, T[s0].z);
  for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) {
    const u = -0.61 + i * 0.175;
    const f = (k - 0.5) * 0.17;
    b.box(0.17, 0.01, 0.16, (i + k) % 2 ? '#f8efe0' : '#161210', gx.x - T[s0].z * u + T[s0].x * f, 0.11, gx.z + T[s0].x * u + T[s0].z * f, { ry });
  }
  // tyres on the outside of the bends
  const stands = []; // who already stands where
  for (let i = 0; i < N; i += 5) {
    if (Math.abs(K[i]) < 0.5) continue;
    const side = K[i] > 0 ? 1 : -1;
    const x = P[i].x + T[i].z * side * 1.02;
    const z = P[i].z - T[i].x * side * 1.02;
    if (Math.hypot(x, z) > inner(Math.atan2(z, x)) - 0.05) continue;
    stands.push({ x, z, r: 0.16 });
    b.ring(0.1, 0.055, i % 2 ? '#241d1a' : '#f4e6cf', x, 0.09, z, { rx: Math.PI / 2, seg: 14 }).ring(0.1, 0.055, '#241d1a', x, 0.2, z, { rx: Math.PI / 2, seg: 14 });
  }
  const cypress = (x, z, s) => b.cyl(0.05 * s, 0.2 * s, '#6e431f', x, 0, z, { seg: 6 }).add(new THREE.SphereGeometry(0.24 * s, 12, 12), '#3f6b36', x, 0.95 * s, z, { sy: 3 });
  // three houses first, then the trees: each on its own ground, clear of the road, the wall, the tyres and each other
  let n = 0;
  for (let i = 0; i < 9000 && n < 15; i++) {
    const house = n < 3 && i < 5000;
    const r = house ? 0.42 : 0.26;
    const x = rnd() * 12 - 6;
    const z = rnd() * 12 - 6;
    const own = (q, gap) => Math.hypot(q.x - x, q.z - z) > q.r + r + gap;
    if (Math.hypot(x, z) > inner(Math.atan2(z, x)) - r - 0.06 || Math.hypot(x, z / 1.15) < 2.2 + r || !P.every((p) => Math.hypot(p.x - x, p.z - z) > 0.88 + r)) continue;
    if (!stands.every((q) => own(q, house && q.house ? 2.5 : 0.06))) continue;
    stands.push({ x, z, r, house });
    n++;
    if (house) b.soft(0.56, 0.42, 0.48, 0.04, ['#8fb9b0', '#f6e3c4', '#d98a5a'][n % 3], x, 0, z, { ry: 0.3 * n }).add(new THREE.ConeGeometry(0.45, 0.34, 4).rotateY(Math.PI / 4), '#b4431f', x, 0.58, z, { ry: 0.3 * n });
    else cypress(x, z, 0.65 + rnd() * 0.5);
  }
  if (import.meta.env.DEV) window.__stands = stands;
  group.add(b.mesh(ctx.std({ roughness: 0.8 })));

  const mind = new THREE.Mesh(brain(), ctx.phys({ roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
  mind.castShadow = mind.receiveShadow = true;
  mind.position.set(0, 0.7, -0.1);
  mind.scale.setScalar(1.62);
  group.add(mind);

  const car = new THREE.Group();
  const shell = new THREE.Group();
  car.add(shell);
  group.add(car);
  let wheels = [];
  let freeze = null;
  let carModel = null;
  let frozen = false;
  let ride = 0; // from the middle of the model down to the bottom of its tyres
  const skin = []; // its paint, so it can freeze over
  let half = 0; // half its width, a leaning car must not press its tyres into the road
  ctx.wait(loadModel('toy-car').then((m) => {
    m.scale.setScalar(0.56);
    const size = new THREE.Box3().setFromObject(m);
    ride = -size.min.y;
    half = size.max.x;
    m.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
      if (/^Wheel[AB]_/.test(o.name)) wheels.push(o);
    });
    const seen = new Set();
    m.traverse((o) => {
      const a = o.isMesh && o.material;
      if (!a || seen.has(a)) return;
      seen.add(a);
      skin.push({ m: a, c: a.color.clone(), r: a.roughness, k: /Body|Satin|Smoke|Dark|Seam|Plate/.test(a.name) ? 0.86 : /Glass/.test(a.name) ? 0.5 : 0.28 });
    });
    carModel = m;
    shell.add(m);
    if (kind === 'ice' && !frozen) { frozen = true; freeze(m); }
  }));
  // what the tyres bring with them: snow and icicles, or a rocket on the roof
  const extra = { ice: new THREE.Group(), rocket: new THREE.Group() };
  {
    freeze = (model) => {
      model.updateMatrixWorld(true);
      const queries = [];
      const addQ = (axis, dir, u, v) => { const q = { axis, dir, u, v, best: -Infinity }; queries.push(q); return q; };
      const drops = [];
      for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
        const z = -0.34 + i * 0.09;
        drops.push({ q: addQ('x', k, 0.36, z), to: [-k, 0, 0], h: 0.1 + ((i * 7) % 5) * 0.025, pt: (v) => [v, 0.36, z] });
      }
      for (let i = 0; i < 8; i++) {
        const x = -0.35 + i * 0.1;
        drops.push({ q: addQ('z', 1, x, -0.12), to: [0, 0, -1], h: 0.1 + ((i * 5) % 4) * 0.035, pt: (v) => [x, -0.12, v] });
        drops.push({ q: addQ('z', -1, x, -0.1), to: [0, 0, 1], h: 0.1 + ((i * 3) % 4) * 0.035, pt: (v) => [x, -0.1, v] });
      }
      const lumps = [[-0.2, 0.12, 0.075], [0.16, 0.16, 0.095], [-0.02, 0.06, 0.06]].map(([x, y, z]) => ({ q: addQ('z', -1, x, y), x, y, r: z }));
      const R = 9;
      const A = 28;
      const blankets = [[[0, -0.12], 0.27, 0.25, 0.075], [[0, 0.52], 0.27, 0.13, 0.05]].map(([at, w, d, thick]) => {
        const pts = [];
        for (let i = 0; i <= R; i++) for (let k = 0; k < A; k++) {
          const f = i / R;
          const a = (k / A) * Math.PI * 2;
          const e = f * (1 + Math.sin(a * 5 + at[0] * 9) * 0.05 * f);
          const x = at[0] + Math.cos(a) * w * e;
          const z = at[1] + Math.sin(a) * d * e;
          pts.push({ x, z, dy: thick * Math.sqrt(1 - f ** 3) - (i === R ? 0.012 : 0), q: addQ('y', 1, x, z) });
        }
        return pts;
      });
      const byAxis = { y: queries.filter((q) => q.axis === 'y'), x: queries.filter((q) => q.axis === 'x'), z: queries.filter((q) => q.axis === 'z') };
      const testAxis = (list, au, av, aw, bu, bv, bw, cu, cv, cw) => {
        const uMin = Math.min(au, bu, cu);
        const uMax = Math.max(au, bu, cu);
        const vMin = Math.min(av, bv, cv);
        const vMax = Math.max(av, bv, cv);
        const d00 = bu - au;
        const d01 = bv - av;
        const d10 = cu - au;
        const d11 = cv - av;
        const det = d00 * d11 - d01 * d10;
        if (Math.abs(det) < 1e-12) return;
        const inv = 1 / det;
        for (let i = 0; i < list.length; i++) {
          const q = list[i];
          if (q.u < uMin || q.u > uMax || q.v < vMin || q.v > vMax) continue;
          const du = q.u - au;
          const dv = q.v - av;
          const s = (du * d11 - dv * d10) * inv;
          if (s < -1e-6 || s > 1 + 1e-6) continue;
          const t = (d00 * dv - d01 * du) * inv;
          if (t < -1e-6 || s + t > 1 + 1e-6) continue;
          const val = (aw + s * (bw - aw) + t * (cw - aw)) * q.dir;
          if (val > q.best) q.best = val;
        }
      };
      const va = new THREE.Vector3();
      const vb = new THREE.Vector3();
      const vc = new THREE.Vector3();
      model.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        const pos = g.attributes.position;
        const idx = g.index;
        const mat = o.matrixWorld;
        const count = idx ? idx.count : pos.count;
        for (let i = 0; i < count; i += 3) {
          va.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mat);
          vb.fromBufferAttribute(pos, idx ? idx.getX(i + 1) : i + 1).applyMatrix4(mat);
          vc.fromBufferAttribute(pos, idx ? idx.getX(i + 2) : i + 2).applyMatrix4(mat);
          testAxis(byAxis.y, va.x, va.z, va.y, vb.x, vb.z, vb.y, vc.x, vc.z, vc.y);
          testAxis(byAxis.x, va.y, va.z, va.x, vb.y, vb.z, vb.x, vc.y, vc.z, vc.x);
          testAxis(byAxis.z, va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
        }
      });
      const ice = new Build();
      for (const d of drops) {
        if (d.q.best === -Infinity) continue;
        const [px, py, pz] = d.pt(d.q.best * d.q.dir);
        ice.add(new THREE.ConeGeometry(0.034, d.h, 6).rotateX(Math.PI).translate(0, 0.02 - d.h / 2, 0), '#c8f0ff', px + d.to[0] * 0.012, py + d.to[1] * 0.012, pz + d.to[2] * 0.012);
      }
      for (const l of lumps) {
        if (l.q.best === -Infinity) continue;
        ice.add(new THREE.OctahedronGeometry(l.r, 0), '#aee6ff', l.x, l.y, l.q.best * l.q.dir, { ry: l.x * 5, sy: 1.4 });
      }
      const snowMat = ctx.std({ color: 0xffffff, vertexColors: false, roughness: 0.95, side: THREE.DoubleSide });
      const layers2 = blankets.map((pts) => {
        const p = [];
        const idx = [];
        for (let i = 0; i <= R; i++) for (let k = 0; k < A; k++) {
          const pt = pts[i * A + k];
          const y = pt.q.best > -Infinity ? pt.q.best : p.at(-2) ?? 0;
          p.push(pt.x, y + pt.dy, pt.z);
          const n = (k + 1) % A;
          if (i < R) idx.push(i * A + k, i * A + n, (i + 1) * A + k, i * A + n, (i + 1) * A + n, (i + 1) * A + k);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        const mesh = new THREE.Mesh(g, snowMat);
        mesh.receiveShadow = true;
        return mesh;
      });
      extra.ice.add(...layers2, ice.mesh(ctx.phys({ roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.86, emissive: 0x3aa6e0, emissiveIntensity: 0.25 })));
    };
    const b = new Build();
    const lie = { rx: -Math.PI / 2 }; // cylinders lie along the car, their top points back
    b.cyl(0.17, 0.72, '#e2492a', 0, 0.7, 0.2, { ...lie, seg: 24 }).cyl(0.178, 0.1, '#fff3df', 0, 0.7, 0.1, { ...lie, seg: 24 }).cyl(0.178, 0.06, '#fff3df', 0, 0.7, -0.3, { ...lie, seg: 24 });
    b.add(new THREE.SphereGeometry(0.17, 24, 14), '#fff3df', 0, 0.7, 0.2, { sz: 1.9 });
    b.cyl(0.11, 0.16, '#4a4d55', 0, 0.7, -0.5, { ...lie, r2: 0.17, seg: 24 });
    for (let i = 0; i < 3; i++) { const q = i * 2.094 + Math.PI / 2; b.box(0.035, 0.2, 0.3, '#f0c477', Math.cos(q) * 0.14, 0.7 + Math.sin(q) * 0.14, -0.4, { rz: q - Math.PI / 2 }); }
    b.box(0.34, 0.12, 0.1, '#3a3d44', 0, 0.43, 0.02).box(0.34, 0.12, 0.1, '#3a3d44', 0, 0.43, -0.26);
    for (const k of [-1, 1]) b.cyl(0.075, 0.4, '#d8dbe0', k * 0.5, -0.12, 0.12, { ...lie, seg: 16 }).add(new THREE.SphereGeometry(0.075, 16, 10), '#e2492a', k * 0.5, -0.12, 0.12, { sz: 1.8 }).cyl(0.05, 0.08, '#4a4d55', k * 0.5, -0.12, -0.27, { ...lie, r2: 0.08, seg: 16 });
    extra.rocket.add(b.mesh(ctx.std({ roughness: 0.35, metalness: 0.15 })));
  }
  const flames = [[0, 0.7, -0.64, 1], [-0.5, -0.12, -0.35, 0.45], [0.5, -0.12, -0.35, 0.45]].map(([x, y, z, s]) => {
    const g = new THREE.Group();
    for (const [r, h, col] of [[0.16, 1.5, [1, 0.24, 0.02]], [0.095, 0.9, [1, 0.72, 0.16]]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18, 1, true).translate(0, h / 2, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      g.add(m);
    }
    g.position.set(x, y, z);
    g.userData.s = s;
    extra.rocket.add(g);
    return g;
  });
  shell.add(extra.ice, extra.rocket);
  const grown = { ice: 0, rocket: 0 };
  let burn = 0;
  const FROST = new THREE.Color(0x6cc4f7);

  // dust
  const DUST = 40;
  const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), ctx.std({ color: 0xffe9c4, vertexColors: false, roughness: 1 }), DUST);
  const puffs = Array.from({ length: DUST }, () => ({ t: 9, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  const Mx = new THREE.Matrix4();
  dust.frustumCulled = false;
  group.add(dust);
  let di = 0;
  const puff = (p, vx, vz) => {
    const q = puffs[di++ % DUST];
    q.t = 0;
    q.p.set(p.x + (Math.random() - 0.5) * 0.4, 0.15, p.z + (Math.random() - 0.5) * 0.4);
    q.v.set(vx + Math.random() - 0.5, 0.6 + Math.random() * 0.6, vz + Math.random() - 0.5);
  };

  let kind = 'rubber';
  let set = SETUPS.rubber;
  let s = s0; // place on the line, in samples
  let v = 0;
  let gas = false;
  let touched = false;
  let lap = 0;
  let laps = 0;
  let whole = false; // a lap only counts from the start line
  let best = 0;
  let last = 0;
  let offs = 0;
  let fly = null;
  let lean = 0;
  let slip = 0; // seconds over the limit, a short slide is forgiven
  let hum = null;
  const tell = () => ctx.state({ laps, best, last, offs, off: !!fly, going: touched });
  const at = (f, a) => {
    const i = Math.floor(f) % N;
    return (a ?? P)[i].clone().lerp((a ?? P)[(i + 1) % N], f - Math.floor(f));
  };
  const motor = (on) => {
    if (on && !hum && touched) {
      try {
        const a = audio();
        const o = a.createOscillator();
        const o2 = a.createOscillator();
        const f = a.createBiquadFilter();
        const g = a.createGain();
        o.type = 'sawtooth';
        o2.type = 'square';
        f.type = 'lowpass';
        f.frequency.value = 420;
        g.gain.value = 0;
        o.connect(f);
        o2.connect(f);
        f.connect(g).connect(a.destination);
        o.start();
        o2.start();
        hum = { o, o2, f, g, a };
      } catch { /* silent car */ }
    }
    if (!on && hum) {
      hum.g.gain.setTargetAtTime(0, hum.a.currentTime, 0.05);
      const h = hum;
      setTimeout(() => { h.o.stop(); h.o2.stop(); }, 300);
      hum = null;
    }
  };
  const up = new THREE.Vector3(0, 1, 0);
  return {
    act(what, value) {
      if (what === 'gas') {
        if (value && !touched) {
          touched = true;
          lap = 0;
          whole = false;
          laps = 0;
          offs = 0;
          motor(true);
        }
        gas = value;
      }
      if (what === 'setup') {
        kind = value;
        set = SETUPS[value];
        if (value === 'ice' && carModel && !frozen) { frozen = true; freeze(carModel); }
        dust.material.color.set({ rubber: 0xffe9c4, ice: 0xe4f7ff, rocket: 0xffb070 }[value]);
        whole = false;
        best = 0;
        last = 0;
        laps = 0;
        offs = 0;
      }
      tell();
    },
    tap() {},
    active(on) {
      if (!on) gas = false;
      motor(on);
      if (on) tell();
    },
    dispose() { motor(false); },
    tick(dt, time) {
      const k = Math.abs(K[Math.floor(s) % N]);
      if (!fly) {
        let push = gas;
        if (!touched) {
          // nobody is driving: a calm lap, braking before the bends
          let worst = 0;
          for (let i = 0; i < 26; i++) worst = Math.max(worst, Math.abs(K[Math.floor(s + i) % N]) * (1 - i / 60));
          push = v < Math.sqrt((SETUPS.rubber.grip * 0.4) / Math.max(0.12, worst));
        }
        v += ((push ? set.gas : 0) - v * (push ? set.gas / set.top : 0.85) - (push ? 0 : 1.6)) * dt;
        v = Math.max(0, v);
        const s1 = s + (v * dt) / L[Math.floor(s) % N];
        if (touched) lap += dt;
        if ((s < s0 && s1 >= s0) || (s < s0 + N && s1 >= s0 + N)) {
          if (touched && whole) {
            laps++;
            last = lap;
            if (!best || lap < best) {
              best = lap;
              clink(0.8);
            } else tone(660, 0.2, { type: 'triangle', vol: 0.08 });
            tell();
          }
          whole = touched;
          lap = 0;
        }
        s = s1 % N;
        const pull = v * v * k;
        const p = at(s);
        const t = at(s, T).normalize();
        const kk = K[Math.floor(s) % N];
        lean = damp(lean, clamp(pull / set.grip) * -Math.sign(kk), 9, dt);
        if (pull > set.grip * 0.72 && Math.random() < 0.6) puff(p, 0, 0);
        car.position.set(p.x, 0.1, p.z);
        car.rotation.set(0, Math.atan2(t.x, t.z) + lean * 0.42, 0);
        shell.rotation.set(-(push ? 0.03 : -0.02), 0, lean * 0.16);
        shell.position.y = ride + Math.abs(lean * 0.16) * half + Math.abs(Math.sin(time * 26)) * 0.008 * Math.min(1, v);
        slip = pull > set.grip ? slip + dt : 0;
        if (touched && slip > 0.2) {
          slip = 0;
          const out = new THREE.Vector3(t.z, 0, -t.x).multiplyScalar(Math.sign(kk));
          fly = { t: 0, v: t.multiplyScalar(v * 0.85).addScaledVector(out, v * 0.35).setY(3.4 + v * 0.28), r: new THREE.Vector3(4 + Math.random() * 4, 3, (Math.random() - 0.5) * 9) };
          offs++;
          for (let i = 0; i < 12; i++) puff(p, out.x * 2, out.z * 2);
          tone(520, 0.7, { type: 'triangle', vol: 0.12, slide: -400 });
          tell();
        }
      } else {
        fly.t += dt;
        fly.v.y -= 15 * dt;
        car.position.addScaledVector(fly.v, dt);
        shell.rotation.x += fly.r.x * dt;
        shell.rotation.y += fly.r.y * dt;
        shell.rotation.z += fly.r.z * dt;
        const inside = Math.hypot(car.position.x, car.position.z) < inner(Math.atan2(car.position.z, car.position.x));
        if (inside && car.position.y < 0.15 && fly.v.y < 0) {
          car.position.y = 0.15;
          fly.v.multiplyScalar(0.6).setY(-fly.v.y * 0.75);
          fly.r.multiplyScalar(0.6);
          for (let i = 0; i < 4; i++) puff(car.position, 0, 0);
          tone(110, 0.12, { type: 'triangle', vol: 0.12 });
        }
        if (fly.t > 1.5) {
          fly = null;
          v = 0;
          lap = 0;
          whole = false;
          s = (s0 - 14 + N) % N;
          shell.rotation.set(0, 0, 0);
          clink(0.4);
          tell();
        }
      }
      wheels.forEach((w) => (w.rotation.x += (v * dt) / 0.2));
      if (hum) {
        hum.o.frequency.setTargetAtTime(46 + v * 11, hum.a.currentTime, 0.04);
        hum.o2.frequency.setTargetAtTime(23 + v * 5.6, hum.a.currentTime, 0.04);
        hum.f.frequency.setTargetAtTime(260 + v * 90 + (gas ? 300 : 0), hum.a.currentTime, 0.05);
        hum.g.gain.setTargetAtTime(fly ? 0 : 0.012 + (gas ? 0.028 : 0) + v * 0.0012, hum.a.currentTime, 0.06);
      }
      for (const q in extra) {
        grown[q] = damp(grown[q], kind === q ? 1 : 0, 9, dt);
        extra[q].visible = grown[q] > 0.01;
        extra[q].scale.setScalar(Math.max(0.001, grown[q] * (1 + Math.sin(grown[q] * Math.PI) * 0.25)));
      }
      for (const q of skin) {
        q.m.color.copy(q.c).lerp(FROST, q.k * grown.ice);
        q.m.roughness = q.r + (0.07 - q.r) * grown.ice * q.k;
      }
      burn = damp(burn, fly ? 0 : gas ? 1 : 0.22, 10, dt);
      flames.forEach((q, i) => q.scale.set(1, 1, q.userData.s * (0.15 + burn) * (0.85 + Math.sin(time * 47 + i * 2) * 0.15)).setX(q.userData.s * (0.7 + burn * 0.3)).setY(q.userData.s * (0.7 + burn * 0.3)));
      if (kind === 'rocket' && gas && !fly && Math.random() < 0.5) puff(car.position, 0, 0);
      const beat = 1 + Math.max(0, Math.sin(time * (2.4 + v * 0.7))) ** 6 * (0.015 + v * 0.0035);
      mind.scale.set(1.62 * beat, 1.62 * beat, 1.62 * beat);
      mind.rotation.y = Math.sin(time * 0.25) * 0.12;
      puffs.forEach((q, i) => {
        q.t += dt;
        const f = clamp(1 - q.t / 0.7);
        q.p.addScaledVector(q.v, dt);
        dust.setMatrixAt(i, Mx.makeRotationAxis(up, i).scale(new THREE.Vector3().setScalar(f * (0.6 + q.t * 2) + 1e-4)).setPosition(q.p));
      });
      dust.instanceMatrix.needsUpdate = true;
    },
  };
}
