/* demos.js — 数字教材六个演示的「活体缩略图」（Canvas 2D 微型物理动画）
   主页作品卡与 pages/textbook.html 共用。每个演示是一个 (ctx, w, h, t, dt, state) 绘制函数。 */
import { onFrame } from '../core/loop.js';
import { env } from '../core/env.js';

const LINE = 'rgba(236,230,218,0.42)';
const FAINT = 'rgba(236,230,218,0.14)';
const GOLD = (a = 1) => `rgba(242,179,90,${a})`;
const CYAN = (a = 1) => `rgba(127,211,255,${a})`;

const dot = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const seg = (ctx, pts, c, w = 1) => {
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};

export const DEMOS = {
  /* 泊肃叶：管内抛物线速度剖面 v ∝ 1 − r²/R² */
  poiseuille(ctx, w, h, t, dt, s) {
    const top = h * 0.28, bot = h * 0.72, mid = (top + bot) / 2, R = (bot - top) / 2;
    s.p ||= Array.from({ length: 60 }, () => ({ x: Math.random() * w, y: Math.random() * 2 - 1 }));
    seg(ctx, [[0, top], [w, top]], LINE); seg(ctx, [[0, bot], [w, bot]], LINE);
    const x0 = w * 0.16, amp = w * 0.24;
    const curve = [];
    for (let i = 0; i <= 24; i++) { const y = i / 12 - 1; curve.push([x0 + (1 - y * y) * amp, mid + y * R * 0.92]); }
    seg(ctx, [[x0, top + 3], [x0, bot - 3]], FAINT);
    for (let i = 0; i <= 8; i++) { const y = i / 4 - 1; seg(ctx, [[x0, mid + y * R * 0.92], [x0 + (1 - y * y) * amp, mid + y * R * 0.92]], GOLD(0.25)); }
    seg(ctx, curve, GOLD(0.9), 1.4);
    for (const p of s.p) {
      p.x += (1 - p.y * p.y) * w * 0.32 * dt;
      if (p.x > w) p.x -= w;
      dot(ctx, p.x, mid + p.y * R * 0.92, 1.3, `rgba(236,230,218,${0.35 + (1 - p.y * p.y) * 0.5})`);
    }
  },
  /* 文丘里：截面变窄 → 流速增大 → 压强降低（液柱更低） */
  venturi(ctx, w, h, t, dt, s) {
    const mid = h * 0.62, R0 = h * 0.2, R1 = h * 0.085;
    const r = (x) => { const u = (x / w - 0.5) / 0.15; return R0 - (R0 - R1) * Math.exp(-u * u); };
    const up = [], dn = [];
    for (let x = 0; x <= w; x += 4) { up.push([x, mid - r(x)]); dn.push([x, mid + r(x)]); }
    seg(ctx, up, LINE); seg(ctx, dn, LINE);
    s.p ||= Array.from({ length: 56 }, () => ({ x: Math.random() * w, f: Math.random() * 2 - 1 }));
    for (const p of s.p) {
      const rr = r(p.x);
      p.x += w * 0.12 * (R0 / rr) * dt;
      if (p.x > w) p.x -= w;
      dot(ctx, p.x, mid + p.f * rr * 0.85, 1.2, `rgba(236,230,218,${0.3 + (R0 / rr - 1) * 0.25})`);
    }
    const tube = (x, level) => {
      const yb = mid - r(x);
      ctx.strokeStyle = FAINT; ctx.strokeRect(x - 4, h * 0.06, 8, yb - h * 0.06);
      ctx.fillStyle = CYAN(0.55); ctx.fillRect(x - 3, yb - level, 6, level);
    };
    const wob = Math.sin(t * 1.4) * 1.5;
    tube(w * 0.18, h * 0.24 + wob); tube(w * 0.5, h * 0.1 + wob * 0.5);
  },
  /* 皮托管：正对来流的总压管液柱高于静压管 */
  pitot(ctx, w, h, t) {
    const mid = h * 0.66;
    ctx.setLineDash([7, 9]);
    for (let i = 0; i < 5; i++) {
      ctx.lineDashOffset = -t * (34 + i * 4);
      seg(ctx, [[0, mid - 16 + i * 8], [w, mid - 16 + i * 8]], i === 2 ? GOLD(0.55) : FAINT);
    }
    ctx.setLineDash([]);
    const px = w * 0.62;
    seg(ctx, [[px - w * 0.2, mid], [px, mid], [px, h * 0.1]], LINE, 2);
    seg(ctx, [[w * 0.3, h * 0.92], [w * 0.3, h * 0.1]], LINE, 2);
    const wob = Math.sin(t * 1.2) * 2;
    ctx.fillStyle = GOLD(0.7); ctx.fillRect(px - 2, h * 0.22 + wob, 4, mid - h * 0.22 - wob);
    ctx.fillStyle = CYAN(0.55); ctx.fillRect(w * 0.3 - 2, h * 0.42 - wob * 0.5, 4, mid - h * 0.42 + wob * 0.5);
    dot(ctx, px - w * 0.2, mid, 2.2, GOLD(0.9));
  },
  /* 虹吸：高液面经倒 U 管流向低液面 */
  siphon(ctx, w, h, t, dt, s) {
    const lA = h * 0.48, lB = h * 0.74;
    ctx.strokeStyle = LINE;
    ctx.strokeRect(w * 0.05, h * 0.3, w * 0.3, h * 0.62);
    ctx.strokeRect(w * 0.65, h * 0.55, w * 0.3, h * 0.37);
    ctx.fillStyle = CYAN(0.16); ctx.fillRect(w * 0.05, lA, w * 0.3, h * 0.92 - lA); ctx.fillRect(w * 0.65, lB, w * 0.3, h * 0.92 - lB);
    const path = [[w * 0.22, h * 0.84], [w * 0.22, h * 0.12], [w * 0.78, h * 0.12], [w * 0.78, h * 0.86]];
    seg(ctx, path, LINE, 3);
    const lens = [0]; for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const total = lens[lens.length - 1];
    s.q ||= Array.from({ length: 14 }, (_, i) => i / 14);
    for (let k = 0; k < s.q.length; k++) {
      s.q[k] = (s.q[k] + dt * 0.18) % 1;
      const d = s.q[k] * total;
      let i = 1; while (i < lens.length - 1 && lens[i] < d) i++;
      const f = (d - lens[i - 1]) / (lens[i] - lens[i - 1]);
      dot(ctx, path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f, 1.6, GOLD(0.9));
    }
  },
  /* 多普勒：运动波源前方波面被压缩 */
  doppler(ctx, w, h, t, dt, s) {
    s.e ||= []; s.acc ||= 0;
    const v = w * 0.16, c = w * 0.42, cy = h / 2;
    const sx = ((t * v) % (w * 1.3)) - w * 0.15;
    s.acc += dt;
    if (s.acc > 0.3) { s.acc = 0; s.e.push({ x: sx, t0: t }); }
    s.e = s.e.filter((e) => (t - e.t0) * c < w * 1.2 && e.x <= sx + 1);
    for (const e of s.e) {
      const r = (t - e.t0) * c;
      ctx.strokeStyle = CYAN(Math.max(0, 0.6 - r / (w * 1.4)));
      ctx.beginPath(); ctx.arc(e.x, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    dot(ctx, sx, cy, 3, GOLD(1));
  },
  /* 简谐振动合成：互相垂直的振动 → 李萨如图形 */
  shm(ctx, w, h, t) {
    const cx = w / 2, cy = h / 2, A = w * 0.3, B = h * 0.34, d = t * 0.35;
    seg(ctx, [[cx - A - 8, cy], [cx + A + 8, cy]], FAINT); seg(ctx, [[cx, cy - B - 6], [cx, cy + B + 6]], FAINT);
    const N = 160;
    for (let i = 0; i < N; i++) {
      const th0 = t * 1.6 - (i / N) * 4.2, th1 = t * 1.6 - ((i + 1) / N) * 4.2;
      seg(ctx, [[cx + A * Math.sin(3 * th0 + d), cy + B * Math.sin(2 * th0)], [cx + A * Math.sin(3 * th1 + d), cy + B * Math.sin(2 * th1)]], GOLD(0.9 * (1 - i / N)), 1.3);
    }
    const th = t * 1.6;
    dot(ctx, cx + A * Math.sin(3 * th + d), cy + B * Math.sin(2 * th), 2.6, 'rgba(255,240,220,1)');
  },
};

export function mountDemos(root = document) {
  const items = [...root.querySelectorAll('canvas[data-demo]')]
    .map((c) => ({ c, ctx: c.getContext('2d'), fn: DEMOS[c.dataset.demo], s: {}, vis: false, w: 0, h: 0, d: 1 }))
    .filter((it) => it.fn);
  if (!items.length) return;
  const size = (it) => {
    const r = it.c.getBoundingClientRect();
    it.w = r.width; it.h = r.height; it.d = Math.min(window.devicePixelRatio || 1, 2);
    it.c.width = Math.round(it.w * it.d); it.c.height = Math.round(it.h * it.d);
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => { const it = items.find((i) => i.c === e.target); it && size(it); }));
  const io = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((i) => i.c === e.target); if (it) it.vis = e.isIntersecting; }));
  items.forEach((it) => { size(it); ro.observe(it.c); io.observe(it.c); });
  let drewStill = false;
  const off = onFrame((t, dt) => {
    if (env.reducedMotion && drewStill) return;
    for (const it of items) {
      if (!it.vis || !it.w) continue;
      it.ctx.setTransform(it.d, 0, 0, it.d, 0, 0);
      it.ctx.clearRect(0, 0, it.w, it.h);
      it.ctx.lineWidth = 1;
      it.fn(it.ctx, it.w, it.h, env.reducedMotion ? 2 : t, Math.min(dt, 1 / 30), it.s);
    }
    if (env.reducedMotion && items.some((i) => i.vis)) drewStill = true;
  });
  return () => { off(); ro.disconnect(); io.disconnect(); };
}
