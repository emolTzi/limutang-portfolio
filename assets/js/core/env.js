/* env.js — 运行环境探测（只读快照） */
const mq = (q) => window.matchMedia(q).matches;

export const env = {
  reducedMotion: mq('(prefers-reduced-motion: reduce)'),
  coarse: mq('(pointer: coarse)'),
  get narrow() { return window.innerWidth < 900; },
};
