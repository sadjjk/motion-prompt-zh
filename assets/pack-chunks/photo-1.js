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
const CL_MESS = [[70, 108, 26, 14, '#E85D75'], [104, 112, 18, 10, '#F2C94C'], [140, 100, 10, 22, '#7FB3E0'], [276, 106, 30, 16, '#9B7BE0'], [312, 114, 16, 8, '#6FCF97'], [336, 98, 12, 24, '#F2994A'], [196, 126, 22, 5, '#56CCF2']];
const CL_WALL = [[40, 24, 40, 30, '#F2C94C'], [96, 18, 28, 40, '#E85D75'], [290, 22, 50, 26, '#7FB3E0'], [350, 30, 22, 22, '#6FCF97']];
const CL_SPOT = [[90, 60, 28, '#FFD27A'], [320, 70, 34, '#9CD3FF'], [210, 40, 22, '#FFB0C8']];
CELLS[61] = mdCell('干净', ['删杂物只留两三样', '背景退后', '统一柔光', '统一冷暖'], (k, u, [pM, pB, pL, pT], D) => {
const unify = a => mixc(a, '#EEF0F2', pT * 0.5);
D.rect(0, 0, MD_W, CH, unify(mixc('#E9DCCB', '#F5F4F1', pB)));
k.save(); k.globalAlpha = 1 - pB; CL_WALL.forEach(([x, y, w, h, c]) => D.rect(x, y, w, h, c)); k.restore();
D.rect(30, 124, 332, 8, unify('#C9AE8A')); D.rect(0, 132, MD_W, 76, unify(mixc('#D8CBB8', '#E9E6E0', pB)));
D.rr(168, 92, 68, 32, 3, unify('#9AA0AA')); D.rect(160, 122, 84, 3, unify('#7E848E'));
D.rr(254, 104, 16, 20, 3, unify('#FFFFFF')); D.rect(116, 108, 14, 16, unify('#C79A6B')); D.circ(123, 100, 11, unify('#7FAF7A'));
k.save(); k.globalAlpha = 1 - pM; CL_MESS.forEach(([x, y, w, h, c]) => D.rr(x, y, w, h, 2, c)); k.restore();
k.save(); k.globalAlpha = 0.55 * (1 - pL);
CL_SPOT.forEach(([x, y, r, c]) => { const g = k.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); });
k.restore();
if (pL > 0.01) { k.save(); k.globalCompositeOperation = 'screen'; k.fillStyle = `rgba(255,255,255,${(0.18 * pL).toFixed(3)})`; k.fillRect(0, 0, MD_W, CH); k.restore(); }
});
const HL_CUP = { x: 214, y: 140 }, HL_WIN = { x: 40, y: 18, w: 128, h: 104 };
const HL_GRAIN = () => once('hlGrain', () => { const r = rng(63), o = []; for (let i = 0; i < 520; i++) o.push([r() * MD_W, r() * CH, r() < 0.5]); return o; });
CELLS[62] = mdCell('治愈感', ['低角度暖阳', '随手搭的毯子', '降对比加颗粒', '镜头极慢推进'], (k, u, [pS, pB, pG, pZ], D) => {
const z = 1 + 0.1 * pZ * mdSlow(u, 3), T = u / CYC * TAU, W = HL_WIN;
k.save(); k.translate(HL_CUP.x, HL_CUP.y - 30); k.scale(z, z); k.translate(-HL_CUP.x, -(HL_CUP.y - 30));
D.rect(0, 0, MD_W, CH, '#DCDDE0');
D.rect(W.x, W.y, W.w, W.h, mixc('#C9D3DE', '#FFE2B0', pS)); D.frame(W.x, W.y, W.w, W.h, 5, '#F4F2EE'); D.rect(W.x + W.w / 2 - 2, W.y, 4, W.h, '#F4F2EE');
D.rect(0, 140, MD_W, 68, '#C8BBA8');
if (pS > 0.01) {
k.save(); k.globalCompositeOperation = 'screen'; k.fillStyle = `rgba(255,190,110,${(0.5 * pS).toFixed(3)})`;
k.beginPath(); k.moveTo(W.x + 4, W.y + 6); k.lineTo(W.x + W.w - 4, W.y + 6); k.lineTo(330, 200); k.lineTo(150, 200); k.closePath(); k.fill(); k.restore();
k.save(); k.globalAlpha = 0.3 * pS; D.poly([[HL_CUP.x - 10, HL_CUP.y], [HL_CUP.x + 10, HL_CUP.y], [HL_CUP.x + 74, HL_CUP.y + 30], [HL_CUP.x + 56, HL_CUP.y + 30]], '#6E5A44'); k.restore();
}
if (pB > 0.01) {
k.save(); k.globalAlpha = pB; k.translate(-60 * (1 - pB), 0);
D.poly([[0, 150], [120, 140], [170, 168], [150, 208], [0, 208]], '#E6B8A2'); D.line([[10, 160], [130, 152], [160, 176]], 3, '#F3D6C6'); D.line([[0, 186], [150, 182]], 3, '#F3D6C6');
k.restore();
}
D.rr(HL_CUP.x - 13, HL_CUP.y - 26, 26, 26, 4, '#F6F1E8'); D.rect(HL_CUP.x - 13, HL_CUP.y - 26, 26, 4, '#C98F4E');
k.strokeStyle = '#F6F1E8'; k.lineWidth = 3; k.beginPath(); k.arc(HL_CUP.x + 15, HL_CUP.y - 14, 6, -1.2, 1.2); k.stroke();
k.strokeStyle = 'rgba(255,255,255,.6)'; k.lineWidth = 1.6; k.lineCap = 'round';
for (let j = 0; j < 2; j++) { k.beginPath(); for (let s = 0; s <= 10; s++) { const y = HL_CUP.y - 30 - s * 2.4; k[s ? 'lineTo' : 'moveTo'](HL_CUP.x - 4 + j * 8 + 2.5 * Math.sin(s * 0.7 + T + j * 2), y); } k.stroke(); }
k.restore();
if (pG > 0.01) {
k.save(); k.fillStyle = `rgba(250,238,222,${(0.28 * pG).toFixed(3)})`; k.fillRect(0, 0, MD_W, CH);
const off = Math.floor(u * 12) * 7;
HL_GRAIN().forEach(([x, y, w]) => { k.fillStyle = w ? `rgba(255,255,255,${(0.35 * pG).toFixed(3)})` : `rgba(60,40,20,${(0.22 * pG).toFixed(3)})`; k.fillRect((x + off) % MD_W, y, 1.2, 1.2); });
k.restore();
}
});
const JP_HZ = 104, JP_RIDE = { x: 196, y: 150 };
function jpBike(D, k, x, y, col, T) {
k.strokeStyle = col; k.lineWidth = 2.4;
[x - 22, x + 22].forEach(cx => { k.beginPath(); k.arc(cx, y, 13, 0, TAU); k.stroke(); });
k.beginPath(); k.moveTo(x - 22, y); k.lineTo(x - 4, y - 18); k.lineTo(x + 14, y - 18); k.lineTo(x + 22, y); k.moveTo(x - 4, y - 18); k.lineTo(x + 2, y); k.lineTo(x - 22, y); k.stroke();
const a = T * 2, px = x + 2 + 6 * Math.cos(a), py = y + 6 * Math.sin(a);
D.line([[x - 2, y - 24], [px, py]], 4, col); D.line([[x - 2, y - 24], [x + 2 - 3.6 * Math.cos(a), y - 4]], 4, col);
D.line([[x - 2, y - 24], [x + 8, y - 46]], 7, col); D.line([[x + 8, y - 44], [x + 16, y - 22]], 3.4, col);
D.circ(x + 10, y - 54, 7, col);
}
CELLS[63] = mdCell('日系', ['提亮暗部不压黑', '逆光发亮边缘', '偏青绿', '降低对比'], (k, u, [pE, pR, pT, pC], D) => {
const T = u / CYC * TAU;
D.rect(0, 0, MD_W, JP_HZ, '#7FA9CF'); D.rect(0, JP_HZ, MD_W, 30, '#2F6E9A'); D.rect(0, JP_HZ + 30, MD_W, 74, '#5E5A55');
D.rect(0, JP_HZ + 28, MD_W, 4, '#3E3B37');
for (let x = -46; x < MD_W; x += 46) D.rect(x + (u * 46) % 46, JP_HZ + 50, 22, 3, '#8C8780');
jpBike(D, k, JP_RIDE.x, JP_RIDE.y, '#1E2430', T);
if (pE > 0.01) {
k.save(); k.globalCompositeOperation = 'screen'; k.fillStyle = mixc('#000000', '#8E9AA6', pE); k.fillRect(0, 0, MD_W, CH); k.restore();
}
if (pR > 0.01) {
k.save(); k.globalCompositeOperation = 'screen';
const g = k.createRadialGradient(270, 40, 4, 270, 40, 200); g.addColorStop(0, `rgba(255,250,235,${(0.8 * pR).toFixed(3)})`); g.addColorStop(1, 'rgba(255,250,235,0)'); k.fillStyle = g; k.fillRect(0, 0, MD_W, CH);
k.restore();
k.save(); k.globalAlpha = pR; k.translate(1.5, -1.5); jpBike(pen(k), k, JP_RIDE.x, JP_RIDE.y, '#FFF6DE', T); k.restore();
jpBike(D, k, JP_RIDE.x, JP_RIDE.y, mixc('#1E2430', '#58687A', pE), T);
}
if (pT > 0.01) { k.save(); k.globalCompositeOperation = 'multiply'; k.fillStyle = mixc('#FFFFFF', '#CDEBDF', pT); k.fillRect(0, 0, MD_W, CH); k.restore(); }
if (pC > 0.01) { k.save(); k.fillStyle = `rgba(246,250,248,${(0.3 * pC).toFixed(3)})`; k.fillRect(0, 0, MD_W, CH); k.restore(); }
});
const IP_P = { x: 166, y: 74, R: 26 }, IP_CUP = { x: 104, y: 118, w: 30, h: 36 }, IP_BOX = { x: 92, y: 106, w: 54, h: 60 };
const IP_LIGHT = [24, 24];
const IP_T = { box: [0.6, 1.1], paint: [1.4, 2.6], arrow: [2.9, 3.4] };
function ipScene(D, k) {
D.rect(0, 0, MD_W, CH, '#E9E4DC'); D.rect(0, 150, MD_W, 58, '#D3C9BA');
D.rect(260, 30, 90, 70, '#F6F2EA'); D.frame(260, 30, 90, 70, 4, '#C9BFAF');
sun(D, IP_LIGHT[0], IP_LIGHT[1], 9, BASE);
bust(k, IP_P.x, IP_P.y, IP_P.R, BASE.person, kk => headShade(kk, IP_P.x, IP_P.y, IP_P.R, 0.7, 1, BASE.shade));
D.line([[IP_P.x - 34, IP_P.y + 44], [IP_CUP.x + IP_CUP.w + 2, IP_CUP.y + 22]], 11, BASE.person);
}
function ipCup(D, k, glass) {
const C = IP_CUP, body = glass ? 'rgba(214,52,64,.82)' : '#F7F5F1';
D.rr(C.x, C.y, C.w, C.h, [3, 3, 7, 7], body);
k.strokeStyle = body; k.lineWidth = 4; k.beginPath(); k.arc(C.x + C.w + 4, C.y + C.h / 2, 7, -1.3, 1.3); k.stroke();
if (glass) {
D.rect(C.x + 3, C.y + 10, C.w - 6, 2, 'rgba(255,220,220,.8)'); D.rr(C.x + 4, C.y + 4, 4, C.h - 10, 2, 'rgba(255,255,255,.85)');
} else {
D.rr(C.x + 4, C.y + 5, 5, C.h - 12, 2.5, '#FFFFFF'); D.rect(C.x + C.w - 7, C.y + 3, 5, C.h - 6, 'rgba(0,0,0,.08)');
}
D.rr(C.x - 8, C.y + 14, 14, 16, 5, BASE.person);
}
CELLS[64] = mdCell('局部改图', ['框选「左手的杯子」', '框内重画材质和颜色', '光线一致'], (k, u, [pB, pP, pA], D) => {
ipScene(D, k); ipCup(D, k, false);
if (pP > 0.01) {
const B = IP_BOX; k.save(); k.beginPath(); k.rect(B.x, B.y, B.w * pP, B.h); k.clip();
ipScene(D, k); ipCup(D, k, true); k.restore();
}
if (pB > 0.01) {
const B = IP_BOX; k.save(); k.globalAlpha = pB; k.strokeStyle = FC_BLUE; k.lineWidth = 1.6; k.setLineDash([5, 4]); k.lineDashOffset = -u * 18;
k.strokeRect(B.x, B.y, B.w, B.h); k.setLineDash([]);
fcText(k, '只改框内', B.x + B.w / 2, B.y + B.h + 12, 10, FC_BLUE, 'center', 700); k.restore();
}
if (pA > 0.01) {
const x1 = IP_CUP.x + 6, y1 = IP_CUP.y + 8, a = Math.atan2(y1 - IP_LIGHT[1], x1 - IP_LIGHT[0]);
k.save(); k.globalAlpha = pA; k.strokeStyle = GUIDE; k.fillStyle = GUIDE; k.lineWidth = 1.8; k.setLineDash([4, 3]);
k.beginPath(); k.moveTo(IP_LIGHT[0] + 10, IP_LIGHT[1] + 10); k.lineTo(x1 - 4, y1 - 4); k.stroke(); k.setLineDash([]);
k.beginPath(); k.moveTo(x1 - 2, y1 - 2); k.lineTo(x1 - 2 - 8 * Math.cos(a - 0.4), y1 - 2 - 8 * Math.sin(a - 0.4)); k.lineTo(x1 - 2 - 8 * Math.cos(a + 0.4), y1 - 2 - 8 * Math.sin(a + 0.4)); k.closePath(); k.fill();
k.restore(); tag(k, '光线一致', 62, 70, pA);
}
}, u => { const r = mdR(u); return [IP_T.box, IP_T.paint, IP_T.arrow].map(([a, b]) => eIO(P(u, a, b)) * r); });
return { width: 539, height: 208, cycle: 5, cells: CELLS, fonts: [] };
});
