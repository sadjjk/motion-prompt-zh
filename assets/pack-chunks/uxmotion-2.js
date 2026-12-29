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
const SLD_X = 119.5, SLD_Y = 76, SLD_W = 300, SLD_H = 56, SLD_R = 23, SLD_PASS = 0.85, SLD_SHINE = 1.6;
const SLD_D = SLD_W - 10 - SLD_R * 2, SLD_K0 = SLD_X + 5 + SLD_R, SLD_KY = SLD_Y + SLD_H / 2;
function SLD_d(u) {
if (u < 0.9) return 0;
if (u < 1.8) return 0.6 * SLD_D * inOut3(seg(u, 0.9, 1.7));
if (u < 2.65) { const t = u - 1.8; return t >= 0.6 ? 0 : 0.6 * SLD_D * Math.exp(-7 * t) * Math.abs(Math.cos(t * 9)) * (1 - t / 0.6); }
return SLD_D * inOut3(seg(u, 2.65, 3.45));
}
function SLD_cur(u, d) {
if (u < 0.85) return UXB_path(u, [[0, 570, 230], [0.3, 570, 230], [0.8, SLD_K0 + 3, SLD_KY + 2]]);
if (u < 1.8) return [SLD_K0 + 3 + d, SLD_KY + 2];
if (u < 2.6) return UXB_path(u, [[1.8, SLD_K0 + 3 + 0.6 * SLD_D, SLD_KY + 2], [2.0, SLD_K0 + 3 + 0.6 * SLD_D, SLD_KY + 10], [2.5, SLD_K0 + 3, SLD_KY + 2]]);
if (u < 3.55) return [SLD_K0 + 3 + d, SLD_KY + 2];
return UXB_path(u, [[3.55, SLD_K0 + 3 + SLD_D, SLD_KY + 2], [4.3, 570, 230]]);
}
function SLD_draw(k, s, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const d = SLD_d(s), done = s >= 3.55 && d >= SLD_PASS * SLD_D ? inOut3(seg(s, 3.55, 3.85)) : 0, kx = SLD_K0 + d;
rr(k, SLD_X, SLD_Y, SLD_W, SLD_H, SLD_H / 2); k.fillStyle = UX.surface3; k.fill();
const fw = mix(kx + SLD_R + 5 - SLD_X, SLD_W, done);
k.globalAlpha = mix(0.25, 1, done); rr(k, SLD_X, SLD_Y, fw, SLD_H, SLD_H / 2); k.fillStyle = rgba(UXB_mix(UX.accent, UX.mint, done), 1); k.fill(); k.globalAlpha = 1;
const ha = clamp(1 - d / (0.5 * SLD_D)) * (1 - done);
if (ha > 0) {
const sx = mix(SLD_X + 40, SLD_X + SLD_W + 20, (u % SLD_SHINE) / SLD_SHINE), g = k.createLinearGradient(sx - 40, 0, sx + 40, 0);
g.addColorStop(0, UX.ink3); g.addColorStop(0.5, UX.ink); g.addColorStop(1, UX.ink3);
k.globalAlpha = ha; txt(k, '滑动以付款', SLD_X + SLD_W / 2 + 20, SLD_KY + 5, UXB_f(800, 14), g, 'center'); k.globalAlpha = 1;
}
if (done > 0) { k.globalAlpha = done; txt(k, '已确认 ✓', SLD_X + SLD_W / 2 - 20, SLD_KY + 5, UXB_f(900, 15), '#FFFFFF', 'center'); k.globalAlpha = 1; }
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 8; k.shadowOffsetY = 2;
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(kx, SLD_KY, SLD_R, 0, TAU); k.fill(); k.restore();
k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath();
if (done < 0.5) { k.strokeStyle = UX.ink; k.moveTo(kx - 7, SLD_KY); k.lineTo(kx + 7, SLD_KY); k.moveTo(kx + 2, SLD_KY - 5); k.lineTo(kx + 7, SLD_KY); k.lineTo(kx + 2, SLD_KY + 5); }
else { k.strokeStyle = UX.mint; k.moveTo(kx - 7, SLD_KY); k.lineTo(kx - 2, SLD_KY + 5); k.lineTo(kx + 7, SLD_KY - 5); }
k.stroke();
const c = SLD_cur(s, d);
if (s > 0.3 && s < 4.3) cursor(k, c[0], c[1], Math.max(UXC_hold(s, 0.85, 1.8), UXC_hold(s, 2.6, 3.55)));
}
CELLS[47] = (k, w, h, u) => UXB_xfade(k, (g, s) => SLD_draw(g, s, u), u, SHOW, SHOW + 0.6);
const CRV_RMAX = Math.hypot(CW / 2, CH / 2);
CELLS[48] = (k, w, h, u) => {
const p = UXA_scroll(u, 0.5, 4.4), r = CRV_RMAX * p;
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const s1 = 1 - 0.2 * p;
k.save(); k.globalAlpha = 1 - p; k.translate(CW / 2, CH / 2); k.scale(s1, s1);
txt(k, '第一章', 0, -26, UXB_f(800, 12), UX.ink3, 'center'); txt(k, '启程', 0, 18, UXB_f(900, 40, SERIF), UX.ink, 'center');
k.restore();
if (r > 0.5) {
k.save(); k.beginPath(); k.arc(CW / 2, CH / 2, r, 0, TAU); k.clip();
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH); glow(k, CW / 2, CH / 2, 200, '183,164,255', 0.25);
const s2 = 1.2 - 0.2 * p; k.translate(CW / 2, CH / 2); k.scale(s2, s2);
txt(k, '第二章', 0, -26, UXB_f(800, 12), UXD.ink3, 'center'); txt(k, '远方', 0, 18, UXB_f(900, 40, SERIF), UXD.ink, 'center');
k.restore();
}
scrollbar(k, p, 0.3, CW - 8, 10, CH - 10, p > 0.85);
};
const TLD_X = 130, TLD_Y0 = 22, TLD_Y1 = 186, TLD_NY = [36, 80, 124, 168];
const TLD_NODES = [['需求访谈', '了解目标、用户与限制', '第 1 周'], ['概念构思', '草图、方向与评审', '第 2 周'], ['设计制作', '视觉稿与可交互原型', '第 3–5 周'], ['上线交付', '测试、发布与复盘', '第 6 周']];
CELLS[49] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const p = UXA_scroll(u, 0.4, 4.6), ly = mix(TLD_Y0, TLD_Y1, p);
k.lineCap = 'round'; k.lineWidth = 2;
k.strokeStyle = UX.line2; k.beginPath(); k.moveTo(TLD_X, TLD_Y0); k.lineTo(TLD_X, TLD_Y1); k.stroke();
if (p > 0) { k.strokeStyle = UX.accent; k.beginPath(); k.moveTo(TLD_X, TLD_Y0); k.lineTo(TLD_X, ly); k.stroke(); }
TLD_NODES.forEach(([title, desc, week], i) => {
const ny = TLD_NY[i], a = out3(clamp((ly - ny + 4) / 16)), dx = -10 * (1 - a);
k.fillStyle = UX.surface; k.strokeStyle = UX.line2; k.lineWidth = 1.5; k.beginPath(); k.arc(TLD_X, ny, 6, 0, TAU); k.fill(); k.stroke();
if (a > 0) {
k.globalAlpha = a; k.fillStyle = UX.accent; k.beginPath(); k.arc(TLD_X, ny, 6, 0, TAU); k.fill();
txt(k, week, TLD_X - 18 + dx, ny + 4, UXB_f(700, 10.5), UX.ink3, 'right');
txt(k, title, TLD_X + 22 + dx, ny + 4.5, UXB_f(800, 13), UX.ink);
txt(k, desc, TLD_X + 100 + dx, ny + 4.5, UXB_f(600, 11), UX.ink3);
k.globalAlpha = 1;
}
});
if (p > 0 && p < 1) glow(k, TLD_X, ly, 12, '106,87,242', 0.5);
scrollbar(k, p);
};
const CHT_T0 = 0.3, CHT_MSG = 2.05, CHT_ME = 3.05, CHT_OUT = 4.8;
const CHT_TW = 58, CHT_MW = 128, CHT_RW = 112, CHT_BH = 30;
const CHT_back = (t, c1) => (t <= 0 ? 0 : 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2));
CELLS[50] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
card(k, 130, 12, 279, 184, 16);
k.fillStyle = UX.accentSoft; k.beginPath(); k.arc(156, 37, 12, 0, TAU); k.fill();
txt(k, '林', 156, 41.5, UXB_f(800, 12), UX.accent, 'center');
txt(k, '小林', 176, 35, UXB_f(800, 12.5), UX.ink);
txt(k, u >= CHT_T0 && u < CHT_MSG ? '对方正在输入…' : '在线', 176, 50, UXB_f(600, 9.5), UX.ink3);
k.fillStyle = UX.line; k.fillRect(131, 61, 277, 1);
txt(k, '今天 14:32', 269.5, 80, UXB_f(600, 9), UX.ink3, 'center');
const o1 = seg(u, CHT_OUT, CHT_OUT + 0.4), o2 = seg(u, CHT_OUT + 0.08, CHT_OUT + 0.48);
const s1 = CHT_back(seg(u, CHT_T0, CHT_T0 + 0.35), 2);
if (s1 > 0 && o1 < 1) {
const m = u >= CHT_MSG ? out3(seg(u, CHT_MSG, CHT_MSG + 0.3)) : 0;
const sm = u >= CHT_MSG ? 0.85 + 0.15 * CHT_back(seg(u, CHT_MSG, CHT_MSG + 0.3), 3) : 1;
const bw = mix(CHT_TW, CHT_MW, m);
k.save(); k.globalAlpha = 1 - o1; k.translate(150, 126 - 10 * out3(o1)); k.scale(s1 * sm, s1 * sm);
rr(k, 0, -CHT_BH, bw, CHT_BH, 14); k.fillStyle = UX.surface3; k.fill();
const ta = clamp(m * 2);
if (ta < 1) {
k.globalAlpha = (1 - o1) * (1 - ta); k.fillStyle = UX.ink3;
for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(TAU * (u - i * 0.15) / 0.9)); k.beginPath(); k.arc(17 + i * 12, -15 - 4 * b, 3, 0, TAU); k.fill(); }
}
if (ta > 0) { k.globalAlpha = (1 - o1) * ta; txt(k, '在吗？想问一下～', 14, -10.5, UXB_f(600, 12.5), UX.ink); }
k.restore();
}
const t2 = seg(u, CHT_ME, CHT_ME + 0.4), s2 = CHT_back(t2, 2);
if (s2 > 0 && o2 < 1) {
k.save(); k.globalAlpha = clamp(t2 * 2.5) * (1 - o2); k.translate(389, 168 - 10 * out3(o2)); k.scale(s2, s2);
rr(k, -CHT_RW, -CHT_BH, CHT_RW, CHT_BH, 14); k.fillStyle = UX.accent; k.fill();
txt(k, '在的，你说～', -CHT_RW / 2, -10.5, UXB_f(600, 12.5), '#FFFFFF', 'center');
k.restore();
}
};
const LSH_CX = 269.5, LSH_CY = 100, LSH_N = 18, LSH_STEP = 3.2;
const LSH_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 120, 40], [1.7, 420, 36], [2.5, 440, 176], [3.3, 110, 170], [4.1, 269, 26], [4.7, 200, 56], [5.3, 570, 230]];
CELLS[51] = (k, w, h, u) => {
k.fillStyle = '#14121C'; k.fillRect(0, 0, CW, CH);
const c = UXB_path(u, LSH_KEYS), hv = pingPong(u, 0.6, 1.0, 4.7, 5.2);
glow(k, c[0], c[1], 170, '255,214,150', 0.2 * hv);
const dx = (LSH_CX - c[0]) / CW * hv, dy = (LSH_CY - c[1]) / CH * hv;
k.font = UXB_f(900, 72); k.textAlign = 'center'; k.textBaseline = 'middle';
for (let i = LSH_N; i >= 1; i--) {
k.fillStyle = `rgba(106,87,242,${(0.6 * (1 - (i - 1) / LSH_N)).toFixed(3)})`;
k.fillText('光与影', LSH_CX + dx * i * LSH_STEP, LSH_CY + dy * i * LSH_STEP);
}
k.fillStyle = '#F4F0E8'; k.fillText('光与影', LSH_CX, LSH_CY);
txt(k, '移动光源，影子随之转向', LSH_CX, 186, UXB_f(600, 10.5), UXD.ink3, 'center');
if (hv > 0) {
glow(k, c[0], c[1], 22, '255,230,180', 0.9 * hv);
k.globalAlpha = hv; k.fillStyle = '#FFF6E2'; k.beginPath(); k.arc(c[0], c[1], 4, 0, TAU); k.fill(); k.globalAlpha = 1;
}
};
const BLD_T = [165, 50, 380, 104], BLD_LAG = 0.08, BLD_RS = 12, BLD_RB = 46;
const BLD_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 420, 160], [1.5, 150, 150], [2.1, 190, 80], [2.9, 350, 74], [3.5, 270, 86], [4.1, 300, 160], [4.8, 570, 230]];
const BLD_pos = t => UXB_path(Math.max(0, t - BLD_LAG), BLD_KEYS);
const BLD_HEV = UXB_changes(t => { const p = BLD_pos(t); return p[0] > BLD_T[0] && p[0] < BLD_T[2] && p[1] > BLD_T[1] && p[1] < BLD_T[3] ? 1 : 0; });
CELLS[52] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
txt(k, '设计工作室 · 2026', 269.5, 36, UXB_f(700, 10.5), UX.ink3, 'center');
txt(k, '反转视界', 269.5, 96, UXB_f(900, 52), UX.ink, 'center');
txt(k, '把光标移到标题上，圆形会放大', 269.5, 142, UXB_f(600, 12), UX.ink2, 'center');
txt(k, '重叠的部分颜色互相反转', 269.5, 162, UXB_f(600, 12), UX.ink2, 'center');
const p = BLD_pos(u), r = mix(BLD_RS, BLD_RB, UXB_ramp(u, BLD_HEV, 0.45, inOut3));
k.globalCompositeOperation = 'difference'; k.fillStyle = '#FFFFFF';
k.beginPath(); k.arc(p[0], p[1], r, 0, TAU); k.fill();
k.globalCompositeOperation = 'source-over';
};
const CTC_X = [30, 194.5, 359], CTC_Y = 40, CTC_W = 150, CTC_H = 128, CTC_RS = 5, CTC_RB = 34;
const CTC_LAB = ['播放', '查看', '拖动'], CTC_NAME = ['品牌宣传片', '视觉识别', '作品轮播'];
const CTC_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 110, 96], [1.5, 88, 122], [1.9, 262, 88], [2.6, 282, 118], [3.0, 430, 96], [3.7, 452, 112], [4.3, 452, 112], [5.0, 570, 230]];
const CTC_hit = p => { for (let i = 0; i < 3; i++) if (p[0] > CTC_X[i] && p[0] < CTC_X[i] + CTC_W && p[1] > CTC_Y && p[1] < CTC_Y + CTC_H) return i + 1; return 0; };
const CTC_HEV = UXB_changes(t => CTC_hit(UXB_path(t, CTC_KEYS)));
const CTC_SEV = [[-1, 0], ...CTC_HEV.slice(1).map(([t, v]) => [t, v ? 1 : 0])];
function CTC_icon(k, i, x, y) {
k.strokeStyle = '#FFFFFF'; k.fillStyle = '#FFFFFF'; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
if (i === 0) { k.beginPath(); k.moveTo(x - 4, y - 6); k.lineTo(x + 6, y); k.lineTo(x - 4, y + 6); k.closePath(); k.fill(); }
else if (i === 1) { k.beginPath(); k.moveTo(x - 5, y + 5); k.lineTo(x + 5, y - 5); k.moveTo(x - 2, y - 5); k.lineTo(x + 5, y - 5); k.lineTo(x + 5, y + 2); k.stroke(); }
else { k.beginPath(); k.moveTo(x - 7, y - 3); k.lineTo(x + 7, y - 3); k.moveTo(x + 4, y - 6); k.lineTo(x + 7, y - 3); k.lineTo(x + 4, y); k.moveTo(x + 7, y + 3); k.lineTo(x - 7, y + 3); k.moveTo(x - 4, y); k.lineTo(x - 7, y + 3); k.lineTo(x - 4, y + 6); k.stroke(); }
}
CELLS[53] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
txt(k, '精选作品', 30, 26, UXB_f(900, 13), UX.ink);
CTC_X.forEach((x, i) => {
card(k, x, CTC_Y, CTC_W, CTC_H, 12);
k.save(); rr(k, x + 6, CTC_Y + 6, CTC_W - 12, 90, 8); k.clip();
if (i === 0) UXB_pic(k, x + 6, CTC_Y + 6, CTC_W - 12, 90, ['night', '#1E2147', '#F6E7B0']);
else if (i === 1) UXB_pic(k, x + 6, CTC_Y + 6, CTC_W - 12, 90, ['sun', '#FDB98A', '#C86CF0', '#FFF2C6']);
else { [0, 1, 2].forEach(j => UXB_pic(k, x + 6 + j * 50, CTC_Y + 6, 46, 90, ['split', ['#7B61FF', '#3D8BFF', '#1FB89A'][j], '#EAE7E1'])); }
k.restore();
if (i === 0) { k.fillStyle = 'rgba(255,255,255,.85)'; k.beginPath(); k.arc(x + 75, CTC_Y + 51, 13, 0, TAU); k.fill(); k.fillStyle = UX.ink; k.beginPath(); k.moveTo(x + 71, CTC_Y + 45); k.lineTo(x + 80, CTC_Y + 51); k.lineTo(x + 71, CTC_Y + 57); k.closePath(); k.fill(); }
txt(k, CTC_NAME[i], x + 12, CTC_Y + 116, UXB_f(800, 12), UX.ink);
});
const p = UXB_path(u, CTC_KEYS), e = UXB_ramp(u, CTC_SEV, 0.4, UXA_spring), r = Math.max(1, mix(CTC_RS, CTC_RB, e));
let last = 0; for (const [t, v] of CTC_HEV) if (t <= u && v) last = v;
k.fillStyle = 'rgba(22,21,27,.92)'; k.beginPath(); k.arc(p[0], p[1], r, 0, TAU); k.fill();
const a = clamp((r - 14) / 20);
if (a > 0 && last) {
k.save(); k.globalAlpha = a; CTC_icon(k, last - 1, p[0], p[1] - 7);
txt(k, CTC_LAB[last - 1], p[0], p[1] + 15, UXB_f(800, 10.5), '#FFFFFF', 'center'); k.restore();
}
};
const XHR_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, 140, 60], [1.6, 380, 140], [2.2, 500, 40], [2.9, 90, 180], [3.6, 269.5, 104], [4.3, 269.5, 104], [5.0, 570, 230]];
const XHR_BW = 112, XHR_BH = 20;
CELLS[54] = (k, w, h, u) => {
k.fillStyle = '#0E1016'; k.fillRect(0, 0, CW, CH);
k.strokeStyle = 'rgba(255,255,255,.05)'; k.lineWidth = 1;
for (let x = 26.5; x < CW; x += 27) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, CH); k.stroke(); }
for (let y = 5.5; y < CH; y += 27) { k.beginPath(); k.moveTo(0, y); k.lineTo(CW, y); k.stroke(); }
txt(k, '精准定位', 269.5, 96, UXB_f(900, 34), 'rgba(244,240,232,.85)', 'center');
txt(k, 'PRECISION · 1920 × 1080', 269.5, 120, UXB_f(700, 10, MONO), UXD.ink3, 'center');
const hv = pingPong(u, 0.4, 0.8, 4.4, 4.9);
if (hv <= 0) return;
const c = UXB_path(u, XHR_KEYS), x = c[0], y = c[1];
k.save(); k.globalAlpha = hv;
k.strokeStyle = 'rgba(125,180,255,.6)'; k.lineWidth = 1;
k.beginPath(); k.moveTo(0, Math.round(y) + 0.5); k.lineTo(CW, Math.round(y) + 0.5); k.moveTo(Math.round(x) + 0.5, 0); k.lineTo(Math.round(x) + 0.5, CH); k.stroke();
k.strokeStyle = UXD.accent2; k.lineWidth = 1.5; k.beginPath(); k.arc(x, y, 6, 0, TAU); k.stroke();
const X = String(Math.round(clamp(x / CW) * 1920)).padStart(4, '0'), Y = String(Math.round(clamp(y / CH) * 1080)).padStart(4, '0');
const lx = x + 12 + XHR_BW > CW - 6 ? x - 12 - XHR_BW : x + 12, ly = y + 12 + XHR_BH > CH - 6 ? y - 12 - XHR_BH : y + 12;
rr(k, lx, ly, XHR_BW, XHR_BH, 5); k.fillStyle = 'rgba(125,180,255,.16)'; k.fill(); k.strokeStyle = 'rgba(125,180,255,.4)'; k.lineWidth = 1; k.stroke();
txt(k, `X ${X}  Y ${Y}`, lx + XHR_BW / 2, ly + 14, UXB_f(700, 10.5, MONO), '#DDE9FF', 'center');
k.restore();
};
const BDG_CX = 269.5, BDG_CY = 78, BDG_R = 46, BDG_RAY = 12;
const BDG_HEX = Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [Math.cos(a) * BDG_R, Math.sin(a) * BDG_R]; });
function BDG_hex(k) { k.beginPath(); BDG_HEX.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); }
CELLS[55] = (k, w, h, u) => {
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH);
const fa = fadeIn(u), fill = seg(u, 1.1, 1.4), sc = 1 + 0.08 * Math.sin(Math.PI * seg(u, 1.8, 2.15));
glow(k, BDG_CX, BDG_CY, 120, '245,196,81', 0.2 * fill * fa);
k.save(); k.translate(BDG_CX, BDG_CY); k.scale(sc, sc);
k.lineJoin = 'round'; k.lineCap = 'round'; k.lineWidth = 3;
k.strokeStyle = 'rgba(255,255,255,.08)'; BDG_hex(k); k.stroke();
k.globalAlpha = fa;
if (fill > 0) {
const g = k.createLinearGradient(0, -BDG_R, 0, BDG_R); g.addColorStop(0, '#F5C451'); g.addColorStop(1, '#D9892B');
k.globalAlpha = fa * fill; k.fillStyle = g; BDG_hex(k); k.fill(); k.globalAlpha = fa;
}
k.strokeStyle = '#F5C451'; UXB_poly(k, BDG_HEX, inOut3(seg(u, 0.3, 1.1)));
const st = seg(u, 1.4, 1.9);
if (st > 0) {
const e = backOut(st), s = mix(3, 1, e);
k.save(); k.globalAlpha = fa * seg(u, 1.4, 1.6); k.rotate(mix(-60, 0, e) * Math.PI / 180); k.scale(s, s);
k.fillStyle = '#FFFFFF'; k.beginPath();
for (let j = 0; j < 10; j++) { const r = j % 2 ? 8 : 19, a = -Math.PI / 2 + j * Math.PI / 5; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
k.closePath(); k.fill(); k.restore();
}
const hd = out3(seg(u, 1.8, 2.05)), tl = out3(seg(u, 2.05, 2.35));
if (hd > 0 && tl < 1) {
k.strokeStyle = '#FFE39A'; k.lineWidth = 2.5;
for (let j = 0; j < BDG_RAY; j++) {
const a = (j + 0.5) * TAU / BDG_RAY, r0 = mix(58, 80, tl), r1 = mix(58, 80, hd);
k.beginPath(); k.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); k.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); k.stroke();
}
}
k.restore();
const a1 = out3(seg(u, 2.1, 2.5)), a2 = out3(seg(u, 2.25, 2.65));
k.globalAlpha = fa * a1; txt(k, '连续登录 7 天', BDG_CX, 158 + 8 * (1 - a1), UXB_f(900, 15), UXD.ink, 'center');
k.globalAlpha = fa * a2; txt(k, '成就解锁', BDG_CX, 180 + 8 * (1 - a2), UXB_f(700, 10.5), '#F5C451', 'center');
k.globalAlpha = 1;
};
const MMG_X0 = 147.5, MMG_CW = 52, MMG_CH = 64, MMG_GAP = 12, MMG_Y = [26, 102], MMG_FD = 0.4, MMG_MATCH = 4.4;
const MMG_DECK = [0, 1, 2, 3, 1, 0, 3, 2];
const MMG_COL = ['#F5B301', '#6A57F2', '#119C72', '#D93A55'];
const MMG_EV = { 0: [[0.9, 1], [2.9, 0], [3.4, 1]], 1: [[1.7, 1], [2.9, 0]], 5: [[4.0, 1]] };
const MMG_cx = i => MMG_X0 + (i % 4) * (MMG_CW + MMG_GAP) + MMG_CW / 2, MMG_cy = i => MMG_Y[i < 4 ? 0 : 1] + MMG_CH / 2;
const MMG_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.8, MMG_cx(0) + 4, MMG_cy(0) + 6], [1.0, MMG_cx(0) + 4, MMG_cy(0) + 6], [1.6, MMG_cx(1) + 4, MMG_cy(1) + 6],
[2.9, MMG_cx(1) + 4, MMG_cy(1) + 6], [3.3, MMG_cx(0) + 4, MMG_cy(0) + 6], [3.5, MMG_cx(0) + 4, MMG_cy(0) + 6], [3.9, MMG_cx(5) + 4, MMG_cy(5) + 6], [4.1, MMG_cx(5) + 4, MMG_cy(5) + 6], [4.7, 570, 230]];
const MMG_flip = (i, u) => { let v = 0; for (const [t, to] of MMG_EV[i] || []) { if (u < t) break; v = mix(v, to, inOut3(seg(u, t, t + MMG_FD))); } return v; };
function MMG_sym(k, s, col) {
k.fillStyle = col; k.beginPath();
if (s === 0) { k.save(); k.arc(0, 0, 12, 0, TAU); k.clip(); k.beginPath(); k.arc(0, 0, 12, 0, TAU); k.moveTo(16, -4); k.arc(6, -4, 10, 0, TAU); k.fill('evenodd'); k.restore(); }
else if (s === 1) { for (let j = 0; j < 10; j++) { const r = j % 2 ? 5.5 : 13, a = -Math.PI / 2 + j * Math.PI / 5; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); } k.closePath(); k.fill(); }
else if (s === 2) { [0, 1, 2, 3].forEach(j => { const a = j * Math.PI / 2; k.moveTo(Math.cos(a) * 6 + 6, Math.sin(a) * 6); k.arc(Math.cos(a) * 6, Math.sin(a) * 6, 6, 0, TAU); }); k.fill(); }
else { for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + j * TAU / 5; k.moveTo(Math.cos(a) * 7 + 5, Math.sin(a) * 7); k.arc(Math.cos(a) * 7, Math.sin(a) * 7, 5, 0, TAU); } k.fill(); k.fillStyle = '#FFE39A'; k.beginPath(); k.arc(0, 0, 3.5, 0, TAU); k.fill(); }
}
function MMG_draw(k, u) {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const mt = seg(u, MMG_MATCH, MMG_MATCH + 0.2), bs = 1 + 0.12 * Math.sin(Math.PI * seg(u, MMG_MATCH, MMG_MATCH + 0.3));
for (let i = 0; i < 8; i++) {
const f = MMG_flip(i, u), sx = Math.max(0.02, Math.abs(Math.cos(Math.PI * f))), face = f >= 0.5, hit = i === 0 || i === 5, s = hit ? bs : 1;
k.save(); k.translate(MMG_cx(i), MMG_cy(i)); k.scale(sx * s, s);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 8; k.shadowOffsetY = 3;
rr(k, -MMG_CW / 2, -MMG_CH / 2, MMG_CW, MMG_CH, 9);
if (face) k.fillStyle = hit && mt > 0 ? rgba(UXB_mix('#FFFFFF', '#DCD5FF', mt), 1) : '#FFFFFF';
else { const g = k.createLinearGradient(0, -MMG_CH / 2, 0, MMG_CH / 2); g.addColorStop(0, '#7B61FF'); g.addColorStop(1, '#5A47D8'); k.fillStyle = g; }
k.fill(); k.restore();
if (face) {
if (hit && mt > 0) { k.strokeStyle = `rgba(106,87,242,${mt})`; k.lineWidth = 2; rr(k, -MMG_CW / 2 + 1, -MMG_CH / 2 + 1, MMG_CW - 2, MMG_CH - 2, 8); k.stroke(); }
MMG_sym(k, MMG_DECK[i], MMG_COL[MMG_DECK[i]]);
} else txt(k, '?', 0, 7, UXB_f(900, 20), 'rgba(255,255,255,.9)', 'center');
k.restore();
}
const msg = u >= MMG_MATCH ? '配对成功  1 / 4' : u >= 2.1 && u < 2.9 ? '不一样，翻回去' : '配对进度  0 / 4';
txt(k, msg, 269.5, 194, UXB_f(800, 11.5), u >= MMG_MATCH ? UX.accent : UX.ink3, 'center');
const c = UXB_path(u, MMG_KEYS);
let pr = 0; for (const t of [0.9, 1.7, 3.4, 4.0]) pr = Math.max(pr, UXB_press(u, t));
if (u > 0.3 && u < 4.7) cursor(k, c[0], c[1], pr);
}
CELLS[56] = (k, w, h, u) => UXB_xfade(k, MMG_draw, u, SHOW, SHOW + 0.6);
const CPY_T = 1.0, CPY_BACK = 2.5, CPY_D = 0.35, CPY_BX = 406, CPY_BY = 108;
const CPY_ez = UXA_bz(.3, 1.5, .5, 1);
const CPY_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, CPY_BX + 3, CPY_BY + 4], [1.15, CPY_BX + 3, CPY_BY + 4], [1.8, 570, 230]];
CELLS[57] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
txt(k, '安装', 100, 72, UXB_f(800, 11), UX.ink3);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 14; k.shadowOffsetY = 4; rr(k, 99.5, 84, 340, 48, 12); k.fillStyle = '#16151B'; k.fill(); k.restore();
txt(k, '$', 120, 112.5, UXB_f(700, 13, MONO), UXD.ink3); txt(k, 'npm i motion-kit', 136, 112.5, UXB_f(700, 13, MONO), UXD.ink);
const on = UXB_ramp(u, [[-1, 0], [CPY_T, 1], [CPY_BACK, 0]], CPY_D, CPY_ez), oc = clamp(on), pr = UXB_press(u, CPY_T);
const bs = 1 - 0.08 * pr;
k.save(); k.translate(CPY_BX, CPY_BY); k.scale(bs, bs);
rr(k, -16, -16, 32, 32, 8); k.fillStyle = rgba(UXB_mix('#2A2933', UX.accent, oc), 1); k.fill();
k.lineWidth = 1.8; k.lineJoin = 'round'; k.lineCap = 'round';
const cs = Math.max(0, 1 - on);
if (cs > 0.01) {
k.save(); k.globalAlpha = 1 - oc; k.rotate(on * Math.PI / 2); k.scale(cs, cs); k.strokeStyle = '#FFFFFF';
rr(k, -3, -6, 9, 11, 2); k.stroke(); k.beginPath(); k.moveTo(-6, 3); k.lineTo(-6, -7); k.quadraticCurveTo(-6, -9, -4, -9); k.lineTo(3, -9); k.stroke(); k.restore();
}
if (on > 0.01) {
k.save(); k.globalAlpha = oc; k.scale(on, on); k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.2;
k.beginPath(); k.moveTo(-6, 0); k.lineTo(-2, 4); k.lineTo(6, -5); k.stroke(); k.restore();
}
k.restore();
ripple(k, CPY_BX, CPY_BY, (u - CPY_T) / 0.5, '183,164,255');
if (on > 0.01) {
const ty = 66 + 6 * (1 - on), ts = 0.8 + 0.2 * on;
k.save(); k.globalAlpha = oc; k.translate(CPY_BX, ty); k.scale(ts, ts);
rr(k, -30, -12, 60, 24, 7); k.fillStyle = UX.ink; k.fill();
k.beginPath(); k.moveTo(-5, 12); k.lineTo(0, 17); k.lineTo(5, 12); k.closePath(); k.fill();
txt(k, '已复制', 0, 4, UXB_f(800, 11), '#FFFFFF', 'center'); k.restore();
}
const c = UXB_path(u, CPY_KEYS);
if (u > 0.3 && u < 1.8) cursor(k, c[0], c[1], pr);
};
const STC_X0 = 26.5, STC_Y = 44, STC_W = 150, STC_H = 120, STC_GAP = 18, STC_STAG = 0.12;
const STC_D = [['本月访客', 12480, 0, '', '+12.4%', [3, 5, 4, 6, 5, 7, 9]], ['转化率', 3.6, 1, '%', '+0.8%', [4, 3, 5, 4, 6, 6, 7]], ['新订单', 864, 0, '', '+21%', [2, 4, 3, 5, 7, 6, 9]]];
const STC_fmt = (n, dec) => (dec ? n.toFixed(dec) : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
CELLS[58] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
txt(k, '运营概览', STC_X0, 28, UXB_f(900, 13), UX.ink);
const fa = fadeIn(u);
STC_D.forEach(([lab, val, dec, suf, gr, sp], i) => {
const d = i * STC_STAG, e = out3(seg(u, 0.3 + d, 0.9 + d));
if (e <= 0 || fa <= 0) return;
const x = STC_X0 + i * (STC_W + STC_GAP), y = STC_Y + 30 * (1 - e);
k.save(); k.globalAlpha = e * fa; card(k, x, y, STC_W, STC_H, 12);
txt(k, lab, x + 14, y + 24, UXB_f(700, 11), UX.ink3);
const ct = seg(u, 0.5 + d, 1.7 + d), n = val * (1 - (1 - ct) * (1 - ct));
txt(k, STC_fmt(n, dec) + suf, x + 14, y + 54, UXB_f(900, 22), UX.ink);
const ga = seg(u, 1.6 + d, 2.0 + d);
if (ga > 0) { k.globalAlpha = e * fa * ga; rr(k, x + STC_W - 60, y + 13, 48, 17, 8.5); k.fillStyle = 'rgba(17,156,114,.12)'; k.fill(); txt(k, gr, x + STC_W - 36, y + 25, UXB_f(800, 9.5), UX.mint, 'center'); k.globalAlpha = e * fa; }
const pts = sp.map((v, j) => [x + 14 + j * (STC_W - 28) / (sp.length - 1), y + 106 - v * 3]);
k.strokeStyle = UX.accent; k.lineWidth = 2; k.lineJoin = 'round'; k.lineCap = 'round';
UXB_poly(k, pts, inOut3(seg(u, 0.6 + d, 1.6 + d)));
k.restore();
});
};
const TXH_X0 = 64.5, TXH_HW = 90, TXH_CW = 80, TXH_Y0 = 24, TXH_RH = 32, TXH_D = 0.25;
const TXH_COLS = ['一月', '二月', '三月', '四月'], TXH_ROWS = ['手机', '平板', '耳机', '手表'];
const TXH_cx = c => TXH_X0 + TXH_HW + (c - 1) * TXH_CW + TXH_CW / 2, TXH_cy = r => TXH_Y0 + r * TXH_RH + TXH_RH / 2;
const TXH_KEYS = [[0, 570, 230], [0.3, 570, 230], [0.9, TXH_cx(1), TXH_cy(1)], [1.4, TXH_cx(1), TXH_cy(1)], [1.8, TXH_cx(3), TXH_cy(2)], [2.3, TXH_cx(3), TXH_cy(2)],
[2.7, TXH_cx(2), TXH_cy(4)], [3.2, TXH_cx(2), TXH_cy(4)], [3.6, TXH_cx(4), TXH_cy(3)], [4.1, TXH_cx(4), TXH_cy(3)], [4.8, 570, 230]];
const TXH_hit = p => {
const c = Math.floor((p[0] - TXH_X0 - TXH_HW) / TXH_CW) + 1, r = Math.floor((p[1] - TXH_Y0) / TXH_RH);
return c >= 1 && c <= 4 && r >= 1 && r <= 4 ? r * 10 + c : 0;
};
const TXH_HEV = UXB_changes(t => TXH_hit(UXB_path(t, TXH_KEYS)));
const TXH_sub = f => [[-1, 0], ...TXH_HEV.slice(1).map(([t, v]) => [t, v && f(v) ? 1 : 0])];
const TXH_REV = [1, 2, 3, 4].map(r => TXH_sub(v => Math.floor(v / 10) === r)), TXH_CEV = [1, 2, 3, 4].map(c => TXH_sub(v => v % 10 === c));
const TXH_XEV = {}; for (let r = 1; r <= 4; r++) for (let c = 1; c <= 4; c++) TXH_XEV[r * 10 + c] = TXH_sub(v => v === r * 10 + c);
const TXH_val = (r, c) => Math.round(20 + hash(r * 7 + c * 3) * 80);
CELLS[59] = (k, w, h, u) => {
k.fillStyle = UX.page; k.fillRect(0, 0, CW, CH);
const TW = TXH_HW + 4 * TXH_CW, TH = 5 * TXH_RH;
card(k, TXH_X0, TXH_Y0, TW, TH, 10);
k.save(); rr(k, TXH_X0, TXH_Y0, TW, TH, 10); k.clip();
k.fillStyle = UX.surface2; k.fillRect(TXH_X0, TXH_Y0, TW, TXH_RH);
for (let i = 1; i <= 4; i++) {
const ra = UXB_ramp(u, TXH_REV[i - 1], TXH_D), ca = UXB_ramp(u, TXH_CEV[i - 1], TXH_D);
if (ra > 0) { k.fillStyle = `rgba(106,87,242,${0.1 * ra})`; k.fillRect(TXH_X0, TXH_Y0 + i * TXH_RH, TW, TXH_RH); }
if (ca > 0) { k.fillStyle = `rgba(106,87,242,${0.1 * ca})`; k.fillRect(TXH_X0 + TXH_HW + (i - 1) * TXH_CW, TXH_Y0, TXH_CW, TH); }
}
k.fillStyle = UX.line; for (let r = 1; r < 5; r++) k.fillRect(TXH_X0, TXH_Y0 + r * TXH_RH, TW, 1);
k.restore();
txt(k, '产品', TXH_X0 + 14, TXH_Y0 + 20, UXB_f(800, 11), UX.ink3);
TXH_COLS.forEach((s, i) => txt(k, s, TXH_cx(i + 1), TXH_Y0 + 20, UXB_f(800, 11), UX.ink3, 'center'));
TXH_ROWS.forEach((s, i) => txt(k, s, TXH_X0 + 14, TXH_cy(i + 1) + 4, UXB_f(800, 12), UX.ink));
for (let r = 1; r <= 4; r++) for (let c = 1; c <= 4; c++) {
if (UXB_ramp(u, TXH_XEV[r * 10 + c], TXH_D) > 0.01) continue;
txt(k, String(TXH_val(r, c)), TXH_cx(c), TXH_cy(r) + 4, UXB_f(600, 12), UX.ink2, 'center');
}
for (let r = 1; r <= 4; r++) for (let c = 1; c <= 4; c++) {
const a = UXB_ramp(u, TXH_XEV[r * 10 + c], TXH_D);
if (a <= 0.01) continue;
const s = 1 + 0.12 * a;
k.save(); k.translate(TXH_cx(c), TXH_cy(r)); k.scale(s, s);
k.globalAlpha = a; rr(k, -TXH_CW / 2 + 3, -TXH_RH / 2 + 2, TXH_CW - 6, TXH_RH - 4, 6); k.fillStyle = UX.accent; k.fill(); k.globalAlpha = 1;
txt(k, String(TXH_val(r, c)), 0, 4, UXB_f(a > 0.5 ? 900 : 600, 12), a > 0.5 ? '#FFFFFF' : UX.ink2, 'center');
k.restore();
}
const p = UXB_path(u, TXH_KEYS);
if (u > 0.3 && u < 4.8) cursor(k, p[0], p[1]);
};
const BTP_MAX = 0.86, BTP_TH = 0.12, BTP_CLICK = 3.6, BTP_BX = CW - 52, BTP_BY = CH - 42, BTP_PAGE = 560;
const BTP_ON = 0.4 + 2.6 * UXA_inv(BTP_TH / BTP_MAX), BTP_OFF = 3.65 + 0.8 * UXA_inv(1 - BTP_TH / BTP_MAX);
const BTP_KEYS = [[0, 570, 230], [3.0, 570, 230], [3.5, BTP_BX + 3, BTP_BY + 4], [3.75, BTP_BX + 3, BTP_BY + 4], [4.6, 570, 230]];
const BTP_p = u => (u < 3.65 ? BTP_MAX * inOut3(seg(u, 0.4, 3.0)) : BTP_MAX * (1 - inOut3(seg(u, 3.65, 4.45))));
CELLS[60] = (k, w, h, u) => {
k.fillStyle = UX.surface; k.fillRect(0, 0, CW, CH);
const p = BTP_p(u), oy = -p * (BTP_PAGE - CH);
k.save(); k.translate(0, oy);
txt(k, '设计笔记', 60, 34, UXB_f(800, 10.5), UX.accent);
txt(k, '好的动效，是让用户感觉不到它', 60, 62, UXB_f(900, 20), UX.ink);
for (let i = 0; i < 26; i++) {
const y = 92 + i * 18 + Math.floor(i / 5) * 14, wl = i % 5 === 4 ? 0.45 + 0.3 * hash(i + 3) : 0.82 + 0.18 * hash(i + 7);
k.fillStyle = i % 5 === 0 && i ? UX.ink2 : UX.surface3; rr(k, 60, y, 400 * wl, i % 5 === 0 && i ? 8 : 7, 3.5); k.fill();
}
k.restore();
scrollbar(k, p, CH / BTP_PAGE);
const sv = UXB_ramp(u, [[-1, 0], [BTP_ON, 1], [BTP_OFF, 0]], 0.25), pr = UXB_press(u, BTP_CLICK);
if (sv > 0.01) {
const s = (0.6 + 0.4 * sv) * (1 - 0.08 * pr);
k.save(); k.globalAlpha = sv; k.translate(BTP_BX, BTP_BY); k.scale(s, s);
k.save(); k.shadowColor = UX.shadow; k.shadowBlur = 12; k.shadowOffsetY = 4; k.fillStyle = UX.surface; k.beginPath(); k.arc(0, 0, 20, 0, TAU); k.fill(); k.restore();
k.lineWidth = 3; k.strokeStyle = UX.surface3; k.beginPath(); k.arc(0, 0, 23, 0, TAU); k.stroke();
k.strokeStyle = UX.accent; k.lineCap = 'round'; k.beginPath(); k.arc(0, 0, 23, -Math.PI / 2, -Math.PI / 2 + TAU * p); k.stroke();
k.strokeStyle = UX.ink; k.lineWidth = 2; k.lineJoin = 'round';
k.beginPath(); k.moveTo(0, 7); k.lineTo(0, -6); k.moveTo(-5, -1); k.lineTo(0, -6); k.lineTo(5, -1); k.stroke();
k.restore();
}
ripple(k, BTP_BX, BTP_BY, (u - BTP_CLICK) / 0.5);
const c = UXB_path(u, BTP_KEYS);
if (u > 3.0 && u < 4.6) cursor(k, c[0], c[1], pr);
};
CELLS[61] = (k, w, h, u) => {
k.fillStyle = UXD.page; k.fillRect(0, 0, CW, CH);
const p = UXA_scroll(u, 0.4, 4.6), fw = CW * mix(0.38, 1, p), fh = CH * mix(0.46, 1, p), r = mix(16, 0, p), is = mix(1.3, 1, p);
const hint = 1 - seg(p, 0, 0.25);
if (hint > 0) {
k.globalAlpha = hint; txt(k, '第 03 篇 · 旅途', CW / 2, 40, UXB_f(700, 10.5), UXD.ink3, 'center');
txt(k, '向下滚动 ↓', CW / 2, 182, UXB_f(700, 10.5), UXD.ink3, 'center'); k.globalAlpha = 1;
}
const x = (CW - fw) / 2, y = (CH - fh) / 2;
k.save(); rr(k, x, y, fw, fh, r); k.clip();
const iw = CW * is, ih = CH * is;
UXB_pic(k, (CW - iw) / 2, (CH - ih) / 2, iw, ih, ['sea', '#F2A07B', '#24406B', '#FFE0A8']);
const ca = seg(p, 0.7, 1);
if (ca > 0) {
const g = k.createLinearGradient(0, CH * 0.45, 0, CH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.5 * ca})`);
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
k.globalAlpha = ca; txt(k, '海边的第七天', 36, CH - 34 + 20 * (1 - ca), UXB_f(900, 24), '#FFFFFF');
txt(k, '把城市留在身后', 36, CH - 14 + 20 * (1 - ca), UXB_f(700, 11), 'rgba(255,255,255,.8)'); k.globalAlpha = 1;
}
k.restore();
scrollbar(k, p, 0.3, CW - 8, 10, CH - 10, true);
};
CELLS[62] = (function () {
const W = 539, H = 208, CYC = 6.4;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const MONO = '"SF Mono", Menlo, Consolas, monospace';
const TAU = Math.PI * 2;
const S = 3;
const PAL = {
bgTop: '#f7f5f1', bgBot: '#e6e2da', vignette: '40,32,60',
cardHi: '#ffffff', cardLo: '#f8f6f2', thick: '#dcd7ce', line: 'rgba(22,21,27,0.08)',
ink: '#16151B', ink2: '#57535F', ink3: '#8E8A97',
acc: [106, 87, 242], mint: [17, 156, 114], danger: [217, 58, 85], idle: [174, 170, 184],
shadow: '40,30,80'
};
const CX = 96, CY = 18, CWD = 348, CHT = 172, RAD = 14;
const HEAD = 32;
const ROW0 = CY + HEAD + 20, ROWH = 40;
const IX = CX + 28;
const DR = 13, RR = 8.6, RW = 2.4;
const N = 12;
const ROWS = [
{ name: '读取依赖清单', meta: 'read_file · package.json', s: 0.40, spin: 1.25, sec: 1.6 },
{ name: '运行单元测试', meta: 'bash · pnpm test --run', s: 1.55, spin: 1.35, sec: 12.4 },
{ name: '推送 release 分支', meta: 'git push origin release/2.4', s: 2.75, spin: 2.2, fail: 1.3, sec: 8.3 }
];
const GATHER = 0.35;
const L0 = 0.22;
const OMEGA = TAU * 1.25;
const RESET0 = 5.6, RESET1 = 6.05;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (u, a, b) => clamp((u - a) / (b - a));
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const mixC = (a, b, t) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], t)));
const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? 1 : a})`;
function rr(x, l, t, w, h, r) {
x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
}
function mk(w, h, draw) {
const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
const x = c.getContext('2d'); x.scale(S, S); draw(x); return c;
}
let BG = null;
function bg() {
if (BG) return BG;
BG = mk(W, H, x => {
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const vg = x.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, W * 0.62);
vg.addColorStop(0, 'rgba(' + PAL.vignette + ',0)'); vg.addColorStop(1, 'rgba(' + PAL.vignette + ',0.13)');
x.fillStyle = vg; x.fillRect(0, 0, W, H);
x.save(); x.shadowColor = 'rgba(' + PAL.shadow + ',0.20)'; x.shadowBlur = 22 * S; x.shadowOffsetY = 9 * S;
x.fillStyle = PAL.cardLo; rr(x, CX, CY, CWD, CHT, RAD); x.fill(); x.restore();
x.save(); x.shadowColor = 'rgba(' + PAL.shadow + ',0.16)'; x.shadowBlur = 4 * S; x.shadowOffsetY = 1.5 * S;
x.fillStyle = PAL.thick; rr(x, CX, CY + 1.6, CWD, CHT, RAD); x.fill(); x.restore();
const cg = x.createLinearGradient(0, CY, 0, CY + CHT);
cg.addColorStop(0, PAL.cardHi); cg.addColorStop(1, PAL.cardLo);
x.fillStyle = cg; rr(x, CX, CY, CWD, CHT, RAD); x.fill();
x.save(); rr(x, CX, CY, CWD, CHT, RAD); x.clip();
const sp = x.createRadialGradient(CX + 60, CY - 10, 0, CX + 60, CY - 10, 180);
sp.addColorStop(0, 'rgba(255,255,255,0.9)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(CX, CY, CWD, CHT);
x.fillStyle = 'rgba(22,21,27,0.025)'; x.fillRect(CX, CY, CWD, HEAD);
x.fillStyle = PAL.line; x.fillRect(CX, CY + HEAD, CWD, 1);
for (let i = 1; i < 3; i++) x.fillRect(CX + 16, ROW0 + ROWH * (i - 0.5), CWD - 32, 1);
x.restore();
const hl = x.createLinearGradient(CX, CY, CX + CWD * 0.5, CY + CHT);
hl.addColorStop(0, 'rgba(255,255,255,1)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
x.strokeStyle = hl; x.lineWidth = 1; rr(x, CX + 0.5, CY + 0.5, CWD - 1, CHT - 1, RAD - 0.5); x.stroke();
x.strokeStyle = PAL.line; rr(x, CX, CY, CWD, CHT, RAD); x.stroke();
x.textBaseline = 'middle'; x.textAlign = 'left';
x.font = '600 12px ' + SANS; x.fillStyle = PAL.ink; x.fillText('发布前检查', CX + 18, CY + HEAD / 2 + 0.5);
x.font = '11px ' + SANS; x.fillStyle = PAL.ink3; x.fillText('智能体 Atlas · v2.4.0', CX + 86, CY + HEAD / 2 + 0.5);
x.textAlign = 'right'; x.fillText('3 项任务', CX + CWD - 64, CY + HEAD / 2 + 0.5);
ROWS.forEach((r, i) => {
const y = ROW0 + ROWH * i;
x.textAlign = 'left';
x.font = '600 13px ' + SANS; x.fillStyle = PAL.ink; x.fillText(r.name, IX + DR + 13, y - 6);
x.font = '10px ' + MONO; x.fillStyle = PAL.ink3; x.fillText(r.meta, IX + DR + 13, y + 9);
});
});
return BG;
}
const DP = 8, DS = (DR + DP) * 2;
let DISC = null, GLOSS = null;
function disc() {
if (DISC) return DISC;
DISC = mk(DS, DS, x => {
const c = DR + DP;
x.save(); x.shadowColor = 'rgba(' + PAL.shadow + ',0.22)'; x.shadowBlur = 6 * S; x.shadowOffsetY = 2.5 * S;
x.fillStyle = '#d9d5ce'; x.beginPath(); x.arc(c, c + 0.8, DR, 0, TAU); x.fill(); x.restore();
const gr = x.createLinearGradient(0, c - DR, 0, c + DR);
gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ebe8f0');
x.fillStyle = gr; x.beginPath(); x.arc(c, c, DR, 0, TAU); x.fill();
const gg = x.createLinearGradient(0, c - RR, 0, c + RR);
gg.addColorStop(0, 'rgba(60,50,90,0.13)'); gg.addColorStop(1, 'rgba(255,255,255,0.7)');
x.strokeStyle = gg; x.lineWidth = RW + 1.6; x.beginPath(); x.arc(c, c, RR, 0, TAU); x.stroke();
const hl = x.createLinearGradient(c - DR, c - DR, c + DR, c + DR);
hl.addColorStop(0, 'rgba(255,255,255,1)'); hl.addColorStop(0.5, 'rgba(255,255,255,0)');
hl.addColorStop(0.75, 'rgba(70,60,100,0)'); hl.addColorStop(1, 'rgba(70,60,100,0.22)');
x.strokeStyle = hl; x.lineWidth = 1.1; x.beginPath(); x.arc(c, c, DR - 0.55, 0, TAU); x.stroke();
});
GLOSS = mk(DS, DS, x => {
const c = DR + DP;
const sp = x.createRadialGradient(c - 4, c - 6, 0, c - 4, c - 6, DR * 0.95);
sp.addColorStop(0, 'rgba(255,255,255,0.55)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.beginPath(); x.arc(c, c, DR - 1, 0, TAU); x.fill();
});
return DISC;
}
const STOP = 0.15;
function tau(r, t) {
if (!r.fail || t <= r.fail) return t;
const x = seg(t, r.fail, r.fail + STOP);
return r.fail + STOP * (x - x * x / 2);
}
function rot(tt) {
if (tt <= 0) return -Math.PI / 2;
if (tt < GATHER) return -Math.PI / 2 + OMEGA * tt * tt / (2 * GATHER);
return -Math.PI / 2 + OMEGA * (tt - GATHER / 2);
}
function dashes(k, f, lenK, c, col) {
if (lenK <= 0.01) return;
k.strokeStyle = col; k.lineWidth = RW; k.lineCap = 'round';
const half = TAU / N * f * lenK / 2;
for (let i = 0; i < N; i++) {
const a = c + ((i + 0.5) / N * TAU - Math.PI) * f;
k.beginPath(); k.arc(0, 0, RR, a - half, a + half); k.stroke();
}
}
function icon(k, r, cy, t, R) {
const IDLE_LEN = 0.42;
const ok = !r.fail, tEnd = ok ? r.spin : r.fail + STOP;
let dx = 0;
if (!ok) { const s = seg(t, tEnd + 0.6, tEnd + 1.0); if (s > 0 && s < 1) dx = Math.sin(s * TAU * 3) * 2.6 * (1 - s); }
const fillT = seg(t, tEnd + (ok ? 0.08 : 0.45), tEnd + (ok ? 0.36 : 0.75));
const pop = 1 + 0.07 * Math.sin(Math.PI * clamp(fillT * 1.4)) * (1 - R);
k.save(); k.translate(IX + dx, cy); k.scale(pop, pop);
const resCol = ok ? PAL.mint : PAL.danger;
const fa = easeOut(fillT) * (1 - R);
if (fa > 0) {
const gl = k.createRadialGradient(0, 3, 0, 0, 3, DR + 8);
gl.addColorStop(0, rgb(resCol, 0.35 * fa)); gl.addColorStop(1, rgb(resCol, 0));
k.fillStyle = gl; k.fillRect(-DR - 9, -DR - 6, DS + 2, DS + 2);
}
k.drawImage(disc(), -DR - DP, -DR - DP, DS, DS);
if (t < 0 || R >= 1) {
dashes(k, 1, IDLE_LEN, -Math.PI / 2, rgb(PAL.idle));
} else {
const sa = 1 - R;
const tt = tau(r, t);
const c = rot(tt);
if (t < GATHER) {
const e = ease(t / GATHER);
dashes(k, lerp(1, L0, e), lerp(IDLE_LEN, 1, e), c, rgb(mixC(PAL.idle, PAL.acc, e), sa));
} else {
let L = L0 + (1 - L0) * ease(seg(tt, GATHER, r.spin));
let col = PAL.acc, rad = RR;
if (!ok) {
col = mixC(PAL.acc, PAL.danger, ease(seg(t, tEnd, tEnd + 0.25)));
const m = ease(seg(t, tEnd + 0.25, tEnd + 0.6));
L *= 1 - m; rad = RR * (1 - 0.75 * m);
}
if (L > 0.004) {
k.strokeStyle = rgb(col, sa); k.lineWidth = RW; k.lineCap = 'round';
k.beginPath(); k.arc(0, 0, rad, c - L * Math.PI, c + L * Math.PI); k.stroke();
}
}
if (fa > 0) {
const fr = (DR - 0.6) * easeOut(fillT) * (1 - ease(R));
const fg = k.createLinearGradient(0, -fr, 0, fr);
fg.addColorStop(0, rgb(mixC(resCol, [255, 255, 255], 0.22))); fg.addColorStop(1, rgb(mixC(resCol, [0, 0, 0], 0.12)));
k.fillStyle = fg; k.beginPath(); k.arc(0, 0, fr, 0, TAU); k.fill();
k.globalAlpha = fa; k.drawImage(GLOSS, -DR - DP, -DR - DP, DS, DS); k.globalAlpha = 1;
}
glyph(k, ok, t - tEnd, sa);
if (R > 0) dashes(k, 1, IDLE_LEN * ease(R), -Math.PI / 2, rgb(PAL.idle, ease(R)));
}
k.restore();
}
function partial(k, pts, p) {
let tot = 0; const ls = [];
for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(l); tot += l; }
let rem = tot * p; k.beginPath(); k.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length && rem > 0; i++) {
const f = Math.min(1, rem / ls[i - 1]); rem -= ls[i - 1];
k.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
}
k.stroke();
}
const CHECK = [[-4.6, 0.4], [-1.5, 3.5], [4.9, -3.3]];
const X1 = [[-3.6, -3.6], [3.6, 3.6]], X2 = [[3.6, -3.6], [-3.6, 3.6]];
function glyph(k, ok, dt, a) {
const ps = ok ? [ease(seg(dt, 0.22, 0.5))] : [ease(seg(dt, 0.55, 0.72)), ease(seg(dt, 0.66, 0.83))];
if (ps[0] <= 0 || a <= 0) return;
k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = 2.3;
const lines = ok ? [CHECK] : [X1, X2];
for (let pass = 0; pass < 2; pass++) {
k.save();
if (pass === 0) { k.translate(0, 0.9); k.strokeStyle = 'rgba(0,0,0,' + 0.16 * a + ')'; }
else k.strokeStyle = 'rgba(255,255,255,' + a + ')';
lines.forEach((pts, i) => { if (ps[i] > 0) partial(k, pts, ps[i]); });
k.restore();
}
}
const fn = (k, w, h, u) => {
u = ((u % CYC) + CYC) % CYC;
k.drawImage(bg(), 0, 0, W, H);
let done = 0;
ROWS.forEach((r, i) => {
const cy = ROW0 + ROWH * i, t = u - r.s;
const R = ease(seg(u, RESET0 + 0.08 * i, RESET0 + 0.08 * i + 0.35));
const ok = !r.fail, tEnd = ok ? r.spin : r.fail + STOP;
const on = seg(t, 0, 0.25) * (1 - R), toRes = ease(seg(t, tEnd, tEnd + 0.4));
if (on > 0) {
const bc = mixC(PAL.acc, ok ? PAL.mint : PAL.danger, toRes);
const bl = CX + 8, bt = cy - ROWH / 2 + 3, bw = CWD - 16, bh = ROWH - 6;
k.fillStyle = rgb(bc, lerp(0.11, 0.08, toRes) * on); rr(k, bl, bt, bw, bh, 9); k.fill();
const pp = clamp(tau(r, t) / r.spin) * (1 - toRes);
if (pp > 0.01) { k.fillStyle = rgb(PAL.acc, 0.5 * on); rr(k, bl + 6, bt + bh - 3, (bw - 12) * pp, 2, 1); k.fill(); }
}
icon(k, r, cy, t, R);
const st = t < 0 ? 0 : t < tEnd ? 1 : 2;
const words = ['等待中', '执行中', ok ? '已完成' : '失败'];
const cols = [PAL.ink3, rgb(PAL.acc), ok ? rgb(PAL.mint) : rgb(PAL.danger)];
const sec = st === 0 ? '—' : (r.sec * clamp(t / tEnd)).toFixed(1) + 's';
const sw = st === 0 ? 1 : seg(t, st === 1 ? 0 : tEnd, (st === 1 ? 0 : tEnd) + 0.2);
k.textBaseline = 'middle'; k.textAlign = 'right';
const tx = CX + CWD - 18, wx = tx - 52;
const drawState = (s, a, oy) => {
if (a <= 0.01) return;
k.globalAlpha = a;
k.font = '600 11px ' + SANS; k.fillStyle = cols[s]; k.fillText(words[s], wx, cy + oy);
k.font = '11px ' + MONO; k.fillStyle = s === 0 ? PAL.ink3 : PAL.ink2;
k.fillText(s === 0 ? '—' : sec, tx, cy + oy);
k.globalAlpha = 1;
};
if (R > 0) { drawState(st, 1 - R, -5 * R); drawState(0, R, 5 * (1 - R)); }
else { if (st > 0 && sw < 1) drawState(st - 1, 1 - sw, -5 * sw); drawState(st, sw, 5 * (1 - sw)); }
if (ok && st === 2) done += 1 - R;
});
const bx = CX + CWD - 56, by = CY + HEAD / 2 - 2;
k.fillStyle = 'rgba(22,21,27,0.08)'; rr(k, bx, by, 40, 4, 2); k.fill();
const pw = 40 * done / ROWS.length;
if (pw > 0.5) { k.fillStyle = rgb(PAL.mint); rr(k, bx, by, Math.max(4, pw), 4, 2); k.fill(); }
};
return fn;
})();
CELLS[63] = (function () {
const W = 539, H = 208, CYC = 6.4;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const S = 3;
const PAL = {
bgTop: '#f7f5f1', bgBot: '#e7e3ec', vig: '38,30,70', glow: '122,104,242',
cardHi: '#ffffff', cardLo: '#f4f2f9', thick: '#d6d0e3', border: 'rgba(40,32,80,0.11)',
ink: '#16151b', ink2: '#57535f', ink3: '#8e8a97', line: 'rgba(22,21,27,0.08)',
acc: '#6a57f2', acc2: '#2f8fe0', shine: '#cfc6ff', shadow: '40,30,80'
};
const CX = 136, CWD = 300, R = 14, MIDY = 104;
const H0 = 44, ROW = 22, ANS = 30;
const AVX = 114;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (u, a, b) => clamp((u - a) / (b - a));
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const rgba = (c, a) => `rgba(${c},${a})`;
const TAU = Math.PI * 2;
function rr(x, px, py, w, h, r) {
r = Math.min(r, w / 2, h / 2);
x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
}
let BG = null;
function bg() {
if (BG) return BG;
const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
const x = c.getContext('2d'); x.scale(S, S);
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const gl = x.createRadialGradient(W * 0.52, MIDY, 0, W * 0.52, MIDY, 230);
gl.addColorStop(0, rgba(PAL.glow, 0.10)); gl.addColorStop(1, rgba(PAL.glow, 0));
x.fillStyle = gl; x.fillRect(0, 0, W, H);
x.fillStyle = 'rgba(60,50,110,0.07)';
for (let yy = 12; yy < H; yy += 16) for (let xx = 12; xx < W; xx += 16) x.fillRect(xx, yy, 1, 1);
const vg = x.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, W * 0.62);
vg.addColorStop(0, rgba(PAL.vig, 0)); vg.addColorStop(1, rgba(PAL.vig, 0.16));
x.fillStyle = vg; x.fillRect(0, 0, W, H);
BG = c; return c;
}
function card(k, y, h) {
const x = CX, w = CWD;
const cs = k.createRadialGradient(x + w / 2, y + h + 3, 0, x + w / 2, y + h + 3, w * 0.5);
cs.addColorStop(0, rgba(PAL.shadow, 0.16)); cs.addColorStop(1, rgba(PAL.shadow, 0));
k.save(); k.translate(0, y + h + 3); k.scale(1, 0.06); k.translate(0, -(y + h + 3));
k.fillStyle = cs; k.fillRect(x - 20, y + h + 3 - w * 0.5, w + 40, w); k.restore();
k.save(); k.shadowColor = rgba(PAL.shadow, 0.17); k.shadowBlur = 22; k.shadowOffsetY = 9;
rr(k, x + 1, y + 2.4, w, h, R); k.fillStyle = PAL.thick; k.fill(); k.restore();
const gr = k.createLinearGradient(0, y, 0, y + h);
gr.addColorStop(0, PAL.cardHi); gr.addColorStop(1, PAL.cardLo);
rr(k, x, y, w, h, R); k.fillStyle = gr; k.fill();
k.save(); rr(k, x, y, w, h, R); k.clip();
const sp = k.createRadialGradient(x + w * 0.18, y - 10, 0, x + w * 0.18, y - 10, w * 0.6);
sp.addColorStop(0, 'rgba(255,255,255,0.9)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sp; k.fillRect(x, y, w, h); k.restore();
rr(k, x + 0.5, y + 0.5, w - 1, h - 1, R); k.strokeStyle = PAL.border; k.lineWidth = 1; k.stroke();
const hl = k.createLinearGradient(x, y, x + w * 0.5, y + h);
hl.addColorStop(0, 'rgba(255,255,255,1)'); hl.addColorStop(0.45, 'rgba(255,255,255,0.25)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
rr(k, x + 1.2, y + 1.2, w - 2.4, h - 2.4, R - 1); k.strokeStyle = hl; k.lineWidth = 1.2; k.stroke();
}
const STEPS = [
'读取 checkout.ts 里的 applyCoupon()',
'折扣先取整再乘数量，误差累积 0.03 元',
'对照 order_test.py 第 42 行期望 ¥128.97',
'改为汇总后统一取整，保留两位小数'
];
const ANSWER = '原因是 applyCoupon() 先取整，已修复：';
const T = {
think0: 0.2, think1: 3.4,
step0: 0.45, stepGap: 0.7,
stepIn: 0.35, shine: 0.85,
title: 3.4, titleD: 0.28,
fold0: 3.62, fold1: 4.36,
ans0: 4.12, ans1: 4.6,
rst0: 5.6, rst1: 6.1
};
const DONE = 4.8;
const RATE = DONE / (T.think1 - T.think0);
const N = STEPS.length;
const PADB = 8;
const HMAX = H0 + N * ROW + PADB;
const HANS = H0 + ANS;
const TOP = (H - HMAX) / 2;
const DRIFT = 0.4;
const stepT = i => T.step0 + i * T.stepGap;
const stepK = (u, i) => easeOut(seg(u, stepT(i), stepT(i) + T.stepIn));
function cardH(u) {
let hs = H0;
for (let i = 0; i < N; i++) hs += ROW * stepK(u, i);
hs += PADB * stepK(u, 0);
const f = ease(seg(u, T.fold0, T.fold1));
const r = ease(seg(u, T.rst0, T.rst1));
return lerp(lerp(hs, HANS, f), H0, r);
}
function star(k, x, y, r) {
k.beginPath();
for (let i = 0; i < 4; i++) {
const a = i * Math.PI / 2 - Math.PI / 2, b = a + Math.PI / 4;
k.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
k.lineTo(x + Math.cos(b) * r * 0.32, y + Math.sin(b) * r * 0.32);
}
k.closePath();
}
function avatar(k, y, think, u) {
const x = AVX, r = 11;
k.save(); k.shadowColor = rgba(PAL.glow, 0.35); k.shadowBlur = 8; k.shadowOffsetY = 3;
const gr = k.createLinearGradient(x - r, y - r, x + r, y + r);
gr.addColorStop(0, '#8a76ff'); gr.addColorStop(1, PAL.acc2);
k.beginPath(); k.arc(x, y, r, 0, TAU); k.fillStyle = gr; k.fill(); k.restore();
const hi = k.createLinearGradient(0, y - r, 0, y);
hi.addColorStop(0, 'rgba(255,255,255,0.45)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
k.beginPath(); k.ellipse(x, y - r * 0.45, r * 0.72, r * 0.48, 0, 0, TAU); k.fillStyle = hi; k.fill();
star(k, x, y, 6.2); k.fillStyle = '#fff'; k.fill();
if (think > 0.01) {
const a0 = u * TAU * (5 / CYC);
k.strokeStyle = rgba(PAL.glow, 0.85 * think); k.lineWidth = 1.6; k.lineCap = 'round';
k.beginPath(); k.arc(x, y, r + 3.5, a0, a0 + 1.9); k.stroke();
k.strokeStyle = rgba(PAL.glow, 0.14 * think);
k.beginPath(); k.arc(x, y, r + 3.5, 0, TAU); k.stroke();
}
}
function header(k, cy, u, done, fold) {
const y = cy + 23, x = CX + 18;
k.textBaseline = 'middle'; k.textAlign = 'left';
const secs = u < T.rst0 ? clamp((u - T.think0) * RATE, 0, DONE) : 0;
if (done < 1) {
k.globalAlpha = 1 - done;
const yy = y - 5 * done;
k.font = '600 12.5px ' + SANS; k.fillStyle = PAL.ink;
k.fillText('正在思考', x, yy);
let xx = x + k.measureText('正在思考').width;
k.font = '12.5px ' + SANS; k.fillStyle = PAL.ink3;
k.fillText(' · ', xx, yy); xx += k.measureText(' · ').width;
k.fillStyle = PAL.acc; k.textAlign = 'right';
k.fillText(secs.toFixed(1), xx + 20, yy); k.textAlign = 'left';
k.fillText('s', xx + 21, yy);
}
if (done > 0) {
k.globalAlpha = done;
k.font = '600 12.5px ' + SANS; k.fillStyle = PAL.ink2;
k.fillText('已思考 ' + DONE.toFixed(1) + ' 秒', x, y + 5 * (1 - done));
const ax = CX + CWD - 24, rot = -Math.PI / 2 * ease(fold);
k.fillStyle = rgba('106,87,242', 0.08); rr(k, ax - 10, y - 10, 20, 20, 6); k.fill();
k.save(); k.translate(ax, y); k.rotate(rot);
k.strokeStyle = PAL.ink2; k.lineWidth = 1.6; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(-4, -2); k.lineTo(0, 2.2); k.lineTo(4, -2); k.stroke();
k.restore();
}
k.globalAlpha = 1;
}
const DOTX = CX + 24, TXX = CX + 36, ROW0 = H0 + ROW / 2 - 4;
function steps(k, cy, ch, u) {
const fold = u >= T.fold0;
k.save(); rr(k, CX, cy, CWD, ch, R); k.clip();
k.font = '12px ' + SANS; k.textBaseline = 'middle'; k.textAlign = 'left';
const shown = stepK(u, 0);
let last = 0; for (let i = 0; i < N; i++) last += stepK(u, i);
const gA = shown * (1 - ease(seg(u, T.fold0, T.fold0 + 0.3)));
if (gA > 0 && last > 1) {
k.strokeStyle = rgba('106,87,242', 0.16 * gA); k.lineWidth = 1;
k.beginPath(); k.moveTo(DOTX, cy + ROW0); k.lineTo(DOTX, cy + ROW0 + (last - 1) * ROW); k.stroke();
}
for (let i = 0; i < N; i++) {
const a = stepK(u, i); if (a <= 0) continue;
const d = fold ? (N - 1 - i) * 0.06 : 0;
const f = fold ? ease(seg(u, T.fold0 + d, T.fold0 + d + 0.5)) : 0;
const alpha = a * (1 - seg(f, 0.35, 1));
if (alpha <= 0.002) continue;
const y = cy + lerp(ROW0 + i * ROW + 6 * (1 - a), ROW0, f);
k.save(); k.globalAlpha = alpha;
k.translate(0, y); k.scale(1, lerp(1, 0.55, f));
const isCur = !fold && u < T.think1 && (i === N - 1 || u < stepT(i + 1));
if (isCur) {
const p = ((u - stepT(i)) / 0.7) % 1;
k.fillStyle = rgba('106,87,242', 0.25 * (1 - p));
k.beginPath(); k.arc(DOTX, 0, 2.6 + 4 * p, 0, TAU); k.fill();
}
k.fillStyle = isCur ? PAL.acc : '#b4aec4';
k.beginPath(); k.arc(DOTX, 0, 2.6, 0, TAU); k.fill();
const tw = k.measureText(STEPS[i]).width;
const sp = seg(u, stepT(i) + 0.1, stepT(i) + 0.1 + T.shine);
if (sp > 0 && sp < 1) {
const c = lerp(-0.3, 1.3, sp);
const gr = k.createLinearGradient(TXX + (c - 0.18) * tw, 0, TXX + (c + 0.18) * tw, 0);
const base = 'rgba(87,83,95,' + (0.45 + 0.55 * sp).toFixed(3) + ')';
gr.addColorStop(0, base); gr.addColorStop(0.5, '#7c66ff'); gr.addColorStop(1, base);
k.fillStyle = gr;
} else k.fillStyle = sp >= 1 ? PAL.ink2 : 'rgba(87,83,95,0.45)';
k.fillText(STEPS[i], TXX, 0);
k.restore();
}
k.restore();
}
function answer(k, cy, u) {
const a = ease(seg(u, T.ans0, T.ans1)) * (1 - ease(seg(u, T.rst0, T.rst0 + 0.3)));
if (a <= 0) return;
k.globalAlpha = a; k.font = '12.5px ' + SANS; k.fillStyle = PAL.ink;
k.textBaseline = 'middle'; k.textAlign = 'left';
k.fillText(ANSWER, CX + 18, cy + H0 + ANS / 2 - 6 + 4 * (1 - a));
k.globalAlpha = 1;
}
const fn = (k, w, h, u) => {
k.drawImage(bg(), 0, 0, W, H);
const ch = cardH(u), cy = TOP + (HMAX - ch) * DRIFT;
const done = ease(seg(u, T.title, T.title + T.titleD)) * (1 - ease(seg(u, T.rst0, T.rst0 + T.titleD)));
const fold = seg(u, T.fold0, T.fold1);
card(k, cy, ch);
const sepA = clamp((ch - H0) / 12);
if (sepA > 0) {
k.fillStyle = rgba('40,32,80', 0.07 * sepA); k.fillRect(CX + 16, cy + H0 - 5, CWD - 32, 1);
k.fillStyle = rgba('255,255,255', 0.9 * sepA); k.fillRect(CX + 16, cy + H0 - 4, CWD - 32, 1);
}
avatar(k, cy + 23, 1 - done, u);
header(k, cy, u, done, fold);
steps(k, cy, ch, u);
answer(k, cy, u);
};
return fn;
})();
CELLS[64] = (function () {
const W = 539, H = 208, CYC = 6.4;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const S = 3;
const PAL = {
bgTop: '#f6f4f0', bgBot: '#e7e2da', vignette: '52,40,70',
surface: '#ffffff', surface2: '#eeebe5', line: 'rgba(22,21,27,.09)',
ink: '#16151b', ink2: '#57535f', ink3: '#8e8a97',
acc: '#6a57f2', accHi: '#8a78ff', accDeep: '#4f3fd6', mint: '#119c72', shadow: '40,30,80',
skyTop: '#28305f', skyMid: '#a5577e', skyLow: '#f29a5c', sun: '#ffe2a8',
seaTop: '#46466f', seaBot: '#191d3b', rock: '#14162a', tower: '#f4efe6', stripe: '#d9483b', lamp: '#ffd36b'
};
const BX = 30, BY = 56, BW = 200, BH = 86;
const CX = 262, CY = 18, CWD = 240, CHT = 148;
const IX = CX + 6, IY = CY + 6, IW = 228, IH = 136;
const IR = 8;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => clamp((u - a) / (b - a));
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hs = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const rgba = (c, a) => `rgba(${c},${a})`;
function rr(x, px, py, w, h, r) {
r = Math.min(r, w / 2, h / 2);
x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
}
function txt(x, s, px, py, font, col, align) {
x.font = font; x.fillStyle = col; x.textAlign = align || 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, px, py);
}
function mk(w, h, draw, scale) {
const sc = scale || S, c = document.createElement('canvas');
c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc);
const x = c.getContext('2d'); x.scale(sc, sc); draw(x); return c;
}
function drawBg(x) {
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const v = x.createRadialGradient(W * 0.5, H * 0.42, 60, W * 0.5, H * 0.5, W * 0.62);
v.addColorStop(0, rgba(PAL.vignette, 0)); v.addColorStop(1, rgba(PAL.vignette, 0.13));
x.fillStyle = v; x.fillRect(0, 0, W, H);
}
const BP = 14;
function bubblePath(x) {
const r = 16;
x.beginPath();
x.moveTo(r, 0); x.lineTo(BW - r, 0); x.arcTo(BW, 0, BW, r, r);
x.lineTo(BW, BH - 16); x.quadraticCurveTo(BW + 2, BH - 4, BW + 10, BH);
x.quadraticCurveTo(BW - 6, BH + 1, BW - 14, BH);
x.lineTo(r, BH); x.arcTo(0, BH, 0, BH - r, r); x.lineTo(0, r); x.arcTo(0, 0, r, 0, r);
x.closePath();
}
function drawBubble(x) {
x.translate(BP, BP);
x.save(); x.shadowColor = rgba(PAL.shadow, 0.28); x.shadowBlur = 14; x.shadowOffsetY = 5;
x.translate(0, 2); bubblePath(x); x.fillStyle = PAL.accDeep; x.fill(); x.restore();
const gr = x.createLinearGradient(0, 0, 0, BH);
gr.addColorStop(0, PAL.accHi); gr.addColorStop(1, PAL.acc);
bubblePath(x); x.fillStyle = gr; x.fill();
x.save(); bubblePath(x); x.clip();
const sp = x.createRadialGradient(BW * 0.22, -10, 0, BW * 0.22, -10, BW * 0.6);
sp.addColorStop(0, 'rgba(255,255,255,0.32)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(0, 0, BW, BH);
x.restore();
const hl = x.createLinearGradient(0, 0, BW * 0.5, BH);
hl.addColorStop(0, 'rgba(255,255,255,0.75)'); hl.addColorStop(0.6, 'rgba(255,255,255,0.08)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
bubblePath(x); x.strokeStyle = hl; x.lineWidth = 1; x.stroke();
txt(x, '黄昏海边的灯塔，', 16, 30, '600 16px ' + SANS, '#ffffff');
txt(x, '胶片质感', 16, 52, '600 16px ' + SANS, '#ffffff');
x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(16, 62, BW - 32, 1);
txt(x, '5:3 · 胶片 35mm · 种子 4127', 16, 77, '11px ' + SANS, 'rgba(255,255,255,0.78)');
}
function drawMeta(x) {
x.fillStyle = PAL.acc; x.beginPath(); x.arc(BX + 5, BY - 11, 4, 0, Math.PI * 2); x.fill();
txt(x, '你 · 09:41', BX + 14, BY - 7, '500 11px ' + SANS, PAL.ink2);
txt(x, '画境 v3 · 约 4 秒', BX + 2, BY + BH + 24, '11px ' + SANS, PAL.ink3);
}
const CP = 18;
function drawCard(x) {
x.translate(CP, CP);
x.save(); x.shadowColor = rgba(PAL.shadow, 0.22); x.shadowBlur = 18; x.shadowOffsetY = 7;
rr(x, 0, 2, CWD, CHT, 14); x.fillStyle = '#d9d4cc'; x.fill(); x.restore();
const gr = x.createLinearGradient(0, 0, 0, CHT);
gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#f7f5f1');
rr(x, 0, 0, CWD, CHT, 14); x.fillStyle = gr; x.fill();
const hl = x.createLinearGradient(0, 0, CWD * 0.4, CHT);
hl.addColorStop(0, 'rgba(255,255,255,1)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
rr(x, 0.5, 0.5, CWD - 1, CHT - 1, 14); x.strokeStyle = PAL.line; x.lineWidth = 1; x.stroke();
rr(x, 1, 1, CWD - 2, CHT - 2, 13); x.strokeStyle = hl; x.stroke();
}
function drawHolder(x) {
const gr = x.createLinearGradient(0, 0, 0, IH);
gr.addColorStop(0, '#efece6'); gr.addColorStop(1, '#e6e2db');
rr(x, 0, 0, IW, IH, IR); x.fillStyle = gr; x.fill();
x.strokeStyle = 'rgba(22,21,27,0.16)'; x.lineWidth = 1.6; x.lineJoin = 'round';
const ox = IW / 2 - 18, oy = IH / 2 - 13;
rr(x, ox, oy, 36, 26, 5); x.stroke();
x.beginPath(); x.moveTo(ox + 4, oy + 22); x.lineTo(ox + 14, oy + 11); x.lineTo(ox + 21, oy + 18);
x.lineTo(ox + 25, oy + 14); x.lineTo(ox + 32, oy + 22); x.stroke();
x.beginPath(); x.arc(ox + 27, oy + 7, 3, 0, Math.PI * 2); x.stroke();
}
const HZ = IH * 0.6;
const SUNX = IW * 0.3, SUNY = HZ - 9;
const LX = IW * 0.74, LTOP = 34;
const LAMP = { x: LX, y: LTOP + 13 };
const BEAM_A = Math.PI + 0.16, BEAM_SPREAD = 0.13, BEAM_LEN = 190;
function beam(x, ang, a) {
if (a <= 0) return;
const ex = LAMP.x + Math.cos(ang) * BEAM_LEN, ey = LAMP.y + Math.sin(ang) * BEAM_LEN;
const gr = x.createLinearGradient(LAMP.x, LAMP.y, ex, ey);
gr.addColorStop(0, 'rgba(255,230,160,' + a + ')'); gr.addColorStop(0.45, 'rgba(255,214,150,' + a * 0.35 + ')');
gr.addColorStop(1, 'rgba(255,214,150,0)');
x.fillStyle = gr; x.beginPath(); x.moveTo(LAMP.x, LAMP.y - 1.5);
x.lineTo(LAMP.x + Math.cos(ang - BEAM_SPREAD) * BEAM_LEN, LAMP.y + Math.sin(ang - BEAM_SPREAD) * BEAM_LEN);
x.lineTo(LAMP.x + Math.cos(ang + BEAM_SPREAD) * BEAM_LEN, LAMP.y + Math.sin(ang + BEAM_SPREAD) * BEAM_LEN);
x.lineTo(LAMP.x, LAMP.y + 1.5); x.closePath(); x.fill();
}
function drawIllus(x) {
rr(x, 0, 0, IW, IH, IR); x.clip();
const sky = x.createLinearGradient(0, 0, 0, HZ);
sky.addColorStop(0, PAL.skyTop); sky.addColorStop(0.55, PAL.skyMid); sky.addColorStop(1, PAL.skyLow);
x.fillStyle = sky; x.fillRect(0, 0, IW, HZ + 1);
const glow = x.createRadialGradient(SUNX, SUNY, 0, SUNX, SUNY, 90);
glow.addColorStop(0, 'rgba(255,214,150,0.75)'); glow.addColorStop(1, 'rgba(255,170,110,0)');
x.fillStyle = glow; x.fillRect(0, 0, IW, HZ);
x.fillStyle = PAL.sun; x.beginPath(); x.arc(SUNX, SUNY, 15, 0, Math.PI * 2); x.fill();
const clouds = [[40, 30, 46, 0.22], [120, 22, 58, 0.18], [70, 52, 70, 0.2], [176, 44, 40, 0.16]];
clouds.forEach(function (cl) {
x.fillStyle = 'rgba(255,196,170,' + cl[3] + ')';
x.beginPath(); x.ellipse(cl[0], cl[1], cl[2], 3.2, 0, 0, Math.PI * 2); x.fill();
});
const sea = x.createLinearGradient(0, HZ, 0, IH);
sea.addColorStop(0, PAL.seaTop); sea.addColorStop(1, PAL.seaBot);
x.fillStyle = sea; x.fillRect(0, HZ, IW, IH - HZ);
for (let i = 0; i < 26; i++) {
const t = i / 25, y = HZ + 3 + t * (IH - HZ - 8);
const half = 6 + t * 26, wob = (hs(i, 2) - 0.5) * half;
x.fillStyle = 'rgba(255,200,130,' + (0.75 - t * 0.55) + ')';
x.fillRect(SUNX + wob - (4 + hs(i, 3) * 10) / 2, y, 4 + hs(i, 3) * 10, 1.3);
}
x.fillStyle = 'rgba(255,220,180,0.5)'; x.fillRect(0, HZ, IW, 0.8);
beam(x, BEAM_A, 0.5);
x.fillStyle = PAL.rock; x.beginPath();
x.moveTo(LX - 46, IH); x.lineTo(LX - 38, HZ + 22); x.lineTo(LX - 22, HZ + 10); x.lineTo(LX - 6, HZ + 4);
x.lineTo(LX + 14, HZ + 6); x.lineTo(LX + 30, HZ + 16); x.lineTo(LX + 52, HZ + 30); x.lineTo(IW, HZ + 40); x.lineTo(IW, IH);
x.closePath(); x.fill();
x.strokeStyle = 'rgba(242,154,92,0.45)'; x.lineWidth = 1;
x.beginPath(); x.moveTo(LX - 38, HZ + 22); x.lineTo(LX - 22, HZ + 10); x.lineTo(LX - 6, HZ + 4); x.stroke();
const tb = HZ + 6, tt = LTOP + 22, bw = 11, tw = 7;
const body = x.createLinearGradient(LX - bw, 0, LX + bw, 0);
body.addColorStop(0, '#fffaf0'); body.addColorStop(0.55, PAL.tower); body.addColorStop(1, '#a9a0a8');
x.fillStyle = body; x.beginPath();
x.moveTo(LX - bw, tb); x.lineTo(LX - tw, tt); x.lineTo(LX + tw, tt); x.lineTo(LX + bw, tb); x.closePath(); x.fill();
x.save(); x.clip();
for (let i = 0; i < 2; i++) { x.fillStyle = PAL.stripe; x.fillRect(LX - bw, tt + 9 + i * 18, bw * 2, 8); }
x.fillStyle = 'rgba(20,16,40,0.28)'; x.fillRect(LX + 2, tt, bw, tb - tt);
x.restore();
x.fillStyle = PAL.rock; x.fillRect(LX - 10, tt - 2, 20, 3);
x.fillStyle = PAL.lamp; x.fillRect(LX - 5, LTOP + 8, 10, 11);
x.fillStyle = PAL.rock; x.fillRect(LX - 0.6, LTOP + 8, 1.2, 11);
x.fillStyle = PAL.stripe; x.beginPath(); x.moveTo(LX - 8, LTOP + 8); x.lineTo(LX, LTOP); x.lineTo(LX + 8, LTOP + 8); x.closePath(); x.fill();
const lg = x.createRadialGradient(LAMP.x, LAMP.y, 0, LAMP.x, LAMP.y, 22);
lg.addColorStop(0, 'rgba(255,226,140,0.7)'); lg.addColorStop(1, 'rgba(255,226,140,0)');
x.fillStyle = lg; x.fillRect(LX - 22, LAMP.y - 22, 44, 44);
for (let i = 0; i < 1400; i++) {
x.fillStyle = hs(i, 7) > 0.5 ? 'rgba(255,240,220,0.07)' : 'rgba(10,8,30,0.09)';
x.fillRect(hs(i, 5) * IW, hs(i, 6) * IH, 0.7, 0.7);
}
const vg = x.createRadialGradient(IW / 2, IH / 2, IH * 0.35, IW / 2, IH / 2, IW * 0.62);
vg.addColorStop(0, 'rgba(12,8,28,0)'); vg.addColorStop(1, 'rgba(12,8,28,0.38)');
x.fillStyle = vg; x.fillRect(0, 0, IW, IH);
}
const MOSAIC = [6, 12, 24, 48, 96];
const BLW = 20, BLH = Math.round(20 * IH / IW);
function buildMosaics(src) {
const out = [];
let cur = src, cw = src.width, ch = src.height;
const targets = MOSAIC.slice().reverse();
targets.forEach(function (nx) {
const ny = Math.max(2, Math.round(nx * IH / IW));
while (cw / 2 > nx) {
const nw = Math.max(nx, Math.round(cw / 2)), nh = Math.max(ny, Math.round(ch / 2));
const t = document.createElement('canvas'); t.width = nw; t.height = nh;
const tx = t.getContext('2d'); tx.imageSmoothingEnabled = true; tx.drawImage(cur, 0, 0, nw, nh);
cur = t; cw = nw; ch = nh;
}
const m = document.createElement('canvas'); m.width = nx; m.height = ny;
const mx = m.getContext('2d'); mx.imageSmoothingEnabled = true; mx.drawImage(cur, 0, 0, nx, ny);
out.unshift(m); cur = m; cw = nx; ch = ny;
});
return out;
}
let C = null;
function cache() {
if (C) return C;
const bg = mk(W, H, function (x) {
drawBg(x);
x.drawImage(mk(BW + BP * 2 + 12, BH + BP * 2, drawBubble), BX - BP, BY - BP, BW + BP * 2 + 12, BH + BP * 2);
drawMeta(x);
});
const illus = mk(IW, IH, drawIllus);
const blur = document.createElement('canvas'); blur.width = BLW; blur.height = BLH;
C = { bg: bg, card: mk(CWD + CP * 2, CHT + CP * 2, drawCard), illus: illus, holder: mk(IW, IH, drawHolder),
mosaics: buildMosaics(illus), blur: blur };
return C;
}
const T = {
start: 0.3, startEnd: 0.65,
color: 1.75,
lv: [1.75, 2.25, 2.7, 3.08, 3.42],
sharp: 3.76, sharpEnd: 3.98,
pop: 3.9, btn: 4.12, sweep: 4.2, sweepEnd: 5.5,
reset: 5.62, resetEnd: 6.08
};
const XF = 0.09;
const BLOBS = [
[0.2, 0.15, 0.55, '96,96,128', '40,48,95'],
[0.75, 0.2, 0.5, '120,104,130', '70,60,110'],
[0.5, 0.45, 0.5, '170,130,140', '165,87,126'],
[0.3, 0.58, 0.38, '220,180,150', '255,190,120'],
[0.62, 0.86, 0.6, '80,82,110', '35,36,70'],
[0.74, 0.5, 0.18, '200,190,180', '244,239,230']
];
function mixCol(a, b, t) {
const c0 = a.split(','), c1 = b.split(',');
return [0, 1, 2].map(function (j) { return Math.round(lerp(+c0[j], +c1[j], t)); }).join(',');
}
function drawBlobs(c, u, conv) {
const x = c.getContext('2d');
x.setTransform(1, 0, 0, 1, 0, 0);
x.fillStyle = 'rgb(' + mixCol(BLOBS[2][3], BLOBS[2][4], conv) + ')'; x.fillRect(0, 0, BLW, BLH);
BLOBS.forEach(function (b, i) {
const ph = hs(i, 11) * 6.28, sp = 0.7 + hs(i, 12) * 0.6;
const drift = (1 - conv * 0.75) * 0.16;
const px = (b[0] + Math.sin(u * sp + ph) * drift) * BLW;
const py = (b[1] + Math.cos(u * sp * 0.8 + ph) * drift) * BLH;
const r = b[2] * BLW * (0.9 + 0.1 * Math.sin(u * 1.3 + ph));
const col = mixCol(b[3], b[4], conv);
const gr = x.createRadialGradient(px, py, 0, px, py, r);
gr.addColorStop(0, 'rgba(' + col + ',0.95)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
x.fillStyle = gr; x.fillRect(0, 0, BLW, BLH);
});
}
const genA = u => seg(u, T.start, T.startEnd) * (1 - ease(seg(u, T.reset, T.resetEnd)));
function drawImage(k, u, c) {
k.save(); rr(k, IX, IY, IW, IH, IR); k.clip();
k.drawImage(c.holder, IX, IY, IW, IH);
const a = genA(u);
if (a > 0) {
k.globalAlpha = a;
const starts = [0].concat(T.lv, [T.sharp]);
let ci = 0;
for (let i = 1; i < starts.length; i++) if (u >= starts[i]) ci = i;
const layer = (i, al) => {
if (al <= 0) return;
k.globalAlpha = a * al;
if (i === 0) {
drawBlobs(c.blur, u, ease(seg(u, 0.9, T.color)));
k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high';
k.drawImage(c.blur, IX, IY, IW, IH);
} else if (i <= MOSAIC.length) {
k.imageSmoothingEnabled = false;
k.drawImage(c.mosaics[i - 1], IX, IY, IW, IH);
k.imageSmoothingEnabled = true;
} else k.drawImage(c.illus, IX, IY, IW, IH);
};
const xf = ci === 1 ? 0.28 : (ci === starts.length - 1 ? T.sharpEnd - T.sharp : XF);
const t = seg(u, starts[ci], starts[ci] + xf);
if (ci > 0 && t < 1) layer(ci - 1, 1);
layer(ci, ci > 0 ? t : 1);
const sw = seg(u, T.sweep, T.sweepEnd);
if (sw > 0 && sw < 1) {
const env = Math.sin(sw * Math.PI);
k.globalAlpha = a; k.globalCompositeOperation = 'lighter';
k.save(); k.translate(IX, IY); beam(k, BEAM_A + 0.2 * Math.sin(sw * Math.PI * 2), 0.32 * env); k.restore();
k.globalCompositeOperation = 'source-over';
}
const g = seg(u, T.startEnd, T.sharpEnd);
if (g > 0 && g < 1) {
const p = ((u - T.startEnd) / 1.1) % 1, bx = IX - 60 + p * (IW + 120);
const sh = k.createLinearGradient(bx - 40, 0, bx + 40, 0);
sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
k.globalAlpha = a * Math.sin(g * Math.PI); k.fillStyle = sh; k.fillRect(IX, IY, IW, IH);
}
}
k.globalAlpha = 1; k.restore();
rr(k, IX + 0.5, IY + 0.5, IW - 1, IH - 1, IR); k.strokeStyle = 'rgba(22,21,27,0.08)'; k.lineWidth = 1; k.stroke();
}
const STAGES = [
{ name: '构图', t0: T.startEnd, t1: T.color, p0: 0, p1: 24 },
{ name: '上色', t0: T.color, t1: T.lv[2], p0: 24, p1: 52 },
{ name: '细化', t0: T.lv[2], t1: T.sharp, p0: 52, p1: 97 },
{ name: '完成', t0: T.sharp, t1: T.pop, p0: 97, p1: 100 }
];
const pctAt = u => {
if (u < T.startEnd) return 0;
for (let i = 0; i < STAGES.length; i++) {
const s = STAGES[i];
if (u < s.t1) return lerp(s.p0, s.p1, easeOut(seg(u, s.t0, s.t1)));
}
return 100;
};
const stageAt = u => {
if (u < T.start) return -1;
for (let i = 0; i < STAGES.length; i++) if (u < STAGES[i].t1) return i;
return STAGES.length - 1;
};
const RY = CY + CHT + 12;
function drawStatus(k, u) {
const back = ease(seg(u, T.reset, T.resetEnd));
const pct = pctAt(u) * (1 - back), cur = back > 0.5 ? -1 : stageAt(u);
k.fillStyle = 'rgba(22,21,27,0.08)'; rr(k, CX, RY, CWD, 4, 2); k.fill();
if (pct > 0.2) {
const done = u >= T.pop && back < 0.5;
const gr = k.createLinearGradient(CX, 0, CX + CWD, 0);
gr.addColorStop(0, done ? PAL.mint : PAL.accHi); gr.addColorStop(1, done ? '#1fb89a' : PAL.acc);
k.fillStyle = gr; rr(k, CX, RY, Math.max(4, CWD * pct / 100), 4, 2); k.fill();
}
k.font = '500 11.5px ' + SANS; k.textBaseline = 'alphabetic'; k.textAlign = 'left';
let x = CX;
STAGES.forEach(function (s, i) {
const on = i === cur, past = cur > i;
k.fillStyle = on ? (i === 3 ? PAL.mint : PAL.acc) : past ? PAL.ink2 : PAL.ink3;
k.font = (on ? '600' : '500') + ' 11.5px ' + SANS;
k.fillText(s.name, x, RY + 21);
x += k.measureText(s.name).width + 6;
if (i < STAGES.length - 1) { k.fillStyle = PAL.ink3; k.font = '500 11.5px ' + SANS; k.fillText('›', x, RY + 21); x += 12; }
});
k.font = '600 12px ' + SANS; k.textAlign = 'right'; k.fillStyle = cur === 3 ? PAL.mint : PAL.ink;
k.fillText(Math.floor(pct) + '%', CX + CWD, RY + 21);
}
function drawDownload(k, u) {
const t = seg(u, T.btn, T.btn + 0.4), out = ease(seg(u, T.reset - 0.1, T.reset + 0.2));
const s = backOut(t) * (1 - out);
if (s <= 0.01) return;
const bx = IX + IW - 20, by = IY + IH - 20;
k.save(); k.translate(bx, by); k.scale(s, s);
k.shadowColor = 'rgba(10,8,30,0.35)'; k.shadowBlur = 8; k.shadowOffsetY = 2;
k.fillStyle = 'rgba(255,255,255,0.94)'; k.beginPath(); k.arc(0, 0, 12, 0, Math.PI * 2); k.fill();
k.shadowColor = 'rgba(0,0,0,0)';
k.strokeStyle = PAL.ink; k.lineWidth = 1.7; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(0, -5.5); k.lineTo(0, 3); k.moveTo(-3.8, -0.6); k.lineTo(0, 3.2); k.lineTo(3.8, -0.6);
k.moveTo(-5, 6); k.lineTo(5, 6); k.stroke();
k.restore();
}
const fn = (k, w, h, u) => {
u = ((u % CYC) + CYC) % CYC;
const c = cache();
k.imageSmoothingEnabled = true;
k.drawImage(c.bg, 0, 0, W, H);
const pt = seg(u, T.pop, T.pop + 0.6);
const s = 1 + 0.035 * Math.sin(pt * Math.PI * 2.4) * Math.exp(-3.2 * pt) * (1 - pt);
k.save();
k.translate(CX + CWD / 2, CY + CHT / 2); k.scale(s, s); k.translate(-CX - CWD / 2, -CY - CHT / 2);
k.drawImage(c.card, CX - CP, CY - CP, CWD + CP * 2, CHT + CP * 2);
drawImage(k, u, c);
drawDownload(k, u);
k.restore();
drawStatus(k, u);
};
return fn;
})();
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
