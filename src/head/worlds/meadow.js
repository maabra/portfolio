import * as THREE from 'three';
import { clink, damp, seeded, smooth, tone } from '../../lib.jsx';
import { deal, near } from '../../cards/deal.js';
import { Build, canvasTexture, rounded } from '../build.js';

// Under the hair: the card game on its meadow.
const RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUIT = ['♠\uFE0E', '♥\uFE0E', '♣\uFE0E', '♦\uFE0E'];
const SLOTS = [[1, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [3.5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2]].map(([x, row]) => ({ x, y: row * 0.55, row }));
const W = 1.42;
const H = 1.98;

export function chick(ctx) {
  const g = new THREE.Group();
  const y = '#ffc928';
  const b = new Build();
  b.ball(0.5, y, 0, 0.5, 0, { sy: 0.92 }).ball(0.4, y, 0, 1.12, 0.05).ball(0.36, '#fff0b8', 0, 0.45, 0.2, { sy: 0.9 });
  for (const k of [-1, 1]) {
    b.ball(0.085, '#1a0f08', k * 0.16, 1.18, 0.385).ball(0.03, '#ffffff', k * 0.14, 1.215, 0.46);
    b.ball(0.07, '#ff9b7a', k * 0.27, 1.05, 0.33, { sz: 0.5 });
    b.ball(0.13, '#f08a1c', k * 0.19, 0.04, 0.16, { sy: 0.4, sz: 1.5 });
  }
  b.add(new THREE.ConeGeometry(0.1, 0.22, 10), '#f08a1c', 0, 1.07, 0.5, { rx: Math.PI / 2 });
  b.ball(0.1, y, 0, 1.55, 0, { sy: 1.7 }).ball(0.08, y, 0.1, 1.5, -0.03, { sy: 1.7, rz: -0.5 }).ball(0.08, y, -0.1, 1.5, -0.03, { sy: 1.7, rz: 0.5 });
  g.add(b.mesh(ctx.std({ roughness: 0.75 })));
  const wings = [-1, 1].map((k) => {
    const w = new Build().ball(0.3, '#ffb81c', 0, -0.22, 0, { sx: 0.35, sz: 0.75 }).mesh(ctx.std({ roughness: 0.75 }));
    w.position.set(k * 0.46, 0.78, 0);
    g.add(w);
    return w;
  });
  g.wave = (v) => wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * v));
  return g;
}

export function meadow(ctx) {
  const { group, inner, calm } = ctx;
  const rnd = seeded(5);
  ctx.floor((x) => {
    const g = x.createRadialGradient(0, -1, 0.5, 0, 0, 6);
    g.addColorStop(0, '#a9c957');
    g.addColorStop(1, '#5f9440');
    x.fillStyle = g;
    x.fillRect(-12, -12, 24, 24);
    for (let i = 0; i < 5200; i++) {
      x.fillStyle = rnd() < 0.5 ? 'rgba(40,86,28,.2)' : 'rgba(224,240,140,.2)';
      x.fillRect(rnd() * 12 - 6, rnd() * 12 - 6, 0.03, 0.09 + rnd() * 0.08);
    }
  });
  // what grows along the edge
  const b = new Build();
  const spot = (a, d) => { const r = inner(a) - d; return [Math.cos(a) * r, Math.sin(a) * r]; };
  for (let i = 0; i < 90; i++) {
    const [x, z] = spot(rnd() * 6.283, 0.1 + rnd() * 0.75);
    b.add(new THREE.ConeGeometry(0.045, 0.3 + rnd() * 0.25, 4), rnd() < 0.5 ? '#4f8a36' : '#7fb04a', x, 0.13, z, { rx: rnd() * 0.5 - 0.25, rz: rnd() * 0.5 - 0.25 });
  }
  const pink = ['#ff9fb2', '#fff4e0', '#ffcf4d', '#e8708a'];
  for (let i = 0; i < 46; i++) {
    const [x, z] = spot(rnd() * 6.283, 0.15 + rnd() * 0.6);
    const h = 0.16 + rnd() * 0.16;
    b.cyl(0.015, h, '#3f7a30', x, 0, z, { seg: 5 });
    for (let k = 0; k < 5; k++) b.ball(0.055, pink[i % 4], x + Math.cos(k * 1.257) * 0.07, h, z + Math.sin(k * 1.257) * 0.07, { seg: 6, sy: 0.6 });
    b.ball(0.045, '#ffb300', x, h + 0.02, z, { seg: 6 });
  }
  const tree = (a, d, s) => {
    const [x, z] = spot(a, d);
    b.cyl(0.12 * s, 0.7 * s, '#7a4a24', x, 0, z, { r2: 0.08 * s, seg: 8 });
    b.ball(0.52 * s, '#4c8b35', x, 1.0 * s, z).ball(0.4 * s, '#6aa63f', x + 0.28 * s, 1.22 * s, z + 0.1).ball(0.36 * s, '#8fbf4c', x - 0.2 * s, 1.4 * s, z + 0.05);
  };
  tree(-Math.PI / 2, 0.75, 1.4); // in the gap between the two top cards
  tree(-0.55, 0.6, 0.95);
  for (const [a, s] of [[0.75, 1], [2.5, 1.2], [2.66, 0.7]]) {
    const [x, z] = spot(a, 0.55);
    b.cyl(0.1 * s, 0.26 * s, '#fff0d6', x, 0, z, { r2: 0.07 * s, seg: 10 });
    b.add(new THREE.SphereGeometry(0.24 * s, 16, 8, 0, 6.2832, 0, 1.6), '#d9432f', x, 0.22 * s, z);
    for (let k = 0; k < 5; k++) b.ball(0.035 * s, '#fff6e6', x + Math.cos(k * 1.26) * 0.15 * s, 0.4 * s, z + Math.sin(k * 1.26) * 0.15 * s, { seg: 6 });
  }
  for (let i = 0; i < 14; i++) {
    const [x, z] = spot(rnd() * 6.283, 0.2 + rnd() * 0.5);
    b.ball(0.1 + rnd() * 0.12, rnd() < 0.5 ? '#b9a488' : '#8f7f6b', x, 0.04, z, { seg: 7, sy: 0.65 });
  }
  group.add(b.mesh(ctx.std({ roughness: 0.85 })));

  // the cards
  const CW = 150;
  const CH = 209;
  const faces = canvasTexture(CW * 13, CH * 4, (x) => {
    for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) {
      x.save();
      x.translate(r * CW, s * CH);
      x.fillStyle = '#fff8e8';
      x.fillRect(0, 0, CW, CH);
      x.strokeStyle = '#d9b36a';
      x.lineWidth = 4;
      x.strokeRect(6, 6, CW - 12, CH - 12);
      x.fillStyle = s % 2 ? '#c4261d' : '#231a14';
      x.textAlign = 'center';
      x.textBaseline = 'alphabetic';
      x.font = `600 ${r === 9 ? 78 : 92}px Jost, sans-serif`;
      x.fillText(RANK[r], CW / 2 - (r === 9 ? 0 : 0), 92);
      x.font = '92px "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif';
      x.fillText(SUIT[s], CW / 2, 184);
      x.restore();
    }
  });
  document.fonts?.load('600 90px Jost').then(() => faces.redraw());
  const back = (() => {
    let done;
    ctx.wait(new Promise((r) => (done = r)));
    return new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}cards/back.webp`, done, undefined, done);
  })();
  back.colorSpace = THREE.SRGBColorSpace;
  const mFace = ctx.std({ map: faces, vertexColors: false, roughness: 0.5 });
  const mBack = ctx.std({ map: back, vertexColors: false, roughness: 0.5 });
  const mBody = ctx.std({ color: 0xfff3da, vertexColors: false });
  const body = rounded(W, H, 0.07, 0.13).rotateX(-Math.PI / 2);
  const flat = () => new THREE.PlaneGeometry(W * 0.955, H * 0.965).rotateX(-Math.PI / 2);
  const faceGeo = Array.from({ length: 52 }, (_, id) => {
    const g = flat();
    const uv = g.attributes.uv;
    const r = id % 13;
    const s = Math.floor(id / 13);
    for (let i = 0; i < 4; i++) uv.setXY(i, (r + uv.getX(i)) / 13, 1 - (s + 1 - uv.getY(i)) / 4);
    return g;
  });
  const backGeo = flat();
  const make = () => {
    const c = new THREE.Group();
    const m = new THREE.Mesh(body, mBody);
    m.castShadow = m.receiveShadow = true;
    const f = new THREE.Mesh(faceGeo[0], mFace);
    f.position.y = 0.037;
    const k = new THREE.Mesh(backGeo, mBack);
    k.rotation.z = Math.PI;
    k.position.y = -0.037;
    f.receiveShadow = k.receiveShadow = true;
    c.add(m, f, k);
    group.add(c);
    return Object.assign(c, { face: f, to: new THREE.Vector3(), flip: 1, flipTo: 1, jump: 0, wait: 0, tilt: 0 });
  };
  const table = SLOTS.map((_, i) => { const c = make(); ctx.tap(c.children[0], i); return c; });
  const pile = Array.from({ length: 14 }, make);
  pile.forEach((c) => ctx.tap(c.children[0], 'stock'));
  const top = make();
  const pip = chick(ctx);
  pip.position.set(2.75, 0, 2.05);
  pip.rotation.y = -0.45;
  group.add(pip);

  const HAND = new THREE.Vector3(0.85, 0.12, 2.12);
  let D;
  let gone;
  let drawn;
  let run;
  let topCard;
  let auto = null;
  let seed = 3;
  let cheer = 0;
  let heap = 0;
  let live = false;
  let touched = false;
  const open = (i) => !gone.has(i) && D.by[i].every((j) => gone.has(j));
  const say = () => {
    const left = SLOTS.length - gone.size;
    const moves = [...SLOTS.keys()].some((i) => open(i) && near(D.cards[i].rank, topCard.rank));
    ctx.state({ left, run, won: !left, stuck: left > 0 && !moves && drawn >= D.stock.length, none: !moves, auto: !!auto });
  };
  const start = (s = seed) => {
    seed = s;
    D = deal(SLOTS, s, 5);
    gone = new Set();
    drawn = 0;
    run = 0;
    heap = 0;
    auto = null;
    topCard = D.first;
    table.forEach((c, i) => {
      const o = SLOTS[i];
      c.face.geometry = faceGeo[D.cards[i].id];
      c.to.set((o.x - 2) * W * 1.06 + 0.12, 0.16 + o.row * 0.11, -1.93 + o.row * 0.88); // the top row stays inside the edge
      c.position.set(-0.85, 0.6, 2.12);
      c.wait = 0.05 * i;
      c.flip = 0;
      c.jump = 0;
      c.tilt = 0.07;
      c.gone = false;
    });
    pile.forEach((c, i) => {
      c.face.geometry = faceGeo[(D.stock[i] ?? D.first).id];
      c.visible = i < D.stock.length;
      c.gone = false;
      c.to.set(-0.85 - (D.stock.length - 1 - i) * 0.012, 0.08 + (D.stock.length - 1 - i) * 0.055, 2.12);
      c.position.copy(c.to);
      c.flip = c.flipTo = 0;
    });
    top.face.geometry = faceGeo[D.first.id];
    top.to.copy(HAND);
    top.position.copy(HAND);
    say();
  };
  const toHand = (c) => {
    heap++;
    c.gone = true;
    c.to.set(HAND.x + (rnd() - 0.5) * 0.08, 0.12 + heap * 0.05, HAND.z + (rnd() - 0.5) * 0.08);
    c.jump = 1;
    c.wait = 0;
  };
  const play = (i) => {
    if (i === 'stock') {
      if (drawn >= D.stock.length) return false;
      const c = pile[drawn];
      topCard = D.stock[drawn++];
      run = 0;
      toHand(c);
      c.flipTo = 1;
      if (touched) tone(240, 0.12, { type: 'triangle', vol: 0.08 });
      say();
      return true;
    }
    if (!open(i)) return false;
    if (!near(D.cards[i].rank, topCard.rank)) {
      table[i].shake = 1;
      if (touched) tone(150, 0.12, { type: 'triangle', vol: 0.09 });
      return false;
    }
    topCard = D.cards[i];
    gone.add(i);
    run++;
    toHand(table[i]);
    cheer = Math.min(2.2, 0.7 + run * 0.25);
    if (touched) tone(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, run - 1)] / 12), 0.4, { type: 'triangle', vol: 0.12 });
    if (gone.size === SLOTS.length) {
      cheer = 5;
      if (touched) clink();
    }
    say();
    return true;
  };
  start(3);

  return {
    act(what) {
      touched = true;
      if (what === 'new') start(seed + 1);
      if (what === 'solve') {
        if (auto) auto = null;
        else {
          start(seed);
          auto = { i: 0, t: 1.1 };
        }
        say();
      }
    },
    tap(i) {
      touched = true;
      auto = null;
      if (gone.size === SLOTS.length) return start(seed + 1);
      play(i);
    },
    active(on) {
      if (on && !live) {
        live = true;
        if (!gone.size && !drawn) start(seed);
      }
    },
    tick(dt, time, on) {
      if (auto && on && (auto.t -= dt) < 0) {
        const m = D.path[auto.i++];
        if (m === undefined || gone.size === SLOTS.length) auto = null;
        else play(m === -1 ? 'stock' : m);
        if (auto) auto.t = 0.55;
        say();
      }
      const move = (c, i) => {
        if (c.wait > 0) { c.wait -= dt; return; }
        const k = calm ? 40 : 9;
        const goal = c.gone ? 1 : i !== undefined ? (open(i) ? 1 : 0) : c.flipTo;
        c.position.x = damp(c.position.x, c.to.x, k, dt);
        c.position.z = damp(c.position.z, c.to.z, k, dt);
        c.jump = Math.max(0, c.jump - dt * 2.4);
        const idle = i !== undefined && !c.gone && goal && !calm ? Math.sin(time * 2 + i) * 0.025 + 0.05 : 0;
        c.position.y = damp(c.position.y, c.to.y + idle, k, dt) + Math.sin(c.jump * Math.PI) * 0.25;
        c.flip = damp(c.flip, goal, 8, dt);
        c.shake = Math.max(0, (c.shake ?? 0) - dt * 2.5);
        c.rotation.set(c.gone ? 0.02 : c.tilt, Math.sin(c.shake * 22) * 0.12 * c.shake, (1 - c.flip) * Math.PI);
      };
      table.forEach(move);
      pile.forEach((c) => move(c));
      cheer = Math.max(0, cheer - dt);
      const hop = cheer > 0 ? Math.abs(Math.sin(time * 9)) * 0.45 : Math.abs(Math.sin(time * 1.3)) ** 14 * 0.12;
      pip.position.y = hop;
      pip.scale.set(1, 1 + (cheer ? 0.08 * Math.sin(time * 18) : 0.02 * Math.sin(time * 2.4)), 1);
      pip.wave(0.25 + smooth(0, 0.3, cheer) * (1.3 + Math.sin(time * 24) * 0.5));
      pip.rotation.y = -0.45 + Math.sin(time * 0.7) * 0.25;
    },
  };
}
