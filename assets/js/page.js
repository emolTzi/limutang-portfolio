/* page.js — 子页面通用启动脚本
   用法：<body data-page="textbook" data-gl="ambient">，并引入本脚本。 */
import * as C from './content.js';
import { env } from './core/env.js';
import { onFrame, start } from './core/loop.js';
import { pointer } from './core/pointer.js';
import { initScroll } from './core/scroll.js';
import { createParticleField } from './gl/particles.js';
import { defaultShapes } from './gl/shapes.js';
import { initCursor } from './fx/cursor.js';
import { initReveal } from './fx/reveal.js';
import { initMagnetic } from './fx/interact.js';
import { mountDemos } from './sections/demos.js';
import { esc, pad, linkBtn } from './sections/render.js';

const PAGES = {
  textbook(root) {
    const T = C.textbook;
    root.innerHTML = `
      <section class="sub-hero wrap">
        <a class="sub-back mono" href="../index.html#portal" data-cursor="返回">← 返回主页 · 全站入口</a>
        <p class="mono sub-kicker" data-reveal>${esc(T.org)} · ${esc(T.role)} · ${T.year}</p>
        <h1 class="sub-title" data-reveal style="--d:.08s">${esc(T.title)}<span class="latin">${esc(T.subtitle)}</span></h1>
        <p class="sub-lead" data-reveal style="--d:.16s">${esc(T.intro)}</p>
      </section>
      <section class="wrap sub-grid">
        ${T.demos.map((d, i) => {
          const tag = d.href ? 'a' : 'div';
          const attrs = d.href ? `href="${esc(d.href)}" data-cursor="打开"` : 'aria-disabled="true"';
          return `<div class="demo-card-wrap" id="${d.id}" data-reveal style="--d:${((i % 3) * 0.06).toFixed(2)}s">
            <${tag} class="demo-card${d.href ? '' : ' is-soon'}" ${attrs}>
              <span class="demo-card__top mono"><span>${pad(i + 1)} · ${esc(d.group)}</span><span>${esc(d.dims)}</span></span>
              <canvas data-demo="${d.id}" aria-hidden="true"></canvas>
              <span class="demo-card__title">${esc(d.title)}</span>
              <span class="demo-card__latin latin">${esc(d.latin)}</span>
              <span class="demo-card__foot mono"><span>${d.href ? '打开演示' : '即将上线 · Coming soon'}</span><span>${d.href ? '→' : '◌'}</span></span>
            </${tag}>
          </div>`;
        }).join('')}
      </section>
      <footer class="footer mono sub-footer">
        <span>© ${C.site.year} ${esc(C.profile.name)} · ${esc(C.profile.handle)}</span>
        <span>${linkBtn({ label: '回到主页', href: '../index.html' })}</span>
      </footer>`;
  },
};

async function boot() {
  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById('app');
  const render = PAGES[body.dataset.page];
  if (render && root) render(root);
  start();
  initScroll();
  initCursor(document.getElementById('cursor'));
  initReveal();
  initMagnetic();
  mountDemos();

  const shape = body.dataset.gl;
  const canvas = document.getElementById('stage');
  if (shape && canvas && !(env.reducedMotion && env.coarse)) {
    const small = env.coarse || window.innerWidth < 760;
    const field = createParticleField(canvas, { shapes: defaultShapes(), count: small ? 6144 : 10240, dprCap: small ? 1.25 : 1.5 });
    if (field) {
      field.setShape(shape, Number(body.dataset.glIntensity) || 0.25);
      onFrame((t, dt) => field.frame(dt, pointer), 10);
    }
  }
  html.classList.remove('is-loading');
  html.classList.add('is-ready');

  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) setTimeout(() => target.scrollIntoView({ block: 'center' }), 60);
}

boot();
