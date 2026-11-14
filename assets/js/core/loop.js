/* loop.js — 全站唯一的 requestAnimationFrame 循环
   所有动画通过 onFrame(fn, order) 订阅，order 越小越先执行。标签页隐藏时自动暂停。 */
const subs = [];
let raf = 0;
let last = 0;
export const clock = { time: 0, dt: 0, frame: 0 };

export function onFrame(fn, order = 0) {
  const s = { fn, order };
  subs.push(s);
  subs.sort((a, b) => a.order - b.order);
  return () => {
    const i = subs.indexOf(s);
    if (i > -1) subs.splice(i, 1);
  };
}

function tick(now) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(Math.max((now - (last || now - 16.7)) / 1000, 1 / 240), 1 / 20);
  last = now;
  clock.dt = dt;
  clock.time += dt;
  clock.frame++;
  const list = subs.slice();
  for (let i = 0; i < list.length; i++) list[i].fn(clock.time, dt);
}

export function start() {
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(tick);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
  } else start();
});
