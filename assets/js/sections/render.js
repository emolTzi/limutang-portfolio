/* render.js — 把 content.js 渲染成页面结构
   每个章节一个函数，按 content.sections 顺序拼接。想新增章节：
   1) content.js 的 sections 里加一项（id / label / latin / gl）
   2) 在下方 RENDERERS 里加同名渲染函数
   组件函数（head / linkBtn / badge / chips / gate…）可在任何章节复用。 */
import { splitHTML, scrubHTML } from '../fx/text.js';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n) => String(n).padStart(2, '0');
const isExt = (h) => /^(https?:)?\/\//.test(h);
const host = (h) => { try { return new URL(h, location.href).host.replace(/^www\./, ''); } catch { return ''; } };

/* ───────────── 组件 ───────────── */
export function head(s, title, lead = '') {
  return `<header class="sec-head" data-reveal>
    <p class="sec-head__idx mono"><span>${s.n}</span><i></i><span>${esc(s.latin)}</span></p>
    <h2 class="sec-head__title"><span data-scramble>${esc(title)}</span></h2>
    ${lead ? `<p class="sec-head__lead">${lead}</p>` : ''}
  </header>`;
}

export function linkBtn({ label, href }) {
  if (!href) return `<span class="lbtn is-soon" aria-disabled="true"><span>${esc(label)}</span><em class="mono">即将上线</em></span>`;
  const ext = isExt(href);
  const mail = href.startsWith('mailto:');
  return `<a class="lbtn" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnetic data-cursor="${mail ? '写信' : ext ? '打开' : '前往'}"><span>${esc(label)}</span><i aria-hidden="true">${ext ? '↗' : href.startsWith('#') ? '↓' : '→'}</i></a>`;
}

export const badge = (b) => `<span class="badge badge--${b.tone}">${b.tone === 'live' ? '<i></i>' : ''}${esc(b.text)}</span>`;
export const chips = (items, cls = 'chips') => `<ul class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/* ───────────── 章节 ───────────── */
function hero(C, s) {
  const p = C.profile;
  return `<section class="hero" id="${s.id}" data-section>
    <h1 class="sr-only">${esc(p.name)} — ${esc(p.role)}</h1>
    <div class="hero__fallback" aria-hidden="true">${esc(p.name)}</div>
    <div class="hero__top">
      <p class="mono hero__kicker"><span class="hero__dot"></span>Portfolio · ${C.site.year}</p>
      <p class="mono hero__hint">移动鼠标拨动粒子 · 点击泛起涟漪</p>
      <p class="mono hero__kicker hero__kicker--r">${esc(p.nameLatin)}</p>
    </div>
    <div class="hero__bottom">
      <div class="hero__role">
        <p class="mono hero__intent">求职意向 / Job Intent</p>
        <h2 class="hero__title">${splitHTML(p.role)}</h2>
        <p class="hero__sub"><em class="latin">${esc(p.roleLatin)}</em><span class="hero__sep"></span>${esc(p.roleAlt)} · ${p.focus.map(esc).join(' · ')}</p>
      </div>
      <dl class="hero__meta">
        <div><dt class="mono">School</dt><dd>${esc(p.school)} · ${esc(p.college)}</dd></div>
        <div><dt class="mono">Major</dt><dd>${esc(p.major)} · ${esc(p.grade)}</dd></div>
        <div><dt class="mono">Based</dt><dd>${esc(p.city)} · UTC+8</dd></div>
      </dl>
    </div>
    <a class="hero__scroll" href="#about" data-cursor="向下"><span class="mono">Scroll</span><i></i></a>
  </section>`;
}

function about(C, s) {
  const sc = scrubHTML(C.about.statement);
  return `<section class="sec about" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '关于我')}
      <p class="statement" data-scrub style="--n:${sc.n}">${sc.html}</p>
      <div class="about__grid">
        <div class="about__text" data-reveal>
          ${C.about.body.map((t) => `<p>${esc(t)}</p>`).join('')}
          <p class="mono about__label">常用工具 / Daily drivers</p>
          ${chips(C.about.tools)}
        </div>
        <ul class="stats" data-reveal style="--d:.12s">${C.about.stats.map((st) => `
          <li class="stat" data-tilt="5">
            <span class="glare" aria-hidden="true"></span>
            <span class="stat__num latin" data-count="${st.value}" data-prefix="${esc(st.prefix)}" data-suffix="${esc(st.suffix)}">${esc(st.prefix)}0${esc(st.suffix)}</span>
            <span class="stat__label">${esc(st.label)}</span>
            <span class="stat__note mono">${esc(st.note)}</span>
          </li>`).join('')}
        </ul>
      </div>
    </div>
  </section>`;
}

function education(C, s) {
  return `<section class="sec edu" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '教育背景')}
      ${C.education.map((e) => `<div data-reveal>
        <article class="edu-card" data-tilt="3">
          <span class="glare" aria-hidden="true"></span>
          <div class="edu-card__year"><span class="latin">2026</span><span class="mono">${esc(e.period)} · ${esc(e.status)}</span></div>
          <div class="edu-card__main">
            <h3>${esc(e.school)}</h3>
            <p class="mono edu-card__latin">${esc(e.schoolLatin)} · School of Software</p>
            <p class="edu-card__major">${esc(e.college)} · ${esc(e.major)} · ${esc(e.degree)}</p>
          </div>
          <dl class="edu-card__list">${e.items.map((it) => `<div><dt class="mono">${esc(it.k)}</dt><dd>${esc(it.v)}</dd></div>`).join('')}</dl>
          <span class="badge badge--live edu-card__badge"><i></i>${esc(e.status)}</span>
        </article>
      </div>`).join('')}
    </div>
  </section>`;
}

/* —— 作品视觉：开发运营闭环 —— */
function pipelineSVG() {
  const nodes = [
    ['需求拆解', '本人 · 方案决策'], ['AI 开发', 'Codex · Claude Code'], ['自动化测试', 'JUnit · GameTest 3000+'],
    ['生产服运维', '翼龙面板 · Docker'], ['客户端分发', '阿里云 OSS'], ['社区反馈', 'AstrBot · NapCat'],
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
  return `<svg class="pipe" viewBox="-20 -10 440 420" role="img" aria-label="祈愿龙珠的开发运营闭环：需求拆解、AI 开发、自动化测试、生产服运维、客户端分发、社区反馈">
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
    ['c', '// 组织结构 · ORG'],
    ['h', `● 决策者 · ${esc(A.root.label)}`],
    ...A.lines.map((l, i) => ['n', `${i === A.lines.length - 1 ? '└─' : '├─'} 协调 bot · ${esc(l.name)}`]),
    ['s', `│   └─ ${dragon.roles.map(esc).join(' · ')}`],
    ['c', '// 行为规范 · PROTOCOL'],
    ...A.rules.map((r, i) => ['r', `[R.${pad(i + 1)}] ${esc(r.title)}`]),
    ['ok', `✓ ${esc(A.principle)}`],
  ];
  return `<div class="term" data-reveal>
    <div class="term__bar"><i></i><i></i><i></i><span class="mono">opc · ≈${A.total} bots</span></div>
    <div class="term__body mono">${lines.map(([k, t], i) => `<p class="term__l term__l--${k}" style="--i:${i}">${t}</p>`).join('')}<p class="term__l term__caret" style="--i:${lines.length}">▍</p></div>
  </div>`;
}

const VISUALS = { pipeline: () => pipelineSVG(), demos: (C) => demosGrid(C), terminal: (C) => terminal(C) };

function workPanel(w, C) {
  return `<article class="panel work" id="work-${w.id}">
    <span class="work__bgnum latin" aria-hidden="true">${w.index}</span>
    <div class="work__body">
      <p class="work__kicker mono"><span>${w.index}</span>${esc(w.kicker)}</p>
      <h3 class="work__title">${esc(w.title)}<span class="latin">${esc(w.titleLatin)}</span></h3>
      <div class="work__badges">${w.badges.map(badge).join('')}</div>
      <dl class="work__points">${w.points.map((pt) => `<div><dt>${esc(pt.k)}</dt><dd>${esc(pt.v)}</dd></div>`).join('')}</dl>
      ${chips(w.tags, 'tags')}
      <div class="work__links">${w.links.map(linkBtn).join('')}</div>
    </div>
    <div class="work__visual">${(VISUALS[w.visual] || (() => ''))(C)}</div>
  </article>`;
}

function works(C, s) {
  return `<section class="works" id="${s.id}" data-section>
    <div class="works__pin">
      <div class="works__track">
        <div class="panel works__intro">
          ${head(s, '项目经历', '三个方向，同一种方法：以 AI 驱动开发，把想法做成能上线、能迭代的产品。')}
          <ol class="works__index">${C.works.map((w) => `<li><a href="#work-${w.id}" data-work-jump="${w.id}"><span class="mono">${w.index}</span>${esc(w.title)}</a></li>`).join('')}</ol>
          <p class="works__hint mono" aria-hidden="true"><i></i>继续滚动 · 横向浏览</p>
        </div>
        ${C.works.map((w) => workPanel(w, C)).join('')}
      </div>
      <div class="works__progress" aria-hidden="true"><i></i></div>
    </div>
  </section>`;
}

function agents(C, s) {
  const A = C.agents;
  return `<section class="sec agents" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '智能体编队', `约 ${A.total} 个 AI bot 分三条业务线运转，各设协调 bot；${esc(A.principle)}，关键决策与不可逆操作由我审批。`)}
      <div class="agents__stage" data-reveal>
        <canvas class="agents__canvas" role="img" aria-label="多智能体组织拓扑（可拖拽、可点击）"></canvas>
        <ul class="agents__legend">${A.lines.map((l) => `<li style="--c:${l.color}"><i></i><span>${esc(l.name)}</span><em class="mono">${1 + l.roles.length + l.extra}</em></li>`).join('')}</ul>
        <div class="agents__count"><span class="latin">≈${A.total}</span><span class="mono">AI bots · ${A.lines.length} lines</span></div>
        <p class="agents__tip mono">拖拽节点 · 悬停查看汇报链路 · 点击协调 bot 下发任务</p>
        <div class="agents__card" data-agent-card hidden><b></b><span></span></div>
      </div>
      <ol class="rules">${A.rules.map((r, i) => `<li class="rule" data-reveal style="--d:${(i * 0.07).toFixed(2)}s"><span class="mono">R.${pad(i + 1)}</span><b>${esc(r.title)}</b><em class="latin">${esc(r.latin)}</em></li>`).join('')}</ol>
    </div>
  </section>`;
}

function contests(C, s) {
  return `<section class="sec contests" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '竞赛经历', `${C.contests.length} 项赛事同步推进中。`)}
      <ol class="contest-list">${C.contests.map((c) => `
        <li class="contest${c.work ? '' : ' contest--plain'}" data-reveal data-spot>
          <span class="contest__spot" aria-hidden="true"></span>
          <span class="contest__idx latin">${c.index}</span>
          <div class="contest__main">
            <p class="contest__track mono">${esc(c.track)}</p>
            <p class="contest__name">${esc(c.name)}</p>
            ${c.work ? `<h3 class="contest__work">${esc(c.work)}</h3>` : ''}
            ${c.desc ? `<p class="contest__desc">${esc(c.desc)}</p>` : ''}
            ${c.role ? `<p class="contest__role"><i></i>${esc(c.role)}</p>` : ''}
            ${c.tags.length ? chips(c.tags, 'tags') : ''}
          </div>
          <div class="contest__side"><span class="badge badge--live"><i></i>${esc(c.status)}</span>${c.href ? linkBtn({ label: '查看作品', href: c.href }) : ''}</div>
        </li>`).join('')}
      </ol>
    </div>
  </section>`;
}

function stack(C, s) {
  const G = C.skills.groups;
  return `<section class="sec stack" id="${s.id}" data-section>
    <div class="wrap">${head(s, '专业技能')}</div>
    <div class="marquees" aria-hidden="true">${C.skills.marquee.map((row, i) => `
      <div class="marquee${i % 2 ? ' marquee--alt' : ''}" data-marquee="${i % 2 ? -1 : 1}">
        <div class="marquee__track">${[...row, ...row].map((t) => `<span class="marquee__item">${esc(t)}</span><span class="marquee__sep">✦</span>`).join('')}</div>
      </div>`).join('')}
    </div>
    <div class="wrap">
      <div class="stack-grid">${G.map((g, i) => `
        <div class="skill-wrap" data-reveal style="--d:${(i * 0.07).toFixed(2)}s">
          <article class="skill" data-tilt="4">
            <span class="glare" aria-hidden="true"></span>
            <span class="skill__idx mono">${pad(i + 1)} / ${pad(G.length)}</span>
            <h3>${esc(g.title)}</h3>
            <p class="skill__latin latin">${esc(g.latin)}</p>
            ${g.desc ? `<p class="skill__desc">${esc(g.desc)}</p>` : ''}
            ${chips(g.items)}
          </article>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

export function gate(g, i, preview = '') {
  const soon = !g.href, ext = isExt(g.href);
  const tag = soon ? 'div' : 'a';
  const attrs = soon
    ? 'aria-disabled="true"'
    : `href="${esc(g.href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-cursor="${ext ? '打开' : '进入'}"`;
  const where = soon ? '即将上线 · Coming soon' : esc(ext ? host(g.href) : g.href.replace(/\.html$/, ''));
  return `<div class="gate-wrap${g.feature ? ' is-feature' : ''}" data-reveal style="--d:${((i % 3) * 0.07).toFixed(2)}s">
    <${tag} class="gate${soon ? ' is-soon' : ''}" ${attrs} data-tilt="5">
      <span class="glare" aria-hidden="true"></span>
      <span class="gate__ring" aria-hidden="true"></span>
      <span class="gate__top"><span class="gate__kind mono">${esc(g.kind)}</span><span class="gate__no mono">${pad(i + 1)}</span></span>
      ${preview}
      <span class="gate__title">${esc(g.title)}</span>
      <span class="gate__desc">${esc(g.desc)}</span>
      <span class="gate__foot mono"><span>${where}</span><span class="gate__arrow" aria-hidden="true">${soon ? '◌' : ext ? '↗' : '→'}</span></span>
    </${tag}>
  </div>`;
}

/* 主打入口卡片里的活体缩略图（取数字教材的前三个演示） */
function featurePreview(C) {
  return `<span class="gate__demos" aria-hidden="true">${C.textbook.demos.filter((d) => ['poiseuille', 'doppler', 'shm'].includes(d.id)).map((d) => `
    <span class="gate__demo"><canvas data-demo="${d.id}"></canvas><span class="mono">${esc(d.latin)}</span></span>`).join('')}</span>`;
}

function portal(C, s) {
  return `<section class="sec portal" id="${s.id}" data-section>
    <div class="wrap">
      ${head(s, '传送门', '通往更多作品与内容的入口。尚未上线的入口已经预留，填入地址即可点亮。')}
      <div class="gates">${C.portal.map((g, i) => gate(g, i, g.feature ? featurePreview(C) : '')).join('')}</div>
    </div>
  </section>`;
}

function contact(C, s) {
  const p = C.profile;
  return `<section class="sec contact" id="${s.id}" data-section>
    <div class="wrap contact__wrap">
      <p class="mono contact__kicker">${s.n} — ${esc(s.latin)}</p>
      <h2 class="contact__title is-split" data-reveal><span class="line">${splitHTML('一起把想法，')}</span><span class="line">${splitHTML('做成能上线的产品。', 6)}</span></h2>
      <button class="contact__mail latin" type="button" data-copy="${esc(p.email)}" data-cursor="复制">${esc(p.email)}<span class="contact__line" aria-hidden="true"></span></button>
      <div class="contact__links">
        ${linkBtn({ label: '发送邮件', href: 'mailto:' + p.email })}
        ${linkBtn({ label: 'B 站主页', href: p.links.bilibili })}
        ${p.links.github ? linkBtn({ label: 'GitHub', href: p.links.github }) : ''}
      </div>
    </div>
    <footer class="footer mono">
      <span>© ${C.site.year} ${esc(p.name)}</span>
      <span class="footer__mid">Zero-dependency · WebGL2 · Built with AI</span>
      <a href="#hero" data-cursor="顶部">Back to top ↑</a>
    </footer>
  </section>`;
}

const RENDERERS = { hero, about, education, works, agents, contests, stack, portal, contact };

export function renderApp(root, C) {
  root.innerHTML = C.sections.map((sec, i) => {
    const fn = RENDERERS[sec.id];
    return fn ? fn(C, { ...sec, n: pad(i) }) : '';
  }).join('');
}
