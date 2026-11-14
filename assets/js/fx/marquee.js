/* marquee.js — 无限跑马灯；滚动速度会加速并轻微倾斜文字，滚动方向反转时跑马灯也反向 */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { env } from '../core/env.js';

export function initMarquees(root = document) {
  const items = [...root.querySelectorAll('[data-marquee]')].map((el) => ({
    el,
    track: el.querySelector('.marquee__track'),
    dir: Number(el.dataset.marquee) || 1,
    x: 0, skew: 0, half: 0, vis: false,
  }));
  if (!items.length) return;
  const measure = () => items.forEach((m) => { m.half = m.track.scrollWidth / 2; });
  measure();
  addEventListener('resize', measure);
  document.fonts && document.fonts.ready.then(measure);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const m = items.find((i) => i.el === e.target);
    if (m) m.vis = e.isIntersecting;
  }));
  items.forEach((m) => io.observe(m.el));
  let sign = 1;
  onFrame((t, dt) => {
    const v = scroll.velocity;
    if (Math.abs(v) > 30) sign = v > 0 ? 1 : -1;
    for (const m of items) {
      if (!m.vis || !m.half) continue;
      const speed = env.reducedMotion ? 0 : 36 + Math.min(Math.abs(v) * 0.22, 420);
      m.x -= speed * dt * m.dir * sign;
      if (m.x <= -m.half) m.x += m.half;
      if (m.x > 0) m.x -= m.half;
      const sk = env.reducedMotion ? 0 : Math.max(-7, Math.min(7, v * 0.004));
      m.skew += (sk - m.skew) * (1 - Math.exp(-dt * 6));
      m.track.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0) skewX(${(-m.skew).toFixed(2)}deg)`;
    }
  });
}
