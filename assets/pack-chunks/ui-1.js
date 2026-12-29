MotionPrompt.chunk("ui", function () {
const CW = 542, CH = 191, CYC = 4.5;
const C = {
bg: '#f5f3f1', card: '#ffffff', border: '#dcdbdb', dot: '#dddddd', url: '#eeeeeb', sep: '#ecebe9',
line: '#e6e4e3', line2: '#d6d4d2', block: '#f0efed', ink: '#111111', en: '#7b7975', hint: '#868482',
blue: '#1f5ae8', lb: '#eef3fe', mb: '#cad9f9', sb: '#a3bef7', scroll: '#c9c7c5', dark: '#26282c'
};
const JP = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans", sans-serif';
const NUMF = 'system-ui,-apple-system,"Helvetica Neue",sans-serif';
let X = null;
const ui = draw => (k, w, h, u) => { X = k; k.fillStyle = C.card; k.fillRect(0, 0, w, h); draw(w, h, u); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function fillRR(x, y, w, h, r, c) { rr(x, y, w, h, r); X.fillStyle = c; X.fill(); }
function strokeRR(x, y, w, h, r, c, lw = 1.5) { rr(x, y, w, h, r); X.strokeStyle = c; X.lineWidth = lw; X.stroke(); }
function bar(x, y, w, c = C.line, h = 9) { fillRR(x, y, w, h, h / 2, c); }
function text(s, x, y, size, color, weight = 500, align = 'left', font = JP) { X.font = `${weight} ${size}px ${font}`; X.fillStyle = color; X.textAlign = align; X.textBaseline = 'middle'; X.fillText(s, x, y); }
function tw(s, size, weight = 500, font = JP) { X.font = `${weight} ${size}px ${font}`; return X.measureText(s).width; }
function circle(x, y, r, c) { X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fillStyle = c; X.fill(); }
function ring(x, y, r, c, lw = 2) { X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.strokeStyle = c; X.lineWidth = lw; X.stroke(); }
function shadowed(fn, blur = 18, oy = 6, a = .14) { X.save(); X.shadowColor = `rgba(20,24,40,${a})`; X.shadowBlur = blur; X.shadowOffsetY = oy; fn(); X.restore(); }
function chevron(x, y, s, rot, c, lw = 2.2) { X.save(); X.translate(x, y); X.rotate(rot); X.beginPath(); X.moveTo(-s, -s / 2); X.lineTo(0, s / 2); X.lineTo(s, -s / 2); X.strokeStyle = c; X.lineWidth = lw; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); X.restore(); }
function check(x, y, s, c, lw = 2.6) { X.beginPath(); X.moveTo(x - s, y); X.lineTo(x - s * .3, y + s * .7); X.lineTo(x + s, y - s * .7); X.strokeStyle = c; X.lineWidth = lw; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); }
function mountains(x, y, w, h, tint = 0) {
X.save(); rr(x, y, w, h, 8); X.clip();
X.fillStyle = tint ? '#e3ebfd' : C.lb; X.fillRect(x, y, w, h);
X.fillStyle = C.mb; X.beginPath(); X.moveTo(x, y + h); X.lineTo(x + w * .28, y + h * .42); X.lineTo(x + w * .5, y + h * .72); X.lineTo(x + w * .72, y + h * .35); X.lineTo(x + w, y + h * .8); X.lineTo(x + w, y + h); X.fill();
X.fillStyle = C.sb; X.beginPath(); X.moveTo(x + w * .3, y + h); X.lineTo(x + w * .55, y + h * .62); X.lineTo(x + w * .8, y + h); X.fill();
circle(x + w * .82, y + h * .26, Math.min(w, h) * .09, C.mb);
X.restore();
}
function track(keys, t) {
if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
for (let i = 1; i < keys.length; i++) { const a = keys[i - 1], b = keys[i]; if (t <= b[0]) { const k = eio((t - a[0]) / (b[0] - a[0] || 1)); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } }
const l = keys[keys.length - 1]; return [l[1], l[2]];
}
function ripple(x, y, clicks, t) {
for (const c of clicks) { const k = (t - c) / .45; if (k >= 0 && k <= 1) { ring(x, y, 7 + 22 * eo(k), `rgba(31,90,232,${.75 * (1 - k)})`, 3); } }
}
function pointer(keys, clicks, t) {
const [x, y] = track(keys, t);
ripple(x, y, clicks, t);
const pressed = clicks.some(c => t >= c - .07 && t < c + .1);
X.save(); X.translate(x, y); const s = pressed ? 1.0 : 1.18; X.scale(s, s);
X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 22); X.lineTo(5.5, 17); X.lineTo(9.5, 26); X.lineTo(13, 24.5); X.lineTo(9, 15.8); X.lineTo(16, 15.8); X.closePath();
X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 3; X.stroke(); X.fillStyle = '#111'; X.fill();
X.restore();
}
function finger(keys, downs, t, visible) {
if (!visible) return; const [x, y] = track(keys, t);
ripple(x, y, downs, t);
circle(x, y, 17, 'rgba(17,17,17,.24)'); ring(x, y, 17, 'rgba(255,255,255,.95)', 2.5);
}
function pageLines(x, y, w) { bar(x, y, w * .45, C.line2, 11); bar(x, y + 24, w, C.line); bar(x, y + 42, w * .78, C.line); }
const CELLS = [];
const COOK_back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
CELLS[48] = ui((w, h, t) => {
pageLines(40, 20, 462);
for (let i = 0; i < 3; i++) fillRR(40 + i * 160, 80, 142, 70, 8, C.block);
const up = COOK_back(seg(t, .3, .9)), out = Math.pow(seg(t, 2.55, 2.95), 3);
const a = seg(t, .3, .6) * (1 - out);
if (a <= 0) return;
const cx = 91, cw = 360, ch = 74, y0 = 108;
const y = lerp(h + 10, y0, up) + (h + 10 - y0) * out;
X.save(); X.globalAlpha = a;
shadowed(() => fillRR(cx, y, cw, ch, 12, '#fff'), 18, 6, .16);
const ip = seg(t, .5, 1.1), wg = seg(t, 1.2, 1.8);
const rot = -.6 * (1 - COOK_back(ip)) + .3 * Math.sin(wg * Math.PI * 4) * (1 - wg), sc = .4 + .6 * COOK_back(ip);
X.save(); X.translate(cx + 34, y + 37); X.rotate(rot); X.scale(sc, sc);
circle(0, 0, 16, '#d9a066'); circle(12, -10, 6, '#fff');
[[-6, -4], [5, 5], [-3, 8], [2, -7], [9, 1]].forEach(([dx, dy]) => circle(dx, dy, 2.4, '#7a4a21'));
X.restore();
text('本网站使用 Cookie', cx + 62, y + 26, 14, C.ink, 800);
bar(cx + 62, y + 42, 130, C.line, 7); bar(cx + 62, y + 54, 90, C.line, 7);
fillRR(cx + 222, y + 22, 56, 30, 8, '#fff'); strokeRR(cx + 222, y + 22, 56, 30, 8, C.line2, 1);
text('仅必要', cx + 250, y + 37, 12, C.ink, 600, 'center');
const bp = t >= 2.4 && t < 2.48 ? .92 : t >= 2.48 && t < 2.63 ? lerp(.92, 1, (t - 2.48) / .15) : 1;
X.save(); X.translate(cx + 317, y + 37); X.scale(bp, bp);
fillRR(-33, -15, 66, 30, 8, C.blue); text('全部同意', 0, 0, 12, '#fff', 700, 'center');
X.restore();
X.restore();
pointer([[0, w + 30, h + 30], [1.2, w + 30, h + 30], [2.2, 410, 147], [2.6, 410, 147], [3.4, w + 30, h + 30]], [2.4], t);
});
const FAB_ITEMS = ['新建笔记', '拍照', '分享链接'];
const FAB_back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
CELLS[49] = ui((w, h, t) => {
pageLines(30, 20, 400);
for (let i = 0; i < 3; i++) fillRR(30, 82 + i * 34, 400, 26, 6, C.block);
const op = eo(seg(t, .9, 1.2)) * (1 - eio(seg(t, 3.2, 3.45)));
if (op > 0) { X.fillStyle = `rgba(18,20,28,${.35 * op})`; X.fillRect(0, 0, w, h); }
const fx = 490, fy = 158;
const hv = seg(t, 1.9, 2.05) * (1 - seg(t, 2.6, 2.75));
FAB_ITEMS.forEach((s, i) => {
const k = FAB_back(seg(t, 1.0 + i * .06, 1.3 + i * .06)) * (1 - eio(seg(t, 3.2 + (2 - i) * .05, 3.4 + (2 - i) * .05)));
if (k <= .01) return;
const y = fy - 44 * (i + 1) + 12 * (1 - k), sc = .3 + .7 * k;
X.save(); X.globalAlpha = clamp(k);
const lw = tw(s, 12, 600) + 20;
fillRR(fx - 28 - lw, y - 12, lw, 24, 12, '#fff'); text(s, fx - 28 - lw / 2, y, 12, C.ink, 600, 'center');
X.translate(fx, y); X.scale(sc, sc);
shadowed(() => circle(0, 0, 16, i === 1 && hv > 0 ? C.lb : '#fff'), 10, 3, .2);
if (i === 0) fillRR(-5, -6, 10, 12, 2, C.blue);
else if (i === 1) { fillRR(-7, -4, 14, 10, 2, C.blue); circle(0, 1, 3, '#fff'); }
else { circle(-4, 0, 2.5, C.blue); circle(4, -4, 2.5, C.blue); circle(4, 4, 2.5, C.blue); }
X.restore();
});
shadowed(() => circle(fx, fy, 22, C.blue), 14, 5, .25);
X.save(); X.translate(fx, fy); X.rotate(Math.PI * .75 * op);
X.strokeStyle = '#fff'; X.lineWidth = 2.6; X.lineCap = 'round';
X.beginPath(); X.moveTo(-9, 0); X.lineTo(9, 0); X.moveTo(0, -9); X.lineTo(0, 9); X.stroke();
X.restore();
pointer([[0, w + 30, h + 30], [.8, fx, fy + 2], [1.0, fx, fy + 2], [1.9, fx, 72], [2.6, fx, 72], [3.1, fx, fy + 2], [3.3, fx, fy + 2], [4.4, w + 30, h + 30]], [.9, 3.2], t);
});
const RING_LAB = ['海边', '山林', '夜空', '午后', '城市', '森林', '湖畔', '沙漠'];
CELLS[50] = ui((w, h, t) => {
X.fillStyle = C.bg; X.fillRect(0, 0, w, h);
const cx = 271, cy = 90, R = 190, N = 8, CWD = 84, CHT = 108;
const base = -Math.PI * 2 * t / 24 + (Math.PI * 2 * CYC / 24) * eio(seg(t, 1.6, 2.6));
X.fillStyle = 'rgba(20,24,40,.06)'; X.beginPath(); X.ellipse(cx, cy + 74, R + 30, 14, 0, 0, Math.PI * 2); X.fill();
const cards = RING_LAB.map((lab, i) => { const th = base + i * Math.PI * 2 / N; return { lab, i, z: Math.cos(th), x: cx + R * Math.sin(th) }; });
cards.sort((a, b) => a.z - b.z);
cards.forEach(({ lab, i, z, x }) => {
const d = (z + 1) / 2, s = .55 + .45 * d, sx = s * (.3 + .7 * Math.abs(z));
X.save(); X.translate(x, cy - 14 * (1 - d)); X.scale(sx, s);
if (z >= 0) {
shadowed(() => fillRR(-CWD / 2, -CHT / 2, CWD, CHT, 8, '#fff'), 10, 4, .14);
mountains(-CWD / 2 + 7, -CHT / 2 + 7, CWD - 14, 64, i % 2);
text(lab, 0, CHT / 2 - 18, 14, C.ink, 700, 'center');
} else {
fillRR(-CWD / 2, -CHT / 2, CWD, CHT, 8, '#e4e2df');
}
const dim = .45 * (1 - d);
if (dim > 0) fillRR(-CWD / 2, -CHT / 2, CWD, CHT, 8, `rgba(20,24,40,${dim})`);
X.restore();
});
finger([[0, 190, 100], [1.6, 190, 100], [2.6, 350, 100]], [1.6], t, t > 1.4 && t < 2.7);
});
const SIDE_ITEMS = ['首页', '报表', '消息', '设置'];
CELLS[51] = ui((w, h, t) => {
const col = eio(seg(t, .95, 1.4)) * (1 - eio(seg(t, 2.95, 3.4)));
const sw = lerp(150, 52, col);
const txa = t < 2.95 ? 1 - seg(t, .95, 1.15) : seg(t, 3.2, 3.4);
X.fillStyle = C.block; X.fillRect(0, 0, sw, h);
X.fillStyle = C.line; X.fillRect(sw - 1, 0, 1, h);
X.save(); X.beginPath(); X.rect(0, 0, sw - 1, h); X.clip();
fillRR(15, 12, 22, 22, 6, C.blue);
X.save(); X.globalAlpha = txa; text('控制台', 46 - 8 * (1 - txa), 23, 13, C.ink, 800); X.restore();
SIDE_ITEMS.forEach((s, i) => {
const y = 58 + i * 30, on = i === 1;
if (on) fillRR(8, y - 12, sw - 16, 24, 6, C.lb);
const ic = on ? C.blue : C.hint;
if (i === 0) fillRR(19, y - 7, 14, 14, 3, ic);
else if (i === 1) { for (let b = 0; b < 3; b++) X.fillStyle = ic, X.fillRect(19 + b * 5, y + 7 - (6 + b * 4), 3.5, 6 + b * 4); }
else if (i === 2) { strokeRR(19, y - 6, 14, 12, 2, ic, 1.8); }
else ring(26, y, 6, ic, 2.2);
X.save(); X.globalAlpha = txa; text(s, 44 - 8 * (1 - txa), y, 13, on ? C.blue : C.ink, on ? 700 : 500); X.restore();
});
const tbx = sw - 26, tby = h - 24;
fillRR(tbx - 13, tby - 13, 26, 26, 8, '#fff'); strokeRR(tbx - 13, tby - 13, 26, 26, 8, C.line2, 1);
chevron(tbx, tby, 4.5, Math.PI / 2 + Math.PI * col, C.ink, 2);
X.restore();
const mx = sw + 16, mw = w - 16 - mx;
bar(mx, 16, 120, C.line2, 11);
const cw = (mw - 24) / 3;
for (let i = 0; i < 3; i++) {
const x = mx + i * (cw + 12);
fillRR(x, 40, cw, 56, 8, '#fff'); strokeRR(x, 40, cw, 56, 8, C.line, 1);
bar(x + 12, 54, Math.min(60, cw - 24), C.line, 7);
text(['1,284', '86%', '32'][i], x + 12, 78, 16, C.ink, 800, 'left', NUMF);
}
fillRR(mx, 108, mw, 70, 8, C.block);
const pts = [.7, .5, .62, .35, .45, .2, .3];
X.beginPath(); pts.forEach((v, i) => { const px = mx + 14 + (mw - 28) * i / (pts.length - 1), py = 116 + 54 * v; i ? X.lineTo(px, py) : X.moveTo(px, py); });
X.strokeStyle = C.blue; X.lineWidth = 2.2; X.lineJoin = 'round'; X.stroke();
pointer([[0, w + 30, h + 30], [.8, 126, 169], [1.0, 126, 169], [1.8, 330, 150], [2.7, 28, 169], [3.05, 28, 169], [4.4, w + 30, h + 30]], [.9, 2.9], t);
});
CELLS[52] = (function () {
const W = 542, H = 191, CYC = 4.5;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const PAL = {
bgTop: '#f7f5f2', bgBot: '#e9e5df', vignette: '70,60,48',
plateTop: '#e4e0da', plateBot: '#f3f1ed',
faceHi: '#fdfdfc', faceLo: '#d8d5d0', sideHi: '#cfcbc5', sideLo: '#9e9992',
ink: '#111111', ink2: '#4a4d55', hint: '#868482', tickOff: '#cdc9c3', tickOn: '#2c2f36',
blue: '#1f5ae8', glow: '31,90,232', hot: '#9fc0ff', shadow: '40,32,24'
};
const CX = 190, CY = 94;
const KR = 45, KT = 7;
const TRACK = 60;
const T_IN = 69, T_OUT = 76, T_MAJ = 66;
const PLATE = 86;
const A0 = Math.PI * 0.75, SWEEP = Math.PI * 1.5;
const VMIN = 0, VMAX = 100, STEP = 2;
const S = 3;
const clamp = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rgba = (c, a) => `rgba(${c},${a})`;
const hs = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const ang = v => A0 + (v - VMIN) / (VMAX - VMIN) * SWEEP;
function mk(draw) {
const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
const x = c.getContext('2d'); x.scale(S, S); draw(x); return c;
}
function background(x) {
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const vg = x.createRadialGradient(W * 0.48, H * 0.45, H * 0.35, W * 0.48, H * 0.45, W * 0.62);
vg.addColorStop(0, rgba(PAL.vignette, 0)); vg.addColorStop(1, rgba(PAL.vignette, 0.16));
x.fillStyle = vg; x.fillRect(0, 0, W, H);
}
function plate(x) {
const gr = x.createLinearGradient(0, CY - PLATE, 0, CY + PLATE);
gr.addColorStop(0, PAL.plateTop); gr.addColorStop(1, PAL.plateBot);
x.beginPath(); x.arc(CX, CY, PLATE, 0, Math.PI * 2); x.fillStyle = gr; x.fill();
for (let i = 0; i < 6; i++) {
x.beginPath(); x.arc(CX, CY + 1.2 + i * 0.5, PLATE - 1 - i * 1.4, Math.PI * 1.08, Math.PI * 1.92);
x.strokeStyle = rgba(PAL.shadow, 0.07 - i * 0.01); x.lineWidth = 2.2; x.stroke();
}
x.beginPath(); x.arc(CX, CY, PLATE + 0.6, Math.PI * 0.12, Math.PI * 0.88);
x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1.2; x.stroke();
x.beginPath(); x.arc(CX, CY, PLATE, Math.PI * 1.15, Math.PI * 1.85);
x.strokeStyle = rgba(PAL.shadow, 0.14); x.lineWidth = 1; x.stroke();
x.font = `600 10px ${SANS}`; x.fillStyle = PAL.hint; x.textAlign = 'center'; x.textBaseline = 'middle';
const lab = (v, s) => { const a = ang(v) + (v === VMIN ? -0.26 : 0.26); x.fillText(s, CX + Math.cos(a) * 71, CY + Math.sin(a) * 71); };
lab(VMIN, '0'); lab(VMAX, '100');
}
const TCY = CY - 3, BCY = TCY + KT;
function knob(x) {
const sideGr = x.createLinearGradient(CX - KR, 0, CX + KR, 0);
sideGr.addColorStop(0, '#dcd8d2'); sideGr.addColorStop(0.45, '#bcb7b0'); sideGr.addColorStop(1, '#8e8982');
const body = () => { x.beginPath(); x.arc(CX, BCY, KR, 0, Math.PI); x.lineTo(CX - KR, TCY); x.arc(CX, TCY, KR, Math.PI, 0); x.closePath(); };
x.save(); x.shadowColor = rgba(PAL.shadow, 0.28); x.shadowBlur = 18; x.shadowOffsetY = 8;
body(); x.fillStyle = sideGr; x.fill(); x.restore();
x.save(); x.shadowColor = rgba(PAL.shadow, 0.35); x.shadowBlur = 4; x.shadowOffsetY = 2;
body(); x.fillStyle = sideGr; x.fill(); x.restore();
x.beginPath(); x.arc(CX, BCY, KR - 0.4, Math.PI * 0.08, Math.PI * 0.92); x.strokeStyle = rgba(PAL.shadow, 0.3); x.lineWidth = 0.8; x.stroke();
const face = () => { x.beginPath(); x.arc(CX, TCY, KR - 0.5, 0, Math.PI * 2); };
const fg = x.createRadialGradient(CX - 16, TCY - 18, 4, CX, TCY, KR * 1.15);
fg.addColorStop(0, PAL.faceHi); fg.addColorStop(0.6, '#ecebe8'); fg.addColorStop(1, PAL.faceLo);
face(); x.fillStyle = fg; x.fill();
x.save(); face(); x.clip();
for (let r = 1.5, i = 0; r < KR - 1; r += 0.55, i++) {
const v = hs(i, 7);
x.beginPath(); x.arc(CX, TCY, r, 0, Math.PI * 2);
x.strokeStyle = v > 0.5 ? `rgba(255,255,255,${0.10 + v * 0.18})` : rgba(PAL.shadow, 0.025 + v * 0.06);
x.lineWidth = 0.35; x.stroke();
}
const wedge = (a, hw, col) => { x.beginPath(); x.moveTo(CX, TCY); x.arc(CX, TCY, KR, a - hw, a + hw); x.closePath(); x.fillStyle = col; x.fill(); };
for (let j = 1; j <= 5; j++) {
wedge(-Math.PI * 0.75, 0.07 * j, 'rgba(255,255,255,0.07)'); wedge(Math.PI * 0.25, 0.07 * j, 'rgba(255,255,255,0.05)');
wedge(-Math.PI * 0.25, 0.06 * j, rgba(PAL.shadow, 0.018)); wedge(Math.PI * 0.75, 0.06 * j, rgba(PAL.shadow, 0.018));
}
const sp = x.createRadialGradient(CX - 17, TCY - 19, 0, CX - 17, TCY - 19, 24);
sp.addColorStop(0, 'rgba(255,255,255,0.85)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(CX - KR, TCY - KR, KR * 2, KR * 2);
x.restore();
const bev = x.createLinearGradient(CX - KR, TCY - KR, CX + KR, TCY + KR);
bev.addColorStop(0, 'rgba(255,255,255,1)'); bev.addColorStop(0.5, 'rgba(255,255,255,0.15)'); bev.addColorStop(1, rgba(PAL.shadow, 0.28));
face(); x.strokeStyle = bev; x.lineWidth = 1.2; x.stroke();
const cg = x.createLinearGradient(CX - 10, TCY - 10, CX + 10, TCY + 10);
cg.addColorStop(0, '#d6d3ce'); cg.addColorStop(1, '#f8f7f5');
x.beginPath(); x.arc(CX, TCY, 10, 0, Math.PI * 2); x.fillStyle = cg; x.fill();
const cr = x.createLinearGradient(CX - 10, TCY - 10, CX + 10, TCY + 10);
cr.addColorStop(0, rgba(PAL.shadow, 0.22)); cr.addColorStop(1, 'rgba(255,255,255,0.95)');
x.strokeStyle = cr; x.lineWidth = 1; x.stroke();
}
const PX = 304;
function panel(x) {
x.textAlign = 'left'; x.textBaseline = 'middle';
x.font = `600 11px ${SANS}`; x.fillStyle = PAL.hint; x.fillText('客厅 · HomePod mini', PX, 44);
x.font = `600 13px ${SANS}`; x.fillStyle = PAL.ink2; x.fillText('音量', PX, 63);
x.font = `500 11px ${SANS}`; x.fillStyle = PAL.hint; x.fillText('正在播放 ·《旅行的意义》', PX, 152);
}
let STATIC = null;
function buildStatic() {
return mk(x => { background(x); plate(x); ticksOff(x); knob(x); panel(x); });
}
const V0 = 24, V1 = 72;
const TA = 0.35, TG = 0.85, T1 = 0.95, T2 = 2.35, TL0 = 2.4, TL1 = 2.8, T3 = 2.8, T4 = 3.65;
const LAG = 0.32;
const GLOW = 0.4;
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const back = t => { t = clamp(t); return eio(t / 0.8) + 0.05 * Math.sin(Math.PI * clamp((t - 0.7) / 0.3)); };
function valueAt(t) {
if (t <= T1) return V0;
if (t <= T2) return lerp(V0, V1, eio((t - T1) / (T2 - T1)));
if (t <= T3) return V1;
if (t <= T4) return lerp(V1, V0, back((t - T3) / (T4 - T3)));
return V0;
}
function headAlpha(t) {
const a = clamp((t - TG) / 0.12) * (1 - clamp((t - T2 - 0.08) / 0.3));
const b = clamp((t - T3) / 0.08) * (1 - clamp((t - T4) / 0.3));
return Math.max(a, b);
}
const NT = Math.round((VMAX - VMIN) / STEP);
function tickLine(k, i, extra, lw) {
const v = VMIN + i * STEP, a = ang(v), major = v % 10 === 0;
const r0 = (major ? T_MAJ : T_IN) - extra, r1 = T_OUT + extra * 0.5;
k.beginPath(); k.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); k.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1);
k.lineWidth = lw || (major ? 1.6 : 1.1); k.stroke();
}
function ticksOff(x) {
x.lineCap = 'round'; x.strokeStyle = PAL.tickOff;
for (let i = 0; i <= NT; i++) tickLine(x, i, 0);
}
const GS = 16;
function tickGlow(t) {
const out = new Float32Array(NT + 1);
let vPrev = valueAt(t);
for (let j = 1; j <= GS; j++) {
const tj = t - GLOW * j / GS, vj = valueAt(Math.max(0, tj));
const lo = Math.min(vPrev, vj), hi = Math.max(vPrev, vj);
if (hi - lo > 1e-3) {
const g = 1 - (j - 0.5) / GS;
const i0 = Math.ceil((lo - VMIN) / STEP - 0.5), i1 = Math.floor((hi - VMIN) / STEP + 0.5);
for (let i = Math.max(0, i0); i <= Math.min(NT, i1); i++) out[i] = Math.max(out[i], g);
}
vPrev = vj;
}
return out;
}
function drawTicks(k, t, v) {
k.save(); k.lineCap = 'round';
k.strokeStyle = PAL.tickOn;
for (let i = 0; i <= NT; i++) if (VMIN + i * STEP <= v + 1e-6) tickLine(k, i, 0);
const gl = tickGlow(t);
for (let i = 0; i <= NT; i++) {
const g = gl[i]; if (g <= 0) continue;
k.strokeStyle = rgba(PAL.glow, 0.2 * g); tickLine(k, i, 2 * g, 4.5);
k.strokeStyle = `rgba(80,140,255,${0.95 * g})`; tickLine(k, i, 2 * g);
}
k.restore();
}
const NTAIL = 14;
function drawComet(k, t) {
k.save(); k.lineCap = 'round';
for (let pass = 0; pass < 2; pass++) {
for (let i = NTAIL - 1; i >= 0; i--) {
const a0 = ang(valueAt(Math.max(0, t - LAG * i / NTAIL))), a1 = ang(valueAt(Math.max(0, t - LAG * (i + 1) / NTAIL)));
if (Math.abs(a0 - a1) < 1e-4) continue;
const f = 1 - i / NTAIL;
k.beginPath(); k.arc(CX, CY, TRACK, Math.min(a0, a1), Math.max(a0, a1));
if (pass === 0) { k.strokeStyle = rgba(PAL.glow, 0.10 * f); k.lineWidth = 9 * f + 2; }
else { k.strokeStyle = `rgba(120,170,255,${0.75 * f * f})`; k.lineWidth = 3.4 * f + 0.4; }
k.stroke();
}
}
const ha = headAlpha(t);
if (ha > 0.001) {
const a = ang(valueAt(t)), hx = CX + Math.cos(a) * TRACK, hy = CY + Math.sin(a) * TRACK;
const rg = k.createRadialGradient(hx, hy, 0, hx, hy, 11);
rg.addColorStop(0, rgba(PAL.glow, 0.55 * ha)); rg.addColorStop(1, rgba(PAL.glow, 0));
k.fillStyle = rg; k.fillRect(hx - 11, hy - 11, 22, 22);
k.beginPath(); k.arc(hx, hy, 3.2, 0, Math.PI * 2); k.fillStyle = `rgba(255,255,255,${ha})`; k.fill();
k.beginPath(); k.arc(hx, hy, 3.2, 0, Math.PI * 2); k.strokeStyle = rgba(PAL.glow, 0.9 * ha); k.lineWidth = 1; k.stroke();
}
k.restore();
}
const REST = { x: 474, y: 168 };
function cursor(k, x, y, s) {
k.save(); k.translate(x, y); k.scale(s, s);
k.shadowColor = 'rgba(0,0,0,0.25)'; k.shadowBlur = 4; k.shadowOffsetY = 1.5;
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.2, 13.2); k.lineTo(7.2, 20); k.lineTo(10, 18.8); k.lineTo(7, 12.2); k.lineTo(12.4, 12.2); k.closePath();
k.lineJoin = 'round'; k.strokeStyle = '#fff'; k.lineWidth = 2.4; k.stroke();
k.shadowColor = 'transparent'; k.fillStyle = PAL.ink; k.fill();
k.restore();
}
function indicator(k, v) {
const a = ang(v), c = Math.cos(a), s = Math.sin(a);
k.save(); k.lineCap = 'round';
k.beginPath(); k.moveTo(CX + c * 22 + 0.4, TCY + s * 22 + 0.7); k.lineTo(CX + c * 37 + 0.4, TCY + s * 37 + 0.7);
k.strokeStyle = 'rgba(255,255,255,0.9)'; k.lineWidth = 3; k.stroke();
k.beginPath(); k.moveTo(CX + c * 22, TCY + s * 22); k.lineTo(CX + c * 37, TCY + s * 37);
k.strokeStyle = PAL.tickOn; k.lineWidth = 2.4; k.stroke();
k.restore();
}
function readout(k, t, v) {
const n = Math.round(clamp(v, VMIN, VMAX));
const dt = t - T2, pop = dt > 0 && dt < 0.5 ? 0.14 * Math.sin(dt / 0.5 * Math.PI) * (1 - dt / 0.5) : 0;
const sc = 1 + pop;
k.save(); k.translate(PX, 112); k.scale(sc, sc);
k.textAlign = 'left'; k.textBaseline = 'alphabetic';
k.font = `700 46px ${SANS}`; k.fillStyle = pop > 0.01 ? PAL.blue : PAL.ink;
const s = String(n); k.fillText(s, 0, 0);
const wd = k.measureText(s).width;
k.font = `600 15px ${SANS}`; k.fillStyle = PAL.hint; k.fillText('%', wd + 4, 0);
k.restore();
const bx = PX, by = 127, bw = 160, bh = 5, f = clamp((v - VMIN) / (VMAX - VMIN));
const pill = (x0, w0, col) => { k.beginPath(); k.moveTo(x0 + bh / 2, by); k.arcTo(x0 + w0, by, x0 + w0, by + bh, bh / 2); k.arcTo(x0 + w0, by + bh, x0, by + bh, bh / 2); k.arcTo(x0, by + bh, x0, by, bh / 2); k.arcTo(x0, by, x0 + w0, by, bh / 2); k.closePath(); k.fillStyle = col; k.fill(); };
pill(bx, bw, 'rgba(40,32,24,0.10)');
if (f > 0.02) pill(bx, Math.max(bh, bw * f), PAL.blue);
}
function gripAt(v) { const a = ang(v); return { x: CX + Math.cos(a) * 30, y: TCY + Math.sin(a) * 30 }; }
function cursorPos(t, v) {
const g0 = gripAt(V0);
if (t < TA) return REST;
if (t < TG) { const e = eio((t - TA) / (TG - TA)); return { x: lerp(REST.x, g0.x, e), y: lerp(REST.y, g0.y, e) }; }
if (t < TL0) return gripAt(Math.min(v, V1));
const g1 = gripAt(V1), e = eio((t - TL0) / (TL1 - TL0));
return { x: lerp(g1.x, REST.x, e), y: lerp(g1.y, REST.y, e) };
}
const fn = (k, w, h, u) => {
if (!STATIC) STATIC = buildStatic();
const t = ((u % CYC) + CYC) % CYC, v = valueAt(t);
k.drawImage(STATIC, 0, 0, W, H);
drawTicks(k, t, v);
drawComet(k, t);
indicator(k, v);
readout(k, t, v);
const press = clamp((t - TG) / 0.08) * (1 - clamp((t - T2) / 0.08));
const p = cursorPos(t, v);
cursor(k, p.x, p.y, 1 - 0.12 * press);
};
return fn;
})();
CELLS[53] = (function () {
const W = 542, H = 191, CYC = 4.5;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const PAL = {
bgTop: '#f8f7f5', bgBot: '#e8e5e1', vignette: '60,52,44',
plateHi: '#ffffff', plateLo: '#eeece9', thick: '#d2cec9', shadow: '40,34,28',
chanTop: '#dedbd7', chanBot: '#f0eeeb',
blue: '#1f5ae8', blueHi: '#6f9bff', blueDeep: '#1747c4',
greyTop: '#d9d6d2', greyBot: '#b9b5b0',
ink: '#111111', ink2: '#4b4844', hint: '#8a8682'
};
const PX0 = 62, PX1 = 404, PY = 103, PH = 38;
const TX0 = 76, TX1 = 390;
const PITCH = 7.5, NB = Math.floor((TX1 - TX0) / PITCH);
const BAR_W = 4, BAR_BASE = 11, BAR_BOT = 128.5;
const GY = 122;
const S = 3;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rgba = (c, a) => `rgba(${c},${a})`;
const xv = v => TX0 + (TX1 - TX0) * v / 100;
function rr(k, x, y, w, h, r) {
r = Math.min(r, w / 2, h / 2);
k.beginPath(); k.moveTo(x + r, y);
k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
const CH0 = 110, CHH = 24;
function drawPlate(x) {
const pw = PX1 - PX0;
x.save(); x.shadowColor = rgba(PAL.shadow, 0.16); x.shadowBlur = 18; x.shadowOffsetY = 7;
rr(x, PX0, PY, pw, PH, PH / 2); x.fillStyle = PAL.plateLo; x.fill(); x.restore();
x.save(); x.shadowColor = rgba(PAL.shadow, 0.22); x.shadowBlur = 3; x.shadowOffsetY = 1.5;
rr(x, PX0 + 1, PY + 2.5, pw - 1, PH, PH / 2); x.fillStyle = PAL.thick; x.fill(); x.restore();
rr(x, PX0, PY, pw, PH, PH / 2);
const gr = x.createLinearGradient(0, PY, 0, PY + PH);
gr.addColorStop(0, PAL.plateHi); gr.addColorStop(1, PAL.plateLo);
x.fillStyle = gr; x.fill();
x.save(); rr(x, PX0, PY, pw, PH, PH / 2); x.clip();
const sp = x.createRadialGradient(PX0 + pw * 0.22, PY - 6, 0, PX0 + pw * 0.22, PY - 6, pw * 0.5);
sp.addColorStop(0, 'rgba(255,255,255,0.9)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(PX0, PY, pw, PH); x.restore();
const hl = x.createLinearGradient(PX0, PY, PX0 + pw * 0.4, PY + PH);
hl.addColorStop(0, 'rgba(255,255,255,1)'); hl.addColorStop(1, 'rgba(255,255,255,0.15)');
rr(x, PX0 + 0.5, PY + 0.5, pw - 1, PH - 1, PH / 2); x.strokeStyle = hl; x.lineWidth = 1; x.stroke();
const cx = TX0 - 9, cw = TX1 - TX0 + 18;
rr(x, cx, CH0, cw, CHH, CHH / 2);
const cg = x.createLinearGradient(0, CH0, 0, CH0 + CHH);
cg.addColorStop(0, PAL.chanTop); cg.addColorStop(1, PAL.chanBot);
x.fillStyle = cg; x.fill();
x.save(); rr(x, cx, CH0, cw, CHH, CHH / 2); x.clip();
x.shadowColor = rgba(PAL.shadow, 0.28); x.shadowBlur = 5; x.shadowOffsetY = 2;
rr(x, cx - 4, CH0 - 6, cw + 8, 8, 4); x.fillStyle = '#000'; x.fill();
x.restore();
x.beginPath(); x.moveTo(cx + CHH / 2, CH0 + CHH + 0.6); x.lineTo(cx + cw - CHH / 2, CH0 + CHH + 0.6);
x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 1; x.stroke();
}
function sun(x, cx, cy, r, col) {
x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 1.4; x.lineCap = 'round';
x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
for (let i = 0; i < 8; i++) {
const a = i * Math.PI / 4;
x.beginPath(); x.moveTo(cx + Math.cos(a) * (r + 2.4), cy + Math.sin(a) * (r + 2.4));
x.lineTo(cx + Math.cos(a) * (r + 4.6), cy + Math.sin(a) * (r + 4.6)); x.stroke();
}
}
const VX = 478;
function drawLabels(x) {
x.textBaseline = 'middle'; x.textAlign = 'left';
x.font = `600 14px ${SANS}`; x.fillStyle = PAL.ink; x.fillText('Studio Display', PX0 + 6, 27);
x.font = `400 11px ${SANS}`; x.fillStyle = PAL.hint; x.fillText('外接显示器 · 自动调节已关闭', PX0 + 6, 44);
x.font = `500 10px ${SANS}`; x.fillStyle = PAL.hint;
x.fillText('0', TX0 - 3, 156); x.textAlign = 'right'; x.fillText('100', TX1 + 4, 156);
x.textAlign = 'center'; x.fillText('50', xv(50), 156);
sun(x, VX - 20, 84, 3.4, PAL.ink2);
x.textAlign = 'left'; x.font = `500 12px ${SANS}`; x.fillStyle = PAL.ink2; x.fillText('亮度', VX - 10, 84.5);
x.beginPath(); x.moveTo(424.5, 78); x.lineTo(424.5, 150); x.strokeStyle = 'rgba(0,0,0,0.07)'; x.lineWidth = 1; x.stroke();
}
let cache = null;
function buildStatic() {
const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
const x = c.getContext('2d'); x.scale(S, S);
const bg = x.createLinearGradient(0, 0, 0, H);
bg.addColorStop(0, PAL.bgTop); bg.addColorStop(1, PAL.bgBot);
x.fillStyle = bg; x.fillRect(0, 0, W, H);
const vg = x.createRadialGradient(W * 0.45, H * 0.45, H * 0.3, W * 0.45, H * 0.45, W * 0.7);
vg.addColorStop(0, rgba(PAL.vignette, 0)); vg.addColorStop(1, rgba(PAL.vignette, 0.13));
x.fillStyle = vg; x.fillRect(0, 0, W, H);
drawPlate(x);
drawLabels(x);
return c;
}
const REST = { x: 492, y: 176 };
const V0 = 34;
const DRAG = [[0.90, 34], [1.85, 52], [2.15, 90], [2.50, 24], [2.82, 68]];
const T_DOWN = 0.78, T_UP = 3.50, T_RS0 = 3.70, T_RS1 = 4.15;
function dragVal(t) {
if (t <= DRAG[0][0]) return DRAG[0][1];
for (let i = 1; i < DRAG.length; i++) {
const a = DRAG[i - 1], b = DRAG[i];
if (t <= b[0]) return lerp(a[1], b[1], eio((t - a[0]) / (b[0] - a[0])));
}
return DRAG[DRAG.length - 1][1];
}
function value(t) {
if (t < T_RS0) return dragVal(t);
return lerp(DRAG[DRAG.length - 1][1], V0, eio((t - T_RS0) / (T_RS1 - T_RS0)));
}
function press(t) {
return eio((t - T_DOWN) / 0.12) * (1 - eio((t - T_UP) / 0.15));
}
function cursor(t) {
const gx = xv(dragVal(t));
if (t < 0.75) { const e = eio((t - 0.30) / 0.45); return { x: lerp(REST.x, xv(V0), e), y: lerp(REST.y, GY, e) }; }
if (t < T_RS0) return { x: gx, y: GY - 4 * eio((t - T_UP) / 0.2) };
const e = eio((t - T_RS0) / (T_RS1 - T_RS0));
return { x: lerp(gx, REST.x, e), y: lerp(GY - 4, REST.y, e) };
}
const DT = 0.004;
const speed = t => Math.abs(xv(dragVal(t + DT)) - xv(dragVal(t - DT))) / (2 * DT);
const HIST = 1.4, DS = 0.02, TAU = 0.36, KW = 1350, VREF = 600, VMAX = 900;
const HMAX = 48;
function wake(bx, t, samp) {
let sum = 0;
for (let j = 0; j < samp.length; j++) {
const p = samp[j]; if (p.a <= 0) continue;
const d = bx - p.x, sg = 6 + 46 * p.age;
sum += p.a * (6 / sg) * Math.exp(-d * d / (2 * sg * sg));
}
return HMAX * (1 - Math.exp(-sum / HMAX));
}
function samples(t) {
const out = [];
for (let age = DS; age <= HIST; age += DS) {
const s = t - age, v = Math.min(speed(s), VMAX) * press(s);
const fade = Math.exp(-age / TAU) * Math.pow(1 - age / HIST, 2);
const roll = 0.68 + 0.32 * Math.cos(age * 24);
out.push({ x: xv(dragVal(s)), age, a: KW * Math.pow(v / VREF, 1.6) * DS * fade * roll });
}
return out;
}
function drawBars(k, t, cx) {
const val = value(t), vx = xv(val), pr = press(t), samp = samples(t);
const top = BAR_BOT - BAR_BASE - HMAX - 12;
const gb = k.createLinearGradient(0, top, 0, BAR_BOT);
gb.addColorStop(0, PAL.blueHi); gb.addColorStop(0.55, PAL.blue); gb.addColorStop(1, PAL.blueDeep);
const gg = k.createLinearGradient(0, top, 0, BAR_BOT);
gg.addColorStop(0, PAL.greyTop); gg.addColorStop(1, PAL.greyBot);
k.save(); rr(k, TX0 - 9, CH0, TX1 - TX0 + 18, CHH, CHH / 2); k.clip();
const glow = k.createLinearGradient(TX0 - 9, 0, vx + 6, 0);
glow.addColorStop(0, 'rgba(31,90,232,0.10)'); glow.addColorStop(1, 'rgba(31,90,232,0.26)');
k.fillStyle = glow; k.fillRect(TX0 - 9, CH0, vx - TX0 + 15, CHH); k.restore();
for (let i = 0; i <= NB; i++) {
const bx = TX0 + i * PITCH, d = bx - cx;
const lift = 12 * pr * Math.exp(-d * d / (2 * 8 * 8));
const hgt = BAR_BASE + lift + wake(bx, t, samp);
const lit = bx <= vx + 0.5, x0 = bx - BAR_W / 2, y0 = BAR_BOT - hgt;
if (hgt > BAR_BASE + 3) { k.fillStyle = rgba(PAL.shadow, Math.min(0.12, (hgt - BAR_BASE) * 0.004)); k.fillRect(x0 + 1.2, y0 + 2, BAR_W, hgt - 2); }
rr(k, x0, y0, BAR_W, hgt, BAR_W / 2); k.fillStyle = lit ? gb : gg; k.fill();
k.fillStyle = lit ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.55)';
k.fillRect(x0 + 0.5, y0 + 1.4, 0.9, Math.max(0, hgt - 2.8));
}
return val;
}
function drawValue(k, val, pr) {
const n = Math.round(val);
k.save(); k.translate(VX, 117); const s = 1 + 0.06 * pr; k.scale(s, s);
k.textAlign = 'center'; k.textBaseline = 'middle';
k.font = `600 32px ${SANS}`;
const nw = k.measureText(String(n)).width;
k.fillStyle = pr > 0.5 ? PAL.blue : PAL.ink; k.fillText(String(n), -6, 0);
k.font = `500 15px ${SANS}`; k.fillStyle = PAL.ink2; k.textAlign = 'left'; k.fillText('%', nw / 2 - 4, 3);
k.restore();
}
function drawCursor(k, p, pr) {
k.save(); k.translate(p.x, p.y); const s = 1.1 - 0.14 * pr; k.scale(s, s);
k.shadowColor = 'rgba(0,0,0,0.25)'; k.shadowBlur = 4; k.shadowOffsetY = 1.5;
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 20); k.lineTo(5, 15.6); k.lineTo(8.7, 23.6); k.lineTo(11.8, 22.2);
k.lineTo(8.2, 14.4); k.lineTo(14.5, 14.4); k.closePath();
k.lineJoin = 'round'; k.strokeStyle = '#fff'; k.lineWidth = 2.8; k.stroke();
k.shadowColor = 'rgba(0,0,0,0)'; k.fillStyle = '#16171a'; k.fill();
k.restore();
}
const fn = (k, w, h, u) => {
if (!cache) cache = buildStatic();
const t = ((u % CYC) + CYC) % CYC;
k.drawImage(cache, 0, 0, W, H);
const p = cursor(t), pr = press(t);
const val = drawBars(k, t, p.x);
drawValue(k, val, pr);
drawCursor(k, p, pr);
};
return fn;
})();
CELLS[54] = (function () {
const W = 542, H = 191, CYC = 4.5;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const PAL = {
bgTop: '#f7f6f4', bgBot: '#e8e6e2', vignette: '40,36,30', hint: '#86847f',
offTop: '#ffffff', offBot: '#eceef2', offThick: '#cdd2da', offWell: '#e3e7ee', offWell2: '#f4f6f9', offText: '#1b1f27',
onTop: '#5089ff', onBot: '#1f5ae8', onThick: '#143d9c', onWell: '#2f66ee', onWell2: '#6f9cff', onText: '#ffffff',
gold0: '#fff4c8', gold1: '#f6c445', gold2: '#d39417', gold3: '#94640b',
blue: '#1f5ae8', shadow: '24,30,52', slash: '#2a2f3a'
};
const CX = 271, CY = 84, BH = 76;
const PAD_L = 92, PAD_R = 40, BADGE_DX = 40, BADGE_R = 27, FS = 28;
const TXT_OFF = '开启通知', TXT_ON = '已开启';
const CAP_OFF = '订阅「星图周报」· 每周一 09:30 推送', CAP_ON = '已订阅 · 下次推送 11月3日 09:30';
const S = 3;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const rgba = (c, a) => `rgba(${c},${a})`;
const HEX = {};
const rgb = h => HEX[h] || (HEX[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`; };
function capsulePath(x, l, top, w, h) {
const r = h / 2;
x.beginPath(); x.moveTo(l + r, top); x.lineTo(l + w - r, top);
x.arc(l + w - r, top + r, r, -Math.PI / 2, Math.PI / 2); x.lineTo(l + r, top + h);
x.arc(l + r, top + r, r, Math.PI / 2, Math.PI * 1.5); x.closePath();
}
let BG = null, WOFF = 0, WON = 0;
function init() {
BG = document.createElement('canvas'); BG.width = W * S; BG.height = H * S;
const x = BG.getContext('2d'); x.scale(S, S);
const lg = x.createLinearGradient(0, 0, 0, H);
lg.addColorStop(0, PAL.bgTop); lg.addColorStop(1, PAL.bgBot);
x.fillStyle = lg; x.fillRect(0, 0, W, H);
const rg = x.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.5, W * 0.62);
rg.addColorStop(0, rgba('255,255,255', 0.35)); rg.addColorStop(0.55, rgba(PAL.vignette, 0));
rg.addColorStop(1, rgba(PAL.vignette, 0.16));
x.fillStyle = rg; x.fillRect(0, 0, W, H);
x.font = `600 ${FS}px ${SANS}`;
WOFF = PAD_L + x.measureText(TXT_OFF).width + PAD_R;
WON = PAD_L + x.measureText(TXT_ON).width + PAD_R;
}
const CLICKS = [0.9, 2.55];
const WAVES = [0.98, 1.16, 1.34], WAVE_LIFE = 0.65;
const CUR = [[0, 466, 148], [0.35, 466, 148], [0.85, 330, 98], [1.55, 330, 98], [1.95, 446, 116],
[2.15, 446, 116], [2.5, 328, 99], [2.75, 328, 99], [3.3, 466, 148]];
function swing(u) {
let a = 0;
const t1 = u - 0.95;
if (t1 > 0) a += 0.42 * Math.exp(-2.2 * t1) * Math.sin(2 * Math.PI * 2.4 * t1) * (1 - ease(seg(t1, 1.1, 1.5)));
const t2 = u - 2.6;
if (t2 > 0) a += 0.15 * Math.exp(-4 * t2) * Math.sin(2 * Math.PI * 3 * t2) * (1 - ease(seg(t2, 0.5, 0.85)));
return a;
}
function track(t) {
if (t <= CUR[0][0]) return [CUR[0][1], CUR[0][2]];
for (let i = 1; i < CUR.length; i++) {
const a = CUR[i - 1], b = CUR[i];
if (t <= b[0]) { const e = ease((t - a[0]) / (b[0] - a[0] || 1)); return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; }
}
const l = CUR[CUR.length - 1]; return [l[1], l[2]];
}
function state(u) {
const c = ease(seg(u, 0.92, 1.32)) - ease(seg(u, 2.58, 2.98));
let press = 0;
for (const t0 of CLICKS) {
const d = u - t0;
if (d > -0.08 && d < 0) press = Math.max(press, (d + 0.08) / 0.08);
else if (d >= 0 && d < 0.2) press = Math.max(press, 1 - easeOut(d / 0.2));
}
const theta = swing(u);
const rel = clamp((swing(u - 0.1) - theta) * 0.7, -0.4, 0.4);
const cur = track(u);
return {
c, w: lerp(WOFF, WON, c), press, txt: c, theta, rel,
slash: ease(seg(u, 2.6, 2.85)), slashA: 1 - ease(seg(u, 3.75, 4.15)),
cx: cur[0], cy: cur[1], down: press > 0.35
};
}
const fn = (k, w, h, u) => {
if (!BG) init();
k.drawImage(BG, 0, 0, W, H);
const st = state(u); st.u = u;
drawCapsule(k, st);
drawCaption(k, st);
drawCursor(k, st, u);
};
function drawCapsule(k, st) {
const c = st.c, w = st.w, l = CX - w / 2;
const sink = st.press * 3;
const top = CY - BH / 2 + sink, th = 6 - sink;
k.save(); k.translate(CX, CY + BH / 2 + 8); k.scale(1, 0.16);
const cg = k.createRadialGradient(0, 0, 0, 0, 0, w * 0.52);
cg.addColorStop(0, rgba(PAL.shadow, 0.22 + 0.08 * st.press)); cg.addColorStop(1, rgba(PAL.shadow, 0));
k.fillStyle = cg; k.beginPath(); k.arc(0, 0, w * 0.52, 0, Math.PI * 2); k.fill(); k.restore();
k.save();
k.shadowColor = c > 0 ? `rgba(${Math.round(lerp(24, 31, c))},${Math.round(lerp(30, 70, c))},${Math.round(lerp(52, 180, c))},${0.2 + 0.12 * c})` : rgba(PAL.shadow, 0.2);
k.shadowBlur = 24 - 8 * st.press; k.shadowOffsetY = 10 - 4 * st.press;
capsulePath(k, l, top + th, w, BH); k.fillStyle = mix(PAL.offThick, PAL.onThick, c); k.fill();
k.restore();
const fg = k.createLinearGradient(0, top, 0, top + BH);
fg.addColorStop(0, mix(PAL.offTop, PAL.onTop, c)); fg.addColorStop(1, mix(PAL.offBot, PAL.onBot, c));
capsulePath(k, l, top, w, BH); k.fillStyle = fg; k.fill();
const hg = k.createLinearGradient(0, top, 0, top + BH);
hg.addColorStop(0, rgba('255,255,255', 0.95 - 0.35 * c)); hg.addColorStop(0.45, rgba('255,255,255', 0));
hg.addColorStop(0.8, rgba('0,0,0', 0)); hg.addColorStop(1, rgba('0,0,0', 0.08 + 0.1 * c));
capsulePath(k, l + 1, top + 1, w - 2, BH - 2); k.strokeStyle = hg; k.lineWidth = 1.6; k.stroke();
k.save(); capsulePath(k, l, top, w, BH); k.clip();
k.translate(l + w * 0.36, top + 12); k.scale(1, 0.16);
const sg = k.createRadialGradient(0, 0, 0, 0, 0, w * 0.34);
sg.addColorStop(0, rgba('255,255,255', 0.55 - 0.2 * c)); sg.addColorStop(1, rgba('255,255,255', 0));
k.fillStyle = sg; k.beginPath(); k.arc(0, 0, w * 0.34, 0, Math.PI * 2); k.fill();
k.restore();
const bx = l + BADGE_DX, by = top + BH / 2;
drawWell(k, bx, by, c);
drawWaves(k, bx, by, st.u);
drawBell(k, bx, by, st);
drawLabel(k, l, top, w, st);
}
function drawWell(k, bx, by, c) {
const r = BADGE_R;
const wg = k.createLinearGradient(0, by - r, 0, by + r);
wg.addColorStop(0, mix(PAL.offWell, PAL.onWell, c)); wg.addColorStop(1, mix(PAL.offWell2, PAL.onWell2, c));
k.beginPath(); k.arc(bx, by, r, 0, Math.PI * 2); k.fillStyle = wg; k.fill();
k.save(); k.beginPath(); k.arc(bx, by, r, 0, Math.PI * 2); k.clip();
k.beginPath(); k.arc(bx, by + 3, r + 2, 0, Math.PI * 2); k.lineWidth = 6;
k.strokeStyle = rgba(c > 0.5 ? '6,24,80' : '60,70,90', 0.12 + 0.08 * c); k.stroke();
k.restore();
k.beginPath(); k.arc(bx, by, r - 0.5, Math.PI * 0.15, Math.PI * 0.85);
k.strokeStyle = rgba('255,255,255', 0.7 - 0.35 * c); k.lineWidth = 1.2; k.stroke();
}
function drawWaves(k, bx, by, u) {
k.save(); k.lineCap = 'round';
for (let i = 0; i < WAVES.length; i++) {
const p = (u - WAVES[i]) / WAVE_LIFE;
if (p <= 0 || p >= 1) continue;
const r = 24 + 19 * easeOut(p), a = (1 - p) * (p < 0.15 ? p / 0.15 : 1);
const span = 0.55 - 0.18 * p;
k.lineWidth = 3.2 - 1.6 * p;
for (const side of [0, Math.PI]) {
k.beginPath(); k.arc(bx, by - 2, r, side - span, side + span);
k.strokeStyle = rgba('31,90,232', 0.5 * a); k.stroke();
k.beginPath(); k.arc(bx, by - 2, r, side - span * 0.8, side + span * 0.8);
k.strokeStyle = rgba('255,255,255', 0.75 * a); k.lineWidth *= 0.45; k.stroke(); k.lineWidth /= 0.45;
}
}
k.restore();
}
function bellPath(k) {
k.beginPath(); k.moveTo(0, 3);
k.bezierCurveTo(-8, 3, -10, 9, -10, 15); k.lineTo(-11, 19.5);
k.quadraticCurveTo(-14, 21.5, -14.5, 24); k.lineTo(14.5, 24);
k.quadraticCurveTo(14, 21.5, 11, 19.5); k.lineTo(10, 15);
k.bezierCurveTo(10, 9, 8, 3, 0, 3); k.closePath();
}
function drawBell(k, bx, by, st) {
const px = bx, py = by - 15;
k.save(); k.translate(px, py); k.rotate(st.theta);
k.save(); k.rotate(st.rel);
const qg = k.createRadialGradient(-1.2, 26.8, 0.5, 0, 28, 4.5);
qg.addColorStop(0, PAL.gold0); qg.addColorStop(0.5, PAL.gold2); qg.addColorStop(1, PAL.gold3);
k.beginPath(); k.arc(0, 28, 4.2, 0, Math.PI * 2); k.fillStyle = qg; k.fill();
k.restore();
k.save(); k.shadowColor = rgba(PAL.shadow, 0.35); k.shadowBlur = 6; k.shadowOffsetY = 3;
k.translate(0.8, 1); bellPath(k); k.fillStyle = PAL.gold3; k.fill(); k.restore();
const bg = k.createRadialGradient(-4.5, 9, 1, -1, 13, 17);
bg.addColorStop(0, PAL.gold0); bg.addColorStop(0.35, PAL.gold1); bg.addColorStop(0.8, PAL.gold2); bg.addColorStop(1, PAL.gold3);
bellPath(k); k.fillStyle = bg; k.fill();
k.save(); bellPath(k); k.clip();
k.beginPath(); k.ellipse(-5.5, 13, 1.8, 7, 0.12, 0, Math.PI * 2); k.fillStyle = rgba('255,255,255', 0.7); k.fill();
k.restore();
const rg = k.createLinearGradient(0, 22.5, 0, 27);
rg.addColorStop(0, PAL.gold1); rg.addColorStop(1, PAL.gold3);
k.beginPath(); k.moveTo(-15, 24); k.arcTo(-16.5, 24, -16.5, 25.4, 1.6); k.arcTo(-16.5, 26.8, -15, 26.8, 1.6);
k.lineTo(15, 26.8); k.arcTo(16.5, 26.8, 16.5, 25.4, 1.6); k.arcTo(16.5, 24, 15, 24, 1.6); k.closePath();
k.fillStyle = rg; k.fill();
k.beginPath(); k.arc(0, 1.2, 2.6, 0, Math.PI * 2); k.strokeStyle = PAL.gold2; k.lineWidth = 1.8; k.stroke();
k.restore();
if (st.slash > 0 && st.slashA > 0) {
const x0 = bx - 16, y0 = by - 16, L = 32 * st.slash;
k.save(); k.lineCap = 'round'; k.globalAlpha = st.slashA;
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x0 + L, y0 + L);
k.strokeStyle = mix(PAL.offWell2, PAL.onWell2, st.c); k.lineWidth = 6.5; k.stroke();
k.strokeStyle = PAL.slash; k.lineWidth = 2.6; k.stroke();
k.restore();
}
}
function drawLabel(k, l, top, w, st) {
const t = st.txt, x = l + PAD_L - 6, y = top + BH / 2 + 1, D = 16;
k.save(); capsulePath(k, l, top, w, BH); k.clip();
k.font = `600 ${FS}px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle';
const col = mix(PAL.offText, PAL.onText, st.c);
const items = [[TXT_OFF, 1 - t, -D * t], [TXT_ON, t, D * (1 - t)]];
for (const it of items) {
if (it[1] <= 0.01) continue;
k.globalAlpha = it[1];
k.fillStyle = st.c > 0.5 ? rgba('8,30,100', 0.35) : rgba('255,255,255', 0.9);
k.fillText(it[0], x, y + it[2] + 1);
k.fillStyle = col; k.fillText(it[0], x, y + it[2]);
}
k.restore();
}
function drawCaption(k, st) {
const t = st.txt, y = CY + BH / 2 + 30;
k.save(); k.font = `500 13px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.globalAlpha = 1 - t; k.fillStyle = PAL.hint; k.fillText(CAP_OFF, CX, y - 6 * t);
k.globalAlpha = t; k.fillStyle = PAL.blue; k.fillText(CAP_ON, CX, y + 6 * (1 - t));
k.restore();
}
function drawCursor(k, st, u) {
for (const t0 of CLICKS) {
const p = (u - t0) / 0.45;
if (p < 0 || p > 1) continue;
k.beginPath(); k.arc(st.cx, st.cy, 6 + 20 * easeOut(p), 0, Math.PI * 2);
k.strokeStyle = rgba('31,90,232', 0.6 * (1 - p)); k.lineWidth = 2.5; k.stroke();
}
k.save(); k.translate(st.cx, st.cy); const s = 1.12 - 0.14 * st.press; k.scale(s, s);
k.shadowColor = rgba(PAL.shadow, 0.3); k.shadowBlur = 4; k.shadowOffsetY = 2;
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 22); k.lineTo(5.5, 17); k.lineTo(9.5, 26); k.lineTo(13, 24.5);
k.lineTo(9, 15.8); k.lineTo(16, 15.8); k.closePath();
k.lineJoin = 'round'; k.strokeStyle = '#fff'; k.lineWidth = 3; k.stroke();
k.shadowColor = 'transparent'; k.fillStyle = '#15171c'; k.fill();
k.restore();
}
return fn;
})();
CELLS[55] = (function () {
const W = 542, H = 191, CYC = 4.5;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const S = 3;
const PAL = {
bgTop: '#f5f3f0', bgBot: '#e3dfd9', vignette: '58,48,38', dot: 'rgba(90,80,70,0.07)',
cardHi: '#3a3e47', cardLo: '#1c1e23', thick: '#0d0e11', rim: 'rgba(255,255,255,0.22)',
title: '#ffffff', sub: 'rgba(235,238,245,0.58)', key: 'rgba(255,255,255,0.09)', keyTx: 'rgba(240,242,248,0.72)',
track: 'rgba(255,255,255,0.08)', shadow: '24,20,16', ink: '#26282c', hint: '#7b7975'
};
const TOASTS = [
{ title: '已复制链接', sub: 'mp.design/s/ui-24 · 已放入剪贴板', key: '⌘C', a: '#5fe3a8', b: '#1fae78', icon: 'link' },
{ title: '已保存草稿', sub: '周报_10月第4周.md · 3 处修改', key: '⌘S', a: '#6aa8ff', b: '#1f5ae8', icon: 'doc' }
];
const CWD = 300, CHT = 64, CR = 16, CX = W / 2, TOP = 22, PAD = 8;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eOut = t => 1 - Math.pow(1 - clamp(t), 3);
const eIn = t => (t = clamp(t), t * t * t);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rgba = (c, a) => `rgba(${c},${a})`;
function rr(x, px, py, w, h, r) {
r = Math.min(r, w / 2, h / 2); x.beginPath();
x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
}
function mk(w, h, draw) {
const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
const x = c.getContext('2d'); x.scale(S, S); draw(x); return c;
}
function bgArt(x) {
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
x.fillStyle = PAL.dot;
for (let yy = 12; yy < H; yy += 16) for (let xx = 13; xx < W; xx += 16) x.fillRect(xx, yy, 1.2, 1.2);
const vg = x.createRadialGradient(W / 2, H * 0.42, H * 0.35, W / 2, H * 0.5, W * 0.62);
vg.addColorStop(0, rgba(PAL.vignette, 0)); vg.addColorStop(1, rgba(PAL.vignette, 0.16));
x.fillStyle = vg; x.fillRect(0, 0, W, H);
}
function shadowArt(blur, alpha) {
const m = blur * 2 + 4, w = CWD + m * 2, h = CHT + m * 2;
const c = mk(w, h, x => {
x.shadowColor = rgba(PAL.shadow, alpha); x.shadowBlur = blur * S;
x.shadowOffsetX = 0; x.shadowOffsetY = -1000 * S;
rr(x, m, m + 1000, CWD, CHT, CR); x.fillStyle = '#000'; x.fill();
});
c.m = m; return c;
}
function bodyArt(x, T) {
rr(x, PAD, PAD + 3, CWD, CHT, CR); x.fillStyle = PAL.thick; x.fill();
rr(x, PAD + 0.5, PAD + 1.6, CWD - 1, CHT, CR); x.fillStyle = '#2a2d34'; x.fill();
rr(x, PAD, PAD, CWD, CHT, CR);
const gr = x.createLinearGradient(0, PAD, 0, PAD + CHT);
gr.addColorStop(0, PAL.cardHi); gr.addColorStop(0.55, '#262930'); gr.addColorStop(1, PAL.cardLo);
x.fillStyle = gr; x.fill();
x.save(); rr(x, PAD, PAD, CWD, CHT, CR); x.clip();
const gl = x.createLinearGradient(0, PAD, 0, PAD + CHT * 0.5);
gl.addColorStop(0, 'rgba(255,255,255,0.10)'); gl.addColorStop(1, 'rgba(255,255,255,0.0)');
x.fillStyle = gl; x.fillRect(PAD, PAD, CWD, CHT * 0.5);
const sp = x.createRadialGradient(PAD + 40, PAD - 6, 0, PAD + 40, PAD - 6, 120);
sp.addColorStop(0, 'rgba(255,255,255,0.16)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(PAD, PAD, CWD, CHT);
const tint = x.createRadialGradient(PAD + 34, PAD + CHT / 2, 0, PAD + 34, PAD + CHT / 2, 70);
tint.addColorStop(0, T.b + '33'); tint.addColorStop(1, T.b + '00');
x.fillStyle = tint; x.fillRect(PAD, PAD, CWD, CHT);
x.restore();
const hl = x.createLinearGradient(PAD, PAD, PAD + CWD * 0.6, PAD + CHT);
hl.addColorStop(0, 'rgba(255,255,255,0.42)'); hl.addColorStop(0.45, 'rgba(255,255,255,0.10)'); hl.addColorStop(1, 'rgba(255,255,255,0.03)');
rr(x, PAD + 0.5, PAD + 0.5, CWD - 1, CHT - 1, CR - 0.5); x.strokeStyle = hl; x.lineWidth = 1; x.stroke();
}
function contentArt(x, T) {
const ix = PAD + 34, iy = PAD + CHT / 2 - 2, ir = 17;
x.beginPath(); x.arc(ix, iy + 1.5, ir, 0, Math.PI * 2); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fill();
const ig = x.createLinearGradient(0, iy - ir, 0, iy + ir);
ig.addColorStop(0, T.a); ig.addColorStop(1, T.b);
x.beginPath(); x.arc(ix, iy, ir, 0, Math.PI * 2); x.fillStyle = ig; x.fill();
const ish = x.createLinearGradient(0, iy - ir, 0, iy);
ish.addColorStop(0, 'rgba(255,255,255,0.55)'); ish.addColorStop(1, 'rgba(255,255,255,0)');
x.beginPath(); x.ellipse(ix, iy - ir * 0.45, ir * 0.72, ir * 0.48, 0, 0, Math.PI * 2); x.fillStyle = ish; x.fill();
x.beginPath(); x.arc(ix, iy, ir - 0.5, 0, Math.PI * 2); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 1; x.stroke();
x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 2.2; x.lineCap = 'round'; x.lineJoin = 'round';
if (T.icon === 'link') {
x.save(); x.translate(ix, iy); x.rotate(-Math.PI / 4);
rr(x, -9.5, -4, 11, 8, 4); x.stroke(); rr(x, -1.5, -4, 11, 8, 4); x.stroke();
x.restore();
} else {
x.beginPath(); x.moveTo(ix - 6, iy - 8); x.lineTo(ix + 2, iy - 8); x.lineTo(ix + 6.5, iy - 3.5);
x.lineTo(ix + 6.5, iy + 8); x.lineTo(ix - 6, iy + 8); x.closePath(); x.stroke();
x.beginPath(); x.moveTo(ix - 3, iy + 1.5); x.lineTo(ix - 0.5, iy + 4); x.lineTo(ix + 3.5, iy - 1); x.stroke();
}
x.textAlign = 'left'; x.textBaseline = 'alphabetic';
x.fillStyle = PAL.title; x.font = `600 15px ${SANS}`; x.fillText(T.title, PAD + 62, PAD + 27);
x.fillStyle = PAL.sub; x.font = `400 11px ${SANS}`; x.fillText(T.sub, PAD + 62, PAD + 45);
const kw = 32, kx = PAD + CWD - 18 - kw, ky = PAD + 16;
rr(x, kx, ky + 1.5, kw, 20, 6); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fill();
rr(x, kx, ky, kw, 20, 6); x.fillStyle = PAL.key; x.fill();
rr(x, kx + 0.5, ky + 0.5, kw - 1, 19, 5.5); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 1; x.stroke();
x.textAlign = 'center'; x.fillStyle = PAL.keyTx; x.font = `500 11px ${SANS}`; x.fillText(T.key, kx + kw / 2, ky + 14);
rr(x, PAD + BX, PAD + BY, BW, 3, 1.5); x.fillStyle = PAL.track; x.fill();
}
const BX = 18, BW = CWD - 36, BY = CHT - 8;
let cache = null;
function build() {
cache = {
bg: mk(W, H, bgArt),
near: shadowArt(7, 0.34), far: shadowArt(22, 0.22),
cards: TOASTS.map(T => mk(CWD + PAD * 2, CHT + PAD * 2, x => { bodyArt(x, T); contentArt(x, T); }))
};
}
const T1 = { inA: 0.15, inB: 0.60, press: 1.10, dragA: 1.15, dragB: 1.80, outB: 2.20, life: 3.0 };
const T2 = { inA: 2.30, inB: 2.75, endB: 3.95, upB: 4.25 };
const DMAX = 74, THRESH = 46;
const REST = { x: 474, y: 170 };
const GRIP = { x: 46, y: 6 };
function dropIn(t, a, b) {
const k = seg(t, a, b);
return { dy: lerp(-CHT - 40, 0, backOut(k)), s: lerp(0.94, 1, eOut(k)), al: eOut(seg(t, a, a + (b - a) * 0.5)) };
}
function state1(t) {
if (t < T1.inA || t > T1.outB) return null;
const st = dropIn(t, T1.inA, T1.inB);
const run = Math.min(t, T1.press) - T1.inB;
st.p = 1 - clamp(run / T1.life);
st.paused = t >= T1.press;
const d = DMAX * eio(seg(t, T1.dragA, T1.dragB));
const fall = eIn(seg(t, T1.dragB, T1.outB));
const f = d / DMAX;
st.dy += d + fall * 150;
st.s *= 1 - 0.13 * f - 0.12 * fall;
st.al *= (1 - 0.42 * f) * (1 - fall);
st.lift = clamp(f + fall * 0.5);
st.d = d; st.fall = fall;
return st;
}
function state2(t) {
if (t < T2.inA || t > T2.upB) return null;
const st = dropIn(t, T2.inA, T2.inB);
st.p = 1 - seg(t, T2.inB, T2.endB);
st.paused = false;
const up = seg(t, T2.endB, T2.upB);
st.dy -= eIn(up) * (CHT + 50);
st.s *= 1 - 0.05 * eOut(up);
st.al *= 1 - eIn(up);
st.lift = 0; st.d = 0; st.fall = 0;
return st;
}
const cardC = st => ({ x: CX, y: TOP + CHT / 2 + st.dy });
function drawToast(k, i, st, u) {
if (st.al <= 0.003) return;
const T = TOASTS[i], c = cardC(st), s = st.s, L = st.lift;
k.save(); k.globalAlpha = clamp(st.al);
const sh = [[cache.near, 1 - L, 3], [cache.far, 0.35 + 0.65 * L, 8 + 26 * L]];
for (let j = 0; j < 2; j++) {
const im = sh[j][0], a = sh[j][1]; if (a <= 0.01) continue;
const ss = s * (1 + 0.06 * L * j);
const ww = (CWD + im.m * 2) * ss, hh = (CHT + im.m * 2) * ss;
k.globalAlpha = clamp(st.al) * a;
k.drawImage(im, c.x - ww / 2, c.y + sh[j][2] - hh / 2, ww, hh);
}
k.globalAlpha = clamp(st.al);
k.translate(c.x, c.y); k.scale(s, s); k.translate(-CWD / 2, -CHT / 2);
k.drawImage(cache.cards[i], -PAD, -PAD, CWD + PAD * 2, CHT + PAD * 2);
drawBar(k, T, st, u);
k.restore();
}
function drawBar(k, T, st, u) {
const bw = Math.max(0, BW * st.p); if (bw < 0.5) return;
const y = BY, x0 = BX;
k.save();
rr(k, x0, y, bw, 3, 1.5);
const g1 = k.createLinearGradient(x0, 0, x0 + BW, 0);
g1.addColorStop(0, T.b); g1.addColorStop(1, T.a);
k.fillStyle = g1; k.shadowColor = T.a; k.shadowBlur = 6; k.fill();
k.shadowBlur = 0;
k.fillStyle = 'rgba(255,255,255,0.55)'; k.fillRect(x0 + 1.5, y + 0.4, Math.max(0, bw - 3), 0.8);
const tt = st.paused ? T1.press : u;
const sx = x0 + ((tt * 150) % (BW + 60)) - 30;
if (sx < x0 + bw) {
k.save(); rr(k, x0, y, bw, 3, 1.5); k.clip();
const g2 = k.createLinearGradient(sx - 22, 0, sx + 22, 0);
g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,0.75)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = g2; k.fillRect(sx - 22, y, 44, 3); k.restore();
}
const hx = x0 + bw - 1.5;
const hg = k.createRadialGradient(hx, y + 1.5, 0, hx, y + 1.5, 6);
hg.addColorStop(0, 'rgba(255,255,255,0.9)'); hg.addColorStop(0.35, T.a + 'aa'); hg.addColorStop(1, T.a + '00');
k.fillStyle = hg; k.fillRect(hx - 6, y - 4.5, 12, 12);
if (st.paused) {
const pa = clamp((u - T1.press) / 0.15);
k.fillStyle = `rgba(28,30,35,${0.35 * pa})`; rr(k, x0, y, bw, 3, 1.5); k.fill();
k.fillStyle = `rgba(255,255,255,${0.8 * pa})`;
k.fillRect(hx - 3, y - 9, 1.6, 5); k.fillRect(hx + 0.4, y - 9, 1.6, 5);
}
k.restore();
}
function drawHint(k, st) {
const show = clamp(st.d / 14) * (1 - clamp(st.fall * 2.5));
if (show <= 0.01) return;
const over = st.d >= THRESH, T = TOASTS[0];
const label = over ? '松手即关闭' : '下滑关闭';
k.save(); k.globalAlpha = show;
k.font = `500 11px ${SANS}`;
const tw = k.measureText(label).width, pw = tw + 34, px = CX - pw / 2, py = 168;
k.shadowColor = rgba(PAL.shadow, 0.18); k.shadowBlur = 8; k.shadowOffsetY = 2;
rr(k, px, py, pw, 20, 10); k.fillStyle = over ? '#1f2a25' : 'rgba(255,255,255,0.86)'; k.fill();
k.shadowColor = 'rgba(0,0,0,0)';
rr(k, px + 0.5, py + 0.5, pw - 1, 19, 9.5); k.strokeStyle = over ? T.b : 'rgba(255,255,255,0.95)'; k.lineWidth = 1; k.stroke();
const ax = px + 14, ay = py + 10;
k.strokeStyle = over ? T.a : PAL.hint; k.lineWidth = 1.6; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(ax, ay - 4); k.lineTo(ax, ay + 4); k.moveTo(ax - 3, ay + 1); k.lineTo(ax, ay + 4); k.lineTo(ax + 3, ay + 1); k.stroke();
k.fillStyle = over ? T.a : PAL.ink; k.textAlign = 'left'; k.textBaseline = 'middle';
k.fillText(label, px + 24, py + 10.5);
k.restore();
}
function cursorAt(u) {
const grip = { x: CX + GRIP.x, y: TOP + CHT / 2 + GRIP.y };
if (u < 0.62) return { x: REST.x, y: REST.y };
if (u < 1.05) { const e = eio(seg(u, 0.62, 1.05)); return { x: lerp(REST.x, grip.x, e), y: lerp(REST.y, grip.y, e) }; }
if (u < T1.dragA) return grip;
const st = state1(Math.min(u, T1.dragB)), c = cardC(st);
const p = { x: c.x + GRIP.x * st.s, y: c.y - st.fall * 150 + GRIP.y * st.s };
if (u < 2.0) return p;
const e = eio(seg(u, 2.0, 2.7));
return { x: lerp(p.x, REST.x, e), y: lerp(p.y, REST.y, e) };
}
function drawCursor(k, u) {
const p = cursorAt(u), down = u >= T1.press && u < T1.dragB;
const ps = clamp((u - T1.press) / 0.08) * (1 - clamp((u - T1.dragB) / 0.08));
const rp = (u - T1.press) / 0.4;
if (rp > 0 && rp < 1) {
k.beginPath(); k.arc(p.x, p.y, 6 + 16 * eOut(rp), 0, Math.PI * 2);
k.strokeStyle = `rgba(31,90,232,${0.5 * (1 - rp)})`; k.lineWidth = 2; k.stroke();
}
if (down) { k.beginPath(); k.arc(p.x, p.y, 7, 0, Math.PI * 2); k.fillStyle = 'rgba(31,90,232,0.16)'; k.fill(); }
k.save(); k.translate(p.x, p.y); const sc = 1.08 - 0.14 * ps; k.scale(sc, sc);
k.shadowColor = 'rgba(0,0,0,0.28)'; k.shadowBlur = 4; k.shadowOffsetY = 1.5;
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.2, 13.2); k.lineTo(7.2, 19.8); k.lineTo(9.8, 18.6);
k.lineTo(6.9, 12.2); k.lineTo(12.3, 12.2); k.closePath();
k.lineJoin = 'round'; k.strokeStyle = '#fff'; k.lineWidth = 2.6; k.stroke();
k.shadowColor = 'rgba(0,0,0,0)'; k.fillStyle = PAL.ink; k.fill();
k.restore();
}
const fn = (k, w, h, u) => {
if (!cache) build();
u = ((u % CYC) + CYC) % CYC;
k.drawImage(cache.bg, 0, 0, W, H);
const s1 = state1(u), s2 = state2(u);
if (s1) drawHint(k, s1);
if (s1) drawToast(k, 0, s1, u);
if (s2) drawToast(k, 1, s2, u);
drawCursor(k, u);
};
return fn;
})();
return { width: 542, height: 191, cycle: 4.5, cells: CELLS, fonts: [] };
});
