import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { audio, clamp, clink, damp, lerp, seeded, tone } from '../lib.jsx';
import { disposeAll, loadModel, warmRoom } from '../three/kit.js';

// Values of the first car in the game, straight from its handling.txt
export const FILE = {
  mass: 1400, engineForce: 9500, topSpeed: 50, brakeForce: 13000, handbrakeGripMult: 0.34, maxSteerAngle: 31, steerResponse: 4.2,
  springRate: 34300, damperRate: 4500, suspensionTravel: 0.4, bumpStopRate: 994000, restLength: 0.5, frontGrip: 1.74, rearGrip: 1.62,
};
export const CARS = [
  { id: 'file', set: {} },
  { id: 'drift', set: { rearGrip: 1.3, engineForce: 15000, maxSteerAngle: 38 } },
  { id: 'ice', set: { frontGrip: 0.42, rearGrip: 0.36 }, ice: true },
  { id: 'truck', set: { mass: 4200, springRate: 31000, damperRate: 3200, engineForce: 21000, frontGrip: 1.15, rearGrip: 1.1 } },
  { id: 'moon', set: {}, gravity: 2.4 },
  { id: 'minus', set: {}, minus: true },
];

const YARD = 78;
const HALF = 0.67; // half wheelbase and half track of the model
const RIDE = 0.24; // body height when the spring is fully extended, minus the wheel

// x, z, direction, length, width, height
const RAMPS = [
  [0, 30, 0, 9, 6, 2.0], [-26, -6, Math.PI / 2, 8, 6, 1.5], [30, -14, Math.PI, 11, 7, 3.1], [-30, -36, Math.PI * 0.75, 9, 6, 2.2], [36, 30, -Math.PI * 0.4, 8, 6, 1.6],
].map(([x, z, a, l, w, h]) => ({ x, z, a, l, w, h, s: Math.sin(a), c: Math.cos(a) }));

function ground(x, z) {
  let y = 0;
  for (const r of RAMPS) {
    const dx = x - r.x;
    const dz = z - r.z;
    const u = dx * r.s + dz * r.c;
    const v = dx * r.c - dz * r.s;
    if (u > 0 && u < r.l && Math.abs(v) < r.w / 2) y = Math.max(y, (u / r.l) ** 1.25 * r.h);
  }
  // rows of bumps, made to show the springs
  if (x > 6 && x < 12 && z > -46 && z < -18) y = Math.max(y, Math.max(0, Math.sin((z + 46) * 2.24)) * 0.24);
  return y;
}

// The function from SuspensionModel.cs. Its comment explains why the sign matters:
// with a minus in front of the damper the car gains energy with every bounce and takes off.
function springForce(s, compression, velocity, minus) {
  const spring = s.springRate * Math.max(0, compression);
  const damper = (minus ? -1 : 1) * s.damperRate * velocity;
  const over = compression - s.suspensionTravel * 0.75;
  let bump = over > 0 ? s.bumpStopRate * over * over : 0;
  if (velocity < 0) bump *= 0.3;
  return Math.max(0, spring + damper + bump);
}

function groundTexture() {
  const S = 2048;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#33231a';
  x.fillRect(0, 0, S, S);
  const m = S / (YARD * 2.4);
  const P = (v) => S / 2 + v * m;
  const rnd = seeded(5);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = rnd() < 0.5 ? 'rgba(255,220,170,.035)' : 'rgba(0,0,0,.08)';
    x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 5, 1 + rnd() * 5);
  }
  x.strokeStyle = 'rgba(236,190,120,.10)';
  x.lineWidth = 2;
  for (let i = 0; i < S; i += 3 * m) {
    x.strokeRect(i, -5, 3 * m, S + 10);
    x.strokeRect(-5, i, S + 10, 3 * m);
  }
  // sunburst plaza in the middle
  for (let i = 0; i < 32; i++) {
    x.fillStyle = i % 2 ? '#6d4524' : '#472a17';
    x.beginPath();
    x.moveTo(S / 2, S / 2);
    x.arc(S / 2, S / 2, 15 * m, (i / 32) * 6.2832, ((i + 1) / 32) * 6.2832);
    x.fill();
  }
  const ring = (r, w, col, dash) => {
    x.strokeStyle = col;
    x.lineWidth = w * m;
    x.setLineDash(dash ? dash.map((d) => d * m) : []);
    x.beginPath();
    x.arc(S / 2, S / 2, r * m, 0, 7);
    x.stroke();
  };
  ring(15, 0.5, '#e4b768'); ring(16, 0.18, '#e4b768'); ring(5, 0.4, '#e4b768'); ring(3.6, 2, '#1d100a');
  ring(54, 13, '#241812'); ring(47.4, 0.28, '#f0d9a6'); ring(60.6, 0.28, '#f0d9a6'); ring(54, 0.3, '#e4b768', [3, 3]);
  for (let k = 0; k < 4; k++) {
    x.save();
    x.translate(S / 2, S / 2);
    x.rotate((k * Math.PI) / 2 + Math.PI / 4);
    x.fillStyle = '#241812';
    x.fillRect(15 * m, -4 * m, 33 * m, 8 * m);
    x.fillStyle = '#e4b768';
    for (let d = 17; d < 46; d += 5) x.fillRect(d * m, -0.12 * m, 2.6 * m, 0.24 * m);
    x.restore();
  }
  x.setLineDash([]);
  x.fillStyle = 'rgba(228,183,104,.85)';
  for (let z = -46; z < -18; z += 2.8) x.fillRect(P(6), P(z), 6 * m, 0.7 * m);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#140a10'], [0.24, '#4a1f1a'], [0.4, '#b0562a'], [0.49, '#f6b765'], [0.53, '#ffdc9b'], [1, '#5b3018']].forEach(([p, k]) => g.addColorStop(p, k));
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 512);
  // stepped sun with rays
  const sx = 512;
  const sy = 256;
  x.globalAlpha = 0.16;
  x.fillStyle = '#ffe9b8';
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + ((i + 0.25) / 15) * Math.PI;
    x.beginPath();
    x.moveTo(sx, sy);
    x.lineTo(sx + Math.cos(a) * 420, sy + Math.sin(a) * 300);
    x.lineTo(sx + Math.cos(a + 0.09) * 420, sy + Math.sin(a + 0.09) * 300);
    x.fill();
  }
  [[90, 0.25], [70, 0.4], [50, 1]].forEach(([r, a]) => {
    x.globalAlpha = a;
    x.fillStyle = '#fff0c4';
    x.beginPath();
    x.arc(sx, sy, r, Math.PI, 0);
    x.fill();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function towers() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const e = document.createElement('canvas');
  e.width = 128;
  e.height = 256;
  const x = c.getContext('2d');
  const y = e.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 128, 256);
  y.fillStyle = '#000';
  y.fillRect(0, 0, 128, 256);
  const rnd = seeded(11);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = 'rgba(70,35,15,.35)';
    x.fillRect(i * 32 + 27, 0, 5, 256);
    for (let j = 0; j < 8; j++) {
      x.fillStyle = '#2a1509';
      x.fillRect(i * 32 + 7, j * 32 + 7, 14, 21);
      if (rnd() < 0.45) {
        y.fillStyle = ['#ffcf7d', '#ffb250', '#ffe4ad'][Math.floor(rnd() * 3)];
        y.fillRect(i * 32 + 7, j * 32 + 7, 14, 21);
      }
    }
  }
  const mk = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const walls = [];
  const trims = [];
  const box = (w, h, d, px, py, pz, rot, tint, uv) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (uv) {
      const a = g.attributes.uv;
      for (let i = 0; i < a.count; i++) {
        const top = i >= 8 && i < 16;
        a.setXY(i, top ? 0.99 : a.getX(i) * Math.round(w / 4), top ? 0.99 : a.getY(i) * Math.round(h / 8) * 1);
      }
    }
    const col = new THREE.Color(tint);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: g.attributes.position.count }, () => [col.r, col.g, col.b]).flat()), 3));
    g.translate(0, 0, 0).rotateY(rot).translate(px, py, pz);
    (uv ? walls : trims).push(g);
  };
  const n = 30;
  const tints = [0xd9b483, 0x9c5a34, 0xc98d57, 0x6f3f24, 0xead3a8, 0x84513a];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + (rnd() - 0.5) * 0.06;
    const r = YARD + 12 + (i % 3) * 5;
    const px = Math.sin(a) * r;
    const pz = Math.cos(a) * r;
    let w = 11 + rnd() * 4;
    let h = 9 + rnd() * 17;
    let base = 0;
    const tint = tints[Math.floor(rnd() * tints.length)];
    const tiers = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < tiers; k++) {
      box(w, h, w, px, base + h / 2, pz, a, tint, true);
      box(w + 0.5, 0.5, w + 0.5, px, base + h, pz, a, 0xe2b566, false);
      base += h;
      w *= 0.68;
      h *= 0.6;
    }
    box(0.5, 6 + rnd() * 5, 0.5, px, base + 3, pz, a, 0xe2b566, false);
  }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(mergeGeometries(walls), new THREE.MeshStandardMaterial({ map: mk(c), vertexColors: true, roughness: 0.8, emissive: 0xffffff, emissiveMap: mk(e), emissiveIntensity: 0.75, envMapIntensity: 0.5 })));
  g.add(new THREE.Mesh(mergeGeometries(trims), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 1 })));
  return g;
}

export function mountDrive(canvas, { onHud, onReady, still = false }) {
  const phone = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.6 : 2);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd98f4e, 55, 210);
  scene.environment = warmRoom(renderer, 0x6b3d20);
  scene.environmentIntensity = 0.75;
  const cam = new THREE.PerspectiveCamera(52, 1, 0.1, 500);
  scene.add(new THREE.HemisphereLight(0xffd9a6, 0x4a2816, 1.5));
  const sun = new THREE.DirectionalLight(0xffc98a, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(sky);
  const floorMat = new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.75, envMapIntensity: 0.6 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(YARD * 2.4, YARD * 2.4).rotateX(-Math.PI / 2), floorMat);
  floor.receiveShadow = true;
  scene.add(floor, towers());

  // ramps in walnut and brass
  const plank = new THREE.MeshStandardMaterial({ color: 0x8a5128, roughness: 0.55 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe2b566, roughness: 0.28, metalness: 1 });
  for (const r of RAMPS) {
    const g = new THREE.BoxGeometry(r.w, 1, r.l, 1, 1, 14).translate(0, 0.5, r.l / 2);
    const stripe = new THREE.PlaneGeometry(r.w * 0.16, r.l, 1, 14).rotateX(-Math.PI / 2).translate(0, 0, r.l / 2);
    for (const [geo, lift] of [[g, 0], [stripe, 0.03]]) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, (lift || p.getY(i) > 0.5 ? clamp(p.getZ(i) / r.l) ** 1.25 * r.h : -0.05) + lift);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, lift ? brass : plank);
      m.position.set(r.x, 0, r.z);
      m.rotation.y = r.a;
      m.castShadow = !lift;
      m.receiveShadow = true;
      scene.add(m);
    }
  }
  const bumps = new THREE.PlaneGeometry(6, 28, 1, 170).rotateX(-Math.PI / 2).translate(9, 0, -32);
  const bp = bumps.attributes.position;
  for (let i = 0; i < bp.count; i++) bp.setY(i, Math.max(0, Math.sin((bp.getZ(i) + 46) * 2.24)) * 0.24 + 0.015);
  bumps.computeVertexNormals();
  const bm = new THREE.Mesh(bumps, plank);
  bm.receiveShadow = true;
  scene.add(bm);
  // fountain-like pillar in the middle
  [[2.4, 0.5], [1.7, 1.1], [1.1, 2.1], [0.5, 4.4]].forEach(([r, h], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), i % 2 ? plank : brass);
    m.position.y = h / 2;
    m.castShadow = true;
    scene.add(m);
  });

  // things to knock over: cones and a set of ten bottles
  const coneGeo = mergeGeometries([new THREE.ConeGeometry(0.3, 0.85, 14).translate(0, 0.45, 0), new THREE.BoxGeometry(0.72, 0.07, 0.72).translate(0, 0.035, 0)].map((g) => g.toNonIndexed()));
  const pinGeo = new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.3, 0.35], [0.26, 0.75], [0.11, 1.05], [0.1, 1.35], [0, 1.37]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
  const spots = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.2832;
    spots.push([Math.sin(a) * 54, Math.cos(a) * 54, 0]);
  }
  for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) spots.push([-2 + (k - r / 2) * 1.05, -20 - r * 0.95, 1]);
  const count = [18, 10];
  const meshes = [new THREE.InstancedMesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0xd8562a, roughness: 0.5 }), count[0]), new THREE.InstancedMesh(pinGeo, new THREE.MeshPhysicalMaterial({ color: 0xf3e3bd, roughness: 0.18, clearcoat: 1 }), count[1])];
  for (const m of meshes) {
    m.castShadow = true;
    m.frustumCulled = false;
    scene.add(m);
  }
  const idx = [0, 0];
  const things = spots.map(([x, z, kind]) => ({ x0: x, z0: z, kind, i: idx[kind]++, p: new THREE.Vector3(x, 0, z), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), hit: false, rest: true }));
  const mtx = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const place = (t) => meshes[t.kind].setMatrixAt(t.i, mtx.compose(t.p, t.q, one));
  things.forEach(place);

  // tyre marks
  const SK = 700;
  const skPos = new Float32Array(SK * 4 * 3);
  const skIdx = [];
  for (let i = 0; i < SK; i++) skIdx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  const skGeo = new THREE.BufferGeometry();
  skGeo.setAttribute('position', new THREE.BufferAttribute(skPos, 3).setUsage(THREE.DynamicDrawUsage));
  skGeo.setIndex(skIdx);
  const skids = new THREE.Mesh(skGeo, new THREE.MeshBasicMaterial({ color: 0x080403, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide }));
  skids.frustumCulled = false;
  scene.add(skids);
  let skN = 0;
  const lastMark = [null, null];

  // smoke
  const SM = 90;
  const smP = new Float32Array(SM * 3).fill(-99);
  const smA = new Float32Array(SM * 2);
  const smGeo = new THREE.BufferGeometry();
  smGeo.setAttribute('position', new THREE.BufferAttribute(smP, 3));
  smGeo.setAttribute('a', new THREE.BufferAttribute(smA, 2));
  const smoke = new THREE.Points(smGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { k: { value: 500 } },
    vertexShader: 'attribute vec2 a; varying float o; uniform float k; void main(){ o=a.x; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=a.y*k/-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying float o; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.95,.78,.58, (1.-smoothstep(.2,1.,d))*o); }',
  }));
  smoke.frustumCulled = false;
  scene.add(smoke);
  let smN = 0;

  const car = new THREE.Group();
  const body = new THREE.Group();
  car.add(body);
  scene.add(car);
  const wheels = [];
  let model;
  loadModel('toy-car').then((m) => {
    if (!alive) return;
    m.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    model = m;
    for (const [n, sx, sz] of [['WheelA_F', 1, 1], ['WheelB_F', -1, 1], ['WheelA_R', 1, -1], ['WheelB_R', -1, -1]]) {
      const w = m.getObjectByName(n);
      w.rotation.order = 'YXZ';
      wheels.push({ w, sx, sz, y0: w.position.y, spin: 0 });
    }
    body.add(m);
    size();
    renderer.compile(scene, cam);
    raf = requestAnimationFrame(loop);
    onReady?.();
  });

  let set = { ...FILE };
  let mode = CARS[0];
  const input = { steer: 0, gas: 0, brake: 0, hand: 0 };
  let auto = true;
  const st = { x: 0, y: 1.2, z: -32, vx: 0, vy: 0, vz: 0, yaw: Math.PI / 2, r: 0, pitch: 0, roll: 0, wp: 0, wr: 0, steer: 0, comp: [0, 0, 0, 0], air: 0, best: 0, slip: 0, ax: 0, grounded: 4 };
  const reset = (x = 0, z = 0) => Object.assign(st, { x, y: 1.4, z, vx: 0, vy: 0, vz: 0, r: 0, pitch: 0, roll: 0, wp: 0, wr: 0, air: 0, comp: [0, 0, 0, 0] });

  const curve = (slip) => Math.sin(1.55 * Math.atan(8.5 * slip));
  function step(dt) {
    const g = mode.gravity ?? 14;
    const sy = Math.sin(st.yaw);
    const cy = Math.cos(st.yaw);
    const vf = st.vx * sy + st.vz * cy;
    const vs = st.vx * cy - st.vz * sy;
    const loads = [0, 0, 0, 0];
    let F = 0;
    let tp = 0;
    let tr = 0;
    let touch = 0;
    const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    corners.forEach(([sx, sz], i) => {
      const ox = sx * HALF;
      const oz = sz * HALF;
      const wx = st.x + ox * cy + oz * sy;
      const wz = st.z - ox * sy + oz * cy;
      const h = st.y + Math.sin(st.pitch) * oz + Math.sin(st.roll) * ox - ground(wx, wz);
      const c = set.restLength + RIDE - h;
      const vel = clamp((c - st.comp[i]) / dt, -14, 14);
      st.comp[i] = c;
      if (c <= 0) return;
      const f = Math.min(springForce(set, Math.min(c, 0.62), vel, mode.minus), set.mass * 95);
      loads[i] = f;
      F += f;
      tp += f * oz;
      tr += f * ox;
      touch++;
    });
    st.grounded = touch;
    const Nf = loads[0] + loads[1];
    const Nr = loads[2] + loads[3];
    const want = input.steer * ((set.maxSteerAngle * Math.PI) / 180) * lerp(1, 0.42, clamp(Math.abs(vf) / 30));
    st.steer = damp(st.steer, want, set.steerResponse * 2.4, dt);
    const d = Math.max(Math.abs(vf), 2.6);
    const sf = Math.atan2(vs + HALF * st.r, d) - st.steer * Math.sign(vf || 1);
    const sr = Math.atan2(vs - HALF * st.r, d);
    const cap = set.mass * g;
    const gf = set.frontGrip * Math.min(Nf, cap);
    let gr = set.rearGrip * Math.min(Nr, cap);
    let push = 0;
    if (input.gas > 0) push = input.gas * set.engineForce * clamp(1 - vf / set.topSpeed);
    if (input.brake > 0) push -= vf > 0.6 ? input.brake * set.brakeForce : vf > -9 ? input.brake * set.engineForce * 0.7 : 0;
    push = touch ? clamp(push, -gf - gr, gr * 1.05) * (touch / 4) : 0;
    const ell = Math.sqrt(Math.max(0.12, 1 - (Math.max(0, push) / (gr + 1)) ** 2));
    if (input.hand) gr *= set.handbrakeGripMult;
    const Ff = -gf * curve(sf);
    const Fr = -gr * ell * curve(sr);
    const slow = clamp(Math.abs(vf) / 3 + Math.abs(vs) / 3);
    const cs = Math.cos(st.steer);
    const along = push - Ff * Math.sin(st.steer) - vf * Math.abs(vf) * 0.5 - (touch ? vf * 40 : 0) - (input.hand && touch ? Math.sign(vf) * Math.min(4500, Math.abs(vf) * 900) : 0);
    const side = (Ff * cs + Fr) * (0.25 + 0.75 * slow);
    st.vx += ((along * sy + side * cy) / set.mass) * dt;
    st.vz += ((along * cy - side * sy) / set.mass) * dt;
    st.r += ((HALF * Ff * cs - HALF * Fr) / (set.mass * 0.62)) * dt;
    st.r *= Math.exp(-dt * (touch ? 1.5 + Math.max(0, Math.abs(st.r) - 1.7) * 2.2 + (1 - slow) * 9 : 0.2));
    if (!input.gas && !input.brake && touch && Math.abs(vf) < 0.4) {
      st.vx *= 0.97;
      st.vz *= 0.97;
    }
    st.vy += (F / set.mass - g) * dt;
    tp += touch ? along * 0.16 : 0;
    tr -= touch ? side * 0.13 : 0;
    st.wp += (tp / (set.mass * 0.5)) * dt;
    st.wr += (tr / (set.mass * 0.42)) * dt;
    st.wp *= Math.exp(-dt * (touch ? 1.2 : 0.6));
    st.wr *= Math.exp(-dt * (touch ? 1.6 : 0.6));
    if (!touch) {
      st.wp += -st.pitch * 3 * dt;
      st.wr += -st.roll * 5 * dt;
    }
    st.pitch = clamp(st.pitch + st.wp * dt, -0.9, 0.9);
    st.roll = clamp(st.roll + st.wr * dt, -0.9, 0.9);
    if (Math.abs(st.pitch) >= 0.9) st.wp *= -0.2;
    if (Math.abs(st.roll) >= 0.9) st.wr *= -0.2;
    st.yaw += st.r * dt;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.z += st.vz * dt;
    // never below the ground, whatever the settings are
    const min = ground(st.x, st.z) + 0.3;
    if (st.y < min) {
      st.y = min;
      if (st.vy < 0) st.vy *= -0.15;
    }
    // the edge of the yard and the pillar are soft walls
    const R = Math.hypot(st.x, st.z);
    for (const [lim, dir] of [[YARD, -1], [3.4, 1]]) {
      if ((dir < 0 ? R > lim : R < lim && st.y < 4.5)) {
        const nx = (st.x / (R || 1)) * dir;
        const nz = (st.z / (R || 1)) * dir;
        const vn = st.vx * nx + st.vz * nz;
        if (vn < 0) {
          st.vx -= nx * vn * 1.45;
          st.vz -= nz * vn * 1.45;
          st.r += (Math.random() - 0.5) * 2;
          if (vn < -4) bang(vn);
        }
        st.x = (st.x / R) * lim;
        st.z = (st.z / R) * lim;
      }
    }
    st.slip = touch ? Math.max(Math.abs(sr) > 0.16 ? Math.abs(vs) : 0, input.hand ? Math.abs(vf) * 0.4 : 0) : 0;
    st.vf = vf;
  }

  let sound = false;
  let engine;
  const bang = (v) => sound && tone(90, 0.18, { type: 'triangle', vol: Math.min(0.3, 0.05 - v * 0.015), slide: -40 });
  const startEngine = () => {
    if (engine) return;
    try {
      const a = audio();
      const o = a.createOscillator();
      const o2 = a.createOscillator();
      const f = a.createBiquadFilter();
      const g = a.createGain();
      o.type = 'sawtooth';
      o2.type = 'square';
      f.type = 'lowpass';
      f.frequency.value = 320;
      g.gain.value = 0;
      o.connect(f);
      o2.connect(f);
      f.connect(g).connect(a.destination);
      o.start();
      o2.start();
      engine = { a, o, o2, f, g };
    } catch { /* silent car */ }
  };

  let hudT = 0;
  let down = 0;
  const camP = new THREE.Vector3(6, 4, -42);
  const camL = new THREE.Vector3();
  let camYaw = st.yaw;
  let alive = true;
  let raf = 0;
  let last = performance.now();
  let onScreen = true;
  let time = 0;
  let slowF = 0;
  const mark = (k, x, y, z, on) => {
    if (!on) return void (lastMark[k] = null);
    const sx = Math.cos(st.yaw) * 0.13;
    const sz = -Math.sin(st.yaw) * 0.13;
    const now = [x - sx, y, z - sz, x + sx, y, z + sz];
    const prev = lastMark[k];
    if (prev && Math.hypot(prev[0] - now[0], prev[2] - now[2]) < 0.22) return;
    if (prev && Math.hypot(prev[0] - now[0], prev[2] - now[2]) < 3) {
      skPos.set([...prev, ...now], (skN % SK) * 12);
      skN++;
      skGeo.attributes.position.needsUpdate = true;
    }
    lastMark[k] = now;
  };

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const real = (now - last) / 1000;
    const dt = Math.min(0.04, real);
    slowF = real > 0.03 && real < 0.2 ? slowF + 1 : Math.max(0, slowF - 0.5);
    last = now;
    if (slowF > 40 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.35);
      slowF = 0;
      W = 0;
      size();
    }
    time += dt;
    if (auto) Object.assign(input, { gas: still ? 0 : 0.62, steer: still ? 0 : 0.5 + Math.sin(time * 0.5) * 0.28, hand: !still && Math.sin(time * 1.1) > 0.82 ? 1 : 0, brake: 0 });
    const n = Math.ceil(dt / 0.0042);
    for (let i = 0; i < n; i++) step(dt / n);
    if (st.y > 45 || !Number.isFinite(st.y + st.x + st.z + st.yaw)) {
      reset(0, -14);
      onHud({ event: 'lost' });
    }
    if (st.grounded === 0) st.air += dt;
    else {
      if (st.air > 0.45) {
        st.best = Math.max(st.best, st.air);
        bang(-7);
      }
      st.air = 0;
    }

    car.position.set(st.x, st.y, st.z);
    car.rotation.set(0, st.yaw, 0);
    body.rotation.set(-st.pitch, 0, st.roll);
    body.position.y = 0.215;
    wheels.forEach((w, i) => {
      const k = [0, 1, 2, 3][i];
      w.spin += (st.vf / 0.36) * dt * (input.hand && w.sz < 0 ? 0.1 : 1);
      w.w.rotation.x = w.spin;
      if (w.sz > 0) w.w.rotation.y = st.steer;
      w.w.position.y = damp(w.w.position.y, w.y0 + clamp(st.comp[k] - 0.2, -0.26, 0.14), 26, dt);
    });

    // knocking things over
    for (const t of things) {
      if (!t.hit || t.rest) {
        const dx = t.p.x - st.x;
        const dz = t.p.z - st.z;
        const near = dx * dx + dz * dz < 2.1 && st.y - t.p.y < 1.6;
        const sp = Math.hypot(st.vx, st.vz);
        if (near && sp > 1) {
          const l = Math.hypot(dx, dz) || 1;
          t.v.set(st.vx * 0.85 + (dx / l) * sp * 0.35, 1.6 + sp * 0.2, st.vz * 0.85 + (dz / l) * sp * 0.35);
          t.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14);
          t.rest = false;
          if (!t.hit) {
            t.hit = true;
            down++;
          }
          if (sound) t.kind ? clink(1.1) : tone(260, 0.09, { type: 'triangle', vol: 0.14, slide: -120 });
        }
      }
      if (t.rest) continue;
      // bottles knock over their neighbours
      if (t.kind) for (const o of things) if (o.kind && o.rest && !o.hit && o.p.distanceToSquared(t.p) < 0.5) {
        o.hit = true;
        o.rest = false;
        down++;
        o.v.copy(t.v).multiplyScalar(0.6);
        o.w.set(Math.random() * 9, Math.random() * 5, Math.random() * -9);
      }
      t.v.y -= 15 * dt;
      t.p.addScaledVector(t.v, dt);
      const a = t.w.length() * dt;
      if (a) t.q.premultiply(new THREE.Quaternion().setFromAxisAngle(t.w.clone().normalize(), a));
      const gy = ground(t.p.x, t.p.z) + 0.24;
      if (t.p.y < gy && t.v.y < 0) {
        t.p.y = gy;
        t.v.y *= -0.38;
        t.v.x *= 0.72;
        t.v.z *= 0.72;
        t.w.multiplyScalar(0.7);
        if (t.v.length() < 0.7) t.rest = true;
      }
      place(t);
      meshes[t.kind].instanceMatrix.needsUpdate = true;
    }
    if (down === things.length) {
      down = 0;
      if (sound) [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, { when: i * 0.1, vol: 0.09 }));
      onHud({ event: 'all' });
      setTimeout(stand, 1800);
    }

    // marks and smoke from the back wheels
    const slide = st.slip > 2.2;
    [1, -1].forEach((s, k) => {
      const wx = st.x + s * HALF * Math.cos(st.yaw) - HALF * Math.sin(st.yaw);
      const wz = st.z - s * HALF * Math.sin(st.yaw) - HALF * Math.cos(st.yaw);
      const wy = ground(wx, wz) + 0.03;
      mark(k, wx, wy, wz, slide && !mode.ice);
      if (slide && Math.random() < 0.55) {
        const i = smN++ % SM;
        smP.set([wx, wy + 0.25, wz], i * 3);
        smA.set([mode.ice ? 0.22 : 0.42, 0.7], i * 2);
      }
    });
    for (let i = 0; i < SM; i++) {
      if (smA[i * 2] <= 0) continue;
      smA[i * 2] = Math.max(0, smA[i * 2] - dt * 0.42);
      smA[i * 2 + 1] += dt * 2.6;
      smP[i * 3 + 1] += dt * 0.7;
    }
    smGeo.attributes.position.needsUpdate = smGeo.attributes.a.needsUpdate = true;

    // camera follows the direction of travel, so slides are visible from the side
    const sp = Math.hypot(st.vx, st.vz);
    const dir = sp > 3 && st.vf > 0 ? Math.atan2(st.vx, st.vz) : st.yaw;
    let df = lerpAngle(dir, st.yaw, 0.35) - camYaw;
    df = Math.atan2(Math.sin(df), Math.cos(df));
    camYaw += df * (1 - Math.exp(-dt * 3));
    const tall = cam.aspect < 0.8;
    const back = (tall ? 8.6 : 6.6) + sp * 0.06;
    const orbit = auto ? 0.75 : 0;
    const cx = st.x - Math.sin(camYaw + orbit) * back;
    const cz = st.z - Math.cos(camYaw + orbit) * back;
    camP.set(damp(camP.x, cx, 9, dt), damp(camP.y, Math.max(st.y * 0.75 + (tall ? 3.3 : 2.5), ground(cx, cz) + 1), 5, dt), damp(camP.z, cz, 9, dt));
    camL.set(damp(camL.x, st.x, 14, dt), damp(camL.y, st.y + (tall ? -0.4 : 0.55), 10, dt), damp(camL.z, st.z, 14, dt));
    cam.position.copy(camP);
    cam.lookAt(camL);
    cam.fov = damp(cam.fov, (tall ? 56 : 50) + Math.min(16, sp * 0.5), 4, dt);
    cam.updateProjectionMatrix();
    sun.position.set(st.x + 9, st.y + 14, st.z + 17);
    sun.target.position.set(st.x, st.y, st.z);
    sky.position.copy(cam.position);

    if (engine) {
      const v = Math.abs(st.vf);
      const gear = Math.min(4, Math.floor(v / 9));
      const f = 44 + (v - gear * 9) * 7 + gear * 9 + input.gas * 14;
      const t0 = engine.a.currentTime;
      engine.o.frequency.setTargetAtTime(f, t0, 0.05);
      engine.o2.frequency.setTargetAtTime(f * 0.5, t0, 0.05);
      engine.f.frequency.setTargetAtTime(220 + input.gas * 420 + v * 9, t0, 0.08);
      engine.g.gain.setTargetAtTime(sound && onScreen ? 0.035 + input.gas * 0.03 : 0, t0, 0.08);
    }
    if ((hudT += dt) > 0.09) {
      hudT = 0;
      onHud({ speed: Math.round(sp * 3.6), left: things.length - down, air: st.air > 0.45 ? st.air : 0, best: st.best });
    }
    renderer.render(scene, cam);
  }
  const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  function stand() {
    down = 0;
    for (const t of things) {
      Object.assign(t, { hit: false, rest: true });
      t.p.set(t.x0, 0, t.z0);
      t.v.set(0, 0, 0);
      t.q.identity();
      place(t);
    }
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  }

  let W = 0;
  let H = 0;
  function size() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    W = w;
    H = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    smoke.material.uniforms.k.value = h * ratio * 0.9;
  }
  window.addEventListener('resize', size);
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === onScreen) return;
    onScreen = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (engine) engine.g.gain.setTargetAtTime(0, engine.a.currentTime, 0.05);
    if (onScreen && model) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  });
  io.observe(canvas);

  if (import.meta.env.DEV) window.__drive = { st, things, get mode() { return mode; } };
  return {
    input: (o) => {
      if (auto) {
        auto = false;
        Object.assign(input, { gas: 0, steer: 0, hand: 0, brake: 0 });
      }
      Object.assign(input, o);
    },
    sound(v) {
      sound = v;
      if (v) startEngine();
    },
    car(id, values) {
      const next = CARS.find((c) => c.id === id);
      if (next !== mode && (mode.minus || next.minus)) st.wp = st.wr = 0;
      mode = next;
      set = { ...FILE, ...values };
      floorMat.roughness = mode.ice ? 0.08 : 0.75;
      floorMat.color.set(mode.ice ? 0xcfe6ee : 0xffffff);
      floorMat.envMapIntensity = mode.ice ? 1.5 : 0.6;
      if (mode.minus) st.vy += 2.5;
    },
    reset: () => {
      reset(0, -14);
      stand();
    },
    state: st,
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', size);
      if (engine) {
        engine.o.stop();
        engine.o2.stop();
      }
      disposeAll(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
