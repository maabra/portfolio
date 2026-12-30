import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function buildToyCar() {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.28,
    metalness: 0.35,
  });
  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.15,
    metalness: 0.6,
  });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });

  // Lower chassis (chunky toy proportion)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 1.02), bodyMat);
  chassis.position.y = 0.34;
  car.add(chassis);

  // Cabin greenhouse
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.44, 0.88), cabinMat);
  cabin.position.set(-0.08, 0.76, 0);
  car.add(cabin);

  // Roof cap
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.82), bodyMat);
  roof.position.set(-0.08, 1.0, 0);
  car.add(roof);

  // Rear spoiler
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 1.06), bodyMat);
  wing.position.set(-0.88, 0.8, 0);
  car.add(wing);

  // Headlights
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  [-0.32, 0.32].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.22), lightMat);
    hl.position.set(0.95, 0.4, z);
    car.add(hl);
  });

  // 4 chunky wheels
  const wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.22, 20);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14);
  rimGeo.rotateX(Math.PI / 2);

  const wheels = [];
  [
    [-0.58, 0.24, 0.54],
    [0.58, 0.24, 0.54],
    [-0.58, 0.24, -0.54],
    [0.58, 0.24, -0.54],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(wheelGeo, wheelMat));
    w.add(new THREE.Mesh(rimGeo, rimMat));
    w.position.set(x, y, z);
    car.add(w);
    wheels.push(w);
  });

  car.position.y = -0.35;
  car.userData.wheels = wheels;
  return car;
}

function buildBottle() {
  const bottle = new THREE.Group();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.65,
    transparent: true,
    opacity: 0.55,
    clearcoat: 1.0,
  });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 1.45, 28), glassMat);
  body.position.y = -0.15;
  bottle.add(body);

  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.46, 0.38, 28), glassMat);
  shoulder.position.y = 0.76;
  bottle.add(shoulder);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 24), glassMat);
  neck.position.y = 1.08;
  bottle.add(neck);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 20),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
  );
  cap.position.y = 1.26;
  bottle.add(cap);

  // Inner liquid
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    transparent: true,
    opacity: 0.88,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.43, 0.92, 24), liquidMat);
  liquid.position.y = -0.38;
  bottle.add(liquid);

  // CV Meniscus measurement ring
  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.024, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  scanRing.rotation.x = Math.PI / 2;
  scanRing.position.y = 0.08;
  bottle.add(scanRing);

  bottle.userData.scanRing = scanRing;
  return bottle;
}

function buildSolitaireCard() {
  // Front canvas texture (Meadow Peaks warm cozy style)
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 256;
  frontCanvas.height = 360;
  const f = frontCanvas.getContext('2d');
  f.fillStyle = '#fdf6e3';
  f.fillRect(0, 0, 256, 360);
  f.strokeStyle = '#d97706';
  f.lineWidth = 10;
  f.strokeRect(12, 12, 232, 336);
  f.fillStyle = '#dc2626';
  f.font = 'bold 48px Georgia, serif';
  f.fillText('A', 28, 66);
  f.font = '42px Georgia, serif';
  f.fillText('♥', 28, 108);
  f.font = '128px Georgia, serif';
  f.textAlign = 'center';
  f.fillText('♥', 128, 224);
  // Subtle meadow hill silhouette
  f.fillStyle = '#15803d';
  f.beginPath();
  f.arc(128, 360, 120, Math.PI, 0);
  f.fill();

  // Back canvas texture (cozy blossom/starry card back)
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 256;
  backCanvas.height = 360;
  const b = backCanvas.getContext('2d');
  b.fillStyle = '#14532d';
  b.fillRect(0, 0, 256, 360);
  b.strokeStyle = '#fbbf24';
  b.lineWidth = 10;
  b.strokeRect(14, 14, 228, 332);
  b.fillStyle = '#fde68a';
  b.font = '64px Georgia, serif';
  b.textAlign = 'center';
  b.fillText('✦', 128, 200);

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  const backTex = new THREE.CanvasTexture(backCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  backTex.colorSpace = THREE.SRGBColorSpace;

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
  const materials = [
    edgeMat,
    edgeMat,
    edgeMat,
    edgeMat,
    new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.4 }),
  ];

  const card = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.72, 0.05), materials);
  return card;
}

function buildWin95Bubble() {
  const group = new THREE.Group();

  // Front texture with classic Win95 titlebar + beveled chat text
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 220;
  const ctx = c.getContext('2d');

  // Classic Win95 grey face
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(0, 0, 320, 220);

  // White top/left bevel, dark bottom/right bevel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 320, 6);
  ctx.fillRect(0, 0, 6, 220);
  ctx.fillStyle = '#404040';
  ctx.fillRect(0, 214, 320, 6);
  ctx.fillRect(314, 0, 6, 220);

  // Navy Win95 titlebar
  ctx.fillStyle = '#000080';
  ctx.fillRect(10, 10, 300, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Tahoma, sans-serif';
  ctx.fillText('Chatakadabra.exe', 18, 33);

  // Window X button
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(280, 15, 24, 24);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px Tahoma, sans-serif';
  ctx.fillText('X', 287, 33);

  // Inset white message area
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(16, 56, 288, 142);
  ctx.strokeStyle = '#808080';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 56, 288, 142);

  // Chat lines
  ctx.fillStyle = '#000080';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('Matej:', 28, 92);
  ctx.fillStyle = '#111111';
  ctx.font = '18px monospace';
  ctx.fillText('POST /messages', 28, 124);
  ctx.fillStyle = '#047857';
  ctx.fillText('200 OK · Synced!', 28, 160);

  const frontTex = new THREE.CanvasTexture(c);
  frontTex.colorSpace = THREE.SRGBColorSpace;

  const greyMat = new THREE.MeshStandardMaterial({ color: 0xc0c0c0, roughness: 0.65 });
  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.45 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.24, 0.24), [
    greyMat,
    greyMat,
    greyMat,
    greyMat,
    frontMat,
    greyMat,
  ]);
  box.position.y = 0.14;
  group.add(box);

  // Pixelated Win95 speech bubble tail
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.22), greyMat);
  tail1.position.set(-0.52, -0.58, 0);
  group.add(tail1);

  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.2), greyMat);
  tail2.position.set(-0.66, -0.76, 0);
  group.add(tail2);

  return group;
}

export default function MiniObjectCanvas({ type }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      50
    );
    camera.position.set(0, 0.45, 3.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.3));
    const dir = new THREE.DirectionalLight(0xffffff, 1.8);
    dir.position.set(3, 5, 4);
    scene.add(dir);

    let obj;
    if (type === 'car') obj = buildToyCar();
    else if (type === 'bottle') obj = buildBottle();
    else if (type === 'card') obj = buildSolitaireCard();
    else obj = buildWin95Bubble();
    scene.add(obj);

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
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const t = clock.getElapsedTime();

      obj.rotation.y = t * 0.85;
      obj.position.y = (type === 'car' ? -0.35 : 0) + Math.sin(t * 2.1) * 0.08;

      if (type === 'car' && obj.userData.wheels) {
        obj.userData.wheels.forEach((w) => {
          w.rotation.z = -t * 4.5;
        });
      }
      if (type === 'bottle' && obj.userData.scanRing) {
        obj.userData.scanRing.position.y = 0.08 + Math.sin(t * 2.8) * 0.05;
      }

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [type]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
}
