import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const BUST_URL = `${import.meta.env.BASE_URL}models/bust.glb`;
const CAR_URL = `${import.meta.env.BASE_URL}models/toy-car.glb`;
const BUST_HEIGHT = 2.75;
const BUST_BASE_Y = -1.2;
const PRINT_LAYERS = 180;
const WATER_Y = -0.58;

export const BUST_FINISHES = {
  mint: { color: 0x86cfae, roughness: 0.46, metalness: 0.0, clearcoat: 0.24 },
  brass: { color: 0xd4a853, roughness: 0.28, metalness: 0.78, clearcoat: 0.45 },
  walnut: { color: 0x6b442a, roughness: 0.54, metalness: 0.05, clearcoat: 0.35 },
  ivory: { color: 0xe9dec9, roughness: 0.5, metalness: 0.0, clearcoat: 0.18 },
};

export const POOL_MOODS = {
  goldwood: { bg: 0x0e0b09, water: 0x221912, emissive: 0x140d08, ring: 0xd4a853, key: 0xffe4b0, bounce: 0xd4a853 },
  midnight: { bg: 0x120f0d, water: 0x162421, emissive: 0x08100e, ring: 0xf0cf85, key: 0xfff0d4, bounce: 0x86cfae },
  amber: { bg: 0x1b120c, water: 0x3b2618, emissive: 0x1c1109, ring: 0xf0cf85, key: 0xffd58c, bounce: 0xd4a853 },
};

function createPrintMaterial(geometry, finishKey) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const preset = BUST_FINISHES[finishKey] || BUST_FINISHES.mint;
  const mat = new THREE.MeshPhysicalMaterial({
    color: preset.color,
    roughness: preset.roughness,
    metalness: preset.metalness,
    clearcoat: preset.clearcoat,
    clearcoatRoughness: 0.32,
    vertexColors: !!geometry.attributes.color, // crease shadow baked into the scan
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFoot = { value: min.y };
    shader.uniforms.uLayers = { value: PRINT_LAYERS / (max.y - min.y) };
    shader.uniforms.uWaterY = { value: WATER_Y };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uFoot;
        uniform float uLayers;
        varying float vLayer;
        varying vec3 vUp;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vLocalPos = position;
        vLayer = (position.y - uFoot) * uLayers;
        vUp = normalMatrix * vec3(0.0, 1.0, 0.0);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWaterY;
        varying float vLayer;
        varying vec3 vUp;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        float hash11(float p) {
          p = fract(p * 0.1031);
          p *= p + 33.33;
          p *= p + p;
          return fract(p);
        }

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float layerIdx = floor(vLayer);
          float layerRand = hash11(layerIdx);
          float layerTone = (layerRand - 0.5) * 0.035;
          float flatness = smoothstep(0.45, 0.94, abs(dot(normalize(vWorldNormal), vec3(0.0, 1.0, 0.0))));
          float stepWave = sin((vLayer + (layerRand - 0.5) * 0.25) * 6.2831853);
          float contourShade = stepWave * (0.02 + flatness * 0.05);
          vec3 scuffCell = floor(vLocalPos * vec3(18.0, 42.0, 18.0));
          float scuff = smoothstep(0.84, 0.97, hash31(scuffCell)) * 0.13;
          float backAngle = abs(atan(vLocalPos.x, -vLocalPos.z));
          float seam = (1.0 - smoothstep(0.0, 0.045, backAngle)) * 0.09;
          diffuseColor.rgb += vec3(layerTone + contourShade + scuff - seam);
          float wet = 1.0 - smoothstep(uWaterY - 0.06, uWaterY + 0.14, vWorldPos.y);
          diffuseColor.rgb *= mix(1.0, 0.66, wet);
        }`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          float fade = 1.0 - smoothstep(0.22, 0.52, fwidth(vLayer));
          float layerIdx = floor(vLayer);
          float jitter = (hash11(layerIdx) - 0.5) * 0.35;
          float flatness = smoothstep(0.45, 0.94, abs(dot(normalize(vWorldNormal), vec3(0.0, 1.0, 0.0))));
          vec3 up = normalize(vUp);
          vec3 slope = up - normal * dot(up, normal);
          float strength = (0.15 + flatness * 0.2) * fade;
          normal = normalize(normal - slope * cos((vLayer + jitter) * 6.2831853) * strength);
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        {
          float wet = 1.0 - smoothstep(uWaterY - 0.06, uWaterY + 0.14, vWorldPos.y);
          float ridgeBreak = 0.5 + 0.5 * sin(vLayer * 6.2831853);
          roughnessFactor = mix(roughnessFactor + ridgeBreak * 0.1, 0.14, wet);
        }`
      );
  };
  return mat;
}

function buildDecoBottle() {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, -0.52),
    new THREE.Vector2(0.32, -0.52),
    new THREE.Vector2(0.32, -0.45),
    new THREE.Vector2(0.28, -0.45),
    new THREE.Vector2(0.28, -0.38),
    new THREE.Vector2(0.24, -0.38),
    new THREE.Vector2(0.25, 0.16),
    new THREE.Vector2(0.11, 0.33),
    new THREE.Vector2(0.11, 0.48),
    new THREE.Vector2(0.13, 0.5),
    new THREE.Vector2(0.11, 0.52),
  ];

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4ebdc,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.62,
    transparent: true,
    opacity: 0.58,
    clearcoat: 1.0,
  });

  group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), glassMat));
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.09, 20),
    new THREE.MeshStandardMaterial({ color: 0xd4a853, roughness: 0.25, metalness: 0.8 })
  );
  cap.position.y = 0.55;
  group.add(cap);

  const liquidPivot = new THREE.Group();
  liquidPivot.position.y = -0.14;
  liquidPivot.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.44, 22),
      new THREE.MeshStandardMaterial({ color: 0xb5382b, roughness: 0.2, transparent: true, opacity: 0.9 })
    )
  );
  group.add(liquidPivot);
  group.userData.liquidPivot = liquidPivot;
  return group;
}

function buildMeadowCard() {
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 256;
  frontCanvas.height = 360;
  const f = frontCanvas.getContext('2d');
  f.fillStyle = '#F4EBDC';
  f.fillRect(0, 0, 256, 360);
  f.strokeStyle = '#D4A853';
  f.lineWidth = 10;
  f.strokeRect(12, 12, 232, 336);
  f.fillStyle = '#B5382B';
  f.font = 'bold 52px Georgia, serif';
  f.fillText('A', 28, 68);
  f.font = '42px Georgia, serif';
  f.fillText('♥', 28, 110);
  f.font = '132px Georgia, serif';
  f.textAlign = 'center';
  f.fillText('♥', 128, 228);
  f.fillStyle = '#231914';
  f.beginPath();
  f.arc(128, 365, 118, Math.PI, 0);
  f.fill();

  const backCanvas = document.createElement('canvas');
  backCanvas.width = 256;
  backCanvas.height = 360;
  const b = backCanvas.getContext('2d');
  b.fillStyle = '#16110E';
  b.fillRect(0, 0, 256, 360);
  b.strokeStyle = '#D4A853';
  b.lineWidth = 10;
  b.strokeRect(16, 16, 224, 328);
  b.strokeStyle = '#F0CF85';
  b.lineWidth = 4;
  b.strokeRect(32, 32, 192, 296);

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  const backTex = new THREE.CanvasTexture(backCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  backTex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.PlaneGeometry(0.68, 0.96, 8, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, -x * x * 0.16);
  }
  geo.computeVertexNormals();

  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.4 })));
  const back = new THREE.Mesh(geo.clone(), new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.42 }));
  back.rotation.y = Math.PI;
  back.position.z = -0.008;
  group.add(back);
  return group;
}

function buildWin95VoxelBubble() {
  const pattern = [
    'WWWWWWWWWWWW',
    'WBBBBBBBBBBK',
    'WBBBBBBBBBBK',
    'WGGGGGGGGGGK',
    'WGMMMMMMMMGK',
    'WGMDDDDDDMGK',
    'WGMMMMMMMMGK',
    'WGMDDDDMMMGK',
    'WGMMMMMMMMGK',
    'WKKKKKKKKKKK',
    '  WGGK      ',
    '  WGK       ',
    '  WK        ',
  ];
  const palette = { W: 0xffffff, G: 0xc0c0c0, K: 0x404040, B: 0x000080, M: 0xffffff, D: 0x0e0b09 };
  const group = new THREE.Group();
  const size = 0.068;
  const cubeGeo = new THREE.BoxGeometry(size, size, size * 2.2);
  const mats = {};
  Object.entries(palette).forEach(([k, hex]) => {
    mats[k] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 });
  });
  const rows = pattern.length;
  const cols = pattern[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = pattern[r][c];
      if (ch === ' ') continue;
      const voxel = new THREE.Mesh(cubeGeo, mats[ch]);
      voxel.position.set((c - cols / 2) * size, (rows / 2 - r) * size, 0);
      group.add(voxel);
    }
  }
  return group;
}

export default function BustWaterScene({
  splashTrigger = 0,
  bustFinish = 'mint',
  poolMood = 'goldwood',
  autoSpin = true,
  onSelectRoom,
  onHoverRoom,
  fallbackText,
}) {
  const mountRef = useRef(null);
  const triggerSplashFnRef = useRef(null);
  const bustMeshesRef = useRef([]);
  const sceneRefs = useRef({});
  const autoSpinRef = useRef(autoSpin);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    if (splashTrigger > 0 && triggerSplashFnRef.current) {
      triggerSplashFnRef.current(1.25);
    }
  }, [splashTrigger]);

  // Live update bust finish preset without reloading GLB!
  useEffect(() => {
    const preset = BUST_FINISHES[bustFinish] || BUST_FINISHES.mint;
    bustMeshesRef.current.forEach((mesh) => {
      if (!mesh.material) return;
      mesh.material.color.setHex(preset.color);
      mesh.material.roughness = preset.roughness;
      mesh.material.metalness = preset.metalness;
      mesh.material.clearcoat = preset.clearcoat;
      mesh.material.needsUpdate = true;
    });
  }, [bustFinish]);

  // Live update pool mood lighting preset!
  useEffect(() => {
    const m = POOL_MOODS[poolMood] || POOL_MOODS.goldwood;
    const refs = sceneRefs.current;
    if (!refs.scene) return;
    refs.scene.background.setHex(m.bg);
    refs.scene.fog.color.setHex(m.bg);
    refs.waterMat.color.setHex(m.water);
    refs.waterMat.emissive.setHex(m.emissive);
    refs.sunLight.color.setHex(m.key);
    refs.poolBounce.color.setHex(m.bounce);
    refs.rings?.forEach((r) => r.mesh.material.color.setHex(m.ring));
  }, [poolMood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const mood = POOL_MOODS[poolMood] || POOL_MOODS.goldwood;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mood.bg);
    scene.fog = new THREE.FogExp2(mood.bg, 0.045);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 54 : 42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.45, isMobile ? 7.6 : 6.4);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xf4ebdc, 0x16110e, 1.1);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(mood.key, 2.3);
    sunLight.position.set(5.5, 6.5, 4.5); // from the side, so the face keeps its relief
    scene.add(sunLight);

    const poolBounce = new THREE.DirectionalLight(mood.bounce, 1.0);
    poolBounce.position.set(-4, 2.2, -3);
    scene.add(poolBounce);

    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;

    const disposeGroup = (root) =>
      root.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      });

    const bust = new THREE.Group();
    bust.visible = false;
    scene.add(bust);
    let rise = prefersReduced ? 1 : 0;
    bustMeshesRef.current = [];

    loader.load(
      BUST_URL,
      ({ scene: model }) => {
        if (disposed) {
          disposeGroup(model);
          return;
        }
        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.material.dispose();
            obj.material = createPrintMaterial(obj.geometry, bustFinish);
            bustMeshesRef.current.push(obj);
          }
        });
        model.scale.multiplyScalar(BUST_HEIGHT);
        model.position.multiplyScalar(BUST_HEIGHT);
        const holder = new THREE.Group();
        holder.position.y = BUST_BASE_Y;
        holder.add(model);
        bust.add(holder);
        bust.visible = true;
        if (!prefersReduced) triggerSplash(1.2);
      },
      undefined,
      (err) => console.error('Bust model could not be loaded', err)
    );

    const interactiveObjects = [];
    const registerFloat = (id, route, group, pos, baseRotY = 0) => {
      group.position.set(pos[0], pos[1], pos[2]);
      group.rotation.y = baseRotY;
      group.userData.roomId = id;
      group.userData.route = route;
      group.userData.basePos = pos;
      group.userData.baseRotY = baseRotY;
      scene.add(group);
      interactiveObjects.push(group);
    };

    const spread = isMobile ? 0.56 : 1.0;
    registerFloat('bottle', '#/bottle', buildDecoBottle(), [-2.55 * spread, -0.35, 1.35], 0.4);

    const carHolder = new THREE.Group();
    const carWheels = [];
    registerFloat('car', '#/car-thing', carHolder, [-1.45 * spread, -0.45, 2.25], 0.65);

    loader.load(
      CAR_URL,
      ({ scene: carModel }) => {
        if (disposed) {
          disposeGroup(carModel);
          return;
        }
        const box = new THREE.Box3().setFromObject(carModel);
        const size = box.getSize(new THREE.Vector3());
        const scale = (isMobile ? 0.85 : 1.05) / Math.max(size.x, size.y, size.z);
        carModel.scale.setScalar(scale);
        carModel.traverse((obj) => {
          if (['WheelA_F', 'WheelB_F', 'WheelA_R', 'WheelB_R'].includes(obj.name)) {
            carWheels.push(obj);
          }
        });
        carHolder.add(carModel);
      },
      undefined,
      (err) => console.error('Car model could not be loaded', err)
    );

    registerFloat('solitaire', '#/solitaire', buildMeadowCard(), [1.55 * spread, -0.25, 2.15], -0.45);
    registerFloat('chat', '#/chatakadabra', buildWin95VoxelBubble(), [2.6 * spread, -0.2, 1.15], -0.55);

    const segs = isMobile ? 36 : 72;
    const waterGeo = new THREE.PlaneGeometry(24, 24, segs, segs);
    waterGeo.rotateX(-Math.PI / 2);
    const waterPos = waterGeo.attributes.position;
    const baseY = new Float32Array(waterPos.count);
    for (let i = 0; i < waterPos.count; i++) baseY[i] = waterPos.getY(i);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: mood.water,
      emissive: mood.emissive,
      emissiveIntensity: 0.4,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.92,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = WATER_Y;
    scene.add(water);

    const ringGeo = new THREE.RingGeometry(0.95, 1.14, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: mood.ring,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.y = WATER_Y + 0.04;
      scene.add(ring);
      rings.push({ mesh: ring, age: i * 1.1, maxAge: 2.8 });
    }

    sceneRefs.current = { scene, waterMat, sunLight, poolBounce, rings };

    const dropletCount = isMobile ? 32 : 64;
    const dropletGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0cf85,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });

    const droplets = [];
    for (let i = 0; i < dropletCount; i++) {
      const mesh = new THREE.Mesh(dropletGeo, dropletMat);
      mesh.scale.setScalar(0.45 + Math.random() * 1.1);
      mesh.visible = false;
      scene.add(mesh);
      droplets.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.1 });
    }

    let splashEnergy = prefersReduced ? 0 : 0.6;
    const triggerSplash = (strength = 1.0) => {
      if (prefersReduced) return;
      splashEnergy = Math.min(2.1, splashEnergy + strength);
      droplets.forEach((d) => {
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.65 + Math.random() * 0.75;
        const speed = (1.1 + Math.random() * 2.0) * strength;
        d.mesh.position.set(
          Math.cos(angle) * radius,
          WATER_Y + 0.1 + Math.random() * 0.12,
          Math.sin(angle) * radius
        );
        d.vx = Math.cos(angle) * speed * 0.7;
        d.vy = (2.1 + Math.random() * 2.6) * strength;
        d.vz = Math.sin(angle) * speed * 0.7;
        d.life = 0.001;
        d.maxLife = 0.9 + Math.random() * 0.7;
      });
      rings[0].age = 0.01;
    };
    triggerSplashFnRef.current = triggerSplash;
    if (!prefersReduced) triggerSplash(0.95);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);
    let hoveredRoom = null;
    let dragX = null;
    let dragMoved = 0;
    let spin = 0;
    let spinSpeed = 0;

    const findHitObject = () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, true);
      if (hits.length === 0) return null;
      let curr = hits[0].object;
      while (curr && !curr.userData.roomId) curr = curr.parent;
      return curr || null;
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragX !== null) {
        const dx = e.clientX - dragX;
        dragMoved += Math.abs(dx);
        spinSpeed = dx * 0.009;
        spin += spinSpeed;
        dragX = e.clientX;
      } else {
        const hit = findHitObject();
        const nextId = hit?.userData.roomId || null;
        if (nextId !== hoveredRoom) {
          hoveredRoom = nextId;
          container.style.cursor = hoveredRoom ? 'pointer' : 'grab';
          onHoverRoom?.(hoveredRoom);
        }
      }
    };

    const onPointerDown = (e) => {
      dragX = e.clientX;
      dragMoved = 0;
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerUp = () => {
      if (dragX !== null && dragMoved < 8) {
        const hit = findHitObject();
        if (hit && onSelectRoom) onSelectRoom(hit.userData.route);
        else triggerSplash(1.1);
      }
      dragX = null;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const frameBust = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      // Centered cleanly inside the dedicated 3D viewport on both desktop and phone
      camera.clearViewOffset();
      camera.position.set(0, isMobile ? 2.15 : 2.25, isMobile ? 6.8 : 6.1);
      camera.updateProjectionMatrix();
    };
    frameBust();

    const onResize = () => {
      if (!container) return;
      frameBust();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (!prefersReduced) {
        splashEnergy = Math.max(0.2, splashEnergy - dt * 0.5);
        if (bust.visible) rise = Math.min(1, rise + dt / 1.6);
      }

      const sunk = Math.pow(1 - rise, 3) * 3.2;
      if (dragX === null) {
        spin += spinSpeed;
        spinSpeed *= Math.exp(-dt * 3.2);
      }

      const bob = prefersReduced ? 0 : Math.sin(t * 1.7) * 0.14;
      bust.position.y = 0.2 - sunk + bob;
      bust.rotation.y = spin + (!prefersReduced && autoSpinRef.current ? Math.sin(t * 0.45) * 0.35 : 0);
      bust.rotation.z = prefersReduced ? 0 : Math.sin(t * 1.4) * 0.05;
      bust.rotation.x = prefersReduced ? 0 : Math.cos(t * 1.2) * 0.04;

      interactiveObjects.forEach((obj, idx) => {
        const [bx, by, bz] = obj.userData.basePos;
        const phase = idx * 1.45;
        const isHovered = hoveredRoom === obj.userData.roomId;
        const floatY = prefersReduced ? 0 : Math.sin(t * 1.8 + phase) * 0.07;
        obj.position.set(bx, by + floatY + (isHovered ? 0.14 : 0), bz);

        if (!prefersReduced) {
          obj.rotation.z = Math.sin(t * 1.3 + phase) * 0.09;
          obj.rotation.x = Math.cos(t * 1.1 + phase) * 0.06;
        }
        if (obj.userData.roomId === 'bottle' && obj.userData.liquidPivot) {
          obj.userData.liquidPivot.rotation.z = -obj.rotation.z;
          obj.userData.liquidPivot.rotation.x = -obj.rotation.x;
        }
        if (obj.userData.roomId === 'car' && isHovered && !prefersReduced) {
          carWheels.forEach((w) => {
            w.rotation.x += dt * 7.5;
          });
        }
      });

      if (!prefersReduced) {
        for (let i = 0; i < waterPos.count; i++) {
          const x = waterPos.getX(i);
          const z = waterPos.getZ(i);
          const dist = Math.sqrt(x * x + z * z);
          const ripple =
            Math.sin(dist * 3.0 - t * 4.8) * Math.exp(-dist * 0.24) * 0.22 * splashEnergy;
          const swell =
            Math.sin(x * 0.62 + t * 1.2) * 0.07 + Math.cos(z * 0.68 - t * 1.1) * 0.07;
          waterPos.setY(i, baseY[i] + ripple + swell);
        }
        waterPos.needsUpdate = true;
        waterGeo.computeVertexNormals();

        rings.forEach((r) => {
          r.age += dt;
          if (r.age > r.maxAge) r.age = 0;
          const p = r.age / r.maxAge;
          const s = 0.8 + p * 3.5;
          r.mesh.scale.set(s, s, 1);
          r.mesh.material.opacity = (1 - p) * 0.45 * Math.min(1.1, splashEnergy);
        });

        droplets.forEach((d) => {
          if (d.life <= 0) {
            d.mesh.visible = false;
            return;
          }
          d.life += dt;
          if (d.life >= d.maxLife || d.mesh.position.y < WATER_Y - 0.15) {
            d.life = 0;
            d.mesh.visible = false;
            return;
          }
          d.mesh.visible = true;
          d.vy -= 6.8 * dt;
          d.mesh.position.x += d.vx * dt;
          d.mesh.position.y += d.vy * dt;
          d.mesh.position.z += d.vz * dt;
        });
      }

      camera.lookAt(0, 0.25, 0.4);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      disposed = true;
      disposeGroup(bust);
      interactiveObjects.forEach(disposeGroup);
      renderer.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      ringGeo.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onSelectRoom, onHoverRoom]);

  if (webglFailed) {
    return (
      <div className="webgl-fallback">
        <p>{fallbackText}</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'pan-y' }}
      aria-label="Interactive 3D pool with scanned bust and four project objects"
    />
  );
}
