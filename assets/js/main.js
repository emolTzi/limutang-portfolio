/* main.js — 启动编排
   渲染内容 → 启动循环与自然滚动 → 等字体（有上限）→ 建粒子场 → 挂载交互模块 → 揭幕 */
import * as C from './content.js';
import { env } from './core/env.js';
import { onFrame, start } from './core/loop.js';
import { pointer } from './core/pointer.js';
import { initScroll, scroll, scrollToEl } from './core/scroll.js';
import { renderApp } from './sections/render.js';
import { createParticleField } from './gl/particles.js';
import { defaultShapes } from './gl/shapes.js';
import { initCursor } from './fx/cursor.js';
import { initReveal, initScrub } from './fx/reveal.js';
import { initMagnetic, initSpot } from './fx/interact.js';
import { initScrambleHover } from './fx/text.js';
import { initAgents } from './sections/agents.js';
import { mountDemos } from './sections/demos.js';
import { initChrome } from './sections/chrome.js';
import { initConsole } from './sections/console.js';

const html = document.documentElement;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* 字体样式表异步加载（不阻塞首屏），最多等待 timeout 毫秒 */
function fontsReady(timeout) {
  const css = new Promise((res) => {
    if (window.__fontCSS) return res();
    document.addEventListener('fontcss', res, { once: true });
  });
  const faces = css.then(() => Promise.all([
    document.fonts.load('900 100px "Noto Serif SC"', 'Tzi子作品'),
    document.fonts.load('400 16px "Noto Sans SC"', '中文'),
  ])).catch(() => {});
  return { quick: Promise.race([faces, sleep(timeout)]), full: faces };
}

function createLoader() {
  const el = document.getElementById('loader');
  const count = document.getElementById('loaderCount');
  const bar = document.getElementById('loaderBar');
  const stepEl = document.getElementById('loaderStep');
  let target = 0, shown = 0;
  const off = onFrame((t, dt) => {
    shown += (target - shown) * (1 - Math.exp(-dt * 10));
    count.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    bar.style.transform = `scaleX(${shown.toFixed(4)})`;
  });
  return {
    set(p, label) { target = p; if (label) stepEl.textContent = label; },
    async finish() {
      target = 1;
      stepEl.textContent = 'ready';
      while (shown < 0.99) await sleep(24);
      off();
      el.classList.add('is-done');
      setTimeout(() => el.remove(), 900);
    },
  };
}

async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const t0 = performance.now();
  renderApp(document.getElementById('app'), C);
  start();
  const loader = createLoader();
  initScroll();
  const chrome = initChrome({ sections: C.sections, profile: C.profile });

  loader.set(0.25, 'fonts');
  const fonts = fontsReady(1200);
  await fonts.quick;

  loader.set(0.6, 'particles');
  await sleep(16);
  const small = env.coarse || window.innerWidth < 760;
  const field = env.reducedMotion && small ? null : createParticleField(document.getElementById('stage'), {
    shapes: defaultShapes(),
    count: small ? 8192 : 16384,
    dprCap: small ? 1.25 : 1.5,
    onLost: () => html.classList.add('no-webgl'),
  });
  if (!field) html.classList.add('no-webgl');
  window.__portfolio = { field, content: C };

  loader.set(0.9, 'interface');
  initCursor(document.getElementById('cursor'));
  initReveal();
  initScrub();
  initMagnetic();
  initSpot();
  initScrambleHover();
  initAgents(document.querySelector('.agents__stage'), C.agents);
  mountDemos();

  /* —— 章节切换 + 滚动渐隐：Hero 保留 Tzi 主雕塑，正文段切换为静谧景深微尘 —— */
  const secs = C.sections.map((s) => ({ ...s, el: document.getElementById(s.id) }));
  let active = -1, override = null, overrideAt = 0;
  const api = {
    field,
    setOverride(name) {
      override = name;
      overrideAt = active;
      if (name && field) {
        field.setScrollFade(1);
        field.setShape(name, name === 'ambient' ? 0.25 : 0.85);
      }
    },
  };
  initConsole(C, api);

  onFrame((t, dt) => {
    const vh = window.innerHeight || 800;
    const mid = vh * 0.45;
    let idx = 0;
    for (let i = 0; i < secs.length; i++) {
      if (secs[i].el && secs[i].el.getBoundingClientRect().top <= mid) idx = i;
    }
    if (idx !== active) {
      active = idx;
      chrome.setActive(idx);
      if (override && idx !== overrideAt) override = null;
    }
    if (field) {
      if (override) {
        field.setScrollFade(1);
      } else {
        field.setShape(secs[idx].gl.shape, secs[idx].gl.intensity);
        if (idx === 0) {
          /* 在 Hero 向下滚动时平滑减弱亮度，避免硬切 */
          const heroFade = 1 - Math.min(0.75, Math.max(0, scroll.y / (vh * 0.55)));
          field.setScrollFade(heroFade);
        } else {
          field.setScrollFade(1);
        }
      }
      field.frame(dt, pointer);
    }
  }, 10);

  /* Hero 与深色区点击泛起涟漪 */
  addEventListener('pointerdown', (e) => {
    if (!field || e.button !== 0) return;
    if (e.target.closest('a, button, input, canvas.agents__canvas, .console, .demo, .sec--light')) return;
    field.shock(e.clientX, e.clientY);
  });

  fonts.full.then(() => field && field.rebuild());

  const minShow = 500 - (performance.now() - t0);
  if (minShow > 0) await sleep(minShow);
  await loader.finish();
  html.classList.remove('is-loading');
  html.classList.add('is-ready');

  if (location.hash.length > 1) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) setTimeout(() => scrollToEl(el, true), 50);
  }
}

boot().catch((e) => {
  console.error(e);
  html.classList.remove('is-loading');
  html.classList.add('is-ready', 'no-webgl');
  document.getElementById('loader')?.remove();
});
