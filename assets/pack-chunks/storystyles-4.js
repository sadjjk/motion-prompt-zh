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
const CELTIC_BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase, u_camX, u_camY;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<5;i++){v+=a*n2(p);p=m*p*2.03+vec2(3.1,1.7);a*=0.5;}return v;}
float celticSpiralBand(vec2 p, vec2 c, float rMax, float dir, float ph){
vec2 d=p-c; float r=length(d);
if(r>rMax||r<1.8) return 0.0;
float ang=atan(d.y,d.x)*dir+r*0.29-ph;
float s=cos(ang);
float twin=smoothstep(0.68,0.92,abs(s))-smoothstep(0.90,0.995,abs(s))*0.65;
float braid=smoothstep(0.55,0.95,cos(ang*5.0+r*0.6))*smoothstep(0.82,0.99,abs(s))*0.45;
float aura=smoothstep(0.25,0.95,s)*0.20;
return (twin*0.92+braid+aura)*smoothstep(rMax,rMax*0.22,r)*smoothstep(1.8,6.5,r);
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float wash=(fbm(p*0.035)-0.5)*0.08;
// 深孔雀松石水彩夜空 -> 远天青碧薄霭渐变
vec3 col=mix(vec3(0.038,0.222,0.256),vec3(0.115,0.388,0.410),smoothstep(0.0,62.0,p.y)+wash);
col=mix(col,vec3(0.475,0.705,0.655),smoothstep(48.0,108.0,p.y));
if(p.y<96.0){
  vec2 sc=floor(p/6.5),sf=fract(p/6.5)-0.5;
  float r=h12(sc);
  if(r>0.76){
    float tw=0.42+0.58*sin(u_phase*2.0+r*37.0);
    float star=exp(-dot(sf,sf)*48.0);
    if(r>0.93) star+=exp(-abs(sf.x)*26.0-abs(sf.y)*6.5)*0.55+exp(-abs(sf.y)*26.0-abs(sf.x)*6.5)*0.55;
    col+=vec3(0.98,0.96,0.82)*star*tw*(1.0-smoothstep(58.0,95.0,p.y));
  }
  float sp=celticSpiralBand(p,vec2(194.0+6.0*cos(u_phase),15.0),40.0,1.0,u_phase)
          +celticSpiralBand(p,vec2(296.0-6.0*sin(u_phase),24.0),47.0,-1.0,u_phase)
          +celticSpiralBand(p,vec2(520.0+4.0*cos(u_phase),24.0),36.0,-1.0,u_phase);
  vec2 ac=p-vec2(382.0,52.0);
  float ar=length(ac), aa=atan(ac.y,ac.x);
  float arcMask=smoothstep(62.0,70.0,ar)*(1.0-smoothstep(86.0,93.0,ar))*smoothstep(-1.35,-0.95,aa)*(1.0-smoothstep(0.15,0.45,aa));
  float arcEdge=exp(-pow((ar-68.5)/1.3,2.0))+exp(-pow((ar-85.5)/1.3,2.0));
  float arcKnot=smoothstep(0.45,0.92,abs(sin(aa*26.0+(ar-77.0)*0.45-u_phase*2.0)))*exp(-pow((ar-77.0)/6.2,2.0));
  float skyFade=1.0-smoothstep(66.0,96.0,p.y);
  vec3 tealGlow=vec3(0.42,0.82,0.75), goldInk=vec3(0.94,0.86,0.55);
  col+=mix(tealGlow,goldInk,0.68)*sp*0.58*skyFade;
  col+=(goldInk*(arcEdge*0.54+arcKnot*0.44)+tealGlow*arcMask*0.16)*skyFade;
}
// 远天绵延起伏的手绘水彩浅青白积云海
vec2 cp=vec2(p.x+u_camX*1.2+cos(u_phase)*4.0,p.y);
float cBase=64.0-16.0*exp(-pow((cp.x-135.0)/65.0,2.0))-14.0*exp(-pow((cp.x-505.0)/55.0,2.0));
float cBillow=cBase+(fbm(vec2(cp.x*0.024,1.3))-0.5)*22.0-abs(sin(cp.x*0.048+0.6))*7.0;
if(p.y>cBillow&&p.y<122.0){
  float cd=clamp((p.y-cBillow)/34.0,0.0,1.0);
  float cn=fbm(cp*vec2(0.035,0.075)+vec2(0.0,2.1));
  vec3 cCol=mix(vec3(0.82,0.90,0.86),mix(vec3(0.54,0.74,0.70),vec3(0.32,0.55,0.53),cd),smoothstep(0.06,0.68,cd+cn*0.25-0.12));
  col=mix(col,cCol,smoothstep(0.0,2.2,p.y-cBillow)*(1.0-smoothstep(104.0,122.0,p.y)));
}
// 左中远景像素级 FBM 水彩爱尔兰层峦高山与玄武岩阶梯峡谷（100% 自然手绘山石肌理，零生硬多边形块）
vec2 mp=vec2(p.x+u_camX*2.4,p.y+u_camY*0.8);
float rNoise=(fbm(vec2(mp.x*0.028,1.7))-0.5)*16.0+(fbm(vec2(mp.x*0.085,3.4))-0.5)*5.5;
float farMtn=22.0+pow(max(0.0,148.0-mp.x)*0.022,1.6)*14.0+max(0.0,mp.x-158.0)*0.11+44.0*smoothstep(254.0,348.0,mp.x)+rNoise*0.75;
if(mp.y>farMtn&&mp.x<362.0&&mp.y<132.0){
  float dy=mp.y-farMtn;
  float strata=fbm(mp*vec2(0.038,0.13));
  float crag=fbm(mp*vec2(0.24,0.045)+vec2(strata*1.4,0.0));
  // 第二阶中景陡直峡谷断崖台地脊线
  float EscarpY=40.0-5.0*exp(-pow((mp.x-252.0)/34.0,2.0))+max(0.0,205.0-mp.x)*0.32+52.0*smoothstep(286.0,312.0,mp.x)+(fbm(vec2(mp.x*0.06,5.1))-0.5)*7.5;
  float onCliff=smoothstep(EscarpY,EscarpY+3.5,mp.y)*smoothstep(182.0,206.0,mp.x)*(1.0-smoothstep(288.0,314.0,mp.x));
  // 水彩草坡（暖橄榄黄绿受光脊 + 深苔青绿山谷）
  vec3 meadow=mix(vec3(0.17,0.38,0.29),vec3(0.42,0.64,0.28),smoothstep(0.28,0.72,strata));
  meadow=mix(meadow,vec3(0.58,0.76,0.34),smoothstep(0.54,0.84,strata)*exp(-dy*0.032));
  // 顶部远峰裸露青灰岩面
  float upperRock=smoothstep(0.46,0.72,crag)*exp(-pow((dy-11.0)/9.0,2.0));
  meadow=mix(meadow,vec3(0.27,0.44,0.42),upperRock*0.72);
  // 刀劈玄武岩垂直裂隙断崖面 + 断崖顶缘翠绿草甸台地
  vec3 basalt=mix(vec3(0.10,0.23,0.25),vec3(0.27,0.44,0.42),smoothstep(0.26,0.74,crag));
  basalt=mix(basalt,vec3(0.44,0.60,0.56),smoothstep(0.66,0.90,crag)*0.65);
  float shelfGrass=exp(-pow((mp.y-EscarpY-2.2)/3.2,2.0))*onCliff;
  vec3 mCol=mix(meadow,basalt,onCliff*0.88);
  mCol=mix(mCol,vec3(0.48,0.70,0.31),shelfGrass*0.85);
  // 仅限左中景山谷与少女头顶后方的轻柔水彩山岚（绝不遮盖右侧村落）
  float mistZone=(1.0-smoothstep(235.0,285.0,mp.x))*exp(-pow((mp.y-82.0)/24.0,2.0));
  float mistN=smoothstep(0.36,0.78,fbm(vec2(mp.x*0.024-u_phase*0.16,mp.y*0.065)));
  mCol=mix(mCol,vec3(0.74,0.87,0.83),mistN*mistZone*0.62);
  col=mix(col,mCol,smoothstep(0.0,1.6,dy)*(1.0-smoothstep(336.0,360.0,mp.x)));
}
// 右下翡翠孔雀海湾：多层水彩波光笔触与星鹿流金倒影
if(p.y>=124.0&&p.x>185.0){
  float st=clamp((p.y-124.0)/84.0,0.0,1.0);
  float seaN=fbm(vec2(p.x*0.035,p.y*0.16));
  vec3 sc=mix(vec3(0.13,0.47,0.50),vec3(0.052,0.25,0.30),pow(st,0.85));
  sc=mix(sc,vec3(0.21,0.56,0.54),smoothstep(0.45,0.82,seaN)*0.35);
  float rip=sin(p.y*1.45-u_phase*2.0+seaN*5.2);
  float glt=smoothstep(0.48,0.94,rip);
  float stagX=352.0+32.0*cos(u_phase);
  float refl=exp(-pow((p.x-stagX)/(38.0+st*28.0),2.0))*(1.0-st*0.32);
  sc+=vec3(0.86,0.78,0.50)*refl*(0.15+0.28*glt);
  sc+=vec3(0.48,0.78,0.74)*glt*(0.20-st*0.07);
  col=sc;
}
// 右中景像素级 FBM 水彩沿海翠绿阶梯山坡与嶙峋玄武岩海岸断崖（彻底消灭平涂绿坡与条形码断崖）
float rHillTop=mix(118.0,65.0,smoothstep(248.0,456.0,mp.x))+10.0*smoothstep(502.0,545.0,mp.x)+(fbm(vec2(mp.x*0.042,4.2))-0.5)*7.5;
float rCliffBot=mix(154.0,157.0,smoothstep(280.0,360.0,mp.x))-23.0*smoothstep(396.0,420.0,mp.x)+(fbm(vec2(mp.x*0.12,6.8))-0.5)*6.0;
if(mp.x>242.0&&mp.y>rHillTop&&mp.y<rCliffBot){
  float hStrata=fbm(mp*vec2(0.045,0.16)+vec2(2.3,1.1));
  float hCrag=fbm(mp*vec2(0.28,0.055)+vec2(hStrata*1.3,0.0));
  float cliffLine=mix(120.0,113.0,smoothstep(385.0,430.0,mp.x))+(fbm(vec2(mp.x*0.09,8.2))-0.5)*4.5;
  vec3 slopeC=mix(vec3(0.18,0.40,0.27),vec3(0.44,0.66,0.29),smoothstep(0.25,0.72,hStrata));
  slopeC=mix(slopeC,vec3(0.60,0.78,0.36),smoothstep(0.55,0.85,hStrata)*0.78);
  // 草坡间自然裸露的风化青灰岩坎
  float outcrop=smoothstep(0.56,0.80,hCrag)*smoothstep(74.0,96.0,mp.y)*(1.0-smoothstep(106.0,118.0,mp.y));
  slopeC=mix(slopeC,vec3(0.32,0.48,0.45),outcrop*0.58);
  // 海岸玄武岩垂直裂隙峭壁
  vec3 seaCliff=mix(vec3(0.11,0.24,0.26),vec3(0.30,0.46,0.44),smoothstep(0.24,0.74,hCrag));
  seaCliff=mix(seaCliff,vec3(0.52,0.66,0.60),smoothstep(0.65,0.92,hCrag)*0.72);
  float isSeaCliff=smoothstep(cliffLine-1.2,cliffLine+3.2,mp.y);
  float lipMoss=exp(-pow((mp.y-cliffLine)/2.4,2.0));
  vec3 rCol=mix(slopeC,seaCliff,isSeaCliff*0.92);
  rCol=mix(rCol,vec3(0.48,0.72,0.31),lipMoss*0.75);
  // 崖脚海水拍岸湿润白沫过渡
  float surf=smoothstep(rCliffBot-4.5,rCliffBot-0.5,mp.y)*smoothstep(0.32,0.76,fbm(vec2(mp.x*0.18,mp.y*0.25)));
  rCol=mix(rCol,vec3(0.84,0.95,0.93),surf*0.75);
  col=mix(col,rCol,smoothstep(242.0,264.0,mp.x)*smoothstep(0.0,1.6,mp.y-rHillTop)*(1.0-smoothstep(rCliffBot-1.6,rCliffBot,mp.y)));
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const CELTIC_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_phase;
uniform vec2 u_girlFace, u_sealFace;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.04+vec2(1.9,2.7);a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 p=uv*vec2(539.0,208.0);
vec2 px=1.0/vec2(539.0,208.0);
float protect=max(exp(-dot(p-u_girlFace,p-u_girlFace)/340.0),exp(-dot(p-u_sealFace,p-u_sealFace)/210.0));
float f1=fbm(p*0.44), f2=fbm(p*0.44+vec2(5.2,3.7));
vec2 bleed=(vec2(f1,f2)-0.5)*0.40*(1.0-protect*0.90);
float seaMask=smoothstep(126.0,136.0,p.y)*smoothstep(225.0,265.0,p.x);
bleed.x+=sin(p.y*1.2-u_phase*2.0)*0.18*seaMask;
vec2 suv=clamp(uv+bleed*px,vec2(0.001),vec2(0.999));
vec3 c=texture(u_tex,suv).rgb;
// 轻柔水彩纸湿边微渗
vec3 wash=(texture(u_tex,clamp(suv+vec2(0.36,0.0)*px,0.001,0.999)).rgb
          +texture(u_tex,clamp(suv-vec2(0.36,0.0)*px,0.001,0.999)).rgb
          +texture(u_tex,clamp(suv+vec2(0.0,0.36)*px,0.001,0.999)).rgb
          +texture(u_tex,clamp(suv-vec2(0.0,0.36)*px,0.001,0.999)).rgb)*0.25;
c=mix(c,wash,0.15*(1.0-protect*0.88));
// 精准暖金星灵牡鹿与圣殿暖灯体积柔晕（仅提取暖金高光，绝不让白海豹/白雾/村落过曝泛白）
vec3 bloom=vec3(0.0);
for(int i=0;i<6;i++){
  float a=float(i)*1.0471975;
  vec2 dir=vec2(cos(a),sin(a));
  vec3 s=texture(u_tex,clamp(suv+dir*px*4.2,0.001,0.999)).rgb;
  float lum=dot(s,vec3(0.33,0.45,0.22));
  float warmMask=clamp((s.r+s.g)*0.55-s.b*0.72,0.0,1.0)*smoothstep(0.74,0.97,lum);
  bloom+=s*warmMask;
}
c+=bloom*0.032;
// 300g 冷压粗纹水彩纸凹凸光影与颜料沉淀颗粒
float tooth=(fbm(p*0.72)-0.5)*0.68+(n2(p*2.4)-0.5)*0.32;
float lum=dot(c,vec3(0.299,0.587,0.114));
float granWeight=(0.048+0.026*(1.0-abs(lum-0.45)*1.5))*(1.0-protect*0.62);
c+=tooth*granWeight;
c=mix(c,c*vec3(1.02,1.01,0.96)+vec3(0.010,0.015,0.012),0.35);
vec2 vig=uv-0.5;
c*=1.0-dot(vig,vig)*0.15;
fragColor=vec4(clamp(c,0.0,1.0),1.0);
}`;
function carvedReliefSpiral(g, cx, cy, rMax, rMin, a0, turns, dir, wBand, cGroove, cStone, cHi) {
const pts = spiralPts(cx, cy, rMax, rMin, a0, turns, dir, 40);
g.save(); g.lineCap = 'round';
g.strokeStyle = cGroove; g.lineWidth = wBand + 2.4;
g.translate(1.1, 1.3); poly(g, pts, false); g.stroke();
g.translate(-1.1, -1.3);
g.strokeStyle = cStone; g.lineWidth = wBand; poly(g, pts, false); g.stroke();
g.strokeStyle = cHi; g.lineWidth = Math.max(0.8, wBand * 0.36);
g.translate(-0.65, -0.75); poly(g, pts, false); g.stroke();
g.restore();
}
function doubleSpiral(g, cx, cy, rMax, rMin, a0, turns, dir, cOuter, cInner, wOut = 2.6, wIn = 1.1) {
const pts = spiralPts(cx, cy, rMax, rMin, a0, turns, dir, 36);
g.lineCap = 'round';
g.strokeStyle = cOuter; g.lineWidth = wOut; poly(g, pts, false); g.stroke();
g.strokeStyle = cInner; g.lineWidth = wIn; poly(g, pts, false); g.stroke();
}
function triskeleMotif(g, cx, cy, r, col, lw, rotOff = 0) {
g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
for (let i = 0; i < 3; i++) {
const a = (i / 3) * TAU - Math.PI / 2 + rotOff;
poly(g, spiralPts(cx + Math.cos(a) * r * 0.46, cy + Math.sin(a) * r * 0.46, r * 0.46, 1.0, a + Math.PI, 1.55, 1, 22), false);
g.stroke();
}
}
function celticBraidArc(g, cx, cy, r, a0, a1, segs, amp, colA, colB, lw, grooveC = null) {
g.lineCap = 'round';
if (grooveC) {
g.strokeStyle = grooveC; g.lineWidth = lw * 2.5 + amp * 1.1;
g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
}
for (let s = 0; s < 2; s++) {
g.strokeStyle = s ? colA : colB; g.lineWidth = lw;
g.beginPath();
for (let i = 0; i <= segs; i++) {
const t = i / segs, a = mix(a0, a1, t);
const rr = r + Math.sin(t * Math.PI * 16 + s * Math.PI) * amp;
const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
i ? g.lineTo(px, py) : g.moveTo(px, py);
}
g.stroke();
}
}
function drawCelticCottage(g, hx, hy, sc, seed, hasChimney = true) {
g.save(); g.translate(hx, hy); g.scale(sc, sc);
gouache(g, 0, 7.5, 13, 2.8, 0, 'rgba(24,48,36,0.48)', seed, 0.2);
g.fillStyle = '#73847B'; poly(g, [[-9.5, -2.2], [3.2, -2.2], [3.2, 7.2], [-9.5, 7.2]]); g.fill();
g.fillStyle = '#3D524B'; poly(g, [[3.2, -2.2], [10.4, -2.2], [10.4, 7.2], [3.2, 7.2]]); g.fill();
g.fillStyle = '#536860'; poly(g, [[3.2, -2.2], [6.8, -8.8], [10.4, -2.2]]); g.fill();
for (let i = 0; i < 18; i++) {
const sx = -8.5 + rnd(seed + i, 1) * 17.5, sy = -1.2 + rnd(seed + i, 2) * 7.2;
g.fillStyle = sx < 3 ? (i % 2 ? '#93A398' : '#566860') : (i % 2 ? '#546A62' : '#2B3E38');
g.beginPath(); g.ellipse(sx, sy, 1.1 + rnd(seed, i) * 0.7, 0.65, 0, 0, TAU); g.fill();
}
if (hasChimney) {
g.fillStyle = '#62756C'; g.fillRect(-2.4, -13.2, 3.4, 6.2);
g.fillStyle = '#394C46'; g.fillRect(-0.2, -13.2, 1.4, 6.2);
g.fillStyle = '#83948A'; g.fillRect(-2.8, -13.6, 4.2, 1.1);
}
g.fillStyle = '#2B3A32'; poly(g, [[-11.2, -1.0], [-2.8, -10.2], [7.2, -10.0], [11.6, -1.0]]); g.fill();
const thatchFront = dense([[-11.4, -1.4], [-7.2, -6.2], [-3.0, -10.2], [1.2, -5.8], [4.6, -1.4]], 3);
g.fillStyle = '#AA8E52'; poly(g, thatchFront); g.fill();
const thatchSide = dense([[-3.0, -10.2], [6.8, -9.8], [11.6, -1.5], [4.2, -1.4]], 3);
g.fillStyle = '#7D6538'; poly(g, thatchSide); g.fill();
bristle(g, [[-9.5, -2.2], [-2.8, -9.2]], 5.5, '#CFAF68', 0.55, 6, seed + 11);
bristle(g, [[0.5, -8.8], [8.5, -2.2]], 6.0, '#5A4726', 0.48, 6, seed + 17);
gouache(g, -1.5, -8.8, 3.8, 1.4, -0.15, 'rgba(104,142,62,0.55)', seed + 23, 0.25);
softGlow(g, -4.2, 2.8, 6.5, [255, 206, 102], 0.42);
g.fillStyle = '#3B2818'; g.fillRect(-2.0, 2.2, 2.6, 5.0);
g.fillStyle = '#F5B856'; g.fillRect(-1.5, 2.8, 1.6, 3.8);
g.fillStyle = '#FFE694'; g.fillRect(-6.8, 1.2, 2.8, 3.0); g.fillRect(5.4, 1.4, 2.2, 2.6);
g.strokeStyle = '#38463E'; g.lineWidth = 0.55;
g.strokeRect(-6.8, 1.2, 2.8, 3.0); g.strokeRect(5.4, 1.4, 2.2, 2.6);
g.restore();
}
function drawHeather(g, cx, cy, rx, ry, stalks, seed) {
g.lineCap = 'round';
for (let i = 0; i < stalks; i++) {
const bx = cx + (rnd(seed + i, 1) - 0.5) * rx, by = cy + (rnd(seed + i, 2) - 0.5) * ry;
const h = 8 + rnd(seed + i, 3) * 12, lean = (rnd(seed + i, 4) - 0.5) * 7;
g.strokeStyle = i % 3 === 0 ? '#244624' : i % 2 ? '#365E2E' : '#4E7C38'; g.lineWidth = 0.9;
g.beginPath(); g.moveTo(bx, by + 3.5); g.quadraticCurveTo(bx + lean * 0.45, by - h * 0.45, bx + lean, by - h); g.stroke();
for (let b = 0; b < 6; b++) {
const t = 0.22 + (b / 6) * 0.78;
const fx = bx + lean * t + (rnd(seed + i * 7 + b, 5) - 0.5) * 2.4, fy = by - h * t;
g.fillStyle = (i + b) % 4 === 0 ? '#F2A8D0' : (i + b) % 3 === 0 ? '#CF68A0' : (i + b) % 2 ? '#9E3C74' : '#6E2452';
g.beginPath(); g.arc(fx, fy, 0.72 + rnd(seed + b, 6) * 0.68, 0, TAU); g.fill();
}
}
}
function drawSnowdrop(g, x, y, sw, sc = 1) {
g.save(); g.translate(x, y); g.scale(sc, sc);
g.strokeStyle = '#2A5226'; g.lineWidth = 1.05; g.lineCap = 'round';
g.beginPath(); g.moveTo(-2.5, 14.5); g.quadraticCurveTo(-3.5, 8, -5.2, 4.5);
g.moveTo(0, 14.5); g.quadraticCurveTo(sw * 0.4, 2.5, sw + 4.2, 1.0); g.stroke();
g.save(); g.translate(sw + 4.4, 1.5); g.rotate(sw * 0.06);
g.fillStyle = '#4B7C38'; g.beginPath(); g.ellipse(0, -0.3, 1.2, 1.5, 0, 0, TAU); g.fill();
g.fillStyle = '#F9FCF6'; g.strokeStyle = '#9EB6AC'; g.lineWidth = 0.36;
for (const [ang, ox, oy] of [[-0.40, -0.5, 3.1], [0.40, 0.5, 3.1], [0, 0, 3.4]]) {
g.save(); g.rotate(ang);
g.beginPath(); g.ellipse(ox, oy, 1.38, 3.1, 0, 0, TAU); g.fill(); g.stroke();
if (ang === 0) {
g.fillStyle = '#72A458'; g.beginPath(); g.arc(0, 4.8, 0.55, 0, TAU); g.fill();
g.fillStyle = '#F9FCF6';
}
g.restore();
}
g.restore(); g.restore();
}
const GIRL_FACE = new Path2D('M 6.5 -22.2 C 9.8 -21.5, 11.2 -18.2, 11.2 -14.8 C 11.2 -13.4, 11.0 -12.4, 11.7 -11.4 C 12.6 -10.2, 13.8 -9.5, 13.7 -8.5 C 13.6 -7.6, 12.4 -7.1, 11.8 -6.7 C 12.5 -6.0, 12.6 -5.3, 11.9 -4.7 C 12.4 -4.1, 12.2 -3.3, 11.5 -2.8 C 11.1 -2.2, 11.6 -0.8, 10.5 0.7 C 8.9 2.5, 4.6 2.8, 0.4 1.3 C -4.8 -0.8, -7.8 -8.5, -6.2 -17.5 C -4.6 -21.8, 1.2 -23.2, 6.5 -22.2 Z');
const GIRL_FACE_LINE = new Path2D('M 10.5 -18.6 C 11.1 -16.8, 11.2 -14.8, 11.2 -14.8 C 11.2 -13.4, 11.0 -12.4, 11.7 -11.4 C 12.6 -10.2, 13.8 -9.5, 13.7 -8.5 C 13.6 -7.6, 12.4 -7.1, 11.8 -6.7 C 12.5 -6.0, 12.6 -5.3, 11.9 -4.7 C 12.4 -4.1, 12.2 -3.3, 11.5 -2.8 C 11.1 -2.2, 11.6 -0.8, 10.5 0.7 C 8.9 2.4, 5.0 2.7, 1.0 1.5');
function lushCurlStrand(g, pts, w0, wMid, fillC, shadeC = null, hiC = null) {
const sm = dense(pts, 7);
const polyPts = ribbon(sm, q => q < 0.36 ? mix(w0, wMid, q / 0.36) : wMid * Math.pow(Math.max(0, 1 - (q - 0.36) / 0.64), 0.74));
g.fillStyle = fillC; poly(g, polyPts); g.fill();
if (shadeC) { g.strokeStyle = shadeC; g.lineWidth = 0.48; g.stroke(); }
if (hiC && sm.length > 6) {
g.strokeStyle = hiC; g.lineWidth = Math.max(0.55, wMid * 0.16);
g.beginPath();
for (let i = 2; i < sm.length - 3; i++) {
i === 2 ? g.moveTo(sm[i][0], sm[i][1] - 0.45) : g.lineTo(sm[i][0], sm[i][1] - 0.45);
}
g.stroke();
}
}
CELLS[5] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const camX = Math.sin(ph), camY = Math.cos(ph);
const mx = camX * 5.6, my = camY * 1.5;
const gx = 180 + mx, gy = 94 + my + Math.sin(ph) * 1.1;
const sealX = 223 + mx, sealY = 149 + my;
glCompose(k, 'ss06_celtic_post_v2', CELTIC_POST_FRAG, g => {
glLayer(g, 'ss06_celtic_bg_v9', CELTIC_BG_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform1f(gl.getUniformLocation(prg, 'u_camX'), camX);
gl.uniform1f(gl.getUniformLocation(prg, 'u_camY'), camY);
}, fb => {
const sg = fb.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#0B3A42'); sg.addColorStop(0.52, '#7AB0A2'); sg.addColorStop(1, '#0E424A');
fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
}, 2);
const farRealm = sprite('ss06_far_realm_v10', CW + 36, CH + 12, fg => {
fg.translate(18, 6);
bristle(fg, [[218, 45], [221, 90]], 12, 'rgba(116,154,142,0.32)', 0.35, 8, 41);
bristle(fg, [[264, 41], [267, 94]], 14, 'rgba(124,162,150,0.34)', 0.36, 9, 43);
fg.fillStyle = '#1E3838';
for (const [rx, ry, rw, rh] of [[248, 37, 3.0, 5.2], [253, 37, 2.2, 4.0], [279, 41, 2.2, 4.6], [283, 42, 1.8, 3.6], [260, 104, 5.5, 11], [296, 98, 7.5, 16]]) {
poly(fg, [[rx - rw * 0.5, ry], [rx - rw * 0.35, ry - rh], [rx + rw * 0.35, ry - rh + 1.2], [rx + rw * 0.5, ry]]); fg.fill();
}
const rCx = 462, rCy = 55;
fg.strokeStyle = '#233B38'; fg.lineWidth = 14.6;
fg.beginPath(); fg.arc(rCx + 1.8, rCy + 1.2, 30, Math.PI * 0.77, Math.PI * 2.23); fg.stroke();
fg.strokeStyle = '#5D7A6B'; fg.lineWidth = 12.4;
fg.beginPath(); fg.arc(rCx, rCy, 30, Math.PI * 0.77, Math.PI * 2.23); fg.stroke();
fg.strokeStyle = '#9AB28A'; fg.lineWidth = 1.3;
fg.beginPath(); fg.arc(rCx - 0.6, rCy - 0.6, 35.6, Math.PI * 0.80, Math.PI * 2.20); fg.stroke();
fg.beginPath(); fg.arc(rCx, rCy, 24.3, Math.PI * 0.80, Math.PI * 2.20); fg.stroke();
celticBraidArc(fg, rCx, rCy, 30, Math.PI * 0.80, Math.PI * 2.20, 72, 3.1, '#EDD68A', '#B29046', 1.55, 'rgba(34,54,48,0.68)');
for (const ma of [1.25, 1.55, 1.85, 2.15]) {
gouache(fg, rCx + Math.cos(-ma) * 35.5, rCy + Math.sin(-ma) * 35.5, 5.5, 2.4, -ma + 1.5, '#6B9842', ma * 30, 0.28);
}
for (const [sx, sy, sw, sh] of [[342, 96, 6.5, 15], [372, 88, 7.5, 18], [398, 79, 8.5, 21], [418, 74, 9.5, 23], [463, 71, 11.5, 26], [516, 68, 12, 28], [534, 75, 9.5, 22]]) {
fg.fillStyle = '#253E3B'; poly(fg, [[sx - sw * 0.5, sy], [sx - sw * 0.36, sy - sh], [sx + sw * 0.3, sy - sh + 2.2], [sx + sw * 0.5, sy]]); fg.fill();
fg.fillStyle = '#5F7E72'; poly(fg, [[sx - sw * 0.36, sy - sh], [sx + sw * 0.08, sy - sh + 1.2], [sx + sw * 0.12, sy], [sx - sw * 0.5, sy]]); fg.fill();
gouache(fg, sx - sw * 0.1, sy - sh + 1.2, sw * 0.35, 1.8, 0.1, '#6E9A44', sx, 0.25);
carvedReliefSpiral(fg, sx - 0.5, sy - sh * 0.46, sw * 0.34, 0.7, 0.5, 1.35, 1, 0.9, 'rgba(30,48,44,0.7)', '#C8B474', '#EFE2A6');
}
for (const [bx, by, br] of [[318, 104, 4.5], [362, 98, 5.2], [380, 95, 4.8], [438, 94, 5.0], [446, 96, 4.2], [526, 96, 5.5]]) {
gouache(fg, bx, by, br * 1.4, br, 0, '#234828', bx * 3, 0.28);
gouache(fg, bx - 0.8, by - 0.8, br, br * 0.7, 0, '#4C7C36', bx * 5, 0.25);
}
const pathPts = dense([[468, 103], [438, 106], [412, 115], [394, 129]], 5);
bristle(fg, pathPts, 5.6, '#8C9A8E', 0.65, 7, 81);
for (let i = 0; i < pathPts.length; i += 2) {
fg.fillStyle = i % 4 === 0 ? '#B6C2B6' : '#6D7E74';
fg.beginPath(); fg.ellipse(pathPts[i][0], pathPts[i][1], 2.2, 0.95, -0.2, 0, TAU); fg.fill();
}
const tx = 486, ty = 99;
softGlow(fg, tx, ty - 2, 30, [255, 214, 116], 0.34);
fg.fillStyle = '#3A4F47'; fg.fillRect(tx - 36, ty - 9, 72, 12.5);
fg.fillStyle = '#5D7369'; fg.fillRect(tx - 28, ty - 9, 56, 12.5);
for (let a = -4; a <= 4; a++) {
const ax = tx + a * 7.4, aw = a === 0 ? 3.2 : 2.2;
fg.fillStyle = a === 0 ? '#FFF0A8' : '#FFD878';
fg.beginPath(); fg.arc(ax, ty - 3.8, aw, Math.PI, 0); fg.fill(); fg.fillRect(ax - aw, ty - 3.8, aw * 2, 6.8);
fg.strokeStyle = '#32443D'; fg.lineWidth = 0.85; fg.strokeRect(ax - aw, ty - 4.2, aw * 2, 7.2);
}
const dome = dense([[tx - 42, ty - 8], [tx - 26, ty - 17.5], [tx, ty - 22.5], [tx + 26, ty - 17.5], [tx + 42, ty - 8]], 5);
fg.fillStyle = '#6B684C'; poly(fg, dome); fg.fill();
bristle(fg, [[tx - 36, ty - 9], [tx, ty - 21.5], [tx + 36, ty - 9]], 6.5, '#9E9364', 0.45, 9, 89);
celticBraidArc(fg, tx, ty + 31, 40, -Math.PI * 0.67, -Math.PI * 0.33, 30, 1.3, '#E8D084', '#8C7A4E', 0.95);
fg.strokeStyle = '#D6C27E'; fg.lineWidth = 1.05; poly(fg, dome); fg.stroke();
fg.fillStyle = '#566A60'; poly(fg, [[tx - 9, ty - 21.5], [tx, ty - 26], [tx + 9, ty - 21.5]]); fg.fill();
fg.strokeStyle = '#C8D4CC'; fg.lineWidth = 1.15;
fg.beginPath(); fg.moveTo(tx - 6.5, ty - 23); fg.lineTo(tx - 6.5, ty - 38); fg.moveTo(tx + 6.5, ty - 23); fg.lineTo(tx + 6.5, ty - 37); fg.stroke();
for (const [hx, hy, sc, sd, chm] of [
[268, 118, 0.66, 101, false], [288, 112, 0.80, 107, true], [310, 108, 0.90, 113, true],
[330, 111, 0.96, 127, false], [350, 108, 1.16, 131, true], [393, 98, 1.00, 137, true],
[415, 97, 0.90, 149, true], [431, 99, 0.76, 157, false]
]) drawCelticCottage(fg, hx, hy, sc, sd, chm);
for (const wall of [
[[296, 117], [326, 118], [362, 117], [386, 115]],
[[376, 104], [404, 105], [434, 104]],
[[444, 109], [488, 110], [536, 111]]
]) {
const wp = dense(wall, 5);
fg.strokeStyle = '#364A42'; fg.lineWidth = 2.1; poly(fg, wp, false); fg.stroke();
for (let i = 0; i < wp.length; i++) {
fg.fillStyle = i % 2 ? '#8D9C92' : '#65766C';
fg.beginPath(); fg.arc(wp[i][0], wp[i][1] - 0.5, 0.95, 0, TAU); fg.fill();
}
}
bristle(fg, [[304, 121], [308, 152]], 10, 'rgba(130,158,146,0.34)', 0.36, 7, 161);
bristle(fg, [[352, 121], [355, 154]], 12, 'rgba(136,164,152,0.36)', 0.38, 8, 163);
bristle(fg, [[276, 120], [394, 122]], 6.5, '#78A646', 0.72, 12, 167);
bristle(fg, [[416, 113], [546, 114]], 5.5, '#74A244', 0.68, 10, 173);
for (const [rx, ry, rw, rh] of [[316, 155, 10, 8], [352, 159, 19, 15], [394, 149, 13, 10], [490, 157, 20, 13], [526, 152, 13, 9]]) {
fg.fillStyle = '#193032'; poly(fg, [[rx - rw, ry + rh], [rx - rw * 0.42, ry - rh], [rx + rw * 0.28, ry - rh * 0.52], [rx + rw, ry + rh]]); fg.fill();
fg.fillStyle = '#4B6B63'; poly(fg, [[rx - rw * 0.88, ry + rh], [rx - rw * 0.42, ry - rh], [rx + rw * 0.05, ry + rh]]); fg.fill();
gouache(fg, rx - rw * 0.22, ry - rh * 0.38, rw * 0.36, rh * 0.26, -0.28, '#629042', rx * 3, 0.24);
bristle(fg, [[rx - rw * 1.05, ry + rh * 0.88], [rx + rw * 1.05, ry + rh * 0.88]], 3.2, 'rgba(232,250,246,0.72)', 0.72, 7, rx * 5);
}
bristle(fg, [[274, 151], [342, 156], [406, 149]], 4.8, 'rgba(236,252,248,0.68)', 0.70, 12, 205);
for (let f = 0; f < 56; f++) {
const fx0 = 274 + rnd(f, 81) * 138, fy0 = 148 + rnd(f, 82) * 12;
fg.fillStyle = f % 2 ? 'rgba(242,254,250,0.72)' : 'rgba(186,232,226,0.52)';
fg.beginPath(); fg.arc(fx0, fy0, 0.65 + rnd(f, 83) * 1.35, 0, TAU); fg.fill();
}
});
g.drawImage(farRealm, -18 - camX * 2.4, -6 - camY * 0.8, CW + 36, CH + 12);
const fxShift = -camX * 2.4, fyShift = -camY * 0.8;
const falls = [
[[236, 48], [228, 56], [218, 63], [212, 74]],
[[252, 46], [262, 57], [268, 78], [274, 105]],
[[260, 56], [265, 76], [269, 104]]
];
for (let fi = 0; fi < falls.length; fi++) {
const pts = dense(falls[fi].map(p => [p[0] + fxShift, p[1] + fyShift]), 5);
const w0 = fi === 1 ? 1.7 : 1.2, w1 = fi === 1 ? 3.8 : 2.3;
inkStroke(g, pts, w0, (w0 + w1) * 0.52, w1, 'rgba(212,240,234,0.54)');
for (let s = 0; s < 6; s++) {
const p = ((s / 6) + (u / CYC) * 2) % 1;
const idx = Math.min(pts.length - 1, Math.floor(p * pts.length));
const al = Math.sin(p * Math.PI) * 0.78;
g.fillStyle = `rgba(246,254,250,${al.toFixed(3)})`;
g.beginPath(); g.ellipse(pts[idx][0] + Math.sin(p * 10 + s) * 0.8, pts[idx][1], 0.85, 2.2, -0.18, 0, TAU); g.fill();
}
}
softGlow(g, 271 + fxShift, 104 + fyShift, 14, [206, 236, 230], 0.30 + 0.08 * Math.sin(ph * 2));
const valleyMist = sprite('ss06_valley_mist_v4', 220, 74, mg => {
for (const [cx, cy, rx, ry, al] of [[58, 36, 52, 18, 0.36], [116, 42, 62, 20, 0.40], [168, 38, 46, 16, 0.28]]) {
for (let i = 0; i < 10; i++) {
gouache(mg, cx + (rnd(i + cx, 1) - 0.5) * rx, cy + (rnd(i + cy, 2) - 0.5) * ry, 22 + rnd(i, 3) * 18, 7 + rnd(i, 4) * 6, 0, `rgba(204,232,226,${(al * 0.32).toFixed(3)})`, i + cx, 0.22);
}
}
});
g.save();
const mDrift = Math.sin(ph) * 14;
g.globalAlpha = 0.78 + 0.14 * Math.cos(ph);
g.drawImage(valleyMist, 68 + mDrift * 0.7, 50 + Math.cos(ph) * 2.0, 220, 74);
g.globalAlpha = 0.62 + 0.12 * Math.sin(ph);
g.drawImage(valleyMist, 84 - mDrift * 0.6, 70 - Math.sin(ph) * 1.8, 205, 68);
g.restore();
g.lineCap = 'round';
for (const [sx0, sy0, sc, off] of [[287, 101, 0.78, 0.4], [309, 96, 0.88, 0], [348, 93, 1.15, 1.1], [392, 85, 0.96, 2.2], [414, 85, 0.86, 3.1], [506, 82, 0.92, 4.0]]) {
for (let pass = 0; pass < 2; pass++) {
g.strokeStyle = pass ? 'rgba(244,252,248,0.48)' : 'rgba(202,230,224,0.28)';
g.lineWidth = (pass ? 1.9 : 3.9) * sc;
g.beginPath();
for (let i = 0; i <= 16; i++) {
const q = i / 16;
const px = sx0 + fxShift + Math.sin(q * 4.6 - ph * 2 + off) * (1.8 + q * 6.5) + q * q * 13;
const py = sy0 + fyShift - q * 31 * sc;
i ? g.lineTo(px, py) : g.moveTo(px, py);
}
g.stroke();
}
}
softGlow(g, 462 + fxShift, 55 + fyShift, 34, [238, 218, 138], 0.15 + 0.09 * Math.cos(ph));
const stagPos = a => [350 + Math.cos(a) * 33 + Math.sin(a * 2) * 6.5, 49 - Math.sin(a) * 10 + Math.cos(a * 2) * 2.2];
const [stagX, stagY] = stagPos(ph);
const stagPitch = clamp((-10 * Math.cos(ph) - 4.5 * Math.sin(ph * 2)) * 0.011, -0.20, 0.16) - 0.05;
g.save();
for (let band = 0; band < 3; band++) {
g.strokeStyle = band === 1 ? 'rgba(255,242,182,0.52)' : 'rgba(154,238,220,0.34)';
g.lineWidth = band === 1 ? 1.5 : 2.6;
g.beginPath();
for (let s = 0; s <= 20; s++) {
const q = s / 20, [tx, ty] = stagPos(ph - q * 1.38);
const wy = ty + 4 + (band - 1) * 3.5 + Math.sin(q * 7.2 - ph * 2 + band * 1.4) * (2.8 + q * 8.5) + q * 10;
s ? g.lineTo(tx - 24 - q * 38, wy) : g.moveTo(tx - 24, wy);
}
g.stroke();
}
for (let i = 1; i <= 30; i++) {
const p = i / 30, [tx, ty] = stagPos(ph - p * 1.48);
const jx = tx - 22 - p * 42 + Math.cos(ph * 2 + i * 1.7) * 5.5 * p;
const jy = ty + 4 + p * 11 + Math.sin(ph * 2 + i * 2.1) * 6.5 * p;
const al = Math.pow(1 - p, 1.2) * 0.92;
g.fillStyle = i % 3 === 0 ? `rgba(176,248,232,${al.toFixed(3)})` : `rgba(255,244,182,${al.toFixed(3)})`;
g.beginPath(); g.arc(jx, jy, 0.75 + (1 - p) * 1.75, 0, TAU); g.fill();
}
g.restore();
g.save(); g.translate(stagX, stagY); g.rotate(stagPitch); g.scale(1.14, 1.14);
softGlow(g, 2, -4, 62, [248, 234, 162], 0.42 + 0.08 * Math.sin(ph * 2));
const runA = ph * 2, sF1 = Math.sin(runA), sF2 = Math.sin(runA + 1.15), sB1 = -Math.sin(runA + 0.35), sB2 = -Math.sin(runA + 1.5);
const drawStagLeg = (ox, oy, hipA, kneeBend, len1, len2, alpha) => {
const kx = ox + Math.sin(hipA) * len1, ky = oy + Math.cos(hipA) * len1;
const fx = kx + Math.sin(hipA + kneeBend) * len2, fy = ky + Math.cos(hipA + kneeBend) * len2;
inkStroke(g, [[ox, oy], [kx, ky], [fx, fy]], 3.6, 2.0, 0.9, `rgba(254,244,190,${alpha.toFixed(3)})`);
g.fillStyle = `rgba(255,252,224,${alpha.toFixed(3)})`; g.beginPath(); g.arc(fx, fy, 1.2, 0, TAU); g.fill();
};
drawStagLeg(17, 7, 0.54 + sF2 * 0.55, -0.45 - Math.max(0, -sF2) * 0.7, 11.5, 11.5, 0.56);
drawStagLeg(-22, 9, -0.45 + sB2 * 0.52, 0.38 + Math.max(0, sB2) * 0.6, 12.5, 11.5, 0.56);
const bodyP = new Path2D('M -30 8.5 C -23 -2.5, -10 -1.5, 6 -3.5 C 14 -4.5, 18.5 -14, 22 -23.5 C 23.5 -26.5, 27 -27, 30 -25 C 33.5 -23, 38.5 -21, 38.8 -19.2 C 38.2 -16.6, 33.2 -15.5, 28.8 -15.8 C 27.5 -7.5, 27.2 2.5, 19.8 10.5 C 10.5 14, -7 10.8, -24 13.5 C -32 14, -37 9.5, -42 3.5 C -36.5 4.2, -32.5 6.2, -30 8.5 Z');
const sgDeer = g.createLinearGradient(-34, -24, 36, 14);
sgDeer.addColorStop(0, 'rgba(182,244,224,0.36)'); sgDeer.addColorStop(0.48, 'rgba(248,238,176,0.52)'); sgDeer.addColorStop(1, 'rgba(255,250,212,0.72)');
g.fillStyle = sgDeer; g.fill(bodyP);
g.save(); g.clip(bodyP);
doubleSpiral(g, 13.5, 2.5, 8.6, 1.1, 0.2 + ph * 0.5, 1.85, 1, 'rgba(255,250,208,0.96)', 'rgba(150,226,204,0.55)', 1.5, 0.55);
doubleSpiral(g, -17.5, 6.2, 8.2, 1.1, 1.8 - ph * 0.5, 1.85, -1, 'rgba(255,250,208,0.94)', 'rgba(150,226,204,0.55)', 1.45, 0.55);
doubleSpiral(g, -2.2, 3.8, 5.6, 0.9, -0.8 + ph * 0.5, 1.55, 1, 'rgba(255,248,198,0.90)', 'rgba(150,226,204,0.5)', 1.3, 0.45);
g.strokeStyle = 'rgba(255,248,202,0.90)'; g.lineWidth = 1.15;
g.beginPath();
g.moveTo(-11, 0); g.bezierCurveTo(-4, -3, 3, 10, 10, -2);
g.moveTo(-12, 8.5); g.bezierCurveTo(-4, 11.5, 4, 7.5, 11, 9.5);
g.moveTo(16, -4); g.bezierCurveTo(21, -9, 20, -16, 25, -21);
g.moveTo(20, -1); g.bezierCurveTo(25, -7, 24, -14, 27, -18);
g.stroke();
g.restore();
g.strokeStyle = 'rgba(255,252,216,0.96)'; g.lineWidth = 1.55; g.stroke(bodyP);
g.fillStyle = 'rgba(255,248,204,0.88)';
poly(g, [[22.5, -24.2], [17.2, -27.2], [20.4, -22.2]]); g.fill();
g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(30.2, -20.6, 1.45, 0.92, -0.18, 0, TAU); g.fill();
drawStagLeg(19.5, 7.5, 0.54 + sF1 * 0.58, -0.45 - Math.max(0, -sF1) * 0.75, 12, 12, 0.95);
drawStagLeg(-23.5, 10, -0.45 + sB1 * 0.56, 0.38 + Math.max(0, sB1) * 0.65, 13, 12, 0.95);
g.lineCap = 'round';
g.strokeStyle = 'rgba(208,244,222,0.62)'; g.lineWidth = 1.25;
g.beginPath();
g.moveTo(25.2, -24.5); g.bezierCurveTo(16, -32, 0, -35, -18, -30);
g.moveTo(16, -29.8); g.quadraticCurveTo(17, -36, 12.5, -37.2);
g.moveTo(5, -32.2); g.quadraticCurveTo(4.5, -38, -1, -38.2);
g.stroke();
g.strokeStyle = 'rgba(255,250,210,0.98)'; g.lineWidth = 1.65;
g.beginPath();
g.moveTo(23.8, -24.2); g.bezierCurveTo(13, -31, -6, -33.5, -25, -27.5);
g.moveTo(18, -27.5); g.quadraticCurveTo(21, -33.5, 17, -35.5);
g.moveTo(9, -30.2); g.quadraticCurveTo(9.5, -36.8, 4, -37.5);
g.moveTo(-2, -31.0); g.quadraticCurveTo(-3, -37.2, -9, -36.8);
g.moveTo(-13, -29.8); g.quadraticCurveTo(-16, -35.2, -21, -34.2);
g.stroke();
for (const [ax, ay, ar] of [[-25, -25.2, 3.0], [17, -33.6, 2.2], [4, -35.6, 2.3], [-9, -34.8, 2.2], [-21, -32.4, 2.0]]) {
poly(g, spiralPts(ax, ay, ar, 0.55, 1.2, 1.2, 1, 14), false); g.stroke();
}
g.restore();
for (const [bx, by, sc, off] of [[442, 132, 1.12, 0.3], [478, 136, 0.80, 1.7]]) {
const heave = Math.sin(ph * 2 + off) * 3.4, roll = Math.cos(ph * 2 + off) * 0.082;
g.save(); g.translate(bx + fxShift * 0.5, by + heave); g.scale(sc, sc); g.rotate(roll);
gouache(g, 0, 5.2, 14, 2.2, 0, 'rgba(18,52,56,0.55)', bx, 0.2);
g.fillStyle = '#5C3922'; g.strokeStyle = '#2B190E'; g.lineWidth = 0.78;
poly(g, dense([[-15.5, -2], [-12, 4.6], [12, 4.6], [15.5, -2], [13.5, -6.8], [11.2, -1], [-11.2, -1], [-13.5, -6.8]], 3)); g.fill(); g.stroke();
g.strokeStyle = '#7C5838'; g.lineWidth = 0.5;
g.beginPath(); g.moveTo(-11, 1.8); g.lineTo(11, 1.8); g.stroke();
g.strokeStyle = '#3E2616'; g.lineWidth = 1.25; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.stroke();
g.strokeStyle = 'rgba(92,72,50,0.55)'; g.lineWidth = 0.45;
g.beginPath(); g.moveTo(0, -21); g.lineTo(-12, -1); g.moveTo(0, -21); g.lineTo(12, -1); g.stroke();
const sailBillow = 2.2 + Math.sin(ph * 2 + off) * 1.1;
const sailP = new Path2D(`M -9.5 -18.5 L 9.5 -18.5 C ${(9.5 + sailBillow).toFixed(1)} -11.5, ${(9.5 + sailBillow).toFixed(1)} -6, 8.5 -3 L -8.5 -3 C ${(-8.5 + sailBillow * 0.6).toFixed(1)} -7, ${(-8.5 + sailBillow * 0.6).toFixed(1)} -12, -9.5 -18.5 Z`);
g.fillStyle = '#EFE5CE'; g.fill(sailP); g.strokeStyle = '#8C734E'; g.lineWidth = 0.68; g.stroke(sailP);
doubleSpiral(g, 0.8, -10.8, 5.5, 0.85, 0.3, 1.55, 1, '#A88240', '#EFE5CE', 1.3, 0.45);
g.restore();
}
for (let row = 0; row < 3; row++) {
const span = 112, shift = ((u / CYC) * span * (row === 1 ? -1 : 1) + span) % span;
const baseY = 155 + row * 18.2 + Math.sin(ph * 2 + row * 1.2) * 3.6;
const rScale = 0.80 + row * 0.22;
for (let c = -1; c < 5; c++) {
const wx = 226 + c * span - shift + row * 24;
if (wx < 195 || wx > 565) continue;
const fade = clamp(Math.min((wx - 195) / 34, (565 - wx) / 26), 0, 1);
const al = (0.44 + row * 0.17) * fade;
g.save(); g.translate(wx, baseY); g.scale(rScale, rScale);
g.fillStyle = `rgba(148,218,214,${(al * 0.34).toFixed(3)})`;
g.beginPath(); g.moveTo(-14, 16); g.bezierCurveTo(-12, 0, -2, -11, 10, -8); g.bezierCurveTo(24, -4, 48, 9, 88, 12); g.lineTo(88, 22); g.lineTo(-14, 22); g.closePath(); g.fill();
g.strokeStyle = `rgba(236,252,248,${(al * 0.92).toFixed(3)})`; g.lineWidth = 1.95;
g.beginPath(); g.moveTo(86, 9); g.bezierCurveTo(52, 13, 24, 9, 12, -4); g.stroke();
poly(g, spiralPts(2, 1, 11.5, 1.8, -0.3, 1.75, -1, 28), false); g.stroke();
g.strokeStyle = `rgba(116,204,198,${(al * 0.80).toFixed(3)})`; g.lineWidth = 0.95;
poly(g, spiralPts(2, 1, 8.6, 1.2, -0.3, 1.55, -1, 24), false); g.stroke();
g.restore();
}
}
for (const [cx, cy, sc, dir, phOff] of [[272, 164, 1.58, -1, 0], [518, 132, 1.18, 1, 0.8], [496, 186, 1.62, 1, 1.5]]) {
const surge = Math.sin(ph * 2 + phOff) * 4.2;
g.save(); g.translate(cx, cy - surge); g.scale(sc * dir, sc);
gouache(g, 0, 2, 16, 13, 0, 'rgba(186,234,228,0.36)', cx, 0.2);
doubleSpiral(g, 0, 0, 14.8, 1.7, -0.4 + surge * 0.04, 1.95, -1, 'rgba(242,252,248,0.84)', 'rgba(120,204,198,0.68)', 2.1, 0.9);
g.restore();
}
for (let sp = 0; sp < 22; sp++) {
const p = ((sp / 22) + (u / CYC) * 2) % 1;
const rx = (sp % 3 === 0 ? 314 : sp % 2 ? 352 : 488) + (rnd(sp, 41) - 0.5) * 34;
const ry = 158 - Math.sin(p * Math.PI) * (9 + rnd(sp, 42) * 14);
g.fillStyle = `rgba(246,254,252,${(Math.sin(p * Math.PI) * 0.82).toFixed(3)})`;
g.beginPath(); g.arc(rx, ry, 0.75 + rnd(sp, 43) * 1.4, 0, TAU); g.fill();
}
const midBluff = sprite('ss06_mid_bluff_v7', 320, 102, bg => {
bg.fillStyle = '#213635';
poly(bg, [[16, 102], [24, 38], [184, 25], [242, 30], [274, 58], [298, 102]]); bg.fill();
for (const [pts, c] of [
[[[102, 52], [148, 45], [154, 96], [96, 98]], '#46615A'],
[[[148, 45], [184, 41], [192, 92], [154, 96]], '#668076'],
[[[162, 43], [184, 41], [188, 86], [168, 88]], '#839A8E'],
[[[184, 41], [218, 39], [228, 88], [192, 92]], '#354F4B'],
[[[218, 39], [248, 44], [266, 92], [228, 88]], '#557067'],
[[[248, 44], [274, 58], [292, 100], [266, 92]], '#29403E']
]) { bg.fillStyle = c; poly(bg, pts); bg.fill(); }
bristle(bg, [[156, 46], [162, 92]], 12, '#243A38', 0.45, 8, 211);
bristle(bg, [[222, 42], [234, 88]], 14, '#7E968A', 0.40, 9, 223);
for (let r = 0; r < 14; r++) {
const rx0 = 96 + r * 13, ry0 = 46 + (r % 3) * 4;
gouache(bg, rx0, ry0 + 24, 9 + (r % 4) * 3, 22, 0.12 - (r % 3) * 0.1, r % 2 ? 'rgba(38,58,54,0.46)' : 'rgba(128,152,140,0.34)', 250 + r, 0.28);
}
bg.fillStyle = '#47782E';
poly(bg, dense([[16, 48], [94, 30], [186, 22], [246, 28], [256, 41], [202, 44], [124, 55], [20, 64]], 4)); bg.fill();
gouache(bg, 198, 32, 46, 9, 0.05, '#76A644', 229, 0.22);
gouache(bg, 134, 38, 48, 10, -0.08, '#66963C', 233, 0.22);
bristle(bg, [[48, 38], [244, 31]], 18, '#96C050', 0.68, 22, 239);
bristle(bg, [[84, 45], [224, 39]], 14, '#BCE06A', 0.48, 16, 241);
for (const [hx0, hy0, rx0, ry0] of [[126, 86, 32, 12], [168, 88, 36, 13], [244, 90, 28, 11]]) {
gouache(bg, hx0, hy0, rx0, ry0, 0, '#274B26', hx0, 0.28);
gouache(bg, hx0, hy0 - 3, rx0 * 0.85, ry0 * 0.8, 0, '#3D6B30', hx0 + 7, 0.28);
}
for (let d = 0; d < 26; d++) {
bg.fillStyle = d % 3 === 0 ? '#FFF6C8' : '#F4FAF2';
bg.beginPath(); bg.arc(82 + rnd(d, 91) * 158, 27 + rnd(d, 92) * 18, 0.75 + rnd(d, 93) * 0.55, 0, TAU); bg.fill();
}
drawHeather(bg, 146, 81, 86, 22, 54, 310);
drawHeather(bg, 246, 85, 50, 18, 28, 380);
});
g.drawImage(midBluff, 34 + mx, 120 + my, 320, 102);
const sealLook = clamp(Math.atan2(sealY - 12 - stagY, Math.max(40, stagX - sealX)), 0.25, 0.85);
const sLift = (sealLook - 0.52) * 6.5;
g.save(); g.translate(sealX, sealY);
const sealP = new Path2D(
`M -39 18.5 C -27 15.5, -16 8.5, -7 -2.5 ` +
`C -3 -8.5, 0 ${(-15.5 - sLift * 0.6).toFixed(1)}, 7 ${(-19.5 - sLift).toFixed(1)} ` +
`C 13.5 ${(-22.2 - sLift).toFixed(1)}, 19.5 ${(-19.8 - sLift).toFixed(1)}, 24.2 ${(-16.2 - sLift).toFixed(1)} ` +
`C 26.8 ${(-14.6 - sLift).toFixed(1)}, 26.4 ${(-11.2 - sLift).toFixed(1)}, 23.2 ${(-8.8 - sLift * 0.8).toFixed(1)} ` +
`C 19.5 ${(-6.2 - sLift * 0.5).toFixed(1)}, 17.8 -1.0, 17.2 7.5 ` +
`C 16.8 13.5, 19.5 16.8, 22.5 18.2 C 24.5 19.2, 22.2 21.0, 17.5 21.2 ` +
`C 12.2 21.4, 9.2 19.2, 6.2 18.5 C -8 21.2, -25 22.0, -39 21.2 C -44 21.0, -44 19.0, -39 18.5 Z`
);
const sealG = g.createLinearGradient(-12, -20, 6, 22);
sealG.addColorStop(0, '#F9F6EC'); sealG.addColorStop(0.62, '#ECEADE'); sealG.addColorStop(1, '#C5D2CC');
g.fillStyle = sealG; g.fill(sealP);
g.save(); g.clip(sealP);
gouache(g, -14, 17, 26, 7, -0.08, 'rgba(154,178,170,0.52)', 401, 0.2);
gouache(g, 11, 5, 7, 11, 0.15, 'rgba(168,190,182,0.36)', 405, 0.2);
doubleSpiral(g, -1.5, 6.8, 7.6, 1.0, 0.35, 1.65, 1, 'rgba(116,144,136,0.72)', 'rgba(244,242,232,0.65)', 1.75, 0.55);
doubleSpiral(g, -17.5, 12.8, 5.6, 0.85, -0.5, 1.5, -1, 'rgba(116,144,136,0.68)', 'rgba(244,242,232,0.6)', 1.5, 0.45);
g.strokeStyle = 'rgba(120,148,140,0.55)'; g.lineWidth = 1.1;
g.beginPath(); g.moveTo(-12, 11); g.quadraticCurveTo(-7, 4, -2, 1); g.moveTo(4, -2); g.quadraticCurveTo(8, -6, 6, -11 - sLift * 0.5); g.stroke();
g.restore();
g.strokeStyle = 'rgba(92,118,110,0.78)'; g.lineWidth = 0.82; g.stroke(sealP);
g.save(); g.translate(9.5, 14.5); g.rotate(Math.sin(ph * 2) * 0.14);
g.fillStyle = '#E4E2D6'; g.strokeStyle = 'rgba(92,118,110,0.75)'; g.lineWidth = 0.75;
g.beginPath(); g.ellipse(5.5, 3.2, 8.0, 2.8, 0.24, 0, TAU); g.fill(); g.stroke();
g.restore();
const eyeX = 14.8, eyeY = -14.8 - sLift * 0.92;
g.fillStyle = '#141E1E'; g.beginPath(); g.arc(eyeX, eyeY, 2.45, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF';
g.beginPath(); g.arc(eyeX + 0.75, eyeY - 0.8, 0.86, 0, TAU); g.arc(eyeX - 0.7, eyeY + 0.85, 0.36, 0, TAU); g.fill();
g.fillStyle = '#1B2626'; g.beginPath(); g.ellipse(24.8, -14.2 - sLift * 0.95, 1.5, 1.05, -0.2, 0, TAU); g.fill();
g.strokeStyle = 'rgba(96,118,112,0.7)'; g.lineWidth = 0.55;
g.beginPath(); g.moveTo(21.8, -11.2 - sLift * 0.88); g.quadraticCurveTo(23.5, -10.8 - sLift * 0.88, 24.6, -12.0 - sLift * 0.9); g.stroke();
g.strokeStyle = 'rgba(255,255,255,0.82)'; g.lineWidth = 0.42;
g.beginPath();
for (const [dx, dy] of [[6.2, 0.8], [6.6, 2.2], [5.8, 3.6], [4.6, 4.6]]) {
g.moveTo(22.5, -11.5 - sLift * 0.88); g.quadraticCurveTo(22.5 + dx * 0.6, -11.5 - sLift * 0.88 + dy * 0.4, 22.5 + dx, -11.5 - sLift * 0.88 + dy);
}
g.stroke();
g.restore();
const girlLook = Math.atan2(gy - 16 - stagY, Math.max(45, stagX - gx));
const headRot = clamp(-0.15 - (girlLook - 0.32) * 0.50, -0.32, 0.05);
const hw1 = Math.sin(ph - 0.35) * 6.8 + Math.sin(ph * 2 - 0.6) * 2.8;
const hw2 = Math.sin(ph - 1.08) * 11.5 + Math.sin(ph * 2 - 1.4) * 4.4;
const hw3 = Math.sin(ph - 1.80) * 15.2 + Math.sin(ph * 2 - 2.1) * 5.4;
const hxw = Math.cos(ph - 0.85) * 5.8;
g.save(); g.translate(gx, gy); g.scale(1.13, 1.13);
const hc = headRot * 10.5;
g.fillStyle = '#4E1206';
g.fill(new Path2D(`M 2 ${(-39 + hc).toFixed(1)} C -12 -42, -28 ${(-34 + hw1 * 0.45).toFixed(1)}, -43 ${(-22 + hw1 * 0.75).toFixed(1)} C -55 ${(-22 + hw2 * 0.7).toFixed(1)}, -69 ${(-9 + hw2 * 0.85).toFixed(1)}, ${(-81 + hxw * 0.8).toFixed(1)} ${(4 + hw3 * 0.9).toFixed(1)} C ${(-89 + hxw).toFixed(1)} ${(12 + hw3).toFixed(1)}, ${(-82 + hxw * 0.9).toFixed(1)} ${(22 + hw3 * 0.95).toFixed(1)}, ${(-85 + hxw).toFixed(1)} ${(30 + hw3).toFixed(1)} C ${(-74 + hxw * 0.8).toFixed(1)} ${(38 + hw3 * 0.85).toFixed(1)}, -56 ${(36 + hw2 * 0.8).toFixed(1)}, -40 ${(30 + hw2 * 0.65).toFixed(1)} C -26 ${(28 + hw1 * 0.5).toFixed(1)}, -14 18, -3 -6 Z`));
for (const [cx0, cy0, rx, ry, col, sd] of [
[-30, -12 + hw1 * 0.55, 21, 14, '#761E0A', 501], [-52, 2 + hw2 * 0.75, 24, 16, '#8A260D', 503],
[-64, 18 + hw3 * 0.8, 20, 14, '#701C09', 507], [-35, 14 + hw1 * 0.65, 21, 14, '#80220B', 509]
]) gouache(g, cx0, cy0, rx, ry, -0.32, col, sd, 0.28);
g.fillStyle = '#D8D2C2'; poly(g, [[2, 4], [15.5, 6], [22, 60], [-1, 64]]); g.fill();
g.fillStyle = '#ECE6D8'; g.strokeStyle = 'rgba(116,104,88,0.75)'; g.lineWidth = 0.68;
poly(g, dense([[4, 21], [15.5, 23], [22, 44], [8.5, 47.5]], 3)); g.fill(); g.stroke();
g.strokeStyle = '#B89B58'; g.lineWidth = 1.1;
g.beginPath(); g.moveTo(9.2, 45.8); g.lineTo(20.8, 42.8); g.stroke();
g.fillStyle = '#FAD6BC'; g.strokeStyle = 'rgba(164,104,78,0.78)'; g.lineWidth = 0.50;
g.beginPath(); g.moveTo(14.5, 44); g.quadraticCurveTo(22.5, 44, 26.8, 49.2); g.quadraticCurveTo(25.6, 51.2, 21.5, 49.6);
g.quadraticCurveTo(24.5, 52.2, 21.4, 52.6); g.quadraticCurveTo(18.5, 52.2, 16.5, 50.8); g.quadraticCurveTo(14, 49.5, 11.2, 46.2); g.closePath(); g.fill(); g.stroke();
const cw1 = hw1 * 0.36, cw2 = hw2 * 0.45;
const capeP = new Path2D(`M -8 -2 C -27 ${(12 + cw1 * 0.4).toFixed(1)}, -58 ${(28 + cw1).toFixed(1)}, -98 ${(55 + cw2).toFixed(1)} C -106 ${(61 + cw2).toFixed(1)}, -97 ${(72 + cw2 * 0.7).toFixed(1)}, -78 ${(75 + cw1 * 0.6).toFixed(1)} C -50 ${(77 + cw1 * 0.4).toFixed(1)}, -20 73.5, 4.5 64.5 C 12.5 42, 15.5 18, 12.2 2 Z`);
const capeG = g.createLinearGradient(-98, 18, 14, 75);
capeG.addColorStop(0, '#1E6E88'); capeG.addColorStop(0.48, '#124D64'); capeG.addColorStop(1, '#082C3C');
g.fillStyle = capeG; g.fill(capeP);
g.save(); g.clip(capeP);
g.fillStyle = 'rgba(56,152,182,0.36)';
g.fill(new Path2D(`M -10 4 C -36 ${(20 + cw1 * 0.6).toFixed(1)}, -68 ${(38 + cw2 * 0.8).toFixed(1)}, -98 ${(58 + cw2).toFixed(1)} L -84 ${(66 + cw2 * 0.75).toFixed(1)} C -54 ${(44 + cw1 * 0.65).toFixed(1)}, -26 24, -4 8 Z`));
g.fillStyle = 'rgba(6,28,40,0.48)';
g.fill(new Path2D(`M -6 10 C -26 28, -54 ${(46 + cw1 * 0.7).toFixed(1)}, -78 ${(64 + cw2 * 0.7).toFixed(1)} L -64 ${(70 + cw1 * 0.6).toFixed(1)} C -40 50, -18 30, 0 12 Z`));
bristle(g, [[-12, 10], [-48, 36 + cw1 * 0.6], [-86, 58 + cw2 * 0.8]], 18, '#2E88A4', 0.24, 12, 521);
const hemPath = dense([[8.2, 3], [1.2, 29], [-9.2, 52], [-23.5, 69], [-50, 74.5 + cw1 * 0.45], [-77, 72 + cw2 * 0.65], [-97, 61 + cw2]], 6);
g.strokeStyle = '#9C7E40'; g.lineWidth = 7.4; poly(g, hemPath, false); g.stroke();
g.strokeStyle = '#104458'; g.lineWidth = 4.6; poly(g, hemPath, false); g.stroke();
for (let s = 0; s < 2; s++) {
g.strokeStyle = s ? '#EAD286' : '#C8AC60'; g.lineWidth = 1.25;
g.beginPath();
for (let i = 0; i < hemPath.length; i++) {
const a = hemPath[Math.max(0, i - 1)], b = hemPath[Math.min(hemPath.length - 1, i + 1)];
const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
const off = Math.sin(i * 0.62 + s * Math.PI) * 1.85;
i ? g.lineTo(hemPath[i][0] + nx * off, hemPath[i][1] + ny * off) : g.moveTo(hemPath[i][0] + nx * off, hemPath[i][1] + ny * off);
}
g.stroke();
}
g.strokeStyle = '#F0DA94'; g.lineWidth = 0.85;
const innerHem = dense([[4.5, 4], [-2.8, 28], [-13.2, 49.5], [-26.5, 64.8], [-51, 70.2 + cw1 * 0.45], [-75, 67.8 + cw2 * 0.65], [-94, 57.5 + cw2]], 5);
poly(g, innerHem, false); g.stroke();
doubleSpiral(g, -47, 50 + cw1 * 0.5, 16.5, 1.8, 0.2, 2.05, 1, '#E6CE82', '#0D3D50', 2.4, 0.9);
doubleSpiral(g, -74, 57 + cw2 * 0.65, 11.6, 1.4, 2.1, 1.85, -1, '#DEC476', '#0D3D50', 2.1, 0.8);
doubleSpiral(g, -27, 56 + cw1 * 0.35, 8.8, 1.2, -0.9, 1.65, 1, '#E6CE82', '#0D3D50', 1.85, 0.7);
triskeleMotif(g, -21, 35 + cw1 * 0.28, 9.5, '#E4CA7E', 1.35, 0.3);
triskeleMotif(g, -4, 18, 5.8, '#DEC476', 1.05, -0.2);
g.restore();
g.strokeStyle = 'rgba(7,34,46,0.85)'; g.lineWidth = 0.82; g.stroke(capeP);
const hoodP = new Path2D('M -18.5 -3.0 C -21.5 4.2, -10.5 11.2, 3.2 9.4 C 12.8 8.2, 16.4 2.8, 13.0 -3.2 C 6.2 -6.8, -8.5 -8.5, -18.5 -3.0 Z');
g.fillStyle = '#14546B'; g.fill(hoodP);
g.fillStyle = '#20728E'; g.fill(new Path2D('M -17.0 -2.5 C -13.5 3.5, -4.5 6.8, 7.5 5.2 C 3.5 1.2, -6.5 -4.5, -17.0 -2.5 Z'));
g.strokeStyle = '#082B3A'; g.lineWidth = 0.82; g.stroke(hoodP);
g.fillStyle = '#EDD484'; g.strokeStyle = '#6E501A'; g.lineWidth = 0.85;
g.beginPath(); g.arc(10.0, 3.0, 5.2, 0, TAU); g.fill(); g.stroke();
g.strokeStyle = '#B28832'; g.lineWidth = 0.6; g.beginPath(); g.arc(10.0, 3.0, 4.0, 0, TAU); g.stroke();
triskeleMotif(g, 10.0, 3.0, 3.8, '#7A5818', 0.82, ph * 0.25);
g.fillStyle = '#E5AD8E'; poly(g, [[-2.5, -9.5], [3.2, -9.5], [3.8, -1.5], [-3.4, -1.5]]); g.fill();
g.fillStyle = '#C6866A'; poly(g, [[-2.5, -9.5], [3.2, -9.5], [3.4, -5.6], [-2.8, -7.2]]); g.fill();
g.save(); g.translate(0, -10); g.rotate(headRot);
const faceG = g.createLinearGradient(13, -18, -4, 3);
faceG.addColorStop(0, '#FBD7BE'); faceG.addColorStop(0.52, '#F4C1A2'); faceG.addColorStop(1, '#E29E7D');
g.fillStyle = faceG; g.fill(GIRL_FACE);
g.save(); g.clip(GIRL_FACE);
softGlow(g, 8.6, -5.8, 6.2, [236, 114, 92], 0.62);
softGlow(g, 12.6, -8.8, 3.0, [240, 124, 100], 0.52);
g.fillStyle = 'rgba(192,120,92,0.38)';
poly(g, [[-2, 0.2], [10.8, 0.8], [11, 4], [-3, 3.5]]); g.fill();
g.fillStyle = 'rgba(184,96,64,0.82)';
for (const [fx, fy, fr] of [[6.6, -6.2, 0.36], [8.0, -5.4, 0.40], [9.4, -6.6, 0.35], [10.6, -5.7, 0.32], [8.6, -4.2, 0.34], [7.0, -4.7, 0.30], [11.4, -7.5, 0.28]]) {
g.beginPath(); g.arc(fx, fy, fr, 0, TAU); g.fill();
}
g.restore();
g.strokeStyle = 'rgba(148,80,58,0.84)'; g.lineWidth = 0.52; g.stroke(GIRL_FACE_LINE);
const blink = 1 - 0.88 * Math.exp(-Math.pow((u - 4.1) * 14, 2));
g.save(); g.translate(8.4, -12.0); g.scale(1, blink);
g.fillStyle = '#FFFDF8'; g.beginPath(); g.ellipse(0, 0, 2.08, 3.22, -0.06, 0, TAU); g.fill();
const eg = g.createLinearGradient(0, -2.6, 0, 2.6);
eg.addColorStop(0, '#3C1608'); eg.addColorStop(0.50, '#8E4418'); eg.addColorStop(1, '#D88E32');
g.fillStyle = eg; g.beginPath(); g.ellipse(0.56, -0.22, 1.56, 2.65, -0.06, 0, TAU); g.fill();
g.fillStyle = '#160703'; g.beginPath(); g.ellipse(0.66, -0.22, 0.82, 1.42, -0.06, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF';
g.beginPath(); g.arc(0.18, -1.32, 0.82, 0, TAU); g.arc(0.94, 0.84, 0.36, 0, TAU); g.fill();
g.strokeStyle = '#42180A'; g.lineWidth = 0.96;
g.beginPath(); g.moveTo(-2.0, -1.55); g.quadraticCurveTo(0.2, -3.65, 2.2, -1.65);
g.moveTo(-1.6, -1.85); g.lineTo(-2.5, -2.65); g.stroke();
g.strokeStyle = 'rgba(142,72,48,0.55)'; g.lineWidth = 0.42;
g.beginPath(); g.moveTo(-1.4, -2.95); g.quadraticCurveTo(0.2, -4.15, 1.85, -2.75); g.stroke();
g.restore();
g.strokeStyle = '#963214'; g.lineWidth = 0.66;
g.beginPath(); g.moveTo(6.0, -17.6); g.quadraticCurveTo(8.5, -19.2, 10.6, -17.8); g.stroke();
g.fillStyle = 'rgba(212,102,86,0.55)';
g.beginPath(); g.ellipse(11.4, -4.5, 0.90, 0.58, -0.1, 0, TAU); g.fill();
g.strokeStyle = '#B25240'; g.lineWidth = 0.52;
g.beginPath(); g.moveTo(10.3, -4.5); g.quadraticCurveTo(11.3, -4.2, 11.9, -4.8); g.stroke();
g.fillStyle = '#F4C1A2'; g.strokeStyle = 'rgba(166,102,76,0.75)'; g.lineWidth = 0.46;
g.beginPath(); g.ellipse(0.8, -7.0, 2.05, 2.95, -0.12, 0, TAU); g.fill(); g.stroke();
g.fillStyle = '#D48E70'; g.beginPath(); g.arc(0.9, -7.0, 0.88, 0, TAU); g.fill();
const crownP = new Path2D('M 11.0 -18.6 C 10.8 -27.5, 3.2 -32.2, -6.2 -30.5 C -13.2 -30.8, -18.4 -25.2, -19.0 -17.2 C -19.5 -10.2, -14.2 -2.6, -7.4 -0.5 C -4.2 -2.8, -1.8 -4.8, -0.5 -7.2 C -0.3 -10.0, 1.5 -10.6, 2.8 -9.6 C 2.1 -13.4, 5.4 -17.4, 11.0 -18.6 Z');
g.fillStyle = '#BD3E14'; g.fill(crownP);
lushCurlStrand(g, [[10.8, -18.6], [8.5, -24.2], [2.2, -21.8], [-3.2, -16.5]], 3.2, 3.0, '#E86C20', '#8A260C', '#FFA84C');
lushCurlStrand(g, [[8.4, -23.5], [2.0, -29.2], [-6.2, -26.2], [-12.5, -19.5]], 4.0, 4.4, '#D65018', '#80220A', '#FCA046');
lushCurlStrand(g, [[3.2, -15.5], [0.5, -13.2], [-1.8, -10.5]], 2.1, 1.8, '#EA7022', null, '#FFB054');
g.restore();
const curls = [
{ p: [[0, -37 + hc], [-18, -38 + hw1 * 0.45], [-38, -24 + hw1 * 0.75], [-58, -24 + hw2 * 0.85], [-75 + hxw * 0.8, -10 + hw3 * 0.9], [-83 + hxw, -1 + hw3], [-77 + hxw, 4 + hw3]], w0: 6.8, wm: 8.2, c: '#7E200A', s: '#4C1105', h: null },
{ p: [[-5, -28 + hc], [-23, -19 + hw1 * 0.55], [-44, -20 + hw2 * 0.75], [-66, -3 + hw2 * 0.9], [-84 + hxw, 9 + hw3], [-89 + hxw, 17 + hw3], [-81 + hxw, 20 + hw3]], w0: 7.4, wm: 8.8, c: '#8E270D', s: '#561406', h: null },
{ p: [[-7, -18 + hc], [-24, -4 + hw1 * 0.65], [-46, -2 + hw2 * 0.8], [-68, 15 + hw3 * 0.9], [-84 + hxw * 0.9, 25 + hw3], [-86 + hxw, 31 + hw3], [-78 + hxw, 32 + hw3]], w0: 7.6, wm: 8.8, c: '#7A1F0A', s: '#4A1005', h: null },
{ p: [[-6, -8 + hc], [-21, 9 + hw1 * 0.6], [-41, 22 + hw2 * 0.75], [-60, 23 + hw2 * 0.85], [-74 + hxw * 0.75, 35 + hw3 * 0.9], [-68 + hxw * 0.7, 39 + hw3 * 0.85]], w0: 6.6, wm: 7.8, c: '#88240C', s: '#521306', h: null },
{ p: [[2, -38 + hc], [-15, -39 + hw1 * 0.5], [-35, -25 + hw1 * 0.8], [-54, -26 + hw2 * 0.88], [-71 + hxw * 0.8, -12 + hw3 * 0.92], [-78 + hxw * 0.85, -4 + hw3]], w0: 5.2, wm: 6.6, c: '#BA3D13', s: '#741E09', h: '#E87024' },
{ p: [[-3, -31 + hc], [-20, -30 + hw1 * 0.65], [-39, -13 + hw2 * 0.82], [-59, -14 + hw2 * 0.92], [-78 + hxw * 0.9, 1 + hw3], [-83 + hxw, 8 + hw3]], w0: 5.6, wm: 7.0, c: '#CC4A17', s: '#80230B', h: '#F27E2A' },
{ p: [[-6, -23 + hc], [-22, -11 + hw1 * 0.7], [-41, -12 + hw2 * 0.85], [-62, 6 + hw3 * 0.92], [-80 + hxw * 0.95, 17 + hw3], [-76 + hxw * 0.9, 23 + hw3]], w0: 5.8, wm: 7.0, c: '#C04215', s: '#7A210A', h: '#EC7626' },
{ p: [[-7, -15 + hc], [-22, 2 + hw1 * 0.75], [-43, 13 + hw2 * 0.85], [-63, 11 + hw3 * 0.9], [-78 + hxw * 0.85, 26 + hw3], [-72 + hxw * 0.8, 31 + hw3]], w0: 5.5, wm: 6.8, c: '#D45119', s: '#84250B', h: '#F4842E' },
{ p: [[-7, -9 + hc], [-19, 10 + hw1 * 0.65], [-36, 11 + hw1 * 0.85], [-53, 25 + hw2 * 0.88], [-67 + hxw * 0.7, 31 + hw3 * 0.88], [-61 + hxw * 0.65, 35 + hw3 * 0.85]], w0: 5.0, wm: 6.2, c: '#B83B12', s: '#721D09', h: '#E46A20' },
{ p: [[-5, -4 + hc], [-15, 13 + hw1 * 0.5], [-30, 24 + hw1 * 0.75], [-45, 24 + hw2 * 0.78], [-56 + hxw * 0.55, 34 + hw2 * 0.82]], w0: 4.5, wm: 5.6, c: '#AC3410', s: '#6A1A08', h: null },
{ p: [[-3, -1 + hc], [-11, 15 + hw1 * 0.4], [-23, 25 + hw1 * 0.6], [-36, 30 + hw2 * 0.65]], w0: 4.0, wm: 4.9, c: '#982C0D', s: '#5E1607', h: null },
{ p: [[4, -38 + hc], [-12, -37 + hw1 * 0.45], [-28, -23 + hw1 * 0.75], [-45, -23 + hw2 * 0.82], [-61 + hxw * 0.65, -10 + hw2 * 0.9], [-67 + hxw * 0.7, -3 + hw2 * 0.9]], w0: 3.6, wm: 4.6, c: '#E66A20', s: '#96300F', h: '#FFA84E' },
{ p: [[-1, -30 + hc], [-17, -24 + hw1 * 0.6], [-32, -9 + hw1 * 0.85], [-50, -9 + hw2 * 0.9], [-68 + hxw * 0.75, 6 + hw3 * 0.95], [-72 + hxw * 0.8, 12 + hw3 * 0.95]], w0: 3.9, wm: 4.9, c: '#EE7626', s: '#9C3410', h: '#FFB256' },
{ p: [[-4, -21 + hc], [-17, -8 + hw1 * 0.7], [-34, -7 + hw2 * 0.8], [-52, 9 + hw2 * 0.9], [-70 + hxw * 0.8, 18 + hw3 * 0.95]], w0: 3.8, wm: 4.7, c: '#E2641E', s: '#922E0E', h: '#FFA246' },
{ p: [[-5, -13 + hc], [-16, 2 + hw1 * 0.65], [-30, 13 + hw1 * 0.85], [-47, 12 + hw2 * 0.85], [-62 + hxw * 0.7, 24 + hw3 * 0.9]], w0: 3.5, wm: 4.3, c: '#EA7024', s: '#98320F', h: '#FFAA4E' },
{ p: [[6, -35 + hc], [-5, -33 + hw1 * 0.28], [-18, -19 + hw1 * 0.55], [-32, -18 + hw1 * 0.8], [-45, -6 + hw2 * 0.8]], w0: 3.2, wm: 4.0, c: '#F2822C', s: '#A03711', h: '#FFBC62' },
{ p: [[-2, -16 + hc], [-12, -2 + hw1 * 0.45], [-24, -1 + hw1 * 0.7], [-37, 11 + hw2 * 0.75], [-49, 19 + hw2 * 0.8]], w0: 3.1, wm: 3.9, c: '#DF601C', s: '#8E2C0D', h: '#FFA044' }
];
for (const st of curls) lushCurlStrand(g, st.p, st.w0, st.wm, st.c, st.s, st.h);
for (const [pts, col, lw] of [
[[[7, -37 + hc], [0, -43 + hw1 * 0.3], [-12, -39 + hw1 * 0.5], [-19, -43 + hw1 * 0.6], [-15, -45 + hw1 * 0.6]], '#F07E2A', 1.05],
[[[-10, -37 + hc], [-24, -41 + hw1 * 0.55], [-38, -33 + hw2 * 0.7], [-47, -36 + hw2 * 0.8], [-43, -39 + hw2 * 0.8]], '#FFA042', 0.95],
[[[-42, -21 + hw2 * 0.75], [-57, -26 + hw2 * 0.85], [-70 + hxw * 0.75, -19 + hw3], [-75 + hxw * 0.8, -22 + hw3]], '#EA6E22', 0.92],
[[[-70 + hxw * 0.8, -4 + hw3], [-85 + hxw, -6 + hw3], [-90 + hxw, 0 + hw3], [-85 + hxw, 3 + hw3]], '#E4641E', 0.95],
[[[-78 + hxw, 12 + hw3], [-92 + hxw, 15 + hw3], [-95 + hxw, 21 + hw3], [-89 + hxw, 23 + hw3]], '#D85218', 1.0],
[[[-72 + hxw * 0.85, 25 + hw3], [-86 + hxw, 32 + hw3], [-89 + hxw, 37 + hw3], [-82 + hxw, 38 + hw3]], '#C44014', 0.95],
[[[-50, 27 + hw2 * 0.8], [-63 + hxw * 0.65, 36 + hw3 * 0.85], [-68 + hxw * 0.7, 40 + hw3 * 0.85]], '#B43811', 0.90],
[[[9, -25 + hc], [13.2, -28 + hw1 * 0.2], [15.0, -24.5 + hw1 * 0.25], [12.5, -23 + hw1 * 0.25]], '#E66A20', 0.85]
]) {
inkStroke(g, dense(pts, 5), lw, lw * 0.7, 0.16, col);
}
g.restore();
for (const [fx, fy, off, sc] of [[112, 180, 0.1, 1.12], [128, 188, 0.7, 1.02], [145, 192, 1.3, 0.94], [230, 177, 1.8, 1.04], [250, 188, 2.5, 0.95]]) {
drawSnowdrop(g, fx + mx, fy + my, Math.sin(ph * 2 + off) * 3.2, sc);
}
const fgX = camX * 13.0, fgY = camY * 2.4;
const fgMenhir = sprite('ss06_fg_menhir_v7', 154, CH + 20, mg => {
mg.translate(22, 10);
const rock = dense([[-22, -10], [92, -10], [98, 26], [88, 98], [72, 162], [58, 210], [-22, 210]], 5);
mg.fillStyle = '#3A4C46'; poly(mg, rock); mg.fill();
mg.fillStyle = '#79887C';
poly(mg, dense([[20, -10], [88, -10], [94, 28], [84, 98], [66, 158], [16, 150], [22, 72]], 5)); mg.fill();
mg.fillStyle = '#9BA69A';
poly(mg, dense([[32, -10], [82, -10], [87, 32], [77, 98], [60, 150], [30, 144]], 4)); mg.fill();
for (const [wx, wy, rx, ry, rot, col, sd] of [
[56, 18, 28, 18, 0.2, 'rgba(176,168,144,0.45)', 701], [48, 76, 30, 22, -0.15, 'rgba(108,128,120,0.42)', 703],
[62, 128, 24, 20, 0.12, 'rgba(164,158,136,0.44)', 707], [34, 46, 18, 24, 0.05, 'rgba(66,86,80,0.36)', 709]
]) gouache(mg, wx, wy, rx, ry, rot, col, sd, 0.26);
mg.fillStyle = 'rgba(44,58,54,0.78)';
poly(mg, [[-22, -10], [25, -10], [19, 154], [-22, 154]]); mg.fill();
for (let s = 0; s < 2; s++) {
const pts = [];
for (let y = -10; y <= 152; y += 4) pts.push([2.5 + Math.sin(y * 0.105 + s * Math.PI) * 9.4, y]);
mg.lineCap = 'round';
mg.strokeStyle = 'rgba(24,34,32,0.72)'; mg.lineWidth = 5.2;
mg.save(); mg.translate(1.0, 1.2); poly(mg, pts, false); mg.stroke(); mg.restore();
mg.strokeStyle = s ? '#C6A864' : '#9E8244'; mg.lineWidth = 3.4; poly(mg, pts, false); mg.stroke();
mg.strokeStyle = s ? '#E4CE92' : '#CCB272'; mg.lineWidth = 1.05;
mg.save(); mg.translate(-0.5, -0.5); poly(mg, pts, false); mg.stroke(); mg.restore();
}
mg.strokeStyle = 'rgba(34,48,46,0.68)'; mg.lineWidth = 5.4;
mg.beginPath(); mg.arc(58, 44, 24.5, -Math.PI * 0.78, Math.PI * 0.72); mg.stroke();
mg.beginPath(); mg.arc(52, 107, 26.2, Math.PI * 0.22, Math.PI * 1.78); mg.stroke();
carvedReliefSpiral(mg, 58, 44, 21.8, 2.2, 0.72 * Math.PI, 2.15, 1, 4.2, 'rgba(34,48,46,0.80)', 'rgba(182,190,178,0.90)', 'rgba(232,236,226,0.85)');
carvedReliefSpiral(mg, 52, 107, 23.6, 2.4, -0.28 * Math.PI, 2.25, -1, 4.4, 'rgba(34,48,46,0.80)', 'rgba(178,186,174,0.90)', 'rgba(230,234,224,0.84)');
mg.strokeStyle = 'rgba(28,40,38,0.60)'; mg.lineWidth = 0.78;
mg.beginPath(); mg.moveTo(88, 24); mg.lineTo(71, 33); mg.lineTo(62, 31);
mg.moveTo(83, 84); mg.lineTo(65, 92); mg.moveTo(22, 68); mg.lineTo(38, 74); mg.stroke();
for (let i = 0; i < 360; i++) {
mg.fillStyle = i % 4 === 0 ? 'rgba(234,238,226,0.36)' : i % 3 === 0 ? 'rgba(34,48,44,0.34)' : i % 2 ? 'rgba(112,150,70,0.30)' : 'rgba(164,144,100,0.26)';
mg.fillRect(-18 + rnd(i, 11) * 110, rnd(i, 12) * 212, 2.1, 1.7);
}
for (const [mx0, my0, spreadX, spreadY, cnt, sd] of [
[89, 14, 10, 32, 34, 801], [91, 42, 8, 24, 24, 840],
[75, 144, 14, 24, 32, 870], [22, 150, 26, 12, 26, 910]
]) {
for (let m = 0; m < cnt; m++) {
const px0 = mx0 + (rnd(sd + m, 1) - 0.5) * spreadX, py0 = my0 + (rnd(sd + m, 2) - 0.5) * spreadY;
mg.fillStyle = m % 3 === 0 ? '#86B44A' : m % 2 ? '#5C8A36' : '#395E24';
mg.beginPath(); mg.arc(px0, py0, 1.2 + rnd(sd + m, 3) * 2.1, 0, TAU); mg.fill();
}
}
drawHeather(mg, 10, 146, 52, 24, 38, 510);
const cornerRock = dense([[-22, 158], [36, 152], [68, 176], [78, 212], [-22, 212]], 4);
mg.fillStyle = '#384C46'; poly(mg, cornerRock); mg.fill();
mg.fillStyle = '#687C72'; poly(mg, dense([[8, 155], [36, 152], [66, 176], [42, 188]], 3)); mg.fill();
mg.fillStyle = '#83968B'; poly(mg, dense([[18, 154], [36, 152], [58, 170], [40, 176]], 3)); mg.fill();
carvedReliefSpiral(mg, 23, 188, 19.5, 2.0, 0.2, 2.05, 1, 3.2, 'rgba(28,40,38,0.85)', 'rgba(196,174,104,0.88)', 'rgba(238,220,154,0.85)');
for (let i = 0; i < 65; i++) {
mg.fillStyle = i % 2 ? 'rgba(34,48,44,0.34)' : 'rgba(222,228,214,0.30)';
mg.fillRect(-16 + rnd(i, 31) * 84, 156 + rnd(i, 32) * 54, 2.0, 1.6);
}
});
g.drawImage(fgMenhir, -22 + fgX, -10 + fgY, 154, CH + 20);
softGlow(g, 54 + fgX, 74 + fgY, 40, [236, 216, 142], 0.10 + 0.06 * Math.sin(ph));
drawSnowdrop(g, 8 + fgX, 124 + fgY, Math.sin(ph * 2 + 0.5) * 4.0, 1.24);
drawSnowdrop(g, 86 + fgX, 183 + fgY, Math.sin(ph * 2 + 1.4) * 3.6, 1.14);
}, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform2f(gl.getUniformLocation(prg, 'u_girlFace'), gx + 8, gy - 22);
gl.uniform2f(gl.getUniformLocation(prg, 'u_sealFace'), sealX + 14, sealY - 14);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
