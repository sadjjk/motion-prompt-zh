MotionPrompt.chunk("explainer", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "'PingFang SC', 'Noto Sans CJK SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
const SERIF = "'Songti SC', 'Noto Serif CJK SC', 'STSong', 'SimSun', serif";
const KAI = "'Kaiti SC', 'STKaiti', 'KaiTi', 'Noto Serif CJK SC', serif";
const MONO = "'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const DISP = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => clamp((u - a) / (b - a));
const inOut3 = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = t => 1 - Math.pow(1 - t, 3);
const backOut = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const resetK = u => inOut3(seg(u, SHOW, SHOW + 0.6));
function polyLen(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
function polyCut(pts, len) {
const out = [pts[0]]; let s = 0;
for (let i = 1; i < pts.length; i++) {
const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0);
if (s + d >= len) { const t = d ? (len - s) / d : 0; out.push([mix(x0, x1, t), mix(y0, y1, t)]); return out; }
out.push(pts[i]); s += d;
}
return out;
}
function polyAt(pts, len) { const c = polyCut(pts, len); return c[c.length - 1]; }
function strokePts(k, pts) { k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); }
function strokeProg(k, pts, prog) { if (prog > 0) strokePts(k, prog >= 1 ? pts : polyCut(pts, polyLen(pts) * prog)); }
function circlePts(cx, cy, r, n = 48, a0 = -Math.PI / 2) { const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * TAU; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
const CELLS = [];
const CB_BOARD = '#1F4A42', CB_W = '#EEECE3', CB_Y = '#F5D76E', CB_R = '#F28B82';
function chalkLine(k, pts, prog, col, wd, seed) {
if (prog <= 0) return;
const part = polyCut(pts, polyLen(pts) * clamp(prog));
k.save(); k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = col;
for (let p = 0; p < 3; p++) {
const ox = (hash(seed * 7 + p) - 0.5) * wd * 0.7, oy = (hash(seed * 13 + p) - 0.5) * wd * 0.7;
k.globalAlpha = 0.55 + 0.25 * hash(seed + p * 3);
k.lineWidth = wd * (0.5 + 0.2 * p);
k.setLineDash([3 + hash(seed + p) * 5, 0.5 + hash(seed * 3 + p) * 1.2]);
k.save(); k.translate(ox, oy); strokePts(k, part); k.restore();
}
k.restore();
}
function chalkText(k, s, x, y, size, col, prog, seed, align = 'left') {
if (prog <= 0) return;
k.save();
k.font = `700 ${size}px ${KAI}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
const w = k.measureText(s).width, x0 = align === 'center' ? x - w / 2 : x;
k.beginPath(); k.rect(x0 - 2, y - size, (w + 4) * clamp(prog), size * 1.3); k.clip();
k.fillStyle = col; k.globalAlpha = 0.9; k.fillText(s, x0, y);
k.globalAlpha = 0.35; k.fillText(s, x0 + 0.6, y + 0.5);
k.globalAlpha = 0.55; k.fillStyle = CB_BOARD;
const n = Math.round(w * size / 14);
for (let i = 0; i < n; i++) k.fillRect(x0 + hash(seed * 31 + i) * w, y - size * 0.85 + hash(seed * 17 + i * 3) * size, 0.9, 0.9);
k.restore();
}
const CB_O = [200, 128], CB_A = 60, CB_B = 45;
const CB_PA = [CB_O[0] + CB_A, CB_O[1]], CB_PB = [CB_O[0], CB_O[1] - CB_B];
const CB_TRI = [CB_PB, CB_O, CB_PA, CB_PB];
const CB_SQA = [CB_O, [CB_O[0], CB_O[1] + CB_A], [CB_PA[0], CB_O[1] + CB_A], CB_PA];
const CB_SQB = [CB_O, [CB_O[0] - CB_B, CB_O[1]], [CB_O[0] - CB_B, CB_PB[1]], CB_PB];
const CB_SQC = [CB_PB, [CB_PB[0] + CB_B, CB_PB[1] - CB_A], [CB_PA[0] + CB_B, CB_PA[1] - CB_A], CB_PA];
const CB_RT = [[CB_O[0] + 9, CB_O[1]], [CB_O[0] + 9, CB_O[1] - 9], [CB_O[0], CB_O[1] - 9]];
const CB_CC = [(CB_PB[0] + CB_PA[0] + CB_B) / 2, (CB_PB[1] + CB_PA[1] - CB_A) / 2];
const CB_RING = []; for (let i = 0; i <= 48; i++) { const a = -Math.PI * 0.9 + (i / 48) * TAU * 1.06; CB_RING.push([CB_CC[0] + Math.cos(a) * 22, CB_CC[1] + Math.sin(a) * 17]); }
const CB_UL1 = [[338, 92], [430, 91], [512, 93]], CB_UL2 = [[342, 99], [432, 98], [508, 100]];
CELLS[0] = (k, w, h, u) => {
const g = k.createRadialGradient(150, 50, 10, 200, 80, 420);
g.addColorStop(0, '#2C5E54'); g.addColorStop(0.45, CB_BOARD); g.addColorStop(1, '#173A34');
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
[[110, 50, 120, 0.06], [420, 150, 110, 0.05]].forEach(([x, y, r, a]) => {
const hz = k.createRadialGradient(x, y, 0, x, y, r); hz.addColorStop(0, `rgba(255,255,255,${a})`); hz.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = hz; k.fillRect(0, 0, CW, CH);
});
const ex = mix(-40, CW + 40, inOut3(seg(u, SHOW, SHOW + 0.8)));
k.save(); k.beginPath(); k.rect(ex, 0, CW, CH); k.clip();
const P = (a, b) => seg(u, a, b);
chalkText(k, '勾股定理', 24, 40, 24, CB_W, P(0.2, 0.7), 1);
chalkLine(k, CB_TRI, P(0.6, 1.4), CB_W, 2.4, 2);
chalkLine(k, CB_RT, P(1.4, 1.55), CB_W, 1.6, 3);
chalkLine(k, CB_SQA, P(1.6, 2.0), CB_W, 2.0, 4);
chalkLine(k, CB_SQB, P(2.0, 2.4), CB_W, 2.0, 5);
chalkLine(k, CB_SQC, P(2.4, 2.9), CB_W, 2.0, 6);
chalkText(k, 'a²', CB_O[0] + CB_A / 2, CB_O[1] + CB_A / 2 + 8, 22, CB_W, P(2.0, 2.2), 7, 'center');
chalkText(k, 'b²', CB_O[0] - CB_B / 2, CB_O[1] - CB_B / 2 + 8, 20, CB_W, P(2.4, 2.6), 8, 'center');
chalkText(k, 'c²', CB_CC[0], CB_CC[1] + 8, 24, CB_W, P(2.9, 3.1), 9, 'center');
chalkLine(k, CB_RING, P(3.2, 3.6), CB_R, 2.4, 10);
chalkText(k, 'a² + b² = c²', 340, 82, 30, CB_Y, P(3.7, 4.3), 11);
chalkLine(k, CB_UL1, P(4.35, 4.55), CB_Y, 2.2, 12);
chalkLine(k, CB_UL2, P(4.55, 4.75), CB_Y, 2.2, 13);
chalkText(k, '3² + 4² = 5²', 352, 140, 22, CB_W, P(4.6, 5.1), 14);
k.restore();
const smear = 1 - seg(u, 6.0, CYC);
if (u > SHOW && smear > 0) {
k.fillStyle = `rgba(255,255,255,${0.045 * smear})`; k.fillRect(0, 16, clamp(ex, 0, CW), 170);
k.save(); k.translate(ex, 100); k.rotate(-0.08);
k.fillStyle = '#6B4A2E'; k.fillRect(-18, -9, 36, 12); k.fillStyle = '#D9D4C7'; k.fillRect(-18, 3, 36, 6);
k.restore();
}
const tr = k.createLinearGradient(0, 198, 0, CH);
tr.addColorStop(0, '#80583A'); tr.addColorStop(1, '#5A3A22');
k.fillStyle = tr; k.fillRect(0, 198, CW, 10);
k.fillStyle = '#F4F1E6'; k.fillRect(452, 193, 28, 6); k.fillStyle = CB_Y; k.fillRect(486, 194, 18, 5);
};
const BP_BG = '#123F74', BP_L = '#EAF2FF', BP_R = '#FF6B5B';
const BP_C = [290, 110];
const BP_OBJ = [
[[[90, 40], [110, 40], [110, 180], [90, 180], [90, 40]], 2.2, false],
[[[110, 75], [150, 75], [150, 145], [110, 145]], 2.2, false],
[[[90, 95], [150, 95]], 1.2, true], [[[90, 125], [150, 125]], 1.2, true],
[circlePts(BP_C[0], BP_C[1], 70), 2.2, false],
[circlePts(BP_C[0], BP_C[1], 35), 2.2, false],
[circlePts(BP_C[0], BP_C[1], 15), 1.8, false],
...[45, 135, 225, 315].map(d => [circlePts(BP_C[0] + Math.cos(d * Math.PI / 180) * 52, BP_C[1] - Math.sin(d * Math.PI / 180) * 52, 6, 20), 1.6, false]),
];
const BP_CON = [
[[76, 110], [164, 110]], [[206, 110], [374, 110]], [[290, 28], [290, 192]],
[[110, 40], [290, 40]], [[150, 75], [290, 75]], [[150, 145], [290, 145]], [[110, 180], [290, 180]],
circlePts(BP_C[0], BP_C[1], 52),
];
const BP_HOLE = [BP_C[0] + Math.cos(-Math.PI / 4) * 52, BP_C[1] + Math.sin(-Math.PI / 4) * 52];
const BP_STEP = 0.16, BP_DRAW = 0.45, BP_T0 = 0.8;
const BP_TB = [400, 142, 128, 56];
const BP_TB_ROWS = [['FIG. 1', 13, 700], ['FLANGE · 法兰', 10, 500], ['SCALE 1:2   NO. 07', 9, 500]];
function bpArrow(k, x, y, ang) {
k.save(); k.translate(x, y); k.rotate(ang);
k.beginPath(); k.moveTo(0, 0); k.lineTo(-7, -2.6); k.lineTo(-7, 2.6); k.closePath(); k.fill(); k.restore();
}
function bpSheet(k, u, withDrawing) {
k.fillStyle = BP_BG; k.fillRect(0, 0, CW, CH);
k.fillStyle = 'rgba(234,242,255,0.10)';
for (let x = 0; x < CW; x += 10) k.fillRect(x, 0, 1, CH);
for (let y = 0; y < CH; y += 10) k.fillRect(0, y, CW, 1);
k.fillStyle = 'rgba(234,242,255,0.22)';
for (let x = 0; x < CW; x += 50) k.fillRect(x, 0, 1, CH);
for (let y = 0; y < CH; y += 50) k.fillRect(0, y, CW, 1);
if (!withDrawing) return;
k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = BP_L; k.fillStyle = BP_L;
k.save(); k.globalAlpha = 0.5 * seg(u, 0.2, 0.8); k.lineWidth = 0.8; k.setLineDash([5, 4]);
BP_CON.forEach(p => strokePts(k, p)); k.restore();
BP_OBJ.forEach(([pts, lw, hidden], i) => {
const t0 = BP_T0 + Math.min(i, 7) * BP_STEP;
k.save(); k.lineWidth = lw; if (hidden) k.setLineDash([4, 3]);
strokeProg(k, pts, inOut3(seg(u, t0, t0 + BP_DRAW))); k.restore();
});
const d = seg(u, 2.5, 3.0), dt = seg(u, 2.9, 3.3);
k.save(); k.lineWidth = 0.9;
if (d > 0) {
strokeProg(k, [[88, 40], [64, 40]], d); strokeProg(k, [[88, 180], [64, 180]], d);
strokeProg(k, [[70, 110], [70, 40]], d); strokeProg(k, [[70, 110], [70, 180]], d);
strokeProg(k, [[110, 182], [110, 200]], d); strokeProg(k, [[150, 147], [150, 200]], d);
strokeProg(k, [[130, 195], [110, 195]], d); strokeProg(k, [[130, 195], [150, 195]], d);
strokeProg(k, [BP_HOLE, [356, 42], [404, 42]], d);
}
if (d >= 1) { bpArrow(k, 70, 40, -Math.PI / 2); bpArrow(k, 70, 180, Math.PI / 2); bpArrow(k, 110, 195, Math.PI); bpArrow(k, 150, 195, 0); }
k.globalAlpha = dt; k.font = `600 11px ${MONO}`; k.textBaseline = 'alphabetic';
k.save(); k.translate(64, 110); k.rotate(-Math.PI / 2); k.textAlign = 'center'; k.fillText('Ø140', 0, 0); k.restore();
k.textAlign = 'center'; k.fillText('40', 130, 191);
k.textAlign = 'left'; k.fillText('4×Ø12', 360, 38);
k.restore();
const [tx, ty, tw, th] = BP_TB;
k.save(); k.lineWidth = 1.4;
strokeProg(k, [[tx, ty], [tx + tw, ty], [tx + tw, ty + th], [tx, ty + th], [tx, ty]], seg(u, 3.4, 3.8));
k.lineWidth = 0.8; const row = th / 3;
strokeProg(k, [[tx, ty + row], [tx + tw, ty + row]], seg(u, 3.7, 3.85)); strokeProg(k, [[tx, ty + row * 2], [tx + tw, ty + row * 2]], seg(u, 3.75, 3.9));
k.textAlign = 'left'; k.textBaseline = 'middle';
BP_TB_ROWS.forEach(([s, sz, wt], i) => {
const n = Math.floor([...s].length * seg(u, 3.9 + i * 0.25, 4.2 + i * 0.25));
k.font = `${wt} ${sz}px ${MONO}`; k.fillText([...s].slice(0, n).join(''), tx + 7, ty + row * (i + 0.5) + 1);
});
k.restore();
k.save(); k.strokeStyle = BP_R; k.fillStyle = BP_R; k.lineWidth = 1.8;
const ring = []; for (let i = 0; i <= 40; i++) { const a = -2.2 + (i / 40) * TAU * 1.08; ring.push([150 + Math.cos(a) * (17 + 2 * Math.sin(a * 2)), 110 + Math.sin(a) * 23]); }
strokeProg(k, ring, inOut3(seg(u, 4.6, 5.0)));
const np = seg(u, 4.95, 5.3);
if (np > 0) { k.font = `700 15px ${KAI}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; const s = '公差 ±0.02', tw2 = k.measureText(s).width;
k.beginPath(); k.rect(160, 46, tw2 * np + 2, 22); k.clip(); k.fillText(s, 162, 63); }
k.restore();
}
CELLS[1] = (k, w, h, u) => {
const r = inOut3(seg(u, SHOW, SHOW + 0.7));
if (r <= 0) { bpSheet(k, u, true); return; }
const up = -r * (CH + 12);
k.save(); k.translate(0, up); bpSheet(k, u, true);
const roll = k.createLinearGradient(0, CH - 10, 0, CH + 12);
roll.addColorStop(0, 'rgba(234,242,255,0)'); roll.addColorStop(0.5, 'rgba(234,242,255,0.35)'); roll.addColorStop(1, 'rgba(6,24,48,0.9)');
k.fillStyle = roll; k.fillRect(0, CH - 10, CW, 22);
k.restore();
k.save(); k.translate(0, up + CH + 12); bpSheet(k, u, false); k.restore();
};
const DM_BG = '#0F1014', DM_B = '#58C4DD', DM_Y = '#F4D35E', DM_R = '#FC6255', DM_W = '#ECECEC';
const DM_O = [56, 112];
const DM_SX = 420 / TAU, DM_AMP = 62;
const DM_N = 160;
const DM_CURVE = Array.from({ length: DM_N + 1 }, (_, i) => { const x = (i / DM_N) * TAU; return [DM_O[0] + x * DM_SX, DM_O[1] - Math.sin(x) * DM_AMP]; });
const DM_TICKS = ['π/2', 'π', '3π/2', '2π'];
const DM_FORM = 'y = sin x';
CELLS[2] = (k, w, h, u) => {
k.fillStyle = DM_BG; k.fillRect(0, 0, CW, CH);
k.save(); k.globalAlpha = 1 - resetK(u);
k.lineCap = 'round'; k.strokeStyle = DM_W; k.fillStyle = DM_W; k.lineWidth = 1.4;
const ax = out3(seg(u, 0.2, 0.9));
if (ax > 0) {
strokePts(k, [[DM_O[0] - 16 * ax, DM_O[1]], [DM_O[0] + 456 * ax, DM_O[1]]]);
strokePts(k, [[DM_O[0], DM_O[1] + 76 * ax], [DM_O[0], DM_O[1] - 80 * ax]]);
if (ax >= 1) {
k.beginPath(); k.moveTo(DM_O[0] + 462, DM_O[1]); k.lineTo(DM_O[0] + 454, DM_O[1] - 3.5); k.lineTo(DM_O[0] + 454, DM_O[1] + 3.5); k.fill();
k.font = `italic 12px ${SERIF}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText('x', DM_O[0] + 466, DM_O[1]);
}
}
k.font = `10px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'top';
DM_TICKS.forEach((s, i) => {
const a = seg(u, 0.9 + i * 0.12, 1.1 + i * 0.12); if (a <= 0) return;
const x = DM_O[0] + (i + 1) * (Math.PI / 2) * DM_SX;
k.globalAlpha = (1 - resetK(u)) * a; strokePts(k, [[x, DM_O[1] - 4], [x, DM_O[1] + 4]]); k.fillText(s, x, DM_O[1] + 7);
});
[[1, '1'], [-1, '-1']].forEach(([v, s], i) => {
const a = seg(u, 1.38 + i * 0.12, 1.58 + i * 0.12); if (a <= 0) return;
const y = DM_O[1] - v * DM_AMP;
k.globalAlpha = (1 - resetK(u)) * a; strokePts(k, [[DM_O[0] - 4, y], [DM_O[0] + 4, y]]);
k.textAlign = 'right'; k.textBaseline = 'middle'; k.fillText(s, DM_O[0] - 8, y);
});
k.globalAlpha = 1 - resetK(u);
k.font = `italic 22px ${SERIF}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
const fw = k.measureText(DM_FORM).width; let fx = 516 - fw;
[...DM_FORM].forEach((c, i) => {
const a = seg(u, 0.6 + i * 0.08, 0.85 + i * 0.08);
k.globalAlpha = (1 - resetK(u)) * a; k.fillStyle = DM_B; k.fillText(c, fx, 38 + 6 * (1 - out3(a)));
fx += k.measureText(c).width;
});
k.globalAlpha = 1 - resetK(u);
const t = inOut3(seg(u, 1.6, 4.6));
if (t > 0) {
const x = t * TAU, px = DM_O[0] + x * DM_SX, py = DM_O[1] - Math.sin(x) * DM_AMP;
k.strokeStyle = DM_B; k.lineWidth = 2.6; strokePts(k, DM_CURVE.slice(0, Math.max(2, Math.ceil(t * DM_N) + 1)).map((p, i, arr) => (i === arr.length - 1 ? [px, py] : p)));
k.save(); k.strokeStyle = DM_B; k.globalAlpha *= 0.35; k.lineWidth = 1; k.setLineDash([3, 3]); strokePts(k, [[px, py], [px, DM_O[1]]]); k.restore();
const slope = Math.cos(x), dx = 1, dy = -DM_AMP * slope / DM_SX, dl = Math.hypot(dx, dy), L = 42;
const flat = Math.abs(slope) < 0.06;
k.strokeStyle = flat ? DM_R : DM_W; k.globalAlpha = (1 - resetK(u)) * 0.85; k.lineWidth = 1.4;
strokePts(k, [[px - dx / dl * L, py - dy / dl * L], [px + dx / dl * L, py + dy / dl * L]]);
k.globalAlpha = 1 - resetK(u);
k.fillStyle = DM_Y; k.beginPath(); k.arc(px, py, 4.5, 0, TAU); k.fill();
k.font = `11px ${MONO}`; k.textAlign = 'right'; k.textBaseline = 'alphabetic';
k.fillStyle = flat ? DM_R : DM_Y; k.fillText(`k = cos x = ${(Math.abs(slope) < 0.005 ? 0 : slope).toFixed(2)}`, 516, 58);
}
k.restore();
};
const MT_RED = '#E4002B', MT_GOLD = '#F2A900', MT_INK = '#1A1A1A';
const MT_LINE = [[30, 170], [110, 170], [150, 130], [250, 130], [300, 80], [420, 80], [460, 40], [510, 40]];
const MT_X = [[360, 14], [360, 80], [390, 110], [390, 196]];
const MT_ST = [
[30, 170, '火车站', 'Railway Sta.', 1, -12, 26], [95, 170, '人民路', 'Renmin Rd', 0, -16, 24], [200, 130, '博物馆', 'Museum', 0, -18, -14],
[275, 105, '大学城', 'University', 0, 10, 20], [360, 80, '市中心', 'City Centre', 2, -54, -16], [510, 40, '机场', 'Airport', 1, -26, 26]];
const MT_OFF = 2, MT_XST = 4;
const MT_LEN = polyLen(MT_LINE);
const MT_AT = MT_ST.map(([x, y]) => { let best = 0, bd = 1e9; for (let l = 0; l <= MT_LEN; l += 0.5) { const [px, py] = polyAt(MT_LINE, l), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = l; } } return best; });
const MT_KEYS = [[0.2, 0], [0.7, MT_AT[1]], [0.95, MT_AT[1]], [1.4, MT_AT[2]], [1.9, MT_AT[2]], [2.3, MT_AT[3]], [2.55, MT_AT[3]], [3.0, MT_AT[4]], [3.7, MT_AT[4]], [4.2, MT_LEN]];
const MT_TRAIN = [4.2, 5.3];
CELLS[3] = (k, w, h, u) => {
k.fillStyle = '#FAFAF7'; k.fillRect(0, 0, CW, CH);
let l = 0;
for (let i = 0; i < MT_KEYS.length - 1; i++) if (u >= MT_KEYS[i][0]) l = mix(MT_KEYS[i][1], MT_KEYS[i + 1][1], inOut3(seg(u, MT_KEYS[i][0], MT_KEYS[i + 1][0])));
const fade = 1 - resetK(u);
k.save(); k.globalAlpha = fade; k.lineCap = 'round'; k.lineJoin = 'round';
k.globalAlpha = fade * seg(u, 0.2, 0.4);
k.fillStyle = MT_RED; k.beginPath(); k.roundRect(16, 14, 22, 22, 4); k.fill();
k.fillStyle = '#fff'; k.font = `900 15px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('1', 27, 26);
k.fillStyle = MT_INK; k.font = `800 15px ${SANS}`; k.textAlign = 'left'; k.fillText('1 号线', 44, 26);
k.globalAlpha = fade;
k.lineWidth = 6; k.strokeStyle = '#E6E6E2'; strokePts(k, MT_LINE);
k.strokeStyle = MT_RED; if (l > 0) strokePts(k, polyCut(MT_LINE, l));
k.strokeStyle = MT_GOLD; strokeProg(k, MT_X, inOut3(seg(u, 3.1, 3.5)));
MT_ST.forEach(([x, y, cn, en, kind, dx, dy], i) => {
if (u < 0.2 || l < MT_AT[i] - 0.5) return;
const reach = MT_KEYS.find(kf => kf[1] >= MT_AT[i] - 0.5)[0];
const sc = backOut(seg(u, reach, reach + 0.25));
const off = i === MT_OFF && u >= 1.6;
k.save(); k.translate(x, y); k.scale(sc, sc);
k.fillStyle = '#fff'; k.strokeStyle = off ? '#AAA' : kind ? MT_INK : MT_RED; k.lineWidth = kind ? 3 : 2;
k.beginPath(); k.arc(0, 0, kind ? 7 : 4.5, 0, TAU); k.fill(); k.stroke();
k.restore();
k.globalAlpha = fade * seg(u, reach, reach + 0.2) * (off ? 0.45 : 1);
k.textAlign = 'left'; k.textBaseline = 'alphabetic';
k.fillStyle = MT_INK; k.font = `800 13px ${SANS}`; k.fillText(cn, x + dx, y + dy);
k.fillStyle = '#888'; k.font = `500 7px ${MONO}`; k.fillText(en, x + dx, y + dy + 10);
k.globalAlpha = fade;
});
const tag = (s, x, y, bg, fg, a) => {
if (a <= 0) return;
k.globalAlpha = fade * a; k.font = `800 9px ${SANS}`; const tw = k.measureText(s).width;
k.fillStyle = bg; k.beginPath(); k.roundRect(x, y, tw + 10, 15, 3); k.fill();
k.fillStyle = fg; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText(s, x + 5, y + 8);
k.globalAlpha = fade;
};
tag('暂停服务', 180, 138, '#888', '#fff', seg(u, 1.65, 1.8));
tag('换乘 2 号线', 366, 10, MT_GOLD, MT_INK, seg(u, 3.4, 3.55));
if (u >= MT_TRAIN[0]) {
const tl = MT_LEN * inOut3(seg(u, MT_TRAIN[0], MT_TRAIN[1]));
const [tx, ty] = polyAt(MT_LINE, tl), [bx, by] = polyAt(MT_LINE, Math.max(0, tl - 2)), [fx, fy] = polyAt(MT_LINE, Math.min(MT_LEN, tl + 2));
k.save(); k.translate(tx, ty); k.rotate(Math.atan2(fy - by, fx - bx));
k.fillStyle = MT_INK; k.strokeStyle = '#fff'; k.lineWidth = 1.5;
k.beginPath(); k.roundRect(-12, -5.5, 24, 11, 5.5); k.fill(); k.stroke();
k.restore();
}
k.restore();
};
const IS_BG = '#EFE7D6', IS_GRAY = '#8F877A', IS_INK = '#1F1B16', IS_RED = '#C8352B';
const IS_ROWS = [['A 城', 12, 76], ['B 城', 8, 122], ['C 城', 5, 168]];
const IS_X0 = 100, IS_DX = 24, IS_UNIT = 10;
const IS_GAP = 0.11, IS_ROWGAP = 0.2;
const IS_MAXN = Math.max(...IS_ROWS.map(r => r[1]));
const IS_START = IS_ROWS.reduce((acc, r, i) => { acc.push(i ? acc[i - 1] + IS_ROWS[i - 1][1] * IS_GAP + IS_ROWGAP : 0.5); return acc; }, []);
const IS_HI = 3.9;
function isPerson(k, col) {
k.fillStyle = col;
k.beginPath(); k.arc(0, -10, 4.2, 0, TAU); k.fill();
k.beginPath(); k.moveTo(-5, -4.5); k.lineTo(5, -4.5); k.lineTo(7, 10); k.lineTo(-7, 10); k.closePath(); k.fill();
}
CELLS[4] = (k, w, h, u) => {
k.fillStyle = IS_BG; k.fillRect(0, 0, CW, CH);
const txtA = seg(u, 0.1, 0.4) * (1 - seg(u, 5.9, 6.3));
k.save();
k.globalAlpha = txtA;
k.save(); k.translate(26, 30); k.scale(0.8, 0.8); isPerson(k, IS_GRAY); k.restore();
k.fillStyle = IS_INK; k.font = `700 12px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText(`= ${IS_UNIT} 万人`, 38, 30);
k.font = `900 15px ${SANS}`; k.textAlign = 'right'; k.fillText('每天乘地铁的人数', 523, 30);
const hi = seg(u, IS_HI, IS_HI + 0.3);
IS_ROWS.forEach(([name, n, cy], r) => {
k.globalAlpha = txtA;
k.fillStyle = IS_INK; k.font = `900 15px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText(name, 22, cy + 1);
let done = 0;
for (let i = 0; i < n; i++) {
const at = IS_START[r] + i * IS_GAP, t = seg(u, at, at + 0.16);
if (t <= 0) continue;
if (t >= 0.5) done++;
const lt = SHOW + (IS_MAXN - 1 - i) * 0.045, lift = out3(seg(u, lt, lt + 0.25));
if (lift >= 1) continue;
const drop = out3(clamp(t * 1.6)), sq = Math.sin(Math.PI * seg(t, 0.55, 1));
const sc = mix(1.5, 1, drop);
const col = r === 0 && hi > 0 ? (hi >= 1 ? IS_RED : `rgb(${Math.round(mix(143, 200, hi))},${Math.round(mix(135, 53, hi))},${Math.round(mix(122, 43, hi))})`) : IS_GRAY;
k.globalAlpha = clamp(t * 3) * (1 - lift);
k.save(); k.translate(IS_X0 + i * IS_DX, cy + 10 - 30 * lift);
k.scale(sc * (1 + 0.1 * sq), sc * (1 - 0.18 * sq)); k.translate(0, -10);
isPerson(k, col); k.restore();
}
if (done > 0) {
k.globalAlpha = txtA;
k.fillStyle = r === 0 && hi >= 1 ? IS_RED : IS_INK; k.font = `900 18px ${DISP}`; k.textAlign = 'left'; k.textBaseline = 'middle';
k.fillText(`${done * IS_UNIT} 万`, IS_X0 + IS_MAXN * IS_DX + 4, cy + 1);
}
});
const ta = seg(u, IS_HI + 0.3, IS_HI + 0.45);
if (ta > 0) {
k.globalAlpha = txtA * ta; k.font = `800 11px ${SANS}`;
const x = IS_X0 + IS_MAXN * IS_DX + 64, y = IS_ROWS[0][2] - 9, sc = backOut(ta);
k.save(); k.translate(x + 18, y + 9); k.scale(sc, sc);
k.fillStyle = IS_RED; k.beginPath(); k.roundRect(-18, -9, 36, 18, 3); k.fill();
k.fillStyle = '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('最多', 0, 1);
k.restore();
}
k.restore();
};
const MN_BG = '#F4F1EA', MN_INK = '#2A2622', MN_SUB = '#6E675C';
const MN_C = [270, 88], MN_R = 56, MN_W = 9;
const MN_A0 = -Math.PI * 0.62, MN_SPAN = TAU * 0.93;
const MN_N = 120, MN_DRY = 0.72;
const MN_LINE = '心不动，则万物静';
CELLS[5] = (k, w, h, u) => {
k.fillStyle = MN_BG; k.fillRect(0, 0, CW, CH);
k.fillStyle = 'rgba(120,100,70,0.05)';
for (let i = 0; i < 160; i++) k.fillRect(hash(i * 3) * CW, hash(i * 7 + 1) * CH, 6 + hash(i) * 14, 1);
const back = inOut3(seg(u, SHOW, SHOW + 0.8));
const prog = inOut3(seg(u, 0.3, 1.5)) * (1 - back);
const ink = 1 - 0.7 * seg(u, SHOW, SHOW + 0.5);
const n = Math.floor(MN_N * prog);
k.save(); k.lineCap = 'round'; k.strokeStyle = MN_INK;
for (let i = 0; i < n; i++) {
const t = i / MN_N, a1 = MN_A0 + MN_SPAN * t, a2 = MN_A0 + MN_SPAN * (i + 1) / MN_N;
const wd = MN_W * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.3))) * (1 - 0.5 * seg(t, 0.8, 1));
const r1 = MN_R + 2 * Math.sin(t * 9), r2 = MN_R + 2 * Math.sin((i + 1) / MN_N * 9);
const p1 = [MN_C[0] + Math.cos(a1) * r1, MN_C[1] + Math.sin(a1) * r1], p2 = [MN_C[0] + Math.cos(a2) * r2, MN_C[1] + Math.sin(a2) * r2];
if (t < MN_DRY) { k.globalAlpha = ink * 0.92; k.lineWidth = wd; strokePts(k, [p1, p2]); continue; }
const dry = (t - MN_DRY) / (1 - MN_DRY);
for (let j = 0; j < 5; j++) {
if (hash(i * 5 + j) < dry * 0.75) continue;
const off = (j / 4 - 0.5) * wd, nx = Math.cos(a1), ny = Math.sin(a1);
k.globalAlpha = ink * (0.85 - 0.4 * dry); k.lineWidth = wd / 5;
strokePts(k, [[p1[0] + nx * off, p1[1] + ny * off], [p2[0] + nx * off, p2[1] + ny * off]]);
}
}
k.restore();
const fade = 1 - resetK(u);
const za = seg(u, 1.5, 2.3);
if (za > 0) {
k.save(); k.globalAlpha = za * fade * ink; k.fillStyle = MN_INK;
k.translate(MN_C[0], MN_C[1] + 2); k.scale(mix(1.06, 1, out3(za)), mix(1.06, 1, out3(za)));
k.font = `400 54px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('静', 0, 0);
k.restore();
}
k.save(); k.font = `400 13px ${SERIF}`; k.textBaseline = 'middle'; k.textAlign = 'left'; k.fillStyle = MN_SUB;
const cs = [...MN_LINE], cw = 17, x0 = MN_C[0] - (cs.length * cw) / 2;
cs.forEach((c, i) => { const a = seg(u, 2.5 + i * 0.16, 2.8 + i * 0.16); if (a > 0) { k.globalAlpha = a * fade; k.fillText(c, x0 + i * cw + 2, 178); } });
k.restore();
};
const KN_W = '#F5F5F7', KN_G = '#86868B';
const KN_VAL = 32, KN_NUM = 112, KN_UNIT = 30, KN_BASE = 146;
const KN_ROLL = [0.8, 2.2], KN_BAR = [2.8, 3.6];
CELLS[6] = (k, w, h, u) => {
k.fillStyle = '#000'; k.fillRect(0, 0, CW, CH);
const fade = 1 - inOut3(seg(u, SHOW, SHOW + 0.9));
k.save(); k.globalAlpha = fade;
const glow = k.createRadialGradient(270, 110, 0, 270, 110, 200);
glow.addColorStop(0, `rgba(70,120,255,${0.18 * seg(u, 0.8, 2.2)})`); glow.addColorStop(1, 'rgba(0,0,0,0)');
k.fillStyle = glow; k.fillRect(0, 0, CW, CH);
k.textBaseline = 'alphabetic';
k.font = `700 ${KN_NUM}px ${DISP}`; const nw = k.measureText(String(KN_VAL)).width;
k.font = `600 ${KN_UNIT}px ${SANS}`; const uw = k.measureText('小时').width;
const gx = (CW - (nw + 10 + uw)) / 2, nx = gx + nw;
k.globalAlpha = fade * seg(u, 0.3, 0.7); k.fillStyle = KN_G; k.font = `600 17px ${SANS}`; k.textAlign = 'center';
k.fillText('续航', CW / 2, 40 + 6 * (1 - out3(seg(u, 0.3, 0.7))));
const r = seg(u, KN_ROLL[0], KN_ROLL[1]);
if (r > 0) {
const v = Math.round(KN_VAL * out3(r)), land = seg(u, KN_ROLL[1], KN_ROLL[1] + 0.3);
const sc = land > 0 ? 1 + 0.04 * Math.sin(Math.PI * land) : 1;
k.globalAlpha = fade * seg(u, KN_ROLL[0], KN_ROLL[0] + 0.2); k.fillStyle = KN_W; k.font = `700 ${KN_NUM}px ${DISP}`; k.textAlign = 'right';
k.save(); k.translate(nx, KN_BASE); k.scale(sc, sc); k.fillText(String(v), 0, 0); k.restore();
}
const ua = seg(u, 2.2, 2.6);
if (ua > 0) { k.globalAlpha = fade * ua; k.fillStyle = KN_W; k.font = `600 ${KN_UNIT}px ${SANS}`; k.textAlign = 'left'; k.fillText('小时', nx + 10 + 12 * (1 - out3(ua)), KN_BASE); }
const b = inOut3(seg(u, KN_BAR[0], KN_BAR[1]));
if (b > 0) {
const bw = nw + 10 + uw, bar = k.createLinearGradient(gx, 0, gx + bw, 0);
bar.addColorStop(0, '#FFE7A3'); bar.addColorStop(0.5, '#F2A54A'); bar.addColorStop(1, '#E8603C');
k.globalAlpha = fade; k.fillStyle = bar; k.beginPath(); k.roundRect(gx, KN_BASE + 16, bw * b, 5, 2.5); k.fill();
}
k.restore();
};
const SF_GOLD = '#F2C46D', SF_STARS = 90;
const SF_C = [270, 92], SF_BR = 30;
const SF_BULB = (() => {
const a0 = Math.acos(-0.4), a1 = Math.acos(0.4) + TAU, out = [];
for (let i = 0; i <= 40; i++) { const a = mix(a0, a1, i / 40); out.push([SF_C[0] + Math.cos(a) * SF_BR, SF_C[1] + Math.sin(a) * SF_BR]); }
const yb = SF_C[1] + Math.sin(a0) * SF_BR;
return [...out, [282, yb + 16], [258, yb + 16], [258, yb]];
})();
const SF_PTS = [[96, 72], [168, 46], [236, 80], [310, 58], [362, 112], [436, 92], [470, 156]];
const SF_EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 4]];
function sfDot(k, x, y, r, a) {
const g = k.createRadialGradient(x, y, 0, x, y, r * 4);
g.addColorStop(0, `rgba(255,243,208,${a})`); g.addColorStop(0.3, `rgba(242,196,109,${0.8 * a})`); g.addColorStop(1, 'rgba(242,196,109,0)');
k.fillStyle = g; k.beginPath(); k.arc(x, y, r * 4, 0, TAU); k.fill();
k.fillStyle = `rgba(255,250,235,${a})`; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
}
CELLS[7] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#05070F'); bg.addColorStop(1, '#0E1430');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < SF_STARS; i++) {
const tw = 0.5 + 0.5 * Math.sin(TAU * (u / CYC) * (1 + Math.floor(hash(i * 5) * 4)) + hash(i * 9) * TAU);
k.fillStyle = `rgba(207,214,234,${0.15 + 0.55 * tw * hash(i * 2 + 1)})`;
k.fillRect(hash(i * 3 + 7) * CW, hash(i * 11 + 3) * CH, hash(i) > 0.85 ? 2 : 1, hash(i) > 0.85 ? 2 : 1);
}
const scatter = out3(seg(u, 2.8, 3.4));
const gather = inOut3(seg(u, 5.5, 5.9));
const sink = inOut3(seg(u, 5.9, CYC));
const rise = out3(seg(u, 0.3, 1.3));
const bp = inOut3(seg(u, 1.4, 2.6)), ba = 1 - seg(u, 2.8, 3.1);
if (bp > 0 && ba > 0) {
k.save(); k.globalAlpha = ba; k.strokeStyle = SF_GOLD; k.lineWidth = 2; k.lineJoin = 'round'; k.lineCap = 'round';
k.shadowColor = 'rgba(242,196,109,0.8)'; k.shadowBlur = 10; strokeProg(k, SF_BULB, bp);
if (bp >= 1) { strokePts(k, [[260, 130], [280, 130]]); }
k.restore();
}
const brk = seg(u, SHOW, 5.7);
SF_EDGES.forEach(([a, b], i) => {
const p = inOut3(seg(u, 3.4 + i * 0.14, 3.7 + i * 0.14)); if (p <= 0 || brk >= 1) return;
const A = SF_PTS[a], B = SF_PTS[b], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
const s = [mix(A[0], m[0], brk), mix(A[1], m[1], brk)], e = [mix(B[0], m[0], brk), mix(B[1], m[1], brk)];
k.save(); k.strokeStyle = 'rgba(242,196,109,0.6)'; k.lineWidth = 1.2; strokePts(k, [s, [mix(s[0], e[0], p), mix(s[1], e[1], p)]]); k.restore();
});
if (scatter <= 0 || gather >= 1) {
const y = gather >= 1 ? mix(SF_C[1], 236, sink) : mix(236, SF_C[1], rise);
sfDot(k, SF_C[0], y, u > 1.3 && u < 2.8 ? 4 + 1.5 * seg(u, 1.3, 1.6) : 4, 1);
} else {
const s = scatter * (1 - gather);
SF_PTS.forEach(([x, y], i) => {
const tw = 0.85 + 0.15 * Math.sin(TAU * (u / CYC) * 4 + i);
sfDot(k, mix(SF_C[0], x, s), mix(SF_C[1], y, s), mix(4, 2.6, s), tw);
});
}
};
const DG_BG = '#15130F', DG_GOLD = '#F0B44C', DG_GLOW = 'rgba(240,180,76,0.7)', DG_BLUR = 8;
const DG_HEAD = circlePts(196, 64, 13, 32, Math.PI / 2);
const DG_STROKES = [
[[[60, 184], [480, 184]], 0.3, 0.7],
[[[226, 120], [434, 120]], 0.6, 0.95], [[[244, 120], [244, 184]], 0.85, 1.05], [[[416, 120], [416, 184]], 0.95, 1.15],
[[[146, 82], [150, 142], [204, 142]], 1.1, 1.45], [[[152, 142], [152, 184]], 1.35, 1.5], [[[200, 142], [200, 184]], 1.4, 1.55],
[DG_HEAD, 1.5, 1.8],
[[[194, 78], [186, 104], [182, 138], [236, 140], [236, 181], [252, 182]], 1.75, 2.25],
[[[192, 92], [222, 112], [262, 112]], 2.15, 2.5],
[[[258, 119], [262, 108], [292, 113], [322, 108], [326, 119]], 2.5, 2.85], [[[292, 113], [292, 119]], 2.8, 2.9],
[[[380, 120], [404, 120]], 2.95, 3.05], [[[392, 120], [372, 84], [398, 60]], 3.0, 3.25],
[[[388, 56], [414, 62], [422, 82], [396, 79], [388, 56]], 3.2, 3.5],
];
const DG_ON = 3.6, DG_FLIP = [4.2, 4.8];
CELLS[8] = (k, w, h, u) => {
k.fillStyle = DG_BG; k.fillRect(0, 0, CW, CH);
const flick = u >= DG_ON && u < DG_ON + 0.3 ? (hash(Math.floor(u * 30)) > 0.45 ? 1 : 0.25) : 1;
const lit = seg(u, DG_ON, DG_ON + 0.05) * flick * (1 - seg(u, SHOW, SHOW + 0.25));
if (lit > 0) {
k.save(); k.globalAlpha = lit;
const cone = k.createLinearGradient(410, 80, 300, 120);
cone.addColorStop(0, 'rgba(255,190,90,0.22)'); cone.addColorStop(1, 'rgba(255,140,60,0.03)');
k.fillStyle = cone; k.beginPath(); k.moveTo(396, 79); k.lineTo(422, 82); k.lineTo(380, 120); k.lineTo(250, 120); k.closePath(); k.fill();
k.translate(318, 120); k.scale(1, 0.13);
const pool = k.createRadialGradient(0, 0, 0, 0, 0, 90);
pool.addColorStop(0, 'rgba(255,200,110,0.55)'); pool.addColorStop(0.6, 'rgba(255,106,61,0.18)'); pool.addColorStop(1, 'rgba(255,106,61,0)');
k.fillStyle = pool; k.beginPath(); k.arc(0, 0, 90, 0, TAU); k.fill();
k.restore();
}
k.save(); k.strokeStyle = DG_GOLD; k.lineWidth = 1.8; k.lineCap = 'round'; k.lineJoin = 'round';
k.shadowColor = DG_GLOW; k.shadowBlur = DG_BLUR;
const N = DG_STROKES.length;
DG_STROKES.forEach(([pts, a, b], i) => {
const rs = SHOW + (N - 1 - i) * 0.035, back = inOut3(seg(u, rs, rs + 0.3));
strokeProg(k, pts, inOut3(seg(u, a, b)) * (1 - back));
});
if (lit > 0) { k.globalAlpha = lit; k.fillStyle = '#FFF4D6'; k.beginPath(); k.arc(408, 79, 2.6, 0, TAU); k.fill(); k.globalAlpha = 1; }
const f = inOut3(seg(u, DG_FLIP[0], DG_FLIP[1]));
if (f > 0 && f < 1) {
const tip = [292 + 30 * Math.cos(Math.PI * f), 113 - 16 * Math.sin(Math.PI * f) - 5 * (1 - Math.abs(Math.cos(Math.PI * f)))];
strokePts(k, [[292, 113], [mix(292, tip[0], 0.5), Math.min(113, tip[1]) - 4 * Math.sin(Math.PI * f)], tip]);
}
k.restore();
};
const CL_BG = '#FFF1F5', CL_FLOOR = '#FFD6E3', CL_DARK = '#3B2430', CL_GROUND = 170;
const CL_BEANS = [[322, '#FF8FB1', 1.0, 2.3], [252, '#C9B6FF', 1.3, 2.9], [182, '#FFD25A', 1.6, 3.3]];
const CL_BW = 36, CL_BH = 48;
const CL_HAND = [3.0, 3.5], CL_JUMP = [3.7, 4.5];
const clShade = (hex, t) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(t > 0 ? mix(v, 255, t) : mix(v, 0, -t))); return `rgb(${c})`; };
const clPop = t => { const s = backOut(clamp(t)); return [1 + (1 - s) * 0.6, s]; };
function clBody(k, x, yb, sx, sy, wd, ht, col, path) {
if (sy <= 0.01) return;
k.save(); k.fillStyle = `rgba(150,60,90,${0.18 * Math.min(1, sy)})`; k.beginPath(); k.ellipse(x, CL_GROUND + 2, wd * 0.55 * sx, 4, 0, 0, TAU); k.fill(); k.restore();
k.save(); k.translate(x, yb); k.scale(sx, sy);
const g = k.createRadialGradient(-wd * 0.25, -ht * 0.75, 2, 0, -ht * 0.5, ht * 0.75);
g.addColorStop(0, clShade(col, 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, clShade(col, -0.18));
k.fillStyle = g; path(k); k.fill();
k.fillStyle = 'rgba(255,255,255,0.55)'; k.beginPath(); k.ellipse(-wd * 0.22, -ht * 0.78, wd * 0.12, ht * 0.07, -0.5, 0, TAU); k.fill();
k.restore();
}
const clBean = k => { k.beginPath(); k.roundRect(-CL_BW / 2, -CL_BH, CL_BW, CL_BH, CL_BW / 2); };
function clFace(k, x, yb, sx, sy, blink, happy) {
if (sy < 0.3) return;
k.save(); k.translate(x, yb - CL_BH * 0.58 * sy); k.scale(sx, sy);
k.fillStyle = CL_DARK; k.strokeStyle = CL_DARK; k.lineWidth = 1.8; k.lineCap = 'round';
[-7, 7].forEach(ex => {
if (happy) { k.beginPath(); k.arc(ex, 1, 3, Math.PI * 1.15, Math.PI * 1.85); k.stroke(); }
else if (blink) strokePts(k, [[ex - 2.6, 0], [ex + 2.6, 0]]);
else { k.beginPath(); k.arc(ex, 0, 2.6, 0, TAU); k.fill(); }
});
k.fillStyle = 'rgba(224,90,138,0.45)'; [-11, 11].forEach(bx => { k.beginPath(); k.ellipse(bx, 6, 3.5, 2, 0, 0, TAU); k.fill(); });
k.beginPath(); if (happy) { k.fillStyle = CL_DARK; k.arc(0, 5, 3.4, 0, Math.PI); k.fill(); } else { k.arc(0, 4, 2.6, 0.2, Math.PI - 0.2); k.stroke(); }
k.restore();
}
function clCup(k, x, yb, sx, sy) {
if (sy <= 0.01) return;
k.save(); k.translate(x, yb); k.scale(sx, sy);
k.strokeStyle = '#E05A8A'; k.lineWidth = 2.4; k.lineCap = 'round'; strokePts(k, [[3, -30], [8, -44]]);
const g = k.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, clShade('#D9A06B', 0.3)); g.addColorStop(1, '#C98A55');
k.fillStyle = g; k.beginPath(); k.moveTo(-12, -28); k.lineTo(12, -28); k.lineTo(9, 0); k.lineTo(-9, 0); k.closePath(); k.fill();
k.fillStyle = '#C9B6FF'; k.beginPath(); k.roundRect(-14, -33, 28, 6, 3); k.fill();
k.fillStyle = CL_DARK; [[-5, -5], [0, -4], [5, -6], [-2, -9], [4, -10]].forEach(([px, py]) => { k.beginPath(); k.arc(px, py, 1.8, 0, TAU); k.fill(); });
k.fillStyle = 'rgba(255,255,255,0.5)'; k.fillRect(-8, -24, 2.5, 16);
k.restore();
}
CELLS[9] = (k, w, h, u) => {
k.fillStyle = CL_BG; k.fillRect(0, 0, CW, CH);
k.fillStyle = CL_FLOOR; k.fillRect(0, CL_GROUND, CW, CH - CL_GROUND);
const flat = i => inOut3(seg(u, SHOW + i * 0.08, SHOW + 0.4 + i * 0.08));
const squash = ([sx, sy], f) => [sx * (1 + 0.5 * f), sy * (1 - f)];
const [stx, sty] = squash(clPop(seg(u, 0.2, 0.65)), flat(4));
clBody(k, 440, CL_GROUND, stx, sty, 110, 62, '#9EE6D0', kk => { kk.beginPath(); kk.roundRect(-55, -62, 110, 62, 10); });
if (sty > 0.3) {
k.save(); k.translate(440, CL_GROUND); k.scale(stx, sty);
['#FF8FB1', '#FFFFFF', '#FF8FB1', '#FFFFFF', '#FF8FB1'].forEach((c, i) => { k.fillStyle = c; k.beginPath(); k.roundRect(-60 + i * 24, -72, 24, 12, i === 0 ? [6, 0, 0, 6] : i === 4 ? [0, 6, 6, 0] : 0); k.fill(); });
k.fillStyle = CL_DARK; k.font = `800 12px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('奶茶', 0, -36);
k.restore();
}
const j = seg(u, CL_JUMP[0], CL_JUMP[1]) * 2, jf = j - Math.floor(j);
const hop = u >= CL_JUMP[0] && u < CL_JUMP[1] ? Math.sin(Math.PI * jf) * 26 : 0;
const landSq = u >= CL_JUMP[0] && u < CL_JUMP[1] + 0.12 ? Math.max(0, 1 - Math.min(jf, 1 - jf) * 8) * (hop < 6 ? 1 : 0) : 0;
let b0 = null;
CL_BEANS.forEach(([x, col, at, bl], i) => {
let [sx, sy] = squash(clPop(seg(u, at, at + 0.45)), flat(2 - i));
const bob = Math.sin(TAU * (u / CYC) * 3 + i) * 1.2 * seg(u, at + 0.45, at + 0.6);
let yb = CL_GROUND;
if (i === 0) { yb -= hop; sx *= 1 + 0.12 * landSq; sy *= 1 - 0.12 * landSq; b0 = [x, yb, sx, sy]; }
clBody(k, x, yb, sx, sy * (1 + bob / CL_BH), CL_BW, CL_BH, col, clBean);
const blink = Math.abs(u - bl) < 0.07 || Math.abs(u - bl - 0.22) < 0.05;
clFace(k, x, yb, sx, sy, blink, i === 0 && u >= CL_HAND[1]);
});
const [cx0, cy0] = [440, CL_GROUND - 62];
let [csx, csy] = clPop(seg(u, 0.6, 1.0));
let cx = cx0, cy = cy0;
const hp = inOut3(seg(u, CL_HAND[0], CL_HAND[1]));
if (b0 && hp > 0) {
const tx = b0[0] + 24, ty = b0[1] - 14;
cx = mix(cx0, tx, hp); cy = mix(cy0, ty, hp) - Math.sin(Math.PI * hp) * 30;
if (hp >= 1) { csx = b0[2]; csy = Math.min(1, b0[3]); }
}
if (hp <= 0) [csx, csy] = squash([csx, csy], flat(3));
clCup(k, cx, cy, csx * 0.9, csy * 0.9);
};
const ED_BG = '#F6F1E7', ED_INK = '#1E1B17', ED_DIM = '#8A8174', ED_RED = '#B3261E';
const ED_M = 30, ED_RULE = 30;
const ED_RULE_T = [0.2, 0.7], ED_TITLE_T = [0.7, 1.2];
const ED_COLS = [30, 186], ED_COLW = 140;
const ED_ROW0 = 118, ED_LH = 10, ED_ROWS = 7;
const ED_LINE_T0 = 1.3, ED_LINE_DT = 0.09;
const ED_QX = 372, ED_QW = 137, ED_QROWS = 5, ED_QUOTE = [3.2, 3.8];
const ED_QLINES = ['「慢一点，', '才看得见。」'];
const ED_PAGE_T = 4.0, ED_TURN = [SHOW, SHOW + 0.8];
function edBar(k, x, y, wd, last, a) { k.globalAlpha = a; k.fillRect(x, y, wd * (last ? 0.55 : 1), 3); }
CELLS[10] = (k, w, h, u) => {
k.fillStyle = ED_BG; k.fillRect(0, 0, CW, CH);
const turn = inOut3(seg(u, ED_TURN[0], ED_TURN[1]));
if (turn >= 1) return;
k.save(); k.translate(-turn * (CW + 24), 0);
k.fillStyle = ED_BG; k.fillRect(0, 0, CW, CH);
if (turn > 0) { const sh = k.createLinearGradient(CW, 0, CW + 18, 0); sh.addColorStop(0, 'rgba(60,40,20,0.22)'); sh.addColorStop(1, 'rgba(60,40,20,0)'); k.fillStyle = sh; k.fillRect(CW, 0, 18, CH); }
const half = (CW / 2 - ED_M) * inOut3(seg(u, ED_RULE_T[0], ED_RULE_T[1]));
if (half > 0) { k.fillStyle = ED_INK; k.fillRect(CW / 2 - half, ED_RULE, half * 2, 1); }
const ma = seg(u, ED_RULE_T[1], ED_RULE_T[1] + 0.3);
if (ma > 0) {
k.globalAlpha = ma; k.textBaseline = 'alphabetic';
k.fillStyle = ED_INK; k.font = `700 12px ${SERIF}`; k.textAlign = 'left'; k.fillText('生活周刊', ED_M, ED_RULE - 8);
k.fillStyle = ED_DIM; k.font = `500 10px ${DISP}`; k.textAlign = 'right'; k.fillText('NO. 46 · 2026', CW - ED_M, ED_RULE - 8);
k.fillStyle = ED_RED; k.font = `700 10px ${SANS}`; k.textAlign = 'left'; k.fillText('专题 · FEATURE', ED_M, ED_RULE + 16);
k.globalAlpha = 1;
}
const ta = seg(u, ED_TITLE_T[0], ED_TITLE_T[1]);
if (ta > 0) {
k.globalAlpha = ta; k.fillStyle = ED_INK; k.font = `700 50px ${SERIF}`; k.textAlign = 'left';
k.fillText('慢生活', ED_M, 98 - 18 * (1 - out3(ta))); k.globalAlpha = 1;
}
k.fillStyle = ED_DIM;
ED_COLS.forEach((cx, c) => {
for (let r = 0; r < ED_ROWS; r++) {
const a = seg(u, ED_LINE_T0 + (c * ED_ROWS + r) * ED_LINE_DT, ED_LINE_T0 + (c * ED_ROWS + r) * ED_LINE_DT + 0.25);
if (a > 0) edBar(k, cx, ED_ROW0 + r * ED_LH, ED_COLW * (0.9 + 0.1 * hash(c * 20 + r)) * a, r === ED_ROWS - 1, 0.55);
}
});
const q = inOut3(seg(u, ED_QUOTE[0], ED_QUOTE[1]));
for (let r = 0; r < ED_QROWS; r++) {
const t0 = ED_LINE_T0 + (2 * ED_ROWS + r) * ED_LINE_DT;
const a = seg(u, t0, t0 + 0.25);
if (a > 0 && q < 1) edBar(k, ED_QX + 12, 98 + r * ED_LH, (ED_QW - 12) * (0.88 + 0.12 * hash(r + 50)) * a, r === ED_QROWS - 1, 0.55 * (1 - q));
}
k.globalAlpha = 1;
if (q > 0) {
k.fillStyle = ED_RED; k.fillRect(ED_QX, 92, 2.5, 56 * q);
k.save(); k.globalAlpha = q; k.fillStyle = ED_INK; k.font = `600 20px ${SERIF}`; k.textAlign = 'left';
ED_QLINES.forEach((s, i) => { k.save(); k.translate(ED_QX + 12, 114 + i * 28); k.transform(1, 0, -0.2, 1, 0, 0); k.fillText(s, 0, 0); k.restore(); });
k.restore();
}
const pa = seg(u, ED_PAGE_T, ED_PAGE_T + 0.4);
if (pa > 0) {
k.globalAlpha = pa; k.fillStyle = ED_DIM; k.font = `500 10px ${DISP}`; k.textAlign = 'right'; k.fillText('P. 24', CW - ED_M, 196);
k.fillRect(CW - ED_M - 60, 192, 24, 1); k.globalAlpha = 1;
}
k.restore();
};
const SL_BG = '#0B0A08', SL_INK = '#E9E1CF', SL_SIL = '#1D1812', SL_GROUND = '#6B5D48';
const SL_FPS = 18;
const SL_TRAIN = [0.4, 2.2], SL_STOP = 120, SL_RAIL = 156;
const SL_CARD = [2.4, 4.0];
const SL_WALK = [4.2, 5.2], SL_STEP = 34;
const SL_OPEN = [0, 0.6], SL_CLOSE = [SHOW, 6.0];
const SL_R = Math.hypot(CW, CH) / 2 + 4;
function slTrain(k, x) {
k.fillStyle = SL_SIL;
k.fillRect(x, 112, 70, 28); k.fillRect(x + 60, 96, 30, 46); k.fillRect(x + 56, 91, 38, 6); k.fillRect(x + 12, 96, 10, 16); k.fillRect(x - 2, 138, 94, 8);
k.beginPath(); k.moveTo(x - 12, 150); k.lineTo(x, 130); k.lineTo(x, 150); k.closePath(); k.fill();
[16, 40, 74].forEach(dx => { k.beginPath(); k.arc(x + dx, 148, 8, 0, TAU); k.fill(); });
for (let i = 0; i < 3; i++) {
const cx = x + 98 + i * 96;
k.fillStyle = SL_SIL; k.fillRect(cx, 104, 90, 42); k.fillRect(cx - 6, 128, 6, 4);
[16, 74].forEach(dx => { k.beginPath(); k.arc(cx + dx, 148, 7, 0, TAU); k.fill(); });
k.fillStyle = '#B9A888'; for (let j = 0; j < 4; j++) k.fillRect(cx + 8 + j * 21, 112, 13, 12);
}
k.fillStyle = '#B9A888'; k.fillRect(x + 68, 102, 14, 12);
}
CELLS[11] = (k, w, h, u) => {
const q = Math.floor(u * SL_FPS);
k.fillStyle = SL_BG; k.fillRect(0, 0, CW, CH);
k.save(); k.translate((hash(q + 1) - 0.5) * 3, (hash(q + 2) - 0.5) * 4);
const card = u >= SL_CARD[0] && u < SL_CARD[1];
if (!card) {
const sky = k.createLinearGradient(0, 0, 0, SL_RAIL); sky.addColorStop(0, '#D8C9A8'); sky.addColorStop(1, '#A8977A');
k.fillStyle = sky; k.fillRect(-6, -6, CW + 12, SL_RAIL + 6);
k.fillStyle = SL_GROUND; k.fillRect(-6, SL_RAIL, CW + 12, CH - SL_RAIL + 6);
k.fillStyle = '#4E4334'; k.fillRect(-6, SL_RAIL, CW + 12, 4);
const tx = mix(CW + 20, SL_STOP, out3(seg(u, SL_TRAIN[0], SL_TRAIN[1])));
for (let i = 0; i < 6; i++) {
const p = (u * 0.9 + i / 6) % 1;
k.fillStyle = `rgba(138,130,112,${0.5 * (1 - p)})`;
k.beginPath(); k.arc(tx + 17 + p * 46, 92 - p * 56, 5 + p * 12, 0, TAU); k.fill();
}
slTrain(k, tx);
k.fillStyle = SL_SIL; k.fillRect(-6, 26, CW + 12, 9);
[40, 250, 460].forEach(px => k.fillRect(px, 35, 5, SL_RAIL - 35));
const wk = seg(u, SL_WALK[0], SL_WALK[1]);
if (u >= SL_CARD[1]) {
const px = mix(236, 330, wk), by = SL_RAIL + SL_STEP * out3(seg(wk, 0, 0.3)), step = Math.sin(wk * Math.PI * 8) * 2;
k.fillRect(px - 5, by - 26, 10, 18); k.fillRect(px - 4 + step, by - 9, 3, 9); k.fillRect(px + 1 - step, by - 9, 3, 9);
k.beginPath(); k.arc(px, by - 31, 5, 0, TAU); k.fill(); k.fillRect(px - 7, by - 37, 14, 2); k.fillRect(px - 4, by - 41, 8, 4);
k.fillRect(px + 6, by - 16, 8, 7);
}
} else {
k.fillStyle = SL_BG; k.fillRect(-6, -6, CW + 12, CH + 12);
k.strokeStyle = SL_INK; k.lineWidth = 2; k.strokeRect(22, 16, CW - 44, CH - 32);
k.lineWidth = 1; k.strokeRect(30, 24, CW - 60, CH - 48);
[[30, 24, 1, 1], [CW - 30, 24, -1, 1], [30, CH - 24, 1, -1], [CW - 30, CH - 24, -1, -1]].forEach(([x, y, a, b]) => {
k.lineWidth = 1.5; k.beginPath(); k.moveTo(x, y + b * 30); k.quadraticCurveTo(x + a * 4, y + b * 4, x + a * 30, y); k.stroke();
k.beginPath(); k.arc(x + a * 10, y + b * 10, 3, 0, TAU); k.stroke();
});
k.fillStyle = SL_INK; k.font = `700 34px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('终于到了！', CW / 2, CH / 2 + 2);
}
k.restore();
k.fillStyle = `rgba(0,0,0,${0.14 * hash(q * 3 + 5)})`; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < 50; i++) {
const g = hash(q * 37 + i * 11);
k.fillStyle = g > 0.5 ? 'rgba(242,234,216,0.5)' : 'rgba(20,16,10,0.4)';
const s = hash(q * 13 + i) > 0.92 ? 2.5 : 1;
k.fillRect(hash(q * 31 + i * 7) * CW, hash(q * 17 + i * 3) * CH, s, s);
}
const sq = Math.floor(u * 6);
k.fillStyle = 'rgba(240,230,210,0.35)';
for (let i = 0; i < 2; i++) if (hash(sq + i * 5) > 0.5) k.fillRect(hash(sq + i * 9 + 3) * CW, 0, 1, CH);
const vg = k.createRadialGradient(CW / 2, CH / 2, 110, CW / 2, CH / 2, 300);
vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
k.fillStyle = vg; k.fillRect(0, 0, CW, CH);
const r = u < SL_CLOSE[0] ? SL_R * out3(seg(u, SL_OPEN[0], SL_OPEN[1])) : SL_R * (1 - inOut3(seg(u, SL_CLOSE[0], SL_CLOSE[1])));
if (r < SL_R) {
k.fillStyle = '#000'; k.beginPath(); k.rect(0, 0, CW, CH);
if (r > 0.5) k.arc(CW / 2, CH / 2, r, 0, TAU, true);
k.fill('evenodd');
}
};
const RP_BG = '#0A0C1C', RP_W = '#F4F4F4', RP_Y = '#FFD84A', RP_BOX = '#141A46', RP_IN = '#2C3680';
const RP_PX = 4;
const RP_SKY = ['#24306E', '#2E3C86', '#3C4C9C', '#5464AE', '#7A78B8', '#B68CB0'], RP_GRASS = 22;
const RP_DLG = [12, 120, 515, 80];
const RP_LINES = [['要买药草吗？', 0.8, 1.6], ['谢谢惠顾！', 4.0, 4.5]];
const RP_MENU = [2.0, 3.9], RP_PICK = [[2.0, 0], [2.6, 1], [3.1, 0]], RP_OK = 3.5;
const RP_GOLD = 50, RP_COST = 10;
const RP_IN_T = [0, 0.4], RP_OUT_T = [5.6, 6.3];
function rpBox(k, x, y, wd, ht) {
k.fillStyle = RP_BOX; k.beginPath(); k.roundRect(x, y, wd, ht, 8); k.fill();
k.strokeStyle = RP_W; k.lineWidth = 3; k.stroke();
k.strokeStyle = RP_IN; k.lineWidth = 1.5; k.beginPath(); k.roundRect(x + 4, y + 4, wd - 8, ht - 8, 5); k.stroke();
}
CELLS[12] = (k, w, h, u) => {
k.fillStyle = RP_BG; k.fillRect(0, 0, CW, CH);
const sa = seg(u, RP_IN_T[0], RP_IN_T[1]) * (1 - seg(u, RP_OUT_T[0] + 0.2, RP_OUT_T[1]));
const pix = Math.max(1 - seg(u, RP_IN_T[0], RP_IN_T[1]), seg(u, RP_OUT_T[0], RP_OUT_T[1]));
const blk = RP_PX * Math.pow(2, Math.floor(pix * 4.99));
const P = (x, y, ww, hh, c) => {
const x0 = Math.floor(x * RP_PX / blk) * blk, y0 = Math.floor(y * RP_PX / blk) * blk;
const x1 = Math.ceil((x + ww) * RP_PX / blk) * blk, y1 = Math.min(112, Math.ceil((y + hh) * RP_PX / blk) * blk);
k.fillStyle = c; k.fillRect(x0, y0, x1 - x0, y1 - y0);
};
if (sa > 0) {
k.save(); k.globalAlpha = sa;
RP_SKY.forEach((c, i) => { const r0 = Math.floor(i * RP_GRASS / 6), r1 = Math.floor((i + 1) * RP_GRASS / 6); P(0, r0, 135, r1 - r0, c); });
for (let i = 0; i < 12; i++) P(Math.floor(hash(i * 3) * 135), Math.floor(hash(i * 5 + 1) * 10), 1, 1, RP_W);
P(0, RP_GRASS, 135, 6, '#3D6B3A'); for (let x = 0; x < 135; x += 3) P(x, RP_GRASS, 1, 1, '#5A8F4E');
P(41, 14, 2, 1, '#3A2418'); P(41, 15, 2, 2, '#F0C8A0'); P(40, 17, 4, 3, '#2A6CF0'); P(40, 20, 1, 2, '#24306E'); P(43, 20, 1, 2, '#24306E'); P(45, 15, 1, 5, '#D8D8E0');
for (let i = 0; i < 10; i++) P(70 + i * 2, 9, 2, 2, i % 2 ? RP_W : '#C8352B');
P(70, 11, 1, 11, '#7A4A32'); P(89, 11, 1, 11, '#7A4A32');
P(79, 12, 4, 1, '#8A5A30'); P(80, 13, 2, 2, '#F0C8A0'); P(79, 15, 4, 2, '#8A4AA0');
P(70, 17, 20, 5, '#7A4A32'); P(70, 17, 20, 1, '#A8683E');
P(73, 15, 2, 2, '#4CC38A'); P(76, 15, 2, 2, '#4CC38A'); P(86, 15, 2, 2, '#E05A5A');
const paid = u >= RP_OK + 0.4;
rpBox(k, 10, 8, 78, 24);
k.fillStyle = RP_Y; k.beginPath(); k.arc(26, 20, 6, 0, TAU); k.fill();
k.fillStyle = RP_W; k.font = `700 13px ${MONO}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText(String(paid ? RP_GOLD - RP_COST : RP_GOLD), 40, 21);
const fa = seg(u, RP_OK + 0.4, RP_OK + 1.1);
if (fa > 0 && fa < 1) { k.globalAlpha = sa * (1 - fa); k.fillStyle = '#FF6B5B'; k.font = `800 14px ${MONO}`; k.fillText('−' + RP_COST, 94, 22 - 12 * out3(fa)); }
k.restore();
}
const op = out3(seg(u, 0.3, 0.6)) * (1 - inOut3(seg(u, SHOW, SHOW + 0.3)));
if (op > 0) {
const [x, y, wd, ht] = RP_DLG;
k.save(); k.translate(0, y + ht / 2); k.scale(1, op); k.translate(0, -(y + ht / 2));
rpBox(k, x, y, wd, ht);
if (op >= 1) {
rpBox(k, 24, 106, 52, 22); k.fillStyle = RP_Y; k.font = `800 12px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('商人', 50, 118);
const [line, a, b] = u >= RP_LINES[1][1] ? RP_LINES[1] : RP_LINES[0];
const cs = [...line], n = Math.floor(seg(u, a, b) * cs.length);
k.fillStyle = RP_W; k.font = `700 18px ${SANS}`; k.textAlign = 'left'; k.fillText(cs.slice(0, n).join(''), 34, 156);
if (u >= a && n < cs.length && Math.floor(u * 8) % 2 === 0) { const tw = k.measureText(cs.slice(0, n).join('')).width; k.fillRect(36 + tw, 146, 9, 18); }
if (n >= cs.length && Math.floor(u * 3) % 2 === 0) { k.beginPath(); k.moveTo(500, 184); k.lineTo(512, 184); k.lineTo(506, 191); k.closePath(); k.fill(); }
}
k.restore();
}
if (u >= RP_MENU[0] && u < RP_MENU[1]) {
const pop = out3(seg(u, RP_MENU[0], RP_MENU[0] + 0.15));
k.save(); k.translate(468, 65); k.scale(pop, pop); k.translate(-468, -65);
rpBox(k, 420, 30, 96, 70);
let cy = 0; RP_PICK.forEach(([t, i], j) => { if (u >= t) cy = j ? mix(RP_PICK[j - 1][1], i, inOut3(seg(u, t, t + 0.12))) : i; });
const sel = Math.round(cy);
['买', '不买'].forEach((s, i) => { k.fillStyle = i === sel ? RP_Y : RP_W; k.font = `700 16px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText(s, 450, 52 + i * 26); });
if (!(u >= RP_OK && Math.floor(u * 8) % 2)) { const ty = 52 + cy * 26; k.fillStyle = RP_Y; k.beginPath(); k.moveTo(431, ty - 6); k.lineTo(441, ty); k.lineTo(431, ty + 6); k.closePath(); k.fill(); }
k.restore();
}
};
const CD_GOLD = '#E9C46A', CD_DARK = '#2A2016', CD_MISS = '#FF5A4E';
const CD_CW = 74, CD_CH = 104;
const CD_DECK = [44, 104];
const CD_CARDS = [['骑士', '#8A9BB8', 'sword', 3, 8, [200, 104], 0.3], ['巨龙', '#C8352B', 'fire', 5, 9, [380, 104], 0.8]];
const CD_ATK1 = [1.6, 2.1], CD_ATK2 = [2.7, 3.2], CD_DMG = 5;
const CD_DASH = 100;
const CD_BACK = [SHOW, SHOW + 0.8];
function cdBack(k) {
k.fillStyle = '#7A1E1E'; k.beginPath(); k.roundRect(-CD_CW / 2, -CD_CH / 2, CD_CW, CD_CH, 7); k.fill();
k.save(); k.clip(); k.fillStyle = '#5A1414';
for (let i = -CD_CH; i < CD_CW + CD_CH; i += 12) { k.beginPath(); k.moveTo(-CD_CW / 2 + i, -CD_CH / 2); k.lineTo(-CD_CW / 2 + i + 6, -CD_CH / 2); k.lineTo(-CD_CW / 2 + i + 6 - CD_CH, CD_CH / 2); k.lineTo(-CD_CW / 2 + i - CD_CH, CD_CH / 2); k.closePath(); k.fill(); }
k.restore();
k.strokeStyle = CD_GOLD; k.lineWidth = 3; k.beginPath(); k.roundRect(-CD_CW / 2 + 1.5, -CD_CH / 2 + 1.5, CD_CW - 3, CD_CH - 3, 6); k.stroke();
}
function cdFace(k, [name, col, art, atk, hp], hpNow) {
const g = k.createLinearGradient(-CD_CW / 2, -CD_CH / 2, CD_CW / 2, CD_CH / 2); g.addColorStop(0, '#FDF7E8'); g.addColorStop(1, '#EADCB8');
k.fillStyle = g; k.beginPath(); k.roundRect(-CD_CW / 2, -CD_CH / 2, CD_CW, CD_CH, 7); k.fill();
k.strokeStyle = col; k.lineWidth = 4; k.beginPath(); k.roundRect(-CD_CW / 2 + 2, -CD_CH / 2 + 2, CD_CW - 4, CD_CH - 4, 6); k.stroke();
k.fillStyle = CD_DARK; k.font = `800 12px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(name, 0, -CD_CH / 2 + 14);
k.fillStyle = CD_DARK; k.beginPath(); k.roundRect(-28, -28, 56, 42, 4); k.fill();
if (art === 'sword') {
k.fillStyle = '#D8DEE8'; k.fillRect(-2, -24, 4, 24); k.fillStyle = CD_GOLD; k.fillRect(-9, 0, 18, 3); k.fillRect(-1.5, 3, 3, 7);
} else {
k.fillStyle = '#FF8A3D'; k.beginPath(); k.moveTo(0, -24); k.quadraticCurveTo(16, -4, 8, 10); k.quadraticCurveTo(0, 2, -8, 10); k.quadraticCurveTo(-16, -4, 0, -24); k.fill();
k.fillStyle = '#FFE08A'; k.beginPath(); k.moveTo(0, -10); k.quadraticCurveTo(7, 0, 3, 9); k.lineTo(-3, 9); k.quadraticCurveTo(-7, 0, 0, -10); k.fill();
}
k.font = `800 11px ${MONO}`; k.fillStyle = CD_DARK; k.textAlign = 'left'; k.fillText('⚔' + atk, -30, 26);
k.fillStyle = 'rgba(42,32,22,0.25)'; k.fillRect(-30, 36, 60, 6);
k.fillStyle = hpNow / hp > 0.5 ? '#4CAF6A' : '#E07A3A'; k.fillRect(-30, 36, 60 * hpNow / hp, 6);
k.fillStyle = CD_DARK; k.textAlign = 'right'; k.fillText('♥' + hpNow, 30, 26);
}
CELLS[13] = (k, w, h, u) => {
const bg = k.createRadialGradient(CW / 2, CH * 0.45, 0, CW / 2, CH * 0.45, CW * 0.6);
bg.addColorStop(0, '#1E5A45'); bg.addColorStop(0.55, '#0F3B2E'); bg.addColorStop(1, '#082219');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
k.save(); k.strokeStyle = 'rgba(255,255,255,0.12)'; k.setLineDash([6, 5]); k.lineWidth = 1.5; k.beginPath(); k.roundRect(110, 18, 380, 172, 14); k.stroke(); k.restore();
for (let i = 3; i >= 0; i--) { k.save(); k.translate(CD_DECK[0] - i * 1.5, CD_DECK[1] - i * 1.5); cdBack(k); k.restore(); }
const back = inOut3(seg(u, CD_BACK[0], CD_BACK[1]));
const hit1 = seg(u, CD_ATK1[0], CD_ATK1[1]), hit2 = seg(u, CD_ATK2[0], CD_ATK2[1]);
const knightHp = u >= mix(CD_ATK2[0], CD_ATK2[1], 0.5) ? CD_CARDS[0][4] - CD_DMG : CD_CARDS[0][4];
const order = hit1 > 0 && hit1 < 1 ? [1, 0] : [0, 1];
order.forEach(i => {
const c = CD_CARDS[i];
const [, , , , hp, [tx, ty], t0] = c;
const play = out3(seg(u, t0, t0 + 0.5));
if (play <= 0) return;
const p = play * (1 - back);
let x = mix(CD_DECK[0], tx, p), y = mix(CD_DECK[1], ty, p) - Math.sin(Math.PI * p) * 30;
const flip = Math.cos(Math.PI * (1 - p));
const atk = i === 0 ? hit1 : hit2;
if (atk > 0 && atk < 1) x += (i === 0 ? 1 : -1) * CD_DASH * Math.sin(Math.PI * atk);
let rot = 0;
if (i === 0 && hit2 > 0.5 && hit2 < 1) { const s = (1 - hit2) * 2; x += Math.sin(u * 90) * 5 * s; rot = Math.sin(u * 70) * 0.06 * s; }
if (i === 1 && hit1 > 0.5 && hit1 < 1) x += Math.sin(u * 90) * 1.5 * (1 - hit1);
k.save(); k.translate(x, y); k.rotate(rot);
k.shadowColor = 'rgba(0,0,0,0.45)'; k.shadowBlur = 10; k.shadowOffsetY = 5;
k.scale(Math.max(0.02, Math.abs(flip)), 1);
if (flip > 0) cdFace(k, c, i === 0 ? knightHp : hp); else cdBack(k);
k.restore();
});
const ma = seg(u, mix(CD_ATK1[0], CD_ATK1[1], 0.45), mix(CD_ATK1[0], CD_ATK1[1], 0.45) + 0.8);
if (ma > 0 && ma < 1) {
k.save(); k.globalAlpha = 1 - seg(ma, 0.7, 1); k.translate(390, 46 - 10 * out3(ma)); k.rotate(-0.17); k.scale(backOut(seg(ma, 0, 0.3)), backOut(seg(ma, 0, 0.3)));
k.font = `900 26px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillStyle = '#2A0A08'; k.fillText('MISS', 0, 3); k.fillStyle = CD_MISS; k.fillText('MISS', 0, 0); k.restore();
}
const da = seg(u, mix(CD_ATK2[0], CD_ATK2[1], 0.5), mix(CD_ATK2[0], CD_ATK2[1], 0.5) + 0.9);
if (da > 0 && da < 1) {
k.save(); k.globalAlpha = 1 - seg(da, 0.7, 1); k.translate(206, 40 - 16 * out3(da)); k.scale(backOut(seg(da, 0, 0.3)), backOut(seg(da, 0, 0.3)));
k.font = `900 28px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillStyle = '#2A0A08'; k.fillText('−' + CD_DMG, 0, 3); k.fillStyle = CD_GOLD; k.fillText('−' + CD_DMG, 0, 0); k.restore();
}
};
const SW_BG = '#F2F1EC', SW_INK = '#111111', SW_DIM = '#777777', SW_RED = '#E3001B';
const SW_COLS = 12, SW_M = 20, SW_G = 8;
const SW_CW = (CW - SW_M * 2 - SW_G * (SW_COLS - 1)) / SW_COLS;
const swX = c => SW_M + c * (SW_CW + SW_G);
const SW_WORD = [['G', 0], ['R', 2], ['I', 4], ['D', 5]];
const SW_BIG = 100, SW_BASE = 108, SW_SLAM = 0.7, SW_SDT = 0.22;
const SW_YEAR = [1.8, 2.1], SW_YBASE = 182, SW_YSIZE = 62;
const SW_BLOCK = [[2.3, 8, 1], [3.1, 7, 3], [3.9, 9, 2]];
const SW_INFO = 3.0;
const SW_OUT = [SHOW, SHOW + 0.7];
CELLS[14] = (k, w, h, u) => {
k.fillStyle = SW_BG; k.fillRect(0, 0, CW, CH);
const ga = 1 - seg(u, SW_OUT[0] + 0.3, SW_OUT[1]);
k.fillStyle = 'rgba(17,17,17,0.12)';
for (let c = 0; c <= SW_COLS; c++) {
const a = seg(u, 0.1 + c * 0.03, 0.4 + c * 0.03) * ga; if (a <= 0) continue;
k.globalAlpha = a; const x = c < SW_COLS ? swX(c) : CW - SW_M;
k.fillRect(x, 0, 1, CH); if (c < SW_COLS) k.fillRect(x + SW_CW, 0, 1, CH);
}
k.globalAlpha = 1;
const out = c => CW * inOut3(seg(u, SW_OUT[0] + (11 - c) * 0.02, SW_OUT[0] + 0.45 + (11 - c) * 0.02));
const bt = seg(u, SW_BLOCK[0][0], SW_BLOCK[0][0] + 0.25);
if (bt > 0) {
let c0 = SW_BLOCK[0][1], n = SW_BLOCK[0][2];
for (let j = 1; j < SW_BLOCK.length; j++) { const p = inOut3(seg(u, SW_BLOCK[j][0], SW_BLOCK[j][0] + 0.35)); c0 = mix(c0, SW_BLOCK[j][1], p); n = mix(n, SW_BLOCK[j][2], p); }
const x0 = SW_M + c0 * (SW_CW + SW_G), wd = n * (SW_CW + SW_G) - SW_G;
k.fillStyle = SW_RED; k.fillRect(x0 + out(c0), CH * (1 - out3(bt)) + 0, wd, 118);
}
k.fillStyle = SW_INK; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
k.font = `800 ${SW_BIG}px ${DISP}`;
SW_WORD.forEach(([ch, c], i) => {
const t0 = SW_SLAM + i * SW_SDT, d = seg(u, t0, t0 + 0.12); if (d <= 0) return;
const land = seg(u, t0 + 0.12, t0 + 0.24), y = SW_BASE - 140 * (1 - d * d) + 3 * Math.sin(Math.PI * land);
const lb = k.measureText(ch).actualBoundingBoxLeft || 0;
k.fillText(ch, swX(c) + lb + out(c), y);
});
const yd = seg(u, SW_YEAR[0], SW_YEAR[1]);
if (yd > 0) {
k.font = `800 ${SW_YSIZE}px ${DISP}`; const lb = k.measureText('2026').actualBoundingBoxLeft || 0;
k.fillText('2026', swX(0) + lb + out(0) - (CW / 2) * (1 - out3(yd)), SW_YBASE);
}
const INFO = [['设计讲座', 700, 13, SW_INK], ['11.20 — 11.22', 500, 11, SW_INK], ['上海 · 西岸艺术中心', 500, 10, SW_DIM]];
INFO.forEach(([s, wt, sz, col], i) => {
const a = out3(seg(u, SW_INFO + i * 0.15, SW_INFO + 0.35 + i * 0.15)); if (a <= 0) return;
k.globalAlpha = a; k.fillStyle = col; k.font = `${wt} ${sz}px ${SANS}`;
k.fillText(s, swX(8) + 16 * (1 - a) + out(8), 148 + i * 17);
});
k.globalAlpha = 1;
};
const TT_BG = '#E8562A', TT_INK = '#14110F', TT_CREAM = '#F6EFE3';
const TT_BLDG = [
[0, 120, 52, -1, 0.3], [48, 92, 40, 0, 0.42], [86, 132, 60, -1, 0.5], [142, 70, 30, 0, 0.6], [170, 112, 48, 1, 0.66],
[324, 104, 44, -1, 0.72], [364, 60, 34, 0, 0.8], [396, 124, 56, 1, 0.86], [450, 84, 38, 0, 0.94], [486, 116, 53, 1, 1.0],
];
const TT_CUT = 0.18;
const TT_LINE_X = 270, TT_LINE = [1.3, 1.6];
const TT_TITLE = 1.9, TT_CREDITS = [2.5, 2.8, 3.1];
const TT_OUT = [SHOW, SHOW + 0.6];
CELLS[15] = (k, w, h, u) => {
k.fillStyle = TT_BG; k.fillRect(0, 0, CW, CH);
const N = TT_BLDG.length;
k.fillStyle = TT_INK;
TT_BLDG.forEach(([x, y, wd, dir, t0], i) => {
const inn = seg(u, t0, t0 + TT_CUT), os = TT_OUT[0] + (N - 1 - i) * 0.03, o = seg(u, os, os + TT_CUT);
if (inn <= 0 || o >= 1) return;
const e = inOut3(inn) * (1 - inOut3(o));
const dx = dir ? dir * (CW * 0.6) * (1 - e) : 0, dy = dir ? 0 : (CH - y) * (1 - e);
k.fillRect(x + dx, y + dy, wd, CH - y);
if (wd > 40 && e > 0.99) { k.fillStyle = TT_BG; for (let r = y + 14; r < CH - 20; r += 16) k.fillRect(x + dx + 8, r + dy, wd - 16, 3); k.fillStyle = TT_INK; }
});
const lp = inOut3(seg(u, TT_LINE[0], TT_LINE[1])) * (1 - seg(u, TT_OUT[0] + 0.25, TT_OUT[0] + 0.25 + TT_CUT));
if (lp > 0) { k.fillStyle = TT_INK; k.fillRect(TT_LINE_X - 3, 0, 6, CH * lp); }
const shift = CW * inOut3(seg(u, TT_OUT[0], TT_OUT[0] + 0.3));
k.textBaseline = 'middle';
if (u >= TT_TITLE) {
k.fillStyle = TT_CREAM; k.font = `900 52px ${SERIF}`;
k.textAlign = 'right'; k.fillText('夜', TT_LINE_X - 14 - shift, 46);
k.textAlign = 'left'; k.fillText('行', TT_LINE_X + 14 - shift, 46);
}
const CR = [['导演  林一川', TT_LINE_X - 14, 'right', 84], ['主演  周白  沈青', TT_LINE_X + 14, 'left', 84], ['NIGHT WALK · 2026', TT_LINE_X + 14, 'left', 100]];
CR.forEach(([s, x, al, y], i) => {
if (u < TT_CREDITS[i]) return;
k.fillStyle = TT_CREAM; k.font = i === 2 ? `700 9px ${DISP}` : `600 10px ${SANS}`; k.textAlign = al;
k.fillText(s, x - shift, y);
});
};
const NE_CY = '#00F0FF', NE_MG = '#FF2BD6', NE_YL = '#FFE45C';
const NE_GY = 140;
const NE_BOX = [150, 18, 240, 92];
const NE_RAIN = 70, NE_RAIN_P = CH + 30;
const NE_ON = { frame: [0.3, 0.45, 0.6, 0.75], h24: 1.1, la: 1.4, mian: 1.7, open: 2.1 };
const NE_BAD = [2.5, SHOW];
const NE_OFF_DT = 0.1;
const neFlick = (u, at, seed) => { if (u < at) return 0; const t = u - at; if (t > 0.35) return 1; return hash(Math.floor(t * 30) + seed * 17) > 0.45 ? 1 : 0.12; };
CELLS[16] = (k, w, h, u) => {
const g = k.createLinearGradient(0, 0, 0, CH);
g.addColorStop(0, '#05040B'); g.addColorStop(0.6, '#1A0B2E'); g.addColorStop(1, '#2A0D3E');
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
k.fillStyle = '#0B0716'; k.fillRect(0, 0, 110, NE_GY); k.fillRect(430, 0, 109, NE_GY);
k.fillStyle = 'rgba(0,240,255,0.18)';
for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (hash(r * 7 + c) > 0.5) { k.fillRect(14 + c * 32, 12 + r * 20, 14, 8); k.fillRect(446 + c * 30, 12 + r * 20, 14, 8); }
k.fillStyle = '#0E0818'; k.fillRect(0, NE_GY, CW, CH - NE_GY);
const order = ['f0', 'f1', 'f2', 'f3', 'h24', 'la', 'mian', 'open'];
const onAt = { f0: NE_ON.frame[0], f1: NE_ON.frame[1], f2: NE_ON.frame[2], f3: NE_ON.frame[3], h24: NE_ON.h24, la: NE_ON.la, mian: NE_ON.mian, open: NE_ON.open };
const lv = {};
order.forEach((key, i) => {
const offAt = SHOW + (order.length - 1 - i) * NE_OFF_DT;
lv[key] = neFlick(u, onAt[key], i + 1) * (1 - seg(u, offAt, offAt + 0.06));
});
const fr = Math.floor(u * 12), bad = u >= NE_BAD[0] && u < NE_BAD[1];
if (bad && hash(fr) < 0.3) lv.mian *= 0.15;
const glitch = bad && hash(fr + 5) > 0.7 ? (hash(fr + 9) - 0.5) * 8 : 0;
const [bx, by, bw, bh] = NE_BOX;
const sides = [[[bx, by], [bx + bw, by]], [[bx + bw, by], [bx + bw, by + bh]], [[bx + bw, by + bh], [bx, by + bh]], [[bx, by + bh], [bx, by]]];
const tube = (a, color, draw) => {
if (a <= 0) return;
k.globalAlpha = a; k.shadowColor = color; k.shadowBlur = 12; draw(color);
k.shadowBlur = 0; draw('#FFF2FC', true); k.globalAlpha = 1;
};
const drawSign = () => {
k.lineCap = 'round';
sides.forEach((p, i) => tube(lv['f' + i], NE_MG, (c, core) => { k.strokeStyle = c; k.lineWidth = core ? 1.5 : 4; strokePts(k, p); }));
k.textBaseline = 'middle';
tube(lv.h24, NE_CY, c => { k.fillStyle = c; k.font = `800 26px ${DISP}`; k.textAlign = 'left'; k.fillText('24H', bx + 14, by + 30); });
tube(lv.la, NE_MG, c => { k.fillStyle = c; k.font = `900 46px ${SANS}`; k.textAlign = 'center'; k.fillText('拉', bx + 116, by + 52); });
if (glitch) {
k.font = `900 46px ${SANS}`; k.textAlign = 'center'; k.globalAlpha = 0.7 * lv.mian;
k.fillStyle = '#FF3355'; k.fillText('面', bx + 186 - glitch, by + 52);
k.fillStyle = NE_CY; k.fillText('面', bx + 186 + glitch, by + 52); k.globalAlpha = 1;
}
tube(lv.mian, NE_MG, c => { k.fillStyle = c; k.font = `900 46px ${SANS}`; k.textAlign = 'center'; k.fillText('面', bx + 186, by + 52); });
tube(lv.open, NE_YL, c => { k.fillStyle = c; k.font = `700 11px ${SANS}`; k.textAlign = 'left'; k.fillText('营业中', bx + 16, by + 70); });
};
drawSign();
k.save();
k.beginPath(); k.rect(0, NE_GY, CW, CH - NE_GY); k.clip();
k.translate(Math.sin(u * TAU * 2) * 1.5, NE_GY); k.scale(1, -0.6); k.translate(0, -NE_GY);
k.globalAlpha = 0.3; drawSign();
k.restore(); k.globalAlpha = 1;
k.strokeStyle = 'rgba(150,200,255,0.28)'; k.lineWidth = 1; k.beginPath();
for (let i = 0; i < NE_RAIN; i++) {
const loops = 6 + Math.floor(hash(i + 200) * 4), x0 = hash(i) * (CW + 60);
const y = ((hash(i + 100) + (u / CYC) * loops) % 1) * NE_RAIN_P - 20, len = 8 + hash(i + 300) * 10;
k.moveTo(x0 - y * 0.25, y); k.lineTo(x0 - (y + len) * 0.25, y + len);
}
k.stroke();
};
const DT_GRAY = '#B8B8B8', DT_DOT = '#7E7E7E';
const DT_BAR = 14;
const DT_WIN = [60, 30, 230, 118], DT_DLG = [290, 64, 200, 74];
const DT_MENU = [20, DT_BAR, 66, 56], DT_ITEMS = ['新建', '打开…', '保存', '关闭'];
const DT_TEXT = '今天把讲义写完了。\n明天整理图表。';
const DT_T = { open: 0.1, type: [0.4, 1.2], menu: [1.65, 2.25], hover: 2.05, dlg: 2.3, prog: [2.55, 3.5], dlgClose: 3.9, icon: 4.2, close: SHOW, iconOff: 5.9 };
const DT_ZOOM = 0.25;
const DT_ICON = [470, 150];
const DT_CUR = [[0, 330, 160], [1.2, 330, 160], [1.6, 30, 7], [1.8, 30, 7], [2.05, 42, 50], [2.25, 42, 50], [2.5, 400, 120], [4.4, 400, 120], [5.0, 330, 160]];
const dtCursor = u => {
for (let i = 1; i < DT_CUR.length; i++) {
const [t1, x1, y1] = DT_CUR[i], [t0, x0, y0] = DT_CUR[i - 1];
if (u <= t1) { const e = inOut3(seg(u, t0, t1)); return [mix(x0, x1, e), mix(y0, y1, e)]; }
}
return DT_CUR[DT_CUR.length - 1].slice(1);
};
CELLS[17] = (k, w, h, u) => {
k.fillStyle = DT_GRAY; k.fillRect(0, 0, CW, CH);
k.strokeStyle = DT_DOT; k.lineWidth = 1; k.setLineDash([1, 1]);
for (let y = DT_BAR + 1; y < CH; y += 2) { k.lineDashOffset = (y >> 1) % 2; k.beginPath(); k.moveTo(0, y + 0.5); k.lineTo(CW, y + 0.5); k.stroke(); }
k.setLineDash([]); k.lineDashOffset = 0;
k.fillStyle = '#FFF'; k.fillRect(0, 0, CW, DT_BAR); k.fillStyle = '#000'; k.fillRect(0, DT_BAR, CW, 1.5);
const menuOpen = u >= DT_T.menu[0] && u < DT_T.menu[1];
k.textBaseline = 'middle'; k.textAlign = 'left'; k.font = `700 9px ${SANS}`;
[['◆', 8], ['文件', 24], ['编辑', 52], ['显示', 80], ['特别', 108]].forEach(([s, x], i) => {
if (i === 1 && menuOpen) { k.fillStyle = '#000'; k.fillRect(x - 3, 0, 24, DT_BAR); k.fillStyle = '#FFF'; } else k.fillStyle = '#000';
k.fillText(s, x, DT_BAR / 2 + 0.5);
});
const win = ([x, y, ww, hh], title) => {
k.fillStyle = '#000'; k.fillRect(x + 4, y + 4, ww, hh);
k.fillStyle = '#FFF'; k.fillRect(x, y, ww, hh); k.strokeStyle = '#000'; k.lineWidth = 1.5; k.strokeRect(x, y, ww, hh);
k.fillStyle = '#000'; for (let r = y + 3; r < y + 11; r += 2) k.fillRect(x + 2, r, ww - 4, 1);
k.fillRect(x, y + 12, ww, 1.5);
k.font = `700 8px ${SANS}`; const tw = k.measureText(title).width + 10;
k.fillStyle = '#FFF'; k.fillRect(x + ww / 2 - tw / 2, y + 1, tw, 10); k.fillRect(x + 8, y + 2, 9, 8);
k.strokeStyle = '#000'; k.lineWidth = 1; k.strokeRect(x + 8.5, y + 2.5, 8, 7);
k.fillStyle = '#000'; k.textAlign = 'center'; k.fillText(title, x + ww / 2, y + 6.5);
};
const zoom = ([x, y, ww, hh], p) => {
if (p <= 0 || p >= 1) return;
k.strokeStyle = '#000'; k.lineWidth = 1; k.setLineDash([2, 2]);
for (let i = 0; i < 3; i++) {
const s = clamp(p - i * 0.2); if (s <= 0) continue;
const cx = x + ww / 2, cy = y + 6;
k.strokeRect(cx - (ww / 2) * s, cy - 6 * s, ww * s, 6 * s + (hh - 6) * s);
}
k.setLineDash([]);
};
const wOpen = seg(u, DT_T.open, DT_T.open + DT_ZOOM), wClose = seg(u, DT_T.close, DT_T.close + DT_ZOOM);
if (wOpen >= 1 && wClose <= 0) {
win(DT_WIN, '日记.txt');
const n = Math.floor(seg(u, DT_T.type[0], DT_T.type[1]) * DT_TEXT.length);
k.fillStyle = '#000'; k.font = `500 11px ${SANS}`; k.textAlign = 'left';
DT_TEXT.slice(0, n).split('\n').forEach((line, i) => k.fillText(line, DT_WIN[0] + 10, DT_WIN[1] + 30 + i * 17));
if (u < DT_T.menu[0] && (u < DT_T.type[1] || Math.floor(u * 2) % 2 === 0)) {
const lines = DT_TEXT.slice(0, n).split('\n'), last = lines[lines.length - 1];
k.font = `500 11px ${SANS}`;
k.fillRect(DT_WIN[0] + 10 + k.measureText(last).width + 1, DT_WIN[1] + 23 + (lines.length - 1) * 17, 1, 13);
}
}
zoom(DT_WIN, wClose > 0 ? 1 - wClose : wOpen);
const dOpen = seg(u, DT_T.dlg, DT_T.dlg + DT_ZOOM), dClose = seg(u, DT_T.dlgClose, DT_T.dlgClose + DT_ZOOM);
if (dOpen >= 1 && dClose <= 0) {
const [x, y, ww] = DT_DLG; win(DT_DLG, '保存');
const pr = seg(u, DT_T.prog[0], DT_T.prog[1]);
k.fillStyle = '#000'; k.font = `600 10px ${SANS}`; k.textAlign = 'left';
k.fillText(pr < 1 ? '正在保存「日记.txt」…' : '已保存 ✓', x + 12, y + 28);
k.lineWidth = 1.5; k.strokeRect(x + 12, y + 44, ww - 24, 12);
k.fillRect(x + 14, y + 46, (ww - 28) * Math.floor(pr * 8) / 8, 8);
}
zoom(DT_DLG, dClose > 0 ? 1 - dClose : dOpen);
if (menuOpen) {
const [x, y, ww, hh] = DT_MENU;
k.fillStyle = '#000'; k.fillRect(x + 3, y + 3, ww, hh); k.fillStyle = '#FFF'; k.fillRect(x, y, ww, hh);
k.strokeStyle = '#000'; k.lineWidth = 1.5; k.strokeRect(x, y, ww, hh);
k.font = `600 9px ${SANS}`; k.textAlign = 'left';
DT_ITEMS.forEach((s, i) => {
const hot = i === 2 && u >= DT_T.hover;
if (hot) { k.fillStyle = '#000'; k.fillRect(x + 1, y + 2 + i * 13, ww - 2, 13); }
k.fillStyle = hot ? '#FFF' : (i === 1 ? '#888' : '#000'); k.fillText(s, x + 8, y + 9 + i * 13);
});
}
const ip = seg(u, DT_T.icon, DT_T.icon + 0.4);
const iconVis = ip > 0 && !(u >= DT_T.iconOff - 0.2 && (u >= DT_T.iconOff || Math.floor((u - DT_T.iconOff) * 20) % 2 === 0));
if (iconVis) {
const [ix, iy0] = DT_ICON, iy = iy0 - 40 * (1 - Math.floor(out3(ip) * 5) / 5);
const inv = u >= DT_T.icon + 0.45 && u < DT_T.icon + 0.7 && Math.floor(u * 10) % 2 === 0;
k.fillStyle = inv ? '#000' : '#FFF'; k.strokeStyle = '#000'; k.lineWidth = 1.5;
k.beginPath(); k.moveTo(ix - 9, iy - 11); k.lineTo(ix + 4, iy - 11); k.lineTo(ix + 9, iy - 6); k.lineTo(ix + 9, iy + 11); k.lineTo(ix - 9, iy + 11); k.closePath(); k.fill(); k.stroke();
k.fillStyle = inv ? '#FFF' : '#000'; for (let r = -4; r < 8; r += 3) k.fillRect(ix - 5, iy + r, 10, 1);
k.fillStyle = '#FFF'; k.font = `600 8px ${SANS}`; k.textAlign = 'center';
const lw = k.measureText('日记.txt').width + 6; k.fillRect(ix - lw / 2, iy + 14, lw, 10);
k.fillStyle = '#000'; k.fillText('日记.txt', ix, iy + 19.5);
}
const [cx, cy] = dtCursor(u);
k.fillStyle = '#000'; k.strokeStyle = '#FFF'; k.lineWidth = 1.2;
if (u >= DT_T.prog[0] && u < DT_T.prog[1]) {
k.beginPath(); k.moveTo(cx - 5, cy - 7); k.lineTo(cx + 5, cy - 7); k.lineTo(cx, cy); k.lineTo(cx + 5, cy + 7); k.lineTo(cx - 5, cy + 7); k.lineTo(cx, cy); k.closePath(); k.stroke(); k.fill();
} else {
const A = [[0, 0], [0, 14], [4, 10], [7, 16], [9, 15], [6, 9], [11, 9]];
k.beginPath(); A.forEach(([x, y], i) => (i ? k.lineTo(cx + x, cy + y) : k.moveTo(cx + x, cy + y))); k.closePath(); k.stroke(); k.fill();
}
};
const FM_PX = 4;
const FM_COLS = 5, FM_COL_X0 = 14, FM_COL_DX = 11;
const FM_ROWS_Y = [14, 32], FM_PLOT = 7;
const FM_LANE_Y = 22;
const FM_WATER = i => 0.6 + i * 0.32;
const FM_GROW = i => [FM_WATER(i) + 0.5, 2.6 + i * 0.12, 3.2 + i * 0.08];
const FM_HARV = i => 3.7 + i * 0.28;
const FM_GOLD = 5;
const FM_CLOCK0 = 6 * 60, FM_TICK = 0.45;
const FM_NIGHT = [SHOW, SHOW + 0.5, CYC];
const FM_START_X = 4;
CELLS[18] = (k, w, h, u) => {
const t = u >= FM_NIGHT[1] ? 0 : u;
const P = (x, y, ww, hh, c) => { k.fillStyle = c; k.fillRect(Math.round(x) * FM_PX, Math.round(y) * FM_PX, ww * FM_PX, hh * FM_PX); };
const GW = Math.ceil(CW / FM_PX), GH = Math.ceil(CH / FM_PX);
P(0, 0, GW, GH, '#6DB54A');
for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i) * GW), y = Math.floor(hash(i + 50) * GH); P(x, y, 2, 1, '#57A03C'); }
for (let i = 0; i < 18; i++) P(Math.floor(hash(i + 400) * GW), 46 + Math.floor(hash(i + 420) * 5), 1, 1, hash(i + 440) > 0.5 ? '#F7E26B' : '#F59AB6');
for (let x = 0; x < GW; x += 4) P(x, 2, 1, 5, '#C08A52');
P(0, 3, GW, 1, '#8A5A30'); P(0, 5, GW, 1, '#8A5A30');
P(FM_COL_X0 - 3, FM_ROWS_Y[0] - 2, FM_COLS * FM_COL_DX + 2, FM_ROWS_Y[1] + FM_PLOT + 2 - FM_ROWS_Y[0] + 2, '#B88A55');
let today = 0;
for (let i = 0; i < FM_COLS; i++) {
const x = FM_COL_X0 + i * FM_COL_DX, wet = t >= FM_WATER(i), harvested = t >= FM_HARV(i);
if (harvested) today += FM_GOLD * FM_ROWS_Y.length;
const [g1, g2, g3] = FM_GROW(i);
FM_ROWS_Y.forEach(y => {
P(x, y, FM_PLOT, FM_PLOT, wet ? '#6E4426' : '#9A6A3A');
P(x, y + FM_PLOT - 1, FM_PLOT, 1, wet ? '#5A361E' : '#86592F');
const cx = x + 3, cy = y + 3;
if (harvested) return;
if (t < g1) { P(cx, cy + 1, 1, 1, '#E8D08A'); return; }
if (t < g2) { P(cx, cy, 1, 2, '#5DBE3B'); P(cx - 1, cy, 1, 1, '#86CF5E'); P(cx + 1, cy - 1, 1, 1, '#86CF5E'); return; }
if (t < g3) { P(cx, cy - 1, 1, 3, '#3E8E3A'); P(cx - 2, cy - 1, 2, 1, '#5DBE3B'); P(cx + 1, cy - 2, 2, 1, '#5DBE3B'); P(cx - 1, cy + 1, 3, 1, '#86CF5E'); return; }
P(cx - 2, cy - 3, 5, 2, '#3E8E3A'); P(cx - 1, cy - 4, 3, 1, '#5DBE3B');
P(cx - 2, cy - 1, 5, 3, '#F28C28'); P(cx - 1, cy - 1, 1, 2, '#F7B04A'); P(cx, cy - 1, 1, 3, '#C9661A');
});
}
const keys = [[0, FM_START_X], [0.4, FM_START_X]];
for (let i = 0; i < FM_COLS; i++) { const x = FM_COL_X0 + i * FM_COL_DX + 2; keys.push([FM_WATER(i) - 0.12, x], [FM_WATER(i) + 0.15, x]); }
keys.push([2.2, FM_COL_X0 + (FM_COLS - 1) * FM_COL_DX + 2], [3.0, FM_START_X]);
for (let i = 0; i < FM_COLS; i++) { const x = FM_COL_X0 + i * FM_COL_DX + 2; keys.push([FM_HARV(i) - 0.12, x], [FM_HARV(i) + 0.12, x]); }
let px = keys[keys.length - 1][1], moving = false;
for (let i = 1; i < keys.length; i++) {
if (t <= keys[i][0]) { const e = seg(t, keys[i - 1][0], keys[i][0]); px = mix(keys[i - 1][1], keys[i][1], e); moving = e > 0 && e < 1 && keys[i][1] !== keys[i - 1][1]; break; }
}
const step = moving ? Math.floor(u * 8) % 2 : 0, py = FM_LANE_Y - step;
P(px, py + 9, 1, 2, '#3B2A1E'); P(px + 3, py + 9, 1, 2, '#3B2A1E');
P(px, py + 5, 4, 4, '#3D6FB8');
P(px, py + 1, 4, 4, '#F2C9A0'); P(px + 1, py + 2, 1, 1, '#3B2A1E'); P(px + 3, py + 2, 1, 1, '#3B2A1E');
P(px - 1, py, 6, 1, '#E8C35A'); P(px, py - 1, 4, 1, '#E8C35A');
const wi = [...Array(FM_COLS).keys()].find(i => Math.abs(t - FM_WATER(i)) < 0.2);
if (t < 2.2) { P(px + 4, py + 5, 3, 2, '#5A8FD8'); P(px + 7, py + 4, 1, 1, '#5A8FD8'); }
if (wi !== undefined) {
const x = FM_COL_X0 + wi * FM_COL_DX, f = Math.floor(u * 12) % 3;
FM_ROWS_Y.forEach(y => { for (let d = 0; d < 3; d++) P(x + 1 + d * 2, y + ((f + d) % 3) * 2, 1, 1, '#9FD3FF'); });
}
k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `800 11px ${MONO}`;
for (let i = 0; i < FM_COLS; i++) {
const p = seg(t, FM_HARV(i), FM_HARV(i) + 0.6); if (p <= 0 || p >= 1) continue;
k.globalAlpha = 1 - p; k.fillStyle = '#FFF3A0';
FM_ROWS_Y.forEach(y => k.fillText('+' + FM_GOLD, (FM_COL_X0 + i * FM_COL_DX + 3.5) * FM_PX, (y - 1) * FM_PX - p * 14));
k.globalAlpha = 1;
}
const hx = 400, hy = 8, hw = 128, hh = 50;
k.fillStyle = '#5C3317'; k.fillRect(hx, hy, hw, hh); k.fillStyle = '#C98A43'; k.fillRect(hx + 3, hy + 3, hw - 6, hh - 6);
k.fillStyle = '#F6E3B4'; k.fillRect(hx + 6, hy + 6, hw - 12, hh - 12);
const mins = FM_CLOCK0 + Math.floor(clamp(t, 0, SHOW) / FM_TICK) * 10;
k.fillStyle = '#4A2A12'; k.textAlign = 'left'; k.font = `800 13px ${MONO}`;
k.fillText(`${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`, hx + 12, hy + 18);
k.font = `700 10px ${SANS}`; k.fillText('上午', hx + 60, hy + 18);
k.fillStyle = '#F2B21B'; k.beginPath(); k.arc(hx + 18, hy + 35, 5, 0, TAU); k.fill(); k.strokeStyle = '#7A4E10'; k.lineWidth = 1.5; k.stroke();
k.fillStyle = '#4A2A12'; k.font = `800 11px ${MONO}`; k.fillText(`今日 +${today}`, hx + 28, hy + 35);
const night = u < FM_NIGHT[1] ? inOut3(seg(u, FM_NIGHT[0], FM_NIGHT[1])) : 1 - inOut3(seg(u, FM_NIGHT[1], FM_NIGHT[2]));
if (night > 0) { k.fillStyle = `rgba(16,20,56,${(0.85 * night).toFixed(3)})`; k.fillRect(0, 0, CW, CH); }
};
const RN_PAPER = '#E6E2D6', RN_RED = '#E2463B';
const RN_PAL = [['#FFFFFF', '#111111'], ['#111111', '#FFFFFF'], ['#F2D43D', '#111111'], ['#E2463B', '#FFFFFF'], ['#DCD7CB', '#111111'], ['#5A7FB5', '#FFFFFF'], ['#FFFFFF', '#E2463B']];
const RN_FONTS = [s => `900 ${s}px ${SANS}`, s => `700 ${s}px ${SERIF}`, s => `700 ${s}px ${KAI}`, s => `700 ${s}px ${MONO}`, s => `900 ${s}px ${DISP}`];
const RN_LINES = [{ text: '全场五折', y: 74, size: 60, t0: 0.3 }, { text: '仅限今天', y: 152, size: 40, t0: 1.4 }];
const RN_DT = 0.22, RN_SLAP = 0.12;
const RN_STAPLE = [[2.5, 160, 34, -8], [2.6, 378, 36, 6]];
const RN_CIRCLE = [3.0, 3.6];
CELLS[19] = (k, w, h, u) => {
k.fillStyle = RN_PAPER; k.fillRect(0, 0, CW, CH);
k.fillStyle = 'rgba(60,55,45,0.10)'; for (let y = 0; y < CH; y += 7) k.fillRect(0, y, CW, 1.5);
k.fillStyle = 'rgba(60,55,45,0.12)'; for (let i = 0; i < 6; i++) k.fillRect(20 + i * 100, 0, 1, CH);
for (let i = 0; i < 260; i++) { k.fillStyle = `rgba(40,36,30,${(0.08 + hash(i + 900) * 0.18).toFixed(3)})`; k.fillRect(hash(i) * CW, hash(i + 500) * CH, 1 + hash(i + 700) * 1.2, 1); }
const fade = 1 - seg(u, SHOW, CYC);
if (fade <= 0) return;
k.globalAlpha = fade;
let seed = 0;
RN_LINES.forEach(L => {
const boxes = [...L.text].map(c => {
seed++;
const sz = L.size * (0.82 + hash(seed * 3.1) * 0.36);
return { c, sz, bw: sz * 1.18, rot: (hash(seed * 5.7) - 0.5) * 16 * Math.PI / 180, dy: (hash(seed * 2.3) - 0.5) * 8,
pal: RN_PAL[Math.floor(hash(seed * 7.3) * RN_PAL.length)], font: RN_FONTS[Math.floor(hash(seed * 9.1) * RN_FONTS.length)] };
});
const gap = L.size * 0.08, total = boxes.reduce((s, b) => s + b.bw, 0) + gap * (boxes.length - 1);
let x = CW / 2 - total / 2;
boxes.forEach((b, i) => {
const at = L.t0 + i * RN_DT, cx = x + b.bw / 2; x += b.bw + gap;
if (u < at) return;
const s = mix(1.35, 1, out3(seg(u, at, at + RN_SLAP)));
k.save(); k.translate(cx, L.y + b.dy); k.rotate(b.rot); k.scale(s, s);
const bh = b.sz * 1.18;
k.fillStyle = 'rgba(0,0,0,0.18)'; k.fillRect(-b.bw / 2 + 2, -bh / 2 + 2, b.bw, bh);
k.fillStyle = b.pal[0]; k.fillRect(-b.bw / 2, -bh / 2, b.bw, bh);
k.fillStyle = b.pal[1]; k.font = b.font(Math.round(b.sz)); k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText(b.c, 0, b.sz * 0.04);
k.restore();
});
});
RN_STAPLE.forEach(([at, x, y, deg]) => {
if (u < at) return;
k.save(); k.translate(x, y - 6 * (1 - out3(seg(u, at, at + 0.1)))); k.rotate(deg * Math.PI / 180);
k.fillStyle = '#666'; k.fillRect(-13, -1, 26, 4); k.fillStyle = '#9A9A9A'; k.fillRect(-13, -2, 26, 3);
k.restore();
});
const pts = [];
for (let i = 0; i <= 64; i++) {
const a = -2.4 + (i / 64) * TAU * 1.1, r = 1 + Math.sin(i * 0.7) * 0.03;
pts.push([CW / 2 + Math.cos(a) * 150 * r, 74 + Math.sin(a) * 48 * r]);
}
k.strokeStyle = RN_RED; k.lineWidth = 3.5; k.lineCap = 'round'; k.lineJoin = 'round';
strokeProg(k, pts, inOut3(seg(u, RN_CIRCLE[0], RN_CIRCLE[1])));
k.globalAlpha = 1;
};
const PO_CARD = [152, 6, 235, 196];
const PO_INK = ['#F2C14E', '#D9682B', '#2F6B6B', '#1F4F4F', '#2B2B2B'];
const PO_INK_NAME = ['暖黄', '橘红', '湖青', '深青', '墨黑'];
const PO_PAPER = '#F3E6C4';
const PO_PLATES = [[0.3, 0], [0.7, 1], [1.1, 2], [1.5, 3], [1.9, 4], [2.3, 4]];
const PO_PRESS = 0.35, PO_LIFT = 24;
const PO_SUN = [2.8, 3.8];
const PO_OFF_DT = 0.12;
CELLS[20] = (k, w, h, u) => {
k.fillStyle = '#3A2E28'; k.fillRect(0, 0, CW, CH);
const [cx, cy, cw, chh] = PO_CARD;
k.fillStyle = 'rgba(0,0,0,0.35)'; k.fillRect(cx + 5, cy + 6, cw, chh);
k.fillStyle = PO_PAPER; k.fillRect(cx, cy, cw, chh);
const n = PO_PLATES.length;
const lv = PO_PLATES.map(([at], i) => {
const off = SHOW + (n - 1 - i) * PO_OFF_DT;
return { on: out3(seg(u, at, at + PO_PRESS)), vis: u >= at && u < off + 0.2, off: inOut3(seg(u, off, off + 0.2)) };
});
const draws = [
() => { k.fillStyle = PO_INK[0]; k.fillRect(0, 0, cw, 130);
const sp = inOut3(seg(u, PO_SUN[0], PO_SUN[1]));
k.fillStyle = PO_PAPER; k.beginPath(); k.arc(165, mix(118, 48, sp), 22, 0, TAU); k.fill(); },
() => { k.fillStyle = PO_INK[1]; k.beginPath(); [[0, 110], [35, 72], [62, 95], [100, 52], [140, 92], [175, 64], [235, 100], [235, 196], [0, 196]].forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.fill(); },
() => { k.fillStyle = PO_INK[2]; k.beginPath(); [[0, 128], [50, 98], [90, 120], [135, 94], [190, 122], [235, 108], [235, 196], [0, 196]].forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.fill(); },
() => { k.fillStyle = PO_INK[3]; k.beginPath(); k.moveTo(0, 140); k.quadraticCurveTo(cw / 2, 126, cw, 140); k.lineTo(cw, 196); k.lineTo(0, 196); k.fill();
k.strokeStyle = PO_PAPER; k.lineWidth = 1.2; [[60, 143, 40], [130, 140, 52], [96, 147, 30]].forEach(([x, y, l]) => { k.beginPath(); k.moveTo(x, y); k.lineTo(x + l, y); k.stroke(); }); },
() => { k.fillStyle = PO_INK[4];
[14, 30, 46, 62, 196, 214].forEach((x, i) => { const th = 20 + hash(i + 60) * 14, by = 144;
k.fillRect(x - 1.5, by - 4, 3, 6);
for (let t = 0; t < 2; t++) { k.beginPath(); k.moveTo(x, by - th + t * th * 0.35); k.lineTo(x - 8, by - th * 0.35 + t * th * 0.35); k.lineTo(x + 8, by - th * 0.35 + t * th * 0.35); k.fill(); } }); },
() => { k.fillStyle = PO_INK[4]; k.fillRect(0, 150, cw, 46);
k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillStyle = PO_INK[0]; k.font = `900 19px ${SANS}`; k.fillText('云 岭 · 国 家 公 园', cw / 2, 168);
k.fillStyle = PO_PAPER; k.font = `700 7px ${DISP}`; k.fillText('Y U N L I N G   N A T I O N A L   P A R K', cw / 2, 185); },
];
k.save(); k.beginPath(); k.rect(cx, cy, cw, chh); k.clip();
lv.forEach((l, i) => {
if (!l.vis) return;
const dx = (hash(i + 30) - 0.5) * 3, dy = (hash(i + 40) - 0.5) * 2;
k.save(); k.translate(cx + dx, cy + dy + (1 - l.on) * PO_LIFT + l.off * PO_LIFT); k.globalAlpha = (l.on > 0 ? 1 : 0) * (1 - l.off);
draws[i](); k.restore();
});
for (let i = 0; i < 160; i++) { k.fillStyle = `rgba(60,40,20,${(0.05 + hash(i + 3000) * 0.1).toFixed(3)})`; k.fillRect(cx + hash(i + 3100) * cw, cy + hash(i + 3200) * chh, 1.2, 1.2); }
k.restore(); k.globalAlpha = 1;
k.textAlign = 'left'; k.textBaseline = 'middle'; k.font = `700 9px ${SANS}`; k.fillStyle = '#C9B79A'; k.fillText('5 色套印', 420, 26);
PO_INK.forEach((c, j) => {
const a = Math.max(0, ...PO_PLATES.map(([, ci], i) => (ci === j && lv[i].vis ? (l => (l.on > 0 ? 1 : 0) * (1 - l.off))(lv[i]) : 0)));
k.strokeStyle = '#6A5A4C'; k.lineWidth = 1; k.strokeRect(420.5, 42.5 + j * 30, 18, 18);
if (a > 0) { k.globalAlpha = a; k.fillStyle = c; k.fillRect(421, 43 + j * 30, 17, 17); k.globalAlpha = 1; }
k.fillStyle = '#8A7A68'; k.fillText(PO_INK_NAME[j], 446, 52 + j * 30);
});
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
