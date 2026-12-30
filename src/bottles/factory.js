import { asset, clamp, clink, damp, fitCanvas, smooth, tone } from '../lib.jsx';
import errors from '../data/errors.json';

// errors.json: one row per hand-marked bottle of the thesis:
// [light 0 dim 1 medium 2 bright, background 0 plain 1 cluttered, 0 clear 1 coloured, true level, error of CIELAB, RGB, K-means, Chan-Vese]
// null = the method did not find that bottle at all.
export const METHODS = [
  { id: 0, name: 'CIELAB', found: 32, mae: 16.7, time: 0.26 },
  { id: 1, name: 'RGB', found: 29, mae: 17.0, time: 0.25 },
  { id: 2, name: 'K-means', found: 39, mae: 15.8, time: 2.2 },
  { id: 3, name: 'Chan-Vese', found: 26, mae: 14.5, time: 1.04 },
];

export const SHIFTS = [
  { id: 'bright', light: 2, bg: 0, speed: 1, labels: 0.15, gap: 13, dark: 0 },
  { id: 'kitchen', light: 1, bg: 1, speed: 1.12, labels: 0.5, gap: 9, dark: 0.22 },
  { id: 'night', light: 0, bg: 1, speed: 1.05, labels: 0.4, gap: 9, dark: 0.62 },
  { id: 'rush', light: 2, bg: 0, speed: 2.05, labels: 0.3, gap: 10, dark: 0 },
];

export const TARGET = 60;
export const ROUND = 15;
const LIQUIDS = [['#f6b13c', '#a4560f'], ['#e2542f', '#7e1a0d'], ['#7fae4a', '#33561a'], ['#d9e6e2', '#8fa8a2'], ['#7a3b1c', '#2a0f06'], ['#f3d56a', '#b98d1f']];
const GOLD = '#d9a954';
const PALE = '#f6e3b4';

const img = (f) => Object.assign(new Image(), { src: asset(f) });
let woodImg;
let burlImg;

// Half outlines (x as part of the height, y from 0 foot to 1 mouth)
const SHAPES = [
  [[0.0, 0], [0.155, 0], [0.17, 0.02], [0.17, 0.56], [0.15, 0.66], [0.07, 0.76], [0.055, 0.82], [0.052, 0.95], [0.064, 0.955], [0.064, 1]],
  [[0.0, 0], [0.19, 0], [0.205, 0.03], [0.205, 0.5], [0.2, 0.6], [0.12, 0.72], [0.062, 0.76], [0.06, 0.94], [0.074, 0.945], [0.074, 1]],
  [[0.0, 0], [0.13, 0], [0.145, 0.02], [0.15, 0.3], [0.138, 0.52], [0.085, 0.72], [0.055, 0.84], [0.05, 0.95], [0.062, 0.955], [0.062, 1]],
];
const widthAt = (s, y) => {
  for (let i = 1; i < s.length; i++) if (s[i][1] >= y) {
    const [a, b] = [s[i - 1], s[i]];
    return b[1] === a[1] ? b[0] : a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
  }
  return 0.06;
};
function outline(s, h, inset = 0) {
  const p = new Path2D();
  const f = ([x, y], m) => [m * Math.max(0, x * h - inset), -y * h - (y === 0 ? inset : 0)];
  const pts = [...s.map((q) => f(q, 1)), ...[...s].reverse().map((q) => f(q, -1))];
  p.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    p.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
  }
  p.closePath();
  return p;
}

export class Factory {
  constructor(canvas, { onState, demo = false } = {}) {
    woodImg ??= img('wood/walnut_dark.webp');
    burlImg ??= img('wood/burl.webp');
    this.canvas = canvas;
    this.onState = onState || (() => {});
    this.shift = SHIFTS[0];
    this.method = 2;
    this.sound = false;
    this.playing = false;
    this.demo = demo;
    this.reset();
    this.down = (e) => {
      const b = canvas.getBoundingClientRect();
      this.hit(((e.clientX - b.left) / b.width) * this.w, ((e.clientY - b.top) / b.height) * this.h);
    };
    canvas.addEventListener('pointerdown', this.down);
  }

  dispose() {
    this.canvas.removeEventListener('pointerdown', this.down);
  }

  reset() {
    this.items = [];
    this.bits = [];
    this.next = 0;
    this.travel = 0;
    this.sent = 0;
    this.done = 0;
    this.you = 0;
    this.program = 0;
    this.log = [];
    this.press = 0;
    this.reading = null;
    this.shake = 0;
  }

  set(shift, method) {
    const same = shift === this.shift.id;
    this.shift = SHIFTS.find((s) => s.id === shift);
    this.method = method;
    if (!same) this.bgKey = '';
    if (!this.playing) this.reset();
  }

  start() {
    this.reset();
    this.playing = true;
    this.sound = true;
    this.emit();
  }

  emit(extra) {
    this.onState({ playing: this.playing, done: this.done, you: this.you, program: this.program, log: this.log, ...extra });
  }

  spawn() {
    const { light, bg, labels, gap } = this.shift;
    const low = Math.random() < 0.46;
    const fill = low ? TARGET - gap - Math.random() * (light === 2 ? 26 : 16) : TARGET + gap * 0.7 + Math.random() * (light === 2 ? 22 : 13);
    const rows = errors.filter((r) => r[0] === light && r[1] === bg);
    const err = rows[Math.floor(Math.random() * rows.length)][4 + this.method];
    const clear = Math.random() < (light === 2 ? 0.12 : 0.3);
    this.items.push({
      n: this.sent++, x: -this.bh * 0.3, y: 0, fill, est: err === null ? null : clamp(fill + err, 2, 98),
      shape: Math.floor(Math.random() * SHAPES.length), liquid: clear ? 3 : [0, 1, 2, 4, 5][Math.floor(Math.random() * 5)],
      label: Math.random() < labels, tilt: 0, tv: 0, spin: 0, a: 0, state: 'belt', seen: false, cap: 0, mark: 0,
    });
  }

  // Knock out the bottle nearest to the finger
  hit(x, y) {
    if (!this.playing) return;
    let best = null;
    let d = this.bh * 0.42;
    for (const b of this.items) if (b.state === 'belt' && b.x < this.gate) {
      const q = Math.hypot(b.x - x, (this.belt - this.bh * 0.45 - y) * 0.5);
      if (q < d) [best, d] = [b, q];
    }
    if (best) this.kick(best);
  }

  // Keyboard: knocks out the bottle closest to the capping press
  kickFirst() {
    const b = this.items.filter((i) => i.state === 'belt' && i.x < this.gate && i.x > this.scan - this.bh * 0.2).sort((p, q) => q.x - p.x)[0];
    if (this.playing && b) this.kick(b);
  }

  kick(b) {
    b.state = 'kicked';
    b.vx = (Math.random() - 0.3) * 90;
    b.vy = -this.bh * 1.5;
    b.spin = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 3);
    this.shake = 5;
    if (this.sound) {
      tone(150, 0.12, { type: 'triangle', vol: 0.25, slide: -80 });
      clink(0.8);
    }
    this.judge(b, true);
  }

  judge(b, out) {
    const bad = b.fill < TARGET;
    const right = bad === out;
    const programOut = b.est !== null && b.est < TARGET;
    const programRight = programOut === bad;
    b.right = right;
    b.mark = 1;
    b.markX = b.x;
    if (!this.playing) return;
    this.done++;
    if (right) this.you++;
    if (programRight) this.program++;
    this.log = [...this.log, { fill: Math.round(b.fill), est: b.est === null ? null : Math.round(b.est), right, programRight }];
    if (this.sound) right ? tone(660, 0.14, { vol: 0.08, slide: 220 }) : tone(180, 0.28, { type: 'sawtooth', vol: 0.05, slide: -70 });
    if (this.done >= ROUND) {
      this.playing = false;
      setTimeout(() => this.emit({ over: true }), 900);
    } else this.emit();
  }

  layout(w, h) {
    this.w = w;
    this.h = h;
    this.bh = Math.min(h * (this.demo ? 0.34 : 0.38), w * (this.demo ? 0.5 : 0.56), 330);
    this.belt = h * (this.demo ? 0.66 : 0.76);
    this.scan = w * (w < 700 ? 0.33 : 0.3);
    this.gate = w * (w < 700 ? 0.84 : 0.8);
  }

  update(dt) {
    const v = this.bh * 0.52 * this.shift.speed * (this.demo ? 0.8 : 1);
    this.travel += v * dt;
    this.next -= v * dt;
    const more = !this.playing || this.sent < ROUND;
    if (this.next <= 0 && more) {
      this.spawn();
      this.next = this.bh * (0.86 + Math.random() * 0.25);
    }
    let capping = 0;
    for (const b of this.items) {
      const px = b.x;
      if (b.state === 'belt' || b.state === 'passed') b.x += v * dt;
      if (b.state === 'belt' && !b.seen && b.x > this.scan) {
        b.seen = true;
        this.reading = { b, t: 0 };
        if (this.sound && this.playing) tone(980, 0.06, { vol: 0.03, type: 'square' });
      }
      if (b.state === 'belt' && b.x > this.gate) {
        b.state = 'passed';
        b.cap = 1;
        this.press = 1;
        if (this.sound && this.playing) tone(320, 0.08, { type: 'square', vol: 0.04, slide: -160 });
        if (this.playing) this.judge(b, false);
      }
      if (b.state === 'belt') capping = Math.max(capping, smooth(this.gate - this.bh * 0.3, this.gate, b.x));
      if (b.state === 'kicked') {
        b.vy += this.bh * 5.5 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.spin * dt;
        if (this.belt + b.y > this.h + this.bh * 0.2) {
          b.state = 'gone';
          for (let i = 0; i < 16; i++) this.bits.push({ x: b.x, y: this.h - 4, vx: (Math.random() - 0.5) * 420, vy: -160 - Math.random() * 360, s: 2 + Math.random() * 6, a: Math.random() * 6, l: 1, c: Math.random() < 0.5 ? LIQUIDS[b.liquid][0] : '#dbe8dd' });
          if (this.sound) clink(1.4);
        }
      }
      // liquid keeps moving after every push
      const acc = (b.x - px) / dt - (b.lastV ?? 0);
      b.lastV = (b.x - px) / dt;
      b.tv += (-b.tilt * 60 - b.tv * 2.2 - clamp(acc, -40, 40) * 0.25 + Math.sin(this.travel * 0.06 + b.n) * 0.5) * dt;
      b.tilt = clamp(b.tilt + b.tv * dt, -0.3, 0.3);
      b.mark = Math.max(0, b.mark - dt * 0.75);
    }
    this.press = this.press > 0.5 ? this.press - dt * 3 : damp(this.press, capping * 0.45, 10, dt);
    if (this.reading) this.reading.t += dt;
    this.items = this.items.filter((b) => b.state !== 'gone' && b.x < this.w + this.bh * 0.4);
    for (const p of this.bits) {
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += dt * 7;
      p.l -= dt * 0.9;
    }
    this.bits = this.bits.filter((p) => p.l > 0);
    this.shake = Math.max(0, this.shake - dt * 22);
  }

  backdrop() {
    const { w, h } = this;
    const key = [w, h, this.shift.id, woodImg.complete, burlImg.complete].join();
    if (key === this.bgKey) return this.bg;
    this.bgKey = key;
    const c = (this.bg ??= document.createElement('canvas'));
    const r = Math.min(2, devicePixelRatio || 1);
    c.width = w * r;
    c.height = h * r;
    const x = c.getContext('2d');
    x.scale(r, r);
    x.fillStyle = '#1c0f08';
    x.fillRect(0, 0, w, h);
    const pw = Math.max(170, w / Math.max(2, Math.round(w / 300)));
    if (woodImg.complete && woodImg.width) for (let i = 0; i * pw < w; i++) x.drawImage(woodImg, i * pw, 0, pw, h);
    // brass strips between the veneer panels
    for (let i = 0; i * pw <= w; i++) for (const [o, t] of [[-7, 1.5], [0, 3], [7, 1.5]]) {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#6e4a1d'); g.addColorStop(0.35, '#e9c680'); g.addColorStop(1, '#4b2f12');
      x.fillStyle = g;
      x.fillRect(i * pw + o - t / 2, 0, t, h);
    }
    if (this.shift.id === 'kitchen') this.clutter(x);
    const top = x.createLinearGradient(0, 0, 0, h);
    top.addColorStop(0, 'rgba(8,4,2,.82)'); top.addColorStop(0.4, 'rgba(8,4,2,.25)'); top.addColorStop(1, 'rgba(8,4,2,.75)');
    x.fillStyle = top;
    x.fillRect(0, 0, w, h);
    const lamp = x.createRadialGradient(this.scan, this.belt - this.bh * 0.5, 0, this.scan, this.belt - this.bh * 0.5, this.bh * 1.9);
    lamp.addColorStop(0, `rgba(255,205,125,${this.shift.dark > 0.5 ? 0.22 : 0.5})`); lamp.addColorStop(1, 'rgba(255,170,80,0)');
    x.fillStyle = lamp;
    x.fillRect(0, 0, w, h);
    return c;
  }

  // "Kitchen" shift: jars and boxes behind the belt, like in the real photos
  clutter(x) {
    const { w, belt, bh } = this;
    let px = 10;
    let i = 0;
    while (px < w) {
      const cw = bh * (0.2 + ((i * 7) % 5) * 0.05);
      const ch = bh * (0.35 + ((i * 11) % 7) * 0.08);
      x.fillStyle = ['#8c3b24', '#c9a25a', '#55704a', '#cdbf9f', '#5b3a5a', '#3f5d66'][i % 6];
      x.globalAlpha = 0.75;
      x.beginPath();
      x.roundRect(px, belt - bh * 0.12 - ch, cw, ch, i % 2 ? 8 : 2);
      x.fill();
      x.fillStyle = 'rgba(255,240,210,.35)';
      x.fillRect(px + cw * 0.15, belt - bh * 0.12 - ch * 0.65, cw * 0.7, ch * 0.3);
      px += cw + 5;
      i++;
    }
    x.globalAlpha = 1;
    x.fillStyle = '#6b431f';
    x.fillRect(0, belt - bh * 0.12, w, 6);
  }

  bottle(x, b) {
    const { bh } = this;
    const s = SHAPES[b.shape];
    const key = b.shape + '|' + Math.round(bh);
    this.paths ??= {};
    const [outer, inner] = (this.paths[key] ??= [outline(s, bh), outline(s, bh, bh * 0.014)]);
    const max = s[3][0] * bh;
    x.save();
    x.translate(b.x, this.belt + b.y - (b.a ? bh * 0.4 : 0));
    if (b.a) {
      x.rotate(b.a);
      x.translate(0, bh * 0.4);
    }
    const [c1, c2] = LIQUIDS[b.liquid];
    x.save();
    x.clip(inner);
    x.fillStyle = 'rgba(214,232,220,.13)';
    x.fillRect(-max, -bh, max * 2, bh);
    const ly = -(b.fill / 100) * bh;
    const half = widthAt(s, b.fill / 100) * bh;
    const g = x.createLinearGradient(-max, 0, max, 0);
    g.addColorStop(0, c2); g.addColorStop(0.35, c1); g.addColorStop(0.7, c1); g.addColorStop(1, c2);
    x.fillStyle = g;
    x.globalAlpha = b.liquid === 3 ? 0.42 : 0.93;
    x.beginPath();
    x.moveTo(-max, 4);
    x.lineTo(-max, ly - b.tilt * max);
    x.quadraticCurveTo(0, ly + Math.sin(this.travel * 0.08 + b.n) * 1.2, max, ly + b.tilt * max);
    x.lineTo(max, 4);
    x.fill();
    x.globalAlpha = 0.8;
    x.fillStyle = b.liquid === 3 ? 'rgba(255,255,255,.75)' : 'rgba(255,240,205,.7)';
    x.beginPath();
    x.ellipse(0, ly, half, Math.max(1.6, bh * 0.011), b.tilt * 0.7, 0, 7);
    x.fill();
    x.globalAlpha = 1;
    if (b.label) {
      const ty = -bh * 0.5;
      x.fillStyle = '#efe2c0';
      x.fillRect(-max, ty, max * 2, bh * 0.24);
      x.fillStyle = '#5b2414';
      x.fillRect(-max, ty + bh * 0.02, max * 2, 2);
      x.fillRect(-max, ty + bh * 0.21, max * 2, 2);
      x.font = `${bh * 0.075}px Limelight`;
      x.textAlign = 'center';
      x.fillText('Istra', 0, ty + bh * 0.145);
    }
    x.restore();
    const e = x.createLinearGradient(-max, 0, max, 0);
    e.addColorStop(0, 'rgba(240,250,240,.75)'); e.addColorStop(0.12, 'rgba(240,250,240,.05)'); e.addColorStop(0.86, 'rgba(240,250,240,.04)'); e.addColorStop(1, 'rgba(255,240,210,.6)');
    x.fillStyle = e;
    x.fill(outer);
    x.strokeStyle = 'rgba(244,250,240,.72)';
    x.lineWidth = 1.5;
    x.stroke(outer);
    x.fillStyle = 'rgba(255,255,255,.55)';
    x.beginPath();
    x.roundRect(-max * 0.72, -bh * 0.52, max * 0.13, bh * 0.44, 4);
    x.fill();
    if (b.cap) {
      const cw = s[9][0] * bh * 1.25;
      x.fillStyle = GOLD;
      x.beginPath();
      x.roundRect(-cw, -bh * 1.03, cw * 2, bh * 0.05, 2);
      x.fill();
    }
    x.restore();
  }

  draw(x) {
    const { w, h, bh, belt, scan, gate } = this;
    x.drawImage(this.backdrop(), 0, 0, w, h);
    x.save();
    if (this.shake) x.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    const brass = x.createLinearGradient(0, belt - bh * 1.3, 0, belt);
    brass.addColorStop(0, '#f7e2ad'); brass.addColorStop(0.4, '#c08e40'); brass.addColorStop(0.75, '#e6bf73'); brass.addColorStop(1, '#6f4818');

    // line of the wanted level, on a ruler behind the bottles
    const ty = belt - (TARGET / 100) * bh;
    x.strokeStyle = 'rgba(255,217,140,.9)';
    x.setLineDash([10, 7]);
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(0, ty);
    x.lineTo(w, ty);
    x.stroke();
    x.setLineDash([]);

    // back half of the scanner
    const sw = bh * 0.42;
    const sh = bh * 1.2;
    x.fillStyle = 'rgba(255,214,140,.10)';
    x.fillRect(scan - sw, belt - sh, sw * 2, sh);

    for (const b of this.items) if (b.state !== 'kicked') this.bottle(x, b);

    // scan light
    const r = this.reading;
    const near = this.items.find((b) => Math.abs(b.x - scan) < sw * 0.9 && b.state === 'belt');
    if (near) {
      const p = clamp((near.x - scan + sw * 0.9) / (sw * 1.8));
      const y = belt - Math.abs(Math.sin(p * Math.PI * 2)) * bh;
      const g = x.createLinearGradient(0, y - 16, 0, y + 16);
      g.addColorStop(0, 'rgba(255,170,60,0)'); g.addColorStop(0.5, 'rgba(255,214,130,.95)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      x.fillStyle = g;
      x.fillRect(scan - sw, y - 16, sw * 2, 32);
    }
    // what the program thinks, drawn on the glass
    for (const b of this.items) if (b.seen && b.state === 'belt') {
      const hw = widthAt(SHAPES[b.shape], 0.3) * bh + 7;
      if (b.est === null) continue;
      const y = belt - (b.est / 100) * bh;
      x.strokeStyle = b.est < TARGET ? '#ff6a45' : '#a9e08a';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(b.x - hw, y);
      x.lineTo(b.x + hw, y);
      x.stroke();
    }

    // night shift: only the lamps give light
    if (this.shift.dark) {
      x.fillStyle = `rgba(6,3,2,${this.shift.dark})`;
      x.beginPath();
      x.rect(0, 0, w, belt);
      x.moveTo(scan - sw * 0.7, belt - sh * 1.1);
      x.lineTo(scan - sw * 1.2, belt);
      x.lineTo(scan + sw * 1.2, belt);
      x.lineTo(scan + sw * 0.7, belt - sh * 1.1);
      x.closePath();
      x.fill('evenodd');
    }

    // scanner arch
    x.fillStyle = brass;
    const col = bh * 0.055;
    for (const m of [-1, 1]) {
      x.fillRect(scan + m * sw - col / 2, belt - sh, col, sh + 6);
      x.fillRect(scan + m * (sw + col) - col * 0.2, belt - sh * 0.9, col * 0.4, sh * 0.9 + 6);
    }
    for (let i = 0; i < 3; i++) {
      const o = i * bh * 0.05;
      x.fillRect(scan - sw - col * 1.6 + o * 1.6, belt - sh - bh * 0.05 - o, sw * 2 + col * 3.2 - o * 3.2, bh * 0.045);
    }
    // display on top of the scanner
    const dw = Math.min(sw * 2.1, 190);
    const dh = bh * 0.27;
    const dy = belt - sh - bh * 0.16 - dh;
    x.fillStyle = '#0d0704';
    x.strokeStyle = GOLD;
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(scan - dw / 2, dy, dw, dh, [dh * 0.45, dh * 0.45, 3, 3]);
    x.fill();
    x.stroke();
    x.textAlign = 'center';
    const live = r && r.t < 2.6 / this.shift.speed + 0.5;
    const val = live ? (r.b.est === null ? '?' : `${Math.round(r.t < 0.35 ? Math.random() * 99 : r.b.est)}%`) : '··';
    x.fillStyle = !live ? '#6d4a20' : r.b.est === null ? '#ffcf72' : r.b.est < TARGET ? '#ff7a52' : '#b6e797';
    x.font = `${dh * 0.52}px Limelight`;
    x.fillText(val, scan, dy + dh * 0.6);
    x.font = `500 ${Math.max(10, dh * 0.19)}px Jost`;
    x.fillStyle = '#d9b777';
    x.fillText(METHODS[this.method].name, scan, dy + dh * 0.87);

    // capping press
    const drop = (this.press > 0.5 ? 1 - (this.press - 0.5) * 0.4 : this.press * 1.6) * bh * 0.16;
    const pw = bh * 0.15;
    const py = belt - bh * 1.27 + drop;
    x.fillStyle = brass;
    x.fillRect(gate - pw * 0.22, 0, pw * 0.44, py);
    for (let i = 0; i < 3; i++) x.fillRect(gate - pw * (1 - i * 0.24), py + i * bh * 0.035, pw * 2 * (1 - i * 0.24), bh * 0.036);
    x.fillStyle = '#8f2c1a';
    x.fillRect(gate - pw * 0.45, py + bh * 0.105, pw * 0.9, bh * 0.03);

    // belt
    x.fillStyle = '#120a06';
    x.fillRect(-10, belt, w + 20, bh * 0.12);
    x.fillStyle = GOLD;
    x.fillRect(-10, belt, w + 20, 3);
    x.fillRect(-10, belt + bh * 0.12 - 2, w + 20, 2);
    x.strokeStyle = 'rgba(217,169,84,.4)';
    x.lineWidth = 2;
    for (let q = (this.travel % 26) - 26; q < w + 26; q += 26) {
      x.beginPath();
      x.moveTo(q, belt + 5);
      x.lineTo(q - 8, belt + bh * 0.12 - 4);
      x.stroke();
    }
    const rr = bh * 0.085;
    for (let q = rr * 2; q < w + rr; q += rr * 4.6) {
      const cy = belt + bh * 0.12 + rr + 3;
      x.fillStyle = '#2a170b';
      x.strokeStyle = '#b5843c';
      x.lineWidth = 3;
      x.beginPath();
      x.arc(q, cy, rr, 0, 7);
      x.fill();
      x.stroke();
      const a = this.travel / rr;
      x.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const an = a + (k * Math.PI) / 3;
        x.beginPath();
        x.moveTo(q - Math.cos(an) * rr, cy - Math.sin(an) * rr);
        x.lineTo(q + Math.cos(an) * rr, cy + Math.sin(an) * rr);
        x.stroke();
      }
    }
    for (const b of this.items) if (b.state === 'kicked') this.bottle(x, b);

    // right or wrong
    for (const b of this.items) if (b.mark > 0 && this.demo === false) {
      const t = 1 - b.mark;
      const y = belt - bh * 1.12 - t * 34;
      x.globalAlpha = Math.min(1, b.mark * 2.5);
      const s = 13 * Math.min(1, t * 9 + 0.3);
      const mx = b.state === 'kicked' ? b.markX : b.x;
      x.fillStyle = b.right ? '#9fd381' : '#d8492b';
      x.beginPath();
      x.arc(mx, y, s * 1.45, 0, 7);
      x.fill();
      x.strokeStyle = '#140a05';
      x.lineWidth = 3.4;
      x.lineCap = 'round';
      x.beginPath();
      if (b.right) {
        x.moveTo(mx - s * 0.6, y); x.lineTo(mx - s * 0.1, y + s * 0.5); x.lineTo(mx + s * 0.65, y - s * 0.5);
      } else {
        x.moveTo(mx - s * 0.5, y - s * 0.5); x.lineTo(mx + s * 0.5, y + s * 0.5);
        x.moveTo(mx + s * 0.5, y - s * 0.5); x.lineTo(mx - s * 0.5, y + s * 0.5);
      }
      x.stroke();
      x.globalAlpha = 1;
    }
    for (const p of this.bits) {
      x.save();
      x.globalAlpha = p.l;
      x.translate(p.x, p.y);
      x.rotate(p.a);
      x.fillStyle = p.c;
      x.beginPath();
      x.moveTo(-p.s, p.s * 0.6); x.lineTo(p.s, 0); x.lineTo(-p.s * 0.2, -p.s);
      x.fill();
      x.restore();
    }
    // plate with the wanted level
    x.font = '600 13px Jost';
    const tag = `${TARGET}%`;
    x.fillStyle = '#120a06';
    x.fillRect(w - 50, ty - 12, 50, 24);
    x.fillStyle = PALE;
    x.textAlign = 'right';
    x.fillText(tag, w - 10, ty + 5);
    x.restore();
  }

  frame(dt) {
    const [x, w, h] = fitCanvas(this.canvas);
    if (!w) return;
    if (w !== this.w || h !== this.h) {
      const first = !this.w;
      this.layout(w, h);
      if (first && !this.playing) for (let i = 0; i < 260; i++) this.update(0.033);
    }
    this.update(dt);
    this.draw(x);
  }
}
