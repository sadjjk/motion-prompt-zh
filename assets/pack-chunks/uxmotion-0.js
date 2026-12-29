MotionPrompt.chunk("uxmotion", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif";
const SERIF = "'Iowan Old Style', 'Songti SC', Georgia, 'Times New Roman', serif";
const MONO = "'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const UX = {
page: '#F4F2EE', surface: '#FFFFFF', surface2: '#F5F3EF', surface3: '#EAE7E1',
ink: '#16151B', ink2: '#57535F', ink3: '#8E8A97', line: 'rgba(22,21,27,.09)', line2: 'rgba(22,21,27,.17)',
accent: '#6A57F2', accent2: '#2F8FE0', accentSoft: 'rgba(106,87,242,.12)', mint: '#119C72', warn: '#D6731E', danger: '#D93A55',
shadow: 'rgba(40,30,80,.14)', grad: ['#7B61FF', '#3D8BFF', '#1FB89A'],
};
const UXD = {
page: '#07080D', surface: '#13141C', surface2: '#1A1B25', surface3: '#252632',
ink: '#F4F0E8', ink2: 'rgba(244,240,232,.68)', ink3: 'rgba(244,240,232,.42)', line: 'rgba(255,255,255,.08)', line2: 'rgba(255,255,255,.16)',
accent: '#B7A4FF', accent2: '#7DB4FF',
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => clamp((u - a) / (b - a));
const inOut3 = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = t => 1 - Math.pow(1 - t, 3);
const backOut = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const uxEase = t => 1 - Math.pow(1 - t, 3.2);
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const resetK = u => inOut3(seg(u, SHOW, SHOW + 0.6));
const fadeIn = u => 1 - resetK(u);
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
function card(k, x, y, w, h, r = 12, fill = UX.surface) {
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 14; k.shadowOffsetY = 4;
k.fillStyle = fill; rr(k, x, y, w, h, r); k.fill(); k.restore();
k.strokeStyle = UX.line; k.lineWidth = 1; rr(k, x + 0.5, y + 0.5, w - 1, h - 1, r); k.stroke();
}
function cursor(k, x, y, press = 0, dark = false) {
const s = 1 - 0.12 * press;
k.save(); k.translate(x, y); k.scale(s, s);
k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.5, 13); k.lineTo(7.5, 19.5); k.lineTo(10.5, 18.2); k.lineTo(7.6, 11.8); k.lineTo(13, 11.8); k.closePath();
k.fillStyle = dark ? '#16151B' : '#FFFFFF'; k.fill(); k.strokeStyle = dark ? '#FFFFFF' : '#16151B'; k.lineWidth = 1.3; k.lineJoin = 'round'; k.stroke();
k.restore();
}
function ripple(k, x, y, t, col = '106,87,242') {
if (t <= 0 || t >= 1) return;
k.strokeStyle = `rgba(${col},${0.5 * (1 - t)})`; k.lineWidth = 1.5;
k.beginPath(); k.arc(x, y, 5 + 22 * out3(t), 0, TAU); k.stroke();
}
function scrollbar(k, p, frac = 0.3, x = CW - 8, y0 = 10, y1 = CH - 10, dark = false) {
const H = y1 - y0, th = Math.max(16, H * frac);
k.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(22,21,27,.06)'; rr(k, x, y0, 4, H, 2); k.fill();
k.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(22,21,27,.28)'; rr(k, x, y0 + (H - th) * clamp(p), 4, th, 2); k.fill();
}
const pingPong = (u, a, b, c, d) => (u < c ? inOut3(seg(u, a, b)) : 1 - inOut3(seg(u, c, d)));
const CELLS = [];
const UXA_bz = (x1, y1, x2, y2) => t => {
if (t <= 0) return 0; if (t >= 1) return 1;
let s = t;
for (let i = 0; i < 8; i++) {
const x = 3 * x1 * s * (1 - s) * (1 - s) + 3 * x2 * s * s * (1 - s) + s * s * s - t;
const d = 3 * x1 * (1 - s) * (1 - s) + 6 * (x2 - x1) * s * (1 - s) + 3 * (1 - x2) * s * s;
if (Math.abs(d) < 1e-6) break;
s = clamp(s - x / d);
}
return 3 * y1 * s * (1 - s) * (1 - s) + 3 * y2 * s * s * (1 - s) + s * s * s;
};
const UXA_spring = UXA_bz(.34, 1.45, .64, 1);
const UXA_path = (kf, u) => {
for (let i = 1; i < kf.length; i++) if (u < kf[i][0]) { const a = kf[i - 1], b = kf[i], e = inOut3((u - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; }
const z = kf[kf.length - 1]; return [z[1], z[2]];
};
const UXA_steps = (steps, u, dur, ease = UXA_spring) => {
let v = steps[0][1];
for (let i = 1; i < steps.length; i++) { if (u < steps[i][0]) break; v = mix(v, steps[i][1], ease(clamp((u - steps[i][0]) / dur))); }
return v;
};
const UXA_inv = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
const UXA_blurText = (k, s, x, y, b, a) => {
if (a <= 0) return;
if (b < 0.3) { k.globalAlpha = a; k.fillText(s, x, y); return; }
const m = clamp(b / 6);
k.globalAlpha = a * (1 - 0.75 * m); k.fillText(s, x, y);
k.globalAlpha = a * (0.16 + 0.04 * (1 - m));
for (let j = 0; j < 6; j++) { const t = j / 6 * TAU; k.fillText(s, x + Math.cos(t) * b, y + Math.sin(t) * b * 0.7); }
};
const UXA_scroll = (u, a = 0.4, b = 4.6) => (u < SHOW ? inOut3(seg(u, a, b)) : 1 - inOut3(seg(u, SHOW, SHOW + 0.9)));
const UXB_f = (w, s, fam = SANS) => `${w} ${s}px ${fam}`;
const UXB_rgb = hx => [parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)];
const UXB_mix = (a, b, t) => lerpC(UXB_rgb(a), UXB_rgb(b), clamp(t));
function UXB_path(u, keys) {
if (u <= keys[0][0]) return [keys[0][1], keys[0][2]];
for (let i = 0; i < keys.length - 1; i++) {
const a = keys[i], b = keys[i + 1];
if (u < b[0]) { const e = inOut3(seg(u, a[0], b[0])); return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; }
}
const z = keys[keys.length - 1]; return [z[1], z[2]];
}
const UXB_press = (u, tc) => (u < tc - 0.08 || u > tc + 0.14 ? 0 : u < tc ? seg(u, tc - 0.08, tc) : 1 - seg(u, tc, tc + 0.14));
function UXB_ramp(u, evs, dur, ez = out3) {
let from = evs[0][1], to = from, t0 = -1e9;
for (let i = 1; i < evs.length; i++) {
const t = evs[i][0]; if (t > u) break;
from = mix(from, to, ez(seg(t, t0, t0 + dur))); to = evs[i][1]; t0 = t;
}
return mix(from, to, ez(seg(u, t0, t0 + dur)));
}
function UXB_changes(fn) {
const out = [[-1, fn(0)]]; let cur = out[0][1];
for (let i = 1; i <= CYC * 240; i++) { const t = i / 240, v = fn(t); if (v !== cur) { out.push([t, v]); cur = v; } }
return out;
}
const UXB_OFF = {};
function UXB_xfade(k, draw, u, a, b) {
if (u < a) { draw(k, u); return; }
draw(k, 0);
const al = 1 - inOut3(seg(u, a, b));
if (al <= 0) return;
if (!UXB_OFF.c) { UXB_OFF.c = document.createElement('canvas'); UXB_OFF.c.width = CW * 2; UXB_OFF.c.height = CH * 2; UXB_OFF.g = UXB_OFF.c.getContext('2d'); }
const g = UXB_OFF.g; g.save(); g.scale(2, 2); draw(g, a); g.restore();
k.save(); k.globalAlpha = al; k.drawImage(UXB_OFF.c, 0, 0, CW, CH); k.restore();
}
function UXB_poly(k, pts, frac) {
let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
let left = L * clamp(frac); if (left <= 0) return;
k.beginPath(); k.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length && left > 0; i++) {
const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), f = Math.min(1, left / d);
k.lineTo(mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f)); left -= d;
}
k.stroke();
}
function UXB_pic(k, x, y, w, h, s) {
const [kind, c1, c2, c3] = s, ga = k.globalAlpha;
k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip();
if (kind === 'sky') {
k.fillStyle = c1; k.fillRect(x, y, w, h);
const hz = y + h * 0.6;
k.fillStyle = c3 || c2;
k.beginPath(); k.moveTo(x - w * 0.1, hz); k.lineTo(x + w * 0.3, y + h * 0.24); k.lineTo(x + w * 0.66, hz); k.closePath(); k.fill();
k.globalAlpha = ga * 0.7; k.beginPath(); k.moveTo(x + w * 0.36, hz); k.lineTo(x + w * 0.72, y + h * 0.36); k.lineTo(x + w * 1.1, hz); k.closePath(); k.fill(); k.globalAlpha = ga;
k.fillStyle = c2; k.fillRect(x, hz, w, h);
} else if (kind === 'sun') {
const g = k.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
k.fillStyle = g; k.fillRect(x, y, w, h);
k.fillStyle = c3; k.beginPath(); k.arc(x + w * 0.68, y + h * 0.32, Math.min(w, h) * 0.16, 0, TAU); k.fill();
k.fillStyle = 'rgba(0,0,0,.16)'; k.beginPath(); k.ellipse(x + w * 0.25, y + h * 1.02, w * 0.7, h * 0.3, 0, 0, TAU); k.fill();
k.fillStyle = 'rgba(0,0,0,.1)'; k.beginPath(); k.ellipse(x + w * 0.9, y + h * 1.05, w * 0.6, h * 0.24, 0, 0, TAU); k.fill();
} else if (kind === 'night') {
k.fillStyle = c1; k.fillRect(x, y, w, h);
k.fillStyle = c2; k.beginPath(); k.arc(x + w * 0.6, y + h * 0.32, Math.min(w, h) * 0.15, 0, TAU); k.fill();
k.fillStyle = 'rgba(255,255,255,.7)';
for (let j = 0; j < 6; j++) k.fillRect(x + w * hash(j + 11), y + h * 0.75 * hash(j + 23), 1.4, 1.4);
k.fillStyle = 'rgba(0,0,0,.28)'; k.fillRect(x, y + h * 0.8, w, h);
} else if (kind === 'split') {
k.fillStyle = c2; k.fillRect(x, y, w, h);
k.fillStyle = c1; k.beginPath(); k.moveTo(x, y); k.lineTo(x + w, y); k.lineTo(x, y + h); k.closePath(); k.fill();
if (c3) { k.fillStyle = c3; rr(k, x + w * 0.56, y + h * 0.56, w * 0.24, h * 0.24, 2); k.fill(); }
} else if (kind === 'city') {
const g = k.createLinearGradient(x, y, x, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
k.fillStyle = g; k.fillRect(x, y, w, h);
k.fillStyle = c3; const bw = w / 6;
for (let j = 0; j < 6; j++) { const bh = h * (0.25 + 0.4 * hash(j * 3 + 5)); k.fillRect(x + j * bw + 0.5, y + h - bh, bw - 1, bh); }
} else {
k.fillStyle = c1; k.fillRect(x, y, w, h);
const hz = y + h * 0.58;
k.fillStyle = c3; k.beginPath(); k.arc(x + w * 0.66, hz, Math.min(w, h) * 0.16, Math.PI, TAU); k.fill();
k.fillStyle = c2; k.fillRect(x, hz, w, h);
k.fillStyle = c3; k.globalAlpha = ga * 0.45;
for (let j = 0; j < 3; j++) k.fillRect(x + w * (0.5 + 0.06 * j), hz + h * (0.08 + 0.09 * j), w * (0.32 - 0.08 * j), 1.2);
k.globalAlpha = ga;
}
k.restore();
}
function UXC_proj(x, y, rx, ry, cx, cy, P = 600) {
const x1 = x * Math.cos(ry), z1 = x * Math.sin(ry);
const y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
const s = P / (P + z2);
return [cx + x1 * s, cy + y2 * s];
}
function UXC_tilt(k, W, H, rx, ry, cx, cy, sc = 1, P = 600) {
const a = UXC_proj(-W / 2 * sc, -H / 2 * sc, rx, ry, cx, cy, P), b = UXC_proj(W / 2 * sc, -H / 2 * sc, rx, ry, cx, cy, P), c = UXC_proj(-W / 2 * sc, H / 2 * sc, rx, ry, cx, cy, P);
k.transform((b[0] - a[0]) / W, (b[1] - a[1]) / W, (c[0] - a[0]) / H, (c[1] - a[1]) / H, a[0], a[1]);
}
const UXC_hold = (u, a, b) => (u >= a - 0.08 && u < b + 0.14 ? Math.min(1, seg(u, a - 0.08, a)) * (1 - seg(u, b, b + 0.14)) : 0);
function BN_path(u, keys) {
const n = keys.length, same = (a, b) => a[1] === b[1] && a[2] === b[2];
if (u <= keys[0][0]) return [keys[0][1], keys[0][2]];
if (u >= keys[n - 1][0]) return [keys[n - 1][1], keys[n - 1][2]];
let i = 0; while (u >= keys[i + 1][0]) i++;
const vel = j => {
if (j === 0 || j === n - 1 || same(keys[j], keys[j - 1]) || same(keys[j], keys[j + 1])) return [0, 0];
const a = keys[j - 1], b = keys[j + 1], d = b[0] - a[0];
return [(b[1] - a[1]) / d, (b[2] - a[2]) / d];
};
const a = keys[i], b = keys[i + 1], D = b[0] - a[0], t = (u - a[0]) / D, t2 = t * t, t3 = t2 * t;
const va = vel(i), vb = vel(i + 1);
const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
return [h00 * a[1] + h10 * D * va[0] + h01 * b[1] + h11 * D * vb[0], h00 * a[2] + h10 * D * va[1] + h01 * b[2] + h11 * D * vb[1]];
}
const BN_near = (u, a, b, tau = 0.18) => {
if (u < a) return 0;
const inn = 1 - Math.exp(-(Math.min(u, b) - a) / tau);
return u < b ? inn : inn * Math.exp(-(u - b) / tau);
};
const BN_hash2 = (i, n) => hash(i * 0.7311 + n * 101.37);
const HC_W = 126, HC_H = 168, HC_R = 0.045 * HC_W, HC_D = 3.8 * HC_W, HC_T = 0.036 * HC_W, HC_BW = 0.06 * HC_W;
const HC_CX = CW / 2, HC_CY = CH / 2 - 2, HC_ASP = HC_H / HC_W, HC_DEG = Math.PI / 180;
const HC_AC = [0.5, 0.44];
const HC_EZ = -0.03 * HC_W, HC_ER = 0.26 * HC_W;
const HC_fr = x => x - Math.floor(x);
const HC_ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function HC_hash12(x, y) {
let a = HC_fr(x * 0.1031), b = HC_fr(y * 0.1031), c = HC_fr(x * 0.1031);
const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
a += d; b += d; c += d;
return HC_fr((a + b) * c);
}
const HC_h3 = [0, 0, 0];
function HC_hash32(x, y) {
let a = HC_fr(x * 0.1031), b = HC_fr(y * 0.1030), c = HC_fr(x * 0.0973);
const d = a * (b + 33.33) + b * (a + 33.33) + c * (c + 33.33);
a += d; b += d; c += d;
HC_h3[0] = HC_fr((a + b) * c); HC_h3[1] = HC_fr((a + c) * b); HC_h3[2] = HC_fr((b + c) * a);
}
function HC_spa(o, ph, m) {
const p = ph * TAU;
o[0] += m * (0.5 + 0.5 * Math.cos(p)); o[1] += m * (0.5 + 0.5 * Math.cos(p + 2.0944)); o[2] += m * (0.5 + 0.5 * Math.cos(p + 4.1888));
}
function HC_pose(u) {
const a = TAU * u / CYC;
const yaw = 24 * Math.sin(a), pitch = 11.5 * Math.sin(2 * a), roll = 1.6 * Math.sin(a);
const cy = Math.cos(yaw * HC_DEG), sy = Math.sin(yaw * HC_DEG), cp = Math.cos(pitch * HC_DEG), sp = Math.sin(pitch * HC_DEG);
const cr = Math.cos(roll * HC_DEG), sr = Math.sin(roll * HC_DEG);
const m = [cy, sy * sp, sy * cp, 0, cp, -sp, -sy, cy * sp, cy * cp];
const R = [
m[0] * cr + m[1] * sr, -m[0] * sr + m[1] * cr, m[2],
m[3] * cr + m[4] * sr, -m[3] * sr + m[4] * cr, m[5],
m[6] * cr + m[7] * sr, -m[6] * sr + m[7] * cr, m[8],
];
let lx = 0.36 * Math.cos(a) - 0.25 * Math.sin(a) + 0.28 * Math.sin(yaw * HC_DEG);
let ly = -0.42 + 0.14 * Math.sin(2 * a) - 0.20 * Math.sin(pitch * HC_DEG), lz = 0.84;
let n = Math.hypot(lx, ly, lz); lx /= n; ly /= n; lz /= n;
let hx = lx, hy = ly, hz = lz + 1; n = Math.hypot(hx, hy, hz); hx /= n; hy /= n; hz /= n;
const llx = R[0] * lx + R[3] * ly + R[6] * lz, lly = R[1] * lx + R[4] * ly + R[7] * lz;
return { a, yaw, pitch, R, L: [lx, ly, lz], Hv: [hx, hy, hz], Ll: [llx, lly], hover: -0.013 * HC_H * Math.sin(a), tilt: 0.016 * yaw + 0.012 * pitch };
}
function HC_proj(P, x, y, z) {
const R = P.R, wx = R[0] * x + R[1] * y + R[2] * z, wy = R[3] * x + R[4] * y + R[5] * z, wz = R[6] * x + R[7] * y + R[8] * z;
const s = HC_D / (HC_D - wz);
return [wx * s, wy * s];
}
function HC_ndot(R, x, y, z, v) {
return (R[0] * x + R[1] * y + R[2] * z) * v[0] + (R[3] * x + R[4] * y + R[5] * z) * v[1] + (R[6] * x + R[7] * y + R[8] * z) * v[2];
}
const HC_g = [0, 0];
function HC_box(x, y) {
const qx = Math.abs(x) - HC_W / 2 + HC_R, qy = Math.abs(y) - HC_H / 2 + HC_R;
if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); HC_g[0] = Math.sign(x) * qx / l; HC_g[1] = Math.sign(y) * qy / l; return l - HC_R; }
if (qx > qy) { HC_g[0] = Math.sign(x); HC_g[1] = 0; } else { HC_g[0] = 0; HC_g[1] = Math.sign(y); }
return Math.max(qx, qy) - HC_R;
}
function HC_pat(id, u, v, P, o, g) {
if (id === 3) { HC_ice(u, v, P, o, g); return; }
const yaw = P.yaw, tilt = P.tilt;
if (id === 1) {
const gx = u * 9, gy = v * 12, tx = Math.floor(gx), ty = Math.floor(gy), fx = gx - tx, fy = gy - ty;
const tm = HC_ss(0, 0.08, fx) * HC_ss(0, 0.08, 1 - fx) * HC_ss(0, 0.08, fy) * HC_ss(0, 0.08, 1 - fy);
const cph = HC_hash12(tx + 7.13, ty + 7.13);
const sh = Math.pow(0.5 + 0.5 * Math.cos(cph * 6.283 + yaw * 0.20 + P.pitch * 0.15), 2.2);
HC_spa(o, cph * 1.9 + tilt * 1.8, g * tm * (0.12 + 0.95 * sh));
const gl = (1 - tm) * 0.25 * g; o[0] += 0.95 * gl; o[1] += 0.98 * gl; o[2] += gl;
return;
}
if (id === 5) {
const d1 = Math.abs(Math.sin((u * 11 + v * 14.5) * Math.PI)), d2 = Math.abs(Math.sin((u * 11 - v * 14.5) * Math.PI));
const ridge = Math.max(1 - HC_ss(0, 0.24, d1), 1 - HC_ss(0, 0.24, d2));
const sw = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.cos((u * 5 - v * 6.5) * Math.PI + yaw * 0.18), 1.6);
HC_spa(o, u * 1.35 + v * 1.10 + tilt * 1.7, g * ridge * sw * 1.05);
return;
}
const dx = u - HC_AC[0], dy = (v - HC_AC[1]) * HC_ASP, ang = Math.atan2(dy, dx), rad = Math.hypot(dx, dy);
if (id === 2) {
const wave = Math.pow(0.5 + 0.5 * Math.sin(rad * 32 - ang * 4 + yaw * 0.18), 2.3);
HC_spa(o, rad * 2.1 - tilt * 1.5 + 0.18 * wave, g * (0.10 + 0.95 * wave));
return;
}
const rays = Math.pow(0.5 + 0.5 * Math.cos(ang * 24 + yaw * 0.14), 2.4);
const micro = 0.76 + 0.24 * Math.sin((u * 36 + v * 48) * Math.PI + yaw * 0.14);
HC_spa(o, ang / TAU + rad * 1.35 + tilt * 1.6, g * (0.10 + 0.95 * rays * micro));
}
const HC_ICE = (() => {
const t = [];
for (let ny = -1; ny <= 13; ny++) for (let nx = -1; nx <= 10; nx++) {
HC_hash32(nx + 31.7, ny + 31.7); const px = nx + 0.14 + 0.72 * HC_h3[0], py = ny + 0.14 + 0.72 * HC_h3[1];
HC_hash32(nx * 2.13 + 19.4, ny * 2.13 + 19.4);
let ax = (HC_h3[0] * 2 - 1) * 0.72, ay = (HC_h3[1] * 2 - 1) * 0.72, az = Math.sqrt(Math.max(0.12, 1 - ax * ax - ay * ay)); const l = Math.hypot(ax, ay, az);
t.push([px, py, ax / l, ay / l, az / l, HC_h3[2]]);
}
return t;
})();
function HC_ice(u, v, P, o, g) {
const gx = u * 10, gy = v * 13, cx = Math.floor(gx), cy = Math.floor(gy);
let d1 = 8, d2 = 8, b = null;
for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
const nx = cx + i, ny = cy + j;
if (nx < -1 || nx > 10 || ny < -1 || ny > 13) continue;
const e = HC_ICE[(ny + 1) * 12 + nx + 1], ex = gx - e[0], ey = gy - e[1], d = Math.sqrt(ex * ex + ey * ey);
if (d < d1) { d2 = d1; d1 = d; b = e; } else if (d < d2) d2 = d;
}
const R = P.R, H = P.Hv;
const ndh = clamp(Math.abs((R[0] * b[2] + R[1] * b[3] + R[2] * b[4]) * H[0] + (R[3] * b[2] + R[4] * b[3] + R[5] * b[4]) * H[1] + (R[6] * b[2] + R[7] * b[3] + R[8] * b[4]) * H[2]));
const spec = Math.pow(ndh, 7.5), flash = HC_ss(0.32, 0.88, spec);
const edge = Math.exp(-Math.pow((d2 - d1) / 0.07, 2)) * (0.28 + 0.85 * spec);
HC_spa(o, b[5] * 2.4 + P.tilt * 1.9 + 0.45 * ndh, g * (0.08 + 0.92 * flash));
const wv = g * (edge * 0.58 + Math.pow(ndh, 24) * 0.55); o[0] += 0.98 * wv; o[1] += 0.99 * wv; o[2] += wv;
}
function HC_silk(u1, v1, u2, v2, P, S, o) {
const a = P.a, gx = 0.025 * Math.sin(P.yaw * HC_DEG), gy = 0.020 * Math.sin(P.pitch * HC_DEG);
const f1 = Math.sin((u1 + gx) * 18 + v1 * 9 + a) * Math.cos((v1 + gy) * 14 - u1 * 7 - a);
const s1 = Math.pow(clamp(0.5 + 0.5 * f1), 3.2) * 0.24;
const f2 = Math.sin((u2 - gx * 1.3) * 24 - v2 * 13 - 2 * a) * Math.cos((v2 + gy * 1.2) * 19 + u2 * 11 + a);
const s2 = Math.pow(clamp(0.5 + 0.5 * f2), 3.6) * 0.22;
for (let c = 0; c < 3; c++) o[c] += (s1 * S.sand[0][c] + s2 * S.sand[1][c]) * S.sandG;
}
const HC_SEQ = (() => {
const t = [];
for (let ny = 0; ny < 19; ny++) for (let nx = 0; nx < 15; nx++) {
HC_hash32(nx + 17.3, ny + 17.3); const r = [HC_h3[0], HC_h3[1], HC_h3[2]], rad = 0.09 + 0.07 * HC_hash12(nx + 9.1, ny + 9.1);
HC_hash32(nx * 3.17 + 41, ny * 3.17 + 41);
let ax = HC_h3[0] * 2 - 1, ay = HC_h3[1] * 2 - 1, az = Math.abs(HC_h3[2] * 2 - 1) + 0.35; const l = Math.hypot(ax, ay, az);
t.push([r[0], r[1], r[2], rad, ax / l, ay / l, az / l]);
}
return t;
})();
function HC_seqFrame(P, S) {
const gx = 0.024 * Math.sin(P.yaw * HC_DEG), gy = 0.019 * Math.sin(P.pitch * HC_DEG), GX = 15, GY = 19, f = new Float32Array(GX * GY * 7);
for (let n = 0; n < GX * GY; n++) {
const q = HC_SEQ[n], r0 = q[0], r1 = q[1], r2 = q[2], nx = n % GX, ny = (n - nx) / GX, o = n * 7;
if (r0 < 0.08) { f[o + 3] = 0; continue; }
const sp = r1 > 0.65 ? 2 : 1, ph = r2 * TAU, zs = (r0 - 0.5) * 0.35;
f[o] = nx + 0.24 + 0.52 * r1 + gx * zs * GX + 0.14 * Math.sin(P.a * sp + ph);
f[o + 1] = ny + 0.24 + 0.52 * r2 + gy * zs * GY + 0.14 * Math.cos(P.a * sp + ph);
f[o + 2] = q[3];
const spec = Math.pow(clamp(Math.abs(HC_ndot(P.R, q[4], q[5], q[6], P.Hv))), 34);
const diff = 0.22 + 0.78 * clamp(Math.abs(HC_ndot(P.R, q[4], q[5], q[6], P.L)));
const br = (diff * 0.36 + spec * 1.75) * 1.15 * 0.85 * S.seqG, col = S.seqC[r1 < 0.35 ? 0 : r1 < 0.68 ? 1 : r1 < 0.85 ? 2 : 3];
f[o + 3] = 1; f[o + 4] = col[0] * br; f[o + 5] = col[1] * br; f[o + 6] = col[2] * br;
}
P.sq = f; P.sg = [gx, gy];
}
function HC_seq(u, v, P, S, o) {
const f = P.sq, GX = 15, GY = 19;
const qx = (u + P.sg[0]) * GX, qy = (v + P.sg[1]) * GY, bx = Math.floor(qx - 0.5), by = Math.floor(qy - 0.5);
for (let j = 0; j <= 1; j++) for (let i = 0; i <= 1; i++) {
const nx = bx + i, ny = by + j;
if (nx < 0 || nx >= GX || ny < 0 || ny >= GY) continue;
const k = (ny * GX + nx) * 7;
if (!f[k + 3]) continue;
const ddx = f[k] - qx, ddy = f[k + 1] - qy, d2 = ddx * ddx + ddy * ddy, rad = f[k + 2];
if (d2 > rad * rad * 8) continue;
const spot = Math.exp(-d2 / (2 * rad * rad));
o[0] += f[k + 4] * spot; o[1] += f[k + 5] * spot; o[2] += f[k + 6] * spot;
}
}
function HC_star(x, y, r, n, m) {
const an = Math.PI / n, en = Math.PI / m, acx = Math.cos(an), acy = Math.sin(an), ecx = Math.cos(en), ecy = Math.sin(en);
const at = Math.atan2(x, y), bn = ((at % (2 * an)) + 2 * an) % (2 * an) - an, l = Math.hypot(x, y);
let px = l * Math.cos(bn) - r * acx, py = l * Math.abs(Math.sin(bn)) - r * acy;
const t = clamp(-(px * ecx + py * ecy), 0, r * acy / ecy);
px += ecx * t; py += ecy * t;
return Math.hypot(px, py) * Math.sign(px);
}
function HC_esdf(S, x, y) {
const e = S.em;
if (e === 'orb') return Math.hypot(x, y) - HC_ER * 0.78;
if (e === 'crystal') return HC_star(x, y / 1.35, HC_ER * 0.8, 4, 2) * 1.1;
if (e === 'hex') return HC_star(x, y, HC_ER * 0.9, 6, 2);
if (e === 'star8') return HC_star(x, y, HC_ER, 8, 5.2);
if (e === 'star4') return HC_star(x, y, HC_ER, 4, 3.3);
return HC_star(x, y, HC_ER, 5, 3.4);
}
function HC_emblem(S, P, x, y, o, res) {
if (x * x + y * y > HC_ER * HC_ER * (S.em === 'orb' ? 1.5 : 1.25)) return;
const sd = HC_esdf(S, x, y);
if (sd > 1.5) return;
let nx, ny, nz;
if (S.em === 'orb') {
const r0 = HC_ER * 0.78, rx = x / r0, ry = y / r0; nx = rx * 0.85; ny = ry * 0.85; nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
} else {
const e = 0.6, gx = HC_esdf(S, x + e, y) - sd, gy = HC_esdf(S, x, y + e) - sd, gl = Math.hypot(gx, gy) || 1;
nx = 0.95 * gx / gl; ny = 0.95 * gy / gl; nz = 1;
}
const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
const diff = 0.3 + 0.7 * Math.max(0, HC_ndot(P.R, nx, ny, nz, P.L)), spec = Math.pow(Math.max(0, HC_ndot(P.R, nx, ny, nz, P.Hv)), 36);
const t = S.emT, rim = sd > -1.4 ? 0.55 : 1;
const c = [t[0] * (0.25 + 0.75 * diff) * rim + spec * 1.1, t[1] * (0.25 + 0.75 * diff) * rim + spec * 1.1, t[2] * (0.25 + 0.75 * diff) * rim + spec * 1.1];
HC_spa(c, Math.atan2(ny, nx) / TAU + P.tilt * 1.4, 0.16);
if (S.em === 'orb') {
const rr0 = Math.abs(Math.hypot(x, (y + x * 0.35) * 3.2) - HC_ER * 1.05);
if (rr0 < 2.2 && !(sd < 0 && y + x * 0.35 < 0)) { const k = 1 - rr0 / 2.2; for (let i = 0; i < 3; i++) c[i] = c[i] * (1 - k) + (t[i] * 0.9 + spec * 0.4) * k; }
}
const a = clamp(0.5 - sd * res);
for (let i = 0; i < 3; i++) o[i] = o[i] * (1 - a) + c[i] * a;
}
function HC_render(S, P, u, res) {
const ow = Math.ceil(CW * res), oh = Math.ceil(CH * res);
if (!S.c || S.c.width !== ow || S.c.height !== oh) { S.c = document.createElement('canvas'); S.c.width = ow; S.c.height = oh; S.img = S.c.getContext('2d').createImageData(ow, oh); S.u = null; }
if (S.u === u && S.res === res) return;
S.u = u; S.res = res;
const sx0 = HC_CX, sy0 = HC_CY + P.hover;
let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
for (const z of [0, -HC_T]) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
const [px, py] = HC_proj(P, sx * HC_W / 2, sy * HC_H / 2, z);
x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
}
const bx0 = Math.max(0, Math.floor((sx0 + x0 - 2) * res)), by0 = Math.max(0, Math.floor((sy0 + y0 - 2) * res));
const bx1 = Math.min(ow, Math.ceil((sx0 + x1 + 2) * res)), by1 = Math.min(oh, Math.ceil((sy0 + y1 + 2) * res));
S.bb = [bx0, by0, bx1 - bx0, by1 - by0];
const R = P.R, d = S.img.data;
if (S.sandG > 0) HC_seqFrame(P, S);
const ox = R[6] * HC_D, oy = R[7] * HC_D, oz = R[8] * HC_D;
const o = [0, 0, 0], ob = [0, 0, 0];
const comp = z => HC_D / (HC_D - z);
const cB = comp(-0.082 * HC_W), c1 = comp(-0.058 * HC_W), c2 = comp(-0.036 * HC_W), cE = comp(HC_EZ);
const fn = [R[2], R[5], R[8]];
const faceSpec = Math.pow(Math.max(0, fn[0] * P.Hv[0] + fn[1] * P.Hv[1] + fn[2] * P.Hv[2]), 50);
const sweep = 0.70 + P.yaw / 24 * 0.6;
const rim = S.rim, base0 = S.base[0], base1 = S.base[1];
for (let iy = by0; iy < by1; iy++) for (let ix = bx0; ix < bx1; ix++) {
const sx = (ix + 0.5) / res - sx0, sy = (iy + 0.5) / res - sy0, sz = -HC_D;
const dx = R[0] * sx + R[3] * sy + R[6] * sz, dy = R[1] * sx + R[4] * sy + R[7] * sz, dz = R[2] * sx + R[5] * sy + R[8] * sz;
const at = z => (z - oz) / dz;
const t0 = at(0), px = ox + t0 * dx, py = oy + t0 * dy;
const sd0 = HC_box(px, py), gX = HC_g[0], gY = HC_g[1];
const af = clamp(0.5 - sd0 * res);
let ab = 0;
if (af < 1) {
const tb = at(-HC_T), sdb = HC_box(ox + tb * dx, oy + tb * dy);
ab = clamp(0.5 - sdb * res);
if (ab > 0) {
const sh = 0.35 + 0.65 * Math.abs(HC_ndot(R, HC_g[0], HC_g[1], 0, P.L)), sp = Math.pow(Math.abs(HC_ndot(R, HC_g[0], HC_g[1], 0, P.Hv)), 12) * 0.5;
for (let c = 0; c < 3; c++) ob[c] = rim[c] * 0.42 * sh + sp;
}
}
const off = (iy * ow + ix) * 4;
if (af <= 0 && ab <= 0) { d[off + 3] = 0; continue; }
if (af > 0) {
const u0 = 0.5 + px / HC_W, v0 = 0.5 + py / HC_H;
o[0] = o[1] = o[2] = 0;
if (sd0 < -HC_BW + 0.5) {
const tB = at(-0.082 * HC_W);
let ub = 0.5 + (ox + tB * dx) * cB / HC_W, vb = 0.5 + (oy + tB * dy) * cB / HC_H;
ub = clamp(0.5 + (ub - 0.5) / 1.07); vb = clamp(0.5 + (vb - 0.5) / 1.07);
const rd = Math.hypot(ub - HC_AC[0], (vb - HC_AC[1]) * HC_ASP), lift = Math.max(0, 1 - rd * 1.6) * 0.35;
for (let c = 0; c < 3; c++) o[c] = base0[c] + (base1[c] - base0[c]) * vb + lift * S.glowC[c];
HC_pat(S.pat, ub, vb, P, o, 0.52 * S.bgG);
const qx = (ub - HC_AC[0]) * HC_W + P.Ll[0] * 5.5, qy = (vb - HC_AC[1]) * HC_H + P.Ll[1] * 5.5;
if (qx * qx + qy * qy < HC_ER * HC_ER * 1.6) {
const shd = clamp(0.5 - HC_esdf(S, qx, qy) / 5);
for (let c = 0; c < 3; c++) o[c] *= 1 - 0.5 * shd;
}
if (S.sandG > 0) {
const t1 = at(-0.058 * HC_W), t2 = at(-0.036 * HC_W);
const u1 = 0.5 + (ox + t1 * dx) * c1 / HC_W, v1 = 0.5 + (oy + t1 * dy) * c1 / HC_H;
HC_silk(u1, v1, 0.5 + (ox + t2 * dx) * c2 / HC_W, 0.5 + (oy + t2 * dy) * c2 / HC_H, P, S, o);
HC_seq(u1, v1, P, S, o);
}
const tE = at(HC_EZ);
HC_emblem(S, P, (ox + tE * dx) * cE + (0.5 - HC_AC[0]) * HC_W, (oy + tE * dy) * cE + (0.5 - HC_AC[1]) * HC_H, o, res);
HC_pat(S.pat, u0, v0, P, o, S.topG);
if (v0 > 0.855 && v0 < 0.915 && u0 > 0.2 && u0 < 0.8) {
const edge = Math.min(v0 - 0.855, 0.915 - v0, (u0 - 0.2) * HC_W / HC_H, (0.8 - u0) * HC_W / HC_H) * HC_H;
for (let c = 0; c < 3; c++) o[c] = o[c] * 0.3 + rim[c] * (edge < 1 ? 0.6 : 0.06);
for (let j = -1; j <= 1; j++) {
const gd = Math.hypot((u0 - 0.5 - j * 0.07) * HC_W, (v0 - 0.885) * HC_H);
if (gd < 2.6) { const k = clamp(2.6 - gd); HC_spa(o, j * 0.3 + P.tilt * 2, 0.9 * k); }
}
}
const inner = clamp((sd0 + HC_BW + 2.5) / 2.5);
for (let c = 0; c < 3; c++) o[c] *= 1 - 0.45 * inner;
}
if (sd0 > -HC_BW - 0.5) {
const t = clamp(-sd0 / HC_BW), sl = t < 0.3 ? 1.4 : t > 0.72 ? -1.1 : 0;
let nx = gX * sl * 0.7, ny = gY * sl * 0.7, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
const diff = Math.max(0, HC_ndot(R, nx, ny, nz, P.L)), sp = Math.pow(Math.max(0, HC_ndot(R, nx, ny, nz, P.Hv)), 28);
const groove = Math.abs(t - 0.5) < 0.06 ? 0.55 : 1;
const f = [0, 0, 0];
for (let c = 0; c < 3; c++) f[c] = (rim[c] * (0.22 + 0.78 * diff) + sp * 1.2) * groove;
HC_spa(f, u0 * 1.5 + v0 + P.tilt * 1.8, 0.12);
const fa = clamp((sd0 + HC_BW + 0.5) * res);
for (let c = 0; c < 3; c++) o[c] = o[c] * (1 - fa) + f[c] * fa;
}
const gl = Math.exp(-Math.pow((u0 * 0.85 + v0 * 0.55 - sweep) / 0.09, 2)) * 0.2 + faceSpec * 0.12;
for (let c = 0; c < 3; c++) o[c] += gl;
}
const A = af + (1 - af) * ab;
for (let c = 0; c < 3; c++) {
let v = (o[c] * af + ob[c] * (1 - af) * ab) / (A || 1);
if (v > 0.85) v = 0.85 + 0.15 * (1 - Math.exp(-(v - 0.85) / 0.15));
d[off + c] = Math.max(0, v) * 255;
}
d[off + 3] = A * 255;
}
S.c.getContext('2d').putImageData(S.img, 0, 0, S.bb[0], S.bb[1], S.bb[2], S.bb[3]);
}
function HC_glints(k, S, P) {
const pts = [[-HC_W / 2 + HC_BW * 0.5, -HC_H / 2 + HC_BW * 0.5, 0, 2, 0.3], [HC_W / 2 - HC_BW * 0.5, HC_H / 2 - HC_BW * 0.5, 0, 2, 3.4], [0, (HC_AC[1] - 0.5) * HC_H - HC_ER * 0.95, HC_EZ, 3, 1.7]];
k.save(); k.globalCompositeOperation = 'lighter'; k.lineCap = 'round';
for (const [x, y, z, f, ph] of pts) {
const I = Math.pow(0.5 + 0.5 * Math.sin(P.a * f + ph), 6);
if (I < 0.02) continue;
const [px, py] = HC_proj(P, x, y, z), X = HC_CX + px, Y = HC_CY + P.hover + py, L = 3 + 9 * I;
glow(k, X, Y, 8 * I + 2, '255,255,255', 0.5 * I);
k.strokeStyle = `rgba(255,255,255,${(0.85 * I).toFixed(3)})`; k.lineWidth = 1;
k.beginPath(); k.moveTo(X - L, Y); k.lineTo(X + L, Y); k.moveTo(X, Y - L * 0.8); k.lineTo(X, Y + L * 0.8); k.stroke();
}
k.restore();
}
function HC_cell(S) {
S.glowC = S.glow.split(',').map(x => +x / 255);
return (k, w, h, u) => {
const P = HC_pose(u), T = k.getTransform(), dev = Math.hypot(T.a, T.b);
const res = Math.min(1.5, Math.max(1, Math.round(dev * 4) / 4));
const bg = k.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#0d0d16'); bg.addColorStop(1, '#050509');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
glow(k, HC_CX, HC_CY, 200, S.glow, 0.20);
const sh = k.createRadialGradient(0, 0, 0, 0, 0, 1);
sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
k.save(); k.translate(HC_CX + P.yaw * 0.5, HC_CY + HC_H / 2 + 8); k.scale(64, 6.5); k.fillStyle = sh; k.beginPath(); k.arc(0, 0, 1, 0, TAU); k.fill(); k.restore();
HC_render(S, P, u, res);
const b = S.bb;
if (b[2] > 0 && b[3] > 0) k.drawImage(S.c, b[0], b[1], b[2], b[3], b[0] / res, b[1] / res, b[2] / res, b[3] / res);
HC_glints(k, S, P);
};
}
const HC_GOLD = [1.0, 0.80, 0.46], HC_SILV = [0.84, 0.88, 0.95];
const HC_hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const CUBE_WORDS = ['规划', '设计', '开发', '运营'];
const CUBE_DESC = ['把问题拆开，排好先后顺序', '画出让人想伸手去点的界面', '又快又稳地把它做出来', '上线之后也一直陪着你'];
const CUBE_STEP = 1.6, CUBE_ROLL = 0.9;
const CUBE_roll = UXA_bz(.5, -.25, .3, 1.3);
CELLS[0] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 22);
txt(k, '我们做什么', 30, 38, `700 12px ${SANS}`, UX.ink3);
const n = Math.floor(u / CUBE_STEP), fr = u - n * CUBE_STEP;
const e = CUBE_roll(clamp(fr / CUBE_ROLL)), lit = inOut3(clamp(fr / CUBE_ROLL));
const idx = n % 4, prev = (n + 3) % 4, ang = (n - 1 + e) * 90;
const X0 = 30, X1 = 462, FW = X1 - X0, FH = 72, R = 36, cx = (X0 + X1) / 2, cy = 88, P = 520;
const faces = [];
for (let i = 0; i < 4; i++) {
const ph = ((((ang - 90 * i) % 360) + 540) % 360 - 180) * Math.PI / 180, c = Math.cos(ph), s = Math.sin(ph);
if (c > 0.02) faces.push({ i, c, s });
}
faces.sort((a, b) => a.c - b.c);
for (const f of faces) {
const zT = R * f.c + R * f.s - R, zB = R * f.c - R * f.s - R;
const sT = P / (P - zT), sB = P / (P - zB);
const yT = cy + (R * f.s - R * f.c) * sT, yB = cy + (R * f.s + R * f.c) * sB;
const hh = yB - yT;
if (hh < 0.5) continue;
k.save(); k.translate(cx, (yT + yB) / 2); k.scale((sT + sB) / 2, hh / FH);
const odd = f.i % 2 === 1;
k.fillStyle = odd ? UX.accent : UX.ink; rr(k, -FW / 2, -FH / 2, FW, FH, 16); k.fill();
k.letterSpacing = '-2px';
txt(k, CUBE_WORDS[f.i], -FW / 2 + 18, 2, `800 42px ${SANS}`, odd ? '#FFFFFF' : UX.page, 'left', 'middle');
k.letterSpacing = '0px';
const on = f.i === idx ? lit : f.i === prev ? 1 - lit : 0;
if (on < 1) { k.fillStyle = `rgba(0,0,0,${0.45 * (1 - on)})`; rr(k, -FW / 2, -FH / 2, FW, FH, 16); k.fill(); }
k.restore();
}
k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
for (let j = 0; j < 2; j++) {
const by = j ? 91 : 52, mx = 492, my = by + 16.5;
k.fillStyle = UX.surface2; rr(k, 474, by, 36, 33, 11); k.fill();
k.strokeStyle = UX.ink; k.beginPath();
if (j) { k.moveTo(mx - 4.5, my - 2.2); k.lineTo(mx, my + 2.3); k.lineTo(mx + 4.5, my - 2.2); }
else { k.moveTo(mx - 4.5, my + 2.2); k.lineTo(mx, my - 2.3); k.lineTo(mx + 4.5, my + 2.2); }
k.stroke();
}
const q = UXA_spring(clamp(fr / 0.7)), op = clamp(fr / 0.4), F = `600 16px ${SANS}`;
k.save(); k.beginPath(); k.rect(30, 134, 470, 26); k.clip();
if (op < 1) { k.globalAlpha = 1 - op; txt(k, CUBE_DESC[prev], 30, 153 - 26 * q, F, UX.ink2); }
k.globalAlpha = op; txt(k, CUBE_DESC[idx], 30, 153 + 26 * (1 - q), F, UX.ink2);
k.restore();
const dq = UXA_spring(clamp(fr / 0.4)), dc = clamp(fr / 0.3);
for (let i = 0; i < 4; i++) {
let sc = 1, t = 0;
if (i === idx) { sc = 1 + 0.3 * dq; t = dc; } else if (i === prev) { sc = 1.3 - 0.3 * dq; t = 1 - dc; }
k.fillStyle = rgba(lerpC([215, 215, 216], [22, 21, 27], t), 1);
k.beginPath(); k.arc(43 + i * 32, 178, 4 * sc, 0, TAU); k.fill();
}
k.fillStyle = UX.line; rr(k, 162, 176.5, 347, 3, 1.5); k.fill();
k.fillStyle = UX.accent; rr(k, 162, 176.5, 347 * (fr / CUBE_STEP), 3, 1.5); k.fill();
};
const BADGE_TEXTS = ['SCROLL TO EXPLORE • SCROLL TO EXPLORE • ', 'OPEN FOR PROJECTS • 2026 • OPEN • ', 'MADE WITH CARE • LUCIANLABS • '];
const BADGE_CLICKS = [1.8, 3.0, 4.2];
const BADGE_CX = 112, BADGE_CY = 104, BADGE_R = 84;
const BADGE_KF = [[0, 590, 240], [0.6, 590, 240], [1.2, 132, 122], [1.8, 126, 116], [3.0, 120, 122], [4.2, 130, 114], [4.6, 134, 120], [5.2, 590, 240]];
const BADGE_path = u => UXA_path(BADGE_KF, u);
const BADGE_SIM = (() => {
const N = 768, dt = CYC / N, V = new Float32Array(N + 1), A = new Float32Array(N + 1);
let vel = 18, ang = 0, ci = 0, tin = -1, tout = -1, was = false;
for (let j = 0; j <= N; j++) {
const t = j * dt;
if (j > 0) {
const [x, y] = BADGE_path(t), hov = Math.hypot(x - BADGE_CX, y - BADGE_CY) < BADGE_R;
if (hov && !was) tin = t; if (!hov && was) tout = t; was = hov;
const target = hov ? 150 : 18, kk = target > vel ? 0.06 : 0.025;
vel += (target - vel) * (1 - Math.pow(1 - kk, dt * 60));
while (ci < BADGE_CLICKS.length && BADGE_CLICKS[ci] <= t) { vel += 120; ci++; }
}
const ve = mix(vel, 18, resetK(t));
if (j > 0) ang += ve * dt;
V[j] = ve; A[j] = ang;
}
const f = Math.max(1, Math.round(A[N] / 360)) * 360 / A[N];
for (let j = 0; j <= N; j++) A[j] *= f;
return { V, A, N, tin, tout };
})();
const BADGE_at = (arr, u) => { const N = BADGE_SIM.N, x = clamp(u / CYC) * N, i = Math.min(N - 1, Math.floor(x)); return arr[i] + (arr[i + 1] - arr[i]) * (x - i); };
CELLS[1] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 22);
const S = BADGE_SIM, cx = BADGE_CX, cy = BADGE_CY, R = BADGE_R;
k.fillStyle = UX.surface2; k.beginPath(); k.arc(cx, cy, R, 0, TAU); k.fill();
k.fillStyle = UX.surface; k.beginPath(); k.arc(cx, cy, R * 0.566, 0, TAU); k.fill();
k.strokeStyle = UX.line; k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R - 0.5, 0, TAU); k.stroke();
let nc = 0; for (const t of BADGE_CLICKS) if (u >= t) nc++;
const tc = nc ? BADGE_CLICKS[nc - 1] : -9, str = BADGE_TEXTS[nc % 3];
const rot = BADGE_at(S.A, u) * Math.PI / 180, rT = 86 * R / 109, span = 532 / 540.4 * TAU, N = str.length;
k.font = `800 12px ${MONO}`; k.fillStyle = UX.ink; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
for (let i = 0; i < N; i++) {
const op = nc ? clamp((u - tc - 0.12 - i * 0.022) / 0.25) : 1;
if (op <= 0 || str[i] === ' ') continue;
const th = Math.PI + (i + 0.5) * span / N + rot;
k.save(); k.globalAlpha = op; k.translate(cx + Math.cos(th) * rT, cy + Math.sin(th) * rT); k.rotate(th + Math.PI / 2);
k.fillText(str[i], 0, 0); k.restore();
}
const [px, py] = BADGE_path(u), hov = Math.hypot(px - cx, py - cy) < R;
const hp = hov ? UXA_spring(clamp((u - S.tin) / 0.5)) : 1 - UXA_spring(clamp((u - S.tout) / 0.5));
const ap = hov ? UXA_spring(clamp((u - S.tin) / 0.6)) : 1 - UXA_spring(clamp((u - S.tout) / 0.6));
let sc = 1 + 0.06 * hp;
const pt = (u - tc) / 0.6;
if (pt >= 0 && pt < 1) sc = pt < 0.3 ? mix(sc, 0.78, UXA_spring(pt / 0.3)) : mix(0.78, sc, UXA_spring((pt - 0.3) / 0.7));
const cr = 39 * R / 109;
k.save(); k.translate(cx, cy); k.scale(sc, sc);
k.fillStyle = UX.ink; k.beginPath(); k.arc(0, 0, cr, 0, TAU); k.fill();
k.rotate((-45 + 45 * ap) * Math.PI / 180); k.scale(23 / 24, 23 / 24); k.translate(-12, -12);
k.strokeStyle = UX.page; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(5, 12); k.lineTo(19, 12); k.moveTo(13, 6); k.lineTo(19, 12); k.lineTo(13, 18); k.stroke();
k.restore();
txt(k, '每按一次换一段文字', 236, 40, `700 12px ${SANS}`, UX.ink3);
txt(k, '转速', 236, 78, `700 12px ${SANS}`, UX.ink3);
txt(k, `${Math.round(BADGE_at(S.V, Math.floor(u / 0.12) * 0.12))}°/s`, 268, 80, `700 24px ${MONO}`, UX.ink);
txt(k, '近 3 秒', 509, 78, `600 10px ${SANS}`, UX.ink3, 'right');
const GX = 236, GW = 273, GY = 176, GH = 80;
k.strokeStyle = UX.line; k.lineWidth = 1;
for (let j = 0; j <= 3; j++) { const y = Math.round(GY - j * GH / 3) + 0.5; k.beginPath(); k.moveTo(GX, y); k.lineTo(GX + GW, y); k.stroke(); }
k.beginPath();
for (let j = 0; j <= 90; j++) {
const tt = (((u - 3 + j * 3 / 90) % CYC) + CYC) % CYC, v = BADGE_at(S.V, tt), x = GX + j / 90 * GW, y = GY - Math.min(1, v / 300) * GH;
j ? k.lineTo(x, y) : k.moveTo(x, y);
}
k.strokeStyle = UX.accent; k.lineWidth = 2; k.stroke();
k.lineTo(GX + GW, GY); k.lineTo(GX, GY); k.closePath(); k.fillStyle = UX.accentSoft; k.fill();
let press = 0; for (const t of BADGE_CLICKS) press = Math.max(press, pingPong(u, t - 0.1, t, t + 0.02, t + 0.14));
for (const t of BADGE_CLICKS) ripple(k, BADGE_path(t)[0], BADGE_path(t)[1], (u - t) / 0.5);
cursor(k, px, py, press);
};
const SCAT_WORD = 'PLAYFUL';
const SCAT_EV = [[1.0, 1], [3.4, 1], [4.5, 0]];
const SCAT_KF = [[0, 590, 240], [0.3, 590, 240], [0.9, 140, 182], [1.0, 140, 182], [2.9, 282, 96], [3.4, 270, 92], [4.0, 392, 182], [4.5, 392, 182], [5.3, 590, 240]];
const SCAT_path = u => UXA_path(SCAT_KF, u);
const SCAT_oklch = (L, C, hd) => {
const hr = hd * Math.PI / 180, a = C * Math.cos(hr), b = C * Math.sin(hr);
const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
return lin.map(v => { v = clamp(v); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); });
};
const SCAT_COL = Array.from(SCAT_WORD, (_, i) => rgba(lerpC(SCAT_oklch(0.62, 0.2, 20 + i * 48), [22, 21, 27], 0.15), 1));
const SCAT_TOP = 46, SCAT_FLOOR = 160, SCAT_FONT = `900 64px ${SANS}`;
let SCAT_SIM = null;
const SCAT_build = k => {
k.font = SCAT_FONT;
const ws = Array.from(SCAT_WORD, ch => k.measureText(ch).width);
const tot = ws.reduce((a, b) => a + b, 0) + 2 * (ws.length - 1), bx = [];
let x0 = (CW - tot) / 2;
ws.forEach(w => { bx.push(x0); x0 += w + 2; });
const F = 384, X = new Float32Array((F + 1) * 21);
const L = ws.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, free: -1 }));
let ev = 0;
for (let f = 0; f <= F; f++) {
const t = f / 60;
if (f > 0) {
while (ev < SCAT_EV.length && SCAT_EV[ev][0] <= t) {
const [t0, type] = SCAT_EV[ev];
L.forEach((l, i) => {
if (!type) { l.free = -1; return; }
const s = ev * 17 + i * 3, a = hash(s + 1) * TAU, sp = 7 + hash(s + 2) * 7;
l.vx = Math.cos(a) * sp; l.vy = Math.sin(a) * sp - 3; l.vr = (hash(s + 3) - 0.5) * 30; l.free = t0 + 1.3 + i * 0.07;
});
ev++;
}
L.forEach((l, i) => {
if (t < l.free) {
l.vy += 0.05; l.vx *= 0.985; l.vy *= 0.985; l.vr *= 0.98;
const X0 = bx[i] + l.x, Y0 = SCAT_TOP + l.y;
if ((X0 < 6 && l.vx < 0) || (X0 + ws[i] > CW - 6 && l.vx > 0)) l.vx *= -0.8;
if ((Y0 < 6 && l.vy < 0) || (Y0 + 64 > SCAT_FLOOR && l.vy > 0)) l.vy *= -0.75;
} else {
l.vx += -l.x * 0.06; l.vy += -l.y * 0.06; l.vr += -l.r * 0.06;
l.vx *= 0.8; l.vy *= 0.8; l.vr *= 0.8;
}
l.x += l.vx; l.y += l.vy; l.r += l.vr;
if (!(t < l.free || Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.r) > 0.1 || Math.abs(l.vx) + Math.abs(l.vy) > 0.05)) { l.x = l.y = l.r = l.vx = l.vy = l.vr = 0; }
});
}
L.forEach((l, i) => { const o = f * 21 + i * 3; X[o] = l.x; X[o + 1] = l.y; X[o + 2] = l.r; });
}
return { ws, bx, X, F };
};
CELLS[2] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
k.drawImage(layer('SCAT_dots', g => {
g.fillStyle = 'rgba(22,21,27,.1)';
for (let y = 9; y < CH; y += 18) for (let x = 9; x < CW; x += 18) { g.beginPath(); g.arc(x, y, 1, 0, TAU); g.fill(); }
}), 0, 0);
if (!SCAT_SIM) SCAT_SIM = SCAT_build(k);
const S = SCAT_SIM, fx = clamp(u / CYC) * S.F, f0 = Math.min(S.F - 1, Math.floor(fx)), ft = fx - f0;
k.font = SCAT_FONT; k.textAlign = 'center'; k.textBaseline = 'middle';
for (let i = 0; i < S.ws.length; i++) {
const a = f0 * 21 + i * 3, b = a + 21;
const x = mix(S.X[a], S.X[b], ft), y = mix(S.X[a + 1], S.X[b + 1], ft), r = mix(S.X[a + 2], S.X[b + 2], ft);
k.save(); k.translate(S.bx[i] + S.ws[i] / 2 + x, SCAT_TOP + 32 + y); k.rotate(r * Math.PI / 180);
k.fillStyle = SCAT_COL[i]; k.fillText(SCAT_WORD[i], 0, 3); k.restore();
}
const pr = t => pingPong(u, t - 0.1, t, t + 0.02, t + 0.2);
[[20, '飞散', UX.ink, UX.page, pr(1.0)], [275, '归位', UX.surface2, UX.ink, pr(4.5)]].forEach(([x, s, bg, fg, p]) => {
const sc = 1 - 0.06 * p;
k.save(); k.translate(x + 122, 181); k.scale(sc, sc);
k.fillStyle = bg; rr(k, -122, -15, 244, 30, 11); k.fill();
txt(k, s, 0, 1, `700 13px ${SANS}`, fg, 'center', 'middle'); k.restore();
});
const [px, py] = SCAT_path(u);
let press = 0; for (const [t] of SCAT_EV) press = Math.max(press, pr(t));
for (const [t] of SCAT_EV) ripple(k, SCAT_path(t)[0], SCAT_path(t)[1], (u - t) / 0.5);
cursor(k, px, py, press);
};
const CAP_SCRIPT = [['今天', '我们', '只改了', '*一个*', '按钮'], ['结果', '注册量', '*翻了一倍*']];
const CAP_T0 = 0.25;
const CAP_TL = (() => {
let t = 0.3; const lines = [];
CAP_SCRIPT.forEach((sent, si) => {
const start = t;
const words = sent.map((wd, wi) => {
const em = wd[0] === '*'; if (em) t += 0.12;
const at = t; t += 0.30 + (em ? 0.22 : 0) + hash(si * 10 + wi + 5) * 0.08;
return { text: em ? wd.slice(1, -1) : wd, em, at };
});
lines.push({ start, end: t + 0.8 * 0.6, words });
t += 0.8;
});
return { lines, total: t };
})();
const CAP_pop = UXA_bz(.3, 1.6, .5, 1), CAP_em = UXA_bz(.3, 1.4, .5, 1), CAP_out = UXA_bz(.6, 0, .3, 1);
let CAP_W = null;
CELLS[3] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const F = `900 24px ${SANS}`;
if (!CAP_W) { k.font = F; CAP_W = CAP_TL.lines.map(l => l.words.map(x => k.measureText(x.text).width)); }
const pos = u - CAP_T0, playing = pos >= 0 && pos < CAP_TL.total;
k.drawImage(layer('CAP_scr', g => {
g.save(); rr(g, 10, 10, 519, 146, 16); g.clip();
g.fillStyle = '#0B0C12'; g.fillRect(10, 10, 519, 146);
let gr = g.createRadialGradient(166, 54, 0, 166, 54, 230); gr.addColorStop(0, '#3A2F7A'); gr.addColorStop(1, 'rgba(58,47,122,0)'); g.fillStyle = gr; g.fillRect(10, 10, 519, 146);
gr = g.createRadialGradient(425, 127, 0, 425, 127, 210); gr.addColorStop(0, '#0E6B63'); gr.addColorStop(1, 'rgba(14,107,99,0)'); g.fillStyle = gr; g.fillRect(10, 10, 519, 146);
g.restore();
g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, 22, 22, 84, 20, 10); g.fill();
txt(g, '设计复盘 · 02', 64, 32.5, `700 11px ${SANS}`, 'rgba(255,255,255,.8)', 'center', 'middle');
}), 0, 0);
k.save(); rr(k, 10, 10, 519, 146, 16); k.clip();
let tk = 0;
if (playing) { const p = pos / 0.5, fr = p - Math.floor(p); tk = (Math.floor(p) % 2 ? 1 - fr : fr); tk = 0.5 - 0.5 * Math.cos(tk * Math.PI); }
k.save(); k.translate(270, 126 - 2 * tk); k.rotate(0.6 * tk * Math.PI / 180); k.globalAlpha = 0.9;
let gp = k.createLinearGradient(0, -47, 0, 47); gp.addColorStop(0, '#5B4FA8'); gp.addColorStop(1, '#2E2867');
k.fillStyle = gp; k.beginPath(); k.moveTo(-41.5, 47); k.lineTo(-41.5, 0); k.arc(0, 0, 41.5, Math.PI, 0); k.lineTo(41.5, 47); k.closePath(); k.fill();
gp = k.createLinearGradient(0, -78, 0, -44); gp.addColorStop(0, '#7C6FD0'); gp.addColorStop(1, '#4A3F96');
k.fillStyle = gp; k.beginPath(); k.arc(0, -61, 17, 0, TAU); k.fill();
k.restore();
const drawLine = (li, lineAlpha, q) => {
const L = CAP_TL.lines[li], ws = CAP_W[li], tot = ws.reduce((a, b) => a + b, 0) + 7 * (ws.length - 1);
let x = 270 - tot / 2;
k.save();
if (q > 0) { k.translate(270, 108); k.translate(0, -26 * q); k.scale(1, Math.max(0.02, Math.cos(70 * q * Math.PI / 180))); k.translate(-270, -108); }
k.font = F; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
L.words.forEach((wd, i) => {
const cx = x + ws[i] / 2; x += ws[i] + 7;
const dt = pos - wd.at; if (dt < 0) return;
const op = clamp(dt / 0.15) * lineAlpha;
let sc, ty = 0, rot = 0, col = '#FFFFFF';
if (wd.em) {
const p = clamp(dt / 0.6);
if (p < 0.45) { const e = CAP_em(p / 0.45); sc = mix(0.4, 1.45, e); rot = -3 * e; }
else { const e = CAP_em((p - 0.45) / 0.55); sc = mix(1.45, 1, e); rot = -3 * (1 - e); col = rgba(lerpC([255, 255, 255], [255, 224, 102], e), 1); }
} else { const e = CAP_pop(clamp(dt / 0.35)); sc = mix(0.6, 1, e); ty = 12 * (1 - e); }
k.save(); k.translate(cx, 126 + ty); k.rotate(rot * Math.PI / 180); k.scale(sc, sc);
k.globalAlpha = op * 0.45; k.fillStyle = '#000'; k.fillText(wd.text, 0, 10);
k.globalAlpha = op; k.fillStyle = col; k.fillText(wd.text, 0, 8);
k.restore();
});
k.restore();
};
CAP_TL.lines.forEach((L, li) => {
if (pos >= L.start && pos < L.end) drawLine(li, 1, 0);
else if (pos >= L.end && pos < L.end + 0.45) { const o = pos - L.end; drawLine(li, 1 - clamp(o / 0.35), CAP_out(o / 0.45)); }
});
k.restore();
k.fillStyle = UX.ink; k.beginPath(); k.arc(30, 182, 17, 0, TAU); k.fill();
k.fillStyle = UX.page;
if (playing) { k.fillRect(24, 175, 4, 14); k.fillRect(32, 175, 4, 14); }
else { k.beginPath(); k.moveTo(26, 174); k.lineTo(26, 190); k.lineTo(38, 182); k.closePath(); k.fill(); }
k.fillStyle = UX.surface2; k.beginPath(); k.arc(509, 182, 17, 0, TAU); k.fill();
k.strokeStyle = UX.ink; k.lineWidth = 1.8; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.arc(509, 182, 6.5, Math.PI * 1.25, Math.PI * 1.25 + Math.PI * 1.6, false); k.stroke();
k.beginPath(); k.moveTo(503.5, 173.5); k.lineTo(503.5, 177.5); k.lineTo(507.5, 177.5); k.stroke();
const talk = t => CAP_TL.lines.some(L => t >= L.start && t < L.end - 0.4);
const bv = (st, i) => (talk(st * 0.09) ? 0.25 + hash(st * 31 + i) * 0.75 * Math.sin((i + 2) / 28 * Math.PI) : 0.08 + hash(st * 31 + i) * 0.06);
const st = Math.floor(Math.max(0, pos) / 0.09), sf = clamp((pos - st * 0.09) / 0.09), bw = (418 - 25 * 3) / 26;
k.fillStyle = UX.accent; k.globalAlpha = 0.75;
for (let i = 0; i < 26; i++) {
const v = playing ? mix(st > 0 ? bv(st - 1, i) : 0.08, bv(st, i), sf) : 0.08, bh = Math.max(3, 30 * v);
rr(k, 58 + i * (bw + 3), 182 - bh / 2, bw, bh, 1.5); k.fill();
}
k.globalAlpha = 1;
const KF = [[0, 34, 186], [0.25, 34, 186], [1.0, 590, 240], [5.6, 590, 240], [6.4, 34, 186]];
const cp = UXA_path(KF, u);
ripple(k, 34, 186, (u - 0.2) / 0.5);
cursor(k, cp[0], cp[1], pingPong(u, 0.1, 0.2, 0.22, 0.34));
};
const MARK_SEG = [['这个季度，我们要把', 0], ['注册率', 1], ['提升到', 0], ['两倍', 1], ['，并把首周的', 0], ['流失率', 1], ['砍掉一半。', 0]];
const MARK_TABS = ['下划线', '圈出', '方框', '删除线'];
const MARK_EV = [[0.2, 1], [1.75, 2], [3.3, 3], [4.9, 0]];
const MARK_X = 30, MARK_W = 480, MARK_Y = 74, MARK_LH = 38;
const MARK_ease = UXA_bz(.55, .1, .35, 1);
let MARK_LAY = null;
const MARK_build = k => {
const frags = [], rects = []; let x = 0, y = 0;
for (const [s, b] of MARK_SEG) {
k.font = `${b ? 850 : 700} 21px ${SANS}`;
if (b) {
const ww = k.measureText(s).width;
if (x + ww > MARK_W) { x = 0; y += MARK_LH; }
frags.push({ s, b, x: MARK_X + x, y: MARK_Y + y }); rects.push({ x: MARK_X + x, y: MARK_Y + y - 21, w: ww, h: 26 }); x += ww;
} else {
let cur = '';
for (const ch of s) {
const ww = k.measureText(cur + ch).width;
if (x + ww > MARK_W && cur) { frags.push({ s: cur, b, x: MARK_X + x, y: MARK_Y + y }); x = 0; y += MARK_LH; cur = ch; }
else cur += ch;
}
if (cur) { frags.push({ s: cur, b, x: MARK_X + x, y: MARK_Y + y }); x += k.measureText(cur).width; }
}
}
const shapes = [0, 1, 2, 3].map(type => rects.map((r, wi) => [0, 1].map(pass => {
let sd = type * 1000 + wi * 100 + pass * 50;
const j = n => (hash(++sd) - 0.5) * 2 * n, s = pass ? 1.6 : 1, pts = [];
const quad = (x0, y0, cx, cy, x1, y1) => { for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1]); } };
const { x, y, w, h } = r;
if (type === 0) quad(x - 2, y + h - 1 + j(1.5), x + w / 2, y + h + 3 * s + j(2), x + w + 3, y + h - 2 + j(1.5));
if (type === 3) quad(x - 3, y + h * 0.55 + j(2), x + w / 2, y + h * 0.45 + j(3), x + w + 3, y + h * 0.52 + j(2));
if (type === 2) pts.push([x - 4 + j(1.5), y - 1 + j(1.5)], [x + w + 4 + j(1.5), y - 2 + j(1.5)], [x + w + 3 + j(1.5), y + h + 2 + j(1.5)], [x - 3 + j(1.5), y + h + 1 + j(1.5)], [x - 4 + j(1), y - 3 + j(1)]);
if (type === 1) {
const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 9, ry = h / 2 + 5, a0 = -2.2 + j(0.3);
for (let i = 0; i <= 26; i++) { const a = a0 + (i / 26) * (TAU + 0.6), kk = 1 + j(0.05) + i * 0.004 * s; pts.push([cx + Math.cos(a) * rx * kk, cy + Math.sin(a) * ry * kk]); }
}
const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
return { pts, L, len: L[L.length - 1] };
})));
return { frags, shapes };
};
const MARK_part = (k, sh, f) => {
if (f <= 0) return;
const lim = sh.len * Math.min(1, f);
k.beginPath(); k.moveTo(sh.pts[0][0], sh.pts[0][1]);
for (let i = 1; i < sh.pts.length; i++) {
if (sh.L[i] <= lim) { k.lineTo(sh.pts[i][0], sh.pts[i][1]); continue; }
const t = (lim - sh.L[i - 1]) / (sh.L[i] - sh.L[i - 1]);
k.lineTo(mix(sh.pts[i - 1][0], sh.pts[i][0], t), mix(sh.pts[i - 1][1], sh.pts[i][1], t)); break;
}
k.stroke();
};
CELLS[4] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 22);
if (!MARK_LAY) MARK_LAY = MARK_build(k);
txt(k, '季度计划备忘', MARK_X, 36, `700 12px ${SANS}`, UX.ink3);
for (const f of MARK_LAY.frags) txt(k, f.s, f.x, f.y, `${f.b ? 850 : 700} 21px ${SANS}`, UX.ink);
let ne = 0; for (const [t] of MARK_EV) if (u >= t) ne++;
const evt = ne ? MARK_EV[ne - 1] : [MARK_EV[3][0] - CYC, 0], prevType = MARK_EV[(ne + 2) % 4][1], type = evt[1];
const dt = u - evt[0];
k.strokeStyle = UX.danger; k.lineCap = 'round'; k.lineJoin = 'round';
const drawSet = (tp, fn) => MARK_LAY.shapes[tp].forEach((pair, wi) => pair.forEach((sh, pass) => {
k.lineWidth = pass ? 1.6 : 2.4; k.globalAlpha = pass ? 0.7 : 1; MARK_part(k, sh, fn(sh, wi, pass));
}));
if (dt < 0.26) drawSet(prevType, () => 1 - MARK_ease(dt / 0.26));
else drawSet(type, (sh, wi, pass) => MARK_ease(clamp((dt - 0.26 - wi * 0.24 - pass * 0.13) / (0.25 + sh.len * 0.0009))));
k.globalAlpha = 1;
const TX = 30, TY = 152, TW = 479, BW = (TW - 8 - 12) / 4;
k.fillStyle = UX.surface2; rr(k, TX, TY, TW, 36, 12); k.fill();
for (let i = 0; i < 4; i++) {
const bx = TX + 4 + i * (BW + 4);
const on = i === type ? clamp(dt / 0.25) : i === prevType && type !== prevType ? 1 - clamp(dt / 0.25) : 0;
if (on > 0) { k.globalAlpha = on; card(k, bx, TY + 4, BW, 28, 9); k.globalAlpha = 1; }
txt(k, MARK_TABS[i], bx + BW / 2, TY + 19, `700 12.5px ${SANS}`, rgba(lerpC([142, 138, 151], [22, 21, 27], on), 1), 'center', 'middle');
}
const tabX = i => TX + 4 + i * (BW + 4) + BW / 2 + 4, ty = TY + 22;
const KF = [[0, tabX(0), ty + 4], [0.2, tabX(1), ty]];
MARK_EV.forEach(([t, tp], i) => { if (i) KF.push([t - 0.5, tabX(tp), ty], [t, tabX(tp), ty]); });
KF.push([5.6, tabX(0), ty + 4], [6.4, tabX(0), ty + 4]);
KF[0] = [0, tabX(0), ty + 4]; KF.splice(1, 0, [0.0001, tabX(0), ty + 4]);
const [px, py] = UXA_path(KF.sort((a, b) => a[0] - b[0]), u);
let press = 0; for (const [t] of MARK_EV) press = Math.max(press, pingPong(u, t - 0.1, t, t + 0.02, t + 0.14));
for (const [t, tp] of MARK_EV) ripple(k, tabX(tp), ty, (u - t) / 0.5);
cursor(k, px, py, press);
};
const SPOIL_B = [
{ x: 16, y: 14, me: false, who: '敏智', seg: [['你看那部电影了吗？结局', 0], ['原来侦探一直就是凶手', 1], ['，看得我起鸡皮疙瘩。', 0]] },
{ x: 0, y: 96, me: true, who: '', seg: [['我还没看！！就告诉我一件事：', 0], ['片尾有彩蛋吗？', 1]] },
];
const SPOIL_TAP = [[1.2, 0], [2.6, 1]], SPOIL_HIDE = 4.2;
const SPOIL_F = `550 14.5px ${SANS}`, SPOIL_MAXW = 360, SPOIL_LH = 23;
let SPOIL_LAY = null;
const SPOIL_build = k => {
k.font = SPOIL_F;
const out = SPOIL_B.map((b, bi) => {
const frags = [], boxes = []; let x = 0, y = 0, maxx = 0;
for (const [s, sp] of b.seg) {
let cur = '', sx = x;
const flush = () => { if (!cur) return; const ww = k.measureText(cur).width; frags.push({ s: cur, sp, x: sx, y }); if (sp) boxes.push({ x: sx, y: y - 15, w: ww, h: 19 }); maxx = Math.max(maxx, sx + ww); };
for (const ch of s) {
const ww = k.measureText(cur + ch).width;
if (sx + ww > SPOIL_MAXW && cur) { flush(); y += SPOIL_LH; sx = 0; cur = ch; } else cur += ch;
}
flush(); x = sx + k.measureText(cur).width;
}
const top = b.who ? 32 : 26, bw = maxx + 28, bh = top + y + 12;
const bx = b.me ? CW - 16 - bw : b.x;
return { bx, by: b.y, bw, bh, top, frags, boxes, me: b.me, who: b.who };
});
const parts = [];
out.forEach((b, bi) => b.boxes.forEach(r => {
const n = Math.round(r.w * r.h / 9);
for (let j = 0; j < n; j++) {
const sd = bi * 5000 + parts.length * 7;
parts.push({ s: bi, hx: b.bx + 14 + r.x + hash(sd + 1) * r.w, hy: b.by + b.top + r.y + hash(sd + 2) * r.h, r: 0.6 + hash(sd + 3) * 0.9, sp: 2 + hash(sd + 4) * 3, ang: hash(sd + 5) * TAU, ph: hash(sd + 6) * TAU });
}
}));
return { b: out, parts };
};
CELLS[5] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
if (!SPOIL_LAY) SPOIL_LAY = SPOIL_build(k);
const L = SPOIL_LAY, opened = [0, 0], tap = [9, 9];
for (const [t, i] of SPOIL_TAP) tap[i] = t;
const hidden = u >= SPOIL_HIDE;
L.b.forEach((b, bi) => {
k.fillStyle = b.me ? UX.accent : UX.surface2;
const r = 18, rs = 6;
k.beginPath();
if (b.me) { k.moveTo(b.bx + r, b.by); k.arcTo(b.bx + b.bw, b.by, b.bx + b.bw, b.by + b.bh, r); k.arcTo(b.bx + b.bw, b.by + b.bh, b.bx, b.by + b.bh, rs); k.arcTo(b.bx, b.by + b.bh, b.bx, b.by, r); k.arcTo(b.bx, b.by, b.bx + b.bw, b.by, r); }
else { k.moveTo(b.bx + r, b.by); k.arcTo(b.bx + b.bw, b.by, b.bx + b.bw, b.by + b.bh, r); k.arcTo(b.bx + b.bw, b.by + b.bh, b.bx, b.by + b.bh, r); k.arcTo(b.bx, b.by + b.bh, b.bx, b.by, rs); k.arcTo(b.bx, b.by, b.bx + b.bw, b.by, r); }
k.closePath(); k.fill();
if (b.who) txt(k, b.who, b.bx + 14, b.by + 22, `750 11.5px ${SANS}`, UX.ink3);
const show = hidden ? 1 - clamp((u - SPOIL_HIDE - 0.1) / 0.5) : clamp((u - tap[bi] - 0.1) / 0.5);
opened[bi] = show;
const col = b.me ? [255, 255, 255] : [22, 21, 27];
for (const f of b.frags) {
const a = f.sp ? uxEase(show) : 1;
if (a <= 0.003) continue;
txt(k, f.s, b.bx + 14 + f.x, b.by + b.top + f.y, SPOIL_F, rgba(col, a));
}
});
const inkC = UX.ink;
for (const p of L.parts) {
const b = L.b[p.s], tp = tap[p.s];
let x = p.hx + Math.sin(TAU * 3 * u / CYC + p.hy) * 0.8, y = p.hy + Math.cos(TAU * 4 * u / CYC + p.hx) * 0.8;
let a = 0.45 + 0.55 * Math.abs(Math.sin(Math.PI * 5 * u / CYC + p.hx * 3));
if (u >= tp && u < SPOIL_HIDE) {
const n = (u - tp) * 60, cx = SPOIL_PT[p.s][0], cy = SPOIL_PT[p.s][1];
const dx = p.hx - cx, dy = p.hy - cy, d = Math.max(4, Math.hypot(dx, dy)), g = (1 - Math.pow(0.94, n)) / 0.06;
x = p.hx + dx / d * p.sp * g; y = p.hy + (dy / d * p.sp - 0.5) * g; a = 1 - 0.025 * n;
} else if (u >= SPOIL_HIDE) {
const off = 60 * Math.pow(0.88, (u - SPOIL_HIDE) * 60);
x += Math.cos(p.ang) * off; y += Math.sin(p.ang) * off;
}
if (a <= 0) continue;
k.globalAlpha = Math.min(1, a); k.fillStyle = b.me ? '#FFFFFF' : inkC; k.fillRect(x, y, p.r, p.r);
}
k.globalAlpha = 1;
const hp = pingPong(u, SPOIL_HIDE - 0.1, SPOIL_HIDE, SPOIL_HIDE + 0.02, SPOIL_HIDE + 0.16);
k.save(); k.translate(CW / 2, 180); k.scale(1 - 0.05 * hp, 1 - 0.05 * hp);
k.fillStyle = UX.surface2; rr(k, -44, -15, 88, 30, 15); k.fill();
txt(k, '再藏起来', 0, 1, `750 12.5px ${SANS}`, UX.ink2, 'center', 'middle'); k.restore();
const KF = [[0, 590, 240], [0.4, 590, 240], [1.2, SPOIL_PT[0][0], SPOIL_PT[0][1]], [1.9, SPOIL_PT[0][0], SPOIL_PT[0][1]], [2.6, SPOIL_PT[1][0], SPOIL_PT[1][1]], [3.4, SPOIL_PT[1][0], SPOIL_PT[1][1]], [4.2, CW / 2 + 4, 182], [4.6, CW / 2 + 4, 182], [5.4, 590, 240]];
const [px, py] = UXA_path(KF, u);
let press = 0;
for (const t of [1.2, 2.6, SPOIL_HIDE]) press = Math.max(press, pingPong(u, t - 0.1, t, t + 0.02, t + 0.14));
ripple(k, SPOIL_PT[0][0], SPOIL_PT[0][1], (u - 1.2) / 0.5); ripple(k, SPOIL_PT[1][0], SPOIL_PT[1][1], (u - 2.6) / 0.5); ripple(k, CW / 2 + 4, 182, (u - SPOIL_HIDE) / 0.5);
cursor(k, px, py, press);
};
const SPOIL_PT = [[0, 0], [0, 0]];
{
const c = document.createElement('canvas').getContext('2d');
const L = SPOIL_build(c);
L.b.forEach((b, i) => { const r = b.boxes[0]; SPOIL_PT[i] = [b.bx + 14 + r.x + r.w * (i ? 0.5 : 0.3), b.by + b.top + r.y + r.h * 0.55]; });
}
const READ_S = ['读长文的时候，眼睛迷路的次数比你想的多。', '只让一句保持清晰，就知道下一步该读哪里。', '把其余部分模糊掉不是为了藏起来，而是为了显出顺序。', '焦点会顺滑地跟着你的手走。', '读完以后，随时都能重新看到全文。'];
const READ_EV = [[0, 0], [1.2, 1], [2.2, 2], [3.2, 3], [4.2, 4], [5.6, 0]];
const READ_F = `620 16px ${SANS}`, READ_X = 46, READ_W = 462, READ_Y = 76, READ_LH = 27;
let READ_LAY = null;
CELLS[6] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 22);
k.font = READ_F;
if (!READ_LAY) {
const frags = [], tops = [], bots = []; let x = 0, y = 0;
READ_S.forEach((s, si) => {
let cur = '', sx = x; tops.push(y);
for (const ch of s) {
const ww = k.measureText(cur + ch).width;
if (sx + ww > READ_W && cur) { frags.push({ si, s: cur, x: sx, y }); y += READ_LH; sx = 0; cur = ch; } else cur += ch;
}
frags.push({ si, s: cur, x: sx, y }); x = sx + k.measureText(cur).width + 4; bots.push(y);
});
READ_LAY = { frags, tops, bots };
}
const L = READ_LAY;
let curI = 0, tcur = -9, prevI = 0;
READ_EV.forEach(([t, i], j) => { if (u >= t) { prevI = curI; curI = i; tcur = t; } });
const fo = uxEase(clamp((u - tcur) / 0.45));
txt(k, '阅读模式 ·', 30, 38, `750 12px ${SANS}`, UX.ink3);
const roll = UXA_steps(READ_EV.map(([t, i]) => [t, i]), u, 0.5);
k.save(); k.beginPath(); k.rect(92, 26, 14, 16); k.clip();
for (let i = 0; i < 5; i++) txt(k, String(i + 1), 99, 38 + (i - roll) * 16, `700 12px ${MONO}`, UX.ink, 'center');
k.restore();
txt(k, '/ 5', 108, 38, `750 12px ${SANS}`, UX.ink3);
k.fillStyle = UX.surface2; rr(k, 433, 20, 76, 26, 13); k.fill();
txt(k, '关闭聚焦', 471, 33.5, `700 12px ${SANS}`, UX.ink2, 'center', 'middle');
k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillStyle = UX.ink;
for (const f of L.frags) {
const on = f.si === curI ? (curI === prevI ? 1 : fo) : f.si === prevI && prevI !== curI ? 1 - fo : 0;
UXA_blurText(k, f.s, READ_X + f.x, READ_Y + f.y, 1.2 * (1 - on), 0.25 + 0.75 * on);
}
k.globalAlpha = 1;
const top = UXA_steps(READ_EV.map(([t, i]) => [t, READ_Y + L.tops[i] - 19 + 3]), u, 0.55);
const hh = UXA_steps(READ_EV.map(([t, i]) => [t, Math.max(8, L.bots[i] - L.tops[i] + 25 - 6)]), u, 0.55);
k.fillStyle = UX.accent; rr(k, 30, top, 4, hh, 2); k.fill();
const KF = READ_EV.map(([t, i]) => [t, READ_X + 70 + i * 52, READ_Y + (L.tops[i] + L.bots[i]) / 2 - 2]);
const PK = []; KF.forEach((p, j) => { if (j) PK.push([p[0] - 0.45, KF[j - 1][1], KF[j - 1][2]]); PK.push(p); }); PK.push([6.4, KF[0][1], KF[0][2]]);
const [px, py] = UXA_path(PK, u);
cursor(k, px, py);
};
const RIPL_WORD = 'MOTION', RIPL_SIG = 34, RIPL_AMP = 34, RIPL_N = 384;
const RIPL_X0 = 60, RIPL_GAP = 66, RIPL_BASE = 142;
const RIPL_PX = u => u < 0.4 || u > 3.0 ? null : mix(RIPL_X0 - 50, RIPL_X0 + RIPL_GAP * 5 + 50, inOut3(seg(u, 0.4, 3.0)));
const RIPL_PULSE = 3.4;
const RIPL_SIM = (() => {
const y = new Array(6).fill(0), v = new Array(6).fill(0), out = [];
const g = (d, s) => Math.exp(-(d * d) / (2 * s * s));
for (let f = 0; f <= RIPL_N; f++) {
const u = f / 60, px = RIPL_PX(u);
const pk = u >= RIPL_PULSE && u < RIPL_PULSE + 1.1 ? (u - RIPL_PULSE) / 1.1 : -1;
const pc = pk < 0 ? null : -60 + (RIPL_GAP * 5 + 120) * pk + RIPL_X0 - 30;
out.push(y.map((_, i) => {
const x = RIPL_X0 + i * RIPL_GAP; let tgt = 0;
if (px != null) tgt -= RIPL_AMP * g(x - px, RIPL_SIG);
if (pc != null) tgt -= RIPL_AMP * 1.35 * g(x - pc, RIPL_SIG * 1.2);
v[i] += (tgt - y[i]) * 0.16; v[i] *= 0.8; y[i] += v[i];
return [y[i], v[i]];
}));
}
return out;
})();
CELLS[7] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 12, 10, CW - 24, CH - 20, 24);
const sea = k.createLinearGradient(0, 110, 0, CH - 10); sea.addColorStop(0, 'rgba(47,143,224,0)'); sea.addColorStop(1, 'rgba(47,143,224,.1)');
k.fillStyle = sea; rr(k, 12, 110, CW - 24, CH - 120, 24); k.fill();
const st = RIPL_SIM[Math.min(RIPL_N, Math.round(u * 60))];
const ac = [106, 87, 242], ink = [22, 21, 27];
for (let i = 0; i < 6; i++) {
const [y, v] = st[i], x = RIPL_X0 + i * RIPL_GAP, t = clamp(-y / 50), sy = 1 + Math.max(-0.08, Math.min(0.14, -v * 0.02));
k.fillStyle = `rgba(40,30,80,${0.3 * (1 - t * 0.7)})`;
k.beginPath(); k.ellipse(x, RIPL_BASE + 10, 18 * (1 - t * 0.5), 3, 0, 0, TAU); k.fill();
k.save(); k.translate(x, RIPL_BASE + y); k.scale(1, sy);
txt(k, RIPL_WORD[i], 0, 0, `900 62px ${SANS}`, rgba(lerpC(ink, ac, t), 1), 'center', 'alphabetic');
k.restore();
}
const bp = clamp(1 - Math.abs(u - RIPL_PULSE) / 0.12);
k.fillStyle = UX.surface2; rr(k, 446, 72, 72, 64, 14); k.fill();
txt(k, '波高', 456, 92, `700 9px ${SANS}`, UX.ink3); txt(k, '34', 456, 112, `800 16px ${SANS}`, UX.ink);
k.save(); k.translate(482, 156); k.scale(1 - 0.07 * bp, 1 - 0.07 * bp);
k.fillStyle = UX.ink; rr(k, -36, -14, 72, 28, 10); k.fill();
txt(k, '发送波浪', 0, 4, `750 10px ${SANS}`, UX.page, 'center');
k.restore();
ripple(k, 482, 156, seg(u, RIPL_PULSE, RIPL_PULSE + 0.5));
const px = RIPL_PX(u);
let cx, cy;
if (px != null) { cx = px; cy = RIPL_BASE - 30; }
else if (u < 0.4) { cx = mix(RIPL_X0 - 70, RIPL_X0 - 50, seg(u, 0, 0.4)); cy = RIPL_BASE - 30; }
else if (u < 3.3) { const q = inOut3(seg(u, 3.0, 3.3)); cx = mix(RIPL_X0 + RIPL_GAP * 5 + 50, 480, q); cy = mix(RIPL_BASE - 30, 152, q); }
else if (u < 4.2) { cx = 480; cy = 152; }
else { const q = inOut3(seg(u, 4.2, 6.0)); cx = mix(480, RIPL_X0 - 70, q); cy = mix(152, RIPL_BASE - 30, q); }
cursor(k, cx, cy, bp);
};
const STACK_C = [['01', '一处规划', '把零散的笔记和文档汇到一块看板上。'], ['02', '一起打磨', '评论和版本都留在同一个地方。'], ['03', '即刻分享', '一个链接就能给团队外的人看。'], ['04', '看看数据', '每天早上收到一份反馈摘要。']];
const STACK_BG = [['#7048E8', '#4C6EF5'], ['#F76707', '#F59F00'], ['#0CA678', '#15AABF'], ['#E64980', '#BE4BDB']];
const STACK_H = 150, STACK_GAP = 16, STACK_X = 24, STACK_W = 470, STACK_HEAD = 50;
const STACK_MAX = STACK_HEAD + 3 * (STACK_H + STACK_GAP) - (14 + 3 * 8);
CELLS[8] = (k, w, h, u) => {
k.fillStyle = UX.surface2; k.fillRect(0, 0, CW, CH);
const p = UXA_scroll(u), s = p * (STACK_MAX + 40);
txt(k, '工作方式', STACK_X + 4, 34 - s, `880 22px ${SANS}`, UX.ink);
const nat = i => STACK_HEAD + i * (STACK_H + STACK_GAP) - s, stick = i => 14 + i * 8;
const pos = [0, 1, 2, 3].map(i => Math.max(stick(i), nat(i)));
for (let i = 0; i < 4; i++) {
let depth = 0;
for (let j = i + 1; j < 4; j++) depth += clamp(1 - (pos[j] - stick(j)) / STACK_H);
const sc = 1 - depth * 0.06, y = pos[i];
if (y > CH) continue;
k.save(); k.translate(STACK_X + STACK_W / 2, y); k.scale(sc, sc); k.translate(-STACK_W / 2, 0);
k.fillStyle = 'rgba(0,0,0,.08)'; rr(k, 6, -3, STACK_W - 12, 20, 18); k.fill();
const g = k.createLinearGradient(0, 0, STACK_W * 0.5, STACK_H * 1.2); g.addColorStop(0, STACK_BG[i][0]); g.addColorStop(1, STACK_BG[i][1]);
k.fillStyle = g; rr(k, 0, 0, STACK_W, STACK_H, 22); k.fill();
k.save(); rr(k, 0, 0, STACK_W, STACK_H, 22); k.clip();
k.save(); k.translate(STACK_W - 70, 62); k.rotate(12 * Math.PI / 180);
k.fillStyle = 'rgba(255,255,255,.18)'; rr(k, -40, -40, 80, 80, 22); k.fill();
k.fillStyle = 'rgba(255,255,255,.35)'; k.beginPath(); k.arc(0, 0, 20, 0, TAU); k.fill(); k.restore();
k.restore();
txt(k, STACK_C[i][0], 20, 30, `800 12px ${MONO}`, 'rgba(255,255,255,.7)');
txt(k, STACK_C[i][1], 20, 104, `880 26px ${SANS}`, '#FFFFFF');
txt(k, STACK_C[i][2], 20, 130, `500 14px ${SANS}`, 'rgba(255,255,255,.85)');
if (depth > 0) { k.fillStyle = `rgba(0,0,0,${0.18 * depth})`; rr(k, 0, 0, STACK_W, STACK_H, 22); k.fill(); }
k.restore();
}
scrollbar(k, p, 0.32, CW - 14);
};
const FILL_T = '我们每天都在把*复杂的事情*变简单。因为我们相信，一个按钮、一句话，就能*省下某人的一个下午*。';
const FILL_WORDS = (() => {
const out = [];
FILL_T.split('*').forEach((chunk, ci) => {
if (ci % 2) { out.push({ s: chunk, em: true }); return; }
const parts = chunk.match(/[^，。、]{1,3}[，。、]?/g) || [];
parts.forEach(s => out.push({ s, em: false }));
});
return out;
})();
const FILL_F = `820 28px ${SANS}`, FILL_X = 30, FILL_W = 468, FILL_LH = 39;
let FILL_LAY = null;
CELLS[9] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
k.font = FILL_F;
if (!FILL_LAY) { let x = 0, y = 0; FILL_LAY = FILL_WORDS.map(wd => { const ww = k.measureText(wd.s).width; if (x + ww > FILL_W) { x = 0; y += FILL_LH; } const r = { x: FILL_X + x, y: 66 + y, w: ww }; x += ww; return r; }); }
const t = u < SHOW ? inOut3(seg(u, 0.4, 4.4)) : 1 - inOut3(seg(u, SHOW, SHOW + 0.9));
const N = FILL_WORDS.length, f = t * 1.15 * N;
txt(k, '我们为什么做这件事', FILL_X, 34, `750 12px ${SANS}`, UX.ink3);
const grey = [215, 215, 216];
FILL_WORDS.forEach((wd, i) => {
const v = clamp(f - i), r = FILL_LAY[i];
if (wd.em && v >= 1) glow(k, r.x + r.w / 2, r.y - 9, r.w * 0.7, '106,87,242', 0.16);
txt(k, wd.s, r.x, r.y, FILL_F, rgba(lerpC(grey, wd.em ? [106, 87, 242] : [22, 21, 27], v), 1));
});
const tOn = 0.4 + 4.0 * UXA_inv(1 / 1.15), tOff = SHOW + 0.9 * (1 - UXA_inv(1 / 1.15));
const on = u < tOff ? (u >= tOn ? 1 : 0) : 0, dt = on ? u - tOn : u - tOff;
const op = on ? clamp(dt / 0.35) : (u >= tOff ? 1 - clamp(dt / 0.35) : 0), ty = on ? 12 * (1 - UXA_spring(clamp(dt / 0.5))) : 12 * UXA_spring(clamp(dt / 0.5));
if (op > 0) {
k.globalAlpha = op; k.fillStyle = UX.ink; rr(k, FILL_X, 154 + ty, 106, 34, 17); k.fill();
txt(k, '下一篇 →', FILL_X + 53, 171.5 + ty, `750 13px ${SANS}`, UX.page, 'center', 'middle'); k.globalAlpha = 1;
}
k.fillStyle = UX.line; rr(k, 516, 24, 3, 120, 1.5); k.fill();
k.fillStyle = UX.ink; rr(k, 516, 24, 3, 120 * Math.min(1, t * 1.15), 1.5); k.fill();
};
const SECT_F = [['葡萄柚', '明亮微苦的早晨'], ['青葡萄', '轻盈冒泡的午后'], ['蓝莓', '深沉香甜的傍晚'], ['水蜜桃', '温柔收尾的夜晚']];
const SECT_BG = [[255, 171, 145], [192, 235, 117], [165, 180, 252], [255, 200, 221]];
const SECT_CAN = ['#E64A19', '#5C940D', '#4C3BCF', '#D6336C'];
CELLS[10] = (k, w, h, u) => {
const p = UXA_scroll(u, 0.4, 4.8), f = p * 3;
const i = Math.min(2, Math.floor(f)), t = f - i;
k.fillStyle = rgba(lerpC(SECT_BG[i], SECT_BG[i + 1], t), 1); k.fillRect(0, 0, CW, CH);
const cur = Math.round(f), off = f - cur;
txt(k, '四种气泡口味', 22, 32, `800 13px ${SANS}`, 'rgba(27,27,34,.75)');
k.save(); k.beginPath(); k.rect(250, 0, 250, CH); k.clip();
SECT_F.forEach((s, j) => {
const y = 132 + (j - f) * CH;
if (y < -40 || y > CH + 40) return;
txt(k, s[0], 262, y, `900 32px ${SANS}`, '#1B1B22');
txt(k, s[1], 264, y + 26, `700 14px ${SANS}`, 'rgba(27,27,34,.75)');
});
k.restore();
const cw = 74, ch = 140, col = SECT_CAN[cur];
k.save(); k.translate(150, 34 + ch / 2 + 4); k.rotate(off * 24 * Math.PI / 180);
k.save(); k.shadowColor = 'rgba(0,0,0,.35)'; k.shadowBlur = 20; k.shadowOffsetY = 14;
k.fillStyle = col; rr(k, -cw / 2, -ch / 2, cw, ch, 18); k.fill(); k.restore();
k.save(); rr(k, -cw / 2, -ch / 2, cw, ch, 18); k.clip();
k.fillStyle = 'rgba(255,255,255,.9)'; k.fillRect(-cw / 2 + off * -60 * 0.71, -ch / 2 + 46, cw, 57);
txt(k, 'SPARKLING', off * -60 * 0.71, -ch / 2 + 66, `800 7px ${SANS}`, '#555555', 'center', 'middle');
txt(k, SECT_F[cur][0], off * -60 * 0.71, -ch / 2 + 84, `900 14px ${SANS}`, col, 'center', 'middle');
const g = k.createLinearGradient(-cw / 2, 0, cw / 2, 0);
g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(0.3, 'rgba(255,255,255,.35)'); g.addColorStop(0.55, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
k.fillStyle = g; k.fillRect(-cw / 2, -ch / 2, cw, ch);
const lid = k.createLinearGradient(0, -ch / 2, 0, -ch / 2 + 10); lid.addColorStop(0, '#E9ECEF'); lid.addColorStop(1, '#ADB5BD');
k.fillStyle = lid; rr(k, -cw / 2 + 6, -ch / 2 - 6, cw - 12, 16, 6); k.fill();
k.restore(); k.restore();
for (let j = 0; j < 4; j++) {
const on = j === cur ? 1 : 0;
k.fillStyle = on ? '#1B1B22' : 'rgba(0,0,0,.25)';
k.beginPath(); k.arc(516, CH / 2 - 19.5 + j * 13, 3 * (on ? 1.5 : 1), 0, TAU); k.fill();
}
scrollbar(k, p, 0.25, CW - 8, 10, CH - 10);
};
const LEAN_ITEMS = ['首尔林散步', '乙支路胶片冲印', '望远市场炒年糕', '圣水工作室参观', '汉江日落骑行', '益善洞喝茶', '北村巷子拍照', '延南公园野餐', '西村书店巡游', '南山夜游'];
const LEAN_C = [['#FF8787', '#FFD43B'], ['#74C0FC', '#B197FC'], ['#63E6BE', '#4DABF7'], ['#FFA94D', '#F783AC'], ['#A9E34B', '#38D9A9']];
const LEAN_IH = 46, LEAN_GAP = 8, LEAN_TOP = 50, LEAN_VIEW = CH - LEAN_TOP;
const LEAN_MAX = LEAN_ITEMS.length * (LEAN_IH + LEAN_GAP) - LEAN_GAP + 12 - LEAN_VIEW;
const LEAN_Y = u => (u < 1.9 ? 240 * inOut3(seg(u, 0.4, 0.9)) : u < 4.2 ? mix(240, LEAN_MAX, seg(u, 1.9, 3.5)) : LEAN_MAX * (1 - inOut3(seg(u, 4.2, 4.6))));
const LEAN_SIM = (() => {
const F = 384, S = new Float32Array(F + 1), V = new Float32Array(F + 1);
let vel = 0, skew = 0, sv = 0, py = LEAN_Y(0);
for (let f = 0; f <= F; f++) {
const y = LEAN_Y(f / 60), v = (y - py) / 16.67; py = y;
vel = vel * 0.6 + v * 0.4;
const target = clamp(-vel * 3.2, -10, 10);
sv += (target - skew) * 0.2; sv *= 0.72; skew += sv;
S[f] = skew; V[f] = vel;
}
return { S, V, F };
})();
CELLS[11] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const fx = clamp(u / CYC) * LEAN_SIM.F, f0 = Math.min(LEAN_SIM.F - 1, Math.floor(fx)), ft = fx - f0;
const skew = mix(LEAN_SIM.S[f0], LEAN_SIM.S[f0 + 1], ft), vel = mix(LEAN_SIM.V[f0], LEAN_SIM.V[f0 + 1], ft);
const sy = LEAN_Y(u);
txt(k, '周末计划', 22, 32, `850 17px ${SANS}`, UX.ink);
txt(k, '滚动速度', 456, 32, `750 11px ${SANS}`, UX.ink3, 'right');
k.strokeStyle = UX.line2; k.lineWidth = 4; k.lineCap = 'round';
k.beginPath(); k.arc(486, 38, 18, Math.PI, 0); k.stroke();
const na = clamp(-88 + Math.min(1, Math.abs(vel) / 3) * 176, -80, 80) * Math.PI / 180;
const nv = Math.abs(vel) < 0.01 && Math.abs(skew) < 0.02 ? -88 * Math.PI / 180 : na;
k.strokeStyle = UX.danger; k.lineWidth = 2.5;
k.beginPath(); k.moveTo(486, 38); k.lineTo(486 + Math.sin(nv) * 15, 38 - Math.cos(nv) * 15); k.stroke();
k.save(); k.beginPath(); k.rect(0, LEAN_TOP - 4, CW, CH - LEAN_TOP + 4); k.clip();
const cy = LEAN_TOP + LEAN_VIEW / 2, sc = 1 + Math.min(0.06, Math.abs(skew) * 0.006);
k.translate(CW / 2, cy); k.transform(1, Math.tan(skew * Math.PI / 180), 0, sc, 0, 0); k.translate(-CW / 2, -cy);
LEAN_ITEMS.forEach((s, i) => {
const y = LEAN_TOP + i * (LEAN_IH + LEAN_GAP) - sy;
if (y > CH + 20 || y + LEAN_IH < LEAN_TOP - 30) return;
k.fillStyle = UX.surface2; rr(k, 16, y, CW - 40, LEAN_IH, 14); k.fill();
k.strokeStyle = UX.line; k.lineWidth = 1; rr(k, 16.5, y + 0.5, CW - 41, LEAN_IH - 1, 14); k.stroke();
const g = k.createLinearGradient(28, y + 7, 60, y + 39); g.addColorStop(0, LEAN_C[i % 5][0]); g.addColorStop(1, LEAN_C[i % 5][1]);
k.fillStyle = g; rr(k, 28, y + 7, 32, 32, 10); k.fill();
txt(k, s, 72, y + 21, `780 14px ${SANS}`, UX.ink);
txt(k, `${1 + (i * 7) % 5}.${(i * 3) % 10} 公里 · ${30 + i * 15} 分钟`, 72, y + 37, `650 11px ${SANS}`, UX.ink3);
});
k.restore();
scrollbar(k, sy / LEAN_MAX, LEAN_VIEW / (LEAN_VIEW + LEAN_MAX), CW - 14, LEAN_TOP, CH - 8);
};
const CHAP = [['萌芽', '每个故事都始于一个小问题：为什么这个按钮总让人困惑？'], ['观察', '我们花了一周观察大家真实的使用方式，手总在意想不到的地方停住。'], ['尝试', '我们做了二十种不同的方案逐一测试，大多失败了，但留下了两个。'], ['打磨', '我们把两个合成一个，一直删减到不需要任何解释。']];
const CHAP_SIDE = 150, CHAP_TX = 166, CHAP_TW = 340, CHAP_LH = 22;
let CHAP_LAY = null;
CELLS[12] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
if (!CHAP_LAY) {
k.font = `400 13.5px ${SANS}`; let y = 16;
CHAP_LAY = CHAP.map((c, i) => {
const lines = []; let cur = '';
for (const ch of c[1]) { if (k.measureText(cur + ch).width > CHAP_TW && cur) { lines.push(cur); cur = ch; } else cur += ch; }
lines.push(cur);
const top = y, hh = 6 + 20 + lines.length * CHAP_LH + 10 + 50 + 30; y += hh;
return { top, hh, lines };
});
}
const L = CHAP_LAY, maxS = L[3].top + L[3].hh * 0.8 - 20;
const st = UXA_scroll(u, 0.4, 4.8) * maxS, yy = st + 20;
let f = 0; L.forEach((s, i) => { if (yy >= s.top) f = i + Math.min(1, (yy - s.top) / s.hh); });
const ci = Math.min(3, Math.floor(f)), inCh = f - ci;
const roll = clamp(ci + Math.max(0, inCh - 0.75) / 0.25, 0, 3);
k.save(); k.beginPath(); k.rect(CHAP_SIDE, 0, CW - CHAP_SIDE, CH); k.clip();
L.forEach((s, i) => {
const y0 = s.top - st;
if (y0 > CH || y0 + s.hh < 0) return;
txt(k, `${String(i + 1).padStart(2, '0')} · ${CHAP[i][0]}`, CHAP_TX, y0 + 22, `850 16px ${SANS}`, UX.ink);
s.lines.forEach((ln, j) => txt(k, ln, CHAP_TX, y0 + 46 + j * CHAP_LH, `400 13.5px ${SANS}`, UX.ink2));
k.fillStyle = UX.surface2; rr(k, CHAP_TX, y0 + 32 + s.lines.length * CHAP_LH + 10, CHAP_TW, 50, 12); k.fill();
});
k.restore();
k.fillStyle = UX.surface2; k.fillRect(0, 0, CHAP_SIDE, CH);
k.fillStyle = UX.line; k.fillRect(CHAP_SIDE, 0, 1, CH);
txt(k, 'CH', CHAP_SIDE / 2, 30, `800 11px ${MONO}`, UX.ink3, 'center');
const NH = 64, ny = 40;
k.save(); k.beginPath(); k.rect(0, ny, CHAP_SIDE, NH); k.clip();
for (let i = 0; i < 4; i++) {
const y = ny + (i - roll) * NH; if (y < ny - NH || y > ny + NH) continue;
const d = Math.abs(y - ny) / NH;
k.globalAlpha = clamp(1 - Math.max(0, d - 0.0) * 1.6);
k.letterSpacing = '-3px';
txt(k, String(i + 1).padStart(2, '0'), CHAP_SIDE / 2 + 2, y + NH / 2 + 2, `900 58px ${MONO}`, UX.ink, 'center', 'middle');
k.letterSpacing = '0px';
}
k.restore(); k.globalAlpha = 1;
const chAt = uu => { const s2 = UXA_scroll(uu, 0.4, 4.8) * maxS + 20; let c2 = 0; L.forEach((s, i) => { if (s2 >= s.top) c2 = i + (s2 - s.top >= s.hh ? 1 : 0); }); return Math.min(3, c2); };
const tch = []; let prev = 0;
for (let j = 1; j <= 128; j++) { const uu = j * CYC / 128; if (uu > u) break; const c2 = chAt(uu); if (c2 !== prev) tch.push([uu, prev, c2]); prev = c2; }
const last = tch.length ? tch[tch.length - 1] : null, dt = last ? u - last[0] : 9;
k.save(); k.beginPath(); k.rect(0, 110, CHAP_SIDE, 22); k.clip();
const sp = UXA_spring(clamp(dt / 0.45)), op = clamp(dt / 0.3);
if (last && op < 1) { k.globalAlpha = 1 - op; txt(k, CHAP[last[1]][0], CHAP_SIDE / 2, 121 - 20 * sp, `800 13px ${SANS}`, UX.ink, 'center', 'middle'); }
k.globalAlpha = last ? op : 1; txt(k, CHAP[ci][0], CHAP_SIDE / 2, 121 + (last ? 20 * (1 - sp) : 0), `800 13px ${SANS}`, UX.ink, 'center', 'middle');
k.restore(); k.globalAlpha = 1;
k.lineWidth = 4; k.strokeStyle = UX.line2; k.beginPath(); k.arc(CHAP_SIDE / 2, 162, 16, 0, TAU); k.stroke();
if (inCh > 0.003) { k.strokeStyle = UX.accent; k.lineCap = 'round'; k.beginPath(); k.arc(CHAP_SIDE / 2, 162, 16, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, inCh)); k.stroke(); }
scrollbar(k, st / maxS, 0.3, CW - 8);
};
const DRUM_DATA = [['上午', '下午'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(String), Array.from({ length: 12 }, (_, m) => String(m * 5).padStart(2, '0'))];
const DRUM_EV = [[1, 5, 8, 0.5, 1.5], [2, 6, 9, 2.0, 3.0], [0, 0, 1, 3.5, 4.1]];
const DRUM_IH = 34, DRUM_CX = [318, 398, 478], DRUM_CY = 112, DRUM_COLW = 72;
const DRUM_idx = (ci, u) => {
const e = DRUM_EV.find(x => x[0] === ci);
if (u >= SHOW) return mix(e[2], e[1], inOut3(seg(u, SHOW, SHOW + 0.9)));
return mix(e[1], e[2], UXA_bz(.2, .8, .2, 1)(seg(u, e[3], e[4])));
};
CELLS[13] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 22);
const sel = [0, 1, 2].map(ci => Math.round(DRUM_idx(ci, Math.max(0, u - 0.12))));
const hour = +DRUM_DATA[1][sel[1]], mm = DRUM_DATA[2][sel[2]];
txt(k, `闹钟 ${DRUM_DATA[0][sel[0]]} ${hour}:${mm}`, 30, 52, `850 22px ${SANS}`, UX.ink);
const target = (hour % 12 + (sel[0] ? 12 : 0)) * 60 + (+mm), diff = (target - (22 * 60 + 40) + 1440) % 1440;
txt(k, `还有 ${Math.floor(diff / 60)} 小时 ${diff % 60} 分响铃 · 工作日重复`, 30, 76, `700 12.5px ${SANS}`, UX.ink3);
['一', '二', '三', '四', '五', '六', '日'].forEach((d, i) => {
const on = i < 5; k.fillStyle = on ? UX.accentSoft : UX.surface2; k.beginPath(); k.arc(42 + i * 26, 152, 10, 0, TAU); k.fill();
txt(k, d, 42 + i * 26, 152.5, `700 11px ${SANS}`, on ? UX.accent : UX.ink3, 'center', 'middle');
});
k.fillStyle = UX.surface2; rr(k, 276, DRUM_CY - DRUM_IH / 2, 244, DRUM_IH, 12); k.fill();
k.strokeStyle = UX.line; k.lineWidth = 1; rr(k, 276.5, DRUM_CY - DRUM_IH / 2 + 0.5, 243, DRUM_IH - 1, 12); k.stroke();
k.save(); k.beginPath(); k.rect(270, 20, 260, 168); k.clip();
for (let ci = 0; ci < 3; ci++) {
const idx = DRUM_idx(ci, u), F = `750 ${ci ? 22 : 17}px ${SANS}`;
DRUM_DATA[ci].forEach((v, j) => {
const d = j - idx; if (Math.abs(d) > 3) return;
const y = DRUM_CY + d * DRUM_IH, a = clamp(d * 22, -80, 80) * Math.PI / 180;
const fade = clamp(Math.min(y - 20, 188 - y) / (168 * 0.3));
const op = Math.max(0.15, 1 - Math.abs(d) * 0.28) * fade;
if (op <= 0.01) return;
k.save(); k.translate(DRUM_CX[ci], y); k.scale(1 - Math.abs(d) * 0.012, Math.cos(a)); k.globalAlpha = op;
txt(k, v, 0, 1, F, UX.ink, 'center', 'middle'); k.restore();
});
}
k.restore();
const pts = [];
pts.push([0, 590, 240], [0.1, 590, 240]);
DRUM_EV.forEach(([ci, a, b, t0, t1]) => {
const x = DRUM_CX[ci] + 6, dy = (b - a) * DRUM_IH;
pts.push([t0 - 0.35, x, DRUM_CY + 30], [t0, x, DRUM_CY + 30], [t1, x, DRUM_CY + 30 - Math.min(dy, 60)]);
});
pts.push([4.9, 590, 240], [6.4, 590, 240]);
const [px, py] = UXA_path(pts, u);
let press = 0; DRUM_EV.forEach(e => { press = Math.max(press, pingPong(u, e[3] - 0.1, e[3], e[4], e[4] + 0.12)); });
cursor(k, px, py, press);
};
const BEAM_COL = ['129,140,248', '45,212,191', '244,114,182'];
const BEAM_SLOTS = Array.from({ length: 8 }, (_, s) => ({ v: s % 2 === 1, m: s % 3 === 0 ? 3 : 2, f: s % 2 ? 0.62 + hash(s + 40) * 0.2 : 0.75 + hash(s + 40) * 0.25, off: hash(s + 50), len: 50 + hash(s + 60) * 40 }));
const BEAM_ptr = u => [270 + 205 * Math.sin(TAU * u / CYC), 104 + 62 * Math.sin(2 * TAU * u / CYC)];
const BEAM_grid = (g, col) => {
g.strokeStyle = col; g.lineWidth = 1; g.beginPath();
for (let x = 33; x < CW; x += 34) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, CH); }
for (let y = 33; y < CH; y += 34) { g.moveTo(0, y + 0.5); g.lineTo(CW, y + 0.5); }
g.stroke();
};
CELLS[14] = (k, w, h, u) => {
k.drawImage(layer('BEAM_bg', g => {
g.fillStyle = '#07080F'; g.fillRect(0, 0, CW, CH);
const c = document.createElement('canvas'); c.width = CW; c.height = CH; const q = c.getContext('2d');
BEAM_grid(q, 'rgba(255,255,255,.07)');
q.globalCompositeOperation = 'destination-in'; q.save(); q.translate(CW / 2, CH * 0.45); q.scale(1, 0.7 * CH / (0.75 * CW) * 2.6);
const rg = q.createRadialGradient(0, 0, 0, 0, 0, 0.75 * CW / 1.4); rg.addColorStop(0, '#000'); rg.addColorStop(1, 'rgba(0,0,0,0)');
q.fillStyle = rg; q.fillRect(-CW, -CW, CW * 2, CW * 2); q.restore();
g.drawImage(c, 0, 0);
}), 0, 0);
const [mx, my] = BEAM_ptr(u), lit = layer('BEAM_lit', g => BEAM_grid(g, 'rgba(129,140,248,.55)'));
[[90, 0.3], [62, 0.35], [34, 0.45]].forEach(([r, a]) => { k.save(); k.beginPath(); k.arc(mx, my, r, 0, TAU); k.clip(); k.globalAlpha = a; k.drawImage(lit, 0, 0); k.restore(); });
k.lineCap = 'butt';
BEAM_SLOTS.forEach((b, s) => {
const P = CYC / b.m, ph = u / P + b.off, n = Math.floor(ph), fr = ph - n, kk = ((n % b.m) + b.m) % b.m;
const pr = fr / b.f; if (pr >= 1) return;
const dim = b.v ? CH : CW, sd = s * 31 + kk * 7, dir = hash(sd + 1) < 0.5 ? 1 : -1;
const line = (1 + Math.floor(hash(sd + 2) * (Math.floor(dim === CH ? CW / 34 : CH / 34) - 1))) * 34 - 1;
const col = BEAM_COL[Math.floor(hash(sd + 3) * 3)], p = dir > 0 ? -60 + pr * (dim + 120) : dim + 60 - pr * (dim + 120);
const x0 = b.v ? line : p - dir * b.len, y0 = b.v ? p - dir * b.len : line, x1 = b.v ? line : p, y1 = b.v ? p : line;
const g = k.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},.95)`);
k.strokeStyle = g; k.lineWidth = 1.6; k.beginPath(); k.moveTo(x0 + 0.5, y0 + 0.5); k.lineTo(x1 + 0.5, y1 + 0.5); k.stroke();
glow(k, x1 + 0.5, y1 + 0.5, 8, col, 0.6);
k.fillStyle = `rgb(${col})`; k.beginPath(); k.arc(x1 + 0.5, y1 + 0.5, 1.8, 0, TAU); k.fill();
});
k.drawImage(layer('BEAM_fg', g => {
g.save(); g.translate(CW / 2, 92); g.scale(1.6, 0.8);
const rg = g.createRadialGradient(0, 0, 0, 0, 0, 120); rg.addColorStop(0, 'rgba(99,102,241,.35)'); rg.addColorStop(1, 'rgba(99,102,241,0)');
g.fillStyle = rg; g.fillRect(-140, -140, 280, 280); g.restore();
g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, CW / 2 - 34, 30, 68, 20, 10); g.fill();
g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; rr(g, CW / 2 - 33.5, 30.5, 67, 19, 10); g.stroke();
txt(g, '基础设施', CW / 2, 40.5, `800 10px ${SANS}`, '#A5B4FC', 'center', 'middle');
const hg = g.createLinearGradient(0, 64, 0, 100); hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(1, '#AEB4D6');
g.letterSpacing = '-1px'; txt(g, '部署时间只要十分之一', CW / 2, 96, `900 30px ${SANS}`, hg, 'center'); g.letterSpacing = '0px';
txt(g, '推送一下，几秒内全球上线。', CW / 2, 124, `600 12px ${SANS}`, '#9AA0C3', 'center');
g.fillStyle = '#FFFFFF'; rr(g, CW / 2 - 92, 142, 88, 30, 15); g.fill();
txt(g, '立即部署', CW / 2 - 48, 157.5, `800 11px ${SANS}`, '#07080F', 'center', 'middle');
g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, CW / 2 + 4, 142, 88, 30, 15); g.fill();
g.strokeStyle = 'rgba(255,255,255,.14)'; rr(g, CW / 2 + 4.5, 142.5, 87, 29, 15); g.stroke();
txt(g, '阅读文档', CW / 2 + 48, 157.5, `800 11px ${SANS}`, '#F2F4FF', 'center', 'middle');
}), 0, 0);
cursor(k, mx, my, 0, false);
};
const TILT_H = [0.42, 0.58, 0.5, 0.72, 0.64, 0.86, 0.78, 0.95];
const TILT_WW = 270, TILT_WH = 152, TILT_CX = 380, TILT_TOP = 34;
const TILT_bar = UXA_bz(.3, 1.3, .5, 1);
let TILT_BUF = null;
let TILT_CHROME = null;
CELLS[15] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
k.drawImage(layer('TILT_bg', g => {
g.save(); g.translate(CW / 2, 0); g.scale(1.6, 0.6);
const rg = g.createRadialGradient(0, 0, 0, 0, 0, 300); rg.addColorStop(0, 'rgba(106,87,242,.12)'); rg.addColorStop(0.7, 'rgba(106,87,242,0)');
g.fillStyle = rg; g.fillRect(-300, 0, 600, 400); g.restore();
g.fillStyle = UX.surface; rr(g, 26, 34, 76, 20, 10); g.fill(); g.strokeStyle = UX.line; g.lineWidth = 1; rr(g, 26.5, 34.5, 75, 19, 10); g.stroke();
txt(g, '团队数据看板', 64, 44.5, `800 10px ${SANS}`, UX.accent, 'center', 'middle');
g.letterSpacing = '-1px';
txt(g, '所有数字', 26, 88, `900 26px ${SANS}`, UX.ink); txt(g, '一屏看全', 26, 118, `900 26px ${SANS}`, UX.ink);
g.letterSpacing = '0px';
txt(g, '把分散的指标实时汇到一起。', 26, 142, `600 11.5px ${SANS}`, UX.ink2);
g.fillStyle = UX.ink; rr(g, 26, 154, 74, 28, 14); g.fill();
txt(g, '免费试用', 63, 168.5, `800 11.5px ${SANS}`, UX.surface, 'center', 'middle');
}), 0, 0);
const p = u < SHOW ? inOut3(seg(u, 0.4, 2.6)) : 1 - inOut3(seg(u, SHOW, SHOW + 0.9));
const e = 1 - Math.pow(1 - p, 2), ang = 34 * (1 - e) * Math.PI / 180, sc = 0.84 + 0.16 * e, ty = -18 * e;
const tUp = 0.4 + 2.2 * UXA_inv(0.88), tDn = SHOW + 0.9 * UXA_inv(0.12);
const full = u >= tUp && u < tDn, tch = full ? tUp : (u >= tDn ? tDn : -9);
if (!TILT_BUF) { TILT_BUF = document.createElement('canvas'); TILT_BUF.width = TILT_WW * 2; TILT_BUF.height = TILT_WH * 2; }
if (!TILT_CHROME) {
TILT_CHROME = document.createElement('canvas'); TILT_CHROME.width = TILT_WW * 2; TILT_CHROME.height = TILT_WH * 2;
const c = TILT_CHROME.getContext('2d'); c.scale(2, 2);
c.save(); rr(c, 0, 0, TILT_WW, TILT_WH, 12); c.clip();
c.fillStyle = UX.surface; c.fillRect(0, 0, TILT_WW, TILT_WH);
c.fillStyle = UX.surface2; c.fillRect(0, 0, TILT_WW, 20);
for (let i = 0; i < 3; i++) { c.fillStyle = UX.line2; c.beginPath(); c.arc(13 + i * 11, 10, 3.5, 0, TAU); c.fill(); }
[['月收入', '¥48万'], ['注册数', '1,284'], ['回访率', '62%']].forEach(([a, b], i) => {
const x = 10 + i * 85; c.fillStyle = UX.surface2; rr(c, x, 28, 80, 36, 8); c.fill();
txt(c, a, x + 7, 41, `800 8px ${SANS}`, UX.ink3); txt(c, b, x + 7, 58, `900 13px ${SANS}`, UX.ink);
});
c.strokeStyle = UX.line; c.lineWidth = 1;
for (let y = 72; y < 142; y += 16) { c.beginPath(); c.moveTo(10, y + 0.5); c.lineTo(TILT_WW - 10, y + 0.5); c.stroke(); }
c.restore();
c.strokeStyle = UX.line; c.lineWidth = 1; rr(c, 0.5, 0.5, TILT_WW - 1, TILT_WH - 1, 12); c.stroke();
}
const g = TILT_BUF.getContext('2d');
g.save(); g.clearRect(0, 0, TILT_WW * 2, TILT_WH * 2); g.drawImage(TILT_CHROME, 0, 0); g.scale(2, 2);
g.save(); rr(g, 0, 0, TILT_WW, TILT_WH, 12); g.clip();
const bw = (TILT_WW - 28 - 7 * 6) / 8;
TILT_H.forEach((hv, i) => {
const q = TILT_bar(clamp((u - tch - i * 0.05) / 0.7));
const v = full ? mix(0.15, hv, q) : (tch > 0 ? mix(hv, 0.15, q) : 0.15), bh = 66 * v, x = 14 + i * (bw + 6);
const bg = g.createLinearGradient(0, 142 - bh, 0, 142); bg.addColorStop(0, UX.accent); bg.addColorStop(1, 'rgba(106,87,242,.45)');
g.fillStyle = bg; rr(g, x, 142 - bh, bw, bh + 4, 4); g.fill();
});
g.restore();
g.restore();
const P = 900, N = 16, proj = yl => { const y = yl * sc, z = y * Math.sin(ang), s = P / (P - z); return [TILT_TOP + (ty * sc + y * Math.cos(ang)) * s, s]; };
const [yb, sb] = proj(TILT_WH);
k.save(); k.shadowColor = 'rgba(40,30,80,.3)'; k.shadowBlur = (20 + 34 * e) * 0.5; k.shadowOffsetY = (10 + 24 * e) * 0.6;
const wb = TILT_WW * sc * sb, wt = TILT_WW * sc, yt = proj(0)[0];
k.fillStyle = UX.surface; k.beginPath(); k.moveTo(TILT_CX - wt / 2 + 12, yt + 6); k.lineTo(TILT_CX + wt / 2 - 12, yt + 6); k.lineTo(TILT_CX + wb / 2 - 12, yb - 4); k.lineTo(TILT_CX - wb / 2 + 12, yb - 4); k.closePath(); k.fill();
k.restore();
for (let i = 0; i < N; i++) {
const a = i / N * TILT_WH, b = (i + 1) / N * TILT_WH, [y0, s0] = proj(a), [y1, s1] = proj(b), ww = TILT_WW * sc * (s0 + s1) / 2;
k.drawImage(TILT_BUF, 0, a * 2, TILT_WW * 2, (b - a) * 2, TILT_CX - ww / 2, y0, ww, y1 - y0 + 0.6);
}
const ho = p * 210 > 8 ? 0 : 1, bob = 2 - 2 * Math.cos(TAU * 4 * u / CYC);
if (ho) {
txt(k, '滚动', 470, 188, `800 9.5px ${SANS}`, UX.ink3, 'center');
k.strokeStyle = UX.ink3; k.lineWidth = 1.8; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(466, 192 + bob); k.lineTo(470, 196 + bob); k.lineTo(474, 192 + bob); k.stroke();
}
scrollbar(k, p, 0.4, CW - 8);
};
const WARP_N = 280;
const WARP_SIM = (() => {
const S = 768, dt = CYC / S, V = new Float32Array(S + 1), D = new Float32Array(S + 1), SX = new Float32Array(S + 1), SY = new Float32Array(S + 1);
let v = 0.22, d = 0, sx = 0, sy = 0;
for (let j = 0; j <= S; j++) {
const t = j * dt, warp = t >= 1.2 && t < 3.6, [px, py] = WARP_ptr(t), on = t > 0.5 && t < 5.2;
const ax = on ? (px / CW - 0.5) * 2 : 0, ay = on ? (py / CH - 0.5) * 2 : 0;
if (j) {
v += ((warp ? 3.2 : 0.22) - v) * (1 - Math.pow(warp ? 0.25 : 0.12, dt));
sx += (ax - sx) * (1 - Math.pow(0.05, dt)); sy += (ay - sy) * (1 - Math.pow(0.05, dt));
d += v * dt;
}
V[j] = mix(v, 0.22, resetK(t)); SX[j] = sx * fadeIn(t); SY[j] = sy * fadeIn(t); D[j] = d;
}
const f = Math.round(D[S]) / D[S];
for (let j = 0; j <= S; j++) D[j] *= f;
return { V, D, SX, SY, S, total: Math.round(D[S]) };
})();
function WARP_ptr(t) { return UXA_path([[0, 590, 240], [0.4, 590, 240], [1.1, CW / 2 + 6, 184], [3.7, CW / 2 + 6, 184], [4.2, 380, 70], [4.8, 150, 60], [5.4, 590, 240]], t); }
const WARP_at = (arr, u) => { const S = WARP_SIM.S, x = clamp(u / CYC) * S, i = Math.min(S - 1, Math.floor(x)); return arr[i] + (arr[i + 1] - arr[i]) * (x - i); };
CELLS[16] = (k, w, h, u) => {
k.drawImage(layer('WARP_bg', g => {
const rg = g.createRadialGradient(CW / 2, CH / 2, 0, CW / 2, CH / 2, CW * 0.7 * 0.7); rg.addColorStop(0, '#0B1230'); rg.addColorStop(1, '#02030A');
g.fillStyle = rg; g.fillRect(0, 0, CW, CH);
}), 0, 0);
const v = WARP_at(WARP_SIM.V, u), D = WARP_at(WARP_SIM.D, u), M = WARP_SIM.total;
const ox = CW / 2 + WARP_at(WARP_SIM.SX, u) * 70, oy = CH / 2 + WARP_at(WARP_SIM.SY, u) * 60, f = 150, blue = Math.min(1, Math.max(0, (v - 0.22) / 1.6));
const tail = v * (0.05 + 0.08 * blue);
k.lineCap = 'round';
for (let i = 0; i < WARP_N; i++) {
const ph = hash(i * 3 + 1) + D, n = Math.floor(ph), z = 1 - (ph - n) * 0.98, sd = i * 97 + ((n % M) + M) % M * 13;
const sx = (hash(sd + 1) - 0.5) * 2.8, sy = (hash(sd + 2) - 0.5) * 1.6, c = hash(sd + 3);
const x = ox + sx / z * f, y = oy + sy / z * f;
if (x < -20 || x > CW + 20 || y < -20 || y > CH + 20) continue;
const pz = Math.min(1.02, z + tail), px = ox + sx / pz * f, py = oy + sy / pz * f;
const a = Math.min(1, (1 - z) * 1.4), lw = Math.max(0.6, (1 - z) * 2.6);
k.strokeStyle = `rgba(${Math.round(255 - blue * 120 * c)},${Math.round(255 - blue * 40)},255,${a.toFixed(2)})`; k.lineWidth = lw;
k.beginPath(); k.moveTo(px, py); k.lineTo(x + 0.01, y); k.stroke();
}
if (blue > 0.05) glow(k, ox, oy, 120, '120,190,255', 0.25 * blue);
const warp = u >= 1.2 && u < 3.6;
k.fillStyle = warp ? '#4DABF7' : 'rgba(255,255,255,.12)'; rr(k, 18, 16, 40, 22, 11); k.fill();
txt(k, warp ? '跃迁' : '巡航', 38, 27.5, `700 12px ${SANS}`, warp ? '#03122B' : '#FFFFFF', 'center', 'middle');
txt(k, '×' + (v / 0.22).toFixed(1), 66, 28, `700 12px ${MONO}`, '#FFFFFF', 'left', 'middle');
k.save(); k.translate(CW / 2, 184); const bs = warp ? 0.96 : 1; k.scale(bs, bs);
k.fillStyle = warp ? 'rgba(77,171,247,.35)' : 'rgba(255,255,255,.1)'; rr(k, -50, -15, 100, 30, 15); k.fill();
k.strokeStyle = 'rgba(255,255,255,.25)'; k.lineWidth = 1; rr(k, -49.5, -14.5, 99, 29, 15); k.stroke();
txt(k, '按住跃迁', 0, 1, `800 12.5px ${SANS}`, '#FFFFFF', 'center', 'middle'); k.restore();
const [px, py] = WARP_ptr(u);
cursor(k, px, py, pingPong(u, 1.1, 1.2, 3.6, 3.7), false);
};
const MESH_LINK = 72, MESH_PL = 120;
const MESH_P = Array.from({ length: 72 }, (_, i) => ({ x: 8 + hash(i * 5 + 1) * (CW - 16), y: 8 + hash(i * 5 + 2) * (CH - 16), ax: 6 + hash(i * 5 + 3) * 8, ay: 5 + hash(i * 5 + 4) * 7, n: 1 + (i % 2), ph: hash(i * 5 + 5) * TAU, ph2: hash(i * 5 + 6) * TAU }));
const MESH_BURST = 2.8;
const MESH_ptr = u => UXA_path([[0, 590, 240], [0.6, 560, 200], [1.6, 380, 110], [2.8, 250, 96], [3.0, 250, 96], [4.0, 140, 70], [4.8, 90, 140], [5.6, -40, 240], [6.4, -40, 240]], u);
const MESH_on = u => clamp(seg(u, 0.5, 1.0)) * (1 - clamp(seg(u, 5.0, 5.5)));
const MESH_fold = (v, L) => { const m = ((v % (2 * L)) + 2 * L) % (2 * L); return m > L ? 2 * L - m : m; };
CELLS[17] = (k, w, h, u) => {
k.drawImage(layer('MESH_bg', g => {
g.fillStyle = '#0A0D1F'; g.fillRect(0, 0, CW, CH);
g.save(); g.translate(CW * 0.2, 0); g.scale(1, 0.9 * CH / (1.2 * CW) * 2.2);
const rg = g.createRadialGradient(0, 0, 0, 0, 0, CW * 0.72); rg.addColorStop(0, '#1E2552'); rg.addColorStop(1, 'rgba(30,37,82,0)');
g.fillStyle = rg; g.fillRect(-CW, -CW, CW * 3, CW * 3); g.restore();
}), 0, 0);
const on = MESH_on(u), [mx, my] = MESH_ptr(u);
const pts = MESH_P.map(p => {
let x = p.x + p.ax * Math.sin(TAU * p.n * u / CYC + p.ph), y = p.y + p.ay * Math.sin(TAU * p.n * u / CYC + p.ph2);
if (on > 0) { const dx = mx - x, dy = my - y, d = Math.hypot(dx, dy); if (d < MESH_PL && d > 12) { const g = 16 * (1 - d / MESH_PL) * on; x += dx / d * g; y += dy / d * g; } }
return [x, y, 1.6];
});
if (u >= MESH_BURST) {
const t = u - MESH_BURST, [bx, by] = MESH_ptr(MESH_BURST), fade = fadeIn(u);
for (let j = 0; j < 9; j++) {
const a = j / 9 * TAU + hash(j + 300) * 0.4, s = 60 + hash(j + 310) * 70, dist = 30 * t + (s - 30) * (1 - Math.exp(-1.5 * t)) / 1.5;
if (fade > 0.02) pts.push([MESH_fold(bx + Math.cos(a) * dist, CW), MESH_fold(by + Math.sin(a) * dist, CH), t < 0.6 ? 1.6 + (1 - t / 0.6) * 2.4 : 1.6, fade]);
}
}
let links = 0;
k.lineWidth = 1;
for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
const dx = pts[a][0] - pts[b][0], dy = pts[a][1] - pts[b][1];
if (Math.abs(dx) > MESH_LINK || Math.abs(dy) > MESH_LINK) continue;
const d = Math.hypot(dx, dy); if (d > MESH_LINK) continue;
links++;
const al = (1 - d / MESH_LINK) * 0.45 * (pts[a][3] ?? 1) * (pts[b][3] ?? 1);
k.strokeStyle = `hsla(${(210 + pts[a][0] / CW * 90).toFixed(0)},90%,75%,${al.toFixed(2)})`;
k.beginPath(); k.moveTo(pts[a][0], pts[a][1]); k.lineTo(pts[b][0], pts[b][1]); k.stroke();
}
if (on > 0.01) {
k.lineWidth = 1.3;
for (const p of pts) {
const d = Math.hypot(p[0] - mx, p[1] - my); if (d > MESH_PL) continue;
links++;
k.strokeStyle = `rgba(255,224,130,${((1 - d / MESH_PL) * 0.8 * on).toFixed(2)})`;
k.beginPath(); k.moveTo(mx, my); k.lineTo(p[0], p[1]); k.stroke();
}
k.globalAlpha = on; k.fillStyle = '#FFE082'; k.beginPath(); k.arc(mx, my, 3.5, 0, TAU); k.fill(); k.globalAlpha = 1;
}
k.fillStyle = '#E7ECFF';
for (const p of pts) { k.globalAlpha = p[3] ?? 1; k.beginPath(); k.arc(p[0], p[1], p[2], 0, TAU); k.fill(); }
k.globalAlpha = 1;
k.fillStyle = 'rgba(255,255,255,.1)'; rr(k, 14, 12, 92, 22, 11); k.fill();
txt(k, `${links} 条连线`, 60, 23.5, `700 11.5px ${MONO}`, '#C5D0FF', 'center', 'middle');
ripple(k, mx, my, (u - MESH_BURST) / 0.5, '255,224,130');
cursor(k, mx, my, pingPong(u, MESH_BURST - 0.1, MESH_BURST, MESH_BURST + 0.02, MESH_BURST + 0.16), false);
};
const DOTW_GAP = 17;
const DOTW_DOTS = (() => { const d = []; for (let y = 12; y < CH - 4; y += DOTW_GAP) for (let x = 14; x < CW - 4; x += DOTW_GAP) d.push([x, y]); return d; })();
const DOTW_ptr = u => UXA_path([[0, 590, 240], [0.4, 520, 170], [1.4, 360, 60], [2.4, 270, 110], [2.6, 270, 110], [3.6, 130, 150], [4.4, 60, 60], [5.0, -40, -40], [6.4, -40, -40]], u);
const DOTW_WAVES = (() => {
const W = [];
for (let t = 0.45; t < 4.95; t += 0.11) { const [x, y] = DOTW_ptr(t); if (x > 0 && x < CW && y > 0 && y < CH) W.push([t, x, y, 0.55]); }
W.push([2.4, 270, 110, 1.6]);
return W.sort((a, b) => a[0] - b[0]);
})();
CELLS[18] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const live = [];
for (const wv of DOTW_WAVES) for (const off of [0, CYC]) { const age = u - wv[0] + off; if (age >= 0 && age < 2.6) live.push([age, wv[1], wv[2], wv[3]]); }
live.sort((a, b) => a[0] - b[0]); live.length = Math.min(live.length, 14);
for (const d of DOTW_DOTS) {
let hsum = 0;
for (const [age, x, y, a] of live) {
const kk = Math.hypot(d[0] - x, d[1] - y) - age * 170;
if (kk > 0 || kk < -90) continue;
hsum += Math.sin(kk / 14) * Math.exp(kk / 60) * a * Math.exp(-age * 1.3);
}
const m = clamp(hsum, -1, 1.6), calm = Math.abs(m) < 0.04;
k.globalAlpha = calm ? 0.55 : 1;
k.fillStyle = calm ? UX.ink3 : `hsl(${(230 - Math.max(0, m) * 110).toFixed(0)} 85% ${(58 - Math.min(0, m) * 10).toFixed(0)}%)`;
k.beginPath(); k.arc(d[0], d[1] - m * 3, 1.6 + Math.max(0, m) * 3.4, 0, TAU); k.fill();
}
k.globalAlpha = 1;
const [px, py] = DOTW_ptr(u);
cursor(k, px, py, pingPong(u, 2.3, 2.4, 2.42, 2.56));
};
const PWORD_WORDS = ['HELLO', 'NICE', 'LUCIAN'];
const PWORD_FONT = { H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'], I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'] };
const PWORD_N = 720, PWORD_CELL = 12, PWORD_EV = [[1.8, 1], [3.6, 2], [5.4, 0]];
const PWORD_W2 = 38, PWORD_C = 7.5, PWORD_AL = PWORD_C / 2, PWORD_WD = Math.sqrt(PWORD_W2 - PWORD_AL * PWORD_AL);
const PWORD_T = PWORD_WORDS.map((wd, wi) => {
const cols = wd.length * 6 - 1, x0 = CW / 2 - cols * PWORD_CELL / 2, y0 = CH / 2 - 7 * PWORD_CELL / 2, pts = [];
Array.from(wd).forEach((ch, li) => PWORD_FONT[ch].forEach((row, r) => Array.from(row).forEach((b, c) => {
if (b !== '1') return;
for (let a = 0; a < 3; a++) for (let bb = 0; bb < 3; bb++) pts.push([x0 + (li * 6 + c) * PWORD_CELL + 2 + a * 4, y0 + r * PWORD_CELL + 2 + bb * 4]);
})));
for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(hash(wi * 9000 + i) * (i + 1)); const t = pts[i]; pts[i] = pts[j]; pts[j] = t; }
return Array.from({ length: PWORD_N }, (_, i) => {
if (i < pts.length) return [pts[i][0] + (hash(wi * 7000 + i) - 0.5) * 1.5, pts[i][1] + (hash(wi * 7100 + i) - 0.5) * 1.5, 1];
const a = hash(wi * 7200 + i) * TAU, r = 1 + hash(wi * 7300 + i) * 0.4;
return [CW / 2 + Math.cos(a) * 200 * r, CH / 2 + Math.sin(a) * 78 * r, 0];
});
});
const PWORD_spr = (d, v0, t) => {
const e = Math.exp(-PWORD_AL * t), c = Math.cos(PWORD_WD * t), s = Math.sin(PWORD_WD * t), B = (v0 + PWORD_AL * d) / PWORD_WD;
return [e * (d * c + B * s), e * (-PWORD_AL * (d * c + B * s) + (-d * PWORD_WD * s + B * PWORD_WD * c))];
};
const PWORD_ST = (() => {
const st = [];
let prev = PWORD_T[0].map(() => [0, 0, 0, 0]), tp = 0, wp = 0;
PWORD_EV.forEach(([t, wi], ei) => {
const cur = PWORD_T[wi].map((T, i) => {
const [dx, vx] = PWORD_spr(prev[i][0], prev[i][2], t - tp), [dy, vy] = PWORD_spr(prev[i][1], prev[i][3], t - tp);
const P = PWORD_T[wp][i];
return [P[0] + dx - T[0], P[1] + dy - T[1], vx + (hash(ei * 5000 + i * 2) - 0.5) * 260, vy + (hash(ei * 5000 + i * 2 + 1) - 0.5) * 260];
});
st.push(cur); prev = cur; tp = t; wp = wi;
});
return st;
})();
const PWORD_ptr = u => UXA_path([[0, 590, 240], [0.4, 520, 200], [0.9, 340, 96], [1.5, 200, 112], [1.8, 200, 112], [2.4, 330, 180], [3.4, 400, 178], [3.6, 400, 178], [4.4, 590, 240], [6.4, 590, 240]], u);
const PWORD_HUE = Array.from({ length: PWORD_N }, (_, i) => 250 + hash(i + 8000) * 80);
CELLS[19] = (k, w, h, u) => {
k.drawImage(layer('PWORD_bg', g => {
g.fillStyle = '#0A0716'; g.fillRect(0, 0, CW, CH);
g.save(); g.translate(CW / 2, CH * 0.45); g.scale(1, 0.7 * CH / (0.9 * CW) * 2.6);
const rg = g.createRadialGradient(0, 0, 0, 0, 0, CW * 0.9 * 0.7 / 1.4); rg.addColorStop(0, '#22144A'); rg.addColorStop(1, 'rgba(34,20,74,0)');
g.fillStyle = rg; g.fillRect(-CW, -CW, CW * 2, CW * 2); g.restore();
}), 0, 0);
let ei = -1; for (let j = 0; j < PWORD_EV.length; j++) if (u >= PWORD_EV[j][0]) ei = j;
const wi = ei < 0 ? 0 : PWORD_EV[ei][1], T = PWORD_T[wi], t = ei < 0 ? 0 : u - PWORD_EV[ei][0];
const settle = inOut3(seg(u, 6.0, CYC));
const [mx, my] = PWORD_ptr(u), push = clamp(seg(u, 0.5, 0.8)) * (1 - clamp(seg(u, 1.5, 1.9)));
k.globalCompositeOperation = 'lighter';
for (let i = 0; i < PWORD_N; i++) {
let x = T[i][0], y = T[i][1], sp = 0;
if (ei >= 0) {
const S = PWORD_ST[ei][i], [dx, vx] = PWORD_spr(S[0], S[2], t), [dy, vy] = PWORD_spr(S[1], S[3], t);
x += dx * (1 - settle); y += dy * (1 - settle); sp = Math.min(1, Math.hypot(vx, vy) / 300) * (1 - settle);
}
if (push > 0) {
const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
if (d2 < 3600) { const d = Math.sqrt(d2) + 0.01, f = (1 - d2 / 3600) * 26 * push; x += dx / d * f; y += dy / d * f; }
}
k.fillStyle = `hsla(${(PWORD_HUE[i] - sp * 60).toFixed(0)},90%,${(68 + sp * 20).toFixed(0)}%,${T[i][2] ? 0.9 : 0.18})`;
k.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
}
k.globalCompositeOperation = 'source-over';
let press = 0; for (const [tt] of PWORD_EV.slice(0, 2)) press = Math.max(press, pingPong(u, tt - 0.1, tt, tt + 0.02, tt + 0.16));
for (const [tt] of PWORD_EV.slice(0, 2)) { const [rx, ry] = PWORD_ptr(tt); ripple(k, rx, ry, (u - tt) / 0.5, '183,164,255'); }
cursor(k, mx, my, press, false);
};
const CSB_CARDS = [['极速部署', '一次推送，全球生效'], ['实时分析', '数字即时跳动'], ['安全登录', '无需密码即可登录'], ['自动扩容', '从容应对高峰']];
const CSB_X0 = 14, CSB_G = 10, CSB_W = (CW - 28 - 30) / 4, CSB_Y = 14, CSB_H = CH - 28;
const CSB_TIN = 0.3 + (30 / 600) * 4.6, CSB_TOUT = 0.3 + (569 / 600) * 4.6;
function CSB_icon(k, i, x, y) {
k.save(); k.translate(x + 7, y + 7); k.scale(16 / 24, 16 / 24); k.lineCap = 'round'; k.lineJoin = 'round';
if (i === 0) { k.fillStyle = '#B197FC'; k.beginPath(); k.moveTo(5, 19); k.lineTo(12, 5); k.lineTo(19, 19); k.lineTo(12, 16); k.closePath(); k.fill(); }
else if (i === 1) { k.strokeStyle = '#74C0FC'; k.lineWidth = 2.2; k.beginPath(); k.moveTo(4, 18); k.lineTo(4, 9); k.moveTo(10, 18); k.lineTo(10, 5); k.moveTo(16, 18); k.lineTo(16, 12); k.moveTo(22, 18); k.lineTo(2, 18); k.stroke(); }
else if (i === 2) { k.fillStyle = '#63E6BE'; k.beginPath(); k.moveTo(12, 3); k.lineTo(19, 6); k.lineTo(19, 11); k.bezierCurveTo(19, 16, 16, 19, 12, 21); k.bezierCurveTo(8, 19, 5, 16, 5, 11); k.lineTo(5, 6); k.closePath(); k.fill(); }
else { k.strokeStyle = '#FFA94D'; k.lineWidth = 2.2; k.beginPath(); k.moveTo(4, 14); k.lineTo(8, 10); k.lineTo(12, 14); k.lineTo(20, 6); k.moveTo(14, 6); k.lineTo(20, 6); k.lineTo(20, 12); k.stroke(); }
k.restore();
}
CELLS[20] = (k, w, h, u) => {
k.fillStyle = '#0A0B10'; k.fillRect(0, 0, CW, CH);
const s = seg(u, 0.3, 4.9), px = -30 + 600 * s, py = 104 + 50 * Math.sin(s * TAU * 1.5);
let o = 0;
if (u >= CSB_TIN && u < CSB_TOUT) o = 1 - Math.exp(-8 * (u - CSB_TIN));
else if (u >= CSB_TOUT) o = (1 - Math.exp(-8 * (CSB_TOUT - CSB_TIN))) * Math.exp(-2.5 * (u - CSB_TOUT)) * (1 - seg(u, 6.0, 6.4));
for (let i = 0; i < 4; i++) {
const x = CSB_X0 + i * (CSB_W + CSB_G), y = CSB_Y;
rr(k, x, y, CSB_W, CSB_H, 18); k.fillStyle = 'rgba(255,255,255,.08)'; k.fill();
if (o > 0.003) {
const g = k.createRadialGradient(px, py, 0, px, py, 160);
g.addColorStop(0, `rgba(132,94,247,${o})`); g.addColorStop(0.4, `rgba(77,171,247,${o * 0.5})`); g.addColorStop(0.7, 'rgba(77,171,247,0)');
k.fillStyle = g; k.fill();
}
rr(k, x + 1.5, y + 1.5, CSB_W - 3, CSB_H - 3, 16.5); k.fillStyle = '#12141C'; k.fill();
if (o > 0.003) {
const g = k.createRadialGradient(px, py, 0, px, py, 220);
g.addColorStop(0, `rgba(132,94,247,${o * 0.14})`); g.addColorStop(0.6, 'rgba(132,94,247,0)');
k.fillStyle = g; k.fill();
}
rr(k, x + 14, y + 14, 30, 30, 10); k.fillStyle = 'rgba(255,255,255,.06)'; k.fill();
k.strokeStyle = 'rgba(255,255,255,.08)'; k.lineWidth = 1; k.stroke();
CSB_icon(k, i, x + 14, y + 14);
txt(k, CSB_CARDS[i][0], x + 14, y + CSB_H - 34, UXB_f(800, 13.5), '#E9ECF5');
txt(k, CSB_CARDS[i][1], x + 14, y + CSB_H - 16, UXB_f(600, 10.5), '#8A90A6');
}
if (px > -20 && px < CW + 4) cursor(k, px, py);
};
const HFP_WK = [['House of Wind', '建筑', '2026'], ['Salt Studio', '品牌', '2025'], ['Night Library', '应用', '2025'], ['Blue Garden', '展览', '2024'], ['Paper Workshop', '包装', '2024'], ['Slow Post Office', '网页', '2023']];
const HFP_ART = [['city', '#DEE2E6', '#868E96', '#343A40'], ['sea', '#FFFFFF', '#CED4DA', '#ADB5BD'], ['night', '#1B1F3B', '#FFE066'], ['sky', '#A5D8FF', '#2F9E44', '#1E6B30'], ['split', '#F8F0E3', '#D9B482', '#B08A55'], ['sun', '#FFA8A8', '#C92A2A', '#FFE3E3']];
const HFP_TOP = 30, HFP_RH = 29, HFP_PW = 84, HFP_PH = 105;
const HFP_ry = r => HFP_TOP + HFP_RH * (r + 0.5);
const HFP_KEYS = [[0.3, 250, -16], [0.8, 230, HFP_ry(0)], [1.25, 290, HFP_ry(0) + 3], [1.55, 270, HFP_ry(1)], [2.0, 330, HFP_ry(1) - 2], [2.3, 300, HFP_ry(2)], [2.7, 250, HFP_ry(2) + 3], [3.0, 280, HFP_ry(3)], [3.4, 340, HFP_ry(3)], [3.7, 310, HFP_ry(4)], [4.1, 260, HFP_ry(4) + 2], [4.4, 290, HFP_ry(5)], [4.8, 330, HFP_ry(5)], [5.2, 350, CH + 26]];
const HFP_row = p => (p[0] >= 18 && p[0] <= CW - 18 && p[1] >= HFP_TOP && p[1] < HFP_TOP + HFP_RH * 6 ? Math.floor((p[1] - HFP_TOP) / HFP_RH) : -1);
const HFP_EV = UXB_changes(u => HFP_row(UXB_path(u, HFP_KEYS)));
const HFP_ON = [0, 1, 2, 3, 4, 5].map(r => [[-1, 0], ...HFP_EV.slice(1).map(([t, v]) => [t, v === r ? 1 : 0])]);
const HFP_ANY = [[-1, 0], ...HFP_EV.slice(1).map(([t, v]) => [t, v >= 0 ? 1 : 0])];
const HFP_STRIP = [[-1, 0], ...HFP_EV.slice(1).filter(e => e[1] >= 0)];
CELLS[21] = (k, w, h, u) => {
k.fillStyle = '#111111'; k.fillRect(0, 0, CW, CH);
txt(k, 'SELECTED WORK', 20, 21, UXB_f(750, 9.5), '#8D8880');
txt(k, '2023—26', CW - 20, 21, UXB_f(750, 9.5), '#8D8880', 'right');
k.fillStyle = '#2A2826';
for (let r = 0; r <= 6; r++) k.fillRect(18, HFP_TOP + r * HFP_RH, CW - 36, 1);
const any = UXB_ramp(u, HFP_ANY, 0.25, x => x);
for (let r = 0; r < 6; r++) {
const on = UXB_ramp(u, HFP_ON[r], 0.25, x => x), sh = 10 * UXB_ramp(u, HFP_ON[r], 0.35, backOut);
const y = HFP_TOP + r * HFP_RH, col = rgba(lerpC([242, 239, 234], [92, 88, 82], any * (1 - on)), 1);
txt(k, HFP_WK[r][0], 20 + sh, y + 21, UXB_f(800, 16), col);
txt(k, `${HFP_WK[r][1]} · ${HFP_WK[r][2]}`, CW - 46 + sh, y + 19, UXB_f(650, 9.5), '#8D8880', 'right');
if (on > 0.01) { k.save(); k.globalAlpha = on; txt(k, '→', CW - 38 + sh - 8 * (1 - on), y + 20, UXB_f(700, 14), '#F2EFEA'); k.restore(); }
}
const vis = any;
if (vis > 0.01) {
const sc = 0.6 + 0.4 * UXB_ramp(u, HFP_ANY, 0.35, backOut);
const p = UXB_path(u - 0.11, HFP_KEYS), p2 = UXB_path(u - 0.11 - 1 / 60, HFP_KEYS);
const tilt = clamp((p[0] - p2[0]) * 60 * 0.02, -12, 12) * Math.PI / 180;
const x = p[0] + 18, y = clamp(p[1] - HFP_PH / 2, 4, CH - HFP_PH - 4), st = UXB_ramp(u, HFP_STRIP, 0.5, inOut3);
k.save(); k.globalAlpha = vis; k.translate(x + HFP_PW / 2, y + HFP_PH / 2); k.rotate(tilt); k.scale(sc, sc);
k.save(); k.shadowColor = 'rgba(0,0,0,.6)'; k.shadowBlur = 22; k.shadowOffsetY = 10;
rr(k, -HFP_PW / 2, -HFP_PH / 2, HFP_PW, HFP_PH, 6); k.fillStyle = '#222'; k.fill(); k.restore();
rr(k, -HFP_PW / 2, -HFP_PH / 2, HFP_PW, HFP_PH, 6); k.clip();
const i0 = Math.floor(st);
for (let j = Math.max(0, i0); j <= Math.min(5, i0 + 1); j++) UXB_pic(k, -HFP_PW / 2, -HFP_PH / 2 + (j - st) * HFP_PH, HFP_PW, HFP_PH, HFP_ART[j]);
k.restore();
}
const c = UXB_path(u, HFP_KEYS);
if (u > 0.3 && u < 5.2) cursor(k, c[0], c[1]);
};
const CPT_ART = [['sky', '#FFB4A2', '#5C7CFA', '#3B5BDB'], ['sun', '#2B8A3E', '#8CE99A', '#FFF3BF'], ['night', '#1B1F3B', '#FCC419'], ['sea', '#FFD8A8', '#E8590C', '#FFF4E6'], ['split', '#E7F5FF', '#748FFC', '#4C6EF5'], ['sky', '#D0BFFF', '#7048E8', '#5F3DC4'], ['sea', '#A5D8FF', '#1864AB', '#E7F5FF'], ['night', '#1A1B4B', '#FFF3BF'], ['sun', '#FFA94D', '#C92A2A', '#FFE8CC'], ['city', '#E3FAFC', '#66D9E8', '#0C8599']];
const CPT_PW = 58, CPT_PH = 72, CPT_CLICK = 3.5;
function CPT_ptr(u) {
if (u < 2.6) { const s = seg(u, 0.3, 2.6); return [-20 + 490 * s, 104 + 62 * Math.sin(s * TAU * 2)]; }
return UXB_path(u, [[2.6, 470, 104], [3.3, 270, 112], [3.7, 270, 112], [4.6, 570, 60]]);
}
const CPT_DROPS = (() => {
const D = []; let last = null;
for (let i = Math.round(0.3 * 240); i <= Math.round(4.7 * 240); i++) {
const t = i / 240, q = CPT_ptr(t);
if (q[0] < 0 || q[0] > CW || q[1] < 0 || q[1] > CH) { last = null; continue; }
if (!last) { last = q; continue; }
if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 46) { D.push({ t, x: q[0], y: q[1], r: (hash(D.length + 3) - 0.5) * 24 + (q[0] - last[0]) * 0.06, life: 0.9 }); last = q; }
}
const c = CPT_ptr(CPT_CLICK);
for (let i = 0; i < 5; i++) D.push({ t: CPT_CLICK + i * 0.06, x: c[0] + (i - 2) * 16, y: c[1] + Math.abs(i - 2) * 4, r: (i - 2) * 12, life: 1.4 });
D.sort((a, b) => a.t - b.t);
const live = [];
D.forEach((d, i) => {
d.art = i % 10; d.kill = d.t + d.life;
for (let j = live.length - 1; j >= 0; j--) if (live[j].kill + 0.46 <= d.t) live.splice(j, 1);
live.push(d);
if (live.length > 14) { const o = live.shift(); o.kill = Math.min(o.kill, d.t); }
});
return D;
})();
CELLS[22] = (k, w, h, u) => {
k.fillStyle = '#F4F1EA'; k.fillRect(0, 0, CW, CH);
txt(k, '照片里的四季', CW / 2, 112, UXB_f(900, 40), '#1E1B16', 'center');
txt(k, '移动指针，落下照片', CW / 2, 136, UXB_f(700, 11.5), '#8A8274', 'center');
for (const d of CPT_DROPS) {
if (u < d.t || u > d.kill + 0.45) continue;
let sc, al, dy = 0;
if (u < d.kill) { const e = seg(u, d.t, d.t + 0.32); sc = 0.3 + 0.7 * backOut(e); al = clamp(e * 1.6); }
else { const e = seg(u, d.kill, d.kill + 0.45), ei = e * e; sc = 1 - 0.6 * ei; al = 1 - ei; dy = 14 * ei; }
k.save(); k.globalAlpha = al; k.translate(d.x, d.y + dy); k.rotate(d.r * Math.PI / 180); k.scale(sc, sc);
k.save(); k.shadowColor = 'rgba(30,27,22,.32)'; k.shadowBlur = 12; k.shadowOffsetY = 6;
rr(k, -CPT_PW / 2, -CPT_PH / 2, CPT_PW, CPT_PH, 3); k.fillStyle = '#FFFFFF'; k.fill(); k.restore();
UXB_pic(k, -CPT_PW / 2 + 4, -CPT_PH / 2 + 4, CPT_PW - 8, CPT_PH - 14, CPT_ART[d.art]);
k.restore();
}
const c = CPT_ptr(u);
ripple(k, c[0], c[1], seg(u, CPT_CLICK, CPT_CLICK + 0.5), '30,27,22');
if (u > 0.3 && u < 4.6) cursor(k, c[0], c[1], UXB_press(u, CPT_CLICK));
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
