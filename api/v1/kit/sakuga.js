// Motion Prompt #1 266–271 · MIT License (c) 2026 Justin Finkelman · https://github.com/finktheartist/sakuga-vfx
//
// Kit for pack "sakuga" (Anime-style UI effects / アニメ風 UI エフェクト): the constants and helpers its elements share.
// Elements #1 266–271 · 539x208 px · cycle 6.4 s. Element code: https://sadjjk.github.io/motion-prompt-zh/api/v1/zh-Hans/e/<id>.txt (or /en/, /ja/).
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
// 动漫特效（每格 539x208、6.4 秒周期；每格都是只依赖时间 u 的纯函数）
// 改写自 Sakuga VFX（Justin Finkelman）：原作是点一下就在整页画布上放一串一次性特效的 Web Component，
// 这里把同一套特效（云团、冲击星、晶片、烟圈、颤动弧、指示楔、闪光）改成「从开始时刻算起的时间 t」的纯函数，
// 原作里的随机数换成按编号取的 hash；拟声字原作是描好的日文字形路径，这里汉化成中文，用系统粗黑体现画。
// 0–5.4 秒展示，5.4–6.4 秒复位。
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'Hiragino Sans', 'Helvetica Neue', Arial, sans-serif";
// 拟声字汉化成中文（原作是日文），用系统里的中文粗黑体
const SFX_FONT = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'Noto Sans CJK SC', 'Source Han Sans SC', sans-serif";
// 配色沿用原作：特效白（亮面）、淡紫（暗面）、紫线、粉色强调、深紫墨色
const P = { fill: '#ffffff', shade: '#b8b3ff', line: '#5a4fd8', accent: '#ff5fa8', ink: '#1d1a4a', track: '#c9cbe0', pri: '#8f8df7', dim: '#8580b0' };
const PAPER = '#F7F6FC';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => clamp((u - a) / (b - a));
const inOut3 = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = t => 1 - Math.pow(1 - t, 3);
const inn3 = t => t * t * t;
// 回弹出场：先冲过 1 再落回
const back = t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const frac = x => x - Math.floor(x);
const hash = i => frac(Math.sin(i * 12.9898 + 78.233) * 43758.5453);
// 按种子取的伪随机序列：rnd(a) 取 ±a，rnd(a, b) 取 a..b；同一种子每次调用顺序相同，结果就相同
const rng = seed => { let i = 0; return (a, b) => { const v = hash(seed * 131.7 + (i++) * 7.31 + 0.5); return b === undefined ? (v * 2 - 1) * a : a + (b - a) * v; }; };
const resetK = u => inOut3(seg(u, SHOW, SHOW + 0.6));
const fadeIn = u => 1 - resetK(u);
// 弹簧的解析解：t 秒时从 from 弹向 to 的位置；刚度 kk、阻尼 d 对应原作 Spring(k, d)
function spring(t, from, to, kk = 300, d = 20) {
  if (t <= 0) return from;
  const w0 = Math.sqrt(kk), z = d / (2 * w0);
  if (z >= 1) return to + (from - to) * Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - z * z);
  return to + (from - to) * Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
}

function paper(k) { k.fillStyle = PAPER; k.fillRect(0, 0, CW, CH); }
function rr(k, x, y, w, h, r) {
  k.beginPath(); k.moveTo(x + r, y);
  k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
  k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
// 箭头光标：press 0..1 按下时缩小一点
function cursor(k, x, y, press = 0, a = 1) {
  if (a <= 0) return;
  k.save(); k.globalAlpha = a; k.translate(x, y); k.scale(1 - 0.12 * press, 1 - 0.12 * press);
  k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.6, 13); k.lineTo(7.6, 19.6); k.lineTo(10.4, 18.4); k.lineTo(7.5, 12); k.lineTo(13, 12); k.closePath();
  k.fillStyle = '#fff'; k.fill(); k.strokeStyle = P.ink; k.lineWidth = 1.6; k.lineJoin = 'round'; k.stroke();
  k.restore();
}

// ───────── 特效：每个都传入「开始后的秒数 t」，t 不在 0..life 内就不画 ─────────
// 一团圆：先描紫线，再在里面填暗面，最后把亮面往左上错开一点填白；arcs 加上积云里的弧线
function blob(k, cs, lw = 1.5, lx = -1, arcs = false) {
  const p = new Path2D();
  for (const [x, y, r] of cs) if (r > 0.3) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }
  k.save(); k.lineWidth = lw * 2; k.strokeStyle = P.line; k.stroke(p); k.restore();
  // 暗面直接填形状本身：在 translate / rotate 之下 fillRect(0, 0, …) 盖不到原点左上方
  k.save(); k.clip(p); k.fillStyle = P.shade; k.fill(p);
  const r = cs[0] ? cs[0][2] : 8;
  k.save(); k.translate(lx * r * 0.2, -r * 0.26); k.fillStyle = P.fill; k.fill(p); k.restore();
  if (arcs) {
    k.strokeStyle = P.line; k.lineWidth = lw * 0.75; k.beginPath();
    for (const [x, y, q] of cs) if (q > 3) { k.moveTo(x + Math.cos(-2.7) * q, y + Math.sin(-2.7) * q); k.arc(x, y, q, -2.7, -0.5); }
    k.stroke();
  }
  k.restore();
}
// 任意形状的同一种两色画法：紫线描边、暗面打底、亮面错开 off 填
function shape(k, path, lw = 1.5, off = 3, fill = P.fill) {
  k.save(); k.lineWidth = lw * 2; k.strokeStyle = P.line; k.stroke(path); k.restore();
  k.save(); k.clip(path); k.fillStyle = P.shade; k.fill(path);
  k.translate(-off * 0.7, -off); k.fillStyle = fill; k.fill(path); k.restore();
}
// 烟团：n 个圆鼓出来（带一点回弹），一边转一边飘，最后缩没
function puff(k, t, x, y, seed, { n = 5, size = 13, vx = 0, vy = -18, life = 0.8, spread = 1 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const R = rng(seed), lobes = [{ a: 0, d: 0, r: size, ph: 0, sp: 1 }];
  for (let i = 0; i < n; i++) lobes.push({ a: (i / n) * TAU + R(0.6), d: R(0.25, 0.9) * size * spread, r: R(0.55, 1) * size, ph: R(0, TAU), sp: R(0.6, 1.3) });
  const grow = back(clamp(t / 0.22)), die = 1 - inn3(clamp((q - 0.55) / 0.45)), o = out3(q);
  const px = x + vx * o * life, py = y + vy * o * life;
  blob(k, lobes.map(l => [
    px + Math.cos(l.a + t * 0.9 * l.sp) * l.d * (0.5 + o * 0.9),
    py + Math.sin(l.a + t * 0.9 * l.sp) * l.d * (0.5 + o * 0.9) - o * 5 * l.sp,
    l.r * grow * die * (1 + Math.sin(t * 9 + l.ph) * 0.05)]), 1.5, 0.5, true);
}
// 冲击：粉色针、暗面大星、亮面小星；收尾时星角越变越细直到没有
function burst(k, t, x, y, seed, { r = 44, spikes = 13, life = 0.34 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const R = rng(seed), j = [], pins = [];
  for (let i = 0; i < spikes * 2; i++) j.push(i % 2 ? R(0.34, 0.5) : R(0.75, 1.15));
  const rot = R(0, TAU);
  for (let i = 0; i < 8; i++) pins.push({ a: i / 8 * TAU + R(0.5), l: R(1.25, 1.75), w: R(0.03, 0.055) });
  const star = (S, turn, inner) => {
    const p = new Path2D();
    j.forEach((m, i) => { const a = rot + turn + (i / j.length) * TAU, d = S * (i % 2 ? m * inner : m); p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); });
    p.closePath(); return p;
  };
  const S = r * out3(clamp(q / 0.3)), hollow = 1 + inn3(clamp((q - 0.35) / 0.65)) * 1.3, r0 = S * 0.6 * Math.min(1.9, hollow);
  k.save(); k.fillStyle = P.accent; k.beginPath();
  for (const n of pins) {
    const l = S * n.l; if (l <= r0) continue;
    k.moveTo(x + Math.cos(n.a - n.w) * r0, y + Math.sin(n.a - n.w) * r0); k.lineTo(x + Math.cos(n.a) * l, y + Math.sin(n.a) * l); k.lineTo(x + Math.cos(n.a + n.w) * r0, y + Math.sin(n.a + n.w) * r0);
  }
  k.fill(); k.restore();
  const big = star(S * 1.16, 0.19, hollow);
  k.save(); k.fillStyle = P.shade; k.fill(big); k.strokeStyle = P.line; k.lineWidth = 1.2; k.stroke(big); k.restore();
  shape(k, star(S * 0.84, 0, hollow), 1.4, 3);
}
// 晶片：细长多边形，翻着飞出去再落下
function shards(k, t, x, y, seed, { n = 7, speed = 190, size = 5, life = 0.75, dir = -Math.PI / 2, arc = Math.PI, grav = 420 } = {}) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = dir + R(arc / 2), v = speed * R(0.5, 1.15), s = size * R(0.6, 1.4), spin = R(7), li = life * R(0.7, 1);
    const pts = [[-1.4, 0.1], [-0.6, -0.7], [1.2, -0.45], [1.5, 0.15], [0.4, 0.75]].map(([px, py]) => [px * R(0.8, 1.2), py * R(0.8, 1.2)]);
    const q = t / li; if (q < 0 || q > 1) continue;
    const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + grav * t * t, sc = s * (1 - inn3(clamp((q - 0.6) / 0.4)));
    k.save(); k.translate(px, py); k.rotate(spin * t + a);
    const p = new Path2D(); pts.forEach(([u, w], m) => p[m ? 'lineTo' : 'moveTo'](u * sc, w * sc)); p.closePath();
    shape(k, p, 1.1, sc * 0.45);
    if (sc > 2.5) { k.strokeStyle = P.line; k.lineWidth = 0.9; k.beginPath(); k.moveTo(pts[1][0] * sc, pts[1][1] * sc); k.lineTo(pts[4][0] * sc, pts[4][1] * sc); k.stroke(); }
    k.restore();
  }
}
// 指示楔：几根尖朝目标的粉色小楔，冲出去再收掉
function ticks(k, t, x, y, { n = 3, r = 16, len = 9, dir = -0.9, life = 0.4, fan = 0.42 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const a = out3(clamp(q / 0.5)), b = inn3(clamp((q - 0.4) / 0.6));
  k.save(); k.fillStyle = P.accent; k.beginPath();
  for (let i = 0; i < n; i++) {
    const an = dir + (i - (n - 1) / 2) * fan, r0 = r + len * b * 1.25, r1 = r + len * a * 1.25, hw = 0.07 + 2.2 / (r1 + 8);
    if (r1 - r0 < 0.6) continue;
    k.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0);
    k.lineTo(x + Math.cos(an - hw) * r1, y + Math.sin(an - hw) * r1); k.lineTo(x + Math.cos(an + hw) * r1, y + Math.sin(an + hw) * r1);
  }
  k.fill(); k.restore();
}
// 烟圈：疙疙瘩瘩的扁圈，一边飘走一边缩小
function donut(k, t, x, y, seed, { r = 20, vx = 30, vy = -50, life = 1, tilt = -0.25 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const ph = hash(seed + 0.37) * TAU, s = back(clamp(t / 0.22)) * (1 - inn3(clamp((q - 0.6) / 0.4)));
  if (s < 0.03) return;
  const px = x + vx * out3(q) * life, py = y + vy * out3(q) * life, hole = 0.42 + 0.22 * q, p = new Path2D();
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (const [m, bump] of [[1, 0.09], [hole, 0.05]]) {
    for (let i = 0; i <= 48; i++) {
      const a = i / 48 * TAU, d = r * s * m * (1 + bump * Math.sin(a * 9 + ph + t * 2)), ex = Math.cos(a) * d, ey = Math.sin(a) * d * 0.52;
      p[i ? 'lineTo' : 'moveTo'](px + ex * ct - ey * st, py + ex * st + ey * ct);
    }
    p.closePath();
  }
  k.save(); k.lineWidth = 3; k.strokeStyle = P.line; k.stroke(p); k.restore();
  k.save(); k.clip(p, 'evenodd'); k.fillStyle = P.shade; k.fill(p, 'evenodd');
  k.translate(r * 0.06, -r * 0.2); k.fillStyle = P.fill; k.fill(p, 'evenodd'); k.restore();
}
// 颤动弧：刚停住的东西旁边那两道小弧
function wob(k, t, x, y, { dir = 1, r = 16, life = 0.45 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const lw = 2.2 * (1 - q); if (lw < 0.2) return;
  const c = dir > 0 ? 0 : Math.PI;
  k.save(); k.strokeStyle = P.line; k.lineWidth = lw; k.lineCap = 'round'; k.beginPath();
  for (const d of [0, 7]) {
    const q2 = r + d + out3(q) * 8, cx = x - dir * r;
    k.moveTo(cx + Math.cos(c - 0.45) * q2, y + Math.sin(c - 0.45) * q2); k.arc(cx, y, q2, c - 0.45, c + 0.45);
  }
  k.stroke(); k.restore();
}
// 闪光：四角星张开再合上
function kira(k, t, x, y, { r = 9, life = 0.6 } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const s = r * Math.pow(Math.sin(q * Math.PI), 0.6), c = s * 0.16;
  k.save(); k.translate(x, y); k.rotate(Math.sin(t * 3) * 0.2);
  k.beginPath(); k.moveTo(0, -s);
  k.quadraticCurveTo(c, -c, s * 0.7, 0); k.quadraticCurveTo(c, c, 0, s); k.quadraticCurveTo(-c, c, -s * 0.7, 0); k.quadraticCurveTo(-c, -c, 0, -s);
  k.closePath(); k.fillStyle = P.fill; k.fill(); k.strokeStyle = P.accent; k.lineWidth = 2; k.stroke();
  k.restore();
}
// 网点字的底纹：白底上错开排的墨色圆点（原作 dotted 字样），第一次用时建一次
function dots() {
  if (dots.p) return dots.p;
  const c = document.createElement('canvas'); c.width = 22; c.height = 44;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 22, 44); g.fillStyle = P.ink; g.beginPath();
  for (const [px, py] of [[0, 0], [22, 0], [0, 44], [22, 44], [11, 22]]) { g.moveTo(px + 5.2, py); g.arc(px, py, 5.2, 0, TAU); }
  g.fill();
  return (dots.p = c);
}
// 拟声字：用系统粗体现画；落地时大一号再弹回（弹簧 0.2→1，刚度 520、阻尼 17），停留时轻轻抖，最后 14% 的时间缩没。
// width 是字整体的目标宽度；col 字色、edge 描边色（默认墨色字 + 白边，压在冲击星上也看得清）；dotted 为网点字（墨色边 + 网点填充）
function sfx(k, t, text, x, y, { width = 150, rot = -0.14, life = 0.95, col = P.ink, edge = '#fff', dotted = false } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const sc = spring(t, 0.2, 1, 520, 17) * (1 - inn3(clamp((q - 0.86) / 0.14)));
  if (sc <= 0.01) return;
  k.save();
  k.font = `900 100px ${SFX_FONT}`;
  const fs = 100 * width / k.measureText(text).width;
  k.translate(x + Math.sin(t * 31) * 0.8, y + Math.cos(t * 27) * 0.8); k.rotate(rot + Math.sin(t * 6) * 0.03); k.scale(sc, sc);
  k.font = `italic 900 ${fs}px ${SFX_FONT}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
  if (dotted) {
    k.strokeStyle = P.ink; k.lineWidth = fs * 0.16; k.strokeText(text, 0, 0);
    k.fillStyle = k.createPattern(dots(), 'repeat'); k.fillText(text, 0, 0);
  } else {
    k.strokeStyle = edge; k.lineWidth = fs * 0.16; k.strokeText(text, 0, 0);
    k.fillStyle = col; k.fillText(text, 0, 0);
  }
  k.restore();
}
// 速度线：几道朝 dir 方向射出、越射越细的线；每道的偏移、长短、粗细、延迟按种子取
function lines(k, t, x, y, seed, { n = 7, dir = Math.PI, len = 46, spread = 26, life = 0.3 } = {}) {
  if (t < 0 || t > life) return;
  const R = rng(seed);
  k.save(); k.strokeStyle = P.line;
  for (let i = 0; i < n; i++) {
    const o = R(spread), l = len * R(0.5, 1.3), d = R(0, 0.25), lw = R(1, 2.6);
    const kk = clamp((t / life - d) / (1 - d)), a = out3(kk), b = inn3(kk), px = x - Math.sin(dir) * o, py = y + Math.cos(dir) * o;
    if (kk <= 0 || lw * (1 - b) < 0.05) continue;
    k.lineWidth = lw * (1 - b); k.beginPath();
    k.moveTo(px + Math.cos(dir) * l * b * 1.4, py + Math.sin(dir) * l * b * 1.4);
    k.lineTo(px + Math.cos(dir) * l * (0.2 + a * 1.2), py + Math.sin(dir) * l * (0.2 + a * 1.2)); k.stroke();
  }
  k.restore();
}
// 斩击月牙：头先冲出去、尾巴随后追上收掉；外层 col、里层白、紫线描边
function slash(k, t, x, y, { len = 110, ang = -0.5, life = 0.42, thick = 15, col = P.accent } = {}) {
  const q = t / life; if (q < 0 || q > 1) return;
  const R = len * 0.9, cx = x - Math.cos(ang - Math.PI / 2) * R * 0.86, cy = y - Math.sin(ang - Math.PI / 2) * R * 0.86, a0 = ang - Math.PI / 2 - 0.62, sweep = 1.24;
  const head = out3(clamp(q / 0.42)), tail = inn3(clamp((q - 0.22) / 0.78)); if (head - tail < 0.01) return;
  const cres = T => {
    const p = new Path2D(), N = 26;
    for (let i = 0; i <= N; i++) { const a = a0 + sweep * mix(tail, head, i / N); p[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    for (let i = N; i >= 0; i--) { const a = a0 + sweep * mix(tail, head, i / N), r = R - T * Math.pow(Math.sin(i / N * Math.PI), 0.7); p.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    p.closePath(); return p;
  };
  k.save(); k.fillStyle = col; k.fill(cres(thick)); k.fillStyle = P.fill; k.fill(cres(thick * 0.42));
  k.strokeStyle = P.line; k.lineWidth = 1.3; k.stroke(cres(thick)); k.restore();
}
// 水花冠：一排水舌从线上升起再落回、舌尖带白沫，另有 7 颗泪滴形水珠飞出（尖朝来的方向）
function splash(k, t, x, y, seed, { w = 34, h = 26, life = 0.7 } = {}) {
  if (t < 0) return;
  const R = rng(seed), n = 7, ts = [];
  for (let i = 0; i < n; i++) { const s = i / (n - 1) - 0.5; ts.push({ s, h: h * R(0.55, 1.1) * (1 - Math.abs(s) * 0.7), lean: R(0.4), d: R(0, 0.14) }); }
  const q = t / life;
  if (q <= 1) {
    const p = new Path2D(), tips = []; p.moveTo(x - w * 0.62, y);
    for (const o of ts) {
      const kk = clamp((q - o.d) / 0.8), up = Math.sin(kk * Math.PI) * o.h * (1 - kk * 0.25), bx = x + o.s * w, half = w / n * 0.62, tx = bx + (o.s * 1.6 + o.lean) * up * 0.5;
      tips.push([tx, y - up, up]); p.quadraticCurveTo(bx - half, y - up * 0.25, tx, y - up); p.quadraticCurveTo(bx + half * 0.5, y - up * 0.3, bx + half, y);
    }
    p.lineTo(x + w * 0.62, y); p.closePath();
    k.save(); k.lineWidth = 2.8; k.strokeStyle = P.line; k.stroke(p); k.fillStyle = P.shade; k.fill(p);
    k.clip(p); k.fillStyle = P.fill;
    for (const [tx, ty, up] of tips) if (up > 4) { k.beginPath(); k.ellipse(tx, ty + up * 0.2, up * 0.2 + 1.4, up * 0.34, 0, 0, TAU); k.fill(); }
    k.restore();
  }
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + R(1.1), v = R(100, 210), r0 = R(2, 4), li = life * R(0.8, 1.15), kq = t / li;
    if (kq > 1) continue;
    const r = r0 * (1 - inn3(clamp((kq - 0.6) / 0.4))); if (r < 0.3) continue;
    const px = x + Math.cos(a) * v * t, py = y - 6 + Math.sin(a) * v * t + 520 * t * t, an = Math.atan2(Math.sin(a) * v + 1040 * t, Math.cos(a) * v), d = new Path2D();
    d.moveTo(-r * 2.6, 0); d.quadraticCurveTo(-r * 0.6, -r * 1.05, r * 0.5, -r * 0.9); d.arc(r * 0.4, 0, r * 0.95, -1.4, 1.4); d.quadraticCurveTo(-r * 0.6, r * 1.05, -r * 2.6, 0);
    k.save(); k.translate(px, py); k.rotate(an); shape(k, d, 1.1, r * 0.4); k.restore();
  }
}
// 弹簧轨迹表：按 1/240 秒一格把弹簧从 0 积分到周期末存成表。target(t) 是每一时刻的目标，
// kicks 是 [时刻, {x, v}] 列表（在该时刻直接改位置或速度，对应原作里点一下时 s.x = … / s.v = …）。
// 表只由参数决定，所以每格仍是 u 的纯函数；原作的 Spring 每帧积分，这里换成查表。
function track({ x0 = 0, k: K = 300, d: D = 20, target = () => 0, kicks = [] }) {
  const H = 1 / 240, N = Math.ceil(CYC / H) + 2, X = new Float32Array(N), V = new Float32Array(N);
  let x = x0, v = 0, ki = 0;
  for (let i = 0; i < N; i++) {
    const t = i * H;
    while (ki < kicks.length && kicks[ki][0] <= t + 1e-9) { const e = kicks[ki++][1]; if (e.x !== undefined) x = e.x; if (e.v !== undefined) v = e.v; }
    X[i] = x; V[i] = v;
    for (let s = 0; s < 4; s++) { v += (-K * (x - target(t)) - D * v) * H / 4; x += v * H / 4; }
  }
  const look = (A, u) => { const f = clamp(u / H, 0, N - 1), i = Math.floor(f), j = Math.min(N - 1, i + 1); return mix(A[i], A[j], f - i); };
  // first(from, test)：从 from 秒起第一个满足 test(x, v) 的时刻（找“落地”“冲到底”这类瞬间）
  const first = (from, test) => { for (let i = Math.ceil(from / H); i < N; i++) if (test(X[i], V[i])) return i * H; return CYC; };
  return { x: u => look(X, u), v: u => look(V, u), first };
}
// 原作风格的按钮：白卡、墨色粗边、右下淡紫实心投影；inv 时反色（冲击那一帧）；ok 0..1 时文字右边长出粉色对勾
function skButton(k, x, y, w, h, { sx = 1, sy = 1, tilt = 0, inv = false, label = '确认', ok = 0 } = {}) {
  k.save(); k.translate(x, y); k.rotate(tilt); k.scale(sx, sy);
  if (!inv) { k.fillStyle = P.shade; rr(k, -w / 2 + 6, -h / 2 + 7, w, h, 15); k.fill(); }
  k.fillStyle = inv ? P.ink : '#fff'; rr(k, -w / 2, -h / 2, w, h, 15); k.fill();
  k.strokeStyle = P.ink; k.lineWidth = 3.2; k.stroke();
  const okv = Math.max(0, ok), gap = okv * 30;
  k.font = `italic 800 19px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle';
  k.fillStyle = inv ? '#fff' : P.ink; k.fillText(label, -gap / 2, 1);
  if (okv > 0.01) {
    const tw = k.measureText(label).width, cx = tw / 2 - gap / 2 + 6 + 12 * okv;
    k.save(); k.translate(cx, 1); k.scale(okv, okv);
    k.beginPath(); k.moveTo(-10, 0); k.lineTo(-3, 7); k.lineTo(10, -7);
    k.strokeStyle = P.accent; k.lineWidth = 4.4; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke();
    k.restore();
  }
  k.restore();
}

// 只算一次的表（弹簧轨迹、喷出时刻等）按名字缓存；内容只由常量决定，所以缓存不影响「只依赖 u」
const MEMO = {};
const memo = (key, f) => MEMO[key] || (MEMO[key] = f());
// 每隔 step 秒在 [a, b) 里取一个喷出时刻；keep(t, i) 决定这一刻喷不喷（原作每帧按速度累加或随机喷）
function emits(a, b, step, keep = () => true) {
  const out = [];
  for (let i = 0, t = a; t < b; i++, t = a + i * step) if (keep(t, i)) out.push([t, i]);
  return out;
}

const CELLS = [];

// @shared
// （本包目前没有跨元素共用的代码）
