/* cursor.js — 克制的精密光标（核心点 + 惯性圆环 + 悬停短标签）
   已移除跟随鼠标乱飞的金粉光尾，保留干练、精准的商业交互手感。 */
import { onFrame } from '../core/loop.js';
import { pointer } from '../core/pointer.js';
import { env } from '../core/env.js';

const HOVER = 'a, button, [data-cursor], input, label, [role="button"], .agents__canvas';

export function initCursor(cursorEl, trailCanvas) {
  if (trailCanvas) trailCanvas.remove();
  if (env.coarse || !cursorEl) {
    cursorEl && cursorEl.remove();
    return;
  }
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

  onFrame((t, dt) => {
    cursorEl.classList.toggle('is-away', !pointer.inside);
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
    const k = 1 - Math.exp(-dt * 16);
    rx += (pointer.x - rx) * k;
    ry += (pointer.y - ry) * k;
    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
  }, 50);
}
