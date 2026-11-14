/* cursor.js — 自定义光标（点 + 惯性圆环 + 悬停标签）与柔和的光尾
   光尾：一条随速度出现、迅速淡去的细丝带 + 少量缓慢上浮的微光尘（数量受上限约束） */
import { onFrame } from '../core/loop.js';
import { pointer } from '../core/pointer.js';
import { env } from '../core/env.js';

const HOVER = 'a, button, [data-cursor], input, label, [role="button"], .agents__canvas';

export function initCursor(cursorEl, trailCanvas) {
  if (env.coarse || !cursorEl) { cursorEl && cursorEl.remove(); trailCanvas && trailCanvas.remove(); return; }
  document.documentElement.classList.add('has-cursor');
  const dot = cursorEl.querySelector('.cursor__dot');
  const ring = cursorEl.querySelector('.cursor__ring');
  const label = cursorEl.querySelector('.cursor__label');
  let rx = pointer.x, ry = pointer.y;

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest ? e.target.closest(HOVER) : null;
    const text = t && t.dataset ? t.dataset.cursor || '' : '';
    cursorEl.classList.toggle('is-hover', !!t);
    cursorEl.classList.toggle('has-label', !!text);
    cursorEl.classList.toggle('is-text', !!(t && t.matches('input')));
    label.textContent = text;
  });
  addEventListener('pointerdown', () => cursorEl.classList.add('is-down'));
  addEventListener('pointerup', () => cursorEl.classList.remove('is-down'));

  const ctx = trailCanvas ? trailCanvas.getContext('2d') : null;
  let W = 0, H = 0, D = 1;
  const size = () => {
    if (!ctx) return;
    D = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    trailCanvas.width = Math.round(W * D);
    trailCanvas.height = Math.round(H * D);
  };
  size();
  addEventListener('resize', size);

  const ribbon = Array.from({ length: 16 }, () => ({ x: pointer.x, y: pointer.y }));
  const dust = [];
  let lx = pointer.x, ly = pointer.y, dirty = true, budget = 0;

  onFrame((t, dt) => {
    cursorEl.classList.toggle('is-away', !pointer.inside);
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
    const k = 1 - Math.exp(-dt * 15);
    rx += (pointer.x - rx) * k;
    ry += (pointer.y - ry) * k;
    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
    if (!ctx || env.reducedMotion) return;

    ribbon[0].x = pointer.x; ribbon[0].y = pointer.y;
    const fk = 1 - Math.exp(-dt * 26);
    let len = 0;
    for (let i = 1; i < ribbon.length; i++) {
      ribbon[i].x += (ribbon[i - 1].x - ribbon[i].x) * fk;
      ribbon[i].y += (ribbon[i - 1].y - ribbon[i].y) * fk;
      len += Math.hypot(ribbon[i].x - ribbon[i - 1].x, ribbon[i].y - ribbon[i - 1].y);
    }

    const dist = Math.hypot(pointer.x - lx, pointer.y - ly);
    budget += dist / 28;
    while (budget >= 1 && dust.length < 90) {
      budget -= 1;
      dust.push({ x: pointer.x + (Math.random() - 0.5) * 6, y: pointer.y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 14, life: 0, max: 0.7 + Math.random() * 0.8, s: 0.6 + Math.random() * 1.1, gold: Math.random() < 0.7 });
    }
    if (budget > 2) budget = 0;
    lx = pointer.x; ly = pointer.y;

    if (len < 1.5 && !dust.length) {
      if (dirty) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height); dirty = false; }
      return;
    }
    dirty = true;
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const amp = Math.min(len / 220, 1);
    for (let i = 1; i < ribbon.length; i++) {
      const f = 1 - i / ribbon.length;
      ctx.strokeStyle = `rgba(247,205,141,${(f * 0.32 * amp).toFixed(3)})`;
      ctx.lineWidth = 0.5 + f * 1.8;
      ctx.beginPath();
      ctx.moveTo(ribbon[i - 1].x, ribbon[i - 1].y);
      ctx.lineTo(ribbon[i].x, ribbon[i].y);
      ctx.stroke();
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.life += dt;
      if (d.life >= d.max) { dust.splice(i, 1); continue; }
      d.vx *= Math.exp(-dt * 2);
      d.x += d.vx * dt; d.y += d.vy * dt;
      const a = (1 - d.life / d.max) * 0.5;
      ctx.fillStyle = d.gold ? `rgba(247,200,130,${a.toFixed(3)})` : `rgba(236,230,218,${(a * 0.7).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }, 50);
}
