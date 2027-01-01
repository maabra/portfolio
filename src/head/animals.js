import * as THREE from 'three';
import { asset } from '../lib.jsx';
import { Build } from './build.js';

// The soft bodies are modelled by tools/animals.mjs, here they only arrive.
let file;
const load = () => (file ??= fetch(asset('models/animals.bin')).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))).then((b) => {
  const all = new Uint8Array(b);
  let at = all.indexOf(10) + 1;
  const list = JSON.parse(new TextDecoder().decode(all.subarray(0, at)));
  const take = (T, n) => { const a = new T(b, at, n); at += Math.ceil((n * T.BYTES_PER_ELEMENT) / 4) * 4; return a; };
  return Object.fromEntries(list.map(([name, size, n, m]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(take(Int16Array, n * 3), (v) => (v / 32767) * size), 3));
    g.setIndex(new THREE.BufferAttribute(take(Uint16Array, m), 1));
    g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(take(Int8Array, n * 3), (v) => v / 127), 3));
    g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(take(Uint8Array, n * 3), (v) => (v / 255) ** 2), 3));
    return [name, g];
  }));
}));
// nobody sees eyes without a head: the animal shows up when its shapes are there
const arrive = (ctx, animal, shapes) => {
  animal.visible = false;
  ctx.wait(load().then((all) => {
    shapes.forEach(([mesh, name]) => (mesh.geometry = all[name]));
    animal.visible = true;
  }));
  return animal;
};
const soft = (mat) => Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), mat), { castShadow: true, receiveShadow: true });

const both = (f) => [-1, 1].forEach(f);

// a lock of feathers that rolls up and gets thinner
function curl(build, color, [x, y, z], r, from, to, thick, thin) {
  const pts = Array.from({ length: 10 }, (_, i) => { const u = from + ((to - from) * i) / 9; const s = r * (1 - i * 0.055); return new THREE.Vector3(x + Math.cos(u) * s, y + Math.sin(u) * s, z); });
  const path = new THREE.CatmullRomCurve3(pts);
  const g = new THREE.TubeGeometry(path, 30, 1, 12);
  const v = g.attributes.position;
  const c = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < v.count; i++) {
    const u = Math.floor(i / 13) / 30;
    path.getPointAt(u, c);
    q.fromBufferAttribute(v, i).sub(c).multiplyScalar(u > 0.97 ? 0 : thick + (thin - thick) * u).add(c);
    v.setXYZ(i, q.x, q.y, q.z);
  }
  return build.add(g, color);
}

// Pip, the chick from the card game: one round body, a curl, big teal eyes, orange wings.
export function chick(ctx) {
  const g = new THREE.Group();
  const y = '#ffb914';
  const o = '#f5871a';
  const down = ctx.std({ roughness: 0.72 });
  const body = soft(down);
  g.add(body);
  const tuft = new Build();
  curl(tuft, y, [0.17, 1.6, 0.02], 0.19, 3.9, -1.0, 0.085, 0.035);
  curl(tuft, y, [-0.15, 1.53, 0], 0.13, -0.8, 3.3, 0.07, 0.03);
  g.add(tuft.mesh(down));

  const f = new Build();
  both((k) => {
    eye(f, [k * 0.205, 1.06, 0.385], [0.15, 0.175, 0.12], [k * 0.3, -0.2], [['#0b1716', 0.5], ['#0f7f76', 0.78], ['#0b3d3a', 0.9], ['#ffffff', 1.42], ['#3a1f0c', 1.75]], [[-0.28, 0.42, 0.26], [0.32, -0.3, 0.13]]);
    f.tube([[0.15, 1.29, 0.372], [0.21, 1.325, 0.317], [0.28, 1.31, 0.286]].map(([x, h, d]) => [k * x, h, d]), 0.016, '#a85f12', { seg: 10 });
  });
  g.add(f.mesh(ctx.std({ roughness: 0.16 }), false));
  const beak = soft(ctx.std({ roughness: 0.45 }));
  g.add(beak);

  // a wing hangs from the shoulder and ends in three feathers
  const wings = [-1, 1].map((k) => {
    const m = soft(down);
    m.scale.x = k;
    m.position.set(k * 0.53, 0.86, 0.04);
    g.add(m);
    return m;
  });
  g.wave = (v) => wings.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * v));
  return arrive(ctx, g, [[body, 'pip'], [beak, 'beak'], [wings[0], 'wing'], [wings[1], 'wing']]);
}

// An eye: coloured rings around the direction it looks in, so the edges stay sharp.
// rings: [colour, angle from the middle where it ends]; shines: [side, up, size]
function eye(build, [x, y, z], [a, b, c], [ry, rx], rings, shines) {
  const turn = (g) => g.rotateX(Math.PI / 2).scale(a, b, c).rotateX(rx).rotateY(ry);
  let from = 0;
  for (const [color, to] of rings) {
    build.add(turn(new THREE.SphereGeometry(1, 32, Math.max(3, Math.ceil((to - from) * 9)), 0, Math.PI * 2, from, to - from)), color, x, y, z);
    from = to;
  }
  for (const [side, up, size] of shines) build.add(new THREE.SphereGeometry(1.03, 16, 4, 0, Math.PI * 2, 0, size).rotateX(Math.PI / 2).rotateX(-up).rotateY(side).scale(a, b, c).rotateX(rx).rotateY(ry), '#ffffff', x, y, z);
  return build;
}

const DARK = [['#120a07', 0.62], ['#4a2510', 0.95], ['#120a07', 1.7]];
const SHINE = [[-0.34, 0.45, 0.27], [0.36, -0.32, 0.13]];

// The two breeds of the kennel. Head and tail move on their own.
export function dog(ctx, kind) {
  const g = new THREE.Group();
  const fur = ctx.std({ roughness: 0.78 });
  const gloss = ctx.std({ roughness: 0.16 });
  const [body, head, tail] = [soft(fur), soft(fur), soft(fur)];
  const face = new Build();
  const h = new THREE.Group();
  const t = new THREE.Group();
  if (kind === 'cavalier') {
    both((k) => eye(face, [k * 0.168, 0.045, 0.285], [0.098, 0.108, 0.08], [k * 0.28, 0], DARK, SHINE));
    face.ball(0.07, '#1c100c', 0, -0.035, 0.455, { sx: 1.15, sy: 0.78, sz: 0.7 });
    both((k) => face.tube([[0, -0.085, 0.468], [0, -0.125, 0.462], [k * 0.05, -0.16, 0.45], [k * 0.105, -0.145, 0.425]], 0.011, '#4a2214', { seg: 12 }));
    face.ball(0.05, '#ef7186', 0, -0.19, 0.415, { sy: 1.0, sz: 0.45 });
    h.position.set(0, 1.2, 0.16);
    t.position.set(-0.2, 0.3, -0.42);
    t.scale.setScalar(0.5);
  } else {
    both((k) => eye(face, [k * 0.145, 0.035, 0.235], [0.085, 0.092, 0.07], [k * 0.25, 0], DARK, SHINE));
    both((k) => face.tube([[0, -0.085, 0.398], [0, -0.115, 0.39], [k * 0.04, -0.143, 0.375], [k * 0.085, -0.125, 0.345]], 0.01, '#4a2214', { seg: 12 }));
    face.ball(0.055, '#1c100c', 0, -0.045, 0.39, { sx: 1.15, sy: 0.8, sz: 0.7 }).ball(0.042, '#ef7186', 0, -0.168, 0.345, { sz: 0.45 });
    h.position.set(0, 1.08, 0.3);
    t.position.set(0, 0.92, -0.42);
  }
  h.add(head, face.mesh(gloss, false));
  t.add(tail);
  g.add(body, h, t);
  return arrive(ctx, Object.assign(g, { head: h, tail: t }), [[body, kind], [head, `${kind} head`], [tail, `${kind} tail`]]);
}
