/* render.js — moltoken（摩尔词元）首页展示渲染器（支持中英双语）
   结构：moltoken Hero → 精选定制作品 → 定制服务与交付指标 → 公司概览（引导至 pages/about.html）→ 全站入口 → 合作下单 */
import { splitHTML } from '../fx/text.js';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n) => String(n).padStart(2, '0');
const isExt = (h) => /^(https?:)?\/\//.test(h);
const host = (h) => { try { return new URL(h, location.href).host.replace(/^www\./, ''); } catch { return ''; } };

/* ───────────── 精简线性矢量图标（不使用 emoji） ───────────── */
const ICONS = {
  agents: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M12 7.5v3.5m0 0-5.5 4.8m5.5-4.8 5.5 4.8"/></svg>`,
  product: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8.5 14l2 2 4-4"/></svg>`,
  webgl: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/></svg>`,
  infra: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><circle cx="7" cy="7" r=".8" fill="currentColor"/><circle cx="7" cy="17" r=".8" fill="currentColor"/></svg>`,
};

/* ───────────── 通用组件 ───────────── */
export function head(s, title, lead = '') {
  return `<header class="sec-head" data-reveal>
    <p class="sec-head__idx mono"><span>${s.n}</span><i></i><span>${esc(s.latin)}</span></p>
    <h2 class="sec-head__title"><span data-scramble>${esc(title)}</span></h2>
    ${lead ? `<p class="sec-head__lead">${esc(lead)}</p>` : ''}
  </header>`;
}

export function linkBtn({ label, href, variant = '' }, ui = {}) {
  const cur = ui.cursor || {};
  const soonText = ui.soonBadge || '即将上线';
  if (!href) return `<span class="lbtn is-soon" aria-disabled="true"><span>${esc(label)}</span><em class="mono">${esc(soonText)}</em></span>`;
  const ext = isExt(href);
  const mail = href.startsWith('mailto:');
  const cls = variant ? `lbtn lbtn--${variant}` : 'lbtn';
  const cursorLabel = mail ? (cur.mail || '写信') : ext ? (cur.open || '打开') : (cur.go || '前往');
  return `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnetic data-cursor="${esc(cursorLabel)}"><span>${esc(label)}</span><i aria-hidden="true">${ext ? '↗' : href.startsWith('#') ? '↓' : '→'}</i></a>`;
}

export const badge = (b) => `<span class="badge badge--${b.tone}">${b.tone === 'live' ? '<i></i>' : ''}${esc(b.text)}</span>`;
export const chips = (items, cls = 'chips') => `<ul class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/* ───────────── 00 Hero（moltoken 品牌首屏） ───────────── */
function hero(C, s) {
  const p = C.profile;
  const h = C.ui.hero;
  const cur = C.ui.cursor;
  return `<section class="hero" id="${s.id}" data-section>
    <h1 class="sr-only">${esc(h.srTitle)}</h1>
    <div class="hero__fallback" aria-hidden="true">${esc(C.site.brand)}</div>
    <div class="hero__top">
      <p class="mono hero__kicker"><span class="hero__dot"></span>${esc(C.site.brand)} · ${esc(C.site.brandZh)} · ${C.site.year}</p>
      <p class="mono hero__hint">${esc(h.hint)}</p>
      <p class="mono hero__kicker hero__kicker--r">${esc(h.kickerRight)}</p>
    </div>
    <div class="hero__bottom">
      <div class="hero__role">
        <p class="hero__avail mono"><span class="live-dot"></span>${esc(p.availability)}</p>
        <h2 class="hero__title">${splitHTML(h.title)}</h2>
        <p class="hero__tagline">${esc(p.tagline)}</p>
        <div class="hero__cta">
          ${linkBtn({ label: h.ctaPrimary, href: '#works', variant: 'primary' }, C.ui)}
          ${linkBtn({ label: h.ctaSecondary, href: 'pages/about.html' }, C.ui)}
        </div>
      </div>
      <dl class="hero__meta">
        <div><dt class="mono">${esc(h.metaCompany)}</dt><dd>${esc(C.site.brand)} · ${esc(C.site.brandZh)}</dd></div>
        <div><dt class="mono">${esc(h.metaCapabilities)}</dt><dd>${p.focus.slice(0, 2).map(esc).join(' / ')}</dd></div>
        <div><dt class="mono">${esc(h.metaFounder)}</dt><dd>${C.lang === 'zh' ? `${esc(p.name)}（${esc(p.nameZh)} / ${esc(p.handle)}）` : `${esc(p.name)} (${esc(p.handle)})`}</dd></div>
      </dl>
    </div>
    <a class="hero__scroll" href="#works" data-cursor="${esc(cur.works)}"><span class="mono">${esc(h.scrollLabel)}</span><i></i></a>
  </section>`;
}

/* ───────────── 作品视觉组件（亦供 pages/about.html 复用） ───────────── */
export function pipelineSVG(C) {
  const pip = C?.ui?.pipeline || {
    aria: '祈愿龙珠全链路商业闭环',
    nodes: [
      ['需求拆解', 'Tzi · 架构决策'], ['AI 研发', 'Codex · Claude Code'], ['测试门禁', 'JUnit · GameTest 3000+'],
      ['生产运维', '翼龙面板 · Docker'], ['增量分发', '阿里云 OSS'], ['社群增长', 'AstrBot · NapCat'],
    ],
    cap: '持续迭代 · 已盈利',
  };
  const cx = 200, cy = 200, R = 122;
  const g = pip.nodes.map(([a, b], i) => {
    const ang = (-90 + i * 60) * (Math.PI / 180);
    const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
    const c = Math.cos(ang);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    const lx = x + (anchor === 'start' ? 16 : anchor === 'end' ? -16 : 0);
    const ly = y + (anchor === 'middle' ? (Math.sin(ang) < 0 ? -26 : 30) : -2);
    return `<g class="pipe__node" style="--k:${i}">
      <circle class="pipe__halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>
      <circle class="pipe__dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5"/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}"><tspan class="t1">${esc(a)}</tspan><tspan class="t2" x="${lx.toFixed(1)}" dy="15">${esc(b)}</tspan></text>
    </g>`;
  }).join('');
  const C2 = 2 * Math.PI * R;
  const tail = (len, op) => `<circle class="pipe__tail" cx="200" cy="200" r="${R}" stroke-dasharray="${len} ${C2}" transform="rotate(${(-90 - (len / R) * (180 / Math.PI)).toFixed(2)} 200 200)" style="opacity:${op}"/>`;
  return `<svg class="pipe" viewBox="-80 -16 560 432" role="img" aria-label="${esc(pip.aria)}">
    <circle class="pipe__orbit" cx="200" cy="200" r="${R}"/>
    <circle class="pipe__orbit pipe__orbit--dash" cx="200" cy="200" r="${R + 30}"/>
    <circle class="pipe__orbit pipe__orbit--dash" cx="200" cy="200" r="${R - 42}"/>
    <g class="pipe__spin">${tail(80, 0.18)}${tail(44, 0.4)}${tail(16, 0.85)}<circle class="pipe__packet" cx="200" cy="${200 - R}" r="4.5"/></g>
    ${g}
    <text class="pipe__ver" x="200" y="198" text-anchor="middle">qy0.1.4</text>
    <text class="pipe__cap" x="200" y="222" text-anchor="middle">${esc(pip.cap)}</text>
  </svg>`;
}

export function demosGrid(C) {
  const view = C.ui.cursor.view;
  return `<div class="demos">${C.textbook.demos.map((d) => `
    <a class="demo" href="pages/textbook.html#${d.id}" data-cursor="${esc(view)}">
      <canvas data-demo="${d.id}" aria-hidden="true"></canvas>
      <span class="demo__t">${esc(d.title)}</span>
      <span class="demo__m mono">${esc(d.dims)}</span>
    </a>`).join('')}</div>`;
}

export function cosmosSVG() {
  return `<svg class="cosmos" viewBox="0 0 420 320" role="img" aria-label="Genesis Epoch: Physical Constants &amp; Civilization Evolution">
    <defs>
      <radialGradient id="cosmosCore" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f7cd8d" stop-opacity="0.95"/>
        <stop offset="55%" stop-color="#e9a84f" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#e9a84f" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="210" cy="160" r="88" fill="url(#cosmosCore)"/>
    <ellipse class="cosmos__ring" cx="210" cy="160" rx="154" ry="52" transform="rotate(-14 210 160)"/>
    <ellipse class="cosmos__ring cosmos__ring--dash" cx="210" cy="160" rx="116" ry="38" transform="rotate(18 210 160)"/>
    <ellipse class="cosmos__ring" cx="210" cy="160" rx="74" ry="26" transform="rotate(-4 210 160)"/>
    <circle cx="210" cy="160" r="10" fill="#ece6da"/>
    <circle class="cosmos__sat" cx="356" cy="126" r="4.5"/>
    <circle class="cosmos__sat cosmos__sat--cyan" cx="110" cy="196" r="4"/>
    <circle class="cosmos__sat" cx="272" cy="144" r="3"/>
    <text class="cosmos__txt" x="210" y="34" text-anchor="middle">KNOWLEDGE AS PERMISSION · CONSTANTS → LIFE → CIVILIZATION</text>
    <text class="cosmos__ver" x="210" y="294" text-anchor="middle">Genesis Epoch · Deterministic Engine + LLM Guide</text>
  </svg>`;
}

export function terminal(C) {
  const A = C.agents;
  const T = C.ui.terminal;
  const dragon = A.lines[0];
  const lines = [
    ['c', T.orgComment],
    ['h', `${T.hubPrefix}${esc(A.root.label)} (${esc(A.root.sub)})`],
    ...A.lines.map((l, i) => ['n', `${i === A.lines.length - 1 ? '└─' : '├─'} ${T.coordPrefix}${esc(l.name)}`]),
    ['s', `│   └─ ${dragon.roles.map(esc).join(' · ')}`],
    ['c', T.govComment],
    ...A.rules.map((r, i) => ['r', `[R.${pad(i + 1)}] ${esc(r.title)}`]),
    ['ok', `✓ ${esc(A.principle)}`],
  ];
  return `<div class="term" data-reveal>
    <div class="term__bar"><i></i><i></i><i></i><span class="mono">moltoken-opc · ≈${A.total} agents</span></div>
    <div class="term__body mono">${lines.map(([k, t], i) => `<p class="term__l term__l--${k}" style="--i:${i}">${t}</p>`).join('')}<p class="term__l term__caret" style="--i:${lines.length}">▍</p></div>
  </div>`;
}

const VISUALS = { pipeline: (C) => pipelineSVG(C), demos: (C) => demosGrid(C), cosmos: () => cosmosSVG(), terminal: (C) => terminal(C) };

/* ───────────── 01 Works（产品作品陈列，放在首屏紧随其后） ───────────── */
function works(C, s) {
  const wh = C.ui.worksHead;
  return `<section class="sec works" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, wh.title, wh.lead)}
      <div class="works__list">${C.works.map((w, idx) => `
        <article class="work-case${idx % 2 ? ' work-case--alt' : ''}" id="work-${w.id}" data-reveal>
          <div class="work__body">
            <div class="work__meta-row">
              <p class="work__kicker mono"><span>${w.index}</span>${esc(w.kicker)}</p>
              <div class="work__badges">${w.badges.map(badge).join('')}</div>
            </div>
            <h3 class="work__title">${esc(w.title)}<span class="latin">${esc(w.titleLatin)}</span></h3>
            <dl class="work__points">${w.points.map((pt) => `<div><dt>${esc(pt.k)}</dt><dd>${esc(pt.v)}</dd></div>`).join('')}</dl>
            ${chips(w.tags, 'tags')}
            <div class="work__links">${w.links.map((l) => linkBtn(l, C.ui)).join('')}</div>
          </div>
          <div class="work__visual-box">
            <span class="work__bgnum latin" aria-hidden="true">${w.index}</span>
            <div class="work__visual">${(VISUALS[w.visual] || (() => ''))(C)}</div>
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

/* ───────────── 02 Services（商业定制能力与交付指标） ───────────── */
function services(C, s) {
  const S = C.services;
  return `<section class="sec services-sec" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, C.ui.servicesHead.title, S.lead)}
      <div class="services__grid" data-reveal>${S.items.map((sv) => `
        <article class="service-card">
          <div class="service-card__top">
            <span class="service-card__icon">${ICONS[sv.icon] || ''}</span>
            <span class="service-card__idx mono">${sv.index}</span>
          </div>
          <h3 class="service-card__title">${esc(sv.title)}</h3>
          <p class="service-card__latin latin">${esc(sv.latin)}</p>
          <p class="service-card__desc">${esc(sv.desc)}</p>
          <p class="service-card__foot mono">${esc(sv.deliverable)}</p>
        </article>`).join('')}
      </div>
      <ul class="stats stats--row" data-reveal style="--d:.1s">${S.stats.map((st) => `
        <li class="stat">
          <span class="stat__num latin" data-count="${st.value}" data-prefix="${esc(st.prefix)}" data-suffix="${esc(st.suffix)}">${esc(st.prefix)}${st.value}${esc(st.suffix)}</span>
          <span class="stat__label">${esc(st.label)}</span>
          <span class="stat__note mono">${esc(st.note)}</span>
        </li>`).join('')}
      </ul>
    </div>
  </section>`;
}

/* ───────────── 03 Company（公司概览 → 引导深入了解 OPC 原理与创始人 Tzi） ───────────── */
function company(C, s) {
  const M = C.company;
  const ch = C.ui.companyHead;
  const aside = C.ui.companyAside;
  return `<section class="sec company-sec" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, ch.title, ch.lead)}
      <article class="company-gateway" data-reveal>
        <div class="company-gateway__main">
          <p class="mono company-gateway__tag">${esc(M.name)} · ${esc(M.nameZh)} · One-Person Company</p>
          <h3 class="company-gateway__title">${esc(M.headline)}</h3>
          <p class="company-gateway__desc">${esc(M.summary)}</p>
          <ul class="company-gateway__list">${M.highlights.map((h) => `<li><i></i><span>${esc(h)}</span></li>`).join('')}</ul>
          <div class="company-gateway__actions">
            ${linkBtn({ label: M.ctaLabel, href: M.ctaHref, variant: 'primary' }, C.ui)}
            ${linkBtn({ label: aside.directBtn, href: '#contact' }, C.ui)}
          </div>
        </div>
        <div class="company-gateway__aside">
          <div class="company-gateway__card">
            <span class="mono">${esc(aside.tag)}</span>
            <strong>${esc(C.profile.name)}${C.lang === 'zh' ? ` · ${esc(C.profile.nameZh)}` : ''}</strong>
            <span class="mono">ID / ${esc(C.profile.handle)}</span>
            <p>${esc(aside.desc)}</p>
            <a class="company-gateway__link mono" href="${esc(M.ctaHref)}">pages/about.html →</a>
          </div>
        </div>
      </article>
    </div>
  </section>`;
}

/* ───────────── 04 Portal（入口索引） ───────────── */
export function gate(g, i, preview = '', ui = {}) {
  const soon = !g.href, ext = isExt(g.href);
  const tag = soon ? 'div' : 'a';
  const cur = ui.cursor || {};
  const attrs = soon
    ? 'aria-disabled="true"'
    : `href="${esc(g.href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-cursor="${esc(ext ? (cur.open || '打开') : (cur.enter || '进入'))}"`;
  const where = soon ? (ui.soonGate || '即将上线 · Coming soon') : esc(ext ? host(g.href) : g.href.replace(/\.html$/, ''));
  return `<div class="gate-wrap${g.feature ? ' is-feature' : ''}" data-reveal style="--d:${((i % 3) * 0.06).toFixed(2)}s">
    <${tag} class="gate${soon ? ' is-soon' : ''}" ${attrs} data-spot>
      <span class="gate__top"><span class="gate__kind mono">${esc(g.kind)}</span><span class="gate__no mono">${pad(i + 1)}</span></span>
      ${preview}
      <span class="gate__title">${esc(g.title)}</span>
      <span class="gate__desc">${esc(g.desc)}</span>
      <span class="gate__foot mono"><span>${where}</span><span class="gate__arrow" aria-hidden="true">${soon ? '◌' : ext ? '↗' : '→'}</span></span>
    </${tag}>
  </div>`;
}

function featurePreview(C) {
  return `<span class="gate__demos" aria-hidden="true">${C.textbook.demos.filter((d) => ['poiseuille', 'doppler', 'shm'].includes(d.id)).map((d) => `
    <span class="gate__demo"><canvas data-demo="${d.id}"></canvas><span class="mono">${esc(C.lang === 'zh' ? d.latin : d.title)}</span></span>`).join('')}</span>`;
}

function portal(C, s) {
  const ph = C.ui.portalHead;
  return `<section class="sec portal" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, ph.title, ph.lead)}
      <div class="gates">${C.portal.map((g, i) => gate(g, i, g.feature ? featurePreview(C) : '', C.ui)).join('')}</div>
    </div>
  </section>`;
}

/* ───────────── 05 Contact（商业合作收官） ───────────── */
function contact(C, s) {
  const p = C.profile;
  const ct = C.contact;
  const cu = C.ui.contactUi;
  const cur = C.ui.cursor;
  return `<section class="sec sec--contact contact" id="${s.id}" data-section>
    <div class="wrap contact__wrap">
      <p class="mono contact__kicker">${s.n} — ${esc(ct.kicker)}</p>
      <h2 class="contact__title is-split" data-reveal>
        ${ct.titleLines.map((line, i) => `<span class="line">${splitHTML(line, i * 10)}</span>`).join('')}
      </h2>
      <ul class="contact__scopes" data-reveal>${ct.scopes.map((sc) => `<li class="mono">${esc(sc)}</li>`).join('')}</ul>
      <button class="contact__mail latin" type="button" data-copy="${esc(p.email)}" data-cursor="${esc(cur.copyEmail)}">${esc(p.email)}<span class="contact__line" aria-hidden="true"></span></button>
      <p class="contact__note">${esc(ct.note)}</p>
      <div class="contact__links">
        ${linkBtn({ label: cu.sendMail, href: 'mailto:' + p.email, variant: 'primary' }, C.ui)}
        ${linkBtn({ label: cu.aboutBtn, href: 'pages/about.html' }, C.ui)}
        ${linkBtn({ label: 'GitHub · ' + p.handle, href: p.links.github }, C.ui)}
        ${linkBtn({ label: cu.bilibiliBtn, href: p.links.bilibili }, C.ui)}
      </div>
    </div>
    <footer class="footer mono">
      <span>© ${C.site.year} ${esc(C.site.brand)} · ${esc(C.site.brandZh)} (Founder: ${esc(p.name)} / ${esc(p.handle)})</span>
      <span class="footer__mid">AI &amp; Digital Product Customization OPC</span>
      <a href="#hero" data-cursor="${esc(cur.top)}">${esc(cu.backTop)}</a>
    </footer>
  </section>`;
}

const RENDERERS = { hero, works, services, company, portal, contact };

export function renderApp(root, C) {
  root.innerHTML = C.sections.map((sec, i) => {
    const fn = RENDERERS[sec.id];
    return fn ? fn(C, { ...sec, n: pad(i) }) : '';
  }).join('');
}
