/* pointer.js — 统一的指针状态（位置 / 归一化坐标 / 平滑速度 / 空闲时长） */
import { onFrame } from './loop.js';

export const pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  nx: 0, ny: 0,
  vx: 0, vy: 0, speed: 0,
  down: false,
  inside: false,
  idle: 99,
  type: 'mouse',
};

let ax = 0, ay = 0, seen = false;

function move(e) {
  if (seen) { ax += e.clientX - pointer.x; ay += e.clientY - pointer.y; }
  seen = true;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.type = e.pointerType || 'mouse';
  pointer.inside = pointer.type === 'mouse' ? true : pointer.down;
  pointer.idle = 0;
}

addEventListener('pointermove', move, { passive: true });
addEventListener('pointerdown', (e) => { pointer.down = true; move(e); }, { passive: true });
addEventListener('pointerup', () => { pointer.down = false; if (pointer.type !== 'mouse') pointer.inside = false; });
addEventListener('pointercancel', () => { pointer.down = false; pointer.inside = false; });
document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) pointer.inside = false; });
addEventListener('blur', () => { pointer.inside = false; });

onFrame((t, dt) => {
  const k = 1 - Math.exp(-dt * 14);
  pointer.vx += (ax / dt - pointer.vx) * k;
  pointer.vy += (ay / dt - pointer.vy) * k;
  ax = ay = 0;
  if (!Number.isFinite(pointer.vx) || !Number.isFinite(pointer.vy)) pointer.vx = pointer.vy = 0;
  pointer.speed = Math.hypot(pointer.vx, pointer.vy);
  pointer.nx = (pointer.x / window.innerWidth) * 2 - 1;
  pointer.ny = (pointer.y / window.innerHeight) * 2 - 1;
  pointer.idle += dt;
}, -100);
