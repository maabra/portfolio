// node tools/animals.mjs : models Pip and the two dogs and writes public/models/animals.bin.
// Done here and not in the browser, because it would cost a slow phone more than a second.
import fs from 'node:fs';
import { CatmullRomCurve3, Vector3 } from 'three';
import { Clay } from './clay.js';

const both = (f) => [-1, 1].forEach(f);
const out = [];
const save = (name, clay, step) => {
  const g = clay.geo(step);
  const { position, normal, color } = g.attributes;
  const size = Math.max(...position.array.map(Math.abs));
  const idx = new Uint16Array(g.index.array);
  if (position.count > 65535) throw new Error(`${name} has too many points`);
  out.push({ name, size, n: position.count, m: idx.length, parts: [Int16Array.from(position.array, (v) => Math.round((v / size) * 32767)), idx, Int8Array.from(normal.array, (v) => Math.round(v * 127)), Uint8Array.from(color.array, (v) => Math.round(Math.sqrt(v) * 255))] });
};

{
  const y = '#ffb914';
  const o = '#f5871a';
  const c = new Clay()
    .egg(y, 0, 0.62, 0, 0.56, 0.52, 0.5)
    .egg(y, 0, 1.02, 0.02, 0.53, 0.48, 0.48, { k: 0.3 })
    .egg(y, 0, 0.52, -0.5, 0.13, 0.1, 0.16, { k: 0.18, rot: [0.6, 0, 0] });
  c.dye('#fff0c4', 0, 0.5, 0.42, 0.37, 0.33, 0.4, { soft: 0.07 });
  both((k) => {
    c.dye('#ff8f5e', k * 0.37, 0.9, 0.36, 0.13, 0.09, 0.2, { soft: 0.6, mix: 0.75 });
    for (const a of [-0.55, 0, 0.55]) c.limb(o, [k * 0.21, 0.08, 0.16], [k * 0.21 + Math.sin(a) * 0.17, 0.055, 0.16 + Math.cos(a) * 0.2], 0.06, 0.055, { k: 0.04 });
    c.limb(o, [k * 0.21, 0.2, 0.1], [k * 0.21, 0.07, 0.15], 0.065, 0.065, { k: 0.04 });
  });
  save('pip', c, 0.046);
  console.log('brows sit at', [0.15, 0.21, 0.28].map((x, i) => (c.skin(x, [1.29, 1.325, 1.31][i]) + 0.004).toFixed(3)).join(' '));
  const beak = new Clay().egg(o, 0, 0.945, 0.47, 0.125, 0.072, 0.08).limb(o, [0, 0.955, 0.5], [0, 0.915, 0.645], 0.07, 0.024, { k: 0.06 });
  save('beak', beak, 0.02);
  const w = new Clay().egg(o, 0, -0.17, 0, 0.085, 0.23, 0.17).limb(o, [0, -0.2, 0.08], [0.02, -0.33, 0.15], 0.075, 0.05).limb(o, [0, -0.25, 0], [0.02, -0.42, 0.04], 0.08, 0.05).limb(o, [0, -0.22, -0.08], [0.02, -0.38, -0.09], 0.07, 0.045);
  save('wing', w, 0.032);
}

{
  const body = new Clay();
  const head = new Clay();
  const tail = new Clay();
  // sits: white with chestnut patches, a blaze between long ears
  const w = '#fff6e8';
  const c = '#a84e1c';
  body.egg(w, 0, 0.42, -0.14, 0.38, 0.38, 0.42).egg(w, 0, 0.74, 0.1, 0.28, 0.36, 0.27, { k: 0.25 }).egg(w, 0, 0.66, 0.26, 0.2, 0.26, 0.16, { k: 0.12 });
  both((k) => {
    body.egg(w, k * 0.3, 0.26, -0.02, 0.17, 0.24, 0.3, { k: 0.08 }).egg(w, k * 0.36, 0.08, 0.26, 0.11, 0.08, 0.17, { k: 0.05 });
    body.limb(w, [k * 0.15, 0.55, 0.26], [k * 0.155, 0.12, 0.36], 0.12, 0.1, { k: 0.06 }).egg(w, k * 0.155, 0.085, 0.42, 0.115, 0.085, 0.14, { k: 0.04 });
  });
  body.dye(c, 0.02, 0.72, -0.42, 0.36, 0.4, 0.34, { soft: 0.08 }).dye(c, 0.42, 0.3, -0.12, 0.2, 0.2, 0.2, { soft: 0.1 });
  head.egg(w, 0, 0.05, 0, 0.4, 0.37, 0.36).egg(w, 0, -0.1, 0.27, 0.19, 0.135, 0.17, { k: 0.12 });
  both((k) => {
    head.egg(w, k * 0.085, -0.13, 0.35, 0.1, 0.085, 0.1, { k: 0.05 });
    head.dye(c, k * 0.31, 0.14, 0.04, 0.245, 0.34, 0.42, { soft: 0.07 });
    head.egg(c, k * 0.4, 0.0, -0.04, 0.1, 0.27, 0.19, { k: 0.06, rot: [0, 0, k * 0.16] });
    head.egg(c, k * 0.455, -0.2, -0.03, 0.095, 0.24, 0.175, { k: 0.1, rot: [0, 0, k * 0.08] });
  });
  // the tail goes out to the side and curls up, chestnut at the root, then white with long hair hanging from it
  const spine = new CatmullRomCurve3([[0, 0, 0.06], [-0.16, 0.03, -0.18], [-0.4, 0.14, -0.3], [-0.64, 0.38, -0.32], [-0.74, 0.7, -0.28], [-0.64, 0.98, -0.22], [-0.44, 1.1, -0.16]].map((q) => new Vector3(...q)));
  // long strands run along the tail side by side, the outer ones end earlier and peel away in a point
  const ease = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
  for (let i = 0; i < 7; i++) for (const layer of i ? [-1, 1] : [0]) {
    const end = 1 - i * 0.083 - (layer > 0 ? 0.04 : 0);
    const pts = [];
    for (let j = 0; j <= 30; j++) {
      const t = j / 30;
      const u = end * t;
      const along = spine.getTangentAt(u);
      const out = new Vector3(-along.y, along.x, 0).normalize();
      if (out.x > 0 && u < 0.75) out.negate();
      const q = spine.getPointAt(u).addScaledVector(out, i * 0.066 * ease(u / 0.5) + 0.075 * t ** 5 + 0.014 * Math.sin(u * 13 + i * 1.3)).addScaledVector(along, 0.1 * t ** 5);
      pts.push([q.x, q.y, q.z + layer * (0.055 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 0.01), 0.068 * (1 + 0.28 * Math.sin(Math.PI * t)) * (t < 0.55 ? 1 : 1 - 0.74 * ((t - 0.55) / 0.45) ** 1.5)]);
    }
    tail.strand(w, pts, { k: 0.03 });
  }
  tail.dye(c, -0.08, 0.04, -0.08, 0.3, 0.3, 0.3, { soft: 0.12 });
  save('cavalier', body, 0.05);
  save('cavalier head', head, 0.039);
  save('cavalier tail', tail, 0.028);
}

{
  const body = new Clay();
  const head = new Clay();
  const tail = new Clay();
  // stands: a cloud of orange locks on four short legs, a fox face in the middle
  const c = '#f09a3c';
  const d = '#dd7d24';
  const l = '#ffdca6';
  body.egg(c, 0, 0.62, -0.08, 0.42, 0.4, 0.46).egg(l, 0, 0.66, 0.26, 0.34, 0.36, 0.26, { k: 0.15 });
  both((k) => {
    body.limb(c, [k * 0.17, 0.4, 0.26], [k * 0.17, 0.1, 0.3], 0.1, 0.075, { k: 0.05 }).egg(l, k * 0.17, 0.07, 0.34, 0.09, 0.07, 0.115, { k: 0.04 });
    body.limb(c, [k * 0.19, 0.4, -0.3], [k * 0.19, 0.1, -0.3], 0.11, 0.075, { k: 0.05 }).egg(l, k * 0.19, 0.07, -0.26, 0.09, 0.07, 0.115, { k: 0.04 });
  });
  // locks lie like feathers, from the front to the back and down
  const lock = (to, color, n, r, len, mid, size, drop, skip) => {
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n;
      const u = i * 2.39996;
      const s = Math.sqrt(1 - v * v);
      const p = [Math.cos(u) * s, v, Math.sin(u) * s];
      if (skip(p)) continue;
      const a = p.map((q, j) => mid[j] + q * r[j]);
      to.limb(color(p), a, [a[0] + p[0] * len, a[1] + p[1] * len * 0.6 - drop, a[2] + p[2] * len - drop * 0.5], size, size * 0.52, { k: 0.085 });
    }
  };
  lock(body, (p) => (p[2] > 0.35 ? l : p[1] < -0.3 ? d : c), 46, [0.36, 0.34, 0.42], 0.13, [0, 0.66, -0.02], 0.15, 0.1, (p) => p[1] < -0.72);
  head.egg(c, 0, 0.02, 0, 0.35, 0.32, 0.3).egg(l, 0, -0.1, 0.24, 0.135, 0.1, 0.15, { k: 0.1 });
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + 0.24;
    const s = Math.sin(a);
    head.limb(s < -0.25 ? l : c, [Math.cos(a) * 0.29, s * 0.25 - 0.02, -0.02], [Math.cos(a) * 0.44, s * 0.36 - 0.07, -0.07], 0.145, 0.075, { k: 0.08 });
  }
  both((k) => {
    head.limb(c, [k * 0.2, 0.25, 0.0], [k * 0.265, 0.45, 0.0], 0.095, 0.035, { k: 0.05 });
    head.dye('#ffb9a0', k * 0.235, 0.37, 0.07, 0.045, 0.085, 0.05, { soft: 0.3 });
    head.dye(l, k * 0.17, -0.1, 0.25, 0.15, 0.1, 0.16, { soft: 0.35 });
    head.dye(l, k * 0.13, 0.17, 0.3, 0.05, 0.03, 0.09, { soft: 0.5 });
  });
  tail.egg(l, 0, 0.2, 0, 0.17, 0.26, 0.14);
  for (const [x, y, z] of [[-0.13, 0.2, 0.05], [0.13, 0.2, 0.05], [-0.09, 0.36, 0], [0.09, 0.36, 0], [0, 0.44, 0.03], [0, 0.24, 0.12]]) tail.limb(l, [x * 0.5, y - 0.08, z * 0.5], [x * 1.3, y + 0.05, z * 1.4], 0.12, 0.085, { k: 0.1 });
  save('pom', body, 0.05);
  save('pom head', head, 0.039);
  save('pom tail', tail, 0.045);
}

// a line of JSON, filled up to four bytes, then the numbers of every shape one after the other
let head = JSON.stringify(out.map(({ name, size, n, m }) => [name, size, n, m])) + '\n';
while (head.length % 4) head = ` ${head}`;
const bytes = [Buffer.from(head)];
for (const o of out) for (const p of o.parts) {
  const b = Buffer.from(p.buffer);
  bytes.push(b, Buffer.alloc((4 - (b.length % 4)) % 4));
}
fs.writeFileSync(new URL('../public/models/animals.bin', import.meta.url), Buffer.concat(bytes));
console.log(out.map((o) => `${o.name} ${o.n} points`).join(', '), Buffer.concat(bytes).length, 'bytes');
