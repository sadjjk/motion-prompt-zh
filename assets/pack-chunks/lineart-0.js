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
const GROUND = 172, SCALE = 1.3;
const FX = 250;
const T0 = 2.2;
const TIP_IN = 0.35, TIP_HOLD = 1.2, TIP_OUT = 0.4;
const SLOW = 0.85;
const SCARF = '#b3412d', CASE = '#6b4a32';
const tip = u => {
const t = u - T0;
if (t < 0) return 0;
if (t < TIP_IN) return ease(t / TIP_IN);
if (t < TIP_HOLD) return 1;
if (t < TIP_HOLD + TIP_OUT) return 1 - ease((t - TIP_HOLD) / TIP_OUT);
return 0;
};
const tipInt = u => {
const t = u - T0;
if (t <= 0) return 0;
if (t < TIP_IN) return TIP_IN * easeInt(t / TIP_IN);
const a = TIP_IN / 2;
if (t < TIP_HOLD) return a + (t - TIP_IN);
const b = a + TIP_HOLD - TIP_IN;
if (t < TIP_HOLD + TIP_OUT) { const s = (t - TIP_HOLD) / TIP_OUT; return b + TIP_OUT * (s - easeInt(s)); }
return b + TIP_OUT / 2;
};
const GO_INT = CYC - SLOW * tipInt(CYC);
const STEPS = Math.max(1, Math.round(GO_INT / GAIT.walk.period));
const walk = gait({ kind: 'walk', period: GO_INT / STEPS });
const goAt = u => 1 - SLOW * tip(u);
const phaseAt = u => (u - SLOW * tipInt(u)) / walk.period;
const DIST = walk.speed * SCALE * walk.period * STEPS;
const TILES = 8, TILE = DIST / TILES;
const LAMP_X = 120, LAMP_H = 126;
const wind = u => 0.2 + 0.25 * Math.sin(TAU * u / CYC) + 0.15 * Math.sin(TAU * 3 * u / CYC + 1);
const FLUTTER = Math.round(9 * CYC / TAU);
const motion = sim([
{ type: 'spring', k: 60, d: 9 },
{ type: 'spring', k: 60, d: 9 },
{ type: 'pendulum', k: 14, d: 1.8 },
{ type: 'spring', k: 30, d: 4 },
], u => {
const go = goAt(u), ph = phaseAt(u), p = walk.pose(ph, go);
const legSwing = (p.feet[0].ankle[0] - 40) / (walk.stride / 2);
const accel = Math.cos(TAU * ph * 2) * 1.6 * go;
return [
-legSwing * 16 * go,
legSwing * 14 * go,
-accel - wind(u) * 0.3,
-6 - walk.speed * 0.08 * go - wind(u) * 5 + Math.sin(TAU * FLUTTER * u / CYC) * 0.8,
];
});
const lamp = (k, x) => {
const top = GROUND - LAMP_H;
shape(k, `M${x - 4} ${GROUND} L${x - 2} ${top} L${x + 2} ${top} L${x + 4} ${GROUND}Z`, 0.9);
shape(k, `M${x - 10} ${top} L${x + 10} ${top} L${x + 7} ${top - 12} L${x - 7} ${top - 12}Z`, 0.9);
pen(k, `M${x - 6} ${top - 6} L${x + 6} ${top - 6} M${x} ${top - 12} L${x} ${top - 18}`, 0.6);
};
CELLS[0] = (k, w, h, u) => {
paper(k);
const go = goAt(u), ph = phaseAt(u), tp = tip(u);
const off = wrap(walk.speed * SCALE * walk.period * ph, DIST);
const [farS, nearS, ca, flow] = motion(u);
inkLine(k, 0, GROUND, CW, GROUND, 0.9, 1);
inkLine(k, 0, GROUND + 9, CW, GROUND + 9, 0.9, 2);
const first = Math.floor(off / TILE);
for (let i = first - 1; i <= first + Math.ceil(CW / TILE) + 1; i++) {
const x = i * TILE - off + 10;
if (x < -2 || x > CW + 2) continue;
inkLine(k, x, GROUND, x + 0.0001, GROUND + 9, 0.55, ((i % TILES) + TILES) % TILES + 10, 0.2);
}
for (let j = -1; j <= Math.ceil(CW / DIST) + 1; j++) {
const x = LAMP_X + j * DIST - off;
if (x > -20 && x < CW + 20) lamp(k, x);
}
k.save();
place(k, FX, GROUND, 1, SCALE);
const p = walk.pose(ph, go), b = p.bob;
const sh = [41, 41 + b], hemY = 92;
const shF = [sh[0] - 1, sh[1] + 2], shN = [sh[0] + 1.6, sh[1] + 2.4];
const farA = farS * Math.PI / 180, nearA = nearS * Math.PI / 180;
const elbF = [shF[0] + 17 * Math.sin(farA), shF[1] + 17 * Math.cos(farA)];
limb(k, [shF, elbF, [elbF[0] + 16 * Math.sin(farA + 0.25), elbF[1] + 16 * Math.cos(farA + 0.25)]], 3.6, [0.2, 0.5]);
[1 - p.front, p.front].forEach(i => { const fo = p.feet[i]; limb(k, [p.hip, fo.knee, fo.ankle], 4.2, [0.3, 0.8]); shoe(k, fo.ankle, fo.pitch); });
const kF = p.feet[p.front].knee, aF = p.feet[p.front].ankle;
const fx = Math.max(kF[0] + 2.4, 46.4);
shape(k, `M${sh[0] - 6} ${sh[1] + 1} Q${sh[0] - 1} ${sh[1] - 2.4} ${sh[0] + 5} ${sh[1] + 1} L${fx - 0.6} ${70 + b} Q${fx} ${82 + b * 0.5} ${Math.max(fx, aF[0] - 4)} ${hemY} L30.6 ${hemY + 1} L33.2 ${70 + b}Z`);
pen(k, `M${sh[0] + 2.6} ${sh[1] + 4} L${sh[0] + 3.8} ${66 + b}`, PEN * 0.6);
const hc = [42.6, 31.6 + b];
paint(k, `M${hc[0] - 3.6} ${hc[1] + 6} Q${hc[0] - 6 + flow * 0.4} ${hc[1] + 9} ${hc[0] - 4 + flow} ${hc[1] + 16 + flow * 0.2} L${hc[0] - 1 + flow * 0.9} ${hc[1] + 16.6 + flow * 0.2} Q${hc[0] - 3 + flow * 0.3} ${hc[1] + 10} ${hc[0] - 0.8} ${hc[1] + 7.4}Z`, SCARF, PEN * 0.8);
const head = new Path2D(); head.ellipse(hc[0], hc[1], 3.6, 4.6, 0, 0, TAU);
shape(k, head);
const l = tp * 5;
blot(k, `M${hc[0] - 6.4} ${hc[1] - 3.6 - l} L${hc[0] + 6.6} ${hc[1] - 3.6 - l} Q${hc[0] + 4.4} ${hc[1] - 5 - l} ${hc[0] + 4} ${hc[1] - 8 - l} Q${hc[0]} ${hc[1] - 11 - l} ${hc[0] - 3.8} ${hc[1] - 8 - l} Q${hc[0] - 4.2} ${hc[1] - 5 - l} ${hc[0] - 6.4} ${hc[1] - 3.6 - l}Z`);
paint(k, `M${hc[0] - 4.6} ${hc[1] + 4.6} Q${hc[0]} ${hc[1] + 8.4} ${hc[0] + 4} ${hc[1] + 4.8} L${hc[0] + 4.4} ${hc[1] + 7.6} Q${hc[0]} ${hc[1] + 11} ${hc[0] - 4.8} ${hc[1] + 7.4}Z`, SCARF, PEN * 0.8);
const elbN = [shN[0] + 17 * Math.sin(nearA), shN[1] + 17 * Math.cos(nearA)];
const handN = [elbN[0] + 16 * Math.sin(nearA + 0.1), elbN[1] + 16 * Math.cos(nearA + 0.1)];
const target = [hc[0] + 4, hc[1] - 4 - l];
const mid = lerpP(shN, target, 0.5);
limb(k, [shN, lerpP(elbN, [mid[0] + 7 * tp, mid[1] + 3], tp), lerpP(handN, target, tp)], 3.6, [0.2, 0.4]);
const ch = lerpP(handN, [shN[0] + 6, shN[1] + 34], ease(tp * 4));
k.translate(ch[0], ch[1]); k.rotate(ca); k.translate(-ch[0], -ch[1]);
paint(k, `M${ch[0] - 8} ${ch[1] + 2.4} L${ch[0] + 8} ${ch[1] + 2.4} L${ch[0] + 8} ${ch[1] + 13} L${ch[0] - 8} ${ch[1] + 13}Z`, CASE, PEN * 0.8);
pen(k, `M${ch[0] - 2.4} ${ch[1] + 2.4} Q${ch[0]} ${ch[1]} ${ch[0] + 2.4} ${ch[1] + 2.4}`, PEN * 0.7);
k.restore();
};
}
{
const GROUND = 172, SCALE = 1.3;
const FX = 250;
const ANKLE = 116;
const KIMONO = '#34507a', OBI = '#d3a24c', PARASOL = '#7b2f2f';
const FAR = '#2c4468';
const CORD = '#b3412d', PIN = '#c9a24a', RING = '#f1e7d0', MOTIF = '#f2ead8';
const T0 = 1.8;
const RATE = 2.4, RISE = 2.4;
const stopAt = u => {
const t = u - T0;
if (t <= 0) return 0;
if (t < RISE) return Math.min(1, t * RATE);
return Math.max(0, 1 - (t - RISE) * RATE);
};
const stopInt = u => {
const t = u - T0, r = 1 / RATE;
if (t <= 0) return 0;
if (t < r) return easeInt(t * RATE) * r;
if (t < RISE) return 0.5 * r + (t - r);
if (t < RISE + r) return 0.5 * r + (RISE - r) + (0.5 - easeInt(1 - (t - RISE) * RATE)) * r;
return RISE;
};
const bowAt = u => {
const t = u - T0;
if (t < 0.7) return 0;
if (t < 1.15) return ease((t - 0.7) / 0.45);
if (t < 1.9) return 1;
if (t < 2.4) return 1 - ease((t - 1.9) / 0.5);
return 0;
};
const GO_INT = CYC - stopInt(CYC);
const STEPS = Math.max(1, Math.round(GO_INT / GAIT.walk.period));
const walk = gait({ kind: 'walk', ankleY: ANKLE, period: GO_INT / STEPS });
const goAt = u => 1 - ease(stopAt(wrap(u)));
const phaseAt = u => { const v = wrap(u); return (v - stopInt(v)) / walk.period; };
const LAG_A = Math.min(1, 18 / 60), LAG_W = [];
for (let j = 0, s = 0; j < 13; j++) { LAG_W.push(LAG_A * Math.pow(1 - LAG_A, j)); s += LAG_W[j]; if (j === 12) LAG_W.forEach((_, i) => { LAG_W[i] /= s; }); }
const hipAt = u => LAG_W.reduce((s, wt, j) => s + wt * walk.pose(phaseAt(u - j / 60), goAt(u - j / 60)).hip[1], 0);
const motion = sim([
{ type: 'spring', k: 40, d: 6 },
{ type: 'spring', k: 30, d: 5 },
], u => {
const go = goAt(u), sp = 4 * Math.PI * phaseAt(u);
return [(-1.4 + Math.sin(sp - 1.1) * 0.9) * go, Math.sin(sp - 0.8) * 1.6 * go];
});
const DIST = walk.speed * SCALE * walk.period * STEPS;
const BACK = GROUND - 16 * SCALE / 0.5;
const SLABS = 4, SLAB = DIST / SLABS, CRACKS = 5;
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const dots = (list, dy = 0) => list.map(([x, y]) => `M${x} ${y + dy} a1.1 1.1 0 1 0 0.1 0`).join(' ');
const tint = (k, d, col, w) => { k.lineWidth = w; k.strokeStyle = col; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke(path(d)); };
const UPPER = new Path2D('M36 43 Q32 45.5 32.2 52 Q31.6 60 32 69 L47.6 69 Q48.4 56 46.6 48 Q45.4 44 43.4 43Z');
const OBI_P = new Path2D('M31.8 59 L47.8 59.5 L47.9 69.4 L31.7 69Z');
const TAIKO = new Path2D('M32 57.5 L25.4 58.6 Q24.4 66 25.6 75 L32 74Z');
const COLLAR = new Path2D('M37.4 43.4 L41.6 53.4 L44.8 43.6 L43 43 L41.4 49 L39.2 43.2Z');
const HAIR = new Path2D(`M36.6 31 Q35.4 23.6 41 22.6 Q46.4 22.4 46 28.6 Q43.2 25.6 39.8 27 Q37.8 28.4 36.6 31Z ${oval(35.4, 31.4, 3, 3.8)} ${oval(40.2, 20.6, 3.8, 2.3)}`);
const HEAD = new Path2D(); HEAD.ellipse(41, 32, 4.2, 5.1, 0, 0, TAU);
const HAND_X = 50.4, HAND_Y = 54.6;
const HAND = new Path2D(); HAND.ellipse(HAND_X, HAND_Y, 1.8, 1.5, 0, 0, TAU);
const BALL = new Path2D(); BALL.arc(47.6, 17.4, 1.1, 0, TAU);
const CANOPY = new Path2D('M-27 10 Q-25 -1.6 0 -4 Q25 -1.6 27 10 Q22 8 18 9.6 Q13 7.6 9 9 Q4.6 7.4 0 8.8 Q-4.6 7.4 -9 9 Q-13 7.6 -18 9.6 Q-22 8 -27 10Z');
const RIBS = new Path2D(Array.from({ length: 9 }, (_, i) => { const x = mix(-24, 24, i / 8); return `M0 -3.6 L${x} ${8.8 - Math.abs(x) * 0.02}`; }).join(' '));
const foot = (k, ank, pitch) => {
const r = pitch * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
const R = (x, y) => pt([ank[0] + x * c - y * s, ank[1] + x * s + y * c]);
shape(k, `M${R(-3.4, 0.2)} Q${R(-3.7, -5)} ${R(-0.7, -5.6)} L${R(1.6, -5)} Q${R(4.7, -3.4)} ${R(4.8, 0.2)}Z`, PEN * 0.75);
blot(k, `M${R(-4.4, 0.2)} L${R(5.2, 0.2)} L${R(5.2, 1.5)} L${R(3.8, 1.5)} L${R(3.8, 4)} L${R(2.4, 4)} L${R(2.4, 1.5)} L${R(-1.4, 1.5)} L${R(-1.4, 4)} L${R(-2.8, 4)} L${R(-2.8, 1.5)} L${R(-4.4, 1.5)}Z`);
};
CELLS[1] = (k, w, h, u) => {
paper(k);
const go = goAt(u), ph = phaseAt(u), bow = bowAt(u);
const off = wrap(walk.speed * SCALE * walk.period * ph, DIST);
const [slv, tiltS] = motion(u);
inkLine(k, 0, BACK, CW, BACK, 0.9, 21);
inkLine(k, 0, BACK + 8, CW, BACK + 8, 0.6, 22, 0.25);
for (let i = Math.floor(off / SLAB) - 1; i <= Math.floor(off / SLAB) + Math.ceil(CW / SLAB) + 1; i++) {
const m = ((i % SLABS) + SLABS) % SLABS;
const x = (i + 0.5 + (rnd(m, 3) - 0.5) * 0.5) * SLAB - off;
if (x > -2 && x < CW + 2) inkLine(k, x, BACK, x + 0.0001, BACK + 8, 0.55, m + 30, 0.2);
}
const CR = DIST / CRACKS;
for (let i = Math.floor(off / CR) - 1; i <= Math.floor(off / CR) + Math.ceil(CW / CR) + 1; i++) {
const m = ((i % CRACKS) + CRACKS) % CRACKS;
const x = (i + rnd(m, 5)) * CR - off, y = GROUND - 22 + rnd(m, 6) * 56, len = 10 + rnd(m, 7) * 14;
if (x > -30 && x < CW + 2) pen(k, `M${x} ${y} l${len} ${(rnd(m, 8) - 0.5) * 1.2}`, 0.5);
}
k.save();
place(k, FX, GROUND, 1, SCALE);
const p = walk.pose(ph, go), restHip = p.hip[1] - p.bob;
const hipS = hipAt(u), b = hipS - restHip, hip = [40, hipS];
const F = p.feet.map(fo => ({ a: fo.ankle, pitch: fo.pitch, k: knee(hip, fo.ankle, walk.thigh, walk.shin) }));
const iF = F[0].a[0] >= F[1].a[0] ? 0 : 1, iR = 1 - iF;
const aF = F[iF].a, aR = F[iR].a;
const kF = F[0].k[0] >= F[1].k[0] ? F[0].k : F[1].k, kR = F[0].k[0] >= F[1].k[0] ? F[1].k : F[0].k;
foot(k, aR, F[iR].pitch); foot(k, aF, F[iF].pitch);
paint(k, `M34 ${47 + b} Q${30 + slv * 0.5} ${56 + b} ${28.8 + slv} ${74 + b} Q${31 + slv} ${77.6 + b} 34 ${76 + b}Z`, FAR);
const wB = [31.8, 69 + b], wF = [47.8, 69.4 + b];
const hemF = [Math.max(46.6, aF[0] + 4.2), 112.6], hemR = [Math.min(31.4, aR[0] - 2.4), 113];
const kx = Math.max(kF[0] + 2.6, 47.4);
paint(k, `M${pt(wB)} L${pt(wF)} C48.6 ${80 + b} ${kx} ${kF[1] - 9} ${kx} ${kF[1]} Q${kx - 0.2} ${(kF[1] + hemF[1]) / 2 + 2} ${pt(hemF)} Q${(hemF[0] + hemR[0]) / 2} 113.6 ${pt(hemR)} Q${Math.min(30.8, hemR[0] + 1.6)} ${92 + b * 0.5} ${pt(wB)}Z`, KIMONO);
pen(k, `M44.4 ${72 + b} Q${kF[0] - 0.6} ${kF[1] + 3} ${Math.max(42, aF[0] + 0.8)} 112.6`, PEN * 0.6);
pen(k, `M${kR[0] + 1.6} ${kR[1] - 4} Q${kR[0] + 0.4} ${kR[1] + 6} ${Math.max(hemR[0] + 3, aR[0] + 1.4)} 112.4`, PEN * 0.45);
tint(k, dots([[36.4, 84], [41.6, 96], [36, 104], [42, 79]], b * 0.6), MOTIF, PEN * 0.5);
k.save();
k.translate(0, b); k.translate(40, 68); k.rotate((bow * 34 + 1.4 * go) * Math.PI / 180); k.translate(-40, -68);
paint(k, UPPER, KIMONO);
tint(k, dots([[36, 55], [42, 50]]), MOTIF, PEN * 0.5);
paint(k, OBI_P, OBI); paint(k, TAIKO, OBI);
tint(k, 'M31.8 64.4 L47.9 64.6', CORD, 1.1);
shape(k, COLLAR, PEN * 0.8);
limb(k, [[40.6, 44], [40.8, 37]], 3.2, [0.2, 0.2]);
shape(k, HEAD);
blot(k, HAIR);
pen(k, 'M42.6 21.2 L47.4 17.6', PEN * 0.7);
k.fillStyle = PIN; k.fill(BALL); pen(k, BALL, 0.5);
paint(k, `M43.6 46 Q49.6 49 50.4 55 L${50.6 + slv * 0.5} 72 Q${46 + slv} 75.6 ${41.6 + slv} 72.4 L41.6 54Z`, KIMONO);
shape(k, HAND, PEN * 0.7);
const apex = [HAND_X - 15, HAND_Y - 50];
pen(k, `M${HAND_X + 1} ${HAND_Y + 3} L${apex[0]} ${apex[1]}`, PEN * 0.9);
k.translate(apex[0], apex[1]); k.rotate((-14 + tiltS - bow * 10) * Math.PI / 180);
paint(k, CANOPY, PARASOL, PEN * 0.9);
tint(k, 'M-18.6 2.8 Q0 -3 18.6 2.8', RING, 2.4);
pen(k, RIBS, PEN * 0.4);
blot(k, oval(0, -4.2, 2.6, 1.4));
k.restore();
k.restore();
};
}
{
const GROUND = 172, SCALE = 1.3;
const FX = 262;
const R = 13.5, REAR = [18, 106.5], FRONT = [71, 106.5], BB = [41, 108], CR = 6.2;
const SPEED0 = 66 / 0.5, GEAR0 = 0.42;
const WHEEL_REV = Math.max(1, Math.round((SPEED0 * CYC) / (TAU * R)));
const CRANK_REV = Math.max(1, Math.round(WHEEL_REV * GEAR0));
const SPIN = (WHEEL_REV * TAU) / CYC;
const GEAR = CRANK_REV / WHEEL_REV;
const SPEED = SPIN * R;
const DIST = SPEED * SCALE * CYC;
const TILES = Math.round(DIST / 32), TILE = DIST / TILES;
const LAMPS = Math.max(1, Math.round(DIST / 260)), LAMP_SP = DIST / LAMPS;
const LAMP_X = 120, LAMP_H = 126;
const RING_T0 = 3.0, RING_LEN = 1.0;
const BAG = '#4a3a2c', BELL = '#d8d2c0';
const ik = (a, b, l1, l2, bend) => {
const dx = b[0] - a[0], dy = b[1] - a[1];
const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), th = Math.atan2(dy, dx);
const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
const c1 = [a[0] + l1 * Math.cos(th - al), a[1] + l1 * Math.sin(th - al)];
const c2 = [a[0] + l1 * Math.cos(th + al), a[1] + l1 * Math.sin(th + al)];
return (c1[0] - c2[0]) * bend > 0 ? c1 : c2;
};
const solidLimb = (k, joints, width, w = PEN) => {
const [s, m, e] = joints;
const c = [m[0] + 0.55 * (m[0] - (s[0] + e[0]) / 2), m[1] + 0.55 * (m[1] - (s[1] + e[1]) / 2)];
const P = [];
for (let i = 0; i <= 16; i++) {
const t = i / 16, v = 1 - t;
P.push([v * v * s[0] + 2 * v * t * c[0] + t * t * e[0], v * v * s[1] + 2 * v * t * c[1] + t * t * e[1]]);
}
const half = (width - w) / 2;
const side = sgn => P.map((p, i) => {
const q = P[Math.min(16, i + 1)], o = P[Math.max(0, i - 1)];
const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
return [p[0] - (dy / l) * half * sgn, p[1] + (dx / l) * half * sgn];
});
const L = side(1), Rr = side(-1);
blot(k, 'M' + L.map(pt).join('L') + 'L' + Rr.slice().reverse().map(pt).join('L') + 'Z');
pen(k, 'M' + L.map(pt).join('L'), w);
pen(k, 'M' + Rr.map(pt).join('L'), w);
};
const footShoe = a => `M${a[0] - 2.6} ${a[1] + 0.6} L${a[0] + 4.4} ${a[1] + 0.6} Q${a[0] + 5.4} ${a[1] + 2.6} ${a[0] + 3} ${a[1] + 2.8} L${a[0] - 2.4} ${a[1] + 2.8}Z`;
const lamp = (k, x) => {
const top = GROUND - LAMP_H;
shape(k, `M${x - 4} ${GROUND} L${x - 2} ${top} L${x + 2} ${top} L${x + 4} ${GROUND}Z`, 0.9);
shape(k, `M${x - 10} ${top} L${x + 10} ${top} L${x + 7} ${top - 12} L${x - 7} ${top - 12}Z`, 0.9);
pen(k, `M${x - 6} ${top - 6} L${x + 6} ${top - 6} M${x} ${top - 12} L${x} ${top - 18}`, 0.6);
};
let S = null;
const build = () => {
const ring = (c, r) => { const p = new Path2D(); p.arc(c[0], c[1], r, 0, TAU); return p; };
S = {
tyre: [REAR, FRONT].map(c => ring(c, R)),
rim: [REAR, FRONT].map(c => ring(c, R - 1.6)),
hub: [REAR, FRONT].map(c => ring(c, 1.4)),
guards: new Path2D(`M${REAR[0] - 15} ${REAR[1] - 2} Q${REAR[0]} ${REAR[1] - 18} ${REAR[0] + 14} ${REAR[1] - 5} M${FRONT[0] - 13} ${FRONT[1] - 5} Q${FRONT[0]} ${FRONT[1] - 18} ${FRONT[0] + 14} ${FRONT[1] - 3}`),
frame: new Path2D(`M64 79 Q52 103 ${BB[0]} ${BB[1]} L${REAR[0]} ${REAR[1]} L31 80 L${BB[0]} ${BB[1]} M31 80 L30 74 M64 79 L66.6 89 Q68.4 97 ${FRONT[0]} ${FRONT[1]} M64 79 L62.4 70 Q58 68 54.4 69.6`),
chain: new Path2D(`M${BB[0] + 3} ${BB[1] - 3.6} L${REAR[0] + 1} ${REAR[1] - 3} Q${REAR[0] - 2} ${REAR[1]} ${REAR[0] + 1} ${REAR[1] + 3} L${BB[0] + 3} ${BB[1] + 3.6} Q${BB[0] + 6.4} ${BB[1]} ${BB[0] + 3} ${BB[1] - 3.6}Z`),
saddle: new Path2D('M25 73 Q30 70.6 35.6 72.4 L34.6 75 L26 75Z'),
basket: new Path2D('M66 71 L82 71 L80.6 84 L67.4 84Z'),
weave: new Path2D('M66.5 75 L81.6 75 M66.9 79.4 L81 79.4 M70 71 L70.6 84 M74 71 L74 84 M78 71 L77.4 84'),
bag: new Path2D('M68 71 Q68.5 64 74 64 Q80 64 80 71Z'),
headlamp: new Path2D('M81.6 84 L85.4 84 L85.4 88 L81.6 88Z'),
bell: new Path2D('M56 66.6 a1.8 1.8 0 0 1 3.6 0Z'),
rings: new Path2D([5, 9].map(r => `M${57.8 - r * 0.6} ${64 - r * 0.5} Q57.8 ${64 - r * 1.1} ${57.8 + r * 0.6} ${64 - r * 0.5}`).join(' ')),
};
};
CELLS[2] = (k, w, h, u) => {
if (!S) build();
paper(k);
u = wrap(u);
const off = wrap(SPEED * SCALE * u, DIST);
inkLine(k, 0, GROUND, CW, GROUND, 0.9, 1);
inkLine(k, 0, GROUND + 9, CW, GROUND + 9, 0.9, 2);
const first = Math.floor(off / TILE);
for (let i = first - 1; i <= first + Math.ceil(CW / TILE) + 1; i++) {
const x = i * TILE - off + 10;
if (x < -2 || x > CW + 2) continue;
inkLine(k, x, GROUND, x + 0.0001, GROUND + 9, 0.55, ((i % TILES) + TILES) % TILES + 10, 0.2);
}
const offL = wrap(off, LAMP_SP);
for (let j = -1; j <= Math.ceil(CW / LAMP_SP) + 1; j++) {
const x = LAMP_X + j * LAMP_SP - offL;
if (x > -20 && x < CW + 20) lamp(k, x);
}
const tr = wrap(u - RING_T0);
const rr = tr < RING_LEN ? tr : -1;
const press = rr >= 0 ? Math.sin(Math.PI * clamp(rr / 0.2)) : 0;
k.save();
place(k, FX, GROUND, 1, SCALE);
const wa = SPIN * u, ca = wa * GEAR;
for (let n = 0; n < 2; n++) {
const c = [REAR, FRONT][n];
pen(k, S.tyre[n], PEN * 1.1);
pen(k, S.rim[n], PEN * 0.45);
let d = '';
for (let i = 0; i < 8; i++) {
const a = wa + (i * Math.PI) / 8, cx = Math.cos(a) * (R - 1.6), cy = Math.sin(a) * (R - 1.6);
d += `M${c[0] + cx} ${c[1] + cy} L${c[0] - cx} ${c[1] - cy}`;
}
pen(k, d, PEN * 0.32);
k.fillStyle = INK; k.fill(S.hub[n]);
}
const pN = [BB[0] + Math.cos(ca) * CR, BB[1] + Math.sin(ca) * CR];
const pF = [BB[0] - Math.cos(ca) * CR, BB[1] - Math.sin(ca) * CR];
const bob = Math.sin(ca * 2) * 0.35;
const hip = [31, 70.6 + bob];
const leg = (p, width) => {
const ank = [p[0] - 0.6, p[1] - 2.2];
solidLimb(k, [hip, knee(hip, ank, 21, 21), ank], width);
blot(k, footShoe(ank));
};
leg(pF, 4.2);
pen(k, S.frame, PEN * 1.05);
pen(k, S.guards, PEN * 0.6);
shape(k, S.chain, PEN * 0.6);
blot(k, S.saddle);
shape(k, S.basket, PEN * 0.7);
pen(k, S.weave, PEN * 0.35);
paint(k, S.bag, BAG, PEN * 0.6);
shape(k, S.headlamp, PEN * 0.6);
k.save();
if (rr >= 0) { k.translate(57.8, 66.6); k.rotate((Math.sin(rr * 60) * 14 * (1 - rr) * Math.PI) / 180); k.translate(-57.8, -66.6); }
paint(k, S.bell, BELL, 0.5);
k.restore();
pen(k, `M${pF[0]} ${pF[1]} L${pN[0]} ${pN[1]} M${pN[0] - 2} ${pN[1]} l4 0 M${pF[0] - 2} ${pF[1]} l4 0`, PEN * 0.9);
const sh = [44.6, 43 + bob];
blot(k, `M${hip[0] - 3.6} ${hip[1] + 2} Q${hip[0] - 4.4} ${hip[1] - 14} ${sh[0] - 6} ${sh[1] + 1} Q${sh[0] - 1} ${sh[1] - 3.4} ${sh[0] + 3.4} ${sh[1] + 1.6} Q${sh[0] - 2} ${hip[1] - 12} ${hip[0] + 6} ${hip[1] + 2}Z`);
k.lineWidth = PEN * 0.6; k.strokeStyle = PAPER; k.lineCap = 'round';
k.stroke(path(`M${sh[0] - 2} ${sh[1] - 1} l3 1.6`));
const hc = [sh[0] + 4.2, sh[1] - 9.4];
const head = new Path2D(); head.ellipse(hc[0], hc[1], 4.3, 5, 0, 0, TAU);
shape(k, head);
blot(k, `M${hc[0] - 4.6} ${hc[1] - 1.6} Q${hc[0] - 4.4} ${hc[1] - 7} ${hc[0] + 0.4} ${hc[1] - 6.8} Q${hc[0] + 4.8} ${hc[1] - 6.4} ${hc[0] + 4.6} ${hc[1] - 2} L${hc[0] + 8} ${hc[1] - 1.2} L${hc[0] + 4.4} ${hc[1] - 0.6}Z`);
leg(pN, 4.4);
const grip = [55.4 + 0.6 * press, 69.6 - 0.6 * press];
const s2 = [sh[0], sh[1] + 2];
solidLimb(k, [s2, ik(s2, grip, 11.5, 11.5, -1), grip], 3.6);
const hand = new Path2D(); hand.ellipse(grip[0], grip[1], 1.7, 1.4, 0, 0, TAU);
shape(k, hand, PEN * 0.7);
if (rr >= 0) {
k.globalAlpha = 1 - rr;
pen(k, S.rings, PEN * 0.6);
k.globalAlpha = 1;
}
k.restore();
};
}
{
const S = 3.6, CX = 270, GY = 186;
const PX = 1.75 / 0.8 / S;
const SP = 0.8 * PX;
const CAT = [548, 330];
const RED = '#b3412d', CALICO = '#d08a4a';
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const rect = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z`;
const POSES = {
sit: { S: [-4.4, -12.6], H: [4.6, -5.4], Bc: [2.2, -11.4], C: [-6.4, -1.4], Bt: [6.6, -0.2], hd: [-5.4, -17.6], tilt: 0, ear: 1, eye: 1, F1: [-5.6, 0], F2: [-3.4, 0], T0: [6.6, -1], T1: [13, 0.6], T2: [15.6, -4.4] },
stretch: { S: [-9.4, -4.6], H: [5.4, -11.6], Bc: [-1, -8.6], C: [-11, -1], Bt: [7.4, -3.6], hd: [-15.6, -6.6], tilt: -6, ear: 0.7, eye: 0.3, F1: [-17.6, 0], F2: [-15, 0], T0: [7, -9.6], T1: [10, -17], T2: [8.6, -22] },
groom: { S: [-4.4, -12.6], H: [4.6, -5.4], Bc: [2.2, -11.4], C: [-6.4, -1.4], Bt: [6.6, -0.2], hd: [-5.2, -16.4], tilt: 22, ear: 1, eye: 0, F1: [-5.6, 0], F2: [-6.6, -13.6], T0: [6.6, -1], T1: [13, 0.6], T2: [15.6, -3.4] },
};
const SEQ = [['sit', 0.7], ['stretch', 1.5], ['sit', 0.6], ['groom', 0.45], ['sit', 0.35], ['groom', 0.45], ['sit', 0.35], ['groom', 0.45], ['sit', 1.55]];
const START = []; SEQ.reduce((a, s) => (START.push(a), a + s[1]), 0);
const lerpPose = (a, b, t) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? [mix(a[n][0], b[n][0], t), mix(a[n][1], b[n][1], t)] : mix(a[n], b[n], t); return o; };
const poseAt = u => {
let i = SEQ.length - 1;
for (let j = 0; j < SEQ.length; j++) if (START[j] <= u) i = j;
const prev = SEQ[(i + SEQ.length - 1) % SEQ.length][0];
return lerpPose(POSES[prev], POSES[SEQ[i][0]], ease(Math.min(1, (u - START[i]) / SEQ[i][1] * 1.6)));
};
const FLICKS = [1.6, 5.3], EARS = [3.3];
const decay = (list, u, rate) => { for (const t0 of list) { const d = u - t0; if (d >= 0 && d < 1 / rate) return [1 - d * rate, d]; } return [0, 0]; };
const BREATH = 2;
const bench = k => {
paint(k, rect(516, 330, 600, 336), RED, SP * 0.8);
shape(k, rect(514, 336, 602, 339), SP * 0.7);
pen(k, 'M520 339 L520 352 M596 339 L596 352 M522 339 L522 352 M594 339 L594 352 M520 348 L596 348', SP * 0.7);
shape(k, 'M584 330 L585 325 L591 325 L592 330Z', SP * 0.6);
};
CELLS[3] = (k, w, h, u) => {
paper(k);
inkLine(k, 0, GY, CW, GY, 0.9, 4);
k.save();
k.translate(CX, GY); k.scale(S, S); k.translate(-558, -352);
bench(k);
const pose = poseAt(u);
const breathe = Math.sin(TAU * BREATH * u / CYC) * 0.35;
const [flick, fd] = decay(FLICKS, u, 1.6), [ear] = decay(EARS, u, 3);
const X = p => CAT[0] + p[0], Y = p => CAT[1] + p[1];
const Sh = [X(pose.S), Y(pose.S) - breathe], H = [X(pose.H), Y(pose.H) - breathe * 0.6], Bc = [X(pose.Bc), Y(pose.Bc) - breathe * 1.2];
const C = [X(pose.C), Y(pose.C)], Bt = [X(pose.Bt), Y(pose.Bt)];
const fl = Math.sin(14 * fd) * 2.5 * flick;
const T0 = [X(pose.T0), Y(pose.T0)], T1 = [X(pose.T1), Y(pose.T1)], T2 = [X(pose.T2) + fl, Y(pose.T2) - fl * 0.4];
const tail = new Path2D(`M${pt(T0)} Q${pt(T1)} ${pt(T2)}`);
k.lineCap = 'round';
k.lineWidth = 1.5 + 2 * SP; k.strokeStyle = INK; k.stroke(tail);
k.lineWidth = 1.5; k.strokeStyle = CALICO; k.stroke(tail);
const sh = [Sh[0] + 1.4, Sh[1] + 4];
const F1 = [X(pose.F1), Y(pose.F1)], F2 = [X(pose.F2), Y(pose.F2)];
pen(k, `M${pt(sh)} L${pt(F1)} M${sh[0] + 1.6} ${sh[1]} L${pt(F2)}`, SP * 1.6);
shape(k, `M${pt(C)} Q${C[0] - 2} ${(C[1] + Sh[1]) / 2} ${pt(Sh)} Q${pt(Bc)} ${pt(H)} Q${H[0] + 4} ${(H[1] + Bt[1]) / 2} ${pt(Bt)} Q${(Bt[0] + C[0]) / 2} ${Math.max(Bt[1], C[1]) + 1} ${pt(C)}Z`, SP);
const mid = lerpP(Sh, H, 0.55);
k.fillStyle = CALICO;
k.fill(path(`M${mid[0] - 3.4} ${mid[1] + 0.6} Q${mid[0]} ${mid[1] - 3} ${mid[0] + 4} ${mid[1] + 0.2} Q${mid[0] + 1} ${mid[1] + 3.6} ${mid[0] - 3.4} ${mid[1] + 0.6}Z`));
const hb = lerpP(Sh, H, 0.85);
blot(k, oval(hb[0], hb[1] + 1.4, 1.8, 1.2));
shape(k, `${oval(F1[0] - 0.4, F1[1] - 0.6, 1.5, 0.9)} ${oval(F2[0] - 0.4, F2[1] - 0.6, 1.5, 0.9)}`, SP * 0.7);
k.save();
k.translate(X(pose.hd), Y(pose.hd) - breathe);
k.rotate(pose.tilt * Math.PI / 180);
const e = pose.ear, tw = ear * 0.6;
k.lineJoin = 'round';
shape(k, `M-4 -2 L${-4.2 - (1 - e) * 1.4} ${-7.4 + (1 - e) * 3 + tw} L-1 -3.6Z M1.4 -3.8 L${3.6 + (1 - e) * 1.6} ${-7.2 + (1 - e) * 3} L4.4 -1.8Z`, SP * 0.9);
const head = new Path2D(); head.ellipse(0, 0, 4.6, 4.1, 0, 0, TAU);
shape(k, head, SP);
blot(k, 'M-4.4 -1.2 Q-3.6 -3.8 -0.6 -4 Q-1.6 -1.6 -4.4 -1.2Z');
pen(k, (pose.eye > 0.5 ? 'M-2.6 -0.4 a0.6 0.8 0 1 0 0.1 0 M1 -0.4 a0.6 0.8 0 1 0 0.1 0' : 'M-3.2 -0.2 q0.7 0.7 1.4 0 M0.6 -0.2 q0.7 0.7 1.4 0') +
' M-1.2 1.4 l0.6 0.5 l0.6 -0.5 M-4.4 1.6 l-3.6 -0.4 M-4.4 2.4 l-3.4 0.8 M2.6 1.8 l3.4 -0.2', SP * 0.6);
k.restore();
k.restore();
};
}
{
const S = 2.2;
const SP = 0.8;
const Y0 = 36;
const DY = 112 - Y0;
const POLE_L = 26, POLE_R = 219;
const XA = POLE_L + 20, XB = POLE_R - 20, L = XB - XA;
const SAG = 26 * L / 482;
const DIP = 1.2;
const PERCH = 0.8;
const CAP = '#7a5a3c';
const WIRE = { type: 'spring', k: 40, d: 6 };
const HOP = 0.22, HOP_UP = 3.2;
const FLAP = Math.round(34 * CYC / TAU);
const SPOTS = [540, 575, 610, 660, 720, 790, 850].map(s => XA + 16 + (s - 540) / 310 * (L - 32));
const BIRDS = [
{ dir: 1, acts: [[0.8, 'peck'], [2.4, 'turn'], [3.4, 'hop', 6], [4.9, 'turn'], [5.9, 'hop', 6]] },
{ dir: -1, acts: [[1.2, 'tail'], [2.9, 'turn'], [4.6, 'peck'], [5.8, 'turn']] },
{ dir: 1, acts: [[0.7, 'peck']],
fly: { off: 1.56, durA: 1.8, a: { c1: [12, -32], c2: [20, -28], p1: [-18, -4] }, back: 3.70, durB: 2.25, b: { p0: [-18, 18], c1: [40, 6], c2dx: -16 } } },
{ dir: -1, acts: [[0.6, 'peck'], [6.05, 'tail']],
fly: { off: 1.30, durA: 1.85, a: { c1: [20, -30], c2: [200, -27], p1: [262, -8] }, back: 3.30, durB: 2.2, b: { p0: [262, 4], c1: [150, 8], c2dx: 18 } } },
{ dir: 1, acts: [[0.25, 'tail'], [1.05, 'turn']],
fly: { off: 1.42, durA: 1.8, a: { c1: [-15, -26], c2: [215, -26], p1: [262, -6] }, back: 3.50, durB: 2.2, b: { p0: [-18, 10], c1: [70, 2], c2dx: -20 } } },
{ dir: -1, acts: [[0.2, 'hop', 5], [1.0, 'peck']],
fly: { off: 1.72, durA: 1.9, a: { c1: [-10, -28], c2: [230, -30], p1: [262, 8] }, back: 3.85, durB: 2.25, b: { p0: [262, -6], c1: [200, 12], c2dx: 18 } } },
{ dir: -1, acts: [[0.4, 'hop', 5], [1.9, 'turn'], [3.0, 'hop', 5], [4.6, 'peck'], [5.6, 'turn']] },
];
BIRDS.forEach((b, i) => { b.x = SPOTS[i]; });
const baseY = x => { const v = (x - XA) / L; return Y0 + SAG * 4 * v * (1 - v); };
const wireY = (x, s, ax) => {
let y = baseY(x);
if (x <= XA || x >= XB) return y;
for (let i = 0; i < s.length; i++) {
const a = clamp(ax[i], XA + 0.1, XB - 0.1), dx = x - XA, da = a - XA;
y += DIP * s[i] * (4 / L) * (dx < da ? dx * (L - da) : da * (L - dx)) / L;
}
return y;
};
const perched = (b, u, from) => {
let x = b.x, dir = b.dir, lift = 0, pk = 0, tf = 0;
for (const [t, kind, dist] of b.acts) {
if (t < from || t > u) continue;
const e = u - t;
if (kind === 'turn') dir = -dir;
else if (kind === 'hop') {
const h = e / HOP;
if (h >= 1) x += dir * dist;
else { x += dir * dist * ease(h); lift = Math.sin(Math.PI * h) * HOP_UP; }
} else if (kind === 'peck' && e < 0.5) pk = Math.sin(Math.PI * (1 - 2 * e)) * 1.6;
else if (kind === 'tail' && e < 1 / 3) { const tl = 1 - 3 * e; tf = Math.sin(tl * 20) * 1.6 * tl; }
}
return { x, dir, lift, pk, tf };
};
const bez = (p0, c1, c2, p1, s) => {
const a = 1 - s;
return [0, 1].map(j => a * a * a * p0[j] + 3 * a * a * s * c1[j] + 3 * a * s * s * c2[j] + s * s * s * p1[j]);
};
const bezDir = (p0, c1, c2, p1, s) => {
const a = 1 - s, dx = 3 * a * a * (c1[0] - p0[0]) + 6 * a * s * (c2[0] - c1[0]) + 3 * s * s * (p1[0] - c2[0]);
return dx >= 0 ? 1 : -1;
};
const load = (b, u) => {
const f = b.fly;
if (f) {
const land = f.back + f.durB;
if (u >= f.off - 0.06 && u < f.off) return 2.5;
if (u >= f.off && u < land) return 0;
if (u >= land && u < land + 0.06) return 2.5;
}
for (const [t, kind] of b.acts) {
if (kind !== 'hop') continue;
if (u >= t - 0.04 && u < t) return 2;
if (u >= t && u < t + HOP) return 0;
if (u >= t + HOP && u < t + HOP + 0.05) return 2;
}
return 1;
};
const wire = sim(BIRDS.map(() => WIRE), u => BIRDS.map(b => load(b, u)));
let poles = null;
const buildPoles = () => {
const y = v => v - DY, out = [];
for (const cx of [POLE_L, POLE_R]) {
const o = cx - 468;
const X = v => v + o;
out.push(['shape', `M${X(465)} ${y(352)} L${X(466.5)} ${y(98)} L${X(470.5)} ${y(98)} L${X(472)} ${y(352)}Z`, SP * 0.9]);
out.push(['pen', `M${X(466)} ${y(140)} L${X(471)} ${y(140)} M${X(466)} ${y(200)} L${X(471)} ${y(200)}`, SP * 0.5]);
out.push(['shape', `M${X(446)} ${y(110)} L${X(490)} ${y(110)} L${X(490)} ${y(114)} L${X(446)} ${y(114)}Z`, SP * 0.8]);
for (const ix of [450, 458, 478, 486]) out.push(['shape', `M${X(ix) - 1.6} ${y(110)} L${X(ix) + 1.6} ${y(110)} L${X(ix) + 1.2} ${y(105)} L${X(ix) - 1.2} ${y(105)}Z`, SP * 0.5]);
if (cx === POLE_R) {
out.push(['shape', `M${X(472)} ${y(140)} Q${X(480)} ${y(140)} ${X(480)} ${y(146)} L${X(480)} ${y(170)} Q${X(480)} ${y(176)} ${X(472)} ${y(176)}Z`, SP * 0.8]);
out.push(['pen', `M${X(472)} ${y(150)} L${X(479)} ${y(150)} M${X(472)} ${y(160)} L${X(479)} ${y(160)}`, SP * 0.45]);
}
}
return out.map(([kind, d, w]) => [kind, new Path2D(d), w]);
};
const wirePath = (fy, x1, x2, n, seed) => {
let d = '';
for (let j = 0; j <= n; j++) {
const x = mix(x1, x2, j / n), o = j === 0 || j === n ? 0 : (rnd(j, seed) - 0.5) * 0.24;
d += (j ? 'L' : 'M') + x + ' ' + (fy(x) + o);
}
return d;
};
const oval = (cx, cy, rx, ry) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, TAU); return p; };
CELLS[4] = (k, w, h, u) => {
paper(k);
if (!poles) poles = buildPoles();
const s = wire(u);
const st = BIRDS.map((b, i) => {
const f = b.fly;
if (!f) return Object.assign(perched(b, u, -1), { mode: 'perch' });
const land = f.back + f.durB;
if (u < f.off) return Object.assign(perched(b, u, -1), { mode: 'perch' });
if (u >= land) return Object.assign(perched(b, u, land), { mode: 'perch' });
const pre = perched(b, f.off, -1);
if (u < f.off + f.durA) return Object.assign(pre, { mode: 'away', t: (u - f.off) / f.durA, lift: 0, pk: 0, tf: 0 });
if (u < f.back) return { mode: 'gone', x: b.x };
return { mode: 'back', t: (u - f.back) / f.durB, x: b.x, lift: 0, pk: 0, tf: 0 };
});
const ax = st.map(q => q.x);
const wy = x => wireY(x, s, ax);
k.save();
k.scale(S, S);
pen(k, wirePath(wy, XA, XB, 40, 1), SP * 0.5);
pen(k, wirePath(x => baseY(x) + 7 * (1 + 0.3 * Math.sin(Math.PI * (x - XA) / L)), XA, XB, 40, 2), SP * 0.5);
for (const off of [0, 7]) {
pen(k, `M${POLE_L - 20} ${Y0 + off} L${POLE_L - 40} ${Y0 + off + 3.4}`, SP * 0.5);
pen(k, `M${POLE_R + 20} ${Y0 + off} L${POLE_R + 40} ${Y0 + off + 4.1}`, SP * 0.5);
}
for (const [kind, p, lw] of poles) (kind === 'shape' ? shape : pen)(k, p, lw);
BIRDS.forEach((b, i) => {
const q = st[i];
if (q.mode === 'gone') return;
let x, y, d, flying = false;
if (q.mode === 'perch') { x = q.x; y = wy(x) - PERCH - q.lift; d = q.dir; }
else {
const f = b.fly;
let p0, c1, c2, p1;
if (q.mode === 'away') {
const s0 = wire(f.off), ax0 = ax.slice(); ax0[i] = q.x;
p0 = [q.x, wireY(q.x, s0, ax0) - PERCH];
c1 = [q.x + f.a.c1[0], p0[1] + f.a.c1[1]]; c2 = [f.a.c2[0], p0[1] + f.a.c2[1]]; p1 = f.a.p1;
} else {
p0 = f.b.p0; c1 = f.b.c1; c2 = [b.x + f.b.c2dx, baseY(b.x) - 22];
p1 = [b.x, wy(b.x) - PERCH];
}
const e = ease(q.t);
[x, y] = bez(p0, c1, c2, p1, e);
d = bezDir(p0, c1, c2, p1, e);
flying = q.t < 0.97;
}
const pk = q.pk, X = dx => x + dx * d;
pen(k, `M${X(-2.4)} ${y - 2.6} L${X(-6)} ${y - 0.6 - q.tf}`, SP * 0.9);
shape(k, oval(x, y - 2.8, 3.1, 2.4), SP * 0.7);
k.fillStyle = CAP;
k.fill(new Path2D(`M${X(0.8)} ${y - 5.6 + pk} a2 1.8 0 0 ${d > 0 ? 1 : 0} ${3.6 * d} 0Z`));
blot(k, oval(x + 2.6 * d, y - 4.4 + pk, 0.6, 0.6));
blot(k, `M${X(4.4)} ${y - 5.2 + pk} L${X(6)} ${y - 4.8 + pk} L${X(4.4)} ${y - 4.3 + pk}Z`);
if (flying) {
const fl = Math.sin(TAU * FLAP * u / CYC + i) * 4;
pen(k, `M${X(0)} ${y - 3.4} L${X(-2)} ${y - 3.4 - fl} M${X(0.6)} ${y - 3} L${X(2.4)} ${y - 3 - fl * 0.8}`, SP * 0.8);
} else {
pen(k, `M${X(-1.6)} ${y - 3.6} Q${X(0.6)} ${y - 2.2} ${X(-2.2)} ${y - 1.4}`, SP * 0.5);
pen(k, `M${X(-0.4)} ${y - 0.6} L${X(-0.4)} ${y + 0.6} M${X(0.8)} ${y - 0.6} L${X(0.8)} ${y + 0.6}`, SP * 0.4);
}
});
k.restore();
};
}
{
const S = 2.3;
const VW = CW / S, VH = CH / S;
const EDGE = 7, WATER = EDGE + 16;
const SP = 0.8;
const R = (i, j, a, b) => a + rnd(i, j) * (b - a);
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const WATER_FILL = mixHex(PAPER, '#bfd0d8', 0.32);
const KOI_BODY = '#f4ede0', KOI_SPOT = '#d4552f';
const T0 = 2.4, JUMP = 1.1, T1 = T0 + JUMP;
const ARC_W = 30, ARC_H = 26, DEPTH = 14;
const SURF = WATER + DEPTH;
const DIR = 1;
const VX = ARC_W / JUMP;
const SWIM_IN = 0.5, SWIM_OUT = T1 + 1.6;
const X0 = VW / 2 - DIR * VX * ((SWIM_IN + SWIM_OUT) / 2 - T0);
const DEEP = SURF + 18;
const SUB = 0.4;
const G = 8 * ARC_H / (JUMP * JUMP);
const RING_LIFE = 1.6, RING_GAP = 0.22;
const rings = [];
const ring = (t0, x, y, n = 1, big = 1) => { for (let i = 0; i < n; i++) rings.push({ t0: t0 + i * RING_GAP, x, y, big }); };
ring(T0, X0, SURF, 2);
ring(T0 + 0.1 * JUMP, X0, WATER + 12, 2, 0.9);
ring(T1, X0 + DIR * ARC_W, SURF, 3, 1.2);
[0.3, 1.5, 4.4].forEach((t, i) => ring(t, R(i, 61, 20, VW - 20), R(i, 62, WATER + 10, VH - 6), 1, 0.6));
const drops = [];
const spray = (t0, x, n, seed, vxMid, vxSpread, vyMin, vyMax) => {
for (let i = 0; i < n; i++) drops.push({ t0, x, vx: vxMid + (rnd(i, seed) - 0.5) * vxSpread, vy: R(i, seed + 1, vyMin, vyMax) });
};
spray(T0 + 0.06, X0, 4, 80, DIR * 14, 16, 22, 40);
spray(T1, X0 + DIR * ARC_W, 7, 70, 0, 34, 35, 60);
const LINE_FADE = 0.2, LINE_MEAN = 1 - LINE_FADE;
const lines = Array.from({ length: Math.round(46 * (VW + 40) / (960 + 40) / LINE_MEAN) }, (_, i) => ({
x: R(i, 2, -30, VW), y: WATER + 5 + (i % 9) * 8.4 + R(i, 3, -2, 2), len: R(i, 4, 10, 34), v: R(i, 1, 4, 9), ph: rnd(i, 5),
}));
let wall = null;
const buildWall = () => {
const d = [`M-10 ${EDGE + 5} L${VW + 10} ${EDGE + 5}`, `M-10 ${EDGE + 10.5} Q${VW / 2} ${EDGE + 10} ${VW + 10} ${EDGE + 10.6}`];
for (let x = R(0, 10, 0, 20), j = 0; x < VW; x += R(j, 11, 28, 44), j++) d.push(`M${x} ${EDGE} l0.4 5`);
[[EDGE + 5, EDGE + 10.5, 0], [EDGE + 10.5, WATER, 8]].forEach(([y0, y1, o], c) => {
for (let x = R(c, 12, 0, 14) + o, j = 0; x < VW; x += R(j, 13 + c, 12, 24), j++) {
d.push(`M${x} ${y0 + 0.4} Q${x + R(j, 15 + c, -1, 1)} ${(y0 + y1) / 2} ${x + R(j, 17 + c, -0.6, 0.6)} ${y1 - 0.4}`);
}
});
for (let i = 0, n = Math.round(40 * VW / 960); i < n; i++) {
const x = R(i, 20, 4, VW - 4), y = R(i, 21, EDGE + 6, WATER - 2);
d.push(`M${x} ${y} l${R(i, 22, 1, 2.6)} ${R(i, 23, -0.3, 0.3)}`);
}
const moss = [];
for (let i = 0, n = Math.round(26 * VW / 960); i < n; i++) {
const x = R(i, 30, 0, VW);
moss.push(`M${x} ${EDGE + 5} q-1 3 0.4 5 M${x + 2} ${EDGE + 5} q1 2.6 -0.2 4.4`);
}
wall = {
body: new Path2D(`M-10 ${EDGE} L${VW + 10} ${EDGE} L${VW + 10} ${WATER} L-10 ${WATER}Z`),
joints: new Path2D(d.join(' ')),
moss: new Path2D(moss.join(' ')),
water: new Path2D(`M-10 ${WATER} L${VW + 10} ${WATER} L${VW + 10} ${VH + 10} L-10 ${VH + 10}Z`),
spots: (() => { const p = new Path2D(); [[2, -1.5, 3.2, 1.8], [-5, 1, 2.6, 1.6], [8.6, -0.8, 1.6, 1.2]].forEach(([x, y, rx, ry]) => { p.moveTo(x + rx, y); p.ellipse(x, y, rx, ry, 0, 0, TAU); }); return p; })(),
eye: (() => { const p = new Path2D(); p.arc(9, -0.8, 0.9, 0, TAU); return p; })(),
};
};
const arcY = u => SURF - ARC_H * Math.sin(Math.PI * u);
const koiX = t => X0 + DIR * VX * (t - T0);
const koiY = t => {
const u = (t - T0) / JUMP;
if (u >= 0 && u <= 1) return arcY(u);
const w = u < 0 ? smooth(T0 - 0.5, T0, t) : 1 - smooth(T1, T1 + 0.5, t);
return mix(DEEP + Math.sin(TAU * 2 * t / CYC), arcY(u), w);
};
const koiAng = t => Math.atan2(koiY(t + 0.01) - koiY(t - 0.01), VX * 0.02);
const koiBend = t => Math.sin((t - T0) * 18 / JUMP) * 2;
const subAlpha = t => SUB * smooth(SWIM_IN, SWIM_IN + 0.7, t) * (1 - smooth(T1 + 0.4, SWIM_OUT, t));
const koi = (k, x, y, ang, bend) => {
k.save();
k.translate(x, y); k.rotate(ang * DIR); k.scale(DIR, 1);
const body = new Path2D(`M-11 0 Q-4 -5.4 6 -3.6 Q11 -2 12 0 Q11 2 6 3.6 Q-4 5.4 -11 0Z M-11 0 L-17 ${-4.5 + bend} Q-15 0 -17 ${4.5 + bend}Z`);
k.fillStyle = KOI_BODY; k.fill(body); pen(k, body, SP * 0.8);
k.fillStyle = KOI_SPOT; k.fill(wall.spots);
shape(k, 'M-1 3 L-4 7.5 L2 4Z', SP * 0.6);
blot(k, wall.eye);
k.restore();
};
const koiPart = (k, t, below) => {
const a = below ? subAlpha(t) : 1;
if (a <= 0.001) return;
k.save();
k.beginPath();
if (below) k.rect(-20, SURF, VW + 40, VH); else k.rect(-20, -20, VW + 40, SURF + 20);
k.clip();
k.globalAlpha = a;
koi(k, koiX(t), koiY(t), koiAng(t), koiBend(t));
k.restore();
};
CELLS[5] = (k, w, h, u) => {
if (!wall) buildWall();
paper(k);
k.save();
k.scale(S, S);
shape(k, wall.body, SP);
pen(k, wall.joints, SP * 0.5);
pen(k, wall.moss, SP * 0.45);
k.fillStyle = WATER_FILL; k.fill(wall.water);
if (u > SWIM_IN && u < SWIM_OUT) koiPart(k, u, true);
inkLine(k, -10, WATER, VW + 10, WATER, SP * 0.8, 6, 0.15);
for (const l of lines) {
if (l.y > VH + 2) continue;
const s = wrap(u / CYC + l.ph, 1);
const x = l.x + l.v * CYC * (s - 0.5);
const y = l.y + Math.sin(TAU * u / CYC + x * 0.04) * 0.7;
k.globalAlpha = smooth(0, LINE_FADE, s) * (1 - smooth(1 - LINE_FADE, 1, s));
pen(k, `M${x} ${y} Q${x + l.len / 2} ${y - 1.2} ${x + l.len} ${y}`, SP * 0.5);
}
k.globalAlpha = 1;
for (const r of rings) {
const t = u - r.t0;
if (t < 0 || t > RING_LIFE) continue;
k.globalAlpha = 1 - t / RING_LIFE;
const e = new Path2D(); e.ellipse(r.x, r.y, (2 + t * 12) * r.big, (0.6 + t * 2.2) * r.big, 0, 0, TAU);
pen(k, e, SP * 0.55);
}
k.globalAlpha = 1;
for (const d of drops) {
const t = u - d.t0;
if (t <= 0) continue;
const y = SURF - d.vy * t + G * t * t / 2;
if (y > SURF) continue;
const e = new Path2D(); e.ellipse(d.x + d.vx * t, y, 1.3, 0.75, Math.atan2(G * t - d.vy, d.vx), 0, TAU);
shape(k, e, SP * 0.5);
}
if (u > SWIM_IN && u < SWIM_OUT) koiPart(k, u, false);
k.restore();
};
}
{
const S = 2.2;
const SP = 0.8;
const RED = '#b3412d', CREAM = '#fbf3e6', GLASS = '#e8f2f4';
const JP = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti SC",serif';
const GROUND = 88, EAVE = 16;
const WIND_SPEED = 230;
const WEAK = 1.0, STRONG = 2.4;
const bump = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const wind = t => {
t = wrap(t);
return WEAK * bump(t, 0.1, 0.6, 0.9, 1.6) + STRONG * bump(t, 1.8, 2.3, 2.7, 3.5) * (1 + 0.12 * Math.sin(TAU * (t - 1.8) * 1.25));
};
const env = t => clamp(wind(t) / WEAK);
const CALM = [3.4, 4.2], CALM_K = 3;
const calm = t => { t = wrap(t); return t < 2 ? 1 - smooth(0, 0.15, t) : smooth(CALM[0], CALM[1], t); };
const wobble = (t, k = 1) => Math.sin(t * 1.3 * k) * 0.6 + Math.sin(t * 2.7 * k + 1.7) * 0.3 + Math.sin(t * 5.1 * k + 4.1) * 0.1;
const FURIN = { x: 96, y: 30 };
const LANTERNS = [{ x: 120, y: 22, ph: 0.7 }, { x: 216, y: 22, ph: 3.1 }];
const NOREN = { x0: 136, x1: 202, y: 25, len: 24, panels: 4, label: '茶' };
const DOOR = [132, 23, 206, 88];
const PILLARS = [74, 232];
const WDX = -30, WDY = -200;
const ROOTS = [[104, 212], [86, 252], [82, 190], [64, 216], [52, 252], [70, 196], [94, 230], [40, 226]];
const strands = [];
ROOTS.forEach(([rx, ry], i) => {
for (let j = 0; j < 2; j++) {
const y = ry + WDY - 3 + rnd(i, j + 7) * 8;
strands.push({ x: rx + WDX + (rnd(i, j) - 0.5) * 20, y, len: Math.min(80 + rnd(i, j + 13) * 70, GROUND - 8 - y), ph: rnd(i, j + 19) * 6, stiff: 0.7 + rnd(i, j + 29) * 0.6 });
}
});
const units = [];
const unit = (k, d, x, force) => units.push({ k, d, delay: x / WIND_SPEED, force }) - 1;
const iStrand = strands.map(s => unit(3.2 * s.stiff, 0.9, s.x, (t, tl) => wind(tl) * 0.32 + wobble(t * 0.6 + s.ph) * 0.12 * env(tl)));
const iLantern = LANTERNS.map(l => unit(10, 1.1, l.x, (t, tl) => wind(tl) * 0.5 + Math.sin(t * 0.9 + l.ph) * 0.15 * env(tl)));
const nw = (NOREN.x1 - NOREN.x0) / NOREN.panels;
const iCloth = Array.from({ length: NOREN.panels }, (_, i) => unit(22, 3.2, NOREN.x0 + (i + 0.5) * nw, (t, tl) => wind(tl) * 2.2 + Math.sin(t * 1.7 + i * 1.9) * 0.6 * env(tl)));
const iBell = unit(14, 1.4, FURIN.x, (t, tl) => wind(tl) * 0.9 + wobble(t * 0.7) * 0.4 * env(tl));
const iClap = unit(9, 1.6, FURIN.x, (t, tl, x) => 9 * 1.6 * x[iBell] + wind(tl) * 2.2 + Math.sin(t * 2.3) * 0.6 * env(tl));
const DT = SIM_DT, N = Math.round(CYC / DT), M = units.length;
const HIT = 0.35;
let table = null, hits = null;
const build = () => {
const x = new Float64Array(M), v = new Float64Array(M);
table = new Float64Array(N * M);
for (let c = 0; c < SIM_WARM; c++) for (let n = 0; n < N; n++) {
if (c === SIM_WARM - 1) for (let m = 0; m < M; m++) table[n * M + m] = x[m];
const t = n * DT;
for (let m = 0; m < M; m++) {
const s = units[m], tl = t - s.delay;
const c = calm(tl), kk = s.k * mix(1, CALM_K, c), d = mix(s.d, Math.max(s.d, 2 * Math.sqrt(kk)), c);
v[m] += (-x[m] * kk + s.force(t, tl, x) - v[m] * d) * DT;
x[m] += v[m] * DT;
}
}
hits = [];
for (let n = 0; n < N; n++) {
const r0 = Math.abs(table[((n + N - 1) % N) * M + iClap] - table[((n + N - 1) % N) * M + iBell]);
const r1 = Math.abs(table[n * M + iClap] - table[n * M + iBell]);
if (r0 < HIT && r1 >= HIT && (!hits.length || n * DT - hits[hits.length - 1] > 0.3)) hits.push(n * DT);
}
};
const state = u => {
if (!table) build();
const f = wrap(u) / DT, i = Math.floor(f) % N, t = f - Math.floor(f), j = (i + 1) % N;
const out = new Float64Array(M);
for (let m = 0; m < M; m++) out[m] = table[i * M + m] * (1 - t) + table[j * M + m] * t;
return out;
};
const ringAt = u => { let r = 0; for (const h of hits) r = Math.max(r, 1 - wrap(u - h) * 0.9); return r; };
const rect = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z`;
let ST = null;
const buildStatic = () => {
const x0 = 70, x1 = 330, ridge = -24, inset = 30, tile = 5.6, sori = 2.8, depth = 2.6;
const cx = (x0 + x1) / 2;
const eaveY = x => EAVE - sori * Math.pow(Math.abs(x - cx) / ((x1 - x0) / 2), 2.2);
const ch = [], ends = [], raf = [];
for (let x = x0 + tile * 0.8; x < x1 - tile * 0.4; x += tile) {
const t = (x - x0) / (x1 - x0), ey = eaveY(x) - 0.4, top = mix(x0 + inset, x1 - inset, t);
ch.push(`M${x} ${ey - 1.6} Q${mix(x, top, 0.5) + (t - 0.5) * 2} ${mix(ey, ridge, 0.55)} ${top} ${ridge + 1}`);
ends.push(`M${x + 1.35} ${ey} A1.35 1.35 0 1 0 ${x - 1.35} ${ey} A1.35 1.35 0 1 0 ${x + 1.35} ${ey}Z`);
}
for (let x = x0 + 5; x < x1 - 3; x += 4.2) raf.push(`M${x} ${eaveY(x) + depth + 0.6} l0 1.8`);
const W = (x, y) => `${x + WDX} ${y + WDY}`;
const gut = [];
for (let x = 0, i = 0; x < CW / S; x += 16 + rnd(i, 3) * 10, i++) gut.push(`M${x} ${GROUND} L${x} ${GROUND + 4}`);
ST = {
wall: new Path2D(rect(x0 + 2, EAVE, CW / S + 2, GROUND)),
beam: new Path2D(`M${x0 + 2} ${EAVE + 6} L${CW / S + 2} ${EAVE + 6}`),
roof: new Path2D(`M${x0} ${eaveY(x0)} Q${cx} ${EAVE + sori * 0.6} ${x1} ${eaveY(x1)} L${x1 - inset} ${ridge} L${x0 + inset} ${ridge}Z`),
channels: new Path2D(ch.join(' ')),
tiles: new Path2D(ends.join(' ')),
fascia: new Path2D(`M${x0 + 1} ${eaveY(x0) + depth} Q${cx} ${EAVE + sori * 0.6 + depth} ${x1 - 1} ${eaveY(x1) + depth}`),
rafters: new Path2D(raf.join(' ')),
pillars: PILLARS.map(x => new Path2D(rect(x, eaveY(x) + depth + 2.4, x + 5, GROUND))),
door: new Path2D(rect(...DOOR)),
doorLines: new Path2D(`M${DOOR[0] + 3} ${DOOR[1] + 34} L${DOOR[2] - 3} ${DOOR[1] + 34} M${(DOOR[0] + DOOR[2]) / 2} ${DOOR[1] + 3} L${(DOOR[0] + DOOR[2]) / 2} ${GROUND}`),
string: new Path2D(`M${FURIN.x} ${eaveY(FURIN.x) + depth} L${FURIN.x} ${FURIN.y - 3}`),
ground: new Path2D(`M0 ${GROUND} L${CW / S} ${GROUND}`),
gutter: new Path2D(`M0 ${GROUND + 4} L${CW / S} ${GROUND + 4} ` + gut.join(' ')),
trunk: new Path2D(`M${W(14, 384)} Q${W(20, 340)} ${W(16, 300)} Q${W(12, 262)} ${W(34, 236)} Q${W(46, 222)} ${W(40, 206)} L${W(46, 206)} Q${W(54, 226)} ${W(42, 244)} Q${W(24, 270)} ${W(28, 306)} Q${W(32, 344)} ${W(28, 384)}Z`),
boughs: new Path2D(`M${W(36, 238)} Q${W(66, 214)} ${W(104, 212)} M${W(30, 260)} Q${W(60, 246)} ${W(86, 252)} M${W(40, 222)} Q${W(22, 204)} ${W(-4, 202)} M${W(42, 214)} Q${W(56, 196)} ${W(82, 190)}`),
bark: new Path2D(`M${W(20, 330)} q3 -6 0 -12 M${W(24, 290)} q-3 -6 1 -12`),
};
};
const lantern = (k, l, a) => {
const r = 6.4, h = 15;
k.save(); k.translate(l.x, l.y); k.rotate(-a);
paint(k, `M${-r * 0.75} 4 Q${-r * 1.18} ${4 + h / 2} ${-r * 0.75} ${4 + h} L${r * 0.75} ${4 + h} Q${r * 1.18} ${4 + h / 2} ${r * 0.75} 4Z`, RED, SP * 0.8);
const ribs = [];
for (let i = 1; i < 5; i++) { const yy = 4 + (h * i) / 5, wv = r * (1.18 - 0.3 * Math.abs(i / 5 - 0.5) * 2); ribs.push(`M${-wv * 0.95} ${yy} Q0 ${yy + 1} ${wv * 0.95} ${yy}`); }
pen(k, ribs.join(' '), SP * 0.4);
blot(k, `M${-r * 0.6} 2 L${r * 0.6} 2 L${r * 0.6} 4.4 L${-r * 0.6} 4.4Z M${-r * 0.6} ${4 + h - 0.4} L${r * 0.6} ${4 + h - 0.4} L${r * 0.6} ${6.4 + h} L${-r * 0.6} ${6.4 + h}Z`);
pen(k, 'M0 -4 L0 2', SP * 0.5);
k.fillStyle = CREAM; k.font = `700 ${h * 0.42}px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('茶', 0, 4 + h / 2);
k.restore();
};
CELLS[6] = (k, w, h, u) => {
paper(k);
if (!ST) buildStatic();
const x = state(u), ring = ringAt(u);
k.save(); k.scale(S, S);
shape(k, ST.wall, SP);
pen(k, ST.beam, SP * 0.6);
shape(k, ST.door, SP * 0.9);
pen(k, ST.doorLines, SP * 0.45);
shape(k, ST.roof, SP);
pen(k, ST.channels, SP * 0.5);
k.fillStyle = PAPER; k.fill(ST.tiles); pen(k, ST.tiles, SP * 0.55);
pen(k, ST.fascia, SP * 0.7);
pen(k, ST.rafters, SP * 0.6);
ST.pillars.forEach(p => shape(k, p, SP * 0.8));
pen(k, ST.ground, SP);
pen(k, ST.gutter, SP * 0.5);
const { x0, x1, y, len, panels } = NOREN;
pen(k, `M${x0 - 2} ${y} L${x1 + 2} ${y}`, SP * 1.2);
let sw = 0;
for (let i = 0; i < panels; i++) {
const cxp = x0 + i * nw, cw = nw - 0.8;
const s = x[iCloth[i]] * len * 0.45, flt = Math.sin(u * 3.1 + i) * 0.5 * env(u - units[iCloth[i]].delay);
shape(k, `M${cxp} ${y} L${cxp + cw} ${y} Q${cxp + cw + s * 0.4} ${y + len * 0.6} ${cxp + cw + s + flt} ${y + len} L${cxp + s + flt} ${y + len - 0.6} Q${cxp + s * 0.4} ${y + len * 0.6} ${cxp} ${y}Z`, SP * 0.8);
sw += s;
}
k.fillStyle = INK; k.font = `700 ${Math.min(len * 0.42, nw * 0.95)}px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText(NOREN.label, (x0 + x1) / 2 + (sw / panels) * 0.6, y + len * 0.48);
LANTERNS.forEach((l, i) => lantern(k, l, x[iLantern[i]]));
const a = x[iBell], sa = x[iClap];
pen(k, ST.string, SP * 0.45);
const bx = FURIN.x + Math.sin(a) * 6, by = FURIN.y + Math.cos(a) * 6;
pen(k, `M${FURIN.x} ${FURIN.y - 3} L${bx} ${by}`, SP * 0.45);
const cx = bx + Math.sin(sa) * 4, cy = by + 5 + Math.cos(sa) * 4;
pen(k, `M${bx} ${by} L${cx} ${cy} M${cx - 0.8} ${cy} l1.6 0`, SP * 0.45);
paint(k, `M${bx - 4} ${by + 5} Q${bx - 4.2} ${by - 0.6} ${bx} ${by - 0.6} Q${bx + 4.2} ${by - 0.6} ${bx + 4} ${by + 5}Z`, GLASS, SP * 0.7);
const sx = cx + Math.sin(sa) * 9, sy = cy + Math.cos(sa) * 9;
shape(k, `M${cx - 1.6} ${cy + 1} L${cx + 1.6} ${cy + 1} L${sx + 1.6} ${sy} L${sx - 1.6} ${sy}Z`, SP * 0.55);
if (ring > 0.02) {
k.globalAlpha = ring;
pen(k, [7, 11].map(r => `M${bx - r * 0.7} ${by - r * 0.1 - 4} Q${bx} ${by - r - 4} ${bx + r * 0.7} ${by - r * 0.1 - 4}`).join(' '), SP * 0.5);
k.globalAlpha = 1;
}
shape(k, ST.trunk, SP);
pen(k, ST.boughs, SP * 0.8);
pen(k, ST.bark, SP * 0.45);
strands.forEach((s, i) => {
const sa2 = x[iStrand[i]], e = env(u - units[iStrand[i]].delay);
let d = '', lv = '';
for (let j = 0; j <= 10; j++) {
const q = j / 10, sway = sa2 * s.len * q * q * 0.9 + Math.sin(u * 1.6 + s.ph + q * 3) * 1.2 * q * e;
const px = s.x + sway + q * 2, py = s.y + s.len * q - Math.abs(sa2) * s.len * q * q * 0.12;
d += (j ? 'L' : 'M') + px + ' ' + py;
if (j >= 2) lv += `M${px} ${py} l${j % 2 ? -2 : 2} 2.4`;
}
pen(k, d, SP * 0.5);
pen(k, lv, SP * 0.45);
});
k.restore();
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
