/* interact.js — 磁吸按钮 [data-magnetic]、3D 倾斜 + 跟随高光 [data-tilt="最大角度"] */
import { env } from '../core/env.js';

export function initMagnetic(root = document) {
  if (env.coarse || env.reducedMotion) return;
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const k = parseFloat(el.dataset.magnetic) || 0.3;
    let rect = null;
    el.addEventListener('pointerenter', () => { rect = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(x * k).toFixed(2)}px, ${(y * k).toFixed(2)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; rect = null; });
  });
}

export function initTilt(root = document) {
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tilt) || 6;
    let rect = null;
    el.addEventListener('pointerenter', () => { rect = el.getBoundingClientRect(); el.classList.add('is-hot'); });
    el.addEventListener('pointermove', (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width, py = (e.clientY - rect.top) / rect.height;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      if (!env.coarse && !env.reducedMotion) {
        el.style.setProperty('--rx', `${((0.5 - py) * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((px - 0.5) * max).toFixed(2)}deg`);
      }
    });
    el.addEventListener('pointerleave', () => {
      rect = null;
      el.classList.remove('is-hot');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

/* 列表行高光跟随：[data-spot] 写入 --mx/--my */
export function initSpot(root = document) {
  root.querySelectorAll('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}
