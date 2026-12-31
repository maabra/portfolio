import * as THREE from 'three';
import { clamp, damp, tone } from '../../lib.jsx';
import { Build, canvasTexture, rounded } from '../build.js';

// In the mouth: three servers and two databases. Everything I say goes through them.
// The mouth is not even: it has less room on the right, so its middle lies left of 0.
const AT = {
  you: [-1.72, 1.25, 2.3], guest: [0.66, 1.25, 2.3],
  s0: [-2.65, 1.5, -0.1], s1: [-0.25, 1.5, -0.4], s2: [2.15, 1.5, -0.1],
  d0: [-1.5, 1.7, -2.8], d1: [1.4, 1.7, -2.8],
};
const NAMES = ['s0', 's1', 's2', 'd0', 'd1'];
const LINES = ['hello??', 'is this on', 'test', 'test 2', 'why is it teal', 'brb', 'lol', 'server 3 says hi', '42', 'anyone here'];

export function chat(ctx) {
  const { group, inner, calm } = ctx;
  ctx.floor((x) => {
    x.fillStyle = '#b5303c';
    x.fillRect(-12, -12, 24, 24);
    const g = x.createRadialGradient(0, 1.2, 0.5, 0, 0.6, 5.6);
    g.addColorStop(0, '#f08a86');
    g.addColorStop(0.75, '#dc5f62');
    g.addColorStop(1, 'rgba(181,48,60,0)');
    x.fillStyle = g;
    x.fillRect(-12, -12, 24, 24);
    x.strokeStyle = 'rgba(120,20,34,.45)';
    x.lineWidth = 0.12;
    x.beginPath();
    x.moveTo(0, -4.4);
    x.lineTo(0, 4.6);
    x.stroke();
    for (let i = 0; i < 1500; i++) {
      x.fillStyle = i % 2 ? 'rgba(255,190,180,.35)' : 'rgba(140,24,40,.18)';
      x.beginPath();
      x.arc((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 10, 0.03 + Math.random() * 0.04, 0, 7);
      x.fill();
    }
  }, { roughness: 0.28 });

  // teeth all round
  const n = 30;
  const tooth = rounded(0.86, 0.95, 0.5, 0.24).translate(0, 0.36, 0);
  const teeth = new THREE.InstancedMesh(tooth, ctx.phys({ color: 0xfff6e2, vertexColors: false, roughness: 0.18, clearcoat: 0.9 }), n);
  teeth.castShadow = teeth.receiveShadow = true;
  teeth.frustumCulled = false;
  const o = new THREE.Object3D();
  let a = 0;
  // even steps along the line, not along the angle
  const pts = Array.from({ length: 721 }, (_, i) => { const q = (i / 720) * Math.PI * 2; const r = inner(q) - 0.3; return [Math.cos(q) * r, Math.sin(q) * r, q]; });
  const len = [0];
  for (let i = 1; i < pts.length; i++) len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  for (let i = 0; i < n; i++) {
    while (len[a] < (len.at(-1) * i) / n) a++;
    const q = pts[Math.min(720, a + 3)];
    const p = pts[Math.max(0, a - 3)];
    o.position.set(pts[a][0], 0, pts[a][1]);
    o.rotation.y = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
    o.scale.set(len.at(-1) / n / 0.9, i % 5 === 2 ? 0.86 : 1, 1);
    o.updateMatrix();
    teeth.setMatrixAt(i, o.matrix);
    if (i === 24) teeth.setColorAt(i, new THREE.Color('#f0b73c'));
    else teeth.setColorAt(i, new THREE.Color('#ffffff'));
  }
  group.add(teeth);

  const b = new Build();
  // cables on the floor
  const wire = (u, w, c) => {
    const [x0, , z0] = AT[u];
    const [x1, , z1] = AT[w];
    b.tube([[x0, 0.07, z0], [x0 + (x1 - x0) * 0.25, 0.07, z0 + (z1 - z0) * 0.35], [x0 + (x1 - x0) * 0.75, 0.07, z0 + (z1 - z0) * 0.65], [x1, 0.07, z1]], 0.055, c);
  };
  for (const s of ['s0', 's1', 's2']) { wire('you', s, '#3b2418'); wire('guest', s, '#3b2418'); wire(s, 'd0', '#f0b73c'); wire(s, 'd1', '#3f8f9e'); }
  // two old screens
  for (const k of ['you', 'guest']) {
    const [x, , z] = AT[k];
    const ry = Math.PI;
    b.soft(2.1, 0.42, 1.15, 0.08, '#d9d2c0', x, 0.02, z, {}).soft(1.95, 1.55, 0.95, 0.12, '#e8e2d2', x, 0.42, z, { ry });
    b.box(1.3, 0.05, 0.03, '#8b8474', x, 0.24, z + 0.585);
  }
  group.add(b.mesh(ctx.std({ roughness: 0.55 })));
  const talk = { you: [], guest: [] };
  const screens = ['you', 'guest'].map((k) => {
    const t = canvasTexture(384, 288, () => {});
    t.redraw((x) => paint(x, k));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.2), ctx.std({ map: t, vertexColors: false, roughness: 0.3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }));
    // the screens look up at the visitor
    m.position.set(AT[k][0], 1.2, AT[k][2] + 0.485);
    group.add(m);
    return t;
  });
  function paint(x, k) {
    x.fillStyle = '#0b8584';
    x.fillRect(0, 0, 384, 288);
    x.fillStyle = '#c9c6bd';
    x.fillRect(14, 14, 356, 260);
    x.fillStyle = k === 'you' ? '#132a86' : '#7a2a12';
    x.fillRect(20, 20, 344, 44);
    x.fillStyle = '#fff';
    x.font = '700 34px Verdana, sans-serif';
    x.fillText(k === 'you' ? 'Lobby: me' : 'Lobby: you', 30, 53);
    x.fillRect(22, 72, 340, 194);
    x.font = '700 44px Verdana, sans-serif';
    talk[k].slice(-3).forEach((m, i) => {
      x.fillStyle = m.lost ? '#d0301c' : '#1a1a1a';
      x.fillText(m.text.slice(0, 13), 34, 122 + i * 58);
      if (m.lost) x.fillRect(34, 104 + i * 58, Math.min(316, m.text.length * 27), 6);
    });
  }

  const none = new THREE.MeshBasicMaterial({ visible: false });
  const lampGeo = new THREE.SphereGeometry(0.1, 12, 10);
  const boxes = {};
  for (const k of NAMES) {
    const [x, , z] = AT[k];
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const c = new Build();
    const lamps = [];
    if (k[0] === 's') {
      c.soft(1.5, 2.5, 1.3, 0.14, '#2f6d78', 0, 0.02, 0).box(1.24, 2.16, 0.06, '#17363d', 0, 0.2, 0.64);
      for (let i = 0; i < 5; i++) c.soft(1.12, 0.3, 0.12, 0.05, '#4d97a3', 0, 0.3 + i * 0.4, 0.67).box(0.5, 0.05, 0.02, '#17363d', 0.2, 0.42 + i * 0.4, 0.735);
      for (let i = 0; i < 5; i++) lamps.push([-0.38, 0.45 + i * 0.4, 0.74]);
      c.cyl(0.36, 0.1, '#17363d', 0, 2.52, -0.05, { seg: 24 });
    } else {
      for (let i = 0; i < 3; i++) c.lathe([[0, 0], [1, 0], [1.08, 0.08], [1.08, 0.62], [1, 0.7], [0, 0.7]], k === 'd0' ? '#f0b73c' : '#3f8f9e', 0, 0.04 + i * 0.78, 0, { seg: 36 });
      for (let i = 0; i < 3; i++) lamps.push([0.2, 0.42 + i * 0.78, 1.05]);
    }
    const mat = ctx.phys({ roughness: 0.35, clearcoat: 0.5 });
    const m = c.mesh(mat);
    g.add(m);
    const on = ctx.std({ color: 0x9dff9a, vertexColors: false, emissive: 0x35ff4a, emissiveIntensity: 1.6 });
    lamps.forEach((p) => { const l = new THREE.Mesh(lampGeo, on); l.position.set(...p); g.add(l); });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(k[0] === 's' ? 2 : 2.5, 3, 1.9).translate(0, 1.5, 0), none);
    ctx.tap(hit, k);
    g.add(hit);
    let fan = null;
    if (k[0] === 's') {
      fan = new THREE.Mesh(new Build().box(0.6, 0.03, 0.1, '#d8f0f0', 0, 0, 0).box(0.1, 0.03, 0.6, '#d8f0f0', 0, 0, 0).geo(), ctx.std({}));
      fan.position.set(0, 2.64, -0.05);
      g.add(fan);
    }
    group.add(g);
    boxes[k] = { g, mat, on, fan, live: true, v: 1, shake: 0, hop: 0 };
  }
  // number plates
  NAMES.forEach((k) => {
    const s = k[0] === 's';
    const t = canvasTexture(128, 128, (x) => {
      x.fillStyle = '#fff6e2';
      x.beginPath();
      x.arc(64, 64, 62, 0, 7);
      x.fill();
      x.fillStyle = '#7a1b2a';
      x.textAlign = 'center';
      x.font = '700 88px Jost, sans-serif';
      x.fillText(+k[1] + 1, 64, 95);
    });
    const m = new THREE.Mesh(new THREE.CircleGeometry(s ? 0.3 : 0.4, 28), ctx.std({ map: t, vertexColors: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(s ? 0 : 0, s ? 2.71 : 2.42, s ? -0.05 : 0);
    if (s) m.scale.setScalar(0.9);
    boxes[k].g.add(m);
  });

  // letters on their way
  const letterGeo = new Build().soft(0.62, 0.42, 0.07, 0.03, '#fffaf0', 0, -0.21, 0).box(0.36, 0.025, 0.09, '#d8371f', -0.13, 0.03, 0, { rz: -0.62 }).box(0.36, 0.025, 0.09, '#d8371f', 0.13, 0.03, 0, { rz: 0.62 }).geo();
  const letterMat = ctx.std({ roughness: 0.5, side: THREE.DoubleSide });
  const mail = Array.from({ length: 26 }, () => {
    const m = new THREE.Mesh(letterGeo, letterMat);
    m.castShadow = true;
    m.visible = false;
    group.add(m);
    return { m, busy: false };
  });
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const fly = (u, w, ms = 0.55) => new Promise((done) => {
    const l = mail.find((q) => !q.busy);
    if (!l) return done();
    Object.assign(l, { busy: true, t: 0, ms: calm ? 0.1 : ms, a: AT[u], b: AT[w], done, fall: null });
  });
  const bounce = (k) => {
    boxes[k].shake = 1;
    const l = mail.find((q) => !q.busy);
    if (l) Object.assign(l, { busy: true, t: 0, ms: 1, a: AT[k], fall: new THREE.Vector3((Math.random() - 0.5) * 5, 5.5, 2 + Math.random() * 3), done() {} });
  };

  let log = 'hello';
  let num = 0;
  let touched = false;
  let alive = true;
  const tell = (l, k = 0) => { log = l; num = k; ctx.state({ log, n: num }); };
  const write = (k, text, lost) => {
    talk[k].push({ text, lost });
    screens[k === 'you' ? 0 : 1].redraw((x) => paint(x, k));
  };
  // the path of the real backend: any server, then database 1, then database 2
  const send = async (text, quiet) => {
    const s = Math.floor(Math.random() * 3);
    const k = `s${s}`;
    await fly('you', k);
    if (!alive) return false;
    if (!boxes[k].live) { bounce(k); write('you', text, true); if (!quiet) tell('server', s + 1); return false; }
    boxes[k].hop = 1;
    await fly(k, 'd0');
    if (!boxes.d0.live) { bounce('d0'); write('you', text, true); if (!quiet) tell('db1'); return false; }
    boxes.d0.hop = 1;
    await fly(k, 'd1');
    if (boxes.d1.live) boxes.d1.hop = 1; else bounce('d1');
    write('you', text);
    await fly(k, 'guest');
    write('guest', text);
    if (touched) tone(880, 0.09, { type: 'square', vol: 0.03 });
    if (!quiet) tell(boxes.d1.live ? 'twice' : 'db2');
    return true;
  };
  write('you', 'hello');
  write('guest', 'hello');
  let wait = 2.5;
  return {
    async act(what, value) {
      touched = true;
      wait = 1e9;
      if (what === 'send') send(value ?? 'hello');
      if (what === 'ten') {
        tell('busy');
        const r = await Promise.all(LINES.map((m, i) => new Promise((ok) => setTimeout(() => ok(send(m, true)), i * 130))));
        if (alive) tell('ten', r.filter(Boolean).length);
      }
    },
    tap(k) {
      touched = true;
      const m = boxes[k];
      m.live = !m.live;
      m.hop = 1;
      tone(m.live ? 520 : 180, 0.14, { type: 'square', vol: 0.035 });
      tell(m.live ? 'on' : 'off');
    },
    active(on) { if (on) tell(log, num); },
    dispose() { alive = false; },
    tick(dt, time, on) {
      if (on && (wait -= dt) < 0) { wait = 5; send('hello', true); }
      for (const k of NAMES) {
        const m = boxes[k];
        m.v = damp(m.v, m.live ? 1 : 0, 7, dt);
        m.shake = Math.max(0, m.shake - dt * 2);
        m.hop = Math.max(0, m.hop - dt * 3.5);
        m.mat.color.setScalar(0.22 + m.v * 0.78);
        m.on.emissiveIntensity = m.live ? 1.1 + Math.sin(time * 12 + k.charCodeAt(1)) * 0.6 : 0;
        m.on.color.set(m.live ? 0x9dff9a : 0x5a1510);
        m.g.rotation.z = Math.sin(m.shake * 26) * 0.07 * m.shake + (1 - m.v) * 0.05;
        const s = Math.sin(m.hop * Math.PI) * 0.09;
        m.g.scale.set(1 + s, 1 - s, 1 + s);
        if (m.fan) m.fan.rotation.y += dt * 14 * m.v;
      }
      for (const l of mail) {
        if (!l.busy) continue;
        l.t += dt / l.ms;
        l.m.visible = true;
        const t = clamp(l.t);
        if (l.fall) {
          l.fall.y -= 15 * dt;
          if (l.t < 0.05) l.m.position.set(l.a[0], 2.7, l.a[2]);
          l.m.position.addScaledVector(l.fall, dt);
          l.m.rotation.x += dt * 9;
          l.m.rotation.z += dt * 6;
          l.m.scale.setScalar(clamp((1 - t) * 5));
        } else {
          from.set(...l.a);
          to.set(...l.b);
          const e = t * t * (3 - 2 * t);
          l.m.position.lerpVectors(from, to, e);
          l.m.position.y += Math.sin(t * Math.PI) * 2.1 + 0.6;
          l.m.rotation.set(-0.7, Math.sin(t * 9) * 0.25, Math.sin(t * 7) * 0.2);
          l.m.scale.setScalar(Math.min(1, t * 6, (1 - t) * 8 + 0.2));
        }
        if (t >= 1) {
          l.busy = false;
          l.m.visible = false;
          l.done();
        }
      }
    },
  };
}
