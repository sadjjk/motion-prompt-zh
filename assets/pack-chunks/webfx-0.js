MotionPrompt.chunk("webfx", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => clamp((u - a) / (b - a));
const inOut3 = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = t => 1 - Math.pow(1 - t, 3);
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const resetK = u => inOut3(seg(u, SHOW, SHOW + 0.6));
const fadeIn = u => 1 - resetK(u);
const presence = (u, a, b, c, d) => inOut3(seg(u, a, b)) * (1 - inOut3(seg(u, c, d)));
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function txt(k, s, x, y, f, col, align = 'left', base = 'alphabetic') {
k.font = f; k.fillStyle = col; k.textAlign = align; k.textBaseline = base; k.fillText(s, x, y);
}
function rr(k, x, y, w, h, r) {
r = Math.min(r, w / 2, h / 2);
k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const lerpC = (a, b, t) => [Math.round(mix(a[0], b[0], t)), Math.round(mix(a[1], b[1], t)), Math.round(mix(a[2], b[2], t))];
const path = (kf, u) => {
if (u <= kf[0][0]) return [kf[0][1], kf[0][2]];
for (let i = 1; i < kf.length; i++) if (u < kf[i][0]) { const a = kf[i - 1], b = kf[i], e = inOut3((u - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; }
const z = kf[kf.length - 1]; return [z[1], z[2]];
};
function cursor(k, x, y, press = 0, dark = false) {
const s = 1 - 0.12 * press;
k.save(); k.translate(x, y); k.scale(s, s);
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.5, 13); k.lineTo(7.5, 19.5); k.lineTo(10.5, 18.2); k.lineTo(7.6, 11.8); k.lineTo(13, 11.8); k.closePath();
k.fillStyle = dark ? '#16151B' : '#FFFFFF'; k.fill(); k.strokeStyle = dark ? '#FFFFFF' : '#16151B'; k.lineWidth = 1.3; k.lineJoin = 'round'; k.stroke();
k.restore();
}
function ripple(k, x, y, t, col = '255,255,255') {
if (t <= 0 || t >= 1) return;
k.strokeStyle = `rgba(${col},${0.6 * (1 - t)})`; k.lineWidth = 1.5;
k.beginPath(); k.arc(x, y, 5 + 26 * out3(t), 0, TAU); k.stroke();
}
const CELLS = [];
function hexLin(s) {
return [1, 3, 5].map(i => { const c = parseInt(s.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
}
function toLab([r, g, b]) {
const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromLab([L, A, B]) {
const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => Math.max(0, v));
}
function labRamp(cols, n = 256) {
const L = cols.map(c => toLab(hexLin(c))), out = new Float32Array(3 * n);
for (let q = 0; q < n; q++) {
const x = q / (n - 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), t = x - i;
out.set(fromLab([0, 1, 2].map(m => mix(L[i][m], L[i + 1][m], t))), 3 * q);
}
return out;
}
function vnoise(x, y, px = 0) {
const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
const i0 = px ? ((i % px) + px) % px : i, i1 = px ? (i0 + 1) % px : i + 1;
let a, b, c, d;
if (i0 >= -64 && i0 < 64 && i1 >= -64 && i1 < 64 && j >= -64 && j < 63) {
const r0 = (j + 64) * 128 + 64, r1 = r0 + 128;
a = NZ_T[r0 + i0]; b = NZ_T[r0 + i1]; c = NZ_T[r1 + i0]; d = NZ_T[r1 + i1];
} else {
a = hash(i0 * 57.31 + j * 113.7); b = hash(i1 * 57.31 + j * 113.7); c = hash(i0 * 57.31 + (j + 1) * 113.7); d = hash(i1 * 57.31 + (j + 1) * 113.7);
}
return mix(mix(a, b, sx), mix(c, d, sx), sy);
}
const NZ_T = Float64Array.from({ length: 128 * 128 }, (_, q) => hash(((q & 127) - 64) * 57.31 + ((q >> 7) - 64) * 113.7));
function fbm(x, y, px = 0) {
const m1 = px ? 2 : 2.03, m2 = px ? 4 : 4.01;
return 0.5 * vnoise(x, y, px) + 0.3 * vnoise(m1 * x + 11.1, m1 * y + 3.7, px * 2) + 0.2 * vnoise(m2 * x - 7.3, m2 * y + 9.2, px * 4);
}
function grainTab(seed) { return Float32Array.from({ length: CW * CH }, (_, p) => hash(p + seed)); }
let LIN8 = null, RAW8 = null;
function pixels(srgb = false) {
if (!LIN8) {
LIN8 = new Uint8Array(1024); RAW8 = new Uint8Array(1024);
for (let i = 0; i < 1024; i++) { const v = i / 1023; LIN8[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); RAW8[i] = Math.round(255 * v); }
}
const c = document.createElement('canvas'); c.width = CW; c.height = CH;
const x = c.getContext('2d'), img = x.createImageData(CW, CH), buf = new Float32Array(CW * CH * 3), L = srgb ? RAW8 : LIN8;
const d = img.data;
for (let p = 3; p < d.length; p += 4) d[p] = 255;
const ix = v => (v = v * 1023, v > 1023 ? 1023 : v > 0 ? v | 0 : 0);
return { buf, show(k) {
for (let p = 0, q = 0; p < d.length; p += 4, q += 3) {
d[p] = L[ix(buf[q])]; d[p + 1] = L[ix(buf[q + 1])]; d[p + 2] = L[ix(buf[q + 2])];
}
x.putImageData(img, 0, 0); k.drawImage(c, 0, 0);
} };
}
const UP_T = {};
function upGrid(src, W, H, C, out) {
const key = W + 'x' + H;
if (!UP_T[key]) {
const kx = W / CW, ky = H / CH, I = new Int32Array(CW), FX = new Float64Array(CW), J = new Int32Array(CH), FY = new Float64Array(CH);
for (let x = 0; x < CW; x++) { const gx = clamp((x + 0.5) * kx - 0.5, 0, W - 1.001); I[x] = gx | 0; FX[x] = gx - I[x]; }
for (let y = 0; y < CH; y++) { const gy = clamp((y + 0.5) * ky - 0.5, 0, H - 1.001); J[y] = gy | 0; FY[y] = gy - J[y]; }
UP_T[key] = { I, FX, J, FY };
}
const { I, FX, J, FY } = UP_T[key];
for (let y = 0, p = 0; y < CH; y++) {
const row = J[y] * W, fy = FY[y];
for (let x = 0; x < CW; x++, p += C) {
const fx = FX[x], o = C * (row + I[x]), o2 = o + C * W;
for (let c = 0; c < C; c++) {
const a = src[o + c], b = src[o2 + c], t = a + (src[o + C + c] - a) * fx;
out[p + c] = t + (b + (src[o2 + C + c] - b) * fx - t) * fy;
}
}
}
}
function gaussAt(W, H, x, y, r, fn) {
const rr = Math.ceil(3 * r);
for (let j = Math.max(0, Math.floor(y - rr)); j <= Math.min(H - 1, Math.ceil(y + rr)); j++)
for (let i = Math.max(0, Math.floor(x - rr)); i <= Math.min(W - 1, Math.ceil(x + rr)); i++)
fn(j * W + i, Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (2 * r * r)));
}
function fluidBake(o) {
const { W, H } = o, N = W * H, dt = 1 / o.fps, F = () => new Float32Array(N);
let U = F(), V = F(), U2 = F(), V2 = F(), P = F(), P2 = F(), R = F(), G = F(), B = F(), R2 = F(), G2 = F(), B2 = F();
const C = F(), DV = F(), S = {}, frames = [];
const samp = (f, x, y) => {
x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(H - 1.001, Math.max(0, y));
const i = x | 0, j = y | 0, fx = x - i, fy = y - j, q = j * W + i;
return (f[q] * (1 - fx) + f[q + 1] * fx) * (1 - fy) + (f[q + W] * (1 - fx) + f[q + W + 1] * fx) * fy;
};
const kv = 1 / (1 + o.vdis * dt), kd = 1 / (1 + o.ddis * dt);
for (let s = 1; s <= o.steps; s++) {
Object.assign(S, { U, V, R, G, B }); o.inject(o.t0 + s * dt, S);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i, l = i > 0 ? q - 1 : q, r = i < W - 1 ? q + 1 : q, tp = j > 0 ? q - W : q, bt = j < H - 1 ? q + W : q;
C[q] = 0.5 * ((V[r] - V[l]) - (U[bt] - U[tp]));
}
for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
const q = j * W + i, nx = 0.5 * (Math.abs(C[q + 1]) - Math.abs(C[q - 1])), ny = 0.5 * (Math.abs(C[q + W]) - Math.abs(C[q - W]));
const len = Math.hypot(nx, ny) + 1e-4, w = o.curl * C[q];
U[q] += (ny / len) * w * dt; V[q] += (-nx / len) * w * dt;
}
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i;
const uL = i > 0 ? U[q - 1] : -U[q], uR = i < W - 1 ? U[q + 1] : -U[q], vT = j > 0 ? V[q - W] : -V[q], vB = j < H - 1 ? V[q + W] : -V[q];
DV[q] = 0.5 * (uR - uL + vB - vT);
}
for (let q = 0; q < N; q++) P[q] *= o.pdecay;
for (let it = 0; it < o.iter; it++) {
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i;
const pL = i > 0 ? P[q - 1] : P[q], pR = i < W - 1 ? P[q + 1] : P[q], pT = j > 0 ? P[q - W] : P[q], pB = j < H - 1 ? P[q + W] : P[q];
P2[q] = (pL + pR + pT + pB - DV[q]) * 0.25;
}
[P, P2] = [P2, P];
}
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i;
const pL = i > 0 ? P[q - 1] : P[q], pR = i < W - 1 ? P[q + 1] : P[q], pT = j > 0 ? P[q - W] : P[q], pB = j < H - 1 ? P[q + W] : P[q];
U[q] -= 0.5 * (pR - pL); V[q] -= 0.5 * (pB - pT);
}
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i, x = i - dt * U[q], y = j - dt * V[q];
U2[q] = samp(U, x, y) * kv; V2[q] = samp(V, x, y) * kv;
}
[U, U2] = [U2, U]; [V, V2] = [V2, V];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const q = j * W + i, x = i - dt * U[q], y = j - dt * V[q];
R2[q] = samp(R, x, y) * kd; G2[q] = samp(G, x, y) * kd; B2[q] = samp(B, x, y) * kd;
}
[R, R2] = [R2, R]; [G, G2] = [G2, G]; [B, B2] = [B2, B];
if (s >= o.keep) {
const f = new Uint8Array(3 * N), e = v => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, v) / 2)));
for (let q = 0; q < N; q++) { f[3 * q] = e(R[q]); f[3 * q + 1] = e(G[q]); f[3 * q + 2] = e(B[q]); }
frames.push(f);
}
}
return frames;
}
const DYE = Float32Array.from({ length: 256 }, (_, q) => 2 * (q / 255) ** 2);
function dyeAt(frames, f, out, wgt) {
f = clamp(f, 0, frames.length - 1.0001);
const a = Math.floor(f), A = frames[a], Bf = frames[Math.min(frames.length - 1, a + 1)], e = f - a;
for (let i = 0; i < out.length; i++) out[i] += wgt * mix(DYE[A[i]], DYE[Bf[i]], e);
}
const XMAS_TURN = TAU / 3;
const XMAS_COL = {
green: [60, 190, 100], pine: [25, 135, 70], mint: [140, 225, 140],
gold: [255, 196, 80], red: [230, 55, 55], blue: [80, 140, 255],
emerald: [15, 138, 75], leaf: [22, 163, 74], aqua: [52, 211, 153], deep: [6, 95, 70],
lemon: [254, 240, 138], white: [255, 255, 255], coral: [248, 113, 113]
};
const XMAS_GREENS = ['green', 'pine', 'mint'];
const XMAS_BALLS = ['red', 'gold', 'blue', 'red', 'gold'];
function xmasPoints() {
if (xmasPoints.t) return xmasPoints.t;
const base = [];
for (let i = 0; i < 130; i++) {
const c = hash(i + 1200), col = XMAS_GREENS[c < 0.45 ? 0 : c < 0.85 ? 1 : 2];
base.push([1 - Math.sqrt(hash(i * 3 + 1)), hash(i * 3 + 2) * XMAS_TURN, 0.7 + 0.3 * hash(i * 3 + 3), 0.6 + 0.6 * hash(i + 900), 0, col]);
}
for (let i = 0; i < 36; i++) { const h = i / 36; base.push([h, h * 1.6 * TAU, 1.04, 1.0, 1, 'gold']); }
for (let i = 0; i < 14; i++) {
base.push([0.1 + 0.74 * (i + hash(i + 1500)) / 14, ((i * 0.618) % 1) * XMAS_TURN, 1.02, 1, 2, XMAS_BALLS[i % XMAS_BALLS.length]]);
}
const t = [];
base.forEach(p => { for (let s = 0; s < 3; s++) t.push([p[0], p[1] + s * XMAS_TURN, p[2], p[3], p[4], p[5]]); });
return (xmasPoints.t = t);
}
function xmasSprite(name) {
const C = xmasSprite.c || (xmasSprite.c = {});
if (C[name]) return C[name];
const [r, g, b] = XMAS_COL[name], w = v => Math.round(mix(v, 255, 0.6));
const c = document.createElement('canvas'); c.width = c.height = 32;
const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
gr.addColorStop(0, `rgba(${w(r)},${w(g)},${w(b)},1)`); gr.addColorStop(0.22, `rgba(${r},${g},${b},0.85)`);
gr.addColorStop(0.55, `rgba(${r},${g},${b},0.22)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
return (C[name] = c);
}
function xmasGlow(k, x, y, r, a, col = 'gold') {
if (a <= 0 || r <= 0) return;
k.globalAlpha = Math.min(1, a); k.drawImage(xmasSprite(col), x - r, y - r, 2 * r, 2 * r); k.globalAlpha = 1;
}
function xmasBall(k, x, y, r, a, col) {
if (a <= 0 || r <= 0.2) return;
const [R, G, B] = XMAS_COL[col], hi = v => Math.round(mix(v, 255, 0.6)), lo = v => Math.round(v * 0.45);
k.save();
k.globalCompositeOperation = 'lighter'; xmasGlow(k, x, y, r * 2.6, 0.3 * a, col);
k.globalCompositeOperation = 'source-over'; k.globalAlpha = Math.min(1, a);
const gr = k.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
gr.addColorStop(0, `rgb(${hi(R)},${hi(G)},${hi(B)})`); gr.addColorStop(0.5, `rgb(${R},${G},${B})`); gr.addColorStop(1, `rgb(${lo(R)},${lo(G)},${lo(B)})`);
k.fillStyle = gr; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
k.fillStyle = 'rgba(255,255,255,0.85)'; k.beginPath(); k.arc(x - r * 0.35, y - r * 0.38, r * 0.22, 0, TAU); k.fill();
k.restore();
}
function xmasSky(k) {
const g = k.createLinearGradient(0, 0, 0, CH);
g.addColorStop(0, '#050B18'); g.addColorStop(1, '#0E1A30');
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
}
function xmasTree(k, cx, by, H, R, a, grow, lit = 1) {
const P = xmasPoints(), balls = [];
k.save(); k.globalCompositeOperation = 'lighter';
for (let j = 0; j < P.length; j++) {
const p = P[j], g = grow(p[0], j, p[4]);
if (g <= 0) continue;
if (p[4] === 2) {
const th = p[1] + a, rr = (1 - p[0]) * p[2], X = rr * R * Math.cos(th), Z = rr * R * Math.sin(th);
balls.push([cx + X, by - p[0] * H + 0.18 * Z, Z, R > 0 ? 0.5 + 0.5 * Z / R : 1, g, p[5]]);
continue;
}
const hh = p[0] * g, rr = (1 - p[0]) * mix(p[2] * 1.5 + 0.25, p[2], g), th = p[1] + a + (1 - g) * 1.5;
const X = rr * R * Math.cos(th), Z = rr * R * Math.sin(th), d = R > 0 ? 0.5 + 0.5 * Z / R : 1;
const x = cx + X, y = by - hh * H + 0.18 * Z, s = p[3] * (0.75 + 0.7 * d);
xmasGlow(k, x, y, (p[4] ? 5 : 4.2) * s, g * lit * (0.3 + 0.7 * d), p[5]);
}
k.restore();
balls.sort((A, B) => A[2] - B[2]);
for (const [x, y, , d, g, col] of balls) xmasBall(k, x, y, 3.4 * (0.75 + 0.7 * d) * g, clamp(g) * lit * (0.35 + 0.65 * d), col);
}
function xmasStar(k, x, y, s, b) {
if (b <= 0 || s <= 0) return;
k.save(); k.globalCompositeOperation = 'lighter';
xmasGlow(k, x, y, s * 3.2, 0.9 * b, 'gold');
k.beginPath();
for (let i = 0; i < 10; i++) {
const r = i % 2 ? s * 0.42 : s, t = -Math.PI / 2 + i * Math.PI / 5;
k.lineTo(x + r * Math.cos(t), y + r * Math.sin(t));
}
k.closePath(); k.fillStyle = `rgba(255,222,120,${b})`; k.fill();
k.restore();
}
function xmasSnow(k, u, n, a) {
for (let i = 0; i < n; i++) {
const loops = 1 + (i % 2), y = ((hash(i + 6000) + loops * u / CYC) % 1) * (CH + 12) - 6;
const x = hash(i + 5000) * CW + 6 * Math.sin(TAU * u / CYC + hash(i + 7000) * TAU);
k.fillStyle = `rgba(236,244,255,${a * (0.25 + 0.45 * hash(i + 8000))})`;
k.beginPath(); k.arc(x, y, 0.6 + 1.1 * hash(i + 9000), 0, TAU); k.fill();
}
}
const UNF_N = 4, UNF_GAP = 0.014;
const UNF_PAPER = [251, 249, 244], UNF_COVER = [217, 208, 243];
const UNF_TINT = ['#f7ccd6', '#dbe8fb', '#cfe8c4', '#fff3b5'];
const UNF_LIGHT = [0.35, 0.85, 0.4];
const unfHex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const unfSmooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
const unfFocus = (i, f) => unfSmooth(1 - Math.abs(i - f));
const unfDir = a => [Math.cos(a), 0, Math.sin(a)];
const add3 = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
function unfAngles(f, open) {
const b = [], g = [];
let sb = 0, sg = 0;
for (let i = 0; i < UNF_N; i++) {
const d = Math.abs(i - f), bb = unfSmooth(1 - d), gg = (1 - bb) * Math.exp(-0.9 * d) + 1e-4;
b.push(bb); g.push(gg); sb += bb; sg += gg;
}
const rest = Math.PI - Math.PI / 2 * sb, phi = [0];
for (let i = 0; i < UNF_N; i++) phi.push(phi[i] + (Math.PI / 2 * b[i] + rest * g[i] / sg) * open);
return phi;
}
function unfApex(a, b) {
const th = Math.min(b - a, Math.PI / 2), m = (a + b) / 2, x = 1 / Math.cos(th / 2), y = Math.sqrt(Math.max(0, 2 - x * x));
return [Math.cos(m) * x, y, Math.sin(m) * x];
}
const UNF_BG = '#E6DFD2', UNF_TITLE = 'rgba(92,70,58,0.9)', UNF_GRAIN = 0.55;
function unfGrain() {
if (unfGrain.c) return unfGrain.c;
const c = document.createElement('canvas'); c.width = CW; c.height = CH;
const x = c.getContext('2d'), im = x.createImageData(CW, CH);
for (let i = 0; i < CW * CH; i++) {
const v = hash(i * 0.731 + 5) * 0.7 + hash(Math.floor(i / 3) * 1.37 + 9) * 0.3, g = v > 0.5 ? 255 : 0;
im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = g; im.data[i * 4 + 3] = Math.abs(v - 0.5) * 2 * 40;
}
x.putImageData(im, 0, 0);
return (unfGrain.c = c);
}
function unfCam(phi, f, e) {
const i0 = Math.max(0, Math.min(UNF_N - 2, Math.floor(f))), fr = clamp(f - i0);
const ca = (phi[i0] + phi[i0 + 1]) / 2, cb = (phi[i0 + 1] + phi[i0 + 2]) / 2, gF = ca + (cb - ca) * fr;
const yaw = Math.PI / 2 + (gF - Math.PI / 2) * e, pitch = (8 + 24 * e) * Math.PI / 180;
const d = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)];
const T = [0.5 + (Math.cos(gF) * 0.45 - 0.5) * e, 0.5, Math.sin(gF) * 0.45 * e];
const rl = Math.hypot(d[2], d[0]), r = [d[2] / rl, 0, -d[0] / rl];
const up = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
const s = 1.2 * Math.min(CH / (1.7 + e), CW / (1.9 + 1.2 * e));
const P = p => {
const v = [p[0] - T[0], p[1] - T[1], p[2] - T[2]];
return [CW / 2 + s * (v[0] * r[0] + v[2] * r[2]), CH / 2 - s * (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]), v[0] * d[0] + v[1] * d[1] + v[2] * d[2]];
};
return { d, s, P };
}
function unfCrease(k, cam, pts, alpha = 1) {
if (alpha <= 0.01) return;
k.beginPath();
pts.forEach((p, i) => { const q = cam.P(p); if (i) k.lineTo(q[0], q[1]); else k.moveTo(q[0], q[1]); });
k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = 0.8;
k.strokeStyle = `rgba(90,66,50,${0.32 * alpha})`; k.stroke();
k.save(); k.translate(0.8, 0.8); k.strokeStyle = `rgba(255,255,255,${0.5 * alpha})`; k.stroke(); k.restore();
}
function unfFill(k, cam, pts, col, alpha, seed = 0) {
if (alpha <= 0.01) return;
const Q = pts.map(p => cam.P(p));
const path = (dx = 0, dy = 0) => { k.beginPath(); Q.forEach((q, i) => (i ? k.lineTo(q[0] + dx, q[1] + dy) : k.moveTo(q[0] + dx, q[1] + dy))); k.closePath(); };
k.lineJoin = 'round';
if (seed) { path(1.2, 1.6); k.fillStyle = `rgba(70,45,30,${0.2 * alpha})`; k.fill(); }
path(); k.globalAlpha = alpha; k.fillStyle = col; k.fill();
if (seed) { k.strokeStyle = 'rgba(255,253,248,0.9)'; k.lineWidth = 1.1; }
else { k.strokeStyle = 'rgba(110,84,64,0.35)'; k.lineWidth = 0.9; }
k.stroke(); k.globalAlpha = 1;
}
const unfRect = (F, x0, y0, x1, y1) => [F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)];
const unfOval = (F, cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => F(cx + rx * Math.cos(i / n * TAU), cy + ry * Math.sin(i / n * TAU)));
function unfShade(base, tint, mixK, normal, rv) {
const c = lerpC(base, tint, mixK), l = Math.abs(normal[0] * UNF_LIGHT[0] + normal[1] * UNF_LIGHT[1] + normal[2] * UNF_LIGHT[2]);
const fk = mix(0.8 + 0.2 * l, 0.92 + 0.08 * l, rv);
return rgb(c.map(v => Math.round(v * fk)));
}
function unfWall(k, cam, F, side, p, rv, seed) {
const ink = 0.55 + 0.45 * rv, tint = UNF_TINT[p];
unfCrease(k, cam, [F(0.03, 0.08), F(0.97, 0.08)], ink * 0.6);
if (side === 'A') {
const win = unfRect(F, 0.4, 0.42, 0.78, 0.8);
unfFill(k, cam, win, '#dbe8fb', rv * 0.9, seed + 2);
unfCrease(k, cam, [F(0.59, 0.42), F(0.59, 0.8)], ink);
unfCrease(k, cam, [F(0.4, 0.61), F(0.78, 0.61)], ink);
unfCrease(k, cam, [F(0.3, 0.86), F(0.88, 0.86)], ink);
for (const [x0, dx] of [[0.32, 1], [0.86, -1]]) {
const cur = [F(x0, 0.86), F(x0 + dx * 0.11, 0.86), F(x0 + dx * 0.07, 0.62), F(x0 + dx * 0.1, 0.4), F(x0 + dx * 0.02, 0.38)];
unfFill(k, cam, cur, tint, rv, seed + 7 + dx);
}
} else {
const fr = unfRect(F, 0.3, 0.52, 0.64, 0.8);
unfFill(k, cam, fr, '#fff3b5', rv * 0.9, seed + 2);
unfCrease(k, cam, [F(0.33, 0.56), F(0.42, 0.68), F(0.48, 0.61), F(0.55, 0.72), F(0.61, 0.56)], ink);
unfFill(k, cam, unfOval(F, 0.38, 0.73, 0.025, 0.025, 12), '#f6b7aa', rv, seed + 5);
unfCrease(k, cam, [F(0.2, 0.34), F(0.86, 0.34)], ink);
[[0.28, 0.13, '#f8d2c6'], [0.35, 0.16, '#cfe8c4'], [0.42, 0.12, '#d9d0f3'], [0.5, 0.15, tint]].forEach(([x, hgt, c], i) => {
const bk = unfRect(F, x, 0.34, x + 0.06, 0.34 + hgt);
unfFill(k, cam, bk, c, rv, seed + 10 + i);
});
}
}
function unfPopParts(kind, tint) {
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const leaf = (ang, len, wd) => Array.from({ length: 13 }, (_, i) => {
const q = i / 12, s2 = q < 0.5 ? q * 2 : 2 - q * 2, side = q < 0.5 ? 1 : -1, along = s2 * len, wid = Math.sin(s2 * Math.PI) * wd * side;
return [Math.sin(ang) * along + Math.cos(ang) * wid, 0.3 + Math.cos(ang) * along - Math.sin(ang) * wid];
});
if (kind === 'plant') return [[leaf(-0.55, 0.58, 0.12), '#cfe8c4'], [leaf(0.5, 0.56, 0.12), '#cfe8c4'], [leaf(0, 0.68, 0.13), '#cfe8c4'], [[[-0.17, 0], [0.17, 0], [0.23, 0.32], [-0.23, 0.32]], '#f3c8b0']];
if (kind === 'chair') return [[R(-0.3, 0, -0.24, 0.42), '#ead3b2'], [R(0.24, 0, 0.3, 0.42), '#ead3b2'], [R(-0.28, 0.46, 0.28, 1), tint], [R(-0.38, 0.38, 0.38, 0.5), '#ead3b2']];
if (kind === 'lamp') return [[[[-0.2, 0], [0.2, 0], [0.12, 0.07], [-0.12, 0.07]], '#ead3b2'], [R(-0.025, 0.07, 0.025, 0.7), '#ead3b2'], [[[-0.32, 0.64], [0.32, 0.64], [0.18, 1], [-0.18, 1]], '#ffe39a']];
return [[R(-0.42, 0, -0.35, 0.5), '#ead3b2'], [R(0.35, 0, 0.42, 0.5), '#ead3b2'], [R(-0.5, 0.48, 0.5, 0.6), '#ead3b2'], [R(0.06, 0.6, 0.26, 0.82), '#f7ccd6'], [R(-0.3, 0.6, -0.12, 0.7), tint]];
}
const UNF_POPS = [
[['lamp', [0.3, 0.62], 0.5], ['table', [0.62, 0.3], 0.34]],
[['plant', [0.3, 0.62], 0.46], ['chair', [0.62, 0.3], 0.4]],
[['lamp', [0.3, 0.62], 0.5], ['table', [0.62, 0.3], 0.34]],
[['plant', [0.3, 0.62], 0.46], ['chair', [0.62, 0.3], 0.4]],
];
const NEB_H = 12.4, NEB_R = 4.55, NEB_TURNS = 4.6;
const NEB_PX = 11.5, NEB_CAM = 34;
const NEB_PAL = [['emerald', 0.30], ['leaf', 0.24], ['aqua', 0.16], ['deep', 0.08], ['lemon', 0.12], ['white', 0.06], ['coral', 0.04]];
const nebMaxR = t => NEB_R * t * (1 + 0.12 * Math.sin(11 * Math.PI * t));
function nebBurst(i) {
const c = hash(i + 31000) * 2 - 1, a = hash(i + 32000) * TAU, s = Math.sqrt(1 - c * c);
const R = 3.4 + 8.6 * Math.pow(hash(i + 33000), 0.8);
return [R * s * Math.cos(a) * 1.55, R * c * 0.6, R * s * Math.sin(a) - 1.2];
}
function nebPoints() {
if (nebPoints.t) return nebPoints.t;
const pts = [], at = (t, th, r) => [r * Math.cos(th), (0.5 - t) * NEB_H, r * Math.sin(th)];
for (let i = 0; i < 620; i++) {
const t = Math.pow(hash(i + 30000), 0.78), r = nebMaxR(t) * (0.42 + 0.58 * Math.pow(hash(i + 34000), 0.35));
let c = hash(i + 35000), col = NEB_PAL[NEB_PAL.length - 1][0];
for (const [n, wt] of NEB_PAL) { if (c < wt) { col = n; break; } c -= wt; }
pts.push({ k: 0, i, p: at(t, hash(i + 30500) * TAU, r), e: nebBurst(i), col, ph: hash(i + 36000) * TAU, s: 0.7 + 0.6 * hash(i + 37000) });
}
for (let i = 0; i < 150; i++) {
const t = 0.04 + 0.94 * i / 149;
pts.push({ k: 1, i, p: at(t, t * NEB_TURNS * TAU, nebMaxR(t) * 1.06), e: nebBurst(i + 700), col: i % 3 ? 'lemon' : 'gold', ph: 0, s: 1 });
}
for (let i = 0; i < 18; i++) {
const t = 0.18 + 0.74 * (i + hash(i + 38000)) / 18;
pts.push({ k: 2, i, p: at(t, ((i * 0.618) % 1) * TAU, nebMaxR(t) * 0.98), e: nebBurst(i + 900).map(v => v * 0.8), col: XMAS_BALLS[i % XMAS_BALLS.length], ph: 0, s: 1 });
}
return (nebPoints.t = pts);
}
function nebSpark(k, x, y, r, a) {
if (a <= 0 || r <= 0) return;
k.fillStyle = `rgba(255,250,220,${a})`; k.beginPath();
for (let i = 0; i < 8; i++) {
const q = i % 2 ? r * 0.45 : r * 1.6, t = i * Math.PI / 4;
k.lineTo(x + q * Math.cos(t), y + q * Math.sin(t));
}
k.closePath(); k.fill();
}
const PF_W = 99, PF_H = 120, PF_S = 2;
const PF_HITS = [[0.5, 3.0], [1.3, 3.8], [2.1, 4.6]];
const PF_CAP = ['Silent Night', 'Merry Christmas', 'Joy to the World'];
function pfSpring(idx) {
const C = pfSpring.c || (pfSpring.c = []);
if (C[idx]) return C[idx];
const [t1, t2] = PF_HITS[idx];
const dt = 1 / 240, n = Math.ceil(CYC / dt) + 2, A = new Float32Array(n), V = new Float32Array(n);
let a = 0, v = 0, tg = 0;
for (let i = 0; i < n; i++) {
const t = i * dt;
if (t >= t1 && t - dt < t1) { tg = Math.PI; v += 2.6; }
if (t >= t2 && t - dt < t2) { tg = 0; v -= 2.6; }
v = (v + (tg - a) * 34 * dt) * Math.exp(-6.2 * dt); a += v * dt;
A[i] = a; V[i] = v;
}
return (C[idx] = { A, V, dt });
}
function pfGrain(x) {
if (!pfGrain.c) {
const c = document.createElement('canvas'); c.width = c.height = 64;
const t = c.getContext('2d'), d = t.createImageData(64, 64);
for (let i = 0; i < 64 * 64; i++) {
const g = 150 + 90 * hash(i + 43000);
d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = g; d.data[i * 4 + 3] = 18 * hash(i + 43500);
}
t.putImageData(d, 0, 0); pfGrain.c = c;
}
x.fillStyle = x.createPattern(pfGrain.c, 'repeat'); x.fillRect(0, 0, 660, 804);
}
function pfStar5(x, cx, cy, r, col) {
x.beginPath();
for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.42 : r, t = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(cx + q * Math.cos(t), cy + q * Math.sin(t)); }
x.closePath(); x.fillStyle = col; x.fill();
}
const PF_LIGHTS = ['#fde047', '#ef4444', '#34d399', '#fff7ed', '#f59e0b'];
function pfTree(x, cx, Y, S, { top = 0.16, bot = 0.8, hw = 0.33, snow = false, lights = 24, seed = 0 } = {}) {
const h = bot - top;
x.fillStyle = '#5b3a1e'; x.fillRect(cx - S * 0.035, Y + S * (bot - 0.02), S * 0.07, S * 0.09);
[[0.02, 0.4, 0.5], [0.18, 0.68, 0.75], [0.36, 1, 1]].forEach(([t, b, w], i) => {
const yt = Y + S * (top + t * h), yb = Y + S * (top + b * h), ww = S * hw * w;
x.fillStyle = i % 2 ? '#15803d' : '#166534';
x.beginPath(); x.moveTo(cx, yt); x.lineTo(cx + ww, yb); x.lineTo(cx - ww, yb); x.closePath(); x.fill();
if (snow) {
x.fillStyle = '#eef4fb'; x.beginPath(); x.moveTo(cx - ww, yb);
for (let s = 0; s <= 8; s++) x.lineTo(cx - ww + 2 * ww * s / 8, yb - S * (s % 2 ? 0.035 : 0.012));
x.lineTo(cx + ww, yb); x.closePath(); x.fill();
}
});
for (let i = 0; i < lights; i++) {
const yy = 0.1 + 0.86 * hash(i + seed + 44500), mw = yy * hw * 0.85;
x.fillStyle = PF_LIGHTS[i % PF_LIGHTS.length];
x.beginPath(); x.arc(cx + S * mw * (2 * hash(i + seed + 44600) - 1), Y + S * (top + yy * h), S * 0.013, 0, TAU); x.fill();
}
pfStar5(x, cx, Y + S * top, S * 0.06, '#fcd34d');
}
function pfArt(x, X, Y, S, idx) {
const BG = [['#312e81', '#0f172a'], ['#1e3a5f', '#0f172a'], ['#7f1d1d', '#1c1917']][idx];
const g = x.createLinearGradient(X, Y, X + S, Y + S); g.addColorStop(0, BG[0]); g.addColorStop(1, BG[1]);
x.fillStyle = g; x.fillRect(X, Y, S, S);
for (let i = 0; i < 40; i++) {
const o = i + idx * 97;
x.fillStyle = `rgba(255,250,230,${0.25 + 0.6 * hash(o + 44000)})`;
x.beginPath(); x.arc(X + S * hash(o + 44100), Y + S * 0.7 * hash(o + 44200), 1.5 + 3 * hash(o + 44300), 0, TAU); x.fill();
}
const cx = X + S / 2;
if (idx === 0) {
x.fillStyle = '#fde68a'; x.beginPath(); x.arc(X + S * 0.78, Y + S * 0.2, S * 0.08, 0, TAU); x.fill();
x.fillStyle = BG[0]; x.beginPath(); x.arc(X + S * 0.815, Y + S * 0.175, S * 0.07, 0, TAU); x.fill();
pfTree(x, cx - S * 0.04, Y, S, { top: 0.18, bot: 0.82, hw: 0.32, snow: true, lights: 10, seed: 0 });
} else if (idx === 1) {
pfTree(x, cx, Y, S, { top: 0.14, bot: 0.8, hw: 0.34, lights: 30, seed: 300 });
x.save(); x.globalCompositeOperation = 'lighter';
const gl = x.createRadialGradient(cx, Y + S * 0.55, 0, cx, Y + S * 0.55, S * 0.45);
gl.addColorStop(0, 'rgba(253,224,71,0.22)'); gl.addColorStop(1, 'rgba(253,224,71,0)');
x.fillStyle = gl; x.fillRect(X, Y, S, S); x.restore();
} else {
pfTree(x, cx, Y, S, { top: 0.12, bot: 0.7, hw: 0.28, lights: 18, seed: 600 });
[[-0.2, 0.2, 0.16, '#b91c1c'], [0.12, 0.16, 0.13, '#1d4ed8']].forEach(([dx, wd, ht, c]) => {
const x0 = cx + S * dx, y0 = Y + S * (0.86 - ht);
x.fillStyle = c; x.fillRect(x0, y0, S * wd, S * ht);
x.fillStyle = '#f5c542'; x.fillRect(x0 + S * wd * 0.44, y0, S * wd * 0.12, S * ht); x.fillRect(x0, y0 + S * ht * 0.4, S * wd, S * 0.022);
x.beginPath(); x.ellipse(x0 + S * wd * 0.38, y0 - S * 0.02, S * 0.035, S * 0.02, -0.5, 0, TAU);
x.ellipse(x0 + S * wd * 0.62, y0 - S * 0.02, S * 0.035, S * 0.02, 0.5, 0, TAU); x.fill();
});
}
x.fillStyle = '#e8eef7'; x.beginPath(); x.ellipse(cx, Y + S * 1.02, S * 0.75, S * 0.18, 0, 0, TAU); x.fill();
}
function pfFront(x, idx) {
const g = x.createLinearGradient(0, 0, 660, 804);
g.addColorStop(0, '#f1ece0'); g.addColorStop(0.5, '#eae3d3'); g.addColorStop(1, '#e4dcc9');
x.fillStyle = g; x.fillRect(0, 0, 660, 804); pfGrain(x);
x.strokeStyle = 'rgba(196,152,68,0.58)'; x.lineWidth = 4; x.strokeRect(10, 10, 640, 784);
x.strokeStyle = 'rgba(120,96,60,0.16)'; x.lineWidth = 2; x.strokeRect(18, 18, 624, 768);
const P = 42, S = 576;
x.fillStyle = 'rgba(40,32,22,0.22)'; x.fillRect(P - 3, P - 3, S + 6, S + 6);
x.save(); x.beginPath(); x.rect(P, P, S, S); x.clip();
pfArt(x, P, P, S, idx);
const sh = x.createLinearGradient(0, P, 0, P + 26);
sh.addColorStop(0, 'rgba(0,0,0,0.22)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
x.fillStyle = sh; x.fillRect(P, P, S, 26); x.restore();
x.strokeStyle = 'rgba(182,142,72,0.45)'; x.lineWidth = 2.5; x.strokeRect(P, P, S, S);
x.fillStyle = '#b98932'; x.font = '600 22px Georgia, serif'; x.textBaseline = 'alphabetic';
x.textAlign = 'left'; x.fillText('✦', 44, P + S + 104);
x.textAlign = 'right'; x.fillText('NO.' + String(idx + 1).padStart(2, '0'), 616, P + S + 104);
x.fillStyle = '#3d342a'; x.font = 'italic 500 35px Baskerville, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
x.fillText(PF_CAP[idx], 330, P + S + 78);
x.strokeStyle = 'rgba(185,137,50,0.5)'; x.lineWidth = 2;
x.beginPath(); x.moveTo(282, P + S + 112); x.lineTo(378, P + S + 112); x.stroke();
}
function pfBack(x, idx) {
const g = x.createLinearGradient(0, 0, 660, 804);
g.addColorStop(0, '#efe8d8'); g.addColorStop(1, '#e1d6be');
x.fillStyle = g; x.fillRect(0, 0, 660, 804); pfGrain(x);
x.strokeStyle = '#b98932'; x.lineWidth = 5; x.strokeRect(22, 22, 616, 760);
x.strokeStyle = 'rgba(185,137,50,0.45)'; x.lineWidth = 2; x.strokeRect(34, 34, 592, 736);
x.fillStyle = '#991b1b'; x.fillRect(500, 56, 102, 118);
x.strokeStyle = '#f5d073'; x.lineWidth = 3; x.strokeRect(508, 64, 86, 102);
x.fillStyle = '#fde68a'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
x.font = 'bold 42px Georgia, serif'; x.fillText('❄', 551, 122);
x.font = `600 16px ${SANS}`; x.fillText('DEC 25', 551, 152);
x.strokeStyle = 'rgba(130,96,56,0.45)'; x.lineWidth = 2.5; x.beginPath(); x.arc(450, 115, 42, 0, TAU); x.stroke();
x.fillStyle = 'rgba(120,88,48,0.65)'; x.font = `600 14px ${SANS}`;
x.fillText('NORTH POLE', 450, 110); x.fillText('2026', 450, 130);
x.textAlign = 'left'; x.fillStyle = '#9b2226'; x.font = 'italic 600 44px Baskerville, Georgia, serif'; x.fillText('Merry Christmas', 62, 118);
x.fillStyle = '#7c6a52'; x.font = '500 20px Georgia, serif';
x.fillText('MEMORY CARD  #' + String(idx + 1).padStart(2, '0') + '  ·  ' + PF_CAP[idx], 64, 166);
x.strokeStyle = 'rgba(185,137,50,0.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(62, 212); x.lineTo(598, 212); x.stroke();
const text = '愿圣诞的星光与温暖，陪伴你度过每一个闪耀的日子。', lines = [];
for (let i = 0; i < text.length; i += 13) lines.push(text.slice(i, i + 13));
x.fillStyle = '#3a3026'; x.font = `500 32px ${SANS}`; x.textAlign = 'center';
lines.forEach((l, i) => x.fillText(l, 330, 390 - (lines.length - 1) * 28 + i * 58));
x.strokeStyle = 'rgba(140,116,86,0.22)'; x.lineWidth = 1.5;
for (let l = 0; l < 3; l++) { x.beginPath(); x.moveTo(90, 540 + l * 48); x.lineTo(570, 540 + l * 48); x.stroke(); }
x.textAlign = 'left'; x.fillStyle = '#7c6a52'; x.font = 'italic 500 28px Baskerville, Georgia, serif'; x.fillText('with love ♡', 90, 720);
const sg = x.createRadialGradient(530, 700, 6, 540, 712, 52);
sg.addColorStop(0, '#c0392b'); sg.addColorStop(1, '#7f1d1d');
x.fillStyle = sg; x.beginPath();
for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 46 + 3.5 * Math.cos(16 * t); x.lineTo(540 + r * Math.cos(t), 712 + r * Math.sin(t)); }
x.closePath(); x.fill();
x.strokeStyle = 'rgba(255,214,170,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(540, 712, 32, 0, TAU); x.stroke();
x.fillStyle = '#f5c542'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 34px Georgia, serif'; x.fillText('✦', 540, 714);
}
function pfFace(kind, idx) {
const C = pfFace.c || (pfFace.c = {}), key = kind + idx;
if (C[key]) return C[key];
const c = document.createElement('canvas'); c.width = PF_W * PF_S; c.height = PF_H * PF_S;
const x = c.getContext('2d'); x.scale(c.width / 660, c.height / 804);
(kind === 'f' ? pfFront : pfBack)(x, idx);
return (C[key] = c);
}
function pfCard(k, cx, cy, sc, a, p, r, front, back, dim) {
const W2 = PF_W / 2 * sc, H2 = PF_H / 2 * sc, D = 560, N = 40;
const ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
const showBack = ca < 0 && back, img = showBack ? back : front, IW = img.width, IH = img.height;
const pr = (x, y) => {
const X = x * ca, Z = x * sa, Y = y * cp - Z * sp, Z2 = y * sp + Z * cp, s = D / (D - Z2);
return [X * s, Y * s];
};
k.save(); k.translate(cx, cy); k.rotate(r);
for (let i = 0; i < N; i++) {
const x0 = -W2 + 2 * W2 * i / N, x1 = -W2 + 2 * W2 * (i + 1) / N;
const A0 = pr(x0, -H2), A1 = pr(x0, H2), B0 = pr(x1, -H2), B1 = pr(x1, H2);
const xa = (A0[0] + A1[0]) / 2, xb = (B0[0] + B1[0]) / 2;
const L = Math.min(xa, xb), R = Math.max(xa, xb), T = (A0[1] + B0[1]) / 2, B = (A1[1] + B1[1]) / 2;
const j = showBack ? N - 1 - i : i;
k.drawImage(img, IW * j / N, 0, IW / N, IH, L - 0.3, T, R - L + 0.6, B - T);
}
const Q = [pr(-W2, -H2), pr(W2, -H2), pr(W2, H2), pr(-W2, H2)];
k.beginPath(); Q.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath();
const sh = (1 - Math.abs(ca)) * 0.5 + dim;
if (sh > 0.01) { k.fillStyle = `rgba(14,10,6,${Math.min(0.85, sh)})`; k.fill(); }
const gl = 0.35 * sa * sa;
if (gl > 0.01) {
const b = clamp(0.5 - 0.45 * ca), gr = k.createLinearGradient(-W2, -H2, W2, H2);
gr.addColorStop(Math.max(0, b - 0.18), 'rgba(255,255,255,0)'); gr.addColorStop(b, `rgba(255,255,255,${gl})`);
gr.addColorStop(Math.min(1, b + 0.18), 'rgba(255,255,255,0)');
k.fillStyle = gr; k.fill();
}
k.strokeStyle = 'rgba(236,228,210,0.9)'; k.lineWidth = 1.1; k.stroke();
k.restore();
}
const CAKE_PAL = {
t1: '#ff3d7f', t1b: '#ff86b0', t2: '#ff7d8e', t2b: '#ffc0b0', t3: '#ffd08a', t3b: '#fff0cf',
cream: '#fff3e0', gold: '#ffc35a', plate: '#d79a4a', rim: '#ffe3a6', white: '#ffffff'
};
const CAKE_TIERS = [
[0.06, 1.15, 2.25, 't1', 't1b', 560, 1.62 * 0.92, true],
[1.21, 1.0, 1.62, 't2', 't2b', 420, 1.02 * 0.92, false],
[2.21, 0.9, 1.02, 't3', 't3b', 300, 0, false]
];
const CAKE_TOP = 3.11;
const CAKE_CANDLES = [[0, 0, 0.98, '#ffc35a', 1.3]].concat(
['#7fd8ff', '#ffd36b', '#ff8fc7', '#b8ff9e', '#c9a3ff'].map((c, i) => {
const a = i / 5 * TAU + 0.31; return [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.64, c, 1];
}));
const CAKE_S = 32, CAKE_CX = 196, CAKE_BY = 176, CAKE_PITCH = 0.3, CAKE_D = 16;
const CAKE_GATHER = [0.15, 2.6], CAKE_SCATTER = [5.2, 6.3];
const CAKE_LIGHT = 2.45, CAKE_LIGHT_GAP = 0.14, CAKE_BLOW = 3.75;
const CAKE_FW = [
[3.95, 'sphere', 92, 52, 44, '#ffd36b', '#ff7eb6'],
[4.2, 'heart', 405, 38, 26, '#ff5d8f', '#ffb3cf'],
[4.45, 'ring', 300, 42, 40, '#7fd8ff', '#c9a3ff'],
[4.75, 'sphere', 500, 48, 34, '#9effc4', '#fff1d6'],
[5.0, 'heart', 120, 38, 24, '#ff5d8f', '#ffb3cf']
];
const CAKE_FW_N = 48, CAKE_FW_LIFE = 1.3;
const cakeHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cakeShade = (c, s) => c.map(v => Math.min(255, Math.round(v * s)));
const cakeMixC = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));
function cakePoints() {
if (cakePoints.t) return cakePoints.t;
const pts = [], P = n => cakeHex(CAKE_PAL[n]);
let n = 70000;
const add = (x, y, z, c, sz = 1) => {
const i = n++, a = hash(i) * TAU, r = 3.6 + Math.pow(hash(i + 0.31), 0.7) * 7.5;
pts.push({
p: [x, y, z], s: [Math.cos(a) * r, 2.2 + (hash(i + 0.57) - 0.5) * r * 0.5, Math.sin(a) * r],
c: `rgb(${c[0]},${c[1]},${c[2]})`, d: Math.min(1, Math.max(0, y) / 4.2) * 0.7 + hash(i + 0.73) * 0.3,
w: hash(i + 0.91), sz
});
};
for (const [y0, H, R, side, top, cnt, inner, quilt] of CAKE_TIERS) {
const ribs = Math.round(R * 13), S = P(side), T = P(top), G = P('gold');
for (let j = 0; j < cnt * 0.6; j++) {
const h0 = n, a = hash(h0 + 0.13) * TAU, t = hash(h0 + 0.27);
let col = cakeShade(cakeMixC(S, T, t * 0.4), (0.84 + 0.16 * Math.cos(a * ribs)) * (0.78 + 0.3 * t));
if (quilt) {
const u1 = ((a * ribs / TAU / 2 + t * 1.6) % 1 + 1) % 1, u2 = ((a * ribs / TAU / 2 - t * 1.6) % 1 + 1) % 1;
if (Math.abs(u1 - 0.5) < 0.06 || Math.abs(u2 - 0.5) < 0.06) col = cakeShade(G, 1.05);
}
add(Math.cos(a) * R, y0 + t * H, Math.sin(a) * R, col);
}
for (let j = 0; j < cnt * 0.3; j++) {
const h0 = n, a = hash(h0 + 0.13) * TAU, r = Math.sqrt(mix(inner * inner, R * R, hash(h0 + 0.27)));
add(Math.cos(a) * r, y0 + H, Math.sin(a) * r, cakeShade(T, 0.85 + 0.25 * hash(h0 + 0.41)));
}
}
const rosette = (cx, cy, cz, tip) => {
for (let j = 0; j < 12; j++) {
const t = j / 12, a = t * TAU * 3.2, r = 0.135 * (1 - t);
add(cx + Math.cos(a) * r, cy + t * 0.18, cz + Math.sin(a) * r, cakeMixC(P('cream'), P(tip), t), 1.2);
}
};
for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; rosette(Math.cos(a) * 2.08, 1.21, Math.sin(a) * 2.08, 't1b'); }
for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; rosette(Math.cos(a) * 1.46, 2.21, Math.sin(a) * 1.46, 'gold'); }
for (let j = 0; j < 110; j++) {
const a = j / 110 * TAU, u = ((a * 8 / TAU) % 1 + 1) % 1;
add(Math.cos(a) * 1.65, 1.21 + 0.74 - 0.24 * Math.sin(Math.PI * u), Math.sin(a) * 1.65, j % 2 ? P('cream') : P('white'), 1.3);
}
for (let j = 0; j < 200; j++) {
const h0 = n, a = hash(h0 + 0.13) * TAU, r = mix(2.3, 2.7, hash(h0 + 0.27));
add(Math.cos(a) * r, 0.02, Math.sin(a) * r, cakeMixC(P('plate'), P('rim'), hash(h0 + 0.41)));
}
for (const [x, z, h, col] of CAKE_CANDLES) {
for (let j = 0; j < 28; j++) {
const t = j / 27, a = j * 2.4;
const stripe = ((a / TAU + t * h * 3.2) % 1 + 1) % 1 < 0.5;
add(x + Math.cos(a) * 0.05, CAKE_TOP + t * h, z + Math.sin(a) * 0.05, stripe ? cakeShade(cakeHex(col), 1.05) : [235, 235, 235], 1.1);
}
}
return (cakePoints.t = pts);
}
function cakeFwPos(f, i, dt) {
const [, shape, ox, oy, R] = f, o = out3(clamp(dt / 0.85)), g = 16 * dt * dt;
if (shape === 'heart') {
const t = i / CAKE_FW_N * TAU, v = i % 3 === 0 ? 0.6 + 0.3 * hash(i + 76000) : 1;
const hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
return [ox + hx * R / 16 * v * o, oy - hy * R / 16 * v * o + g];
}
const a = i / CAKE_FW_N * TAU + hash(i + 77000) * 0.3;
const v = shape === 'ring' ? 0.94 + 0.12 * hash(i + 78000) : 0.55 + 0.45 * hash(i + 79000);
return [ox + Math.cos(a) * R * v * o, oy + Math.sin(a) * R * v * o * (shape === 'ring' ? 0.55 : 0.9) + g];
}
const FRS_TOP = -1.02, FRS_BASE = 0.62, FRS_DENS = 0.94;
const FRS_KEEP = { needle: 0.15, puff: 0.2, light: 0.4, flake: 0.45 };
const FRS_NEEDLE = 1.5;
const FRS_CAM = 3.42, FRS_FOCAL = 300, FRS_CX = 270, FRS_CY = 104;
const FRS_PAL = {
bgCenter: [11, 29, 58], bgMid: [7, 19, 39], bgEdge: [2, 6, 14], aura: [48, 140, 226],
deep: [16, 48, 88], mid: [86, 170, 218], top: [248, 253, 255],
ribbonOuter: [68, 195, 255], ribbonMid: [175, 240, 255], starTint: [115, 215, 255], starFlare: [52, 155, 255]
};
const FRS_BAUBLES = [
['#fffbe0', '#f0b238', '#693b04', 'rgba(255,228,140,0.52)', 'rgba(255,198,75,0.42)'],
['#fffdf0', '#f7cf6a', '#7d5510', 'rgba(255,240,175,0.48)', 'rgba(255,224,120,0.38)'],
['#f2feff', '#6bc5e8', '#174b6e', 'rgba(175,240,255,0.55)', 'rgba(110,215,255,0.42)'],
['#e8fcff', '#4ea8d4', '#103a59', 'rgba(150,226,255,0.5)', 'rgba(85,195,255,0.36)'],
['#ffffff', '#d2e2f0', '#4e647d', 'rgba(240,250,255,0.55)', 'rgba(205,238,255,0.36)']
];
const FRS_BINS = (() => {
const out = [];
for (let i = 0; i < 24; i++) {
const f = i / 23, P = FRS_PAL;
const c = f > 0.64 ? lerpC(P.mid, P.top, (f - 0.64) / 0.36)
: f > 0.30 ? lerpC(P.deep, P.mid, (f - 0.30) / 0.34)
: P.deep.map(v => Math.round(v * (0.55 + 0.45 * f / 0.30)));
out.push(rgb(c));
}
return out;
})();
function frsRand(seed) {
let s = seed >>> 0;
return () => {
s = (s + 0x6D2B79F5) >>> 0; let t = s;
t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}
function frsTree() {
if (frsTree.c) return frsTree.c;
const rnd = frsRand(0x2f6b1d3), R = (a, b) => a + (b - a) * rnd();
const T = { needle: [], puff: [], light: [], flake: [], bauble: [], trunk: [], ribbon: [], bead: [] };
for (let i = 0; i < 22; i++) for (let j = 0; j < 8; j++) {
const t = i / 21, a = j / 8 * TAU + R(-0.3, 0.3), r = (0.024 + 0.012 * t) * R(0.6, 1), s = Math.round(R(14, 28));
T.trunk.push({ x: Math.cos(a) * r, y: 0.66 + 0.28 * t, z: Math.sin(a) * r, sz: 0.019 + 0.007 * t, c: `rgb(${s},${s + 8},${s + 18})`, b: 0.02 });
}
const br = [];
for (let tier = 0; tier < 16; tier++) {
const f = tier / 15, y0 = FRS_TOP + 0.06 + Math.pow(f, 1.04) * (FRS_BASE - FRS_TOP + 0.08);
const maxLen = 0.085 + Math.pow(f, 1.06) * 0.9, n = Math.round(6 + 11 * f), off = tier * 0.83 + R(-0.18, 0.18);
for (let i = 0; i < n; i++) {
br.push({ f, y0: y0 + R(-0.022, 0.022), az: off + i / n * TAU + R(-0.16, 0.16), L: maxLen * R(0.84, 1.12),
droop: (0.04 + 0.24 * f) * R(0.82, 1.22), bend: R(-0.22, 0.22) });
}
}
for (let i = 0; i < 16; i++) {
const f = R(0, 0.15);
br.push({ f, y0: FRS_TOP + 0.03 + 0.22 * f, az: R(0, TAU), L: 0.045 + 0.28 * f, droop: 0.02 + 0.06 * f, bend: R(-0.16, 0.16) });
}
const pt = (b, s) => {
const r = 0.015 + s * b.L, a = b.az + b.bend * Math.sin(s * Math.PI);
return [Math.cos(a) * r, b.y0 - 0.10 * b.L * s + b.droop * s * s, Math.sin(a) * r];
};
const needles = (x, y, z, tx, tz, n, exp, tip, birth) => {
for (let q = 0; q < n; q++) {
if (rnd() > FRS_DENS) continue;
const keep = rnd() < FRS_KEEP.needle;
const dx = tx * 0.68 + R(-1, 1), dy = R(-0.38, 0.78), dz = tz * 0.68 + R(-1, 1);
const m = Math.hypot(dx, dy, dz) || 1, len = R(0.013, 0.030) * (0.76 + 0.45 * tip) * FRS_NEEDLE;
const fr = clamp(exp * 0.65 + tip * 0.42 + (dy / m < 0.12 ? 0.28 : -0.14) + R(-0.16, 0.22));
const jx = R(-0.014, 0.014), jy = R(-0.009, 0.009), jz = R(-0.014, 0.014), a = R(0.62, 0.98), bb = clamp(birth + R(-0.04, 0.04), 0, 0.85);
if (keep) T.needle.push({ x: x + jx, y: y + jy, z: z + jz, dx: dx / m * len, dy: dy / m * len, dz: dz / m * len, bin: Math.min(23, Math.floor(fr * 24)), a, b: bb });
}
};
for (const b of br) {
const base = (1 - b.f) * 0.56, steps = Math.max(5, Math.round(b.L * 23));
for (let i = 1; i <= steps; i++) {
const s = i / steps, [x, y, z] = pt(b, s), [px, , pz] = pt(b, Math.max(0, s - 0.05));
let ux = x - px, uz = z - pz; const um = Math.hypot(ux, uz) || 1; ux /= um; uz /= um;
const exp = clamp(0.92 * s + 0.22 * (1 - b.f)), tip = s > 0.72 ? (s - 0.72) / 0.28 : 0;
needles(x, y, z, ux, uz, Math.round(4 + 5 * s), exp, tip, base + 0.08 * s);
if (s > 0.18 && rnd() < 0.70) {
const sz = R(0.015, 0.034) * (0.65 + 0.55 * s), a = R(0.24, 0.55), tint = rnd() < 0.36, dy = R(0.005, 0.016);
if (rnd() < FRS_KEEP.puff) T.puff.push({ x, y: y - dy, z, sz, a, tint, b: base + 0.10 * s });
}
if (s > 0.22 && s < 0.95 && i % 2 === 0) {
const sl = b.L * (1 - 0.48 * s) * R(0.26, 0.44);
for (const side of [-1, 1]) {
const ang = Math.atan2(uz, ux) + side * R(0.52, 0.92), sx = Math.cos(ang), sz2 = Math.sin(ang), sub = Math.max(2, Math.round(sl * 17));
for (let j = 1; j <= sub; j++) {
const v = j / sub, bx = x + sx * sl * v, by = y + sl * v * 0.14 + 0.02 * v * v, bz = z + sz2 * sl * v;
needles(bx, by, bz, sx, sz2, Math.round(2 + 3 * v), clamp(exp + 0.14), v, base + 0.08 * s + 0.04 * v);
if (v > 0.55 && rnd() < 0.22) {
const psz = R(0.012, 0.024), pa = R(0.22, 0.46);
if (rnd() < FRS_KEEP.puff) T.puff.push({ x: bx, y: by, z: bz, sz: psz, a: pa, tint: false, b: base + 0.1 * s });
}
}
}
}
if (s > 0.32 && rnd() < 0.10) {
const sz = R(0.022, 0.048), sp = R(1.6, 4), warm = rnd() < 0.22, ph = R(0, TAU);
if (rnd() < FRS_KEEP.light) T.light.push({ x, y, z, sz, sp, warm, ph, b: base + 0.15 });
}
}
if (b.f > 0.16 && rnd() < 0.30) {
const [x, y, z] = pt(b, R(0.84, 1.03)), sz = R(0.024, 0.046), spin = R(-0.32, 0.32), a = R(0.58, 0.94), rot = R(0, TAU);
if (rnd() < FRS_KEEP.flake) T.flake.push({ x, y, z, sz, spin, a, rot, b: base + 0.18 });
}
}
for (let i = 0; i < 56; i++) {
const t = (i + 0.5) / 56, f = 0.15 + Math.pow(t, 0.72) * 0.85, y = FRS_TOP + 0.17 + f * (FRS_BASE - FRS_TOP + 0.22) + R(-0.028, 0.028);
const r = (0.085 + Math.pow(f, 1.06) * 0.88) * R(0.75, 0.95), a = i * 2.399963 + R(-0.2, 0.2), roll = rnd();
const st = roll < 0.34 ? 0 : roll < 0.54 ? 1 : roll < 0.78 ? 2 : roll < 0.90 ? 3 : 4;
T.bauble.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, sz: R(0.040, 0.056) * (0.8 + 0.3 * f), st, b: (1 - f) * 0.56 + 0.18 });
}
for (let i = 0; i <= 420; i += 2) {
const t = i / 420, a = t * 4.95 * TAU + 1.05, y = FRS_TOP + 0.06 + Math.pow(t, 1.02) * (FRS_BASE - FRS_TOP + 0.33);
const r = 0.05 + Math.pow(t, 0.94) * 1.04 + Math.sin(3.5 * Math.PI * t) * 0.018;
T.ribbon.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, t, b: 0.22 + (1 - t) * 0.55 });
if (i % 4 === 0) T.bead.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, t, sz: 0.015 + 0.016 * t, b: 0.22 + (1 - t) * 0.55 });
}
return (frsTree.c = T);
}
function frsGlow(c) {
const C = frsGlow.c || (frsGlow.c = {}), key = c.join(',');
if (C[key]) return C[key];
const cv = document.createElement('canvas'); cv.width = cv.height = 64;
const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.26, `rgba(${key},0.74)`);
g.addColorStop(0.62, `rgba(${key},0.18)`); g.addColorStop(1, `rgba(${key},0)`);
x.fillStyle = g; x.fillRect(0, 0, 64, 64);
return (C[key] = cv);
}
function frsBauble(st) {
const C = frsBauble.c || (frsBauble.c = []);
if (C[st]) return C[st];
const [hi, mid, dark, rim, glow] = FRS_BAUBLES[st], s = 96, c = s / 2, rad = 28;
const cv = document.createElement('canvas'); cv.width = cv.height = s;
const x = cv.getContext('2d');
const au = x.createRadialGradient(c, c, rad * 0.45, c, c, s * 0.5);
au.addColorStop(0, glow); au.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = au; x.fillRect(0, 0, s, s);
const g = x.createRadialGradient(c - rad * 0.34, c - rad * 0.36, rad * 0.07, c + rad * 0.12, c + rad * 0.16, rad * 1.12);
g.addColorStop(0, hi); g.addColorStop(0.32, mid); g.addColorStop(0.84, dark); g.addColorStop(1, '#060b14');
x.beginPath(); x.arc(c, c, rad, 0, TAU); x.fillStyle = g; x.fill();
x.save(); x.clip();
const rg = x.createRadialGradient(c + rad * 0.44, c + rad * 0.54, rad * 0.1, c + rad * 0.44, c + rad * 0.54, rad * 0.9);
rg.addColorStop(0, rim); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, s, s);
x.beginPath(); x.ellipse(c - rad * 0.34, c - rad * 0.36, rad * 0.24, rad * 0.15, -Math.PI / 4, 0, TAU);
x.fillStyle = 'rgba(255,255,255,0.92)'; x.fill();
x.restore();
return (C[st] = cv);
}
function frsFlake() {
if (frsFlake.c) return frsFlake.c;
const cv = document.createElement('canvas'); cv.width = cv.height = 128;
const x = cv.getContext('2d');
x.translate(64, 64); x.strokeStyle = '#f2fcff'; x.lineCap = 'round';
x.shadowColor = 'rgba(140,220,255,0.9)'; x.shadowBlur = 10;
for (let i = 0; i < 6; i++) {
x.rotate(Math.PI / 3);
x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -48); x.stroke();
x.lineWidth = 3.5;
for (const [d, l] of [[18, 14], [32, 11]]) {
x.beginPath(); x.moveTo(0, -d); x.lineTo(-l, -d - l); x.moveTo(0, -d); x.lineTo(l, -d - l); x.stroke();
}
}
return (frsFlake.c = cv);
}
function frsBloom(p, rev) {
const lr = clamp((rev - p.b) / 0.24);
if (lr <= 0.005) return null;
const e = 1 - Math.pow(1 - lr, 3), un = 1 - e, a = un * 1.6, ca = Math.cos(a), sa = Math.sin(a);
const rx = p.x * ca - p.z * sa, rz = p.x * sa + p.z * ca;
return [mix(p.x, rx * 0.55, un), p.y + un * 0.28, mix(p.z, rz * 0.55, un), e];
}
function frsProj(x, y, z, cy, sy, cp, sp) {
const rx = x * cy - z * sy, rz1 = x * sy + z * cy;
const ry = y * cp - rz1 * sp, rz = y * sp + rz1 * cp, sc = FRS_FOCAL / (FRS_CAM - rz);
return [FRS_CX + rx * sc, FRS_CY + (ry + 0.04) * sc, rz, sc];
}
function frsStar(k, x, y, sc, t, a) {
if (a <= 0.01) return;
const P = FRS_PAL, pulse = 0.94 + 0.08 * Math.sin(t * 2.6), r = sc * 0.145 * pulse * (0.4 + 0.6 * a);
const col = (c, al) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;
k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = a;
const fRx = Math.min(CW * 0.46, r * 9.6), fRy = Math.max(8, r * 0.72);
const oval = (rx, ry, stops) => {
k.save(); k.translate(x, y); k.scale(rx / ry, 1);
const g = k.createRadialGradient(0, 0, 0, 0, 0, ry);
for (const [o, c] of stops) g.addColorStop(o, c);
k.fillStyle = g; k.beginPath(); k.arc(0, 0, ry, 0, TAU); k.fill(); k.restore();
};
oval(fRx, fRy, [[0, 'rgba(255,255,255,0.88)'], [0.2, col(P.starTint, 0.54)], [0.5, col(P.starFlare, 0.22)], [0.8, col(P.starFlare, 0.05)], [1, 'rgba(0,0,0,0)']]);
oval(fRx * 0.62, Math.max(2, r * 0.16), [[0, 'rgba(255,255,255,0.96)'], [0.32, col(P.starTint, 0.55)], [0.72, col(P.starFlare, 0.12)], [1, 'rgba(0,0,0,0)']]);
oval(r * 2.25, r * 2.25, [[0, 'rgba(255,255,255,0.96)'], [0.18, col(P.starTint, 0.62)], [0.45, col(P.starFlare, 0.22)], [1, 'rgba(0,0,0,0)']]);
k.translate(x, y);
for (const [n, len, wd, rot, al] of [[4, 2.15, 0.085, 0, 1], [4, 1.58, 0.068, Math.PI / 4, 0.88], [8, 1.15, 0.042, Math.PI / 8 + Math.sin(t * 0.6) * 0.025, 0.72]]) {
k.save(); k.rotate(rot);
for (let i = 0; i < n; i++) {
k.rotate(TAU / n);
const g = k.createLinearGradient(0, 0, 0, -len * r);
g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(0.42, col(P.starTint, al * 0.6)); g.addColorStop(1, 'rgba(0,0,0,0)');
k.fillStyle = g; k.beginPath(); k.moveTo(-wd * r, 0); k.lineTo(0, -len * r); k.lineTo(wd * r, 0); k.closePath(); k.fill();
}
k.restore();
}
k.fillStyle = '#ffffff'; k.beginPath(); k.arc(0, 0, r * 0.18, 0, TAU); k.fill();
k.restore();
}
const FRS_FW_PLAN = [
[0.6, 0.18, 0.30, 0.45], [1.5, 0.83, 0.26, 0.20], [1.62, 0.15, 0.40, 0.72],
[3.5, 0.12, 0.22, 0.15], [3.62, 0.24, 0.14, 0.50], [3.73, 0.78, 0.16, 0.88],
[3.85, 0.90, 0.24, 0.30], [3.96, 0.14, 0.46, 0.68], [4.08, 0.87, 0.46, 0.10],
[5.3, 0.80, 0.30, 0.95], [5.42, 0.20, 0.24, 0.40]
];
const FRS_FW_PAL = [
[[255, 252, 224], [255, 224, 128], [255, 186, 68]], [[230, 252, 255], [130, 222, 255], [70, 170, 255]],
[[255, 244, 214], [255, 196, 122], [140, 220, 255]], [[255, 232, 245], [255, 175, 212], [160, 228, 255]]
];
const FRS_FW_KEEP = 0.55, FRS_UNIT = Math.min(CW, CH);
function frsFireworks() {
if (frsFireworks.c) return frsFireworks.c;
frsFireworks.c = FRS_FW_PLAN.map(([t, nx, ny, roll], idx) => {
const rnd = frsRand(0x51a7 + idx * 977), R = (a, b) => a + (b - a) * rnd();
const style = roll < 0.38 ? 'chrys' : roll < 0.64 ? 'willow' : roll < 0.86 ? 'double' : 'crackle';
const pal = FRS_FW_PAL[Math.floor(rnd() * 4)], pal2 = style === 'double' ? FRS_FW_PAL[Math.floor(rnd() * 4)] : pal;
const scale = 0.18 + 0.13 * rnd(), wil = style === 'willow';
const n = Math.round(FRS_FW_KEEP * (wil ? 105 : style === 'double' ? 130 : style === 'crackle' ? 115 : 120));
const ps = [];
for (let i = 0; i < n; i++) {
const th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), inner = style === 'double' && i < n * 0.42;
const sp = (style === 'double' ? (inner ? R(0.44, 0.56) : R(0.86, 1.04))
: wil ? 0.30 + Math.pow(rnd(), 0.55) * 0.78 : 0.35 + Math.pow(rnd(), 0.5) * 0.78) * scale;
const pp = inner ? pal2 : pal;
ps.push({ vx: Math.sin(ph) * Math.cos(th) * sp, vy: Math.sin(ph) * Math.sin(th) * sp,
life: wil ? R(2.8, 4.2) : R(1.8, 3.0), k: -Math.log(wil ? 0.36 : 0.24), g: wil ? 0.085 : 0.048,
size: (wil ? R(1.4, 2.9) : R(1.5, 3.3)) * 0.6, tw: rnd() * TAU, col: pp[Math.floor(rnd() * pp.length)] });
}
const dur = R(0.58, 0.92), sx = clamp(nx + R(-0.05, 0.05), 0.05, 0.95);
return { t, x: nx * CW, y: ny * CH, sx: sx * CW, dur, col: pal[1], crackle: style === 'crackle', ps, life: Math.max(...ps.map(p => p.life)) };
});
return frsFireworks.c;
}
function frsFwPos(p, a) {
const e = (1 - Math.exp(-p.k * a)) / p.k, gk = p.g / p.k;
return [p.vx * e, gk * a + (p.vy - gk) * e];
}
function frsDrawFireworks(k, u) {
k.save(); k.globalCompositeOperation = 'lighter';
for (const fw of frsFireworks()) {
const since = (((u - (fw.t - fw.dur)) % CYC) + CYC) % CYC;
if (since < fw.dur) {
const pos = q => { const e = 1 - Math.pow(1 - clamp(q), 2.2); return [mix(fw.sx, fw.x, e), mix(CH * 1.04, fw.y, e)]; };
const p = since / fw.dur, c = fw.col;
for (let j = 1; j < 9; j++) {
const [x0, y0] = pos(p - j / 60 / fw.dur), [x1, y1] = pos(p - (j - 1) / 60 / fw.dur), fr = 1 - j / 9;
k.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${fr * 0.68})`; k.lineWidth = 0.8 + fr * 1.1;
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
}
const [x, y] = pos(p);
k.globalAlpha = 0.92; k.drawImage(frsGlow(c), x - 7, y - 7, 14, 14); k.globalAlpha = 1;
continue;
}
const a = since - fw.dur;
if (a >= fw.life) continue;
const fl = Math.max(0, 1 - a * 3.8);
if (fl > 0.01) {
const r = FRS_UNIT * 0.14 * (1.2 - 0.4 * fl), g = k.createRadialGradient(fw.x, fw.y, 0, fw.x, fw.y, r), c = fw.col;
g.addColorStop(0, `rgba(255,255,255,${fl * 0.72})`); g.addColorStop(0.35, `rgba(${c[0]},${c[1]},${c[2]},${fl * 0.34})`); g.addColorStop(1, 'rgba(0,0,0,0)');
k.fillStyle = g; k.beginPath(); k.arc(fw.x, fw.y, r, 0, TAU); k.fill();
}
for (const p of fw.ps) {
if (a >= p.life) continue;
const kk = 1 - a / p.life;
const fk = fw.crackle && kk < 0.55 ? (Math.sin(a * 36 + p.tw) > 0.15 ? 1.15 : 0.15) : 0.76 + 0.24 * Math.sin(a * 16 + p.tw);
const al = clamp(Math.pow(kk, 1.32) * 1.32 * fk);
if (al <= 0.01) continue;
const [x, y] = frsFwPos(p, a), [tx, ty] = frsFwPos(p, Math.max(0, a - 0.1));
const px = fw.x + x * FRS_UNIT, py = fw.y + y * FRS_UNIT, c = p.col;
k.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${al * 0.54})`; k.lineWidth = p.size * 0.65;
k.beginPath(); k.moveTo(fw.x + tx * FRS_UNIT, fw.y + ty * FRS_UNIT); k.lineTo(px, py); k.stroke();
const gs = p.size * 5.6;
k.globalAlpha = al * 0.92; k.drawImage(frsGlow(c), px - gs / 2, py - gs / 2, gs, gs);
k.globalAlpha = al; k.fillStyle = '#fffef8'; k.beginPath(); k.arc(px, py, p.size * 0.68, 0, TAU); k.fill();
k.globalAlpha = 1;
}
}
k.restore();
}
const FRS_GROW = [0.2, 2.8], FRS_SHRINK = [5.3, 6.3];
const ROS_PAL = {
roses: [
{ deep: [0.11, 0.005, 0.02], mid: [0.68, 0.038, 0.11], light: [0.97, 0.17, 0.28], rim: [1, 0.62, 0.7] },
{ deep: [0.15, 0.009, 0.038], mid: [0.8, 0.065, 0.17], light: [1, 0.28, 0.4], rim: [1, 0.74, 0.8] },
{ deep: [0.19, 0.016, 0.052], mid: [0.88, 0.14, 0.28], light: [1, 0.44, 0.54], rim: [1, 0.82, 0.86] },
{ deep: [0.09, 0.004, 0.018], mid: [0.58, 0.028, 0.09], light: [0.9, 0.12, 0.22], rim: [1, 0.54, 0.62] }
],
paper: { main: [0.95, 0.89, 0.84], shade: [0.36, 0.27, 0.26], blush: [0.88, 0.66, 0.7], edge: [1, 0.94, 0.84] },
ribbon: { deep: [0.34, 0.015, 0.06], mid: [0.84, 0.07, 0.18], sheen: [1, 0.62, 0.66] },
moteA: [1, 0.82, 0.64], moteB: [1, 0.38, 0.5],
petals: [[0.92, 0.12, 0.25], [1, 0.56, 0.66], [1, 0.84, 0.86]]
};
const ROS_KEEP = { rose: 0.26, rim: 0.14, stem: 0.4, leaf: 0.3, baby: 0.6, paper: 0.12, ribbon: 0.18, ambient: 0.3, mist: 0.3 };
const ROS_CX = 165, ROS_CY = 104, ROS_CAM = 12.2, ROS_F = 354, ROS_PITCH = 0.12, ROS_PX = 1;
const ROS_GLOW = 0.4;
const ROS_GOLD = 2.399963229728653;
const ROS_LIGHTS = [[0, 0.94, 0.34], [-0.68, 0.52, 0.52], [0.66, 0.5, -0.56]].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return v.map(c => c / l); });
const rosMix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
function rosRot(x, y, z, tiltX, tiltY, roll) {
let c = Math.cos(roll), s = Math.sin(roll);
[x, y] = [x * c - y * s, x * s + y * c];
c = Math.cos(tiltX); s = Math.sin(tiltX);
[y, z] = [y * c - z * s, y * s + z * c];
c = Math.cos(tiltY); s = Math.sin(tiltY);
[x, z] = [x * c + z * s, -x * s + z * c];
return [x, y, z];
}
function rosRose(B, cx, cy, cz, scale, pi, tiltX, tiltY, roll, birthBase) {
const pal = ROS_PAL.roses[pi], [LT, LA, LB] = ROS_LIGHTS;
const dot = (n, l) => clamp(n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
for (let p = 0; p < 22; p++) {
const t = p / 21, phi0 = p * ROS_GOLD + roll;
const halfArc = mix(1.06, 0.56, Math.pow(t, 0.68)), open = 0.14 + 1.12 * Math.pow(t, 1.06);
const baseR = (0.015 + 0.125 * Math.pow(t, 1.2)) * scale, petalLen = (0.24 + 0.67 * Math.pow(t, 0.82)) * scale;
const emit = (u, v, rim) => {
const wp = Math.sin(Math.PI * Math.pow(u, 0.66)) * (0.72 + 0.36 * u);
const len = petalLen * (1 - 0.065 * Math.exp(-((v / 0.24) ** 2)) * u ** 4);
const cup = Math.sin(u * Math.PI) * (0.14 + 0.12 * t) * (1 - 0.44 * v * v);
const lipT = Math.max(0, (u - 0.54) / 0.46), lip = lipT * lipT * (0.14 + 0.28 * t) * (0.42 + 0.58 * v * v);
const r = baseR + len * (Math.sin(open) * u + cup + lip);
const zz = (-0.1 - 0.28 * t) * scale + len * Math.cos(open) * Math.pow(u, 0.85) - lip * len * (0.5 + 0.34 * t)
+ Math.cos(v * Math.PI / 2) * 0.055 * u * scale + Math.sin(TAU * v + 1.1 * p) * 0.014 * u * scale;
const th = phi0 + (1 - t) * 0.58 * u + v * halfArc * wp;
const nT = open * 0.68 + lipT * 0.58;
let n = rosRot(Math.cos(th) * Math.sin(nT) - Math.sin(th) * v * 0.24, Math.sin(th) * Math.sin(nT) + Math.cos(th) * v * 0.24,
Math.cos(nT) * 0.85 + (1 - lipT) * 0.25, tiltX, tiltY, roll);
const nl = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(c => c / nl);
const lT = dot(n, LT), lA = dot(n, LA), lB = dot(n, LB);
const shade = clamp(0.24 + lT * 0.42 + Math.max(lA, lB) * 0.46), rimL = clamp(lT * 0.5 + (lA + lB) * 0.45);
let col = rosMix(pal.deep, pal.mid, clamp(Math.pow(u, 1.4) * (0.34 + 0.66 * Math.pow(t, 0.65)) * (0.46 + 0.74 * shade)));
col = rosMix(col, pal.light, clamp(Math.pow(u, 2.02) * shade * 0.9));
const feather = Math.pow(clamp((u - 0.74) / 0.26), 1.55) * Math.pow(Math.max(0, 1 - v * v), 0.55);
if (rim) col = rosMix(col, pal.rim, clamp((0.28 + 0.34 * shade + 0.18 * rimL) * Math.pow(Math.max(0, 1 - 0.9 * v * v), 0.72)));
else if (feather > 0.02) col = rosMix(col, pal.rim, feather * (0.16 + 0.22 * shade));
const [x, y, z] = rosRot(Math.cos(th) * r, Math.sin(th) * r, zz, tiltX, tiltY, roll);
const glow = rim ? (0.15 + 0.28 * rimL) * Math.pow(Math.max(0, 1 - 0.9 * v * v), 0.6) : feather > 0.48 ? 0.08 * feather : 0;
B.add(rim ? 'rim' : 'rose', cx + x, cy + y, cz + z, col, rim ? mix(1.85, 2.5, t) : mix(2.2, 3, 1 - 0.32 * u),
birthBase + t * 0.14 + u * 0.04, glow, 0.022);
};
const uSteps = Math.max(4, Math.round(4 + 2.2 * t)), vSteps = Math.max(8, Math.round(9 + 7.5 * t));
for (let iu = 0; iu <= uSteps; iu++) for (let iv = 0; iv < vSteps; iv++) {
emit(clamp(0.18 + iu / uSteps * 0.78 + B.range(-0.026, 0.026)), clamp(-0.95 + iv / (vSteps - 1) * 1.9 + B.range(-0.045, 0.045), -1, 1), false);
}
const rimSteps = Math.max(20, Math.round(24 + 20 * t));
for (let i = 0; i < rimSteps; i++) emit(0.98 + B.range(-0.018, 0.018), -0.98 + 1.96 * i / (rimSteps - 1), true);
}
for (let i = 0; i < 115; i++) {
const f = i / 114, a = f * 7.2 * Math.PI + roll, r = (0.008 + 0.115 * f) * scale;
const [x, y, z] = rosRot(Math.cos(a) * r, Math.sin(a) * r, (0.24 - 0.14 * f + Math.sin(f * Math.PI) * 0.06) * scale, tiltX, tiltY, roll);
const top = f < 0.45;
B.add('rose', cx + x, cy + y, cz + z, top ? rosMix(pal.mid, pal.rim, 0.38 * (1 - f)) : rosMix(pal.deep, pal.mid, 0.45),
B.range(1.6, 2.35), birthBase + f * 0.03, top ? 0.2 : 0, 0.02);
}
for (let i = 0; i < 68; i++) {
const u = Math.pow(B.R(), 0.72), v = B.range(-1, 1);
const th = (i % 5) * TAU / 5 + v * (0.12 + 0.18 * (1 - u)) + 0.2 * roll, r = (0.07 + 0.42 * u) * scale;
const [x, y, z] = rosRot(Math.cos(th) * r, Math.sin(th) * r, (-0.24 - 0.44 * u + Math.sin(Math.PI * u) * 0.08) * scale, tiltX, tiltY, roll);
B.add('stem', cx + x, cy + y, cz + z, rosMix([0.05, 0.2, 0.11], [0.22, 0.5, 0.26], 1 - 0.5 * u), B.range(1.45, 2.2), birthBase + 0.05);
}
}
function rosStem(B, x, y, z, shade, birth) {
const tie = [x * 0.05 + B.range(-0.04, 0.04), -2.02 + B.range(-0.03, 0.03), z * 0.05 + B.range(-0.04, 0.04)];
const foot = [tie[0] * 1.9 - x * 0.08, -2.96 + B.range(-0.06, 0.06), tie[2] * 1.9 - z * 0.08];
for (let i = 0; i < 44; i++) {
const t = i / 43, bow = Math.sin(t * Math.PI) * 0.07;
B.add('stem', mix(tie[0], x, t) + bow * Math.sign(x || 1), mix(tie[1], y, t), mix(tie[2], z, t) + bow * Math.sign(z || 1),
rosMix([0.05, 0.18, 0.09], shade, 0.55 + 0.45 * t), B.range(1.4, 2.1), birth + t * 0.14);
}
for (let i = 0; i < 18; i++) {
const t = i / 17;
B.add('stem', mix(tie[0], foot[0], t), mix(tie[1], foot[1], t), mix(tie[2], foot[2], t), rosMix([0.05, 0.16, 0.08], shade, 0.48),
B.range(1.35, 2), birth + 0.04 + t * 0.06);
}
}
function rosLeaf(B, angle, rBase, yBase, length, width, pitchOut, rollTilt, birth) {
for (let iu = 0; iu < 16; iu++) for (let iv = 0; iv < 11; iv++) {
const t = (iu + 0.5) / 16, side = -1 + iv / 10 * 2, edge = iv === 0 || iv === 10;
const prof = Math.sin(Math.PI * Math.pow(t, 0.7)), serr = 1 + 0.055 * Math.sin(8 * Math.PI * t) * Math.abs(side);
const [lx, ly, lz] = rosRot(side * prof * width * serr, Math.sin(Math.PI * t) * 0.13 - Math.abs(side) * 0.065 * prof, t * length, pitchOut, angle, rollTilt);
const midrib = Math.exp(-((side / 0.17) ** 2)), vein = Math.pow(0.5 + 0.5 * Math.cos((7.5 * t - 3 * Math.abs(side)) * Math.PI), 4) * 0.25;
let col = rosMix([0.05, 0.22, 0.13], [0.16, 0.46, 0.26], (0.4 + 0.6 * t) * (1 - 0.32 * Math.abs(side)));
col = rosMix(col, [0.42, 0.74, 0.48], clamp(0.52 * midrib + vein + (edge ? 0.26 : 0)));
B.add('leaf', Math.sin(angle) * rBase + lx, yBase + ly, Math.cos(angle) * rBase + lz, col, edge ? 1.9 : 2.2, birth + 0.08 * t, edge ? 0.11 : 0, 0.024);
}
}
function rosBaby(B, cx, cy, cz, radius, birth) {
for (let b = 0; b < 7; b++) {
const th = b / 7 * TAU + B.range(-0.2, 0.2), ph = B.range(-0.35, 0.55);
const e = [cx + Math.cos(th) * Math.cos(ph) * radius, cy + Math.sin(ph) * radius, cz + Math.sin(th) * Math.cos(ph) * radius];
for (let i = 0; i < 9; i++) {
const t = i / 8;
B.add('baby', mix(cx, e[0], t), mix(cy, e[1], t), mix(cz, e[2], t), [0.12, 0.34, 0.18], 1.15, birth + 0.06 * t);
}
for (let i = 0; i < 9; i++) {
const a = B.R() * TAU, r = i ? B.range(0.035, 0.053) : 0;
B.add('baby', e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r * 0.8, e[2] + Math.sin(a) * r,
i ? rosMix([1, 0.96, 0.92], ROS_PAL.moteA, 0.35) : [1, 0.98, 0.94], B.range(1.35, 2), birth + 0.08, 0.56);
}
}
}
function rosPaper(B) {
const P = ROS_PAL.paper;
for (let s = 0; s < 10; s++) {
const ca = s / 10 * TAU + 0.16, dip = Math.max(0, Math.cos(ca)) * 0.52, even = s % 2 === 0;
const topY = 1.62 + (even ? 0.32 : 0) - dip, topR = 2.08 + (even ? 0.16 : 0.04) - 0.15 * dip;
for (let iu = 0; iu < 24; iu++) for (let iv = 0; iv < 18; iv++) {
const uRaw = iu / 23, vBase = -1 + iv / 17 * 2, topEdge = iu >= 22, sideEdge = iv === 0 || iv === 17;
const trim = topEdge || (sideEdge && uRaw > 0.35);
const u = clamp(Math.pow(clamp(uRaw + (trim ? 0 : B.range(-0.022, 0.022))), 0.86)), v = vBase + B.range(-0.048, 0.048);
const peak = 1 - 0.16 * Math.abs(v) - 0.08 * v * v;
const y = mix(-2.02, topY * peak + 0.32 * (1 - peak), u), th = ca + v * (0.24 + 0.24 * u);
const r = mix(0.24, topR, Math.pow(u, 0.9)) + Math.sin(TAU * v + s) * 0.06 * u + (s % 2) * 0.065 * u;
const crease = 0.56 + 0.44 * (0.5 + 0.5 * Math.cos(TAU * v));
const col = trim ? P.edge : rosMix(P.shade, even ? P.main : P.blush, clamp(0.26 + 0.64 * u * crease));
B.add('paper', Math.sin(th) * r + B.range(-0.016, 0.016), y, Math.cos(th) * r + B.range(-0.016, 0.016), col,
trim ? 2 : B.range(1.55, 2.2), 0.14 + 0.18 * u, trim ? 0.3 : 0, 0.026);
}
}
for (let iu = 0; iu < 38; iu++) for (let ic = 0; ic < 88; ic++) {
const a = ic / 88 * TAU, rim = iu >= 36, u = clamp(iu / 37 + (rim ? 0 : B.range(-0.014, 0.014)));
const top = 0.48 + 0.14 * Math.cos(5 * a) - 0.16 * Math.cos(a), r = 0.22 + Math.pow(u, 0.92) * 1.66 + Math.sin(10 * a) * 0.045 * u;
const fold = 0.52 + 0.48 * (0.5 + 0.5 * Math.cos(10 * a));
B.add('paper', Math.sin(a) * r, mix(-2.02, top, u), Math.cos(a) * r, rim ? P.edge : rosMix(P.shade, P.main, clamp(0.32 + 0.52 * u * fold)),
rim ? 1.95 : 1.72, 0.15 + 0.15 * u, rim ? 0.26 : 0);
}
for (let iu = 0; iu < 22; iu++) for (let ic = 0; ic < 64; ic++) {
const a = ic / 64 * TAU, hem = iu >= 20, u = iu / 21;
const r = 0.22 + 0.64 * u + Math.sin(10 * a) * 0.065 * u, fold = 0.52 + 0.48 * (0.5 + 0.5 * Math.cos(10 * a));
B.add('paper', Math.sin(a) * r, mix(-2.04, -3.02, u), Math.cos(a) * r, hem ? P.edge : rosMix(P.shade, P.main, clamp(0.32 + (1 - 0.4 * u) * 0.58 * fold)),
hem ? 1.9 : 1.68, 0.12 + 0.08 * u, hem ? 0.24 : 0);
}
}
function rosRibbon(B) {
const R = ROS_PAL.ribbon;
for (let i = 0; i < 640; i++) {
const a = B.R() * TAU, hh = B.range(-0.115, 0.115), r = 0.255 + Math.abs(hh) * 0.08;
const sh = Math.pow(clamp(0.5 + 0.5 * Math.cos(a * 2 - 0.5)), 2.2);
B.add('ribbon', Math.sin(a) * r, -2.02 + hh, Math.cos(a) * r, rosMix(R.deep, rosMix(R.mid, R.sheen, sh * 0.8), 0.48 + 0.52 * sh), B.range(1.5, 2.25), 0.18, sh * 0.3);
}
for (let i = 0; i < 380; i++) {
const uu = B.range(-1, 1), vv = B.range(-1, 1), sh = clamp(1 - (uu * uu * 0.8 + vv * vv * 0.7));
B.add('ribbon', uu * 0.145, -2.02 + vv * 0.135, 0.29 + Math.sqrt(Math.max(0, 1 - uu * uu * 0.55 - vv * vv * 0.55)) * 0.12,
rosMix(R.mid, R.sheen, sh * 0.82), B.range(1.65, 2.45), 0.19, sh * 0.44);
}
for (const side of [-1, 1]) {
for (let i = 0; i < 1150; i++) {
const t = B.R() * TAU, w = B.range(-1, 1), edge = Math.abs(w) > 0.86, s = Math.sin(t), c = Math.cos(t);
const crest = Math.pow(clamp(0.5 + 0.5 * Math.sin(t + side * 0.5)), 2);
let col = rosMix(R.deep, R.mid, 0.35 + 0.65 * crest);
col = rosMix(col, R.sheen, clamp(crest * 0.72 + (edge ? 0.24 : 0)));
B.add('ribbon', side * (0.08 + (1 - c) * 0.35), -2.01 + s * (0.14 + 0.08 * (1 - c)) + w * 0.105 * (0.45 + 0.55 * Math.abs(s)),
0.32 + s * 0.12 - (1 - c) * 0.04 + Math.cos(w * Math.PI / 2) * 0.05, col, B.range(1.45, 2.35), 0.2 + B.R() * 0.06, edge || crest > 0.7 ? 0.34 : 0);
}
for (let i = 0; i < 920; i++) {
const uu = B.R(), w = B.range(-1, 1);
if (uu > 1 - Math.max(0, side * w) * 0.13) continue;
const edge = Math.abs(w) > 0.88, sh = clamp(0.5 + 0.5 * Math.sin(uu * Math.PI * 2.2 - 0.6));
B.add('ribbon', side * (0.11 + uu * 0.56 + Math.sin(uu * Math.PI * 1.65) * 0.11) + w * mix(0.085, 0.125, uu), -2.1 - uu * 1.04 + w * 0.02 * side,
0.31 + Math.cos(uu * Math.PI * 1.8) * 0.11 + uu * 0.12 + Math.sin(w * Math.PI / 2) * 0.025,
rosMix(R.deep, rosMix(R.mid, R.sheen, sh * 0.68), 0.4 + 0.6 * sh), B.range(1.4, 2.2), 0.22 + uu * 0.08, edge ? 0.24 : sh * 0.18);
}
}
}
function rosBouquet() {
if (rosBouquet.c) return rosBouquet.c;
const R = frsRand(0x517cc1b7), keepR = frsRand(0x2b1e7a05), pts = [];
const B = {
R, range: (a, b) => a + (b - a) * R(),
add(kind, x, y, z, col, s, birth, g = 0, jit = 0.03, amb = false) {
const j = 1 + B.range(-jit, jit), sp = R();
if (keepR() >= ROS_KEEP[kind]) return;
pts.push({ x, y, z, c: col.map(v => Math.round(clamp(v * j) * 255)), s, b: clamp(birth), sp, g, amb });
}
};
const blooms = [{ x: 0, y: 2.5, z: 0, s: 0.66, pal: 0 }];
const ring = (n, a0, r0, dr, y0, dy, s0, ds, palOf, big) => {
for (let i = 0; i < n; i++) {
const a = i / n * TAU + a0, r = r0 + (i % 2 === 0 ? dr[0] : dr[1]);
blooms.push({ x: Math.sin(a) * r, y: y0 + (i % 2 === 0 ? dy[0] : dy[1]), z: Math.cos(a) * r, s: s0 + (big(i) ? ds : 0), pal: palOf(i) });
}
};
ring(6, 0.22, 0.94, [0.04, -0.02], 2.18, [0.04, -0.04], 0.62, 0.03, i => (i + 1) % 4, i => i % 2 === 0);
ring(10, 0.06, 1.56, [0.05, -0.04], 1.46, [0.06, -0.05], 0.63, 0.04, i => (i + 2) % 4, i => i % 3 === 0);
ring(12, Math.PI / 12, 1.66, [0.05, -0.03], 0.66, [0.05, -0.05], 0.56, 0.03, i => i % 4, i => i % 3 === 0);
blooms.forEach((f, i) => {
const horiz = Math.hypot(f.x, f.z), elev = Math.atan2((f.y - 0.88) * 1.06, horiz);
rosStem(B, f.x * 0.92, f.y - f.s * 0.42, f.z * 0.92, i % 3 ? [0.12, 0.34, 0.16] : [0.18, 0.3, 0.14], 0.02 + i * 0.004);
rosRose(B, f.x, f.y, f.z, f.s, f.pal, -elev * 0.9 + B.range(-0.035, 0.035), (horiz < 0.01 ? 0 : Math.atan2(f.x, f.z)) + B.range(-0.035, 0.035),
i * 1.37, 0.32 + i / blooms.length * 0.28);
});
for (let i = 0; i < 12; i++) {
const a = i / 12 * TAU;
rosBaby(B, Math.sin(a) * (1.94 + (i % 2 ? -0.04 : 0.08)), 0.98 + (i % 2 ? -0.18 : 0.24), Math.cos(a) * (1.94 + (i % 2 ? -0.04 : 0.08)), 0.28, 0.3 + i * 0.012);
}
for (let i = 0; i < 12; i++) rosLeaf(B, i / 12 * TAU, 1.44, 0.38 + (i % 2) * 0.12, 0.84, 0.38, 0.3, (i % 2 ? 1 : -1) * 0.24, 0.22 + i * 0.008);
for (let i = 0; i < 12; i++) rosLeaf(B, i / 12 * TAU + Math.PI / 12, 1.36, 1.46 + (i % 2) * 0.16, 0.72, 0.32, -0.32, (i % 2 ? -1 : 1) * 0.22, 0.26 + i * 0.008);
rosPaper(B);
rosRibbon(B);
for (let i = 0; i < 520; i++) {
const y = B.range(-2.9, 3.4), a = B.R() * TAU, r = B.range(1.95, 4.1), warm = B.R() < 0.56;
B.add('ambient', Math.cos(a) * r, y, Math.sin(a) * r, warm ? ROS_PAL.moteA : ROS_PAL.moteB, warm ? B.range(1.2, 2.6) : B.range(1, 2.1), B.range(0.35, 0.85), B.range(0.35, 0.92), 0.03, true);
}
for (let i = 0; i < 260; i++) {
const a = B.R() * TAU, rn = Math.pow(B.R(), 1.35), fade = Math.pow(1 - rn, 1.65);
const c = rosMix(ROS_PAL.moteB, ROS_PAL.moteA, B.R() * 0.55).map(v => v * (0.35 + 0.65 * fade));
B.add('mist', Math.cos(a) * rn * 1.85, -3.26 + B.range(-0.05, 0.05), Math.sin(a) * rn * 1.85, c, B.range(1.3, 2.5) * (0.55 + 0.45 * fade), B.range(0.15, 0.45), 0.2 * fade);
}
const petals = [];
for (let i = 0; i < ROS_PETALS; i++) {
const tier = i / ROS_PETALS;
const z = tier < 0.22 ? B.range(2.6, 5.4) : tier < 0.77 ? B.range(-2.2, 2.6) : B.range(-5.2, -2.2);
petals.push({ x: (B.R() - 0.5) * (tier < 0.22 ? 10.5 : 14) * ROS_PETAL_SPREAD, z, speed: B.range(0.26, 0.6), ph: B.R() });
}
return (rosBouquet.c = { pts, petals });
}
const ROS_PETALS = 46, ROS_PETAL_SPREAD = 1.35;
function rosGlow(r, g0, b) {
const q = [r, g0, b].map(v => Math.min(255, Math.round(v / 32) * 32)), C = rosGlow.c || (rosGlow.c = new Map());
const key = (q[0] / 32) * 81 + (q[1] / 32) * 9 + q[2] / 32;
if (C.has(key)) return C.get(key);
const cv = document.createElement('canvas'); cv.width = cv.height = 32;
const x = cv.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16), w = rosMix(q, [255, 255, 255], 0.35).map(Math.round);
[[0, 1, w], [0.25, 0.95, q], [0.5, 0.39, q], [0.75, 0.1, q], [1, 0, q]].forEach(([s, a, cc]) => g.addColorStop(s, `rgba(${cc.join(',')},${a})`));
x.fillStyle = g; x.fillRect(0, 0, 32, 32);
C.set(key, cv);
return cv;
}
const ROS_DEPTH_BINS = 2048;
function rosBuf(n) {
const B = rosBuf.b;
if (B && B.n === n) return B;
return (rosBuf.b = {
n, sx: new Float32Array(n), sy: new Float32Array(n), d: new Float32Array(n), ps: new Float32Array(n), a: new Float32Array(n),
si: new Int32Array(n), gi: new Int32Array(n), ord: new Int32Array(n), cnt: new Int32Array(ROS_DEPTH_BINS),
});
}
function rosGrain(s) {
const C = rosGrain.c || (rosGrain.c = {});
if (C[s]) return C[s];
const cv = document.createElement('canvas'); cv.width = CW * s; cv.height = CH * s;
const x = cv.getContext('2d'); x.scale(s, s); x.fillStyle = 'rgba(255,255,255,0.03)';
for (let gy = 1; gy < CH; gy += 3) for (let gx = 1 + (gy % 2); gx < CW; gx += 3) x.fillRect(gx, gy, 0.6, 0.6);
return (C[s] = cv);
}
function rosRgb(key, r, g, b) {
const C = rosRgb.c || (rosRgb.c = new Map());
let s = C.get(key);
if (!s) { s = `rgb(${r << 2},${g << 2},${b << 2})`; C.set(key, s); }
return s;
}
function rosPetal(i) {
const C = rosPetal.c || (rosPetal.c = []);
if (C[i]) return C[i];
const S = 32, cv = document.createElement('canvas'); cv.width = cv.height = S;
const x = cv.getContext('2d'), img = x.createImageData(S, S), [A, Bc, Rim] = ROS_PAL.petals, base = rosMix(A, Bc, i / 2);
const sst = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
const ux = (px + 0.5) / S * 2 - 1, uy = 1 - (py + 0.5) / S * 2;
const taper = mix(1.62, 1.12, sst(-0.85, 0.55, uy)), notch = sst(0.24, 0, Math.abs(ux)) * sst(0.45, 0.92, uy) * 0.26;
const d = Math.hypot(ux * taper, uy + 0.14 * uy * uy) + notch;
if (d > 0.94) continue;
const cup = sst(-0.75, 0.85, uy), rimG = sst(0.55, 0.9, d) * (0.45 + 0.55 * cup), vein = Math.exp(-Math.abs(ux) * 8.5) * 0.08 * (1 - d);
const col = rosMix(rosMix(base.map(v => v * 0.58), base.map(v => v * 1.16), cup), Rim, rimG * 0.52).map(v => clamp(v + vein));
const o = (py * S + px) * 4;
img.data[o] = col[0] * 255; img.data[o + 1] = col[1] * 255; img.data[o + 2] = col[2] * 255; img.data[o + 3] = sst(0.94, 0.62, d) * 255;
}
x.putImageData(img, 0, 0);
return (C[i] = cv);
}
function rosProj(x, y, z, cy, sy, cp, sp, cx0) {
const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
const dist = Math.max(2, ROS_CAM - z2), f = ROS_F / dist;
return [cx0 + x1 * f, ROS_CY - (y2 + 0.12) * f, dist, clamp(12.6 / dist, 0.58, 1.85)];
}
const ROS_GROW = [0.2, 3.0], ROS_SHRINK = [5.2, 6.2], ROS_SPIN = 0.138;
const ROS_COPY = 0.7, ROS_TYPE = 1.2, ROS_CHAR = 0.1, ROS_LINES = ['送你们一整束永不凋谢的玫瑰', '愿所有美好如期而至'];
const ROS_TAP = 4.05, ROS_HEARTS = '❤♥❥✿';
CELLS[41] = (k, w, h, u) => {
xmasSky(k);
const F = fadeIn(u), a = XMAS_TURN * u / CYC;
xmasSnow(k, u, 46, 1);
xmasGlow(k, 270, 192, 120, 0.3 * seg(u, 0.4, 2.9) * F, 'gold');
xmasTree(k, 270, 190, 158, 66, a, (hh, j, kind) => {
if (kind === 2) {
const q = seg(u, 2.1 + 0.6 * hash(j + 700), 2.45 + 0.6 * hash(j + 700));
return (q < 1 ? out3(q) * (1 + 0.3 * Math.sin(Math.PI * q)) : 1) * F;
}
const t0 = 0.3 + 1.8 * hh + 0.3 * hash(j + 300);
return out3(seg(u, t0, t0 + 0.8)) * F;
});
const st = seg(u, 2.7, 3.1), pop = st < 1 ? out3(st) * (1 + 0.25 * Math.sin(Math.PI * st)) : 1;
xmasStar(k, 270, 28, 8 * pop, st > 0 ? (0.8 + 0.2 * Math.sin(TAU * (u - 2.7) / 0.8)) * F : 0);
const ta = seg(u, 3.0, 3.8) * F;
if (ta > 0) {
txt(k, 'MERRY', 52, 96, "italic 300 22px Georgia, 'Times New Roman', serif", `rgba(255,222,140,${ta})`);
txt(k, 'CHRISTMAS', 52, 122, "italic 300 22px Georgia, 'Times New Roman', serif", `rgba(240,90,80,${ta})`);
}
};
CELLS[42] = (k, w, h, u) => {
xmasSky(k);
const F = fadeIn(u), a = XMAS_TURN * u / CYC;
const TX = 392, TB = 190, TH = 148, TOP = TB - TH - 6;
xmasSnow(k, u, 40, 1);
const hit = seg(u, 3.4, 3.9) * F, flare = u >= 3.4 ? Math.exp(-2.2 * (u - 3.4)) * F : 0;
xmasGlow(k, TX, 192, 110, 0.25 + 0.15 * hit);
xmasTree(k, TX, TB, TH, 58, a, () => 1, 0.8 + 0.2 * hit);
xmasStar(k, TX, TOP, 7 * (1 + 0.9 * flare), 0.55 + 0.45 * Math.max(hit, flare));
const BX = 28, BY = 150, BW = 178, BH = 32, SX = BX + BW - 16, SY = BY + BH / 2;
k.fillStyle = 'rgba(255,255,255,0.06)'; rr(k, BX, BY, BW, BH, 16); k.fill();
k.strokeStyle = 'rgba(255,210,120,0.45)'; k.lineWidth = 1; k.stroke();
const WISH = '愿明年一切顺利', n = Math.floor(WISH.length * seg(u, 0.5, 1.7));
const wa = 1 - seg(u, 2.0, 2.3), ph = u < 0.5 ? 1 : resetK(u);
const f13 = `400 13px ${SANS}`;
if (ph > 0) txt(k, '许个愿吧…', BX + 16, SY, f13, `rgba(230,236,250,${0.4 * ph})`, 'left', 'middle');
if (u >= 0.5 && n > 0 && wa > 0) txt(k, WISH.slice(0, n), BX + 16, SY, f13, `rgba(255,246,228,${wa})`, 'left', 'middle');
const pr = Math.sin(Math.PI * seg(u, 1.85, 2.05));
k.save(); k.translate(SX, SY); k.scale(1 - 0.18 * pr, 1 - 0.18 * pr);
k.fillStyle = `rgba(255,196,80,${0.75 + 0.25 * pr})`; k.beginPath(); k.arc(0, 0, 11, 0, TAU); k.fill();
k.strokeStyle = '#0E1A30'; k.lineWidth = 1.8; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(0, 5); k.lineTo(0, -5); k.moveTo(-4, -1); k.lineTo(0, -5); k.lineTo(4, -1); k.stroke();
k.restore();
const at = t => {
const q = inOut3(seg(t, 2.0, 3.4)), m = 1 - q;
return [m * m * SX + 2 * m * q * 250 + q * q * TX, m * m * SY + 2 * m * q * -10 + q * q * TOP];
};
if (u > 2.0 && u < 3.55) {
k.save(); k.globalCompositeOperation = 'lighter';
for (let j = 23; j >= 0; j--) {
const t = u - j * 0.028;
if (t < 2.0 || t > 3.4) continue;
const [x, y] = at(t), e = 1 - j / 24;
xmasGlow(k, x, y, 3 + 9 * e, 0.85 * e * e);
}
const [x, y] = at(Math.min(u, 3.4));
xmasGlow(k, x, y, 16, 1 - seg(u, 3.4, 3.55));
k.restore();
}
const ft = u - 3.4;
if (ft > 0 && ft < 1.6) {
const HX = TX, HY = TOP + 34;
k.save(); k.globalCompositeOperation = 'lighter';
[[40, 2.3, 0, 'red'], [26, 1.3, 0.12, 'gold']].forEach(([N, S, dl, col]) => {
const t2 = ft - dl;
if (t2 <= 0) return;
const e = out3(clamp(t2 / 1.0)) * S, fa = 1 - clamp(t2 / (1.6 - dl));
for (let i = 0; i < N; i++) {
const t = i / N * TAU, sx = 16 * Math.sin(t) ** 3, sy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
xmasGlow(k, HX + sx * e, HY + sy * e + 14 * t2 * t2, 4.5, fa, col);
}
});
k.restore();
}
};
CELLS[43] = (k, w, h, u) => {
k.fillStyle = UNF_BG; k.fillRect(0, 0, CW, CH);
const open = inOut3(seg(u, 0.3, 1.2)) * (1 - inOut3(seg(u, 5.0, 5.8)));
const f = inOut3(seg(u, 1.7, 2.3)) + inOut3(seg(u, 2.8, 3.4)) + inOut3(seg(u, 3.9, 4.5)) - 3 * inOut3(seg(u, 5.85, 6.35));
const e = unfSmooth(open), phi = unfAngles(f, open), cam = unfCam(phi, f, e);
const sc = cam.P([0.5 * (1 - e), 0, 0]);
k.fillStyle = 'rgba(70,60,120,0.10)'; k.beginPath();
k.ellipse(sc[0], sc[1] + 4, cam.s * (0.62 + 0.55 * e), cam.s * (0.05 + 0.22 * e), 0, 0, TAU); k.fill();
const floors = [];
for (let p = 0; p < UNF_N; p++) {
const A = unfDir(phi[p]), B = unfDir(phi[p + 1]), Pk = unfApex(phi[p], phi[p + 1]);
const F = (a, b) => (a >= b ? add3([0, 0.0005, 0], add3(A.map(v => v * (a - b)), Pk, b)) : add3([0, 0.0005, 0], add3(B.map(v => v * (b - a)), Pk, a)));
floors.push({ p, F, A, B, Pk, z: cam.P(F(0.6, 0.6))[2] });
}
floors.sort((a, b) => a.z - b.z);
const edgeA = unfSmooth((open - 0.05) / 0.25);
for (const fl of floors) {
const { p, F, A, B, Pk } = fl, rv = unfFocus(p, f) * e, tint = unfHex(UNF_TINT[p]);
for (const tri of [[[0, 0, 0], A, Pk], [[0, 0, 0], Pk, B]]) {
const u1 = [tri[1][0] - tri[0][0], tri[1][1], tri[1][2] - tri[0][2]], v1 = [tri[2][0], tri[2][1], tri[2][2]];
const nn = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]], nl = Math.hypot(...nn) || 1;
unfFill(k, cam, tri, unfShade(UNF_PAPER, tint, 0.18 * rv, nn.map(v => v / nl), rv), edgeA);
}
const rug = unfOval(F, 0.5, 0.5, 0.24, 0.24);
unfFill(k, cam, rug, '#f8d2c6', rv * 0.85, p * 50 + 1);
unfCrease(k, cam, [A, Pk, B], edgeA);
unfCrease(k, cam, [[0, 0, 0], Pk], edgeA * 0.45);
}
const pages = [];
for (let j = 0; j <= UNF_N; j++) {
const a = phi[j], n = [-Math.sin(a), 0, Math.cos(a)], off = (j - UNF_N / 2) * UNF_GAP * (1 - e);
const F = (s, t) => [Math.cos(a) * s + n[0] * off, t, Math.sin(a) * s + n[2] * off];
pages.push({ j, F, n, front: n[0] * cam.d[0] + n[2] * cam.d[2] > 0, z: cam.P(F(0.5, 0.5))[2] });
}
const fc = f + 0.5;
pages.sort((a, b) => (Math.abs(a.z - b.z) > 1e-6 ? a.z - b.z : Math.abs(b.j - fc) - Math.abs(a.j - fc)));
for (const pg of pages) {
const { j, F, front } = pg, nrm = front ? pg.n : pg.n.map(v => -v), quad = unfRect(F, 0, 0, 1, 1);
const cover = front ? j === UNF_N : j === 0, p = front ? j : j - 1, rv = cover ? 1 : unfFocus(p, f) * e;
unfFill(k, cam, quad, cover ? unfShade(UNF_PAPER, UNF_COVER, 0.85, nrm, 1) : unfShade(UNF_PAPER, unfHex(UNF_TINT[p]), 0.28 * rv, nrm, rv), 1);
if (cover) {
if (front) {
const o = cam.P(F(0, 0)), ax = cam.P(F(1, 0)), ay = cam.P(F(0, 1));
k.save(); k.transform((ax[0] - o[0]) / 100, (ax[1] - o[1]) / 100, -(ay[0] - o[0]) / 100, -(ay[1] - o[1]) / 100, o[0], o[1]);
k.font = "700 24px 'Bradley Hand', 'Segoe Print', cursive";
k.fillStyle = UNF_TITLE; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('unfold', 50, -66);
k.restore();
const house = [F(0.38, 0.2), F(0.62, 0.2), F(0.62, 0.36), F(0.5, 0.47), F(0.38, 0.36)];
unfFill(k, cam, house, '#fff3b5', 0.9, 7);
unfFill(k, cam, unfRect(F, 0.47, 0.2, 0.53, 0.29), '#e8b98f', 0.95, 9);
}
const fr = unfRect(F, 0.08, 0.08, 0.92, 0.92);
unfCrease(k, cam, fr.concat([fr[0]]), 0.8);
} else unfWall(k, cam, F, front ? 'A' : 'B', p, rv, j * 100 + (front ? 0 : 50));
}
const pops = [];
for (let p = 0; p < UNF_N; p++) {
const roomOpen = Math.min(1, (phi[p + 1] - phi[p]) / (Math.PI / 2));
const vis = unfSmooth((roomOpen - 0.7) / 0.25) * unfSmooth((open - 0.85) / 0.15);
if (vis <= 0.01) continue;
const dA = unfDir(phi[p]), dB = unfDir(phi[p + 1]), m = (phi[p] + phi[p + 1]) / 2, Tn = [Math.sin(m), 0, -Math.cos(m)];
UNF_POPS[p].forEach(([kind, at, size], j) => {
const base = add3(dA.map(v => v * at[0]), dB.map(v => v * at[1]));
const F = (x, y) => add3(add3(base, Tn, x * size), [0, 1, 0], y * size);
pops.push({ z: cam.P(base)[2], F, kind, p, vis, rv: unfFocus(p, f) * e, seed: p * 10 + j });
});
}
pops.sort((a, b) => a.z - b.z);
for (const pp of pops) {
const a = pp.vis;
for (const [pts, col] of unfPopParts(pp.kind, UNF_TINT[pp.p])) {
const P3 = pts.map(([x, y]) => pp.F(x, y));
unfFill(k, cam, P3, 'rgb(251,249,244)', a, pp.seed * 3 + 1);
unfFill(k, cam, P3, col, a * pp.rv, pp.seed * 3 + 2);
}
}
k.globalAlpha = UNF_GRAIN; k.drawImage(unfGrain(), 0, 0, CW, CH); k.globalAlpha = 1;
};
CELLS[44] = (k, w, h, u) => {
xmasSky(k);
const CX = 270, CY = 112;
for (let i = 0; i < 44; i++) {
const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 39000) * TAU);
k.fillStyle = `rgba(220,232,255,${0.08 + 0.3 * tw * hash(i + 39500)})`;
k.fillRect(hash(i + 40000) * CW, hash(i + 40500) * CH, 1.2, 1.2);
}
const ef = inOut3(seg(u, 1.5, 2.7)) * (1 - inOut3(seg(u, 3.9, 5.3)));
const yaw = ef * (1 - ef) * 2.4 + TAU * u / CYC, cy = Math.cos(yaw), sy = Math.sin(yaw);
const PC = Math.cos(0.14), PS = Math.sin(0.14);
const proj = q => {
const x = q[0] * cy + q[2] * sy, z0 = -q[0] * sy + q[2] * cy;
const y = q[1] * PC - z0 * PS, z = q[1] * PS + z0 * PC, s = NEB_CAM / (NEB_CAM - z);
return [CX + x * NEB_PX * s, CY - y * NEB_PX * s, z, s];
};
const mor = p => [mix(p.p[0], p.e[0], ef), mix(p.p[1], p.e[1], ef), mix(p.p[2], p.e[2], ef)];
const [bx, by] = proj([0, -NEB_H / 2 - 0.2, 0]), br = 5.4 * NEB_PX * (1 - 0.92 * ef);
k.save(); k.translate(bx, by); k.scale(1, 0.2);
const pg = k.createRadialGradient(0, 0, 0, 0, 0, br);
pg.addColorStop(0, 'rgba(255,214,120,0.38)'); pg.addColorStop(1, 'rgba(255,214,120,0)');
k.fillStyle = pg; k.beginPath(); k.arc(0, 0, br, 0, TAU); k.fill(); k.restore();
if (u > 1.5 && u < 2.6) xmasGlow(k, CX, CY, 150, 0.55 * Math.exp(-5 * (u - 1.5)), 'lemon');
const P = nebPoints(), balls = [], pos = [];
k.save(); k.globalCompositeOperation = 'lighter';
for (const p of P) {
const [x, y, z, s] = proj(mor(p)), d = clamp(0.5 + z / 12);
if (p.k === 2) { balls.push([x, y, z, s, d, p.col]); continue; }
if (p.k === 0) pos.push([x, y]);
const b = p.k === 1
? 0.45 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(p.i * 0.28 - TAU * 5 * u / CYC), 2)
: 0.72 + 0.36 * Math.sin(TAU * 3 * u / CYC + p.ph);
xmasGlow(k, x, y, (p.k ? 3.6 : 3.1) * p.s * s, b * (0.3 + 0.7 * d), p.col);
}
for (let i = 0; i < 28; i++) {
const t0 = 1.55 + 2.05 * hash(i + 41000), L = 0.6 + 0.5 * hash(i + 41500), q = (u - t0) / L;
if (q <= 0 || q >= 1) continue;
const [x, y] = pos[Math.floor(hash(i + 42000) * pos.length)];
nebSpark(k, x, y, 2.6 + 2.4 * hash(i + 42500), Math.sin(Math.PI * q) * 0.9);
}
k.restore();
balls.sort((A, B) => A[2] - B[2]);
for (const [x, y, , s, d, col] of balls) xmasBall(k, x, y, 3.1 * s * (1 + 0.42 * ef), 0.35 + 0.65 * d, col);
const [tx, ty] = proj([0, NEB_H / 2 + 0.45, 0]), sb = (1 - ef) * (1 - ef);
xmasStar(k, tx, ty, 7.5, sb * (0.82 + 0.18 * Math.sin(TAU * 8 * u / CYC)));
};
CELLS[45] = (k, w, h, u) => {
xmasSky(k);
for (let i = 0; i < 40; i++) {
const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 46000) * TAU);
k.fillStyle = `rgba(220,232,255,${0.08 + 0.3 * tw * hash(i + 46500)})`;
k.fillRect(hash(i + 47000) * CW, hash(i + 47500) * CH, 1.2, 1.2);
}
xmasSnow(k, u, 22, 0.6);
const CY = 104, XS = [120, 270, 420], SC = 0.9;
const cards = XS.map((cx, idx) => {
const T = pfSpring(idx), f = clamp(u / T.dt, 0, T.A.length - 2), i0 = Math.floor(f), fr = f - i0;
const a = mix(T.A[i0], T.A[i0 + 1], fr), v = mix(T.V[i0], T.V[i0 + 1], fr), lift = Math.sin(clamp(a, 0, Math.PI));
const pop = PF_HITS[idx].reduce((s, t0) => (u > t0 ? s + 0.14 * Math.min(1, (u - t0) / 0.06) * Math.exp(-7.5 * (u - t0)) : s), 0);
const cy = CY - 7 * lift + 1.5 * Math.sin(TAU * u / CYC + idx * 2.1);
return { idx, cx, cy, a, v, lift, pop };
});
cards.slice().sort((p, q) => p.lift + p.pop - (q.lift + q.pop)).forEach(c => {
k.save(); k.globalCompositeOperation = 'lighter';
xmasGlow(k, c.cx, c.cy, 100 * (1 + 0.1 * c.lift), 0.12 + 0.14 * c.lift, 'gold');
k.restore();
pfCard(k, c.cx, c.cy, SC * (1 + 0.1 * c.lift + c.pop), c.a, Math.sin(c.a) * 0.12 + c.v * 0.025, -c.v * 0.018,
pfFace('f', c.idx), pfFace('b', c.idx), 0);
});
k.save(); k.globalCompositeOperation = 'lighter';
cards.forEach(c => PF_HITS[c.idx].forEach((t0, n) => {
for (let i = 0; i < 12; i++) {
const o = i + n * 50 + c.idx * 100, q = (u - t0 - 0.05 * hash(o + 45000)) / 0.9;
if (q <= 0 || q >= 1) continue;
const ang = TAU * (i + hash(o + 45100)) / 12, R = mix(26, 60 + 34 * hash(o + 45200), out3(q));
nebSpark(k, c.cx + R * Math.cos(ang), c.cy + 0.8 * R * Math.sin(ang), 1.5 + 1.6 * hash(o + 45300), 0.85 * Math.sin(Math.PI * q));
}
}));
k.restore();
const hits = PF_HITS.flatMap((ts, idx) => ts.map(t0 => [t0, XS[idx] + 24, CY + 40])).sort((p, q) => p[0] - q[0]);
const kf = [[0.05, 300, 250]];
hits.forEach(([t0, x, y]) => kf.push([t0 - 0.12, x, y], [t0 + 0.2, x, y]));
kf.push([5.4, 300, 250]);
const [px, py] = path(kf, u);
let press = 0;
for (const [t0] of hits) { press = Math.max(press, clamp(1 - Math.abs(u - t0) / 0.1)); }
for (const [t0, x, y] of hits) ripple(k, x, y, (u - t0) / 0.5);
cursor(k, px, py, press);
};
CELLS[46] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH);
bg.addColorStop(0, '#0B0716'); bg.addColorStop(1, '#1C1026');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const prog = inOut3(seg(u, CAKE_GATHER[0], CAKE_GATHER[1])) * (1 - inOut3(seg(u, CAKE_SCATTER[0], CAKE_SCATTER[1])));
for (let i = 0; i < 40; i++) {
const tw = 0.5 + 0.5 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 71000) * TAU);
k.fillStyle = `rgba(235,225,255,${0.08 + 0.28 * tw * hash(i + 71500)})`;
k.fillRect(hash(i + 72000) * CW, hash(i + 72500) * CH * 0.8, 1.2, 1.2);
}
k.save(); k.globalCompositeOperation = 'lighter';
for (let i = 0; i < 26; i++) {
const life = (hash(i + 73000) + (1 + (i % 2)) * u / CYC) % 1;
const x = hash(i + 73500) * CW + 8 * Math.sin(TAU * u / CYC + hash(i + 74000) * TAU), y = CH - life * CH * 0.9;
k.fillStyle = i % 2 ? 'rgba(255,204,115,1)' : 'rgba(255,140,178,1)';
k.globalAlpha = 0.55 * Math.sin(life * Math.PI) * (0.3 + 0.7 * prog);
k.fillRect(x, y, 1.4, 1.4);
}
k.globalAlpha = 1;
k.globalCompositeOperation = 'source-over';
const yaw = 0.45 * Math.sin(TAU * u / CYC), cy = Math.cos(yaw), sy = Math.sin(yaw);
const PC = Math.cos(CAKE_PITCH), PS = Math.sin(CAKE_PITCH);
const proj = (x, y, z) => {
const X = x * cy + z * sy, Z = -x * sy + z * cy;
const zz = y * PS + Z * PC, s = CAKE_D / (CAKE_D - zz);
return [CAKE_CX + X * CAKE_S * s, CAKE_BY - (y * PC - Z * PS) * CAKE_S * s, Z, s];
};
const outAt = i => CAKE_BLOW + 0.18 + 0.3 * hash(i + 75000);
const lit = CAKE_CANDLES.map((c, i) => clamp((u - CAKE_LIGHT - i * CAKE_LIGHT_GAP) / 0.25) * (1 - clamp((u - outAt(i)) / 0.25)));
const light = lit.reduce((a, b) => a + b, 0) / lit.length;
const [gx, gy] = proj(0, 0, 0);
xmasGlow(k, gx, gy, 120, (0.12 + 0.16 * light) * prog, 'gold');
for (const p of cakePoints()) {
const pp = clamp((prog * 1.7 - p.d) / 0.7), e = 1 - Math.pow(1 - pp, 3);
const ang = (1 - e) * (2.4 + p.w * 2.2), ca = Math.cos(ang), sa = Math.sin(ang);
const sx = ca * p.s[0] - sa * p.s[2], sz = sa * p.s[0] + ca * p.s[2];
const [X, Y, Z, s] = proj(mix(sx, p.p[0], e), mix(p.s[1], p.p[1], e), mix(sz, p.p[2], e));
if (X < -4 || X > CW + 4 || Y < -4 || Y > CH + 4) continue;
const tw = 0.7 + 0.3 * Math.sin(TAU * 2 * u / CYC + p.w * 40);
const depth = 0.5 + 0.5 * clamp((Z + 2.3) / 4.6);
k.globalAlpha = Math.min(1, mix(0.5 * tw, 0.9 * mix(1, depth, e), e));
const d = (1.1 + 0.5 * p.sz) * s;
k.fillStyle = p.c; k.fillRect(X - d / 2, Y - d / 2, d, d);
}
k.globalAlpha = 1;
k.globalCompositeOperation = 'lighter';
const wk = seg(u, CAKE_BLOW, CAKE_BLOW + 0.9), wind = Math.sin(Math.min(1, wk * 1.4) * Math.PI) * 0.5 * (wk > 0 && wk < 1 ? 1 : 0);
CAKE_CANDLES.forEach(([x, z, hgt, , big], i) => {
const [X, Y, , s] = proj(x, CAKE_TOP + hgt, z), L = lit[i];
if (L > 0) {
const H = 0.52 * big * (0.86 + 0.14 * Math.sin(TAU * 9 * u / CYC + i * 2.1)) * mix(0.25, 1, L) * CAKE_S * s * 0.5;
const tx = X + wind * H * 1.4;
xmasGlow(k, X, Y - H * 0.5, H * 2.4, 0.55 * L, 'gold');
const fg = k.createLinearGradient(0, Y, 0, Y - H);
fg.addColorStop(0, `rgba(90,130,255,${0.7 * L})`); fg.addColorStop(0.18, `rgba(255,150,50,${L})`);
fg.addColorStop(0.55, `rgba(255,236,180,${L})`); fg.addColorStop(1, `rgba(255,120,40,${0.6 * L})`);
k.fillStyle = fg; k.beginPath(); k.moveTo(tx, Y - H);
k.quadraticCurveTo(X + H * 0.34, Y - H * 0.25, X, Y); k.quadraticCurveTo(X - H * 0.34, Y - H * 0.25, tx, Y - H);
k.fill();
}
const dt = u - outAt(i) - 0.1;
if (dt > 0 && dt < 1.4) {
for (let j = 0; j < 6; j++) {
const q = dt - j * 0.08; if (q <= 0) continue;
k.fillStyle = `rgba(205,200,215,${0.32 * (1 - dt / 1.4)})`;
k.beginPath(); k.arc(X + 4 * Math.sin(q * 5 + i) + wind * 6, Y - 3 - q * 22, 1 + q * 1.6, 0, TAU); k.fill();
}
}
});
for (const f of CAKE_FW) {
const dt = u - f[0];
if (dt <= 0 || dt >= CAKE_FW_LIFE) continue;
if (dt < 0.25) xmasGlow(k, f[2], f[3], 28, 0.7 * (1 - dt / 0.25), 'gold');
const a = Math.pow(1 - dt / CAKE_FW_LIFE, 1.5);
k.lineWidth = 1.4; k.lineCap = 'round';
for (let i = 0; i < CAKE_FW_N; i++) {
const [x1, y1] = cakeFwPos(f, i, dt), [x0, y0] = cakeFwPos(f, i, Math.max(0, dt - 0.07));
k.strokeStyle = i % 2 ? f[5] : f[6]; k.globalAlpha = a;
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
}
k.globalAlpha = 1;
}
k.restore();
const T = inOut3(seg(u, 2.75, 3.25)) * (1 - inOut3(seg(u, 5.1, 5.6)));
if (T > 0) {
const TX = 405, rise = 6 * (1 - T);
k.save(); k.globalAlpha = T; k.textAlign = 'center';
const tg = k.createLinearGradient(TX - 60, 0, TX + 60, 0);
tg.addColorStop(0, '#ffd36b'); tg.addColorStop(0.5, '#fff1d6'); tg.addColorStop(1, '#ff8fb8');
k.shadowColor = 'rgba(255,170,190,0.7)'; k.shadowBlur = 14;
k.font = `600 32px ${SANS}`; k.fillStyle = tg; k.fillText('生日快乐', TX, 96 + rise);
k.shadowBlur = 0;
txt(k, 'Happy Birthday', TX, 114 + rise, `italic 11px Georgia, serif`, 'rgba(255,225,235,0.75)', 'center');
const sw = clamp((u - CAKE_BLOW) / 0.25);
k.globalAlpha = T * (1 - sw); txt(k, '许个愿，再吹灭蜡烛', TX, 138 + rise, `13px ${SANS}`, 'rgba(255,240,230,0.9)', 'center');
k.globalAlpha = T * sw; txt(k, '愿望已启程 · 愿你岁岁欢喜', TX, 138 + rise, `13px ${SANS}`, 'rgba(255,240,230,0.9)', 'center');
const BA = T * (1 - inOut3(seg(u, CAKE_BLOW + 0.1, CAKE_BLOW + 0.4)));
if (BA > 0) {
const press = clamp(1 - Math.abs(u - (CAKE_BLOW - 0.1)) / 0.1), bs = 1 - 0.06 * press;
k.globalAlpha = BA; k.translate(TX, 166 + rise); k.scale(bs, bs);
rr(k, -44, -13, 88, 26, 13); k.fillStyle = 'rgba(255,120,160,0.22)'; k.fill();
k.strokeStyle = 'rgba(255,190,210,0.8)'; k.lineWidth = 1; k.stroke();
txt(k, '吹灭蜡烛', 0, 0, `500 12px ${SANS}`, '#fff3f6', 'center', 'middle');
}
k.restore();
}
if (u > 2.9 && u < 4.7) {
const [px, py] = path([[2.95, 560, 240], [3.45, 425, 172], [3.8, 425, 172], [4.6, 560, 240]], u);
ripple(k, 425, 172, (u - (CAKE_BLOW - 0.1)) / 0.5);
cursor(k, px, py, clamp(1 - Math.abs(u - (CAKE_BLOW - 0.1)) / 0.1));
}
};
CELLS[47] = (k, w, h, u) => {
const P = FRS_PAL, col = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const bg = k.createRadialGradient(CW * 0.5, CH * 0.46, Math.min(CW, CH) * 0.05, CW * 0.5, CH * 0.48, Math.max(CW, CH) * 0.85);
bg.addColorStop(0, rgb(P.bgCenter)); bg.addColorStop(0.4, rgb(P.bgMid)); bg.addColorStop(0.78, rgb(P.bgEdge)); bg.addColorStop(1, '#02040a');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const rev = seg(u, FRS_GROW[0], FRS_GROW[1]) * (1 - seg(u, FRS_SHRINK[0], FRS_SHRINK[1]));
const au = k.createRadialGradient(CW * 0.5, CH * 0.52, 0, CW * 0.5, CH * 0.52, Math.min(CW, CH) * 0.48);
const am = 0.35 + 0.65 * rev;
au.addColorStop(0, col(P.aura, 0.22 * am)); au.addColorStop(0.55, col(P.aura, 0.07 * am)); au.addColorStop(1, col(P.aura, 0));
k.fillStyle = au; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < 60; i++) {
const tw = 0.52 + 0.48 * Math.sin(TAU * (1 + (i % 3)) * u / CYC + hash(i + 81000) * TAU);
k.fillStyle = `rgba(222,240,255,${(0.16 + 0.56 * hash(i + 81500)) * tw})`;
const r = 0.4 + 0.8 * hash(i + 82000);
k.beginPath(); k.arc(hash(i + 82500) * CW, hash(i + 83000) * CH * 0.92, r, 0, TAU); k.fill();
}
frsDrawFireworks(k, u);
const T = frsTree(), yaw = 0.25 + 0.22 * u, pitch = 0.04;
const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
const items = [];
const put = (kind, p) => {
const bl = frsBloom(p, rev);
if (!bl) return;
const [x, y, z, e] = bl, pr = frsProj(x, y, z, cy, sy, cp, sp);
items.push({ kind, p, x, y, z, e, pr });
};
for (const name of ['trunk', 'needle', 'puff', 'light', 'flake', 'bauble', 'bead']) for (const p of T[name]) put(name, p);
items.sort((a, b) => a.pr[2] - b.pr[2]);
const glowW = frsGlow([225, 245, 255]), glowT = frsGlow(P.ribbonOuter), glowG = frsGlow([255, 218, 115]);
k.lineCap = 'round';
for (const it of items) {
const [sx, sy2, rz, sc] = it.pr, e = it.e, p = it.p, ds = clamp((rz + 1.05) / 2, 0.28, 1.15);
if (it.kind === 'needle') {
const [ex, ey] = frsProj(it.x + p.dx * e, it.y + p.dy * e, it.z + p.dz * e, cy, sy, cp, sp);
k.globalAlpha = clamp(p.a * e * (0.48 + 0.62 * ds), 0.16, 1);
k.strokeStyle = FRS_BINS[p.bin]; k.lineWidth = 0.75;
k.beginPath(); k.moveTo(sx, sy2); k.lineTo(ex, ey); k.stroke();
} else if (it.kind === 'trunk') {
k.globalAlpha = e; k.fillStyle = p.c;
k.beginPath(); k.arc(sx, sy2, Math.max(0.5, p.sz * sc * 0.5), 0, TAU); k.fill();
} else if (it.kind === 'puff') {
const r = p.sz * sc * e * 1.2;
k.globalAlpha = clamp(p.a * e * ds, 0.08, 0.62); k.drawImage(p.tint ? glowT : glowW, sx - r, sy2 - r, 2 * r, 2 * r);
} else if (it.kind === 'flake') {
const s = p.sz * sc * 2.4 * e;
k.save(); k.translate(sx, sy2); k.rotate(p.rot + u * p.spin); k.globalAlpha = p.a * e * ds;
k.drawImage(frsFlake(), -s / 2, -s / 2, s, s); k.restore();
} else if (it.kind === 'bauble') {
const s = p.sz * sc * 2.7 * e;
k.globalAlpha = clamp(e * (0.55 + 0.45 * ds)); k.drawImage(frsBauble(p.st), sx - s / 2, sy2 - s / 2, s, s);
} else {
k.globalCompositeOperation = 'lighter';
if (it.kind === 'light') {
const tw = 0.45 + 0.55 * Math.sin(u * p.sp + p.ph), r = p.sz * sc * e * (0.78 + 0.52 * tw);
k.globalAlpha = clamp((0.38 + 0.62 * tw) * e * ds, 0.14, 1); k.drawImage(p.warm ? glowG : glowT, sx - r, sy2 - r, 2 * r, 2 * r);
} else {
const tw = 0.68 + 0.32 * Math.sin(u * 4.2 - p.t * 24), r = p.sz * sc * e * (0.9 + 0.45 * tw);
k.globalAlpha = clamp(e * ds); k.drawImage(glowT, sx - r, sy2 - r, 2 * r, 2 * r);
k.fillStyle = '#ffffff'; k.beginPath(); k.arc(sx, sy2, Math.max(0.55, 0.26 * r), 0, TAU); k.fill();
}
k.globalCompositeOperation = 'source-over';
}
}
k.globalAlpha = 1;
k.save(); k.globalCompositeOperation = 'lighter';
const rib = T.ribbon, wave = (u * 0.24) % 1;
let prev = null;
for (const p of rib) {
const bl = frsBloom(p, rev);
if (!bl) { prev = null; continue; }
const pr = frsProj(bl[0], bl[1], bl[2], cy, sy, cp, sp);
if (prev) {
const e = bl[3], ws = (1.35 - 0.52 * p.t) * (pr[3] / 360), ff = clamp((pr[2] + 1) / 1.9, 0.26, 1) * e;
const d = Math.abs(p.t - wave), boost = d < 0.09 ? 1 + (1 - d / 0.09) * 0.65 : 1;
const line = (c, a, wd) => { k.strokeStyle = c; k.globalAlpha = clamp(a); k.lineWidth = wd; k.beginPath(); k.moveTo(prev[0], prev[1]); k.lineTo(pr[0], pr[1]); k.stroke(); };
line(rgb(P.ribbonOuter), 0.42 * ff * boost, Math.max(0.8, 9.6 * ws));
line(rgb(P.ribbonMid), 0.68 * ff * boost, Math.max(0.45, 4.4 * ws));
line('#ffffff', 0.92 * ff, Math.max(0.3, 1.85 * ws));
}
prev = pr;
}
k.restore();
const sa = clamp((rev - 0.62) / 0.32);
if (sa > 0) {
const [sx, sy2, , sc] = frsProj(0, FRS_TOP - 0.04, 0, cy, sy, cp, sp);
frsStar(k, sx, sy2, sc, u, sa);
}
k.fillStyle = 'rgb(232,246,255)';
for (let i = 0; i < 46; i++) {
const y = ((hash(i + 84000) + u / CYC) % 1) * (CH + 8) - 4;
const x = hash(i + 84500) * CW + 6 * Math.sin(TAU * u / CYC + hash(i + 85000) * TAU);
k.globalAlpha = 0.2 + 0.58 * hash(i + 85500);
k.beginPath(); k.arc(x, y, 0.5 + 0.9 * hash(i + 86000), 0, TAU); k.fill();
}
for (let i = 0; i < 7; i++) {
const y = ((hash(i + 86500) + u / CYC) % 1) * (CH + 24) - 12, s = 7 + 8 * hash(i + 87000);
const x = hash(i + 87500) * CW + 10 * Math.sin(TAU * u / CYC + i);
k.save(); k.translate(x, y); k.rotate(TAU * u / CYC * (i % 2 ? 1 : -1) + i); k.globalAlpha = 0.45 + 0.35 * hash(i + 88000);
k.drawImage(frsFlake(), -s / 2, -s / 2, s, s); k.restore();
}
k.globalAlpha = 1;
};
CELLS[48] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH);
bg.addColorStop(0, '#0a0408'); bg.addColorStop(0.56, '#050205'); bg.addColorStop(1, '#0a0408');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const glowAt = (x, y, rx, ry, c, a, stop) => {
k.save(); k.translate(x, y); k.scale(rx / ry, 1);
const g = k.createRadialGradient(0, 0, 0, 0, 0, ry);
g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(stop, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},0)`);
k.fillStyle = g; k.fillRect(-ry, -ry, 2 * ry, 2 * ry); k.restore();
};
glowAt(ROS_CX + 20, CH * 0.45, CW * 0.48, CH * 0.62, '138,22,46', 0.3, 0.66);
glowAt(ROS_CX + 30, CH * 0.94, CW * 0.38, CH * 0.46, '182,56,80', 0.16, 0.64);
glowAt(CW * 0.18, CH * 0.22, CW * 0.3, CW * 0.3, '255,214,184', 0.06, 0.44);
const rev = seg(u, ROS_GROW[0], ROS_GROW[1]) * (1 - seg(u, ROS_SHRINK[0], ROS_SHRINK[1]));
const yaw = 0.3 + ROS_SPIN * u, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(ROS_PITCH), sp = Math.sin(ROS_PITCH);
const { pts, petals } = rosBouquet(), Bf = rosBuf(pts.length);
const { sx: SX, sy: SY, d: D, ps: PS, a: AL, si: SI, gi: GI, cnt: CNT, ord: ORD } = Bf;
let ns = 0, ng = 0, dmin = Infinity, dmax = -Infinity;
for (let i = 0; i < pts.length; i++) {
const p = pts[i];
const lr = clamp((rev - p.b) / 0.24);
if (lr <= 0.005) continue;
const e = 1 - Math.pow(1 - lr, 3), ue = 1 - e;
let x = p.x, y = p.y, z = p.z, a = e;
if (p.amb) {
const ph = (u * (0.11 + 0.13 * p.sp) + p.sp) % 1, an = u * (0.2 + 0.24 * p.sp) + p.sp * TAU;
y = -3.1 + ph * 7; x += Math.sin(an) * (0.34 + 0.2 * p.sp); z += Math.cos(an * 0.85) * (0.34 + 0.18 * p.sp);
a = Math.sin(ph * Math.PI) * e * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(u * 2.2 + p.sp * 19)));
} else {
const sw = ue * (1.05 + p.sp * 0.85), cs = Math.cos(sw), sn = Math.sin(sw);
x = mix(x, (cs * p.x + sn * p.z) * 0.56, ue); z = mix(z, (-sn * p.x + cs * p.z) * 0.56, ue); y -= ue * (0.68 + p.sp * 0.45);
const br = 1 + Math.sin(u * 0.88 + p.sp * TAU + y * 0.42) * 0.0065; x *= br; y *= br; z *= br;
}
const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
const dist = Math.max(2, ROS_CAM - z2), f = ROS_F / dist;
SX[i] = ROS_CX + x1 * f; SY[i] = ROS_CY - (y2 + 0.12) * f; D[i] = dist; PS[i] = clamp(12.6 / dist, 0.58, 1.85); AL[i] = a;
if (!p.amb) { SI[ns++] = i; if (dist < dmin) dmin = dist; if (dist > dmax) dmax = dist; }
if (p.amb || p.g >= 0.04) GI[ng++] = i;
}
const nb = ROS_DEPTH_BINS, span = Math.max(1e-6, dmax - dmin);
CNT.fill(0);
for (let j = 0; j < ns; j++) CNT[Math.min(nb - 1, ((dmax - D[SI[j]]) / span * nb) | 0)]++;
for (let b = 1; b < nb; b++) CNT[b] += CNT[b - 1];
for (let j = ns - 1; j >= 0; j--) { const i = SI[j]; ORD[--CNT[Math.min(nb - 1, ((dmax - D[i]) / span * nb) | 0)]] = i; }
let lastKey = -1, lastA = -1;
for (let j = 0; j < ns; j++) {
const i = ORD[j], p = pts[i], d = D[i];
const ds = clamp(1.13 - (d - 10.6) * 0.044, 0.64, 1.1), tw = 0.94 + 0.09 * Math.sin(u * (0.9 + p.sp * 0.7) + SX[i] * 0.05 + p.sp * 12);
const m = ds * tw * 0.82, s = Math.max(0.9, p.s * 1.38 * PS[i] * ROS_PX);
const r = Math.min(255, p.c[0] * m) >> 2, g = Math.min(255, p.c[1] * m) >> 2, bl = Math.min(255, p.c[2] * m) >> 2;
const key = (r << 12) | (g << 6) | bl;
if (key !== lastKey) { k.fillStyle = rosRgb(key, r, g, bl); lastKey = key; }
if (AL[i] !== lastA) { k.globalAlpha = AL[i]; lastA = AL[i]; }
k.fillRect(SX[i] - s / 2, SY[i] - s / 2, s, s);
}
k.globalCompositeOperation = 'lighter';
for (let j = 0; j < ng; j++) {
const i = GI[j], p = pts[i];
const g = p.amb ? 0 : p.g, tw = p.amb ? 0.85 + 0.35 * Math.sin(u * 2.8 + p.sp * 24) : 0.94 + 0.09 * Math.sin(u * (0.9 + p.sp * 0.7) + p.sp * 12);
const s = Math.max(1.4, p.s * PS[i] * (p.amb ? 2.55 : 2.05 + g * 1.15) * ROS_PX);
k.globalAlpha = clamp(AL[i] * (p.amb ? 0.74 : (0.11 + g * 0.24) * ROS_GLOW));
const gm = tw * (p.amb ? 1.16 : 1.06);
k.drawImage(rosGlow(Math.min(255, p.c[0] * gm), Math.min(255, p.c[1] * gm), Math.min(255, p.c[2] * gm)), SX[i] - s / 2, SY[i] - s / 2, s, s);
}
k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
const pf0 = clamp((rev - 0.48) / 0.48), pf = pf0 * pf0 * (3 - 2 * pf0);
if (pf > 0.005) {
const py = yaw * 0.3, pcy = Math.cos(py), psy = Math.sin(py), pp = ROS_PITCH * 0.45, pcp = Math.cos(pp), psp = Math.sin(pp);
petals.forEach((q, i) => {
const span = 11.2, fall = ((u * q.speed + q.ph * span) % span + span) % span;
const x = q.x + Math.sin(u * (0.48 + q.speed * 0.45) + q.ph * TAU) * (0.85 + ((q.ph * 3.7) % 1) * 0.55) + Math.sin(u * 0.22 + q.ph * 5) * 0.42;
const z = q.z + Math.cos(u * (0.38 + q.speed * 0.35) + q.ph * 4.7) * 0.55;
const pr = rosProj(x, 5.8 - fall, z, pcy, psy, pcp, psp, CW / 2);
const near = clamp((8.2 - pr[2]) / 3.8), life = clamp(fall / 1.4) * clamp((span - fall) / 1.8);
const a = life * (0.82 - near * 0.22) * pf;
if (a < 0.01 || pr[1] < -12 || pr[1] > CH + 12) return;
const s = (14 + ((q.ph * 7.31) % 1) * 14) * clamp(12.2 / pr[2], 0.45, 2.25) * 0.3;
const tumble = 0.28 + 0.72 * Math.abs(Math.sin(u * (0.68 + q.speed * 0.9) + q.ph * 11));
k.save(); k.translate(pr[0], pr[1]); k.rotate(u * (0.55 + q.speed * 1.15) + q.ph * 31); k.scale(Math.max(tumble, 0.22), 1);
k.globalAlpha = a * (0.78 + 0.3 * tumble); k.drawImage(rosPetal(Math.floor(((q.ph * 13.7) % 1) * 3)), -s / 2, -s / 2, s, s); k.restore();
});
k.globalAlpha = 1;
}
const vg = k.createRadialGradient(CW * 0.52, CH * 0.48, 0, CW * 0.52, CH * 0.48, Math.hypot(CW, CH) * 0.52);
vg.addColorStop(0.44, 'rgba(4,2,4,0)'); vg.addColorStop(0.77, 'rgba(4,2,4,0.22)'); vg.addColorStop(1, 'rgba(3,1,3,0.6)');
k.fillStyle = vg; k.fillRect(0, 0, CW, CH);
const tm = k.getTransform && k.getTransform(), gs = Math.max(1, Math.min(4, Math.round(tm ? Math.hypot(tm.a, tm.b) : 1))), GR = rosGrain(gs);
k.drawImage(GR, 0, 0, CW, CH);
const ca = out3(seg(u, ROS_COPY, ROS_COPY + 1.5)) * (1 - inOut3(seg(u, ROS_SHRINK[0], ROS_SHRINK[0] + 0.8)));
if (ca > 0.005) {
const TX = 392, rise = 8 * (1 - out3(seg(u, ROS_COPY, ROS_COPY + 1.5)));
k.save(); k.globalAlpha = ca; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
k.font = `500 7.5px ${SANS}`; if ('letterSpacing' in k) k.letterSpacing = '2.4px';
k.fillStyle = 'rgba(255,214,222,0.84)'; k.fillText('A BOUQUET WRITTEN IN CODE', TX, 66 + rise);
const ew = k.measureText('A BOUQUET WRITTEN IN CODE').width / 2 + 8;
for (const sd of [-1, 1]) {
const lg = k.createLinearGradient(TX + sd * ew, 0, TX + sd * (ew + 18), 0);
lg.addColorStop(0, 'rgba(255,214,222,0.6)'); lg.addColorStop(1, 'rgba(255,214,222,0)');
k.fillStyle = lg; k.fillRect(Math.min(TX + sd * ew, TX + sd * (ew + 18)), 63 + rise, 18, 0.8);
}
if ('letterSpacing' in k) k.letterSpacing = '1px';
const tg = k.createLinearGradient(TX - 80, 0, TX + 80, 0);
[[0.06, '#fffcf7'], [0.46, '#ffd7df'], [0.76, '#ffa2b6'], [0.96, '#fff8f2']].forEach(([s, c]) => tg.addColorStop(s, c));
k.shadowColor = 'rgba(0,0,0,0.8)'; k.shadowBlur = 12; k.shadowOffsetY = 3;
k.font = `italic 400 30px Baskerville, Didot, Georgia, 'Songti SC', serif`; k.fillStyle = tg; k.fillText('To my friends', TX, 100 + rise);
k.shadowBlur = 8; k.shadowOffsetY = 1;
k.font = `400 10.5px ${SANS}`; if ('letterSpacing' in k) k.letterSpacing = '1.6px';
const n = Math.floor(Math.max(0, u - ROS_TYPE) / ROS_CHAR), L1 = ROS_LINES[0].length, L2 = ROS_LINES[1].length;
const s1 = ROS_LINES[0].slice(0, Math.min(n, L1)), s2 = n > L1 ? ROS_LINES[1].slice(0, Math.min(n - L1 - 1, L2)) : '';
k.fillStyle = 'rgba(255,244,246,0.8)';
k.fillText(s1, TX, 126 + rise); if (s2) k.fillText(s2, TX, 144 + rise);
const done = ROS_TYPE + (L1 + 1 + L2) * ROS_CHAR, blink = u < done ? (u * 2) % 1 < 0.5 : u < done + 1.6 && (u * 2.5) % 1 < 0.5;
if (u > ROS_TYPE && blink) {
const onTwo = n > L1, cur = onTwo ? s2 : s1, wcur = k.measureText(cur).width;
k.shadowBlur = 0; k.fillStyle = '#ff94a8'; k.fillRect(TX + wcur / 2 + 3, (onTwo ? 144 : 126) + rise - 9, 1.3, 10.5);
}
k.restore();
}
const HX = ROS_CX + 8, HY = 78;
for (let i = 0; i < 9; i++) {
const t = (u - ROS_TAP - i * 0.025) / 1.65;
if (t <= 0 || t >= 1) continue;
const e = 1 - Math.pow(1 - t, 2.6), an = -Math.PI / 2 + (hash(i + 89000) - 0.5) * Math.PI * 1.15, d = (58 + 92 * hash(i + 89500)) * 0.55;
const x = HX + Math.cos(an) * d * e, y = HY + (Math.sin(an) * d - 16) * e, sz = (12 + 15 * hash(i + 90000)) * 0.6;
const white = hash(i + 90500) < 0.32, col = white ? '#fff2f5' : '#ff94a8';
k.save(); k.translate(x, y); k.rotate((hash(i + 91000) - 0.5) * (60 * Math.PI / 180) * e); k.scale(0.3 + 0.92 * e, 0.3 + 0.92 * e);
k.globalAlpha = Math.min(1, t / 0.16) * (1 - t); k.shadowColor = col; k.shadowBlur = 8;
txt(k, ROS_HEARTS[Math.floor(hash(i + 91500) * 4)], 0, 0, `${sz}px ${SANS}`, col, 'center', 'middle');
k.restore();
}
if (u > 3.45 && u < 4.95) {
const [cx1, cy1] = path([[3.5, 560, 240], [3.95, HX + 2, HY + 4], [4.25, HX + 2, HY + 4], [4.9, 560, 240]], u);
ripple(k, HX + 2, HY + 4, (u - ROS_TAP) / 0.5, '255,170,190');
cursor(k, cx1, cy1, clamp(1 - Math.abs(u - ROS_TAP) / 0.1));
}
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
