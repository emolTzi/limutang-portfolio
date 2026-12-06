/* page.js — 子页面通用启动脚本（pages/about.html、pages/textbook.html 等） */
import * as C from './content.js';
import { env } from './core/env.js';
import { onFrame, start } from './core/loop.js';
import { pointer } from './core/pointer.js';
import { initScroll } from './core/scroll.js';
import { createParticleField } from './gl/particles.js';
import { defaultShapes } from './gl/shapes.js';
import { initCursor } from './fx/cursor.js';
import { initReveal, initScrub } from './fx/reveal.js';
import { scrubHTML } from './fx/text.js';
import { initMagnetic } from './fx/interact.js';
import { mountDemos } from './sections/demos.js';
import { initAgents } from './sections/agents.js';
import { esc, pad, linkBtn, chips, pipelineSVG, terminal } from './sections/render.js';

const PAGES = {
  about(root) {
    const P = C.profile;
    const A = C.aboutPage;
    const AG = C.agents;
    const sc = scrubHTML(A.statement);
    root.innerHTML = `
      <section class="sub-hero wrap" id="founder">
        <a class="sub-back mono" href="../index.html#works" data-cursor="返回">← 返回 moltoken 作品展示首页</a>
        <p class="mono sub-kicker" data-reveal>Founder &amp; Architecture · ${esc(C.site.brand)}（${esc(C.site.brandZh)}）</p>
        <h1 class="sub-title" data-reveal style="--d:.06s">
          OPC 运行原理与创始人 ${esc(P.name)}
          <span class="latin">${esc(P.roleLatin)}</span>
        </h1>
        <p class="statement sub-statement" data-scrub style="--n:${sc.n}">${sc.html}</p>

        <div class="about__grid">
          <div class="about__text" data-reveal>
            ${A.body.map((t) => `<p>${esc(t)}</p>`).join('')}
            <p class="mono about__label">核心驱动栈 / Core Drivers</p>
            ${chips(A.tools)}
          </div>
          <ul class="stats" data-reveal style="--d:.1s">${C.services.stats.map((st) => `
            <li class="stat">
              <span class="stat__num latin" data-count="${st.value}" data-prefix="${esc(st.prefix)}" data-suffix="${esc(st.suffix)}">${esc(st.prefix)}${st.value}${esc(st.suffix)}</span>
              <span class="stat__label">${esc(st.label)}</span>
              <span class="stat__note mono">${esc(st.note)}</span>
            </li>`).join('')}
          </ul>
        </div>

        <div class="credential" data-reveal>
          <span class="mono credential__tag">Founder Credential</span>
          <p class="credential__main"><strong>${esc(P.name)}（${esc(P.nameZh)} / ${esc(P.handle)}）· ${esc(A.credential.school)}</strong><span class="latin">${esc(A.credential.schoolLatin)}</span></p>
          <p class="credential__sub mono">${esc(A.credential.detail)}</p>
        </div>
      </section>

      <section class="sec wrap" id="opc">
        <header class="sec-head" data-reveal>
          <p class="sec-head__idx mono"><span>01</span><i></i><span>Multi-Agent OPC Topology</span></p>
          <h2 class="sec-head__title">约 ${AG.total} 个智能体的生产编队</h2>
          <p class="sec-head__lead">${esc(AG.principle)}；核心架构拍板、验收标准与高危不可逆操作由创始人 ${esc(AG.root.label)} 亲自审批。</p>
        </header>

        <div class="agents__stage" data-reveal>
          <canvas class="agents__canvas" role="img" aria-label="多智能体组织拓扑（可拖拽、可点击）"></canvas>
          <ul class="agents__legend">${AG.lines.map((l) => `<li style="--c:${l.color}"><i></i><span>${esc(l.name)}</span><em class="mono">${1 + l.roles.length + l.extra}</em></li>`).join('')}</ul>
          <div class="agents__count"><span class="latin">≈${AG.total}</span><span class="mono">AI Agents · ${AG.lines.length} Lines</span></div>
          <p class="agents__tip mono">拖拽节点 · 悬停查看汇报链 · 点击协调中枢下发指令脉冲</p>
          <div class="agents__card" data-agent-card hidden><b></b><span></span></div>
        </div>

        <ol class="rules">${AG.rules.map((r, i) => `<li class="rule" data-reveal style="--d:${(i * 0.06).toFixed(2)}s"><span class="mono">R.${pad(i + 1)}</span><b>${esc(r.title)}</b><em class="latin">${esc(r.latin)}</em></li>`).join('')}</ol>

        <div class="opc-dual" data-reveal>
          <div class="opc-dual__panel">
            <p class="mono opc-dual__label">组织与治理终端 · OPC Protocol</p>
            ${terminal(C)}
          </div>
          <div class="opc-dual__panel">
            <p class="mono opc-dual__label">商业闭环工程管线 · Delivery Loop</p>
            <div class="work__visual-box">${pipelineSVG()}</div>
          </div>
        </div>
      </section>

      <section class="sec wrap" id="stack">
        <header class="sec-head" data-reveal>
          <p class="sec-head__idx mono"><span>02</span><i></i><span>Technology Matrix</span></p>
          <h2 class="sec-head__title">工程与交付技术栈</h2>
          <p class="sec-head__lead">支撑 moltoken（摩尔词元）持续高密度交付定制数字产品的全栈工具链。</p>
        </header>
        <div class="stack-grid" data-reveal>${A.stackGroups.map((g, i) => `
          <article class="skill">
            <span class="skill__idx mono">${pad(i + 1)} / ${pad(A.stackGroups.length)}</span>
            <h3>${esc(g.title)}</h3>
            <p class="skill__latin latin">${esc(g.latin)}</p>
            ${chips(g.items)}
          </article>`).join('')}
        </div>
      </section>

      <footer class="footer mono sub-footer">
        <span>© ${C.site.year} ${esc(C.site.brand)} · ${esc(C.site.brandZh)}（${esc(P.name)} / ${esc(P.handle)}）</span>
        <span class="sub-footer__actions">
          ${linkBtn({ label: '查看首页作品展示', href: '../index.html#works' })}
          ${linkBtn({ label: '向 moltoken 下单定制', href: '../index.html#contact', variant: 'primary' })}
        </span>
      </footer>`;
  },

  textbook(root) {
    const T = C.textbook;
    root.innerHTML = `
      <section class="sub-hero wrap">
        <a class="sub-back mono" href="../index.html#works" data-cursor="返回">← 返回 moltoken 首页 · 作品展示</a>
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
        <span>© ${C.site.year} ${esc(C.site.brand)} · ${esc(C.site.brandZh)}（${esc(C.profile.name)} / ${esc(C.profile.handle)}）</span>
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
  initScrub();
  initMagnetic();
  mountDemos();
  const agentsStage = document.querySelector('.agents__stage');
  if (agentsStage) initAgents(agentsStage, C.agents);

  const shape = body.dataset.gl;
  const canvas = document.getElementById('stage');
  if (shape && canvas && !(env.reducedMotion && env.coarse)) {
    const small = env.coarse || window.innerWidth < 760;
    const field = createParticleField(canvas, { shapes: defaultShapes(), count: small ? 6144 : 10240, dprCap: small ? 1.25 : 1.5 });
    if (field) {
      field.setShape(shape, Number(body.dataset.glIntensity) || 0.45);
      onFrame((t, dt) => field.frame(dt, pointer), 10);
    }
  }
  html.classList.remove('is-loading');
  html.classList.add('is-ready');

  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) setTimeout(() => target.scrollIntoView({ block: 'center' }), 60);
}

boot();
