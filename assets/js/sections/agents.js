/* agents.js — 多智能体组织拓扑（Canvas 2D + 自写力导向布局）
   · 节点：决策者 → 3 个协调 bot → 执行 bot；执行 bot 之间没有连线（只向协调 bot 汇报）
   · 汇报脉冲：执行 → 协调 →（部分）汇总到决策者；点击协调 bot / 决策者会向下派发任务
   · 交互：拖拽节点、悬停高亮整条汇报链并显示说明卡片；仅在可见时运行 */
import { onFrame } from '../core/loop.js';
import { env } from '../core/env.js';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export function initAgents(stage, data, ui = {}) {
  if (!stage) return () => {};
  const canvas = stage.querySelector('canvas');
  const card = stage.querySelector('[data-agent-card]');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, D = 1, visible = false, spawnT = 0;
  const nodes = [], links = [], pulses = [];

  const mk = (o) => { const n = { x: 0, y: 0, vx: 0, vy: 0, hot: 0, kids: [], ...o }; nodes.push(n); return n; };
  const link = (a, b) => { const l = { a, b }; links.push(l); b.up = l; a.kids.push(b); return l; };

  const root = mk({ kind: 'root', label: data.root.label, sub: data.root.sub, color: '#ece6da', r: 15 });
  data.lines.forEach((line, li) => {
    const c = mk({ kind: 'coord', label: line.name, color: line.color, r: 9, line, li });
    link(root, c);
    [...line.roles, ...Array(line.extra).fill('')].forEach((role) => {
      link(c, mk({ kind: 'exec', label: role, color: line.color, r: role ? 5 : 3.6, line, parent: c }));
    });
  });

  function layout() {
    const cx = W / 2, cy = H / 2, L1 = Math.min(W, H) * 0.28;
    root.x = cx; root.y = cy;
    nodes.filter((n) => n.kind === 'coord').forEach((c) => {
      const a = -Math.PI / 2 + (c.li * Math.PI * 2) / data.lines.length;
      c.x = cx + Math.cos(a) * L1; c.y = cy + Math.sin(a) * L1; c.ang = a;
      c.kids.forEach((e, k) => {
        const aa = a + (k - (c.kids.length - 1) / 2) * 0.32;
        e.x = c.x + Math.cos(aa) * L1 * 0.5; e.y = c.y + Math.sin(aa) * L1 * 0.5;
      });
    });
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const first = !W;
    W = r.width; H = r.height; D = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    if (first) layout();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.05 });
  io.observe(stage);

  /* —— 交互 —— */
  let hover = null, drag = null, downAt = null;
  const mouse = { x: -999, y: -999, in: false };
  const pick = (x, y) => {
    let best = null, bd = 1e9;
    for (const n of nodes) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < n.r + 12 && d < bd) { best = n; bd = d; }
    }
    return best;
  };
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = local(e);
    mouse.x = x; mouse.y = y; mouse.in = true;
    if (drag) { drag.x = x; drag.y = y; drag.vx = drag.vy = 0; return; }
    setHover(pick(x, y));
  });
  canvas.addEventListener('pointerleave', () => { mouse.in = false; if (!drag) setHover(null); });
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = local(e);
    downAt = [x, y];
    const n = pick(x, y);
    if (n && e.pointerType === 'mouse') { drag = n; canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener('pointerup', (e) => {
    const [x, y] = local(e);
    const n = drag || pick(x, y);
    if (downAt && Math.hypot(x - downAt[0], y - downAt[1]) < 5 && n) dispatch(n);
    drag = null; downAt = null;
  });

  function setHover(n) {
    if (n === hover) return;
    hover = n;
    canvas.style.cursor = n ? 'pointer' : '';
    if (!n) { card.hidden = true; return; }
    const title = n.kind === 'root'
      ? (ui.rootTitle ? ui.rootTitle(n.label) : `${n.label} · 决策者`)
      : n.kind === 'coord'
        ? (ui.coordTitle ? ui.coordTitle(n.label) : `${n.label} · 协调 bot`)
        : (ui.execTitle ? ui.execTitle(n.label, n.line.name) : `${n.label || '执行 bot'} · ${n.line.name}`);
    const text = n.kind === 'root'
      ? (ui.rootText || '需求拆解、方案决策、实机测试与验收；不可逆操作须经我批准。点击：向全部协调 bot 下发任务。')
      : n.kind === 'coord'
        ? (ui.coordText ? ui.coordText(n.kids.length) : `统筹本线 ${n.kids.length} 个执行 bot，汇总结构化汇报。点击：向本线派发任务。`)
        : (ui.execText || '只向本线协调 bot 汇报，不越级、不横向打扰。');
    card.querySelector('b').textContent = title;
    card.querySelector('span').textContent = text;
    card.hidden = false;
  }

  function dispatch(n) {
    n.hot = 1;
    if (n.kind === 'root') n.kids.forEach((c) => pulses.push({ l: c.up, dir: -1, p: 0, sp: 0.9, cascade: true }));
    else if (n.kind === 'coord') n.kids.forEach((e) => pulses.push({ l: e.up, dir: -1, p: 0, sp: 1.2 }));
    else if (n.up) pulses.push({ l: n.up, dir: 1, p: 0, sp: 1.3 });
  }

  const inChain = (n) => {
    if (!hover) return false;
    if (n === hover || n === root) return true;
    if (hover.kind === 'exec') return n === hover.parent;
    if (hover.kind === 'coord') return n.parent === hover;
    return hover.kind === 'root';
  };

  /* —— 物理 —— */
  function step(dt) {
    const s = Math.min(W, H), L1 = s * 0.28, L2 = s * 0.14, k = dt * 60;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = a.x - b.x, dy = a.y - b.y;
        const d2 = Math.max(dx * dx + dy * dy, 64);
        const f = (s * s * 0.0032) / d2;
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx += dx * f * k; a.vy += dy * f * k;
        b.vx -= dx * f * k; b.vy -= dy * f * k;
      }
    }
    for (const l of links) {
      const rest = l.a === root ? L1 : L2;
      const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - rest) * 0.012 * k;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      l.b.vx -= fx; l.b.vy -= fy;
      if (l.a !== root) { l.a.vx += fx * 0.4; l.a.vy += fy * 0.4; }
    }
    root.vx += (W / 2 - root.x) * 0.05 * k;
    root.vy += (H / 2 - root.y) * 0.05 * k;
    for (const n of nodes) {
      if (n.kind === 'coord') {
        const dx = n.x - root.x, dy = n.y - root.y, d = Math.hypot(dx, dy) || 1;
        n.vx += (-dy / d) * 0.02 * k; n.vy += (dx / d) * 0.02 * k;
      }
      if (mouse.in && !drag && n !== root) {
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { const d = Math.sqrt(d2) || 1; const f = (1 - d / 80) * 0.6 * k; n.vx += (dx / d) * f; n.vy += (dy / d) * f; }
      }
      if (n === drag) continue;
      n.vx *= Math.pow(0.86, k); n.vy *= Math.pow(0.86, k);
      n.x += n.vx * k * 0.5; n.y += n.vy * k * 0.5;
      n.x = Math.max(n.r + 6, Math.min(W - n.r - 6, n.x));
      n.y = Math.max(n.r + 6, Math.min(H - n.r - 6, n.y));
      n.hot = Math.max(0, n.hot - dt * 1.4);
    }
  }

  function updatePulses(dt) {
    spawnT -= dt;
    if (spawnT <= 0 && !env.reducedMotion) {
      spawnT = 0.28 + Math.random() * 0.3;
      const execs = nodes.filter((n) => n.kind === 'exec');
      const e = execs[(Math.random() * execs.length) | 0];
      pulses.push({ l: e.up, dir: 1, p: 0, sp: 0.8 + Math.random() * 0.5 });
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const q = pulses[i];
      q.p += dt * q.sp;
      if (q.p < 1) continue;
      pulses.splice(i, 1);
      const arrive = q.dir > 0 ? q.l.a : q.l.b;
      arrive.hot = Math.max(arrive.hot, 0.7);
      if (q.dir > 0 && arrive.kind === 'coord' && Math.random() < 0.35) pulses.push({ l: arrive.up, dir: 1, p: 0, sp: 0.7 });
      if (q.dir < 0 && q.cascade && arrive.kind === 'coord') arrive.kids.forEach((e) => pulses.push({ l: e.up, dir: -1, p: 0, sp: 1.2 }));
    }
  }

  /* —— 绘制 —— */
  function render(t) {
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = root.x, cy = root.y, s = Math.min(W, H);
    ctx.lineWidth = 1;
    [0.28, 0.42].forEach((f, i) => {
      ctx.setLineDash([2, 6]);
      ctx.lineDashOffset = t * (i ? -6 : 8);
      ctx.strokeStyle = 'rgba(236,230,218,0.07)';
      ctx.beginPath(); ctx.arc(cx, cy, s * f, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.setLineDash([]);

    for (const l of links) {
      const hot = hover && inChain(l.a) && inChain(l.b);
      ctx.strokeStyle = hexA(l.b.color, hot ? 0.75 : hover ? 0.08 : 0.22);
      ctx.lineWidth = hot ? 1.4 : 1;
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
    }

    ctx.globalCompositeOperation = 'lighter';
    for (const q of pulses) {
      const from = q.dir > 0 ? q.l.b : q.l.a, to = q.dir > 0 ? q.l.a : q.l.b;
      const e = q.p < 0.5 ? 2 * q.p * q.p : 1 - Math.pow(-2 * q.p + 2, 2) / 2;
      const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
      const col = q.l.b.color;
      g.addColorStop(0, hexA(col, 0.9)); g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    for (const n of nodes) {
      const dim = hover && !inChain(n);
      const a = dim ? 0.3 : 1;
      if (n.hot > 0) {
        ctx.strokeStyle = hexA(n.color, n.hot * 0.6 * a);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 4 + (1 - n.hot) * 14, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#0a0b10';
      ctx.strokeStyle = hexA(n.color, 0.9 * a);
      ctx.lineWidth = n.kind === 'exec' ? 1 : 1.4;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (n.kind !== 'exec') {
        ctx.fillStyle = hexA(n.color, 0.85 * a);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 0.38, 0, Math.PI * 2); ctx.fill();
      }
      if (n.kind === 'root') {
        ctx.strokeStyle = hexA('#f2b35a', 0.5);
        ctx.setLineDash([3, 5]);
        ctx.lineDashOffset = -t * 12;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 9, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (n.label && (n.kind !== 'exec' || !dim)) {
        const dx = n.x - cx, dy = n.y - cy, d = Math.hypot(dx, dy) || 1;
        const ox = n.kind === 'root' ? 0 : (dx / d) * (n.r + 10), oy = n.kind === 'root' ? n.r + 22 : (dy / d) * (n.r + 10) + 4;
        ctx.textAlign = n.kind === 'root' ? 'center' : dx > 4 ? 'left' : dx < -4 ? 'right' : 'center';
        ctx.font = `${n.kind === 'exec' ? 400 : 500} ${n.kind === 'exec' ? 11.5 : 13}px "Noto Sans SC","Microsoft YaHei",sans-serif`;
        ctx.fillStyle = n.kind === 'exec' ? `rgba(236,230,218,${0.62 * a})` : `rgba(236,230,218,${0.95 * a})`;
        ctx.fillText(n.label, n.x + ox, n.y + oy);
        if (n.kind === 'root') {
          ctx.font = '500 10px "JetBrains Mono",Consolas,monospace';
          ctx.fillStyle = 'rgba(236,230,218,0.45)';
          ctx.fillText(n.sub, n.x, n.y + oy + 16);
        }
      }
    }

    if (hover) {
      const left = Math.min(hover.x + 18, W - 260), top = Math.max(hover.y - 70, 10);
      card.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    }
  }

  const off = onFrame((t, dt) => {
    if (!visible || !W) return;
    step(Math.min(dt, 1 / 30));
    updatePulses(dt);
    render(t);
  });
  return () => { off(); ro.disconnect(); io.disconnect(); };
}
