MotionPrompt.chunk("mgstyles", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "'PingFang SC', 'Noto Sans CJK SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
const SERIF = "'Songti SC', 'Noto Serif CJK SC', 'STSong', 'SimSun', serif";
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
const fadeIn = u => 1 - resetK(u);
function font(k, w, s, f) { k.font = `${w} ${s}px ${f}`; }
function txt(k, s, x, y, f, col, align = 'left', base = 'alphabetic') {
k.font = f; k.fillStyle = col; k.textAlign = align; k.textBaseline = base; k.fillText(s, x, y);
}
function rr(k, x, y, w, h, r) {
r = Math.min(r, w / 2, h / 2);
k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const lerpC = (a, b, t) => [Math.round(mix(a[0], b[0], t)), Math.round(mix(a[1], b[1], t)), Math.round(mix(a[2], b[2], t))];
const GRAIN = (() => {
const c = document.createElement('canvas'); c.width = 64; c.height = 64;
const g = c.getContext('2d');
for (let i = 0; i < 64 * 64; i++) { const v = Math.floor(hash(i + 7) * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i % 64, Math.floor(i / 64), 1, 1); }
return c;
})();
function grain(k, a, mode = 'overlay') {
k.save(); k.globalAlpha = a; k.globalCompositeOperation = mode;
k.fillStyle = k.createPattern(GRAIN, 'repeat'); k.fillRect(0, 0, CW, CH); k.restore();
}
const PAPERS = {};
function paper(k, col, n, seed) {
const key = col.join() + n + '/' + seed;
if (!PAPERS[key]) {
const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
for (let i = 0; i < n; i++) {
g.fillStyle = rgba(col, hash(seed + i * 3) * 0.08);
g.fillRect(hash(seed + i * 3 + 1) * CW, hash(seed + i * 3 + 2) * CH, 1 + hash(seed + i) * 2, 1);
}
PAPERS[key] = c;
}
k.drawImage(PAPERS[key], 0, 0);
}
function vnoise(x, y) {
const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
const h = (a, b) => hash(a * 157 + b * 311);
return mix(mix(h(xi, yi), h(xi + 1, yi), sx), mix(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
function fbm2(x, y, oct = 4) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; a *= 0.5; } return s / n; }
function glow(k, x, y, r, c, a) {
if (a <= 0) return;
const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
k.fillStyle = g; k.fillRect(x - r, y - r, r * 2, r * 2);
}
const LAYERS = {};
function layer(name, draw) {
if (!LAYERS[name]) { const c = document.createElement('canvas'); c.width = CW; c.height = CH; draw(c.getContext('2d')); LAYERS[name] = c; }
return LAYERS[name];
}
const elasticOut = t => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1);
const stepT = (u, fps) => Math.floor(u * fps + 1e-6) / fps;
const CELLS = [];
const FLAT_C = { U: '#2B2BFF', UD: '#1F1FCC', UL: '#4D4DFF', CO: '#FF5A4E', COD: '#E0433A', SU: '#FFC62B', SUD: '#F0A91A', MI: '#2EE6A8', MID: '#1FC28C', CR: '#FFF6E9', CRD: '#F1E3CC', INK: '#151433' };
const FLAT_GY = 168;
const FLAT_HOPX = [44, 132, 220, 308, 396, 484];
const FLAT_BLD = (() => {
const cols = [[FLAT_C.SU, FLAT_C.SUD], [FLAT_C.MI, FLAT_C.MID], [FLAT_C.CR, FLAT_C.CRD], [FLAT_C.CO, FLAT_C.COD], [FLAT_C.UL, FLAT_C.UD]];
const out = [];
FLAT_HOPX.forEach((x, i) => {
for (let j = 0; j < 2; j++) {
const n = i * 2 + j;
out.push({ x: x - 40 + j * 38 + hash(n * 3) * 6, w: 30 + hash(n * 5) * 12, h: 34 + hash(n * 7) * 36, c: cols[(n * 2 + i) % 5], roof: n % 3, t: 0.4 + 0.8 * i + 0.1 * j });
}
});
return out;
})();
function FLAT_dot(t) {
const R = 16, G = FLAT_GY - R;
if (t < 0.4) { const p = seg(t, 0.2, 0.4); return { x: FLAT_HOPX[0], y: mix(-30, G, p * p), sx: 0.9, sy: 1.12, air: p > 0 && p < 1 }; }
const i = Math.min(5, Math.floor((t - 0.4) / 0.8)), dt = t - (0.4 + 0.8 * i);
if (i >= 5 || dt < 0.12) {
const q = dt < 0.16 ? Math.sin(Math.PI * dt / 0.16) * 0.18 : 0;
const sy = 1 - q;
return { x: FLAT_HOPX[i], y: G + R * (1 - sy), sx: 1 + q, sy, air: false };
}
const p = (dt - 0.12) / 0.68;
const st = 1 + 0.1 * Math.abs(1 - 2 * p);
return { x: mix(FLAT_HOPX[i], FLAT_HOPX[i + 1], p), y: G - 72 * 4 * p * (1 - p), sx: 1 / st, sy: st, air: true };
}
CELLS[0] = (k, w, h, u) => {
const C = FLAT_C, rk = resetK(u), keep = 1 - rk;
k.fillStyle = C.U; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < 2; i++) {
const cx = 150 + i * 230 + 10 * Math.sin(TAU * u / CYC + i * 2), cy = 26 + i * 14;
k.fillStyle = C.UL; rr(k, cx - 34, cy - 7, 68, 14, 7); k.fill();
k.beginPath(); k.arc(cx - 6, cy - 7, 11, 0, TAU); k.fill();
}
for (const b of FLAT_BLD) {
const s = elasticOut(seg(u, b.t, b.t + 0.6)) * keep;
if (s <= 0.001) continue;
const bh = b.h * s, x0 = b.x, y0 = FLAT_GY - bh;
k.fillStyle = b.c[0]; k.fillRect(x0, y0, b.w, bh);
k.fillStyle = b.c[1]; k.fillRect(x0 + b.w * 0.72, y0, b.w * 0.28, bh);
if (b.roof === 0) { k.beginPath(); k.moveTo(x0 - 3, y0); k.lineTo(x0 + b.w / 2, y0 - 12 * s); k.lineTo(x0 + b.w + 3, y0); k.closePath(); k.fillStyle = C.INK; k.fill(); }
else if (b.roof === 1) { k.fillStyle = C.INK; k.fillRect(x0 - 2, y0 - 4, b.w + 4, 4); }
k.fillStyle = b.c[0] === C.CR ? C.U : C.CR;
for (let yy = y0 + 8; yy < FLAT_GY - 10; yy += 12) for (let xx = x0 + 5; xx < x0 + b.w * 0.7 - 5; xx += 9) k.fillRect(xx, yy, 5, 6);
}
k.fillStyle = C.CR; k.fillRect(0, FLAT_GY, CW, CH - FLAT_GY);
k.fillStyle = C.CRD; k.fillRect(0, FLAT_GY + 14, CW, 3);
const ls = elasticOut(seg(u, 4.6, 5.2)) * keep;
if (ls > 0.001) {
k.save(); k.translate(28, 68); k.scale(ls, ls);
txt(k, 'popwise', 0, 0, `800 46px ${DISP}`, C.CR);
txt(k, 'EVERY DAY, A LITTLE WISER', 2, 18, `600 9px ${DISP}`, '#CFCFFF');
k.restore();
}
const d = FLAT_dot(u), R = 16 * keep;
if (R > 0.2) {
k.fillStyle = rgba([21, 20, 51], 0.18 * clamp(1 - (FLAT_GY - 16 - d.y) / 90));
k.beginPath(); k.ellipse(d.x, FLAT_GY + 2, R * 1.1, 3.5, 0, 0, TAU); k.fill();
if (d.air) for (let j = 3; j >= 1; j--) {
const g = FLAT_dot(Math.max(0.2, u - j * 0.03));
k.fillStyle = rgba([255, 90, 78], 0.32 - j * 0.08);
k.beginPath(); k.ellipse(g.x, g.y, R * g.sx, R * g.sy, 0, 0, TAU); k.fill();
}
k.fillStyle = C.CO; k.beginPath(); k.ellipse(d.x, d.y, R * d.sx, R * d.sy, 0, 0, TAU); k.fill();
}
};
const LINE_GOLD = [233, 215, 165];
const LINE_PATH = (() => {
const P = [];
const L = (x, y) => P.push([x, y]);
const A = (cx, cy, r, a0, a1, n = 24) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
L(-40, 172); L(118, 172);
A(118, 165, 7, Math.PI / 2, Math.PI / 2 - TAU, 20);
L(150, 172); L(152, 140); L(176, 126); L(166, 118); L(153, 128);
L(155, 100); L(130, 90); L(138, 82); L(156, 94); L(158, 72);
A(166, 72, 8, Math.PI, Math.PI - TAU, 18);
L(185, 104); L(185, 172); L(185, 104); L(240, 70); L(295, 104); L(185, 104);
L(280, 104); L(280, 172); L(310, 172);
L(310, 52); L(330, 32); L(350, 52); L(350, 172); L(370, 172);
L(370, 92); L(410, 92); L(410, 172); L(430, 172);
L(430, 62); L(448, 62); L(448, 40); L(458, 40); L(458, 62); L(476, 62); L(476, 172);
L(600, 172);
for (let x = 604; x <= 760; x += 4) L(x, 172 - 6 * Math.sin((x - 600) / 160 * TAU * 2));
L(790, 170); L(815, 162); L(840, 150);
A(840, 108, 42, Math.PI / 2, Math.PI / 2 + TAU, 48);
L(820, 140); L(820, 110); A(840, 110, 20, Math.PI, TAU, 16); L(860, 140);
const S = [0];
for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
return { P, S, len: S[S.length - 1] };
})();
function LINE_at(d) {
const { P, S } = LINE_PATH;
let lo = 0, hi = S.length - 1;
while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= d) lo = m; else hi = m; }
const t = (d - S[lo]) / Math.max(1e-6, S[hi] - S[lo]);
return { i: lo, x: mix(P[lo][0], P[hi][0], clamp(t)), y: mix(P[lo][1], P[hi][1], clamp(t)) };
}
function LINE_trace(k, d0, d1) {
const { P } = LINE_PATH;
if (d1 <= d0) return;
const a = LINE_at(d0), b = LINE_at(d1);
k.beginPath(); k.moveTo(a.x, a.y);
for (let i = a.i + 1; i <= b.i; i++) k.lineTo(P[i][0], P[i][1]);
k.lineTo(b.x, b.y); k.stroke();
}
CELLS[1] = (k, w, h, u) => {
const f = fadeIn(u);
k.fillStyle = '#0B1320'; k.fillRect(0, 0, CW, CH);
glow(k, 270, 104, 300, '233,215,165', 0.04);
const e = seg(u, 0.3, 4.5);
const D = LINE_PATH.len * (0.6 * e + 0.4 * (3 * e * e - 2 * e * e * e));
const tip = LINE_at(D);
const camX = clamp(tip.x - 300, -40, 361);
const z = inOut3(seg(u, 4.4, 5.0)), sf = 0.56;
const s = mix(1, sf, z);
k.save();
k.globalAlpha = f;
k.translate(mix(-camX, 270 - 430 * sf, z), mix(0, 80 - 100 * sf, z)); k.scale(s, s);
const fill = seg(u, 4.7, 5.1);
if (fill > 0) { k.fillStyle = rgba(LINE_GOLD, 0.9 * fill); k.beginPath(); k.arc(840, 108, 42 * out3(fill), 0, TAU); k.fill(); }
k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = 2.5 / s;
k.strokeStyle = rgba(LINE_GOLD, mix(0.35, 1, z));
LINE_trace(k, 0, D);
k.strokeStyle = '#E9D7A5';
LINE_trace(k, Math.max(0, D - 240), D);
if (fill > 0) { k.strokeStyle = rgba([11, 19, 32], fill); k.lineWidth = 2.5 / s; k.beginPath(); k.moveTo(820, 140); k.lineTo(820, 110); k.arc(840, 110, 20, Math.PI, TAU); k.lineTo(860, 140); k.stroke(); }
const ta = seg(u, 0.15, 0.3) * (1 - seg(u, 4.5, 4.8));
if (ta > 0) { glow(k, tip.x, tip.y, 16 / s, '255,246,220', 0.8 * ta); k.fillStyle = '#FFFAEC'; k.beginPath(); k.arc(tip.x, tip.y, 2.2 / s, 0, TAU); k.fill(); }
k.restore();
const wa = seg(u, 4.9, 5.3) * f;
if (wa > 0) {
k.save(); k.globalAlpha = wa;
k.letterSpacing = '7px'; txt(k, 'ATELIER LINEA', 273, 166, `400 17px ${SERIF}`, '#E9D7A5', 'center');
k.letterSpacing = '4px'; txt(k, '始于一线', 272, 186, `400 10px ${SERIF}`, '#A8874E', 'center');
k.letterSpacing = '0px'; k.restore();
}
};
const MORPH_C = { ink: '#16151B', cream: '#F4EEE3', mari: '#FFB627', verm: '#FF4F2B', ultra: '#2438E8' };
const MORPH_N = 120;
const MORPH_SH = (() => {
const N = MORPH_N, ang = i => -Math.PI / 2 + TAU * i / N;
const polar = fn => Array.from({ length: N }, (_, i) => fn(ang(i)));
const fromPoly = pts => polar(a => {
const dx = Math.cos(a), dy = Math.sin(a); let best = 0;
for (let j = 0; j < pts.length; j++) {
const p = pts[j], q = pts[(j + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1];
const den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
const t = (p[0] * ey - p[1] * ex) / den, s = (p[0] * dy - p[1] * dx) / den;
if (t > 0 && s >= 0 && s <= 1) best = Math.max(best, t);
}
return best;
});
const heart = []; for (let i = 0; i < 160; i++) { const t = TAU * i / 160; heart.push([16 * Math.pow(Math.sin(t), 3) / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 - 0.12]); }
const pin = []; for (let i = 0; i <= 60; i++) { const a = Math.PI / 2 + 0.55 + (TAU - 1.1) * i / 60; pin.push([0.72 * Math.cos(a), -0.22 + 0.72 * Math.sin(a)]); } pin.push([0, 1.1]);
const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 5, r = i % 2 ? 0.5 : 1.15; star.push([r * Math.cos(a), r * Math.sin(a)]); }
const shapes = [
polar(() => 1),
polar(a => 0.82 + 0.26 * Math.pow(0.5 + 0.5 * Math.cos(12 * (a + Math.PI / 2)), 5)),
polar(a => Math.pow(Math.pow(Math.abs(Math.cos(a) / 1.25), 4) + Math.pow(Math.abs(Math.sin(a) / 0.6), 4), -0.25)),
fromPoly([[0.15, -1.05], [1.0, 0.75], [0.1, 0.3], [-0.9, 0.7]]),
fromPoly(pin),
fromPoly(heart),
fromPoly(star),
polar(a => 0.9 * Math.pow(Math.pow(Math.abs(Math.cos(a)), 6) + Math.pow(Math.abs(Math.sin(a)), 6), -1 / 6)),
];
return shapes.map(r => { const m = Math.sqrt(r.reduce((s, v) => s + v * v, 0) / N); return r.map(v => v / m); });
})();
const MORPH_ST = [['cream', 'verm', '早安'], ['mari', 'verm', '日出'], ['verm', 'mari', '日落'], ['ultra', 'cream', '远行'], ['cream', 'ultra', '抵达'], ['verm', 'cream', '心动'], ['ink', 'mari', '一形万象'], ['ultra', 'mari', '海风']];
const MORPH_CX = 160, MORPH_CY = 104, MORPH_R = 62;
const MORPH_hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
CELLS[2] = (k, w, h, u) => {
const C = MORPH_C, N = MORPH_N;
const tt = ((u % CYC) + CYC) % CYC, j = Math.floor(tt / 0.8) % 8, dt = tt - j * 0.8, nj = (j + 1) % 8;
const m = seg(dt, 0.35, 0.8);
const A = MORPH_ST[j], B = MORPH_ST[nj];
k.fillStyle = C[A[0]]; k.fillRect(0, 0, CW, CH);
if (m > 0) { k.fillStyle = C[B[0]]; k.beginPath(); k.arc(MORPH_CX, MORPH_CY, 600 * inOut3(m), 0, TAU); k.fill(); }
const ra = MORPH_SH[j], rb = MORPH_SH[nj];
const e1 = inOut3(clamp(m * 2)), e2 = inOut3(clamp(m * 2 - 1));
const sq = 0.13 * Math.sin(Math.PI * m), rot = 0.35 * Math.sin(Math.PI * m) * (j % 2 ? 1 : -1);
k.save(); k.translate(MORPH_CX, MORPH_CY); k.rotate(rot); k.scale(1 + sq, 1 - sq);
k.beginPath();
for (let i = 0; i < N; i++) {
const r = (m < 0.5 ? mix(ra[i], 1, e1) : mix(1, rb[i], e2)) * MORPH_R, a = -Math.PI / 2 + TAU * i / N;
if (i) k.lineTo(Math.cos(a) * r, Math.sin(a) * r); else k.moveTo(Math.cos(a) * r, Math.sin(a) * r);
}
k.closePath();
k.fillStyle = `rgb(${lerpC(MORPH_hex(C[A[1]]), MORPH_hex(C[B[1]]), inOut3(m)).join(',')})`; k.fill();
k.restore();
const ink = bg => (bg === 'cream' || bg === 'mari') ? C.ink : C.cream;
const tm = inOut3(seg(dt, 0.55, 0.8));
const capBg = m > 0.55 ? B[0] : A[0];
k.save(); k.beginPath(); k.rect(270, 50, 269, 74); k.clip();
if (tm < 1) txt(k, A[2], 290, 104 - 24 * tm, `900 40px ${SANS}`, ink(capBg));
if (tm > 0) txt(k, B[2], 290, 128 - 24 * tm, `900 40px ${SANS}`, ink(capBg));
k.restore();
const ic = ink(capBg);
txt(k, 'morphe.', 292, 150, `600 22px ${DISP}`, ic);
txt(k, '形变动画 · ONE SHAPE, EVERYTHING', 292, 168, `500 8px ${DISP}`, ic);
for (let i = 0; i < 8; i++) { k.fillStyle = ic; k.globalAlpha = i === (m > 0.5 ? nj : j) ? 1 : 0.3; k.beginPath(); k.arc(296 + i * 14, 186, 3, 0, TAU); k.fill(); }
k.globalAlpha = 1;
};
const BAU_C = { paper: '#F1E9DA', R: '#E03C31', Y: '#F2B705', B: '#1E4FA3', K: '#111111' };
const BAU_M = 52, BAU_OX = 9.5;
const BAU_io2 = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
CELLS[3] = (k, w, h, u) => {
const M = BAU_M, ox = BAU_OX, C = BAU_C, f = fadeIn(u);
const pr = b => BAU_io2(seg(u, b - 0.25, b));
k.fillStyle = C.paper; k.fillRect(0, 0, CW, CH);
paper(k, [17, 17, 17], 1200, 91);
k.save(); k.globalAlpha = f;
const gA = seg(u, 0, 0.5);
k.strokeStyle = rgba([17, 17, 17], 0.2); k.lineWidth = 0.6; k.beginPath();
for (let c = 0; c <= 10; c++) { k.moveTo(ox + c * M, 0); k.lineTo(ox + c * M, CH * gA); }
for (let r = 1; r < 4; r++) { k.moveTo(0, r * M); k.lineTo(CW * gA, r * M); }
k.stroke();
const ru = pr(4.5); if (ru > 0) { k.fillStyle = C.K; k.fillRect(ox, 2 * M - 1.5, 10 * M * ru, 3); }
const bs = pr(2.5); if (bs > 0) { k.fillStyle = C.B; k.fillRect(ox + 10 * M - 2 * M * bs, 4 * M - 2 * M * bs, 2 * M * bs, 2 * M * bs); }
if (u >= 1.25) {
const sy = u < 1.5 ? -pr(1.5) : mix(-1, 1, pr(2.0));
if (Math.abs(sy) > 0.002) { k.fillStyle = C.Y; k.beginPath(); k.moveTo(ox + 6 * M, 2 * M); k.lineTo(ox + 9 * M, 2 * M); k.lineTo(ox + 7.5 * M, 2 * M - 2 * M * sy); k.closePath(); k.fill(); }
}
if (u >= 3.75) {
const cx = ox + M * pr(4.0);
k.fillStyle = C.B; k.beginPath(); k.moveTo(cx, 0); k.arc(cx, M, M, -Math.PI / 2, Math.PI / 2); k.closePath(); k.fill();
}
if (u >= 0.25) {
const d = seg(u, 0.25, 0.5), y = 2 * M - (1 - d * d) * 3 * M;
k.fillStyle = C.R; k.beginPath(); k.arc(ox + 2 * M + M * pr(3.0), y, M, 0, TAU); k.fill();
}
if (u >= 0.75) { const d = seg(u, 0.75, 1.0); k.fillStyle = C.K; k.fillRect(ox + 5 * M, 0, M / 2, CH * d * d); }
if (u >= 3.25) {
const a0 = Math.PI + Math.PI / 2 * pr(3.5);
k.fillStyle = C.K; k.beginPath(); k.moveTo(ox + 7 * M, 4 * M); k.arc(ox + 7 * M, 4 * M, M, a0, a0 + Math.PI / 2); k.closePath(); k.fill();
}
if (u >= 5.0) {
txt(k, 'BAUHAUS', ox + 6 * M + 4, 2 * M + 30, `900 21px ${DISP}`, C.K);
txt(k, 'FORM · FARBE · FUNKTION', ox + 6 * M + 5, 2 * M + 44, `700 7.5px ${DISP}`, C.K);
}
k.save(); k.translate(ox + 9 * M + 34, 6); k.rotate(Math.PI / 2);
txt(k, 'KONSTRUKTION · 20 SCHLÄGE', 0, 0, `700 8px ${MONO}`, C.K);
k.restore();
const n = clamp(Math.floor(u / 0.5 + 1e-6), 0, 10);
txt(k, 'SCHLAG ' + String(n).padStart(2, '0') + ' · 120 BPM', ox + 4, 4 * M - 6, `700 8px ${MONO}`, C.K);
k.restore();
grain(k, 0.06, 'multiply');
};
const CEL_P = { ink: '#1c1613', red: '#e5402b', yel: '#ffc425', cream: '#f4e9d0', hi: '#fff6e2', wood: '#f0d794' };
const CEL_LET = {
H: { w: 0.62, s: [[[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.5], [0.62, 0.48]]] },
A: { w: 0.7, s: [[[0, 1], [0.35, 0], [0.7, 1]], [[0.15, 0.64], [0.55, 0.62]]] },
N: { w: 0.62, s: [[[0, 1], [0, 0], [0.62, 1], [0.62, 0]]] },
D: { w: 0.62, s: [[[0, 0], [0, 1]], [[0, 0], [0.34, 0.02], [0.52, 0.12], [0.6, 0.28], [0.62, 0.52], [0.56, 0.8], [0.44, 0.92], [0.32, 0.99], [0, 1]]] },
M: { w: 0.8, s: [[[0, 1], [0.03, 0], [0.4, 0.68], [0.77, 0], [0.8, 1]]] },
E: { w: 0.54, s: [[[0.54, 0], [0, 0], [0, 1], [0.56, 1]], [[0, 0.5], [0.44, 0.49]]] },
};
function CEL_res(P, step) {
const out = [P[0]];
for (let i = 1; i < P.length; i++) {
const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
for (let j = 1; j <= n; j++) out.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]);
}
return out;
}
const CEL_boil = (pts, sd, amp) => pts.map(([x, y]) => [x + amp * (vnoise(x / 18 + sd * 7.31, y / 18 + 3.1) * 2 - 1), y + amp * (vnoise(x / 18 - 11.7, y / 18 + sd * 5.13) * 2 - 1)]);
function CEL_ink(k, pts, wd, col, sd) {
const n = pts.length; if (n < 2) return;
const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
const tot = S[n - 1] || 1, Lp = [], Rp = [], W = [];
for (let i = 0; i < n; i++) {
const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
const taper = 0.45 + 0.55 * Math.min(1, S[i] / 7, (tot - S[i]) / 7);
const ww = wd * taper * (0.85 + 0.3 * vnoise(S[i] / 14, sd * 3.7)) / 2; W.push(ww);
Lp.push([pts[i][0] - ty * ww, pts[i][1] + tx * ww]); Rp.push([pts[i][0] + ty * ww, pts[i][1] - tx * ww]);
}
k.fillStyle = col; k.beginPath(); k.moveTo(Lp[0][0], Lp[0][1]);
for (let i = 1; i < n; i++) k.lineTo(Lp[i][0], Lp[i][1]);
for (let i = n - 1; i >= 0; i--) k.lineTo(Rp[i][0], Rp[i][1]);
k.closePath(); k.fill();
k.beginPath(); k.arc(pts[0][0], pts[0][1], W[0], 0, TAU); k.arc(pts[n - 1][0], pts[n - 1][1], W[n - 1], 0, TAU); k.fill();
}
function CEL_shape(k, pts, fill, sd, amp, wd) {
const b = CEL_boil(pts, sd, amp);
k.fillStyle = fill; k.beginPath(); b.forEach((p, i) => (i ? k.lineTo(p[0] - 2, p[1] + 1.5) : k.moveTo(p[0] - 2, p[1] + 1.5))); k.closePath(); k.fill();
CEL_ink(k, b.concat([b[0], b[1]]), wd, CEL_P.ink, sd);
}
function CEL_title(v) {
return layer('CEL_T' + v, g => {
const word = 'HAND MADE', hh = 40, tr = 0.36, y0 = 84;
let x = 0; const gl = [];
for (let i = 0; i < word.length; i++) { const ch = word[i]; if (ch === ' ') { x += hh * 0.55; continue; } gl.push({ L: CEL_LET[ch], x, i }); x += (CEL_LET[ch].w + tr) * hh; }
const x0 = 345 - (x - tr * hh) / 2, strokes = [];
gl.forEach(({ L, x: gx, i }) => L.s.forEach((S, si) => {
const by = Math.sin(i * 2.1) * hh * 0.06;
const P = S.map(([a, b]) => [x0 + gx + a * hh, y0 + by + (b - 0.5) * hh]);
strokes.push({ pts: CEL_boil(CEL_res(P, 3), 8000 + i * 13 + si + v * 101, 1.3), sd: i * 7 + si + v * 11 });
}));
strokes.forEach(s => CEL_ink(g, s.pts.map(p => [p[0] + 4, p[1] + 4]), 12, CEL_P.ink, s.sd));
strokes.forEach(s => CEL_ink(g, s.pts, 12, CEL_P.ink, s.sd));
strokes.forEach(s => CEL_ink(g, s.pts.map(p => [p[0] - 0.6, p[1] - 0.6]), 6, CEL_P.yel, s.sd));
});
}
const CEL_DROP = (cx, cy, wd, ht, tipDx) => {
const P = [];
for (let i = 0; i < 28; i++) { const t = TAU * i / 28, x = Math.sin(t) * Math.sin(t / 2), y = -Math.cos(t); P.push([cx + x * wd * 0.65 + tipDx * Math.max(0, -y) * Math.max(0, -y), cy + y * ht / 2]); }
return P;
};
CELLS[4] = (k, w, h, u) => {
const P = CEL_P, tq = stepT(u, 12), fr = Math.round(tq * 12), v = fr % 4, sd = v + 1;
k.fillStyle = P.cream; k.fillRect(0, 0, CW, CH);
paper(k, [28, 22, 19], 1500, 51);
CEL_shape(k, CEL_res([[80, 210], [82, 132], [91, 132], [90, 210]], 4), P.wood, sd * 3, 1.2, 3);
CEL_shape(k, Array.from({ length: 20 }, (_, i) => [86 + 11 * Math.cos(TAU * i / 20), 126 + 13 * Math.sin(TAU * i / 20)]), P.red, sd * 5, 1.2, 3.2);
const ph = TAU * tq / 0.8, bob = Math.max(0, Math.sin(ph)), sq = 0.14 * Math.cos(ph);
const fh = 50 * (1 + sq), fw = 36 * (1 - sq * 0.8), fy = 112 - fh / 2 - bob * 10, tip = 7 * Math.sin(ph * 2);
CEL_shape(k, CEL_DROP(86, fy, fw, fh, tip), P.yel, sd * 7, 1.4, 3.4);
CEL_shape(k, CEL_DROP(86, fy + fh * 0.18, fw * 0.5, fh * 0.55, tip * 0.6), P.red, sd * 9, 1.1, 2.2);
k.fillStyle = P.ink;
k.beginPath(); k.arc(80, fy + fh * 0.12, 2.4, 0, TAU); k.arc(92, fy + fh * 0.12, 2.4, 0, TAU); k.fill();
CEL_ink(k, CEL_boil(CEL_res([[81, fy + fh * 0.24], [86, fy + fh * 0.29], [91, fy + fh * 0.24]], 2), sd * 13, 0.6), 2, P.ink, sd);
for (let i = 0; i < 3; i++) {
const p = (tq / 3.2 + i / 3) % 1, r = 11 * Math.sin(Math.PI * p);
if (r < 1.5) continue;
const cx = 112 + p * 52 + 6 * Math.sin(p * 6 + i), cy = 68 - p * 50;
CEL_shape(k, Array.from({ length: 14 }, (_, j) => [cx + r * Math.cos(TAU * j / 14), cy + r * Math.sin(TAU * j / 14)]), P.hi, sd * 17 + i, 1.0, 2.4);
}
k.drawImage(CEL_title(v), 0, 0);
const SP = [[40, 40], [150, 30], [190, 152], [505, 30], [520, 140], [140, 178], [300, 30]];
SP.forEach(([sx, sy], i) => {
const l = (tq / 1.6 + hash(i * 9 + 2)) % 1; if (l > 0.32) return;
const s = Math.sin(Math.PI * l / 0.32) * (7 + 5 * hash(i)), pts = [];
for (let j = 0; j < 8; j++) { const a = -Math.PI / 2 + Math.PI * j / 4, r = j % 2 ? s * 0.35 : s; pts.push([sx + r * Math.cos(a), sy + r * Math.sin(a)]); }
CEL_shape(k, CEL_res(pts.concat([pts[0]]), 3), i % 2 ? P.yel : P.red, sd * 19 + i, 0.8, 2.2);
});
txt(k, '一帧一帧，亲手点亮', 345, 150, `600 13px ${SANS}`, P.ink, 'center');
txt(k, '星火牌安全火柴 · 第 146 张', 345, 168, `500 8px ${SANS}`, P.red, 'center');
grain(k, 0.12, 'multiply');
};
const ISO_P = { ink: '#2C2960', road: '#8781D0', mark: '#FBFAFF', white: '#FBFAFF', peach: '#FFC4AC', sky: '#A8D2FF', mint: '#B7ECD6', lilac: '#D9D1FA', butter: '#FFE6A1', coral: '#FF9E86', deepSky: '#74A9F2', winOff: '#98ACEE', winOn: '#FFF0C8', data: '#62F0F2' };
const ISO_S = 28, ISO_OX = 262, ISO_OY = -6;
const ISO_pr = (x, y, z) => [ISO_OX + (x - y) * 0.866 * ISO_S, ISO_OY + (x + y) * 0.5 * ISO_S - z * ISO_S];
const ISO_hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const ISO_BLD = (() => {
const cols = ['white', 'peach', 'sky', 'lilac', 'mint', 'butter'], out = [];
const back = [[0.3, 1.2], [1.8, 2.4], [3.2, 1.6], [4.6, 3.2], [6.2, 2.0], [7.6, 2.8], [9.0, 1.4], [10.5, 2.2]];
back.forEach(([x, hz], i) => out.push({ x, y: 0.3, w: 1.15, d: 1.2, h: hz, c: cols[i % 6], row: 0 }));
const front = [[0.6, 1.0], [2.5, 1.5], [4.5, 0.8], [6.7, 1.8], [8.7, 1.1], [10.5, 1.4]];
front.forEach(([x, hz], i) => out.push({ x, y: 2.65, w: 1.1, d: 1.05, h: hz, c: cols[(i + 3) % 6], row: 1 }));
out.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y)).forEach((b, i) => { b.t = 0.4 + i * 0.25; });
return out;
})();
const ISO_TREE = [[2.0, 3.3], [4.0, 3.4], [6.2, 3.3], [8.2, 3.4], [10.1, 3.5]];
function ISO_poly(k, pts, col) { k.fillStyle = col; k.beginPath(); pts.forEach((p, i) => { const q = ISO_pr(p[0], p[1], p[2]); if (i) k.lineTo(q[0], q[1]); else k.moveTo(q[0], q[1]); }); k.closePath(); k.fill(); }
function ISO_box(k, x, y, w, d, hz, col) {
const c = ISO_hex(col), ink = ISO_hex(ISO_P.ink);
ISO_poly(k, [[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, hz], [x, y + d, hz]], `rgb(${lerpC(c, ink, 0.12).join(',')})`);
ISO_poly(k, [[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, hz], [x + w, y, hz]], `rgb(${lerpC(c, ink, 0.24).join(',')})`);
ISO_poly(k, [[x, y, hz], [x + w, y, hz], [x + w, y + d, hz], [x, y + d, hz]], col);
}
CELLS[5] = (k, w, h, u) => {
const P = ISO_P, keep = 1 - resetK(u);
k.drawImage(layer('ISO_G', g => {
const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#EEEAFC'); bg.addColorStop(0.6, '#DAD3F7'); bg.addColorStop(1, '#C4BAEF');
g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
for (let i = 0; i < 40; i++) { g.fillStyle = rgba([167, 158, 226], 0.5); g.beginPath(); g.arc(hash(i * 3) * CW, hash(i * 3 + 1) * CH, 1.2, 0, TAU); g.fill(); }
ISO_poly(g, [[0, 4, 0], [12, 4, 0], [12, 4, -0.5], [0, 4, -0.5]], '#CBC3F3');
ISO_poly(g, [[12, 0, 0], [12, 4, 0], [12, 4, -0.5], [12, 0, -0.5]], '#B2A8EC');
for (let x = 0; x < 12; x++) for (let y = 0; y < 4; y++) ISO_poly(g, [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]], ['#94DFBD', '#8CDBB6', '#9DE3C4', '#86D6B0'][(x * 3 + y * 5) % 4]);
ISO_poly(g, [[0, 1.65, 0], [12, 1.65, 0], [12, 2.45, 0], [0, 2.45, 0]], P.road);
for (let x = 0.2; x < 12; x += 0.8) ISO_poly(g, [[x, 2.02, 0], [x + 0.4, 2.02, 0], [x + 0.4, 2.08, 0], [x, 2.08, 0]], P.mark);
for (const b of ISO_BLD) ISO_poly(g, [[b.x - 0.12, b.y - 0.12, 0], [b.x + b.w + 0.12, b.y - 0.12, 0], [b.x + b.w + 0.12, b.y + b.d + 0.12, 0], [b.x - 0.12, b.y + b.d + 0.12, 0]], '#F4F1FD');
g.save(); g.translate(22, 108); g.transform(0.866, 0.5, 0, 1, 0, 0);
g.font = `800 30px ${DISP}`; g.fillStyle = P.ink; g.textAlign = 'left'; g.fillText('ISOPOLIS', 0, 0);
g.font = `600 12px ${SANS}`; g.fillText('让城市自己生长', 2, 20);
g.restore();
}), 0, 0);
const grow = b => backOut(seg(u, b.t, b.t + 0.4)) * keep;
for (const b of ISO_BLD) {
const hz = b.h * grow(b); if (u < b.t - 0.05 || hz <= 0.01) continue;
ISO_poly(k, [[b.x + b.w, b.y, 0], [b.x + b.w + hz * 0.55, b.y + 0.2, 0], [b.x + b.w + hz * 0.55, b.y + b.d + 0.2, 0], [b.x + b.w, b.y + b.d, 0]], rgba([44, 41, 96], 0.13));
}
const drawRow = row => {
for (const b of ISO_BLD) {
if (b.row !== row) continue;
const hz = b.h * grow(b); if (hz <= 0.01) continue;
ISO_box(k, b.x, b.y, b.w, b.d, hz, P[b.c]);
const cap = seg(u, b.t + 0.1, b.t + 0.22) * keep;
if (cap > 0) ISO_box(k, b.x + 0.12, b.y + 0.12, b.w - 0.24, b.d - 0.24, hz + 0.12 + (1 - cap) * 0.6, P.white);
const ink = ISO_hex(P.ink);
for (let fl = 0; fl < Math.floor(hz / 0.45); fl++) for (let c2 = 0; c2 < 2; c2++) {
const on = u > 3.6 + hash(ISO_BLD.indexOf(b) * 7 + fl * 3 + c2) * 1.0 && keep > 0.5;
const y0 = b.y + 0.2 + c2 * 0.45, z0 = 0.18 + fl * 0.45;
ISO_poly(k, [[b.x + b.w, y0, z0], [b.x + b.w, y0 + 0.25, z0], [b.x + b.w, y0 + 0.25, z0 + 0.22], [b.x + b.w, y0, z0 + 0.22]], on ? P.winOn : `rgb(${lerpC(ISO_hex(P.winOff), ink, 0.1).join(',')})`);
}
}
};
drawRow(0);
for (let i = 0; i < 2; i++) {
const p = ((u / CYC) * 2 + i * 0.37) % 1, x = i ? 12.4 - p * 13 : p * 13 - 0.6, y = i ? 1.75 : 2.1;
const a = clamp(Math.min(x + 0.6, 12.4 - x) / 0.6);
if (a <= 0) continue;
k.save(); k.globalAlpha = a;
ISO_box(k, x, y, 0.6, 0.3, 0.22, i ? P.deepSky : P.coral);
ISO_box(k, x + 0.15, y + 0.03, 0.3, 0.24, 0.36, P.white);
k.restore();
}
drawRow(1);
ISO_TREE.forEach(([tx, ty], i) => {
const s = backOut(seg(u, 1.2 + i * 0.5, 1.5 + i * 0.5)) * keep; if (s <= 0.01) return;
const b = ISO_pr(tx, ty, 0), t = ISO_pr(tx, ty, 0.55 * s);
k.strokeStyle = '#C9A48F'; k.lineWidth = 2; k.beginPath(); k.moveTo(b[0], b[1]); k.lineTo(t[0], t[1]); k.stroke();
k.fillStyle = ['#7FD3A6', '#93DDB5', '#6CC79A', '#A9E6C4'][i % 4]; k.beginPath(); k.arc(t[0], t[1] - 4 * s, 8 * s, 0, TAU); k.fill();
k.fillStyle = rgba([255, 255, 255], 0.35); k.beginPath(); k.arc(t[0] - 3 * s, t[1] - 7 * s, 3 * s, 0, TAU); k.fill();
});
const da = seg(u, 4.2, 4.5) * keep;
if (da > 0) {
const A = ISO_pr(4.6 + 0.57, 0.9, 3.4), B = ISO_pr(7.6 + 0.57, 0.9, 3.0), cx = (A[0] + B[0]) / 2, cy = Math.min(A[1], B[1]) - 26;
k.save(); k.globalAlpha = da; k.strokeStyle = rgba([98, 240, 242], 0.7); k.lineWidth = 1.5; k.setLineDash([3, 3]);
k.beginPath(); k.moveTo(A[0], A[1]); k.quadraticCurveTo(cx, cy, B[0], B[1]); k.stroke(); k.setLineDash([]);
const p = (u / CYC * 4) % 1, q = 1 - p, px = q * q * A[0] + 2 * q * p * cx + p * p * B[0], py = q * q * A[1] + 2 * q * p * cy + p * p * B[1];
glow(k, px, py, 9, '98,240,242', 0.9); k.restore();
}
};
const SOFT_MAT = [
{ c: '#ff5aa6', lt: '#ffc0dc', dk: '#c2357a' },
{ c: '#b4a4be', lt: '#eee6f0', dk: '#7d6a8e' },
{ c: '#f4e8ef', lt: '#ffffff', dk: '#bdacb8' },
{ c: '#ff5aa6', lt: '#ffc0dc', dk: '#c2357a' },
];
const SOFT_LAND = [0.5, 1.0, 1.5, 2.0], SOFT_BALL = 2.8, SOFT_BASE = 156;
const SOFT_PILL = (() => {
return ['#f4e8ef', '#b4a4be', '#ff8fc4'].map(col => {
const c = document.createElement('canvas'); c.width = 56; c.height = 28; const g = c.getContext('2d');
g.scale(2, 2);
const gr = g.createLinearGradient(0, 1, 0, 13); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, '#725f6a');
rr(g, 1, 1, 26, 12, 6); g.fillStyle = gr; g.fill();
g.fillStyle = 'rgba(255,255,255,0.7)'; rr(g, 6, 2.5, 12, 3, 1.5); g.fill();
return c;
});
})();
function SOFT_spring(dt) { return dt < 0 ? 0 : 0.28 * Math.exp(-5.5 * dt) * Math.cos(16 * dt); }
CELLS[6] = (k, w, h, u) => {
const rk = resetK(u), out = rk * rk;
k.drawImage(layer('SOFT_BG', g => {
const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#f4e8ef'); gr.addColorStop(0.62, '#efe2ea'); gr.addColorStop(0.8, '#e6d2df'); gr.addColorStop(1, '#dcc6d6');
g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
const v = g.createRadialGradient(270, 90, 60, 270, 104, 320); v.addColorStop(0, 'rgba(255,255,255,0.35)'); v.addColorStop(1, 'rgba(58,30,66,0.12)');
g.fillStyle = v; g.fillRect(0, 0, CW, CH);
}), 0, 0);
for (let row = 0; row < 2; row++) for (let i = 0; i < 21; i++) {
const x = -6 + i * 27 + row * 13, base = 178 + row * 15;
let dy = 2.5 * Math.sin(TAU * u / CYC * 2 - i * 0.55 - row);
for (let j = 0; j < 5; j++) {
const L = j < 4 ? SOFT_LAND[j] : SOFT_BALL, dt = u - L; if (dt <= 0 || dt > 1.6) continue;
const lx = 150 + j * 62, d = Math.abs(x + 14 - lx);
dy -= 7 * Math.exp(-2.5 * dt) * Math.max(0, Math.cos((d - 150 * dt) / 16)) * Math.exp(-d / 220) * (1 - rk);
}
k.drawImage(SOFT_PILL[(i + row) % 3], x, base + dy, 28, 14);
}
k.font = `900 112px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
const ch = ['s', 'o', 'f', 't'], wd = ch.map(c => k.measureText(c).width), tot = wd.reduce((a, b) => a + b, 0) + 34;
let x = 270 - tot / 2;
ch.forEach((c, i) => {
const cx = x + wd[i] / 2; x += wd[i];
const L = SOFT_LAND[i], p = seg(u, L - 0.32, L);
if (p <= 0) return;
let y = SOFT_BASE - (1 - p * p) * 230 - out * 240, sx = 1, sy = 1;
if (p < 1) { sy = 1.12; sx = 0.9; } else { const a = SOFT_spring(u - L); sy = 1 - a; sx = 1 + a * 0.8; }
const air = clamp((SOFT_BASE - y) / 120);
k.fillStyle = rgba([74, 46, 78], 0.22 * (1 - air)); k.beginPath(); k.ellipse(cx, SOFT_BASE + 4, wd[i] * 0.45 * (1 - air * 0.5) * sx, 4, 0, 0, TAU); k.fill();
const M = SOFT_MAT[i];
k.save(); k.translate(cx, y); k.scale(sx, sy);
k.fillStyle = M.dk; k.fillText(c, 2.5, 3.5);
k.fillStyle = 'rgba(255,255,255,0.75)'; k.fillText(c, -1.5, -2);
const gr = k.createLinearGradient(0, -82, 0, 0); gr.addColorStop(0, M.lt); gr.addColorStop(0.45, M.c); gr.addColorStop(1, M.dk);
k.fillStyle = gr; k.fillText(c, 0, 0);
glow(k, -wd[i] * 0.18, -62, 12, '255,255,255', 0.55);
k.restore();
});
const bp = seg(u, SOFT_BALL - 0.3, SOFT_BALL);
if (bp > 0) {
const R = 14, bx = x + 18;
let by = SOFT_BASE - R - (1 - bp * bp) * 230 - out * 240, sq = bp < 1 ? -0.08 : SOFT_spring(u - SOFT_BALL) * 0.6;
const air = clamp((SOFT_BASE - R - by) / 120);
k.fillStyle = rgba([9, 16, 21], 0.25 * (1 - air)); k.beginPath(); k.ellipse(bx, SOFT_BASE + 3, R * (1 - air * 0.5), 3.5, 0, 0, TAU); k.fill();
k.save(); k.translate(bx, by + R * sq); k.scale(1 + sq, 1 - sq);
const g1 = k.createLinearGradient(0, -R, 0, R); g1.addColorStop(0, '#ffffff'); g1.addColorStop(0.42, '#bdacb8'); g1.addColorStop(0.5, '#4a2e4e'); g1.addColorStop(0.62, '#7d6a8e'); g1.addColorStop(1, '#efe2ea');
k.fillStyle = g1; k.beginPath(); k.arc(0, 0, R, 0, TAU); k.fill();
glow(k, -5, -6, 7, '255,255,255', 0.95);
k.restore();
}
const ta = seg(u, 3.2, 3.8) * (1 - rk);
if (ta > 0) {
k.save(); k.globalAlpha = ta;
k.letterSpacing = '5px'; txt(k, '柔软自有分量', 520, 30 + 8 * (1 - ta), `500 11px ${SANS}`, '#4a2e4e', 'right');
k.letterSpacing = '2.5px'; txt(k, 'SOFTNESS CARRIES WEIGHT', 520, 44 + 8 * (1 - ta), `600 7.5px ${DISP}`, '#725f6a', 'right');
k.letterSpacing = '0px'; k.restore();
}
grain(k, 0.07, 'overlay');
};
const LIQ_W = 270, LIQ_H = 104;
const LIQ_CV = (() => { const mk = () => { const c = document.createElement('canvas'); c.width = LIQ_W; c.height = LIQ_H; return c; }; return { a: mk(), b: mk(), c: mk(), s: mk() }; })();
const LIQ_LANES = [46, 112, 178, 362, 428, 494];
function LIQ_blobs(g, u) {
g.fillStyle = '#fff';
const C = (x, y, r) => { if (r > 0.3) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
const E = (x, y, rx, ry) => { if (rx > 0.3 && ry > 0.3) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); } };
for (let x = -10; x <= CW + 20; x += 26) C(x, -8 + 3 * Math.sin(TAU * u / CYC + x * 0.03), 17);
for (let x = -10; x <= CW + 20; x += 26) C(x, 218 + 3 * Math.sin(TAU * u / CYC * 2 + x * 0.02), 22);
LIQ_LANES.forEach((lx, i) => {
const l = (u / 3.2 + hash(i * 5 + 1)) % 1;
if (l < 0.4) {
const e = out3(l / 0.4), y = 12 + 28 * e, r = 5 + 8 * e;
C(lx, y, r); C(lx, (y + 4) / 2, r * 0.55);
} else if (l < 0.75) {
const p = (l - 0.4) / 0.35, y = 40 + 158 * p * p;
E(lx, y, 11 * (1 - 0.15 * p), 12 * (1 + 0.35 * p));
const q = Math.max(0, p - 0.12), y2 = 30 + 160 * q * q; if (p > 0.08) C(lx + 1, y2, 4.5);
C(lx, 12 * (1 - p), 7 * (1 - clamp(p * 2)) + 3 * Math.sin(Math.PI * clamp(p * 3)));
} else {
const p = (l - 0.75) / 0.25, s = Math.sin(Math.PI * p);
E(lx, 196, 13 + 16 * p, 10 * (1 - 0.5 * p) + 2);
C(lx - 22 * p, 188 - 16 * s, 4 * (1 - p)); C(lx + 22 * p, 188 - 16 * s, 4 * (1 - p));
}
});
}
CELLS[7] = (k, w, h, u) => {
const { a, b, c } = LIQ_CV;
k.drawImage(layer('LIQ_BG', g => {
const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#12051a'); gr.addColorStop(0.6, '#2a0b30'); gr.addColorStop(1, '#34103c');
g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
const sp = g.createRadialGradient(270, 110, 10, 270, 110, 220); sp.addColorStop(0, 'rgba(158,41,107,0.35)'); sp.addColorStop(1, 'rgba(158,41,107,0)');
g.fillStyle = sp; g.fillRect(0, 0, CW, CH);
}), 0, 0);
const ga = a.getContext('2d');
const gs = LIQ_CV.s.getContext('2d');
gs.save(); gs.fillStyle = '#000'; gs.fillRect(0, 0, LIQ_W, LIQ_H); gs.scale(LIQ_W / CW, LIQ_H / CH); LIQ_blobs(gs, u); gs.restore();
ga.save(); ga.globalCompositeOperation = 'source-over'; ga.filter = 'none'; ga.fillStyle = '#000'; ga.fillRect(0, 0, LIQ_W, LIQ_H);
ga.filter = 'blur(4px)'; ga.drawImage(LIQ_CV.s, 0, 0); ga.restore(); ga.filter = 'none';
const gb = b.getContext('2d');
gb.save(); gb.globalCompositeOperation = 'source-over'; gb.filter = 'contrast(24)'; gb.drawImage(a, 0, 0); gb.restore(); gb.filter = 'none';
const gc = c.getContext('2d');
gc.save(); gc.globalCompositeOperation = 'source-over'; gc.drawImage(b, 0, 0);
gc.globalCompositeOperation = 'difference'; gc.drawImage(b, 1.5, 1.5);
gc.globalCompositeOperation = 'multiply'; gc.drawImage(b, 0, 0); gc.restore();
gb.save(); gb.globalCompositeOperation = 'multiply';
const gr = gb.createLinearGradient(0, 0, LIQ_W, LIQ_H); gr.addColorStop(0, '#FF5C0F'); gr.addColorStop(0.5, '#FF1A70'); gr.addColorStop(1, '#8F1FFF');
gb.fillStyle = gr; gb.fillRect(0, 0, LIQ_W, LIQ_H); gb.restore();
k.save(); k.imageSmoothingEnabled = true;
k.globalCompositeOperation = 'lighter'; k.drawImage(b, 0, 0, CW, CH);
k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.7; k.drawImage(c, 0, 0, CW, CH);
k.restore();
k.save();
k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.font = `italic 900 60px ${SERIF}`;
k.fillStyle = 'rgba(120,10,60,0.6)'; k.fillText('drop.', 272, 118);
const tg = k.createLinearGradient(220, 70, 330, 120); tg.addColorStop(0, '#FFBD4D'); tg.addColorStop(0.5, '#ff1f73'); tg.addColorStop(1, '#c061ff');
k.fillStyle = tg; k.fillText('drop.', 270, 115);
k.globalAlpha = 0.55; k.fillStyle = '#fff7f0'; k.font = `italic 900 60px ${SERIF}`; k.save(); k.beginPath(); k.rect(0, 60, CW, 22); k.clip(); k.fillText('drop.', 269, 114); k.restore();
k.restore();
k.letterSpacing = '5px'; txt(k, '万物始于一滴', 272, 142, `600 13px ${SERIF}`, '#ffe8f0', 'center');
k.letterSpacing = '2px'; txt(k, 'EVERYTHING BEGINS AS A DROP', 271, 158, `600 7.5px ${DISP}`, 'rgba(255,200,224,0.75)', 'center');
k.letterSpacing = '0px';
};
const AUR_LOW = (() => { const c = document.createElement('canvas'); c.width = 68; c.height = 26; return c; })();
const AUR_LOW2 = (() => { const c = document.createElement('canvas'); c.width = 34; c.height = 13; return c; })();
const AUR_SC = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; })();
const AUR_BLOBS = [
{ c: '112,80,255', x: 120, y: 60, r: 190, ax: 60, ay: 22, p: 0 },
{ c: '47,70,242', x: 330, y: 150, r: 200, ax: 70, ay: 20, p: 1.7 },
{ c: '52,207,240', x: 470, y: 50, r: 150, ax: 50, ay: 25, p: 3.1 },
{ c: '182,83,240', x: 250, y: 200, r: 160, ax: 80, ay: 18, p: 4.4 },
{ c: '51,32,168', x: 40, y: 190, r: 170, ax: 40, ay: 20, p: 5.6 },
];
function AUR_card(g, x, y, wd, ht, r) {
g.save(); rr(g, x, y, wd, ht, r); g.clip();
g.imageSmoothingEnabled = true;
g.drawImage(AUR_LOW2, -CW * 0.04 + 6, -CH * 0.04 + 4, CW * 1.08, CH * 1.08);
g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, y, wd, ht);
const hl = g.createLinearGradient(0, y, 0, y + ht); hl.addColorStop(0, 'rgba(255,255,255,0.18)'); hl.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(x, y, wd, ht);
g.restore();
g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; rr(g, x + 0.5, y + 0.5, wd - 1, ht - 1, r); g.stroke();
g.strokeStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(x + r, y + 1); g.lineTo(x + wd - r, y + 1); g.stroke();
}
CELLS[8] = (k, w, h, u) => {
const ph = TAU * u / CYC, f = fadeIn(u);
const gl = AUR_LOW.getContext('2d');
gl.save(); gl.globalCompositeOperation = 'source-over'; gl.fillStyle = '#040312'; gl.fillRect(0, 0, 68, 26);
gl.scale(68 / CW, 26 / CH); gl.globalCompositeOperation = 'screen';
for (const B of AUR_BLOBS) {
const bx = B.x + B.ax * Math.sin(ph + B.p), by = B.y + B.ay * Math.sin(ph + B.p * 1.7 + 1);
const gr = gl.createRadialGradient(bx, by, 0, bx, by, B.r); gr.addColorStop(0, `rgba(${B.c},0.85)`); gr.addColorStop(0.55, `rgba(${B.c},0.35)`); gr.addColorStop(1, `rgba(${B.c},0)`);
gl.fillStyle = gr; gl.fillRect(bx - B.r, by - B.r, B.r * 2, B.r * 2);
}
gl.restore();
const g2 = AUR_LOW2.getContext('2d'); g2.imageSmoothingEnabled = true; g2.drawImage(AUR_LOW, 0, 0, 34, 13);
const g = AUR_SC.getContext('2d');
g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
g.drawImage(AUR_LOW, 0, 0, CW, CH);
g.globalAlpha = 0.92 * f;
g.letterSpacing = '1px'; txt(g, 'Aurora', 24, 92, `300 32px ${DISP}`, '#FFFFFF');
g.letterSpacing = '2px'; txt(g, '— think in light', 26, 112, `300 10px ${DISP}`, '#C9D2FF');
g.letterSpacing = '4px'; txt(g, '思考，自有光', 26, 138, `300 13px ${SANS}`, '#E9E4FF');
g.letterSpacing = '0px'; g.globalAlpha = 1;
const fa = 2.5 * Math.sin(ph * 2), fb = 2.5 * Math.sin(ph * 2 + 1.6);
AUR_card(g, 214, 22 + fa, 200, 86, 16);
const line = (s, x, y, t, fnt, col, al = 'left') => { const a = seg(u, t, t + 0.6) * f; if (a <= 0) return; g.globalAlpha = a; txt(g, s, x, y + 8 * (1 - Math.sin(a * Math.PI / 2)), fnt, col, al); g.globalAlpha = 1; };
const ua = seg(u, 0.6, 1.2) * f;
if (ua > 0) { g.globalAlpha = ua; g.fillStyle = 'rgba(154,124,255,0.45)'; rr(g, 270, 32 + fa + 8 * (1 - ua), 134, 18, 9); g.fill(); g.globalAlpha = 1; }
line('帮我安排一个慢悠悠的周日。', 398, 45 + fa, 0.6, `500 9.5px ${SANS}`, '#FFFFFF', 'right');
line('十点，慢慢吃早餐。', 228, 68 + fa, 1.3, `400 9px ${SANS}`, 'rgba(233,228,255,0.9)');
line('四点，去湖边走一走，', 228, 82 + fa, 2.0, `400 9px ${SANS}`, 'rgba(233,228,255,0.9)');
line('正好赶上光变成金色。', 228, 96 + fa, 2.7, `400 9px ${SANS}`, 'rgba(233,228,255,0.9)');
AUR_card(g, 300, 122 + fb, 216, 66, 18);
txt(g, '专注', 316, 146 + fb, `500 11px ${SANS}`, '#FFFFFF');
txt(g, '仅家人可以联系你', 316, 162 + fb, `400 8px ${SANS}`, 'rgba(201,210,255,0.85)');
const on = inOut3(seg(u, 3.4, 4.0)) * f;
rr(g, 462, 134 + fb, 40, 20, 10);
const tg = g.createLinearGradient(462, 0, 502, 0); tg.addColorStop(0, '#5B7CFF'); tg.addColorStop(1, '#43D3F2');
g.fillStyle = 'rgba(255,255,255,0.15)'; g.fill(); g.globalAlpha = on; g.fillStyle = tg; g.fill(); g.globalAlpha = 1;
g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(472 + 20 * on, 144 + fb, 8, 0, TAU); g.fill();
for (let i = 0; i < 18; i++) {
const hh = 3 + 7 * (0.5 + 0.5 * Math.sin(ph * 4 + i * 0.7)) * (0.5 + 0.5 * Math.sin(ph * 2 - i * 0.31));
g.fillStyle = `rgba(${i < 9 ? '154,124,255' : '67,211,242'},0.85)`; rr(g, 316 + i * 7, 176 + fb - hh / 2, 3, hh, 1.5); g.fill();
}
txt(g, '聆听中', 446, 180 + fb, `400 8px ${SANS}`, 'rgba(233,228,255,0.8)');
g.restore();
k.drawImage(AUR_SC, 0, 0);
const lx = 270 + 220 * Math.sin(ph), ly = 108 + 10 * Math.sin(ph * 2), R = 30, mag = 1.35;
k.save(); k.beginPath(); k.arc(lx, ly, R, 0, TAU); k.clip();
k.translate(lx, ly); k.scale(mag, mag); k.translate(-lx, -ly); k.drawImage(AUR_SC, 0, 0);
k.restore();
k.save(); k.lineWidth = 1.5;
k.strokeStyle = 'rgba(67,211,242,0.7)'; k.beginPath(); k.arc(lx - 0.8, ly, R - 0.8, 0, TAU); k.stroke();
k.strokeStyle = 'rgba(224,123,216,0.7)'; k.beginPath(); k.arc(lx + 0.8, ly, R - 0.8, 0, TAU); k.stroke();
k.strokeStyle = 'rgba(255,255,255,0.9)'; k.lineWidth = 2; k.beginPath(); k.arc(lx, ly, R - 4, Math.PI * 1.1, Math.PI * 1.45); k.stroke();
k.restore();
grain(k, 0.04, 'overlay');
};
const HUD_C = { ink: '#020A0D', cya: '#00E5FF', dim: '#0B7C8C', deep: '#0E3A42', hot: '#E8FEFF', mag: '#FF2A8A', dot: '#FF5A4E' };
const HUD_LOCK = 3.8;
const HUD_BLIPS = [[118, 0.62], [205, 0.41], [262, 0.78], [331, 0.55]];
const HUD_LOG = [[0.4, 'OPTIC CORE v4.2.1', 'OK'], [0.75, 'CRYO FPA 4096² · 77K', 'OK'], [1.1, 'GYRO ALIGN Δ0.0003°', 'OK'], [1.98, '> SEARCH MODE ENGAGED', ''], [2.6, '! SIGNAL · BRG 041°', ''], [3.9, '■ TGT-03 LOCKED', '']];
const HUD_DATA = [['AZM', 41.27, 2, '°'], ['ELV', 18.04, 2, '°'], ['ALT', 512.08, 2, 'KM'], ['RNG', 296.4, 1, 'KM'], ['SNR', 32.6, 1, 'dB']];
const HUD_LAND = (() => {
const a = [];
for (let i = 0; i < 520; i++) { const lat = Math.asin(2 * hash(i * 3 + 501) - 1) * 180 / Math.PI, lon = hash(i * 3 + 502) * 360 - 180; if (fbm2(lon / 40 + 9, lat / 30 + 4, 3) > 0.52) a.push([lat, lon]); }
for (let i = 0; i < 70; i++) a.push([22 + hash(i + 901) * 18, 108 + hash(i + 951) * 14]);
return a;
})();
CELLS[9] = (k, w, h, u) => {
const C = HUD_C, F = fadeIn(u), lock = u >= HUD_LOCK, AC = lock ? C.mag : C.cya, D2R = Math.PI / 180;
const ga = a => { k.globalAlpha = clamp(a) * F; };
const pr = (a, d = 0.5) => out3(seg(u, a, a + d));
k.globalAlpha = 1; k.fillStyle = C.ink; k.fillRect(0, 0, CW, CH);
ga(seg(u, 1.0, 1.6));
k.drawImage(layer('HUD_hex', g => {
g.strokeStyle = C.deep; g.lineWidth = 0.7; g.beginPath();
const r = 9, dx = r * 1.5, dy = r * Math.sqrt(3);
for (let i = -1; i < CW / dx + 1; i++) for (let j = -1; j < CH / dy + 1; j++) {
const cx = i * dx, cy = j * dy + (i % 2 ? dy / 2 : 0);
for (let q = 0; q <= 6; q++) { const a = q * Math.PI / 3, px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); q ? g.lineTo(px, py) : g.moveTo(px, py); }
}
g.stroke();
const v = g.createRadialGradient(270, 104, 60, 270, 104, 320); v.addColorStop(0, 'rgba(2,10,13,0)'); v.addColorStop(1, 'rgba(2,10,13,0.85)');
g.fillStyle = v; g.fillRect(0, 0, CW, CH);
}), 0, 0);
const pf = pr(0.12, 0.4);
if (pf > 0) {
ga(1); k.strokeStyle = AC; k.lineWidth = 1.2; k.beginPath();
const L = 18 * pf;
for (const [x, y, sx, sy] of [[5, 5, 1, 1], [CW - 5, 5, -1, 1], [CW - 5, CH - 5, -1, -1], [5, CH - 5, 1, -1]]) { k.moveTo(x + sx * L, y); k.lineTo(x, y); k.lineTo(x, y + sy * L); }
k.stroke();
k.strokeStyle = C.dim; k.lineWidth = 0.8; k.beginPath();
k.moveTo(152, 104 - 90 * pf); k.lineTo(152, 104 + 90 * pf); k.moveTo(388, 104 - 90 * pf); k.lineTo(388, 104 + 90 * pf); k.stroke();
}
const RX = 64, RY = 62, RR = 42, prd = pr(0.55, 0.6);
if (prd > 0) {
ga(1); k.strokeStyle = C.dim; k.lineWidth = 0.8;
for (const r0 of [RR, RR * 0.66, RR * 0.33]) { k.beginPath(); k.arc(RX, RY, r0, -Math.PI / 2, -Math.PI / 2 + TAU * prd); k.stroke(); }
k.beginPath(); k.moveTo(RX - RR * prd, RY); k.lineTo(RX + RR * prd, RY); k.moveTo(RX, RY - RR * prd); k.lineTo(RX, RY + RR * prd); k.stroke();
k.strokeStyle = AC; k.lineWidth = 1; k.beginPath();
for (let i = 0; i < 36 * prd; i++) { const a = i * 10 * D2R, l = i % 9 === 0 ? 5 : 2.5; k.moveTo(RX + Math.cos(a) * RR, RY + Math.sin(a) * RR); k.lineTo(RX + Math.cos(a) * (RR + l), RY + Math.sin(a) * (RR + l)); }
k.stroke();
const th = TAU * u / 1.6 + (52 - 90) * D2R, col = lock ? '255,42,138' : '0,229,255';
ga(prd);
const cg = k.createConicGradient(th - 1.1, RX, RY);
cg.addColorStop(0, `rgba(${col},0)`); cg.addColorStop(1.1 / TAU, `rgba(${col},0.5)`); cg.addColorStop(1.1 / TAU + 0.002, `rgba(${col},0)`); cg.addColorStop(1, `rgba(${col},0)`);
k.fillStyle = cg; k.beginPath(); k.moveTo(RX, RY); k.arc(RX, RY, RR, th - 1.1, th); k.closePath(); k.fill();
k.strokeStyle = AC; k.lineWidth = 1.2; k.beginPath(); k.moveTo(RX, RY); k.lineTo(RX + Math.cos(th) * RR, RY + Math.sin(th) * RR); k.stroke();
for (const [brg, r0] of HUD_BLIPS) {
const a = (brg - 90) * D2R; let d = (th - a) % TAU; if (d < 0) d += TAU; const b = Math.exp(-d * 1.2);
ga(prd * (0.2 + 0.8 * b)); k.fillStyle = brg === 331 && u > 2.6 ? C.dot : AC;
k.beginPath(); k.arc(RX + Math.cos(a) * RR * r0, RY + Math.sin(a) * RR * r0, 1.6 + b, 0, TAU); k.fill();
}
ga(prd); txt(k, 'RADAR · 雷达扫描', 14, 122, `600 8px ${SANS}`, C.cya);
}
const psp = pr(1.6, 0.8);
if (psp > 0) {
ga(1); k.strokeStyle = C.deep; k.lineWidth = 0.8; k.strokeRect(14, 132, 126, 30);
k.strokeStyle = AC; k.lineWidth = 1.1; k.beginPath();
const n = Math.floor(40 * psp);
for (let i = 0; i <= n; i++) { const x = 14 + i * 126 / 40, y = 158 - 22 * fbm2(i * 0.35 + 3, 1.5, 3); i ? k.lineTo(x, y) : k.moveTo(x, y); }
k.stroke();
}
const psb = pr(1.9, 0.4);
if (psb > 0) {
ga(psb); txt(k, '信号分析 SIGNAL', 14, 176, `600 8px ${SANS}`, C.cya);
const fq = Math.floor(u * 10);
for (let i = 0; i < 18; i++) {
const hit = i > 9 && i < 13 && u > 2.6, v = clamp(0.2 + 0.8 * hash(i * 13 + fq * 7) * (hit ? 1.25 : 0.7));
k.fillStyle = hit ? C.hot : C.dim; k.fillRect(14 + i * 7, 200 - 18 * v, 5, 18 * v);
}
}
const GX = 270, GY = 106, GR = 80, tilt = 24 * D2R, ct = Math.cos(tilt), st = Math.sin(tilt);
const rot = TAU * u / CYC, por = pr(0.4, 0.5);
if (por > 0) {
ga(1); k.strokeStyle = AC; k.lineWidth = 1.1;
for (let q = 0; q < 4; q++) { k.beginPath(); k.arc(GX, GY, 97, rot + q * Math.PI / 2, rot + q * Math.PI / 2 + 1.1 * por); k.stroke(); }
k.strokeStyle = C.dim; k.lineWidth = 0.8; k.beginPath();
const nt = Math.floor(72 * pr(0.55, 0.5));
for (let i = 0; i < nt; i++) { const a = -rot + i * 5 * D2R, l = i % 6 === 0 ? 5 : 2; k.moveTo(GX + Math.cos(a) * 90, GY + Math.sin(a) * 90); k.lineTo(GX + Math.cos(a) * (90 - l), GY + Math.sin(a) * (90 - l)); }
k.stroke();
}
const lon0 = 121.48 - 360 * (1 - out3(seg(u, 0, 3.4)));
const pj = (lat, lon) => { const a = lat * D2R, b = (lon - lon0) * D2R, ca = Math.cos(a); const x = ca * Math.sin(b), y = Math.sin(a), z = ca * Math.cos(b); return [GX + GR * x, GY - GR * (y * ct - z * st), y * st + z * ct]; };
const pg = pr(0.9, 0.7);
if (pg > 0) {
ga(pg); glow(k, GX, GY, 110, lock ? '255,42,138' : '0,229,255', 0.1);
const lines = [], nm = Math.ceil(12 * pg);
for (let m = 0; m < nm; m++) { const pts = []; for (let la = -90; la <= 90; la += 6) pts.push(pj(la, m * 30)); lines.push(pts); }
for (let la = -60; la <= 60; la += 30) if (pg > 0.3 + (la + 60) / 300) { const pts = []; for (let lo = 0; lo <= 360; lo += 6) pts.push(pj(la, lo)); lines.push(pts); }
for (const pass of [0, 1]) {
k.beginPath();
for (const pts of lines) for (let i = 1; i < pts.length; i++) { const p0 = pts[i - 1], p1 = pts[i]; if ((p0[2] > 0 && p1[2] > 0) === (pass === 1)) { k.moveTo(p0[0], p0[1]); k.lineTo(p1[0], p1[1]); } }
if (pass === 0) { ga(0.22 * pg); k.strokeStyle = C.dim; k.lineWidth = 0.7; k.stroke(); }
else { ga(0.22 * pg); k.strokeStyle = AC; k.lineWidth = 2.6; k.stroke(); ga(0.85 * pg); k.lineWidth = 0.8; k.stroke(); }
}
ga(0.9 * pg); k.strokeStyle = AC; k.lineWidth = 1; k.beginPath(); k.arc(GX, GY, GR, 0, TAU); k.stroke();
ga(0.75 * pg); k.fillStyle = AC; k.beginPath();
for (const [la, lo] of HUD_LAND) { const p = pj(la, lo); if (p[2] > 0.05) k.rect(p[0] - 0.6, p[1] - 0.6, 1.2, 1.2); }
k.fill();
}
const T = pj(31.23, 121.48), tx = T[0], ty = T[1];
if (u > 2.6 && T[2] > 0) {
const on = lock || Math.floor((u - 2.6) * 8) % 2 === 0;
ga(1); glow(k, tx, ty, 14, '255,90,78', on ? 0.6 : 0.25);
if (on) { k.fillStyle = C.dot; k.beginPath(); k.arc(tx, ty, 2.6, 0, TAU); k.fill(); }
}
for (const [t0, la, lo, lab] of [[2.4, 24.5, 112.5, 'CND-01 0.231'], [2.9, 38.5, 128.5, 'CND-02 0.418']]) {
if (u < t0) continue;
const p = pj(la, lo), age = u - t0;
if (age < 0.5) {
const s = 1.4 - 0.4 * out3(clamp(age / 0.15));
ga(Math.floor(age * 20) % 2 ? 0.6 : 1); k.strokeStyle = C.cya; k.lineWidth = 1; k.beginPath();
for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const cx = p[0] + sx * 9 * s, cy = p[1] + sy * 9 * s; k.moveTo(cx - sx * 4, cy); k.lineTo(cx, cy); k.lineTo(cx, cy - sy * 4); }
k.stroke(); txt(k, lab, p[0] + 13, p[1] - 9, `600 7.5px ${MONO}`, C.cya);
} else if (age < 1.1) {
ga(0.6 * (1 - (age - 0.5) / 0.6)); k.strokeStyle = C.dim; k.lineWidth = 1; k.beginPath();
k.moveTo(p[0] - 5, p[1] - 5); k.lineTo(p[0] + 5, p[1] + 5); k.moveTo(p[0] + 5, p[1] - 5); k.lineTo(p[0] - 5, p[1] + 5); k.stroke();
}
}
if (u >= 3.0) {
const HS = 22, cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], cc = [[8, 8], [CW - 8, 8], [CW - 8, CH - 8], [8, CH - 8]];
let hs, jx = 0, jy = 0, e = 1;
if (u < 3.25) { e = out3(seg(u, 3.0, 3.25)); hs = HS * 1.4; }
else if (u < 3.55) { hs = HS * 1.4; const f = Math.floor(u * 15); jx = (hash(f * 3 + 1) - 0.5) * 8; jy = (hash(f * 3 + 2) - 0.5) * 8; }
else if (u < HUD_LOCK) { const q = 1 - Math.pow(2, -10 * seg(u, 3.55, HUD_LOCK)); hs = HS * mix(1.4, 1.0, q); }
else hs = HS * mix(1.0, 0.62, out3(seg(u, HUD_LOCK, HUD_LOCK + 0.2)));
const col = lock ? C.mag : C.cya, arm = 7;
for (const [lw, a] of [[3.4, 0.25], [1.4, 1]]) {
ga(a); k.strokeStyle = col; k.lineWidth = lw; k.beginPath();
cs.forEach(([sx, sy], i) => { const px = mix(cc[i][0], tx + jx + sx * hs, e), py = mix(cc[i][1], ty + jy + sy * hs, e); k.moveTo(px - sx * arm, py); k.lineTo(px, py); k.lineTo(px, py - sy * arm); });
k.stroke();
}
if (u >= 3.25 && u < HUD_LOCK) {
const q = seg(u, 3.25, HUD_LOCK); ga(0.8); k.strokeStyle = C.cya; k.lineWidth = 1.2;
k.beginPath(); k.arc(tx, ty, 11, -Math.PI / 2, -Math.PI / 2 + TAU * q * q); k.stroke();
txt(k, `LOCK ${Math.round(q * q * 100)}%`, tx, ty + hs + 12, `600 7.5px ${MONO}`, C.cya, 'center');
}
if (lock) {
const d = u - HUD_LOCK, sp = d * 1.4;
ga(out3(clamp(d / 0.4))); k.strokeStyle = C.mag; k.lineWidth = 1.5;
for (let q = 0; q < 4; q++) { k.beginPath(); k.arc(tx, ty, 9, sp + q * Math.PI / 2, sp + q * Math.PI / 2 + 0.9); k.stroke(); }
if (d < 0.25) { const z = out3(d / 0.25); ga(0.9 * (1 - z)); k.strokeStyle = C.hot; k.lineWidth = 2; k.strokeRect(tx - 25 - 35 * z, ty - 25 - 35 * z, 50 + 70 * z, 50 + 70 * z); }
for (const p0 of [HUD_LOCK, 4.3, 4.8]) { const dd = u - p0; if (dd < 0 || dd > 0.7) continue; const z = out3(dd / 0.7); ga((1 - z) * 0.9); k.strokeStyle = C.mag; k.lineWidth = 1.5; k.beginPath(); k.arc(tx, ty, 18 + z * 90, 0, TAU); k.stroke(); }
const pl = out3(seg(u, 4.0, 4.3));
if (pl > 0) { ga(1); k.strokeStyle = C.mag; k.lineWidth = 1; k.beginPath(); k.moveTo(tx + 14, ty - 14); k.lineTo(tx + 14 + 30 * pl, ty - 44 * pl); k.lineTo(tx + 14 + 64 * pl, ty - 44 * pl); k.stroke(); ga(pl); txt(k, 'TGT-03', tx + 46, ty - 47, `700 8px ${MONO}`, C.hot); }
if (d < 0.3) { ga(0.35 * Math.exp(-d * 14)); k.fillStyle = C.hot; k.fillRect(0, 0, CW, CH); }
}
}
const RXp = 396;
ga(pr(1.15, 0.3)); txt(k, '隼眼-9 · 轨道光学系统', RXp, 19, `600 9px ${SANS}`, AC);
k.fillStyle = C.dim; k.fillRect(RXp, 24, 136 * pr(1.15, 0.5), 0.8);
let lastI = -1;
HUD_LOG.forEach(([t0], i) => { if (u >= t0) lastI = i; });
HUD_LOG.forEach(([t0, s, ok], i) => {
if (u < t0) return;
const n = Math.min(s.length, Math.floor((u - t0) * 45)), y = 36 + i * 10;
ga(1); txt(k, s.slice(0, n), RXp, y, `500 7.5px ${MONO}`, i === 5 ? C.mag : i >= 3 ? C.hot : C.cya);
if (n === s.length && ok) txt(k, ok, 532, y, `700 7.5px ${MONO}`, C.cya, 'right');
if (i === lastI && Math.floor(u * 4) % 2 === 0) { k.font = `500 7.5px ${MONO}`; const x = RXp + k.measureText(s.slice(0, n)).width + 1; k.fillStyle = AC; k.fillRect(x, y - 6, 4, 7); }
});
HUD_DATA.forEach(([lab, v, dp, unit], i) => {
const t0 = 1.2 + i * 0.25; if (u < t0 - 0.3) return;
const y = 104 + i * 11, rolling = u >= t0 && u < t0 + 4 / 30;
ga(seg(u, t0 - 0.3, t0 - 0.1)); txt(k, lab, RXp, y, `600 7.5px ${MONO}`, C.dim);
let s;
if (u < t0) s = '---.--';
else if (rolling) s = (hash(Math.floor(u * 30) * 7 + i) * 999).toFixed(dp);
else s = (v + (lab === 'ALT' ? 0.02 * Math.sin(u * 3) : 0)).toFixed(dp);
txt(k, s + ' ' + unit, 532, y, `600 8px ${MONO}`, rolling ? C.hot : AC, 'right');
});
if (!lock) {
if (u > 1.98) { ga(Math.floor(u * 3) % 2 ? 0.45 : 1); txt(k, '扫描中 · SCANNING', RXp, 178, `600 9px ${SANS}`, C.cya); }
} else {
const e = out3(seg(u, HUD_LOCK, HUD_LOCK + 0.15));
ga(e); txt(k, 'TARGET LOCKED', RXp, 162, `800 10px ${DISP}`, C.hot);
ga(0.55 * e); txt(k, '目标锁定', RXp - 1.5, 186, `900 22px ${SANS}`, C.cya); txt(k, '目标锁定', RXp + 1.5, 186, `900 22px ${SANS}`, C.hot);
ga(e); txt(k, '目标锁定', RXp, 186, `900 22px ${SANS}`, C.mag);
if (u > 4.2) { const s = 'N31°14′ E121°29′', n = Math.min(s.length, Math.floor((u - 4.2) * 30)); ga(1); txt(k, s.slice(0, n), RXp, 200, `600 8.5px ${MONO}`, C.hot); }
}
k.globalAlpha = 1;
k.drawImage(layer('HUD_scan', g => { g.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < CH; y += 3) g.fillRect(0, y, CW, 1); }), 0, 0);
};
const SYN_SKY = [[0, '#060212'], [0.45, '#1A063D'], [0.8, '#4D0D66'], [1, '#751266']];
const SYN_SUN = ['#fff59e', '#ffdb5c', '#ff9e38', '#ff6647', '#ff3d8f'];
const SYN_HZ = 122, SYN_VX = 270;
const SYN_GLITCH = [0.37, 2.47, 4.6];
const SYN_STRIKE = [1, 0.15, 1, 1, 0.08, 0.5, 0.85, 1];
function SYN_palm(k, x, yb, S, side, a) {
if (a <= 0) return;
k.save(); k.globalAlpha = a; k.translate(x, yb); k.scale(S / 40, S / 40); k.lineCap = 'round';
const tx = -side * 14, ty = -120;
for (const [col, extra] of [['rgba(255,60,185,0.85)', 3], ['#0a0118', 0]]) {
k.strokeStyle = col; k.lineWidth = 7 + extra; k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(side * 8, -60, tx, ty); k.stroke();
k.lineWidth = 4 + extra;
for (let i = 0; i < 7; i++) {
const a0 = -Math.PI + i * Math.PI / 6, L = 42 + 10 * Math.sin(i * 1.7);
k.beginPath(); k.moveTo(tx, ty); k.quadraticCurveTo(tx + Math.cos(a0) * L * 0.6, ty + Math.sin(a0) * L * 0.6 - 12, tx + Math.cos(a0) * L, ty + Math.sin(a0) * L * 0.5 + 20); k.stroke();
}
}
k.restore();
}
function SYN_title(k, u, a) {
if (u < 1.2 || a <= 0) return;
const ps = seg(u, 1.2, 1.33), s = ps < 1 ? mix(2.1, 1, out3(ps)) : 1 + 0.03 * Math.exp(-(u - 1.33) * 10) * Math.sin((u - 1.33) * 40);
const T = 'NEON DRIVE';
k.save(); k.globalAlpha = a * clamp(ps * 3); k.translate(270, 68); k.scale(s, s); k.transform(1, 0, -0.22, 1, 0, 0);
k.font = `italic 900 44px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
k.fillStyle = 'rgba(255,0,60,0.55)'; k.fillText(T, -2.5, 0); k.fillStyle = 'rgba(0,220,255,0.55)'; k.fillText(T, 2.5, 0);
k.strokeStyle = 'rgba(255,0,176,0.3)'; k.lineWidth = 14; k.strokeText(T, 0, 0);
k.strokeStyle = '#ff49d6'; k.lineWidth = 9; k.strokeText(T, 0, 0);
k.strokeStyle = '#0a0014'; k.lineWidth = 6; k.strokeText(T, 0, 0);
const rim = k.createLinearGradient(0, -20, 0, 20);
[[0, '#ffffff'], [0.22, '#8ea4dc'], [0.47, '#ffffff'], [0.53, '#3a1830'], [0.78, '#ffab66'], [1, '#fff4e0']].forEach(([o, c]) => rim.addColorStop(o, c));
k.strokeStyle = rim; k.lineWidth = 2.4; k.strokeText(T, 0, 0);
const fill = k.createLinearGradient(0, -17, 0, 17);
[[0, '#0b1a4d'], [0.12, '#1d4fae'], [0.3, '#5fb8ff'], [0.44, '#d8f6ff'], [0.494, '#ffffff'], [0.506, '#2b0a26'], [0.56, '#5a1438'], [0.7, '#c2452f'], [0.84, '#ff9a3c'], [0.94, '#ffd98a'], [1, '#fff6dc']].forEach(([o, c]) => fill.addColorStop(o, c));
k.fillStyle = fill; k.fillText(T, 0, 0);
const gp = seg(u, 1.8, 2.4);
if (gp > 0 && gp < 1) {
const gx = mix(-180, 180, gp), gg = k.createLinearGradient(gx - 24, 0, gx + 24, 0);
gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.95)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = gg; k.fillText(T, 0, 0);
}
k.restore();
const sk = Math.max(0, 1 - Math.abs(gp - 0.8) / 0.12);
if (sk > 0) {
k.save(); k.globalAlpha = a * sk; k.translate(mix(90, 450, 0.8) - 6, 50); k.fillStyle = '#ffffff';
k.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.6 : 13 * sk, an = i * Math.PI / 4; i ? k.lineTo(Math.cos(an) * r, Math.sin(an) * r) : k.moveTo(r, 0); } k.closePath(); k.fill(); k.restore();
}
const pm = seg(u, 2.6, 3.4);
if (pm > 0) {
let fl = 1; if (u < 3.4) fl = 0.6; else { const i = Math.floor((u - 3.4) * 30); if (i < 8) fl = SYN_STRIKE[i]; }
k.save(); k.globalAlpha = a * fl; k.translate(378, 106); k.rotate(-0.12);
k.font = `italic 700 30px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
const tw = k.measureText('Midnight').width;
k.beginPath(); k.rect(-tw / 2 - 8, -30, (tw + 16) * pm, 60); k.clip();
k.strokeStyle = 'rgba(255,20,170,0.35)'; k.lineWidth = 8; k.strokeText('Midnight', 0, 0);
k.strokeStyle = '#ff3dcf'; k.lineWidth = 2.6; k.strokeText('Midnight', 0, 0);
k.fillStyle = '#fff0fb'; k.fillText('Midnight', 0, 0);
k.restore();
}
}
CELLS[10] = (k, w, h, u) => {
const HZ = SYN_HZ, VX = SYN_VX, F = fadeIn(u);
k.globalAlpha = 1; k.fillStyle = '#060212'; k.fillRect(0, 0, CW, CH);
k.drawImage(layer('SYN_sky', g => {
const sg = g.createLinearGradient(0, 0, 0, HZ); SYN_SKY.forEach(([o, c]) => sg.addColorStop(o, c));
g.fillStyle = sg; g.fillRect(0, 0, CW, HZ);
for (let i = 0; i < 90; i++) { const big = hash(i + 5) > 0.85 ? 1.6 : 1; g.fillStyle = `rgba(242,230,255,${0.25 + 0.6 * hash(i + 77)})`; g.fillRect(hash(i * 2 + 31) * CW, hash(i * 2 + 32) * (HZ - 30), big, big); }
const fg = g.createLinearGradient(0, HZ, 0, CH); fg.addColorStop(0, '#2a0838'); fg.addColorStop(0.25, '#170326'); fg.addColorStop(1, '#05000D');
g.fillStyle = fg; g.fillRect(0, HZ, CW, CH - HZ);
}), 0, 0);
for (let i = 0; i < 8; i++) { const a = 0.5 + 0.5 * Math.sin(TAU * u / CYC * (2 + i % 3) + i * 1.3); k.fillStyle = `rgba(255,240,255,${a})`; k.fillRect(hash(i + 300) * CW, hash(i + 340) * 70, 1.8, 1.8); }
const SX = VX, SY = 92, SR = 58;
glow(k, SX, SY, 130, '255,71,133', 0.35);
k.save(); k.beginPath(); k.rect(0, 0, CW, HZ); k.clip();
const sunG = k.createLinearGradient(0, SY - SR, 0, SY + SR); SYN_SUN.forEach((c, i) => sunG.addColorStop(i / 4, c));
k.fillStyle = sunG; k.beginPath(); k.arc(SX, SY, SR, 0, TAU); k.fill();
const y0 = SY - 6, P = 9, ph = (u / CYC * 8) % 1;
const gapG = k.createLinearGradient(0, y0, 0, HZ); gapG.addColorStop(0, '#4D0D66'); gapG.addColorStop(1, '#d838b0');
k.fillStyle = gapG;
for (let j = -1; j < 8; j++) { const yc = y0 + (j + ph) * P; if (yc < y0) continue; const gh = 0.58 * P * clamp((yc - y0) / (HZ - y0)) + 0.6; k.fillRect(SX - SR - 2, yc - gh / 2, SR * 2 + 4, gh); }
k.restore();
const hz = k.createLinearGradient(0, HZ - 40, 0, HZ); hz.addColorStop(0, 'rgba(255,71,180,0)'); hz.addColorStop(1, 'rgba(255,130,210,0.45)');
k.fillStyle = hz; k.fillRect(0, HZ - 40, CW, 40);
k.drawImage(layer('SYN_mtn', g => {
const ridge = x => { const e = Math.pow(clamp(Math.abs(x - VX) / 250), 1.3); return HZ - (6 + 46 * e * (0.55 + 0.45 * fbm2(x / 38, 2.5, 3)) + 6 * fbm2(x / 9, 7.1, 2)); };
g.beginPath(); g.moveTo(0, HZ); for (let x = 0; x <= CW; x += 3) g.lineTo(x, ridge(x)); g.lineTo(CW, HZ); g.closePath();
const mg = g.createLinearGradient(0, HZ - 60, 0, HZ); mg.addColorStop(0, '#2a0f4a'); mg.addColorStop(1, '#0e0420'); g.fillStyle = mg; g.fill();
g.strokeStyle = 'rgba(255,73,214,0.28)'; g.lineWidth = 0.8;
for (const f of [0.66, 0.33]) { g.beginPath(); for (let x = 0; x <= CW; x += 3) { const y = HZ - (HZ - ridge(x)) * f; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
g.beginPath(); for (let x = 0; x <= CW; x += 12) { g.moveTo(x, ridge(x)); g.lineTo(x + (x - VX) * 0.05, HZ); } g.stroke();
g.strokeStyle = '#ff49d6'; g.lineWidth = 1.3; g.beginPath(); for (let x = 0; x <= CW; x += 3) x ? g.lineTo(x, ridge(x)) : g.moveTo(x, ridge(x)); g.stroke();
}), 0, 0);
glow(k, VX, HZ + 6, 120, '255,90,170', 0.25);
k.save(); k.beginPath(); k.rect(0, HZ, CW, CH - HZ); k.clip();
k.beginPath(); for (let X = -14; X <= 14; X++) { k.moveTo(VX, HZ); k.lineTo(VX + X * 46, CH); }
k.strokeStyle = 'rgba(255,41,209,0.28)'; k.lineWidth = 3; k.stroke(); k.strokeStyle = '#FF29D1'; k.lineWidth = 1; k.stroke();
const ph2 = (u / CYC * 12) % 1;
for (let i = 1; i < 62; i++) {
const dd = (i - ph2) * 0.5; if (dd < 0.4) continue;
const y = HZ + 86 / dd; if (y > CH + 2) continue;
const a = 0.15 + 0.85 * clamp((y - HZ) / 25);
k.fillStyle = `rgba(255,41,209,${0.28 * a})`; k.fillRect(0, y - 1.5, CW, 3);
k.fillStyle = `rgba(255,41,209,${a})`; k.fillRect(0, y - 0.5, CW, 1);
}
k.restore();
k.fillStyle = '#ffd1f5'; k.fillRect(0, HZ - 0.8, CW, 1.6);
for (const [side, off] of [[-1, 0], [1, 0.5]]) {
const p = (u / 3.2 + off) % 1, z = 14 - 13.6 * p, S = 86 / z;
SYN_palm(k, VX + side * 2.7 * S, HZ + S, S, side, seg(p, 0, 0.12));
}
if (u >= 1.33 && F > 0) {
const d = u - 1.33;
k.globalAlpha = F * 0.5 * Math.exp(-d * 9); k.fillStyle = '#ffebfa'; k.fillRect(0, 0, CW, CH);
k.globalAlpha = F * (0.25 + 0.6 * Math.exp(-d * 4)); glow(k, 270, 68, 90, '255,120,220', 0.6);
const fl = k.createLinearGradient(0, 0, CW, 0); fl.addColorStop(0, 'rgba(160,220,255,0)'); fl.addColorStop(0.5, 'rgba(230,245,255,0.9)'); fl.addColorStop(1, 'rgba(160,220,255,0)');
k.fillStyle = fl; k.fillRect(0, 67, CW, 2);
k.globalAlpha = 1;
}
SYN_title(k, u, F);
if (u >= 0.1 && u < 1.15) { txt(k, 'PLAY ▶', 18, 28, `700 14px ${MONO}`, 'rgba(0,0,0,0.85)'); txt(k, 'PLAY ▶', 16, 26, `700 14px ${MONO}`, '#f4f4ff'); }
for (const g0 of SYN_GLITCH) if (u >= g0 && u < g0 + 2 / 30) {
const f = Math.floor(u * 30), by = 30 + hash(f * 3 + 1) * 130, bh = 10 + hash(f * 3 + 2) * 12;
k.save(); k.beginPath(); k.rect(0, by, CW, bh); k.clip(); k.fillStyle = 'rgba(10,1,24,0.6)'; k.fillRect(0, by, CW, bh);
k.translate(10 * (hash(f) - 0.3), 0); SYN_title(k, u, F); k.restore();
for (let i = 0; i < 14; i++) { k.fillStyle = `rgba(255,255,255,${0.2 + 0.5 * hash(f * 31 + i)})`; k.fillRect(hash(f * 17 + i) * CW, by + hash(f * 13 + i) * bh, 20 + hash(f * 7 + i) * 90, 1); }
}
k.drawImage(layer('SYN_vhs', g => {
g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < CH; y += 2) g.fillRect(0, y, CW, 1);
const v = g.createRadialGradient(270, 104, 120, 270, 104, 330); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
}), 0, 0);
};
const PIX_W = 108, PIX_H = 42, PIX_GY = 34, PIX_TRACK = 192;
const PIX_C = { k: '#0d0b1a', w: '#ffffff', r: '#d23c3c', R: '#7a1f2e', s: '#ffc9a0', S: '#e8b27c', b: '#4f6fc0', B: '#3d4a8a', y: '#ffd166', Y: '#f59a4a', u: '#fff3b0', l: '#8a5236', L: '#5a3326', e: '#2b1a1f', p: '#b0415f', P: '#6b2d5c', o: '#e8665a' };
const PIX_CACHE = {};
const PIX_LR = (() => { const c = document.createElement('canvas'); c.width = PIX_W; c.height = PIX_H; return c; })();
function PIX_bake(key, rows, outline = true) {
if (PIX_CACHE[key]) return PIX_CACHE[key];
const o = outline ? 1 : 0, w0 = Math.max(...rows.map(r => r.length)), W = w0 + 2 * o, H = rows.length + 2 * o;
const at = (x, y) => { const r = rows[y - o]; const ch = r ? r[x - o] : undefined; return ch && ch !== '.' ? ch : null; };
const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
let ch = at(x, y);
if (!ch && outline && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) ch = 'k';
if (ch) { g.fillStyle = PIX_C[ch]; g.fillRect(x, y, 1, 1); }
}
return (PIX_CACHE[key] = c);
}
const PIX_HEAD = ['..rrrrr..', '.rrrrrrr.', 'rrrRRRRrr', 'rRRsssssS', 'rRsssksk.', 'rRsssssS.', '.R.ssss..', '...ss....'];
const PIX_RUN = [
{ bob: 0, bf: [-3, 3], ff: [3, 4], bh: [3, 1], fh: [-2, 2] },
{ bob: 1, bf: [-3, 2], ff: [1, 4], bh: [2, 2], fh: [-1, 3] },
{ bob: 0, bf: [0, 2], ff: [-1, 4], bh: [0, 3], fh: [1, 3] },
{ bob: 0, bf: [3, 4], ff: [-3, 3], bh: [-2, 2], fh: [3, 1] },
{ bob: 1, bf: [1, 4], ff: [-3, 2], bh: [-1, 3], fh: [2, 2] },
{ bob: 0, bf: [-1, 4], ff: [0, 2], bh: [1, 3], fh: [0, 3] },
];
const PIX_AIR = { bob: 0, bf: [-2, 2], ff: [2, 3], bh: [-3, -2], fh: [3, -3] };
function PIX_hero(fr, air) {
const key = 'hero' + fr + (air ? 'a' : '');
if (PIX_CACHE[key]) return PIX_CACHE[key];
const P = air ? PIX_AIR : PIX_RUN[fr], W = 13, H = 16, g = Array.from({ length: H }, () => Array(W).fill('.'));
const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
const line = (x0, y0, x1, y1, c) => { const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let n = 0; n < 40; n++) { put(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
const b = P.bob;
line(5, 8 + b, 5 + P.bh[0], 8 + b + P.bh[1], 'B'); put(5 + P.bh[0], 8 + b + P.bh[1], 'S');
line(5, 11 + b, 5 + P.bf[0], 11 + P.bf[1], 'L'); put(5 + P.bf[0], 11 + P.bf[1], 'e'); put(6 + P.bf[0], 11 + P.bf[1], 'e');
for (let x = 4; x <= 8; x++) { put(x, 8 + b, 'b'); put(x, 9 + b, x === 8 ? 'B' : 'b'); put(x, 10 + b, x === 6 ? 'u' : 'y'); }
line(7, 11 + b, 7 + P.ff[0], 11 + P.ff[1], 'l'); put(7 + P.ff[0], 11 + P.ff[1], 'e'); put(8 + P.ff[0], 11 + P.ff[1], 'e');
PIX_HEAD.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') put(2 + i, j + b, r[i]); });
line(7, 8 + b, 7 + P.fh[0], 8 + b + P.fh[1], 'b'); put(7 + P.fh[0], 8 + b + P.fh[1], 's');
return PIX_bake(key, g.map(r => r.join('')));
}
const PIX_COIN = [['.yyyy.', 'uyyyyY', 'uyYYyY', 'uyYYyY', 'uyYYyY', 'uyYYyY', 'uyyyYY', '.YYYY.'], ['.yy.', 'uyyY', 'uyYY', 'uyYY', 'uyYY', 'uyYY', 'uyyY', '.YY.'], ['uY', 'uY', 'uY', 'uY', 'uY', 'uY', 'uY', 'uY'], ['.yy.', 'Yyyu', 'YYyu', 'YYyu', 'YYyu', 'YYyu', 'Yyyu', '.YY.']];
const PIX_SLIME = [['....pppp....', '..pppppppp..', '.pwwpppppppP', '.pwppkppkppP', 'pppppkppkpPP', 'ppppppppppPP', 'PpppppppppPP', '.PPPPPPPPPP.'], ['...pppppp...', '.pwwppppppP.', 'pwpppkppkppP', 'pppppkppkpPP', 'PpppppppppPP', '.PPPPPPPPPP.'], ['..pppppppp..', 'ppkkpppkkppP', '.PPPPPPPPPP.']];
const PIX_SPARK = [['.u.', 'uwu', '.u.'], ['..w..', '..u..', 'wuwuw', '..u..', '..w..'], ['...w...', '...u...', '...u...', 'wuuwuuw', '...u...', '...u...', '...w...']];
const PIX_PUFF = [['.ww.', 'wwww', 'wwww', '.ww.'], ['..ww..', '.wwwww', 'ww..ww', '.wwww.'], ['.w..w.', 'w....w', '.w..w.']];
const PIX_FONT = { P: ['111', '101', '111', '100', '100'], I: ['111', '010', '010', '010', '111'], X: ['101', '101', '010', '101', '101'], E: ['111', '100', '110', '100', '111'], L: ['100', '100', '100', '100', '111'], Q: ['111', '101', '101', '110', '011'], U: ['101', '101', '101', '101', '111'], S: ['111', '100', '111', '001', '111'], T: ['111', '010', '010', '010', '010'], ' ': ['000', '000', '000', '000', '000'] };
function PIX_logo(sx) {
const key = 'logo' + sx; if (PIX_CACHE[key]) return PIX_CACHE[key];
const text = 'PIXEL QUEST', W = text.length * 8 - 2, rows = [];
for (let y = 0; y < 10; y++) {
let r = '';
for (let x = 0; x < W; x++) {
const ci = Math.floor(x / 8), cx = x % 8; let on = false;
if (cx < 6) on = PIX_FONT[text[ci]][Math.floor(y / 2)][Math.floor(cx / 2)] === '1';
let col = y < 1 ? 'u' : y < 5 ? 'y' : y < 8 ? 'Y' : 'o';
if (on && x - y * 0.5 >= sx && x - y * 0.5 < sx + 2) col = 'w';
r += on ? col : '.';
}
rows.push(r);
}
return PIX_bake(key, rows);
}
function PIX_tiles() {
if (PIX_CACHE.tiles) return PIX_CACHE.tiles;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const [sky, gs] = mk(PIX_W, PIX_GY), stops = [[0, '#4f6fc0'], [10, '#5b9bea'], [20, '#8cc8f5'], [30, '#c8ecff'], [34, '#c8ecff']];
for (let y = 0; y < PIX_GY; y++) for (let x = 0; x < PIX_W; x++) {
let i = 0; while (i < stops.length - 2 && y >= stops[i + 1][0]) i++;
const t = (y - stops[i][0]) / (stops[i + 1][0] - stops[i][0]), th = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
gs.fillStyle = t > th ? stops[i + 1][1] : stops[i][1]; gs.fillRect(x, y, 1, 1);
}
for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = x * x + y * y; if (d <= 25) { gs.fillStyle = d <= 12 ? '#fff3b0' : '#ffd166'; gs.fillRect(96 + x, 19 + y, 1, 1); } }
for (const [cx, cy, n] of [[8, 16, 9], [62, 25, 7]]) { gs.fillStyle = '#ffffff'; gs.fillRect(cx, cy, n * 2, 3); gs.fillRect(cx + 3, cy - 2, n, 2); gs.fillRect(cx + 5, cy - 3, 4, 1); gs.fillStyle = '#b8c2d9'; gs.fillRect(cx + 1, cy + 3, n * 2 - 2, 1); }
const [far, gf] = mk(48, PIX_GY);
for (const [px, ph, hw] of [[12, 15, 13], [35, 10, 11]]) for (let x = px - hw; x <= px + hw; x++) {
const top = PIX_GY - 1 - Math.floor(ph * (1 - Math.abs(x - px) / hw));
for (let y = top; y < PIX_GY; y++) { const xx = (x + 48) % 48; gf.fillStyle = y < top + 2 && ph - (PIX_GY - 1 - top) < 3 ? '#c8ecff' : x < px ? '#8cc8f5' : '#5b9bea'; gf.fillRect(xx, y, 1, 1); }
}
const [mid, gm] = mk(96, PIX_GY);
for (let x = 0; x < 96; x++) {
const top = Math.floor(25 - 4 * Math.abs(Math.sin(Math.PI * x / 12)) - 2 * Math.sin(TAU * x / 32));
gm.fillStyle = '#1d4a3a'; gm.fillRect(x, top, 1, PIX_GY - top); gm.fillStyle = '#2e7a45'; gm.fillRect(x, top, 1, 1);
if (x % 12 === 6) { gm.fillRect(x - 1, top + 1, 1, 1); gm.fillRect(x + 1, top + 1, 1, 1); }
}
const [gr, gg] = mk(16, PIX_H - PIX_GY);
gg.fillStyle = '#8a5236'; gg.fillRect(0, 0, 16, 8); gg.fillStyle = '#93d65a'; gg.fillRect(0, 0, 16, 1); gg.fillStyle = '#4fae4a'; gg.fillRect(0, 1, 16, 1);
gg.fillRect(3, 2, 1, 1); gg.fillRect(11, 2, 1, 1); gg.fillStyle = '#5a3326'; gg.fillRect(0, 4, 16, 1); gg.fillRect(7, 2, 1, 2); gg.fillRect(15, 5, 1, 3);
gg.fillStyle = '#c07a45'; gg.fillRect(2, 5, 3, 1); gg.fillRect(9, 2, 3, 1);
const [zh, gz] = mk(40, 11); gz.font = `700 8px ${SANS}`; gz.textBaseline = 'top'; gz.lineJoin = 'round'; gz.strokeStyle = '#0d0b1a'; gz.lineWidth = 2; gz.strokeText('像素冒险', 2, 1.5); gz.fillStyle = '#fff3b0'; gz.fillText('像素冒险', 2, 1.5);
return (PIX_CACHE.tiles = { sky, far, mid, gr, zh });
}
function PIX_lift(c) {
if (c >= 48 && c < 78) { const p = (c - 48) / 30; return Math.floor(44 * p * (1 - p)); }
if (c >= 110 && c < 138) { const p = (c - 110) / 28; return Math.floor(48 * p * (1 - p)); }
if (c >= 138 && c < 150) { const p = (c - 138) / 12; return Math.floor(24 * p * (1 - p)); }
return 0;
}
CELLS[11] = (k, w, h, u) => {
const T = PIX_tiles(), g = PIX_LR.getContext('2d');
const f = Math.floor(u / CYC * 48 + 0.5) % 48, pos = f * PIX_TRACK / 48, c = (pos + 31) % PIX_TRACK;
g.clearRect(0, 0, PIX_W, PIX_H);
g.drawImage(T.sky, 0, 0);
const o1 = Math.floor(pos / 4) % 48; for (let x = -o1; x < PIX_W; x += 48) g.drawImage(T.far, x, 0);
const o2 = Math.floor(pos / 2) % 96; for (let x = -o2; x < PIX_W; x += 96) g.drawImage(T.mid, x, 0);
const o3 = pos % 16; for (let x = -o3; x < PIX_W; x += 16) g.drawImage(T.gr, x, PIX_GY);
const sxOf = wx => { let s = wx - c + 31; while (s < -60) s += PIX_TRACK; while (s >= 132) s -= PIX_TRACK; return s; };
const coins = [[58, PIX_GY - 10 - PIX_lift(58)], [65, PIX_GY - 10 - PIX_lift(65)], [72, PIX_GY - 10 - PIX_lift(72)], [160, PIX_GY - 9], [167, PIX_GY - 9], [174, PIX_GY - 9]];
coins.forEach(([wx, cy], i) => {
const dd = (c - wx + PIX_TRACK) % PIX_TRACK, sx = sxOf(wx);
if (dd < 9) { const sp = PIX_bake('sp' + Math.floor(dd / 3), PIX_SPARK[Math.floor(dd / 3)], false); g.drawImage(sp, Math.floor(sx - sp.width / 2), Math.floor(cy - sp.height / 2)); }
else if (dd >= 60) { const fi = (f + i) % 4, cn = PIX_bake('coin' + fi, PIX_COIN[fi]); g.drawImage(cn, Math.floor(sx - cn.width / 2), cy - 5); }
});
const sd = (c - 138 + PIX_TRACK) % PIX_TRACK, ssx = sxOf(140);
if (sd < 4) { const s = PIX_bake('slf', PIX_SLIME[2]); g.drawImage(s, Math.floor(ssx - 7), PIX_GY - s.height); }
else if (sd < 13) { const pi = Math.floor((sd - 4) / 3), s = PIX_bake('pf' + pi, PIX_PUFF[pi], false); g.drawImage(s, Math.floor(ssx - s.width / 2), PIX_GY - 6 - s.height); }
else if (sd >= 39) { const si = Math.floor(u * 4) % 2, s = PIX_bake('sl' + si, PIX_SLIME[si]); g.drawImage(s, Math.floor(ssx - 7), PIX_GY - s.height); }
const lift = PIX_lift(c), hero = PIX_hero(f % 6, lift > 0);
g.drawImage(hero, 24, PIX_GY - 17 - lift);
const DROP = [-14, -9, -4, 1, 4, 2, 3];
let ly = null; const fl = Math.floor((u - 0.4) * 8 + 1e-6), fo = Math.floor((u - SHOW) * 8 + 1e-6);
if (fl >= 0) ly = DROP[Math.min(fl, DROP.length - 1)];
if (fo >= 0) ly = [3, 1, -3, -9, -16][Math.min(fo, 4)];
if (ly !== null && ly > -15) {
let sx = -99;
for (const s0 of [1.5, 3.5]) { const q = Math.floor((u - s0) * 8 + 1e-6); if (q >= 0 && q < 8) sx = q * 13 - 6; }
g.drawImage(PIX_logo(sx), 10, ly);
const n = Math.min(4, Math.floor((u - 1.1) * 8 + 1e-6) + 1);
if (n > 0) g.drawImage(T.zh, 0, 0, 2 + n * 9, 11, 34, ly + 12, 2 + n * 9, 11);
}
k.globalAlpha = 1; k.fillStyle = '#0d0b1a'; k.fillRect(0, 0, CW, CH);
k.save(); k.imageSmoothingEnabled = false; k.drawImage(PIX_LR, 0, 0, PIX_W * 5, PIX_H * 5); k.restore();
k.drawImage(layer('PIX_crt', q => {
q.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 4; y < CH; y += 5) q.fillRect(0, y, CW, 1);
const v = q.createRadialGradient(270, 104, 150, 270, 104, 330); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.4)'); q.fillStyle = v; q.fillRect(0, 0, CW, CH);
}), 0, 0);
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
