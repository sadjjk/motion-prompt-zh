/* Motion Prompt · pack "webfx" · MIT License (c) 2026 sadjjk · https://reactbits.dev/ */
MotionPrompt.pack('webfx', function () {
  // @kit
  // 网页特效（每格 539x208、6.4 秒周期；每格都是只依赖时间 u 的纯函数）
  // 效果思路参考 React Bits（David Haz）的组件说明与在线演示，代码为本仓库独立的 Canvas 2D 实现，未复制或移植其源码。
  // 需要用户操作的效果用模拟光标做成循环演示：0–5.4 秒展示，5.4–6.4 秒复位。随机按下标确定性生成。
  const CW = 539, CH = 208;
  const CYC = 6.4;
  const SHOW = 5.4;                                   // 展示段结束、复位段开始的时刻
  const TAU = Math.PI * 2;
  // 系统字体栈：不打包字体文件
  const SANS = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif";
  const MONO = "'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const seg = (u, a, b) => clamp((u - a) / (b - a));
  const inOut3 = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out3 = t => 1 - Math.pow(1 - t, 3);
  // 确定性"随机"：同一下标永远得到同一个 0..1 的值
  const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  // 复位段：0 = 展示中，1 = 完全复位（淡出）；fadeIn = 1 - resetK
  const resetK = u => inOut3(seg(u, SHOW, SHOW + 0.6));
  const fadeIn = u => 1 - resetK(u);
  // 光标在场程度：a→b 入场、c→d 离场（0..1）
  const presence = (u, a, b, c, d) => inOut3(seg(u, a, b)) * (1 - inOut3(seg(u, c, d)));
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

  function txt(k, s, x, y, f, col, align = 'left', base = 'alphabetic') {
    k.font = f; k.fillStyle = col; k.textAlign = align; k.textBaseline = base; k.fillText(s, x, y);
  }
  function rr(k, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
    k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
  }
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const lerpC = (a, b, t) => [Math.round(mix(a[0], b[0], t)), Math.round(mix(a[1], b[1], t)), Math.round(mix(a[2], b[2], t))];
  // 关键帧路径：kf = [[t, x, y], …]，段间 inOut3 缓动；用于模拟光标
  const path = (kf, u) => {
    if (u <= kf[0][0]) return [kf[0][1], kf[0][2]];
    for (let i = 1; i < kf.length; i++) if (u < kf[i][0]) { const a = kf[i - 1], b = kf[i], e = inOut3((u - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; }
    const z = kf[kf.length - 1]; return [z[1], z[2]];
  };
  // 模拟鼠标指针（press 0→1 为按下；dark = 黑底白边）
  function cursor(k, x, y, press = 0, dark = false) {
    const s = 1 - 0.12 * press;
    k.save(); k.translate(x, y); k.scale(s, s);
    k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.5, 13); k.lineTo(7.5, 19.5); k.lineTo(10.5, 18.2); k.lineTo(7.6, 11.8); k.lineTo(13, 11.8); k.closePath();
    k.fillStyle = dark ? '#16151B' : '#FFFFFF'; k.fill(); k.strokeStyle = dark ? '#FFFFFF' : '#16151B'; k.lineWidth = 1.3; k.lineJoin = 'round'; k.stroke();
    k.restore();
  }
  // 点击涟漪（t 0→1）
  function ripple(k, x, y, t, col = '255,255,255') {
    if (t <= 0 || t >= 1) return;
    k.strokeStyle = `rgba(${col},${0.6 * (1 - t)})`; k.lineWidth = 1.5;
    k.beginPath(); k.arc(x, y, 5 + 26 * out3(t), 0, TAU); k.stroke();
  }
  const CELLS = [];

  // @element 01
  // 01 物理球池：26 个硬球从上方落进深色框里堆成一池，重力 1600 px/s²；
  // 1.6–3.4 秒模拟光标贴着池底从左扫到右（推开半径 30），把球拱起、互相撞开；4.0 秒在中间点击，200 px 内的球被炸开后再落回。
  // 物理按固定步长 1/120 秒从 0 时刻积分并整段预烘焙成 60 fps 的帧表，同一时刻画面恒定；5.4–6.0 秒球层淡出，0 时刻球都在框外，循环无缝。
  const BP_N = 26, BP_FPS = 60, BP_SUB = 2;
  const BP_L = 12, BP_R = 527, BP_B = 196;            // 框的左右墙与地面（无顶）
  const BP_G = 1600, BP_E = 0.32, BP_PUSH = 30, BP_BLAST = 200, BP_CLICK = 4.0;
  const BP_COL = ['#FF6B5A', '#FFC94A', '#3ED6A4', '#4FA3FF', '#A98BFF', '#F2EFE8'];
  const BP_KF = [[1.3, -40, 186], [1.6, 30, 178], [3.4, 500, 168], [3.7, 420, 140], [BP_CLICK, 270, 150], [4.5, 300, 120], [5.3, 580, 60]];
  let BP_FRAMES = null;
  function BP_bake() {
    const r = [], x = [], y = [], vx = [], vy = [];
    for (let i = 0; i < BP_N; i++) {
      r[i] = 13 + 9 * hash(i * 3 + 1);
      x[i] = BP_L + r[i] + (BP_R - BP_L - 2 * r[i]) * hash(i * 3 + 2);
      y[i] = -30 - i * 18; vx[i] = (hash(i * 3 + 3) - 0.5) * 120; vy[i] = 0;
    }
    const n = Math.ceil(CYC * BP_FPS) + 1, dt = 1 / (BP_FPS * BP_SUB);
    const frames = [];
    let [cx, cy] = path(BP_KF, 0), blasted = false;
    for (let f = 0; f < n; f++) {
      const fr = new Float32Array(BP_N * 2);
      for (let i = 0; i < BP_N; i++) { fr[i * 2] = x[i]; fr[i * 2 + 1] = y[i]; }
      frames.push(fr);
      for (let s = 0; s < BP_SUB; s++) {
        const t = (f * BP_SUB + s + 1) * dt;
        const [nx, ny] = path(BP_KF, t), cvx = (nx - cx) / dt, cvy = (ny - cy) / dt;
        cx = nx; cy = ny;
        const pushing = t > 1.5 && t < 3.6;
        if (!blasted && t >= BP_CLICK) {
          blasted = true;
          for (let i = 0; i < BP_N; i++) {
            const dx = x[i] - cx, dy = y[i] - cy, d = Math.hypot(dx, dy) || 1;
            if (d < BP_BLAST) { const p = 1100 * (1 - d / BP_BLAST); vx[i] += dx / d * p; vy[i] += dy / d * p - 260 * (1 - d / BP_BLAST); }
          }
        }
        for (let i = 0; i < BP_N; i++) { vy[i] += BP_G * dt; vx[i] *= 0.999; x[i] += vx[i] * dt; y[i] += vy[i] * dt; }
        for (let it = 0; it < 3; it++) {
          for (let i = 0; i < BP_N; i++) for (let j = i + 1; j < BP_N; j++) {
            const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy), m = r[i] + r[j];
            if (d >= m || d === 0) continue;
            const ux = dx / d, uy = dy / d, o = (m - d) / 2;
            x[i] -= ux * o; y[i] -= uy * o; x[j] += ux * o; y[j] += uy * o;
            const vn = (vx[j] - vx[i]) * ux + (vy[j] - vy[i]) * uy;
            if (vn < 0) { const q = -(1 + BP_E) * vn / 2; vx[i] -= ux * q; vy[i] -= uy * q; vx[j] += ux * q; vy[j] += uy * q; }
          }
          for (let i = 0; i < BP_N; i++) {
            if (pushing) {
              const dx = x[i] - cx, dy = y[i] - cy, d = Math.hypot(dx, dy), m = r[i] + BP_PUSH;
              if (d < m && d > 0) {
                const ux = dx / d, uy = dy / d; x[i] += ux * (m - d); y[i] += uy * (m - d);
                const rel = (cvx * ux + cvy * uy) - (vx[i] * ux + vy[i] * uy);
                if (rel > 0) { vx[i] += ux * rel * 1.1; vy[i] += uy * rel * 1.1; }
              }
            }
            if (x[i] < BP_L + r[i]) { x[i] = BP_L + r[i]; if (vx[i] < 0) vx[i] *= -BP_E; }
            if (x[i] > BP_R - r[i]) { x[i] = BP_R - r[i]; if (vx[i] > 0) vx[i] *= -BP_E; }
            if (y[i] > BP_B - r[i]) { y[i] = BP_B - r[i]; if (vy[i] > 0) vy[i] *= -BP_E; vx[i] *= 0.985; }
          }
        }
      }
    }
    BP_FRAMES = { frames, r };
  }
  CELLS[0] = (k, w, h, u) => {
    if (!BP_FRAMES) BP_bake();
    k.fillStyle = '#0B0C11'; k.fillRect(0, 0, CW, CH);
    k.fillStyle = '#14151D'; rr(k, BP_L - 2, 10, BP_R - BP_L + 4, BP_B - 8, 16); k.fill();
    txt(k, '把重力玩起来', CW / 2, 92, `700 34px ${SANS}`, 'rgba(244,240,232,.92)', 'center');
    txt(k, 'PUSH · CLICK · DROP', CW / 2, 120, `500 11px ${MONO}`, 'rgba(244,240,232,.4)', 'center');
    const fr = BP_FRAMES.frames[Math.min(BP_FRAMES.frames.length - 1, Math.floor(u * BP_FPS))], R = BP_FRAMES.r;
    const a = fadeIn(u);
    if (a > 0) {
      k.save(); rr(k, BP_L - 2, 10, BP_R - BP_L + 4, BP_B - 8, 16); k.clip(); k.globalAlpha = a;
      for (let i = 0; i < BP_N; i++) {
        const x = fr[i * 2], y = fr[i * 2 + 1], r = R[i];
        if (y < -r) continue;
        k.fillStyle = BP_COL[i % BP_COL.length]; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
        const g = k.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x - r * 0.35, y - r * 0.4, r * 1.25);
        g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.35, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
        k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
      }
      k.restore();
    }
    const [cx, cy] = path(BP_KF, u);
    const press = u > BP_CLICK - 0.12 && u < BP_CLICK + 0.12 ? 1 : 0;
    ripple(k, cx, cy, (u - BP_CLICK) / 0.6);
    if (u > 1.3 && u < 5.3) cursor(k, cx, cy, press);
  };

  // @element 02
  // 02 撕贴纸：白边模切贴纸（160×140、圆角 22）贴在浅色点阵底上；模拟光标 0.3–1.0 秒移到右下角按住，
  // 1.2–3.2 秒向左上拖到 (222, 72)，折线为拖点与角点连线的中垂线，翻起部分按折线镜像画成背面，并在贴着的一侧投下阴影；
  // 3.6 秒松手，翻起量按阻尼振荡 e^(−4.5t)·cos(8t) 回落贴平，光标 3.9–4.8 秒移出画面
  const ST_X = 189, ST_Y = 34, ST_W = 160, ST_H = 140, ST_RAD = 22;
  const ST_C = [ST_X + ST_W, ST_Y + ST_H], ST_T = [222, 72];
  function ST_face(k) {
    k.fillStyle = '#FFFFFF'; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
    const g = k.createLinearGradient(ST_X, ST_Y, ST_X + ST_W, ST_Y + ST_H);
    g.addColorStop(0, '#FF7A59'); g.addColorStop(1, '#FFC24B');
    k.fillStyle = g; rr(k, ST_X + 8, ST_Y + 8, ST_W - 16, ST_H - 16, ST_RAD - 7); k.fill();
    txt(k, '嗨！', ST_X + ST_W / 2, ST_Y + 84, `800 50px ${SANS}`, '#FFFFFF', 'center');
    txt(k, 'PEEL ME', ST_X + ST_W / 2, ST_Y + 112, `700 11px ${MONO}`, 'rgba(255,255,255,.85)', 'center');
  }
  function ST_amount(u) {
    if (u < 3.6) return inOut3(seg(u, 1.2, 3.2));
    const t = u - 3.6; return Math.max(0, Math.exp(-4.5 * t) * Math.cos(8 * t));
  }
  CELLS[1] = (k, w, h, u) => {
    k.fillStyle = '#E9E6DF'; k.fillRect(0, 0, CW, CH);
    k.fillStyle = 'rgba(22,21,27,.12)';
    for (let gx = 14; gx < CW; gx += 18) for (let gy = 14; gy < CH; gy += 18) k.fillRect(gx, gy, 1.5, 1.5);
    const f = ST_amount(u);
    const P = [mix(ST_C[0], ST_T[0], f), mix(ST_C[1], ST_T[1], f)];
    const dx = ST_C[0] - P[0], dy = ST_C[1] - P[1], L = Math.hypot(dx, dy);
    // 贴着的投影
    k.save(); k.shadowColor = 'rgba(40,30,20,.18)'; k.shadowBlur = 6; k.shadowOffsetY = 2;
    if (L < 0.5) { ST_face(k); k.restore(); }
    else {
      k.restore();
      const nx = dx / L, ny = dy / L, Mx = (ST_C[0] + P[0]) / 2, My = (ST_C[1] + P[1]) / 2;
      // 折线一侧的大半平面（side = +1 为角点一侧）
      const half = side => {
        const ox = Mx + nx * 2000 * side, oy = My + ny * 2000 * side, tx = -ny * 2000, ty = nx * 2000;
        k.beginPath(); k.moveTo(Mx + tx, My + ty); k.lineTo(Mx - tx, My - ty); k.lineTo(ox - tx, oy - ty); k.lineTo(ox + tx, oy + ty); k.closePath();
      };
      // 贴着的部分
      k.save(); half(-1); k.clip();
      k.shadowColor = 'rgba(40,30,20,.18)'; k.shadowBlur = 6; k.shadowOffsetY = 2; ST_face(k);
      k.restore();
      // 翻起的部分：按折线镜像 X' = X − 2((X − M)·n)n
      const d0 = Mx * nx + My * ny;
      k.save();
      k.setTransform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * d0 * nx, 2 * d0 * ny);
      half(1); k.clip();
      k.shadowColor = 'rgba(40,30,20,.3)'; k.shadowBlur = 14; k.shadowOffsetX = 3; k.shadowOffsetY = 5;
      k.fillStyle = '#F3F1EC'; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
      k.shadowColor = 'transparent';
      const g = k.createLinearGradient(Mx, My, Mx + nx * L * 0.6, My + ny * L * 0.6);
      g.addColorStop(0, 'rgba(120,110,95,.32)'); g.addColorStop(0.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(210,205,196,.25)');
      k.fillStyle = g; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
      k.restore();
    }
    // 光标：移到角点 → 按住拖动 → 松手移出
    let cp, press = 0;
    if (u < 1.0) cp = path([[0.3, 590, 240], [1.0, ST_C[0] - 3, ST_C[1] - 3]], u);
    else if (u < 3.6) { cp = [P[0] - 3, P[1] - 3]; press = seg(u, 1.0, 1.15); }
    else cp = path([[3.9, ST_T[0] - 3, ST_T[1] - 3], [4.8, 590, 30]], u);
    if (u > 0.3 && u < 4.8) cursor(k, cp[0], cp[1], press, true);
  };

  // @element 03
  // 03 压感文字：一行 76 px 的大写 PRESSURE，每个字母按与模拟光标的距离求权重 w = e^(−(dx/60)²)·e^(−(dy/70)²)；
  // 横向缩放 0.78→1.45、纵向 1→1.08，描边 0→3 px 加粗，颜色由灰 #9A97A3 变墨 #16151B，整行按当前宽度重新居中；
  // 光标 0.2–0.8 秒入场，左右来回扫过三次，4.4–5.2 秒离场，权重随光标在场程度回到 0
  const PT_WORD = 'PRESSURE', PT_SIZE = 76, PT_GAP = 4, PT_BASE = 140;
  const PT_KF = [[0.2, 300, 250], [0.8, 70, 112], [2.2, 470, 104], [3.4, 120, 110], [4.4, 330, 106], [5.2, 330, 250]];
  const PT_GRAY = [154, 151, 163], PT_INK = [22, 21, 27];
  CELLS[2] = (k, w, h, u) => {
    k.fillStyle = '#F4F2EE'; k.fillRect(0, 0, CW, CH);
    txt(k, '光标越近，字越宽越粗', 24, 30, `600 12px ${SANS}`, '#8E8A97');
    const [cx, cy] = path(PT_KF, u);
    const on = inOut3(seg(u, 0.2, 0.8)) * (1 - inOut3(seg(u, 4.4, 5.2)));
    k.font = `800 ${PT_SIZE}px ${SANS}`;
    const gw = [...PT_WORD].map(c => k.measureText(c).width);
    // 中性排版（w = 0）下的字母中心，用来求距离，避免宽度变化反过来影响权重
    const nTot = gw.reduce((s, v) => s + v * 0.78, 0) + PT_GAP * (gw.length - 1);
    let nx = (CW - nTot) / 2;
    const wt = gw.map(v => { const c = nx + v * 0.39; nx += v * 0.78 + PT_GAP; const dx = (cx - c) / 60, dy = (cy - (PT_BASE - 28)) / 70; return on * Math.exp(-dx * dx) * Math.exp(-dy * dy); });
    const sx = wt.map(q => mix(0.78, 1.45, q));
    const tot = gw.reduce((s, v, i) => s + v * sx[i], 0) + PT_GAP * (gw.length - 1);
    let x = (CW - tot) / 2;
    k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.lineJoin = 'round';
    [...PT_WORD].forEach((c, i) => {
      const q = wt[i], col = rgb(lerpC(PT_GRAY, PT_INK, clamp(q * 1.4)));
      k.save(); k.translate(x, PT_BASE); k.scale(sx[i], mix(1, 1.08, q));
      k.fillStyle = col; k.fillText(c, 0, 0);
      if (q > 0.02) { k.strokeStyle = col; k.lineWidth = 3 * q / sx[i]; k.strokeText(c, 0, 0); }
      k.restore();
      x += gw[i] * sx[i] + PT_GAP;
    });
    k.fillStyle = 'rgba(22,21,27,.1)'; k.fillRect(24, PT_BASE + 18, CW - 48, 1);
    if (u > 0.2 && u < 5.2) cursor(k, cx, cy, 0, true);
  };
  // @element 04
  // 04 磁力线阵：24×9 根短线排成固定网格，平时随一道缓慢的正弦波轻轻摆动；
  // 光标 0.4–1.0 秒入场后，每根线按在场程度转向光标（线两端对称，转角按 π 取最短方向），离光标 120 px 内变长变亮；
  // 3.6 秒点击，一圈波以 420 px/s 向外扩散，波经过时每根线在 0.5 秒内多转半圈；光标 4.5–5.2 秒离场，线回到波浪摆动
  const ML_COLS = 24, ML_ROWS = 9, ML_CLICK = 3.6, ML_WAVE = 420;
  const ML_KF = [[0.4, -30, 150], [1.0, 120, 120], [2.0, 300, 60], [2.8, 420, 140], [ML_CLICK, 270, 104], [4.4, 140, 70], [5.2, -40, 40]];
  const ML_DIM = [88, 94, 120], ML_HOT = [124, 243, 208];
  const wrapH = a => a - Math.PI * Math.round(a / Math.PI);
  CELLS[3] = (k, w, h, u) => {
    k.fillStyle = '#0D0E13'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(ML_KF, u), p = presence(u, 0.4, 1.0, 4.5, 5.2), ct = u - ML_CLICK;
    const sx = CW / ML_COLS, sy = CH / ML_ROWS;
    k.lineCap = 'round';
    for (let r = 0; r < ML_ROWS; r++) for (let c = 0; c < ML_COLS; c++) {
      const x = (c + 0.5) * sx, y = (r + 0.5) * sy, d = Math.hypot(cx - x, cy - y);
      const rest = -Math.PI / 4 + 0.5 * Math.sin(TAU * u / CYC + c * 0.35 + r * 0.5);
      let a = rest + wrapH(Math.atan2(cy - y, cx - x) - rest) * p;
      if (ct > 0) a += Math.PI * out3(seg(ct, d / ML_WAVE, d / ML_WAVE + 0.5));
      const near = p * Math.exp(-(d / 120) * (d / 120));
      const len = 7 + 6 * near, ex = Math.cos(a) * len / 2, ey = Math.sin(a) * len / 2;
      k.strokeStyle = rgb(lerpC(ML_DIM, ML_HOT, near)); k.lineWidth = 2 + 0.6 * near;
      k.beginPath(); k.moveTo(x - ex, y - ey); k.lineTo(x + ex, y + ey); k.stroke();
    }
    ripple(k, ML_KF[4][1], ML_KF[4][2], ct / 0.6);
    if (u > 0.4 && u < 5.2) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
  };

  // @element 05
  // 05 透镜点阵：13 px 间距的点阵按横向三色渐变着色，亮度随两道斜向正弦波呼吸；
  // 光标带着半径 72 px 的透镜移动：1.0–2.6 秒为放大模式（透镜内的点按 d·(1+0.9t²) 向外推开并变大，t = 1 − d/72），
  // 2.6–3.0 秒过渡到漩涡模式（点绕光标转 2.2t² 弧度），光标 0.3–1.0 秒入场、4.6–5.3 秒离场
  const DF_S = 13, DF_R = 72;
  const DF_KF = [[0.3, -40, 120], [1.0, 110, 104], [2.6, 250, 90], [3.0, 300, 110], [4.6, 430, 100], [5.3, 600, 80]];
  const DF_A = [106, 92, 255], DF_B = [34, 211, 238], DF_C = [244, 114, 182];
  CELLS[4] = (k, w, h, u) => {
    k.fillStyle = '#0A0A12'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(DF_KF, u), p = presence(u, 0.3, 1.0, 4.6, 5.3), sw = inOut3(seg(u, 2.6, 3.0));
    const mag = p * (1 - 0.6 * sw), swirl = p * sw;
    const cols = Math.floor(CW / DF_S), rows = Math.floor(CH / DF_S);
    const ox = (CW - (cols - 1) * DF_S) / 2, oy = (CH - (rows - 1) * DF_S) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let x = ox + c * DF_S, y = oy + r * DF_S;
      const fx = x / CW, col = fx < 0.5 ? lerpC(DF_A, DF_B, fx * 2) : lerpC(DF_B, DF_C, fx * 2 - 1);
      let br = 0.38 + 0.22 * Math.sin(TAU * u / CYC * 2 - x * 0.02 + y * 0.03) + 0.12 * Math.sin(TAU * u / CYC - y * 0.05);
      let rad = 1.5;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d < DF_R && p > 0) {
        const t = 1 - d / DF_R, s = 1 + 0.9 * mag * t * t, an = swirl * 2.2 * t * t;
        const ca = Math.cos(an), sa = Math.sin(an);
        x = cx + (dx * ca - dy * sa) * s; y = cy + (dx * sa + dy * ca) * s;
        rad += 2.2 * t * (mag + 0.5 * swirl); br = mix(br, 1, t * p);
      }
      k.globalAlpha = clamp(br); k.fillStyle = rgb(col);
      k.beginPath(); k.arc(x, y, rad, 0, TAU); k.fill();
    }
    k.globalAlpha = 1;
    if (p > 0.01) {
      k.strokeStyle = `rgba(255,255,255,${0.22 * p})`; k.lineWidth = 1.2;
      k.beginPath(); k.arc(cx, cy, DF_R, 0, TAU); k.stroke();
      const g = k.createRadialGradient(cx - 24, cy - 28, 0, cx, cy, DF_R);
      g.addColorStop(0, `rgba(255,255,255,${0.1 * p})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      k.fillStyle = g; k.beginPath(); k.arc(cx, cy, DF_R, 0, TAU); k.fill();
    }
    if (u > 0.3 && u < 5.3) cursor(k, cx, cy);
  };

  // @element 06
  // 06 字符故障墙：49×13 个等宽字符铺满画面，每格在一个周期里换字 2–8 次（次数与起点按下标确定），换字瞬间闪亮后 0.18 秒内变暗，颜色在 4 色里切换；
  // 光标 60 px 内的字符每秒乱换 20 次并泛白；3.5 秒点击，光标上下 46 px 内的行被横向撕开最多 ±30 px、染成洋红，0.25 秒衰减；四周暗角
  const LG_CW = 11, LG_CH = 17, LG_COLS = 49, LG_ROWS = 13, LG_CLICK = 3.5;
  const LG_G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>=?@[]{}';
  const LG_PAL = [[31, 122, 85], [61, 220, 151], [76, 201, 240], [123, 97, 255]];
  const LG_KF = [[0.4, -30, 60], [1.2, 140, 90], [2.4, 330, 60], [LG_CLICK, 300, 120], [4.4, 430, 150], [5.1, 590, 110]];
  CELLS[5] = (k, w, h, u) => {
    k.fillStyle = '#05070A'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(LG_KF, u), p = presence(u, 0.4, 1.0, 4.4, 5.1), ct = u - LG_CLICK;
    const tear = ct > 0 ? Math.exp(-ct / 0.25) : 0;
    k.font = `600 13px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
    const oy = (CH - LG_ROWS * LG_CH) / 2;
    for (let r = 0; r < LG_ROWS; r++) {
      const y = oy + (r + 0.5) * LG_CH;
      const torn = tear > 0.01 && Math.abs(y - LG_KF[3][2]) < 46;
      const shift = torn ? (hash(r * 5.3 + 1) - 0.5) * 60 * tear : 0;
      for (let c = 0; c < LG_COLS; c++) {
        const i = r * LG_COLS + c, x = (c + 0.5) * LG_CW + shift;
        const n = 2 + Math.floor(hash(i * 7.1) * 7), o = hash(i * 3.3), f = (u / CYC + o) * n;
        const slot = Math.floor(f) % n, since = (f - Math.floor(f)) * CYC / n;
        let gi = Math.floor(hash(i * 13 + slot * 7.7) * LG_G.length);
        let col = LG_PAL[Math.floor(hash(i * 5.9 + slot * 3.1) * LG_PAL.length)];
        let br = 0.42 + 0.58 * Math.exp(-since / 0.18);
        const d = Math.hypot(x - cx, y - cy), near = p * Math.exp(-(d / 60) * (d / 60));
        if (near > 0.15) { gi = Math.floor(hash(i * 1.7 + Math.floor(u * 20) * 0.37) * LG_G.length); col = lerpC(col, [235, 255, 245], near); br = mix(br, 1, near); }
        if (torn && hash(i * 9.1) < 0.45) { col = lerpC(col, [255, 61, 127], tear); br = mix(br, 1, tear); }
        k.globalAlpha = br; k.fillStyle = rgb(col); k.fillText(LG_G[gi], x, y);
      }
    }
    k.globalAlpha = 1;
    const v = k.createRadialGradient(CW / 2, CH / 2, 60, CW / 2, CH / 2, 300);
    v.addColorStop(0, 'rgba(5,7,10,0)'); v.addColorStop(1, 'rgba(5,7,10,.85)');
    k.fillStyle = v; k.fillRect(0, 0, CW, CH);
    ripple(k, LG_KF[3][1], LG_KF[3][2], ct / 0.6);
    if (u > 0.4 && u < 5.1) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
  };

  // @element 07
  // 07 光标点亮网格：26 px 方格铺满深色画面，光标经过的格子立刻亮起，再按 e^(−Δt/0.45) 渐暗，形成一条拖尾；
  // 格子颜色从左到右由粉 #FF4D8D 渐变到紫 #7A5CFF；3.4 秒点击，一圈亮格以 360 px/s 向外扩散并在 1.2 秒内减弱
  const CG_S = 26, CG_CLICK = 3.4;
  const CG_KF = [[0.3, -30, 40], [1.2, 180, 60], [2.0, 330, 150], [2.8, 470, 70], [CG_CLICK, 300, 110], [4.4, 90, 160], [5.0, -30, 120]];
  const CG_A = [255, 77, 141], CG_B = [122, 92, 255];
  CELLS[6] = (k, w, h, u) => {
    k.fillStyle = '#0C0B12'; k.fillRect(0, 0, CW, CH);
    const cols = Math.ceil(CW / CG_S), rows = Math.ceil(CH / CG_S), ox = (CW - cols * CG_S) / 2;
    const lit = new Float32Array(cols * rows);
    for (let s = Math.max(0.3, u - 1.6); s <= Math.min(u, 5.0); s += 1 / 90) {
      const [px, py] = path(CG_KF, s), c = Math.floor((px - ox) / CG_S), r = Math.floor(py / CG_S);
      if (c >= 0 && c < cols && r >= 0 && r < rows) lit[r * cols + c] = Math.max(lit[r * cols + c], Math.exp(-(u - s) / 0.45));
    }
    const ct = u - CG_CLICK;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = ox + c * CG_S, y = r * CG_S;
      let v = lit[r * cols + c];
      if (ct > 0 && ct < 1.2) {
        const d = Math.hypot(x + CG_S / 2 - CG_KF[4][1], y + CG_S / 2 - CG_KF[4][2]), q = (d - ct * 360) / 22;
        v = Math.max(v, 0.8 * Math.exp(-q * q) * (1 - ct / 1.2));
      }
      v *= fadeIn(u);
      k.strokeStyle = 'rgba(255,255,255,.06)'; k.lineWidth = 1; k.strokeRect(x + 0.5, y + 0.5, CG_S, CG_S);
      if (v > 0.01) {
        k.fillStyle = rgb(lerpC(CG_A, CG_B, c / (cols - 1))); k.globalAlpha = 0.9 * v;
        rr(k, x + 2, y + 2, CG_S - 3, CG_S - 3, 3); k.fill(); k.globalAlpha = 1;
      }
    }
    const [cx, cy] = path(CG_KF, u);
    ripple(k, CG_KF[4][1], CG_KF[4][2], ct / 0.6);
    if (u > 0.3 && u < 5.0) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
  };

  // @element 08
  // 08 等高线地形：高度场 h(x, z) 由三组正弦波叠加，相位每周期转一圈；用 64×32 网格的 marching squares 在 13 个高度上求等高线，
  // 按透视投影成一片起伏的发光线条地形（远处变暗）。光标在地面上移动时把它下面的地形抬高 1.1（高斯半径 0.28），
  // 3.5 秒点击，一圈光环以每秒 1.6 个单位从点击处扩散，经过的线条变白
  const TP_NX = 64, TP_NZ = 32, TP_X0 = -3, TP_X1 = 3, TP_Z1 = 1.4, TP_CLICK = 3.5;
  const TP_LV = Array.from({ length: 13 }, (_, i) => -0.8 + i * 0.2);
  const TP_KF = [[0.3, -2.4, 0.25], [1.2, -0.9, 0.35], [2.4, 0.5, 0.65], [TP_CLICK, 0.0, 0.42], [4.4, 1.0, 0.3], [5.2, 2.8, 0.2]];
  const TP_proj = (x, z, y) => { const D = 0.8 + 2.6 * z; return [CW / 2 + x * 200 / D, 20 + 150 / D - y * 60 / D]; };
  CELLS[7] = (k, w, h, u) => {
    const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#04060C'); bg.addColorStop(1, '#0A1424');
    k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
    const ph = TAU * u / CYC, p = presence(u, 0.3, 1.0, 4.5, 5.2), [wx, wz] = path(TP_KF, u), ct = u - TP_CLICK;
    const hf = (x, z) => 0.42 * Math.sin(1.1 * x + 2.1 * z + ph) + 0.28 * Math.sin(1.6 * x - 6.3 * z - ph) + 0.18 * Math.cos(3.1 * x + 5.1 * z + 2 * ph)
      + 1.1 * p * Math.exp(-((x - wx) ** 2 + (z - wz) ** 2) / 0.08);
    const dx = (TP_X1 - TP_X0) / TP_NX, dz = TP_Z1 / TP_NZ, H = [];
    for (let j = 0; j <= TP_NZ; j++) for (let i = 0; i <= TP_NX; i++) H.push(hf(TP_X0 + i * dx, j * dz));
    const buckets = new Map();
    const add = (key, a, b) => { let arr = buckets.get(key); if (!arr) buckets.set(key, arr = []); arr.push(a, b); };
    const ringR = ct > 0 && ct < 1.6 ? ct * 1.6 : -9;
    for (let j = 0; j < TP_NZ; j++) for (let i = 0; i < TP_NX; i++) {
      const v0 = H[j * (TP_NX + 1) + i], v1 = H[j * (TP_NX + 1) + i + 1], v2 = H[(j + 1) * (TP_NX + 1) + i + 1], v3 = H[(j + 1) * (TP_NX + 1) + i];
      const x0 = TP_X0 + i * dx, z0 = j * dz;
      const lo = Math.min(v0, v1, v2, v3), hi = Math.max(v0, v1, v2, v3);
      TP_LV.forEach((L, li) => {
        if (L < lo || L > hi) return;
        const pts = [];
        const e = (va, vb, xa, za, xb, zb) => { if ((va < L) !== (vb < L)) { const t = (L - va) / (vb - va); pts.push([mix(xa, xb, t), mix(za, zb, t)]); } };
        e(v0, v1, x0, z0, x0 + dx, z0); e(v1, v2, x0 + dx, z0, x0 + dx, z0 + dz); e(v2, v3, x0 + dx, z0 + dz, x0, z0 + dz); e(v3, v0, x0, z0 + dz, x0, z0);
        for (let q = 0; q + 1 < pts.length; q += 2) {
          const mx = (pts[q][0] + pts[q + 1][0]) / 2, mz = (pts[q][1] + pts[q + 1][1]) / 2;
          const fog = Math.min(3, Math.floor(mz / TP_Z1 * 4));
          const hot = ringR > 0 && Math.abs(Math.hypot(mx - TP_KF[3][1], (mz - TP_KF[3][2]) * 2) - ringR) < 0.14 ? 1 : 0;
          add(li * 10 + fog * 2 + hot, TP_proj(pts[q][0], pts[q][1], L), TP_proj(pts[q + 1][0], pts[q + 1][1], L));
        }
      });
    }
    k.lineCap = 'round';
    const ringFade = 1 - clamp(ct / 1.6);
    for (const [key, arr] of buckets) {
      const li = Math.floor(key / 10), fog = Math.floor((key % 10) / 2), hot = key % 2;
      const t = li / (TP_LV.length - 1), col = hot ? lerpC(lerpC([40, 120, 200], [150, 245, 255], t), [255, 255, 255], ringFade) : lerpC([40, 120, 200], [150, 245, 255], t);
      const a = (0.95 - fog * 0.22) * (hot ? 1 : 0.55 + 0.45 * t);
      k.beginPath();
      for (let q = 0; q < arr.length; q += 2) { k.moveTo(arr[q][0], arr[q][1]); k.lineTo(arr[q + 1][0], arr[q + 1][1]); }
      k.strokeStyle = rgb(col); k.globalAlpha = a * 0.25; k.lineWidth = 3.5; k.stroke();
      k.globalAlpha = a; k.lineWidth = hot ? 1.6 : 1.1; k.stroke();
    }
    k.globalAlpha = 1;
    const [sx, sy] = TP_proj(wx, wz, hf(wx, wz));
    if (u > 0.3 && u < 5.2) cursor(k, sx, sy, Math.abs(ct) < 0.1 ? 1 : 0);
  };

  // @element 09
  // 09 几何形状波：28×11 个圆、三角、方块排满画面（形状按下标确定），一道斜向主波滚过、另一道慢波调制强度，
  // 波值 v = ((主波+1)/2)^2.2 × (0.55 + 0.45·(慢波+1)/2)：形状尺寸 2.5→11 px、不透明度 0.18→1，颜色从暗紫变成由左金黄到右粉红的亮色，三角和方块随 v 转 90°；
  // 主波每周期走 2 个波长、慢波走 1 个，循环无缝
  const SW_COLS = 28, SW_ROWS = 11;
  CELLS[8] = (k, w, h, u) => {
    k.fillStyle = '#100E1A'; k.fillRect(0, 0, CW, CH);
    const ph = TAU * u / CYC;
    for (let r = 0; r < SW_ROWS; r++) for (let c = 0; c < SW_COLS; c++) {
      const i = r * SW_COLS + c, x = (c + 0.5) * CW / SW_COLS, y = (r + 0.5) * CH / SW_ROWS;
      const w1 = Math.sin(0.024 * x + 0.03 * y - 2 * ph), w2 = Math.sin(-0.012 * x + 0.02 * y - ph);
      const v = Math.pow((w1 + 1) / 2, 2.2) * (0.55 + 0.45 * (w2 + 1) / 2);
      const s = 2.5 + 8.5 * v, type = Math.floor(hash(i * 2.7) * 3);
      const bright = lerpC([255, 190, 92], [255, 92, 138], x / CW);
      k.fillStyle = rgb(lerpC([70, 60, 140], bright, v)); k.globalAlpha = 0.18 + 0.82 * v;
      k.save(); k.translate(x, y); k.rotate(v * Math.PI / 2 + hash(i) * 0.6);
      k.beginPath();
      if (type === 0) k.arc(0, 0, s / 2, 0, TAU);
      else if (type === 1) { k.moveTo(0, -s * 0.6); k.lineTo(s * 0.52, s * 0.3); k.lineTo(-s * 0.52, s * 0.3); k.closePath(); }
      else k.rect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
      k.fill(); k.restore();
    }
    k.globalAlpha = 1;
  };

  // @element 10
  // 10 ASCII 渐变光：77×17 格等宽字符（每格 7×12 px），三团柔和光斑按整数频率的李萨如路径漂移，
  // 每格亮度 I = Σ e^(−d²/r²)（r = 95–120 px）映射到字符梯度 " .`-:;=+*#%@"，颜色按各光斑权重混合（橙、洋红、青）；
  // 光标 0.4–1.0 秒入场、4.5–5.2 秒离场，55 px 内的字符每秒乱换 15 次并泛白
  const GA_CW = 7, GA_CH = 12, GA_COLS = 77, GA_ROWS = 17, GA_RAMP = ' .`-:;=+*#%@', GA_SCR = '#$%&*+=?@<>/\\|01';
  const GA_B = [
    { ax: 190, fx: 1, px: 0.0, ay: 50, fy: 2, py: 0.6, r: 120, c: [255, 138, 61] },
    { ax: 160, fx: 2, px: 2.1, ay: 45, fy: 1, py: 2.4, r: 105, c: [240, 70, 170] },
    { ax: 200, fx: 1, px: 4.0, ay: 55, fy: 3, py: 1.2, r: 95, c: [60, 200, 255] }];
  const GA_KF = [[0.4, -30, 140], [1.4, 150, 90], [2.6, 330, 120], [3.6, 420, 70], [4.5, 260, 100], [5.2, 600, 150]];
  CELLS[9] = (k, w, h, u) => {
    k.fillStyle = '#07070B'; k.fillRect(0, 0, CW, CH);
    const ph = TAU * u / CYC, [cx, cy] = path(GA_KF, u), p = presence(u, 0.4, 1.0, 4.5, 5.2);
    const bs = GA_B.map(b => [CW / 2 + b.ax * Math.sin(b.fx * ph + b.px), CH / 2 + b.ay * Math.sin(b.fy * ph + b.py)]);
    k.font = `600 11px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
    const oy = (CH - GA_ROWS * GA_CH) / 2 + GA_CH / 2, ox = (CW - GA_COLS * GA_CW) / 2 + GA_CW / 2;
    for (let r = 0; r < GA_ROWS; r++) for (let c = 0; c < GA_COLS; c++) {
      const x = ox + c * GA_CW, y = oy + r * GA_CH;
      let I = 0, cr = 0, cg = 0, cb = 0;
      GA_B.forEach((b, j) => { const dx = x - bs[j][0], dy = (y - bs[j][1]) * 1.6, wgt = Math.exp(-(dx * dx + dy * dy) / (b.r * b.r)); I += wgt; cr += b.c[0] * wgt; cg += b.c[1] * wgt; cb += b.c[2] * wgt; });
      const col = I > 0 ? [cr / I, cg / I, cb / I] : [0, 0, 0];
      I = clamp(I * 0.95 + 0.04 * Math.sin(c * 0.7 + r * 1.3 + ph));
      let ch = GA_RAMP[Math.min(GA_RAMP.length - 1, Math.floor(I * GA_RAMP.length))];
      let fc = col, a = 0.25 + 0.75 * I;
      const d = Math.hypot(x - cx, y - cy), near = p * Math.exp(-(d / 55) * (d / 55));
      if (near > 0.2) { ch = GA_SCR[Math.floor(hash(r * 97 + c * 13 + Math.floor(u * 15) * 0.71) * GA_SCR.length)]; fc = lerpC(col, [255, 255, 255], near); a = mix(a, 1, near); }
      if (ch === ' ') continue;
      k.globalAlpha = a; k.fillStyle = rgb(fc.map(Math.round)); k.fillText(ch, x, y);
    }
    k.globalAlpha = 1;
    if (u > 0.4 && u < 5.2) cursor(k, cx, cy);
  };

  // @element 11
  // 11 抖动网点波：在 135×52 的低分辨率缓冲上算出流动的波 v（三道正弦叠加，相位按整数倍随周期转动），
  // 用 4×4 Bayer 矩阵做有序抖动量化成 4 级色（深靛、紫、珊瑚、奶油），每个像素放大 4 倍、关闭平滑，得到复古抖动网点；
  // 光标 0.5–1.1 秒入场、4.6–5.3 秒离场，经过处留下 0.35 秒衰减的亮尾迹（半径 18 px）
  const DI_W = 135, DI_H = 52, DI_S = 4;
  const DI_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DI_PAL = [[20, 18, 48], [96, 58, 170], [244, 112, 102], [255, 226, 180]];
  const DI_KF = [[0.5, -30, 150], [1.5, 160, 60], [2.6, 330, 150], [3.6, 460, 80], [4.6, 300, 120], [5.3, 600, 40]];
  let DI_C = null, DI_IMG = null;
  CELLS[10] = (k, w, h, u) => {
    if (!DI_C) { DI_C = document.createElement('canvas'); DI_C.width = DI_W; DI_C.height = DI_H; DI_IMG = DI_C.getContext('2d').createImageData(DI_W, DI_H); }
    const ph = TAU * u / CYC, d = DI_IMG.data;
    const trail = [];
    for (let s = Math.max(0.5, u - 1.2); s <= Math.min(u, 5.3); s += 1 / 40) { const [tx, ty] = path(DI_KF, s); trail.push([tx / DI_S, ty / DI_S, Math.exp(-(u - s) / 0.35) * presence(s, 0.5, 1.1, 4.6, 5.3)]); }
    for (let y = 0; y < DI_H; y++) for (let x = 0; x < DI_W; x++) {
      let v = 0.5 + 0.22 * Math.sin(x * 0.075 + y * 0.05 - 2 * ph) + 0.16 * Math.sin(y * 0.19 - x * 0.03 + ph + Math.sin(x * 0.04 + ph)) + 0.1 * Math.sin((x + y) * 0.11 + 3 * ph);
      for (const [tx, ty, a] of trail) { const q = ((x - tx) ** 2 + (y - ty) ** 2) / 20; if (q < 9) v += 0.55 * a * Math.exp(-q); }
      const thr = (DI_BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      const lv = clamp(Math.floor(clamp(v) * 3 + thr), 0, 3), c = DI_PAL[lv], o = (y * DI_W + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    DI_C.getContext('2d').putImageData(DI_IMG, 0, 0);
    k.save(); k.imageSmoothingEnabled = false; k.drawImage(DI_C, 0, 0, DI_W * DI_S, DI_H * DI_S); k.restore();
    const [cx, cy] = path(DI_KF, u);
    if (u > 0.5 && u < 5.3) cursor(k, cx, cy);
  };

  // @element 12
  // 12 像素漩涡颜料：108×42 的低分辨率缓冲，每像素 5 px，关闭平滑；坐标先绕中心旋转 2.4·e^(−1.4r) + 一整圈/周期，
  // 再做两层正弦域扭曲，值按 4 个阈值量化成深蓝灰、蓝、红、浅粉四色，像一池打旋的颜料；
  // 光标 0.4–1.0 秒入场后搅动它附近的颜料（额外旋转 1.8·e^(−d²/0.05)），3.6 秒点击生成一个旋涡（最多 5 弧度，1.4 秒内升起再平息）
  const BA_W = 108, BA_H = 42, BA_S = 5, BA_CLICK = 3.6;
  const BA_PAL = [[30, 40, 56], [38, 120, 240], [236, 66, 56], [255, 214, 200]];
  const BA_KF = [[0.4, -30, 60], [1.4, 150, 140], [2.6, 220, 60], [BA_CLICK, 300, 104], [4.6, 430, 150], [5.3, 600, 90]];
  let BA_C = null, BA_IMG = null;
  CELLS[11] = (k, w, h, u) => {
    if (!BA_C) { BA_C = document.createElement('canvas'); BA_C.width = BA_W; BA_C.height = BA_H; BA_IMG = BA_C.getContext('2d').createImageData(BA_W, BA_H); }
    const ph = TAU * u / CYC, d = BA_IMG.data, [cx, cy] = path(BA_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3);
    const ct = u - BA_CLICK, whirl = ct > 0 ? 5 * Math.sin(Math.PI * clamp(ct / 1.4)) ** 2 : 0;
    const mx = (cx / BA_S - BA_W / 2) / BA_H, my = (cy / BA_S - BA_H / 2) / BA_H;
    const kx = (BA_KF[3][1] / BA_S - BA_W / 2) / BA_H, ky = (BA_KF[3][2] / BA_S - BA_H / 2) / BA_H;
    for (let y = 0; y < BA_H; y++) for (let x = 0; x < BA_W; x++) {
      let nx = (x - BA_W / 2) / BA_H, ny = (y - BA_H / 2) / BA_H;
      const r = Math.hypot(nx, ny), dm = (nx - mx) ** 2 + (ny - my) ** 2, dk = (nx - kx) ** 2 + (ny - ky) ** 2;
      const a = 2.4 * Math.exp(-1.4 * r) + ph + p * 1.8 * Math.exp(-dm / 0.05) + whirl * Math.exp(-dk / 0.06);
      const ca = Math.cos(a), sa = Math.sin(a), qx = nx * ca - ny * sa, qy = nx * sa + ny * ca;
      const wx = qx + 0.35 * Math.sin(qy * 4.0 + ph), wy = qy + 0.35 * Math.sin(qx * 3.0 - ph);
      const v = Math.sin(wx * 5.0 + Math.sin(wy * 4.0) * 1.5) + Math.sin(wy * 6.0 + Math.sin(wx * 3.0) * 1.2);
      const lv = v < -0.7 ? 0 : v < 0.35 ? 1 : v < 1.25 ? 2 : 3, c = BA_PAL[lv], o = (y * BA_W + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    BA_C.getContext('2d').putImageData(BA_IMG, 0, 0);
    k.save(); k.imageSmoothingEnabled = false; k.drawImage(BA_C, 0, 0, BA_W * BA_S, BA_H * BA_S); k.restore();
    ripple(k, BA_KF[3][1], BA_KF[3][2], ct / 0.6);
    if (u > 0.4 && u < 5.3) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
  };

  // @element 13
  // 13 渐变百叶：18 片竖向百叶横跨画面，颜色沿横向从粉 #FF5C8A 经紫 #7B5CFF 到青 #2EC4FF；
  // 每片百叶的转角 θ = 0.35·sin(相位 + 0.4i) 的轻摆 + 在场程度 × 0.9·tanh((光源x − 百叶x)/120)，可见宽度 ∝ 0.2 + 0.8·|cos θ|，朝向光源的一面更亮；
  // 光源是跟随光标的聚光（半径 170 px，叠加模式），光标不在时光源停在画面中上方、亮度减半
  const GB_N = 18, GB_A = [255, 92, 138], GB_M = [123, 92, 255], GB_B = [46, 196, 255];
  const GB_KF = [[0.3, 270, 30], [1.0, 120, 80], [2.4, 420, 110], [3.6, 200, 70], [4.6, 330, 120], [5.3, 270, 30]];
  CELLS[12] = (k, w, h, u) => {
    k.fillStyle = '#0B0A14'; k.fillRect(0, 0, CW, CH);
    const ph = TAU * u / CYC, [lx, ly] = path(GB_KF, u), p = presence(u, 0.3, 1.0, 4.6, 5.3);
    const sw = CW / GB_N;
    for (let i = 0; i < GB_N; i++) {
      const x = (i + 0.5) * sw, t = i / (GB_N - 1);
      const base = t < 0.5 ? lerpC(GB_A, GB_M, t * 2) : lerpC(GB_M, GB_B, t * 2 - 1);
      const th = 0.35 * Math.sin(ph + i * 0.4) + p * 0.9 * Math.tanh((lx - x) / 120);
      const vis = sw * (0.2 + 0.8 * Math.abs(Math.cos(th))), lit = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(th) * Math.sign(lx - x || 1)) * (0.5 + 0.5 * p);
      const near = Math.exp(-(((x - lx) / 150) ** 2)) * (0.5 + 0.5 * p);
      const g = k.createLinearGradient(x - vis / 2, 0, x + vis / 2, 0);
      const c0 = lerpC([12, 10, 22], base, 0.35 + 0.35 * lit), c1 = lerpC(base, [255, 255, 255], 0.35 * near);
      if (th > 0) { g.addColorStop(0, rgb(c0)); g.addColorStop(1, rgb(c1)); } else { g.addColorStop(0, rgb(c1)); g.addColorStop(1, rgb(c0)); }
      const vg = k.createLinearGradient(0, 0, 0, CH);
      k.fillStyle = g; k.fillRect(x - vis / 2, 0, vis, CH);
      vg.addColorStop(0, 'rgba(0,0,0,.35)'); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
      k.fillStyle = vg; k.fillRect(x - vis / 2, 0, vis, CH);
    }
    k.save(); k.globalCompositeOperation = 'lighter';
    const sp = k.createRadialGradient(lx, ly, 0, lx, ly, 170);
    sp.addColorStop(0, `rgba(255,255,255,${0.32 * (0.5 + 0.5 * p)})`); sp.addColorStop(1, 'rgba(255,255,255,0)');
    k.fillStyle = sp; k.fillRect(0, 0, CW, CH); k.restore();
    if (u > 0.3 && u < 5.3 && p > 0.05) cursor(k, lx, ly);
  };

  // @element 14
  // 14 夜间公路光轨：透视的夜间公路（地平线 y = 76，路面向远处弯曲 0.012·z²·sin(相位)），右侧两条车道是远去的红色尾灯、左侧两条是迎面的白蓝车灯，每条车道 14 辆车，路肩两侧是发光的路边线；
  // 车流位置 p(u) = 3·u/6.4 + 2·S(u)，S 在 2.4–4.2 秒内从 0 缓到 1：模拟光标 2.3 秒在路面按住、4.0 秒松开，期间车速飙升、光轨拉长、视野放大 1.35 倍并泛紫，进入"超空间"；
  // p 在一个周期里正好走 5 整圈，循环无缝
  const HS_HOR = 76, HS_N = 14, HS_LANES = [[1.0, 1], [2.3, 1], [-1.0, -1], [-2.3, -1]];
  const HS_S = u => inOut3(seg(u, 2.4, 4.2));
  CELLS[13] = (k, w, h, u) => {
    const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#04030A'); bg.addColorStop(0.37, '#120B22'); bg.addColorStop(1, '#05040A');
    k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
    const ph = TAU * u / CYC, P = 3 * u / CYC + 2 * HS_S(u);
    const spd = (3 / CYC + 2 * (HS_S(u + 0.01) - HS_S(u - 0.01)) / 0.02) / (3 / CYC);   // 1 = 巡航
    const warp = clamp((spd - 1) / 3), fov = 170 * (1 + 0.35 * warp);
    const proj = (X, z) => [CW / 2 + (X + 0.012 * z * z * Math.sin(ph)) * fov / z, HS_HOR + 130 / z];
    // 路面与车道线
    k.lineWidth = 1;
    k.beginPath();
    for (let z = 1; z <= 40; z += 0.5) { const [x, y] = proj(-3.4, z); z === 1 ? k.moveTo(x, y) : k.lineTo(x, y); }
    for (let z = 40; z >= 1; z -= 0.5) { const [x, y] = proj(3.4, z); k.lineTo(x, y); }
    k.closePath(); k.fillStyle = '#0B0915'; k.fill();
    const hz = k.createRadialGradient(CW / 2, HS_HOR, 0, CW / 2, HS_HOR, 260);
    hz.addColorStop(0, `rgba(170,90,255,${0.28 + 0.3 * warp})`); hz.addColorStop(1, 'rgba(170,90,255,0)');
    k.fillStyle = hz; k.fillRect(0, 0, CW, CH);
    for (const X of [-3.4, 3.4]) {
      k.beginPath();
      for (let z = 1; z <= 40; z += 0.5) { const [x, y] = proj(X, z); z === 1 ? k.moveTo(x, y) : k.lineTo(x, y); }
      k.strokeStyle = 'rgba(150,120,255,.25)'; k.lineWidth = 4; k.stroke();
      k.strokeStyle = 'rgba(190,170,255,.8)'; k.lineWidth = 1.2; k.stroke();
    }
    k.strokeStyle = 'rgba(255,220,160,.5)'; k.lineWidth = 1.2;
    for (let j = 0; j < 20; j++) {
      const z0 = 1 + 39 * ((j / 20 + P) % 1), z1 = z0 + 0.8;
      const [x0, y0] = proj(0, z0), [x1, y1] = proj(0, z1);
      k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    }
    k.save(); k.globalCompositeOperation = 'lighter'; k.lineCap = 'round';
    HS_LANES.forEach(([X, dir], li) => {
      for (let j = 0; j < HS_N; j++) {
        const f = ((hash(li * 17 + j * 3.1) + j / HS_N + dir * P) % 1 + 1) % 1;
        const z = dir > 0 ? 1.5 + 38 * f : 1.5 + 38 * (1 - f), len = (1.4 + 7 * warp) * (dir > 0 ? 1 : 1.3);
        const col = dir > 0 ? lerpC([255, 50, 70], [255, 80, 200], warp) : lerpC([210, 230, 255], [120, 200, 255], warp);
        const a = clamp((40 - z) / 10) * clamp((z - 1.3) / 1.5);
        for (const off of [-0.18, 0.18]) {
          const [x0, y0] = proj(X + off, z), [x1, y1] = proj(X + off, z + len);
          k.strokeStyle = `rgba(${col},${0.3 * a})`; k.lineWidth = 16 / z + 3;
          k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
          k.strokeStyle = `rgba(${col},${a})`; k.lineWidth = 5 / z + 1; k.stroke();
        }
      }
    });
    k.restore();
    if (warp > 0.01) { k.fillStyle = `rgba(150,80,255,${0.16 * warp})`; k.fillRect(0, 0, CW, CH); }
    // 模拟按住
    const press = u > 2.3 && u < 4.0 ? 1 : 0;
    const [cx, cy] = path([[1.6, 600, 200], [2.2, 300, 170], [4.1, 300, 170], [4.8, 600, 220]], u);
    if (press) { k.strokeStyle = 'rgba(255,255,255,.35)'; k.lineWidth = 2; k.beginPath(); k.arc(cx, cy, 14, -Math.PI / 2, -Math.PI / 2 + TAU * seg(u, 2.3, 4.0)); k.stroke(); }
    if (u > 1.6 && u < 4.8) cursor(k, cx, cy, press);
  };

  // @element 15
  // 15 倾斜图块墙：5 排圆角图块（92×58，间距 104）整体倾斜 −12°，奇偶排反向漂移，速度为每周期 2 或 3 个图块，每排的配色也按 2 或 3 个图块重复，所以周期末与开头完全重合；
  // 光标 0.4–1.0 秒入场后，各排按 (光标x − 中心)·(0.12 + 0.07·排号) 跟着平移，光标下方的图块提亮、放大 1.08 倍并描白边；光标 4.6–5.3 秒离场，平移回 0
  const GM_W = 92, GM_H = 58, GM_ST = 104, GM_ROWS = 5, GM_ROT = -12 * Math.PI / 180;
  const GM_SPD = [2, 3, 2, 3, 2], GM_PAL = [['#FF8A5B', '#FF4D6D'], ['#5B8CFF', '#7A5CFF'], ['#32D5A4', '#11998E'], ['#FFD166', '#F4A261'], ['#E0E0E8', '#A0A4B8'], ['#C77DFF', '#7B2CBF']];
  const GM_KF = [[0.4, -30, 160], [1.2, 140, 120], [2.4, 400, 90], [3.6, 220, 130], [4.6, 330, 80], [5.3, 600, 40]];
  CELLS[14] = (k, w, h, u) => {
    k.fillStyle = '#121218'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(GM_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3);
    const cr = Math.cos(-GM_ROT), sr = Math.sin(-GM_ROT);
    const lx = (cx - CW / 2) * cr - (cy - CH / 2) * sr, ly = (cx - CW / 2) * sr + (cy - CH / 2) * cr;   // 光标在墙面坐标系里的位置
    k.save(); k.translate(CW / 2, CH / 2); k.rotate(GM_ROT);
    for (let r = 0; r < GM_ROWS; r++) {
      const y = (r - (GM_ROWS - 1) / 2) * (GM_H + 14) - GM_H / 2;
      const dir = r % 2 ? 1 : -1, off = dir * GM_SPD[r] * GM_ST * u / CYC + p * (cx - CW / 2) * (0.12 + 0.07 * r);
      const j0 = Math.floor((-420 - off) / GM_ST), j1 = Math.ceil((420 - off) / GM_ST);
      for (let j = j0; j <= j1; j++) {
        const x = j * GM_ST + off - GM_W / 2, pal = GM_PAL[(r * 2 + ((j % GM_SPD[r]) + GM_SPD[r]) % GM_SPD[r]) % GM_PAL.length];
        const hov = p * clamp(1 - Math.hypot((lx - (x + GM_W / 2)) / 60, (ly - (y + GM_H / 2)) / 40));
        const s = 1 + 0.08 * hov;
        k.save(); k.translate(x + GM_W / 2, y + GM_H / 2); k.scale(s, s);
        const g = k.createLinearGradient(-GM_W / 2, -GM_H / 2, GM_W / 2, GM_H / 2); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
        k.globalAlpha = 0.55 + 0.45 * hov; k.fillStyle = g; rr(k, -GM_W / 2, -GM_H / 2, GM_W, GM_H, 9); k.fill();
        k.globalAlpha = 0.85; k.fillStyle = 'rgba(255,255,255,.75)';
        k.beginPath(); k.arc(-GM_W / 2 + 18, -GM_H / 2 + 18, 8, 0, TAU); k.fill();
        rr(k, -GM_W / 2 + 12, GM_H / 2 - 22, 50, 5, 2.5); k.fill(); rr(k, -GM_W / 2 + 12, GM_H / 2 - 13, 32, 5, 2.5); k.fill();
        if (hov > 0.02) { k.globalAlpha = hov; k.strokeStyle = '#FFFFFF'; k.lineWidth = 2; rr(k, -GM_W / 2, -GM_H / 2, GM_W, GM_H, 9); k.stroke(); }
        k.restore();
      }
    }
    k.restore(); k.globalAlpha = 1;
    const v = k.createLinearGradient(0, 0, CW, 0);
    v.addColorStop(0, 'rgba(18,18,24,.9)'); v.addColorStop(0.12, 'rgba(18,18,24,0)'); v.addColorStop(0.88, 'rgba(18,18,24,0)'); v.addColorStop(1, 'rgba(18,18,24,.9)');
    k.fillStyle = v; k.fillRect(0, 0, CW, CH);
    if (u > 0.4 && u < 5.3) cursor(k, cx, cy);
  };

  // @element 16
  // 16 立方体朝向阵：12×4 个实心小立方体（边长 24，间距 44）正交投影，静止时统一侧转（rx 0.5、ry 0.62）；
  // 光标 0.4–1.0 秒入场，立方体按 e^(−(d/80)²) 朝光标方向偏转，最多 1.1 rad；3.2 秒点击，一圈波以 300 px/s 扩散，
  // 波经过的立方体绕自身 y 轴转满 90°：立方体各面同色、只按法线打光，转完与原样完全重合，所以周期末不用转回；光标 4.6–5.3 秒离场
  const CU_COLS = 12, CU_ROWS = 4, CU_S = 24, CU_GAP = 44, CU_CLICK = 3.2;
  const CU_KF = [[0.4, -30, 60], [1.2, 150, 70], [2.2, 300, 150], [CU_CLICK, 330, 100], [4.0, 440, 60], [4.6, 470, 140], [5.3, 580, 150]];
  const CU_V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  // 每个面 4 个顶点按边相邻排列，第 0 与第 2 个是对角，用来求面中心（= 外法线）
  const CU_F = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]];
  const CU_L = [-0.447, -0.744, -0.496];               // 指向光源（左上前方）的单位向量
  const CU_A = [46, 196, 182], CU_B = [122, 92, 255];
  CELLS[15] = (k, w, h, u) => {
    k.fillStyle = '#0E1016'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(CU_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3), R = (u - CU_CLICK) * 300;
    const x0 = (CW - (CU_COLS - 1) * CU_GAP) / 2, y0 = (CH - (CU_ROWS - 1) * CU_GAP) / 2, hs = CU_S / 2;
    k.lineJoin = 'round'; k.lineWidth = 1;
    for (let r = 0; r < CU_ROWS; r++) for (let c = 0; c < CU_COLS; c++) {
      const X = x0 + c * CU_GAP, Y = y0 + r * CU_GAP, dx = cx - X, dy = cy - Y;
      const wt = p * Math.exp(-((dx * dx + dy * dy) / 6400));
      const dc = Math.hypot(X - CU_KF[3][1], Y - CU_KF[3][2]);
      const spin = u > CU_CLICK ? Math.PI / 2 * inOut3(clamp((R - dc) / 70)) : 0;
      const ry = 0.62 - wt * 1.1 * clamp(dx / 60, -1, 1) + spin, rx = 0.5 + wt * 1.1 * clamp(dy / 60, -1, 1);
      const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      const P = CU_V.map(([a, b, z]) => { const x1 = a * cY + z * sY, z1 = -a * sY + z * cY; return [x1, b * cX - z1 * sX, b * sX + z1 * cX]; });
      const base = lerpC(CU_A, CU_B, c / (CU_COLS - 1)), glow = 1 + 0.5 * wt;
      for (const f of CU_F) {
        const n = [0, 1, 2].map(i => (P[f[0]][i] + P[f[2]][i]) / 2);
        if (n[2] >= 0) continue;                         // 观察者在 −z 一侧，只画朝向观察者的面
        const sh = 0.32 + 0.68 * Math.max(0, n[0] * CU_L[0] + n[1] * CU_L[1] + n[2] * CU_L[2]);
        k.fillStyle = rgb(base.map(v => Math.min(255, Math.round(v * sh * glow))));
        k.beginPath();
        f.forEach((i, j) => { const x = X + P[i][0] * hs, y = Y + P[i][1] * hs; if (j) k.lineTo(x, y); else k.moveTo(x, y); });
        k.closePath(); k.fill(); k.strokeStyle = 'rgba(255,255,255,.16)'; k.stroke();
      }
    }
    ripple(k, CU_KF[3][1], CU_KF[3][2], (u - CU_CLICK) / 0.6);
    if (u > 0.4 && u < 5.3) cursor(k, cx, cy, Math.abs(u - CU_CLICK) < 0.1 ? 1 : 0);
  };

  // @element 17
  // 17 弹性飘带光标：4 条飘带跟着光标，每条 36 个节点；头节点挂在光标周围 9 px 处缓慢转动，后面每个节点用弹簧追前一个节点，
  // 每步 v ← d·v + s·(前一节点 − 本节点)，4 条的拉力 s（0.42/0.32/0.24/0.18）不同、保留速度 d 都是 0.3，
  // 所以硬的那条紧贴光标、软的那条拖得更长更甩；线宽从头到尾变细，叠加混合发光。
  // 光标 0.4 秒从左入场，沿波浪线穿过画面，5.3 秒从右离场；物理按 1/120 秒步长预烘焙成 60 fps 帧表，同一时刻画面恒定；5.4–6.0 秒淡出
  const RB_N = 36, RB_FPS = 60, RB_SUB = 2, RB_OFF = 9;
  // 头节点不完全重合：各自挂在光标周围 RB_OFF px 的一个转动点上（相位差 90°），四条飘带才能分开
  // d 取小值：节点链一级级传递速度，d 一大就会层层放大成乱甩的折线，所以只留一点惯性
  const RB_SET = [{ s: 0.42, d: 0.3, c: '255,77,141', w: 10 }, { s: 0.32, d: 0.3, c: '255,179,71', w: 8 }, { s: 0.24, d: 0.3, c: '79,209,255', w: 7 }, { s: 0.18, d: 0.3, c: '155,123,255', w: 6 }];
  // 光标路径：横向匀速推进叠加正弦摆动，速度连续，飘带不会在关键帧处顿住
  const RB_cur = t => { const s = clamp((t - 0.4) / 4.9); return [-40 + 620 * s + 40 * Math.sin(TAU * 2 * s), 104 + 62 * Math.sin(TAU * 1.5 * s + 0.4)]; };
  let RB_FRAMES = null;
  function RB_bake() {
    const n = Math.ceil(CYC * RB_FPS) + 1, dt = 1 / (RB_FPS * RB_SUB), [x0, y0] = RB_cur(0);
    const P = RB_SET.map(() => Array.from({ length: RB_N }, () => [x0, y0, 0, 0]));
    const frames = [];
    for (let f = 0; f < n; f++) {
      frames.push(P.map(rib => Float32Array.from(rib.flatMap(q => [q[0], q[1]]))));
      for (let s = 0; s < RB_SUB; s++) {
        const [cx, cy] = RB_cur((f * RB_SUB + s + 1) * dt);
        RB_SET.forEach((o, ri) => {
          const rib = P[ri], ang = (f * RB_SUB + s) * dt * 5 + ri * Math.PI / 2;
          rib[0][0] = cx + RB_OFF * Math.cos(ang); rib[0][1] = cy + RB_OFF * Math.sin(ang);
          for (let j = 1; j < RB_N; j++) {
            const q = rib[j], pr = rib[j - 1];
            // 离散弹簧（按步计，不乘 dt）
            q[2] = q[2] * o.d + (pr[0] - q[0]) * o.s; q[3] = q[3] * o.d + (pr[1] - q[1]) * o.s;
            q[0] += q[2]; q[1] += q[3];
          }
        });
      }
    }
    RB_FRAMES = frames;
  }
  CELLS[16] = (k, w, h, u) => {
    if (!RB_FRAMES) RB_bake();
    k.fillStyle = '#0B0A12'; k.fillRect(0, 0, CW, CH);
    txt(k, 'MOVE · 跟手', CW / 2, CH / 2 + 6, `600 16px ${MONO}`, 'rgba(255,255,255,.14)', 'center');
    const fr = RB_FRAMES[Math.min(RB_FRAMES.length - 1, Math.floor(u * RB_FPS))], a = fadeIn(u);
    k.save(); k.globalCompositeOperation = 'lighter'; k.lineCap = 'round'; k.lineJoin = 'round';
    // 从最软的一条画起，硬的那条压在最上面
    for (let ri = RB_SET.length - 1; ri >= 0; ri--) {
      const o = RB_SET[ri], q = fr[ri];
      for (let pass = 0; pass < 2; pass++) {             // 第 0 遍宽而淡当光晕，第 1 遍是飘带本体
        for (let j = 1; j < RB_N; j++) {
          const f = 1 - j / RB_N;
          k.strokeStyle = `rgba(${o.c},${a * (pass ? 0.9 * f : 0.18 * f)})`;
          k.lineWidth = (pass ? 1 : 2.6) * (1 + (o.w - 1) * f);
          k.beginPath(); k.moveTo(q[j * 2 - 2], q[j * 2 - 1]); k.lineTo(q[j * 2], q[j * 2 + 1]); k.stroke();
        }
      }
    }
    k.restore();
    const [cx, cy] = RB_cur(u);
    if (u > 0.4 && u < 5.3) cursor(k, cx, cy);
  };

  // @element 18
  // 18 准星吸附：光标换成一个小圆点加四个角括号；自由移动时括号在圆点周围 14 px 处慢慢旋转，
  // 停到目标元素上时四个括号带回弹地吸附到该元素外框（外扩 6 px），离开后 0.3 秒内收回圆点周围。
  // 三个目标依次是导航胶囊（1.0–1.8 秒）、主按钮（2.3–3.4 秒）、一张卡片（3.9–4.7 秒）；2.9 秒在主按钮上点击，括号收紧 4 px、按钮压下
  const TC_T = [
    { x: 40, y: 24, w: 92, h: 30, a: 1.0, b: 1.8 },
    { x: 40, y: 120, w: 150, h: 44, a: 2.3, b: 3.4 },
    { x: 300, y: 36, w: 200, h: 136, a: 3.9, b: 4.7 },
  ];
  const TC_KF = [[0.4, 260, -24], [1.0, 86, 39], [1.8, 92, 41], [2.3, 115, 142], [3.4, 120, 140], [3.9, 400, 104], [4.7, 410, 112], [5.3, 590, 160]];
  const TC_CLICK = 2.9, TC_LEAD = 0.12, TC_REL = 0.3;
  const TC_spring = t => (t <= 0 ? 0 : 1 - Math.exp(-9 * t) * Math.cos(13 * t));   // 带一次过冲的吸附曲线
  CELLS[17] = (k, w, h, u) => {
    k.fillStyle = '#0F1117'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(TC_KF, u);
    // 当前吸附的目标与吸附程度 e（0 = 围着圆点，1 = 贴在目标外框）
    let tg = null, e = 0;
    for (const t of TC_T) if (u >= t.a - TC_LEAD && u < t.b + TC_REL) { tg = t; e = u < t.b ? TC_spring(u - t.a + TC_LEAD) : (1 - out3((u - t.b) / TC_REL)) * TC_spring(t.b - t.a + TC_LEAD); }
    const cp = Math.sin(Math.PI * seg(u, TC_CLICK, TC_CLICK + 0.25)) * (u > TC_CLICK ? 1 : 0);
    const hv = t => (t === tg ? clamp(e) : 0);
    // 页面：导航胶囊、主按钮、卡片
    let t = TC_T[0];
    k.fillStyle = `rgba(255,255,255,${0.06 + 0.08 * hv(t)})`; rr(k, t.x, t.y, t.w, t.h, 15); k.fill();
    txt(k, '产品介绍', t.x + t.w / 2, t.y + 20, `500 13px ${SANS}`, 'rgba(255,255,255,.85)', 'center');
    txt(k, '定价', 162, 44, `500 13px ${SANS}`, 'rgba(255,255,255,.5)'); txt(k, '文档', 210, 44, `500 13px ${SANS}`, 'rgba(255,255,255,.5)');
    txt(k, '对准，再出手', 40, 100, `700 24px ${SANS}`, '#FFFFFF');
    t = TC_T[1];
    k.save(); k.translate(t.x + t.w / 2, t.y + t.h / 2); k.scale(1 - 0.05 * cp, 1 - 0.05 * cp);
    const bg = k.createLinearGradient(-t.w / 2, 0, t.w / 2, 0); bg.addColorStop(0, '#7A5CFF'); bg.addColorStop(1, '#4F8BFF');
    k.fillStyle = bg; k.globalAlpha = 0.85 + 0.15 * hv(t); rr(k, -t.w / 2, -t.h / 2, t.w, t.h, 12); k.fill(); k.globalAlpha = 1;
    txt(k, '立即开始 →', 0, 5, `600 15px ${SANS}`, '#FFFFFF', 'center'); k.restore();
    t = TC_T[2];
    k.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * hv(t)})`; rr(k, t.x, t.y, t.w, t.h, 14); k.fill();
    const ig = k.createLinearGradient(t.x, t.y, t.x + t.w, t.y + 72); ig.addColorStop(0, '#FF8A5B'); ig.addColorStop(1, '#C04CFD');
    k.fillStyle = ig; rr(k, t.x + 10, t.y + 10, t.w - 20, 70, 9); k.fill();
    k.fillStyle = 'rgba(255,255,255,.75)'; rr(k, t.x + 12, t.y + 94, 120, 8, 4); k.fill();
    k.fillStyle = 'rgba(255,255,255,.35)'; rr(k, t.x + 12, t.y + 110, 160, 6, 3); k.fill(); rr(k, t.x + 12, t.y + 122, 96, 6, 3); k.fill();
    if (!(u > 0.4 && u < 5.3)) return;
    // 四个角括号：自由角度随时间旋转，吸附时角度按最短弧转正、位置移到目标外框四角
    const rot = u * 2.2, pad = 6 - 4 * (tg === TC_T[1] ? cp : 0);
    const rc = tg && [[tg.x - pad, tg.y - pad], [tg.x + tg.w + pad, tg.y - pad], [tg.x + tg.w + pad, tg.y + tg.h + pad], [tg.x - pad, tg.y + tg.h + pad]];
    k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.5; k.lineCap = 'square';
    for (let i = 0; i < 4; i++) {
      const pf = rot - 3 * Math.PI / 4 + i * Math.PI / 2, pl = -3 * Math.PI / 4 + i * Math.PI / 2;
      const ph = pf + wrapA(pl - pf) * clamp(e), fx = cx + 14 * Math.cos(pf), fy = cy + 14 * Math.sin(pf);
      const x = rc ? mix(fx, rc[i][0], e) : fx, y = rc ? mix(fy, rc[i][1], e) : fy;
      // L 形两臂指向框内：与角方向相反、左右各偏 45°
      k.beginPath();
      k.moveTo(x + 9 * Math.cos(ph + Math.PI * 3 / 4), y + 9 * Math.sin(ph + Math.PI * 3 / 4));
      k.lineTo(x, y); k.lineTo(x + 9 * Math.cos(ph - Math.PI * 3 / 4), y + 9 * Math.sin(ph - Math.PI * 3 / 4)); k.stroke();
    }
    k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(cx, cy, 3, 0, TAU); k.fill();
  };

  // @element 19
  // 19 躲避光标：7×3 个圆角图标块铺在浅色画面上；每块沿远离光标的方向让开 28·(1 − d/90)² px（d ≥ 90 px 时不动），并缩小到最少 0.92 倍；
  // 位移取光标最近 0.3 秒、11 个采样位置的指数加权平均（时间常数 0.12 秒），所以光标走开后图块顺滑地滑回原位，而不是瞬间跳回。
  // 光标 0.4 秒入场，蛇形扫过三行，5.0 秒离场
  const DG_COLS = 7, DG_ROWS = 3, DG_S = 44, DG_DX = 72, DG_Y = [44, 104, 164], DG_R = 90, DG_PUSH = 28;
  const DG_KF = [[0.4, -30, 44], [1.5, 300, 46], [2.0, 500, 62], [2.6, 420, 104], [3.4, 120, 102], [3.9, 60, 150], [4.5, 300, 166], [5.0, 590, 172]];
  const DG_COL = ['#FF6B5A', '#FFB020', '#2EC4B6', '#4F8BFF', '#7A5CFF', '#FF4D8D', '#1F2430'];
  CELLS[18] = (k, w, h, u) => {
    k.fillStyle = '#F3F1EC'; k.fillRect(0, 0, CW, CH);
    const x0 = (CW - (DG_COLS - 1) * DG_DX) / 2;
    for (let r = 0; r < DG_ROWS; r++) for (let c = 0; c < DG_COLS; c++) {
      const X = x0 + c * DG_DX, Y = DG_Y[r];
      let ox = 0, oy = 0, sw = 0;
      for (let i = 0; i <= 10; i++) {
        const s = u - i * 0.03, wt = Math.exp(-i * 0.03 / 0.12);
        sw += wt;
        if (s < 0.4 || s > 5.0) continue;
        const [px, py] = path(DG_KF, s), dx = X - px, dy = Y - py, d = Math.hypot(dx, dy);
        if (d < DG_R && d > 0.01) { const f = DG_PUSH * (1 - d / DG_R) ** 2; ox += wt * dx / d * f; oy += wt * dy / d * f; }
      }
      ox /= sw; oy /= sw;
      const sc = 1 - 0.08 * clamp(Math.hypot(ox, oy) / DG_PUSH), i = r * DG_COLS + c;
      k.save(); k.translate(X + ox, Y + oy); k.scale(sc, sc);
      k.fillStyle = 'rgba(0,0,0,.08)'; rr(k, -DG_S / 2, -DG_S / 2 + 3, DG_S, DG_S, 12); k.fill();
      k.fillStyle = DG_COL[(i * 3) % DG_COL.length]; rr(k, -DG_S / 2, -DG_S / 2, DG_S, DG_S, 12); k.fill();
      // 图标符号：圆、方、三角轮换
      k.fillStyle = 'rgba(255,255,255,.92)'; k.beginPath();
      if (i % 3 === 0) k.arc(0, 0, 8, 0, TAU);
      else if (i % 3 === 1) rr(k, -7, -7, 14, 14, 3);
      else { k.moveTo(0, -9); k.lineTo(8.5, 7); k.lineTo(-8.5, 7); k.closePath(); }
      k.fill(); k.restore();
    }
    const [cx, cy] = path(DG_KF, u);
    if (u > 0.4 && u < 5.0) cursor(k, cx, cy);
  };

  // @element 20
  // 20 网点显影：8 px 网格上的网点默认只是 1 px 的暗灰点；光标附近（高斯半径 46 px）的网点按原图亮度胀大到最多 4.6 px 并换成原图颜色，
  // 光标走过的地方按 e^(−Δt/0.9) 慢慢缩回，像用光标把一张网点照片擦出来。原图是程序画的落日山景（天空渐变、太阳、三层山脊）。
  // 4.0 秒点击，显影圈以 420 px/s 扩到全图；5.4–6.0 秒网点全部缩回
  const HT_S = 8, HT_MAX = 4.6, HT_SIG = 46, HT_CLICK = 4.0;
  const HT_KF = [[0.4, -30, 150], [1.4, 130, 120], [2.2, 250, 70], [3.0, 380, 130], [3.6, 300, 100], [HT_CLICK, 270, 104], [4.6, 330, 150], [5.2, 590, 190]];
  // 原图：返回 [r, g, b, 亮度]
  function HT_img(x, y) {
    const r1 = 120 + 16 * Math.sin(x * 0.013 + 1) + 9 * Math.sin(x * 0.037), r2 = 150 + 12 * Math.sin(x * 0.019 + 3) + 7 * Math.sin(x * 0.05);
    const r3 = 180 + 8 * Math.sin(x * 0.027 + 5);
    let c;
    if (y > r3) c = [44, 30, 70]; else if (y > r2) c = [92, 52, 112]; else if (y > r1) c = [150, 74, 128];
    else if (Math.hypot(x - 360, y - 86) < 32) c = [255, 226, 150];
    else { const t = clamp(y / 130); c = lerpC([48, 40, 120], [255, 142, 92], t); }
    return [c[0], c[1], c[2], (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255];
  }
  let HT_DOTS = null;
  CELLS[19] = (k, w, h, u) => {
    const cols = Math.ceil(CW / HT_S), rows = Math.ceil(CH / HT_S);
    if (!HT_DOTS) { HT_DOTS = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) HT_DOTS.push(HT_img(c * HT_S + HT_S / 2, r * HT_S + HT_S / 2)); }
    k.fillStyle = '#0D0C12'; k.fillRect(0, 0, CW, CH);
    const rv = new Float32Array(cols * rows), reach = Math.ceil(3 * HT_SIG / HT_S);
    // 拖尾：对过去 2.5 秒的光标采样，只更新采样点 3σ 范围内的网点
    for (let s = Math.max(0.4, u - 2.5); s <= Math.min(u, 5.2); s += 1 / 40) {
      const [px, py] = path(HT_KF, s), pc = Math.floor(px / HT_S), pr = Math.floor(py / HT_S), dec = Math.exp(-(u - s) / 0.9);
      for (let r = Math.max(0, pr - reach); r <= Math.min(rows - 1, pr + reach); r++) for (let c = Math.max(0, pc - reach); c <= Math.min(cols - 1, pc + reach); c++) {
        const dx = c * HT_S + HT_S / 2 - px, dy = r * HT_S + HT_S / 2 - py, v = Math.exp(-(dx * dx + dy * dy) / (HT_SIG * HT_SIG)) * dec;
        if (v > rv[r * cols + c]) rv[r * cols + c] = v;
      }
    }
    const R = (u - HT_CLICK) * 420, fi = fadeIn(u);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * HT_S + HT_S / 2, y = r * HT_S + HT_S / 2, im = HT_DOTS[r * cols + c];
      let v = rv[r * cols + c];
      if (R > 0) v = Math.max(v, clamp((R - Math.hypot(x - HT_KF[5][1], y - HT_KF[5][2])) / 60));
      v *= fi;
      const rad = mix(1, HT_MAX * (0.35 + 0.65 * im[3]), v);
      k.fillStyle = rgb(lerpC([58, 56, 66], im, v));
      k.beginPath(); k.arc(x, y, rad, 0, TAU); k.fill();
    }
    const [cx, cy] = path(HT_KF, u);
    ripple(k, HT_KF[5][1], HT_KF[5][2], (u - HT_CLICK) / 0.6);
    if (u > 0.4 && u < 5.2) cursor(k, cx, cy, Math.abs(u - HT_CLICK) < 0.1 ? 1 : 0);
  };

  // @element 21
  // 21 像素换图：卡片（300×150）切成 15 px 的像素块；1.0 秒光标从左边进入，以入口点为圆心、260 px/s 的波逐块把白天图 A 换成夜晚图 B，
  // 波前 18 px 宽的一圈块先闪成强调色；3.4 秒光标从右下角离开，从出口点再起一道波把 B 换回 A。每块加 0–14 px 的确定性延迟，让波前呈锯齿像素状
  const PS_X = 120, PS_Y = 29, PS_W = 300, PS_H = 150, PS_C = 15, PS_V = 260, PS_EDGE = 18;
  const PS_IN = [1.0, 120, 100], PS_OUT = [3.4, 420, 179];
  const PS_KF = [[0.3, -30, 104], [PS_IN[0], PS_IN[1], PS_IN[2]], [1.8, 250, 80], [2.6, 340, 128], [PS_OUT[0], PS_OUT[1], PS_OUT[2]], [4.0, 570, 204]];
  let PS_A = null, PS_B = null;
  function PS_paint(night) {
    const c = document.createElement('canvas'); c.width = PS_W; c.height = PS_H;
    const g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, PS_H);
    if (night) { sky.addColorStop(0, '#1B1446'); sky.addColorStop(1, '#4A2C7A'); } else { sky.addColorStop(0, '#7CC8FF'); sky.addColorStop(1, '#DDF2FF'); }
    g.fillStyle = sky; g.fillRect(0, 0, PS_W, PS_H);
    if (night) {
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * hash(i + 40)})`; g.fillRect(hash(i) * PS_W, hash(i + 90) * 90, 2, 2); }
      g.fillStyle = '#F4EFD8'; g.beginPath(); g.arc(230, 44, 20, 0, TAU); g.fill();
      g.fillStyle = '#1B1446'; g.beginPath(); g.arc(240, 38, 17, 0, TAU); g.fill();
    } else { g.fillStyle = '#FFD45A'; g.beginPath(); g.arc(230, 44, 22, 0, TAU); g.fill(); }
    g.fillStyle = night ? '#2A1D52' : '#5BBE7A'; g.beginPath(); g.moveTo(0, PS_H);
    for (let x = 0; x <= PS_W; x += 10) g.lineTo(x, 112 + 12 * Math.sin(x * 0.03));
    g.lineTo(PS_W, PS_H); g.closePath(); g.fill();
    g.font = `800 34px ${SANS}`; g.textBaseline = 'alphabetic'; g.fillStyle = night ? '#FFFFFF' : '#0F3B5C'; g.fillText(night ? 'NIGHT' : 'DAY', 22, 66);
    return c;
  }
  CELLS[20] = (k, w, h, u) => {
    if (!PS_A) { PS_A = PS_paint(false); PS_B = PS_paint(true); }
    k.fillStyle = '#EDEAF3'; k.fillRect(0, 0, CW, CH);
    const hov = presence(u, PS_IN[0] - 0.1, PS_IN[0] + 0.2, PS_OUT[0] - 0.1, PS_OUT[0] + 0.2);
    k.fillStyle = `rgba(40,20,90,${0.10 + 0.12 * hov})`; rr(k, PS_X, PS_Y + 4 + 4 * hov, PS_W, PS_H, 14); k.fill();
    k.save(); rr(k, PS_X, PS_Y, PS_W, PS_H, 14); k.clip();
    const R1 = (u - PS_IN[0]) * PS_V, R2 = (u - PS_OUT[0]) * PS_V;
    for (let r = 0; r < PS_H / PS_C; r++) for (let c = 0; c < PS_W / PS_C; c++) {
      const x = PS_X + c * PS_C, y = PS_Y + r * PS_C, jit = 14 * hash(r * 37 + c * 11 + 5);
      const d1 = Math.hypot(x + PS_C / 2 - PS_IN[1], y + PS_C / 2 - PS_IN[2]) + jit, d2 = Math.hypot(x + PS_C / 2 - PS_OUT[1], y + PS_C / 2 - PS_OUT[2]) + jit;
      const onB = R1 > d1 && !(R2 > d2);
      k.drawImage(onB ? PS_B : PS_A, c * PS_C, r * PS_C, PS_C, PS_C, x, y, PS_C, PS_C);
      // 波前：刚被波扫到的那一圈块闪成强调色
      const fr = R2 > 0 ? R2 - d2 : R1 - d1;
      if (fr > 0 && fr < PS_EDGE) { k.fillStyle = `rgba(122,92,255,${0.85 * (1 - fr / PS_EDGE)})`; k.fillRect(x, y, PS_C, PS_C); }
    }
    k.restore();
    const [cx, cy] = path(PS_KF, u);
    if (u > 0.3 && u < 4.0) cursor(k, cx, cy);
  };

  // @element 22
  // 22 电流边框：深色卡片（280×124）的圆角边框是一圈抖动的电弧。沿周长约每 4 px 取一点，按外法线方向偏移；
  // 偏移由 5 个正弦叠加，每项沿周长的波数和每周期的圈数都取整数，所以边框首尾闭合、u = 6.4 秒与 0 秒完全一致，不需要复位段。
  // 光标 70 px 内的边框抖动幅度从 3 px 增到 11 px；光标越接近卡片，整圈越亮（最多 1.6 倍）。
  const EB_X = 129.5, EB_Y = 42, EB_W = 280, EB_H = 124, EB_R = 18, EB_STEP = 4;
  const EB_A = 3, EB_NEAR = 8, EB_FALL = 70;
  const EB_WAVES = [[7, 9, 0.5], [13, -17, 0.35], [23, 31, 0.25], [41, -47, 0.18], [67, 59, 0.12]]; // [沿周长波数, 每周期圈数, 权重]
  const EB_KF = [[0.5, 570, 196], [1.4, 430, 176], [2.3, 330, 34], [3.2, 150, 96], [4.1, 250, 170], [5.0, -30, 196]];
  // 预先沿圆角矩形顺时针取点：[x, y, 外法线 nx, ny]。边按 上 → 右 → 下 → 左，每条边后接一个四分之一圆角
  const EB_PTS = (() => {
    const a = EB_W - 2 * EB_R, b = EB_H - 2 * EB_R, q = TAU * EB_R / 4, P = 2 * a + 2 * b + 4 * q;
    const L = [[EB_X + EB_R, EB_Y, 1, 0], [EB_X + EB_W, EB_Y + EB_R, 0, 1], [EB_X + EB_W - EB_R, EB_Y + EB_H, -1, 0], [EB_X, EB_Y + EB_H - EB_R, 0, -1]];
    const C = [[EB_X + EB_W - EB_R, EB_Y + EB_R], [EB_X + EB_W - EB_R, EB_Y + EB_H - EB_R], [EB_X + EB_R, EB_Y + EB_H - EB_R], [EB_X + EB_R, EB_Y + EB_R]];
    const n = Math.round(P / EB_STEP), out = [];
    for (let i = 0; i < n; i++) {
      let s = i * P / n;
      for (let j = 0; j < 4; j++) {
        const len = j % 2 ? b : a;
        if (s < len) { const [x, y, dx, dy] = L[j]; out.push([x + dx * s, y + dy * s, dy, -dx]); break; }
        s -= len;
        if (s < q || j === 3) { const g = -Math.PI / 2 + j * Math.PI / 2 + s / EB_R, c = Math.cos(g), si = Math.sin(g); out.push([C[j][0] + EB_R * c, C[j][1] + EB_R * si, c, si]); break; }
        s -= q;
      }
    }
    return out;
  })();
  // 第 i 个点在时刻 u 的法向偏移（约 -1..1），tr 取不同相位得到第二条电弧
  const EB_off = (i, u, tr) => {
    let v = 0;
    EB_WAVES.forEach(([kk, m, wt], j) => { v += wt * Math.sin(TAU * (kk * i / EB_PTS.length + m * u / CYC) + TAU * hash(j * 7 + tr * 31 + 3)); });
    return v;
  };
  function EB_trace(k, u, tr, amps, scale) {
    k.beginPath();
    EB_PTS.forEach(([x, y, nx, ny], i) => { const o = EB_off(i, u, tr) * amps[i] * scale; if (i) k.lineTo(x + nx * o, y + ny * o); else k.moveTo(x + nx * o, y + ny * o); });
    k.closePath();
  }
  CELLS[21] = (k, w, h, u) => {
    k.fillStyle = '#07080F'; k.fillRect(0, 0, CW, CH);
    const on = u > EB_KF[0][0] && u < EB_KF[EB_KF.length - 1][0];
    const [cx, cy] = path(EB_KF, u);
    // 光标到卡片矩形的外部距离，40 px 内逐渐点亮；出入场位置离卡片都很远，亮度不会跳变
    const dOut = Math.hypot(Math.max(0, EB_X - cx, cx - EB_X - EB_W), Math.max(0, EB_Y - cy, cy - EB_Y - EB_H));
    const hov = on ? clamp(1 - dOut / 40) : 0, bright = 1 + 0.6 * hov;
    const amps = EB_PTS.map(([x, y]) => EB_A + (on ? EB_NEAR * Math.exp(-((Math.hypot(x - cx, y - cy) / EB_FALL) ** 2)) : 0));
    // 卡片本体与文字
    const g = k.createLinearGradient(0, EB_Y, 0, EB_Y + EB_H); g.addColorStop(0, '#141829'); g.addColorStop(1, '#0C0E18');
    k.fillStyle = g; rr(k, EB_X, EB_Y, EB_W, EB_H, EB_R); k.fill();
    txt(k, 'PRO PLAN', EB_X + 24, EB_Y + 34, `600 11px ${MONO}`, `rgba(120,215,255,${0.55 + 0.35 * hov})`);
    txt(k, 'Electric', EB_X + 24, EB_Y + 72, `800 30px ${SANS}`, '#F2F6FF');
    txt(k, 'hover to charge the border', EB_X + 24, EB_Y + 98, `400 13px ${SANS}`, 'rgba(200,210,235,0.6)');
    // 外圈柔光：宽线低透明度叠两层，代替 shadowBlur（shadowBlur 不随画布缩放，详情页会画得不一样）
    k.lineJoin = 'round';
    EB_trace(k, u, 0, amps, 1);
    k.strokeStyle = `rgba(60,170,255,${0.07 * bright})`; k.lineWidth = 16; k.stroke();
    k.strokeStyle = `rgba(80,200,255,${0.16 * bright})`; k.lineWidth = 7; k.stroke();
    k.strokeStyle = `rgba(120,220,255,${Math.min(1, 0.7 * bright)})`; k.lineWidth = 2.4; k.stroke();
    k.strokeStyle = 'rgba(240,250,255,0.95)'; k.lineWidth = 1; k.stroke();
    // 第二条电弧：相位不同、幅度 0.6 倍，与主弧交错显出噼啪感
    EB_trace(k, u, 1, amps, 0.6);
    k.strokeStyle = `rgba(160,190,255,${0.45 * bright})`; k.lineWidth = 1.2; k.stroke();
    if (on) cursor(k, cx, cy);
  };

  // @element 23
  // 23 弹跳扇形卡片：5 张 96×124 的卡片扇形叠放（-14°…14°），0.1 秒起依次间隔 0.12 秒带回弹放大入场；
  // 光标从左到右依次停在每张卡上，悬停的卡转正、放大 1.08 倍并上抬 12 px，两侧的卡按距离被推开（相邻 30 px，隔一张 15 px）。
  // 悬停程度按光标与卡中心的水平距离连续计算（不记状态），5.4–6.0 秒全部缩回 0，与 0 秒的未入场状态衔接。
  const BC_N = 5, BC_W = 96, BC_H = 124, BC_GAP = 58, BC_ROT = 14 * Math.PI / 180, BC_PUSH = 30;
  const BC_COLS = [['#FF7A59', '#FFC15E'], ['#7A5CFF', '#C77DFF'], ['#2EC4B6', '#9BF6FF'], ['#FF5D8F', '#FFB3C6'], ['#3A86FF', '#8EC5FF']];
  const BC_KF = [[0.9, -20, 196], [1.5, 154, 104], [2.2, 212, 104], [2.9, 270, 100], [3.6, 328, 104], [4.3, 386, 104], [5.0, 560, 200]];
  const backOut = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  CELLS[22] = (k, w, h, u) => {
    k.fillStyle = '#F4F1EA'; k.fillRect(0, 0, CW, CH);
    const on = u > BC_KF[0][0] && u < BC_KF[BC_KF.length - 1][0];
    const [cx, cy] = path(BC_KF, u);
    const out = 1 - resetK(u);
    // 每张卡的悬停程度：光标水平距离的高斯权重 × 光标是否落在卡片高度范围内
    const inY = on ? clamp(1 - Math.max(0, Math.abs(cy - 104) - 50) / 30) : 0;
    const hv = [...Array(BC_N)].map((_, i) => inY * Math.exp(-(((cx - (270 + (i - 2) * BC_GAP)) / 26) ** 2)));
    const cards = [...Array(BC_N)].map((_, i) => {
      let dx = 0;
      for (let j = 0; j < BC_N; j++) if (j !== i) dx += Math.sign(i - j) * hv[j] * BC_PUSH / Math.abs(i - j);
      const a = (i - 2) / 2 * BC_ROT * (1 - hv[i]);
      const s = backOut(seg(u, 0.1 + 0.12 * i, 0.6 + 0.12 * i)) * out * (1 + 0.08 * hv[i]);
      return { i, x: 270 + (i - 2) * BC_GAP + dx, y: 110 + Math.abs(i - 2) * 6 - 12 * hv[i], a, s, hv: hv[i] };
    });
    // 悬停越强越晚画（在最上层）；中间的卡默认在上面
    cards.sort((p, q) => (p.hv - q.hv) || (Math.abs(q.i - 2) - Math.abs(p.i - 2)));
    for (const c of cards) {
      if (c.s <= 0.001) continue;
      k.save(); k.translate(c.x, c.y); k.rotate(c.a); k.scale(c.s, c.s);
      k.fillStyle = `rgba(40,30,20,${0.12 + 0.1 * c.hv})`; rr(k, -BC_W / 2 + 2, -BC_H / 2 + 5 + 5 * c.hv, BC_W, BC_H, 12); k.fill();
      k.fillStyle = '#FFFFFF'; rr(k, -BC_W / 2, -BC_H / 2, BC_W, BC_H, 12); k.fill();
      // 卡面"图片"：渐变 + 一座山和太阳
      const [c1, c2] = BC_COLS[c.i], g = k.createLinearGradient(0, -BC_H / 2, 0, BC_H / 2);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      k.save(); rr(k, -BC_W / 2 + 6, -BC_H / 2 + 6, BC_W - 12, BC_H - 12, 8); k.clip();
      k.fillStyle = g; k.fillRect(-BC_W / 2, -BC_H / 2, BC_W, BC_H);
      k.fillStyle = 'rgba(255,255,255,0.75)'; k.beginPath(); k.arc(18, -30, 10, 0, TAU); k.fill();
      k.fillStyle = 'rgba(0,0,0,0.16)'; k.beginPath(); k.moveTo(-50, 62); k.lineTo(-14, 6); k.lineTo(8, 34); k.lineTo(26, 16); k.lineTo(50, 62); k.closePath(); k.fill();
      k.restore();
      k.restore();
    }
    if (on) cursor(k, cx, cy, 0, true);
  };

  // @element 24
  // 24 挂绳胸牌：胸牌（84×116）挂在从画面上方垂下的挂绳上，平时以 3.2 秒为周期轻微摆动（±0.04 rad）。
  // 1.2 秒光标按住胸牌中心，向右上拖到 (400, 118)，挂绳被拉长；2.6 秒松手后按阻尼摆回落：
  // 摆角 θ = θ松手·e^(−2.2τ)·cos(5.2τ)，绳长按 e^(−6τ)·cos(14τ) 弹回 84 px，胸牌自身转角比挂绳晚 0.06 秒，显出甩动感。
  // 全部是 u 的解析式，不做逐帧积分；5.4–6.0 秒把剩余摆动乘 (1 − resetK) 归零，回到只有轻摆的 0 秒状态。
  const LY_AX = 270, LY_AY = -20, LY_L0 = 84, LY_HALF = 66, LY_BW = 84, LY_BH = 116;
  const LY_GRAB = 1.2, LY_REL = 2.6, LY_W = 5.2, LY_DAMP = 2.2, LY_LAG = 0.06;
  const LY_KF = [[0.4, 520, 210], [LY_GRAB, LY_AX, LY_AY + LY_L0 + LY_HALF], [2.5, 400, 118], [LY_REL, 400, 118], [3.2, 450, 160], [4.0, 580, 214]];
  const LY_idle = u => 0.04 * Math.sin(TAU * 2 * u / CYC);
  // 拖动时由光标位置反推挂绳角度与长度（光标抓在胸牌中心：夹子下 8 px 起是 116 px 高的卡，中心离绳端 66 px）
  const LY_drag = (cx, cy) => [Math.atan2(cx - LY_AX, cy - LY_AY), Math.hypot(cx - LY_AX, cy - LY_AY) - LY_HALF];
  CELLS[23] = (k, w, h, u) => {
    k.fillStyle = '#E9EEF5'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(LY_KF, u), keep = 1 - resetK(u);
    let th, L, rot;
    if (u < LY_REL) {
      const e = inOut3(seg(u, LY_GRAB, LY_GRAB + 0.15)), [dt, dl] = LY_drag(cx, cy);
      th = mix(LY_idle(u), dt, e); L = mix(LY_L0, dl, e); rot = th;
    } else {
      const [tR, lR] = LY_drag(LY_KF[3][1], LY_KF[3][2]), tau = u - LY_REL;
      const sw = t => t < 0 ? tR : tR * Math.exp(-LY_DAMP * t) * Math.cos(LY_W * t);
      th = LY_idle(u) + sw(tau) * keep;
      rot = LY_idle(u) + sw(tau - LY_LAG) * keep;
      L = LY_L0 + (lR - LY_L0) * Math.exp(-6 * tau) * Math.cos(14 * tau) * keep;
    }
    const clipX = LY_AX + L * Math.sin(th), clipY = LY_AY + L * Math.cos(th);
    // 挂绳：两股带子从上方汇到夹子；中点按胸牌与挂绳的角度差横向弯一点
    const bend = (rot - th) * 40, mx = (LY_AX + clipX) / 2 + bend * Math.cos(th), my = (LY_AY + clipY) / 2 - bend * Math.sin(th);
    for (const [off, col] of [[-5, '#5A3FD6'], [5, '#7A5CFF']]) {
      k.strokeStyle = col; k.lineWidth = 7; k.lineCap = 'round';
      k.beginPath(); k.moveTo(LY_AX + off * 2.2, LY_AY); k.quadraticCurveTo(mx + off, my, clipX + off * 0.4, clipY); k.stroke();
    }
    k.save(); k.translate(clipX, clipY); k.rotate(-rot);
    // 夹子
    k.fillStyle = '#9AA3B2'; rr(k, -9, -4, 18, 14, 3); k.fill();
    k.fillStyle = '#C9D0DB'; rr(k, -5, -1, 10, 6, 2); k.fill();
    // 胸牌本体：阴影 + 白卡 + 顶部色带 + 头像 + 姓名 + 条码
    const by = 8;
    k.fillStyle = 'rgba(30,40,70,0.16)'; rr(k, -LY_BW / 2 + 3, by + 5, LY_BW, LY_BH, 10); k.fill();
    k.fillStyle = '#FFFFFF'; rr(k, -LY_BW / 2, by, LY_BW, LY_BH, 10); k.fill();
    k.save(); rr(k, -LY_BW / 2, by, LY_BW, LY_BH, 10); k.clip();
    const g = k.createLinearGradient(-LY_BW / 2, 0, LY_BW / 2, 0); g.addColorStop(0, '#7A5CFF'); g.addColorStop(1, '#2EC4B6');
    k.fillStyle = g; k.fillRect(-LY_BW / 2, by, LY_BW, 30);
    k.restore();
    k.fillStyle = '#E9EEF5'; rr(k, -11, by + 6, 22, 5, 2.5); k.fill();          // 穿绳孔
    k.fillStyle = '#FFD6A5'; k.beginPath(); k.arc(0, by + 44, 15, 0, TAU); k.fill();
    k.strokeStyle = '#FFFFFF'; k.lineWidth = 3; k.stroke();
    k.fillStyle = '#3D2C8D'; k.beginPath(); k.arc(0, by + 40, 6, 0, TAU); k.fill();
    k.beginPath(); k.arc(0, by + 56, 10, Math.PI, TAU); k.fill();
    txt(k, 'MIKA TAN', 0, by + 78, `800 11px ${SANS}`, '#1E2340', 'center');
    txt(k, 'ENGINEER', 0, by + 91, `600 8px ${MONO}`, '#7A5CFF', 'center');
    for (let i = 0; i < 18; i++) { k.fillStyle = '#1E2340'; k.fillRect(-27 + i * 3, by + 98, hash(i + 70) > 0.5 ? 2 : 1, 10); }
    k.restore();
    const press = u > LY_GRAB && u < LY_REL ? 1 : 0;
    if (u > LY_KF[0][0] && u < LY_KF[LY_KF.length - 1][0]) cursor(k, cx, cy, press);
  };

  // @element 25
  // 25 弧形输入框：搜索框整条弯在一段圆弧上，0.2–0.8 秒从平直弯成弧（弧半径 200 px），5.4–6.0 秒再变回平直，与 0 秒衔接。
  // 输入框是沿中线描出的 44 px 宽圆头粗线；搜索图标、逐字键入的文字、插入符和右端的发送按钮都按所在弧长位置放置并沿切线旋转。
  // 1.2 秒点击聚焦（外圈出现聚焦光环），1.4–3.0 秒逐字键入，3.8 秒点发送：文字沿弧滑向按钮并淡出，随后占位文字回来。
  const CI_CX = 270, CI_Y = 112, CI_R = 200, CI_HALF = 150, CI_TH = 44;
  const CI_TEXT = 'curved text input', CI_PH = 'Search effects…';
  const CI_TYPE0 = 1.4, CI_TYPE1 = 3.0, CI_SEND = 3.8;
  const CI_KF = [[0.4, 520, 214], [1.1, 230, 117], [1.6, 230, 117], [2.6, 330, 190], [3.5, 389, 152], [4.0, 389, 152], [4.8, 540, 220]];
  // 弧长 s、法向偏移 t（向外为正）→ 画面坐标与切线角；b = 弯曲程度 0..1
  const CI_pt = (s, t, b) => {
    const R = CI_R / Math.max(b, 1e-3), f = s / R;
    return [CI_CX + (R + t) * Math.sin(f), CI_Y + R - (R + t) * Math.cos(f), f];
  };
  CELLS[24] = (k, w, h, u) => {
    k.fillStyle = '#EEF0F6'; k.fillRect(0, 0, CW, CH);
    const b = inOut3(seg(u, 0.2, 0.8)) * (1 - resetK(u));
    const focus = presence(u, 1.2, 1.4, 4.4, 4.8);
    // 中线折线
    const line = (t, lw, col) => {
      k.strokeStyle = col; k.lineWidth = lw; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath();
      for (let s = -CI_HALF; s <= CI_HALF; s += 4) { const [x, y] = CI_pt(s, t, b); s === -CI_HALF ? k.moveTo(x, y) : k.lineTo(x, y); }
      k.stroke();
    };
    line(-3, CI_TH + 4, 'rgba(30,40,80,0.08)');
    if (focus > 0) line(0, CI_TH + 10, `rgba(91,99,255,${0.22 * focus})`);
    line(0, CI_TH + 2, focus > 0.5 ? '#5B63FF' : '#C9CEDC');
    line(0, CI_TH - 1, '#FFFFFF');
    // 沿弧放置一个绘制函数
    const at = (s, t, fn) => { const [x, y, f] = CI_pt(s, t, b); k.save(); k.translate(x, y); k.rotate(f); fn(); k.restore(); };
    // 搜索图标
    at(-CI_HALF + 20, 0, () => {
      k.strokeStyle = '#8A90A6'; k.lineWidth = 2; k.beginPath(); k.arc(-1.5, -1.5, 5.5, 0, TAU); k.stroke();
      k.beginPath(); k.moveTo(2.5, 2.5); k.lineTo(6.5, 6.5); k.stroke();
    });
    // 文字：键入的字符数；发送后整串沿弧滑向按钮并淡出
    const n = Math.floor(CI_TEXT.length * seg(u, CI_TYPE0, CI_TYPE1) + 1e-6);
    const go = seg(u, CI_SEND + 0.05, CI_SEND + 0.55), slide = 110 * inOut3(go), fade = 1 - go;
    const s0 = -CI_HALF + 38;
    k.font = `500 14px ${SANS}`;
    let s = s0;
    if (n > 0 && fade > 0) {
      for (let i = 0; i < n; i++) {
        const ch = CI_TEXT[i], cw = k.measureText(ch).width;
        at(s + cw / 2 + slide, 0, () => txt(k, ch, 0, 0.5, `500 14px ${SANS}`, `rgba(30,34,52,${fade})`, 'center', 'middle'));
        s += cw;
      }
    }
    // 占位文字：没有键入内容时显示（发送后 0.3 秒淡回）
    const ph = n === 0 ? 1 : seg(u, CI_SEND + 0.5, CI_SEND + 0.8);
    if (ph > 0) {
      let sp = s0;
      for (const ch of CI_PH) {
        const cw = k.measureText(ch).width;
        at(sp + cw / 2, 0, () => txt(k, ch, 0, 0.5, `500 14px ${SANS}`, `rgba(138,144,166,${ph})`, 'center', 'middle'));
        sp += cw;
      }
    }
    // 插入符：聚焦时闪烁（键入期间常亮）
    if (focus > 0.5 && u < CI_SEND) {
      const typing = u > CI_TYPE0 && u < CI_TYPE1 + 0.1;
      if (typing || Math.floor(u / 0.5) % 2 === 0) at(s + 1.5, 0, () => { k.fillStyle = '#5B63FF'; k.fillRect(-0.8, -9, 1.6, 18); });
    }
    // 发送按钮：右端圆形，按下时缩小；箭头沿切线
    const press = presence(u, CI_SEND - 0.05, CI_SEND, CI_SEND + 0.1, CI_SEND + 0.2);
    at(CI_HALF - 20, 0, () => {
      const r = 16 * (1 - 0.12 * press);
      k.fillStyle = n > 0 && fade > 0.5 ? '#5B63FF' : '#B8BDF5'; k.beginPath(); k.arc(0, 0, r, 0, TAU); k.fill();
      k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
      k.beginPath(); k.moveTo(-6, 0); k.lineTo(6, 0); k.moveTo(1, -5); k.lineTo(6, 0); k.lineTo(1, 5); k.stroke();
    });
    const [bx, by] = CI_pt(CI_HALF - 20, 0, b);
    ripple(k, bx, by, seg(u, CI_SEND, CI_SEND + 0.5), '91,99,255');
    const [cx, cy] = path(CI_KF, u);
    const down = presence(u, 1.15, 1.2, 1.25, 1.3) + press;
    if (u > CI_KF[0][0] && u < CI_KF[CI_KF.length - 1][0]) cursor(k, cx, cy, down);
  };

  // @element 26
  // 26 拖动调数：数值框 "Opacity"，按住后左右拖动直接改数值（每 2 px 变 1），范围 0–100。
  // 1.0 秒按下向右拖，数值到 100 后继续拖，超出部分按橡皮筋 r(d) = 40·(1 − 1/(1 + d/80)) 让整个框向右被拉长、越拉越难；
  // 2.6 秒松手，框按 e^(−9τ)·cos(18τ) 弹回原宽；3.2 秒再按下向左拖到 0 以下，同样左侧被拉长，4.6 秒松手弹回。
  // 拖动时光标变成左右箭头，框内底部的进度条跟随数值；5.4–6.0 秒数值缓回 0 秒的 40。
  const SF_X = 270, SF_Y = 98, SF_W = 220, SF_H = 48, SF_V0 = 40, SF_PX = 2;
  const SF_KF = [[0.3, 330, 220], [0.9, 310, 102], [1.0, 310, 102], [2.4, 500, 102], [2.6, 500, 102], [3.1, 430, 102], [3.2, 430, 102], [4.4, 130, 102], [4.6, 130, 102], [5.2, 200, 220]];
  const SF_D = [[1.0, 2.6, 310], [3.2, 4.6, 430]];
  const SF_band = d => 40 * (1 - 1 / (1 + d / 80));
  // 拖动状态：返回 [数值, 越界拉伸(+右/−左), 是否按住]
  const SF_state = (u, cx) => {
    let v = SF_V0, over = 0, held = false;
    for (const [a, b, x0] of SF_D) {
      if (u < a) break;
      const xe = u < b ? cx : path(SF_KF, b)[0];
      const raw = v + (xe - x0) / SF_PX, cl = clamp(raw, 0, 100);
      const ex = (raw - cl) * SF_PX, st = Math.sign(ex) * SF_band(Math.abs(ex));
      if (u < b) { held = true; over = st; v = cl; break; }
      const tau = u - b;
      over = st * Math.exp(-9 * tau) * Math.cos(18 * tau); v = cl;
    }
    return [v, over, held];
  };
  CELLS[25] = (k, w, h, u) => {
    k.fillStyle = '#16181F'; k.fillRect(0, 0, CW, CH);
    const [cx, cy] = path(SF_KF, u);
    let [v, over, held] = SF_state(u, cx);
    v = mix(v, SF_V0, resetK(u)); over *= 1 - resetK(u);
    // 拉伸：右越界只拉长右边缘，左越界只拉长左边缘；高度略收窄
    const l = SF_X - SF_W / 2 + Math.min(0, over), r = SF_X + SF_W / 2 + Math.max(0, over);
    const hh = SF_H * (1 - 0.06 * Math.abs(over) / 40);
    const y0 = SF_Y - hh / 2;
    k.fillStyle = held ? '#2A2E3C' : '#232632'; rr(k, l, y0, r - l, hh, 10); k.fill();
    k.strokeStyle = held ? '#7C8CFF' : '#3A3F50'; k.lineWidth = 1.5; rr(k, l, y0, r - l, hh, 10); k.stroke();
    // 进度条
    k.save(); rr(k, l, y0, r - l, hh, 10); k.clip();
    k.fillStyle = 'rgba(124,140,255,0.22)'; k.fillRect(l, y0, (r - l) * v / 100, hh);
    k.restore();
    txt(k, 'Opacity', l + 16, SF_Y + 1, `600 13px ${SANS}`, '#9AA1B8', 'left', 'middle');
    txt(k, `${Math.round(v)}`, r - 34, SF_Y + 1, `700 18px ${MONO}`, '#FFFFFF', 'right', 'middle');
    txt(k, '%', r - 16, SF_Y + 2, `600 12px ${MONO}`, '#6F7690', 'right', 'middle');
    // 两端刻度提示
    txt(k, '0', SF_X - SF_W / 2, SF_Y + 44, `600 10px ${MONO}`, '#5A6078', 'center');
    txt(k, '100', SF_X + SF_W / 2, SF_Y + 44, `600 10px ${MONO}`, '#5A6078', 'center');
    txt(k, 'drag to scrub', SF_X, SF_Y - 40, `600 10px ${MONO}`, '#5A6078', 'center');
    if (u > SF_KF[0][0] && u < SF_KF[SF_KF.length - 1][0]) {
      if (held) {
        // 左右箭头光标
        k.save(); k.translate(cx, cy);
        k.fillStyle = '#FFFFFF'; k.strokeStyle = '#16181F'; k.lineWidth = 1.3; k.lineJoin = 'round';
        k.beginPath(); k.moveTo(-12, 0); k.lineTo(-5, -6); k.lineTo(-5, -2.5); k.lineTo(5, -2.5); k.lineTo(5, -6); k.lineTo(12, 0);
        k.lineTo(5, 6); k.lineTo(5, 2.5); k.lineTo(-5, 2.5); k.lineTo(-5, 6); k.closePath(); k.fill(); k.stroke();
        k.restore();
      } else cursor(k, cx, cy, 0, true);
    }
  };

  // @element 27
  // 27 弧面画廊：一排 7 张 92×116 的卡片排在半径 560 px 的圆弧上（中间高、两边低），卡片本身也沿弧弯曲（上下边按弧采样成多边形）。
  // 卡片首尾循环排列，间距 116 px。1.0–2.2 秒按住向左拖 170 px，松手后按 e^(−5τ) 吸附到最近的卡位（−116 px）；
  // 3.4–4.4 秒再向右拖 170 px（到 54 px），松手后吸附回最近的原位，所以 0 秒与 6.4 秒画面相同。卡片下方的标题沿同一段弧排列。
  const AG_N = 7, AG_W = 92, AG_H = 116, AG_SP = 116, AG_R = 560, AG_Y = 92;
  const AG_COLS = [['#FF9A62', '#FF5F6D'], ['#7F7FD5', '#86A8E7'], ['#43E97B', '#38F9D7'], ['#F7971E', '#FFD200'], ['#C471F5', '#FA71CD'], ['#30CFD0', '#330867'], ['#F857A6', '#FF5858']];
  const AG_NAMES = ['Dunes', 'Harbor', 'Fern', 'Amber', 'Bloom', 'Tide', 'Ember'];
  // 拖动段：[按下, 松手, 光标起点 x, 光标终点 x, 吸附目标偏移]
  const AG_DR = [[1.0, 2.2, 420, 250, -AG_SP], [3.4, 4.4, 160, 330, 0]];
  const AG_KF = [[0.4, 540, 200], [0.95, 420, 96], [1.0, 420, 96], [2.2, 250, 96], [2.5, 300, 196], [3.0, 160, 150], [3.4, 160, 96], [4.4, 330, 96], [5.0, 560, 190]];
  const AG_off = u => {
    let o = 0;
    for (const [a, b, x0, x1, tgt] of AG_DR) {
      if (u < a) break;
      if (u < b) return o + (path(AG_KF, u)[0] - x0);
      const rel = o + (x1 - x0);
      o = tgt + (rel - tgt) * Math.exp(-5 * (u - b));
    }
    return o;
  };
  const AG_pt = (s, t) => { const f = s / AG_R; return [270 + (AG_R + t) * Math.sin(f), AG_Y + AG_R - (AG_R + t) * Math.cos(f), f]; };
  CELLS[26] = (k, w, h, u) => {
    k.fillStyle = '#0F1016'; k.fillRect(0, 0, CW, CH);
    const off = AG_off(u), span = AG_N * AG_SP;
    for (let i = 0; i < AG_N; i++) {
      // 循环位置：相对中心的弧长落在 [−span/2, span/2)
      let s = i * AG_SP - 3 * AG_SP + off;
      s = ((s + span / 2) % span + span) % span - span / 2;
      if (Math.abs(s) > 330) continue;
      // 卡片轮廓：上下边沿弧各采样 9 点
      k.beginPath();
      for (let j = 0; j <= 8; j++) { const [x, y] = AG_pt(s - AG_W / 2 + AG_W * j / 8, AG_H / 2); j ? k.lineTo(x, y) : k.moveTo(x, y); }
      for (let j = 8; j >= 0; j--) { const [x, y] = AG_pt(s - AG_W / 2 + AG_W * j / 8, -AG_H / 2); k.lineTo(x, y); }
      k.closePath();
      const [px, py, f] = AG_pt(s, 0), [c1, c2] = AG_COLS[i];
      const g = k.createLinearGradient(px + 60 * Math.sin(f), py - 60 * Math.cos(f), px - 60 * Math.sin(f), py + 60 * Math.cos(f));
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      k.fillStyle = g; k.fill();
      // 越靠两边越暗
      k.fillStyle = `rgba(15,16,22,${clamp(Math.abs(s) / 320) * 0.55})`; k.fill();
      // 卡上的"太阳"
      const [sx, sy] = AG_pt(s + 18, 26);
      k.fillStyle = 'rgba(255,255,255,0.55)'; k.beginPath(); k.arc(sx, sy, 9, 0, TAU); k.fill();
      // 标题：沿弧放在卡片下方
      const [tx, ty, tf] = AG_pt(s, -AG_H / 2 - 16);
      k.save(); k.translate(tx, ty); k.rotate(tf);
      txt(k, AG_NAMES[i], 0, 0, `700 12px ${SANS}`, `rgba(235,236,245,${1 - clamp(Math.abs(s) / 340) * 0.6})`, 'center', 'middle');
      k.restore();
    }
    const [cx, cy] = path(AG_KF, u);
    const held = AG_DR.some(([a, b]) => u > a && u < b);
    if (u > AG_KF[0][0] && u < AG_KF[AG_KF.length - 1][0]) cursor(k, cx, cy, held ? 1 : 0, true);
  };

  // @element 28
  // 28 流动菜单：4 行大号菜单项。光标进入某一行时，一条浅色色带从光标进入的那一侧（上或下）滑入盖住该行，
  // 色带里是该项名称与小圆点循环向左滚动的跑马灯（每秒 70 px）；光标离开时色带朝离开的方向滑出（0.35 秒）。
  // 光标 0.5 秒从上方进入，依次向下经过 4 行，再向上回到第 3 行（色带从下方进入），4.8 秒从右侧离开。
  // 进出时刻和方向在加载时按 1/120 秒步长从光标路径推算一次。
  const FM_N = 4, FM_T = 18, FM_RH = 44, FM_DUR = 0.35, FM_SPD = 70;
  const FM_ITEMS = ['Mojave', 'Sonoma', 'Monterey', 'Big Sur'];
  const FM_DOTS = ['#FF6B3D', '#3D7BFF', '#22B07D', '#B04DFF'];
  const FM_KF = [[0.5, 300, -14], [1.0, 300, 36], [1.6, 312, 54], [2.2, 300, 84], [2.8, 290, 104], [3.3, 284, 128], [3.8, 280, 160], [4.3, 276, 116], [4.8, 560, 112]];
  const FM_row = y => { const r = Math.floor((y - FM_T) / FM_RH); return r >= 0 && r < FM_N ? r : -1; };
  // 每一行的悬停区间：[进入时刻, 进入方向(−1 从上方/+1 从下方), 离开时刻, 离开方向(−1 向上/+1 向下)]
  const FM_SPANS = (() => {
    const out = [...Array(FM_N)].map(() => []);
    let prev = -1, py = -99, cur = null;
    for (let n = 0; n <= CYC * 120; n++) {
      const t = n / 120, [x, y] = path(FM_KF, t), r = x > 509 ? -1 : FM_row(y);
      if (r !== prev) {
        const down = y >= py;
        if (cur) { cur[2] = t; cur[3] = down ? 1 : -1; out[prev].push(cur); cur = null; }
        if (r >= 0) cur = [t, down ? -1 : 1, 99, 0];
        prev = r;
      }
      py = y;
    }
    if (cur) out[prev].push(cur);
    return out;
  })();
  CELLS[27] = (k, w, h, u) => {
    k.fillStyle = '#101114'; k.fillRect(0, 0, CW, CH);
    k.strokeStyle = '#2A2C33'; k.lineWidth = 1;
    for (let r = 0; r <= FM_N; r++) { const y = FM_T + r * FM_RH + 0.5; k.beginPath(); k.moveTo(30, y); k.lineTo(509, y); k.stroke(); }
    for (let r = 0; r < FM_N; r++) {
      const y0 = FM_T + r * FM_RH, yc = y0 + FM_RH / 2;
      txt(k, FM_ITEMS[r], 270, yc + 1, `800 24px ${SANS}`, '#ECEDEF', 'center', 'middle');
      // 色带位置：0 = 盖住本行；−1/+1 = 完全在上方/下方
      let pos = 0, vis = false;
      for (const [a, da, b, db] of FM_SPANS[r]) {
        if (u < a) continue;
        if (u < b) { pos = da * (1 - out3(seg(u, a, a + FM_DUR))); vis = true; }
        else if (u < b + FM_DUR) { pos = db * out3(seg(u, b, b + FM_DUR)); vis = true; }
      }
      if (!vis) continue;
      k.save();
      k.beginPath(); k.rect(30, y0, 479, FM_RH); k.clip();
      const by = y0 + pos * FM_RH;
      k.fillStyle = '#F2E9D8'; k.fillRect(30, by, 479, FM_RH);
      k.beginPath(); k.rect(30, by, 479, FM_RH); k.clip();
      // 跑马灯：名称 + 圆点重复排列，整体向左滚动
      k.font = `800 22px ${SANS}`;
      const unit = k.measureText(FM_ITEMS[r]).width + 46;
      for (let x = 30 - ((u * FM_SPD) % unit); x < 509; x += unit) {
        txt(k, FM_ITEMS[r], x, by + FM_RH / 2 + 1, `800 22px ${SANS}`, '#141414', 'left', 'middle');
        k.fillStyle = FM_DOTS[r]; k.beginPath(); k.arc(x + unit - 23, by + FM_RH / 2, 8, 0, TAU); k.fill();
      }
      k.restore();
    }
    const [cx, cy] = path(FM_KF, u);
    if (u > FM_KF[0][0] && u < FM_KF[FM_KF.length - 1][0]) cursor(k, cx, cy, 0, true);
  };

  // @element 29
  // 29 引线撤销：0.62 秒光标点文件行的删除键，文件行向右滑出，底部出现深色提示条，
  // 提示条里撤销按钮的胶囊外缘是一根引线：从上边中点起顺时针燃烧，4 秒烧完（烧过的部分变成灰色虚线，燃点有火星）。
  // 3.82 秒光标点撤销：引线熄灭冒一小团烟，提示条下沉消失，文件行滑回原位；末态与 0 秒相同。
  const FB_ROW = [120, 40, 300, 52], FB_PILL = [330, 138, 78, 26];
  const FB_DEL = 0.62, FB_UNDO = 3.82, FB_BURN0 = 1.2, FB_BURN = 4.0;
  const FB_KF = [[0.1, 560, 190], [FB_DEL, 392, 66], [1.4, 392, 72], [3.6, 369, 152], [FB_UNDO, 369, 152], [4.8, 560, 200]];
  const FB_R = 13, FB_SL = FB_PILL[2] - 2 * FB_R, FB_LEN = 2 * FB_SL + TAU * FB_R;
  // 胶囊外缘上弧长 s 处的点（s = 0 为上边中点，顺时针）
  function FB_pt(s) {
    const [x, y, w, h] = FB_PILL, r = FB_R, cxL = x + r, cxR = x + w - r, cy = y + h / 2;
    s = (((s + FB_SL / 2) % FB_LEN) + FB_LEN) % FB_LEN;
    if (s < FB_SL) return [cxL + s, y];
    s -= FB_SL; if (s < Math.PI * r) { const a = -Math.PI / 2 + s / r; return [cxR + r * Math.cos(a), cy + r * Math.sin(a)]; }
    s -= Math.PI * r; if (s < FB_SL) return [cxR - s, y + h];
    s -= FB_SL; const a = Math.PI / 2 + s / r; return [cxL + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function FB_stroke(k, s0, s1) {
    if (s1 - s0 < 0.5) return;
    k.beginPath();
    for (let s = s0; ; s += 1.5) { const [x, y] = FB_pt(Math.min(s, s1)); s === s0 ? k.moveTo(x, y) : k.lineTo(x, y); if (s >= s1) break; }
    k.stroke();
  }
  CELLS[28] = (k, w, h, u) => {
    k.fillStyle = '#F2EFE9'; k.fillRect(0, 0, CW, CH);
    // 文件行：删除后滑出，撤销后滑回
    const gone = inOut3(seg(u, FB_DEL + 0.05, FB_DEL + 0.4)) * (1 - out3(seg(u, FB_UNDO + 0.2, FB_UNDO + 0.6)));
    const [rx, ry, rw, rh] = FB_ROW;
    k.save(); k.globalAlpha = 1 - gone; k.translate(gone * 60, 0);
    rr(k, rx, ry, rw, rh, 12); k.fillStyle = '#FFFFFF'; k.fill(); k.strokeStyle = '#E0DBD2'; k.lineWidth = 1; k.stroke();
    rr(k, rx + 14, ry + 12, 22, 28, 4); k.fillStyle = '#E8604C'; k.fill();
    txt(k, 'PDF', rx + 25, ry + 30, `800 7px ${SANS}`, '#FFFFFF', 'center');
    txt(k, 'Q3-report.pdf', rx + 48, ry + 23, `600 14px ${SANS}`, '#24232A');
    txt(k, '2.4 MB · edited today', rx + 48, ry + 40, `12px ${SANS}`, '#8C8880');
    const hov = presence(u, FB_DEL - 0.25, FB_DEL - 0.05, FB_DEL + 0.3, FB_DEL + 0.45);
    k.fillStyle = `rgba(232,96,76,${0.1 + 0.12 * hov})`; k.beginPath(); k.arc(392, 66, 15, 0, TAU); k.fill();
    k.strokeStyle = '#E8604C'; k.lineWidth = 1.6; k.lineCap = 'round'; k.lineJoin = 'round';
    k.beginPath(); k.moveTo(386, 60); k.lineTo(398, 60); k.moveTo(390, 60); k.lineTo(390, 57.5); k.lineTo(394, 57.5); k.lineTo(394, 60); k.stroke();
    rr(k, 387.5, 62, 9, 11, 2); k.stroke();
    k.restore();
    // 提示条
    const vis = out3(seg(u, FB_DEL + 0.25, FB_DEL + 0.55)) * (1 - inOut3(seg(u, FB_UNDO + 0.15, FB_UNDO + 0.45)));
    const f = seg(Math.min(u, FB_UNDO), FB_BURN0, FB_BURN0 + FB_BURN), sb = f * FB_LEN;
    if (vis > 0) {
      k.save(); k.globalAlpha = vis; k.translate(0, (1 - vis) * 20);
      rr(k, 120, 130, 300, 42, 21); k.fillStyle = '#1E1D22'; k.fill();
      txt(k, 'File moved to Trash', 144, 151, `600 13px ${SANS}`, '#F4F2EE', 'left', 'middle');
      const uh = presence(u, 3.4, 3.6, FB_UNDO + 0.1, FB_UNDO + 0.2);
      rr(k, ...FB_PILL, FB_R); k.fillStyle = rgb(lerpC([46, 44, 51], [66, 63, 72], uh)); k.fill();
      txt(k, 'Undo', 369, 151.5, `700 13px ${SANS}`, '#FFFFFF', 'center', 'middle');
      // 烧过的部分：灰色虚线
      k.lineCap = 'round';
      k.strokeStyle = '#5A5660'; k.lineWidth = 2; k.setLineDash([2, 3]); FB_stroke(k, 0, sb); k.setLineDash([]);
      // 未烧部分：宽的半透明线叠细亮线
      k.strokeStyle = 'rgba(255,138,61,0.25)'; k.lineWidth = 6; FB_stroke(k, sb, FB_LEN);
      k.strokeStyle = '#FFB547'; k.lineWidth = 2.5; FB_stroke(k, sb, FB_LEN);
      if (u > FB_BURN0 && u < FB_UNDO) {
        const [px, py] = FB_pt(sb), fr = Math.floor(u * 20) * 31;
        k.fillStyle = 'rgba(255,138,61,0.35)'; k.beginPath(); k.arc(px, py, 6, 0, TAU); k.fill();
        k.fillStyle = '#FFF3C4'; k.beginPath(); k.arc(px, py, 2.5, 0, TAU); k.fill();
        k.strokeStyle = '#FFD36B'; k.lineWidth = 1.2;
        for (let i = 0; i < 7; i++) {
          const a = hash(i * 13 + fr) * TAU, l0 = 3 + 2 * hash(i * 5 + fr), l = l0 + 6 * hash(i * 7 + fr + 1);
          k.beginPath(); k.moveTo(px + Math.cos(a) * l0, py + Math.sin(a) * l0); k.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); k.stroke();
        }
      }
      k.restore();
    }
    // 熄灭的烟
    const st = (u - FB_UNDO) / 0.7;
    if (st > 0 && st < 1) {
      const [px, py] = FB_pt(sb);
      for (let i = 0; i < 3; i++) {
        k.fillStyle = `rgba(150,146,156,${0.4 * (1 - st)})`;
        k.beginPath(); k.arc(px + (i - 1) * 4 * st, py - st * 30 - i * 5, 3 + st * 9 - i, 0, TAU); k.fill();
      }
    }
    if (u < 4.8) {
      const [cx, cy] = path(FB_KF, u);
      const pr = Math.max(presence(u, FB_DEL - 0.06, FB_DEL, FB_DEL + 0.06, FB_DEL + 0.14), presence(u, FB_UNDO - 0.06, FB_UNDO, FB_UNDO + 0.06, FB_UNDO + 0.14));
      ripple(k, 392, 66, seg(u, FB_DEL, FB_DEL + 0.5), '232,96,76');
      ripple(k, 369, 151, seg(u, FB_UNDO, FB_UNDO + 0.5), '255,181,71');
      cursor(k, cx, cy, pr);
    }
  };

  // @element 30
  // 30 晃动液位计：圆角玻璃罐里的液体追着目标值走（目标 20% → 0.6 秒 55% → 2.0 秒 85% → 3.2 秒 100%）。
  // 液位按弹簧 x'' = 40(目标 − x) − 9x' 追赶（1/120 秒步长从 0 积分），液面倾斜角与液位速度成正比，上面叠两层小波；
  // 到 100% 时撞顶溅起 8 颗水珠并按抛物线落下；5.4–6.0 秒液位回到 20%。
  const SG_X = 210, SG_Y = 26, SG_W = 120, SG_H = 160, SG_STEPS = [[0, 20], [0.6, 55], [2.0, 85], [3.2, 100], [SHOW, 20]];
  const SG_SIM = (() => {               // 每 1/120 秒一帧：[液位 %, 速度 %/s]
    const out = []; let x = 20, v = 0;
    for (let n = 0; n <= CYC * 120; n++) {
      const t = n / 120; let g = 20;
      for (const [a, b] of SG_STEPS) if (t >= a) g = b;
      out.push([x, v]);
      const acc = 40 * (g - x) - 9 * v; v += acc / 120; x += v / 120;
      if (x > 100) { x = 100; v = Math.min(v, 0) - Math.max(v, 0) * 0.2; }
    }
    return out;
  })();
  const SG_W1 = TAU * 5 / CYC, SG_W2 = TAU * 3 / CYC;   // 波的角频率取周期的整数倍，0 秒与 6.4 秒相位一致
  const SG_HIT = (() => { for (let n = 0; n < SG_SIM.length; n++) if (SG_SIM[n][0] >= 99.5) return n / 120; return 99; })();
  CELLS[29] = (k, w, h, u) => {
    k.fillStyle = '#0F1720'; k.fillRect(0, 0, CW, CH);
    // 6.0–6.4 秒把弹簧余振收到正好 20%，与 0 秒一致
    const [lv0, vel0] = SG_SIM[Math.min(SG_SIM.length - 1, Math.round(u * 120))];
    const settle = inOut3(seg(u, 6.0, 6.35)), lv = mix(lv0, 20, settle), vel = vel0 * (1 - settle);
    const tilt = clamp(vel / 260, -0.35, 0.35);           // 液面左右高差（相对罐宽）
    for (let i = 0; i <= 4; i++) {
      const y = SG_Y + SG_H - SG_H * i / 4;
      k.fillStyle = '#3A4756'; k.fillRect(SG_X - 16, y - 0.5, 8, 1);
      txt(k, `${i * 25}`, SG_X - 22, y, `11px ${MONO}`, '#6B7A8C', 'right', 'middle');
    }
    // 液体（剪裁到罐内）：后层浅色、前层深色，两层波相位错开
    k.save(); rr(k, SG_X, SG_Y, SG_W, SG_H, 18); k.clip();
    k.fillStyle = '#162433'; k.fillRect(SG_X, SG_Y, SG_W, SG_H);
    const surf = x => {
      const f = (x - SG_X) / SG_W - 0.5;
      return SG_Y + SG_H * (1 - lv / 100) + f * tilt * SG_W
        + Math.sin(x * 0.09 + u * SG_W1) * 2 * (0.4 + Math.abs(tilt) * 3) + Math.sin(x * 0.05 - u * SG_W2) * 1.5;
    };
    for (const [off, col] of [[-4, 'rgba(56,189,248,0.35)'], [0, '#2BA6E8']]) {
      k.beginPath(); k.moveTo(SG_X, SG_Y + SG_H);
      for (let x = SG_X; x <= SG_X + SG_W; x += 3) k.lineTo(x, surf(x + off * 3) + off);
      k.lineTo(SG_X + SG_W, SG_Y + SG_H); k.closePath(); k.fillStyle = col; k.fill();
    }
    k.restore();
    rr(k, SG_X, SG_Y, SG_W, SG_H, 18); k.strokeStyle = '#8FA3B8'; k.lineWidth = 2; k.stroke();
    k.strokeStyle = 'rgba(255,255,255,0.18)'; k.lineWidth = 4; k.lineCap = 'round';
    k.beginPath(); k.moveTo(SG_X + 14, SG_Y + 24); k.lineTo(SG_X + 14, SG_Y + 70); k.stroke();
    // 撞顶溅起的水珠
    const st = u - SG_HIT;
    if (st > 0 && st < 1.0) {
      for (let i = 0; i < 8; i++) {
        const vx = (hash(i * 3 + 5) - 0.5) * 160, vy = -120 - 90 * hash(i * 3 + 6);
        const x = SG_X + SG_W * (0.2 + 0.6 * hash(i * 3 + 7)) + vx * st, y = SG_Y + 4 + vy * st + 420 * st * st;
        if (y > SG_Y + 6 && st > 0.15) continue;
        k.fillStyle = `rgba(56,189,248,${0.9 * (1 - st)})`; k.beginPath(); k.arc(x, y, 2.5 + hash(i) * 1.5, 0, TAU); k.fill();
      }
    }
    txt(k, `${Math.round(clamp(lv, 0, 100))}%`, 360, 98, `800 34px ${SANS}`, lv >= 99.5 ? '#5EEAD4' : '#E6EDF5', 'left', 'middle');
    txt(k, 'STORAGE', 362, 128, `600 11px ${MONO}`, '#6B7A8C', 'left', 'middle');
  };

  // @element 31
  // 31 工具调用芯片：AI 回答里的工具调用小芯片。填充条随计时从左到右推进，右侧显示秒数，左侧图标转圈；
  // 第 1 次调用 search_docs 0.3–2.3 秒填满后变绿、出现对勾；第 2 次调用 run_query 2.9 秒开始，4.1 秒在 62% 处失败：
  // 填充变红、芯片左右抖动（e^(−6τ)·sin(40τ)·6 px）、出现叉号；5.4–6.0 秒两枚芯片淡出。
  const CC_W = 236, CC_H = 34, CC_X = 152;
  const CC_CALLS = [
    { y: 58, name: 'search_docs', a: 0.3, b: 2.3, ok: true },
    { y: 122, name: 'run_query', a: 2.9, b: 4.1, ok: false, at: 0.62 },
  ];
  CELLS[30] = (k, w, h, u) => {
    k.fillStyle = '#FBFAF7'; k.fillRect(0, 0, CW, CH);
    const fade = fadeIn(u);
    txt(k, 'Assistant', CC_X, 32, `700 12px ${SANS}`, `rgba(140,138,132,${fade})`, 'left', 'middle');
    for (const c of CC_CALLS) {
      const show = out3(seg(u, c.a - 0.25, c.a)) * fade;
      if (show <= 0) continue;
      const done = u >= c.b, fr = seg(u, c.a, c.b) * (c.ok ? 1 : c.at);
      const res = seg(u, c.b, c.b + 0.25), te = u - c.b;
      const shake = !c.ok && te > 0 ? Math.exp(-6 * te) * Math.sin(40 * te) * 6 : 0;
      const col = done ? (c.ok ? [34, 160, 100] : [220, 70, 60]) : [90, 110, 230];
      k.save(); k.globalAlpha = show; k.translate(CC_X + shake, c.y + (1 - show) * 8);
      rr(k, 0, 0, CC_W, CC_H, CC_H / 2); k.fillStyle = '#FFFFFF'; k.fill();
      k.strokeStyle = rgb(lerpC([222, 219, 212], col, done ? res : 0)); k.lineWidth = 1.2; k.stroke();
      k.save(); rr(k, 0, 0, CC_W, CC_H, CC_H / 2); k.clip();
      k.fillStyle = `rgba(${col.join(',')},${done ? 0.16 : 0.12})`; k.fillRect(0, 0, CC_W * fr, CC_H);
      k.fillStyle = `rgba(${col.join(',')},0.8)`; k.fillRect(0, CC_H - 3, CC_W * fr, 3);
      k.restore();
      // 左侧图标：运行中转圈，结束后对勾或叉号
      const ix = 18, iy = CC_H / 2;
      k.lineWidth = 2; k.lineCap = 'round';
      if (!done) {
        k.strokeStyle = 'rgba(90,110,230,0.25)'; k.beginPath(); k.arc(ix, iy, 7, 0, TAU); k.stroke();
        k.strokeStyle = '#5A6EE6'; k.beginPath(); k.arc(ix, iy, 7, u * 7, u * 7 + 1.8); k.stroke();
      } else {
        k.fillStyle = rgb(col); k.beginPath(); k.arc(ix, iy, 8 * out3(res) + 0.01, 0, TAU); k.fill();
        k.strokeStyle = '#FFFFFF'; k.beginPath();
        if (c.ok) { k.moveTo(ix - 3.5, iy); k.lineTo(ix - 1, iy + 3); k.lineTo(ix + 4, iy - 3); }
        else { k.moveTo(ix - 3, iy - 3); k.lineTo(ix + 3, iy + 3); k.moveTo(ix + 3, iy - 3); k.lineTo(ix - 3, iy + 3); }
        k.globalAlpha = show * res; k.stroke(); k.globalAlpha = show;
      }
      txt(k, c.name, 34, iy + 0.5, `600 13px ${MONO}`, '#2A2A30', 'left', 'middle');
      const secs = (Math.min(u, c.b) - c.a).toFixed(1);
      const tag = done ? (c.ok ? `done · ${secs}s` : 'failed') : `${secs}s`;
      txt(k, tag, CC_W - 14, iy + 0.5, `12px ${MONO}`, done ? rgb(col) : '#8C8A84', 'right', 'middle');
      k.restore();
    }
  };

  // @element 32
  // 32 模糊显字：标题按词、副标题按字母，从模糊、偏上、透明的状态逐个变清晰落位。
  // 模糊用多份错位叠印来模拟（不用 filter / shadowBlur，放大查看时也能等比缩放）：1 + 6 + 10 份字形分布在半径 r 的圆盘里，
  // 每份透明度 α = 1 − (1 − a)^(1/17)，r 收到 0 时 17 份正好叠成一份透明度为 a 的字。
  // 标题 5 个词从 0.3 秒起每隔 0.14 秒出现一个，每个用 0.8 秒从 r = 10、上移 14 px 变清晰；
  // 副标题从 1.5 秒起每个字母隔 0.03 秒，每个用 0.6 秒从 r = 6、上移 8 px 变清晰；5.4–6.0 秒全部重新变模糊淡出，接回 0 秒。
  const BT_WORDS = ['Ship', 'faster', 'with', 'less', 'noise.'], BT_SUB = 'Blur text reveals one word at a time';
  const BT_TAPS = (() => {
    const t = [[0, 0]];
    for (let i = 0; i < 6; i++) t.push([0.5 * Math.cos(i * TAU / 6), 0.5 * Math.sin(i * TAU / 6)]);
    for (let i = 0; i < 10; i++) t.push([Math.cos((i + 0.5) * TAU / 10), Math.sin((i + 0.5) * TAU / 10)]);
    return t;
  })();
  function BT_draw(k, s, x, y, r, a) {
    if (a <= 0.002) return;
    if (r < 0.1) { k.globalAlpha = a; k.fillText(s, x, y); k.globalAlpha = 1; return; }
    k.globalAlpha = 1 - Math.pow(1 - Math.min(a, 0.999), 1 / BT_TAPS.length);
    for (const [dx, dy] of BT_TAPS) k.fillText(s, x + dx * r, y + dy * r);
    k.globalAlpha = 1;
  }
  CELLS[31] = (k, w, h, u) => {
    k.fillStyle = '#0F1016'; k.fillRect(0, 0, CW, CH);
    const out = resetK(u);
    // 标题：按词
    k.font = `800 36px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
    const sp = k.measureText(' ').width, ws = BT_WORDS.map(s => k.measureText(s).width);
    let x = (CW - ws.reduce((a, b) => a + b, 0) - sp * (BT_WORDS.length - 1)) / 2;
    BT_WORDS.forEach((s, i) => {
      const p = out3(seg(u, 0.3 + 0.14 * i, 1.1 + 0.14 * i));
      k.fillStyle = i >= 3 ? '#8B9CFF' : '#F4F2EC';
      BT_draw(k, s, x, 102 - 14 * (1 - p), 10 * (1 - p) + 10 * out, p * (1 - out));
      x += ws[i] + sp;
    });
    // 副标题：按字母
    k.font = `500 16px ${SANS}`; k.fillStyle = '#8C8FA3';
    const total = k.measureText(BT_SUB).width, x0 = (CW - total) / 2;
    for (let j = 0; j < BT_SUB.length; j++) {
      const ch = BT_SUB[j]; if (ch === ' ') continue;
      const p = out3(seg(u, 1.5 + 0.03 * j, 2.1 + 0.03 * j));
      BT_draw(k, ch, x0 + k.measureText(BT_SUB.slice(0, j)).width, 140 - 8 * (1 - p), 6 * (1 - p) + 6 * out, p * (1 - out));
    }
  };

  // @element 33
  // 33 毛糙抖动字：大字按 2 px 高的横条切开，每条各自左右错开，像信号不稳的屏幕。
  // 每秒换 24 次随机偏移（hash(行号, 帧号)），偏移幅度 = 平时 1.5 px，光标停在字上时升到 12 px；
  // 字整体不做红绿蓝分色。光标 0.6 秒入场，1.4–3.6 秒停在字上（幅度 0.25 秒升满、0.35 秒回落），5.0 秒前离开。
  const FZ_ROW = 2, FZ_TOP = 58, FZ_H = 76, FZ_IDLE = 1.5, FZ_HOT = 12, FZ_FPS = 24;
  const FZ_KF = [[0.6, 520, 196], [1.4, 300, 104], [3.6, 330, 108], [4.6, 540, 200]];
  CELLS[32] = (k, w, h, u) => {
    k.fillStyle = '#F3F0E8'; k.fillRect(0, 0, CW, CH);
    const heat = inOut3(seg(u, 1.4, 1.65)) * (1 - inOut3(seg(u, 3.6, 3.95)));
    const amp = mix(FZ_IDLE, FZ_HOT, heat), frame = Math.floor(u * FZ_FPS);
    k.font = `900 84px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#1B1A20';
    for (let r = 0; r * FZ_ROW < FZ_H; r++) {
      const y = FZ_TOP + r * FZ_ROW;
      const n = hash(r * 7.31 + frame * 131.7) - 0.5, n2 = hash(r * 3.17 + frame * 57.3) - 0.5;
      const dx = amp * (2 * n) * (0.6 + 0.4 * Math.abs(2 * n2));
      k.save(); k.beginPath(); k.rect(0, y, CW, FZ_ROW + 0.5); k.clip();
      k.fillText('FUZZY', CW / 2 + dx, FZ_TOP + FZ_H / 2 + 4);
      k.restore();
    }
    txt(k, heat > 0.5 ? 'hovering — noise ×8' : 'hover to shake the signal', CW / 2, 168, `500 14px ${MONO}`, '#8A8577', 'center', 'middle');
    const [cx, cy] = path(FZ_KF, u);
    if (u > 0.6 && u < 4.6) cursor(k, cx, cy, 0, false);
  };

  // @element 34
  // 34 折纸展开字：一张便签上的 3 行字像折过的纸一样，一折一折往下展开。
  // 每行是一条 40 px 高的纸带，挂在上一条的下沿；纸带绕上沿翻折，角度 θ 从 90° 落到 0°，可见高度 = 40·cos θ，
  // 奇数折向里（变暗 0.32·sin θ），偶数折向外（变亮 0.5·sin θ），折痕处画一条细线。
  // 标题条 0.3 秒落下（0.5 秒），第 1–3 行从 0.8 秒起每隔 0.45 秒展开一条（每条 0.6 秒，out3 缓动）；
  // 5.4–6.0 秒从最后一行往上依次折回，只剩标题条缩回 0，接回 0 秒。
  const FT_X = 150, FT_W = 240, FT_TOP = 18, FT_BAND = 40, FT_HEAD = 36;
  const FT_LINES = ['Fold the plan', 'into three lines', 'and open it slowly.'];
  CELLS[33] = (k, w, h, u) => {
    k.fillStyle = '#2B3A4A'; k.fillRect(0, 0, CW, CH);
    const back = seg(u, SHOW, SHOW + 0.6);                 // 折回进度
    const open = i => {                                    // i = 0 标题，1–3 正文
      const a = i === 0 ? out3(seg(u, 0.3, 0.8)) : out3(seg(u, 0.8 + 0.45 * (i - 1), 1.4 + 0.45 * (i - 1)));
      const b = inOut3(seg(back, (3 - i) * 0.22, (3 - i) * 0.22 + 0.34));
      return a * (1 - b);
    };
    let y = FT_TOP;
    // 投影：跟着纸的总高度
    const heights = [0, 1, 2, 3].map(i => (i === 0 ? FT_HEAD : FT_BAND) * Math.sin(open(i) * Math.PI / 2));
    const total = heights.reduce((a, b) => a + b, 0);
    if (total > 0.5) { k.fillStyle = 'rgba(0,0,0,0.22)'; rr(k, FT_X + 4, FT_TOP + 6, FT_W, total, 6); k.fill(); }
    for (let i = 0; i < 4; i++) {
      const p = open(i), th = (1 - p) * Math.PI / 2, bh = i === 0 ? FT_HEAD : FT_BAND, vis = bh * Math.cos(th);
      if (vis < 0.3) break;
      k.save(); k.translate(0, y); k.scale(1, Math.cos(th));
      k.beginPath(); k.rect(FT_X, 0, FT_W, bh); k.clip();
      k.fillStyle = i === 0 ? '#F2C14E' : '#FBF7EE'; k.fillRect(FT_X, 0, FT_W, bh);
      if (i === 0) txt(k, 'NOTE', FT_X + 16, bh / 2 + 1, `800 14px ${MONO}`, '#5B4310', 'left', 'middle');
      else txt(k, FT_LINES[i - 1], FT_X + 16, bh / 2 + 1, `700 19px ${SANS}`, '#24303C', 'left', 'middle');
      const sh = Math.sin(th);
      k.fillStyle = i % 2 ? `rgba(30,40,55,${0.32 * sh})` : `rgba(255,255,255,${0.5 * sh})`; k.fillRect(FT_X, 0, FT_W, bh);
      k.restore();
      if (i > 0) { k.fillStyle = `rgba(40,50,60,${0.10 + 0.25 * Math.sin(th)})`; k.fillRect(FT_X, y, FT_W, 1); }
      y += vis;
    }
  };

  // @element 35
  // 35 滚速流动字：两行大字跑马灯方向相反、平时匀速流动（一个周期流过一组文字 570 px，约每秒 89 px）。页面滚动速度 v 叠加到流速上（每 1 px/s 滚动加 0.3 px/s），
  // 并让字按 v 横向倾斜（最大 0.3）；向上滚时两行同时反向。模拟滚动：1.0–1.8 秒向下快滚、3.0–3.8 秒向上快滚（峰值 1500 px/s，
  // sin² 形速度曲线，上下滚动距离相等，右侧滚动条回到原位）。位移在加载时按 1/120 秒步长积分；
  // 上下滚动的加速抵消，整周期位移正好 570 px；积分误差再按步均摊修正到 570 的整数倍，循环无缝。
  const SV_SLOT = 190, SV_U = 3 * SV_SLOT, SV_WORDS = ['SCROLL', 'VELOCITY', 'MARQUEE'], SV_GAIN = 0.3;
  const SV_BASE = SV_U / CYC;        // 基础流速：一个周期正好流过一组文字（约 89 px/s）
  const SV_v = t => {               // 页面滚动速度 px/s（正 = 向下）
    if (t > 1.0 && t < 1.8) return 1500 * Math.sin(Math.PI * (t - 1.0) / 0.8) ** 2;
    if (t > 3.0 && t < 3.8) return -1500 * Math.sin(Math.PI * (t - 3.0) / 0.8) ** 2;
    return 0;
  };
  const SV_TAB = (() => {           // 每 1/120 秒：[跑马灯位移, 页面滚动位置]
    const n = Math.round(CYC * 120), raw = [[0, 0]];
    let d = 0, y = 0;
    for (let i = 0; i < n; i++) { const v = SV_v(i / 120); d += (SV_BASE + SV_GAIN * v) / 120; y += v / 120; raw.push([d, y]); }
    const fix = (Math.round(d / SV_U) * SV_U - d) / n;          // 每步修正量，让总位移落在 570 的整数倍
    return raw.map(([dd, yy], i) => [dd + fix * i, yy]);
  })();
  CELLS[34] = (k, w, h, u) => {
    k.fillStyle = '#121016'; k.fillRect(0, 0, CW, CH);
    const i = Math.min(SV_TAB.length - 1, Math.round(u * 120)), [d, py] = SV_TAB[i], v = SV_v(u);
    const skew = 0.3 * clamp(v / 1500, -1, 1);
    for (const [row, dir, y, fg, bg] of [[0, -1, 64, '#F4EFE6', '#1C1A22'], [1, 1, 138, '#FF7A45', '#18161D']]) {
      k.fillStyle = bg; k.fillRect(0, y - 30, CW, 60);
      k.save(); k.beginPath(); k.rect(0, y - 30, 518, 60); k.clip();
      k.transform(1, 0, -skew * dir, 1, skew * dir * y, 0);
      // 一组 3 个词按实测字宽排开，剩余宽度均分成 3 个间隙，圆点放在间隙正中；一组总宽固定 570 px
      k.font = `900 30px ${SANS}`;
      const words = [0, 1, 2].map(j => SV_WORDS[(j + row) % 3]), ws = words.map(s => k.measureText(s).width);
      const gap = (SV_U - ws[0] - ws[1] - ws[2]) / 3;
      const off = ((dir * d) % SV_U + SV_U) % SV_U;
      for (let base = off - SV_U; base < CW; base += SV_U) {
        let x = base;
        for (let j = 0; j < 3; j++) {
          txt(k, words[j], x, y + 1, `900 30px ${SANS}`, fg, 'left', 'middle');
          k.fillStyle = fg; k.beginPath(); k.arc(x + ws[j] + gap / 2, y, 4, 0, TAU); k.fill();
          x += ws[j] + gap;
        }
      }
      k.restore();
    }
    // 滚动条与速度读数
    k.fillStyle = '#2A2732'; rr(k, 526, 12, 5, 184, 2.5); k.fill();
    k.fillStyle = Math.abs(v) > 50 ? '#FF7A45' : '#6F6A7A'; rr(k, 526, 20 + py * 0.16, 5, 40, 2.5); k.fill();
    const mult = (SV_BASE + SV_GAIN * v) / SV_BASE;            // 负值 = 跑马灯反向
    txt(k, `${v >= 0 ? '↓' : '↑'} ×${mult.toFixed(1)}`, 512, 194, `600 12px ${MONO}`, '#8E889A', 'right', 'middle');
  };

  // @element 36
  // 36 流体墨迹：首屏背后一层跟着光标流动的蓝色墨迹，带颗粒纹理。流体按 Pavel Dobryakov 的 WebGL Fluid Simulation（MIT）
  // 的步骤改写，不开涡量约束：注入 → 散度 → 压力 × 0.8 → 10 次 Jacobi 迭代 → 减压力梯度 → 半拉格朗日平流并衰减。
  // 预览在 180×70 的网格上（每格 3 px）按固定步长 1/30 秒模拟，首次绘制时烘焙整个周期的墨迹帧，绘制时只按 u 取相邻两帧插值。
  // 光标沿一条周期正好 6.4 秒的闭合曲线移动（不做开场冲击环，否则循环时每圈都会出现一次）。墨迹不累加：画笔把所在处的墨色
  // 直接混向当前颜色，笔迹芯是纯色、边缘渐淡，之后按衰减 0.5 慢慢消失。周期最后 0.6 秒渐变到上一圈同一时刻，首尾相接。
  // 显示：墨迹不透明度 = 最亮通道 × 1.35，叠在深色底上；墨色再乘一张固定的颗粒亮度图（起伏标准差约 10%）。
  const FI_W = 180, FI_H = 70, FI_FPS = 30, FI_XF = 0.6;
  const FI_PDECAY = 0.8, FI_ITER = 10, FI_VDIS = 0.29, FI_DDIS = 0.5;
  const FI_BRUSH = 0.03, FI_GAP = 0.018, FI_PUSH = 0.16, FI_HUES = 2;   // 画笔宽、印章间距（都按长边比例）、冲量系数、每圈色相转几轮
  const FI_ALPHA = 1.35, FI_GRAIN = 0.75;
  const FI_PAL = ['#2048F0', '#58B4FF', '#18C4E4'], FI_BG0 = '#0B0C10', FI_BG1 = '#111720';
  const FI_cur = t => {                // 光标（网格坐标）：周期 6.4 秒的闭合曲线
    const a = TAU * t / CYC;
    return [FI_W * (0.5 + 0.34 * Math.sin(a) + 0.07 * Math.sin(3 * a + 1.1)), FI_H * (0.5 + 0.3 * Math.sin(2 * a + 0.9))];
  };
  let FI = null;
  function FI_init() {
    const W = FI_W, H = FI_H, dt = 1 / FI_FPS, ramp = labRamp([...FI_PAL, FI_PAL[0]]);
    const br = FI_BRUSH * W, gap = FI_GAP * W;
    // 一次印章：影响 g = exp(−距离² / 笔宽²)；速度加 冲量 × g，墨色按 min(g, 1) 混向 col
    const stamp = (S, x, y, ix, iy, col) => {
      const reach = 3 * br;
      for (let j = Math.max(0, Math.floor(y - reach)); j <= Math.min(H - 1, Math.ceil(y + reach)); j++)
        for (let i = Math.max(0, Math.floor(x - reach)); i <= Math.min(W - 1, Math.ceil(x + reach)); i++) {
          const dx = i - x, dy = j - y, g = Math.exp(-(dx * dx + dy * dy) / (br * br));
          if (g < 1e-4) continue;
          const o = j * W + i, m = Math.min(1, g);
          S.U[o] += ix * g; S.V[o] += iy * g;
          S.R[o] += (col[0] - S.R[o]) * m; S.G[o] += (col[1] - S.G[o]) * m; S.B[o] += (col[2] - S.B[o]) * m;
        }
    };
    let [px, py] = FI_cur(-CYC), vx = 0, vy = 0;
    const frames = fluidBake({
      W, H, fps: FI_FPS, curl: 0, pdecay: FI_PDECAY, iter: FI_ITER, vdis: FI_VDIS, ddis: FI_DDIS,
      t0: -CYC, steps: Math.round(2 * CYC * FI_FPS), keep: Math.round((CYC - FI_XF) * FI_FPS),   // 预热一圈，存 −0.6 秒起的帧
      inject(t, S) {
        const h = FI_HUES * t / CYC, q = 3 * Math.round((h - Math.floor(h)) * 255), col = [ramp[q], ramp[q + 1], ramp[q + 2]];
        const [cx, cy] = FI_cur(t), mx = cx - px, my = cy - py;
        vx = vx * 0.4 + mx / dt * 0.6; vy = vy * 0.4 + my / dt * 0.6;   // 光标速度平滑
        const n = Math.min(16, Math.max(2, Math.ceil(Math.hypot(mx, my) / gap)));
        if (mx || my) for (let m = 1; m <= n; m++) stamp(S, px + mx * m / n, py + my * m / n, vx * FI_PUSH, vy * FI_PUSH, col);   // 光标不动时不盖章
        px = cx; py = cy;
      }
    });
    const hx = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), b0 = hx(FI_BG0), b1 = hx(FI_BG1);
    const gr = new Float32Array(CW * CH), bg = new Float32Array(CW * 3), L = new Float32Array(1024);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {   // 颗粒：扭曲过的细噪声（每像素 0.6 个噪声格），亮度 1 + (n − 0.5) × 0.75
      const X = 0.6 * x, Y = 0.6 * y, wx = fbm(X + 1.7, Y + 9.2) - 0.5, wy = fbm(X + 8.3, Y + 2.8) - 0.5;
      gr[y * CW + x] = 1 + (fbm(X + 1.5 * wx, Y + 1.5 * wy) - 0.5) * FI_GRAIN;
    }
    for (let x = 0; x < CW; x++) for (let c = 0; c < 3; c++) bg[3 * x + c] = mix(b0[c], b1[c], (x / (CW - 1)) ** 1.5);   // 底色：左深右微蓝
    for (let i = 0; i < 1024; i++) { const v = i / 1023; L[i] = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; }   // 线性光 → sRGB
    FI = { frames, gr, bg, L, D: new Float32Array(3 * W * H), up: new Float32Array(3 * CW * CH), px: pixels(true) };
  }
  CELLS[35] = (k, w, h, u) => {
    if (!FI) FI_init();
    const { D, up, gr, bg, L } = FI, out = FI.px.buf, s = inOut3(seg(u, CYC - FI_XF, CYC));
    D.fill(0);
    dyeAt(FI.frames, (u + FI_XF) * FI_FPS, D, 1 - s);                 // frames[k] 对应时间 −0.6 + k/30 秒
    if (s > 0) dyeAt(FI.frames, (u - CYC + FI_XF) * FI_FPS, D, s);    // 最后 0.6 秒渐变到上一圈同一时刻
    upGrid(D, FI_W, FI_H, 3, up);
    const S = v => L[Math.min(1023, Math.max(0, v * 1023) | 0)];
    for (let p = 0; p < CW * CH; p++) {
      const g = gr[p], x = 3 * (p % CW), r = up[3 * p], gg = up[3 * p + 1], b = up[3 * p + 2];
      const a = Math.min(1, Math.max(r, gg, b) * FI_ALPHA), q = 1 - a;   // 墨迹不透明度 = 最亮通道 × 1.35
      out[3 * p] = S(r * g) * a + bg[x] * q; out[3 * p + 1] = S(gg * g) * a + bg[x + 1] * q; out[3 * p + 2] = S(b * g) * a + bg[x + 2] * q;
    }
    FI.px.show(k);
  };

  // @element 37
  // 37 霓虹流体：黑底上一股股高饱和的彩色墨流互相冲撞、卷成涡旋，亮处泛出辉光，并有光束从画面中心向外散开。
  // 不跟光标：每 0.8 秒在确定的位置朝确定的方向喷一次彩色墨团，持续 4 步；位置、方向、色相由喷射序号的哈希决定，一个周期 8 次，下一圈重复。
  // 流体用公共代码里的 fluidBake（按 Pavel Dobryakov 的 WebGL Fluid Simulation 改写，MIT），在 108×42 网格上按 1/30 秒步长预烘焙，
  // 预热一圈、最后 0.6 秒渐变到上一圈同一时刻。绘制时在网格上做三步后期：按墨迹亮度梯度打光（立体感）→ 亮部两遍盒式模糊成辉光 →
  // 每格朝画面中心取 16 个辉光样本做径向模糊得到光束；最后按 1 − e^(−1.7x) 压到 0..1。
  const NF_W = 108, NF_H = 42, NF_FPS = 30, NF_XF = 0.6;
  const NF_CURL = 30, NF_PDECAY = 0.8, NF_ITER = 20, NF_VDIS = 0.2, NF_DDIS = 1;
  const NF_EVERY = 24, NF_JET = 4, NF_SHOTS = 8;        // 每 24 步（0.8 秒）喷一次，每次持续 4 步，一个周期 8 次
  const NF_R = 2.2, NF_SPEED = 120, NF_DYE = 0.2;      // 墨团半径（格）、喷射速度（格/秒）、每步墨量
  const NF_THR = 0.45, NF_BLOOM = 0.9, NF_RAYS = 0.5, NF_EXPO = 1.7;
  const NF_hue = h => [0, 4, 2].map(o => clamp(Math.abs(((h * 6 + o) % 6) - 3) - 1));   // 色相 0..1 → 满饱和 RGB
  function NF_box(a, b, r) {           // 3 通道盒式模糊（先横后竖，结果写回 a，b 为临时数组）
    const W = NF_W, H = NF_H, k = 1 / (2 * r + 1);
    for (let j = 0; j < H; j++) for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += a[3 * (j * W + clamp(i, 0, W - 1)) + c];
      for (let i = 0; i < W; i++) {
        b[3 * (j * W + i) + c] = s * k;
        s += a[3 * (j * W + Math.min(W - 1, i + r + 1)) + c] - a[3 * (j * W + Math.max(0, i - r)) + c];
      }
    }
    for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let j = -r; j <= r; j++) s += b[3 * (clamp(j, 0, H - 1) * W + i) + c];
      for (let j = 0; j < H; j++) {
        a[3 * (j * W + i) + c] = s * k;
        s += b[3 * (Math.min(H - 1, j + r + 1) * W + i) + c] - b[3 * (Math.max(0, j - r) * W + i) + c];
      }
    }
  }
  let NF = null;
  function NF_init() {
    const frames = fluidBake({
      W: NF_W, H: NF_H, fps: NF_FPS, curl: NF_CURL, pdecay: NF_PDECAY, iter: NF_ITER, vdis: NF_VDIS, ddis: NF_DDIS,
      t0: -CYC, steps: Math.round(2 * CYC * NF_FPS), keep: Math.round((CYC - NF_XF) * NF_FPS),
      inject(t, S) {
        const g = Math.round(t * NF_FPS), m = ((g % NF_EVERY) + NF_EVERY) % NF_EVERY;
        if (m >= NF_JET) return;
        const n = ((Math.floor(g / NF_EVERY) % NF_SHOTS) + NF_SHOTS) % NF_SHOTS;   // 本周期第几次喷射
        const x = NF_W * (0.15 + 0.7 * hash(n * 7 + 1)), y = NF_H * (0.2 + 0.6 * hash(n * 7 + 2)), ang = TAU * hash(n * 7 + 3);
        const c = NF_hue(hash(n * 7 + 4)), vx = Math.cos(ang) * NF_SPEED, vy = Math.sin(ang) * NF_SPEED;
        gaussAt(NF_W, NF_H, x, y, NF_R, (o, w) => {   // 速度按权重拉向喷射速度，墨按权重累加
          S.U[o] += (vx - S.U[o]) * w; S.V[o] += (vy - S.V[o]) * w;
          S.R[o] += c[0] * NF_DYE * w; S.G[o] += c[1] * NF_DYE * w; S.B[o] += c[2] * NF_DYE * w;
        });
      }
    });
    const N = NF_W * NF_H, F = n => new Float32Array(n);
    NF = { frames, D: F(3 * N), L: F(N), O: F(3 * N), Bl: F(3 * N), tmp: F(3 * N), up: F(3 * CW * CH), dit: grainTab(7.7), px: pixels() };
  }
  CELLS[36] = (k, w, h, u) => {
    if (!NF) NF_init();
    const { D, L, O, Bl, tmp, up, dit } = NF, W = NF_W, H = NF_H, N = W * H, out = NF.px.buf;
    const s = inOut3(seg(u, CYC - NF_XF, CYC));
    D.fill(0);
    dyeAt(NF.frames, (u + NF_XF) * NF_FPS, D, 1 - s);
    if (s > 0) dyeAt(NF.frames, (u - CYC + NF_XF) * NF_FPS, D, s);
    for (let q = 0; q < N; q++) L[q] = Math.max(D[3 * q], D[3 * q + 1], D[3 * q + 2]);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i;
      // 1 打光：把亮度梯度当作坡度，越陡越暗，朝左上的坡面略亮
      const dx = L[i < W - 1 ? q + 1 : q] - L[i > 0 ? q - 1 : q], dy = L[j < H - 1 ? q + W : q] - L[j > 0 ? q - W : q];
      const nz = 1 / Math.sqrt(1 + (dx * dx + dy * dy) / 0.02), sh = clamp(0.72 + 0.28 * nz - 0.6 * (0.6 * dx + 0.8 * dy) * nz, 0.6, 1.15);
      // 2 亮部：超过阈值的部分按比例保留
      const m = L[q], b = m > NF_THR ? (m - NF_THR) / m : 0;
      for (let c = 0; c < 3; c++) { O[3 * q + c] = D[3 * q + c] * sh; Bl[3 * q + c] = D[3 * q + c] * b; }
    }
    NF_box(Bl, tmp, 3); NF_box(Bl, tmp, 3);               // 两遍盒式模糊 ≈ 高斯
    // 3 光束：朝画面中心走 0.6 倍距离取 16 个辉光样本，权重每步 × 0.9
    const cx = W / 2, cy = H / 2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let r = 0, g = 0, b = 0, wt = 1, tot = 0;
      for (let n = 0; n < 16; n++) {
        const f = 0.6 * n / 16, p = 3 * (Math.round(mix(j, cy, f)) * W + Math.round(mix(i, cx, f)));
        r += Bl[p] * wt; g += Bl[p + 1] * wt; b += Bl[p + 2] * wt; tot += wt; wt *= 0.9;
      }
      const q = 3 * (j * W + i);
      O[q] = 1 - Math.exp(-NF_EXPO * (O[q] + NF_BLOOM * Bl[q] + NF_RAYS * r / tot));
      O[q + 1] = 1 - Math.exp(-NF_EXPO * (O[q + 1] + NF_BLOOM * Bl[q + 1] + NF_RAYS * g / tot));
      O[q + 2] = 1 - Math.exp(-NF_EXPO * (O[q + 2] + NF_BLOOM * Bl[q + 2] + NF_RAYS * b / tot));
    }
    upGrid(O, W, H, 3, up);
    for (let p = 0; p < CW * CH; p++) {                    // 加一点固定噪点防色带
      const e = 0.004 * (dit[p] - 0.5);
      out[3 * p] = up[3 * p] + e; out[3 * p + 1] = up[3 * p + 1] + e; out[3 * p + 2] = up[3 * p + 2] + e;
    }
    NF.px.show(k);
  };

  // @element 38
  // 38 颗粒渐变：几条色带被缓慢流动的噪声扭曲，整面带磨砂相纸一样的颗粒，色带交界处的颗粒让两种颜色互相渗点。没有模拟，画面直接由 u 算出。
  // 色带坐标 = 沿斜向的位置 + 两层扭曲噪声；第一层噪声的取样中心沿半径 0.9 的圆每周期转一圈，第二层沿半径 0.6 的圆反向转两圈并被第一层再扭一次，
  // 所以画面一直在流、周期结束回到原样。扭曲在 135×52 的粗网格上算再放大；颗粒按像素：色带坐标加 ±0.05 的固定噪点后查 OKLab 色表，再乘 ±9% 的亮度噪点。
  const GG_W = 135, GG_H = 52;
  const GG_PAL = ['#0D0A1C', '#2B1660', '#6A2AA8', '#D2508F', '#FF9A6B', '#FFE2B0'];
  const GG_MIX = 0.1, GG_GRAIN = 0.18;                  // 色带坐标噪点幅度、亮度噪点幅度（峰峰值）
  let GG = null;
  CELLS[37] = (k, w, h, u) => {
    if (!GG) GG = { ramp: labRamp(GG_PAL), n1: grainTab(17.3), n2: grainTab(91.7), g: new Float32Array(GG_W * GG_H), up: new Float32Array(CW * CH), px: pixels() };
    const { ramp, n1, n2, g, up } = GG, out = GG.px.buf, a = TAU * u / CYC;
    const ax = 0.9 * Math.cos(a), ay = 0.9 * Math.sin(a), bx = 0.6 * Math.cos(1 - 2 * a), by = 0.6 * Math.sin(1 - 2 * a);
    for (let j = 0; j < GG_H; j++) for (let i = 0; i < GG_W; i++) {
      const x = i / (GG_H - 1), y = j / (GG_H - 1);       // 以画面高度为 1
      const w1 = fbm(1.2 * x + ax + 3.1, 1.2 * y + ay + 7.7), w2 = fbm(2.3 * x + bx + 2 * w1, 2.3 * y + by + 2 * w1);
      g[j * GG_W + i] = 0.5 + 0.26 * (x - 1.3) - 0.3 * (y - 0.5) + 0.9 * (w2 - 0.5) + 0.5 * (w1 - 0.5);
    }
    upGrid(g, GG_W, GG_H, 1, up);
    for (let p = 0; p < CW * CH; p++) {
      const t = clamp(up[p] + GG_MIX * (n1[p] - 0.5)), q = 3 * Math.round(t * 255), b = 1 + GG_GRAIN * (n2[p] - 0.5);
      out[3 * p] = ramp[q] * b; out[3 * p + 1] = ramp[q + 1] * b; out[3 * p + 2] = ramp[q + 2] * b;
    }
    GG.px.show(k);
  };

  // @element 39
  // 39 烟雾光环：画面中间一圈发光的烟雾环，环的边缘被分层噪声吹散成一缕缕烟，烟一直向外飘，环随周期轻轻呼吸（半径 ±4%）。
  // 噪声按极坐标取样，角度方向一圈 7 个噪声格且首尾相接；向外飘用两层错开半个周期的噪声交替淡入淡出：每层每周期向外平移 1.4 格后跳回，
  // 跳回那一刻它的权重正好为 0，所以循环无缝。噪声把半径缩放 0.7–1.5 倍，再按与环半径的距离取高斯得到亮度，环内另加一层柔光。
  // 亮度在 135×52 网格上算再放大，按像素乘 ±8% 的颗粒；颜色按亮度的 1.6 次方查 OKLab 色表，外圈深紫、环心暖黄。
  const SR_W = 135, SR_H = 52, SR_P = 7;
  const SR_R = 0.6, SR_T = 0.15, SR_FLOW = 1.4;          // 环半径、环厚（以半高为 1）、每周期向外飘的噪声格数
  const SR_PAL = ['#1A0F3D', '#5B21B6', '#C026D3', '#F472B6', '#FDE68A'], SR_BG = '#07060C';
  let SR = null;
  CELLS[38] = (k, w, h, u) => {
    if (!SR) SR = { ramp: labRamp(SR_PAL), bg: hexLin(SR_BG), n1: grainTab(43.1), g: new Float32Array(SR_W * SR_H), up: new Float32Array(CW * CH), px: pixels() };
    const { ramp, bg, n1, g, up } = SR, out = SR.px.buf;
    const f = u / CYC, fa = f - Math.floor(f), fb = f + 0.5 - Math.floor(f + 0.5), wa = 1 - Math.abs(2 * fa - 1);
    const R = SR_R * (1 + 0.04 * Math.sin(TAU * f)), cx = SR_W / 2, cy = SR_H / 2;
    for (let j = 0; j < SR_H; j++) for (let i = 0; i < SR_W; i++) {
      const dx = (i + 0.5 - cx) / cy, dy = (j + 0.5 - cy) / cy, r = Math.hypot(dx, dy), th = (Math.atan2(dy, dx) / TAU + 0.5) * SR_P;
      const n = wa * fbm(th, 2.2 * r - fa * SR_FLOW, SR_P) + (1 - wa) * fbm(th + 2.5, 2.2 * r - fb * SR_FLOW + 5.3, SR_P);
      const d = r * (0.7 + 0.8 * n);
      g[j * SR_W + i] = Math.exp(-(((d - R) / SR_T) ** 2)) + 0.2 * Math.exp(-2 * (d / R) ** 2);
    }
    upGrid(g, SR_W, SR_H, 1, up);
    for (let p = 0; p < CW * CH; p++) {
      const t = clamp(up[p] * (1 + 0.16 * (n1[p] - 0.5))), q = 3 * Math.round(t ** 1.6 * 255);
      out[3 * p] = ramp[q] * t + bg[0] * (1 - t); out[3 * p + 1] = ramp[q + 1] * t + bg[1] * (1 - t); out[3 * p + 2] = ramp[q + 2] * t + bg[2] * (1 - t);
    }
    SR.px.show(k);
  };

  // @element 40
  // 40 液态铬涟漪：整面像流动的液态金属，表面反射出明暗交错的铬色条纹；模拟光标划过的地方拖出尾波，两次点按各激起一圈涟漪，把条纹扭弯。
  // 表面高度 = 缓慢起伏的底面（两个互相扭曲的正弦，相位按周期的整数倍转）+ 涟漪。涟漪在 135×52 网格上解二维波动方程：每步 1/60 秒，
  // 波速系数 0.25、阻尼 0.975，光标每步在所在处按移动速度往下压一个高斯坑，1.2 秒和 4.0 秒各点按一次；从 −6.4 秒预热，
  // 存 −0.6 秒起的帧，最后 0.6 秒渐变到上一圈同一时刻。着色：高度梯度 × 22 得到法线，取反射方向去查一张铬色环境色带（暗亮硬过渡），再加一点高光。
  const LC_W = 135, LC_H = 52, LC_FPS = 30, LC_SUB = 2, LC_XF = 0.6;
  const LC_C = 0.25, LC_DAMP = 0.975, LC_R = 3, LC_PUSH = 0.003, LC_TAP = 0.25, LC_SLOPE = 22;
  const LC_TAPS = [[1.2, 0.3, 0.35], [4.0, 0.72, 0.62]];    // 点按：时刻（秒）、位置（相对网格）
  const LC_ENV = [[0, '#06080C'], [0.3, '#1D2330'], [0.44, '#9AA5B8'], [0.5, '#F5F8FC'], [0.55, '#272D39'], [0.72, '#5E687A'], [0.86, '#DCE3EE'], [1, '#FFFFFF']];
  const LC_cur = t => { const a = TAU * t / CYC; return [LC_W * (0.5 + 0.36 * Math.sin(a + 0.4)), LC_H * (0.5 + 0.3 * Math.sin(2 * a))]; };
  let LC = null;
  function LC_init() {
    const W = LC_W, H = LC_H, N = W * H, dt = 1 / (LC_FPS * LC_SUB), per = Math.round(CYC / dt);
    let A = new Float32Array(N), B = new Float32Array(N), C = new Float32Array(N);   // 上一步、这一步、下一步的高度
    const frames = [], steps = 2 * per, keep = Math.round((CYC - LC_XF) * LC_FPS), taps = LC_TAPS.map(([t, x, y]) => [Math.round(t / dt), x * W, y * H]);
    let [px, py] = LC_cur(-CYC);
    for (let s = 1; s <= steps; s++) {
      const t = -CYC + s * dt, [cx, cy] = LC_cur(t), sp = Math.hypot(cx - px, cy - py) / dt, m = s % per;
      gaussAt(W, H, cx, cy, LC_R, (o, g) => { B[o] -= LC_PUSH * g * sp / 30; });
      for (const [ts, x, y] of taps) if (m === ts) gaussAt(W, H, x, y, 3, (o, g) => { B[o] -= LC_TAP * g; });
      px = cx; py = cy;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, l = i > 0 ? q - 1 : q, r = i < W - 1 ? q + 1 : q, tp = j > 0 ? q - W : q, bt = j < H - 1 ? q + W : q;
        C[q] = (2 * B[q] - A[q] + LC_C * (B[l] + B[r] + B[tp] + B[bt] - 4 * B[q])) * LC_DAMP;
      }
      [A, B, C] = [B, C, A];
      if (s % LC_SUB === 0 && s / LC_SUB >= keep) frames.push(Int16Array.from(B, v => clamp(Math.round(v * 2000), -32767, 32767)));
    }
    const env = new Float32Array(768), st = LC_ENV.map(([p, c]) => [p, toLab(hexLin(c))]);
    for (let q = 0; q < 256; q++) {
      const t = q / 255; let i = 0;
      while (i < st.length - 2 && t > st[i + 1][0]) i++;
      const e = clamp((t - st[i][0]) / (st[i + 1][0] - st[i][0]));
      env.set(fromLab([0, 1, 2].map(c => mix(st[i][1][c], st[i + 1][1][c], e))), 3 * q);
    }
    LC = { frames, env, hg: new Float32Array(N), gr: new Float32Array(2 * N), up: new Float32Array(2 * CW * CH), px: pixels() };
  }
  CELLS[39] = (k, w, h, u) => {
    if (!LC) LC_init();
    const { frames, env, hg, gr, up } = LC, W = LC_W, H = LC_H, out = LC.px.buf, a = TAU * u / CYC, s = inOut3(seg(u, CYC - LC_XF, CYC));
    const rip = (f, wgt) => {           // 第 f 帧涟漪（相邻两帧插值）× wgt 累加进高度
      f = clamp(f, 0, frames.length - 1.0001);
      const i0 = Math.floor(f), e = f - i0, F0 = frames[i0], F1 = frames[i0 + 1];
      for (let q = 0; q < W * H; q++) hg[q] += wgt * mix(F0[q], F1[q], e) / 2000;
    };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i / (H - 1), y = j / (H - 1);
      hg[j * W + i] = 0.55 * Math.sin(2.1 * x + 1.3 * Math.sin(1.7 * y + a) + a) + 0.45 * Math.sin(1.6 * y - 1.1 * x + 1.6 * Math.sin(1.2 * x - 2 * a));
    }
    rip((u + LC_XF) * LC_FPS, 1 - s);
    if (s > 0) rip((u - CYC + LC_XF) * LC_FPS, s);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i;
      gr[2 * q] = 0.5 * (hg[i < W - 1 ? q + 1 : q] - hg[i > 0 ? q - 1 : q]);
      gr[2 * q + 1] = 0.5 * (hg[j < H - 1 ? q + W : q] - hg[j > 0 ? q - W : q]);
    }
    upGrid(gr, W, H, 2, up);
    for (let y = 0, p = 0; y < CH; y++) for (let x = 0; x < CW; x++, p++) {
      const nx = -LC_SLOPE * up[2 * p], ny = -LC_SLOPE * up[2 * p + 1], il = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      // 视线垂直屏幕时反射方向 = (2·nz·nx, 2·nz·ny, …)；竖直分量为主、水平分量为辅去查环境色带，并随画面高度略微下移
      const e = clamp(0.5 + 0.42 * 2 * il * ny * il + 0.18 * 2 * il * nx * il + 0.25 * (y / CH - 0.5)), q = 3 * Math.round(e * 255);
      const hl = Math.max(0, -0.21 * nx * il - 0.27 * ny * il + 0.94 * il) ** 60 * 0.7;   // 左上光源的半程向量高光
      out[3 * p] = env[q] + hl; out[3 * p + 1] = env[q + 1] + hl; out[3 * p + 2] = env[q + 2] + hl;
    }
    LC.px.show(k);
  };

  // @element 41
  // 41 丝绸褶皱：一块暗金色的绸缎铺满画面，褶皱像被风吹着一样缓慢起伏，褶皱脊上滑过柔亮的光泽，整面带细颗粒。
  // 褶皱高度是两组被低频正弦扭曲的斜向波叠加（所有相位按周期的整数倍转动，所以首尾相接），在 270×104 网格（每格约 2 px）上算；
  // 由高度差得法线（坡度 × 0.22），漫反射 + 左上光源的半程向量高光（指数 28）给出绸缎光泽，凹处按高度再压暗最多 40%，
  // 颜色在暗底、绸缎本色之间按光照插值再加高光色，放大后按像素乘 ±7% 的亮度颗粒。
  const SK_W = 270, SK_H = 104, SK_TILT = 0.22, SK_SHINE = 28;
  const SK_DARK = '#0D0906', SK_BODY = '#7C5631', SK_SHEEN = '#FFE5BD';
  const SK_h = (x, y, a) => {
    const q = x + 0.2 * Math.sin(2.1 * y + 0.5 * x + a);
    return 0.62 * Math.sin(6 * (0.82 * q + 0.57 * y) + a + 1.5 * Math.sin(3 * q - 1.7 * y - a)) + 0.38 * Math.sin(3.2 * (0.5 * q - 0.87 * y) + 2 * a + 0.9 * Math.sin(2.4 * y + a));
  };
  let SK = null;
  CELLS[40] = (k, w, h, u) => {
    if (!SK) SK = { hg: new Float32Array(SK_W * SK_H), col: new Float32Array(3 * SK_W * SK_H), up: new Float32Array(3 * CW * CH), n1: grainTab(29.9), c0: hexLin(SK_DARK), c1: hexLin(SK_BODY), c2: hexLin(SK_SHEEN), px: pixels() };
    const { hg, col, up, n1, c0, c1, c2 } = SK, W = SK_W, H = SK_H, out = SK.px.buf, a = TAU * u / CYC, dx = 1 / (H - 1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) hg[j * W + i] = SK_h(i * dx, j * dx, a);
    const L = [-0.45, -0.55, 0.7], ll = Math.hypot(...L), Ld = L.map(v => v / ll), hh = Math.hypot(Ld[0], Ld[1], Ld[2] + 1), Hd = [Ld[0] / hh, Ld[1] / hh, (Ld[2] + 1) / hh];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, hv = hg[q];
      const gx = (hg[i < W - 1 ? q + 1 : q] - hg[i > 0 ? q - 1 : q]) / (2 * dx), gy = (hg[j < H - 1 ? q + W : q] - hg[j > 0 ? q - W : q]) / (2 * dx);
      const nx = -SK_TILT * gx, ny = -SK_TILT * gy, il = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const df = Math.max(0, (nx * Ld[0] + ny * Ld[1] + Ld[2]) * il), sp = Math.max(0, (nx * Hd[0] + ny * Hd[1] + Hd[2]) * il) ** SK_SHINE;
      const lit = df ** 1.3 * (0.8 + 0.2 * hv);
      for (let c = 0; c < 3; c++) col[3 * q + c] = mix(c0[c], c1[c], lit) + c2[c] * sp * 0.55;
    }
    upGrid(col, W, H, 3, up);
    for (let p = 0; p < CW * CH; p++) {
      const b = 1 + 0.14 * (n1[p] - 0.5);
      out[3 * p] = up[3 * p] * b; out[3 * p + 1] = up[3 * p + 1] * b; out[3 * p + 2] = up[3 * p + 2] * b;
    }
    SK.px.show(k);
  };

  // @shared
  // 逐像素背景（36–41）共用：颜色换算、值噪声、离屏像素缓冲、网格放大，以及 36、37 的流体求解器。
  // 都写成函数声明（会提升），元素块顶层可以直接调用；带缓存的表在第一次绘制时才建。
  // 颜色：#RRGGBB → 线性光 RGB；线性光 ↔ OKLab（Björn Ottosson 的公式）
  function hexLin(s) {
    return [1, 3, 5].map(i => { const c = parseInt(s.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  }
  function toLab([r, g, b]) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function fromLab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => Math.max(0, v));
  }
  // 色表：一串颜色在 OKLab 里等距插值成 n 级（循环色表把首色再写一遍在末尾），每级 3 个线性光值
  function labRamp(cols, n = 256) {
    const L = cols.map(c => toLab(hexLin(c))), out = new Float32Array(3 * n);
    for (let q = 0; q < n; q++) {
      const x = q / (n - 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), t = x - i;
      out.set(fromLab([0, 1, 2].map(m => mix(L[i][m], L[i + 1][m], t))), 3 * q);
    }
    return out;
  }
  // 值噪声 0..1；px > 0 时 x 方向每 px 格重复一次（绕圆周取样时首尾相接）。fbm 叠 3 层
  // 格点值 = hash(i·57.31 + j·113.7)；−64..63 范围内的格点在 NZ_T 里预先算好（结果与现算相同），超出范围再现算
  function vnoise(x, y, px = 0) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const i0 = px ? ((i % px) + px) % px : i, i1 = px ? (i0 + 1) % px : i + 1;
    let a, b, c, d;
    if (i0 >= -64 && i0 < 64 && i1 >= -64 && i1 < 64 && j >= -64 && j < 63) {
      const r0 = (j + 64) * 128 + 64, r1 = r0 + 128;
      a = NZ_T[r0 + i0]; b = NZ_T[r0 + i1]; c = NZ_T[r1 + i0]; d = NZ_T[r1 + i1];
    } else {
      a = hash(i0 * 57.31 + j * 113.7); b = hash(i1 * 57.31 + j * 113.7); c = hash(i0 * 57.31 + (j + 1) * 113.7); d = hash(i1 * 57.31 + (j + 1) * 113.7);
    }
    return mix(mix(a, b, sx), mix(c, d, sx), sy);
  }
  const NZ_T = Float64Array.from({ length: 128 * 128 }, (_, q) => hash(((q & 127) - 64) * 57.31 + ((q >> 7) - 64) * 113.7));
  function fbm(x, y, px = 0) {
    const m1 = px ? 2 : 2.03, m2 = px ? 4 : 4.01;
    return 0.5 * vnoise(x, y, px) + 0.3 * vnoise(m1 * x + 11.1, m1 * y + 3.7, px * 2) + 0.2 * vnoise(m2 * x - 7.3, m2 * y + 9.2, px * 4);
  }
  // 每像素固定噪点表（0..1），seed 不同则互不相关
  function grainTab(seed) { return Float32Array.from({ length: CW * CH }, (_, p) => hash(p + seed)); }
  // 离屏像素画布：往 buf（CW×CH×3）里写 0..1 的颜色，show(k) 画到 k 上；默认 buf 是线性光、显示前转 sRGB，srgb = true 时原样显示
  let LIN8 = null, RAW8 = null;
  function pixels(srgb = false) {
    if (!LIN8) {
      LIN8 = new Uint8Array(1024); RAW8 = new Uint8Array(1024);
      for (let i = 0; i < 1024; i++) { const v = i / 1023; LIN8[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); RAW8[i] = Math.round(255 * v); }
    }
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const x = c.getContext('2d'), img = x.createImageData(CW, CH), buf = new Float32Array(CW * CH * 3), L = srgb ? RAW8 : LIN8;
    const d = img.data;
    for (let p = 3; p < d.length; p += 4) d[p] = 255;
    const ix = v => (v = v * 1023, v > 1023 ? 1023 : v > 0 ? v | 0 : 0);
    return { buf, show(k) {
      for (let p = 0, q = 0; p < d.length; p += 4, q += 3) {
        d[p] = L[ix(buf[q])]; d[p + 1] = L[ix(buf[q + 1])]; d[p + 2] = L[ix(buf[q + 2])];
      }
      x.putImageData(img, 0, 0); k.drawImage(c, 0, 0);
    } };
  }
  // 把 W×H 网格上每格 C 个数的场双线性放大到 CW×CH（格心对齐），写入 out
  // 每种网格尺寸的取样下标与权重只算一次（UP_T 缓存）
  const UP_T = {};
  function upGrid(src, W, H, C, out) {
    const key = W + 'x' + H;
    if (!UP_T[key]) {
      const kx = W / CW, ky = H / CH, I = new Int32Array(CW), FX = new Float64Array(CW), J = new Int32Array(CH), FY = new Float64Array(CH);
      for (let x = 0; x < CW; x++) { const gx = clamp((x + 0.5) * kx - 0.5, 0, W - 1.001); I[x] = gx | 0; FX[x] = gx - I[x]; }
      for (let y = 0; y < CH; y++) { const gy = clamp((y + 0.5) * ky - 0.5, 0, H - 1.001); J[y] = gy | 0; FY[y] = gy - J[y]; }
      UP_T[key] = { I, FX, J, FY };
    }
    const { I, FX, J, FY } = UP_T[key];
    for (let y = 0, p = 0; y < CH; y++) {
      const row = J[y] * W, fy = FY[y];
      for (let x = 0; x < CW; x++, p += C) {
        const fx = FX[x], o = C * (row + I[x]), o2 = o + C * W;
        for (let c = 0; c < C; c++) {
          const a = src[o + c], b = src[o2 + c], t = a + (src[o + C + c] - a) * fx;
          out[p + c] = t + (b + (src[o2 + C + c] - b) * fx - t) * fy;
        }
      }
    }
  }
  // 高斯印章：以 (x, y) 为中心、半径 r 格，对 3r 以内每格回调 fn(下标, g)，g = exp(−d² / 2r²)
  function gaussAt(W, H, x, y, r, fn) {
    const rr = Math.ceil(3 * r);
    for (let j = Math.max(0, Math.floor(y - rr)); j <= Math.min(H - 1, Math.ceil(y + rr)); j++)
      for (let i = Math.max(0, Math.floor(x - rr)); i <= Math.min(W - 1, Math.ceil(x + rr)); i++)
        fn(j * W + i, Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (2 * r * r)));
  }
  // 流体求解器（36、37 共用）：步骤按 Pavel Dobryakov 的 WebGL Fluid Simulation（MIT）改写，四周是墙。
  // 每步 1/fps 秒：注入（回调 inject）→ 涡量 → 涡量约束 → 散度 → 压力衰减 → Jacobi 迭代 → 减压力梯度 → 半拉格朗日平流并衰减。
  // o = { W, H, fps, curl, pdecay, iter, vdis, ddis, t0, steps, keep, inject(t, S) }，S = { U, V, R, G, B } 是当前各场。
  // 从 t0 起走 steps 步，第 keep 步起每步存一帧染料：0..2 按平方根压成 1 字节，用 dyeAt 读回。
  function fluidBake(o) {
    const { W, H } = o, N = W * H, dt = 1 / o.fps, F = () => new Float32Array(N);
    let U = F(), V = F(), U2 = F(), V2 = F(), P = F(), P2 = F(), R = F(), G = F(), B = F(), R2 = F(), G2 = F(), B2 = F();
    const C = F(), DV = F(), S = {}, frames = [];
    const samp = (f, x, y) => {
      x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(H - 1.001, Math.max(0, y));
      const i = x | 0, j = y | 0, fx = x - i, fy = y - j, q = j * W + i;
      return (f[q] * (1 - fx) + f[q + 1] * fx) * (1 - fy) + (f[q + W] * (1 - fx) + f[q + W + 1] * fx) * fy;
    };
    const kv = 1 / (1 + o.vdis * dt), kd = 1 / (1 + o.ddis * dt);
    for (let s = 1; s <= o.steps; s++) {
      // 1 注入
      Object.assign(S, { U, V, R, G, B }); o.inject(o.t0 + s * dt, S);
      // 2 涡量 curl = ∂v/∂x − ∂u/∂y
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, l = i > 0 ? q - 1 : q, r = i < W - 1 ? q + 1 : q, tp = j > 0 ? q - W : q, bt = j < H - 1 ? q + W : q;
        C[q] = 0.5 * ((V[r] - V[l]) - (U[bt] - U[tp]));
      }
      // 3 涡量约束：沿 |curl| 梯度把小涡旋推回去，让卷曲不被数值耗散抹平
      for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, nx = 0.5 * (Math.abs(C[q + 1]) - Math.abs(C[q - 1])), ny = 0.5 * (Math.abs(C[q + W]) - Math.abs(C[q - W]));
        const len = Math.hypot(nx, ny) + 1e-4, w = o.curl * C[q];
        U[q] += (ny / len) * w * dt; V[q] += (-nx / len) * w * dt;
      }
      // 4 散度（越界的邻格取反向速度）
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i;
        const uL = i > 0 ? U[q - 1] : -U[q], uR = i < W - 1 ? U[q + 1] : -U[q], vT = j > 0 ? V[q - W] : -V[q], vB = j < H - 1 ? V[q + W] : -V[q];
        DV[q] = 0.5 * (uR - uL + vB - vT);
      }
      // 5 压力：沿用上一帧 × pdecay，再做 iter 次 Jacobi 迭代
      for (let q = 0; q < N; q++) P[q] *= o.pdecay;
      for (let it = 0; it < o.iter; it++) {
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
          const q = j * W + i;
          const pL = i > 0 ? P[q - 1] : P[q], pR = i < W - 1 ? P[q + 1] : P[q], pT = j > 0 ? P[q - W] : P[q], pB = j < H - 1 ? P[q + W] : P[q];
          P2[q] = (pL + pR + pT + pB - DV[q]) * 0.25;
        }
        [P, P2] = [P2, P];
      }
      // 6 减压力梯度，速度场变成无散度
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i;
        const pL = i > 0 ? P[q - 1] : P[q], pR = i < W - 1 ? P[q + 1] : P[q], pT = j > 0 ? P[q - W] : P[q], pB = j < H - 1 ? P[q + W] : P[q];
        U[q] -= 0.5 * (pR - pL); V[q] -= 0.5 * (pB - pT);
      }
      // 7 平流：沿速度倒推一步取值，再除以 (1 + 衰减·dt)
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, x = i - dt * U[q], y = j - dt * V[q];
        U2[q] = samp(U, x, y) * kv; V2[q] = samp(V, x, y) * kv;
      }
      [U, U2] = [U2, U]; [V, V2] = [V2, V];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, x = i - dt * U[q], y = j - dt * V[q];
        R2[q] = samp(R, x, y) * kd; G2[q] = samp(G, x, y) * kd; B2[q] = samp(B, x, y) * kd;
      }
      [R, R2] = [R2, R]; [G, G2] = [G2, G]; [B, B2] = [B2, B];
      if (s >= o.keep) {
        const f = new Uint8Array(3 * N), e = v => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, v) / 2)));
        for (let q = 0; q < N; q++) { f[3 * q] = e(R[q]); f[3 * q + 1] = e(G[q]); f[3 * q + 2] = e(B[q]); }
        frames.push(f);
      }
    }
    return frames;
  }
  // 读帧表：第 f 帧（可带小数，相邻两帧线性插值）的染料乘 wgt 累加进 out
  const DYE = Float32Array.from({ length: 256 }, (_, q) => 2 * (q / 255) ** 2);
  function dyeAt(frames, f, out, wgt) {
    f = clamp(f, 0, frames.length - 1.0001);
    const a = Math.floor(f), A = frames[a], Bf = frames[Math.min(frames.length - 1, a + 1)], e = f - a;
    for (let i = 0; i < out.length; i++) out[i] += wgt * mix(DYE[A[i]], DYE[Bf[i]], e);
  }

  // @shared
  // 旋升粒子圣诞树、许愿光尾圣诞树（42、43）共用：夜空、锥面粒子表、绕竖轴旋转投影、发光点精灵、装饰球、五角星、雪。
  // 效果思路参考 Merry-Chrismas-trees（Luna1188）的在线演示；原仓库没有许可证，这里只按画面独立实现，未使用其代码与音频。
  // 原作整棵树是粉色的，这里改成圣诞树该有的颜色：绿色树身、金色灯串、红金蓝三色装饰球、金色星星。
  // 粒子表按 3 份旋转对称生成（每份相差 120°），所以每个周期转 1/3 圈就能无缝循环。
  const XMAS_TURN = TAU / 3;
  // 各种光点 / 装饰球的颜色（RGB）
  const XMAS_COL = {
    green: [60, 190, 100], pine: [25, 135, 70], mint: [140, 225, 140],
    gold: [255, 196, 80], red: [230, 55, 55], blue: [80, 140, 255],
    // 以下 7 种是 45 炸散星云圣诞树 的配色，取自 christmas-tree-3d 的 classic 主题粒子色板
    emerald: [15, 138, 75], leaf: [22, 163, 74], aqua: [52, 211, 153], deep: [6, 95, 70],
    lemon: [254, 240, 138], white: [255, 255, 255], coral: [248, 113, 113]
  };
  const XMAS_GREENS = ['green', 'pine', 'mint'];
  const XMAS_BALLS = ['red', 'gold', 'blue', 'red', 'gold'];
  // 点表的每一项：[高度 0..1, 角度, 半径系数, 大小, 种类（0 树身 / 1 灯串 / 2 装饰球）, 颜色名]
  function xmasPoints() {
    if (xmasPoints.t) return xmasPoints.t;
    const base = [];
    // 树身：高度按锥面面积取样（越往下越多），半径贴近锥面；三种绿色按 45% / 40% / 15% 混用
    for (let i = 0; i < 130; i++) {
      const c = hash(i + 1200), col = XMAS_GREENS[c < 0.45 ? 0 : c < 0.85 ? 1 : 2];
      base.push([1 - Math.sqrt(hash(i * 3 + 1)), hash(i * 3 + 2) * XMAS_TURN, 0.7 + 0.3 * hash(i * 3 + 3), 0.6 + 0.6 * hash(i + 900), 0, col]);
    }
    // 金色灯串：每份从底到顶绕 1.6 圈，3 份合起来是 3 条交错的灯串
    for (let i = 0; i < 36; i++) { const h = i / 36; base.push([h, h * 1.6 * TAU, 1.04, 1.0, 1, 'gold']); }
    // 装饰球：高度分层错开（避免挤在一起），角度按黄金比例散开，挂在锥面外侧
    for (let i = 0; i < 14; i++) {
      base.push([0.1 + 0.74 * (i + hash(i + 1500)) / 14, ((i * 0.618) % 1) * XMAS_TURN, 1.02, 1, 2, XMAS_BALLS[i % XMAS_BALLS.length]]);
    }
    const t = [];
    base.forEach(p => { for (let s = 0; s < 3; s++) t.push([p[0], p[1] + s * XMAS_TURN, p[2], p[3], p[4], p[5]]); });
    return (xmasPoints.t = t);
  }
  // 发光点精灵：中心偏白、外圈是该颜色、边缘透明；每种颜色第一次用时建一次
  function xmasSprite(name) {
    const C = xmasSprite.c || (xmasSprite.c = {});
    if (C[name]) return C[name];
    const [r, g, b] = XMAS_COL[name], w = v => Math.round(mix(v, 255, 0.6));
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, `rgba(${w(r)},${w(g)},${w(b)},1)`); gr.addColorStop(0.22, `rgba(${r},${g},${b},0.85)`);
    gr.addColorStop(0.55, `rgba(${r},${g},${b},0.22)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    return (C[name] = c);
  }
  function xmasGlow(k, x, y, r, a, col = 'gold') {
    if (a <= 0 || r <= 0) return;
    k.globalAlpha = Math.min(1, a); k.drawImage(xmasSprite(col), x - r, y - r, 2 * r, 2 * r); k.globalAlpha = 1;
  }
  // 装饰球：半径 r，左上高光、右下暗边，外面一圈同色淡光；a 为不透明度（转到树后面时变淡）
  function xmasBall(k, x, y, r, a, col) {
    if (a <= 0 || r <= 0.2) return;
    const [R, G, B] = XMAS_COL[col], hi = v => Math.round(mix(v, 255, 0.6)), lo = v => Math.round(v * 0.45);
    k.save();
    k.globalCompositeOperation = 'lighter'; xmasGlow(k, x, y, r * 2.6, 0.3 * a, col);
    k.globalCompositeOperation = 'source-over'; k.globalAlpha = Math.min(1, a);
    const gr = k.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, `rgb(${hi(R)},${hi(G)},${hi(B)})`); gr.addColorStop(0.5, `rgb(${R},${G},${B})`); gr.addColorStop(1, `rgb(${lo(R)},${lo(G)},${lo(B)})`);
    k.fillStyle = gr; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
    k.fillStyle = 'rgba(255,255,255,0.85)'; k.beginPath(); k.arc(x - r * 0.35, y - r * 0.38, r * 0.22, 0, TAU); k.fill();
    k.restore();
  }
  // 深蓝夜空
  function xmasSky(k) {
    const g = k.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, '#050B18'); g.addColorStop(1, '#0E1A30');
    k.fillStyle = g; k.fillRect(0, 0, CW, CH);
  }
  // 树：底部中心 (cx, by)、高 H、底半径 R、转角 a；grow(h, j, 种类) 返回第 j 个点的出现进度（装饰球可以回弹超过 1）
  // 投影：X = r·R·cos(θ + a)，Z = r·R·sin(θ + a)；视线略向下，近处的点下移 0.18·Z；越近越大越亮
  function xmasTree(k, cx, by, H, R, a, grow, lit = 1) {
    const P = xmasPoints(), balls = [];
    k.save(); k.globalCompositeOperation = 'lighter';
    for (let j = 0; j < P.length; j++) {
      const p = P[j], g = grow(p[0], j, p[4]);
      if (g <= 0) continue;
      if (p[4] === 2) {
        // 装饰球不旋入，在原位弹出；先收集起来，树画完后按远近排序再画（远的先画，近的压在上面）
        const th = p[1] + a, rr = (1 - p[0]) * p[2], X = rr * R * Math.cos(th), Z = rr * R * Math.sin(th);
        balls.push([cx + X, by - p[0] * H + 0.18 * Z, Z, R > 0 ? 0.5 + 0.5 * Z / R : 1, g, p[5]]);
        continue;
      }
      // 未长成时从树底外圈旋进来：半径放大、角度多转 1.5 rad、高度从 0 升起
      const hh = p[0] * g, rr = (1 - p[0]) * mix(p[2] * 1.5 + 0.25, p[2], g), th = p[1] + a + (1 - g) * 1.5;
      const X = rr * R * Math.cos(th), Z = rr * R * Math.sin(th), d = R > 0 ? 0.5 + 0.5 * Z / R : 1;
      const x = cx + X, y = by - hh * H + 0.18 * Z, s = p[3] * (0.75 + 0.7 * d);
      xmasGlow(k, x, y, (p[4] ? 5 : 4.2) * s, g * lit * (0.3 + 0.7 * d), p[5]);
    }
    k.restore();
    balls.sort((A, B) => A[2] - B[2]);
    for (const [x, y, , d, g, col] of balls) xmasBall(k, x, y, 3.4 * (0.75 + 0.7 * d) * g, clamp(g) * lit * (0.35 + 0.65 * d), col);
  }
  // 五角星：外径 s，b 为亮度 0..1，金色带一圈光晕
  function xmasStar(k, x, y, s, b) {
    if (b <= 0 || s <= 0) return;
    k.save(); k.globalCompositeOperation = 'lighter';
    xmasGlow(k, x, y, s * 3.2, 0.9 * b, 'gold');
    k.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.42 : s, t = -Math.PI / 2 + i * Math.PI / 5;
      k.lineTo(x + r * Math.cos(t), y + r * Math.sin(t));
    }
    k.closePath(); k.fillStyle = `rgba(255,222,120,${b})`; k.fill();
    k.restore();
  }
  // 雪：每片每周期落 1 或 2 遍，左右各按整周期正弦飘，所以 u = 6.4 与 0 重合
  function xmasSnow(k, u, n, a) {
    for (let i = 0; i < n; i++) {
      const loops = 1 + (i % 2), y = ((hash(i + 6000) + loops * u / CYC) % 1) * (CH + 12) - 6;
      const x = hash(i + 5000) * CW + 6 * Math.sin(TAU * u / CYC + hash(i + 7000) * TAU);
      k.fillStyle = `rgba(236,244,255,${a * (0.25 + 0.45 * hash(i + 8000))})`;
      k.beginPath(); k.arc(x, y, 0.6 + 1.1 * hash(i + 9000), 0, TAU); k.fill();
    }
  }

  // @element 42
  // 42 旋升粒子圣诞树：绿色光点从树底旋着升起、由下往上长成一棵锥形树，缠着金色灯串；随后装饰球一颗颗弹出，树顶亮起金星，树慢慢自转，雪一直在下
  CELLS[41] = (k, w, h, u) => {
    xmasSky(k);
    const F = fadeIn(u), a = XMAS_TURN * u / CYC;
    xmasSnow(k, u, 46, 1);
    // 地光：树长成的过程中亮起来
    xmasGlow(k, 270, 192, 120, 0.3 * seg(u, 0.4, 2.9) * F, 'gold');
    // 树身和灯串：每个点在 0.3 + 1.8·h 秒（再错开最多 0.3 秒）开始出现，0.8 秒长到位，由下往上长；
    // 装饰球：2.1 秒起错开最多 0.6 秒，各用 0.35 秒弹出，回弹到 1.3 倍
    xmasTree(k, 270, 190, 158, 66, a, (hh, j, kind) => {
      if (kind === 2) {
        const q = seg(u, 2.1 + 0.6 * hash(j + 700), 2.45 + 0.6 * hash(j + 700));
        return (q < 1 ? out3(q) * (1 + 0.3 * Math.sin(Math.PI * q)) : 1) * F;
      }
      const t0 = 0.3 + 1.8 * hh + 0.3 * hash(j + 300);
      return out3(seg(u, t0, t0 + 0.8)) * F;
    });
    // 星星 2.7 秒弹出（0.4 秒，回弹 1.25 倍），之后每 0.8 秒闪一次
    const st = seg(u, 2.7, 3.1), pop = st < 1 ? out3(st) * (1 + 0.25 * Math.sin(Math.PI * st)) : 1;
    xmasStar(k, 270, 28, 8 * pop, st > 0 ? (0.8 + 0.2 * Math.sin(TAU * (u - 2.7) / 0.8)) * F : 0);
    // 左侧标题，3.0–3.8 秒淡入：MERRY 金色、CHRISTMAS 红色
    const ta = seg(u, 3.0, 3.8) * F;
    if (ta > 0) {
      txt(k, 'MERRY', 52, 96, "italic 300 22px Georgia, 'Times New Roman', serif", `rgba(255,222,140,${ta})`);
      txt(k, 'CHRISTMAS', 52, 122, "italic 300 22px Georgia, 'Times New Roman', serif", `rgba(240,90,80,${ta})`);
    }
  };

  // @element 43
  // 43 许愿光尾圣诞树：左下输入框里打出心愿、点发送，一颗光点拖着金色光尾沿弧线飞上树顶，星星一亮，炸开红金两层爱心烟花
  CELLS[42] = (k, w, h, u) => {
    xmasSky(k);
    const F = fadeIn(u), a = XMAS_TURN * u / CYC;
    const TX = 392, TB = 190, TH = 148, TOP = TB - TH - 6;
    xmasSnow(k, u, 40, 1);
    // 光点 3.4 秒到达树顶；到达后星星和树一起变亮，复位段回到平时亮度
    const hit = seg(u, 3.4, 3.9) * F, flare = u >= 3.4 ? Math.exp(-2.2 * (u - 3.4)) * F : 0;
    xmasGlow(k, TX, 192, 110, 0.25 + 0.15 * hit);
    xmasTree(k, TX, TB, TH, 58, a, () => 1, 0.8 + 0.2 * hit);
    xmasStar(k, TX, TOP, 7 * (1 + 0.9 * flare), 0.55 + 0.45 * Math.max(hit, flare));
    // 输入框：(28, 150) 起，宽 178、高 32；右端是发送按钮
    const BX = 28, BY = 150, BW = 178, BH = 32, SX = BX + BW - 16, SY = BY + BH / 2;
    k.fillStyle = 'rgba(255,255,255,0.06)'; rr(k, BX, BY, BW, BH, 16); k.fill();
    k.strokeStyle = 'rgba(255,210,120,0.45)'; k.lineWidth = 1; k.stroke();
    // 心愿 0.5–1.7 秒逐字打出，2.0 秒后变成光点飞走（字淡出）
    const WISH = '愿明年一切顺利', n = Math.floor(WISH.length * seg(u, 0.5, 1.7));
    const wa = 1 - seg(u, 2.0, 2.3), ph = u < 0.5 ? 1 : resetK(u);
    const f13 = `400 13px ${SANS}`;
    if (ph > 0) txt(k, '许个愿吧…', BX + 16, SY, f13, `rgba(230,236,250,${0.4 * ph})`, 'left', 'middle');
    if (u >= 0.5 && n > 0 && wa > 0) txt(k, WISH.slice(0, n), BX + 16, SY, f13, `rgba(255,246,228,${wa})`, 'left', 'middle');
    // 发送按钮：1.9 秒按下缩到 0.82 再弹回
    const pr = Math.sin(Math.PI * seg(u, 1.85, 2.05));
    k.save(); k.translate(SX, SY); k.scale(1 - 0.18 * pr, 1 - 0.18 * pr);
    k.fillStyle = `rgba(255,196,80,${0.75 + 0.25 * pr})`; k.beginPath(); k.arc(0, 0, 11, 0, TAU); k.fill();
    k.strokeStyle = '#0E1A30'; k.lineWidth = 1.8; k.lineCap = 'round'; k.lineJoin = 'round';
    k.beginPath(); k.moveTo(0, 5); k.lineTo(0, -5); k.moveTo(-4, -1); k.lineTo(0, -5); k.lineTo(4, -1); k.stroke();
    k.restore();
    // 光点：2.0–3.4 秒沿二次贝塞尔 (SX, SY) → 控制点 (250, -10) → 星星；光尾取此前 24 个时刻的位置
    const at = t => {
      const q = inOut3(seg(t, 2.0, 3.4)), m = 1 - q;
      return [m * m * SX + 2 * m * q * 250 + q * q * TX, m * m * SY + 2 * m * q * -10 + q * q * TOP];
    };
    if (u > 2.0 && u < 3.55) {
      k.save(); k.globalCompositeOperation = 'lighter';
      for (let j = 23; j >= 0; j--) {
        const t = u - j * 0.028;
        if (t < 2.0 || t > 3.4) continue;
        const [x, y] = at(t), e = 1 - j / 24;
        xmasGlow(k, x, y, 3 + 9 * e, 0.85 * e * e);
      }
      const [x, y] = at(Math.min(u, 3.4));
      xmasGlow(k, x, y, 16, 1 - seg(u, 3.4, 3.55));
      k.restore();
    }
    // 爱心烟花：3.4 秒在星星下方炸开，两圈点沿心形曲线 x = 16 sin³t，y = −(13 cos t − 5 cos 2t − 2 cos 3t − cos 4t) 扩开，
    // 1 秒扩到 2.3 倍，同时下坠 14·t² px，3.4–5.0 秒淡出
    const ft = u - 3.4;
    if (ft > 0 && ft < 1.6) {
      const HX = TX, HY = TOP + 34;
      k.save(); k.globalCompositeOperation = 'lighter';
      // 外圈红色、内圈金色
      [[40, 2.3, 0, 'red'], [26, 1.3, 0.12, 'gold']].forEach(([N, S, dl, col]) => {
        const t2 = ft - dl;
        if (t2 <= 0) return;
        const e = out3(clamp(t2 / 1.0)) * S, fa = 1 - clamp(t2 / (1.6 - dl));
        for (let i = 0; i < N; i++) {
          const t = i / N * TAU, sx = 16 * Math.sin(t) ** 3, sy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          xmasGlow(k, HX + sx * e, HY + sy * e + 14 * t2 * t2, 4.5, fa, col);
        }
      });
      k.restore();
    }
  };

  // @shared
  // 立体书（#2-142）：几何照 Dksie09/unfold 的 lib/fold.ts 重写——半扇形立体书，书页从竖直书脊放射，
  // 聚焦的房间总是直角，其余角度按离聚焦房间的远近分掉；地板是沿对角线折过的正方形，墙合拢时折痕像帐篷一样拱起。
  // 原作用 three.js 正交相机，这里把同一套点直接正交投影到 2D（平面经正交投影仍是仿射的，墙上的画可以逐点映射）。
  // 画面不用原作的手绘墨线（用户选了实体卡纸质感），配色取自原作的纸色和房间水彩色。
  const UNF_N = 4, UNF_GAP = 0.014;                    // 房间数、合上时每页的厚度（原作 PAGE_GAP）
  const UNF_PAPER = [251, 249, 244], UNF_COVER = [217, 208, 243];
  const UNF_TINT = ['#f7ccd6', '#dbe8fb', '#cfe8c4', '#fff3b5'];
  const UNF_LIGHT = [0.35, 0.85, 0.4];
  const unfHex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const unfSmooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const unfFocus = (i, f) => unfSmooth(1 - Math.abs(i - f));
  const unfDir = a => [Math.cos(a), 0, Math.sin(a)];
  const add3 = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  // 每页的角度（原作 pageAngles）：书摊开成半圆，聚焦房间撑成直角，
  // 剩下的半圆按 (1 − 聚焦度)·e^(−0.9·距离) 分给其余房间，所以其余书页微微张开、露出页角；再整体乘开合程度。
  // 曾改成只撑开聚焦房间、其余合拢，用户看后要求把微微张开加回来，所以按原作恢复
  function unfAngles(f, open) {
    const b = [], g = [];
    let sb = 0, sg = 0;
    for (let i = 0; i < UNF_N; i++) {
      const d = Math.abs(i - f), bb = unfSmooth(1 - d), gg = (1 - bb) * Math.exp(-0.9 * d) + 1e-4;
      b.push(bb); g.push(gg); sb += bb; sg += gg;
    }
    const rest = Math.PI - Math.PI / 2 * sb, phi = [0];
    for (let i = 0; i < UNF_N; i++) phi.push(phi[i] + (Math.PI / 2 * b[i] + rest * g[i] / sg) * open);
    return phi;
  }
  // 地板折痕的顶点：到书脊 √2、到两面墙外沿各 1
  function unfApex(a, b) {
    const th = Math.min(b - a, Math.PI / 2), m = (a + b) / 2, x = 1 / Math.cos(th / 2), y = Math.sqrt(Math.max(0, 2 - x * x));
    return [Math.cos(m) * x, y, Math.sin(m) * x];
  }
  // 画面质感：实体卡纸立体书（用户在 4 种质感里选了卡纸，原作的手绘墨线不再用）。
  // 书页是有厚度的卡纸，贴上去的色块是剪下来的彩纸：边缘露出白芯、下方落一点投影；
  // 窗格、书架隔板、地板折痕这类开放的线改成压痕；最后整张盖一层纸纹。
  const UNF_BG = '#E6DFD2', UNF_TITLE = 'rgba(92,70,58,0.9)', UNF_GRAIN = 0.55;
  // 纸纹：两层细噪点，缓存成一张图；最后整张盖在画面上
  function unfGrain() {
    if (unfGrain.c) return unfGrain.c;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const x = c.getContext('2d'), im = x.createImageData(CW, CH);
    for (let i = 0; i < CW * CH; i++) {
      const v = hash(i * 0.731 + 5) * 0.7 + hash(Math.floor(i / 3) * 1.37 + 9) * 0.3, g = v > 0.5 ? 255 : 0;
      im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = g; im.data[i * 4 + 3] = Math.abs(v - 0.5) * 2 * 40;
    }
    x.putImageData(im, 0, 0);
    return (unfGrain.c = c);
  }
  // 相机：合上时正对封面（俯 8°），打开后看进聚焦房间（俯 32°）；返回投影函数 P(点) → [屏幕 x, 屏幕 y, 深度]
  function unfCam(phi, f, e) {
    const i0 = Math.max(0, Math.min(UNF_N - 2, Math.floor(f))), fr = clamp(f - i0);
    const ca = (phi[i0] + phi[i0 + 1]) / 2, cb = (phi[i0 + 1] + phi[i0 + 2]) / 2, gF = ca + (cb - ca) * fr;
    const yaw = Math.PI / 2 + (gF - Math.PI / 2) * e, pitch = (8 + 24 * e) * Math.PI / 180;
    const d = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)];
    const T = [0.5 + (Math.cos(gF) * 0.45 - 0.5) * e, 0.5, Math.sin(gF) * 0.45 * e];
    const rl = Math.hypot(d[2], d[0]), r = [d[2] / rl, 0, -d[0] / rl];
    const up = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    // 视野高 1.7 + 1.0·e、宽 1.9 + 1.2·e（原作），再放大 1.2 倍填满卡片
    const s = 1.2 * Math.min(CH / (1.7 + e), CW / (1.9 + 1.2 * e));
    const P = p => {
      const v = [p[0] - T[0], p[1] - T[1], p[2] - T[2]];
      return [CW / 2 + s * (v[0] * r[0] + v[2] * r[2]), CH / 2 - s * (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]), v[0] * d[0] + v[1] * d[1] + v[2] * d[2]];
    };
    return { d, s, P };
  }
  // 压痕：一道暗线配一道往右下错开 0.8 px 的亮线，像卡纸上折过或压过的印子
  function unfCrease(k, cam, pts, alpha = 1) {
    if (alpha <= 0.01) return;
    k.beginPath();
    pts.forEach((p, i) => { const q = cam.P(p); if (i) k.lineTo(q[0], q[1]); else k.moveTo(q[0], q[1]); });
    k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = 0.8;
    k.strokeStyle = `rgba(90,66,50,${0.32 * alpha})`; k.stroke();
    k.save(); k.translate(0.8, 0.8); k.strokeStyle = `rgba(255,255,255,${0.5 * alpha})`; k.stroke(); k.restore();
  }
  // 填色。seed 为 0 的是卡纸底（书页、地板、小件的白纸底），只描一道纸厚；
  // 其余是贴上去的彩纸：先落投影，再铺色，剪边露白芯
  function unfFill(k, cam, pts, col, alpha, seed = 0) {
    if (alpha <= 0.01) return;
    const Q = pts.map(p => cam.P(p));
    const path = (dx = 0, dy = 0) => { k.beginPath(); Q.forEach((q, i) => (i ? k.lineTo(q[0] + dx, q[1] + dy) : k.moveTo(q[0] + dx, q[1] + dy))); k.closePath(); };
    k.lineJoin = 'round';
    if (seed) { path(1.2, 1.6); k.fillStyle = `rgba(70,45,30,${0.2 * alpha})`; k.fill(); }
    path(); k.globalAlpha = alpha; k.fillStyle = col; k.fill();
    if (seed) { k.strokeStyle = 'rgba(255,253,248,0.9)'; k.lineWidth = 1.1; }
    else { k.strokeStyle = 'rgba(110,84,64,0.35)'; k.lineWidth = 0.9; }
    k.stroke(); k.globalAlpha = 1;
  }
  // 面上的形状：F(s, t) 把面内坐标映到 3D
  const unfRect = (F, x0, y0, x1, y1) => [F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)];
  const unfOval = (F, cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => F(cx + rx * Math.cos(i / n * TAU), cy + ry * Math.sin(i / n * TAU)));
  // 纸面底色：纸色 → 混入水彩（rv 越大越浓）→ 按朝光程度压暗（照原作着色器：未上色 0.8–1.0，上色后 0.92–1.0）
  function unfShade(base, tint, mixK, normal, rv) {
    const c = lerpC(base, tint, mixK), l = Math.abs(normal[0] * UNF_LIGHT[0] + normal[1] * UNF_LIGHT[1] + normal[2] * UNF_LIGHT[2]);
    const fk = mix(0.8 + 0.2 * l, 0.92 + 0.08 * l, rv);
    return rgb(c.map(v => Math.round(v * fk)));
  }
  // 墙上的贴纸：A 面开窗挂窗帘，B 面挂画、一层书架；房间越聚焦，压痕越实、彩纸越浓
  function unfWall(k, cam, F, side, p, rv, seed) {
    const ink = 0.55 + 0.45 * rv, tint = UNF_TINT[p];
    unfCrease(k, cam, [F(0.03, 0.08), F(0.97, 0.08)], ink * 0.6);
    if (side === 'A') {
      const win = unfRect(F, 0.4, 0.42, 0.78, 0.8);
      unfFill(k, cam, win, '#dbe8fb', rv * 0.9, seed + 2);
      unfCrease(k, cam, [F(0.59, 0.42), F(0.59, 0.8)], ink);
      unfCrease(k, cam, [F(0.4, 0.61), F(0.78, 0.61)], ink);
      unfCrease(k, cam, [F(0.3, 0.86), F(0.88, 0.86)], ink);
      for (const [x0, dx] of [[0.32, 1], [0.86, -1]]) {
        const cur = [F(x0, 0.86), F(x0 + dx * 0.11, 0.86), F(x0 + dx * 0.07, 0.62), F(x0 + dx * 0.1, 0.4), F(x0 + dx * 0.02, 0.38)];
        unfFill(k, cam, cur, tint, rv, seed + 7 + dx);
      }
    } else {
      const fr = unfRect(F, 0.3, 0.52, 0.64, 0.8);
      unfFill(k, cam, fr, '#fff3b5', rv * 0.9, seed + 2);
      unfCrease(k, cam, [F(0.33, 0.56), F(0.42, 0.68), F(0.48, 0.61), F(0.55, 0.72), F(0.61, 0.56)], ink);
      unfFill(k, cam, unfOval(F, 0.38, 0.73, 0.025, 0.025, 12), '#f6b7aa', rv, seed + 5);
      unfCrease(k, cam, [F(0.2, 0.34), F(0.86, 0.34)], ink);
      [[0.28, 0.13, '#f8d2c6'], [0.35, 0.16, '#cfe8c4'], [0.42, 0.12, '#d9d0f3'], [0.5, 0.15, tint]].forEach(([x, hgt, c], i) => {
        const bk = unfRect(F, x, 0.34, x + 0.06, 0.34 + hgt);
        unfFill(k, cam, bk, c, rv, seed + 10 + i);
      });
    }
  }
  // 立体小件（面内坐标 x ∈ [−0.5, 0.5]、y ∈ [0, 1]）：每件是几块剪纸，先铺白卡纸再贴彩纸
  function unfPopParts(kind, tint) {
    const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const leaf = (ang, len, wd) => Array.from({ length: 13 }, (_, i) => {
      const q = i / 12, s2 = q < 0.5 ? q * 2 : 2 - q * 2, side = q < 0.5 ? 1 : -1, along = s2 * len, wid = Math.sin(s2 * Math.PI) * wd * side;
      return [Math.sin(ang) * along + Math.cos(ang) * wid, 0.3 + Math.cos(ang) * along - Math.sin(ang) * wid];
    });
    if (kind === 'plant') return [[leaf(-0.55, 0.58, 0.12), '#cfe8c4'], [leaf(0.5, 0.56, 0.12), '#cfe8c4'], [leaf(0, 0.68, 0.13), '#cfe8c4'], [[[-0.17, 0], [0.17, 0], [0.23, 0.32], [-0.23, 0.32]], '#f3c8b0']];
    if (kind === 'chair') return [[R(-0.3, 0, -0.24, 0.42), '#ead3b2'], [R(0.24, 0, 0.3, 0.42), '#ead3b2'], [R(-0.28, 0.46, 0.28, 1), tint], [R(-0.38, 0.38, 0.38, 0.5), '#ead3b2']];
    if (kind === 'lamp') return [[[[-0.2, 0], [0.2, 0], [0.12, 0.07], [-0.12, 0.07]], '#ead3b2'], [R(-0.025, 0.07, 0.025, 0.7), '#ead3b2'], [[[-0.32, 0.64], [0.32, 0.64], [0.18, 1], [-0.18, 1]], '#ffe39a']];
    return [[R(-0.42, 0, -0.35, 0.5), '#ead3b2'], [R(0.35, 0, 0.42, 0.5), '#ead3b2'], [R(-0.5, 0.48, 0.5, 0.6), '#ead3b2'], [R(0.06, 0.6, 0.26, 0.82), '#f7ccd6'], [R(-0.3, 0.6, -0.12, 0.7), tint]];
  }
  // 每个房间两件：[种类, 在地板上的位置（沿 A 墙, 沿 B 墙）, 高度]
  const UNF_POPS = [
    [['lamp', [0.3, 0.62], 0.5], ['table', [0.62, 0.3], 0.34]],
    [['plant', [0.3, 0.62], 0.46], ['chair', [0.62, 0.3], 0.4]],
    [['lamp', [0.3, 0.62], 0.5], ['table', [0.62, 0.3], 0.34]],
    [['plant', [0.3, 0.62], 0.46], ['chair', [0.62, 0.3], 0.4]],
  ];

  // @element 44
  // 44 纸页立体展开：卡纸做的立体书合着、正对封面，书页沿书脊像扇子一样打开，正对的房间撑成直角、地板摊平，
  // 相机转进房间里，房间的彩纸从淡到浓，地板上的小件随房间撑开直接淡入站好；随后一间间往后翻完 4 间，前一间合拢、
  // 后一间撑开，最后整本合上。
  CELLS[43] = (k, w, h, u) => {
    k.fillStyle = UNF_BG; k.fillRect(0, 0, CW, CH);
    // 0.3–1.2 秒打开，5.0–5.8 秒合上；中间从第 1 间依次翻到第 4 间（每次 0.6 秒，停 0.5 秒），
    // 合上以后再拨回第 1 间：书合着时所有页角度都是 0、相机正对封面，拨回看不出来
    const open = inOut3(seg(u, 0.3, 1.2)) * (1 - inOut3(seg(u, 5.0, 5.8)));
    const f = inOut3(seg(u, 1.7, 2.3)) + inOut3(seg(u, 2.8, 3.4)) + inOut3(seg(u, 3.9, 4.5)) - 3 * inOut3(seg(u, 5.85, 6.35));
    const e = unfSmooth(open), phi = unfAngles(f, open), cam = unfCam(phi, f, e);

    // 桌面上的软阴影
    const sc = cam.P([0.5 * (1 - e), 0, 0]);
    k.fillStyle = 'rgba(70,60,120,0.10)'; k.beginPath();
    k.ellipse(sc[0], sc[1] + 4, cam.s * (0.62 + 0.55 * e), cam.s * (0.05 + 0.22 * e), 0, 0, TAU); k.fill();

    // 地板：每间两块三角形（沿 O–P 折痕），墙合拢时折痕拱起；先画，墙会自然盖住拱起的部分
    const floors = [];
    for (let p = 0; p < UNF_N; p++) {
      const A = unfDir(phi[p]), B = unfDir(phi[p + 1]), Pk = unfApex(phi[p], phi[p + 1]);
      const F = (a, b) => (a >= b ? add3([0, 0.0005, 0], add3(A.map(v => v * (a - b)), Pk, b)) : add3([0, 0.0005, 0], add3(B.map(v => v * (b - a)), Pk, a)));
      floors.push({ p, F, A, B, Pk, z: cam.P(F(0.6, 0.6))[2] });
    }
    floors.sort((a, b) => a.z - b.z);
    const edgeA = unfSmooth((open - 0.05) / 0.25);
    for (const fl of floors) {
      const { p, F, A, B, Pk } = fl, rv = unfFocus(p, f) * e, tint = unfHex(UNF_TINT[p]);
      for (const tri of [[[0, 0, 0], A, Pk], [[0, 0, 0], Pk, B]]) {
        const u1 = [tri[1][0] - tri[0][0], tri[1][1], tri[1][2] - tri[0][2]], v1 = [tri[2][0], tri[2][1], tri[2][2]];
        const nn = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]], nl = Math.hypot(...nn) || 1;
        unfFill(k, cam, tri, unfShade(UNF_PAPER, tint, 0.18 * rv, nn.map(v => v / nl), rv), edgeA);
      }
      const rug = unfOval(F, 0.5, 0.5, 0.24, 0.24);
      unfFill(k, cam, rug, '#f8d2c6', rv * 0.85, p * 50 + 1);
      unfCrease(k, cam, [A, Pk, B], edgeA);
      unfCrease(k, cam, [[0, 0, 0], Pk], edgeA * 0.45);
    }

    // 书页：正反两面，正面是第 j 间的 A 墙（最后一页是封面），背面是第 j − 1 间的 B 墙（第 0 页是封底）；按深度从远到近画
    const pages = [];
    for (let j = 0; j <= UNF_N; j++) {
      const a = phi[j], n = [-Math.sin(a), 0, Math.cos(a)], off = (j - UNF_N / 2) * UNF_GAP * (1 - e);
      const F = (s, t) => [Math.cos(a) * s + n[0] * off, t, Math.sin(a) * s + n[2] * off];
      pages.push({ j, F, n, front: n[0] * cam.d[0] + n[2] * cam.d[2] > 0, z: cam.P(F(0.5, 0.5))[2] });
    }
    // 合拢的书页和聚焦房间的墙完全重合、深度相同：同深度时离聚焦房间越近的页越后画，墙总在最上面
    const fc = f + 0.5;
    pages.sort((a, b) => (Math.abs(a.z - b.z) > 1e-6 ? a.z - b.z : Math.abs(b.j - fc) - Math.abs(a.j - fc)));
    for (const pg of pages) {
      const { j, F, front } = pg, nrm = front ? pg.n : pg.n.map(v => -v), quad = unfRect(F, 0, 0, 1, 1);
      const cover = front ? j === UNF_N : j === 0, p = front ? j : j - 1, rv = cover ? 1 : unfFocus(p, f) * e;
      unfFill(k, cam, quad, cover ? unfShade(UNF_PAPER, UNF_COVER, 0.85, nrm, 1) : unfShade(UNF_PAPER, unfHex(UNF_TINT[p]), 0.28 * rv, nrm, rv), 1);
      if (cover) {
        if (front) {
          // 封面：手写体书名 + 一座小房子
          const o = cam.P(F(0, 0)), ax = cam.P(F(1, 0)), ay = cam.P(F(0, 1));
          k.save(); k.transform((ax[0] - o[0]) / 100, (ax[1] - o[1]) / 100, -(ay[0] - o[0]) / 100, -(ay[1] - o[1]) / 100, o[0], o[1]);
          // 书名用原作的 Caveat 手写体（随包附带），不用斜体；用深棕色，像印在卡纸上
          k.font = "700 24px Caveat, 'Bradley Hand', 'Segoe Print', cursive";
          k.fillStyle = UNF_TITLE; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('unfold', 50, -66);
          k.restore();
          const house = [F(0.38, 0.2), F(0.62, 0.2), F(0.62, 0.36), F(0.5, 0.47), F(0.38, 0.36)];
          unfFill(k, cam, house, '#fff3b5', 0.9, 7);
          unfFill(k, cam, unfRect(F, 0.47, 0.2, 0.53, 0.29), '#e8b98f', 0.95, 9);
        }
        // 封面、封底压一圈边框
        const fr = unfRect(F, 0.08, 0.08, 0.92, 0.92);
        unfCrease(k, cam, fr.concat([fr[0]]), 0.8);
      } else unfWall(k, cam, F, front ? 'A' : 'B', p, rv, j * 100 + (front ? 0 : 50));
    }

    // 立体小件：一直竖着站在地板上（用户要求不要从下往上折起），房间撑开到 70% 以上才淡入、合拢时淡出，
    // 免得房间还合着时画到书页外面
    const pops = [];
    for (let p = 0; p < UNF_N; p++) {
      const roomOpen = Math.min(1, (phi[p + 1] - phi[p]) / (Math.PI / 2));
      const vis = unfSmooth((roomOpen - 0.7) / 0.25) * unfSmooth((open - 0.85) / 0.15);
      if (vis <= 0.01) continue;
      const dA = unfDir(phi[p]), dB = unfDir(phi[p + 1]), m = (phi[p] + phi[p + 1]) / 2, Tn = [Math.sin(m), 0, -Math.cos(m)];
      UNF_POPS[p].forEach(([kind, at, size], j) => {
        const base = add3(dA.map(v => v * at[0]), dB.map(v => v * at[1]));
        const F = (x, y) => add3(add3(base, Tn, x * size), [0, 1, 0], y * size);
        pops.push({ z: cam.P(base)[2], F, kind, p, vis, rv: unfFocus(p, f) * e, seed: p * 10 + j });
      });
    }
    pops.sort((a, b) => a.z - b.z);
    for (const pp of pops) {
      const a = pp.vis;
      for (const [pts, col] of unfPopParts(pp.kind, UNF_TINT[pp.p])) {
        const P3 = pts.map(([x, y]) => pp.F(x, y));
        // 白卡纸底也算贴片（seed 非 0）：立在地板上要落投影、露白边
        unfFill(k, cam, P3, 'rgb(251,249,244)', a, pp.seed * 3 + 1);
        unfFill(k, cam, P3, col, a * pp.rv, pp.seed * 3 + 2);
      }
    }
    // 最后整张盖一层纸纹
    k.globalAlpha = UNF_GRAIN; k.drawImage(unfGrain(), 0, 0, CW, CH); k.globalAlpha = 1;
  };

  // @shared
  // 炸散星云圣诞树（45）的点表。移植自 christmas-tree-3d（周冷清 / SimpleMkt，MIT License (c) 2026 SimpleMkt）的 scene.js：
  // 树身粒子分布、炸散目标球壳、飞行中的旋涡角、闪烁和灯带追光公式照原作；原作用 three.js，这里改成 Canvas 2D 投影，
  // 粒子数和炸散范围按 539x208 的宽格缩小。原作按真实时间累加的频率改成 CYC 的整数倍，保证 6.4 秒无缝循环。
  const NEB_H = 12.4, NEB_R = 4.55, NEB_TURNS = 4.6;      // 原作 TREE_HEIGHT / TREE_BASE_RADIUS / SPIRAL_TURNS
  const NEB_PX = 11.5, NEB_CAM = 34;                      // 1 个世界单位 = 11.5 px；相机离树中心 34 单位
  // 原作 classic 主题的粒子色板和权重
  const NEB_PAL = [['emerald', 0.30], ['leaf', 0.24], ['aqua', 0.16], ['deep', 0.08], ['lemon', 0.12], ['white', 0.06], ['coral', 0.04]];
  // 高度 t（0 = 树顶，1 = 树底）处的锥面半径，带原作的 11π 层叠起伏
  const nebMaxR = t => NEB_R * t * (1 + 0.12 * Math.sin(11 * Math.PI * t));
  // 炸散目标：半径 3.4–12 单位球壳上的一点。原作横向 ×1.35、纵向 ×0.85，这里格子更扁，改成 ×1.55 / ×0.6
  function nebBurst(i) {
    const c = hash(i + 31000) * 2 - 1, a = hash(i + 32000) * TAU, s = Math.sqrt(1 - c * c);
    const R = 3.4 + 8.6 * Math.pow(hash(i + 33000), 0.8);
    return [R * s * Math.cos(a) * 1.55, R * c * 0.6, R * s * Math.sin(a) - 1.2];
  }
  // 点表每项：{ k 种类（0 树身 / 1 灯带 / 2 装饰球）, i 灯带序号, p 树上位置, e 炸散位置, col 颜色名, ph 闪烁相位, s 大小 }
  function nebPoints() {
    if (nebPoints.t) return nebPoints.t;
    const pts = [], at = (t, th, r) => [r * Math.cos(th), (0.5 - t) * NEB_H, r * Math.sin(th)];
    // 树身：t = rnd^0.78 偏向下部；半径系数 0.42 + 0.58·rnd^0.35 让粒子多数贴近锥面
    for (let i = 0; i < 620; i++) {
      const t = Math.pow(hash(i + 30000), 0.78), r = nebMaxR(t) * (0.42 + 0.58 * Math.pow(hash(i + 34000), 0.35));
      let c = hash(i + 35000), col = NEB_PAL[NEB_PAL.length - 1][0];
      for (const [n, wt] of NEB_PAL) { if (c < wt) { col = n; break; } c -= wt; }
      pts.push({ k: 0, i, p: at(t, hash(i + 30500) * TAU, r), e: nebBurst(i), col, ph: hash(i + 36000) * TAU, s: 0.7 + 0.6 * hash(i + 37000) });
    }
    // 灯带：从树顶到树底绕 4.6 圈，贴在锥面外 6%；每 3 颗里 1 颗金色、2 颗柠檬黄
    for (let i = 0; i < 150; i++) {
      const t = 0.04 + 0.94 * i / 149;
      pts.push({ k: 1, i, p: at(t, t * NEB_TURNS * TAU, nebMaxR(t) * 1.06), e: nebBurst(i + 700), col: i % 3 ? 'lemon' : 'gold', ph: 0, s: 1 });
    }
    // 装饰球：高度分层错开，角度按黄金比例散开；炸得比粒子近一些（×0.8），不至于飞出格子
    for (let i = 0; i < 18; i++) {
      const t = 0.18 + 0.74 * (i + hash(i + 38000)) / 18;
      pts.push({ k: 2, i, p: at(t, ((i * 0.618) % 1) * TAU, nebMaxR(t) * 0.98), e: nebBurst(i + 900).map(v => v * 0.8), col: XMAS_BALLS[i % XMAS_BALLS.length], ph: 0, s: 1 });
    }
    return (nebPoints.t = pts);
  }
  // 四角星尘（原作 stardust.js 的形状：尖角半径 1.6r、腰部 0.45r）
  function nebSpark(k, x, y, r, a) {
    if (a <= 0 || r <= 0) return;
    k.fillStyle = `rgba(255,250,220,${a})`; k.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i % 2 ? r * 0.45 : r * 1.6, t = i * Math.PI / 4;
      k.lineTo(x + q * Math.cos(t), y + q * Math.sin(t));
    }
    k.closePath(); k.fill();
  }

  // @element 45
  // 45 炸散星云圣诞树：绿色粒子圣诞树缠着追光灯带自转；1.5 秒整棵树炸开，粒子边飞边打旋，铺成一片横向星云，星尘闪烁；
  // 停留约 1.2 秒后粒子沿原路收回，重新聚成树
  CELLS[44] = (k, w, h, u) => {
    xmasSky(k);
    const CX = 270, CY = 112;
    // 背景星：每颗每周期闪 1–3 次，周期是 CYC 的整数分之一
    for (let i = 0; i < 44; i++) {
      const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 39000) * TAU);
      k.fillStyle = `rgba(220,232,255,${0.08 + 0.3 * tw * hash(i + 39500)})`;
      k.fillRect(hash(i + 40000) * CW, hash(i + 40500) * CH, 1.2, 1.2);
    }
    // ef 炸散程度：1.5–2.7 秒炸开，3.9–5.3 秒收回，6.4 秒和 0 秒都是完整的树
    const ef = inOut3(seg(u, 1.5, 2.7)) * (1 - inOut3(seg(u, 3.9, 5.3)));
    // 原作的旋涡角 ef·(1−ef)·2.4：飞到一半时多转 0.6 rad，到达或收回后为 0；树每周期自转一圈
    const yaw = ef * (1 - ef) * 2.4 + TAU * u / CYC, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const PC = Math.cos(0.14), PS = Math.sin(0.14);       // 视线略向下 0.14 rad
    const proj = q => {
      const x = q[0] * cy + q[2] * sy, z0 = -q[0] * sy + q[2] * cy;
      const y = q[1] * PC - z0 * PS, z = q[1] * PS + z0 * PC, s = NEB_CAM / (NEB_CAM - z);
      return [CX + x * NEB_PX * s, CY - y * NEB_PX * s, z, s];
    };
    const mor = p => [mix(p.p[0], p.e[0], ef), mix(p.p[1], p.e[1], ef), mix(p.p[2], p.e[2], ef)];
    // 底座光盘：随炸散缩到 8%（原作 pedestal scale 1 − 0.92·ef）
    const [bx, by] = proj([0, -NEB_H / 2 - 0.2, 0]), br = 5.4 * NEB_PX * (1 - 0.92 * ef);
    k.save(); k.translate(bx, by); k.scale(1, 0.2);
    const pg = k.createRadialGradient(0, 0, 0, 0, 0, br);
    pg.addColorStop(0, 'rgba(255,214,120,0.38)'); pg.addColorStop(1, 'rgba(255,214,120,0)');
    k.fillStyle = pg; k.beginPath(); k.arc(0, 0, br, 0, TAU); k.fill(); k.restore();
    // 炸开瞬间的闪光
    if (u > 1.5 && u < 2.6) xmasGlow(k, CX, CY, 150, 0.55 * Math.exp(-5 * (u - 1.5)), 'lemon');
    const P = nebPoints(), balls = [], pos = [];
    k.save(); k.globalCompositeOperation = 'lighter';
    for (const p of P) {
      const [x, y, z, s] = proj(mor(p)), d = clamp(0.5 + z / 12);
      if (p.k === 2) { balls.push([x, y, z, s, d, p.col]); continue; }
      if (p.k === 0) pos.push([x, y]);
      // 原作闪烁 0.72 + 0.36·sin(3.1t + 相位)，这里 3 次 / 周期；灯带追光 0.45 + 0.65·(0.5 + 0.5·sin(0.28i − 5.2t))²，这里 5 次 / 周期
      const b = p.k === 1
        ? 0.45 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(p.i * 0.28 - TAU * 5 * u / CYC), 2)
        : 0.72 + 0.36 * Math.sin(TAU * 3 * u / CYC + p.ph);
      xmasGlow(k, x, y, (p.k ? 3.6 : 3.1) * p.s * s, b * (0.3 + 0.7 * d), p.col);
    }
    // 星尘：1.55–3.6 秒之间 28 颗，各自停在一颗正在飞的粒子上，0.6–1.1 秒内亮起又熄灭
    for (let i = 0; i < 28; i++) {
      const t0 = 1.55 + 2.05 * hash(i + 41000), L = 0.6 + 0.5 * hash(i + 41500), q = (u - t0) / L;
      if (q <= 0 || q >= 1) continue;
      const [x, y] = pos[Math.floor(hash(i + 42000) * pos.length)];
      nebSpark(k, x, y, 2.6 + 2.4 * hash(i + 42500), Math.sin(Math.PI * q) * 0.9);
    }
    k.restore();
    // 装饰球：远的先画；炸散时放大到 1.42 倍（原作 scale 1 + 0.42·ef）
    balls.sort((A, B) => A[2] - B[2]);
    for (const [x, y, , s, d, col] of balls) xmasBall(k, x, y, 3.1 * s * (1 + 0.42 * ef), 0.35 + 0.65 * d, col);
    // 树顶星：随炸散淡出，每 0.8 秒闪一次
    const [tx, ty] = proj([0, NEB_H / 2 + 0.45, 0]), sb = (1 - ef) * (1 - ef);
    xmasStar(k, tx, ty, 7.5, sb * (0.82 + 0.18 * Math.sin(TAU * 8 * u / CYC)));
  };

  // @shared
  // 圣诞树拍立得（46）。移植自 christmas-tree-3d（周冷清 / SimpleMkt，MIT License (c) 2026 SimpleMkt）的 polaroids.js 与 main.js：
  // 翻面弹簧 force = (目标角 − 角度)·34、速度每秒乘 exp(−6.2)、点一下给速度 ±2.6；翻面时卡片朝镜头抬起 sin(角度)、
  // 俯仰 sin(角度)·0.12 + 速度·0.025、侧倾 −速度·0.018、点中瞬间放大 0.14 后按 exp(−7.5t) 回落。
  // 正面是象牙相纸 + 金线 + 照片窗 + 斜体题字，背面是明信片（邮票、邮戳、祝福语、横线、火漆印），照原作的排版按 660×804 画
  // 卡片逻辑尺寸（原作 660×804 等比缩小）：三张都按 0.9 倍放，翻面时最大到 0.9 × 1.24 倍、抬起 7 px，上下仍留 20 px 以上；
  // 离屏按 2 倍画，缩小后字不糊
  const PF_W = 99, PF_H = 120, PF_S = 2;
  // 三张卡各被点两次：[翻到背面, 翻回正面]。光标从左到右依次点过去，再从左到右点回来；
  // 最后一张 4.6 秒翻回，到 6.4 秒弹簧已停稳（残余不到 0.4°），首尾无缝
  const PF_HITS = [[0.5, 3.0], [1.3, 3.8], [2.1, 4.6]];
  const PF_CAP = ['Silent Night', 'Merry Christmas', 'Joy to the World'];
  // 弹簧按 1/240 秒积分成表：同一 u 永远得到同一角度，逐帧渲染和任意跳帧结果一致
  function pfSpring(idx) {
    const C = pfSpring.c || (pfSpring.c = []);
    if (C[idx]) return C[idx];
    const [t1, t2] = PF_HITS[idx];
    const dt = 1 / 240, n = Math.ceil(CYC / dt) + 2, A = new Float32Array(n), V = new Float32Array(n);
    let a = 0, v = 0, tg = 0;
    for (let i = 0; i < n; i++) {
      const t = i * dt;
      if (t >= t1 && t - dt < t1) { tg = Math.PI; v += 2.6; }
      if (t >= t2 && t - dt < t2) { tg = 0; v -= 2.6; }
      v = (v + (tg - a) * 34 * dt) * Math.exp(-6.2 * dt); a += v * dt;
      A[i] = a; V[i] = v;
    }
    return (C[idx] = { A, V, dt });
  }
  // 相纸颗粒：64×64 确定性噪点平铺
  function pfGrain(x) {
    if (!pfGrain.c) {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const t = c.getContext('2d'), d = t.createImageData(64, 64);
      for (let i = 0; i < 64 * 64; i++) {
        const g = 150 + 90 * hash(i + 43000);
        d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = g; d.data[i * 4 + 3] = 18 * hash(i + 43500);
      }
      t.putImageData(d, 0, 0); pfGrain.c = c;
    }
    x.fillStyle = x.createPattern(pfGrain.c, 'repeat'); x.fillRect(0, 0, 660, 804);
  }
  function pfStar5(x, cx, cy, r, col) {
    x.beginPath();
    for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.42 : r, t = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(cx + q * Math.cos(t), cy + q * Math.sin(t)); }
    x.closePath(); x.fillStyle = col; x.fill();
  }
  // 照片窗里拍的都是圣诞树（用户要求做成「圣诞树拍立得」），三张换场景：
  // 0 月夜雪松（树上积雪）、1 彩灯圣诞树、2 圣诞树下堆着礼物盒
  const PF_LIGHTS = ['#fde047', '#ef4444', '#34d399', '#fff7ed', '#f59e0b'];   // 原作 classic 主题的 fireworkColors
  function pfTree(x, cx, Y, S, { top = 0.16, bot = 0.8, hw = 0.33, snow = false, lights = 24, seed = 0 } = {}) {
    const h = bot - top;
    x.fillStyle = '#5b3a1e'; x.fillRect(cx - S * 0.035, Y + S * (bot - 0.02), S * 0.07, S * 0.09);
    // 三层三角叠成树冠，从上到下越来越宽
    [[0.02, 0.4, 0.5], [0.18, 0.68, 0.75], [0.36, 1, 1]].forEach(([t, b, w], i) => {
      const yt = Y + S * (top + t * h), yb = Y + S * (top + b * h), ww = S * hw * w;
      x.fillStyle = i % 2 ? '#15803d' : '#166534';
      x.beginPath(); x.moveTo(cx, yt); x.lineTo(cx + ww, yb); x.lineTo(cx - ww, yb); x.closePath(); x.fill();
      if (snow) {
        // 每层下沿积一条起伏的雪
        x.fillStyle = '#eef4fb'; x.beginPath(); x.moveTo(cx - ww, yb);
        for (let s = 0; s <= 8; s++) x.lineTo(cx - ww + 2 * ww * s / 8, yb - S * (s % 2 ? 0.035 : 0.012));
        x.lineTo(cx + ww, yb); x.closePath(); x.fill();
      }
    });
    for (let i = 0; i < lights; i++) {
      const yy = 0.1 + 0.86 * hash(i + seed + 44500), mw = yy * hw * 0.85;
      x.fillStyle = PF_LIGHTS[i % PF_LIGHTS.length];
      x.beginPath(); x.arc(cx + S * mw * (2 * hash(i + seed + 44600) - 1), Y + S * (top + yy * h), S * 0.013, 0, TAU); x.fill();
    }
    pfStar5(x, cx, Y + S * top, S * 0.06, '#fcd34d');
  }
  function pfArt(x, X, Y, S, idx) {
    const BG = [['#312e81', '#0f172a'], ['#1e3a5f', '#0f172a'], ['#7f1d1d', '#1c1917']][idx];
    const g = x.createLinearGradient(X, Y, X + S, Y + S); g.addColorStop(0, BG[0]); g.addColorStop(1, BG[1]);
    x.fillStyle = g; x.fillRect(X, Y, S, S);
    for (let i = 0; i < 40; i++) {
      const o = i + idx * 97;
      x.fillStyle = `rgba(255,250,230,${0.25 + 0.6 * hash(o + 44000)})`;
      x.beginPath(); x.arc(X + S * hash(o + 44100), Y + S * 0.7 * hash(o + 44200), 1.5 + 3 * hash(o + 44300), 0, TAU); x.fill();
    }
    const cx = X + S / 2;
    if (idx === 0) {
      // 弯月：亮圆上叠一个背景色的圆
      x.fillStyle = '#fde68a'; x.beginPath(); x.arc(X + S * 0.78, Y + S * 0.2, S * 0.08, 0, TAU); x.fill();
      x.fillStyle = BG[0]; x.beginPath(); x.arc(X + S * 0.815, Y + S * 0.175, S * 0.07, 0, TAU); x.fill();
      pfTree(x, cx - S * 0.04, Y, S, { top: 0.18, bot: 0.82, hw: 0.32, snow: true, lights: 10, seed: 0 });
    } else if (idx === 1) {
      pfTree(x, cx, Y, S, { top: 0.14, bot: 0.8, hw: 0.34, lights: 30, seed: 300 });
      // 灯串的光晕
      x.save(); x.globalCompositeOperation = 'lighter';
      const gl = x.createRadialGradient(cx, Y + S * 0.55, 0, cx, Y + S * 0.55, S * 0.45);
      gl.addColorStop(0, 'rgba(253,224,71,0.22)'); gl.addColorStop(1, 'rgba(253,224,71,0)');
      x.fillStyle = gl; x.fillRect(X, Y, S, S); x.restore();
    } else {
      pfTree(x, cx, Y, S, { top: 0.12, bot: 0.7, hw: 0.28, lights: 18, seed: 600 });
      // 树下两只礼物盒
      [[-0.2, 0.2, 0.16, '#b91c1c'], [0.12, 0.16, 0.13, '#1d4ed8']].forEach(([dx, wd, ht, c]) => {
        const x0 = cx + S * dx, y0 = Y + S * (0.86 - ht);
        x.fillStyle = c; x.fillRect(x0, y0, S * wd, S * ht);
        x.fillStyle = '#f5c542'; x.fillRect(x0 + S * wd * 0.44, y0, S * wd * 0.12, S * ht); x.fillRect(x0, y0 + S * ht * 0.4, S * wd, S * 0.022);
        x.beginPath(); x.ellipse(x0 + S * wd * 0.38, y0 - S * 0.02, S * 0.035, S * 0.02, -0.5, 0, TAU);
        x.ellipse(x0 + S * wd * 0.62, y0 - S * 0.02, S * 0.035, S * 0.02, 0.5, 0, TAU); x.fill();
      });
    }
    // 雪地压在最下面
    x.fillStyle = '#e8eef7'; x.beginPath(); x.ellipse(cx, Y + S * 1.02, S * 0.75, S * 0.18, 0, 0, TAU); x.fill();
  }
  function pfFront(x, idx) {
    const g = x.createLinearGradient(0, 0, 660, 804);
    g.addColorStop(0, '#f1ece0'); g.addColorStop(0.5, '#eae3d3'); g.addColorStop(1, '#e4dcc9');
    x.fillStyle = g; x.fillRect(0, 0, 660, 804); pfGrain(x);
    x.strokeStyle = 'rgba(196,152,68,0.58)'; x.lineWidth = 4; x.strokeRect(10, 10, 640, 784);
    x.strokeStyle = 'rgba(120,96,60,0.16)'; x.lineWidth = 2; x.strokeRect(18, 18, 624, 768);
    const P = 42, S = 576;
    x.fillStyle = 'rgba(40,32,22,0.22)'; x.fillRect(P - 3, P - 3, S + 6, S + 6);
    x.save(); x.beginPath(); x.rect(P, P, S, S); x.clip();
    pfArt(x, P, P, S, idx);
    const sh = x.createLinearGradient(0, P, 0, P + 26);
    sh.addColorStop(0, 'rgba(0,0,0,0.22)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sh; x.fillRect(P, P, S, 26); x.restore();
    x.strokeStyle = 'rgba(182,142,72,0.45)'; x.lineWidth = 2.5; x.strokeRect(P, P, S, S);
    x.fillStyle = '#b98932'; x.font = '600 22px Georgia, serif'; x.textBaseline = 'alphabetic';
    x.textAlign = 'left'; x.fillText('✦', 44, P + S + 104);
    x.textAlign = 'right'; x.fillText('NO.' + String(idx + 1).padStart(2, '0'), 616, P + S + 104);
    x.fillStyle = '#3d342a'; x.font = 'italic 500 35px Baskerville, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(PF_CAP[idx], 330, P + S + 78);
    x.strokeStyle = 'rgba(185,137,50,0.5)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(282, P + S + 112); x.lineTo(378, P + S + 112); x.stroke();
  }
  function pfBack(x, idx) {
    const g = x.createLinearGradient(0, 0, 660, 804);
    g.addColorStop(0, '#efe8d8'); g.addColorStop(1, '#e1d6be');
    x.fillStyle = g; x.fillRect(0, 0, 660, 804); pfGrain(x);
    x.strokeStyle = '#b98932'; x.lineWidth = 5; x.strokeRect(22, 22, 616, 760);
    x.strokeStyle = 'rgba(185,137,50,0.45)'; x.lineWidth = 2; x.strokeRect(34, 34, 592, 736);
    // 邮票与邮戳
    x.fillStyle = '#991b1b'; x.fillRect(500, 56, 102, 118);
    x.strokeStyle = '#f5d073'; x.lineWidth = 3; x.strokeRect(508, 64, 86, 102);
    x.fillStyle = '#fde68a'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = 'bold 42px Georgia, serif'; x.fillText('❄', 551, 122);
    x.font = `600 16px ${SANS}`; x.fillText('DEC 25', 551, 152);
    x.strokeStyle = 'rgba(130,96,56,0.45)'; x.lineWidth = 2.5; x.beginPath(); x.arc(450, 115, 42, 0, TAU); x.stroke();
    x.fillStyle = 'rgba(120,88,48,0.65)'; x.font = `600 14px ${SANS}`;
    x.fillText('NORTH POLE', 450, 110); x.fillText('2026', 450, 130);
    // 抬头
    x.textAlign = 'left'; x.fillStyle = '#9b2226'; x.font = 'italic 600 44px Baskerville, Georgia, serif'; x.fillText('Merry Christmas', 62, 118);
    x.fillStyle = '#7c6a52'; x.font = '500 20px Georgia, serif';
    x.fillText('MEMORY CARD  #' + String(idx + 1).padStart(2, '0') + '  ·  ' + PF_CAP[idx], 64, 166);
    x.strokeStyle = 'rgba(185,137,50,0.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(62, 212); x.lineTo(598, 212); x.stroke();
    // 祝福语：原作每行 13 个字、行距 58，整体以 390 为中线
    const text = '愿圣诞的星光与温暖，陪伴你度过每一个闪耀的日子。', lines = [];
    for (let i = 0; i < text.length; i += 13) lines.push(text.slice(i, i + 13));
    x.fillStyle = '#3a3026'; x.font = `500 32px ${SANS}`; x.textAlign = 'center';
    lines.forEach((l, i) => x.fillText(l, 330, 390 - (lines.length - 1) * 28 + i * 58));
    x.strokeStyle = 'rgba(140,116,86,0.22)'; x.lineWidth = 1.5;
    for (let l = 0; l < 3; l++) { x.beginPath(); x.moveTo(90, 540 + l * 48); x.lineTo(570, 540 + l * 48); x.stroke(); }
    // 落款与火漆印：印的外缘 16 个小鼓包
    x.textAlign = 'left'; x.fillStyle = '#7c6a52'; x.font = 'italic 500 28px Baskerville, Georgia, serif'; x.fillText('with love ♡', 90, 720);
    const sg = x.createRadialGradient(530, 700, 6, 540, 712, 52);
    sg.addColorStop(0, '#c0392b'); sg.addColorStop(1, '#7f1d1d');
    x.fillStyle = sg; x.beginPath();
    for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 46 + 3.5 * Math.cos(16 * t); x.lineTo(540 + r * Math.cos(t), 712 + r * Math.sin(t)); }
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,214,170,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(540, 712, 32, 0, TAU); x.stroke();
    x.fillStyle = '#f5c542'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 34px Georgia, serif'; x.fillText('✦', 540, 714);
  }
  // 卡面离屏缓存：kind 'f' 正面 / 'b' 背面
  function pfFace(kind, idx) {
    const C = pfFace.c || (pfFace.c = {}), key = kind + idx;
    if (C[key]) return C[key];
    const c = document.createElement('canvas'); c.width = PF_W * PF_S; c.height = PF_H * PF_S;
    const x = c.getContext('2d'); x.scale(c.width / 660, c.height / 804);
    (kind === 'f' ? pfFront : pfBack)(x, idx);
    return (C[key] = c);
  }
  // 画一张卡：中心 (cx, cy)、缩放 sc、绕竖轴转 a、俯仰 p、侧倾 r；dim 为额外压暗（两侧的卡）
  // Canvas 2D 不能做透视贴图，所以把卡面切成 40 条竖条，每条按两端的透视高度单独画；背面朝前时竖条反向取图，字不会镜像
  function pfCard(k, cx, cy, sc, a, p, r, front, back, dim) {
    const W2 = PF_W / 2 * sc, H2 = PF_H / 2 * sc, D = 560, N = 40;
    const ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
    const showBack = ca < 0 && back, img = showBack ? back : front, IW = img.width, IH = img.height;
    // 局部点 (x, y) → 屏幕：先绕竖轴转 a，再绕横轴俯仰 p，透视 D / (D − z)
    const pr = (x, y) => {
      const X = x * ca, Z = x * sa, Y = y * cp - Z * sp, Z2 = y * sp + Z * cp, s = D / (D - Z2);
      return [X * s, Y * s];
    };
    k.save(); k.translate(cx, cy); k.rotate(r);
    for (let i = 0; i < N; i++) {
      const x0 = -W2 + 2 * W2 * i / N, x1 = -W2 + 2 * W2 * (i + 1) / N;
      const A0 = pr(x0, -H2), A1 = pr(x0, H2), B0 = pr(x1, -H2), B1 = pr(x1, H2);
      const xa = (A0[0] + A1[0]) / 2, xb = (B0[0] + B1[0]) / 2;
      const L = Math.min(xa, xb), R = Math.max(xa, xb), T = (A0[1] + B0[1]) / 2, B = (A1[1] + B1[1]) / 2;
      const j = showBack ? N - 1 - i : i;
      k.drawImage(img, IW * j / N, 0, IW / N, IH, L - 0.3, T, R - L + 0.6, B - T);
    }
    const Q = [pr(-W2, -H2), pr(W2, -H2), pr(W2, H2), pr(-W2, H2)];
    k.beginPath(); Q.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath();
    // 侧过去越多越暗；翻面时一道斜向反光从一角扫到另一角
    const sh = (1 - Math.abs(ca)) * 0.5 + dim;
    if (sh > 0.01) { k.fillStyle = `rgba(14,10,6,${Math.min(0.85, sh)})`; k.fill(); }
    const gl = 0.35 * sa * sa;
    if (gl > 0.01) {
      const b = clamp(0.5 - 0.45 * ca), gr = k.createLinearGradient(-W2, -H2, W2, H2);
      gr.addColorStop(Math.max(0, b - 0.18), 'rgba(255,255,255,0)'); gr.addColorStop(b, `rgba(255,255,255,${gl})`);
      gr.addColorStop(Math.min(1, b + 0.18), 'rgba(255,255,255,0)');
      k.fillStyle = gr; k.fill();
    }
    // 纸边：卡片侧到 90° 时也留一条亮线，不会凭空消失
    k.strokeStyle = 'rgba(236,228,210,0.9)'; k.lineWidth = 1.1; k.stroke();
    k.restore();
  }

  // @element 46
  // 46 圣诞树拍立得：夜空里三张拍成圣诞树的拍立得排成一排，每张都能点；光标从左到右依次点过去，
  // 每张按弹簧翻到明信片背面，冲过头约 25° 再弹回，翻的时候朝镜头抬起、略微俯仰侧倾，迸出一圈星尘；
  // 再从左到右点一遍，三张依次带回弹翻回正面
  CELLS[45] = (k, w, h, u) => {
    xmasSky(k);
    for (let i = 0; i < 40; i++) {
      const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 46000) * TAU);
      k.fillStyle = `rgba(220,232,255,${0.08 + 0.3 * tw * hash(i + 46500)})`;
      k.fillRect(hash(i + 47000) * CW, hash(i + 47500) * CH, 1.2, 1.2);
    }
    xmasSnow(k, u, 22, 0.6);
    // 三张卡 0.9 倍、间距 150：放大到最大（1.1 + 0.14 点中）时宽 113 px，互不相碰
    const CY = 104, XS = [120, 270, 420], SC = 0.9;
    const cards = XS.map((cx, idx) => {
      const T = pfSpring(idx), f = clamp(u / T.dt, 0, T.A.length - 2), i0 = Math.floor(f), fr = f - i0;
      const a = mix(T.A[i0], T.A[i0 + 1], fr), v = mix(T.V[i0], T.V[i0 + 1], fr), lift = Math.sin(clamp(a, 0, Math.PI));
      // 点中放大 0.14：0.06 秒内升起（避免整帧跳变），再按原作 exp(−7.5t) 回落
      const pop = PF_HITS[idx].reduce((s, t0) => (u > t0 ? s + 0.14 * Math.min(1, (u - t0) / 0.06) * Math.exp(-7.5 * (u - t0)) : s), 0);
      const cy = CY - 7 * lift + 1.5 * Math.sin(TAU * u / CYC + idx * 2.1);
      return { idx, cx, cy, a, v, lift, pop };
    });
    // 正在翻的卡最后画，抬起时盖在相邻卡上面
    cards.slice().sort((p, q) => p.lift + p.pop - (q.lift + q.pop)).forEach(c => {
      k.save(); k.globalCompositeOperation = 'lighter';
      xmasGlow(k, c.cx, c.cy, 100 * (1 + 0.1 * c.lift), 0.12 + 0.14 * c.lift, 'gold');
      k.restore();
      pfCard(k, c.cx, c.cy, SC * (1 + 0.1 * c.lift + c.pop), c.a, Math.sin(c.a) * 0.12 + c.v * 0.025, -c.v * 0.018,
        pfFace('f', c.idx), pfFace('b', c.idx), 0);
    });
    // 星尘：每次点击从那张卡的中心迸出 12 颗四角星，0.9 秒内飞开并熄灭
    k.save(); k.globalCompositeOperation = 'lighter';
    cards.forEach(c => PF_HITS[c.idx].forEach((t0, n) => {
      for (let i = 0; i < 12; i++) {
        const o = i + n * 50 + c.idx * 100, q = (u - t0 - 0.05 * hash(o + 45000)) / 0.9;
        if (q <= 0 || q >= 1) continue;
        const ang = TAU * (i + hash(o + 45100)) / 12, R = mix(26, 60 + 34 * hash(o + 45200), out3(q));
        nebSpark(k, c.cx + R * Math.cos(ang), c.cy + 0.8 * R * Math.sin(ang), 1.5 + 1.6 * hash(o + 45300), 0.85 * Math.sin(Math.PI * q));
      }
    }));
    k.restore();
    // 光标：点在卡片右下角，不挡画面；每次点完停 0.2 秒再移到下一张，最后移出画面
    const hits = PF_HITS.flatMap((ts, idx) => ts.map(t0 => [t0, XS[idx] + 24, CY + 40])).sort((p, q) => p[0] - q[0]);
    const kf = [[0.05, 300, 250]];
    hits.forEach(([t0, x, y]) => kf.push([t0 - 0.12, x, y], [t0 + 0.2, x, y]));
    kf.push([5.4, 300, 250]);
    const [px, py] = path(kf, u);
    let press = 0;
    for (const [t0] of hits) { press = Math.max(press, clamp(1 - Math.abs(u - t0) / 0.1)); }
    for (const [t0, x, y] of hits) ripple(k, x, y, (u - t0) / 0.5);
    cursor(k, px, py, press);
  };

  // @shared
  // 星光聚成蛋糕（47）。思路参考小红书「AI says」的 3D 粒子星光生日祝福（htmlshare.cn 模板 birthday-cake）。
  // 原作未声明许可，只照演示的做法用 Canvas 2D 独立重写，未使用原作的代码、shader 与音乐；
  // 沿用的是公开可见的做法与参数：三层蛋糕的尺寸与配色、点从四周旋着飞进来且低处先到、
  // 蜡烛依次点亮、吹灭后放球形 / 环形 / 爱心烟花，以及两句提示文案
  const CAKE_PAL = {
    t1: '#ff3d7f', t1b: '#ff86b0', t2: '#ff7d8e', t2b: '#ffc0b0', t3: '#ffd08a', t3b: '#fff0cf',
    cream: '#fff3e0', gold: '#ffc35a', plate: '#d79a4a', rim: '#ffe3a6', white: '#ffffff'
  };
  // 每层：[底高, 层高, 半径, 侧面色, 顶面色, 点数, 顶面留空半径, 是否画金色菱格]（尺寸照原作）
  const CAKE_TIERS = [
    [0.06, 1.15, 2.25, 't1', 't1b', 560, 1.62 * 0.92, true],
    [1.21, 1.0, 1.62, 't2', 't2b', 420, 1.02 * 0.92, false],
    [2.21, 0.9, 1.02, 't3', 't3b', 300, 0, false]
  ];
  const CAKE_TOP = 3.11;
  // 蜡烛：[x, z, 高, 颜色, 火焰大小]；中间一根金色的高，周围 5 根彩色的矮（原作配色）
  const CAKE_CANDLES = [[0, 0, 0.98, '#ffc35a', 1.3]].concat(
    ['#7fd8ff', '#ffd36b', '#ff8fc7', '#b8ff9e', '#c9a3ff'].map((c, i) => {
      const a = i / 5 * TAU + 0.31; return [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.64, c, 1];
    }));
  // 投影：每单位 32 px，托盘中心在 (196, 176)；托盘前沿约在 y 203，不出格子
  const CAKE_S = 32, CAKE_CX = 196, CAKE_BY = 176, CAKE_PITCH = 0.3, CAKE_D = 16;
  const CAKE_GATHER = [0.15, 2.6], CAKE_SCATTER = [5.2, 6.3];
  const CAKE_LIGHT = 2.45, CAKE_LIGHT_GAP = 0.14, CAKE_BLOW = 3.75;
  // 烟花：[时刻, 形状, x, y, 半径, 颜色 1, 颜色 2]；爱心烟花用原作的粉色一对，其余取原作烟花色板
  const CAKE_FW = [
    [3.95, 'sphere', 92, 52, 44, '#ffd36b', '#ff7eb6'],
    [4.2, 'heart', 405, 38, 26, '#ff5d8f', '#ffb3cf'],
    [4.45, 'ring', 300, 42, 40, '#7fd8ff', '#c9a3ff'],
    [4.75, 'sphere', 500, 48, 34, '#9effc4', '#fff1d6'],
    [5.0, 'heart', 120, 38, 24, '#ff5d8f', '#ffb3cf']
  ];
  const CAKE_FW_N = 48, CAKE_FW_LIFE = 1.3;
  const cakeHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const cakeShade = (c, s) => c.map(v => Math.min(255, Math.round(v * s)));
  const cakeMixC = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));
  // 点表：p 目标位置、s 起点（四周散开的星）、c 颜色、d 出发延迟（越高越晚，原作 min(1, y/4.2)·0.7 + 0.3·rnd）、w 旋转随机量
  function cakePoints() {
    if (cakePoints.t) return cakePoints.t;
    const pts = [], P = n => cakeHex(CAKE_PAL[n]);
    let n = 70000;
    const add = (x, y, z, c, sz = 1) => {
      const i = n++, a = hash(i) * TAU, r = 3.6 + Math.pow(hash(i + 0.31), 0.7) * 7.5;
      pts.push({
        p: [x, y, z], s: [Math.cos(a) * r, 2.2 + (hash(i + 0.57) - 0.5) * r * 0.5, Math.sin(a) * r],
        c: `rgb(${c[0]},${c[1]},${c[2]})`, d: Math.min(1, Math.max(0, y) / 4.2) * 0.7 + hash(i + 0.73) * 0.3,
        w: hash(i + 0.91), sz
      });
    };
    for (const [y0, H, R, side, top, cnt, inner, quilt] of CAKE_TIERS) {
      const ribs = Math.round(R * 13), S = P(side), T = P(top), G = P('gold');
      // 侧面：竖向条纹明暗 0.84 + 0.16·cos(a·ribs)，越往上越亮；底层叠两组斜线组成金色菱格
      for (let j = 0; j < cnt * 0.6; j++) {
        const h0 = n, a = hash(h0 + 0.13) * TAU, t = hash(h0 + 0.27);
        let col = cakeShade(cakeMixC(S, T, t * 0.4), (0.84 + 0.16 * Math.cos(a * ribs)) * (0.78 + 0.3 * t));
        if (quilt) {
          const u1 = ((a * ribs / TAU / 2 + t * 1.6) % 1 + 1) % 1, u2 = ((a * ribs / TAU / 2 - t * 1.6) % 1 + 1) % 1;
          if (Math.abs(u1 - 0.5) < 0.06 || Math.abs(u2 - 0.5) < 0.06) col = cakeShade(G, 1.05);
        }
        add(Math.cos(a) * R, y0 + t * H, Math.sin(a) * R, col);
      }
      // 顶面：按面积均匀取样，留出上一层压住的圆
      for (let j = 0; j < cnt * 0.3; j++) {
        const h0 = n, a = hash(h0 + 0.13) * TAU, r = Math.sqrt(mix(inner * inner, R * R, hash(h0 + 0.27)));
        add(Math.cos(a) * r, y0 + H, Math.sin(a) * r, cakeShade(T, 0.85 + 0.25 * hash(h0 + 0.41)));
      }
    }
    // 奶油花：底层边上 14 朵、中层 10 朵，每朵是一段向上收拢的螺旋（原作转 3.2 圈）
    const rosette = (cx, cy, cz, tip) => {
      for (let j = 0; j < 12; j++) {
        const t = j / 12, a = t * TAU * 3.2, r = 0.135 * (1 - t);
        add(cx + Math.cos(a) * r, cy + t * 0.18, cz + Math.sin(a) * r, cakeMixC(P('cream'), P(tip), t), 1.2);
      }
    };
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; rosette(Math.cos(a) * 2.08, 1.21, Math.sin(a) * 2.08, 't1b'); }
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; rosette(Math.cos(a) * 1.46, 2.21, Math.sin(a) * 1.46, 'gold'); }
    // 中层的珍珠链：8 段下垂的弧
    for (let j = 0; j < 110; j++) {
      const a = j / 110 * TAU, u = ((a * 8 / TAU) % 1 + 1) % 1;
      add(Math.cos(a) * 1.65, 1.21 + 0.74 - 0.24 * Math.sin(Math.PI * u), Math.sin(a) * 1.65, j % 2 ? P('cream') : P('white'), 1.3);
    }
    // 托盘：一圈金色的环
    for (let j = 0; j < 200; j++) {
      const h0 = n, a = hash(h0 + 0.13) * TAU, r = mix(2.3, 2.7, hash(h0 + 0.27));
      add(Math.cos(a) * r, 0.02, Math.sin(a) * r, cakeMixC(P('plate'), P('rim'), hash(h0 + 0.41)));
    }
    // 蜡烛：彩色与白色相间的斜条纹
    for (const [x, z, h, col] of CAKE_CANDLES) {
      for (let j = 0; j < 28; j++) {
        const t = j / 27, a = j * 2.4;
        const stripe = ((a / TAU + t * h * 3.2) % 1 + 1) % 1 < 0.5;
        add(x + Math.cos(a) * 0.05, CAKE_TOP + t * h, z + Math.sin(a) * 0.05, stripe ? cakeShade(cakeHex(col), 1.05) : [235, 235, 235], 1.1);
      }
    }
    return (cakePoints.t = pts);
  }
  // 烟花粒子 i 在爆开 dt 秒后的位置：球形均匀散开，环形压扁成椭圆，爱心按 16sin³t / 13cos t − 5cos 2t − 2cos 3t − cos 4t 的心形线；都带一点下坠
  function cakeFwPos(f, i, dt) {
    const [, shape, ox, oy, R] = f, o = out3(clamp(dt / 0.85)), g = 16 * dt * dt;
    if (shape === 'heart') {
      const t = i / CAKE_FW_N * TAU, v = i % 3 === 0 ? 0.6 + 0.3 * hash(i + 76000) : 1;
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [ox + hx * R / 16 * v * o, oy - hy * R / 16 * v * o + g];
    }
    const a = i / CAKE_FW_N * TAU + hash(i + 77000) * 0.3;
    const v = shape === 'ring' ? 0.94 + 0.12 * hash(i + 78000) : 0.55 + 0.45 * hash(i + 79000);
    return [ox + Math.cos(a) * R * v * o, oy + Math.sin(a) * R * v * o * (shape === 'ring' ? 0.55 : 0.9) + g];
  }

  // @element 47
  // 47 星光聚成蛋糕：四周散开的星点旋着飞进来，低处先到，聚成一座粉金三层蛋糕；蜡烛依次点亮，浮出「生日快乐」；
  // 光标点「吹灭蜡烛」，火焰被风吹斜后熄灭冒烟，天上接连炸开球形、环形和爱心烟花；最后蛋糕散回星点
  CELLS[46] = (k, w, h, u) => {
    const bg = k.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, '#0B0716'); bg.addColorStop(1, '#1C1026');
    k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
    // 聚拢进度：0.15–2.6 秒聚成蛋糕，5.2–6.3 秒散回去；0 秒和 6.4 秒都是散开的星点
    const prog = inOut3(seg(u, CAKE_GATHER[0], CAKE_GATHER[1])) * (1 - inOut3(seg(u, CAKE_SCATTER[0], CAKE_SCATTER[1])));
    // 背景星与上升的光尘（光尘随蛋糕成形变亮，原作 uReveal）
    for (let i = 0; i < 40; i++) {
      const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 71000) * TAU);
      k.fillStyle = `rgba(235,225,255,${0.08 + 0.28 * tw * hash(i + 71500)})`;
      k.fillRect(hash(i + 72000) * CW, hash(i + 72500) * CH * 0.8, 1.2, 1.2);
    }
    k.save(); k.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const life = (hash(i + 73000) + (1 + (i % 2)) * u / CYC) % 1;
      const x = hash(i + 73500) * CW + 8 * Math.sin(TAU * u / CYC + hash(i + 74000) * TAU), y = CH - life * CH * 0.9;
      k.fillStyle = i % 2 ? 'rgba(255,204,115,1)' : 'rgba(255,140,178,1)';
      k.globalAlpha = 0.55 * Math.sin(life * Math.PI) * (0.3 + 0.7 * prog);
      k.fillRect(x, y, 1.4, 1.4);
    }
    k.globalAlpha = 1;
    k.globalCompositeOperation = 'source-over';
    // 蛋糕左右轻轻摆 ±0.45 rad，视线向下 0.3 rad，近大远小
    const yaw = 0.45 * Math.sin(TAU * u / CYC), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const PC = Math.cos(CAKE_PITCH), PS = Math.sin(CAKE_PITCH);
    const proj = (x, y, z) => {
      const X = x * cy + z * sy, Z = -x * sy + z * cy;
      const zz = y * PS + Z * PC, s = CAKE_D / (CAKE_D - zz);
      return [CAKE_CX + X * CAKE_S * s, CAKE_BY - (y * PC - Z * PS) * CAKE_S * s, Z, s];
    };
    // 每根蜡烛的点亮程度：2.45 秒起每隔 0.14 秒点亮一根；3.75 秒吹灭，各自再晚 0.18–0.48 秒熄灭（原作 0.18 + 0.3·rnd）
    const outAt = i => CAKE_BLOW + 0.18 + 0.3 * hash(i + 75000);
    const lit = CAKE_CANDLES.map((c, i) => clamp((u - CAKE_LIGHT - i * CAKE_LIGHT_GAP) / 0.25) * (1 - clamp((u - outAt(i)) / 0.25)));
    const light = lit.reduce((a, b) => a + b, 0) / lit.length;
    // 托盘下的暖光，随蜡烛点亮变亮
    const [gx, gy] = proj(0, 0, 0);
    xmasGlow(k, gx, gy, 120, (0.12 + 0.16 * light) * prog, 'gold');
    // 蛋糕点：原作的聚拢公式 p = (进度·1.7 − 延迟) / 0.7，e = 1 − (1 − p)³；没到位时绕竖轴多转 (1 − e)·(2.4 + 2.2·rnd) rad
    for (const p of cakePoints()) {
      const pp = clamp((prog * 1.7 - p.d) / 0.7), e = 1 - Math.pow(1 - pp, 3);
      const ang = (1 - e) * (2.4 + p.w * 2.2), ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = ca * p.s[0] - sa * p.s[2], sz = sa * p.s[0] + ca * p.s[2];
      const [X, Y, Z, s] = proj(mix(sx, p.p[0], e), mix(p.s[1], p.p[1], e), mix(sz, p.p[2], e));
      if (X < -4 || X > CW + 4 || Y < -4 || Y > CH + 4) continue;
      // 散开时像星星一样闪；聚成蛋糕后背面的点暗一些，显出前后
      const tw = 0.7 + 0.3 * Math.sin(TAU * 2 * u / CYC + p.w * 40);
      const depth = 0.5 + 0.5 * clamp((Z + 2.3) / 4.6);
      k.globalAlpha = Math.min(1, mix(0.5 * tw, 0.9 * mix(1, depth, e), e));
      const d = (1.1 + 0.5 * p.sz) * s;
      k.fillStyle = p.c; k.fillRect(X - d / 2, Y - d / 2, d, d);
    }
    k.globalAlpha = 1;
    // 火焰、烛光和烟花用叠加混合，越叠越亮
    k.globalCompositeOperation = 'lighter';
    // 火焰：泪滴形，高度按原作 0.52·大小·(0.86 + 0.14·sin) 抖动；吹灭时被风吹斜（原作风力 sin(min(1, 1.4k)·π)·0.5）
    const wk = seg(u, CAKE_BLOW, CAKE_BLOW + 0.9), wind = Math.sin(Math.min(1, wk * 1.4) * Math.PI) * 0.5 * (wk > 0 && wk < 1 ? 1 : 0);
    CAKE_CANDLES.forEach(([x, z, hgt, , big], i) => {
      const [X, Y, , s] = proj(x, CAKE_TOP + hgt, z), L = lit[i];
      if (L > 0) {
        const H = 0.52 * big * (0.86 + 0.14 * Math.sin(TAU * 9 * u / CYC + i * 2.1)) * mix(0.25, 1, L) * CAKE_S * s * 0.5;
        const tx = X + wind * H * 1.4;
        xmasGlow(k, X, Y - H * 0.5, H * 2.4, 0.55 * L, 'gold');
        const fg = k.createLinearGradient(0, Y, 0, Y - H);
        fg.addColorStop(0, `rgba(90,130,255,${0.7 * L})`); fg.addColorStop(0.18, `rgba(255,150,50,${L})`);
        fg.addColorStop(0.55, `rgba(255,236,180,${L})`); fg.addColorStop(1, `rgba(255,120,40,${0.6 * L})`);
        k.fillStyle = fg; k.beginPath(); k.moveTo(tx, Y - H);
        k.quadraticCurveTo(X + H * 0.34, Y - H * 0.25, X, Y); k.quadraticCurveTo(X - H * 0.34, Y - H * 0.25, tx, Y - H);
        k.fill();
      }
      // 熄灭后冒一缕烟：6 颗灰点在 1.4 秒里边飘边升边淡
      const dt = u - outAt(i) - 0.1;
      if (dt > 0 && dt < 1.4) {
        for (let j = 0; j < 6; j++) {
          const q = dt - j * 0.08; if (q <= 0) continue;
          k.fillStyle = `rgba(205,200,215,${0.32 * (1 - dt / 1.4)})`;
          k.beginPath(); k.arc(X + 4 * Math.sin(q * 5 + i) + wind * 6, Y - 3 - q * 22, 1 + q * 1.6, 0, TAU); k.fill();
        }
      }
    });
    // 烟花：爆开瞬间一团闪光，粒子拖一小段尾巴，1.3 秒淡完
    for (const f of CAKE_FW) {
      const dt = u - f[0];
      if (dt <= 0 || dt >= CAKE_FW_LIFE) continue;
      if (dt < 0.25) xmasGlow(k, f[2], f[3], 28, 0.7 * (1 - dt / 0.25), 'gold');
      const a = Math.pow(1 - dt / CAKE_FW_LIFE, 1.5);
      k.lineWidth = 1.4; k.lineCap = 'round';
      for (let i = 0; i < CAKE_FW_N; i++) {
        const [x1, y1] = cakeFwPos(f, i, dt), [x0, y0] = cakeFwPos(f, i, Math.max(0, dt - 0.07));
        k.strokeStyle = i % 2 ? f[5] : f[6]; k.globalAlpha = a;
        k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
      }
      k.globalAlpha = 1;
    }
    k.restore();
    // 文字：2.75–3.25 秒浮出「生日快乐」与提示；吹灭后提示换成祝福；5.1–5.6 秒淡出
    const T = inOut3(seg(u, 2.75, 3.25)) * (1 - inOut3(seg(u, 5.1, 5.6)));
    if (T > 0) {
      const TX = 405, rise = 6 * (1 - T);
      k.save(); k.globalAlpha = T; k.textAlign = 'center';
      const tg = k.createLinearGradient(TX - 60, 0, TX + 60, 0);
      tg.addColorStop(0, '#ffd36b'); tg.addColorStop(0.5, '#fff1d6'); tg.addColorStop(1, '#ff8fb8');
      k.shadowColor = 'rgba(255,170,190,0.7)'; k.shadowBlur = 14;
      k.font = `600 32px ${SANS}`; k.fillStyle = tg; k.fillText('生日快乐', TX, 96 + rise);
      k.shadowBlur = 0;
      txt(k, 'Happy Birthday', TX, 114 + rise, `italic 11px Georgia, serif`, 'rgba(255,225,235,0.75)', 'center');
      const sw = clamp((u - CAKE_BLOW) / 0.25);
      k.globalAlpha = T * (1 - sw); txt(k, '许个愿，再吹灭蜡烛', TX, 138 + rise, `13px ${SANS}`, 'rgba(255,240,230,0.9)', 'center');
      k.globalAlpha = T * sw; txt(k, '愿望已启程 · 愿你岁岁欢喜', TX, 138 + rise, `13px ${SANS}`, 'rgba(255,240,230,0.9)', 'center');
      // 「吹灭蜡烛」按钮：点完 0.1 秒后淡掉
      const BA = T * (1 - inOut3(seg(u, CAKE_BLOW + 0.1, CAKE_BLOW + 0.4)));
      if (BA > 0) {
        const press = clamp(1 - Math.abs(u - (CAKE_BLOW - 0.1)) / 0.1), bs = 1 - 0.06 * press;
        k.globalAlpha = BA; k.translate(TX, 166 + rise); k.scale(bs, bs);
        rr(k, -44, -13, 88, 26, 13); k.fillStyle = 'rgba(255,120,160,0.22)'; k.fill();
        k.strokeStyle = 'rgba(255,190,210,0.8)'; k.lineWidth = 1; k.stroke();
        txt(k, '吹灭蜡烛', 0, 0, `500 12px ${SANS}`, '#fff3f6', 'center', 'middle');
      }
      k.restore();
    }
    // 光标：3.0 秒从右下进来，3.65 秒按下按钮，之后移出画面
    if (u > 2.9 && u < 4.7) {
      const [px, py] = path([[2.95, 560, 240], [3.45, 425, 172], [3.8, 425, 172], [4.6, 560, 240]], u);
      ripple(k, 425, 172, (u - (CAKE_BLOW - 0.1)) / 0.5);
      cursor(k, px, py, clamp(1 - Math.abs(u - (CAKE_BLOW - 0.1)) / 0.1));
    }
  };
  // @shared
  // 冰霜松针圣诞树（48）。思路参考用户提供的本地页面「圣诞树.html」（Merry Christmas · 2026，冰雪星夜主题）。
  // 原页面没有作者与许可信息，只照它的做法用 Canvas 2D 独立重写，未使用原页面的代码；
  // 沿用的是公开可见的做法与参数：16 层枝条 + 顶部 16 根短枝的树形、沿枝条撒短针叶并按霜白程度分 24 档颜色、
  // 雾团 / 小灯 / 雪花 / 装饰球 / 螺旋光带的分布、由下往上逐段长出的绽放、横向拉长的星芒，以及几种烟花的速度、阻力和重力
  const FRS_TOP = -1.02, FRS_BASE = 0.62, FRS_DENS = 0.94;
  // 树在卡片里约 172 px 高，只有原页面约 1/3，面积约 1/9：针叶、雾团等按比例抽样，密度看起来和原作接近；
  // 针叶同时加长一些，免得缩小后只剩一颗颗点
  const FRS_KEEP = { needle: 0.15, puff: 0.2, light: 0.4, flake: 0.45 };
  const FRS_NEEDLE = 1.5;
  // 投影：原页面的相机距离 3.42；FOCAL 让树干中心处 1 个单位约 88 px，CX / CY 是树在卡片里的中心
  const FRS_CAM = 3.42, FRS_FOCAL = 300, FRS_CX = 270, FRS_CY = 104;
  // 冰雪星夜主题配色（原页面 ice 主题）
  const FRS_PAL = {
    bgCenter: [11, 29, 58], bgMid: [7, 19, 39], bgEdge: [2, 6, 14], aura: [48, 140, 226],
    deep: [16, 48, 88], mid: [86, 170, 218], top: [248, 253, 255],
    ribbonOuter: [68, 195, 255], ribbonMid: [175, 240, 255], starTint: [115, 215, 255], starFlare: [52, 155, 255]
  };
  // 5 种装饰球：高光 / 主色 / 暗部 / 反光边 / 外圈光；按 0.34 / 0.54 / 0.78 / 0.90 的累计概率挑
  const FRS_BAUBLES = [
    ['#fffbe0', '#f0b238', '#693b04', 'rgba(255,228,140,0.52)', 'rgba(255,198,75,0.42)'],
    ['#fffdf0', '#f7cf6a', '#7d5510', 'rgba(255,240,175,0.48)', 'rgba(255,224,120,0.38)'],
    ['#f2feff', '#6bc5e8', '#174b6e', 'rgba(175,240,255,0.55)', 'rgba(110,215,255,0.42)'],
    ['#e8fcff', '#4ea8d4', '#103a59', 'rgba(150,226,255,0.5)', 'rgba(85,195,255,0.36)'],
    ['#ffffff', '#d2e2f0', '#4e647d', 'rgba(240,250,255,0.55)', 'rgba(205,238,255,0.36)']
  ];
  // 针叶 24 档颜色：霜白程度 0→1 依次是暗蓝 → 冰川蓝 → 雪白
  const FRS_BINS = (() => {
    const out = [];
    for (let i = 0; i < 24; i++) {
      const f = i / 23, P = FRS_PAL;
      const c = f > 0.64 ? lerpC(P.mid, P.top, (f - 0.64) / 0.36)
        : f > 0.30 ? lerpC(P.deep, P.mid, (f - 0.30) / 0.34)
        : P.deep.map(v => Math.round(v * (0.55 + 0.45 * f / 0.30)));
      out.push(rgb(c));
    }
    return out;
  })();
  // 带种子的伪随机数：每次生成的树都一样
  function frsRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0; let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // 生成整棵树的部件（只算一次）。坐标：y 向下为正，树尖 FRS_TOP、树干底约 0.94；b = 出现时刻（绽放进度 0..1）
  function frsTree() {
    if (frsTree.c) return frsTree.c;
    const rnd = frsRand(0x2f6b1d3), R = (a, b) => a + (b - a) * rnd();
    const T = { needle: [], puff: [], light: [], flake: [], bauble: [], trunk: [], ribbon: [], bead: [] };
    for (let i = 0; i < 22; i++) for (let j = 0; j < 8; j++) {
      const t = i / 21, a = j / 8 * TAU + R(-0.3, 0.3), r = (0.024 + 0.012 * t) * R(0.6, 1), s = Math.round(R(14, 28));
      T.trunk.push({ x: Math.cos(a) * r, y: 0.66 + 0.28 * t, z: Math.sin(a) * r, sz: 0.019 + 0.007 * t, c: `rgb(${s},${s + 8},${s + 18})`, b: 0.02 });
    }
    // 16 层枝条，越往下越长、越多、越下垂；再加 16 根顶部短枝把树尖补满
    const br = [];
    for (let tier = 0; tier < 16; tier++) {
      const f = tier / 15, y0 = FRS_TOP + 0.06 + Math.pow(f, 1.04) * (FRS_BASE - FRS_TOP + 0.08);
      const maxLen = 0.085 + Math.pow(f, 1.06) * 0.9, n = Math.round(6 + 11 * f), off = tier * 0.83 + R(-0.18, 0.18);
      for (let i = 0; i < n; i++) {
        br.push({ f, y0: y0 + R(-0.022, 0.022), az: off + i / n * TAU + R(-0.16, 0.16), L: maxLen * R(0.84, 1.12),
          droop: (0.04 + 0.24 * f) * R(0.82, 1.22), bend: R(-0.22, 0.22) });
      }
    }
    for (let i = 0; i < 16; i++) {
      const f = R(0, 0.15);
      br.push({ f, y0: FRS_TOP + 0.03 + 0.22 * f, az: R(0, TAU), L: 0.045 + 0.28 * f, droop: 0.02 + 0.06 * f, bend: R(-0.16, 0.16) });
    }
    const pt = (b, s) => {
      const r = 0.015 + s * b.L, a = b.az + b.bend * Math.sin(s * Math.PI);
      return [Math.cos(a) * r, b.y0 - 0.10 * b.L * s + b.droop * s * s, Math.sin(a) * r];
    };
    // 一簇针叶：方向沿枝条切线再加随机；霜白程度 = 离枝尖多近 + 是否朝上 + 随机
    const needles = (x, y, z, tx, tz, n, exp, tip, birth) => {
      for (let q = 0; q < n; q++) {
        if (rnd() > FRS_DENS) continue;
        const keep = rnd() < FRS_KEEP.needle;
        const dx = tx * 0.68 + R(-1, 1), dy = R(-0.38, 0.78), dz = tz * 0.68 + R(-1, 1);
        const m = Math.hypot(dx, dy, dz) || 1, len = R(0.013, 0.030) * (0.76 + 0.45 * tip) * FRS_NEEDLE;
        const fr = clamp(exp * 0.65 + tip * 0.42 + (dy / m < 0.12 ? 0.28 : -0.14) + R(-0.16, 0.22));
        const jx = R(-0.014, 0.014), jy = R(-0.009, 0.009), jz = R(-0.014, 0.014), a = R(0.62, 0.98), bb = clamp(birth + R(-0.04, 0.04), 0, 0.85);
        if (keep) T.needle.push({ x: x + jx, y: y + jy, z: z + jz, dx: dx / m * len, dy: dy / m * len, dz: dz / m * len, bin: Math.min(23, Math.floor(fr * 24)), a, b: bb });
      }
    };
    for (const b of br) {
      const base = (1 - b.f) * 0.56, steps = Math.max(5, Math.round(b.L * 23));
      for (let i = 1; i <= steps; i++) {
        const s = i / steps, [x, y, z] = pt(b, s), [px, , pz] = pt(b, Math.max(0, s - 0.05));
        let ux = x - px, uz = z - pz; const um = Math.hypot(ux, uz) || 1; ux /= um; uz /= um;
        const exp = clamp(0.92 * s + 0.22 * (1 - b.f)), tip = s > 0.72 ? (s - 0.72) / 0.28 : 0;
        needles(x, y, z, ux, uz, Math.round(4 + 5 * s), exp, tip, base + 0.08 * s);
        if (s > 0.18 && rnd() < 0.70) {
          const sz = R(0.015, 0.034) * (0.65 + 0.55 * s), a = R(0.24, 0.55), tint = rnd() < 0.36, dy = R(0.005, 0.016);
          if (rnd() < FRS_KEEP.puff) T.puff.push({ x, y: y - dy, z, sz, a, tint, b: base + 0.10 * s });
        }
        // 每隔一段向两侧分出小枝，小枝上也撒针叶
        if (s > 0.22 && s < 0.95 && i % 2 === 0) {
          const sl = b.L * (1 - 0.48 * s) * R(0.26, 0.44);
          for (const side of [-1, 1]) {
            const ang = Math.atan2(uz, ux) + side * R(0.52, 0.92), sx = Math.cos(ang), sz2 = Math.sin(ang), sub = Math.max(2, Math.round(sl * 17));
            for (let j = 1; j <= sub; j++) {
              const v = j / sub, bx = x + sx * sl * v, by = y + sl * v * 0.14 + 0.02 * v * v, bz = z + sz2 * sl * v;
              needles(bx, by, bz, sx, sz2, Math.round(2 + 3 * v), clamp(exp + 0.14), v, base + 0.08 * s + 0.04 * v);
              if (v > 0.55 && rnd() < 0.22) {
                const psz = R(0.012, 0.024), pa = R(0.22, 0.46);
                if (rnd() < FRS_KEEP.puff) T.puff.push({ x: bx, y: by, z: bz, sz: psz, a: pa, tint: false, b: base + 0.1 * s });
              }
            }
          }
        }
        if (s > 0.32 && rnd() < 0.10) {
          const sz = R(0.022, 0.048), sp = R(1.6, 4), warm = rnd() < 0.22, ph = R(0, TAU);
          if (rnd() < FRS_KEEP.light) T.light.push({ x, y, z, sz, sp, warm, ph, b: base + 0.15 });
        }
      }
      if (b.f > 0.16 && rnd() < 0.30) {
        const [x, y, z] = pt(b, R(0.84, 1.03)), sz = R(0.024, 0.046), spin = R(-0.32, 0.32), a = R(0.58, 0.94), rot = R(0, TAU);
        if (rnd() < FRS_KEEP.flake) T.flake.push({ x, y, z, sz, spin, a, rot, b: base + 0.18 });
      }
    }
    // 56 个装饰球：按黄金角绕树一圈圈往下排，越往下离中心越远
    for (let i = 0; i < 56; i++) {
      const t = (i + 0.5) / 56, f = 0.15 + Math.pow(t, 0.72) * 0.85, y = FRS_TOP + 0.17 + f * (FRS_BASE - FRS_TOP + 0.22) + R(-0.028, 0.028);
      const r = (0.085 + Math.pow(f, 1.06) * 0.88) * R(0.75, 0.95), a = i * 2.399963 + R(-0.2, 0.2), roll = rnd();
      const st = roll < 0.34 ? 0 : roll < 0.54 ? 1 : roll < 0.78 ? 2 : roll < 0.90 ? 3 : 4;
      T.bauble.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, sz: R(0.040, 0.056) * (0.8 + 0.3 * f), st, b: (1 - f) * 0.56 + 0.18 });
    }
    // 螺旋光带：从树尖绕 4.95 圈到树底；原作 420 段，这里隔一段取一段；每 4 段一颗亮珠
    for (let i = 0; i <= 420; i += 2) {
      const t = i / 420, a = t * 4.95 * TAU + 1.05, y = FRS_TOP + 0.06 + Math.pow(t, 1.02) * (FRS_BASE - FRS_TOP + 0.33);
      const r = 0.05 + Math.pow(t, 0.94) * 1.04 + Math.sin(3.5 * Math.PI * t) * 0.018;
      T.ribbon.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, t, b: 0.22 + (1 - t) * 0.55 });
      if (i % 4 === 0) T.bead.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, t, sz: 0.015 + 0.016 * t, b: 0.22 + (1 - t) * 0.55 });
    }
    return (frsTree.c = T);
  }
  // 发光贴图：中心白、往外过渡到给定颜色再透明；按颜色缓存
  function frsGlow(c) {
    const C = frsGlow.c || (frsGlow.c = {}), key = c.join(',');
    if (C[key]) return C[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.26, `rgba(${key},0.74)`);
    g.addColorStop(0.62, `rgba(${key},0.18)`); g.addColorStop(1, `rgba(${key},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (C[key] = cv);
  }
  // 装饰球贴图：外圈光 + 左上高光到右下暗部的球体 + 右下反光边 + 左上椭圆高光
  function frsBauble(st) {
    const C = frsBauble.c || (frsBauble.c = []);
    if (C[st]) return C[st];
    const [hi, mid, dark, rim, glow] = FRS_BAUBLES[st], s = 96, c = s / 2, rad = 28;
    const cv = document.createElement('canvas'); cv.width = cv.height = s;
    const x = cv.getContext('2d');
    const au = x.createRadialGradient(c, c, rad * 0.45, c, c, s * 0.5);
    au.addColorStop(0, glow); au.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = au; x.fillRect(0, 0, s, s);
    const g = x.createRadialGradient(c - rad * 0.34, c - rad * 0.36, rad * 0.07, c + rad * 0.12, c + rad * 0.16, rad * 1.12);
    g.addColorStop(0, hi); g.addColorStop(0.32, mid); g.addColorStop(0.84, dark); g.addColorStop(1, '#060b14');
    x.beginPath(); x.arc(c, c, rad, 0, TAU); x.fillStyle = g; x.fill();
    x.save(); x.clip();
    const rg = x.createRadialGradient(c + rad * 0.44, c + rad * 0.54, rad * 0.1, c + rad * 0.44, c + rad * 0.54, rad * 0.9);
    rg.addColorStop(0, rim); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, s, s);
    x.beginPath(); x.ellipse(c - rad * 0.34, c - rad * 0.36, rad * 0.24, rad * 0.15, -Math.PI / 4, 0, TAU);
    x.fillStyle = 'rgba(255,255,255,0.92)'; x.fill();
    x.restore();
    return (C[st] = cv);
  }
  // 六瓣雪花贴图：每瓣一根主干、两对斜枝，带淡蓝光晕
  function frsFlake() {
    if (frsFlake.c) return frsFlake.c;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const x = cv.getContext('2d');
    x.translate(64, 64); x.strokeStyle = '#f2fcff'; x.lineCap = 'round';
    x.shadowColor = 'rgba(140,220,255,0.9)'; x.shadowBlur = 10;
    for (let i = 0; i < 6; i++) {
      x.rotate(Math.PI / 3);
      x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -48); x.stroke();
      x.lineWidth = 3.5;
      for (const [d, l] of [[18, 14], [32, 11]]) {
        x.beginPath(); x.moveTo(0, -d); x.lineTo(-l, -d - l); x.moveTo(0, -d); x.lineTo(l, -d - l); x.stroke();
      }
    }
    return (frsFlake.c = cv);
  }
  // 绽放：部件在出现时刻 b 之后 0.24 的进度内长出来；没长好的部件绕树干旋转 1.6 弧度、往里收、往下沉。
  // 返回 [x, y, z, ease]，ease ≤ 0 表示还看不见
  function frsBloom(p, rev) {
    const lr = clamp((rev - p.b) / 0.24);
    if (lr <= 0.005) return null;
    const e = 1 - Math.pow(1 - lr, 3), un = 1 - e, a = un * 1.6, ca = Math.cos(a), sa = Math.sin(a);
    const rx = p.x * ca - p.z * sa, rz = p.x * sa + p.z * ca;
    return [mix(p.x, rx * 0.55, un), p.y + un * 0.28, mix(p.z, rz * 0.55, un), e];
  }
  // 透视投影：先绕竖轴转 yaw，再绕横轴俯仰 pitch；返回 [屏幕 x, 屏幕 y, 深度 rz, 缩放 sc]（rz 越大越近）
  function frsProj(x, y, z, cy, sy, cp, sp) {
    const rx = x * cy - z * sy, rz1 = x * sy + z * cy;
    const ry = y * cp - rz1 * sp, rz = y * sp + rz1 * cp, sc = FRS_FOCAL / (FRS_CAM - rz);
    return [FRS_CX + rx * sc, FRS_CY + (ry + 0.04) * sc, rz, sc];
  }
  // 树顶星：横向拉长的镜头光 + 细亮芯 + 圆形光晕 + 4 / 4 / 8 三组尖芒；r 由透视缩放决定
  function frsStar(k, x, y, sc, t, a) {
    if (a <= 0.01) return;
    const P = FRS_PAL, pulse = 0.94 + 0.08 * Math.sin(t * 2.6), r = sc * 0.145 * pulse * (0.4 + 0.6 * a);
    const col = (c, al) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;
    k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = a;
    // 原页面光芒下限 18 px / 4 px 是按整屏定的，卡片里按比例缩成 8 / 2
    const fRx = Math.min(CW * 0.46, r * 9.6), fRy = Math.max(8, r * 0.72);
    const oval = (rx, ry, stops) => {
      k.save(); k.translate(x, y); k.scale(rx / ry, 1);
      const g = k.createRadialGradient(0, 0, 0, 0, 0, ry);
      for (const [o, c] of stops) g.addColorStop(o, c);
      k.fillStyle = g; k.beginPath(); k.arc(0, 0, ry, 0, TAU); k.fill(); k.restore();
    };
    oval(fRx, fRy, [[0, 'rgba(255,255,255,0.88)'], [0.2, col(P.starTint, 0.54)], [0.5, col(P.starFlare, 0.22)], [0.8, col(P.starFlare, 0.05)], [1, 'rgba(0,0,0,0)']]);
    oval(fRx * 0.62, Math.max(2, r * 0.16), [[0, 'rgba(255,255,255,0.96)'], [0.32, col(P.starTint, 0.55)], [0.72, col(P.starFlare, 0.12)], [1, 'rgba(0,0,0,0)']]);
    oval(r * 2.25, r * 2.25, [[0, 'rgba(255,255,255,0.96)'], [0.18, col(P.starTint, 0.62)], [0.45, col(P.starFlare, 0.22)], [1, 'rgba(0,0,0,0)']]);
    k.translate(x, y);
    for (const [n, len, wd, rot, al] of [[4, 2.15, 0.085, 0, 1], [4, 1.58, 0.068, Math.PI / 4, 0.88], [8, 1.15, 0.042, Math.PI / 8 + Math.sin(t * 0.6) * 0.025, 0.72]]) {
      k.save(); k.rotate(rot);
      for (let i = 0; i < n; i++) {
        k.rotate(TAU / n);
        const g = k.createLinearGradient(0, 0, 0, -len * r);
        g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(0.42, col(P.starTint, al * 0.6)); g.addColorStop(1, 'rgba(0,0,0,0)');
        k.fillStyle = g; k.beginPath(); k.moveTo(-wd * r, 0); k.lineTo(0, -len * r); k.lineTo(wd * r, 0); k.closePath(); k.fill();
      }
      k.restore();
    }
    k.fillStyle = '#ffffff'; k.beginPath(); k.arc(0, 0, r * 0.18, 0, TAU); k.fill();
    k.restore();
  }
  // 烟花时刻表：[炸开时刻 秒, x, y（占卡片宽 / 高的比例）, 样式]；样式 < 0.38 菊花、< 0.64 金柳、< 0.86 双环、其余闪烁。
  // 2.9 秒树长好时照原页面「齐放」的位置在树两侧连放 6 发，其余时间零星几发；只放在树的两侧，不挡树。
  // 年龄按周期取模：周期末没放完的烟花接到下一周期开头，首尾无缝
  const FRS_FW_PLAN = [
    [0.6, 0.18, 0.30, 0.45], [1.5, 0.83, 0.26, 0.20], [1.62, 0.15, 0.40, 0.72],
    [3.5, 0.12, 0.22, 0.15], [3.62, 0.24, 0.14, 0.50], [3.73, 0.78, 0.16, 0.88],
    [3.85, 0.90, 0.24, 0.30], [3.96, 0.14, 0.46, 0.68], [4.08, 0.87, 0.46, 0.10],
    [5.3, 0.80, 0.30, 0.95], [5.42, 0.20, 0.24, 0.40]
  ];
  // 冰雪星夜主题的 4 组烟花色
  const FRS_FW_PAL = [
    [[255, 252, 224], [255, 224, 128], [255, 186, 68]], [[230, 252, 255], [130, 222, 255], [70, 170, 255]],
    [[255, 244, 214], [255, 196, 122], [140, 220, 255]], [[255, 232, 245], [255, 175, 212], [160, 228, 255]]
  ];
  // 每发火星数：原页面 105–130，卡片小，按约 55% 取；距离单位 = 卡片短边（原页面是屏幕短边）
  const FRS_FW_KEEP = 0.55, FRS_UNIT = Math.min(CW, CH);
  function frsFireworks() {
    if (frsFireworks.c) return frsFireworks.c;
    frsFireworks.c = FRS_FW_PLAN.map(([t, nx, ny, roll], idx) => {
      const rnd = frsRand(0x51a7 + idx * 977), R = (a, b) => a + (b - a) * rnd();
      const style = roll < 0.38 ? 'chrys' : roll < 0.64 ? 'willow' : roll < 0.86 ? 'double' : 'crackle';
      const pal = FRS_FW_PAL[Math.floor(rnd() * 4)], pal2 = style === 'double' ? FRS_FW_PAL[Math.floor(rnd() * 4)] : pal;
      const scale = 0.18 + 0.13 * rnd(), wil = style === 'willow';
      const n = Math.round(FRS_FW_KEEP * (wil ? 105 : style === 'double' ? 130 : style === 'crackle' ? 115 : 120));
      const ps = [];
      for (let i = 0; i < n; i++) {
        const th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), inner = style === 'double' && i < n * 0.42;
        const sp = (style === 'double' ? (inner ? R(0.44, 0.56) : R(0.86, 1.04))
          : wil ? 0.30 + Math.pow(rnd(), 0.55) * 0.78 : 0.35 + Math.pow(rnd(), 0.5) * 0.78) * scale;
        const pp = inner ? pal2 : pal;
        // 每秒速度乘以 drag：换成指数衰减率 k = −ln(drag)，位置就能按时间直接算，不用逐帧积分
        ps.push({ vx: Math.sin(ph) * Math.cos(th) * sp, vy: Math.sin(ph) * Math.sin(th) * sp,
          life: wil ? R(2.8, 4.2) : R(1.8, 3.0), k: -Math.log(wil ? 0.36 : 0.24), g: wil ? 0.085 : 0.048,
          size: (wil ? R(1.4, 2.9) : R(1.5, 3.3)) * 0.6, tw: rnd() * TAU, col: pp[Math.floor(rnd() * pp.length)] });
      }
      const dur = R(0.58, 0.92), sx = clamp(nx + R(-0.05, 0.05), 0.05, 0.95);
      return { t, x: nx * CW, y: ny * CH, sx: sx * CW, dur, col: pal[1], crackle: style === 'crackle', ps, life: Math.max(...ps.map(p => p.life)) };
    });
    return frsFireworks.c;
  }
  // 火星在炸开 a 秒后的位置（单位：卡片短边）：水平只有阻力，竖直再加重力
  function frsFwPos(p, a) {
    const e = (1 - Math.exp(-p.k * a)) / p.k, gk = p.g / p.k;
    return [p.vx * e, gk * a + (p.vy - gk) * e];
  }
  function frsDrawFireworks(k, u) {
    k.save(); k.globalCompositeOperation = 'lighter';
    for (const fw of frsFireworks()) {
      // 从发射算起的时间（按周期取模），前 dur 秒是升空，之后是炸开
      const since = (((u - (fw.t - fw.dur)) % CYC) + CYC) % CYC;
      if (since < fw.dur) {
        const pos = q => { const e = 1 - Math.pow(1 - clamp(q), 2.2); return [mix(fw.sx, fw.x, e), mix(CH * 1.04, fw.y, e)]; };
        const p = since / fw.dur, c = fw.col;
        for (let j = 1; j < 9; j++) {
          const [x0, y0] = pos(p - j / 60 / fw.dur), [x1, y1] = pos(p - (j - 1) / 60 / fw.dur), fr = 1 - j / 9;
          k.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${fr * 0.68})`; k.lineWidth = 0.8 + fr * 1.1;
          k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
        }
        const [x, y] = pos(p);
        k.globalAlpha = 0.92; k.drawImage(frsGlow(c), x - 7, y - 7, 14, 14); k.globalAlpha = 1;
        continue;
      }
      const a = since - fw.dur;
      if (a >= fw.life) continue;
      // 炸开瞬间的闪光，约 0.26 秒褪掉
      const fl = Math.max(0, 1 - a * 3.8);
      if (fl > 0.01) {
        const r = FRS_UNIT * 0.14 * (1.2 - 0.4 * fl), g = k.createRadialGradient(fw.x, fw.y, 0, fw.x, fw.y, r), c = fw.col;
        g.addColorStop(0, `rgba(255,255,255,${fl * 0.72})`); g.addColorStop(0.35, `rgba(${c[0]},${c[1]},${c[2]},${fl * 0.34})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        k.fillStyle = g; k.beginPath(); k.arc(fw.x, fw.y, r, 0, TAU); k.fill();
      }
      for (const p of fw.ps) {
        if (a >= p.life) continue;
        const kk = 1 - a / p.life;
        const fk = fw.crackle && kk < 0.55 ? (Math.sin(a * 36 + p.tw) > 0.15 ? 1.15 : 0.15) : 0.76 + 0.24 * Math.sin(a * 16 + p.tw);
        const al = clamp(Math.pow(kk, 1.32) * 1.32 * fk);
        if (al <= 0.01) continue;
        const [x, y] = frsFwPos(p, a), [tx, ty] = frsFwPos(p, Math.max(0, a - 0.1));
        const px = fw.x + x * FRS_UNIT, py = fw.y + y * FRS_UNIT, c = p.col;
        k.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${al * 0.54})`; k.lineWidth = p.size * 0.65;
        k.beginPath(); k.moveTo(fw.x + tx * FRS_UNIT, fw.y + ty * FRS_UNIT); k.lineTo(px, py); k.stroke();
        const gs = p.size * 5.6;
        k.globalAlpha = al * 0.92; k.drawImage(frsGlow(c), px - gs / 2, py - gs / 2, gs, gs);
        k.globalAlpha = al; k.fillStyle = '#fffef8'; k.beginPath(); k.arc(px, py, p.size * 0.68, 0, TAU); k.fill();
        k.globalAlpha = 1;
      }
    }
    k.restore();
  }
  // 绽放进度：0.2–2.8 秒由树尖往下长出（原页面 2.6 秒），5.3–6.3 秒倒着收回；0 秒和 6.4 秒都只有夜空
  const FRS_GROW = [0.2, 2.8], FRS_SHRINK = [5.3, 6.3];
  // @element 48
  // 48 冰霜松针圣诞树：冰蓝夜空里，一棵由几千根短针叶组成的松树从树尖往下旋着长出来，枝尖挂霜发白，
  // 金色和冰蓝的装饰球、闪烁小灯、六瓣雪花和一条亮珠螺旋光带依次出现，树顶星拉出横向的镜头光芒；
  // 树长好时两侧连放一轮烟花，整棵树慢慢转，最后旋着收回
  CELLS[47] = (k, w, h, u) => {
    const P = FRS_PAL, col = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    // 夜空：中心偏亮的径向渐变 + 树后的一团冰蓝光晕
    const bg = k.createRadialGradient(CW * 0.5, CH * 0.46, Math.min(CW, CH) * 0.05, CW * 0.5, CH * 0.48, Math.max(CW, CH) * 0.85);
    bg.addColorStop(0, rgb(P.bgCenter)); bg.addColorStop(0.4, rgb(P.bgMid)); bg.addColorStop(0.78, rgb(P.bgEdge)); bg.addColorStop(1, '#02040a');
    k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
    const rev = seg(u, FRS_GROW[0], FRS_GROW[1]) * (1 - seg(u, FRS_SHRINK[0], FRS_SHRINK[1]));
    const au = k.createRadialGradient(CW * 0.5, CH * 0.52, 0, CW * 0.5, CH * 0.52, Math.min(CW, CH) * 0.48);
    const am = 0.35 + 0.65 * rev;
    au.addColorStop(0, col(P.aura, 0.22 * am)); au.addColorStop(0.55, col(P.aura, 0.07 * am)); au.addColorStop(1, col(P.aura, 0));
    k.fillStyle = au; k.fillRect(0, 0, CW, CH);
    // 星星：闪烁频率是周期的整数倍，首尾一致
    for (let i = 0; i < 60; i++) {
      const tw = 0.52 + 0.48 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 81000) * TAU);
      k.fillStyle = `rgba(222,240,255,${(0.16 + 0.56 * hash(i + 81500)) * tw})`;
      const r = 0.4 + 0.8 * hash(i + 82000);
      k.beginPath(); k.arc(hash(i + 82500) * CW, hash(i + 83000) * CH * 0.92, r, 0, TAU); k.fill();
    }
    frsDrawFireworks(k, u);
    // 树：所有部件按深度从远到近画；针叶是短线，雾团 / 雪花 / 装饰球是贴图，小灯 / 光带 / 亮珠叠加发光
    const T = frsTree(), yaw = 0.25 + 0.22 * u, pitch = 0.04;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const items = [];
    const put = (kind, p) => {
      const bl = frsBloom(p, rev);
      if (!bl) return;
      const [x, y, z, e] = bl, pr = frsProj(x, y, z, cy, sy, cp, sp);
      items.push({ kind, p, x, y, z, e, pr });
    };
    for (const name of ['trunk', 'needle', 'puff', 'light', 'flake', 'bauble', 'bead']) for (const p of T[name]) put(name, p);
    items.sort((a, b) => a.pr[2] - b.pr[2]);
    const glowW = frsGlow([225, 245, 255]), glowT = frsGlow(P.ribbonOuter), glowG = frsGlow([255, 218, 115]);
    k.lineCap = 'round';
    for (const it of items) {
      const [sx, sy2, rz, sc] = it.pr, e = it.e, p = it.p, ds = clamp((rz + 1.05) / 2, 0.28, 1.15);
      if (it.kind === 'needle') {
        const [ex, ey] = frsProj(it.x + p.dx * e, it.y + p.dy * e, it.z + p.dz * e, cy, sy, cp, sp);
        k.globalAlpha = clamp(p.a * e * (0.48 + 0.62 * ds), 0.16, 1);
        k.strokeStyle = FRS_BINS[p.bin]; k.lineWidth = 0.75;
        k.beginPath(); k.moveTo(sx, sy2); k.lineTo(ex, ey); k.stroke();
      } else if (it.kind === 'trunk') {
        k.globalAlpha = e; k.fillStyle = p.c;
        k.beginPath(); k.arc(sx, sy2, Math.max(0.5, p.sz * sc * 0.5), 0, TAU); k.fill();
      } else if (it.kind === 'puff') {
        const r = p.sz * sc * e * 1.2;
        k.globalAlpha = clamp(p.a * e * ds, 0.08, 0.62); k.drawImage(p.tint ? glowT : glowW, sx - r, sy2 - r, 2 * r, 2 * r);
      } else if (it.kind === 'flake') {
        const s = p.sz * sc * 2.4 * e;
        k.save(); k.translate(sx, sy2); k.rotate(p.rot + u * p.spin); k.globalAlpha = p.a * e * ds;
        k.drawImage(frsFlake(), -s / 2, -s / 2, s, s); k.restore();
      } else if (it.kind === 'bauble') {
        const s = p.sz * sc * 2.7 * e;
        k.globalAlpha = clamp(e * (0.55 + 0.45 * ds)); k.drawImage(frsBauble(p.st), sx - s / 2, sy2 - s / 2, s, s);
      } else {
        // 小灯 / 亮珠：叠加发光，闪烁
        k.globalCompositeOperation = 'lighter';
        if (it.kind === 'light') {
          const tw = 0.45 + 0.55 * Math.sin(u * p.sp + p.ph), r = p.sz * sc * e * (0.78 + 0.52 * tw);
          k.globalAlpha = clamp((0.38 + 0.62 * tw) * e * ds, 0.14, 1); k.drawImage(p.warm ? glowG : glowT, sx - r, sy2 - r, 2 * r, 2 * r);
        } else {
          const tw = 0.68 + 0.32 * Math.sin(u * 4.2 - p.t * 24), r = p.sz * sc * e * (0.9 + 0.45 * tw);
          k.globalAlpha = clamp(e * ds); k.drawImage(glowT, sx - r, sy2 - r, 2 * r, 2 * r);
          k.fillStyle = '#ffffff'; k.beginPath(); k.arc(sx, sy2, Math.max(0.55, 0.26 * r), 0, TAU); k.fill();
        }
        k.globalCompositeOperation = 'source-over';
      }
    }
    k.globalAlpha = 1;
    // 螺旋光带：外层冰蓝宽线 + 中层浅蓝 + 白芯，三层叠加；一道亮光沿光带往下流
    k.save(); k.globalCompositeOperation = 'lighter';
    const rib = T.ribbon, wave = (u * 0.24) % 1;
    let prev = null;
    for (const p of rib) {
      const bl = frsBloom(p, rev);
      if (!bl) { prev = null; continue; }
      const pr = frsProj(bl[0], bl[1], bl[2], cy, sy, cp, sp);
      if (prev) {
        const e = bl[3], ws = (1.35 - 0.52 * p.t) * (pr[3] / 360), ff = clamp((pr[2] + 1) / 1.9, 0.26, 1) * e;
        const d = Math.abs(p.t - wave), boost = d < 0.09 ? 1 + (1 - d / 0.09) * 0.65 : 1;
        const line = (c, a, wd) => { k.strokeStyle = c; k.globalAlpha = clamp(a); k.lineWidth = wd; k.beginPath(); k.moveTo(prev[0], prev[1]); k.lineTo(pr[0], pr[1]); k.stroke(); };
        line(rgb(P.ribbonOuter), 0.42 * ff * boost, Math.max(0.8, 9.6 * ws));
        line(rgb(P.ribbonMid), 0.68 * ff * boost, Math.max(0.45, 4.4 * ws));
        line('#ffffff', 0.92 * ff, Math.max(0.3, 1.85 * ws));
      }
      prev = pr;
    }
    k.restore();
    // 树顶星：绽放过 62% 后亮起
    const sa = clamp((rev - 0.62) / 0.32);
    if (sa > 0) {
      const [sx, sy2, , sc] = frsProj(0, FRS_TOP - 0.04, 0, cy, sy, cp, sp);
      frsStar(k, sx, sy2, sc, u, sa);
    }
    // 雪：小雪点每周期正好落下一屏、左右轻摆；几片大雪花慢慢转着落
    k.fillStyle = 'rgb(232,246,255)';
    for (let i = 0; i < 46; i++) {
      const y = ((hash(i + 84000) + u / CYC) % 1) * (CH + 8) - 4;
      const x = hash(i + 84500) * CW + 6 * Math.sin(TAU * u / CYC + hash(i + 85000) * TAU);
      k.globalAlpha = 0.2 + 0.58 * hash(i + 85500);
      k.beginPath(); k.arc(x, y, 0.5 + 0.9 * hash(i + 86000), 0, TAU); k.fill();
    }
    for (let i = 0; i < 7; i++) {
      const y = ((hash(i + 86500) + u / CYC) % 1) * (CH + 24) - 12, s = 7 + 8 * hash(i + 87000);
      const x = hash(i + 87500) * CW + 10 * Math.sin(TAU * u / CYC + i);
      k.save(); k.translate(x, y); k.rotate(TAU * u / CYC * (i % 2 ? 1 : -1) + i); k.globalAlpha = 0.45 + 0.35 * hash(i + 88000);
      k.drawImage(frsFlake(), -s / 2, -s / 2, s, s); k.restore();
    }
    k.globalAlpha = 1;
  };
  // @shared
  // 粒子玫瑰花束（49）。思路参考用户提供的本地页面「ROSE(1).html」（To my friends，炽烈红玫配色）。
  // 原页面没有作者与许可信息，只照它的做法用 Canvas 2D 独立重写，未使用原页面的代码与着色器；
  // 沿用的是公开可见的做法与参数：29 朵玫瑰按 4 圈穹顶排布、每朵 22 片花瓣按黄金角展开且越外层开得越大、
  // 花瓣唇边外卷与三盏灯的明暗、包装纸 / 缎带 / 满天星 / 叶片的形状、按出生时刻逐点旋着长出的绽放、
  // 绕花束上升的光尘、飘落的花瓣、点花束飘爱心，以及标题和两句打字文案
  const ROS_PAL = {
    roses: [
      { deep: [0.11, 0.005, 0.02], mid: [0.68, 0.038, 0.11], light: [0.97, 0.17, 0.28], rim: [1, 0.62, 0.7] },
      { deep: [0.15, 0.009, 0.038], mid: [0.8, 0.065, 0.17], light: [1, 0.28, 0.4], rim: [1, 0.74, 0.8] },
      { deep: [0.19, 0.016, 0.052], mid: [0.88, 0.14, 0.28], light: [1, 0.44, 0.54], rim: [1, 0.82, 0.86] },
      { deep: [0.09, 0.004, 0.018], mid: [0.58, 0.028, 0.09], light: [0.9, 0.12, 0.22], rim: [1, 0.54, 0.62] }
    ],
    paper: { main: [0.95, 0.89, 0.84], shade: [0.36, 0.27, 0.26], blush: [0.88, 0.66, 0.7], edge: [1, 0.94, 0.84] },
    ribbon: { deep: [0.34, 0.015, 0.06], mid: [0.84, 0.07, 0.18], sheen: [1, 0.62, 0.66] },
    moteA: [1, 0.82, 0.64], moteB: [1, 0.38, 0.5],
    petals: [[0.92, 0.12, 0.25], [1, 0.56, 0.66], [1, 0.84, 0.86]]
  };
  // 原页面约 10 万个点，花束在全屏上约 740 px 高；卡片里花束约 180 px，按部件只保留一部分点，
  // 点相应画大一些（ROS_PX），看起来的疏密和原页面接近
  const ROS_KEEP = { rose: 0.26, rim: 0.14, stem: 0.4, leaf: 0.3, baby: 0.6, paper: 0.12, ribbon: 0.18, ambient: 0.3, mist: 0.3 };
  // 相机：距离 12.2、俯仰 0.12 同原页面；焦距按花束约 180 px 高换算；花束放左边，右边留给文字
  const ROS_CX = 165, ROS_CY = 104, ROS_CAM = 12.2, ROS_F = 354, ROS_PITCH = 0.12, ROS_PX = 1;
  // 卡片里点的疏密约为原页面的 3 倍，叠加发光按原强度会叠成一片粉白，所以发光再乘 ROS_GLOW
  const ROS_GLOW = 0.4;
  const ROS_GOLD = 2.399963229728653;
  // 三盏灯：顶光 + 左右两盏侧光（方向已归一化）
  const ROS_LIGHTS = [[0, 0.94, 0.34], [-0.68, 0.52, 0.52], [0.66, 0.5, -0.56]].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return v.map(c => c / l); });
  const rosMix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  // 局部旋转：先绕花轴自转 roll，再前倾 tiltX，最后转向 tiltY（让每朵花朝穹顶外侧开）
  function rosRot(x, y, z, tiltX, tiltY, roll) {
    let c = Math.cos(roll), s = Math.sin(roll);
    [x, y] = [x * c - y * s, x * s + y * c];
    c = Math.cos(tiltX); s = Math.sin(tiltX);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(tiltY); s = Math.sin(tiltY);
    [x, z] = [x * c + z * s, -x * s + z * c];
    return [x, y, z];
  }
  // 一朵玫瑰：22 片花瓣由里到外（t 0→1），里层紧裹、外层张开且唇边外卷；
  // 每片花瓣是 u（从花心到瓣尖）× v（横向）的点阵，瓣尖再补一圈亮边点；花心螺旋 115 点、花萼 5 片 68 点
  function rosRose(B, cx, cy, cz, scale, pi, tiltX, tiltY, roll, birthBase) {
    const pal = ROS_PAL.roses[pi], [LT, LA, LB] = ROS_LIGHTS;
    const dot = (n, l) => clamp(n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
    for (let p = 0; p < 22; p++) {
      const t = p / 21, phi0 = p * ROS_GOLD + roll;
      const halfArc = mix(1.06, 0.56, Math.pow(t, 0.68)), open = 0.14 + 1.12 * Math.pow(t, 1.06);
      const baseR = (0.015 + 0.125 * Math.pow(t, 1.2)) * scale, petalLen = (0.24 + 0.67 * Math.pow(t, 0.82)) * scale;
      const emit = (u, v, rim) => {
        const wp = Math.sin(Math.PI * Math.pow(u, 0.66)) * (0.72 + 0.36 * u);
        const len = petalLen * (1 - 0.065 * Math.exp(-((v / 0.24) ** 2)) * u ** 4);
        const cup = Math.sin(u * Math.PI) * (0.14 + 0.12 * t) * (1 - 0.44 * v * v);
        const lipT = Math.max(0, (u - 0.54) / 0.46), lip = lipT * lipT * (0.14 + 0.28 * t) * (0.42 + 0.58 * v * v);
        const r = baseR + len * (Math.sin(open) * u + cup + lip);
        const zz = (-0.1 - 0.28 * t) * scale + len * Math.cos(open) * Math.pow(u, 0.85) - lip * len * (0.5 + 0.34 * t)
          + Math.cos(v * Math.PI / 2) * 0.055 * u * scale + Math.sin(TAU * v + 1.1 * p) * 0.014 * u * scale;
        const th = phi0 + (1 - t) * 0.58 * u + v * halfArc * wp;
        // 法线：随花瓣张开角和外卷后仰，用来算三盏灯的明暗
        const nT = open * 0.68 + lipT * 0.58;
        let n = rosRot(Math.cos(th) * Math.sin(nT) - Math.sin(th) * v * 0.24, Math.sin(th) * Math.sin(nT) + Math.cos(th) * v * 0.24,
          Math.cos(nT) * 0.85 + (1 - lipT) * 0.25, tiltX, tiltY, roll);
        const nl = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(c => c / nl);
        const lT = dot(n, LT), lA = dot(n, LA), lB = dot(n, LB);
        const shade = clamp(0.24 + lT * 0.42 + Math.max(lA, lB) * 0.46), rimL = clamp(lT * 0.5 + (lA + lB) * 0.45);
        // 颜色：花心深、受光处亮，瓣尖往浅色过渡；亮边点和瓣尖上缘再混入粉白
        let col = rosMix(pal.deep, pal.mid, clamp(Math.pow(u, 1.4) * (0.34 + 0.66 * Math.pow(t, 0.65)) * (0.46 + 0.74 * shade)));
        col = rosMix(col, pal.light, clamp(Math.pow(u, 2.02) * shade * 0.9));
        const feather = Math.pow(clamp((u - 0.74) / 0.26), 1.55) * Math.pow(Math.max(0, 1 - v * v), 0.55);
        if (rim) col = rosMix(col, pal.rim, clamp((0.28 + 0.34 * shade + 0.18 * rimL) * Math.pow(Math.max(0, 1 - 0.9 * v * v), 0.72)));
        else if (feather > 0.02) col = rosMix(col, pal.rim, feather * (0.16 + 0.22 * shade));
        const [x, y, z] = rosRot(Math.cos(th) * r, Math.sin(th) * r, zz, tiltX, tiltY, roll);
        const glow = rim ? (0.15 + 0.28 * rimL) * Math.pow(Math.max(0, 1 - 0.9 * v * v), 0.6) : feather > 0.48 ? 0.08 * feather : 0;
        B.add(rim ? 'rim' : 'rose', cx + x, cy + y, cz + z, col, rim ? mix(1.85, 2.5, t) : mix(2.2, 3, 1 - 0.32 * u),
          birthBase + t * 0.14 + u * 0.04, glow, 0.022);
      };
      const uSteps = Math.max(4, Math.round(4 + 2.2 * t)), vSteps = Math.max(8, Math.round(9 + 7.5 * t));
      for (let iu = 0; iu <= uSteps; iu++) for (let iv = 0; iv < vSteps; iv++) {
        emit(clamp(0.18 + iu / uSteps * 0.78 + B.range(-0.026, 0.026)), clamp(-0.95 + iv / (vSteps - 1) * 1.9 + B.range(-0.045, 0.045), -1, 1), false);
      }
      const rimSteps = Math.max(20, Math.round(24 + 20 * t));
      for (let i = 0; i < rimSteps; i++) emit(0.98 + B.range(-0.018, 0.018), -0.98 + 1.96 * i / (rimSteps - 1), true);
    }
    // 花心：由外向里收紧的螺旋，上半段偏亮并带一点光
    for (let i = 0; i < 115; i++) {
      const f = i / 114, a = f * 7.2 * Math.PI + roll, r = (0.008 + 0.115 * f) * scale;
      const [x, y, z] = rosRot(Math.cos(a) * r, Math.sin(a) * r, (0.24 - 0.14 * f + Math.sin(f * Math.PI) * 0.06) * scale, tiltX, tiltY, roll);
      const top = f < 0.45;
      B.add('rose', cx + x, cy + y, cz + z, top ? rosMix(pal.mid, pal.rim, 0.38 * (1 - f)) : rosMix(pal.deep, pal.mid, 0.45),
        B.range(1.6, 2.35), birthBase + f * 0.03, top ? 0.2 : 0, 0.02);
    }
    // 花萼：花托下面 5 片绿色尖叶
    for (let i = 0; i < 68; i++) {
      const u = Math.pow(B.R(), 0.72), v = B.range(-1, 1);
      const th = (i % 5) * TAU / 5 + v * (0.12 + 0.18 * (1 - u)) + 0.2 * roll, r = (0.07 + 0.42 * u) * scale;
      const [x, y, z] = rosRot(Math.cos(th) * r, Math.sin(th) * r, (-0.24 - 0.44 * u + Math.sin(Math.PI * u) * 0.08) * scale, tiltX, tiltY, roll);
      B.add('stem', cx + x, cy + y, cz + z, rosMix([0.05, 0.2, 0.11], [0.22, 0.5, 0.26], 1 - 0.5 * u), B.range(1.45, 2.2), birthBase + 0.05);
    }
  }
  // 花茎：从花托弯一点弧线收到缎带结（y −2.02），再从结往下伸到底（y 约 −2.96）
  function rosStem(B, x, y, z, shade, birth) {
    const tie = [x * 0.05 + B.range(-0.04, 0.04), -2.02 + B.range(-0.03, 0.03), z * 0.05 + B.range(-0.04, 0.04)];
    const foot = [tie[0] * 1.9 - x * 0.08, -2.96 + B.range(-0.06, 0.06), tie[2] * 1.9 - z * 0.08];
    for (let i = 0; i < 44; i++) {
      const t = i / 43, bow = Math.sin(t * Math.PI) * 0.07;
      B.add('stem', mix(tie[0], x, t) + bow * Math.sign(x || 1), mix(tie[1], y, t), mix(tie[2], z, t) + bow * Math.sign(z || 1),
        rosMix([0.05, 0.18, 0.09], shade, 0.55 + 0.45 * t), B.range(1.4, 2.1), birth + t * 0.14);
    }
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      B.add('stem', mix(tie[0], foot[0], t), mix(tie[1], foot[1], t), mix(tie[2], foot[2], t), rosMix([0.05, 0.16, 0.08], shade, 0.48),
        B.range(1.35, 2), birth + 0.04 + t * 0.06);
    }
  }
  // 叶片：16 × 11 点阵，边缘带细锯齿，中脉和侧脉偏浅；绕花束一圈朝外伸出
  function rosLeaf(B, angle, rBase, yBase, length, width, pitchOut, rollTilt, birth) {
    for (let iu = 0; iu < 16; iu++) for (let iv = 0; iv < 11; iv++) {
      const t = (iu + 0.5) / 16, side = -1 + iv / 10 * 2, edge = iv === 0 || iv === 10;
      const prof = Math.sin(Math.PI * Math.pow(t, 0.7)), serr = 1 + 0.055 * Math.sin(8 * Math.PI * t) * Math.abs(side);
      const [lx, ly, lz] = rosRot(side * prof * width * serr, Math.sin(Math.PI * t) * 0.13 - Math.abs(side) * 0.065 * prof, t * length, pitchOut, angle, rollTilt);
      const midrib = Math.exp(-((side / 0.17) ** 2)), vein = Math.pow(0.5 + 0.5 * Math.cos((7.5 * t - 3 * Math.abs(side)) * Math.PI), 4) * 0.25;
      let col = rosMix([0.05, 0.22, 0.13], [0.16, 0.46, 0.26], (0.4 + 0.6 * t) * (1 - 0.32 * Math.abs(side)));
      col = rosMix(col, [0.42, 0.74, 0.48], clamp(0.52 * midrib + vein + (edge ? 0.26 : 0)));
      B.add('leaf', Math.sin(angle) * rBase + lx, yBase + ly, Math.cos(angle) * rBase + lz, col, edge ? 1.9 : 2.2, birth + 0.08 * t, edge ? 0.11 : 0, 0.024);
    }
  }
  // 满天星：一个中心伸出 7 根细枝，枝头一簇 9 个白点（带光）
  function rosBaby(B, cx, cy, cz, radius, birth) {
    for (let b = 0; b < 7; b++) {
      const th = b / 7 * TAU + B.range(-0.2, 0.2), ph = B.range(-0.35, 0.55);
      const e = [cx + Math.cos(th) * Math.cos(ph) * radius, cy + Math.sin(ph) * radius, cz + Math.sin(th) * Math.cos(ph) * radius];
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        B.add('baby', mix(cx, e[0], t), mix(cy, e[1], t), mix(cz, e[2], t), [0.12, 0.34, 0.18], 1.15, birth + 0.06 * t);
      }
      for (let i = 0; i < 9; i++) {
        const a = B.R() * TAU, r = i ? B.range(0.035, 0.053) : 0;
        B.add('baby', e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r * 0.8, e[2] + Math.sin(a) * r,
          i ? rosMix([1, 0.96, 0.92], ROS_PAL.moteA, 0.35) : [1, 0.98, 0.94], B.range(1.35, 2), birth + 0.08, 0.56);
      }
    }
  }
  // 包装纸：外圈 10 张错落的纸（顶边与两侧亮边），内层一圈带 10 道折痕的纸筒，下面一截收口的裙边
  function rosPaper(B) {
    const P = ROS_PAL.paper;
    for (let s = 0; s < 10; s++) {
      const ca = s / 10 * TAU + 0.16, dip = Math.max(0, Math.cos(ca)) * 0.52, even = s % 2 === 0;
      const topY = 1.62 + (even ? 0.32 : 0) - dip, topR = 2.08 + (even ? 0.16 : 0.04) - 0.15 * dip;
      for (let iu = 0; iu < 24; iu++) for (let iv = 0; iv < 18; iv++) {
        const uRaw = iu / 23, vBase = -1 + iv / 17 * 2, topEdge = iu >= 22, sideEdge = iv === 0 || iv === 17;
        const trim = topEdge || (sideEdge && uRaw > 0.35);
        const u = clamp(Math.pow(clamp(uRaw + (trim ? 0 : B.range(-0.022, 0.022))), 0.86)), v = vBase + B.range(-0.048, 0.048);
        const peak = 1 - 0.16 * Math.abs(v) - 0.08 * v * v;
        const y = mix(-2.02, topY * peak + 0.32 * (1 - peak), u), th = ca + v * (0.24 + 0.24 * u);
        const r = mix(0.24, topR, Math.pow(u, 0.9)) + Math.sin(TAU * v + s) * 0.06 * u + (s % 2) * 0.065 * u;
        const crease = 0.56 + 0.44 * (0.5 + 0.5 * Math.cos(TAU * v));
        const col = trim ? P.edge : rosMix(P.shade, even ? P.main : P.blush, clamp(0.26 + 0.64 * u * crease));
        B.add('paper', Math.sin(th) * r + B.range(-0.016, 0.016), y, Math.cos(th) * r + B.range(-0.016, 0.016), col,
          trim ? 2 : B.range(1.55, 2.2), 0.14 + 0.18 * u, trim ? 0.3 : 0, 0.026);
      }
    }
    for (let iu = 0; iu < 38; iu++) for (let ic = 0; ic < 88; ic++) {
      const a = ic / 88 * TAU, rim = iu >= 36, u = clamp(iu / 37 + (rim ? 0 : B.range(-0.014, 0.014)));
      const top = 0.48 + 0.14 * Math.cos(5 * a) - 0.16 * Math.cos(a), r = 0.22 + Math.pow(u, 0.92) * 1.66 + Math.sin(10 * a) * 0.045 * u;
      const fold = 0.52 + 0.48 * (0.5 + 0.5 * Math.cos(10 * a));
      B.add('paper', Math.sin(a) * r, mix(-2.02, top, u), Math.cos(a) * r, rim ? P.edge : rosMix(P.shade, P.main, clamp(0.32 + 0.52 * u * fold)),
        rim ? 1.95 : 1.72, 0.15 + 0.15 * u, rim ? 0.26 : 0);
    }
    for (let iu = 0; iu < 22; iu++) for (let ic = 0; ic < 64; ic++) {
      const a = ic / 64 * TAU, hem = iu >= 20, u = iu / 21;
      const r = 0.22 + 0.64 * u + Math.sin(10 * a) * 0.065 * u, fold = 0.52 + 0.48 * (0.5 + 0.5 * Math.cos(10 * a));
      B.add('paper', Math.sin(a) * r, mix(-2.04, -3.02, u), Math.cos(a) * r, hem ? P.edge : rosMix(P.shade, P.main, clamp(0.32 + (1 - 0.4 * u) * 0.58 * fold)),
        hem ? 1.9 : 1.68, 0.12 + 0.08 * u, hem ? 0.24 : 0);
    }
  }
  // 缎带：绕花茎一圈的带子、正面的结、左右两个蝴蝶结圈和两条飘带，带缎面高光
  function rosRibbon(B) {
    const R = ROS_PAL.ribbon;
    for (let i = 0; i < 640; i++) {
      const a = B.R() * TAU, hh = B.range(-0.115, 0.115), r = 0.255 + Math.abs(hh) * 0.08;
      const sh = Math.pow(clamp(0.5 + 0.5 * Math.cos(a * 2 - 0.5)), 2.2);
      B.add('ribbon', Math.sin(a) * r, -2.02 + hh, Math.cos(a) * r, rosMix(R.deep, rosMix(R.mid, R.sheen, sh * 0.8), 0.48 + 0.52 * sh), B.range(1.5, 2.25), 0.18, sh * 0.3);
    }
    for (let i = 0; i < 380; i++) {
      const uu = B.range(-1, 1), vv = B.range(-1, 1), sh = clamp(1 - (uu * uu * 0.8 + vv * vv * 0.7));
      B.add('ribbon', uu * 0.145, -2.02 + vv * 0.135, 0.29 + Math.sqrt(Math.max(0, 1 - uu * uu * 0.55 - vv * vv * 0.55)) * 0.12,
        rosMix(R.mid, R.sheen, sh * 0.82), B.range(1.65, 2.45), 0.19, sh * 0.44);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 1150; i++) {
        const t = B.R() * TAU, w = B.range(-1, 1), edge = Math.abs(w) > 0.86, s = Math.sin(t), c = Math.cos(t);
        const crest = Math.pow(clamp(0.5 + 0.5 * Math.sin(t + side * 0.5)), 2);
        let col = rosMix(R.deep, R.mid, 0.35 + 0.65 * crest);
        col = rosMix(col, R.sheen, clamp(crest * 0.72 + (edge ? 0.24 : 0)));
        B.add('ribbon', side * (0.08 + (1 - c) * 0.35), -2.01 + s * (0.14 + 0.08 * (1 - c)) + w * 0.105 * (0.45 + 0.55 * Math.abs(s)),
          0.32 + s * 0.12 - (1 - c) * 0.04 + Math.cos(w * Math.PI / 2) * 0.05, col, B.range(1.45, 2.35), 0.2 + B.R() * 0.06, edge || crest > 0.7 ? 0.34 : 0);
      }
      for (let i = 0; i < 920; i++) {
        const uu = B.R(), w = B.range(-1, 1);
        if (uu > 1 - Math.max(0, side * w) * 0.13) continue; // 飘带末端剪成斜角
        const edge = Math.abs(w) > 0.88, sh = clamp(0.5 + 0.5 * Math.sin(uu * Math.PI * 2.2 - 0.6));
        B.add('ribbon', side * (0.11 + uu * 0.56 + Math.sin(uu * Math.PI * 1.65) * 0.11) + w * mix(0.085, 0.125, uu), -2.1 - uu * 1.04 + w * 0.02 * side,
          0.31 + Math.cos(uu * Math.PI * 1.8) * 0.11 + uu * 0.12 + Math.sin(w * Math.PI / 2) * 0.025,
          rosMix(R.deep, rosMix(R.mid, R.sheen, sh * 0.68), 0.4 + 0.6 * sh), B.range(1.4, 2.2), 0.22 + uu * 0.08, edge ? 0.24 : sh * 0.18);
      }
    }
  }
  // 整束花的点表（只算一次）：每个点 {x,y,z, c 颜色 0–255, s 大小, b 出生时刻, sp 随机相位, g 发光强度, amb 是否为绕花束上升的光尘}；
  // 生成时按 ROS_KEEP 抽样，抽样用单独的随机数，不影响形状本身
  function rosBouquet() {
    if (rosBouquet.c) return rosBouquet.c;
    const R = frsRand(0x517cc1b7), keepR = frsRand(0x2b1e7a05), pts = [];
    const B = {
      R, range: (a, b) => a + (b - a) * R(),
      add(kind, x, y, z, col, s, birth, g = 0, jit = 0.03, amb = false) {
        const j = 1 + B.range(-jit, jit), sp = R();
        if (keepR() >= ROS_KEEP[kind]) return;
        pts.push({ x, y, z, c: col.map(v => Math.round(clamp(v * j) * 255)), s, b: clamp(birth), sp, g, amb });
      }
    };
    // 29 朵花：顶上 1 朵，往下 6 / 10 / 12 朵各一圈，组成一个圆穹顶；每朵朝穹顶外侧开
    const blooms = [{ x: 0, y: 2.5, z: 0, s: 0.66, pal: 0 }];
    const ring = (n, a0, r0, dr, y0, dy, s0, ds, palOf, big) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + a0, r = r0 + (i % 2 === 0 ? dr[0] : dr[1]);
        blooms.push({ x: Math.sin(a) * r, y: y0 + (i % 2 === 0 ? dy[0] : dy[1]), z: Math.cos(a) * r, s: s0 + (big(i) ? ds : 0), pal: palOf(i) });
      }
    };
    ring(6, 0.22, 0.94, [0.04, -0.02], 2.18, [0.04, -0.04], 0.62, 0.03, i => (i + 1) % 4, i => i % 2 === 0);
    ring(10, 0.06, 1.56, [0.05, -0.04], 1.46, [0.06, -0.05], 0.63, 0.04, i => (i + 2) % 4, i => i % 3 === 0);
    ring(12, Math.PI / 12, 1.66, [0.05, -0.03], 0.66, [0.05, -0.05], 0.56, 0.03, i => i % 4, i => i % 3 === 0);
    blooms.forEach((f, i) => {
      const horiz = Math.hypot(f.x, f.z), elev = Math.atan2((f.y - 0.88) * 1.06, horiz);
      rosStem(B, f.x * 0.92, f.y - f.s * 0.42, f.z * 0.92, i % 3 ? [0.12, 0.34, 0.16] : [0.18, 0.3, 0.14], 0.02 + i * 0.004);
      rosRose(B, f.x, f.y, f.z, f.s, f.pal, -elev * 0.9 + B.range(-0.035, 0.035), (horiz < 0.01 ? 0 : Math.atan2(f.x, f.z)) + B.range(-0.035, 0.035),
        i * 1.37, 0.32 + i / blooms.length * 0.28);
    });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      rosBaby(B, Math.sin(a) * (1.94 + (i % 2 ? -0.04 : 0.08)), 0.98 + (i % 2 ? -0.18 : 0.24), Math.cos(a) * (1.94 + (i % 2 ? -0.04 : 0.08)), 0.28, 0.3 + i * 0.012);
    }
    for (let i = 0; i < 12; i++) rosLeaf(B, i / 12 * TAU, 1.44, 0.38 + (i % 2) * 0.12, 0.84, 0.38, 0.3, (i % 2 ? 1 : -1) * 0.24, 0.22 + i * 0.008);
    for (let i = 0; i < 12; i++) rosLeaf(B, i / 12 * TAU + Math.PI / 12, 1.36, 1.46 + (i % 2) * 0.16, 0.72, 0.32, -0.32, (i % 2 ? -1 : 1) * 0.22, 0.26 + i * 0.008);
    rosPaper(B);
    rosRibbon(B);
    // 光尘：暖金和粉红两种，绕花束上升（位置在画面里按时间算，这里只记半径和角度）
    for (let i = 0; i < 520; i++) {
      const y = B.range(-2.9, 3.4), a = B.R() * TAU, r = B.range(1.95, 4.1), warm = B.R() < 0.56;
      B.add('ambient', Math.cos(a) * r, y, Math.sin(a) * r, warm ? ROS_PAL.moteA : ROS_PAL.moteB, warm ? B.range(1.2, 2.6) : B.range(1, 2.1), B.range(0.35, 0.85), B.range(0.35, 0.92), 0.03, true);
    }
    // 底部一圈淡淡的光雾
    for (let i = 0; i < 260; i++) {
      const a = B.R() * TAU, rn = Math.pow(B.R(), 1.35), fade = Math.pow(1 - rn, 1.65);
      const c = rosMix(ROS_PAL.moteB, ROS_PAL.moteA, B.R() * 0.55).map(v => v * (0.35 + 0.65 * fade));
      B.add('mist', Math.cos(a) * rn * 1.85, -3.26 + B.range(-0.05, 0.05), Math.sin(a) * rn * 1.85, c, B.range(1.3, 2.5) * (0.55 + 0.45 * fade), B.range(0.15, 0.45), 0.2 * fade);
    }
    // 飘落的花瓣：前 / 中 / 后三层，x 散开、深度、下落速度和相位
    const petals = [];
    for (let i = 0; i < ROS_PETALS; i++) {
      const tier = i / ROS_PETALS;
      const z = tier < 0.22 ? B.range(2.6, 5.4) : tier < 0.77 ? B.range(-2.2, 2.6) : B.range(-5.2, -2.2);
      petals.push({ x: (B.R() - 0.5) * (tier < 0.22 ? 10.5 : 14) * ROS_PETAL_SPREAD, z, speed: B.range(0.26, 0.6), ph: B.R() });
    }
    return (rosBouquet.c = { pts, petals });
  }
  // 飘落花瓣：原页面 128 片铺满全屏；卡片里 46 片，横向再散开一些，铺满整张卡片
  const ROS_PETALS = 46, ROS_PETAL_SPREAD = 1.35;
  // 发光贴图：中心偏白的柔光（halo e^(−4d²) + 星点 0.52·e^(−13d²)），颜色按 1/8 档量化后缓存
  function rosGlow(r, g0, b) {
    const q = [r, g0, b].map(v => Math.min(255, Math.round(v / 32) * 32)), C = rosGlow.c || (rosGlow.c = new Map());
    const key = (q[0] / 32) * 81 + (q[1] / 32) * 9 + q[2] / 32; // 每个通道 0–8 共 9 档，用数字当键，免得每次拼字符串
    if (C.has(key)) return C.get(key);
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const x = cv.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16), w = rosMix(q, [255, 255, 255], 0.35).map(Math.round);
    [[0, 1, w], [0.25, 0.95, q], [0.5, 0.39, q], [0.75, 0.1, q], [1, 0, q]].forEach(([s, a, cc]) => g.addColorStop(s, `rgba(${cc.join(',')},${a})`));
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    C.set(key, cv);
    return cv;
  }
  // 每帧复用的缓冲区：两万多个点的屏幕坐标、距离、透视系数、透明度和绘制顺序，用定长数组存，不每帧新建对象
  const ROS_DEPTH_BINS = 2048;
  function rosBuf(n) {
    const B = rosBuf.b;
    if (B && B.n === n) return B;
    return (rosBuf.b = {
      n, sx: new Float32Array(n), sy: new Float32Array(n), d: new Float32Array(n), ps: new Float32Array(n), a: new Float32Array(n),
      si: new Int32Array(n), gi: new Int32Array(n), ord: new Int32Array(n), cnt: new Int32Array(ROS_DEPTH_BINS),
    });
  }
  // 颗粒层：每 3 px 一个 0.6 px 的淡白点（原页面 grain 透明度 0.026），按缩放倍数各缓存一张
  function rosGrain(s) {
    const C = rosGrain.c || (rosGrain.c = {});
    if (C[s]) return C[s];
    const cv = document.createElement('canvas'); cv.width = CW * s; cv.height = CH * s;
    const x = cv.getContext('2d'); x.scale(s, s); x.fillStyle = 'rgba(255,255,255,0.03)';
    for (let gy = 1; gy < CH; gy += 3) for (let gx = 1 + (gy % 2); gx < CW; gx += 3) x.fillRect(gx, gy, 0.6, 0.6);
    return (C[s] = cv);
  }
  // 实体点颜色字符串缓存：每个通道量化到 64 档（原值 >> 2），键是三档拼成的整数
  function rosRgb(key, r, g, b) {
    const C = rosRgb.c || (rosRgb.c = new Map());
    let s = C.get(key);
    if (!s) { s = `rgb(${r << 2},${g << 2},${b << 2})`; C.set(key, s); }
    return s;
  }
  // 花瓣贴图：带心形缺口的花瓣，下深上浅，边缘一圈粉白；3 种深浅（原页面在两种红之间随机混）
  function rosPetal(i) {
    const C = rosPetal.c || (rosPetal.c = []);
    if (C[i]) return C[i];
    const S = 32, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const x = cv.getContext('2d'), img = x.createImageData(S, S), [A, Bc, Rim] = ROS_PAL.petals, base = rosMix(A, Bc, i / 2);
    const sst = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
    for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
      const ux = (px + 0.5) / S * 2 - 1, uy = 1 - (py + 0.5) / S * 2;
      const taper = mix(1.62, 1.12, sst(-0.85, 0.55, uy)), notch = sst(0.24, 0, Math.abs(ux)) * sst(0.45, 0.92, uy) * 0.26;
      const d = Math.hypot(ux * taper, uy + 0.14 * uy * uy) + notch;
      if (d > 0.94) continue;
      const cup = sst(-0.75, 0.85, uy), rimG = sst(0.55, 0.9, d) * (0.45 + 0.55 * cup), vein = Math.exp(-Math.abs(ux) * 8.5) * 0.08 * (1 - d);
      const col = rosMix(rosMix(base.map(v => v * 0.58), base.map(v => v * 1.16), cup), Rim, rimG * 0.52).map(v => clamp(v + vein));
      const o = (py * S + px) * 4;
      img.data[o] = col[0] * 255; img.data[o + 1] = col[1] * 255; img.data[o + 2] = col[2] * 255; img.data[o + 3] = sst(0.94, 0.62, d) * 255;
    }
    x.putImageData(img, 0, 0);
    return (C[i] = cv);
  }
  // 投影：先绕竖轴转 yaw，再俯仰 pitch，相机在 z = ROS_CAM；返回屏幕坐标、到相机的距离和透视系数
  function rosProj(x, y, z, cy, sy, cp, sp, cx0) {
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const dist = Math.max(2, ROS_CAM - z2), f = ROS_F / dist;
    return [cx0 + x1 * f, ROS_CY - (y2 + 0.12) * f, dist, clamp(12.6 / dist, 0.58, 1.85)];
  }
  // 时间线（秒）：0.2–3.0 花束逐点长出（原页面 3.6 秒），5.2–6.2 旋着收回；0 秒和 6.4 秒都是空的夜色，所以花束可以一直匀速转
  const ROS_GROW = [0.2, 3.0], ROS_SHRINK = [5.2, 6.2], ROS_SPIN = 0.138; // 0.0023 rad/帧 × 60 帧
  // 文案：淡入 0.7–2.2 秒；两句打字从 1.2 秒开始，每字 0.1 秒（原页面 75–130 ms）
  const ROS_COPY = 0.7, ROS_TYPE = 1.2, ROS_CHAR = 0.1, ROS_LINES = ['送你们一整束永不凋谢的玫瑰', '愿所有美好如期而至'];
  // 光标 4.05 秒点花束，飘出 9 个爱心，每个晚 25 ms，飞 1.65 秒
  const ROS_TAP = 4.05, ROS_HEARTS = '❤♥❥✿';
  // @element 49
  // 49 粒子玫瑰花束：暗红夜色里，几万个点从下往上旋着长出一整束红玫瑰，外面是米白包装纸和红色缎带蝴蝶结，
  // 绿叶和满天星围一圈，光尘绕着花束上升，花瓣满屏飘落；右边淡入「To my friends」和两句打字文案，
  // 光标点一下花束飘出一把爱心，最后花束旋着收回
  CELLS[48] = (k, w, h, u) => {
    // 背景：上下偏亮的暗红黑竖向渐变 + 花束后一团暗红光 + 底部一层淡粉光
    const bg = k.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, '#0a0408'); bg.addColorStop(0.56, '#050205'); bg.addColorStop(1, '#0a0408');
    k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
    const glowAt = (x, y, rx, ry, c, a, stop) => {
      k.save(); k.translate(x, y); k.scale(rx / ry, 1);
      const g = k.createRadialGradient(0, 0, 0, 0, 0, ry);
      g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(stop, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},0)`);
      k.fillStyle = g; k.fillRect(-ry, -ry, 2 * ry, 2 * ry); k.restore();
    };
    glowAt(ROS_CX + 20, CH * 0.45, CW * 0.48, CH * 0.62, '138,22,46', 0.3, 0.66);
    glowAt(ROS_CX + 30, CH * 0.94, CW * 0.38, CH * 0.46, '182,56,80', 0.16, 0.64);
    glowAt(CW * 0.18, CH * 0.22, CW * 0.3, CW * 0.3, '255,214,184', 0.06, 0.44);
    const rev = seg(u, ROS_GROW[0], ROS_GROW[1]) * (1 - seg(u, ROS_SHRINK[0], ROS_SHRINK[1]));
    const yaw = 0.3 + ROS_SPIN * u, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(ROS_PITCH), sp = Math.sin(ROS_PITCH);
    const { pts, petals } = rosBouquet(), Bf = rosBuf(pts.length);
    const { sx: SX, sy: SY, d: D, ps: PS, a: AL, si: SI, gi: GI, cnt: CNT, ord: ORD } = Bf;
    let ns = 0, ng = 0, dmin = Infinity, dmax = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const lr = clamp((rev - p.b) / 0.24);
      if (lr <= 0.005) continue;
      const e = 1 - Math.pow(1 - lr, 3), ue = 1 - e;
      let x = p.x, y = p.y, z = p.z, a = e;
      if (p.amb) {
        // 光尘：沿竖直方向循环上升并绕一个小圈，两头淡出
        const ph = (u * (0.11 + 0.13 * p.sp) + p.sp) % 1, an = u * (0.2 + 0.24 * p.sp) + p.sp * TAU;
        y = -3.1 + ph * 7; x += Math.sin(an) * (0.34 + 0.2 * p.sp); z += Math.cos(an * 0.85) * (0.34 + 0.18 * p.sp);
        a = Math.sin(ph * Math.PI) * e * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(u * 2.2 + p.sp * 19)));
      } else {
        // 绽放：还没长好的点绕竖轴转开、往中心收、往下沉，长好后回到原位；长好后整束微微呼吸
        const sw = ue * (1.05 + p.sp * 0.85), cs = Math.cos(sw), sn = Math.sin(sw);
        x = mix(x, (cs * p.x + sn * p.z) * 0.56, ue); z = mix(z, (-sn * p.x + cs * p.z) * 0.56, ue); y -= ue * (0.68 + p.sp * 0.45);
        const br = 1 + Math.sin(u * 0.88 + p.sp * TAU + y * 0.42) * 0.0065; x *= br; y *= br; z *= br;
      }
      // 投影（同 rosProj，展开写，免得每个点每帧新建数组）
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const dist = Math.max(2, ROS_CAM - z2), f = ROS_F / dist;
      SX[i] = ROS_CX + x1 * f; SY[i] = ROS_CY - (y2 + 0.12) * f; D[i] = dist; PS[i] = clamp(12.6 / dist, 0.58, 1.85); AL[i] = a;
      if (!p.amb) { SI[ns++] = i; if (dist < dmin) dmin = dist; if (dist > dmax) dmax = dist; }
      if (p.amb || p.g >= 0.04) GI[ng++] = i;
    }
    // 实体点：从远到近画。按距离分 ROS_DEPTH_BINS 档计数排序（档宽远小于一个点的大小，看不出和逐点排序的差别），
    // 比每帧对两万个对象做比较排序快得多
    const nb = ROS_DEPTH_BINS, span = Math.max(1e-6, dmax - dmin);
    CNT.fill(0);
    for (let j = 0; j < ns; j++) CNT[Math.min(nb - 1, ((dmax - D[SI[j]]) / span * nb) | 0)]++;
    for (let b = 1; b < nb; b++) CNT[b] += CNT[b - 1];
    for (let j = ns - 1; j >= 0; j--) { const i = SI[j]; ORD[--CNT[Math.min(nb - 1, ((dmax - D[i]) / span * nb) | 0)]] = i; }
    // 颜色乘远近明暗和轻微闪光，中心实、边缘软的「丝绒」点用小方块近似；
    // 颜色量化到 4 级一档并缓存成字符串，相邻同色的点不再重复设置 fillStyle
    let lastKey = -1, lastA = -1;
    for (let j = 0; j < ns; j++) {
      const i = ORD[j], p = pts[i], d = D[i];
      const ds = clamp(1.13 - (d - 10.6) * 0.044, 0.64, 1.1), tw = 0.94 + 0.09 * Math.sin(u * (0.9 + p.sp * 0.7) + SX[i] * 0.05 + p.sp * 12);
      // 原页面点多且互相叠，暗部会叠深；卡片里点少，整体再压暗一点（0.82）接近原页面的深红
      const m = ds * tw * 0.82, s = Math.max(0.9, p.s * 1.38 * PS[i] * ROS_PX);
      const r = Math.min(255, p.c[0] * m) >> 2, g = Math.min(255, p.c[1] * m) >> 2, bl = Math.min(255, p.c[2] * m) >> 2;
      const key = (r << 12) | (g << 6) | bl;
      if (key !== lastKey) { k.fillStyle = rosRgb(key, r, g, bl); lastKey = key; }
      if (AL[i] !== lastA) { k.globalAlpha = AL[i]; lastA = AL[i]; }
      k.fillRect(SX[i] - s / 2, SY[i] - s / 2, s, s);
    }
    // 发光点（亮边、满天星、缎面高光、光尘）：叠加混合的柔光贴图
    k.globalCompositeOperation = 'lighter';
    for (let j = 0; j < ng; j++) {
      const i = GI[j], p = pts[i];
      const g = p.amb ? 0 : p.g, tw = p.amb ? 0.85 + 0.35 * Math.sin(u * 2.8 + p.sp * 24) : 0.94 + 0.09 * Math.sin(u * (0.9 + p.sp * 0.7) + p.sp * 12);
      const s = Math.max(1.4, p.s * PS[i] * (p.amb ? 2.55 : 2.05 + g * 1.15) * ROS_PX);
      k.globalAlpha = clamp(AL[i] * (p.amb ? 0.74 : (0.11 + g * 0.24) * ROS_GLOW));
      const gm = tw * (p.amb ? 1.16 : 1.06);
      k.drawImage(rosGlow(Math.min(255, p.c[0] * gm), Math.min(255, p.c[1] * gm), Math.min(255, p.c[2] * gm)), SX[i] - s / 2, SY[i] - s / 2, s, s);
    }
    k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
    // 飘落花瓣：花束长到一半后渐显（原页面 petalFade）；跟花束一起转，但只转 0.3 倍，像隔着一段距离
    const pf0 = clamp((rev - 0.48) / 0.48), pf = pf0 * pf0 * (3 - 2 * pf0);
    if (pf > 0.005) {
      const py = yaw * 0.3, pcy = Math.cos(py), psy = Math.sin(py), pp = ROS_PITCH * 0.45, pcp = Math.cos(pp), psp = Math.sin(pp);
      petals.forEach((q, i) => {
        const span = 11.2, fall = ((u * q.speed + q.ph * span) % span + span) % span;
        const x = q.x + Math.sin(u * (0.48 + q.speed * 0.45) + q.ph * TAU) * (0.85 + ((q.ph * 3.7) % 1) * 0.55) + Math.sin(u * 0.22 + q.ph * 5) * 0.42;
        const z = q.z + Math.cos(u * (0.38 + q.speed * 0.35) + q.ph * 4.7) * 0.55;
        const pr = rosProj(x, 5.8 - fall, z, pcy, psy, pcp, psp, CW / 2);
        const near = clamp((8.2 - pr[2]) / 3.8), life = clamp(fall / 1.4) * clamp((span - fall) / 1.8);
        const a = life * (0.82 - near * 0.22) * pf;
        if (a < 0.01 || pr[1] < -12 || pr[1] > CH + 12) return;
        const s = (14 + ((q.ph * 7.31) % 1) * 14) * clamp(12.2 / pr[2], 0.45, 2.25) * 0.3;
        const tumble = 0.28 + 0.72 * Math.abs(Math.sin(u * (0.68 + q.speed * 0.9) + q.ph * 11));
        k.save(); k.translate(pr[0], pr[1]); k.rotate(u * (0.55 + q.speed * 1.15) + q.ph * 31); k.scale(Math.max(tumble, 0.22), 1);
        k.globalAlpha = a * (0.78 + 0.3 * tumble); k.drawImage(rosPetal(Math.floor(((q.ph * 13.7) % 1) * 3)), -s / 2, -s / 2, s, s); k.restore();
      });
      k.globalAlpha = 1;
    }
    // 四周压暗（原页面的暗角），再铺一层很淡的颗粒点
    const vg = k.createRadialGradient(CW * 0.52, CH * 0.48, 0, CW * 0.52, CH * 0.48, Math.hypot(CW, CH) * 0.52);
    vg.addColorStop(0.44, 'rgba(4,2,4,0)'); vg.addColorStop(0.77, 'rgba(4,2,4,0.22)'); vg.addColorStop(1, 'rgba(3,1,3,0.6)');
    k.fillStyle = vg; k.fillRect(0, 0, CW, CH);
    // 颗粒点固定不动，第一次画进一张离屏图（按当前缩放倍数画，详情页放大后也清楚），之后每帧只贴一次
    const tm = k.getTransform && k.getTransform(), gs = Math.max(1, Math.min(4, Math.round(tm ? Math.hypot(tm.a, tm.b) : 1))), GR = rosGrain(gs);
    k.drawImage(GR, 0, 0, CW, CH);
    // 右侧文案：小字眉标 + 渐变斜体标题 + 两句逐字打出的祝福；花束收回时一起淡出
    const ca = out3(seg(u, ROS_COPY, ROS_COPY + 1.5)) * (1 - inOut3(seg(u, ROS_SHRINK[0], ROS_SHRINK[0] + 0.8)));
    if (ca > 0.005) {
      const TX = 392, rise = 8 * (1 - out3(seg(u, ROS_COPY, ROS_COPY + 1.5)));
      k.save(); k.globalAlpha = ca; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
      k.font = `500 7.5px ${SANS}`; if ('letterSpacing' in k) k.letterSpacing = '2.4px';
      k.fillStyle = 'rgba(255,214,222,0.84)'; k.fillText('A BOUQUET WRITTEN IN CODE', TX, 66 + rise);
      const ew = k.measureText('A BOUQUET WRITTEN IN CODE').width / 2 + 8;
      for (const sd of [-1, 1]) {
        const lg = k.createLinearGradient(TX + sd * ew, 0, TX + sd * (ew + 18), 0);
        lg.addColorStop(0, 'rgba(255,214,222,0.6)'); lg.addColorStop(1, 'rgba(255,214,222,0)');
        k.fillStyle = lg; k.fillRect(Math.min(TX + sd * ew, TX + sd * (ew + 18)), 63 + rise, 18, 0.8);
      }
      if ('letterSpacing' in k) k.letterSpacing = '1px';
      const tg = k.createLinearGradient(TX - 80, 0, TX + 80, 0);
      [[0.06, '#fffcf7'], [0.46, '#ffd7df'], [0.76, '#ffa2b6'], [0.96, '#fff8f2']].forEach(([s, c]) => tg.addColorStop(s, c));
      k.shadowColor = 'rgba(0,0,0,0.8)'; k.shadowBlur = 12; k.shadowOffsetY = 3;
      k.font = `italic 400 30px Baskerville, Didot, Georgia, 'Songti SC', serif`; k.fillStyle = tg; k.fillText('To my friends', TX, 100 + rise);
      k.shadowBlur = 8; k.shadowOffsetY = 1;
      // 打字：第一句打完紧接第二句；光标竖线跟在正在打的那句后面，打完后闪两下消失
      k.font = `400 10.5px ${SANS}`; if ('letterSpacing' in k) k.letterSpacing = '1.6px';
      const n = Math.floor(Math.max(0, u - ROS_TYPE) / ROS_CHAR), L1 = ROS_LINES[0].length, L2 = ROS_LINES[1].length;
      const s1 = ROS_LINES[0].slice(0, Math.min(n, L1)), s2 = n > L1 ? ROS_LINES[1].slice(0, Math.min(n - L1 - 1, L2)) : '';
      k.fillStyle = 'rgba(255,244,246,0.8)';
      k.fillText(s1, TX, 126 + rise); if (s2) k.fillText(s2, TX, 144 + rise);
      const done = ROS_TYPE + (L1 + 1 + L2) * ROS_CHAR, blink = u < done ? (u * 2) % 1 < 0.5 : u < done + 1.6 && (u * 2.5) % 1 < 0.5;
      if (u > ROS_TYPE && blink) {
        const onTwo = n > L1, cur = onTwo ? s2 : s1, wcur = k.measureText(cur).width;
        k.shadowBlur = 0; k.fillStyle = '#ff94a8'; k.fillRect(TX + wcur / 2 + 3, (onTwo ? 144 : 126) + rise - 9, 1.3, 10.5);
      }
      k.restore();
    }
    // 光标点花束，飘出 9 个爱心（7–10 个之间取 9）：往上扇形散开、放大、旋转着淡出
    const HX = ROS_CX + 8, HY = 78;
    for (let i = 0; i < 9; i++) {
      const t = (u - ROS_TAP - i * 0.025) / 1.65;
      if (t <= 0 || t >= 1) continue;
      const e = 1 - Math.pow(1 - t, 2.6), an = -Math.PI / 2 + (hash(i + 89000) - 0.5) * Math.PI * 1.15, d = (58 + 92 * hash(i + 89500)) * 0.55;
      const x = HX + Math.cos(an) * d * e, y = HY + (Math.sin(an) * d - 16) * e, sz = (12 + 15 * hash(i + 90000)) * 0.6;
      const white = hash(i + 90500) < 0.32, col = white ? '#fff2f5' : '#ff94a8';
      k.save(); k.translate(x, y); k.rotate((hash(i + 91000) - 0.5) * (60 * Math.PI / 180) * e); k.scale(0.3 + 0.92 * e, 0.3 + 0.92 * e);
      k.globalAlpha = Math.min(1, t / 0.16) * (1 - t); k.shadowColor = col; k.shadowBlur = 8;
      txt(k, ROS_HEARTS[Math.floor(hash(i + 91500) * 4)], 0, 0, `${sz}px ${SANS}`, col, 'center', 'middle');
      k.restore();
    }
    if (u > 3.45 && u < 4.95) {
      const [cx1, cy1] = path([[3.5, 560, 240], [3.95, HX + 2, HY + 4], [4.25, HX + 2, HY + 4], [4.9, 560, 240]], u);
      ripple(k, HX + 2, HY + 4, (u - ROS_TAP) / 0.5, '255,170,190');
      cursor(k, cx1, cy1, clamp(1 - Math.abs(u - ROS_TAP) / 0.1));
    }
  };
  // @end
  // Caveat（OFL 1.1，原作 unfold 的手写字体）只给纸页立体展开（44）封面用；许可见 fonts/OFL-Caveat.txt
  return { width: CW, height: CH, cycle: CYC, cells: CELLS, fonts: [{ family: 'Caveat', url: 'fonts/Caveat-Bold-latin.woff2' }] };
});
