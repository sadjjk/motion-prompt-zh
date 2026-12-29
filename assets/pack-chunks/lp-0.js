MotionPrompt.chunk("lp", function () {
const CW = 539, CH = 208;
const CYC = 4.8;
const C = {
desk: '#E7EAF0', win: '#FFFFFF', bar: '#F3F5F8', rule: '#E2E6ED', ink: '#1C2333', sub: '#7D879B',
faint: '#DCE1EA', soft: '#F3F5F9', skel: '#E4E8EF', acc: '#FF5A2C', accL: '#FFE5DB', blue: '#3B64E8', blueL: '#E1E8FF'
};
const JP = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans", sans-serif';
const EN = '"Avenir Next", "Helvetica Neue", system-ui, sans-serif';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const P = (t, a, b) => clamp((t - a) / (b - a));
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eIOs = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3);
const eIn = x => x * x * x;
const mod = (a, n) => ((a % n) + n) % n;
const eEl = x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x - 0.075) * 2 * Math.PI / 0.3) + 1;
function rr(k, x, y, w, h, r) { k.beginPath(); k.roundRect(x, y, w, h, r); }
function txt(k, s, x, y, font, col, align = 'left', base = 'alphabetic', ls = '0px') {
k.font = font; k.fillStyle = col; k.textAlign = align; k.textBaseline = base; k.letterSpacing = ls; k.fillText(s, x, y); k.letterSpacing = '0px';
}
function steps(keys, u) {
u = mod(u, CYC);
if (u <= keys[0][0]) return keys[0][1];
for (let i = 1; i < keys.length; i++) if (u < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return lerp(a, b, eIO((u - t0) / (t1 - t0))); }
return keys[keys.length - 1][1];
}
function path(keys, u) {
u = mod(u, CYC);
if (u <= keys[0][0]) return [keys[0][1], keys[0][2]];
for (let i = 1; i < keys.length; i++) if (u < keys[i][0]) { const a = keys[i - 1], b = keys[i], f = eIO((u - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
const l = keys[keys.length - 1]; return [l[1], l[2]];
}
function trans(on, u, dur, ease = eOut) {
const s = on(u);
for (let i = 0, t = u; i < 600; i++, t -= 1 / 120) if (on(t - 1 / 120) !== s) { const q = ease(P(u, t, t + dur)); return s ? q : 1 - q; }
return s ? 1 : 0;
}
const WIN = { x: 14, y: 8, w: 511, h: 192, r: 10, bar: 24 };
const VW = WIN.w, VH = WIN.h - WIN.bar;
function frame(k, url = 'example.com') {
k.fillStyle = C.desk; k.fillRect(0, 0, CW, CH);
k.save(); k.shadowColor = 'rgba(28,35,51,.16)'; k.shadowBlur = 16; k.shadowOffsetY = 4;
k.fillStyle = C.win; rr(k, WIN.x, WIN.y, WIN.w, WIN.h, WIN.r); k.fill(); k.restore();
k.save(); rr(k, WIN.x, WIN.y, WIN.w, WIN.h, WIN.r); k.clip();
k.fillStyle = C.bar; k.fillRect(WIN.x, WIN.y, WIN.w, WIN.bar); k.fillStyle = C.rule; k.fillRect(WIN.x, WIN.y + WIN.bar - 1, WIN.w, 1); k.restore();
for (let i = 0; i < 3; i++) { k.fillStyle = '#CDD3DD'; k.beginPath(); k.arc(WIN.x + 15 + i * 12, WIN.y + 12, 3.6, 0, 7); k.fill(); }
k.fillStyle = '#E6E9EF'; rr(k, WIN.x + WIN.w / 2 - 110, WIN.y + 5, 220, 14, 7); k.fill();
txt(k, url, WIN.x + WIN.w / 2, WIN.y + 12.5, `500 9.5px ${EN}`, C.sub, 'center', 'middle');
}
function view(k, fn) {
k.save(); rr(k, WIN.x, WIN.y + WIN.bar, VW, VH, [0, 0, WIN.r, WIN.r]); k.clip(); k.translate(WIN.x, WIN.y + WIN.bar);
k.fillStyle = '#fff'; k.fillRect(0, 0, VW, VH); fn(); k.restore();
}
function sbar(k, pos, ratio = 0.42) { const th = (VH - 8) * ratio; k.fillStyle = 'rgba(28,35,51,.38)'; rr(k, VW - 9, 4 + (VH - 8 - th) * clamp(pos), 5, th, 2.5); k.fill(); }
function bars(k, x, y, w, n, col = C.faint, hh = 6, gap = 11, last = 0.62) {
k.fillStyle = col; for (let i = 0; i < n; i++) { rr(k, x, y + i * gap, i === n - 1 && n > 1 ? w * last : w, hh, hh / 2); k.fill(); }
}
const PICS = [
{ sky: ['#A9C0FF', '#E4EBFF'], sun: '#FF5A2C', sx: .74, sy: .32, m1: '#7D9AF4', m2: '#4B6BDB' },
{ sky: ['#FFC7B2', '#FFEDE5'], sun: '#FFFFFF', sx: .28, sy: .34, m1: '#F4977A', m2: '#DD5F3B' },
{ sky: ['#3A4884', '#7484CC'], sun: '#FFE5DB', sx: .6, sy: .3, m1: '#2B3770', m2: '#1C2349' }
];
const M1 = [[0, .62], [.22, .4], [.42, .56], [.66, .3], [.86, .5], [1, .42]], M2 = [[0, .8], [.28, .6], [.5, .76], [.76, .58], [1, .74]];
function mount(k, w, h, pts, col, flip) { k.fillStyle = col; k.beginPath(); k.moveTo(flip ? w : 0, h + 1); pts.forEach(([a, b]) => k.lineTo((flip ? 1 - a : a) * w, b * h)); k.lineTo(flip ? 0 : w, h + 1); k.closePath(); k.fill(); }
function pic(k, x, y, w, h, v = 0, r = 6, z = 1) {
const p = PICS[v % PICS.length];
k.save(); rr(k, x, y, w, h, r); k.clip();
k.translate(x + w / 2, y + h / 2); k.scale(z, z); k.translate(-w / 2, -h / 2);
const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p.sky[0]); g.addColorStop(1, p.sky[1]); k.fillStyle = g; k.fillRect(-1, -1, w + 2, h + 2);
k.fillStyle = p.sun; k.beginPath(); k.arc(w * p.sx, h * p.sy, Math.min(w, h) * 0.13, 0, 7); k.fill();
mount(k, w, h, M1, p.m1, v % 2); mount(k, w, h, M2, p.m2, (v + 1) % 2);
k.restore();
}
function btn(k, x, y, w, h, label, col = C.acc, tcol = '#fff', fs = 12) {
k.fillStyle = col; rr(k, x, y, w, h, h / 2); k.fill(); txt(k, label, x + w / 2, y + h / 2 + 0.5, `700 ${fs}px ${JP}`, tcol, 'center', 'middle');
}
function logo(k, x, y, col = C.ink) { k.fillStyle = C.acc; rr(k, x, y - 7, 14, 14, 4); k.fill(); txt(k, 'SAMPLE', x + 20, y + 0.5, `800 12px ${EN}`, col, 'left', 'middle', '1px'); }
const NAVX = [300, 346, 392];
function header(k, y, active = -1) {
k.fillStyle = '#fff'; k.fillRect(0, y, VW, 34); k.fillStyle = C.rule; k.fillRect(0, y + 33, VW, 1);
logo(k, 18, y + 17);
['特色', '价格', 'FAQ'].forEach((s, i) => txt(k, s, NAVX[i], y + 17.5, `600 12px ${JP}`, active === i ? C.acc : C.ink, 'left', 'middle'));
btn(k, 428, y + 7, 70, 20, '免费试用', C.acc, '#fff', 10.5);
}
function cursor(k, x, y, press = 0) {
const s = 1.2 * (1 - 0.12 * press);
k.save(); k.translate(x, y); k.scale(s, s); k.beginPath();
[[0, 0], [0, 16.5], [4.2, 12.6], [7, 19], [9.8, 17.8], [7.1, 11.6], [12.6, 11.6]].forEach(([a, b], i) => i ? k.lineTo(a, b) : k.moveTo(a, b));
k.closePath(); k.lineJoin = 'round'; k.lineWidth = 1.6; k.strokeStyle = '#fff'; k.fillStyle = C.ink; k.fill(); k.stroke(); k.restore();
}
function click(k, x, y, u, times) {
let press = 0;
for (const tc of times) {
const d = mod(u - tc + 0.1, CYC) - 0.1;
if (d > -0.1 && d < 0.12) press = Math.max(press, 1 - Math.abs(d - 0.01) / 0.11);
if (d >= 0 && d < 0.35) { const q = d / 0.35; k.strokeStyle = `rgba(28,35,51,${0.45 * (1 - q)})`; k.lineWidth = 2; k.beginPath(); k.arc(x, y, 5 + 13 * eOut(q), 0, 7); k.stroke(); }
}
cursor(k, x, y, clamp(press));
}
function spinner(k, x, y, r, u, col = C.acc) {
const a = u / 0.8 * Math.PI * 2;
k.lineCap = 'round'; k.lineWidth = r * 0.28; k.strokeStyle = C.faint; k.beginPath(); k.arc(x, y, r, 0, 7); k.stroke();
k.strokeStyle = col; k.beginPath(); k.arc(x, y, r, a, a + Math.PI * 0.6); k.stroke(); k.lineCap = 'butt';
}
function enteredAt(sy, top, line, u) {
const dt = 1 / 120, y = t => top - sy(t);
if (y(u) >= VH) return null;
for (let t = u; t > u - CYC; t -= dt) {
const a = y(t), b = y(t - dt);
if (a >= VH) return null;
if (a < line && b >= line) return t - dt + dt * (b - line) / (b - a);
}
return y(u) < line ? -1e9 : null;
}
const CELLS = [];
function flipAt(on, u) {
const s = on(u);
for (let i = 0, t = u; i < 600; i++, t -= 1 / 120) if (on(t - 1 / 120) !== s) return t;
return null;
}
function mixHex(a, b, x) {
const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const A = p(a), B = p(b);
return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(x)))).join(',')})`;
}
CELLS[0] = (k, w, h, u) => {
frame(k);
const s = steps([[0.3, 0], [1.9, 1], [2.9, 1], [4.3, 0]], u), y = s * 120;
view(k, () => {
const g = k.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#9DB6FB'); g.addColorStop(1, '#E6ECFF');
k.save(); k.translate(0, -y * 0.15);
k.fillStyle = g; k.fillRect(0, 0, VW, 260); k.fillStyle = C.acc; k.beginPath(); k.arc(392, 54, 25, 0, 7); k.fill(); k.restore();
k.save(); k.translate(0, -y * 0.4); mount(k, VW, 190, M1, '#7D9AF4', 0); k.restore();
k.save(); k.translate(0, -y * 0.7); mount(k, VW, 205, M2, '#4B6BDB', 1); k.restore();
k.save(); k.translate(0, -y);
txt(k, '去山里走走。', 34, 64, `800 28px ${JP}`, '#fff', 'left', 'alphabetic', '1px');
bars(k, 34, 78, 160, 2, 'rgba(255,255,255,.85)');
btn(k, 34, 106, 92, 26, '立即预订');
k.fillStyle = '#fff'; k.fillRect(0, VH, VW, 200);
txt(k, '热门路线', 34, VH + 34, `800 16px ${JP}`, C.ink);
for (let i = 0; i < 3; i++) { pic(k, 34 + i * 152, VH + 50, 136, 58, i, 6); bars(k, 34 + i * 152, VH + 116, 110, 1, C.faint); }
k.restore();
sbar(k, s * 0.35, 0.4);
});
};
CELLS[1] = (k, w, h, u) => {
frame(k);
const SY = t => steps([[0.35, 0], [1.0, 95], [1.5, 95], [2.1, 200], [3.2, 200], [4.4, 0]], t), y = SY(u);
const LINE = VH * 0.85, DUR = 0.7, RISE = 28;
view(k, () => {
k.save(); k.translate(0, -y);
txt(k, '让生活更轻松。', 34, 52, `800 24px ${JP}`, C.ink); bars(k, 34, 68, 190, 3); btn(k, 34, 108, 96, 26, '了解更多');
pic(k, 286, 18, 196, 110, 0, 8);
const items = [
[172, () => txt(k, '选择我们的 3 个理由', VW / 2, 172 + 20, `800 18px ${JP}`, C.ink, 'center')],
[206, () => { for (let i = 0; i < 3; i++) { const x = 34 + i * 152; k.fillStyle = C.soft; rr(k, x, 206, 136, 106, 8); k.fill(); pic(k, x + 8, 214, 120, 56, i, 5); bars(k, x + 10, 280, 112, 2, '#CBD2DE'); } }],
[334, () => bars(k, 110, 334, 290, 3, C.faint, 7, 13)]
];
for (const [top, draw] of items) {
const t0 = enteredAt(SY, top, LINE, u); if (t0 === null) continue;
const q = eOut(P(u, t0, t0 + DUR));
k.save(); k.globalAlpha = q; k.translate(0, RISE * (1 - q)); draw(); k.restore();
}
k.restore();
sbar(k, y / 200, 0.5);
});
};
CELLS[2] = (k, w, h, u) => {
frame(k);
const y = steps([[0.4, 0], [1.3, 110], [1.9, 110], [2.8, 250], [3.4, 250], [4.4, 0]], u);
const STRIP = 22;
view(k, () => {
k.save(); k.translate(0, -y);
pic(k, 24, 70, 214, 112, 0, 8);
txt(k, '开启崭新的每一天，', 262, 104, `800 22px ${JP}`, C.ink); bars(k, 262, 120, 210, 3); btn(k, 262, 160, 100, 26, '了解更多');
k.fillStyle = C.soft; k.fillRect(0, 212, VW, 240);
txt(k, '特色', VW / 2, 246, `800 18px ${JP}`, C.ink, 'center');
for (let i = 0; i < 3; i++) { const x = 34 + i * 152; k.fillStyle = '#fff'; rr(k, x, 262, 136, 120, 8); k.fill(); pic(k, x + 8, 270, 120, 58, i, 5); bars(k, x + 10, 340, 110, 3, C.faint, 6, 11); }
k.fillStyle = C.ink; k.fillRect(0, 0, VW, STRIP);
txt(k, '限时活动进行中', VW / 2, STRIP / 2 + 0.5, `600 11px ${JP}`, '#fff', 'center', 'middle');
k.restore();
const hy = Math.max(STRIP - y, 0), sh = clamp((y - STRIP) / 24);
if (sh > 0) { const g = k.createLinearGradient(0, hy + 34, 0, hy + 46); g.addColorStop(0, `rgba(28,35,51,${0.16 * sh})`); g.addColorStop(1, 'rgba(28,35,51,0)'); k.fillStyle = g; k.fillRect(0, hy + 34, VW, 12); }
header(k, hy);
sbar(k, y / 250, 0.42);
});
};
CELLS[3] = (k, w, h, u) => {
frame(k);
const y = steps([[0.3, 0], [3.0, 500], [3.5, 500], [4.5, 0]], u);
const PIN0 = 110, PD = 300;
const top = y < PIN0 ? PIN0 - y : y < PIN0 + PD ? 0 : PIN0 + PD - y, p = clamp((y - PIN0) / PD);
const f = eIO(P(p, 1 / 3 - 0.07, 1 / 3 + 0.07)) + eIO(P(p, 2 / 3 - 0.07, 2 / 3 + 0.07));
view(k, () => {
txt(k, '3 步完成', 34, 56 - y, `800 22px ${JP}`, C.ink); bars(k, 34, 72 - y, 240, 2);
k.save(); k.translate(0, top);
k.fillStyle = C.ink; k.fillRect(0, 0, VW, VH);
txt(k, 'STEP', 34, 40, `700 12px ${EN}`, 'rgba(255,255,255,.6)', 'left', 'alphabetic', '2px');
k.save(); k.beginPath(); k.rect(30, 46, 120, 52); k.clip();
for (let i = 0; i < 3; i++) txt(k, '0' + (i + 1), 32, 90 + (i - f) * 52, `800 46px ${EN}`, '#fff');
k.restore();
bars(k, 34, 110, 150, 3, 'rgba(255,255,255,.28)');
k.fillStyle = 'rgba(255,255,255,.16)'; rr(k, 232, 22, 4, 124, 2); k.fill();
k.fillStyle = C.acc; rr(k, 232, 22, 4, 124 * p, 2); k.fill();
k.save(); rr(k, 256, 22, 226, 124, 8); k.clip();
for (let i = 0; i < 3; i++) pic(k, 256, 22 + (i - f) * 124, 226, 124, i, 0);
k.restore();
k.fillStyle = '#fff'; k.fillRect(0, VH, VW, 200); bars(k, 34, VH + 30, 300, 3);
k.restore();
sbar(k, y / 500, 0.3);
});
};
CELLS[4] = (k, w, h, u) => {
frame(k);
const y = steps([[0.3, 0], [3.0, 420], [3.5, 420], [4.5, 0]], u);
const PIN0 = 40, PD = 380, N = 4, PWD = 200, GAP = 20;
const top = y < PIN0 ? PIN0 - y : 0, p = clamp((y - PIN0) / PD);
const travel = 34 * 2 + N * PWD + (N - 1) * GAP - VW;
view(k, () => {
txt(k, 'WORKS', 34, 30 - y, `800 20px ${EN}`, C.ink, 'left', 'alphabetic', '2px');
k.save(); k.translate(0, top);
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH + 40);
for (let i = 0; i < N; i++) {
const x = 34 + i * (PWD + GAP) - p * travel;
pic(k, x, 18, PWD, 112, i % 3, 8);
txt(k, '0' + (i + 1), x + 14, 118, `800 22px ${EN}`, '#fff');
bars(k, x, 140, 120, 1, '#CBD2DE');
}
k.restore();
sbar(k, y / 420, 0.36);
});
};
CELLS[5] = (k, w, h, u) => {
frame(k);
const T = CYC / 2, lu = mod(u, T), dir = u < T ? 1 : -1, from = u < T ? 0 : VH, DRIFT = 34;
const y = from + dir * (DRIFT * eOut(P(lu, 0.45, 0.85)) + (VH - DRIFT) * eOut(P(lu, 0.9, 1.5)));
view(k, () => {
k.save(); k.translate(0, -y);
for (let i = 0; i < 2; i++) {
const y0 = i * VH, dark = i === 1;
k.fillStyle = dark ? C.ink : C.blueL; k.fillRect(0, y0, VW, VH);
txt(k, '0' + (i + 1), 34, y0 + 70, `800 46px ${EN}`, C.acc);
txt(k, dark ? '上手试用' : '了解产品', 34, y0 + 102, `800 18px ${JP}`, dark ? '#fff' : C.ink);
bars(k, 34, y0 + 118, 170, 2, dark ? 'rgba(255,255,255,.3)' : '#C3CDEA');
pic(k, 262, y0 + 24, 220, 120, dark ? 2 : 0, 8);
}
k.restore();
sbar(k, y / VH, 0.5);
});
};
CELLS[6] = (k, w, h, u) => {
frame(k);
const MAX = 430;
const y = steps([[0.3, 0], [0.75, 110], [1.15, 110], [1.6, 220], [2.0, 220], [2.45, 330], [2.85, 330], [3.3, MAX], [3.75, MAX], [4.55, 0]], u);
view(k, () => {
k.save(); k.translate(0, -y);
txt(k, '网页设计入门', 70, 44, `800 20px ${JP}`, C.ink); bars(k, 70, 56, 120, 1, C.faint, 5);
pic(k, 70, 74, 371, 112, 0, 8);
for (let b = 0; b < 4; b++) { const y0 = 204 + b * 82; k.fillStyle = C.ink; rr(k, 70, y0, 140, 9, 4.5); k.fill(); bars(k, 70, y0 + 22, 371, 4, C.faint, 6, 12); }
k.restore();
k.fillStyle = C.faint; k.fillRect(0, 0, VW, 6);
k.fillStyle = C.acc; k.fillRect(0, 0, VW * (y / MAX), 6);
sbar(k, y / MAX, 0.3);
});
};
CELLS[7] = (k, w, h, u) => {
frame(k);
const SY = t => steps([[0.35, 0], [1.0, 90], [1.6, 90], [2.2, 180], [3.3, 180], [4.4, 0]], t), y = SY(u);
const LINE = VH * 0.8, DUR = 0.8, MARK = '#FFE36B', F = `800 20px ${JP}`;
const rows = [[190, ['每天的饭菜', '只要 10 分钟', '就能做好。']], [290, ['新手也能', '一次成功的食谱', '全在这里。']]];
view(k, () => {
k.save(); k.translate(0, -y);
txt(k, '为忙碌的人准备', 70, 50, `700 14px ${JP}`, C.sub); txt(k, '厨房新帮手', 70, 80, `800 24px ${JP}`, C.ink);
bars(k, 70, 96, 330, 4, C.faint, 6, 12, 0.8);
for (const [base, parts] of rows) {
k.font = F; const ws = parts.map(s => k.measureText(s).width); let x = (VW - ws.reduce((a, b) => a + b, 0)) / 2;
const t0 = enteredAt(SY, base - 20, LINE, u), q = t0 === null ? 0 : eOut(P(u, t0, t0 + DUR));
if (q > 0) { k.fillStyle = MARK; k.fillRect(x + ws[0], base - 8, ws[1] * q, 11); }
parts.forEach((s, i) => { txt(k, s, x, base, F, i === 1 ? C.ink : '#4A5368'); x += ws[i]; });
bars(k, 110, base + 22, 291, 2, C.faint, 6, 12, 0.7);
}
k.restore();
sbar(k, y / 180, 0.5);
});
};
CELLS[8] = (k, w, h, u) => {
frame(k);
const CX = [26, 192, 358], CY = 18, CWD = 146, CHT = 128, LIFT = 10;
const cur = t => path([[0, 70, 160], [0.45, 96, 78], [1.4, 110, 86], [1.62, 262, 80], [2.5, 276, 88], [2.72, 428, 80], [3.6, 440, 88], [4.0, 470, 160], [4.8, 70, 160]], t);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
for (let i = 0; i < 3; i++) {
const inside = t => { const [x, y] = cur(t); return x > CX[i] && x < CX[i] + CWD && y > CY && y < CY + CHT; };
const q = trans(inside, u, 0.3), x = CX[i], y = CY - LIFT * q;
k.save(); k.shadowColor = `rgba(28,35,51,${0.08 + 0.14 * q})`; k.shadowBlur = 6 + 16 * q; k.shadowOffsetY = 2 + 10 * q;
k.fillStyle = '#fff'; rr(k, x, y, CWD, CHT, 10); k.fill(); k.restore();
pic(k, x + 8, y + 8, CWD - 16, 66, i, 6);
txt(k, ['山间民宿', '海边民宿', '星空民宿'][i], x + 12, y + 96, `800 13px ${JP}`, C.ink); bars(k, x + 12, y + 106, 100, 1);
}
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
CELLS[9] = (k, w, h, u) => {
frame(k);
const FX = [22, 267], FY = 16, FW = 222, FH = 118, ZOOM = 0.15;
const cur = t => path([[0, 60, 160], [0.5, 120, 70], [1.8, 140, 84], [2.2, 370, 70], [3.4, 390, 84], [3.9, 470, 160], [4.8, 60, 160]], t);
view(k, () => {
for (let i = 0; i < 2; i++) {
const inside = t => { const [x, y] = cur(t); return x > FX[i] && x < FX[i] + FW && y > FY && y < FY + FH; };
const q = trans(inside, u, 0.5);
pic(k, FX[i], FY, FW, FH, i, 8, 1 + ZOOM * q);
txt(k, ['夏日山间小屋', '海边咖啡馆'][i], FX[i], FY + FH + 20, `800 13px ${JP}`, C.ink); bars(k, FX[i], FY + FH + 28, 150, 1);
}
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
CELLS[10] = (k, w, h, u) => {
frame(k);
const cur = t => [255 + 175 * Math.sin(2 * Math.PI * t / CYC), 86 + 46 * Math.sin(4 * Math.PI * t / CYC)];
let t = u - 2, [fx, fy] = cur(t);
for (let i = 0; i < 120; i++) { t += 1 / 60; const [tx, ty] = cur(t); fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12; }
view(k, () => {
txt(k, 'CREATIVE STUDIO', VW / 2, 74, `800 34px ${EN}`, C.ink, 'center', 'alphabetic', '3px');
bars(k, VW / 2 - 120, 96, 240, 2, C.faint, 6, 12, 0.7);
btn(k, VW / 2 - 50, 128, 100, 24, '查看作品', C.ink);
k.fillStyle = C.acc; k.globalAlpha = 0.88; k.beginPath(); k.arc(fx, fy, 17, 0, 7); k.fill(); k.globalAlpha = 1;
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
CELLS[11] = (k, w, h, u) => {
frame(k);
const BX = VW / 2, BY = 84, R = 110, PULL = 0.35;
const cur = t => path([[0, -20, 130], [0.9, 170, 104], [1.5, 300, 62], [2.1, 318, 110], [2.7, 205, 66], [3.1, 250, 92], [3.6, 545, 120], [4.8, 545, 120]], t);
const inside = t => { const [x, y] = cur(t); return Math.hypot(x - BX, y - BY) < R; };
const pull = t => {
let t0 = t; for (let i = 0; i < 600 && inside(t0 - 1 / 120); i++) t0 -= 1 / 120;
let ox = 0, oy = 0; for (let s = t0; s <= t; s += 1 / 60) { const [x, y] = cur(s); ox += ((x - BX) * PULL - ox) * 0.18; oy += ((y - BY) * PULL - oy) * 0.18; }
return [ox, oy];
};
let ox = 0, oy = 0;
if (inside(u)) [ox, oy] = pull(u);
else {
let t1 = u; for (let i = 0; i < 600 && !inside(t1); i++) t1 -= 1 / 120;
if (inside(t1)) { const [lx, ly] = pull(t1), e = 1 - eEl(P(u, t1, t1 + 1.1)); ox = lx * e; oy = ly * e; }
}
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.translate(BX + ox, BY + oy);
k.shadowColor = 'rgba(255,90,44,.35)'; k.shadowBlur = 16; k.shadowOffsetY = 6;
k.fillStyle = C.acc; rr(k, -84, -26, 168, 52, 26); k.fill(); k.shadowColor = 'transparent';
txt(k, '联系我们', 0, 1, `800 16px ${JP}`, '#fff', 'center', 'middle');
k.restore();
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
CELLS[12] = (k, w, h, u) => {
frame(k);
const B = { x: 115, y: 78, w: 280, h: 56 }, TAPS = [[0.7, 165, 110], [2.9, 345, 100]], DUR = 0.6;
const [cx, cy] = path([[0, 430, 160], [0.55, 165, 110], [1.6, 165, 110], [2.7, 345, 100], [3.6, 345, 100], [4.4, 430, 160], [4.8, 430, 160]], u);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
txt(k, '立即报名', VW / 2, 38, `800 18px ${JP}`, C.ink, 'center'); bars(k, VW / 2 - 110, 50, 220, 1, C.faint, 6, 11, 1);
k.save(); k.shadowColor = 'rgba(28,35,51,.18)'; k.shadowBlur = 8; k.shadowOffsetY = 3; k.fillStyle = C.acc; rr(k, B.x, B.y, B.w, B.h, 10); k.fill(); k.restore();
k.save(); rr(k, B.x, B.y, B.w, B.h, 10); k.clip();
for (const [tc, px, py] of TAPS) {
const d = u - tc; if (d < 0 || d > 0.8) continue;
const Rm = Math.max(Math.hypot(px - B.x, py - B.y), Math.hypot(px - B.x - B.w, py - B.y), Math.hypot(px - B.x, py - B.y - B.h), Math.hypot(px - B.x - B.w, py - B.y - B.h));
k.fillStyle = `rgba(255,255,255,${0.4 * (1 - P(d, 0.3, 0.8))})`; k.beginPath(); k.arc(px, py, Rm * eOut(P(d, 0, DUR)), 0, 7); k.fill();
}
k.restore();
txt(k, '提交', VW / 2, B.y + B.h / 2 + 1, `800 17px ${JP}`, '#fff', 'center', 'middle');
click(k, cx, cy, u, TAPS.map(a => a[0]));
});
};
CELLS[13] = (k, w, h, u) => {
frame(k);
const LINKS = ['服务', '案例', '公司简介'], F = `800 20px ${JP}`, GAP = 56, LY = 84, DUR = 0.3;
const cur = t => path([[0, 120, 150], [0.45, 170, 80], [1.3, 186, 84], [1.55, 268, 80], [2.4, 282, 84], [2.65, 372, 80], [3.5, 390, 84], [3.95, 430, 150], [4.8, 120, 150]], t);
view(k, () => {
logo(k, 22, 28); bars(k, 90, 132, 331, 2, C.faint, 6, 12, 0.6);
k.font = F; const ws = LINKS.map(s => k.measureText(s).width); let x = (VW - ws.reduce((a, b) => a + b, 0) - GAP * (LINKS.length - 1)) / 2;
LINKS.forEach((s, i) => {
const x0 = x, x1 = x + ws[i], inside = t => { const [a, b] = cur(t); return a > x0 - 6 && a < x1 + 6 && b > LY - 22 && b < LY + 14; };
txt(k, s, x0, LY, F, C.ink);
const on = inside(u); let tc = null; for (let j = 0, t = u; j < 600; j++, t -= 1 / 120) if (inside(t - 1 / 120) !== on) { tc = t; break; }
if (tc !== null) {
const q = eOut(P(u, tc, tc + DUR)), a = on ? 0 : q, b = on ? q : 1;
if (b > a) { k.fillStyle = C.acc; k.fillRect(x0 + ws[i] * a, LY + 8, ws[i] * (b - a), 3); }
}
x += ws[i] + GAP;
});
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
CELLS[14] = (k, w, h, u) => {
frame(k);
const F = { x: 76, y: 14, w: 359, h: 140 };
const pos = steps([[0.75, 0.5], [1.55, 0.2], [2.65, 0.82], [3.55, 0.5]], u), hx = F.x + F.w * pos, hy = F.y + F.h / 2;
const drag = u > 0.68 && u < 3.62;
const [cx, cy] = u < 0.7 ? path([[0, 430, 160], [0.62, hx, hy + 4]], u) : drag ? [hx, hy + 4] : path([[3.6, hx, hy + 4], [4.3, 430, 160], [4.8, 430, 160]], u);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
pic(k, F.x, F.y, F.w, F.h, 1, 10);
k.save(); k.beginPath(); k.rect(F.x, F.y, hx - F.x, F.h); k.clip();
pic(k, F.x, F.y, F.w, F.h, 1, 10);
k.globalCompositeOperation = 'saturation'; k.fillStyle = '#888'; k.fillRect(F.x, F.y, F.w, F.h);
k.globalCompositeOperation = 'source-over'; k.fillStyle = 'rgba(28,35,51,.18)'; k.fillRect(F.x, F.y, F.w, F.h);
k.restore();
const tag = (s, x, al) => { k.font = `800 11px ${EN}`; const tw = k.measureText(s).width + 16; const bx = al ? x - tw : x; k.fillStyle = 'rgba(28,35,51,.55)'; rr(k, bx, F.y + 10, tw, 20, 10); k.fill(); txt(k, s, bx + tw / 2, F.y + 20.5, `800 11px ${EN}`, '#fff', 'center', 'middle', '1px'); };
k.save(); rr(k, F.x, F.y, F.w, F.h, 10); k.clip(); tag('BEFORE', F.x + 10, false); tag('AFTER', F.x + F.w - 10, true); k.restore();
k.fillStyle = '#fff'; k.fillRect(hx - 1.5, F.y, 3, F.h);
k.save(); k.shadowColor = 'rgba(28,35,51,.3)'; k.shadowBlur = 8; k.shadowOffsetY = 2; k.fillStyle = '#fff'; k.beginPath(); k.arc(hx, hy, 17, 0, 7); k.fill(); k.restore();
k.fillStyle = C.ink; k.beginPath(); k.moveTo(hx - 4, hy - 6); k.lineTo(hx - 11, hy); k.lineTo(hx - 4, hy + 6); k.closePath(); k.moveTo(hx + 4, hy - 6); k.lineTo(hx + 11, hy); k.lineTo(hx + 4, hy + 6); k.closePath(); k.fill();
cursor(k, cx, cy, drag ? 1 : 0);
});
};
CELLS[15] = (k, w, h, u) => {
frame(k);
const OX = WIN.x, OY = WIN.y + WIN.bar;
const [cx, cy] = path([[0, 440, 150], [0.7, 300, 120], [1.25, 360, -18], [1.9, 372, -20], [2.6, 366, 38], [3.3, 366, 38], [4.4, 440, 150], [4.8, 440, 150]], u);
const CLOSE = 2.9;
let TRIG = 0.7; while (TRIG < 1.3 && path([[0.7, 300, 120], [1.25, 360, -18]], TRIG)[1] >= 0) TRIG += 1 / 240;
const m = eOut(P(u, TRIG + 0.05, TRIG + 0.45)) * (1 - P(u, CLOSE + 0.03, CLOSE + 0.25));
const D = { x: 125.5, y: 18, w: 260, h: 132 };
view(k, () => {
header(k, 0);
pic(k, 24, 46, 222, 110, 0, 8); txt(k, '新用户指南', 264, 82, `800 19px ${JP}`, C.ink); bars(k, 264, 96, 210, 3); btn(k, 264, 132, 100, 24, '立即申请');
if (m > 0) {
k.fillStyle = `rgba(28,35,51,${0.5 * m})`; k.fillRect(0, 0, VW, VH);
k.save(); k.globalAlpha = m; k.translate(D.x + D.w / 2, D.y + D.h / 2); const s = 0.9 + 0.1 * m; k.scale(s, s); k.translate(-D.w / 2, -D.h / 2);
k.fillStyle = '#fff'; rr(k, 0, 0, D.w, D.h, 12); k.fill();
txt(k, '请稍等！', D.w / 2, 34, `800 17px ${JP}`, C.ink, 'center');
txt(k, '首单立减 10%', D.w / 2, 60, `800 15px ${JP}`, C.acc, 'center');
btn(k, D.w / 2 - 75, 80, 150, 30, '领取优惠券', C.acc, '#fff', 12);
k.strokeStyle = C.sub; k.lineWidth = 2; k.lineCap = 'round'; k.beginPath(); k.moveTo(D.w - 26, 14); k.lineTo(D.w - 14, 26); k.moveTo(D.w - 14, 14); k.lineTo(D.w - 26, 26); k.stroke();
k.restore();
}
});
k.save(); k.beginPath(); k.rect(0, 0, CW, CH); k.clip(); k.translate(OX, OY); click(k, cx, cy, u, [CLOSE]); k.restore();
};
CELLS[16] = (k, w, h, u) => {
frame(k);
const n = Math.round(100 * eOut(P(u, 0.25, 2.1)));
const cy = u < 4.25 ? -VH * eIO(P(u, 2.3, 2.85)) : -VH * (1 - eIO(P(u, 4.25, 4.75)));
const show = eOut(P(u, 2.35, 2.95));
view(k, () => {
header(k, 0);
k.save(); k.globalAlpha = show; k.translate(0, 14 * (1 - show));
txt(k, '欢迎。', 34, 82, `800 26px ${JP}`, C.ink); bars(k, 34, 98, 200, 3); btn(k, 34, 136, 96, 24, '开始');
pic(k, 270, 46, 214, 112, 0, 8); k.restore();
if (cy > -VH) {
k.save(); k.translate(0, cy); k.fillStyle = C.ink; k.fillRect(0, 0, VW, VH);
logo(k, VW / 2 - 40, 56, '#fff');
txt(k, (u >= 4.25 ? 0 : n) + '%', VW / 2, 98, `800 28px ${EN}`, '#fff', 'center', 'middle');
k.fillStyle = 'rgba(255,255,255,.15)'; rr(k, VW / 2 - 90, 122, 180, 4, 2); k.fill();
k.fillStyle = C.acc; rr(k, VW / 2 - 90, 122, 180 * (u >= 4.25 ? 0 : n / 100), 4, 2); k.fill();
k.restore();
}
});
};
CELLS[17] = (k, w, h, u) => {
frame(k);
const SY = t => steps([[0.35, 0], [1.1, 110], [1.7, 110], [2.5, 225], [3.5, 225], [4.5, 0]], t), y = SY(u);
const COLX = [15, 180, 345], IW = 151, IH = 92, ROWS = [12, 168, 276], WAIT = 0.45, FADE = 0.35;
view(k, () => {
k.save(); k.translate(0, -y);
txt(k, '作品集', 15, 140, `800 18px ${JP}`, C.ink); bars(k, 120, 128, 200, 1);
ROWS.forEach((top, r) => COLX.forEach((x, c) => {
const t0 = r === 0 ? -1e9 : enteredAt(SY, top, VH, u), age = t0 === null ? -1 : u - t0 - c * 0.12;
k.fillStyle = C.skel; rr(k, x, top, IW, IH, 6); k.fill();
if (age < WAIT + FADE) {
k.save(); k.translate(x + IW / 2, top + IH / 2); k.strokeStyle = '#B9C1CF'; k.lineWidth = 2; k.lineJoin = 'round';
if (age >= 0 && age < WAIT) spinner(k, 0, 0, 11, u, C.blue);
else { rr(k, -15, -11, 30, 22, 3); k.stroke(); k.beginPath(); k.moveTo(-11, 7); k.lineTo(-3, -1); k.lineTo(3, 5); k.lineTo(7, 1); k.lineTo(11, 6); k.stroke(); }
k.restore();
}
if (age >= WAIT) { k.save(); k.globalAlpha = eOut(P(age, WAIT, WAIT + FADE)); pic(k, x, top, IW, IH, (r + c) % 3, 6); k.restore(); }
}));
k.restore();
sbar(k, y / 225, 0.45);
});
};
CELLS[18] = (k, w, h, u) => {
frame(k);
const PITCH = 52, BATCH = 3, L0 = 6, TL = 2.6;
const y = steps([[0.25, 38], [0.85, 116], [1.15, 116], [1.75, 194], [4.8, 194]], u);
const n = u < TL ? L0 : L0 + BATCH, end = 10 + n * PITCH;
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.translate(0, -y);
for (let i = 0; i < n; i++) {
const top = 10 + i * PITCH, v = i % 3, fresh = i >= L0 ? eOut(P(u, TL, TL + 0.35)) : 1;
if (top - y > VH || top + 44 - y < 0) continue;
k.save(); k.globalAlpha = fresh; k.translate(0, 10 * (1 - fresh));
k.fillStyle = '#fff'; rr(k, 90, top, 331, 44, 8); k.fill(); pic(k, 98, top + 6, 48, 32, v, 5);
bars(k, 158, top + 12, [180, 140, 200][v], 1, C.ink, 7); bars(k, 158, top + 26, [120, 150, 100][v], 1, C.faint, 6);
k.restore();
}
spinner(k, VW / 2, end + 18, 10, u);
k.restore();
});
};
CELLS[19] = (k, w, h, u) => {
frame(k, u >= 1.3 && u < 3.5 ? 'example.com/works/02' : 'example.com/works');
const CLK = [0.8, 3.0];
const cover = t0 => eIO(P(u, t0, t0 + 0.4)), uncover = t0 => eIO(P(u, t0, t0 + 0.45));
const xs = u < 1.4 ? -VW * (1 - cover(0.9)) : u < 3.1 ? VW * uncover(1.4) : u < 3.6 ? -VW * (1 - cover(3.1)) : VW * uncover(3.6);
const pageB = u >= 1.3 && u < 3.5;
const [cx, cy] = path([[0, 420, 150], [0.65, 255, 100], [2.6, 255, 100], [2.85, 46, 50], [3.3, 46, 50], [4.6, 420, 150], [4.8, 420, 150]], u);
view(k, () => {
header(k, 0);
if (!pageB) {
txt(k, 'WORKS', 34, 62, `800 18px ${EN}`, C.ink, 'left', 'alphabetic', '2px');
for (let i = 0; i < 3; i++) { const x = 34 + i * 152; pic(k, x, 74, 136, 60, i, 6); bars(k, x, 142, 100, 1, C.ink, 7); }
} else {
txt(k, '← 返回列表', 34, 55, `700 12px ${JP}`, C.sub, 'left', 'middle');
pic(k, 34, 68, 240, 90, 1, 8);
txt(k, 'Project 02', 296, 96, `800 22px ${EN}`, C.ink); bars(k, 296, 110, 180, 3);
}
if (xs > -VW && xs < VW) { k.fillStyle = C.acc; k.fillRect(xs, 0, VW, VH); logo(k, xs + VW / 2 - 40, VH / 2, '#fff'); }
click(k, cx, cy, u, CLK);
});
};
CELLS[20] = (k, w, h, u) => {
frame(k);
const TO = 296;
const y = TO * eIO(P(u, 0.95, 2.0)) * (1 - eIO(P(u, 3.15, 4.2)));
const [cx, cy] = path([[0, 380, 132], [0.75, 360, 18], [1.0, 360, 18], [2.9, 478, 140], [3.25, 478, 140], [4.8, 380, 132]], u);
view(k, () => {
k.save(); k.translate(0, -y);
pic(k, 24, 46, 222, 110, 0, 8); txt(k, '恰到好处的工具。', 264, 84, `800 19px ${JP}`, C.ink); bars(k, 264, 98, 210, 3);
k.fillStyle = C.soft; k.fillRect(0, 170, VW, 160);
txt(k, '特色', VW / 2, 206, `800 17px ${JP}`, C.ink, 'center');
for (let i = 0; i < 3; i++) { const x = 100 + i * 155; k.fillStyle = C.blueL; k.beginPath(); k.arc(x, 252, 24, 0, 7); k.fill(); bars(k, x - 46, 288, 92, 2); }
txt(k, '价格', VW / 2, 370, `800 17px ${JP}`, C.ink, 'center');
['¥0', '¥980', '¥2,980'].forEach((s, i) => {
const x = 50 + i * 143, hi = i === 1; k.fillStyle = '#fff'; rr(k, x, 388, 125, 96, 8); k.fill();
k.lineWidth = hi ? 2.5 : 1.5; k.strokeStyle = hi ? C.acc : C.faint; k.stroke();
txt(k, s, x + 62.5, 428, `800 20px ${EN}`, hi ? C.acc : C.ink, 'center'); bars(k, x + 22, 444, 81, 2);
});
k.restore();
header(k, 0, y > 250 ? 1 : -1);
const tb = clamp((y - 60) / 40);
if (tb > 0) { k.globalAlpha = tb; k.fillStyle = C.ink; k.beginPath(); k.arc(478, 140, 15, 0, 7); k.fill(); k.strokeStyle = '#fff'; k.lineWidth = 2.4; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath(); k.moveTo(472, 143); k.lineTo(478, 136.5); k.lineTo(484, 143); k.stroke(); k.globalAlpha = 1; }
sbar(k, y / TO * 0.7, 0.36);
click(k, cx, cy, u, [0.9, 3.1]);
});
};
CELLS[21] = (k, w, h, u) => {
frame(k);
const WORDS = ['WEB DESIGN', 'BRANDING', 'MOTION', 'UI/UX'], F = `800 30px ${EN}`, GAPW = 64;
view(k, () => {
bars(k, 34, 20, 180, 1, C.ink, 10); bars(k, 34, 38, 300, 1);
k.fillStyle = C.ink; k.fillRect(0, 58, VW, 58);
k.font = F; k.letterSpacing = '1px'; const ws = WORDS.map(s => k.measureText(s).width); k.letterSpacing = '0px';
const unit = ws.reduce((a, b) => a + b + GAPW, 0);
let x = -mod(u / CYC, 1) * unit;
for (let rep = 0; x < VW; rep++) WORDS.forEach((s, i) => {
txt(k, s, x, 88, F, '#fff', 'left', 'middle', '1px');
k.fillStyle = C.acc; k.beginPath(); k.arc(x + ws[i] + GAPW / 2, 88, 6, 0, 7); k.fill();
x += ws[i] + GAPW;
});
for (let i = 0; i < 3; i++) { k.fillStyle = C.soft; rr(k, 34 + i * 152, 130, 136, 30, 6); k.fill(); bars(k, 46 + i * 152, 142, 90, 1, C.faint); }
});
};
CELLS[22] = (k, w, h, u) => {
frame(k);
const a = 2 * Math.PI * u / CYC;
const BLOBS = [[C.acc, 150, 60, 230, 70, 30, 0], ['#FFB08F', 380, 40, 210, 60, 40, 2.1], [C.blue, 330, 150, 240, 80, 30, 4.2], ['#9DB6FB', 90, 170, 200, 50, 35, 1.0]];
view(k, () => {
k.fillStyle = '#FFF1EB'; k.fillRect(0, 0, VW, VH);
for (const [col, x0, y0, r, ax, ay, ph] of BLOBS) {
const x = x0 + ax * Math.cos(a + ph), y = y0 + ay * Math.sin(a + ph);
const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
k.globalAlpha = 0.85; k.fillStyle = g; k.fillRect(0, 0, VW, VH); k.globalAlpha = 1;
}
txt(k, 'Hello, Future.', 40, 82, `800 34px ${EN}`, '#fff', 'left', 'alphabetic', '1px');
bars(k, 40, 100, 200, 2, 'rgba(255,255,255,.8)', 6, 12, 0.6);
btn(k, 40, 128, 104, 26, '开始使用', '#fff', C.ink);
});
};
CELLS[23] = (k, w, h, u) => {
frame(k);
const bob = (T, A, ph) => -A * Math.sin(2 * Math.PI * u / T + ph);
const y1 = bob(2.4, 8, 0), y2 = bob(1.6, 6, 1.2), y3 = bob(2.4, 6, 2.4);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
txt(k, '用 App，', 34, 62, `800 24px ${JP}`, C.ink); txt(k, '更轻松。', 34, 94, `800 24px ${JP}`, C.ink);
bars(k, 34, 108, 170, 2); btn(k, 34, 134, 112, 24, '下载');
const sh = 1 + y1 / 40;
k.fillStyle = `rgba(28,35,51,${0.16 * sh})`; k.beginPath(); k.ellipse(352, 160, 54 * sh, 6 * sh, 0, 0, 7); k.fill();
k.save(); k.translate(0, y1);
k.fillStyle = C.ink; rr(k, 306, 18, 92, 132, 16); k.fill(); k.fillStyle = '#fff'; rr(k, 312, 24, 80, 120, 11); k.fill();
pic(k, 318, 32, 68, 52, 0, 6); bars(k, 318, 92, 68, 3, C.faint, 5, 10);
k.restore();
k.save(); k.translate(0, y2); k.shadowColor = 'rgba(28,35,51,.18)'; k.shadowBlur = 10; k.shadowOffsetY = 4;
k.fillStyle = C.acc; k.beginPath(); k.arc(268, 54, 20, 0, 7); k.fill(); k.shadowColor = 'transparent';
k.fillStyle = '#fff'; k.beginPath(); k.moveTo(268, 62); k.bezierCurveTo(254, 53, 260, 41, 268, 48); k.bezierCurveTo(276, 41, 282, 53, 268, 62); k.fill(); k.restore();
k.save(); k.translate(0, y3); k.shadowColor = 'rgba(28,35,51,.16)'; k.shadowBlur = 10; k.shadowOffsetY = 4;
k.fillStyle = '#fff'; rr(k, 410, 92, 76, 30, 15); k.fill(); k.shadowColor = 'transparent';
txt(k, '★ 4.8', 448, 108, `800 13px ${EN}`, C.acc, 'center', 'middle'); k.restore();
});
};
const PRESS_L = [[0.8, 1.15]], PRESS_R = [[2.2, 2.55], [3.05, 3.4]];
const PRESS_AMT = (u, list) => {
for (const [d, r] of list) {
if (u >= d && u < r) return eOut(P(u, d, d + 0.1));
if (u >= r && u < r + 0.25) return 1 - eOut(P(u, r, r + 0.25));
}
return 0;
};
CELLS[24] = (k, w, h, u) => {
frame(k);
const BW = 170, BH = 50, BY = 46, LX = 70, RX = 271;
const [cx, cy] = path([[0, 255, 150], [0.6, 160, 74], [1.4, 160, 74], [2.0, 360, 74], [3.6, 360, 74], [4.2, 255, 150], [4.8, 255, 150]], u);
const pl = PRESS_AMT(u, PRESS_L), pr = PRESS_AMT(u, PRESS_R);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
const button = (x, p) => {
const s = 1 - 0.03 * p;
k.save(); k.translate(x + BW / 2, BY + BH / 2); k.scale(s, s);
k.shadowColor = 'rgba(255,90,44,.38)'; k.shadowBlur = lerp(14, 4, p); k.shadowOffsetY = lerp(6, 2, p);
k.fillStyle = C.acc; rr(k, -BW / 2, -BH / 2, BW, BH, BH / 2); k.fill(); k.shadowColor = 'transparent';
txt(k, '立即购买', 0, 1, `800 16px ${JP}`, '#fff', 'center', 'middle');
k.restore();
};
button(LX, 0); button(RX, pr);
txt(k, '无反馈', LX + BW / 2, 124, `700 13px ${JP}`, C.sub, 'center', 'middle');
txt(k, '按下缩小', RX + BW / 2, 124, `700 13px ${JP}`, C.acc, 'center', 'middle');
txt(k, 'scale 1.00', LX + BW / 2, 143, `600 11px ${EN}`, C.sub, 'center', 'middle');
txt(k, `scale ${(1 - 0.03 * pr).toFixed(2)}`, RX + BW / 2, 143, `600 11px ${EN}`, C.acc, 'center', 'middle');
k.fillStyle = C.faint; k.fillRect(VW / 2 - 0.5, 40, 1, 110);
cursor(k, cx, cy, Math.max(pl, pr));
});
};
const HOLD_NEED = 1.2, HOLD_DOWN = [[0.7, 1.4], [2.0, 3.2]], HOLD_DONE = 3.2, HOLD_RESET = 4.3;
const HOLD_PROG = u => {
const [a, b] = HOLD_DOWN;
if (u < a[0]) return 0;
if (u < a[1]) return (u - a[0]) / HOLD_NEED;
if (u < b[0]) return (a[1] - a[0]) / HOLD_NEED * (1 - eOut(P(u, a[1], a[1] + 0.35)));
if (u < b[1]) return (u - b[0]) / HOLD_NEED;
if (u < HOLD_RESET) return 1;
return 1 - eIO(P(u, HOLD_RESET, HOLD_RESET + 0.4));
};
CELLS[25] = (k, w, h, u) => {
frame(k, 'example.com/files');
const B = { x: 145, y: 96, w: 220, h: 46 };
const prog = clamp(HOLD_PROG(u)), done = u >= HOLD_DONE && u < HOLD_RESET;
const gone = u < HOLD_RESET ? eOut(P(u, HOLD_DONE, HOLD_DONE + 0.35)) : 1 - eOut(P(u, HOLD_RESET, HOLD_RESET + 0.4));
let press = 0; for (const [d, r] of HOLD_DOWN) if (u >= d && u < r) press = eOut(P(u, d, d + 0.08));
const [cx, cy] = path([[0, 420, 150], [0.55, 262, 122], [3.6, 262, 122], [4.3, 420, 150], [4.8, 420, 150]], u);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
if (gone < 1) {
k.save(); k.globalAlpha = 1 - gone; k.translate(VW / 2, 47); k.scale(1, 1 - 0.4 * gone); k.translate(-VW / 2, -47);
k.fillStyle = '#fff'; rr(k, 105, 20, 300, 54, 8); k.fill();
pic(k, 113, 28, 56, 38, 2, 5);
txt(k, '季度报告.pdf', 182, 42, `800 13px ${JP}`, C.ink); bars(k, 182, 54, 120, 1);
k.restore();
}
if (gone > 0.5) txt(k, '文件已删除', VW / 2, 47, `700 12px ${JP}`, C.sub, 'center', 'middle');
const label = done ? '已删除' : '按住删除';
k.fillStyle = C.accL; rr(k, B.x, B.y, B.w, B.h, B.h / 2); k.fill();
txt(k, label, B.x + B.w / 2, B.y + B.h / 2 + 1, `800 15px ${JP}`, C.acc, 'center', 'middle');
if (prog > 0) {
k.save(); rr(k, B.x, B.y, B.w, B.h, B.h / 2); k.clip();
k.beginPath(); k.rect(B.x, B.y, B.w * prog, B.h); k.clip();
k.fillStyle = C.acc; k.fillRect(B.x, B.y, B.w, B.h);
txt(k, label, B.x + B.w / 2, B.y + B.h / 2 + 1, `800 15px ${JP}`, '#fff', 'center', 'middle');
k.restore();
}
const cancel = u >= 1.4 && u < 1.95;
txt(k, done ? '已执行' : cancel ? '未按满，已取消' : '按住 1.2 秒确认', VW / 2, 156, `600 11px ${JP}`, done ? C.acc : C.sub, 'center', 'middle');
cursor(k, cx, cy, press);
});
};
const SHARED_A = [36, 69, 56, 32, 5], SHARED_B = [24, 14, 250, 140, 10];
CELLS[26] = (k, w, h, u) => {
frame(k, u >= 1.1 && u < 3.4 ? 'example.com/photos/02' : 'example.com/photos');
const q = eIO(P(u, 0.8, 1.4)) * (1 - eIO(P(u, 3.1, 3.7)));
const la = u < 2 ? 1 - eOut(P(u, 0.8, 1.05)) : eOut(P(u, 3.45, 3.75));
const da = eOut(P(u, 1.25, 1.55)) * (1 - eOut(P(u, 3.05, 3.2)));
const [cx, cy] = path([[0, 420, 150], [0.6, 200, 85], [1.6, 200, 85], [2.8, 322, 24], [3.3, 322, 24], [4.4, 420, 150], [4.8, 420, 150]], u);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
if (la > 0) {
k.save(); k.globalAlpha = la;
const NAMES = ['海边清晨', '山间日落', '夜色湖面'];
for (let i = 0; i < 3; i++) {
const top = 14 + i * 50;
k.fillStyle = '#fff'; rr(k, 30, top, 451, 42, 8); k.fill();
if (i !== 1) pic(k, 36, top + 5, 56, 32, i === 0 ? 0 : 2, 5);
txt(k, NAMES[i], 106, top + 19, `800 13px ${JP}`, C.ink); bars(k, 106, top + 26, [160, 130, 180][i], 1);
txt(k, '›', 462, top + 22, `700 18px ${EN}`, C.sub, 'center', 'middle');
}
k.restore();
}
if (da > 0) {
k.save(); k.globalAlpha = da;
txt(k, '← 返回', 300, 24, `700 12px ${JP}`, C.sub, 'left', 'middle');
txt(k, '山间日落', 300, 66, `800 22px ${JP}`, C.ink);
bars(k, 300, 82, 180, 3);
k.fillStyle = C.accL; rr(k, 300, 124, 64, 20, 10); k.fill(); txt(k, '风景', 332, 134.5, `700 11px ${JP}`, C.acc, 'center', 'middle');
k.restore();
}
const R = SHARED_A.map((a, i) => lerp(a, SHARED_B[i], q));
if (q > 0.001) { k.save(); k.shadowColor = `rgba(28,35,51,${0.22 * Math.sin(Math.PI * clamp(q))})`; k.shadowBlur = 16; k.shadowOffsetY = 6; k.fillStyle = '#fff'; rr(k, R[0], R[1], R[2], R[3], R[4]); k.fill(); k.restore(); }
pic(k, R[0], R[1], R[2], R[3], 1, R[4]);
click(k, cx, cy, u, [0.7, 3.0]);
});
};
const DIRT_TR = [[0.65, 0, 1], [1.65, 1, 2], [2.75, 2, 1], [3.75, 1, 0]], DIRT_DUR = 0.5;
const DIRT_PAGES = [['欢迎使用', 0], ['选择套餐', 1], ['完成设置', 2]];
CELLS[27] = (k, w, h, u) => {
let cur = 0, nxt = -1, q = 0;
for (const [t0, a, b] of DIRT_TR) if (u >= t0) { if (u < t0 + DIRT_DUR) { cur = a; nxt = b; q = eIO(P(u, t0, t0 + DIRT_DUR)); } else { cur = b; nxt = -1; } }
const idx = nxt >= 0 ? nxt : cur;
frame(k, `example.com/setup/${idx + 1}`);
const [cx, cy] = path([[0, 330, 110], [0.5, 441, 145], [1.7, 441, 145], [2.45, 70, 145], [3.9, 70, 145], [4.6, 330, 110], [4.8, 330, 110]], u);
view(k, () => {
const page = (i, x) => {
k.save(); k.translate(x, 0);
k.fillStyle = '#fff'; k.fillRect(0, 0, VW, 124);
pic(k, 34, 14, 190, 100, DIRT_PAGES[i][1], 8);
txt(k, `步骤 ${i + 1} / 3`, 250, 38, `700 12px ${JP}`, C.acc);
txt(k, DIRT_PAGES[i][0], 250, 68, `800 22px ${JP}`, C.ink);
bars(k, 250, 84, 200, 3);
k.restore();
};
k.save(); k.beginPath(); k.rect(0, 0, VW, 124); k.clip();
if (nxt >= 0) { const dir = nxt > cur ? 1 : -1; page(cur, -dir * VW * q); page(nxt, dir * VW * (1 - q)); }
else page(cur, 0);
k.restore();
k.fillStyle = C.soft; k.fillRect(0, 124, VW, VH - 124); k.fillStyle = C.rule; k.fillRect(0, 124, VW, 1);
btn(k, 24, 132, 92, 26, '← 返回', idx === 0 ? C.faint : C.ink, '#fff', 12);
btn(k, 395, 132, 92, 26, '下一页 →', idx === 2 ? C.faint : C.acc, '#fff', 12);
for (let i = 0; i < 3; i++) { k.fillStyle = i === idx ? C.acc : C.faint; rr(k, VW / 2 - 26 + i * 20 - (i === idx ? 4 : 0), 142, i === idx ? 20 : 12, 6, 3); k.fill(); }
click(k, cx, cy, u, [0.6, 1.6, 2.7, 3.7]);
});
};
const LAYOUT_CW = 110, LAYOUT_CH = 66, LAYOUT_GX = 122, LAYOUT_GY = 78, LAYOUT_X0 = 17.5, LAYOUT_Y0 = 16;
const LAYOUT_SLOT = i => [LAYOUT_X0 + (i % 4) * LAYOUT_GX, LAYOUT_Y0 + Math.floor(i / 4) * LAYOUT_GY];
CELLS[28] = (k, w, h, u) => {
frame(k, 'example.com/board');
const mv = eIO(P(u, 1.25, 1.75)) * (1 - eIO(P(u, 3.5, 4.0)));
const vis = u < 3.9 ? 1 - eOut(P(u, 1.05, 1.25)) : eOut(P(u, 3.95, 4.25));
const toast = eOut(P(u, 1.3, 1.5)) * (1 - eOut(P(u, 3.4, 3.6)));
const [cx, cy] = path([[0, 330, 120], [0.8, 240, 27], [1.15, 240, 27], [1.9, 330, 118], [2.6, 330, 118], [3.1, 302, 147], [3.6, 302, 147], [4.4, 330, 120], [4.8, 330, 120]], u);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
const card = (x, y, i) => {
k.save(); k.shadowColor = 'rgba(28,35,51,.10)'; k.shadowBlur = 6; k.shadowOffsetY = 2;
k.fillStyle = '#fff'; rr(k, x, y, LAYOUT_CW, LAYOUT_CH, 8); k.fill(); k.restore();
pic(k, x + 6, y + 6, LAYOUT_CW - 12, 36, i % 3, 5);
bars(k, x + 8, y + 50, [70, 52, 80, 60][i % 4], 1, C.ink, 6);
};
for (let i = 0; i < 8; i++) {
if (i === 1) continue;
const [ax, ay] = LAYOUT_SLOT(i), [bx, by] = LAYOUT_SLOT(i > 1 ? i - 1 : i);
card(lerp(ax, bx, mv), lerp(ay, by, mv), i);
}
if (vis > 0) {
const [x, y] = LAYOUT_SLOT(1), s = 0.85 + 0.15 * vis;
k.save(); k.globalAlpha = vis; k.translate(x + LAYOUT_CW / 2, y + LAYOUT_CH / 2); k.scale(s, s); k.translate(-x - LAYOUT_CW / 2, -y - LAYOUT_CH / 2);
card(x, y, 1);
const hov = cx > x && cx < x + LAYOUT_CW && cy > y && cy < y + LAYOUT_CH && u < 1.3;
if (hov) { k.fillStyle = C.ink; k.beginPath(); k.arc(x + LAYOUT_CW - 10, y + 10, 8, 0, 7); k.fill(); txt(k, '×', x + LAYOUT_CW - 10, y + 10.5, `700 12px ${EN}`, '#fff', 'center', 'middle'); }
k.restore();
}
if (toast > 0) {
k.save(); k.globalAlpha = toast; k.translate(0, 8 * (1 - toast));
k.fillStyle = C.ink; rr(k, 180, 134, 150, 26, 13); k.fill();
txt(k, '已删除 1 项', 196, 147.5, `600 11px ${JP}`, '#fff', 'left', 'middle');
txt(k, '撤销', 302, 147.5, `800 11px ${JP}`, C.acc, 'center', 'middle');
k.restore();
}
click(k, cx, cy, u, [1.0, 3.35]);
});
};
const RGB_BW = 200, RGB_BH = 52;
CELLS[29] = (k, w, h, u) => {
frame(k);
const [cx, cy] = path([[0, 430, 150], [0.6, 300, 94], [3.8, 300, 94], [4.4, 430, 150], [4.8, 430, 150]], u);
const glow = eOut(P(u, 0.55, 0.8)) * (1 - eOut(P(u, 3.8, 4.05)));
const ang = Math.PI * 2 * (u / CYC + 2 * eIOs(P(u, 0.7, 3.8))) - Math.PI / 2;
view(k, () => {
k.fillStyle = '#151A26'; k.fillRect(0, 0, VW, VH);
const bx = (VW - RGB_BW) / 2, by = (VH - RGB_BH) / 2;
const g = k.createConicGradient(ang, VW / 2, VH / 2);
[[0, C.acc], [0.33, C.blue], [0.66, '#B57CFF'], [1, C.acc]].forEach(([o, c]) => g.addColorStop(o, c));
if (glow > 0) { k.save(); k.globalAlpha = glow; k.shadowColor = 'rgba(181,124,255,.9)'; k.shadowBlur = 26; k.fillStyle = g; rr(k, bx - 3, by - 3, RGB_BW + 6, RGB_BH + 6, (RGB_BH + 6) / 2); k.fill(); k.restore(); }
k.fillStyle = g; rr(k, bx - 3, by - 3, RGB_BW + 6, RGB_BH + 6, (RGB_BH + 6) / 2); k.fill();
k.fillStyle = '#1C2333'; rr(k, bx, by, RGB_BW, RGB_BH, RGB_BH / 2); k.fill();
txt(k, '开始使用', VW / 2, VH / 2 + 1, `700 16px ${JP}`, '#fff', 'center', 'middle', '1px');
cursor(k, cx, cy, 0);
});
};
const JELLY_KEYS = [[0, 1, 1], [0.12, 1.18, 0.82], [0.27, 0.85, 1.15], [0.42, 1.05, 0.95], [0.6, 1, 1]];
const JELLY_AT = (d) => {
if (d <= 0 || d >= 0.6) return [1, 1];
for (let i = 1; i < JELLY_KEYS.length; i++) if (d < JELLY_KEYS[i][0]) { const a = JELLY_KEYS[i - 1], b = JELLY_KEYS[i], f = eIO((d - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
return [1, 1];
};
CELLS[30] = (k, w, h, u) => {
frame(k, 'example.com/shop');
const [cx, cy] = path([[0, 430, 150], [0.7, 262, 88], [3.4, 262, 88], [4.2, 430, 150], [4.8, 430, 150]], u);
let sx = 1, sy = 1;
for (const tc of [1.0, 2.8]) { const [a, b] = JELLY_AT(u - tc); sx *= a; sy *= b; }
const n = (u >= 1.0 ? 1 : 0) + (u >= 2.8 ? 1 : 0);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.translate(VW / 2, VH / 2); k.scale(sx, sy);
k.save(); k.shadowColor = 'rgba(255,90,44,.35)'; k.shadowBlur = 14; k.shadowOffsetY = 5; k.fillStyle = C.acc; rr(k, -80, -25, 160, 50, 25); k.fill(); k.restore();
txt(k, '加入购物车', 0, 1, `800 15px ${JP}`, '#fff', 'center', 'middle');
k.restore();
txt(k, n ? `已加入 ${n} 件` : '点一下试试', VW / 2, VH / 2 + 50, `600 11px ${JP}`, n ? C.acc : C.sub, 'center', 'middle');
click(k, cx, cy, u, [1.0, 2.8]);
});
};
const DEAL_N = 5, DEAL_W = 60, DEAL_H = 84, DEAL_R = 132;
const DEAL_BACK = x => { const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
CELLS[31] = (k, w, h, u) => {
frame(k, 'example.com/cards');
const [cx, cy] = path([[0, 430, 150], [0.4, 62, 136], [3.4, 62, 136], [4.2, 430, 150], [4.8, 430, 150]], u);
const out = u >= 0.5 && u < 3.1;
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
btn(k, 24, 122, 76, 28, out ? '收牌' : '发牌', out ? C.ink : C.acc, '#fff', 12);
const px = VW / 2 + 30, pyBase = 64 + DEAL_R;
for (let i = 0; i < DEAL_N; i++) {
const pin = P(u, 0.6 + i * 0.12, 1.15 + i * 0.12);
const pout = eIO(P(u, 3.2 + (DEAL_N - 1 - i) * 0.1, 3.55 + (DEAL_N - 1 - i) * 0.1));
const q = pin * (1 - pout);
if (q <= 0) continue;
const a = (-24 + 12 * i) * Math.PI / 180 * (u < 3.2 ? DEAL_BACK(pin) : 1 - pout);
const py = pyBase + 150 * (1 - (u < 3.2 ? eOut(pin) : 1 - pout));
k.save(); k.translate(px, py); k.rotate(a); k.translate(-DEAL_W / 2, -DEAL_R - DEAL_H / 2);
k.shadowColor = 'rgba(28,35,51,.18)'; k.shadowBlur = 8; k.shadowOffsetY = 3;
k.fillStyle = '#fff'; rr(k, 0, 0, DEAL_W, DEAL_H, 7); k.fill(); k.shadowColor = 'transparent';
pic(k, 5, 5, DEAL_W - 10, 46, i, 5);
bars(k, 7, 58, 40, 2, C.faint, 5, 9);
k.restore();
}
click(k, cx, cy, u, [0.5, 3.1]);
});
};
const PSTACK_SLOT = [[0, 0, -3], [7, 4, 4], [-6, 7, -7], [4, 10, 6]];
const PSTACK_CLICKS = [0.6, 1.5, 2.4, 3.3], PSTACK_DUR = 0.75;
CELLS[32] = (k, w, h, u) => {
frame(k, 'example.com/memories');
const [cx, cy] = path([[0, 430, 150], [0.45, 205, 70], [3.5, 205, 70], [4.2, 430, 150], [4.8, 430, 150]], u);
let n = 0, p = -1;
for (const tc of PSTACK_CLICKS) if (u >= tc + 0.05) { if (u < tc + 0.05 + PSTACK_DUR) p = (u - tc - 0.05) / PSTACK_DUR; else n++; }
const ox = 190, oy = 84;
const pola = (card, x, y, deg) => {
k.save(); k.translate(ox + x, oy + y); k.rotate(deg * Math.PI / 180);
k.shadowColor = 'rgba(28,35,51,.2)'; k.shadowBlur = 10; k.shadowOffsetY = 3;
k.fillStyle = '#fff'; k.fillRect(-48, -56, 96, 112); k.shadowColor = 'transparent';
pic(k, -42, -50, 84, 80, card, 2);
bars(k, -38, 38, 50, 1, C.faint, 5);
txt(k, `0${card + 1}`, 34, 42, `700 9px ${EN}`, C.sub, 'right', 'middle');
k.restore();
};
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
txt(k, '旅行回忆', 330, 70, `800 20px ${JP}`, C.ink); bars(k, 330, 86, 140, 2);
const draws = [];
for (let j = 3; j >= 0; j--) {
const card = (j + n) % 4;
if (p < 0) { draws.push([card, ...PSTACK_SLOT[j]]); continue; }
if (j === 0) continue;
const f = eIO(clamp(p / 0.9)), A = PSTACK_SLOT[j], B = PSTACK_SLOT[j - 1];
draws.push([card, lerp(A[0], B[0], f), lerp(A[1], B[1], f), lerp(A[2], B[2], f)]);
}
if (p >= 0) {
const top = n % 4, S0 = PSTACK_SLOT[0], S3 = PSTACK_SLOT[3];
if (p < 0.48) { const f = eOut(p / 0.48); draws.push([top, S0[0] + 170 * f, S0[1], S0[2] + 10 * f]); }
else { const f = eIO((p - 0.48) / 0.52); draws.unshift([top, lerp(S0[0] + 170, S3[0], f), S3[1], lerp(S0[2] + 10, S3[2], f)]); }
}
draws.forEach(d => pola(...d));
click(k, cx, cy, u, PSTACK_CLICKS);
});
};
const SLICE_N = 6, SLICE_X = 40, SLICE_Y = 20, SLICE_W = 431, SLICE_H = 128;
CELLS[33] = (k, w, h, u) => {
frame(k, 'example.com/gallery');
const art = (v) => {
if (v === 0) {
k.fillStyle = C.blueL; k.fillRect(SLICE_X, SLICE_Y, SLICE_W, SLICE_H);
k.fillStyle = C.blue; k.beginPath(); k.arc(SLICE_X + 120, SLICE_Y + 64, 40, 0, 7); k.fill();
k.fillStyle = C.acc; k.beginPath(); k.moveTo(SLICE_X + 230, SLICE_Y + 104); k.lineTo(SLICE_X + 290, SLICE_Y + 24); k.lineTo(SLICE_X + 350, SLICE_Y + 104); k.closePath(); k.fill();
txt(k, '01', SLICE_X + 16, SLICE_Y + 22, `800 13px ${EN}`, C.blue);
} else {
k.fillStyle = C.accL; k.fillRect(SLICE_X, SLICE_Y, SLICE_W, SLICE_H);
k.fillStyle = C.ink; rr(k, SLICE_X + 90, SLICE_Y + 28, 72, 72, 10); k.fill();
k.fillStyle = C.acc; k.save(); k.translate(SLICE_X + 270, SLICE_Y + 64); k.rotate(Math.PI / 4); k.fillRect(-32, -32, 64, 64); k.restore();
k.strokeStyle = C.blue; k.lineWidth = 8; k.beginPath(); k.arc(SLICE_X + 360, SLICE_Y + 64, 26, 0, 7); k.stroke();
txt(k, '02', SLICE_X + 16, SLICE_Y + 22, `800 13px ${EN}`, C.acc);
}
};
const t0 = u < 2.55 ? 0.9 : 3.3, top = u < 2.55 ? 0 : 1;
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.beginPath(); k.rect(SLICE_X, SLICE_Y, SLICE_W, SLICE_H); k.clip();
art(1 - top);
const sw = SLICE_W / SLICE_N;
for (let i = 0; i < SLICE_N; i++) {
const q = eIO(P(u, t0 + i * 0.08, t0 + i * 0.08 + 0.5));
if (q >= 1) continue;
k.save(); k.beginPath(); k.rect(SLICE_X + i * sw, SLICE_Y, sw + 0.5, SLICE_H); k.clip();
k.translate(0, (i % 2 ? 1 : -1) * 148 * q); art(top); k.restore();
}
k.restore();
bars(k, SLICE_X, SLICE_Y + SLICE_H + 8, 180, 1);
});
};
const WX_W = 110, WX_H = 128, WX_GAP = 14;
CELLS[34] = (k, w, h, u) => {
frame(k, 'example.com/weather');
const x0 = (VW - (WX_W * 4 + WX_GAP * 3)) / 2, y0 = 18;
const cloud = (x, y, s, col) => {
k.fillStyle = col; k.beginPath();
k.arc(x - 14 * s, y + 4 * s, 12 * s, 0, 7); k.arc(x + 2 * s, y - 6 * s, 16 * s, 0, 7); k.arc(x + 18 * s, y + 4 * s, 11 * s, 0, 7); k.fill();
rr(k, x - 26 * s, y + 2 * s, 55 * s, 14 * s, 7 * s); k.fill();
};
const flash = [1.2, 1.5, 3.6].reduce((a, tc) => Math.max(a, u >= tc && u < tc + 0.12 ? 1 - (u - tc) / 0.12 : 0), 0);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
['晴', '多云', '小雨', '雷暴'].forEach((lab, i) => {
const x = x0 + i * (WX_W + WX_GAP), mx = x + WX_W / 2, my = y0 + 50;
k.fillStyle = '#fff'; rr(k, x, y0, WX_W, WX_H, 12); k.fill();
if (i === 3 && flash > 0) { k.fillStyle = `rgba(255,229,219,${flash})`; rr(k, x, y0, WX_W, WX_H, 12); k.fill(); }
txt(k, lab, mx, y0 + 108, `700 12px ${JP}`, C.ink, 'center', 'middle');
if (i === 0) {
const a = u / CYC * Math.PI * 2;
k.save(); k.translate(mx, my); k.rotate(a); k.strokeStyle = C.acc; k.lineWidth = 3; k.lineCap = 'round';
for (let r = 0; r < 12; r++) { k.rotate(Math.PI / 6); k.beginPath(); k.moveTo(0, -22); k.lineTo(0, -30); k.stroke(); }
k.restore(); k.fillStyle = C.acc; k.beginPath(); k.arc(mx, my, 16, 0, 7); k.fill(); k.lineCap = 'butt';
} else if (i === 1) {
k.fillStyle = '#FFB199'; k.beginPath(); k.arc(mx + 14, my - 12, 13, 0, 7); k.fill();
cloud(mx + 6 * Math.sin(u / CYC * Math.PI * 4) - 4, my + 4, 1, C.blueL);
} else if (i === 2) {
k.strokeStyle = C.blue; k.lineWidth = 2.5; k.lineCap = 'round';
[-14, 0, 14].forEach((dx, j) => {
const q = mod(u - j * 0.27, 0.8) / 0.8;
k.globalAlpha = Math.min(1, q / 0.15, (1 - q) / 0.2);
k.beginPath(); k.moveTo(mx + dx, my + 6 + 30 * q); k.lineTo(mx + dx - 2, my + 13 + 30 * q); k.stroke();
});
k.globalAlpha = 1; k.lineCap = 'butt';
cloud(mx, my - 4, 1, '#A9B4CC');
} else {
cloud(mx, my - 4, 1, '#5C6680');
k.fillStyle = flash > 0 ? '#FFC93C' : '#E7C35A'; k.globalAlpha = 0.35 + 0.65 * flash;
k.beginPath(); k.moveTo(mx + 2, my + 6); k.lineTo(mx - 8, my + 24); k.lineTo(mx, my + 24); k.lineTo(mx - 5, my + 38); k.lineTo(mx + 10, my + 18); k.lineTo(mx + 2, my + 18); k.closePath(); k.fill();
k.globalAlpha = 1;
}
});
});
};
const ICON_X = [120, 210, 300, 390], ICON_Y = 76, ICON_S = 64;
const ICON_BACK = x => { const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
CELLS[35] = (k, w, h, u) => {
frame(k, 'example.com/app');
const cur = t => path([[0, 255, 150], [0.35, 124, 80], [1.05, 124, 80], [1.3, 214, 80], [2.0, 214, 80], [2.25, 304, 80], [2.95, 304, 80], [3.2, 394, 80], [3.9, 394, 80], [4.25, 255, 150], [4.8, 255, 150]], t);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
ICON_X.forEach((x, i) => {
const on = t => { const [a, b] = cur(t); return Math.abs(a - x) < ICON_S / 2 && Math.abs(b - ICON_Y) < ICON_S / 2; };
const q = trans(on, u, 0.2), fa = flipAt(on, u), d = on(u) && fa !== null ? u - fa : -1;
const bg = mixHex('#FFFFFF', C.accL, q), col = mixHex(C.ink, C.acc, q);
k.fillStyle = bg; rr(k, x - ICON_S / 2, ICON_Y - ICON_S / 2, ICON_S, ICON_S, 14); k.fill();
txt(k, ['通知', '收藏', '设置', '邮件'][i], x, ICON_Y + 50, `600 11px ${JP}`, C.sub, 'center', 'middle');
k.save(); k.translate(x, ICON_Y); k.strokeStyle = col; k.fillStyle = col; k.lineWidth = 2.4; k.lineJoin = 'round'; k.lineCap = 'round';
if (i === 0) {
const a = d >= 0 && d < 0.7 ? 18 * Math.sin(2 * Math.PI * d / 0.3) * (1 - d / 0.7) : 0;
k.translate(0, -15); k.rotate(a * Math.PI / 180); k.translate(0, 15);
k.beginPath(); k.moveTo(-13, 8); k.lineTo(-11, 5); k.lineTo(-11, -3); k.arc(0, -3, 11, Math.PI, 0); k.lineTo(11, 5); k.lineTo(13, 8); k.closePath(); k.stroke();
k.beginPath(); k.arc(0, 12, 3, 0, 7); k.fill();
k.beginPath(); k.moveTo(0, -14); k.lineTo(0, -17); k.stroke();
} else if (i === 1) {
const s = d >= 0 && d < 0.35 ? 1 + 0.25 * Math.sin(Math.PI * d / 0.35) : 1;
k.scale(s, s);
k.beginPath(); k.moveTo(0, 12); k.bezierCurveTo(-20, 0, -12, -16, 0, -6); k.bezierCurveTo(12, -16, 20, 0, 0, 12); k.closePath();
k.globalAlpha = q; k.fill(); k.globalAlpha = 1; k.stroke();
} else if (i === 2) {
k.rotate(90 * trans(on, u, 0.5, ICON_BACK) * Math.PI / 180);
k.lineWidth = 5; k.lineCap = 'butt';
for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4; k.beginPath(); k.moveTo(Math.cos(b) * 10, Math.sin(b) * 10); k.lineTo(Math.cos(b) * 16, Math.sin(b) * 16); k.stroke(); }
k.beginPath(); k.arc(0, 0, 11, 0, 7); k.fill();
k.fillStyle = bg; k.beginPath(); k.arc(0, 0, 5, 0, 7); k.fill();
} else {
const f = trans(on, u, 0.35);
k.fillStyle = '#fff'; k.fillRect(-10, -6 - 10 * f, 20, 14); k.lineWidth = 1.6; k.strokeRect(-10, -6 - 10 * f, 20, 14);
k.lineWidth = 2.4; k.fillStyle = bg; rr(k, -16, -10, 32, 22, 3); k.fill(); k.stroke();
k.beginPath(); k.moveTo(-16, -10); k.lineTo(0, -10 + 12 * (1 - 2 * f)); k.lineTo(16, -10); k.stroke();
}
k.restore();
});
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const FOCUS_W = 100, FOCUS_H = 120, FOCUS_GAP = 16;
CELLS[36] = (k, w, h, u) => {
frame(k, 'example.com/plans');
const x0 = (VW - (FOCUS_W * 4 + FOCUS_GAP * 3)) / 2, y0 = 26, rowW = FOCUS_W * 4 + FOCUS_GAP * 3;
const cur = t => path([[0, 255, 162], [0.5, 84, 90], [1.4, 84, 90], [1.7, 200, 90], [2.6, 200, 90], [2.9, 432, 90], [3.8, 432, 90], [4.3, 255, 162], [4.8, 255, 162]], t);
const inRow = t => { const [a, b] = cur(t); return a > x0 && a < x0 + rowW && b > y0 && b < y0 + FOCUS_H; };
const row = trans(inRow, u, 0.45);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
for (let i = 0; i < 4; i++) {
const x = x0 + i * (FOCUS_W + FOCUS_GAP);
const on = t => { const [a, b] = cur(t); return a > x && a < x + FOCUS_W && b > y0 && b < y0 + FOCUS_H; };
const f = trans(on, u, 0.45), dim = clamp(row - f), s = 1 + 0.04 * f - 0.05 * dim;
k.save(); k.globalAlpha = 1 - 0.55 * dim;
k.translate(x + FOCUS_W / 2, y0 + FOCUS_H / 2 - 8 * f); k.scale(s, s); k.translate(-FOCUS_W / 2, -FOCUS_H / 2);
k.save(); k.shadowColor = `rgba(28,35,51,${0.08 + 0.16 * f})`; k.shadowBlur = 6 + 14 * f; k.shadowOffsetY = 2 + 8 * f;
k.fillStyle = '#fff'; rr(k, 0, 0, FOCUS_W, FOCUS_H, 10); k.fill(); k.restore();
pic(k, 6, 6, FOCUS_W - 12, 58, i, 6);
txt(k, ['入门', '标准', '专业', '团队'][i], 10, 82, `800 13px ${JP}`, C.ink); bars(k, 10, 92, 70, 2, C.faint, 5, 9);
if (dim > 0) { k.fillStyle = `rgba(200,204,212,${0.35 * dim})`; rr(k, 0, 0, FOCUS_W, FOCUS_H, 10); k.fill(); }
k.restore();
}
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const BENTO = { x: 20, y: 12, w: 471, h: 144, gap: 8 };
const BENTO_LAY = (fc, fr) => {
const cw = BENTO.w - BENTO.gap * 2, ch = BENTO.h - BENTO.gap, sc = fc[0] + fc[1] + fc[2], sr = fr[0] + fr[1];
const ws = fc.map(f => cw * f / sc), hs = fr.map(f => ch * f / sr);
return { ws, hs, xs: [BENTO.x, BENTO.x + ws[0] + BENTO.gap, BENTO.x + ws[0] + ws[1] + BENTO.gap * 2], ys: [BENTO.y, BENTO.y + hs[0] + BENTO.gap] };
};
const BENTO_PT = (c, r) => { const fc = [1, 1, 1], fr = [1, 1]; fc[c] = 2.4; fr[r] = 1.8; const L = BENTO_LAY(fc, fr); return [L.xs[c] + L.ws[c] / 2, L.ys[r] + L.hs[r] / 2]; };
const BENTO_TGT = t => { t = mod(t, CYC); return t >= 0.45 && t < 2.0 ? [0, 0] : t >= 2.0 && t < 3.6 ? [2, 1] : null; };
CELLS[37] = (k, w, h, u) => {
frame(k, 'example.com/dashboard');
const A = BENTO_PT(0, 0), B = BENTO_PT(2, 1);
const [cx, cy] = path([[0, 470, 162], [0.45, A[0], A[1]], [1.9, A[0], A[1]], [2.15, B[0], B[1]], [3.6, B[0], B[1]], [4.0, 470, 162], [4.8, 470, 162]], u);
const cq = [0, 1, 2].map(j => trans(t => { const g = BENTO_TGT(t); return !!g && g[0] === j; }, u, 0.55, eIO));
const rq = [0, 1].map(j => trans(t => { const g = BENTO_TGT(t); return !!g && g[1] === j; }, u, 0.55, eIO));
const L = BENTO_LAY(cq.map(q => 1 + 1.4 * q), rq.map(q => 1 + 0.8 * q));
const COLS = [C.blueL, C.accL, '#E6F4EC', '#EEE8FF', '#FFF3D6', C.skel], DOTS = [C.blue, C.acc, '#3FA56B', '#8A6BEA', '#E0A21C', C.sub];
view(k, () => {
k.fillStyle = '#fff'; k.fillRect(0, 0, VW, VH);
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
const i = r * 3 + c, x = L.xs[c], y = L.ys[r], cw = L.ws[c], ch = L.hs[r], e = cq[c] * rq[r];
k.fillStyle = COLS[i]; rr(k, x, y, cw, ch, 10); k.fill();
k.fillStyle = DOTS[i]; k.beginPath(); k.arc(x + cw - 18, y + 18, 7, 0, 7); k.fill();
txt(k, ['数据', '团队', '设计', '日程', '消息', '发布'][i], x + 12, y + ch - 14, `800 ${13 + 5 * e}px ${JP}`, C.ink);
}
cursor(k, cx, cy);
});
};
const ROLL_W = 220, ROLL_H = 56, ROLL_TXT = '查看作品';
CELLS[38] = (k, w, h, u) => {
frame(k, 'example.com/works');
const bx = (VW - ROLL_W) / 2, by = (VH - ROLL_H) / 2;
const cur = t => path([[0, 430, 150], [0.6, 250, 90], [3.4, 250, 90], [4.0, 430, 150], [4.8, 430, 150]], t);
const on = t => { const [a, b] = cur(t); return a > bx && a < bx + ROLL_W && b > by && b < by + ROLL_H; };
const q = trans(on, u, 0.55, eIO);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.fillStyle = mixHex('#FFFFFF', C.ink, q); rr(k, bx, by, ROLL_W, ROLL_H, ROLL_H / 2); k.fill();
k.strokeStyle = C.ink; k.lineWidth = 1.5; k.stroke();
const font = `800 17px ${JP}`, ty = by + ROLL_H / 2, LH = 26, tc = mixHex(C.ink, '#FFFFFF', q);
let x = bx + 30;
k.save(); k.beginPath(); k.rect(bx + 20, ty - LH / 2, 130, LH); k.clip();
[...ROLL_TXT].forEach((ch, i) => {
const p = trans(on, u - i * 0.035, 0.55, eIO);
txt(k, ch, x, ty + 1 - LH * p, font, tc, 'left', 'middle');
txt(k, ch, x, ty + 1 + LH * (1 - p), font, tc, 'left', 'middle');
k.font = font; x += k.measureText(ch).width;
});
k.restore();
const ax = bx + ROLL_W - 28;
k.fillStyle = mixHex(C.ink, C.acc, q); k.beginPath(); k.arc(ax, ty, 20, 0, 7); k.fill();
k.save(); k.translate(ax, ty); k.rotate(-Math.PI / 4 * q); k.strokeStyle = '#fff'; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(-7, 0); k.lineTo(7, 0); k.moveTo(2, -5); k.lineTo(7, 0); k.lineTo(2, 5); k.stroke(); k.restore();
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const DOCK_N = 7, DOCK_S = 40, DOCK_GAP = 10, DOCK_R = 110;
const DOCK_COL = [C.acc, C.blue, '#3FA56B', '#8A6BEA', '#E0A21C', '#1C2333', '#E5487A'];
CELLS[39] = (k, w, h, u) => {
frame(k, 'example.com/desktop');
const cur = t => path([[0, 256, 162], [0.5, 120, 104], [2.3, 400, 104], [3.8, 140, 104], [4.3, 256, 162], [4.8, 256, 162]], t);
const [cx, cy] = cur(u);
const m = trans(t => cur(t)[1] < 140, u, 0.2);
const s = [];
for (let i = 0; i < DOCK_N; i++) { const c0 = VW / 2 + (i - (DOCK_N - 1) / 2) * (DOCK_S + DOCK_GAP); s.push(1 + 0.9 * m * Math.max(0, 1 - Math.abs(cx - c0) / DOCK_R)); }
const tot = s.reduce((a, v) => a + v * DOCK_S, 0) + DOCK_GAP * (DOCK_N - 1), BOT = 132;
view(k, () => {
const g = k.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#C9D5FF'); g.addColorStop(1, '#FFE1D6'); k.fillStyle = g; k.fillRect(0, 0, VW, VH);
k.fillStyle = 'rgba(255,255,255,.55)'; rr(k, VW / 2 - tot / 2 - 10, BOT - DOCK_S - 10, tot + 20, DOCK_S + 20, 16); k.fill();
let x = VW / 2 - tot / 2;
for (let i = 0; i < DOCK_N; i++) {
const z = DOCK_S * s[i];
k.fillStyle = DOCK_COL[i]; rr(k, x, BOT - z, z, z, z * 0.24); k.fill();
k.fillStyle = 'rgba(255,255,255,.85)'; k.beginPath(); k.arc(x + z / 2, BOT - z / 2, z * 0.2, 0, 7); k.fill();
x += z + DOCK_GAP;
}
cursor(k, cx, cy);
});
};
const BDRAW_W = 180, BDRAW_H = 52;
CELLS[40] = (k, w, h, u) => {
frame(k, 'example.com/contact');
const bx = (VW - BDRAW_W) / 2, by = (VH - BDRAW_H) / 2;
const cur = t => path([[0, 430, 150], [0.6, 262, 88], [3.2, 262, 88], [3.8, 430, 150], [4.8, 430, 150]], t);
const on = t => { const [a, b] = cur(t); return a > bx && a < bx + BDRAW_W && b > by && b < by + BDRAW_H; };
const g = trans(on, u, 0.72, x => x), sg = [0, 1, 2, 3].map(j => clamp(g * 4 - j));
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.fillStyle = '#fff'; k.fillRect(bx, by, BDRAW_W, BDRAW_H);
k.strokeStyle = C.faint; k.lineWidth = 1; k.strokeRect(bx + 0.5, by + 0.5, BDRAW_W - 1, BDRAW_H - 1);
const L = bx + 1, R = bx + BDRAW_W - 1, T = by + 1, B = by + BDRAW_H - 1;
const seg = (x1, y1, x2, y2, f) => { if (f <= 0) return; k.beginPath(); k.moveTo(x1, y1); k.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); k.stroke(); };
k.strokeStyle = C.acc; k.lineWidth = 2; k.lineCap = 'square';
seg(L, T, R, T, sg[0]); seg(R, T, R, B, sg[1]); seg(R, B, L, B, sg[2]); seg(L, B, L, T, sg[3]);
k.lineCap = 'butt';
txt(k, '联系我们', VW / 2, VH / 2 + 1, `700 15px ${JP}`, mixHex(C.ink, C.acc, sg[3]), 'center', 'middle', '2px');
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const ISLIDE_W = 180, ISLIDE_H = 50;
CELLS[41] = (k, w, h, u) => {
frame(k, 'example.com/about');
const bx = (VW - ISLIDE_W) / 2, by = (VH - ISLIDE_H) / 2, my = by + ISLIDE_H / 2;
const cur = t => path([[0, 430, 150], [0.6, 250, 90], [3.4, 250, 90], [4.0, 430, 150], [4.8, 430, 150]], t);
const on = t => { const [a, b] = cur(t); return a > bx && a < bx + ISLIDE_W && b > by && b < by + ISLIDE_H; };
const q = trans(on, u, 0.4, eIO);
const arrow = (x, a) => {
if (a <= 0) return;
k.save(); k.globalAlpha = a; k.strokeStyle = '#fff'; k.lineWidth = 2.2; k.lineCap = 'round'; k.lineJoin = 'round';
k.beginPath(); k.moveTo(x - 7, my); k.lineTo(x + 7, my); k.moveTo(x + 2, my - 5); k.lineTo(x + 7, my); k.lineTo(x + 2, my + 5); k.stroke(); k.restore();
};
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.shadowColor = 'rgba(28,35,51,.25)'; k.shadowBlur = 12; k.shadowOffsetY = 4; k.fillStyle = C.ink; rr(k, bx, by, ISLIDE_W, ISLIDE_H, ISLIDE_H / 2); k.fill(); k.restore();
k.save(); rr(k, bx, by, ISLIDE_W, ISLIDE_H, ISLIDE_H / 2); k.clip();
txt(k, '了解更多', bx + 78 + 20 * q, my + 1, `700 15px ${JP}`, '#fff', 'center', 'middle');
arrow(bx + 140 + 40 * q, 1 - q);
arrow(bx - 16 + 46 * q, q);
k.restore();
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const EXPB_D = 52, EXPB_W = 140;
CELLS[42] = (k, w, h, u) => {
frame(k, 'example.com/projects');
const bx = (VW - EXPB_W) / 2, by = (VH - EXPB_D) / 2, ccx = bx + EXPB_D / 2, ccy = by + EXPB_D / 2;
const cur = t => path([[0, 110, 150], [0.6, ccx + 4, ccy + 4], [3.4, ccx + 4, ccy + 4], [4.0, 110, 150], [4.8, 110, 150]], t);
const on = t => { const [a, b] = cur(t); return Math.hypot(a - ccx, b - ccy) < EXPB_D / 2; };
const q = trans(on, u, 0.5, eIO), bw = lerp(EXPB_D, EXPB_W, q), ta = clamp((q - 0.5) / 0.5);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
k.save(); k.shadowColor = 'rgba(255,90,44,.35)'; k.shadowBlur = 14; k.shadowOffsetY = 5; k.fillStyle = C.acc; rr(k, bx, by, bw, EXPB_D, EXPB_D / 2); k.fill(); k.restore();
if (ta > 0) {
k.save(); rr(k, bx, by, bw, EXPB_D, EXPB_D / 2); k.clip();
k.globalAlpha = ta; txt(k, '新建项目', bx + EXPB_D - 4, ccy + 1, `700 15px ${JP}`, '#fff', 'left', 'middle');
k.restore();
}
k.save(); k.translate(ccx, ccy); k.rotate(Math.PI / 2 * q); k.strokeStyle = '#fff'; k.lineWidth = 3; k.lineCap = 'round';
k.beginPath(); k.moveTo(-9, 0); k.lineTo(9, 0); k.moveTo(0, -9); k.lineTo(0, 9); k.stroke(); k.restore();
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const DFILL_W = 200, DFILL_H = 52;
CELLS[43] = (k, w, h, u) => {
frame(k, 'example.com/contact');
const bx = (VW - DFILL_W) / 2, by = (VH - DFILL_H) / 2;
const cur = t => path([[0, 40, 150], [0.9, 250, 86], [3.0, 262, 84], [3.5, 320, 16], [4.2, 40, 16], [4.8, 40, 150]], t);
const on = t => { const [a, b] = cur(t); return a > bx && a < bx + DFILL_W && b > by && b < by + DFILL_H; };
const q = trans(on, u, 0.55, eIO), ft = flipAt(on, u);
const [ox, oy] = ft === null ? [bx, by] : cur(ft);
const R = Math.max(...[[bx, by], [bx + DFILL_W, by], [bx, by + DFILL_H], [bx + DFILL_W, by + DFILL_H]].map(([a, b]) => Math.hypot(a - ox, b - oy)));
view(k, () => {
k.fillStyle = '#151A26'; k.fillRect(0, 0, VW, VH);
if (q > 0) { k.save(); rr(k, bx, by, DFILL_W, DFILL_H, DFILL_H / 2); k.clip(); k.fillStyle = C.acc; k.beginPath(); k.arc(ox, oy, R * q, 0, 7); k.fill(); k.restore(); }
k.strokeStyle = C.acc; k.lineWidth = 2; rr(k, bx, by, DFILL_W, DFILL_H, DFILL_H / 2); k.stroke();
txt(k, '立即联系', VW / 2, VH / 2 + 1, `700 16px ${JP}`, mixHex(C.acc, '#FFFFFF', q), 'center', 'middle', '2px');
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const XPAN = { x: 20, y: 14, w: 471, h: 136, gap: 6, n: 5 };
const XPAN_LAY = fl => {
const tot = fl.reduce((a, b) => a + b, 0), aw = XPAN.w - XPAN.gap * (XPAN.n - 1);
let x = XPAN.x;
return fl.map(f => { const r = [x, aw * f / tot]; x += r[1] + XPAN.gap; return r; });
};
const XPAN_PT = i => { const fl = Array(XPAN.n).fill(1); fl[i] = 4; const [x, pw] = XPAN_LAY(fl)[i]; return [x + pw / 2, XPAN.y + XPAN.h / 2]; };
const XPAN_TGT = t => { t = mod(t, CYC); return t >= 0.35 && t < 1.75 ? 1 : t >= 1.75 && t < 3.6 ? 3 : -1; };
CELLS[44] = (k, w, h, u) => {
frame(k, 'example.com/explore');
const A = XPAN_PT(1), B = XPAN_PT(3);
const [cx, cy] = path([[0, 256, 162], [0.35, A[0], A[1]], [1.6, A[0], A[1]], [1.9, B[0], B[1]], [3.5, B[0], B[1]], [3.9, 256, 162], [4.8, 256, 162]], u);
const q = Array.from({ length: XPAN.n }, (_, i) => trans(t => XPAN_TGT(t) === i, u, 0.6));
const lay = XPAN_LAY(q.map(v => 1 + 3 * v));
view(k, () => {
k.fillStyle = '#fff'; k.fillRect(0, 0, VW, VH);
lay.forEach(([x, pw], i) => {
k.save(); rr(k, x, XPAN.y, pw, XPAN.h, 10); k.clip();
pic(k, x + pw / 2 - 130, XPAN.y, 260, XPAN.h, i, 0);
const ta = clamp((q[i] - 0.6) / 0.4);
if (ta > 0) {
k.globalAlpha = ta; k.fillStyle = 'rgba(28,35,51,.35)'; k.fillRect(x, XPAN.y + XPAN.h - 34, pw, 34);
txt(k, ['山野', '海岸', '城市', '森林', '星空'][i], x + 12, XPAN.y + XPAN.h - 12, `800 15px ${JP}`, '#fff');
}
k.restore();
});
cursor(k, cx, cy);
});
};
const SAT_W = 104, SAT_H = 118, SAT_GAP = 16;
CELLS[45] = (k, w, h, u) => {
frame(k, 'example.com/team');
const x0 = (VW - (SAT_W * 4 + SAT_GAP * 3)) / 2, y0 = 22, x3 = x0 + 2 * (SAT_W + SAT_GAP) + 56;
const cur = t => path([[0, 255, 160], [0.5, x0 + 56, 80], [1.7, x0 + 56, 80], [2.1, x3, 80], [3.4, x3, 80], [3.9, 255, 160], [4.8, 255, 160]], t);
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
for (let i = 0; i < 4; i++) {
const x = x0 + i * (SAT_W + SAT_GAP);
const on = t => { const [a, b] = cur(t); return a > x && a < x + SAT_W && b > y0 && b < y0 + SAT_H; };
const q = trans(on, u, 0.6), d = 1 - q;
pic(k, x, y0, SAT_W, SAT_H, i, 10, 1 + 0.05 * q);
k.save(); rr(k, x, y0, SAT_W, SAT_H, 10); k.clip();
if (d > 0) {
k.globalCompositeOperation = 'saturation'; k.globalAlpha = 0.9 * d; k.fillStyle = '#808080'; k.fillRect(x, y0, SAT_W, SAT_H);
k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.fillStyle = `rgba(0,0,0,${0.2 * d})`; k.fillRect(x, y0, SAT_W, SAT_H);
}
if (q > 0) {
k.globalAlpha = q; k.fillStyle = 'rgba(255,255,255,.92)'; rr(k, x + 8, y0 + SAT_H - 30 + 10 * d, SAT_W - 16, 22, 11); k.fill();
txt(k, ['设计', '开发', '产品', '运营'][i], x + SAT_W / 2, y0 + SAT_H - 19 + 10 * d, `700 11px ${JP}`, C.ink, 'center', 'middle');
}
k.restore();
}
const [cx, cy] = cur(u); cursor(k, cx, cy);
});
};
const CLK_R = 70, CLK_STEP = 0.4;
const CLK_BACK = x => { const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
CELLS[46] = (k, w, h, u) => {
frame(k, 'example.com/clock');
const n = Math.floor(u / CLK_STEP), f = clamp((u - n * CLK_STEP) / 0.15);
const sa = (n + CLK_BACK(f)) * Math.PI / 6;
view(k, () => {
k.fillStyle = C.soft; k.fillRect(0, 0, VW, VH);
const ox = VW / 2, oy = VH / 2;
k.save(); k.shadowColor = 'rgba(28,35,51,.16)'; k.shadowBlur = 14; k.shadowOffsetY = 4; k.fillStyle = '#fff'; k.beginPath(); k.arc(ox, oy, CLK_R, 0, 7); k.fill(); k.restore();
k.strokeStyle = C.ink; k.lineWidth = 3; k.beginPath(); k.arc(ox, oy, CLK_R, 0, 7); k.stroke();
for (let i = 0; i < 60; i++) {
const a = i * Math.PI / 30, big = i % 5 === 0, r0 = CLK_R - (big ? 13 : 8);
k.strokeStyle = big ? C.ink : C.sub; k.lineWidth = big ? 2.4 : 1;
k.beginPath(); k.moveTo(ox + Math.sin(a) * r0, oy - Math.cos(a) * r0); k.lineTo(ox + Math.sin(a) * (CLK_R - 5), oy - Math.cos(a) * (CLK_R - 5)); k.stroke();
}
const hand = (a, len, tail, lw, col) => {
k.strokeStyle = col; k.lineWidth = lw; k.lineCap = 'round';
k.beginPath(); k.moveTo(ox - Math.sin(a) * tail, oy + Math.cos(a) * tail); k.lineTo(ox + Math.sin(a) * len, oy - Math.cos(a) * len); k.stroke();
};
hand((10 + 10 / 60) * Math.PI / 6, 36, 6, 5, C.ink);
hand(10 * Math.PI / 30, 52, 8, 3.5, C.ink);
hand(sa, 58, 14, 1.8, C.acc);
k.lineCap = 'butt';
k.fillStyle = C.acc; k.beginPath(); k.arc(ox, oy, 4.5, 0, 7); k.fill();
});
};
const ANTS_DASH = [6, 5], ANTS_STEP = 0.48;
CELLS[47] = (k, w, h, u) => {
frame(k, 'example.com/editor');
const s = steps([[0.4, 0], [2.0, 1], [2.8, 1], [4.4, 0]], u);
const bw = lerp(200, 280, s), bh = lerp(90, 120, s), x = VW / 2 - bw / 2, y = 72 - bh / 2;
view(k, () => {
k.fillStyle = '#F7F8FA'; k.fillRect(0, 0, VW, VH);
k.fillStyle = C.faint; for (let gx = 12; gx < VW; gx += 20) for (let gy = 12; gy < VH; gy += 20) k.fillRect(gx, gy, 2, 2);
k.fillStyle = C.blueL; k.fillRect(x, y, bw, bh);
k.fillStyle = C.acc; k.beginPath(); k.arc(x + 30, y + bh / 2, 14, 0, 7); k.fill();
txt(k, '设计工具', x + 54, y + bh / 2 + 1, `800 16px ${JP}`, C.ink, 'left', 'middle');
k.lineWidth = 1.5; k.strokeStyle = '#fff'; k.strokeRect(x, y, bw, bh);
k.strokeStyle = C.blue; k.setLineDash(ANTS_DASH); k.lineDashOffset = -11 * (mod(u, ANTS_STEP) / ANTS_STEP); k.strokeRect(x, y, bw, bh);
k.setLineDash([]); k.lineDashOffset = 0;
[[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]].forEach(([a, b]) => { k.fillStyle = '#fff'; k.fillRect(a - 4, b - 4, 8, 8); k.strokeStyle = C.blue; k.strokeRect(a - 4, b - 4, 8, 8); });
const lab = `${Math.round(bw)} × ${Math.round(bh)}`;
k.font = `700 11px ${EN}`; const lw = k.measureText(lab).width + 16;
k.fillStyle = C.blue; rr(k, VW / 2 - lw / 2, y + bh + 10, lw, 18, 4); k.fill();
txt(k, lab, VW / 2, y + bh + 19.5, `700 11px ${EN}`, '#fff', 'center', 'middle');
});
};
return { width: 539, height: 208, cycle: 4.8, cells: CELLS, fonts: [] };
});
