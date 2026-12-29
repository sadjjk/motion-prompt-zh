MotionPrompt.chunk("photo", function () {
const CW = 539, CH = 208, CYC = 5;
const TAU = Math.PI * 2;
const MONO = '"SF Mono", ui-monospace, Menlo, monospace';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const P = (t, a, b) => clamp((t - a) / (b - a));
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const IN0 = 0.4, IN1 = 1.4, OUT0 = 4.0, OUT1 = 4.8;
const env = u => eIO(P(u, IN0, IN1)) * (1 - eIO(P(u, OUT0, OUT1)));
function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MEMO = {};
const once = (name, fn) => MEMO[name] || (MEMO[name] = fn());
const HEX = {};
const hx = s => HEX[s] || (HEX[s] = [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)));
const toHex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, t) => t <= 0 ? a : t >= 1 ? b : toHex(hx(a).map((v, i) => lerp(v, hx(b)[i], t)));
const lum = s => { const c = hx(s); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const pal = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const key in a) o[key] = mixc(a[key], b[key], t); return o; };
const mapPal = (a, f) => { const o = {}; for (const key in a) o[key] = f(a[key]); return o; };
const BASE = {
sky: '#FAF9F7', sky2: '#FAF9F7', far: '#EAEDF1', mid: '#DEE3EA', ground: '#F1F0EE', ground2: '#E2E1DE', mark: '#FAF9F7', cast: '#E2E1DE',
bld: '#F1F0EE', edge: '#CFCECB', win: '#E2E1DE', winOff: '#E2E1DE', tree: '#E2E1DE', trunk: '#CFCECB', post: '#A9A8A5', bulb: '#CFCECB',
person: '#4D5A75', shade: '#33405A', lit: '#FFC75A', car: '#8D97AA', glass: '#EEF1F5', tire: '#3E4452',
sun: '#F5A524', glow: '#FFE3A3'
};
const DIM = {
sky: '#E7E5E1', sky2: '#E7E5E1', far: '#DADCDF', mid: '#CFD2D7', ground: '#DDDBD7', ground2: '#D0CECA', mark: '#E7E5E1', cast: '#D0CECA',
bld: '#DDDBD7', edge: '#C0BEBA', win: '#D0CECA', winOff: '#D0CECA', tree: '#D0CECA', trunk: '#C0BEBA', post: '#9D9B97', bulb: '#C0BEBA',
person: '#4D5A75', shade: '#2C3750', lit: '#FFC75A', car: '#7E889B', glass: '#DDE1E7', tire: '#353B48',
sun: '#F5A524', glow: '#FFE3A3'
};
const NIGHT = {
sky: '#2C3B5E', sky2: '#4A6191', far: '#34466D', mid: '#2C3C60', ground: '#283452', ground2: '#222C47', mark: '#3A4A70', cast: '#1F2840',
bld: '#34446B', edge: '#283657', win: '#FFC75A', winOff: '#2A3859', tree: '#2F3F64', trunk: '#253252', post: '#1E2843', bulb: '#FFC75A',
person: '#1C2439', shade: '#141B2D', lit: '#FFC75A', car: '#222C47', glass: '#3A4A70', tire: '#141B2D',
sun: '#F5A524', glow: '#FFE3A3'
};
const DARK = {
sky: '#2B2D33', sky2: '#2B2D33', far: '#313339', mid: '#36383E', ground: '#24252A', ground2: '#202125', mark: '#2B2D33', cast: '#1D1E22',
bld: '#2F3137', edge: '#27292E', win: '#34363C', winOff: '#34363C', tree: '#323439', trunk: '#2A2C31', post: '#3B3D43', bulb: '#3B3D43',
person: '#1F2128', shade: '#18191E', lit: '#FFC75A', car: '#303238', glass: '#3B3D43', tire: '#18191E',
sun: '#F5A524', glow: '#FFE3A3'
};
function arcPts(x, y, r, n = 40) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; }
function rrPts(x, y, w, h, r) {
const R = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.min(v, w / 2, h / 2)), o = [];
const corner = (cx, cy, rad, a0) => { if (rad <= 0) { o.push([cx, cy]); return; } for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; o.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
corner(x + w - R[1], y + R[1], R[1], -Math.PI / 2);
corner(x + w - R[2], y + h - R[2], R[2], 0);
corner(x + R[3], y + h - R[3], R[3], Math.PI / 2);
corner(x + R[0], y + R[0], R[0], Math.PI);
return o;
}
function pen(k, M) {
const cut = (pts, closed) => {
const o = [], n = pts.length;
for (let i = 0; i < (closed ? n : n - 1); i++) {
const a = pts[i], b = pts[(i + 1) % n], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
for (let j = 0; j < m; j++) o.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]);
}
if (!closed) o.push(pts[n - 1]);
return o.map(q => M(q[0], q[1]));
};
const path = (pts, closed) => { const q = M ? cut(pts, closed) : pts; k.beginPath(); q.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); if (closed) k.closePath(); };
const D = {
k,
poly(pts, col) { path(pts, true); k.fillStyle = col; k.fill(); },
rect(x, y, w, h, col) { if (!M) { k.fillStyle = col; k.fillRect(x, y, w, h); } else D.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col); },
rr(x, y, w, h, r, col) { if (!M) { k.fillStyle = col; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); } else D.poly(rrPts(x, y, w, h, r), col); },
circ(x, y, r, col) { if (!M) { k.fillStyle = col; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); } else D.poly(arcPts(x, y, r), col); },
line(pts, lw, col, dash) { path(pts, false); k.strokeStyle = col; k.lineWidth = lw; k.lineCap = 'round'; k.lineJoin = 'round'; if (dash) k.setLineDash(dash); k.stroke(); if (dash) k.setLineDash([]); },
frame(x, y, w, h, lw, col) { path([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true); k.strokeStyle = col; k.lineWidth = lw; k.stroke(); }
};
return D;
}
function building(D, x, base, w, h, p, seed = 0) {
D.rect(x, base - h, w, h, p.bld); D.frame(x, base - h, w, h, 1.4, p.edge);
let n = seed;
for (let y = base - h + 8; y < base - 12; y += 13) for (let xx = x + 7; xx < x + w - 9; xx += 11) { n++; D.rect(xx, y, 5, 7, (n * 7 + seed) % 3 === 0 ? p.win : p.winOff); }
}
function tree(D, x, base, r, p) { D.rect(x - r * 0.15, base - r * 1.4, r * 0.3, r * 1.4, p.trunk); D.circ(x, base - r * 1.6, r, p.tree); }
function lamp(D, x, base, h, p) { D.rect(x - 1.6, base - h, 3.2, h, p.post); D.rect(x - 1.6, base - h, 10, 3, p.post); D.circ(x + 9, base - h + 5, 4, p.bulb); }
function sun(D, x, y, r, p, a = 1) {
const k = D.k; k.save();
k.globalAlpha = 0.35 * a; D.circ(x, y, r * 2.6, p.glow);
k.globalAlpha = 0.6 * a; D.circ(x, y, r * 1.7, p.glow);
k.globalAlpha = a; D.circ(x, y, r, p.sun);
k.restore();
}
function car(D, x, p, o = {}) {
D.rr(x - 22, 128, 42, 13, [6, 6, 0, 0], p.car);
D.rr(x - 18, 131, 16, 8, 2, p.glass); D.rr(x + 1, 131, 15, 8, 2, p.glass);
D.rr(x - 35, 140, 70, 15, 5, p.car);
D.rr(x + 30, 143, 5, 4, 1.5, o.head || p.glass); D.rr(x - 35, 143, 4, 4, 1.5, o.tail || p.edge);
D.circ(x - 21, 156, 6, p.tire); D.circ(x + 21, 156, 6, p.tire);
D.circ(x - 21, 156, 2.2, p.glass); D.circ(x + 21, 156, 2.2, p.glass);
}
function figure(D, x, feet, s, col) {
const m = s / 1.79, X = v => x + v * m, Y = v => feet - v * m;
D.rr(X(-0.155), Y(0.88), 0.15 * m, 0.88 * m, 0.07 * m, col); D.rr(X(0.005), Y(0.88), 0.15 * m, 0.88 * m, 0.07 * m, col);
D.rr(X(-0.31), Y(1.40), 0.12 * m, 0.6 * m, 0.06 * m, col); D.rr(X(0.19), Y(1.40), 0.12 * m, 0.6 * m, 0.06 * m, col);
D.rr(X(-0.23), Y(1.46), 0.46 * m, 0.64 * m, 0.12 * m, col);
D.circ(x, Y(1.63), 0.16 * m, col);
}
function bustPath(k, cx, cy, R) {
k.beginPath(); k.arc(cx, cy, R, 0, TAU);
k.roundRect(cx - 1.4375 * R, cy + 1.0625 * R, 2.875 * R, CH, 0.75 * R);
k.roundRect(cx - 1.9375 * R, cy + 1.4375 * R, 0.75 * R, CH, 0.375 * R);
k.roundRect(cx + 1.1875 * R, cy + 1.4375 * R, 0.75 * R, CH, 0.375 * R);
}
function bust(k, cx, cy, R, col, paint) {
k.save(); bustPath(k, cx, cy, R); k.fillStyle = col; k.fill();
if (paint) { k.clip(); paint(k); }
k.restore();
}
function headShade(k, cx, cy, R, az, side, col) {
const c = Math.cos(az), n = 28; k.beginPath();
for (let i = 0; i <= n; i++) { const y = cy - R + 2 * R * i / n; k.lineTo(cx + side * c * Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)), y); }
k.lineTo(cx + side * (R + 4), cy + R); k.lineTo(cx + side * (R + 4), cy - R); k.closePath(); k.fillStyle = col; k.fill();
}
const PX = 270, PY = 78, PR = 29, HZ = 150;
function stagePortrait(k, p, o = {}) {
const D = pen(k);
D.rect(0, 0, CW, CH, p.sky); D.rect(0, 92, CW, HZ - 92, p.sky2);
if (o.sun) sun(D, o.sun[0], o.sun[1], o.sun[2], p, o.sun[3]);
D.poly([[0, HZ], [0, 134], [70, 124], [150, 136], [230, 126], [330, 134], [420, 122], [539, 132], [539, HZ]], p.far);
building(D, 34, HZ, 38, 50, p, 1); building(D, 76, HZ, 30, 32, p, 2);
D.rect(0, HZ, CW, CH - HZ, p.ground);
if (o.cast) { const L = o.cast; D.poly([[402, HZ], [405, HZ], [405 + L, HZ + 9], [402 + L, HZ + 9]], p.cast); D.poly([[452, HZ], [460, HZ], [460 + L * 0.9, HZ + 16], [452 + L * 0.9, HZ + 16]], p.cast); }
lamp(D, 404, HZ, 58, p); tree(D, 456, HZ, 17, p);
if (o.after) o.after(D);
}
const BLD = [[-8, 52, 66], [48, 40, 90], [92, 54, 58], [150, 44, 78], [208, 32, 52], [296, 52, 84], [352, 48, 60], [404, 42, 98], [470, 40, 70], [514, 40, 88]];
const TREES = [[136, 17], [262, 17], [384, 15]], LAMPS = [114, 292, 494], ROAD = 132, WALK = 162;
const FIG = [176, 200, 124];
function stageStreet(k, p, o = {}) {
const D = pen(k, o.M);
D.rect(-40, -40, CW + 80, CH + 80, p.sky);
if (o.sun) sun(D, o.sun[0], o.sun[1], o.sun[2], p, o.sun[3]);
BLD.forEach(([x, w, h], i) => building(D, x, ROAD, w, h, p, i));
TREES.forEach(([x, r]) => tree(D, x, ROAD, r, p));
LAMPS.forEach(x => lamp(D, x, ROAD, 58, p));
D.rect(-40, ROAD, CW + 80, WALK - ROAD, p.ground2);
D.line([[-40, 147], [CW + 40, 147]], 2, p.mark, [14, 12]);
if (o.car !== undefined && o.car !== false) car(D, o.car, p, o.carLights || {});
D.rect(-40, WALK, CW + 80, CH - WALK + 40, p.ground); D.line([[-40, WALK], [CW + 40, WALK]], 1.4, p.edge);
if (o.person !== false) figure(D, FIG[0], FIG[1], FIG[2], p.person);
D.circ(18, 206, 17, p.tree); D.circ(42, 210, 11, p.tree); D.circ(516, 204, 19, p.tree); D.circ(494, 211, 11, p.tree);
if (o.after) o.after(D);
}
const QX = 140, QY = 82, QR = 28;
function stageLand(k, p, o = {}) {
const D = pen(k);
D.rect(0, 0, CW, CH, p.sky); D.rect(0, 100, CW, 60, p.sky2);
if (o.sunOn !== false) sun(D, 432, 54, 15, p);
if (o.land !== false) {
D.poly([[150, 162], [150, 130], [210, 116], [262, 124], [318, 100], [372, 114], [430, 104], [490, 120], [539, 110], [539, 162]], p.far);
building(D, 346, 134, 30, 24, p, 3);
D.poly([[150, 162], [150, 146], [226, 136], [300, 144], [368, 130], [440, 140], [500, 132], [539, 136], [539, 162]], p.mid);
D.rect(0, 160, CW, CH - 160, p.ground);
tree(D, 486, 162, 19, p); tree(D, 452, 162, 12, p);
} else D.rect(0, 160, CW, CH - 160, p.ground);
if (o.person !== false) bust(k, QX, QY, QR, p.person, kk => { headShade(kk, QX, QY, QR, 0.86, 1, p.lit); kk.fillStyle = p.lit; kk.fillRect(QX + 1.55 * QR, QY + QR, QR, CH); });
if (o.after) o.after(D);
}
function hud(k, s) {
k.save(); k.globalAlpha = 1;
const m = 13, f = `600 15px ${MONO}`; k.font = f; const ww = k.measureText(s).width;
k.fillStyle = 'rgba(255,255,255,.82)'; k.beginPath(); k.roundRect(CW - m - 14 - ww - 10, m + 6, ww + 20, 23, 6); k.fill();
k.fillStyle = '#6E6E73'; k.textAlign = 'right'; k.textBaseline = 'middle'; k.fillText(s, CW - m - 14, m + 18);
k.restore();
}
function plan(k, lights) {
const w = 66, h = 66, x = CW - 13 - w, y = CH - 13 - h, cx = x + w / 2, cy = y + h / 2 - 3;
k.save();
k.fillStyle = 'rgba(255,255,255,.9)'; k.beginPath(); k.roundRect(x, y, w, h, 8); k.fill();
k.strokeStyle = '#E3E1DC'; k.lineWidth = 1.2; k.stroke();
k.fillStyle = '#CFCECB'; k.beginPath(); k.roundRect(cx - 6, y + h - 10, 12, 6, 2); k.fill();
k.fillStyle = '#A9A8A5'; k.beginPath(); k.arc(cx, cy, 8, 0, TAU); k.fill();
k.beginPath(); k.moveTo(cx - 3.5, cy + 7); k.lineTo(cx + 3.5, cy + 7); k.lineTo(cx, cy + 12); k.fill();
for (const [az, a, col = '#F5A524'] of lights) {
const lx = cx - Math.sin(az) * 22, ly = cy + Math.cos(az) * 22;
k.globalAlpha = a;
k.strokeStyle = col; k.lineWidth = 1.4; k.setLineDash([2.5, 2.5]); k.beginPath(); k.moveTo(lx, ly); k.lineTo(lerp(lx, cx, 0.55), lerp(ly, cy, 0.55)); k.stroke(); k.setLineDash([]);
k.fillStyle = col; k.beginPath(); k.arc(lx, ly, 4.5, 0, TAU); k.fill();
}
k.restore();
}
const LAYERS = {};
function layer(name) {
const c = LAYERS[name] || (LAYERS[name] = (() => { const e = document.createElement('canvas'); e.width = CW; e.height = CH; return e; })());
const kk = c.getContext('2d'); kk.globalAlpha = 1; kk.filter = 'none'; kk.globalCompositeOperation = 'source-over'; kk.clearRect(0, 0, CW, CH);
return [c, kk];
}
function brights(name, paint) { const [c, kk] = layer(name); paint(kk, pen(kk)); return c; }
const KELVIN = [[2000, '#FF8A2A', 0.42], [2700, '#FFA552', 0.3], [3500, '#FFC489', 0.16], [5500, '#FFFFFF', 0], [7500, '#A9C8FF', 0.2], [10000, '#7FA8FF', 0.36]];
function kelvin(K) {
let i = 0; while (i < KELVIN.length - 2 && K > KELVIN[i + 1][0]) i++;
const [k0, c0, a0] = KELVIN[i], [k1, c1, a1] = KELVIN[i + 1], t = clamp((K - k0) / (k1 - k0));
const col = a0 === 0 ? c1 : a1 === 0 ? c0 : mixc(c0, c1, t);
return [col, lerp(a0, a1, t)];
}
const cell = fn => (k, w, h, u) => { k.save(); fn(k, u); k.restore(); };
const torsoW = R => 1.9375 * R;
function torso(k, cx, cy, R, x0, x1, col) { k.fillStyle = col; k.fillRect(x0, cy + R, x1 - x0, CH); }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
function histo(k, c, s) {
const w = 96, h = 46, x = CW - 13 - w, y = CH - 13 - h, n = 20;
k.save();
k.fillStyle = 'rgba(255,255,255,.9)'; k.beginPath(); k.roundRect(x, y, w, h, 8); k.fill();
k.strokeStyle = '#E3E1DC'; k.lineWidth = 1.2; k.stroke();
k.fillStyle = '#A9A8A5';
for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, v = Math.exp(-((t - c) ** 2) / (2 * s * s)) * 0.92 + 0.06; const bh = v * (h - 16); k.fillRect(x + 8 + i * (w - 16) / n, y + h - 8 - bh, (w - 16) / n - 1.2, bh); }
k.restore();
}
const CELLS = [];
const ZH = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';
const GUIDE = BASE.sun, T3 = [CW / 3, CW * 2 / 3], H3 = [CH / 3, CH * 2 / 3];
function guide(k, pts, a, dash = [6, 5]) {
if (a <= 0.01) return;
k.save(); k.globalAlpha = a; k.strokeStyle = GUIDE; k.lineWidth = 1.6; k.setLineDash(dash);
k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.stroke(); k.restore();
}
function tag(k, s, x, y, a) {
if (a <= 0.01) return;
k.save(); k.globalAlpha = a; k.font = `600 12px ${ZH}`; const w = k.measureText(s).width + 12;
k.fillStyle = GUIDE; k.beginPath(); k.roundRect(x - w / 2, y - 10, w, 20, 5); k.fill();
k.fillStyle = '#FFFFFF'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(s, x, y); k.restore();
}
function field(k, p, hz) {
const D = pen(k);
D.rect(0, 0, CW, CH, p.sky);
D.poly([[0, hz], [0, hz - 14], [120, hz - 22], [240, hz - 10], [360, hz - 24], [460, hz - 12], [539, hz - 18], [539, hz]], p.far);
D.rect(0, hz, CW, CH - hz, p.ground);
return D;
}
const MD = { t0: 0.6, dt: 0.7, ramp: 0.5, hold: 4.4, back: 4.95 }, MD_W = 392;
const mdR = u => 1 - eIO(P(u, MD.hold, MD.back));
const mdP = (u, i) => eIO(P(u, MD.t0 + i * MD.dt, MD.t0 + i * MD.dt + MD.ramp)) * mdR(u);
const mdSlow = (u, i) => P(u, MD.t0 + i * MD.dt, MD.hold);
const mdBlur = (k, px) => { const m = k.getTransform(), sc = Math.hypot(m.a, m.b); k.filter = px > 0.05 ? `blur(${(px * sc).toFixed(2)}px)` : 'none'; };
function mdPanel(k, name, labels, ps) {
const x = MD_W;
k.fillStyle = '#FFFFFF'; k.fillRect(x, 0, CW - x, CH); k.fillStyle = '#E3E1DC'; k.fillRect(x, 0, 1, CH);
fcText(k, name, x + 18, 28, 16, FC_INK, 'left', 800);
const n = ps.filter(p => p > 0.5).length;
fcText(k, n === 0 ? '平淡版' : n === ps.length ? '成品' : `叠加中 ${n} / ${ps.length}`, x + 18, 50, 10.5, n === ps.length ? FC_BLUE : FC_SUB, 'left', 600);
labels.forEach((s, i) => {
const y = 80 + i * 30, p = ps[i], on = p > 0.5;
k.fillStyle = mixc('#E2E1DE', FC_BLUE, p); k.beginPath(); k.arc(x + 26, y, 9, 0, TAU); k.fill();
fcText(k, String(i + 1), x + 26, y + 0.5, 10, '#FFFFFF', 'center', 800);
fcText(k, s, x + 42, y, 11.5, on ? FC_INK : '#B0B0B5', 'left', on ? 700 : 500);
});
}
function mdCell(name, labels, scene, psFn) {
return cell((k, u) => {
const ps = psFn ? psFn(u) : labels.map((_, i) => mdP(u, i));
k.save(); k.beginPath(); k.rect(0, 0, MD_W, CH); k.clip(); scene(k, u, ps, pen(k)); k.restore();
mdPanel(k, name, labels, ps);
});
}
CELLS[0] = cell((k, u) => {
const a = env(u);
const BACK = Object.assign({}, BASE, { sky: '#FFF4DC', sky2: '#FFEBC4', far: '#F6E2BE', ground: '#F7EAD3', bld: '#F7E9D2', winOff: '#EEDCBF', win: '#EEDCBF', tree: '#EEDCBF', edge: '#E3CFAE', post: '#CDB894', trunk: '#E3CFAE', bulb: '#E3CFAE' });
stagePortrait(k, pal(BASE, BACK, a), { sun: [lerp(40, PX, a), lerp(-40, PY - 22, a), 20, 1] });
k.save(); k.globalAlpha = a; bustPath(k, PX, PY, PR); k.strokeStyle = BASE.lit; k.lineWidth = 7; k.lineJoin = 'round'; k.stroke(); k.restore();
bust(k, PX, PY, PR, mixc(BASE.person, BASE.shade, a));
k.save(); k.globalAlpha = 0.22 * a; k.fillStyle = BASE.glow; k.fillRect(0, 0, CW, CH); k.restore();
});
CELLS[1] = cell((k, u) => {
const a = env(u);
stagePortrait(k, pal(BASE, DARK, a));
k.save(); k.globalAlpha = a; k.fillStyle = BASE.lit;
for (const dx of [-3.5, 3.5]) { k.save(); k.translate(dx, -2.5); bustPath(k, PX, PY, PR); k.fill(); k.restore(); }
k.restore();
bust(k, PX, PY, PR, mixc(BASE.person, DARK.person, a));
plan(k, [[Math.PI * 0.75, a], [-Math.PI * 0.75, a]]);
hud(k, '±135°');
});
CELLS[2] = cell((k, u) => {
const a = env(u), INK = '#2A2D36';
const SILH = mapPal(BASE, () => INK);
Object.assign(SILH, { sky: '#FFEDC4', sky2: '#FFCF73', far: '#4A4546', sun: BASE.sun, glow: BASE.glow });
stagePortrait(k, pal(BASE, SILH, a), { sun: [404, lerp(60, 128, a), 20, a] });
bust(k, PX, PY, PR, mixc(BASE.person, '#22252D', a));
hud(k, `${(-2 * a).toFixed(1).replace('-0.0', '±0.0')} EV`);
});
CELLS[3] = cell((k, u) => {
const a = env(u), az = lerp(0.35, Math.PI / 2, a);
stagePortrait(k, pal(BASE, DIM, a));
const lit = mixc(BASE.person, BASE.lit, a), sh = mixc(BASE.person, BASE.shade, a), W = torsoW(PR);
bust(k, PX, PY, PR, BASE.person, kk => {
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, PR, 0, TAU); kk.fill();
headShade(kk, PX, PY, PR, az, 1, sh);
torso(kk, PX, PY, PR, PX - W, PX - Math.cos(az) * 0.4 * W - 0.4 * W, lit);
torso(kk, PX, PY, PR, PX + Math.cos(az) * W, PX + W, sh);
});
plan(k, [[az, a]]);
hud(k, `${Math.round(az * 180 / Math.PI)}° · ↑0°`);
});
CELLS[4] = cell((k, u) => {
const a = env(u), R = PR, W = torsoW(R);
stagePortrait(k, pal(BASE, DIM, a));
const lit = mixc(BASE.person, BASE.lit, a), sh = mixc(BASE.person, BASE.shade, a);
bust(k, PX, PY, R, BASE.person, kk => {
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, R, 0, TAU); kk.fill();
kk.fillStyle = sh; kk.fillRect(PX + 0.04 * R, PY - R - 2, R * 2, R * 2 + 4);
kk.beginPath(); kk.arc(PX, PY, R, 0, TAU); kk.clip();
kk.fillStyle = lit; kk.beginPath();
kk.moveTo(PX + 0.24 * R, PY - 0.12 * R); kk.lineTo(PX + 0.7 * R, PY - 0.12 * R); kk.lineTo(PX + 0.24 * R, PY + 0.5 * R); kk.closePath(); kk.fill();
});
bust(k, PX, PY, R, 'rgba(0,0,0,0)', kk => {
kk.fillStyle = 'rgba(0,0,0,0)';
torso(kk, PX, PY, R, PX - W, PX - 0.45 * W, lit);
torso(kk, PX, PY, R, PX + 0.3 * W, PX + W, sh);
});
plan(k, [[Math.PI / 4, a]]);
hud(k, '45° · ↑45°');
});
CELLS[5] = cell((k, u) => {
const a = env(u), R = PR, W = torsoW(R);
stagePortrait(k, pal(BASE, DIM, a));
const lit = mixc(BASE.person, BASE.lit, a), sh = mixc(BASE.person, BASE.shade, a);
bust(k, PX, PY, R, BASE.person, kk => {
torso(kk, PX, PY, R, PX - 0.8 * W, PX + 0.8 * W, lit);
kk.fillStyle = sh; kk.beginPath(); kk.ellipse(PX, PY + R * 1.06, R * 0.72, R * 0.38, 0, 0, TAU); kk.fill();
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, R, 0, TAU); kk.fill();
});
plan(k, [[0, a]]);
hud(k, '0° · ↑45°');
});
CELLS[6] = cell((k, u) => {
const a = env(u), R = PR, W = torsoW(R);
const GOLD = {
sky: '#FFE8BC', sky2: '#FFCF80', far: '#F2C58C', mid: '#E8B27A', ground: '#F6DDB0', ground2: '#ECC892', mark: '#F6DDB0', cast: '#DDAA6E',
bld: '#F7DCAE', edge: '#D9AE76', win: '#ECC892', winOff: '#ECC892', tree: '#E9C08A', trunk: '#C9965E', post: '#B98A58', bulb: '#C9965E',
person: '#5C5470', shade: '#3E3650', lit: '#FFB547', car: '#A08E8E', glass: '#F6DDB0', tire: '#3E3650', sun: '#F59A24', glow: '#FFD48A'
};
const p = pal(BASE, GOLD, a);
stagePortrait(k, p, { sun: [lerp(110, 96, a), lerp(-30, 136, a), 18, 1], cast: lerp(0, 150, a) });
const lit = mixc(p.person, GOLD.lit, a), sh = mixc(p.person, GOLD.shade, a);
bust(k, PX, PY, R, p.person, kk => {
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, R, 0, TAU); kk.fill();
headShade(kk, PX, PY, R, 1.15, 1, sh);
torso(kk, PX, PY, R, PX - W, PX - 0.5 * W, lit);
torso(kk, PX, PY, R, PX + 0.4 * W, PX + W, sh);
});
hud(k, clock(lerp(720, 1060, a)));
});
CELLS[7] = cell((k, u) => {
const a = env(u);
const p = pal(BASE, NIGHT, a);
stagePortrait(k, p, {
sun: [120, lerp(40, 190, P(a, 0, 0.7)), 18, 1 - P(a, 0.4, 0.8)],
after: D => { const k2 = D.k; k2.save(); k2.globalAlpha = 0.35 * a; D.circ(413, HZ - 53, 13, BASE.glow); k2.globalAlpha = 0.6 * a; D.circ(413, HZ - 53, 8, BASE.glow); k2.restore(); D.circ(413, HZ - 53, 4, p.bulb); }
});
bust(k, PX, PY, PR, p.person);
hud(k, clock(lerp(720, 1115, a)));
});
CELLS[8] = cell((k, u) => {
const a = env(u), p = pal(BASE, DIM, a);
const [B, kb] = layer('bokeh'); stageStreet(kb, p, { person: false });
const [Bb, kbb] = layer('bokeh-b'); kbb.filter = `blur(${(6 * a).toFixed(2)}px)`; kbb.drawImage(B, 0, 0); kbb.filter = 'none';
k.drawImage(B, 0, 0); k.drawImage(Bb, 0, 0);
const pts = once('bokeh-pts', () => {
const o = LAMPS.map(x => [x + 9, ROAD - 53, 1.25, 0]), r = rng(9);
for (let i = 0; i < 12; i++) o.push([22 + i * 45 + r() * 20, 44 + r() * 70, 0.6 + r() * 0.6, 1]);
return o;
});
k.save();
for (const [x, y, s, w] of pts) {
const r = (2.4 + 15 * a) * s;
k.globalAlpha = lerp(1, 0.55, a); k.fillStyle = w ? BASE.glow : BASE.lit; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
k.globalAlpha = 0.7 * a; k.strokeStyle = BASE.lit; k.lineWidth = 1.2; k.stroke();
}
k.restore();
figure(pen(k), FIG[0], FIG[1], FIG[2], p.person);
const stops = ['f/16', 'f/11', 'f/8', 'f/5.6', 'f/4', 'f/2.8', 'f/2', 'f/1.4'];
hud(k, stops[Math.round(a * 7)]);
});
CELLS[9] = cell((k, u) => {
const a = env(u), carX = lerp(-60, 600, u / CYC);
const minis = D => { [[196, 26], [322, 26], [340, 23], [452, 25]].forEach(([x, h]) => figure(D, x, 172, h, BASE.person)); };
const [S, ks] = layer('tilt'); stageStreet(ks, BASE, { car: carX, person: false, after: minis });
const [B1, k1] = layer('tilt-1'); k1.filter = `blur(${(3 * a).toFixed(2)}px)`; k1.drawImage(S, 0, 0); k1.filter = 'none';
const [B2, k2] = layer('tilt-2'); k2.filter = `blur(${(7 * a).toFixed(2)}px)`; k2.drawImage(S, 0, 0); k2.filter = 'none';
k.drawImage(S, 0, 0);
const band = (img, y0, y1) => { k.save(); k.beginPath(); k.rect(0, y0, CW, y1 - y0); k.clip(); k.drawImage(img, 0, 0); k.restore(); };
band(B2, 0, 42); band(B1, 42, 66); band(B1, 176, 190); band(B2, 190, CH);
k.save(); k.globalAlpha = 0.75 * a; k.strokeStyle = '#8E8E93'; k.lineWidth = 1.4; k.setLineDash([6, 5]);
k.beginPath(); k.moveTo(0, 66); k.lineTo(CW, 66); k.moveTo(0, 176); k.lineTo(CW, 176); k.stroke(); k.setLineDash([]);
k.restore();
});
CELLS[10] = cell((k, u) => {
const a = env(u), x = lerp(-60, 600, u / CYC);
const p = pal(BASE, NIGHT, a);
stageStreet(k, p, {
car: false, person: false,
after: D => {
const kk = D.k;
kk.save(); kk.globalAlpha = a; kk.lineCap = 'round';
const x0 = -60, x1 = Math.min(x, CW + 40);
const ln = (ya, yb, c1, c2, w1, w2) => { kk.strokeStyle = c1; kk.lineWidth = w1; kk.beginPath(); kk.moveTo(x0, ya); kk.lineTo(x1, ya); kk.stroke(); kk.strokeStyle = c2; kk.lineWidth = w2; kk.beginPath(); kk.moveTo(x0, yb); kk.lineTo(x1, yb); kk.stroke(); };
ln(145, 149, '#FF5B4D', '#FF8A6E', 2.6, 1.4);
for (const [y, c, lw] of [[135, '#FFE9B8', 2.6], [138.5, BASE.lit, 1.6], [141.5, '#FFE9B8', 1.2]]) { kk.strokeStyle = c; kk.lineWidth = lw; kk.beginPath(); kk.moveTo(-10, y); kk.lineTo(CW + 10, y); kk.stroke(); }
kk.restore();
}
});
k.save(); k.globalAlpha = 1 - 0.9 * a; const D = pen(k);
car(D, x, p, { head: BASE.lit, tail: '#FF5B4D' }); k.restore();
figure(pen(k), FIG[0], FIG[1], FIG[2], p.person);
hud(k, a > 0.5 ? '8″' : '1/250');
});
CELLS[11] = cell((k, u) => {
const a = env(u);
const drive = lerp(-80, 620, u / CYC), x = lerp(drive, 270 + 10 * Math.sin(u / CYC * TAU), a);
const S = 46 * a, n = S < 0.5 ? 1 : 12;
for (let i = 0; i < n; i++) {
k.save(); k.globalAlpha = 1 / (i + 1); k.translate(n > 1 ? lerp(-S / 2, S / 2, i / (n - 1)) : 0, 0); stageStreet(k, BASE, { car: false, person: false }); k.restore();
}
const D = pen(k); car(D, x, BASE, { head: BASE.lit });
k.save(); k.strokeStyle = BASE.tire; k.lineWidth = 1.6;
for (const wx of [x - 21, x + 21]) { const t = u / CYC * TAU * 12; k.beginPath(); k.moveTo(wx - Math.cos(t) * 5, 156 - Math.sin(t) * 5); k.lineTo(wx + Math.cos(t) * 5, 156 + Math.sin(t) * 5); k.stroke(); }
k.restore();
hud(k, a > 0.5 ? '1/15' : '1/1000');
});
CELLS[12] = cell((k, u) => {
const a = env(u), sx = lerp(428, 474, a), sy = lerp(74, 30, a);
stageStreet(k, BASE, { sun: [sx, sy, 13, 1] });
const cx = CW / 2, cy = CH / 2, dx = cx - sx, dy = cy - sy;
k.save();
k.globalAlpha = 0.75 * a; k.strokeStyle = BASE.lit; k.lineWidth = 1.6; k.lineCap = 'round';
for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + 0.2, L = i % 2 ? 26 : 44; k.beginPath(); k.moveTo(sx + Math.cos(t) * 17, sy + Math.sin(t) * 17); k.lineTo(sx + Math.cos(t) * L, sy + Math.sin(t) * L); k.stroke(); }
const G = [[0.45, 7, 'c', 0.6], [0.8, 13, 'h', 0.55], [1.15, 5, 'c', 0.7], [1.45, 22, 'h', 0.4], [1.75, 9, 'c', 0.55], [2.0, 30, 'r', 0.55]];
for (const [t, r, kind, al] of G) {
const x = sx + dx * t, y = sy + dy * t;
k.globalAlpha = al * a;
if (kind === 'r') { k.strokeStyle = BASE.lit; k.lineWidth = 3; k.beginPath(); k.arc(x, y, r, 0, TAU); k.stroke(); continue; }
k.fillStyle = kind === 'h' ? BASE.glow : BASE.lit; k.beginPath();
if (kind === 'h') for (let i = 0; i < 6; i++) { const t2 = i / 6 * TAU; k.lineTo(x + Math.cos(t2) * r, y + Math.sin(t2) * r); } else k.arc(x, y, r, 0, TAU);
k.closePath(); k.fill();
}
k.restore();
});
CELLS[13] = cell((k, u) => {
const a = env(u), kk = 1.25 * a, cx = CW / 2, cy = CH / 2, R2 = cx * cx + cy * cy;
const M = kk < 0.002 ? null : (x, y) => { const dx = x - cx, dy = y - cy, g = (1 + kk) / (1 + kk * (dx * dx + dy * dy) / R2); return [cx + dx * g, cy + dy * g]; };
stageStreet(k, BASE, { M });
hud(k, `${Math.round(lerp(24, 8, a))}mm`);
});
CELLS[14] = cell((k, u) => {
const a = env(u), s = 0.02 * a, cx = CW / 2, cy = CH / 2;
if (s < 0.0005) { stageStreet(k, BASE); return; }
const [S, ks] = layer('ca'); stageStreet(ks, BASE);
k.fillStyle = '#000000'; k.fillRect(0, 0, CW, CH);
for (const [col, sc] of [['#FF0000', 1 + 2 * s], ['#00FF00', 1 + s], ['#0000FF', 1]]) {
const [L, kl] = layer('ca-' + col); kl.drawImage(S, 0, 0); kl.globalCompositeOperation = 'multiply'; kl.fillStyle = col; kl.fillRect(0, 0, CW, CH); kl.globalCompositeOperation = 'source-over';
k.save(); k.globalCompositeOperation = 'lighter'; k.translate(cx, cy); k.scale(sc, sc); k.translate(-cx, -cy); k.drawImage(L, 0, 0); k.restore();
}
});
CELLS[15] = cell((k, u) => {
const a = env(u);
stageStreet(k, BASE);
k.save(); k.translate(CW / 2, CH / 2); k.scale(1, CH / CW * 1.35);
const g = k.createRadialGradient(0, 0, CW * 0.45 * 0.62, 0, 0, CW * 0.62);
g.addColorStop(0, 'rgba(32,35,43,0)'); g.addColorStop(1, `rgba(32,35,43,${(0.7 * a).toFixed(3)})`);
k.fillStyle = g; k.fillRect(-CW, -CW, CW * 2, CW * 2); k.restore();
});
CELLS[16] = cell((k, u) => {
const a = env(u);
const HIGH = {
sky: '#FFFFFF', sky2: '#FFFFFF', far: '#F5F6F8', mid: '#EEF0F3', ground: '#FBFBFA', ground2: '#F3F3F1', mark: '#FFFFFF', cast: '#F3F3F1',
bld: '#FBFBFA', edge: '#E9E9E7', win: '#F2F2F0', winOff: '#F2F2F0', tree: '#F0F0EE', trunk: '#E5E5E3', post: '#DADAD8', bulb: '#E5E5E3',
person: '#B9C0CE', shade: '#A6AEBF', lit: '#FFE6AE', car: '#E4E7EC', glass: '#FFFFFF', tire: '#C5CAD3', sun: '#FFD889', glow: '#FFF3D8'
};
stageLand(k, pal(BASE, HIGH, a));
histo(k, lerp(0.56, 0.85, a), lerp(0.2, 0.09, a));
});
CELLS[17] = cell((k, u) => {
const a = env(u);
const LOW = Object.assign({}, DARK, { sun: DARK.sky, glow: DARK.sky, person: '#25272E', lit: '#FFB547' });
stageLand(k, pal(BASE, LOW, a));
histo(k, lerp(0.56, 0.14, a), lerp(0.2, 0.08, a));
});
CELLS[18] = cell((k, u) => {
const a = env(u);
const GRAY = mapPal(BASE, c => { const g = clamp((lum(c) - 140) * 1.25 + 140, 0, 255); return toHex([g, g, g]); });
stageLand(k, pal(BASE, GRAY, a));
});
CELLS[19] = cell((k, u) => {
const a = env(u);
const DUO = mapPal(BASE, c => mixc('#1F2A5C', '#FF9FB2', Math.pow(clamp((lum(c) - 70) / (250 - 70)), 2.4)));
stageLand(k, pal(BASE, DUO, a));
});
CELLS[20] = cell((k, u) => {
const a = env(u);
const TO = {
sky: '#CFE6E3', sky2: '#B7DAD6', far: '#8CC1BE', mid: '#62A2A1', ground: '#3F8083', ground2: '#2F6A6E', mark: '#CFE6E3', cast: '#2F6A6E',
bld: '#A8D1CE', edge: '#4E8E8F', win: '#62A2A1', winOff: '#62A2A1', tree: '#2F6A6E', trunk: '#1F5357', post: '#1F5357', bulb: '#1F5357',
person: '#1D4E53', shade: '#143F43', lit: '#FF9248', car: '#2F6A6E', glass: '#CFE6E3', tire: '#143F43', sun: '#FF8236', glow: '#FFC48C'
};
stageLand(k, pal(BASE, TO, a));
});
CELLS[21] = cell((k, u) => {
const a = env(u);
const FILM = mapPal(BASE, c => mixc(c, '#F2DDBE', 0.16));
const p = pal(BASE, FILM, a);
const G = once('grain', () => { const r = rng(22), o = []; for (let i = 0; i < 2600; i++) o.push([r() * CW, r() * CH, 0.8 + r() * 0.9, r() < 0.55 ? 0 : 1, 0.16 + r() * 0.22]); return o; });
const grain = kk => { kk.save(); for (const [x, y, s, d, al] of G) { kk.globalAlpha = al * a; kk.fillStyle = d ? '#FFFFFF' : '#3A3530'; kk.fillRect(x, y, s, s); } kk.restore(); };
stageLand(k, p); grain(k);
});
CELLS[22] = cell((k, u) => {
const a = env(u), w = Math.sin(u / CYC * TAU);
stageLand(k, BASE);
k.save();
const band = (rx, col, al) => { k.globalAlpha = al * a; k.fillStyle = col; k.beginPath(); k.ellipse(CW + 30 + 6 * w, CH / 2, rx * a, CH * 1.1, 0, 0, TAU); k.fill(); };
band(250, '#FFD089', 0.35); band(170, '#FF9A3D', 0.4); band(95, '#FF5A3A', 0.45); band(45, '#FF3B30', 0.5);
k.restore();
});
CELLS[23] = cell((k, u) => {
const a = env(u);
const DX = Object.assign({}, BASE, { sky: '#D3DBE6', sky2: '#D3DBE6', far: '#9AA8BD', mid: '#76869F', ground: '#55647E', bld: '#E8ECF2', edge: '#55647E', win: '#9AA8BD', winOff: '#9AA8BD', tree: '#3F4C66', trunk: '#3F4C66' });
const draw = kk => {
kk.fillStyle = '#FFFFFF'; kk.fillRect(0, 0, CW, CH);
kk.save(); bustPath(kk, QX, QY, QR); kk.clip();
kk.translate(QX, QY); kk.scale(0.7, 0.7); kk.translate(-415, -77);
kk.fillStyle = DX.sky; kk.fillRect(0, -200, CW * 2, CH * 3);
stageLand(kk, DX, { person: false });
kk.fillStyle = DX.ground; kk.fillRect(-CW, 200, CW * 3, CH * 3);
kk.restore();
};
if (a >= 0.999) { draw(k); return; }
stageLand(k, BASE);
if (a < 0.002) return;
const [L, kl] = layer('dx'); draw(kl);
k.save(); k.globalAlpha = a; k.drawImage(L, 0, 0); k.restore();
});
CELLS[24] = cell((k, u) => {
const a = env(u), hz = lerp(CH / 2, H3[1], a);
const D = field(k, BASE, hz);
tree(D, lerp(CW / 2 + 120, T3[1], a), hz, 16, BASE);
figure(D, lerp(CW / 2, T3[0], a), hz + 30, 92, BASE.person);
T3.forEach(X => guide(k, [[X, 0], [X, CH]], a)); H3.forEach(Y => guide(k, [[0, Y], [CW, Y]], a));
k.save(); k.globalAlpha = a; k.fillStyle = GUIDE;
T3.forEach(X => H3.forEach(Y => { k.beginPath(); k.arc(X, Y, 3.5, 0, TAU); k.fill(); })); k.restore();
});
CELLS[25] = cell((k, u) => {
const a = env(u), D = field(k, BASE, 150);
building(D, 60, 150, 40, 46, BASE, 1); tree(D, 470, 150, 18, BASE); tree(D, 432, 150, 11, BASE);
figure(D, lerp(150, CW / 2, a), 178, 110, BASE.person);
guide(k, [[CW / 2, 0], [CW / 2, CH]], a);
k.save(); k.globalAlpha = a; k.strokeStyle = GUIDE; k.lineWidth = 2; k.beginPath(); k.arc(CW / 2, 118, 28, 0, TAU); k.stroke(); k.restore();
tag(k, '视觉重心', CW / 2 + 76, 118, a);
});
CELLS[26] = cell((k, u) => {
const a = env(u), D = field(k, BASE, 120);
[[196, 18], [172, 13], [152, 9], [136, 6]].forEach(([y, r]) => D.rr(CW / 2 - r, y, r * 2, r * 0.6, r * 0.3, BASE.edge));
for (let i = 0; i < 4; i++) {
const g = P(a, i * 0.2, i * 0.2 + 0.4); if (g <= 0) continue;
const off = 70 + i * 50, r = (20 - i * 3.5) * g, base = 196 - i * 20;
tree(D, CW / 2 - off, base, r, BASE); tree(D, CW / 2 + off, base, r, BASE);
}
guide(k, [[CW / 2, 0], [CW / 2, CH]], a); tag(k, '对称轴', CW / 2, 22, a);
});
CELLS[27] = cell((k, u) => {
const a = env(u), VX = 380, VY = 112, D = field(k, BASE, VY);
D.poly([[150, CH], [VX - 6, VY], [VX + 6, VY], [CW + 60, CH]], BASE.ground2);
figure(D, lerp(120, VX, a), VY + 4, 40, BASE.person);
k.save(); k.lineDashOffset = -u * 28;
guide(k, [[150, CH], [VX - 6, VY + 2]], a, [8, 6]); guide(k, [[CW + 60, CH], [VX + 6, VY + 2]], a, [8, 6]);
k.restore();
tag(k, '引导线', 250, 176, a);
});
CELLS[28] = cell((k, u) => {
const a = env(u), D = field(k, BASE, 150);
k.save(); k.globalAlpha = 1 - a; building(D, 360, 150, 36, 40, BASE, 2); building(D, 420, 150, 30, 28, BASE, 3); tree(D, 488, 150, 16, BASE); k.restore();
figure(D, lerp(CW / 2, 110, a), 176, 100, BASE.person);
k.save(); k.globalAlpha = 0.35 * a; k.fillStyle = BASE.glow; k.fillRect(200, 20, 320, 170); k.restore();
guide(k, [[200, 20], [520, 20], [520, 190], [200, 190], [200, 20]], a);
tag(k, '留白', 360, 100, a);
});
CELLS[29] = cell((k, u) => {
const a = env(u), D = field(k, BASE, 150);
tree(D, 120, 150, 14, BASE); building(D, 400, 150, 44, 50, BASE, 4);
figure(D, CW / 2, 162, 56, BASE.person);
const hx = CW / 2 - 84, hy = 30, hw = 168, hh = CH - 30;
k.save(); k.globalAlpha = a;
k.fillStyle = BASE.shade; k.beginPath(); k.rect(0, 0, CW, CH); k.rect(hx, hy, hw, hh); k.fill('evenodd');
k.fillStyle = BASE.edge; k.fillRect(hx - 6, hy - 6, hw + 12, 6); k.fillRect(hx - 6, hy, 6, hh); k.fillRect(hx + hw, hy, 6, hh);
k.restore();
guide(k, [[hx, hy], [hx + hw, hy], [hx + hw, CH], [hx, CH], [hx, hy]], a);
tag(k, '框中框', CW / 2, 16, a);
});
CELLS[30] = cell((k, u) => {
const a = env(u), s = Math.sin(u / CYC * TAU) * a;
const D = pen(k);
D.rect(0, 0, CW, CH, BASE.sky);
k.save(); k.translate(s * 6, 0);
D.poly([[-20, 118], [-20, 96], [90, 86], [200, 98], [330, 82], [450, 96], [560, 88], [560, 118]], BASE.far);
[40, 120, 210, 300, 390, 480].forEach((x, i) => tree(D, x, 118, 9 + (i % 2) * 3, BASE));
D.rect(-20, 118, CW + 40, 18, BASE.mid);
k.restore();
D.rect(0, 136, CW, CH - 136, BASE.ground);
k.save(); k.translate(s * 18, 0); figure(D, CW / 2, 170, 66, BASE.person); k.restore();
k.save(); k.translate(s * 48, 0);
[[30, 206, 26], [96, 212, 18], [470, 204, 28], [530, 212, 20]].forEach(([x, y, r]) => { D.circ(x, y, r, BASE.tree); D.circ(x - r * 0.3, y - r * 0.5, 4, BASE.sun); });
k.restore();
tag(k, '后景', 90 + s * 6, 70, a); tag(k, '中景', CW / 2 + 52 + s * 18, 120, a); tag(k, '前景', 96 + s * 48, 182, a);
});
CELLS[31] = cell((k, u) => {
const a = env(u), x = lerp(-60, 600, u / CYC);
const lights = { head: '#FFE9B8', tail: '#FF5B4D' };
stageStreet(k, NIGHT, { car: x, carLights: lights });
if (a < 0.002) { hud(k, 'BLOOM 0%'); return; }
const NONE = 'rgba(0,0,0,0)', BR = mapPal(NIGHT, () => NONE);
Object.assign(BR, { win: NIGHT.win, bulb: '#FFE3A3' });
const L = brights('bloom', kk => stageStreet(kk, BR, { car: x, carLights: lights, person: false }));
const [G, kg] = layer('bloom-g');
kg.globalCompositeOperation = 'lighter';
for (const [b, al] of [[3, 0.9], [7, 0.85], [10, 0.8]]) { kg.filter = `blur(${b}px)`; kg.globalAlpha = al; kg.drawImage(L, 0, 0); }
kg.filter = 'none';
const [Hh, kh] = layer('bloom-h'); kh.filter = 'blur(5px)'; kh.drawImage(L, 0, 0, CW / 2, CH / 2); kh.filter = 'none';
k.save(); k.globalCompositeOperation = 'lighter';
k.globalAlpha = a; k.drawImage(G, 0, 0);
k.globalAlpha = 0.9 * a; k.drawImage(Hh, 0, 0, CW / 2, CH / 2, 0, 0, CW, CH);
k.restore();
hud(k, `BLOOM ${Math.round(a * 100)}%`);
});
CELLS[32] = cell((k, u) => {
const a = env(u);
stageLand(k, BASE);
if (a < 0.002) { hud(k, 'SOFT 0%'); return; }
const [S, ks] = layer('soft'); stageLand(ks, BASE);
const [B, kb] = layer('soft-b'); kb.filter = 'blur(7px) brightness(1.12)'; kb.drawImage(S, 0, 0); kb.filter = 'none';
k.save(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.6 * a; k.drawImage(B, 0, 0);
k.globalCompositeOperation = 'source-over'; k.globalAlpha = 0.1 * a; k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
k.restore();
hud(k, `SOFT ${Math.round(a * 100)}%`);
});
CELLS[33] = cell((k, u) => {
const a = env(u);
stageStreet(k, NIGHT);
if (a < 0.002) { hud(k, 'PRISM'); return; }
const NONE = 'rgba(0,0,0,0)', BR = mapPal(NIGHT, () => NONE);
Object.assign(BR, { win: NIGHT.win, bulb: '#FFE3A3' });
const L = brights('prism', kk => stageStreet(kk, BR, { person: false }));
const RAINBOW = ['#FF4D4D', '#FF9F3D', '#FFE14D', '#5CE27A', '#4DB8FF', '#9B6BFF'];
const [C, kc] = layer('prism-c');
k.save(); k.globalCompositeOperation = 'lighter';
RAINBOW.forEach((col, i) => {
kc.globalCompositeOperation = 'source-over'; kc.clearRect(0, 0, CW, CH); kc.drawImage(L, 0, 0);
kc.globalCompositeOperation = 'source-in'; kc.fillStyle = col; kc.fillRect(0, 0, CW, CH);
const d = (i + 1) * 2.4 * a;
k.globalAlpha = 0.5 * a; k.drawImage(C, -d * 1.3, -d);
});
const bx = lerp(-160, 260, u / CYC), g = k.createLinearGradient(bx, 0, bx + 90, 40);
RAINBOW.forEach((col, i) => g.addColorStop(i / 5, col));
k.globalAlpha = 0.16 * a; k.fillStyle = g;
k.beginPath(); k.moveTo(bx, -10); k.lineTo(bx + 70, -10); k.lineTo(bx + 150, CH + 10); k.lineTo(bx + 80, CH + 10); k.closePath(); k.fill();
k.restore();
hud(k, 'PRISM');
});
CELLS[34] = cell((k, u) => {
const a = env(u), T = u / CYC * TAU, W = torsoW(PR);
stagePortrait(k, pal(BASE, DARK, 0.8 * a));
const lit = mixc(BASE.person, BASE.lit, a), sh = mixc(BASE.person, BASE.shade, a);
bust(k, PX, PY, PR, BASE.person, kk => {
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, PR, 0, TAU); kk.fill();
headShade(kk, PX, PY, PR, 0.9, 1, sh);
torso(kk, PX, PY, PR, PX + 0.15 * W, PX + W, sh);
});
if (a < 0.002) { hud(k, '↘ 35°'); return; }
const SX = -40, SY = -50, [R, kr] = layer('rays');
const g = kr.createRadialGradient(SX, SY, 0, SX, SY, 640);
g.addColorStop(0, 'rgba(255,228,168,0.95)'); g.addColorStop(1, 'rgba(255,228,168,0)');
kr.fillStyle = g;
const rays = once('rays', () => { const r = rng(35), o = []; for (let i = 0; i < 9; i++) o.push([0.26 + i * 0.085 + r() * 0.02, 0.012 + r() * 0.016, r() * TAU, 1 + Math.floor(r() * 3)]); return o; });
for (const [ang, hw, ph, n] of rays) {
kr.globalAlpha = 0.35 + 0.3 * Math.sin(T * n + ph);
kr.beginPath(); kr.moveTo(SX, SY);
kr.lineTo(SX + Math.cos(ang - hw) * 900, SY + Math.sin(ang - hw) * 900); kr.lineTo(SX + Math.cos(ang + hw) * 900, SY + Math.sin(ang + hw) * 900);
kr.closePath(); kr.fill();
}
k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = 0.75 * a; k.filter = 'blur(2px)'; k.drawImage(R, 0, 0); k.restore();
hud(k, '↘ 35°');
});
CELLS[35] = cell((k, u) => {
const a = env(u), s = u / CYC, D = pen(k);
D.rect(0, 0, CW, CH, '#F3EEE6'); D.rect(0, 168, CW, CH - 168, '#E4DCCF'); D.rect(0, 166, CW, 3, '#D6CCBC');
bust(k, PX, PY, PR, '#5A6884');
if (a > 0.002) {
const tx = lerp(96, 176, s), sh = lerp(0.42, 0.72, s), PW = 52, PH = 46, G = 9;
const mp = (x, y) => [tx + x + sh * y, y];
k.save(); k.globalCompositeOperation = 'multiply'; k.globalAlpha = a; k.fillStyle = '#AEA9BB';
k.beginPath(); k.rect(0, 0, CW, CH);
for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
const x0 = i * (PW + G), y0 = 14 + j * (PH + G) * 1.08;
const q = [mp(x0, y0), mp(x0 + PW, y0), mp(x0 + PW, y0 + PH), mp(x0, y0 + PH)];
k.moveTo(q[0][0], q[0][1]); for (const [x, y] of q.slice(1)) k.lineTo(x, y); k.closePath();
}
k.fill('evenodd');
k.restore();
}
hud(k, clock(lerp(900, 940, s)));
});
CELLS[36] = cell((k, u) => {
const a = env(u), x = 270 + 120 * Math.sin(u / CYC * TAU), FEET = 170, SY = 110, SR = 62;
const D = pen(k);
D.rect(0, 0, CW, CH, '#4A4C55');
for (let i = 0; i < 18; i++) D.rect(i * 30 + 8, 0, 12, 140, '#42444C');
D.rect(0, 140, CW, CH - 140, '#5A5B62'); D.rect(0, 140, CW, 3, '#3A3B42');
figure(D, x, FEET, 104, '#33384A');
k.save(); k.globalAlpha = 0.92 * a; k.fillStyle = '#07080B';
k.beginPath(); k.rect(0, 0, CW, CH); k.arc(x, SY, SR, 0, TAU); k.fill('evenodd'); k.restore();
k.save(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.55 * a; k.fillStyle = '#FFE2A8';
k.beginPath(); k.arc(x, SY, SR, 0, TAU); k.fill();
k.globalAlpha = 0.5 * a; k.beginPath(); k.ellipse(x, FEET, SR * 0.9, 9, 0, 0, TAU); k.fill();
k.restore();
const sx = lerp(x, CW / 2, 0.45), top = -20;
k.save(); k.globalCompositeOperation = 'lighter';
const g = k.createLinearGradient(sx, top, x, SY);
g.addColorStop(0, `rgba(255,232,180,${(0.34 * a).toFixed(3)})`); g.addColorStop(1, `rgba(255,232,180,${(0.1 * a).toFixed(3)})`);
k.fillStyle = g; k.beginPath(); k.moveTo(sx - 6, top); k.lineTo(sx + 6, top); k.lineTo(x + SR * 0.96, SY - 12); k.lineTo(x - SR * 0.96, SY - 12); k.closePath(); k.fill();
k.restore();
const crowd = once('crowd', () => { const r = rng(37), o = []; for (let i = 0; i < 13; i++) o.push([i * 44 + r() * 18 - 6, 8 + r() * 6, r() * TAU, 1 + Math.floor(r() * 2)]); return o; });
for (const [cx, hr, ph, n] of crowd) {
const cy = 196 + 1.2 * Math.sin(u / CYC * TAU * n + ph);
D.circ(cx, cy - hr * 1.2, hr, '#0B0C10'); D.rr(cx - hr * 2.1, cy, hr * 4.2, 30, hr, '#0B0C10');
}
});
CELLS[37] = cell((k, u) => {
const a = env(u);
const BULBS = once('garland', () => { const o = [], C = ['#FF5A5A', '#FFC24D', '#5CE27A', '#4DB8FF', '#C77DFF']; for (let s = 0; s < 2; s++) for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12, x = s * 270 + t * 270; o.push([x, 18 + 26 * Math.sin(t * Math.PI), C[(i + s * 2) % 5]]); } return o; });
const garland = (kk, bright) => {
kk.strokeStyle = bright ? 'rgba(0,0,0,0)' : '#1A2238'; kk.lineWidth = 1.2;
for (let s = 0; s < 2; s++) { kk.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24; kk.lineTo(s * 270 + t * 270, 18 + 26 * Math.sin(t * Math.PI)); } kk.stroke(); }
for (const [x, y, c] of BULBS) { kk.fillStyle = c; kk.beginPath(); kk.arc(x, y, 3.2, 0, TAU); kk.fill(); }
};
stageStreet(k, NIGHT, { person: false, after: () => garland(k, false) });
const NONE = 'rgba(0,0,0,0)', BR = mapPal(NIGHT, () => NONE);
Object.assign(BR, { win: NIGHT.win, bulb: '#FFE3A3' });
const L = brights('drag', kk => { stageStreet(kk, BR, { person: false }); garland(kk, true); });
if (a > 0.002) {
k.save(); k.globalCompositeOperation = 'lighter';
for (let i = 1; i <= 16; i++) {
k.save(); k.translate(270, 300); k.rotate(-0.07 * a * i / 16); k.translate(-270, -300);
k.globalAlpha = 0.16 * a; k.drawImage(L, 0, 0); k.restore();
}
k.restore();
}
const flash = Math.exp(-(((u - 1.45) / 0.09) ** 2));
figure(pen(k), FIG[0], FIG[1], FIG[2], mixc(NIGHT.person, '#D9D4E6', a));
k.save(); k.globalAlpha = 0.55 * flash; k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH); k.restore();
hud(k, a > 0.5 ? '1/4s · ⚡' : '1/60s');
});
CELLS[38] = cell((k, u) => {
const a = env(u), D = pen(k);
stagePortrait(k, pal(BASE, DARK, a));
k.save(); k.globalAlpha = a; D.rect(0, 0, CW, CH, '#34363E');
k.translate(PX, PY + 70); k.scale(1.45, 1.75); k.translate(-PX, -(PY + 70) - 14);
bustPath(k, PX, PY, PR); k.fillStyle = '#1C1D22'; k.fill();
k.restore();
const lit = BASE.lit, sh = mixc(BASE.person, '#15161B', a), FY = PY + PR * 1.75;
bust(k, PX, PY, PR, mixc(BASE.person, sh, 0.6 * a), kk => {
const g = kk.createRadialGradient(PX, FY, 4, PX, FY, PR * 2.6);
g.addColorStop(0, mixc(BASE.person, '#FFE6B0', a)); g.addColorStop(0.45, mixc(BASE.person, lit, a)); g.addColorStop(1, sh);
kk.fillStyle = g; kk.fillRect(0, 0, CW, CH);
});
k.save(); k.globalAlpha = a;
D.rr(PX - 5, FY + 2, 10, 26, 3, '#2A2C33'); D.circ(PX, FY + 2, 5.5, '#FFF4D6');
k.globalCompositeOperation = 'lighter'; k.globalAlpha = 0.35 * a; D.circ(PX, FY, 14, '#FFE3A3'); k.restore();
plan(k, [[0, a]]);
hud(k, '0° · ↓60°');
});
const DLW = 135, DLH = 52;
const DAPPLE = once('dapple-lo', () => {
const mk = () => { const c = document.createElement('canvas'); c.width = DLW; c.height = DLH; return c; };
return { s: mk(), t: mk() };
});
CELLS[39] = cell((k, u) => {
const a = env(u), T = u / CYC * TAU;
stagePortrait(k, BASE);
if (a < 0.002) return;
k.save(); k.globalCompositeOperation = 'multiply'; k.globalAlpha = a; k.fillStyle = '#7F9682'; k.fillRect(0, 0, CW, CH); k.restore();
const gaps = once('dapple-gap', () => {
const r = rng(40), o = [];
for (let i = 0; i < 64; i++) o.push([r() * DLW, r() * 36, 1.3 + r() * 1.5, r() * TAU, 1 + Math.floor(r() * 2), 0]);
for (let i = 0; i < 12; i++) o.push([4 + i * 11 + r() * 5, 39 + r() * 11, 1.6 + r() * 0.8, r() * TAU, 1, 1]);
return o;
});
const gs = DAPPLE.s.getContext('2d'), gt = DAPPLE.t.getContext('2d');
gs.fillStyle = '#000'; gs.fillRect(0, 0, DLW, DLH); gs.fillStyle = '#FFF';
const wind = 1.6 * Math.sin(T) + 0.6 * Math.sin(T * 3 + 1);
for (const [x, y, r, ph, n, ground] of gaps) {
const sx = x + wind + 0.9 * Math.sin(T * n + ph), sy = y + 0.5 * Math.cos(T * n + ph);
gs.beginPath();
if (ground) gs.ellipse(sx, sy, r * 1.9, r * 0.7, 0, 0, TAU); else gs.arc(sx, sy, r, 0, TAU);
gs.fill();
}
gt.clearRect(0, 0, DLW, DLH); gt.filter = 'blur(1.1px) contrast(16)'; gt.drawImage(DAPPLE.s, 0, 0); gt.filter = 'none';
const [L, kl] = layer('dapple');
kl.imageSmoothingEnabled = true; kl.filter = 'blur(1.6px)'; kl.drawImage(DAPPLE.t, 0, 0, CW, CH); kl.filter = 'none';
kl.globalCompositeOperation = 'multiply'; kl.fillStyle = '#FFE0A0'; kl.fillRect(0, 0, CW, CH);
k.save(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.92 * a; k.drawImage(L, 0, 0); k.restore();
k.save(); k.globalAlpha = 0.55 * a; k.filter = 'blur(7px)'; k.fillStyle = '#3B5442';
for (const [x, y, r, ph] of [[-6, -14, 46, 0], [46, -24, 34, 1.4], [512, -18, 48, 2.2], [470, -30, 30, 3.1]]) {
k.beginPath(); k.arc(x + 4 * Math.sin(T + ph) + wind * 2, y + 3 * Math.cos(T + ph), r, 0, TAU); k.fill();
}
k.restore();
});
const CA_SC = 2, CA_W = Math.ceil(CW / CA_SC), CA_H = Math.ceil(CH / CA_SC);
const CA_N = 34, CA_FLOOR = 150, CA_SURF = 16, CA_VP = [262, 40];
const CA_SWIM = { x: 318, y: 96, R: 19 }, CA_SKIN = '#E8B48E', CA_SUIT = '#C8414B', CA_CAP = '#1F3A5F';
const CA_PTS = () => once('caPts', () => { const r = rng(58), o = []; for (let i = 0; i < CA_N; i++) o.push([r() * (CA_W + 24) - 12, r() * (CA_H + 24) - 12, 4 + r() * 6, 3 + r() * 5, 1 + (r() < 0.5 ? 1 : 0), r() * TAU]); return o; });
const CA_BUF = () => once('caBuf', () => layer('causticSrc')[1].createImageData(CA_W, CA_H));
const CA_BUB = [[286, 0.1, 1], [296, 0.55, 2], [352, 0.3, 1], [140, 0.7, 1], [430, 0.2, 2]];
function caCalm(u) { return eIO(P(u, 0.2, 1.0)) * (1 - eIO(P(u, 4.4, 4.95))); }
function caMesh(u, q) {
const T = u / CYC * TAU, pts = CA_PTS().map(([x, y, rx, ry, n, ph]) => [x + q * rx * Math.cos(n * T + ph), y + q * ry * Math.sin(n * T + ph * 1.3)]);
const img = CA_BUF(), d = img.data;
for (let y = 0; y < CA_H; y++) for (let x = 0; x < CA_W; x++) {
const wx = x + (1 + 2.4 * q) * Math.sin(y * 0.13 + T * 2), wy = y + (1 + 2 * q) * Math.sin(x * 0.11 - T);
let d1 = 1e9, d2 = 1e9;
for (let i = 0; i < CA_N; i++) { const dx = wx - pts[i][0], dy = wy - pts[i][1], dd = dx * dx + dy * dy; if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
const e = Math.sqrt(d2) - Math.sqrt(d1), w = 0.9 + 0.55 * (1 + Math.sin(x * 0.06 + y * 0.08 + T)), v = Math.exp(-e / w);
const o = (y * CA_W + x) * 4; d[o] = 232; d[o + 1] = 252; d[o + 2] = 255; d[o + 3] = Math.min(255, v * 300);
}
const [L, kl] = layer('causticSrc'); kl.putImageData(img, 0, 0); return L;
}
function caSwimmer(k, D, u, mask) {
const S = CA_SWIM, T = u / CYC * TAU, sway = 0.12 * Math.sin(T), sk = mask || CA_SKIN;
const sh = [S.x + 22, S.y + 34], el = [sh[0] + 22 + 4 * sway * 10, sh[1] - 30], ha = [el[0] - 6 + 30 * sway, el[1] - 34];
D.line([sh, el, ha], 10, sk); D.circ(ha[0], ha[1], 6, sk);
bust(k, S.x, S.y, S.R, mask || CA_SUIT);
D.circ(S.x, S.y, S.R, sk);
D.rect(S.x - 8, S.y + S.R - 4, 16, 14, sk);
if (!mask) {
k.fillStyle = CA_CAP; k.beginPath(); k.arc(S.x, S.y, S.R + 0.5, Math.PI * 1.02, Math.PI * 1.98); k.fill();
D.rr(S.x - 15, S.y - 4, 13, 7, 3, '#2A2F3A'); D.rr(S.x + 2, S.y - 4, 13, 7, 3, '#2A2F3A');
}
}
CELLS[40] = cell((k, u) => {
const T = u / CYC * TAU, q = caCalm(u), D = pen(k);
const g = k.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#7FD0E2'); g.addColorStop(0.55, '#3C9BB8'); g.addColorStop(1, '#1F6A8A');
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
k.strokeStyle = 'rgba(20,70,95,.25)'; k.lineWidth = 1;
for (let x = 0; x <= CW; x += 26) { k.beginPath(); k.moveTo(x, 34); k.lineTo(x, CA_FLOOR); k.stroke(); }
for (let y = 34; y <= CA_FLOOR; y += 26) { k.beginPath(); k.moveTo(0, y); k.lineTo(CW, y); k.stroke(); }
D.rect(0, CA_FLOOR, CW, CH - CA_FLOOR, '#2F86A6');
k.strokeStyle = 'rgba(15,60,85,.35)';
for (let i = -14; i <= 34; i++) { k.beginPath(); k.moveTo(CA_VP[0] + (i * 26 - CA_VP[0]) * 0.55, CA_FLOOR); k.lineTo(CA_VP[0] + (i * 26 - CA_VP[0]) * 1.6, CH); k.stroke(); }
for (const y of [CA_FLOOR + 8, CA_FLOOR + 20, CA_FLOOR + 36, CA_FLOOR + 58]) { k.beginPath(); k.moveTo(0, y); k.lineTo(CW, y); k.stroke(); }
D.poly([[CA_VP[0] - 12, CA_FLOOR], [CA_VP[0] + 12, CA_FLOOR], [CA_VP[0] + 30, CH], [CA_VP[0] - 30, CH]], '#1E5E80');
caSwimmer(k, D, u);
k.strokeStyle = 'rgba(235,252,255,.75)'; k.lineWidth = 1.2;
CA_BUB.forEach(([x, ph, n], i) => { const f = (u / CYC * n + ph) % 1, y = CA_FLOOR - f * (CA_FLOOR - CA_SURF); k.beginPath(); k.arc(x + 3 * Math.sin(f * TAU * 2 + i), y, 2 + (i % 3), 0, TAU); k.stroke(); });
const M = caMesh(u, q), A = lerp(0.6, 1, q);
k.save(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.55 * A; k.drawImage(M, 0, 0, CA_W, CA_H, 0, 0, CW, CH); k.restore();
k.save(); k.beginPath(); k.rect(0, CA_FLOOR, CW, CH - CA_FLOOR); k.clip(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.7 * A;
k.drawImage(M, 0, 0, CA_W, CA_H, -40, CA_FLOOR - 10, CW + 80, (CH - CA_FLOOR) * 1.6); k.restore();
const [Mk, km] = layer('causticSkin'); caSwimmer(km, pen(km), u, '#FFFFFF');
km.globalCompositeOperation = 'source-in'; km.drawImage(M, 0, 0, CA_W, CA_H, 0, 0, CW, CH);
k.save(); k.globalCompositeOperation = 'screen'; k.globalAlpha = 0.5 * A; k.drawImage(Mk, 0, 0); k.restore();
k.save(); k.globalCompositeOperation = 'lighter';
for (let i = 0; i < 5; i++) {
const x0 = 60 + i * 104 + 8 * Math.sin(T + i * 1.3), bg = k.createLinearGradient(0, CA_SURF, 0, CH);
bg.addColorStop(0, `rgba(210,246,255,${(0.2 * A).toFixed(3)})`); bg.addColorStop(1, 'rgba(210,246,255,0)');
k.fillStyle = bg; k.beginPath(); k.moveTo(x0, CA_SURF); k.lineTo(x0 + 22, CA_SURF); k.lineTo(x0 + 22 + 90, CH); k.lineTo(x0 - 30 + 90, CH); k.closePath(); k.fill();
}
k.restore();
const sy = x => CA_SURF + (1 + 3 * q) * Math.sin(x * 0.05 + T * 2) + (0.5 + 2 * q) * Math.sin(x * 0.12 - T * 3);
k.fillStyle = 'rgba(214,246,255,.85)'; k.beginPath(); k.moveTo(0, 0); for (let x = 0; x <= CW; x += 6) k.lineTo(x, sy(x)); k.lineTo(CW, 0); k.closePath(); k.fill();
k.strokeStyle = '#F4FDFF'; k.lineWidth = 2; k.beginPath(); for (let x = 0; x <= CW; x += 6) x ? k.lineTo(x, sy(x)) : k.moveTo(x, sy(x)); k.stroke();
});
CELLS[41] = cell((k, u) => {
const a = env(u), T = u / CYC * TAU;
const NIGHTB = Object.assign({}, mapPal(NIGHT, c => mixc(c, '#0E1530', 0.45)), { win: '#25304E', bulb: '#25304E', sky: '#16224A', sky2: '#1E2C58' });
const p = pal(BASE, NIGHTB, a);
stagePortrait(k, p);
const fl = 0.95 + 0.06 * Math.sin(T * 7) + 0.04 * Math.sin(T * 13 + 1) + 0.03 * Math.sin(T * 23 + 2);
const FX = 382, FY = 188, warm = mixc(BASE.person, '#FF9A3D', a), sh = mixc(BASE.person, '#10162C', a), W = torsoW(PR);
bust(k, PX, PY, PR, sh, kk => {
const g = kk.createRadialGradient(FX, FY, 10, FX, FY, 170 * fl);
g.addColorStop(0, warm); g.addColorStop(0.75, mixc(warm, sh, 0.55)); g.addColorStop(1, sh);
kk.fillStyle = g; kk.fillRect(0, 0, CW, CH);
headShade(kk, PX, PY, PR, 1.0, -1, mixc(sh, '#000000', 0.2 * a));
torso(kk, PX, PY, PR, PX - W, PX - 0.1 * W, mixc(sh, '#000000', 0.2 * a));
});
if (a < 0.002) return;
k.save();
const d = k.createRadialGradient(FX, FY, 20, FX, FY, 330 * fl);
d.addColorStop(0, 'rgba(255,140,50,0.28)'); d.addColorStop(0.35, 'rgba(40,20,20,0)'); d.addColorStop(1, 'rgba(4,6,16,0.72)');
k.globalAlpha = a; k.fillStyle = d; k.fillRect(0, 0, CW, CH);
const flame = (h, w, col, ph) => {
const sw = 3 * Math.sin(T * 9 + ph);
k.fillStyle = col; k.beginPath(); k.moveTo(FX - w, FY);
k.quadraticCurveTo(FX - w, FY - h * 0.5, FX + sw, FY - h * (0.92 + 0.08 * Math.sin(T * 11 + ph)));
k.quadraticCurveTo(FX + w, FY - h * 0.5, FX + w, FY); k.closePath(); k.fill();
};
k.globalCompositeOperation = 'lighter';
flame(34 * fl, 14, '#E8501E', 0); flame(26 * fl, 10, '#FF9A2E', 1.3); flame(15 * fl, 6, '#FFE07A', 2.1);
k.globalCompositeOperation = 'source-over';
k.fillStyle = '#3A2418'; k.beginPath(); k.roundRect(FX - 22, FY - 2, 44, 6, 3); k.fill();
const sparks = once('embers', () => { const r = rng(42), o = []; for (let i = 0; i < 16; i++) o.push([r(), r() * TAU, 1 + Math.floor(r() * 2), 1 + r() * 1.2]); return o; });
k.globalCompositeOperation = 'lighter'; k.fillStyle = '#FFB34D';
for (const [o0, ph, n, sz] of sparks) {
const t = (u / CYC * n + o0) % 1, x = FX + 12 * Math.sin(ph) + 18 * t * Math.sin(T + ph), y = FY - 10 - t * 150;
k.globalAlpha = a * (1 - t); k.beginPath(); k.arc(x, y, sz, 0, TAU); k.fill();
}
k.restore();
hud(k, '1800K');
});
CELLS[42] = cell((k, u) => {
const a = env(u), D = pen(k);
stagePortrait(k, pal(BASE, DARK, a));
k.save(); k.globalAlpha = 0.8 * a; D.rect(0, 0, CW, CH, '#0F1116'); k.restore();
const jump = 1 + 0.18 * (Math.exp(-(((u - 1.9) / 0.06) ** 2)) + Math.exp(-(((u - 3.1) / 0.06) ** 2)));
const LX = PX, LY = 176, cool = mixc(BASE.person, '#DCE8FF', a), sh = mixc(BASE.person, '#0C0E14', a);
bust(k, PX, PY, PR, sh, kk => {
const g = kk.createRadialGradient(LX, LY, 6, LX, LY, 120 * jump);
g.addColorStop(0, cool); g.addColorStop(0.55, mixc(cool, sh, 0.5)); g.addColorStop(1, sh);
kk.fillStyle = g; kk.fillRect(0, 0, CW, CH);
});
if (a > 0.002) {
k.save(); k.globalCompositeOperation = 'lighter';
const s = k.createRadialGradient(LX, LY, 4, LX, LY, 110 * jump);
s.addColorStop(0, `rgba(190,215,255,${(0.32 * a).toFixed(3)})`); s.addColorStop(1, 'rgba(190,215,255,0)');
k.fillStyle = s; k.fillRect(0, 0, CW, CH); k.restore();
k.save(); k.globalAlpha = a;
D.rr(LX - 58, LY - 18, 116, 50, 5, '#272A32'); D.circ(LX, LY + 6, 4, '#3A3E48');
k.globalCompositeOperation = 'lighter'; k.globalAlpha = 0.6 * a * jump; D.rect(LX - 56, LY - 20, 112, 2, '#CFE0FF');
k.restore();
}
hud(k, '6500K');
});
const FOGW = 68, FOGH = 26;
const FOGLO = once('fog-lo', () => { const c = document.createElement('canvas'); c.width = FOGW; c.height = FOGH; return c; });
CELLS[43] = cell((k, u) => {
const a = env(u), T = u / CYC * TAU, D = pen(k), FOG = '#D5DADF';
const DUSK = Object.assign({}, BASE, {
sky: '#C9D1DA', sky2: '#D3D9DF', far: '#56677C', bld: '#4F5D73', edge: '#3F4B5E', win: '#FFD27A', winOff: '#435064',
tree: '#34493F', trunk: '#2B3330', post: '#262C36', bulb: '#FFD27A', ground: '#8C949E', ground2: '#5D6672', mark: '#8C949E', person: '#232A38'
});
const p = pal(BASE, DUSK, a);
const veil = d => {
if (a < 0.002) return;
const g = k.createLinearGradient(0, 40, 0, CH);
g.addColorStop(0, mixc(FOG, '#FFFFFF', 0.2)); g.addColorStop(1, FOG);
k.save(); k.globalAlpha = d * a; k.fillStyle = g; k.fillRect(0, 0, CW, CH); k.restore();
};
D.rect(0, 0, CW, CH, p.sky);
D.poly([[0, 112], [70, 82], [150, 100], [232, 66], [318, 96], [400, 74], [480, 94], [539, 80], [539, ROAD], [0, ROAD]], p.far);
veil(0.42);
BLD.forEach(([x, w, h], i) => building(D, x, ROAD, w, h * 0.8, p, i));
veil(0.32);
if (a > 0.002) {
const g = FOGLO.getContext('2d');
g.clearRect(0, 0, FOGW, FOGH);
for (let i = 0; i < 7; i++) {
const x = ((i * 13 + u / CYC * FOGW * (1 + (i % 2))) % (FOGW + 24)) - 12, y = 12 + 4 * Math.sin(i * 2.1), r = 7 + (i % 3) * 3;
const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(240,243,246,0.9)'); gr.addColorStop(1, 'rgba(240,243,246,0)');
g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
k.save(); k.globalAlpha = 0.7 * a; k.imageSmoothingEnabled = true; k.drawImage(FOGLO, 0, 50, CW, 100); k.restore();
}
TREES.forEach(([x, r]) => tree(D, x, ROAD, r, p));
LAMPS.forEach(x => lamp(D, x, ROAD, 58, p));
D.rect(0, ROAD, CW, WALK - ROAD, p.ground2); D.line([[0, 147], [CW, 147]], 2, p.mark, [14, 12]);
veil(0.22);
if (a > 0.002) {
k.save(); k.globalCompositeOperation = 'lighter';
for (const x of LAMPS) {
const bx = x + 9, by = ROAD - 53, R = 18 + 26 * a;
const g = k.createRadialGradient(bx, by, 1, bx, by, R);
g.addColorStop(0, `rgba(255,214,140,${(0.6 * a).toFixed(3)})`); g.addColorStop(0.35, `rgba(255,214,140,${(0.2 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,214,140,0)');
k.fillStyle = g; k.fillRect(bx - R, by - R, R * 2, R * 2);
const c = k.createLinearGradient(0, by, 0, ROAD + 4);
c.addColorStop(0, `rgba(255,214,140,${(0.22 * a).toFixed(3)})`); c.addColorStop(1, 'rgba(255,214,140,0)');
k.fillStyle = c; k.beginPath(); k.moveTo(bx - 3, by); k.lineTo(bx + 3, by); k.lineTo(bx + 22, ROAD + 4); k.lineTo(bx - 22, ROAD + 4); k.closePath(); k.fill();
}
k.restore();
}
D.rect(0, WALK, CW, CH - WALK, p.ground); D.line([[0, WALK], [CW, WALK]], 1.4, p.edge);
figure(D, FIG[0], FIG[1], FIG[2], p.person);
hud(k, `FOG ${Math.round(a * 100)}%`);
});
CELLS[44] = cell((k, u) => {
const a = env(u), W = torsoW(PR);
const MOON = Object.assign(mapPal(NIGHT, c => mixc(c, '#0A1020', 0.5)), { win: '#1C2640', winOff: '#1C2640', bulb: '#1C2640', sky: '#0D1630', sky2: '#122042', person: '#2A3550', shade: '#0E1424' });
const p = pal(BASE, MOON, a);
stagePortrait(k, p, { after: D => {
if (a < 0.002) return;
const my = lerp(70, 38, a);
D.k.save(); D.k.globalAlpha = 0.25 * a; D.circ(84, my, 30, '#C9DAF5'); D.k.globalAlpha = a; D.circ(84, my, 16, '#EEF4FF'); D.k.restore();
D.k.save(); D.k.globalAlpha = 0.7 * a;
for (let i = 0; i < 5; i++) D.rect(66 - i * 3 + 6 * Math.sin(u * TAU / CYC * 2 + i), 156 + i * 9, 36 + i * 6, 2.2, '#BFD3F2');
D.k.restore();
} });
const lit = mixc(BASE.person, '#9DB4DE', a), sh = mixc(BASE.person, MOON.shade, a);
bust(k, PX, PY, PR, BASE.person, kk => {
kk.fillStyle = lit; kk.beginPath(); kk.arc(PX, PY, PR, 0, TAU); kk.fill();
headShade(kk, PX, PY, PR, 1.1, 1, sh);
torso(kk, PX, PY, PR, PX - W, PX - 0.35 * W, lit); torso(kk, PX, PY, PR, PX - 0.35 * W, PX + W, sh);
});
plan(k, [[1.1, a, '#9DB4DE']]);
hud(k, '4100K · ↑60°');
});
CELLS[45] = cell((k, u) => {
const a = env(u), MG = '#FF3FA4', CY = '#33D6FF';
stagePortrait(k, pal(BASE, DARK, a));
bust(k, PX, PY, PR, BASE.person, kk => {
if (a < 0.002) return;
const g = kk.createLinearGradient(PX - 2.2 * PR, 0, PX + 2.2 * PR, 0);
g.addColorStop(0, MG); g.addColorStop(0.42, MG); g.addColorStop(0.5, '#A98CFF'); g.addColorStop(0.58, CY); g.addColorStop(1, CY);
kk.globalAlpha = a; kk.fillStyle = g; kk.fillRect(0, 0, CW, CH);
const v = kk.createLinearGradient(0, PY, 0, CH); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,10,20,0.45)');
kk.fillStyle = v; kk.fillRect(0, 0, CW, CH);
});
if (a > 0.002) {
k.save(); k.globalCompositeOperation = 'lighter';
for (const [x, c] of [[60, '255,63,164'], [480, '51,214,255']]) {
const g = k.createRadialGradient(x, 80, 6, x, 80, 200); g.addColorStop(0, `rgba(${c},${(0.32 * a).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`);
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
}
k.restore();
}
plan(k, [[Math.PI / 2, a, MG], [-Math.PI / 2, a, CY]]);
hud(k, 'MAGENTA · CYAN');
});
CELLS[46] = cell((k, u) => {
const K = 5500 + (2000 - 5500) * eIO(P(u, 0.4, 1.4)) + (10000 - 2000) * eIO(P(u, 2.0, 3.0)) + (5500 - 10000) * eIO(P(u, 3.6, 4.6));
stageLand(k, BASE);
const [col, al] = kelvin(K);
if (al > 0.001) { k.save(); k.globalCompositeOperation = 'multiply'; k.globalAlpha = al * 1.6; k.fillStyle = col; k.fillRect(0, 0, CW, CH); k.restore(); }
const x = CW - 13 - 150, y = CH - 13 - 34, w = 150, D = pen(k);
k.save();
k.fillStyle = 'rgba(255,255,255,.9)'; k.beginPath(); k.roundRect(x, y, w, 34, 8); k.fill();
const g = k.createLinearGradient(x + 10, 0, x + w - 10, 0);
for (const [kv, c] of KELVIN) g.addColorStop((kv - 2000) / 8000, kv === 5500 ? '#FFFFFF' : c);
k.fillStyle = g; k.beginPath(); k.roundRect(x + 10, y + 8, w - 20, 8, 4); k.fill();
k.strokeStyle = '#CFCECB'; k.lineWidth = 1; k.stroke();
const px = x + 10 + (w - 20) * (K - 2000) / 8000;
D.poly([[px, y + 18], [px - 4, y + 25], [px + 4, y + 25]], '#6E6E73');
k.restore();
hud(k, `${Math.round(K / 100) * 100}K`);
});
const FL_CLOTH = { x: 34, y: 12, w: 420, h: 184 };
const FL_T0 = 0.3, FL_GAP = 0.25, FL_DROP = 0.45;
const FL_OUT0 = 4.0, FL_OUT_GAP = 0.08, FL_OUT = 0.3;
const FL_GUIDE = [1.9, 2.4, 3.6, 4.0];
const FL_SPACE = { x: 318, y: 108, w: 124, h: 80 };
const FL_ITEMS = [
{ x: 104, y: 64, r: 34, draw(D) {
D.circ(0, 0, 34, '#FFFFFF'); D.circ(0, 0, 28, '#E9E6E0'); D.circ(0, 0, 26, '#F3E9D2');
D.k.save(); D.k.globalAlpha = 0.7; D.circ(-8, -8, 7, '#FBF6EA'); D.k.restore();
} },
{ x: 104, y: 150, r: 36, draw(D) {
D.circ(0, 0, 36, '#FFFFFF'); D.circ(0, 0, 30, '#F1F0EE');
[[-12, -8], [12, -8], [0, 13]].forEach(([x, y]) => {
D.circ(x, y, 12.5, '#F7F1E3');
const k = D.k; k.save(); k.strokeStyle = '#DCCFB4'; k.lineWidth = 1.2;
for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; k.beginPath(); k.moveTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); k.quadraticCurveTo(x + Math.cos(a + 0.5) * 7, y + Math.sin(a + 0.5) * 7, x + Math.cos(a + 0.9) * 10, y + Math.sin(a + 0.9) * 10); k.stroke(); }
k.restore(); D.circ(x, y, 2, '#DCCFB4');
});
} },
{ x: 246, y: 64, r: 52, draw(D) {
D.rr(-82, -34, 164, 68, 14, '#FFFFFF'); D.rr(-76, -28, 152, 56, 10, '#F1F0EE');
[-11, 11].forEach(y => {
D.rr(-66, y - 8, 132, 16, 8, '#E3A857');
for (let x = -58; x < 60; x += 12) D.line([[x, y - 4], [x + 7, y + 4]], 1.6, '#C98A3E');
});
} },
{ x: 384, y: 62, r: 24, draw(D) {
D.circ(0, 0, 24, '#FFFFFF'); D.circ(0, 0, 19, '#E9E6E0'); D.circ(0, 0, 17, '#C9A46B');
D.k.save(); D.k.globalAlpha = 0.5; D.circ(-5, -5, 4, '#E6CFA0'); D.k.restore();
} },
{ x: 238, y: 164, r: 60, draw(D) {
D.rr(-70, -12, 10, 30, 4, '#CFCECB');
[-5, 5].forEach(y => D.poly([[-74, y - 2.6], [70, y - 1.4], [70, y + 1.4], [-74, y + 2.6]], '#8B5A3C'));
} }
];
const FL_BG = () => once('FL_BG', () => {
const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), D = pen(g);
D.rect(0, 0, CW, CH, '#D9C2A0');
for (let i = 0; i < 14; i++) {
const y0 = 6 + i * 15; g.beginPath();
for (let x = 0; x <= CW; x += 12) g.lineTo(x, y0 + 2 * Math.sin(x * 0.02 + i * 1.7));
g.strokeStyle = '#CDB28C'; g.lineWidth = 1; g.stroke();
}
const { x, y, w, h } = FL_CLOTH;
g.save(); g.shadowColor = 'rgba(90,60,30,.18)'; g.shadowBlur = 6; g.shadowOffsetY = 2; D.rect(x, y, w, h, '#F3EEE4'); g.restore();
g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = 'rgba(200,188,166,.28)'; g.lineWidth = 1;
for (let xx = x + 2; xx < x + w; xx += 4) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); }
for (let yy = y + 2; yy < y + h; yy += 4) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
g.restore();
D.frame(x + 6, y + 6, w - 12, h - 12, 1, '#E2D8C6');
return c;
});
CELLS[47] = cell((k, u) => {
k.drawImage(FL_BG(), 0, 0);
const D = pen(k), n = FL_ITEMS.length;
FL_ITEMS.forEach((it, i) => {
const t0 = FL_T0 + i * FL_GAP, o0 = FL_OUT0 + (n - 1 - i) * FL_OUT_GAP;
const vis = (1 - Math.pow(1 - P(u, t0, t0 + FL_DROP), 3)) * (1 - eIO(P(u, o0, o0 + FL_OUT)));
if (vis <= 0.001) return;
const s = 1 + 0.22 * (1 - vis), off = 3 + 16 * (1 - vis);
k.save(); k.translate(it.x, it.y); k.scale(s, s); k.globalAlpha = clamp(vis * 1.6);
k.save(); k.shadowColor = `rgba(90,60,30,${0.22 * vis})`; k.shadowBlur = 2 + 8 * (1 - vis); k.shadowOffsetX = off * 0.6; k.shadowOffsetY = off;
it.draw(D); k.restore();
it.draw(D);
k.restore();
});
const a = eIO(P(u, FL_GUIDE[0], FL_GUIDE[1])) * (1 - eIO(P(u, FL_GUIDE[2], FL_GUIDE[3])));
const bowl = FL_ITEMS[0], sticks = FL_ITEMS[4];
guide(k, arcPts(bowl.x, bowl.y, bowl.r + 6, 48).concat([[bowl.x + bowl.r + 6, bowl.y]]), a, [4, 4]);
tag(k, '正圆', bowl.x + 62, bowl.y - 26, a);
guide(k, [[FL_CLOTH.x + 10, sticks.y + 16], [FL_CLOTH.x + FL_CLOTH.w - 10, sticks.y + 16]], a);
tag(k, '平行', sticks.x + 92, sticks.y + 16, a);
const S = FL_SPACE; guide(k, [[S.x, S.y], [S.x + S.w, S.y], [S.x + S.w, S.y + S.h], [S.x, S.y + S.h], [S.x, S.y]], a);
tag(k, '留白', S.x + S.w / 2, S.y + S.h / 2, a);
hud(k, '90°');
});
const FC_OK = '#2E9E5B', FC_NG = '#E5484D', FC_BLUE = '#2F6BEB', FC_UI = 'rgba(40,40,46,.5)', FC_INK = '#1E1E21', FC_SUB = '#8E8E93';
const FC_SKY = '#DCEBF7', FC_SAND = '#ECE5D6', FC_SEA = '#9CC7E4';
const fcR = u => 1 - eIO(P(u, 4.4, 4.95));
const fcK = (u, a, b) => eIO(P(u, a, b)) * fcR(u);
function fcPic(k, r, view, draw) {
const s = r.w / view.w;
k.save(); k.beginPath(); k.rect(r.x, r.y, r.w, r.h); k.clip();
k.translate(r.x - view.x * s, r.y - view.y * s); k.scale(s, s);
draw(pen(k), k); k.restore();
}
function fcText(k, s, x, y, size, col, align = 'center', weight = 600) {
k.font = `${weight} ${size}px ${ZH}`; k.fillStyle = col; k.textAlign = align; k.textBaseline = 'middle'; k.fillText(s, x, y);
}
function fcMark(k, ok, l1, l2, x, y, a) {
if (a <= 0.01) return;
k.save(); k.globalAlpha *= a;
k.fillStyle = ok ? FC_OK : FC_NG; k.beginPath(); k.arc(x + 8, y, 8, 0, TAU); k.fill();
fcText(k, ok ? '✓' : '✕', x + 8, y + 0.5, 11, '#FFFFFF', 'center', 800);
fcText(k, l1, x + 22, y, 12, FC_INK, 'left', 700);
if (l2) fcText(k, l2, x + 22, y + 16, 11, FC_SUB, 'left', 500);
k.restore();
}
function fcBox(k, x, y, w, h, col, lw, dash) {
k.save(); k.strokeStyle = col; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.strokeRect(x, y, w, h); k.restore();
}
const FC_SCR = { x: 0, y: 0, w: 90, h: 160 };
function fcPhone(k, cx, cy, h, draw) {
const w = h * 9 / 16, r = { x: cx - w / 2, y: cy - h / 2, w, h };
k.fillStyle = FC_INK; k.beginPath(); k.roundRect(r.x - 4, r.y - 4, w + 8, h + 8, 12); k.fill();
fcPic(k, r, FC_SCR, draw);
return r;
}
function fcBeach(D, W, H, hz) {
D.rect(0, 0, W, H, FC_SKY); D.rect(0, hz, W, H - hz, FC_SEA); D.rect(0, hz + (H - hz) * 0.45, W, H, FC_SAND);
sun(D, W * 0.82, hz * 0.4, Math.max(5, H * 0.07), BASE);
}
const WX_W = 235, WX_H = 100, WX_SQ = { x: (WX_W - WX_H) / 2, y: 0, w: WX_H, h: WX_H };
const WX_ROWS = [{ y: 20, subj: 117, ok: true, l1: '主体居中', l2: '横幅、正方形都完整' }, { y: 112, subj: 72, ok: false, l1: '主体偏一侧', l2: '正方形裁掉半个人' }];
const WX_BX = 30, WX_BW = 188, WX_OUT = 318;
const WX_T = { show: [0.3, 0.8], box: [1.0, 1.6], out: [1.9, 2.6], mark: [2.8, 3.2] };
function wxScene(D, subj) { fcBeach(D, WX_W, WX_H, 58); figure(D, subj, 92, 64, BASE.person); }
CELLS[48] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...WX_T.show), pB = fcK(u, ...WX_T.box), pO = fcK(u, ...WX_T.out), pM = fcK(u, ...WX_T.mark);
const s = WX_BW / WX_W, bh = WX_H * s, sq = WX_H * s;
WX_ROWS.forEach(row => {
const B = { x: WX_BX, y: row.y, w: WX_BW, h: bh }, qx = B.x + WX_SQ.x * s;
k.save(); k.globalAlpha = pS; fcPic(k, B, { x: 0, y: 0, w: WX_W, h: WX_H }, D => wxScene(D, row.subj)); k.restore();
if (pB > 0.01) {
k.save(); k.globalAlpha = 0.62 * pB; k.fillStyle = '#FFFFFF';
k.fillRect(B.x, B.y, qx - B.x, bh); k.fillRect(qx + sq, B.y, B.x + B.w - qx - sq, bh); k.restore();
k.save(); k.globalAlpha = pB; fcBox(k, qx, B.y, sq, bh, GUIDE, 2, [5, 4]); k.restore();
}
if (pO > 0.01) {
const x = lerp(qx, WX_OUT, pO);
k.save(); k.globalAlpha = Math.min(1, pO * 3);
fcPic(k, { x, y: B.y, w: sq, h: sq }, WX_SQ, D => wxScene(D, row.subj));
fcBox(k, x, B.y, sq, sq, row.ok ? FC_OK : FC_NG, 2);
k.restore();
}
fcMark(k, row.ok, row.l1, row.l2, 412, row.y + 30, pM);
});
k.save(); k.globalAlpha = pS; fcText(k, '横幅 2.35 : 1', WX_BX + WX_BW / 2, 10, 10, FC_SUB); k.restore();
k.save(); k.globalAlpha = pO; fcText(k, '正方形 1 : 1', WX_OUT + sq / 2, 10, 10, FC_SUB); k.restore();
});
const AV_ROWS = [{ y: 52, ok: true, l1: '脸居中、纯色底', l2: '16 px 仍认得出' }, { y: 152, ok: false, l1: '背景杂、脸偏一侧', l2: '缩小后认不出' }];
const AV_SRC = { x: 0, y: 0, w: 100, h: 100 }, AV_BIG = 76, AV_X = 34;
const AV_SIZES = [[64, 150], [32, 236], [16, 290]];
const AV_T = { show: [0.3, 0.8], mask: [1.0, 1.5], s: [1.8, 2.2, 2.6], mark: [3.0, 3.4] };
function avScene(D, k, ok) {
if (ok) { D.rect(0, 0, 100, 100, '#CFE0F5'); bust(k, 50, 42, 19, BASE.person); return; }
D.rect(0, 0, 100, 100, '#F1F0EE');
building(D, -4, 70, 34, 56, BASE, 1); building(D, 36, 70, 26, 40, BASE, 4); tree(D, 30, 72, 9, BASE); lamp(D, 58, 72, 34, BASE);
D.rect(0, 70, 100, 30, BASE.ground2); D.circ(12, 90, 8, '#B6C9A0'); D.circ(26, 94, 6, '#E8B4A0');
bust(k, 80, 56, 10, BASE.person);
}
function avDraw(k, cx, cy, d, ok, round) {
k.save();
if (round) { k.beginPath(); k.arc(cx, cy, d / 2, 0, TAU); k.clip(); }
fcPic(k, { x: cx - d / 2, y: cy - d / 2, w: d, h: d }, AV_SRC, (D, kk) => avScene(D, kk, ok));
k.restore();
}
CELLS[49] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...AV_T.show), pM = fcK(u, ...AV_T.mask), pK = fcK(u, ...AV_T.mark);
AV_ROWS.forEach(row => {
const cx = AV_X + AV_BIG / 2, cy = row.y;
k.save(); k.globalAlpha = pS; avDraw(k, cx, cy, AV_BIG, row.ok, false);
if (pM > 0.01) {
k.globalAlpha = pS * pM * 0.85; k.fillStyle = '#FFFFFF';
k.beginPath(); k.rect(cx - AV_BIG / 2, cy - AV_BIG / 2, AV_BIG, AV_BIG); k.arc(cx, cy, AV_BIG / 2, 0, TAU, true); k.fill();
k.globalAlpha = pS * pM; k.strokeStyle = GUIDE; k.lineWidth = 1.6; k.setLineDash([4, 3]); k.beginPath(); k.arc(cx, cy, AV_BIG / 2, 0, TAU); k.stroke(); k.setLineDash([]);
}
k.restore();
AV_SIZES.forEach(([d, x], i) => {
const p = fcK(u, AV_T.s[i], AV_T.s[i] + 0.35);
if (p <= 0.01) return;
k.save(); k.globalAlpha = p; avDraw(k, x, cy, d, row.ok, true);
fcText(k, `${d} px`, x, cy + 40, 10, FC_SUB, 'center', 600); k.restore();
});
fcMark(k, row.ok, row.l1, row.l2, 360, cy - 8, pK);
});
});
const DY_T = { show: [0.3, 0.7], right: [1.0, 1.4], bottom: [1.5, 1.9], top: [2.0, 2.4], safe: [2.6, 3.1], cmp: [3.2, 3.7] };
const DY_SAFE = { x: 8, y: 26, w: 62, h: 94 };
function dyScene(D, x, feet, s) { fcBeach(D, 90, 160, 92); figure(D, x, feet, s, BASE.person); }
function dyUI(D, k, a) {
k.save();
k.globalAlpha *= a[0]; D.circ(80, 64, 5.5, FC_UI); [82, 98, 114].forEach(y => D.circ(80, y, 4.5, FC_UI)); D.rr(76, 124, 8, 8, 2, FC_UI);
k.restore(); k.save();
k.globalAlpha *= a[1]; D.rr(6, 128, 28, 5, 2, FC_UI); D.rr(6, 137, 62, 4, 2, FC_UI); D.rr(6, 145, 48, 4, 2, FC_UI);
k.restore(); k.save();
k.globalAlpha *= a[2]; D.rr(24, 9, 14, 4, 2, FC_UI); D.rr(42, 9, 14, 4, 2, 'rgba(40,40,46,.75)'); D.rr(60, 9, 10, 4, 2, FC_UI); D.circ(82, 11, 3.2, FC_UI);
k.restore();
}
CELLS[50] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...DY_T.show), ui = [fcK(u, ...DY_T.right), fcK(u, ...DY_T.bottom), fcK(u, ...DY_T.top)];
const pF = fcK(u, ...DY_T.safe), pC = fcK(u, ...DY_T.cmp);
k.save(); k.globalAlpha = pS;
fcPhone(k, 270, 104, 184, (D, kk) => {
dyScene(D, 39, 108, 64); dyUI(D, kk, ui);
if (pF > 0.01) {
kk.save(); kk.globalAlpha *= pF; kk.fillStyle = 'rgba(47,107,235,.08)'; kk.fillRect(DY_SAFE.x, DY_SAFE.y, DY_SAFE.w, DY_SAFE.h);
fcBox(kk, DY_SAFE.x, DY_SAFE.y, DY_SAFE.w, DY_SAFE.h, FC_BLUE, 1.4, [3, 2]);
fcText(kk, '安全区', DY_SAFE.x + DY_SAFE.w / 2, DY_SAFE.y + 7, 6.5, FC_BLUE, 'center', 700); kk.restore();
}
});
k.restore();
if (pC <= 0.01) return;
[[110, true, 39, 108, 64, '主体在安全区内'], [430, false, 70, 150, 60, '被按钮和文案挡住']].forEach(([cx, ok, x, feet, s, l1]) => {
k.save(); k.globalAlpha = pC;
const r = fcPhone(k, cx, 86, 136, (D, kk) => { dyScene(D, x, feet, s); dyUI(D, kk, [1, 1, 1]); });
fcMark(k, ok, l1, '', cx - 58, r.y + r.h + 18, 1);
k.restore();
});
});
const XH_SRC = { x: 0, y: 0, w: 90, h: 120 };
const XH_BIG = { x: 100, y: 18, w: 129, h: 172 };
const XH_FEED = { x: 330, y: 12, w: 182, h: 184 }, XH_COL = 84, XH_GAP = 8;
const XH_SLOT = { x: XH_FEED.x + 6, y: XH_FEED.y + 6, w: XH_COL, h: XH_COL * 4 / 3 };
const XH_GRAY = [[0, 124, 60], [1, 0, 74], [1, 80, 104]];
const XH_T = { show: [0.3, 0.8], note: [1.0, 1.5], feed: [1.9, 2.3], move: [2.3, 3.0], mark: [3.2, 3.6] };
function xhScene(D, k) {
fcBeach(D, 90, 120, 64);
figure(D, 46, 116, 74, BASE.person);
D.rect(0, 0, 90, 30, 'rgba(255,255,255,.88)');
k.textAlign = 'center'; k.textBaseline = 'middle';
k.font = `800 13px ${ZH}`; k.fillStyle = FC_INK; k.fillText('周末去海边', 45, 13);
k.font = `600 6px ${ZH}`; k.fillStyle = FC_NG; k.fillText('三条路线全攻略', 45, 24);
}
CELLS[51] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...XH_T.show), pN = fcK(u, ...XH_T.note), pF = fcK(u, ...XH_T.feed), pV = fcK(u, ...XH_T.move), pK = fcK(u, ...XH_T.mark);
if (pF > 0.01) {
k.save(); k.globalAlpha = pF;
k.fillStyle = '#F4F3F0'; k.beginPath(); k.roundRect(XH_FEED.x, XH_FEED.y, XH_FEED.w, XH_FEED.h, 10); k.fill(); k.clip();
XH_GRAY.forEach(([c, t, hh]) => {
const x = XH_SLOT.x + c * (XH_COL + XH_GAP), y = XH_SLOT.y + t;
k.fillStyle = '#E2E1DE'; k.fillRect(x, y, XH_COL, hh - 14);
k.fillStyle = '#CFCECB'; k.fillRect(x + 4, y + hh - 10, XH_COL * 0.7, 4);
});
k.fillStyle = '#CFCECB'; k.fillRect(XH_SLOT.x + 4, XH_SLOT.y + XH_SLOT.h + 4, XH_COL * 0.7, 4);
k.restore();
}
const R = { x: lerp(XH_BIG.x, XH_SLOT.x, pV), y: lerp(XH_BIG.y, XH_SLOT.y, pV), w: lerp(XH_BIG.w, XH_SLOT.w, pV), h: lerp(XH_BIG.h, XH_SLOT.h, pV) };
k.save(); k.globalAlpha = pS; fcPic(k, R, XH_SRC, xhScene); fcBox(k, R.x, R.y, R.w, R.h, '#E3E1DC', 1); k.restore();
const pn = u < XH_T.move[1] ? pN * (1 - pV) : 0;
if (pn > 0.01) {
const s = XH_BIG.w / 90, B = XH_BIG, y0 = B.y + 42 * s, y1 = B.y + 116 * s, xb = B.x + B.w + 10;
k.save(); k.globalAlpha = pn;
fcBox(k, B.x + 2, B.y + 2, B.w - 4, 30 * s - 4, GUIDE, 1.6, [4, 3]);
fcText(k, '标题区', B.x - 10, B.y + 15 * s, 11, GUIDE, 'right', 700);
k.strokeStyle = GUIDE; k.lineWidth = 1.6; k.beginPath(); k.moveTo(xb - 4, y0); k.lineTo(xb, y0); k.lineTo(xb, y1); k.lineTo(xb - 4, y1); k.stroke();
fcText(k, '主体占一半以上', xb + 6, (y0 + y1) / 2, 11, GUIDE, 'left', 700);
k.restore();
}
fcMark(k, true, '缩进双列信息流', '标题仍读得出', 120, 96, pK);
});
const WP_T = { show: [0.3, 0.7], time: [1.0, 1.5], icons: [1.6, 2.0], zone: [2.3, 2.9], cmp: [3.1, 3.6] };
const WP_TIME = { x: 12, y: 10, w: 66, h: 40 }, WP_SUBJ = { x: 28, y: 88, w: 34, h: 46 };
function wpScene(D, x, feet, s) {
D.rect(0, 0, 90, 160, '#C9D9EE'); D.rect(0, 60, 90, 100, '#D8E2F0');
D.poly([[0, 132], [20, 118], [44, 126], [66, 112], [90, 122], [90, 160], [0, 160]], '#B7C8DF');
D.poly([[0, 146], [30, 136], [60, 142], [90, 134], [90, 160], [0, 160]], '#9FB4D2');
figure(D, x, feet, s, BASE.person);
}
function wpLock(D, k, aT, aI) {
k.save(); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#FFFFFF';
k.globalAlpha *= aT; k.font = `600 6px ${ZH}`; k.fillText('11月3日 星期一', 45, 17);
k.font = `700 24px ${MONO}`; k.fillText('09:41', 45, 36);
k.restore(); k.save();
k.globalAlpha *= aI; D.circ(14, 146, 7, 'rgba(255,255,255,.55)'); D.circ(76, 146, 7, 'rgba(255,255,255,.55)'); D.rr(30, 154, 30, 2.4, 1.2, '#FFFFFF');
k.restore();
}
CELLS[52] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...WP_T.show), pT = fcK(u, ...WP_T.time), pI = fcK(u, ...WP_T.icons), pZ = fcK(u, ...WP_T.zone), pC = fcK(u, ...WP_T.cmp);
k.save(); k.globalAlpha = pS;
const r = fcPhone(k, 200, 104, 184, (D, kk) => {
wpScene(D, 45, 132, 40); wpLock(D, kk, pT, pI);
if (pZ > 0.01) {
kk.save(); kk.globalAlpha *= pZ;
fcBox(kk, WP_TIME.x, WP_TIME.y, WP_TIME.w, WP_TIME.h, '#FFFFFF', 1.2, [3, 2]);
fcBox(kk, WP_SUBJ.x, WP_SUBJ.y, WP_SUBJ.w, WP_SUBJ.h, GUIDE, 1.4, [3, 2]); kk.restore();
}
});
k.restore();
if (pZ > 0.01) {
const s = r.w / 90, lx = r.x + r.w + 18;
const ty = r.y + (WP_TIME.y + WP_TIME.h / 2) * s, sy = r.y + (WP_SUBJ.y + WP_SUBJ.h / 2) * s;
k.save(); k.globalAlpha = pZ; k.strokeStyle = FC_SUB; k.lineWidth = 1; k.beginPath();
k.moveTo(r.x + (WP_TIME.x + WP_TIME.w) * s, ty); k.lineTo(lx, ty); k.moveTo(r.x + (WP_SUBJ.x + WP_SUBJ.w) * s, sy); k.lineTo(lx, sy); k.stroke();
fcText(k, '时间区', lx + 4, ty, 11, FC_INK, 'left', 700);
fcText(k, '主体', lx + 4, sy, 11, GUIDE, 'left', 700);
k.restore();
fcMark(k, true, '时间区和图标区留空', '主体放在中下部', 6, 96, pZ);
}
if (pC > 0.01) {
k.save(); k.globalAlpha = pC;
const r2 = fcPhone(k, 450, 86, 136, (D, kk) => { wpScene(D, 45, 74, 52); wpLock(D, kk, 1, 1); });
fcMark(k, false, '主体被时间压住', '', 450 - 56, r2.y + r2.h + 18, 1);
k.restore();
}
});
const LV = { x: 76, y: 20, w: 300, h: 169 }, LV_SRC = { x: 0, y: 0, w: 300, h: 169 };
const LV_T = { show: [0.3, 0.7], dim: [1.0, 1.8], host: [2.0, 2.6], info: [2.8, 3.3] };
const LV_DARK = 0.34, LV_BLUR = 2.4;
const LV_HOST = { x: 150, y: 74, R: 24 };
const LV_LIST = [['背景压暗、虚化一档', 'dim'], ['主播和商品进中间空位', 'host'], ['两侧肩高放品牌信息', 'info']];
const LV_BOOK = ['#7FA6D6', '#E8B4A0', '#B6C9A0', '#F2D27A', '#C3B5E0'];
function lvRoom(D) {
D.rect(0, 0, 300, 169, '#EDE5DA');
D.rect(112, 18, 76, 58, '#F8F4EC'); D.frame(112, 18, 76, 58, 3, '#D8CBB8'); D.rect(149, 18, 2, 58, '#D8CBB8');
[[14, 30], [14, 66], [14, 102], [214, 30], [214, 66], [214, 102]].forEach(([x, y], i) => {
D.rect(x, y + 22, 72, 4, '#B89C78');
for (let j = 0; j < 6; j++) { const d = (j * 5 + i) % 6; D.rect(x + 4 + j * 11, y + 4 + d, 8, 18 - d, LV_BOOK[(i + j) % 5]); }
});
D.rect(98, 118, 12, 26, '#C79A6B'); D.circ(104, 108, 14, '#7FAF7A'); D.circ(96, 98, 9, '#8FBF88');
D.rect(0, 144, 300, 25, '#C9B79F');
}
CELLS[53] = cell((k, u) => {
k.fillStyle = '#FFFFFF'; k.fillRect(0, 0, CW, CH);
const pS = fcK(u, ...LV_T.show), pD = fcK(u, ...LV_T.dim), pH = fcK(u, ...LV_T.host), pI = fcK(u, ...LV_T.info);
k.save(); k.globalAlpha = pS;
fcPic(k, LV, LV_SRC, (D, kk) => {
const m = kk.getTransform(), sc = Math.hypot(m.a, m.b);
kk.save(); if (pD > 0.01) kk.filter = `blur(${(LV_BLUR * pD * sc).toFixed(2)}px)`; lvRoom(D); kk.restore();
D.rect(0, 0, 300, 169, `rgba(20,16,12,${(LV_DARK * pD).toFixed(3)})`);
if (pH > 0.01) {
bust(kk, LV_HOST.x, LV_HOST.y + (1 - pH) * 110, LV_HOST.R, '#2E3950');
kk.save(); kk.globalAlpha *= pH; D.rr(202, 120, 28, 24, 3, FC_BLUE); D.rr(208, 113, 16, 7, 2, '#22252B'); kk.restore();
}
if (pI > 0.01) {
kk.save(); kk.globalAlpha *= pI;
[14, 216].forEach(x => { D.rr(x, 98, 70, 36, 5, 'rgba(255,255,255,.92)'); D.rect(x + 6, 104, 4, 24, FC_BLUE); D.rr(x + 14, 106, 44, 6, 2, '#5A5A60'); D.rr(x + 14, 118, 32, 5, 2, '#B0B0B5'); });
kk.restore();
}
});
k.restore();
LV_LIST.forEach(([s, key], i) => {
const p = { dim: pD, host: pH, info: pI }[key], y = 70 + i * 34, x = LV.x + LV.w + 16;
k.save(); k.globalAlpha = Math.max(0.3 * pS, p);
k.fillStyle = p > 0.5 ? FC_BLUE : '#CFCECB'; k.beginPath(); k.arc(x, y, 4, 0, TAU); k.fill();
fcText(k, s, x + 10, y, 10.5, p > 0.5 ? FC_INK : FC_SUB, 'left', 600); k.restore();
});
});
const CI_P = { x: 150, y: 96, R: 30 }, CI_WIN = { x: 238, y: 30, w: 114, h: 120 }, CI_BAR = 22;
const CI_BLD = [[6, 40, 58, 72], [72, 22, 46, 90], [124, 54, 40, 58], [360, 40, 40, 74]];
const CI_LAMP = [[40, 74], [118, 66], [210, 70], [376, 62]];
CELLS[54] = mdCell('电影感', ['宽画幅黑边', '有来源的窗光', '浅景深', '青橙调色'], (k, u, [pL, pW, pD, pG], D) => {
const night = pW, c = (a, b) => mixc(a, b, night);
D.rect(0, 0, MD_W, CH, c('#D3D6DB', '#1E2330'));
k.save(); mdBlur(k, 3.4 * pD);
CI_BLD.forEach(([x, y, w, h]) => D.rect(x, y, w, h, c('#B8BCC4', '#2C3342')));
D.rect(0, 130, MD_W, 78, c('#BFC2C8', '#262B37'));
CI_LAMP.forEach(([x, y]) => { D.rect(x - 1.2, y, 2.4, 130 - y, c('#9FA3AA', '#3A4152')); D.circ(x, y, 3.2, c('#C9CCD1', '#FFD38A')); });
const W = CI_WIN;
D.rect(W.x, W.y, W.w, W.h, c('#D9DCE0', '#FFC46B'));
D.frame(W.x, W.y, W.w, W.h, 4, c('#9FA3AA', '#5A3B1E')); D.rect(W.x + W.w / 2 - 1.5, W.y, 3, W.h, c('#9FA3AA', '#5A3B1E'));
k.restore();
if (pD * night > 0.01) {
k.save(); k.globalCompositeOperation = 'lighter';
CI_LAMP.forEach(([x, y], i) => { k.fillStyle = `rgba(255,200,120,${(0.22 * pD * night).toFixed(3)})`; k.beginPath(); k.arc(x, y, 5 + 9 * pD + (i % 2) * 3, 0, TAU); k.fill(); });
k.restore();
}
if (pW > 0.01) {
k.save(); k.globalCompositeOperation = 'lighter'; k.fillStyle = `rgba(255,170,80,${(0.22 * pW).toFixed(3)})`;
k.beginPath(); k.moveTo(W.x, W.y + W.h); k.lineTo(W.x + W.w, W.y + W.h); k.lineTo(W.x + 40, CH); k.lineTo(W.x - 130, CH); k.closePath(); k.fill(); k.restore();
}
const body = c('#4D5A75', '#151923');
bust(k, CI_P.x, CI_P.y, CI_P.R, body, kk => {
if (pW < 0.01) return;
kk.globalAlpha = pW; headShade(kk, CI_P.x, CI_P.y, CI_P.R, 0.95, 1, '#E89A4E');
kk.fillStyle = '#C97C3A'; kk.fillRect(CI_P.x + 1.2 * CI_P.R, CI_P.y + CI_P.R, CI_P.R, CH);
});
if (pG > 0.01) {
k.save(); k.globalCompositeOperation = 'multiply'; k.fillStyle = mixc('#FFFFFF', '#5FB4BE', pG); k.fillRect(0, 0, MD_W, CH);
k.globalCompositeOperation = 'screen'; const g = k.createRadialGradient(295, 90, 10, 295, 90, 170);
g.addColorStop(0, `rgba(255,140,40,${(0.4 * pG).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,40,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
k.restore();
}
const bh = CI_BAR * pL; D.rect(0, 0, MD_W, bh, '#000000'); D.rect(0, CH - bh, MD_W, bh, '#000000');
});
const HE_STRIPE = ['#F2B5C4', '#9ED0E6', '#F7D774', '#B8E0A8'], HE_MUTE = '#E4DFD8';
const HE_FROM = { x: 196, y: 176, s: 1 }, HE_TO = { x: 262, y: 168, s: 0.68 };
function heBottle(D, k, cx, by, s, col, cap, pM) {
const w = 64 * s, h = 82 * s;
D.rr(cx - w / 2, by - h, w, h, 10 * s, col);
D.rect(cx - 9 * s, by - h - 10 * s, 18 * s, 11 * s, mixc(col, '#FFFFFF', 0.3));
D.rr(cx - 15 * s, by - h - 34 * s, 30 * s, 25 * s, 4 * s, cap);
D.rr(cx - w / 2 + 12 * s, by - h * 0.62, w - 24 * s, h * 0.3, 2 * s, mixc(col, '#FFFFFF', 0.55));
if (pM < 0.01) return;
k.save(); k.globalAlpha *= pM;
D.rect(cx - w / 2 + 2 * s, by - h * 0.86, w - 4 * s, 2 * s, 'rgba(255,255,255,.7)');
D.rr(cx - w / 2 + 6 * s, by - h + 8 * s, 5 * s, h - 18 * s, 3 * s, 'rgba(255,255,255,.75)');
for (let i = 0; i < 6; i++) D.rect(cx - 13 * s + i * 5 * s, by - h - 32 * s, 1.4 * s, 21 * s, 'rgba(255,255,255,.35)');
k.restore();
}
CELLS[55] = mdCell('高级感', ['减到两三个低饱和色', '主体缩小留白', '一侧大面积柔光', '材质细节'], (k, u, [pC, pS, pL, pM], D) => {
HE_STRIPE.forEach((c, i) => D.rect(i * MD_W / 4, 0, MD_W / 4 + 1, 150, mixc(c, HE_MUTE, pC)));
D.rect(0, 150, MD_W, 58, mixc('#E8A87C', '#D6CFC5', pC));
k.save(); k.globalAlpha = 1 - pS;
[[70, 128, '#E85D75'], [92, 120, '#F2C94C'], [80, 108, '#7FB3E0'], [320, 132, '#E85D75'], [338, 122, '#9B7BE0']].forEach(([x, y, c]) => D.circ(x, y, 11, mixc(c, '#BDB4A8', pC)));
D.rect(60, 140, 300, 8, mixc('#E85D75', '#BDB4A8', pC));
k.restore();
const x = lerp(HE_FROM.x, HE_TO.x, pS), y = lerp(HE_FROM.y, HE_TO.y, pS), s = lerp(HE_FROM.s, HE_TO.s, pS);
if (pL > 0.01) { k.save(); mdBlur(k, 6); k.globalAlpha = 0.35 * pL; D.poly([[x, y], [x + 120 * s, y - 8 * s], [x + 140 * s, y + 6 * s], [x, y + 6 * s]], '#6E655A'); k.restore(); }
heBottle(D, k, x, y, s, mixc('#E85D75', '#C9B8A3', pC), mixc('#F2C94C', '#8C857C', pC), pM);
if (pL > 0.01) {
k.save(); k.globalCompositeOperation = 'screen'; const g = k.createRadialGradient(-60, 60, 20, -60, 60, 360);
g.addColorStop(0, `rgba(255,255,255,${(0.5 * pL).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
k.globalCompositeOperation = 'multiply'; const g2 = k.createLinearGradient(0, 0, MD_W, 0);
g2.addColorStop(0.45, 'rgba(255,255,255,1)'); g2.addColorStop(1, mixc('#FFFFFF', '#B9B0A6', pL)); k.fillStyle = g2; k.fillRect(0, 0, MD_W, CH);
k.restore();
}
});
const AT_TREE = [[20, 16], [62, 10], [104, 7], [146, 5], [250, 5], [288, 7], [326, 10], [366, 16]];
const AT_SUN = [196, 64];
CELLS[56] = mdCell('氛围感', ['空气里加雾', '逆光照亮雾', '冷色只留一点暖', '暗部沉下去'], (k, u, [pF, pB, pC, pD], D) => {
const T = u / CYC * TAU;
D.rect(0, 0, MD_W, CH, '#DDE4D8'); D.rect(0, 118, MD_W, 90, '#B9C7A6');
D.poly([[176, 118], [216, 118], [300, CH], [92, CH]], '#D8CDB4');
AT_TREE.forEach(([x, w]) => { D.rect(x - w / 2, 0, w, 124 + w, mixc('#5E6B52', '#E6EAE4', pF * (1 - w / 18) * 0.8)); });
figure(D, 196, 150, 38, '#3D4656');
if (pF > 0.01) {
const g = k.createLinearGradient(0, 0, 0, CH);
g.addColorStop(0, `rgba(236,240,236,${(0.25 * pF).toFixed(3)})`); g.addColorStop(0.55, `rgba(236,240,236,${(0.7 * pF).toFixed(3)})`); g.addColorStop(1, `rgba(236,240,236,${(0.2 * pF).toFixed(3)})`);
k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
}
if (pB > 0.01) {
k.save(); k.globalCompositeOperation = 'lighter';
for (let i = 0; i < 6; i++) {
const a = -1.05 + i * 0.42 + 0.03 * Math.sin(T + i), L = 260;
k.fillStyle = `rgba(255,236,200,${(0.13 * pB * pF + 0.05 * pB).toFixed(3)})`;
k.beginPath(); k.moveTo(AT_SUN[0], AT_SUN[1]); k.lineTo(AT_SUN[0] + Math.sin(a - 0.07) * L, AT_SUN[1] + Math.cos(a - 0.07) * L); k.lineTo(AT_SUN[0] + Math.sin(a + 0.07) * L, AT_SUN[1] + Math.cos(a + 0.07) * L); k.closePath(); k.fill();
}
const g = k.createRadialGradient(AT_SUN[0], AT_SUN[1], 2, AT_SUN[0], AT_SUN[1], 40);
g.addColorStop(0, `rgba(255,240,210,${(0.55 * pB).toFixed(3)})`); g.addColorStop(1, 'rgba(255,240,210,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
k.restore();
}
if (pC > 0.01) {
k.save(); k.globalCompositeOperation = 'multiply'; k.fillStyle = mixc('#FFFFFF', '#8FB0CF', pC); k.fillRect(0, 0, MD_W, CH);
k.globalCompositeOperation = 'screen'; const g = k.createRadialGradient(AT_SUN[0], AT_SUN[1], 2, AT_SUN[0], AT_SUN[1], 46);
g.addColorStop(0, `rgba(255,190,110,${(0.8 * pC).toFixed(3)})`); g.addColorStop(1, 'rgba(255,190,110,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
k.restore();
}
if (pD > 0.01) {
const g = k.createRadialGradient(196, 90, 50, 196, 90, 260);
g.addColorStop(0, 'rgba(10,20,32,0)'); g.addColorStop(1, `rgba(10,20,32,${(0.7 * pD).toFixed(3)})`); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
}
});
const LO_P = [214, 140], LO_LAMP = [214, 46];
CELLS[57] = mdCell('孤独感', ['拉成大远景', '一盏灯只照到他', '蓝灰夜色', '镜头极慢拉远'], (k, u, [pW, pL, pN, pS], D) => {
const c = (a, b) => mixc(a, b, pN), s = lerp(2.6, 1, pW) * (1 - 0.12 * pS * mdSlow(u, 3));
D.rect(0, 0, MD_W, CH, c('#E3E5E8', '#202838'));
k.save(); k.translate(196, 118); k.scale(s, s); k.translate(-LO_P[0], -LO_P[1] + 22);
D.rect(-200, 12, 800, 14, c('#B9BDC4', '#2C3548'));
for (let x = -180; x < 600; x += 92) D.rect(x, 26, 6, 114, c('#C6C9CF', '#323B50'));
D.rect(-200, 140, 800, 12, c('#CFD2D7', '#3A4459')); D.rect(-200, 140, 800, 3, c('#F2D27A', '#8A7A45'));
D.rect(-200, 152, 800, 80, c('#9EA3AB', '#171D2A'));
for (let x = -200; x < 600; x += 18) D.rect(x, 168, 10, 4, c('#8A8F98', '#1F2636'));
D.rr(110, 126, 40, 5, 2, c('#A9ADB4', '#2B3346')); D.rect(114, 131, 3, 9, c('#A9ADB4', '#2B3346')); D.rect(143, 131, 3, 9, c('#A9ADB4', '#2B3346'));
D.rect(LO_LAMP[0] - 1, 26, 2, LO_LAMP[1] - 26, c('#9FA3AA', '#3A4152')); D.rr(LO_LAMP[0] - 8, LO_LAMP[1] - 2, 16, 5, 2, c('#9FA3AA', '#3A4152'));
figure(D, LO_P[0], LO_P[1], 30, c('#4D5A75', '#0F141F'));
if (pL > 0.01) {
D.rect(-400, -200, 1200, 600, `rgba(8,10,18,${(0.45 * pL).toFixed(3)})`);
k.save(); k.globalCompositeOperation = 'lighter';
const g = k.createLinearGradient(0, LO_LAMP[1], 0, LO_P[1] + 6);
g.addColorStop(0, `rgba(255,214,150,${(0.5 * pL).toFixed(3)})`); g.addColorStop(1, `rgba(255,214,150,${(0.12 * pL).toFixed(3)})`);
k.fillStyle = g; k.beginPath(); k.moveTo(LO_LAMP[0] - 6, LO_LAMP[1] + 3); k.lineTo(LO_LAMP[0] + 6, LO_LAMP[1] + 3); k.lineTo(LO_LAMP[0] + 34, LO_P[1] + 6); k.lineTo(LO_LAMP[0] - 34, LO_P[1] + 6); k.closePath(); k.fill();
k.fillStyle = `rgba(255,230,180,${(0.9 * pL).toFixed(3)})`; k.beginPath(); k.ellipse(LO_P[0], LO_P[1] + 4, 30, 4, 0, 0, TAU); k.fill();
k.restore();
}
k.restore();
});
const AL_DESK = { x: 60, y: 132, w: 290 }, AL_MON = { x: 152, y: 64, w: 106, h: 62 }, AL_LAMP = { x: 306, y: 74 };
CELLS[58] = mdCell('氛围灯', ['主灯关掉', '灯带亮起', '台灯暖光', '屏幕冷光'], (k, u, [pO, pS, pL, pM], D) => {
D.rect(0, 0, MD_W, CH, '#ECE8E2'); D.rect(0, 160, MD_W, 48, '#D6D0C6');
D.rect(0, 120, 46, 88, '#C9D3E2'); D.rect(0, 112, 50, 12, '#E8ECF2');
D.rect(84, 30, 40, 52, '#D8C6E8'); D.rect(270, 24, 70, 6, '#BFB4A6');
D.rect(AL_DESK.x, AL_DESK.y, AL_DESK.w, 8, '#B89C78'); D.rect(AL_DESK.x + 10, AL_DESK.y + 8, 6, 60, '#A88C68'); D.rect(AL_DESK.x + AL_DESK.w - 16, AL_DESK.y + 8, 6, 60, '#A88C68');
const M = AL_MON; D.rr(M.x, M.y, M.w, M.h, 4, '#3A3D45'); D.rect(M.x + 4, M.y + 4, M.w - 8, M.h - 8, '#6E7380'); D.rect(M.x + M.w / 2 - 4, M.y + M.h, 8, 8, '#3A3D45');
D.rr(150, 126, 80, 5, 2, '#5A5E68');
const L = AL_LAMP; D.line([[L.x + 18, AL_DESK.y], [L.x + 10, L.y + 28], [L.x, L.y + 6]], 3, '#4A4D55'); D.poly([[L.x - 18, L.y + 10], [L.x + 4, L.y - 6], [L.x + 14, L.y + 6], [L.x - 6, L.y + 22]], '#4A4D55');
D.rect(0, 0, MD_W, CH, `rgba(16,18,30,${(0.72 * pO).toFixed(3)})`);
k.save(); k.globalCompositeOperation = 'lighter';
if (pS > 0.01) {
D.rect(0, 14, MD_W, 3, mixc('#000000', '#B69CFF', pS));
const g = k.createLinearGradient(0, 16, 0, 120); g.addColorStop(0, `rgba(140,110,255,${(0.42 * pS).toFixed(3)})`); g.addColorStop(1, 'rgba(140,110,255,0)');
k.fillStyle = g; k.fillRect(0, 16, MD_W, 104);
}
if (pL > 0.01) {
const g = k.createRadialGradient(L.x - 10, AL_DESK.y, 4, L.x - 10, AL_DESK.y, 80); g.addColorStop(0, `rgba(255,180,90,${(0.75 * pL).toFixed(3)})`); g.addColorStop(1, 'rgba(255,180,90,0)');
k.fillStyle = g; k.beginPath(); k.moveTo(L.x - 12, L.y + 18); k.lineTo(L.x + 6, L.y + 8); k.lineTo(L.x + 50, AL_DESK.y + 4); k.lineTo(L.x - 80, AL_DESK.y + 4); k.closePath(); k.fill();
k.fillStyle = `rgba(255,220,160,${pL.toFixed(3)})`; k.beginPath(); k.arc(L.x - 4, L.y + 15, 3.5, 0, TAU); k.fill();
}
if (pM > 0.01) {
k.fillStyle = `rgba(120,190,255,${(0.85 * pM).toFixed(3)})`; k.fillRect(M.x + 4, M.y + 4, M.w - 8, M.h - 8);
const g = k.createRadialGradient(M.x + M.w / 2, M.y + M.h / 2, 20, M.x + M.w / 2, M.y + M.h / 2, 120); g.addColorStop(0, `rgba(90,160,255,${(0.35 * pM).toFixed(3)})`); g.addColorStop(1, 'rgba(90,160,255,0)');
k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
}
k.restore();
});
const TX_C = { x: 196, y: 150, w: 64, h: 66 }, TX_ZOOM = 2.3;
const TX_DOTS = () => once('txDots', () => { const r = rng(60), o = []; for (let i = 0; i < 90; i++) o.push([r() * TX_C.w, r() * TX_C.h, 0.35 + r() * 0.5]); return o; });
function txBody(k) { const C = TX_C; k.beginPath(); k.moveTo(C.x - C.w / 2, C.y - C.h); k.lineTo(C.x + C.w / 2, C.y - C.h); k.lineTo(C.x + C.w / 2 - 6, C.y - 4); k.quadraticCurveTo(C.x + C.w / 2 - 7, C.y, C.x + C.w / 2 - 12, C.y); k.lineTo(C.x - C.w / 2 + 12, C.y); k.quadraticCurveTo(C.x - C.w / 2 + 7, C.y, C.x - C.w / 2 + 6, C.y - 4); k.closePath(); }
CELLS[59] = mdCell('质感', ['推到特写', '低角度侧光显凹凸', '柔和高光', '一点划痕'], (k, u, [pZ, pL, pH, pS], D) => {
const C = TX_C, s = lerp(1, TX_ZOOM, pZ);
D.rect(0, 0, MD_W, CH, '#EEEAE4');
k.save(); k.translate(196, lerp(C.y - C.h / 2, 112, pZ)); k.scale(s, s); k.translate(-C.x, -(C.y - C.h / 2));
D.rect(-200, C.y, 800, 200, '#DCD5CB');
if (pL > 0.01) { k.save(); k.globalAlpha = 0.35 * pL; D.poly([[C.x, C.y - 2], [C.x + 120, C.y + 4], [C.x + 110, C.y + 12], [C.x - 20, C.y + 2]], '#8F857A'); k.restore(); }
k.strokeStyle = '#B9A893'; k.lineWidth = 7; k.beginPath(); k.ellipse(C.x + C.w / 2 + 4, C.y - C.h / 2, 12, 18, 0, -1.4, 1.4); k.stroke();
k.save(); txBody(k); k.fillStyle = '#C8B8A6'; k.fill(); k.clip();
if (pL > 0.01) {
const g = k.createLinearGradient(C.x - C.w / 2, 0, C.x + C.w / 2, 0); g.addColorStop(0, `rgba(255,248,236,${(0.45 * pL).toFixed(3)})`); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(70,55,40,${(0.45 * pL).toFixed(3)})`);
k.fillStyle = g; k.fillRect(C.x - C.w / 2, C.y - C.h, C.w, C.h);
TX_DOTS().forEach(([x, y, r]) => { const X = C.x - C.w / 2 + x, Y = C.y - C.h + y;
k.fillStyle = `rgba(90,70,50,${(0.4 * pL).toFixed(3)})`; k.beginPath(); k.arc(X + r * 0.7, Y + r * 0.3, r, 0, TAU); k.fill();
k.fillStyle = `rgba(255,250,240,${(0.45 * pL).toFixed(3)})`; k.beginPath(); k.arc(X - r * 0.4, Y - r * 0.2, r * 0.7, 0, TAU); k.fill(); });
}
if (pH > 0.01) { k.save(); mdBlur(k, 2); k.fillStyle = `rgba(255,255,255,${(0.55 * pH).toFixed(3)})`; k.beginPath(); k.ellipse(C.x - C.w / 2 + 14, C.y - C.h / 2, 5, C.h * 0.36, 0, 0, TAU); k.fill(); k.restore(); }
if (pS > 0.01) {
k.lineWidth = 0.6; k.lineCap = 'round';
[[[18, 20], [30, 26]], [[36, 40], [44, 36]], [[24, 48], [27, 56]]].forEach(([[a, b], [c2, d]]) => {
k.strokeStyle = `rgba(80,62,45,${(0.7 * pS).toFixed(3)})`; k.beginPath(); k.moveTo(C.x - C.w / 2 + a, C.y - C.h + b); k.lineTo(C.x - C.w / 2 + c2, C.y - C.h + d); k.stroke();
k.strokeStyle = `rgba(255,255,255,${(0.6 * pS).toFixed(3)})`; k.beginPath(); k.moveTo(C.x - C.w / 2 + a, C.y - C.h + b - 0.6); k.lineTo(C.x - C.w / 2 + c2, C.y - C.h + d - 0.6); k.stroke();
});
}
k.restore();
D.rect(C.x - C.w / 2 - 2, C.y - C.h - 3, C.w + 4, 4, '#D9CCBC');
k.restore();
});
const DR_P = { x: 196, y: 92, R: 24 }, DR_SUN = [236, 60];
const DR_FLOW = () => once('drFlow', () => { const r = rng(61), o = []; for (let i = 0; i < 46; i++) o.push([r() * MD_W, 128 + r() * 70, 4 + r() * 5, i % 3]); return o; });
const DR_FG = [[34, 186, 30], [96, 200, 22], [318, 190, 28], [372, 176, 20]];
const DR_COL = [['#E85D75', '#F6B6D0'], ['#F2C94C', '#FFF1D6'], ['#7FB3E0', '#C9B6F0']];
CELLS[60] = mdCell('梦幻感', ['逆光轮廓', '高光晕开', '前景花虚化', '粉紫奶白配色'], (k, u, [pR, pG, pF, pC], D) => {
const T = u / CYC * TAU, c = (a, b) => mixc(a, b, pC);
D.rect(0, 0, MD_W, CH, c(mixc('#BFD9EE', '#F4D9B0', pR), mixc('#F3DDEB', '#FFF4F0', pR)));
D.rect(0, 120, MD_W, 88, c('#8DBF6E', '#D9C8E4'));
if (pR > 0.01) sun(D, DR_SUN[0], DR_SUN[1], 14, { sun: c('#FFE7A8', '#FFF6EE'), glow: c('#FFE7A8', '#FFE4F0') }, pR);
DR_FLOW().forEach(([x, y, r, j]) => D.circ(x, y, r, c(DR_COL[j][0], DR_COL[j][1])));
bust(k, DR_P.x, DR_P.y, DR_P.R, c(mixc('#4D5A75', '#3A3550', pR), '#8C7A9E'));
if (pR > 0.01) {
k.save(); k.globalAlpha = pR; k.strokeStyle = c('#FFE9B0', '#FFF6F8'); k.lineWidth = 2.4;
k.beginPath(); k.arc(DR_P.x, DR_P.y, DR_P.R, -2.4, 0.6); k.stroke();
k.beginPath(); k.moveTo(DR_P.x + 1.44 * DR_P.R, DR_P.y + 1.4 * DR_P.R); k.lineTo(DR_P.x + 1.94 * DR_P.R, DR_P.y + 1.8 * DR_P.R); k.stroke(); k.restore();
}
if (pG > 0.01) {
k.save(); k.globalCompositeOperation = 'screen';
const g = k.createRadialGradient(DR_SUN[0], DR_SUN[1], 6, DR_SUN[0], DR_SUN[1], 170);
g.addColorStop(0, `rgba(255,248,236,${(0.75 * pG).toFixed(3)})`); g.addColorStop(1, 'rgba(255,248,236,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
for (let i = 0; i < 9; i++) { const a = 0.5 + 0.5 * Math.sin(T * 2 + i * 1.7); k.fillStyle = `rgba(255,255,255,${(0.6 * a * pG).toFixed(3)})`; k.beginPath(); k.arc(40 + i * 40, 70 + (i % 3) * 22, 3 + (i % 2) * 2, 0, TAU); k.fill(); }
k.restore();
}
k.save(); mdBlur(k, 7 * pF);
DR_FG.forEach(([x, y, r], i) => { const j = i % 3; D.circ(x, y, r * lerp(0.5, 1, pF), c(DR_COL[j][0], DR_COL[j][1])); });
k.restore();
});
return { width: 539, height: 208, cycle: 5, cells: CELLS, fonts: [] };
});
