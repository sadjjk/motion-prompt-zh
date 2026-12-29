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
const VX = 190, VY = 112, VW = 770, VS = CW / VW;
const SP = 0.8 * 1.8;
const BASE = 344, EDGE = 356, WATER = 370, BOT = VY + CH / VS + 4;
const JP = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti SC",serif';
const W8 = TAU / CYC;
const RED = hx('#b3412d'), RED_NIGHT = hx('#6e2a22'), WARM = hx('#ffcf7e');
const PAIL = hx('#e9c45a'), PAIL_NIGHT = hx('#6d6240');
const TK = [[0, 0.62], [0.9, 0.70], [2.6, 0.79], [4.3, 1.13], [5.1, 1.27], [5.8, 1.45], [6.4, 1.62]];
const tauAt = dayClock(TK);
const within = (tm, o0, o1) => { const d = wrap(tm - o0, 1), L = wrap(o1 - o0, 1); return smooth(0, 0.012, d) * smooth(L, L - 0.012, d); };
let seed = 11;
const srnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a); };
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const rect = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z`;
const CHIM_TOP = 150, CHIM_X = 901;
const windAt = u => 0.3 + 0.1 * Math.sin(W8 * u) + 0.05 * Math.sin(2 * W8 * u + 1);
const nightTint = (c, inkT, amt = 0.55) => mc(c, mc(c, [12, 16, 30], 0.6), inkT * amt);
let F = null;
const strokeIt = (k, p, w) => { k.lineWidth = w; k.strokeStyle = F.ink; if (p) k.stroke(p); else k.stroke(); };
function txt(k, x, y, s, size, vertical, wt, col) {
k.fillStyle = col; k.font = `${wt} ${size}px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
if (!vertical) { k.fillText(s, x, y); return; }
const ch = [...s];
ch.forEach((c, i) => k.fillText(c, x, y + (i - (ch.length - 1) / 2) * size));
}
function drawNoren(k, c, n) {
const show = within(F.tau, n.open[0], n.open[1]);
if (show < 0.005) return;
k.save(); k.globalAlpha = show; k.translate(0, -(1 - ease(show)) * 6);
const w = (n.x1 - n.x0) / n.panels;
strokeIt(k, new Path2D(`M${n.x0 - 2} ${n.y} L${n.x1 + 2} ${n.y}`), SP * 1.2);
let sw = 0;
for (let i = 0; i < n.panels; i++) {
const x = n.x0 + i * w, cw = w - 0.8;
const a = F.wind * 0.1 + 0.031 * Math.sin(2 * W8 * F.u + n.ph[i]);
const s = a * n.len * 0.45, flt = Math.sin(3 * W8 * F.u + i) * 0.5, y = n.y, L = n.len;
const p = new Path2D(`M${x} ${y} L${x + cw} ${y} Q${x + cw + s * 0.4} ${y + L * 0.6} ${x + cw + s + flt} ${y + L} L${x + s + flt} ${y + L - 0.6} Q${x + s * 0.4} ${y + L * 0.6} ${x} ${y}Z`);
k.fillStyle = F.paper; k.fill(p); k.lineJoin = 'round'; strokeIt(k, p, SP * 0.8);
sw += s;
}
txt(k, (n.x0 + n.x1) / 2 + sw / n.panels * 0.6, n.y + n.len * 0.48, n.label, Math.min(n.len * 0.42, w * 0.95), false, 700, F.ink);
k.restore();
}
function drawLantern(k, c, l) {
const a = F.wind * 0.05 + 0.016 * Math.sin(W8 * F.u + l.ph);
const lit = smooth(l.thr, l.thr + 0.2, F.P.lamp);
l.a = a; l.lit = lit;
const base = l.red ? mc(RED, RED_NIGHT, F.P.inkT * (1 - lit)) : F.P.paper;
const { r, h } = l;
k.save(); k.translate(l.x, l.y); k.rotate(-a);
const body = new Path2D(`M${-r * 0.75} 4 Q${-r * 1.18} ${4 + h / 2} ${-r * 0.75} ${4 + h} L${r * 0.75} ${4 + h} Q${r * 1.18} ${4 + h / 2} ${r * 0.75} 4Z`);
k.fillStyle = css(mc(base, l.red ? hx('#ff8a4a') : WARM, lit * 0.95)); k.fill(body); strokeIt(k, body, SP * 0.8);
const ribs = [];
for (let j = 1; j < 5; j++) { const yy = 4 + (h * j) / 5, wv = r * (1.18 - 0.3 * Math.abs(j / 5 - 0.5) * 2); ribs.push(`M${-wv * 0.95} ${yy} Q0 ${yy + 1} ${wv * 0.95} ${yy}`); }
strokeIt(k, new Path2D(ribs.join(' ')), SP * 0.4);
k.fillStyle = F.ink;
k.fill(new Path2D(`M${-r * 0.6} 2 L${r * 0.6} 2 L${r * 0.6} 4.4 L${-r * 0.6} 4.4Z M${-r * 0.6} ${4 + h - 0.4} L${r * 0.6} ${4 + h - 0.4} L${r * 0.6} ${6.4 + h} L${-r * 0.6} ${6.4 + h}Z`));
strokeIt(k, new Path2D('M0 -4 L0 2'), SP * 0.5);
txt(k, 0, 4 + h / 2, l.label, h * 0.42, l.label.length > 1, 700, l.red ? '#fbf3e6' : F.ink);
k.restore();
}
function drawFurin(k) {
const x = 412, y = 207, u = F.u;
const a = F.wind * 0.9 / 14 + 0.03 * Math.sin(W8 * u);
const sa = a * 1.6 + F.wind * 2.2 / 9 + 0.1 * Math.sin(2 * W8 * u + 0.6);
const bx = x + Math.sin(a) * 6, by = y + Math.cos(a) * 6;
strokeIt(k, new Path2D(`M${x} ${y - 3} L${bx} ${by}`), SP * 0.45);
const bell = new Path2D(`M${bx - 4} ${by + 5} Q${bx - 4.2} ${by - 0.6} ${bx} ${by - 0.6} Q${bx + 4.2} ${by - 0.6} ${bx + 4} ${by + 5}Z`);
k.fillStyle = css(nightTint(hx('#e8f2f4'), F.P.inkT)); k.fill(bell); strokeIt(k, bell, SP * 0.7);
const cx = bx + Math.sin(sa) * 4, cy = by + 5 + Math.cos(sa) * 4;
strokeIt(k, new Path2D(`M${bx} ${by} L${cx} ${cy} M${cx - 0.8} ${cy} l1.6 0`), SP * 0.45);
const sx = cx + Math.sin(sa) * 9, sy = cy + Math.cos(sa) * 9;
const strip = new Path2D(`M${cx - 1.6} ${cy + 1} L${cx + 1.6} ${cy + 1} L${sx + 1.6} ${sy} L${sx - 1.6} ${sy}Z`);
k.fillStyle = F.paper; k.fill(strip); strokeIt(k, strip, SP * 0.55);
}
let OPS = null, WINS = null, LANTERNS = null, NORENS = null, REFL = null, STARS = null, LINES = null, FLIES = null;
function build() {
seed = 11;
for (let i = 0; i < 450; i++) srnd(0, 1);
const ops = [], wins = [], lanterns = [], norens = [];
const S = (d, w = SP) => ops.push({ t: 'S', p: new Path2D(d), w });
const P = (d, w = SP) => ops.push({ t: 'P', p: new Path2D(d), w });
const B = d => ops.push({ t: 'B', p: new Path2D(d) });
const C = (col, d, w = SP) => ops.push({ t: 'C', col, p: new Path2D(d), w });
const T = (x, y, s, size, o = {}) => ops.push({ t: 'T', x, y, s, size, v: !!o.vertical, wt: o.weight || 600, col: o.col || 'ink' });
const D = fn => ops.push({ t: 'D', fn });
const pane = (x0, y0, x1, y1, o = {}) => {
const thr = o.thr !== undefined ? o.thr : srnd(0.15, 0.6);
const lateOff = o.lateOff !== undefined ? o.lateOff : (srnd(0, 1) < 0.45 ? srnd(0.93, 1.12) : 9);
const warmth = o.warmth !== undefined ? o.warmth : srnd(0, 1);
const w = { p: new Path2D(rect(x0, y0, x1, y1)), x0, y0, x1, y1, thr, lateOff, warmth };
wins.push(w); ops.push({ t: 'W', w });
return w;
};
function roof({ x0, x1, eave, ridge, inset, tile = 5.6, sori = 2.8, depth = 2.6, oni = true, rafters = true }) {
const cx = (x0 + x1) / 2;
const eaveY = x => eave - sori * Math.pow(Math.abs(x - cx) / ((x1 - x0) / 2), 2.2);
S(`M${x0} ${eaveY(x0)} Q${cx} ${eave + sori * 0.6} ${x1} ${eaveY(x1)} L${x1 - inset} ${ridge} L${x0 + inset} ${ridge}Z`);
const ch = [], ends = [];
for (let x = x0 + tile * 0.8; x < x1 - tile * 0.4; x += tile) {
const t = (x - x0) / (x1 - x0), ey = eaveY(x) - 0.4, top = mix(x0 + inset, x1 - inset, t);
ch.push(`M${x} ${ey - 1.6} Q${mix(x, top, 0.5) + (t - 0.5) * 2} ${mix(ey, ridge, 0.55)} ${top} ${ridge + 1}`);
ends.push(oval(x, ey, 1.35, 1.35));
}
P(ch.join(' '), SP * 0.5);
S(ends.join(' '), SP * 0.55);
P(`M${x0 + 1} ${eaveY(x0) + depth} Q${cx} ${eave + sori * 0.6 + depth} ${x1 - 1} ${eaveY(x1) + depth}`, SP * 0.7);
if (rafters) {
const r = [];
for (let x = x0 + 5; x < x1 - 3; x += 4.2) r.push(`M${x} ${eaveY(x) + depth + 0.6} l0 1.8`);
P(r.join(' '), SP * 0.6);
}
const rx0 = x0 + inset - 4, rx1 = x1 - inset + 4;
S(rect(rx0, ridge - 5.5, rx1, ridge + 0.5), SP * 0.9);
P(`M${rx0} ${ridge - 2.6} L${rx1} ${ridge - 2.6}`, SP * 0.5);
if (oni) [rx0, rx1].forEach((x, i) => {
const s = i ? 1 : -1;
S(`M${x} ${ridge + 0.5} L${x} ${ridge - 6} Q${x + s * 0.5} ${ridge - 11} ${x + s * 4.5} ${ridge - 12} Q${x + s * 6.5} ${ridge - 9} ${x + s * 5} ${ridge - 6} L${x + s * 5} ${ridge + 0.5}Z`, SP * 0.85);
P(`M${x + s * 1.6} ${ridge - 4} q${s * 1.4} -1 ${s * 1.8} 1`, SP * 0.5);
});
}
function koshi(x0, x1, y0, y1, gap = 2.3) {
const top = y0 + (y1 - y0) * 0.16;
P(rect(x0, y0, x1, y1), SP * 0.9);
const d = [`M${x0} ${top} L${x1} ${top}`, `M${x0} ${y1 - 3} L${x1} ${y1 - 3}`];
let k = 0;
for (let x = x0 + gap; x < x1 - 0.5; x += gap, k++) d.push(k % 4 === 3 ? `M${x} ${y0} L${x} ${y1}` : `M${x} ${top} L${x} ${y1 - 3}`);
P(d.join(' '), SP * 0.55);
}
function mushiko(x0, y0, x1, y1) {
S(`M${x0 + 3} ${y0} L${x1 - 3} ${y0} Q${x1} ${y0} ${x1} ${y0 + 3} L${x1} ${y1 - 3} Q${x1} ${y1} ${x1 - 3} ${y1} L${x0 + 3} ${y1} Q${x0} ${y1} ${x0} ${y1 - 3} L${x0} ${y0 + 3} Q${x0} ${y0} ${x0 + 3} ${y0}Z`);
const d = [];
for (let x = x0 + 4; x < x1 - 3; x += 5) d.push(`M${x} ${y0 + 2.5} Q${x - 0.6} ${(y0 + y1) / 2} ${x} ${y1 - 2.5} M${x + 2.4} ${y0 + 2.5} Q${x + 1.8} ${(y0 + y1) / 2} ${x + 2.4} ${y1 - 2.5}`);
P(d.join(' '), SP * 0.55);
}
function inuyarai(x0, x1, y0) {
const d = [`M${x0} ${y0 + 1} Q${(x0 + x1) / 2} ${y0 - 1} ${x1} ${y0 + 1}`, `M${x0 - 1} ${BASE - 1} L${x1 + 1} ${BASE - 1}`];
for (let x = x0 + 1.5; x < x1; x += 2.6) d.push(`M${x} ${y0 + 1} Q${x + 0.4} ${(y0 + BASE) / 2 + 3} ${x - 0.6} ${BASE - 1}`);
P(d.join(' '), SP * 0.5);
}
function shojiGrid(x0, y0, x1, y1, cols, rows) {
const d = [rect(x0, y0, x1, y1)];
for (let i = 1; i < cols; i++) { const x = mix(x0, x1, i / cols); d.push(`M${x} ${y0} L${x} ${y1}`); }
for (let j = 1; j < rows; j++) { const y = mix(y0, y1, j / rows); d.push(`M${x0} ${y} L${x1} ${y}`); }
P(d.join(' '), SP * 0.5);
}
function noren(x0, x1, y, len, panels, label, open) {
const n = { x0, x1, y, len, panels, label, open, ph: Array.from({ length: panels }, () => srnd(0, 6)) };
norens.push(n); D((k, c) => drawNoren(k, c, n));
}
function chochin(x, y, r, h, label, red) {
const l = { x, y, r, h, label, red, a0: srnd(-0.05, 0.05), ph: srnd(0, 6), thr: srnd(0.1, 0.3) };
lanterns.push(l); D((k, c) => drawLantern(k, c, l));
}
P('M452 344 Q450 300 446 268 Q440 236 420 214 M462 344 Q463 300 468 262 Q474 236 500 214 M447 262 Q458 248 456 226 Q455 206 462 192', SP * 1.1);
P('M430 224 l-10 -6 M490 222 l12 -4 M456 212 l-8 -10 M468 236 q10 -4 14 -12', SP * 0.7);
[[414, 206, 26], [502, 200, 28], [458, 176, 30], [434, 186, 22], [486, 180, 22], [460, 204, 26], [520, 216, 18], [400, 222, 18]].forEach(([cx, cy, r]) => {
const pts = [];
for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; const rr = r + 2 * Math.abs(Math.sin(a * 6.5)) - 0.6 * Math.sin(a * 3); pts.push(`${cx + rr * Math.cos(a)} ${cy + rr * 0.78 * Math.sin(a)}`); }
S('M' + pts.join('L') + 'Z', SP * 0.8);
});
const fl = [];
for (let i = 0; i < 110; i++) {
const a = srnd(0, TAU), dd = Math.sqrt(srnd(0, 1));
const [cx, cy, r] = [[458, 196, 54], [414, 210, 26], [502, 204, 28]][i % 3];
const x = cx + Math.cos(a) * r * dd * 0.95, y = cy + Math.sin(a) * r * 0.62 * dd, s = srnd(0.8, 1.3);
fl.push(`M${x} ${y - s} l${s * 0.95} ${s * 0.7} l${-s * 0.4} ${s * 1.1} l${-s * 1.1} 0 l${-s * 0.4} ${-s * 1.1}Z`);
}
P(fl.join(' '), SP * 0.45);
S(rect(432, 250, 482, BASE), SP * 0.6);
S('M432 258 L449 286 L449 306 L432 344Z', SP * 0.6);
S('M482 258 L465 286 L465 306 L482 344Z', SP * 0.6);
P('M436 265 L436 337 M440 271 L440 330 M444 278 L444 322 M478 265 L478 337 M474 271 L474 330 M470 278 L470 322', SP * 0.4);
S(rect(449, 288, 465, 306), SP * 0.7);
S('M446 289 L468 289 L465 283 L449 283Z', SP * 0.7);
P('M457 289 L457 306', SP * 0.5);
[[457, 339, 7, 2.4], [456, 328, 5.6, 1.9], [458, 319, 4.4, 1.5], [457, 312, 3.4, 1.1]].forEach(([x, y, rx, ry]) => S(oval(x, y, rx, ry), SP * 0.5));
pane(453.5, 293, 460.5, 301, { thr: 0.05, lateOff: 9 });
P('M457 293 L457 301 M453.5 297 L460.5 297', SP * 0.4);
S(`M893 252 L895 ${CHIM_TOP + 6} L907 ${CHIM_TOP + 6} L909 252Z`);
P('M894.3 160 L907.7 160 M893.9 190 L908.1 190 M893.4 220 L908.6 220', SP * 0.55);
S(rect(892, CHIM_TOP, 910, CHIM_TOP + 6), SP * 0.9);
T(901, 176, 'ゆ', 9, { weight: 800 });
const wireY = x => { if (x >= 488) { const v = (x - 488) / (970 - 488); return 112 + (108 - 112) * v + 26 * 4 * v * (1 - v); } const v = (446 - x) / (446 + 10); return 112 + (104 - 112) * v + 22 * 4 * v * (1 - v); };
const wd = [];
for (const [a, b, off] of [[488, 970, 0], [446, -10, 0], [488, 970, 7], [446, -10, 7]]) {
const pts = []; for (let i = 0; i <= 30; i++) { const x = mix(a, b, i / 30); pts.push(`${x} ${wireY(x) + off * (1 + 0.3 * Math.sin(i))}`); }
wd.push('M' + pts.join('L'));
}
P(wd.join(' '), SP * 0.5);
ops.push({ t: 'SMOKE' });
[[26, 206], [220, 206]].forEach(([x, y]) => { S(rect(x, y + 4, x + 8, 262), SP * 0.8); S(`M${x - 3} ${y + 5} L${x + 11} ${y + 5} L${x + 8} ${y} L${x} ${y}Z`, SP * 0.7); });
S(rect(32, 214, 222, 262));
roof({ x0: 12, x1: 242, eave: 218, ridge: 184, inset: 28 });
mushiko(46, 230, 128, 252);
S(rect(140, 228, 212, 250), SP * 1.1);
P(rect(142.5, 230.5, 209.5, 247.5), SP * 0.5);
T(176, 239.5, '白梅 酒', 11.5, { weight: 800 });
S(rect(20, 270, 234, BASE));
roof({ x0: 14, x1: 240, eave: 274, ridge: 262, inset: 6, tile: 5, sori: 1.4, oni: false });
pane(28, 284, 88, 336);
koshi(26, 90, 280, 340);
S(rect(114, 280, 166, BASE), SP * 0.9);
pane(117, 283, 163, BASE - 1, { thr: 0.05, lateOff: 0.9 });
P('M117 314 L163 314 M140 283 L140 344', SP * 0.45);
noren(116, 164, 281, 26, 3, '酒', [0.29, 0.86]);
const barrel = (x, y, w, h) => {
S(`M${x} ${y + 2} Q${x + w / 2} ${y - 1} ${x + w} ${y + 2} L${x + w} ${y + h - 2} Q${x + w / 2} ${y + h + 1} ${x} ${y + h - 2}Z`, SP * 0.9);
P(`M${x} ${y + 6} Q${x + w / 2} ${y + 3.5} ${x + w} ${y + 6} M${x} ${y + h - 6} Q${x + w / 2} ${y + h - 3.5} ${x + w} ${y + h - 6} M${x + 3} ${y + 1} L${x + 3} ${y + h - 1} M${x + w - 3} ${y + 1} L${x + w - 3} ${y + h - 1}`, SP * 0.5);
S(oval(x + w / 2, y + h / 2, w * 0.24, h * 0.24), SP * 0.6);
T(x + w / 2, y + h / 2, '酒', w * 0.26, { weight: 800 });
};
barrel(172, 318, 28, 26); barrel(202, 318, 28, 26); barrel(187, 292, 28, 26);
P('M102 274 L102 280', SP * 0.6);
const sug = [];
for (let i = 0; i < 360; i++) { const a = srnd(0, TAU), dd = Math.sqrt(srnd(0, 1)) * 11.2; const x = 102 + Math.cos(a) * dd, y = 292 + Math.sin(a) * dd, b = srnd(0, TAU); sug.push(`M${x} ${y} l${Math.cos(b) * 1.6} ${Math.sin(b) * 1.6}`); }
S(oval(102, 292, 12, 12), SP * 0.8);
P(sug.join(' '), SP * 0.45);
P('M97 303 l10 0 M100 303 l-1 5 M105 303 l1 5', SP * 0.5);
S(rect(246, 200, 424, 260));
roof({ x0: 230, x1: 438, eave: 204, ridge: 168, inset: 26 });
pane(262, 212, 318, 250, { thr: 0.12, lateOff: 1.08 });
shojiGrid(290, 212, 318, 250, 3, 5);
shojiGrid(262, 212, 290, 250, 3, 5);
P(rect(262, 212, 318, 250));
pane(340, 212, 404, 250, { thr: 0.3 });
shojiGrid(340, 212, 372, 250, 3, 5); shojiGrid(372, 212, 404, 250, 3, 5);
P(rect(340, 212, 404, 250));
S(rect(250, 238, 418, 258), SP * 0.8);
const bal = [];
for (let x = 254; x < 416; x += 5.2) bal.push(`M${x} 241 L${x} 256`);
P(bal.join(' ') + ' M250 241 L418 241', SP * 0.5);
S(rect(240, 268, 428, BASE));
roof({ x0: 232, x1: 436, eave: 272, ridge: 260, inset: 6, tile: 5, sori: 1.4, oni: false });
pane(246, 282, 294, 322);
koshi(244, 296, 278, 324);
pane(366, 282, 422, 322, { thr: 0.25 });
koshi(364, 424, 278, 324);
inuyarai(244, 296, 326); inuyarai(364, 424, 326);
S(rect(304, 278, 356, BASE), SP * 0.9);
pane(306, 280, 354, BASE - 1, { thr: 0.2 });
const dd2 = [];
for (let x = 308; x < 354; x += 3.4) dd2.push(`M${x} 280 L${x} 343`);
for (let y = 290; y < 342; y += 12) dd2.push(`M306 ${y} L354 ${y}`);
P(dd2.join(' ') + ' M330 280 L330 344', SP * 0.45);
S(rect(316, 270, 344, 276), SP * 0.6);
T(330, 273, '伊 藤', 4.6, { weight: 700 });
[[298, 'pine'], [360, 'asagao']].forEach(([x, kind]) => {
S(`M${x - 5} 336 L${x + 5} 336 L${x + 4} ${BASE} L${x - 4} ${BASE}Z`, SP * 0.7);
if (kind === 'pine') {
P(`M${x} 336 Q${x - 3} 330 ${x + 1} 325 Q${x + 4} 321 ${x - 1} 316 M${x + 1} 325 Q${x + 5} 324 ${x + 7} 321`, SP * 0.8);
[[x - 4, 324, 5.2], [x + 6, 319.5, 4], [x - 1, 314, 4.4]].forEach(([px, py, r]) => {
S(`M${px - r} ${py} Q${px - r * 0.8} ${py - 2.6} ${px - r * 0.3} ${py - 2.2} Q${px} ${py - 3.4} ${px + r * 0.4} ${py - 2.4} Q${px + r} ${py - 2.2} ${px + r} ${py} Q${px} ${py + 1} ${px - r} ${py}Z`, SP * 0.6);
P(Array.from({ length: 4 }, (_, j) => `M${px - r * 0.6 + j * r * 0.4} ${py - 0.5} l0.6 -1.4`).join(' '), SP * 0.35);
});
} else {
P(`M${x - 2} 336 L${x - 2} 300 M${x + 2} 336 L${x + 2} 300 M${x - 3} 312 L${x + 3} 312 M${x - 3} 324 L${x + 3} 324`, SP * 0.5);
P(`M${x} 334 q-4 -8 1 -14 q4 -6 -1 -12 q-3 -4 1 -8`, SP * 0.5);
[[x - 3, 316], [x + 3, 306], [x - 2, 326]].forEach(([fx, fy]) => S(oval(fx, fy, 2.2, 1.8), SP * 0.5));
}
});
D((k, c) => drawFurin(k, c));
S(rect(496, 224, 690, 256));
roof({ x0: 476, x1: 710, eave: 228, ridge: 196, inset: 24 });
mushiko(520, 232, 668, 250);
S(rect(486, 264, 700, BASE));
roof({ x0: 478, x1: 708, eave: 268, ridge: 256, inset: 5, tile: 5, sori: 1.6, oni: false });
pane(492, 272, 614, 330, { thr: 0.02, lateOff: 0.94 });
P('M496 308 L610 308', SP * 0.55);
['だんご', '甘酒', '抹茶', 'おしるこ', '草餅'].forEach((s, i) => { const x = 506 + i * 22; P(`M${x} 283 L${x} 285.5`, SP * 0.4); S(rect(x - 5, 285.5, x + 5, 307), SP * 0.6); T(x, 296.2, s, 4.6, { vertical: true, weight: 700 }); });
S(rect(490, 318, 616, 324), SP * 0.9);
P('M494 324 L494 344 M612 324 L612 344', SP * 0.7);
[528, 574].forEach(x => { S(`M${x - 9} 318 Q${x} 321 ${x + 9} 318 Z`, SP * 0.6); P(`M${x - 7} 315 L${x + 8} 307`, SP * 0.6); [0, 1, 2].forEach(j => S(oval(x - 4 + j * 4.4, 313.5 - j * 2.4, 2.3, 2.3), SP * 0.6)); });
S(rect(490, 270, 616, 282), SP * 0.7);
P(Array.from({ length: 5 }, (_, i) => `M490 ${272 + i * 2} L616 ${272 + i * 2}`).join(' ') + ' M520 268 L520 284 M586 268 L586 284', SP * 0.35);
S('M488 268.5 a2.5 2.5 0 0 0 0 5 L618 273.5 a2.5 2.5 0 0 0 0 -5Z', SP * 0.7);
S(rect(620, 270, 694, BASE), SP * 0.9);
pane(622, 272, 692, BASE - 1, { thr: 0.02, lateOff: 0.95 });
noren(624, 690, 271, 24, 4, '茶', [0.31, 0.9]);
chochin(498, 268, 6.4, 15, '茶', true);
chochin(696, 268, 6.4, 15, '茶', true);
S(rect(708, 252, 944, BASE));
roof({ x0: 700, x1: 952, eave: 256, ridge: 214, inset: 44 });
S('M766 262 Q780 262 790 250 Q806 226 826 222 Q846 226 862 250 Q872 262 886 262 L882 268 Q870 268 860 258 Q846 236 826 232 Q806 236 792 258 Q782 268 770 268Z');
P('M790 252 Q806 230 826 226 Q846 230 862 252', SP * 0.5);
S('M821 222 Q826 214 831 222Z', SP * 0.7);
P('M800 262 L800 344 M852 262 L852 344');
pane(803, 266, 849, BASE - 1, { thr: 0.0, lateOff: 9 });
noren(804, 848, 266, 30, 2, 'ゆ', [0.6, 1.08]);
pane(716, 266, 774, 292, { thr: 0.05, lateOff: 9 });
pane(878, 266, 936, 292, { thr: 0.05, lateOff: 9 });
[[716, 774], [878, 936]].forEach(([a, b]) => shojiGrid(a, 266, b, 292, 6, 2));
S(rect(714, 300, 734, 344), SP * 0.9);
T(724, 322, '松の湯', 9, { vertical: true, weight: 800 });
const ws = [];
for (let x = 740; x < 800; x += 4) ws.push(`M${x} 304 L${x} 344`);
for (let x = 856; x < 940; x += 4) ws.push(`M${x} 304 L${x} 344`);
P(ws.join(' ') + ' M738 304 L800 304 M852 304 L940 304', SP * 0.5);
[[902, 335], [915, 335], [928, 335], [908.5, 326], [921.5, 326], [915, 317]].forEach(([x, y]) => {
C('pail', `M${x - 6} ${y} L${x + 6} ${y} L${x + 5} ${y + 9} L${x - 5} ${y + 9}Z`, SP * 0.7);
P(`M${x - 5.6} ${y + 2.4} L${x + 5.6} ${y + 2.4}`, SP * 0.4);
});
chochin(790, 262, 5.6, 13, 'ゆ', false);
chochin(862, 262, 5.6, 13, 'ゆ', false);
ops.push({ t: 'GLOW' });
S('M586 351 L586 296 M589 351 L589 296', SP * 0.6);
P('M587.5 352 L587.5 262', SP * 0.9);
let rimD = 'M536 273 Q548 256 587.5 252 Q627 256 639 273';
for (let i = 12; i > 0; i--) { const xa = mix(536, 639, i / 12), xb = mix(536, 639, (i - 1) / 12); rimD += ` Q${(xa + xb) / 2} 276.4 ${xb} 273`; }
C('red', rimD + 'Z', SP * 0.8);
P(Array.from({ length: 13 }, (_, i) => `M587.5 252.6 L${mix(538, 637, i / 12)} 272.4`).join(' '), SP * 0.35);
S(oval(587.5, 252, 3.2, 1.6), SP * 0.6);
C('red', rect(516, 330, 600, 336), SP * 0.8);
S(rect(514, 336, 602, 339), SP * 0.7);
P('M520 339 L520 352 M596 339 L596 352 M522 339 L522 352 M594 339 L594 352 M520 348 L596 348', SP * 0.7);
S('M584 330 L585 325 L591 325 L592 330Z', SP * 0.6);
S('M465 352 L466.5 98 L470.5 98 L472 352Z', SP * 0.9);
P('M466 140 L471 140 M466 200 L471 200 M466 260 L471 260 M466 320 L471 320', SP * 0.5);
S(rect(446, 110, 490, 114), SP * 0.8);
[450, 458, 478, 486].forEach(x => S(`M${x - 1.6} 110 L${x + 1.6} 110 L${x + 1.2} 105 L${x - 1.2} 105Z`, SP * 0.5));
S('M472 140 Q480 140 480 146 L480 170 Q480 176 472 176Z', SP * 0.8);
P('M472 150 L479 150 M472 160 L479 160', SP * 0.45);
P('M466 226 Q452 222 446 230', SP * 0.8);
S('M439 230 L453 230 L450 236 L442 236Z', SP * 0.8);
C('lamp', oval(446, 237, 3, 1.6), SP * 0.5);
P(`M0 ${BASE} L960 ${BASE}`);
const cracks = [];
for (let i = 0; i < 34; i++) { const x = srnd(0, 960), y = mix(BASE + 6, EDGE - 2, (srnd(350, 380) - 350) / 30); cracks.push(`M${x} ${y} l${srnd(6, 16)} ${srnd(-0.4, 0.4)}`); }
P(cracks.join(' '), SP * 0.45);
const gut = [];
for (let x = 0; x < 960; x += srnd(16, 26)) gut.push(`M${x} ${BASE} L${x} ${BASE + 4}`);
P(`M0 ${BASE + 4} L960 ${BASE + 4} ` + gut.join(' '), SP * 0.5);
S(`M-10 ${EDGE} L970 ${EDGE} L970 ${WATER} L-10 ${WATER}Z`);
const md = [`M-10 ${EDGE + 4} L970 ${EDGE + 4}`, `M-10 ${EDGE + 9} Q480 ${EDGE + 8.6} 970 ${EDGE + 9.1}`];
for (let x = srnd(0, 20); x < 960; x += srnd(28, 44)) md.push(`M${x} ${EDGE} l0.4 4`);
[[EDGE + 4, EDGE + 9, 0], [EDGE + 9, WATER, 8]].forEach(([y0, y1, o]) => {
for (let x = srnd(0, 14) + o; x < 960; x += srnd(12, 24)) md.push(`M${x} ${y0 + 0.4} Q${x + srnd(-1, 1)} ${(y0 + y1) / 2} ${x + srnd(-0.6, 0.6)} ${y1 - 0.4}`);
});
P(md.join(' '), SP * 0.5);
ops.push({ t: 'WATER' });
OPS = ops; WINS = wins; LANTERNS = lanterns; NORENS = norens;
REFL = wins.filter(w => w.y1 > 300 && w.x1 > VX).map(w => ({ src: w, x: (w.x0 + w.x1) / 2, w: Math.min(40, (w.x1 - w.x0) * 0.8) }))
.concat(lanterns.map(l => ({ src: l, x: l.x, w: 8 })));
STARS = Array.from({ length: 46 }, (_, i) => ({ x: VX + rnd(i, 1) * VW, y: VY + 2 + rnd(i, 2) * 96, r: 0.35 + rnd(i, 3) * 0.7, n: 1 + Math.floor(rnd(i, 4) * 3), ph: rnd(i, 5) * TAU }));
LINES = Array.from({ length: 16 }, (_, i) => ({ x: VX + rnd(i, 11) * VW, y: WATER + 6 + (i % 4) * 8 + rnd(i, 12) * 3, len: 10 + rnd(i, 13) * 24, d: 18 + rnd(i, 14) * 22, ph: rnd(i, 15) }));
FLIES = Array.from({ length: 12 }, (_, i) => ({ cx: VX + 20 + rnd(i, 21) * (VW - 40), cy: 300 + rnd(i, 22) * 100, ph: rnd(i, 23) * TAU, n: 2 + Math.floor(rnd(i, 24) * 4) }));
}
const arcY = y => VY + 8 + (y - 64) * 0.55;
const sunArc = s => [40 + 880 * s, arcY(300 - 236 * Math.sin(Math.PI * s))];
const moonArc = s => [60 + 840 * s, arcY(290 - 205 * Math.sin(Math.PI * s))];
const SUN_SPAN = [0.225, 0.55], MOON_SPAN = [0.775, 0.45];
const SHOOT = { u0: 3.3, dur: 0.9, x: 700, y: 128, dir: -1 };
const MIST = [[330, 140, 100, 0.3], [760, 120, 130, 2.1]];
const radial = (k, x, y, r, stops, alpha) => {
if (alpha < 0.004) return;
const g = k.createRadialGradient(x, y, 0, x, y, r);
stops.forEach(([o, c, a]) => g.addColorStop(o, `rgba(${c},${a})`));
k.globalAlpha = alpha; k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); k.globalAlpha = 1;
};
const WARMGLOW = [[0, '255,213,138', 0.75], [0.45, '255,184,92', 0.28], [1, '255,184,92', 0]];
function cloudD(x, y, w) {
const curl = (cx, cy, s) => `M${cx} ${cy} q${5 * s} 0 ${5 * s} -4 q0 -3.2 ${-3.2 * s} -3.2 q-2.2 0 -2.2 2.2 q0 1.4 1.4 1.4`;
return `M${x} ${y} L${x + w} ${y} ${curl(x + w, y, 1)} ${curl(x, y, -1)} M${x + w * 0.18} ${y - 7} L${x + w * 0.66} ${y - 7} ${curl(x + w * 0.66, y - 7, 1)} M${x + w * 0.42} ${y + 6.5} L${x + w * 0.92} ${y + 6.5} ${curl(x + w * 0.42, y + 6.5, -1)}`;
}
let FAR = null;
function drawSky(k) {
const { P, u, tau } = F;
const g = k.createLinearGradient(0, -20, 0, 500);
g.addColorStop(0, css(P.top)); g.addColorStop(1, css(P.bot));
k.fillStyle = g; k.fillRect(VX - 10, VY - 10, VW + 20, BOT - VY + 20);
if (P.night > 0.01) {
k.fillStyle = '#f5efda';
STARS.forEach(s => {
const tw = 0.55 + 0.45 * Math.sin(s.n * W8 * u + s.ph);
k.globalAlpha = P.night * tw; k.beginPath(); k.arc(s.x, s.y, s.r, 0, TAU); k.fill();
if (s.r > 0.9) { k.globalAlpha = P.night * tw * 0.7 * 0.6; k.lineWidth = 0.35; k.strokeStyle = '#f5efda'; k.stroke(new Path2D(`M${s.x - 2.6} ${s.y} L${s.x + 2.6} ${s.y} M${s.x} ${s.y - 2.6} L${s.x} ${s.y + 2.6}`)); }
});
const su = (u - SHOOT.u0) / SHOOT.dur;
if (su > 0 && su < 1) {
const x = SHOOT.x + SHOOT.dir * 120 * su, y = SHOOT.y + 60 * su;
k.globalAlpha = P.night * Math.sin(Math.PI * su); k.strokeStyle = '#fff6dc'; k.lineWidth = 0.9 * 1.6; k.lineCap = 'round';
k.stroke(new Path2D(`M${x} ${y} L${x - SHOOT.dir * 34 * (1 - su)} ${y - 17 * (1 - su)}`));
}
k.globalAlpha = 1;
}
const su = (wrap(tau, 1) - SUN_SPAN[0]) / SUN_SPAN[1];
if (su > -0.05 && su < 1.05) {
const [x, y0] = sunArc(clamp(su)), y = y0 + (su < 0 || su > 1 ? 30 : 0);
radial(k, x, y, 70, [[0, '255,217,160', 0.55], [1, '255,217,160', 0]], 0.35 + 0.65 * P.sunset);
const d = new Path2D(oval(x, y, 21, 21));
k.fillStyle = css(mc(hx('#fbf3df'), hx('#df5a3a'), P.sunset)); k.fill(d); strokeIt(k, d, SP);
}
const mu = wrap(tau - MOON_SPAN[0], 1) / MOON_SPAN[1];
if (mu <= 1.02) {
const [x, y] = moonArc(clamp(mu)), a = smooth(0, 0.08, mu) * smooth(1.02, 0.94, mu), r = 15;
radial(k, x, y, 60, [[0, '233,228,255', 0.35], [1, '233,228,255', 0]], a);
k.save(); k.translate(x, y); k.rotate(-24 * Math.PI / 180); k.globalAlpha = a;
const m = new Path2D(`M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r * 0.62} ${r} 0 1 0 0 ${-r}Z`);
k.fillStyle = '#f3ecd6'; k.fill(m); k.lineWidth = 0.6; k.strokeStyle = '#f3ecd6'; k.stroke(m);
k.globalAlpha = a * 0.7; k.lineWidth = 0.5; k.strokeStyle = '#cfc6ad'; k.stroke(new Path2D('M3 -6 a2.4 1.8 0 1 0 0.1 0 M8 4 a1.6 1.3 0 1 0 0.1 0'));
k.restore();
}
k.globalAlpha = 0.75 - 0.45 * P.night;
MIST.forEach(([x, y, w, ph]) => strokeIt(k, new Path2D(cloudD(x + 6 * Math.sin(W8 * u + ph), y, w)), SP * 0.75));
if (!FAR) {
const d = [];
let y = 236;
for (let i = 0; i < 5; i++) {
const w = 36 - i * 4.2, bh = 9 - i * 0.6, cx = 640;
d.push({ s: rect(cx - w * 0.42, y - bh, cx + w * 0.42, y), w: 0.75 });
d.push({ p: `M${cx - w * 0.18} ${y} L${cx - w * 0.18} ${y - bh} M${cx + w * 0.18} ${y} L${cx + w * 0.18} ${y - bh}`, w: 0.5 });
y -= bh;
d.push({ s: `M${cx - w} ${y + 1} Q${cx - w * 0.6} ${y - 1} ${cx - w * 0.35} ${y - 5} L${cx + w * 0.35} ${y - 5} Q${cx + w * 0.6} ${y - 1} ${cx + w} ${y + 1} Q${cx} ${y - 2} ${cx - w} ${y + 1}Z`, w: 0.75 });
y -= 5;
}
d.push({ p: `M640 ${y} L640 ${y - 26}`, w: 0.8 });
d.push({ p: Array.from({ length: 6 }, (_, j) => `M637.4 ${y - 4 - j * 3} L642.6 ${y - 4 - j * 3}`).join(' '), w: 0.5 });
FAR = [{ p: 'M0 262 Q80 238 170 222 Q240 206 300 214 Q360 222 420 208 Q470 196 520 188 Q600 176 660 198 Q720 218 790 206 Q860 192 960 214', w: 0.8 },
{ p: 'M140 228 q20 -6 40 -4 M300 216 q16 -2 30 2 M560 186 q26 -4 44 4 M820 202 q18 -4 32 0', w: 0.55 }].concat(d)
.map(o => ({ path: new Path2D(o.s || o.p), fill: !!o.s, w: o.w * SP }));
}
k.globalAlpha = 0.42;
FAR.forEach(o => { if (o.fill) { k.fillStyle = F.paper; k.fill(o.path); } strokeIt(k, o.path, o.w); });
k.globalAlpha = 1;
}
function winLit(w) {
const lit = smooth(w.thr, w.thr + 0.25, F.P.lamp);
if (w.lateOff >= 9) return lit;
const sd = wrap(F.tau - 0.75, 1);
return lit * (1 - smooth(w.lateOff - 0.75, w.lateOff - 0.742, sd) * smooth(0.5, 0.49, sd));
}
function drawGlow(k) {
const { u } = F;
WINS.forEach(w => {
if (w.lit < 0.01) return;
const cx = (w.x0 + w.x1) / 2, cy = (w.y0 + w.y1) / 2, rx = (w.x1 - w.x0) * 0.9 + 10, ry = (w.y1 - w.y0) * 0.9 + 10;
k.save(); k.translate(cx, cy); k.scale(rx, ry); radial(k, 0, 0, 1, WARMGLOW, w.lit * 0.8); k.restore();
});
LANTERNS.forEach(l => {
const cx = l.x + Math.sin(l.a) * -(l.h / 2 + 4), cy = l.y + Math.cos(l.a) * (l.h / 2 + 4);
radial(k, cx, cy, 30 + l.r, WARMGLOW, l.lit * (0.85 + 0.15 * Math.sin(7 * W8 * u + l.ph) * Math.sin(3 * W8 * u)));
});
const on = F.lampOn;
if (on > 0.004) {
const g = k.createLinearGradient(0, 237, 0, 352);
g.addColorStop(0, 'rgba(255,226,168,0.5)'); g.addColorStop(1, 'rgba(255,226,168,0.06)');
k.globalAlpha = on * 0.75; k.fillStyle = g; k.fill(new Path2D('M441 237 L451 237 L496 352 L396 352Z')); k.globalAlpha = 1;
radial(k, 446, 237, 34, WARMGLOW, on);
k.fillStyle = '#fff4d2';
for (let i = 0; i < 4; i++) {
const a = (3 + i) * W8 * u + i * 1.7, r = 5 + i * 2.2;
k.globalAlpha = on * (0.6 + 0.4 * Math.sin(5 * a));
k.beginPath(); k.arc(446 + Math.cos(a) * r + Math.sin(2 * a) * 3, 240 + Math.sin(a) * r * 0.6, 0.7 * 1.5, 0, TAU); k.fill();
}
k.globalAlpha = 1;
}
if (F.P.night > 0.01) FLIES.forEach(fl => {
const a = W8 * u + fl.ph;
const x = fl.cx + Math.sin(a) * 30 + Math.sin(2 * a) * 8, y = fl.cy + Math.sin(a + 1) * 16 + Math.cos(3 * a) * 5;
const b = Math.pow(Math.max(0, Math.sin(fl.n * W8 * u + fl.ph)), 3);
radial(k, x, y, 5.5, [[0, '233,255,154', 0.9], [1, '200,255,106', 0]], F.P.night * b);
k.globalAlpha = F.P.night * (0.3 + 0.7 * b); k.fillStyle = '#f1ffb4'; k.beginPath(); k.arc(x, y, 0.9 * 1.4, 0, TAU); k.fill(); k.globalAlpha = 1;
});
}
const PUFFS = 12, PUFF_LIFE = 6.3;
function drawSmoke(k) {
const { u } = F;
for (let j = 0; j < PUFFS; j++) {
const e = j * CYC / PUFFS, tm = wrap(tauAt(e), 1);
if (!(tm > 0.55 || tm < 0.08)) continue;
const t = wrap(u - e);
if (t > PUFF_LIFE) continue;
const ph = rnd(j, 31) * TAU, wnd = windAt(e);
const x = CHIM_X + (rnd(j, 32) * 4 - 2) + (4 + wnd * 10) * t - (2 / 1.2) * (Math.cos(1.2 * t + ph) - Math.cos(ph));
const y = CHIM_TOP - (9 * t - 0.3 * t * t), r = 3 + rnd(j, 33) * 1.5 + 2.2 * t;
const pts = [];
for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, rr = r * (1 + 0.16 * Math.sin(a * 3 + ph + t)); pts.push(`${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr * 0.8}`); }
const p = new Path2D('M' + pts.join('L') + 'Z');
k.globalAlpha = Math.max(0, 0.9 - t / 7) * smooth(0, 0.25, t);
k.fillStyle = F.paper; k.fill(p); strokeIt(k, p, SP * 0.7);
}
k.globalAlpha = 1;
}
const RINGS = [[0.8, 330, 384], [2.9, 610, 392], [5.0, 820, 380]];
function drawWater(k) {
const { P, u } = F;
const nt = smooth(0.4, 0.6, P.inkT);
const wc = mc(mc(P.paper, hx('#bfd0d8'), 0.32), mc(P.paper, hx('#0f1730'), 0.45), nt);
k.fillStyle = css(wc); k.fillRect(VX - 10, WATER, VW + 20, BOT - WATER + 10);
strokeIt(k, new Path2D(`M${VX - 10} ${WATER} L${VX + VW + 10} ${WATER}`), SP * 0.8);
k.lineCap = 'round';
REFL.forEach(r => {
const lit = r.src.lit || 0;
if (lit < 0.02) return;
for (let j = 0; j < 6; j++) {
const y = WATER + 5 + j * 6, jit = Math.sin(2 * W8 * u + j * 1.7 + r.x * 0.1) * (2 + j * 0.5);
const w = r.w * (1 - j * 0.07) * (0.7 + 0.3 * Math.sin(2 * W8 * u + j));
k.globalAlpha = lit * (0.75 - j * 0.07); k.strokeStyle = '#ffcf7e'; k.lineWidth = (1.4 - j * 0.08) * 1.4;
k.beginPath(); k.moveTo(r.x - w / 2 + jit, y); k.lineTo(r.x + w / 2 + jit, y); k.stroke();
}
});
k.globalAlpha = 1;
LINES.forEach(l => {
const x = l.x + l.d * Math.sin(W8 * u + l.ph * TAU), y = l.y + Math.sin(W8 * u + l.x * 0.04) * 0.7;
strokeIt(k, new Path2D(`M${x} ${y} Q${x + l.len / 2} ${y - 1.2} ${x + l.len} ${y}`), SP * 0.5);
});
RINGS.forEach(([u0, x, y]) => {
const t = wrap(u - u0);
if (t > 1.6) return;
k.globalAlpha = 1 - t / 1.6;
k.beginPath(); k.ellipse(x, y, 2 + t * 12, 0.6 + t * 2.2, 0, 0, TAU); strokeIt(k, null, SP * 0.55);
k.globalAlpha = 1;
});
}
CELLS[7] = (k, w, h, u) => {
if (!OPS) build();
const tau = tauAt(u), P = palette(wrap(tau, 1));
F = { u, tau: wrap(tau, 1), P, wind: windAt(u), paper: css(P.paper), ink: css(P.ink), lampOn: smooth(0.2, 0.45, P.lamp) };
WINS.forEach(wn => { wn.lit = winLit(wn); });
const red = css(mc(RED, RED_NIGHT, P.inkT)), pail = css(mc(PAIL, PAIL_NIGHT, P.inkT)), lamp = css(mc(P.paper, hx('#fff1c9'), F.lampOn));
const winCol = wn => css(mc(P.paper, mc(hx('#ffd58a'), hx('#f0a24e'), wn.warmth), wn.lit * 0.92));
k.save();
k.scale(VS, VS); k.translate(-VX, -VY);
k.lineCap = 'round'; k.lineJoin = 'round';
drawSky(k);
for (const o of OPS) {
switch (o.t) {
case 'S': k.fillStyle = F.paper; k.fill(o.p); strokeIt(k, o.p, o.w); break;
case 'P': strokeIt(k, o.p, o.w); break;
case 'B': k.fillStyle = F.ink; k.fill(o.p); break;
case 'C': k.fillStyle = o.col === 'red' ? red : o.col === 'pail' ? pail : lamp; k.fill(o.p); strokeIt(k, o.p, o.w); break;
case 'W': k.fillStyle = winCol(o.w); k.fill(o.w.p); break;
case 'T': txt(k, o.x, o.y, o.s, o.size, o.v, o.wt, F.ink); break;
case 'D': o.fn(k); break;
case 'SMOKE': drawSmoke(k); break;
case 'GLOW': drawGlow(k); break;
case 'WATER': drawWater(k); break;
}
}
k.restore();
};
}
{
const SP = 1.1, FP = 0.6;
const JP = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti SC",serif';
const W = TAU / CYC;
const bump = (x, a, b, c, d) => smooth(a, b, x) * smooth(d, c, x);
const poly = (pts, close) => 'M' + pts.map(pt).join('L') + (close ? 'Z' : '');
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const FRONT = 156, DEPTH = 24;
const P3 = (x, y, z) => [x + 0.25 * z, FRONT + y - 0.6 * z];
const tauAt = dayClock([[0, 0.62], [0.9, 0.70], [2.6, 0.79], [4.3, 1.13], [5.1, 1.27], [5.8, 1.45], [6.4, 1.62]]);
const lampOn = u => smooth(2.3, 2.34, u) * (1 - 0.85 * bump(u, 2.37, 2.39, 2.43, 2.45)) * smooth(5.66, 5.56, u);
const windAt = u => 0.06
+ 0.55 * bump(u, 0.8, 1.3, 1.9, 2.6) * (1 + 0.18 * Math.sin(11 * W * u))
+ 1.0 * bump(u, 3.25, 3.7, 4.5, 5.2) * (1 + 0.15 * Math.sin(13 * W * u + 1));
const swing = sim([{ type: 'spring', k: 30, d: 4 }, { type: 'pendulum', k: 10, d: 1.1 }, { type: 'spring', k: 40, d: 6 }],
u => { const w = windAt(u); return [0.3 * w, 0.9 * w, 0.28 * w]; });
const RED = hx('#b3412d'), RED_NIGHT = hx('#6e2a22'), INDIGO = hx('#34507a'), TEA = hx('#a8743c');
const night = (c, t) => mc(c, mc(c, [12, 16, 30], 0.6), t * 0.55);
const LIT = { paper: hx('#fbf1dc'), ink: INK_DARK, red: RED, indigo: INDIGO, tea: TEA };
const KEYS = ['paper', 'ink', 'red', 'indigo', 'tea'];
const sceneCol = P => ({ paper: P.paper, ink: P.ink, red: mc(RED, RED_NIGHT, P.inkT), indigo: night(INDIGO, P.inkT), tea: night(TEA, P.inkT) });
const mixCol = (a, b, t) => { const o = {}; KEYS.forEach(n => { o[n] = mc(a[n], b[n], t); }); return o; };
let C = null;
let GA = 1;
const strokeP = (k, d, w = SP, a = 1) => { k.globalAlpha = GA * (a); k.lineWidth = w; k.strokeStyle = C.ink; k.stroke(path(d)); k.globalAlpha = GA; };
const shapeP = (k, d, w = SP, col = C.paper) => { const p = path(d); k.globalAlpha = GA; k.fillStyle = col; k.fill(p); k.lineWidth = w; k.strokeStyle = C.ink; k.stroke(p); };
const WIN = { x0: 352, x1: 500, y0: 18, y1: 128, gx0: 358, gx1: 494, gy0: 24, gy1: 122, mx: 426, my: 64 };
const STARS = [[366, 30, 0.8, 3], [380, 46, 0.6, 5], [398, 28, 1.1, 4], [414, 40, 0.6, 7], [440, 30, 0.7, 6], [456, 48, 0.9, 3], [472, 28, 0.6, 8], [486, 40, 0.8, 5], [434, 52, 0.5, 9]];
const TOWN = [
{ roof: 'M356 106 L366 98 L392 98 L400 106Z', wall: [360, 106, 396, 122], tiles: [[368, 101, 390], [362, 104, 396]] },
{ roof: 'M400 102 L412 92 L438 92 L450 102Z', wall: [404, 102, 446, 122], tiles: [[414, 95, 436], [406, 99, 446]] },
{ roof: 'M448 108 L458 100 L486 100 L498 108Z', wall: [452, 108, 494, 122], tiles: [[460, 103, 484], [452, 106, 494]] },
];
const FARWIN = [[368, 110, 376, 116, 0.15], [410, 106, 418, 112, 0.35], [430, 106, 438, 112, 0.55], [470, 112, 478, 118, 0.75]];
function outside(k, F) {
const { P, tau } = F, tw = wrap(tau, 1);
k.save();
k.beginPath(); k.rect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0); k.clip();
const g = k.createLinearGradient(0, WIN.gy0, 0, WIN.gy1);
g.addColorStop(0, css(P.top)); g.addColorStop(1, css(P.bot));
k.fillStyle = g; k.fillRect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0);
if (P.night > 0.01) {
k.fillStyle = '#f5efda';
STARS.forEach(([x, y, r, n], i) => { k.globalAlpha = GA * (P.night * (0.55 + 0.45 * Math.sin(n * W * F.u + i))); k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); });
k.globalAlpha = GA;
}
let sun = null;
if (tw >= 0.56 && tw < 0.8) { const s = (tw - 0.56) / 0.22; sun = [476 - 56 * s, 30 + 86 * Math.pow(s, 1.2)]; }
else if (tw >= 0.3 && tw < 0.56) { const s = (tw - 0.3) / 0.26; sun = [366 + 110 * s, 118 - 88 * ease(s)]; }
if (sun) {
const [x, y] = sun, gl = k.createRadialGradient(x, y, 0, x, y, 30);
gl.addColorStop(0, 'rgba(255,217,160,0.55)'); gl.addColorStop(1, 'rgba(255,217,160,0)');
k.globalAlpha = GA * (0.35 + 0.65 * P.sunset); k.fillStyle = gl; k.beginPath(); k.arc(x, y, 30, 0, TAU); k.fill(); k.globalAlpha = GA;
shapeP(k, oval(x, y, 9, 9), SP, css(mc(hx('#fbf3df'), hx('#df5a3a'), P.sunset)));
}
if (tau > 0.84 && tau < 1.3) {
const m = (tau - 0.84) / 0.46, x = 372 + 100 * m, y = 104 - 70 * Math.sin(Math.PI / 2 * m), r = 7;
k.save(); k.translate(x, y); k.rotate(-24 * Math.PI / 180); k.globalAlpha = GA * (smooth(0, 0.1, m) * smooth(1, 0.85, m));
k.fillStyle = '#f3ecd6'; k.fill(new Path2D(`M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r * 0.62} ${r} 0 1 0 0 ${-r}Z`));
k.restore();
}
strokeP(k, 'M400 58 L400 100 M391 66 L409 66 M391 66 Q374 72 356 70 M409 66 Q452 76 496 72', FP * 1.4, 0.7);
TOWN.forEach(h => {
const [x0, y0, x1, y1] = h.wall;
shapeP(k, `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1 + 2} L${x0} ${y1 + 2}Z`, FP * 1.4);
shapeP(k, h.roof, FP * 1.4);
h.tiles.forEach(([a, y, b]) => strokeP(k, `M${a} ${y} L${b} ${y}`, FP, 0.8));
});
FARWIN.forEach(([x0, y0, x1, y1, thr]) => {
const lit = smooth(thr, thr + 0.25, P.lamp);
k.fillStyle = css(mc(P.paper, hx('#ffd58a'), lit * 0.92)); k.fillRect(x0, y0, x1 - x0, y1 - y0);
strokeP(k, `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z M${(x0 + x1) / 2} ${y0} L${(x0 + x1) / 2} ${y1}`, FP);
});
k.restore();
}
const BK = { x: 236, z0: 4, z1: 20, pw: 50 };
const pageQuad = (th, bend) => {
const near = [], far = [];
for (let i = 0; i <= 8; i++) {
const r = BK.pw * i / 8, a = th - bend * Math.pow(i / 8, 2);
const x = BK.x + r * Math.cos(a), y = -1.6 - r * Math.sin(a);
near.push(P3(x, y, BK.z0)); far.push(P3(x, y, BK.z1));
}
return 'M' + near.map(pt).join('L') + 'L' + far.reverse().map(pt).join('L') + 'Z';
};
const FLIPS = [{ t: 1.25, d: 0.9, peak: 1.1, back: true }, { t: 3.75, d: 0.55 }, { t: 4.05, d: 0.55 }, { t: 4.4, d: 0.6 }];
function flipAngle(f, u) {
const s = (u - f.t) / f.d;
if (s <= 0 || s >= 1) return null;
if (f.back) return f.peak * Math.sin(Math.PI * s);
return Math.PI * minJerk(s);
}
const textLines = (x0, x1, dir) => {
let d = '';
for (let i = 0; i < 7; i++) {
const z = BK.z1 - 2 - i * 2, len = (0.62 + 0.3 * rnd(i, dir > 0 ? 3 : 4)) * (BK.pw - 10);
const a = P3(dir > 0 ? x0 + 5 : x1 - 5 - len, -1.6, z), b = P3(dir > 0 ? x0 + 5 + len : x1 - 5, -1.6, z);
d += `M${pt(a)}L${pt(b)}`;
}
return d;
};
function book(k, u) {
const L = BK.x - BK.pw, R = BK.x + BK.pw;
shapeP(k, poly([P3(L - 3, 0, BK.z0 - 2), P3(R + 3, 0, BK.z0 - 2), P3(R + 3, 0, BK.z1 + 2), P3(L - 3, 0, BK.z1 + 2)], true), SP, C.indigo);
shapeP(k, poly([P3(L, -1.6, BK.z0), P3(BK.x, -1.6, BK.z0), P3(BK.x, -1.6, BK.z1), P3(L, -1.6, BK.z1)], true));
shapeP(k, poly([P3(BK.x, -1.6, BK.z0), P3(R, -1.6, BK.z0), P3(R, -1.6, BK.z1), P3(BK.x, -1.6, BK.z1)], true));
strokeP(k, `M${pt(P3(L, -0.8, BK.z0))}L${pt(P3(BK.x, -0.8, BK.z0))} M${pt(P3(BK.x, -0.8, BK.z0))}L${pt(P3(R, -0.8, BK.z0))}`, FP);
strokeP(k, textLines(L, BK.x, -1) + textLines(BK.x, R, 1), FP, 0.75);
const live = FLIPS.map(f => flipAngle(f, u)).filter(a => a !== null).sort((a, b) => b - a);
live.forEach(th => {
const bend = 0.55 * Math.sin(th) * (th < Math.PI / 2 ? 1 : -1) * 0.6;
shapeP(k, pageQuad(th, bend), SP);
const vis = Math.abs(Math.cos(th));
if (vis > 0.35) {
let d = '';
for (let i = 0; i < 3; i++) {
const z = BK.z1 - 4 - i * 4, r0 = 6, r1 = BK.pw * (0.55 + 0.1 * i);
const a = P3(BK.x + r0 * Math.cos(th), -1.6 - r0 * Math.sin(th), z), b = P3(BK.x + r1 * Math.cos(th), -1.6 - r1 * Math.sin(th), z);
d += `M${pt(a)}L${pt(b)}`;
}
strokeP(k, d, FP, 0.6 * (vis - 0.35) / 0.65);
}
});
strokeP(k, `M${pt(P3(BK.x, -1.6, BK.z0))}L${pt(P3(BK.x, -1.6, BK.z1))}`, SP);
}
const LAMP = { base: P3(96, 0, 14), elbow: [118, 66], head: [150, 52] };
const SHADE = 'M138 50 L160 46 L176 74 L136 82Z';
function lamp(k, on) {
const [bx, by] = LAMP.base;
shapeP(k, oval(bx, by - 1, 20, 5));
shapeP(k, `M${bx - 20} ${by - 1} L${bx - 20} ${by - 4} A20 5 0 0 1 ${bx + 20} ${by - 4} L${bx + 20} ${by - 1}`);
limbP(k, [[bx, by - 6], LAMP.elbow, LAMP.head], 3.2);
shapeP(k, oval(LAMP.elbow[0], LAMP.elbow[1], 2.4, 2.4));
shapeP(k, oval(156, 78, 6, 3.4), FP, css(mc(C.paperArr, hx('#fff1c9'), on)));
shapeP(k, SHADE, SP, C.red);
strokeP(k, 'M141 54 L162 50', FP, 0.8);
shapeP(k, oval(LAMP.head[0], LAMP.head[1], 2.2, 2.2));
}
function limbP(k, joints, width) {
const s = joints[0], e = joints[joints.length - 1], m = joints[1];
let c = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
c = [m[0] + 0.55 * (m[0] - c[0]), m[1] + 0.55 * (m[1] - c[1])];
const P = [];
for (let i = 0; i <= 16; i++) { const t = i / 16, v = 1 - t; P.push([v * v * s[0] + 2 * v * t * c[0] + t * t * e[0], v * v * s[1] + 2 * v * t * c[1] + t * t * e[1]]); }
const half = (width - SP) / 2;
const side = sg => P.map((p, i) => {
const q = P[Math.min(16, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
return [p[0] - (dy / l) * half * sg, p[1] + (dx / l) * half * sg];
});
const A = side(1), B = side(-1);
k.fillStyle = C.paper; k.fill(path(poly(A) + 'L' + B.slice().reverse().map(pt).join('L') + 'Z'));
strokeP(k, poly(A.slice(0, 16))); strokeP(k, poly(B.slice(1)));
}
const CUP = P3(384, 0, 12);
function cup(k, u, wind) {
const [cx, cy] = CUP;
shapeP(k, oval(cx, cy, 15, 4));
shapeP(k, `M${cx - 9} ${cy - 18} L${cx - 7} ${cy - 2} Q${cx} ${cy + 1} ${cx + 7} ${cy - 2} L${cx + 9} ${cy - 18}Z`);
strokeP(k, `M${cx + 9} ${cy - 14} q6 0 5 5 q-1 4 -6 4`, SP);
shapeP(k, oval(cx, cy - 18, 9, 2.4), FP, C.tea);
for (let i = 0; i < 3; i++) {
let prev = null;
for (let j = 0; j <= 10; j++) {
const t = j / 10, x = cx - 4 + i * 4 + 2.4 * Math.sin(TAU * 1.4 * t - 2 * W * u + i * 2.1) * t - wind * 26 * t * t;
const p = [x, cy - 22 - 34 * t];
if (prev) strokeP(k, `M${pt(prev)}L${pt(p)}`, FP * 1.2, 0.5 * (1 - t) * (1 - 0.4 * clamp(wind)));
prev = p;
}
}
}
function curtain(k, s) {
strokeP(k, 'M338 12 L520 12', SP * 1.4);
[344, 498, 506, 514].forEach(x => shapeP(k, oval(x, 12, 2.2, 2.2), FP));
const dx = s * 54;
shapeP(k, `M494 14 L514 14 C514 60 ${514 - dx * 0.22} 100 ${514 - dx * 0.55} 131 Q${505 - dx * 0.8} 135 ${494 - dx} 132 C${494 - dx * 0.4} 100 494 60 494 14Z`);
strokeP(k, `M500 15 C500 60 ${500 - dx * 0.3} 100 ${500 - dx * 0.85} 132 M507 15 C507 60 ${507 - dx * 0.26} 100 ${507 - dx * 0.7} 133`, FP);
}
function calendar(k, a) {
k.save(); k.translate(70, 20); k.rotate(-a);
strokeP(k, 'M0 0 L-12 12 M0 0 L12 12', FP);
shapeP(k, 'M-22 12 L22 12 L22 70 L-22 70Z');
shapeP(k, 'M-22 12 L22 12 L22 22 L-22 22Z', FP, C.indigo);
k.fillStyle = C.ink; k.font = `600 17px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('18', 0, 34);
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
k.globalAlpha = GA * (r * 7 + c === 16 ? 1 : 0.55);
k.fillRect(-18 + c * 6, 46 + r * 5.5, 1.6, 1.6);
}
k.globalAlpha = GA;
k.restore();
shapeP(k, oval(70, 20, 1.6, 1.6), FP);
}
function pencils(k) {
const [x, y] = P3(318, 0, 18);
strokeP(k, `M${x - 3} ${y - 18} L${x - 9} ${y - 38} M${x + 1} ${y - 18} L${x + 3} ${y - 42} M${x + 4} ${y - 18} L${x + 12} ${y - 34}`, SP);
shapeP(k, `M${x - 8} ${y - 20} L${x - 7} ${y} L${x + 7} ${y} L${x + 8} ${y - 20}Z`);
shapeP(k, oval(x, y - 20, 8, 2), FP);
}
const LEAVES = [[-14, -26, 0.8], [-6, -36, 1], [2, -40, 1.1], [9, -32, 0.95], [15, -22, 0.75]];
function plant(k, s, u) {
const [x, y] = P3(462, 0, 16);
LEAVES.forEach(([lx, ly, f], i) => {
const bend = -(s * 38 + 0.8 * Math.sin((3 + i) * W * u + i)) * f;
const tip = [x + lx + bend, y - 18 + ly + Math.abs(bend) * 0.25], base = [x + lx * 0.2, y - 18];
const mid = [(base[0] + tip[0]) / 2 + lx * 0.3, (base[1] + tip[1]) / 2];
const n = [-(tip[1] - base[1]), tip[0] - base[0]], l = Math.hypot(n[0], n[1]) || 1, wv = 4.5;
const a = [mid[0] + n[0] / l * wv, mid[1] + n[1] / l * wv], b = [mid[0] - n[0] / l * wv, mid[1] - n[1] / l * wv];
shapeP(k, `M${pt(base)} Q${pt(a)} ${pt(tip)} Q${pt(b)} ${pt(base)}Z`, FP * 1.5);
strokeP(k, `M${pt(base)} Q${pt(mid)} ${pt(lerpP(base, tip, 0.8))}`, FP, 0.7);
});
shapeP(k, `M${x - 12} ${y - 19} L${x - 9} ${y} L${x + 9} ${y} L${x + 12} ${y - 19}Z`);
strokeP(k, `M${x - 12} ${y - 15} L${x + 12} ${y - 15}`, FP);
}
const BACK = FRONT - 0.6 * DEPTH;
function desk(k) {
shapeP(k, `M14 ${BACK} L${520 + 0.25 * DEPTH} ${BACK} L520 ${FRONT} L14 ${FRONT}Z`);
shapeP(k, `M14 ${FRONT} L520 ${FRONT} L520 ${FRONT + 12} L14 ${FRONT + 12}Z`);
shapeP(k, `M520 ${FRONT} L${520 + 0.25 * DEPTH} ${BACK} L${520 + 0.25 * DEPTH} ${BACK + 12} L520 ${FRONT + 12}Z`);
strokeP(k, `M190 ${FRONT + 3} L346 ${FRONT + 3} L346 ${FRONT + 10} L190 ${FRONT + 10}Z M262 ${FRONT + 6.5} L274 ${FRONT + 6.5}`, FP);
shapeP(k, `M24 ${FRONT + 12} L32 ${FRONT + 12} L32 ${CH + 2} L24 ${CH + 2}Z M502 ${FRONT + 12} L510 ${FRONT + 12} L510 ${CH + 2} L502 ${CH + 2}Z`);
strokeP(k, `M0 198 L24 198 M32 198 L502 198 M510 198 L${CW} 198`, FP);
}
const WINDOW = (() => {
const { x0, x1, y0, y1, gx0, gx1, gy0, gy1 } = WIN;
return `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z M${gx0} ${gy0} L${gx0} ${gy1} L${gx1} ${gy1} L${gx1} ${gy0}Z`;
})();
function windowFrame(k) {
shapeP(k, WINDOW);
shapeP(k, `M${WIN.mx - 2} ${WIN.gy0} L${WIN.mx + 2} ${WIN.gy0} L${WIN.mx + 2} ${WIN.gy1} L${WIN.mx - 2} ${WIN.gy1}Z M${WIN.gx0} ${WIN.my - 2} L${WIN.gx1} ${WIN.my - 2} L${WIN.gx1} ${WIN.my + 2} L${WIN.gx0} ${WIN.my + 2}Z`, FP * 1.4);
shapeP(k, `M344 ${WIN.y1} L508 ${WIN.y1} L510 ${WIN.y1 + 5} L342 ${WIN.y1 + 5}Z`);
}
function room(k, F, st, full) {
k.globalAlpha = GA; k.fillStyle = C.paper; k.fillRect(-2, -2, CW + 4, CH + 4);
strokeP(k, `M0 ${BACK - 30} L344 ${BACK - 30} M510 ${BACK - 30} L${CW} ${BACK - 30}`, FP, 0.6);
if (full) outside(k, F);
windowFrame(k);
curtain(k, st.cur);
calendar(k, st.cal);
desk(k);
pencils(k);
plant(k, st.leaf, F.u);
book(k, F.u);
cup(k, F.u, st.wind);
lamp(k, st.on);
}
const POOL_F = [1.3, 1.22, 1.14, 1.07, 1];
const POOLS = POOL_F.map(f => { const p = new Path2D(); p.ellipse(226, 138, 128 * f, 42 * f, 0, 0, TAU); return p; });
const CONE = new Path2D('M137 81 L176 74 L340 150 L120 158Z');
CELLS[8] = (k, w, h, u) => {
const tau = tauAt(u), P = palette(wrap(tau, 1));
const [cur, cal, leaf] = swing(u);
const st = { cur, cal, leaf, wind: windAt(u), on: lampOn(u) };
const F = { u, tau: wrap(tau, 1), P };
const base = sceneCol(P);
const use = c => { C = {}; KEYS.forEach(n => { C[n] = css(c[n]); }); C.paperArr = c.paper; };
k.save();
k.lineCap = 'round'; k.lineJoin = 'round';
use(base);
room(k, F, st, true);
const a = st.on * (0.35 + 0.65 * P.lamp);
if (a > 0.004) {
use(mixCol(base, LIT, a));
POOLS.forEach((pl, j) => {
const c0 = a * j / POOLS.length, c1 = a * (j + 1) / POOLS.length;
k.save(); k.clip(pl); GA = (c1 - c0) / (1 - c0);
room(k, F, st, false);
k.restore();
});
GA = 1; use(base);
const g = k.createLinearGradient(0, 78, 0, 156);
g.addColorStop(0, 'rgba(255,226,168,0.5)'); g.addColorStop(1, 'rgba(255,226,168,0.06)');
k.globalAlpha = a * 0.75; k.fillStyle = g; k.fill(CONE); k.globalAlpha = 1;
const gb = k.createRadialGradient(156, 79, 0, 156, 79, 22);
gb.addColorStop(0, 'rgba(255,226,168,0.7)'); gb.addColorStop(1, 'rgba(255,226,168,0)');
k.globalAlpha = st.on * P.lamp; k.fillStyle = gb; k.beginPath(); k.arc(156, 79, 22, 0, TAU); k.fill(); k.globalAlpha = 1;
}
k.restore();
};
}
{
const SP = 1.1, FP = 0.6;
const JP = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti SC",serif';
const W = TAU / CYC;
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const rect = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1}Z`;
const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * co - y * s, c[1] + x * s + y * co]; };
const tauAt = dayClock([[0, 0.64], [1.4, 0.69], [3.0, 0.745], [4.6, 0.79], [5.4, 0.86], [5.9, 1.3], [6.4, 1.64]]);
const BRAKE = [0.4, 2.4], START = [4.0, 6.0];
const seg = ([a, b], u) => clamp((u - a) / (b - a));
const G = u => {
const D1 = BRAKE[1] - BRAKE[0], D2 = START[1] - START[0], s1 = seg(BRAKE, u), s2 = seg(START, u);
return Math.min(u, BRAKE[0]) + D1 * (s1 - s1 * s1 * s1 / 3) + D2 * (s2 * s2 - s2 * s2 * s2 / 3) + Math.max(0, u - START[1]);
};
const gAt = u => { const s1 = seg(BRAKE, u), s2 = seg(START, u); return u < START[0] ? 1 - s1 * s1 : 1 - (1 - s2) * (1 - s2); };
const accAt = u => {
if (u > BRAKE[0] && u < BRAKE[1]) return -2 * seg(BRAKE, u) / (BRAKE[1] - BRAKE[0]);
if (u > START[0] && u < START[1]) return 2 * (1 - seg(START, u)) / (START[1] - START[0]);
return 0;
};
const DIST = 960, GT = G(CYC), V0 = DIST / GT;
const offAt = u => V0 * G(wrap(u));
const LAYER = { near: 1, mid: 0.78, far: 0.36 };
const sway = sim([
{ type: 'pendulum', k: 14, d: 1.8 },
{ type: 'pendulum', k: 14, d: 1.8 },
{ type: 'pendulum', k: 10, d: 1.1 },
{ type: 'spring', k: 60, d: 9 },
], u => { const f = -accAt(u); return [1.9 * f, 1.6 * f, 2.6 * f, 0.07 * f]; });
const GREEN = hx('#4e8a5a'), RED = hx('#b3412d'), RED_NIGHT = hx('#6e2a22');
const nightTint = (c, inkT, amt = 0.55) => mc(c, mc(c, [12, 16, 30], 0.6), inkT * amt);
const WARM = '255,226,168', LITWIN = hx('#ffd58a'), SIL = hx('#3a2c22');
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
const tiles = (off, per, fn, pad = 40) => {
const o = wrap(off, per);
for (let x = -o; x < CW + pad; x += per) if (x + per > -pad) fn(x);
};
const HZ = 150;
const STARS = Array.from({ length: 14 }, (_, i) => [8 + rnd(i, 41) * 520, 6 + rnd(i, 42) * 60, 0.5 + rnd(i, 43) * 0.6, 2 + Math.floor(rnd(i, 44) * 7)]);
function sky(k, F) {
const { P, u, tau } = F;
const g = k.createLinearGradient(0, 0, 0, HZ);
g.addColorStop(0, css(P.top)); g.addColorStop(1, css(P.bot));
k.fillStyle = g; k.fillRect(-2, -2, CW + 4, HZ + 2);
if (P.night > 0.01) {
k.fillStyle = '#f5efda';
STARS.forEach(([x, y, r, n], i) => { k.globalAlpha = P.night * (0.55 + 0.45 * Math.sin(n * W * u + i)); k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); });
k.globalAlpha = 1;
}
const s = (tau - 0.225) / 0.55;
if (s > -0.05 && s < 1.05) {
const x = 40 + 420 * s, y = HZ + 6 - 130 * Math.sin(Math.PI * clamp(s));
radial(k, x, y, 44, [[0, '255,217,160', 0.55], [1, '255,217,160', 0]], 0.35 + 0.65 * P.sunset);
shapeP(k, oval(x, y, 10, 10), SP, css(mc(hx('#fbf3df'), hx('#df5a3a'), P.sunset)));
}
if (tau > 0.8 && tau < 1.2) {
const m = (tau - 0.8) / 0.4, x = 70 + 160 * m, y = 70 - 44 * Math.sin(Math.PI / 2 * m), r = 6;
k.save(); k.translate(x, y); k.rotate(-24 * Math.PI / 180); k.globalAlpha = smooth(0, 0.1, m) * smooth(1, 0.85, m);
k.fillStyle = '#f3ecd6'; k.fill(new Path2D(`M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r * 0.62} ${r} 0 1 0 0 ${-r}Z`));
k.restore();
}
}
const FAR_PER = DIST * LAYER.far;
const FAR = [[0, 34, 96], [30, 22, 124, 'tower'], [56, 40, 84], [100, 30, 110], [134, 44, 78], [182, 26, 100, 'tank'], [212, 40, 90]];
function farTown(k, off) {
k.globalAlpha = 0.42;
tiles(off, FAR_PER, dx => {
FAR.forEach(([x, w, h, kind]) => {
const x0 = dx + x * FAR_PER / 252, x1 = x0 + w, y0 = HZ - h;
if (kind === 'tower') {
shapeP(k, `M${x0} ${HZ} L${x0} ${y0 + 14} L${x0 + w / 2} ${y0 - 6} L${x1} ${y0 + 14} L${x1} ${HZ}Z`, SP * 0.8);
shapeP(k, oval(x0 + w / 2, y0 + 22, 5, 5), FP);
} else {
shapeP(k, rect(x0, y0, x1, HZ + 1), SP * 0.8);
if (kind === 'tank') shapeP(k, `M${x0 + 6} ${y0} L${x0 + 6} ${y0 - 8} Q${x0 + 11} ${y0 - 12} ${x0 + 16} ${y0 - 8} L${x0 + 16} ${y0}Z`, FP);
}
});
});
k.globalAlpha = 1;
}
const MID_PER = DIST * LAYER.mid;
const MID_RAW = [[70, 62, '喫茶', 'flat'], [88, 86, '書店', 'bill'], [58, 56, '薬', 'gable'], [84, 78, '洋品', 'flat'], [72, 70, '時計', 'gable'], [96, 90, '銀行', 'clock'], [86, 64, '菓子', 'flat']];
const MID_SUM = MID_RAW.reduce((s, b) => s + b[0], 0);
const MID = (() => {
let x = 0;
return MID_RAW.map(([w, h, sign, roof], i) => {
const ww = w * MID_PER / MID_SUM, b = { x0: x, x1: x + ww, h, sign, roof, i };
x += ww;
b.wins = [];
const floors = Math.floor((h - 30) / 22), n = Math.max(2, Math.round(ww / 22));
for (let f = 0; f < floors; f++) for (let j = 0; j < n; j++) {
const cx = x - ww + ww * (j + 0.5) / n, y0 = HZ - 36 - f * 22 - 12;
b.wins.push([cx - 4, y0, cx + 4, y0 + 12, 0.05 + 0.7 * rnd(i * 13 + f * 5 + j, 7)]);
}
return b;
});
})();
const winLit = (u, thr) => smooth(2.8 + 1.4 * thr, 2.95 + 1.4 * thr, u) * smooth(5.85 - 0.3 * thr, 5.7 - 0.3 * thr, u);
function midTown(k, F, off) {
const { P } = F, u = wrap(F.u);
tiles(off, MID_PER, dx => {
MID.forEach(b => {
const x0 = dx + b.x0, x1 = dx + b.x1, top = HZ - b.h;
if (x1 < -4 || x0 > CW + 4) return;
shapeP(k, rect(x0, top, x1, HZ + 1));
if (b.roof === 'gable') {
const m = (x0 + x1) / 2;
shapeP(k, `M${x0 - 3} ${top + 2} L${m} ${top - 14} L${x1 + 3} ${top + 2}Z`);
strokeP(k, `M${m - 10} ${top - 8} L${m + 10} ${top - 8} M${x0 + 6} ${top - 2} L${x1 - 6} ${top - 2}`, FP, 0.8);
} else {
shapeP(k, rect(x0 - 2, top - 4, x1 + 2, top), FP * 1.4);
if (b.roof === 'bill') {
strokeP(k, `M${x0 + 12} ${top - 4} L${x0 + 12} ${top - 12} M${x1 - 12} ${top - 4} L${x1 - 12} ${top - 12}`, FP);
shapeP(k, rect(x0 + 6, top - 30, x1 - 6, top - 12));
k.fillStyle = C.ink; k.font = `600 12px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('新刊', (x0 + x1) / 2, top - 21);
}
if (b.roof === 'clock') {
const m = (x0 + x1) / 2;
shapeP(k, rect(m - 12, top - 26, m + 12, top - 4));
shapeP(k, `M${m - 14} ${top - 26} L${m} ${top - 38} L${m + 14} ${top - 26}Z`, FP * 1.4);
shapeP(k, oval(m, top - 15, 7, 7), FP);
strokeP(k, `M${m} ${top - 15} L${m} ${top - 20} M${m} ${top - 15} L${m + 4} ${top - 15}`, FP);
}
}
b.wins.forEach(([a, y0, c, y1, thr]) => {
if (c + dx < -4 || a + dx > CW + 4) return;
const lit = winLit(u, thr);
k.fillStyle = css(mc(P.paper, LITWIN, lit * 0.92)); k.fillRect(a + dx, y0, c - a, y1 - y0);
strokeP(k, rect(a + dx, y0, c + dx, y1) + `M${a + dx} ${(y0 + y1) / 2} L${c + dx} ${(y0 + y1) / 2}`, FP);
});
const ay = HZ - 30;
shapeP(k, `M${x0 + 3} ${ay - 4} L${x1 - 3} ${ay - 4} L${x1 - 1} ${ay + 4} L${x0 + 1} ${ay + 4}Z`, FP * 1.4);
strokeP(k, rect(x0 + 6, ay + 6, x1 - 6, HZ), FP, 0.8);
const sx = x0 + 9, len = b.sign.length;
shapeP(k, rect(sx - 5, ay - 6 - 13 * len, sx + 5, ay - 6), FP);
k.fillStyle = C.ink; k.font = `600 9px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
for (let c = 0; c < len; c++) k.fillText(b.sign[c], sx, ay - 12.5 - 13 * (len - 1 - c));
});
});
}
function midGlow(k, F, off) {
const u = wrap(F.u);
if (u < 2.8 || u > 5.85) return;
tiles(off, MID_PER, dx => MID.forEach(b => b.wins.forEach(([a, y0, c, y1, thr]) => {
const lit = winLit(u, thr), x = (a + c) / 2 + dx;
if (x > -12 && x < CW + 12) radial(k, x, (y0 + y1) / 2, 10, WARMGLOW, lit * 0.45);
})));
}
const WIRE = 34;
const POLES = [80, 80 + DIST / 2];
const SAG = 5;
const wireY = (x, off) => {
const span = DIST / POLES.length, s = wrap(x + off - POLES[0], span) / span;
return WIRE + SAG * 4 * s * (1 - s);
};
function wires(k, off) {
let d = '';
for (let x = -4; x <= CW + 4; x += 6) d += (x > -4 ? 'L' : 'M') + x + ' ' + wireY(x, off).toFixed(2);
strokeP(k, d, FP * 1.5);
let e = '';
for (let x = -4; x <= CW + 4; x += 6) e += (x > -4 ? 'L' : 'M') + x + ' ' + (wireY(x, off) - 12 + SAG * 0.4).toFixed(2);
strokeP(k, e, FP, 0.55);
}
function poles(k, F, off, lamps) {
tiles(off, DIST, dx => POLES.forEach(px => {
const x = px + dx;
if (x < -20 || x > CW + 20) return;
shapeP(k, `M${x - 2.4} ${HZ + 6} L${x - 1.6} ${WIRE - 22} L${x + 1.6} ${WIRE - 22} L${x + 2.4} ${HZ + 6}Z`, SP);
shapeP(k, rect(x - 9, WIRE - 16, x + 9, WIRE - 13), FP);
strokeP(k, `M${x} ${WIRE - 13} L${x} ${WIRE} M${x - 6} ${WIRE - 13} L${x - 6} ${WIRE - 10}`, FP);
shapeP(k, oval(x, WIRE - 1, 1.8, 1.8), FP);
strokeP(k, `M${x} 70 Q${x + 10} 64 ${x + 16} 70`, FP * 1.4);
shapeP(k, `M${x + 11} ${70} L${x + 21} ${70} L${x + 19} ${75} L${x + 13} ${75}Z`, FP);
lamps.push([x + 16, 75]);
}));
}
function road(k, F, off) {
const { P } = F;
k.fillStyle = C.paper; k.fillRect(-2, HZ, CW + 4, CH - HZ + 2);
k.fillStyle = css(mc(P.paper, P.ink, 0.04)); k.fillRect(-2, HZ, CW + 4, 8);
strokeP(k, `M-2 ${HZ + 8} L${CW + 2} ${HZ + 8}`, SP);
tiles(off, DIST, dx => {
let d = '';
for (let r = 0; r < 5; r++) {
const y = 164 + r * 7 + (r > 2 ? 9 : 0);
for (let i = 0; i < 26; i++) {
const x = dx + i * (DIST / 26) + rnd(r, i) * 14 - r * 5;
if (x > -20 && x < CW + 20) d += `M${x.toFixed(1)} ${y} L${(x + 6 + rnd(i, r + 9) * 8).toFixed(1)} ${y}`;
}
}
strokeP(k, d, FP, 0.45);
}, 30);
strokeP(k, `M-2 179 L${CW + 2} 179`, FP, 0.7);
strokeP(k, `M-2 186 L${CW + 2} 186 M-2 188.4 L${CW + 2} 188.4`, SP);
tiles(off, DIST / 12, dx => strokeP(k, `M${dx} 186 L${dx} 188.4`, FP), 4);
strokeP(k, `M-2 202 L${CW + 2} 202`, SP);
}
const TRAM = { x0: 118, x1: 432, top: 88, bot: 174, win0: 98, win1: 138 };
const DOORS = [[156, 182], [356, 382]];
const STOP_OFF = V0 * G(BRAKE[1]);
const STOP_W = (DOORS[0][0] + DOORS[1][1]) / 2 + STOP_OFF;
function station(k, F, off) {
tiles(off - STOP_W + 200, DIST, x0 => stationAt(k, x0, x0 + 400), 40);
}
function stationAt(k, x0, x1) {
shapeP(k, rect(x0, 190, x1, 204));
strokeP(k, `M${x0} 193 L${x1} 193`, FP);
let d = '';
for (let i = 1; i < 16; i++) d += `M${x0 + i * 25} 193 L${x0 + i * 25 - 2} 204`;
strokeP(k, d, FP, 0.6);
const sx = x0 + 32;
shapeP(k, rect(sx - 1.2, 132, sx + 1.2, 190), FP);
shapeP(k, oval(sx, 128, 10, 10), SP, C.red);
k.fillStyle = C.paper; k.font = `600 9px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('停', sx, 128.5);
shapeP(k, rect(sx - 9, 141, sx + 9, 152), FP);
k.fillStyle = C.ink; k.font = `600 7px ${JP}`;
k.fillText('本町', sx, 146.8);
const bx = x1 - 14;
shapeP(k, rect(bx - 14, 176, bx + 14, 179), FP * 1.4);
strokeP(k, `M${bx - 11} 179 L${bx - 11} 190 M${bx + 11} 179 L${bx + 11} 190 M${bx - 14} 170 L${bx + 14} 170 M${bx - 12} 170 L${bx - 12} 176 M${bx + 12} 170 L${bx + 12} 176`, FP * 1.4);
}
const WHEEL_R = DIST / (Math.round(DIST / 6 / (Math.PI / 2)) * (Math.PI / 2));
const WHEELS = [150, 178, 372, 400];
const SEATS = [[206, 0], [238, 1], [286, 2], [318, 3]];
const STANDS = [[262, 0], [336, 1]];
const STRAPS = [200, 224, 248, 272, 296, 320, 344];
const WINS = (() => {
const segs = [[TRAM.x0 + 10, DOORS[0][0] - 4, 1], [DOORS[0][1] + 4, DOORS[1][0] - 4, 6], [DOORS[1][1] + 4, TRAM.x1 - 16, 1]], out = [];
segs.forEach(([a, b, n]) => { const w = (b - a) / n; for (let i = 0; i < n; i++) out.push([a + i * w + 2, a + (i + 1) * w - 2]); });
return out;
})();
const GLASS = (() => {
let d = '';
WINS.forEach(([a, b]) => { d += rect(a, TRAM.win0, b, TRAM.win1); });
DOORS.forEach(([a, b]) => { d += rect(a + 3, TRAM.win0, b - 3, TRAM.win1); });
return d;
})();
function rider(k, x, footY, a, look, F, lit) {
const S = c => rot(c, [x, footY], a);
const head = S([x, footY - 46]), neck = S([x, footY - 39]), sh = S([x, footY - 36]);
const col = lit > 0.02 ? css(mc(F.P.paper, SIL, lit * 0.85)) : C.paper;
const L = S([x - 8, footY - 34]), R = S([x + 8, footY - 34]), LB = S([x - 10, footY - 14]), RB = S([x + 10, footY - 14]);
shapeP(k, `M${pt(LB)} L${pt(L)} Q${pt(neck)} ${pt(S([x, footY - 37]))} ${pt(R)} L${pt(RB)}Z`, FP * 1.4, col);
k.save(); k.translate(head[0], head[1]); k.rotate(a);
shapeP(k, oval(0, 0, 3.8, 4.8), FP * 1.4, col);
k.fillStyle = C.ink;
if (look === 0) k.fill(new Path2D('M-6 -3 L6 -3 Q4 -4.4 3.8 -7.4 Q0 -10 -3.8 -7.4 Q-4 -4.4 -6 -3Z'));
else if (look === 1) k.fill(new Path2D('M-3.9 -0.6 Q-4.4 -5.4 0 -5.2 Q4.4 -5.4 3.9 -0.6 Q2.4 -3.4 -3.9 -0.6Z'));
else if (look === 2) { k.fill(new Path2D('M-3.9 0 Q-4.4 -5.4 0 -5.2 Q4.4 -5.4 3.9 0 Q1 -3.6 -3.9 0Z')); k.beginPath(); k.arc(-3.2, -4.6, 2.4, 0, TAU); k.fill(); }
else k.fill(new Path2D('M-4 -1.4 Q-4 -5.8 0.4 -5.6 Q4 -5.4 4 -2.2 L7.4 -1.6 L7 -0.6 L-4 -0.8Z'));
k.restore();
return { sh };
}
function tram(k, F, st) {
const { P } = F, b = st.bob, T = TRAM;
k.save(); k.translate(0, b);
shapeP(k, `M${T.x0} ${T.top} Q${T.x0 + 4} ${T.top - 8} ${T.x0 + 20} ${T.top - 8} L${T.x1 - 20} ${T.top - 8} Q${T.x1 - 4} ${T.top - 8} ${T.x1} ${T.top}Z`);
shapeP(k, rect(T.x0 + 70, T.top - 12, T.x1 - 70, T.top - 8), FP);
shapeP(k, `M${T.x0} ${T.top} L${T.x1} ${T.top} Q${T.x1 + 8} ${T.top + 30} ${T.x1 + 6} ${T.bot} L${T.x0 - 2} ${T.bot} Q${T.x0 - 4} ${T.top + 30} ${T.x0} ${T.top}Z`);
const lit = st.lit;
k.fillStyle = css(mc(mc(P.paper, hx('#dfe4e2'), 0.5), LITWIN, lit * 0.95));
k.fill(path(GLASS));
k.save(); k.clip(path(GLASS));
const tilt = st.sway;
strokeP(k, `M${T.x0 + 40} ${T.win0 + 3} L${T.x1 - 40} ${T.win0 + 3}`, FP);
STRAPS.forEach((x, i) => {
const a = tilt[2] * (1 + 0.08 * (i % 3)), e = rot([x, T.win0 + 14], [x, T.win0 + 3], -a);
strokeP(k, `M${x} ${T.win0 + 3} L${pt(e)}`, FP);
strokeP(k, oval(e[0], e[1] + 2.4, 2.4, 2.4), FP);
});
SEATS.forEach(([x, look], i) => rider(k, x + 40 * tilt[3] * (1 + 0.15 * i), 168, 0.02 * Math.sin(i), look, F, lit));
STANDS.forEach(([x, look], i) => {
const a = tilt[i];
const r = rider(k, x, 156, a, look, F, lit);
const ring = rot([x + 4, T.win0 + 16], [x + 4, T.win0 + 3], -tilt[2]);
strokeP(k, `M${pt(r.sh)} Q${x + 8} ${T.win0 + 28} ${pt(ring)}`, SP * 1.6);
});
k.restore();
let d = '';
WINS.forEach(([a, c]) => { d += rect(a, T.win0, c, T.win1) + `M${a} ${T.win0 + 12} L${c} ${T.win0 + 12}`; });
strokeP(k, d, FP * 1.4);
DOORS.forEach(([a, c]) => {
const o = st.door * 9, m = (a + c) / 2;
strokeP(k, rect(a, T.win0 - 2, c, T.bot), SP);
if (st.door > 0.01) {
k.fillStyle = css(mc(P.paper, LITWIN, lit * 0.7)); k.fillRect(m - o, T.win1, 2 * o, T.bot - T.win1);
}
strokeP(k, rect(a + 3, T.win0, m - 1 - o, T.bot - 3) + rect(m + 1 + o, T.win0, c - 3, T.bot - 3), FP);
strokeP(k, `M${a + 3} ${T.win1} L${m - 1 - o} ${T.win1} M${m + 1 + o} ${T.win1} L${c - 3} ${T.win1}`, FP);
});
const belt = s => `M${s[0]} 144 L${s[1]} 144 L${s[1]} 152 L${s[0]} 152Z`;
[[T.x0 - 3, DOORS[0][0]], [DOORS[0][1], DOORS[1][0]], [DOORS[1][1], T.x1 + 7]].forEach(s => shapeP(k, belt(s), FP, C.green));
k.fillStyle = C.paper; k.font = `600 7px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('103', 270, 148.5);
strokeP(k, `M${T.x0 - 3} 166 L${T.x1 + 7} 166`, FP);
shapeP(k, rect(T.x1 - 34, T.top + 1, T.x1 - 6, T.top + 9), FP);
k.fillStyle = C.ink; k.font = `600 7px ${JP}`; k.fillText('駅前', T.x1 - 20, T.top + 5.4);
shapeP(k, oval(T.x1 + 6, 158, 2.6, 3), FP, css(mc(P.paper, hx('#fff1c2'), st.head)));
WHEELS.forEach(x => {
const a = st.off / WHEEL_R;
shapeP(k, oval(x, 180, WHEEL_R, WHEEL_R), SP);
const c = Math.cos(a) * (WHEEL_R - 1.6), s = Math.sin(a) * (WHEEL_R - 1.6);
strokeP(k, `M${x - c} ${180 - s} L${x + c} ${180 + s} M${x + s} ${180 - c} L${x - s} ${180 + c}`, FP);
});
shapeP(k, rect(140, 172, 188, 178) + rect(362, 172, 410, 178), FP);
shapeP(k, rect(T.x0 - 4, T.bot, T.x1 + 8, T.bot + 3), FP);
k.restore();
}
const POLE_L = 66, POLE_B = [TRAM.x0 + 64, TRAM.top - 12];
function trolley(k, F, st, off) {
const base = [POLE_B[0], POLE_B[1] + st.bob];
let y = wireY(base[0] - 50, off), x = base[0];
for (let i = 0; i < 3; i++) { const dy = base[1] - y; x = base[0] - Math.sqrt(Math.max(1, POLE_L * POLE_L - dy * dy)); y = wireY(x, off); }
const tip = [x, y + 1.6];
shapeP(k, rect(base[0] - 6, base[1] - 3, base[0] + 6, base[1]), FP);
strokeP(k, `M${pt(base)} L${pt(tip)}`, SP * 1.3);
strokeP(k, `M${pt(tip)} Q${tip[0] - 4} ${tip[1] + 40} ${TRAM.x0 + 2} ${TRAM.top + 4 + st.bob}`, FP, 0.7);
shapeP(k, oval(tip[0], tip[1], 2, 2), FP);
return tip;
}
const roomOn = u => smooth(2.9, 2.96, u) * (1 - 0.8 * smooth(2.99, 3.01, u) * smooth(3.07, 3.05, u)) * smooth(5.88, 5.78, u);
const doorAt = u => smooth(BRAKE[1] + 0.2, BRAKE[1] + 0.5, u) * smooth(START[0] - 0.2, START[0] - 0.5, u);
const JOINT = DIST / 12;
const bobAt = (off, g) => {
const p = wrap(off, JOINT) / JOINT, q = wrap(off + 28, JOINT) / JOINT;
return 0.7 * g * (Math.exp(-Math.pow((p - 0.5) * 14, 2)) + Math.exp(-Math.pow((q - 0.5) * 14, 2)));
};
CELLS[9] = (k, w, h, u) => {
const tau = wrap(tauAt(u), 1), P = palette(tau);
const F = { u, tau, P };
C = { paper: css(P.paper), ink: css(P.ink), green: css(nightTint(GREEN, P.inkT)), red: css(mc(RED, RED_NIGHT, P.inkT)) };
const off = offAt(u), g = gAt(wrap(u)), on = roomOn(wrap(u));
const st = {
off, sway: sway(u), door: doorAt(wrap(u)), bob: bobAt(off, g),
lit: on * (0.45 + 0.55 * P.lamp), head: on,
};
k.save();
k.lineCap = 'round'; k.lineJoin = 'round';
sky(k, F);
farTown(k, off * LAYER.far);
midTown(k, F, off * LAYER.mid);
const lamps = [];
poles(k, F, off, lamps);
wires(k, off);
road(k, F, off);
trolley(k, F, st, off);
tram(k, F, st);
station(k, F, off);
midGlow(k, F, off * LAYER.mid);
const sl = smooth(0.25, 0.5, P.lamp);
lamps.forEach(([x, y]) => {
if (sl > 0.01) {
const gc = k.createLinearGradient(0, y, 0, HZ + 6);
gc.addColorStop(0, `rgba(${WARM},0.5)`); gc.addColorStop(1, `rgba(${WARM},0.04)`);
k.globalAlpha = sl * 0.7; k.fillStyle = gc; k.fill(new Path2D(`M${x - 4} ${y} L${x + 4} ${y} L${x + 20} ${HZ + 6} L${x - 20} ${HZ + 6}Z`)); k.globalAlpha = 1;
}
radial(k, x, y, 16, WARMGLOW, sl * 0.8);
});
if (st.lit > 0.01) {
k.save(); k.translate(275, 118 + st.bob); k.scale(170, 34); radial(k, 0, 0, 1, WARMGLOW, st.lit * 0.35 * P.lamp); k.restore();
radial(k, TRAM.x1 + 7, 158 + st.bob, 18, WARMGLOW, st.head * (0.4 + 0.6 * P.lamp));
k.save(); k.translate(TRAM.x1 + 40, 186); k.scale(36, 5); radial(k, 0, 0, 1, WARMGLOW, st.head * P.lamp * 0.6); k.restore();
}
k.restore();
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
