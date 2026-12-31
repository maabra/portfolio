import * as THREE from 'three';
import { damp, seeded, tone } from '../../lib.jsx';
import { Build, canvasTexture } from '../build.js';

// In the chest pocket: ten smaller projects, each as a thing to pick up.
// the chest is not a rectangle, so every column has its own middle
const MID = [-1.32, -0.85, -0.05, 0.05, 0.55];
const HALF = [1.16, 1.32, 1.45, 1.5, 1.5];
const place = (i) => [(i % 5 - 2) * 2.95, MID[i % 5] + (i > 4 ? 1 : -1) * HALF[i % 5]];

export function pocket(ctx) {
  const { group, inner } = ctx;
  const rnd = seeded(4);
  ctx.floor((x) => {
    x.fillStyle = '#1f5a4a';
    x.fillRect(-12, -12, 24, 24);
    // woven lining
    for (let i = -40; i < 40; i++) {
      x.fillStyle = i % 4 === 0 ? 'rgba(240,196,119,.30)' : i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.10)';
      x.fillRect(i * 0.3, -12, i % 4 === 0 ? 0.05 : 0.15, 24);
      x.fillRect(-12, i * 0.3, 24, i % 4 === 0 ? 0.05 : 0.15);
    }
  }, { roughness: 0.95 });
  // seam along the edge
  const seam = new Build();
  for (let i = 0; i < 110; i++) {
    const a = (i / 110) * Math.PI * 2;
    const r = inner(a) - 0.22;
    seam.ball(0.055, '#f0c477', Math.cos(a) * r, 0.03, Math.sin(a) * r, { seg: 6, sx: 2.6, sy: 0.6, ry: -a + Math.PI / 2 });
  }
  group.add(seam.mesh(ctx.std({ roughness: 0.6 })));

  const std = ctx.std({ roughness: 0.45 });
  const shiny = ctx.phys({ roughness: 0.22, clearcoat: 0.8 });
  const metal = ctx.std({ roughness: 0.28, metalness: 0.9 });
  const pic = (w, h, draw, pw, ph) => new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), ctx.std({ map: canvasTexture(w, h, draw), vertexColors: false, roughness: 0.4 }));
  const items = [];
  const thing = (make) => {
    const i = items.length;
    const [x, z] = place(i);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Group();
    g.add(body);
    const stand = new Build().cyl(1.12, 0.12, '#4a1d10', 0, 0, 0, { seg: 40 }).cyl(1.0, 0.06, '#f0c477', 0, 0.12, 0, { seg: 40 }).mesh(std);
    g.add(stand);
    const move = make(body);
    group.add(g);
    const box = new THREE.Box3().setFromObject(body);
    const h = Math.min(2.1, Math.max(1.3, box.max.y + 0.16));
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, h, 12).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(hit);
    ctx.tap(hit, i);
    items.push({ g, body, move, up: 0, spin: 0 });
  };

  // 0 controller
  thing((g) => {
    const b = new Build();
    b.soft(1.5, 0.95, 0.42, 0.3, '#f6efe0', 0, 0, 0);
    for (const k of [-1, 1]) b.ball(0.36, '#e2492a', k * 0.72, 0.18, 0, { sy: 1.75, sz: 0.75, rz: k * 0.35 }).cyl(0.2, 0.14, '#241712', k * 0.32, 0.3, 0.2, { rx: Math.PI / 2 }).ball(0.17, '#3a2a22', k * 0.32, 0.3, 0.37, { sz: 0.45 });
    b.box(0.36, 0.11, 0.08, '#241712', -0.55, 0.62, 0.2).box(0.11, 0.36, 0.08, '#241712', -0.55, 0.5, 0.2);
    [['#f7c23c', 0, 0.13], ['#2f9e8a', 0.13, 0], ['#3b86c4', 0, -0.13], ['#d1477f', -0.13, 0]].forEach(([c, x, y]) => b.ball(0.075, c, 0.55 + x, 0.66 + y, 0.23, { sz: 0.6 }));
    b.soft(0.56, 0.3, 0.06, 0.05, '#3b86c4', 0, 0.6, 0.22);
    const m = b.mesh(shiny);
    m.position.y = 0.75;
    m.rotation.x = -0.5;
    m.scale.setScalar(1.2);
    g.add(m);
  });
  // 1 white icons
  thing((g) => {
    const icon = (c, inner2, ink) => {
      const b = new Build().soft(1.25, 1.25, 0.2, 0.28, c, 0, 0, 0);
      b.soft(0.36, 0.2, 0.08, 0.05, inner2, -0.2, 0.72, 0.1).soft(0.8, 0.52, 0.1, 0.07, ink, 0, 0.3, 0.11);
      return b.mesh(shiny);
    };
    const a = icon('#f08a1d', '#c9641a', '#ffd06a');
    const w = icon('#ffffff', '#c7bfb0', '#c7bfb0');
    a.position.set(-0.42, 0.22, -0.32);
    a.rotation.set(-0.2, 0.35, 0.08);
    w.position.set(0.32, 0.22, 0.25);
    w.rotation.set(-0.25, -0.12, -0.05);
    g.add(a, w);
  });
  // 2 poster and paper plane
  thing((g) => {
    const p = pic(300, 400, (x) => {
      x.fillStyle = '#f7c23c'; x.fillRect(0, 0, 300, 400);
      x.fillStyle = '#e2492a'; x.beginPath(); x.arc(150, 150, 96, 0, 7); x.fill();
      x.fillStyle = '#1d4d6b'; x.fillRect(0, 260, 300, 140);
      x.fillStyle = '#fff6e2'; x.font = '700 52px Jost, sans-serif'; x.textAlign = 'center'; x.fillText('PARTY', 150, 328); x.fillRect(70, 350, 160, 10);
    }, 1.25, 1.66);
    const f = new THREE.Group();
    f.add(new Build().soft(1.4, 1.82, 0.08, 0.05, '#4a1d10', 0, -0.91, -0.05).mesh(std), p);
    f.position.set(0, 1.1, -0.25);
    f.rotation.x = -0.28;
    g.add(f);
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.7, -0.5, 0.08, -0.5, -0.08, 0, -0.5, 0, 0, 0.7, 0.08, 0, -0.5, 0.5, 0.08, -0.5, 0, 0, 0.7, -0.08, 0, -0.5, 0, -0.24, -0.5, 0, 0, 0.7, 0, -0.24, -0.5, 0.08, 0, -0.5], 3));
    s.computeVertexNormals();
    const fly = new THREE.Mesh(s, ctx.std({ color: 0xffffff, vertexColors: false, side: THREE.DoubleSide, roughness: 0.7 }));
    fly.castShadow = true;
    g.add(fly);
    return (t) => { const a = t * 1.1; fly.position.set(Math.cos(a) * 1.05, 1.75 + Math.sin(t * 2.2) * 0.22, Math.sin(a) * 0.95); fly.rotation.set(Math.cos(t * 2.2) * -0.2, -a, 0.35); };
  });
  // 3 quiz machine
  thing((g) => {
    const m = new Build().soft(1.5, 1.35, 1.05, 0.14, '#e8e2d2', 0, 0.42, 0).soft(1.6, 0.36, 1.15, 0.08, '#d9d2c0', 0, 0.02, 0).box(0.4, 0.05, 0.03, '#8b8474', 0.4, 0.2, 0.59).mesh(std);
    g.add(m);
    const s = pic(256, 200, (x) => {
      x.fillStyle = '#0b8584'; x.fillRect(0, 0, 256, 200);
      x.fillStyle = '#c9c6bd'; x.fillRect(22, 18, 212, 164); x.fillStyle = '#132a86'; x.fillRect(27, 23, 202, 30);
      x.fillStyle = '#d8371f'; x.font = '700 124px Jost, sans-serif'; x.textAlign = 'center'; x.fillText('?', 128, 166);
    }, 1.2, 0.94);
    s.position.set(0, 1.12, 0.54);
    g.add(s);
    g.position.y = 0;
  });
  // 4 floppy disk, "saved"
  thing((g) => {
    const m = new Build().soft(1.5, 1.5, 0.16, 0.1, '#2a4f9e', 0, 0, 0).box(0.82, 0.5, 0.2, '#c9ced6', 0.05, 0.98, 0).box(0.2, 0.36, 0.22, '#2a4f9e', 0.25, 1.05, 0).soft(1.14, 0.78, 0.2, 0.05, '#fff6e2', 0, 0.1, 0).box(0.84, 0.045, 0.22, '#d8371f', 0, 0.68, 0).box(0.84, 0.03, 0.22, '#b9ab92', 0, 0.5, 0).box(0.84, 0.03, 0.22, '#b9ab92', 0, 0.34, 0).mesh(std);
    m.position.y = 0.26;
    m.rotation.set(-0.22, 0.25, 0);
    g.add(m);
  });
  // 5 toolbox
  thing((g) => {
    const b = new Build();
    b.soft(1.8, 0.8, 0.95, 0.1, '#d8371f', 0, 0, 0).box(1.86, 0.08, 1.0, '#f0c477', 0, 0.74, 0).cyl(0.05, 0.62, '#4a1d10', -0.8, 0.8, 0).cyl(0.05, 0.62, '#4a1d10', 0.8, 0.8, 0).cyl(0.07, 1.7, '#7a4a24', 0.85, 1.4, 0, { rz: Math.PI / 2 }).box(0.3, 0.24, 0.06, '#f0c477', 0, 0.42, 0.48);
    b.box(0.5, 0.75, 0.04, '#fff6e2', -0.45, 0.62, -0.18, { rz: 0.12, rx: -0.1 }).box(0.3, 0.12, 0.06, '#d8371f', -0.5, 1.16, -0.16, { rz: 0.12 });
    b.box(0.62, 0.55, 0.04, '#3b86c4', 0.3, 0.66, -0.2, { rz: -0.14 }).add(new THREE.ConeGeometry(0.2, 0.26, 3), '#8fb53a', 0.38, 1.0, -0.17, { sz: 0.1 }).ball(0.08, '#f7c23c', 0.52, 1.12, -0.17, { sz: 0.3 });
    const m = b.mesh(std);
    m.position.y = 0.18;
    m.rotation.y = 0.25;
    g.add(m);
  });
  // 6 battery
  thing((g) => {
    g.add(new Build().cyl(0.62, 0.16, '#2a2320', 0, 0.18, 0, { seg: 32 }).cyl(0.62, 0.16, '#2a2320', 0, 1.72, 0, { seg: 32 }).cyl(0.24, 0.2, '#e9b45a', 0, 1.88, 0).cyl(0.42, 1.5, '#3a322e', 0, 0.25, 0).mesh(metal));
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32, 1, true).translate(0, 1.02, 0), ctx.phys({ color: 0xcfeee6, vertexColors: false, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }));
    g.add(glass);
    const bars = Array.from({ length: 4 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.26, 32), ctx.std({ color: 0x8fe05a, vertexColors: false, emissive: 0x57c02a, emissiveIntensity: 0.6 }));
      m.position.y = 0.52 + i * 0.335;
      g.add(m);
      return m;
    });
    return (t) => bars.forEach((m, i) => (m.visible = (t * 1.6) % 6 > i));
  });
  // 7 planet
  thing((g) => {
    const p = new THREE.Group();
    p.add(new Build().ball(0.62, '#7a5bb5', 0, 0, 0, { seg: 32 }).ball(0.625, '#9a7bd5', 0, 0.12, 0, { seg: 32, sy: 0.35 }).mesh(shiny));
    p.add(new Build().ring(0.98, 0.055, '#f0c477', 0, 0, 0, { rx: 1.35, seg: 60 }).ring(1.13, 0.03, '#fff3d6', 0, 0, 0, { rx: 1.35, seg: 60 }).mesh(metal));
    p.position.y = 1.25;
    const moon = new Build().ball(0.16, '#ffd06a', 0, 0, 0).mesh(shiny);
    g.add(p, moon, new Build().cyl(0.05, 0.7, '#e9b45a', 0, 0.1, 0).mesh(metal));
    return (t) => { p.rotation.y = t * 0.6; p.rotation.z = 0.25; moon.position.set(Math.cos(t * 1.4) * 1.1, 1.25 + Math.sin(t * 1.4) * 0.5, Math.sin(t * 1.4) * 1.1); };
  });
  // 8 clipboard
  thing((g) => {
    const b = new Build().soft(1.35, 1.8, 0.1, 0.1, '#a8652c', 0, 0, 0).box(1.12, 1.45, 0.05, '#fff8e8', 0, 0.12, 0.06).soft(0.6, 0.24, 0.16, 0.06, '#c9ced6', 0, 1.62, 0.04);
    for (let i = 0; i < 4; i++) {
      const y = 1.24 - i * 0.32;
      b.box(0.17, 0.17, 0.04, '#d9c9a4', -0.36, y, 0.08).box(0.5, 0.05, 0.03, '#b9ab92', 0.14, y + 0.06, 0.08);
      if (i < 3) b.box(0.05, 0.13, 0.04, '#2f9e8a', -0.41, y + 0.02, 0.12, { rz: 0.7 }).box(0.05, 0.24, 0.04, '#2f9e8a', -0.29, y + 0.02, 0.12, { rz: -0.6 });
    }
    const m = b.mesh(std);
    m.position.y = 0.22;
    m.rotation.set(-0.25, -0.2, 0);
    g.add(m);
  });
  // 9 family tree
  thing((g) => {
    const b = new Build();
    b.cyl(0.13, 0.75, '#7a4a24', 0, 0.1, 0, { r2: 0.09 }).tube([[0, 0.75, 0], [-0.3, 1.0, 0], [-0.55, 1.25, 0]], 0.06, '#7a4a24').tube([[0, 0.75, 0], [0.3, 1.0, 0], [0.55, 1.25, 0]], 0.06, '#7a4a24').tube([[0, 0.8, 0], [0, 1.2, 0], [0, 1.75, 0]], 0.06, '#7a4a24');
    const c = [['#a8501f', -0.62, 1.4], ['#ef9a3e', 0.62, 1.4], ['#fff8ec', 0, 1.95]];
    for (const [k, x, y] of c) {
      b.ball(0.29, k, x, y, 0).ball(0.14, '#fff8ec', x, y - 0.07, 0.23, { sy: 0.8 }).ball(0.05, '#1a0f0a', x, y - 0.02, 0.36);
      for (const s of [-1, 1]) b.ball(0.045, '#1a0f0a', x + s * 0.1, y + 0.06, 0.26).ball(0.13, k === '#fff8ec' ? '#a8501f' : k, x + s * 0.28, y - 0.03, 0, { sy: 1.7, sx: 0.5 });
    }
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.283; const r = 0.3 + rnd() * 0.75; b.ball(0.12 + rnd() * 0.07, i % 2 ? '#6aa63f' : '#4c8b35', Math.cos(a) * r, 1.15 + Math.sin(a) * r * 0.5 + rnd() * 0.25, -0.24 - rnd() * 0.15, { seg: 8 }); }
    g.add(b.mesh(std));
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 10, 60).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.6) }));
  ring.position.y = 0.2;
  group.add(ring);
  let on = 0;
  let touched = false;
  const pick = (i) => {
    on = i;
    touched = true;
    items[i].spin = 1;
    tone(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i] / 12), 0.3, { type: 'triangle', vol: 0.1 });
    ctx.state({ on });
  };
  return {
    pitch: 0.7,
    look: (wide) => (wide ? { x: place(on)[0] * 0.08, w: 18.4, h: 8 } : { x: place(on)[0] * 0.92, w: 6.6, h: 8 }),
    act(what, i) { if (what === 'pick') pick(i); },
    tap: pick,
    active(v) { if (v) ctx.state({ on }); },
    tick(dt, time) {
      const [x, z] = place(on);
      ring.position.x = damp(ring.position.x, x, 9, dt);
      ring.position.z = damp(ring.position.z, z, 9, dt);
      ring.scale.setScalar(1 + Math.sin(time * 4) * 0.025);
      items.forEach((o, i) => {
        o.up = damp(o.up, i === on ? 1 : 0, 6, dt);
        o.spin = Math.max(0, o.spin - dt * 1.1);
        const e = 1 - (1 - o.spin) ** 3;
        o.body.position.y = 0.16 + o.up * (0.38 + Math.sin(time * 2.2) * 0.07);
        o.body.rotation.y = e * Math.PI * 2 + (i === on ? Math.sin(time * 0.9) * 0.28 : 0);
        o.body.scale.setScalar(0.86 + o.up * 0.16);
        o.move?.(time + i);
      });
    },
  };
}
