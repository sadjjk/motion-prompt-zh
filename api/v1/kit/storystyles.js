// Motion Prompt #4 107–116 · MIT License (c) 2026 sadjjk · https://github.com/lhlGitHub/frame-atlas
//
// Kit for pack "storystyles" (Storybook & narrative styles / 物語・絵本スタイル): the constants and helpers its elements share.
// Elements #4 107–116 · 539x208 px · cycle 6.4 s. Element code: https://motion.sadjjk.cn/api/v1/zh-Hans/e/<id>.txt (or /en/, /ja/).
//
// Run one element standalone in a browser:
//   1. paste this file into a <script>,
//   2. paste the element code below it (it assigns CELLS[n - 1], n = the element number inside the pack),
//   3. then add:
//        const c = document.createElement('canvas'); c.width = 539; c.height = 208; document.body.append(c);
//        const k = c.getContext('2d'), cell = CELLS.find(Boolean), t0 = performance.now();
//        (function loop() {
//          const u = ((performance.now() - t0) / 1000) % 6.4;   // seconds, 0 <= u < 6.4
//          k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 539, 208);
//          k.save(); cell(k, 539, 208, u); k.restore();
//          requestAnimationFrame(loop);
//        })();
// Every cell is a pure function of u, so the same call renders video frames: u = frame / fps.

// @kit
// 叙事与绘本画风（539x208、6.4s 无缝循环；纯函数依赖 u，3x 超清离屏笔刷烘焙 + 局部精灵 + 实时动态微笔触）
const CW = 539, CH = 208, CYC = 6.4, TAU = Math.PI * 2, RES = 3;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const rnd = (i, j = 0) => hash(i * 127.1 + j * 311.7);
const cycSin = (u, n = 1, ph = 0) => Math.sin((u / CYC) * TAU * n + ph);
const cycCos = (u, n = 1, ph = 0) => Math.cos((u / CYC) * TAU * n + ph);

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = (c, a = 1) => a >= 0.999 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// 二维连续值噪声与分形布朗运动（FBM）：驱动云峰、金箔氧化斑、树皮青苔、岩彩颗粒聚落
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  const h = (a, b) => hash(a * 157.3 + b * 311.7);
  return mix(mix(h(xi, yi), h(xi + 1, yi), sx), mix(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
function fbm(x, y, oct = 4) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; x = x * 2.04 + 3.1; y = y * 2.04 + 7.4; a *= 0.5; }
  return s / n;
}

// 3x 超清全幅静态基底层与局部透明部件精灵缓存（不读写主画布像素矩阵，完美支持详情页 3x 矢量缩放）
const CACHE = {};
function bake(key, drawFn) {
  if (!CACHE[key]) {
    const c = document.createElement('canvas'); c.width = CW * RES; c.height = CH * RES;
    const g = c.getContext('2d'); g.scale(RES, RES); drawFn(g); CACHE[key] = c;
  }
  return CACHE[key];
}
function sprite(key, sw, sh, drawFn) {
  if (!CACHE[key]) {
    const c = document.createElement('canvas'); c.width = Math.ceil(sw * RES); c.height = Math.ceil(sh * RES);
    const g = c.getContext('2d'); g.scale(RES, RES); drawFn(g); CACHE[key] = c;
  }
  return CACHE[key];
}

function poly(k, pts, close = true) {
  if (!pts.length) return;
  k.beginPath(); k.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) k.lineTo(pts[i][0], pts[i][1]);
  if (close) k.closePath();
}
function dense(pts, n = 8) {
  const o = [], N = pts.length, g = i => pts[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < N - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      o.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      ]);
    }
  }
  o.push(pts[N - 1]);
  return o;
}
function ribbon(pts, wf) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = wf(i / Math.max(1, n - 1)) * 0.5;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return L.concat(R.reverse());
}
// 中锋可变粗细铁线/游丝勾线（起笔顿、行笔匀、收笔尖）
function inkStroke(k, pts, w0, wMid, w1, col) {
  k.fillStyle = col;
  poly(k, ribbon(pts, q => q < 0.5 ? mix(w0, wMid, q * 2) : mix(wMid, w1, (q - 0.5) * 2)));
  k.fill();
}
function spiralPts(cx, cy, r0, r1, a0, turns, dir = 1, steps = 40) {
  const o = [];
  for (let i = 0; i <= steps; i++) {
    const q = i / steps, a = a0 + dir * q * turns * TAU, r = mix(r0, r1, q);
    o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return o;
}
// 真实水粉/蛋彩圆润笔肚块：用连续谐波代替生硬多边形锯齿，可选叠半透明水渍微深边
function gouache(k, cx, cy, rx, ry, rot, col, seed, rough = 0.12, rimCol = null) {
  const p1 = rnd(seed, 1) * TAU, p2 = rnd(seed, 2) * TAU, p3 = rnd(seed, 3) * TAU;
  k.save(); k.translate(cx, cy); k.rotate(rot);
  k.beginPath();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    const r = 1 + rough * (0.52 * Math.sin(2 * a + p1) + 0.31 * Math.sin(3 * a + p2) + 0.17 * Math.sin(5 * a + p3));
    const px = Math.cos(a) * rx * r, py = Math.sin(a) * ry * r;
    i ? k.lineTo(px, py) : k.moveTo(px, py);
  }
  k.closePath(); k.fillStyle = col; k.fill();
  if (rimCol) { k.strokeStyle = rimCol; k.lineWidth = 0.55; k.stroke(); }
  k.restore();
}
// 多鬃毛干刷飞白笔触：沿路径散开多根长短粗细微错的鬃毛丝，营造手绘干笔飞白肌理
function bristle(k, pts, width, col, alpha, hairs, seed) {
  const sm = pts.length < 10 ? dense(pts, 5) : pts, n = sm.length;
  k.save(); k.strokeStyle = col; k.lineCap = 'round';
  for (let h = 0; h < hairs; h++) {
    const off = ((h / Math.max(1, hairs - 1)) - 0.5) * width + (rnd(seed, h) - 0.5) * 1.1;
    const s0 = Math.floor(rnd(seed + 5, h) * n * 0.22), s1 = n - Math.floor(rnd(seed + 9, h) * n * 0.25);
    if (s1 - s0 < 2) continue;
    k.globalAlpha = alpha * (0.38 + 0.62 * rnd(seed + 13, h));
    k.lineWidth = 0.35 + rnd(seed + 17, h) * (width / hairs) * 1.75;
    k.beginPath();
    for (let i = s0; i < s1; i++) {
      const a = sm[Math.max(0, i - 1)], b = sm[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1;
      const px = sm[i][0] - (dy / d) * off, py = sm[i][1] + (dx / d) * off;
      i === s0 ? k.moveTo(px, py) : k.lineTo(px, py);
    }
    k.stroke();
  }
  k.restore();
}
// 方向性锥度毛羽簇：用于逆光神鹿成束金毛、猛禽炸毛与针毡绒丝
function featherTuft(k, x, y, ang, len, wid, bend, col) {
  const mx = x + Math.cos(ang + bend * 0.45) * len * 0.52, my = y + Math.sin(ang + bend * 0.45) * len * 0.52;
  const tx = x + Math.cos(ang + bend) * len, ty = y + Math.sin(ang + bend) * len;
  const nx = -Math.sin(ang) * wid * 0.5, ny = Math.cos(ang) * wid * 0.5;
  k.fillStyle = col;
  k.beginPath(); k.moveTo(x + nx, y + ny);
  k.quadraticCurveTo(mx + nx * 0.7, my + ny * 0.7, tx, ty);
  k.quadraticCurveTo(mx - nx * 0.7, my - ny * 0.7, x - nx, y - ny);
  k.closePath(); k.fill();
}
function softGlow(k, x, y, r, cArr, a0) {
  const g = k.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb(cArr, a0));
  g.addColorStop(0.45, rgb(cArr, a0 * 0.38));
  g.addColorStop(1, rgb(cArr, 0));
  k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
}

// 共享单例惰性离屏 WebGL2 着色器引擎（跨分片共享单一上下文，避免拆片后创建多个 WebGL2 上下文抢占 GPU；配 Canvas 2D 降级兜底，保持 scalable: true）
const _glPool = (typeof globalThis !== 'undefined' && (globalThis.__mpStoryGL || (globalThis.__mpStoryGL = { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null })))
  || { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null };
function glRun(key, fragSrc, setUni, texCanvas = null, scale = RES) {
  if (_glPool.unavailable) return null;
  const W = CW * scale, H = CH * scale;
  if (!_glPool.cv) {
    _glPool.cv = document.createElement('canvas'); _glPool.cv.width = W; _glPool.cv.height = H;
    const ctx = _glPool.cv.getContext && _glPool.cv.getContext('webgl2', { premultipliedAlpha: false });
    // Node build.mjs evalPack 的 inert Proxy 上所有属性同引用，通过常量不等式区分真实浏览器 WebGL2
    if (ctx && typeof ctx.createShader === 'function' && ctx.COMPILE_STATUS !== ctx.LINK_STATUS) {
      _glPool.gl = ctx;
      const b = _glPool.gl.createBuffer(); _glPool.gl.bindBuffer(_glPool.gl.ARRAY_BUFFER, b);
      _glPool.gl.bufferData(_glPool.gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), _glPool.gl.STATIC_DRAW);
      _glPool.gl.enableVertexAttribArray(0); _glPool.gl.vertexAttribPointer(0, 2, _glPool.gl.FLOAT, false, 0, 0);
    } else {
      _glPool.unavailable = true;
      return null;
    }
  }
  const _gl = _glPool.gl, _glCv = _glPool.cv;
  if (!_gl) return null;
  if (_glCv.width !== W || _glCv.height !== H) { _glCv.width = W; _glCv.height = H; }
  if (_glPool.progs[key] === undefined) {
    const mk = (tp, s) => {
      const sh = _gl.createShader(tp); _gl.shaderSource(sh, s); _gl.compileShader(sh);
      if (!_gl.getShaderParameter(sh, _gl.COMPILE_STATUS)) { console.error('[storystyles]', key, _gl.getShaderInfoLog(sh)); return null; }
      return sh;
    };
    const vs = mk(_gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}');
    const fs = mk(_gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) { _glPool.progs[key] = null; return null; }
    const p = _gl.createProgram();
    _gl.attachShader(p, vs); _gl.attachShader(p, fs); _gl.linkProgram(p);
    if (!_gl.getProgramParameter(p, _gl.LINK_STATUS)) { console.error('[storystyles]', key, _gl.getProgramInfoLog(p)); _glPool.progs[key] = null; return null; }
    _glPool.progs[key] = p;
  }
  const prg = _glPool.progs[key];
  if (!prg) return null;
  _gl.useProgram(prg);
  if (texCanvas) {
    if (!_glPool.tex) {
      _glPool.tex = _gl.createTexture(); _gl.bindTexture(_gl.TEXTURE_2D, _glPool.tex);
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MIN_FILTER, _gl.LINEAR);
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MAG_FILTER, _gl.LINEAR);
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_S, _gl.CLAMP_TO_EDGE);
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_T, _gl.CLAMP_TO_EDGE);
    }
    _gl.activeTexture(_gl.TEXTURE0); _gl.bindTexture(_gl.TEXTURE_2D, _glPool.tex);
    _gl.texImage2D(_gl.TEXTURE_2D, 0, _gl.RGBA, _gl.RGBA, _gl.UNSIGNED_BYTE, texCanvas);
    _gl.uniform1i(_gl.getUniformLocation(prg, 'u_tex'), 0);
  }
  _gl.uniform2f(_gl.getUniformLocation(prg, 'u_res'), W, H);
  if (setUni) setUni(_gl, prg);
  _gl.viewport(0, 0, W, H); _gl.clearColor(0, 0, 0, 0); _gl.clear(_gl.COLOR_BUFFER_BIT);
  _gl.drawArrays(_gl.TRIANGLES, 0, 3);
  return _glCv;
}
function glScale(k, maxS) {
  const cw = k && k.canvas && k.canvas.width;
  return cw ? Math.max(1, Math.min(maxS, Math.round(cw / CW))) : maxS;
}
function glLayer(k, key, fragSrc, setUni, fallback2d, scale = 2) {
  const out = glRun(key, fragSrc, setUni, null, glScale(k, scale));
  if (out) k.drawImage(out, 0, 0, CW, CH);
  else if (fallback2d) fallback2d(k);
}
// 全画幅媒介与光学统御合成管线：将离屏高分 2D 舞台（可含 glLayer 背景 + 高密体积笔触角色前景）送入 WebGL2 后处理着色器统一施加笔触/纸绢肌理/实时水影/柔焦/全局色温；无 WebGL2 时自动原样回退至 2D 舞台
function glCompose(k, postKey, postFrag, drawScene2D, setPostUni = null, scale = 2) {
  const s = glScale(k, scale), W = CW * s, H = CH * s;
  if (!_glPool.stCv) { _glPool.stCv = document.createElement('canvas'); _glPool.stCtx = _glPool.stCv.getContext('2d'); }
  const _stCv = _glPool.stCv, _stCtx = _glPool.stCtx;
  if (_stCv.width !== W || _stCv.height !== H) { _stCv.width = W; _stCv.height = H; }
  _stCtx.save();
  _stCtx.clearRect(0, 0, W, H);
  _stCtx.globalAlpha = 1;
  _stCtx.globalCompositeOperation = 'source-over';
  _stCtx.scale(s, s);
  drawScene2D(_stCtx);
  _stCtx.restore();
  const out = glRun(postKey, postFrag, setPostUni, _stCv, s);
  k.drawImage(out || _stCv, 0, 0, CW, CH);
}

const CELLS = [];
