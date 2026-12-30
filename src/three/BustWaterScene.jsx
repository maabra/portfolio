import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates procedural FDM 3D-printed textures:
 * - Dense horizontal 0.2mm extrusion layer striations
 * - Subtle vertical Z-seam & matte PLA micro-scuffs
 * - Matching bump & roughness maps so light catches every print line
 */
function createFDMPrintTextures() {
  const w = 512;
  const h = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const actx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rctx = roughCanvas.getContext('2d');

  // Base warm matte PLA ivory/stone color
  actx.fillStyle = '#ddd7cc';
  actx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#b8b8b8';
  rctx.fillRect(0, 0, w, h);

  // Horizontal FDM layer lines (every ~3px with slight extrusion wobble)
  const layerPitch = 3;
  for (let y = 0; y < h; y += layerPitch) {
    const jitter = (Math.sin(y * 0.73) * 0.5 + Math.cos(y * 1.91) * 0.5) * 8;
    const ridgeTone = Math.round(222 + jitter);
    const grooveTone = Math.round(186 + jitter * 0.6);

    actx.fillStyle = `rgb(${ridgeTone}, ${ridgeTone - 6}, ${ridgeTone - 15})`;
    actx.fillRect(0, y, w, 2);
    actx.fillStyle = `rgb(${grooveTone}, ${grooveTone - 8}, ${grooveTone - 16})`;
    actx.fillRect(0, y + 2, w, 1);

    // Bump: bright ridge, dark groove
    bctx.fillStyle = `rgb(${210 + Math.round(jitter)}, ${210 + Math.round(jitter)}, ${210 + Math.round(jitter)})`;
    bctx.fillRect(0, y, w, 2);
    bctx.fillStyle = '#2d2d2d';
    bctx.fillRect(0, y + 2, w, 1);

    // Roughness: grooves slightly rougher, extruded bead crest slightly satin
    rctx.fillStyle = '#9a9a9a';
    rctx.fillRect(0, y, w, 2);
    rctx.fillStyle = '#dedede';
    rctx.fillRect(0, y + 2, w, 1);
  }

  // Subtle vertical Z-seam artifact
  actx.fillStyle = 'rgba(130, 122, 110, 0.28)';
  actx.fillRect(w * 0.5 - 2, 0, 4, h);
  bctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  bctx.fillRect(w * 0.5 - 1, 0, 2, h);

  // Scuffs, sanding marks & micro-imperfections
  for (let i = 0; i < 240; i++) {
    const sx = Math.random() * w;
    const sy = Math.random() * h;
    const len = 8 + Math.random() * 44;
    const ang = (Math.random() - 0.5) * 0.65;

    actx.save();
    actx.translate(sx, sy);
    actx.rotate(ang);
    actx.fillStyle = Math.random() > 0.45 ? 'rgba(255, 252, 245, 0.24)' : 'rgba(115, 108, 98, 0.22)';
    actx.fillRect(0, 0, len, 1 + Math.random() * 2);
    actx.restore();

    rctx.save();
    rctx.translate(sx, sy);
    rctx.rotate(ang);
    rctx.fillStyle = 'rgba(70, 70, 70, 0.35)';
    rctx.fillRect(0, 0, len, 2);
    rctx.restore();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  [map, bumpMap, roughnessMap].forEach((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.5, 4.2);
  });
  map.colorSpace = THREE.SRGBColorSpace;

  return { map, bumpMap, roughnessMap };
}

/**
 * Builds a stylized placeholder 3D-printed bust.
 * Later, you can replace this group with a GLTFLoader / STLLoader mesh
 * of your real scanned/photographed bust and apply the exact same `fdmMat`.
 */
function createPlaceholderBust(fdmMat) {
  const bust = new THREE.Group();

  // Pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.32, 32), fdmMat);
  base.position.y = -1.25;
  bust.add(base);

  // Shoulders / torso (lathe profile for organic bust sweep)
  const torsoPts = [
    new THREE.Vector2(0.01, -1.1),
    new THREE.Vector2(0.92, -1.08),
    new THREE.Vector2(1.18, -0.72),
    new THREE.Vector2(1.12, -0.35),
    new THREE.Vector2(0.46, -0.1),
    new THREE.Vector2(0.36, 0.32),
    new THREE.Vector2(0.01, 0.35),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 40), fdmMat);
  torso.scale.set(1.06, 1.0, 0.72);
  bust.add(torso);

  // Cranium / head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 36, 36), fdmMat);
  head.scale.set(0.86, 1.12, 0.94);
  head.position.set(0, 0.88, 0.04);
  bust.add(head);

  // Jaw / chin sculpt
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 24), fdmMat);
  jaw.scale.set(0.95, 0.88, 0.9);
  jaw.position.set(0, 0.48, 0.16);
  bust.add(jaw);

  // Brow ridge
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.24), fdmMat);
  brow.position.set(0, 0.98, 0.43);
  bust.add(brow);

  // Stylized nose bridge
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 6), fdmMat);
  nose.rotation.x = Math.PI * 0.14;
  nose.position.set(0, 0.82, 0.56);
  bust.add(nose);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.14, 16, 16);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, fdmMat);
    ear.scale.set(0.42, 1.15, 0.65);
    ear.position.set(side * 0.5, 0.84, 0.02);
    bust.add(ear);
  });

  // Sculpted hair sweep cap
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.61, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), fdmMat);
  hair.scale.set(0.9, 1.05, 0.98);
  hair.position.set(0, 0.95, -0.02);
  hair.rotation.x = -0.22;
  bust.add(hair);

  // Subtle translucent inner glow ring to highlight placeholder 3D print status
  bust.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return bust;
}

export default function BustWaterScene({ splashTrigger = 0 }) {
  const mountRef = useRef(null);
  const triggerSplashFnRef = useRef(null);

  useEffect(() => {
    if (splashTrigger > 0 && triggerSplashFnRef.current) {
      triggerSplashFnRef.current(1.25);
    }
  }, [splashTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x061325, 0.048);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 52 : 42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.35, isMobile ? 7.2 : 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Vibrant Graham Norton studio-style lighting
    const ambient = new THREE.HemisphereLight(0x9be7ff, 0x0b1730, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x22d3ee, 18, 18);
    rimCyan.position.set(-4.2, 2.5, -2.5);
    scene.add(rimCyan);

    const rimMagenta = new THREE.PointLight(0xa855f7, 14, 16);
    rimMagenta.position.set(4.5, 2.0, -3.0);
    scene.add(rimMagenta);

    // 3D-printed bust
    const fdmTextures = createFDMPrintTextures();
    const fdmMat = new THREE.MeshStandardMaterial({
      map: fdmTextures.map,
      bumpMap: fdmTextures.bumpMap,
      bumpScale: 0.042,
      roughnessMap: fdmTextures.roughnessMap,
      roughness: 0.72,
      metalness: 0.06,
    });
    const bust = createPlaceholderBust(fdmMat);
    bust.position.y = 0.25;
    scene.add(bust);

    // Glossy animated Graham Norton splashy water surface
    const segs = isMobile ? 48 : 84;
    const waterGeo = new THREE.PlaneGeometry(24, 24, segs, segs);
    waterGeo.rotateX(-Math.PI / 2);
    const waterPos = waterGeo.attributes.position;
    const baseY = new Float32Array(waterPos.count);
    for (let i = 0; i < waterPos.count; i++) baseY[i] = waterPos.getY(i);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0891b2,
      emissive: 0x042f4b,
      emissiveIntensity: 0.42,
      roughness: 0.09,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.88,
      flatShading: false,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = -0.58;
    scene.add(water);

    // Expanding splash crown rings
    const ringGeo = new THREE.RingGeometry(0.95, 1.15, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xa5f3fc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.y = -0.54;
      scene.add(ring);
      rings.push({ mesh: ring, age: i * 1.1, maxAge: 2.8 });
    }

    // Dynamic 3D splash droplets (Graham Norton glossy water splash burst!)
    const dropletCount = isMobile ? 42 : 76;
    const dropletGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.3,
      roughness: 0.05,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    });

    const droplets = [];
    for (let i = 0; i < dropletCount; i++) {
      const mesh = new THREE.Mesh(dropletGeo, dropletMat);
      const scale = 0.45 + Math.random() * 1.25;
      mesh.scale.setScalar(scale);
      scene.add(mesh);
      droplets.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.9,
      });
    }

    let splashEnergy = 0.6;
    const triggerSplash = (strength = 1.0) => {
      splashEnergy = Math.min(2.2, splashEnergy + strength);
      droplets.forEach((d) => {
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.65 + Math.random() * 0.8;
        const speed = (1.1 + Math.random() * 2.1) * strength;
        d.mesh.position.set(
          Math.cos(angle) * radius,
          -0.48 + Math.random() * 0.15,
          Math.sin(angle) * radius
        );
        d.vx = Math.cos(angle) * speed * 0.75;
        d.vy = (2.2 + Math.random() * 2.8) * strength;
        d.vz = Math.sin(angle) * speed * 0.75;
        d.life = 0.001;
        d.maxLife = 0.95 + Math.random() * 0.75;
      });
      rings[0].age = 0.01;
    };
    triggerSplashFnRef.current = triggerSplash;
    triggerSplash(0.95);

    // Pointer parallax & click-to-splash
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onPointerDown = () => triggerSplash(1.15);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);

    // Pause rendering when scrolled offscreen
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let animId = 0;
    let nextAutoSplash = 3.8;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (t > nextAutoSplash) {
        triggerSplash(0.85);
        nextAutoSplash = t + 4.4;
      }

      splashEnergy = Math.max(0.25, splashEnergy - dt * 0.55);

      // Buoyant Graham Norton floating bob + gentle tilt
      bust.position.y = 0.22 + Math.sin(t * 1.9) * 0.16 + Math.sin(t * 3.7) * 0.03 * splashEnergy;
      bust.rotation.y = Math.sin(t * 0.45) * 0.38 + pointer.x * 0.35;
      bust.rotation.z = Math.sin(t * 1.5) * 0.065;
      bust.rotation.x = Math.cos(t * 1.3) * 0.05 + pointer.y * 0.12;

      // Animated splashy concentric ripples + waves
      for (let i = 0; i < waterPos.count; i++) {
        const x = waterPos.getX(i);
        const z = waterPos.getZ(i);
        const dist = Math.sqrt(x * x + z * z);
        const ripple =
          Math.sin(dist * 3.2 - t * 5.2) * Math.exp(-dist * 0.24) * 0.24 * splashEnergy;
        const swell =
          Math.sin(x * 0.65 + t * 1.4) * 0.09 + Math.cos(z * 0.72 - t * 1.2) * 0.09;
        waterPos.setY(i, baseY[i] + ripple + swell);
      }
      waterPos.needsUpdate = true;
      waterGeo.computeVertexNormals();

      // Update splash crown rings
      rings.forEach((r) => {
        r.age += dt;
        if (r.age > r.maxAge) r.age = 0;
        const p = r.age / r.maxAge;
        const s = 0.8 + p * 3.6;
        r.mesh.scale.set(s, s, 1);
        r.mesh.material.opacity = (1 - p) * 0.5 * Math.min(1.2, splashEnergy);
      });

      // Update splash droplets
      droplets.forEach((d) => {
        if (d.life <= 0) {
          d.mesh.visible = false;
          return;
        }
        d.life += dt;
        if (d.life >= d.maxLife || d.mesh.position.y < -0.75) {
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

      // Smooth camera drift
      camera.position.x += (pointer.x * 0.65 - camera.position.x) * 0.04;
      camera.position.y += (2.25 - pointer.y * 0.35 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.35, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
      fdmTextures.map.dispose();
      fdmTextures.bumpMap.dispose();
      fdmTextures.roughnessMap.dispose();
      fdmMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      ringGeo.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'pointer' }} />;
}
