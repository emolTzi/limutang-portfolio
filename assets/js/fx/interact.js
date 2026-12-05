/* interact.js — 克制磁吸按钮 [data-magnetic] 与轻量悬浮高亮 [data-spot]
   去除浮夸的 3D 卡片倾斜，保持商业级建筑版面的沉稳质感。 */
import { env } from '../core/env.js';

export function initMagnetic(root = document) {
  if (env.coarse || env.reducedMotion) return;
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const k = Math.min(parseFloat(el.dataset.magnetic) || 0.2, 0.25);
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

export function initTilt() {
  /* 保留接口签名兼容主流程，禁用 3D 倾斜防止卡片晃动 */
}

export function initSpot(root = document) {
  if (env.coarse || env.reducedMotion) return;
  root.querySelectorAll('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}
