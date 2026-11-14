/* main.js — 启动编排
   渲染内容 → 启动循环与滚动 → 等字体（有上限）→ 建粒子场 → 挂载各交互模块 → 揭幕
   各模块互不依赖，只通过 core/（loop / pointer / scroll）共享状态。 */
import * as C from './content.js';
import { env } from './core/env.js';
import { onFrame, start } from './core/loop.js';
import { pointer } from './core/pointer.js';
import { initScroll, scrollToEl } from './core/scroll.js';
import { renderApp } from './sections/render.js';
import { createParticleField } from './gl/particles.js';
import { defaultShapes } from './gl/shapes.js';
import { initCursor } from './fx/cursor.js';
import { initReveal, initScrub } from './fx/reveal.js';
import { initMagnetic, initTilt, initSpot } from './fx/interact.js';
import { initScrambleHover } from './fx/text.js';
import { initMarquees } from './fx/marquee.js';
import { initHorizontal } from './sections/horizontal.js';
import { initAgents } from './sections/agents.js';
import { mountDemos } from './sections/demos.js';
import { initChrome } from './sections/chrome.js';
import { initConsole } from './sections/console.js';

const html = document.documentElement;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* 字体样式表异步加载（不阻塞首屏，国内网络下也不会卡住），这里等它最多 timeout 毫秒 */
function fontsReady(timeout) {
  const css = new Promise((res) => {
    if (window.__fontCSS) return res();
    document.addEventListener('fontcss', res, { once: true });
  });
  const faces = css.then(() => Promise.all([
    document.fonts.load('900 100px "Noto Serif SC"', '李牧唐你好'),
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
    shown += (target - shown) * (1 - Math.exp(-dt * 6));
    count.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    bar.style.transform = `scaleX(${shown.toFixed(4)})`;
  });
  return {
    set(p, label) { target = p; if (label) stepEl.textContent = label; },
    async finish() {
      target = 1;
      stepEl.textContent = 'ready';
      while (shown < 0.995) await sleep(30);
      off();
      el.classList.add('is-done');
      setTimeout(() => el.remove(), 1300);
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

  loader.set(0.2, 'fonts');
  const fonts = fontsReady(1600);
  await fonts.quick;

  loader.set(0.55, 'particles');
  await sleep(16);
  const small = env.coarse || window.innerWidth < 760;
  const field = env.reducedMotion && small ? null : createParticleField(document.getElementById('stage'), {
    shapes: defaultShapes(),
    count: small ? 8192 : 16384,
    dprCap: small ? 1.25 : 1.5,
    onLost: () => html.classList.add('no-webgl'),
  });
  if (!field) html.classList.add('no-webgl');
  window.__portfolio = { field, content: C }; // 调试入口：在 DevTools 里可直接操控粒子

  loader.set(0.85, 'interface');
  initCursor(document.getElementById('cursor'), document.getElementById('trail'));
  initReveal();
  initScrub();
  initMagnetic();
  initTilt();
  initSpot();
  initScrambleHover();
  initMarquees();
  initHorizontal(document.getElementById('works'));
  initAgents(document.querySelector('.agents__stage'), C.agents);
  mountDemos();

  /* —— 章节 → 粒子形状 / HUD —— */
  const secs = C.sections.map((s) => ({ ...s, el: document.getElementById(s.id) }));
  let active = -1, override = null, overrideAt = 0;
  const api = { field, setOverride(name) { override = name; overrideAt = active; if (name && field) field.setShape(name); } };
  initConsole(C, api);

  onFrame((t, dt) => {
    const mid = window.innerHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < secs.length; i++) if (secs[i].el.getBoundingClientRect().top <= mid) idx = i;
    if (idx !== active) {
      active = idx;
      chrome.setActive(idx);
      if (override && idx !== overrideAt) override = null;
    }
    if (field) {
      if (!override) field.setShape(secs[idx].gl.shape, secs[idx].gl.intensity);
      field.frame(dt, pointer);
    }
  }, 10);

  /* 点击空白处泛起涟漪 */
  addEventListener('pointerdown', (e) => {
    if (!field || e.button !== 0) return;
    if (e.target.closest('a, button, input, canvas.agents__canvas, .console, .demo, [data-tilt]')) return;
    field.shock(e.clientX, e.clientY);
  });

  /* 字体晚到：重新取样文字形状（粒子会平滑地重新落位） */
  fonts.full.then(() => field && field.rebuild());

  const minShow = 1100 - (performance.now() - t0);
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
