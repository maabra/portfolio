import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/**
 * Real scan of the 3D-printed bust, reconstructed from phone photos.
 * Stands on y = 0, one unit tall, face towards +z.
 */
const BUST_URL = `${import.meta.env.BASE_URL}models/bust.glb`;
const BUST_HEIGHT = 2.75;
const BUST_BASE_Y = -1.2; // the cut base sits just under the water line
const PRINT_LAYERS = 180;

/**
 * Satin mint PLA like the real print. The layer lines are drawn in the shader
 * by height, and fade out when they get too fine for the screen (no shimmer).
 */
function createPrintMaterial(geometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x86cfae,
    roughness: 0.44,
    metalness: 0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.32,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFoot = { value: min.y };
    shader.uniforms.uLayers = { value: PRINT_LAYERS / (max.y - min.y) };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uFoot;\nuniform float uLayers;\nvarying float vLayer;\nvarying vec3 vUp;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvLayer = (position.y - uFoot) * uLayers;\nvUp = normalMatrix * vec3(0.0, 1.0, 0.0);'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLayer;\nvarying vec3 vUp;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          float fade = 1.0 - smoothstep(0.22, 0.5, fwidth(vLayer));
          vec3 up = normalize(vUp);
          vec3 slope = up - normal * dot(up, normal);
          normal = normalize(normal - slope * cos(vLayer * 6.2831853) * 0.2 * fade);
        }`
      );
  };
  return mat;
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

    // Scanned bust: rises out of the water once it has loaded
    const bust = new THREE.Group();
    bust.visible = false;
    scene.add(bust);
    let disposed = false;
    let rise = 0;
    const disposeBust = (root) =>
      root.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.geometry.dispose();
        obj.material.dispose();
      });
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      BUST_URL,
      ({ scene: model }) => {
        if (disposed) {
          disposeBust(model);
          return;
        }
        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.material.dispose();
            obj.material = createPrintMaterial(obj.geometry);
          }
        });
        model.scale.multiplyScalar(BUST_HEIGHT);
        model.position.multiplyScalar(BUST_HEIGHT);
        const holder = new THREE.Group();
        holder.position.y = BUST_BASE_Y;
        holder.add(model);
        bust.add(holder);
        bust.visible = true;
        triggerSplash(1.2);
      },
      undefined,
      (err) => console.error('Bust model could not be loaded', err)
    );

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
        depthWrite: false, // otherwise the rings punch dark holes into the water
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
    // Drag sideways to turn the bust all the way round
    let dragX = null;
    let spin = 0;
    let spinSpeed = 0;
    const onPointerDown = (e) => {
      dragX = e.clientX;
      triggerSplash(1.15);
    };
    const onDrag = (e) => {
      if (dragX === null) return;
      spinSpeed = (e.clientX - dragX) * 0.009;
      spin += spinSpeed;
      dragX = e.clientX;
    };
    const onPointerUp = () => {
      dragX = null;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onDrag);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Pause rendering when scrolled offscreen
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Keep the face clear of the text card: beside it on wide screens, above it on narrow ones
    const frameBust = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      if (w >= 1000) camera.setViewOffset(w, h, -w * 0.2, -h * 0.02, w, h);
      else camera.setViewOffset(w, h, 0, h * 0.27, w, h);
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
      if (bust.visible) rise = Math.min(1, rise + dt / 1.6);
      const sunk = Math.pow(1 - rise, 3) * 3.2;
      if (dragX === null) {
        spin += spinSpeed;
        spinSpeed *= Math.exp(-dt * 3.2);
      }
      bust.position.y =
        0.22 - sunk + Math.sin(t * 1.9) * 0.16 + Math.sin(t * 3.7) * 0.03 * splashEnergy;
      bust.rotation.y = spin + Math.sin(t * 0.45) * 0.38 + pointer.x * 0.35;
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
      window.removeEventListener('pointermove', onDrag);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      disposed = true;
      disposeBust(bust);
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
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'pan-y' }} />;
}
