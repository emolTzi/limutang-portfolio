/* horizontal.js — 纵向滚动驱动的横向画廊（sticky 钉住 + translateX）
   宽屏启用；窄屏 / 矮屏自动退化为普通纵向排列。 */
import { onFrame } from '../core/loop.js';
import { scrollToY } from '../core/scroll.js';

export function initHorizontal(section) {
  if (!section) return;
  const track = section.querySelector('.works__track');
  const bar = section.querySelector('.works__progress i');
  const panels = [...track.children];
  const mq = window.matchMedia('(min-width: 900px) and (min-height: 560px)');
  let enabled = false, dist = 0, p = -1;

  function measure() {
    enabled = mq.matches;
    section.classList.toggle('is-horizontal', enabled);
    if (!enabled) {
      section.style.height = '';
      track.style.transform = '';
      return;
    }
    dist = Math.max(0, track.scrollWidth - window.innerWidth);
    section.style.height = `${dist + window.innerHeight}px`;
  }
  measure();
  addEventListener('resize', measure);
  document.fonts && document.fonts.ready.then(measure);

  /* 目录跳转：横向模式下换算成对应的纵向滚动位置 */
  section.querySelectorAll('[data-work-jump]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (!enabled) return;
      e.preventDefault();
      e.stopPropagation();
      const panel = document.getElementById('work-' + a.dataset.workJump);
      const x = Math.min(panel.offsetLeft, dist);
      const top = section.getBoundingClientRect().top + window.scrollY;
      scrollToY(top + x + 2);
    });
  });

  onFrame(() => {
    if (!enabled) return;
    const r = section.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const np = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
    if (Math.abs(np - p) < 1e-4) return;
    p = np;
    const x = -p * dist;
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const vw = window.innerWidth;
    for (const panel of panels) {
      const center = panel.offsetLeft + x + panel.offsetWidth / 2;
      const off = (center - vw / 2) / vw;
      panel.style.setProperty('--off', off.toFixed(4));
    }
  });
}
