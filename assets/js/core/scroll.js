/* scroll.js — 惯性平滑滚动（Lenis 思路的极简实现）
   · 仍使用原生滚动条与 position: sticky，只拦截鼠标滚轮并做指数插值
   · 键盘 / 拖动滚动条 / 页内查找等外部滚动会被自动同步
   · 触屏与「减少动态效果」偏好下退回原生滚动 */
import { onFrame } from './loop.js';
import { env } from './env.js';

export const scroll = { y: 0, target: 0, velocity: 0, max: 0, progress: 0, locked: false, smooth: false };

let lastSet = -1;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const measure = () => { scroll.max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight); };

export function initScroll() {
  scroll.smooth = !env.reducedMotion && !env.coarse;
  scroll.y = scroll.target = window.scrollY;
  measure();
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  if (scroll.smooth) addEventListener('wheel', onWheel, { passive: false });
  addEventListener('scroll', () => {
    if (Math.abs(window.scrollY - lastSet) > 1.5) scroll.target = scroll.y = window.scrollY;
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el && id) return;
    e.preventDefault();
    scrollToEl(el || document.body);
    if (id) history.replaceState(null, '', '#' + id);
  });

  onFrame(update, -90);
}

function onWheel(e) {
  if (e.ctrlKey || scroll.locked) return;
  if (e.target.closest && e.target.closest('[data-native-scroll]')) return;
  e.preventDefault();
  let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (e.deltaMode === 1) d *= 32;
  else if (e.deltaMode === 2) d *= window.innerHeight;
  scroll.target = clamp(scroll.target + d, 0, scroll.max);
}

function update(t, dt) {
  const prev = scroll.y;
  if (scroll.smooth && !scroll.locked) {
    scroll.y += (scroll.target - scroll.y) * (1 - Math.exp(-dt * 8.5));
    if (Math.abs(scroll.target - scroll.y) < 0.2) scroll.y = scroll.target;
    if (Math.abs(window.scrollY - scroll.y) >= 0.5) {
      window.scrollTo(0, scroll.y);
      lastSet = window.scrollY;
    }
  } else {
    scroll.y = scroll.target = window.scrollY;
  }
  scroll.velocity = (scroll.y - prev) / Math.max(dt, 1e-3);
  scroll.progress = scroll.max ? scroll.y / scroll.max : 0;
}

export function scrollToY(y, immediate = false) {
  measure();
  const v = clamp(y, 0, scroll.max);
  if (immediate || !scroll.smooth) {
    window.scrollTo({ top: v, behavior: immediate || env.reducedMotion ? 'auto' : 'smooth' });
    scroll.y = scroll.target = immediate ? v : scroll.y;
    lastSet = window.scrollY;
  } else {
    scroll.target = v;
  }
}

export function scrollToEl(el, immediate = false) {
  const y = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(y, immediate);
}
