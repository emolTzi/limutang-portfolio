/* chrome.js — 页面「外框」：章节导航轨、顶栏联动、滚动进度、实时时钟、复制、Toast */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { pad } from './render.js';

export function initChrome(initialC) {
  let C = initialC;
  const rail = document.getElementById('rail');
  const navLinks = [...document.querySelectorAll('.topbar__nav [data-nav]')];
  const thumb = document.getElementById('scrollThumb');
  const topbar = document.getElementById('topbar');
  const clock = document.getElementById('clock');
  let items = [];
  let activeIdx = 0;

  function renderRail() {
    rail.innerHTML = C.sections.map((s, i) => `<a href="#${s.id}" class="rail__item" data-cursor="${s.label}"><span class="rail__n mono">${pad(i)}</span><span class="rail__label">${s.label}</span></a>`).join('');
    items = [...rail.children];
    items.forEach((a, k) => a.classList.toggle('is-active', k === activeIdx));
  }

  let fmt = new Intl.DateTimeFormat(C.ui.clockLocale || 'zh-CN', {
    timeZone: C.profile.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const tickClock = () => { clock.textContent = `${C.profile.cityCode} ${fmt.format(new Date())}`; };
  renderRail();
  tickClock();
  setInterval(tickClock, 1000);

  let lastP = -1;
  onFrame(() => {
    const p = scroll.progress;
    if (Math.abs(p - lastP) > 1e-4) {
      lastP = p;
      thumb.style.transform = `scaleY(${p.toFixed(4)})`;
      topbar.classList.toggle('is-scrolled', scroll.y > 40);
    }
  });

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const ok = await copyText(b.dataset.copy);
    toast(ok ? C.ui.toast.copied(b.dataset.copy) : C.ui.toast.copyFail);
  });

  return {
    setActive(i) {
      activeIdx = i;
      const id = C.sections[i].id;
      items.forEach((a, k) => a.classList.toggle('is-active', k === i));
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
      document.documentElement.dataset.section = id;
    },
    updateContent(nextC) {
      C = nextC;
      fmt = new Intl.DateTimeFormat(C.ui.clockLocale || 'zh-CN', {
        timeZone: C.profile.timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      renderRail();
      tickClock();
    },
  };
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* noop */ }
    ta.remove();
    return ok;
  }
}

let toastTimer = 0;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}
