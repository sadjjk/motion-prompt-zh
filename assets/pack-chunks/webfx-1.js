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
const BP_N = 26, BP_FPS = 60, BP_SUB = 2;
const BP_L = 12, BP_R = 527, BP_B = 196;
const BP_G = 1600, BP_E = 0.32, BP_PUSH = 30, BP_BLAST = 200, BP_CLICK = 4.0;
const BP_COL = ['#FF6B5A', '#FFC94A', '#3ED6A4', '#4FA3FF', '#A98BFF', '#F2EFE8'];
const BP_KF = [[1.3, -40, 186], [1.6, 30, 178], [3.4, 500, 168], [3.7, 420, 140], [BP_CLICK, 270, 150], [4.5, 300, 120], [5.3, 580, 60]];
let BP_FRAMES = null;
function BP_bake() {
const r = [], x = [], y = [], vx = [], vy = [];
for (let i = 0; i < BP_N; i++) {
r[i] = 13 + 9 * hash(i * 3 + 1);
x[i] = BP_L + r[i] + (BP_R - BP_L - 2 * r[i]) * hash(i * 3 + 2);
y[i] = -30 - i * 18; vx[i] = (hash(i * 3 + 3) - 0.5) * 120; vy[i] = 0;
}
const n = Math.ceil(CYC * BP_FPS) + 1, dt = 1 / (BP_FPS * BP_SUB);
const frames = [];
let [cx, cy] = path(BP_KF, 0), blasted = false;
for (let f = 0; f < n; f++) {
const fr = new Float32Array(BP_N * 2);
for (let i = 0; i < BP_N; i++) { fr[i * 2] = x[i]; fr[i * 2 + 1] = y[i]; }
frames.push(fr);
for (let s = 0; s < BP_SUB; s++) {
const t = (f * BP_SUB + s + 1) * dt;
const [nx, ny] = path(BP_KF, t), cvx = (nx - cx) / dt, cvy = (ny - cy) / dt;
cx = nx; cy = ny;
const pushing = t > 1.5 && t < 3.6;
if (!blasted && t >= BP_CLICK) {
blasted = true;
for (let i = 0; i < BP_N; i++) {
const dx = x[i] - cx, dy = y[i] - cy, d = Math.hypot(dx, dy) || 1;
if (d < BP_BLAST) { const p = 1100 * (1 - d / BP_BLAST); vx[i] += dx / d * p; vy[i] += dy / d * p - 260 * (1 - d / BP_BLAST); }
}
}
for (let i = 0; i < BP_N; i++) { vy[i] += BP_G * dt; vx[i] *= 0.999; x[i] += vx[i] * dt; y[i] += vy[i] * dt; }
for (let it = 0; it < 3; it++) {
for (let i = 0; i < BP_N; i++) for (let j = i + 1; j < BP_N; j++) {
const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy), m = r[i] + r[j];
if (d >= m || d === 0) continue;
const ux = dx / d, uy = dy / d, o = (m - d) / 2;
x[i] -= ux * o; y[i] -= uy * o; x[j] += ux * o; y[j] += uy * o;
const vn = (vx[j] - vx[i]) * ux + (vy[j] - vy[i]) * uy;
if (vn < 0) { const q = -(1 + BP_E) * vn / 2; vx[i] -= ux * q; vy[i] -= uy * q; vx[j] += ux * q; vy[j] += uy * q; }
}
for (let i = 0; i < BP_N; i++) {
if (pushing) {
const dx = x[i] - cx, dy = y[i] - cy, d = Math.hypot(dx, dy), m = r[i] + BP_PUSH;
if (d < m && d > 0) {
const ux = dx / d, uy = dy / d; x[i] += ux * (m - d); y[i] += uy * (m - d);
const rel = (cvx * ux + cvy * uy) - (vx[i] * ux + vy[i] * uy);
if (rel > 0) { vx[i] += ux * rel * 1.1; vy[i] += uy * rel * 1.1; }
}
}
if (x[i] < BP_L + r[i]) { x[i] = BP_L + r[i]; if (vx[i] < 0) vx[i] *= -BP_E; }
if (x[i] > BP_R - r[i]) { x[i] = BP_R - r[i]; if (vx[i] > 0) vx[i] *= -BP_E; }
if (y[i] > BP_B - r[i]) { y[i] = BP_B - r[i]; if (vy[i] > 0) vy[i] *= -BP_E; vx[i] *= 0.985; }
}
}
}
}
BP_FRAMES = { frames, r };
}
CELLS[0] = (k, w, h, u) => {
if (!BP_FRAMES) BP_bake();
k.fillStyle = '#0B0C11'; k.fillRect(0, 0, CW, CH);
k.fillStyle = '#14151D'; rr(k, BP_L - 2, 10, BP_R - BP_L + 4, BP_B - 8, 16); k.fill();
txt(k, '把重力玩起来', CW / 2, 92, `700 34px ${SANS}`, 'rgba(244,240,232,.92)', 'center');
txt(k, 'PUSH · CLICK · DROP', CW / 2, 120, `500 11px ${MONO}`, 'rgba(244,240,232,.4)', 'center');
const fr = BP_FRAMES.frames[Math.min(BP_FRAMES.frames.length - 1, Math.floor(u * BP_FPS))], R = BP_FRAMES.r;
const a = fadeIn(u);
if (a > 0) {
k.save(); rr(k, BP_L - 2, 10, BP_R - BP_L + 4, BP_B - 8, 16); k.clip(); k.globalAlpha = a;
for (let i = 0; i < BP_N; i++) {
const x = fr[i * 2], y = fr[i * 2 + 1], r = R[i];
if (y < -r) continue;
k.fillStyle = BP_COL[i % BP_COL.length]; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
const g = k.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x - r * 0.35, y - r * 0.4, r * 1.25);
g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.35, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
}
k.restore();
}
const [cx, cy] = path(BP_KF, u);
const press = u > BP_CLICK - 0.12 && u < BP_CLICK + 0.12 ? 1 : 0;
ripple(k, cx, cy, (u - BP_CLICK) / 0.6);
if (u > 1.3 && u < 5.3) cursor(k, cx, cy, press);
};
const ST_X = 189, ST_Y = 34, ST_W = 160, ST_H = 140, ST_RAD = 22;
const ST_C = [ST_X + ST_W, ST_Y + ST_H], ST_T = [222, 72];
function ST_face(k) {
k.fillStyle = '#FFFFFF'; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
const g = k.createLinearGradient(ST_X, ST_Y, ST_X + ST_W, ST_Y + ST_H);
g.addColorStop(0, '#FF7A59'); g.addColorStop(1, '#FFC24B');
k.fillStyle = g; rr(k, ST_X + 8, ST_Y + 8, ST_W - 16, ST_H - 16, ST_RAD - 7); k.fill();
txt(k, '嗨！', ST_X + ST_W / 2, ST_Y + 84, `800 50px ${SANS}`, '#FFFFFF', 'center');
txt(k, 'PEEL ME', ST_X + ST_W / 2, ST_Y + 112, `700 11px ${MONO}`, 'rgba(255,255,255,.85)', 'center');
}
function ST_amount(u) {
if (u < 3.6) return inOut3(seg(u, 1.2, 3.2));
const t = u - 3.6; return Math.max(0, Math.exp(-4.5 * t) * Math.cos(8 * t));
}
CELLS[1] = (k, w, h, u) => {
k.fillStyle = '#E9E6DF'; k.fillRect(0, 0, CW, CH);
k.fillStyle = 'rgba(22,21,27,.12)';
for (let gx = 14; gx < CW; gx += 18) for (let gy = 14; gy < CH; gy += 18) k.fillRect(gx, gy, 1.5, 1.5);
const f = ST_amount(u);
const P = [mix(ST_C[0], ST_T[0], f), mix(ST_C[1], ST_T[1], f)];
const dx = ST_C[0] - P[0], dy = ST_C[1] - P[1], L = Math.hypot(dx, dy);
k.save(); k.shadowColor = 'rgba(40,30,20,.18)'; k.shadowBlur = 6; k.shadowOffsetY = 2;
if (L < 0.5) { ST_face(k); k.restore(); }
else {
k.restore();
const nx = dx / L, ny = dy / L, Mx = (ST_C[0] + P[0]) / 2, My = (ST_C[1] + P[1]) / 2;
const half = side => {
const ox = Mx + nx * 2000 * side, oy = My + ny * 2000 * side, tx = -ny * 2000, ty = nx * 2000;
k.beginPath(); k.moveTo(Mx + tx, My + ty); k.lineTo(Mx - tx, My - ty); k.lineTo(ox - tx, oy - ty); k.lineTo(ox + tx, oy + ty); k.closePath();
};
k.save(); half(-1); k.clip();
k.shadowColor = 'rgba(40,30,20,.18)'; k.shadowBlur = 6; k.shadowOffsetY = 2; ST_face(k);
k.restore();
const d0 = Mx * nx + My * ny;
k.save();
k.setTransform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * d0 * nx, 2 * d0 * ny);
half(1); k.clip();
k.shadowColor = 'rgba(40,30,20,.3)'; k.shadowBlur = 14; k.shadowOffsetX = 3; k.shadowOffsetY = 5;
k.fillStyle = '#F3F1EC'; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
k.shadowColor = 'transparent';
const g = k.createLinearGradient(Mx, My, Mx + nx * L * 0.6, My + ny * L * 0.6);
g.addColorStop(0, 'rgba(120,110,95,.32)'); g.addColorStop(0.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(210,205,196,.25)');
k.fillStyle = g; rr(k, ST_X, ST_Y, ST_W, ST_H, ST_RAD); k.fill();
k.restore();
}
let cp, press = 0;
if (u < 1.0) cp = path([[0.3, 590, 240], [1.0, ST_C[0] - 3, ST_C[1] - 3]], u);
else if (u < 3.6) { cp = [P[0] - 3, P[1] - 3]; press = seg(u, 1.0, 1.15); }
else cp = path([[3.9, ST_T[0] - 3, ST_T[1] - 3], [4.8, 590, 30]], u);
if (u > 0.3 && u < 4.8) cursor(k, cp[0], cp[1], press, true);
};
const PT_WORD = 'PRESSURE', PT_SIZE = 76, PT_GAP = 4, PT_BASE = 140;
const PT_KF = [[0.2, 300, 250], [0.8, 70, 112], [2.2, 470, 104], [3.4, 120, 110], [4.4, 330, 106], [5.2, 330, 250]];
const PT_GRAY = [154, 151, 163], PT_INK = [22, 21, 27];
CELLS[2] = (k, w, h, u) => {
k.fillStyle = '#F4F2EE'; k.fillRect(0, 0, CW, CH);
txt(k, '光标越近，字越宽越粗', 24, 30, `600 12px ${SANS}`, '#8E8A97');
const [cx, cy] = path(PT_KF, u);
const on = inOut3(seg(u, 0.2, 0.8)) * (1 - inOut3(seg(u, 4.4, 5.2)));
k.font = `800 ${PT_SIZE}px ${SANS}`;
const gw = [...PT_WORD].map(c => k.measureText(c).width);
const nTot = gw.reduce((s, v) => s + v * 0.78, 0) + PT_GAP * (gw.length - 1);
let nx = (CW - nTot) / 2;
const wt = gw.map(v => { const c = nx + v * 0.39; nx += v * 0.78 + PT_GAP; const dx = (cx - c) / 60, dy = (cy - (PT_BASE - 28)) / 70; return on * Math.exp(-dx * dx) * Math.exp(-dy * dy); });
const sx = wt.map(q => mix(0.78, 1.45, q));
const tot = gw.reduce((s, v, i) => s + v * sx[i], 0) + PT_GAP * (gw.length - 1);
let x = (CW - tot) / 2;
k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.lineJoin = 'round';
[...PT_WORD].forEach((c, i) => {
const q = wt[i], col = rgb(lerpC(PT_GRAY, PT_INK, clamp(q * 1.4)));
k.save(); k.translate(x, PT_BASE); k.scale(sx[i], mix(1, 1.08, q));
k.fillStyle = col; k.fillText(c, 0, 0);
if (q > 0.02) { k.strokeStyle = col; k.lineWidth = 3 * q / sx[i]; k.strokeText(c, 0, 0); }
k.restore();
x += gw[i] * sx[i] + PT_GAP;
});
k.fillStyle = 'rgba(22,21,27,.1)'; k.fillRect(24, PT_BASE + 18, CW - 48, 1);
if (u > 0.2 && u < 5.2) cursor(k, cx, cy, 0, true);
};
const ML_COLS = 24, ML_ROWS = 9, ML_CLICK = 3.6, ML_WAVE = 420;
const ML_KF = [[0.4, -30, 150], [1.0, 120, 120], [2.0, 300, 60], [2.8, 420, 140], [ML_CLICK, 270, 104], [4.4, 140, 70], [5.2, -40, 40]];
const ML_DIM = [88, 94, 120], ML_HOT = [124, 243, 208];
const wrapH = a => a - Math.PI * Math.round(a / Math.PI);
CELLS[3] = (k, w, h, u) => {
k.fillStyle = '#0D0E13'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(ML_KF, u), p = presence(u, 0.4, 1.0, 4.5, 5.2), ct = u - ML_CLICK;
const sx = CW / ML_COLS, sy = CH / ML_ROWS;
k.lineCap = 'round';
for (let r = 0; r < ML_ROWS; r++) for (let c = 0; c < ML_COLS; c++) {
const x = (c + 0.5) * sx, y = (r + 0.5) * sy, d = Math.hypot(cx - x, cy - y);
const rest = -Math.PI / 4 + 0.5 * Math.sin(TAU * u / CYC + c * 0.35 + r * 0.5);
let a = rest + wrapH(Math.atan2(cy - y, cx - x) - rest) * p;
if (ct > 0) a += Math.PI * out3(seg(ct, d / ML_WAVE, d / ML_WAVE + 0.5));
const near = p * Math.exp(-(d / 120) * (d / 120));
const len = 7 + 6 * near, ex = Math.cos(a) * len / 2, ey = Math.sin(a) * len / 2;
k.strokeStyle = rgb(lerpC(ML_DIM, ML_HOT, near)); k.lineWidth = 2 + 0.6 * near;
k.beginPath(); k.moveTo(x - ex, y - ey); k.lineTo(x + ex, y + ey); k.stroke();
}
ripple(k, ML_KF[4][1], ML_KF[4][2], ct / 0.6);
if (u > 0.4 && u < 5.2) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
};
const DF_S = 13, DF_R = 72;
const DF_KF = [[0.3, -40, 120], [1.0, 110, 104], [2.6, 250, 90], [3.0, 300, 110], [4.6, 430, 100], [5.3, 600, 80]];
const DF_A = [106, 92, 255], DF_B = [34, 211, 238], DF_C = [244, 114, 182];
CELLS[4] = (k, w, h, u) => {
k.fillStyle = '#0A0A12'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(DF_KF, u), p = presence(u, 0.3, 1.0, 4.6, 5.3), sw = inOut3(seg(u, 2.6, 3.0));
const mag = p * (1 - 0.6 * sw), swirl = p * sw;
const cols = Math.floor(CW / DF_S), rows = Math.floor(CH / DF_S);
const ox = (CW - (cols - 1) * DF_S) / 2, oy = (CH - (rows - 1) * DF_S) / 2;
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
let x = ox + c * DF_S, y = oy + r * DF_S;
const fx = x / CW, col = fx < 0.5 ? lerpC(DF_A, DF_B, fx * 2) : lerpC(DF_B, DF_C, fx * 2 - 1);
let br = 0.38 + 0.22 * Math.sin(TAU * u / CYC * 2 - x * 0.02 + y * 0.03) + 0.12 * Math.sin(TAU * u / CYC - y * 0.05);
let rad = 1.5;
const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
if (d < DF_R && p > 0) {
const t = 1 - d / DF_R, s = 1 + 0.9 * mag * t * t, an = swirl * 2.2 * t * t;
const ca = Math.cos(an), sa = Math.sin(an);
x = cx + (dx * ca - dy * sa) * s; y = cy + (dx * sa + dy * ca) * s;
rad += 2.2 * t * (mag + 0.5 * swirl); br = mix(br, 1, t * p);
}
k.globalAlpha = clamp(br); k.fillStyle = rgb(col);
k.beginPath(); k.arc(x, y, rad, 0, TAU); k.fill();
}
k.globalAlpha = 1;
if (p > 0.01) {
k.strokeStyle = `rgba(255,255,255,${0.22 * p})`; k.lineWidth = 1.2;
k.beginPath(); k.arc(cx, cy, DF_R, 0, TAU); k.stroke();
const g = k.createRadialGradient(cx - 24, cy - 28, 0, cx, cy, DF_R);
g.addColorStop(0, `rgba(255,255,255,${0.1 * p})`); g.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = g; k.beginPath(); k.arc(cx, cy, DF_R, 0, TAU); k.fill();
}
if (u > 0.3 && u < 5.3) cursor(k, cx, cy);
};
const LG_CW = 11, LG_CH = 17, LG_COLS = 49, LG_ROWS = 13, LG_CLICK = 3.5;
const LG_G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>=?@[]{}';
const LG_PAL = [[31, 122, 85], [61, 220, 151], [76, 201, 240], [123, 97, 255]];
const LG_KF = [[0.4, -30, 60], [1.2, 140, 90], [2.4, 330, 60], [LG_CLICK, 300, 120], [4.4, 430, 150], [5.1, 590, 110]];
CELLS[5] = (k, w, h, u) => {
k.fillStyle = '#05070A'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(LG_KF, u), p = presence(u, 0.4, 1.0, 4.4, 5.1), ct = u - LG_CLICK;
const tear = ct > 0 ? Math.exp(-ct / 0.25) : 0;
k.font = `600 13px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
const oy = (CH - LG_ROWS * LG_CH) / 2;
for (let r = 0; r < LG_ROWS; r++) {
const y = oy + (r + 0.5) * LG_CH;
const torn = tear > 0.01 && Math.abs(y - LG_KF[3][2]) < 46;
const shift = torn ? (hash(r * 5.3 + 1) - 0.5) * 60 * tear : 0;
for (let c = 0; c < LG_COLS; c++) {
const i = r * LG_COLS + c, x = (c + 0.5) * LG_CW + shift;
const n = 2 + Math.floor(hash(i * 7.1) * 7), o = hash(i * 3.3), f = (u / CYC + o) * n;
const slot = Math.floor(f) % n, since = (f - Math.floor(f)) * CYC / n;
let gi = Math.floor(hash(i * 13 + slot * 7.7) * LG_G.length);
let col = LG_PAL[Math.floor(hash(i * 5.9 + slot * 3.1) * LG_PAL.length)];
let br = 0.42 + 0.58 * Math.exp(-since / 0.18);
const d = Math.hypot(x - cx, y - cy), near = p * Math.exp(-(d / 60) * (d / 60));
if (near > 0.15) { gi = Math.floor(hash(i * 1.7 + Math.floor(u * 20) * 0.37) * LG_G.length); col = lerpC(col, [235, 255, 245], near); br = mix(br, 1, near); }
if (torn && hash(i * 9.1) < 0.45) { col = lerpC(col, [255, 61, 127], tear); br = mix(br, 1, tear); }
k.globalAlpha = br; k.fillStyle = rgb(col); k.fillText(LG_G[gi], x, y);
}
}
k.globalAlpha = 1;
const v = k.createRadialGradient(CW / 2, CH / 2, 60, CW / 2, CH / 2, 300);
v.addColorStop(0, 'rgba(5,7,10,0)'); v.addColorStop(1, 'rgba(5,7,10,.85)');
k.fillStyle = v; k.fillRect(0, 0, CW, CH);
ripple(k, LG_KF[3][1], LG_KF[3][2], ct / 0.6);
if (u > 0.4 && u < 5.1) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
};
const CG_S = 26, CG_CLICK = 3.4;
const CG_KF = [[0.3, -30, 40], [1.2, 180, 60], [2.0, 330, 150], [2.8, 470, 70], [CG_CLICK, 300, 110], [4.4, 90, 160], [5.0, -30, 120]];
const CG_A = [255, 77, 141], CG_B = [122, 92, 255];
CELLS[6] = (k, w, h, u) => {
k.fillStyle = '#0C0B12'; k.fillRect(0, 0, CW, CH);
const cols = Math.ceil(CW / CG_S), rows = Math.ceil(CH / CG_S), ox = (CW - cols * CG_S) / 2;
const lit = new Float32Array(cols * rows);
for (let s = Math.max(0.3, u - 1.6); s <= Math.min(u, 5.0); s += 1 / 90) {
const [px, py] = path(CG_KF, s), c = Math.floor((px - ox) / CG_S), r = Math.floor(py / CG_S);
if (c >= 0 && c < cols && r >= 0 && r < rows) lit[r * cols + c] = Math.max(lit[r * cols + c], Math.exp(-(u - s) / 0.45));
}
const ct = u - CG_CLICK;
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
const x = ox + c * CG_S, y = r * CG_S;
let v = lit[r * cols + c];
if (ct > 0 && ct < 1.2) {
const d = Math.hypot(x + CG_S / 2 - CG_KF[4][1], y + CG_S / 2 - CG_KF[4][2]), q = (d - ct * 360) / 22;
v = Math.max(v, 0.8 * Math.exp(-q * q) * (1 - ct / 1.2));
}
v *= fadeIn(u);
k.strokeStyle = 'rgba(255,255,255,.06)'; k.lineWidth = 1; k.strokeRect(x + 0.5, y + 0.5, CG_S, CG_S);
if (v > 0.01) {
k.fillStyle = rgb(lerpC(CG_A, CG_B, c / (cols - 1))); k.globalAlpha = 0.9 * v;
rr(k, x + 2, y + 2, CG_S - 3, CG_S - 3, 3); k.fill(); k.globalAlpha = 1;
}
}
const [cx, cy] = path(CG_KF, u);
ripple(k, CG_KF[4][1], CG_KF[4][2], ct / 0.6);
if (u > 0.3 && u < 5.0) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
};
const TP_NX = 64, TP_NZ = 32, TP_X0 = -3, TP_X1 = 3, TP_Z1 = 1.4, TP_CLICK = 3.5;
const TP_LV = Array.from({ length: 13 }, (_, i) => -0.8 + i * 0.2);
const TP_KF = [[0.3, -2.4, 0.25], [1.2, -0.9, 0.35], [2.4, 0.5, 0.65], [TP_CLICK, 0.0, 0.42], [4.4, 1.0, 0.3], [5.2, 2.8, 0.2]];
const TP_proj = (x, z, y) => { const D = 0.8 + 2.6 * z; return [CW / 2 + x * 200 / D, 20 + 150 / D - y * 60 / D]; };
CELLS[7] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#04060C'); bg.addColorStop(1, '#0A1424');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const ph = TAU * u / CYC, p = presence(u, 0.3, 1.0, 4.5, 5.2), [wx, wz] = path(TP_KF, u), ct = u - TP_CLICK;
const hf = (x, z) => 0.42 * Math.sin(1.1 * x + 2.1 * z + ph) + 0.28 * Math.sin(1.6 * x - 6.3 * z - ph) + 0.18 * Math.cos(3.1 * x + 5.1 * z + 2 * ph)
+ 1.1 * p * Math.exp(-((x - wx) ** 2 + (z - wz) ** 2) / 0.08);
const dx = (TP_X1 - TP_X0) / TP_NX, dz = TP_Z1 / TP_NZ, H = [];
for (let j = 0; j <= TP_NZ; j++) for (let i = 0; i <= TP_NX; i++) H.push(hf(TP_X0 + i * dx, j * dz));
const buckets = new Map();
const add = (key, a, b) => { let arr = buckets.get(key); if (!arr) buckets.set(key, arr = []); arr.push(a, b); };
const ringR = ct > 0 && ct < 1.6 ? ct * 1.6 : -9;
for (let j = 0; j < TP_NZ; j++) for (let i = 0; i < TP_NX; i++) {
const v0 = H[j * (TP_NX + 1) + i], v1 = H[j * (TP_NX + 1) + i + 1], v2 = H[(j + 1) * (TP_NX + 1) + i + 1], v3 = H[(j + 1) * (TP_NX + 1) + i];
const x0 = TP_X0 + i * dx, z0 = j * dz;
const lo = Math.min(v0, v1, v2, v3), hi = Math.max(v0, v1, v2, v3);
TP_LV.forEach((L, li) => {
if (L < lo || L > hi) return;
const pts = [];
const e = (va, vb, xa, za, xb, zb) => { if ((va < L) !== (vb < L)) { const t = (L - va) / (vb - va); pts.push([mix(xa, xb, t), mix(za, zb, t)]); } };
e(v0, v1, x0, z0, x0 + dx, z0); e(v1, v2, x0 + dx, z0, x0 + dx, z0 + dz); e(v2, v3, x0 + dx, z0 + dz, x0, z0 + dz); e(v3, v0, x0, z0 + dz, x0, z0);
for (let q = 0; q + 1 < pts.length; q += 2) {
const mx = (pts[q][0] + pts[q + 1][0]) / 2, mz = (pts[q][1] + pts[q + 1][1]) / 2;
const fog = Math.min(3, Math.floor(mz / TP_Z1 * 4));
const hot = ringR > 0 && Math.abs(Math.hypot(mx - TP_KF[3][1], (mz - TP_KF[3][2]) * 2) - ringR) < 0.14 ? 1 : 0;
add(li * 10 + fog * 2 + hot, TP_proj(pts[q][0], pts[q][1], L), TP_proj(pts[q + 1][0], pts[q + 1][1], L));
}
});
}
k.lineCap = 'round';
const ringFade = 1 - clamp(ct / 1.6);
for (const [key, arr] of buckets) {
const li = Math.floor(key / 10), fog = Math.floor((key % 10) / 2), hot = key % 2;
const t = li / (TP_LV.length - 1), col = hot ? lerpC(lerpC([40, 120, 200], [150, 245, 255], t), [255, 255, 255], ringFade) : lerpC([40, 120, 200], [150, 245, 255], t);
const a = (0.95 - fog * 0.22) * (hot ? 1 : 0.55 + 0.45 * t);
k.beginPath();
for (let q = 0; q < arr.length; q += 2) { k.moveTo(arr[q][0], arr[q][1]); k.lineTo(arr[q + 1][0], arr[q + 1][1]); }
k.strokeStyle = rgb(col); k.globalAlpha = a * 0.25; k.lineWidth = 3.5; k.stroke();
k.globalAlpha = a; k.lineWidth = hot ? 1.6 : 1.1; k.stroke();
}
k.globalAlpha = 1;
const [sx, sy] = TP_proj(wx, wz, hf(wx, wz));
if (u > 0.3 && u < 5.2) cursor(k, sx, sy, Math.abs(ct) < 0.1 ? 1 : 0);
};
const SW_COLS = 28, SW_ROWS = 11;
CELLS[8] = (k, w, h, u) => {
k.fillStyle = '#100E1A'; k.fillRect(0, 0, CW, CH);
const ph = TAU * u / CYC;
for (let r = 0; r < SW_ROWS; r++) for (let c = 0; c < SW_COLS; c++) {
const i = r * SW_COLS + c, x = (c + 0.5) * CW / SW_COLS, y = (r + 0.5) * CH / SW_ROWS;
const w1 = Math.sin(0.024 * x + 0.03 * y - 2 * ph), w2 = Math.sin(-0.012 * x + 0.02 * y - ph);
const v = Math.pow((w1 + 1) / 2, 2.2) * (0.55 + 0.45 * (w2 + 1) / 2);
const s = 2.5 + 8.5 * v, type = Math.floor(hash(i * 2.7) * 3);
const bright = lerpC([255, 190, 92], [255, 92, 138], x / CW);
k.fillStyle = rgb(lerpC([70, 60, 140], bright, v)); k.globalAlpha = 0.18 + 0.82 * v;
k.save(); k.translate(x, y); k.rotate(v * Math.PI / 2 + hash(i) * 0.6);
k.beginPath();
if (type === 0) k.arc(0, 0, s / 2, 0, TAU);
else if (type === 1) { k.moveTo(0, -s * 0.6); k.lineTo(s * 0.52, s * 0.3); k.lineTo(-s * 0.52, s * 0.3); k.closePath(); }
else k.rect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
k.fill(); k.restore();
}
k.globalAlpha = 1;
};
const GA_CW = 7, GA_CH = 12, GA_COLS = 77, GA_ROWS = 17, GA_RAMP = ' .`-:;=+*#%@', GA_SCR = '#$%&*+=?@<>/\\|01';
const GA_B = [
{ ax: 190, fx: 1, px: 0.0, ay: 50, fy: 2, py: 0.6, r: 120, c: [255, 138, 61] },
{ ax: 160, fx: 2, px: 2.1, ay: 45, fy: 1, py: 2.4, r: 105, c: [240, 70, 170] },
{ ax: 200, fx: 1, px: 4.0, ay: 55, fy: 3, py: 1.2, r: 95, c: [60, 200, 255] }];
const GA_KF = [[0.4, -30, 140], [1.4, 150, 90], [2.6, 330, 120], [3.6, 420, 70], [4.5, 260, 100], [5.2, 600, 150]];
CELLS[9] = (k, w, h, u) => {
k.fillStyle = '#07070B'; k.fillRect(0, 0, CW, CH);
const ph = TAU * u / CYC, [cx, cy] = path(GA_KF, u), p = presence(u, 0.4, 1.0, 4.5, 5.2);
const bs = GA_B.map(b => [CW / 2 + b.ax * Math.sin(b.fx * ph + b.px), CH / 2 + b.ay * Math.sin(b.fy * ph + b.py)]);
k.font = `600 11px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
const oy = (CH - GA_ROWS * GA_CH) / 2 + GA_CH / 2, ox = (CW - GA_COLS * GA_CW) / 2 + GA_CW / 2;
for (let r = 0; r < GA_ROWS; r++) for (let c = 0; c < GA_COLS; c++) {
const x = ox + c * GA_CW, y = oy + r * GA_CH;
let I = 0, cr = 0, cg = 0, cb = 0;
GA_B.forEach((b, j) => { const dx = x - bs[j][0], dy = (y - bs[j][1]) * 1.6, wgt = Math.exp(-(dx * dx + dy * dy) / (b.r * b.r)); I += wgt; cr += b.c[0] * wgt; cg += b.c[1] * wgt; cb += b.c[2] * wgt; });
const col = I > 0 ? [cr / I, cg / I, cb / I] : [0, 0, 0];
I = clamp(I * 0.95 + 0.04 * Math.sin(c * 0.7 + r * 1.3 + ph));
let ch = GA_RAMP[Math.min(GA_RAMP.length - 1, Math.floor(I * GA_RAMP.length))];
let fc = col, a = 0.25 + 0.75 * I;
const d = Math.hypot(x - cx, y - cy), near = p * Math.exp(-(d / 55) * (d / 55));
if (near > 0.2) { ch = GA_SCR[Math.floor(hash(r * 97 + c * 13 + Math.floor(u * 15) * 0.71) * GA_SCR.length)]; fc = lerpC(col, [255, 255, 255], near); a = mix(a, 1, near); }
if (ch === ' ') continue;
k.globalAlpha = a; k.fillStyle = rgb(fc.map(Math.round)); k.fillText(ch, x, y);
}
k.globalAlpha = 1;
if (u > 0.4 && u < 5.2) cursor(k, cx, cy);
};
const DI_W = 135, DI_H = 52, DI_S = 4;
const DI_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DI_PAL = [[20, 18, 48], [96, 58, 170], [244, 112, 102], [255, 226, 180]];
const DI_KF = [[0.5, -30, 150], [1.5, 160, 60], [2.6, 330, 150], [3.6, 460, 80], [4.6, 300, 120], [5.3, 600, 40]];
let DI_C = null, DI_IMG = null;
CELLS[10] = (k, w, h, u) => {
if (!DI_C) { DI_C = document.createElement('canvas'); DI_C.width = DI_W; DI_C.height = DI_H; DI_IMG = DI_C.getContext('2d').createImageData(DI_W, DI_H); }
const ph = TAU * u / CYC, d = DI_IMG.data;
const trail = [];
for (let s = Math.max(0.5, u - 1.2); s <= Math.min(u, 5.3); s += 1 / 40) { const [tx, ty] = path(DI_KF, s); trail.push([tx / DI_S, ty / DI_S, Math.exp(-(u - s) / 0.35) * presence(s, 0.5, 1.1, 4.6, 5.3)]); }
for (let y = 0; y < DI_H; y++) for (let x = 0; x < DI_W; x++) {
let v = 0.5 + 0.22 * Math.sin(x * 0.075 + y * 0.05 - 2 * ph) + 0.16 * Math.sin(y * 0.19 - x * 0.03 + ph + Math.sin(x * 0.04 + ph)) + 0.1 * Math.sin((x + y) * 0.11 + 3 * ph);
for (const [tx, ty, a] of trail) { const q = ((x - tx) ** 2 + (y - ty) ** 2) / 20; if (q < 9) v += 0.55 * a * Math.exp(-q); }
const thr = (DI_BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const lv = clamp(Math.floor(clamp(v) * 3 + thr), 0, 3), c = DI_PAL[lv], o = (y * DI_W + x) * 4;
d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
}
DI_C.getContext('2d').putImageData(DI_IMG, 0, 0);
k.save(); k.imageSmoothingEnabled = false; k.drawImage(DI_C, 0, 0, DI_W * DI_S, DI_H * DI_S); k.restore();
const [cx, cy] = path(DI_KF, u);
if (u > 0.5 && u < 5.3) cursor(k, cx, cy);
};
const BA_W = 108, BA_H = 42, BA_S = 5, BA_CLICK = 3.6;
const BA_PAL = [[30, 40, 56], [38, 120, 240], [236, 66, 56], [255, 214, 200]];
const BA_KF = [[0.4, -30, 60], [1.4, 150, 140], [2.6, 220, 60], [BA_CLICK, 300, 104], [4.6, 430, 150], [5.3, 600, 90]];
let BA_C = null, BA_IMG = null;
CELLS[11] = (k, w, h, u) => {
if (!BA_C) { BA_C = document.createElement('canvas'); BA_C.width = BA_W; BA_C.height = BA_H; BA_IMG = BA_C.getContext('2d').createImageData(BA_W, BA_H); }
const ph = TAU * u / CYC, d = BA_IMG.data, [cx, cy] = path(BA_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3);
const ct = u - BA_CLICK, whirl = ct > 0 ? 5 * Math.sin(Math.PI * clamp(ct / 1.4)) ** 2 : 0;
const mx = (cx / BA_S - BA_W / 2) / BA_H, my = (cy / BA_S - BA_H / 2) / BA_H;
const kx = (BA_KF[3][1] / BA_S - BA_W / 2) / BA_H, ky = (BA_KF[3][2] / BA_S - BA_H / 2) / BA_H;
for (let y = 0; y < BA_H; y++) for (let x = 0; x < BA_W; x++) {
let nx = (x - BA_W / 2) / BA_H, ny = (y - BA_H / 2) / BA_H;
const r = Math.hypot(nx, ny), dm = (nx - mx) ** 2 + (ny - my) ** 2, dk = (nx - kx) ** 2 + (ny - ky) ** 2;
const a = 2.4 * Math.exp(-1.4 * r) + ph + p * 1.8 * Math.exp(-dm / 0.05) + whirl * Math.exp(-dk / 0.06);
const ca = Math.cos(a), sa = Math.sin(a), qx = nx * ca - ny * sa, qy = nx * sa + ny * ca;
const wx = qx + 0.35 * Math.sin(qy * 4.0 + ph), wy = qy + 0.35 * Math.sin(qx * 3.0 - ph);
const v = Math.sin(wx * 5.0 + Math.sin(wy * 4.0) * 1.5) + Math.sin(wy * 6.0 + Math.sin(wx * 3.0) * 1.2);
const lv = v < -0.7 ? 0 : v < 0.35 ? 1 : v < 1.25 ? 2 : 3, c = BA_PAL[lv], o = (y * BA_W + x) * 4;
d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
}
BA_C.getContext('2d').putImageData(BA_IMG, 0, 0);
k.save(); k.imageSmoothingEnabled = false; k.drawImage(BA_C, 0, 0, BA_W * BA_S, BA_H * BA_S); k.restore();
ripple(k, BA_KF[3][1], BA_KF[3][2], ct / 0.6);
if (u > 0.4 && u < 5.3) cursor(k, cx, cy, Math.abs(ct) < 0.1 ? 1 : 0);
};
const GB_N = 18, GB_A = [255, 92, 138], GB_M = [123, 92, 255], GB_B = [46, 196, 255];
const GB_KF = [[0.3, 270, 30], [1.0, 120, 80], [2.4, 420, 110], [3.6, 200, 70], [4.6, 330, 120], [5.3, 270, 30]];
CELLS[12] = (k, w, h, u) => {
k.fillStyle = '#0B0A14'; k.fillRect(0, 0, CW, CH);
const ph = TAU * u / CYC, [lx, ly] = path(GB_KF, u), p = presence(u, 0.3, 1.0, 4.6, 5.3);
const sw = CW / GB_N;
for (let i = 0; i < GB_N; i++) {
const x = (i + 0.5) * sw, t = i / (GB_N - 1);
const base = t < 0.5 ? lerpC(GB_A, GB_M, t * 2) : lerpC(GB_M, GB_B, t * 2 - 1);
const th = 0.35 * Math.sin(ph + i * 0.4) + p * 0.9 * Math.tanh((lx - x) / 120);
const vis = sw * (0.2 + 0.8 * Math.abs(Math.cos(th))), lit = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(th) * Math.sign(lx - x || 1)) * (0.5 + 0.5 * p);
const near = Math.exp(-(((x - lx) / 150) ** 2)) * (0.5 + 0.5 * p);
const g = k.createLinearGradient(x - vis / 2, 0, x + vis / 2, 0);
const c0 = lerpC([12, 10, 22], base, 0.35 + 0.35 * lit), c1 = lerpC(base, [255, 255, 255], 0.35 * near);
if (th > 0) { g.addColorStop(0, rgb(c0)); g.addColorStop(1, rgb(c1)); } else { g.addColorStop(0, rgb(c1)); g.addColorStop(1, rgb(c0)); }
const vg = k.createLinearGradient(0, 0, 0, CH);
k.fillStyle = g; k.fillRect(x - vis / 2, 0, vis, CH);
vg.addColorStop(0, 'rgba(0,0,0,.35)'); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
k.fillStyle = vg; k.fillRect(x - vis / 2, 0, vis, CH);
}
k.save(); k.globalCompositeOperation = 'lighter';
const sp = k.createRadialGradient(lx, ly, 0, lx, ly, 170);
sp.addColorStop(0, `rgba(255,255,255,${0.32 * (0.5 + 0.5 * p)})`); sp.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sp; k.fillRect(0, 0, CW, CH); k.restore();
if (u > 0.3 && u < 5.3 && p > 0.05) cursor(k, lx, ly);
};
const HS_HOR = 76, HS_N = 14, HS_LANES = [[1.0, 1], [2.3, 1], [-1.0, -1], [-2.3, -1]];
const HS_S = u => inOut3(seg(u, 2.4, 4.2));
CELLS[13] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#04030A'); bg.addColorStop(0.37, '#120B22'); bg.addColorStop(1, '#05040A');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const ph = TAU * u / CYC, P = 3 * u / CYC + 2 * HS_S(u);
const spd = (3 / CYC + 2 * (HS_S(u + 0.01) - HS_S(u - 0.01)) / 0.02) / (3 / CYC);
const warp = clamp((spd - 1) / 3), fov = 170 * (1 + 0.35 * warp);
const proj = (X, z) => [CW / 2 + (X + 0.012 * z * z * Math.sin(ph)) * fov / z, HS_HOR + 130 / z];
k.lineWidth = 1;
k.beginPath();
for (let z = 1; z <= 40; z += 0.5) { const [x, y] = proj(-3.4, z); z === 1 ? k.moveTo(x, y) : k.lineTo(x, y); }
for (let z = 40; z >= 1; z -= 0.5) { const [x, y] = proj(3.4, z); k.lineTo(x, y); }
k.closePath(); k.fillStyle = '#0B0915'; k.fill();
const hz = k.createRadialGradient(CW / 2, HS_HOR, 0, CW / 2, HS_HOR, 260);
hz.addColorStop(0, `rgba(170,90,255,${0.28 + 0.3 * warp})`); hz.addColorStop(1, 'rgba(170,90,255,0)');
k.fillStyle = hz; k.fillRect(0, 0, CW, CH);
for (const X of [-3.4, 3.4]) {
k.beginPath();
for (let z = 1; z <= 40; z += 0.5) { const [x, y] = proj(X, z); z === 1 ? k.moveTo(x, y) : k.lineTo(x, y); }
k.strokeStyle = 'rgba(150,120,255,.25)'; k.lineWidth = 4; k.stroke();
k.strokeStyle = 'rgba(190,170,255,.8)'; k.lineWidth = 1.2; k.stroke();
}
k.strokeStyle = 'rgba(255,220,160,.5)'; k.lineWidth = 1.2;
for (let j = 0; j < 20; j++) {
const z0 = 1 + 39 * ((j / 20 + P) % 1), z1 = z0 + 0.8;
const [x0, y0] = proj(0, z0), [x1, y1] = proj(0, z1);
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
}
k.save(); k.globalCompositeOperation = 'lighter'; k.lineCap = 'round';
HS_LANES.forEach(([X, dir], li) => {
for (let j = 0; j < HS_N; j++) {
const f = ((hash(li * 17 + j * 3.1) + j / HS_N + dir * P) % 1 + 1) % 1;
const z = dir > 0 ? 1.5 + 38 * f : 1.5 + 38 * (1 - f), len = (1.4 + 7 * warp) * (dir > 0 ? 1 : 1.3);
const col = dir > 0 ? lerpC([255, 50, 70], [255, 80, 200], warp) : lerpC([210, 230, 255], [120, 200, 255], warp);
const a = clamp((40 - z) / 10) * clamp((z - 1.3) / 1.5);
for (const off of [-0.18, 0.18]) {
const [x0, y0] = proj(X + off, z), [x1, y1] = proj(X + off, z + len);
k.strokeStyle = `rgba(${col},${0.3 * a})`; k.lineWidth = 16 / z + 3;
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
k.strokeStyle = `rgba(${col},${a})`; k.lineWidth = 5 / z + 1; k.stroke();
}
}
});
k.restore();
if (warp > 0.01) { k.fillStyle = `rgba(150,80,255,${0.16 * warp})`; k.fillRect(0, 0, CW, CH); }
const press = u > 2.3 && u < 4.0 ? 1 : 0;
const [cx, cy] = path([[1.6, 600, 200], [2.2, 300, 170], [4.1, 300, 170], [4.8, 600, 220]], u);
if (press) { k.strokeStyle = 'rgba(255,255,255,.35)'; k.lineWidth = 2; k.beginPath(); k.arc(cx, cy, 14, -Math.PI / 2, -Math.PI / 2 + TAU * seg(u, 2.3, 4.0)); k.stroke(); }
if (u > 1.6 && u < 4.8) cursor(k, cx, cy, press);
};
const GM_W = 92, GM_H = 58, GM_ST = 104, GM_ROWS = 5, GM_ROT = -12 * Math.PI / 180;
const GM_SPD = [2, 3, 2, 3, 2], GM_PAL = [['#FF8A5B', '#FF4D6D'], ['#5B8CFF', '#7A5CFF'], ['#32D5A4', '#11998E'], ['#FFD166', '#F4A261'], ['#E0E0E8', '#A0A4B8'], ['#C77DFF', '#7B2CBF']];
const GM_KF = [[0.4, -30, 160], [1.2, 140, 120], [2.4, 400, 90], [3.6, 220, 130], [4.6, 330, 80], [5.3, 600, 40]];
CELLS[14] = (k, w, h, u) => {
k.fillStyle = '#121218'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(GM_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3);
const cr = Math.cos(-GM_ROT), sr = Math.sin(-GM_ROT);
const lx = (cx - CW / 2) * cr - (cy - CH / 2) * sr, ly = (cx - CW / 2) * sr + (cy - CH / 2) * cr;
k.save(); k.translate(CW / 2, CH / 2); k.rotate(GM_ROT);
for (let r = 0; r < GM_ROWS; r++) {
const y = (r - (GM_ROWS - 1) / 2) * (GM_H + 14) - GM_H / 2;
const dir = r % 2 ? 1 : -1, off = dir * GM_SPD[r] * GM_ST * u / CYC + p * (cx - CW / 2) * (0.12 + 0.07 * r);
const j0 = Math.floor((-420 - off) / GM_ST), j1 = Math.ceil((420 - off) / GM_ST);
for (let j = j0; j <= j1; j++) {
const x = j * GM_ST + off - GM_W / 2, pal = GM_PAL[(r * 2 + ((j % GM_SPD[r]) + GM_SPD[r]) % GM_SPD[r]) % GM_PAL.length];
const hov = p * clamp(1 - Math.hypot((lx - (x + GM_W / 2)) / 60, (ly - (y + GM_H / 2)) / 40));
const s = 1 + 0.08 * hov;
k.save(); k.translate(x + GM_W / 2, y + GM_H / 2); k.scale(s, s);
const g = k.createLinearGradient(-GM_W / 2, -GM_H / 2, GM_W / 2, GM_H / 2); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
k.globalAlpha = 0.55 + 0.45 * hov; k.fillStyle = g; rr(k, -GM_W / 2, -GM_H / 2, GM_W, GM_H, 9); k.fill();
k.globalAlpha = 0.85; k.fillStyle = 'rgba(255,255,255,.75)';
k.beginPath(); k.arc(-GM_W / 2 + 18, -GM_H / 2 + 18, 8, 0, TAU); k.fill();
rr(k, -GM_W / 2 + 12, GM_H / 2 - 22, 50, 5, 2.5); k.fill(); rr(k, -GM_W / 2 + 12, GM_H / 2 - 13, 32, 5, 2.5); k.fill();
if (hov > 0.02) { k.globalAlpha = hov; k.strokeStyle = '#FFFFFF'; k.lineWidth = 2; rr(k, -GM_W / 2, -GM_H / 2, GM_W, GM_H, 9); k.stroke(); }
k.restore();
}
}
k.restore(); k.globalAlpha = 1;
const v = k.createLinearGradient(0, 0, CW, 0);
v.addColorStop(0, 'rgba(18,18,24,.9)'); v.addColorStop(0.12, 'rgba(18,18,24,0)'); v.addColorStop(0.88, 'rgba(18,18,24,0)'); v.addColorStop(1, 'rgba(18,18,24,.9)');
k.fillStyle = v; k.fillRect(0, 0, CW, CH);
if (u > 0.4 && u < 5.3) cursor(k, cx, cy);
};
const CU_COLS = 12, CU_ROWS = 4, CU_S = 24, CU_GAP = 44, CU_CLICK = 3.2;
const CU_KF = [[0.4, -30, 60], [1.2, 150, 70], [2.2, 300, 150], [CU_CLICK, 330, 100], [4.0, 440, 60], [4.6, 470, 140], [5.3, 580, 150]];
const CU_V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const CU_F = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]];
const CU_L = [-0.447, -0.744, -0.496];
const CU_A = [46, 196, 182], CU_B = [122, 92, 255];
CELLS[15] = (k, w, h, u) => {
k.fillStyle = '#0E1016'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(CU_KF, u), p = presence(u, 0.4, 1.0, 4.6, 5.3), R = (u - CU_CLICK) * 300;
const x0 = (CW - (CU_COLS - 1) * CU_GAP) / 2, y0 = (CH - (CU_ROWS - 1) * CU_GAP) / 2, hs = CU_S / 2;
k.lineJoin = 'round'; k.lineWidth = 1;
for (let r = 0; r < CU_ROWS; r++) for (let c = 0; c < CU_COLS; c++) {
const X = x0 + c * CU_GAP, Y = y0 + r * CU_GAP, dx = cx - X, dy = cy - Y;
const wt = p * Math.exp(-((dx * dx + dy * dy) / 6400));
const dc = Math.hypot(X - CU_KF[3][1], Y - CU_KF[3][2]);
const spin = u > CU_CLICK ? Math.PI / 2 * inOut3(clamp((R - dc) / 70)) : 0;
const ry = 0.62 - wt * 1.1 * clamp(dx / 60, -1, 1) + spin, rx = 0.5 + wt * 1.1 * clamp(dy / 60, -1, 1);
const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
const P = CU_V.map(([a, b, z]) => { const x1 = a * cY + z * sY, z1 = -a * sY + z * cY; return [x1, b * cX - z1 * sX, b * sX + z1 * cX]; });
const base = lerpC(CU_A, CU_B, c / (CU_COLS - 1)), glow = 1 + 0.5 * wt;
for (const f of CU_F) {
const n = [0, 1, 2].map(i => (P[f[0]][i] + P[f[2]][i]) / 2);
if (n[2] >= 0) continue;
const sh = 0.32 + 0.68 * Math.max(0, n[0] * CU_L[0] + n[1] * CU_L[1] + n[2] * CU_L[2]);
k.fillStyle = rgb(base.map(v => Math.min(255, Math.round(v * sh * glow))));
k.beginPath();
f.forEach((i, j) => { const x = X + P[i][0] * hs, y = Y + P[i][1] * hs; if (j) k.lineTo(x, y); else k.moveTo(x, y); });
k.closePath(); k.fill(); k.strokeStyle = 'rgba(255,255,255,.16)'; k.stroke();
}
}
ripple(k, CU_KF[3][1], CU_KF[3][2], (u - CU_CLICK) / 0.6);
if (u > 0.4 && u < 5.3) cursor(k, cx, cy, Math.abs(u - CU_CLICK) < 0.1 ? 1 : 0);
};
const RB_N = 36, RB_FPS = 60, RB_SUB = 2, RB_OFF = 9;
const RB_SET = [{ s: 0.42, d: 0.3, c: '255,77,141', w: 10 }, { s: 0.32, d: 0.3, c: '255,179,71', w: 8 }, { s: 0.24, d: 0.3, c: '79,209,255', w: 7 }, { s: 0.18, d: 0.3, c: '155,123,255', w: 6 }];
const RB_cur = t => { const s = clamp((t - 0.4) / 4.9); return [-40 + 620 * s + 40 * Math.sin(TAU * 2 * s), 104 + 62 * Math.sin(TAU * 1.5 * s + 0.4)]; };
let RB_FRAMES = null;
function RB_bake() {
const n = Math.ceil(CYC * RB_FPS) + 1, dt = 1 / (RB_FPS * RB_SUB), [x0, y0] = RB_cur(0);
const P = RB_SET.map(() => Array.from({ length: RB_N }, () => [x0, y0, 0, 0]));
const frames = [];
for (let f = 0; f < n; f++) {
frames.push(P.map(rib => Float32Array.from(rib.flatMap(q => [q[0], q[1]]))));
for (let s = 0; s < RB_SUB; s++) {
const [cx, cy] = RB_cur((f * RB_SUB + s + 1) * dt);
RB_SET.forEach((o, ri) => {
const rib = P[ri], ang = (f * RB_SUB + s) * dt * 5 + ri * Math.PI / 2;
rib[0][0] = cx + RB_OFF * Math.cos(ang); rib[0][1] = cy + RB_OFF * Math.sin(ang);
for (let j = 1; j < RB_N; j++) {
const q = rib[j], pr = rib[j - 1];
q[2] = q[2] * o.d + (pr[0] - q[0]) * o.s; q[3] = q[3] * o.d + (pr[1] - q[1]) * o.s;
q[0] += q[2]; q[1] += q[3];
}
});
}
}
RB_FRAMES = frames;
}
CELLS[16] = (k, w, h, u) => {
if (!RB_FRAMES) RB_bake();
k.fillStyle = '#0B0A12'; k.fillRect(0, 0, CW, CH);
txt(k, 'MOVE · 跟手', CW / 2, CH / 2 + 6, `600 16px ${MONO}`, 'rgba(255,255,255,.14)', 'center');
const fr = RB_FRAMES[Math.min(RB_FRAMES.length - 1, Math.floor(u * RB_FPS))], a = fadeIn(u);
k.save(); k.globalCompositeOperation = 'lighter'; k.lineCap = 'round'; k.lineJoin = 'round';
for (let ri = RB_SET.length - 1; ri >= 0; ri--) {
const o = RB_SET[ri], q = fr[ri];
for (let pass = 0; pass < 2; pass++) {
for (let j = 1; j < RB_N; j++) {
const f = 1 - j / RB_N;
k.strokeStyle = `rgba(${o.c},${a * (pass ? 0.9 * f : 0.18 * f)})`;
k.lineWidth = (pass ? 1 : 2.6) * (1 + (o.w - 1) * f);
k.beginPath(); k.moveTo(q[j * 2 - 2], q[j * 2 - 1]); k.lineTo(q[j * 2], q[j * 2 + 1]); k.stroke();
}
}
}
k.restore();
const [cx, cy] = RB_cur(u);
if (u > 0.4 && u < 5.3) cursor(k, cx, cy);
};
const TC_T = [
{ x: 40, y: 24, w: 92, h: 30, a: 1.0, b: 1.8 },
{ x: 40, y: 120, w: 150, h: 44, a: 2.3, b: 3.4 },
{ x: 300, y: 36, w: 200, h: 136, a: 3.9, b: 4.7 },
];
const TC_KF = [[0.4, 260, -24], [1.0, 86, 39], [1.8, 92, 41], [2.3, 115, 142], [3.4, 120, 140], [3.9, 400, 104], [4.7, 410, 112], [5.3, 590, 160]];
const TC_CLICK = 2.9, TC_LEAD = 0.12, TC_REL = 0.3;
const TC_spring = t => (t <= 0 ? 0 : 1 - Math.exp(-9 * t) * Math.cos(13 * t));
CELLS[17] = (k, w, h, u) => {
k.fillStyle = '#0F1117'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(TC_KF, u);
let tg = null, e = 0;
for (const t of TC_T) if (u >= t.a - TC_LEAD && u < t.b + TC_REL) { tg = t; e = u < t.b ? TC_spring(u - t.a + TC_LEAD) : (1 - out3((u - t.b) / TC_REL)) * TC_spring(t.b - t.a + TC_LEAD); }
const cp = Math.sin(Math.PI * seg(u, TC_CLICK, TC_CLICK + 0.25)) * (u > TC_CLICK ? 1 : 0);
const hv = t => (t === tg ? clamp(e) : 0);
let t = TC_T[0];
k.fillStyle = `rgba(255,255,255,${0.06 + 0.08 * hv(t)})`; rr(k, t.x, t.y, t.w, t.h, 15); k.fill();
txt(k, '产品介绍', t.x + t.w / 2, t.y + 20, `500 13px ${SANS}`, 'rgba(255,255,255,.85)', 'center');
txt(k, '定价', 162, 44, `500 13px ${SANS}`, 'rgba(255,255,255,.5)'); txt(k, '文档', 210, 44, `500 13px ${SANS}`, 'rgba(255,255,255,.5)');
txt(k, '对准，再出手', 40, 100, `700 24px ${SANS}`, '#FFFFFF');
t = TC_T[1];
k.save(); k.translate(t.x + t.w / 2, t.y + t.h / 2); k.scale(1 - 0.05 * cp, 1 - 0.05 * cp);
const bg = k.createLinearGradient(-t.w / 2, 0, t.w / 2, 0); bg.addColorStop(0, '#7A5CFF'); bg.addColorStop(1, '#4F8BFF');
k.fillStyle = bg; k.globalAlpha = 0.85 + 0.15 * hv(t); rr(k, -t.w / 2, -t.h / 2, t.w, t.h, 12); k.fill(); k.globalAlpha = 1;
txt(k, '立即开始 →', 0, 5, `600 15px ${SANS}`, '#FFFFFF', 'center'); k.restore();
t = TC_T[2];
k.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * hv(t)})`; rr(k, t.x, t.y, t.w, t.h, 14); k.fill();
const ig = k.createLinearGradient(t.x, t.y, t.x + t.w, t.y + 72); ig.addColorStop(0, '#FF8A5B'); ig.addColorStop(1, '#C04CFD');
k.fillStyle = ig; rr(k, t.x + 10, t.y + 10, t.w - 20, 70, 9); k.fill();
k.fillStyle = 'rgba(255,255,255,.75)'; rr(k, t.x + 12, t.y + 94, 120, 8, 4); k.fill();
k.fillStyle = 'rgba(255,255,255,.35)'; rr(k, t.x + 12, t.y + 110, 160, 6, 3); k.fill(); rr(k, t.x + 12, t.y + 122, 96, 6, 3); k.fill();
if (!(u > 0.4 && u < 5.3)) return;
const rot = u * 2.2, pad = 6 - 4 * (tg === TC_T[1] ? cp : 0);
const rc = tg && [[tg.x - pad, tg.y - pad], [tg.x + tg.w + pad, tg.y - pad], [tg.x + tg.w + pad, tg.y + tg.h + pad], [tg.x - pad, tg.y + tg.h + pad]];
k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.5; k.lineCap = 'square';
for (let i = 0; i < 4; i++) {
const pf = rot - 3 * Math.PI / 4 + i * Math.PI / 2, pl = -3 * Math.PI / 4 + i * Math.PI / 2;
const ph = pf + wrapA(pl - pf) * clamp(e), fx = cx + 14 * Math.cos(pf), fy = cy + 14 * Math.sin(pf);
const x = rc ? mix(fx, rc[i][0], e) : fx, y = rc ? mix(fy, rc[i][1], e) : fy;
k.beginPath();
k.moveTo(x + 9 * Math.cos(ph + Math.PI * 3 / 4), y + 9 * Math.sin(ph + Math.PI * 3 / 4));
k.lineTo(x, y); k.lineTo(x + 9 * Math.cos(ph - Math.PI * 3 / 4), y + 9 * Math.sin(ph - Math.PI * 3 / 4)); k.stroke();
}
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(cx, cy, 3, 0, TAU); k.fill();
};
const DG_COLS = 7, DG_ROWS = 3, DG_S = 44, DG_DX = 72, DG_Y = [44, 104, 164], DG_R = 90, DG_PUSH = 28;
const DG_KF = [[0.4, -30, 44], [1.5, 300, 46], [2.0, 500, 62], [2.6, 420, 104], [3.4, 120, 102], [3.9, 60, 150], [4.5, 300, 166], [5.0, 590, 172]];
const DG_COL = ['#FF6B5A', '#FFB020', '#2EC4B6', '#4F8BFF', '#7A5CFF', '#FF4D8D', '#1F2430'];
CELLS[18] = (k, w, h, u) => {
k.fillStyle = '#F3F1EC'; k.fillRect(0, 0, CW, CH);
const x0 = (CW - (DG_COLS - 1) * DG_DX) / 2;
for (let r = 0; r < DG_ROWS; r++) for (let c = 0; c < DG_COLS; c++) {
const X = x0 + c * DG_DX, Y = DG_Y[r];
let ox = 0, oy = 0, sw = 0;
for (let i = 0; i <= 10; i++) {
const s = u - i * 0.03, wt = Math.exp(-i * 0.03 / 0.12);
sw += wt;
if (s < 0.4 || s > 5.0) continue;
const [px, py] = path(DG_KF, s), dx = X - px, dy = Y - py, d = Math.hypot(dx, dy);
if (d < DG_R && d > 0.01) { const f = DG_PUSH * (1 - d / DG_R) ** 2; ox += wt * dx / d * f; oy += wt * dy / d * f; }
}
ox /= sw; oy /= sw;
const sc = 1 - 0.08 * clamp(Math.hypot(ox, oy) / DG_PUSH), i = r * DG_COLS + c;
k.save(); k.translate(X + ox, Y + oy); k.scale(sc, sc);
k.fillStyle = 'rgba(0,0,0,.08)'; rr(k, -DG_S / 2, -DG_S / 2 + 3, DG_S, DG_S, 12); k.fill();
k.fillStyle = DG_COL[(i * 3) % DG_COL.length]; rr(k, -DG_S / 2, -DG_S / 2, DG_S, DG_S, 12); k.fill();
k.fillStyle = 'rgba(255,255,255,.92)'; k.beginPath();
if (i % 3 === 0) k.arc(0, 0, 8, 0, TAU);
else if (i % 3 === 1) rr(k, -7, -7, 14, 14, 3);
else { k.moveTo(0, -9); k.lineTo(8.5, 7); k.lineTo(-8.5, 7); k.closePath(); }
k.fill(); k.restore();
}
const [cx, cy] = path(DG_KF, u);
if (u > 0.4 && u < 5.0) cursor(k, cx, cy);
};
const HT_S = 8, HT_MAX = 4.6, HT_SIG = 46, HT_CLICK = 4.0;
const HT_KF = [[0.4, -30, 150], [1.4, 130, 120], [2.2, 250, 70], [3.0, 380, 130], [3.6, 300, 100], [HT_CLICK, 270, 104], [4.6, 330, 150], [5.2, 590, 190]];
function HT_img(x, y) {
const r1 = 120 + 16 * Math.sin(x * 0.013 + 1) + 9 * Math.sin(x * 0.037), r2 = 150 + 12 * Math.sin(x * 0.019 + 3) + 7 * Math.sin(x * 0.05);
const r3 = 180 + 8 * Math.sin(x * 0.027 + 5);
let c;
if (y > r3) c = [44, 30, 70]; else if (y > r2) c = [92, 52, 112]; else if (y > r1) c = [150, 74, 128];
else if (Math.hypot(x - 360, y - 86) < 32) c = [255, 226, 150];
else { const t = clamp(y / 130); c = lerpC([48, 40, 120], [255, 142, 92], t); }
return [c[0], c[1], c[2], (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255];
}
let HT_DOTS = null;
CELLS[19] = (k, w, h, u) => {
const cols = Math.ceil(CW / HT_S), rows = Math.ceil(CH / HT_S);
if (!HT_DOTS) { HT_DOTS = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) HT_DOTS.push(HT_img(c * HT_S + HT_S / 2, r * HT_S + HT_S / 2)); }
k.fillStyle = '#0D0C12'; k.fillRect(0, 0, CW, CH);
const rv = new Float32Array(cols * rows), reach = Math.ceil(3 * HT_SIG / HT_S);
for (let s = Math.max(0.4, u - 2.5); s <= Math.min(u, 5.2); s += 1 / 40) {
const [px, py] = path(HT_KF, s), pc = Math.floor(px / HT_S), pr = Math.floor(py / HT_S), dec = Math.exp(-(u - s) / 0.9);
for (let r = Math.max(0, pr - reach); r <= Math.min(rows - 1, pr + reach); r++) for (let c = Math.max(0, pc - reach); c <= Math.min(cols - 1, pc + reach); c++) {
const dx = c * HT_S + HT_S / 2 - px, dy = r * HT_S + HT_S / 2 - py, v = Math.exp(-(dx * dx + dy * dy) / (HT_SIG * HT_SIG)) * dec;
if (v > rv[r * cols + c]) rv[r * cols + c] = v;
}
}
const R = (u - HT_CLICK) * 420, fi = fadeIn(u);
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
const x = c * HT_S + HT_S / 2, y = r * HT_S + HT_S / 2, im = HT_DOTS[r * cols + c];
let v = rv[r * cols + c];
if (R > 0) v = Math.max(v, clamp((R - Math.hypot(x - HT_KF[5][1], y - HT_KF[5][2])) / 60));
v *= fi;
const rad = mix(1, HT_MAX * (0.35 + 0.65 * im[3]), v);
k.fillStyle = rgb(lerpC([58, 56, 66], im, v));
k.beginPath(); k.arc(x, y, rad, 0, TAU); k.fill();
}
const [cx, cy] = path(HT_KF, u);
ripple(k, HT_KF[5][1], HT_KF[5][2], (u - HT_CLICK) / 0.6);
if (u > 0.4 && u < 5.2) cursor(k, cx, cy, Math.abs(u - HT_CLICK) < 0.1 ? 1 : 0);
};
const PS_X = 120, PS_Y = 29, PS_W = 300, PS_H = 150, PS_C = 15, PS_V = 260, PS_EDGE = 18;
const PS_IN = [1.0, 120, 100], PS_OUT = [3.4, 420, 179];
const PS_KF = [[0.3, -30, 104], [PS_IN[0], PS_IN[1], PS_IN[2]], [1.8, 250, 80], [2.6, 340, 128], [PS_OUT[0], PS_OUT[1], PS_OUT[2]], [4.0, 570, 204]];
let PS_A = null, PS_B = null;
function PS_paint(night) {
const c = document.createElement('canvas'); c.width = PS_W; c.height = PS_H;
const g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, PS_H);
if (night) { sky.addColorStop(0, '#1B1446'); sky.addColorStop(1, '#4A2C7A'); } else { sky.addColorStop(0, '#7CC8FF'); sky.addColorStop(1, '#DDF2FF'); }
g.fillStyle = sky; g.fillRect(0, 0, PS_W, PS_H);
if (night) {
for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * hash(i + 40)})`; g.fillRect(hash(i) * PS_W, hash(i + 90) * 90, 2, 2); }
g.fillStyle = '#F4EFD8'; g.beginPath(); g.arc(230, 44, 20, 0, TAU); g.fill();
g.fillStyle = '#1B1446'; g.beginPath(); g.arc(240, 38, 17, 0, TAU); g.fill();
} else { g.fillStyle = '#FFD45A'; g.beginPath(); g.arc(230, 44, 22, 0, TAU); g.fill(); }
g.fillStyle = night ? '#2A1D52' : '#5BBE7A'; g.beginPath(); g.moveTo(0, PS_H);
for (let x = 0; x <= PS_W; x += 10) g.lineTo(x, 112 + 12 * Math.sin(x * 0.03));
g.lineTo(PS_W, PS_H); g.closePath(); g.fill();
g.font = `800 34px ${SANS}`; g.textBaseline = 'alphabetic'; g.fillStyle = night ? '#FFFFFF' : '#0F3B5C'; g.fillText(night ? 'NIGHT' : 'DAY', 22, 66);
return c;
}
CELLS[20] = (k, w, h, u) => {
if (!PS_A) { PS_A = PS_paint(false); PS_B = PS_paint(true); }
k.fillStyle = '#EDEAF3'; k.fillRect(0, 0, CW, CH);
const hov = presence(u, PS_IN[0] - 0.1, PS_IN[0] + 0.2, PS_OUT[0] - 0.1, PS_OUT[0] + 0.2);
k.fillStyle = `rgba(40,20,90,${0.10 + 0.12 * hov})`; rr(k, PS_X, PS_Y + 4 + 4 * hov, PS_W, PS_H, 14); k.fill();
k.save(); rr(k, PS_X, PS_Y, PS_W, PS_H, 14); k.clip();
const R1 = (u - PS_IN[0]) * PS_V, R2 = (u - PS_OUT[0]) * PS_V;
for (let r = 0; r < PS_H / PS_C; r++) for (let c = 0; c < PS_W / PS_C; c++) {
const x = PS_X + c * PS_C, y = PS_Y + r * PS_C, jit = 14 * hash(r * 37 + c * 11 + 5);
const d1 = Math.hypot(x + PS_C / 2 - PS_IN[1], y + PS_C / 2 - PS_IN[2]) + jit, d2 = Math.hypot(x + PS_C / 2 - PS_OUT[1], y + PS_C / 2 - PS_OUT[2]) + jit;
const onB = R1 > d1 && !(R2 > d2);
k.drawImage(onB ? PS_B : PS_A, c * PS_C, r * PS_C, PS_C, PS_C, x, y, PS_C, PS_C);
const fr = R2 > 0 ? R2 - d2 : R1 - d1;
if (fr > 0 && fr < PS_EDGE) { k.fillStyle = `rgba(122,92,255,${0.85 * (1 - fr / PS_EDGE)})`; k.fillRect(x, y, PS_C, PS_C); }
}
k.restore();
const [cx, cy] = path(PS_KF, u);
if (u > 0.3 && u < 4.0) cursor(k, cx, cy);
};
const EB_X = 129.5, EB_Y = 42, EB_W = 280, EB_H = 124, EB_R = 18, EB_STEP = 4;
const EB_A = 3, EB_NEAR = 8, EB_FALL = 70;
const EB_WAVES = [[7, 9, 0.5], [13, -17, 0.35], [23, 31, 0.25], [41, -47, 0.18], [67, 59, 0.12]];
const EB_KF = [[0.5, 570, 196], [1.4, 430, 176], [2.3, 330, 34], [3.2, 150, 96], [4.1, 250, 170], [5.0, -30, 196]];
const EB_PTS = (() => {
const a = EB_W - 2 * EB_R, b = EB_H - 2 * EB_R, q = TAU * EB_R / 4, P = 2 * a + 2 * b + 4 * q;
const L = [[EB_X + EB_R, EB_Y, 1, 0], [EB_X + EB_W, EB_Y + EB_R, 0, 1], [EB_X + EB_W - EB_R, EB_Y + EB_H, -1, 0], [EB_X, EB_Y + EB_H - EB_R, 0, -1]];
const C = [[EB_X + EB_W - EB_R, EB_Y + EB_R], [EB_X + EB_W - EB_R, EB_Y + EB_H - EB_R], [EB_X + EB_R, EB_Y + EB_H - EB_R], [EB_X + EB_R, EB_Y + EB_R]];
const n = Math.round(P / EB_STEP), out = [];
for (let i = 0; i < n; i++) {
let s = i * P / n;
for (let j = 0; j < 4; j++) {
const len = j % 2 ? b : a;
if (s < len) { const [x, y, dx, dy] = L[j]; out.push([x + dx * s, y + dy * s, dy, -dx]); break; }
s -= len;
if (s < q || j === 3) { const g = -Math.PI / 2 + j * Math.PI / 2 + s / EB_R, c = Math.cos(g), si = Math.sin(g); out.push([C[j][0] + EB_R * c, C[j][1] + EB_R * si, c, si]); break; }
s -= q;
}
}
return out;
})();
const EB_off = (i, u, tr) => {
let v = 0;
EB_WAVES.forEach(([kk, m, wt], j) => { v += wt * Math.sin(TAU * (kk * i / EB_PTS.length + m * u / CYC) + TAU * hash(j * 7 + tr * 31 + 3)); });
return v;
};
function EB_trace(k, u, tr, amps, scale) {
k.beginPath();
EB_PTS.forEach(([x, y, nx, ny], i) => { const o = EB_off(i, u, tr) * amps[i] * scale; if (i) k.lineTo(x + nx * o, y + ny * o); else k.moveTo(x + nx * o, y + ny * o); });
k.closePath();
}
CELLS[21] = (k, w, h, u) => {
k.fillStyle = '#07080F'; k.fillRect(0, 0, CW, CH);
const on = u > EB_KF[0][0] && u < EB_KF[EB_KF.length - 1][0];
const [cx, cy] = path(EB_KF, u);
const dOut = Math.hypot(Math.max(0, EB_X - cx, cx - EB_X - EB_W), Math.max(0, EB_Y - cy, cy - EB_Y - EB_H));
const hov = on ? clamp(1 - dOut / 40) : 0, bright = 1 + 0.6 * hov;
const amps = EB_PTS.map(([x, y]) => EB_A + (on ? EB_NEAR * Math.exp(-((Math.hypot(x - cx, y - cy) / EB_FALL) ** 2)) : 0));
const g = k.createLinearGradient(0, EB_Y, 0, EB_Y + EB_H); g.addColorStop(0, '#141829'); g.addColorStop(1, '#0C0E18');
k.fillStyle = g; rr(k, EB_X, EB_Y, EB_W, EB_H, EB_R); k.fill();
txt(k, 'PRO PLAN', EB_X + 24, EB_Y + 34, `600 11px ${MONO}`, `rgba(120,215,255,${0.55 + 0.35 * hov})`);
txt(k, 'Electric', EB_X + 24, EB_Y + 72, `800 30px ${SANS}`, '#F2F6FF');
txt(k, 'hover to charge the border', EB_X + 24, EB_Y + 98, `400 13px ${SANS}`, 'rgba(200,210,235,0.6)');
k.lineJoin = 'round';
EB_trace(k, u, 0, amps, 1);
k.strokeStyle = `rgba(60,170,255,${0.07 * bright})`; k.lineWidth = 16; k.stroke();
k.strokeStyle = `rgba(80,200,255,${0.16 * bright})`; k.lineWidth = 7; k.stroke();
k.strokeStyle = `rgba(120,220,255,${Math.min(1, 0.7 * bright)})`; k.lineWidth = 2.4; k.stroke();
k.strokeStyle = 'rgba(240,250,255,0.95)'; k.lineWidth = 1; k.stroke();
EB_trace(k, u, 1, amps, 0.6);
k.strokeStyle = `rgba(160,190,255,${0.45 * bright})`; k.lineWidth = 1.2; k.stroke();
if (on) cursor(k, cx, cy);
};
const BC_N = 5, BC_W = 96, BC_H = 124, BC_GAP = 58, BC_ROT = 14 * Math.PI / 180, BC_PUSH = 30;
const BC_COLS = [['#FF7A59', '#FFC15E'], ['#7A5CFF', '#C77DFF'], ['#2EC4B6', '#9BF6FF'], ['#FF5D8F', '#FFB3C6'], ['#3A86FF', '#8EC5FF']];
const BC_KF = [[0.9, -20, 196], [1.5, 154, 104], [2.2, 212, 104], [2.9, 270, 100], [3.6, 328, 104], [4.3, 386, 104], [5.0, 560, 200]];
const backOut = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
CELLS[22] = (k, w, h, u) => {
k.fillStyle = '#F4F1EA'; k.fillRect(0, 0, CW, CH);
const on = u > BC_KF[0][0] && u < BC_KF[BC_KF.length - 1][0];
const [cx, cy] = path(BC_KF, u);
const out = 1 - resetK(u);
const inY = on ? clamp(1 - Math.max(0, Math.abs(cy - 104) - 50) / 30) : 0;
const hv = [...Array(BC_N)].map((_, i) => inY * Math.exp(-(((cx - (270 + (i - 2) * BC_GAP)) / 26) ** 2)));
const cards = [...Array(BC_N)].map((_, i) => {
let dx = 0;
for (let j = 0; j < BC_N; j++) if (j !== i) dx += Math.sign(i - j) * hv[j] * BC_PUSH / Math.abs(i - j);
const a = (i - 2) / 2 * BC_ROT * (1 - hv[i]);
const s = backOut(seg(u, 0.1 + 0.12 * i, 0.6 + 0.12 * i)) * out * (1 + 0.08 * hv[i]);
return { i, x: 270 + (i - 2) * BC_GAP + dx, y: 110 + Math.abs(i - 2) * 6 - 12 * hv[i], a, s, hv: hv[i] };
});
cards.sort((p, q) => (p.hv - q.hv) || (Math.abs(q.i - 2) - Math.abs(p.i - 2)));
for (const c of cards) {
if (c.s <= 0.001) continue;
k.save(); k.translate(c.x, c.y); k.rotate(c.a); k.scale(c.s, c.s);
k.fillStyle = `rgba(40,30,20,${0.12 + 0.1 * c.hv})`; rr(k, -BC_W / 2 + 2, -BC_H / 2 + 5 + 5 * c.hv, BC_W, BC_H, 12); k.fill();
k.fillStyle = '#FFFFFF'; rr(k, -BC_W / 2, -BC_H / 2, BC_W, BC_H, 12); k.fill();
const [c1, c2] = BC_COLS[c.i], g = k.createLinearGradient(0, -BC_H / 2, 0, BC_H / 2);
g.addColorStop(0, c1); g.addColorStop(1, c2);
k.save(); rr(k, -BC_W / 2 + 6, -BC_H / 2 + 6, BC_W - 12, BC_H - 12, 8); k.clip();
k.fillStyle = g; k.fillRect(-BC_W / 2, -BC_H / 2, BC_W, BC_H);
k.fillStyle = 'rgba(255,255,255,0.75)'; k.beginPath(); k.arc(18, -30, 10, 0, TAU); k.fill();
k.fillStyle = 'rgba(0,0,0,0.16)'; k.beginPath(); k.moveTo(-50, 62); k.lineTo(-14, 6); k.lineTo(8, 34); k.lineTo(26, 16); k.lineTo(50, 62); k.closePath(); k.fill();
k.restore();
k.restore();
}
if (on) cursor(k, cx, cy, 0, true);
};
const LY_AX = 270, LY_AY = -20, LY_L0 = 84, LY_HALF = 66, LY_BW = 84, LY_BH = 116;
const LY_GRAB = 1.2, LY_REL = 2.6, LY_W = 5.2, LY_DAMP = 2.2, LY_LAG = 0.06;
const LY_KF = [[0.4, 520, 210], [LY_GRAB, LY_AX, LY_AY + LY_L0 + LY_HALF], [2.5, 400, 118], [LY_REL, 400, 118], [3.2, 450, 160], [4.0, 580, 214]];
const LY_idle = u => 0.04 * Math.sin(TAU * 2 * u / CYC);
const LY_drag = (cx, cy) => [Math.atan2(cx - LY_AX, cy - LY_AY), Math.hypot(cx - LY_AX, cy - LY_AY) - LY_HALF];
CELLS[23] = (k, w, h, u) => {
k.fillStyle = '#E9EEF5'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(LY_KF, u), keep = 1 - resetK(u);
let th, L, rot;
if (u < LY_REL) {
const e = inOut3(seg(u, LY_GRAB, LY_GRAB + 0.15)), [dt, dl] = LY_drag(cx, cy);
th = mix(LY_idle(u), dt, e); L = mix(LY_L0, dl, e); rot = th;
} else {
const [tR, lR] = LY_drag(LY_KF[3][1], LY_KF[3][2]), tau = u - LY_REL;
const sw = t => t < 0 ? tR : tR * Math.exp(-LY_DAMP * t) * Math.cos(LY_W * t);
th = LY_idle(u) + sw(tau) * keep;
rot = LY_idle(u) + sw(tau - LY_LAG) * keep;
L = LY_L0 + (lR - LY_L0) * Math.exp(-6 * tau) * Math.cos(14 * tau) * keep;
}
const clipX = LY_AX + L * Math.sin(th), clipY = LY_AY + L * Math.cos(th);
const bend = (rot - th) * 40, mx = (LY_AX + clipX) / 2 + bend * Math.cos(th), my = (LY_AY + clipY) / 2 - bend * Math.sin(th);
for (const [off, col] of [[-5, '#5A3FD6'], [5, '#7A5CFF']]) {
k.strokeStyle = col; k.lineWidth = 7; k.lineCap = 'round';
k.beginPath(); k.moveTo(LY_AX + off * 2.2, LY_AY); k.quadraticCurveTo(mx + off, my, clipX + off * 0.4, clipY); k.stroke();
}
k.save(); k.translate(clipX, clipY); k.rotate(-rot);
k.fillStyle = '#9AA3B2'; rr(k, -9, -4, 18, 14, 3); k.fill();
k.fillStyle = '#C9D0DB'; rr(k, -5, -1, 10, 6, 2); k.fill();
const by = 8;
k.fillStyle = 'rgba(30,40,70,0.16)'; rr(k, -LY_BW / 2 + 3, by + 5, LY_BW, LY_BH, 10); k.fill();
k.fillStyle = '#FFFFFF'; rr(k, -LY_BW / 2, by, LY_BW, LY_BH, 10); k.fill();
k.save(); rr(k, -LY_BW / 2, by, LY_BW, LY_BH, 10); k.clip();
const g = k.createLinearGradient(-LY_BW / 2, 0, LY_BW / 2, 0); g.addColorStop(0, '#7A5CFF'); g.addColorStop(1, '#2EC4B6');
k.fillStyle = g; k.fillRect(-LY_BW / 2, by, LY_BW, 30);
k.restore();
k.fillStyle = '#E9EEF5'; rr(k, -11, by + 6, 22, 5, 2.5); k.fill();
k.fillStyle = '#FFD6A5'; k.beginPath(); k.arc(0, by + 44, 15, 0, TAU); k.fill();
k.strokeStyle = '#FFFFFF'; k.lineWidth = 3; k.stroke();
k.fillStyle = '#3D2C8D'; k.beginPath(); k.arc(0, by + 40, 6, 0, TAU); k.fill();
k.beginPath(); k.arc(0, by + 56, 10, Math.PI, TAU); k.fill();
txt(k, 'MIKA TAN', 0, by + 78, `800 11px ${SANS}`, '#1E2340', 'center');
txt(k, 'ENGINEER', 0, by + 91, `600 8px ${MONO}`, '#7A5CFF', 'center');
for (let i = 0; i < 18; i++) { k.fillStyle = '#1E2340'; k.fillRect(-27 + i * 3, by + 98, hash(i + 70) > 0.5 ? 2 : 1, 10); }
k.restore();
const press = u > LY_GRAB && u < LY_REL ? 1 : 0;
if (u > LY_KF[0][0] && u < LY_KF[LY_KF.length - 1][0]) cursor(k, cx, cy, press);
};
const CI_CX = 270, CI_Y = 112, CI_R = 200, CI_HALF = 150, CI_TH = 44;
const CI_TEXT = 'curved text input', CI_PH = 'Search effects…';
const CI_TYPE0 = 1.4, CI_TYPE1 = 3.0, CI_SEND = 3.8;
const CI_KF = [[0.4, 520, 214], [1.1, 230, 117], [1.6, 230, 117], [2.6, 330, 190], [3.5, 389, 152], [4.0, 389, 152], [4.8, 540, 220]];
const CI_pt = (s, t, b) => {
const R = CI_R / Math.max(b, 1e-3), f = s / R;
return [CI_CX + (R + t) * Math.sin(f), CI_Y + R - (R + t) * Math.cos(f), f];
};
CELLS[24] = (k, w, h, u) => {
k.fillStyle = '#EEF0F6'; k.fillRect(0, 0, CW, CH);
const b = inOut3(seg(u, 0.2, 0.8)) * (1 - resetK(u));
const focus = presence(u, 1.2, 1.4, 4.4, 4.8);
const line = (t, lw, col) => {
k.strokeStyle = col; k.lineWidth = lw; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath();
for (let s = -CI_HALF; s <= CI_HALF; s += 4) { const [x, y] = CI_pt(s, t, b); s === -CI_HALF ? k.moveTo(x, y) : k.lineTo(x, y); }
k.stroke();
};
line(-3, CI_TH + 4, 'rgba(30,40,80,0.08)');
if (focus > 0) line(0, CI_TH + 10, `rgba(91,99,255,${0.22 * focus})`);
line(0, CI_TH + 2, focus > 0.5 ? '#5B63FF' : '#C9CEDC');
line(0, CI_TH - 1, '#FFFFFF');
const at = (s, t, fn) => { const [x, y, f] = CI_pt(s, t, b); k.save(); k.translate(x, y); k.rotate(f); fn(); k.restore(); };
at(-CI_HALF + 20, 0, () => {
k.strokeStyle = '#8A90A6'; k.lineWidth = 2; k.beginPath(); k.arc(-1.5, -1.5, 5.5, 0, TAU); k.stroke();
k.beginPath(); k.moveTo(2.5, 2.5); k.lineTo(6.5, 6.5); k.stroke();
});
const n = Math.floor(CI_TEXT.length * seg(u, CI_TYPE0, CI_TYPE1) + 1e-6);
const go = seg(u, CI_SEND + 0.05, CI_SEND + 0.55), slide = 110 * inOut3(go), fade = 1 - go;
const s0 = -CI_HALF + 38;
k.font = `500 14px ${SANS}`;
let s = s0;
if (n > 0 && fade > 0) {
for (let i = 0; i < n; i++) {
const ch = CI_TEXT[i], cw = k.measureText(ch).width;
at(s + cw / 2 + slide, 0, () => txt(k, ch, 0, 0.5, `500 14px ${SANS}`, `rgba(30,34,52,${fade})`, 'center', 'middle'));
s += cw;
}
}
const ph = n === 0 ? 1 : seg(u, CI_SEND + 0.5, CI_SEND + 0.8);
if (ph > 0) {
let sp = s0;
for (const ch of CI_PH) {
const cw = k.measureText(ch).width;
at(sp + cw / 2, 0, () => txt(k, ch, 0, 0.5, `500 14px ${SANS}`, `rgba(138,144,166,${ph})`, 'center', 'middle'));
sp += cw;
}
}
if (focus > 0.5 && u < CI_SEND) {
const typing = u > CI_TYPE0 && u < CI_TYPE1 + 0.1;
if (typing || Math.floor(u / 0.5) % 2 === 0) at(s + 1.5, 0, () => { k.fillStyle = '#5B63FF'; k.fillRect(-0.8, -9, 1.6, 18); });
}
const press = presence(u, CI_SEND - 0.05, CI_SEND, CI_SEND + 0.1, CI_SEND + 0.2);
at(CI_HALF - 20, 0, () => {
const r = 16 * (1 - 0.12 * press);
k.fillStyle = n > 0 && fade > 0.5 ? '#5B63FF' : '#B8BDF5'; k.beginPath(); k.arc(0, 0, r, 0, TAU); k.fill();
k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(-6, 0); k.lineTo(6, 0); k.moveTo(1, -5); k.lineTo(6, 0); k.lineTo(1, 5); k.stroke();
});
const [bx, by] = CI_pt(CI_HALF - 20, 0, b);
ripple(k, bx, by, seg(u, CI_SEND, CI_SEND + 0.5), '91,99,255');
const [cx, cy] = path(CI_KF, u);
const down = presence(u, 1.15, 1.2, 1.25, 1.3) + press;
if (u > CI_KF[0][0] && u < CI_KF[CI_KF.length - 1][0]) cursor(k, cx, cy, down);
};
const SF_X = 270, SF_Y = 98, SF_W = 220, SF_H = 48, SF_V0 = 40, SF_PX = 2;
const SF_KF = [[0.3, 330, 220], [0.9, 310, 102], [1.0, 310, 102], [2.4, 500, 102], [2.6, 500, 102], [3.1, 430, 102], [3.2, 430, 102], [4.4, 130, 102], [4.6, 130, 102], [5.2, 200, 220]];
const SF_D = [[1.0, 2.6, 310], [3.2, 4.6, 430]];
const SF_band = d => 40 * (1 - 1 / (1 + d / 80));
const SF_state = (u, cx) => {
let v = SF_V0, over = 0, held = false;
for (const [a, b, x0] of SF_D) {
if (u < a) break;
const xe = u < b ? cx : path(SF_KF, b)[0];
const raw = v + (xe - x0) / SF_PX, cl = clamp(raw, 0, 100);
const ex = (raw - cl) * SF_PX, st = Math.sign(ex) * SF_band(Math.abs(ex));
if (u < b) { held = true; over = st; v = cl; break; }
const tau = u - b;
over = st * Math.exp(-9 * tau) * Math.cos(18 * tau); v = cl;
}
return [v, over, held];
};
CELLS[25] = (k, w, h, u) => {
k.fillStyle = '#16181F'; k.fillRect(0, 0, CW, CH);
const [cx, cy] = path(SF_KF, u);
let [v, over, held] = SF_state(u, cx);
v = mix(v, SF_V0, resetK(u)); over *= 1 - resetK(u);
const l = SF_X - SF_W / 2 + Math.min(0, over), r = SF_X + SF_W / 2 + Math.max(0, over);
const hh = SF_H * (1 - 0.06 * Math.abs(over) / 40);
const y0 = SF_Y - hh / 2;
k.fillStyle = held ? '#2A2E3C' : '#232632'; rr(k, l, y0, r - l, hh, 10); k.fill();
k.strokeStyle = held ? '#7C8CFF' : '#3A3F50'; k.lineWidth = 1.5; rr(k, l, y0, r - l, hh, 10); k.stroke();
k.save(); rr(k, l, y0, r - l, hh, 10); k.clip();
k.fillStyle = 'rgba(124,140,255,0.22)'; k.fillRect(l, y0, (r - l) * v / 100, hh);
k.restore();
txt(k, 'Opacity', l + 16, SF_Y + 1, `600 13px ${SANS}`, '#9AA1B8', 'left', 'middle');
txt(k, `${Math.round(v)}`, r - 34, SF_Y + 1, `700 18px ${MONO}`, '#FFFFFF', 'right', 'middle');
txt(k, '%', r - 16, SF_Y + 2, `600 12px ${MONO}`, '#6F7690', 'right', 'middle');
txt(k, '0', SF_X - SF_W / 2, SF_Y + 44, `600 10px ${MONO}`, '#5A6078', 'center');
txt(k, '100', SF_X + SF_W / 2, SF_Y + 44, `600 10px ${MONO}`, '#5A6078', 'center');
txt(k, 'drag to scrub', SF_X, SF_Y - 40, `600 10px ${MONO}`, '#5A6078', 'center');
if (u > SF_KF[0][0] && u < SF_KF[SF_KF.length - 1][0]) {
if (held) {
k.save(); k.translate(cx, cy);
k.fillStyle = '#FFFFFF'; k.strokeStyle = '#16181F'; k.lineWidth = 1.3; k.lineJoin = 'round';
k.beginPath(); k.moveTo(-12, 0); k.lineTo(-5, -6); k.lineTo(-5, -2.5); k.lineTo(5, -2.5); k.lineTo(5, -6); k.lineTo(12, 0);
k.lineTo(5, 6); k.lineTo(5, 2.5); k.lineTo(-5, 2.5); k.lineTo(-5, 6); k.closePath(); k.fill(); k.stroke();
k.restore();
} else cursor(k, cx, cy, 0, true);
}
};
const AG_N = 7, AG_W = 92, AG_H = 116, AG_SP = 116, AG_R = 560, AG_Y = 92;
const AG_COLS = [['#FF9A62', '#FF5F6D'], ['#7F7FD5', '#86A8E7'], ['#43E97B', '#38F9D7'], ['#F7971E', '#FFD200'], ['#C471F5', '#FA71CD'], ['#30CFD0', '#330867'], ['#F857A6', '#FF5858']];
const AG_NAMES = ['Dunes', 'Harbor', 'Fern', 'Amber', 'Bloom', 'Tide', 'Ember'];
const AG_DR = [[1.0, 2.2, 420, 250, -AG_SP], [3.4, 4.4, 160, 330, 0]];
const AG_KF = [[0.4, 540, 200], [0.95, 420, 96], [1.0, 420, 96], [2.2, 250, 96], [2.5, 300, 196], [3.0, 160, 150], [3.4, 160, 96], [4.4, 330, 96], [5.0, 560, 190]];
const AG_off = u => {
let o = 0;
for (const [a, b, x0, x1, tgt] of AG_DR) {
if (u < a) break;
if (u < b) return o + (path(AG_KF, u)[0] - x0);
const rel = o + (x1 - x0);
o = tgt + (rel - tgt) * Math.exp(-5 * (u - b));
}
return o;
};
const AG_pt = (s, t) => { const f = s / AG_R; return [270 + (AG_R + t) * Math.sin(f), AG_Y + AG_R - (AG_R + t) * Math.cos(f), f]; };
CELLS[26] = (k, w, h, u) => {
k.fillStyle = '#0F1016'; k.fillRect(0, 0, CW, CH);
const off = AG_off(u), span = AG_N * AG_SP;
for (let i = 0; i < AG_N; i++) {
let s = i * AG_SP - 3 * AG_SP + off;
s = ((s + span / 2) % span + span) % span - span / 2;
if (Math.abs(s) > 330) continue;
k.beginPath();
for (let j = 0; j <= 8; j++) { const [x, y] = AG_pt(s - AG_W / 2 + AG_W * j / 8, AG_H / 2); j ? k.lineTo(x, y) : k.moveTo(x, y); }
for (let j = 8; j >= 0; j--) { const [x, y] = AG_pt(s - AG_W / 2 + AG_W * j / 8, -AG_H / 2); k.lineTo(x, y); }
k.closePath();
const [px, py, f] = AG_pt(s, 0), [c1, c2] = AG_COLS[i];
const g = k.createLinearGradient(px + 60 * Math.sin(f), py - 60 * Math.cos(f), px - 60 * Math.sin(f), py + 60 * Math.cos(f));
g.addColorStop(0, c1); g.addColorStop(1, c2);
k.fillStyle = g; k.fill();
k.fillStyle = `rgba(15,16,22,${clamp(Math.abs(s) / 320) * 0.55})`; k.fill();
const [sx, sy] = AG_pt(s + 18, 26);
k.fillStyle = 'rgba(255,255,255,0.55)'; k.beginPath(); k.arc(sx, sy, 9, 0, TAU); k.fill();
const [tx, ty, tf] = AG_pt(s, -AG_H / 2 - 16);
k.save(); k.translate(tx, ty); k.rotate(tf);
txt(k, AG_NAMES[i], 0, 0, `700 12px ${SANS}`, `rgba(235,236,245,${1 - clamp(Math.abs(s) / 340) * 0.6})`, 'center', 'middle');
k.restore();
}
const [cx, cy] = path(AG_KF, u);
const held = AG_DR.some(([a, b]) => u > a && u < b);
if (u > AG_KF[0][0] && u < AG_KF[AG_KF.length - 1][0]) cursor(k, cx, cy, held ? 1 : 0, true);
};
const FM_N = 4, FM_T = 18, FM_RH = 44, FM_DUR = 0.35, FM_SPD = 70;
const FM_ITEMS = ['Mojave', 'Sonoma', 'Monterey', 'Big Sur'];
const FM_DOTS = ['#FF6B3D', '#3D7BFF', '#22B07D', '#B04DFF'];
const FM_KF = [[0.5, 300, -14], [1.0, 300, 36], [1.6, 312, 54], [2.2, 300, 84], [2.8, 290, 104], [3.3, 284, 128], [3.8, 280, 160], [4.3, 276, 116], [4.8, 560, 112]];
const FM_row = y => { const r = Math.floor((y - FM_T) / FM_RH); return r >= 0 && r < FM_N ? r : -1; };
const FM_SPANS = (() => {
const out = [...Array(FM_N)].map(() => []);
let prev = -1, py = -99, cur = null;
for (let n = 0; n <= CYC * 120; n++) {
const t = n / 120, [x, y] = path(FM_KF, t), r = x > 509 ? -1 : FM_row(y);
if (r !== prev) {
const down = y >= py;
if (cur) { cur[2] = t; cur[3] = down ? 1 : -1; out[prev].push(cur); cur = null; }
if (r >= 0) cur = [t, down ? -1 : 1, 99, 0];
prev = r;
}
py = y;
}
if (cur) out[prev].push(cur);
return out;
})();
CELLS[27] = (k, w, h, u) => {
k.fillStyle = '#101114'; k.fillRect(0, 0, CW, CH);
k.strokeStyle = '#2A2C33'; k.lineWidth = 1;
for (let r = 0; r <= FM_N; r++) { const y = FM_T + r * FM_RH + 0.5; k.beginPath(); k.moveTo(30, y); k.lineTo(509, y); k.stroke(); }
for (let r = 0; r < FM_N; r++) {
const y0 = FM_T + r * FM_RH, yc = y0 + FM_RH / 2;
txt(k, FM_ITEMS[r], 270, yc + 1, `800 24px ${SANS}`, '#ECEDEF', 'center', 'middle');
let pos = 0, vis = false;
for (const [a, da, b, db] of FM_SPANS[r]) {
if (u < a) continue;
if (u < b) { pos = da * (1 - out3(seg(u, a, a + FM_DUR))); vis = true; }
else if (u < b + FM_DUR) { pos = db * out3(seg(u, b, b + FM_DUR)); vis = true; }
}
if (!vis) continue;
k.save();
k.beginPath(); k.rect(30, y0, 479, FM_RH); k.clip();
const by = y0 + pos * FM_RH;
k.fillStyle = '#F2E9D8'; k.fillRect(30, by, 479, FM_RH);
k.beginPath(); k.rect(30, by, 479, FM_RH); k.clip();
k.font = `800 22px ${SANS}`;
const unit = k.measureText(FM_ITEMS[r]).width + 46;
for (let x = 30 - ((u * FM_SPD) % unit); x < 509; x += unit) {
txt(k, FM_ITEMS[r], x, by + FM_RH / 2 + 1, `800 22px ${SANS}`, '#141414', 'left', 'middle');
k.fillStyle = FM_DOTS[r]; k.beginPath(); k.arc(x + unit - 23, by + FM_RH / 2, 8, 0, TAU); k.fill();
}
k.restore();
}
const [cx, cy] = path(FM_KF, u);
if (u > FM_KF[0][0] && u < FM_KF[FM_KF.length - 1][0]) cursor(k, cx, cy, 0, true);
};
const FB_ROW = [120, 40, 300, 52], FB_PILL = [330, 138, 78, 26];
const FB_DEL = 0.62, FB_UNDO = 3.82, FB_BURN0 = 1.2, FB_BURN = 4.0;
const FB_KF = [[0.1, 560, 190], [FB_DEL, 392, 66], [1.4, 392, 72], [3.6, 369, 152], [FB_UNDO, 369, 152], [4.8, 560, 200]];
const FB_R = 13, FB_SL = FB_PILL[2] - 2 * FB_R, FB_LEN = 2 * FB_SL + TAU * FB_R;
function FB_pt(s) {
const [x, y, w, h] = FB_PILL, r = FB_R, cxL = x + r, cxR = x + w - r, cy = y + h / 2;
s = (((s + FB_SL / 2) % FB_LEN) + FB_LEN) % FB_LEN;
if (s < FB_SL) return [cxL + s, y];
s -= FB_SL; if (s < Math.PI * r) { const a = -Math.PI / 2 + s / r; return [cxR + r * Math.cos(a), cy + r * Math.sin(a)]; }
s -= Math.PI * r; if (s < FB_SL) return [cxR - s, y + h];
s -= FB_SL; const a = Math.PI / 2 + s / r; return [cxL + r * Math.cos(a), cy + r * Math.sin(a)];
}
function FB_stroke(k, s0, s1) {
if (s1 - s0 < 0.5) return;
k.beginPath();
for (let s = s0; ; s += 1.5) { const [x, y] = FB_pt(Math.min(s, s1)); s === s0 ? k.moveTo(x, y) : k.lineTo(x, y); if (s >= s1) break; }
k.stroke();
}
CELLS[28] = (k, w, h, u) => {
k.fillStyle = '#F2EFE9'; k.fillRect(0, 0, CW, CH);
const gone = inOut3(seg(u, FB_DEL + 0.05, FB_DEL + 0.4)) * (1 - out3(seg(u, FB_UNDO + 0.2, FB_UNDO + 0.6)));
const [rx, ry, rw, rh] = FB_ROW;
k.save(); k.globalAlpha = 1 - gone; k.translate(gone * 60, 0);
rr(k, rx, ry, rw, rh, 12); k.fillStyle = '#FFFFFF'; k.fill(); k.strokeStyle = '#E0DBD2'; k.lineWidth = 1; k.stroke();
rr(k, rx + 14, ry + 12, 22, 28, 4); k.fillStyle = '#E8604C'; k.fill();
txt(k, 'PDF', rx + 25, ry + 30, `800 7px ${SANS}`, '#FFFFFF', 'center');
txt(k, 'Q3-report.pdf', rx + 48, ry + 23, `600 14px ${SANS}`, '#24232A');
txt(k, '2.4 MB · edited today', rx + 48, ry + 40, `12px ${SANS}`, '#8C8880');
const hov = presence(u, FB_DEL - 0.25, FB_DEL - 0.05, FB_DEL + 0.3, FB_DEL + 0.45);
k.fillStyle = `rgba(232,96,76,${0.1 + 0.12 * hov})`; k.beginPath(); k.arc(392, 66, 15, 0, TAU); k.fill();
k.strokeStyle = '#E8604C'; k.lineWidth = 1.6; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(386, 60); k.lineTo(398, 60); k.moveTo(390, 60); k.lineTo(390, 57.5); k.lineTo(394, 57.5); k.lineTo(394, 60); k.stroke();
rr(k, 387.5, 62, 9, 11, 2); k.stroke();
k.restore();
const vis = out3(seg(u, FB_DEL + 0.25, FB_DEL + 0.55)) * (1 - inOut3(seg(u, FB_UNDO + 0.15, FB_UNDO + 0.45)));
const f = seg(Math.min(u, FB_UNDO), FB_BURN0, FB_BURN0 + FB_BURN), sb = f * FB_LEN;
if (vis > 0) {
k.save(); k.globalAlpha = vis; k.translate(0, (1 - vis) * 20);
rr(k, 120, 130, 300, 42, 21); k.fillStyle = '#1E1D22'; k.fill();
txt(k, 'File moved to Trash', 144, 151, `600 13px ${SANS}`, '#F4F2EE', 'left', 'middle');
const uh = presence(u, 3.4, 3.6, FB_UNDO + 0.1, FB_UNDO + 0.2);
rr(k, ...FB_PILL, FB_R); k.fillStyle = rgb(lerpC([46, 44, 51], [66, 63, 72], uh)); k.fill();
txt(k, 'Undo', 369, 151.5, `700 13px ${SANS}`, '#FFFFFF', 'center', 'middle');
k.lineCap = 'round';
k.strokeStyle = '#5A5660'; k.lineWidth = 2; k.setLineDash([2, 3]); FB_stroke(k, 0, sb); k.setLineDash([]);
k.strokeStyle = 'rgba(255,138,61,0.25)'; k.lineWidth = 6; FB_stroke(k, sb, FB_LEN);
k.strokeStyle = '#FFB547'; k.lineWidth = 2.5; FB_stroke(k, sb, FB_LEN);
if (u > FB_BURN0 && u < FB_UNDO) {
const [px, py] = FB_pt(sb), fr = Math.floor(u * 20) * 31;
k.fillStyle = 'rgba(255,138,61,0.35)'; k.beginPath(); k.arc(px, py, 6, 0, TAU); k.fill();
k.fillStyle = '#FFF3C4'; k.beginPath(); k.arc(px, py, 2.5, 0, TAU); k.fill();
k.strokeStyle = '#FFD36B'; k.lineWidth = 1.2;
for (let i = 0; i < 7; i++) {
const a = hash(i * 13 + fr) * TAU, l0 = 3 + 2 * hash(i * 5 + fr), l = l0 + 6 * hash(i * 7 + fr + 1);
k.beginPath(); k.moveTo(px + Math.cos(a) * l0, py + Math.sin(a) * l0); k.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); k.stroke();
}
}
k.restore();
}
const st = (u - FB_UNDO) / 0.7;
if (st > 0 && st < 1) {
const [px, py] = FB_pt(sb);
for (let i = 0; i < 3; i++) {
k.fillStyle = `rgba(150,146,156,${0.4 * (1 - st)})`;
k.beginPath(); k.arc(px + (i - 1) * 4 * st, py - st * 30 - i * 5, 3 + st * 9 - i, 0, TAU); k.fill();
}
}
if (u < 4.8) {
const [cx, cy] = path(FB_KF, u);
const pr = Math.max(presence(u, FB_DEL - 0.06, FB_DEL, FB_DEL + 0.06, FB_DEL + 0.14), presence(u, FB_UNDO - 0.06, FB_UNDO, FB_UNDO + 0.06, FB_UNDO + 0.14));
ripple(k, 392, 66, seg(u, FB_DEL, FB_DEL + 0.5), '232,96,76');
ripple(k, 369, 151, seg(u, FB_UNDO, FB_UNDO + 0.5), '255,181,71');
cursor(k, cx, cy, pr);
}
};
const SG_X = 210, SG_Y = 26, SG_W = 120, SG_H = 160, SG_STEPS = [[0, 20], [0.6, 55], [2.0, 85], [3.2, 100], [SHOW, 20]];
const SG_SIM = (() => {
const out = []; let x = 20, v = 0;
for (let n = 0; n <= CYC * 120; n++) {
const t = n / 120; let g = 20;
for (const [a, b] of SG_STEPS) if (t >= a) g = b;
out.push([x, v]);
const acc = 40 * (g - x) - 9 * v; v += acc / 120; x += v / 120;
if (x > 100) { x = 100; v = Math.min(v, 0) - Math.max(v, 0) * 0.2; }
}
return out;
})();
const SG_W1 = TAU * 5 / CYC, SG_W2 = TAU * 3 / CYC;
const SG_HIT = (() => { for (let n = 0; n < SG_SIM.length; n++) if (SG_SIM[n][0] >= 99.5) return n / 120; return 99; })();
CELLS[29] = (k, w, h, u) => {
k.fillStyle = '#0F1720'; k.fillRect(0, 0, CW, CH);
const [lv0, vel0] = SG_SIM[Math.min(SG_SIM.length - 1, Math.round(u * 120))];
const settle = inOut3(seg(u, 6.0, 6.35)), lv = mix(lv0, 20, settle), vel = vel0 * (1 - settle);
const tilt = clamp(vel / 260, -0.35, 0.35);
for (let i = 0; i <= 4; i++) {
const y = SG_Y + SG_H - SG_H * i / 4;
k.fillStyle = '#3A4756'; k.fillRect(SG_X - 16, y - 0.5, 8, 1);
txt(k, `${i * 25}`, SG_X - 22, y, `11px ${MONO}`, '#6B7A8C', 'right', 'middle');
}
k.save(); rr(k, SG_X, SG_Y, SG_W, SG_H, 18); k.clip();
k.fillStyle = '#162433'; k.fillRect(SG_X, SG_Y, SG_W, SG_H);
const surf = x => {
const f = (x - SG_X) / SG_W - 0.5;
return SG_Y + SG_H * (1 - lv / 100) + f * tilt * SG_W
+ Math.sin(x * 0.09 + u * SG_W1) * 2 * (0.4 + Math.abs(tilt) * 3) + Math.sin(x * 0.05 - u * SG_W2) * 1.5;
};
for (const [off, col] of [[-4, 'rgba(56,189,248,0.35)'], [0, '#2BA6E8']]) {
k.beginPath(); k.moveTo(SG_X, SG_Y + SG_H);
for (let x = SG_X; x <= SG_X + SG_W; x += 3) k.lineTo(x, surf(x + off * 3) + off);
k.lineTo(SG_X + SG_W, SG_Y + SG_H); k.closePath(); k.fillStyle = col; k.fill();
}
k.restore();
rr(k, SG_X, SG_Y, SG_W, SG_H, 18); k.strokeStyle = '#8FA3B8'; k.lineWidth = 2; k.stroke();
k.strokeStyle = 'rgba(255,255,255,0.18)'; k.lineWidth = 4; k.lineCap = 'round';
k.beginPath(); k.moveTo(SG_X + 14, SG_Y + 24); k.lineTo(SG_X + 14, SG_Y + 70); k.stroke();
const st = u - SG_HIT;
if (st > 0 && st < 1.0) {
for (let i = 0; i < 8; i++) {
const vx = (hash(i * 3 + 5) - 0.5) * 160, vy = -120 - 90 * hash(i * 3 + 6);
const x = SG_X + SG_W * (0.2 + 0.6 * hash(i * 3 + 7)) + vx * st, y = SG_Y + 4 + vy * st + 420 * st * st;
if (y > SG_Y + 6 && st > 0.15) continue;
k.fillStyle = `rgba(56,189,248,${0.9 * (1 - st)})`; k.beginPath(); k.arc(x, y, 2.5 + hash(i) * 1.5, 0, TAU); k.fill();
}
}
txt(k, `${Math.round(clamp(lv, 0, 100))}%`, 360, 98, `800 34px ${SANS}`, lv >= 99.5 ? '#5EEAD4' : '#E6EDF5', 'left', 'middle');
txt(k, 'STORAGE', 362, 128, `600 11px ${MONO}`, '#6B7A8C', 'left', 'middle');
};
const CC_W = 236, CC_H = 34, CC_X = 152;
const CC_CALLS = [
{ y: 58, name: 'search_docs', a: 0.3, b: 2.3, ok: true },
{ y: 122, name: 'run_query', a: 2.9, b: 4.1, ok: false, at: 0.62 },
];
CELLS[30] = (k, w, h, u) => {
k.fillStyle = '#FBFAF7'; k.fillRect(0, 0, CW, CH);
const fade = fadeIn(u);
txt(k, 'Assistant', CC_X, 32, `700 12px ${SANS}`, `rgba(140,138,132,${fade})`, 'left', 'middle');
for (const c of CC_CALLS) {
const show = out3(seg(u, c.a - 0.25, c.a)) * fade;
if (show <= 0) continue;
const done = u >= c.b, fr = seg(u, c.a, c.b) * (c.ok ? 1 : c.at);
const res = seg(u, c.b, c.b + 0.25), te = u - c.b;
const shake = !c.ok && te > 0 ? Math.exp(-6 * te) * Math.sin(40 * te) * 6 : 0;
const col = done ? (c.ok ? [34, 160, 100] : [220, 70, 60]) : [90, 110, 230];
k.save(); k.globalAlpha = show; k.translate(CC_X + shake, c.y + (1 - show) * 8);
rr(k, 0, 0, CC_W, CC_H, CC_H / 2); k.fillStyle = '#FFFFFF'; k.fill();
k.strokeStyle = rgb(lerpC([222, 219, 212], col, done ? res : 0)); k.lineWidth = 1.2; k.stroke();
k.save(); rr(k, 0, 0, CC_W, CC_H, CC_H / 2); k.clip();
k.fillStyle = `rgba(${col.join(',')},${done ? 0.16 : 0.12})`; k.fillRect(0, 0, CC_W * fr, CC_H);
k.fillStyle = `rgba(${col.join(',')},0.8)`; k.fillRect(0, CC_H - 3, CC_W * fr, 3);
k.restore();
const ix = 18, iy = CC_H / 2;
k.lineWidth = 2; k.lineCap = 'round';
if (!done) {
k.strokeStyle = 'rgba(90,110,230,0.25)'; k.beginPath(); k.arc(ix, iy, 7, 0, TAU); k.stroke();
k.strokeStyle = '#5A6EE6'; k.beginPath(); k.arc(ix, iy, 7, u * 7, u * 7 + 1.8); k.stroke();
} else {
k.fillStyle = rgb(col); k.beginPath(); k.arc(ix, iy, 8 * out3(res) + 0.01, 0, TAU); k.fill();
k.strokeStyle = '#FFFFFF'; k.beginPath();
if (c.ok) { k.moveTo(ix - 3.5, iy); k.lineTo(ix - 1, iy + 3); k.lineTo(ix + 4, iy - 3); }
else { k.moveTo(ix - 3, iy - 3); k.lineTo(ix + 3, iy + 3); k.moveTo(ix + 3, iy - 3); k.lineTo(ix - 3, iy + 3); }
k.globalAlpha = show * res; k.stroke(); k.globalAlpha = show;
}
txt(k, c.name, 34, iy + 0.5, `600 13px ${MONO}`, '#2A2A30', 'left', 'middle');
const secs = (Math.min(u, c.b) - c.a).toFixed(1);
const tag = done ? (c.ok ? `done · ${secs}s` : 'failed') : `${secs}s`;
txt(k, tag, CC_W - 14, iy + 0.5, `12px ${MONO}`, done ? rgb(col) : '#8C8A84', 'right', 'middle');
k.restore();
}
};
const BT_WORDS = ['Ship', 'faster', 'with', 'less', 'noise.'], BT_SUB = 'Blur text reveals one word at a time';
const BT_TAPS = (() => {
const t = [[0, 0]];
for (let i = 0; i < 6; i++) t.push([0.5 * Math.cos(i * TAU / 6), 0.5 * Math.sin(i * TAU / 6)]);
for (let i = 0; i < 10; i++) t.push([Math.cos((i + 0.5) * TAU / 10), Math.sin((i + 0.5) * TAU / 10)]);
return t;
})();
function BT_draw(k, s, x, y, r, a) {
if (a <= 0.002) return;
if (r < 0.1) { k.globalAlpha = a; k.fillText(s, x, y); k.globalAlpha = 1; return; }
k.globalAlpha = 1 - Math.pow(1 - Math.min(a, 0.999), 1 / BT_TAPS.length);
for (const [dx, dy] of BT_TAPS) k.fillText(s, x + dx * r, y + dy * r);
k.globalAlpha = 1;
}
CELLS[31] = (k, w, h, u) => {
k.fillStyle = '#0F1016'; k.fillRect(0, 0, CW, CH);
const out = resetK(u);
k.font = `800 36px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
const sp = k.measureText(' ').width, ws = BT_WORDS.map(s => k.measureText(s).width);
let x = (CW - ws.reduce((a, b) => a + b, 0) - sp * (BT_WORDS.length - 1)) / 2;
BT_WORDS.forEach((s, i) => {
const p = out3(seg(u, 0.3 + 0.14 * i, 1.1 + 0.14 * i));
k.fillStyle = i >= 3 ? '#8B9CFF' : '#F4F2EC';
BT_draw(k, s, x, 102 - 14 * (1 - p), 10 * (1 - p) + 10 * out, p * (1 - out));
x += ws[i] + sp;
});
k.font = `500 16px ${SANS}`; k.fillStyle = '#8C8FA3';
const total = k.measureText(BT_SUB).width, x0 = (CW - total) / 2;
for (let j = 0; j < BT_SUB.length; j++) {
const ch = BT_SUB[j]; if (ch === ' ') continue;
const p = out3(seg(u, 1.5 + 0.03 * j, 2.1 + 0.03 * j));
BT_draw(k, ch, x0 + k.measureText(BT_SUB.slice(0, j)).width, 140 - 8 * (1 - p), 6 * (1 - p) + 6 * out, p * (1 - out));
}
};
const FZ_ROW = 2, FZ_TOP = 58, FZ_H = 76, FZ_IDLE = 1.5, FZ_HOT = 12, FZ_FPS = 24;
const FZ_KF = [[0.6, 520, 196], [1.4, 300, 104], [3.6, 330, 108], [4.6, 540, 200]];
CELLS[32] = (k, w, h, u) => {
k.fillStyle = '#F3F0E8'; k.fillRect(0, 0, CW, CH);
const heat = inOut3(seg(u, 1.4, 1.65)) * (1 - inOut3(seg(u, 3.6, 3.95)));
const amp = mix(FZ_IDLE, FZ_HOT, heat), frame = Math.floor(u * FZ_FPS);
k.font = `900 84px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#1B1A20';
for (let r = 0; r * FZ_ROW < FZ_H; r++) {
const y = FZ_TOP + r * FZ_ROW;
const n = hash(r * 7.31 + frame * 131.7) - 0.5, n2 = hash(r * 3.17 + frame * 57.3) - 0.5;
const dx = amp * (2 * n) * (0.6 + 0.4 * Math.abs(2 * n2));
k.save(); k.beginPath(); k.rect(0, y, CW, FZ_ROW + 0.5); k.clip();
k.fillText('FUZZY', CW / 2 + dx, FZ_TOP + FZ_H / 2 + 4);
k.restore();
}
txt(k, heat > 0.5 ? 'hovering — noise ×8' : 'hover to shake the signal', CW / 2, 168, `500 14px ${MONO}`, '#8A8577', 'center', 'middle');
const [cx, cy] = path(FZ_KF, u);
if (u > 0.6 && u < 4.6) cursor(k, cx, cy, 0, false);
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
