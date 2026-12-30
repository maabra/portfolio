import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Small construction kit: many coloured shapes become one mesh.
const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const K = new THREE.Vector3();
export class Build {
  parts = [];
  add(g, color, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1 } = {}) {
    const n = g.index ? g.toNonIndexed() : g;
    if (n !== g) g.dispose();
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k);
    n.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), K.set(s * sx, s * sy, s * sz)));
    const c = new THREE.Color(color);
    const a = new Float32Array(n.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
    n.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts.push(n);
    return this;
  }
  // y is always the bottom of the shape
  box(w, h, d, color, x, y, z, o) { return this.add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, x, y, z, o); }
  cyl(r, h, color, x, y, z, { r2 = r, seg = 20, ...o } = {}) { return this.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(0, h / 2, 0), color, x, y, z, o); }
  ball(r, color, x, y, z, { seg = 18, ...o } = {}) { return this.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), color, x, y, z, o); }
  soft(w, h, d, r, color, x, y, z, o) { return this.add(rounded(w, h, d, r).translate(0, h / 2, 0), color, x, y, z, o); }
  ring(r, t, color, x, y, z, { seg = 40, arc = 6.2832, ...o } = {}) { return this.add(new THREE.TorusGeometry(r, t, 8, seg, arc), color, x, y, z, o); }
  lathe(pts, color, x, y, z, { seg = 28, ...o } = {}) { return this.add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), color, x, y, z, o); }
  tube(pts, r, color, { seg = 40, closed = false } = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, 7, closed), color); }
  geo() {
    const g = mergeGeometries(this.parts);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return g;
  }
  mesh(mat, shadow = true) {
    const m = new THREE.Mesh(this.geo(), mat);
    m.castShadow = m.receiveShadow = shadow;
    return m;
  }
}

export function rounded(w, h, d, r) {
  const x = w / 2 - r;
  const y = h / 2 - r;
  const s = new THREE.Shape();
  s.absarc(x, y, r, 0, Math.PI / 2).absarc(-x, y, r, Math.PI / 2, Math.PI).absarc(-x, -y, r, Math.PI, Math.PI * 1.5).absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(r * 0.45, d * 0.24);
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, b - d / 2);
}

// Everything inside the head is printed from the floor up: nothing above uTop exists yet,
// and the freshest layer still glows.
export function printable(m, u) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTop = u.uTop;
    s.uniforms.uHot = u.uHot;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPy;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 pw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        pw = instanceMatrix * pw;
      #endif
      vPy = (modelMatrix * pw).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPy; uniform float uTop, uHot;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vPy > uTop) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .55, .16) * smoothstep(.3, 0., uTop - vPy) * uHot;');
  };
  m.customProgramCacheKey = () => 'print';
  return m;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.redraw = (f = draw) => {
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    f(x, w, h);
    t.needsUpdate = true;
  };
  t.redraw();
  return t;
}
