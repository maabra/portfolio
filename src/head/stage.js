import * as THREE from 'three';
import { clamp, damp, lerp, reduced, smooth } from '../lib.jsx';
import { disposeAll, loadModel, warmRoom } from '../three/kit.js';
import { Build, canvasTexture, printable } from './build.js';
import { bands, CUTS, outline, plate, S, unpack, wall } from './slice.js';
import { WORLDS } from './worlds.js';

const DEEP = 0.34; // how far the floor lies below the cut
const HIGH = 7; // nothing inside is taller than this
const N = CUTS.length;

// Middle and edge of the poster behind the head, one pair per view
const PAPER = [
  [0x6b3d1b, 0x0b0705], [0x3c7d55, 0x0a241b], [0xb7581d, 0x260c04], [0xc4974f, 0x33200f], [0x9a2230, 0x22060b],
  [0x168f8a, 0x052a2a], [0x4a86b5, 0x0b1d31], [0x85522a, 0x180c05], [0x2f6f60, 0x07100d],
].map((p) => p.map((c) => new THREE.Color(c)));

const FINISH = { brass: { c: new THREE.Color(0xd9a04a), r: 0.34, m: 1 }, print: { c: new THREE.Color(0x86cfae), r: 0.5, m: 0 } };

function bustMaterial(u, lo, hi) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, clearcoat: 0.18, clearcoatRoughness: 0.35 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uLo: { value: lo }, uHi: { value: hi } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp, vLoc, vNo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLoc = position / ${S.toFixed(1)}; vNo = normal; vUp = normalMatrix * vec3(0., 1., 0.);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uLo, uHi, uFront; uniform vec3 uTap, uColA, uColB; uniform vec4 uSurf; varying vec3 vUp, vLoc, vNo;
        float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
        float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vLoc.y < uLo - .0007 || vLoc.y > uHi + .0007) discard;')
      .replace('#include <color_fragment>', `
        float vLayer = vLoc.y * 180.;
        float lr = h11(floor(vLayer));
        float dTap = distance(vLoc, uTap) + (lr - .5) * .05;
        float gild = 1. - smoothstep(uFront - .02, uFront, dTap);
        float wave = exp(-abs(dTap - uFront) * 26.) * step(uFront, 3.);
        diffuseColor.rgb = mix(uColA, uColB, gild);
        #include <color_fragment>
        float flatn = smoothstep(.45, .94, abs(vNo.y));
        float plastic = 1. - mix(uSurf.y, uSurf.w, gild) * .6;
        diffuseColor.rgb += diffuseColor.rgb * plastic * ((lr - .5) * .07 + sin((vLayer + (lr - .5) * .25) * 6.2832) * (.03 + flatn * .08) + smoothstep(.84, .97, h31(floor(vLoc * vec3(18., 42., 18.)))) * .16);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(uSurf.x, uSurf.z, gild) + .06 * sin(vLayer * 6.2832);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(uSurf.y, uSurf.w, gild);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fade = 1. - smoothstep(.22, .52, fwidth(vLayer)); vec3 up = normalize(vUp); vec3 slope = up - normal * dot(up, normal);
          normal = normalize(normal - slope * cos((vLayer + (lr - .5) * .35) * 6.2832) * (.12 + flatn * .2) * fade); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .72, .3) * wave * 2.2;');
  };
  m.customProgramCacheKey = () => 'bust';
  return m;
}

export function mountStage(canvas, { onReady, onState }) {
  const calm = reduced();
  const phone = Math.min(window.innerWidth, window.innerHeight) < 620;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.8 : 2);
  const scene = new THREE.Scene();
  scene.environment = warmRoom(renderer, 0x3a2616);
  const cam = new THREE.PerspectiveCamera(26, 1, 1, 400);

  // the poster
  const pu = { cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, mid: { value: new THREE.Vector2(0.5, 0.5) }, asp: { value: 1 }, t: { value: 0 } };
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: pu, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 cA, cB; uniform vec2 mid; uniform float asp, t;
      void main(){ vec2 d = (v - mid) * vec2(asp, 1.); float r = length(d); float a = atan(d.y, d.x);
        float ray = smoothstep(-.06, .06, sin(a * 18. + t * .05));
        float k = 1. - smoothstep(0., .85, r / max(1., asp * .8));
        vec3 c = mix(cB, cA, k * (.52 + .48 * ray * smoothstep(.04, .3, r) + .3 * (1. - smoothstep(.0, .3, r))));
        for (int i = 1; i < 4; i++) { float q = float(i) * .27; c += cA * .16 * (1. - smoothstep(.0012, .003, abs(r - q))) ; }
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  paper.frustumCulled = false;
  paper.renderOrder = -10;
  scene.add(paper);

  scene.add(new THREE.HemisphereLight(0xfff0d8, 0x3a2414, 1.25));
  const key = new THREE.DirectionalLight(0xffe6c0, 3.1);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight(0xffb067, 1.5);
  scene.add(key, key.target, rim, rim.target);

  const bu = { uTap: { value: new THREE.Vector3(0, 0.7, 0.2) }, uFront: { value: 9 }, uColA: { value: FINISH.brass.c.clone() }, uColB: { value: FINISH.brass.c.clone() }, uSurf: { value: new THREE.Vector4(FINISH.brass.r, 1, FINISH.brass.r, 1) } };
  let finish = 'brass';
  let front = 9;
  const dress = (to, x, y, z) => {
    if (finish === to) return;
    const a = FINISH[finish];
    const b = FINISH[to];
    finish = to;
    bu.uColA.value.copy(a.c);
    bu.uColB.value.copy(b.c);
    bu.uSurf.value.set(a.r, a.m, b.r, b.m);
    bu.uTap.value.set(x, y, z);
    front = 0;
  };

  const layers = []; // one per cut
  const pieces = []; // one per band
  let alive = true;
  let W = 1;
  let H = 1;
  let wide = true;

  let goal = 0;
  let p = 0;
  let turn = 0;
  let spin = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let started = -1;
  let time = 0;

  const views = [];
  const fit = (w, h, fx, fy) => {
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    return Math.max(w / (2 * tan * cam.aspect * fx), h / (2 * tan * fy));
  };
  // a world may ask the camera to come closer to one of its corners
  const frameLayer = (l, k = 1) => {
    const q = l.world.look?.(wide) ?? { x: 0, w: l.o.w + 0.8 };
    const v = l.view;
    const d = fit(q.w, (q.h ?? l.o.d) * Math.sin(v.pitch) + 4.4 * Math.cos(v.pitch), wide ? 0.56 : 0.96, wide ? 0.86 : 0.5);
    v.x = lerp(v.x, l.o.cx + q.x, k);
    v.d = lerp(v.d, d, k);
  };
  const measure = () => {
    if (!layers.length) return;
    // wide screens: words on the left. Tall screens: words below.
    const dx = wide ? -0.19 : 0;
    const dy = wide ? 0 : 0.15;
    const bust = { y: S * 0.5, z: 0, x: 0, pitch: 0.03, d: fit(19.4, 21.5, wide ? 0.62 : 1, wide ? 0.92 : 0.62), dx: wide ? -0.17 : 0, dy: wide ? 0.0 : 0.14 };
    views.length = 0;
    views.push(bust);
    for (const l of layers) {
      l.view = { x: 0, y: l.y + 0.7, z: l.o.cz, pitch: l.world.pitch ?? (wide ? 0.72 : 0.8), d: 60, dx, dy };
      frameLayer(l);
      views.push(l.view);
    }
    views.push({ ...bust, pitch: 0.02 });
  };
  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w) return;
    W = w;
    H = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    wide = cam.aspect > 1.05;
    pu.asp.value = cam.aspect;
    measure();
  };
  size();
  window.addEventListener('resize', size);

  const v0 = new THREE.Vector3();
  const mixView = (q) => {
    const i = Math.min(views.length - 2, Math.floor(q));
    const f = smooth(0, 1, q - i);
    const a = views[i];
    const b = views[i + 1];
    const o = {};
    for (const k in a) o[k] = lerp(a[k], b[k], f);
    return o;
  };

  const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  let raf = 0;
  let last = performance.now();
  let slow = 0;
  let shown = !document.hidden;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.045, (now - last) / 1000);
    slow = now - last > 28 && now - last < 200 ? slow + 1 : Math.max(0, slow - 0.6);
    last = now;
    if (slow > 45 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.35);
      slow = 0;
      renderer.setPixelRatio(ratio);
      renderer.setSize(W, H, false);
    }
    time += dt;
    // walks towards the scroll position at its own calm pace
    const gap = goal - p;
    p += calm ? gap : Math.sign(gap) * Math.min(Math.abs(gap), Math.max(Math.abs(gap) * 3.4, 0.05) * dt);
    look.x = damp(look.x, look.tx, 3, dt);
    look.y = damp(look.y, look.ty, 3, dt);
    if (!down) {
      spin = damp(spin, 0, 3, dt);
      turn = damp(turn + spin * dt, 0, 0.7, dt);
    }
    front += dt * 0.85;
    bu.uFront.value = front;
    dress(p > N + 0.62 ? 'print' : 'brass', 0, p > N ? 0 : 1, 0.2);

    const c = mixView(p);
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const closed = Math.max(0, 1 - p) + Math.max(0, p - N);
    const t0 = started < 0 ? 0 : time - started;
    const arrive = calm ? 1 : ease(clamp(t0 / 2.6));
    const yaw = turn + look.x * -0.12 + (calm ? 0 : Math.sin(time * 0.3) * (0.05 + closed * 0.12)) + (1 - arrive) * -2.2;
    const pitch = clamp(c.pitch + look.y * 0.05, -0.1, 1.3);
    const d = c.d * (1 + (1 - arrive) * 0.35);
    cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d);
    cam.lookAt(v0.set(c.x, c.y, c.z));
    cam.setViewOffset(W, H, c.dx * W, c.dy * H, W, H);
    cam.updateMatrixWorld();
    pu.mid.value.set(0.5 - c.dx, 0.5 + c.dy + (closed > 0.5 ? 0.06 : 0));
    pu.t.value = time;
    const pi = Math.min(PAPER.length - 2, Math.floor(p));
    pu.cA.value.lerpColors(PAPER[pi][0], PAPER[pi + 1][0], p - pi);
    pu.cB.value.lerpColors(PAPER[pi][1], PAPER[pi + 1][1], p - pi);

    // how far each cut stands open. In the last step everything comes down again, one after the other.
    const lift = (tan * c.d) / Math.cos(c.pitch) + 9;
    let up = 0;
    const offs = [];
    for (let i = N - 1; i >= 0; i--) {
      const open = ease(clamp((p - i - 0.12) / 0.82));
      const back = ease(clamp((p - N - (N - 1 - i) * 0.07) / 0.5));
      up += open * (1 - back) * lift;
      offs[i] = up;
    }
    pieces.forEach((b, i) => {
      const y = offs[i] ?? 0;
      const breathe = i < N && !calm ? Math.sin(time * 1.1 + i) * 0.012 * closed : 0;
      b.position.y = y + breathe;
      b.visible = (CUTS[i] ?? 0) + y < c.y + lift * 1.25;
      // cut faces only exist while there is a gap
      if (b.cap) b.cap.visible = y - (offs[i + 1] ?? 0) > 0.004;
      if (b.rim) b.rim.visible = (offs[i - 1] ?? 0) - y > 0.004;
    });
    layers.forEach((l, i) => {
      const y = offs[i + 1] ?? 0;
      l.y1 = l.y + y;
      const open = p - i;
      const near = open > 0.1 && open < 2 && p < N + 0.75 && l.y1 < c.y + lift * 1.1;
      const on = Math.abs(p - i - 1) < 0.45;
      l.group.visible = near;
      l.group.position.y = l.y1 - DEEP;
      const k = calm ? 1 : clamp((open - 0.42) / 0.55);
      l.u.uTop.value = l.y1 - DEEP + 0.02 + k * HIGH * (1 + k * 0.4);
      l.u.uHot.value = k < 1 ? 1.6 : 0;
      l.line.position.y = CUTS[i] + (offs[i + 1] ?? 0) + 0.02;
      const glow = clamp(1 - Math.abs(open - 0.18) / 0.16);
      l.line.visible = glow > 0.01;
      l.line.material.opacity = glow;
      if (on !== l.on) {
        l.on = on;
        l.world.active?.(on);
      }
      if (near) {
        frameLayer(l, 1 - Math.exp(-3.5 * dt));
        l.world.tick(dt, time, on);
      }
    });
    const ty = c.y;
    key.position.set(c.x + 9, ty + 17, c.z + 11);
    key.target.position.set(c.x, ty, c.z);
    rim.position.set(c.x - 12, ty + 8, c.z - 10);
    rim.target.position.set(c.x, ty, c.z);
    const half = closed > 0.4 ? 15 : 11.5;
    if (key.shadow.camera.right !== half) {
      Object.assign(key.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 60 });
      key.shadow.camera.updateProjectionMatrix();
    }
    renderer.render(scene, cam);
  };

  // ---------- fingers and mouse ----------
  const ray = new THREE.Raycaster();
  const at = (e) => {
    const b = canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
  };
  const current = () => layers[Math.round(p) - 1];
  const find = (e) => {
    const l = current();
    ray.setFromCamera(at(e), cam);
    if (l) {
      const hit = ray.intersectObjects(l.taps.filter((m) => m.visible), false).find((h) => h.point.y <= l.u.uTop.value);
      return hit && { l, hit };
    }
    const hit = ray.intersectObjects(pieces.map((b) => b.children[0]), false)[0];
    return hit && { hit };
  };
  let down = null;
  const handlers = {
    down(e) {
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, moved: 0 };
    },
    move(e) {
      const v = at(e);
      if (e.pointerType === 'mouse') Object.assign(look, { tx: v.x, ty: v.y });
      current()?.world.point?.(v, ray, cam);
      if (!down) return;
      down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (down.moved > 6) {
        const d = -(e.clientX - down.lx) * (6 / W);
        turn += d;
        spin = damp(spin, d * 60, 10, 0.016);
      }
      down.lx = e.clientX;
    },
    up(e) {
      const d = down;
      down = null;
      if (!d || d.moved > 9 || e.type === 'pointercancel') return;
      const f = find(e);
      if (f?.l) f.l.world.tap(f.hit.object.userData.tap ?? f.hit.instanceId, f.hit);
      else if (f) {
        const q = f.hit.point.multiplyScalar(1 / S);
        dress(finish === 'brass' ? 'print' : 'brass', q.x, q.y, q.z);
      }
    },
    over: (e) => !!find(e),
  };

  // ---------- loading ----------
  const pending = [];
  if (document.fonts?.ready) pending.push(Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]));
  const onLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
  };
  const onRestored = () => {
    if (!alive || !layers.length) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  loadModel('bust').then(async (model) => {
    if (!alive) return;
    const data = unpack(model);
    const infill = canvasTexture(512, 512, (x) => {
      x.scale(0.5, 0.5);
      x.fillStyle = '#2a170b';
      x.fillRect(0, 0, 1024, 1024);
      x.strokeStyle = '#d9a550';
      x.lineWidth = 3;
      for (let i = -60; i < 60; i++) for (const k of [0, 1.732, -1.732]) {
        x.beginPath();
        const o = i * 26;
        if (k) { x.moveTo(o * 1.1547 + 0, 0); x.lineTo(o * 1.1547 + 1024 / k, 1024); } else { x.moveTo(0, o); x.lineTo(1024, o); }
        x.stroke();
      }
    });
    const inside = new THREE.MeshStandardMaterial({ map: infill, roughness: 0.6, metalness: 0.3 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xf0c983, roughness: 0.3, metalness: 1 });
    const side = new THREE.MeshStandardMaterial({ color: 0x9a6a30, roughness: 0.45, metalness: 0.8 });
    const outs = CUTS.map((y) => outline(data, y));
    bands(data).forEach((g, i) => {
      const b = new THREE.Group();
      const m = new THREE.Mesh(g, bustMaterial(bu, (CUTS[i] ?? -1) / S, (CUTS[i - 1] ?? 99) / S));
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      b.add(m);
      if (i < N) {
        const cap = new THREE.Mesh(plate(outs[i].loop, null, -1), inside);
        cap.position.set(outs[i].cx, CUTS[i] + 0.01, outs[i].cz);
        b.add(cap);
        b.cap = cap;
      }
      if (i > 0) {
        const o = outs[i - 1];
        const r = new THREE.Mesh(plate(o.loop, o.inner), edge);
        const w = new THREE.Mesh(wall(o.inner, DEEP), side);
        r.receiveShadow = w.receiveShadow = true;
        r.position.set(o.cx, CUTS[i - 1], o.cz);
        w.position.copy(r.position);
        b.rim = new THREE.Group().add(r, w);
        b.add(b.rim);
      }
      scene.add(b);
      pieces.push(b);
    });
    CUTS.forEach((y, i) => {
      const o = outs[i];
      const u = { uTop: { value: 0 }, uHot: { value: 0 } };
      const group = new THREE.Group();
      group.position.set(o.cx, y - DEEP, o.cz);
      const pts = Array.from({ length: 180 }, (_, k) => {
        const a = (k / 180) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * (o.at(a) + 0.03), 0, Math.sin(a) * (o.at(a) + 0.03));
      });
      const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.05, 6, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.4, 0.7), transparent: true, depthWrite: false }));
      line.position.set(o.cx, y, o.cz);
      scene.add(group, line);
      const taps = [];
      const l = { y, y1: y, o, u, group, line, taps, on: false };
      const ctx = {
        o, group, phone, calm,
        inner: o.inner,
        std: (opt = {}) => printable(new THREE.MeshStandardMaterial({ roughness: 0.55, vertexColors: true, ...opt }), u),
        phys: (opt = {}) => printable(new THREE.MeshPhysicalMaterial({ roughness: 0.4, vertexColors: true, ...opt }), u),
        basic: (opt = {}) => printable(new THREE.MeshBasicMaterial(opt), u),
        // floor painted in world units, the middle of the cut is 0, 0
        floor(draw, opt = {}) {
          const px = phone ? 512 : 1024;
          const map = canvasTexture(px, px, (x) => {
            x.setTransform(px / 24, 0, 0, px / 24, px / 2, px / 2);
            draw(x);
          });
          const m = new THREE.Mesh(plate(o.inner, null), new THREE.MeshStandardMaterial({ map, roughness: 0.62, ...opt }));
          m.receiveShadow = true;
          m.position.y = 0.012;
          group.add(m);
          return m;
        },
        tap(mesh, data) {
          if (data !== undefined) mesh.userData.tap = data;
          taps.push(mesh);
          return mesh;
        },
        wait: (p) => (pending.push(p), p),
        state: (s) => onState(i, s),
      };
      l.world = WORLDS[i](ctx);
      layers.push(l);
    });
    // wait for secondary models (toy car + snow raycasts), textures, and fonts before revealing the scene
    await Promise.allSettled(pending);
    if (!alive) return;
    measure();
    layers.forEach((l) => (l.group.visible = true));
    await renderer.compileAsync(scene, cam).catch(() => {});
    if (!alive) return;
    // warm up the GPU with a real render while the loading overlay is still up, then let two frames settle
    renderer.render(scene, cam);
    // render one real hero frame at the opening pose so the canvas is ready before the overlay fades
    last = performance.now();
    cancelAnimationFrame(raf);
    frame(last);
    cancelAnimationFrame(raf);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (!alive) return;
    last = performance.now();
    cancelAnimationFrame(raf);
    if (shown) raf = requestAnimationFrame(frame);
    onReady();
  }).catch(() => {
    if (alive) onReady();
  });

  const hide = () => {
    const v = !document.hidden;
    if (v === shown || !layers.length) return;
    shown = v;
    cancelAnimationFrame(raf);
    if (v) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', hide);

  const api = {
    ...handlers,
    scroll: (v) => (goal = clamp(v, 0, N + 1)),
    start: () => started < 0 && (started = time),
    act: (i, ...a) => layers[i]?.world.act?.(...a),
    get at() { return p; },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      document.removeEventListener('visibilitychange', hide);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      layers.forEach((l) => l.world.dispose?.());
      disposeAll(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  if (import.meta.env.DEV) window.__stage = Object.assign(api, { layers, renderer, cam });
  return api;
}
export { Build };
