/* reveal.js — 进入视口时触发：.is-in 类、乱码揭示、数字滚动；以及 [data-scrub] 滚动逐字点亮 */
import { onFrame } from '../core/loop.js';
import { scramble } from './text.js';
import { env } from '../core/env.js';

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function countUp(el) {
  const to = parseFloat(el.dataset.count) || 0;
  const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  if (env.reducedMotion) { el.textContent = pre + to + suf; return; }
  const t0 = performance.now(), dur = 1800;
  const step = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    el.textContent = pre + Math.round(to * easeOutExpo(p)) + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initReveal(root = document) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('is-in');
      io.unobserve(el);
      el.querySelectorAll('[data-scramble]').forEach((s) => scramble(s));
      el.querySelectorAll('[data-count]').forEach(countUp);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/* 随滚动逐字点亮：只写一个 CSS 变量 --p，逐字透明度由 CSS calc 计算 */
export function initScrub(root = document) {
  const els = [...root.querySelectorAll('[data-scrub]')].map((el) => ({ el, p: -1 }));
  if (!els.length) return () => {};
  return onFrame(() => {
    const vh = window.innerHeight;
    for (const it of els) {
      const r = it.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (r.height + vh * 0.4)));
      if (Math.abs(p - it.p) > 0.002) { it.p = p; it.el.style.setProperty('--p', p.toFixed(4)); }
    }
  });
}
