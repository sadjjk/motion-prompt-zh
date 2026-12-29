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
const DI_C = [150, 36, 18], DI_O = [300, 76, 38], DI_T1 = 1.2, DI_T2 = 3.8, DI_AMB = '#e09a12';
const DI_step = (() => { const m = 0.9, s = 380, c = 34 - 0.4 * 16, w0 = Math.sqrt(s / m), z = c / (2 * Math.sqrt(s * m)), wd = w0 * Math.sqrt(1 - z * z);
return t => (t <= 0 ? 0 : 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t))); })();
const DI_ez = UXA_bz(0.25, 0.1, 0.25, 1);
const DI_KEYS = [[0, 560, 196], [0.3, 520, 184], [0.9, 318, 110], [1.32, 318, 110], [2.3, 372, 126], [3.68, 372, 126], [4.6, 580, 214]];
let DI_P = null;
const DI_paths = () => DI_P || (DI_P = {
timer: ['M10 2h4', 'M12 14l3-3', 'M20 14a8 8 0 1 1-16 0a8 8 0 1 1 16 0'].map(d => new Path2D(d)),
pause: ['M15 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M6 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z'].map(d => new Path2D(d)),
});
const DI_clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function DI_layer(k, open, a, cx, cy, w, h, left) {
if (a <= 0.003) return;
const P = DI_paths(), x0 = cx - w / 2, x1 = cx + w / 2, s = 0.92 + 0.08 * a, num = DI_clock(left);
k.save(); k.globalAlpha = a; if (a < 0.999) k.filter = `blur(${(6 * (1 - a)).toFixed(2)}px)`;
k.translate(cx, cy); k.scale(s, s); k.translate(-cx, -cy);
if (!open) {
k.save(); k.translate(x0 + 12, cy - 8); k.scale(16 / 24, 16 / 24);
k.strokeStyle = DI_AMB; k.lineWidth = 2 * 24 / 16 * 0.67; k.lineCap = 'round'; k.lineJoin = 'round'; for (const p of P.timer) k.stroke(p); k.restore();
txt(k, num, x1 - 12, cy + 0.5, UXB_f(500, 13), DI_AMB, 'right', 'middle');
} else {
const bx = x0 + 16 + 23;
k.fillStyle = 'rgba(255,159,10,.24)'; k.beginPath(); k.arc(bx, cy, 23, 0, TAU); k.fill();
k.save(); k.translate(bx - 9, cy - 9); k.scale(18 / 24, 18 / 24); k.fillStyle = DI_AMB; for (const p of P.pause) k.fill(p); k.restore();
k.font = UXB_f(500, 30); k.letterSpacing = '-0.9px'; const bw = k.measureText(num).width;
txt(k, num, x1 - 16, cy + 1, UXB_f(500, 30), DI_AMB, 'right', 'middle'); k.letterSpacing = '0px';
txt(k, 'Timer', x1 - 16 - bw - 8, cy + 0.5, UXB_f(400, 12), 'rgba(255,255,255,.55)', 'right', 'middle');
}
k.restore();
}
function DI_draw(k, u) {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#ff9a3c'); bg.addColorStop(0.5, '#f0508a'); bg.addColorStop(1, '#6b3fd4');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
for (const [gx, gy, gr, gc] of [[90, 190, 170, '255,200,90'], [470, 10, 190, '120,70,255']]) {
const rg = k.createRadialGradient(gx, gy, 0, gx, gy, gr); rg.addColorStop(0, `rgba(${gc},.55)`); rg.addColorStop(1, `rgba(${gc},0)`);
k.fillStyle = rg; k.fillRect(0, 0, CW, CH);
}
const g = DI_step(u - DI_T1) - DI_step(u - DI_T2);
const w = mix(DI_C[0], DI_O[0], g), h = mix(DI_C[1], DI_O[1], g), r = Math.max(4, mix(DI_C[2], DI_O[2], g));
const tap = 1 - 0.03 * (UXB_press(u, DI_T1) + UXB_press(u, DI_T2)), cx = CW / 2, cy = CH / 2;
k.save(); k.translate(cx, cy); k.scale(tap, tap); k.translate(-cx, -cy);
k.save(); k.shadowColor = 'rgba(40,10,60,.35)'; k.shadowBlur = 16; k.shadowOffsetY = 5;
k.fillStyle = '#000'; rr(k, cx - w / 2, cy - h / 2, w, h, Math.min(r, h / 2)); k.fill(); k.restore();
k.save(); rr(k, cx - w / 2, cy - h / 2, w, h, Math.min(r, h / 2)); k.clip();
const left = 299 - Math.floor(u), f = t => DI_ez(seg(u, t + 0.06, t + 0.28));
const openA = u < DI_T2 ? f(DI_T1) : 1 - f(DI_T2), shutA = u < DI_T2 ? 1 - f(DI_T1) : f(DI_T2);
DI_layer(k, false, shutA, cx, cy, w, h, left);
DI_layer(k, true, openA, cx, cy, w, h, left);
k.restore(); k.restore();
if (u > 0.2 && u < 4.9) {
const [x, y] = BN_path(u, DI_KEYS);
for (const tc of [DI_T1, DI_T2]) ripple(k, x, y, seg(u, tc, tc + 0.5));
cursor(k, x, y, UXB_press(u, DI_T1) + UXB_press(u, DI_T2));
}
}
CELLS[74] = (k, w, h, u) => UXB_xfade(k, DI_draw, u, SHOW, SHOW + 0.6);
const TT_S = 0.7, TT_CW = 206 * TT_S, TT_CH = 46 * TT_S, TT_N = 6, TT_SLIP = 0.45, TT_PICK = 3;
const TT_X = CW / 2, TT_FLOOR = CH - 6;
const TT_LEAN = [-0.42, 0.68, -0.15, 0.51, -0.86, 0.24];
const TT_TODOS = ['Reply to Nadia', 'Renew the domain', 'Book the flights', 'Export the icons', 'Pay the invoice', 'Call the landlord'];
const TT_CANDY = [['#E33A7A', '#B8245C', '#FFFFFF'], ['#FF8A3D', '#D9661C', '#4A1D04'], ['#2DBE84', '#1E9466', '#08372A'],
['#2F74E0', '#1F57B3', '#FFFFFF'], ['#8B5CF6', '#6B3FD6', '#FFFFFF'], ['#FFCC33', '#D9A000', '#4A3300']];
const TT_G = (900 + 0.5 * 3300) * TT_S, TT_DEC = (0.85 - TT_SLIP * 0.65) * TT_G;
const TT_TF = Math.sqrt(2 * TT_CH / TT_G), TT_E = 0.32;
const TT_KICK = [17, -29, 58];
const TT_OUT = 1.5, TT_BACK = 4.2, TT_IN0 = 4.3, TT_IN1 = 4.6, TT_SLIDE = 170;
const TT_EASE = UXA_bz(0.22, 1, 0.36, 1);
const TT_bx = i => TT_X + TT_LEAN[i] * TT_SLIP * 16 * TT_S;
const TT_by = i => TT_FLOOR - TT_CH / 2 - (TT_N - 1 - i) * TT_CH;
const TT_GX = TT_bx(TT_PICK) + TT_SLIDE + 36, TT_GY = TT_by(TT_PICK);
const TT_CHECK = [TT_bx(TT_PICK) - TT_CW / 2 + 16 * TT_S + 9.5 * TT_S, TT_by(TT_PICK)];
const TT_KA = [[0, 600, 236], [0.3, 540, 214], [1.3, TT_CHECK[0] + 2, TT_CHECK[1] + 2], [1.62, TT_CHECK[0] + 2, TT_CHECK[1] + 2],
[2.4, 418, 156], [3.5, 446, 142], [4.08, TT_GX, TT_GY + 2], [4.2, TT_GX, TT_GY + 2]];
const TT_KB = [[TT_IN1, TT_GX - TT_SLIDE, TT_GY + 2], [4.72, TT_GX - TT_SLIDE, TT_GY + 2], [5.2, 610, 238]];
const TT_hop = (tau, amp) => {
let v = TT_E * TT_G * TT_TF * amp;
for (let n = 0; n < 2; n++) {
const d = 2 * v / TT_G;
if (tau < d) return v * tau - TT_G * tau * tau / 2;
tau -= d; v *= TT_E;
}
return 0;
};
function TT_fallen(i, u) {
const t = u - TT_OUT, v = TT_KICK[i];
if (t <= 0) return [0, 0];
if (t < TT_TF) return [v * t, TT_G * t * t / 2];
const tau = t - TT_TF, ts = Math.min(tau, Math.abs(v) / TT_DEC);
return [v * TT_TF + v * ts - Math.sign(v) * TT_DEC * ts * ts / 2, TT_CH - TT_hop(tau, 1 + 0.12 * (TT_PICK - 1 - i))];
}
function TT_card(k, i, x, y, rot, alpha, chk, strike) {
if (alpha <= 0.002) return;
const w = TT_CW, h = TT_CH, s = TT_S;
k.save(); k.globalAlpha = alpha; k.translate(x, y); k.rotate(rot);
const [fill, edge, ink] = TT_CANDY[i], on = UXB_rgb(ink);
k.fillStyle = fill; rr(k, -w / 2, -h / 2, w, h, 10 * s); k.fill();
k.strokeStyle = edge; k.lineWidth = 1; rr(k, -w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1, 10 * s - 0.5); k.stroke();
const bs = 19 * s, bx = -w / 2 + 16 * s, by = -bs / 2;
rr(k, bx, by, bs, bs, 6 * s);
if (chk > 0) { k.fillStyle = rgba(on, chk); k.fill(); }
k.strokeStyle = rgba(on, mix(0.55, 1, chk)); k.lineWidth = 1.5 * s; rr(k, bx + 0.6, by + 0.6, bs - 1.2, bs - 1.2, 6 * s - 0.6); k.stroke();
if (chk > 0) {
const q = 14 * s / 24, cx = bx + bs / 2 - 12 * q, cy = -12 * q;
k.strokeStyle = rgba(UXB_rgb(fill), chk); k.lineWidth = 2 * q * 1.15; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(cx + 4 * q, cy + 12 * q); k.lineTo(cx + 9 * q, cy + 17 * q); k.lineTo(cx + 20 * q, cy + 6 * q); k.stroke();
}
const tx = bx + bs + 12 * s, fs = 15.4 * s, ta = mix(1, 0.72, strike);
txt(k, TT_TODOS[i], tx, 0.5, UXB_f(600, fs), rgba(on, ta), 'left', 'middle');
if (strike > 0) {
k.font = UXB_f(600, fs); const tw = k.measureText(TT_TODOS[i]).width;
k.fillStyle = rgba(on, ta); k.fillRect(tx, 0, tw * strike, Math.max(1.2, fs / 12));
}
k.restore();
}
CELLS[75] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, 0, CH);
bg.addColorStop(0, '#FFF6DA'); bg.addColorStop(1, '#FFE4A6'); k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const sh = k.createRadialGradient(TT_X, TT_FLOOR + 2, 0, TT_X, TT_FLOOR + 2, 110);
sh.addColorStop(0, 'rgba(150,90,10,0.22)'); sh.addColorStop(1, 'rgba(150,90,10,0)');
k.save(); k.translate(0, TT_FLOOR + 2); k.scale(1, 0.08); k.translate(0, -(TT_FLOOR + 2)); k.fillStyle = sh; k.fillRect(TT_X - 110, TT_FLOOR - 108, 220, 220); k.restore();
const lift = inOut3(seg(u, TT_BACK, TT_BACK + 0.2));
for (let i = 0; i < TT_N; i++) {
if (i === TT_PICK) continue;
let x = TT_bx(i), y = TT_by(i);
if (i < TT_PICK) { const f = TT_fallen(i, u); x += f[0] * (1 - lift); y += f[1] * (1 - lift); }
TT_card(k, i, x, y, 0, 1, 0, 0);
}
let ox = 0, alpha = 1;
if (u >= TT_OUT && u < TT_BACK) {
ox = TT_SLIDE * TT_EASE(seg(u, TT_OUT + 0.09, TT_OUT + 0.31));
alpha = u < 3.95 ? 1 - seg(u, TT_OUT + 0.15, TT_OUT + 0.37) : 0.92 * inOut3(seg(u, 3.95, 4.15));
} else if (u >= TT_BACK && u < TT_IN1) {
ox = TT_SLIDE * (1 - inOut3(seg(u, TT_IN0, TT_IN1)));
alpha = mix(0.92, 1, seg(u, TT_IN0, TT_IN1));
}
const chk = u < TT_OUT ? 0 : u < TT_IN1 ? (seg(u, TT_OUT, TT_OUT + 0.16)) : 1 - seg(u, TT_IN1, TT_IN1 + 0.16);
const strike = u < TT_IN1 ? out3(seg(u, TT_OUT + 0.02, TT_OUT + 0.2)) : 1 - seg(u, TT_IN1, TT_IN1 + 0.16);
TT_card(k, TT_PICK, TT_bx(TT_PICK) + ox, TT_by(TT_PICK), ox / TT_SLIDE * 5 * Math.PI / 180, alpha, chk, strike);
ripple(k, TT_CHECK[0], TT_CHECK[1], seg(u, TT_OUT, TT_OUT + 0.6), '255,255,255');
if (u > 0.2 && u < 5.2) {
let p, press;
if (u < TT_BACK) { p = BN_path(u, TT_KA); press = UXB_press(u, TT_OUT) + seg(u, TT_BACK - 0.08, TT_BACK); }
else if (u < TT_IN1) { p = [TT_GX - TT_SLIDE + ox, TT_GY + 2]; press = 1; }
else { p = BN_path(u, TT_KB); press = 1 - seg(u, TT_IN1, TT_IN1 + 0.14); }
cursor(k, p[0], p[1], press);
}
};
const SG_W = 300, SG_H = 180, SG_X = 120, SG_Y = 14, SG_R = 20, SG_LINE = 128, SG_INSET = 28;
const SG_PEN = 40, SG_THIN = 0.8 + SG_PEN / 100 * 2, SG_THICK = 2.2 + SG_PEN / 100 * 5;
const SG_K = 1 - 50 / 100 * 0.75;
const SG_EV = 1 / 60;
const SG_PER = 2 + (100 - 50) / 100 * 8;
const SG_CLICK = 3.6, SG_INK = '#1B2A6B', SG_TEAL = '#0C8378', SG_DEEP = '#0B5F57';
const SG_CLR = { x: 236, y: 10, w: 54, h: 28 };
const SG_CSS = UXA_bz(0.25, 0.1, 0.25, 1), SG_POP = UXA_bz(0.24, 1.34, 0.38, 1);
const SG_cr = P => s => {
const n = P.length - 1, f = clamp(s) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
const c = (a, b, c2, d) => 0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t);
return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
};
const SG_HUMP = [24, 40, 17, 32, 15];
const SG_cursive = s => {
const N = SG_HUMP.length, f = clamp(s) * N;
const hc = q => { const a = Math.floor(q - 0.5), t = q - 0.5 - a, A = SG_HUMP[clamp(a, 0, N - 1)], B = SG_HUMP[clamp(a + 1, 0, N - 1)]; return mix(A, B, (1 - Math.cos(Math.PI * t)) / 2); };
const h = hc(f), ph = TAU * f;
return [108 + 122 * s + 0.32 * h * Math.sin(ph), mix(118, 110, s) - h * (1 - Math.cos(ph)) / 2];
};
const SG_STROKES = [
[0.8, 1.42, SG_cr([[48, 122], [60, 96], [74, 64], [86, 46], [94, 52], [88, 80], [78, 110], [72, 128], [64, 138], [56, 130], [66, 116], [86, 108], [104, 104]]), 1],
[1.62, 2.58, SG_cursive, 0.3],
[2.78, 2.84, SG_cr([[184, 72], [191, 66]]), 1],
[3.04, 3.4, SG_cr([[60, 140], [112, 139], [170, 134], [220, 123], [250, 108], [264, 94]]), 1],
];
const SG_warp = (t, c) => t - c * Math.sin(TAU * t) / TAU;
function SG_hand(u) {
const S = SG_STROKES;
for (let i = 0; i < S.length; i++) {
const [a, b, f, c] = S[i];
if (u >= a && u <= b) return f(SG_warp((u - a) / (b - a), c));
const prevEnd = i === 0 ? [0.15, 480, 226] : [S[i - 1][1], ...S[i - 1][2](1)];
if (u < a) return BN_path(u, [prevEnd, [a, ...f(0)]]);
}
const e = S[S.length - 1], end = [e[1], ...e[2](1)], cl = [SG_CLR.x + 26, SG_CLR.y + 16];
return BN_path(u, [end, [SG_CLICK - 0.06, cl[0], cl[1]], [SG_CLICK + 0.2, cl[0], cl[1]], [4.7, 480, 150]]);
}
let SG_SIM = null;
function SG_sim() {
if (SG_SIM) return SG_SIM;
const strokes = [];
for (const [a, b] of SG_STROKES) {
const p0 = SG_hand(a), w0 = (SG_THIN + SG_THICK) / 2, s = [{ x: p0[0], y: p0[1], w: w0, t: a }];
let l = { x: p0[0], y: p0[1], t: a * 1000, w: w0 };
for (let t = (Math.floor(a / SG_EV) + 1) * SG_EV; t <= b + 1e-9; t += SG_EV) {
const raw = SG_hand(t), x = l.x + (raw[0] - l.x) * SG_K, y = l.y + (raw[1] - l.y) * SG_K, d = Math.hypot(x - l.x, y - l.y);
if (d < 0.8) continue;
const v = d / Math.max(1, t * 1000 - l.t), target = SG_THICK - (SG_THICK - SG_THIN) * clamp(v / 1.6), w = l.w + (target - l.w) * 0.35;
l = { x, y, t: t * 1000, w }; s.push({ x, y, w, t });
}
strokes.push(s);
}
const n = strokes.reduce((m, s) => m + s.length, 0);
SG_SIM = { strokes, n, dur: clamp(n * SG_PER, 350, 2400) / 1000 };
return SG_SIM;
}
function SG_pieces(k, s, upto) {
const n = Math.min(s.length, upto);
if (n <= 0) return;
if (n === 1 || s.length === 1) { k.beginPath(); k.arc(s[0].x, s[0].y, s[0].w / 2, 0, TAU); k.fill(); return; }
for (let i = 1; i < n; i++) {
const a = s[i - 1], b = s[i];
const st = i === 1 ? a : { x: (s[i - 2].x + a.x) / 2, y: (s[i - 2].y + a.y) / 2 };
const en = i === s.length - 1 ? b : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
k.lineWidth = (a.w + b.w) / 2; k.beginPath(); k.moveTo(st.x, st.y); k.quadraticCurveTo(a.x, a.y, en.x, en.y); k.stroke();
}
}
CELLS[76] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#2CC9B0'); bg.addColorStop(1, '#0E8C9E');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
k.save(); k.shadowColor = 'rgba(4,60,58,0.35)'; k.shadowBlur = 18; k.shadowOffsetY = 6;
k.fillStyle = '#F1FBF8'; rr(k, SG_X, SG_Y, SG_W, SG_H, SG_R); k.fill(); k.restore();
const sim = SG_sim(), first = SG_STROKES[0][0];
k.save(); k.translate(SG_X, SG_Y);
k.fillStyle = 'rgba(15,155,142,0.45)'; k.fillRect(SG_INSET, SG_LINE, SG_W - SG_INSET * 2, 1);
const hint = 0.7 * UXB_ramp(u, [[0, 1], [first, 0], [SG_CLICK, 1]], 0.22, SG_CSS);
if (hint > 0.003) txt(k, 'Sign here', SG_W / 2, 141, UXB_f(400, 12), `rgba(11,95,87,${hint})`, 'center', 'top');
let left = Infinity;
if (u >= SG_CLICK) {
const q = clamp((u - SG_CLICK) / sim.dur), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
left = q >= 1 ? 0 : Math.round(sim.n * (1 - e));
}
k.strokeStyle = SG_INK; k.fillStyle = SG_INK; k.lineCap = 'round'; k.lineJoin = 'round';
for (const s0 of sim.strokes) {
if (left <= 0 || s0[0].t > u) break;
const s = u >= SG_CLICK || s0[s0.length - 1].t <= u ? s0 : s0.filter(p => p.t <= u);
SG_pieces(k, s, left); left -= s.length;
}
const hand = SG_hand(u), C = SG_CLR;
const op = UXB_ramp(u, [[0, 0], [first, 1], [SG_CLICK, 0]], 0.16, SG_CSS);
if (op > 0.003) {
const hov = UXB_ramp(u, [[0, 0], [SG_CLICK - 0.1, 1], [SG_CLICK + 0.26, 0]], 0.16, SG_CSS);
const sc = UXB_ramp(u, [[0, 0.9], [first, 1], [SG_CLICK - 0.08, 0.96], [SG_CLICK, 0.9]], 0.22, SG_POP);
k.save(); k.globalAlpha = op; k.translate(C.x + C.w / 2, C.y + C.h / 2); k.scale(sc, sc);
k.fillStyle = `rgb(${UXB_mix(SG_TEAL, SG_DEEP, hov).join(',')})`; rr(k, -C.w / 2, -C.h / 2, C.w, C.h, 10); k.fill();
txt(k, 'Clear', 0, 0.5, UXB_f(600, 12), '#FFFFFF', 'center', 'middle');
k.restore();
}
k.restore();
let press = UXB_press(u, SG_CLICK);
for (const [a, b] of SG_STROKES) press = Math.max(press, clamp(Math.min((u - a + 0.06) / 0.06, (b + 0.06 - u) / 0.06)));
cursor(k, SG_X + hand[0], SG_Y + hand[1], press);
};
const TR_X = 119.5, TR_Y = 34, TR_W = 300, TR_H = 140, TR_CX = TR_X + TR_W / 2;
const TR_PX = 2, TR_HALF = (TR_W - 36) / 2, TR_DAY = 1440, TR_STEP = 15, TR_START = 570;
const TR_CARRY = 6 + 50 / 100 * 30;
const TR_RUL = TR_Y + 20 + 30 + 16;
const TR_HY = 124;
const TR_POP = UXA_bz(0.24, 1.34, 0.38, 1), TR_EO = UXA_bz(0, 0, 0.58, 1);
const TR_INK = '#FFFFFF', TR_MUTE = 'rgba(255,255,255,0.86)', TR_RED = '#231B5E';
const TR_P1 = [0.85, 2.4], TR_P2 = [3.55, 3.85];
const TR_F1 = 120, TR_F2 = 144, TR_V = 2 * TR_F1 / 0.3, TR_V2 = 2 * TR_F2 / 0.3, TR_TAU = 0.09;
const TR_wrap = m => ((m % TR_DAY) + TR_DAY) % TR_DAY;
function TR_hand(u) {
const y = TR_HY;
if (u < TR_P1[0]) return BN_path(u, [[0.2, 580, 200], [0.78, 330, y], [TR_P1[0], 330, y]]);
if (u < 2.1) return BN_path(u, [[TR_P1[0], 330, y], [1.75, 270, y + 1], [2.1, 270, y + 1]]);
if (u < TR_P1[1]) { const s = (u - 2.1) / 0.3; return [270 - TR_F1 * s * s, y + 1 + 2 * s]; }
const e1 = (t) => [160 - TR_V * TR_TAU * (1 - Math.exp(-(t - TR_P1[1]) / TR_TAU)), y + 3 + 6 * (1 - Math.exp(-(t - TR_P1[1]) / TR_TAU))];
if (u < 2.75) return e1(u);
if (u < TR_P2[0]) { const a = e1(2.75); return BN_path(u, [[2.75, a[0], a[1]], [3.35, 200, y], [TR_P2[0], 200, y]]); }
if (u < TR_P2[1]) { const s = (u - TR_P2[0]) / 0.3; return [200 + TR_F2 * s * s, y - 2 * s]; }
const x2 = 200 + TR_F2, e2 = (t) => [x2 + TR_V2 * TR_TAU * (1 - Math.exp(-(t - TR_P2[1]) / TR_TAU)), y - 2 + 8 * (1 - Math.exp(-(t - TR_P2[1]) / TR_TAU))];
if (u < 4.15) return e2(u);
const b = e2(4.15); return BN_path(u, [[4.15, b[0], b[1]], [4.8, 600, 168]]);
}
const TR_down = u => (u >= TR_P1[0] && u < TR_P1[1]) || (u >= TR_P2[0] && u < TR_P2[1]);
function TR_label(m) {
const t = TR_wrap(Math.round(m)), h = Math.floor(t / 60);
return { time: `${h % 12 || 12}:${String(t % 60).padStart(2, '0')}`, mer: h < 12 ? 'AM' : 'PM' };
}
let TR_SIM = null;
function TR_sim() {
if (TR_SIM) return TR_SIM;
const N = Math.ceil(CYC * 60) + 1, X = new Float64Array(N);
let x = TR_START, v = 0, to = TR_START, spring = false, fresh = false, g = null;
for (let i = 0; i < N; i++) {
const t = i / 60, hx = TR_hand(t)[0], dn = TR_down(t);
if (dn && !g) { spring = false; g = { x: hx, t, v: 0 }; v = 0; }
else if (dn && g) {
if (Math.abs(hx - g.x) > 0.01) {
const dm = -(hx - g.x) / TR_PX, dt = Math.max(1, (t - g.t) * 1000) / 16.67;
g.v = g.v * 0.5 + (dm / dt) * 0.5; g.x = hx; g.t = t; x += dm;
}
} else if (g) {
const vv = t - g.t > 0.08 ? 0 : clamp(g.v, -14, 14);
to = Math.round((x + vv * TR_CARRY) / TR_STEP) * TR_STEP; v = vv * 0.6; spring = true; fresh = true; g = null;
} else if (spring) {
if (fresh) fresh = false;
v += (to - x) * 0.022 - v * 0.26; x += v;
if (Math.abs(to - x) < 0.01 && Math.abs(v) < 0.01) { x = to; v = 0; spring = false; }
}
X[i] = x;
}
const cols = { 1: [], 2: [], 4: [], 5: [] }, mers = [];
let prev = null;
for (let i = 0; i < N; i++) {
const L = TR_label(X[i]), s = L.time.split(':'), ds = { 1: s[1][1], 2: s[1][0], 4: s[0][s[0].length - 1], 5: s[0].length > 1 ? s[0][0] : null };
for (const c of [1, 2, 4, 5]) {
const d = ds[c], p = prev ? prev[c] : undefined;
if (d === null) continue;
if (p === undefined || p === null) cols[c].push({ t0: i / 60, ev: [[-1, +d]] });
else if (p !== d) { cols[c][cols[c].length - 1].ev.push([i / 60, +d]); }
}
if (!prev || L.mer !== mers[mers.length - 1][1]) mers.push([i / 60, L.mer]);
prev = ds;
}
TR_SIM = { X, N, cols, mers };
return TR_SIM;
}
const TR_pos = u => { const S = TR_sim(), f = clamp(u * 60, 0, S.N - 1), i = Math.min(S.N - 2, Math.floor(f)); return mix(S.X[i], S.X[i + 1], f - i); };
CELLS[77] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#FFF1E2'); bg.addColorStop(1, '#FFD2B0');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const cg = k.createLinearGradient(0, TR_Y, 0, TR_Y + TR_H); cg.addColorStop(0, '#F2711F'); cg.addColorStop(1, '#C9450F');
k.save(); k.shadowColor = 'rgba(170,64,8,0.32)'; k.shadowBlur = 18; k.shadowOffsetY = 6;
k.fillStyle = cg; rr(k, TR_X, TR_Y, TR_W, TR_H, 20); k.fill(); k.restore();
const S = TR_sim(), pos = TR_pos(u), fi = Math.min(S.N - 1, Math.round(u * 60));
const F = UXB_f(500, 30); k.font = F;
const dw = k.measureText('0').width - 0.9, cw = k.measureText(':').width - 0.9 + 1.2;
const segAt = c => { const L = S.cols[c]; let sg = null; for (const s of L) { if (s.t0 <= u + 1e-9) sg = s; } return sg; };
const L = TR_label(S.X[fi]), has5 = L.time.length > 4, mer = S.mers.reduce((a, m) => (m[0] <= u + 1e-9 ? m[1] : a), 'AM');
k.font = UXB_f(500, 14); const mw = k.measureText(mer).width - 0.28;
const tw = dw * (has5 ? 4 : 3) + cw, x0 = TR_CX - (tw + 8 + mw) / 2, base = TR_Y + 20 + 15 + 10.5, top = TR_Y + 20 - 7.5;
const order = has5 ? [5, 4, 0, 2, 1] : [4, 0, 2, 1];
let cx = x0;
for (const c of order) {
if (c === 0) { txt(k, ':', cx + 0.6, base, F, TR_INK, 'left', 'alphabetic'); cx += cw; continue; }
const sg = segAt(c);
if (sg) {
const val = UXB_ramp(u, [[sg.t0, sg.ev[0][1]], ...sg.ev.slice(1)], 0.22, TR_POP);
let lc = -9; for (const e of sg.ev) if (e[0] > 0 && e[0] <= u) lc = e[0];
const bl = u - lc < 0.26 ? 2 * (1 - TR_EO(seg(u, lc, lc + 0.26))) : 0;
const gr = k.createLinearGradient(0, top, 0, top + 45);
gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.3, TR_INK); gr.addColorStop(0.7, TR_INK); gr.addColorStop(1, 'rgba(255,255,255,0)');
const offs = bl > 0.15 ? [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, -1], [0, 1]] : [[0, 0]];
k.globalAlpha = bl > 0.15 ? 0.3 : 1;
for (let d = Math.max(0, Math.floor(val) - 1); d <= Math.min(9, Math.ceil(val) + 1); d++) {
const yy = base + (d - val) * 45;
if (Math.abs(yy - base) < 45) for (const [ox, oy] of offs) txt(k, String(d), cx + ox * bl, yy + oy * bl, F, gr, 'left', 'alphabetic');
}
k.globalAlpha = 1;
}
cx += dw;
}
txt(k, mer, cx + 8, base, UXB_f(500, 14), TR_MUTE, 'left', 'alphabetic');
const rl = TR_X + 20, rw = TR_W - 40;
const fade = x => { const q = (x - rl) / rw; return q <= 0 || q >= 1 ? 0 : q < 0.22 ? q / 0.22 : q > 0.78 ? (1 - q) / 0.22 : 1; };
const span = TR_HALF / TR_PX + 10;
for (let m = Math.ceil((pos - span) / 5) * 5; m <= pos + span; m += 5) {
const dx = (m - pos) * TR_PX, X = TR_CX + dx, f = clamp(1 - Math.pow(Math.abs(dx) / TR_HALF, 2)), a = fade(X);
if (a <= 0) continue;
const wm = TR_wrap(m), hr = wm % 60 === 0, th = hr ? 25 : wm % 15 === 0 ? 17 : 10;
k.fillStyle = rgba([255, 255, 255], (0.3 + 0.7 * f) * a);
rr(k, X - 1, TR_RUL + 8, 2, th * (0.55 + 0.45 * f), 1); k.fill();
if (hr) {
const hh = Math.floor(wm / 60);
txt(k, `${hh % 12 || 12} ${hh < 12 ? 'AM' : 'PM'}`, X, TR_RUL + 38, UXB_f(400, 11), rgba([255, 255, 255], (0.25 + 0.75 * f) * a), 'center', 'top');
}
}
k.fillStyle = TR_RED; rr(k, TR_CX - 1.5, TR_RUL + 2, 3, 32, 1.5); k.fill();
const [hx, hy] = TR_hand(u);
let pr = 0;
for (const [a, b] of [TR_P1, TR_P2]) pr = Math.max(pr, clamp(Math.min((u - a + 0.06) / 0.06, (b + 0.06 - u) / 0.06)));
cursor(k, hx, hy, pr);
};
const AS_S = 0.84, AS_W = 300, AS_CARD = 116, AS_GAP = 3, AS_H = AS_CARD * 2 + AS_GAP, AS_R = 20;
const AS_OX = 269.5 - AS_W / 2 * AS_S, AS_OY = 104 - AS_H / 2 * AS_S;
const AS_FX = AS_W / 2, AS_FY = 117.5;
const AS_C1 = 1.4, AS_C2 = 3.6;
const AS_INK = '#17181a';
const AS_COINS = {
BTC: { bg: '#F7931A', fg: '#FFF', rot: -14, d: 'M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z' },
HYPE: { bg: '#072723', fg: '#97FCE4', rot: 0, d: 'M7.5 16c0-4.4 2.6-6 5-6 1.9 0 2.6 1.7 3.5 1.7s1.6-1.7 3.5-1.7c2.4 0 5 1.6 5 6s-2.6 6-5 6c-1.9 0-2.6-1.7-3.5-1.7s-1.6 1.7-3.5 1.7c-2.4 0-5-1.6-5-6z' },
};
const AS_SHOW = [
[{ role: 'You pay', amt: '0.05', fiat: '$4,885.00' }, { role: 'You receive', amt: '127.496', fiat: '$4,870.35' }],
[{ role: 'You receive', amt: '0.03898', fiat: '$3,808.54' }, { role: 'You pay', amt: '100', fiat: '$3,820.00' }],
];
const AS_spring = (dur, bounce) => {
const z = 1 - bounce, w = -Math.log(0.001 * Math.sqrt(1 - z * z) / z) / (z * dur), wd = w * Math.sqrt(1 - z * z);
return t => (t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)));
};
const AS_TURN = AS_spring(0.6, 30 / 100 * 0.5);
const AS_TAP = AS_spring(0.42, 0.35);
const AS_P = {};
const AS_path = sym => AS_P[sym] || (AS_P[sym] = new Path2D(AS_COINS[sym].d));
const AS_pill = (sym, k) => { k.font = UXB_f(500, 13); const w = 4 + 22 + 8 + k.measureText(sym).width + 12; return { x: AS_W - 14 - w, y: AS_CARD - 14 - 30, w, h: 30 }; };
const AS_PITCH_Y = i => i * (AS_CARD + AS_GAP);
const AS_KEYS = [[0.3, 330, 250], [1.15, AS_FX + 3, AS_FY + 2], [AS_C1 + 0.25, AS_FX + 3, AS_FY + 2], [2.2, 238, AS_PITCH_Y(1) + 89], [2.75, 240, AS_PITCH_Y(1) + 88], [3.35, AS_FX + 2, AS_FY + 1], [AS_C2 + 0.25, AS_FX + 2, AS_FY + 1], [4.8, 380, 250]];
const AS_hand = u => BN_path(u, AS_KEYS);
let AS_HOV = null;
const AS_TINT = {
BTC: { a: '#E2730F', b: '#B9500A', sh: 'rgba(150,60,0,0.35)', lab: 'rgba(255,255,255,0.92)' },
HYPE: { a: '#14806F', b: '#0A4E45', sh: 'rgba(0,60,52,0.35)', lab: '#97FCE4' },
};
function AS_drawLogo(k, sym, x, y, s) {
const c = AS_COINS[sym];
k.save(); k.translate(x, y); k.scale(s / 32, s / 32);
k.fillStyle = c.bg; k.beginPath(); k.arc(16, 16, 16, 0, TAU); k.fill();
if (c.rot) { k.translate(16, 16); k.rotate(c.rot * Math.PI / 180); k.translate(-16, -16); }
k.fillStyle = c.fg; k.fill(AS_path(sym));
k.restore();
}
CELLS[78] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#FFE4C8'); bg.addColorStop(1, '#C9F2E6');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const st = u >= AS_C1 && u < AS_C2 ? 1 : 0, coins = ['BTC', 'HYPE'];
const [hx, hy] = AS_hand(u);
k.save(); k.translate(AS_OX, AS_OY); k.scale(AS_S, AS_S);
const pl = AS_pill('HYPE', k), py = AS_PITCH_Y(1);
if (!AS_HOV) AS_HOV = UXB_changes(t => { const p = AS_hand(t); return p[0] >= pl.x && p[0] <= pl.x + pl.w && p[1] >= py + pl.y && p[1] <= py + pl.y + pl.h ? 1 : 0; });
const hov = UXB_ramp(u, AS_HOV, 0.16, x => x);
for (let i = 0; i < 2; i++) {
const y = AS_PITCH_Y(i), f = AS_SHOW[st][i], sym = coins[i];
const T = AS_TINT[sym], g = k.createLinearGradient(0, y, 0, y + AS_CARD); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
k.save(); k.shadowColor = T.sh; k.shadowBlur = 16; k.shadowOffsetY = 5;
k.fillStyle = g; rr(k, 0, y, AS_W, AS_CARD, AS_R); k.fill(); k.restore();
txt(k, f.role, 18, y + 16, UXB_f(500, 12), T.lab, 'left', 'top');
k.letterSpacing = '-0.4px';
txt(k, f.amt, 20, y + 71, UXB_f(600, 20), '#FFFFFF', 'left', 'middle');
k.letterSpacing = '0px';
txt(k, f.fiat, 20, y + 93, UXB_f(400, 12), T.lab, 'left', 'middle');
const p = AS_pill(sym, k), a = 0.2 + (i === 1 ? 0.14 * hov : 0);
k.fillStyle = `rgba(255,255,255,${a})`; rr(k, p.x, y + p.y, p.w, p.h, 15); k.fill();
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(p.x + 15, y + p.y + 15, 12.5, 0, TAU); k.fill();
AS_drawLogo(k, sym, p.x + 4, y + p.y + 4, 22);
txt(k, sym, p.x + 34, y + p.y + 15.5, UXB_f(600, 13), '#FFFFFF', 'left', 'middle');
}
let rot = 0, sc = 1;
for (const c of [AS_C1, AS_C2]) { rot += 180 * AS_TURN(u - c); sc -= 0.1 * (AS_TAP(u - (c - 0.1)) - AS_TAP(u - c)); }
k.save(); k.translate(AS_FX, AS_FY); k.scale(sc, sc); k.rotate(rot * Math.PI / 180);
k.save(); k.shadowColor = 'rgba(40,30,20,0.28)'; k.shadowBlur = 10; k.shadowOffsetY = 2;
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(0, 0, 20, 0, TAU); k.fill(); k.restore();
k.scale(0.75, 0.75); k.translate(-12, -12);
k.strokeStyle = AS_INK; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(12, 5); k.lineTo(12, 19); k.moveTo(19, 12); k.lineTo(12, 19); k.lineTo(5, 12); k.stroke();
k.restore();
k.restore();
let press = 0;
for (const c of [AS_C1, AS_C2]) press = Math.max(press, clamp(Math.min((u - c + 0.16) / 0.06, (c + 0.06 - u) / 0.06)));
cursor(k, AS_OX + hx * AS_S, AS_OY + hy * AS_S, press);
};
const MS_PTS = [[0, 0], [45, 0], [22.5, -39], [-22.5, -39], [-45, 0], [-22.5, 39], [22.5, 39]];
const MS_CHIP = 44, MS_PITCH = 45, MS_SPREAD = 2.8, MS_HX = 269.5, MS_HY = 104;
const MS_P = 55 / 100, MS_GROW = 1.16 + 0.22 * MS_P, MS_ROOM = MS_CHIP * (MS_GROW - 1) / 2, MS_AURA = 3 + 9 * MS_P;
const MS_TILT = 5 * MS_P, MS_COWER = 0.04 + 0.09 * MS_P, MS_ZETA = 0.9 - 0.48 * 0.55, MS_GIVE = 2 + 0.5 * 5, MS_FADE = 44;
const MS_SEL = [[-1, 0], [1.0, 1], [2.6, 3], [4.0, 0]];
const MS_INK = '#17181a';
const MS_HUE = [['#7C4DFF'], ['#FF5A5F'], ['#F5A300'], ['#1DB86A'], ['#2E8BFF'], ['#E540A8'], ['#00B5C8']];
const MS_MARKS = [
'M38 24a14 14 0 1 1-28 0a14 14 0 1 1 28 0Z',
'M16 11h16a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5h-16a5 5 0 0 1-5-5v-16a5 5 0 0 1 5-5Z',
'M24 8 L40 38 L8 38 Z',
'M24 6 L42 24 L24 42 L6 24 Z',
'M10 24 a14 14 0 0 1 28 0 v14 h-28 Z',
'M24 7 l4.9 10 11 1.6 -8 7.8 1.9 11 -9.8 -5.2 -9.8 5.2 1.9 -11 -8 -7.8 11 -1.6 Z',
'M15 17h18a7 7 0 0 1 0 14h-18a7 7 0 0 1 0-14Z',
];
const MS_PATH = [];
function MS_field(at) {
const [ax, ay] = MS_PTS[at];
return MS_PTS.map(([px, py], i) => {
const dx = px - ax, dy = py - ay, gap = Math.hypot(dx, dy), far = gap / MS_PITCH;
const fall = i === at ? 0 : Math.exp(-(far - 1) / MS_SPREAD), push = i === at ? 0 : MS_ROOM + MS_AURA;
const ux = gap ? dx / gap : 0, uy = gap ? dy / gap : 0, on = i === at;
const k = 300 + 280 * (1 - Math.min(far, 3) / 4);
return { far, fall, k, wait: far * 0.022, tg: [ux * push, uy * push, on ? MS_GROW : 1 - MS_COWER * fall, on ? MS_GROW : 1 - MS_COWER * fall, ux * MS_TILT * fall],
cx: px + ux * push, cy: py + uy * push };
});
}
const MS_selAt = u => { let s = 0; for (const e of MS_SEL) if (e[0] <= u) s = e[1]; return s; };
const MS_KEYS = (() => {
const f0 = MS_field(0), f1 = MS_field(1), f3 = MS_field(3);
const at = (f, i, ox = 0, oy = 0) => [MS_HX + f[i].cx + ox, MS_HY + f[i].cy + oy];
return [[0.3, 600, 150], [0.75, ...at(f0, 1, 6, 4)], [1.12, ...at(f0, 1, 4, 3)], [1.75, ...at(f1, 6, 10, 26)],
[2.32, ...at(f1, 3, 2, 2)], [2.72, ...at(f1, 3, 1, 2)], [3.3, ...at(f3, 4, -24, 10)], [3.75, ...at(f3, 0, 3, 2)], [4.12, ...at(f3, 0, 3, 2)],
[4.8, 600, 190]];
})();
const MS_hand = u => BN_path(u, MS_KEYS);
let MS_SIM = null;
function MS_sim() {
if (MS_SIM) return MS_SIM;
const R = 240, N = Math.ceil(CYC * R) + 2, SUB = 4, dt = 1 / R / SUB;
const F = MS_SEL.map(e => [e[0], MS_field(e[1])]);
const M = [0.9, 0.9, 0.8, 0.95, 1], KM = [1, 1, 1.24, 0.86, 0.8];
const X = new Float32Array(N * 35), st = [];
for (let i = 0; i < 7; i++) for (let c = 0; c < 5; c++) st.push({ x: F[0][1][i].tg[c], v: 0 });
for (let n = 0; n < N; n++) {
const t = n / R;
for (let i = 0; i < 7; i++) {
let fl = F[0][1][i];
for (const [t0, f] of F) if (t0 >= 0 && t >= t0 + f[i].wait) fl = f[i];
for (let c = 0; c < 5; c++) {
const s = st[i * 5 + c], m = M[c], k = fl.k * KM[c], d = 2 * Math.sqrt(k * m) * MS_ZETA;
if (n > 0) for (let q = 0; q < SUB; q++) { s.v += (-k * (s.x - fl.tg[c]) - d * s.v) / m * dt; s.x += s.v * dt; }
X[n * 35 + i * 5 + c] = s.x;
}
}
}
const L = Math.ceil(CYC * 60) + 2, LX = new Float32Array(L), LY = new Float32Array(L), E = UXA_bz(0.22, 1, 0.36, 1)(1 / 60 / 0.22);
let lx = 0, ly = 0;
for (let n = 0; n < L; n++) {
const t = n / 60, [px, py] = MS_hand(t), f = MS_field(MS_selAt(t));
const r = Math.max(1, ...f.map(c => Math.hypot(c.cx, c.cy) + MS_CHIP / 2));
const dx = px - MS_HX, dy = py - MS_HY, d = Math.hypot(dx, dy);
const dr = Math.min(1, d / r) * (d <= r ? 1 : Math.max(0, 1 - (d - r) / MS_FADE)) * MS_GIVE;
const tx = dr > 0 ? dx / (d || 1) * dr : 0, ty = dr > 0 ? dy / (d || 1) * dr : 0;
if (n > 0) { lx += (tx - lx) * E; ly += (ty - ly) * E; }
LX[n] = lx; LY[n] = ly;
}
MS_SIM = { X, N, R, LX, LY, L };
MS_SIM.hov = UXB_changes(t => MS_hit(t));
return MS_SIM;
}
const MS_get = (u, i, c) => { const S = MS_SIM, f = clamp(u * S.R, 0, S.N - 1), n = Math.min(S.N - 2, Math.floor(f)); return mix(S.X[n * 35 + i * 5 + c], S.X[(n + 1) * 35 + i * 5 + c], f - n); };
function MS_hit(u) {
const [px, py] = MS_hand(u);
for (let i = 6; i >= 0; i--) {
const cx = MS_HX + MS_PTS[i][0] + MS_get(u, i, 0), cy = MS_HY + MS_PTS[i][1] + MS_get(u, i, 1), a = -MS_get(u, i, 4) * Math.PI / 180;
const dx = px - cx, dy = py - cy, lx = (dx * Math.cos(a) - dy * Math.sin(a)) / MS_get(u, i, 2), ly = (dx * Math.sin(a) + dy * Math.cos(a)) / MS_get(u, i, 3);
if (Math.abs(lx) <= 22 && Math.abs(ly) <= 22) return i;
}
return -1;
}
CELLS[79] = (k, w, h, u) => {
const bg = k.createRadialGradient(MS_HX, MS_HY, 20, MS_HX, MS_HY, 320); bg.addColorStop(0, '#F3EEFF'); bg.addColorStop(1, '#DCD0FA');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const S = MS_sim(), sel = MS_selAt(u);
const lf = clamp(u * 60, 0, S.L - 1), ln = Math.min(S.L - 2, Math.floor(lf)), lx = mix(S.LX[ln], S.LX[ln + 1], lf - ln), ly = mix(S.LY[ln], S.LY[ln + 1], lf - ln);
const ease = UXA_bz(0.25, 0.1, 0.25, 1);
for (let i = 0; i < 7; i++) {
const hov = UXB_ramp(u, S.hov.map(e => [e[0], e[1] === i ? 1 : 0]), 0.22, ease);
const mk = UXB_ramp(u, MS_SEL.map(e => [e[0], e[1] === i ? 1 : 0]), 0.22, ease);
const on = i === sel ? 1 : 0, H = MS_HUE[i];
k.save();
k.translate(MS_HX + MS_PTS[i][0] + MS_get(u, i, 0), MS_HY + MS_PTS[i][1] + MS_get(u, i, 1));
k.rotate(MS_get(u, i, 4) * Math.PI / 180); k.scale(MS_get(u, i, 2), MS_get(u, i, 3)); k.translate(lx, ly);
const hn = hov * (1 - on), hs = hov * on;
const pale = UXB_mix('#ffffff', H[0], 0.34 + 0.16 * hn), full = UXB_mix(H[0], '#1d1640', 0.22 * hs);
const c = pale.map((v, j) => Math.round(v + (full[j] - v) * mk));
k.beginPath(); k.arc(0, 0, 22, 0, TAU);
k.fillStyle = `rgb(${c.join(',')})`; k.fill();
k.strokeStyle = rgba(UXB_mix(H[0], H[0], 0), 0.45 * (1 - mk)); k.lineWidth = 1 / MS_get(u, i, 2); k.stroke();
if (mk > 0.003) {
if (!MS_PATH[i]) MS_PATH[i] = new Path2D(MS_MARKS[i]);
k.save(); k.globalAlpha = mk; k.scale(44 / 48, 44 / 48); k.translate(-24, -24);
k.fillStyle = '#FFFFFF'; k.fill(MS_PATH[i]);
k.restore();
}
k.restore();
}
const [hx, hy] = MS_hand(u);
let press = 0;
for (const e of MS_SEL) if (e[0] > 0) press = Math.max(press, UXB_press(u, e[0]));
cursor(k, hx, hy, press);
};
const PK_S = 0.9;
const PK_FACE = 28, PK_LAP = 10, PK_R = 20, PK_ROW = 48, PK_CARDW = 264, PK_CARDH = 8 + 4 * PK_ROW + 8;
const PK_BG0 = '#FFF6CF', PK_BG1 = '#FFD98A', PK_SLAB = '#28235E', PK_INK = '#FFFFFF', PK_ROLE = '#B9B3EC', PK_CHEV = '#9C95DD';
const PK_RING = [40, 35, 94];
const PK_VH = CH / PK_S;
const PK_CT = (PK_VH - PK_CARDH) / 2, PK_CX = 257, PK_PX = 77, PK_PY = PK_VH / 2;
const PK_CAST = [
['Adam Marsh', 'Design', [242, 84, 91], 'A'], ['Priya Raman', 'Research', [139, 92, 246], 'P'],
['Nora Wilder', 'Engineering', [13, 148, 136], 'N'], ['Marco Bellini', 'Product', [59, 130, 246], 'M'],
];
const PK_ON = [[0.9, 5.5], [1.7, 4.2], [2.5, 5.5], null];
const PK_CLICKS = [0.9, 1.7, 2.5, 4.2];
const PK_KEYS = [[0, 650, 250], [0.8, 496, 44], [1.0, 496, 44], [1.6, 496, 92], [1.8, 496, 92], [2.4, 496, 140], [2.6, 496, 140],
[3.15, 470, 188], [3.55, 470, 188], [4.1, 496, 92], [4.3, 496, 92], [4.85, 660, 250]].map(([t, x, y]) => [t, x * PK_S, y * PK_S]);
const PK_EZ = UXA_bz(0.22, 1, 0.36, 1), PK_EASE = UXA_bz(0.25, 0.1, 0.25, 1);
function PK_spring(t, k, c, m) {
if (t <= 0) return 0;
const w = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m));
if (z < 0.999) { const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)); }
if (z < 1.001) return 1 - Math.exp(-w * t) * (1 + w * t);
const s = Math.sqrt(z * z - 1), r1 = -w * (z - s), r2 = -w * (z + s);
return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}
const PK_TIGHT = t => PK_spring(t, 380, 34, 0.7);
const PK_LOOSE = t => PK_spring(t, 500, 18, 0.8);
const PK_TICK = t => PK_spring(t, 500, 18, 0.6);
const PK_count = u => PK_ON.filter(p => p && u >= p[0] && u < p[1]).length;
const PK_CNT = (() => {
const ts = [...new Set(PK_ON.filter(Boolean).flat())].sort((a, b) => a - b);
return [[-1, 0], ...ts.map(t => [t, PK_count(t)])];
})();
const PK_EVTS = PK_CNT.slice(1).map(e => e[0]);
const PK_rail = n => (n ? PK_FACE + (n - 1) * (PK_FACE - PK_LAP) : 0);
function PK_index(i, u) {
let n = 0;
for (let j = 0; j < i; j++) { const p = PK_ON[j]; if (p && u >= p[0] && u < p[1]) n++; }
return n;
}
function PK_rowAt(u) {
if (u < 0.2 || u > 4.9) return -1;
const [x, y] = BN_path(u, PK_KEYS), ox = x / PK_S, oy = y / PK_S;
if (ox < PK_CX + 8 || ox > PK_CX + PK_CARDW - 8) return -1;
const r = Math.floor((oy - PK_CT - 8) / PK_ROW);
return r >= 0 && r < 4 ? r : -1;
}
let PK_HOV = null;
function PK_face(k, x, y, d, p, ring) {
if (ring) { k.fillStyle = rgba(PK_RING, 1); k.beginPath(); k.arc(x, y, d / 2 + 2, 0, TAU); k.fill(); }
k.fillStyle = rgba(p[2], 1); k.beginPath(); k.arc(x, y, d / 2, 0, TAU); k.fill();
txt(k, p[3], x, y - d / 2 + d * 61 / 96, UXB_f(500, d * 40 / 96), '#FFFFFF', 'center');
}
CELLS[80] = (k, w, h, u) => {
if (!PK_HOV) PK_HOV = [0, 1, 2, 3].map(r => UXB_changes(t => (PK_rowAt(t) === r ? 1 : 0)));
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, PK_BG0); bg.addColorStop(1, PK_BG1);
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
k.save(); k.scale(PK_S, PK_S);
k.fillStyle = PK_SLAB; rr(k, PK_CX, PK_CT, PK_CARDW, PK_CARDH, PK_R); k.fill();
for (let r = 0; r < 4; r++) {
const p = PK_CAST[r], y0 = PK_CT + 8 + r * PK_ROW, cy = y0 + PK_ROW / 2;
const hv = UXB_ramp(u, PK_HOV[r], 0.16, PK_EASE);
if (hv > 0.003) { k.fillStyle = `rgba(255,255,255,${0.1 * hv})`; rr(k, PK_CX + 8, y0, PK_CARDW - 16, PK_ROW, PK_R - 6); k.fill(); }
PK_face(k, PK_CX + 32, cy, 32, p, false);
txt(k, p[0], PK_CX + 60, cy - 3, UXB_f(400, 13), PK_INK);
txt(k, p[1], PK_CX + 60, cy + 12, UXB_f(400, 11), PK_ROLE);
const on = PK_ON[r], mx = PK_CX + PK_CARDW - 34, my = cy - 9;
const m = on ? UXB_ramp(u, [[-1, 0], [on[0], 1], [on[1], 0]], 0.16, PK_EASE) : 0;
if (m > 0.003) { k.fillStyle = rgba(p[2], m); rr(k, mx, my, 18, 18, 6); k.fill(); }
k.strokeStyle = m > 0.003 ? rgba(lerpC([185, 179, 236], p[2], m), mix(0.45, 1, m)) : 'rgba(185,179,236,0.45)'; k.lineWidth = 1.5; rr(k, mx + 0.75, my + 0.75, 16.5, 16.5, 5.25); k.stroke();
if (on && u >= on[0]) {
const sc = u < on[1] ? mix(0.4, 1, PK_TICK(u - on[0])) : mix(1, 0.4, PK_TICK(u - on[1]));
const al = u < on[1] ? clamp(PK_TICK(u - on[0])) : 1 - clamp(PK_TICK(u - on[1]));
if (al > 0.003) {
k.save(); k.translate(mx + 9, my + 9); k.scale(sc * 14 / 24, sc * 14 / 24); k.translate(-12, -12);
k.globalAlpha = al; k.strokeStyle = '#FFFFFF'; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(20, 6); k.lineTo(9, 17); k.lineTo(4, 12); k.stroke(); k.restore();
}
}
}
const rail = UXB_ramp(u, PK_CNT.map(([t, n]) => [t, PK_rail(n)]), 0.22, PK_EZ);
const la = UXB_ramp(u, PK_CNT.map(([t, n]) => [t, n ? 0 : 1]), 0.22, PK_EZ);
k.font = UXB_f(500, 14); const lw = k.measureText('Unassigned').width;
const pw = rail + 46 + la * (lw + 6), px = PK_PX, py = PK_PY - 22;
k.fillStyle = PK_SLAB; rr(k, px, py, pw, 44, PK_R); k.fill();
if (la > 0.003) {
k.save(); rr(k, px, py, pw, 44, PK_R); k.clip(); k.globalAlpha = la * la;
txt(k, 'Unassigned', px + 8 + rail + 6, PK_PY, UXB_f(500, 14), PK_INK, 'left', 'middle'); k.restore();
}
const chx = px + 8 + rail + 10 + la * (lw + 6);
k.save(); k.translate(chx, PK_PY - 8); k.scale(16 / 24, 16 / 24);
k.strokeStyle = PK_CHEV; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(6, 15); k.lineTo(12, 9); k.lineTo(18, 15); k.stroke(); k.restore();
const order = u < 4.2 ? [2, 1, 0] : [1, 2, 0];
for (const i of order) {
const on = PK_ON[i]; if (!on || u < on[0]) continue;
const leave = u >= on[1], end = Math.min(u, on[1] - 1e-6), step = PK_FACE - PK_LAP;
let x = PK_index(i, on[0]) * step, last = x;
for (const tc of PK_EVTS) if (tc > on[0] && tc <= end) { const nx = PK_index(i, tc) * step; x += (nx - last) * PK_TIGHT(u - tc); last = nx; }
const tt = u - (leave ? on[1] : on[0]), a = PK_TIGHT(tt), b = PK_LOOSE(tt);
const sc = leave ? mix(1, 0.2, a) : mix(0.2, 1, a), dy = leave ? mix(0, -6, a) : mix(-10, 0, a);
const rot = (leave ? mix(0, 14, b) : mix(-22, 0, b)) * Math.PI / 180;
const op = leave ? 1 - seg(tt, 0, 0.16) : seg(tt, 0, 0.16);
if (op <= 0.003) continue;
k.save(); k.globalAlpha = op; k.translate(px + 8 + x + PK_FACE / 2, PK_PY + dy); k.rotate(rot); k.scale(sc, sc);
PK_face(k, 0, 0, PK_FACE, PK_CAST[i], true); k.restore();
}
k.restore();
const [hx, hy] = BN_path(u, PK_KEYS);
for (const tc of PK_CLICKS) ripple(k, BN_path(tc, PK_KEYS)[0], BN_path(tc, PK_KEYS)[1], (u - tc) / 0.5, '255,255,255');
if (u > 0.2 && u < 4.9) cursor(k, hx, hy, PK_CLICKS.reduce((s, tc) => s + UXB_press(u, tc), 0));
};
const AR_S = 0.6;
const AR_W = 276, AR_GAP = 16, AR_BAR = 36, AR_TAB = 40, AR_CORNER = 20, AR_MS = 0.52;
const AR_BG0 = '#EAF4FF', AR_BG1 = '#BCDBFF';
const AR_BLUE = '#2563EB', AR_NAVY = '#1E3A8A';
const AR_SKY0 = '#4FA8F5', AR_SKY1 = '#BFE3FF', AR_SUN = '#FFC83D';
const AR_SHAPES = [[276, 207], [239, 239], [207, 276]];
const AR_MARK = [[1.5, 3.38, 15, 11.25], [2.5, 2.5, 13, 13], [3.38, 1.5, 11.25, 15]];
const AR_EZ = UXA_bz(0.22, 1, 0.36, 1), AR_COL = UXA_bz(0.25, 0.1, 0.25, 1);
const AR_OX = (CW / AR_S - AR_W) / 2, AR_OY = (CH / AR_S - (AR_W + AR_GAP + AR_BAR)) / 2;
const AR_TX = AR_OX + (AR_W - (3 * AR_TAB + 4)) / 2, AR_TY = AR_OY + AR_W + AR_GAP;
const AR_EVS = [[-1, 1], [0.9, 0], [2.4, 2], [3.9, 1]];
const AR_tab = i => [(AR_TX + 2 + AR_TAB * i + AR_TAB / 2) * AR_S, (AR_TY + AR_BAR / 2) * AR_S];
const AR_KEYS = [[0, 470, 250], [0.8, ...AR_tab(0)], [1.0, ...AR_tab(0)], [2.3, ...AR_tab(2)], [2.5, ...AR_tab(2)],
[3.8, ...AR_tab(1)], [4.0, ...AR_tab(1)], [4.8, 470, 250]];
const AR_HILLS = [
['#9BD86B', [453.0, 429.8, 424.8, 440.5, 468.7, 494.4, 504.0, 492.4, 465.7]],
['#3FB56B', [579.7, 606.0, 599.4, 567.0, 544.5, 556.6, 590.0, 608.0, 590.9]],
['#139A8C', [665.3, 681.9, 703.8, 711.8, 698.8, 676.3, 664.1, 672.9, 695.0]],
];
function AR_pic(k) {
const g = k.createLinearGradient(0, 0, 0, 800);
g.addColorStop(0, AR_SKY0); g.addColorStop(0.7, AR_SKY1);
k.fillStyle = g; k.fillRect(0, 0, 600, 800);
k.fillStyle = 'rgba(255,200,61,0.28)'; k.beginPath(); k.arc(342, 257, 78, 0, TAU); k.fill();
k.fillStyle = AR_SUN; k.beginPath(); k.arc(342, 257, 54, 0, TAU); k.fill();
for (const [c, ys] of AR_HILLS) {
k.fillStyle = c; k.beginPath(); k.moveTo(0, 800);
ys.forEach((y, i) => k.lineTo(i * 75, y)); k.lineTo(600, 800); k.closePath(); k.fill();
}
}
CELLS[81] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH);
bg.addColorStop(0, AR_BG0); bg.addColorStop(1, AR_BG1);
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
k.save(); k.scale(AR_S, AR_S);
const fw = UXB_ramp(u, AR_EVS.map(([t, i]) => [t, AR_SHAPES[i][0]]), AR_MS, AR_EZ);
const fh = UXB_ramp(u, AR_EVS.map(([t, i]) => [t, AR_SHAPES[i][1]]), AR_MS, AR_EZ);
const fx = AR_OX + (AR_W - fw) / 2, fy = AR_OY + (AR_W - fh) / 2;
k.save(); k.shadowColor = 'rgba(30,58,138,0.22)'; k.shadowBlur = 18; k.shadowOffsetY = 6;
k.fillStyle = AR_SKY1; rr(k, fx, fy, fw, fh, AR_CORNER); k.fill(); k.restore();
k.save(); rr(k, fx, fy, fw, fh, AR_CORNER); k.clip();
k.fillStyle = AR_SKY1; k.fillRect(fx, fy, fw, fh);
const s = Math.max(fw / 600, fh / 800);
k.translate(fx + fw / 2 - 300 * s, fy + fh / 2 - 400 * s); k.scale(s, s); AR_pic(k);
k.restore();
k.fillStyle = 'rgba(37,99,235,0.14)'; rr(k, AR_TX, AR_TY, 3 * AR_TAB + 4, AR_BAR, AR_BAR / 2); k.fill();
const th = UXB_ramp(u, AR_EVS, AR_MS * 0.55, AR_EZ);
const bx = AR_TX + 2 + th * AR_TAB;
k.fillStyle = 'rgba(30,58,138,0.25)'; rr(k, bx, AR_TY + 3, AR_TAB, AR_BAR - 4, (AR_BAR - 4) / 2); k.fill();
k.fillStyle = AR_BLUE; rr(k, bx, AR_TY + 2, AR_TAB, AR_BAR - 4, (AR_BAR - 4) / 2); k.fill();
for (let i = 0; i < 3; i++) {
const on = UXB_ramp(u, AR_EVS.map(([t, j]) => [t, j === i ? 1 : 0]), 0.16, AR_COL);
const pr = AR_EVS.reduce((a, [t, j]) => a + (j === i ? UXB_press(u, t) : 0), 0);
const cx = AR_TX + 2 + AR_TAB * i + AR_TAB / 2, cy = AR_TY + AR_BAR / 2, sc = 1 - 0.04 * pr;
const [mx, my, mw, mh] = AR_MARK[i];
k.save(); k.translate(cx, cy); k.scale(sc, sc); k.translate(-9, -9);
k.strokeStyle = rgba(UXB_mix(AR_NAVY, '#FFFFFF', on), 1); k.lineWidth = 1.5; rr(k, mx, my, mw, mh, 2); k.stroke();
k.restore();
}
k.restore();
const [px, py] = BN_path(u, AR_KEYS);
for (const [t] of AR_EVS.slice(1)) { const [rx, ry] = BN_path(t, AR_KEYS); ripple(k, rx, ry, (u - t) / 0.5, '37,99,235'); }
if (u > 0.2 && u < 4.9) cursor(k, px, py, AR_EVS.slice(1).reduce((a, [t]) => a + UXB_press(u, t), 0));
};
const PL_S = 1.4;
const PL_W = 300, PL_PAD = 10, PL_BAR = 58, PL_TOOL = 30, PL_GAP = 6, PL_CORNER = 14, PL_SEAM = 4, PL_N = 4;
const PL_MS = 0.76, PL_OUT = 0.4;
const PL_BARW = PL_W - (PL_TOOL + PL_PAD * 2) - PL_GAP - PL_PAD * 2;
const PL_SEG = (PL_BARW - PL_SEAM * (PL_N - 1)) / PL_N, PL_STEP = PL_SEG + PL_SEAM;
const PL_SLABR = PL_CORNER + PL_PAD;
const PL_OX = (CW / PL_S - PL_W) / 2, PL_OY = (CH / PL_S - (PL_BAR + PL_PAD * 2)) / 2;
const PL_PRESS = [1.2, 3.0, 4.8];
const PL_EZ = UXA_bz(0.22, 1, 0.36, 1);
const PL_BG0 = '#1B1F3B', PL_BG1 = '#0B0D1A';
const PL_SLAB = '#262B47', PL_EDGE = 'rgba(255,255,255,0.08)', PL_KEY = '#FF5C7A';
function PL_lin(L, C, H) {
const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const PL_hex = (L, C, H) => '#' + PL_lin(L, C, H).map(v => Math.round(clamp(v <= 0.0031308 ? 12.92 * v : 1.055 * Math.abs(v) ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0')).join('');
function PL_vivid(L, C, H) {
let c = C;
while (c > 0.01 && PL_lin(L, c, H).some(v => v < -0.0005 || v > 1.0005)) c -= 0.004;
return PL_hex(L, c, H);
}
const PL_PALS = (() => {
let sd = 5; const rnd = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); };
const wrap = x => ((x % 360) + 360) % 360;
let base = 150;
const make = (mood, dir) => {
base = wrap(base + rnd(60, 300));
const out = [];
for (let i = 0; i < PL_N; i++) {
const p = i / (PL_N - 1);
if (mood === 'ramp') { const st = rnd(14, 26) * dir; out.push([0.92 - p * 0.36, 0.12 + Math.sin(p * Math.PI) * 0.12, base + i * st]); }
else if (mood === 'triad') out.push([rnd(0.58, 0.82), 0.22, base + (i % 3) * 120 * dir + rnd(-8, 8)]);
else out.push(i === PL_N - 1 ? [0.6, 0.26, base + 180 * dir] : [rnd(0.8, 0.87), 0.18, base + i * 18 * dir]);
}
out.sort((x, y) => y[0] - x[0]);
for (const c of out) { const hh = wrap(c[2]); if (hh > 60 && hh < 120 && c[0] < 0.62) c[0] = 0.62 + (0.62 - c[0]) * 0.2; }
return out.map(([L, C, H]) => PL_vivid(L, C, wrap(H)));
};
return [make('ramp', 1), make('triad', -1), make('accent', 1)];
})();
const PL_pal = j => PL_PALS[j % PL_PALS.length];
const PL_back = x => { const c = 1.7, v = x - 1; return 1 + (c + 1) * v ** 3 + c * v ** 2; };
const PL_swell = ti => (ti <= 0 ? 0 : ti >= 1 ? 0 : ti < PL_OUT ? 1 - (1 - ti / PL_OUT) ** 3 : 1 - PL_back((ti - PL_OUT) / (1 - PL_OUT)));
const PL_BTN = [(PL_OX + PL_W - PL_PAD - PL_TOOL / 2) * PL_S, (PL_OY + PL_PAD + PL_BAR / 2) * PL_S];
const PL_KEYS = [[0, 600, 250], [1.0, PL_BTN[0], PL_BTN[1]], [5.2, PL_BTN[0], PL_BTN[1]], [5.9, 610, 240]];
const PL_ICON = ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'];
let PL_P2 = null;
CELLS[82] = (k, w, h, u) => {
if (!PL_P2) PL_P2 = PL_ICON.map(d => new Path2D(d));
const bg = k.createRadialGradient(CW / 2, CH * 0.4, 20, CW / 2, CH / 2, CW * 0.6);
bg.addColorStop(0, PL_BG0); bg.addColorStop(1, PL_BG1);
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
let j = 0, ti = 0;
for (let i = 0; i < PL_PRESS.length; i++) if (u >= PL_PRESS[i]) { j = i; ti = (u - PL_PRESS[i]) / PL_MS; }
const started = u >= PL_PRESS[0], run = started && ti < 1;
const done = started ? (ti >= 1 ? j + 1 : j) : 0;
const sw = run ? PL_swell(ti) : 0, d = Math.max(0, sw);
const shown = run && ti >= PL_OUT ? PL_pal(j + 1) : PL_pal(done);
k.save(); k.scale(PL_S, PL_S); k.translate(PL_OX, PL_OY);
const slabW = PL_BARW + PL_PAD * 2, slabH = PL_BAR + PL_PAD * 2, beat = 1 - 0.035 * sw;
k.save(); k.translate(slabW / 2, slabH / 2); k.scale(beat, beat); k.translate(-slabW / 2, -slabH / 2);
k.save(); k.shadowColor = 'rgba(0,0,0,0.45)'; k.shadowBlur = 16; k.shadowOffsetY = 5;
k.fillStyle = PL_SLAB; rr(k, 0, 0, slabW, slabH, PL_SLABR); k.fill(); k.restore();
k.strokeStyle = PL_EDGE; k.lineWidth = 1; rr(k, 0.5, 0.5, slabW - 1, slabH - 1, PL_SLABR - 0.5); k.stroke();
for (let i = 0; i < PL_N; i++) {
const side = mix(PL_SEG, PL_BAR * 0.66, d), hh = mix(PL_BAR, PL_BAR * 0.66, d);
k.fillStyle = shown[i]; rr(k, PL_PAD + i * PL_STEP + (PL_SEG - side) / 2, PL_PAD + (PL_BAR - hh) / 2, side, hh, mix(PL_CORNER, hh / 2, d)); k.fill();
}
k.restore();
const tx = slabW + PL_GAP, tw = PL_TOOL + PL_PAD * 2;
const pr = PL_PRESS.reduce((a, t) => a + UXB_press(u, t), 0), ts = 1 - 0.04 * PL_EZ(clamp(pr));
k.save(); k.translate(tx + tw / 2, slabH / 2); k.scale(ts, ts); k.translate(-tw / 2, -slabH / 2);
k.save(); k.shadowColor = 'rgba(255,92,122,0.35)'; k.shadowBlur = 16; k.shadowOffsetY = 5;
k.fillStyle = PL_KEY; rr(k, 0, 0, tw, slabH, PL_SLABR); k.fill(); k.restore();
const rot = PL_PRESS.reduce((a, t) => a + Math.PI * PL_EZ(seg(u, t, t + 0.6)), 0);
const hv = UXB_ramp(u, [[-1, 0], [0.95, 1], [5.25, 0]], 0.16, out3);
k.translate(tw / 2, slabH / 2); k.rotate(rot); k.scale(18 / 24, 18 / 24); k.translate(-12, -12);
k.strokeStyle = `rgba(255,255,255,${1 - 0.25 * hv})`; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
for (const p of PL_P2) k.stroke(p);
k.restore();
k.restore();
const [px, py] = BN_path(u, PL_KEYS);
for (const t of PL_PRESS) ripple(k, PL_BTN[0], PL_BTN[1], (u - t) / 0.5, '255,255,255');
if (u > 0.4 && u < 5.95) cursor(k, px, py, pr);
};
const SP_S = 2.4, SP_N = 5, SP_DOT = 8, SP_BAR = 36, SP_GAP = 8, SP_PAD = 14, SP_H = SP_DOT + SP_PAD * 2;
const SP_PLAY = 0.8, SP_PACE = 0.85, SP_RESET = 5.4, SP_MOVE = 0.52, SP_LEAD = 0.06, SP_RISE = 0.3, SP_STAG = 0.055;
const SP_AMP = 0.34, SP_SELF = 0.3, SP_REACH = 8, SP_INK_R = -Math.log(0.78) * 60;
const SP_END = SP_PLAY + SP_N * SP_PACE;
const SP_TW = SP_GAP + SP_BAR + (SP_N - 1) * (SP_DOT + SP_GAP) - SP_GAP;
const SP_RW = SP_TW + SP_PAD * 2 + 8 + SP_H;
const SP_OX = (CW - SP_RW * SP_S) / 2, SP_OY = (CH - SP_H * SP_S) / 2;
const SP_BX = SP_OX + (SP_RW - SP_H / 2) * SP_S, SP_BY = SP_OY + SP_H / 2 * SP_S;
const SP_EV = [];
for (let j = 1; j < SP_N; j++) SP_EV.push([SP_PLAY + j * SP_PACE, j - 1, j]);
SP_EV.push([SP_RESET, SP_N - 1, 0]);
const SP_KEYS = [[0.2, 575, 205], [0.62, SP_BX + 3, SP_BY + 5], [0.95, SP_BX + 3, SP_BY + 5], [1.75, 590, 225]];
const SP_PAUSE_L = [6, 4, 10, 4, 10, 20, 6, 20], SP_PLAY_L = [6.5, 4, 13.25, 8, 13.25, 16, 6.5, 20];
const SP_PAUSE_R = [14, 4, 18, 4, 18, 20, 14, 20], SP_PLAY_R = [13.25, 8, 20, 12, 20, 12, 13.25, 16];
const SP_OUTC = UXA_bz(0.22, 1, 0.36, 1), SP_EASE = UXA_bz(0.25, 0.1, 0.25, 1);
const SP_DOTC = 'rgba(224,231,255,.34)', SP_TRACK = '#4F46E5', SP_INKC = '#FCD34D', SP_BTN = '#FB7185', SP_SHADOW = 'rgba(55,48,163,.28)';
function SP_layout(at) {
const out = []; let x = 0;
for (let i = 0; i < SP_N; i++) { const w = i === at ? SP_BAR : SP_DOT; out.push([x, x + w]); x += w + SP_GAP; }
return out;
}
function SP_ink(i, u) {
const s = SP_PLAY + i * SP_PACE;
const segs = [[0, 0, 0], [s, 0, 1 / SP_PACE], [s + SP_PACE, 1, 0], [SP_RESET, 0, 0]];
let y = 0;
for (let j = 0; j < segs.length; j++) {
const [t0, a, b] = segs[j], t1 = j + 1 < segs.length ? segs[j + 1][0] : Infinity;
if (u <= t0) break;
const t = Math.min(u, t1) - t0, c = b / SP_INK_R;
y = a + b * t - c + (y - a + c) * Math.exp(-SP_INK_R * t);
}
return y;
}
function SP_quad(k, a, b, t, dx) {
k.beginPath();
for (let i = 0; i < 8; i += 2) k[i ? 'lineTo' : 'moveTo'](mix(a[i], b[i], t) + dx, mix(a[i + 1], b[i + 1], t));
k.closePath(); k.fill(); k.stroke();
}
CELLS[83] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#E0E7FF'); bg.addColorStop(1, '#FCE7F3');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
let ev = null; for (const e of SP_EV) if (u >= e[0]) ev = e;
const A = SP_layout(ev ? ev[1] : 0), B = SP_layout(ev ? ev[2] : 0), mv = ev ? out3(seg(u, ev[0], ev[0] + SP_MOVE)) : 1;
const cur = ev ? ev[2] : 0;
k.save(); k.translate(SP_OX, SP_OY); k.scale(SP_S, SP_S);
k.save(); k.shadowColor = SP_SHADOW; k.shadowBlur = 12; k.shadowOffsetY = 3;
k.fillStyle = SP_TRACK; rr(k, 0, 0, SP_TW + SP_PAD * 2, SP_H, SP_H / 2); k.fill(); k.restore();
for (let i = 0; i < SP_N; i++) {
const l = mix(A[i][0], B[i][0], mv), r = mix(A[i][1], B[i][1], mv), dw = Math.max(0, r - l);
let sy = 1;
if (ev) {
const from = ev[1], org = ev[2], span = Math.abs(org - from), skip = Math.max(0, span - SP_REACH);
let delay = -1, share = 1;
if (i === org) { delay = Math.min(span, SP_REACH) * SP_STAG; share = SP_SELF; }
else if (i >= Math.min(from, org) && i <= Math.max(from, org)) { const q = Math.abs(i - from); if (span - q <= SP_REACH) delay = (q - skip) * SP_STAG; }
if (delay >= 0) { const p = (u - ev[0] - SP_LEAD - delay) / SP_RISE; if (p > 0 && p < 1) sy = 1 + Math.sin(Math.PI * p) * SP_AMP * share; }
}
k.save(); k.translate(SP_PAD + l, SP_PAD + SP_DOT / 2); k.scale(1, sy);
k.fillStyle = SP_DOTC; rr(k, 0, -SP_DOT / 2, dw, SP_DOT, SP_DOT / 2); k.fill();
const ink = SP_ink(i, u);
if (ink > 0.001) {
const iw = Math.max(Math.min(SP_DOT, dw), dw * Math.min(1, ink));
k.globalAlpha = i === cur ? Math.min(1, ink * 14) : 1;
k.fillStyle = SP_INKC; rr(k, 0, -SP_DOT / 2, iw, SP_DOT, SP_DOT / 2); k.fill();
}
k.restore();
}
const bx = SP_RW - SP_H / 2, by = SP_H / 2;
const sc = UXB_ramp(u, [[0, 1], [0.7, 0.96], [SP_PLAY, 1]], 0.16, SP_OUTC);
k.save(); k.translate(bx, by); k.scale(sc, sc);
const hv = UXB_ramp(u, [[0, 0], [0.56, 1], [1.05, 0]], 0.16, SP_EASE);
k.save(); k.shadowColor = 'rgba(190,18,60,.3)'; k.shadowBlur = 12; k.shadowOffsetY = 3;
k.fillStyle = rgba(UXB_mix(SP_BTN, '#F43F5E', hv), 1); k.beginPath(); k.arc(0, 0, SP_H / 2, 0, TAU); k.fill(); k.restore();
const t = UXB_ramp(u, [[0, 1], [SP_PLAY, 0], [SP_END, 1]], 0.3, inOut3), goo = Math.sin(clamp(t) * Math.PI);
const playing = u >= SP_PLAY && u < SP_END, tip = (playing ? -9 : 9) * goo * Math.PI / 180;
const col = '#FFFFFF';
k.rotate(tip); k.scale((1 - 0.13 * goo) * 14 / 24, (1 + 0.11 * goo) * 14 / 24); k.translate(-12, -12);
k.fillStyle = col; k.strokeStyle = col; k.lineWidth = 2; k.lineJoin = 'round';
SP_quad(k, SP_PAUSE_L, SP_PLAY_L, t, 1.6 * goo); SP_quad(k, SP_PAUSE_R, SP_PLAY_R, t, -1.6 * goo);
k.restore();
k.restore();
if (u > 0.2 && u < 1.75) { const p = BN_path(u, SP_KEYS); cursor(k, p[0], p[1], seg(u, 0.66, 0.7) * (1 - seg(u, 0.8, 0.86))); }
};
const LC_S = 1.12, LC_CX = CW / 2, LC_CY = CH / 2;
const LC_PILL_W = 18 + 8 + 44 + 34, LC_PILL_H = 38, LC_PANEL_W = 212, LC_PANEL_H = 166;
const LC_CORNER = 20, LC_SHUT_R = Math.min(19, LC_CORNER * 19 / 20), LC_ROW_R = Math.min(17, LC_CORNER - 10);
const LC_PRESS = 1.0, LC_OPEN = LC_PRESS + 0.06, LC_CLOSE = 3.8;
const LC_W0 = Math.sqrt(420 / 0.5), LC_Z = 30 / (2 * Math.sqrt(420 * 0.5)), LC_SD = Math.sqrt(LC_Z * LC_Z - 1);
const LC_R1 = -LC_W0 * (LC_Z - LC_SD), LC_R2 = -LC_W0 * (LC_Z + LC_SD);
const LC_spring = t => (t <= 0 ? 0 : t > 1.5 ? 1 : 1 - (LC_R2 * Math.exp(LC_R1 * t) - LC_R1 * Math.exp(LC_R2 * t)) / (LC_R2 - LC_R1));
const LC_OUTC = UXA_bz(0.22, 1, 0.36, 1), LC_EASE = UXA_bz(0.25, 0.1, 0.25, 1);
const LC_ITEMS = ['Document', 'Spreadsheet', 'Board', 'Folder'];
const LC_TILE = ['#FBBF24', '#34D399', '#38BDF8', '#FB923C'], LC_GLYPH = '#2E1065';
const LC_ICON = [
['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8', 'M16 13H8', 'M16 17H8'],
['M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18'],
['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M3 12h18', 'M12 3v18'],
['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'],
['M5 12h14', 'M12 5v14'],
];
let LC_P2D = null;
function LC_icon(k, i, x, y, col) {
if (!LC_P2D) LC_P2D = LC_ICON.map(ps => ps.map(d => new Path2D(d)));
k.save(); k.translate(x, y); k.scale(16 / 24, 16 / 24);
k.strokeStyle = col; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
for (const p of LC_P2D[i]) k.stroke(p);
k.restore();
}
const LC_rowY = i => -LC_PANEL_H / 2 + 12 + i * 36;
const LC_KEYS = [[0.3, 486, 222], [0.85, LC_CX + 6, LC_CY + 8], [1.2, LC_CX + 6, LC_CY + 8], [1.75, LC_CX - 12, LC_CY - 20], [2.3, LC_CX - 12, LC_CY - 20],
[2.75, LC_CX + 22, LC_CY - 60], [3.05, LC_CX + 22, LC_CY - 60], [3.5, 452, 70], [3.9, 452, 70], [4.75, 578, 232]];
function LC_hit(u) {
if (u < LC_OPEN || u >= LC_CLOSE) return -1;
const [px, py] = BN_path(u, LC_KEYS), x = (px - LC_CX) / LC_S, y = (py - LC_CY) / LC_S;
if (Math.abs(x) > LC_PANEL_W / 2 - 12) return -1;
for (let i = 0; i < 4; i++) if (y >= LC_rowY(i) && y < LC_rowY(i) + 34) return i;
return -1;
}
const LC_HEV = UXB_changes(LC_hit);
function LC_ramp(u, evs, ez) {
let from = evs[0][1], to = from, t0 = -1e9, d = 1;
for (let i = 1; i < evs.length; i++) {
const e = evs[i]; if (e[0] > u) break;
from = mix(from, to, ez(seg(e[0], t0, t0 + d))); to = e[1]; t0 = e[0]; d = e[2];
}
return mix(from, to, ez(seg(u, t0, t0 + d)));
}
function LC_hover(u, i) {
const evs = [[-1, 0]];
for (let j = 1; j < LC_HEV.length; j++) { const [t, v] = LC_HEV[j], on = v === i ? 1 : 0; if (on !== evs[evs.length - 1][1]) evs.push([t, on, on ? 0.16 : 0.22]); }
return LC_ramp(u, evs, LC_EASE);
}
CELLS[84] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#CFFAFE'); bg.addColorStop(1, '#FEF3C7');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const sOpen = LC_spring(u - LC_OPEN), sShut = LC_spring(u - LC_CLOSE), p = u < LC_CLOSE ? sOpen : 1 - sShut;
const bw = mix(LC_PILL_W, LC_PANEL_W, p), bh = mix(LC_PILL_H, LC_PANEL_H, p), br = mix(LC_SHUT_R, LC_CORNER, p);
const sc = LC_ramp(u, [[-1, 1], [LC_PRESS, 0.94, 0.16], [LC_OPEN, 1, 0.42]], LC_OUTC);
const pillA = LC_ramp(u, [[-1, 1], [LC_OPEN, 0, 0.16], [LC_CLOSE, 1, 0.16]], LC_EASE);
k.save(); k.translate(LC_CX, LC_CY); k.scale(LC_S, LC_S);
k.save(); k.scale(sc, sc);
const gr = k.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2); gr.addColorStop(0, '#7C3AED'); gr.addColorStop(1, '#DB2777');
k.save(); k.shadowColor = 'rgba(76,29,149,.32)'; k.shadowBlur = 16; k.shadowOffsetY = 5;
k.fillStyle = gr; rr(k, -bw / 2, -bh / 2, bw, bh, br); k.fill(); k.restore();
if (pillA > 0.002) {
k.globalAlpha = pillA; k.font = UXB_f(600, 13); const tw = k.measureText('Create').width, x0 = -(16 + 8 + tw) / 2;
LC_icon(k, 4, x0, -8, '#FFFFFF'); txt(k, 'Create', x0 + 24, 0.5, UXB_f(600, 13), '#FFFFFF', 'left', 'middle');
k.globalAlpha = 1;
}
k.restore();
k.save(); rr(k, -bw / 2 * sc, -bh / 2 * sc, bw * sc, bh * sc, br * sc); k.clip();
for (let i = 0; i < 4; i++) {
const dl = 0.03 + i * 0.022;
const a = LC_ramp(u, [[-1, 0], [LC_OPEN + dl, 1, 0.16], [LC_CLOSE, 0, 0.16]], LC_EASE);
if (a < 0.002) continue;
const dy = LC_ramp(u, [[-1, 6], [LC_OPEN + dl, 0, 0.22], [LC_CLOSE, 6, 0.22]], LC_OUTC);
const hv = LC_hover(u, i), x = -LC_PANEL_W / 2 + 12, y = LC_rowY(i) + dy, rw = LC_PANEL_W - 24;
k.globalAlpha = a;
if (hv > 0.002) { k.fillStyle = `rgba(255,255,255,${0.18 * hv})`; rr(k, x, y, rw, 34, LC_ROW_R); k.fill(); }
k.fillStyle = LC_TILE[i]; rr(k, x + 12, y + 5, 24, 24, 7); k.fill();
LC_icon(k, i, x + 16, y + 9, LC_GLYPH);
txt(k, LC_ITEMS[i], x + 46, y + 17.5, UXB_f(500, 13), `rgba(255,255,255,${0.9 + 0.1 * hv})`, 'left', 'middle');
k.globalAlpha = 1;
}
k.restore();
k.restore();
if (u > 0.3 && u < 4.75) {
const [px, py] = BN_path(u, LC_KEYS);
ripple(k, px, py, seg(u, LC_PRESS, LC_PRESS + 0.5), '255,255,255'); ripple(k, px, py, seg(u, LC_CLOSE, LC_CLOSE + 0.5), '124,58,237');
cursor(k, px, py, Math.max(UXB_press(u, LC_PRESS), UXB_press(u, LC_CLOSE)));
}
};
const AN_S = 0.8, AN_CW = 272, AN_PAD = 20, AN_COR = 20, AN_DOT = 36, AN_R = AN_DOT / 2, AN_N = 4;
const AN_IN = 1.0, AN_OUT = 3.8, AN_GAP = 0.55 * 0.09;
const AN_OFF = 6 + 0.25 * 24 + AN_R, AN_ARC = AN_COR + AN_OFF, AN_LEN = AN_ARC * Math.PI / 2;
const AN_SAY = 'Reads the thread, writes a summary, and posts it back to the channel it came from.';
const AN_CREW = [['P', '#F472B6'], ['M', '#FBBF24'], ['A', '#60A5FA']];
const AN_BTNC = ['#F43F5E', '#F97316', '#3B82F6', '#8B5CF6'], AN_CARD0 = '#0F766E', AN_CARD1 = '#115E59';
function AN_ride(s) {
if (s <= 0) return [-AN_COR + s, -AN_OFF];
if (s >= AN_LEN) return [AN_OFF, AN_COR + (s - AN_LEN)];
const th = Math.PI / 2 - s / AN_ARC;
return [-AN_COR + AN_ARC * Math.cos(th), AN_COR - AN_ARC * Math.sin(th)];
}
const AN_SPOT = [0, 1, 2, 3].map(i => AN_ride(AN_LEN / 2 + (i - (AN_N - 1) / 2) * (AN_DOT + 12)));
const AN_HID = [-AN_COR, AN_COR];
const AN_SPR = (() => {
const out = [0]; let c = 0, v = 0;
for (let f = 0; f < 240; f++) {
v += (1 - c) * 0.112; v *= 0.66; c += v;
if (Math.abs(1 - c) < 0.0002 && Math.abs(v) < 0.0002) { out.push(1); break; }
out.push(c);
}
return out;
})();
const AN_spr = t => { if (t <= 0) return 0; const f = t * 60, i = Math.floor(f); return i + 1 >= AN_SPR.length ? 1 : mix(AN_SPR[i], AN_SPR[i + 1], f - i); };
const AN_amt = (u, i) => clamp(u < AN_OUT ? AN_spr(u - AN_IN - i * AN_GAP - 1 / 60) : 1 - AN_spr(u - AN_OUT - (AN_N - 1 - i) * AN_GAP - 1 / 60), 0, 1.4);
const AN_ICON = [
['M9 17H7A5 5 0 0 1 7 7h2', 'M15 7h2a5 5 0 1 1 0 10h-2', 'M8 12h8'],
['M5 12h14', 'M12 5v14'],
['M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z', 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'],
['M20 7h-9', 'M14 17H5', 'M20 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0', 'M10 7a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
['M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0', 'M3 12h6', 'M15 12h6'],
];
let AN_P2D = null;
function AN_icon(k, i, x, y, size, col) {
if (!AN_P2D) AN_P2D = AN_ICON.map(ps => ps.map(d => new Path2D(d)));
k.save(); k.translate(x - size / 2, y - size / 2); k.scale(size / 24, size / 24);
k.strokeStyle = col; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round';
for (const p of AN_P2D[i]) k.stroke(p);
k.restore();
}
const AN_LINES = ['Reads the thread, writes a summary,', 'and posts it back to the channel it', 'came from.'];
let AN_FS = 0;
function AN_layout(k) {
if (!AN_FS) { k.font = UXB_f(400, 13); const mw = Math.max(...AN_LINES.map(l => k.measureText(l).width)); AN_FS = Math.min(13, 13 * (AN_CW - AN_PAD * 2) / mw); }
const ch = AN_PAD + 30 + 13 + AN_LINES.length * 19.5 + 16 + 24 + AN_PAD, reach = AN_OFF + AN_R;
const ox = (CW - (AN_CW + reach) * AN_S) / 2, oy = (CH - (ch + reach) * AN_S) / 2 + reach * AN_S;
return { ch, ox, oy, cx: ox + AN_CW * AN_S, cy: oy };
}
function AN_btn(u, i) {
const a = AN_amt(u, i);
return [mix(AN_HID[0], AN_SPOT[i][0], a), mix(AN_HID[1], AN_SPOT[i][1], a), 0.82 + 0.18 * Math.min(a, 1)];
}
const AN_CH = AN_PAD + 30 + 13 + 3 * 19.5 + 16 + 24 + AN_PAD, AN_REACH = AN_OFF + AN_R;
const AN_CX = (CW - (AN_CW + AN_REACH) * AN_S) / 2 + AN_CW * AN_S, AN_CY = (CH - (AN_CH + AN_REACH) * AN_S) / 2 + AN_REACH * AN_S;
const AN_P = (x, y) => [AN_CX + x * AN_S, AN_CY + y * AN_S];
const AN_KEYS = [[0.3, 492, 214], [1.0, ...AN_P(-12, 96)], [1.5, ...AN_P(-70, 60)], [1.8, ...AN_P(-70, 60)],
[2.2, ...AN_P(AN_SPOT[1][0] + 2, AN_SPOT[1][1] + 3)], [2.65, ...AN_P(AN_SPOT[1][0] + 2, AN_SPOT[1][1] + 3)],
[2.95, ...AN_P(AN_SPOT[2][0] + 2, AN_SPOT[2][1] + 3)], [3.4, ...AN_P(AN_SPOT[2][0] + 2, AN_SPOT[2][1] + 3)],
[3.8, ...AN_P(AN_OFF + AN_R + 10, 40)], [4.5, 560, 236]];
function AN_hot(u) {
if (u < AN_IN || u >= AN_OUT) return -1;
const [px, py] = BN_path(u, AN_KEYS);
for (let i = 0; i < AN_N; i++) { const [x, y, s] = AN_btn(u, i), q = AN_P(x, y); if (Math.hypot(px - q[0], py - q[1]) < AN_R * s * AN_S) return i; }
return -1;
}
const AN_HOT = UXB_changes(AN_hot), AN_BACK = UXA_bz(0.24, 1.34, 0.38, 1);
function AN_zoom(u, i) {
const evs = [[0, 1]];
for (let j = 1; j < AN_HOT.length; j++) { const on = AN_HOT[j][1] === i ? 1.12 : 1; if (on !== evs[evs.length - 1][1]) evs.push([AN_HOT[j][0], on]); }
return UXB_ramp(u, evs, 0.16, AN_BACK);
}
CELLS[85] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#D1FAE5'); bg.addColorStop(1, '#DBEAFE');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
const L = AN_layout(k);
for (let i = 0; i < AN_N; i++) {
const [x, y, s] = AN_btn(u, i), z = s * AN_zoom(u, i);
k.save(); k.translate(L.cx + x * AN_S, L.cy + y * AN_S); k.scale(AN_S * z, AN_S * z);
k.fillStyle = AN_BTNC[i]; k.beginPath(); k.arc(0, 0, AN_R, 0, TAU); k.fill();
AN_icon(k, i, 0, 0, 16, '#FFFFFF');
k.restore();
}
const lift = UXB_ramp(u, [[0, 0], [AN_IN, -1], [AN_OUT, 0]], 0.22, AN_BACK);
k.save(); k.translate(L.ox, L.oy + lift * AN_S); k.scale(AN_S, AN_S);
const cg = k.createLinearGradient(0, 0, AN_CW, L.ch); cg.addColorStop(0, AN_CARD0); cg.addColorStop(1, AN_CARD1);
k.save(); k.shadowColor = 'rgba(19,78,74,.3)'; k.shadowBlur = 14; k.shadowOffsetY = 4;
k.fillStyle = cg; rr(k, 0, 0, AN_CW, L.ch, AN_COR); k.fill(); k.restore();
k.fillStyle = 'rgba(255,255,255,.16)'; rr(k, AN_PAD, AN_PAD, 30, 30, Math.min(15, AN_COR * 0.47)); k.fill();
AN_icon(k, 4, AN_PAD + 15, AN_PAD + 15, 18, '#FFFFFF');
k.save(); k.letterSpacing = '-0.16px'; txt(k, 'Node 07', AN_PAD + 38, AN_PAD + 15.5, UXB_f(500, 16), '#FFFFFF', 'left', 'middle'); k.restore();
let y = AN_PAD + 30 + 13;
AN_LINES.forEach((ln, j) => txt(k, ln, AN_PAD, y + 10 + j * 19.5, UXB_f(400, AN_FS), 'rgba(236,253,245,.84)', 'left', 'middle'));
y += AN_LINES.length * 19.5 + 16;
AN_CREW.forEach(([c, g], j) => {
const x = AN_PAD + 12 + j * 18;
k.fillStyle = AN_CARD0; k.beginPath(); k.arc(x, y + 12, 14, 0, TAU); k.fill();
k.fillStyle = g; k.beginPath(); k.arc(x, y + 12, 12, 0, TAU); k.fill();
txt(k, c, x, y + 12.5, UXB_f(600, 10), '#1F2937', 'center', 'middle');
});
txt(k, '+3', AN_PAD + 3 * 18 + 6 + 8, y + 12.5, UXB_f(500, 11), '#99F6E4', 'left', 'middle');
k.restore();
if (u > 0.3 && u < 4.5) { const [px, py] = BN_path(u, AN_KEYS); cursor(k, px, py, 0); }
};
const SLO_S = 1.3;
const SLO_W = 416, SLO_H = 52, SLO_R = 20 * SLO_S;
const SLO_X = (CW - SLO_W) / 2, SLO_Y = 90, SLO_CY = SLO_Y + SLO_H / 2;
const SLO_VISC = 15, SLO_MOM = 55, SLO_TILT = 45, SLO_V0 = 62, SLO_FPS = 60;
const SLO_G1 = [0.6, 1.32], SLO_G2 = [3.45, 3.85];
const SLO_K1 = [[0.6, 62, 0], [1.05, 30, 0], [1.14, 30, 0], [1.5, 78, 0]];
const SLO_vx = v => SLO_X + v / 100 * SLO_W;
const SLO_fx = f => SLO_X + f / 100 * SLO_W;
let SLO_D = null;
function SLO_sim() {
if (SLO_D) return SLO_D;
const N = Math.ceil(SHOW * SLO_FPS) + 1, V = new Float64Array(N + 1), F = new Float64Array(N + 1), FV = new Float64Array(N + 1);
const soft = SLO_VISC / 100, stiff = 0.34 - soft * 0.29, damp = 0.74 + soft * 0.22, fric = 0.86 + SLO_MOM / 100 * 0.115;
let val = SLO_V0, hv = 0, fill = SLO_V0, fv = 0, wasHeld = false, K2 = null;
const keyVal = (u, keys) => BN_path(u, keys)[0];
for (let f = 0; f <= N; f++) {
const u = f / SLO_FPS;
if (!K2 && u >= SLO_G2[0]) K2 = [[SLO_G2[0], val, 0], [3.72, 20, 0], [SLO_G2[1], 20, 0]];
const g = u >= SLO_G1[0] && u < SLO_G1[1] ? SLO_K1 : K2 && u >= SLO_G2[0] && u < SLO_G2[1] ? K2 : null;
if (g) {
const nv = clamp(keyVal(u, g), 0, 100);
hv = wasHeld ? nv - val : 0; val = nv; wasHeld = true;
} else {
if (wasHeld) { hv = clamp(hv, -6, 6); wasHeld = false; }
if (hv) {
val += hv; hv *= fric;
if (val <= 0 || val >= 100) { val = clamp(val, 0, 100); hv = 0; }
if (Math.abs(hv) < 0.01) hv = 0;
}
}
fv += (val - fill) * stiff; fv *= damp; fill += fv;
if (fill > 100) { fill = 100; fv = -fv * 0.42; } else if (fill < 0) { fill = 0; fv = -fv * 0.42; }
if (Math.abs(val - fill) < 0.02 && Math.abs(fv) < 0.02) { fill = val; fv = 0; }
V[f] = val; F[f] = fill; FV[f] = fv;
}
const at = t => V[Math.round(t * SLO_FPS)];
const r1 = at(SLO_G1[1]), v1 = at(SLO_G2[0]), r2 = at(SLO_G2[1]);
const P0 = [[0.2, 575, 205], [0.5, SLO_vx(SLO_V0), SLO_CY]];
const P1 = [[SLO_G1[1], SLO_vx(r1), SLO_CY], [1.7, SLO_vx(r1) + 40, SLO_CY - 10], [2.9, SLO_vx(v1) + 16, SLO_CY - 26], [3.35, SLO_vx(v1), SLO_CY]];
const P2 = [[SLO_G2[1], SLO_vx(r2), SLO_CY], [4.25, SLO_vx(r2) + 8, SLO_CY + 24], [4.9, SLO_vx(r2) + 64, CH + 30]];
const vr1 = (at(SLO_G1[1]) - V[Math.round(SLO_G1[1] * SLO_FPS) - 1]) * SLO_FPS * SLO_W / 100;
SLO_D = { V, F, FV, N, P0, P1, P2, vr1, end: V[N] };
return SLO_D;
}
function SLO_at(u) {
const D = SLO_sim(), q = Math.min(u, SHOW) * SLO_FPS, i = Math.min(D.N - 1, Math.floor(q)), t = q - i;
return [mix(D.V[i], D.V[i + 1], t), mix(D.F[i], D.F[i + 1], t), mix(D.FV[i], D.FV[i + 1], t)];
}
function SLO_after(u, t0, vr, keys) {
const t = u - t0, dx = vr * 0.08 * (1 - Math.exp(-t / 0.08)), w = inOut3(seg(u, t0, t0 + 0.45)), q = BN_path(u, keys);
return [mix(SLO_vx(SLO_at(t0)[0]) + dx, q[0], w), mix(keys[0][2], q[1], w)];
}
const SLO_hold = u => Math.max(...[SLO_G1, SLO_G2].map(([a, b]) => Math.min(seg(u, a - 0.08, a), 1 - seg(u, b, b + 0.12))));
function SLO_surfY(x, fx, u, kx, amp) {
const L = Math.max(60, fx - SLO_X), s = clamp((x - SLO_X) / L, 0, 1.12);
let d = 1.7 * Math.pow(Math.sin(Math.PI * Math.min(Math.max(s, 0), 1)), 0.85);
d += amp * Math.sin(s * 6.8 - u * 9.2) * (0.2 + 0.8 * s * s);
d -= 3.1 * clamp(amp * 1.6) * Math.exp(-Math.pow((x - kx) / 16, 2));
d -= Math.max(0, (s - 0.88) / 0.12) * 1.7 * clamp(1 - amp * 2);
return SLO_Y + clamp(d, -2.5, 7);
}
function SLO_liq(k, fx, lean, u, kx, amp, close) {
const y1 = SLO_Y + SLO_H, x0 = SLO_X - 6, et = fx + lean;
const pts = [];
for (let x = x0; x < et; x += 12) pts.push(x);
pts.push(Math.max(et, x0));
k.moveTo(x0, SLO_surfY(x0, fx, u, kx, amp));
for (const x of pts) k.lineTo(x, SLO_surfY(x, fx, u, kx, amp));
const ety = SLO_surfY(et, fx, u, kx, amp), eb = fx - lean * 0.45;
k.bezierCurveTo(et + lean * 0.4, ety + SLO_H * 0.34, eb - lean * 0.22, y1 - SLO_H * 0.28, eb, y1);
if (close) { k.lineTo(x0, y1); k.closePath(); }
}
function SLO_ring(k, x, y, t) {
if (t <= 0 || t >= 1) return;
k.strokeStyle = `rgba(210,245,250,${(0.55 * (1 - t)).toFixed(3)})`;
k.lineWidth = 1.6;
k.beginPath(); k.arc(x, y, 5 + 15 * out3(t), 0, TAU); k.stroke();
}
function SLO_digits(k, v, xr, yb) {
k.font = UXB_f(650, 25); k.textAlign = 'center'; k.textBaseline = 'alphabetic';
const cw = k.measureText('0').width + 1, lh = 29, w = v + 0.5, n = Math.floor(w), r = inOut3(seg(w - n, 0.9, 1));
k.save(); k.beginPath(); k.rect(xr - 3 * cw - 2, yb - 25, 3 * cw + 4, 31); k.clip();
for (let c = 0; c < 3; c++) {
const p = Math.pow(10, c);
const allNine = (n % p) === p - 1;
const pos = Math.floor(n / p) + (allNine ? r : 0);
const x = xr - (c + 0.5) * cw;
for (let d = Math.floor(pos); d <= Math.floor(pos) + 1; d++) {
const off = (d - pos) * lh;
if (Math.abs(off) >= lh) continue;
if (c > 0 && d <= 0) continue;
k.fillStyle = `rgba(226,250,255,${(1 - Math.abs(off) / lh * 0.9).toFixed(3)})`;
k.fillText(String(((d % 10) + 10) % 10), x, yb + off);
}
}
k.restore();
}
CELLS[86] = (k, w, h, u) => {
const D = SLO_sim();
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#062A44'); bg.addColorStop(1, '#0A4E60');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
glow(k, 150, 30, 260, '45,175,205', 0.15);
glow(k, 480, 195, 210, '18,105,140', 0.12);
let val, fill, fv;
if (u < SHOW) [val, fill, fv] = SLO_at(u);
else { val = fill = mix(D.end, SLO_V0, inOut3(seg(u, SHOW, SHOW + 0.8))); fv = 0; }
const hold = SLO_hold(u), rip = clamp(Math.abs(fv) / 3.5);
const calm = clamp((0.35 - Math.abs(fv)) / 0.35);
const micro = calm * 0.55 * Math.sin(u * 2.3 + fill);
const lean = clamp(SLO_TILT / 100 * fv * 3, -20, 20) * SLO_S + micro;
const amp = calm * 0.55 + rip * 3.4;
const fx = SLO_fx(fill), kx = SLO_vx(val);
const sy = x => SLO_surfY(x, fx, u, kx, amp);
txt(k, 'Flow', SLO_X + 2, SLO_Y - 16, UXB_f(600, 13), '#9ADBE8');
SLO_digits(k, val, SLO_X + SLO_W - 2, SLO_Y - 16);
k.save(); k.shadowColor = 'rgba(3,22,36,.7)'; k.shadowBlur = 11; k.shadowOffsetY = 5;
k.fillStyle = '#062233'; rr(k, SLO_X, SLO_Y, SLO_W, SLO_H, SLO_R); k.fill(); k.restore();
k.save(); rr(k, SLO_X, SLO_Y, SLO_W, SLO_H, SLO_R); k.clip();
const tg = k.createLinearGradient(0, SLO_Y, 0, SLO_Y + SLO_H);
tg.addColorStop(0, 'rgba(0,0,0,.45)'); tg.addColorStop(0.3, 'rgba(0,0,0,.12)'); tg.addColorStop(1, 'rgba(120,220,235,.07)');
k.fillStyle = tg; k.fillRect(SLO_X, SLO_Y, SLO_W, SLO_H);
k.restore();
rr(k, SLO_X + 0.5, SLO_Y + 0.5, SLO_W - 1, SLO_H - 1, SLO_R - 0.5);
k.strokeStyle = 'rgba(150,225,240,.13)'; k.lineWidth = 1; k.stroke();
k.save(); rr(k, SLO_X, SLO_Y, SLO_W, SLO_H, SLO_R); k.clip();
k.beginPath(); SLO_liq(k, fx, lean, u, kx, amp, true);
const lg = k.createLinearGradient(0, SLO_Y - 2, 0, SLO_Y + SLO_H);
lg.addColorStop(0, '#93FFF1'); lg.addColorStop(0.22, '#4AE8EA'); lg.addColorStop(0.62, '#1DC0E0'); lg.addColorStop(1, '#0C83BF');
k.fillStyle = lg; k.fill();
k.save(); k.beginPath(); SLO_liq(k, fx, lean, u, kx, amp, true); k.clip();
k.beginPath(); SLO_liq(k, fx, lean, u, kx, amp, false);
k.strokeStyle = 'rgba(255,255,255,.14)'; k.lineWidth = 13; k.stroke();
k.beginPath(); SLO_liq(k, fx, lean, u, kx, amp, false);
k.strokeStyle = 'rgba(255,255,255,.30)'; k.lineWidth = 6; k.stroke();
const dk = k.createLinearGradient(0, SLO_Y + SLO_H - 18, 0, SLO_Y + SLO_H);
dk.addColorStop(0, 'rgba(3,55,90,0)'); dk.addColorStop(1, 'rgba(3,55,90,.42)');
k.fillStyle = dk; k.fillRect(SLO_X, SLO_Y, SLO_W, SLO_H);
const dep = k.createLinearGradient(SLO_X, 0, SLO_X + SLO_W, 0);
dep.addColorStop(0, 'rgba(2,40,70,.26)'); dep.addColorStop(0.25, 'rgba(2,40,70,0)');
k.fillStyle = dep; k.fillRect(SLO_X, SLO_Y, SLO_W, SLO_H);
for (let i = 0; i < 2; i++) {
const s = hash(730 + i), span = SLO_H - 16;
const by = SLO_Y + SLO_H - 7 - ((u * (6 + s * 5) + s * 47) % span);
const bx = SLO_X + 20 + s * Math.max(30, fx - SLO_X - 70) + Math.sin(u * 2.6 + i * 2) * 2;
if (bx > fx - 14 || by < sy(bx) + 4) continue;
k.fillStyle = `rgba(230,255,252,${(0.28 + 0.16 * rip).toFixed(3)})`;
k.beginPath(); k.arc(bx, by, 1.1 + s * 0.9, 0, TAU); k.fill();
}
if (rip > 0.03) {
for (let i = 0; i < 3; i++) {
const s = hash(760 + i);
const bx = fx + lean - (5 + i * 11 + s * 7), by = sy(bx) + 1.5;
const r = (0.8 + s * 1.2) * Math.min(1, rip * 1.4);
if (r < 0.4 || bx < SLO_X + 8) continue;
k.fillStyle = `rgba(240,255,253,${(0.6 * rip).toFixed(3)})`;
k.beginPath(); k.arc(bx, by, r, 0, TAU); k.fill();
}
for (let i = 0; i < 3; i++) {
const wx = fx - (12 + i * 16);
if (wx < SLO_X + 14) break;
const ph = u * 8 - i * 1.9, a = (1 - i / 3) * 3.2 * rip;
k.strokeStyle = `rgba(235,255,252,${(0.34 * rip * (1 - i * 0.26)).toFixed(3)})`;
k.lineWidth = 1.3;
k.beginPath();
k.moveTo(wx - 4, sy(wx) + 7 + Math.sin(ph) * a * 0.3);
k.quadraticCurveTo(wx + 3, SLO_Y + SLO_H / 2 + Math.sin(ph) * a, wx - 3, SLO_Y + SLO_H - 9);
k.stroke();
}
}
k.restore();
k.beginPath(); SLO_liq(k, fx, lean, u, kx, amp, false);
k.strokeStyle = 'rgba(232,255,251,.8)'; k.lineWidth = 1.4; k.stroke();
k.restore();
const sink = hold * 1.6, kw = 4;
const kTop = clamp(sy(kx), SLO_Y + 4, SLO_Y + 9) + sink, kBot = SLO_Y + SLO_H - 6, kh = kBot - kTop;
if (hold > 0.02) glow(k, kx, (kTop + kBot) / 2, 13, '180,245,250', hold * 0.15);
k.save(); k.shadowColor = `rgba(3,38,56,${0.65 - hold * 0.2})`; k.shadowBlur = 5; k.shadowOffsetX = 1.5; k.shadowOffsetY = 1;
rr(k, kx - kw / 2, kTop, kw, kh, kw / 2); k.fillStyle = hold ? '#FFFFFF' : '#EAFEFF'; k.fill(); k.restore();
k.fillStyle = `rgba(255,255,255,${0.45 + hold * 0.35})`;
rr(k, kx - kw / 2 + 0.7, kTop + 1.5, 1.1, kh - 3, 0.55); k.fill();
let p;
if (u < SLO_G1[0]) p = BN_path(u, D.P0);
else if (u < SLO_G1[1] || (u >= SLO_G2[0] && u < SLO_G2[1])) p = [kx, SLO_CY + sink];
else if (u < SLO_G2[0]) p = SLO_after(u, SLO_G1[1], D.vr1, D.P1);
else p = SLO_after(u, SLO_G2[1], 0, D.P2);
SLO_ring(k, SLO_vx(SLO_V0), SLO_CY, seg(u, SLO_G1[0], SLO_G1[0] + 0.45));
SLO_ring(k, D.P1[3][1], SLO_CY, seg(u, SLO_G2[0], SLO_G2[0] + 0.45));
if (u > 0.2 && u < 4.95) cursor(k, p[0], p[1], hold);
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
