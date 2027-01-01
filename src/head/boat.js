import * as THREE from 'three';
import { Build } from './build.js';

// A small wooden sailing boat, the bow points along x and the water is at y = 0.
const L = 0.87;
// t runs from the stern (-1) to the bow (1)
const wide = (t) => 0.37 * (t < 0 ? 1 - 0.34 * t * t : (1 - t ** 2.3) ** 0.8);
const sheer = (t) => 0.3 + 0.07 * t * t + (t > 0 ? 0.15 * t ** 2.4 : 0);
const keel = (t) => -0.16 + (t > 0.45 ? 0.42 * ((t - 0.45) / 0.55) ** 2.2 : 0);
const long = (t, v) => t * L + (t > 0 ? 0.1 * t ** 3 * v : -0.05 * t * t * v);
// v goes from the keel (0) up to the edge (1), k is the side
const skin = (t, v, k, d = 0) => {
  const w = Math.max(0, wide(t) - d) * Math.sin((Math.min(1, v * 1.12) * Math.PI) / 2) ** 0.62 * (0.9 + 0.1 * v);
  return [long(t, v) * (1 - d * 0.5), keel(t) + d + (sheer(t) - keel(t) - d) * v, k * w];
};

// A surface over u and v. Both faces are built on demand, so thin cloth can be seen from everywhere.
export function sheet(f, nu, nv, flip = false) {
  const p = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
  const q = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i;
    const b = a + nu + 1;
    if (flip) q.push(a, b, a + 1, a + 1, b, b + 1);
    else q.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(q);
  g.computeVertexNormals();
  return g;
}

export function sailboat(ctx, paint) {
  const g = new THREE.Group();
  const b = new Build();
  const T = (u) => u * 2 - 1;
  for (const k of [-1, 1]) {
    // red below, white, a blue band at the top
    for (const [v0, v1, c] of [[0, 0.42, '#c9402a'], [0.42, 0.76, '#fff8ea'], [0.76, 1, '#2f74b5']]) b.add(sheet((u, v) => skin(T(u), v0 + (v1 - v0) * v, k), 40, 6, k < 0), c);
    b.add(sheet((u, v) => skin(T(u), 0.3 + 0.7 * v, k, 0.035), 40, 4, k > 0), '#b97a41');
    b.tube(Array.from({ length: 15 }, (_, i) => { const [x, y, z] = skin(T(i / 14), 1, k, 0.012); return [x, y, z]; }), 0.027, '#8a4f24', { seg: 48 });
    // the stern is closed
    b.add(sheet((u, v) => { const [x, y, z] = skin(-1, v, k); return [x, y, z * u]; }, 4, 10, k < 0), '#fff8ea');
    b.add(sheet((u, v) => { const [x, y, z] = skin(-1, 0.3 + 0.7 * v, k, 0.035); return [x, y, z * u]; }, 4, 4, k > 0), '#b97a41');
  }
  const e = skin(-1, 1, 1);
  b.box(0.05, 0.045, e[2] * 2 + 0.03, '#8a4f24', e[0], e[1] - 0.025, 0);
  // planks, two benches, the small deck at the bow
  const room = (x, y) => { let v = 0; while (v < 1 && skin(x / L, v, 1, 0.035)[1] < y) v += 0.01; return skin(x / L, v, 1, 0.035)[2] * 2; }; // width inside the hull at this height
  for (let i = 0; i < 17; i++) { const x = -0.76 + i * 0.085; b.box(0.077, 0.02, Math.min(room(x - 0.04, 0.09), room(x + 0.04, 0.09)), i % 2 ? '#d79a5b' : '#c98a4b', x, 0.09, 0); }
  for (const x of [-0.5, -0.1]) b.box(0.15, 0.03, Math.min(room(x - 0.07, 0.235), room(x + 0.07, 0.235)) + 0.015, '#e0a765', x, 0.235, 0);
  for (const k of [-1, 1]) b.add(sheet((u, v) => { const [x, y, z] = skin(0.5 + 0.47 * u, 1, k, 0.03); return [x, y - 0.01 + 0.03 * (1 - v * v), z * v]; }, 14, 6, k > 0), '#e0a765');
  // rudder and tiller
  b.box(0.13, 0.42, 0.03, '#8a4f24', e[0] - 0.07, -0.1, 0).box(0.42, 0.03, 0.03, '#a8652c', e[0] + 0.12, 0.38, 0, { rz: 0.1 });
  // mast, stays, the life ring
  b.cyl(0.032, 1.5, '#9a5a2a', 0.2, 0.08, 0, { r2: 0.02, seg: 12 }).ball(0.038, '#f0c477', 0.2, 1.59, 0);
  const top = [0.2, 1.47, 0];
  for (const to of [skin(0.97, 1, 1), skin(0.02, 1, 1), skin(0.02, 1, -1)]) b.tube([top, to.map((q, i) => (q + top[i]) / 2), to], 0.006, '#6b4a30', { seg: 2 });
  const [rx, ry, rz] = skin(-0.42, 0.8, 1);
  for (let i = 0; i < 4; i++) b.ring(0.1, 0.03, '#fffaf0', rx, ry - 0.02, rz + 0.03, { arc: 0.8, rz: i * 1.5708, seg: 8 }).ring(0.1, 0.031, '#e2492a', rx, ry - 0.02, rz + 0.03, { arc: 0.78, rz: i * 1.5708 + 0.8, seg: 8 });
  const hull = b.mesh(paint);

  // the sail hangs between boom and gaff and swings around the mast
  const s = new Build();
  const A = [[-0.02, 0.55], [-0.86, 0.49], [-0.68, 1.43], [-0.02, 1.15]];
  const belly = (u, v) => 0.15 * Math.sin(Math.PI * u ** 0.8) * (0.35 + 0.65 * Math.sin(Math.PI * (0.12 + v * 0.76)));
  const cloth = (u, v, side) => [0, 1].map((i) => (A[0][i] * (1 - u) + A[1][i] * u) * (1 - v) + (A[3][i] * (1 - u) + A[2][i] * u) * v).concat(belly(u, v) + side * 0.006);
  const jib = (u, v, side) => { const w = u * (1 - v); return [0.08 + v * -0.02 + w * 0.56, 0.52 + v * 0.74 + w * 0.03, 0.08 * Math.sin(Math.PI * u) * (1 - v) + side * 0.006]; };
  const bands = ['#fff6e2', '#fff6e2', '#ef7f2d', '#fff6e2', '#ef7f2d', '#fff6e2', '#fff6e2'];
  bands.forEach((c, i) => { for (const k of [-1, 1]) s.add(sheet((u, v) => cloth(u, (i + v) / bands.length, k), 16, 4, k < 0), c); });
  for (const k of [-1, 1]) s.add(sheet((u, v) => jib(u, v, k), 10, 14, k < 0), '#ffd06a');
  s.tube([[0, 0.54, 0], [-0.45, 0.508, 0], [-0.92, 0.475, 0]], 0.02, '#9a5a2a', { seg: 4 }).tube([[0.02, 1.145, 0], [-0.33, 1.298, 0], [-0.74, 1.47, 0]], 0.017, '#9a5a2a', { seg: 4 });
  const sail = new THREE.Group();
  sail.position.x = 0.2;
  sail.add(s.mesh(paint));

  const flag = new THREE.Group();
  flag.position.set(0.2, 1.53, 0);
  const f = new Build();
  for (const k of [-1, 1]) f.add(sheet((u, v) => [-0.02 - u * 0.3, (v - 0.5) * 0.13 * (1 - u), 0.025 * Math.sin(u * 6) + k * 0.004], 10, 2, k < 0), '#e2492a');
  flag.add(f.mesh(paint));
  const ship = new THREE.Group();
  ship.add(hull, sail, flag);

  // foam where the hull meets the water, two rings that run outwards
  const line = (d) => (u) => { const a = u * Math.PI * 2; const c = Math.cos(a); const n = Math.sin(a); return [0.03 + c * (0.87 + d), 0, Math.sign(n) * Math.abs(n) ** (c < 0 ? 1 + c * 0.5 : 1 + c * 0.25) * (0.33 + d)]; };
  const foam = [0, 1].map((i) => {
    const [p, q] = [line(i ? 0.06 : -0.02), line(i ? 0.085 : 0.045)];
    const m = new THREE.Mesh(sheet((u, v) => p(u).map((n, j) => n + (q(u)[j] - n) * v), 90, 1, true), ctx.basic({ color: 0xf4fffb, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    m.position.y = 0.012 + i * 0.004;
    g.add(m);
    return m;
  });
  g.add(ship);
  return Object.assign(g, {
    sail(time, push) {
      const wild = 1 + push * 2.5;
      ship.position.y = Math.sin(time * 1.6) * 0.022;
      ship.rotation.set(Math.sin(time * 1.1) * 0.05 * wild, 0, Math.sin(time * 1.6 - 0.8) * 0.028 * wild);
      sail.rotation.y = 0.16 + Math.sin(time * 0.7) * 0.1;
      flag.rotation.y = 0.3 + Math.sin(time * 3.1) * 0.3;
      const k = (time * 0.4) % 1;
      foam[1].scale.set(1 + k * 0.12, 1, 1 + k * 0.3);
      foam[1].material.opacity = 0.7 * (1 - k) * Math.min(1, k * 6);
    },
  });
}
