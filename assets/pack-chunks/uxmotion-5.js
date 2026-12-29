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
const VN_S = 1.3;
const VN_H = 56 * VN_S, VN_IW = 216 * VN_S, VN_OW = 300 * VN_S, VN_R = VN_H / 2;
const VN_N = 28, VN_G = 0.4 + 0.6 * 1.2, VN_OV = 1 + 0.4 * 0.7, VN_CAN = 90 * VN_S, VN_SMP = 0.07;
const VN_CX = CW / 2, VN_CY = 86;
const VN_P1 = 0.5, VN_R1 = 1.45, VN_P2 = 2.4, VN_R2 = 3.7, VN_PLAY = 3.95, VN_X = 5.35, VN_CLOSE = 0.36;
const VN_MS2 = VN_R2 - VN_P2;
const VN_wEase = UXA_bz(0.3, VN_OV, 0.4, 1), VN_ease = UXA_bz(0.25, 0.1, 0.25, 1), VN_eio = UXA_bz(0.42, 0, 0.58, 1);
const VN_grow = UXA_bz(0.3, 1.5, 0.4, 1), VN_pop = UXA_bz(0.24, 1.34, 0.38, 1);
const VN_WEV = [[-1, VN_IW], [VN_P1, VN_OW], [VN_R1 + VN_CLOSE, VN_IW], [VN_P2, VN_OW], [VN_X + VN_CLOSE, VN_IW]];
const VN_C = { slab: '#14512F', slab2: '#0C3B22', on: '#F3FFE4', lime: '#CBF55A', red: '#FF5A5F', redInk: '#C8202F', hint: '#2F5A17' };
const VN_XDIM = UXB_mix(VN_C.on, VN_C.slab, 0.5), VN_XON = UXB_rgb(VN_C.on);
const VN_PX = VN_CX + 18, VN_PY = VN_CY + 6;
const VN_PLX = VN_CX - VN_OW / 2 + 30 * VN_S, VN_XX = VN_CX + VN_OW / 2 - 28 * VN_S;
const VN_KEYS = [[0, 590, 228], [0.42, VN_PX, VN_PY], [0.9, VN_PX, VN_PY], [1.25, VN_PX - 128, VN_PY + 4], [1.45, VN_PX - 128, VN_PY + 4],
[2.2, VN_PX, VN_PY], [3.7, VN_PX, VN_PY], [3.88, VN_PLX, VN_CY], [4.05, VN_PLX, VN_CY], [4.7, VN_CX + 20, VN_CY + 46],
[5.2, VN_XX, VN_CY], [5.45, VN_XX, VN_CY], [6.1, 590, 232]];
const VN_pull = u => clamp((VN_PX - BN_path(Math.min(u, VN_R1), VN_KEYS)[0]) / VN_CAN);
let VN_TA = VN_R1, VN_XH = VN_X;
for (let t = VN_P1; t < VN_R1; t += 1 / 480) if (VN_pull(t) >= 1) { VN_TA = t; break; }
for (let t = 4.8; t < VN_X; t += 1 / 480) { const p = BN_path(t, VN_KEYS); if (Math.hypot(p[0] - VN_XX, p[1] - VN_CY) < 16 * VN_S) { VN_XH = t; break; } }
const VN_lvl = (k, take) => {
const t = (k + 1) * VN_SMP, syll = Math.abs(Math.sin(t * 6.1) * Math.sin(t * 1.9 + 0.7)), phrase = Math.sin(t * 0.9 + 0.4) > -0.55 ? 1 : 0.1;
return Math.min(1, 0.06 + syll * phrase * (0.5 + 0.5 * BN_hash2(k, take)));
};
const VN_L = [[VN_P1, VN_R1], [VN_P2, VN_R2]].map(([a, b], i) => Array.from({ length: Math.floor((b - a) / VN_SMP + 1e-6) }, (_, k) => VN_lvl(k, i + 1)));
const VN_CLIP = Array.from({ length: VN_N }, (_, i) => {
const s = VN_L[1], a = Math.floor(i * s.length / VN_N), b = Math.max(a + 1, Math.floor((i + 1) * s.length / VN_N));
let m = 0; for (let j = a; j < b && j < s.length; j++) m = Math.max(m, s[j]); return m;
});
const VN_fmt = ms => { const s = Math.floor(ms / 1000 + 1e-6); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const VN_in = dt => VN_ease(seg(dt, 0.08, 0.32));
const VN_FONT = UXB_f(500, 16 * VN_S), VN_HFONT = UXB_f(400, 13 * VN_S);
const VN_PLAYQ = [[7, 4, 13, 7.6, 13, 16.4, 7, 20], [13, 7.6, 19, 12, 19, 12, 13, 16.4]];
const VN_PAUSEQ = [[7, 5, 10.5, 5, 10.5, 19, 7, 19], [13.5, 5, 17, 5, 17, 19, 13.5, 19]];
function VN_bar(k, x, cy, v, sy, a) {
if (a <= 0.003 || sy <= 0.002) return;
const hh = (4 + clamp(v * VN_G) * 28) * VN_S * sy, bw = 3 * VN_S;
k.globalAlpha = a; rr(k, x, cy - hh / 2, bw, hh, Math.min(2 * VN_S, hh / 2)); k.fill();
}
function VN_xmark(k, x, y, s, col, lw) {
const q = s / 24 * 6; k.strokeStyle = col; k.lineWidth = lw; k.lineCap = 'round';
k.beginPath(); k.moveTo(x - q, y - q); k.lineTo(x + q, y + q); k.moveTo(x + q, y - q); k.lineTo(x - q, y + q); k.stroke();
}
function VN_mic(k, x, y, col) {
const m = 21 * VN_S / 24; k.save(); k.translate(x - 12 * m, y - 12 * m); k.scale(m, m);
k.fillStyle = col; rr(k, 8.5, 2, 7, 12.5, 3.5); k.fill();
k.strokeStyle = col; k.lineWidth = 2.2; k.lineCap = 'round';
k.beginPath(); k.arc(12, 11.5, 7, Math.PI, 0, true); k.stroke();
k.beginPath(); k.moveTo(12, 18.5); k.lineTo(12, 22); k.stroke(); k.restore();
}
function VN_rec(k, u, L, W, take) {
const t0 = take === 1 ? VN_P1 : VN_P2, te = take === 1 ? VN_R1 : VN_R2, arr = VN_L[take - 1], S = VN_S, cy = VN_CY;
const cnt = Math.min(arr.length, Math.floor((Math.min(u, te) - t0) / VN_SMP + 1e-6));
const pull = take === 1 ? VN_pull(u) : 0;
const fold = u > te ? VN_ease(seg(u, te, te + 0.22)) : 0, f16 = u > te ? VN_ease(seg(u, te, te + 0.16)) : 0;
const rowA = VN_in(u - t0) * (1 - pull * 0.55), x = L + 24 * S - pull * VN_CAN * 0.5;
const ph = (u - t0) % 1, blink = 1 - 0.75 * VN_eio(ph < 0.5 ? ph * 2 : 2 - ph * 2);
const dA = rowA * Math.max(0, 1 - pull * 1.6) * (1 - f16);
if (dA > 0.003) { k.globalAlpha = dA * blink; k.fillStyle = VN_C.red; k.beginPath(); k.arc(x + 4.5 * S, cy, 4.5 * S, 0, TAU); k.fill(); }
k.font = VN_FONT; const tw = Math.max(38 * S, k.measureText('0:00').width);
if (dA > 0.003) { k.globalAlpha = dA; txt(k, VN_fmt(cnt * 70), x + 21 * S, cy + 0.5, VN_FONT, VN_C.on, 'left', 'middle'); }
const ws = x + 21 * S + tw + 12 * S, we = L + W - 24 * S - pull * VN_CAN * 0.5, st = (we - ws - 3 * S) / (VN_N - 1);
k.fillStyle = VN_C.lime;
for (let j = 0; j < VN_N; j++) {
const i = cnt - VN_N + j, m = i >= 0 ? t0 + VN_SMP * (i + 1) : t0;
VN_bar(k, ws + j * st, cy, i >= 0 ? arr[i] : 0, mix(0.2, 1, VN_grow(seg(u, m, m + 0.2))) * (1 - fold), rowA * (1 - pull * 0.7) * (1 - fold));
}
k.globalAlpha = 1;
}
function VN_cancelMark(k, u, L) {
if (u < VN_TA) return;
const on = t => [VN_ease(seg(t, VN_TA, VN_TA + 0.16)), mix(0.4, 1, VN_pop(seg(t, VN_TA, VN_TA + 0.42)))];
let [op, sc] = on(Math.min(u, VN_R1));
if (u > VN_R1) { const e = VN_ease(seg(u, VN_R1, VN_R1 + 0.22)); op = mix(op, 0, e); sc = mix(sc, 0.6, e); }
if (op <= 0.003) return;
const x = L + 28 * VN_S, r = 14 * VN_S * sc;
k.globalAlpha = op; k.fillStyle = VN_C.red; k.beginPath(); k.arc(x, VN_CY, r, 0, TAU); k.fill();
VN_xmark(k, x, VN_CY, 16 * VN_S * sc, '#FFFFFF', 2 * 16 / 24 * VN_S * sc); k.globalAlpha = 1;
}
function VN_clip(k, u, L, W) {
const S = VN_S, cy = VN_CY, a = VN_in(u - VN_R2);
const f16 = u > VN_X ? VN_ease(seg(u, VN_X, VN_X + 0.16)) : 0, fold = u > VN_X ? VN_ease(seg(u, VN_X, VN_X + 0.22)) : 0, bA = a * (1 - f16);
const prog = clamp((u - VN_PLAY) / VN_MS2), pe = VN_PLAY + VN_MS2;
const q = x => 1 - Math.pow(1 - x, 4), mt = u < pe ? q(seg(u, VN_PLAY, VN_PLAY + 0.22)) : 1 - q(seg(u, pe, pe + 0.22));
const pcx = L + 30 * S, ps = 1 - 0.04 * UXB_press(u, VN_PLAY);
if (bA > 0.003) {
k.globalAlpha = bA; k.fillStyle = VN_C.lime; k.beginPath(); k.arc(pcx, cy, 22 * S * ps, 0, TAU); k.fill();
const m = 20 * S / 24 * ps; k.save(); k.translate(pcx, cy); k.scale(m, m); k.translate(-12, -12);
k.fillStyle = k.strokeStyle = VN_C.slab2; k.lineWidth = 1.6; k.lineJoin = 'round'; k.beginPath();
for (let s = 0; s < 2; s++) {
const P = VN_PLAYQ[s].map((v, i) => mix(v, VN_PAUSEQ[s][i], mt));
k.moveTo(P[0], P[1]); k.lineTo(P[2], P[3]); k.lineTo(P[4], P[5]); k.lineTo(P[6], P[7]); k.closePath();
}
k.fill(); k.stroke(); k.restore();
}
k.font = VN_FONT; const tw = Math.max(38 * S, k.measureText('0:00').width), tx = L + W - 56 * S - tw;
if (bA > 0.003) {
k.globalAlpha = bA * 0.6; txt(k, VN_fmt((prog > 0 && prog < 1 ? prog : 1) * VN_MS2 * 1000), tx, cy + 0.5, VN_FONT, VN_C.on, 'left', 'middle');
const xs = 1 - 0.04 * UXB_press(u, VN_X), col = rgba(lerpC(VN_XDIM, VN_XON, VN_ease(seg(u, VN_XH, VN_XH + 0.16))), 1);
k.globalAlpha = bA; VN_xmark(k, L + W - 28 * S, cy, 18 * S * xs, col, 2 * 18 / 24 * S * xs);
}
const ws = L + 64 * S, we = tx - 12 * S, st = (we - ws - 3 * S) / (VN_N - 1);
k.fillStyle = VN_C.lime;
for (let i = 0; i < VN_N; i++) VN_bar(k, ws + i * st, cy, VN_CLIP[i], 1 - fold, clamp((prog * VN_N - i) * 99, 0.3, 1) * a * (1 - fold));
k.globalAlpha = 1;
}
function VN_hint(u) {
const e = (a) => VN_ease(seg(u, a, a + 0.22));
if (u < VN_P1) return [0, false];
if (u < VN_R1) {
if (u >= VN_TA) { const a0 = VN_ease(seg(VN_TA, VN_P1, VN_P1 + 0.22)) * (1 - VN_pull(VN_TA)); return [mix(a0, 1, e(VN_TA)), true]; }
return [e(VN_P1) * (1 - VN_pull(u)), false];
}
if (u < VN_P2) return [1 - e(VN_R1), true];
if (u < VN_R2) return [e(VN_P2), false];
return [1 - e(VN_R2), false];
}
CELLS[87] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#EEFA7C'); bg.addColorStop(1, '#93DA55');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
glow(k, 90, 20, 190, '255,255,235', 0.45);
const S = VN_S, W = UXB_ramp(u, VN_WEV, 0.42, VN_wEase), L = VN_CX - W / 2, T = VN_CY - VN_H / 2;
const pg = k.createLinearGradient(0, T, 0, T + VN_H); pg.addColorStop(0, VN_C.slab); pg.addColorStop(1, VN_C.slab2);
k.save(); k.shadowColor = 'rgba(40,96,10,.38)'; k.shadowBlur = 22; k.shadowOffsetY = 8;
k.fillStyle = pg; rr(k, L, T, W, VN_H, VN_R); k.fill(); k.restore();
k.save(); rr(k, L, T, W, VN_H, VN_R); k.clip();
const sh = k.createLinearGradient(0, T, 0, T + VN_H * 0.55);
sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
k.fillStyle = sh; k.fillRect(L, T, W, VN_H * 0.55);
const bs = k.createLinearGradient(0, T + VN_H * 0.55, 0, T + VN_H);
bs.addColorStop(0, 'rgba(0,0,0,0)'); bs.addColorStop(1, 'rgba(0,0,0,0.16)');
k.fillStyle = bs; k.fillRect(L, T + VN_H * 0.55, W, VN_H * 0.45);
k.strokeStyle = 'rgba(255,255,255,0.12)'; k.lineWidth = 1;
rr(k, L + 0.5, T + 0.5, W - 1, VN_H - 1, VN_R - 0.5); k.stroke(); k.restore();
k.save(); rr(k, L, T, W, VN_H, VN_R); k.clip();
const idle1 = u < VN_P1, idle2 = u >= VN_R1 + VN_CLOSE && u < VN_P2, idle3 = u >= VN_X + VN_CLOSE;
if (idle1 || idle2 || idle3) {
const a = idle1 ? 1 : VN_in(u - (idle3 ? VN_X : VN_R1) - VN_CLOSE);
k.font = VN_FONT; const s = 'Hold to record', tw = k.measureText(s).width, gw = 21 * S + 12 * S + tw, x0 = VN_CX - gw / 2;
k.globalAlpha = a; VN_mic(k, x0 + 10.5 * S, VN_CY, VN_C.lime); txt(k, s, x0 + 33 * S, VN_CY + 0.5, VN_FONT, VN_C.on, 'left', 'middle');
k.globalAlpha = 1;
} else if (u < VN_P2) { VN_rec(k, u, L, W, 1); VN_cancelMark(k, u, L); }
else if (u < VN_R2) VN_rec(k, u, L, W, 2);
else VN_clip(k, u, L, W);
k.restore();
const [ha, armed] = VN_hint(u);
if (ha > 0.003) {
k.globalAlpha = ha;
txt(k, armed ? 'Release to cancel' : '\u2039 Slide to cancel', VN_CX, VN_CY + 42 * S + 2, VN_HFONT, armed ? VN_C.redInk : VN_C.hint, 'center', 'top');
k.globalAlpha = 1;
}
for (const t of [VN_PLAY, VN_X]) ripple(k, BN_path(t, VN_KEYS)[0], VN_CY, seg(u, t, t + 0.5), '243,255,228');
if (u < 6.12) {
const p = BN_path(u, VN_KEYS);
const hold = (a, b) => (u < a - 0.08 || u > b + 0.14 ? 0 : u < a ? seg(u, a - 0.08, a) : u <= b ? 1 : 1 - seg(u, b, b + 0.14));
cursor(k, p[0], p[1], Math.max(hold(VN_P1, VN_R1), hold(VN_P2, VN_R2), UXB_press(u, VN_PLAY), UXB_press(u, VN_X)));
}
};
const UD_MAX = 5, UD_SPEED = 50, UD_BOUNCE = 40, UD_COR = 20;
const UD_TW = 76, UD_SH = 75, UD_SG = 20, UD_GAP = 44, UD_BW = 300, UD_BH = 176;
const UD_X0 = (CW - (UD_TW + UD_GAP + UD_BW)) / 2, UD_TY = (CH - (UD_SH * 2 + UD_SG)) / 2;
const UD_BX = UD_X0 + UD_TW + UD_GAP + UD_BW / 2, UD_BY = CH / 2;
const UD_HW = 36 + 12 + 150 + 12 + 22, UD_HH = 46;
const UD_FILES = [
{ name: 'mood.png', ext: 'PNG', size: 2.4e6, tint: '#079455', x: UD_X0, y: UD_TY },
{ name: 'demo.mp4', ext: 'MP4', size: 12.6e6, tint: '#7A4CF0', x: UD_X0, y: UD_TY + UD_SH + UD_SG },
];
const UD_SNARK = "Still 12.6 MB. It didn't shrink.";
const UD_fmt = b => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);
const UD_KEYS = [[0, 30, 250], [0.45, 98, 44], [0.5, 98, 44], [0.75, 200, 58], [0.95, 292, 66], [1.0, 292, 66],
[1.5, 330, 158], [2.3, 300, 166], [2.85, 98, 139], [2.95, 98, 139], [3.25, 215, 100], [3.5, 300, 68], [3.55, 300, 68],
[3.9, 98, 139], [4.0, 98, 139], [4.2, 215, 96], [4.33, 306, 64], [4.38, 306, 64], [4.85, 430, 262]];
const UD_G = [[0.5, 1.0, 0], [2.95, 3.55, 1], [4.0, 4.38, 1]];
const UD_SECS = (4 - UD_SPEED / 100 * 3.2) * (0.7 + Math.min(1, UD_FILES[0].size / 5e6) * 0.6), UD_D = UD_SECS * 0.57;
const UD_R1 = UD_G[0][1], UD_TS = UD_R1 + 0.22, UD_TD = UD_TS + UD_D, UD_TI = UD_TD + 0.7;
const UD_RF = [UD_G[1][1], UD_G[2][1]], UD_CLR = UD_RF[0] + 1.8;
const UD_SPR = UXA_bz(0.3, 1 + UD_BOUNCE / 100 * 0.9, 0.4, 1);
const UD_BOXE = UXA_bz(0.24, 1.34, 0.38, 1), UD_SUCK = UXA_bz(0.55, 0, 0.85, 0.3), UD_EIN = UXA_bz(0.42, 0, 1, 1);
const UD_EASE = UXA_bz(0.25, 0.1, 0.25, 1), UD_EIO = UXA_bz(0.42, 0, 0.58, 1), UD_GULPE = UXA_bz(0.3, 1.2, 0.4, 1), UD_POP = UXA_bz(0.3, 1.6, 0.4, 1);
const UD_SHAKE = [0, -7, 6, -4, 2, 0];
const UD_BLUE = '#2563EB', UD_HOT = '#3D7BFF', UD_RED = '#D8343F', UD_MINT = '#7CF5C4', UD_OK = '#12B76A', UD_INK = '#3D2C00';
const UD_PN = 12, UD_PC = (() => { const c = [0]; for (let i = 0; i < UD_PN; i++) c.push(c[i] + 0.4 + 1.2 * hash(i + 31)); return c.map(v => v / c[UD_PN]); })();
const UD_p = t => { if (t <= 0) return 0; if (t >= UD_D) return 1; const x = t / UD_D * UD_PN, i = Math.floor(x); return mix(UD_PC[i], UD_PC[i + 1], x - i); };
const UD_pinv = q => { let i = 0; while (UD_PC[i + 1] < q) i++; return (i + (q - UD_PC[i]) / (UD_PC[i + 1] - UD_PC[i])) / UD_PN * UD_D; };
let UD_C = null;
function UD_cache() {
if (UD_C) return UD_C;
const P = [new Path2D('M7.75 4A3.25 3.25 0 0 1 11 .75h16c.121 0 .238.048.323.134l10.793 10.793a.46.46 0 0 1 .134.323v24A3.25 3.25 0 0 1 35 39.25H11A3.25 3.25 0 0 1 7.75 36z'),
new Path2D('M27 .5V8a4 4 0 0 0 4 4h7.5'), new Path2D('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12'), new Path2D('M20 6 9 17l-5-5')];
const over = UXB_changes(u => (UD_G.some(g => u >= g[0] && u < g[1]) && UD_inBox(BN_path(u, UD_KEYS)) && UD_idle(u) ? 1 : 0));
const ones = [[-1, 0]], tens = [[-1, 1]];
for (let n = 1; n <= 99; n++) { const t = UD_TS + UD_pinv((n - 0.5) / 100); ones.push([t, n % 10]); if (n > 10 && n % 10 === 0) tens.push([t, n / 10]); }
UD_C = { P, over, ones, tens };
return UD_C;
}
const UD_inBox = p => Math.abs(p[0] - UD_BX) < UD_BW / 2 && Math.abs(p[1] - UD_BY) < UD_BH / 2;
const UD_idle = u => u < UD_TS || u >= UD_TI;
function UD_page(k, P, x, y, s, f, line) {
k.save(); k.translate(x, y); k.scale(s / 40, s / 40);
k.fillStyle = '#FFFFFF'; k.fill(P[0]);
k.strokeStyle = line; k.lineWidth = 1.5; k.lineJoin = 'round'; k.lineCap = 'round'; k.stroke(P[0]); k.stroke(P[1]);
k.fillStyle = f.tint; rr(k, 1, 18, 29, 16, 8); k.fill();
txt(k, f.ext, 15.5, 29.1, UXB_f(600, 9), '#FFFFFF', 'center');
k.restore();
}
function UD_held(g, u) {
const a = BN_path(g[0], UD_KEYS), b = BN_path(u, UD_KEYS), dx = b[0] - a[0], dy = b[1] - a[1];
return { dx, dy, sx: 1.08, sy: 1.08, rot: clamp(dx * 0.04, -6, 6) * Math.PI / 180, op: 1 };
}
const UD_lerpT = (a, b, e) => ({ dx: mix(a.dx, b.dx, e), dy: mix(a.dy, b.dy, e), sx: mix(a.sx, b.sx, e), sy: mix(a.sy, b.sy, e), rot: mix(a.rot, b.rot, e), op: 1 });
const UD_HOME = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, op: 1 };
function UD_tile(i, u) {
for (const g of UD_G) {
if (g[2] !== i) continue;
if (u >= g[0] && u < g[1]) return UD_held(g, u);
if (i === 0 && u >= g[1]) {
const from = UD_held(g, g[1]), f = UD_FILES[0];
const tx = UD_BX - (f.x + 38), ty = UD_BY - (f.y + 32.5), ux = Math.abs(tx - from.dx), uy = Math.abs(ty - from.dy);
const [sx, sy] = Math.hypot(ux, uy) < 24 ? [0.16, 0.16] : uy >= ux ? [0.14, 0.34] : [0.34, 0.14];
const t = u - g[1];
if (t < 0.38) { const o = UD_lerpT(from, { dx: tx, dy: ty, sx, sy, rot: 0 }, UD_SUCK(t / 0.38)); o.op = 1 - UD_EIN(seg(t, 0.08, 0.38)); return o; }
if (u < UD_TI) return null;
const s = UD_SPR(seg(u, UD_TI, UD_TI + 0.36));
return { dx: 0, dy: 0, sx: 0.7 + 0.3 * s, sy: 0.7 + 0.3 * s, rot: 0, op: clamp(s) };
}
}
for (const g of UD_G) if (g[2] === i && u >= g[1] && u < g[1] + 0.42) return UD_lerpT(UD_held(g, g[1]), UD_HOME, UD_SPR((u - g[1]) / 0.42));
return UD_HOME;
}
function UD_roll(k, x, y, evs, u, cw) {
const s = UXB_ramp(u, evs, 0.22, UD_BOXE);
k.save(); k.beginPath(); k.rect(x, y - 6.5, cw, 13); k.clip();
for (let d = Math.max(0, Math.floor(s) - 1); d <= Math.min(9, Math.ceil(s) + 1); d++) k.fillText(String(d), x + cw / 2, y + (d - s) * 12);
k.restore();
}
CELLS[88] = (k, w, h, u) => {
const C = UD_cache(), P = C.P;
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#FFE867'); bg.addColorStop(1, '#FFBE3B');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
glow(k, 80, 20, 220, '255,250,215', 0.55);
const busy = !UD_idle(u), done = u >= UD_TD;
const over = UXB_ramp(u, C.over, 0.42, UD_BOXE);
const ref = UXB_ramp(u, [[-1, 0], [UD_RF[0], 1], [UD_CLR, 0]], 0.22, UD_EASE);
const hug = UXB_ramp(u, [[-1, 0], [UD_TS, 1], [UD_TI, 0]], 0.42, UD_BOXE);
const bw = mix(UD_BW, UD_HW + 32, hug), bh = mix(UD_BH, UD_HH + 28, hug);
let sc = 1 + 0.02 * over;
const gt = (u - UD_R1 - 0.2) / 0.46;
if (gt >= 0 && gt < 1) {
const s0 = 1 + 0.02 * UXB_ramp(UD_R1 + 0.2, C.over, 0.42, UD_BOXE), K = [s0, 0.985, 1.006, 1], T = [0, 0.35, 0.7, 1];
const j = gt < 0.35 ? 0 : gt < 0.7 ? 1 : 2; sc = mix(K[j], K[j + 1], UD_GULPE((gt - T[j]) / (T[j + 1] - T[j])));
}
let shx = 0;
for (const t0 of UD_RF) { const s = (u - t0) / 0.42; if (s >= 0 && s < 1) { const j = Math.floor(s * 5); shx = mix(UD_SHAKE[j], UD_SHAKE[j + 1], UD_EIO(s * 5 - j)); } }
k.save(); k.translate(UD_BX + shx, UD_BY); k.scale(sc, sc);
k.save(); k.shadowColor = 'rgba(150,92,0,.34)'; k.shadowBlur = 22; k.shadowOffsetY = 8;
k.fillStyle = rgba(lerpC(UXB_mix(UD_BLUE, UD_HOT, over), UXB_rgb(UD_RED), ref), 1); rr(k, -bw / 2, -bh / 2, bw, bh, UD_COR); k.fill(); k.restore();
rr(k, -bw / 2, -bh / 2, bw, bh, UD_COR); k.clip();
if (!busy) {
const msg = u >= UD_RF[0] && u < UD_CLR ? (u < UD_RF[1] ? `Too big — up to ${UD_MAX} MB` : UD_SNARK) : UD_overNow(C, u) ? 'Drop to upload' : 'Drag a file here';
const iy = -42.5 - 4 * over;
k.fillStyle = `rgba(255,255,255,${(0.2 + 0.1 * over).toFixed(3)})`; rr(k, -19, iy, 38, 38, 10); k.fill();
k.save(); k.translate(-9, iy + 10); k.scale(0.75, 0.75); k.strokeStyle = '#FFFFFF'; k.lineWidth = 2; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke(P[2]); k.restore();
txt(k, msg, 0, 15.5, UXB_f(600, 13), '#FFFFFF', 'center', 'middle');
txt(k, `Up to ${UD_MAX} MB`, 0, 35, UXB_f(500, 12), 'rgba(255,255,255,.8)', 'center', 'middle');
} else {
const f = UD_FILES[0], lt = UD_SPR(seg(u, UD_TS, UD_TS + 0.42)), p = done ? 1 : UD_p(u - UD_TS);
k.save(); k.globalAlpha = clamp(lt); k.translate(0, 10 * (1 - lt)); k.scale(0.85 + 0.15 * lt, 0.85 + 0.15 * lt);
const x0 = -UD_HW / 2, tx = x0 + 48;
UD_page(k, P, x0, -18, 36, f, 'rgba(20,50,150,.45)');
txt(k, f.name, tx, -14, UXB_f(600, 13), '#FFFFFF', 'left', 'middle');
const meta = UXB_f(500, 12), dim = 'rgba(255,255,255,.82)';
if (done) txt(k, `${UD_fmt(f.size)} · Uploaded`, tx, 4, meta, dim, 'left', 'middle');
else {
const head = `${UD_fmt(f.size)} ·`; txt(k, head, tx, 4, meta, dim, 'left', 'middle');
const cw = k.measureText('0').width, v = Math.min(99, Math.round(p * 100));
let x = tx + k.measureText(head).width + 4;
k.textAlign = 'center';
if (v >= 10) { UD_roll(k, x, 4, C.tens, u, cw); x += cw; }
UD_roll(k, x, 4, C.ones, u, cw); x += cw;
txt(k, '%', x, 4, meta, dim, 'left', 'middle');
}
k.fillStyle = 'rgba(255,255,255,.24)'; rr(k, tx, 19, 150, 4, 2); k.fill();
if (p > 0) { k.fillStyle = UD_MINT; rr(k, tx, 19, 150 * p, 4, 2); k.fill(); }
if (done) {
const s = UD_POP(seg(u, UD_TD, UD_TD + 0.38)), cx = tx + 150 + 12 + 11;
k.save(); k.translate(cx, 0); k.scale(s, s);
k.fillStyle = UD_OK; k.beginPath(); k.arc(0, 0, 11, 0, TAU); k.fill();
k.translate(-7, -7); k.scale(14 / 24, 14 / 24); k.strokeStyle = '#FFFFFF'; k.lineWidth = 2.6; k.lineCap = 'round'; k.lineJoin = 'round'; k.stroke(P[3]);
k.restore();
}
k.restore();
}
k.restore();
UD_FILES.forEach((f, i) => {
const T = UD_tile(i, u);
if (!T || T.op <= 0) return;
k.save(); k.globalAlpha = clamp(T.op);
k.translate(f.x + 38 + T.dx, f.y + 32.5 + T.dy); k.rotate(T.rot); k.scale(T.sx, T.sy); k.translate(-38, -32.5);
UD_page(k, P, 18, 4, 40, f, '#A87700');
const tcx = f.x + 38 + T.dx, tcy = f.y + 32.5 + T.dy;
const dep = clamp(Math.min(tcx - (UD_BX - UD_BW / 2), UD_BX + UD_BW / 2 - tcx, tcy - (UD_BY - UD_BH / 2), UD_BY + UD_BH / 2 - tcy) / 12);
const lift = clamp((T.sx - 1) / 0.08) * (1 - dep), lf = UXB_f(600, 11);
if (lift > 0) { k.font = lf; const lw = k.measureText(f.name).width; k.fillStyle = `rgba(255,248,220,${(0.92 * lift).toFixed(3)})`; rr(k, 38 - lw / 2 - 6, 51, lw + 12, 15, 7.5); k.fill(); }
txt(k, f.name, 38, 58.5, lf, `rgba(61,44,0,${(1 - dep).toFixed(3)})`, 'center', 'middle');
k.restore();
});
if (u < 4.86) {
const pp = BN_path(u, UD_KEYS);
let pr = 0;
for (const g of UD_G) pr = Math.max(pr, seg(u, g[0] - 0.08, g[0]) * (1 - seg(u, g[1], g[1] + 0.14)));
cursor(k, pp[0], pp[1], pr);
}
};
function UD_overNow(C, u) { let v = 0; for (const e of C.over) { if (e[0] > u) break; v = e[1]; } return v === 1; }
const OD_S = 2;
const OD_PLACES = 5, OD_CELL = 46, OD_PAD = 5, OD_BTN = 40, OD_NPAD = 14, OD_FONT = 30, OD_COLW = 0.64 * OD_FONT, OD_COR = 16;
const OD_START = 95, OD_STAGGER = 0.045, OD_BLUR = 50, OD_BOUNCE = 45, OD_RESET = SHOW;
const OD_CX = CW / 2, OD_CY = CH / 2;
const OD_COL = { slab: '#2A0E3D', digit: '#FFF7FC', minus: '#2CC8F5', plus: '#2FDC86', glyph: '#2A0E3D', shadow: 'rgba(120,0,52,.5)' };
const OD_PRESS = [[0.75, 0.87, 1], [1.10, 1.22, 1], [1.5, 3.4, 1], [3.95, 4.07, -1], [4.3, 4.42, -1]];
const OD_KEYS = [[0, 590, 245], [0.3, 548, 205], [0.65, 388, 112], [3.45, 388, 112], [3.85, 146, 112], [4.45, 146, 112], [4.95, 70, 250]];
const OD_K = 0.08 + OD_BOUNCE / 100 * 0.16, OD_D = 0.62 + OD_BOUNCE / 100 * 0.2;
const OD_R = Math.sqrt(OD_D), OD_TH = Math.acos((1 + OD_D - OD_D * OD_K) / (2 * OD_R));
const OD_B = (1 - OD_K * OD_D - OD_R * Math.cos(OD_TH)) / (OD_R * Math.sin(OD_TH)), OD_LR = Math.log(OD_R);
const OD_EV = (() => {
const ev = []; let v = OD_START;
const bump = (t, n) => { const nv = clamp(v + n, 0, 10 ** OD_PLACES - 1); if (nv !== v) { v = nv; ev.push([t, v]); } };
for (const [t0, t1, dir] of OD_PRESS) {
bump(t0, dir);
for (let t = t0 + 0.38; t < t1;) { const held = t - t0; bump(t, dir * (held > 1.5 ? 10 : 1)); t += held > 0.9 ? 0.055 : 0.09; }
}
ev.push([OD_RESET, OD_START]);
return ev;
})();
const OD_STEPS = Array.from({ length: OD_PLACES }, (_, p) => {
const out = []; let prev = Math.floor(OD_START / 10 ** p);
for (const [t, v] of OD_EV) {
const to = Math.floor(v / 10 ** p); let d = to - prev; prev = to;
if (t === OD_RESET) d = ((d % 10) + 15) % 10 - 5;
if (d) out.push([t + p * OD_STAGGER, d]);
}
return out;
});
function OD_col(p, u) {
let pos = Math.floor(OD_START / 10 ** p), vel = 0;
for (const [t, d] of OD_STEPS[p]) {
if (u <= t) break;
const n = (u - t) * 60, rn = Math.exp(OD_LR * n), c = Math.cos(OD_TH * n), s = Math.sin(OD_TH * n);
pos += d * (1 - rn * (c + OD_B * s));
vel -= d * rn * (OD_LR * (c + OD_B * s) + OD_TH * (OD_B * c - s));
}
return [pos, vel];
}
const OD_value = u => { let v = OD_START; for (const [t, x] of OD_EV) { if (t > u) break; v = x; } return v; };
function OD_keyShade(k, cx, w, h, r) {
for (const [sgn, a] of [[-1, 0.22], [1, 0.14]]) {
const y0 = sgn * h / 2, g = k.createLinearGradient(0, y0, 0, y0 - sgn * h * 0.55);
g.addColorStop(0, `rgba(255,255,255,${a * (sgn < 0)})`); g.addColorStop(1, `rgba(255,255,255,0)`);
const g2 = k.createLinearGradient(0, y0, 0, y0 - sgn * h * 0.5);
g2.addColorStop(0, `rgba(26,5,38,${0.18 * (sgn > 0)})`); g2.addColorStop(1, 'rgba(26,5,38,0)');
k.fillStyle = sgn < 0 ? g : g2; rr(k, cx - w / 2, -h / 2, w, h, r); k.fill();
}
}
function OD_trans(u, v0, evs, ez) {
let from = v0, to = v0, t0 = -1e9, dur = 1;
for (const [t, v, du] of evs) {
if (t > u) break;
from = mix(from, to, ez(seg(t, t0, t0 + dur))); to = v; t0 = t; dur = du;
}
return mix(from, to, ez(seg(u, t0, t0 + dur)));
}
const OD_WEZ = UXA_bz(0.3, 1.2, 0.4, 1), OD_EASE = UXA_bz(0.25, 0.1, 0.25, 1), OD_KEZ = UXA_bz(0.3, 0.9, 0.4, 1);
const OD_SHOWN = (() => {
const len = v => Math.max(1, String(v).length), out = []; let cur = len(OD_START);
for (const [t, v] of OD_EV) if (len(v) !== cur) { cur = len(v); out.push([t, cur]); }
return out;
})();
function OD_lay(u) {
const cols = [];
let num = 2 * OD_NPAD;
for (let p = OD_PLACES - 1; p >= 0; p--) {
const on = q => (p < q ? 1 : 0), s0 = on(Math.max(1, String(OD_START).length));
const evs = OD_SHOWN.map(([t, q]) => [t, on(q), 0.32]), evo = OD_SHOWN.map(([t, q]) => [t, on(q), 0.22]);
const w = Math.max(0, OD_COLW * OD_trans(u, s0, evs, OD_WEZ)), a = clamp(OD_trans(u, s0, evo, OD_EASE));
cols.push([p, w, a]); num += w;
}
const W = 2 * OD_PAD + 2 * OD_BTN + num;
return { W, num, cols, x0: -W / 2 };
}
const OD_HOVER = UXB_changes(u => {
if (u < 0.2 || u > 4.95) return 0;
const L = OD_lay(u), [px, py] = BN_path(u, OD_KEYS), x = (px - OD_CX) / OD_S, y = (py - OD_CY) / OD_S;
if (Math.abs(y) > OD_CELL / 2) return 0;
if (x >= L.x0 + OD_PAD && x <= L.x0 + OD_PAD + OD_BTN) return -1;
if (x >= -L.x0 - OD_PAD - OD_BTN && x <= -L.x0 - OD_PAD) return 1;
return 0;
});
function OD_key(k, x, dir, u, col) {
const evs = [];
for (const [t0, t1, d] of OD_PRESS) if (d === dir) evs.push([t0, 0.9, 0.11], [t1, 1, 0.2]);
const sc = OD_trans(u, 1, evs, OD_KEZ);
const hv = OD_trans(u, 0, OD_HOVER.slice(1).map(([t, v]) => [t, v === dir ? 1 : 0, 0.16]), OD_EASE);
const cx = x + OD_BTN / 2, w = OD_BTN * sc, h = OD_CELL * sc, r = (OD_COR - OD_PAD) * sc;
k.fillStyle = rgba(UXB_mix(col, '#1A0526', 0.16 * hv), 1); rr(k, cx - w / 2, -h / 2, w, h, r); k.fill();
OD_keyShade(k, cx, w, h, r);
const g = (16 / 24 * 14 / 2) * sc;
k.strokeStyle = OD_COL.glyph; k.lineWidth = 2.2 * sc * 16 / 24; k.lineCap = 'round';
k.beginPath(); k.moveTo(cx - g, 0); k.lineTo(cx + g, 0);
if (dir > 0) { k.moveTo(cx, -g); k.lineTo(cx, g); }
k.stroke();
}
CELLS[89] = (k, w, h, u) => {
const bg = k.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, '#FF4FA6'); bg.addColorStop(1, '#E3115F');
k.fillStyle = bg; k.fillRect(0, 0, CW, CH);
glow(k, CW * 0.22, CH * 0.1, 220, '255,170,220', 0.35);
const L = OD_lay(u), H = OD_CELL + 2 * OD_PAD;
k.save(); k.translate(OD_CX, OD_CY); k.scale(OD_S, OD_S);
k.save(); k.shadowColor = OD_COL.shadow; k.shadowBlur = 24; k.shadowOffsetY = 8;
k.fillStyle = OD_COL.slab; rr(k, L.x0, -H / 2, L.W, H, OD_COR); k.fill(); k.restore();
OD_key(k, L.x0 + OD_PAD, -1, u, OD_COL.minus);
OD_key(k, -L.x0 - OD_PAD - OD_BTN, 1, u, OD_COL.plus);
k.font = UXB_f(500, OD_FONT); k.textAlign = 'center'; k.textBaseline = 'alphabetic';
const bw = {}, dy = (() => { for (const d of '0123456789') { const m = k.measureText(d); bw[d] = [m.actualBoundingBoxLeft ?? m.width / 2, m.actualBoundingBoxRight ?? m.width / 2]; } const m = k.measureText('0'); return (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; })();
const dcen = d => { const [l, r] = bw[d]; return (r - l) / 2; };
const T = k.getTransform(), dev = Math.hypot(T.a, T.b);
let x = L.x0 + OD_PAD + OD_BTN + OD_NPAD;
for (const [p, cw, a] of L.cols) {
if (cw > 0.05 && a > 0.004) {
const [pos, vel] = OD_col(p, u), m = ((pos % 10) + 10) % 10, j = Math.floor(m), f = m - j;
const smear = Math.min(3, Math.abs(vel) * 2.4) * (OD_BLUR / 50);
k.save(); k.beginPath(); k.rect(x, -OD_CELL / 2, cw, OD_CELL); k.clip();
k.globalAlpha = a; k.fillStyle = OD_COL.digit;
if (smear > 0.15) k.filter = `blur(${(smear * dev).toFixed(2)}px)`;
const d0 = String(j % 10), d1 = String((j + 1) % 10);
k.fillText(d0, x + cw / 2 + dcen(d0), -f * OD_CELL + dy);
k.fillText(d1, x + cw / 2 + dcen(d1), (1 - f) * OD_CELL + dy);
k.restore();
}
x += cw;
}
const nx = L.x0 + OD_PAD + OD_BTN, fh = OD_CELL * 0.2, sc = UXB_rgb(OD_COL.slab);
for (const s of [-1, 1]) {
const y0 = s * OD_CELL / 2, g = k.createLinearGradient(0, y0, 0, y0 - s * fh);
g.addColorStop(0, rgba(sc, 1)); g.addColorStop(1, rgba(sc, 0));
k.fillStyle = g; k.fillRect(nx, Math.min(y0, y0 - s * fh), L.num, fh);
}
k.restore();
if (u > 0.2 && u < 4.95) {
const [px, py] = BN_path(u, OD_KEYS);
let pr = 0;
for (const [t0, t1] of OD_PRESS) pr = Math.max(pr, u < t1 ? seg(u, t0 - 0.06, t0) : 1 - seg(u, t1, t1 + 0.1));
cursor(k, px, py, pr);
}
};
CELLS[90] = HC_cell({ pat: 0, base: [HC_hex('#2c1c62'), HC_hex('#110a2c')], glow: '150,90,255', bgG: 0.55, topG: 0.12, sandG: 1, seqG: 1,
sand: [[1.0, 0.55, 0.82], [1.0, 0.84, 0.45]], seqC: [[1, 0.84, 0.42], [1, 0.56, 0.82], [0.56, 0.9, 1], [1, 1, 1]], rim: HC_GOLD, em: 'star5', emT: [1.0, 0.82, 0.5] });
CELLS[91] = HC_cell({ pat: 3, base: [HC_hex('#12385a'), HC_hex('#06121f')], glow: '90,170,255', bgG: 0.85, topG: 0.16, sandG: 0, seqG: 0,
rim: HC_SILV, em: 'crystal', emT: [0.78, 0.9, 1.0] });
CELLS[92] = HC_cell({ pat: 0, base: [HC_hex('#3b1046'), HC_hex('#12061e')], glow: '255,90,200', bgG: 1, topG: 0.22, sandG: 0, seqG: 0,
rim: HC_GOLD, em: 'star8', emT: [1.0, 0.72, 0.62] });
CELLS[93] = HC_cell({ pat: 1, base: [HC_hex('#0d3c3c'), HC_hex('#051616')], glow: '60,220,200', bgG: 0.9, topG: 0.18, sandG: 0, seqG: 0,
rim: HC_SILV, em: 'hex', emT: [0.78, 0.95, 0.92] });
CELLS[94] = HC_cell({ pat: 2, base: [HC_hex('#131d52'), HC_hex('#050818')], glow: '90,110,255', bgG: 0.95, topG: 0.2, sandG: 0, seqG: 0,
rim: HC_SILV, em: 'orb', emT: [0.72, 0.76, 1.0] });
CELLS[95] = HC_cell({ pat: 5, base: [HC_hex('#1c1c26'), HC_hex('#08080c')], glow: '255,200,120', bgG: 1, topG: 0.24, sandG: 0, seqG: 0,
rim: HC_GOLD, em: 'star4', emT: [1.0, 0.84, 0.52] });
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
