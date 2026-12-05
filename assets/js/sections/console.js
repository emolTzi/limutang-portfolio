/* console.js — 智能体控制台（Ctrl/⌘ + K 或 / 打开）
   查询工作室档案、切换章节、手动调度 WebGL 粒子形态；
   stop / start 跨重启持久生效，致敬 OPC 行为规范。 */
import { scroll, scrollToEl } from '../core/scroll.js';
import { copyText } from './chrome.js';

const STOP_KEY = 'tzi.particles.stopped';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* noop */ } },
};

export function initConsole(C, api) {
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

  const ids = C.sections.map((s) => s.id);
  const P = C.profile;
  const CMD = {
    help: () => [
      'help                 查看全部指令',
      'whoami               关于 Tzi（emolTzi）',
      'services | works     商业服务 / 精选作品',
      'bots | lab           多智能体编队 / 实验室',
      'skills               技术栈矩阵',
      'contact | copy       合作联系 / 复制邮箱',
      `goto <章节>          ${ids.join(' / ')}`,
      `shape <形状|auto>    ${(api.field ? api.field.names : []).join(' / ')}`,
      'ripple               释放粒子涟漪',
      'stop | start         冻结 / 恢复粒子（跨重启有效）',
      'clear | exit',
    ],
    whoami: () => [
      `${P.name}（${P.nameZh} / ${P.handle}）· ${P.role}`,
      `${P.tagline}`,
      `方向：${P.focus.join(' / ')}`,
      `坐标：${P.school}${P.college} · ${P.major} · ${P.city}`,
    ],
    services: () => C.about.services.map((s) => `[${s.index}] ${s.title} — ${s.deliverable}`),
    works: () => C.works.map((w) => `[${w.index}] ${w.title}（${w.titleLatin}）— ${w.kicker}`),
    bots: () => [
      `≈${C.agents.total} 个 AI bot · ${C.agents.lines.map((l) => l.name).join(' / ')}`,
      `原则：${C.agents.principle}`,
      ...C.agents.rules.map((r, i) => `R.${String(i + 1).padStart(2, '0')} ${r.title}`),
    ],
    lab: () => C.lab.prototypes.map((c) => `[${c.index}] ${c.work} · ${c.badge}（${c.status}）`),
    skills: () => C.lab.stackGroups.map((g) => `${g.title}：${g.items.join('、')}`),
    contact: () => [
      `状态  ${P.availability}`,
      `邮箱  ${P.email}`,
      `GitHub ${P.links.github}`,
      `B 站  ${P.links.bilibili}`,
    ],
    copy: async () => ((await copyText(P.email)) ? `已复制 ${P.email}` : '复制失败'),
    goto: (arg) => {
      const id = ids.find((i) => i === arg) || C.sections.find((s) => s.label === arg)?.id;
      if (!id) return `未知章节：${arg || '(空)'}`;
      close();
      setTimeout(() => scrollToEl(document.getElementById(id)), 120);
      return `→ ${id}`;
    },
    shape: (arg) => {
      if (!api.field) return '当前设备未启用 WebGL 粒子。';
      if (!arg || arg === 'auto') { api.setOverride(null); return '粒子控制权已交还滚动编排。'; }
      if (!api.field.names.includes(arg)) return `未知形状：${arg}`;
      api.setOverride(arg);
      return `粒子正在消散并重聚为 ${arg}（滚动至下一章节或执行 shape auto 恢复）`;
    },
    ripple: () => { api.field && api.field.shock(window.innerWidth / 2, window.innerHeight / 2); return '~ 涟漪已释放'; },
    stop: () => { api.field && api.field.freeze(true); store.set(STOP_KEY, '1'); return '已停止：粒子冻结。指令跨重启有效，输入 start 恢复。'; },
    start: () => { api.field && api.field.freeze(false); store.set(STOP_KEY, null); return '已恢复：粒子继续运行。'; },
    sudo: () => '权限拒绝：不可逆操作须由 Tzi 人工批准。',
    clear: () => { out.innerHTML = ''; return null; },
    exit: () => { close(); return null; },
  };
  CMD.projects = CMD.works;
  CMD.contests = CMD.lab;
  CMD.email = CMD.contact;

  async function run(raw) {
    const line = raw.trim();
    if (!line) return;
    print(`❯ ${line}`, 'cmd');
    history.push(line);
    hIdx = history.length;
    const [name, ...rest] = line.split(/\s+/);
    const fn = CMD[name.toLowerCase()];
    if (!fn) { print(`未知指令：${name}，输入 help 查看全部指令`, 'err'); return; }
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
      print([`emolTzi@studio · ${P.name} 命令控制台`, '输入 help 查看指令；Esc 关闭。'], 'dim');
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

  return { open, close };
}
