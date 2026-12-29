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
const DAO_TT = [['House of Wind', '建筑'], ['Salt Studio', '品牌'], ['Night Library', '应用'], ['Blue Garden', '展览'], ['Paper Workshop', '包装'], ['Slow Post', '网页'], ['Sea Cinema', '电影'], ['Little Bakery', '品牌'], ['Forest Sounds', '音乐']];
const DAO_ART = [['city', '#ADB5BD', '#343A40', '#212529'], ['sea', '#F8F9FA', '#CED4DA', '#ADB5BD'], ['night', '#1B1F3B', '#FFE066'], ['sky', '#A5D8FF', '#2F9E44', '#237032'], ['split', '#F8F0E3', '#D9B482'], ['sun', '#FFA8A8', '#C92A2A', '#FFE3E3'], ['sea', '#1864AB', '#0B3D91', '#FCC419'], ['sun', '#FFE8CC', '#E8590C', '#FFF4E6'], ['sky', '#B2F2BB', '#087F5B', '#0B5E46']];
const DAO_P = 12, DAO_G = 7, DAO_W = (CW - 2 * DAO_P - 2 * DAO_G) / 3, DAO_H = (CH - 2 * DAO_P - 2 * DAO_G) / 3;
const DAO_xy = i => [DAO_P + (i % 3) * (DAO_W + DAO_G), DAO_P + Math.floor(i / 3) * (DAO_H + DAO_G)];
const DAO_KEYS = [[0.3, -20, 104], [0.9, 95, 104], [1.4, 270, 100], [1.9, 268, 38], [2.4, 440, 36], [2.9, 445, 104], [3.4, 440, 172], [3.9, 265, 170], [4.4, 95, 172], [4.9, -20, 150]];
const DAO_at = p => { for (let i = 0; i < 9; i++) { const [x, y] = DAO_xy(i); if (p[0] >= x && p[0] < x + DAO_W && p[1] >= y && p[1] < y + DAO_H) return i; } return -1; };
const DAO_side = (i, p) => { const [x, y] = DAO_xy(i), dx = (p[0] - x - DAO_W / 2) / DAO_W, dy = (p[1] - y - DAO_H / 2) / DAO_H; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); };
const DAO_EV = (() => {
const E = DAO_TT.map(() => []); let cur = -1;
for (let i = 0; i <= CYC * 240; i++) {
const t = i / 240, p = UXB_path(t, DAO_KEYS), o = DAO_at(p);
if (o === cur) continue;
if (cur >= 0) E[cur].push([t, 0, DAO_side(cur, p)]);
if (o >= 0) E[o].push([t, 1, DAO_side(o, p)]);
cur = o;
}
return E;
})();
const DAO_OUT = [[0, -1.01], [1.01, 0], [0, 1.01], [-1.01, 0]];
function DAO_off(u, ev) {
let fx = 0, fy = -1.01, tx = 0, ty = -1.01, t0 = -1e9;
for (const [t, show, s] of ev) {
if (t > u) break;
const e = uxEase(seg(t, t0, t0 + 0.32)), cx = mix(fx, tx, e), cy = mix(fy, ty, e);
if (show) { fx = DAO_OUT[s][0]; fy = DAO_OUT[s][1]; tx = 0; ty = 0; } else { fx = cx; fy = cy; tx = DAO_OUT[s][0]; ty = DAO_OUT[s][1]; }
t0 = t;
}
const e = uxEase(seg(u, t0, t0 + 0.32)); return [mix(fx, tx, e), mix(fy, ty, e)];
}
CELLS[23] = (k, w, h, u) => {
k.fillStyle = '#F1EEE8'; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < 9; i++) {
const [x, y] = DAO_xy(i);
k.save(); rr(k, x, y, DAO_W, DAO_H, 10); k.clip();
UXB_pic(k, x, y, DAO_W, DAO_H, DAO_ART[i]);
const [ox, oy] = DAO_off(u, DAO_EV[i]);
if (Math.abs(ox) < 1 && Math.abs(oy) < 1) {
const X = x + ox * DAO_W, Y = y + oy * DAO_H;
k.fillStyle = 'rgba(20,18,30,.82)'; k.fillRect(X, Y, DAO_W, DAO_H);
k.save(); k.globalAlpha = 0.7; txt(k, DAO_TT[i][1], X + 10, Y + DAO_H - 34, UXB_f(650, 9.5), '#FFFFFF'); k.restore();
txt(k, DAO_TT[i][0], X + 10, Y + DAO_H - 21, UXB_f(800, 12), '#FFFFFF');
txt(k, '查看 →', X + 10, Y + DAO_H - 8, UXB_f(800, 10), '#FFD8A8');
}
k.restore();
}
const c = UXB_path(u, DAO_KEYS);
if (u > 0.3 && u < 4.9) cursor(k, c[0], c[1]);
};
const CLR_KEYS = [[0.3, -20, 150], [0.7, 70, 120], [1.4, 210, 70], [2.0, 330, 140], [2.6, 420, 96], [3.4, 430, 100], [3.9, 300, 120], [4.4, 260, 110], [5.0, 560, 150]];
const CLR_CLICK = [2.8, 4.1], CLR_R = 54, CLR_FULL = 620;
const CLR_SIM = (() => {
const dt = 1 / 240, n = Math.round(CYC / dt) + 1, S = new Float32Array(n * 5);
let sx = 270, sy = 104, vx = 0, vy = 0, r = 0, rT = 0, full = false, pos = [270, 104], wasIn = false, prev = null;
for (let i = 0; i < n; i++) {
const t = i * dt, p = UXB_path(t, CLR_KEYS), inside = p[0] >= 0 && p[0] <= CW && p[1] >= 0 && p[1] <= CH;
const moved = !prev || p[0] !== prev[0] || p[1] !== prev[1];
if (inside && moved) { if (!rT && !full) { sx = p[0]; sy = p[1]; } pos = p; if (!full) rT = CLR_R; }
if (!inside && wasIn && !full) rT = 0;
for (const c of CLR_CLICK) if (i === Math.round(c * 240)) { full = !full; rT = full ? CLR_FULL : CLR_R; }
vx += ((pos[0] - sx) * 260 - vx * 24) * dt; vy += ((pos[1] - sy) * 260 - vy * 24) * dt; sx += vx * dt; sy += vy * dt;
r += (rT - r) * Math.min(1, dt * (full ? 5 : 12));
S.set([sx, sy, vx, vy, r], i * 5); wasIn = inside; prev = p;
}
return S;
})();
function CLR_text(g, bg, c1, c2) {
g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
const f = UXB_f(900, 58);
const put = (parts, y) => { let x = 60; g.font = f; for (const [s, c] of parts) { txt(g, s, x, y, f, c); x += g.measureText(s).width; } };
return put;
}
CELLS[24] = (k, w, h, u) => {
k.drawImage(layer('CLR_A', g => { const put = CLR_text(g, '#F5F1E8'); put([['再普通的按钮', '#1D1A16']], 93); put([['也藏着一个故事', '#1D1A16']], 155); }), 0, 0);
const i = Math.min(Math.round(u * 240), CLR_SIM.length / 5 - 1) * 5;
const sx = CLR_SIM[i], sy = CLR_SIM[i + 1], vx = CLR_SIM[i + 2], vy = CLR_SIM[i + 3], r = CLR_SIM[i + 4];
if (r > 0.5) {
const spd = Math.min(1, Math.hypot(vx, vy) / 1600), ang = Math.atan2(vy, vx);
const rx = r * (1 + spd * 0.35 * Math.abs(Math.cos(ang))), ry = r * (1 + spd * 0.35 * Math.abs(Math.sin(ang)));
k.save(); k.beginPath(); k.ellipse(sx, sy, rx, ry, 0, 0, TAU); k.clip();
k.drawImage(layer('CLR_B', g => { const put = CLR_text(g, '#1D1A16'); put([['微小的', '#FFD43B'], ['动效', '#FF8787']], 93); put([['也能', '#FFD43B'], ['打动人心', '#FF8787']], 155); }), 0, 0);
k.restore();
const ra = clamp((r - 4) / 6) * (1 - clamp((r - CLR_R - 6) / 20));
if (ra > 0) { k.strokeStyle = `rgba(255,212,59,${0.9 * ra})`; k.lineWidth = 1.5; k.beginPath(); k.ellipse(sx, sy, rx, ry, 0, 0, TAU); k.stroke(); }
}
const c = UXB_path(u, CLR_KEYS);
for (const t of CLR_CLICK) ripple(k, c[0], c[1], seg(u, t, t + 0.5), '255,212,59');
if (u > 0.3 && u < 5.0) cursor(k, c[0], c[1], Math.max(UXB_press(u, CLR_CLICK[0]), UXB_press(u, CLR_CLICK[1])));
};
const SWIPE_D = [
['延南洞 · 咖啡馆', '午后温室', ['安静', '靠窗座位'], ['#FFB547', '#FF6B8B'], ['#FFE2B8', '#FF8A65']],
['圣水洞 · 展览', '光之花园', ['需预约', '2 小时'], ['#5B8CFF', '#7B61FF'], ['#B7A4FF', '#3D5BFF']],
['望远洞 · 书店', '海边书屋', ['独立出版', '饮品'], ['#22C3A6', '#0E7490'], ['#A5F2D3', '#14B8A6']],
['乙支路 · 酒吧', '霓虹之家', ['爵士', '营业到 23 点'], ['#B04FD0', '#2B1B6B'], ['#FF9BD2', '#B04FD0']],
];
const SWIPE_CX = 200, SWIPE_CY = 100, SWIPE_W = 190, SWIPE_H = 150;
function SWIPE_state(i, u) {
const ev = i === 0 ? { s: 0.5, e: 1.6, dir: 1, back: [5.0, 5.6] } : i === 1 ? { s: 2.6, e: 3.7, dir: -1, back: [5.5, 6.1] } : null;
if (!ev) return { dx: 0, out: 0 };
if (u >= ev.back[0]) { const q = inOut3(seg(u, ev.back[0], ev.back[1])); return { dx: ev.dir * 420 * (1 - q), out: 1 - q }; }
if (u < ev.s) return { dx: 0, out: 0 };
if (u < ev.e) return { dx: ev.dir * 150 * inOut3(seg(u, ev.s, ev.e)), out: 0 };
const q = out3(seg(u, ev.e, ev.e + 0.45)); return { dx: ev.dir * (150 + 270 * q), out: q };
}
CELLS[25] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const outs = SWIPE_D.map((_, i) => SWIPE_state(i, u));
const depthOf = i => { let d = 0; for (let j = 0; j < i; j++) d += 1 - outs[j].out; return d; };
for (let i = SWIPE_D.length - 1; i >= 0; i--) {
const d = Math.min(3, depthOf(i)), { dx } = outs[i];
const [place, title, tags, g1, g2] = SWIPE_D[i];
k.save(); k.translate(SWIPE_CX + dx, SWIPE_CY + d * 9 + SWIPE_H / 2); k.rotate(dx * 0.06 * Math.PI / 180); k.scale(1 - d * 0.05, 1 - d * 0.05);
k.translate(0, -SWIPE_H / 2);
k.save(); k.shadowColor = 'rgba(20,10,50,.35)'; k.shadowBlur = 18; k.shadowOffsetY = 10;
const bg = k.createLinearGradient(-SWIPE_W / 2, -SWIPE_H / 2, SWIPE_W / 2, SWIPE_H / 2); bg.addColorStop(0, g1[0]); bg.addColorStop(1, g1[1]);
k.fillStyle = bg; rr(k, -SWIPE_W / 2, -SWIPE_H / 2, SWIPE_W, SWIPE_H, 18); k.fill(); k.restore();
k.save(); rr(k, -SWIPE_W / 2, -SWIPE_H / 2, SWIPE_W, SWIPE_H, 18); k.clip();
glow(k, SWIPE_W / 2 - 30, -SWIPE_H / 2 + 10, 90, '255,255,255', 0.45);
const sg = k.createLinearGradient(-40, -60, 40, 20); sg.addColorStop(0, g2[0]); sg.addColorStop(1, g2[1]);
k.fillStyle = sg; k.beginPath(); k.ellipse(0, -18, 46, 42, 0.3, 0, TAU); k.fill();
const sh = k.createLinearGradient(0, 0, 0, SWIPE_H / 2); sh.addColorStop(0, 'rgba(10,6,30,0)'); sh.addColorStop(1, 'rgba(10,6,30,.6)');
k.fillStyle = sh; k.fillRect(-SWIPE_W / 2, 0, SWIPE_W, SWIPE_H / 2);
txt(k, place, -SWIPE_W / 2 + 14, 34, `700 9px ${SANS}`, 'rgba(255,255,255,.8)');
txt(k, title, -SWIPE_W / 2 + 14, 52, `800 16px ${SANS}`, '#fff');
let tx = -SWIPE_W / 2 + 14; for (const t of tags) { k.font = `700 8.5px ${SANS}`; const tw = k.measureText(t).width + 14; k.fillStyle = 'rgba(255,255,255,.22)'; rr(k, tx, 58, tw, 14, 7); k.fill(); txt(k, t, tx + 7, 68, `700 8.5px ${SANS}`, '#fff'); tx += tw + 5; }
const a = clamp(Math.abs(dx) / 110);
if (a > 0.02) {
const yes = dx > 0; k.save(); k.translate(yes ? -SWIPE_W / 2 + 46 : SWIPE_W / 2 - 46, -SWIPE_H / 2 + 26); k.rotate((yes ? -14 : 14) * Math.PI / 180);
k.globalAlpha = a; k.strokeStyle = yes ? '#7EE8C0' : '#FF8FA3'; k.lineWidth = 2.5; rr(k, -30, -12, 60, 24, 7); k.stroke();
txt(k, yes ? '收藏' : '跳过', 0, 5, `900 13px ${SANS}`, yes ? '#7EE8C0' : '#FF8FA3', 'center'); k.restore();
}
k.restore(); k.restore();
}
const saved = outs[0].out > 0.5 ? 1 : 0, passed = outs[1].out > 0.5 ? 1 : 0;
txt(k, '今日推荐', 360, 52, `800 15px ${SANS}`, UX.ink);
txt(k, `收藏 ${saved} · 跳过 ${passed}`, 360, 72, `700 10px ${SANS}`, UX.ink3);
[['✕', UX.danger, 380], ['↺', UX.ink3, 428], ['♥', UX.mint, 476]].forEach(([s, c, x]) => {
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 10; k.shadowOffsetY = 3; k.fillStyle = UX.surface; k.beginPath(); k.arc(x, 128, 18, 0, TAU); k.fill(); k.restore();
txt(k, s, x, 133, `800 15px ${SANS}`, c, 'center');
});
let cx = 330, cy = 170, press = 0;
if (u >= 0.3 && u < 1.6) { cx = SWIPE_CX + outs[0].dx + 10; cy = SWIPE_CY + 60; press = u >= 0.5 ? 1 : seg(u, 0.3, 0.5); }
else if (u >= 1.6 && u < 2.6) { const q = inOut3(seg(u, 1.7, 2.5)); cx = mix(SWIPE_CX + 160, SWIPE_CX + 10, q); cy = SWIPE_CY + 60; }
else if (u >= 2.6 && u < 3.7) { cx = SWIPE_CX + outs[1].dx + 10; cy = SWIPE_CY + 60; press = 1; }
else if (u >= 3.7) { const q = inOut3(seg(u, 3.8, 4.6)); cx = mix(SWIPE_CX - 140, 330, q); cy = mix(SWIPE_CY + 60, 170, q); }
else { cx = mix(330, SWIPE_CX + 10, inOut3(seg(u, 0, 0.3))); cy = mix(170, SWIPE_CY + 60, inOut3(seg(u, 0, 0.3))); }
cursor(k, cx, cy, press);
};
const PAY_BX = 296, PAY_BY = 126, PAY_BW = 214, PAY_BH = 44, PAY_CX = PAY_BX + PAY_BW / 2, PAY_CY = PAY_BY + PAY_BH / 2;
const PAY_T = 0.6, PAY_P0 = 0.95, PAY_OK = PAY_P0 + 2.6, PAY_REC = PAY_OK + 0.9;
const PAY_ST = [0.02, 0.45, 0.999].map(th => PAY_P0 + (1 - Math.pow(1 - th, 1 / 2.2)) * 2.6);
const PAY_KEYS = [[0, 560, 240], [0.15, 560, 240], [0.5, PAY_CX + 20, PAY_CY + 4], [0.8, PAY_CX + 20, PAY_CY + 4], [1.3, 500, 200], [1.7, 570, 240]];
function PAY_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 18);
rr(k, 24, 22, 250, 84, 14); k.fillStyle = UX.surface2; k.fill();
const f1 = UXB_f(650, 10.5);
txt(k, 'Daily Bottle 500 · 珊瑚色', 38, 42, f1, UX.ink2); txt(k, '₩29,000', 260, 42, f1, UX.ink2, 'right');
txt(k, '运费', 38, 59, f1, UX.ink2); txt(k, '₩3,000', 260, 59, f1, UX.ink2, 'right');
k.setLineDash([3, 3]); k.strokeStyle = UX.line2; k.lineWidth = 1; k.beginPath(); k.moveTo(38, 69.5); k.lineTo(260, 69.5); k.stroke(); k.setLineDash([]);
txt(k, '合计', 38, 93, UXB_f(850, 13), UX.ink); txt(k, '₩32,000', 260, 93, UXB_f(850, 13), UX.ink, 'right');
rr(k, 24.75, 114.75, 248.5, 30.5, 12); k.strokeStyle = UX.line2; k.lineWidth = 1.5; k.stroke();
const cg = k.createLinearGradient(34, 120, 64, 140); cg.addColorStop(0, '#2B1B6B'); cg.addColorStop(0.5, '#5B3FD9'); cg.addColorStop(1, '#1E7BD9');
rr(k, 34, 120, 30, 20, 4); k.fillStyle = cg; k.fill();
txt(k, 'Lumen Card', 74, 134, UXB_f(700, 11.5), UX.ink); txt(k, '•••• 0818', 262, 134, UXB_f(650, 10.5), UX.ink3, 'right');
txt(k, '分期', 28, 170, f1, UX.ink3); txt(k, '一次付清', 270, 170, UXB_f(750, 10.5), UX.ink, 'right');
txt(k, '可得积分', 28, 188, f1, UX.ink3); txt(k, '+ 960P', 270, 188, UXB_f(750, 10.5), UX.mint, 'right');
txt(k, '订单支付', PAY_BX, 46, UXB_f(850, 15), UX.ink); txt(k, '确认金额后点击支付', PAY_BX, 63, f1, UX.ink3);
const stA = 1 - seg(u, PAY_REC, PAY_REC + 0.3), run = seg(u, PAY_T, PAY_T + 0.3) * stA;
const kk = seg(u, PAY_P0, PAY_OK), e = 1 - Math.pow(1 - kk, 2.2), okK = seg(u, PAY_OK, PAY_OK + 0.4);
const accent = UXB_rgb(UX.accent), mint = UXB_rgb(UX.mint), okC = rgba(lerpC(accent, mint, okK), 1);
if (run > 0) {
k.save(); k.globalAlpha = run;
const labels = ['请求中', '银行确认', '完成'], f2 = UXB_f(700, 10.5); k.font = f2;
const ws = labels.map(s => 12 + k.measureText(s).width), tot = ws.reduce((a, b) => a + b, 0) + 12;
let x = PAY_CX - tot / 2;
labels.forEach((s, i) => {
const on = seg(u, PAY_ST[i], PAY_ST[i] + 0.3), sc = 1 + 0.3 * backOut(seg(u, PAY_ST[i], PAY_ST[i] + 0.4));
k.fillStyle = on > 0 ? rgba(lerpC(UXB_rgb('#D4D3D8'), lerpC(accent, mint, okK), on), 1) : 'rgba(22,21,27,.17)';
k.beginPath(); k.arc(x + 3.5, 98, 3.5 * sc, 0, TAU); k.fill();
txt(k, s, x + 12, 102, f2, rgba(lerpC(UXB_rgb(UX.ink3), UXB_rgb(UX.ink), on), 1));
x += ws[i] + 6;
});
k.restore();
}
if (stA > 0) {
k.save(); k.globalAlpha = stA;
const sh = backOut(seg(u, PAY_T, PAY_T + 0.5)), bw = Math.max(38, mix(PAY_BW, PAY_BH, sh)), ps = 1 - 0.03 * UXB_press(u, PAY_T);
k.translate(PAY_CX, PAY_CY); k.scale(ps, ps);
rr(k, -bw / 2, -PAY_BH / 2, bw, PAY_BH, mix(14, 22, clamp(sh))); k.fillStyle = rgba(lerpC(UXB_rgb(UX.ink), mint, okK), 1); k.fill();
const ta = 1 - seg(u, PAY_T, PAY_T + 0.2);
if (ta > 0) { k.globalAlpha = stA * ta; txt(k, '支付 ₩32,000', 0, 5, UXB_f(800, 13.5), UX.page, 'center'); k.globalAlpha = stA; }
const ra = seg(u, PAY_T + 0.25, PAY_T + 0.55);
if (ra > 0) {
k.globalAlpha = stA * ra; k.lineCap = 'round'; k.lineWidth = 4.5;
k.strokeStyle = UX.surface3; k.beginPath(); k.arc(0, 0, 29, 0, TAU); k.stroke();
if (e > 0.001) { k.strokeStyle = okC; k.beginPath(); k.arc(0, 0, 29, -Math.PI / 2, -Math.PI / 2 + TAU * e); k.stroke(); }
k.globalAlpha = stA;
}
const ck = uxEase(seg(u, PAY_OK + 0.2, PAY_OK + 0.65));
if (ck > 0) { k.strokeStyle = '#FFFFFF'; k.lineWidth = 3.2; k.lineCap = 'round'; k.lineJoin = 'round'; UXB_poly(k, [[-7, 0.5], [-2.5, 5], [7, -4.5]], ck); }
k.restore();
}
if (u >= PAY_REC) {
const off = (1 - backOut(seg(u, PAY_REC, PAY_REC + 0.6))) * 1.1 * 172;
k.save(); rr(k, 10, 10, CW - 20, CH - 20, 18); k.clip(); k.translate(0, off);
rr(k, 282, 18, 236, 172, 16); k.fillStyle = UX.surface2; k.fill();
k.fillStyle = 'rgba(17,156,114,.16)'; k.beginPath(); k.arc(312, 52, 23, 0, TAU); k.fill();
k.fillStyle = UX.mint; k.beginPath(); k.arc(312, 52, 17, 0, TAU); k.fill();
k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.8; k.lineCap = 'round'; k.lineJoin = 'round'; UXB_poly(k, [[305, 52.5], [310, 57.5], [320, 47]], 1);
txt(k, '支付完成', 340, 50, UXB_f(850, 16), UX.ink); txt(k, '收据已发送至邮箱', 340, 67, f1, UX.ink3);
[['订单号', 'LM-20261010-0428'], ['支付时间', '10月10日 18:42'], ['金额', '₩32,000']].forEach(([a, b], i) => {
txt(k, a, 298, 98 + i * 17, UXB_f(650, 10.5), UX.ink3); txt(k, b, 504, 98 + i * 17, UXB_f(750, 10.5), UX.ink, 'right');
});
rr(k, 298, 148, 206, 30, 10); k.fillStyle = UX.ink; k.fill();
txt(k, '重新开始', 401, 167, UXB_f(750, 12), UX.page, 'center');
k.restore();
}
}
CELLS[26] = (k, w, h, u) => {
UXB_xfade(k, PAY_draw, u, 5.8, 6.3);
const c = UXB_path(u, PAY_KEYS);
ripple(k, c[0], c[1], seg(u, PAY_T, PAY_T + 0.5));
if (u > 0.15 && u < 1.7) cursor(k, c[0], c[1], UXB_press(u, PAY_T));
};
const INS_SIZE = 186, INS_P1 = 1.8, INS_P2 = 2.7;
const INS_A = u => (u < 0.3 ? 0 : u < INS_P1 ? u - 0.3 : u < INS_P2 ? INS_P1 - 0.3 : u - INS_P2 + INS_P1 - 0.3);
const INS_p = A => Math.min(1, 2 * (0.16 * A + 0.016 * (1 - Math.cos(2.5 * A))));
const INS_DONE = (() => { let A = 0; while (INS_p(A) < 1) A += 1 / 2000; return INS_P2 + A - (INS_P1 - 0.3); })();
const INS_KEYS = [[0, -20, 230], [1.2, -20, 230], [1.7, 110, 112], [2.85, 110, 112], [3.4, -20, 232]];
function INS_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 18);
const A = INS_A(u), p = INS_p(A), done = u >= INS_DONE, paused = u >= INS_P1 && u < INS_P2;
let sc = 1 - 0.06 * Math.max(UXB_press(u, INS_P1), UXB_press(u, INS_P2)), ty = 0;
if (done) {
const hp = seg(u, INS_DONE, INS_DONE + 0.7);
if (hp < 0.3) sc *= mix(1, 0.9, inOut3(hp / 0.3));
else if (hp < 0.6) { const e = inOut3((hp - 0.3) / 0.3); sc *= mix(0.9, 1.08, e); ty = -4 * e; }
else { const e = inOut3((hp - 0.6) / 0.4); sc *= mix(1.08, 1, e); ty = -4 * (1 - e); }
}
const S = 120, cx = 46 + S / 2, cy = 44 + S / 2;
k.save(); k.translate(cx, cy + ty); k.scale(sc, sc); k.translate(-S / 2, -S / 2);
const g = k.createLinearGradient(S * 0.2, 0, S * 0.8, S); g.addColorStop(0, '#FFB547'); g.addColorStop(0.5, '#FF6B8B'); g.addColorStop(1, '#7B61FF');
k.save(); k.shadowColor = 'rgba(120,50,120,.45)'; k.shadowBlur = 24; k.shadowOffsetY = 14; rr(k, 0, 0, S, S, 29); k.fillStyle = g; k.fill(); k.restore();
rr(k, 0, 0, S, S, 29); k.clip();
k.fillStyle = 'rgba(255,255,255,.92)'; k.beginPath(); k.moveTo(60, 29.4); k.lineTo(90.5, 60); k.lineTo(60, 90.6); k.lineTo(29.5, 60); k.closePath(); k.fill();
glow(k, 111, 0, 54.5 * 0.65 / 0.65, '255,255,255', 0.45);
const fade = 1 - seg(u, INS_DONE, INS_DONE + 0.5);
if (p < 1 && fade > 0) {
k.fillStyle = `rgba(12,10,24,${0.55 * fade})`; k.beginPath(); k.moveTo(60, 60);
k.arc(60, 60, 100, -Math.PI / 2 + p * TAU, -Math.PI / 2 + TAU); k.closePath(); k.fill();
}
const ra = 1 - seg(u, INS_DONE, INS_DONE + 0.4);
if (ra > 0) {
const rs = done ? mix(1, 0.4, backOut(seg(u, INS_DONE, INS_DONE + 0.45))) : 1;
k.save(); k.globalAlpha = ra; k.translate(60, 60); k.scale(rs, rs);
k.fillStyle = 'rgba(12,10,24,.5)'; k.beginPath(); k.arc(0, 0, 26.4, 0, TAU); k.fill();
k.strokeStyle = 'rgba(255,255,255,.9)'; k.lineWidth = 3; k.beginPath(); k.arc(0, 0, 27.9, 0, TAU); k.stroke();
const pl = u < INS_P1 ? 0 : u < INS_P2 ? seg(u, INS_P1, INS_P1 + 0.2) : 1 - seg(u, INS_P2, INS_P2 + 0.2);
k.fillStyle = '#FFFFFF';
if (pl < 1) { k.globalAlpha = ra * (1 - pl); rr(k, -6.4, -7.3, 4.5, 14.5, 1.4); k.fill(); rr(k, 1.8, -7.3, 4.5, 14.5, 1.4); k.fill(); }
if (pl > 0) { k.globalAlpha = ra * pl; k.beginPath(); k.moveTo(-4.5, -7.3); k.lineTo(8.2, 0); k.lineTo(-4.5, 7.3); k.closePath(); k.fill(); }
k.restore();
}
k.restore();
const X = 196, speed = 0.16 + 0.04 * Math.sin(2.5 * A), mb = Math.round(p * INS_SIZE);
txt(k, 'Lumen Studio', X, 66, UXB_f(850, 22), UX.ink);
const meta = done ? `已安装 · ${INS_SIZE} MB` : paused ? `已暂停 · ${mb} MB / ${INS_SIZE} MB` : `安装中 · ${mb} MB / ${INS_SIZE} MB · ${(speed * INS_SIZE / 10).toFixed(1)} MB/s`;
txt(k, meta, X, 90, UXB_f(650, 12), UX.ink3);
const pf = UXB_f(850, 40), ps = String(Math.floor(p * 100)); k.font = pf;
txt(k, ps, X, 138, pf, UX.ink); txt(k, '%', X + k.measureText(ps).width + 3, 138, UXB_f(800, 18), UX.ink3);
rr(k, X, 152, 86, 32, 16); k.fillStyle = UX.surface2; k.fill();
txt(k, done ? '重新安装' : '重新开始', X + 43, 172, UXB_f(780, 12), UX.ink, 'center');
if (done) {
const e = seg(u, INS_DONE, INS_DONE + 0.5), s2 = 0.6 + 0.4 * backOut(e);
k.save(); k.globalAlpha = clamp(e * 2); k.translate(X + 96 + 32, 168); k.scale(s2, s2);
rr(k, -32, -16, 64, 32, 16); k.fillStyle = UX.accent; k.fill(); txt(k, '打开', 0, 4, UXB_f(780, 12), '#FFFFFF', 'center');
k.restore();
}
}
CELLS[27] = (k, w, h, u) => {
UXB_xfade(k, INS_draw, u, 5.6, 6.2);
const c = UXB_path(u, INS_KEYS);
ripple(k, c[0], c[1], seg(u, INS_P1, INS_P1 + 0.5), '255,255,255'); ripple(k, c[0], c[1], seg(u, INS_P2, INS_P2 + 0.5), '255,255,255');
if (u > 1.2 && u < 3.4) cursor(k, c[0], c[1], Math.max(UXB_press(u, INS_P1), UXB_press(u, INS_P2)));
};
const IDP_STEPS = [['安装依赖', 0.22], ['类型检查', 0.38], ['构建产物', 0.7], ['优化图片', 0.85], ['部署到边缘节点', 1]];
const IDP_Q = 1.8;
const IDP_T = (() => { const T = [IDP_Q]; for (let i = 0; i < 5; i++) T.push(T[i] + (650 + i * 120) * 0.6 / 1000); return T; })();
const IDP_SEC = (() => { let s = 0; return [0, 1, 2, 3, 4, 5].map(i => (s += 1 + Math.round(hash(i + 40) * 3))); })();
const IDP_FILL = [[-1, 0], ...IDP_STEPS.map((s, i) => [IDP_T[i], s[1]])];
const IDP_KEYS = [[0, 560, 240], [4.9, 560, 240], [5.35, 152, 170]];
function IDP_seg(k, x0, x1, y, w) { const a = Math.max(x0, 0), b = Math.min(x1, 100); if (b > a) { rr(k, 24 + w * a / 100, y, w * (b - a) / 100, 6, 3); k.fill(); } }
function IDP_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 18);
const done = u >= IDP_T[5], det = u >= IDP_Q;
rr(k, 24, 24, 32, 32, 10); k.fillStyle = UX.ink; k.fill();
k.fillStyle = UX.page; k.beginPath(); k.moveTo(40, 33); k.lineTo(47, 46); k.lineTo(33, 46); k.closePath(); k.fill();
txt(k, 'Deploy #128', 64, 38, UXB_f(850, 14), UX.ink); txt(k, 'main · a3f9c21', 64, 53, UXB_f(650, 10.5), UX.ink3);
const warn = UXB_rgb(UX.warn), acc = UXB_rgb(UX.accent), mint = UXB_rgb(UX.mint);
const pc = !det ? warn : !done ? lerpC(warn, acc, seg(u, IDP_Q, IDP_Q + 0.4)) : lerpC(acc, mint, seg(u, IDP_T[5], IDP_T[5] + 0.4));
const pt = !det ? '排队中' : !done ? '构建中' : '就绪', pf = UXB_f(800, 10.5); k.font = pf;
const pw = k.measureText(pt).width + 27;
rr(k, 280 - pw, 29, pw, 22, 11); k.fillStyle = rgba(pc, 0.14); k.fill();
const blink = done ? 1 : 1 - 0.7 * (0.5 - 0.5 * Math.cos(TAU * u / 1.2));
k.fillStyle = rgba(pc, blink); k.beginPath(); k.arc(280 - pw + 12, 40, 3.5, 0, TAU); k.fill();
txt(k, pt, 280 - pw + 20, 44, pf, rgba(pc, 1));
const TW = 256;
rr(k, 24, 80, TW, 6, 3); k.fillStyle = UX.surface3; k.fill();
const sa = 1 - seg(u, IDP_Q, IDP_Q + 0.4);
if (sa > 0) {
k.save(); rr(k, 24, 80, TW, 6, 3); k.clip(); k.globalAlpha = sa; k.fillStyle = UX.accent;
const pa = (u % 1.6) / 1.6, ea = inOut3(clamp(pa / 0.6));
IDP_seg(k, mix(-35, 100, ea), 100 - mix(100, -90, ea), 80, TW);
if (u >= 0.55) { const pb = ((u - 0.55) % 1.6) / 1.6, eb = uxEase(clamp(pb / 0.6)); IDP_seg(k, mix(-200, 107, eb), 100 - mix(100, -8, eb), 80, TW); }
k.restore();
}
const fa = seg(u, IDP_Q, IDP_Q + 0.3);
if (fa > 0) {
const fp = UXB_ramp(u, IDP_FILL, 0.5, uxEase);
k.save(); k.globalAlpha = fa; k.fillStyle = rgba(lerpC(acc, mint, done ? seg(u, IDP_T[5], IDP_T[5] + 0.4) : 0), 1);
if (fp > 0.005) { rr(k, 24, 80, TW * fp, 6, 3); k.fill(); }
k.restore();
}
let si = -1; for (let i = 0; i < 5; i++) if (u >= IDP_T[i]) si = i;
const ml = !det ? '等待队列空位' : done ? '已部署到 lumen.app' : IDP_STEPS[si][0];
const mr = !det ? '' : done ? '38s' : Math.round(IDP_STEPS[si][1] * 100) + '%';
txt(k, ml, 24, 104, UXB_f(700, 11), UX.ink3); txt(k, mr, 24 + TW, 104, UXB_f(700, 11), UX.ink3, 'right');
k.save(); k.globalAlpha = done ? mix(0.35, 1, seg(u, IDP_T[5], IDP_T[5] + 0.3)) : 0.35;
const bs = 1 - 0.03 * UXB_press(u, 5.45); k.translate(152, 168); k.scale(bs, bs);
rr(k, -128, -18, 256, 36, 12); k.fillStyle = UX.ink; k.fill(); txt(k, '重新部署', 0, 4.5, UXB_f(750, 12.5), UX.page, 'center');
k.restore();
rr(k, 296, 22, 220, 166, 14); k.fillStyle = UX.surface2; k.fill();
const lines = [{ t: 0, ok: IDP_Q, s: '排队中 · 前面还有 2 个', d: '排队中 · 前面还有 2 个' }];
IDP_STEPS.forEach((s, i) => lines.push({ t: IDP_T[i], ok: IDP_T[i + 1], s: s[0] + '…', d: s[0] + ' 完成' }));
lines.forEach((L, j) => {
if (u < L.t) return;
const e = j === 0 ? 1 : uxEase(seg(u, L.t, L.t + 0.4)), y = 46 + j * 25 + 8 * (1 - e), ok = u >= L.ok;
k.save(); k.globalAlpha = e;
if (ok) { k.strokeStyle = UX.mint; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round'; UXB_poly(k, [[307, y - 4], [310, y - 1], [315, y - 7.5]], 1); }
else { k.strokeStyle = UX.accent; k.lineWidth = 2; const a0 = u / 0.7 * TAU; k.beginPath(); k.arc(311, y - 4, 5, a0, a0 + Math.PI * 1.5); k.stroke(); }
txt(k, '00:' + ('0' + IDP_SEC[j]).slice(-2), 324, y, UXB_f(600, 9.5, MONO), UX.ink3);
txt(k, ok ? L.d : L.s, 360, y, UXB_f(600, 11), ok ? UX.ink3 : UX.ink2);
k.restore();
});
}
CELLS[28] = (k, w, h, u) => {
UXB_xfade(k, IDP_draw, u, 5.6, 6.2);
const c = UXB_path(u, IDP_KEYS);
ripple(k, c[0], c[1], seg(u, 5.45, 5.95), '255,255,255');
if (u > 4.9) cursor(k, c[0], c[1], UXB_press(u, 5.45));
};
const HEART_C1 = 0.8, HEART_C2 = 4.0, HEART_X = 200, HEART_Y = 96;
const HEART_DOTS = [['#FF4D6D', '#FFB26B'], ['#8B6CFF', '#FF7A93'], ['#FFB547', '#22C3A6'], ['#FF4D6D', '#8B6CFF'], ['#22C3A6', '#FFB547'], ['#FF7A93', '#5B8CFF'], ['#FFB547', '#FF4D6D']];
function HEART_path(k, r) {
k.beginPath(); k.moveTo(0, r * 0.95);
k.bezierCurveTo(-r * 1.25, r * 0.15, -r * 1.05, -r * 0.95, 0, -r * 0.42);
k.bezierCurveTo(r * 1.05, -r * 0.95, r * 1.25, r * 0.15, 0, r * 0.95); k.closePath();
}
function HEART_beat(t) {
const K = [[0, 1], [0.18, 0.72], [0.48, 1.24], [0.7, 0.94], [1, 1]];
for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mix(K[i - 1][1], K[i][1], inOut3((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
return 1;
}
CELLS[29] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const on = u >= HEART_C1 && u < HEART_C2, tp = u - HEART_C1;
const beat = tp >= 0 && tp < 0.7 ? HEART_beat(tp / 0.7) : 1;
const fill = on ? (tp < 0.7 * 0.18 ? 0 : tp < 0.7 * 0.48 ? inOut3((tp - 0.126) / 0.21) : 1) : 0;
const press = Math.max(clamp(1 - Math.abs(u - HEART_C1) / 0.1), clamp(1 - Math.abs(u - HEART_C2) / 0.1));
k.save(); k.translate(HEART_X, HEART_Y); k.scale(1 - 0.1 * press, 1 - 0.1 * press);
k.save(); k.shadowColor = on ? 'rgba(255,77,109,.5)' : 'rgba(40,30,80,.25)'; k.shadowBlur = 22; k.shadowOffsetY = 10;
k.fillStyle = UX.surface; k.beginPath(); k.arc(0, 0, 50, 0, TAU); k.fill(); k.restore();
k.strokeStyle = on ? 'rgba(255,77,109,.3)' : UX.line; k.lineWidth = 1; k.beginPath(); k.arc(0, 0, 50, 0, TAU); k.stroke();
const rt = on ? (tp - 0.1) / 0.6 : -1;
if (rt > 0 && rt < 1) { const e = out3(rt); k.strokeStyle = `rgba(255,122,147,${1 - e})`; k.lineWidth = 12 * (1 - e) + 0.5; k.beginPath(); k.arc(0, 0, 62 * mix(0.3, 1, e), 0, TAU); k.stroke(); }
const dt = on ? (tp - 0.25) / 0.6 : -1;
if (dt > 0 && dt < 1) {
const e = out3(dt);
HEART_DOTS.forEach(([c1, c2], i) => {
const a = (i * 51.4 - 90) * Math.PI / 180, r = mix(30, 62, e), s = 4 * (1 - e);
k.fillStyle = c1; k.beginPath(); k.arc(Math.cos(a) * r, Math.sin(a) * r, s, 0, TAU); k.fill();
const a2 = a + 0.28; k.fillStyle = c2; k.beginPath(); k.arc(Math.cos(a2) * (r - 9), Math.sin(a2) * (r - 9), s * 0.7, 0, TAU); k.fill();
});
}
k.scale(beat, beat); k.translate(0, 1);
if (fill > 0) { k.save(); k.scale(fill, fill); const g = k.createLinearGradient(-24, -24, 24, 24); g.addColorStop(0, '#FF4D6D'); g.addColorStop(1, '#FF8A5B'); k.fillStyle = g; HEART_path(k, 23); k.fill(); k.restore(); }
if (fill < 1) { k.strokeStyle = UX.ink2; k.lineWidth = 2.6; k.lineJoin = 'round'; HEART_path(k, 23); k.stroke(); }
k.restore();
const tr = u >= HEART_C2 ? -out3(seg(u, HEART_C2, HEART_C2 + 0.45)) : out3(seg(u, HEART_C1, HEART_C1 + 0.45));
const n0 = u >= HEART_C2 ? 843 : 842, n1 = u >= HEART_C2 ? 842 : 843, dir = u >= HEART_C2 ? -1 : 1, p = Math.abs(tr);
k.save(); k.beginPath(); k.rect(HEART_X - 40, 150, 80, 26); k.clip();
txt(k, String(n0), HEART_X, 168 - dir * 22 * p, `800 18px ${SANS}`, rgba([22, 21, 27], 1 - p), 'center');
txt(k, String(n1), HEART_X, 168 + dir * 22 * (1 - p), `800 18px ${SANS}`, rgba([22, 21, 27], p), 'center');
k.restore();
card(k, 300, 34, 210, 128, 16);
const av = k.createLinearGradient(316, 50, 344, 78); av.addColorStop(0, '#FF8A5B'); av.addColorStop(1, '#B49CFF');
k.fillStyle = av; k.beginPath(); k.arc(330, 64, 14, 0, TAU); k.fill();
txt(k, '金夏琳', 352, 61, `800 11px ${SANS}`, UX.ink); txt(k, '3 分钟前', 352, 75, `600 9px ${SANS}`, UX.ink3);
txt(k, '新做的动效终于上线了，', 316, 102, `600 11px ${SANS}`, UX.ink2); txt(k, '大家觉得节奏怎么样？', 316, 120, `600 11px ${SANS}`, UX.ink2);
txt(k, on ? '你和其他 842 人赞了' : '842 人赞了', 316, 146, `700 9.5px ${SANS}`, on ? '#FF4D6D' : UX.ink3);
let cx, cy;
if (u < 0.6) { const q = inOut3(seg(u, 0, 0.6)); cx = mix(290, HEART_X + 6, q); cy = mix(180, HEART_Y + 8, q); }
else if (u < 1.6) { cx = HEART_X + 6; cy = HEART_Y + 8; }
else if (u < 3.6) { const q = inOut3(seg(u, 1.6, 2.4)) - inOut3(seg(u, 3.0, 3.6)); cx = mix(HEART_X + 6, 330, q); cy = mix(HEART_Y + 8, 150, q); }
else if (u < 4.6) { cx = HEART_X + 6; cy = HEART_Y + 8; }
else { const q = inOut3(seg(u, 4.6, 6.2)); cx = mix(HEART_X + 6, 290, q); cy = mix(HEART_Y + 8, 180, q); }
cursor(k, cx, cy, press);
ripple(k, HEART_X, HEART_Y, seg(u, HEART_C1, HEART_C1 + 0.5), '255,77,109');
};
const ODO_VALS = [12407, 12486, 12531, 12529];
const ODO_T = [1.0, 2.4, 3.8, 5.2];
const ODO_bez = UXA_bz(.3, 1.25, .5, 1);
const ODO_SERIES = (() => { let s = 3, v = 12100; const out = []; for (let i = 0; i < 27; i++) { s = (s * 9301 + 49297) % 233280; v += (s / 233280 - 0.45) * 90; out.push(v); } return out; })();
const ODO_fmt = n => n.toLocaleString('en-US');
CELLS[30] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 12, 10, CW - 24, CH - 20, 22);
let idx = 0; for (let i = 0; i < ODO_T.length; i++) if (u >= ODO_T[i]) idx = i + 1;
const cur = ODO_VALS[idx % ODO_VALS.length], prev = ODO_VALS[(idx + ODO_VALS.length - 1) % ODO_VALS.length];
const tch = idx ? ODO_T[idx - 1] : -9;
const lp = (u % 1.6) / 1.6;
k.fillStyle = `rgba(217,58,85,${0.5 * (1 - lp)})`; k.beginPath(); k.arc(36, 36, 4 + 8 * lp, 0, TAU); k.fill();
k.fillStyle = UX.danger; k.beginPath(); k.arc(36, 36, 4, 0, TAU); k.fill();
txt(k, '实时访客', 48, 40, `750 12px ${SANS}`, UX.ink2);
const s0 = ODO_fmt(prev), s1 = ODO_fmt(cur), DH = 52, X0 = 30, Y0 = 62;
k.font = `850 46px ${SANS}`; const cw = k.measureText('0').width;
k.save(); k.beginPath(); k.rect(X0 - 4, Y0, 260, DH); k.clip();
let x = X0, di = 0;
for (let i = 0; i < s1.length; i++) {
const c1 = s1[i], c0 = s0[i] || c1;
if (c1 === ',') { txt(k, ',', x, Y0 + 40, `850 46px ${SANS}`, UX.ink); x += cw * 0.45; continue; }
const changed = c1 !== c0, t = changed ? clamp((u - tch - di * 0.045) / 0.9) : 1, e = changed ? ODO_bez(t) : 1;
const dir = cur > prev ? 1 : -1;
if (changed && e < 1) txt(k, c0, x, Y0 + 40 - dir * DH * e, `850 46px ${SANS}`, UX.ink);
txt(k, c1, x, Y0 + 40 + dir * DH * (1 - e), `850 46px ${SANS}`, UX.ink);
x += cw; di++;
}
k.restore();
const fm = k.createLinearGradient(0, Y0, 0, Y0 + DH);
fm.addColorStop(0, UX.surface); fm.addColorStop(0.14, 'rgba(255,255,255,0)'); fm.addColorStop(0.86, 'rgba(255,255,255,0)'); fm.addColorStop(1, UX.surface);
k.fillStyle = fm; k.fillRect(X0 - 4, Y0, 260, DH);
const diff = cur - 12090, up = diff >= 0;
k.fillStyle = up ? 'rgba(17,156,114,.12)' : 'rgba(217,58,85,.12)'; rr(k, X0, 126, 74, 20, 10); k.fill();
txt(k, `${up ? '▲' : '▼'} ${(Math.abs(diff) / 12090 * 100).toFixed(1)}%`, X0 + 10, 140, `800 10px ${SANS}`, up ? UX.mint : UX.danger);
txt(k, '较一小时前', X0 + 84, 140, `600 10px ${SANS}`, UX.ink3);
const gx = 300, gy = 40, gw = 210, gh = 120, step = gw / 23;
const shift = idx + (tch > 0 ? out3(clamp((u - tch) / 0.6)) - 1 : 0);
const off = ((shift % 4) + 4) % 4;
const pts = []; for (let i = 0; i < 25; i++) pts.push(ODO_SERIES[i + Math.floor(off)] * (1 - (off % 1)) + ODO_SERIES[i + Math.floor(off) + 1] * (off % 1));
const mn = 11900, mx = 12700, Y = v => gy + gh - (v - mn) / (mx - mn) * gh;
k.save(); k.beginPath(); k.rect(gx, gy - 6, gw, gh + 12); k.clip();
const ag = k.createLinearGradient(0, gy, 0, gy + gh); ag.addColorStop(0, 'rgba(106,87,242,.26)'); ag.addColorStop(1, 'rgba(106,87,242,0)');
k.beginPath(); pts.forEach((v, i) => { const px = gx + i * step - (off % 1) * step; if (i) k.lineTo(px, Y(v)); else k.moveTo(px, Y(v)); });
k.lineTo(gx + gw + step, gy + gh); k.lineTo(gx - step, gy + gh); k.closePath(); k.fillStyle = ag; k.fill();
k.beginPath(); pts.forEach((v, i) => { const px = gx + i * step - (off % 1) * step; if (i) k.lineTo(px, Y(v)); else k.moveTo(px, Y(v)); });
k.strokeStyle = UX.accent; k.lineWidth = 2; k.lineJoin = 'round'; k.stroke();
k.restore();
const ly = Y(pts[23]); k.fillStyle = UX.surface; k.beginPath(); k.arc(gx + 23 * step - (off % 1) * step, ly, 4.5, 0, TAU); k.fill();
k.strokeStyle = UX.accent; k.lineWidth = 2; k.stroke();
};
const ISO_REG = ['首尔', '釜山', '大邱', '光州'], ISO_MON = ['1月', '2月', '3月', '4月', '5月', '6月'];
const ISO_COL = [['#7C8CFF', '#5A69E6', '#4352C4'], ['#4FD1C5', '#2FB3A8', '#22948A'], ['#FFB86B', '#F2994A', '#D97F2E'], ['#F78FB3', '#E26D98', '#C4537D']];
const ISO_DIM = ['#E4E7F1', '#D2D7E5', '#C0C6D9'];
const ISO_D = [[[42, 55, 61, 58, 74, 88], [30, 34, 41, 47, 45, 52], [22, 25, 24, 31, 36, 40], [15, 19, 23, 21, 27, 33]], [[66, 70, 64, 80, 85, 92], [48, 44, 57, 60, 66, 63], [35, 41, 38, 46, 44, 55], [28, 26, 34, 38, 41, 47]]];
const ISO_OX = 238, ISO_OY = 88, ISO_DX = 32, ISO_DY = 12, ISO_FW = 0.72, ISO_SW = 3.1;
const ISO_iso = (c, r) => [ISO_OX + (c - r) * ISO_DX, ISO_OY + (c + r) * ISO_DY];
const ISO_ease = t => 1 - Math.pow(1 - t, 3) * Math.cos(t * 4.2) * (1 - t * 0.2);
const ISO_ORDER = (() => { const B = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) B.push([r, c]); return B.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[1] - b[1]); })();
const ISO_H1 = [1, 2], ISO_H2 = [0, 5];
function ISO_h(r, c, u) {
const d0 = ISO_D[0][r][c], d1 = ISO_D[1][r][c];
if (u < ISO_SW) { const a = 0.2 + (8 - r - c) * 0.07, t = seg(u, a, a + 0.65); return t <= 0 ? 0 : d0 * ISO_ease(t); }
if (u < SHOW) { const a = ISO_SW + (c + r) * 0.045, t = seg(u, a, a + 0.65); return mix(d0, d1, t <= 0 ? 0 : ISO_ease(t)); }
const a = SHOW + (c + r) * 0.03; return mix(d1, 0, inOut3(seg(u, a, a + 0.5)));
}
const ISO_top = ([r, c], m) => { const q = ISO_iso(c, r); return [q[0], q[1] - ISO_D[m][r][c]]; };
const ISO_KEYS = (() => { const a = ISO_top(ISO_H1, 0), b = ISO_top(ISO_H2, 1); return [[0, 560, 240], [1.4, 560, 240], [1.85, a[0], a[1]], [2.7, a[0] + 2, a[1] + 2], [3.0, 501, 24], [3.25, 501, 24], [3.95, b[0], b[1] + 2], [4.7, b[0] + 2, b[1] + 4], [5.2, 570, 240]]; })();
const ISO_HOV = [[-1, 0], [1.9, 1], [2.7, 0], [4.0, 1], [4.7, 0]];
const ISO_CHIP = [[-1, 0], [ISO_SW, 1], [SHOW, 0]];
CELLS[31] = (k, w, h, u) => {
k.drawImage(layer('ISO_BG', g => {
const bg = g.createLinearGradient(0, 0, CW * 0.4, CH * 1.2); bg.addColorStop(0, '#F5F7FF'); bg.addColorStop(1, '#E9EEFB');
g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
const f = [ISO_iso(-0.6, -0.6), ISO_iso(5.6, -0.6), ISO_iso(5.6, 3.6), ISO_iso(-0.6, 3.6)];
g.beginPath(); f.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
g.fillStyle = 'rgba(30,36,64,.05)'; g.fill(); g.strokeStyle = 'rgba(30,36,64,.1)'; g.lineWidth = 1; g.stroke();
txt(g, '按地区', 18, 29, UXB_f(800, 13.5), '#1E2440');
let x = 18; ISO_REG.forEach((n, i) => { g.fillStyle = ISO_COL[i][0]; rr(g, x, 189, 8, 8, 2); g.fill(); txt(g, n, x + 12, 197, UXB_f(700, 10), '#525A7A'); x += 50; });
}), 0, 0);
const hk = UXB_ramp(u, ISO_HOV, 0.2, x => x), ref = u < 3.4 ? ISO_H1 : ISO_H2, metric = u >= ISO_SW && u < SHOW ? 1 : 0;
const hw = ISO_FW / 2;
for (const [r, c] of ISO_ORDER) {
const hh = ISO_h(r, c, u), line = r === ref[0] || c === ref[1], on = r === ref[0] && c === ref[1];
const dimK = line ? 0 : hk;
const P = (dc, dr, up) => { const q = ISO_iso(c + dc, r + dr); return [q[0], q[1] - up]; };
const faces = [[P(-hw, -hw, hh), P(hw, -hw, hh), P(hw, hw, hh), P(-hw, hw, hh)], [P(-hw, hw, hh), P(hw, hw, hh), P(hw, hw, 0), P(-hw, hw, 0)], [P(hw, -hw, hh), P(hw, hw, hh), P(hw, hw, 0), P(hw, -hw, 0)]];
faces.forEach((f, j) => {
k.beginPath(); f.forEach((p, i) => (i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); k.closePath();
k.fillStyle = rgba(UXB_mix(ISO_COL[r][j], ISO_DIM[j], dimK), 1); k.fill();
if (on && hk > 0.01) { k.strokeStyle = `rgba(255,255,255,${hk})`; k.lineWidth = 1.2; k.lineJoin = 'round'; k.stroke(); }
});
}
const ck = UXB_ramp(u, ISO_CHIP, 0.2, x => x);
rr(k, 444, 12, 78, 24, 12); k.fillStyle = 'rgba(30,36,64,.07)'; k.fill();
[['订单', 447, 1 - ck], ['访问', 483, ck]].forEach(([s, x, a]) => {
if (a > 0) { k.save(); k.globalAlpha = a; rr(k, x, 15, 36, 18, 9); k.fillStyle = '#1E2440'; k.fill(); k.restore(); }
txt(k, s, x + 18, 28, UXB_f(750, 10.5), rgba(lerpC([82, 90, 122], [255, 255, 255], a), 1), 'center');
});
if (hk > 0.01) {
const [r, c] = ref, m = ref === ISO_H1 ? 0 : 1, q = ISO_iso(c, r), y = q[1] - ISO_h(r, c, u) - 6, sc = 0.92 + 0.08 * UXB_ramp(u, ISO_HOV, 0.22, backOut);
const v = Math.round(ISO_D[m][r][c] * 37).toLocaleString('en-US') + (m ? ' 次访问' : ' 单');
k.save(); k.globalAlpha = hk; k.translate(q[0], y); k.scale(sc, sc);
k.font = UXB_f(800, 12); const tw = Math.max(k.measureText(v).width, 56) + 18;
rr(k, -tw / 2, -40, tw, 34, 9); k.fillStyle = '#1E2440'; k.fill();
txt(k, `${ISO_REG[r]} · ${ISO_MON[c]}`, -tw / 2 + 9, -27, UXB_f(700, 9.5), 'rgba(255,255,255,.8)');
txt(k, v, -tw / 2 + 9, -12, UXB_f(800, 12), '#FFFFFF');
k.restore();
}
const cp = UXB_path(u, ISO_KEYS);
ripple(k, cp[0], cp[1], seg(u, ISO_SW, ISO_SW + 0.5), '30,36,64');
if (u > 1.4 && u < 5.2) cursor(k, cp[0], cp[1], UXB_press(u, ISO_SW));
};
const BBL_COL = ['#F472B6', '#6366F1', '#F59E0B', '#10B981'], BBL_TEAM = ['设计', '工程', '市场', '运营'], BBL_STAT = ['规划中', '进行中', '已完成'];
const BBL_CEN = [[[270, 114]], [[78, 114], [205, 114], [334, 114], [461, 114]], [[110, 114], [270, 114], [430, 114]]];
const BBL_MODES = [[0, 0], [1.0, 1], [2.6, 2], [4.2, 0]];
const BBL_TW = [46, 57, 57], BBL_TX = [190, 236, 293];
const BBL_tc = i => BBL_TX[i] + BBL_TW[i] / 2;
const BBL_C = {};
function BBL_get() {
if (BBL_C.F) return BBL_C;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const TC = [8, 12, 9, 7], SC = [10, 16, 10], si = [], P = [];
SC.forEach((c, s) => { for (let j = 0; j < c; j++) si.push(s); });
for (let j = si.length - 1; j > 0; j--) { const m = Math.floor(rnd() * (j + 1)), t = si[j]; si[j] = si[m]; si[m] = t; }
TC.forEach((c, tm) => { for (let j = 0; j < c; j++) { const v = 0.4 + Math.pow(rnd(), 1.6) * 4.6; P.push({ team: tm, st: si[P.length], v, r: (4.5 + Math.sqrt(v) * 5) * 0.85, x: 270 + (rnd() - 0.5) * 300, y: 114 + (rnd() - 0.5) * 120, vx: 0, vy: 0 }); } });
const gOf = (p, m) => (m === 0 ? 0 : m === 1 ? p.team : p.st);
const step = (dt, m) => {
P.forEach(p => { const c = BBL_CEN[m][gOf(p, m)]; p.vx += (c[0] - p.x) * 5 * dt; p.vy += (c[1] - p.y) * 5 * dt; const d = Math.exp(-5 * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt * 1.6; p.y += p.vy * dt * 1.6; });
for (let it = 0; it < 3; it++) for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01, mm = A.r + B.r + 1.5;
if (d < mm) { const o = (mm - d) / 2, ux = dx / d, uy = dy / d; A.x -= ux * o; A.y -= uy * o; B.x += ux * o; B.y += uy * o; }
}
P.forEach(p => { p.x = clamp(p.x, p.r + 4, CW - p.r - 4); p.y = clamp(p.y, p.r + 44, CH - p.r - 28); });
};
for (let i = 0; i < 600; i++) step(1 / 60, 0);
P.forEach(p => { p.vx = 0; p.vy = 0; });
const snap = () => { const a = new Float32Array(P.length * 2); P.forEach((p, i) => { a[i * 2] = p.x; a[i * 2 + 1] = p.y; }); return a; };
const S0 = snap(), F = [S0], n = Math.round(CYC * 60);
let mode = 0;
for (let f = 1; f <= n; f++) {
const t = f / 60;
for (const [mt, m] of BBL_MODES) if (mt > 0 && mt > (f - 1) / 60 && mt <= t) { mode = m; P.forEach(p => { p.vx += (rnd() - 0.5) * 60; p.vy += (rnd() - 0.5) * 60; }); }
step(1 / 60, mode); F.push(snap());
}
let hi = 0; P.forEach((p, i) => { if (p.r > P[hi].r) hi = i; });
const hf = F[Math.round(3.6 * 60)], hx = hf[hi * 2], hy = hf[hi * 2 + 1];
BBL_C.P = P; BBL_C.S0 = S0; BBL_C.F = F; BBL_C.gOf = gOf;
BBL_C.KEYS = [[0, 560, 240], [0.5, 560, 240], [0.92, BBL_tc(1), 23], [1.2, BBL_tc(1), 23], [2.5, BBL_tc(2), 23], [3.25, hx + 2, hy + 2], [3.95, hx + 3, hy + 3], [4.12, BBL_tc(0), 23], [4.35, BBL_tc(0), 23], [4.9, 570, 240]];
return BBL_C;
}
CELLS[32] = (k, w, h, u) => {
const B = BBL_get(), P = B.P, F = B.F;
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const f = clamp(u * 60, 0, F.length - 1), f0 = Math.min(F.length - 2, Math.floor(f)), a = f - f0, wB = inOut3(seg(u, 5.3, 6.3));
const X = [], Y = [];
P.forEach((p, i) => { X[i] = mix(mix(F[f0][i * 2], F[f0 + 1][i * 2], a), B.S0[i * 2], wB); Y[i] = mix(mix(F[f0][i * 2 + 1], F[f0 + 1][i * 2 + 1], a), B.S0[i * 2 + 1], wB); });
let mi = 0; BBL_MODES.forEach((m, i) => { if (u >= m[0]) mi = i; });
const mode = BBL_MODES[mi][1], tsw = BBL_MODES[mi][0];
const c = UXB_path(u, B.KEYS), cIn = u > 0.5 && u < 4.9;
let hov = -1; if (cIn) P.forEach((p, i) => { if ((c[0] - X[i]) ** 2 + (c[1] - Y[i]) ** 2 <= p.r * p.r) hov = i; });
P.forEach((p, i) => {
k.globalAlpha = hov >= 0 && hov !== i ? 0.45 : 1;
k.fillStyle = BBL_COL[p.team]; k.beginPath(); k.arc(X[i], Y[i], p.r, 0, TAU); k.fill();
k.fillStyle = 'rgba(255,255,255,.28)'; k.beginPath(); k.arc(X[i] - p.r * 0.3, Y[i] - p.r * 0.35, p.r * 0.35, 0, TAU); k.fill();
if (hov === i) { k.globalAlpha = 1; k.strokeStyle = UX.ink; k.lineWidth = 2; k.beginPath(); k.arc(X[i], Y[i], p.r + 2.5, 0, TAU); k.stroke(); }
});
k.globalAlpha = 1;
const names = mode === 0 ? ['全部'] : mode === 1 ? BBL_TEAM : BBL_STAT, la = mi === 0 ? 1 : seg(u, tsw, tsw + 0.3), lf = UXB_f(800, 9.5);
k.save(); k.globalAlpha = la; k.font = lf;
names.forEach((nm, g) => {
let top = 1e9, sx = 0, n = 0, sum = 0;
P.forEach((p, i) => { if (B.gOf(p, mode) === g) { top = Math.min(top, Y[i] - p.r); sx += X[i]; n++; sum += p.v; } });
const s = mode === 0 ? `全部 ${P.length} 个项目 · ${sum.toFixed(1)}B` : `${nm} · ${sum.toFixed(1)}B`, tw = k.measureText(s).width + 16;
const lx = clamp(sx / n - tw / 2, 4, CW - tw - 4), ly = Math.max(40, top - 20);
rr(k, lx, ly, tw, 16, 8); k.fillStyle = UX.surface; k.fill(); k.strokeStyle = UX.line; k.lineWidth = 1; k.stroke();
txt(k, s, lx + 8, ly + 11.5, lf, UX.ink);
});
k.restore();
rr(k, 187, 10, 166, 26, 13); k.fillStyle = UX.surface2; k.fill(); k.strokeStyle = UX.line; k.lineWidth = 1; k.stroke();
const tabEv = [[-1, 0], ...BBL_MODES.slice(1).map(([t, m]) => [t, m])];
const pp = UXB_ramp(u, tabEv, 0.35, backOut), pi0 = clamp(Math.floor(pp), 0, 1), pf = pp - pi0;
const px = mix(BBL_TX[pi0], BBL_TX[pi0 + 1], pf), pw = mix(BBL_TW[pi0], BBL_TW[pi0 + 1], pf);
rr(k, px, 13, pw, 20, 10); k.fillStyle = UX.ink; k.fill();
['全部', '按团队', '按状态'].forEach((s, i) => txt(k, s, BBL_tc(i), 27, UXB_f(800, 11), Math.abs(pp - i) < 0.5 ? UX.surface : UX.ink2, 'center'));
let lx = 154; BBL_TEAM.forEach((n, i) => { k.fillStyle = BBL_COL[i]; k.beginPath(); k.arc(lx + 4, 196, 4, 0, TAU); k.fill(); txt(k, n, lx + 12, 200, UXB_f(750, 10), UX.ink2); lx += 60; });
if (hov >= 0) {
const p = P[hov], l1 = `项目 ${hov + 1}`, l2 = `${BBL_TEAM[p.team]} · ${BBL_STAT[p.st]} · ${p.v.toFixed(1)}B`;
k.font = UXB_f(700, 9.5); const tw = k.measureText(l2).width + 18, tx = clamp(X[hov], 70, CW - 70), ty = Y[hov] - p.r - 6;
rr(k, tx - tw / 2, ty - 34, tw, 32, 9); k.fillStyle = UX.ink; k.fill();
txt(k, l1, tx - tw / 2 + 9, ty - 21, UXB_f(900, 9.5), UX.surface); txt(k, l2, tx - tw / 2 + 9, ty - 8, UXB_f(700, 9.5), UX.surface);
}
for (const [t] of BBL_MODES.slice(1)) ripple(k, c[0], c[1], seg(u, t, t + 0.5));
if (cIn) cursor(k, c[0], c[1], Math.max(UXB_press(u, 1.0), UXB_press(u, 2.6), UXB_press(u, 4.2)));
};
const LTB_NM = ['Seoyeon K.', 'Junho L.', 'Haeun P.', 'Minjun C.', 'Yuna J.', 'Jiho H.', 'Jia Y.', 'Taemin O.'];
const LTB_ST = [['已支付', '#10B981'], ['打包中', '#0EA5E9'], ['审核中', '#F59E0B']];
const LTB_MAX = 5, LTB_RH = 24, LTB_Y0 = 70;
const LTB_ROWS = [1, 2, 3, 4, 5, 6, 7].map(id => ({ id, a: Math.round(12 + hash(id * 3.1) * 230), n: LTB_NM[id % 8], s: LTB_ST[Math.floor(hash(id * 7.7) * 3)], t: id <= 5 ? -(6 - id) * 7 : id === 6 ? 0.8 : 3.1 }));
const LTB_EVT = [[0.8, 'add', 6], [2.2, 'sort', 1], [3.1, 'add', 7], [4.2, 'sort', 0]];
const LTB_TR = (() => {
const tr = {}, rows = LTB_ROWS.slice(0, 5); let sort = 0;
const order = t => { rows.sort((x, y) => (sort === 1 ? y.a - x.a : y.t - x.t) || y.id - x.id); rows.forEach((o, i) => { tr[o.id].slot.push([t, i]); tr[o.id].op.push([t, i < LTB_MAX ? 1 : 0]); }); };
rows.forEach(o => (tr[o.id] = { slot: [[-1, 0]], op: [[-1, 1]] }));
rows.sort((x, y) => y.t - x.t).forEach((o, i) => (tr[o.id].slot[0][1] = i));
for (const [t, kind, v] of LTB_EVT) {
if (kind === 'add') { const o = LTB_ROWS[v - 1]; tr[v] = { slot: [[-1, sort === 0 ? -1 : LTB_MAX]], op: [[-1, 0]], at: t }; rows.push(o); }
else sort = v;
order(t);
}
return tr;
})();
const LTB_KEYS = [[0, 560, 240], [1.6, 560, 240], [2.1, 262, 60], [3.8, 262, 60], [4.1, 46, 60], [4.3, 46, 60], [4.9, 570, 240]];
function LTB_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 10, 10, CW - 20, CH - 20, 18);
const pa = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(TAU * u / 1.4));
k.fillStyle = 'rgba(225,29,72,.25)'; k.beginPath(); k.arc(32, 30, 7, 0, TAU); k.fill();
k.fillStyle = `rgba(225,29,72,${pa})`; k.beginPath(); k.arc(32, 30, 4, 0, TAU); k.fill();
txt(k, '实时订单', 44, 35, UXB_f(900, 14), UX.ink);
rr(k, 452, 18, 60, 24, 12); k.fillStyle = UX.surface2; k.fill(); k.strokeStyle = UX.line; k.lineWidth = 1; k.stroke();
k.fillStyle = UX.ink2; k.fillRect(466, 26, 2.5, 8); k.fillRect(470.5, 26, 2.5, 8);
txt(k, '暂停', 478, 34, UXB_f(800, 10.5), UX.ink2);
k.save(); rr(k, 20, 48, CW - 40, 142, 12); k.fillStyle = UX.surface2; k.fill(); k.clip();
const sort = u < 2.2 ? 0 : u < 4.2 ? 1 : 0;
[['时间', 34, 0], ['金额', 250, 1], ['状态', 390, -1]].forEach(([s, x, i]) => {
const on = i === sort, f = UXB_f(850, 10); k.font = f;
txt(k, s, x, 63, f, on ? UX.ink : UX.ink3);
if (i >= 0) { const cx = x + k.measureText(s).width + 7; k.strokeStyle = on ? UX.ink : 'rgba(142,138,151,.55)'; k.lineWidth = 1.5; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath(); k.moveTo(cx - 3, 58.5); k.lineTo(cx, 61.5); k.lineTo(cx + 3, 58.5); k.stroke(); }
});
k.fillStyle = UX.line; k.fillRect(20, LTB_Y0, CW - 40, 1);
k.beginPath(); k.rect(20, LTB_Y0 + 1, CW - 40, 120); k.clip();
for (const o of LTB_ROWS) {
const tr = LTB_TR[o.id];
if (tr.at !== undefined && u < tr.at) continue;
const slot = UXB_ramp(u, tr.slot, 0.45, out3), op = UXB_ramp(u, tr.op, 0.35, x => x);
if (op <= 0.01) continue;
const y = LTB_Y0 + slot * LTB_RH;
k.save(); k.globalAlpha = op;
if (tr.at !== undefined) { const g = 1 - seg(u, tr.at, tr.at + 1.4); if (g > 0) { k.fillStyle = `rgba(106,87,242,${0.22 * g})`; k.fillRect(20, y, CW - 40, LTB_RH); } }
const s = Math.round(u - o.t);
txt(k, o.n, 34, y + 16, UXB_f(850, 11), UX.ink);
txt(k, s < 3 ? '刚刚' : `${s} 秒前`, 118, y + 16, UXB_f(700, 9.5), UX.ink3);
txt(k, '$' + o.a, 250, y + 16, UXB_f(900, 11), UX.ink);
k.fillStyle = o.s[1]; k.beginPath(); k.arc(393, y + 12.5, 3, 0, TAU); k.fill();
txt(k, o.s[0], 401, y + 16, UXB_f(800, 10), o.s[1]);
k.fillStyle = UX.line; k.fillRect(20, y + LTB_RH - 1, CW - 40, 1);
k.restore();
}
k.restore();
}
CELLS[33] = (k, w, h, u) => {
UXB_xfade(k, LTB_draw, u, 5.6, 6.2);
const c = UXB_path(u, LTB_KEYS);
ripple(k, c[0], c[1], seg(u, 2.2, 2.7)); ripple(k, c[0], c[1], seg(u, 4.2, 4.7));
if (u > 1.6 && u < 4.9) cursor(k, c[0], c[1], Math.max(UXB_press(u, 2.2), UXB_press(u, 4.2)));
};
const RACE_N = ['美式', '拿铁', '冷萃', '抹茶拿铁', '奶茶', '柠檬水', '西柚', '香草拿铁'];
const RACE_COL = ['#6366F1', '#F59E0B', '#10B981', '#84CC16', '#A855F7', '#EAB308', '#F43F5E', '#0EA5E9'];
const RACE_V = [[120, 128, 135, 140, 146, 150, 153, 156], [95, 100, 104, 108, 110, 112, 113, 115], [20, 38, 60, 82, 104, 121, 138, 152], [30, 34, 45, 63, 80, 102, 118, 130], [70, 75, 72, 66, 62, 58, 55, 52], [50, 48, 52, 56, 58, 60, 57, 55], [40, 55, 64, 68, 66, 63, 60, 56], [60, 63, 66, 70, 74, 79, 86, 98]];
const RACE_SL0 = 52, RACE_SL1 = 516, RACE_RH = 22, RACE_TOP = 36, RACE_BW = 330, RACE_SHOW = 6;
const RACE_t = u => (u < 0.3 ? 0 : u < 4.5 ? (u - 0.3) / 0.6 : u < 5.05 ? 7 : u < 5.8 ? 7 * (1 - inOut3(seg(u, 5.05, 5.8))) : 0);
const RACE_KEYS = [[0, 560, 240], [4.5, 560, 240], [4.95, RACE_SL1, 189], [5.05, RACE_SL1, 189], [5.8, RACE_SL0, 189], [6.0, 31, 188], [6.36, -20, 236]];
const RACE_val = (i, t) => { const a = Math.floor(t), b = Math.min(7, a + 1), f = t - a; return RACE_V[i][a] + (RACE_V[i][b] - RACE_V[i][a]) * f; };
const RACE_tgt = t => {
const vals = RACE_N.map((n, i) => RACE_val(i, t)), order = vals.map((v, i) => i).sort((a, b) => vals[b] - vals[a]), rank = [];
order.forEach((i, r) => (rank[i] = r));
return { vals, rank, mx: vals[order[0]] * 1.08 };
};
const RACE_SIM = (() => {
const dt = 1 / 120, n = Math.round(CYC / dt), out = new Float32Array(n * 17);
const t0 = RACE_tgt(0), y = t0.rank.map(r => (r < RACE_SHOW ? r * RACE_RH : RACE_SHOW * RACE_RH + 8)), o = t0.rank.map(r => (r < RACE_SHOW ? 1 : 0));
let sc = t0.mx;
for (let cyc = 0; cyc < 2; cyc++) for (let i = 0; i < n; i++) {
const u = i * dt, T = RACE_tgt(RACE_t(u)), drag = u >= 5.0 && u < 5.8, kk = Math.min(1, dt * (drag ? 16 : 10));
sc += (T.mx - sc) * Math.min(1, dt * 4);
for (let j = 0; j < 8; j++) { const r = T.rank[j]; y[j] += ((r < RACE_SHOW ? r * RACE_RH : RACE_SHOW * RACE_RH + 8) - y[j]) * kk; o[j] += ((r < RACE_SHOW ? 1 : 0) - o[j]) * kk; }
if (cyc === 1) { for (let j = 0; j < 8; j++) { out[i * 17 + j] = y[j]; out[i * 17 + 8 + j] = o[j]; } out[i * 17 + 16] = sc; }
}
return out;
})();
CELLS[34] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
txt(k, '饮品销量排行', 20, 25, UXB_f(900, 13), UX.ink); txt(k, '单位：万杯', CW - 20, 25, UXB_f(700, 10), UX.ink3, 'right');
const t = RACE_t(u), T = RACE_tgt(t), n = RACE_SIM.length / 17, i0 = (Math.round(u * 120) % n) * 17, sc = RACE_SIM[i0 + 16];
k.save(); k.globalAlpha = 0.1; txt(k, String(2019 + Math.floor(t + 1e-4)), CW - 20, 166, UXB_f(900, 58), UX.ink, 'right'); k.restore();
k.save(); k.beginPath(); k.rect(0, RACE_TOP - 2, CW, RACE_SHOW * RACE_RH + 2); k.clip();
const ord = RACE_N.map((nm, i) => i).sort((a, b) => T.rank[b] - T.rank[a]);
for (const i of ord) {
const y = RACE_TOP + RACE_SIM[i0 + i], o = RACE_SIM[i0 + 8 + i];
if (o < 0.01) continue;
k.save(); k.globalAlpha = o;
const bw = Math.max(4, T.vals[i] / sc * RACE_BW);
txt(k, RACE_N[i], 88, y + 14, UXB_f(800, 11), UX.ink, 'right');
rr(k, 94, y + 3, bw, 16, 5); k.fillStyle = RACE_COL[i]; k.fill();
k.save(); k.clip(); k.fillStyle = 'rgba(0,0,0,.12)'; k.fillRect(94, y + 16, bw, 3); k.restore();
txt(k, String(Math.round(T.vals[i])), 94 + bw + 6, y + 15, UXB_f(800, 10.5), UX.ink2);
k.restore();
}
k.restore();
const paused = u >= 4.95 && u < 6.0;
k.fillStyle = UX.ink; k.beginPath(); k.arc(31, 188, 11, 0, TAU); k.fill(); k.fillStyle = UX.surface;
if (paused) { k.beginPath(); k.moveTo(27.5, 182.5); k.lineTo(36, 188); k.lineTo(27.5, 193.5); k.closePath(); k.fill(); }
else { rr(k, 26.5, 182.5, 3.2, 11, 1); k.fill(); rr(k, 32.3, 182.5, 3.2, 11, 1); k.fill(); }
const L = RACE_SL1 - RACE_SL0, tx = RACE_SL0 + L * t / 7;
rr(k, RACE_SL0, 186, L, 4, 2); k.fillStyle = UX.line; k.fill();
rr(k, RACE_SL0, 186, Math.max(4, tx - RACE_SL0), 4, 2); k.fillStyle = UX.accent; k.fill();
k.fillStyle = 'rgba(142,138,151,.5)'; for (let j = 0; j < 8; j++) k.fillRect(RACE_SL0 + L * j / 7, 194, 1, 3);
k.save(); k.shadowColor = 'rgba(40,30,80,.3)'; k.shadowBlur = 6; k.shadowOffsetY = 2;
k.fillStyle = UX.accent; k.beginPath(); k.arc(tx, 188, 8.5, 0, TAU); k.fill(); k.restore();
k.fillStyle = UX.surface; k.beginPath(); k.arc(tx, 188, 5.5, 0, TAU); k.fill();
const c = UXB_path(u, RACE_KEYS), pr = u >= 4.92 && u < 5.8 ? Math.min(1, seg(u, 4.92, 5.0)) * (1 - seg(u, 5.8, 5.9)) : UXB_press(u, 6.0);
ripple(k, c[0], c[1], seg(u, 6.0, 6.4), '255,255,255');
if (u > 4.5 && u < 6.36) cursor(k, c[0], c[1], pr);
};
const WAF_CAT = ['地铁', '公交', '汽车', '骑行/步行'], WAF_AGE = ['20–29 岁', '30–39 岁', '40–49 岁', '50 岁+'];
const WAF_COL = ['#6366F1', '#10B981', '#F59E0B', '#EC4899'];
const WAF_D = [[46, 28, 10, 16], [41, 22, 27, 10], [30, 18, 45, 7], [24, 27, 41, 8]];
const WAF_OWN = WAF_D.map(d => { const o = []; d.forEach((n, c) => { for (let j = 0; j < n; j++) o.push(c); }); return o; });
const WAF_EV = [[0, 0], [0.8, 1], [2.0, 2], [3.2, 3], [5.0, 0]];
const WAF_GX = 22, WAF_GY = 40, WAF_CS = 13, WAF_GAP = 3, WAF_TX0 = 200, WAF_TW = 76.75;
const WAF_tx = i => WAF_TX0 + i * (WAF_TW + 4) + WAF_TW / 2;
const WAF_li = i => [WAF_TX0 + (i % 2) * 163, 70 + Math.floor(i / 2) * 64, 156, 58];
const WAF_KEYS = [[0, 560, 230], [0.4, 560, 230], [0.75, WAF_tx(1), 48], [1.0, WAF_tx(1), 48], [1.95, WAF_tx(2), 48], [2.2, WAF_tx(2), 48], [3.15, WAF_tx(3), 48], [3.4, WAF_tx(3), 48], [3.85, 278, 166], [4.6, 282, 170], [4.95, WAF_tx(0), 48], [5.2, WAF_tx(0), 48], [5.8, 570, 230]];
const WAF_hit = p => { for (let i = 0; i < 4; i++) { const [x, y, w, h] = WAF_li(i); if (p[0] >= x && p[0] < x + w && p[1] >= y && p[1] < y + h) return i; } return -1; };
const WAF_HEV = UXB_changes(u => WAF_hit(UXB_path(u, WAF_KEYS)));
const WAF_ANY = [[-1, 0], ...WAF_HEV.slice(1).map(([t, v]) => [t, v >= 0 ? 1 : 0])];
const WAF_HL = [0, 1, 2, 3].map(c => [[-1, 0], ...WAF_HEV.slice(1).map(([t, v]) => [t, v === c ? 1 : 0])]);
CELLS[35] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
txt(k, '通勤方式', 22, 28, UXB_f(900, 14), UX.ink); txt(k, '每 100 人', CW - 20, 28, UXB_f(700, 10.5), UX.ink3, 'right');
let j = 0; WAF_EV.forEach((e, i) => { if (u >= e[0]) j = i; });
const te = WAF_EV[j][0], own = WAF_OWN[WAF_EV[j][1]], prev = j > 0 ? WAF_OWN[WAF_EV[j - 1][1]] : own;
const fAny = UXB_ramp(u, WAF_ANY, 0.25, x => x), hl = WAF_HL.map(e => UXB_ramp(u, e, 0.25, x => x));
for (let i = 0; i < 100; i++) {
const delay = ((i % 10) + Math.floor(i / 10)) * 0.022;
let col = own[i], sx = 1, sc = 1;
if (j > 0 && prev[i] !== own[i]) {
if (u < te + delay + 0.19) col = prev[i];
const lt = (u - te - delay) / 0.38;
if (lt > 0 && lt < 1) { const e = lt * lt * (3 - 2 * lt), ang = (e < 0.5 ? e * 2 : (1 - e) * 2) * 90; sx = Math.cos(ang * Math.PI / 180); sc = 1 - 0.15 * ang / 90; }
}
const x = WAF_GX + (i % 10) * (WAF_CS + WAF_GAP) + WAF_CS / 2, y = WAF_GY + Math.floor(i / 10) * (WAF_CS + WAF_GAP) + WAF_CS / 2;
const cw = WAF_CS * sc * Math.max(0.02, sx), ch = WAF_CS * sc;
k.globalAlpha = 1 - 0.84 * clamp(fAny - hl[col]);
rr(k, x - cw / 2, y - ch / 2, cw, ch, Math.min(4, cw / 2)); k.fillStyle = WAF_COL[col]; k.fill();
}
k.globalAlpha = 1;
WAF_AGE.forEach((s, i) => {
const on = i === WAF_EV[j][1], x = WAF_TX0 + i * (WAF_TW + 4);
rr(k, x, 36, WAF_TW, 24, 9); k.fillStyle = on ? UX.ink : UX.surface2; k.fill();
txt(k, s, x + WAF_TW / 2, 52, UXB_f(800, 10.5), on ? UX.surface : UX.ink2, 'center');
});
const from = j > 0 ? WAF_D[WAF_EV[j - 1][1]] : WAF_D[0], to = WAF_D[WAF_EV[j][1]], re = out3(seg(u, te, te + 0.7));
for (let i = 0; i < 4; i++) {
const [x, y, lw, lh] = WAF_li(i);
k.save(); k.globalAlpha = 1 - 0.6 * clamp(fAny - hl[i]);
if (hl[i] > 0.01) { k.save(); k.globalAlpha *= hl[i]; rr(k, x, y, lw, lh, 10); k.fillStyle = UX.surface2; k.fill(); k.restore(); }
rr(k, x + 8, y + 10, 8, 8, 2); k.fillStyle = WAF_COL[i]; k.fill();
txt(k, WAF_CAT[i], x + 21, y + 18, UXB_f(750, 10.5), UX.ink2);
const v = String(Math.round(mix(from[i], to[i], re))), pf = UXB_f(900, 26); k.font = pf;
txt(k, v, x + 8, y + 47, pf, UX.ink); txt(k, '%', x + 10 + k.measureText(v).width, y + 47, UXB_f(800, 12), UX.ink3);
k.restore();
}
const c = UXB_path(u, WAF_KEYS);
for (const [t] of WAF_EV.slice(1)) ripple(k, c[0], c[1], seg(u, t, t + 0.5));
if (u > 0.4 && u < 5.8) cursor(k, c[0], c[1], Math.max(...WAF_EV.slice(1).map(([t]) => UXB_press(u, t))));
};
const QBB_NAME = ['笔记', '待办', '健走', '冥想', '照片编辑', '阅读', '记账', '投资'];
const QBB_CAT = ['效率', '健康', '爱好', '金融'], QBB_COL = ['#6366F1', '#10B981', '#F59E0B', '#EC4899'], QBB_C = [0, 0, 1, 1, 2, 2, 3, 3];
const QBB_KQ = [0, 8, 16, 23];
const QBB_K = [[[30, 42, 5], [60, 46, 8], [90, 48, 10], [110, 50, 12]], [[8, 30, 2], [40, 38, 6], [150, 44, 15], [300, 47, 26]], [[200, 25, 4], [500, 22, 6], [420, 28, 7], [380, 34, 9]], [[15, 50, 6], [80, 55, 14], [60, 52, 12], [45, 58, 13]],
[[120, 35, 10], [180, 30, 12], [260, 33, 18], [600, 38, 32]], [[5, 60, 3], [9, 62, 4], [20, 64, 6], [35, 66, 8]], [[50, 28, 3], [70, 31, 4], [140, 40, 9], [180, 45, 12]], [[2, 20, 1], [260, 18, 10], [90, 24, 6], [70, 35, 7]]];
const QBB_PL = 46, QBB_PR = 512, QBB_PT = 38, QBB_PB = 170, QBB_NQ = 23;
function QBB_at(i, q) {
let s = 1; for (; s < QBB_KQ.length; s++) if (q <= QBB_KQ[s]) break;
s = Math.min(s, QBB_KQ.length - 1);
const a = QBB_K[i][s - 1], b = QBB_K[i][s]; let f = (q - QBB_KQ[s - 1]) / (QBB_KQ[s] - QBB_KQ[s - 1]); f = f * f * (3 - 2 * f);
return [Math.exp(Math.log(a[0]) + (Math.log(b[0]) - Math.log(a[0])) * f), a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
const QBB_px = v => QBB_PL + Math.log(v) / Math.LN10 / 3 * (QBB_PR - QBB_PL);
const QBB_py = r => QBB_PB - (r - 10) / 60 * (QBB_PB - QBB_PT);
const QBB_rad = v => 4 + Math.sqrt(v) * 2.6;
const QBB_KEYS = [[0, 560, 240], [2.3, 560, 240], [2.75, 200, 100], [2.9, 200, 100], [3.9, 200 + (QBB_NQ - 2.6 * 2.4) * 8, 100], [4.45, 380, 120], [4.7, 380, 120], [5.8, 380 - QBB_NQ * 8, 120], [6.0, 509, 24], [6.38, 570, 6]];
function QBB_q(u) {
if (u < 0.2) return 0;
if (u < 2.8) return (u - 0.2) * 2.4;
const c = UXB_path(u, QBB_KEYS);
if (u < 4.6) return clamp(2.6 * 2.4 + (c[0] - 200) / 8, 0, QBB_NQ);
if (u < 5.8) return clamp(QBB_NQ + (c[0] - 380) / 8, 0, QBB_NQ);
return 0;
}
CELLS[36] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const q = QBB_q(u), qk = Math.floor(q + 1e-4);
k.save(); k.globalAlpha = 0.07; txt(k, `${2021 + Math.floor(qk / 4)} Q${qk % 4 + 1}`, (QBB_PL + QBB_PR) / 2, 124, UXB_f(900, 52), UX.ink, 'center'); k.restore();
k.strokeStyle = 'rgba(22,21,27,.09)'; k.lineWidth = 1; const tf = UXB_f(700, 9);
[['1万', 0], ['10万', 1], ['100万', 2], ['1000万', 3]].forEach(([s, j]) => {
const x = QBB_PL + j / 3 * (QBB_PR - QBB_PL); k.beginPath(); k.moveTo(x + 0.5, QBB_PT); k.lineTo(x + 0.5, QBB_PB); k.stroke();
txt(k, s, x, QBB_PB + 12, tf, UX.ink3, j === 0 ? 'left' : j === 3 ? 'right' : 'center');
});
[20, 40, 60].forEach(r => { const y = QBB_py(r); k.beginPath(); k.moveTo(QBB_PL, y + 0.5); k.lineTo(QBB_PR, y + 0.5); k.stroke(); txt(k, r + '%', QBB_PL - 5, y + 3, tf, UX.ink3, 'right'); });
txt(k, '月活用户 →', QBB_PR, QBB_PB + 26, tf, UX.ink3, 'right'); txt(k, '30 日留存', 16, 24, tf, UX.ink3);
let lx = 150; QBB_CAT.forEach((c, i) => { k.fillStyle = QBB_COL[i]; k.beginPath(); k.arc(lx + 4, 20, 4, 0, TAU); k.fill(); txt(k, c, lx + 11, 24, UXB_f(750, 10), UX.ink2); lx += 54; });
const ti = 4; k.save(); k.strokeStyle = QBB_COL[QBB_C[ti]]; k.fillStyle = QBB_COL[QBB_C[ti]]; k.setLineDash([3, 3]); k.lineWidth = 1.4; k.globalAlpha = 0.6; k.beginPath();
for (let s = 0; s <= q; s += 0.25) { const p = QBB_at(ti, s); if (s === 0) k.moveTo(QBB_px(p[0]), QBB_py(p[1])); else k.lineTo(QBB_px(p[0]), QBB_py(p[1])); }
const pe = QBB_at(ti, q); k.lineTo(QBB_px(pe[0]), QBB_py(pe[1])); k.stroke(); k.setLineDash([]);
for (let s = 0; s <= Math.floor(q); s++) { const p = QBB_at(ti, s); k.beginPath(); k.arc(QBB_px(p[0]), QBB_py(p[1]), 1.8, 0, TAU); k.fill(); }
k.restore();
const cur = QBB_NAME.map((n, i) => { const p = QBB_at(i, q); return { i, x: QBB_px(p[0]), y: QBB_py(p[1]), r: QBB_rad(p[2]) }; }).sort((a, b) => b.r - a.r);
cur.forEach(b => {
k.globalAlpha = 0.85; k.fillStyle = QBB_COL[QBB_C[b.i]]; k.beginPath(); k.arc(b.x, b.y, b.r, 0, TAU); k.fill();
k.globalAlpha = 1; k.strokeStyle = 'rgba(255,255,255,.75)'; k.lineWidth = 1.2; k.stroke();
if (b.i === ti) txt(k, QBB_NAME[b.i], b.x, b.y - b.r - 5, UXB_f(800, 10), UX.ink, 'center');
});
const paused = u >= 2.8 && u < 6.0;
k.fillStyle = UX.ink; k.beginPath(); k.arc(509, 24, 11, 0, TAU); k.fill(); k.fillStyle = UX.surface;
if (paused) { k.beginPath(); k.moveTo(505.5, 18.5); k.lineTo(514, 24); k.lineTo(505.5, 29.5); k.closePath(); k.fill(); }
else { rr(k, 504.5, 18.5, 3.2, 11, 1); k.fill(); rr(k, 510.3, 18.5, 3.2, 11, 1); k.fill(); }
const c = UXB_path(u, QBB_KEYS);
const hold = (a, b) => (u >= a - 0.08 && u < b + 0.14 ? Math.min(1, seg(u, a - 0.08, a)) * (1 - seg(u, b, b + 0.14)) : 0);
ripple(k, c[0], c[1], seg(u, 6.0, 6.4));
if (u > 2.3 && u < 6.38) cursor(k, c[0], c[1], Math.max(hold(2.8, 3.9), hold(4.6, 5.8), UXB_press(u, 6.0)));
};
const LCD_V = [12, 18, 15, 24, 22, 31, 29, 38, 44, 52];
const LCD_X0 = 60, LCD_X1 = 500, LCD_Y0 = 50, LCD_Y1 = 176, LCD_MAX = 60, LCD_T0 = 0.3, LCD_DUR = 1.6;
const LCD_pt = i => [mix(LCD_X0, LCD_X1, i / (LCD_V.length - 1)), LCD_Y1 - LCD_V[i] / LCD_MAX * (LCD_Y1 - LCD_Y0)];
CELLS[37] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
txt(k, '月营收增长', 22, 28, UXB_f(900, 14), UX.ink); txt(k, '单位：万元', CW - 20, 28, UXB_f(700, 10.5), UX.ink3, 'right');
k.strokeStyle = UX.line; k.lineWidth = 1;
[0, 20, 40, 60].forEach(v => {
const y = Math.round(LCD_Y1 - v / LCD_MAX * (LCD_Y1 - LCD_Y0)) + 0.5;
k.beginPath(); k.moveTo(LCD_X0, y); k.lineTo(LCD_X1, y); k.stroke(); txt(k, String(v), LCD_X0 - 10, y + 3.5, UXB_f(700, 9), UX.ink3, 'right');
});
const fa = fadeIn(u), p = seg(u, LCD_T0, LCD_T0 + LCD_DUR), hx = mix(LCD_X0, LCD_X1, p);
if (fa <= 0 || p <= 0) return;
const pts = LCD_V.map((_, i) => LCD_pt(i));
k.save(); k.globalAlpha = fa;
k.save(); k.beginPath(); k.rect(0, 0, hx, CH); k.clip();
const aa = seg(u, LCD_T0 + LCD_DUR * 0.6, LCD_T0 + LCD_DUR * 0.6 + 0.6);
if (aa > 0) {
const g = k.createLinearGradient(0, LCD_Y0, 0, LCD_Y1); g.addColorStop(0, 'rgba(106,87,242,.28)'); g.addColorStop(1, 'rgba(106,87,242,0)');
k.globalAlpha = fa * aa; k.fillStyle = g; k.beginPath(); k.moveTo(pts[0][0], LCD_Y1);
pts.forEach(q => k.lineTo(q[0], q[1])); k.lineTo(pts[pts.length - 1][0], LCD_Y1); k.closePath(); k.fill(); k.globalAlpha = fa;
}
k.strokeStyle = UX.accent; k.lineWidth = 2.5; k.lineJoin = 'round'; k.lineCap = 'round';
k.beginPath(); pts.forEach((q, i) => (i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1]))); k.stroke();
k.restore();
pts.forEach((q, i) => {
const s = backOut(seg(u, LCD_T0 + LCD_DUR * i / (LCD_V.length - 1), LCD_T0 + LCD_DUR * i / (LCD_V.length - 1) + 0.3));
if (s <= 0) return;
k.fillStyle = UX.surface; k.strokeStyle = UX.accent; k.lineWidth = 2;
k.beginPath(); k.arc(q[0], q[1], 4 * s, 0, TAU); k.fill(); k.stroke();
});
const la = out3(seg(u, 1.9, 2.3));
if (la > 0) {
const q = pts[pts.length - 1], y = q[1] - 22 + 8 * (1 - la);
k.globalAlpha = fa * la; rr(k, q[0] - 30, y - 12, 50, 20, 10); k.fillStyle = UX.mint; k.fill();
txt(k, '+333%', q[0] - 5, y + 2, UXB_f(800, 10.5), '#FFFFFF', 'center');
}
k.restore();
};
const DNT_V = [42, 28, 18, 12], DNT_N = ['自然搜索', '社交媒体', '直接访问', '邮件推广'];
const DNT_COL = ['#6A57F2', '#2F8FE0', '#1FB89A', '#D6731E'];
const DNT_CX = 170, DNT_CY = 108, DNT_R = 62, DNT_LW = 20, DNT_GAP = 2 * Math.PI / 180, DNT_T0 = 0.3, DNT_SEG = 0.45;
CELLS[38] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
txt(k, '流量来源', 22, 28, UXB_f(900, 14), UX.ink);
k.strokeStyle = UX.surface2; k.lineWidth = DNT_LW; k.beginPath(); k.arc(DNT_CX, DNT_CY, DNT_R, 0, TAU); k.stroke();
const fa = fadeIn(u);
k.save(); k.globalAlpha = fa; k.lineCap = 'butt';
let a0 = -Math.PI / 2;
DNT_V.forEach((v, i) => {
const span = v / 100 * TAU, t = inOut3(seg(u, DNT_T0 + i * DNT_SEG, DNT_T0 + (i + 1) * DNT_SEG));
if (t > 0) { k.strokeStyle = DNT_COL[i]; k.beginPath(); k.arc(DNT_CX, DNT_CY, DNT_R, a0 + DNT_GAP / 2, a0 + DNT_GAP / 2 + (span - DNT_GAP) * t); k.stroke(); }
a0 += span;
});
k.globalAlpha = fa * out3(seg(u, 0.3, 0.8));
txt(k, '12.4万', DNT_CX, DNT_CY + 4, UXB_f(900, 20), UX.ink, 'center');
txt(k, '本月访问', DNT_CX, DNT_CY + 22, UXB_f(700, 10), UX.ink3, 'center');
DNT_V.forEach((v, i) => {
const t = out3(seg(u, 0.5 + i * 0.12, 0.9 + i * 0.12)), y = 62 + i * 30, dx = 24 * (1 - t);
k.globalAlpha = fa * t;
rr(k, 300 + dx, y - 9, 10, 10, 3); k.fillStyle = DNT_COL[i]; k.fill();
txt(k, DNT_N[i], 318 + dx, y, UXB_f(750, 12), UX.ink2);
txt(k, v + '%', 500 + dx, y, UXB_f(900, 12), UX.ink, 'right');
});
k.restore();
};
const HOL_CX = 269.5, HOL_CY = 100, HOL_W = 112, HOL_H = 164, HOL_MAX = 13 * Math.PI / 180;
const HOL_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 300, 62], [1.6, 236, 146], [2.4, 306, 146], [3.2, 232, 58], [4.0, 292, 94], [4.6, 300, 88], [5.2, 570, 230]];
function HOL_face(k) {
const bg = k.createLinearGradient(0, 0, HOL_W, HOL_H); bg.addColorStop(0, '#2A2350'); bg.addColorStop(1, '#141226');
k.fillStyle = bg; k.fillRect(0, 0, HOL_W, HOL_H);
const ag = k.createLinearGradient(0, 8, 0, 104); ag.addColorStop(0, '#5B4BD6'); ag.addColorStop(1, '#E06AA8');
k.fillStyle = ag; rr(k, 8, 8, HOL_W - 16, 96, 6); k.fill();
k.strokeStyle = 'rgba(255,255,255,.35)'; k.lineWidth = 1; k.beginPath(); k.arc(HOL_W / 2, 56, 34, 0, TAU); k.stroke();
k.fillStyle = '#FFE9A8'; k.beginPath();
for (let j = 0; j < 10; j++) { const r = j % 2 ? 11 : 26, a = -Math.PI / 2 + j * Math.PI / 5; k.lineTo(HOL_W / 2 + Math.cos(a) * r, 56 + Math.sin(a) * r); }
k.closePath(); k.fill();
txt(k, '星辉', 10, 124, UXB_f(900, 15), UXD.ink); txt(k, 'No. 027', HOL_W - 10, 124, UXB_f(700, 9, MONO), UXD.ink3, 'right');
k.fillStyle = 'rgba(255,255,255,.18)'; rr(k, 10, 134, 70, 4, 2); k.fill(); rr(k, 10, 143, 50, 4, 2); k.fill();
}
CELLS[39] = (k, w, h, u) => {
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH);
glow(k, HOL_CX, HOL_CY, 150, '183,164,255', 0.12);
const c = UXB_path(u, HOL_KEYS), hv = pingPong(u, 0.7, 0.95, 4.6, 4.9);
const px = clamp((c[0] - (HOL_CX - HOL_W / 2)) / HOL_W), py = clamp((c[1] - (HOL_CY - HOL_H / 2)) / HOL_H);
const ry = (px - 0.5) * 2 * HOL_MAX * hv, rx = (py - 0.5) * 2 * HOL_MAX * hv;
const tilt = clamp(Math.hypot(px - 0.5, py - 0.5) * 2) * hv;
k.fillStyle = 'rgba(0,0,0,.5)'; k.beginPath(); k.ellipse(HOL_CX - ry * 40, HOL_CY + HOL_H / 2 + 9, HOL_W * 0.45, 4, 0, 0, TAU); k.fill();
k.save(); UXC_tilt(k, HOL_W, HOL_H, rx, ry, HOL_CX, HOL_CY);
rr(k, 0, 0, HOL_W, HOL_H, 10); k.clip();
HOL_face(k);
k.globalCompositeOperation = 'color-dodge'; k.globalAlpha = 0.15 + 0.6 * tilt;
const o = (px - 0.5) * HOL_W * 1.6 + (py - 0.5) * HOL_H * 0.5;
const fg = k.createLinearGradient(o - HOL_W, -20, o + HOL_W * 2, HOL_H + 20);
for (let i = 0; i <= 12; i++) fg.addColorStop(i / 12, `hsl(${(i * 60) % 360},90%,${i % 2 ? 35 : 62}%)`);
k.fillStyle = fg; k.fillRect(0, 0, HOL_W, HOL_H);
k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
const gx = px * HOL_W, gy = py * HOL_H, gl = k.createRadialGradient(gx, gy, 0, gx, gy, 90);
gl.addColorStop(0, `rgba(255,255,255,${0.35 * hv})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = gl; k.fillRect(0, 0, HOL_W, HOL_H);
k.restore();
k.save(); UXC_tilt(k, HOL_W, HOL_H, rx, ry, HOL_CX, HOL_CY);
k.strokeStyle = 'rgba(255,255,255,.28)'; k.lineWidth = 1; rr(k, 0.5, 0.5, HOL_W - 1, HOL_H - 1, 10); k.stroke(); k.restore();
if (u > 0.3 && u < 5.2) cursor(k, c[0], c[1]);
};
const TPI_CX = 269.5, TPI_CY = 100, TPI_W = 280, TPI_H = 150, TPI_MAX = 10 * Math.PI / 180;
const TPI_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 340, 62], [1.7, 176, 146], [2.5, 364, 146], [3.3, 186, 58], [4.1, 300, 106], [4.6, 290, 98], [5.2, 570, 230]];
const TPI_FAR = [[-20, 110], [30, 72], [70, 92], [120, 58], [170, 88], [220, 64], [300, 104]];
const TPI_MID = [[-20, 124], [50, 100], [110, 118], [180, 94], [240, 112], [300, 98]];
const TPI_NEAR = [[-20, 136], [80, 126], [160, 138], [300, 128]];
function TPI_ridge(k, pts, dx, dy, col) {
k.fillStyle = col; k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x + dx, y + dy) : k.moveTo(x + dx, y + dy)));
k.lineTo(300 + dx, TPI_H + 30); k.lineTo(-20 + dx, TPI_H + 30); k.closePath(); k.fill();
}
CELLS[40] = (k, w, h, u) => {
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH);
const c = UXB_path(u, TPI_KEYS), hv = pingPong(u, 0.7, 1.0, 4.6, 4.95);
const px = clamp((c[0] - (TPI_CX - TPI_W / 2)) / TPI_W), py = clamp((c[1] - (TPI_CY - TPI_H / 2)) / TPI_H);
const ry = (px - 0.5) * 2 * TPI_MAX * hv, rx = (py - 0.5) * 2 * TPI_MAX * hv, sc = 1 + 0.04 * hv;
k.fillStyle = 'rgba(0,0,0,.5)'; k.beginPath(); k.ellipse(TPI_CX, TPI_CY + TPI_H / 2 + 12, TPI_W * 0.42, 5, 0, 0, TAU); k.fill();
k.save(); UXC_tilt(k, TPI_W, TPI_H, rx, ry, TPI_CX, TPI_CY, sc);
rr(k, 0, 0, TPI_W, TPI_H, 14); k.clip();
const ox = -(px - 0.5) * 2 * hv, oy = -(py - 0.5) * 2 * hv;
const sky = k.createLinearGradient(0, -20, 0, TPI_H); sky.addColorStop(0, '#2B2D6E'); sky.addColorStop(0.75, '#F08A5D'); sky.addColorStop(1, '#F6C177');
k.fillStyle = sky; k.fillRect(-20 + ox * 2, -20 + oy * 2, TPI_W + 40, TPI_H + 40);
const sx = TPI_W * 0.62 + ox * 3, sy = 70 + oy * 3;
glow(k, sx, sy, 60, '255,227,163', 0.45); k.fillStyle = '#FFE3A3'; k.beginPath(); k.arc(sx, sy, 20, 0, TAU); k.fill();
TPI_ridge(k, TPI_FAR, ox * 5, oy * 5, 'rgba(92,70,140,.9)');
TPI_ridge(k, TPI_MID, ox * 10, oy * 10, '#3A2F63');
TPI_ridge(k, TPI_NEAR, ox * 18, oy * 18, '#1A1530');
k.fillStyle = '#1A1530';
[[26, 128, 30], [44, 124, 38], [238, 126, 34], [256, 128, 26]].forEach(([x, y, th]) => {
k.beginPath(); k.moveTo(x + ox * 18 - 8, y + oy * 18); k.lineTo(x + ox * 18, y - th + oy * 18); k.lineTo(x + ox * 18 + 8, y + oy * 18); k.closePath(); k.fill();
});
const gx = px * TPI_W, gy = py * TPI_H, gl = k.createRadialGradient(gx, gy, 0, gx, gy, 120);
gl.addColorStop(0, `rgba(255,255,255,${0.3 * hv})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = gl; k.fillRect(0, 0, TPI_W, TPI_H);
if (hv > 0) {
const cg = k.createLinearGradient(0, TPI_H - 60, 0, TPI_H); cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(1, `rgba(0,0,0,${0.55 * hv})`);
k.fillStyle = cg; k.fillRect(0, TPI_H - 60, TPI_W, 60);
const dy = 18 * (1 - out3(hv));
k.globalAlpha = hv; txt(k, '摄影 · 2026', 14, TPI_H - 30 + dy, UXB_f(700, 9.5), 'rgba(255,255,255,.75)');
txt(k, '山岚 夕照', 14, TPI_H - 12 + dy, UXB_f(900, 16), '#FFFFFF'); k.globalAlpha = 1;
}
k.restore();
k.save(); UXC_tilt(k, TPI_W, TPI_H, rx, ry, TPI_CX, TPI_CY, sc);
k.strokeStyle = 'rgba(255,255,255,.18)'; k.lineWidth = 1; rr(k, 0.5, 0.5, TPI_W - 1, TPI_H - 1, 14); k.stroke(); k.restore();
if (u > 0.3 && u < 5.2) cursor(k, c[0], c[1]);
};
const EYE_P = [[229, 92], [309, 92]], EYE_RX = 30, EYE_RY = 34, EYE_PR = 13, EYE_OFF = 14, EYE_RANGE = 150, EYE_LAG = 0.06;
const EYE_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 470, 36], [1.6, 70, 50], [2.3, 269, 168], [2.8, 269, 106], [3.4, 90, 176], [4.1, 480, 172], [4.8, 430, 56], [5.4, 570, 230]];
const EYE_BLINK = [1.9, 3.9];
CELLS[41] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 18; k.shadowOffsetY = 6;
k.fillStyle = UX.accent; rr(k, 164, 26, 210, 140, 60); k.fill(); k.restore();
const hv = pingPong(u, 0.3, 0.8, 4.9, 5.4), c = UXB_path(Math.max(0, u - EYE_LAG), EYE_KEYS);
let bl = 1; for (const t of EYE_BLINK) { const e = seg(u, t, t + 0.15); bl = Math.min(bl, 1 - 0.9 * (1 - Math.abs(2 * e - 1))); }
EYE_P.forEach(([ex, ey]) => {
k.save(); k.translate(ex, ey); k.scale(1, bl);
k.fillStyle = '#FFFFFF'; k.beginPath(); k.ellipse(0, 0, EYE_RX, EYE_RY, 0, 0, TAU); k.fill();
const dx = c[0] - ex, dy = c[1] - ey, a = Math.atan2(dy, dx), r = Math.min(1, Math.hypot(dx, dy) / EYE_RANGE) * EYE_OFF * hv;
const qx = Math.cos(a) * r, qy = Math.sin(a) * r;
k.fillStyle = UX.ink; k.beginPath(); k.arc(qx, qy, EYE_PR, 0, TAU); k.fill();
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(qx + 4, qy - 4, 4, 0, TAU); k.fill();
k.restore();
});
k.strokeStyle = 'rgba(255,255,255,.85)'; k.lineWidth = 3; k.lineCap = 'round';
k.beginPath(); k.arc(269, 134, 12, 0.15 * Math.PI, 0.85 * Math.PI); k.stroke();
txt(k, '404 · 页面走丢了', 269.5, 192, UXB_f(800, 11), UX.ink3, 'center');
const cp = UXB_path(u, EYE_KEYS);
if (u > 0.3 && u < 5.4) cursor(k, cp[0], cp[1]);
};
const SCR_X = 120, SCR_Y = 34, SCR_W = 300, SCR_H = 140, SCR_BR = 30, SCR_T0 = 0.85, SCR_T1 = 3.0;
const SCR_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.75, 145, 52], [0.85, 145, 52], [1.17, 395, 62], [1.49, 145, 82], [1.81, 395, 102],
[2.13, 145, 122], [2.45, 395, 142], [2.77, 145, 160], [3.0, 262, 158], [3.6, 570, 230]];
const SCR_OFF = {};
function SCR_coat(g) {
g.save(); rr(g, SCR_X, SCR_Y, SCR_W, SCR_H, 14); g.clip();
const m = g.createLinearGradient(SCR_X, SCR_Y, SCR_X + SCR_W, SCR_Y + SCR_H);
m.addColorStop(0, '#B8BCC8'); m.addColorStop(0.45, '#EEF0F4'); m.addColorStop(0.55, '#D9DCE4'); m.addColorStop(1, '#AEB2BE');
g.fillStyle = m; g.fillRect(SCR_X, SCR_Y, SCR_W, SCR_H);
g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6;
for (let x = SCR_X - SCR_H; x < SCR_X + SCR_W; x += 26) { g.beginPath(); g.moveTo(x, SCR_Y + SCR_H); g.lineTo(x + SCR_H, SCR_Y); g.stroke(); }
txt(g, '刮开看看', SCR_X + SCR_W / 2, SCR_Y + 74, UXB_f(900, 22), '#5F6370', 'center');
txt(g, '按住来回刮开表层', SCR_X + SCR_W / 2, SCR_Y + 96, UXB_f(700, 10.5), '#7A7E8A', 'center');
g.restore();
}
CELLS[42] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const cx = SCR_X + SCR_W / 2;
card(k, SCR_X, SCR_Y, SCR_W, SCR_H, 14, '#FFF7EC');
k.setLineDash([5, 4]); k.strokeStyle = 'rgba(214,115,30,.5)'; k.lineWidth = 1.2; rr(k, SCR_X + 10.5, SCR_Y + 10.5, SCR_W - 21, SCR_H - 21, 10); k.stroke(); k.setLineDash([]);
txt(k, '恭喜获得', cx, SCR_Y + 40, UXB_f(700, 11), UX.ink3, 'center');
txt(k, '免运费优惠券', cx, SCR_Y + 78, UXB_f(900, 26), UX.warn, 'center');
txt(k, '全场满 99 元可用 · 券码 FREESHIP', cx, SCR_Y + 106, UXB_f(700, 10.5), UX.ink2, 'center');
if (!SCR_OFF.c) { SCR_OFF.c = document.createElement('canvas'); SCR_OFF.c.width = CW * 2; SCR_OFF.c.height = CH * 2; SCR_OFF.g = SCR_OFF.c.getContext('2d'); }
const g = SCR_OFF.g;
g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, CW, CH);
SCR_coat(g);
let a;
if (u >= SHOW) a = resetK(u);
else {
a = 1 - inOut3(seg(u, 3.1, 3.6));
if (u > SCR_T0) {
const te = Math.min(u, SCR_T1), n = Math.floor((te - SCR_T0) * 60);
g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = SCR_BR; g.lineCap = 'round'; g.lineJoin = 'round';
g.beginPath(); let p = UXB_path(SCR_T0, SCR_KEYS); g.moveTo(p[0], p[1]);
for (let j = 1; j <= n; j++) { p = UXB_path(SCR_T0 + j / 60, SCR_KEYS); g.lineTo(p[0], p[1]); }
p = UXB_path(te, SCR_KEYS); g.lineTo(p[0], p[1]); g.stroke();
g.globalCompositeOperation = 'source-over';
}
}
if (a > 0) { k.save(); k.globalAlpha = a; k.drawImage(SCR_OFF.c, 0, 0, CW, CH); k.restore(); }
const c = UXB_path(u, SCR_KEYS);
if (u > 0.3 && u < 3.6) cursor(k, c[0], c[1], UXC_hold(u, SCR_T0, SCR_T1));
};
const FLF_N = 220, FLF_LIFE = CYC / 4, FLF_DT = 1 / 30, FLF_SPD = 60, FLF_TAIL = 18, FLF_SIG = 70;
const FLF_KEYS = [[0, 570, 230], [0.6, 570, 230], [1.2, 330, 100], [2.2, 200, 80], [3.2, 360, 132], [4.2, 262, 108], [5.0, 570, 230]];
const FLF_P = Array.from({ length: FLF_N }, (_, i) => ({ off: hash(i * 3 + 1) * FLF_LIFE, alt: hash(i * 5 + 2) < 0.5 }));
const FLF_wrap = t => ((t % CYC) + CYC) % CYC;
function FLF_ang(x, y, t) {
const ph = TAU * t / CYC;
let a = Math.sin(x * 0.009 + Math.cos(ph) * 1.2) * 1.3 + Math.cos(y * 0.016 + Math.sin(ph) * 1.5) * 0.9;
const hv = pingPong(t, 0.9, 1.2, 4.4, 4.8);
if (hv > 0) {
const c = UXB_path(t, FLF_KEYS), dx = x - c[0], dy = y - c[1], wgt = hv * Math.exp(-(dx * dx + dy * dy) / (2 * FLF_SIG * FLF_SIG));
if (wgt > 0.01) { const tg = Math.atan2(dy, dx) + Math.PI / 2; a = Math.atan2(mix(Math.sin(a), Math.sin(tg), wgt), mix(Math.cos(a), Math.cos(tg), wgt)); }
}
return a;
}
CELLS[43] = (k, w, h, u) => {
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH);
k.lineWidth = 1.1; k.lineCap = 'round'; k.lineJoin = 'round';
const pts = [];
for (let i = 0; i < FLF_N; i++) {
const P = FLF_P[i]; let tt = u - P.off; if (tt < 0) tt += CYC;
const gen = Math.floor(tt / FLF_LIFE), age = tt - gen * FLF_LIFE, born = P.off + gen * FLF_LIFE;
const al = 0.6 * Math.sin(Math.PI * age / FLF_LIFE), n = Math.floor(age / FLF_DT);
if (al < 0.02 || n < 1) continue;
let x = hash(i * 7 + gen * 131 + 0.5) * (CW + 60) - 30, y = hash(i * 11 + gen * 97 + 0.25) * (CH + 40) - 20;
pts.length = 0; pts.push(x, y);
for (let s = 0; s < n; s++) { const a = FLF_ang(x, y, FLF_wrap(born + s * FLF_DT)); x += Math.cos(a) * FLF_SPD * FLF_DT; y += Math.sin(a) * FLF_SPD * FLF_DT; pts.push(x, y); }
const s0 = Math.max(0, n - FLF_TAIL);
k.strokeStyle = P.alt ? `rgba(183,164,255,${al})` : `rgba(125,180,255,${al})`;
k.beginPath(); k.moveTo(pts[s0 * 2], pts[s0 * 2 + 1]); for (let s = s0 + 1; s <= n; s++) k.lineTo(pts[s * 2], pts[s * 2 + 1]); k.stroke();
}
const c = UXB_path(u, FLF_KEYS);
if (u > 0.6 && u < 5.0) cursor(k, c[0], c[1]);
};
const CRT_T = 1.0, CRT_F0 = 1.05, CRT_F1 = 1.8, CRT_CX = 470, CRT_CY = 42, CRT_IX = 134, CRT_IY = 104, CRT_IS = 124;
const CRT_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.85, 282, 150], [1.1, 282, 150], [1.75, 570, 230]];
function CRT_cup(k, x, y, s) {
const g = k.createLinearGradient(x, y - s / 2, x, y + s / 2); g.addColorStop(0, '#F3E3CF'); g.addColorStop(1, '#E7CBA9');
k.fillStyle = g; rr(k, x - s / 2, y - s / 2, s, s, s * 0.1); k.fill();
k.fillStyle = '#8E4A2B'; k.beginPath(); k.ellipse(x - s * 0.02, y + s * 0.25, s * 0.3, s * 0.04, 0, 0, TAU); k.fill();
k.strokeStyle = '#B0623B'; k.lineWidth = s * 0.05; k.beginPath(); k.arc(x + s * 0.17, y + s * 0.03, s * 0.1, -Math.PI / 2, Math.PI / 2); k.stroke();
k.fillStyle = '#B0623B'; rr(k, x - s * 0.2, y - s * 0.16, s * 0.36, s * 0.4, s * 0.06); k.fill();
}
function CRT_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 60, 30, 300, 148, 14);
CRT_cup(k, CRT_IX, CRT_IY, CRT_IS);
txt(k, '手工陶杯', 212, 66, UXB_f(900, 16), UX.ink); txt(k, '柴烧 · 320 ml', 212, 86, UXB_f(700, 10.5), UX.ink3);
txt(k, '¥128', 212, 116, UXB_f(900, 18), UX.ink);
const pr = UXB_press(u, CRT_T), bs = 1 - 0.05 * pr;
k.save(); k.translate(280, 150); k.scale(bs, bs); rr(k, -68, -17, 136, 34, 17); k.fillStyle = UX.accent; k.fill();
txt(k, '加入购物车', 0, 4.5, UXB_f(800, 12.5), '#FFFFFF', 'center'); k.restore();
const bt = seg(u, CRT_F1, CRT_F1 + 0.35), cs = 1 + 0.25 * Math.sin(Math.PI * bt);
k.save(); k.translate(CRT_CX, CRT_CY); k.scale(cs, cs);
k.fillStyle = UX.surface; k.beginPath(); k.arc(0, 0, 22, 0, TAU); k.fill(); k.strokeStyle = UX.line2; k.lineWidth = 1; k.stroke();
k.strokeStyle = UX.ink; k.lineWidth = 2; k.lineJoin = 'round'; k.lineCap = 'round';
k.beginPath(); k.moveTo(-11, -8); k.lineTo(-7, -8); k.lineTo(-3, 5); k.lineTo(9, 5); k.lineTo(11, -4); k.lineTo(-5, -4); k.stroke();
k.fillStyle = UX.ink; k.beginPath(); k.arc(-1, 9.5, 1.8, 0, TAU); k.arc(7, 9.5, 1.8, 0, TAU); k.fill();
k.restore();
const n = u >= CRT_F1 ? 3 : 2, ps = u >= CRT_F1 ? 0.4 + 0.6 * backOut(seg(u, CRT_F1, CRT_F1 + 0.3)) : 1;
k.save(); k.translate(CRT_CX + 16, CRT_CY - 16); k.scale(ps, ps);
k.fillStyle = UX.danger; k.beginPath(); k.arc(0, 0, 9, 0, TAU); k.fill(); txt(k, String(n), 0, 3.8, UXB_f(900, 11), '#FFFFFF', 'center'); k.restore();
const ft = seg(u, CRT_F0, CRT_F1);
if (ft > 0 && ft < 1) {
const x = mix(CRT_IX, CRT_CX, ft * ft), y = mix(CRT_IY, CRT_CY, ft) - 40 * Math.sin(Math.PI * ft);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 12; CRT_cup(k, x, y, CRT_IS * mix(1, 0.15, ft)); k.restore();
}
const c = UXB_path(u, CRT_KEYS);
if (u > 0.3 && u < 1.75) cursor(k, c[0], c[1], pr);
}
CELLS[44] = (k, w, h, u) => UXB_xfade(k, CRT_draw, u, SHOW, SHOW + 0.6);
const SND_CX = 269.5, SND_CY = 104, SND_W = 210, SND_H = 54;
const SND_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.85, 300, 118], [1.05, 300, 118], [1.7, 570, 230]];
function SND_plane(k, x, y, rot) {
k.save(); k.translate(x, y); k.rotate(rot);
k.fillStyle = '#FFFFFF'; k.beginPath(); k.moveTo(-10, -1); k.lineTo(11, -9); k.lineTo(4, 10); k.lineTo(1, 2); k.closePath(); k.fill();
k.strokeStyle = 'rgba(0,0,0,.18)'; k.lineWidth = 1; k.beginPath(); k.moveTo(1, 2); k.lineTo(11, -9); k.stroke();
k.restore();
}
CELLS[45] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const pr = UXB_press(u, 0.95), bs = 1 - 0.06 * pr, x0 = SND_CX - SND_W / 2, y0 = SND_CY - SND_H / 2;
const si = out3(seg(u, 1.75, 2.05)), so = out3(seg(u, 3.3, 3.55));
const col = UXB_mix(UX.accent, UX.mint, inOut3(seg(u, 1.75, 2.05)) * (1 - inOut3(seg(u, 3.3, 3.6))));
k.save(); k.translate(SND_CX, SND_CY); k.scale(bs, bs); k.translate(-SND_CX, -SND_CY);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 16; k.shadowOffsetY = 6; rr(k, x0, y0, SND_W, SND_H, SND_H / 2); k.fillStyle = rgba(col, 1); k.fill(); k.restore();
rr(k, x0, y0, SND_W, SND_H, SND_H / 2); k.clip();
const to = out3(seg(u, 1.0, 1.3)), ti = out3(seg(u, 3.45, 3.75));
k.globalAlpha = u < 3.45 ? 1 - to : ti;
txt(k, '发送消息', SND_CX + 14 + (u < 3.45 ? 16 * to : -10 * (1 - ti)), SND_CY + 5.5, UXB_f(800, 15), '#FFFFFF', 'center');
k.globalAlpha = si * (1 - so);
txt(k, '已发送 ✓', SND_CX - 16 * (1 - si) + 10 * so, SND_CY + 5.5, UXB_f(800, 15), '#FFFFFF', 'center');
k.globalAlpha = 1;
let px = x0 + 44, py = SND_CY, rot = 0;
if (u >= 1.0 && u < 3.4) {
const w1 = inOut3(seg(u, 1.0, 1.2)), f = Math.pow(seg(u, 1.2, 1.8), 3);
px += -6 * w1 + 300 * f; py += -60 * f; rot = (-10 * w1 - 15 * f) * Math.PI / 180;
} else if (u >= 3.4) { const r = out3(seg(u, 3.4, 3.9)); px -= 40 * (1 - r); py += 24 * (1 - r); rot = 20 * (1 - r) * Math.PI / 180; }
SND_plane(k, px, py, rot);
k.restore();
const c = UXB_path(u, SND_KEYS);
if (u > 0.3 && u < 1.7) cursor(k, c[0], c[1], pr);
};
const STR_Y = 98, STR_GAP = 48, STR_RO = 17, STR_RI = 7.5, STR_CLICK = 2.2, STR_PICK = 4, STR_STAG = 0.08;
const STR_x = i => 269.5 + (i - 2) * STR_GAP;
const STR_LAB = ['很差', '较差', '一般', '很好', '超赞！'];
const STR_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, STR_x(1) + 3, STR_Y + 6], [1.7, STR_x(1) + 3, STR_Y + 6], [2.1, STR_x(3) + 3, STR_Y + 6], [2.3, STR_x(3) + 3, STR_Y + 6], [3.0, 570, 230]];
const STR_hit = p => { for (let i = 0; i < 5; i++) if (Math.abs(p[0] - STR_x(i)) < 22 && Math.abs(p[1] - STR_Y) < 22) return i + 1; return 0; };
const STR_HEV = UXB_changes(t => STR_hit(UXB_path(t, STR_KEYS)));
const STR_PEV = [0, 1, 2, 3, 4].map(i => [[-1, 0], ...STR_HEV.slice(1).map(([t, v]) => [t, v > i ? 1 : 0])]);
function STR_star(k) {
k.beginPath();
for (let j = 0; j < 10; j++) { const r = j % 2 ? STR_RI : STR_RO, a = -Math.PI / 2 + j * Math.PI / 5; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
k.closePath();
}
function STR_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 120, 22, 299, 164, 16);
txt(k, '为这次体验打分', 269.5, 56, UXB_f(900, 15), UX.ink, 'center');
let hov = 0; for (const [t, v] of STR_HEV) if (t <= u) hov = v;
for (let i = 0; i < 5; i++) {
const t0 = STR_CLICK + i * STR_STAG, on = i < STR_PICK && u >= t0, pre = UXB_ramp(u, STR_PEV[i], 0.15, x => x);
const sc = on ? 1 + 0.35 * Math.sin(Math.PI * seg(u, t0, t0 + 0.3)) : 1;
k.save(); k.translate(STR_x(i), STR_Y); k.scale(sc, sc); STR_star(k);
k.fillStyle = on ? '#F5B301' : UX.surface2; k.fill();
if (!on && pre > 0) { k.globalAlpha = 0.45 * pre; k.fillStyle = '#F5B301'; k.fill(); k.globalAlpha = 1; }
k.strokeStyle = on ? '#E0A100' : UX.line2; k.lineWidth = 1.5; k.lineJoin = 'round'; k.stroke();
k.restore();
}
if (u >= STR_CLICK) {
const a = out3(seg(u, STR_CLICK + 0.24, STR_CLICK + 0.5));
k.globalAlpha = a; txt(k, STR_LAB[STR_PICK - 1], 269.5, 152 + 6 * (1 - a), UXB_f(900, 14), UX.ink, 'center'); k.globalAlpha = 1;
} else txt(k, hov ? STR_LAB[hov - 1] : '点击星星评分', 269.5, 152, UXB_f(700, 12), UX.ink3, 'center');
const c = UXB_path(u, STR_KEYS);
if (u > 0.3 && u < 3.0) cursor(k, c[0], c[1], UXB_press(u, STR_CLICK));
}
CELLS[46] = (k, w, h, u) => UXB_xfade(k, STR_draw, u, SHOW, SHOW + 0.6);
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
