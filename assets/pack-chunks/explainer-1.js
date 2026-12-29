MotionPrompt.chunk("explainer", function () {
const CW = 539, CH = 208;
const CYC = 6.4;
const SHOW = 5.4;
const TAU = Math.PI * 2;
const SANS = "'PingFang SC', 'Noto Sans CJK SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
const SERIF = "'Songti SC', 'Noto Serif CJK SC', 'STSong', 'SimSun', serif";
const KAI = "'Kaiti SC', 'STKaiti', 'KaiTi', 'Noto Serif CJK SC', serif";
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
function polyLen(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
function polyCut(pts, len) {
const out = [pts[0]]; let s = 0;
for (let i = 1; i < pts.length; i++) {
const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0);
if (s + d >= len) { const t = d ? (len - s) / d : 0; out.push([mix(x0, x1, t), mix(y0, y1, t)]); return out; }
out.push(pts[i]); s += d;
}
return out;
}
function polyAt(pts, len) { const c = polyCut(pts, len); return c[c.length - 1]; }
function strokePts(k, pts) { k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); }
function strokeProg(k, pts, prog) { if (prog > 0) strokePts(k, prog >= 1 ? pts : polyCut(pts, polyLen(pts) * prog)); }
function circlePts(cx, cy, r, n = 48, a0 = -Math.PI / 2) { const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * TAU; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
const CELLS = [];
const JN_BG = '#FBF8F1', JN_DOT = '#D6CFC0', JN_INK = '#2B2B2B', JN_BLUE = '#2D5BD8';
const JN_GRID = 12;
const JN_TAPES = [[24, 10, 96, -6, '#F7B6C8', '#FCD9E3', 0.2], [436, 182, 90, 8, '#A8DCC9', '#D3EFE4', 0.35], [446, 8, 72, 14, '#F9E08B', '#FCEFC2', 0.5]];
const JN_TITLE = { text: '本周计划', x: 40, y: 50, t: [0.6, 1.3] };
const JN_HL = [0.9, 1.4];
const JN_ITEMS = [['周一 背 30 个单词', 1.5], ['周三 跑步 5 公里', 1.8], ['周五 交读书报告', 2.1]];
const JN_ITEM_Y0 = 96, JN_ITEM_DY = 32, JN_WRITE = 0.3;
const JN_TICKS = [2.6, 3.0, 3.4], JN_TICK = 0.25;
const JN_NOTE = { x: 392, y: 64, w: 108, h: 88, t: 3.9, text: ['别忘了', '喝水！'] };
const JN_STAR = [4.4, 4.9];
CELLS[21] = (k, w, h, u) => {
k.fillStyle = JN_BG; k.fillRect(0, 0, CW, CH);
k.fillStyle = JN_DOT; for (let y = JN_GRID / 2; y < CH; y += JN_GRID) for (let x = JN_GRID / 2; x < CW; x += JN_GRID) k.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
const fade = 1 - seg(u, SHOW + 0.2, CYC);
if (fade <= 0) return;
k.globalAlpha = fade;
JN_TAPES.forEach(([x, y, len, deg, c1, c2, at]) => {
const p = out3(seg(u, at, at + 0.3)); if (p <= 0) return;
k.save(); k.translate(x, y); k.rotate(deg * Math.PI / 180);
k.beginPath(); k.rect(0, 0, len * p, 16); k.clip();
k.fillStyle = c2; k.fillRect(0, 0, len, 16);
k.strokeStyle = c1; k.lineWidth = 4; for (let s = -16; s < len; s += 9) { k.beginPath(); k.moveTo(s, 16); k.lineTo(s + 16, 0); k.stroke(); }
k.restore();
});
k.font = `700 28px ${KAI}`; const tw = k.measureText(JN_TITLE.text).width;
const hp = inOut3(seg(u, JN_HL[0], JN_HL[1]));
if (hp > 0) { k.save(); k.translate(JN_TITLE.x - 4, JN_TITLE.y - 2); k.transform(1, 0, -0.2, 1, 0, 0); k.fillStyle = 'rgba(255,226,70,0.6)'; k.fillRect(0, 0, (tw + 10) * hp, 14); k.restore(); }
const write = (text, x, y, font, color, p) => {
if (p <= 0) return;
k.font = font; const ww = k.measureText(text).width;
k.save(); k.beginPath(); k.rect(x - 2, y - 30, (ww + 4) * p, 50); k.clip();
k.fillStyle = color; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillText(text, x, y); k.restore();
};
write(JN_TITLE.text, JN_TITLE.x, JN_TITLE.y + 6, `700 28px ${KAI}`, JN_INK, seg(u, JN_TITLE.t[0], JN_TITLE.t[1]));
JN_ITEMS.forEach(([text, at], i) => {
const y = JN_ITEM_Y0 + i * JN_ITEM_DY;
if (u >= at) { k.strokeStyle = JN_INK; k.lineWidth = 1.5; k.strokeRect(44, y - 13, 13, 13); }
write(text, 66, y, `700 17px ${KAI}`, JN_INK, seg(u, at, at + JN_WRITE));
k.strokeStyle = JN_BLUE; k.lineWidth = 2.5; k.lineCap = 'round'; k.lineJoin = 'round';
strokeProg(k, [[45, y - 8], [50, y - 1], [62, y - 18]], seg(u, JN_TICKS[i], JN_TICKS[i] + JN_TICK));
});
const np = seg(u, JN_NOTE.t, JN_NOTE.t + 0.25), lift = inOut3(seg(u, SHOW, SHOW + 0.4));
if (np > 0 && lift < 1) {
const { x, y, w: nw, h: nh } = JN_NOTE, s = mix(1.3, 1, backOut(np));
k.save(); k.globalAlpha = fade * (1 - lift);
k.translate(x + nw / 2, y + nh / 2 - lift * 40); k.rotate(0.07 + lift * 0.3); k.scale(s, s);
k.fillStyle = 'rgba(0,0,0,0.15)'; k.fillRect(-nw / 2 + 3, -nh / 2 + 5, nw, nh);
k.fillStyle = '#FFE873'; k.fillRect(-nw / 2, -nh / 2, nw, nh);
k.fillStyle = 'rgba(247,182,200,0.8)'; k.fillRect(-20, -nh / 2 - 6, 40, 12);
k.fillStyle = JN_INK; k.font = `700 19px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle';
JN_NOTE.text.forEach((s2, i) => k.fillText(s2, 0, -12 + i * 26));
k.restore(); k.globalAlpha = fade;
}
const star = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 15; star.push([300 + Math.cos(a) * r, 46 + Math.sin(a) * r]); }
k.strokeStyle = '#F2A900'; k.lineWidth = 2.5; strokeProg(k, star, seg(u, JN_STAR[0], JN_STAR[1]));
k.globalAlpha = 1;
};
const SK_BG = '#FBF8F2', SK_INK = '#23201C', SK_PENCIL = '#B4AC9C', SK_RED = '#D7392B';
const SK_REST = [560, 230];
const skEllipse = (cx, cy, rx, ry, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * TAU; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
const skWave = (x, y0, y1) => { const o = []; for (let i = 0; i <= 16; i++) { const t = i / 16; o.push([x + Math.sin(t * TAU) * 5, mix(y0, y1, t)]); } return o; };
const skArc = (cx, cy, r, a0, a1, n = 20) => { const o = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
const SK_PATHS = [skEllipse(230, 166, 84, 12), [[180, 74], [189, 152], [271, 152], [280, 74]], skEllipse(230, 74, 50, 8), skArc(286, 108, 19, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2), skWave(214, 58, 22), skWave(246, 58, 28)];
const SK_BODY = [[181, 78], [189, 152], [271, 152], [279, 78]];
const SK_FILL = (() => { const o = []; for (let x = 184, i = 0; x <= 278; x += 7, i++) o.push([x, i % 2 ? 150 : 80]); return o; })();
const SK_SIGN = { text: '画一杯咖啡 · 阿青', x: 348, y: 186 };
const SK_PEN = { t0: 0.25, dt: 0.23, dur: 0.17 }, SK_INKT = { t0: 1.7, dt: 0.28, dur: 0.24 };
const SK_STROKES = (() => {
const o = [], n = SK_PATHS.length;
SK_PATHS.forEach((pts, i) => o.push({ kind: 'pencil', pts, i, t0: SK_PEN.t0 + i * SK_PEN.dt, t1: SK_PEN.t0 + i * SK_PEN.dt + SK_PEN.dur }));
SK_PATHS.forEach((pts, i) => o.push({ kind: 'ink', pts, i, t0: SK_INKT.t0 + i * SK_INKT.dt, t1: SK_INKT.t0 + i * SK_INKT.dt + SK_INKT.dur }));
o.push({ kind: 'fill', pts: SK_FILL, t0: 3.4, t1: 4.3 });
o.push({ kind: 'sign', pts: [[SK_SIGN.x, SK_SIGN.y], [SK_SIGN.x + 150, SK_SIGN.y]], t0: 4.5, t1: 5.0 });
return o;
})();
const SK_FLIP = [SHOW, SHOW + 0.8];
CELLS[22] = (k, w, h, u) => {
k.fillStyle = SK_BG; k.fillRect(0, 0, CW, CH);
if (u >= SK_FLIP[1]) return;
k.lineCap = 'round'; k.lineJoin = 'round';
SK_STROKES.forEach(s => {
const p = seg(u, s.t0, s.t1); if (p <= 0) return;
if (s.kind === 'pencil') {
k.strokeStyle = SK_PENCIL; k.lineWidth = 1; k.save(); k.translate((hash(s.i) - 0.5) * 3, (hash(s.i + 9) - 0.5) * 3); strokeProg(k, s.pts, p); k.restore();
} else if (s.kind === 'fill') {
k.save(); k.beginPath(); SK_BODY.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.clip();
k.strokeStyle = 'rgba(215,57,43,0.55)'; k.lineWidth = 11; strokeProg(k, s.pts, p); k.restore();
} else if (s.kind === 'sign') {
k.font = `700 13px ${KAI}`; const tw = k.measureText(SK_SIGN.text).width;
k.save(); k.beginPath(); k.rect(SK_SIGN.x - 2, SK_SIGN.y - 16, (tw + 4) * p, 24); k.clip();
k.fillStyle = SK_INK; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillText(SK_SIGN.text, SK_SIGN.x, SK_SIGN.y); k.restore();
}
});
SK_STROKES.forEach(s => { if (s.kind !== 'ink') return; k.strokeStyle = SK_INK; k.lineWidth = 2.4; strokeProg(k, s.pts, seg(u, s.t0, s.t1)); });
k.font = `700 13px ${KAI}`; const signW = k.measureText(SK_SIGN.text).width;
const sEnd = s => (s.kind === 'sign' ? [s.pts[0][0] + signW, s.pts[0][1]] : s.pts[s.pts.length - 1]);
const sAt = (s, p) => (s.kind === 'sign' ? [s.pts[0][0] + signW * p, s.pts[0][1]] : polyAt(s.pts, polyLen(s.pts) * p));
let tip = SK_REST, lift = 0, tool = SK_TOOL[SK_STROKES[0].kind], sc = 1;
const first = SK_STROKES[0], last = SK_STROKES[SK_STROKES.length - 1];
if (u < first.t0) { const e = inOut3(seg(u, first.t0 - 0.3, first.t0)); tip = [mix(SK_REST[0], first.pts[0][0], e), mix(SK_REST[1], first.pts[0][1], e)]; }
else if (u >= last.t1) { const e = inOut3(seg(u, last.t1, last.t1 + 0.4)); const a = sEnd(last); tip = [mix(a[0], SK_REST[0], e), mix(a[1], SK_REST[1], e)]; tool = SK_TOOL[last.kind]; lift = 6 * e; }
else for (let i = 0; i < SK_STROKES.length; i++) {
const s = SK_STROKES[i];
if (u <= s.t1) { tip = sAt(s, seg(u, s.t0, s.t1)); tool = SK_TOOL[s.kind]; break; }
const nx = SK_STROKES[i + 1];
if (u < nx.t0) {
const e = seg(u, s.t1, nx.t0), a = sEnd(s), b = nx.pts[0], swap = SK_TOOL[s.kind] !== SK_TOOL[nx.kind];
tip = [mix(a[0], b[0], e), mix(a[1], b[1], e)]; lift = Math.sin(Math.PI * e) * (swap ? 14 : 8);
tool = SK_TOOL[(e < 0.5 ? s : nx).kind]; if (swap) sc = out3(Math.abs(2 * e - 1));
break;
}
}
const fp = inOut3(seg(u, SK_FLIP[0], SK_FLIP[1]));
if (fp > 0) {
const ex = CW * (1 - fp);
const sg = k.createLinearGradient(ex - 18, 0, ex, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.18)');
k.fillStyle = sg; k.fillRect(ex - 18, 0, 18, CH);
k.fillStyle = SK_BG; k.fillRect(ex, 0, CW - ex, CH);
k.fillStyle = '#EDE6DA'; k.fillRect(ex, 0, 6, CH);
}
skTool(k, tip[0], tip[1] - lift, lift, tool, sc);
};
const SK_TILT = 0.5;
const SK_TOOL = { pencil: 'pencil', ink: 'pen', sign: 'pen', fill: 'marker' };
const SK_TOOL_SIL = { pencil: [3, 67], pen: [3.4, 64], marker: [5, 60] };
function skTool(k, x, y, lift, tool, sc) {
if (sc <= 0) return;
const [hw, len] = SK_TOOL_SIL[tool];
k.save(); k.translate(x + 2 + lift * 0.7, y + 2 + lift * 0.9); k.rotate(SK_TILT + 0.08); k.scale(sc, sc);
k.fillStyle = `rgba(70,50,30,${(0.10 - lift * 0.004).toFixed(3)})`;
k.beginPath(); k.moveTo(0, 0); k.lineTo(-hw, -10); k.lineTo(-hw, -len); k.lineTo(hw, -len); k.lineTo(hw, -10); k.closePath(); k.fill();
k.restore();
k.save(); k.translate(x, y); k.rotate(SK_TILT); k.scale(sc, sc);
if (tool === 'pencil') {
k.fillStyle = '#ECC995'; k.beginPath(); k.moveTo(0, 0); k.lineTo(-3, -10); k.lineTo(3, -10); k.closePath(); k.fill();
k.fillStyle = SK_INK; k.beginPath(); k.moveTo(0, 0); k.lineTo(-1.1, -3.6); k.lineTo(1.1, -3.6); k.closePath(); k.fill();
k.fillStyle = '#F2B630'; k.fillRect(-3, -56, 6, 46);
k.fillStyle = '#D9961C'; k.fillRect(1, -56, 2, 46);
k.fillStyle = '#F9D772'; k.fillRect(-2.2, -56, 0.9, 46);
k.fillStyle = '#B9B9B9'; k.fillRect(-3.2, -62, 6.4, 6); k.fillStyle = '#8E8E8E'; k.fillRect(-3.2, -60.5, 6.4, 0.8); k.fillRect(-3.2, -58.3, 6.4, 0.8);
k.fillStyle = '#EE8E8E'; k.beginPath(); k.moveTo(-3, -62); k.lineTo(-3, -65); k.quadraticCurveTo(0, -67.5, 3, -65); k.lineTo(3, -62); k.fill();
} else if (tool === 'pen') {
k.strokeStyle = '#6E6E6E'; k.lineWidth = 0.9; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, -4); k.stroke();
k.fillStyle = '#C9C9C9'; k.beginPath(); k.moveTo(-0.9, -4); k.lineTo(-3.2, -13); k.lineTo(3.2, -13); k.lineTo(0.9, -4); k.closePath(); k.fill();
k.fillStyle = '#9A9A9A'; k.beginPath(); k.moveTo(0.9, -4); k.lineTo(3.2, -13); k.lineTo(1.6, -13); k.closePath(); k.fill();
k.fillStyle = '#2A2826'; k.fillRect(-3.4, -60, 6.8, 47);
k.fillStyle = '#45423E'; k.fillRect(-2.4, -60, 1, 47);
k.fillStyle = '#F1EEE8'; k.fillRect(-3.4, -36, 6.8, 6); k.fillStyle = SK_INK; k.font = `700 4px ${MONO}`; k.textAlign = 'center'; k.textBaseline = 'middle';
k.save(); k.translate(0, -33); k.rotate(-Math.PI / 2); k.fillText('0.5', 0, 0.3); k.restore();
k.fillStyle = '#1A1917'; k.beginPath(); k.moveTo(-3.4, -60); k.lineTo(-3.4, -63); k.quadraticCurveTo(0, -65, 3.4, -63); k.lineTo(3.4, -60); k.fill();
k.fillStyle = '#8E8E8E'; k.fillRect(3.4, -58, 1.4, 16);
} else {
k.fillStyle = SK_RED; k.beginPath(); k.moveTo(-2.4, 0); k.lineTo(2.4, -2.5); k.lineTo(2.6, -7); k.lineTo(-2.6, -7); k.closePath(); k.fill();
k.fillStyle = '#D8D4CC'; k.beginPath(); k.moveTo(-2.6, -7); k.lineTo(-4.6, -13); k.lineTo(4.6, -13); k.lineTo(2.6, -7); k.closePath(); k.fill();
k.fillStyle = '#F7F5F0'; k.fillRect(-5, -54, 10, 41);
k.fillStyle = '#E2DED6'; k.fillRect(2, -54, 3, 41);
k.strokeStyle = '#BDB7AC'; k.lineWidth = 0.8; k.strokeRect(-5, -54, 10, 41);
k.fillStyle = SK_RED; k.fillRect(-5, -40, 10, 7);
k.fillStyle = '#B42A1F'; k.beginPath(); k.moveTo(-5, -54); k.lineTo(-5, -58); k.quadraticCurveTo(0, -61, 5, -58); k.lineTo(5, -54); k.fill();
}
k.restore();
}
const PA_INK = '28,24,20';
const PA_SEAL = '#B23A2E';
const PA_FAR = [[0, 120], [50, 86], [92, 104], [140, 62], [196, 98], [240, 80], [290, 112], [330, 128], [370, 150]];
const PA_MID = [[150, 150], [180, 132], [228, 104], [262, 118], [300, 92], [350, 122], [400, 110], [440, 134], [480, 150]];
const PA_BASE = 150;
const PA_ROCK = [[24, 208], [30, 168], [52, 146], [74, 154], [92, 140], [116, 160], [128, 208]];
const PA_T = { far: [0.2, 1.6], mid: [0.8, 2.0], rock: [2.0, 2.6], boat: [1.2, SHOW], title: 3.0, title_dt: 0.25, seal: 4.4 };
const PA_LAYERS = 12;
const PA_FOOT = 0.15;
const PA_TITLE = ['孤', '舟', '一', '叶', '远', '山', '青'];
CELLS[23] = (k, w, h, u) => {
const g = k.createRadialGradient(CW / 2, CH / 2, 20, CW / 2, CH / 2, CW * 0.6);
g.addColorStop(0, '#F4EDDC'); g.addColorStop(1, '#E2D6BC'); k.fillStyle = g; k.fillRect(0, 0, CW, CH);
k.strokeStyle = 'rgba(120,100,70,0.10)'; k.lineWidth = 0.6;
for (let i = 0; i < 120; i++) { const x = hash(i + 11) * CW, y = hash(i + 22) * CH, a = hash(i + 33) * TAU, l = 3 + hash(i + 44) * 7; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); k.stroke(); }
const fade = 1 - inOut3(seg(u, SHOW, CYC - 0.1));
if (fade <= 0) return;
const wash = (pts, base, p, alpha, spread) => {
if (p <= 0) return;
const top = Math.min(...pts.map(([, y]) => y)), a = alpha * p * fade / PA_LAYERS * 2;
const g = k.createLinearGradient(0, top, 0, base);
g.addColorStop(0, `rgba(${PA_INK},${a.toFixed(4)})`); g.addColorStop(1, `rgba(${PA_INK},${(a * PA_FOOT).toFixed(4)})`);
k.fillStyle = g;
for (let l = 0; l < PA_LAYERS; l++) {
const dy = l * spread * (1 + (1 - fade) * 2);
k.beginPath(); pts.forEach(([x, y], i) => { const yy = Math.min(base, y + dy); i ? k.lineTo(x, yy) : k.moveTo(x, yy); });
k.lineTo(pts[pts.length - 1][0], base); k.lineTo(pts[0][0], base); k.closePath(); k.fill();
}
};
wash(PA_FAR, PA_BASE, inOut3(seg(u, PA_T.far[0], PA_T.far[1])), 0.32, 1.5);
wash(PA_MID, PA_BASE, inOut3(seg(u, PA_T.mid[0], PA_T.mid[1])), 0.5, 1.2);
k.strokeStyle = `rgba(${PA_INK},${(0.18 * fade * seg(u, PA_T.mid[0], PA_T.mid[1])).toFixed(3)})`; k.lineWidth = 1;
[[150, 158, 60], [260, 166, 80], [200, 176, 50], [330, 172, 40]].forEach(([x, y, l]) => { k.beginPath(); k.moveTo(x, y); k.lineTo(x + l, y); k.stroke(); });
const rp = out3(seg(u, PA_T.rock[0], PA_T.rock[1]));
if (rp > 0) {
k.save(); k.beginPath(); k.rect(0, 0, 24 + 110 * rp, CH); k.clip();
k.fillStyle = `rgba(${PA_INK},${(0.88 * fade).toFixed(3)})`; k.beginPath(); PA_ROCK.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.fill();
k.strokeStyle = `rgba(244,237,220,${(0.5 * fade).toFixed(3)})`; k.lineWidth = 1.2;
[[[50, 160], [60, 190]], [[78, 162], [84, 196]], [[100, 158], [106, 184]]].forEach(p => strokePts(k, p));
k.restore();
}
const bp = seg(u, PA_T.boat[0], PA_T.boat[1]);
if (bp > 0) {
const bx = mix(140, 300, bp), by = 160, ba = Math.min(1, bp * 8) * fade;
k.fillStyle = `rgba(${PA_INK},${(0.85 * ba).toFixed(3)})`;
k.beginPath(); k.moveTo(bx - 16, by); k.quadraticCurveTo(bx, by + 6, bx + 16, by - 1); k.lineTo(bx - 16, by); k.fill();
k.fillRect(bx - 1, by - 12, 3, 11); k.beginPath(); k.arc(bx + 0.5, by - 14, 2.5, 0, TAU); k.fill();
k.strokeStyle = `rgba(${PA_INK},${(0.7 * ba).toFixed(3)})`; k.lineWidth = 1; k.beginPath(); k.moveTo(bx + 6, by - 18); k.lineTo(bx - 8, by + 6); k.stroke();
}
k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 20px ${SERIF}`;
PA_TITLE.forEach((c, i) => {
const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
const a = seg(u, PA_T.title + i * PA_T.title_dt, PA_T.title + i * PA_T.title_dt + 0.3) * fade;
if (a <= 0) return;
k.fillStyle = `rgba(${PA_INK},${(0.9 * a).toFixed(3)})`; k.fillText(c, 488 - col * 26, 34 + row * 26);
});
const sp = seg(u, PA_T.seal, PA_T.seal + 0.18);
if (sp > 0) {
const s = mix(1.4, 1, out3(sp));
k.save(); k.translate(462, 140); k.rotate(-0.05); k.scale(s, s); k.globalAlpha = fade * Math.min(1, sp * 2);
k.fillStyle = PA_SEAL; k.fillRect(-13, -13, 26, 26);
k.fillStyle = '#F4EDDC'; k.font = `900 10px ${SERIF}`; k.fillText('山', -5, -5); k.fillText('水', 5, -5); k.fillText('小', -5, 6); k.fillText('品', 5, 6);
k.restore(); k.globalAlpha = 1;
}
};
const GF_GOLD = '#E9B949', GF_RED = '#D93A26', GF_WALL = '#9A3324', GF_ROOF = '#2C2B45', GF_CREAM = '#FFF1D6';
const GF_LAMPS = 7, GF_LAMP_X0 = 150, GF_LAMP_DX = 40;
const GF_LAMP_ON = i => 0.5 + i * 0.25;
const GF_LAMP_OFF = i => SHOW + i * 0.07;
const GF_SWING = 4;
const GF_SKY_X = [64, 118, 420, 466, 508];
const GF_SKY_ON = i => 1.0 + i * 0.35, GF_SKY_DUR = 3.2;
const GF_SEAL = 2.5, GF_YEAR = [3.2, 3.9], GF_YEAR_TEXT = '1120 年';
const GF_FADE = [SHOW, SHOW + 0.5];
CELLS[24] = (k, w, h, u) => {
const g = k.createLinearGradient(0, 0, 0, CH);
g.addColorStop(0, '#24306A'); g.addColorStop(0.55, '#5A3F78'); g.addColorStop(1, '#D9774E');
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < 22; i++) { k.fillStyle = `rgba(255,240,210,${(0.3 + hash(i + 500) * 0.4).toFixed(2)})`; k.fillRect(hash(i + 510) * CW, hash(i + 520) * 70, 1.5, 1.5); }
const mh = k.createRadialGradient(478, 38, 4, 478, 38, 44); mh.addColorStop(0, 'rgba(255,236,190,0.45)'); mh.addColorStop(1, 'rgba(255,236,190,0)');
k.fillStyle = mh; k.fillRect(430, 0, 100, 90);
k.fillStyle = '#FBE9BE'; k.beginPath(); k.arc(478, 38, 15, 0, TAU); k.fill();
let lit = 0;
const lampOn = i => seg(u, GF_LAMP_ON(i), GF_LAMP_ON(i) + 0.15) * (1 - seg(u, GF_LAMP_OFF(i), GF_LAMP_OFF(i) + 0.1));
for (let i = 0; i < GF_LAMPS; i++) lit += lampOn(i) / GF_LAMPS;
k.fillStyle = '#3E2F5E';
k.beginPath(); k.moveTo(0, CH);
for (let x = 0; x <= CW; x += 28) { const y = 150 + hash(x + 7) * 14; k.lineTo(x, y + 6); k.lineTo(x + 6, y); k.lineTo(x + 22, y); k.lineTo(x + 28, y + 6); }
k.lineTo(CW, CH); k.closePath(); k.fill();
k.fillStyle = GF_WALL;
k.beginPath(); k.moveTo(170, 208); k.lineTo(180, 124); k.lineTo(360, 124); k.lineTo(370, 208); k.closePath(); k.fill();
k.strokeStyle = 'rgba(0,0,0,0.12)'; k.lineWidth = 1;
for (let y = 134; y < 208; y += 10) { k.beginPath(); k.moveTo(172, y + 0.5); k.lineTo(368, y + 0.5); k.stroke(); }
const ag = k.createLinearGradient(0, 140, 0, 208); ag.addColorStop(0, '#FFD98A'); ag.addColorStop(1, '#F0954A');
k.fillStyle = ag; k.beginPath(); k.moveTo(246, 208); k.lineTo(246, 154); k.quadraticCurveTo(270, 128, 294, 154); k.lineTo(294, 208); k.closePath(); k.fill();
k.fillStyle = '#6E2016'; k.fillRect(176, 118, 188, 7);
const hall = (x0, x1, y0, y1) => {
k.fillStyle = '#B8412C'; k.fillRect(x0, y0, x1 - x0, y1 - y0);
const n = Math.round((x1 - x0) / 16);
for (let i = 0; i < n; i++) {
const x = x0 + 4 + i * ((x1 - x0 - 8) / n);
k.fillStyle = `rgba(255,${Math.round(mix(170, 205, lit))},110,${(0.55 + 0.35 * lit).toFixed(3)})`; k.fillRect(x + 2, y0 + 5, (x1 - x0 - 8) / n - 5, y1 - y0 - 9);
k.fillStyle = '#7E2519'; k.fillRect(x, y0, 2, y1 - y0);
}
};
const roof = (cx, y, hw, hh) => {
k.beginPath(); k.moveTo(cx - hw - 14, y - 6); k.quadraticCurveTo(cx - hw, y, cx - hw + 10, y - hh * 0.4); k.lineTo(cx - hw * 0.6, y - hh);
k.lineTo(cx + hw * 0.6, y - hh); k.lineTo(cx + hw - 10, y - hh * 0.4); k.quadraticCurveTo(cx + hw, y, cx + hw + 14, y - 6); k.closePath();
k.fillStyle = GF_ROOF; k.fill(); k.strokeStyle = GF_GOLD; k.lineWidth = 1.3; k.stroke();
};
hall(206, 334, 94, 120); roof(270, 96, 84, 22);
hall(226, 314, 54, 78); roof(270, 56, 62, 20);
k.fillStyle = GF_GOLD; k.fillRect(266, 28, 8, 8);
if (lit > 0) {
const wg = k.createRadialGradient(270, 120, 10, 270, 120, 260); wg.addColorStop(0, `rgba(255,170,90,${(0.28 * lit).toFixed(3)})`); wg.addColorStop(1, 'rgba(255,170,90,0)');
k.fillStyle = wg; k.fillRect(0, 0, CW, CH);
}
for (let i = 0; i < GF_SKY_X.length; i++) {
const p = seg(u, GF_SKY_ON(i), GF_SKY_ON(i) + GF_SKY_DUR); if (p <= 0 || p >= 1) continue;
const x = GF_SKY_X[i] + Math.sin(p * TAU * 1.5 + i) * 6, y = mix(170, 14, p), s = mix(1, 0.6, p);
const a = Math.min(1, p * 6) * (1 - seg(p, 0.75, 1));
k.save(); k.translate(x, y); k.scale(s, s); k.globalAlpha = a;
const sg = k.createRadialGradient(0, 0, 1, 0, 0, 22); sg.addColorStop(0, 'rgba(255,200,110,0.55)'); sg.addColorStop(1, 'rgba(255,200,110,0)');
k.fillStyle = sg; k.fillRect(-22, -22, 44, 44);
k.fillStyle = '#FFC266'; k.beginPath(); k.moveTo(-6, -9); k.lineTo(6, -9); k.lineTo(4.5, 8); k.lineTo(-4.5, 8); k.closePath(); k.fill();
k.fillStyle = '#FFF1C8'; k.fillRect(-2, 3, 4, 4);
k.restore();
}
k.fillStyle = '#2E1A2E';
for (let i = 0; i < 30; i++) {
const x = i * 19 + hash(i + 70) * 8, r = 6 + hash(i + 80) * 3, y = 196 - hash(i + 90) * 8;
k.beginPath(); k.arc(x, y - r * 1.6, r * 0.7, 0, TAU); k.fill();
k.beginPath(); k.ellipse(x, y + 8, r * 1.4, r * 1.6, 0, Math.PI, TAU); k.fill(); k.fillRect(x - r * 1.4, y + 8, r * 2.8, 20);
}
for (let i = 0; i < 30; i += 6) {
const x = i * 19 + hash(i + 70) * 8 + 10, y = 186 - hash(i + 90) * 8, on = lampOn(i % GF_LAMPS);
k.fillStyle = `rgba(255,${Math.round(mix(120, 190, on))},90,${(0.5 + 0.5 * on).toFixed(3)})`; k.beginPath(); k.ellipse(x, y, 3.5, 4.5, 0, 0, TAU); k.fill();
k.fillStyle = '#2E1A2E';
}
k.strokeStyle = '#4A2A1C'; k.lineWidth = 1; k.beginPath(); k.moveTo(110, 96); k.quadraticCurveTo(CW / 2, 122, 430, 96); k.stroke();
for (let i = 0; i < GF_LAMPS; i++) {
const x = GF_LAMP_X0 + i * GF_LAMP_DX, t = (x - 110) / 320, y = 96 + 2 * (1 - t) * t * 26, on = lampOn(i);
const ang = Math.sin(TAU * (u / CYC) * GF_SWING + i * 1.3) * 0.12;
k.save(); k.translate(x, y); k.rotate(ang);
if (on > 0) {
const gl = k.createRadialGradient(0, 18, 2, 0, 18, 38); gl.addColorStop(0, `rgba(255,180,90,${(0.6 * on).toFixed(3)})`); gl.addColorStop(1, 'rgba(255,180,90,0)');
k.fillStyle = gl; k.fillRect(-38, -20, 76, 76);
}
k.strokeStyle = '#4A2A1C'; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 8); k.stroke();
k.fillStyle = `rgb(${Math.round(mix(122, 236, on))},${Math.round(mix(40, 72, on))},${Math.round(mix(32, 40, on))})`;
k.beginPath(); k.ellipse(0, 18, 9, 11, 0, 0, TAU); k.fill();
k.strokeStyle = `rgba(120,30,20,${(0.5).toFixed(2)})`; k.beginPath(); k.ellipse(0, 18, 4, 11, 0, 0, TAU); k.stroke();
k.fillStyle = GF_GOLD; k.fillRect(-5, 7, 10, 3); k.fillRect(-5, 27, 10, 3);
k.strokeStyle = GF_GOLD; k.lineWidth = 1.5; k.beginPath(); k.moveTo(0, 30); k.lineTo(0, 39); k.stroke(); k.lineWidth = 1;
k.restore();
}
const fade = 1 - seg(u, GF_FADE[0], GF_FADE[1]);
const sp = seg(u, GF_SEAL, GF_SEAL + 0.18);
if (sp > 0 && fade > 0) {
const s = mix(1.6, 1, out3(sp));
k.save(); k.translate(70, 50); k.rotate(-0.14); k.scale(s, s); k.globalAlpha = fade * Math.min(1, sp * 2);
k.fillStyle = GF_RED; k.fillRect(-30, -17, 60, 34);
k.strokeStyle = GF_CREAM; k.lineWidth = 1.5; k.strokeRect(-26, -13, 52, 26);
k.fillStyle = GF_CREAM; k.font = `900 20px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('灯会', 0, 1);
k.restore();
}
const yp = out3(seg(u, GF_YEAR[0], GF_YEAR[1]));
if (yp > 0 && fade > 0) {
k.save(); k.globalAlpha = fade * yp; k.fillStyle = GF_GOLD; k.font = `900 34px ${SERIF}`; k.textAlign = 'right'; k.textBaseline = 'middle';
k.shadowColor = 'rgba(60,20,40,0.7)'; k.shadowBlur = 8; k.fillText(GF_YEAR_TEXT, 520, 96 + (1 - yp) * 30);
k.restore();
}
};
const TV_BLUE = '#0B3A7A', TV_DEEP = '#06224A', TV_SKY = '#9FC2F0', TV_RED = '#E8202A';
const TV_PIP = [318, 30, 206, 92];
const TV_L3_Y = 134;
const TV_TICK = { y: 190, p: 560, loops: 2 };
const TV_TICK_ITEMS = [[0, '早高峰客流平稳'], [140, '今日气温 18–25℃'], [290, '城东新桥今晚封闭施工'], [450, '明日有小雨']];
const TV_T = { light: 0.3, logo: 0.2, live: 0.4, pip: 0.6, train: [1.0, 2.4], tick: 0.8, l1: 1.2, l2: 1.6, bk: [2.6, 2.9, 3.5, 3.8] };
const TV_OUT = { l2: SHOW, l1: SHOW + 0.12, pip: SHOW + 0.25, chrome: SHOW + 0.4 };
const tvIn = (u, a, d = 0.35) => out3(seg(u, a, a + d));
const tvOut = (u, a) => 1 - inOut3(seg(u, a, a + 0.35));
CELLS[25] = (k, w, h, u) => {
const g = k.createRadialGradient(170, 90, 10, 170, 90, 380);
g.addColorStop(0, '#1C5AA8'); g.addColorStop(0.55, TV_BLUE); g.addColorStop(1, TV_DEEP);
k.fillStyle = g; k.fillRect(0, 0, CW, CH);
const lit = seg(u, 0, TV_T.light) * tvOut(u, TV_OUT.chrome);
if (lit > 0) {
k.globalAlpha = lit;
k.fillStyle = 'rgba(159,194,240,0.07)';
[[60, 140], [210, 300], [380, 470]].forEach(([a, b]) => { k.beginPath(); k.moveTo(a, 0); k.lineTo(a + 40, 0); k.lineTo(b + 60, CH); k.lineTo(b - 30, CH); k.closePath(); k.fill(); });
k.strokeStyle = 'rgba(159,194,240,0.16)'; k.lineWidth = 1;
for (let i = 0; i < 5; i++) { const y = 150 + i * i * 3; k.beginPath(); k.moveTo(0, y); k.lineTo(CW, y); k.stroke(); }
const R = 44, gx = 150, gy = 76, ph = (u / CYC) * TAU;
k.strokeStyle = 'rgba(159,194,240,0.3)';
k.beginPath(); k.arc(gx, gy, R, 0, TAU); k.stroke();
[-0.5, 0, 0.5].forEach(t => { k.beginPath(); k.ellipse(gx, gy + t * R, R * Math.sqrt(1 - t * t), 5, 0, 0, TAU); k.stroke(); });
for (let i = 0; i < 4; i++) { const rx = Math.abs(Math.cos(ph + (i * Math.PI) / 4)) * R; k.beginPath(); k.ellipse(gx, gy, rx, R, 0, 0, TAU); k.stroke(); }
k.globalAlpha = 1;
}
const ps = backOut(seg(u, TV_T.pip, TV_T.pip + 0.35)) * tvOut(u, TV_OUT.pip);
if (ps > 0.01) {
const [x, y, pw, ph2] = TV_PIP;
k.save(); k.translate(x + pw / 2, y + ph2 / 2); k.scale(ps, ps); k.translate(-(x + pw / 2), -(y + ph2 / 2));
k.fillStyle = '#FFF'; k.fillRect(x - 2, y - 2, pw + 4, ph2 + 4);
k.save(); k.beginPath(); k.rect(x, y, pw, ph2); k.clip();
const sg = k.createLinearGradient(0, y, 0, y + ph2); sg.addColorStop(0, '#6E8CB0'); sg.addColorStop(1, '#C9D6E4');
k.fillStyle = sg; k.fillRect(x, y, pw, ph2);
k.fillStyle = '#3A4658'; for (let i = 0; i < 6; i++) k.fillRect(x + 8 + i * 36, y + 8, 3, 46);
k.fillStyle = '#8B95A3'; k.fillRect(x, y + 66, pw, ph2 - 66);
k.fillStyle = '#F2C230'; k.fillRect(x, y + 64, pw, 3);
const tx = mix(x + pw + 10, x + 24, out3(seg(u, TV_T.train[0], TV_T.train[1])));
k.fillStyle = '#E9EDF2'; k.beginPath(); k.moveTo(tx + 10, y + 26); k.lineTo(tx + 200, y + 26); k.lineTo(tx + 200, y + 62); k.lineTo(tx, y + 62); k.lineTo(tx, y + 38); k.closePath(); k.fill();
k.fillStyle = TV_BLUE; k.fillRect(tx, y + 52, 200, 4);
k.fillStyle = '#2B3A4E'; k.fillRect(tx + 6, y + 31, 14, 12); for (let i = 0; i < 5; i++) k.fillRect(tx + 30 + i * 34, y + 32, 24, 13);
k.restore();
k.fillStyle = TV_RED; k.fillRect(x, y, 34, 14); k.fillStyle = '#FFF'; k.font = `700 9px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('现场', x + 17, y + 7.5);
k.restore();
}
const chrome = tvOut(u, TV_OUT.chrome);
const la = tvIn(u, TV_T.logo) * chrome;
if (la > 0) {
k.globalAlpha = la; k.save(); k.translate(-20 * (1 - la), 0);
k.fillStyle = TV_RED; k.fillRect(14, 10, 22, 22); k.fillStyle = '#FFF'; k.font = `900 14px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('晨', 25, 21.5);
k.textAlign = 'left'; k.font = `800 13px ${SANS}`; k.fillText('晨光新闻', 42, 17); k.fillStyle = TV_SKY; k.font = `600 7px ${DISP}`; k.fillText('MORNING NEWS', 42, 28);
k.restore(); k.globalAlpha = 1;
}
const lv = tvIn(u, TV_T.live) * chrome;
if (lv > 0) {
k.globalAlpha = lv; k.textBaseline = 'middle';
k.fillStyle = TV_RED; k.fillRect(CW - 104, 10, 44, 15);
k.fillStyle = '#FFF'; if (Math.floor(u * 2) % 2 === 0) { k.beginPath(); k.arc(CW - 96, 17.5, 2.5, 0, TAU); k.fill(); }
k.font = `800 9px ${SANS}`; k.textAlign = 'left'; k.fillText('直播', CW - 89, 18);
k.font = `700 11px ${MONO}`; k.fillText('07:30', CW - 54, 18); k.globalAlpha = 1;
}
const bi = out3(seg(u, TV_T.bk[0], TV_T.bk[1])), bo = inOut3(seg(u, TV_T.bk[2], TV_T.bk[3]));
if (bi > 0 && bo < 1) {
const bx = -CW * (1 - bi) + CW * bo, by = 96;
k.fillStyle = '#FFF'; k.beginPath(); k.moveTo(bx - 10, by - 2); k.lineTo(bx + CW + 8, by - 2); k.lineTo(bx + CW, by + 28); k.lineTo(bx - 18, by + 28); k.closePath(); k.fill();
k.fillStyle = TV_RED; k.beginPath(); k.moveTo(bx - 6, by); k.lineTo(bx + CW + 4, by); k.lineTo(bx + CW - 2, by + 26); k.lineTo(bx - 12, by + 26); k.closePath(); k.fill();
k.fillStyle = '#FFF'; k.font = `900 14px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle';
k.fillText('突发', bx + 18, by + 13.5); k.font = `700 12px ${SANS}`; k.fillText('城东新桥今晚封闭施工', bx + 62, by + 13.5);
}
k.textBaseline = 'middle'; k.textAlign = 'left';
const p1 = tvIn(u, TV_T.l1) * tvOut(u, TV_OUT.l1), p2 = tvIn(u, TV_T.l2) * tvOut(u, TV_OUT.l2);
if (p1 > 0) {
const x = 14 - 380 * (1 - p1);
k.fillStyle = TV_RED; k.fillRect(x, TV_L3_Y, 46, 26); k.fillStyle = '#FFF'; k.font = `900 13px ${SANS}`; k.fillText('最新', x + 9, TV_L3_Y + 13.5);
k.fillStyle = '#FFF'; k.fillRect(x + 46, TV_L3_Y, 300, 26); k.fillStyle = TV_DEEP; k.font = `900 16px ${SANS}`; k.fillText('地铁今起延长运营', x + 58, TV_L3_Y + 13.5);
}
if (p2 > 0) {
const x = 14 - 380 * (1 - p2);
k.fillStyle = 'rgba(6,34,74,0.92)'; k.fillRect(x, TV_L3_Y + 26, 346, 18);
k.fillStyle = '#FFF'; k.font = `600 10px ${SANS}`; k.fillText('末班车延后至 23:30 · 周末再延 1 小时', x + 12, TV_L3_Y + 35.5);
}
const tk = tvIn(u, TV_T.tick, 0.3) * chrome;
if (tk > 0) {
const y = TV_TICK.y + 20 * (1 - tk);
k.fillStyle = '#FFF'; k.fillRect(0, y, CW, 18);
const off = (((u / CYC) * TV_TICK.loops) % 1) * TV_TICK.p;
k.save(); k.beginPath(); k.rect(44, y, CW - 44, 18); k.clip();
k.fillStyle = TV_DEEP; k.font = `600 10px ${SANS}`;
for (let j = 0; j < 2; j++) TV_TICK_ITEMS.forEach(([dx, s]) => { const x = 56 + dx - off + j * TV_TICK.p; k.fillText(s, x, y + 9.5); k.fillStyle = TV_RED; k.fillRect(x - 8, y + 7, 3, 3); k.fillStyle = TV_DEEP; });
k.restore();
k.fillStyle = TV_RED; k.fillRect(0, y, 44, 18); k.fillStyle = '#FFF'; k.font = `800 10px ${SANS}`; k.fillText('快讯', 11, y + 9.5);
}
};
const CN_Y = '#FFD600', CN_N = 28;
const CN_T = { bar: [0.2, 0.6], l1: [0.3, 0.9], num: [1.0, 2.0], blk: [2.05, 2.4], l3: [2.7, 3.4], src: [3.6, 4.0] };
const CN_L1 = '外卖平均', CN_L3 = '比三年前快了 6 分钟', CN_SRC = '来源：示例调查（虚构数据）';
const CN_BOKEH = 16;
CELLS[26] = (k, w, h, u) => {
k.fillStyle = '#0A0A0A'; k.fillRect(0, 0, CW, CH);
for (let i = 0; i < CN_BOKEH; i++) {
const x = ((hash(i) + u / CYC) % 1) * (CW + 60) - 30, y = 30 + hash(i + 20) * 150, r = 6 + hash(i + 40) * 16;
k.fillStyle = hash(i + 60) > 0.5 ? 'rgba(255,190,90,0.07)' : 'rgba(255,214,0,0.05)';
k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
}
k.fillStyle = 'rgba(255,255,255,0.05)'; k.fillRect(0, 176, CW, 2);
k.save(); k.translate(0, -CH * resetK(u));
const bh = 150 * out3(seg(u, CN_T.bar[0], CN_T.bar[1]));
k.fillStyle = CN_Y; k.fillRect(24, 32, 4, bh);
k.textAlign = 'left'; k.textBaseline = 'alphabetic';
k.fillStyle = '#FFF'; k.font = `800 26px ${SANS}`;
k.fillText(CN_L1.slice(0, Math.floor(seg(u, CN_T.l1[0], CN_T.l1[1]) * CN_L1.length)), 42, 58);
const val = Math.round(out3(seg(u, CN_T.num[0], CN_T.num[1])) * CN_N);
if (u >= CN_T.num[0]) {
k.font = `900 76px ${DISP}`; const wn = k.measureText(String(CN_N)).width;
k.font = `900 38px ${SANS}`; const wm = k.measureText('分钟').width;
const CN_GAP = 12, xm = 42 + wn + 10, xs = xm + wm + CN_GAP;
const draw = c => {
k.fillStyle = c; k.font = `900 76px ${DISP}`; k.textAlign = 'right'; k.fillText(String(val), 42 + wn, 140);
k.textAlign = 'left'; k.font = `900 38px ${SANS}`; k.fillText('分钟', xm, 140); k.fillText('送达', xs, 140);
};
draw('#FFF');
const bw = (xm + wm + CN_GAP / 2 - 36) * out3(seg(u, CN_T.blk[0], CN_T.blk[1]));
if (bw > 0) {
k.fillStyle = CN_Y; k.fillRect(36, 78, bw, 74);
k.save(); k.beginPath(); k.rect(36, 78, bw, 74); k.clip(); draw('#0A0A0A'); k.restore();
}
}
k.fillStyle = '#BDBDBD'; k.font = `600 15px ${SANS}`;
k.fillText(CN_L3.slice(0, Math.floor(seg(u, CN_T.l3[0], CN_T.l3[1]) * CN_L3.length)), 42, 172);
const sp = out3(seg(u, CN_T.src[0], CN_T.src[1]));
if (sp > 0) { k.globalAlpha = sp; k.fillStyle = '#9A9A9A'; k.font = `500 9px ${SANS}`; k.fillText(CN_SRC, 42, 196 + 14 * (1 - sp)); k.globalAlpha = 1; }
if (u >= CN_T.num[0]) {
const cx = 450, cy = 100, R = 46;
k.strokeStyle = 'rgba(255,255,255,0.14)'; k.lineWidth = 8; k.beginPath(); k.arc(cx, cy, R, 0, TAU); k.stroke();
k.strokeStyle = CN_Y; k.lineCap = 'butt'; k.beginPath(); k.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (val / 60) * TAU); k.stroke();
k.fillStyle = '#FFF'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `800 22px ${DISP}`; k.fillText(String(val), cx, cy - 4);
k.fillStyle = '#9A9A9A'; k.font = `600 9px ${SANS}`; k.fillText('分钟 / 60', cx, cy + 16);
}
k.restore();
};
const IV_RED = '#FF3B30', IV_PAPER = '#ECE6D6', IV_INK = '#1F1D1A';
const IV_COL = { doc: [20, 28, 150, 160], pic: [186, 28, 170, 120], tl: [372, 28, 148, 160] };
const IV_YEARS = [1920, 1945], IV_HIT = 1934;
const IV_T = { hl: [0.4, 0.9], ring: [1.2, 1.8], cur: [2.0, 2.8], zoom: [3.3, 3.9], stamp: 4.0 };
const IV_ZOOM = 1.7;
const IV_RING = [270, 70, 22, 30];
CELLS[27] = (k, w, h, u) => {
k.fillStyle = '#101114'; k.fillRect(0, 0, CW, CH);
k.strokeStyle = 'rgba(255,255,255,0.04)'; k.lineWidth = 1;
for (let x = 0; x < CW; x += 20) { k.beginPath(); k.moveTo(x + 0.5, 0); k.lineTo(x + 0.5, CH); k.stroke(); }
const er = 1 - resetK(u);
const zp = inOut3(seg(u, IV_T.zoom[0], IV_T.zoom[1])) * er;
const z = mix(1, IV_ZOOM, zp), [rx, ry] = IV_RING;
k.save(); k.translate(mix(rx, CW / 2, zp), mix(ry, CH / 2, zp)); k.scale(z, z); k.translate(-rx, -ry);
{
const [x, y, cw, ch] = IV_COL.doc; k.save();
k.fillStyle = IV_PAPER; k.fillRect(x, y, cw, ch);
k.fillStyle = IV_INK; k.font = `900 12px ${SERIF}`; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillText('本埠新闻', x + 10, y + 20);
k.fillRect(x + 10, y + 25, cw - 20, 1);
const lines = ['南岸码头近日', '人潮如织，', '钟楼刚刚落成，', '市民争相合影。', '记者 摄于江边'];
k.font = `500 11px ${SERIF}`;
lines.forEach((s, i) => {
const ly = y + 44 + i * 22;
if (i === 2) {
const hw = k.measureText(s).width * out3(seg(u, IV_T.hl[0], IV_T.hl[1])) * er;
if (hw > 0) { k.fillStyle = 'rgba(255,214,0,0.55)'; k.fillRect(x + 8, ly - 11, hw + 4, 14); }
}
k.fillStyle = i === 4 ? '#7A7468' : IV_INK; k.fillText(s, x + 10, ly);
});
k.restore();
}
{
const [x, y, cw, ch] = IV_COL.pic; k.save();
k.fillStyle = '#F4F1EA'; k.fillRect(x - 4, y - 4, cw + 8, ch + 22);
k.save(); k.beginPath(); k.rect(x, y, cw, ch); k.clip();
const sg = k.createLinearGradient(0, y, 0, y + ch); sg.addColorStop(0, '#B8B2A4'); sg.addColorStop(1, '#8E887A'); k.fillStyle = sg; k.fillRect(x, y, cw, ch);
k.fillStyle = '#6E695E'; k.fillRect(x, y + 92, cw, 28);
k.fillStyle = '#4A463F';
[[x + 6, 50, 26], [x + 34, 36, 30], [x + 120, 44, 40]].forEach(([bx, bh, bw]) => k.fillRect(bx, y + 92 - bh, bw, bh));
k.fillRect(rx - 9, y + 30, 18, 62); k.beginPath(); k.moveTo(rx - 12, y + 30); k.lineTo(rx, y + 10); k.lineTo(rx + 12, y + 30); k.fill();
k.fillStyle = '#D9D4C8'; k.beginPath(); k.arc(rx, y + 42, 5, 0, TAU); k.fill();
k.strokeStyle = '#4A463F'; k.lineWidth = 1; k.beginPath(); k.moveTo(rx, y + 42); k.lineTo(rx, y + 39); k.moveTo(rx, y + 42); k.lineTo(rx + 2.5, y + 42); k.stroke();
k.fillStyle = '#3A362F'; for (let i = 0; i < 18; i++) { const px = x + 10 + i * 9 + hash(i) * 4, py = y + 92; k.fillRect(px, py - 7, 3, 7); k.beginPath(); k.arc(px + 1.5, py - 9, 2, 0, TAU); k.fill(); }
k.restore();
k.fillStyle = '#6A665E'; k.font = `500 8px ${SANS}`; k.textAlign = 'left'; k.fillText('现场示意 · 南岸码头', x, y + ch + 12);
k.restore();
}
{
const [x, y, cw, ch] = IV_COL.tl; k.save();
k.fillStyle = '#1B1D22'; k.fillRect(x, y, cw, ch);
k.fillStyle = '#8D8F96'; k.font = `700 9px ${SANS}`; k.textAlign = 'left'; k.fillText('时间线', x + 10, y + 16);
const lx = x + 30, y0 = y + 30, y1 = y + ch - 14, yAt = yr => mix(y0, y1, (yr - IV_YEARS[0]) / (IV_YEARS[1] - IV_YEARS[0]));
k.strokeStyle = '#4A4D55'; k.lineWidth = 2; k.beginPath(); k.moveTo(lx, y0); k.lineTo(lx, y1); k.stroke();
const cp = out3(seg(u, IV_T.cur[0], IV_T.cur[1])) * er;
[[1920, '码头扩建'], [1927, '江堤加固'], [1934, '钟楼落成'], [1941, '码头停用']].forEach(([yr, s]) => {
const yy = yAt(yr); k.fillStyle = '#4A4D55'; k.fillRect(lx - 4, yy - 1, 8, 2);
k.fillStyle = '#8D8F96'; k.font = `600 9px ${MONO}`; k.textAlign = 'right'; k.fillText(String(yr).slice(2), lx - 7, yy + 3);
k.textAlign = 'left'; k.fillStyle = yr === IV_HIT && cp > 0.98 ? '#F2EFE8' : '#8D8F96'; k.font = `600 9px ${SANS}`; k.fillText(s, lx + 10, yy + 3);
});
if (cp > 0) {
const yy = yAt(mix(IV_YEARS[0], IV_HIT, cp));
k.fillStyle = IV_RED; k.beginPath(); k.moveTo(lx - 10, yy - 5); k.lineTo(lx - 2, yy); k.lineTo(lx - 10, yy + 5); k.fill();
k.fillRect(lx - 2, yy - 1, cw - 40, 2);
}
k.restore();
}
const rp = seg(u, IV_T.ring[0], IV_T.ring[1]) * er;
if (rp > 0) {
const pts = []; for (let i = 0; i <= 50; i++) { const t = i / 50, an = -2 + t * (TAU + 0.5), rr = 1 + 0.06 * Math.sin(t * 7); pts.push([rx + Math.cos(an) * IV_RING[2] * rr, ry + Math.sin(an) * IV_RING[3] * rr]); }
k.strokeStyle = IV_RED; k.lineWidth = 2.5 / z; k.lineCap = 'round'; strokeProg(k, pts, rp);
}
k.restore();
const sp = backOut(seg(u, IV_T.stamp, IV_T.stamp + 0.3)) * er;
if (sp > 0) {
k.save(); k.translate(CW - 96, CH - 34); k.rotate(-0.08); k.scale(sp, sp);
k.fillStyle = 'rgba(16,17,20,0.85)'; k.fillRect(-70, -14, 140, 28);
k.strokeStyle = IV_RED; k.lineWidth = 2; k.strokeRect(-70, -14, 140, 28);
k.fillStyle = IV_RED; k.font = `900 14px ${SANS}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(`推定：${IV_HIT} 年`, 0, 1);
k.restore();
}
if (zp > 0.5) {
k.strokeStyle = `rgba(242,239,232,${((zp - 0.5) * 1.6).toFixed(3)})`; k.lineWidth = 2;
[[10, 10, 1, 1], [CW - 10, 10, -1, 1], [10, CH - 10, 1, -1], [CW - 10, CH - 10, -1, -1]].forEach(([x, y, sx, sy]) => { k.beginPath(); k.moveTo(x, y + 14 * sy); k.lineTo(x, y); k.lineTo(x + 14 * sx, y); k.stroke(); });
}
};
const LT_TABLE = [30, 22, 479, 164];
const LT_RED = '#E0302A';
const LT_T = { on: [0.1, 0.5], film: 0.6, slips: [0.9, 1.1, 1.3], lens: [1.7, 3.0], ring: [3.2, 3.7], tag: 3.9 };
const LT_SLIPS = [{ x: 300, s: '元年春正月' }, { x: 340, s: '王命作宫室' }, { x: 380, s: '三年乃成' }];
const LT_KEY = { slip: 2, ch: 1 };
const LT_CH = 18, LT_Y0 = 46;
const LT_LENS_R = 30, LT_LENS_Z = 2.2;
CELLS[28] = (k, w, h, u) => {
k.fillStyle = '#0A0D14'; k.fillRect(0, 0, CW, CH);
const off = resetK(u), on = out3(seg(u, LT_T.on[0], LT_T.on[1])) * (1 - off);
const flick = u > LT_T.on[0] && u < LT_T.on[0] + 0.25 && Math.floor(u * 30) % 3 === 0 ? 0.4 : 1;
const [tx, ty, tw, th] = LT_TABLE;
k.fillStyle = '#1A1F2A'; k.fillRect(tx - 6, ty - 6, tw + 12, th + 12);
const lg = k.createRadialGradient(tx + tw / 2, ty + th / 2, 20, tx + tw / 2, ty + th / 2, tw * 0.62);
lg.addColorStop(0, '#F4F9FF'); lg.addColorStop(1, '#BFD0E6');
k.globalAlpha = on * flick; k.fillStyle = lg; k.fillRect(tx, ty, tw, th);
k.strokeStyle = 'rgba(30,50,90,0.12)'; k.lineWidth = 1; for (let x = tx + 20; x < tx + tw; x += 20) { k.beginPath(); k.moveTo(x + 0.5, ty); k.lineTo(x + 0.5, ty + th); k.stroke(); }
k.globalAlpha = 1;
const drop = t0 => { const p = out3(seg(u, t0, t0 + 0.3)); return { a: p, dy: -16 * (1 - p) - off * 220 }; };
const drawScene = () => {
let d = drop(LT_T.film);
if (d.a > 0) {
k.save(); k.globalAlpha = d.a; k.translate(70, 104 + d.dy); k.rotate(-0.06);
k.fillStyle = 'rgba(60,34,14,0.88)'; k.fillRect(0, 0, 196, 56);
k.fillStyle = '#F4F9FF'; for (let i = 0; i < 14; i++) { k.fillRect(5 + i * 14, 4, 7, 5); k.fillRect(5 + i * 14, 47, 7, 5); }
for (let i = 0; i < 3; i++) {
k.fillStyle = 'rgba(244,210,160,0.75)'; k.fillRect(8 + i * 62, 13, 56, 30);
k.fillStyle = 'rgba(60,34,14,0.8)'; k.fillRect(8 + i * 62 + 14 + i * 6, 23, 14, 20); k.beginPath(); k.arc(8 + i * 62 + 21 + i * 6, 20, 5, 0, TAU); k.fill();
}
k.restore();
}
LT_SLIPS.forEach((sl, i) => {
d = drop(LT_T.slips[i]); if (d.a <= 0) return;
k.save(); k.globalAlpha = d.a; k.translate(0, d.dy);
const g = k.createLinearGradient(sl.x - 13, 0, sl.x + 13, 0); g.addColorStop(0, '#B9935A'); g.addColorStop(0.5, '#D9B67A'); g.addColorStop(1, '#A9834C');
k.fillStyle = g; k.fillRect(sl.x - 13, 32, 26, 140);
k.fillStyle = '#6E4E2A'; k.fillRect(sl.x - 15, 58, 30, 2); k.fillRect(sl.x - 15, 140, 30, 2);
k.fillStyle = '#2A1A0E'; k.font = `700 14px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle';
[...sl.s].forEach((c, j) => k.fillText(c, sl.x, LT_Y0 + 6 + j * LT_CH + (j > 0 ? 6 : 0)));
k.restore();
});
};
drawScene();
const kx = LT_SLIPS[LT_KEY.slip].x, ky = LT_Y0 + 6 + LT_KEY.ch * LT_CH + 6;
const lp = inOut3(seg(u, LT_T.lens[0], LT_T.lens[1]));
const early = 1 - seg(u, SHOW, SHOW + 0.25);
const la = seg(u, LT_T.lens[0] - 0.2, LT_T.lens[0]) * early;
if (la > 0) {
const mx = mix(250, kx, lp), my = mix(150, ky, lp) - Math.sin(lp * Math.PI) * 30;
k.save(); k.globalAlpha = la;
k.beginPath(); k.arc(mx, my, LT_LENS_R, 0, TAU); k.clip();
k.fillStyle = '#F4F9FF'; k.fillRect(mx - LT_LENS_R, my - LT_LENS_R, LT_LENS_R * 2, LT_LENS_R * 2);
k.translate(mx, my); k.scale(LT_LENS_Z, LT_LENS_Z); k.translate(-mx, -my); drawScene();
k.restore();
k.save(); k.globalAlpha = la;
k.strokeStyle = '#2A2F3A'; k.lineWidth = 5; k.beginPath(); k.arc(mx, my, LT_LENS_R, 0, TAU); k.stroke();
k.strokeStyle = 'rgba(255,255,255,0.6)'; k.lineWidth = 2; k.beginPath(); k.arc(mx, my, LT_LENS_R - 5, -2.4, -1.6); k.stroke();
k.strokeStyle = '#2A2F3A'; k.lineWidth = 8; k.lineCap = 'round'; k.beginPath(); k.moveTo(mx + 22, my + 22); k.lineTo(mx + 46, my + 46); k.stroke();
const rp = seg(u, LT_T.ring[0], LT_T.ring[1]);
if (rp > 0) { k.strokeStyle = LT_RED; k.lineWidth = 2.5; k.lineCap = 'round'; strokeProg(k, circlePts(mx, my, 16, 40, -2.2), rp); }
k.restore();
}
const tp = backOut(seg(u, LT_T.tag, LT_T.tag + 0.3)) * early;
if (tp > 0) {
k.save(); k.translate(kx + 90, ky - 4); k.scale(tp, tp); k.rotate(0.04);
k.fillStyle = '#FFF'; k.fillRect(-38, -18, 76, 36); k.fillStyle = LT_RED; k.fillRect(-38, -18, 4, 36);
k.fillStyle = '#0A0D14'; k.font = `800 11px ${SANS}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText('关键字「年」', -29, -5);
k.fillStyle = '#8AA0C0'; k.font = `600 8px ${MONO}`; k.fillText('No.03-2', -29, 9);
k.restore();
}
};
const CP_PAPER = '#EFE6D2', CP_INK = '#3A2E22', CP_RED = '#7A1E14';
const CP_FRAME = [176, 8, 352, 192];
const CP_T = { stem: [0.3, 0.7], leaf: [0.5, 0.18, 0.45], flower: [1.0, 1.4], seed: [1.2, 1.8], hatch: [1.4, 2.9], tint: [2.7, 3.6], cap: [1.0, 0.45] };
const CP_BACK = [SHOW + 0.25, CYC - 0.05];
const CP_HATCH = 3.2;
const CP_FLOWER = [300, 62], CP_SEED = [410, 58, 30];
const CP_LEAVES = [[330, 196, -2.75, 120, 17], [330, 196, -2.35, 96, 14], [332, 196, -0.42, 118, 16], [332, 196, -0.8, 92, 13]];
const cpLeaf = ([bx, by, ang, L, W]) => {
const n = 16, left = [], right = [], c = Math.cos(ang), s = Math.sin(ang);
for (let i = 0; i <= n; i++) {
const t = i / n, wv = W * Math.sin(Math.PI * Math.min(1, t * 1.08)) * (i % 2 ? 0.5 : 1);
left.push([t * L, -wv]); right.push([t * L, wv * 0.85]);
}
return left.concat(right.reverse()).map(([x, y]) => [bx + x * c - y * s, by + x * s + y * c]);
};
const CP_LEAF_PTS = CP_LEAVES.map(cpLeaf);
const cpQuad = (a, b, c2, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; o.push([m * m * a[0] + 2 * m * t * b[0] + t * t * c2[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c2[1]]); } return o; };
const CP_STEMS = [cpQuad([330, 196], [318, 130], [CP_FLOWER[0], CP_FLOWER[1] + 10]), cpQuad([334, 196], [362, 120], [CP_SEED[0], CP_SEED[1] + CP_SEED[2]])];
const CP_CAPS = [['PL. XII', 9, MONO, '#8A7A60'], ['蒲公英', 22, SERIF, CP_INK], ['Taraxacum officinale', 9, SERIF, '#6A5A44'], ['1  头状花序', 10, SERIF, CP_INK], ['2  冠毛果球', 10, SERIF, CP_INK], ['3  基生叶，倒向羽裂', 10, SERIF, CP_INK]];
CELLS[29] = (k, w, h, u) => {
k.fillStyle = '#E4D8BE'; k.fillRect(0, 0, CW, CH);
k.fillStyle = CP_PAPER; k.fillRect(8, 4, CW - 16, CH - 8);
for (let i = 0; i < 26; i++) { k.fillStyle = `rgba(150,110,60,${(0.05 + hash(i + 7) * 0.08).toFixed(3)})`; k.beginPath(); k.arc(12 + hash(i) * (CW - 24), 8 + hash(i + 30) * (CH - 16), 1 + hash(i + 60) * 3, 0, TAU); k.fill(); }
const [fx, fy, fw, fh] = CP_FRAME;
k.strokeStyle = CP_INK; k.lineWidth = 1.2; k.strokeRect(fx, fy, fw, fh); k.lineWidth = 0.5; k.strokeRect(fx + 3, fy + 3, fw - 6, fh - 6);
const back = 1 - seg(u, CP_BACK[0], CP_BACK[1]);
const tintK = out3(seg(u, CP_T.tint[0], CP_T.tint[1])) * (1 - seg(u, SHOW, SHOW + 0.3));
const wash = (pts, color, cx, cy, R) => {
if (tintK <= 0) return;
k.save(); k.beginPath(); k.arc(cx, cy, R * tintK, 0, TAU); k.clip();
k.fillStyle = color; k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x + 1.5, y + 1) : k.moveTo(x + 1.5, y + 1))); k.closePath(); k.fill();
k.restore();
};
CP_LEAF_PTS.forEach(p => wash(p, 'rgba(112,140,78,0.38)', 330, 190, 130));
wash(circlePts(CP_FLOWER[0], CP_FLOWER[1], 17, 24), 'rgba(230,178,40,0.5)', CP_FLOWER[0], CP_FLOWER[1], 22);
wash(circlePts(CP_SEED[0], CP_SEED[1], CP_SEED[2], 32), 'rgba(170,180,190,0.25)', CP_SEED[0], CP_SEED[1], 34);
const thr = mix(160, 640, seg(u, CP_T.hatch[0], CP_T.hatch[1]) * back);
const hatch = (pts, dir = 1) => {
if (thr <= 160) return;
k.save(); k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.clip();
k.strokeStyle = 'rgba(58,46,34,0.55)'; k.lineWidth = 0.6; k.beginPath();
for (let c = 160; c < thr; c += CP_HATCH) {
if (dir > 0) { k.moveTo(c - 220, 220); k.lineTo(c, 0); }
else { const d = c - 400; k.moveTo(d, 0); k.lineTo(d + 220, 220); }
}
k.stroke(); k.restore();
};
CP_LEAF_PTS.forEach(p => hatch(p));
hatch(circlePts(CP_FLOWER[0], CP_FLOWER[1], 6, 20)); hatch(circlePts(CP_FLOWER[0], CP_FLOWER[1], 6, 20), -1);
k.strokeStyle = CP_INK; k.lineCap = 'round'; k.lineJoin = 'round';
const pr = (a, b) => seg(u, a, b) * back;
k.lineWidth = 1.3; CP_STEMS.forEach(s => strokeProg(k, s, pr(CP_T.stem[0], CP_T.stem[1])));
k.lineWidth = 1;
CP_LEAF_PTS.forEach((p, i) => { const a = CP_T.leaf[0] + i * CP_T.leaf[1]; strokeProg(k, p.concat([p[0]]), pr(a, a + CP_T.leaf[2])); k.lineWidth = 0.6; strokeProg(k, [p[0], p[8]], pr(a, a + CP_T.leaf[2])); k.lineWidth = 1; });
const fp = pr(CP_T.flower[0], CP_T.flower[1]);
if (fp > 0) {
const [cx, cy] = CP_FLOWER; k.lineWidth = 0.8; k.beginPath();
for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r0 = 5, r1 = 15 + hash(i) * 4; const e = clamp(fp * 1.4 - (i / 26) * 0.4); if (e <= 0) continue; k.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7); k.lineTo(cx + Math.cos(a) * mix(r0, r1, e), cy + Math.sin(a) * mix(r0, r1, e) * 0.7); }
for (let i = -3; i <= 3; i++) { k.moveTo(cx + i * 2, cy + 8); k.quadraticCurveTo(cx + i * 3, cy + 14, cx + i * 4.5, cy + 16 * fp); }
k.stroke();
k.beginPath(); k.ellipse(cx, cy, 6, 4.2, 0, 0, TAU * fp); k.stroke();
}
const sp = pr(CP_T.seed[0], CP_T.seed[1]);
if (sp > 0) {
const [cx, cy, R] = CP_SEED; k.lineWidth = 0.5; k.beginPath();
for (let i = 0; i < 40; i++) {
const a = (i / 40) * TAU + hash(i) * 0.1, e = clamp(sp * 1.5 - hash(i + 9) * 0.5); if (e <= 0) continue;
const x1 = cx + Math.cos(a) * mix(3, R, e), y1 = cy + Math.sin(a) * mix(3, R, e);
k.moveTo(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3); k.lineTo(x1, y1);
if (e >= 1) for (let j = -1; j <= 1; j++) { k.moveTo(x1, y1); k.lineTo(x1 + Math.cos(a + j * 0.5) * 4, y1 + Math.sin(a + j * 0.5) * 4); }
}
k.stroke(); k.fillStyle = CP_INK; k.beginPath(); k.arc(cx, cy, 3 * sp, 0, TAU); k.fill();
}
k.fillStyle = CP_RED; k.font = `italic 600 9px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle';
const na = clamp(seg(u, CP_T.seed[1], CP_T.seed[1] + 0.3) * back * 2);
if (na > 0) { k.globalAlpha = na; k.fillText('1', CP_FLOWER[0] - 24, CP_FLOWER[1] - 8); k.fillText('2', CP_SEED[0] + 40, CP_SEED[1] - 20); k.fillText('3', 220, 176); k.globalAlpha = 1; }
const capOut = 1 - seg(u, SHOW + 0.2, SHOW + 0.5);
k.textAlign = 'left'; k.textBaseline = 'alphabetic';
let cy = 30;
CP_CAPS.forEach(([s, size, font, color], i) => {
const a = out3(seg(u, CP_T.cap[0] + i * CP_T.cap[1], CP_T.cap[0] + i * CP_T.cap[1] + 0.3)) * capOut;
cy += size + (i === 1 ? 10 : i === 3 ? 14 : 6);
if (a <= 0) return;
k.globalAlpha = a; k.fillStyle = color; k.font = `${i === 2 ? 'italic ' : ''}${i === 1 ? 900 : 500} ${size}px ${font}`; k.fillText(s, 24 + 8 * (1 - a), cy);
if (i === 2) { k.fillStyle = CP_INK; k.fillRect(24, cy + 8, 120, 0.8); }
k.globalAlpha = 1;
});
};
const HS_PAPER = '#EFE3C8', HS_INK = '#3A2A1C', HS_WOOD = '#C08A52';
const HS_Y = [30, 178];
const HS_RIGHT = 506, HS_LEFT_MIN = 34;
const HS_T = { open: [0.3, 2.2], slip: 2.3, seal: 2.6, lens: [3.0, 3.8], lensOff: [4.9, 5.3] };
const HS_HERO = [304, 112];
const HS_LENS_R = 34, HS_LENS_Z = 2.4;
const hsPerson = (k, x, y, s, robe) => {
k.fillStyle = robe; k.beginPath(); k.moveTo(x, y - 6 * s); k.lineTo(x - 3.5 * s, y + 3 * s); k.lineTo(x + 3.5 * s, y + 3 * s); k.closePath(); k.fill();
k.fillStyle = HS_INK; k.beginPath(); k.arc(x, y - 8 * s, 2.2 * s, 0, TAU); k.fill();
};
const hsScene = k => {
k.fillStyle = 'rgba(150,175,165,0.45)'; k.fillRect(40, 140, 470, 34);
k.strokeStyle = 'rgba(58,42,28,0.35)'; k.lineWidth = 0.7; k.beginPath();
for (let r = 0; r < 4; r++) for (let x = 44; x < 506; x += 22) { const y = 146 + r * 7 + ((x / 22) % 2) * 2; k.moveTo(x, y); k.quadraticCurveTo(x + 5, y - 2, x + 10, y); }
k.stroke();
k.strokeStyle = HS_INK; k.lineWidth = 1.4; k.fillStyle = '#D6C29C';
k.beginPath(); k.moveTo(250, 142); k.quadraticCurveTo(305, 98, 360, 142); k.lineTo(352, 142); k.quadraticCurveTo(305, 112, 258, 142); k.closePath(); k.fill(); k.stroke();
k.lineWidth = 0.8; for (let i = 0; i <= 10; i++) { const t = i / 10, x = mix(254, 356, t), y = 142 - 44 * 4 * t * (1 - t) * 0.92; k.beginPath(); k.moveTo(x, y); k.lineTo(x, y - 6); k.stroke(); }
[[60, 96, 70, 'rgba(110,124,128,0.85)'], [140, 104, 56, 'rgba(110,124,128,0.85)'], [392, 92, 60, 'rgba(96,108,112,0.85)'], [456, 100, 46, 'rgba(110,124,128,0.85)']].forEach(([x, y, ww, roof]) => {
k.fillStyle = '#DCC9A2'; k.fillRect(x + 4, y, ww - 8, 140 - y);
k.strokeStyle = HS_INK; k.lineWidth = 1; k.strokeRect(x + 4, y, ww - 8, 140 - y);
k.fillStyle = roof; k.beginPath(); k.moveTo(x - 6, y + 2); k.quadraticCurveTo(x + ww / 2, y - 4, x + ww + 6, y + 2); k.lineTo(x + ww - 6, y - 12); k.lineTo(x + 6, y - 12); k.closePath(); k.fill(); k.stroke();
k.fillStyle = 'rgba(58,42,28,0.55)'; k.fillRect(x + ww / 2 - 6, y + 14, 12, 140 - y - 14);
});
k.strokeStyle = HS_INK; k.lineWidth = 1; k.beginPath(); k.moveTo(196, 140); k.lineTo(196, 70); k.stroke();
k.fillStyle = '#B5452C'; k.fillRect(196, 72, 14, 26); k.fillStyle = HS_PAPER; k.font = `700 9px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('酒', 203, 85);
[[232, 80], [372, 78]].forEach(([x, y]) => {
k.strokeStyle = HS_INK; k.lineWidth = 1.6; k.beginPath(); k.moveTo(x, 140); k.lineTo(x + 2, y); k.stroke();
k.strokeStyle = 'rgba(110,140,80,0.8)'; k.lineWidth = 0.8; k.beginPath();
for (let i = 0; i < 10; i++) { const a = -1.2 + i * 0.27, ex = x + Math.cos(a) * 22, ey = y + Math.sin(a) * 10; k.moveTo(x + 2, y); k.quadraticCurveTo(ex, ey, ex + 2, ey + 26); }
k.stroke();
});
k.fillStyle = '#8A6A44'; k.beginPath(); k.moveTo(120, 156); k.lineTo(176, 156); k.lineTo(168, 164); k.lineTo(128, 164); k.closePath(); k.fill();
k.strokeStyle = HS_INK; k.lineWidth = 0.8; k.stroke(); hsPerson(k, 160, 154, 0.9, '#5E6E7A');
[[80, 138, '#7A5A3A'], [110, 139, '#5E6E7A'], [176, 138, '#8A4A3A'], [420, 138, '#5E6E7A'], [480, 139, '#7A5A3A'], [278, 122, '#8A4A3A'], [334, 120, '#5E6E7A']].forEach(([x, y, c]) => hsPerson(k, x, y, 1, c));
const [hx, hy] = HS_HERO; hsPerson(k, hx, hy, 1.1, '#3E5E7A');
k.strokeStyle = HS_INK; k.lineWidth = 1; k.beginPath(); k.moveTo(hx - 12, hy - 9); k.lineTo(hx + 12, hy - 7); k.stroke();
k.beginPath(); k.moveTo(hx - 11, hy - 9); k.lineTo(hx - 11, hy - 2); k.moveTo(hx + 11, hy - 7); k.lineTo(hx + 11, hy); k.stroke();
k.fillStyle = '#A8843E'; k.beginPath(); k.arc(hx - 11, hy, 3, 0, TAU); k.arc(hx + 11, hy + 2, 3, 0, TAU); k.fill();
};
CELLS[30] = (k, w, h, u) => {
k.fillStyle = '#241910'; k.fillRect(0, 0, CW, CH);
k.strokeStyle = 'rgba(243,231,207,0.04)'; k.lineWidth = 1; for (let y = 6; y < CH; y += 9) { k.beginPath(); k.moveTo(0, y + hash(y) * 3); k.lineTo(CW, y); k.stroke(); }
const lx = mix(HS_RIGHT, HS_LEFT_MIN, inOut3(seg(u, HS_T.open[0], HS_T.open[1])) * (1 - inOut3(seg(u, SHOW, CYC - 0.1))));
const [y0, y1] = HS_Y;
k.save(); k.beginPath(); k.rect(lx, y0 - 8, HS_RIGHT - lx, y1 - y0 + 16); k.clip();
k.fillStyle = 'rgba(0,0,0,0.35)'; k.fillRect(lx, y0 - 4, HS_RIGHT - lx, y1 - y0 + 14);
k.fillStyle = '#8A5A3A'; k.fillRect(0, y0 - 8, CW, 8); k.fillRect(0, y1, CW, 8);
k.fillStyle = HS_PAPER; k.fillRect(0, y0, CW, y1 - y0);
hsScene(k);
const sl = backOut(seg(u, HS_T.slip, HS_T.slip + 0.3));
if (sl > 0) {
k.save(); k.translate(486, 74); k.scale(sl, sl);
k.fillStyle = '#F7F0DE'; k.fillRect(-8, -38, 16, 76); k.strokeStyle = HS_WOOD; k.lineWidth = 0.8; k.strokeRect(-8, -38, 16, 76);
k.fillStyle = HS_INK; k.font = `700 11px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle'; [...'市井图卷'].forEach((c, i) => k.fillText(c, 0, -27 + i * 17));
k.restore();
}
const se = backOut(seg(u, HS_T.seal, HS_T.seal + 0.25));
if (se > 0) { k.save(); k.translate(486, 124); k.scale(se, se); k.fillStyle = '#B5291F'; k.fillRect(-7, -7, 14, 14); k.fillStyle = HS_PAPER; k.font = `700 6px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('长卷', 0, 0.5); k.restore(); }
k.restore();
const roller = x => {
const g = k.createLinearGradient(x - 6, 0, x + 6, 0); g.addColorStop(0, '#6E4A26'); g.addColorStop(0.45, HS_WOOD); g.addColorStop(1, '#5A3A1C');
k.fillStyle = g; k.fillRect(x - 6, y0 - 12, 12, y1 - y0 + 24);
k.fillStyle = '#E9D6A8'; k.fillRect(x - 4, y0 - 20, 8, 8); k.fillRect(x - 4, y1 + 12, 8, 8);
};
roller(HS_RIGHT); roller(lx);
const la = seg(u, HS_T.lens[0] - 0.2, HS_T.lens[0]) * (1 - seg(u, HS_T.lensOff[0], HS_T.lensOff[1]));
if (la > 0) {
const lp = inOut3(seg(u, HS_T.lens[0], HS_T.lens[1]));
const mx = mix(440, HS_HERO[0], lp), my = mix(66, HS_HERO[1] - 6, lp);
k.save(); k.globalAlpha = la; k.beginPath(); k.arc(mx, my, HS_LENS_R, 0, TAU); k.clip();
k.fillStyle = HS_PAPER; k.fillRect(mx - HS_LENS_R, my - HS_LENS_R, HS_LENS_R * 2, HS_LENS_R * 2);
k.translate(mx, my); k.scale(HS_LENS_Z, HS_LENS_Z); k.translate(-mx, -my); hsScene(k);
k.restore();
k.save(); k.globalAlpha = la;
k.strokeStyle = '#3A2A1C'; k.lineWidth = 5; k.beginPath(); k.arc(mx, my, HS_LENS_R, 0, TAU); k.stroke();
k.strokeStyle = 'rgba(255,255,255,0.5)'; k.lineWidth = 2; k.beginPath(); k.arc(mx, my, HS_LENS_R - 6, -2.5, -1.7); k.stroke();
k.strokeStyle = '#6E4A26'; k.lineWidth = 8; k.lineCap = 'round'; k.beginPath(); k.moveTo(mx + 25, my + 25); k.lineTo(mx + 50, my + 50); k.stroke();
k.restore();
}
};
const DH_WALL = [16, 12, 507, 184];
const DH_COLS = 10, DH_ROWS = 4;
const DH_FALL = { t0: 0.4, dt: 0.05, dur: 0.4 };
const DH_COAT = { dt: 0.018, dur: 0.15 };
const DH_GLINT = [[3.0, 3.8], [4.4, 5.1]];
const DH_RED = '#8A3B22', DH_GREEN = '#3E7A5E', DH_GOLD = '#E9C86A', DH_OUT = '#3A1A10', DH_SKIN = '#D8A47A';
const DH_FIG = { x: 236, y: 104, sc: 1.1, bobX: 10, bobY: 6, tilt: -0.16, sway: 0.05 };
const DH_V = (() => { const o = []; for (let r = 0; r <= DH_ROWS; r++) for (let c = 0; c <= DH_COLS; c++) { const edge = r === 0 || r === DH_ROWS || c === 0 || c === DH_COLS; const jx = edge && (c === 0 || c === DH_COLS) ? 0 : (hash(r * 31 + c) - 0.5) * 22, jy = edge && (r === 0 || r === DH_ROWS) ? 0 : (hash(r * 17 + c + 5) - 0.5) * 18; o.push([DH_WALL[0] + (c / DH_COLS) * DH_WALL[2] + jx, DH_WALL[1] + (r / DH_ROWS) * DH_WALL[3] + jy]); } return o; })();
const DH_TILES = (() => {
const o = [];
for (let r = 0; r < DH_ROWS; r++) for (let c = 0; c < DH_COLS; c++) {
const v = (rr, cc) => DH_V[rr * (DH_COLS + 1) + cc];
const edgeD = Math.min(r, DH_ROWS - 1 - r, c, DH_COLS - 1 - c);
o.push({ pts: [v(r, c), v(r, c + 1), v(r + 1, c + 1), v(r + 1, c)], h: hash(r * 13 + c * 7 + 3), edgeD });
}
[...o].sort((a, b) => a.h - b.h).forEach((t, i) => { t.fall = DH_FALL.t0 + i * DH_FALL.dt; });
[...o].sort((a, b) => a.edgeD - b.edgeD || a.h - b.h).forEach((t, i) => { t.coat = SHOW + i * DH_COAT.dt; });
return o;
})();
CELLS[31] = (k, w, h, u) => {
k.fillStyle = '#2A1712'; k.fillRect(0, 0, CW, CH);
const [wx, wy, ww, wh] = DH_WALL;
const g = k.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#9A4628'); g.addColorStop(1, DH_RED);
k.fillStyle = g; k.fillRect(wx, wy, ww, wh);
for (let i = 0; i < 30; i++) { k.fillStyle = `rgba(60,24,12,${(0.08 + hash(i + 3) * 0.1).toFixed(3)})`; k.beginPath(); k.arc(wx + hash(i) * ww, wy + hash(i + 40) * wh, 3 + hash(i + 80) * 9, 0, TAU); k.fill(); }
[[90, 150, 1], [420, 46, -1], [470, 160, 1]].forEach(([cx, cy, d]) => {
k.strokeStyle = 'rgba(214,226,206,0.8)'; k.lineWidth = 2; k.beginPath();
for (let j = 0; j < 3; j++) { const x = cx + j * 18 * d; k.moveTo(x + 8, cy); k.arc(x, cy, 8, 0, Math.PI * 1.5, d < 0); }
k.stroke();
k.fillStyle = 'rgba(62,122,94,0.55)'; k.beginPath(); k.ellipse(cx + 18 * d, cy + 6, 30, 6, 0, 0, TAU); k.fill();
});
const ph = (u / CYC) * TAU * 2;
const F = DH_FIG;
k.save(); k.beginPath(); k.rect(wx, wy, ww, wh); k.clip();
k.save();
k.translate(F.x + Math.sin(ph / 2) * F.bobX, F.y + Math.sin(ph) * F.bobY);
k.rotate(F.tilt + Math.sin(ph + 0.6) * F.sway); k.scale(F.sc, F.sc);
k.lineJoin = 'round'; k.lineCap = 'round';
const ribbon = (B, amp, kw, off, w0, color) => {
const top = [], bot = [];
for (let i = 0; i <= 44; i++) {
const t = i / 44, m = 1 - t;
const x = m * m * m * B[0][0] + 3 * m * m * t * B[1][0] + 3 * m * t * t * B[2][0] + t * t * t * B[3][0];
const y = m * m * m * B[0][1] + 3 * m * m * t * B[1][1] + 3 * m * t * t * B[2][1] + t * t * t * B[3][1] + Math.sin(t * kw - ph + off) * amp * t;
const wv = w0 * (1 - 0.65 * t) + 0.5 + Math.sin(t * 9 - ph * 2 + off) * 0.6 * t;
top.push([x, y - wv]); bot.push([x, y + wv]);
}
k.fillStyle = color; k.beginPath(); top.concat(bot.reverse()).forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.fill();
k.strokeStyle = DH_OUT; k.lineWidth = 0.7; k.stroke();
};
const limb = (pts, w) => {
[[DH_OUT, w + 2], [DH_SKIN, w]].forEach(([c, lw]) => { k.strokeStyle = c; k.lineWidth = lw; k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); });
const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], an = Math.atan2(ey - py, ex - px);
k.fillStyle = DH_SKIN; k.strokeStyle = DH_OUT; k.lineWidth = 0.9; k.beginPath(); k.ellipse(ex + Math.cos(an) * 2, ey + Math.sin(an) * 2, w * 0.95, w * 0.6, an, 0, TAU); k.fill(); k.stroke();
};
const rotP = ([x, y], [ox, oy], r) => [ox + (x - ox) * Math.cos(r) - (y - oy) * Math.sin(r), oy + (x - ox) * Math.sin(r) + (y - oy) * Math.cos(r)];
const sF = [-24, -7], aF = Math.sin(ph + 0.4) * 0.12, eF = rotP([-40, 1], sF, aF), hF = rotP([-57, -5], sF, aF * 1.4);
const sB = [-16, -12], aB = Math.sin(ph + 2.2) * 0.16, eB = rotP([-6, -30], sB, aB), hB = rotP([-18, -44], sB, aB * 1.3);
ribbon([hF, [-46, -82], [40, -70], [236, -40]], 12, 7, 0, 3.4, '#2F6E7A');
ribbon([[-14, -8], [18, 34], [120, 32], [246, 6]], 14, 6, 1.7, 3.2, '#B5452C');
ribbon([hB, [20, -62], [110, -22], [200, -58]], 9, 8, 3.1, 2.2, '#3F8A92');
k.strokeStyle = DH_GREEN; k.lineWidth = 3; k.beginPath(); k.arc(-36, -22, 16, 0, TAU); k.stroke();
k.fillStyle = 'rgba(233,200,106,0.35)'; k.beginPath(); k.arc(-36, -22, 14, 0, TAU); k.fill();
limb([sB, eB, hB], 4.4);
const leg = (kx, ky, ax, ay, tx, ty, wK, wA) => {
const an = Math.atan2(ay - ky, ax - kx), nx = -Math.sin(an), ny = Math.cos(an);
k.fillStyle = DH_SKIN; k.strokeStyle = DH_OUT; k.lineWidth = 0.9;
k.beginPath(); k.moveTo(kx + nx * wK, ky + ny * wK);
k.quadraticCurveTo((kx + ax) / 2 + nx * (wK + 1.2), (ky + ay) / 2 + ny * (wK + 1.2), ax + nx * wA, ay + ny * wA);
k.quadraticCurveTo(ax + nx * wA * 1.6 + (tx - ax) * 0.4, ay + ny * wA * 1.6 + (ty - ay) * 0.4, tx, ty);
k.quadraticCurveTo(ax - nx * wA * 0.6 + (tx - ax) * 0.3, ay - ny * wA * 0.6 + (ty - ay) * 0.3, ax - nx * wA, ay - ny * wA);
k.lineTo(kx - nx * wK, ky - ny * wK); k.closePath(); k.fill(); k.stroke();
k.strokeStyle = DH_GOLD; k.lineWidth = 1.3; k.beginPath(); k.moveTo(ax + nx * (wA + 0.6), ay + ny * (wA + 0.6)); k.lineTo(ax - nx * (wA + 0.6), ay - ny * (wA + 0.6)); k.stroke();
};
const w1 = Math.sin(ph) * 2.5, w2 = Math.sin(ph - 0.9) * 5;
const thigh = (hx, hy, kx, ky, w) => { k.strokeStyle = DH_SKIN; k.lineWidth = w; k.lineCap = 'round'; k.beginPath(); k.moveTo(hx, hy); k.lineTo(kx, ky); k.stroke(); };
const aL = Math.sin(ph + 1.2) * 0.12, kn = [60, 0 + w1];
const an1 = rotP([80, -24 + w1], kn, aL), to1 = rotP([88, -34 + w1], kn, aL * 1.2);
thigh(8, 2, kn[0], kn[1], 9); leg(kn[0], kn[1], an1[0], an1[1], to1[0], to1[1], 4, 1.8);
const kn2 = [82, 4 + w2], aL2 = Math.sin(ph + 2.0) * 0.1;
const an2 = rotP([106, -10 + w2], kn2, aL2), to2 = rotP([116, -16 + w2], kn2, aL2 * 1.3);
thigh(10, 4, kn2[0], kn2[1], 8); leg(kn2[0], kn2[1], an2[0], an2[1], to2[0], to2[1], 3.6, 1.6);
const DH_SK_N = 40;
const spine = (t, k0) => {
const m = 1 - t, P = [[-2, 2], [44, -2], [96, 4 + k0 * 4], [150, -6 + k0 * 18]];
const x = m * m * m * P[0][0] + 3 * m * m * t * P[1][0] + 3 * m * t * t * P[2][0] + t * t * t * P[3][0];
const y = m * m * m * P[0][1] + 3 * m * m * t * P[1][1] + 3 * m * t * t * P[2][1] + t * t * t * P[3][1];
return [x, y + Math.sin(t * 5 - ph + k0) * 6 * t * t];
};
const strand = (k0, wMax, curl) => {
const top = [], bot = [];
for (let i = 0; i <= DH_SK_N; i++) {
const t = i / DH_SK_N, [x, y] = spine(t, k0), [x2, y2] = spine(Math.min(1, t + 0.01), k0);
const an = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(an), ny = Math.cos(an);
const wv = wMax * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) * (1 - t * 0.55);
const cu = t > 0.88 ? -curl * ((t - 0.88) / 0.12) ** 2 : 0;
top.push([x + nx * wv, y + ny * wv + cu]); bot.push([x - nx * wv, y - ny * wv + cu]);
}
return { top, bot };
};
const path = ({ top, bot }) => { k.beginPath(); top.concat([...bot].reverse()).forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); };
const sgr = k.createLinearGradient(0, -14, 0, 24); sgr.addColorStop(0, '#2C664E'); sgr.addColorStop(1, '#43836A');
const SK = [{ k0: 1.0, w: 12, c: 3, col: '#2E6A50' }, { k0: 0.35, w: 13, c: 4, col: null }, { k0: -0.45, w: 8, c: 6, col: '#3F8066' }];
SK.forEach(({ k0, w, c, col }) => {
const st = strand(k0, w, c);
k.fillStyle = col || sgr; k.strokeStyle = DH_OUT; k.lineWidth = 1; path(st); k.fill(); k.stroke();
k.save(); path(st); k.clip();
k.strokeStyle = 'rgba(220,236,214,0.42)'; k.lineWidth = 0.7;
for (let j = 1; j <= 3; j++) {
const f = j / 4 * 2 - 1; k.beginPath();
for (let i = 4 + j * 2; i <= DH_SK_N - 2; i++) {
const t = i / DH_SK_N, A = st.top[i], B = st.bot[i], q = (1 - f * (1 - t)) / 2;
const x = A[0] * q + B[0] * (1 - q), y = A[1] * q + B[1] * (1 - q);
i === 4 + j * 2 ? k.moveTo(x, y) : k.lineTo(x, y);
}
k.stroke();
}
k.restore();
[['#EADFC4', 2.2], ['#B5452C', 0.8]].forEach(([cc, lw]) => {
k.strokeStyle = cc; k.lineWidth = lw; k.beginPath();
st.bot.slice(Math.floor(DH_SK_N * 0.45)).forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y)));
k.stroke();
});
});
k.fillStyle = '#5E9E80'; k.strokeStyle = DH_OUT; k.lineWidth = 1;
k.beginPath(); k.moveTo(-4, -8); k.bezierCurveTo(14, -13, 32, -12, 46, -6 + w1 * 0.5);
for (let i = 0; i < 3; i++) { const x0 = 46 - i * 15, x1 = x0 - 15, d = Math.sin(ph - i * 0.7) * 1.5; k.quadraticCurveTo((x0 + x1) / 2 + 1, 8 + i * 0.5 + d, x1, 2 + i * 1.5); }
k.quadraticCurveTo(-6, 9, 0, 8); k.closePath(); k.fill(); k.stroke();
k.strokeStyle = DH_GOLD; k.lineWidth = 1; k.beginPath(); k.moveTo(-3, -6); k.bezierCurveTo(14, -11, 30, -10, 44, -5 + w1 * 0.5); k.stroke();
k.strokeStyle = '#B5452C'; k.lineWidth = 2.2; k.beginPath(); k.moveTo(-2, 0); k.quadraticCurveTo(6, 12, 2 + Math.sin(ph + 0.8) * 5, 22); k.stroke();
k.fillStyle = DH_SKIN; k.strokeStyle = DH_OUT; k.lineWidth = 1.1;
k.beginPath(); k.moveTo(-31, -13); k.quadraticCurveTo(-16, -18, -2, -9); k.lineTo(2, 4); k.quadraticCurveTo(-14, 1, -28, -3); k.closePath(); k.fill(); k.stroke();
k.strokeStyle = DH_GOLD; k.lineWidth = 1.4; k.beginPath(); k.arc(-28, -14, 6, 0.2, 1.9); k.stroke();
const bao = (x0, y0, len, off, col, wd) => {
const top = [], bot = [];
for (let i = 0; i <= 20; i++) {
const t = i / 20, x = x0 + t * len, y = y0 - t * 6 + Math.sin(t * 6 - ph + off) * 4 * t, wv = wd * (1 - 0.7 * t);
top.push([x, y - wv]); bot.push([x, y + wv]);
}
k.fillStyle = col; k.beginPath(); top.concat(bot.reverse()).forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.fill();
};
bao(-26, -36, 34, 0, '#B5452C', 1.3);
bao(-25, -33, 28, 1.4, '#3F8A92', 1.1);
k.fillStyle = '#2A140C'; k.beginPath(); k.ellipse(-33, -24, 9, 9.5, -0.45, 0, TAU); k.fill();
k.fillStyle = DH_SKIN; k.strokeStyle = DH_OUT; k.lineWidth = 1;
k.beginPath(); k.ellipse(-38, -20, 6.8, 8.2, -0.45, 0, TAU); k.fill(); k.stroke();
k.fillStyle = '#2A140C'; k.beginPath(); k.moveTo(-44, -24); k.quadraticCurveTo(-41, -31, -33, -30); k.quadraticCurveTo(-34, -25, -31, -19); k.quadraticCurveTo(-37, -27, -44, -24); k.fill();
k.strokeStyle = '#2A140C'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(-32, -20); k.quadraticCurveTo(-30, -12, -27 + Math.sin(ph + 0.5) * 1.5, -6); k.stroke();
k.strokeStyle = '#2A140C'; k.lineCap = 'round';
k.lineWidth = 3; k.beginPath(); k.ellipse(-27, -36, 4, 5.5, 0.5, 0, TAU); k.stroke();
k.lineWidth = 3.2; k.beginPath(); k.ellipse(-34, -38, 4.2, 6, -0.15, 0, TAU); k.stroke();
k.fillStyle = '#2A140C'; k.beginPath(); k.ellipse(-31, -31, 6, 3, -0.3, 0, TAU); k.fill();
k.strokeStyle = DH_GOLD; k.lineWidth = 1.3; k.beginPath(); k.arc(-34, -26, 7.5, -2.6, -1.2); k.stroke();
k.fillStyle = DH_GOLD; [[-40, -31], [-35, -34], [-29, -32]].forEach(([x, y]) => { k.beginPath(); k.arc(x, y, 1.6, 0, TAU); k.fill(); });
k.fillStyle = '#B5452C'; k.beginPath(); k.arc(-35, -34, 0.8, 0, TAU); k.fill();
k.strokeStyle = DH_OUT; k.lineWidth = 0.9; k.beginPath(); k.moveTo(-44, -20); k.quadraticCurveTo(-42, -18.6, -40, -19.6); k.stroke();
k.fillStyle = '#B5452C'; k.beginPath(); k.arc(-44.5, -14.5, 0.9, 0, TAU); k.fill(); k.beginPath(); k.arc(-45, -24.5, 0.7, 0, TAU); k.fill();
limb([sF, eF, hF], 4.4);
k.fillStyle = '#E8B6A0'; k.strokeStyle = DH_OUT; k.lineWidth = 0.8;
for (let i = -2; i <= 2; i++) { k.beginPath(); k.ellipse(hF[0] - 3 + i * 2, hF[1] - 4, 2.3, 5.5, i * 0.35 - 0.3, 0, TAU); k.fill(); k.stroke(); }
k.restore();
k.restore();
for (let i = 0; i < 12; i++) {
const loops = 1 + (i % 2), y = wy + ((hash(i + 50) + (u / CYC) * loops) % 1) * wh, x = wx + 30 + hash(i) * (ww - 60) + Math.sin(y / 14 + i) * 6;
k.fillStyle = i % 3 ? '#E8B6A0' : '#F3E6CC'; k.beginPath(); k.ellipse(x, y, 2.6, 1.6, y / 20, 0, TAU); k.fill();
}
const bx = 42, by = 24, bw = 28, bh = 70;
k.fillStyle = '#5A2A16'; k.fillRect(bx, by, bw, bh); k.strokeStyle = DH_GOLD; k.lineWidth = 2; k.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
k.fillStyle = DH_GOLD; k.font = `900 18px ${KAI}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('飞', bx + bw / 2, by + 22); k.fillText('天', bx + bw / 2, by + 48);
DH_GLINT.forEach(([a, b]) => {
const p = seg(u, a, b); if (p <= 0 || p >= 1) return;
k.save(); k.beginPath(); k.rect(bx, by, bw, bh); k.clip();
const yy = mix(by - 30, by + bh + 30, p), lg = k.createLinearGradient(bx, yy - 14, bx + bw, yy + 14);
lg.addColorStop(0, 'rgba(255,240,190,0)'); lg.addColorStop(0.5, 'rgba(255,240,190,0.75)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
k.fillStyle = lg; k.fillRect(bx, by, bw, bh); k.restore();
});
k.save(); k.beginPath(); k.rect(wx, wy, ww, wh); k.clip();
DH_TILES.forEach(t => {
const fp = seg(u, t.fall, t.fall + DH_FALL.dur), cp = seg(u, t.coat, t.coat + DH_COAT.dur);
let a, dy = 0, rot = 0;
if (u >= t.coat) a = cp;
else { a = 1 - fp; dy = 60 * fp * fp; rot = (t.h - 0.5) * 0.6 * fp; }
if (a <= 0) return;
const cx = t.pts.reduce((s, p) => s + p[0], 0) / 4, cy = t.pts.reduce((s, p) => s + p[1], 0) / 4;
k.save(); k.globalAlpha = a; k.translate(cx, cy + dy); k.rotate(rot); k.translate(-cx, -cy);
k.fillStyle = t.h > 0.5 ? '#C9A46A' : '#BF9A60';
k.beginPath(); t.pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.fill();
k.strokeStyle = 'rgba(80,50,24,0.55)'; k.lineWidth = 1; k.stroke();
k.fillStyle = 'rgba(120,84,44,0.25)'; for (let i = 0; i < 4; i++) { k.beginPath(); k.arc(cx + (hash(t.h * 100 + i) - 0.5) * 30, cy + (hash(t.h * 100 + i + 9) - 0.5) * 24, 1.5 + hash(i + t.h) * 2, 0, TAU); k.fill(); }
k.restore();
});
k.restore();
k.strokeStyle = 'rgba(0,0,0,0.5)'; k.lineWidth = 3; k.strokeRect(wx, wy, ww, wh);
};
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
