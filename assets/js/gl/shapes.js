/* shapes.js — 粒子形状库
   每个形状 = { name, build(n, view) → Float32Array(n*4), spin, rot, offset, wave }
   · 主站 Hero 使用 'name' ('Tzi')，正文段使用静谧景深微尘 'ambient'
   · 其余几何形状（sphere / galaxy / wave / nebula / planet / helix / tunnel / hello）
     保留供控制台 `shape <name>` 调试与探索使用。 */

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r) => {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
};
const TAU = Math.PI * 2;

export const DISPLAY = '"Space Grotesk","Plus Jakarta Sans","Inter","PingFang SC","Microsoft YaHei",sans-serif';

/* —— 文字取样：离屏 canvas 绘字 → 读取像素 → 得到干净锐利的几何字形点集 —— */
function sampleText(text, vertical, weight, fontFamily = DISPLAY, tracking = 0.04) {
  const fs = 220, pad = 36;
  const lines = Array.isArray(text) ? text : String(text).split('\n');
  const chars = [...lines.join('')];
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const font = `${weight} ${fs}px ${fontFamily}`;
  ctx.font = font;
  if ('letterSpacing' in ctx && !vertical) ctx.letterSpacing = `${Math.round(fs * tracking)}px`;
  const maxLineW = Math.max(...lines.map((ln) => ctx.measureText(ln).width));
  const lineH = fs * 1.12;
  const w = vertical ? Math.ceil(fs * 1.25 + pad * 2) : Math.ceil(maxLineW + pad * 2);
  const h = vertical ? Math.ceil(fs * 1.1 * chars.length + pad * 2) : Math.ceil(lineH * lines.length + pad * 2);
  c.width = w; c.height = h;
  ctx.font = font;
  if ('letterSpacing' in ctx && !vertical) ctx.letterSpacing = `${Math.round(fs * tracking)}px`;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (vertical) chars.forEach((ch, i) => ctx.fillText(ch, w / 2, pad + fs * 1.1 * (i + 0.5)));
  else lines.forEach((ln, i) => ctx.fillText(ln, w / 2, pad + lineH * (i + 0.5)));
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        pts.push(x, y);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  return { pts, count: pts.length / 2, minX, minY, maxX, maxY };
}

export function textShape(name, text, o) {
  return {
    name,
    spin: 0,
    rot: [0, 0, 0],
    offset: o.offset,
    build(n, v) {
      const vertical = !!(o.vertical && o.vertical(v));
      const val = typeof text === 'function' ? text(v) : text;
      const s = sampleText(val, vertical, o.weight || 700, o.font || DISPLAY, o.tracking ?? 0.04);
      const out = new Float32Array(n * 4);
      const r = rng(o.seed || 7);
      if (s.count < 50) return scatter(out, n, r, v);
      const bw = s.maxX - s.minX + 1, bh = s.maxY - s.minY + 1;
      const sc = Math.min(o.maxW(v, vertical) / bw, o.maxH(v, vertical) / bh);
      const cx = (s.minX + s.maxX) / 2, cy = (s.minY + s.maxY) / 2;
      const dust = Math.floor(n * 0.03);
      for (let i = 0; i < n; i++) {
        let x, y, z;
        if (i < n - dust) {
          const j = Math.floor(r() * s.count);
          x = (s.pts[j * 2] + r() - 0.5 - cx) * sc;
          y = -(s.pts[j * 2 + 1] + r() - 0.5 - cy) * sc;
          z = gauss(r) * 0.045;
        } else {
          x = (r() - 0.5) * v.visW * 1.15;
          y = (r() - 0.5) * v.visH * 1.15;
          z = gauss(r) * 1.4 - 0.6;
        }
        out[i * 4] = x; out[i * 4 + 1] = y; out[i * 4 + 2] = z;
      }
      return out;
    },
  };
}

function scatter(out, n, r, v) {
  for (let i = 0; i < n; i++) {
    out[i * 4] = (r() - 0.5) * v.visW;
    out[i * 4 + 1] = (r() - 0.5) * v.visH;
    out[i * 4 + 2] = (r() - 0.5) * 6;
  }
  return out;
}

function put(out, i, x, y, z) { out[i * 4] = x; out[i * 4 + 1] = y; out[i * 4 + 2] = z; }

/* —— 静谧景深微尘：正文阅读阶段使用，稀疏、沉稳、不抢主体内容 —— */
const ambient = {
  name: 'ambient',
  spin: 0.014,
  rot: [0, 0, 0],
  offset: [0, 0, -2.5],
  build(n, v) {
    const out = new Float32Array(n * 4), r = rng(101);
    for (let i = 0; i < n; i++) {
      put(
        out,
        i,
        (r() - 0.5) * v.visW * 1.75,
        (r() - 0.5) * v.visH * 1.65,
        (r() - 0.5) * 10 - 1.5
      );
    }
    return out;
  },
};

/* —— 球体：斐波那契球面 + 三道倾斜轨道环 + 内核 —— */
const sphere = {
  name: 'sphere',
  spin: 0.14,
  rot: [0.35, 0, -0.2],
  offset: (v) => (v.portrait ? [0, v.visH * 0.1, -1] : [v.visW * 0.24, 0, -0.5]),
  build(n, v) {
    const R = v.portrait ? v.visW * 0.34 : Math.min(v.visH * 0.3, v.visW * 0.19);
    const out = new Float32Array(n * 4), r = rng(11);
    const shell = Math.floor(n * 0.72), rings = Math.floor(n * 0.2);
    const ga = Math.PI * (3 - Math.sqrt(5));
    const tilts = [[0.4, 0], [-0.95, 0.6], [1.3, -0.4]];
    for (let i = 0; i < n; i++) {
      if (i < shell) {
        const y = 1 - (i / (shell - 1)) * 2, rad = Math.sqrt(1 - y * y), th = ga * i, j = R * (1 + gauss(r) * 0.01);
        put(out, i, Math.cos(th) * rad * j, y * j, Math.sin(th) * rad * j);
      } else if (i < shell + rings) {
        const k = i % 3, a = r() * TAU, rr = R * (1.3 + k * 0.13) + gauss(r) * 0.01;
        let x = Math.cos(a) * rr, y = 0, z = Math.sin(a) * rr;
        const [tx, tz] = tilts[k];
        const y1 = y * Math.cos(tx) - z * Math.sin(tx), z1 = y * Math.sin(tx) + z * Math.cos(tx);
        const x2 = x * Math.cos(tz) - y1 * Math.sin(tz), y2 = x * Math.sin(tz) + y1 * Math.cos(tz);
        put(out, i, x2, y2, z1);
      } else {
        put(out, i, gauss(r) * R * 0.14, gauss(r) * R * 0.14, gauss(r) * R * 0.14);
      }
    }
    return out;
  },
};

/* —— 星系：三旋臂 + 核心 —— */
const galaxy = {
  name: 'galaxy',
  spin: 0.08,
  rot: [1.08, 0, 0.32],
  offset: (v) => (v.portrait ? [0, -v.visH * 0.05, -2] : [-v.visW * 0.2, -v.visH * 0.02, -2]),
  build(n, v) {
    const R = v.portrait ? v.visW * 0.6 : Math.min(v.visH * 0.62, v.visW * 0.32);
    const out = new Float32Array(n * 4), r = rng(23);
    for (let i = 0; i < n; i++) {
      if (i < n * 0.14) {
        put(out, i, gauss(r) * R * 0.12, gauss(r) * R * 0.06, gauss(r) * R * 0.12);
      } else {
        const arm = i % 3, t = Math.pow(r(), 0.75), rr = t * R;
        const ang = (arm * TAU) / 3 + t * 3.6 + gauss(r) * 0.26 * (1 - t * 0.4);
        put(out, i, Math.cos(ang) * rr + gauss(r) * R * 0.03, gauss(r) * R * 0.025 * (1.2 - t), Math.sin(ang) * rr + gauss(r) * R * 0.03);
      }
    }
    return out;
  },
};

/* —— 波浪地形 —— */
const wave = {
  name: 'wave',
  spin: 0,
  wave: 0.32,
  rot: [0.42, 0, 0],
  offset: (v) => [0, -v.visH * 0.36, 0],
  build(n, v) {
    const out = new Float32Array(n * 4), r = rng(5);
    const cols = Math.round(Math.sqrt(n * 2.4)), rows = Math.ceil(n / cols);
    const W = v.visW * 1.6 + 4, D = 18;
    for (let i = 0; i < n; i++) {
      const c = i % cols, ri = Math.floor(i / cols);
      put(out, i, (c / (cols - 1) - 0.5) * W + gauss(r) * 0.004, 0, -(ri / rows) * D + 3);
    }
    return out;
  },
};

/* —— 星云 —— */
const nebula = {
  name: 'nebula',
  spin: 0.02,
  rot: [0.2, 0, 0],
  offset: [0, 0, -4],
  build(n, v) {
    const out = new Float32Array(n * 4), r = rng(77);
    const blobs = Array.from({ length: 6 }, () => [(r() - 0.5) * v.visW * 1.2, (r() - 0.5) * v.visH, (r() - 0.5) * 9, 0.6 + r() * 1.2]);
    for (let i = 0; i < n; i++) {
      if (i < n * 0.6) {
        const b = blobs[i % blobs.length];
        put(out, i, b[0] + gauss(r) * b[3] * 1.3, b[1] + gauss(r) * b[3] * 0.7, b[2] + gauss(r) * b[3]);
      } else {
        put(out, i, (r() - 0.5) * v.visW * 1.9, (r() - 0.5) * v.visH * 1.7, (r() - 0.5) * 20 - 2);
      }
    }
    return out;
  },
};

/* —— 行星 —— */
const planet = {
  name: 'planet',
  spin: 0.1,
  rot: [0.42, 0, -0.38],
  offset: (v) => (v.portrait ? [0, v.visH * 0.16, -1] : [v.visW * 0.27, v.visH * 0.04, -1]),
  build(n, v) {
    const R = v.portrait ? v.visW * 0.2 : Math.min(v.visH * 0.2, v.visW * 0.13);
    const out = new Float32Array(n * 4), r = rng(31);
    const body = Math.floor(n * 0.32), ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      if (i < body) {
        const y = 1 - (i / (body - 1)) * 2, rad = Math.sqrt(1 - y * y), th = ga * i;
        put(out, i, Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R);
      } else {
        let rr;
        do { rr = R * (1.45 + r() * 1.25); } while (rr > R * 2.05 && rr < R * 2.18);
        const a = r() * TAU;
        put(out, i, Math.cos(a) * rr, gauss(r) * R * 0.012, Math.sin(a) * rr);
      }
    }
    return out;
  },
};

/* —— 双螺旋 —— */
const helix = {
  name: 'helix',
  spin: 0.35,
  rot: (v) => (v.portrait ? [0, 0, 0.15] : [0, 0, Math.PI / 2]),
  offset: (v) => [0, v.portrait ? v.visH * 0.05 : -v.visH * 0.04, -1.5],
  build(n, v) {
    const out = new Float32Array(n * 4), r = rng(41);
    const L = (v.portrait ? v.visH * 1.1 : v.visW * 1.25) / 2, rad = v.portrait ? 0.55 : 0.75, freq = TAU / 2.6;
    const strands = Math.floor(n * 0.78), step = 0.32, rungsN = Math.floor((2 * L) / step);
    for (let i = 0; i < n; i++) {
      if (i < strands) {
        const s = (r() * 2 - 1) * L, a = s * freq + (i % 2) * Math.PI;
        put(out, i, Math.cos(a) * rad + gauss(r) * 0.025, s, Math.sin(a) * rad + gauss(r) * 0.025);
      } else {
        const s = -L + Math.floor(r() * rungsN) * step, a = s * freq, t = r();
        const x0 = Math.cos(a) * rad, z0 = Math.sin(a) * rad;
        put(out, i, x0 + (-x0 - x0) * t, s, z0 + (-z0 - z0) * t);
      }
    }
    return out;
  },
};

/* —— 传送门 —— */
const tunnel = {
  name: 'tunnel',
  spin: 0.1,
  rot: [Math.PI / 2, 0, 0],
  offset: [0, 0, 0],
  build(n, v) {
    const out = new Float32Array(n * 4), r = rng(53);
    const gate = Math.floor(n * 0.22), rings = 64, per = Math.floor((n - gate) / rings);
    const Rg = v.portrait ? 1.15 : 1.75;
    for (let i = 0; i < n; i++) {
      const k = Math.floor(i / per);
      if (i < per * rings) {
        const t = k / (rings - 1), y = 5 - Math.pow(t, 1.35) * 48, rad = 2.5 + 0.25 * Math.sin(k * 0.7);
        const a = r() * TAU, rr = rad + gauss(r) * 0.04;
        put(out, i, Math.cos(a) * rr, y + gauss(r) * 0.05, Math.sin(a) * rr);
      } else {
        const a = r() * TAU, b = r() * TAU, tube = 0.05;
        put(out, i, Math.cos(a) * (Rg + Math.cos(b) * tube), Math.sin(b) * tube, Math.sin(a) * (Rg + Math.cos(b) * tube));
      }
    }
    return out;
  },
};

export function defaultShapes() {
  return [
    textShape('brand', (v) => (v.portrait ? ['mol', 'token'] : 'moltoken'), {
      weight: 700,
      font: DISPLAY,
      tracking: 0.06,
      maxW: (v) => (v.portrait ? v.visW * 0.78 : Math.min(v.visW * 0.66, v.visH * 1.85)),
      maxH: (v) => v.visH * (v.portrait ? 0.23 : 0.30),
      offset: (v) => [0, v.visH * (v.portrait ? 0.25 : 0.08), 0],
      seed: 17,
    }),
    textShape('name', 'Tzi', {
      weight: 700,
      font: DISPLAY,
      tracking: 0.06,
      maxW: (v) => (v.portrait ? v.visW * 0.66 : Math.min(v.visW * 0.5, v.visH * 1.45)),
      maxH: (v) => v.visH * (v.portrait ? 0.26 : 0.36),
      offset: (v) => [0, v.visH * (v.portrait ? 0.15 : 0.075), 0],
    }),
    ambient, sphere, galaxy, wave, nebula, planet, helix, tunnel,
    textShape('hello', 'moltoken', {
      weight: 700,
      font: DISPLAY,
      tracking: 0.05,
      maxW: (v) => (v.portrait ? v.visW * 0.90 : Math.min(v.visW * 0.66, v.visH * 1.85)),
      maxH: (v) => v.visH * 0.26,
      offset: (v) => [0, v.visH * 0.10, 0],
      seed: 9,
    }),
  ];
}

export { ambient, sphere, galaxy, wave, nebula, planet, helix, tunnel };
