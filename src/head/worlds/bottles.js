import * as THREE from 'three';
import { clamp, damp, smooth, tone } from '../../lib.jsx';
import { Build, canvasTexture } from '../build.js';
import errors from '../../data/errors.json';

// Between the eyes: the thesis. Bottles go round, the eyes follow, the low ones must go.
const COUNT = 13;
const LINE = 0.62; // the red line, as part of the bottle's height
const FROM = -1.05; // the belt leaves the machine on the right...
const SPAN = Math.PI * 2 - 1.05; // ...and comes back on the left
const SIDE = Math.PI / 3; // the eyes never turn further than this to the left or right
const REAL = errors.flatMap((e) => (e[4] === null ? [] : [e[4]]));

export function bottles(ctx) {
  const { group, inner } = ctx;
  const line = (a) => inner(a) - 0.98;
  const at = (a, y = 0, d = 0) => { const r = line(a) + d; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };
  ctx.floor((x) => {
    x.fillStyle = '#efe0c2';
    x.fillRect(-12, -12, 24, 24);
    for (let i = -12; i < 12; i++) for (let k = -12; k < 12; k++) {
      x.fillStyle = (i + k) & 1 ? '#e2cda2' : '#b9673a';
      x.fillRect(i * 0.62, k * 0.62, 0.6, 0.6);
    }
  }, { roughness: 0.35 });

  // the belt (runs from the right exit gate to the left entry gate, never through the back of the machine)
  const BELT_FROM = FROM + 0.14;
  const BELT_SPAN = SPAN - 0.28;
  const strip = (w0, w1, y0, y1, mat, uv) => {
    const p = [];
    const t = [];
    const idx = [];
    const M = 220;
    for (let i = 0; i <= M; i++) {
      const a = BELT_FROM + (i / M) * BELT_SPAN;
      const A = at(a, y0, w0);
      const B = at(a, y1, w1);
      p.push(...A.toArray(), ...B.toArray());
      t.push((i / M) * uv, 0, (i / M) * uv, 1);
      if (i < M) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = m.castShadow = true;
    group.add(m);
  };
  const rubber = canvasTexture(64, 64, (x) => {
    x.fillStyle = '#4a3a30';
    x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#2c211b';
    x.fillRect(0, 0, 8, 64);
    x.fillStyle = '#6a5444';
    x.fillRect(8, 0, 3, 64);
  });
  rubber.wrapS = THREE.RepeatWrapping;
  const steel = ctx.std({ color: 0xd8a04c, vertexColors: false, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  strip(-0.62, 0.62, 0.5, 0.5, ctx.std({ map: rubber, vertexColors: false, roughness: 0.8, side: THREE.DoubleSide }), 90 * (BELT_SPAN / (Math.PI * 2)));
  strip(-0.72, -0.62, 0.58, 0.58, steel, 1);
  strip(0.62, 0.72, 0.58, 0.58, steel, 1);
  strip(-0.72, -0.72, 0, 0.58, steel, 1);
  strip(-0.62, -0.62, 0.5, 0.58, steel, 1);

  const b = new Build();
  // the machine at the back of the head
  // the back of the head is narrow and uneven: the lid decides how far back the machine may stand
  const lid = { w: 4.1, d: 1.75 };
  let back = -99;
  for (let a = -Math.PI; a < 0; a += 0.02) if (Math.abs(Math.cos(a) * inner(a)) < lid.w / 2 + 0.1) back = Math.max(back, Math.sin(a) * inner(a));
  const mid = back + 0.08 + lid.d / 2;
  const face = mid + 0.8;
  b.soft(3.85, 3.1, 1.6, 0.35, '#c8452b', 0, 0, mid);
  b.soft(lid.w, 0.3, lid.d, 0.12, '#f2d9a4', 0, 3.06, mid);
  b.cyl(0.42, 0.9, '#e7b45c', -1.05, 3.3, mid, { r2: 0.3 }).cyl(0.55, 0.16, '#f2d9a4', -1.05, 4.15, mid);
  b.cyl(0.42, 0.55, '#e7b45c', 1.05, 3.3, mid, { r2: 0.42 }).ball(0.42, '#7cc3b5', 1.05, 3.85, mid);
  for (let i = 0; i < 5; i++) b.ball(0.09, ['#ffd873', '#7cc3b5', '#ffd873', '#f2d9a4', '#7cc3b5'][i], -0.7 + i * 0.35, 2.5, face, { sz: 0.6 });
  b.ring(0.62, 0.09, '#f2d9a4', 0, 1.35, face).cyl(0.6, 0.06, '#2a1a10', 0, 1.35, face - 0.02, { rx: Math.PI / 2 });
  for (const k of [-1, 1]) {
    const a = k > 0 ? FROM + 0.14 : FROM + SPAN - 0.14;
    const p = at(a);
    const ry = -a;
    // high enough for a whole bottle, cap included
    b.soft(1.75, 3.02, 0.36, 0.3, '#a5341f', p.x, 0.02, p.z, { ry }).box(1.16, 2.24, 0.4, '#1c100a', p.x, 0.5, p.z, { ry });
    // the housing between gate and machine, where the bottles appear and disappear
    const near = at(a, 0, -0.8);
    const far = at(a, 0, 0.8);
    const plan = new THREE.Shape([[k * 1.7, face - 0.12], [near.x, near.z], [far.x, far.z], [k * 1.7, mid - (k > 0 ? 1 : 0.76)]].map(([x, z]) => new THREE.Vector2(x, -z)));
    b.add(new THREE.ExtrudeGeometry(plan, { depth: 2.82, bevelSize: 0.05, bevelThickness: 0.05, bevelOffset: -0.05, bevelSegments: 2 }).translate(0, 0, 0.05).rotateX(-Math.PI / 2), '#c8452b');
  }
  // legs of the belt
  for (let i = 0; i < 14; i++) { const p = at(BELT_FROM + ((i + 0.5) / 14) * BELT_SPAN, 0, -0.66); b.cyl(0.07, 0.5, '#8a5a26', p.x, 0, p.z, { seg: 8 }); }
  // crates for what falls inward
  b.soft(2.6, 0.7, 1.6, 0.1, '#9b6230', 0, 0, 2.35).box(2.3, 0.05, 1.3, '#3a1e0e', 0, 0.68, 2.35);
  group.add(b.mesh(ctx.std({ roughness: 0.5 })));
  const dial = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.05).translate(0, 0.2, 0), ctx.std({ color: 0xff6a3d, vertexColors: false }));
  dial.position.set(0, 1.35, face + 0.06);
  group.add(dial);

  // the eyes
  const iris = canvasTexture(1024, 512, (x) => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 1024, 512);
    // the pole of the sphere looks at the bottle
    const ring = (y0, y1, c) => { x.fillStyle = c; x.fillRect(0, y0, 1024, y1 - y0); };
    ring(0, 132, '#5a2c10');
    ring(0, 124, '#a8652c');
    ring(0, 60, '#1a0c05');
    for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? 'rgba(255,205,120,.5)' : 'rgba(80,36,10,.45)'; x.fillRect(i * 11.4, 62, 5, 58); }
    for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(200,70,50,.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(i * 39, 330); x.lineTo(i * 39 + 14, 270); x.lineTo(i * 39 - 6, 225); x.stroke(); }
  });
  const eyeMat = ctx.phys({ map: iris, vertexColors: false, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const lidMat = ctx.std({ color: 0xd9a04a, vertexColors: false, metalness: 1, roughness: 0.32, side: THREE.DoubleSide });
  const eyes = [-1, 1].map((k) => {
    const g = new THREE.Group();
    g.position.set(k * 1.68, 1.55, -0.55);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.42, 48, 32).rotateX(Math.PI / 2), eyeMat);
    ball.castShadow = ball.receiveShadow = true;
    const lid = (up) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
      m.castShadow = true;
      m.userData.up = up;
      g.add(m);
      return m;
    };
    g.add(ball);
    group.add(g);
    return { g, ball, top: lid(1), low: lid(-1), to: new THREE.Quaternion() };
  });
  const socket = new Build();
  for (const k of [-1, 1]) socket.cyl(1.15, 0.6, '#8a4a22', k * 1.68, 0, -0.55, { r2: 0.95 });
  group.add(socket.mesh(ctx.std({ roughness: 0.5 })));

  // looking lights of the program
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffc35a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beams = eyes.map(() => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1, 20, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), beamMat);
    group.add(m);
    return m;
  });

  // the bottles
  const glassPts = [[0, 0], [0.36, 0], [0.42, 0.06], [0.42, 1.05], [0.36, 1.25], [0.17, 1.5], [0.15, 1.85], [0.19, 1.87], [0.19, 1.95], [0, 1.95]];
  const glassGeo = new THREE.LatheGeometry(glassPts.map((p) => new THREE.Vector2(...p)), 28);
  const glassMat = ctx.phys({ color: 0xcfeee6, vertexColors: false, transparent: true, opacity: 0.34, roughness: 0.06, clearcoat: 1, depthWrite: false });
  const juice = [0xf08a1d, 0xd8371f, 0x7fae2c, 0xf2b632].map((c) => ctx.phys({ color: c, vertexColors: false, roughness: 0.25, clearcoat: 0.6 }));
  const inside = [[0, 0], [0.33, 0], [0.38, 0.06], [0.38, 1.05], [0.32, 1.24], [0.14, 1.5]];
  const wide = (y) => { for (let i = 1; i < inside.length; i++) if (y <= inside[i][1]) { const [x0, y0] = inside[i - 1]; const [x1, y1] = inside[i]; return x0 + (x1 - x0) * ((y - y0) / (y1 - y0 || 1)); } return 0.14; };
  const fillGeo = (level) => {
    const h = level * 1.5;
    const pts = [...inside.filter((p) => p[1] < h - 0.01), [wide(h), h], [0, h]];
    return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 24);
  };
  const capMat = ctx.std({ color: 0xe9b45a, vertexColors: false, metalness: 0.9, roughness: 0.3 });
  const markMat = ctx.std({ color: 0xe02c1c, vertexColors: false, roughness: 0.5 });
  const ringGeo = new THREE.TorusGeometry(0.425, 0.022, 6, 40).rotateX(Math.PI / 2);
  const capGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18);
  const hitGeo = new THREE.CylinderGeometry(0.72, 0.72, 2.5, 8).translate(0, 1, 0);
  const none = new THREE.MeshBasicMaterial({ visible: false });
  let n = 0;
  const roll = (q) => {
    q.low = Math.random() < 0.36;
    q.level = q.low ? 0.2 + Math.random() * 0.24 : 0.82 + Math.random() * 0.13;
    q.est = clamp(q.level * 100 + REAL[Math.floor(Math.random() * REAL.length)], 0, 100);
    q.fill.geometry.dispose();
    q.fill.geometry = fillGeo(q.level);
    q.fill.material = juice[n++ % 4];
    q.seen = false;
    q.fly = null;
    q.grow = 1;
  };
  const line0 = Array.from({ length: COUNT }, (_, i) => {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.castShadow = true;
    const fill = new THREE.Mesh(fillGeo(0.5), juice[0]);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 1.98;
    const mark = new THREE.Mesh(ringGeo, markMat);
    mark.position.y = LINE * 1.5;
    fill.position.y = 0.03;
    glass.renderOrder = 2;
    const hit = new THREE.Mesh(hitGeo, none);
    g.add(fill, mark, cap, glass, hit);
    g.traverse((o) => o.isMesh && (o.castShadow = o !== hit));
    group.add(g);
    ctx.tap(hit, i);
    const q = { g, fill, s: i / COUNT, i };
    roll(q);
    return q;
  });

  // the look of a decision: a small lamp that pops up
  let mode = 'you';
  let you = { ok: 0, bad: 0 };
  let program = { ok: 0, bad: 0 };
  let note = '';
  let touched = false;
  const tell = () => ctx.state({ mode, you: { ...you }, program: { ...program }, note });
  const kick = (q, who) => {
    if (q.fly) return;
    const right = q.low;
    who[right ? 'ok' : 'bad']++;
    note = right ? 'hit' : 'fine';
    const a = FROM + q.s * SPAN;
    const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = right ? -1 : 1;
    q.fly = { t: 0, v: out.multiplyScalar(side * (right ? 3.2 : 4.2)).setY(right ? 6.5 : 7.5), r: new THREE.Vector3(Math.random() * 8 - 4, 0, Math.random() * 8 - 4) };
    if (touched) tone(right ? 780 : 190, 0.22, { type: 'triangle', vol: 0.12, slide: right ? 300 : -60 });
    tell();
  };
  let speed = 0;
  let watch = null;
  let blink = 3;
  let ray = 0;
  let pointer = null;
  const v = new THREE.Vector3();
  const z = new THREE.Vector3(0, 0, 1);
  const w = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  return {
    act(what, value) {
      if (what === 'mode') {
        touched = true;
        mode = value;
        note = '';
        tell();
      }
    },
    tap(i) {
      touched = true;
      if (mode === 'program') { mode = 'you'; note = ''; }
      kick(line0[i], you);
    },
    active(on) { if (on) tell(); },
    tick(dt, time, on) {
      speed = damp(speed, on ? (mode === 'program' ? 0.03 : 0.024) : 0.008, 2, dt);
      rubber.offset.x -= speed * dt * 90 * (SPAN / 6.283);
      dial.rotation.z = -Math.sin(time * 1.7) * 0.9;
      for (const q of line0) {
        if (q.fly) {
          q.fly.t += dt;
          q.fly.v.y -= 17 * dt;
          q.g.position.addScaledVector(q.fly.v, dt);
          q.g.rotation.x += q.fly.r.x * dt;
          q.g.rotation.z += q.fly.r.z * dt;
          if (q.fly.t > 0.95) q.g.scale.setScalar(Math.max(0.001, 1 - (q.fly.t - 0.95) * 4));
        }
        q.s += speed * dt;
        if (q.s >= 1) {
          if (!q.fly && q.low && on && touched && mode === 'you') { note = 'missed'; you.bad++; tell(); }
          q.s -= 1;
          roll(q);
          q.g.rotation.set(0, 0, 0);
          q.g.scale.setScalar(1);
        }
        if (!q.fly) {
          const a = FROM + q.s * SPAN;
          q.g.position.copy(at(a, 0.52));
          q.g.position.y += Math.abs(Math.sin(time * 9 + q.i * 2)) * 0.012;
          q.g.rotation.set(0, -a, Math.sin(time * 9 + q.i) * 0.012);
        }
      }
      // who gets looked at: the next low bottle, or the one the program is measuring
      const open = line0.filter((q) => !q.fly && eyes.every((e) => Math.abs(Math.atan2(q.g.position.x - e.g.position.x, q.g.position.z - e.g.position.z)) < SIDE)); // only what both eyes can reach
      let to = null;
      let seen = true; // in reach of the eyes
      if (mode === 'program' && on) {
        // what already went past the eyes is judged as well, quickly and without the light
        to = line0.filter((q) => !q.fly && !q.seen && (q.s > 0.5 || open.includes(q))).sort((a, b) => b.s - a.s)[0];
        seen = open.includes(to);
        if (to !== watch) ray = 0;
        ray += dt;
        if (to && ray > (seen ? 0.85 : 0.3)) {
          to.seen = true;
          if (to.est < LINE * 100) kick(to, program);
          else if (to.low) { program.bad++; note = 'missed'; tell(); }
        }
      } else to = pointer ?? open.filter((q) => q.low).sort((a, b) => b.s - a.s)[0] ?? open[0];
      watch = to;
      const goal = to?.g ? v.copy(to.g.position).setY(mode === 'program' ? 1.2 : 2.7) : to ? v.copy(to) : v.set(0, 1.5, 9);
      const beam = mode === 'program' && on && seen && to?.g ? smooth(0, 0.3, ray) * 0.4 : 0;
      beamMat.opacity = damp(beamMat.opacity, beam, 12, dt);
      blink -= dt;
      if (blink < -0.16) blink = 2 + Math.random() * 3.5;
      const shut = blink < 0 ? Math.sin((-blink / 0.16) * Math.PI) : 0;
      eyes.forEach((e, i) => {
        w.copy(goal).sub(e.g.position);
        const far = w.length();
        const aside = Math.atan2(w.x, w.z);
        if (Math.abs(aside) > SIDE) {
          const flat = Math.hypot(w.x, w.z);
          w.x = Math.sin(SIDE) * Math.sign(aside) * flat;
          w.z = Math.cos(SIDE) * flat;
        }
        e.to.setFromUnitVectors(z, w.normalize());
        e.ball.quaternion.slerp(e.to, 1 - Math.exp(-7 * dt));
        // lids open round the direction of view, so the eyes never stare
        Q.copy(e.ball.quaternion);
        const lift = 1.12 - shut * 1.12 - (mode === 'program' ? 0.18 : 0);
        w.set(0, 0, 1).applyQuaternion(Q);
        const yaw = Math.atan2(w.x, w.z);
        const pitch = Math.asin(clamp(w.y, -1, 1));
        e.top.rotation.set(-lift - pitch * 0.25, yaw, 0, 'YXZ');
        e.low.rotation.set(Math.PI + lift * 0.75 - pitch * 0.25, yaw, 0, 'YXZ');
        beams[i].position.copy(e.g.position);
        beams[i].quaternion.copy(e.to);
        if (seen && to?.g) beams[i].scale.set(1, 1, far); // without a bottle the light fades where it was
        beams[i].visible = beamMat.opacity > 0.01;
      });
    },
  };
}
