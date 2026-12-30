import * as THREE from 'three';
import { damp, lerp, reduced, smooth } from '../lib.jsx';
import { disposeAll, loadModel, warmRoom, wood } from '../three/kit.js';

const H = 2.75;
const FOOT = -0.95;
const WATER = -0.62;
const RIPPLES = 6;

// The finish changes in a wave that starts where the head was touched:
// brass on one side of the wave, the real mint print on the other.
const FINISH = {
  brass: { color: new THREE.Color(0xd9a04a), rough: 0.36, metal: 1 },
  print: { color: new THREE.Color(0x86cfae), rough: 0.48, metal: 0 },
};

function bustMaterial(geometry, u) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  Object.assign(u, {
    uFoot: { value: min.y },
    uLayers: { value: 180 / (max.y - min.y) },
    uWater: { value: WATER },
    uTap: { value: new THREE.Vector3(0, 0.6, 0.3) },
    uFront: { value: 9 },
    uColA: { value: FINISH.brass.color.clone() },
    uColB: { value: FINISH.brass.color.clone() },
    uSurf: { value: new THREE.Vector4(FINISH.brass.rough, 1, FINISH.brass.rough, 1) },
  });
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, clearcoat: 0.18, clearcoatRoughness: 0.35, envMapIntensity: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uFoot, uLayers;
        varying float vLayer; varying vec3 vUp, vLoc, vWor, vWn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLoc = position; vLayer = (position.y - uFoot) * uLayers;
        vUp = normalMatrix * vec3(0., 1., 0.);
        vWor = (modelMatrix * vec4(position, 1.)).xyz;
        vWn = normalize(mat3(modelMatrix) * normal);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uWater, uFront; uniform vec3 uTap, uColA, uColB; uniform vec4 uSurf;
        varying float vLayer; varying vec3 vUp, vLoc, vWor, vWn;
        float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
        float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
        float gild; float wave; float wetness;`)
      .replace('#include <color_fragment>', `
        float dTap = distance(vLoc, uTap) + (h11(floor(vLayer)) - .5) * .05;
        gild = 1. - smoothstep(uFront - .02, uFront, dTap);
        wave = exp(-abs(dTap - uFront) * 26.) * step(uFront, 3.);
        diffuseColor.rgb = mix(uColA, uColB, gild);
        #include <color_fragment>
        float flatn = smoothstep(.45, .94, abs(vWn.y));
        float lr = h11(floor(vLayer));
        float soft = 1. - mix(uSurf.y, uSurf.w, gild) * .6;
        diffuseColor.rgb += diffuseColor.rgb * soft * ((lr - .5) * .07 + sin((vLayer + (lr - .5) * .25) * 6.2832) * (.03 + flatn * .08) + smoothstep(.84, .97, h31(floor(vLoc * vec3(18., 42., 18.)))) * .16);
        wetness = 1. - smoothstep(uWater - .02, uWater + .16, vWor.y);
        diffuseColor.rgb *= mix(1., .6, wetness);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(mix(uSurf.x, uSurf.z, gild) + .06 * sin(vLayer * 6.2832), .12, wetness);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = mix(uSurf.y, uSurf.w, gild);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fade = 1. - smoothstep(.22, .52, fwidth(vLayer));
          vec3 up = normalize(vUp); vec3 slope = up - normal * dot(up, normal);
          normal = normalize(normal - slope * cos((vLayer + (h11(floor(vLayer)) - .5) * .35) * 6.2832) * (.12 + flatn * .2) * fade); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .72, .3) * wave * 2.2;`);
  };
  return m;
}

const waterShader = {
  name: 'LacquerWater',
  uniforms: {
    tDiffuse: { value: null }, textureMatrix: { value: null },
    uTime: { value: 0 }, uRip: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0)) },
  },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position,1.); vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform vec4 uRip[${RIPPLES}];
    varying vec4 vUv; varying vec3 vW;
    void main(){
      vec2 g = vec2(cos(vW.x*2.1+uTime*.7)+.6*cos(vW.x*4.7-vW.z*2.+uTime*1.1), cos(vW.z*2.6-uTime*.6)+.6*cos(vW.z*5.3+vW.x*2.4-uTime))*.007;
      float crest = 0.;
      for(int i=0;i<${RIPPLES};i++){
        float age = uTime - uRip[i].z; if(age<0.||age>7.) continue;
        vec2 d = vW.xz - uRip[i].xy; float r = length(d)+.001;
        float env = exp(-abs(r-age*1.05)*1.9)*exp(-age*.55)*uRip[i].w;
        float s = cos(r*8.5-age*9.); g += d/r*s*env*.085; crest += max(0.,s)*env;
      }
      vec4 uv = vUv; uv.xy += g*uv.w*vec2(1.,1.7);
      vec3 c = texture2DProj(tDiffuse, uv).rgb;
      vec3 V = normalize(cameraPosition - vW);
      float fr = .2 + .6*pow(1.-max(0.,V.y),3.);
      c = c*fr + vec3(.012,.007,.004) + vec3(1.,.66,.28)*crest*.10;
      float far = smoothstep(7.,15.,length(vW.xz));
      gl_FragColor = vec4(mix(c, vec3(.0035,.002,.0012), far), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

function hall(narrow) {
  const g = new THREE.Group();
  const veneer = new THREE.MeshStandardMaterial({ map: wood('walnut_dark', 0.22, 0.2), color: 0xa88a72, roughness: 0.46, metalness: 0.05, envMapIntensity: 0.4 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe0ad5c, roughness: 0.24, metalness: 1, envMapIntensity: 1.3, emissive: 0xff9d3a, emissiveIntensity: 0.05 });
  const trims = [];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const r = (narrow ? 2.15 : 4.3) - i * (narrow ? 0.2 : 0.44);
    const cy = (narrow ? 2.35 : 1.25) - i * 0.06;
    const z = -0.9 - i * 1.15;
    const hole = new THREE.Path();
    hole.moveTo(-r, -3).lineTo(-r, cy).absarc(0, cy, r, Math.PI, 0, true).lineTo(r, -3).lineTo(-r, -3);
    const wall = new THREE.Shape([[-14, -3], [14, -3], [14, 12], [-14, 12]].map(([x, y]) => new THREE.Vector2(x, y)));
    wall.holes.push(hole);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth: 0.34, bevelEnabled: false, curveSegments: 40 }), veneer);
    m.position.z = z;
    g.add(m);
    // brass lips: one thick, one thin
    for (const [off, rad] of [[0.02, 0.035], [0.16, 0.012]]) {
      const pts = [new THREE.Vector3(-r - off, -2, 0)];
      for (let k = 0; k <= 48; k++) {
        const a = Math.PI - (k / 48) * Math.PI;
        pts.push(new THREE.Vector3(Math.cos(a) * (r + off), cy + Math.sin(a) * (r + off), 0));
      }
      pts.push(new THREE.Vector3(r + off, -2, 0));
      const path = new THREE.CurvePath();
      for (let k = 1; k < pts.length; k++) path.add(new THREE.LineCurve3(pts[k - 1], pts[k]));
      const mat = brass.clone();
      const t = new THREE.Mesh(new THREE.TubeGeometry(path, 150, rad, 6), mat);
      t.position.z = z + 0.35;
      t.userData.i = i;
      trims.push(t);
      g.add(t);
    }
  }
  // sunrise of brass blades behind the head
  const back = new THREE.Group();
  const blades = narrow ? 17 : 25;
  const long = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  for (let i = 0; i < blades; i++) {
    const a = ((i + 0.5) / blades - 0.5) * Math.PI * 1.06;
    const b = new THREE.Mesh(long, i % 2 ? brass : veneer);
    b.scale.set(i % 2 ? 0.1 : 0.34, i % 2 ? 7.5 : 6.5, 1);
    b.rotation.set(0, i % 2 ? 0.35 : 0, -a);
    back.add(b);
  }
  back.position.set(0, -0.4, -8.4);
  g.add(back);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,196,110,.95)');
  gr.addColorStop(0.3, 'rgba(232,140,54,.42)');
  gr.addColorStop(1, 'rgba(120,50,10,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glow.position.set(0, 0.5, -8.1);
  g.add(glow);
  g.userData = { trims, glow, back };
  return g;
}

export function mountHero(canvas, onReady) {
  const calm = reduced();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070403);
  scene.fog = new THREE.Fog(0x070403, 9, 24);
  scene.environment = warmRoom(renderer);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xffe7c4, 0x1a0c05, 0.5));
  const key = new THREE.DirectionalLight(0xffe3b4, 3);
  key.position.set(5.5, 6, 4.5);
  const rim = new THREE.PointLight(0xff9a40, 60, 14);
  rim.position.set(-2.8, 2.6, -2.4);
  const back = new THREE.PointLight(0xffa850, 90, 16);
  back.position.set(0, 1.4, -6.6);
  scene.add(key, rim, back);

  const bust = new THREE.Group();
  scene.add(bust);
  const u = {};
  let finish = 'brass';
  let front = 9;

  // The mirror camera also sees what is under the surface. The reflection therefore carries on
  // behind the waterline, so a wave can never pull it away from the bust.
  const wu = THREE.UniformsUtils.clone(waterShader.uniforms);
  const mirror = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType });
  wu.tDiffuse.value = mirror.texture;
  wu.textureMatrix.value = new THREE.Matrix4();
  const under = new THREE.PerspectiveCamera();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({ uniforms: wu, vertexShader: waterShader.vertexShader, fragmentShader: waterShader.fragmentShader }));
  const reflect = (target) => {
    under.position.set(cam.position.x, 2 * WATER - cam.position.y, cam.position.z);
    under.lookAt(target.x, 2 * WATER - target.y, target.z);
    under.updateMatrixWorld();
    under.projectionMatrix.copy(cam.projectionMatrix);
    wu.textureMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(under.projectionMatrix).multiply(under.matrixWorldInverse).multiply(water.matrixWorld);
    water.visible = false;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, under);
    renderer.setRenderTarget(null);
    water.visible = true;
  };
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER;
  scene.add(water);
  water.updateMatrixWorld();
  let slot = 0;
  const ripple = (x, z, power = 1) => wu.uRip.value[slot++ % RIPPLES].set(x, z, wu.uTime.value, power);

  const N = 110;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshStandardMaterial({ color: 0xffe2b0, roughness: 0.05, metalness: 0.6 }), N);
  drops.frustumCulled = false;
  const pool = Array.from({ length: N }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), s: 0 }));
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < N; i++) drops.setMatrixAt(i, mtx.makeScale(0, 0, 0));
  scene.add(drops);
  let nextDrop = 0;
  const splash = (n, x, z, power) => {
    for (let k = 0; k < n; k++) {
      const d = pool[nextDrop++ % N];
      const a = Math.random() * 6.283;
      const r = 0.55 + Math.random() * 0.55;
      d.p.set(x + Math.cos(a) * r, WATER, z + Math.sin(a) * r * 0.7);
      d.v.set(Math.cos(a) * (0.5 + Math.random()) * power, (2 + Math.random() * 3) * power, Math.sin(a) * (0.5 + Math.random()) * power);
      d.s = 0.012 + Math.random() * 0.03;
    }
  };

  let room;
  let narrow;
  let W = 1;
  let HT = 1;
  let ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.75 : 2);
  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || (w === W && h === HT)) return;
    W = w;
    HT = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const nw = cam.aspect < 0.95;
    if (nw !== narrow) {
      narrow = nw;
      if (room) {
        scene.remove(room);
        disposeAll(room);
      }
      room = hall(narrow);
      scene.add(room);
    }
    mirror.setSize(Math.min(1400, w * ratio * 0.6), Math.min(1400, h * ratio * 0.6));
  };
  size();
  window.addEventListener('resize', size);

  let started = -1;
  let scroll = 0;
  let s2 = 0;
  let yaw = -0.35;
  let spin = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let alive = true;
  let raf = 0;
  let onScreen = true;
  let last = performance.now();
  let slow = 0;

  const ray = new THREE.Raycaster();
  const ball = new THREE.Sphere(new THREE.Vector3(0, 0.45, 0), 1.12);
  const at = (e) => {
    const b = canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
  };
  let down = null;
  const onDown = (e) => (down = { x: e.clientX, y: e.clientY, lx: e.clientX, t: performance.now() });
  const onMove = (e) => {
    const v = at(e);
    if (e.pointerType === 'mouse') Object.assign(look, { tx: v.x, ty: v.y });
    if (!down) return;
    spin = (e.clientX - down.lx) * 0.35;
    yaw += (e.clientX - down.lx) * 0.009;
    down.lx = e.clientX;
  };
  const onUp = (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 9 || e.type === 'pointercancel') return;
    ray.setFromCamera(at(e), cam);
    const hit = ray.ray.intersectSphere(ball, new THREE.Vector3());
    if (hit && u.uTap) {
      bust.worldToLocal(hit);
      finish = finish === 'brass' ? 'print' : 'brass';
      const prev = finish === 'brass' ? FINISH.print : FINISH.brass;
      const next = FINISH[finish];
      u.uColA.value.copy(prev.color);
      u.uColB.value.copy(next.color);
      u.uSurf.value.set(prev.rough, prev.metal, next.rough, next.metal);
      u.uTap.value.copy(hit);
      front = 0;
      ripple(0, 0, 0.8);
    } else {
      const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER), new THREE.Vector3());
      if (p && Math.abs(p.x) < 6 && p.z > -3) {
        ripple(p.x, p.z, 1.3);
        splash(14, p.x, p.z, 0.45);
      }
    }
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  const aim = new THREE.Vector3();
  let burst = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    // Phones that cannot keep up get fewer pixels, not less movement.
    slow = now - last > 30 && now - last < 200 ? slow + 1 : Math.max(0, slow - 0.5);
    last = now;
    if (slow > 40 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.4);
      slow = 0;
      renderer.setPixelRatio(ratio);
      renderer.setSize(W, HT, false);
    }
    const time = (wu.uTime.value += dt);
    const t = started < 0 ? 0 : time - started;
    s2 = damp(s2, scroll, 9, dt);
    look.x = damp(look.x, look.tx, 3, dt);
    look.y = damp(look.y, look.ty, 3, dt);

    // rising out of the pool, a small overshoot, then slow bobbing
    const k = calm ? 1 : Math.min(1, Math.max(0, t - 0.35) / 1.9);
    const rise = k >= 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 5.2);
    bust.position.y = lerp(-3.1, 0, rise) + (calm ? 0 : Math.sin(time * 0.9) * 0.028);
    if (!burst && t > 0.42 && !calm) {
      burst = true;
      splash(90, 0, 0, 1);
      ripple(0, 0, 2.2);
      setTimeout(() => alive && ripple(0, 0, 1.4), 420);
      setTimeout(() => alive && ripple(0, 0, 0.9), 1000);
    }
    if (!down) {
      spin = damp(spin, 0, 2.5, dt);
      yaw += spin * 0.009;
      yaw = damp(yaw, Math.round((yaw + 0.2) / 6.2832) * 6.2832 - 0.2, 0.35, dt);
    }
    bust.rotation.y = yaw + look.x * 0.28 + (calm ? 0 : Math.sin(time * 0.35) * 0.14 - (1 - rise) * 1.6) + s2 * 0.5;
    bust.rotation.x = -look.y * 0.05;
    if (u.uFront) {
      front += dt * 1.05;
      u.uFront.value = front;
    }

    const lit = (i) => (calm ? 1 : smooth(0, 0.5, t - 0.2 - (5 - i) * 0.16));
    for (const m of room.userData.trims) {
      const pulse = Math.max(0, Math.sin(time * 0.8 - m.userData.i * 0.75)) ** 6;
      m.material.emissiveIntensity = lit(m.userData.i) * (0.1 + pulse * 0.55);
    }
    room.userData.back.rotation.z = Math.sin(time * 0.05) * 0.05 + s2 * 0.12;
    room.userData.glow.material.opacity = lit(5) * (0.7 + Math.sin(time * 0.7) * 0.08);
    back.intensity = 90 * lit(5);

    for (let i = 0; i < N; i++) {
      const d = pool[i];
      if (d.s <= 0) continue;
      d.v.y -= 9 * dt;
      d.p.addScaledVector(d.v, dt);
      if (d.p.y < WATER - 0.02 && d.v.y < 0) d.s = 0;
      drops.setMatrixAt(i, mtx.makeScale(d.s, d.s * (1 + Math.abs(d.v.y) * 0.12), d.s).setPosition(d.p));
    }
    drops.instanceMatrix.needsUpdate = true;

    const zoom = calm ? 1 : 1 - smooth(0, 3.2, t);
    const dist = (narrow ? 9.6 : 8.2) + zoom * 2.6 - s2 * 0.7;
    cam.position.set(look.x * 0.5, (narrow ? 1.05 : 0.95) + look.y * 0.18, dist);
    aim.set(narrow ? 0 : -1.55, narrow ? -0.36 : 0.2, 0);
    cam.lookAt(aim);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    reflect(aim);
    renderer.render(scene, cam);
  };

  loadModel('bust').then(async (m) => {
    if (!alive) return;
    m.traverse((o) => {
      if (o.isMesh) o.material = bustMaterial(o.geometry, u);
    });
    m.scale.setScalar(H);
    m.position.y = FOOT;
    bust.add(m);
    bust.position.y = -3.1;
    await renderer.compileAsync(scene, cam).catch(() => {});
    if (!alive) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
    loaded = true;
    run();
    onReady();
  }).catch(onReady);

  let visible = true;
  let loaded = false;
  const run = () => {
    const want = visible && scroll < 0.998;
    if (want === onScreen || !loaded) return;
    onScreen = want;
    cancelAnimationFrame(raf);
    if (want) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  io.observe(canvas);

  return {
    start() {
      if (started < 0) started = wu.uTime.value;
    },
    // Under the next view it stops drawing completely.
    scroll(v) {
      scroll = v;
      run();
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      disposeAll(scene);
      mirror.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
