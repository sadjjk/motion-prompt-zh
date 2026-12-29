MotionPrompt.chunk("storystyles", function () {
const CW = 539, CH = 208, CYC = 6.4, TAU = Math.PI * 2, RES = 3;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const rnd = (i, j = 0) => hash(i * 127.1 + j * 311.7);
const cycSin = (u, n = 1, ph = 0) => Math.sin((u / CYC) * TAU * n + ph);
const cycCos = (u, n = 1, ph = 0) => Math.cos((u / CYC) * TAU * n + ph);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = (c, a = 1) => a >= 0.999 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function vnoise(x, y) {
const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
const h = (a, b) => hash(a * 157.3 + b * 311.7);
return mix(mix(h(xi, yi), h(xi + 1, yi), sx), mix(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
function fbm(x, y, oct = 4) {
let s = 0, a = 0.5, n = 0;
for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; x = x * 2.04 + 3.1; y = y * 2.04 + 7.4; a *= 0.5; }
return s / n;
}
const CACHE = {};
function bake(key, drawFn) {
if (!CACHE[key]) {
const c = document.createElement('canvas'); c.width = CW * RES; c.height = CH * RES;
const g = c.getContext('2d'); g.scale(RES, RES); drawFn(g); CACHE[key] = c;
}
return CACHE[key];
}
function sprite(key, sw, sh, drawFn) {
if (!CACHE[key]) {
const c = document.createElement('canvas'); c.width = Math.ceil(sw * RES); c.height = Math.ceil(sh * RES);
const g = c.getContext('2d'); g.scale(RES, RES); drawFn(g); CACHE[key] = c;
}
return CACHE[key];
}
function poly(k, pts, close = true) {
if (!pts.length) return;
k.beginPath(); k.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length; i++) k.lineTo(pts[i][0], pts[i][1]);
if (close) k.closePath();
}
function dense(pts, n = 8) {
const o = [], N = pts.length, g = i => pts[Math.max(0, Math.min(N - 1, i))];
for (let i = 0; i < N - 1; i++) {
const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
for (let s = 0; s < n; s++) {
const t = s / n, t2 = t * t, t3 = t2 * t;
o.push([
0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
]);
}
}
o.push(pts[N - 1]);
return o;
}
function ribbon(pts, wf) {
const n = pts.length, L = [], R = [];
for (let i = 0; i < n; i++) {
const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
const w = wf(i / Math.max(1, n - 1)) * 0.5;
L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
}
return L.concat(R.reverse());
}
function inkStroke(k, pts, w0, wMid, w1, col) {
k.fillStyle = col;
poly(k, ribbon(pts, q => q < 0.5 ? mix(w0, wMid, q * 2) : mix(wMid, w1, (q - 0.5) * 2)));
k.fill();
}
function spiralPts(cx, cy, r0, r1, a0, turns, dir = 1, steps = 40) {
const o = [];
for (let i = 0; i <= steps; i++) {
const q = i / steps, a = a0 + dir * q * turns * TAU, r = mix(r0, r1, q);
o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
}
return o;
}
function gouache(k, cx, cy, rx, ry, rot, col, seed, rough = 0.12, rimCol = null) {
const p1 = rnd(seed, 1) * TAU, p2 = rnd(seed, 2) * TAU, p3 = rnd(seed, 3) * TAU;
k.save(); k.translate(cx, cy); k.rotate(rot);
k.beginPath();
for (let i = 0; i < 28; i++) {
const a = (i / 28) * TAU;
const r = 1 + rough * (0.52 * Math.sin(2 * a + p1) + 0.31 * Math.sin(3 * a + p2) + 0.17 * Math.sin(5 * a + p3));
const px = Math.cos(a) * rx * r, py = Math.sin(a) * ry * r;
i ? k.lineTo(px, py) : k.moveTo(px, py);
}
k.closePath(); k.fillStyle = col; k.fill();
if (rimCol) { k.strokeStyle = rimCol; k.lineWidth = 0.55; k.stroke(); }
k.restore();
}
function bristle(k, pts, width, col, alpha, hairs, seed) {
const sm = pts.length < 10 ? dense(pts, 5) : pts, n = sm.length;
k.save(); k.strokeStyle = col; k.lineCap = 'round';
for (let h = 0; h < hairs; h++) {
const off = ((h / Math.max(1, hairs - 1)) - 0.5) * width + (rnd(seed, h) - 0.5) * 1.1;
const s0 = Math.floor(rnd(seed + 5, h) * n * 0.22), s1 = n - Math.floor(rnd(seed + 9, h) * n * 0.25);
if (s1 - s0 < 2) continue;
k.globalAlpha = alpha * (0.38 + 0.62 * rnd(seed + 13, h));
k.lineWidth = 0.35 + rnd(seed + 17, h) * (width / hairs) * 1.75;
k.beginPath();
for (let i = s0; i < s1; i++) {
const a = sm[Math.max(0, i - 1)], b = sm[Math.min(n - 1, i + 1)];
let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1;
const px = sm[i][0] - (dy / d) * off, py = sm[i][1] + (dx / d) * off;
i === s0 ? k.moveTo(px, py) : k.lineTo(px, py);
}
k.stroke();
}
k.restore();
}
function featherTuft(k, x, y, ang, len, wid, bend, col) {
const mx = x + Math.cos(ang + bend * 0.45) * len * 0.52, my = y + Math.sin(ang + bend * 0.45) * len * 0.52;
const tx = x + Math.cos(ang + bend) * len, ty = y + Math.sin(ang + bend) * len;
const nx = -Math.sin(ang) * wid * 0.5, ny = Math.cos(ang) * wid * 0.5;
k.fillStyle = col;
k.beginPath(); k.moveTo(x + nx, y + ny);
k.quadraticCurveTo(mx + nx * 0.7, my + ny * 0.7, tx, ty);
k.quadraticCurveTo(mx - nx * 0.7, my - ny * 0.7, x - nx, y - ny);
k.closePath(); k.fill();
}
function softGlow(k, x, y, r, cArr, a0) {
const g = k.createRadialGradient(x, y, 0, x, y, r);
g.addColorStop(0, rgb(cArr, a0));
g.addColorStop(0.45, rgb(cArr, a0 * 0.38));
g.addColorStop(1, rgb(cArr, 0));
k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
}
const _glPool = (typeof globalThis !== 'undefined' && (globalThis.__mpStoryGL || (globalThis.__mpStoryGL = { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null })))
|| { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null };
function glRun(key, fragSrc, setUni, texCanvas = null, scale = RES) {
if (_glPool.unavailable) return null;
const W = CW * scale, H = CH * scale;
if (!_glPool.cv) {
_glPool.cv = document.createElement('canvas'); _glPool.cv.width = W; _glPool.cv.height = H;
const ctx = _glPool.cv.getContext && _glPool.cv.getContext('webgl2', { premultipliedAlpha: false });
if (ctx && typeof ctx.createShader === 'function' && ctx.COMPILE_STATUS !== ctx.LINK_STATUS) {
_glPool.gl = ctx;
const b = _glPool.gl.createBuffer(); _glPool.gl.bindBuffer(_glPool.gl.ARRAY_BUFFER, b);
_glPool.gl.bufferData(_glPool.gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), _glPool.gl.STATIC_DRAW);
_glPool.gl.enableVertexAttribArray(0); _glPool.gl.vertexAttribPointer(0, 2, _glPool.gl.FLOAT, false, 0, 0);
} else {
_glPool.unavailable = true;
return null;
}
}
const _gl = _glPool.gl, _glCv = _glPool.cv;
if (!_gl) return null;
if (_glCv.width !== W || _glCv.height !== H) { _glCv.width = W; _glCv.height = H; }
if (_glPool.progs[key] === undefined) {
const mk = (tp, s) => {
const sh = _gl.createShader(tp); _gl.shaderSource(sh, s); _gl.compileShader(sh);
if (!_gl.getShaderParameter(sh, _gl.COMPILE_STATUS)) { console.error('[storystyles]', key, _gl.getShaderInfoLog(sh)); return null; }
return sh;
};
const vs = mk(_gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}');
const fs = mk(_gl.FRAGMENT_SHADER, fragSrc);
if (!vs || !fs) { _glPool.progs[key] = null; return null; }
const p = _gl.createProgram();
_gl.attachShader(p, vs); _gl.attachShader(p, fs); _gl.linkProgram(p);
if (!_gl.getProgramParameter(p, _gl.LINK_STATUS)) { console.error('[storystyles]', key, _gl.getProgramInfoLog(p)); _glPool.progs[key] = null; return null; }
_glPool.progs[key] = p;
}
const prg = _glPool.progs[key];
if (!prg) return null;
_gl.useProgram(prg);
if (texCanvas) {
if (!_glPool.tex) {
_glPool.tex = _gl.createTexture(); _gl.bindTexture(_gl.TEXTURE_2D, _glPool.tex);
_gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MIN_FILTER, _gl.LINEAR);
_gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MAG_FILTER, _gl.LINEAR);
_gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_S, _gl.CLAMP_TO_EDGE);
_gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_T, _gl.CLAMP_TO_EDGE);
}
_gl.activeTexture(_gl.TEXTURE0); _gl.bindTexture(_gl.TEXTURE_2D, _glPool.tex);
_gl.texImage2D(_gl.TEXTURE_2D, 0, _gl.RGBA, _gl.RGBA, _gl.UNSIGNED_BYTE, texCanvas);
_gl.uniform1i(_gl.getUniformLocation(prg, 'u_tex'), 0);
}
_gl.uniform2f(_gl.getUniformLocation(prg, 'u_res'), W, H);
if (setUni) setUni(_gl, prg);
_gl.viewport(0, 0, W, H); _gl.clearColor(0, 0, 0, 0); _gl.clear(_gl.COLOR_BUFFER_BIT);
_gl.drawArrays(_gl.TRIANGLES, 0, 3);
return _glCv;
}
function glScale(k, maxS) {
const cw = k && k.canvas && k.canvas.width;
return cw ? Math.max(1, Math.min(maxS, Math.round(cw / CW))) : maxS;
}
function glLayer(k, key, fragSrc, setUni, fallback2d, scale = 2) {
const out = glRun(key, fragSrc, setUni, null, glScale(k, scale));
if (out) k.drawImage(out, 0, 0, CW, CH);
else if (fallback2d) fallback2d(k);
}
function glCompose(k, postKey, postFrag, drawScene2D, setPostUni = null, scale = 2) {
const s = glScale(k, scale), W = CW * s, H = CH * s;
if (!_glPool.stCv) { _glPool.stCv = document.createElement('canvas'); _glPool.stCtx = _glPool.stCv.getContext('2d'); }
const _stCv = _glPool.stCv, _stCtx = _glPool.stCtx;
if (_stCv.width !== W || _stCv.height !== H) { _stCv.width = W; _stCv.height = H; }
_stCtx.save();
_stCtx.clearRect(0, 0, W, H);
_stCtx.globalAlpha = 1;
_stCtx.globalCompositeOperation = 'source-over';
_stCtx.scale(s, s);
drawScene2D(_stCtx);
_stCtx.restore();
const out = glRun(postKey, postFrag, setPostUni, _stCv, s);
k.drawImage(out || _stCv, 0, 0, CW, CH);
}
const CELLS = [];
{
const CEL_BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase, u_camX;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.03+vec2(2.1,1.3);a*=0.5;}return v;}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
// 1980s 上美影水粉绛紫 -> 胭脂绯红 -> 熔金蜜橘晚霞天幕
float yt=clamp(p.y/132.0,0.0,1.0);
vec3 col=mix(vec3(0.32,0.14,0.25),vec3(0.68,0.25,0.31),smoothstep(0.0,0.36,yt));
col=mix(col,vec3(0.92,0.42,0.31),smoothstep(0.30,0.68,yt));
col=mix(col,vec3(0.99,0.69,0.40),smoothstep(0.64,1.0,yt));
// 远亭背后温暖落日熔金光晕与无缝流转水粉霞云
vec2 sunC=vec2(458.0+8.0*cos(u_phase),105.0+3.5*sin(u_phase));
float sd=length(p-sunC);
col+=vec3(1.0,0.62,0.28)*exp(-sd*0.017)*0.42;
vec2 cFlow=vec2(cos(u_phase)*0.50,sin(u_phase)*0.20);
float cld1=smoothstep(0.44,0.79,fbm(vec2(p.x*0.015,p.y*0.072)+cFlow))*exp(-pow((p.y-46.0)/25.0,2.0));
float cld2=smoothstep(0.46,0.80,fbm(vec2(p.x*0.021+3.4,p.y*0.088)-cFlow*1.15))*exp(-pow((p.y-74.0)/21.0,2.0));
col=mix(col,vec3(0.99,0.62,0.44),cld1*0.44);
col=mix(col,vec3(1.0,0.78,0.50),cld2*0.38);
// 三层烟紫玫瑰与胭脂黛色连绵暮山（带柔和暮霭过渡）
float sx=p.x+u_camX*2.4;
float m0=93.0-17.0*exp(-pow((sx-302.0)/66.0,2.0))-22.0*exp(-pow((sx-414.0)/54.0,2.0))+(fbm(vec2(sx*0.020,1.1))-0.5)*11.0;
if(p.y>m0&&p.y<134.0){
  vec3 mc0=mix(vec3(0.64,0.33,0.43),vec3(0.76,0.42,0.46),clamp((p.y-m0)/34.0,0.0,1.0)*0.45);
  col=mix(col,mc0,smoothstep(0.0,1.6,p.y-m0));
}
float m1=106.0-18.0*exp(-pow((sx-238.0)/50.0,2.0))-23.0*exp(-pow((sx-396.0)/46.0,2.0))+(fbm(vec2(sx*0.028,2.7))-0.5)*9.0;
if(p.y>m1&&p.y<134.0){
  vec3 mc1=mix(vec3(0.49,0.25,0.36),vec3(0.60,0.32,0.40),clamp((p.y-m1)/26.0,0.0,1.0)*0.4);
  col=mix(col,mc1,smoothstep(0.0,1.5,p.y-m1));
}
float m2=119.0-11.0*exp(-pow((sx-284.0)/56.0,2.0))-14.0*exp(-pow((sx-465.0)/52.0,2.0))+(fbm(vec2(sx*0.038,4.3))-0.5)*6.5;
if(p.y>m2&&p.y<134.0) col=mix(col,vec3(0.37,0.19,0.29),smoothstep(0.0,1.5,p.y-m2));

// 栏杆后晚霞镜面湖水：真实古亭飞檐、红枫岸树涟漪倒影与落日熔金波光
if(p.y>=131.0){
  float wt=clamp((p.y-131.0)/77.0,0.0,1.0);
  float waveDisp=sin(p.y*1.65-u_phase*3.0+fbm(vec2(p.x*0.05,p.y*0.22))*4.0)*(1.6+wt*4.2);
  float rx=p.x+u_camX*2.5+waveDisp;
  vec3 wc=mix(vec3(0.62,0.32,0.39),vec3(0.92,0.52,0.35),smoothstep(0.0,0.46,wt));
  wc=mix(wc,vec3(0.28,0.13,0.19),smoothstep(0.46,1.0,wt));
  // 右岸红枫树与石矶在湖水中的暖红暗影倒影（x≈382..448）
  float treeRefl=exp(-pow((rx-414.0)/24.0,2.0))*smoothstep(0.02,0.18,wt)*(1.0-smoothstep(0.35,0.68,wt));
  wc=mix(wc,vec3(0.56,0.19,0.22),treeRefl*0.65);
  // 右岸飞檐古亭与立柱在湖面上的涟漪水影（x≈456..528）
  float pavBody=smoothstep(458.0,466.0,rx)*(1.0-smoothstep(520.0,528.0,rx));
  float pillars=max(exp(-pow((rx-469.0)/3.2,2.0)),max(exp(-pow((rx-483.0)/3.2,2.0)),max(exp(-pow((rx-503.0)/3.2,2.0)),exp(-pow((rx-516.0)/3.2,2.0)))));
  float eaveRefl=exp(-pow((wt-0.46)/0.16,2.0))*smoothstep(446.0,458.0,rx)*(1.0-smoothstep(528.0,538.0,rx));
  float pavMask=clamp(pillars*smoothstep(0.02,0.48,wt)*(1.0-smoothstep(0.42,0.62,wt))+eaveRefl*0.85+pavBody*0.25*(1.0-wt),0.0,1.0);
  wc=mix(wc,vec3(0.20,0.10,0.16),pavMask*0.72);
  // 荡漾熔金落日水波光柱
  float rip=sin(p.y*1.55-u_phase*3.0+fbm(vec2(p.x*0.05,p.y*0.22))*4.2);
  float glt=smoothstep(0.40,0.92,rip);
  float sunPillar=exp(-pow((rx-462.0)/(24.0+wt*34.0),2.0))+exp(-pow((rx-346.0)/(30.0+wt*24.0),2.0))*0.52;
  wc+=vec3(1.0,0.80,0.42)*sunPillar*(0.24+0.54*glt)*(1.0-pavMask*0.45);
  col=wc;
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const CEL_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_phase;
uniform vec2 u_facePos, u_handPos;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 p=uv*vec2(539.0,208.0);
vec2 px=1.0/vec2(539.0,208.0);
// 核心视觉焦点保护（仕女清丽五官与拈枫纤手保持 100% 锐利铁线描，远景亭山与近景窗角呈轻柔光学胶片景深）
float focus=max(exp(-dot(p-u_facePos,p-u_facePos)/950.0),exp(-dot(p-u_handPos,p-u_handPos)/680.0));
vec3 c=texture(u_tex,uv).rgb;
// 35mm 柯达胶片赤橙高光柔晕（Warm Halation & Sunset Bleed）+ 景深柔焦采样
vec3 hal=vec3(0.0), blurC=vec3(0.0);
for(int i=0;i<6;i++){
  float a=float(i)*1.0471975;
  vec2 dir=vec2(cos(a),sin(a));
  vec3 s1=texture(u_tex,clamp(uv+dir*px*1.3,0.001,0.999)).rgb;
  vec3 s2=texture(u_tex,clamp(uv+dir*px*5.4,0.001,0.999)).rgb;
  blurC+=s1;
  float w1=max(0.0,s1.r*0.62+s1.g*0.38-0.46), w2=max(0.0,s2.r*0.62+s2.g*0.38-0.48);
  hal+=s1*smoothstep(0.0,0.42,w1)+s2*smoothstep(0.0,0.44,w2)*0.75;
}
blurC/=6.0;
float edgeDof=clamp((1.0-focus)*0.22*(smoothstep(340.0,520.0,p.x)*0.7+smoothstep(95.0,10.0,p.x)*0.6),0.0,0.22);
c=mix(c,blurC,edgeDof);
// 赤金绯红溢光浸染发丝边缘、木窗框与古枫枝
c+=hal*vec3(0.036,0.017,0.011);
// 上美影复古胶片暗部绛紫暖褐色调映射（彻底消除数码死黑，赋予全画醉人夕阳胶片灵魂色温）
vec3 plumLift=vec3(0.135,0.058,0.088);
c=plumLift+(1.0-plumLift)*pow(clamp(c,0.0,1.0),vec3(0.96,1.01,1.04));
// 晚霞绯红琥珀柔光叠染
c=mix(c,c*vec3(1.04,0.97,0.95)+vec3(0.018,0.006,0.008),0.45);
// 细腻 35mm 胶片银盐微粒（严格周期闭合，不影响 seam）
float grain=(h12(floor(p*1.5)+vec2(floor(sin(u_phase)*3.0),0.0))-0.5)*0.018*(1.0-focus*0.45);
vec2 vig=uv-0.5;
c*=1.0-dot(vig,vig)*0.22;
fragColor=vec4(clamp(c+grain,0.0,1.0),1.0);
}`;
const MAPLE_VARS = [
new Path2D('M 0 -15.8 C 0.9 -12.4, 1.8 -9.8, 2.4 -8.2 L 4.3 -9.8 C 3.9 -7.4, 3.6 -5.6, 3.4 -4.6 C 5.8 -6.8, 8.6 -9.2, 11.4 -10.6 C 10.2 -8.0, 9.2 -5.8, 8.6 -4.5 L 12.6 -4.2 C 10.2 -2.4, 8.2 -1.0, 6.8 -0.2 C 8.8 1.2, 10.8 2.6, 12.2 4.2 C 9.8 4.4, 7.8 4.5, 6.4 4.4 L 4.4 7.6 C 3.0 6.3, 1.8 5.3, 0.9 4.8 L -0.9 4.8 C -1.8 5.3, -3.0 6.3, -4.4 7.6 L -6.4 4.4 C -7.8 4.5, -9.8 4.4, -12.2 4.2 C -10.8 2.6, -8.8 1.2, -6.8 -0.2 C -8.2 -1.0, -10.2 -2.4, -12.6 -4.2 L -8.6 -4.5 C -9.2 -5.8, -10.2 -8.0, -11.4 -10.6 C -8.6 -9.2, -5.8 -6.8, -3.4 -4.6 C -3.6 -5.6, -3.9 -7.4, -4.3 -9.8 L -2.4 -8.2 C -1.8 -9.8, -0.9 -12.4, 0 -15.8 Z'),
new Path2D('M -1.2 -15.2 C 0.2 -11.6, 1.4 -9.0, 2.2 -7.4 L 4.2 -8.6 L 3.4 -4.4 C 6.2 -6.6, 9.4 -8.6, 12.4 -9.4 C 10.8 -6.8, 9.5 -4.8, 8.8 -3.6 L 12.8 -2.6 C 10.0 -1.2, 7.8 0.0, 6.4 0.6 C 8.4 2.2, 10.2 3.8, 11.2 5.4 L 6.0 4.8 L 3.6 7.8 L 0.8 5.0 L -1.2 5.0 L -4.6 7.2 L -6.2 4.0 L -11.6 2.8 C -9.6 1.2, -7.8 -0.2, -6.4 -1.0 L -11.8 -5.2 L -7.8 -5.2 C -8.6 -7.0, -9.4 -9.2, -10.2 -11.4 C -7.4 -9.6, -4.8 -7.2, -2.8 -5.0 L -3.6 -9.2 L -1.8 -7.8 Z'),
new Path2D('M 0.8 -14.2 C 1.5 -10.8, 2.2 -8.4, 2.8 -6.8 C 5.2 -8.6, 8.0 -10.2, 10.6 -11.0 C 9.4 -8.2, 8.4 -6.0, 7.6 -4.4 L 11.4 -3.4 C 9.0 -1.8, 7.2 -0.4, 5.8 0.4 L 10.2 3.8 L 5.4 4.2 L 3.4 7.0 L 0.6 4.6 L -1.2 4.6 L -4.0 6.8 L -5.6 3.8 L -10.4 2.6 L -6.2 -0.6 L -10.8 -4.6 L -7.2 -4.8 L -9.2 -10.2 C -6.6 -8.6, -4.2 -6.6, -2.4 -4.6 C -1.6 -7.6, -0.4 -10.8, 0.8 -14.2 Z')
];
function painterlyMaple(g, x, y, scX, scY, rot, cCore, cTip = null, variant = 0, rimAlpha = 0.28) {
g.save(); g.translate(x, y); g.rotate(rot); g.scale(scX, scY);
const mp = MAPLE_VARS[variant % 3];
if (cTip) {
const lg = g.createLinearGradient(0, 6, 0, -15);
lg.addColorStop(0, cCore); lg.addColorStop(1, cTip);
g.fillStyle = lg;
} else {
g.fillStyle = cCore;
}
g.fill(mp);
if (rimAlpha > 0.01) {
g.strokeStyle = `rgba(62,14,16,${rimAlpha.toFixed(2)})`;
g.lineWidth = 0.45 / Math.max(0.45, Math.sqrt(Math.abs(scX * scY)));
g.stroke(mp);
}
g.strokeStyle = 'rgba(84,18,16,0.48)';
g.lineWidth = 0.40 / Math.max(0.45, Math.sqrt(Math.abs(scX * scY)));
g.beginPath();
g.moveTo(0, 4.8); g.lineTo(0, -11.5);
g.moveTo(0, 2.8); g.lineTo(7.4, -6.6);
g.moveTo(0, 2.8); g.lineTo(-7.2, -6.4);
g.moveTo(0, 4.0); g.lineTo(7.6, 1.8);
g.moveTo(0, 4.0); g.lineTo(-7.4, 1.5);
g.stroke();
g.restore();
}
const LADY_BUN = new Path2D('M -30.5 -27.5 C -38.5 -44.5, -27.0 -63.5, -9.2 -63.0 C 4.2 -62.5, 12.2 -52.0, 8.8 -39.5 C -3.5 -43.5, -18.8 -39.5, -30.5 -27.5 Z');
const LADY_BAND = new Path2D('M -27.4 -28.0 C -19.8 -41.8, -1.8 -45.8, 9.2 -39.5 C 11.0 -36.2, 10.8 -32.6, 8.2 -30.0 C -2.2 -38.5, -16.8 -36.0, -24.5 -23.5 Z');
const LADY_FACE = new Path2D('M 11.8 -26.8 C 18.2 -26.2, 21.2 -21.2, 21.0 -15.6 C 20.9 -13.0, 20.3 -11.0, 20.8 -7.8 C 21.3 -3.4, 18.2 6.2, 12.4 11.6 C 9.8 13.8, 6.0 12.0, 1.4 7.6 C -3.0 3.2, -6.2 -3.2, -6.5 -11.4 C -6.8 -20.8, 2.5 -27.6, 11.8 -26.8 Z');
const LADY_ROSE_SHD = new Path2D('M -6.0 -13.5 C -4.2 -5.2, -1.8 2.8, 3.8 8.4 C 7.2 11.4, 10.6 12.0, 14.0 10.2 L 11.5 14.2 L -8.2 14.0 L -8.5 -13.5 Z');
const LADY_CHIN_LINE = new Path2D('M 20.0 -22.0 C 21.1 -19.0, 21.0 -15.6, 20.8 -13.0 C 20.4 -11.0, 20.9 -7.8, 20.2 -3.8 C 19.0 2.8, 15.6 9.0, 12.0 11.8 C 9.4 13.6, 5.2 11.0, 0.6 6.6');
const LADY_HAIR_CROWN = new Path2D('M -5.0 -2.2 C -14.6 -3.2, -21.8 -10.8, -21.4 -21.0 C -20.8 -31.6, -9.8 -39.0, 4.4 -38.6 C 16.0 -38.4, 24.0 -32.0, 25.6 -23.2 C 26.4 -18.4, 24.8 -13.0, 21.0 -10.4 C 21.8 -15.8, 20.8 -21.2, 16.0 -24.4 C 14.5 -22.8, 13.2 -23.2, 12.6 -25.4 C 5.8 -26.6, -0.8 -22.4, -4.6 -14.6 C -7.0 -9.4, -5.8 -4.8, -1.8 -2.8 Z');
const LADY_HAIR_SIDE = new Path2D('M -3.6 -3.6 C -13.6 -2.5, -18.2 5.0, -14.8 12.8 C -11.8 18.4, -4.4 19.8, 0.5 16.8 C -2.4 12.0, -4.4 4.5, -3.6 -3.6 Z');
CELLS[6] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const camX = Math.sin(ph), camY = Math.cos(ph);
const midShiftX = camX * 3.8, midShiftY = camY * 1.1;
const lx = 205 + midShiftX, ly = 98 + midShiftY + Math.sin(ph) * 1.3;
const armLift = Math.sin(ph) * 7.2 + Math.sin(ph * 2 - 0.5) * 2.2;
const armDriftX = Math.cos(ph) * 4.2;
const INK = '#210C0D';
glCompose(k, 'ss07_cel_post_v2', CEL_POST_FRAG, g => {
glLayer(g, 'ss07_cel_bg_v7', CEL_BG_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform1f(gl.getUniformLocation(prg, 'u_camX'), camX);
}, fb => {
const sg = fb.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#582238'); sg.addColorStop(0.58, '#F6864C'); sg.addColorStop(1, '#441C26');
fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
}, 2);
const farShore = sprite('ss07_far_shore_v7', CW + 36, CH + 12, fg => {
fg.translate(18, 6);
for (const [tx, ty, rx, ry, col] of [
[148, 122, 24, 11, '#5A2C3E'], [184, 124, 26, 10, '#663142'], [294, 126, 22, 8.5, '#6C3344'],
[324, 125, 24, 9, '#7E3A46'], [358, 127, 20, 7.5, '#683140']
]) gouache(fg, tx, ty, rx, ry, 0, col, tx, 0.20);
fg.fillStyle = '#3D1E28';
poly(fg, dense([[368, 133], [402, 126], [458, 125], [548, 124], [548, 134], [368, 134]], 4)); fg.fill();
for (const [rkx, rky, rkr, rkc] of [[432, 125, 5.5, '#4C2632'], [442, 124, 6.8, '#381A24'], [452, 126, 4.8, '#582C38']]) {
gouache(fg, rkx, rky, rkr * 1.3, rkr, 0.1, rkc, rkx, 0.25);
}
fg.strokeStyle = '#3A1A22'; fg.lineWidth = 2.1; fg.lineCap = 'round';
fg.beginPath(); fg.moveTo(416, 130); fg.quadraticCurveTo(412, 117, 396, 110);
fg.moveTo(414, 121); fg.quadraticCurveTo(426, 113, 440, 111);
fg.moveTo(408, 118); fg.quadraticCurveTo(404, 108, 412, 103); fg.stroke();
for (const [fx, fy, rx, ry, c] of [
[394, 110, 16, 6.5, '#C8483C'], [414, 104, 19, 7.8, '#EB6444'],
[435, 110, 15, 6.2, '#BA3E36'], [406, 115, 15, 6.0, '#A43634'], [422, 108, 13, 5.2, '#F67A4C']
]) gouache(fg, fx, fy, rx, ry, -0.08, c, fx + fy, 0.22);
const px = 492;
softGlow(fg, px - 4, 108, 28, [255, 182, 96], 0.34);
fg.fillStyle = '#2C1922'; fg.fillRect(px - 33, 123, 66, 9.5);
fg.fillStyle = '#5E2E32'; fg.fillRect(px - 33, 123, 66, 1.8);
for (const cx of [px - 24, px - 10, px + 10, px + 24]) {
fg.fillStyle = '#381B20'; fg.fillRect(cx - 1.7, 93, 3.4, 30.5);
fg.fillStyle = '#9C4B38'; fg.fillRect(cx - 1.7, 93, 1.1, 30.5);
}
fg.strokeStyle = '#3E1D22'; fg.lineWidth = 1.25;
fg.strokeRect(px - 24, 95, 48, 3.5);
fg.strokeRect(px - 24, 115.5, 48, 7.5);
for (let rx = px - 20; rx <= px + 20; rx += 4.5) {
fg.beginPath(); fg.moveTo(rx, 115.5); fg.lineTo(rx, 123); fg.stroke();
}
const eave1 = dense([[px - 53, 84], [px - 35, 91], [px, 92.5], [px + 35, 91], [px + 51, 83.5], [px + 37, 95.5], [px - 37, 95.5]], 4);
fg.fillStyle = '#262130'; poly(fg, eave1); fg.fill();
fg.strokeStyle = '#B8543E'; fg.lineWidth = 1.1;
fg.beginPath(); fg.moveTo(px - 48, 88.5); fg.quadraticCurveTo(px, 95.5, px + 46, 87.5); fg.stroke();
const eave2 = dense([[px - 41, 75], [px - 20, 72], [px, 59], [px + 20, 72], [px + 39, 74], [px + 29, 85.5], [px - 29, 85.5]], 4);
fg.fillStyle = '#2E283A'; poly(fg, eave2); fg.fill();
fg.strokeStyle = '#564A62'; fg.lineWidth = 0.75;
for (let s = -4; s <= 4; s++) {
fg.beginPath(); fg.moveTo(px + s * 2, 62); fg.quadraticCurveTo(px + s * 5, 75, px + s * 8.2, 85.5); fg.stroke();
}
fg.fillStyle = '#221C2A'; poly(fg, [[px - 2.2, 60], [px, 52.5], [px + 2.2, 60]]); fg.fill();
});
g.drawImage(farShore, -18 - camX * 2.5, -6 - camY * 0.7, CW + 36, CH + 12);
const railing = sprite('ss07_railing_v7', CW + 36, 82, rg => {
rg.translate(18, 8);
const y0 = 6;
rg.fillStyle = '#A85236'; rg.fillRect(112, y0 - 2.4, 445, 2.6);
rg.fillStyle = '#311512'; rg.fillRect(112, y0, 445, 5.6);
rg.strokeStyle = INK; rg.lineWidth = 0.95; rg.strokeRect(112, y0 - 2.4, 445, 8.0);
rg.fillStyle = '#8E442E'; rg.fillRect(112, y0 + 36, 445, 2.4);
rg.fillStyle = '#2C1310'; rg.fillRect(112, y0 + 38.4, 445, 6.4);
const benchG = rg.createLinearGradient(280, 0, 520, 0);
benchG.addColorStop(0, '#8C432D'); benchG.addColorStop(0.55, '#DF7E48'); benchG.addColorStop(1, '#B65A38');
rg.fillStyle = benchG; rg.fillRect(112, y0 + 50, 445, 5.2);
rg.fillStyle = '#26100E'; rg.fillRect(112, y0 + 55.2, 445, 14);
for (let rx = 258; rx < 540; rx += 84) {
rg.fillStyle = '#2E1411'; rg.fillRect(rx, y0 + 5, 5.6, 34);
rg.strokeStyle = '#341713'; rg.lineWidth = 3.3;
rg.strokeRect(rx + 18, y0 + 13, 48, 17);
rg.beginPath();
rg.moveTo(rx + 5.6, y0 + 21.5); rg.lineTo(rx + 18, y0 + 21.5);
rg.moveTo(rx + 66, y0 + 21.5); rg.lineTo(rx + 84, y0 + 21.5);
rg.moveTo(rx + 42, y0 + 5); rg.lineTo(rx + 42, y0 + 13);
rg.moveTo(rx + 42, y0 + 30); rg.lineTo(rx + 42, y0 + 38);
rg.stroke();
rg.strokeStyle = '#9C4B34'; rg.lineWidth = 0.95;
rg.beginPath(); rg.moveTo(rx + 18, y0 + 12.2); rg.lineTo(rx + 66, y0 + 12.2); rg.stroke();
}
});
g.drawImage(railing, -18 + midShiftX, 132 + midShiftY, CW + 36, 82);
for (let i = 0; i < 13; i++) {
const off = i / 13, p = (off + u / CYC) % 1;
const x0 = 268 + rnd(i, 71) * 268, y0 = -6 + rnd(i, 72) * 52;
const fx = x0 - p * (192 + rnd(i, 73) * 72) + Math.sin(p * TAU * 2 + i * 1.9) * 14;
const fy = y0 + p * (174 + rnd(i, 74) * 34) + Math.cos(p * TAU + i * 1.3) * 7;
if (fx < 108 || fx > CW + 20 || fy < -20 || fy > CH + 20) continue;
const flip = Math.cos(ph * 2 + i * 2.1), baseSc = 0.58 + rnd(i, 75) * 0.34;
const scX = (Math.abs(flip) < 0.22 ? 0.22 : Math.abs(flip)) * (flip < 0 ? -baseSc : baseSc);
const cCore = flip < 0 ? '#982422' : (i % 3 === 0 ? '#E84C30' : i % 2 ? '#D4382A' : '#BA2A26');
const cTip = flip < 0 ? '#BE362C' : '#FA743E';
g.save();
g.globalAlpha = smooth(0, 0.09, p) * smooth(1, 0.89, p) * 0.88;
painterlyMaple(g, fx, fy, scX, baseSc, p * TAU * (i % 2 ? 1 : -1) + i * 1.4, cCore, cTip, i % 3, 0.22);
g.restore();
}
const headTilt = 0.075 + Math.sin(ph - 0.3) * 0.042;
const pw1 = Math.sin(ph - 0.35) * 7.2 + Math.sin(ph * 2 - 0.6) * 2.8;
const pw2 = Math.sin(ph - 1.10) * 12.4 + Math.sin(ph * 2 - 1.4) * 4.4;
const pw3 = Math.sin(ph - 1.85) * 16.8 + Math.sin(ph * 2 - 2.1) * 5.4;
const pxw = Math.cos(ph - 0.9) * 6.2;
g.save(); g.translate(lx, ly); g.scale(1.15, 1.15);
const drapeHair = new Path2D(`M -16.5 -18 C -26.5 -9, -23.5 1, -29.5 11 C -35.5 21, -31.5 ${(33 + pw1 * 0.22).toFixed(1)}, -40.5 ${(48 + pw2 * 0.35).toFixed(1)} C -46.5 ${(58 + pw2 * 0.4).toFixed(1)}, -34 ${(62 + pw1 * 0.3).toFixed(1)}, -21 48 C -12 34, -8 10, -4 -12 Z`);
g.fillStyle = '#0D0609'; g.fill(drapeHair);
const piboTail = new Path2D(`M -34 38 C -56 ${(32 + pw1 * 0.7).toFixed(1)}, -82 ${(44 + pw2 * 0.9).toFixed(1)}, ${(-112 + pxw).toFixed(1)} ${(34 + pw3).toFixed(1)} C ${(-104 + pxw * 0.9).toFixed(1)} ${(52 + pw3 * 0.95).toFixed(1)}, -76 ${(64 + pw2 * 0.85).toFixed(1)}, -46 ${(58 + pw1 * 0.6).toFixed(1)} Z`);
g.fillStyle = '#B85A64'; g.fill(piboTail);
g.fillStyle = '#E48A90';
g.fill(new Path2D(`M -34 38 C -56 ${(32 + pw1 * 0.7).toFixed(1)}, -82 ${(44 + pw2 * 0.9).toFixed(1)}, ${(-112 + pxw).toFixed(1)} ${(34 + pw3).toFixed(1)} C -84 ${(49 + pw2 * 0.9).toFixed(1)}, -58 ${(40 + pw1 * 0.7).toFixed(1)}, -36 44 Z`));
g.strokeStyle = INK; g.lineWidth = 0.82; g.stroke(piboTail);
const wx = 45.5 + armDriftX * 0.85, wy = 15.0 - armLift * 0.85;
const slvSway = pw1 * 0.45;
const cuffX = 32.5 + armDriftX * 0.28, cuffY = 48.0 - armLift * 0.22;
const pinchX = wx - 1.8 + Math.sin(ph - 0.2) * 0.7, pinchY = wy - 17.2;
const rSleeveBack = new Path2D(`M 12 14 C 22 22, 30 34, ${(cuffX - 6.5).toFixed(1)} ${(cuffY - 4.5).toFixed(1)} L ${(cuffX + 9.5).toFixed(1)} ${(cuffY + 4.5).toFixed(1)} C ${(cuffX + 12.5 + slvSway * 0.4).toFixed(1)} 66, ${(44 + slvSway * 0.75).toFixed(1)} 82, ${(36 + slvSway * 0.8).toFixed(1)} 92 L 14 78 Z`);
g.fillStyle = '#B26A36'; g.fill(rSleeveBack); g.strokeStyle = INK; g.lineWidth = 0.82; g.stroke(rSleeveBack);
const pinkCuff = new Path2D(`M ${(cuffX - 7.8).toFixed(1)} ${(cuffY - 3.2).toFixed(1)} C ${(cuffX - 4.5).toFixed(1)} ${(cuffY - 8.5).toFixed(1)}, ${(cuffX + 8.5).toFixed(1)} ${(cuffY - 2.5).toFixed(1)}, ${(cuffX + 10.8).toFixed(1)} ${(cuffY + 4.2).toFixed(1)} C ${(cuffX + 11.8).toFixed(1)} ${(cuffY + 14.5).toFixed(1)}, ${(44 + slvSway * 0.6).toFixed(1)} 78, ${(36 + slvSway * 0.7).toFixed(1)} 89 L ${(27 + slvSway * 0.5).toFixed(1)} 84 Z`);
g.fillStyle = '#D87A80'; g.fill(pinkCuff); g.stroke(pinkCuff);
g.fillStyle = '#562026';
g.beginPath(); g.ellipse(cuffX + 1.6, cuffY + 0.6, 7.6, 3.3, 0.46, 0, TAU); g.fill();
const armHandFill = new Path2D(
`M ${(cuffX - 2.6).toFixed(1)} ${(cuffY + 0.6).toFixed(1)} ` +
`C ${(cuffX + 1.8).toFixed(1)} ${(cuffY - 11.0).toFixed(1)}, ${(wx - 5.2).toFixed(1)} ${(wy + 11.5).toFixed(1)}, ${(wx - 2.5).toFixed(1)} ${(wy + 0.6).toFixed(1)} ` +
`C ${(wx - 4.0).toFixed(1)} ${(wy - 3.2).toFixed(1)}, ${(wx - 4.2).toFixed(1)} ${(wy - 7.5).toFixed(1)}, ${(wx - 2.2).toFixed(1)} ${(wy - 11.2).toFixed(1)} ` +
`L ${(pinchX - 0.6).toFixed(1)} ${(pinchY + 0.4).toFixed(1)} ` +
`C ${(pinchX + 3.2).toFixed(1)} ${(pinchY - 0.8).toFixed(1)}, ${(wx + 6.4).toFixed(1)} ${(wy - 14.5).toFixed(1)}, ${(wx + 8.4).toFixed(1)} ${(wy - 8.6).toFixed(1)} ` +
`C ${(wx + 9.4).toFixed(1)} ${(wy - 5.2).toFixed(1)}, ${(wx + 5.2).toFixed(1)} ${(wy - 1.2).toFixed(1)}, ${(wx + 2.5).toFixed(1)} ${(wy + 2.0).toFixed(1)} ` +
`C ${(wx + 0.2).toFixed(1)} ${(wy + 13.5).toFixed(1)}, ${(cuffX + 8.8).toFixed(1)} ${(cuffY - 8.0).toFixed(1)}, ${(cuffX + 5.4).toFixed(1)} ${(cuffY + 3.8).toFixed(1)} Z`
);
g.fillStyle = '#EB977A'; g.fill(armHandFill);
g.save(); g.clip(armHandFill);
g.fillStyle = '#CC735B';
g.beginPath(); g.ellipse(wx + 1.2, wy - 7.8, 4.8, 5.6, 0.25, 0, TAU); g.fill();
g.fill(new Path2D(`M ${(wx + 0.8).toFixed(1)} ${(wy + 1.0).toFixed(1)} L ${(wx + 5.0).toFixed(1)} ${(wy - 2.0).toFixed(1)} L ${(cuffX + 8.0).toFixed(1)} ${(cuffY + 5.5).toFixed(1)} L ${(cuffX + 3.0).toFixed(1)} ${(cuffY + 4.8).toFixed(1)} Z`));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.60;
const midFinger = new Path2D(`M ${(wx + 6.6).toFixed(1)} ${(wy - 8.8).toFixed(1)} C ${(wx + 4.0).toFixed(1)} ${(wy - 13.2).toFixed(1)}, ${(wx + 0.4).toFixed(1)} ${(wy - 14.4).toFixed(1)}, ${(wx - 2.2).toFixed(1)} ${(wy - 13.4).toFixed(1)} C ${(wx - 3.0).toFixed(1)} ${(wy - 12.9).toFixed(1)}, ${(wx - 2.5).toFixed(1)} ${(wy - 11.7).toFixed(1)}, ${(wx - 1.0).toFixed(1)} ${(wy - 11.6).toFixed(1)} C ${(wx + 1.4).toFixed(1)} ${(wy - 11.5).toFixed(1)}, ${(wx + 3.8).toFixed(1)} ${(wy - 9.5).toFixed(1)}, ${(wx + 5.2).toFixed(1)} ${(wy - 6.8).toFixed(1)} Z`);
const ringFinger = new Path2D(`M ${(wx + 5.8).toFixed(1)} ${(wy - 6.6).toFixed(1)} C ${(wx + 3.4).toFixed(1)} ${(wy - 10.2).toFixed(1)}, ${(wx + 0.4).toFixed(1)} ${(wy - 11.2).toFixed(1)}, ${(wx - 1.8).toFixed(1)} ${(wy - 10.4).toFixed(1)} C ${(wx - 2.5).toFixed(1)} ${(wy - 9.9).toFixed(1)}, ${(wx - 2.0).toFixed(1)} ${(wy - 8.8).toFixed(1)}, ${(wx - 0.6).toFixed(1)} ${(wy - 8.7).toFixed(1)} C ${(wx + 1.6).toFixed(1)} ${(wy - 8.5).toFixed(1)}, ${(wx + 3.5).toFixed(1)} ${(wy - 6.8).toFixed(1)}, ${(wx + 4.6).toFixed(1)} ${(wy - 4.6).toFixed(1)} Z`);
const pinkyFinger = new Path2D(`M ${(wx + 4.8).toFixed(1)} ${(wy - 4.5).toFixed(1)} C ${(wx + 2.8).toFixed(1)} ${(wy - 7.4).toFixed(1)}, ${(wx + 0.4).toFixed(1)} ${(wy - 8.2).toFixed(1)}, ${(wx - 1.2).toFixed(1)} ${(wy - 7.5).toFixed(1)} C ${(wx - 1.8).toFixed(1)} ${(wy - 7.0).toFixed(1)}, ${(wx - 1.2).toFixed(1)} ${(wy - 6.0).toFixed(1)}, ${(wx + 0.2).toFixed(1)} ${(wy - 5.8).toFixed(1)} C ${(wx + 1.8).toFixed(1)} ${(wy - 5.6).toFixed(1)}, ${(wx + 3.2).toFixed(1)} ${(wy - 4.2).toFixed(1)}, ${(wx + 3.8).toFixed(1)} ${(wy - 2.6).toFixed(1)} Z`);
g.fillStyle = '#E28C72'; g.fill(midFinger); g.stroke(midFinger);
g.fillStyle = '#DA8268'; g.fill(ringFinger); g.stroke(ringFinger);
g.fillStyle = '#D07860'; g.fill(pinkyFinger); g.stroke(pinkyFinger);
g.strokeStyle = INK; g.lineWidth = 0.76; g.lineCap = 'round'; g.lineJoin = 'round';
const outerArmIndex = new Path2D(
`M ${(cuffX + 5.4).toFixed(1)} ${(cuffY + 3.8).toFixed(1)} ` +
`C ${(cuffX + 8.8).toFixed(1)} ${(cuffY - 8.0).toFixed(1)}, ${(wx + 0.2).toFixed(1)} ${(wy + 13.5).toFixed(1)}, ${(wx + 2.5).toFixed(1)} ${(wy + 2.0).toFixed(1)} ` +
`C ${(wx + 5.2).toFixed(1)} ${(wy - 1.2).toFixed(1)}, ${(wx + 9.4).toFixed(1)} ${(wy - 5.2).toFixed(1)}, ${(wx + 8.4).toFixed(1)} ${(wy - 8.6).toFixed(1)} ` +
`C ${(wx + 6.4).toFixed(1)} ${(wy - 14.5).toFixed(1)}, ${(pinchX + 3.2).toFixed(1)} ${(pinchY - 0.8).toFixed(1)}, ${(pinchX - 0.8).toFixed(1)} ${(pinchY + 0.2).toFixed(1)} ` +
`C ${(pinchX - 1.6).toFixed(1)} ${(pinchY + 0.6).toFixed(1)}, ${(pinchX - 1.2).toFixed(1)} ${(pinchY + 1.8).toFixed(1)}, ${(pinchX + 0.4).toFixed(1)} ${(pinchY + 1.8).toFixed(1)} ` +
`C ${(wx + 2.2).toFixed(1)} ${(wy - 14.6).toFixed(1)}, ${(wx + 4.8).toFixed(1)} ${(wy - 12.0).toFixed(1)}, ${(wx + 5.8).toFixed(1)} ${(wy - 8.8).toFixed(1)}`
);
g.stroke(outerArmIndex);
const innerArmLine = new Path2D(
`M ${(cuffX - 2.6).toFixed(1)} ${(cuffY + 0.6).toFixed(1)} ` +
`C ${(cuffX + 1.8).toFixed(1)} ${(cuffY - 11.0).toFixed(1)}, ${(wx - 5.2).toFixed(1)} ${(wy + 11.5).toFixed(1)}, ${(wx - 2.5).toFixed(1)} ${(wy + 0.6).toFixed(1)}`
);
g.stroke(innerArmLine);
const leafSpin = 0.82 + 0.18 * Math.cos(ph * 2);
const leafRoll = -0.20 + Math.sin(ph) * 0.14;
g.save(); g.translate(pinchX, pinchY); g.rotate(leafRoll);
softGlow(g, -3, -19, 22, [255, 86, 46], 0.26 + 0.08 * Math.sin(ph * 2));
g.strokeStyle = '#5E1510'; g.lineWidth = 1.05;
g.beginPath(); g.moveTo(1.2, 3.2); g.quadraticCurveTo(0.1, -5.4, -0.8, -14.2); g.stroke();
painterlyMaple(g, -1.0, -20.6, 1.52 * leafSpin, 1.48, -0.08, '#CE221C', '#F84C2C', 0, 0.38);
g.restore();
const thumbFill = new Path2D(
`M ${(wx - 2.5).toFixed(1)} ${(wy + 0.6).toFixed(1)} ` +
`C ${(wx - 4.2).toFixed(1)} ${(wy - 3.4).toFixed(1)}, ${(wx - 4.2).toFixed(1)} ${(wy - 8.6).toFixed(1)}, ${(pinchX - 0.6).toFixed(1)} ${(pinchY + 0.8).toFixed(1)} ` +
`C ${(pinchX + 0.4).toFixed(1)} ${(pinchY - 0.3).toFixed(1)}, ${(pinchX + 1.6).toFixed(1)} ${(pinchY + 0.5).toFixed(1)}, ${(pinchX + 1.0).toFixed(1)} ${(pinchY + 2.0).toFixed(1)} ` +
`C ${(wx - 0.8).toFixed(1)} ${(wy - 11.4).toFixed(1)}, ${(wx - 0.4).toFixed(1)} ${(wy - 7.4).toFixed(1)}, ${(wx + 1.2).toFixed(1)} ${(wy - 4.2).toFixed(1)} Z`
);
g.fillStyle = '#EF9E82'; g.fill(thumbFill);
const thumbStroke = new Path2D(
`M ${(wx - 2.5).toFixed(1)} ${(wy + 0.6).toFixed(1)} ` +
`C ${(wx - 4.2).toFixed(1)} ${(wy - 3.4).toFixed(1)}, ${(wx - 4.2).toFixed(1)} ${(wy - 8.6).toFixed(1)}, ${(pinchX - 0.6).toFixed(1)} ${(pinchY + 0.8).toFixed(1)} ` +
`C ${(pinchX + 0.4).toFixed(1)} ${(pinchY - 0.3).toFixed(1)}, ${(pinchX + 1.6).toFixed(1)} ${(pinchY + 0.5).toFixed(1)}, ${(pinchX + 1.0).toFixed(1)} ${(pinchY + 2.0).toFixed(1)} ` +
`C ${(wx - 0.8).toFixed(1)} ${(wy - 11.4).toFixed(1)}, ${(wx - 0.4).toFixed(1)} ${(wy - 8.0).toFixed(1)}, ${(wx + 0.6).toFixed(1)} ${(wy - 5.8).toFixed(1)}`
);
g.strokeStyle = INK; g.lineWidth = 0.70; g.stroke(thumbStroke);
const rSleeveFront = new Path2D(`M 13 15 C 21 25, 27 36, ${(cuffX - 7.5).toFixed(1)} ${(cuffY - 2.2).toFixed(1)} C ${(cuffX - 2.0).toFixed(1)} ${(cuffY + 2.8).toFixed(1)}, ${(cuffX + 4.8).toFixed(1)} ${(cuffY + 5.6).toFixed(1)}, ${(cuffX + 10.2).toFixed(1)} ${(cuffY + 4.8).toFixed(1)} C ${(cuffX + 11.5).toFixed(1)} 66, ${(45 + slvSway * 0.75).toFixed(1)} 82, ${(35 + slvSway * 0.8).toFixed(1)} 93 C ${(23 + slvSway * 0.5).toFixed(1)} 88, 15 68, 10 44 Z`);
g.fillStyle = '#EAA056'; g.fill(rSleeveFront);
g.save(); g.clip(rSleeveFront);
g.fillStyle = '#BC723A';
g.fill(new Path2D(`M 10 38 C 21 54, 28 74, ${(38 + slvSway * 0.8).toFixed(1)} 95 L 8 95 Z`));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.84; g.stroke(rSleeveFront);
const skirtP = new Path2D('M -24 72 C 8 68, 56 76, 96 86 C 112 96, 124 112, 134 128 L -66 128 C -56 106, -40 86, -24 72 Z');
g.fillStyle = '#C2342C'; g.fill(skirtP);
g.save(); g.clip(skirtP);
g.fillStyle = '#8C1F1E';
g.fill(new Path2D('M -10 82 C 28 84, 72 94, 108 128 L 78 128 C 48 98, 12 90, -16 88 Z'));
g.fill(new Path2D('M -56 96 C -24 96, 14 106, 42 128 L -66 128 Z'));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.90; g.stroke(skirtP);
const bodiceP = new Path2D('M -14 12 C 4 8, 22 14, 28 32 C 30 48, 28 64, 24 76 L -22 76 C -22 56, -20 32, -14 12 Z');
g.fillStyle = '#CC382B'; g.fill(bodiceP);
g.save(); g.clip(bodiceP);
g.fillStyle = '#9C5E34';
g.fill(new Path2D('M -16 20 C 2 12, 18 14, 28 24 L 28 33 C 16 23, 0 22, -16 30 Z'));
g.strokeStyle = '#C98A50'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(-12, 24.5); g.quadraticCurveTo(6, 17.5, 25, 27.5); g.stroke();
g.fillStyle = '#9C241E'; g.fillRect(-22, 48, 52, 12);
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.88; g.stroke(bodiceP);
const sashP = new Path2D('M -18 54 C 0 51, 18 52, 28 57 L 26 70 C 14 66, -2 65, -18 68 Z');
g.fillStyle = '#522432'; g.fill(sashP); g.stroke(sashP);
const bowKnot = new Path2D('M 12 63 C 4 58, -1 64, 5 69 C 9 71, 12 67, 14 65 C 17 69, 24 71, 26 66 C 27 61, 19 59, 12 63 Z');
g.fillStyle = '#682E3E'; g.fill(bowKnot); g.stroke(bowKnot);
const innerCollar = new Path2D('M -13.5 -7.5 L 16 22 L 21.8 18 L -6.2 -12.5 Z');
g.fillStyle = '#F2D6B8'; g.fill(innerCollar); g.stroke(innerCollar);
const pinkCollar = new Path2D('M -19.5 -3.5 L 12 29 L 17.8 23 L -12.8 -8.5 Z');
g.fillStyle = '#D86E68'; g.fill(pinkCollar); g.stroke(pinkCollar);
const lRobe = new Path2D(`M -22 -3 C -40 8, -50 32, -56 62 C -62 86, ${(-72 + pw1 * 0.4).toFixed(1)} 108, ${(-80 + pw2 * 0.45).toFixed(1)} 128 L 28 128 C 22 104, 12 86, 2 74 C -2 54, 4 36, 12 28 Z`);
g.fillStyle = '#BC723C'; g.fill(lRobe);
g.save(); g.clip(lRobe);
g.fillStyle = '#EEA45A';
g.fill(new Path2D('M -22 -4 C -40 8, -51 32, -57 62 L -28 58 C -25 32, -16 14, -4 12 Z'));
g.fill(new Path2D('M -46 72 C -32 76, -16 86, 18 128 L 29 128 L 4 72 Z'));
g.fillStyle = '#F8BE72';
g.fill(new Path2D('M -22 -3 C -36 7, -46 26, -52 52 L -46 53 C -41 28, -32 10, -18 0 Z'));
g.fillStyle = '#96562E';
g.fill(new Path2D('M -8 76 L 10 82 L -18 128 L -34 128 Z'));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.90; g.stroke(lRobe);
g.beginPath(); g.moveTo(-28, 22); g.quadraticCurveTo(-22, 48, -26, 74);
g.moveTo(-38, 44); g.quadraticCurveTo(-44, 82, -54, 122); g.stroke();
const piboWrap = new Path2D(`M -48 48 C -66 ${(46 + pw1 * 0.35).toFixed(1)}, -76 ${(62 + pw1 * 0.5).toFixed(1)}, -64 ${(80 + pw1 * 0.55).toFixed(1)} C -50 ${(98 + pw1 * 0.45).toFixed(1)}, -18 ${(94 + pw1 * 0.3).toFixed(1)}, 10 82 C 14 96, ${(4 + pw1 * 0.4).toFixed(1)} 114, ${(-8 + pw2 * 0.45).toFixed(1)} 128 L ${(-26 + pw2 * 0.45).toFixed(1)} 128 C -14 112, -6 96, -2 84 C -28 ${(86 + pw1 * 0.35).toFixed(1)}, -50 ${(76 + pw1 * 0.45).toFixed(1)}, -48 48 Z`);
g.fillStyle = '#CF7078'; g.fill(piboWrap);
g.save(); g.clip(piboWrap);
g.fillStyle = '#EA9498';
g.fill(new Path2D(`M -68 54 C -52 ${(52 + pw1 * 0.35).toFixed(1)}, -24 ${(62 + pw1 * 0.35).toFixed(1)}, 10 82 L 4 88 C -26 ${(72 + pw1 * 0.35).toFixed(1)}, -52 68, -72 68 Z`));
g.fillStyle = '#9E4854';
g.fill(new Path2D('M -66 74 C -46 92, -18 92, 6 82 L 4 94 L -68 96 Z'));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.90; g.stroke(piboWrap);
const lPinkOuter = new Path2D('M 2 76 C 10 73, 18 75, 22 81 C 18 90, 10 104, 0 118 L -14 116 C -6 102, -2 88, 2 76 Z');
g.fillStyle = '#C4626C'; g.fill(lPinkOuter); g.strokeStyle = INK; g.lineWidth = 0.76; g.stroke(lPinkOuter);
const lPinkInner = new Path2D('M 9 75.5 C 16 74.2, 22 76.2, 25.5 81.5 C 21.5 90, 14 103, 5 117 L -3 116 C 4 102, 7 88, 9 75.5 Z');
g.fillStyle = '#E28A90'; g.fill(lPinkInner); g.stroke(lPinkInner);
const lapHand = new Path2D(
'M 21.5 78.2 C 29.5 77.6, 38.5 77.2, 46.5 78.6 ' +
'C 53.5 80.0, 59.8 83.6, 63.2 87.6 ' +
'C 64.0 88.6, 63.0 89.6, 61.2 88.8 ' +
'C 58.2 87.2, 54.6 85.4, 51.0 84.5 ' +
'C 55.2 86.2, 59.0 88.5, 61.0 90.4 ' +
'C 61.6 91.2, 60.4 92.0, 58.6 91.1 ' +
'C 53.2 88.4, 46.2 85.8, 38.5 85.0 ' +
'C 31.5 84.4, 24.5 84.6, 19.5 84.5 Z'
);
g.fillStyle = '#EB977A'; g.fill(lapHand);
g.save(); g.clip(lapHand);
g.fillStyle = '#C66E58';
g.fill(new Path2D('M 19 82.6 C 32 82.6, 46 84.2, 60 91.6 L 19 92.5 Z'));
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.70; g.stroke(lapHand);
g.lineWidth = 0.50;
g.beginPath(); g.moveTo(43.5, 81.2); g.quadraticCurveTo(52.5, 83.2, 59.5, 87.6); g.stroke();
g.fillStyle = '#EA9477'; poly(g, [[-9.2, -20], [3.0, -17], [9.8, 15], [-6.8, -2]]); g.fill();
g.fillStyle = '#C66C5A'; poly(g, [[-9.2, -20], [1.8, -12.5], [-0.8, 3.5], [-7.6, -3.5]]); g.fill();
g.strokeStyle = 'rgba(154,68,54,0.52)'; g.lineWidth = 0.52;
g.beginPath(); g.moveTo(1.2, 2.5); g.quadraticCurveTo(4.2, 9.5, 8.2, 15.5); g.stroke();
g.strokeStyle = INK; g.lineWidth = 0.76;
g.beginPath(); g.moveTo(-8.5, -15.5); g.lineTo(-6.4, -2); g.moveTo(2.8, -14.5); g.lineTo(9.4, 14); g.stroke();
g.save(); g.translate(-1.0, -25.4); g.scale(1.22, 1.22); g.rotate(headTilt + 0.025);
g.fillStyle = '#0D0609'; g.fill(LADY_BUN); g.strokeStyle = INK; g.lineWidth = 0.78; g.stroke(LADY_BUN);
g.fillStyle = '#DC7076'; g.fill(LADY_BAND);
g.strokeStyle = '#A64650'; g.lineWidth = 0.58;
g.beginPath(); g.moveTo(-23.5, -29); g.quadraticCurveTo(-10, -40.5, 7.5, -35); g.stroke();
g.strokeStyle = INK; g.lineWidth = 0.72; g.stroke(LADY_BAND);
const faceG = g.createLinearGradient(20, -18, -5, 10);
faceG.addColorStop(0, '#F5A383'); faceG.addColorStop(0.58, '#EC9375'); faceG.addColorStop(1, '#DC8268');
g.fillStyle = faceG; g.fill(LADY_FACE);
g.save(); g.clip(LADY_FACE);
g.fillStyle = 'rgba(196,104,86,0.82)'; g.fill(LADY_ROSE_SHD);
softGlow(g, 11.4, -3.5, 9.5, [238, 96, 82], 0.44);
softGlow(g, 15.5, -16.8, 8.8, [255, 194, 150], 0.30);
g.restore();
g.strokeStyle = INK; g.lineWidth = 0.74; g.stroke(LADY_CHIN_LINE);
inkStroke(g, [[11.2, -13.8], [6.2, -16.3], [0.4, -17.6], [-4.6, -17.2]], 0.30, 0.82, 0.14, '#1B0809');
inkStroke(g, [[17.0, -14.0], [19.2, -15.2], [20.7, -14.4]], 0.24, 0.54, 0.14, 'rgba(32,10,12,0.82)');
const blink = 1 - 0.90 * Math.exp(-Math.pow((u - 3.85) * 14, 2));
g.save();
softGlow(g, 4.4, -10.8, 6.2, [196, 84, 72], 0.32);
g.strokeStyle = 'rgba(128,54,46,0.46)'; g.lineWidth = 0.40;
g.beginPath(); g.moveTo(9.8, -10.0); g.quadraticCurveTo(4.2, -12.6, -2.2, -13.2); g.stroke();
if (blink > 0.24) {
g.save();
g.translate(4.6, -9.8); g.scale(1, blink); g.translate(-4.6, 9.8);
const eyeP = new Path2D('M 10.4 -8.2 C 6.8 -10.8, 1.6 -11.4, -2.6 -11.8 C 0.8 -7.4, 6.2 -6.8, 10.4 -8.2 Z');
g.fillStyle = '#FCECE2'; g.fill(eyeP);
g.save(); g.clip(eyeP);
g.fillStyle = '#120304'; g.beginPath(); g.ellipse(5.7, -9.0, 3.25, 2.75, 0.16, 0, TAU); g.fill();
g.fillStyle = '#64241B'; g.beginPath(); g.ellipse(6.2, -8.2, 1.7, 1.12, 0.16, 0, TAU); g.fill();
g.fillStyle = 'rgba(255,246,236,0.92)'; g.beginPath(); g.arc(4.5, -9.6, 0.65, 0, TAU); g.fill();
g.restore();
g.strokeStyle = 'rgba(116,48,40,0.46)'; g.lineWidth = 0.40;
g.beginPath(); g.moveTo(10.1, -8.1); g.quadraticCurveTo(5.0, -6.9, -1.8, -11.2); g.stroke();
g.restore();
}
const lidDrop = (1 - blink) * 2.1;
inkStroke(g, [[10.6, -8.0], [6.8, -10.0 + lidDrop * 0.65], [1.6, -11.0 + lidDrop], [-3.6, -12.5 + lidDrop * 0.25]], 0.28, 1.72, 0.18, '#0D0304');
g.restore();
if (blink > 0.28) {
g.fillStyle = '#160506';
g.beginPath(); g.ellipse(19.0, -8.7, 1.35, 1.15, -0.1, 0, TAU); g.fill();
}
inkStroke(g, [[16.8, -8.5], [19.0, -9.5 + lidDrop * 0.4], [21.4, -9.5]], 0.22, 0.96, 0.16, '#100304');
g.fillStyle = 'rgba(178,78,62,0.54)';
poly(g, [[16.2, -1.6], [18.7, -2.1], [17.2, -0.4]]); g.fill();
g.strokeStyle = '#7A3228'; g.lineWidth = 0.52;
g.beginPath(); g.moveTo(18.2, -3.1); g.quadraticCurveTo(19.1, -1.8, 18.1, -1.1); g.quadraticCurveTo(17.2, -0.8, 16.3, -1.3); g.stroke();
g.fillStyle = '#A41D1F';
g.beginPath(); g.moveTo(11.6, 5.1); g.quadraticCurveTo(13.3, 3.8, 14.3, 4.6); g.quadraticCurveTo(15.3, 3.8, 16.5, 5.1); g.quadraticCurveTo(14.1, 5.8, 11.6, 5.1); g.fill();
g.fillStyle = '#DE362C';
g.beginPath(); g.moveTo(12.1, 5.3); g.quadraticCurveTo(14.2, 8.0, 16.1, 5.3); g.closePath(); g.fill();
g.fillStyle = 'rgba(255,224,208,0.72)'; g.beginPath(); g.ellipse(14.2, 6.2, 0.82, 0.35, 0, 0, TAU); g.fill();
g.fillStyle = '#0D0609'; g.fill(LADY_HAIR_SIDE); g.fill(LADY_HAIR_CROWN);
g.strokeStyle = 'rgba(84,36,48,0.38)'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(-14.5, -19.5); g.quadraticCurveTo(-3.5, -30.5, 12.2, -26.8); g.stroke();
g.fillStyle = '#DF8A70'; g.strokeStyle = INK; g.lineWidth = 0.68;
g.beginPath(); g.ellipse(-4.6, -3.2, 2.3, 3.9, -0.15, 0, TAU); g.fill(); g.stroke();
const earSwing = -headTilt * 0.8 + Math.sin(ph * 2 - 0.4) * 0.14;
g.save(); g.translate(-5.2, 1.2); g.rotate(earSwing);
g.strokeStyle = '#F2C46B'; g.lineWidth = 0.85; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 4.0); g.stroke();
g.fillStyle = '#FFF7EC'; g.strokeStyle = INK; g.lineWidth = 0.60;
g.beginPath(); g.ellipse(0, 6.4, 1.95, 2.75, 0, 0, TAU); g.fill(); g.stroke();
g.restore();
g.save(); g.translate(-24.5, -34.5);
g.strokeStyle = '#F4C668'; g.lineWidth = 1.45;
g.beginPath(); g.moveTo(4, 2); g.lineTo(-15.5, 9.5); g.moveTo(4, 3.8); g.lineTo(-12.5, 12.2); g.stroke();
for (const [tx, ty, len, lag] of [[-14.8, 9.6, 20, 0.3], [-11.2, 11.8, 17, 0.8]]) {
g.save(); g.translate(tx, ty); g.rotate(-headTilt + Math.sin(ph * 2 - lag) * 0.16);
g.strokeStyle = '#F4C668'; g.lineWidth = 0.82;
g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
g.fillStyle = '#FFE08A';
for (const dy of [len * 0.38, len * 0.70, len]) { g.beginPath(); g.arc(0, dy, 1.32, 0, TAU); g.fill(); }
g.restore();
}
for (let p = 0; p < 8; p++) {
g.save(); g.rotate((p / 8) * TAU);
g.fillStyle = p % 2 ? '#F8C462' : '#EAA848'; g.strokeStyle = '#6A3214'; g.lineWidth = 0.52;
g.beginPath(); g.ellipse(0, -4.8, 1.9, 4.4, 0, 0, TAU); g.fill(); g.stroke();
g.restore();
}
g.fillStyle = '#FFE89E'; g.beginPath(); g.arc(0, 0, 2.0, 0, TAU); g.fill();
g.restore();
g.restore();
g.restore();
const fgX = camX * 8.2, fgY = camY * 1.8;
const fgRoom = sprite('ss07_fg_room_v7', 164, CH + 20, rg => {
rg.translate(22, 10);
const pg = rg.createLinearGradient(0, 0, 96, 142);
pg.addColorStop(0, '#78382A'); pg.addColorStop(0.5, '#A65238'); pg.addColorStop(1, '#682E22');
rg.fillStyle = pg; rg.fillRect(-22, -10, 118, 152);
rg.fillStyle = '#EE8A4A';
poly(rg, [[-22, 6], [96, 74], [96, 126], [-22, 58]]); rg.fill();
rg.fillStyle = '#FCB66C';
poly(rg, [[-12, 20], [92, 80], [92, 110], [-12, 50]]); rg.fill();
rg.save();
rg.globalAlpha = 0.24;
for (const [sx0, sy0, sc0, rot0] of [[14, 42, 0.95, 0.4], [36, 56, 1.05, -0.2], [58, 72, 0.88, 0.3], [26, 74, 0.82, -0.5]]) {
painterlyMaple(rg, sx0, sy0, sc0, sc0, rot0, '#8C3224', null, 1, 0);
}
rg.restore();
rg.fillStyle = '#421C16'; rg.fillRect(-22, 128, 118, 52);
rg.fillStyle = '#2E1310'; rg.fillRect(-8, 136, 92, 36);
rg.fillStyle = '#28100E';
for (const vx of [-4, 24, 52, 80]) rg.fillRect(vx, -10, 3.8, 140);
for (const hy of [22, 56, 90, 124]) rg.fillRect(-22, hy, 118, 3.8);
rg.fillStyle = '#240E0C'; rg.fillRect(94, -10, 18, 192);
rg.fillStyle = '#8C402C'; rg.fillRect(109, -10, 3.2, 192);
rg.fillStyle = '#200C0B'; rg.fillRect(112, -10, 52, 15);
rg.fillStyle = '#883F2B'; poly(rg, [[-22, 166], [116, 166], [122, 172], [-22, 172]]); rg.fill();
rg.fillStyle = '#3A1813'; rg.fillRect(-22, 172, 144, 8);
rg.fillStyle = '#230D0B'; rg.fillRect(-22, 180, 136, 34);
rg.fillStyle = '#5E291E'; rg.fillRect(96, 180, 12, 34);
rg.strokeStyle = '#5C281E'; rg.lineWidth = 2.4;
rg.strokeRect(4, 186, 82, 14);
rg.strokeStyle = INK; rg.lineWidth = 1.05;
rg.beginPath(); rg.moveTo(-22, 166); rg.lineTo(116, 166); rg.lineTo(122, 172); rg.lineTo(-22, 172); rg.stroke();
const vase = dense([[14, 168], [6, 146], [5, 128], [15, 118], [14, 111], [28, 111], [27, 118], [37, 128], [36, 146], [28, 168]], 4);
const vg = rg.createLinearGradient(5, 135, 37, 142);
vg.addColorStop(0, '#ECC0A8'); vg.addColorStop(0.52, '#CFA08E'); vg.addColorStop(1, '#8E5A54');
rg.fillStyle = vg; poly(rg, vase); rg.fill();
rg.save(); poly(rg, vase); rg.clip();
rg.fillStyle = 'rgba(255,214,182,0.45)'; rg.beginPath(); rg.ellipse(13, 134, 4.2, 12, 0.1, 0, TAU); rg.fill();
rg.strokeStyle = '#782622'; rg.lineWidth = 0.65;
rg.beginPath(); rg.moveTo(11, 152); rg.quadraticCurveTo(19, 142, 29, 134); rg.stroke();
painterlyMaple(rg, 18, 142, 0.52, 0.52, 0.22, '#BC3226', '#E45234', 0, 0.15);
painterlyMaple(rg, 27, 134, 0.36, 0.36, -0.35, '#CE422E', null, 1, 0.12);
rg.restore();
rg.strokeStyle = INK; rg.lineWidth = 1.0; poly(rg, vase); rg.stroke();
rg.fillStyle = '#683E2E'; rg.strokeStyle = INK; rg.lineWidth = 1.0;
rg.beginPath(); rg.ellipse(76, 158, 19, 7.5, 0, 0, TAU); rg.fill(); rg.stroke();
rg.fillStyle = '#46261C'; rg.fillRect(62, 163, 5.5, 5); rg.fillRect(84, 163, 5.5, 5);
const lid = dense([[58, 155], [64, 146], [76, 143], [88, 146], [94, 155]], 4);
const lg = rg.createLinearGradient(58, 146, 94, 155);
lg.addColorStop(0, '#B87C54'); lg.addColorStop(0.55, '#8E583C'); lg.addColorStop(1, '#5A3426');
rg.fillStyle = lg; poly(rg, lid); rg.fill(); rg.stroke();
rg.fillStyle = '#DCA46E'; rg.beginPath(); rg.arc(76, 141.5, 2.7, 0, TAU); rg.fill(); rg.stroke();
rg.fillStyle = '#200C0A';
for (const [hx0, hy0] of [[67, 150], [73, 148], [79, 148], [85, 151], [71, 152.5], [78, 152.5], [83, 153]]) {
rg.beginPath(); rg.arc(hx0, hy0, 1.05, 0, TAU); rg.fill();
}
});
g.drawImage(fgRoom, -22 + fgX, -10 + fgY, 164, CH + 20);
g.save(); g.translate(21 + fgX, 112 + fgY); g.rotate(Math.sin(ph * 2) * 0.032);
g.strokeStyle = '#240E0C'; g.lineWidth = 1.55; g.lineCap = 'round';
g.beginPath();
g.moveTo(0, 0); g.bezierCurveTo(-4, -15, -2, -30, 5, -45);
g.moveTo(-1, -14); g.bezierCurveTo(14, -25, 28, -28, 46, -29);
g.moveTo(0, -24); g.quadraticCurveTo(-11, -31, -16, -40);
g.moveTo(18, -24); g.quadraticCurveTo(26, -34, 34, -38);
g.stroke();
for (const [mx0, my0, sc, rot, c1, c2, vr] of [
[5, -46, 0.74, -0.15, '#C62E26', '#EE5434', 0], [-16, -40, 0.66, -0.52, '#A82422', '#D4402C', 1],
[-8, -23, 0.60, -0.35, '#B62A24', '#DE4830', 2], [15, -30, 0.70, 0.24, '#D2362A', '#F66438', 1],
[33, -37, 0.72, 0.14, '#C83228', '#EE5834', 0], [47, -27, 0.78, 0.46, '#DC3C2C', '#FA703C', 1],
[28, -22, 0.58, 0.55, '#AC2622', '#D8442E', 2]
]) {
painterlyMaple(g, mx0, my0, sc, sc, rot + Math.sin(ph * 2 + mx0) * 0.05, c1, c2, vr, 0.24);
}
g.restore();
g.save(); g.lineCap = 'round';
for (let s = 0; s < 3; s++) {
g.strokeStyle = s === 0 ? 'rgba(255,224,208,0.40)' : s === 1 ? 'rgba(244,192,184,0.24)' : 'rgba(226,166,168,0.14)';
g.lineWidth = s === 0 ? 1.5 : s === 1 ? 3.8 : 7.0;
g.beginPath();
for (let i = 0; i <= 32; i++) {
const q = i / 32;
const sx = 76 + fgX + Math.sin(q * 5.2 - ph * 2 + s * 0.65) * (2.2 + q * 14) + q * q * 21;
const sy = 139 + fgY - q * 124;
i ? g.lineTo(sx, sy) : g.moveTo(sx, sy);
}
g.stroke();
}
g.restore();
g.save(); g.globalCompositeOperation = 'screen';
const beamPulse = 0.72 + 0.28 * Math.sin(ph);
const beamShift = Math.cos(ph) * 14;
for (const [yTop, yBot, wTop, wBot, al] of [[8, 126, 34, 58, 0.23], [48, 174, 26, 46, 0.18]]) {
const bg = g.createLinearGradient(16 + fgX, yTop, 286, yBot + 40);
bg.addColorStop(0, `rgba(255,194,116,${(al * beamPulse).toFixed(3)})`);
bg.addColorStop(0.52, `rgba(252,148,88,${(al * 0.56 * beamPulse).toFixed(3)})`);
bg.addColorStop(1, 'rgba(246,112,76,0)');
g.fillStyle = bg;
poly(g, [[0, yTop], [108 + fgX, yTop + 56], [312 + beamShift, yBot + 52], [312 + beamShift, yBot + 52 - wBot], [108 + fgX, yTop + 56 - wTop], [0, yTop - wTop * 0.8]]);
g.fill();
}
g.restore();
const MAPLE_BOUGHS = [
{
key: 'ss07_bough_back_v8', ox: 539, oy: 0, w: 316, h: 102, amp: 12.0, lag: 0.75,
trunk: null,
twigs: [
[[312, 22], [238, 10], [164, 14], [74, 24], 3.4],
[[226, 12], [182, 28], [136, 46], [98, 58], 2.1],
[[162, 15], [122, 8], [76, 10], [34, 18], 1.7]
],
leaves: [
[28, 19, 0.82, -0.45, '#7E202C', '#A62E32', 2], [52, 12, 0.96, 0.18, '#8E242E', '#B83634', 1],
[76, 24, 1.04, -0.28, '#7A1E2A', '#9E2B30', 0], [104, 11, 1.12, 0.32, '#9A2830', '#C63C34', 1],
[132, 19, 1.02, -0.18, '#86222C', '#AE3232', 2], [166, 12, 1.18, 0.22, '#9E2A30', '#CA4036', 0],
[198, 18, 1.10, -0.34, '#82202A', '#A82E30', 1], [234, 15, 1.16, 0.28, '#94262E', '#BE3A34', 2],
[268, 22, 1.22, -0.20, '#7E1E28', '#A42C30', 0], [94, 56, 0.90, 0.42, '#B6322E', '#E24E36', 1],
[118, 49, 1.04, -0.32, '#A42A2C', '#CE4232', 0], [146, 39, 1.08, 0.25, '#BE362E', '#EA5638', 2],
[176, 32, 0.96, -0.40, '#9A262C', '#C43C32', 1], [64, 34, 0.86, -0.52, '#A82C2E', '#D24434', 2]
]
},
{
key: 'ss07_bough_main_v8', ox: 539, oy: 18, w: 288, h: 132, amp: 16.0, lag: 0.0,
trunk: [[288, 48], [244, 32], [204, 14], [156, 6], [96, 18], [38, 28]],
twigs: [
[[242, 31], [198, 52], [148, 72], [96, 90], 2.8],
[[176, 59], [146, 82], [116, 98], [86, 106], 1.8],
[[268, 42], [244, 72], [218, 96], [194, 112], 2.5],
[[198, 15], [152, 26], [108, 38], [66, 44], 2.0]
],
leaves: [
[34, 29, 0.96, -0.38, '#D83A2C', '#FA6E3C', 1], [58, 21, 1.12, 0.24, '#EA4C32', '#FE8244', 0],
[68, 42, 0.92, -0.22, '#C8322A', '#F05C36', 2], [92, 18, 1.18, 0.30, '#E24430', '#FC7840', 1],
[114, 34, 1.06, -0.28, '#CE362C', '#F46238', 0], [142, 14, 1.24, 0.18, '#EE5234', '#FF8848', 1],
[164, 27, 1.12, -0.24, '#D4382C', '#F6663A', 2], [196, 22, 1.22, 0.32, '#E64832', '#FC7C42', 0],
[226, 26, 1.16, -0.18, '#C8322A', '#EE5A36', 1], [258, 32, 1.24, 0.28, '#DC3E2E', '#F86C3C', 0],
[84, 92, 0.94, -0.42, '#DC402E', '#FA703C', 2], [106, 84, 1.08, 0.26, '#EE5234', '#FE8446', 0],
[124, 99, 0.88, 0.15, '#C8342A', '#F05E36', 1], [138, 69, 1.14, -0.20, '#D63A2C', '#F86A3A', 0],
[166, 58, 1.16, 0.35, '#EA4C32', '#FC7E42', 1], [192, 48, 1.04, -0.30, '#C6302A', '#EC5834', 2],
[192, 110, 1.02, 0.42, '#EE5436', '#FE8646', 1], [214, 96, 1.14, -0.26, '#DA3C2E', '#F86C3C', 0],
[236, 78, 1.18, 0.22, '#E84A32', '#FC7C42', 2], [254, 96, 1.15, -0.32, '#CE342C', '#F26038', 0],
[268, 68, 1.22, 0.16, '#BC2C28', '#E45034', 1]
]
}
];
for (const b of MAPLE_BOUGHS) {
const spr = sprite(b.key, b.w, b.h, sg => {
sg.lineCap = 'round';
if (b.trunk) {
const tp = dense(b.trunk, 6);
inkStroke(sg, tp, 10.5, 5.8, 1.4, '#210D11');
const hiTp = tp.slice(0, Math.floor(tp.length * 0.72)).map(pt => [pt[0], pt[1] + 2.1]);
inkStroke(sg, hiTp, 2.4, 1.5, 0.3, '#6E2E2A');
}
for (const [p0, p1, p2, p3, lw] of b.twigs) {
const twPts = dense([p0, p1, p2, p3], 5);
inkStroke(sg, twPts, lw, lw * 0.58, 0.45, '#261013');
}
for (const [lx0, ly0, sc, rot, c1, c2, vr] of b.leaves) {
painterlyMaple(sg, lx0, ly0, sc, sc, rot, c1, c2, vr, 0.18);
}
});
const sway = Math.sin(ph - b.lag) * b.amp + Math.sin(ph * 2 - b.lag) * (b.amp * 0.30);
g.save();
g.translate(b.ox + fgX * 0.5, b.oy + fgY * 0.4);
g.rotate(sway * 0.0038);
g.drawImage(spr, -b.w + 12 + sway * 0.45, -10 + Math.abs(sway) * 0.18, b.w, b.h);
g.restore();
}
for (let i = 0; i < 5; i++) {
const off = (i + 0.35) / 5, p = (off + u / CYC) % 1;
const x0 = 396 + rnd(i + 30, 71) * 142, y0 = -6 + rnd(i + 30, 72) * 44;
const fx = x0 - p * (124 + rnd(i + 30, 73) * 44) + Math.sin(p * TAU * 2 + i * 2.1) * 16;
const fy = y0 + p * (194 + rnd(i + 30, 74) * 28);
if (fx > CW + 24 || fy > CH + 24) continue;
const flip = Math.cos(ph * 2 + i * 1.8), baseSc = 1.02 + rnd(i + 30, 75) * 0.24;
const scX = (Math.abs(flip) < 0.22 ? 0.22 : Math.abs(flip)) * (flip < 0 ? -baseSc : baseSc);
const cCore = flip < 0 ? '#9E2422' : (i % 2 ? '#EA4A30' : '#D6382A');
const cTip = flip < 0 ? '#C83A2E' : '#FE8044';
g.save();
g.globalAlpha = smooth(0, 0.10, p) * smooth(1, 0.88, p) * 0.94;
painterlyMaple(g, fx, fy, scX, baseSc, p * TAU + i * 1.1, cCore, cTip, (i + 1) % 3, 0.22);
g.restore();
}
}, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform2f(gl.getUniformLocation(prg, 'u_facePos'), lx + 8, ly - 32);
gl.uniform2f(gl.getUniformLocation(prg, 'u_handPos'), lx + 48, ly - 6);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
