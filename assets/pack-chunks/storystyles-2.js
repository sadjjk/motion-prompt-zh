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
const KARST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
uniform float u_cam;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(2.3,1.7);a*=0.5;}return v;}
float flowFbm(vec2 p, float speed){
float t1=fract(u_phase/6.2831853);
float t2=fract(t1+0.5);
float w1=0.5-0.5*cos(t1*6.2831853);
return mix(fbm(vec2(p.x-t2*speed+7.3,p.y+3.1)),fbm(vec2(p.x-t1*speed,p.y)),w1);
}
// 东方折面喀斯特仙山：主副双肩奇峰 + 斜切岩壁断崖面 + 参差苍翠松柏林冠（彻底告别光滑抛物线馒头山！）
vec4 karstPeak(vec2 p, float cx, float topY, float hw, float ridgeOff, float style){
float dx=(p.x-cx)/hw;
if(abs(dx)>1.42) return vec4(-1.0,0.0,0.0,0.0);
float ax=abs(dx);
float prof=0.0;
if(style>1.5){
  // 右中主峰群：左耸奇峰巅 + 左腰陡崖肩台 + 右侧飞檐亭副峰台 + 层叠右山麓
  float mainP=dx<0.0?(ax<0.24?pow(ax/0.24,1.6)*0.055:(ax<0.52?0.055+(ax-0.24)*1.32:0.425+(ax-0.52)*0.72))
                    :(dx<0.26?pow(dx/0.26,1.5)*0.075:(dx<0.42?0.075+(dx-0.26)*0.95:0.227+(dx-0.42)*1.25));
  float subPeak=(dx>0.22&&dx<0.82)?(0.165+pow(abs(dx-0.48)/0.28,1.7)*0.11):10.0;
  prof=min(mainP,subPeak);
  if(dx>=0.76) prof=0.275+(dx-0.76)*1.35;
} else if(style>0.5){
  // 多肩阶梯峭壁近山（带左右不对称次峰肩台）
  float asym=dx*0.08*sign(ridgeOff-0.01);
  float body=ax<0.26?pow(ax/0.26,1.6)*0.06+asym:(ax<0.54?0.06+(ax-0.26)*1.18:0.39+(ax-0.54)*1.52);
  float ledge=(dx<-0.24&&dx>-0.76)?(0.19+pow(abs(dx+0.48)/0.26,1.7)*0.10):10.0;
  prof=max(0.0,min(body,ledge));
} else {
  float flatW=0.18+0.07*fract(cx*0.17);
  float sh=(dx>flatW&&dx<flatW+0.34)?(0.18+abs(dx-flatW-0.16)*0.55):10.0;
  float baseP=ax<flatW?pow(ax/flatW,1.6)*0.045:(ax<flatW+0.28?0.045+(ax-flatW)*1.18:0.375+(ax-flatW-0.28)*1.68);
  prof=min(baseP,mix(baseP,sh,step(0.5,fract(cx*0.31))*0.65));
}
float stepJag=(floor(n2(vec2(dx*4.6+cx,2.1))*3.0)-1.0)*0.013;
float treeCrown=style>0.3?(fbm(vec2(dx*16.0+cx,3.7))*0.038+abs(sin(dx*28.0+cx))*0.015):fbm(vec2(dx*10.0+cx,1.9))*0.014;
float yTop=topY+(prof+stepJag-treeCrown)*(148.0-topY);
if(p.y<yTop) return vec4(-1.0,0.0,0.0,0.0);
float rLine=cx+hw*ridgeOff+sin((p.y-topY)*0.055)*hw*0.08+(p.y-topY)*0.075;
float facet=n2(vec2(floor((p.x-cx)/(hw*0.16)-(p.y-topY)*0.009),cx));
float stria=fbm(vec2((p.x-cx)*0.19,(p.y-topY)*0.05));
float lit=p.x<rLine?(0.64+0.24*facet+0.12*stria):(0.24+0.18*facet+0.10*stria);
if(cx<255.0) lit=p.x>rLine?(0.62+0.24*facet):(0.28+0.16*facet);
float crownDepth=15.0+12.0*fbm(vec2(dx*6.5+cx,1.3));
float veg=step(0.3,style)*smoothstep(crownDepth,2.5,p.y-yTop)*step(ax,0.92);
return vec4(p.y-yTop,clamp(lit,0.0,1.0),veg,stria);
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float pulse=0.5+0.5*sin(u_phase);

// 1. 破晓天幕：两侧清雅灰青蓝 -> 峡谷上空温润玫瑰珊瑚粉 -> 山坳初升半轮金日暖杏霞光（绝不过曝冲白远山！）
float skySide=smoothstep(32.0,245.0,abs(p.x-260.0));
vec3 topMid=vec3(0.86,0.63,0.77), topEdge=vec3(0.52,0.63,0.75);
vec3 midSky=mix(vec3(0.95,0.72,0.78),vec3(0.65,0.74,0.84),skySide*0.82);
vec3 lowSky=mix(vec3(0.99,0.83+0.03*pulse,0.68),vec3(0.77,0.82,0.89),skySide*0.70);
vec3 col=mix(mix(topMid,topEdge,skySide*0.90),midSky,smoothstep(0.0,56.0,p.y));
col=mix(col,lowSky,smoothstep(46.0,122.0,p.y));

vec2 sunP=vec2(270.0-u_cam*0.10+2.4*cos(u_phase),77.5-2.8*sin(u_phase));
float sd=length(p-sunP);
col=mix(col,vec3(1.0,0.86,0.66),exp(-sd*0.024)*(0.38+0.10*pulse));
col=mix(col,vec3(1.0,0.94,0.76),smoothstep(14.5,12.2,sd));
float highCloud=smoothstep(0.46,0.82,flowFbm(vec2((p.x+u_cam*0.08)*0.013,p.y*0.07),2.2))*exp(-pow((p.y-34.0)/18.0,2.0));
col=mix(col,vec3(0.98,0.86,0.84),highCloud*0.34);

// 2. 远景高耸灰青蓝/紫青奇峰群（强化城楼上方与左中远山体量层次，视差 +0.16）
vec2 pFar=vec2(p.x-u_cam*0.16,p.y);
vec4 farP[8]=vec4[8](
  vec4(28.0,16.0,42.0,-0.05), vec4(122.0,4.0,44.0,0.05), vec4(192.0,15.0,36.0,0.06),
  vec4(218.0,42.0,30.0,0.08), vec4(266.0,78.0,36.0,0.0), vec4(297.0,48.0,22.0,-0.08),
  vec4(424.0,-3.0,40.0,-0.06), vec4(462.0,16.0,34.0,0.04)
);
for(int i=0;i<8;i++){
  vec4 k=karstPeak(pFar,farP[i].x,farP[i].y,farP[i].z,farP[i].w,i==3?0.7:(i==1||i==2?0.35:0.0));
  if(k.x>0.0&&p.y<152.0){
    vec3 darkF=vec3(0.44,0.54,0.69), litF=vec3(0.62,0.69,0.82);
    vec3 fc=mix(darkF,litF,k.y);
    if(k.z>0.01) fc=mix(fc,vec3(0.34,0.48,0.52),k.z*0.58);
    float sunWarm=exp(-length(vec2(farP[i].x,p.y)-sunP)*0.018);
    fc=mix(fc,vec3(0.89,0.74,0.78),sunWarm*0.36+smoothstep(82.0,144.0,p.y)*0.38);
    col=mix(col,fc,smoothstep(0.0,1.2,k.x));
  }
}
float canyonMist=smoothstep(0.30,0.76,flowFbm(vec2(pFar.x*0.017,p.y*0.075),2.8))*exp(-pow((p.y-90.0)/16.0,2.0));
col=mix(col,vec3(0.93,0.85,0.88),canyonMist*0.52);

// 3. 中景嶙峋折面仙山 + 自然弯曲渐宽丝绸双瀑布 + 青绿梯田 + 晨岚云海（视差 +0.32）
vec2 pMid=vec2(p.x-u_cam*0.32,p.y);
vec4 midP[3]=vec4[3](vec4(82.0,49.0,44.0,0.06),vec4(352.0,9.0,58.0,-0.08),vec4(500.0,5.0,70.0,-0.06));
for(int i=0;i<3;i++){
  vec4 k=karstPeak(pMid,midP[i].x,midP[i].y,midP[i].z,midP[i].w,i==1?2.0:1.0);
  if(k.x>0.0&&p.y<152.0){
    vec3 rockShd=vec3(0.36,0.48,0.60), rockLit=vec3(0.56,0.64,0.76);
    if(i==1) rockLit=vec3(0.62,0.66,0.77);
    vec3 mc=mix(rockShd,rockLit,k.y);
    float crack=smoothstep(0.64,0.88,sin(pMid.x*0.48+k.w*4.2));
    mc-=vec3(0.06,0.06,0.05)*crack*(1.0-k.z)*0.55;
    // 山巅至半山腰顺岩脊错落披覆的苍翠松林苔斑（告别光秃圆顶感）
    float treePatch=smoothstep(0.42,0.66,fbm(pMid*vec2(0.075,0.095)+float(i)*2.3)-0.28*smoothstep(24.0,92.0,k.x));
    float vegFull=clamp(max(k.z,treePatch*step(0.5,float(i))),0.0,1.0);
    vec3 mossC=mix(vec3(0.20,0.36,0.36),vec3(0.35,0.53,0.48),k.y);
    mc=mix(mc,mossC,vegFull*0.88);
    if(i>=1&&p.y>74.0){
      float arcY=p.y+sin(pMid.x*0.035)*4.5;
      float terr=smoothstep(0.35,0.55,fract((arcY-74.0)*0.19));
      vec3 tCol=mix(vec3(0.40,0.57,0.50),vec3(0.57,0.73,0.58),terr);
      mc=mix(mc,tCol,smoothstep(74.0,108.0,p.y)*0.62);
    }
    vec3 hazeC=mix(vec3(0.78,0.86,0.93),vec3(0.89,0.84,0.89),exp(-abs(p.x-268.0)*0.006));
    mc=mix(mc,hazeC,smoothstep(82.0,144.0,p.y)*0.84);
    col=mix(col,mc,smoothstep(0.0,1.2,k.x));
  }
}
// 柔美丝绸白练双飞瀑（上窄下宽浑然连贯水帘 + 细微水雾分缕，告别竖条码感！）
for(int w=0;w<2;w++){
  float wx=w==0?353.0:485.0, wy0=w==0?43.0:37.0, wy1=w==0?103.0:99.0, bw=w==0?2.6:4.2;
  if(p.y>wy0&&p.y<wy1){
    float t=(p.y-wy0)/(wy1-wy0);
    float curve=sin(t*3.14)*1.4*(w==0?-1.0:1.0);
    float hw=bw+t*t*4.2;
    float dx=pMid.x-wx-curve;
    if(abs(dx)<hw+1.5){
      float core=smoothstep(hw+0.8,hw*0.15,abs(dx));
      float silkVeil=0.76+0.24*fbm(vec2(dx*1.4,p.y*0.22-u_phase*3.0));
      float rush=0.80+0.20*sin(p.y*0.55-u_phase*6.0+fbm(vec2(dx,p.y*0.1))*3.0);
      float fadeBot=(1.0-smoothstep(0.68,1.0,t))*smoothstep(0.0,0.08,t);
      col=mix(col,vec3(0.94,0.97,1.0),core*silkVeil*rush*fadeBot*0.92);
    }
  }
  float spray=exp(-pow((pMid.x-wx)/24.0,2.0)-pow((p.y-wy1+2.0)/11.0,2.0))*(0.74+0.20*sin(u_phase*2.0+float(w)));
  col=mix(col,vec3(0.90,0.93,0.97),spray*0.76);
}
// 山腰至山脚双层奔涌乳白粉青云海（y=96..150）
float vFog1=flowFbm(vec2(pMid.x*0.013,p.y*0.052),3.4);
float vFog2=flowFbm(vec2(pMid.x*0.022+4.1,p.y*0.075),4.2);
float fogM=exp(-pow((p.y-122.0)/20.0,2.0))*(0.44+0.56*smoothstep(0.22,0.74,vFog1*0.65+vFog2*0.35));
col=mix(col,vec3(0.89,0.91,0.95),fogM*0.88);

// 4. 远岸青绿草洲（右侧 y=148..158）与清澈如镜浅滩溪面基底（视差 +0.85）
vec2 pWat=vec2(p.x-u_cam*0.85,p.y);
float bankY=151.0+4.5*smoothstep(220.0,460.0,pWat.x);
if(p.y>=145.0&&p.y<bankY+3.5&&pWat.x>250.0){
  float bt=smoothstep(145.0,bankY,p.y);
  vec3 meadow=mix(vec3(0.68,0.78,0.76),vec3(0.45,0.61,0.55),bt);
  col=mix(col,meadow,smoothstep(250.0,310.0,pWat.x)*0.82);
}
if(p.y>=bankY){
  float wt=clamp((p.y-bankY)/(208.0-bankY),0.0,1.0);
  // 镜面水色：远处映天光淡青粉白 -> 中景清透灰青蓝 -> 近处深邃苍青石水色
  vec3 wc=mix(vec3(0.82,0.87,0.93),vec3(0.49,0.65,0.74),smoothstep(0.0,0.46,wt));
  wc=mix(wc,vec3(0.24,0.38,0.45),smoothstep(0.42,1.0,wt));
  // 右侧巨峰苍青峰影投映水面
  float mtnRef=smoothstep(300.0,435.0,pWat.x)*(1.0-wt*0.28);
  wc=mix(wc,vec3(0.28,0.43,0.49),mtnRef*0.62);
  // 破晓朝阳玫瑰杏金倒影光带、城门洞暖金倒影与左侧粉紫桃林倒影
  float waveShift=sin(p.y*0.55-u_phase*2.0)*3.6+sin(p.y*1.3+u_phase*3.0)*1.6;
  float sunRef=exp(-pow((pWat.x-268.0-waveShift)/(28.0+wt*34.0),2.0))*(1.0-wt*0.22);
  float gateRef=exp(-pow((pWat.x-154.0-waveShift*0.6)/(14.0+wt*18.0),2.0))*(1.0-wt*0.38);
  float peachRef=exp(-pow((pWat.x-84.0)/(42.0+wt*15.0),2.0))*(1.0-wt*0.48);
  float ripFreq=p.y*(1.35+0.85*(1.0-wt))-u_phase*3.0+fbm(vec2(pWat.x*0.032,p.y*0.16))*5.5;
  float rip=smoothstep(0.55,0.93,sin(ripFreq));
  float darkRip=smoothstep(0.58,0.94,-sin(ripFreq*0.82+1.4));
  wc=mix(wc,vec3(0.99,0.79,0.72),sunRef*(0.52+0.30*rip));
  wc=mix(wc,vec3(1.0,0.89,0.70),gateRef*(0.46+0.26*rip));
  wc=mix(wc,vec3(0.86,0.69,0.85),peachRef*0.45);
  wc-=vec3(0.06,0.08,0.09)*darkRip*(0.35+0.40*wt);
  wc+=vec3(0.13,0.16,0.18)*rip*(1.0-wt*0.35)*0.55;
  col=mix(col,wc,smoothstep(bankY,bankY+1.8,p.y));
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const EPIC_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_phase;
uniform float u_cam;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 lp=uv*vec2(539.0,208.0), px=1.0/u_res;

// 1. 亚像素有机丝绢笔触微柔化（消除多边形数码锯齿，保留边缘清晰神韵）
vec2 jit=(vec2(n2(lp*1.6),n2(lp*1.6+5.3))-0.5)*0.32;
vec2 sUV=clamp(uv+jit*vec2(1.0/539.0,1.0/208.0),vec2(0.001),vec2(0.999));
vec3 c0=texture(u_tex,sUV).rgb;
vec3 cN=0.25*(texture(u_tex,clamp(sUV+vec2(px.x,0.0),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV-vec2(px.x,0.0),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV+vec2(0.0,px.y),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV-vec2(0.0,px.y),0.001,0.999)).rgb);
vec3 col=mix(c0,cN,0.22);

// 2. 实时平面水面镜像反射与横向波光潋滟（在开阔浅溪水域反射上方城楼飞檐、宫灯、飘动红旗与桃花林）
float bankY=152.0+4.0*smoothstep(220.0,450.0,lp.x-u_cam*0.85);
if(lp.y>bankY){
  float wt=clamp((lp.y-bankY)/(208.0-bankY),0.0,1.0);
  // 识别水面像素（排除前景高对比暗色马腿/护卫/左下巨石芦苇剪影，避免在人物身上叠倒影）
  float lum=dot(col,vec3(0.299,0.587,0.114));
  float fgLeft=smoothstep(96.0+u_cam*1.55,134.0+u_cam*1.55,lp.x);
  float waterMask=smoothstep(0.23,0.40,lum)*fgLeft*smoothstep(bankY,bankY+3.0,lp.y);
  float ripWave=sin(lp.y*(2.1-0.7*wt)-u_phase*4.0+n2(vec2(lp.x*0.08,lp.y*0.35))*3.2);
  float mirY=2.0*bankY-lp.y;
  if(mirY>4.0&&mirY<bankY&&waterMask>0.02){
    vec2 mirUV=vec2(clamp((lp.x+ripWave*(1.6+wt*2.8))/539.0,0.002,0.998),clamp(mirY/208.0,0.002,0.998));
    vec3 mirC=0.5*(texture(u_tex,mirUV).rgb+texture(u_tex,clamp(mirUV+vec2(px.x*2.0,0.0),0.002,0.998)).rgb);
    mirC=mix(mirC,vec3(0.46,0.61,0.70),0.28+0.25*wt);
    col=mix(col,mirC,waterMask*(0.27-0.12*wt));
  }
  // 细腻透视横向镜面水丝微光
  float fineGlint=smoothstep(0.76,0.98,ripWave)*(1.0-wt*0.35)*waterMask;
  col+=vec3(0.07,0.09,0.10)*fineGlint;
}

// 3. 破晓朝阳丁达尔体积柔光散射（Sun Bloom & Aerial Rim Haze）
vec2 sunP=vec2(270.0-u_cam*0.10+2.5*cos(u_phase),78.0-3.2*sin(u_phase));
vec2 sdV=lp-sunP;
float sd=length(sdV);
float rayAng=atan(sdV.y,sdV.x);
float godRay=0.5+0.5*sin(rayAng*7.0-u_phase)+0.3*sin(rayAng*13.0+1.2);
float sunBloom=exp(-sd*0.017)*(0.08+0.04*godRay)*smoothstep(185.0,68.0,lp.y);
// 广域柔光采样包裹城楼与人物逆光边缘
vec3 wideB=0.25*(texture(u_tex,clamp(uv+px*5.0,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv-px*5.0,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv+vec2(px.x,-px.y)*5.0,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv+vec2(-px.x,px.y)*5.0,0.002,0.998)).rgb);
float brightRim=max(0.0,dot(wideB-col,vec3(0.35)));
col+=vec3(1.0,0.82,0.72)*(sunBloom*0.55+brightRim*0.36*exp(-sd*0.006));

// 4. 东方绢本重彩经纬微肌理
float silk=(sin(lp.x*3.6)*0.5+sin(lp.y*3.8)*0.5)*0.006+(n2(lp*2.1)-0.5)*0.014;
fragColor=vec4(clamp(col+silk,0.0,1.0),1.0);
}`;
const PETALS = Array.from({ length: 28 }, (_, i) => [rnd(i, 1), rnd(i, 2), 1.3 + rnd(i, 3) * 1.4, rnd(i, 4) * TAU]);
const STONES = [
[172, 157, 5.2, 1.3], [190, 159, 6.5, 1.6], [156, 162, 7.2, 1.8], [208, 163, 8.2, 2.0], [230, 166, 9.5, 2.3],
[176, 169, 10.2, 2.5], [254, 171, 11.0, 2.6], [202, 175, 12.2, 2.9], [288, 176, 12.5, 3.0], [144, 178, 13.0, 3.2],
[238, 181, 14.2, 3.4], [330, 182, 13.8, 3.3], [272, 187, 16.0, 3.8], [180, 189, 15.2, 3.6], [364, 188, 14.5, 3.5],
[308, 193, 17.5, 4.1], [222, 196, 19.5, 4.6], [444, 192, 15.5, 3.6], [354, 199, 19.0, 4.4], [280, 203, 22.5, 5.1],
[420, 204, 19.5, 4.6], [474, 202, 17.0, 4.0], [152, 200, 20.0, 4.9], [386, 195, 11.5, 2.8]
];
function drawPavilion(g, cx, cy, sc, colRoof = '#435868', colWall = '#E4E0DC') {
g.save(); g.translate(cx, cy); g.scale(sc, sc);
g.fillStyle = colWall; g.fillRect(-7.5, -6.5, 15, 6.5);
g.fillStyle = 'rgba(116,128,146,0.42)'; g.fillRect(1, -6.5, 6.5, 6.5);
g.fillStyle = '#6E5254'; g.fillRect(-5.5, -5.2, 11, 2.0);
g.fillStyle = '#738294'; g.fillRect(-9.5, 0, 19, 2.4);
for (const [ry, rw, rh, lift] of [[-6.2, 23, 3.8, 2.8], [-11.4, 16, 3.5, 2.5]]) {
g.fillStyle = colRoof;
g.beginPath();
g.moveTo(-rw * 0.5 - 3.6, ry - lift);
g.quadraticCurveTo(-rw * 0.38, ry + 0.3, -rw * 0.28, ry);
g.lineTo(rw * 0.28, ry);
g.quadraticCurveTo(rw * 0.38, ry + 0.3, rw * 0.5 + 3.6, ry - lift);
g.lineTo(rw * 0.43, ry + rh); g.lineTo(-rw * 0.43, ry + rh); g.closePath(); g.fill();
g.strokeStyle = 'rgba(156,180,198,0.45)'; g.lineWidth = 0.55;
g.beginPath(); g.moveTo(-rw * 0.40, ry + 1.4); g.lineTo(rw * 0.40, ry + 1.4); g.stroke();
}
g.fillStyle = '#2B3B47';
g.beginPath(); g.moveTo(-4.5, -14.8); g.lineTo(0, -17.4); g.lineTo(4.5, -14.8); g.closePath(); g.fill();
g.restore();
}
CELLS[3] = (k, w, h, u) => {
const ph = (u / CYC) * TAU, prog = u / CYC;
const camX = Math.sin(ph) * 12.0;
const wind = 6.2 + Math.sin(ph) * 7.8 + Math.sin(ph * 2 - 0.8) * 4.8;
glCompose(k, 'ss04_epic_post_v8', EPIC_POST_FRAG, g => {
glLayer(g, 'ss04_karst_v8', KARST_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform1f(gl.getUniformLocation(prg, 'u_cam'), camX);
}, fb => {
const sg = fb.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#D8A2C6'); sg.addColorStop(0.64, '#FDE3B4'); sg.addColorStop(0.72, '#8CA8B8'); sg.addColorStop(1, '#263D45');
fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
}, 2);
const mtnArch = bake('ss04_mtn_arch_v6', bg => {
for (let s = 0; s < 6; s++) {
bg.fillStyle = s % 2 ? 'rgba(108,148,118,0.72)' : 'rgba(136,174,134,0.72)';
const y0 = 114 - s * 4.2;
bg.beginPath(); bg.moveTo(334 + s * 9, y0);
bg.quadraticCurveTo(386, y0 - 3.5, 438 - s * 5, y0 - 2.2);
bg.lineTo(442 - s * 5, y0 + 1.4); bg.lineTo(331 + s * 9, y0 + 3.2); bg.closePath(); bg.fill();
}
drawPavilion(bg, 82, 51, 0.52, '#516776', '#D2DAE2');
drawPavilion(bg, 385, 33, 0.58, '#415764', '#D4DCE0');
drawPavilion(bg, 458, 23, 0.62, '#3D525E', '#D0D8DC');
drawPavilion(bg, 418, 79, 0.68, '#4B6270', '#E2E6E4');
drawPavilion(bg, 358, 100, 0.64, '#546B78', '#E2E6E8');
drawPavilion(bg, 316, 107, 0.58, '#687C8E', '#E2E5EE');
});
g.drawImage(mtnArch, camX * 0.32, 0, CW, CH);
const gateArch = bake('ss04_gate_v6', bg => {
for (const [bx, by, sc, al] of [[52, 89, 0.78, 0.85], [76, 85, 0.86, 0.90], [100, 91, 0.76, 0.92], [216, 89, 0.90, 0.94], [246, 99, 0.78, 0.86], [274, 103, 0.70, 0.78], [312, 97, 0.72, 0.68]]) {
bg.save(); bg.globalAlpha = al;
bg.fillStyle = '#A3AEC4'; bg.fillRect(bx - 15 * sc, by, 30 * sc, 42 * sc);
bg.fillStyle = '#8E9BB4'; bg.fillRect(bx + 2 * sc, by, 13 * sc, 42 * sc);
drawPavilion(bg, bx, by, sc * 1.12, '#4A6072', '#EAE6E4');
bg.restore();
}
bg.fillStyle = '#A2ACC0'; poly(bg, [[90, 94], [212, 94], [219, 136], [83, 136]]); bg.fill();
bg.fillStyle = '#8A96AE'; poly(bg, [[176, 94], [212, 94], [219, 136], [180, 136]]); bg.fill();
bg.strokeStyle = 'rgba(122,134,158,0.35)'; bg.lineWidth = 0.6;
for (let y = 101; y < 134; y += 6.5) { bg.beginPath(); bg.moveTo(88, y); bg.lineTo(215, y); bg.stroke(); }
for (let x = 91; x < 211; x += 5.8) { bg.fillStyle = x > 175 ? '#828FA6' : '#ABB5C8'; bg.fillRect(x, 91.0, 3.8, 3.2); }
bg.fillStyle = '#7D89A0'; bg.fillRect(142, 98, 20, 4.5);
const ag = bg.createLinearGradient(152, 104, 152, 137);
ag.addColorStop(0, '#F0B69C'); ag.addColorStop(0.48, '#FCD8AE'); ag.addColorStop(1, '#FFF3D6');
bg.fillStyle = '#6A7890';
bg.beginPath(); bg.arc(152, 114, 12.6, Math.PI, 0); bg.lineTo(164.6, 137); bg.lineTo(139.4, 137); bg.closePath(); bg.fill();
bg.fillStyle = ag;
bg.beginPath(); bg.arc(152, 115, 10.6, Math.PI, 0); bg.lineTo(162.6, 137); bg.lineTo(141.4, 137); bg.closePath(); bg.fill();
bg.fillStyle = 'rgba(218,162,142,0.50)';
bg.fillRect(144, 119, 3.2, 18); bg.fillRect(156.5, 117, 3.8, 20); bg.fillRect(150, 124, 2.2, 13);
const rg = bg.createLinearGradient(152, 134, 182, 160);
rg.addColorStop(0, '#E8DFDE'); rg.addColorStop(0.5, '#C4CEDE'); rg.addColorStop(1, '#9EB4C8');
bg.fillStyle = rg;
poly(bg, [[139, 135], [165, 135], [202, 154], [150, 159], [122, 146]]); bg.fill();
bg.fillStyle = '#8FA8A4'; poly(bg, [[165, 135], [238, 136], [260, 151], [196, 153]]); bg.fill();
const gg = bg.createLinearGradient(30, 124, 155, 156);
gg.addColorStop(0, '#4E725E'); gg.addColorStop(0.55, '#6B8F74'); gg.addColorStop(1, '#84A48A');
bg.fillStyle = gg;
poly(bg, [[-10, 118], [96, 128], [142, 138], [160, 155], [88, 156], [-10, 145]]); bg.fill();
drawPavilion(bg, 121, 132, 0.84, '#465C6E', '#EFEBE6');
drawPavilion(bg, 198, 132, 0.88, '#465C6E', '#EAE6E2');
for (const [rx, ry, rw, rh] of [[96, 146, 12, 5.5], [114, 149, 10, 4.2], [130, 153, 9.5, 3.8], [145, 156, 8, 3.0], [78, 144, 14, 6.5]]) {
bg.fillStyle = '#384F58'; bg.beginPath(); bg.ellipse(rx, ry, rw, rh, 0.08, 0, TAU); bg.fill();
bg.fillStyle = '#65808A'; bg.beginPath(); bg.ellipse(rx - rw * 0.15, ry - rh * 0.22, rw * 0.78, rh * 0.65, 0.05, 0, TAU); bg.fill();
}
bg.fillStyle = '#523C42'; bg.fillRect(118, 81, 68, 10.5); bg.fillRect(126, 66, 52, 8.5);
bg.fillStyle = '#9A635E';
for (let x = 122; x < 182; x += 5.0) bg.fillRect(x, 84, 2.8, 5.2);
for (let x = 130; x < 174; x += 5.0) bg.fillRect(x, 69, 2.6, 4.2);
for (const [ry, rw, rh, lift] of [[90.5, 114, 8.0, 9.2], [74.0, 90, 8.2, 8.8]]) {
const rfG = bg.createLinearGradient(152, ry - 4, 152, ry + rh);
rfG.addColorStop(0, '#587184'); rfG.addColorStop(0.55, '#3E5466'); rfG.addColorStop(1, '#273744');
bg.fillStyle = rfG;
bg.beginPath();
bg.moveTo(152 - rw * 0.5 - 14, ry - lift);
bg.quadraticCurveTo(152 - rw * 0.43, ry + 0.6, 152 - rw * 0.30, ry);
bg.lineTo(152 + rw * 0.30, ry);
bg.quadraticCurveTo(152 + rw * 0.43, ry + 0.6, 152 + rw * 0.5 + 14, ry - lift);
bg.quadraticCurveTo(152 + rw * 0.49, ry + rh * 0.68, 152 + rw * 0.44, ry + rh);
bg.lineTo(152 - rw * 0.44, ry + rh);
bg.quadraticCurveTo(152 - rw * 0.49, ry + rh * 0.68, 152 - rw * 0.5 - 14, ry - lift);
bg.fill();
bg.strokeStyle = 'rgba(138,166,188,0.34)'; bg.lineWidth = 0.55;
for (let tx = -rw * 0.42; tx <= rw * 0.42; tx += 3.6) {
bg.beginPath(); bg.moveTo(152 + tx * 0.88, ry + 0.6); bg.lineTo(152 + tx, ry + rh - 0.5); bg.stroke();
}
bg.strokeStyle = '#7894A8'; bg.lineWidth = 0.8;
bg.beginPath(); bg.moveTo(152 - rw * 0.44, ry + rh - 0.6); bg.lineTo(152 + rw * 0.44, ry + rh - 0.6); bg.stroke();
}
const topRG = bg.createLinearGradient(152, 56, 152, 74);
topRG.addColorStop(0, '#5D778B'); topRG.addColorStop(1, '#394E5F');
bg.fillStyle = topRG; poly(bg, [[133, 59.5], [171, 59.5], [185, 74], [119, 74]]); bg.fill();
bg.strokeStyle = '#2B3D4B'; bg.lineWidth = 1.6;
bg.beginPath(); bg.moveTo(132, 59.5); bg.lineTo(172, 59.5); bg.stroke();
bg.fillStyle = '#2E4150';
poly(bg, [[128, 55], [131.5, 48.5], [134.5, 52], [134, 60.5], [129.5, 60.5]]); bg.fill();
poly(bg, [[176, 55], [172.5, 48.5], [169.5, 52], [170, 60.5], [174.5, 60.5]]); bg.fill();
bg.strokeStyle = '#453044'; bg.lineCap = 'round';
for (const [tx, ty, lean] of [[34, 114, -6], [58, 113, 4], [82, 118, -5], [104, 124, 6]]) {
bg.lineWidth = 2.1; bg.beginPath(); bg.moveTo(tx, 136); bg.quadraticCurveTo(tx + lean * 0.4, ty + 12, tx + lean * 0.6, ty + 4); bg.stroke();
bg.lineWidth = 1.2; bg.beginPath(); bg.moveTo(tx + lean * 0.5, ty + 8); bg.lineTo(tx - 11, ty - 5);
bg.moveTo(tx + lean * 0.6, ty + 5); bg.lineTo(tx + 12, ty - 3); bg.stroke();
}
const pCols = ['#8E6BA8', '#AD83C6', '#CC9DDD', '#E7BBE9', '#FCE3F8'];
for (let i = 0; i < 92; i++) {
const q = i / 91;
const cx = 8 + rnd(i, 1) * 106, cy = 88 + rnd(i, 2) * 38 + (cx > 86 ? 7 : 0);
const shade = clamp((126 - cy) / 36 * 0.55 + q * 0.55, 0, 0.99);
const ci = Math.floor(shade * 5);
gouache(bg, cx, cy, 4.5 + rnd(i, 3) * 4.4, 3.2 + rnd(i, 4) * 3.0, (rnd(i, 5) - 0.5) * 0.7, pCols[ci], i + 40, 0.28);
}
for (let i = 0; i < 120; i++) {
const fx = 6 + rnd(i, 11) * 110, fy = 86 + rnd(i, 12) * 39 + (fx > 86 ? 6 : 0);
bg.fillStyle = i % 3 === 0 ? '#FFF2FD' : i % 2 ? '#F6CAF0' : '#DCAAE6';
bg.beginPath(); bg.arc(fx, fy, 0.75 + rnd(i, 13) * 1.05, 0, TAU); bg.fill();
}
});
g.save(); g.translate(camX * 0.52, 0);
g.drawImage(gateArch, 0, 0, CW, CH);
for (const lx of [127, 177]) {
const lsw = Math.sin(ph * 2 + lx) * 1.5 + wind * 0.09;
softGlow(g, lx + lsw, 100.5, 13, [255, 204, 112], 0.50 + 0.12 * Math.sin(ph * 2));
g.fillStyle = '#4A3430'; g.fillRect(lx - 2.8 + lsw, 94.2, 5.6, 1.3);
g.fillStyle = '#FFE494'; g.fillRect(lx - 2.4 + lsw, 95.5, 4.8, 8.2);
g.fillStyle = '#FFA852'; g.fillRect(lx - 1.4 + lsw, 96.8, 2.8, 5.4);
g.strokeStyle = '#CD5652'; g.lineWidth = 0.9;
g.beginPath(); g.moveTo(lx + lsw, 103.8); g.lineTo(lx + lsw + wind * 0.16, 108.5); g.stroke();
}
for (const [fx, fy] of [[84, 84], [93, 85], [102, 86], [202, 85], [211, 84]]) {
g.strokeStyle = '#566576'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(fx, fy + 8); g.lineTo(fx, fy - 5); g.stroke();
g.fillStyle = '#D46262'; poly(g, [[fx, fy - 4.5], [fx + 6.0, fy - 2.6 + Math.sin(ph * 3 + fx) * 1.4], [fx, fy + 0.2]]); g.fill();
}
for (let i = 0; i < 10; i++) {
const q = (i + prog) / 10;
const rx = mix(174, 151, q) + Math.sin(i * 2.3) * 4.2 * (1 - q * 0.6);
const ry = mix(153, 135.5, q), rsc = mix(0.26, 0.09, q);
const ral = q > 0.88 ? (1 - q) / 0.12 : (q < 0.10 ? q / 0.10 : 0.85);
g.save(); g.globalAlpha = ral; g.translate(rx, ry); g.scale(rsc, rsc);
g.fillStyle = i % 2 ? '#6E8586' : '#7E8E98';
poly(g, [[-4, -42], [-14, -26], [-12, 0], [12, 0], [14, -26], [4, -42]]); g.fill();
g.fillStyle = '#3C4E54'; g.beginPath(); g.arc(0, -46, 3.8, 0, TAU); g.fill();
g.restore();
}
g.restore();
for (let i = 0; i < 8; i++) {
const p = (prog + i / 8) % 1, al = Math.sin(p * Math.PI) * 0.92;
const bx = 256 + p * 82 - camX * 0.15, by = 60 - p * 30 + Math.sin(i * 2.1) * 3.8 + Math.sin(ph * 3 + i) * 1.3;
const fl = Math.sin(ph * 5 + i * 0.9) * 2.2;
g.strokeStyle = `rgba(255,250,244,${al.toFixed(3)})`; g.lineWidth = 0.95;
g.beginPath(); g.moveTo(bx - 2.9, by + fl * 0.5); g.quadraticCurveTo(bx - 1.0, by - 1.9, bx, by);
g.quadraticCurveTo(bx + 1.0, by - 1.9, bx + 2.9, by + fl * 0.5); g.stroke();
}
g.save(); g.translate(camX * 0.85, 0);
const f1 = Math.sin(ph * 2 - 0.5) * 6.0 + wind * 0.34;
const f2 = Math.sin(ph * 2 - 1.4) * 10.2 + wind * 0.64;
const f3 = Math.sin(ph * 2 - 2.3) * 14.0 + wind * 0.96;
const drawRippleCuts = (cx, y0, w0, h0) => {
for (let s = 0; s < 4; s++) {
const sy = y0 + 4 + s * (h0 * 0.23);
const sx = cx + Math.sin(ph * 3 + sy * 0.5) * 3.5;
g.fillStyle = s % 2 ? 'rgba(132,168,188,0.28)' : 'rgba(236,208,202,0.20)';
g.fillRect(sx - w0 * 0.55, sy, w0 * 1.1, 1.1);
}
};
for (const [rx, ry, rw, rh, colR] of [
[194, 163, 14, 24, 'rgba(58,82,84,0.30)'],
[226, 169, 19, 32, 'rgba(96,90,74,0.32)'],
[262, 174, 22, 34, 'rgba(56,84,80,0.34)'],
[308, 180, 27, 28, 'rgba(94,80,120,0.36)']
]) {
const wob = Math.sin(ph * 2 + rx * 0.1) * 1.8;
const rg2 = g.createLinearGradient(rx, ry, rx, ry + rh);
rg2.addColorStop(0, colR); rg2.addColorStop(1, 'rgba(46,72,82,0.04)');
g.fillStyle = rg2;
poly(g, [[rx - rw * 0.48, ry], [rx + rw * 0.48, ry], [rx + rw * 0.34 + wob, ry + rh], [rx - rw * 0.34 + wob, ry + rh]]); g.fill();
drawRippleCuts(rx, ry, rw, rh * 0.85);
}
g.fillStyle = 'rgba(178,88,92,0.28)';
poly(g, [[274, 180], [292 + f1 * 0.25, 183], [304 + f3 * 0.45, 206], [276 + f2 * 0.3, 207]]); g.fill();
drawRippleCuts(288, 182, 28, 22);
{
const hx = 398, hy = 201, gait = ph * 2;
g.save(); g.translate(hx, hy + 0.8); g.scale(1, -0.66);
const legRef = [[-35, -38, 0.75 * TAU], [2, -36, 0.25 * TAU], [-23, -37, 0.0], [18, -37, 0.5 * TAU]];
g.strokeStyle = 'rgba(30,48,54,0.38)'; g.lineCap = 'round'; g.lineWidth = 5.2;
for (const [hipX, hipY, lPh] of legRef) {
const sw = Math.sin(gait + lPh), lift = Math.max(0, Math.cos(gait + lPh));
const hoofX = hipX + sw * 9.8 + lift * 1.4, hoofY = -lift * 6.5;
g.beginPath(); g.moveTo(hoofX, hoofY); g.lineTo(hipX + sw * 4, hipY * 0.72); g.stroke();
}
g.fillStyle = 'rgba(46,62,70,0.26)';
g.beginPath(); g.ellipse(-6, -28, 33, 12, 0, 0, TAU); g.fill();
g.restore();
}
for (const [sx, sy, rx, ry] of STONES) {
g.fillStyle = 'rgba(24,42,50,0.32)';
g.beginPath(); g.ellipse(sx + 0.6, sy + ry * 0.68, rx * 0.98, ry * 0.78, 0, 0, TAU); g.fill();
g.fillStyle = '#293D46';
g.beginPath(); g.moveTo(sx - rx, sy + 0.2);
g.quadraticCurveTo(sx - rx * 0.72, sy - ry * 1.15, sx - rx * 0.05, sy - ry * 1.05);
g.quadraticCurveTo(sx + rx * 0.76, sy - ry * 0.98, sx + rx, sy + 0.2);
g.quadraticCurveTo(sx + rx * 0.6, sy + ry * 0.48, sx, sy + ry * 0.48);
g.quadraticCurveTo(sx - rx * 0.65, sy + ry * 0.48, sx - rx, sy + 0.2); g.fill();
g.fillStyle = '#627D89';
poly(g, [[sx - rx * 0.92, sy - 0.1], [sx - rx * 0.58, sy - ry * 0.96], [sx + rx * 0.42, sy - ry * 0.88], [sx + rx * 0.18, sy - ry * 0.08]]); g.fill();
g.fillStyle = '#7C96A2';
poly(g, [[sx - rx * 0.78, sy - ry * 0.22], [sx - rx * 0.52, sy - ry * 0.94], [sx + rx * 0.06, sy - ry * 0.86], [sx - rx * 0.15, sy - ry * 0.25]]); g.fill();
const glA = 0.34 + 0.18 * Math.sin(ph * 2 + sx * 0.4);
g.strokeStyle = `rgba(232,246,255,${glA.toFixed(2)})`; g.lineWidth = 0.65;
g.beginPath();
g.moveTo(sx - rx * 0.82, sy + ry * 0.42); g.lineTo(sx - rx * 0.12, sy + ry * 0.46);
g.moveTo(sx + rx * 0.18, sy + ry * 0.44); g.lineTo(sx + rx * 0.72, sy + ry * 0.38);
g.stroke();
}
for (const [lx, ly, lr] of [[190, 202, 7.2], [206, 205, 6.0], [222, 199, 5.2], [240, 204, 6.8], [254, 206, 5.0], [176, 205, 5.4]]) {
g.fillStyle = 'rgba(26,46,44,0.28)'; g.beginPath(); g.ellipse(lx + 0.5, ly + 0.9, lr, lr * 0.26, 0, 0, TAU); g.fill();
g.fillStyle = '#587E62'; g.beginPath(); g.ellipse(lx, ly, lr, lr * 0.26, 0, 0.25, TAU - 0.12); g.lineTo(lx, ly); g.fill();
g.fillStyle = '#759B78'; g.beginPath(); g.ellipse(lx - lr * 0.2, ly - 0.2, lr * 0.55, lr * 0.14, 0, 0, TAU); g.fill();
}
for (let i = 0; i < 6; i++) {
const q = (i + prog) / 6;
const px = mix(196, 166, Math.pow(q, 0.88)) - Math.sin(q * Math.PI) * 18;
const py = mix(162, 150.5, q), sc = mix(0.50, 0.24, q);
const al = q > 0.86 ? (1 - q) / 0.14 : (q < 0.08 ? q / 0.08 : 1);
const stepS = Math.sin(ph * 2 + i * 1.3);
g.save(); g.globalAlpha = al; g.translate(px, py - Math.abs(stepS) * 1.2 * sc); g.scale(sc, sc);
g.fillStyle = '#384D50'; g.fillRect(-4.5 + stepS * 1.8, -9, 2.8, 10); g.fillRect(1.8 - stepS * 1.8, -9, 2.8, 10);
g.fillStyle = '#78908D'; poly(g, [[-3, -44], [-15, -30], [-14 + wind * 0.15, -7], [14 + wind * 0.22, -7], [15, -29], [4, -44]]); g.fill();
g.fillStyle = '#526A69'; poly(g, [[1, -44], [15, -29], [14 + wind * 0.22, -7], [2, -7]]); g.fill();
g.fillStyle = '#253338'; g.beginPath(); g.arc(0, -48, 3.8, 0, TAU); g.fill(); g.fillRect(-1.4, -54, 2.8, 4);
g.restore();
}
{
const st = Math.sin(ph * 2 + 0.8);
g.save(); g.translate(194, 163 - Math.abs(st) * 0.8); g.scale(0.55, 0.55);
g.strokeStyle = '#425056'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-8, -14); g.lineTo(-5, -95); g.moveTo(-12, -90); g.lineTo(4, -92); g.stroke();
g.fillStyle = '#CA6E6C'; poly(g, [[-10, -89], [3, -91], [5 + wind * 0.34, -62], [-2, -68], [-9 + wind * 0.24, -60]]); g.fill();
g.fillStyle = '#36494C'; g.fillRect(-5 + st * 2.1, -10, 3, 11); g.fillRect(2 - st * 2.1, -10, 3, 11);
g.fillStyle = '#728B87'; poly(g, [[-3, -46], [-17, -30], [-15 + wind * 0.16, -8], [15 + wind * 0.26, -8], [17, -29], [4, -46]]); g.fill();
g.fillStyle = '#4A6260'; poly(g, [[1, -46], [17, -29], [15 + wind * 0.26, -8], [2, -8]]); g.fill();
g.fillStyle = '#1E2A2F'; g.beginPath(); g.arc(0, -50, 3.8, 0, TAU); g.fill(); g.fillRect(-1.5, -56, 3, 4.5);
g.restore();
}
{
const st = Math.sin(ph * 2 + 1.9), rp = (prog * 2 + 0.3) % 1;
g.strokeStyle = `rgba(232,246,255,${((1 - rp) * 0.38).toFixed(3)})`; g.lineWidth = 0.7;
g.beginPath(); g.ellipse(226 + rp * 4, 170, 6 + rp * 11, 1.0 + rp * 1.5, 0, 0, TAU); g.stroke();
g.save(); g.translate(226, 169 - Math.abs(st) * 1.1); g.scale(0.74, 0.74);
g.strokeStyle = '#38464C'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, 0); g.lineTo(22, -82); g.stroke();
g.fillStyle = '#D2DBE2'; poly(g, [[22, -91], [19.8, -82], [24.2, -82]]); g.fill();
g.fillStyle = '#C96664'; poly(g, [[22, -82], [29 + wind * 0.32, -75 + wind * 0.2], [25 + wind * 0.38, -68 + wind * 0.25], [21.5, -77]]); g.fill();
g.fillStyle = '#2E3F44'; g.fillRect(-5.5 + st * 2.6, -12, 3.4, 13); g.fillRect(2.2 - st * 2.6, -12, 3.4, 13);
g.fillStyle = '#5D7074'; poly(g, [[-11, -34], [12, -34], [13 + wind * 0.16, -9], [-12 + wind * 0.1, -9]]); g.fill();
g.fillStyle = '#44565A'; poly(g, [[1, -34], [12, -34], [13 + wind * 0.16, -9], [2, -9]]); g.fill();
g.fillStyle = '#B29068'; g.fillRect(-17, -33, 12, 13); g.fillStyle = '#846646'; g.fillRect(-11, -33, 6, 13);
g.fillStyle = '#C8AC7E';
poly(g, [[-4, -49], [-21, -31], [-14 + wind * 0.14, -27], [-3, -29], [9 + wind * 0.2, -26], [21 + wind * 0.28, -30], [5, -49]]); g.fill();
g.fillStyle = '#A0855B'; poly(g, [[2, -49], [21 + wind * 0.28, -30], [9 + wind * 0.2, -26], [1, -29]]); g.fill();
g.strokeStyle = 'rgba(92,72,46,0.42)'; g.lineWidth = 0.65;
g.beginPath(); g.moveTo(-2, -47); g.lineTo(-13, -29); g.moveTo(0, -47); g.lineTo(-4, -29); g.moveTo(2, -47); g.lineTo(12, -28); g.stroke();
g.fillStyle = '#1E282E'; g.beginPath(); g.arc(0, -51, 3.8, 0, TAU); g.fill();
g.fillStyle = '#D2B88C'; poly(g, [[-21, -52], [0, -60.5], [21, -52], [0, -50]]); g.fill();
g.fillStyle = '#9A805A'; poly(g, [[0, -60.5], [21, -52], [0, -50]]); g.fill();
g.restore();
g.fillStyle = 'rgba(238,249,255,0.68)';
for (const dx of [-3.5, 0.5, 4.0]) { g.beginPath(); g.ellipse(226 + dx, 169.5, 2.2, 0.6, 0, 0, TAU); g.fill(); }
}
{
const st = Math.sin(ph * 2 + 0.4), rp = (prog * 2 + 0.7) % 1;
g.strokeStyle = `rgba(232,246,255,${((1 - rp) * 0.40).toFixed(3)})`; g.lineWidth = 0.75;
g.beginPath(); g.ellipse(262 + rp * 5, 175, 8 + rp * 13, 1.2 + rp * 1.8, 0, 0, TAU); g.stroke();
g.strokeStyle = '#433534'; g.lineWidth = 1.85;
g.beginPath(); g.moveTo(266, 156); g.quadraticCurveTo(273, 114, 281, 73); g.moveTo(269, 82.5); g.lineTo(295, 76.5); g.stroke();
g.fillStyle = '#C45E5C'; g.fillRect(269.8, 82.5, 1.3, 4.2); g.fillRect(293.2, 77, 1.3, 4.2);
const flagBody = dense([
[273, 82], [291, 77.6],
[291 + f1 * 0.34, 98 + f1 * 0.08],
[293 + f2 * 0.52, 115 + f2 * 0.13],
[311 + f3 * 0.90, 130 + f3 * 0.16],
[291 + f2 * 0.58, 119 + f2 * 0.11],
[285 + f2 * 0.50, 121 + f2 * 0.11],
[299 + f3 * 0.84, 136 + f3 * 0.18],
[277 + f2 * 0.42, 120 + f2 * 0.09],
[272 + f1 * 0.26, 101]
], 4);
g.fillStyle = '#BA6E72'; poly(g, flagBody); g.fill();
g.fillStyle = '#A1595F';
poly(g, dense([[283, 79.4], [291, 77.6], [293 + f2 * 0.52, 115 + f2 * 0.13], [311 + f3 * 0.90, 130 + f3 * 0.16], [288 + f2 * 0.48, 118]], 3)); g.fill();
const cxF = 282 + f1 * 0.30, cyF = 98 + f1 * 0.08;
g.strokeStyle = 'rgba(238,208,176,0.74)'; g.lineWidth = 0.95;
g.beginPath(); g.arc(cxF, cyF, 4.3, 0, TAU); g.arc(cxF - 2.8, cyF + 2.1, 2.5, 0, TAU); g.arc(cxF + 2.8, cyF + 1.7, 2.5, 0, TAU); g.stroke();
g.save(); g.translate(262, 174 - Math.abs(st) * 1.2); g.scale(0.84, 0.84);
g.fillStyle = '#293B3E'; g.fillRect(-5.0 + st * 2.6, -12, 3.4, 13); g.fillRect(2.2 - st * 2.6, -12, 3.4, 13);
g.fillStyle = '#658078';
poly(g, [[-8, -36], [-12 + wind * 0.12, -7.5], [11 + wind * 0.22, -7], [9, -36]]); g.fill();
g.fillStyle = '#475F59';
poly(g, [[0, -36], [9, -36], [11 + wind * 0.22, -7], [1 + wind * 0.12, -7.2]]); g.fill();
g.fillStyle = '#58726A'; poly(g, [[-6, -48], [-16, -33], [-13, -19], [-7, -23]]); g.fill();
g.fillStyle = '#759087'; poly(g, [[4, -49], [20, -33], [16, -21], [6, -27]]); g.fill();
g.fillStyle = '#7D978E'; poly(g, [[-4, -50], [-16, -34], [-4, -30], [7, -32], [18, -34], [5, -50]]); g.fill();
g.fillStyle = '#526B64'; poly(g, [[1, -50], [5, -50], [18, -34], [7, -32], [1, -31]]); g.fill();
g.strokeStyle = '#384E48'; g.lineWidth = 0.75;
g.beginPath(); g.moveTo(-16, -34); g.lineTo(-4, -30); g.lineTo(18, -34); g.stroke();
g.fillStyle = '#E6BA9E'; poly(g, [[-4.8, -52], [-4.8, -57.5], [-1, -57.5], [-1, -51]]); g.fill();
g.fillStyle = '#1B252A'; g.beginPath(); g.arc(0.5, -54.5, 4.0, 0, TAU); g.fill();
poly(g, [[1, -58], [4.8, -62.5], [6.0, -59.5], [2.5, -56]]); g.fill();
g.restore();
g.fillStyle = 'rgba(238,249,255,0.72)';
for (const dx of [-4.5, 0, 4.5]) { g.beginPath(); g.ellipse(262 + dx, 174.6, 2.5, 0.65, 0, 0, TAU); g.fill(); }
}
{
const st = Math.sin(ph * 2 + 2.6), rp = (prog * 2 + 0.1) % 1;
g.strokeStyle = `rgba(232,246,255,${((1 - rp) * 0.44).toFixed(3)})`; g.lineWidth = 0.8;
g.beginPath(); g.ellipse(308 + rp * 6, 181, 10 + rp * 15, 1.5 + rp * 2.0, 0, 0, TAU); g.stroke();
g.save(); g.translate(308, 180 - Math.abs(st) * 1.3); g.scale(0.94, 0.94);
g.fillStyle = '#282E3E'; g.fillRect(-6.5 + st * 3.2, -13, 3.8, 14); g.fillRect(3.2 - st * 3.2, -13, 3.8, 14);
g.save(); g.translate(10, -42); g.rotate(0.40);
g.fillStyle = '#735E54'; g.fillRect(-3.2, -9, 6.4, 15);
g.strokeStyle = '#3E322D'; g.lineWidth = 1.05;
for (const ax of [-1.8, 0, 1.8]) { g.beginPath(); g.moveTo(ax, -9); g.lineTo(ax, -15.5); g.stroke(); }
g.restore();
const cw1 = wind * 0.52 + Math.sin(ph * 2 - 0.9) * 4.8;
g.fillStyle = '#605578'; poly(g, [[-5, -52], [-17, -31], [-12, -10], [8, -10]]); g.fill();
g.fillStyle = '#A898BE';
poly(g, [[-5, -53], [-10, -28], [-8 + cw1 * 0.2, -8], [14 + cw1 * 0.52, -7], [19 + cw1 * 0.72, -18], [30 + cw1 * 1.1, -21 - cw1 * 0.14], [6, -53]]); g.fill();
g.fillStyle = '#8F7EA8';
poly(g, [[-2, -53], [6 + cw1 * 0.35, -7.5], [14 + cw1 * 0.52, -7], [19 + cw1 * 0.72, -18], [3, -53]]); g.fill();
g.fillStyle = '#776792';
poly(g, [[2, -53], [30 + cw1 * 1.1, -21 - cw1 * 0.14], [18 + cw1 * 0.68, -19], [1, -32]]); g.fill();
g.strokeStyle = 'rgba(104,88,132,0.45)'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(-3, -51); g.lineTo(-2 + cw1 * 0.22, -8); g.stroke();
g.fillStyle = '#E8BC9F'; poly(g, [[-4.8, -54], [-4.8, -59.5], [-1, -59.5], [-1, -53]]); g.fill();
g.fillStyle = '#1C202A'; g.beginPath(); g.arc(0.6, -57, 4.1, 0, TAU); g.fill();
poly(g, [[2, -60], [6.8, -65], [7.8, -62], [3.5, -58]]); g.fill();
g.restore();
g.fillStyle = 'rgba(240,250,255,0.74)';
for (const dx of [-5, 0, 5.5]) { g.beginPath(); g.ellipse(308 + dx, 180.7, 2.8, 0.7, 0, 0, TAU); g.fill(); }
}
{
const hx = 398, hy = 201, gait = ph * 2;
const hBob = Math.sin(gait * 2) * 1.6;
const headNod = Math.sin(gait + 0.6) * 2.5;
for (let r = 0; r < 3; r++) {
const rp = (prog * 3 + r / 3) % 1;
g.strokeStyle = `rgba(235,248,255,${((1 - rp) * 0.46).toFixed(3)})`; g.lineWidth = 0.85;
g.beginPath(); g.ellipse(hx - 4 + rp * 10, hy + 1.2, 24 + rp * 34, 2.3 + rp * 3.4, 0, 0, TAU); g.stroke();
}
g.save(); g.translate(hx, hy + hBob);
const legCfg = [
[-34, -40, 0.75 * TAU, '#2C3B40', '#222E33', 9.2],
[3, -38, 0.25 * TAU, '#2E3D42', '#222E33', 10.2],
[-22, -39, 0.0, '#4C5D62', '#36454A', 10.8],
[17, -40, 0.5 * TAU, '#506267', '#38484D', 12.6]
];
for (const [hipX, hipY, lPh, cLit, cShd, wTop] of legCfg) {
const cyc = gait + lPh, sw = Math.sin(cyc), lift = Math.max(0, Math.cos(cyc));
const kneeX = hipX + sw * 5.6 - lift * 2.8, kneeY = hipY + 19.5 - lift * 4.8;
const hoofX = hipX + sw * 9.6 + lift * 1.4, hoofY = 0.4 - lift * 7.0;
const legRib = ribbon([[hipX, hipY], [kneeX, kneeY], [hoofX, hoofY]], q => q < 0.5 ? mix(wTop, 3.6, q * 2) : mix(3.6, 2.2, (q - 0.5) * 2));
g.fillStyle = cLit; poly(g, legRib); g.fill();
g.fillStyle = cShd; poly(g, [[hipX + 1.4, hipY], [kneeX + 1.1, kneeY], [hoofX + 0.8, hoofY], [hoofX, hoofY], [kneeX, kneeY]]); g.fill();
g.fillStyle = cLit; g.beginPath(); g.arc(kneeX, kneeY, 2.0, 0, TAU); g.fill();
if (lift < 0.32) {
const sp = (0.32 - lift) / 0.32;
g.fillStyle = `rgba(244,252,255,${(0.82 * sp).toFixed(2)})`;
for (const [ox, rw] of [[-3.8, 2.8], [0.4, 3.4], [4.2, 2.4]]) {
g.beginPath(); g.ellipse(hoofX + ox * sp, 0.6, rw * sp + 0.8, 0.75, 0, 0, TAU); g.fill();
}
for (const [dx, dy, r] of [[-6.0, -2.8, 0.85], [-2.2, -3.6, 0.7], [4.6, -3.2, 0.9], [7.4, -1.8, 0.68]]) {
g.beginPath(); g.arc(hoofX + dx * sp, dy * sp, r, 0, TAU); g.fill();
}
}
}
g.fillStyle = '#46575C';
g.beginPath();
g.moveTo(-25, -71);
g.bezierCurveTo(-33, -81, -39, -91 + headNod * 0.5, -45, -95 + headNod * 0.8);
g.lineTo(-41, -101.5 + headNod * 0.8); g.lineTo(-46.5, -97.5 + headNod * 0.8);
g.lineTo(-50.5, -101.5 + headNod * 0.8); g.lineTo(-51.5, -95.5 + headNod * 0.8);
g.bezierCurveTo(-56.5, -93.5 + headNod, -61.5, -90 + headNod, -63, -86.5 + headNod);
g.lineTo(-61.8, -82 + headNod);
g.bezierCurveTo(-58, -81 + headNod, -55, -82.5 + headNod * 0.8, -51.5, -80.5 + headNod * 0.7);
g.bezierCurveTo(-47.5, -78.5 + headNod * 0.5, -46, -72.5, -45, -67);
g.bezierCurveTo(-46, -52, -40, -40, -30, -35);
g.bezierCurveTo(-15, -32, 9, -32, 24, -34);
g.bezierCurveTo(33, -38, 34, -57, 26, -67);
g.bezierCurveTo(17, -75, -6, -73, -25, -71);
g.closePath(); g.fill();
g.fillStyle = '#D8C7AE';
g.beginPath(); g.moveTo(-45.5, -73);
g.bezierCurveTo(-48, -58, -43, -43, -31, -35.5);
g.lineTo(-24, -39);
g.bezierCurveTo(-28, -50, -30, -61, -32, -67); g.closePath(); g.fill();
g.fillStyle = '#B8A58D';
g.beginPath(); g.moveTo(-36, -69); g.bezierCurveTo(-36, -55, -33, -44, -24, -39); g.lineTo(-29, -36.5);
g.bezierCurveTo(-37, -45, -40, -57, -39, -70); g.closePath(); g.fill();
g.fillStyle = '#66787D';
poly(g, [[-51.5, -95.5 + headNod * 0.8], [-63, -86.5 + headNod], [-60, -84.5 + headNod], [-49, -92 + headNod * 0.8]]); g.fill();
g.fillStyle = '#596B70';
g.beginPath(); g.moveTo(2, -65); g.bezierCurveTo(18, -68, 31, -61, 30, -45);
g.bezierCurveTo(23, -37, 8, -40, 2, -52); g.closePath(); g.fill();
g.fillStyle = '#303F44';
poly(g, [[-26, -35], [22, -34], [27, -42], [6, -43], [-19, -41]]); g.fill();
g.fillStyle = '#1E2A2F';
poly(g, [[-44.5, -94.5 + headNod * 0.8], [-35, -85 + headNod * 0.5], [-26, -71], [-30.5, -71], [-39.5, -83.5 + headNod * 0.5]]); g.fill();
g.beginPath(); g.arc(-55.5, -89.5 + headNod * 0.9, 1.1, 0, TAU); g.fill();
g.strokeStyle = '#524038'; g.lineWidth = 0.95;
g.beginPath(); g.moveTo(-59.5, -82 + headNod); g.quadraticCurveTo(-52, -61, -32, -73); g.stroke();
const tw = wind * 0.48 + Math.sin(ph * 2 - 1.2) * 5.2;
g.fillStyle = '#222F34';
g.beginPath(); g.moveTo(21, -56);
g.bezierCurveTo(28, -51, 31 + tw * 0.42, -29, 28 + tw * 0.8, -7);
g.bezierCurveTo(22 + tw * 0.55, -15, 19, -33, 17, -51); g.closePath(); g.fill();
g.fillStyle = '#544038'; poly(g, [[-27, -75], [4, -75], [0, -43], [-25, -42]]); g.fill();
g.strokeStyle = '#C8A46C'; g.lineWidth = 1.1;
poly(g, [[-24, -72], [0, -72], [-3, -46], [-22, -45]]); g.stroke();
g.fillStyle = '#6B4655';
g.beginPath(); g.moveTo(-14, -118);
g.bezierCurveTo(-24, -104, -31, -86, -32, -55);
g.lineTo(-12, -62); g.lineTo(14, -63); g.lineTo(12, -92); g.lineTo(0, -118); g.closePath(); g.fill();
g.fillStyle = '#553543'; poly(g, [[-20, -90], [-30, -57], [-17, -60], [-11, -86]]); g.fill();
g.fillStyle = '#4A2D3A'; poly(g, [[-5, -118], [12, -92], [14, -63], [-5, -63]]); g.fill();
g.strokeStyle = 'rgba(202,166,122,0.65)'; g.lineWidth = 0.85;
g.beginPath(); g.moveTo(-31.5, -55.5); g.lineTo(-12, -62); g.stroke();
g.fillStyle = '#7A967E';
g.beginPath(); g.moveTo(-2, -78); g.lineTo(25, -82);
g.quadraticCurveTo(32, -72, 28, -61); g.lineTo(1, -58);
g.quadraticCurveTo(-6, -67, -2, -78); g.fill();
g.fillStyle = '#5D7862';
poly(g, [[-4, -68], [1, -58], [28, -61], [29.5, -67], [2, -64]]); g.fill();
g.fillStyle = '#6A866E'; g.beginPath(); g.ellipse(-1, -68, 4.5, 9.2, -0.15, 0, TAU); g.fill();
g.strokeStyle = 'rgba(214,228,210,0.55)'; g.lineWidth = 0.7;
g.beginPath(); g.arc(-1, -68, 2.6, 0, Math.PI * 1.5); g.stroke();
g.strokeStyle = '#3F5644'; g.lineWidth = 1.1;
g.beginPath(); g.moveTo(7, -79.5); g.lineTo(9, -59.5); g.moveTo(19, -81); g.lineTo(21, -60.5); g.stroke();
g.fillStyle = '#6D574D'; poly(g, [[2, -62], [32, -64.5], [36, -48.5], [6, -46.5]]); g.fill();
g.fillStyle = '#4E3C35'; poly(g, [[2, -62], [6, -46.5], [12.5, -46.5], [9.5, -62]]); g.fill();
g.strokeStyle = 'rgba(168,140,124,0.78)'; g.lineWidth = 0.95;
g.beginPath(); g.moveTo(15, -58.5); g.lineTo(29, -59.5); g.lineTo(30, -51.5); g.lineTo(17, -50.5); g.lineTo(17, -55.5); g.lineTo(24.5, -56); g.stroke();
const tSw = wind * 0.26 + Math.sin(ph * 2 - 0.6) * 3.0;
g.fillStyle = '#6E5343'; poly(g, [[35, -51.5], [38 + tSw * 0.52, -37.5], [34 + tSw * 0.52, -37.5]]); g.fill();
g.strokeStyle = '#D2AF70'; g.lineWidth = 1.05; g.beginPath(); g.moveTo(-2, -60); g.lineTo(-2 + tSw * 0.16, -51); g.stroke();
g.strokeStyle = '#8CD0BE'; g.lineWidth = 2.0; g.beginPath(); g.arc(-2 + tSw * 0.22, -47, 3.8, 0, TAU); g.stroke();
g.fillStyle = '#F3D57A';
poly(g, [[-3.0 + tSw * 0.26, -42.5], [-1.0 + tSw * 0.26, -42.5], [0.8 + tSw * 0.68, -28], [-4.2 + tSw * 0.68, -28]]); g.fill();
const cFlap = wind * 0.28 + Math.sin(ph * 2 - 0.7) * 2.8;
g.fillStyle = '#CFCAC0';
g.beginPath(); g.moveTo(-8, -118);
g.lineTo(-7, -87);
g.quadraticCurveTo(3, -89, 16 + cFlap, -88);
g.bezierCurveTo(12 + cFlap * 0.5, -102, 6, -112, 0, -118); g.closePath(); g.fill();
g.fillStyle = '#BAB4AA';
poly(g, [[-8, -118], [-7, -87], [-1, -87.5], [-4, -118]]); g.fill();
g.fillStyle = '#867E82';
g.beginPath(); g.moveTo(-12, -118);
g.bezierCurveTo(-20, -112, -26, -101, -28, -90);
g.quadraticCurveTo(-19, -83, -7, -87);
g.lineTo(-8, -118); g.closePath(); g.fill();
g.fillStyle = '#4A4952';
poly(g, [[-13, -119], [-18, -112.5], [-8, -110.5], [1, -116], [0, -119]]); g.fill();
g.strokeStyle = '#4E444A'; g.lineWidth = 0.85;
g.beginPath(); g.moveTo(-28, -90); g.quadraticCurveTo(-19, -83, -7, -87); g.quadraticCurveTo(3, -89, 16 + cFlap, -88);
g.moveTo(-8, -111); g.lineTo(-7, -87); g.stroke();
g.strokeStyle = 'rgba(222,216,212,0.86)'; g.lineWidth = 1.05;
g.beginPath(); g.arc(-19, -93, 3.4, -0.2, Math.PI * 1.4); g.arc(-13.8, -96.8, 2.8, 0, Math.PI * 1.35);
g.arc(-10.2, -92.5, 2.2, 0.2, Math.PI * 1.3); g.stroke();
g.fillStyle = '#EABC9F'; poly(g, [[-14, -121], [-14.8, -129], [-9, -129], [-8.5, -119]]); g.fill();
g.fillStyle = '#192128';
poly(g, [[-13, -129.5], [-4, -129.5], [-1, -119], [-9, -119], [-10.5, -125]]); g.fill();
poly(g, [[-5.5, -129], [3.5, -136], [5.2, -133], [-2.5, -127]]); g.fill();
const r1 = wind * 0.72 + Math.sin(ph * 2 - 0.6) * 6.4, r2 = wind * 1.15 + Math.sin(ph * 2 - 1.5) * 9.8;
g.strokeStyle = '#623E50'; g.lineWidth = 2.1; g.lineCap = 'round';
g.beginPath();
g.moveTo(-2.5, -128.5); g.bezierCurveTo(10, -133 + r1 * 0.24, 21, -125 - r1 * 0.28, 34 + r2 * 0.48, -127 + r2 * 0.32);
g.moveTo(-2.0, -126); g.bezierCurveTo(10, -125 + r1 * 0.28, 20, -117 + r1 * 0.24, 31 + r2 * 0.42, -116 + r2 * 0.38);
g.stroke();
g.restore();
}
g.restore();
{
const gx = 500 + camX * 1.35, gy = 207 - Math.abs(Math.sin(ph * 2 + 1.1)) * 1.6;
const gSw = wind * 0.22;
g.save(); g.translate(gx, gy);
g.fillStyle = '#202E33'; g.fillRect(-16, -15, 8.5, 16); g.fillRect(6, -15, 8.5, 16);
g.fillStyle = 'rgba(240,250,255,0.72)';
g.beginPath(); g.ellipse(-11.5, -0.3, 6.8, 0.8, 0, 0, TAU); g.ellipse(10.5, -0.3, 6.8, 0.8, 0, 0, TAU); g.fill();
g.fillStyle = '#566E72'; poly(g, [[-18, -92], [-27, -14], [25 + gSw, -13], [20 + gSw * 0.5, -92]]); g.fill();
g.fillStyle = '#42585C'; poly(g, [[-7, -92], [5, -92], [6 + gSw * 0.3, -13.5], [-10, -13.5]]); g.fill();
g.fillStyle = '#32464A'; poly(g, [[4, -92], [20 + gSw * 0.5, -92], [25 + gSw, -13], [5 + gSw * 0.3, -13]]); g.fill();
g.fillStyle = '#485F63'; poly(g, [[-21, -86], [-37, -52], [-31, -24], [-18, -28], [-15, -62]]); g.fill();
g.fillStyle = '#6A8084'; poly(g, [[12, -84], [37, -77], [38 + gSw, -35], [16 + gSw * 0.4, -44]]); g.fill();
g.fillStyle = '#546A6E'; poly(g, [[22, -81], [37, -77], [38 + gSw, -35], [25 + gSw * 0.6, -39]]); g.fill();
g.fillStyle = '#3F5458'; poly(g, [[16 + gSw * 0.4, -44], [38 + gSw, -35], [35 + gSw, -22], [18 + gSw * 0.4, -30]]); g.fill();
g.fillStyle = '#22282B'; g.fillRect(-17.5, -65, 36.5, 3.8);
g.fillStyle = '#6F8689'; poly(g, [[-9, -108], [-36, -86], [-18, -74], [10, -75], [35, -84], [9, -108]]); g.fill();
g.fillStyle = '#405659'; poly(g, [[1, -108], [9, -108], [35, -84], [10, -75], [0, -75]]); g.fill();
g.strokeStyle = '#29393D'; g.lineWidth = 1.0;
g.beginPath(); g.moveTo(-22, -88); g.lineTo(-10, -75); g.moveTo(1, -108); g.lineTo(0, -14); g.stroke();
g.fillStyle = '#E5B79A'; poly(g, [[-9.5, -109], [-10, -119], [-2.5, -119], [-2.5, -107]]); g.fill();
g.fillStyle = '#182024'; poly(g, [[-8, -119.5], [4, -119.5], [6.5, -107], [-3, -107]]); g.fill();
poly(g, [[2, -119], [8, -125.5], [10, -122], [4.5, -117]]); g.fill();
g.strokeStyle = '#1E292D'; g.lineWidth = 2.6;
g.beginPath(); g.moveTo(14, 2); g.lineTo(18, -154); g.stroke();
g.fillStyle = '#E5B79A'; g.fillRect(12.2, -83, 5.5, 5.6);
g.fillStyle = '#D8E2E8'; poly(g, [[18, -182], [13.2, -158], [16, -154], [20, -154], [22.8, -158]]); g.fill();
g.fillStyle = '#8F9FA8'; poly(g, [[18, -182], [18, -154], [20, -154], [22.8, -158]]); g.fill();
const spW = wind * 0.64 + Math.sin(ph * 2 - 0.8) * 6.4;
g.fillStyle = '#BE5456';
poly(g, [[18, -154], [31 + spW * 0.58, -143 + spW * 0.18], [39 + spW, -129 + spW * 0.28], [29 + spW * 0.68, -137]]); g.fill();
poly(g, [[18, -152], [26 + spW * 0.48, -138], [32 + spW * 0.82, -123 + spW * 0.28], [22 + spW * 0.38, -136]]); g.fill();
g.restore();
}
g.save(); g.translate(camX * 1.55, 0);
g.fillStyle = 'rgba(22,38,44,0.38)'; g.fillRect(-26, 186, 148, 22);
g.fillStyle = '#24373D';
g.beginPath(); g.moveTo(-26, 114); g.bezierCurveTo(6, 104, 42, 114, 66, 138);
g.bezierCurveTo(80, 154, 88, 174, 90, 192); g.lineTo(-26, 208); g.closePath(); g.fill();
g.fillStyle = '#3B545C';
g.beginPath(); g.moveTo(-26, 116); g.bezierCurveTo(2, 108, 32, 116, 48, 142);
g.quadraticCurveTo(24, 162, -26, 154); g.closePath(); g.fill();
g.fillStyle = '#4E6972'; poly(g, [[4, 127], [32, 125], [50, 148], [22, 157]]); g.fill();
for (let m = 0; m < 18; m++) {
const mx = -18 + m * 4.5, my = 113 + Math.pow(Math.max(0, m - 4), 1.45) * 0.72 + (m % 2) * 1.4;
gouache(g, mx, my, 7.5, 3.8, 0.22, m % 3 === 0 ? '#6A8F6E' : '#4C7058', m + 120, 0.24);
}
g.fillStyle = '#2C434A';
g.beginPath(); g.moveTo(56, 174); g.bezierCurveTo(76, 163, 108, 164, 124, 188);
g.lineTo(124, 208); g.lineTo(48, 208); g.closePath(); g.fill();
for (let m = 0; m < 9; m++) {
gouache(g, 66 + m * 5.2, 169 + Math.abs(m - 4) * 1.1, 5.6, 2.8, 0.1, m % 2 ? '#618568' : '#486B54', m + 150, 0.22);
}
for (const [bx, lean, bh, colL] of [[-6, 24, 58, '#2C4B42'], [8, 36, 68, '#3B6150'], [22, -18, 52, '#29463E'], [38, 32, 62, '#466E58'], [56, 26, 48, '#345848'], [74, 30, 44, '#3F6652'], [92, 22, 38, '#2E4E42'], [114, 18, 32, '#3B604E']]) {
const lSw = wind * 0.55 + Math.sin(ph * 2 - bx * 0.04) * 4.5;
const sp = dense([[bx, 208], [bx + lean * 0.45 + lSw * 0.4, 208 - bh * 0.55], [bx + lean + lSw, 208 - bh]], 5);
g.fillStyle = colL; poly(g, ribbon(sp, q => (1 - q) * 3.4)); g.fill();
}
const reeds = [
[-8, 208, 20, 120, 1.18, 0.0], [6, 208, 42, 128, 1.24, 0.5], [20, 208, 62, 142, 1.12, 1.0],
[36, 208, 78, 132, 1.06, 1.5], [52, 208, 94, 154, 0.98, 2.0], [68, 208, 110, 167, 0.90, 2.5], [14, 208, 34, 160, 0.96, 0.8]
];
for (const [rx0, ry0, tx0, ty0, rsc, off] of reeds) {
const rSw = wind * 0.82 + Math.sin(ph * 2 - off) * 7.2;
const mx = mix(rx0, tx0, 0.55) + rSw * 0.45, my = mix(ry0, ty0, 0.62);
const tx = tx0 + rSw + 12 * rsc, ty = ty0 + Math.abs(rSw) * 0.24 + 4 * rsc;
g.strokeStyle = '#75967E'; g.lineWidth = 1.2 * rsc;
g.beginPath(); g.moveTo(rx0, ry0); g.quadraticCurveTo(mx, my, tx - 6 * rsc, ty - 1.5 * rsc); g.stroke();
const sx0 = mix(mx, tx - 7 * rsc, 0.38), sy0 = mix(my, ty - 2 * rsc, 0.38);
for (let f = 0; f < 15; f++) {
const fq = f / 14;
const px = mix(sx0, tx, fq), py = mix(sy0, ty, fq) - Math.sin(fq * Math.PI) * 3.8 * rsc;
const fAng = 0.24 + fq * 0.58, fLen = (15.5 - fq * 7.5) * rsc * Math.sin(0.25 + fq * 2.4);
featherTuft(g, px, py, fAng, Math.max(4, fLen), 2.1 * rsc, 0.24, f % 2 ? 'rgba(253,245,238,0.82)' : 'rgba(240,226,226,0.70)');
featherTuft(g, px, py, fAng - 0.42, Math.max(3, fLen * 0.78), 1.5 * rsc, 0.15, 'rgba(255,250,245,0.78)');
featherTuft(g, px, py, fAng - 0.78, Math.max(2.5, fLen * 0.52), 1.1 * rsc, 0.08, 'rgba(246,232,232,0.58)');
}
}
for (const [fx0, fy0, fh, off] of [[44, 208, 37, 0.2], [64, 208, 45, 0.9], [82, 208, 33, 1.6], [134, 208, 30, 2.2], [148, 208, 23, 2.7]]) {
const fSw = wind * 0.44 + Math.sin(ph * 2 - off) * 4.0;
g.strokeStyle = '#3D6250'; g.lineWidth = 1.2;
g.beginPath(); g.moveTo(fx0, fy0); g.quadraticCurveTo(fx0 + fSw * 0.5, fy0 - fh * 0.5, fx0 + fSw, fy0 - fh); g.stroke();
for (let b = 0; b < 8; b++) {
const bq = 0.38 + b * 0.085, px = fx0 + fSw * bq + (b % 2 ? 2.1 : -2.1), py = fy0 - fh * bq;
g.fillStyle = b % 3 === 0 ? '#D498DC' : b % 2 ? '#B672BC' : '#8E4E9E';
g.beginPath(); g.ellipse(px, py, 2.2, 1.3, (b % 2 ? 0.45 : -0.45), 0, TAU); g.fill();
}
}
g.fillStyle = '#192928';
poly(g, [[-26, 0], [56, 0], [30, 17], [16, 45], [20, 72], [28, 96], [20, 100], [8, 74], [2, 48], [-26, 94]]); g.fill();
poly(g, [[22, 18], [62, 6], [98, 0], [136, 0], [164, 11], [202, 9], [234, 17], [258, 14], [232, 20], [200, 13], [160, 16], [124, 5], [92, 6], [58, 16], [34, 28]]); g.fill();
poly(g, [[124, 4], [150, 19], [178, 24], [204, 32], [176, 27], [146, 22]]); g.fill();
g.fillStyle = '#36524B';
poly(g, [[4, 2], [44, 0], [26, 15], [13, 44], [17, 70], [11, 68], [6, 44], [-8, 62]]); g.fill();
poly(g, [[24, 16], [62, 5], [98, 0], [126, 2], [90, 5], [58, 13], [32, 22]]); g.fill();
g.fillStyle = '#537562';
poly(g, [[14, 10], [36, 3], [22, 18], [10, 38], [8, 24]]); g.fill();
poly(g, [[48, 8], [84, 2], [72, 7], [44, 14]]); g.fill();
const vines = [[12, 4, 96], [26, 2, 114], [40, 5, 92], [54, 2, 106], [68, 2, 124], [84, 4, 82], [102, 4, 70], [120, 5, 52], [138, 7, 60], [158, 10, 48], [178, 12, 36]];
for (let i = 0; i < vines.length; i++) {
const [vx, vy0, vh] = vines[i];
const vSw = wind * 0.50 + Math.sin(ph * 2 - i * 0.55) * 5.6;
g.strokeStyle = 'rgba(42,66,58,0.82)'; g.lineWidth = 0.70;
g.beginPath(); g.moveTo(vx, vy0); g.quadraticCurveTo(vx + vSw * 0.45, vy0 + vh * 0.52, vx + vSw, vy0 + vh); g.stroke();
for (let li = 0; ; li++) {
const y = vy0 + 5.5 + li * 5.8 + (i % 2) * 1.8;
if (y >= vy0 + vh - 2) break;
const q = (y - vy0) / vh;
const stemX = vx + vSw * (0.9 * q * q + 0.1 * q);
const side = li % 2 === 0 ? -1 : 1;
const sz = (1.12 - q * 0.34) * (0.82 + 0.35 * rnd(i, li));
const lCol = (li + i) % 3 === 0 ? '#5D865E' : (li + i) % 2 === 0 ? '#3D624C' : '#264036';
g.fillStyle = lCol;
featherTuft(g, stemX, y, Math.PI * 0.5 + side * (0.55 + 0.25 * rnd(li, i)), 4.6 * sz, 2.7 * sz, side * 0.15, lCol);
if (li % 3 === 1 && q < 0.78) {
const c2 = '#4E7554';
featherTuft(g, stemX, y + 1.2, Math.PI * 0.5 - side * 0.62, 3.6 * sz, 2.1 * sz, -side * 0.12, c2);
}
}
}
for (const [lx, ly, ang, scL] of [[168, 12, 0.3, 1.0], [184, 13, -0.4, 1.1], [198, 11, 0.2, 0.95], [214, 15, 0.5, 1.05], [228, 18, -0.3, 1.0], [244, 16, 0.25, 0.9], [256, 15, 0.1, 0.85], [162, 22, 0.4, 0.95], [180, 25, -0.25, 1.0], [198, 30, 0.35, 0.9]]) {
const dx = wind * 0.14, dy = Math.sin(ph * 2 + lx) * 1.1;
featherTuft(g, lx + dx, ly + dy, ang, 7.2 * scL, 3.0 * scL, 0.1, '#3A5E4A');
featherTuft(g, lx + dx, ly + dy, ang + 0.9, 5.8 * scL, 2.5 * scL, -0.1, '#588060');
}
g.restore();
for (const [rx, ry, sz, off] of PETALS) {
const p = (rx + prog) % 1, al = Math.sin(p * Math.PI) * 0.88;
const px = 28 + p * 490 + camX * 1.1, py = 86 + ry * 78 + Math.sin(p * TAU * 2 + off) * 10 + p * 25;
g.fillStyle = `rgba(252,214,242,${al.toFixed(3)})`;
g.beginPath(); g.ellipse(px, py, sz, sz * 0.55, p * TAU * 2 + off, 0, TAU); g.fill();
}
}, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform1f(gl.getUniformLocation(prg, 'u_cam'), camX);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
