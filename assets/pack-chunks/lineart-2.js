MotionPrompt.chunk("lineart", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const TAU = Math.PI * 2;
const INK = '#1c1c1c';
const PAPER = '#fdfcf8';
const PEN = 1.35;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const ease = t => smooth(0, 1, t);
const easeInt = x => { x = clamp(x); return x * x * x - x * x * x * x / 2; };
const minJerk = s => s * s * s * (10 - 15 * s + 6 * s * s);
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const rnd = (i, j = 0) => hash(i * 127.1 + j * 311.7);
const lerpP = (a, b, t) => { t = clamp(t); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const wrap = (u, p = CYC) => ((u % p) + p) % p;
const path = d => (typeof d === 'string' ? new Path2D(d) : d);
function pen(k, d, w = PEN) { k.lineWidth = w; k.strokeStyle = INK; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke(path(d)); }
function shape(k, d, w = PEN) { const p = path(d); k.fillStyle = PAPER; k.fill(p); pen(k, p, w); }
function blot(k, d) { k.fillStyle = INK; k.fill(path(d)); }
function paint(k, d, col, w = PEN) { const p = path(d); k.fillStyle = col; k.fill(p); pen(k, p, w); }
const pt = p => `${p[0]} ${p[1]}`;
function limb(k, joints, width, endGap = [0.4, 0.9], w = PEN) {
const s = joints[0], e = joints[joints.length - 1];
let c = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
if (joints.length === 3) { const m = joints[1]; c = [m[0] + 0.55 * (m[0] - c[0]), m[1] + 0.55 * (m[1] - c[1])]; }
const P = [];
for (let i = 0; i <= 16; i++) {
const t = i / 16, v = 1 - t;
P.push([v * v * s[0] + 2 * v * t * c[0] + t * t * e[0], v * v * s[1] + 2 * v * t * c[1] + t * t * e[1]]);
}
const half = (width - w) / 2;
const side = sgn => P.map((p, i) => {
const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)];
const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
return [p[0] - (dy / l) * half * sgn, p[1] + (dx / l) * half * sgn];
});
const L = side(1), R = side(-1);
k.fillStyle = PAPER;
k.fill(path('M' + L.map(pt).join('L') + 'L' + R.slice().reverse().map(pt).join('L') + 'Z'));
const cut = (arr, gap) => arr.slice(0, arr.length - Math.round(gap * 2));
pen(k, 'M' + cut(L, endGap[0]).map(pt).join('L'), w);
pen(k, 'M' + cut(R, endGap[1]).map(pt).join('L'), w);
}
function shoe(k, ankle, toe = 0) {
const r = (toe * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
const S = (x, y) => pt([ankle[0] + x * c - y * s, ankle[1] + x * s + y * c]);
blot(k, `M${S(-1.6, -0.6)} L${S(4.6, -0.2)} Q${S(6.6, 0.4)} ${S(5.6, 1.6)} L${S(-1.4, 1.5)} Q${S(-2.2, 0.5)} ${S(-1.6, -0.6)}Z`);
}
function place(k, x, y, dir = 1, s = 0.5) { k.translate(x, y); k.scale(dir * s, s); k.translate(-40, -120); }
function inkLine(k, x1, y1, x2, y2, w, seed = 0, amp = 0.35) {
const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
let d = '';
for (let i = 0; i <= n; i++) {
const t = i / n, x = mix(x1, x2, t), y = mix(y1, y2, t);
const o = i === 0 || i === n ? 0 : (rnd(Math.round(x * 3), seed) - 0.5) * 2 * amp;
d += (i ? 'L' : 'M') + x + ' ' + (y + o);
}
pen(k, d, w);
}
const GAIT = {
walk: { period: 1.0, duty: 0.62, stride: 24, lift: 3.4, heelOff: 15, heelKick: 0, thigh: 23, shin: 23, ankleY: 118.4, ground: 120, toe: 4.2 },
shuffle: { period: 0.9, duty: 0.64, stride: 18, lift: 2.4, heelOff: 12, heelKick: 0, thigh: 23, shin: 23, ankleY: 116, ground: 120, toe: 4.2 },
run: { period: 0.5, duty: 0.36, stride: 16, lift: 12, heelOff: 10, heelKick: 3.5, thigh: 13, shin: 13, ankleY: 118, ground: 120, toe: 3 },
};
function knee(hip, ankle, l1, l2) {
const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1];
const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
const th = Math.atan2(dy, dx);
const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
const c1 = [hip[0] + l1 * Math.cos(th - al), hip[1] + l1 * Math.sin(th - al)];
const c2 = [hip[0] + l1 * Math.cos(th + al), hip[1] + l1 * Math.sin(th + al)];
return c1[0] > c2[0] ? c1 : c2;
}
function gait(opts = {}) {
const kind = opts.kind || 'walk';
const o = Object.assign({}, GAIT[kind], opts, { kind });
const { period, duty, stride: S, lift, heelOff, heelKick, thigh, shin, ankleY, ground, toe } = o;
const reach = (thigh + shin) * 0.983;
const restHip = ankleY - reach;
const foot = u => {
u = wrap(u, 1);
if (u < duty) {
const x = 40 + S / 2 - (S * u) / duty;
const peel = smooth(duty - 0.14, duty, u);
const th = (heelOff * peel * Math.PI) / 180;
const px = x + toe, py = ground, ox = -toe, oy = ankleY - ground;
return { ankle: [px + ox * Math.cos(th) - oy * Math.sin(th), py + ox * Math.sin(th) + oy * Math.cos(th)], pitch: heelOff * peel, stance: true };
}
const s = (u - duty) / (1 - duty);
const x = 40 - S / 2 + S * minJerk(s) - heelKick * Math.sin(Math.PI * Math.min(1, s * 1.6));
const y = ankleY - lift * Math.pow(Math.sin(Math.PI * Math.pow(s, heelKick ? 0.7 : 1)), 1.2);
return { ankle: [x, y], pitch: heelOff * Math.pow(1 - smooth(0, 0.55, s), 1.4), stance: false };
};
return Object.assign(o, {
speed: S / (duty * period),
pose(phase, go = 1) {
const raw = [foot(phase), foot(phase + 0.5)];
if (go < 1) raw.forEach((fo, i) => {
const rest = 40 + (i ? -2 : 2);
fo.ankle = [rest + (fo.ankle[0] - rest) * go, ankleY + (fo.ankle[1] - ankleY) * go];
fo.pitch *= go; fo.stance = true;
});
let hipY = restHip;
const half = wrap(phase, 0.5);
if (heelKick && go >= 1) {
hipY = half < duty ? restHip + 1.4 * Math.sin((Math.PI * half) / duty) : restHip - 2.6 * Math.sin((Math.PI * (half - duty)) / (0.5 - duty));
} else {
for (const fo of raw) if (fo.stance) {
const dx = fo.ankle[0] - 40;
hipY = Math.max(hipY, fo.ankle[1] - Math.sqrt(Math.max(1, reach * reach - dx * dx)));
}
}
const hip = [40, hipY];
const feet = raw.map(fo => Object.assign(fo, { knee: knee(hip, fo.ankle, thigh, shin) }));
return { hip, feet, front: feet[0].ankle[0] >= feet[1].ankle[0] ? 0 : 1, bob: hipY - restHip };
},
});
}
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const RMP = a => a.map(([p, h]) => [p, hx(h)]);
const SKY_TOP = RMP([[0, '#0d1222'], [0.19, '#131a30'], [0.235, '#3d4066'], [0.27, '#cfd8e2'], [0.33, '#f3f2ee'], [0.5, '#f6f5f1'], [0.68, '#f3eee4'], [0.735, '#e3c6a6'], [0.762, '#5a5279'], [0.8, '#1b2140'], [0.86, '#0d1222']]);
const SKY_BOT = RMP([[0, '#1a2240'], [0.19, '#283050'], [0.235, '#d49884'], [0.27, '#f3d0b3'], [0.33, '#faf6ee'], [0.5, '#fcfbf7'], [0.68, '#f9efdc'], [0.735, '#f0a379'], [0.762, '#d47f68'], [0.8, '#383a60'], [0.86, '#1a2240']]);
const PAPERS = RMP([[0, '#1a2036'], [0.19, '#1f263e'], [0.235, '#4a4561'], [0.27, '#ede4d8'], [0.33, '#fbf8f1'], [0.5, '#fdfcf8'], [0.68, '#faf4e8'], [0.735, '#f0dbc4'], [0.756, '#5d5571'], [0.8, '#262c48'], [0.86, '#1a2036']]);
const INK_DARK = hx('#1c1c1c'), INK_LIGHT = hx('#efe6cf');
function ramp(keys, x) {
x = wrap(x, 1);
const n = keys.length;
let i = n - 1;
for (let j = 0; j < n; j++) if (keys[j][0] <= x) i = j;
const [p0, c0] = keys[i], [p1, c1] = keys[(i + 1) % n];
const span = (i + 1 < n ? p1 : p1 + 1) - p0;
let d = x - p0; if (d < 0) d += 1;
return mc(c0, c1, ease(d / span));
}
function palette(tau) {
const top = ramp(SKY_TOP, tau), bot = ramp(SKY_BOT, tau), paper = ramp(PAPERS, tau), L = lum(paper);
const inkT = smooth(0.56, 0.36, L);
return {
top, bot, paper, inkT, ink: mc(INK_DARK, INK_LIGHT, inkT),
lamp: smooth(0.78, 0.4, L),
night: smooth(0.42, 0.1, lum(top)),
sunset: Math.max(smooth(0.67, 0.735, tau) * smooth(0.79, 0.745, tau), smooth(0.215, 0.245, tau) * smooth(0.3, 0.26, tau)),
};
}
function dayClock(TK) {
const TM = (() => {
const n = TK.length, d = [], m = [];
for (let i = 0; i < n - 1; i++) d.push((TK[i + 1][1] - TK[i][1]) / (TK[i + 1][0] - TK[i][0]));
for (let i = 0; i < n; i++) {
const a = i ? d[i - 1] : d[n - 2], b = i < n - 1 ? d[i] : d[0];
m.push(a * b <= 0 ? 0 : (2 * a * b) / (a + b));
}
return m;
})();
return u => {
u = wrap(u);
let i = 0;
while (i < TK.length - 2 && u > TK[i + 1][0]) i++;
const [u0, t0] = TK[i], [u1, t1] = TK[i + 1], hh = u1 - u0, s = (u - u0) / hh;
const s2 = s * s, s3 = s2 * s;
return (2 * s3 - 3 * s2 + 1) * t0 + (s3 - 2 * s2 + s) * hh * TM[i] + (-2 * s3 + 3 * s2) * t1 + (s3 - s2) * hh * TM[i + 1];
};
}
const SIM_DT = 1 / 120, SIM_WARM = 3;
function sim(units, input) {
const N = Math.round(CYC / SIM_DT), M = units.length;
let table = null;
const build = () => {
const x = units.map(() => 0), v = units.map(() => 0);
table = new Float64Array(N * M);
for (let c = 0; c < SIM_WARM; c++) for (let n = 0; n < N; n++) {
if (c === SIM_WARM - 1) for (let m = 0; m < M; m++) table[n * M + m] = x[m];
const tg = input(n * SIM_DT);
units.forEach((s, m) => {
if (s.type === 'spring') v[m] += (s.k * (tg[m] - x[m]) - s.d * v[m]) * SIM_DT;
else v[m] += (-x[m] * s.k + tg[m] - v[m] * s.d) * SIM_DT;
x[m] += v[m] * SIM_DT;
});
}
};
return u => {
if (!table) build();
const f = wrap(u) / SIM_DT, i = Math.floor(f) % N, t = f - Math.floor(f), j = (i + 1) % N;
const out = [];
for (let m = 0; m < M; m++) out.push(table[i * M + m] * (1 - t) + table[j * M + m] * t);
return out;
};
}
function curve(keys, period = CYC) {
return x => {
x = wrap(x, period);
const n = keys.length;
let i = n - 1;
for (let j = 0; j < n; j++) if (keys[j][0] <= x) i = j;
const K = j => { const w = Math.floor(j / n); const e = keys[((j % n) + n) % n]; return [e[0] + w * period, e[1]]; };
const p0 = K(i - 1), p1 = K(i), p2 = K(i + 1), p3 = K(i + 2);
const span = p2[0] - p1[0], v = (x - p1[0]) / span;
const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * span, m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * span;
const v2 = v * v, v3 = v2 * v;
return (2 * v3 - 3 * v2 + 1) * p1[1] + (v3 - 2 * v2 + v) * m1 + (-2 * v3 + 3 * v2) * p2[1] + (v3 - v2) * m2;
};
}
function paper(k) { k.fillStyle = PAPER; k.fillRect(0, 0, CW, CH); }
const CELLS = [];
{
const SP = 1.0, FP = 0.55;
const W11 = TAU / CYC;
const R = (i, j, a, b) => a + rnd(i, j) * (b - a);
const STRAW = '#e6cf8e', SASH = '#b3412d';
const WATER_FILL = css(mc(hx('#fdfcf8'), hx('#bfd0d8'), 0.32));
const PAPER_RGB = '253,252,248';
const POOL_Y = 182;
const GY = 160;
const morning = u => 1 - smooth(0.3, 2.8, u) + smooth(5.4, 6.4, u);
const RIDGES = [
{ a: 0.26, pts: [[-6, 74], [30, 58], [62, 40], [84, 26], [104, 38], [136, 56], [170, 44], [204, 24], [222, 16], [246, 30], [280, 50], [316, 40], [352, 54], [400, 44], [450, 30], [545, 46]],
tex: 'M70 44 q8 10 6 22 M92 34 q-4 12 2 24 M210 28 q6 12 2 26 M232 26 q-6 14 0 28 M300 46 q4 8 2 18' },
{ a: 0.42, pts: [[-6, 104], [26, 92], [58, 80], [92, 92], [128, 100], [162, 86], [196, 74], [226, 84], [262, 98], [300, 90], [336, 102], [380, 96], [545, 104]],
tex: 'M50 86 q10 -4 22 -2 M170 84 q6 8 4 18 M196 80 q-4 10 2 20 M282 96 q14 -4 26 0' },
{ a: 0.65, pts: [[-6, 132], [28, 122], [66, 112], [104, 118], [146, 128], [190, 132], [236, 140], [282, 146], [330, 156], [360, 170]],
tex: 'M60 118 q10 -3 20 0 M120 124 q4 6 2 14 M200 138 q12 -3 22 1 M250 146 q4 6 2 12' },
];
const ridgeD = pts => {
let d = `M${pt(pts[0])}`;
for (let i = 1; i < pts.length - 1; i++) d += ` Q${pt(pts[i])} ${(pts[i][0] + pts[i + 1][0]) / 2} ${(pts[i][1] + pts[i + 1][1]) / 2}`;
return d + ` L${pt(pts[pts.length - 1])}`;
};
const capsule = (x0, y0, x1, y1) => { const r = (y1 - y0) / 2; return `M${x0 + r} ${y0} L${x1 - r} ${y0} A${r} ${r} 0 0 1 ${x1 - r} ${y1} L${x0 + r} ${y1} A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`; };
function mistBand(k, y0, y1, a, x0 = 0, x1 = CW) {
if (a < 0.01) return;
const g = k.createLinearGradient(0, y0, 0, y1);
g.addColorStop(0, `rgba(${PAPER_RGB},0)`); g.addColorStop(0.5, `rgba(${PAPER_RGB},1)`); g.addColorStop(1, `rgba(${PAPER_RGB},0)`);
k.globalAlpha = clamp(a); k.fillStyle = g; k.fillRect(x0, y0, x1 - x0, y1 - y0); k.globalAlpha = 1;
}
const f2 = v => Math.round(v * 100) / 100;
function roundPoly(P, r = 1.6) {
const n = P.length; let d = '';
for (let i = 0; i < n; i++) {
const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
const ra = Math.min(r, la / 2) / la, rc = Math.min(r, lc / 2) / lc;
d += `${i ? 'L' : 'M'}${f2(b[0] + (a[0] - b[0]) * ra)} ${f2(b[1] + (a[1] - b[1]) * ra)}Q${f2(b[0])} ${f2(b[1])} ${f2(b[0] + (c[0] - b[0]) * rc)} ${f2(b[1] + (c[1] - b[1]) * rc)}`;
}
return d + 'Z';
}
function hatch(P, ang, gap, seed, o = {}) {
const ca = Math.cos(ang), sa = Math.sin(ang);
const Q = P.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]);
const ys = Q.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
const back = (x, y) => `${f2(x * ca - y * sa)} ${f2(x * sa + y * ca)}`;
let d = '';
for (let y = y0 + gap * 0.6, row = 0; y < y1 - gap * 0.3; y += gap, row++) {
const xs = [];
for (let i = 0; i < Q.length; i++) {
const a = Q[i], b = Q[(i + 1) % Q.length];
if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
}
xs.sort((p, q) => p - q);
for (let j = 0; j + 1 < xs.length; j += 2) {
const xa = xs[j] + (o.inset ?? 1), xb = xs[j + 1] - (o.inset ?? 1);
if (xb - xa < 1.2) continue;
const reach = xa + (xb - xa) * R(row, seed + j, o.reach ?? 0.5, 1);
let x = xa + R(row, seed + 7, 0, 1);
for (let s = 0; x < reach; s++) {
const id = row * 31 + s, x2 = Math.min(reach, x + R(id, seed + 1, o.min ?? 2, o.max ?? 4.6));
if (rnd(id, seed + 2) > (o.skip ?? 0.2) && x2 - x > 0.7) {
const yy = y + R(id, seed + 3, -0.3, 0.3);
d += `M${back(x, yy)}L${back(x2, yy + R(id, seed + 5, -0.25, 0.35))}`;
}
x = x2 + R(id, seed + 4, 0.8, 2);
}
}
}
return d;
}
function mossArt(list, seed) {
let dots = '', ticks = '';
list.forEach(([x, y, n, sp = 3], i) => {
for (let j = 0; j < n; j++) {
const id = i * 17 + j, px = f2(x + R(id, seed, -sp, sp)), py = f2(y + R(id, seed + 1, -0.9, 0.6));
if (rnd(id, seed + 2) < 0.3) ticks += `M${px} ${py}l${f2(R(id, seed + 3, -0.4, 0.4))} ${f2(-R(id, seed + 4, 1.2, 2.2))}`;
else { const r = f2(R(id, seed + 5, 0.4, 0.75)); dots += `M${f2(px - r)} ${py}a${r} ${r} 0 1 0 ${f2(2 * r)} 0a${r} ${r} 0 1 0 ${f2(-2 * r)} 0`; }
}
});
return { dots: new Path2D(dots), ticks: new Path2D(ticks) };
}
function rockArt(o, seed) {
return {
body: new Path2D(roundPoly(o.pts, o.r ?? 1.6)),
facets: new Path2D(o.facets.map(l => 'M' + l.map(pt).join('L')).join('')),
shade: new Path2D((o.shade || []).map((s, i) => hatch(s.p, s.a ?? 0, s.g ?? 2.2, seed + i * 13, s)).join('')),
cun: new Path2D(o.cun || ''),
moss: mossArt(o.moss || [], seed + 90),
w: o.w ?? SP, fw: o.fw ?? FP * 0.95,
};
}
function drawRock(k, r) {
k.fillStyle = PAPER; k.fill(r.body);
k.globalAlpha = 0.72; pen(k, r.shade, FP * 0.75);
k.globalAlpha = 0.6; pen(k, r.cun, FP * 0.7);
k.globalAlpha = 1; pen(k, r.facets, r.fw); pen(k, r.body, r.w);
k.fillStyle = INK; k.fill(r.moss.dots); pen(k, r.moss.ticks, FP * 0.8);
}
const CLIFF_X = 336;
const CLIFF = rockArt({
r: 1.4,
pts: [[CLIFF_X, 186], [CLIFF_X, 104], [340, 96], [346, 88], [350, 78], [357, 70], [360, 60], [367, 52], [372, 42], [379, 36], [386, 30], [394, 28], [440, 28],
[448, 22], [458, 19], [468, 17], [478, 15], [490, 12], [502, 12], [512, 10], [524, 9], [534, 7], [545, 4], [545, 186]],
facets: [
[[350, 80], [355, 98], [351, 118], [356, 140], [353, 162], [357, 182]],
[[372, 42], [377, 60], [372, 82], [379, 106], [374, 128], [380, 152], [377, 182]],
[[CLIFF_X, 128], [344, 125], [351, 127]], [[355, 98], [364, 95], [376, 97]], [[356, 140], [366, 137], [377, 140]], [[CLIFF_X, 160], [347, 157], [353, 160]],
[[462, 18], [466, 40], [462, 62], [468, 90], [464, 118], [470, 150], [466, 182]],
[[502, 12], [498, 34], [504, 58], [500, 84], [506, 112], [502, 140], [508, 182]],
[[440, 56], [452, 52], [464, 55]], [[468, 90], [484, 86], [501, 88]], [[464, 118], [478, 122], [490, 118], [505, 121]],
[[470, 150], [486, 146], [503, 148]], [[504, 58], [522, 55], [539, 58]], [[506, 112], [522, 108], [539, 111]],
],
shade: [
{ p: [[355, 98], [351, 118], [356, 140], [353, 162], [357, 182], [377, 182], [380, 152], [374, 128], [379, 106], [372, 82], [364, 95]], a: 0.18, reach: 0.35 },
{ p: [[466, 40], [480, 36], [498, 34], [504, 58], [500, 84], [506, 112], [502, 140], [508, 182], [466, 182], [470, 150], [464, 118], [468, 90], [462, 62]], a: 0.18, g: 2.4, reach: 0.25 },
{ p: [[440, 56], [452, 52], [464, 55], [462, 62], [450, 60], [442, 61]], a: 0.1, g: 1.6, reach: 0.6 },
],
cun: 'M344 112 q-3 10 -1 20 M362 70 q-3 8 -2 16 M486 40 q-3 14 1 30 M520 70 q-4 16 0 32 M524 130 q-3 12 1 24 M446 100 q-2 12 1 24 M446 140 q-2 10 1 20 M388 120 q-2 12 1 22 M530 20 q-3 10 0 22',
moss: [[452, 23, 4], [488, 15, 5], [516, 12, 4], [368, 50, 3, 2], [358, 72, 3, 2], [346, 124, 3, 2.5], [484, 85, 4], [522, 54, 4], [488, 145, 4], [522, 107, 3]],
}, 700);
const LIPS = [
rockArt({ r: 1, pts: [[378, 35], [379, 30], [383, 26], [388, 24], [393, 24.5], [397, 27], [400, 32], [395, 35.5], [387, 36.5]], facets: [[[388, 24], [389, 30], [387, 36.5]]],
shade: [{ p: [[389, 30], [393, 24.5], [397, 27], [400, 32], [395, 35.5], [387, 36.5]], g: 1.5, reach: 0.6 }], moss: [[384, 25.5, 3, 2]] }, 760),
rockArt({ r: 1, pts: [[432, 33], [433, 28], [437, 23.5], [443, 22], [449, 23], [453, 27], [452, 32], [446, 35], [438, 35.5]], facets: [[[443, 22], [445, 29], [446, 35]]],
shade: [{ p: [[445, 29], [443, 22], [449, 23], [453, 27], [452, 32], [446, 35]], g: 1.5, reach: 0.7 }], moss: [[447, 22.4, 3, 2.5]] }, 780),
];
const TUFTS = [[452, 21], [470, 17], [498, 12], [520, 9], [372, 52], [360, 80]];
function cliff(k) {
drawRock(k, CLIFF);
TUFTS.forEach(([x, y], i) => pen(k, `M${x - 3} ${y} l-1 -4 M${x} ${y - 0.5} l0 -5.5 M${x + 3} ${y} l1.4 -4 M${x + 1.5} ${y} l0.6 -3`, FP * (i < 4 ? 1 : 0.8)));
LIPS.forEach(r => drawRock(k, r));
}
const nz = (x, s) => 0.5 + 0.3 * Math.sin(x * 0.0363 + s * 1.7) + 0.2 * Math.sin(x * 0.0871 + s * 4.1);
const circ = (P, x, y, r) => { P.moveTo(x + r, y); P.arc(x, y, r, 0, TAU); };
function spiral(Q, cx, cy, r0, a0, sweep, kEnd, dir) {
for (let i = 0; i <= 12; i++) {
const t = i / 12, a = a0 + dir * sweep * t, r = r0 * mix(1, kEnd, t), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85;
if (i) Q.lineTo(x, y); else Q.moveTo(x, y);
}
}
function tail(T, x0, y0, len, dir, sway, w) {
const P = [];
for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([x0 - dir * len * t, y0 + len * 0.05 * Math.sin(Math.PI * t) + sway * t * t]); }
const [ex, ey] = P[14], rh = clamp(len * 0.08, 1.6, 3.2);
for (let i = 1; i <= 8; i++) {
const s = (i / 8) * 1.4 * Math.PI, r = rh * mix(1, 0.5, i / 8), a = Math.PI / 2 + dir * s;
P.push([ex + Math.cos(a) * r, ey - rh + Math.sin(a) * r]);
}
const n = P.length, B = [];
for (let i = 0; i < n; i++) {
const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)];
const dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, hw = w * 0.5 * mix(1, 0.25, i / (n - 1));
const ax = P[i][0] - dy / m * hw, ay = P[i][1] + dx / m * hw;
if (i) T.lineTo(ax, ay); else T.moveTo(ax, ay);
B.push(P[i][0] + dy / m * hw, P[i][1] - dx / m * hw);
}
for (let i = B.length - 2; i >= 0; i -= 2) T.lineTo(B[i], B[i + 1]);
T.closePath();
}
const CLOUD_X1 = 400;
const CLOUD_LAYERS = [
{ ridge: 0, P: 108, D: 54, y: 48, W: 44, H: 8, lobes: 5, a: 0.6, w: 0.6, tails: 2, seed: 1 },
{ ridge: 1, P: 216, D: 72, y: 76, W: 64, H: 13, lobes: 7, a: 0.85, w: 0.8, tails: 3, seed: 2 },
];
function clump(L, x, u, out, curls, tails) {
const s = L.seed, g = mix(0.55, 1.15, nz(x, s));
const W = L.W * g, H = L.H * g, by = L.y + (nz(x, s + 3) - 0.5) * L.H * 0.8;
out.addPath(new Path2D(capsule(x - W / 2, by - H * 0.32, x + W / 2, by + H * 0.18)));
for (let i = 0; i < L.lobes; i++) {
const t = (i + 0.5) / L.lobes, arch = Math.sin(Math.PI * t);
const br = 1 + 0.07 * Math.sin((2 + i % 2) * W11 * u + x * 0.05 + i * 1.9);
const r = H * (0.32 + 0.38 * arch) * mix(0.6, 1.25, nz(x + i * 17, s + 5 + i)) * br;
const lx = x + (t - 0.5) * W * 0.9, ly = by - H * 0.15 - arch * H * 0.45 - r * 0.25;
circ(out, lx, ly, r);
if ((i + s) % 2 === 0) {
const left = t < 0.5, sweep = mix(0.9, 1.8, nz(x + i * 31, s + 9)) * Math.PI;
spiral(curls, lx + (left ? 1 : -1) * r * 0.1, ly + r * 0.1, r * 0.7, left ? 0.9 * Math.PI : 0.1 * Math.PI, sweep, 0.25, left ? 1 : -1);
}
}
for (let m = 0; m < L.tails; m++) {
const len = W * mix(0.3, 1.0, nz(x + m * 23, s + 11)) * (1 - 0.22 * m);
const sway = H * 0.3 * Math.sin((1 + m % 2) * W11 * u + x * 0.03 + m * 2.1);
tail(tails, x - W / 2 + 1, by - H * 0.08 + m * H * 0.16, len, 1, sway, L.w * 1.3);
}
}
function cloudLayer(k, u, ridge) {
CLOUD_LAYERS.forEach(L => {
if (L.ridge !== ridge) return;
const sh = L.P * u / CYC, j0 = Math.floor((-L.W * 2 - sh) / L.D), j1 = Math.ceil((CLOUD_X1 + L.W - sh) / L.D);
const out = new Path2D(), curls = new Path2D(), tails = new Path2D();
for (let j = j0; j <= j1; j++) clump(L, j * L.D + sh, u, out, curls, tails);
k.globalAlpha = L.a; k.fillStyle = INK; k.fill(tails);
k.lineWidth = L.w * 2; k.strokeStyle = INK; k.lineJoin = 'round'; k.stroke(out);
k.globalAlpha = 1; k.fillStyle = PAPER; k.fill(out);
k.globalAlpha = L.a; pen(k, curls, L.w * 0.85);
});
k.globalAlpha = 1;
}
const SEA = { P: 135, step: 22.5, y: 102, a: 0.6, w: 0.65 };
function cloudSea(k, u) {
const sh = SEA.P * u / CYC, j0 = Math.floor((-30 - sh) / SEA.step), j1 = Math.ceil((CLIFF_X + 30 - sh) / SEA.step);
const out = new Path2D(), curls = [];
for (let j = j0; j <= j1; j++) {
const x = j * SEA.step + sh, n = nz(x, 21);
const r = (7 + 7 * n) * (1 + 0.06 * Math.sin(3 * W11 * u + x * 0.07));
const y = SEA.y + 3 * Math.sin(x * 0.021) - r * 0.3;
circ(out, x, y, r);
const ca = smooth(0.45, 0.6, n);
if (ca > 0.01) { const Q = new Path2D(); spiral(Q, x - r * 0.1, y + r * 0.15, r * 0.6, 0.9 * Math.PI, mix(1.0, 1.7, n) * Math.PI, 0.3, 1); curls.push([ca, Q]); }
}
const fill = new Path2D(out); fill.rect(-40, SEA.y, CW + 80, 24);
k.globalAlpha = SEA.a; k.lineWidth = SEA.w * 2; k.strokeStyle = INK; k.lineJoin = 'round'; k.stroke(out);
k.globalAlpha = 1; k.fillStyle = PAPER; k.fill(fill);
curls.forEach(([ca, d]) => { k.globalAlpha = SEA.a * ca; pen(k, d, SEA.w * 0.85); });
let lines = '';
for (let m = 0; m < 3; m++) {
const y = SEA.y + 7 + m * 4.5, len = 34 - m * 6, off = m * 23;
for (let j = Math.floor((-80 - sh - off) / 67.5); j * 67.5 + sh + off < CLIFF_X + 20; j++) {
const x = j * 67.5 + sh + off;
lines += `M${f2(x)} ${f2(y)}Q${f2(x + len / 2)} ${f2(y - 1.2)} ${f2(x + len)} ${f2(y)}`;
}
}
k.globalAlpha = SEA.a * 0.7; pen(k, lines, SEA.w * 0.8);
k.globalAlpha = 1;
}
const FALL0 = 30, FALL_H = POOL_Y + 4 - FALL0;
const fallY = q => FALL0 + FALL_H * q * (0.45 + 0.55 * q);
const fallX = (f, y) => { const t = (y - FALL0) / FALL_H; return mix(401 - 5 * t, 431 + 6 * t, f); };
const LANES = Array.from({ length: 7 }, (_, i) => {
const per = R(i, 31, 0.15, 0.24);
return { f: (i + 0.5) / 7 + R(i, 32, -0.03, 0.03), per, duty: R(i, 33, 0.42, 0.7), a: R(i, 34, 0.55, 0.95), ph: rnd(i, 35), n: Math.round(0.8 * CYC / per) };
});
let FALL_SHAPE = null;
function waterfall(k, u) {
if (!FALL_SHAPE) {
const L = [], Rr = [];
for (let j = 0; j <= 12; j++) { const y = FALL0 + FALL_H * j / 12; L.push([fallX(0, y), y]); Rr.push([fallX(1, y), y]); }
FALL_SHAPE = {
body: new Path2D('M' + L.map(pt).join('L') + 'L' + Rr.slice().reverse().map(pt).join('L') + 'Z'),
edges: new Path2D('M' + L.map(([x, y], j) => pt([x + (j % 2 ? 0.5 : -0.3), y])).join('L') + 'M' + Rr.map(([x, y], j) => pt([x + (j % 2 ? -0.4 : 0.4), y])).join('L')),
lip: new Path2D('M400 31 Q416 26.5 432 31 M404 34 Q410 32 415 33.4 M419 33 Q425 31.8 429 33.6'),
};
}
k.fillStyle = PAPER; k.fill(FALL_SHAPE.body);
pen(k, FALL_SHAPE.edges, SP * 0.9);
LANES.forEach(l => {
const off = wrap(l.n * l.per * u / CYC + l.ph * l.per, l.per);
let d = '';
for (let q = off - l.per; q < 1; q += l.per) {
const q0 = Math.max(0, q), q1 = Math.min(1, q + l.per * l.duty);
if (q1 <= q0) continue;
const y0 = fallY(q0), y1 = fallY(q1), ym = (y0 + y1) / 2;
d += `M${fallX(l.f, y0)} ${y0} Q${fallX(l.f, ym) + 0.5 * Math.sin(ym * 0.08 + l.f * 9)} ${ym} ${fallX(l.f, y1)} ${y1}`;
}
k.globalAlpha = l.a; pen(k, d, FP * 1.1);
});
k.globalAlpha = 1;
pen(k, FALL_SHAPE.lip, FP);
}
const POOL = new Path2D(`M200 ${POOL_Y} L${CW + 2} ${POOL_Y} L${CW + 2} ${CH + 2} L200 ${CH + 2}Z`);
const FX0 = 417;
const RING_LIFE = 1.6, RING_N = 16, RING_BIG = 1.5;
const SMALL_RINGS = [[0.6, 300, 194], [2.1, 470, 200], [3.3, 352, 199], [4.6, 508, 192], [5.5, 322, 203]];
const LINE_FADE = 0.2;
const PLINES = Array.from({ length: 16 }, (_, i) => ({
x: R(i, 41, 230, 540), y: POOL_Y + 6 + (i % 4) * 5.4 + R(i, 42, -1.2, 1.2), len: R(i, 43, 10, 30), v: R(i, 44, 4, 9), ph: rnd(i, 45),
}));
const STONES = [
rockArt({
pts: [[273, 202.5], [274.5, 198], [277, 195], [281, 192.8], [286, 191.6], [291, 192.2], [296, 194.4], [299.5, 197.6], [302, 202.5]],
facets: [[[286, 191.6], [289, 196], [287.5, 202.5]], [[277, 195], [282, 197], [289, 196]], [[289, 196], [295, 198.4], [299.5, 197.6]]],
shade: [{ p: [[289, 196], [295, 198.4], [299.5, 197.6], [302, 202.5], [287.5, 202.5]], g: 1.4, min: 1.4, max: 3, reach: 0.85 }],
moss: [[278, 201.6, 3, 2.5], [294, 201.8, 2, 1.5]],
}, 860),
rockArt({
pts: [[487, 194.5], [488.5, 190.8], [491.5, 188], [496, 185.8], [501, 184.8], [506, 185.2], [511, 186.8], [515, 190], [518, 194.5]],
facets: [[[501, 184.8], [503.5, 189], [502, 194.5]], [[491.5, 188], [497, 189.6], [503.5, 189]]],
shade: [{ p: [[501, 184.8], [506, 185.2], [511, 186.8], [515, 190], [518, 194.5], [502, 194.5], [503.5, 189]], g: 1.4, min: 1.4, max: 3, reach: 0.8 }],
moss: [[492, 193.6, 3, 2.5], [512, 193.8, 2, 1.5]],
}, 880),
];
const GLINTS = 'M269 204.4 L273.6 204.4 M277.4 204.8 L284 204.8 M294 204.6 L299.6 204.6 M288 206.6 L292.6 206.6 '
+ 'M483 196.4 L488 196.4 M492 196.8 L498 196.8 M509 196.6 L515.4 196.6 M502 198.6 L506 198.6';
function pool(k, u) {
k.fillStyle = WATER_FILL; k.fill(POOL);
inkLine(k, 200, POOL_Y, CW + 2, POOL_Y, SP * 0.8, 21, 0.15);
for (let i = 0; i < 6; i++) {
const x = fallX((i + 0.5) / 6, POOL_Y), len = 6 + 4 * Math.sin((3 + i) * W11 * u + i * 1.7);
k.globalAlpha = 0.35; pen(k, `M${x} ${POOL_Y + 8} L${x + 0.4} ${POOL_Y + 8 + len}`, FP);
}
for (const l of PLINES) {
const s = wrap(u / CYC + l.ph, 1), x = l.x - l.v * CYC * (s - 0.5);
const y = l.y + Math.sin(W11 * u + x * 0.04) * 0.7;
k.globalAlpha = smooth(0, LINE_FADE, s) * (1 - smooth(1 - LINE_FADE, 1, s)) * 0.9;
pen(k, `M${x} ${y} Q${x + l.len / 2} ${y - 1.2} ${x + l.len} ${y}`, FP);
}
const ring = (x, y, t, big) => {
k.globalAlpha = 1 - t / RING_LIFE;
const e = new Path2D(); e.ellipse(x, y, (2 + t * 12) * big, (0.6 + t * 2.2) * big, 0, 0, TAU);
pen(k, e, FP);
};
for (let j = 0; j < RING_N; j++) {
const t = wrap(u - j * CYC / RING_N);
if (t < RING_LIFE) ring(FX0 + R(j, 46, -5, 5), POOL_Y + 7, t, RING_BIG);
}
SMALL_RINGS.forEach(([t0, x, y]) => { const t = wrap(u - t0); if (t < RING_LIFE) ring(x, y, t, 0.6); });
k.globalAlpha = 1;
STONES.forEach(r => drawRock(k, r));
pen(k, 'M271 202.6 Q288 203.8 304 202.6 M485 194.6 Q503 195.8 520 194.6', FP);
k.globalAlpha = 0.7; pen(k, GLINTS, FP * 0.7); k.globalAlpha = 1;
}
function foam(k, u) {
const N = 28, P = [];
for (let i = 0; i <= N; i++) {
const a = Math.PI + Math.PI * i / N;
const r = 1 + 0.16 * Math.sin(a * 7 + 5 * W11 * u) + 0.08 * Math.sin(a * 13 - 3 * W11 * u);
P.push([FX0 + Math.cos(a) * 26 * r, POOL_Y + 3 + Math.sin(a) * 7 * r]);
}
shape(k, 'M' + P.map(pt).join('L') + 'Z', FP * 1.2);
}
const G = 220;
const DROPS = Array.from({ length: 12 }, (_, i) => ({
per: CYC / (7 + (i % 3)), ph: rnd(i, 51), x: FX0 + R(i, 52, -18, 18), vx: R(i, 53, -26, 26), vy: R(i, 54, 32, 58),
}));
function spray(k, u) {
DROPS.forEach(d => {
const t = wrap(u + d.ph * d.per, d.per), y = POOL_Y + 1 - d.vy * t + G * t * t / 2;
if (y > POOL_Y + 2) return;
const e = new Path2D(); e.ellipse(d.x + d.vx * t, y, 1.2, 0.7, Math.atan2(G * t - d.vy, d.vx), 0, TAU);
shape(k, e, FP * 0.9);
});
}
const PUFFS = 8, PUFF_LIFE = 3.2;
function spume(k, u) {
for (let j = 0; j < PUFFS; j++) {
const age = wrap(u - j * CYC / PUFFS);
if (age > PUFF_LIFE) continue;
const ph = R(j, 61, 0, 6), x = FX0 + R(j, 62, -14, 14) - 4 * age + Math.sin(age * 1.2 + ph) * 2, y = POOL_Y - 4 - 9 * age + 0.3 * age * age;
const r = 5 + 2.2 * age * 1.4, P = [];
for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = r * (1 + 0.16 * Math.sin(a * 3 + ph + age)); P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]); }
const a = Math.max(0, 0.9 - age / PUFF_LIFE * 0.9) * smooth(0, 0.25, age);
const p = new Path2D('M' + P.map(pt).join('L') + 'Z');
k.globalAlpha = a * 0.85; k.fillStyle = PAPER; k.fill(p);
k.globalAlpha = a * 0.6; pen(k, p, FP * 0.8);
}
k.globalAlpha = 1;
}
const GROUND = `M-4 140 Q40 134 88 142 Q140 152 180 ${GY} L${CLIFF_X + 6} ${GY} L${CLIFF_X + 6} 190 L262 190 Q232 192 214 200 Q204 206 200 212 L-4 212Z`;
const LEDGE = 'M190 166 q30 -2 56 1 M262 172 q26 -2 50 1 M200 180 q22 -3 40 -1 M286 182 q18 -2 34 0 M120 160 q14 4 22 12 M60 150 q16 2 28 8 M30 176 q18 -4 34 -2';
const pebble = (x, y, r, i) => rockArt({
r: 0.5, w: FP * 1.3, fw: FP * 0.8,
pts: [[x - r, y], [x - r * 0.9, y - r * 0.55], [x - r * 0.4, y - r * 1.05], [x + r * 0.3, y - r * 1.15], [x + r * 0.85, y - r * 0.6], [x + r, y]],
facets: [[[x + r * 0.3, y - r * 1.15], [x + r * 0.1, y - r * 0.5], [x + r * 0.2, y]]],
shade: [{ p: [[x + r * 0.1, y - r * 0.5], [x + r * 0.3, y - r * 1.15], [x + r * 0.85, y - r * 0.6], [x + r, y], [x + r * 0.2, y]], g: 0.9, min: 0.8, max: 1.8, inset: 0.4, reach: 0.9, skip: 0.1 }],
moss: [[x - r * 0.6, y - 0.2, 1, 0.4]],
}, 800 + i * 7);
const PEBBLES = [[266, GY - 0.4, 3.4], [276, GY - 0.3, 1.8], [298, GY - 0.4, 2.6], [320, GY - 0.4, 3.6], [329, GY - 0.3, 2]].map(([x, y, r], i) => pebble(x, y, r, i));
const GRASS = new Path2D([[150, 156], [168, 159], [196, 161], [286, 161], [304, 161], [312, 160.6], [40, 138], [58, 139], [74, 140], [100, 146], [128, 152]].map(([x, y], i) => {
let d = ''; const n = 4 + Math.floor(rnd(i, 71) * 4);
for (let j = 0; j < n; j++) {
const t = n === 1 ? 0 : j / (n - 1) - 0.5, len = R(i * 9 + j, 72, 2.4, 7.2), lean = t * 1.2 + R(i * 9 + j, 73, -0.25, 0.25);
const bx = x + t * 4, tx = bx + Math.sin(lean) * len, ty = y - Math.cos(lean) * len;
d += `M${f2(bx)} ${y}Q${f2(bx + Math.sin(lean) * len * 0.3)} ${f2(y - len * 0.6)} ${f2(tx)} ${f2(ty)}`;
}
return d;
}).join(''));
function ground(k) {
shape(k, GROUND, SP);
pen(k, LEDGE, FP);
PEBBLES.forEach(r => drawRock(k, r));
pen(k, GRASS, FP);
}
const ROCK = rockArt({
pts: [[206, 182], [203, 168], [202, 152], [205, 138], [204, 126], [209, 114], [214, 106], [221, 100], [229, 97], [238, 96.5], [246, 99], [252, 105], [255, 114], [257, 126], [260, 140], [259, 156], [261, 170], [260, 182]],
facets: [
[[238, 96.5], [241, 108], [236, 122], [240, 138], [237, 154], [240, 170], [238, 182]],
[[214, 106], [225, 110], [241, 108]], [[205, 138], [214, 135], [223, 140], [240, 138]], [[203, 160], [212, 158], [219, 162]], [[240, 138], [249, 134], [257, 137]],
],
shade: [
{ p: [[241, 108], [236, 122], [240, 138], [237, 154], [240, 170], [238, 182], [260, 182], [261, 170], [259, 156], [260, 140], [257, 126], [255, 114], [252, 105], [246, 99], [238, 96.5]], a: 0.12, reach: 0.55 },
{ p: [[205, 138], [214, 135], [223, 140], [221, 145], [212, 146], [204, 145]], g: 1.6, reach: 0.9 },
{ p: [[214, 106], [225, 110], [241, 108], [237, 114], [224, 115], [212, 112]], g: 1.6, reach: 0.9 },
],
cun: 'M214 118 q-4 10 -3 22 M226 116 q-2 8 -1 16 M212 166 q-3 6 -1 12 M226 148 q-2 10 0 22',
moss: [[211, 180.5, 5], [255, 181, 4], [224, 98.5, 3, 2.5], [244, 135.5, 3, 2], [208, 159, 2, 1.5]],
}, 840);
const PADS = [[214, 64, 30], [176, 84, 22], [252, 82, 20], [204, 44, 18]];
const BRANCHES = 'M180 100 Q172 94 168 86 M172 93 q-6 -1 -10 -4 M204 60 Q204 50 206 46 M205 52 q4 -3 7 -4 M226 77 q6 -6 11 -7 M241 78 q4 3 9 2 M190 72 q-6 -6 -12 -8';
const KNOTS = 'M213.4 77 a1.6 1 0 1 0 3.2 0 a1.6 1 0 1 0 -3.2 0 M175.4 96 a1 1.4 0 1 0 2 0 a1 1.4 0 1 0 -2 0 M192.6 86 a1.4 1 0 1 0 2.8 0 a1.4 1 0 1 0 -2.8 0 M168 134 q2 -2 4 0 M184 92 l-3 -2';
const BARK = 'M160 140 q4 -8 3 -16 M172 116 q2 -6 0 -12 M163 128 q3 -1 5 1 M181 100 q3 -1 4 1 M192 84 q2 -3 1 -6';
function needleCluster(x, y, len, seed) {
const n = 6 + Math.floor(rnd(seed, 1) * 5);
const a0 = -Math.PI + R(seed, 2, 0.15, 0.35), a1 = -R(seed, 3, 0.15, 0.35);
let fill = `M${f2(x)} ${f2(y + 0.6)}`, nd = '';
for (let i = 0; i < n; i++) {
const a = mix(a0, a1, i / (n - 1)) + R(seed * 13 + i, 4, -0.08, 0.08), l = len * R(seed * 13 + i, 5, 0.7, 1.1);
const dx = Math.cos(a), dy = Math.sin(a) * 0.75;
fill += `L${f2(x + dx * l * 0.82)} ${f2(y + dy * l * 0.82)}`;
nd += `M${f2(x + dx * 0.7)} ${f2(y + dy * 0.7)}L${f2(x + dx * l)} ${f2(y + dy * l)}`;
}
return { fill: new Path2D(fill + 'Z'), needles: new Path2D(nd) };
}
let PINE = null;
function buildPine() {
PINE = PADS.map(([cx, cy, w], p) => {
const rows = [], base = [cx, cy + 3];
let twigs = '';
[[-4.5, Math.round(w / 6) + 1, 0.72, 5.6], [0, Math.round(w / 5) + 1, 1, 6.6]].forEach(([off, n, span, len], r) => {
const row = [];
for (let j = 0; j < n; j++) {
const s = p * 100 + r * 30 + j, t = n === 1 ? 0 : (j / (n - 1)) * 2 - 1;
const x = cx + t * w * span * 0.85 + R(s, 6, -1.2, 1.2), y = cy + off - 3.6 * (1 - t * t) + R(s, 7, -0.8, 0.8);
row.push(needleCluster(x, y, len, s));
twigs += `M${f2(base[0] + t * w * 0.3)} ${f2(base[1])}Q${f2((x + base[0]) / 2)} ${f2(y + 2.4)} ${f2(x)} ${f2(y + 0.4)}`;
}
rows.push(row);
});
return { base, rows, twigs: new Path2D(twigs) };
});
}
function pine(k, u) {
if (!PINE) buildPine();
limb(k, [[150, 150], [178, 104], [208, 64]], 7, [0.2, 0.6], SP);
limb(k, [[194, 80], [222, 74.6], [250, 81]], 3, [0.2, 0.7], SP * 0.85);
pen(k, BRANCHES, SP * 0.8);
pen(k, KNOTS, FP);
pen(k, BARK, FP);
PINE.forEach((pd, i) => {
k.save();
k.translate(pd.base[0], pd.base[1]); k.rotate(0.012 * Math.sin(2 * W11 * u + i * 1.7)); k.translate(-pd.base[0], -pd.base[1]);
pen(k, pd.twigs, FP * 0.85);
pd.rows.forEach(row => row.forEach(c => { k.fillStyle = PAPER; k.fill(c.fill); pen(k, c.needles, FP * 0.75); }));
k.restore();
});
}
const S11 = 0.52, FPEN = 1.6;
const STEPS = Math.max(1, Math.round(CYC / GAIT.walk.period));
const walk = gait({ kind: 'walk', period: CYC / STEPS });
const DIST = walk.speed * S11 * CYC;
const X_START = 234;
const LEAN = 5 * Math.PI / 180;
const motion = sim([{ type: 'spring', k: 60, d: 9 }, { type: 'spring', k: 40, d: 6 }], u => {
const p = walk.pose(u / walk.period);
return [-(p.feet[0].ankle[0] - 40) / (walk.stride / 2) * 16, p.bob];
});
function walker(k, u) {
const ph = u / walk.period, p = walk.pose(ph), b = p.bob;
const [armS, bk] = motion(u);
k.save();
place(k, X_START + DIST * u / CYC, GY, 1, S11);
const hip = p.hip;
const up = (fn) => { k.save(); k.translate(hip[0], hip[1]); k.rotate(LEAN); k.translate(-hip[0], -hip[1]); fn(); k.restore(); };
const sh = [41, 41 + b];
up(() => {
const a = armS * Math.PI / 180, s0 = [sh[0] - 1, sh[1] + 2];
const e = [s0[0] + 16 * Math.sin(a), s0[1] + 16 * Math.cos(a)];
limb(k, [s0, e, [e[0] + 15 * Math.sin(a + 0.25), e[1] + 15 * Math.cos(a + 0.25)]], 3.6, [0.2, 0.5], FPEN);
});
[1 - p.front, p.front].forEach(i => { const fo = p.feet[i]; limb(k, [hip, fo.knee, fo.ankle], 4.2, [0.3, 0.8], FPEN); shoe(k, fo.ankle, fo.pitch); });
up(() => {
const by = bk;
pen(k, `M23 ${38 + by} L17 ${20 + by} M26.5 ${38 + by} L25 ${16 + by} M30 ${38 + by} L32 ${19 + by} M28 ${38 + by} L28.6 ${22 + by}`, FPEN * 1.1);
pen(k, `M19 ${27 + by} Q25 ${25.4 + by} 31.4 ${27 + by}`, FPEN * 0.7);
shape(k, `M19.6 ${38 + by} L35 ${38 + by} L34 ${70 + by} L23.4 ${70 + by}Z`, FPEN);
let d = '';
for (let y = 43; y < 70; y += 4.4) d += `M${mix(19.6, 23.4, (y - 38) / 32) + 0.4} ${y + by} L${mix(35, 34, (y - 38) / 32) - 0.4} ${y + by} `;
d += `M25.5 ${39 + by} L27 ${69.4 + by} M30.2 ${39 + by} L30.4 ${69.4 + by}`;
pen(k, d, FPEN * 0.5);
pen(k, `M19.6 ${38 + by} L35 ${38 + by} M20 ${40.4 + by} L34.8 ${40.4 + by}`, FPEN);
shape(k, `M${sh[0] - 6} ${sh[1] + 1} Q${sh[0] - 1} ${sh[1] - 2.4} ${sh[0] + 5} ${sh[1] + 1} L47.4 ${82 + b} L32 ${83 + b} L33.6 ${62 + b}Z`, FPEN);
pen(k, `M${sh[0] + 3} ${sh[1] + 4} L45 ${82 + b}`, FPEN * 0.6);
paint(k, `M33.2 ${69 + b} L46.6 ${69 + b} L46.8 ${72.6 + b} L33 ${72.6 + b}Z`, SASH, FPEN * 0.7);
pen(k, `M${sh[0] + 2} ${sh[1]} Q38 ${36 + by} 34 ${39 + by} M38 ${58 + b} Q36 ${63 + by} 34 ${64 + by}`, FPEN * 0.8);
pen(k, `M40.4 ${36.6 + b} L40.2 ${41 + b} M43.4 ${36.8 + b} L43.6 ${40.8 + b}`, FPEN * 0.8);
const hc = [42.4, 31.6 + b];
const head = new Path2D(); head.ellipse(hc[0], hc[1], 3.6, 4.6, 0, 0, TAU);
shape(k, head, FPEN);
paint(k, `M${hc[0] - 12} ${hc[1] - 1.6} L${hc[0] + 0.6} ${hc[1] - 10.4} L${hc[0] + 12.4} ${hc[1] - 1.2} Q${hc[0]} ${hc[1] + 0.6} ${hc[0] - 12} ${hc[1] - 1.6}Z`, STRAW, FPEN * 0.8);
pen(k, `M${hc[0] + 0.6} ${hc[1] - 10.4} L${hc[0] - 6} ${hc[1] - 0.6} M${hc[0] + 0.6} ${hc[1] - 10.4} L${hc[0] + 6.4} ${hc[1] - 0.4}`, FPEN * 0.4);
const sN = [sh[0] + 1.6, sh[1] + 2.4];
limb(k, [sN, [sN[0] + 2, sN[1] + 15], [sN[0] + 5.4, sN[1] + 7]], 3.6, [0.2, 0.4], FPEN);
});
k.restore();
}
CELLS[10] = (k, w, h, u) => {
paper(k);
const fog = morning(u);
RIDGES.forEach((r, i) => {
const d = ridgeD(r.pts);
k.fillStyle = PAPER; k.fill(path(d + ` L${CW + 6} ${CH + 6} L-6 ${CH + 6}Z`));
k.globalAlpha = r.a; pen(k, d, SP * (0.8 + 0.1 * i)); pen(k, r.tex, FP * 0.8); k.globalAlpha = 1;
const base = r.pts.reduce((m, p) => Math.max(m, p[1]), 0);
mistBand(k, base - 26, base + 14, 0.55 + 0.4 * fog);
if (i === 1) cloudSea(k, u);
cloudLayer(k, u, i);
});
mistBand(k, 6, 150, 0.92 * fog);
cliff(k);
waterfall(k, u);
pool(k, u);
foam(k, u);
spray(k, u);
spume(k, u);
mistBand(k, 150, 214, 0.55 * fog, 196, CW);
pine(k, u);
ground(k);
k.save(); k.beginPath(); k.rect(-10, 0, CLIFF_X + 10, CH); k.clip();
walker(k, u);
k.restore();
drawRock(k, ROCK);
pen(k, `M200 182 Q230 184 266 182`, FP);
};
}
{
const SP = 1.1, FP = 0.6;
const W = TAU / CYC;
const HZ = 116;
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const rect = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z`;
const tauAt = dayClock([[0, 0.68], [1.3, 0.74], [2.4, 0.795], [4.4, 1.13], [5.4, 1.245], [5.9, 1.38], [6.4, 1.68]]);
const windAt = u => 0.3 + 0.12 * Math.sin(W * u) + 0.06 * Math.sin(3 * W * u + 1);
const ROWS = 13, WN = 3;
const mkRow = (t, y, ph) => ({ t, y, A: 0.3 + 1.9 * t, k: TAU / (30 + 70 * t), ph });
const ROW = Array.from({ length: ROWS }, (_, r) => {
const t = r / (ROWS - 1), row = mkRow(t, HZ + 3 + 88 * Math.pow(t, 1.5), rnd(r, 5) * TAU), segs = [];
let x = -10 - rnd(r, 1) * 30;
for (let i = 0; x < CW + 10; i++) {
const len = mix(10, 46, rnd(r, 10 + i * 2)) * mix(0.7, 1.2, t);
segs.push([x, x + len]);
x += len + mix(8, 30, rnd(r, 11 + i * 2)) * mix(1.6, 0.8, t);
}
return Object.assign(row, { segs });
});
const waveAt = (row, x, u) => row.y + row.A * Math.sin(row.k * x + WN * W * u + row.ph);
const slopeAt = (row, x, u) => row.A * row.k * Math.cos(row.k * x + WN * W * u + row.ph);
const BOAT = { x: 268, row: mkRow(0.52, 152, 1.3) };
const swing = sim([{ type: 'pendulum', k: 10, d: 1.1 }, { type: 'spring', k: 30, d: 4 }],
u => [2.3 * slopeAt(BOAT.row, BOAT.x, u), 0.6 * windAt(u)]);
const RED = hx('#b3412d'), RED_NIGHT = hx('#6e2a22'), WOOD = hx('#8b6a48');
const nightTint = (c, inkT, amt = 0.55) => mc(c, mc(c, [12, 16, 30], 0.6), inkT * amt);
const WARM = '255,226,168';
const WARMGLOW = [[0, '255,213,138', 0.75], [0.45, '255,184,92', 0.28], [1, '255,184,92', 0]];
let C = null;
const strokeP = (k, d, w = SP, a = 1) => { k.globalAlpha = a; k.lineWidth = w; k.strokeStyle = C.ink; k.stroke(path(d)); k.globalAlpha = 1; };
const shapeP = (k, d, w = SP, col = C.paper) => { const p = path(d); k.fillStyle = col; k.fill(p); k.lineWidth = w; k.strokeStyle = C.ink; k.stroke(p); };
const radial = (k, x, y, r, stops, alpha) => {
if (alpha < 0.004) return;
const g = k.createRadialGradient(x, y, 0, x, y, r);
stops.forEach(([o, c, a]) => g.addColorStop(o, `rgba(${c},${a})`));
k.globalAlpha = alpha; k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); k.globalAlpha = 1;
};
const STARS = Array.from({ length: 16 }, (_, i) => [8 + rnd(i, 41) * 520, 6 + rnd(i, 42) * 84, 0.5 + rnd(i, 43) * 0.6, 2 + Math.floor(rnd(i, 44) * 7)]);
function sky(k, F) {
const { P, u, tau } = F, tw = wrap(tau, 1);
const g = k.createLinearGradient(0, 0, 0, HZ);
g.addColorStop(0, css(P.top)); g.addColorStop(1, css(P.bot));
k.fillStyle = g; k.fillRect(-2, -2, CW + 4, HZ + 2);
if (P.night > 0.01) {
k.fillStyle = '#f5efda';
STARS.forEach(([x, y, r, n], i) => { k.globalAlpha = P.night * (0.55 + 0.45 * Math.sin(n * W * u + i)); k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); });
k.globalAlpha = 1;
}
k.save(); k.beginPath(); k.rect(-2, -2, CW + 4, HZ + 2); k.clip();
const s = (tw - 0.225) / 0.55;
if (s > -0.05 && s < 1.05) {
const x = 20 + 340 * s, y = HZ - 95 * Math.sin(Math.PI * clamp(s)) + (s < 0 || s > 1 ? 14 : 0);
radial(k, x, y, 44, [[0, '255,217,160', 0.55], [1, '255,217,160', 0]], 0.35 + 0.65 * P.sunset);
shapeP(k, oval(x, y, 10, 10), SP, css(mc(hx('#fbf3df'), hx('#df5a3a'), P.sunset)));
}
if (tau > 0.82 && tau < 1.22) {
const m = (tau - 0.82) / 0.4, x = 120 + 200 * m, y = HZ - 14 - 70 * Math.sin(Math.PI / 2 * m), r = 7;
k.save(); k.translate(x, y); k.rotate(-24 * Math.PI / 180); k.globalAlpha = smooth(0, 0.1, m) * smooth(1, 0.85, m);
k.fillStyle = '#f3ecd6'; k.fill(new Path2D(`M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r * 0.62} ${r} 0 1 0 0 ${-r}Z`));
k.restore();
}
k.restore();
k.globalAlpha = 0.42;
shapeP(k, `M-4 ${HZ} L-4 104 Q30 98 62 103 Q96 96 128 106 Q150 112 176 ${HZ}Z`, SP * 0.8);
shapeP(k, `M296 ${HZ} Q312 108 330 111 Q342 112 350 ${HZ}Z`, SP * 0.8);
k.globalAlpha = 1;
}
function waves(k, F, rows) {
rows.forEach(row => {
let d = '';
row.segs.forEach(([a, b]) => {
const n = Math.max(2, Math.ceil((b - a) / 5));
for (let i = 0; i <= n; i++) { const x = mix(a, b, i / n); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + waveAt(row, x, F.u).toFixed(2); }
});
strokeP(k, d, mix(0.5, 1.0, row.t), mix(0.5, 0.9, row.t));
});
}
function sea(k, F, lights, rows) {
const { P, u } = F;
const nt = smooth(0.4, 0.6, P.inkT);
k.fillStyle = css(mc(mc(P.paper, hx('#bfd0d8'), 0.32), mc(P.paper, hx('#0f1730'), 0.45), nt));
k.fillRect(-2, HZ, CW + 4, CH - HZ + 2);
strokeP(k, `M-2 ${HZ} L${CW + 2} ${HZ}`, SP * 0.8);
k.lineCap = 'round';
lights.forEach(([x, y0, w, a, n]) => {
if (a < 0.02) return;
for (let j = 0; j < n; j++) {
const y = y0 + j * 5, jit = Math.sin(2 * W * u + j * 1.7 + x * 0.1) * (1.5 + j * 0.5);
const ww = w * (1 - j * 0.06) * (0.7 + 0.3 * Math.sin(3 * W * u + j));
k.globalAlpha = a * (0.75 - j * 0.06); k.strokeStyle = '#ffcf7e'; k.lineWidth = 1.4 - j * 0.06;
k.beginPath(); k.moveTo(x - ww / 2 + jit, y); k.lineTo(x + ww / 2 + jit, y); k.stroke();
}
});
k.globalAlpha = 1;
waves(k, F, rows);
}
const LT = { x: 446, top: 50, base: 122, hw0: 10, hw1: 15 };
const LAMP = [LT.x, 38];
const towerX = (y, s) => LT.x + s * mix(LT.hw0, LT.hw1, (y - LT.top) / (LT.base - LT.top));
const band = (y0, y1) => `M${towerX(y0, -1)} ${y0} L${towerX(y0, 1)} ${y0} L${towerX(y1, 1)} ${y1} L${towerX(y1, -1)} ${y1}Z`;
const ROCK = 'M380 152 Q388 134 406 128 L426 122 Q446 118 470 120 Q498 116 520 121 L541 123 L541 170 Q522 165 502 170 Q474 163 446 168 Q416 160 380 152Z';
function headland(k, F, on) {
const { u, P } = F;
shapeP(k, ROCK);
strokeP(k, 'M396 140 q8 -4 14 -2 M420 132 l10 4 M470 128 q10 3 18 0 M500 140 q8 -3 16 2 M440 150 q12 4 22 0 M516 152 l12 -3', FP, 0.8);
let d = '';
[[384, 154], [412, 162], [444, 170], [476, 167], [508, 171]].forEach(([x, y], i) => {
const s = 0.5 + 0.5 * Math.sin(WN * W * u + i * 1.9), len = 6 + 8 * s;
d += `M${x - len} ${y + 2 - 2 * s} Q${x} ${y - 2 - 2 * s} ${x + len} ${y + 2 - 2 * s} `;
});
strokeP(k, d, FP * 1.3, 0.85);
const lit = smooth(0.2, 0.45, P.lamp);
strokeP(k, 'M510 98 L510 88 M514 98 L514 88', SP);
shapeP(k, rect(480, 104, 516, 121));
shapeP(k, 'M475 105 L498 92 L521 105Z');
strokeP(k, 'M482 101 L514 101 M488 97 L508 97', FP, 0.8);
k.fillStyle = css(mc(C.paperArr, hx('#ffd58a'), lit * 0.92)); k.fillRect(487, 108, 9, 7);
strokeP(k, `${rect(487, 108, 496, 115)} M491.5 108 L491.5 115`, FP);
shapeP(k, rect(502, 110, 509, 121), FP);
shapeP(k, `M${towerX(LT.top, -1)} ${LT.top} L${towerX(LT.top, 1)} ${LT.top} L${towerX(LT.base, 1)} ${LT.base} L${towerX(LT.base, -1)} ${LT.base}Z`);
shapeP(k, band(64, 74), SP, C.red);
shapeP(k, band(92, 102), SP, C.red);
shapeP(k, rect(442, 108, 450, 122), FP);
shapeP(k, rect(444, 81, 448, 86), FP);
shapeP(k, rect(431, 46, 461, 50));
strokeP(k, 'M433 46 L433 40 M439 46 L439 40 M453 46 L453 40 M459 46 L459 40 M432 40 L460 40', FP);
k.fillStyle = css(mc(C.paperArr, hx('#fff1c9'), on)); k.fillRect(438, 30, 16, 16);
strokeP(k, `${rect(438, 30, 454, 46)} M443 30 L443 46 M449 30 L449 46`, FP * 1.4);
shapeP(k, 'M435 30 Q446 16 457 30Z', SP, C.red);
strokeP(k, 'M446 21 L446 14', SP);
shapeP(k, oval(446, 13.5, 1.4, 1.4), FP);
}
const DECK = 146, PIER_END = 236;
const PILES = [8, 42, 76, 110, 144, 178, 212];
function pier(k) {
PILES.forEach(x => shapeP(k, rect(x - 2.5, DECK + 4, x + 2.5, CH + 2)));
let d = '';
for (let i = 0; i < PILES.length - 1; i++) { const a = PILES[i] + 2.5, b = PILES[i + 1] - 2.5; d += `M${a} ${DECK + 8} L${b} ${DECK + 26} M${a} ${DECK + 26} L${b} ${DECK + 8} `; }
strokeP(k, d, FP, 0.8);
shapeP(k, rect(228, 128, 233, CH + 2));
shapeP(k, rect(-4, DECK, PIER_END, DECK + 5));
d = '';
for (let x = 4; x < PIER_END; x += 9) d += `M${x} ${DECK + 0.8} L${x} ${DECK + 4.2} `;
strokeP(k, d, FP, 0.7);
shapeP(k, rect(219, 140, 224, DECK), FP);
shapeP(k, oval(221.5, 140, 3.4, 1.4), FP);
shapeP(k, 'M176 146 L178 134 Q184 131 190 134 L192 146Z');
strokeP(k, 'M177 140 L191 140 M180 135 L180 146 M184 133 L184 146 M188 135 L188 146', FP, 0.8);
shapeP(k, oval(204, 143, 7, 3));
strokeP(k, `${oval(204, 143, 4.4, 1.8)} ${oval(204, 143, 1.8, 0.7)}`, FP, 0.8);
}
const NA = [40, 92], NB = [150, 94];
function net(k, s, u) {
strokeP(k, `M${NA[0]} ${DECK} L${NA[0]} ${NA[1] - 4} M${NB[0]} ${DECK} L${NB[0]} ${NB[1] - 4}`, SP * 1.3);
const dx = s * 48;
const P = (i, j) => {
const top = [mix(NA[0], NB[0], i), mix(NA[1], NB[1], i) + 9 * Math.sin(Math.PI * i)];
const hem = 40 - 6 * Math.sin(Math.PI * i) + 1.2 * Math.sin(4 * W * u + i * 7);
return [top[0] - dx * j * j * (0.6 + 0.4 * Math.sin(Math.PI * i)) + 1.5 * j * Math.sin(5 * W * u + i * 5), top[1] + hem * j];
};
strokeP(k, `M${pt(NA)} Q${(NA[0] + NB[0]) / 2} ${(NA[1] + NB[1]) / 2 + 18} ${pt(NB)}`, FP * 1.4);
let d = '';
const N = 14, R = 0.35;
for (let f = -1; f <= 1; f += 2) for (let m = -3; m <= N + 3; m++) {
let started = false;
for (let j = 0; j <= 1.0001; j += 0.125) {
const i = m / N + f * R * j;
if (i < 0 || i > 1) { started = false; continue; }
d += (started ? 'L' : 'M') + pt(P(i, j)); started = true;
}
}
strokeP(k, d, FP, 0.75);
let hem = '', fl = '';
for (let n = 0; n <= 20; n++) hem += (n ? 'L' : 'M') + pt(P(n / 20, 1));
strokeP(k, hem, FP * 1.4);
for (let n = 1; n < 8; n++) { const [x, y] = P(n / 8, 1); fl += oval(x, y + 1, 2, 1.4); }
shapeP(k, fl, FP);
}
const HULL = 'M-34 -5 L26 -5 Q33 -6 37 -12 Q35 -2 28 4 L-28 4 Q-33 3 -34 -5Z';
const toWorld = (bx, by, a, p) => [bx + p[0] * Math.cos(a) - p[1] * Math.sin(a), by + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
function boat(k, F, a, on) {
const by = waveAt(BOAT.row, BOAT.x, F.u) - 1;
const stern = toWorld(BOAT.x, by, a, [-31, -5]);
strokeP(k, `M230.5 132 Q${(230.5 + stern[0]) / 2} ${Math.max(132, stern[1]) + 7} ${pt(stern)}`, FP * 1.3);
k.save(); k.translate(BOAT.x, by); k.rotate(a);
strokeP(k, 'M-30 -5 L-46 7', SP);
shapeP(k, 'M-22 -5 L-22 -12 Q-10 -18 2 -12 L2 -5Z');
strokeP(k, 'M-18 -13.8 L-18 -5 M-10 -15.6 L-10 -5 M-2 -14.6 L-2 -5', FP, 0.8);
shapeP(k, HULL, SP, C.wood);
strokeP(k, 'M-32 -2 L31 -2 M-14 -5 L-14 4 M10 -5 L10 4', FP);
strokeP(k, 'M29 -5 L29 -19 Q29 -21 31 -21', SP * 0.9);
shapeP(k, 'M30.4 -20 L34.6 -20 Q36 -17 34.6 -14 L30.4 -14 Q29 -17 30.4 -20Z', FP * 1.2, css(mc(C.paperArr, hx('#ffd38a'), on)));
k.restore();
return toWorld(BOAT.x, by, a, [32.5, -17]);
}
const GULLS = [
{ perch: [230.5, 128], dir: -1, c: [300, 66], r: [86, 16], n: 1, ph: 0.4, land: [1.5, 2.2, 5.5, 6.05] },
{ perch: [221.5, 138.6], dir: 1, c: [170, 50], r: [54, 12], n: -2, ph: 2.6, land: [1.7, 2.45, 5.65, 6.2] },
];
function gull(k, g, u) {
const [l0, l1, t0, t1] = g.land, landed = smooth(l0, l1, u) * smooth(t1, t0, u);
const th = g.n * W * u + g.ph;
const fly = [g.c[0] + g.r[0] * Math.cos(th), g.c[1] + g.r[1] * Math.sin(th) + 3 * Math.sin(2 * th)];
const e = ease(landed), x = mix(fly[0], g.perch[0], e), y = mix(fly[1], g.perch[1] - 5, e);
if (landed > 0.93) {
const [px, py] = g.perch, s = g.dir;
strokeP(k, `M${px - 1} ${py} L${px - 1} ${py - 3} M${px + 1} ${py} L${px + 1} ${py - 3}`, FP);
shapeP(k, `M${px - 6 * s} ${py - 5} Q${px - 2 * s} ${py - 2} ${px + 3 * s} ${py - 4} Q${px + 5 * s} ${py - 6} ${px + 4 * s} ${py - 8} Q${px} ${py - 9} ${px - 6 * s} ${py - 5}Z`, FP * 1.4);
shapeP(k, oval(px + 4.4 * s, py - 9.4, 2, 1.9), FP * 1.4);
strokeP(k, `M${px + 6.2 * s} ${py - 9.6} L${px + 8.6 * s} ${py - 9.2} M${px - 4 * s} ${py - 6.4} Q${px} ${py - 5} ${px + 3 * s} ${py - 6}`, FP);
return;
}
const flap = mix(Math.sin(22 * W * u + g.ph * 3) > 0 ? 1 : -0.5, 0.5, e), s = 7 * (1 - 0.3 * e);
strokeP(k, `M${x - s} ${y - 3 * flap} Q${x - s * 0.45} ${y - 4 * flap - 1} ${x} ${y} Q${x + s * 0.45} ${y - 4 * flap - 1} ${x + s} ${y - 3 * flap}`, SP);
k.fillStyle = C.ink; k.beginPath(); k.ellipse(x, y + 0.4, 1.6, 1, 0, 0, TAU); k.fill();
}
const beamOn = u => smooth(1.5, 1.75, u) * smooth(5.55, 5.3, u);
const beamEnd = th => [LAMP[0] + 330 * Math.cos(th), HZ + 4 + 30 * (1 + Math.sin(th)) / 2];
function beam(k, th, a) {
const c = Math.abs(Math.cos(th));
if (a * c < 0.01) return;
const [ex, ey] = beamEnd(th), dx = ex - LAMP[0], dy = ey - LAMP[1], L = Math.hypot(dx, dy);
const nx = -dy / L, ny = dx / L, w0 = 3, w1 = 10 + 22 * c;
const g = k.createLinearGradient(LAMP[0], LAMP[1], ex, ey);
g.addColorStop(0, `rgba(${WARM},0.55)`); g.addColorStop(1, `rgba(${WARM},0.05)`);
k.globalAlpha = a * (0.3 + 0.7 * c); k.fillStyle = g;
k.fill(new Path2D(`M${LAMP[0] + nx * w0} ${LAMP[1] + ny * w0} L${ex + nx * w1} ${ey + ny * w1} L${ex - nx * w1} ${ey - ny * w1} L${LAMP[0] - nx * w0} ${LAMP[1] - ny * w0}Z`));
k.globalAlpha = 1;
k.save(); k.translate(ex, ey + 3); k.scale(46 * (0.5 + 0.5 * c), 5); radial(k, 0, 0, 1, WARMGLOW, a * c * 0.8); k.restore();
}
const BACK_ROWS = ROW.filter(r => r.y < BOAT.row.y + 2), FRONT_ROWS = ROW.filter(r => r.y >= BOAT.row.y + 2);
CELLS[11] = (k, w, h, u) => {
const tau = wrap(tauAt(u), 1), P = palette(tau);
const F = { u, tau, P };
C = { paper: css(P.paper), ink: css(P.ink), red: css(mc(RED, RED_NIGHT, P.inkT)), wood: css(nightTint(WOOD, P.inkT)), paperArr: P.paper };
const [rollA, netS] = swing(u);
const bOn = beamOn(u), boatOn = smooth(0.3, 0.55, P.lamp);
const th0 = 2 * W * u + 0.6, beams = [th0, th0 + Math.PI];
k.save();
k.lineCap = 'round'; k.lineJoin = 'round';
sky(k, F);
const ts = (tau - 0.225) / 0.55, sunX = 20 + 340 * clamp(ts);
const sunRefl = smooth(0.12, 0.02, Math.abs(clamp(ts) - 1)) * smooth(1.04, 1, ts) * P.sunset;
const lights = [[sunX, HZ + 3, 26, sunRefl, 8], [BOAT.x + 33, 158, 7, boatOn, 4]];
sea(k, F, lights, BACK_ROWS);
beams.forEach(th => { if (Math.sin(th) < 0) beam(k, th, bOn); });
pier(k);
net(k, netS, u);
const lampAt = boat(k, F, rollA, boatOn);
waves(k, F, FRONT_ROWS);
headland(k, F, bOn);
beams.forEach(th => { if (Math.sin(th) >= 0) beam(k, th, bOn); });
const flash = Math.max(...beams.map(th => Math.pow(Math.max(0, Math.sin(th)), 10)));
radial(k, LAMP[0], LAMP[1], 22 + 14 * flash, WARMGLOW, bOn * (0.6 + 0.4 * flash));
radial(k, lampAt[0], lampAt[1], 14, WARMGLOW, boatOn * 0.9);
radial(k, 491.5, 111.5, 16, WARMGLOW, smooth(0.2, 0.45, P.lamp) * 0.7);
GULLS.forEach(g => gull(k, g, u));
k.restore();
};
}
{
const SP = 1.2, FP = 0.6;
const INDIGO = '#34507a', CARROT = '#c8643b';
const TOP = 150;
const W13 = TAU / CYC;
const CHOPS = 8, CH0 = 0.1, CHP = 0.29;
const SW = 5, CA0 = 196, CA1 = 250;
const cutX = i => CA1 - SW * (i + 1);
const hitT = i => CH0 + i * CHP + 0.3 * CHP;
const cutsDone = u => { let n = 0; for (let i = 0; i < CHOPS; i++) if (u >= hitT(i)) n++; return n; };
const LID_UP = [3.15, 3.35], LID_DOWN = [4.05, 4.3];
const TILT = [3.25, 3.55, 4.0, 4.25];
const BUMPS = [0.55, 1.25, 1.85, 2.4, 4.9, 5.45, 5.95];
const BUMP_LEN = 0.22;
const track = keys => u => {
if (u <= keys[0][0]) return keys[0][1];
for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
const [t0, a] = keys[i - 1], [t1, b] = keys[i], s = t1 > t0 ? ease((u - t0) / (t1 - t0)) : 1;
return [mix(a[0], b[0], s), mix(a[1], b[1], s)];
}
return keys[keys.length - 1][1];
};
const win = (u, a, b) => smooth(a[0], a[1], u) * (1 - smooth(b[0], b[1], u));
const PIV0 = [262, TOP], PIV1 = [270, 128], TH1 = 0.3, BL = 74, BT = 6;
const tiltAt = u => smooth(TILT[0], TILT[1], u) * (1 - smooth(TILT[2], TILT[3], u));
const boardXf = u => { const b = tiltAt(u); return { p: lerpP(PIV0, PIV1, b), th: TH1 * b }; };
const toWorld = (xf, lx, ly) => {
const c = Math.cos(xf.th), s = Math.sin(xf.th);
return [xf.p[0] + lx * c - ly * s, xf.p[1] + lx * s + ly * c];
};
const KNIFE_DOWN = [262, 154];
const rightKeys = track([
[CH0 + CHOPS * CHP, [cutX(CHOPS - 1), 112]], [2.5, [cutX(CHOPS - 1), 112]], [2.75, KNIFE_DOWN], [2.85, KNIFE_DOWN],
[LID_UP[0], [300, 118]], [LID_UP[1], [306, 96]], [LID_DOWN[0], [306, 96]], [LID_DOWN[1], [300, 118]], [4.38, [300, 118]],
[4.55, KNIFE_DOWN], [4.62, KNIFE_DOWN], [5.4, [cutX(0), 112]], [CYC, [cutX(0), 112]],
]);
const chopY = s => s < 0.3 ? 112 + 18 * s * s / 0.09 : s < 0.45 ? 130 : 130 - 18 * ease((s - 0.45) / 0.55);
const rightHand = u => {
if (u < CH0) return [cutX(0), 112];
const f = (u - CH0) / CHP, i = Math.floor(f);
if (i >= CHOPS) return rightKeys(u);
const s = f - i, x0 = cutX(i), x1 = cutX(Math.min(CHOPS - 1, i + 1));
return [s < 0.45 ? x0 : mix(x0, x1, ease((s - 0.45) / 0.55)), chopY(s)];
};
const knifeAng = u => Math.PI / 2 * win(u, [2.55, 2.75], [4.62, 4.82]);
const knifeHeld = u => !(u > 2.75 && u < 4.55);
const REST_L = [200, 138], BASKET = [168, 134];
const leftKeys = track([
[0, REST_L], [2.45, REST_L], [2.6, [197, 138]], [2.85, [170, 120]], [2.95, BASKET], [TILT[0], [191, 147]],
[TILT[3], [191, 147]], [4.45, [200, 142]], [4.7, [170, 122]], [4.8, BASKET], [5.25, REST_L], [CYC, REST_L],
]);
const leftHand = u => u >= TILT[0] && u <= TILT[3] ? toWorld(boardXf(u), -BL + 3, -BT / 2) : leftKeys(u);
const bumpAt = u => {
for (const b of BUMPS) { const s = (u - b) / BUMP_LEN; if (s >= 0 && s < 1) return s; }
return -1;
};
const LID_REST = [300, 132], KNOB = 14;
const lidPose = u => {
const off = win(u, LID_UP, LID_DOWN);
if (off > 0) {
const h = rightHand(u);
return { c: lerpP(LID_REST, [h[0], h[1] + KNOB], off), a: 0.35 * off };
}
const s = bumpAt(u);
if (s < 0) return { c: LID_REST, a: 0 };
const lift = 2.8 * Math.sin(Math.PI * s) + 0.6 * Math.max(0, Math.sin(Math.PI * (s * 2 - 1)));
return { c: [LID_REST[0], LID_REST[1] - lift], a: 0.05 * Math.sin(TAU * s) };
};
const JOLTS = [...Array.from({ length: CHOPS }, (_, i) => [hitT(i), 3]), ...BUMPS.map(b => [b + BUMP_LEN, 1.6]), [LID_DOWN[1], 3]];
const jolt = u => JOLTS.reduce((f, [t, a]) => { const d = wrap(u - t + CYC / 2) - CYC / 2; return f + a * Math.exp(-(d / 0.03) * (d / 0.03)); }, 0);
const HANG = [{ x: 40, k: 10 }, { x: 70, k: 12 }, { x: 100, k: 9 }, { x: 132, k: 14 }];
const sway = sim(HANG.map(h => ({ type: 'pendulum', k: h.k, d: 1.1 })), u => HANG.map((h, i) => jolt(u) * (i % 2 ? -1 : 1)));
const PUFFS = [];
BUMPS.forEach((b, i) => [[268, -1], [332, 1]].forEach(([x, dir], j) =>
PUFFS.push({ t0: b + 0.05, x, y: 130, vx: dir * (6 + 4 * rnd(i, j)), vy: 14 + 6 * rnd(i, j + 5), r0: 3, life: 1.3, ph: rnd(i, j + 9) * 6 })));
for (let j = 0; j < 7; j++) PUFFS.push({ t0: LID_UP[0] + 0.05 + j * 0.11, x: 284 + 32 * rnd(j, 21), y: 128, vx: -4 + 8 * rnd(j, 22), vy: 26 + 12 * rnd(j, 23), r0: 4, life: 1.6, ph: rnd(j, 24) * 6 });
const puffPath = (x, y, r, ph, age) => {
const P = [];
for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = r * (1 + 0.16 * Math.sin(a * 3 + ph + age)); P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]); }
return new Path2D('M' + P.map(pt).join('L') + 'Z');
};
function steam(k, u) {
PUFFS.forEach(p => {
const age = wrap(u - p.t0);
if (age > p.life) return;
const x = p.x + p.vx * age + Math.sin(age * 1.2 + p.ph) * 2, y = p.y - p.vy * age + 3 * age * age;
const a = (1 - age / p.life) * smooth(0, 0.2, age), d = puffPath(x, y, p.r0 + 2.2 * age * 2, p.ph, age);
k.globalAlpha = a * 0.85; k.fillStyle = PAPER; k.fill(d);
k.globalAlpha = a * 0.6; pen(k, d, FP);
});
const on = 1 - win(u, [LID_UP[0], LID_UP[0] + 0.1], [LID_DOWN[1] - 0.1, LID_DOWN[1]]);
if (on > 0.01) for (let i = 0; i < 2; i++) {
let prev = null;
for (let j = 0; j <= 10; j++) {
const t = j / 10, p = [296 + i * 7 + 2.6 * Math.sin(TAU * 1.3 * t - 3 * W13 * u + i * 2) * t, LID_REST[1] - KNOB - 3 - 40 * t];
if (prev) { k.globalAlpha = on * 0.55 * (1 - t); pen(k, `M${pt(prev)}L${pt(p)}`, FP * 1.1); }
prev = p;
}
}
k.globalAlpha = 1;
}
const BACK = 146, FRONT = 156;
const POT = { x: 300, rim: 134, hw: 34, bot: 152 };
const WIN = { x0: 360, y0: 26, x1: 470, y1: 104 };
const SMOKE = Array.from({ length: 10 }, (_, j) => ({ t0: j * CYC / 10, ph: rnd(j, 31) * 6, dx: 4 + 4 * rnd(j, 32) }));
function windowView(k, u) {
const { x0, y0, x1, y1 } = WIN;
k.save(); k.beginPath(); k.rect(x0, y0, x1 - x0, y1 - y0); k.clip();
k.fillStyle = '#eef0ea'; k.fillRect(x0, y0, x1 - x0, y1 - y0);
k.globalAlpha = 0.45; pen(k, `M${x0} 70 Q${x0 + 30} 56 ${x0 + 58} 64 T${x1} 58`, FP); k.globalAlpha = 1;
SMOKE.forEach(p => {
const age = wrap(u - p.t0), life = CYC;
const x = 446 + p.dx * age + Math.sin(age * 0.9 + p.ph) * 2.5, y = 62 - 9 * age;
const a = smooth(0, 0.4, age) * (1 - age / life), d = puffPath(x, y, 3 + 1.6 * age, p.ph, age);
k.globalAlpha = a * 0.9; k.fillStyle = '#eef0ea'; k.fill(d);
k.globalAlpha = a * 0.55; pen(k, d, FP);
});
k.globalAlpha = 1;
shape(k, `M436 66 L446 66 L446 86 L436 86 Z`, FP * 1.6);
shape(k, `M${x0 - 4} 104 L${x0 - 4} 88 L392 80 L478 80 L478 104 Z`, SP);
for (let x = 368; x < 478; x += 7) pen(k, `M${x} 82 L${x - 2} 104`, FP * 0.8);
k.restore();
pen(k, `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1} Z`, SP * 1.2);
for (let i = 1; i < 4; i++) inkLine(k, x0 + (x1 - x0) * i / 4, y0, x0 + (x1 - x0) * i / 4, y1, FP * 1.4, i, 0.2);
inkLine(k, x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, FP * 1.4, 7, 0.2);
inkLine(k, x0 - 6, y1 + 4, x1 + 6, y1 + 4, SP, 8, 0.3);
}
function utensils(k, u) {
inkLine(k, 22, 24, 152, 24, SP * 1.2, 3, 0.25);
blot(k, `M20 21 L24 21 L24 27 L20 27 Z`); blot(k, `M150 21 L154 21 L154 27 L150 27 Z`);
const ang = sway(u);
const ITEMS = [
k2 => { pen(k2, 'M0 2 L0 34', FP * 1.8); shape(k2, 'M-6 34 Q-6 43 0 43 Q6 43 6 34 Z', FP * 1.6); },
k2 => { pen(k2, 'M0 2 L0 28', FP * 1.8); shape(k2, 'M-5 28 L5 28 L6 42 L-6 42 Z', FP * 1.6); pen(k2, 'M-2 31 L-2 39 M2 31 L2 39', FP); },
k2 => { pen(k2, 'M0 2 L0 18', FP * 2.2); shape(k2, 'M-11 18 L11 18 Q11 34 0 34 Q-11 34 -11 18 Z', SP); pen(k2, 'M-8 22 Q0 26 8 22', FP); },
k2 => { pen(k2, 'M0 2 L0 20', FP * 2); for (const s of [-1, -0.4, 0.4, 1]) pen(k2, `M0 20 Q${7 * s} 30 0 40`, FP); },
];
HANG.forEach((h, i) => {
k.save(); k.translate(h.x, 24); k.rotate(ang[i] * 1.6);
pen(k, 'M0 0 Q2 1 1 3 Q0 4 0 2', FP);
ITEMS[i](k);
k.restore();
});
}
function counter(k) {
shape(k, `M-2 ${BACK} L258 ${BACK} L258 ${CH + 2} L-2 ${CH + 2} Z`, SP);
inkLine(k, -2, FRONT, 258, FRONT, SP, 11, 0.3);
for (const x of [86, 172]) inkLine(k, x, FRONT, x, CH, FP * 1.4, x, 0.25);
for (const x of [76, 96, 162, 182]) pen(k, `M${x} 176 L${x} 184`, SP * 1.4);
for (let i = 0; i < 6; i++) { const y = FRONT + 12 + i * 8; k.globalAlpha = 0.35; pen(k, `M${8 + 31 * (i % 3)} ${y} q10 -1 18 0`, FP); }
k.globalAlpha = 1;
}
function stove(k, u) {
shape(k, `M258 ${BACK} L346 ${BACK} L346 ${CH + 2} L258 ${CH + 2} Z`, SP);
inkLine(k, 258, FRONT, 346, FRONT, SP, 13, 0.3);
for (let r = 0; r < 6; r++) {
const y = FRONT + 8 * (r + 1); k.globalAlpha = 0.45; pen(k, `M258 ${y} L346 ${y}`, FP);
for (let x = 262 + (r % 2) * 11; x < 346; x += 22) pen(k, `M${x} ${y - 8} L${x} ${y}`, FP);
}
k.globalAlpha = 1;
const door = `M284 ${CH + 2} L284 182 Q300 168 316 182 L316 ${CH + 2} Z`;
blot(k, door);
const f = i => 7 + 3 * Math.sin(W13 * (5 + i) * u + i * 2);
paint(k, `M287 ${CH} Q290 ${CH - f(0)} 293 ${CH - 4} Q296 ${CH - 4 - f(1)} 301 ${CH - 5} Q305 ${CH - 2 - f(2)} 313 ${CH} Z`, CARROT, FP);
}
function waterJar(k) {
shape(k, `M384 ${CH + 2} Q372 170 388 150 L432 150 Q448 170 436 ${CH + 2} Z`, SP);
pen(k, 'M386 150 Q410 156 434 150', FP * 1.4);
pen(k, 'M392 166 Q410 170 428 166', FP);
pen(k, 'M420 148 L452 128', FP * 1.8);
shape(k, 'M410 146 Q412 140 420 142 Q426 148 418 151 Q410 151 410 146 Z', FP * 1.4);
}
const CR = x => mix(4.2, 1.6, (x - CA0) / (CA1 - CA0));
const carrotD = (x0, x1, dx = 0, dy = 0) => {
const y = x => BACK - 2 - CR(x) + dy;
return `M${x0 + dx} ${y(x0) - CR(x0)} L${x1 + dx} ${y(x1) - CR(x1)} Q${x1 + dx + 1.6} ${y(x1)} ${x1 + dx} ${y(x1) + CR(x1)} L${x0 + dx} ${y(x0) + CR(x0)} Q${x0 + dx - 1.4} ${y(x0)} ${x0 + dx} ${y(x0) - CR(x0)} Z`;
};
const leaves = (dx, dy) => `M${CA0 + dx} ${BACK - 6 + dy} q-6 -3 -11 -9 M${CA0 + dx} ${BACK - 7 + dy} q-3 -5 -4 -12 M${CA0 + dx} ${BACK - 6 + dy} q-8 0 -13 -3`;
function wholeCarrot(k, x1, dx, dy) {
paint(k, carrotD(CA0, x1, dx, dy), CARROT, FP * 1.4);
for (let x = CA0 + 9; x < x1 - 3; x += 11) { k.globalAlpha = 0.55; pen(k, `M${x + dx} ${BACK - 2 - 2 * CR(x) + 1 + dy} l1 2`, FP * 0.8); }
k.globalAlpha = 1;
pen(k, leaves(dx, dy), FP * 1.2);
}
const BOARD_PIV0_X = PIV0[0];
const SLIDE_A = 320, SLIDE_T0 = TILT[0] + 0.15;
function slicePose(i, u) {
const t = u - hitT(i);
const fall = smooth(0, 0.1, t);
let lx = cutX(i) + SW / 2 + 1.4 * fall - BOARD_PIV0_X;
const st = u - SLIDE_T0 - 0.015 * i;
if (st > 0) lx += 0.5 * SLIDE_A * st * st;
return { lx, rot: 0.22 * fall + (st > 0 ? 0.6 * st : 0), st };
}
const offBoard = u => {
if (u > TILT[3]) return [];
const out = [];
for (let i = 0; i < cutsDone(u); i++) { const s = slicePose(i, u); if (s.lx > 1) out.push([i, s]); }
return out;
};
function boardAndSlices(k, u) {
const xf = boardXf(u), n = cutsDone(u);
k.save(); k.translate(xf.p[0], xf.p[1]); k.rotate(xf.th);
shape(k, `M${-BL} ${-BT} L0 ${-BT} L0 0 L${-BL} 0 Z`, SP);
pen(k, `M${-BL + 3} ${-BT + 2.4} L-3 ${-BT + 2.4}`, FP * 0.7);
k.restore();
for (let i = 0; i < n; i++) {
if (u > TILT[3]) break;
const s = slicePose(i, u), r = CR(cutX(i) + SW / 2);
if (s.lx > 1) continue;
const c = toWorld(xf, s.lx, -BT - r);
k.save(); k.translate(c[0], c[1]); k.rotate(xf.th + s.rot);
paint(k, `M${-SW / 2} ${-r} L${SW / 2} ${-r * 0.9} L${SW / 2} ${r * 0.9} L${-SW / 2} ${r} Z`, CARROT, FP * 1.2);
k.restore();
}
}
function fallingSlices(k, u, list) {
const xf = boardXf(u), end = toWorld(xf, 0, -BT - 2);
list.forEach(([i, s]) => {
const over = s.lx - 1, v = Math.sqrt(2 * SLIDE_A * Math.max(over, 0.01));
const tf = over / Math.max(v, 1);
const x = end[0] + v * Math.cos(xf.th) * tf, y = end[1] + v * Math.sin(xf.th) * tf + 0.5 * 600 * tf * tf;
if (y > POT.rim + 6) return;
const r = CR(cutX(i) + SW / 2);
k.save(); k.translate(x, y); k.rotate(s.rot * 2);
paint(k, `M${-SW / 2} ${-r} L${SW / 2} ${-r} L${SW / 2} ${r} L${-SW / 2} ${r} Z`, CARROT, FP * 1.2);
k.restore();
});
}
function basketBack(k) {
pen(k, 'M146 124 Q166 118 186 124', FP * 1.4);
pen(k, 'M152 124 q2 -10 8 -12 M160 123 q0 -12 5 -15 M172 123 q4 -9 10 -10', FP * 1.1);
}
function basketFront(k) {
shape(k, 'M146 124 Q166 130 186 124 L182 150 Q166 153 150 150 Z', SP);
k.save(); k.clip(path('M146 124 Q166 130 186 124 L182 150 Q166 153 150 150 Z'));
k.globalAlpha = 0.55;
for (let x = 136; x < 196; x += 5) { pen(k, `M${x} 124 L${x + 10} 152`, FP * 0.8); pen(k, `M${x + 10} 124 L${x} 152`, FP * 0.8); }
k.restore(); k.globalAlpha = 1;
pen(k, 'M146 124 Q166 130 186 124', SP * 1.3);
}
function pot(k) {
const { x, rim, hw, bot } = POT;
shape(k, `M${x - hw} ${rim} L${x + hw} ${rim} Q${x + hw + 6} ${rim + 12} ${x + hw - 4} ${bot} L${x - hw + 4} ${bot} Q${x - hw - 6} ${rim + 12} ${x - hw} ${rim} Z`, SP);
pen(k, `M${x - hw - 4} ${rim + 5} q-5 0 -5 3 M${x + hw + 4} ${rim + 5} q5 0 5 3`, SP);
pen(k, `M${x - hw + 2} ${rim + 3} L${x + hw - 2} ${rim + 3}`, FP * 0.8);
}
function lid(k, u) {
const L = lidPose(u);
k.save(); k.translate(L.c[0], L.c[1]); k.rotate(L.a);
shape(k, `M${-POT.hw - 2} 0 Q0 -16 ${POT.hw + 2} 0 Z`, SP);
shape(k, `M-4 -10 L4 -10 L3 -${KNOB} L-3 -${KNOB} Z`, FP * 1.6);
k.restore();
}
function knife(k, at, ang) {
k.save(); k.translate(at[0], at[1]); k.rotate(ang);
blot(k, 'M-1.4 -8 L1.4 -8 L1.4 0 L-1.4 0 Z');
shape(k, 'M-2 0 L2.6 0 L2.6 15 Q0 15 -2 12.5 Z', FP * 1.4);
k.restore();
}
const lean = u => -14 * (win(u, [2.5, 2.75], [2.95, 3.15]) + win(u, [4.45, 4.7], [4.85, 5.2])) + 6 * win(u, [3.05, 3.2], [4.3, 4.5]);
const BODY_X = 228, SHO_Y = 80, SHO_W = 16, UPPER = 38, FORE = 36, ARM_W = 7.4;
const elbow = (s, hd, side) => {
if (side > 0) return knee(s, hd, UPPER, FORE);
const e = knee([-s[0], s[1]], [-hd[0], hd[1]], UPPER, FORE);
return [-e[0], e[1]];
};
function body(k, u) {
const L = lean(u), sx = BODY_X + L;
shape(k, `M${sx - SHO_W} ${SHO_Y} Q${sx} ${SHO_Y - 5} ${sx + SHO_W} ${SHO_Y} L${BODY_X + 21} 152 L${BODY_X - 21} 152 Z`, SP);
paint(k, `M${sx - 10} 98 L${sx + 10} 98 L${BODY_X + 18} 152 L${BODY_X - 18} 152 Z`, INDIGO, FP * 1.4);
pen(k, `M${sx - 10} 98 L${sx - 5} ${SHO_Y - 4} M${sx + 10} 98 L${sx + 5} ${SHO_Y - 4}`, FP * 1.2);
pen(k, `M${BODY_X - 19} 122 L${BODY_X + 19} 122`, FP * 1.2);
const hx = sx + L * 0.15;
pen(k, `M${sx - 3.5} ${SHO_Y - 3} L${hx - 3} ${SHO_Y - 12} M${sx + 3.5} ${SHO_Y - 3} L${hx + 3} ${SHO_Y - 12}`, SP);
blot(k, `M${hx - 4.5} 38 a5 4.4 0 1 1 9 0 a5 4.4 0 1 1 -9 0 Z`);
shape(k, `M${hx - 8.6} 56 a8.6 11 0 1 1 17.2 0 a8.6 11 0 1 1 -17.2 0 Z`, SP);
blot(k, `M${hx - 8.6} 54 Q${hx - 8} 44 ${hx} 45 Q${hx + 8} 44 ${hx + 8.6} 54 Q${hx + 9.6} 42 ${hx} 42 Q${hx - 9.6} 42 ${hx - 8.6} 54 Z`);
}
function arms(k, u) {
const sx = BODY_X + lean(u);
[[-1, leftHand(u)], [1, rightHand(u)]].forEach(([side, hd]) => {
const s = [sx + side * (SHO_W - 3), SHO_Y + 2], e = elbow(s, hd, side);
limb(k, [s, e, hd], ARM_W, [0.6, 1.2], SP);
shape(k, `M${hd[0] - 3.6} ${hd[1]} a3.6 3.2 0 1 1 7.2 0 a3.6 3.2 0 1 1 -7.2 0 Z`, FP * 1.4);
});
}
const STUB = [2.45, 2.95], FRESH = [4.8, 5.25];
function carrots(k, u, onBoard) {
const hd = leftHand(u), off = [hd[0] - REST_L[0], hd[1] - REST_L[1]], n = cutsDone(u);
if (onBoard) {
if (u < STUB[0]) wholeCarrot(k, n ? cutX(n - 1) : CA1, 0, 0);
else if (u >= FRESH[1]) wholeCarrot(k, CA1, 0, 0);
return;
}
if (u >= STUB[0] && u < STUB[1] + 0.05) wholeCarrot(k, cutX(CHOPS - 1), off[0], off[1]);
if (u >= FRESH[0] && u < FRESH[1]) wholeCarrot(k, CA1, off[0], off[1]);
}
CELLS[12] = (k, w, h, u) => {
paper(k);
k.globalAlpha = 0.35;
inkLine(k, 0, 112, CW, 112, FP, 41, 0.3);
for (const [x, y] of [[20, 70], [150, 54], [500, 40], [508, 128], [190, 126]]) pen(k, `M${x} ${y} l14 0`, FP);
k.globalAlpha = 1;
windowView(k, u);
utensils(k, u);
body(k, u);
counter(k);
stove(k, u);
waterJar(k);
basketBack(k);
carrots(k, u, false);
fallingSlices(k, u, offBoard(u));
pot(k);
lid(k, u);
boardAndSlices(k, u);
carrots(k, u, true);
knife(k, knifeHeld(u) ? rightHand(u) : KNIFE_DOWN, knifeHeld(u) ? knifeAng(u) : Math.PI / 2);
arms(k, u);
basketFront(k);
steam(k, u);
};
}
{
const SP = 1.1, FP = 0.6, FAR = 0.42;
const W = TAU / CYC;
const T = { line0: 0.1, line1: 1.95, fill0: 2.0, fill1: 2.7, fillD: 0.3, paint0: 3.0, paint1: 3.72, paintD: 0.22, dusk0: 4.0, dusk1: 5.0, out0: 5.4, out1: 6.3 };
const tauAt = u => 0.5 + 0.42 * smooth(T.dusk0, T.dusk1, u);
const OV = 0.12;
const qb = (a, c, b, n = 10) => {
const o = [];
for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
return o;
};
const cat = (...ps) => ps.reduce((o, p) => o.concat(o.length ? p.slice(1) : p), []);
const rectP = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const ovalP = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(TAU * i / n), cy + ry * Math.sin(TAU * i / n)]);
const fillPath = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
let SEED = 0;
function inkStroke(src, w, a) {
const pts = [];
src.forEach((q, i) => {
if (i) { const pr = src[i - 1], n = Math.ceil(Math.hypot(q[0] - pr[0], q[1] - pr[1]) / 8); for (let j = 1; j < n; j++) pts.push(lerpP(pr, q, j / n)); }
pts.push(q);
});
const sd = ++SEED, p = new Path2D();
let len = 0;
pts.forEach(([x, y], i) => {
if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
const dx = 0.28 * Math.sin(len * 0.21 + sd * 1.7), dy = 0.28 * Math.sin(len * 0.17 + sd * 2.3 + 1);
if (i) p.lineTo(x + dx, y + dy); else p.moveTo(x + dx, y + dy);
});
return { p, len, w, a, D: len * 1.03 + 1 };
}
const LAYERS = [];
let L = null;
const layer = () => { L = { fills: [], paints: [], strokes: [], win: null }; LAYERS.push(L); };
const ln = (pts, w = SP, a = 1) => L.strokes.push(inkStroke(pts, w, a));
const sh = (pts, w = SP, a = 1) => { L.fills.push(fillPath(pts)); ln(pts.concat([pts[0]]), w, a); };
const pa = (polys, col) => {
const p = new Path2D(), xs = [], ys = [];
polys.forEach(q => { p.addPath(fillPath(q)); q.forEach(([x, y]) => { xs.push(x); ys.push(y); }); });
L.paints.push({ p, col, x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, y0: Math.min(...ys) - 1, y1: Math.max(...ys) + 1 });
};
const RED = hx('#b3412d'), PINE = hx('#6f8455');
const nightTint = (c, inkT, amt = 0.55) => mc(c, mc(c, [12, 16, 30], 0.6), inkT * amt);
const WARM_WIN = hx('#ffd58a');
const WARMGLOW = [[0, '255,213,138', 0.75], [0.45, '255,184,92', 0.28], [1, '255,184,92', 0]];
const HZ = 142;
const chain = (pts, n = 8) => {
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
let o = [pts[0]], prev = pts[0];
for (let i = 1; i < pts.length - 1; i++) { const m = mid(pts[i], pts[i + 1]); o = cat(o, qb(prev, pts[i], i === pts.length - 2 ? pts[i + 1] : m, n)); prev = m; }
return o;
};
const arcY = (a, c, b, x) => { const t = (x - a[0]) / (b[0] - a[0]), s = 1 - t; return s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]; };
const pad = (cx, cy, rw, rh, n) => {
let top = [[cx + rw, cy]];
for (let j = 0; j < n; j++) {
const xa = cx + rw - 2 * rw * j / n, xb = cx + rw - 2 * rw * (j + 1) / n, xm = (xa + xb) / 2;
const e = Math.sin(Math.PI * (j + 0.5) / n);
top = cat(top, qb([xa, cy - rh * e * 0.55], [xm, cy - rh * (0.55 * e + 0.9)], [xb, cy - rh * Math.sin(Math.PI * (j + 1) / n) * 0.55], 6));
}
return cat(top, qb([cx - rw, cy], [cx, cy + 3], [cx + rw, cy], 6));
};
layer();
{
const ridge = chain([[-4, 110], [50, 82], [110, 102], [170, 74], [240, 100], [300, 90], [360, 68], [420, 90], [470, 62], [543, 92]]);
sh(cat(ridge, [[543, HZ], [-4, HZ]]), SP * 0.8, FAR);
const near = chain([[268, HZ], [320, 118], [380, 106], [440, 122], [500, 110], [543, 120]]);
sh(cat(near, [[543, HZ]]), SP * 0.8, FAR * 1.4);
[[[356, 74], [344, 90], [350, 104]], [[466, 68], [478, 84], [470, 98]], [[168, 80], [180, 92], [176, 104]], [[48, 88], [38, 100]]].forEach(q => ln(q.length > 2 ? qb(q[0], q[1], q[2], 6) : q, FP, FAR));
ln([[-4, HZ], [543, HZ]], FP, FAR);
}
layer();
{
sh([[-4, 154], [296, 154], [306, 160], [314, 172], [-4, 172]]);
sh([[543, 158], [470, 158], [462, 164], [454, 172], [543, 172]]);
[[20, 166, 9, 4], [52, 168, 7, 3.5], [262, 167, 8, 4], [292, 168, 7, 3.4], [488, 167, 8, 4], [522, 168, 9, 3.6]].forEach(([x, y, rx, ry]) => sh(ovalP(x, y, rx, ry, 14), FP * 1.6));
[[80, 154], [112, 154], [282, 154], [530, 158]].forEach(([x, y]) => {
ln(qb([x, y], [x - 1, y - 4], [x - 4, y - 7], 4), FP); ln([[x + 1, y], [x + 2, y - 8]], FP); ln(qb([x + 2, y], [x + 4, y - 4], [x + 7, y - 6], 4), FP);
});
ln([[30, 160], [74, 160]], FP, 0.6); ln([[190, 161], [240, 161]], FP, 0.6); ln([[482, 162], [506, 162]], FP, 0.6);
}
layer();
{
sh(cat(qb([146, 150], [136, 108], [156, 70]), qb([156, 70], [170, 46], [150, 26]), [[157, 24]], qb([157, 24], [180, 48], [164, 72]), qb([164, 72], [148, 108], [160, 150])));
[[[160, 58], [196, 44], [228, 46], 2.4], [[146, 84], [116, 70], [90, 68], 2.2], [[154, 38], [128, 26], [108, 26], 1.8]].forEach(([a, c, b, wd]) => {
ln(qb([a[0], a[1] - wd], [c[0], c[1] - wd], b, 8)); ln(qb([a[0], a[1] + wd], [c[0], c[1] + wd * 0.5], [b[0], b[1] + 0.6], 8));
});
[[150, 116, 148, 106], [156, 96, 152, 88], [158, 64, 160, 56], [158, 44, 156, 36]].forEach(([x0, y0, x1, y1]) => ln(qb([x0, y0], [x0 + 3, (y0 + y1) / 2], [x1, y1], 4), FP));
const pads = [[232, 46, 34, 12, 5], [88, 68, 30, 11, 4], [108, 26, 24, 9, 4], [160, 20, 22, 8, 3], [204, 64, 22, 8, 3]];
pads.forEach(([cx, cy, rw, rh, n]) => {
const q = pad(cx, cy, rw, rh, n);
sh(q);
pa([q], 'pine');
for (let x = cx - rw + 6; x < cx + rw - 4; x += 7) ln([[x, cy - 1], [x + 1.5, cy - rh * 0.55]], FP, 0.8);
});
}
layer();
{
sh(rectP(130, 146, 262, 152));
[134, 196, 258].forEach(x => ln([[x, 152], [x, 156]], SP));
sh(rectP(142, 110, 252, 146));
[176, 218].forEach(x => ln([[x, 112], [x, 146]], SP));
sh(rectP(147, 115, 171, 146), FP * 1.6);
[155, 163].forEach(x => ln([[x, 115], [x, 146]], FP));
[123, 131, 139].forEach(y => ln([[147, y], [171, y]], FP));
const win = ovalP(197, 128, 11, 11, 28);
sh(win, SP);
L.win = { p: fillPath(win), x: 197, y: 128, r: 11, thr: 0.25 };
[191, 197, 203].forEach(x => { const h = Math.sqrt(121 - (x - 197) ** 2); ln([[x, 128 - h], [x, 128 + h]], FP); });
[123, 133].forEach(y => { const w2 = Math.sqrt(121 - (y - 128) ** 2); ln([[197 - w2, y], [197 + w2, y]], FP); });
for (let i = 0, x = 222; x <= 249; i++, x += 3.4) ln([[x, i % 4 ? 118 : 112], [x, 146]], FP);
ln([[220, 118], [252, 118]], FP);
sh([[118, 109], [276, 109], [262, 100], [242, 87], [152, 87], [132, 100]]);
for (let i = 1; i < 16; i++) { const t = i / 16; ln([[mix(124, 270, t), 108], [mix(154, 240, t), 88]], FP, 0.85); }
sh([[114, 108], [280, 108], [278, 113], [116, 113]], SP);
for (let x = 122; x <= 272; x += 7.5) ln(ovalP(x, 110.5, 1.5, 1.5, 10).concat([[x + 1.5, 110.5]]), FP);
sh([[146, 88], [248, 88], [252, 82], [256, 79], [250, 82.5], [144, 82.5], [138, 79], [142, 82]], SP);
sh(rectP(224, 113, 250, 117.5), FP * 1.4);
}
layer();
{
const A = [[292, 156], [384, 99], [476, 158]];
const B = A.map(([x, y]) => [x, y + 6]);
const R = A.map(([x, y]) => [x, y - 13]);
const U = [[314, 171], [384, 128], [454, 172]];
const arc = (q, x0, x1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, i / n); return [x, arcY(q[0], q[1], q[2], x)]; });
sh(cat(arc(A, 292, 476), [[478, 166], [470, 172], [458, 172]], arc(U, 454, 314), [[310, 172], [298, 172], [290, 164]]));
ln(arc(B, 293, 475));
for (let x = 304; x < 470; x += 9) ln([[x, arcY(A[0], A[1], A[2], x) + 1], [x, arcY(B[0], B[1], B[2], x) - 1]], FP, 0.8);
[[330, 160], [350, 150], [418, 150], [438, 160]].forEach(([x, y]) => ln([[x, y], [x + (x < 384 ? 6 : -6), y - 4]], FP, 0.7));
const posts = [];
for (let x = 296; x <= 474; x += 16.2) posts.push(x);
const rail = cat(arc(R, 292, 476), arc(R.map(([x, y]) => [x, y + 3]), 476, 292));
const postP = posts.map(x => rectP(x - 1.6, arcY(R[0], R[1], R[2], x) + 2.5, x + 1.6, arcY(A[0], A[1], A[2], x) - 0.3));
postP.forEach(q => sh(q, FP * 1.6));
sh(rail, FP * 1.6);
pa(postP.concat([rail]), 'red');
ln(arc(R.map(([x, y]) => [x, y + 8]), 296, 472), FP);
[292, 476].forEach(x => { const y = arcY(R[0], R[1], R[2], x); sh(cat(qb([x - 2.6, y + 1], [x - 3.2, y - 4], [x, y - 7], 5), qb([x, y - 7], [x + 3.2, y - 4], [x + 2.6, y + 1], 5)), FP * 1.6); });
}
layer();
{
sh(rectP(495, 165, 521, 171));
sh([[503, 165], [513, 165], [512, 147], [504, 147]]);
sh([[497, 147], [519, 147], [517, 142], [499, 142]]);
sh(rectP(500, 128, 516, 142));
const fire = rectP(504.5, 131, 511.5, 139.5);
sh(fire, FP * 1.6);
L.win = { p: fillPath(fire), x: 508, y: 135, r: 6, thr: 0.4 };
sh(cat(qb([491, 129], [500, 126], [508, 117], 6), qb([508, 117], [516, 126], [525, 129], 6), [[521, 130], [495, 130]]));
sh(ovalP(508, 114.5, 2.4, 2.8, 12), FP * 1.6);
}
layer();
{
for (let r = 0; r < 6; r++) {
const y = 177 + r * 5 + r * r * 0.4;
let x = -6 - rnd(r, 31) * 30;
for (let i = 0; x < CW; i++) {
const len = mix(14, 40, rnd(r, 40 + i)) * (1 + r * 0.12);
ln([[x, y], [x + len, y]], FP, 0.75);
x += len + mix(16, 44, rnd(r, 60 + i));
}
}
[[332, 158, 354], [404, 157, 426], [326, 166, 348], [362, 164, 390], [420, 166, 446]].forEach(([x0, y, x1]) => ln([[x0, y], [x1, y]], FP, 0.65));
}
const ALL = [].concat(...LAYERS.map(l => l.strokes));
const TOT = ALL.reduce((s, x) => s + x.len, 0);
ALL.reduce((acc, s) => { s.a0 = acc / TOT * (1 - OV); s.a1 = (acc + s.len) / TOT * (1 - OV) + OV; return acc + s.len; }, 0);
const PAINTS = [].concat(...LAYERS.map(l => l.paints));
PAINTS.forEach((p, i) => { p.t0 = T.paint0 + (T.paint1 - T.paint0) * i / Math.max(1, PAINTS.length - 1); });
const fillAt = (i, u) => smooth(0, 1, (u - (T.fill0 + (T.fill1 - T.fill0) * i / (LAYERS.length - 1))) / T.fillD);
const STARS = Array.from({ length: 14 }, (_, i) => [10 + rnd(i, 71) * 520, 6 + rnd(i, 72) * 60, 0.5 + rnd(i, 73) * 0.6, 2 + Math.floor(rnd(i, 74) * 6)]);
const radial = (k, x, y, r, stops, alpha) => {
if (alpha < 0.004) return;
const g = k.createRadialGradient(x, y, 0, x, y, r);
stops.forEach(([o, c, a]) => g.addColorStop(o, `rgba(${c},${a})`));
k.globalAlpha = alpha; k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); k.globalAlpha = 1;
};
CELLS[13] = (k, w, h, u) => {
const tau = tauAt(u), P = palette(tau);
const ink = css(P.ink), paperC = css(P.paper);
const COL = { red: css(nightTint(RED, P.inkT)), pine: css(nightTint(PINE, P.inkT)) };
const lineProg = (u - T.line0) / (T.line1 - T.line0);
k.save();
k.lineCap = 'round'; k.lineJoin = 'round';
k.fillStyle = paperC; k.fillRect(-2, -2, CW + 4, CH + 4);
const skyA = fillAt(0, u);
if (skyA > 0.004) {
const g = k.createLinearGradient(0, 0, 0, HZ);
g.addColorStop(0, css(P.top)); g.addColorStop(1, css(P.bot));
k.globalAlpha = skyA; k.fillStyle = g; k.fillRect(-2, -2, CW + 4, HZ + 2);
if (P.night > 0.01) {
k.fillStyle = '#f5efda';
STARS.forEach(([x, y, r, n], i) => { k.globalAlpha = skyA * P.night * (0.55 + 0.45 * Math.sin(n * W * u + i)); k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); });
}
k.globalAlpha = 1;
}
const glows = [];
LAYERS.forEach((Ly, i) => {
const fa = fillAt(i, u);
if (fa > 0.004) {
k.globalAlpha = fa; k.fillStyle = paperC;
Ly.fills.forEach(p => k.fill(p));
k.globalAlpha = 1;
}
Ly.paints.forEach(pb => {
const s = clamp((u - pb.t0) / T.paintD);
if (s <= 0) return;
const x = mix(pb.x0 - 6, pb.x1, ease(s));
k.save(); k.beginPath(); k.rect(pb.x0 - 6, pb.y0, x - pb.x0 + 6, pb.y1 - pb.y0); k.clip();
k.fillStyle = COL[pb.col]; k.fill(pb.p);
k.restore();
});
if (Ly.win && P.lamp > 0.01) {
const lit = smooth(Ly.win.thr, Ly.win.thr + 0.25, P.lamp);
k.fillStyle = css(mc(P.paper, WARM_WIN, lit * 0.92)); k.fill(Ly.win.p);
glows.push([Ly.win, lit]);
}
k.strokeStyle = ink;
Ly.strokes.forEach(s => {
const p = clamp((lineProg - s.a0) / (s.a1 - s.a0));
if (p <= 0) return;
k.globalAlpha = s.a; k.lineWidth = s.w;
if (p < 1) { k.setLineDash([s.D, s.D]); k.lineDashOffset = s.D - p * s.len; }
k.stroke(s.p);
if (p < 1) { k.setLineDash([]); k.lineDashOffset = 0; }
});
k.globalAlpha = 1;
});
glows.forEach(([g, lit]) => radial(k, g.x, g.y, g.r * 2.4, WARMGLOW, lit * 0.85));
const out = smooth(T.out0, T.out1, u);
if (out > 0.004) { k.globalAlpha = out; k.fillStyle = PAPER; k.fillRect(-2, -2, CW + 4, CH + 4); k.globalAlpha = 1; }
k.restore();
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
