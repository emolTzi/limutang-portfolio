/* console.js — moltoken（摩尔词元）命令控制台（Ctrl/⌘ + K 或 / 打开） */
import { scroll, scrollToEl } from '../core/scroll.js';
import { copyText } from './chrome.js';

const STOP_KEY = 'tzi.particles.stopped';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* noop */ } },
};

export function initConsole(initialC, api) {
  let C = initialC;
  const root = document.getElementById('console');
  const out = document.getElementById('consoleOut');
  const form = document.getElementById('consoleForm');
  const input = document.getElementById('consoleInput');
  const history = [];
  let hIdx = 0, greeted = false;

  if (store.get(STOP_KEY) === '1' && api.field) api.field.freeze(true);

  const print = (lines, cls = '') => {
    [].concat(lines).forEach((l) => {
      const p = document.createElement('p');
      p.className = cls;
      p.textContent = l;
      out.appendChild(p);
    });
    out.scrollTop = out.scrollHeight;
  };

  const CMD = {
    help: () => C.ui.console.help(C.sections.map((s) => s.id), api.field ? api.field.names : []),
    whoami: () => {
      const P = C.profile;
      return C.lang === 'zh'
        ? [
            `${C.site.brand}（${C.site.brandZh}）— AI 与数字产品定制 OPC`,
            `创始人：${P.name}（${P.nameZh} / ${P.handle}）`,
            `定位：${P.tagline}`,
            `方向：${P.focus.join(' / ')}`,
          ]
        : [
            `${C.site.brand} — AI & Digital Product Customization OPC`,
            `Founder: ${P.name} (${P.handle})`,
            `Focus: ${P.focus.join(' / ')}`,
            `Mission: ${P.tagline}`,
          ];
    },
    works: () => C.works.map((w) => `[${w.index}] ${w.title} (${w.titleLatin}) — ${w.kicker}`),
    services: () => C.services.items.map((s) => `[${s.index}] ${s.title} — ${s.deliverable}`),
    about: () => {
      close();
      location.href = 'pages/about.html';
      return '→ pages/about.html';
    },
    bots: () => [
      `≈${C.agents.total} AI agents · ${C.agents.lines.map((l) => l.name).join(' / ')}`,
      `${C.agents.principle}`,
      ...C.agents.rules.map((r, i) => `R.${String(i + 1).padStart(2, '0')} ${r.title}`),
    ],
    skills: () => C.aboutPage.stackGroups.map((g) => `${g.title}: ${g.items.join(', ')}`),
    lang: (arg) => {
      const next = (arg || '').trim().toLowerCase();
      if (next !== 'zh' && next !== 'en') return C.ui.console.langUsage;
      if (api.setLang) api.setLang(next);
      return C.ui.console.langChanged(next);
    },
    contact: () => {
      const P = C.profile;
      return [
        `Status  ${P.availability}`,
        `Email   ${P.email}`,
        `GitHub  ${P.links.github}`,
        `Bilibili ${P.links.bilibili}`,
      ];
    },
    copy: async () => ((await copyText(C.profile.email)) ? C.ui.console.copyOk(C.profile.email) : C.ui.console.copyFail),
    goto: (arg) => {
      const ids = C.sections.map((s) => s.id);
      const id = ids.find((i) => i === arg) || C.sections.find((s) => s.label.toLowerCase() === (arg || '').toLowerCase())?.id;
      if (!id) return C.ui.console.unknownSec(arg);
      close();
      setTimeout(() => scrollToEl(document.getElementById(id)), 120);
      return `→ ${id}`;
    },
    shape: (arg) => {
      if (!api.field) return C.ui.console.noWebgl;
      if (!arg || arg === 'auto') { api.setOverride(null); return C.ui.console.shapeAuto; }
      if (!api.field.names.includes(arg)) return C.ui.console.shapeUnknown(arg);
      api.setOverride(arg);
      return C.ui.console.shapeSet(arg);
    },
    ripple: () => { api.field && api.field.shock(window.innerWidth / 2, window.innerHeight / 2); return C.ui.console.ripple; },
    stop: () => { api.field && api.field.freeze(true); store.set(STOP_KEY, '1'); return C.ui.console.stop; },
    start: () => { api.field && api.field.freeze(false); store.set(STOP_KEY, null); return C.ui.console.start; },
    sudo: () => C.ui.console.sudo,
    clear: () => { out.innerHTML = ''; return null; },
    exit: () => { close(); return null; },
  };
  CMD.projects = CMD.works;
  CMD.email = CMD.contact;

  async function run(raw) {
    const line = raw.trim();
    if (!line) return;
    print(`❯ ${line}`, 'cmd');
    history.push(line);
    hIdx = history.length;
    const [name, ...rest] = line.split(/\s+/);
    const fn = CMD[name.toLowerCase()];
    if (!fn) { print(C.ui.console.unknown(name), 'err'); return; }
    const res = await fn(rest.join(' '));
    if (res != null) print(res, 'ok');
  }

  function open() {
    if (!root.hidden) return;
    root.hidden = false;
    scroll.locked = true;
    document.documentElement.classList.add('console-open');
    requestAnimationFrame(() => root.classList.add('is-open'));
    if (!greeted) {
      greeted = true;
      print(C.ui.console.greeting(C), 'dim');
    }
    setTimeout(() => input.focus(), 60);
  }

  function close() {
    if (root.hidden) return;
    root.classList.remove('is-open');
    scroll.locked = false;
    document.documentElement.classList.remove('console-open');
    setTimeout(() => { root.hidden = true; }, 320);
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hIdx > 0) { hIdx--; input.value = history[hIdx]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; e.preventDefault(); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const m = Object.keys(CMD).filter((k) => k.startsWith(input.value.trim()));
      if (m.length === 1) input.value = m[0] + ' ';
      else if (m.length > 1) print(m.join('  '), 'dim');
    }
  });
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  document.getElementById('consoleBtn')?.addEventListener('click', open);
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); root.hidden ? open() : close(); }
    else if (e.key === '/' && !typing && root.hidden) { e.preventDefault(); open(); }
    else if (e.key === 'Escape') close();
  });

  return {
    open,
    close,
    updateContent(nextC) {
      C = nextC;
      input.placeholder = C.ui.console.placeholder;
    },
  };
}
