import * as THREE from 'three';

// Modelling clay: round forms that melt into each other, so an animal is one body and not a pile of balls.
// Every form is a distance function, the surface is where the distance is zero.
const E = new THREE.Euler();
const Q = new THREE.Quaternion();
const V = new THREE.Vector3();
const turned = (r) => (r ? new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(Q.setFromEuler(E.set(...r)).invert())).elements : null);

export class Clay {
  forms = [];
  dyes = [];
  // k says how far a form melts into what is already there
  egg(color, x, y, z, a, b = a, c = a, { k = 0.1, rot } = {}) {
    const m = turned(rot);
    const R = Math.max(a, b, c);
    this.forms.push({ k, c: new THREE.Color(color), x, y, z, R, box: [x - R, y - R, z - R, x + R, y + R, z + R], d: (px, py, pz) => {
      let u = px - x; let v = py - y; let w = pz - z;
      if (m) [u, v, w] = [m[0] * u + m[3] * v + m[6] * w, m[1] * u + m[4] * v + m[7] * w, m[2] * u + m[5] * v + m[8] * w];
      const p = Math.hypot(u / a, v / b, w / c);
      const q = Math.hypot(u / (a * a), v / (b * b), w / (c * c));
      return q < 1e-9 ? -Math.min(a, b, c) : (p * (p - 1)) / q;
    } });
    return this;
  }
  // a rounded cone from p (radius a) to q (radius b)
  limb(color, p, q, a, b = a, { k = 0.06 } = {}) {
    const [bx, by, bz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const l = bx * bx + by * by + bz * bz;
    const R = Math.sqrt(l) / 2 + Math.max(a, b);
    this.forms.push({ k, c: new THREE.Color(color), x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, R, box: [0, 1, 2].map((i) => Math.min(p[i] - a, q[i] - b)).concat([0, 1, 2].map((i) => Math.max(p[i] + a, q[i] + b))), d: (px, py, pz) => {
      const u = px - p[0]; const v = py - p[1]; const w = pz - p[2];
      const t = Math.min(1, Math.max(0, (u * bx + v * by + w * bz) / l));
      return Math.hypot(u - bx * t, v - by * t, w - bz * t) - a - (b - a) * t;
    } });
    return this;
  }
  // one smooth lock of hair through many points, each with its own radius
  strand(color, pts, { k = 0.02 } = {}) {
    const at = [0, 1, 2].map((i) => pts.reduce((v, q) => v + q[i], 0) / pts.length);
    const R = Math.max(...pts.map((q) => Math.hypot(q[0] - at[0], q[1] - at[1], q[2] - at[2]) + q[3]));
    this.forms.push({ k, c: new THREE.Color(color), x: at[0], y: at[1], z: at[2], R, box: [0, 1, 2].map((i) => Math.min(...pts.map((q) => q[i] - q[3]))).concat([0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i] + q[3])))), d: (px, py, pz) => {
      let d = 1e9;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1];
        const q = pts[i];
        const [bx, by, bz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const [u, v, w] = [px - p[0], py - p[1], pz - p[2]];
        const t = Math.min(1, Math.max(0, (u * bx + v * by + w * bz) / (bx * bx + by * by + bz * bz)));
        d = Math.min(d, Math.hypot(u - bx * t, v - by * t, w - bz * t) - p[3] - (q[3] - p[3]) * t);
      }
      return d;
    } });
    return this;
  }
  // paint on the finished surface
  dye(color, x, y, z, a, b = a, c = a, { soft = 0.12, rot, mix = 1 } = {}) {
    this.dyes.push({ c: new THREE.Color(color), x, y, z, a, b, c2: c, soft, mix, m: turned(rot) });
    return this;
  }
  at(px, py, pz, out, list = this.forms) {
    let d = 1e9;
    for (const f of list) {
      const far = Math.hypot(px - f.x, py - f.y, pz - f.z) - f.R;
      if (far > d + f.k && d < 1e8) continue;
      const e = f.d(px, py, pz);
      if (d > 1e8) { d = e; if (out) out.copy(f.c); continue; }
      if (out) {
        const n = Math.min(f.k, 0.05) + 1e-4;
        out.lerp(f.c, THREE.MathUtils.smoothstep(d - e, -n, n));
      }
      const h = Math.max(0, 1 - Math.abs(d - e) / f.k);
      d = Math.min(d, e) - h * h * f.k * 0.25;
    }
    return d;
  }
  tint(px, py, pz, out) {
    for (const f of this.dyes) {
      let u = px - f.x; let v = py - f.y; let w = pz - f.z;
      const m = f.m;
      if (m) [u, v, w] = [m[0] * u + m[3] * v + m[6] * w, m[1] * u + m[4] * v + m[7] * w, m[2] * u + m[5] * v + m[8] * w];
      const r = Math.hypot(u / f.a, v / f.b, w / f.c2);
      out.lerp(f.c, f.mix * (1 - THREE.MathUtils.smoothstep(r, 1 - f.soft, 1 + f.soft)));
    }
  }
  // where the surface is when you look from the front, for eyes, brows and noses
  skin(x, y) {
    let z = 2;
    for (let i = 0; i < 60; i++) z -= Math.max(0.0005, this.at(x, y, z) * 0.8);
    return z;
  }
  geo(step = 0.04) {
    const lo = [0, 1, 2].map((i) => Math.min(...this.forms.map((f) => f.box[i])) - step * 2);
    const hi = [3, 4, 5].map((i) => Math.max(...this.forms.map((f) => f.box[i])) + step * 2);
    const B = 4;
    const [nx, ny, nz] = lo.map((v, i) => Math.ceil((hi[i] - v) / step / B) * B + 1);
    const F = new Float32Array(nx * ny * nz);
    const id = (i, j, k) => i + nx * (j + ny * k);
    // whole blocks far away from the surface are skipped
    const near = step * B * 0.87 * 1.5;
    const [bx, by] = [Math.ceil(nx / B), Math.ceil(ny / B)];
    const blocks = [];
    for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
      const c = this.at(lo[0] + (I + B / 2 - 0.5) * step, lo[1] + (J + B / 2 - 0.5) * step, lo[2] + (K + B / 2 - 0.5) * step);
      const skip = Math.abs(c) > near;
      // and inside a block only the forms that can reach it count
      const [mx, my, mz] = [lo[0] + (I + B / 2) * step, lo[1] + (J + B / 2) * step, lo[2] + (K + B / 2) * step];
      const list = skip ? null : this.forms.filter((f) => Math.hypot(mx - f.x, my - f.y, mz - f.z) - f.R < near * 2 + f.k);
      blocks[I / B + bx * (J / B + by * (K / B))] = list;
      for (let k = K; k < Math.min(nz, K + B); k++) for (let j = J; j < Math.min(ny, J + B); j++) for (let i = I; i < Math.min(nx, I + B); i++) F[id(i, j, k)] = skip ? c : this.at(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step, null, list);
    }
    const cell = new Int32Array(F.length).fill(-1);
    const pos = [];
    const nor = [];
    const col = [];
    const C = new THREE.Color();
    const e = step * 0.3;
    const v = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let n = 0; let x = 0; let y = 0; let z = 0;
      let inside = 0;
      for (let q = 0; q < 8; q++) { v[q] = F[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) inside++; }
      if (!inside || inside === 8) continue;
      for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) {
        if (q & b || v[q] < 0 === v[q | b] < 0) continue;
        const t = v[q] / (v[q] - v[q | b]);
        x += (q & 1) + (b === 1 ? t : 0);
        y += ((q >> 1) & 1) + (b === 2 ? t : 0);
        z += (q >> 2) + (b === 4 ? t : 0);
        n++;
      }
      const near = blocks[Math.floor(i / B) + bx * (Math.floor(j / B) + by * Math.floor(k / B))] ?? this.forms;
      x = lo[0] + (i + x / n) * step;
      y = lo[1] + (j + y / n) * step;
      z = lo[2] + (k + z / n) * step;
      for (let r = 0; r < 2; r++) {
        V.set(this.at(x + e, y, z, null, near) - this.at(x - e, y, z, null, near), this.at(x, y + e, z, null, near) - this.at(x, y - e, z, null, near), this.at(x, y, z + e, null, near) - this.at(x, y, z - e, null, near)).normalize();
        if (r) break;
        const d = THREE.MathUtils.clamp(this.at(x, y, z, null, near), -step / 2, step / 2);
        x -= V.x * d; y -= V.y * d; z -= V.z * d;
      }
      this.at(x, y, z, C, near);
      this.tint(x, y, z, C);
      cell[id(i, j, k)] = pos.length / 3;
      pos.push(x, y, z);
      nor.push(V.x, V.y, V.z);
      col.push(C.r, C.g, C.b);
    }
    const idx = [];
    const quad = (a, b, c, d, flip) => (flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d));
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s = F[id(i, j, k)] < 0;
      if (s !== F[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !s);
      if (s !== F[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !s);
      if (s !== F[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !s);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }
  mesh(mat, step) {
    const m = new THREE.Mesh(this.geo(step), mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}
