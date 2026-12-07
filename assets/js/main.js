/* main.js — 首页启动编排（支持 IP/地区自动切换中英文 + 手动即时切换）
   语言解析 → 渲染 moltoken 展示页 → 启动循环与滚动 → 建粒子场 → 挂载交互模块 → 揭幕 */
import { getContent } from './content.js';
import { resolveInitialLang, saveLang } from './i18n.js';
import { env } from './core/env.js';
import { onFrame, start } from './core/loop.js';
import { pointer } from './core/pointer.js';
import { initScroll, scrollToEl } from './core/scroll.js';
import { renderApp } from './sections/render.js';
import { createParticleField } from './gl/particles.js';
import { defaultShapes } from './gl/shapes.js';
import { initCursor } from './fx/cursor.js';
import { initReveal, initScrub } from './fx/reveal.js';
import { initMagnetic, initSpot } from './fx/interact.js';
import { initScrambleHover } from './fx/text.js';
import { mountDemos } from './sections/demos.js';
import { initChrome, toast } from './sections/chrome.js';
import { initConsole } from './sections/console.js';

const html = document.documentElement;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fontsReady(timeout) {
  const css = new Promise((res) => {
    if (window.__fontCSS) return res();
    document.addEventListener('fontcss', res, { once: true });
  });
  const faces = css.then(() => Promise.all([
    document.fonts.load('700 120px "Space Grotesk"', 'moltokenTzi'),
    document.fonts.load('700 64px "Noto Sans SC"', '摩尔词元工作室'),
    document.fonts.load('400 16px "Plus Jakarta Sans"', 'moltoken'),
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

function syncStaticChrome(C) {
  html.lang = C.htmlLang;
  document.title = C.site.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', C.site.description);

  const skip = document.querySelector('.skip');
  if (skip) skip.textContent = C.ui.skip;

  const loaderMeta = document.querySelector('.loader__meta span:first-child');
  if (loaderMeta) loaderMeta.textContent = C.ui.loaderMeta;

  const brand = document.querySelector('.topbar .brand');
  if (brand) brand.dataset.cursor = C.ui.cursor.top;
  const brandSub = document.querySelector('.brand__zh');
  if (brandSub) brandSub.textContent = C.site.brandSub;

  const navMap = {
    '[data-nav="works"]': C.ui.nav.works,
    '[data-nav="services"]': C.ui.nav.services,
    '[data-nav="portal"]': C.ui.nav.portal,
    '.topbar__nav a[href*="about.html"]': C.ui.nav.about,
  };
  for (const [sel, text] of Object.entries(navMap)) {
    const el = document.querySelector(sel);
    if (el) el.textContent = text;
  }
  const aboutLink = document.querySelector('.topbar__nav a[href*="about.html"]');
  if (aboutLink) aboutLink.dataset.cursor = C.ui.cursor.detail;

  const consoleBtn = document.getElementById('consoleBtn');
  if (consoleBtn) {
    consoleBtn.dataset.cursor = C.ui.cursor.console;
    const sp = consoleBtn.querySelector('span');
    if (sp) sp.textContent = C.ui.nav.console;
  }

  const pillBtn = document.querySelector('.topbar__actions .pill-btn');
  if (pillBtn) pillBtn.textContent = C.ui.nav.commission;

  const langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.textContent = C.ui.langBtn.label;
    langBtn.title = C.ui.langBtn.title;
    langBtn.setAttribute('aria-label', C.ui.langBtn.title);
    langBtn.dataset.lang = C.lang;
  }

  const consoleInput = document.getElementById('consoleInput');
  if (consoleInput) consoleInput.placeholder = C.ui.console.placeholder;
}

async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const t0 = performance.now();
  start();
  const loader = createLoader();
  loader.set(0.18, 'locale');

  const [fonts, langInfo] = await Promise.all([
    Promise.resolve(fontsReady(1100)),
    resolveInitialLang({ timeoutMs: 900 }),
  ]);

  let currentLang = langInfo.lang;
  let C = getContent(currentLang);
  const appRoot = document.getElementById('app');

  syncStaticChrome(C);
  renderApp(appRoot, C);
  initScroll();
  const chrome = initChrome(C);

  loader.set(0.35, 'fonts');
  await fonts.quick;

  loader.set(0.65, 'particles');
  await sleep(16);
  const small = env.coarse || window.innerWidth < 760;
  const field = env.reducedMotion && small ? null : createParticleField(document.getElementById('stage'), {
    shapes: defaultShapes(),
    count: small ? 8192 : 16384,
    dprCap: small ? 1.25 : 1.5,
    onLost: () => html.classList.add('no-webgl'),
  });
  if (!field) html.classList.add('no-webgl');

  let cleanups = [];
  function mountDynamic() {
    cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
    cleanups = [
      initReveal(),
      initScrub(),
      mountDemos(),
    ].filter((fn) => typeof fn === 'function');
    initMagnetic();
    initSpot();
    initScrambleHover();
  }

  loader.set(0.9, 'interface');
  initCursor(document.getElementById('cursor'));
  mountDynamic();

  /* —— 章节切换：每章自动调度对应 3D 粒子雕塑 —— */
  let secs = C.sections.map((s) => ({ ...s, el: document.getElementById(s.id) }));
  let active = -1, override = null, overrideAt = 0;

  function applyLang(nextLang, { silent = false } = {}) {
    if (nextLang !== 'zh' && nextLang !== 'en') return;
    if (nextLang === currentLang) return;
    currentLang = saveLang(nextLang);
    C = getContent(currentLang);
    syncStaticChrome(C);
    renderApp(appRoot, C);
    secs = C.sections.map((s) => ({ ...s, el: document.getElementById(s.id) }));
    chrome.updateContent(C);
    consoleApi.updateContent(C);
    mountDynamic();
    if (active >= 0) chrome.setActive(active);
    window.__portfolio = { field, content: C, lang: currentLang, setLang: applyLang };
    if (!silent) toast(C.ui.toast.langSwitched);
  }

  const api = {
    field,
    setLang: applyLang,
    setOverride(name) {
      override = name;
      overrideAt = active;
      if (name && field) {
        field.setShape(name, name === 'ambient' ? 0.25 : 0.85);
      }
    },
  };
  const consoleApi = initConsole(C, api);
  window.__portfolio = { field, content: C, lang: currentLang, setLang: applyLang, geo: langInfo };

  document.getElementById('langBtn')?.addEventListener('click', () => {
    applyLang(currentLang === 'zh' ? 'en' : 'zh');
  });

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
      if (!override) field.setShape(secs[idx].gl.shape, secs[idx].gl.intensity);
      field.frame(dt, pointer);
    }
  }, 10);

  /* 点击空白处泛起粒子涟漪 */
  addEventListener('pointerdown', (e) => {
    if (!field || e.button !== 0) return;
    if (e.target.closest('a, button, input, .console, .demo')) return;
    field.shock(e.clientX, e.clientY);
  });

  fonts.full.then(() => field && field.rebuild());

  const minShow = 450 - (performance.now() - t0);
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
