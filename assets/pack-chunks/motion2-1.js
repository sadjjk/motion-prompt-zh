MotionPrompt.chunk("motion2", function () {
const CW = 539, CH = 208;
const CYC = 4.7;
const C = {
navy: '#0F1A3D', navy2: '#1B2A5E', navy3: '#2A3D80', dim: '#7F90C4',
blue: '#3B7BFF', coral: '#FF6B5C', yel: '#FFC83D', mint: '#2EDBA8', white: '#FFFFFF', cream: '#FFF1D6'
};
const PAL = [C.blue, C.coral, C.yel, C.mint];
const JP = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans", sans-serif';
const DISP = '"Avenir Next", "Helvetica Neue", system-ui, sans-serif';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const P = (t, a, b) => clamp((t - a) / (b - a));
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eIOs = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3);
const eOut5 = x => 1 - Math.pow(1 - x, 5);
const eIn = x => x * x * x;
const smooth = x => x * x * (3 - 2 * x);
const mod = (a, n) => ((a % n) + n) % n;
const backOut = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const backIn = (x, s = 1.70158) => (s + 1) * x * x * x - s * x * x;
const spring = (t, w = 14, d = 7) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(w * t);
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(ctx, s, x, y, font, col, align = 'left', base = 'alphabetic', ls = '0px') {
ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = base; ctx.letterSpacing = ls; ctx.fillText(s, x, y); ctx.letterSpacing = '0px';
}
function tw(ctx, s, font, ls = '0px') { ctx.font = font; ctx.letterSpacing = ls; const w = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return w; }
function rand(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function mix(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`; }
function star(k, x, y, R, rot = 0, inner = 0.5, n = 5) { k.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * inner : R, a = rot - Math.PI / 2 + i * Math.PI / n; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? k.lineTo(px, py) : k.moveTo(px, py); } k.closePath(); }
function heartPath(k, s) { k.beginPath(); k.moveTo(0, s * 0.92); k.bezierCurveTo(-s * 1.75, -s * 0.12, -s * 0.85, -s * 1.2, 0, -s * 0.42); k.bezierCurveTo(s * 0.85, -s * 1.2, s * 1.75, -s * 0.12, 0, s * 0.92); k.closePath(); }
const snapU = u => mod(Math.round(u * 1e6) / 1e6, CYC);
function H01(n) { n = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
const TMP = mkCanvas(CW, CH), TK = TMP.getContext('2d');
function stage(k, col = C.navy) { k.fillStyle = col; k.fillRect(0, 0, CW, CH); }
function chars(k, s, font, ls = 0) { k.font = font; const ws = [...s].map(ch => k.measureText(ch).width + ls); const tot = ws.reduce((a, b) => a + b, 0) - ls; let x = -tot / 2; return [...s].map((ch, i) => { const o = { ch, x: x + (ws[i] - ls) / 2, w: ws[i] - ls }; x += ws[i]; return o; }); }
function pathLen(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; }
function ptAt(pts, cum, f) { const L = cum[cum.length - 1] * clamp(f); let i = 1; while (i < cum.length - 1 && cum[i] < L) i++; const t = (L - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; }
const CELLS = [];
const SUN = [112, 104], MOON = [CW - 112, 104];
function scrA(k, w, h) {
k.fillStyle = C.cream; k.fillRect(0, 0, w, h);
k.fillStyle = '#FFD9A8'; k.beginPath(); k.arc(SUN[0], SUN[1], 66, 0, 7); k.fill();
k.fillStyle = C.coral; k.beginPath(); k.arc(SUN[0], SUN[1], 44, 0, 7); k.fill();
txt(k, 'DAY', 214, h / 2 + 4, `800 96px ${DISP}`, C.navy, 'left', 'middle', '2px');
k.fillStyle = '#fff'; rr(k, 400, 34, 96, 26, 13); k.fill(); rr(k, 430, 20, 50, 26, 13); k.fill();
}
function scrB(k, w, h) {
k.fillStyle = '#16255A'; k.fillRect(0, 0, w, h);
k.fillStyle = '#fff';[[40, 30, 3], [150, 170, 2.5], [250, 24, 2.5], [330, 180, 3], [500, 30, 2.5], [20, 150, 2]].forEach(s => { k.beginPath(); k.arc(s[0], s[1], s[2], 0, 7); k.fill(); });
k.fillStyle = C.yel; k.beginPath(); k.arc(MOON[0], MOON[1], 46, 0, 7); k.fill();
k.fillStyle = '#16255A'; k.beginPath(); k.arc(MOON[0] + 22, MOON[1] - 14, 38, 0, 7); k.fill();
txt(k, 'NIGHT', 40, h / 2 + 4, `800 88px ${DISP}`, '#fff', 'left', 'middle', '1px');
}
function clipX(k, x0, x1, h) { k.beginPath(); k.rect(x0, 0, x1 - x0, h); k.clip(); }
function pnSea(k, x0, x1, h, t, label) {
const c = (x0 + x1) / 2; k.save(); clipX(k, x0, x1, h);
k.fillStyle = '#CFE0FF'; k.fillRect(x0, 0, x1 - x0, h);
k.fillStyle = C.yel; k.beginPath(); k.arc(c + 120, 54, 30, 0, 7); k.fill();
k.fillStyle = C.blue; k.fillRect(x0, 126, x1 - x0, h - 126);
const off = (t / CYC) * 200; k.strokeStyle = '#fff'; k.lineWidth = 6; k.lineCap = 'round';
for (let j = 0; j < 3; j++) { const y = 146 + j * 22; k.beginPath(); for (let x = x0 - 10; x <= x1 + 10; x += 6) { const yy = y + 4 * Math.sin((x + off * (j % 2 ? -1 : 1) + j * 30) * 2 * Math.PI / 100); x === x0 - 10 ? k.moveTo(x, yy) : k.lineTo(x, yy); } k.stroke(); }
const bx = c + 26 * Math.sin(2 * Math.PI * t / CYC) + (label ? 110 : 0), by = 124 + 3 * Math.sin(2 * Math.PI * 3 * t / CYC);
k.fillStyle = '#fff'; k.beginPath(); k.moveTo(bx, by - 62); k.lineTo(bx, by - 8); k.lineTo(bx + 42, by - 8); k.closePath(); k.fill();
k.fillStyle = C.coral; k.beginPath(); k.moveTo(bx - 40, by - 4); k.lineTo(bx + 50, by - 4); k.lineTo(bx + 36, by + 14); k.lineTo(bx - 28, by + 14); k.closePath(); k.fill();
if (label) txt(k, 'SEA', x0 + 30, 82, `800 76px ${DISP}`, C.navy, 'left', 'middle', '2px');
k.restore();
}
function pnMtn(k, x0, x1, h, t, label) {
const c = (x0 + x1) / 2; k.save(); clipX(k, x0, x1, h);
k.fillStyle = '#FFE1DA'; k.fillRect(x0, 0, x1 - x0, h);
k.fillStyle = C.yel; k.beginPath(); k.arc(c - 30, 112, 34, 0, 7); k.fill();
const tri = (a, px, py, b, col) => { k.fillStyle = col; k.beginPath(); k.moveTo(a, h); k.lineTo(px, py); k.lineTo(b, h); k.closePath(); k.fill(); };
const snow = (a, px, py, b, f) => { const L = lerp(px, a, f), R = lerp(px, b, f), y = lerp(py, h, f); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(px, py); k.lineTo(R, y); k.lineTo(lerp(px, R, 0.5), y + 10); k.lineTo(px, y - 2); k.lineTo(lerp(L, px, 0.5), y + 10); k.lineTo(L, y); k.closePath(); k.fill(); };
tri(c - 330, c - 230, 104, c - 110, C.mint);
tri(c - 110, c + 50, 30, c + 210, C.navy3); snow(c - 110, c + 50, 30, c + 210, 0.22);
tri(c + 80, c + 190, 86, c + 330, C.blue); snow(c + 80, c + 190, 86, c + 330, 0.2);
k.fillStyle = C.mint; k.fillRect(x0, h - 20, x1 - x0, 20);
if (label) txt(k, 'MOUNTAIN', x0 + 26, 54, `800 44px ${DISP}`, C.navy, 'left', 'middle', '1px');
k.restore();
}
const BLD = [[-250, 70, 116, 0], [-175, 62, 150, 1], [-108, 80, 96, 0], [-22, 64, 172, 1], [48, 92, 122, 0], [146, 58, 150, 1], [210, 80, 108, 0]];
function pnCity(k, x0, x1, h, t, label) {
const c = (x0 + x1) / 2; k.save(); clipX(k, x0, x1, h);
k.fillStyle = C.navy2; k.fillRect(x0, 0, x1 - x0, h);
k.fillStyle = '#fff'; k.beginPath(); k.arc(c + 150, 46, 22, 0, 7); k.fill();
const stp = Math.floor(t / (CYC / 8));
BLD.forEach(([dx, bw, bh, ci], bi) => {
const bx = c + dx, by = h - bh; k.fillStyle = ci ? C.blue : C.navy3; k.fillRect(bx, by, bw, bh);
let wi = 0; for (let y = by + 14; y < h - 16; y += 22) for (let x = bx + 10; x < bx + bw - 14; x += 18) { const on = H01(bi * 97 + wi * 13 + stp * 7) > 0.35; wi++; k.fillStyle = on ? C.yel : 'rgba(15,26,61,.45)'; k.fillRect(x, y, 9, 11); }
});
if (label) { k.fillStyle = 'rgba(15,26,61,.55)'; rr(k, x0 + 18, 28, 196, 70, 14); k.fill(); txt(k, 'CITY', x0 + 34, 64, `800 66px ${DISP}`, '#fff', 'left', 'middle', '2px'); }
k.restore();
}
function pnField(k, x0, x1, h, t, label) {
const c = (x0 + x1) / 2; k.save(); clipX(k, x0, x1, h);
k.fillStyle = '#DDF6EC'; k.fillRect(x0, 0, x1 - x0, h);
k.fillStyle = '#fff';[[-150, 40], [60, 30], [210, 52]].forEach(([dx, y]) => { const xx = c + dx + 14 * Math.sin(2 * Math.PI * t / CYC + dx); k.beginPath(); k.ellipse(xx, y, 34, 12, 0, 0, 7); k.ellipse(xx + 14, y - 8, 18, 12, 0, 0, 7); k.fill(); });
k.fillStyle = C.mint; k.beginPath(); k.moveTo(x0, h); k.lineTo(x0, 150); for (let x = x0; x <= x1; x += 10) k.lineTo(x, 150 + 8 * Math.sin((x - c) * 0.02)); k.lineTo(x1, h); k.closePath(); k.fill();
const mx = c + (label ? 120 : 0), my = 72;
k.fillStyle = '#fff'; k.beginPath(); k.moveTo(mx - 10, my); k.lineTo(mx + 10, my); k.lineTo(mx + 18, 160); k.lineTo(mx - 18, 160); k.closePath(); k.fill();
const ang = 2 * Math.PI * 2 * t / CYC + 0.3; k.fillStyle = C.coral;
for (let i = 0; i < 4; i++) { k.save(); k.translate(mx, my); k.rotate(ang + i * Math.PI / 2); k.beginPath(); k.moveTo(0, -3); k.lineTo(58, -10); k.lineTo(58, 8); k.lineTo(0, 3); k.closePath(); k.fill(); k.restore(); }
k.fillStyle = C.yel; k.beginPath(); k.arc(mx, my, 8, 0, 7); k.fill();
[[-200, 176, 0], [-120, 186, 1], [-40, 172, 0], [40, 184, 1], [180, 178, 0], [230, 190, 1]].forEach(([dx, y, ci]) => { k.fillStyle = ci ? C.yel : C.coral; k.beginPath(); k.arc(c + dx, y, 7, 0, 7); k.fill(); });
if (label) txt(k, 'FIELD', x0 + 28, 70, `800 70px ${DISP}`, C.navy, 'left', 'middle', '2px');
k.restore();
}
const scSea = (k, w, h) => pnSea(k, 0, w, h, 0, true), scMtn = (k, w, h) => pnMtn(k, 0, w, h, 0, true);
const scCity = (k, w, h) => pnCity(k, 0, w, h, 0, true), scField = (k, w, h) => pnField(k, 0, w, h, 0, true);
const SEG3 = CYC / 2;
function abCell(trans) { return (k, w, h, u) => { u = snapU(u); const sgi = Math.min(1, Math.floor(u / SEG3)), uu = u - sgi * SEG3; trans(k, w, h, uu, sgi, 1 - sgi); }; }
const TA = 0.5, TB = 1.5;
function polyPath(k, pts) { k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); }
const TREE_BR = [
[[270, 170], [266, 120], [272, 62], 9, 0.45, 0.8],
[[270, 140], [248, 124], [216, 112], 5, 1.15, 0.45], [[270, 124], [296, 110], [326, 98], 5, 1.3, 0.45],
[[271, 98], [250, 84], [238, 62], 4, 1.45, 0.45], [[271, 88], [292, 74], [304, 52], 4, 1.6, 0.45],
[[230, 116], [214, 98], [204, 84], 2.5, 1.85, 0.35], [[318, 101], [340, 88], [350, 74], 2.5, 1.97, 0.35],
[[244, 76], [226, 64], [220, 50], 2.5, 2.09, 0.35], [[300, 60], [318, 48], [324, 36], 2.5, 2.21, 0.35], [[272, 66], [268, 50], [272, 38], 2.5, 2.33, 0.35]];
const TREE_LV = (() => {
const pos = [[216, 112], [326, 98], [238, 62], [304, 52], [204, 84], [350, 74], [220, 50], [324, 36], [272, 38], [196, 110], [340, 104], [250, 92], [292, 80], [262, 50]];
const r = rand(3290), order = pos.map((_, i) => i).sort(() => r() - 0.5);
return pos.map((p, i) => [p[0], p[1], H01(i + 7) * Math.PI * 2, order.indexOf(i)]);
})();
CELLS[43] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const fade = 1 - P(u, 4.15, 4.6); if (fade <= 0) return;
k.save(); k.globalAlpha = fade; k.lineCap = 'round';
const gl = eOut(P(u, 0.2, 0.6));
if (gl > 0) { k.strokeStyle = C.navy3; k.lineWidth = 3; k.beginPath(); k.moveTo(270 - 120 * gl, 170); k.lineTo(270 + 120 * gl, 170); k.stroke(); }
TREE_BR.forEach(([a, c, b, lw, s, d]) => {
const f = eIOs(P(u, s, s + d)); if (f <= 0) return;
k.strokeStyle = '#C8A27A'; k.lineWidth = lw; k.beginPath(); k.moveTo(a[0], a[1]);
const N = Math.max(1, Math.ceil(20 * f));
for (let i = 1; i <= N; i++) { const t = f * i / N, m = 1 - t; k.lineTo(m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]); }
k.stroke();
});
TREE_LV.forEach(([x, y, rot, rank], i) => {
const s = 2.6 + rank * 0.07, q = P(u, s, s + 0.32); if (q <= 0) return;
const sc = backOut(q, 1.7);
k.save(); k.translate(x, y); k.rotate(rot); k.scale(sc, sc);
k.fillStyle = i % 3 ? C.mint : '#8BE8C4';
k.beginPath(); k.moveTo(0, 0); k.bezierCurveTo(4, -6, 11, -6, 14, 0); k.bezierCurveTo(11, 6, 4, 6, 0, 0); k.fill();
k.restore();
});
const tq = eOut(P(u, 3.4, 3.8));
if (tq > 0) { k.globalAlpha = fade * tq; txt(k, '持续成长', w / 2, 197 - 6 * tq, `700 15px ${JP}`, C.cream, 'center', 'alphabetic'); }
k.restore();
};
const GEAR_M = 6.4, GEAR_A = [200, 108, 16];
const GEAR_B = (() => { const r = GEAR_M * (16 + 10) / 2, a = -20 * Math.PI / 180; return [200 + r * Math.cos(a), 108 + r * Math.sin(a), 10, a, 5, C.coral]; })();
const GEAR_C = (() => { const r = GEAR_M * (16 + 8) / 2, a = 160 * Math.PI / 180; return [200 + r * Math.cos(a), 108 + r * Math.sin(a), 8, a, 4, C.yel]; })();
function GEAR_draw(k, x, y, N, th, holes, col) {
const r = GEAR_M * N / 2, st = Math.PI * 2 / N, ro = r - 1.2 * GEAR_M, rt = r + GEAR_M;
k.save(); k.translate(x, y); k.rotate(th);
k.beginPath();
for (let j = 0; j < N; j++) {
const c = j * st;
[[c - 0.5 * st, ro], [c - 0.28 * st, ro], [c - 0.16 * st, rt], [c + 0.16 * st, rt], [c + 0.28 * st, ro]].forEach(([a, rr0], q) => { const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0; j || q ? k.lineTo(px, py) : k.moveTo(px, py); });
}
k.closePath(); k.fillStyle = col; k.fill();
k.strokeStyle = 'rgba(15,26,61,.35)'; k.lineWidth = 2; k.beginPath(); k.arc(0, 0, ro - 5, 0, 7); k.stroke();
k.fillStyle = C.navy;
for (let i = 0; i < holes; i++) { const a = i * Math.PI * 2 / holes; k.beginPath(); k.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.13, 0, 7); k.fill(); }
k.beginPath(); k.arc(0, 0, r * 0.22, 0, 7); k.fill();
k.fillStyle = col; k.beginPath(); k.arc(0, 0, r * 0.09, 0, 7); k.fill();
k.restore();
}
CELLS[44] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const thA = Math.PI * u / CYC;
const mesh = ([, , N, phi]) => phi + Math.PI - Math.PI / N + (phi - thA) * 16 / N;
GEAR_draw(k, GEAR_A[0], GEAR_A[1], 16, thA, 6, C.blue);
GEAR_draw(k, GEAR_B[0], GEAR_B[1], 10, mesh(GEAR_B), 5, GEAR_B[5]);
GEAR_draw(k, GEAR_C[0], GEAR_C[1], 8, mesh(GEAR_C), 4, GEAR_C[5]);
const dots = Math.floor(u / (CYC / 12)) % 4;
txt(k, '系统运转中' + '·'.repeat(dots), 352, 100, `800 22px ${JP}`, '#fff');
txt(k, '齿数 16 · 10 · 8', 352, 126, `600 12px ${JP}`, C.dim);
};
CELLS[45] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const CX = w / 2, CY = 90, BS = 112, X0 = CX - BS / 2, Y0 = CY - BS / 2;
const ok = 1 - P(u, 4.2, 4.6), done = P(u, 2.95, 3.15) * ok;
k.save(); rr(k, X0, Y0, BS, BS, 22); k.fillStyle = C.navy2; k.fill();
if (done > 0) [[12, 0.12], [6, 0.25]].forEach(([lw, a]) => { k.strokeStyle = `rgba(46,219,168,${a * done})`; k.lineWidth = lw; k.stroke(); });
k.strokeStyle = mix(C.navy3, C.mint, done); k.lineWidth = 2.5; k.stroke();
k.clip();
const arcA = (1 - 0.7 * P(u, 2.95, 3.2)) * ok;
k.lineCap = 'round'; k.strokeStyle = '#8FB4FF'; k.lineWidth = 2.6; k.globalAlpha = arcA;
for (let i = 0; i < 7; i++) {
const f = -(Math.cos(Math.PI * P(u, 0.3 + 0.08 * i, 1.0 + 0.08 * i)) - 1) / 2; if (f <= 0) continue;
const gp = i % 2 ? 0.75 : 0.4, a0 = Math.PI / 2 + gp, a1 = Math.PI / 2 - gp + Math.PI * 2;
k.beginPath(); k.ellipse(CX, CY + 4, 7 + i * 6.2, 9 + i * 6.6, 0, a0, a0 + (a1 - a0) * f); k.stroke();
}
k.globalAlpha = 1;
if (u > 1.2 && u < 2.9) {
const sp = u < 2.05 ? -(Math.cos(Math.PI * P(u, 1.25, 2.05)) - 1) / 2 : 1 + (Math.cos(Math.PI * P(u, 2.05, 2.85)) - 1) / 2;
const y = Y0 + 6 + (BS - 12) * sp, ga = Math.min(P(u, 1.2, 1.3), 1 - P(u, 2.8, 2.9));
const g = k.createLinearGradient(0, y - 14, 0, y + 14); g.addColorStop(0, 'rgba(46,219,168,0)'); g.addColorStop(0.5, `rgba(46,219,168,${0.45 * ga})`); g.addColorStop(1, 'rgba(46,219,168,0)');
k.fillStyle = g; k.fillRect(X0, y - 14, BS, 28);
k.fillStyle = `rgba(217,255,236,${ga})`; k.fillRect(X0 + 8, y - 1, BS - 16, 2);
}
const tk = eOut(P(u, 3.0, 3.3));
if (tk > 0 && ok > 0) {
const T = [[CX - 20, CY + 2], [CX - 6, CY + 16], [CX + 22, CY - 14]], L1 = Math.hypot(14, 14), L2 = Math.hypot(28, 30), L = (L1 + L2) * tk;
k.globalAlpha = ok; k.strokeStyle = C.mint; k.lineWidth = 7; k.lineJoin = 'round'; k.beginPath(); k.moveTo(T[0][0], T[0][1]);
if (L <= L1) k.lineTo(lerp(T[0][0], T[1][0], L / L1), lerp(T[0][1], T[1][1], L / L1));
else { k.lineTo(T[1][0], T[1][1]); const q = (L - L1) / L2; k.lineTo(lerp(T[1][0], T[2][0], q), lerp(T[1][1], T[2][1], q)); }
k.stroke(); k.globalAlpha = 1;
}
k.restore();
const a0 = clamp(1 - P(u, 1.15, 1.3) + P(u, 4.2, 4.6)), a1 = clamp(P(u, 1.15, 1.3) - P(u, 2.85, 3.0)), a2 = clamp(P(u, 2.9, 3.05) - P(u, 4.2, 4.4));
const F = `700 15px ${JP}`;
if (a0 > 0) { k.globalAlpha = a0; txt(k, '请轻触感应区', CX, 178, F, C.dim, 'center', 'alphabetic'); }
if (a1 > 0) { k.globalAlpha = a1; txt(k, '扫描中' + '·'.repeat(1 + Math.floor(u / 0.25) % 3), CX, 178, F, '#fff', 'center', 'alphabetic'); }
if (a2 > 0) { k.globalAlpha = a2; txt(k, '验证成功', CX, 178, F, C.mint, 'center', 'alphabetic'); }
k.globalAlpha = 1;
};
CELLS[46] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const S = '切断', F = `900 104px ${JP}`, CX = w / 2, CY = 104, XL = 70, XR = w - 70;
const lx = lerp(XL, XR, eIOs(P(u, 0.3, 1.2)));
const la = u < 0.3 ? 0 : 1 - P(u, 1.25, 1.55);
const sp = eOut(P(u, 1.2, 1.55)) * (1 - eIO(P(u, 3.7, 4.3)));
[1, -1].forEach(s => {
k.save();
k.translate(CX - 16 * s * sp, CY - 12 * s * sp); k.rotate((s > 0 ? -3 : 2) * Math.PI / 180 * sp);
k.beginPath(); s > 0 ? k.rect(-w, -h, 2 * w, h) : k.rect(-w, 0, 2 * w, h); k.clip();
txt(k, S, 0, 0, F, '#fff', 'center', 'middle');
const hot = sp * (1 - P(u, 1.55, 2.6));
if (hot > 0) { k.fillStyle = `rgba(255,107,92,${0.8 * hot})`; k.fillRect(-tw(k, S, F) / 2 - 6, s > 0 ? -2 : 0, tw(k, S, F) + 12, 2); }
k.restore();
});
if (la > 0) {
k.save(); k.globalAlpha = la; k.lineCap = 'round';
[[16, 0.14], [8, 0.3]].forEach(([lw, a]) => { k.strokeStyle = `rgba(255,107,92,${a})`; k.lineWidth = lw; k.beginPath(); k.moveTo(XL - 24, CY); k.lineTo(lx, CY); k.stroke(); });
k.strokeStyle = '#fff'; k.lineWidth = 2.5; k.beginPath(); k.moveTo(XL - 24, CY); k.lineTo(lx, CY); k.stroke();
if (u < 1.2) {
k.fillStyle = 'rgba(255,107,92,.4)'; k.beginPath(); k.arc(lx, CY, 11, 0, 7); k.fill();
k.fillStyle = '#fff'; k.beginPath(); k.arc(lx, CY, 4.5, 0, 7); k.fill();
for (let i = 0; i < 8; i++) {
const q = mod(u * 5 + H01(i + 470), 1), a = Math.PI * (0.75 + 0.5 * H01(i + 480)) + (i % 2 ? 0.5 : -0.5), r = 6 + 34 * q;
k.fillStyle = i % 3 ? C.yel : '#fff'; k.globalAlpha = la * (1 - q);
k.fillRect(lx + Math.cos(a) * r - 1.5, CY + Math.sin(a) * r - 1.5, 3, 3);
}
}
k.restore();
}
};
const TFAN_ORD = [0, 6, 1, 5, 2, 4, 3];
CELLS[47] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const PX = w / 2, PY = 196, R = 112, F = `900 80px ${JP}`;
const o = eIO(P(u, 0.5, 1.9)) * (1 - eIO(P(u, 3.6, 4.5)));
TFAN_ORD.forEach(i => {
const a = (i - 3) * 24 * Math.PI / 180 * o;
k.save(); k.translate(PX, PY); k.rotate(a);
k.strokeStyle = 'rgba(255,241,214,.16)'; k.lineWidth = 2; k.beginPath(); k.moveTo(0, -8); k.lineTo(0, -R + 42); k.stroke();
k.globalAlpha = i === 3 ? 1 : 0.7 - Math.abs(i - 3) * 0.12;
txt(k, '扇', 0, -R, F, i === 3 ? '#fff' : C.coral, 'center', 'middle');
k.restore();
});
k.fillStyle = C.yel; k.beginPath(); k.arc(PX, PY, 6, 0, 7); k.fill();
};
const SWNG_T = CYC / 3;
CELLS[48] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const S = '悠然自得', F = `900 56px ${JP}`, RAIL = 34, PIV = 50;
k.fillStyle = C.navy3; rr(k, 70, RAIL - 2, w - 140, 4, 2); k.fill();
chars(k, S, F, 34).forEach((c, i) => {
const a = 14 * Math.PI / 180 * Math.cos(Math.PI * 2 * (u + 0.27 * i) / SWNG_T), x = w / 2 + c.x;
k.strokeStyle = C.dim; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x, RAIL); k.lineTo(x, PIV); k.stroke();
k.save(); k.translate(x, PIV); k.rotate(a);
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 30); k.stroke();
txt(k, c.ch, 0, 62, F, i % 2 ? C.coral : '#fff', 'center', 'middle');
k.restore();
k.fillStyle = C.yel; k.beginPath(); k.arc(x, PIV, 4.5, 0, 7); k.fill();
});
};
const TUNL_N = 8;
CELLS[49] = (k, w, h, u) => {
u = snapU(u);
stage(k, '#0A1230');
const L = [];
for (let i = 0; i < TUNL_N; i++) L.push([mod(u / CYC + i / TUNL_N, 1), i]);
L.sort((a, b) => a[0] - b[0]).forEach(([p, i]) => {
const s = 0.04 * Math.pow(9 / 0.04, p), a = P(p, 0, 0.25) * (1 - P(p, 0.6, 1));
if (a <= 0) return;
k.save(); k.globalAlpha = a; k.translate(w / 2, h / 2); k.scale(s, s);
txt(k, '穿越', 0, 0, `900 44px ${JP}`, i % 2 ? C.coral : '#fff', 'center', 'middle');
k.restore();
});
const g = k.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 70);
g.addColorStop(0, 'rgba(5,9,26,.75)'); g.addColorStop(1, 'rgba(5,9,26,0)');
k.fillStyle = g; k.fillRect(0, 0, w, h);
};
CELLS[50] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const S = '立体', F = `900 96px ${JP}`, th = Math.PI * 2 * u / CYC, c = Math.cos(th), s = Math.sin(th), TX = Math.tan(12 * Math.PI / 180);
const sx = Math.abs(c) < 0.02 ? (c < 0 ? -0.02 : 0.02) : c;
k.fillStyle = 'rgba(0,0,0,.3)'; k.beginPath(); k.ellipse(w / 2, 172, 130 * Math.max(0.3, Math.abs(c)), 7, 0, 0, 7); k.fill();
const ids = []; for (let i = 14; i >= 0; i--) ids.push(i);
if (c < 0) ids.reverse();
ids.forEach(i => {
const d = i * 2.6;
k.save(); k.translate(w / 2 - d * s, h / 2 - 4 - d * TX); k.scale(sx, 1);
txt(k, S, 0, 0, F, i ? `hsl(6,72%,${54 - i * 2}%)` : '#fff', 'center', 'middle');
k.restore();
});
};
const NEON_K = [[0, 0], [0.45, 1], [0.5, 0], [0.62, 1], [0.66, 0.15], [0.74, 1], [0.79, 0], [0.92, 1], [3.1, 0.25], [3.15, 1], [3.22, 0.4], [3.26, 1]];
function NEON_lv(u) { let v = 0; for (const [t, x] of NEON_K) if (u >= t) v = x; return v * (1 - P(u, 4.25, 4.55)); }
const NEON_BG = (() => {
const c = mkCanvas(CW, CH), g = c.getContext('2d');
g.fillStyle = '#0B0F26'; g.fillRect(0, 0, CW, CH);
g.strokeStyle = 'rgba(127,144,196,.1)'; g.lineWidth = 1;
for (let r = 0; r * 22 < CH; r++) {
g.beginPath(); g.moveTo(0, r * 22 + 0.5); g.lineTo(CW, r * 22 + 0.5); g.stroke();
for (let x = (r % 2) * 30; x < CW; x += 60) { g.beginPath(); g.moveTo(x + 0.5, r * 22); g.lineTo(x + 0.5, r * 22 + 22); g.stroke(); }
}
return c;
})();
CELLS[51] = (k, w, h, u) => {
u = snapU(u);
k.drawImage(NEON_BG, 0, 0);
const S = '营业中', F = `900 76px ${JP}`, CY = 94, L = NEON_lv(u);
if (L > 0) { const g = k.createRadialGradient(w / 2, CY, 10, w / 2, CY, 240); g.addColorStop(0, `rgba(255,107,92,${0.3 * L})`); g.addColorStop(1, 'rgba(255,107,92,0)'); k.fillStyle = g; k.fillRect(0, 0, w, h); }
const tube = (s, x, y, f, col, core, v) => {
k.save(); k.translate(x, y); k.font = f; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
k.strokeStyle = 'rgba(255,255,255,.12)'; k.lineWidth = 3; k.strokeText(s, 0, 0);
if (v > 0) {
[[24, 0.08], [14, 0.16], [7, 0.32]].forEach(([lw, a]) => { k.globalAlpha = a * v; k.strokeStyle = col; k.lineWidth = lw; k.strokeText(s, 0, 0); });
k.globalAlpha = v; k.strokeStyle = core; k.lineWidth = 3.5; k.strokeText(s, 0, 0);
}
k.restore();
};
chars(k, S, F, 22).forEach((c, i, all) => {
const bad = i === all.length - 1 && ((u > 1.6 && u < 1.66) || (u > 1.74 && u < 1.8));
tube(c.ch, w / 2 + c.x, CY, F, C.coral, '#FFE0DA', bad ? 0.1 * L : L);
});
tube('24 小时', w / 2, 168, `800 24px ${JP}`, C.mint, '#DFFFF3', L);
};
CELLS[52] = (k, w, h, u) => {
u = snapU(u);
stage(k, C.cream);
const S = '展开视野', FS = 64, F = `900 ${FS}px ${JP}`, CY = 96;
const e = eOut(P(u, 0.3, 1.4)), out = P(u, 3.8, 4.4), al = P(u, 0.3, 1.0) * (1 - out);
if (al <= 0) return;
const cs = chars(k, S, F, lerp(-0.55 * FS, 0.06 * FS, e));
const half = cs[cs.length - 1].x + cs[cs.length - 1].w / 2;
k.save(); k.globalAlpha = al; k.filter = `blur(${(6 * (1 - e) + 4 * out).toFixed(2)}px)`;
cs.forEach(c => txt(k, c.ch, w / 2 + c.x, CY, F, C.navy, 'center', 'middle'));
k.filter = 'none';
k.fillStyle = C.coral; k.fillRect(w / 2 - half, CY + 50, half * 2, 3);
k.restore();
};
CELLS[53] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const OLD = '便宜', NEW = '实惠', FO = `800 60px ${JP}`, FN = `700 62px "Kaiti SC", "STKaiti", KaiTi, ${JP}`, OX = w / 2, OY = 66, NY = 152;
const fade = Math.min(P(u, 0, 0.3), 1 - P(u, 4.0, 4.5)); if (fade <= 0) return;
k.save();
k.globalAlpha = fade * (1 - 0.6 * P(u, 0.85, 1.1)); txt(k, OLD, OX, OY, FO, '#fff', 'center', 'middle');
const sw = tw(k, OLD, FO) + 28, st = eIOs(P(u, 0.4, 0.85));
k.globalAlpha = fade; k.lineCap = 'round'; k.lineJoin = 'round';
if (st > 0) { k.save(); k.translate(OX - sw / 2, OY + 6); k.rotate(-4 * Math.PI / 180); k.strokeStyle = C.coral; k.lineWidth = 7; k.beginPath(); k.moveTo(0, 0); k.lineTo(sw * st, 0); k.stroke(); k.restore(); }
const ar = eOut(P(u, 0.9, 1.15));
if (ar > 0) {
k.strokeStyle = C.dim; k.lineWidth = 2.5; k.setLineDash([140 * ar, 400]);
k.beginPath(); k.moveTo(OX - 86, OY + 8); k.bezierCurveTo(OX - 124, OY + 40, OX - 120, NY - 10, OX - 92, NY - 4); k.stroke(); k.setLineDash([]);
if (ar >= 1) { k.beginPath(); k.moveTo(OX - 102, NY - 14); k.lineTo(OX - 92, NY - 4); k.lineTo(OX - 105, NY + 1); k.stroke(); }
}
chars(k, NEW, FN, 12).forEach((c, i) => {
const s0 = 1.15 + i * 0.45, q = P(u, s0, s0 + 0.4); if (q <= 0) return;
const e = eIOs(q);
k.save(); k.translate(OX + c.x, NY); k.rotate(-3 * Math.PI / 180);
k.beginPath(); k.rect(-c.w / 2 - 4, -50, (c.w + 8) * e, 100); k.clip();
txt(k, c.ch, 0, 0, FN, C.yel, 'center', 'middle');
k.restore();
if (q < 1) { k.fillStyle = '#fff'; k.beginPath(); k.arc(OX + c.x - c.w / 2 + c.w * e, NY + 14 * Math.sin(q * Math.PI * 5), 3.5, 0, 7); k.fill(); }
});
k.restore();
};
CELLS[54] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const S = '回声', X = w / 2 - 30, Y = 118;
k.font = `900 92px ${JP}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
for (let i = 5; i >= 1; i--) {
const o = 0.4 + 0.06 * i, c = 3.0 + 0.06 * (5 - i);
const e = eIO(P(u, o, o + 0.7)) * (1 - eIO(P(u, c, c + 0.7)));
k.globalAlpha = 0.85 - 0.14 * i; k.strokeStyle = C.coral; k.lineWidth = 2;
k.strokeText(S, X + 14 * i * e, Y - 11 * i * e);
}
k.globalAlpha = 1; k.fillStyle = '#fff'; k.fillText(S, X, Y);
};
const GRT_W = ['你好', 'Hello', 'こんにちは', 'Bonjour'];
CELLS[55] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const F = `800 44px ${JP}`, N = GRT_W.length, T = CYC / N, n = Math.min(N - 1, Math.floor(u / T)), lt = u - n * T;
const cur = GRT_W[n], prev = GRT_W[mod(n - 1, N)], PAD = 30, H = 76, CY = 92;
const pw = lerp(tw(k, prev, F) + PAD * 2, tw(k, cur, F) + PAD * 2, eIO(P(lt, 0, 0.5)));
const x0 = w / 2 - (pw + 30) / 2;
rr(k, x0, CY - H / 2, pw, H, H / 2); k.fillStyle = C.navy2; k.fill(); k.strokeStyle = C.navy3; k.lineWidth = 2; k.stroke();
k.save(); rr(k, x0, CY - H / 2, pw, H, H / 2); k.clip();
const qo = P(lt, 0, 0.3), qi = P(lt, 0.15, 0.5);
if (qo < 1) { k.globalAlpha = 1 - qo; k.filter = `blur(${(6 * qo).toFixed(2)}px)`; txt(k, prev, x0 + pw / 2, CY - 18 * eOut(qo), F, '#fff', 'center', 'middle'); }
if (qi > 0) { k.globalAlpha = qi; k.filter = `blur(${(6 * (1 - qi)).toFixed(2)}px)`; txt(k, cur, x0 + pw / 2, CY + 18 * (1 - eOut(qi)), F, '#fff', 'center', 'middle'); }
k.restore();
k.fillStyle = C.coral; k.beginPath(); k.arc(x0 + pw + 18, CY + 16, 7, 0, 7); k.fill();
txt(k, '来自世界各地的问候', w / 2, 172, `600 14px ${JP}`, C.dim, 'center', 'alphabetic');
};
const SLAM_S = ['3', '2', '1', 'GO!'], SLAM_T0 = 0.3, SLAM_D = 0.75, SLAM_HIT = 0.7 * 0.35;
function SLAM_sc(t) {
const p = t / 0.7;
if (p < 0.35) { const q = eIn(p / 0.35); return [lerp(3, 0.9, q), q]; }
if (p < 0.55) return [lerp(0.9, 1.05, smooth((p - 0.35) / 0.2)), 1];
return [lerp(1.05, 1, smooth(clamp((p - 0.55) / 0.45))), 1];
}
CELLS[56] = (k, w, h, u) => {
u = snapU(u);
stage(k);
let n = -1; for (let i = 0; i < SLAM_S.length; i++) if (u >= SLAM_T0 + i * SLAM_D) n = i;
if (n < 0) return;
const t = u - (SLAM_T0 + n * SLAM_D), go = n === SLAM_S.length - 1, fade = go ? 1 - P(u, 3.9, 4.4) : 1;
if (fade <= 0) return;
const ht = t - SLAM_HIT, shake = ht > 0 ? 5 * Math.exp(-12 * ht) * Math.sin(60 * ht) : 0;
const CX = w / 2, CY = h / 2 + 4;
k.save(); k.globalAlpha = fade; k.translate(shake, -shake * 0.6);
const rg = P(t, SLAM_HIT, 0.75);
if (rg > 0 && rg < 1) { k.save(); k.globalAlpha = fade * 0.6 * (1 - rg); k.strokeStyle = go ? C.coral : C.yel; k.lineWidth = 4; k.beginPath(); k.arc(CX, CY, 60 + 140 * eOut(rg), 0, 7); k.stroke(); k.restore(); }
if (go && ht > 0) {
const q = eOut(P(ht, 0, 0.5)); k.strokeStyle = C.yel; k.lineWidth = 3; k.lineCap = 'round'; k.globalAlpha = fade * (1 - 0.6 * q);
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26, r0 = 96 + 30 * q, r1 = r0 + 26 * (1 - q) + 6; k.beginPath(); k.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0 * 0.6); k.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1 * 0.6); k.stroke(); }
k.globalAlpha = fade;
}
if (n > 0 && t < 0.12) { const q = t / 0.12; k.save(); k.globalAlpha = fade * (1 - q); k.translate(CX, CY); k.scale(1 - 0.2 * q, 1 - 0.2 * q); txt(k, SLAM_S[n - 1], 0, 0, `900 128px ${DISP}`, '#fff', 'center', 'middle'); k.restore(); }
const [sc, op] = SLAM_sc(Math.min(t, 0.7));
k.save(); k.globalAlpha = fade * op; k.translate(CX, CY); k.scale(sc, sc);
txt(k, SLAM_S[n], 0, 0, `900 ${go ? 100 : 128}px ${DISP}`, go ? C.coral : '#fff', 'center', 'middle');
k.restore();
k.restore();
};
CELLS[57] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const fade = 1 - P(u, 4.0, 4.5); if (fade <= 0) return;
const LX = 178, LY = 104, R = 52, Q = 30, D = [[LX, LY - Q], [LX + Q, LY], [LX, LY + Q], [LX - Q, LY]];
k.save(); k.globalAlpha = fade; k.lineCap = 'round'; k.lineJoin = 'round';
const c1 = eIOs(P(u, 0.3, 1.2));
if (c1 > 0) { k.strokeStyle = '#fff'; k.lineWidth = 4; k.beginPath(); k.arc(LX, LY, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c1); k.stroke(); }
const dia = () => { k.beginPath(); D.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); };
const fl = P(u, 1.6, 1.9);
if (fl > 0) { k.globalAlpha = fade * fl; k.fillStyle = C.coral; dia(); k.fill(); k.globalAlpha = fade; }
const c2 = eIOs(P(u, 1.1, 1.7)), PER = 4 * Q * Math.SQRT2;
if (c2 > 0) { k.strokeStyle = C.coral; k.lineWidth = 4; k.setLineDash([PER * c2, PER]); dia(); k.stroke(); k.setLineDash([]); }
const dq = P(u, 1.85, 2.25);
if (dq > 0) { const s = Math.max(0, backOut(dq, 3)); k.fillStyle = '#fff'; k.beginPath(); k.arc(LX, LY, 9 * s, 0, 7); k.fill(); }
const tq = eOut(P(u, 2.2, 2.7)), sq = eOut(P(u, 2.35, 2.85));
if (tq > 0) { k.globalAlpha = fade * tq; txt(k, '星火工作室', 258 - 12 * (1 - tq), 98, `900 40px ${JP}`, '#fff', 'left', 'middle'); }
if (sq > 0) { k.globalAlpha = fade * sq; txt(k, 'STARFIRE STUDIO', 260 - 12 * (1 - sq), 136, `700 13px ${DISP}`, C.dim, 'left', 'middle', '3px'); }
k.restore();
};
const WAVE_N = 44;
const WAVE_M = Array.from({ length: WAVE_N }, (_, i) => 12 + Math.floor(H01(i * 7 + 1) * 7));
CELLS[58] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const CY = 104, BX = 84, X0 = 138, X1 = 416;
k.fillStyle = C.navy2; rr(k, 24, 44, w - 48, 120, 22); k.fill();
const pq = mod(u / (CYC / 4), 1);
k.strokeStyle = `rgba(255,107,92,${0.5 * (1 - pq)})`; k.lineWidth = 2; k.beginPath(); k.arc(BX, CY, 30 + 12 * eOut(pq), 0, 7); k.stroke();
k.fillStyle = C.coral; k.beginPath(); k.arc(BX, CY, 30, 0, 7); k.fill();
k.fillStyle = '#fff'; rr(k, BX - 9, CY - 11, 6, 22, 2); k.fill(); rr(k, BX + 3, CY - 11, 6, 22, 2); k.fill();
const step = (X1 - X0) / WAVE_N;
for (let i = 0; i < WAVE_N; i++) {
const M = WAVE_M[i], f = u / CYC * M, j = Math.floor(f), q = f - j;
const a = 0.12 + 0.88 * H01(i * 131 + mod(j, M)), b = 0.12 + 0.88 * H01(i * 131 + mod(j + 1, M));
const hh = 72 * lerp(a, b, eIOs(q));
k.fillStyle = i < 17 ? C.coral : '#8FA0D6'; rr(k, X0 + i * step, CY - hh / 2, 3.6, hh, 1.8); k.fill();
}
txt(k, '1:24', 440, 100, `700 20px ui-monospace, Menlo, monospace`, '#fff');
txt(k, '/ 3:45', 442, 122, `600 12px ui-monospace, Menlo, monospace`, C.dim);
};
CELLS[59] = (function () {
const W = 539, H = 208, CYC = 4.7;
const SS = 3;
const C = {
page: '#121D45', navy2: '#1B2A5E', navy3: '#2A3D80', dim: '#7F90C4', body: '#C9D3F0',
blue: '#3B7BFF', coral: '#FF6B5C', yel: '#FFC83D', mint: '#2EDBA8', white: '#FFFFFF', cream: '#FFF1D6'
};
const FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const X0 = 124, CW = 292;
const LH = 390;
const TB = 78, BB = 62;
const clamp = (x, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, x));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function rr(k, x, y, w, h, r) {
k.beginPath(); k.moveTo(x + r, y);
k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
function txt(k, s, x, y, size, col, weight, align) {
k.font = (weight || 400) + ' ' + size + 'px ' + FONT; k.fillStyle = col;
k.textAlign = align || 'left'; k.textBaseline = 'alphabetic'; k.fillText(s, x, y);
}
function drawItems(k, y0) {
txt(k, '专栏 · 界面细节', X0, y0 + 24, 10, C.coral, 700);
txt(k, '渐进模糊，让边缘学会呼吸', X0, y0 + 48, 18, C.white, 700);
txt(k, '文 / 林晚　·　6 分钟阅读　·　2.4 万次浏览', X0, y0 + 68, 10.5, C.dim, 400);
const p1 = ['滚动列表的边缘如果一刀切开，视线会被硬边打断。', '把模糊分成几级逐级叠加，内容就像从雾里浮出，', '停留片刻，再缓缓沉回页面的另一端。'];
p1.forEach((s, i) => txt(k, s, X0, y0 + 94 + i * 19, 12, C.body, 400));
const p2 = ['画面先缩小到 1/2、1/4、1/8，再放大回原尺寸，', '得到三张由轻到重的模糊副本，用渐变遮罩拼接。'];
p2.forEach((s, i) => txt(k, s, X0, y0 + 290 + i * 19, 12, C.body, 400));
drawPhoto(k, X0, y0 + 146, CW, 120);
drawStats(k, X0, y0 + 324, CW, 50);
}
function cardBase(k, x, y, w, h, r, top, bot) {
k.save();
k.shadowColor = 'rgba(2,6,22,0.55)'; k.shadowBlur = 14; k.shadowOffsetY = 5;
rr(k, x, y + 1.5, w, h, r); k.fillStyle = '#0A1233'; k.fill();
k.restore();
const gr = k.createLinearGradient(0, y, 0, y + h);
gr.addColorStop(0, top); gr.addColorStop(1, bot);
rr(k, x, y, w, h, r); k.fillStyle = gr; k.fill();
const hl = k.createLinearGradient(x, y, x + w * 0.6, y + h);
hl.addColorStop(0, 'rgba(255,255,255,0.32)'); hl.addColorStop(0.5, 'rgba(255,255,255,0.04)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
rr(k, x + 0.5, y + 0.5, w - 1, h - 1, r - 0.5); k.strokeStyle = hl; k.lineWidth = 1; k.stroke();
}
function drawPhoto(k, x, y, w, h) {
cardBase(k, x, y, w, h, 10, '#22346F', '#1A2858');
const ih = h - 28;
k.save(); rr(k, x + 5, y + 5, w - 10, ih - 5, 7); k.clip();
const sky = k.createLinearGradient(0, y, 0, y + ih);
sky.addColorStop(0, '#3B5FD9'); sky.addColorStop(0.55, '#E87A8A'); sky.addColorStop(1, '#FFC27A');
k.fillStyle = sky; k.fillRect(x, y, w, ih);
const sun = k.createRadialGradient(x + w * 0.66, y + ih * 0.56, 2, x + w * 0.66, y + ih * 0.56, 40);
sun.addColorStop(0, 'rgba(255,240,190,1)'); sun.addColorStop(0.35, 'rgba(255,200,61,0.9)'); sun.addColorStop(1, 'rgba(255,200,61,0)');
k.fillStyle = sun; k.fillRect(x, y, w, ih);
const ridge = (base, amp, f, ph, col) => {
k.beginPath(); k.moveTo(x, y + ih);
for (let i = 0; i <= 24; i++) { const t = i / 24; k.lineTo(x + w * t, y + base - amp * (0.5 + 0.5 * Math.sin(t * f + ph)) * (0.6 + 0.4 * Math.sin(t * 7.3 + ph))); }
k.lineTo(x + w, y + ih); k.closePath(); k.fillStyle = col; k.fill();
};
ridge(ih * 0.72, 26, 5.2, 0.8, '#5A4C9E');
ridge(ih * 0.8, 18, 8.1, 2.1, '#22306A');
const lake = k.createLinearGradient(0, y + ih * 0.8, 0, y + ih);
lake.addColorStop(0, '#2EDBA8'); lake.addColorStop(1, '#1B6E8C');
k.fillStyle = lake; k.fillRect(x, y + ih * 0.8, w, ih * 0.2);
k.fillStyle = 'rgba(255,241,214,0.75)';
for (let i = 0; i < 4; i++) k.fillRect(x + w * 0.66 - 22 + i * 5, y + ih * 0.84 + i * 3.4, 44 - i * 10, 1.4);
k.restore();
txt(k, '图 1　洱海日落 · IMG_0428.HEIC', x + 12, y + h - 10, 10.5, C.cream, 600);
txt(k, '3024×1964', x + w - 12, y + h - 10, 10, C.dim, 500, 'right');
}
function drawStats(k, x, y, w, h) {
cardBase(k, x, y, w, h, 10, '#22346F', '#1A2858');
const cols = [['3', '级模糊叠加', C.blue], ['1/8', '最低采样率', C.coral], ['78px', '顶部过渡带', C.mint]];
cols.forEach((c, i) => {
const cx = x + w * (i + 0.5) / cols.length;
txt(k, c[0], cx, y + 26, 17, c[2], 700, 'center');
txt(k, c[1], cx, y + 41, 10, C.dim, 500, 'center');
if (i) { k.fillStyle = 'rgba(127,144,196,0.25)'; k.fillRect(x + w * i / cols.length, y + 12, 1, h - 24); }
});
}
const PAD = 28, CLH = Math.ceil((LH + H + PAD * 2) / 8) * 8;
let COL = null;
function buildCol() {
COL = mk(W * SS, CLH * SS);
const k = COL.getContext('2d'); k.scale(SS, SS);
k.fillStyle = C.page; k.fillRect(0, 0, W, CLH);
k.translate(0, PAD);
drawItems(k, -LH); drawItems(k, 0); drawItems(k, LH);
}
let BG = null;
function buildBg() {
BG = mk(W * SS, H * SS); const k = BG.getContext('2d'); k.scale(SS, SS);
const fade = (y0, y1, a) => {
const gr = k.createLinearGradient(0, y0, 0, y1);
gr.addColorStop(0, 'rgba(18,29,69,' + a + ')'); gr.addColorStop(0.55, 'rgba(18,29,69,' + (a * 0.32).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(18,29,69,0)');
k.fillStyle = gr; k.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
};
fade(0, TB * 0.95, 0.82); fade(H, H - BB * 0.95, 0.88);
const v = k.createLinearGradient(0, 0, 0, H);
v.addColorStop(0, 'rgba(60,90,190,0.16)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,8,28,0.28)');
k.fillStyle = v; k.fillRect(0, 0, W, H);
const r = k.createRadialGradient(W / 2, H * 0.48, H * 0.35, W / 2, H * 0.5, W * 0.62);
r.addColorStop(0, 'rgba(4,8,26,0)'); r.addColorStop(1, 'rgba(4,8,26,0.55)');
k.fillStyle = r; k.fillRect(0, 0, W, H);
}
const LEVELS = [2, 4, 8];
const RAMP = [[0.62, 1.0], [0.38, 0.74], [0.16, 0.46]];
let BC = null, LY = null, MK = null;
function buildBlur() {
const base = mk(W, CLH), bk = base.getContext('2d');
bk.imageSmoothingEnabled = true; bk.imageSmoothingQuality = 'high';
bk.drawImage(COL, 0, 0, W, CLH);
let src = base;
BC = LEVELS.map(f => {
const d = mk(W / f, CLH / f), dk = d.getContext('2d');
dk.imageSmoothingEnabled = true; dk.drawImage(src, 0, 0, d.width, d.height); src = d;
let up = d;
for (let s = f / 2; s >= 1; s /= 2) {
const t = mk(W / s, CLH / s), tk = t.getContext('2d');
tk.imageSmoothingEnabled = true; tk.drawImage(up, 0, 0, t.width, t.height); up = t;
}
return up;
});
LY = LEVELS.map(() => mk(W / LR, H / LR));
MK = RAMP.map(r => {
const c = mk(W / LR, H / LR), m = c.getContext('2d');
m.scale(1 / LR, 1 / LR);
const gr = m.createLinearGradient(0, 0, 0, H);
const t1 = TB * r[0] / H, t0 = TB * r[1] / H, b1 = BB * r[0] / H, b0 = BB * r[1] / H;
const st = (a, b, n) => { for (let i = 0; i <= n; i++) { const t = i / n, v = 1 - t * t * (3 - 2 * t); gr.addColorStop(clamp(a + (b - a) * t), 'rgba(0,0,0,' + v.toFixed(3) + ')'); } };
st(t1, t0, 6);
for (let i = 6; i >= 0; i--) { const t = i / 6, v = 1 - t * t * (3 - 2 * t); gr.addColorStop(clamp(1 - b1 - (b0 - b1) * t), 'rgba(0,0,0,' + v.toFixed(3) + ')'); }
gr.addColorStop(1, 'rgba(0,0,0,1)');
m.fillStyle = gr; m.fillRect(0, 0, W, H);
return c;
});
}
const LR = 2;
function blurFrame(s) {
LEVELS.forEach((f, i) => {
const l = LY[i].getContext('2d');
l.imageSmoothingEnabled = true;
bandsOf(i).forEach(b => {
const y = b[0] / LR, hh = b[1] / LR;
l.globalCompositeOperation = 'source-over'; l.clearRect(0, y, W / LR, hh);
l.drawImage(BC[i], 0, PAD + s + b[0], W, b[1], 0, y, W / LR, hh);
l.globalCompositeOperation = 'destination-in';
l.drawImage(MK[i], 0, y, W / LR, hh, 0, y, W / LR, hh);
});
l.globalCompositeOperation = 'source-over';
});
}
const ev = x => Math.ceil(x / LR) * LR;
const bandsOf = i => { const t = ev(TB * RAMP[i][1]), b = ev(BB * RAMP[i][1]); return [[0, t], [H - b, b]]; };
const fn = (k, w, h, u) => {
if (!COL) { buildCol(); buildBg(); }
const s = ((Math.round(u / CYC * 1e6) / 1e6) % 1 + 1) % 1 * LH;
if (!BC) buildBlur();
blurFrame(s);
k.save();
k.imageSmoothingEnabled = true;
k.drawImage(COL, 0, (PAD + s) * SS, W * SS, H * SS, 0, 0, W, H);
LY.forEach((l, i) => bandsOf(i).forEach(b => k.drawImage(l, 0, b[0] / LR, W / LR, b[1] / LR, 0, b[0], W, b[1])));
k.drawImage(BG, 0, 0, W, H);
drawNav(k, s);
k.restore();
};
const NX = 104, NY = 9, NW = 332, NH = 32;
const NP = 24;
let NAV_U = null, NAV_O = null;
function buildNav() {
const cw = (NW + NP * 2) * SS, ch = (NH + NP * 2) * SS;
NAV_U = mk(cw, ch); NAV_O = mk(cw, ch);
const u = NAV_U.getContext('2d'); u.scale(SS, SS); u.translate(NP - NX, NP - NY);
u.shadowColor = 'rgba(2,6,24,0.5)'; u.shadowBlur = 16 * SS; u.shadowOffsetY = 6 * SS;
rr(u, NX, NY, NW, NH, 16); u.fillStyle = 'rgba(18,29,69,0.9)'; u.fill();
const o = NAV_O.getContext('2d'); o.scale(SS, SS); o.translate(NP - NX, NP - NY);
navTop(o);
}
function drawNav(k, s) {
if (!NAV_U) buildNav();
const heavy = BC[BC.length - 1];
k.drawImage(NAV_U, NX - NP, NY - NP, NW + NP * 2, NH + NP * 2);
k.save(); rr(k, NX, NY, NW, NH, 16); k.clip();
k.drawImage(heavy, NX, PAD + s + NY, NW, NH, NX, NY, NW, NH);
k.restore();
k.drawImage(NAV_O, NX - NP, NY - NP, NW + NP * 2, NH + NP * 2);
}
function navTop(k) {
k.save(); rr(k, NX, NY, NW, NH, 16); k.clip();
const gl = k.createLinearGradient(0, NY, 0, NY + NH);
gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.5, 'rgba(160,180,255,0.1)'); gl.addColorStop(1, 'rgba(255,255,255,0.06)');
k.fillStyle = gl; k.fillRect(NX, NY, NW, NH);
const sp = k.createRadialGradient(NX + 70, NY - 4, 2, NX + 70, NY - 4, 90);
sp.addColorStop(0, 'rgba(255,255,255,0.22)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sp; k.fillRect(NX, NY, NW, NH);
k.restore();
const ed = k.createLinearGradient(NX, NY, NX + NW * 0.4, NY + NH * 2);
ed.addColorStop(0, 'rgba(255,255,255,0.6)'); ed.addColorStop(0.6, 'rgba(255,255,255,0.12)'); ed.addColorStop(1, 'rgba(255,255,255,0.05)');
rr(k, NX + 0.5, NY + 0.5, NW - 1, NH - 1, 15.5); k.strokeStyle = ed; k.lineWidth = 1; k.stroke();
const lg = k.createLinearGradient(NX + 10, NY + 8, NX + 26, NY + 24);
lg.addColorStop(0, C.coral); lg.addColorStop(1, C.yel);
k.beginPath(); k.arc(NX + 18, NY + 16, 7, 0, Math.PI * 2); k.fillStyle = lg; k.fill();
txt(k, '设计周刊', NX + 31, NY + 20.5, 12, C.white, 700);
const tabs = ['推荐', '专栏', '动效', '工具'];
tabs.forEach((t, i) => {
const tx = NX + 132 + i * 40;
if (i === 1) { rr(k, tx - 15, NY + 7, 30, 18, 9); k.fillStyle = 'rgba(59,123,255,0.85)'; k.fill(); }
txt(k, t, tx, NY + 20, 11, i === 1 ? C.white : C.body, i === 1 ? 600 : 500, 'center');
});
k.beginPath(); k.arc(NX + NW - 22, NY + 15, 4.6, 0, Math.PI * 2);
k.moveTo(NX + NW - 18.6, NY + 18.4); k.lineTo(NX + NW - 15, NY + 22);
k.strokeStyle = C.body; k.lineWidth = 1.5; k.lineCap = 'round'; k.stroke();
}
return fn;
})();
CELLS[60] = (function () {
const W = 539, H = 208, CYC = 4.7;
const C = {
navy: '#0F1A3D', navy2: '#1B2A5E', navy3: '#2A3D80', dim: '#7F90C4',
blue: '#3B7BFF', coral: '#FF6B5C', yel: '#FFC83D', mint: '#2EDBA8', white: '#FFFFFF', cream: '#FFF1D6'
};
const FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const SS = 3;
const PER_TURN = 7;
const DTH = Math.PI * 2 / PER_TURN;
const DX = 36;
const R = 55;
const TILT = 0.24;
const CAM = 220;
const AXIS_Y = 100;
const CARD_W = 70, CARD_H = 56;
const PIC_PAD = 3.2, CAP_H = 12;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mod = (a, n) => ((a % n) + n) % n;
const smooth = x => x * x * (3 - 2 * x);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(k, x, y, w, h, r) {
k.beginPath(); k.moveTo(x + r, y);
k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const lin = (k, x0, y0, x1, y1, stops) => {
const gr = k.createLinearGradient(x0, y0, x1, y1);
stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr;
};
const SCENES = [
{ title: '黄昏海湾', tag: 'IMG_0418', paint(k, w, h) {
k.fillStyle = lin(k, 0, 0, 0, h * 0.62, ['#FF8A6B', C.coral, C.yel]); k.fillRect(0, 0, w, h);
k.fillStyle = C.cream; k.beginPath(); k.arc(w * 0.62, h * 0.6, h * 0.22, 0, Math.PI * 2); k.fill();
k.fillStyle = lin(k, 0, h * 0.6, 0, h, [C.navy3, C.navy]); k.fillRect(0, h * 0.6, w, h * 0.4);
k.fillStyle = 'rgba(255,200,61,0.75)';
for (let i = 0; i < 5; i++) { const ww = w * (0.22 - i * 0.035); k.fillRect(w * 0.62 - ww / 2, h * (0.66 + i * 0.065), ww, h * 0.025); }
} },
{ title: '薄荷山谷', tag: 'IMG_0522', paint(k, w, h) {
k.fillStyle = lin(k, 0, 0, 0, h, ['#CFF7EA', '#8FE9CF']); k.fillRect(0, 0, w, h);
const ridge = (base, amp, seed, col) => {
k.fillStyle = col; k.beginPath(); k.moveTo(0, h);
for (let i = 0; i <= 8; i++) k.lineTo(w * i / 8, h * (base - amp * hash(i, seed)));
k.lineTo(w, h); k.closePath(); k.fill();
};
ridge(0.55, 0.28, 3, '#5FD9B4'); ridge(0.72, 0.22, 7, C.mint); ridge(0.9, 0.16, 11, '#159E7A');
k.fillStyle = C.white; k.beginPath(); k.arc(w * 0.24, h * 0.22, h * 0.09, 0, Math.PI * 2); k.fill();
} },
{ title: '蓝色月夜', tag: 'IMG_0607', paint(k, w, h) {
k.fillStyle = lin(k, 0, 0, 0, h, [C.navy, C.navy3, C.blue]); k.fillRect(0, 0, w, h);
k.fillStyle = C.white;
for (let i = 0; i < 18; i++) { const r = 0.25 + hash(i, 5) * 0.55; k.globalAlpha = 0.4 + hash(i, 9) * 0.6; k.beginPath(); k.arc(hash(i, 1) * w, hash(i, 2) * h * 0.6, r, 0, Math.PI * 2); k.fill(); }
k.globalAlpha = 1;
k.fillStyle = C.cream; k.beginPath(); k.arc(w * 0.72, h * 0.3, h * 0.16, 0, Math.PI * 2); k.fill();
k.fillStyle = C.navy3; k.beginPath(); k.arc(w * 0.78, h * 0.26, h * 0.14, 0, Math.PI * 2); k.fill();
k.fillStyle = C.navy; k.beginPath(); k.moveTo(0, h);
k.quadraticCurveTo(w * 0.3, h * 0.62, w * 0.62, h * 0.82); k.quadraticCurveTo(w * 0.85, h * 0.7, w, h * 0.76); k.lineTo(w, h); k.fill();
} },
{ title: '金色麦田', tag: 'IMG_0715', paint(k, w, h) {
k.fillStyle = lin(k, 0, 0, 0, h * 0.5, ['#FFE8A8', '#FFD36B']); k.fillRect(0, 0, w, h);
k.fillStyle = C.coral; k.beginPath(); k.arc(w * 0.3, h * 0.4, h * 0.13, 0, Math.PI * 2); k.fill();
const hy = h * 0.46;
for (let i = 0; i < 9; i++) {
k.fillStyle = i % 2 ? C.yel : '#E8A41F';
k.beginPath(); k.moveTo(w * 0.55, hy); k.lineTo(w * (i / 9) * 2.2 - w * 0.6, h); k.lineTo(w * ((i + 1) / 9) * 2.2 - w * 0.6, h); k.closePath(); k.fill();
}
k.fillStyle = '#E8A41F'; k.fillRect(0, hy - 0.5, w, 1.4);
} },
{ title: '几何 No.5', tag: 'GEO_005', paint(k, w, h) {
k.fillStyle = C.cream; k.fillRect(0, 0, w, h);
const cols = [C.blue, C.coral, C.yel, C.mint, C.navy2], n = 4, m = 3, cw = w / n, ch = h / m;
for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
const id = r * n + c, x = c * cw, y = r * ch, col = cols[Math.floor(hash(id, 4) * 5)];
k.fillStyle = col; k.beginPath();
const t = Math.floor(hash(id, 8) * 3);
if (t === 0) k.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.38, 0, Math.PI * 2);
else if (t === 1) { k.moveTo(x + cw * 0.15, y + ch * 0.85); k.lineTo(x + cw / 2, y + ch * 0.15); k.lineTo(x + cw * 0.85, y + ch * 0.85); }
else { k.moveTo(x, y + ch); k.arc(x, y + ch, Math.min(cw, ch), -Math.PI / 2, 0); }
k.closePath(); k.fill();
}
} },
{ title: '城市灯火', tag: 'IMG_0903', paint(k, w, h) {
k.fillStyle = lin(k, 0, 0, 0, h, ['#3A2A6E', '#7A3F7E', C.coral]); k.fillRect(0, 0, w, h);
let x = 0, i = 0;
while (x < w) {
const bw = w * (0.08 + hash(i, 3) * 0.1), bh = h * (0.3 + hash(i, 6) * 0.5);
k.fillStyle = i % 2 ? C.navy : C.navy2; k.fillRect(x, h - bh, bw - 0.4, bh);
k.fillStyle = C.yel;
for (let yy = h - bh + 2; yy < h - 2; yy += 2.6) for (let xx = x + 1; xx < x + bw - 2; xx += 2.2)
if (hash(xx * 7 + yy, i) > 0.62) k.fillRect(xx, yy, 1, 1.2);
x += bw; i++;
}
} }
];
const ADV = SCENES.length;
const CR = 4;
function paintFront(k, sc, idx) {
const w = CARD_W, h = CARD_H;
rr(k, 0, 0, w, h, CR); k.fillStyle = lin(k, 0, 0, 0, h, ['#FFFFFF', '#F3EEE4']); k.fill();
const pw = w - PIC_PAD * 2, ph = h - PIC_PAD - CAP_H;
k.save(); rr(k, PIC_PAD, PIC_PAD, pw, ph, 2); k.clip();
k.translate(PIC_PAD, PIC_PAD); sc.paint(k, pw, ph);
k.fillStyle = lin(k, 0, 0, 0, ph, ['rgba(255,255,255,0.18)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.12)']);
k.fillRect(0, 0, pw, ph); k.restore();
const cy = h - CAP_H / 2 - 0.6;
k.textBaseline = 'middle'; k.textAlign = 'left';
k.fillStyle = C.navy; k.font = '600 6.4px ' + FONT; k.fillText(sc.title, PIC_PAD + 0.6, cy);
k.textAlign = 'right'; k.fillStyle = C.dim; k.font = '500 4.6px ' + FONT;
k.fillText(sc.tag + ' · ' + String(idx + 1).padStart(2, '0') + '/' + String(SCENES.length).padStart(2, '0'), w - PIC_PAD - 0.4, cy + 0.3);
k.lineWidth = 0.7;
k.strokeStyle = 'rgba(255,255,255,0.95)'; k.beginPath(); k.moveTo(CR, 0.4); k.lineTo(w - CR, 0.4); k.moveTo(0.4, CR); k.lineTo(0.4, h - CR); k.stroke();
k.strokeStyle = 'rgba(15,26,61,0.22)'; k.beginPath(); k.moveTo(CR, h - 0.4); k.lineTo(w - CR, h - 0.4); k.moveTo(w - 0.4, CR); k.lineTo(w - 0.4, h - CR); k.stroke();
}
function paintBack(k) {
const w = CARD_W, h = CARD_H;
rr(k, 0, 0, w, h, CR); k.fillStyle = lin(k, 0, 0, w, h, [C.navy3, C.navy2, C.navy]); k.fill();
k.save(); rr(k, 0, 0, w, h, CR); k.clip();
k.strokeStyle = 'rgba(127,144,196,0.16)'; k.lineWidth = 0.8;
for (let x = -h; x < w; x += 4.5) { k.beginPath(); k.moveTo(x, h); k.lineTo(x + h, 0); k.stroke(); }
k.restore();
rr(k, 3, 3, w - 6, h - 6, 2.5); k.strokeStyle = 'rgba(255,241,214,0.35)'; k.lineWidth = 0.6; k.stroke();
const pal = [C.blue, C.coral, C.yel, C.mint];
for (let i = 0; i < 4; i++) { k.fillStyle = pal[i]; k.beginPath(); k.arc(w / 2 - 7.5 + i * 5, h / 2 - 3 + Math.sin(i * 1.6) * 2.2, 1.7, 0, Math.PI * 2); k.fill(); }
k.fillStyle = 'rgba(255,241,214,0.7)'; k.font = '600 4.6px ' + FONT; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillText('螺旋相册 · 2026', w / 2, h / 2 + 6);
}
let CARDS = null;
function buildCards() {
const mkScaled = (sc, paint) => { const c = mk(Math.ceil(CARD_W * sc), Math.ceil(CARD_H * sc)), k = c.getContext('2d'); k.scale(sc, sc); paint(k); return c; };
const fronts = SCENES.map((s, i) => mkScaled(SS, k => paintFront(k, s, i)));
const blurs = fronts.map(f => { const c = mk(Math.ceil(CARD_W * 0.22), Math.ceil(CARD_H * 0.22)), k = c.getContext('2d'); k.drawImage(f, 0, 0, c.width, c.height); return c; });
const back = mkScaled(SS, paintBack);
const backBlur = mk(Math.ceil(CARD_W * 0.22), Math.ceil(CARD_H * 0.22)); backBlur.getContext('2d').drawImage(back, 0, 0, backBlur.width, backBlur.height);
const SP = 10, shadow = mk(CARD_W + SP * 2, CARD_H + SP * 2), sk = shadow.getContext('2d');
sk.shadowColor = 'rgba(3,6,20,0.85)'; sk.shadowBlur = 7; sk.shadowOffsetX = 2000;
rr(sk, SP - 2000, SP, CARD_W, CARD_H, CR); sk.fillStyle = '#000'; sk.fill();
const blob = mk(64 * SS, 16 * SS), bk = blob.getContext('2d');
bk.scale(SS * 4, SS); const bg = bk.createRadialGradient(8, 8, 0, 8, 8, 8);
bg.addColorStop(0, 'rgba(3,6,20,0.55)'); bg.addColorStop(1, 'rgba(3,6,20,0)'); bk.fillStyle = bg; bk.fillRect(0, 0, 16, 16);
return { fronts, blurs, back, backBlur, shadow, SP, blob };
}
const CT = Math.cos(TILT), ST = Math.sin(TILT);
function project(s) {
const th = s * DTH, x = s * DX;
const y0 = -R * Math.cos(th), z0 = R * Math.sin(th);
const y = y0 * CT + z0 * ST, z = z0 * CT - y0 * ST;
const sc = CAM / (CAM - z);
return { th, x: W / 2 + x * sc, y: AXIS_Y + y * sc, sc, d: clamp((z / R + 1) / 2, 0, 1) };
}
let BG = null;
function buildBg() {
const c = mk(W * SS, H * SS), k = c.getContext('2d');
k.scale(SS, SS);
const lg = k.createLinearGradient(0, 0, 0, H);
lg.addColorStop(0, '#1E2F66'); lg.addColorStop(0.55, C.navy2); lg.addColorStop(1, '#0B1430');
k.fillStyle = lg; k.fillRect(0, 0, W, H);
k.save(); k.translate(W / 2, AXIS_Y); k.scale(1.9, 1);
const glow = k.createRadialGradient(0, 0, 0, 0, 0, 120);
glow.addColorStop(0, 'rgba(59,123,255,0.30)'); glow.addColorStop(0.6, 'rgba(59,123,255,0.08)'); glow.addColorStop(1, 'rgba(59,123,255,0)');
k.fillStyle = glow; k.fillRect(-140, -130, 280, 260); k.restore();
k.save(); k.translate(W / 2, H - 14); k.scale(3.2, 1);
const fl = k.createRadialGradient(0, 0, 0, 0, 0, 60);
fl.addColorStop(0, 'rgba(255,107,92,0.14)'); fl.addColorStop(1, 'rgba(255,107,92,0)');
k.fillStyle = fl; k.fillRect(-60, -60, 120, 120); k.restore();
k.lineWidth = 0.8; k.lineCap = 'round';
let prev = project(S_MIN);
for (let s = S_MIN + 0.08; s <= S_MAX; s += 0.08) {
const q = project(s), a = edgeFade(q.x) * (0.06 + 0.28 * q.d);
k.strokeStyle = 'rgba(160,190,255,' + a.toFixed(3) + ')';
k.beginPath(); k.moveTo(prev.x, prev.y); k.lineTo(q.x, q.y); k.stroke(); prev = q;
}
k.save(); k.translate(W / 2, H / 2); k.scale(W / H, 1);
const vg = k.createRadialGradient(0, 0, H * 0.25, 0, 0, H * 0.78);
vg.addColorStop(0, 'rgba(5,9,26,0)'); vg.addColorStop(1, 'rgba(5,9,26,0.72)');
k.fillStyle = vg; k.fillRect(-W, -H, W * 2, H * 2); k.restore();
return c;
}
function drawCard(k, c) {
const P = c.P, d = P.d, sc = P.sc;
const sx = 0.22 + 0.78 * Math.abs(c.f);
const back = c.f < 0;
const cw = CARD_W, ch = CARD_H;
k.save();
k.translate(P.x, P.y); k.rotate(c.rot); k.scale(sc * sx, sc);
k.globalAlpha = c.fade;
if (d > 0.45) {
const sa = smooth((d - 0.45) / 0.55);
k.globalAlpha = c.fade * sa * 0.75;
const SP = CARDS.SP, off = 3 + 5 * sa;
k.drawImage(CARDS.shadow, -cw / 2 - SP + off * 0.4, -ch / 2 - SP + off, cw + SP * 2, ch + SP * 2);
k.globalAlpha = c.fade;
}
const edge = (1 - Math.abs(c.f)) * 2.4 + 0.8;
rr(k, -cw / 2 + edge * 0.6, -ch / 2 + 0.9, cw, ch, CR); k.fillStyle = back ? '#0A1230' : '#B9B2A4'; k.fill();
const img = back ? CARDS.back : CARDS.fronts[c.scene];
const blr = back ? CARDS.backBlur : CARDS.blurs[c.scene];
k.drawImage(img, -cw / 2, -ch / 2, cw, ch);
const haze = clamp(1 - d * 1.6, 0, 1);
if (haze > 0.01) { k.globalAlpha = c.fade * haze * 0.9; k.drawImage(blr, -cw / 2, -ch / 2, cw, ch); }
rr(k, -cw / 2, -ch / 2, cw, ch, CR);
const dark = clamp((1 - d) * 0.62 + (back ? 0.18 : 0) + (1 - Math.abs(c.f)) * 0.12, 0, 0.82);
k.globalAlpha = c.fade * dark; k.fillStyle = '#0B1536'; k.fill();
if (!back && d > 0.6) {
const sp = smooth((d - 0.6) / 0.4);
const hx = (1 - c.f) * cw * 1.6 - cw * 0.4;
const gl = k.createLinearGradient(hx - 22, -ch / 2, hx + 10, ch / 2);
gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.32)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
k.globalAlpha = c.fade * sp; k.fillStyle = gl; k.fill();
}
k.restore();
}
const S_MIN = -12, S_MAX = 12;
const FLOOR_Y = H - 16;
const edgeFade = px => smooth(clamp((W / 2 + 30 - Math.abs(px - W / 2)) / 110, 0, 1));
const fn = (k, w, h, u) => {
if (!BG) BG = buildBg();
if (!CARDS) CARDS = buildCards();
k.drawImage(BG, 0, 0, W, H);
const t = mod(Math.round(u * 1e6) / 1e6, CYC) / CYC;
const PULSE = 0.8;
const p = ADV * (t - PULSE * Math.sin(t * Math.PI * 2) / (Math.PI * 2));
const list = [];
for (let j = Math.ceil(S_MIN - p); j <= Math.floor(S_MAX - p); j++) {
const s = j + p, P = project(s), Q = project(s + 0.02);
const fade = edgeFade(P.x);
if (fade <= 0.001) continue;
const f = P.d * 2 - 1;
const rot = Math.atan2(Q.y - P.y, Q.x - P.x) * 0.45;
list.push({ P, f, rot, fade, scene: mod(j, SCENES.length) });
}
list.sort((a, b) => a.P.d - b.P.d);
list.forEach(c => {
const a = c.fade * (0.15 + 0.85 * c.P.d) * (0.35 + 0.65 * Math.abs(c.f));
k.globalAlpha = a; const bw = CARD_W * c.P.sc * 1.1, bh = 9 * c.P.sc;
k.drawImage(CARDS.blob, c.P.x - bw / 2, FLOOR_Y - bh / 2 + (c.P.d - 0.5) * 8, bw, bh);
});
k.globalAlpha = 1;
list.forEach(c => drawCard(k, c));
};
return fn;
})();
const BURN_C = [CW * 0.46, CH * 0.52], BURN_N = 120;
const burnR = (a, R, p) => R * (1 + 0.22 * Math.sin(3 * a + 1.3 + p * 2.2) + 0.12 * Math.sin(7 * a + 0.4 - p * 3.1) + 0.06 * Math.sin(13 * a + p * 5));
function burnPath(k, R, p, grow) {
k.beginPath();
for (let i = 0; i <= BURN_N; i++) {
const a = i / BURN_N * Math.PI * 2, r = burnR(a, R, p) + grow;
const x = BURN_C[0] + Math.cos(a) * r, y = BURN_C[1] + Math.sin(a) * r;
i ? k.lineTo(x, y) : k.moveTo(x, y);
}
k.closePath();
}
const SC62 = [scCity, scMtn];
CELLS[61] = abCell((k, w, h, u, a, b) => {
const p = P(u, TA - 0.1, TB + 0.2);
if (p <= 0) return SC62[a](k, w, h);
if (p >= 1) return SC62[b](k, w, h);
const R = 560 * Math.pow(p, 1.7);
SC62[a](k, w, h);
k.save(); k.lineJoin = 'round';
burnPath(k, R, p, 12); k.strokeStyle = 'rgba(40,20,8,.32)'; k.lineWidth = 34; k.stroke();
burnPath(k, R, p, 5); k.strokeStyle = 'rgba(58,28,10,.9)'; k.lineWidth = 12; k.stroke();
burnPath(k, R, p, 1); k.shadowColor = '#FF7A1A'; k.shadowBlur = 12; k.strokeStyle = '#FFB34D'; k.lineWidth = 5; k.stroke();
k.restore();
k.save(); burnPath(k, R, p, -2); k.clip(); SC62[b](k, w, h); k.restore();
const edge = Math.min(1, p * 8, (1 - p) * 8);
k.save(); k.shadowColor = '#FF8A2A'; k.shadowBlur = 6;
for (let i = 0; i < 8; i++) {
const ang = H01(i * 31 + 7) * Math.PI * 2, life = mod(p * 2.5 + H01(i * 17 + 3), 1);
const r = burnR(ang, R, p) + 6 + 24 * life;
const x = BURN_C[0] + Math.cos(ang) * r, y = BURN_C[1] + Math.sin(ang) * r - 10 * life;
k.globalAlpha = (1 - life) * edge; k.fillStyle = '#FFD27A';
k.beginPath(); k.arc(x, y, 2.2 - 1.2 * life, 0, 7); k.fill();
}
k.restore();
});
const DM_ROWS = [
{ y: 30, span: 720, n: 1, items: [['前方高能', 0, C.white], ['哈哈哈哈哈哈', 0.5, C.white]] },
{ y: 54, span: 780, n: 1, items: [['这个转场好看', 0.2, C.yel], ['第一！', 0.72, C.white]] },
{ y: 78, span: 700, n: 2, items: [['求 BGM', 0.1, C.white], ['泪目', 0.45, C.mint], ['awsl', 0.8, C.white]] },
{ y: 102, span: 840, n: 1, items: [['我来了我来了', 0.35, C.white, true], ['镜头好稳', 0.85, C.coral]] },
{ y: 126, span: 760, n: 1, items: [['画质好清楚', 0.05, C.white], ['打卡', 0.6, C.white]] }
];
const DM_PX = 160;
function dmPerson(k, bob, grow) {
k.beginPath(); k.arc(DM_PX, 120 + bob, 24 + grow, 0, 7);
k.moveTo(DM_PX - 74 - grow, CH); k.bezierCurveTo(DM_PX - 72 - grow, 158 + bob - grow, DM_PX - 30, 150 + bob - grow, DM_PX, 150 + bob - grow);
k.bezierCurveTo(DM_PX + 30, 150 + bob - grow, DM_PX + 72 + grow, 158 + bob - grow, DM_PX + 74 + grow, CH); k.closePath();
}
CELLS[62] = (k, w, h, u) => {
u = snapU(u);
pnSea(k, 0, w, h, u, false);
const bob = 2 * Math.sin(2 * Math.PI * 2 * u / CYC);
k.fillStyle = C.navy2; dmPerson(k, bob, 0); k.fill();
k.fillStyle = C.navy; k.beginPath(); k.arc(DM_PX, 112 + bob, 25, Math.PI, 0); k.fill();
k.fillStyle = 'rgba(8,14,40,.45)'; k.fillRect(0, h - 22, w, 22);
k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(36, h - 12, w - 110, 3); k.fillStyle = C.coral; k.fillRect(36, h - 12, (w - 110) * 0.42, 3);
k.fillStyle = '#fff'; k.beginPath(); k.moveTo(14, h - 17); k.lineTo(24, h - 11); k.lineTo(14, h - 5); k.closePath(); k.fill();
k.strokeStyle = '#fff'; k.lineWidth = 1.2; rr(k, w - 56, h - 19, 22, 16, 4); k.stroke(); txt(k, '弹', w - 45, h - 11, `600 11px ${JP}`, '#fff', 'center', 'middle');
TK.setTransform(1, 0, 0, 1, 0, 0); TK.clearRect(0, 0, CW, CH);
TK.font = `600 15px ${JP}`; TK.textAlign = 'left'; TK.textBaseline = 'alphabetic'; TK.lineJoin = 'round';
for (const row of DM_ROWS) for (const [s, off, col, own] of row.items) {
const x = CW + 20 - mod((u / CYC) * row.n * row.span + off * row.span, row.span);
TK.strokeStyle = 'rgba(0,0,0,.6)'; TK.lineWidth = 3; TK.strokeText(s, x, row.y);
TK.fillStyle = col; TK.fillText(s, x, row.y);
if (own) { const tw0 = TK.measureText(s).width; TK.strokeStyle = '#fff'; TK.lineWidth = 1.5; rr(TK, x - 5, row.y - 16, tw0 + 10, 21, 4); TK.stroke(); }
}
TK.globalCompositeOperation = 'destination-out'; TK.filter = 'blur(3px)'; TK.fillStyle = '#000';
dmPerson(TK, bob, 8); TK.fill();
TK.globalCompositeOperation = 'source-over'; TK.filter = 'none';
k.drawImage(TMP, 0, 0);
};
const QC = { x: 270, y: 104, w: 380, h: 172 };
const QC_L1 = '好的设计，', QC_L2 = '是把不必要的都拿掉。', QC_KEY = '不必要的', QC_BY = '— 设计笔记 · 第 12 页';
CELLS[63] = (k, w, h, u) => {
u = snapU(u);
stage(k);
const pin = P(u, 0, 0.45), pout = P(u, 4.0, 4.45);
if (pin <= 0 || pout >= 1) return;
const sc = (pin < 1 ? backOut(pin, 1.4) : 1) * (1 - 0.12 * eIn(pout));
k.save(); k.globalAlpha = 1 - pout; k.translate(QC.x, QC.y); k.scale(sc, sc);
k.fillStyle = 'rgba(0,0,0,.28)'; rr(k, -QC.w / 2 + 4, -QC.h / 2 + 8, QC.w, QC.h, 14); k.fill();
k.fillStyle = C.cream; rr(k, -QC.w / 2, -QC.h / 2, QC.w, QC.h, 14); k.fill();
const L = -QC.w / 2 + 64, top = -QC.h / 2;
const pq = P(u, 0.35, 0.85);
if (pq > 0) {
const dy = -60 * (1 - spring(pq * 1.1, 16, 6));
k.save(); k.globalAlpha *= Math.min(1, pq * 4);
txt(k, '“', L - 40, top + 78 + dy, `900 96px Georgia, ${JP}`, C.coral, 'left', 'alphabetic');
k.restore();
}
const FONT = `700 28px ${JP}`;
const line = (parts, y, t0) => {
const q = eOut(P(u, t0, t0 + 0.4)); if (q <= 0) return;
k.save(); k.globalAlpha *= q; let x = L;
for (const [s, gap] of parts) { x += gap; txt(k, s, x, y + 14 * (1 - q), FONT, C.navy); x += tw(k, s, FONT); }
k.restore();
};
const QC_GAP = 8, QC_PAD = 3;
const i0 = QC_L2.indexOf(QC_KEY), pre = QC_L2.slice(0, i0), post = QC_L2.slice(i0 + QC_KEY.length);
const kx = L + tw(k, pre, FONT) + QC_GAP, kw = tw(k, QC_KEY, FONT);
const pk = eIOs(P(u, 1.75, 2.2));
if (pk > 0) { k.fillStyle = C.yel; k.fillRect(kx - QC_PAD, top + 92, (kw + QC_PAD * 2) * pk, 32); }
line([[QC_L1, 0]], top + 76, 0.85); line([[pre, 0], [QC_KEY, QC_GAP], [post, QC_GAP]], top + 118, 1.1);
const pb = P(u, 2.3, 2.7);
if (pb > 0) { k.save(); k.globalAlpha *= pb; txt(k, QC_BY, QC.w / 2 - 28, QC.h / 2 - 22, `500 14px ${JP}`, C.navy3, 'right'); k.restore(); }
k.restore();
};
const ZC_BIG = [432, 60, 56], ZC_R = 18, ZC_Z = 3;
CELLS[64] = (k, w, h, u) => {
u = snapU(u);
const a = 2 * Math.PI * u / CYC;
const px = 196 + 92 * Math.sin(a), py = 142 + 26 * Math.sin(2 * a);
pnCity(k, 0, w, h, u, false);
const [bx, by, br] = ZC_BIG;
const dx = bx - px, dy = by - py, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
k.strokeStyle = 'rgba(255,255,255,.85)'; k.lineWidth = 1.5; k.setLineDash([4, 4]);
k.beginPath(); k.moveTo(px + ux * ZC_R, py + uy * ZC_R); k.lineTo(bx - ux * br, by - uy * br); k.stroke(); k.setLineDash([]);
k.save(); k.beginPath(); k.arc(bx, by, br, 0, 7); k.clip();
k.translate(bx, by); k.scale(ZC_Z, ZC_Z); k.translate(-px, -py);
pnCity(k, 0, w, h, u, false);
k.restore();
k.save(); k.shadowColor = 'rgba(0,0,0,.45)'; k.shadowBlur = 10;
k.strokeStyle = '#fff'; k.lineWidth = 4; k.beginPath(); k.arc(bx, by, br, 0, 7); k.stroke(); k.restore();
k.strokeStyle = C.yel; k.lineWidth = 2.5; k.beginPath(); k.arc(px, py, ZC_R, 0, 7); k.stroke();
k.fillStyle = 'rgba(15,26,61,.8)'; rr(k, bx - 52, by + br + 8, 104, 22, 11); k.fill();
txt(k, `×${ZC_Z}  ·  ${Math.round(px)}, ${Math.round(py)}`, bx, by + br + 19, `600 12px ${DISP}`, '#fff', 'center', 'middle');
};
const DU_T = [0.4, 2.75], DU_D = [0.2, 0.4, 0.8], DU_COL = [C.blue, C.coral, C.mint];
CELLS[65] = (k, w, h, u) => {
stage(k);
const x0 = 172, x1 = 472, S = 34, ys = [44, 102, 160];
DU_D.forEach((d, i) => {
const y = ys[i];
txt(k, d.toFixed(1) + ' 秒', 28, y + 1, `700 26px ${JP}`, DU_COL[i], 'left', 'middle');
k.strokeStyle = C.navy2; k.lineWidth = 6; k.lineCap = 'round'; k.beginPath(); k.moveTo(x0, y); k.lineTo(x1, y); k.stroke();
const bl = d * 250, by = y + 24;
k.fillStyle = C.navy2; rr(k, x0, by - 3, bl, 6, 3); k.fill();
DU_T.forEach(s => {
const p = P(u, s, s + d), a = u < s ? 0 : 1 - P(u, s + d + 0.6, s + d + 0.9);
if (a > 0) { k.globalAlpha = a; k.fillStyle = DU_COL[i]; rr(k, x0, by - 3, Math.max(6, bl * p), 6, 3); k.fill(); k.globalAlpha = 1; }
});
const f = eOut(P(u, DU_T[0], DU_T[0] + d)) - eOut(P(u, DU_T[1], DU_T[1] + d));
k.fillStyle = DU_COL[i]; rr(k, x0 + f * (x1 - x0) - S / 2, y - S / 2, S, S, 10); k.fill();
});
};
const DL_S = 0.5, DL_DL = [0, 0.15, 0.3, 0.45], DL_D = 0.5, DL_OUT = [3.5, 3.9], DL_SC = 170;
CELLS[66] = (k, w, h, u) => {
stage(k);
const t = u - DL_S, gx = 132, fade = 1 - P(u, DL_OUT[0], DL_OUT[1]);
[0, 0.5, 1].forEach(s => { const x = gx + s * DL_SC; k.fillStyle = C.navy2; k.fillRect(x - 0.5, 18, 1, 166); txt(k, s + ' 秒', x, 198, `500 11px ${JP}`, C.dim, 'center', 'middle'); });
DL_DL.forEach((dl, i) => {
const y = 34 + i * 44, x = gx + dl * DL_SC, p = P(t, dl, dl + DL_D);
txt(k, dl + ' 秒', 26, y + 1, `700 18px ${JP}`, PAL[i], 'left', 'middle');
if (dl > 0) { k.strokeStyle = C.navy3; k.lineWidth = 2; k.setLineDash([4, 5]); k.beginPath(); k.moveTo(gx, y); k.lineTo(x, y); k.stroke(); k.setLineDash([]); }
k.fillStyle = C.navy2; rr(k, x, y - 7, DL_D * DL_SC, 14, 7); k.fill();
if (p > 0 && fade > 0) { k.globalAlpha = fade; k.fillStyle = PAL[i]; rr(k, x, y - 7, Math.max(14, DL_D * DL_SC * p), 14, 7); k.fill(); k.globalAlpha = 1; }
const e = eOut(p);
if (e * fade > 0) { k.globalAlpha = e * fade; k.fillStyle = PAL[i]; rr(k, 400 - 30 * (1 - e), y - 15, 110, 30, 8); k.fill(); k.globalAlpha = 1; }
});
const end = DL_DL[3] + DL_D, pa = t < 0 ? 0 : 1 - P(t, end + 0.2, end + 0.5);
if (pa > 0) { const x = gx + Math.min(t, end) * DL_SC; k.globalAlpha = pa; k.fillStyle = C.white; k.fillRect(x - 1, 14, 2, 172); k.beginPath(); k.arc(x, 14, 4, 0, 7); k.fill(); k.globalAlpha = 1; }
};
const SP_W = 14, SP_Z = [0.3, 0.6, 1], SP_T = [0.35, 2.7], SP_DUR = 2.0;
const spX = (t, z) => {
if (t <= 0) return 0;
if (z >= 1) return 1 - Math.exp(-SP_W * t) * (1 + SP_W * t);
const wd = SP_W * Math.sqrt(1 - z * z);
return 1 - Math.exp(-z * SP_W * t) * (Math.cos(wd * t) + z * SP_W / wd * Math.sin(wd * t));
};
const spS = (t, z) => t >= SP_DUR ? 1 : lerp(spX(t, z), 1, smooth(P(t, SP_DUR - 0.3, SP_DUR)));
CELLS[67] = (k, w, h, u) => {
stage(k);
const x0 = 140, x1 = 340, D = x1 - x0, R = 15, ys = [46, 104, 162], gx = 440, gw = 80, gT = 1.2;
k.strokeStyle = C.dim; k.lineWidth = 1.5; k.setLineDash([4, 5]); k.beginPath(); k.moveTo(x1, 18); k.lineTo(x1, 190); k.stroke(); k.setLineDash([]);
SP_Z.forEach((z, i) => {
const y = ys[i], col = PAL[i];
txt(k, '阻尼比 ' + z, 24, y + 1, `700 15px ${JP}`, col, 'left', 'middle');
k.strokeStyle = C.navy2; k.lineWidth = 6; k.lineCap = 'round'; k.beginPath(); k.moveTo(x0, y); k.lineTo(x1 + 70, y); k.stroke();
const f = u < SP_T[1] ? spS(u - SP_T[0], z) : 1 - spS(u - SP_T[1], z);
k.fillStyle = col; k.beginPath(); k.arc(x0 + f * D, y, R, 0, 7); k.fill();
const gy = v => y + 16 - v * 26;
k.fillStyle = C.navy2; rr(k, gx - 6, y - 24, gw + 12, 48, 8); k.fill();
k.strokeStyle = C.navy3; k.lineWidth = 1; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(gx, gy(1)); k.lineTo(gx + gw, gy(1)); k.stroke(); k.setLineDash([]);
k.strokeStyle = col; k.lineWidth = 2; k.beginPath();
for (let j = 0; j <= 60; j++) { const tt = j / 60 * gT, px = gx + j / 60 * gw, py = gy(spX(tt, z)); j ? k.lineTo(px, py) : k.moveTo(px, py); }
k.stroke();
const lt = u - SP_T[0], da = lt < 0 ? 0 : 1 - P(lt, gT, gT + 0.3);
if (da > 0) { const tt = Math.min(lt, gT); k.globalAlpha = da; k.fillStyle = C.white; k.beginPath(); k.arc(gx + tt / gT * gw, gy(spX(tt, z)), 3.5, 0, 7); k.fill(); k.globalAlpha = 1; }
});
};
return { width: 539, height: 208, cycle: 4.7, cells: CELLS, fonts: [] };
});
