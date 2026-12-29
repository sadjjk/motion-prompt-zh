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
CELLS[65] = (function () {
const W = 539, H = 208, CYC = 6.4;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const MONO = '"SF Mono", Menlo, Consolas, monospace';
const S = 3;
const PAL = {
bgTop: [248, 246, 242], bgBot: [232, 227, 219], vignette: '52,40,70',
btnHi: [138, 118, 255], btnLo: [94, 72, 230], btnThick: [64, 46, 170],
capHi: [52, 49, 66], capLo: [26, 24, 34], capThick: [10, 9, 14],
ink: '#16151B', ink2: '#57535F', ink3: '#8E8A97',
red: '#FF4D62', redGlow: '255,77,98', bar1: '#C9BEFF', bar2: '#7DB4FF',
shadow: '40,30,80', bubble: '#FFFFFF', bubbleLo: '#F3F1EC'
};
const CX = 270, CY = 124, BH = 68, CW = 304;
const REST = { x: 468, y: 192 }, PRESS = { x: CX + 6, y: CY + 8 };
const clamp = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x));
const seg = (u, a, b) => clamp((u - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = (t, c) => { t = clamp(t); c = c || 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const mixC = (a, b, t) => `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
function rr(k, x, y, w, h, r) {
r = Math.max(0, Math.min(r, w / 2, h / 2));
k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r);
k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath();
}
let BG = null;
function bg() {
if (BG) return BG;
const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
const x = c.getContext('2d'); x.scale(S, S);
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, mixC(PAL.bgTop, PAL.bgTop, 0)); gr.addColorStop(1, mixC(PAL.bgBot, PAL.bgBot, 0));
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const am = x.createRadialGradient(CX, CY, 0, CX, CY, 220);
am.addColorStop(0, 'rgba(150,130,255,0.10)'); am.addColorStop(1, 'rgba(150,130,255,0)');
x.fillStyle = am; x.fillRect(0, 0, W, H);
const vg = x.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, W * 0.62);
vg.addColorStop(0, `rgba(${PAL.vignette},0)`); vg.addColorStop(1, `rgba(${PAL.vignette},0.16)`);
x.fillStyle = vg; x.fillRect(0, 0, W, H);
BG = c; return c;
}
function capsule(k, cx, cy, cw, ch, rec, press) {
const x0 = cx - cw / 2, y0 = cy - ch / 2, r = Math.min(cw, ch) / 2;
const th = lerp(4, 1.5, press);
k.save();
k.shadowColor = `rgba(${PAL.shadow},${lerp(0.30, 0.18, press)})`;
k.shadowBlur = lerp(18, 8, press); k.shadowOffsetY = lerp(9, 4, press);
rr(k, x0, y0 + th, cw, ch, r); k.fillStyle = mixC(PAL.btnThick, PAL.capThick, rec); k.fill();
k.restore();
const gr = k.createLinearGradient(0, y0, 0, y0 + ch);
gr.addColorStop(0, mixC(PAL.btnHi, PAL.capHi, rec)); gr.addColorStop(1, mixC(PAL.btnLo, PAL.capLo, rec));
rr(k, x0, y0, cw, ch, r); k.fillStyle = gr; k.fill();
k.save(); rr(k, x0, y0, cw, ch, r); k.clip();
const sp = k.createRadialGradient(x0 + Math.min(cw * 0.3, 30), y0 - ch * 0.1, 0, x0 + Math.min(cw * 0.3, 30), y0 - ch * 0.1, Math.max(ch * 0.9, cw * 0.45));
sp.addColorStop(0, `rgba(255,255,255,${lerp(0.42, 0.16, rec)})`); sp.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sp; k.fillRect(x0, y0, cw, ch);
rr(k, x0 + r * 0.45, y0 + 3, cw - r * 0.9, ch * 0.42, ch * 0.21);
const gl = k.createLinearGradient(0, y0 + 3, 0, y0 + 3 + ch * 0.42);
gl.addColorStop(0, `rgba(255,255,255,${lerp(0.30, 0.10, rec)})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = gl; k.fill();
const rf = k.createLinearGradient(0, y0 + ch * 0.7, 0, y0 + ch);
rf.addColorStop(0, 'rgba(255,255,255,0)'); rf.addColorStop(1, `rgba(255,255,255,${lerp(0.10, 0.05, rec)})`);
k.fillStyle = rf; k.fillRect(x0, y0 + ch * 0.7, cw, ch * 0.3);
k.restore();
const hl = k.createLinearGradient(x0, y0, x0 + Math.min(cw, 120), y0 + ch);
hl.addColorStop(0, 'rgba(255,255,255,0.85)'); hl.addColorStop(0.5, 'rgba(255,255,255,0.18)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
rr(k, x0 + 0.5, y0 + 0.5, cw - 1, ch - 1, r - 0.5); k.strokeStyle = hl; k.lineWidth = 1; k.stroke();
}
function mic(k, cx, cy, s, a) {
if (a <= 0.01 || s <= 0.01) return;
k.save(); k.translate(cx, cy); k.scale(s, s); k.globalAlpha = a;
k.shadowColor = 'rgba(30,16,110,0.35)'; k.shadowBlur = 3; k.shadowOffsetY = 1;
k.fillStyle = '#fff'; rr(k, -6, -15, 12, 20, 6); k.fill();
k.strokeStyle = '#fff'; k.lineWidth = 2.6; k.lineCap = 'round';
k.beginPath(); k.arc(0, -3, 10, 0.12 * Math.PI, 0.88 * Math.PI); k.stroke();
k.beginPath(); k.moveTo(0, 7); k.lineTo(0, 13); k.moveTo(-5.5, 13.5); k.lineTo(5.5, 13.5); k.stroke();
k.restore();
}
function cursor(k, x, y, s) {
k.save(); k.translate(x, y); k.scale(s, s);
k.beginPath();
k.moveTo(0, 0); k.lineTo(0, 17); k.lineTo(4.2, 13); k.lineTo(7.2, 19.6); k.lineTo(10, 18.4);
k.lineTo(7.1, 12); k.lineTo(12.6, 12); k.closePath();
k.shadowColor = 'rgba(20,16,40,0.35)'; k.shadowBlur = 4; k.shadowOffsetY = 1.5;
k.fillStyle = '#16151B'; k.fill();
k.shadowColor = 'rgba(0,0,0,0)';
k.lineJoin = 'round'; k.lineWidth = 1.4; k.strokeStyle = '#fff'; k.stroke();
k.restore();
}
const T = {
move0: 0.2, move1: 0.9, down: 0.9, grow0: 1.0, grow1: 1.45, rec0: 1.2,
up: 4.3, flat1: 4.5, conv1: 4.72, shrink0: 4.62, shrink1: 5.12,
bub0: 4.95, bub1: 5.35, type1: 5.6, back0: 4.5, back1: 5.6, out0: 5.85, out1: 6.1
};
const PAD = 30, DOT_R = 5.5;
const BAR_W = 3, BAR_GAP = 3.4;
const BX0 = CX - CW / 2 + PAD + 26, BX1 = CX + CW / 2 - PAD - 40;
const NB = Math.floor((BX1 - BX0 + BAR_GAP) / (BAR_W + BAR_GAP));
const BMID = (BX0 + BX1) / 2;
function envelope(t) {
const a = 0.55 * Math.sin(t * 2.1 + 0.4) + 0.35 * Math.sin(t * 4.7 + 1.3) + 0.22 * Math.sin(t * 9.3 + 2.2);
return clamp((a + 0.42) / 1.1, 0.04, 1);
}
function barLevel(i, t) {
const d = (i - (NB - 1) / 2) / ((NB - 1) / 2);
const bell = 0.35 + 0.65 * Math.exp(-d * d * 2.2);
const f1 = 7 + 5 * Math.abs(Math.sin(i * 1.73)), f2 = 13 + 4 * Math.abs(Math.sin(i * 2.91));
const jit = 0.55 + 0.28 * Math.sin(t * f1 + i * 0.9) + 0.17 * Math.sin(t * f2 + i * 2.3);
return clamp(envelope(t - Math.abs(d) * 0.08) * bell * jit);
}
function bars(k, u, alpha) {
if (alpha <= 0.01) return;
const t = Math.min(u, T.up) - T.rec0;
const conv = ease(seg(u, T.flat1 - 0.05, T.conv1));
const lineA = 1 - seg(u, T.conv1 - 0.06, T.conv1 + 0.08);
k.save(); k.globalAlpha = alpha * lineA; k.lineCap = 'round'; k.lineWidth = BAR_W;
const grad = k.createLinearGradient(BX0, 0, BX1, 0);
grad.addColorStop(0, PAL.bar1); grad.addColorStop(1, PAL.bar2);
k.strokeStyle = grad;
for (let i = 0; i < NB; i++) {
const d = Math.abs((i - (NB - 1) / 2) / ((NB - 1) / 2));
const fl = ease(seg(u, T.up + (1 - d) * 0.12, T.up + (1 - d) * 0.12 + 0.12));
const lv = barLevel(i, t) * (1 - fl);
const hh = Math.max(0.01, (BH * 0.5) * lv) / 2;
const x = lerp(BX0 + i * (BAR_W + BAR_GAP) + BAR_W / 2, BMID, conv);
k.beginPath(); k.moveTo(x, CY - hh); k.lineTo(x, CY + hh); k.stroke();
}
const lw = seg(u, T.up + 0.08, T.flat1);
if (lw > 0) {
const half = (BX1 - BX0) / 2 * (1 - conv);
k.globalAlpha = alpha * lineA * lw; k.lineWidth = 2.2;
k.beginPath(); k.moveTo(BMID - half, CY); k.lineTo(BMID + half, CY); k.stroke();
}
k.restore();
}
function recDot(k, x, u, a) {
if (a <= 0.01) return;
const br = 0.5 + 0.5 * Math.cos((u - T.rec0) * Math.PI * 2 / 1.05);
k.save(); k.globalAlpha = a;
const gr = k.createRadialGradient(x, CY, 0, x, CY, DOT_R * 3.2);
gr.addColorStop(0, `rgba(${PAL.redGlow},${0.55 * br})`); gr.addColorStop(1, `rgba(${PAL.redGlow},0)`);
k.fillStyle = gr; k.fillRect(x - DOT_R * 4, CY - DOT_R * 4, DOT_R * 8, DOT_R * 8);
k.globalAlpha = a * (0.55 + 0.45 * br);
k.beginPath(); k.arc(x, CY, DOT_R * (0.86 + 0.14 * br), 0, Math.PI * 2); k.fillStyle = PAL.red; k.fill();
k.globalAlpha = a * 0.7;
k.beginPath(); k.arc(x - 1.6, CY - 1.8, 1.6, 0, Math.PI * 2); k.fillStyle = '#fff'; k.fill();
k.restore();
}
function timer(k, x, u, a) {
if (a <= 0.01) return;
const t = clamp(Math.min(u, T.up) - T.rec0, 0, 59);
const s = Math.floor(t), fr = t - s;
const pop = s > 0 ? easeOut(fr / 0.18) : 1;
k.save(); k.globalAlpha = a; k.textAlign = 'right'; k.textBaseline = 'middle';
k.font = `600 15px ${MONO}`; k.fillStyle = 'rgba(255,255,255,0.92)';
k.fillText('0:0', x - 9.2, CY + 0.5);
k.globalAlpha = a * pop; k.fillText(String(s), x, CY + 0.5 + (1 - pop) * 5);
k.restore();
}
const TEXT = '明天上午十点开会', META = '语音转文字 · 0:03';
const BW = 214, BHB = 46, BY = 22;
function bubble(k, u) {
const inK = seg(u, T.bub0, T.bub1), outK = ease(seg(u, T.out0, T.out1));
if (inK <= 0 || outK >= 1) return;
const sc = backOut(inK, 2.0) * lerp(1, 0.94, outK);
const x0 = CX - BW / 2, tip = BY + BHB + 9;
k.save(); k.globalAlpha = clamp(inK * 3) * (1 - outK);
k.translate(CX, tip - outK * 6); k.scale(sc, sc); k.translate(-CX, -tip);
const path = () => {
rr(k, x0, BY, BW, BHB, 14);
k.moveTo(CX - 8, BY + BHB - 0.5); k.quadraticCurveTo(CX - 1, BY + BHB + 2, CX, tip);
k.quadraticCurveTo(CX + 1, BY + BHB + 2, CX + 8, BY + BHB - 0.5); k.closePath();
};
k.save(); k.shadowColor = `rgba(${PAL.shadow},0.20)`; k.shadowBlur = 14; k.shadowOffsetY = 6;
k.translate(0, 1.5); path(); k.fillStyle = '#E4E0D8'; k.fill(); k.restore();
const gr = k.createLinearGradient(0, BY, 0, BY + BHB);
gr.addColorStop(0, PAL.bubble); gr.addColorStop(1, PAL.bubbleLo);
path(); k.fillStyle = gr; k.fill();
rr(k, x0 + 0.5, BY + 0.5, BW - 1, BHB - 1, 13.5); k.strokeStyle = 'rgba(255,255,255,0.9)'; k.lineWidth = 1; k.stroke();
k.beginPath(); k.arc(x0 + 23, BY + BHB / 2, 10, 0, Math.PI * 2); k.fillStyle = 'rgba(106,87,242,0.12)'; k.fill();
k.strokeStyle = '#6A57F2'; k.lineWidth = 1.8; k.lineCap = 'round';
for (let i = 0; i < 4; i++) {
const hh = [3, 6, 4.5, 2.5][i];
k.beginPath(); k.moveTo(x0 + 17.6 + i * 3.6, BY + BHB / 2 - hh); k.lineTo(x0 + 17.6 + i * 3.6, BY + BHB / 2 + hh); k.stroke();
}
const n = Math.round(TEXT.length * seg(u, T.bub0 + 0.12, T.type1));
k.textAlign = 'left'; k.textBaseline = 'alphabetic';
k.font = `500 11px ${SANS}`; k.fillStyle = PAL.ink3; k.fillText(META, x0 + 42, BY + 18);
k.font = `600 15px ${SANS}`; k.fillStyle = PAL.ink; k.fillText(TEXT.slice(0, n), x0 + 42, BY + 36);
if (n < TEXT.length) {
const tw = k.measureText(TEXT.slice(0, n)).width;
k.fillStyle = '#6A57F2'; k.fillRect(x0 + 43 + tw, BY + 24, 1.6, 15);
}
k.restore();
}
const fn = (k, w, h, u) => {
u = ((u % CYC) + CYC) % CYC;
k.drawImage(bg(), 0, 0, W, H);
const press = ease(seg(u, T.down, T.down + 0.1)) * (1 - ease(seg(u, T.up, T.up + 0.12)));
const gk = backOut(seg(u, T.grow0, T.grow1), 1.3), sk = backOut(seg(u, T.shrink0, T.shrink1), 1.5);
const cw = BH + (CW - BH) * (gk - sk);
const over = Math.max(0, cw - CW) / CW;
const ch = Math.min(cw, BH * (1 - over * 1.6));
const rec = ease(seg(u, T.down, T.grow0 + 0.3)) * (1 - ease(seg(u, T.shrink0, T.shrink0 + 0.4)));
const cy = CY + press * 2;
capsule(k, CX, cy, cw, ch, rec, press);
const micA = (1 - seg(u, T.down, T.down + 0.2)) + seg(u, T.back1 - 0.7, T.back1 - 0.4);
const micS = u > T.up ? backOut(seg(u, T.back1 - 0.7, T.back1 - 0.3), 2) : 1 - press * 0.08;
mic(k, CX, cy, micS * (ch / BH), clamp(micA));
const cA = seg(u, T.rec0, T.grow1) * (1 - seg(u, T.up + 0.15, T.flat1 + 0.15));
const barA = seg(u, T.rec0, T.grow1) * (u < T.shrink1 ? 1 : 0);
if (cA > 0 || barA > 0) {
const x0 = CX - cw / 2, x1 = CX + cw / 2;
k.save(); rr(k, x0, cy - ch / 2, cw, ch, Math.min(cw, ch) / 2); k.clip();
k.translate(0, cy - CY);
recDot(k, x0 + PAD, u, cA);
bars(k, u, barA);
timer(k, x1 - PAD + 6, u, cA);
k.restore();
}
hint(k, u);
bubble(k, u);
const mv = ease(seg(u, T.move0, T.move1)) * (1 - ease(seg(u, T.back0 + 0.1, T.back1)));
const cx = lerp(REST.x, PRESS.x, mv), cyy = lerp(REST.y, PRESS.y, mv) + press * 2;
cursor(k, cx, cyy, 1 - press * 0.12);
};
function hint(k, u) {
const a0 = 1 - seg(u, T.down, T.down + 0.2) + seg(u, T.out0, T.out1);
const a1 = seg(u, T.grow1, T.grow1 + 0.25) * (1 - seg(u, T.up, T.up + 0.2));
k.save(); k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.font = `500 12px ${SANS}`;
if (a0 > 0.01) { k.globalAlpha = clamp(a0); k.fillStyle = PAL.ink3; k.fillText('按住说话', CX, 190); }
if (a1 > 0.01) { k.globalAlpha = a1; k.fillStyle = PAL.ink2; k.fillText('松开结束 · 上滑取消', CX, 190); }
k.restore();
}
return fn;
})();
CELLS[66] = (function () {
const W = 539, H = 208, CYC = 6.4;
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
const MONO = '"SF Mono", Menlo, Consolas, monospace';
const S = 3;
const PAL = {
bgTop: '#f8f6f2', bgMid: '#f1eee8', bgBot: '#e4dfd6', vignette: '52,40,70',
ink: '#16151B', ink2: '#57535F', ink3: '#8E8A97',
tileHi: '#ffffff', tileLo: '#ebe8f1', tileThick: '#cbc5d8', tileLine: 'rgba(22,21,27,.08)',
trayTop: '#e3dfe8', trayBot: '#efece9', trayLine: 'rgba(22,21,27,.07)',
mint: '#119C72', shadow: '40,30,80',
grad: [[123, 97, 255], [61, 139, 255], [31, 184, 154]]
};
const N = 12, ROWS = 2, TS = 22, GAP = 6, TR = 5, TH = 4;
const GX = 44, GY = 80, GW = N * TS + (N - 1) * GAP, GH = ROWS * TS + GAP;
const TRAY = { x: GX - 12, y: GY - 12, w: GW + 24, h: GH + 24 + TH, r: 14 };
const BAR = { y: GY + GH / 2 - 11, h: 22 };
const DIAL = { x: 456, y: 106, r: 42 };
const FILES = 1284;
const T_LOAD = 0.3, T_DONE = 4.0, T_MERGE = 4.38, T_BAR = 4.92, T_RESET = 5.6, T_REST = 6.05;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (u, a, b) => clamp((u - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hs = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mixC = (a, b, t) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], t)));
const colC = c => { const t = c / (N - 1) * 2; return t < 1 ? mixC(PAL.grad[0], PAL.grad[1], t) : mixC(PAL.grad[1], PAL.grad[2], t - 1); };
function rr(x, px, py, w, h, r) {
r = Math.max(0, Math.min(r, w / 2, h / 2));
x.beginPath(); x.moveTo(px + r, py);
x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
}
function mk(w, h, draw) {
const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
const x = c.getContext('2d'); x.scale(S, S); draw(x); return c;
}
const C = {};
function bg(x) {
const gr = x.createLinearGradient(0, 0, 0, H);
gr.addColorStop(0, PAL.bgTop); gr.addColorStop(0.55, PAL.bgMid); gr.addColorStop(1, PAL.bgBot);
x.fillStyle = gr; x.fillRect(0, 0, W, H);
const v = x.createRadialGradient(W * 0.45, H * 0.42, 40, W * 0.5, H * 0.5, W * 0.62);
v.addColorStop(0, rgb(PAL.vignette.split(','), 0)); v.addColorStop(1, rgb(PAL.vignette.split(','), 0.13));
x.fillStyle = v; x.fillRect(0, 0, W, H);
tray(x);
}
function tray(x) {
const t = TRAY;
x.save(); x.shadowColor = rgb(PAL.shadow.split(','), 0.10); x.shadowBlur = 18 * S; x.shadowOffsetY = 6 * S;
rr(x, t.x - 6, t.y - 6, t.w + 12, t.h + 12, t.r + 5); x.fillStyle = '#f7f5f1'; x.fill(); x.restore();
rr(x, t.x - 6, t.y - 6, t.w + 12, t.h + 12, t.r + 5);
const pg = x.createLinearGradient(0, t.y - 6, 0, t.y + t.h + 6);
pg.addColorStop(0, '#fdfcfa'); pg.addColorStop(1, '#eeebe5'); x.fillStyle = pg; x.fill();
x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1; rr(x, t.x - 5.5, t.y - 5.5, t.w + 11, t.h + 11, t.r + 4.5); x.stroke();
rr(x, t.x, t.y, t.w, t.h, t.r);
const tg = x.createLinearGradient(0, t.y, 0, t.y + t.h);
tg.addColorStop(0, PAL.trayTop); tg.addColorStop(1, PAL.trayBot); x.fillStyle = tg; x.fill();
x.save(); rr(x, t.x, t.y, t.w, t.h, t.r); x.clip();
x.shadowColor = 'rgba(40,30,80,.22)'; x.shadowBlur = 8 * S; x.shadowOffsetY = 3 * S;
x.lineWidth = 6; x.strokeStyle = '#000'; rr(x, t.x - 3, t.y - 3, t.w + 6, t.h + 6, t.r + 3); x.stroke();
x.restore();
x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1;
x.beginPath(); x.moveTo(t.x + t.r, t.y + t.h + 0.5); x.lineTo(t.x + t.w - t.r, t.y + t.h + 0.5); x.stroke();
}
function face(x, col) {
rr(x, 0, 0, TS, TS, TR);
const gr = x.createLinearGradient(0, 0, 0, TS);
if (col) {
const hi = mixC(col, [255, 255, 255], 0.45), lo = mixC(col, [20, 16, 40], 0.08);
gr.addColorStop(0, rgb(hi, 1)); gr.addColorStop(1, rgb(lo, 1));
} else { gr.addColorStop(0, PAL.tileHi); gr.addColorStop(1, PAL.tileLo); }
x.fillStyle = gr; x.fill();
x.save(); rr(x, 0, 0, TS, TS, TR); x.clip();
const sp = x.createRadialGradient(TS * 0.3, TS * 0.22, 0, TS * 0.3, TS * 0.22, TS * 0.55);
sp.addColorStop(0, `rgba(255,255,255,${col ? 0.75 : 0.95})`); sp.addColorStop(1, 'rgba(255,255,255,0)');
x.fillStyle = sp; x.fillRect(0, 0, TS, TS);
x.restore();
x.lineWidth = 1; x.strokeStyle = col ? rgb(mixC(col, [20, 16, 40], 0.25), 0.35) : PAL.tileLine;
rr(x, 0.5, 0.5, TS - 1, TS - 1, TR - 0.5); x.stroke();
x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1;
x.beginPath(); x.moveTo(1.2, TS - TR); x.lineTo(1.2, TR); x.arcTo(1.2, 1.2, TR, 1.2, TR - 1.2); x.lineTo(TS - TR, 1.2); x.stroke();
}
function side(x, col) {
const c = col ? mixC(col, [20, 16, 40], 0.35) : PAL.tileThick.match(/\w\w/g).map(v => parseInt(v, 16));
rr(x, 0, 0, TS, TS, TR);
const gr = x.createLinearGradient(0, 0, TS, 0);
gr.addColorStop(0, rgb(mixC(c, [255, 255, 255], 0.15), 1)); gr.addColorStop(1, rgb(c, 1));
x.fillStyle = gr; x.fill();
}
function blob(x, col, r) {
const gr = x.createRadialGradient(r, r, 0, r, r, r);
gr.addColorStop(0, rgb(col, 1)); gr.addColorStop(0.45, rgb(col, 0.45)); gr.addColorStop(1, rgb(col, 0));
x.fillStyle = gr; x.fillRect(0, 0, r * 2, r * 2);
}
function build() {
C.bg = mk(W, H, bg);
C.face0 = mk(TS, TS, x => face(x, null)); C.side0 = mk(TS, TS, x => side(x, null));
C.face = []; C.side = []; C.glow = [];
for (let c = 0; c < N; c++) {
const col = colC(c);
C.face.push(mk(TS, TS, x => face(x, col))); C.side.push(mk(TS, TS, x => side(x, col)));
C.glow.push(mk(40, 40, x => blob(x, col, 20)));
}
C.shadow = mk(40, 40, x => blob(x, PAL.shadow.split(',').map(Number), 20));
}
const PKEY = [[0, 0], [0.75, 0.17], [1.25, 0.22], [2.1, 0.54], [2.65, 0.6], [3.4, 0.94], [3.7, 1]];
function prog(s) {
if (s <= 0) return 0;
for (let i = 1; i < PKEY.length; i++) {
const a = PKEY[i - 1], b = PKEY[i];
if (s <= b[0]) { const t = (s - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], t * t * (3 - 2 * t)); }
}
return 1;
}
const WSTEP = 48;
function wavePhase(s) {
if (s <= 0) return 0;
const dt = s / WSTEP, v = t => 0.6 + 1.0 * prog(t);
let sum = 0;
for (let i = 0; i < WSTEP; i++) sum += (v(i * dt) + v((i + 1) * dt)) * 0.5 * dt;
return sum;
}
function state(u) {
const s = u >= T_RESET + 0.22 ? 0 : clamp(u - T_LOAD, 0, T_DONE - T_LOAD);
const loading = u < T_DONE;
const p = prog(s);
const env = seg(u, T_LOAD, T_LOAD + 0.35) * (1 - seg(u, T_DONE - 0.12, T_DONE + 0.05));
const ph = wavePhase(s), fr = ph - Math.floor(ph);
const head = lerp(-2.5, N + 4.5, fr);
const flash = u < T_DONE ? 0 : u < T_RESET ? backOut(seg(u, T_DONE, T_DONE + 0.3)) : 1 - ease(seg(u, T_RESET, T_REST));
const merge = u < T_RESET ? ease(seg(u, T_MERGE, T_BAR)) : 1 - ease(seg(u, T_RESET, T_RESET + 0.32));
const done = u >= T_DONE && u < T_RESET + 0.22;
const elapsed = loading ? s : (u < T_RESET + 0.22 ? T_DONE - T_LOAD : 0);
return { u, s, p: u >= T_RESET + 0.22 ? 0 : p, env, head, flash, merge, done, elapsed, bright: 0.5 + 0.5 * p };
}
function waveAt(st, c, r) {
const d = st.head - (c + r * 0.45);
const k = d >= 0 ? Math.exp(-d * d / 3.2) : Math.exp(-d * d / 0.7);
return k * st.env;
}
function drawGrid(k, st) {
const m = ease(st.merge), cw = GW / N;
const tileA = 1 - seg(st.merge, 0.86, 1);
const tiles = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < N; c++) {
const wv = waveAt(st, c, r);
const filled = clamp(st.p * N - c);
const lit = clamp(Math.max(wv * st.bright, filled * 0.16, st.flash));
const lift = Math.max(wv * (3.5 + 3 * st.bright), st.flash * 3.2 * (1 - m) + m * 1.5) + (hs(c, r) - 0.5) * 0.4 * wv;
const x = lerp(GX + c * (TS + GAP), GX + c * cw - 0.3, m), wd = lerp(TS, cw + 0.6, m);
const y = lerp(GY + r * (TS + GAP), BAR.y, m), ht = lerp(TS, BAR.h, m);
tiles.push({ c, r, wv, lit, lift, x, y, wd, ht });
}
if (tileA > 0) {
k.save(); k.globalAlpha = tileA;
for (const t of tiles) {
const sz = t.wd + 10 + t.lift * 2.4;
k.globalAlpha = tileA * (0.30 - t.lift * 0.022);
k.drawImage(C.shadow, t.x + t.wd / 2 - sz / 2 + 1, t.y + t.ht + TH - sz * 0.32 + t.lift * 0.4, sz, sz * 0.5);
}
for (const t of tiles) {
if (t.lit < 0.04) continue;
const sz = t.wd * 2.6 + 6;
k.globalAlpha = tileA * t.lit * 0.55;
k.drawImage(C.glow[t.c], t.x + t.wd / 2 - sz / 2, t.y + t.ht / 2 - t.lift - sz / 2 + 2, sz, sz);
}
for (const t of tiles) {
const fy = t.y - t.lift;
k.globalAlpha = tileA;
const sx = t.x + 1 - m;
k.drawImage(C.side0, sx, fy + TH, t.wd, t.ht);
if (t.lit > 0.01) { k.globalAlpha = tileA * t.lit; k.drawImage(C.side[t.c], sx, fy + TH, t.wd, t.ht); }
k.globalAlpha = tileA;
k.drawImage(C.face0, t.x, fy, t.wd, t.ht);
if (t.lit > 0.01) { k.globalAlpha = tileA * t.lit; k.drawImage(C.face[t.c], t.x, fy, t.wd, t.ht); }
if (t.wv > 0.35) { k.globalAlpha = tileA * (t.wv - 0.35) * 0.9 * st.bright; k.fillStyle = '#fff'; rr(k, t.x + 3, fy + 2.5, t.wd - 6, 3, 1.5); k.fill(); }
}
k.restore();
}
if (st.merge > 0.7) drawBar(k, st, seg(st.merge, 0.7, 1));
}
function drawBar(k, st, a) {
const x = GX, y = BAR.y - 1.5, wd = GW, ht = BAR.h, r = ht / 2;
const sheen = seg(st.u, T_BAR, T_BAR + 0.55);
k.save(); k.globalAlpha = a;
k.save(); k.shadowColor = 'rgba(61,139,255,.35)'; k.shadowBlur = 16; k.shadowOffsetY = 4;
rr(k, x, y + TH, wd, ht, r); k.fillStyle = rgb(mixC(PAL.grad[1], [20, 16, 40], 0.35), 1); k.fill(); k.restore();
rr(k, x, y, wd, ht, r);
const gr = k.createLinearGradient(x, 0, x + wd, 0);
gr.addColorStop(0, rgb(PAL.grad[0], 1)); gr.addColorStop(0.5, rgb(PAL.grad[1], 1)); gr.addColorStop(1, rgb(PAL.grad[2], 1));
k.fillStyle = gr; k.fill();
k.save(); rr(k, x, y, wd, ht, r); k.clip();
const vg = k.createLinearGradient(0, y, 0, y + ht);
vg.addColorStop(0, 'rgba(255,255,255,.42)'); vg.addColorStop(0.5, 'rgba(255,255,255,.06)'); vg.addColorStop(1, 'rgba(20,16,40,.14)');
k.fillStyle = vg; k.fillRect(x, y, wd, ht);
if (sheen > 0 && sheen < 1) {
const sx = lerp(x - 60, x + wd + 60, easeOut(sheen));
const sg = k.createLinearGradient(sx - 40, 0, sx + 40, 0);
sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sg; k.fillRect(x, y, wd, ht);
}
k.restore();
k.strokeStyle = 'rgba(255,255,255,.75)'; k.lineWidth = 1;
k.beginPath(); k.moveTo(x + r, y + 1); k.lineTo(x + wd - r, y + 1); k.stroke();
const ta = ease(seg(st.u, T_BAR - 0.1, T_BAR + 0.25));
k.globalAlpha = a * ta;
k.font = `600 12px ${SANS}`; k.textBaseline = 'middle'; k.textAlign = 'left';
const label = '完成', sub = '  ·  1,284 / 1,284 个文件';
k.font = `600 12px ${SANS}`; const lw = k.measureText(label).width;
k.font = `500 11px ${SANS}`; const sw = k.measureText(sub).width;
const tx = x + wd / 2 - (lw + sw + 16) / 2, ty = y + ht / 2 + 0.5;
k.strokeStyle = '#fff'; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
const ck = easeOut(seg(st.u, T_BAR, T_BAR + 0.3));
k.beginPath(); k.moveTo(tx, ty); k.lineTo(tx + 3.5 * Math.min(1, ck * 2), ty + 3.5 * Math.min(1, ck * 2));
if (ck > 0.5) k.lineTo(tx + 3.5 + 6 * (ck - 0.5) * 2, ty + 3.5 - 7.5 * (ck - 0.5) * 2);
k.stroke();
k.fillStyle = '#fff'; k.font = `600 12px ${SANS}`; k.fillText(label, tx + 16, ty);
k.fillStyle = 'rgba(255,255,255,.82)'; k.font = `500 11px ${SANS}`; k.fillText(sub, tx + 16 + lw, ty);
k.restore();
}
function dial(x) {
const R = DIAL.r, cx = R + 10, cy = R + 16;
x.save(); x.shadowColor = 'rgba(40,30,80,.18)'; x.shadowBlur = 14 * S; x.shadowOffsetY = 5 * S;
x.beginPath(); x.arc(cx, cy, R + 4, 0, Math.PI * 2); x.fillStyle = '#e9e6ef'; x.fill(); x.restore();
rr(x, cx - 5, cy - R - 12, 10, 9, 2.5);
const cg = x.createLinearGradient(cx - 5, 0, cx + 5, 0); cg.addColorStop(0, '#f4f2f7'); cg.addColorStop(1, '#bdb7c9');
x.fillStyle = cg; x.fill();
x.fillStyle = '#cfc9d9'; x.fillRect(cx - 2.5, cy - R - 4, 5, 4);
x.beginPath(); x.arc(cx, cy, R + 4, 0, Math.PI * 2);
const rg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#e2dee9'); rg.addColorStop(1, '#bdb6c8');
x.fillStyle = rg; x.fill();
x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2);
const fg = x.createRadialGradient(cx - R * 0.3, cy - R * 0.4, 2, cx, cy, R);
fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, '#efedf3'); x.fillStyle = fg; x.fill();
x.strokeStyle = 'rgba(22,21,27,.10)'; x.lineWidth = 1; x.stroke();
for (let i = 0; i < 60; i++) {
const a = i / 60 * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0;
const r0 = R - (big ? 7 : 4.5), r1 = R - 2.5;
x.strokeStyle = big ? 'rgba(22,21,27,.42)' : 'rgba(22,21,27,.18)'; x.lineWidth = big ? 1.2 : 0.7;
x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke();
}
x.fillStyle = PAL.ink3; x.font = `500 7.5px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle';
x.fillText('用时', cx, cy - 13);
}
const NAMES = ['src/app/layout.tsx', 'src/components/Grid/TileButton.tsx', 'docs/2026-10-roadmap.md', 'packages/core/index.ts',
'assets/brand/logo@3x.png', 'src/hooks/useIndexer.ts', 'design/tokens.json', 'notes/周会纪要-1028.md',
'src/server/search/bm25.ts', 'tests/e2e/upload.spec.ts', 'README.md'];
const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const pad = (n, l) => { let s = String(n); while (s.length < l) s = '0' + s; return s; };
const fn = (k, w, h, u) => {
u = ((u % CYC) + CYC) % CYC;
if (!C.bg) build();
k.drawImage(C.bg, 0, 0, W, H);
const st = state(u);
drawGrid(k, st);
const ta = 1 - seg(u, T_RESET, T_RESET + 0.2) + seg(u, T_RESET + 0.24, T_RESET + 0.44);
drawInfo(k, st, ta);
drawDial(k, st, ta);
};
function drawInfo(k, st, ta) {
k.save(); k.globalAlpha = ta; k.textBaseline = 'alphabetic';
const y0 = TRAY.y - 18, y1 = TRAY.y + TRAY.h + 25;
if (!st.done) {
const pulse = 0.5 + 0.5 * Math.sin(st.s * 7);
k.fillStyle = rgb(PAL.grad[0], 0.18 + 0.14 * pulse); k.beginPath(); k.arc(GX - 4 + 3, y0 - 4, 5.5, 0, Math.PI * 2); k.fill();
k.fillStyle = rgb(PAL.grad[0], 1); k.beginPath(); k.arc(GX - 4 + 3, y0 - 4, 2.6, 0, Math.PI * 2); k.fill();
k.font = `600 13px ${SANS}`; k.fillStyle = PAL.ink; k.textAlign = 'left';
k.fillText(`正在索引 ${fmtN(FILES)} 个文件`, GX + 8, y0);
} else {
const a = easeOut(seg(st.u, T_DONE, T_DONE + 0.3));
k.fillStyle = rgb([17, 156, 114], 0.16); k.beginPath(); k.arc(GX - 1, y0 - 4, 5.5 + a, 0, Math.PI * 2); k.fill();
k.fillStyle = PAL.mint; k.beginPath(); k.arc(GX - 1, y0 - 4, 2.6, 0, Math.PI * 2); k.fill();
k.font = `600 13px ${SANS}`; k.fillStyle = PAL.ink; k.textAlign = 'left';
k.fillText(`索引完成，共 ${fmtN(FILES)} 个文件`, GX + 8, y0);
}
const pct = st.done ? 100 : Math.floor(st.p * 100);
k.font = `600 13px ${MONO}`; k.textAlign = 'right'; k.fillStyle = st.done ? PAL.mint : PAL.ink2;
k.fillText(pct + '%', GX + GW, y0);
const n = st.done ? FILES : Math.floor(st.p * FILES);
k.font = `500 11px ${MONO}`; k.textAlign = 'left'; k.fillStyle = PAL.ink3;
const name = st.done ? '已写入索引 · search.idx  4.8 MB' : NAMES[Math.min(NAMES.length - 1, Math.floor(st.s * 3.1) % NAMES.length)];
k.fillText(name, GX - 4, y1);
k.textAlign = 'right'; k.fillStyle = PAL.ink2;
k.fillText(`${fmtN(n)} / ${fmtN(FILES)}`, GX + GW, y1);
k.restore();
}
function drawDial(k, st, ta) {
const R = DIAL.r, cx = DIAL.x, cy = DIAL.y;
if (!C.dial) C.dial = mk(R * 2 + 20, R * 2 + 30, dial);
k.drawImage(C.dial, cx - R - 10, cy - R - 16, R * 2 + 20, R * 2 + 30);
const p = st.done ? 1 : st.p;
k.save(); k.globalAlpha = ta;
if (p > 0.002) {
k.lineCap = 'round'; k.lineWidth = 3;
k.strokeStyle = rgb(st.done ? [17, 156, 114] : colC(Math.round(p * (N - 1))), 0.9);
k.beginPath(); k.arc(cx, cy, R + 1.5, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); k.stroke();
}
const e = st.elapsed, ds = Math.floor(e * 10);
const txt = `${pad(Math.floor(e / 60), 2)}:${pad(Math.floor(e) % 60, 2)}.${ds % 10}`;
k.font = `600 13px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.fillStyle = st.done ? PAL.mint : PAL.ink; k.fillText(txt, cx, cy + 14);
k.restore();
const ne = st.u >= T_RESET ? (T_DONE - T_LOAD) * (1 - ease(seg(st.u, T_RESET, T_REST))) : e;
const a = ne / 10 * Math.PI * 2 - Math.PI / 2;
k.save(); k.strokeStyle = rgb(PAL.grad[0], 1); k.lineWidth = 1.6; k.lineCap = 'round';
k.shadowColor = 'rgba(40,30,80,.25)'; k.shadowBlur = 2; k.shadowOffsetY = 1;
k.beginPath(); k.moveTo(cx - Math.cos(a) * 7, cy - Math.sin(a) * 7); k.lineTo(cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8)); k.stroke();
k.shadowColor = 'transparent';
k.fillStyle = '#fff'; k.beginPath(); k.arc(cx, cy, 3.2, 0, Math.PI * 2); k.fill();
k.strokeStyle = rgb(PAL.grad[0], 1); k.lineWidth = 1.4; k.stroke();
k.restore();
}
return fn;
})();
const AW_R = 92, AW_SZ = 10, AW_CWD = AW_SZ * 0.62, AW_CHT = AW_SZ * 0.82;
const AW_RAD = 40, AW_TRAIL = 1.2, AW_PULL = 0.4, AW_RING = 2.2, AW_PRESS = 2.6, AW_COLD = 0.04, AW_DT = 1 / 40;
const AW_RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'];
const AW_KEYS = [[0, 600, 150], [0.35, 520, 120], [1.0, 330, 46], [1.55, 222, 120], [2.1, 262, 150], [2.45, 286, 112], [2.75, 286, 112], [3.3, 214, 66], [3.9, 300, 70], [4.3, 360, 150], [4.8, 620, 200]];
const AW_IN = 0.3, AW_OUT = 4.55;
function AW_cube(x, y) {
const lit = v => 0.35 + 0.65 * clamp(1.09 - v);
const R = AW_R, c = Math.cos(Math.PI / 6) * R, h = R / 2;
const T = [0, -R], UR = [c, -h], B = [0, R], LL = [-c, h], UL = [-c, -h];
const along = (o, p, q) => {
const ax = p[0] - o[0], ay = p[1] - o[1], bx = q[0] - o[0], by = q[1] - o[1], dx = x - o[0], dy = y - o[1], det = ax * by - ay * bx;
return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det];
};
const inside = ([s, t]) => s >= 0 && s <= 1 && t >= 0 && t <= 1, seam = v => (v < 0.045 ? 1 : 0);
const top = along(T, UR, UL);
if (inside(top)) { const [s, t] = top; return seam(1 - s) || seam(1 - t) ? 1 : lit(0.96 - 0.1 * (s + t) / 2); }
const left = along(UL, [0, 0], LL);
if (inside(left)) { const [s, t] = left; return seam(s) ? 1 : lit(0.56 - 0.12 * t); }
const right = along([0, 0], UR, B);
if (inside(right)) { const [s, t] = right; return seam(s) || seam(t) ? 1 : lit(0.13 - 0.05 * s); }
return 0;
}
let AW_GRID = null;
function AW_grid() {
if (AW_GRID) return AW_GRID;
const cols = Math.floor(CW / AW_CWD - 0.5), rows = Math.floor(CH / AW_CHT);
const ox = (CW - cols * AW_CWD) / 2, oy = (CH - rows * AW_CHT) / 2;
AW_GRID = [];
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
const x = ox + (i + 0.5 + (j & 1) * 0.5) * AW_CWD, y = oy + (j + 0.5) * AW_CHT, m = AW_cube(x - CW / 2, y - CH / 2);
if (m > 0) AW_GRID.push([j * cols + i, x, y, m]);
}
return AW_GRID;
}
const AW_HEAT = ['#5B8CFF', '#8F63FF', '#D04BE8', '#FF4F9A', '#FF7A45', '#FFB238', '#FFE45C'];
CELLS[67] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#121A3D'); bg.addColorStop(1, '#2B1452');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const G = AW_grid(), fade = fadeIn(u), near = BN_near(u, AW_IN, AW_OUT), hand = BN_path(u, AW_KEYS);
const st = [];
for (let s = Math.max(0, Math.floor((u - 2.4) / AW_DT) * AW_DT); s < u; s += AW_DT) {
const e = Math.min(u, s + AW_DT), p0 = BN_path(s, AW_KEYS), p1 = BN_path(e, AW_KEYS), d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
if (d > 0.01) st.push([p1[0], p1[1], 0.5 * d / (AW_RAD / 3) * Math.exp(-3 * (u - e) / AW_TRAIL)]);
}
const R2 = AW_RAD * AW_RAD, far2 = 4 * R2, lean = AW_PULL * near, deal = Math.floor(u / 0.07);
const rp = (u - AW_PRESS) / AW_RING, rc = BN_path(AW_PRESS, AW_KEYS);
const ring = rp > 0 && rp < 1 ? { R: 8 + out3(rp) * 220, amp: 0.6 * (1 - rp) * (1 - rp) * Math.min(1, rp * 6) } : null;
const dot = Math.min(AW_CWD, AW_CHT) * 0.44, top = AW_RAMP.length - 1;
k.font = `500 ${AW_SZ}px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
const heatTop = AW_HEAT.length - 1;
for (const [id, cx, cy, m] of G) {
let hh = 0;
for (const [sx, sy, a] of st) { const q = ((cx - sx) ** 2 + (cy - sy) ** 2) / R2; if (q < 1) hh += a * (1 - q) * (1 - q); }
hh = Math.min(1, hh);
if (near > 0.002) { const q = ((cx - hand[0]) ** 2 + (cy - hand[1]) ** 2) / R2; if (q < 1) hh = Math.max(hh, 0.95 * near * (1 - q) * (1 - q)); }
if (ring) { const d = (Math.hypot(cx - rc[0], cy - rc[1]) - ring.R) / 20; if (d > -2.5 && d < 2.5) hh += ring.amp * Math.exp(-d * d); }
hh *= (0.55 + 0.45 * m) * fade;
let x = cx, y = cy;
if (lean > 0.002) {
const dx = hand[0] - x, dy = hand[1] - y, d2 = dx * dx + dy * dy;
if (d2 < far2) { const f = 1 - d2 / far2, d = Math.sqrt(d2) || 1, mv = Math.min(d * 0.6, 12 * lean * f * f); x += dx / d * mv; y += dy / d * mv; }
}
let lv = Math.min(1, hh) * top + 0.5;
if (hh > AW_COLD) lv += (BN_hash2(id, deal) - 0.5) * 1.6 * Math.min(1, hh * 2);
const idx = clamp(Math.floor(lv), 1, top);
if (hh <= AW_COLD || idx === 1) {
k.fillStyle = `rgba(150,170,255,${(0.35 + 0.4 * m).toFixed(3)})`;
k.beginPath(); k.arc(x, y, Math.max(0.45, dot * Math.sqrt(m)), 0, TAU); k.fill();
} else {
k.fillStyle = AW_HEAT[clamp(Math.round(Math.min(1, hh) * heatTop), 0, heatTop)];
k.fillText(AW_RAMP[idx], x, y);
}
}
if (u > 0.2 && u < 4.9) cursor(k, hand[0], hand[1], UXB_press(u, AW_PRESS));
};
const HW_W = 300, HW_H = 170, HW_S = 1.2, HW_PX = 1.3;
const HW_X = (CW - HW_W * HW_S) / 2, HW_Y = (CH - HW_H * HW_S) / 2;
const HW_HEAT = 60, HW_AREA = 50, HW_SOFT = 40, HW_FLOOR = 34, HW_GROW = 0.9, HW_SEED = 4;
const HW_T1 = 2.4, HW_T2 = 3.7, HW_IN = 0.45, HW_OUT = 4.75, HW_TAU = 0.217;
const HW_KEYS = [[0, 600, 118], [0.3, 548, 116], [0.6, 430, 108], [1.05, 330, 66], [1.5, 196, 132], [1.9, 150, 84], [2.2, 236, 74],
[2.32, 268, 100], [2.52, 268, 100], [2.95, 336, 140], [3.35, 214, 62], [3.6, 250, 100], [3.8, 250, 100], [4.15, 178, 90], [4.5, 330, 120], [4.8, 470, 150], [5.05, 600, 186]];
const HW_GREY = [92, 98, 196];
const HW_NEON = [[0, [255, 150, 225]], [0.1, [255, 90, 190]], [0.2, [255, 50, 60]], [0.32, [255, 150, 40]], [0.42, [255, 228, 100]],
[0.54, [120, 215, 255]], [0.68, [40, 120, 245]], [0.84, [52, 70, 235]], [1, [96, 52, 210]]];
const HW_SPREAD = 0.5 + HW_AREA / 100;
const HW_LUT = (() => {
const t = new Uint8ClampedArray(1024);
for (let i = HW_FLOOR; i < 256; i++) {
const v = (i - HW_FLOOR) / (255 - HW_FLOOR);
let j = 0; while (j < HW_NEON.length - 2 && v > HW_NEON[j + 1][0]) j++;
const [v0, c0] = HW_NEON[j], [v1, c1] = HW_NEON[j + 1], f = clamp((v - v0) / (v1 - v0));
for (let c = 0; c < 3; c++) t[i * 4 + c] = c0[c] + (c1[c] - c0[c]) * f;
t[i * 4 + 3] = 255 * clamp((i - HW_FLOOR) / 26);
}
return t;
})();
const HW_GA = new Uint8ClampedArray(256).map((_, i) => 255 * clamp((i - 70) / 45));
let HW_BG = null;
function HW_rng(seed) { let t = seed * 9301 + 49297; return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; }; }
function HW_shape(g, shape, w, h, r, seed, hand) {
const rand = HW_rng(seed), cx = w / 2, cy = h / 2;
g.lineCap = 'round'; g.lineJoin = 'round';
if (shape === 'Dots') {
const reach = 62 * r * HW_SPREAD;
for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
const x = cx + (i - 3) * 38 * r + (rand() - 0.5) * 8 * r, y = cy + (j - 1) * 38 * r + (rand() - 0.5) * 8 * r;
let rad = (9 + rand() * 7) * r;
if (hand) rad *= 1 + 0.75 * hand.on * Math.exp(-((x - hand.x) ** 2 + (y - hand.y) ** 2) / (reach * reach));
g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
}
} else {
g.lineWidth = 16 * r;
const n = 3 + Math.floor(rand() * 2), turn = rand() * Math.PI;
for (let i = 0; i < n; i++) {
const a = turn + (i / n) * Math.PI, c = Math.cos(a) * 66 * r, s = Math.sin(a) * 66 * r;
g.beginPath(); g.moveTo(cx - c, cy - s); g.lineTo(cx + c, cy + s); g.stroke();
}
}
}
const HW_C = {};
const HW_cv = name => {
if (!HW_C[name]) { const c = document.createElement('canvas'); c.width = HW_W * HW_PX; c.height = HW_H * HW_PX; HW_C[name] = [c, c.getContext('2d', { willReadFrequently: true })]; }
return HW_C[name];
};
function HW_field(g, shape, seed, hand) {
const w = HW_W * HW_PX, h = HW_H * HW_PX, r = HW_PX, off = w * 3;
g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
g.shadowColor = 'transparent'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
g.shadowColor = '#fff'; g.shadowBlur = (6 + HW_SOFT / 100 * 16) * r; g.shadowOffsetX = off; g.fillStyle = '#fff'; g.strokeStyle = '#fff';
g.save(); g.translate(-off, 0);
if (shape === 'Word') {
let size = 150 * r; g.font = UXB_f(700, size);
size = Math.min(size, size * (w * 0.88) / g.measureText('BEND').width); g.font = UXB_f(700, size);
g.textAlign = 'center'; g.textBaseline = 'middle';
for (let i = 0; i < 2; i++) g.fillText('BEND', w / 2, h / 2 + size * 0.04);
} else for (let i = 0; i < 2; i++) HW_shape(g, shape, w, h, r, seed, hand);
g.restore(); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0;
}
function HW_base(shape, seed, hand) {
if (hand) { const [c, g] = HW_cv('dyn'); HW_field(g, shape, seed, hand); return c; }
const key = shape + seed;
if (!HW_C[key]) { const [c, g] = HW_cv(key); HW_field(g, shape, seed, null); }
return HW_C[key][0];
}
CELLS[68] = (k, w, h, u) => {
if (!HW_BG) { HW_BG = k.createRadialGradient(CW / 2, CH / 2, 10, CW / 2, CH / 2, CW * 0.62); HW_BG.addColorStop(0, '#141B46'); HW_BG.addColorStop(1, '#060818'); }
k.fillStyle = HW_BG; k.fillRect(0, 0, CW, CH);
const hand = BN_path(u, HW_KEYS), on = BN_near(u, HW_IN, HW_OUT, HW_TAU), P = HW_PX, FW = HW_W * P, FH = HW_H * P;
const hx = (hand[0] - HW_X) / HW_S * P, hy = (hand[1] - HW_Y) / HW_S * P, H = on > 0.002 ? { x: hx, y: hy, on } : null;
const L = u < HW_T1 ? [['Dots', HW_SEED, 1]]
: u < HW_T2 ? [['Asterisk', HW_SEED + 1, seg(u, HW_T1, HW_T1 + HW_GROW)]]
: [['Word', 0, seg(u, HW_T2, HW_T2 + HW_GROW) * (1 - inOut3(seg(u, SHOW, SHOW + 0.6)))], ['Dots', HW_SEED, seg(u, SHOW + 0.1, SHOW + 0.95)]];
const [wc, g] = HW_cv('work');
g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, FW, FH);
L.forEach(([s, sd, a], i) => {
if (a <= 0) return;
g.globalCompositeOperation = i ? 'lighter' : 'source-over'; g.globalAlpha = a;
g.drawImage(HW_base(s, sd, s === 'Dots' ? H : null), 0, 0);
});
g.globalAlpha = 1;
if (H) {
const rad = (60 + HW_HEAT / 100 * 50) * P * HW_SPREAD, amt = on * (0.35 + HW_HEAT / 100 * 0.55);
const v = q => { const c = Math.round(255 * (1 - amt * q)); return `rgb(${c},${c},${c})`; };
const cool = g.createRadialGradient(hx, hy, 0, hx, hy, rad);
cool.addColorStop(0, v(1)); cool.addColorStop(0.45, v(0.6)); cool.addColorStop(1, '#fff');
g.globalCompositeOperation = 'multiply'; g.fillStyle = cool; g.fillRect(0, 0, FW, FH); g.globalCompositeOperation = 'source-over';
}
const src = g.getImageData(0, 0, FW, FH).data, [oc, og] = HW_cv('out');
if (!HW_C.img) HW_C.img = og.createImageData(FW, FH);
const d = HW_C.img.data, R = (95 + HW_HEAT / 100 * 55) * P * HW_SPREAD, R2 = R * R;
for (let y = 0, i = 0; y < FH; y++) {
const dy2 = (y - hy) * (y - hy);
for (let x = 0; x < FW; x++, i += 4) {
const f = src[i], ga = HW_GA[f];
let m = 0;
if (H) { const q = ((x - hx) * (x - hx) + dy2) / R2; if (q < 1) { const t = 1 - q; m = on * t * t * (3 - 2 * t); } }
if (m <= 0) { d[i] = HW_GREY[0]; d[i + 1] = HW_GREY[1]; d[i + 2] = HW_GREY[2]; d[i + 3] = ga; continue; }
const v = f * 4, n = 1 - m;
d[i] = HW_GREY[0] * n + HW_LUT[v] * m; d[i + 1] = HW_GREY[1] * n + HW_LUT[v + 1] * m;
d[i + 2] = HW_GREY[2] * n + HW_LUT[v + 2] * m; d[i + 3] = ga * n + HW_LUT[v + 3] * m;
}
}
og.putImageData(HW_C.img, 0, 0);
k.save(); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high';
k.drawImage(oc, HW_X, HW_Y, HW_W * HW_S, HW_H * HW_S); k.restore();
for (const tc of [HW_T1, HW_T2]) { const p = BN_path(tc, HW_KEYS); ripple(k, p[0], p[1], (u - tc) / 0.6, '255,228,120'); }
if (u > 0.2 && u < 5) cursor(k, hand[0], hand[1], UXB_press(u, HW_T1) + UXB_press(u, HW_T2));
};
const PT_N = 720, PT_W = 480, PT_H = 400, PT_S = 0.5;
const PT_X = (CW - PT_W * PT_S) / 2, PT_Y = (CH - PT_H * PT_S) / 2;
const PT_REACH = 80, PT_FORCE = 60, PT_R = 1.9, PT_FPS = 60, PT_PRESS = 2.8;
const PT_KEYS = [[0, 600, 122], [0.3, 548, 120], [0.75, 380, 92], [1.15, 300, 70], [1.55, 236, 126], [1.95, 262, 64], [2.35, 318, 112],
[2.65, 276, 102], [2.8, 276, 102], [2.95, 276, 102], [3.45, 330, 56], [3.95, 222, 148], [4.35, 330, 150], [4.75, 470, 176], [5.0, 600, 190]];
function PT_outline(s) {
const p = new Path2D(), cx = PT_W / 2, cy = PT_H / 2;
if (s === 'Circle') p.arc(cx, cy, 150, 0, TAU);
else {
const x = cx - 140, y = cy - 140, w = 280, r = 36;
p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + w, r); p.arcTo(x + w, y + w, x, y + w, r); p.arcTo(x, y + w, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath();
}
return p;
}
const PT_HOME = {};
function PT_homes(s) {
if (PT_HOME[s]) return PT_HOME[s];
const c = document.createElement('canvas'); c.width = PT_W; c.height = PT_H;
const g = c.getContext('2d'), path = PT_outline(s);
let area = 0;
for (let y = 1; y < PT_H; y += 2) for (let x = 1; x < PT_W; x += 2) if (g.isPointInPath(path, x, y)) area += 4;
const sp = Math.sqrt(area / PT_N * (2 / Math.sqrt(3))), rowH = sp * Math.sqrt(3) / 2, pts = [];
for (let y = rowH / 2, row = 0; y < PT_H; y += rowH, row++)
for (let x = sp / 2 + (row % 2) * sp / 2; x < PT_W; x += sp) if (g.isPointInPath(path, x, y)) pts.push([x, y]);
const hx = new Float64Array(PT_N), hy = new Float64Array(PT_N);
for (let i = 0; i < PT_N; i++) { const q = pts[Math.floor(i * pts.length / PT_N)]; hx[i] = q[0]; hy[i] = q[1]; }
const order = PT_byAngle(hx, hy);
return (PT_HOME[s] = { hx, hy, order });
}
const PT_byAngle = (xs, ys) => Array.from(xs, (x, i) => [Math.atan2(ys[i] - PT_H / 2, x - PT_W / 2), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function PT_become(st, s) {
const H = PT_homes(s), a = PT_byAngle(st.x, st.y);
a.forEach((di, j) => { st.hx[di] = H.hx[H.order[j]]; st.hy[di] = H.hy[H.order[j]]; });
}
function PT_hand(t) {
const p = BN_path(t, PT_KEYS), x = (p[0] - PT_X) / PT_S, y = (p[1] - PT_Y) / PT_S;
return x >= 0 && x <= PT_W && y >= 0 && y <= PT_H ? [x, y] : null;
}
const PT_arr = () => ({ x: new Float64Array(PT_N), y: new Float64Array(PT_N), vx: new Float64Array(PT_N), vy: new Float64Array(PT_N), hx: new Float64Array(PT_N), hy: new Float64Array(PT_N), busy: false });
const PT_copy = (a, b) => { for (const key of ['x', 'y', 'vx', 'vy', 'hx', 'hy']) b[key].set(a[key]); b.busy = a.busy; return b; };
function PT_step(st, f, dt) {
const t = f / PT_FPS, R = PT_REACH, S = PT_FORCE / 100 * 11;
if (f === Math.round(PT_PRESS * PT_FPS)) {
const p = PT_hand(PT_PRESS), K = 0.4 + PT_FORCE / 100 * 1.2;
if (p) for (let i = 0; i < PT_N; i++) {
const dx = st.x[i] - p[0], dy = st.y[i] - p[1], dd = Math.hypot(dx, dy);
if (dd > 200 || dd < 0.01) continue;
const g = (1 - dd / 200) * 30 * K; st.vx[i] += dx / dd * g; st.vy[i] += dy / dd * g;
}
PT_become(st, 'Square'); st.busy = true;
}
if (f === Math.round(SHOW * PT_FPS)) { PT_become(st, 'Circle'); st.busy = true; }
const h = PT_hand(t);
if (!h && !st.busy) return;
let busy = !!h;
const damp = Math.pow(0.84, dt);
for (let i = 0; i < PT_N; i++) {
let vx = st.vx[i], vy = st.vy[i];
if (h) {
const dx = st.x[i] - h[0], dy = st.y[i] - h[1], dd = Math.hypot(dx, dy);
if (dd < R && dd > 0.01) { const g = (1 - dd / R) ** 2 * S; vx += dx / dd * g * dt; vy += dy / dd * g * dt; }
}
vx = (vx + (st.hx[i] - st.x[i]) * 0.05 * dt) * damp; vy = (vy + (st.hy[i] - st.y[i]) * 0.05 * dt) * damp;
let x = st.x[i] + vx * dt, y = st.y[i] + vy * dt;
if (Math.abs(st.hx[i] - x) < 0.05 && Math.abs(st.hy[i] - y) < 0.05 && Math.abs(vx) < 0.02 && Math.abs(vy) < 0.02) { x = st.hx[i]; y = st.hy[i]; vx = vy = 0; }
else busy = true;
st.x[i] = x; st.y[i] = y; st.vx[i] = vx; st.vy[i] = vy;
}
st.busy = busy;
}
const PT_SNAP = [], PT_EVERY = 24, PT_WORK = PT_arr();
function PT_sim(u) {
if (!PT_SNAP.length) {
const s0 = PT_arr(), C = PT_homes('Circle');
s0.x.set(C.hx); s0.hx.set(C.hx); s0.y.set(C.hy); s0.hy.set(C.hy); PT_SNAP.push(s0);
}
const n = u * PT_FPS, whole = Math.floor(n), j = Math.floor(whole / PT_EVERY);
while (PT_SNAP.length <= j) {
const m = PT_SNAP.length, s = PT_copy(PT_SNAP[m - 1], PT_arr());
for (let f = (m - 1) * PT_EVERY; f < m * PT_EVERY; f++) PT_step(s, f, 1);
PT_SNAP.push(s);
}
const st = PT_copy(PT_SNAP[j], PT_WORK);
for (let f = j * PT_EVERY; f < whole; f++) PT_step(st, f, 1);
if (n > whole) PT_step(st, whole, n - whole);
return st;
}
const PT_HUES = 24;
let PT_BAND = null, PT_BG = null;
function PT_bands() {
if (PT_BAND) return PT_BAND;
const C = PT_homes('Circle'), b = Array.from({ length: PT_HUES }, () => []);
for (let i = 0; i < PT_N; i++) {
const a = Math.atan2(C.hy[i] - PT_H / 2, C.hx[i] - PT_W / 2) / TAU + 0.5;
b[Math.min(PT_HUES - 1, Math.floor(a * PT_HUES))].push(i);
}
return (PT_BAND = b);
}
CELLS[69] = (k, w, h, u) => {
if (!PT_BG) { PT_BG = k.createLinearGradient(0, 0, CW, CH); PT_BG.addColorStop(0, '#1A1663'); PT_BG.addColorStop(1, '#0B0A33'); }
k.fillStyle = PT_BG; k.fillRect(0, 0, CW, CH);
const st = PT_sim(u), land = inOut3(seg(u, SHOW + 0.5, SHOW + 0.9)), r = PT_R;
k.save(); k.translate(PT_X, PT_Y); k.scale(PT_S, PT_S);
PT_bands().forEach((band, bi) => {
k.fillStyle = `hsl(${Math.round(bi * 360 / PT_HUES + 200) % 360}, 92%, 64%)`; k.beginPath();
for (const i of band) {
const x = mix(st.x[i], st.hx[i], land), y = mix(st.y[i], st.hy[i], land);
const vx = st.vx[i] * (1 - land), vy = st.vy[i] * (1 - land), sp = Math.hypot(vx, vy);
if (sp < 0.3) { k.moveTo(x + r, y); k.arc(x, y, r, 0, TAU); }
else {
const s = Math.min(2.6, 1 + sp * 0.12), rot = Math.atan2(vy, vx);
k.moveTo(x + Math.cos(rot) * r * s, y + Math.sin(rot) * r * s); k.ellipse(x, y, r * s, r / Math.sqrt(s), rot, 0, TAU);
}
}
k.fill();
});
k.restore();
const p = BN_path(PT_PRESS, PT_KEYS);
ripple(k, p[0], p[1], (u - PT_PRESS) / 0.6, '255,255,255');
if (u > 0.2 && u < 5) { const c = BN_path(u, PT_KEYS); cursor(k, c[0], c[1], UXB_press(u, PT_PRESS)); }
};
const CM_KINDS = [['sys', 'System', 4.2, '#FFB020'], ['tools', 'Tools', 12.8, '#A06BFF'], ['files', 'Files', 46.1, '#4C8DFF'], ['chat', 'Chat', 108.6, '#22D3C5'], ['mem', 'Memory', 3.9, '#FF5C9A']];
const CM_ORDER = [3, 2, 1, 0, 4];
const CM_COMPACT = 30.4, CM_WIN = 200, CM_CLICK = 4.0, CM_FOLD = 0.82, CM_GIVE_T = 0.76;
const CM_X = 16, CM_Y = 6, CM_W = 507, CM_H = 196, CM_PAD = 16;
const CM_BX = CM_X + CM_PAD, CM_BW = CM_W - CM_PAD * 2, CM_BY = 102, CM_BH = 40, CM_GAP = 3;
const CM_INK = '#FFFFFF', CM_SLAB = '#0F3B37', CM_MINT = '#9FF0D2';
const CM_tint = p => UXB_mix(CM_SLAB, CM_INK, p);
let CM_BG = null;
const CM_EASE = UXA_bz(0.25, 0.1, 0.25, 1), CM_FOLDZ = UXA_bz(0.65, 0, 0.2, 1), CM_GIVEZ = UXA_bz(0.33, 0, 0.2, 1);
const CM_POP = UXA_bz(0.34, 1.45, 0.64, 1), CM_CHIPZ = UXA_bz(0.34, 1.56, 0.64, 1), CM_ACTZ = UXA_bz(0.22, 1, 0.36, 1);
const CM_KEYS = [[0, 572, 30], [0.3, 548, 44], [0.62, 436, 68], [0.95, 431, 122], [1.5, 431, 122], [1.72, 418, 84], [2.05, 338, 124], [2.6, 338, 124],
[2.95, 172, 126], [3.4, 172, 126], [3.82, 470, 37], [4.22, 470, 37], [4.7, 580, 24]];
const CM_chat = u => u < SHOW ? mix(108.6, CM_COMPACT, CM_FOLDZ(seg(u, CM_CLICK, CM_CLICK + CM_FOLD))) : mix(CM_COMPACT, 108.6, CM_FOLDZ(seg(u, SHOW, SHOW + CM_FOLD)));
const CM_compact = u => u >= CM_CLICK && u < SHOW;
function CM_segs(u) {
const g = CM_ORDER.map(ci => (ci === 3 ? CM_chat(u) : CM_KINDS[ci][2]));
g.push(CM_WIN - g.reduce((a, b) => a + b, 0));
const free = CM_BW - CM_GAP * 5; let x = CM_BX;
return g.map(v => { const w = Math.max(3, free * v / CM_WIN), r = [x, w]; x += w + CM_GAP; return r; });
}
let CM_TL = null;
function CM_timeline() {
if (CM_TL) return CM_TL;
const hot = [[-1, -1]], text = [];
let h = -1, inBar = false;
for (let i = 0; i <= CYC * 240; i++) {
const t = i / 240, p = BN_path(t, CM_KEYS), on = t > 0.2 && t < 4.75;
const now = on && p[1] >= CM_BY && p[1] <= CM_BY + CM_BH && p[0] >= CM_BX && p[0] <= CM_BX + CM_BW;
let nh = h;
if (now) {
CM_segs(t).forEach(([x, w], n) => { if (p[0] >= x && p[0] <= x + w) nh = n < 5 ? CM_ORDER[n] : -1; });
} else if (inBar) nh = -1;
inBar = now;
if (nh !== h) { h = nh; hot.push([t, h]); }
}
const show = u => {
let hh = -1; for (const [t, v] of hot) if (t <= u) hh = v;
const c = CM_compact(u), size = ci => (ci === 3 && c ? CM_COMPACT : CM_KINDS[ci][2]);
const v = hh >= 0 ? size(hh) : [0, 1, 2, 3, 4].reduce((a, ci) => a + size(ci), 0);
return [v, hh];
};
const ts = [...hot.map(e => e[0]).filter(t => t >= 0), CM_CLICK, SHOW].sort((a, b) => a - b);
let last = show(0)[0];
text.push([-1, last.toFixed(1) + 'K', true]);
for (const t of ts) { const v = show(t)[0]; if (v.toFixed(1) !== last.toFixed(1)) { text.push([t, v.toFixed(1) + 'K', v > last]); last = v; } }
return (CM_TL = { hot, text, show });
}
function CM_figure(k, u, x0, base, TL) {
const F = UXB_f(500, 30), em = 30, ls = -0.9;
k.save(); k.font = F;
const adv = c => (/[0-9]/.test(c) ? k.measureText('0').width : k.measureText(c).width) + ls;
const lay = s => { const xs = []; let x = x0; for (const c of s) { xs.push(x); x += adv(c); } return [xs, x - x0]; };
let ei = 0; for (let i = 0; i < TL.text.length; i++) if (TL.text[i][0] <= u) ei = i;
const [t1, s1, up] = TL.text[ei], [xs1, w1] = lay(s1);
const glyph = (c, x, dy, a, b) => {
if (a <= 0.003) return;
k.globalAlpha = clamp(a); if (b > 0.05) k.filter = `blur(${b.toFixed(2)}px)`;
k.fillStyle = CM_INK; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillText(c, x, base + dy);
k.filter = 'none';
};
const inA = (place, s, te, upw, at) => {
const i = s.length - 1 - place, e = CM_POP(seg(at, te + i * 0.07, te + i * 0.07 + 0.5));
return [(upw ? 0.18 : -0.18) * em * (1 - e), e, 2 * (1 - e)];
};
const changedAt = (place, upto) => {
for (let j = upto; j > 0; j--) {
const a = TL.text[j - 1][1], b = TL.text[j][1], ca = a[a.length - 1 - place], cb = b[b.length - 1 - place];
if (ca !== cb) return j;
}
return 0;
};
const L = Math.max(s1.length, ei > 0 ? TL.text[ei - 1][1].length : 0);
for (let place = 0; place < L; place++) {
const i = s1.length - 1 - place, c = i >= 0 ? s1[i] : null;
const j = changedAt(place, ei);
if (c !== null) {
if (!/[0-9]/.test(c) || j === 0) glyph(c, xs1[i], 0, 1, 0);
else { const [dy, a, b] = inA(place, TL.text[j][1], TL.text[j][0], TL.text[j][2], u); glyph(c, xs1[i], dy, a, b); }
}
if (j > 0) {
const [, s0] = TL.text[j - 1], i0 = s0.length - 1 - place;
if (i0 >= 0) {
const c0 = s0[i0], [xs0] = lay(s0), f = seg(u, TL.text[j][0], TL.text[j][0] + 0.16);
if (f < 1) {
let a0 = 1, d0 = 0;
if (/[0-9]/.test(c0)) { const k0 = changedAt(place, j - 1); if (k0 > 0) { const r = inA(place, s0, TL.text[k0][0], TL.text[k0][2], TL.text[j][0]); d0 = r[0]; a0 = r[1]; } }
glyph(c0, xs0[i0], d0, a0 * (1 - out3(f)), 2 * out3(f));
}
}
}
}
k.restore();
return w1;
}
function CM_give(t, give) {
const p = t / CM_GIVE_T;
if (p <= 0 || p >= 1) return 1;
if (p < 0.38) return mix(1, give, CM_GIVEZ(p / 0.38));
if (p < 0.72) return mix(give, 1.03, CM_GIVEZ((p - 0.38) / 0.34));
return mix(1.03, 1, CM_GIVEZ((p - 0.72) / 0.28));
}
CELLS[70] = (k, w, h, u) => {
const TL = CM_timeline();
if (!CM_BG) { CM_BG = k.createLinearGradient(0, 0, CW, CH); CM_BG.addColorStop(0, '#DDFBEF'); CM_BG.addColorStop(1, '#B8F0DB'); }
k.fillStyle = CM_BG; k.fillRect(0, 0, CW, CH);
k.save(); k.shadowColor = 'rgba(12,70,60,.28)'; k.shadowBlur = 14; k.shadowOffsetY = 4;
k.fillStyle = CM_SLAB; rr(k, CM_X, CM_Y, CM_W, CM_H, 20); k.fill(); k.restore();
const [, hh] = TL.show(u);
txt(k, 'Context', CM_BX, CM_Y + CM_PAD + 14, UXB_f(500, 16), CM_INK, 'left', 'middle');
const quiet = UXB_ramp(u, [[0, 0], [CM_CLICK, 1], [SHOW, 0]], 0.22, CM_EASE);
const lab = CM_compact(u) ? 'Undo' : 'Compact';
k.save(); k.font = UXB_f(500, 13); const bw = k.measureText(lab).width + 24; k.restore();
const bx = CM_BX + CM_BW - bw, by = CM_Y + CM_PAD, act = UXB_ramp(u, [[0, 1], [CM_CLICK - 0.08, 0.96], [CM_CLICK, 1]], 0.24, CM_ACTZ);
k.save(); k.translate(bx + bw / 2, by + 14); k.scale(act, act);
k.fillStyle = rgba(lerpC(UXB_rgb(CM_MINT), CM_tint(0.10), quiet), 1); rr(k, -bw / 2, -14, bw, 28, 14); k.fill();
txt(k, lab, 0, 0.5, UXB_f(500, 13), rgba(lerpC(UXB_rgb(CM_SLAB), CM_tint(0.64), quiet), 1), 'center', 'middle');
k.restore();
const base = 86, nw = CM_figure(k, u, CM_BX, base, TL);
txt(k, hh >= 0 ? CM_KINDS[hh][1] : `of ${CM_WIN}K`, CM_BX + nw + 6, base, UXB_f(400, 13), rgba(hh >= 0 ? UXB_rgb(CM_KINDS[hh][3]) : CM_tint(0.6), 1), 'left', 'alphabetic');
const segs = CM_segs(u), dimEv = id => TL.hot.map(([t, v]) => [t, v >= 0 && v !== id ? 0.22 : 1]);
const dimRoom = TL.hot.map(([t, v]) => [t, v >= 0 ? 0.22 : 1]);
const wave = u < SHOW ? u - CM_CLICK : u - SHOW;
segs.forEach(([x, sw], n) => {
const room = n === 5, ci = room ? -1 : CM_ORDER[n];
const a = UXB_ramp(u, room ? dimRoom : dimEv(ci), 0.22, CM_EASE);
const sy = room ? 1 : CM_give(wave - n * 0.055, ci === 3 ? 0.78 : 0.93), hh2 = CM_BH * sy;
const rl = n === 0 ? 6 : 2, rrr = room ? 6 : 2, y = CM_BY + (CM_BH - hh2) / 2;
k.globalAlpha = a; k.fillStyle = room ? rgba(CM_tint(0.12), 1) : CM_KINDS[ci][3];
k.beginPath(); k.roundRect(x, y, sw, hh2, [rl, rrr, rrr, rl]); k.fill();
k.globalAlpha = 1;
});
let cx = CM_BX;
const cy = CM_BY + CM_BH + 12;
for (const ci of CM_ORDER) {
const [id, name, , col] = CM_KINDS[ci];
k.save(); k.font = UXB_f(400, 13); const cw = k.measureText(name).width + 40; k.restore();
const onEv = TL.hot.map(([t, v]) => [t, v === ci ? 1 : 0]);
const bg = UXB_ramp(u, onEv, 0.16, CM_EASE), sc = UXB_ramp(u, onEv.map(([t, v]) => [t, v ? 0.975 : 1]), 0.26, CM_CHIPZ);
k.save(); k.translate(cx + cw / 2, cy + 16); k.scale(sc, sc);
k.fillStyle = rgba(CM_tint(mix(0.09, 0.18, bg)), 1); rr(k, -cw / 2, -16, cw, 32, 16); k.fill();
k.fillStyle = col; rr(k, -cw / 2 + 12, -4, 8, 8, 2); k.fill();
txt(k, name, -cw / 2 + 28, 0.5, UXB_f(400, 13), CM_INK, 'left', 'middle');
k.restore();
cx += cw + 6;
void id;
}
ripple(k, 470, 37, (u - CM_CLICK) / 0.6, '255,255,255');
if (u > 0.2 && u < 4.75) { const p = BN_path(u, CM_KEYS); cursor(k, p[0], p[1], UXB_press(u, CM_CLICK)); }
};
const SB_DATA = [
[350, 378, 144, 238, 8], [526, 389, 126, 334, 8], [508, 270, 256, 179, 6], [686, 423, 263, 304, 6], [561, 322, 151, 406, 5],
[195, 178, 115, 131, 6], [703, 321, 236, 187, 9], [376, 322, 202, 331, 4], [584, 502, 163, 200, 11], [573, 277, 195, 326, 7],
[321, 270, 188, 337, 8], [340, 187, 115, 184, 6], [211, 141, 145, 149, 4], [647, 455, 131, 157, 6], [462, 384, 257, 311, 8],
[710, 323, 249, 335, 12], [416, 316, 172, 163, 11], [726, 386, 271, 291, 11], [267, 187, 156, 192, 3], [231, 243, 112, 113, 5],
];
const SB_CATS = ['Direct', 'Search', 'Social', 'Email'];
const SB_COL = ['#a78bfa', '#38bdf8', '#34d399', '#fbbf24'].map(UXB_rgb), SB_ALERT = UXB_rgb('#ff6b6b');
const SB_INK = '#f4f6ff', SB_CARD = UXB_rgb('#161c33'), SB_MUTE = 'rgba(214,222,255,.62)', SB_SOFT = 'rgba(226,232,255,.82)';
const SB_FAINT = 'rgba(214,222,255,.45)', SB_EDGE = 'rgba(255,255,255,.12)';
const SB_X = 14, SB_Y = 12, SB_W = 511, SB_H = 184;
const SB_PL = 190, SB_PT = 28, SB_PW = 319, SB_CH = 104, SB_BH = 22, SB_SEG = 2, SB_LIFT = 2, SB_TIPW = 132, SB_TIPH = 96;
const SB_N = SB_DATA.length, SB_GAP = Math.max(1, Math.min(6, (SB_PW - 3 * SB_N) / (SB_N - 1)));
const SB_BW = (SB_PW - SB_GAP * (SB_N - 1)) / SB_N, SB_R = Math.min(2.5, SB_BW / 2);
const SB_GROW = 0.15, SB_GDUR = 0.6, SB_STAG = 0.014, SB_FADE = 0.16;
const SB_KEYS = [[0, 120, 250], [0.3, 120, 250], [1.1, 200, 128], [1.55, 250, 126], [1.85, 250, 126], [2.55, 352, 128], [2.85, 352, 128],
[3.55, 446, 129], [3.85, 446, 129], [4.25, 500, 128], [4.7, 575, 172]];
const SB_ezGrow = UXA_bz(0.22, 1, 0.36, 1), SB_ezCss = UXA_bz(0.25, 0.1, 0.25, 1);
const SB_fmt = v => Math.round(v).toLocaleString('en-US');
const SB_day = i => (i < 9 ? `Sep ${22 + i}` : `Oct ${i - 8}`);
const SB_LAY = (() => {
const tot = SB_DATA.map(d => d[0] + d[1] + d[2] + d[3]), maxT = Math.max(...tot), maxE = Math.max(...SB_DATA.map(d => d[4]));
const sc = (SB_CH - SB_LIFT - 2 - SB_SEG * 3) / maxT;
return SB_DATA.map((d, i) => {
let y = 0; const segs = [];
for (let c = 0; c < 4; c++) { const h = Math.max(2, d[c] * sc); segs.push([y, h]); y += h + SB_SEG; }
return { segs, top: y - SB_SEG, esc: Math.max(3, d[4] / maxE * (SB_BH - SB_LIFT - 2)), tot: tot[i] };
});
})();
const SB_TOTAL = SB_LAY.reduce((s, l) => s + l.tot, 0);
const SB_at = u => {
const [x, y] = BN_path(u, SB_KEYS);
if (x < SB_PL || x >= SB_PL + SB_PW || y < SB_PT || y > SB_PT + SB_CH + 1 + SB_BH) return -1;
return clamp(Math.floor((x - SB_PL) / SB_PW * SB_N), 0, SB_N - 1);
};
const SB_tgt = i => {
const L = SB_LAY[i], left = i * (SB_BW + SB_GAP), right = left + SB_BW + 8;
const tx = right + SB_TIPW <= SB_PW || left - 8 - SB_TIPW < 0 ? Math.min(SB_PW - SB_TIPW, right) : left - 8 - SB_TIPW;
return [left - 3, SB_CH - SB_LIFT - L.top - 3, L.top + SB_LIFT + 1 + SB_LIFT + L.esc + 6, tx];
};
const SB_W0 = Math.sqrt(380), SB_ZT = 34 / (2 * SB_W0), SB_WD = SB_W0 * Math.sqrt(1 - SB_ZT * SB_ZT);
const SB_spring = t => (t <= 0 ? 0 : 1 - Math.exp(-SB_ZT * SB_W0 * t) * (Math.cos(SB_WD * t) + SB_ZT * SB_W0 / SB_WD * Math.sin(SB_WD * t)));
let SB_TAB = null;
function SB_tab() {
if (SB_TAB) return SB_TAB;
const ch = UXB_changes(SB_at), on = ch.filter(c => c[1] >= 0);
const dim = [];
for (let i = 0; i < SB_N; i++) dim.push(ch.map(([t, v]) => [t, v >= 0 && v !== i ? 1 : 0]));
SB_TAB = { ch, dim, vis: ch.map(([t, v]) => [t, v >= 0 ? 1 : 0]), first: on[0], moves: on.slice(1) };
return SB_TAB;
}
function SB_text(k, s, x, y, size, w, col, al = 'left') { txt(k, s, x, y, UXB_f(w, size), col, al); }
CELLS[71] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#3b2a8f'); bg.addColorStop(1, '#0f4c81');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
k.save(); k.shadowColor = 'rgba(8,10,40,.45)'; k.shadowBlur = 18; k.shadowOffsetY = 6;
k.fillStyle = rgba(SB_CARD, 1); rr(k, SB_X, SB_Y, SB_W, SB_H, 20); k.fill(); k.restore();
k.strokeStyle = SB_EDGE; k.lineWidth = 1; rr(k, SB_X + 0.5, SB_Y + 0.5, SB_W - 1, SB_H - 1, 20); k.stroke();
const T = SB_tab();
SB_text(k, 'Traffic', 30, 41, 14, 500, SB_INK);
SB_text(k, `Last ${SB_N} days`, 30, 58, 12, 400, SB_MUTE);
k.font = UXB_f(500, 30); const nw = k.measureText(SB_fmt(SB_TOTAL)).width;
SB_text(k, SB_fmt(SB_TOTAL), 30, 112, 30, 500, SB_INK);
SB_text(k, 'visits', 30 + nw + 8, 112, 13, 400, SB_MUTE);
k.fillStyle = 'rgba(255,255,255,.08)'; rr(k, 30, 148, 108, 32, 10); k.fill();
k.fillStyle = '#a78bfa'; rr(k, 32, 150, 52, 28, 8); k.fill();
SB_text(k, 'Day', 58, 168, 12, 600, '#1b1340', 'center'); SB_text(k, 'Week', 112, 168, 12, 500, SB_MUTE, 'center');
const base = SB_PT + SB_CH;
k.fillStyle = 'rgba(255,255,255,.18)'; k.fillRect(SB_PL, base, SB_PW, 1);
const back = fadeIn(u);
for (let i = 0; i < SB_N; i++) {
const L = SB_LAY[i], x = SB_PL + i * (SB_BW + SB_GAP), g = SB_ezGrow(seg(u, SB_GROW + i * SB_STAG, SB_GROW + i * SB_STAG + SB_GDUR)) * back;
if (g <= 0.002) continue;
const dm = 0.62 * UXB_ramp(u, T.dim[i], SB_FADE, SB_ezCss);
for (let c = 0; c < 4; c++) {
const [b0, hh] = L.segs[c], y1 = base - SB_LIFT - b0 * g, y0 = y1 - hh * g;
k.fillStyle = rgba(lerpC(SB_COL[c], SB_CARD, dm), 1); rr(k, x, y0, SB_BW, y1 - y0, SB_R); k.fill();
}
k.fillStyle = rgba(lerpC(SB_ALERT, SB_CARD, dm), 1); rr(k, x, base + 1 + SB_LIFT, SB_BW, L.esc * g, SB_R); k.fill();
}
SB_text(k, SB_day(0), SB_PL, 174, 11, 400, SB_FAINT);
SB_text(k, SB_day(SB_N - 1), SB_PL + SB_PW, 174, 11, 400, SB_FAINT, 'right');
const vis = UXB_ramp(u, T.vis, SB_FADE, SB_ezCss);
if (vis > 0.002 && T.first) {
const p = SB_tgt(T.first[1]).slice();
let cur = T.first[1];
for (const [t, v] of T.moves) {
if (t > u) break;
const a = SB_tgt(cur), b = SB_tgt(v), s = SB_spring(u - t);
for (let j = 0; j < 4; j++) p[j] += (b[j] - a[j]) * s;
cur = v;
}
let at = -1; for (const [t, v] of T.ch) { if (t > u) break; if (v >= 0) at = v; }
k.save(); k.globalAlpha = vis;
k.strokeStyle = 'rgba(255,255,255,.75)'; k.lineWidth = 1.5; rr(k, SB_PL + p[0] + 0.75, SB_PT + p[1] + 0.75, SB_BW + 4.5, p[2] - 1.5, SB_R + 2.25); k.stroke();
const tx = SB_PL + p[3], ty = SB_PT, d = SB_DATA[at], L = SB_LAY[at];
k.save(); k.shadowColor = 'rgba(4,6,24,.5)'; k.shadowBlur = 12; k.shadowOffsetY = 4;
k.fillStyle = '#252d4f'; rr(k, tx, ty, SB_TIPW, SB_TIPH, 10); k.fill(); k.restore();
k.strokeStyle = 'rgba(255,255,255,.16)'; k.lineWidth = 1; rr(k, tx + 0.5, ty + 0.5, SB_TIPW - 1, SB_TIPH - 1, 10); k.stroke();
SB_text(k, SB_day(at), tx + 11, ty + 21, 12, 400, SB_MUTE);
SB_text(k, SB_fmt(L.tot), tx + SB_TIPW - 11, ty + 21, 12, 500, SB_INK, 'right');
const top2 = [0, 1, 2, 3].sort((a, b) => d[b] - d[a]).slice(0, 2);
const rows = top2.map(c => [SB_COL[c], SB_CATS[c], SB_fmt(d[c])]).concat([[SB_ALERT, 'Bounced', String(d[4])]]);
rows.forEach(([col, name, val], r) => {
const ry = ty + 31 + r * 20;
k.fillStyle = rgba(col, 1); rr(k, tx + 11, ry + 4, 8, 8, 2); k.fill();
SB_text(k, name, tx + 25, ry + 12, 12, 400, SB_SOFT);
SB_text(k, val, tx + SB_TIPW - 11, ry + 12, 12, 400, SB_INK, 'right');
});
k.restore();
}
if (u > 0.2 && u < 4.9) { const [px, py] = BN_path(u, SB_KEYS); cursor(k, px, py); }
};
const TS_W = 300, TS_H = 56, TS_N = 3, TS_PEEK = 14, TS_GAP = 10, TS_R = 20;
const TS_LISTH = TS_N * TS_H + (TS_N - 1) * TS_GAP, TS_STACKH = TS_H + (TS_N - 1) * TS_PEEK;
const TS_FX = (CW - TS_W) / 2, TS_FY = (CH - TS_LISTH) / 2;
const TS_FADE = 0.22;
const TS_INK = '#2a1620', TS_MUTE = '#7a5a66', TS_WASH = UXB_rgb('#f8d3dc'), TS_CARD = UXB_rgb('#fffaf8');
const TS_TOASTS = [
['error', 'Payment declined', 'Try another card.', 'Retry'],
['info', 'Kai joined your bench', 'They can comment and copy.', ''],
['success', 'brand-kit.zip uploaded', 'Saved to Launch week.', ''],
];
const TS_ICOL = { success: '#16a34a', error: '#e5484d', info: '#3b82f6' };
const TS_KEYS = [[0, 600, 196], [0.3, 572, 186], [1.2, TS_FX + TS_W, 128], [1.75, 318, 106], [2.35, 318, 106],
[2.8, TS_FX + TS_W - 27, 104], [3.3, TS_FX + TS_W - 27, 104], [3.8, TS_FX + TS_W, 150], [4.45, 590, 200]];
const TS_place = (k, open) => (open
? [(TS_LISTH - TS_LISTH) / 2 + (TS_N - 1 - k) * (TS_H + TS_GAP), 1]
: [(TS_LISTH - TS_STACKH) / 2 + (TS_N - 1 - k) * TS_PEEK, 1 - k * 0.05]);
const TS_inFrame = u => { const [x, y] = BN_path(u, TS_KEYS); return x >= TS_FX && x < TS_FX + TS_W && y >= TS_FY && y < TS_FY + TS_LISTH ? 1 : 0; };
const TS_geo = (i, op) => { const [y0, s0] = TS_place(i, false), [y1, s1] = TS_place(i, true); return [TS_FY + mix(y0, y1, op), mix(s0, s1, op)]; };
const TS_W0 = Math.sqrt(380), TS_ZT = 34 / (2 * TS_W0), TS_WD = TS_W0 * Math.sqrt(1 - TS_ZT * TS_ZT);
const TS_spring = t => (t <= 0 ? 0 : 1 - Math.exp(-TS_ZT * TS_W0 * t) * (Math.cos(TS_WD * t) + TS_ZT * TS_W0 / TS_WD * Math.sin(TS_WD * t)));
let TS_TAB = null;
function TS_tab() {
if (TS_TAB) return TS_TAB;
const ch = UXB_changes(TS_inFrame);
TS_TAB = { ch, ons: ch.slice(1) };
TS_TAB.hov = TS_TOASTS.map((_, i) => UXB_changes(u => { if (u <= 0.2 || u >= 4.6) return 0;
const [px, py] = BN_path(u, TS_KEYS), [y, s] = TS_geo(i, TS_open(u)), lx = (px - TS_FX - TS_W / 2) / s + TS_W / 2, ly = (py - y) / s;
return Math.hypot(lx - (TS_W - 12 - 14), ly - TS_H / 2) < 14 ? 1 : 0; }));
return TS_TAB;
}
const TS_open = u => { let v = 0; for (const [t, s] of TS_tab().ons) v += (s ? 1 : -1) * TS_spring(u - t); return v; };
function TS_icon(k, kind, x, y) {
k.fillStyle = TS_ICOL[kind]; rr(k, x - 15, y - 15, 30, 30, 9); k.fill();
k.strokeStyle = '#ffffff'; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath();
if (kind === 'error') { k.moveTo(x - 2.5, y - 2.5); k.lineTo(x + 2.5, y + 2.5); k.moveTo(x + 2.5, y - 2.5); k.lineTo(x - 2.5, y + 2.5); }
else if (kind === 'success') { k.moveTo(x - 3, y); k.lineTo(x - 0.8, y + 2.3); k.lineTo(x + 3.2, y - 2); }
else { k.moveTo(x, y + 3.2); k.lineTo(x, y - 0.2); k.moveTo(x, y - 3.2); k.lineTo(x + 0.01, y - 3.2); }
k.stroke();
}
CELLS[72] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#ffc9a8'); bg.addColorStop(1, '#ff9ec4');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const T = TS_tab(), op = TS_open(u), show = UXB_ramp(u, T.ch, TS_FADE, UXA_bz(0.25, 0.1, 0.25, 1));
const [px, py] = BN_path(u, TS_KEYS);
for (let i = TS_N - 1; i >= 0; i--) {
const [y, s] = TS_geo(i, op);
const front = i === 0, tuck = front ? 0 : 1 - show, [kind, title, body, act] = TS_TOASTS[i];
k.save(); k.translate(TS_FX + TS_W / 2, y); k.scale(s, s); k.translate(-TS_W / 2, 0);
k.save(); k.shadowColor = 'rgba(150,40,80,.22)'; k.shadowBlur = 14; k.shadowOffsetY = 4;
k.fillStyle = rgba(lerpC(TS_CARD, TS_WASH, tuck), 1); rr(k, 0, 0, TS_W, TS_H, TS_R); k.fill(); k.restore();
k.save(); rr(k, 0, 0, TS_W, TS_H, TS_R); k.clip(); k.globalAlpha = front ? 1 : show;
k.fillStyle = TS_ICOL[kind]; k.fillRect(0, 0, 5, TS_H); k.restore();
const ca = front ? 1 : show;
if (ca > 0.01) {
k.globalAlpha = ca;
TS_icon(k, kind, 16 + 15, TS_H / 2);
const tx = 16 + 30 + 12, xr = TS_W - 12 - 28;
let right = xr - 12;
if (act) {
k.font = UXB_f(500, 13); const bw = k.measureText(act).width + 24; right = xr - 12 - bw;
k.fillStyle = 'rgba(229,72,77,.14)'; rr(k, right, TS_H / 2 - 14, bw, 28, 14); k.fill();
txt(k, act, right + bw / 2, TS_H / 2 + 4.5, UXB_f(600, 13), '#c42f3a', 'center');
right -= 12;
}
txt(k, title, tx, TS_H / 2 - 3, UXB_f(500, 14), TS_INK);
txt(k, body, tx, TS_H / 2 + 15, UXB_f(400, 13), TS_MUTE);
const cx = xr + 14, cy = TS_H / 2, hov = UXB_ramp(u, T.hov[i], 0.16, UXA_bz(0.25, 0.1, 0.25, 1));
if (hov > 0.003) { k.fillStyle = `rgba(248,211,220,${hov})`; k.beginPath(); k.arc(cx, cy, 14, 0, TAU); k.fill(); }
k.strokeStyle = rgba(UXB_mix(TS_MUTE, TS_INK, hov), 1); k.lineWidth = 2; k.lineCap = 'round';
k.beginPath(); k.moveTo(cx - 4, cy - 4); k.lineTo(cx + 4, cy + 4); k.moveTo(cx + 4, cy - 4); k.lineTo(cx - 4, cy + 4); k.stroke();
k.globalAlpha = 1;
}
k.restore();
}
if (u > 0.2 && u < 4.6) cursor(k, px, py);
};
const ER_SET = [['👍', 'Nice', 'nod'], ['🎉', 'Celebrate', 'confetti'], ['👀', 'Looking', 'glance'], ['✅', 'Done', 'tick'], ['🚀', 'Ship it', 'launch'], ['🔥', 'Fire', 'flicker']];
const ER_EMO = 34, ER_PILLW = ER_EMO * ER_SET.length + 12, ER_MH = 48, ER_R = 20, ER_MAG = 1 + 50 / 100 * 0.34;
const ER_X0 = 120, ER_MY = 56, ER_RY = ER_MY + ER_MH + 8, ER_CHIPH = 36;
const ER_MSG = 'Shipped the new onboarding flow';
const ER_OPEN = 1.0, ER_PICK = 2.8, ER_FLY = 0.6, ER_LAND = ER_PICK + ER_FLY, ER_PICKI = 4;
const ER_INK = '#17181a', ER_SIG = '#1d3fd8', ER_BUB = '#2f6bff';
const ER_CHIP = [UXB_rgb('#e7defe'), UXB_rgb('#ffe2cc')], ER_MINE = UXB_rgb('#d6e4ff');
const ER_mk = (bounce, dur) => { const z = 1 - bounce, w0 = 6.9 / (z * dur), wd = w0 * Math.sqrt(1 - z * z);
return t => (t <= 0 ? 0 : 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t))); };
const ER_quick = ER_mk(45 / 100 * 0.45, 0.22);
const ER_soft = UXA_bz(0.24, 1.34, 0.38, 1);
const ER_KEYS = [[0, 560, 210], [0.3, 520, 196], [0.8, 0, 130], [1.12, 0, 130], [1.55, 0, 80], [2.3, 0, 80], [2.55, 0, 82], [2.95, 0, 82], [3.6, 300, 176], [4.6, 590, 214]];
let ER_G = null;
function ER_geo() {
if (ER_G) return ER_G;
const c = document.createElement('canvas').getContext('2d');
c.font = UXB_f(400, 16); const textW = c.measureText(ER_MSG).width + 40;
c.font = UXB_f(500, 14); const dw = c.measureText('0').width;
const chipW = 12 + 22 + 8 + dw + 16, chips = [[ER_X0, '🚀', 3], [ER_X0 + chipW + 8, '🔥', 2]];
const addX = ER_X0 + 2 * (chipW + 8) + 18, cy = ER_RY + ER_CHIPH / 2, ex = i => ER_X0 + 8 + i * ER_EMO + ER_EMO / 2;
const keys = ER_KEYS.map(([t, x, y], j) => [t, j === 2 || j === 3 ? addX : j === 4 ? ex(0) : j === 5 ? ex(5) + 6 : j === 6 || j === 7 ? ex(ER_PICKI) : x, j === 2 || j === 3 ? cy : y]);
const on = u => {
if (u < ER_OPEN || u >= ER_PICK) return -1;
const [x, y] = BN_path(u, keys), lx = x - ER_X0;
if (lx < 0 || lx > ER_PILLW || y < ER_MY || y > ER_MY + ER_MH) return -1;
return clamp(Math.floor((lx - 6) / ER_EMO), 0, ER_SET.length - 1);
};
const ch = UXB_changes(on);
const addOn = UXB_changes(u => { const [x, y] = BN_path(u, keys); return (u >= ER_OPEN && u < ER_PICK) || Math.hypot(x - addX, y - cy) < 18 ? 1 : 0; });
ER_G = { textW, chipW, dw, chips, addX, cy, ex, keys, ch, addOn };
return ER_G;
}
function ER_kf(p, frames, ez) {
p = clamp(p);
for (let i = 1; i < frames.length; i++) if (p <= frames[i][0]) {
const a = frames[i - 1], b = frames[i], t = ez((p - a[0]) / (b[0] - a[0]));
return a.slice(1).map((v, j) => mix(v, b[j + 1], t));
}
return frames[frames.length - 1].slice(1);
}
const ER_D = Math.PI / 180, ER_io = UXA_bz(0.42, 0, 0.58, 1), ER_eo = UXA_bz(0, 0, 0.58, 1);
function ER_act(kind, t) {
if (t < 0) return [0, 0, 0, 1, 1, 0];
if (kind === 'launch') { const [x, y, r] = ER_kf(t / 0.64, [[0, 0, 0, 0], [0.3, 2, -7, -12], [0.6, -1, 1, 4], [1, 0, 0, 0]], UXA_bz(0.3, 1.2, 0.4, 1)); return [x, y, r * ER_D, 1, 1, 0]; }
if (kind === 'flicker') { const [a, b] = ER_kf(t / 0.62, [[0, 1, 1], [0.15, 1.18, 1.1], [0.3, 0.94, 1.08], [0.48, 1.1, 0.96], [0.66, 0.98, 1.04], [1, 1, 1]], ER_eo); return [0, 0, 0, a, b, 0]; }
if (kind === 'confetti') { const [s, r] = ER_kf(t / 0.42, [[0, 0.7, -12], [0.5, 1.18, 6], [1, 1, 0]], UXA_bz(0.3, 1.6, 0.4, 1)); return [0, 0, r * ER_D, s, s, 0]; }
if (kind === 'glance') { const [x] = ER_kf(t / 0.7, [[0, 0], [0.25, -2.5], [0.6, 2.5], [1, 0]], ER_io); return [x, 0, 0, 1, 1, 0]; }
if (kind === 'tick') { const [s, r] = ER_kf(t / 0.46, [[0, 0.6, -14], [0.55, 1.2, 4], [1, 1, 0]], UXA_bz(0.3, 1.6, 0.4, 1)); return [0, 0, r * ER_D, s, s, 0]; }
const [r, y] = ER_kf(t / 0.52, [[0, 0, 0], [0.35, -16, -2], [1, 0, 0]], UXA_bz(0.3, 1.4, 0.4, 1)); return [0, y, r * ER_D, 1, 1, 8];
}
function ER_emoji(k, e, kind, x, y, size, sc, t, al = 1) {
if (al <= 0.003) return;
const [dx, dy, r, sx, sy, oy] = ER_act(kind, t), o = Math.max(oy, size * 0.4);
k.save(); k.globalAlpha *= al; k.translate(x + dx, y + dy + o); k.rotate(r); k.scale(sc * sx, sc * sy);
txt(k, e, 0, -o, UXB_f(400, size), ER_INK, 'center', 'middle'); k.restore();
if (t >= 0 && t < 0.56 && kind === 'confetti') {
const cols = ['#f5a524', '#e5484d', '#2f6bff', '#12a150', '#a855f7', '#f5a524'], p = UXA_bz(0.2, 0.8, 0.3, 1)(t / 0.56);
for (let i = 0; i < 6; i++) { const a = (i * 60 + 15) * ER_D, d = 16 * p, s = 3 * (1 - 0.4 * p);
k.globalAlpha = al * (1 - p); k.fillStyle = cols[i]; k.fillRect(x + Math.sin(a) * d - s / 2, y - Math.cos(a) * d - s / 2, s, s); }
k.globalAlpha = 1;
}
if (t >= 0 && t < 0.52 && kind === 'launch') {
const p = ER_eo(t / 0.52), a = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
k.fillStyle = `rgba(23,24,26,${0.2 * a * al})`; k.beginPath(); k.arc(x - size * 0.3 - 5 * p + 3.5, y + size * 0.2 + 6 * p + 3.5, 3.5 * (0.4 + 1.2 * p), 0, TAU); k.fill();
}
}
const ER_ICON = ['M22 11v1a10 10 0 1 1-9-10', 'M8 14s1.5 2 4 2 4-2 4-2', 'M9 9h.01', 'M15 9h.01', 'M16 5h6', 'M19 2v6'];
let ER_P2 = null;
function ER_draw(k, u) {
const G = ER_geo();
const bg = k.createLinearGradient(0, 0, CW * 0.4, CH * 1.3); bg.addColorStop(0, '#a5dcff'); bg.addColorStop(1, '#5aaef0');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const op = ER_quick(u - ER_OPEN) - ER_quick(u - ER_PICK);
const mw = mix(G.textW, ER_PILLW, op), mr = mix(ER_R, 24, op);
k.save(); k.shadowColor = 'rgba(20,60,160,.28)'; k.shadowBlur = 12; k.shadowOffsetY = 4;
k.fillStyle = ER_BUB; rr(k, ER_X0, ER_MY, mw, ER_MH, mr); k.fill(); k.restore();
const ta = u < ER_PICK + 0.08 ? 1 - ER_eo(seg(u, ER_OPEN, ER_OPEN + 0.09)) : ER_eo(seg(u, ER_PICK + 0.08, ER_PICK + 0.3));
if (ta > 0.003) {
const ts = 1 - 0.04 * (1 - ta); k.save(); k.translate(ER_X0 + mw / 2, ER_MY + ER_MH / 2); k.scale(ts, ts);
k.font = UXB_f(500, 16); k.fillStyle = '#ffffff'; k.textAlign = 'center'; k.textBaseline = 'middle';
UXA_blurText(k, ER_MSG, 0, 0, 4 * (1 - ta), ta); k.restore(); k.globalAlpha = 1;
}
const pa = u < ER_OPEN ? 0 : u < ER_PICK ? 1 : 1 - seg(u, ER_PICK, ER_PICK + 0.16);
let at = -1, since = 0; for (const [t, v] of G.ch) { if (t > u) break; if (v !== at) since = t; at = v; }
if (pa > 0.003) {
ER_SET.forEach(([e, , kind], i) => {
const p = ER_quick(u - ER_OPEN - 0.02 - i * 0.018), a = clamp(p) * pa;
const sw = UXB_ramp(u, G.ch.map(([t, v]) => [t, v === i ? ER_MAG : 1]), 0.22, ER_soft);
ER_emoji(k, e, kind, G.ex(i), ER_MY + 24 + 8 * (1 - p), 20, (0.5 + 0.5 * p) * sw, at === i ? u - since : -1, a);
});
const tl = UXB_ramp(u, G.ch.map(([t, v]) => [t, v >= 0 ? 1 : 0]), 0.16, ER_eo);
let last = -1; for (const [t, v] of G.ch) { if (t > u) break; if (v >= 0) last = v; }
if (tl > 0.003 && last >= 0) {
k.font = UXB_f(400, 11); const lw = k.measureText(ER_SET[last][1]).width + 16, lx = G.ex(last) - lw / 2, ly = ER_MY - 10 - 22 + 4 * (1 - tl);
k.save(); k.globalAlpha = tl * pa; k.fillStyle = ER_INK; rr(k, lx, ly, lw, 22, 6); k.fill();
txt(k, ER_SET[last][1], lx + lw / 2, ly + 11.5, UXB_f(400, 11), '#ffffff', 'center', 'middle'); k.restore();
}
}
const mine = UXB_ramp(u, [[-1, 0], [ER_PICK, 1]], 0.16, ER_io);
G.chips.forEach(([x, e, n], j) => {
const own = j === 0 ? mine : 0;
k.fillStyle = rgba(lerpC(ER_CHIP[j], ER_MINE, own), 1); rr(k, x, ER_RY, G.chipW, ER_CHIPH, 18); k.fill();
if (own > 0.003) { k.strokeStyle = `rgba(29,63,216,${0.75 * own})`; k.lineWidth = 1.5; rr(k, x + 0.75, ER_RY + 0.75, G.chipW - 1.5, ER_CHIPH - 1.5, 17.25); k.stroke(); }
const ea = j === 0 ? (u < ER_LAND ? 1 - seg(u, ER_PICK, ER_PICK + 0.16) : seg(u, ER_LAND, ER_LAND + 0.16)) : 1;
ER_emoji(k, e, j === 0 ? 'launch' : 'flicker', x + 12 + 11, G.cy, 20, 1, j === 0 ? u - ER_LAND : -1, ea);
const v = j === 0 ? UXB_ramp(u, [[-1, n], [ER_LAND, n + 1]], 0.22, ER_soft) : n, cx = x + 12 + 22 + 8, lh = 14 * 1.4;
k.save(); k.beginPath(); k.rect(cx - 1, G.cy - lh / 2, G.dw + 2, lh); k.clip();
const col = rgba(UXB_mix('#3a2a60', ER_SIG, own), 1);
for (let d = Math.max(0, Math.floor(v) - 1); d <= Math.min(9, Math.ceil(v) + 1); d++) txt(k, String(d), cx, G.cy + (d - v) * lh + 0.5, UXB_f(500, 14), col, 'left', 'middle');
k.restore();
});
const ab = UXB_ramp(u, G.addOn, 0.16, ER_soft);
k.save(); k.translate(G.addX, G.cy); k.scale(1 + 0.06 * ab, 1 + 0.06 * ab);
k.fillStyle = `rgba(255,255,255,${0.55 + 0.3 * ab})`; k.beginPath(); k.arc(0, 0, 18, 0, TAU); k.fill();
if (!ER_P2) ER_P2 = ER_ICON.map(d => new Path2D(d));
k.scale(0.75, 0.75); k.translate(-12, -12); k.strokeStyle = rgba(UXB_mix('#3b6fd6', '#1d3fd8', ab), 1);
k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round'; for (const p of ER_P2) k.stroke(p);
k.restore();
if (u >= ER_PICK && u < ER_LAND) {
const fx = G.ex(ER_PICKI), fy = ER_MY + 24, tx = G.chips[0][0] + 23, ty = G.cy;
const [x, y, s, r] = ER_kf((u - ER_PICK) / ER_FLY, [[0, fx, fy, 1.4, 0], [0.45, (fx + tx) / 2, Math.min(fy, ty) - 46, 1.25, -14], [1, tx, ty, 1, 0]], UXA_bz(0.35, 0, 0.3, 1));
k.save(); k.translate(x, y); k.rotate(r * ER_D); k.scale(s, s); txt(k, '🚀', 0, 0, UXB_f(400, 16), ER_INK, 'center', 'middle'); k.restore();
}
if (u > 0.2 && u < 4.9) {
const [x, y] = BN_path(u, G.keys);
for (const tc of [ER_OPEN, ER_PICK]) ripple(k, x, y, seg(u, tc, tc + 0.5));
cursor(k, x, y, UXB_press(u, ER_OPEN) + UXB_press(u, ER_PICK));
}
}
CELLS[73] = (k, w, h, u) => UXB_xfade(k, ER_draw, u, SHOW, SHOW + 0.6);
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
