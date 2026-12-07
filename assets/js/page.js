/* page.js — 子页面通用启动脚本（pages/about.html、pages/textbook.html 等，支持双语与 IP 自动切换） */
import { getContent } from './content.js';
import { guessLangSync, resolveInitialLang, saveLang } from './i18n.js';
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
  about(root, C) {
    const P = C.profile;
    const A = C.aboutPage;
    const AG = C.agents;
    const U = C.ui.about;
    const sc = scrubHTML(A.statement);
    root.innerHTML = `
      <section class="sub-hero wrap" id="founder">
        <a class="sub-back mono" href="../index.html#works" data-cursor="${esc(C.ui.cursor.back)}">${esc(U.back)}</a>
        <p class="mono sub-kicker" data-reveal>Founder &amp; Architecture · ${esc(C.site.brand)} (${esc(C.site.brandZh)})</p>
        <h1 class="sub-title" data-reveal style="--d:.06s">
          ${esc(U.titlePrefix)}${esc(P.name)}
          <span class="latin">${esc(P.roleLatin)}</span>
        </h1>
        <p class="statement sub-statement" data-scrub style="--n:${sc.n}">${sc.html}</p>

        <div class="about__grid">
          <div class="about__text" data-reveal>
            ${A.body.map((t) => `<p>${esc(t)}</p>`).join('')}
            <p class="mono about__label">${esc(U.coreDrivers)}</p>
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
          <p class="credential__main"><strong>${esc(P.name)}${C.lang === 'zh' ? `（${esc(P.nameZh)} / ${esc(P.handle)}）` : ` (${esc(P.handle)})`} · ${esc(A.credential.school)}</strong><span class="latin">${esc(A.credential.schoolLatin)}</span></p>
          <p class="credential__sub mono">${esc(A.credential.detail)}</p>
        </div>
      </section>

      <section class="sec wrap" id="opc">
        <header class="sec-head" data-reveal>
          <p class="sec-head__idx mono"><span>01</span><i></i><span>Multi-Agent OPC Topology</span></p>
          <h2 class="sec-head__title">${esc(U.opcTitle(AG.total))}</h2>
          <p class="sec-head__lead">${esc(U.opcLead(AG.principle, AG.root.label))}</p>
        </header>

        <div class="agents__stage" data-reveal>
          <canvas class="agents__canvas" role="img" aria-label="${esc(U.canvasAria)}"></canvas>
          <ul class="agents__legend">${AG.lines.map((l) => `<li style="--c:${l.color}"><i></i><span>${esc(l.name)}</span><em class="mono">${1 + l.roles.length + l.extra}</em></li>`).join('')}</ul>
          <div class="agents__count"><span class="latin">≈${AG.total}</span><span class="mono">AI Agents · ${AG.lines.length} Lines</span></div>
          <p class="agents__tip mono">${esc(U.agentsTip)}</p>
          <div class="agents__card" data-agent-card hidden><b></b><span></span></div>
        </div>

        <ol class="rules">${AG.rules.map((r, i) => `<li class="rule" data-reveal style="--d:${(i * 0.06).toFixed(2)}s"><span class="mono">R.${pad(i + 1)}</span><b>${esc(r.title)}</b><em class="latin">${esc(r.latin)}</em></li>`).join('')}</ol>

        <div class="opc-dual" data-reveal>
          <div class="opc-dual__panel">
            <p class="mono opc-dual__label">${esc(U.termLabel)}</p>
            ${terminal(C)}
          </div>
          <div class="opc-dual__panel">
            <p class="mono opc-dual__label">${esc(U.loopLabel)}</p>
            <div class="work__visual-box">${pipelineSVG(C)}</div>
          </div>
        </div>
      </section>

      <section class="sec wrap" id="stack">
        <header class="sec-head" data-reveal>
          <p class="sec-head__idx mono"><span>02</span><i></i><span>Technology Matrix</span></p>
          <h2 class="sec-head__title">${esc(U.stackTitle)}</h2>
          <p class="sec-head__lead">${esc(U.stackLead)}</p>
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
        <span>© ${C.site.year} ${esc(C.site.brand)} · ${esc(C.site.brandZh)} (${esc(P.name)} / ${esc(P.handle)})</span>
        <span class="sub-footer__actions">
          ${linkBtn({ label: U.footerWorks, href: '../index.html#works' }, C.ui)}
          ${linkBtn({ label: U.footerOrder, href: '../index.html#contact', variant: 'primary' }, C.ui)}
        </span>
      </footer>`;
  },

  textbook(root, C) {
    const T = C.textbook;
    const U = C.ui.textbookUi;
    root.innerHTML = `
      <section class="sub-hero wrap">
        <div class="sub-hero__bar">
          <a class="sub-back mono" href="../index.html#works" data-cursor="${esc(C.ui.cursor.back)}">${esc(U.back)}</a>
          <button class="lang-btn mono" id="langBtn" type="button" data-magnetic title="${esc(C.ui.langBtn.title)}">${esc(C.ui.langBtn.label)}</button>
        </div>
        <p class="mono sub-kicker" data-reveal>${esc(T.org)} · ${esc(T.role)} · ${T.year}</p>
        <h1 class="sub-title" data-reveal style="--d:.08s">${esc(T.title)}<span class="latin">${esc(T.subtitle)}</span></h1>
        <p class="sub-lead" data-reveal style="--d:.16s">${esc(T.intro)}</p>
      </section>
      <section class="wrap sub-grid">
        ${T.demos.map((d, i) => {
          const tag = d.href ? 'a' : 'div';
          const attrs = d.href ? `href="${esc(d.href)}" data-cursor="${esc(C.ui.cursor.open)}"` : 'aria-disabled="true"';
          return `<div class="demo-card-wrap" id="${d.id}" data-reveal style="--d:${((i % 3) * 0.06).toFixed(2)}s">
            <${tag} class="demo-card${d.href ? '' : ' is-soon'}" ${attrs}>
              <span class="demo-card__top mono"><span>${pad(i + 1)} · ${esc(d.group)}</span><span>${esc(d.dims)}</span></span>
              <canvas data-demo="${d.id}" aria-hidden="true"></canvas>
              <span class="demo-card__title">${esc(d.title)}</span>
              <span class="demo-card__latin latin">${esc(d.latin)}</span>
              <span class="demo-card__foot mono"><span>${d.href ? esc(U.openDemo) : esc(U.soon)}</span><span>${d.href ? '→' : '◌'}</span></span>
            </${tag}>
          </div>`;
        }).join('')}
      </section>
      <footer class="footer mono sub-footer">
        <span>© ${C.site.year} ${esc(C.site.brand)} · ${esc(C.site.brandZh)} (${esc(C.profile.name)} / ${esc(C.profile.handle)})</span>
        <span>${linkBtn({ label: U.backHome, href: '../index.html' }, C.ui)}</span>
      </footer>`;
  },
};

function syncSubChrome(C, pageName) {
  const html = document.documentElement;
  html.lang = C.htmlLang;
  if (pageName === 'about') {
    document.title = C.site.aboutTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', C.site.aboutDescription);
  } else if (pageName === 'textbook') {
    document.title = C.site.textbookTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', C.site.textbookDescription);
  }

  const brand = document.querySelector('.topbar .brand');
  if (brand) brand.dataset.cursor = C.ui.cursor.home;
  const brandSub = document.querySelector('.brand__zh');
  if (brandSub) brandSub.textContent = C.site.brandSub;

  const navMap = {
    'a[href="../index.html#works"]': C.ui.nav.backHome,
    'a[href="#founder"]': C.ui.nav.founder,
    'a[href="#opc"]': C.ui.nav.opc,
    'a[href="#stack"]': C.ui.nav.stack,
  };
  for (const [sel, text] of Object.entries(navMap)) {
    const el = document.querySelector(`.topbar__nav ${sel}`);
    if (el) el.textContent = text;
  }
  const pill = document.querySelector('.topbar__actions .pill-btn');
  if (pill) pill.textContent = C.ui.nav.commission;

  const langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.textContent = C.ui.langBtn.label;
    langBtn.title = C.ui.langBtn.title;
    langBtn.setAttribute('aria-label', C.ui.langBtn.title);
  }
}

async function boot() {
  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById('app');
  const pageName = body.dataset.page;
  const render = PAGES[pageName];

  let currentLang = guessLangSync();
  let C = getContent(currentLang);
  let cleanups = [];

  function mountPage() {
    cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
    cleanups = [];
    syncSubChrome(C, pageName);
    if (render && root) render(root, C);
    cleanups.push(initReveal(), initScrub(), mountDemos());
    const agentsStage = document.querySelector('.agents__stage');
    if (agentsStage) cleanups.push(initAgents(agentsStage, C.agents, C.ui.agentsUi));
    initMagnetic();
    const btn = document.getElementById('langBtn');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => applyLang(currentLang === 'zh' ? 'en' : 'zh'));
    }
  }

  function applyLang(nextLang) {
    if (nextLang !== 'zh' && nextLang !== 'en') return;
    if (nextLang === currentLang) return;
    currentLang = saveLang(nextLang);
    C = getContent(currentLang);
    mountPage();
  }

  start();
  initScroll();
  initCursor(document.getElementById('cursor'));
  mountPage();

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

  // 若无手动覆盖或缓存，异步探测 IP 地区并在需要时自动切换语言
  resolveInitialLang({ timeoutMs: 1200 }).then((info) => {
    if (info.lang && info.lang !== currentLang) {
      currentLang = info.lang;
      C = getContent(currentLang);
      mountPage();
    }
  });
}

boot();
