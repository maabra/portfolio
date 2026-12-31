import * as THREE from 'three';

export const S = 20; // the bust is 20 units tall
// Where the head is cut, from the hairline down to the chest
export const CUTS = [0.86, 0.76, 0.625, 0.55, 0.405, 0.215, 0.09].map((v) => v * S);
export const RAYS = 180;

// The model as plain numbers, 20 units tall, standing on zero
export function unpack(scene) {
  let mesh;
  scene.traverse((o) => o.isMesh && (mesh = o));
  scene.updateMatrixWorld(true);
  const src = mesh.geometry;
  const p = src.attributes.position;
  const out = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).multiplyScalar(S).toArray(out, i * 3);
  return { pos: out, attributes: { position: new THREE.BufferAttribute(out, 3), normal: src.attributes.normal, color: src.attributes.color }, index: src.index.array };
}

// One index list per layer. Triangles on a cut belong to both sides, the shader trims them.
export function bands({ pos, attributes, index }) {
  const lists = Array.from({ length: CUTS.length + 1 }, () => []);
  for (let t = 0; t < index.length; t += 3) {
    const a = pos[index[t] * 3 + 1];
    const b = pos[index[t + 1] * 3 + 1];
    const c = pos[index[t + 2] * 3 + 1];
    const lo = Math.min(a, b, c);
    const hi = Math.max(a, b, c);
    for (let k = 0; k < lists.length; k++) {
      if (hi >= (CUTS[k] ?? -1) && lo <= (CUTS[k - 1] ?? 99)) lists[k].push(index[t], index[t + 1], index[t + 2]);
    }
  }
  return lists.map((l) => {
    const g = new THREE.BufferGeometry();
    for (const k in attributes) g.setAttribute(k, attributes[k]);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, S / 2, 0), S);
    return g;
  });
}

// The outline of the head at height y: distance from the middle in 180 directions
export function outline({ pos, index }, y) {
  const seg = [];
  let x0 = 99;
  let x1 = -99;
  let z0 = 99;
  let z1 = -99;
  for (let t = 0; t < index.length; t += 3) {
    const e = [];
    for (let k = 0; k < 3; k++) {
      const a = index[t + k] * 3;
      const b = index[t + ((k + 1) % 3)] * 3;
      const ya = pos[a + 1] - y;
      const yb = pos[b + 1] - y;
      if (ya < 0 === yb < 0) continue;
      const f = ya / (ya - yb);
      e.push(pos[a] + (pos[b] - pos[a]) * f, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * f);
    }
    if (e.length !== 4) continue;
    seg.push(e);
    x0 = Math.min(x0, e[0], e[2]);
    x1 = Math.max(x1, e[0], e[2]);
    z0 = Math.min(z0, e[1], e[3]);
    z1 = Math.max(z1, e[1], e[3]);
  }
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  // stitch the cut segments into the exact closed contour so rims and caps never bridge concave corners
  const key = (x, z) => `${Math.round(x * 1e4)},${Math.round(z * 1e4)}`;
  const adj = new Map();
  seg.forEach(([ax, az, bx, bz], idx) => {
    const ka = key(ax, az);
    const kb = key(bx, bz);
    if (ka === kb) return;
    if (!adj.has(ka)) adj.set(ka, []);
    if (!adj.has(kb)) adj.set(kb, []);
    adj.get(ka).push({ x: bx, z: bz, k: kb, idx });
    adj.get(kb).push({ x: ax, z: az, k: ka, idx });
  });
  const used = new Set();
  let loop = [];
  for (let i = 0; i < seg.length; i++) {
    if (used.has(i)) continue;
    const [ax, az, bx, bz] = seg[i];
    const start = key(ax, az);
    let cur = key(bx, bz);
    if (start === cur) continue;
    used.add(i);
    const pts = [[ax - cx, az - cz], [bx - cx, bz - cz]];
    while (cur !== start) {
      const next = (adj.get(cur) || []).find((e) => !used.has(e.idx));
      if (!next) break;
      used.add(next.idx);
      cur = next.k;
      if (cur !== start) pts.push([next.x - cx, next.z - cz]);
    }
    if (pts.length > loop.length) loop = pts;
  }
  const r = new Float32Array(RAYS);
  const rMin = new Float32Array(RAYS).fill(Infinity);
  const step = (Math.PI * 2) / RAYS;
  for (const [ax, az, bx, bz] of seg) {
    const a = Math.atan2(az - cz, ax - cx);
    let d = Math.atan2(bz - cz, bx - cx) - a;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const from = Math.min(a, a + d);
    for (let i = Math.ceil(from / step); i * step <= from + Math.abs(d); i++) {
      const c = Math.cos(i * step);
      const s = Math.sin(i * step);
      const den = (bx - ax) * s - (bz - az) * c;
      if (Math.abs(den) < 1e-9) continue;
      const u = ((cx - ax) * s - (cz - az) * c) / den;
      const q = Math.abs(c) > Math.abs(s) ? (ax + (bx - ax) * u - cx) / c : (az + (bz - az) * u - cz) / s;
      const k = ((i % RAYS) + RAYS) % RAYS;
      if (q > r[k]) r[k] = q;
      if (q > 0 && q < rMin[k]) rMin[k] = q;
    }
  }
  for (let i = 0; i < RAYS; i++) {
    if (!r[i]) r[i] = r[(i + RAYS - 1) % RAYS];
    if (!Number.isFinite(rMin[i])) rMin[i] = r[i];
  }
  const at = (a) => {
    const f = ((((a / step) % RAYS) + RAYS) % RAYS);
    const i = Math.floor(f);
    return r[i] + (r[(i + 1) % RAYS] - r[i]) * (f - i);
  };
  // a calmer line for everything that is built inside (clamped to rMin so it stays inside concave folds)
  const soft = Float32Array.from(rMin, (_, i) => {
    let sum = 0;
    for (let k = -7; k <= 7; k++) sum += rMin[(i + k + RAYS) % RAYS];
    return Math.min(sum / 15, rMin[i]);
  });
  const inner = (a) => {
    const f = ((((a / step) % RAYS) + RAYS) % RAYS);
    const i = Math.floor(f);
    return soft[i] + (soft[(i + 1) % RAYS] - soft[i]) * (f - i) - 0.42;
  };
  return { cx, cz, r, at, inner, loop, w: x1 - x0, d: z1 - z0 };
}

// Flat surface between an outer boundary (polygon loop or radius function) and an optional inner hole
export function plate(outer, inner, up = 1) {
  if (Array.isArray(outer)) {
    const sy = up > 0 ? -1 : 1;
    const shape = new THREE.Shape(outer.map(([x, z]) => new THREE.Vector2(x, sy * z)));
    if (inner) {
      const hole = Array.from({ length: RAYS }, (_, i) => {
        const a = (i / RAYS) * Math.PI * 2;
        const r = inner(a, i);
        return new THREE.Vector2(Math.cos(a) * r, sy * Math.sin(a) * r);
      });
      shape.holes.push(new THREE.Path(hole));
    }
    const g = new THREE.ShapeGeometry(shape).rotateX(up > 0 ? -Math.PI / 2 : Math.PI / 2);
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / 24 + 0.5;
      uv[i * 2 + 1] = 0.5 - pos.getZ(i) / 24;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }
  const p = [];
  const idx = [];
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2;
    const o = outer(a, i);
    const n = inner ? inner(a, i) : 0;
    p.push(Math.cos(a) * o, 0, Math.sin(a) * o, Math.cos(a) * n, 0, Math.sin(a) * n);
    const q = i * 2;
    const m = ((i + 1) % RAYS) * 2;
    if (up > 0) idx.push(q, q + 1, m, m, q + 1, m + 1);
    else idx.push(q, m, q + 1, m, m + 1, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(p.length / 3 * 2 ? Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3] / 24 + 0.5, 0.5 - p[i * 3 + 2] / 24]).flat() : [], 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function wall(line, h) {
  const p = [];
  const idx = [];
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2;
    const r = line(a, i);
    p.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(a) * r, -h, Math.sin(a) * r);
    const q = i * 2;
    const m = ((i + 1) % RAYS) * 2;
    idx.push(q, q + 1, m, m, q + 1, m + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
