/* particles.js — 原生 WebGL2 粒子场（零依赖）
   ┌ GPU 模拟：Transform Feedback 双缓冲（位置 / 速度 ping-pong），CPU 不碰粒子数据
   ├ 形状纹理：所有形状预先烘焙进一张 RGBA32F 纹理，顶点着色器用 gl_VertexID 取目标点
   ├ 柔和策略：临界阻尼弹簧 + 运动粒子自动变淡 + 形变期间多数粒子隐去 + 无拖影累积
   └ 自适应画质：前 2 秒帧率偏低时自动降低 DPR

   用法：
     const field = createParticleField(canvas, { shapes: defaultShapes() });
     field.setShape('sphere', 0.6);  field.shock(x, y);  field.frame(dt, pointer);
*/
import { SIM_VS, SIM_FS, DRAW_VS, DRAW_FS, QUAD_VS, BG_FS, TEX_W } from './glsl.js';
import { perspective, lookAt, euler3, DEG } from './math.js';

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function program(gl, vs, fs, varyings) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  if (varyings) gl.transformFeedbackVaryings(p, varyings, gl.SEPARATE_ATTRIBS);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

export function createParticleField(canvas, opts = {}) {
  const { shapes = [], count = 16384, dprCap = 1.5, fov = 35, camZ = 10, onLost } = opts;
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  } catch { /* noop */ }
  if (!gl || !shapes.length) return null;

  const N = Math.ceil(count / TEX_W) * TEX_W;
  const ROWS = N / TEX_W;
  let sim, draw, bg;
  try {
    sim = program(gl, SIM_VS, SIM_FS, ['vPos', 'vVel']);
    draw = program(gl, DRAW_VS, DRAW_FS);
    bg = program(gl, QUAD_VS, BG_FS);
  } catch (e) {
    console.warn('[particles] shader error:', e);
    return null;
  }

  /* —— 初始状态：粒子散布在大范围空间，静止，由弹簧缓缓聚拢成首个形状 —— */
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 13;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
    rnd[i * 4] = Math.random();
    rnd[i * 4 + 1] = Math.random();
    rnd[i * 4 + 2] = Math.random();
    rnd[i * 4 + 3] = Math.pow(Math.random(), 2.2);
  }
  const mkBuf = (data, usage) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    return b;
  };
  const posB = [mkBuf(pos, gl.DYNAMIC_COPY), mkBuf(pos, gl.DYNAMIC_COPY)];
  const velB = [mkBuf(vel, gl.DYNAMIC_COPY), mkBuf(vel, gl.DYNAMIC_COPY)];
  const rndB = mkBuf(rnd, gl.STATIC_DRAW);

  const vao = [0, 1].map((i) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    [[posB[i], 0, 3], [velB[i], 1, 3], [rndB, 2, 4]].forEach(([b, loc, size]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    });
    gl.bindVertexArray(null);
    return v;
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const tf = [0, 1].map((i) => {
    const t = gl.createTransformFeedback();
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, t);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, posB[i]);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, velB[i]);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    return t;
  });
  gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);

  /* —— 形状纹理 —— */
  const shapeTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shapeTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const index = new Map(shapes.map((s, i) => [s.name, i]));
  let params = [];
  let view = null;

  const resolve = (val, fallback) => (typeof val === 'function' ? val(view) : val || fallback);

  function buildShapes() {
    const data = new Float32Array(N * 4 * shapes.length);
    params = shapes.map((s, i) => {
      let pts;
      try { pts = s.build(N, view); } catch (e) { console.warn('[particles] shape', s.name, e); pts = new Float32Array(N * 4); }
      data.set(pts.subarray(0, N * 4), i * N * 4);
      return {
        spin: s.spin || 0,
        wave: s.wave || 0,
        rot: euler3(...resolve(s.rot, [0, 0, 0])),
        off: resolve(s.offset, [0, 0, 0]),
      };
    });
    gl.bindTexture(gl.TEXTURE_2D, shapeTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TEX_W, ROWS * shapes.length, 0, gl.RGBA, gl.FLOAT, data);
  }

  /* —— 相机 / 尺寸 —— */
  const proj = new Float32Array(16), viewM = new Float32Array(16);
  const cam = { x: 0, y: 0 };
  let basis = null, eye = [0, 0, camZ];
  let W = 1, H = 1, DPR = 1, dprLimit = dprCap, builtKey = '';

  function resize(force = false) {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, dprLimit);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    perspective(proj, fov * DEG, W / H, 0.1, 200);
    const visH = 2 * camZ * Math.tan((fov * DEG) / 2);
    view = { w: W, h: H, aspect: W / H, visH, visW: visH * (W / H), portrait: W / H < 0.82 };
    const key = `${view.portrait}|${Math.round(view.visW * 4)}`;
    if (force || key !== builtKey) { builtKey = key; buildShapes(); }
  }

  function screenToWorld(sx, sy) {
    if (!basis) return [0, 0, 0];
    const tanH = Math.tan((fov * DEG) / 2), aspect = W / H;
    const ndcX = (sx / W) * 2 - 1, ndcY = 1 - (sy / H) * 2;
    const f = basis.back.map((c) => -c);
    const d = [0, 1, 2].map((k) => f[k] + basis.right[k] * ndcX * tanH * aspect + basis.up[k] * ndcY * tanH);
    const t = -eye[2] / d[2];
    return [eye[0] + d[0] * t, eye[1] + d[1] * t, 0];
  }

  /* —— 状态 —— */
  const S = {
    from: 0, to: 0, switchT: 99,
    intensity: 0, intensityTarget: 1, fade: 0,
    mouseOn: 0, mouse: [0, 0, 0], mouseVel: [0, 0, 0], mouseUv: [0.5, 0.5],
    shock: [0, 0, 0, -1],
    frozen: false, time: 0, noise: 0.4,
    frames: 0, slowAcc: 0, lost: false,
  };
  let read = 0;

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S.lost = true; onLost && onLost(); });

  /* 形变包络：0 → 1（快速）→ 保持 → 0（缓慢），驱动「形变期间多数粒子隐去」 */
  function transitEnvelope(t) {
    if (t > 4) return 0;
    const rise = Math.min(t / 0.3, 1);
    const f = 1 - Math.min(Math.max((t - 2.0) / 1.6, 0), 1);
    return rise * f * f * (3 - 2 * f);
  }

  function frame(dt, p) {
    if (S.lost) return;
    dt = Math.min(Math.max(dt || 0, 1 / 240), 1 / 30);
    S.time += dt;
    S.switchT += dt;
    S.fade = Math.min(1, S.fade + dt / 1.8);
    S.intensity += (S.intensityTarget - S.intensity) * (1 - Math.exp(-dt * 2));

    /* 自适应画质：第 30–150 帧统计慢帧比例 */
    S.frames++;
    if (S.frames > 30 && S.frames <= 150) {
      if (dt > 1 / 45) S.slowAcc++;
      if (S.frames === 150 && S.slowAcc > 50 && dprLimit > 1) { dprLimit = 1; resize(); }
    }

    /* 相机轻微视差 */
    const tx = p ? p.nx * 0.45 : 0, ty = p ? -p.ny * 0.28 : 0;
    const ck = 1 - Math.exp(-dt * 2);
    cam.x += (tx - cam.x) * ck;
    cam.y += (ty - cam.y) * ck;
    eye = [cam.x, cam.y, camZ];
    basis = lookAt(viewM, eye, [0, 0, 0], [0, 1, 0]);

    /* 指针 → 世界坐标 */
    if (p) {
      const active = p.inside && p.idle < 2 ? 1 : 0;
      const want = active * (0.35 + Math.min((p.speed || 0) / 1600, 1) * 0.65);
      S.mouseOn += (want - S.mouseOn) * (1 - Math.exp(-dt * 5));
      const w = screenToWorld(p.x, p.y);
      const k = 1 - Math.exp(-dt * 10);
      for (let i = 0; i < 2; i++) {
        let v = (w[i] - S.mouse[i]) / dt;
        v = Number.isFinite(v) ? Math.max(-18, Math.min(18, v)) : 0;
        S.mouseVel[i] += (v - S.mouseVel[i]) * k;
      }
      S.mouse = w;
      S.mouseUv = [p.x / W, 1 - p.y / H];
    }
    if (S.shock[3] >= 0) { S.shock[3] += dt; if (S.shock[3] > 2.6) S.shock[3] = -1; }

    /* —— 1. 模拟 —— */
    if (!S.frozen) {
      const write = 1 - read;
      const a = params[S.from], b = params[S.to], u = sim.u;
      gl.useProgram(sim.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shapeTex);
      gl.uniform1i(u.uShapes, 0);
      gl.uniform1i(u.uRows, ROWS);
      gl.uniform1i(u.uFrom, S.from);
      gl.uniform1i(u.uTo, S.to);
      gl.uniform1f(u.uSpinFrom, a.spin);
      gl.uniform1f(u.uSpinTo, b.spin);
      gl.uniform1f(u.uWaveFrom, a.wave);
      gl.uniform1f(u.uWaveTo, b.wave);
      gl.uniformMatrix3fv(u.uRotFrom, false, a.rot);
      gl.uniformMatrix3fv(u.uRotTo, false, b.rot);
      gl.uniform3fv(u.uOffFrom, a.off);
      gl.uniform3fv(u.uOffTo, b.off);
      gl.uniform1f(u.uSwitch, S.switchT);
      gl.uniform1f(u.uTime, S.time);
      gl.uniform1f(u.uDt, dt);
      gl.uniform1f(u.uNoise, S.noise);
      gl.uniform3fv(u.uMouse, S.mouse);
      gl.uniform3f(u.uMouseVel, S.mouseVel[0], S.mouseVel[1], 0);
      gl.uniform1f(u.uMouseOn, S.mouseOn);
      gl.uniform1f(u.uMouseR, 1.0);
      gl.uniform4fv(u.uShock, S.shock);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.bindVertexArray(vao[read]);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf[write]);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.endTransformFeedback();
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
      gl.disable(gl.RASTERIZER_DISCARD);
      read = write;
    }

    /* —— 2. 背景 —— */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(bg.p);
    gl.uniform2f(bg.u.uRes, canvas.width, canvas.height);
    gl.uniform1f(bg.u.uTime, S.time);
    gl.uniform2fv(bg.u.uMouse, S.mouseUv);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* —— 3. 粒子（加色混合） —— */
    gl.useProgram(draw.p);
    gl.uniformMatrix4fv(draw.u.uProj, false, proj);
    gl.uniformMatrix4fv(draw.u.uView, false, viewM);
    gl.uniform1f(draw.u.uSize, 2.1 * DPR);
    gl.uniform1f(draw.u.uTime, S.time);
    gl.uniform1f(draw.u.uIntensity, S.intensity);
    gl.uniform1f(draw.u.uTransit, transitEnvelope(S.switchT));
    gl.uniform1f(draw.u.uFade, S.fade);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(vao[read]);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }

  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resize(), 160);
  });
  resize(true);

  return {
    count: N,
    get view() { return view; },
    get shapeName() { return shapes[S.to].name; },
    names: shapes.map((s) => s.name),
    frame,
    resize,
    rebuild: () => resize(true),
    setShape(name, intensity) {
      if (intensity != null) S.intensityTarget = intensity;
      const i = index.get(name);
      if (i == null || i === S.to) return false;
      S.from = S.to;
      S.to = i;
      S.switchT = 0;
      return true;
    },
    shock(sx, sy) {
      const w = screenToWorld(sx, sy);
      S.shock = [w[0], w[1], 0, 0];
    },
    freeze(v) { S.frozen = v; },
    /* 调试：读回前 n 个粒子的位置 */
    debugRead(n = 4) {
      const out = new Float32Array(n * 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, posB[read]);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, out);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      return { pos: Array.from(out), state: { ...S } };
    },
    get frozen() { return S.frozen; },
  };
}
