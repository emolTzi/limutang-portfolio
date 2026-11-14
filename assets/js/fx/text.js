/* text.js — 文字特效
   splitHTML  : 逐字拆分（配合 CSS 做错峰升起）
   scrubHTML  : 逐字拆分 + 序号，配合 [data-scrub] 随滚动逐字点亮；**…** 高亮
   scramble   : 解码式乱码揭示（中文用汉字乱码，拉丁字母用符号乱码，避免排版跳动） */
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function splitHTML(text, start = 0) {
  let i = start;
  return [...text].map((ch) => (ch === ' ' ? ' ' : `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`)).join('');
}

export function scrubHTML(text) {
  let i = 0;
  const html = text.split('**').map((seg, k) => {
    const inner = [...seg].map((ch) => (ch === ' ' ? ' ' : `<span class="c" style="--i:${i++}">${esc(ch)}</span>`)).join('');
    return k % 2 ? `<em>${inner}</em>` : inner;
  }).join('');
  return { html, n: i };
}

const CJK = '数据智能体协作渲染粒子网络模型调度测试部署迭代上线汇报决策编排审批';
const LAT = '!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
const isCJK = (ch) => /[㐀-鿿＀-￯　-〿]/.test(ch);

export function scramble(el, duration = 900) {
  if (!el) return;
  const final = el.dataset.text ?? el.textContent;
  el.dataset.text = final;
  const chars = [...final];
  const when = chars.map((_, i) => (i / chars.length) * 0.65 * duration + Math.random() * 0.35 * duration);
  const t0 = performance.now();
  cancelAnimationFrame(el._scr);
  let lastSwap = 0;
  const tick = (now) => {
    const t = now - t0;
    if (now - lastSwap > 45) {
      lastSwap = now;
      el.textContent = chars.map((ch, i) => {
        if (t >= when[i] || ch === ' ' || ch === '·') return ch;
        const pool = isCJK(ch) ? CJK : LAT;
        return pool[(Math.random() * pool.length) | 0];
      }).join('');
    }
    if (t < duration + 60) el._scr = requestAnimationFrame(tick);
    else el.textContent = final;
  };
  el._scr = requestAnimationFrame(tick);
}

export function initScrambleHover(root = document) {
  root.querySelectorAll('[data-scramble-hover]').forEach((el) => {
    el.addEventListener('pointerenter', () => scramble(el, 600));
  });
}
