/* Motion Prompt · pack "sakuga" · MIT License (c) 2026 Justin Finkelman · https://github.com/finktheartist/sakuga-vfx */
MotionPrompt.pack('sakuga', function () {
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

  // @element 01
  // 01 冲击按钮：光标移来按下，按钮被压扁、上方粉楔指着它；松手那一帧反色并歪一下，背后炸开冲击星，
  // 四角滚出烟团、晶片四散、上方砸下「砰！」；0.2 秒后按钮拉高再弹回，两侧颤动弧，烟圈往右上飘走；随后文字旁长出对勾并闪光。
  CELLS[0] = (k, w, h, u) => {
    paper(k);
    const BX = 270, BY = 132, BW = 150, BH = 46, T0 = 1.0, T1 = 1.32, T2 = T1 + 0.2, TD = 2.5, TO = 4.3;
    // 光标：0.2–0.9 秒从右下画外移到按钮上，3.4–4.2 秒移回画外
    const cin = inOut3(seg(u, 0.2, 0.9)), cout = inOut3(seg(u, 3.4, 4.2)), cm = cin * (1 - cout);
    const cx = mix(480, BX + 34, cm), cy = mix(232, BY + 6, cm);
    // 压扁量 s（竖向比例）：按住时弹向 0.78；松手瞬间压到 0.6 再弹回 1；0.2 秒后一下拉到 1.22 再弹回
    let s = 1, pop = 1, tilt = 0;
    if (u >= T0 && u < T1) s = spring(u - T0, 1, 0.78);
    else if (u >= T1 && u < T2) s = spring(u - T1, 0.6, 1);
    else if (u >= T2) s = spring(u - T2, 1.22, 1);
    if (u >= T1) { pop = spring(u - T1, 1.24, 1); tilt = spring(u - T1, -5 * Math.PI / 180, 0); }
    const sx = pop * (1 + (1 - s) * 0.6), sy = pop * s;
    const inv = u >= T1 && u < T1 + 0.19;
    // 对勾：2.5 秒弹出，4.3 秒弹回 0
    const ok = u < TD ? 0 : u < TO ? spring(u - TD, 0, 1) : spring(u - TO, 1, 0);

    burst(k, u - T1, BX, BY, 11, { r: 88, spikes: 17, life: 0.48 });
    skButton(k, BX, BY, BW, BH, { sx, sy, tilt, inv, ok });
    // 按住时上方 3 根粉楔指着按钮
    ticks(k, u - T0, BX, BY - 26, { n: 3, r: 6, len: 14, dir: -Math.PI / 2, life: T1 - T0 + 0.12, fan: 0.5 });
    // 松手：四角烟团、晶片四散、拟声字、两侧粉楔
    [[-1, -0.5], [1, -1], [-1, 0.9], [1, 1]].forEach(([dx, dy], i) => {
      const R = rng(40 + i);
      puff(k, u - T1, BX + dx * (BW / 2 + 6), BY + dy * 26, 40 + i, { size: R(12, 16), n: 5, vx: dx * 46, vy: dy * 30 - 6, life: R(0.75, 1.05) });
    });
    shards(k, u - T1, BX, BY, 21, { n: 11, speed: 260, size: 9, life: 0.95, arc: TAU, grav: 300 });
    sfx(k, u - T1, '砰！', BX + 8, BY - 72, { width: 110, rot: -0.12, life: 1.05 });
    ticks(k, u - T1, BX - 96, BY - 62, { dir: -2.4, n: 2, r: 4, len: 22, life: 0.45 });
    ticks(k, u - T1, BX + 110, BY - 52, { dir: -0.7, n: 2, r: 4, len: 22, life: 0.45 });
    // 拉高时：两侧颤动弧、3 个烟圈依次往右上飘、底下各落 2 片晶片
    wob(k, u - T2, BX - BW / 2 - 8, BY, { dir: -1 });
    wob(k, u - T2, BX + BW / 2 + 8, BY, { dir: 1 });
    donut(k, u - T2, BX + 6, BY - 44, 31, { r: 30, vx: 22, vy: -52, life: 1.25 });
    donut(k, u - T2 - 0.09, BX + 54, BY - 50, 32, { r: 18, vx: 34, vy: -40, life: 1.1 });
    donut(k, u - T2 - 0.17, BX + 86, BY - 46, 33, { r: 10, vx: 40, vy: -30, life: 0.95 });
    shards(k, u - T2, BX - 30, BY + 30, 51, { n: 2, speed: 20, size: 6, dir: Math.PI / 2, arc: 1, grav: 380 });
    shards(k, u - T2, BX + 34, BY + 30, 52, { n: 2, speed: 20, size: 6, dir: Math.PI / 2, arc: 1, grav: 380 });
    // 对勾出现时的闪光和小楔
    kira(k, u - TD, BX + BW / 2 - 16, BY + 2, { r: 15, life: 1 });
    ticks(k, u - TD, BX + BW / 2 - 2, BY - 12, { dir: -0.8, n: 2, r: 6, len: 12 });
    const press = u >= T0 && u < T1 ? 1 : 0;
    cursor(k, cx, cy, press);
  };

  // @element 02
  // 02 涂抹开关：光标点开关，圆钮加速冲向右端、一路被拖成涂抹的泪滴，撞到尽头压扁再弹回；右端背后炸出小冲击星、上沿溅起水花冠，
  // 速度线往回射、晶片飞出，上方弹出「啪！」，轨道被主色灌满、一道亮波往回晃；再点一下，圆钮滑回左端，落下一小团烟，颜色退掉。
  CELLS[1] = (k, w, h, u) => {
    paper(k);
    const TX = 270, TY = 128, TW = 132, TH = 64, KR = 24, TL = TX - TW / 2, X0 = TL + KR + 8, X1 = TX + TW / 2 - KR - 8;
    const A0 = 1.1, A1 = 1.32, B0 = 3.6, B1 = 3.82;
    // 圆钮位置 p（0 左、1 右）：两次都用 0.22 秒加速冲过去，撞上时最快；vel 是 dp/dq，用来定涂抹长度
    let p = 0, vel = 0;
    if (u >= A0 && u < A1) { const q = seg(u, A0, A1); p = q * q; vel = 2 * q; }
    else if (u >= A1 && u < B0) p = 1;
    else if (u >= B0 && u < B1) { const q = seg(u, B0, B1); p = 1 - q * q; vel = -2 * q; }
    const kx = mix(X0, X1, p), moving = vel !== 0, dir = vel < 0 ? -1 : 1;
    // 撞到尽头：横向压到 0.62（回到左端时 0.75）再弹回，刚度 420、阻尼 14；纵向相应鼓起
    let sq = 1;
    if (u >= A1 && u < B0) sq = spring(u - A1, 0.62, 1, 420, 14);
    if (u >= B1) sq = spring(u - B1, 0.75, 1, 420, 14);

    burst(k, u - A1, X1 + 10, TY, 7, { r: 46, spikes: 11, life: 0.32 });
    // 轨道：淡紫投影、白底、墨色粗边；主色从左往右灌到圆钮中心，冲的时候前沿是波浪
    k.fillStyle = P.shade; rr(k, TL + 6, TY - TH / 2 + 7, TW, TH, TH / 2); k.fill();
    k.save(); rr(k, TL, TY - TH / 2, TW, TH, TH / 2); k.fillStyle = '#fff'; k.fill(); k.clip();
    const fr = mix(TL, TX + TW / 2, p);
    if (fr > TL + 1) {
      k.fillStyle = P.pri; k.beginPath(); k.moveTo(TL, TY - TH / 2);
      for (let y = TY - TH / 2; y <= TY + TH / 2; y += 4) k.lineTo(fr + (moving ? 5 * Math.sin(y * 0.32 + u * 40) : 0), y);
      k.lineTo(TL, TY + TH / 2); k.closePath(); k.fill();
    }
    // 亮波：撞上后一道白色斜带从右往左晃过去（0.5 秒）
    const wv = seg(u, A1, A1 + 0.5);
    if (wv > 0 && wv < 1) {
      const wx = mix(X1 + KR, TL - 20, out3(wv));
      k.fillStyle = `rgba(255,255,255,${0.6 * (1 - wv)})`; k.beginPath();
      k.moveTo(wx, TY - TH / 2); k.lineTo(wx + 18, TY - TH / 2); k.lineTo(wx + 6, TY + TH / 2); k.lineTo(wx - 12, TY + TH / 2); k.closePath(); k.fill();
    }
    k.restore();
    k.strokeStyle = P.ink; k.lineWidth = 3.2; rr(k, TL, TY - TH / 2, TW, TH, TH / 2); k.stroke();

    // 圆钮：冲的时候画成泪滴（头是圆、尾巴朝来的方向拖出 26 × vel px），停住时按 sq 压扁、贴着尽头
    k.save();
    if (moving) {
      const sl = 26 * Math.abs(vel), r = KR / Math.sqrt(1 + 0.25 * Math.abs(vel)), tx = kx - dir * (r + sl);
      const pth = new Path2D();
      pth.moveTo(tx, TY);
      pth.quadraticCurveTo(kx - dir * r * 0.6, TY - r * 1.02, kx, TY - r);
      pth.arc(kx, TY, r, -Math.PI / 2, Math.PI / 2, dir < 0);
      pth.quadraticCurveTo(kx - dir * r * 0.6, TY + r * 1.02, tx, TY);
      k.fillStyle = '#fff'; k.fill(pth); k.strokeStyle = P.ink; k.lineWidth = 3.2; k.lineJoin = 'round'; k.stroke(pth);
    } else {
      const side = p > 0.5 ? 1 : -1, ex = (p > 0.5 ? X1 : X0) + side * KR * (1 - sq);
      k.beginPath(); k.ellipse(ex, TY, KR * sq, KR * (1 + (1 - sq) * 0.6), 0, 0, TAU);
      k.fillStyle = '#fff'; k.fill(); k.strokeStyle = P.ink; k.lineWidth = 3.2; k.stroke();
    }
    k.restore();

    // 撞上：右端上沿水花冠、往回射的速度线、晶片、小楔、拟声字
    splash(k, u - A1, X1 + 12, TY - TH / 2 + 4, 9, { w: 40, h: 34, life: 0.7 });
    lines(k, u - A1, X1 - KR, TY, 12, { n: 7, dir: Math.PI, len: 60, spread: 22, life: 0.34 });
    shards(k, u - A1, X1 + KR, TY, 15, { n: 5, size: 5, speed: 170, dir: -0.8, arc: 1.8 });
    ticks(k, u - A1, X1 + KR + 12, TY - 30, { dir: -0.6, n: 3, r: 4, len: 12 });
    sfx(k, u - A1, '啪！', TX + 30, TY - 74, { width: 96, rot: -0.12, life: 0.95 });
    // 关上：左端落下一小团烟、外侧颤动弧
    puff(k, u - B1, X0 - KR + 4, TY + 16, 17, { size: 9, n: 4, vx: -20, vy: -10, life: 0.6 });
    wob(k, u - B1, X0 - KR - 6, TY, { dir: -1 });

    // 光标：0.2–0.9 秒移到开关上，1.0 和 3.5 秒各按 0.1 秒，4.3–5.0 秒移出
    const cin = inOut3(seg(u, 0.2, 0.9)), cout = inOut3(seg(u, 4.3, 5.0)), cm = cin * (1 - cout);
    const press = (u >= A0 - 0.1 && u < A0) || (u >= B0 - 0.1 && u < B0) ? 1 : 0;
    cursor(k, mix(480, TX + 14, cm), mix(232, TY + 14, cm), press);
  };

  // @element 03
  // 03 拖影滑块：光标抓住圆钮快速往右拖，圆钮挂在弹簧上落后一截、被拉成泪滴；身后一路滚起积云、拖出速度线和碎片，
  // 速度最快时上方飞出「嗖——」；松手时一道月牙冲到前头、小冲击星和晶片，0.52 秒后身后留下两团烟和颤动弧。
  CELLS[2] = (k, w, h, u) => {
    paper(k);
    const TL = 120, TW = 300, TY = 132, KR = 14, V0 = 0.15, V1 = 0.9, D0 = 1.0, D1 = 1.6, TR = 1.62;
    // 光标拖动的目标值；5.4–5.9 秒复位时滑回起点
    const goal = t => (t < D0 ? V0 : t < SHOW ? mix(V0, V1, inOut3(seg(t, D0, D1))) : mix(V1, V0, inOut3(seg(t, SHOW, SHOW + 0.5))));
    const S = memo('slider', () => {
      // 圆钮挂在弹簧上追目标（原作 Spring(0, 420, 30)）
      const tr = track({ x0: V0, k: 420, d: 30, target: goal });
      // 速度超过 0.35 时，每走过 1/20 的进度喷一团云（原作按 |速度| × 20 累加）
      const em = []; let acc = 0;
      for (let t = D0; t < TR + 0.4; t += 1 / 240) {
        const v = tr.v(t);
        if (Math.abs(v) > 0.35) { acc += Math.abs(v) * 20 / 240; while (acc > 1) { acc -= 1; em.push([t, tr.x(t), v, em.length]); } }
      }
      return { tr, em, say: tr.first(D0, (x, v) => Math.abs(v) > 1.5) };
    });
    const x = S.tr.x(u), v = S.tr.v(u), cx = TL + x * TW, dir = v < 0 ? -1 : 1, st = 1 + Math.min(1.5, Math.abs(v) * 0.3);

    // 轨道：白底墨边，主色填到圆钮右侧 6 px
    k.fillStyle = '#fff'; rr(k, TL, TY - 7, TW, 14, 7); k.fill();
    k.save(); rr(k, TL, TY - 7, TW, 14, 7); k.clip(); k.fillStyle = P.pri; k.fillRect(TL, TY - 7, Math.min(TW, x * TW + 6), 14); k.restore();
    k.strokeStyle = P.ink; k.lineWidth = 3.2; rr(k, TL, TY - 7, TW, 14, 7); k.stroke();

    // 拖动途中喷出的积云、速度线和碎片
    for (const [t0, x0, v0, i] of S.em) {
      const dt = u - t0; if (dt < 0 || dt > 1.2) continue;
      const c0 = TL + x0 * TW, d0 = v0 < 0 ? -1 : 1, big = Math.min(1, Math.abs(v0) / 2.4), R = rng(300 + i);
      puff(k, dt, c0 - d0 * R(14, 30), TY - R(2, 12) - big * 8, 300 + i, { size: R(6, 9) + big * 9, n: 4, vx: -d0 * R(26, 70), vy: -R(22, 58) * (0.5 + big), life: R(0.7, 1.15) });
      lines(k, dt, c0 - d0 * 16, TY + R(-4, 12), 500 + i, { n: 1, dir: d0 > 0 ? Math.PI : 0, len: 50 + big * 50, spread: 2, life: 0.24 });
      if (hash(i + 77) < 0.3) shards(k, dt, c0 - d0 * 20, TY + 6, 700 + i, { n: 1, size: 3.5, speed: 120, dir: d0 > 0 ? Math.PI + 0.5 : -0.5, arc: 1 });
    }

    // 圆钮：按速度横向拉长 st 倍、纵向压到 1/√st，前沿不动、往身后拉（原作 transform-origin 在前沿）
    k.beginPath(); k.ellipse(cx - dir * (st - 1) * KR, TY, KR * st, KR / Math.sqrt(st), 0, 0, TAU);
    k.fillStyle = '#fff'; k.fill(); k.strokeStyle = P.ink; k.lineWidth = 3.2; k.stroke();
    // 数值气泡：跟着圆钮，按速度往后歪（最多 14°）
    k.save(); k.translate(cx, TY - 31); k.rotate(clamp(-v * 5, -14, 14) * Math.PI / 180);
    const lab = Math.round(x * 100) + '%';
    k.font = `800 13px ${SANS}`; const bw = Math.max(46, k.measureText(lab).width + 12);
    k.fillStyle = '#fff'; rr(k, -bw / 2, -22, bw, 22, 9); k.fill(); k.strokeStyle = P.ink; k.lineWidth = 2.6; k.stroke();
    k.fillStyle = P.ink; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(lab, 0, -10.5);
    k.restore();

    // 最快时的拟声字
    sfx(k, u - S.say, '嗖——', TL + S.tr.x(S.say) * TW - 6, TY - 78, { width: 120, life: 0.75, rot: -0.16, col: P.line, edge: '#fff' });
    // 松手：月牙冲到前头、小冲击星、晶片、小楔；0.52 秒后身后两团烟和颤动弧
    const cr = TL + S.tr.x(TR) * TW;
    slash(k, u - TR, cr + 34, TY, { len: 150, ang: 0, thick: 12, life: 0.5, col: P.shade });
    burst(k, u - TR, cr + 4, TY, 61, { r: 24, spikes: 11, life: 0.28 });
    shards(k, u - TR, cr + 10, TY, 62, { n: 4, size: 4, dir: 0, arc: 2.4 });
    ticks(k, u - TR, cr + 52, TY - 30, { dir: -0.6, n: 3, r: 4, len: 10 });
    puff(k, u - TR - 0.52, cr - 60, TY - 34, 63, { size: 11, n: 4, vy: -10, life: 0.8 });
    puff(k, u - TR - 0.52, cr - 22, TY - 22, 64, { size: 6, n: 3, vy: -8, life: 0.6 });
    wob(k, u - TR - 0.52, cr - 82, TY - 34, { dir: -1, r: 9 });

    // 光标：0.2–0.9 秒移到圆钮上，1.0–1.62 秒按住并跟着目标值走，2.4–3.2 秒移出
    const cin = inOut3(seg(u, 0.2, 0.9)), cout = inOut3(seg(u, 2.4, 3.2)), cm = cin * (1 - cout);
    const gx = TL + goal(Math.min(u, TR)) * TW;
    cursor(k, mix(480, gx + 4, cm), mix(232, TY + 6, cm), u >= D0 && u < TR ? 1 : 0);
  };

  // @element 04
  // 04 斩击复选框：点下方框，方框缩一下再转着弹回；两道月牙绕着方框划过、速度线和晶片飞出，对勾自己画出来，
  // 上方落下网点字「唰！」，随后闪一下；再点一下取消，对勾擦掉，冒出一小团烟。
  CELLS[3] = (k, w, h, u) => {
    paper(k);
    const BX = 232, BY = 124, BS = 44, T1 = 1.2, T2 = 3.6;
    // 方框：每次点击从 0.68 倍弹回 1（刚度 600、阻尼 13），同时转 (1 − 缩放) × 20°
    let y = 1;
    if (u >= T1) y = spring(u - T1, 0.68, 1, 600, 13);
    if (u >= T2) y = spring(u - T2, 0.68, 1, 600, 13);
    // 对勾：勾上 0.08 秒后用 0.24 秒画出，取消时 0.08 秒后用 0.24 秒擦掉（原作 stroke-dashoffset 过渡）
    const tick = u < T2 ? out3(seg(u, T1 + 0.08, T1 + 0.32)) : 1 - out3(seg(u, T2 + 0.08, T2 + 0.32));

    // 两道月牙画在方框后面，免得盖住方框
    slash(k, u - T1, BX + 8, BY + 2, { len: 150, ang: -0.42, thick: 13, life: 0.5 });
    slash(k, u - T1, BX - 6, BY + 12, { len: 110, ang: 2.72, thick: 7, life: 0.55 });

    k.save(); k.translate(BX, BY); k.rotate((1 - y) * 20 * Math.PI / 180); k.scale(y, y);
    k.fillStyle = P.shade; rr(k, -BS / 2 + 6, -BS / 2 + 7, BS, BS, 10); k.fill();
    k.fillStyle = '#fff'; rr(k, -BS / 2, -BS / 2, BS, BS, 10); k.fill();
    k.strokeStyle = P.ink; k.lineWidth = 3.2; k.stroke();
    if (tick > 0.001) {
      // 对勾三点取自原作 viewBox 20 的路径，放大 1.5 倍；总长约 29 px，按 tick 画出前一段
      const pts = [[-9.75, 0.75], [-3, 7.5], [9.75, -7.5]], len = 29.3;
      k.beginPath(); k.moveTo(...pts[0]); k.lineTo(...pts[1]); k.lineTo(...pts[2]);
      k.setLineDash([len * tick, len]); k.strokeStyle = P.ink; k.lineWidth = 6; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke(); k.setLineDash([]);
    }
    k.restore();
    k.font = `800 20px ${SANS}`; k.fillStyle = P.ink; k.textAlign = 'left'; k.textBaseline = 'middle';
    k.fillText('记住我', BX + BS / 2 + 14, BY + 1);

    // 勾上：速度线、晶片四散、网点拟声字，0.38 秒后闪光
    lines(k, u - T1, BX - 34, BY + 26, 41, { n: 6, dir: 2.75, len: 60, spread: 14 });
    shards(k, u - T1, BX, BY, 42, { n: 6, speed: 190, size: 6, arc: TAU, grav: 260 });
    kira(k, u - T1 - 0.38, BX + 24, BY - 22, { r: 9 });
    sfx(k, u - T1, '唰！', BX + 30, BY - 62, { width: 100, rot: -0.12, dotted: true });
    // 取消：一小团烟
    puff(k, u - T2, BX, BY, 45, { size: 7, n: 3, life: 0.4 });

    // 光标：0.2–0.9 秒移到方框上，1.1 和 3.5 秒各按 0.1 秒，4.2–4.9 秒移出
    const cin = inOut3(seg(u, 0.2, 0.9)), cout = inOut3(seg(u, 4.2, 4.9)), cm = cin * (1 - cout);
    const press = (u >= T1 - 0.1 && u < T1) || (u >= T2 - 0.1 && u < T2) ? 1 : 0;
    cursor(k, mix(480, BX + 10, cm), mix(232, BY + 10, cm), press);
  };

  // @element 05
  // 05 风暴进度条：进度条一阵一阵往前涌，前沿骑着一团会翻滚的风暴云，越载越大、涌得快时往后拖；云后扯出碎云和速度线，
  // 地上的小石子在前沿经过时浮起来，载到三成上方响起「轰隆隆」；满格时条后炸开大冲击星、云团四散、落下「砰！」，
  // 上方弹出粉色大对勾和闪光，地上留下两朵小云。
  CELLS[4] = (k, w, h, u) => {
    paper(k);
    const BW = 300, BH = 38, BXc = 270, CY = 118, L = BXc - BW / 2, R = BXc + BW / 2, TOP = CY - BH / 2, GY = CY + BH / 2 + 30;
    const LOAD = 0.6, RATE = 2.6, HS = 1 / 240;
    // 云的 12 个圆（相对位置和大小取自原作）
    const LOBES = [[0, -0.95, 1], [0.78, -0.55, 0.74], [-0.72, -0.78, 0.72], [0.36, -1.7, 0.7], [-0.4, -1.62, 0.62], [1.1, -1.32, 0.52], [-1.18, -0.28, 0.52], [0.62, 0.3, 0.5], [-0.86, 0.5, 0.52], [-1.5, 0.82, 0.38], [-2.05, 1.0, 0.24], [0.16, 0.72, 0.4]];
    const PEB = [0.14, 0.31, 0.5, 0.69, 0.87];
    const S = memo('progress', () => {
      // 按原作的演示逻辑逐格模拟一遍：目标值一阵快一阵慢地涨（这里整体加快到 RATE 倍，好在一个周期里载完），
      // 进度以 0.12–0.9 /秒追目标；云的大小、拖拽、对勾、地上小云、每块石子的浮起都是弹簧，一起积分存表。
      const N = Math.ceil(CYC / HS) + 2, A = {};
      for (const n of ['p', 'S', 'drag', 'ck', 'rs', 'l0', 'l1', 'l2', 'l3', 'l4', 'v0', 'v1', 'v2', 'v3', 'v4']) A[n] = new Float32Array(N);
      const sp = (s, to, K, D) => { for (let j = 0; j < 4; j++) { s.v += (-K * (s.x - to) - D * s.v) * HS / 4; s.x += s.v * HS / 4; } };
      const size = { x: 0, v: 0 }, lag = { x: 0, v: 0 }, ck = { x: 0, v: 0 }, rest = { x: 0, v: 0 }, lift = PEB.map(() => ({ x: 0, v: 0 }));
      let g = 0, p = 0, spd = 0, done = 0, said = 0, acc = 0; const em = [];
      for (let i = 0; i < N; i++) {
        const t = i * HS;
        if (t >= LOAD && !done) {
          const tau = t - LOAD;
          g = Math.min(1, g + HS * RATE * Math.max(0, 0.14 + 0.115 * Math.sin(tau * 2.1) + 0.07 * Math.sin(tau * 4.7)));
          const was = p; if (p < g) p = Math.min(g, p + HS * clamp((g - p) * 3, 0.12, 0.9));
          spd = mix(spd, (p - was) / HS, Math.min(1, HS * 8));
          if (p > 0.06 && spd > 0.02) { acc += HS * (4 + spd * 60); while (acc > 1) { acc -= 1; em.push([t, p, spd, em.length]); } }
          if (!said && p > 0.3) said = t;
          if (p >= 1) done = t;
        }
        const lead = L + 4 + (BW - 8) * p;
        A.p[i] = p; A.S[i] = size.x; A.drag[i] = lag.x; A.ck[i] = ck.x; A.rs[i] = rest.x;
        lift.forEach((q, j) => { A['l' + j][i] = q.x; A['v' + j][i] = q.v; });
        sp(size, done || p < 0.015 ? 0 : 10 + 25 * Math.sqrt(p), 90, 13); sp(lag, done ? 0 : spd, 120, 16);
        sp(ck, done ? 1 : 0, 260, 13); sp(rest, done ? 1 : 0, 160, 14);
        lift.forEach((q, j) => sp(q, !done && lead > L + BW * PEB[j] - 16 ? 1 : 0, 70, 7));
      }
      return { A, N, em, said, done };
    });
    const fi = clamp(u / HS, 0, S.N - 1), i0 = Math.floor(fi), i1 = Math.min(S.N - 1, i0 + 1), at = n => mix(S.A[n][i0], S.A[n][i1], fi - i0);
    const p = at('p'), done = S.done && u >= S.done, lead = L + 4 + (BW - 8) * p, F = fadeIn(u);

    // 满格时条后的大冲击星
    burst(k, u - S.done, R - 74, CY, 81, { r: 92, spikes: 15, life: 0.5 });
    // 进度条：白底、4 px 墨边、圆角 19；粉色填充，左端两道斜白高光；复位时颜色淡出
    k.save(); rr(k, L, TOP, BW, BH, 19); k.fillStyle = '#fff'; k.fill(); k.clip();
    if (p > 0) {
      k.globalAlpha = F; k.fillStyle = P.accent; k.fillRect(L, TOP, BW * p, BH);
      k.fillStyle = 'rgba(255,255,255,0.92)';
      for (const [hx, hw] of [[22, 9], [37, 6]]) if (BW * p > hx) { k.save(); k.translate(L + hx, TOP + 5); k.transform(1, 0, -0.53, 1, 0, 0); k.fillRect(0, 0, hw, 11); k.restore(); }
    }
    k.restore();
    k.strokeStyle = P.ink; k.lineWidth = 4; rr(k, L, TOP, BW, BH, 19); k.stroke();

    // 以下是每帧都画的“特效层”，复位时整体淡出
    k.save(); k.globalAlpha = F;
    // 地面线跟着填充往右画出来，带几簇小草
    const reach = clamp(p * 1.25 + (done ? 1 : 0)), gx1 = mix(L + 10, R - 10, reach);
    if (reach > 0.02) {
      k.strokeStyle = P.line; k.lineWidth = 1.4; k.beginPath(); k.moveTo(L + 10, GY); k.lineTo(gx1, GY);
      for (let x = L + 26; x < gx1 - 6; x += 37) { k.moveTo(x, GY); k.lineTo(x + 3, GY - 4); k.moveTo(x + 5, GY); k.lineTo(x + 6.5, GY - 2.5); }
      k.stroke();
    }
    // 石子：前沿经过时浮起、轻轻转，满格后落回；刚往上浮时头顶冒 3 根粉线
    PEB.forEach((pu, j) => {
      const R2 = rng(160 + j), s = R2(3.4, 5.6), ph = R2(0, TAU), rot = R2(0.5), up = at('l' + j), lv = at('v' + j), px = L + BW * pu;
      if (reach < pu - 0.04 && up < 0.01) return;
      const pts = [[-1, 0.4], [-0.5, -0.8], [0.5, -1], [1, 0.1], [0.3, 0.9]].map(([a, b]) => [a * R2(0.8, 1.2), b * R2(0.8, 1.2)]);
      const py = GY - s * 0.7 - up * (7 + s * 1.5) + Math.sin(u * 3 + ph) * 2 * up, path = new Path2D();
      k.save(); k.translate(px, py); k.rotate(rot + up * Math.sin(u * 2 + ph) * 0.5);
      pts.forEach(([a, b], n) => path[n ? 'lineTo' : 'moveTo'](a * s, b * s)); path.closePath(); shape(k, path, 1.1, s * 0.5); k.restore();
      if (up > 0.15 && up < 0.9 && lv > 0.6) {
        k.strokeStyle = P.accent; k.lineWidth = 2.4; k.beginPath();
        for (const a of [-1.9, -1.57, -1.24]) { k.moveTo(px + Math.cos(a) * (s + 5), py + Math.sin(a) * (s + 5)); k.lineTo(px + Math.cos(a) * (s + 11), py + Math.sin(a) * (s + 11)); }
        k.stroke();
      }
    });
    // 满格后地上留下的两朵小云
    const rs = Math.max(0, at('rs'));
    if (rs > 0.02) for (const [x, d] of [[L + 34, -1], [R - 40, 1]]) {
      blob(k, [[x, GY - 9 * rs, 8 * rs], [x + 8 * d, GY - 6 * rs, 6 * rs], [x - 6 * d, GY - 5 * rs, 5.5 * rs], [x + 2 * d, GY - 15 * rs, 5.5 * rs]].map(([a, b, r], n) => [a, b, r * (1 + Math.sin(u * 3 + n) * 0.06)]), 1.3, 1, true);
      k.strokeStyle = P.line; k.lineWidth = 1.4; k.beginPath();
      k.moveTo(x + d * 18, GY - 6); k.lineTo(x + d * 25, GY - 6); k.moveTo(x + d * 19, GY - 1.5); k.lineTo(x + d * 23, GY - 1.5); k.stroke();
    }
    // 风暴云：12 个圆轮流鼓起，看起来在往前滚；涌得快时上半部往后拖
    const SZ = Math.max(0, at('S')), drag = at('drag');
    if (SZ > 0.6) blob(k, LOBES.map(([lx, ly, lr], n) => {
      const ph = hash(n + 11) * TAU, lw = 1.4 + 1.2 * hash(n + 23), boil = 1 + 0.16 * Math.sin(u * lw + ph), roll = 0.82 + 0.22 * Math.sin(u * 2.6 - n * 0.9);
      return [lead + 3 + (lx + Math.cos(u * lw * 0.7 + ph) * 0.1 - drag * 1.6 * Math.max(0, -ly) * 0.5) * SZ, CY - 3 + (ly + Math.sin(u * lw * 0.7 + ph) * 0.1) * SZ, lr * SZ * boil * roll];
    }), 1.6, 1, true);
    // 对勾：满格后弹出，粗粉勾 + 4 根放射线 + 右上闪光
    const c = Math.max(0, at('ck'));
    if (c > 0.02) {
      k.save(); k.translate(BXc + 4, TOP - 56); k.rotate((1 - c) * -0.5); k.scale(c, c);
      k.strokeStyle = P.accent; k.lineWidth = 9; k.lineJoin = 'miter'; k.lineCap = 'butt';
      k.beginPath(); k.moveTo(-28, 2); k.lineTo(-8, 22); k.lineTo(30, -26); k.stroke();
      k.lineCap = 'round'; k.lineWidth = 4; k.beginPath();
      for (const [a, d] of [[-2.6, 58], [-2.95, 60], [-0.35, 56], [-0.1, 60]]) { k.moveTo(Math.cos(a) * d, Math.sin(a) * d * 0.7); k.lineTo(Math.cos(a) * (d + 13), Math.sin(a) * (d + 13) * 0.7); }
      k.stroke();
      const s = 15 * (0.9 + 0.1 * Math.sin(u * 5)), q = s * 0.14, star = new Path2D(); k.translate(74, 28);
      star.moveTo(0, -s); star.quadraticCurveTo(q, -q, s * 0.75, 0); star.quadraticCurveTo(q, q, 0, s); star.quadraticCurveTo(-q, q, -s * 0.75, 0); star.quadraticCurveTo(-q, -q, 0, -s);
      k.fillStyle = P.fill; k.fill(star); k.strokeStyle = P.ink; k.lineWidth = 2.4; k.stroke(star);
      k.restore();
    }
    k.restore();

    // 云后扯出的碎云（一半）和速度线（另一半），偶尔冒小楔
    for (const [t0, pp, sd, n] of S.em) {
      const dt = u - t0; if (dt < 0 || dt > 0.8) continue;
      const R3 = rng(900 + n), SZ0 = 10 + 25 * Math.sqrt(pp), ld = L + 4 + (BW - 8) * pp;
      if (hash(n * 3 + 1) < 0.5) puff(k, dt, ld - SZ0 * R3(0.9, 1.6), TOP - SZ0 * R3(0.1, 0.9), 900 + n, { size: R3(3, 5.5) + pp * 3, n: 2, vx: -R3(40, 90), vy: R3(-12, 4), life: R3(0.4, 0.7) });
      else lines(k, dt, ld - SZ0 * 1.4, TOP - SZ0 * R3(0.2, 1.3), 900 + n, { n: 1, dir: Math.PI, len: 30 + sd * 160, spread: 3, life: 0.3 });
      if (hash(n * 3 + 2) < 0.16) ticks(k, dt, ld + SZ0 * 1.1, TOP - SZ0 * 1.5, { dir: -0.7, n: 3, r: 4, len: 8, life: 0.35 });
    }
    // 载到三成：「轰隆隆」（满格前缩没，让位给「砰！」）和两组小楔；弹出回弹最大时字顶离卡片上沿还留几像素，所以中心放在 TOP − 58
    sfx(k, u - S.said, '轰隆隆', BXc - 34, TOP - 58, { width: 150, rot: -0.1, life: Math.min(2.9, S.done - S.said) });
    ticks(k, u - S.said, BXc + 52, TOP - 84, { dir: -0.5, n: 2, r: 4, len: 10, life: 0.6 });
    ticks(k, u - S.said, L + 8, TOP - 40, { dir: Math.PI + 0.3, n: 2, r: 4, len: 10, life: 0.6 });
    // 满格：前面再炸一个小冲击星、晶片四散、7 团烟绕一圈散开、「砰！」
    const D = S.done;
    burst(k, u - D, R - 60, CY, 82, { r: 40, life: 0.3 });
    shards(k, u - D, R - 60, CY, 83, { n: 11, speed: 270, size: 7, life: 0.9, arc: TAU });
    for (let n = 0; n < 7; n++) {
      const R4 = rng(90 + n), a = n / 7 * TAU + R4(0.5);
      puff(k, u - D, R - 70 + Math.cos(a) * 70, CY + Math.sin(a) * 34, 90 + n, { size: R4(8, 13), n: 4, vx: Math.cos(a) * 46, vy: Math.sin(a) * 30 - 8, life: R4(0.6, 1) });
    }
    sfx(k, u - D, '砰！', BXc - 26, TOP - 62, { width: 120, rot: -0.12, life: 1.05 });
  };

  // @element 06
  // 06 疾冲 Toast：通知从左边画外冲进来，被拉成一道涂抹、身后拖着速度线；落地时扬起一片尘土，落下网点字「嗖！」，
  // 右侧颤动弧、碎片和小楔；停 2.6 秒后缩成一点消失，冒一小团烟。
  CELLS[5] = (k, w, h, u) => {
    paper(k);
    const TW = 236, TH = 56, CX = 270, CY = 116, T0 = 0.8, STAY = 2.6;
    const S = memo('toast', () => {
      // 横向位置挂在弹簧上（原作 Spring(-280, 280, 18)），出场时从 −280 px 以 1000 px/s 甩出去
      const sx = track({ x0: -280, k: 280, d: 18, target: t => (t < T0 ? -280 : 0), kicks: [[T0, { x: -280, v: 1000 }]] });
      const land = sx.first(T0, x => x > -10);
      // 飞行途中约每帧（1/60 秒）有 80% 的机会从左边缘射出一道速度线
      const streak = emits(T0, land, 1 / 60, (t, i) => hash(i + 400) < 0.8);
      return { sx, land, hide: land + STAY, streak };
    });
    const x = S.sx.x(u), v = S.sx.v(u), st = 1 + Math.min(1.5, Math.abs(v) * 0.0017);
    // 收起：缩放从 1 弹向 0（刚度 500、阻尼 26）
    const sc = u < S.hide ? 1 : Math.max(0, spring(u - S.hide, 1, 0, 500, 26));
    const show = u >= T0 && !(u > S.hide && sc < 0.03);

    for (const [t0, i] of S.streak) lines(k, u - t0, CX + S.sx.x(t0) - TW / 2 - 6, CY + hash(i + 410) * 28 - 14, 420 + i, { n: 1, dir: Math.PI, len: 80, spread: 2, life: 0.22 });
    if (show) {
      k.save(); k.translate(CX + x, CY); k.scale(st * sc, sc / Math.sqrt(st));
      k.fillStyle = P.shade; rr(k, -TW / 2 + 6, -TH / 2 + 7, TW, TH, 15); k.fill();
      k.fillStyle = '#fff'; rr(k, -TW / 2, -TH / 2, TW, TH, 15); k.fill(); k.strokeStyle = P.ink; k.lineWidth = 3.2; k.stroke();
      // 左侧圆形图标：主色底、墨边、白色对勾
      const ix = -TW / 2 + 28;
      k.beginPath(); k.arc(ix, 0, 14, 0, TAU); k.fillStyle = P.pri; k.fill(); k.strokeStyle = P.ink; k.lineWidth = 2.4; k.stroke();
      k.beginPath(); k.moveTo(ix - 4.9, 0.4); k.lineTo(ix - 1.5, 3.8); k.lineTo(ix + 4.9, -3.8);
      k.strokeStyle = '#fff'; k.lineWidth = 3; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke();
      k.font = `700 15px ${SANS}`; k.fillStyle = P.ink; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText('保存成功！', ix + 24, 1);
      k.font = `900 15px ${SANS}`; k.fillStyle = P.dim; k.textAlign = 'center'; k.fillText('✕', TW / 2 - 27, 1);
      k.restore();
    }
    // 落地：往回射的速度线、底部 3 团尘土、右侧一小团烟、碎片、小楔、网点拟声字、颤动弧
    const Ld = S.land, lx = CX + S.sx.x(Ld);
    lines(k, u - Ld, lx - TW / 2 - 4, CY, 30, { n: 9, dir: Math.PI, len: 70, spread: 18, life: 0.4 });
    [-0.5, -0.36, -0.2].forEach((f, j) => {
      const R = rng(31 + j);
      puff(k, u - Ld, lx + TW * f, CY + TH / 2 + 4, 31 + j, { size: R(8, 12), n: 4, vx: -R(10, 30), vy: -8, life: R(0.7, 1) });
    });
    puff(k, u - Ld, lx + TW / 2 + 8, CY + 10, 35, { size: 7, n: 3, vx: 20, life: 0.6 });
    shards(k, u - Ld, lx - TW / 2, CY + 12, 36, { n: 4, size: 4, dir: Math.PI + 0.5, arc: 1.6 });
    ticks(k, u - Ld, lx + 30, CY + TH / 2 + 12, { dir: 0.5, n: 2, r: 4, len: 16 });
    sfx(k, u - Ld, '嗖！', lx - 34, CY - 58, { width: 110, rot: -0.1, dotted: true });
    wob(k, u - Ld, lx + TW / 2 + 6, CY, { dir: 1 });
    // 收起时中间冒一小团烟
    puff(k, u - S.hide, CX, CY, 71, { size: 9, n: 4, life: 0.5 });
  };

  // @shared
  // （本包目前没有跨元素共用的代码）
  // @end
  return { width: CW, height: CH, cycle: CYC, cells: CELLS, fonts: [] };
});
