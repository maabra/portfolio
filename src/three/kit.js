import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { asset } from '../lib.jsx';

export const loadModel = (name) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset(`models/${name}.glb`)).then((g) => g.scene);

// A dark room with a few warm lamps. Brass needs something to reflect.
export function warmRoom(renderer, sky = 0x120a06) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(sky);
  const lamp = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  lamp(0xffe2ad, 9, 3, 7, 6, 3, 3);
  lamp(0xffb765, 5, 1, 8, -7, 1, 1);
  lamp(0xfff1d6, 7, 6, 1.2, 0, 7, 1);
  lamp(0xff9a3c, 2.5, 9, 1, 0, -4, -6);
  lamp(0xffd9a0, 4, 0.6, 7, -3, 2, 7);
  const g = new THREE.PMREMGenerator(renderer);
  const rt = g.fromScene(s, 0.03);
  g.dispose();
  return rt.texture;
}

export function wood(file, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(asset(`wood/${file}.webp`));
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

export function disposeAll(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) {
      if (!m) continue;
      m.map?.dispose();
      m.dispose();
    }
  });
}
