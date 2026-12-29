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
const COL_K = '#16130F', COL_PP = '#F2ECDF', COL_R = '#D2261C', COL_B = '#3F6FA8', COL_O = '#D6A945', COL_N = '#E4DAC4', COL_H = '#3C2608';
const COL_BK = {};
function COL_bake(name, wd, ht, ax, ay, draw) {
if (!COL_BK[name]) { const c = document.createElement('canvas'); c.width = wd * 2; c.height = ht * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(ax, ay); draw(g); COL_BK[name] = { c, w: wd, h: ht, ax, ay }; }
return COL_BK[name];
}
function COL_cut(g, path, fill, rim = 3) {
g.save(); g.shadowColor = 'rgba(22,19,15,0.38)'; g.shadowOffsetX = 5; g.shadowOffsetY = 6; g.shadowBlur = 6;
path(g); g.fillStyle = rim ? COL_PP : fill; g.fill(); if (rim) { g.lineJoin = 'miter'; g.lineWidth = rim * 2; g.strokeStyle = COL_PP; g.stroke(); }
g.restore(); path(g); g.fillStyle = fill; g.fill();
}
function COL_dots(g, path, col, cell, rf, x0, y0, x1, y1) {
g.save(); path(g); g.clip(); g.fillStyle = col; g.beginPath();
for (let y = y0; y <= y1; y += cell) for (let x = x0 + ((y / cell) % 2 ? cell / 2 : 0); x <= x1; x += cell) { const r = rf(x, y); if (r > 0.2) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } }
g.fill(); g.restore();
}
const COL_quad = (g, wd, ht, seed, j = 3) => { g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => { const x = sx * wd / 2 + (hash(seed * 9 + i) - 0.5) * j * 2, y = sy * ht / 2 + (hash(seed * 9 + i + 4) - 0.5) * j * 2; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
const COL_torn = (g, wd, ht, seed) => { g.beginPath(); g.moveTo(-wd / 2, -ht / 2); for (let x = -wd / 2; x <= wd / 2; x += 6) g.lineTo(x, -ht / 2 + (hash(seed + x) - 0.5) * 4); for (let x = wd / 2; x >= -wd / 2; x -= 6) g.lineTo(x, ht / 2 + (hash(seed + 77 + x) - 0.5) * 4); g.closePath(); };
const COL_ZIG = Array.from({ length: 13 }, (_, i) => [-29 + i * 58 / 12, -14 + (i % 2 ? 1.8 : -1.8)]);
const COL_lowFace = g => { COL_ZIG.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let t = -0.29; t <= Math.PI + 0.29; t += 0.1) g.lineTo(27 * Math.cos(t), -4 + 35 * Math.sin(t)); g.closePath(); };
const COL_lidPath = g => { g.beginPath(); COL_ZIG.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let t = -0.29; t >= -Math.PI + 0.29; t -= 0.1) g.lineTo(27 * Math.cos(t), -4 + 35 * Math.sin(t)); g.closePath(); };
const COL_PIECES = {
disc: () => COL_bake('disc', 176, 176, 88, 88, g => {
const p = q => { q.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = 80 + (hash(i + 900) - 0.5) * 3; i ? q.lineTo(Math.cos(a) * r, Math.sin(a) * r) : q.moveTo(r, 0); } q.closePath(); };
COL_cut(g, p, COL_R, 0); COL_dots(g, p, 'rgba(120,10,8,0.25)', 5, () => 1, -84, -84, 84, 84);
}),
head: () => COL_bake('head', 136, 136, 68, 48, g => {
const all = q => { q.beginPath(); q.moveTo(-62, 90); q.lineTo(-58, 58); q.quadraticCurveTo(-50, 40, -18, 34); q.lineTo(18, 34); q.quadraticCurveTo(50, 40, 58, 58); q.lineTo(62, 90); q.closePath(); q.rect(-11, 12, 22, 26); COL_lowFace(q); q.ellipse(-27, 0, 5, 8, 0, 0, TAU); q.ellipse(27, 0, 5, 8, 0, 0, TAU); };
COL_cut(g, all, COL_N, 3);
g.beginPath(); g.moveTo(-62, 90); g.lineTo(-58, 58); g.quadraticCurveTo(-50, 40, -18, 34); g.lineTo(18, 34); g.quadraticCurveTo(50, 40, 58, 58); g.lineTo(62, 90); g.closePath(); g.fillStyle = COL_K; g.fill();
g.beginPath(); g.moveTo(-14, 34); g.lineTo(14, 34); g.lineTo(0, 58); g.closePath(); g.fillStyle = COL_PP; g.fill();
g.beginPath(); g.moveTo(-8, 38); g.lineTo(0, 42); g.lineTo(8, 38); g.lineTo(8, 46); g.lineTo(0, 42); g.lineTo(-8, 46); g.closePath(); g.fillStyle = COL_K; g.fill();
const face = q => { q.beginPath(); COL_lowFace(q); q.rect(-11, 12, 22, 24); q.ellipse(-27, 0, 5, 8, 0, 0, TAU); q.ellipse(27, 0, 5, 8, 0, 0, TAU); };
face(g); g.fillStyle = COL_N; g.fill();
COL_dots(g, face, 'rgba(22,19,15,0.55)', 3.2, (x, y) => 1.5 * clamp(-x / 27 * 0.6 + (y + 4) / 35 * 0.45 + 0.15), -34, -16, 34, 40);
g.fillStyle = COL_H;
g.beginPath(); g.ellipse(-23, -1, 5, 13, 0.1, 0, TAU); g.ellipse(23, -1, 5, 13, -0.1, 0, TAU); g.fill();
g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(-10, 6, -19, 14); g.quadraticCurveTo(-10, 12, 0, 15); g.quadraticCurveTo(10, 12, 19, 14); g.quadraticCurveTo(10, 6, 0, 10); g.fill();
g.fillStyle = COL_K; g.beginPath(); g.ellipse(-10, -4, 3, 2, 0, 0, TAU); g.ellipse(10, -4, 3, 2, 0, 0, TAU); g.fill();
g.strokeStyle = COL_H; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, -9); g.lineTo(-5, -10); g.moveTo(5, -10); g.lineTo(16, -9); g.stroke();
g.strokeStyle = 'rgba(22,19,15,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1, -6); g.quadraticCurveTo(4, 4, -2, 7); g.stroke();
}),
lid: () => COL_bake('lid', 72, 48, 36, 46, g => {
COL_cut(g, COL_lidPath, COL_N, 3);
const hair = q => { COL_lidPath(q); };
g.save(); COL_lidPath(g); g.clip(); g.fillStyle = COL_H; g.beginPath(); g.ellipse(0, -16, 31, 26, 0, Math.PI, TAU); g.rect(-31, -18, 6, 6); g.rect(25, -18, 6, 6); g.fill();
g.fillStyle = COL_N; g.beginPath(); g.moveTo(-6, -40); g.lineTo(-4, -16); g.lineTo(-2, -40); g.fill(); g.restore();
COL_dots(g, hair, 'rgba(242,236,223,0.35)', 3.2, (x, y) => 1.2 * clamp(0.6 - (x + 10) / 40 - (y + 30) / 60), -32, -42, 32, -12);
}),
cav: () => COL_bake('cav', 72, 48, 36, 46, g => {
COL_lidPath(g); g.fillStyle = '#141a33'; g.fill();
g.save(); COL_lidPath(g); g.clip();
const ng = g.createRadialGradient(-6, -26, 2, -6, -26, 26); ng.addColorStop(0, 'rgba(63,111,168,0.9)'); ng.addColorStop(1, 'rgba(63,111,168,0)'); g.fillStyle = ng; g.fillRect(-36, -46, 72, 40);
g.fillStyle = COL_PP; for (let i = 0; i < 26; i++) { const r = hash(i + 620) > 0.8 ? 1.1 : 0.5; g.beginPath(); g.arc(-26 + hash(i + 600) * 52, -38 + hash(i + 610) * 24, r, 0, TAU); g.fill(); }
g.restore(); g.strokeStyle = COL_K; g.lineWidth = 1.5; COL_lidPath(g); g.stroke();
}),
star: () => COL_bake('star', 40, 40, 20, 20, g => COL_cut(g, q => { q.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = i / 10 * TAU - Math.PI / 2; i ? q.lineTo(Math.cos(a) * r, Math.sin(a) * r) : q.moveTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }, COL_R, 2.5)),
planet: () => COL_bake('planet', 64, 44, 32, 22, g => {
const ring = q => { q.beginPath(); q.ellipse(0, 0, 28, 7, -0.3, 0, TAU); q.ellipse(0, 0, 21, 4.5, -0.3, 0, TAU); };
COL_cut(g, q => { q.beginPath(); q.arc(0, 0, 15, 0, TAU); q.ellipse(0, 0, 28, 7, -0.3, 0, TAU); }, COL_O, 2.5);
g.fillStyle = COL_B; ring(g); g.fill('evenodd');
const ball = q => { q.beginPath(); q.arc(0, 0, 15, 0, TAU); };
g.save(); ball(g); g.clip(); g.fillStyle = COL_O; g.fillRect(-16, -16, 32, 32); g.restore();
COL_dots(g, ball, 'rgba(22,19,15,0.5)', 3.4, (x, y) => 1.4 * clamp((x + y) / 30 + 0.3), -16, -16, 16, 16);
g.save(); g.beginPath(); g.rect(-30, 0, 60, 10); g.clip(); g.fillStyle = COL_B; ring(g); g.fill('evenodd'); g.restore();
}),
rocket: () => COL_bake('rocket', 40, 60, 20, 30, g => {
const body = q => { q.beginPath(); q.moveTo(0, -25); q.quadraticCurveTo(11, -10, 9, 14); q.lineTo(-9, 14); q.quadraticCurveTo(-11, -10, 0, -25); q.moveTo(-9, 4); q.lineTo(-16, 20); q.lineTo(-8, 14); q.moveTo(9, 4); q.lineTo(16, 20); q.lineTo(8, 14); };
COL_cut(g, body, COL_N, 2.5);
g.fillStyle = COL_R; g.beginPath(); g.moveTo(-9, 4); g.lineTo(-16, 20); g.lineTo(-8, 14); g.closePath(); g.moveTo(9, 4); g.lineTo(16, 20); g.lineTo(8, 14); g.closePath(); g.fill();
g.save(); body(g); g.clip(); g.fillRect(-12, -26, 24, 11); g.restore();
COL_dots(g, body, 'rgba(22,19,15,0.4)', 3, x => 1.2 * clamp(x / 10 + 0.2), -10, -14, 10, 14);
g.fillStyle = COL_B; g.strokeStyle = COL_K; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -3, 4.5, 0, TAU); g.fill(); g.stroke();
}),
bird: () => COL_bake('bird', 56, 34, 28, 17, g => COL_cut(g, q => { q.beginPath(); q.moveTo(-24, -2); q.quadraticCurveTo(-8, -4, 0, 2); q.quadraticCurveTo(4, -12, 20, -14); q.quadraticCurveTo(8, -4, 6, 4); q.lineTo(16, 10); q.lineTo(4, 8); q.quadraticCurveTo(-6, 12, -12, 4); q.closePath(); }, COL_B, 2.5)),
rose: () => COL_bake('rose', 44, 44, 22, 22, g => {
COL_cut(g, q => { q.beginPath(); q.arc(0, -2, 11, 0, TAU); q.moveTo(2, 8); q.quadraticCurveTo(14, 8, 18, 18); q.quadraticCurveTo(6, 18, 2, 8); }, COL_R, 2.5);
g.fillStyle = '#7A5516'; g.beginPath(); g.moveTo(2, 8); g.quadraticCurveTo(14, 8, 18, 18); g.quadraticCurveTo(6, 18, 2, 8); g.fill();
g.strokeStyle = '#8a1510'; g.lineWidth = 1.4; g.beginPath(); for (let t = 0; t < 14; t += 0.3) { const r = t * 0.7; g.lineTo(Math.cos(t) * r, -2 + Math.sin(t) * r); } g.stroke();
}),
news: () => COL_bake('news', 132, 96, 66, 48, g => {
COL_cut(g, q => COL_quad(q, 120, 84, 31, 4), '#EFE8DA', 3);
g.fillStyle = COL_K; g.fillRect(-52, -34, 70, 7);
g.fillStyle = 'rgba(22,19,15,0.32)'; for (let r = 0; r < 9; r++) for (let col = 0; col < 3; col++) g.fillRect(-52 + col * 36, -22 + r * 6.5, 30 - hash(r * 3 + col) * 8, 2.2);
}),
n06: () => COL_bake('n06', 62, 36, 31, 18, g => { COL_cut(g, q => COL_quad(q, 52, 28, 7, 2), COL_R, 2.5); g.fillStyle = COL_PP; g.font = `800 17px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Nº06', 0, 1); }),
band: () => COL_bake('band', 430, 44, 215, 22, g => { COL_cut(g, q => COL_torn(q, 420, 30, 41), COL_K, 0); g.fillStyle = COL_PP; g.font = `900 21px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE MIND IS A COLLAGE', 0, 1); }),
strip: () => COL_bake('strip', 400, 14, 200, 7, g => COL_cut(g, q => COL_torn(q, 390, 6, 53), COL_R, 0)),
};
const COL_CH = [['脑', COL_R, COL_K, SANS], ['洞', '#EFE8DA', COL_K, SERIF], ['大', COL_K, COL_PP, SANS], ['开', COL_PP, COL_R, SERIF]];
COL_CH.forEach(([ch, bg, fg, ff], i) => { COL_PIECES['ch' + i] = () => COL_bake('ch' + i, 58, 58, 29, 29, g => { COL_cut(g, q => COL_quad(q, 46, 48, 21 + i, 3), bg, 3); g.fillStyle = fg; g.font = `900 34px ${ff}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, 2); }); });
COL_PIECES.flame = i => COL_bake('flame' + i, 24, 30, 12, 4, g => { const L = [16, 22, 13][i]; COL_cut(g, q => { q.beginPath(); q.moveTo(-6, 0); q.quadraticCurveTo(-4, L * 0.6, 0, L); q.quadraticCurveTo(4, L * 0.6, 6, 0); q.closePath(); }, '#E8742A', 1.5); g.fillStyle = '#FFE9A6'; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(0, L * 0.7, 3, 0); g.fill(); });
const COL_put = (k, P, x, y, rot, s) => { k.save(); k.translate(x, y); k.rotate(rot); k.scale(s, s); k.drawImage(P.c, -P.ax, -P.ay, P.w, P.h); k.restore(); };
const COL_slap = (u, t0) => { const f = Math.floor((u - t0) * 12 + 1e-6); if (f < -2) return null; return f === -2 ? { s: 1.3, d: 1 } : f === -1 ? { s: 1.12, d: 0.45 } : f === 0 ? { s: 0.96, d: 0 } : { s: 1, d: 0 }; };
const COL_jit = (seed, u) => { const n = Math.floor(u * 6 + 1e-6); return [(hash(seed * 7.13 + n) - 0.5) * 2.4, (hash(seed * 3.31 + n + 50) - 0.5) * 2.4, (hash(seed * 1.77 + n + 90) - 0.5) * 0.03]; };
const COL_page = () => layer('COL_page', g => {
g.fillStyle = '#DCC39A'; g.fillRect(0, 0, CW, CH);
for (let y = 0; y < CH; y += 4) for (let x = 0; x < CW; x += 4) { const v = fbm2(x / 60, y / 60, 3); g.fillStyle = `rgba(150,110,60,${0.28 * clamp(v - 0.35)})`; g.fillRect(x, y, 4, 4); }
paper(g, [60, 40, 10], 900, 11);
txt(g, 'NOGGIN QUARTERLY — Nº06 — AUTUMN 2026', 12, 14, `500 8px ${MONO}`, 'rgba(22,19,15,0.82)');
txt(g, 'PL. VI · CUT & PASTE ON KRAFT, 1860 / 2026', CW - 10, CH - 6, `500 7px ${MONO}`, 'rgba(22,19,15,0.72)', 'right');
});
CELLS[12] = (k, w, h, u) => {
k.globalAlpha = 1; k.fillStyle = '#DCC39A'; k.fillRect(0, 0, CW, CH); k.drawImage(COL_page(), 0, 0);
if (u >= 6.0) return;
const P = COL_PIECES, HX = 128, HY = 118;
const S = (piece, t0, x, y, rot, seed, dir = [30, -24]) => { const sl = COL_slap(u, t0); if (!sl) return; const [jx, jy, jr] = COL_jit(seed, u); COL_put(k, piece, x + jx + dir[0] * sl.d, y + jy + dir[1] * sl.d, rot + jr, sl.s); };
S(P.disc(), 0.45, HX, HY - 12, 0, 5, [-40, -20]);
S(P.news(), 0.65, 428, 78, 0.05, 6, [60, -30]);
const hs = COL_slap(u, 0.25);
if (hs) {
const [jx, jy, jr] = COL_jit(1, u), x = HX + jx + 40 * hs.d, y = HY + jy - 30 * hs.d;
const LID = [-0.35, -0.95, -1.65, -1.92, -1.8, -1.85], fp = Math.floor((u - 1.5) * 12 + 1e-6), ang = fp < 0 ? 0 : LID[Math.min(fp, 5)];
k.save(); k.translate(x, y); k.rotate(jr); k.scale(hs.s, hs.s);
if (ang !== 0) { const cv = P.cav(); k.drawImage(cv.c, -cv.ax, -cv.ay, cv.w, cv.h); }
const hd = P.head(); k.drawImage(hd.c, -hd.ax, -hd.ay, hd.w, hd.h);
k.translate(-29, -14); k.rotate(ang); k.translate(29, 14);
const ld = P.lid(); k.drawImage(ld.c, -ld.ax, -ld.ay, ld.w, ld.h);
k.restore();
}
const pf = Math.floor((u - 1.5) * 12 + 1e-6);
if (pf >= 0 && pf < 3) {
const s = [0.6, 1.1, 0.9][pf]; k.save(); k.translate(HX, HY - 40); k.rotate(pf * 0.2); k.scale(s, s);
k.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 16 : 34 + hash(i + pf * 30) * 8, a = i / 24 * TAU; i ? k.lineTo(Math.cos(a) * r, Math.sin(a) * r) : k.moveTo(r, 0); } k.closePath();
k.lineJoin = 'miter'; k.lineWidth = 5; k.strokeStyle = COL_PP; k.stroke(); k.fillStyle = '#FFE9A6'; k.fill();
txt(k, 'POP!', 0, 1, `900 16px ${DISP}`, COL_R, 'center', 'middle'); k.restore();
}
const SPILL = [['star', 1.583, 196, 32, 0.2], ['planet', 1.75, 252, 58, -0.1], ['rocket', 1.917, 322, 40, 0.55], ['bird', 2.083, 236, 114, -0.15], ['rose', 2.25, 300, 98, 0.3]];
SPILL.forEach(([name, t0, tx, ty, r0], i) => {
const fq = Math.floor((u - t0) * 12 + 1e-6); if (fq < 0) return;
const p = Math.min(fq, 6) / 6, [jx, jy, jr] = p >= 1 ? COL_jit(20 + i, u) : [0, 0, 0];
const x = mix(HX, tx, p) + jx, y = mix(HY - 36, ty, p) - 46 * Math.sin(Math.PI * p) + jy, rot = r0 * p + (1 - p) * 3 + jr, s = mix(0.35, 1, p);
if (name === 'rocket') { const fl = P.flame(Math.floor(u * 12 + 1e-6) % 3); k.save(); k.translate(x, y); k.rotate(rot); k.scale(s, s); k.drawImage(fl.c, -fl.ax, 14 - fl.ay, fl.w, fl.h); k.restore(); }
COL_put(k, P[name](), x, y, rot, s);
});
[[382, 54, -0.11], [436, 48, 0.08], [384, 106, 0.05], [438, 102, -0.08]].forEach(([x, y, r], i) => S(P['ch' + i](), 2.5 + i / 6, x, y, r, 30 + i));
S(P.band(), 3.25, 368, 168, -0.1, 40, [-70, 7]);
S(P.strip(), 3.333, 352, 190, -0.1, 41, [-60, 6]);
S(P.n06(), 3.583, 506, 28, -0.09, 42, [30, -20]);
if (u >= SHOW) {
const p = out3(seg(stepT(u, 12), SHOW, 6.0)), ex = CW * (1 - p);
const edge = (dx) => { k.beginPath(); k.moveTo(ex + dx, -5); for (let y = 0; y <= CH + 8; y += 8) k.lineTo(ex + dx + (hash(Math.floor(y / 8) + 300) - 0.5) * 10, y); k.lineTo(CW + 10, CH + 5); k.lineTo(CW + 10, -5); k.closePath(); };
edge(-6); k.fillStyle = 'rgba(22,19,15,0.25)'; k.fill();
edge(-2.5); k.fillStyle = COL_PP; k.fill();
k.save(); edge(0); k.clip(); k.fillStyle = '#DCC39A'; k.fillRect(0, 0, CW, CH); k.drawImage(COL_page(), 0, 0); k.restore();
}
};
const STK = { bg: '#E9EEF2', ink: '#25313D', mid: '#8C9AA8', card: '#F7F9FB', or: '#FF5A36', line: '#CDD6DE', line2: '#AEBAC5' };
const STK_SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const STK_RE = new Set(['Sc', 'Y', 'La', 'Ce', 'Pr', 'Nd', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu']);
const STK_CATS = [['过渡金属', 'Ti V Cr Mn Fe Co Ni Cu Zn Zr Nb Mo Ru Rh Pd Ag Cd Hf Ta W Ir Pt Au'], ['稀土元素', 'Sc Y La Ce Pr Nd Sm Eu Gd Tb Dy Ho Er Tm Yb Lu'], ['主族金属与类金属', 'Al Ga In Sn Pb Bi B Si Ge As Sb Te'], ['非金属', 'H C N O F P S Cl Se Br I'], ['碱金属与碱土金属', 'Li Na K Be Mg Ca Sr Ba']].map(([zh, els]) => ({ zh, els: els.split(' ') }));
const STK_rc = Z => { if (Z === 1) return [0, 0]; if (Z === 2) return [0, 17]; if (Z <= 4) return [1, Z - 3]; if (Z <= 10) return [1, Z + 7]; if (Z <= 12) return [2, Z - 11]; if (Z <= 18) return [2, Z - 1]; if (Z <= 36) return [3, Z - 19]; if (Z <= 54) return [4, Z - 37]; if (Z <= 56) return [5, Z - 55]; if (Z <= 71) return [7, Z - 55]; if (Z <= 86) return [5, Z - 69]; if (Z <= 88) return [6, Z - 87]; if (Z <= 103) return [8, Z - 87]; return [6, Z - 101]; };
const STK_TILES = (() => {
const used = new Set(); STK_CATS.forEach(c => c.els.forEach(s => used.add(s)));
const FIRST = ['In', 'Li', 'Co', 'Si', 'Ga', 'Cu', 'Sn', 'Au', 'Nd', 'Pr'];
const rest = [...used].filter(s => !FIRST.includes(s)).map(s => { const Z = STK_SYM.indexOf(s) + 1, [r, c] = STK_rc(Z); return { s, key: c + 0.45 * r + hash(Z + 19) * 2.2 }; }).sort((a, b) => a.key - b.key).map(o => o.s);
const lt = {}; FIRST.forEach(s => { lt[s] = 2.45; }); rest.forEach((s, i) => { lt[s] = mix(2.5, 3.2, 1 - Math.cbrt(1 - (i + 1) / rest.length)); });
return STK_SYM.map((s, i) => { const [r, c] = STK_rc(i + 1); return { s, x: 14 + c * 15, y: r < 7 ? 34 + r * 15 : 34 + 7 * 15 + 5 + (r - 7) * 15, d: 1.9 + (c + r * 1.4) * 0.012, lt: lt[s] ?? null, re: STK_RE.has(s) }; });
})();
const STK_LT = STK_TILES.filter(t => t.lt !== null).map(t => t.lt).sort((a, b) => a - b);
const STK_PARTS = [['屏幕', 'DISPLAY', ['In'], [98, 66], 42], ['电池', 'BATTERY', ['Li', 'Co'], [86, 100], 82], ['主板', 'BOARD', ['Si', 'Ga', 'Cu', 'Sn', 'Au'], [68, 128], 122], ['磁铁', 'MAGNET', ['Nd', 'Pr'], [92, 156], 162]];
const STK_SEC = { A: [0, 0], B: [700, 250], C: [1400, 500] };
function STK_plate(k, x, y, wd, ht, r, fill, ow = 4) {
k.fillStyle = 'rgba(22,34,46,0.12)'; rr(k, x - ow, y - ow + 4, wd + 2 * ow, ht + 2 * ow, r + ow); k.fill();
k.fillStyle = 'rgba(22,34,46,0.1)'; rr(k, x - ow, y - ow + 1.5, wd + 2 * ow, ht + 2 * ow, r + ow); k.fill();
k.fillStyle = '#FFFFFF'; rr(k, x - ow, y - ow, wd + 2 * ow, ht + 2 * ow, r + ow); k.fill();
k.fillStyle = fill; rr(k, x, y, wd, ht, r); k.fill();
}
function STK_cam(u) {
const A = [270, 104], B = [970, 354], C = [1670, 604];
const fly = (P0, P1, a, b, z0, dip) => { const e = inOut3(seg(u, a, b)); return [mix(P0[0], P1[0], e), mix(P0[1], P1[1], e), mix(z0, 1, e) - dip * Math.sin(Math.PI * e)]; };
if (u < 1.6) return [A[0], A[1], 1 + 0.03 * seg(u, 0, 1.6)];
if (u < 2.2) return fly(A, B, 1.6, 2.2, 1.03, 0.1);
if (u < 3.5) return [B[0], B[1], 1 + 0.03 * seg(u, 2.2, 3.5)];
if (u < 4.1) return fly(B, C, 3.5, 4.1, 1.03, 0.1);
if (u < SHOW) return [C[0], C[1], 1 + 0.03 * seg(u, 4.1, SHOW)];
if (u < 6.2) return fly(C, A, SHOW, 6.2, 1.03, 0.12);
return [A[0], A[1], 1];
}
CELLS[13] = (k, w, h, u) => {
const F = fadeIn(u), [cx, cy, z] = STK_cam(u);
k.globalAlpha = 1; k.fillStyle = STK.bg; k.fillRect(0, 0, CW, CH);
k.save(); k.translate(CW / 2, CH / 2); k.scale(z, z); k.translate(-cx, -cy);
const vx0 = cx - CW / 2 / z, vx1 = cx + CW / 2 / z, vy0 = cy - CH / 2 / z, vy1 = cy + CH / 2 / z;
k.fillStyle = STK.line; k.beginPath();
for (let y = Math.floor(vy0 / 26) * 26; y < vy1; y += 26) for (let x = Math.floor(vx0 / 26) * 26; x < vx1; x += 26) k.rect(x - 0.8, y - 0.8, 1.6, 1.6);
k.fill();
const vis = ([ox, oy]) => ox < vx1 && ox + CW > vx0 && oy < vy1 && oy + CH > vy0;
k.globalAlpha = F;
if (F > 0 && vis(STK_SEC.A)) {
PARTS_DRAW: {
STK_PARTS.forEach(([zh, en, els, [ax, ay], ly], i) => {
const p = out3(seg(u, 0.6 + i * 0.12, 0.85 + i * 0.12)); if (p <= 0) return;
k.strokeStyle = STK.ink; k.lineWidth = 1.2; k.beginPath(); k.moveTo(ax, ay);
const ex = 150, L1 = Math.hypot(ex - ax, ly - ay), q = p * (L1 + 6);
if (q < L1) k.lineTo(mix(ax, ex, q / L1), mix(ay, ly, q / L1)); else { k.lineTo(ex, ly); k.lineTo(ex + (q - L1), ly); }
k.stroke(); k.fillStyle = STK.ink; k.beginPath(); k.arc(ax, ay, 2.2, 0, TAU); k.fill();
const a = seg(u, 0.75 + i * 0.12, 0.95 + i * 0.12); if (a <= 0) return;
k.globalAlpha = F * a;
txt(k, zh, 160, ly + 2, `700 10px ${SANS}`, STK.ink); k.font = `700 10px ${SANS}`; const zw = k.measureText(zh).width;
txt(k, en, 164 + zw, ly + 2, `700 7px ${DISP}`, STK.mid);
els.forEach((s, j) => { const bs = 1 + 0.3 * (1 - backOut(seg(u, 0.8 + i * 0.12 + j * 0.04, 1.0 + i * 0.12 + j * 0.04))); k.save(); k.translate(167 + j * 18, ly + 14); k.scale(bs, bs); STK_plate(k, -7, -7, 14, 14, 3, STK_RE.has(s) ? STK.or : STK.ink, 1.5); txt(k, s, 0, 0.5, `800 7.5px ${DISP}`, '#FFFFFF', 'center', 'middle'); k.restore(); });
k.globalAlpha = F;
});
}
const pp = seg(u, 0.2, 0.45);
if (pp > 0) {
k.save(); k.globalAlpha = F * clamp(pp * 4); k.translate(78, 106); k.rotate(-0.08 + 0.05 * (1 - pp)); const s = mix(1.35, 1, backOut(pp)); k.scale(s, s);
STK_plate(k, -28, -58, 56, 116, 9, '#1D2731', 5);
const sg = k.createLinearGradient(0, -52, 0, 52); sg.addColorStop(0, '#303740'); sg.addColorStop(1, '#161E26'); k.fillStyle = sg; rr(k, -25, -52, 50, 104, 6); k.fill();
const AP = ['#FF5A36', '#8C9AA8', '#5E6D7B', '#AEBAC5'];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { k.fillStyle = AP[(r * 3 + c * 2) % 4]; k.globalAlpha = F * clamp(pp * 4) * 0.85; rr(k, -19 + c * 14, -38 + r * 16, 10, 10, 2.5); k.fill(); }
k.globalAlpha = F * clamp(pp * 4); k.fillStyle = '#0B0E11'; rr(k, -8, -50, 16, 4, 2); k.fill();
k.restore();
}
const pk = seg(u, 0.3, 0.5);
if (pk > 0) { k.globalAlpha = F * pk; k.fillStyle = STK.or; k.fillRect(296, 30, 8, 8); txt(k, '硬核拆解 · TEARDOWN', 310, 37.5, `700 8.5px ${SANS}`, STK.mid); }
[[0.35, '一部手机里，', 70, -0.03], [0.5, '藏着多少种元素？', 106, 0.02]].forEach(([t0, s, y, r]) => {
const p = seg(u, t0, t0 + 0.25); if (p <= 0) return;
k.save(); k.globalAlpha = F * clamp(p * 4); k.translate(296, y); k.rotate(r * (1 + (1 - p))); const sc = mix(1.25, 1, backOut(p)); k.scale(sc, sc);
k.font = `900 24px ${SANS}`; const tw = k.measureText(s).width;
STK_plate(k, -6, -24, tw + 12, 32, 5, STK.card, 3.5);
if (s.endsWith('？')) { const main = s.slice(0, -1); txt(k, main, 0, 0, `900 24px ${SANS}`, STK.ink); k.font = `900 24px ${SANS}`; txt(k, '？', k.measureText(main).width, 0, `900 24px ${SANS}`, STK.or); }
else txt(k, s, 0, 0, `900 24px ${SANS}`, STK.ink);
k.restore();
});
const pc = seg(u, 0.9, 1.2); if (pc > 0) { k.globalAlpha = F * pc; txt(k, '拆开一部智能手机，逐一对照元素周期表', 296, 140, `600 9px ${SANS}`, STK.mid); }
k.globalAlpha = F;
}
if (F > 0 && vis(STK_SEC.B)) {
k.save(); k.translate(STK_SEC.B[0], STK_SEC.B[1]);
const pk = seg(u, 1.95, 2.25);
if (pk > 0) { k.globalAlpha = F * pk; k.fillStyle = STK.or; k.fillRect(14, 15, 8, 8); txt(k, '02 对照元素周期表', 28, 22.5, `700 9.5px ${SANS}`, STK.ink); txt(k, 'PERIODIC TABLE', 118, 22.5, `700 7px ${DISP}`, STK.mid); }
let lit = 0;
for (const t of STK_TILES) {
const q = seg(u, t.d, t.d + 0.3); if (q <= 0) continue;
let s = mix(0.55, 1, backOut(q)), on = t.lt !== null && u >= t.lt;
if (on) { lit++; const qq = seg(u, t.lt, t.lt + 0.16); s *= 1 + 0.16 * (1 - qq); }
k.globalAlpha = F * clamp(q * 3);
k.save(); k.translate(t.x + 6.5, t.y + 6.5); k.scale(s, s);
if (on) { k.fillStyle = t.re ? STK.or : STK.ink; k.fillRect(-6.5, -6.5, 13, 13); txt(k, t.s, 0, 0.5, `700 7px ${DISP}`, '#FFFFFF', 'center', 'middle'); }
else { k.fillStyle = STK.card; k.fillRect(-6.5, -6.5, 13, 13); k.strokeStyle = STK.line; k.lineWidth = 1; k.strokeRect(-6, -6, 12, 12); txt(k, t.s, 0, 0.5, `600 7px ${DISP}`, STK.mid, 'center', 'middle'); }
k.restore();
}
const pn = seg(u, 2.2, 2.5);
if (pn > 0) {
k.globalAlpha = F * pn;
const nCol = u < 3.2 ? (lit > 0 ? STK.or : STK.mid) : STK.ink;
txt(k, String(lit), 304, 112, `900 66px ${DISP}`, nCol);
txt(k, '/ 118', 428, 112, `800 24px ${DISP}`, STK.mid);
txt(k, '种元素，出现在一部手机里', 306, 134, `700 11px ${SANS}`, STK.ink);
txt(k, '已知 118 种元素中，一部智能手机用到约 70 种，', 306, 154, `600 8px ${SANS}`, STK.mid);
txt(k, '其中稀土就有 16 种。', 306, 166, `600 8px ${SANS}`, STK.mid);
}
k.restore(); k.globalAlpha = F;
}
if (F > 0 && vis(STK_SEC.C)) {
k.save(); k.translate(STK_SEC.C[0], STK_SEC.C[1]);
const pa = seg(u, 3.75, 4.1);
if (pa > 0) {
k.globalAlpha = F * pa; k.fillStyle = STK.or; k.fillRect(14, 15, 8, 8);
txt(k, '03 按类别统计', 28, 22.5, `700 9.5px ${SANS}`, STK.ink); txt(k, 'BY CATEGORY · 共 70 种', 100, 22.5, `700 7px ${DISP}`, STK.mid);
k.strokeStyle = STK.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(106, 32); k.lineTo(106, 186); k.stroke();
k.strokeStyle = STK.line2; k.lineWidth = 1; k.setLineDash([2, 4]); k.beginPath();
for (const n of [5, 10, 15, 20]) { const x = 112 + n * 15 - 1; k.moveTo(x, 32); k.lineTo(x, 186); } k.stroke(); k.setLineDash([]);
for (const n of [5, 10, 15, 20]) txt(k, String(n), 112 + n * 15 - 1, 197, `600 8px ${DISP}`, STK.mid, 'center');
}
STK_CATS.forEach((c, i) => {
const y = 38 + i * 30, re = i === 1;
const pl = seg(u, 3.85 + i * 0.05, 4.1 + i * 0.05); if (pl <= 0) return;
k.globalAlpha = F * pl; txt(k, c.zh, 100, y + 11, `700 9px ${SANS}`, STK.ink, 'right');
let n = 0;
c.els.forEach((s, j) => {
const t0 = 4.15 + j * 0.03 + i * 0.05, q = seg(u, t0, t0 + 0.12); if (q <= 0) return; n = j + 1;
const sc = 1.3 - 0.3 * out3(q); k.globalAlpha = F * clamp(q * 2);
k.save(); k.translate(112 + j * 15 + 6.5, y + 6.5 + 2); k.scale(sc, sc); k.fillStyle = re ? STK.or : STK.ink; k.fillRect(-6.5, -6.5, 13, 13);
txt(k, s, 0, 0.5, `700 7px ${DISP}`, '#FFFFFF', 'center', 'middle'); k.restore();
});
if (n > 0) { k.globalAlpha = F; txt(k, String(n), 112 + n * 15 + 4, y + 15, `900 15px ${DISP}`, re ? STK.or : STK.ink); }
});
const ps = seg(u, 4.95, 5.2);
if (ps > 0) {
k.save(); k.globalAlpha = F * clamp(ps * 4); k.translate(476, 160); k.rotate(-0.1); const sc = mix(1.5, 1, backOut(ps)); k.scale(sc, sc);
STK_plate(k, -38, -19, 76, 38, 9, STK.or, 4.5);
txt(k, '约', -27, 6, `800 10px ${SANS}`, '#FFFFFF'); txt(k, '70', -14, 9, `900 26px ${DISP}`, '#FFFFFF'); txt(k, '种', 19, 6, `800 10px ${SANS}`, '#FFFFFF');
k.restore();
}
k.restore();
}
k.restore(); k.globalAlpha = 1;
};
const HZ_ST = {
title: { fill: [[0, '#FFFBD6'], [0.42, '#FFE23A'], [1, '#FF9A1F']], white: 4.5, outer: 3.5, outerC: '#FF3D7F', ext: 4, extC: '#A3124F', gloss: 0.55 },
q: { fill: [[0, '#E8FBFF'], [1, '#2CCBF2']], white: 4, outer: 3, outerC: '#1E2A78', ext: 3, extC: '#0E1440', gloss: 0.4 },
shock: { fill: [[0, '#FFF6C0'], [0.45, '#FF7FC8'], [1, '#FF2E4D']], white: 4.5, outer: 3.5, outerC: '#1A1030', ext: 4, extC: '#1A1030', gloss: 0.45 },
sub: { fill: [[0, '#FFFFFF'], [1, '#FFF6C0']], white: 0, outer: 3, outerC: '#1E2A78', ext: 2, extC: '#0E1440' },
aside: { fill: [[0, '#FFFFFF'], [1, '#F2EDFF']], white: 0, outer: 2.5, outerC: '#1A1030', ext: 0 },
};
const HZ_spring = (t, z = 0.517, w = 22) => { if (t <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)); };
function HZ_xf(u, t0, o = {}) {
const t = u - t0; if (t < 0) return null;
let s = HZ_spring(t, o.z, o.w), y = -(o.drop || 0) * (1 - HZ_spring(t, 0.55, 20)), r = (o.r0 || 0) * (1 - HZ_spring(t, 0.45, 18));
const hold = clamp((t - 0.22) / 0.35), wf = o.wf || 1.15, ph = o.ph || 0;
r += hold * (o.wig ?? 1.8) * Math.sin(TAU * wf * u + ph); y += hold * (o.bob ?? 2) * Math.sin(TAU * wf * u + ph + 1.9);
if (o.t1 != null && u >= o.t1) { const q = (u - o.t1) / 0.17; if (q >= 1) return null; s *= q < 0.3 ? 1 + 0.12 * (1 - (1 - q / 0.3) ** 2) : 1.12 * (1 - ((q - 0.3) / 0.7) ** 3); }
return s > 0.01 ? { s, y, r } : null;
}
function HZ_draw(k, ch, x, y, size, st, f) {
if (!f) return;
k.save(); k.translate(x, y + f.y); k.rotate(f.r * Math.PI / 180); k.scale(f.s, f.s);
k.font = `900 ${size}px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
const lw = 2 * (st.white + st.outer);
if (st.ext) { k.strokeStyle = st.extC; k.lineWidth = lw; k.strokeText(ch, 0, st.ext); k.fillStyle = st.extC; k.fillText(ch, 0, st.ext); }
k.strokeStyle = st.outerC; k.lineWidth = lw; k.strokeText(ch, 0, 0);
if (st.white) { k.strokeStyle = '#FFFFFF'; k.lineWidth = 2 * st.white; k.strokeText(ch, 0, 0); }
const g = k.createLinearGradient(0, -size / 2, 0, size / 2); st.fill.forEach(([o, c]) => g.addColorStop(o, c)); k.fillStyle = g; k.fillText(ch, 0, 0);
if (st.gloss) { const gg = k.createLinearGradient(0, -size / 2, 0, 0); gg.addColorStop(0, `rgba(255,255,255,${st.gloss})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gg; k.fillText(ch, 0, 0); }
k.restore();
}
function HZ_spark(k, x, y, r, col, a) {
if (r <= 0) return; const q = r * 0.16;
k.save(); k.globalAlpha = a; k.translate(x, y); k.fillStyle = col; k.strokeStyle = '#1A1030'; k.lineWidth = 1.5; k.lineJoin = 'round';
k.beginPath(); k.moveTo(0, -r); k.quadraticCurveTo(q, -q, r, 0); k.quadraticCurveTo(q, q, 0, r); k.quadraticCurveTo(-q, q, -r, 0); k.quadraticCurveTo(-q, -q, 0, -r); k.closePath(); k.stroke(); k.fill(); k.restore();
}
function HZ_burst(k, rx, ry, seed) {
k.beginPath();
for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + (hash(seed + i) - 0.5) * 0.09, out = i % 2 === 0, m = out ? 1 + (hash(seed + i + 40) - 0.45) * 0.26 : 0.7 + (hash(seed + i + 80) - 0.5) * 0.07; const x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m; i ? k.lineTo(x, y) : k.moveTo(x, y); }
k.closePath();
}
function HZ_cat(k, u, mode) {
const O = '#1A1030'; k.lineJoin = 'round'; k.lineCap = 'round'; k.strokeStyle = O; k.lineWidth = 3;
k.fillStyle = '#FF9A1F'; k.beginPath(); k.ellipse(135, 202, 70, 50, 0, 0, TAU); k.fill(); k.stroke();
k.fillStyle = '#FFF6C0'; k.beginPath(); k.ellipse(135, 198, 32, 30, 0, 0, TAU); k.fill();
const tw = 0.25 * Math.pow(Math.max(0, Math.sin(TAU * u / CYC * 4)), 8);
for (const sx of [-1, 1]) {
k.save(); k.translate(135 + sx * 34, 80); k.rotate(sx * (0.18 + (sx > 0 ? tw : 0)));
k.beginPath(); k.moveTo(-16, 10); k.lineTo(sx * 2, -26); k.lineTo(16, 10); k.closePath(); k.fillStyle = '#FF9A1F'; k.fill(); k.stroke();
k.beginPath(); k.moveTo(-8, 6); k.lineTo(sx, -14); k.lineTo(8, 6); k.closePath(); k.fillStyle = '#FF7FC8'; k.fill(); k.restore();
}
if (mode === 2) {
const b = Math.floor(u * 12) % 3; k.fillStyle = '#FF9A1F'; k.beginPath();
for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r = i % 2 ? 50 : 62 + hash(i + b * 50) * 6; const x = 135 + Math.cos(a) * r * 1.12, y = 114 + Math.sin(a) * r * 0.92; i ? k.lineTo(x, y) : k.moveTo(x, y); }
k.closePath(); k.fill(); k.stroke();
}
k.fillStyle = '#FF9A1F'; k.beginPath(); k.ellipse(135, 114, 56, 46, 0, 0, TAU); k.fill(); k.stroke();
k.strokeStyle = 'rgba(170,70,0,0.45)'; k.lineWidth = 4; k.beginPath(); for (const dx of [-12, 0, 12]) { k.moveTo(135 + dx, 72); k.lineTo(135 + dx * 1.2, 86); } k.stroke();
k.fillStyle = '#FFF6C0'; k.beginPath(); k.ellipse(124, 130, 16, 12, 0, 0, TAU); k.ellipse(146, 130, 16, 12, 0, 0, TAU); k.fill();
k.fillStyle = 'rgba(255,61,127,0.35)'; k.beginPath(); k.ellipse(100, 126, 9, 5, 0, 0, TAU); k.ellipse(170, 126, 9, 5, 0, 0, TAU); k.fill();
k.fillStyle = '#FF3D7F'; k.beginPath(); k.moveTo(129, 120); k.lineTo(141, 120); k.lineTo(135, 127); k.closePath(); k.fill();
k.strokeStyle = O; k.lineWidth = 2.2; k.beginPath(); k.moveTo(135, 127); k.quadraticCurveTo(130, 134, 125, 130); k.moveTo(135, 127); k.quadraticCurveTo(140, 134, 145, 130); k.stroke();
k.lineWidth = 1.5; k.beginPath(); for (const sx of [-1, 1]) for (const dy of [-3, 3]) { k.moveTo(135 + sx * 22, 129 + dy); k.lineTo(135 + sx * 50, 125 + dy * 2.2); } k.stroke();
if (mode === 0) {
for (const ex of [115, 155]) { k.fillStyle = O; k.beginPath(); k.ellipse(ex, 106, 9, 11, 0, 0, TAU); k.fill(); k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(ex - 3, 102, 3.5, 0, TAU); k.arc(ex + 3, 110, 1.5, 0, TAU); k.fill(); }
} else if (mode === 1) {
k.fillStyle = O; k.beginPath(); k.arc(115, 107, 3, 0, TAU); k.arc(155, 107, 3, 0, TAU); k.fill();
} else {
for (const ex of [115, 155]) { k.fillStyle = '#FFFFFF'; k.lineWidth = 2.5; k.beginPath(); k.arc(ex, 105, 12, 0, TAU); k.fill(); k.stroke(); k.fillStyle = O; k.beginPath(); k.arc(ex, 105, 2.5, 0, TAU); k.fill(); }
}
}
CELLS[14] = (k, w, h, u) => {
const F = fadeIn(u);
k.globalAlpha = 1; k.fillStyle = '#FFC9E0'; k.fillRect(0, 0, CW, CH);
const pz = u >= 2.9 ? clamp((u - 2.9) / 0.067) * Math.exp(-(u - 2.9) * 1.0) * F : 0;
const fh = Math.floor((u - 2.9) * 30), hit = fh >= 0 && fh < 3 ? [[5, -3], [-5, 3], [3, -2]][fh] : [0, 0];
const shx = 1.2 * Math.sin(TAU * u / CYC * 5) + 0.8 * Math.sin(TAU * u / CYC * 11 + 1) + hit[0], shy = 1.0 * Math.sin(TAU * u / CYC * 7 + 2) + 0.6 * Math.sin(TAU * u / CYC * 13) + hit[1];
const z = 1.03 + 0.14 * pz;
k.save(); k.translate(135 + shx, 112 + shy); k.scale(z, z); k.translate(-135, -112);
k.drawImage(layer('HZ_bg', g => {
const wg = g.createLinearGradient(0, 0, 0, CH); wg.addColorStop(0, '#FFE3F0'); wg.addColorStop(1, '#FFC2DC'); g.fillStyle = wg; g.fillRect(-20, -20, CW + 40, CH + 40);
g.fillStyle = 'rgba(255,127,200,0.22)'; for (let y = 6; y < CH; y += 18) for (let x = 250 + ((y / 18) % 2 ? 9 : 0); x < CW + 20; x += 18) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
g.fillStyle = '#FFF6C0'; rr(g, 14, 12, 160, 124, 10); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; rr(g, 14, 12, 160, 124, 10); g.stroke();
g.beginPath(); g.moveTo(94, 12); g.lineTo(94, 136); g.moveTo(14, 74); g.lineTo(174, 74); g.stroke();
g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(40, 12); g.lineTo(90, 12); g.lineTo(230, 208); g.lineTo(150, 208); g.closePath(); g.fill();
g.fillStyle = '#2CCBF2'; rr(g, -20, 170, 330, 70, 26); g.fill(); g.fillStyle = '#1E2A78'; g.fillRect(-20, 200, 330, 30);
}), -20, -20, CW + 40, CH + 40);
const mode = u >= 2.4 && u < 2.9 ? 1 : u >= 2.9 && u < 5.6 ? 2 : 0;
HZ_cat(k, u, mode);
k.restore();
const boil = Math.floor(u * 12) % 3;
if (u >= 2.9 && u < SHOW) {
k.globalAlpha = 0.9 - 0.3 * seg(u, 2.9, 3.5); k.fillStyle = '#FFFFFF'; k.beginPath();
for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + (hash(i + boil * 60) - 0.5) * 0.12, wd = 0.012 + 0.02 * hash(i + boil * 60 + 7), r0 = 82 + hash(i + boil * 60 + 9) * 40; k.moveTo(400 + Math.cos(a) * r0, 104 + Math.sin(a) * r0 * 0.7); k.lineTo(400 + Math.cos(a - wd) * 460, 104 + Math.sin(a - wd) * 460); k.lineTo(400 + Math.cos(a + wd) * 460, 104 + Math.sin(a + wd) * 460); k.closePath(); }
k.fill(); k.globalAlpha = 1;
}
const bs = u >= 2.9 ? HZ_xf(u, 2.9 + 2 / 30, { z: 0.42, w: 24, wig: 1.2, bob: 0, wf: 1.1, t1: 5.45 }) : null;
if (bs) {
k.save(); k.translate(400 + 7, 104 + 8); k.rotate(-0.05); k.scale(bs.s, bs.s); HZ_burst(k, 124, 74, 200 + boil); k.fillStyle = '#FF3D7F'; k.fill(); k.lineWidth = 4; k.strokeStyle = '#1A1030'; k.lineJoin = 'round'; k.stroke(); k.restore();
k.save(); k.translate(400, 104); k.rotate((-5 + 1.2 * Math.sin(u * 7)) * Math.PI / 180); k.scale(bs.s, bs.s); HZ_burst(k, 118, 70, 100 + boil); k.fillStyle = '#FFF15A'; k.fill(); k.lineWidth = 4; k.strokeStyle = '#1A1030'; k.stroke(); k.restore();
}
const TX = [312, 351, 390, 429, 468], TDY = [3, -6, 4, -5, 2], TR = [-7, 4, -3, 6, -5];
[...'今日份快乐'].forEach((ch, i) => HZ_draw(k, ch, TX[i], 52 + TDY[i], 38, HZ_ST.title, HZ_xf(u, 0.3 + i / 15, { drop: 30, r0: i % 2 ? 16 : -16, ph: i * 1.3, t1: 2.3 + i * 0.02 })));
[[298, 26, 0.8, '#FFFFFF'], [488, 30, 0.9, '#FFE14D'], [470, 84, 1.0, '#FFFFFF'], [296, 44, 3.1, '#FFFFFF'], [516, 58, 3.2, '#FFE14D'], [506, 158, 3.3, '#2CCBF2']].forEach(([x, y, t0, col], i) => {
const t1 = t0 < 2 ? 2.3 : SHOW + 0.05, f = HZ_xf(u, t0, { z: 0.45, w: 20, t1 }); if (!f) return;
HZ_spark(k, x, y, (7 + 2 * Math.sin(TAU * u * 1.5 + i)) * f.s, col, 1);
});
HZ_draw(k, '（小声）', 322, 96, 13, HZ_ST.aside, HZ_xf(u, 1.2, { z: 0.6, w: 26, wig: 1, bob: 1, t1: 2.3 }));
[...'正在光合作用…'].forEach((ch, i) => HZ_draw(k, ch, 364 + i * 13, 96, 12, HZ_ST.aside, HZ_xf(u, 1.3 + i * 0.033, { z: 0.6, w: 26, wig: 1, bob: 1, ph: i, t1: 2.32 })));
[[198, 44, -10], [222, 38, 6], [246, 46, 14]].forEach(([x, y, r], i) => { const f = HZ_xf(u, 2.4 + i / 15, { drop: 20, r0: r * 2, ph: i * 2, t1: 4.1 + i * 0.03 }); if (f) { f.y -= 6 * Math.abs(Math.sin(Math.PI * (u - 2.4) / 0.5)); f.r += r; } HZ_draw(k, '？', x, y, 30, HZ_ST.q, f); });
const sw = HZ_xf(u, 2.5, { z: 0.5, w: 22, wig: 0, bob: 0, t1: 4.1 });
if (sw) {
const p = out3(seg(u, 2.5, 3.4)); k.save(); k.translate(188 + 4 * p, 74 + 22 * p); k.scale(sw.s, sw.s); k.rotate(-0.25);
k.beginPath(); k.moveTo(0, -12); k.quadraticCurveTo(9, 0, 7, 5); k.arc(0, 5, 7, 0, Math.PI); k.quadraticCurveTo(-9, 0, 0, -12); k.closePath();
k.lineJoin = 'round'; k.lineWidth = 5; k.strokeStyle = '#1E2A78'; k.stroke(); k.lineWidth = 2.5; k.strokeStyle = '#FFFFFF'; k.stroke(); k.fillStyle = '#2CCBF2'; k.fill();
k.fillStyle = '#FFFFFF'; k.beginPath(); k.ellipse(-2.5, 3, 1.6, 3, 0.3, 0, TAU); k.fill(); k.restore();
}
[[344, '震'], [384, '惊'], [418, '！'], [444, '！']].forEach(([x, ch], i) => HZ_draw(k, ch, x, 98, 40, HZ_ST.shock, HZ_xf(u, 2.97 + i / 15, { drop: 24, r0: i % 2 ? 14 : -14, wig: 2.4, bob: 3, wf: 1.6, ph: i, t1: SHOW + 0.02 * i })));
[...'这发量合理吗？！'].forEach((ch, i) => HZ_draw(k, ch, 348 + i * 15, 142, 14, HZ_ST.sub, HZ_xf(u, 3.5 + i * 0.033, { z: 0.6, w: 28, wig: 1.2, bob: 2, ph: i * 0.7, t1: SHOW + 0.1 })));
if (u >= 4.3) {
const fs = Math.floor((u - 4.3) * 30), s0 = fs < 4 ? [2.2, 1.6, 0.92, 1.04][fs] : 1, po = u >= SHOW + 0.1 ? HZ_xf(u, 0, { wig: 0, bob: 0, t1: SHOW + 0.1 }) : { s: 1 };
if (po) {
k.save(); k.translate(58, 168); k.rotate(-0.24); k.scale(s0 * po.s, s0 * po.s); k.globalAlpha = 0.92;
k.fillStyle = 'rgba(255,255,255,0.75)'; k.beginPath(); k.arc(0, 0, 31, 0, TAU); k.fill();
k.strokeStyle = '#E8283C'; k.lineWidth = 3.5; k.beginPath(); k.arc(0, 0, 29, 0, TAU); k.stroke(); k.lineWidth = 1.5; k.beginPath(); k.arc(0, 0, 23.5, 0, TAU); k.stroke();
txt(k, '猫主子', 0, -3, `900 13px ${SANS}`, '#E8283C', 'center', 'middle'); txt(k, '认证', 0, 12, `900 10px ${SANS}`, '#E8283C', 'center', 'middle');
k.restore(); k.globalAlpha = 1;
}
}
const by = 9 + 1.5 * Math.sin(TAU * u / CYC * 4);
STK_plate(k, 12, by, 118, 24, 12, '#1E2A78', 3);
txt(k, '喵呜日记', 22, by + 17, `900 14px ${SANS}`, '#FFE14D');
txt(k, 'EP.07', 84, by + 16.5, `900 11px ${DISP}`, '#FF7FC8');
};
const LP_HZ = 128;
const LP_STEPS = 6;
const LP_N = 5;
const LP_MTS = [
{ px: 318, py: 18, l: 150, r: 500, c: [92, 118, 160], seed: 11 },
{ px: 140, py: 40, l: -30, r: 300, c: [104, 142, 150], seed: 37 },
{ px: 468, py: 54, l: 360, r: 580, c: [122, 150, 142], seed: 73 }
];
const LP_MESH = LP_MTS.map(m => {
const pts = [];
for (let i = 0; i <= LP_N; i++) {
const row = [];
for (let j = 0; j <= i; j++) {
const s = i ? j / i : 0.5, f = i / LP_N;
let x = m.px + f * ((m.l - m.px) * (1 - s) + (m.r - m.px) * s), y = m.py + f * (LP_HZ - m.py);
const id = m.seed + i * 17 + j * 5, edge = j === 0 || j === i, base = i === LP_N;
if (i > 0 && !base) { x += (hash(id) - 0.5) * (edge ? 8 : 18); y += (hash(id + 1) - 0.5) * (edge ? 4 : 12); }
const z = i ? Math.sin(Math.PI * s) * 46 * Math.sqrt(f) + hash(id + 2) * 14 : 18;
row.push([x, y, z]);
}
pts.push(row);
}
const tris = [];
for (let i = 0; i < LP_N; i++) for (let j = 0; j <= i; j++) {
tris.push([pts[i][j], pts[i + 1][j], pts[i + 1][j + 1]]);
if (j < i) tris.push([pts[i][j], pts[i + 1][j + 1], pts[i][j + 1]]);
}
return tris.map(t => {
const a = t[1].map((v, q) => v - t[0][q]), b = t[2].map((v, q) => v - t[0][q]);
let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
if (n[2] < 0) n = n.map(v => -v);
const L = Math.hypot(...n) || 1;
return { p: t, n: n.map(v => v / L) };
});
});
const LP_PINES = [[38, 0.9], [66, 0.7], [214, 0.8], [246, 1], [404, 0.75], [520, 0.9]];
const LP_BUF = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; })();
const LP_light = u => { const a = TAU * u / CYC; return [Math.cos(a) * 0.82, -0.5, Math.sin(a) * 0.82 + 0.28]; };
function LP_shade(c, n, L) {
const d = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / Math.hypot(...L);
const q = Math.round((0.22 + 0.78 * d) * LP_STEPS) / LP_STEPS;
const f = mix(0.45, 1.25, q);
return `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`;
}
function LP_tri(k, p, col) { k.beginPath(); k.moveTo(p[0][0], p[0][1]); k.lineTo(p[1][0], p[1][1]); k.lineTo(p[2][0], p[2][1]); k.closePath(); k.fillStyle = col; k.fill(); k.strokeStyle = col; k.lineWidth = 0.8; k.stroke(); }
CELLS[15] = (k, w, h, u) => {
const L = LP_light(u), a = TAU * u / CYC;
k.drawImage(layer('LP_sky', g => {
const band = [[0, 0, '#F3D9C4'], [0, 70, '#F7E6D3']];
g.fillStyle = '#EFCFB8'; g.fillRect(0, 0, CW, LP_HZ);
[[[0, 0], [260, 0], [0, 90]], [[260, 0], [539, 0], [539, 70]], [[0, 90], [300, 0], [539, 70], [539, LP_HZ], [0, LP_HZ]]].forEach((p, i) => {
g.beginPath(); p.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
g.fillStyle = ['#EBC6AE', '#F1D4BE', '#F6E2CF'][i]; g.fill();
});
void band;
}), 0, 0);
const sx = CW / 2 + Math.cos(a) * 220, sy = 34 - Math.sin(a) * 12, sr = 13 + Math.sin(a) * 3;
k.save(); k.globalAlpha = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(a));
k.beginPath(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.3; k.lineTo(sx + Math.cos(q) * sr, sy + Math.sin(q) * sr); } k.closePath();
k.fillStyle = '#FFB866'; k.fill(); k.restore();
const g = LP_BUF.getContext('2d'); g.clearRect(0, 0, CW, CH);
LP_MTS.forEach((m, mi) => LP_MESH[mi].forEach(t => LP_tri(g, t.p, LP_shade(m.c, t.n, L))));
LP_PINES.forEach(([x, s]) => {
for (let i = 0; i < 3; i++) {
const top = LP_HZ - (34 - i * 9) * s, bot = LP_HZ - (14 - i * 7) * s - 2, hw = (8 + i * 3) * s;
LP_tri(g, [[x, top], [x - hw, bot], [x, bot]], LP_shade([70, 118, 96], [-0.8, -0.2, 0.56], L));
LP_tri(g, [[x, top], [x, bot], [x + hw, bot]], LP_shade([70, 118, 96], [0.8, -0.2, 0.56], L));
}
g.fillStyle = '#6B4E3D'; g.fillRect(x - 1.5, LP_HZ - 4 * s - 2, 3, 4 * s + 2);
});
k.drawImage(LP_BUF, 0, 0);
k.fillStyle = '#5E7F96'; k.fillRect(0, LP_HZ, CW, CH - LP_HZ);
k.save(); k.globalAlpha = 0.5;
for (let y = LP_HZ; y < CH; y += 3) {
const sy0 = LP_HZ - (y - LP_HZ) * 1.1 - 3; if (sy0 < 0) break;
const dx = 3 * Math.sin(y * 0.22 - 2 * a);
k.drawImage(LP_BUF, 0, sy0, CW, 3, dx, y, CW, 3);
}
k.restore();
k.save(); k.globalAlpha = 0.22;
for (let i = 0; i < 7; i++) {
const x = (hash(i * 9 + 1) * CW + 30 * Math.sin(a + i)) % CW, y = LP_HZ + 10 + hash(i * 9 + 2) * 66, ww = 40 + hash(i) * 50;
LP_tri(k, [[x, y], [x + ww, y + 2], [x + ww * 0.4, y + 5]], '#DDEBF2');
}
k.restore();
const rx = 250 + 46 * Math.sin(a), ry = 172 + 1.5 * Math.sin(2 * a);
for (let i = 0; i < 4; i++) LP_tri(k, [[rx - 40, ry + i * 3], [rx + 40, ry + i * 3 - 1], [rx + 36, ry + i * 3 + 3]], LP_shade([196, 160, 96], [0, -0.3 + i * 0.25, 0.9], L));
LP_tri(k, [[rx - 4, ry - 26], [rx - 10, ry - 2], [rx + 4, ry - 2]], LP_shade([70, 84, 110], [-0.7, 0, 0.7], L));
LP_tri(k, [[rx - 4, ry - 26], [rx + 4, ry - 2], [rx + 6, ry - 10]], LP_shade([70, 84, 110], [0.7, 0, 0.7], L));
LP_tri(k, [[rx - 16, ry - 26], [rx - 4, ry - 36], [rx - 4, ry - 26]], LP_shade([222, 190, 120], [-0.6, -0.5, 0.6], L));
LP_tri(k, [[rx - 4, ry - 36], [rx + 8, ry - 26], [rx - 4, ry - 26]], LP_shade([222, 190, 120], [0.6, -0.5, 0.6], L));
k.strokeStyle = '#6B4E3D'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(rx + 6, ry - 14); k.lineTo(rx + 26, ry + 12); k.stroke();
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
