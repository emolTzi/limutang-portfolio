/* render.js — 把 content.js 渲染成商业编辑风页面结构
   节奏：深曜石 Hero → 暖象牙编辑带（关于与商业服务）→ 建筑感黑曜石（精选作品）
        → 深岩灰（多智能体编队）→ 暖象牙编辑带（R&D 实验室与技术矩阵）→ 深曜石（入口与合作） */
import { splitHTML, scrubHTML } from '../fx/text.js';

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

export function linkBtn({ label, href, variant = '' }) {
  if (!href) return `<span class="lbtn is-soon" aria-disabled="true"><span>${esc(label)}</span><em class="mono">即将上线</em></span>`;
  const ext = isExt(href);
  const mail = href.startsWith('mailto:');
  const cls = variant ? `lbtn lbtn--${variant}` : 'lbtn';
  return `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnetic data-cursor="${mail ? '写信' : ext ? '打开' : '前往'}"><span>${esc(label)}</span><i aria-hidden="true">${ext ? '↗' : href.startsWith('#') ? '↓' : '→'}</i></a>`;
}

export const badge = (b) => `<span class="badge badge--${b.tone}">${b.tone === 'live' ? '<i></i>' : ''}${esc(b.text)}</span>`;
export const chips = (items, cls = 'chips') => `<ul class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/* ───────────── 00 Hero ───────────── */
function hero(C, s) {
  const p = C.profile;
  return `<section class="hero" id="${s.id}" data-section>
    <h1 class="sr-only">${esc(p.name)} — ${esc(p.role)}</h1>
    <div class="hero__fallback" aria-hidden="true">${esc(p.name)}</div>
    <div class="hero__top">
      <p class="mono hero__kicker"><span class="hero__dot"></span>${esc(C.site.brand)} Studio · ${C.site.year}</p>
      <p class="mono hero__hint">移动指针拨动粒子 · 点击泛起涟漪</p>
      <p class="mono hero__kicker hero__kicker--r">ID / ${esc(p.handle)}</p>
    </div>
    <div class="hero__bottom">
      <div class="hero__role">
        <p class="hero__avail mono"><span class="live-dot"></span>${esc(p.availability)}</p>
        <h2 class="hero__title">${splitHTML(p.role)}</h2>
        <p class="hero__tagline">${esc(p.tagline)}</p>
        <div class="hero__cta">
          ${linkBtn({ label: '预约商业合作', href: '#contact', variant: 'primary' })}
          ${linkBtn({ label: '查看精选作品', href: '#works' })}
        </div>
      </div>
      <dl class="hero__meta">
        <div><dt class="mono">Identity</dt><dd>${esc(p.name)} · ${esc(p.nameZh)} · ${esc(p.handle)}</dd></div>
        <div><dt class="mono">Focus</dt><dd>${p.focus.slice(0, 2).map(esc).join(' / ')}</dd></div>
        <div><dt class="mono">Base</dt><dd>${esc(p.city)} · UTC+8</dd></div>
      </dl>
    </div>
    <a class="hero__scroll" href="#about" data-cursor="向下"><span class="mono">Scroll</span><i></i></a>
  </section>`;
}

/* ───────────── 01 About & Commercial Services（暖象牙编辑带） ───────────── */
function about(C, s) {
  const sc = scrubHTML(C.about.statement);
  return `<section class="sec sec--light about" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '关于与商业服务', '不堆砌概念与中间层，直接以 AI 工程系统交付具备商业闭环的数字产品。')}
      <p class="statement" data-scrub style="--n:${sc.n}">${sc.html}</p>
      <div class="about__grid">
        <div class="about__text" data-reveal>
          ${C.about.body.map((t) => `<p>${esc(t)}</p>`).join('')}
          <p class="mono about__label">核心驱动栈 / Core Drivers</p>
          ${chips(C.about.tools)}
        </div>
        <ul class="stats" data-reveal style="--d:.1s">${C.about.stats.map((st) => `
          <li class="stat">
            <span class="stat__num latin" data-count="${st.value}" data-prefix="${esc(st.prefix)}" data-suffix="${esc(st.suffix)}">${esc(st.prefix)}${st.value}${esc(st.suffix)}</span>
            <span class="stat__label">${esc(st.label)}</span>
            <span class="stat__note mono">${esc(st.note)}</span>
          </li>`).join('')}
        </ul>
      </div>

      <div class="services" data-reveal>
        <div class="services__head">
          <p class="mono services__kicker">Commercial Capabilities · 商业服务范围</p>
          <a class="services__cta mono" href="#contact">咨询排期与报价 →</a>
        </div>
        <div class="services__grid">${C.about.services.map((sv) => `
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
      </div>
    </div>
  </section>`;
}

/* ───────────── 作品视觉组件 ───────────── */
function pipelineSVG() {
  const nodes = [
    ['需求拆解', 'Tzi · 架构决策'], ['AI 研发', 'Codex · Claude Code'], ['测试门禁', 'JUnit · GameTest 3000+'],
    ['生产运维', '翼龙面板 · Docker'], ['增量分发', '阿里云 OSS'], ['社群增长', 'AstrBot · NapCat'],
  ];
  const cx = 200, cy = 200, R = 122;
  const g = nodes.map(([a, b], i) => {
    const ang = (-90 + i * 60) * (Math.PI / 180);
    const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
    const c = Math.cos(ang);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    const lx = x + (anchor === 'start' ? 16 : anchor === 'end' ? -16 : 0);
    const ly = y + (anchor === 'middle' ? (Math.sin(ang) < 0 ? -26 : 30) : -2);
    return `<g class="pipe__node" style="--k:${i}">
      <circle class="pipe__halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>
      <circle class="pipe__dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5"/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}"><tspan class="t1">${a}</tspan><tspan class="t2" x="${lx.toFixed(1)}" dy="15">${b}</tspan></text>
    </g>`;
  }).join('');
  const C2 = 2 * Math.PI * R;
  const tail = (len, op) => `<circle class="pipe__tail" cx="200" cy="200" r="${R}" stroke-dasharray="${len} ${C2}" transform="rotate(${(-90 - (len / R) * (180 / Math.PI)).toFixed(2)} 200 200)" style="opacity:${op}"/>`;
  return `<svg class="pipe" viewBox="-80 -16 560 432" role="img" aria-label="祈愿龙珠全链路商业闭环">
    <circle class="pipe__orbit" cx="200" cy="200" r="${R}"/>
    <circle class="pipe__orbit pipe__orbit--dash" cx="200" cy="200" r="${R + 30}"/>
    <circle class="pipe__orbit pipe__orbit--dash" cx="200" cy="200" r="${R - 42}"/>
    <g class="pipe__spin">${tail(80, 0.18)}${tail(44, 0.4)}${tail(16, 0.85)}<circle class="pipe__packet" cx="200" cy="${200 - R}" r="4.5"/></g>
    ${g}
    <text class="pipe__ver" x="200" y="198" text-anchor="middle">qy0.1.4</text>
    <text class="pipe__cap" x="200" y="222" text-anchor="middle">持续迭代 · 已盈利</text>
  </svg>`;
}

function demosGrid(C) {
  return `<div class="demos">${C.textbook.demos.map((d) => `
    <a class="demo" href="pages/textbook.html#${d.id}" data-cursor="查看">
      <canvas data-demo="${d.id}" aria-hidden="true"></canvas>
      <span class="demo__t">${esc(d.title)}</span>
      <span class="demo__m mono">${esc(d.dims)}</span>
    </a>`).join('')}</div>`;
}

function terminal(C) {
  const A = C.agents;
  const dragon = A.lines[0];
  const lines = [
    ['c', '// 组织结构 · ORG TOPOLOGY'],
    ['h', `● 决策中心 · ${esc(A.root.label)}（${esc(A.root.sub)}）`],
    ...A.lines.map((l, i) => ['n', `${i === A.lines.length - 1 ? '└─' : '├─'} 协调中枢 · ${esc(l.name)}`]),
    ['s', `│   └─ ${dragon.roles.map(esc).join(' · ')}`],
    ['c', '// 治理协议 · GOVERNANCE'],
    ...A.rules.map((r, i) => ['r', `[R.${pad(i + 1)}] ${esc(r.title)}`]),
    ['ok', `✓ ${esc(A.principle)}`],
  ];
  return `<div class="term" data-reveal>
    <div class="term__bar"><i></i><i></i><i></i><span class="mono">tzi-opc · ≈${A.total} agents</span></div>
    <div class="term__body mono">${lines.map(([k, t], i) => `<p class="term__l term__l--${k}" style="--i:${i}">${t}</p>`).join('')}<p class="term__l term__caret" style="--i:${lines.length}">▍</p></div>
  </div>`;
}

const VISUALS = { pipeline: () => pipelineSVG(), demos: (C) => demosGrid(C), terminal: (C) => terminal(C) };

/* ───────────── 02 Works（自然垂直阅读的商业案例陈列，取消劫持式横滚） ───────────── */
function works(C, s) {
  return `<section class="sec sec--dark works" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '精选商业案例', '经过真实生产环境与商业变现检验的代表项目——从代码到营收的完整工程交付。')}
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
            <div class="work__links">${w.links.map((l) => linkBtn(l)).join('')}</div>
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

/* ───────────── 03 Agents（深岩灰交互指挥台） ───────────── */
function agents(C, s) {
  const A = C.agents;
  return `<section class="sec sec--slate agents" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '多智能体编队', `约 ${A.total} 个 AI 智能体按三条业务线分权运转；${esc(A.principle)}，核心架构决策与不可逆高危操作由 ${esc(A.root.label)} 亲自审批。`)}
      <div class="agents__stage" data-reveal>
        <canvas class="agents__canvas" role="img" aria-label="多智能体组织拓扑（可拖拽、可点击）"></canvas>
        <ul class="agents__legend">${A.lines.map((l) => `<li style="--c:${l.color}"><i></i><span>${esc(l.name)}</span><em class="mono">${1 + l.roles.length + l.extra}</em></li>`).join('')}</ul>
        <div class="agents__count"><span class="latin">≈${A.total}</span><span class="mono">AI Agents · ${A.lines.length} Lines</span></div>
        <p class="agents__tip mono">拖拽节点 · 悬停查看汇报链 · 点击协调中枢下发指令脉冲</p>
        <div class="agents__card" data-agent-card hidden><b></b><span></span></div>
      </div>
      <ol class="rules">${A.rules.map((r, i) => `<li class="rule" data-reveal style="--d:${(i * 0.06).toFixed(2)}s"><span class="mono">R.${pad(i + 1)}</span><b>${esc(r.title)}</b><em class="latin">${esc(r.latin)}</em></li>`).join('')}</ol>
    </div>
  </section>`;
}

/* ───────────── 04 R&D Lab & Tech Matrix（暖象牙编辑带） ───────────── */
function lab(C, s) {
  const L = C.lab;
  return `<section class="sec sec--light lab" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '实验室与技术矩阵', '围绕空间交互、AI 穿戴设备与系统工程的持续研发探索，持续将前沿原型转化为可用产品。')}
      <div class="lab__grid">${L.prototypes.map((c, i) => `
        <article class="lab-card" data-reveal style="--d:${(i * 0.07).toFixed(2)}s">
          <div class="lab-card__top">
            <span class="lab-card__idx latin">${c.index}</span>
            <span class="badge badge--live-light"><i></i>${esc(c.status)}</span>
          </div>
          <p class="lab-card__badge mono">${esc(c.badge)}</p>
          <p class="lab-card__track mono">${esc(c.track)}</p>
          <h3 class="lab-card__title">${esc(c.work)}</h3>
          <p class="lab-card__desc">${esc(c.desc)}</p>
          <p class="lab-card__role">${esc(c.role)}</p>
          ${c.tags.length ? chips(c.tags, 'tags tags--light') : ''}
          ${c.href ? `<div class="lab-card__link">${linkBtn({ label: '体验原型', href: c.href })}</div>` : ''}
        </article>`).join('')}
      </div>

      <div class="matrix" data-reveal>
        <div class="matrix__head">
          <p class="mono matrix__kicker">Technology Matrix · 工程能力图谱</p>
        </div>
        <div class="stack-grid">${L.stackGroups.map((g, i) => `
          <article class="skill">
            <span class="skill__idx mono">${pad(i + 1)} / ${pad(L.stackGroups.length)}</span>
            <h3>${esc(g.title)}</h3>
            <p class="skill__latin latin">${esc(g.latin)}</p>
            ${chips(g.items)}
          </article>`).join('')}
        </div>
      </div>

      <div class="credential" data-reveal>
        <span class="mono credential__tag">Background</span>
        <p class="credential__main"><strong>${esc(L.credential.school)}</strong><span class="latin">${esc(L.credential.schoolLatin)}</span></p>
        <p class="credential__sub mono">${esc(L.credential.detail)}</p>
      </div>
    </div>
  </section>`;
}

/* ───────────── 05 Portal（入口索引） ───────────── */
export function gate(g, i, preview = '') {
  const soon = !g.href, ext = isExt(g.href);
  const tag = soon ? 'div' : 'a';
  const attrs = soon
    ? 'aria-disabled="true"'
    : `href="${esc(g.href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-cursor="${ext ? '打开' : '进入'}"`;
  const where = soon ? '即将上线 · Coming soon' : esc(ext ? host(g.href) : g.href.replace(/\.html$/, ''));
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
    <span class="gate__demo"><canvas data-demo="${d.id}"></canvas><span class="mono">${esc(d.latin)}</span></span>`).join('')}</span>`;
}

function portal(C, s) {
  return `<section class="sec sec--dark portal" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '全站入口', '产品、开源代码、交互仿真合集与内容频道的统一索引。')}
      <div class="gates">${C.portal.map((g, i) => gate(g, i, g.feature ? featurePreview(C) : '')).join('')}</div>
    </div>
  </section>`;
}

/* ───────────── 06 Contact（商业合作收官） ───────────── */
function contact(C, s) {
  const p = C.profile;
  const ct = C.contact;
  return `<section class="sec sec--void contact" id="${s.id}" data-section>
    <div class="wrap contact__wrap">
      <p class="mono contact__kicker">${s.n} — ${esc(ct.kicker)}</p>
      <h2 class="contact__title is-split" data-reveal>
        ${ct.titleLines.map((line, i) => `<span class="line">${splitHTML(line, i * 10)}</span>`).join('')}
      </h2>
      <ul class="contact__scopes" data-reveal>${ct.scopes.map((sc) => `<li class="mono">${esc(sc)}</li>`).join('')}</ul>
      <button class="contact__mail latin" type="button" data-copy="${esc(p.email)}" data-cursor="复制邮箱">${esc(p.email)}<span class="contact__line" aria-hidden="true"></span></button>
      <p class="contact__note">${esc(ct.note)}</p>
      <div class="contact__links">
        ${linkBtn({ label: '发送合作邮件', href: 'mailto:' + p.email, variant: 'primary' })}
        ${linkBtn({ label: 'GitHub · ' + p.handle, href: p.links.github })}
        ${linkBtn({ label: 'B 站频道', href: p.links.bilibili })}
      </div>
    </div>
    <footer class="footer mono">
      <span>© ${C.site.year} ${esc(p.name)} · ${esc(p.handle)}</span>
      <span class="footer__mid">Multi-Agent Architecture · WebGL2 · Zero-dependency</span>
      <a href="#hero" data-cursor="顶部">Back to top ↑</a>
    </footer>
  </section>`;
}

const RENDERERS = { hero, about, works, agents, lab, portal, contact };

export function renderApp(root, C) {
  root.innerHTML = C.sections.map((sec, i) => {
    const fn = RENDERERS[sec.id];
    return fn ? fn(C, { ...sec, n: pad(i) }) : '';
  }).join('');
}
