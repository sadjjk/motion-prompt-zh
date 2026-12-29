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
const GOUACHE_BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<5;i++){v+=a*noise2(p);p=m*p*2.04+vec2(3.1,1.7);a*=0.5;}return v;}
float billowFbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){float n=1.0-abs(noise2(p)*2.0-1.0);v+=a*(n*n);p=m*p*2.08+vec2(2.3,4.1);a*=0.5;}return v;}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
float cloudField(vec2 p){
vec2 c0=vec2(11.0*cos(u_phase),5.5*sin(u_phase)),c1=vec2(13.0*cos(u_phase-1.1),-6.0*sin(u_phase-1.1));
float d=length((p-(vec2(68.0,96.0)+c0))/vec2(44.0,38.0))-1.0;
d=smin(d,length((p-(vec2(26.0,112.0)+c0*0.8))/vec2(38.0,34.0))-1.0,0.35);
d=smin(d,length((p-(vec2(110.0,109.0)-c1*0.7))/vec2(36.0,30.0))-1.0,0.35);
d=smin(d,length((p-(vec2(198.0,106.0)+c1))/vec2(34.0,28.0))-1.0,0.32);
d=smin(d,length((p-(vec2(228.0,118.0)+c0*0.9))/vec2(30.0,24.0))-1.0,0.32);
d=smin(d,length((p-(vec2(166.0,118.0)-c0*0.7))/vec2(28.0,22.0))-1.0,0.32);
vec2 q=p*0.030, swirl=vec2(cos(u_phase),sin(u_phase))*0.42;
vec2 warp=vec2(fbm(q+vec2(1.2,3.4)+swirl),fbm(q+vec2(5.2,1.3)-swirl))*0.68;
return d-billowFbm(q*1.55+warp)*0.45+0.14-fbm(p*vec2(0.26,0.30)+swirl*0.5)*0.065;
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float paper=(fbm(p*0.55)-0.5)*0.042+(noise2(p*2.4)-0.5)*0.022;
vec3 col=mix(vec3(0.11,0.41,0.69),vec3(0.30,0.60,0.83),pow(clamp(p.y/145.0,0.0,1.0),0.88))+(fbm(p*vec2(0.04,0.22))-0.5)*0.04;
if(p.y<96.0&&p.x<320.0){
  float wx=mod(p.x-(u_phase/6.2831853)*280.0,280.0);
  float wisp=smoothstep(0.55,0.86,fbm(vec2(wx*0.035,p.y*0.09+1.7)))*exp(-pow((wx-140.0)/95.0,2.0))*exp(-pow((p.y-42.0)/24.0,2.0));
  col=mix(col,vec3(0.95,0.96,0.98),wisp*0.46);
}
float cd=cloudField(p);
if(cd<0.05){
  float s=clamp((cloudField(p+vec2(-10.0,-11.5))-cd)*3.4+0.54+(fbm(p*0.13+2.1)-0.5)*0.24-(p.y-76.0)*0.0052,0.0,1.0);
  vec3 cCol=mix(vec3(0.58,0.68,0.85),vec3(0.75,0.79,0.90),smoothstep(0.16,0.36,s));
  cCol=mix(cCol,vec3(0.95,0.91,0.88),smoothstep(0.40,0.60,s));
  cCol=mix(cCol,vec3(0.995,0.975,0.945),smoothstep(0.64,0.82,s));
  col=mix(col,cCol,smoothstep(0.038,-0.022,cd));
}
float h1=104.0-7.0*sin(p.x*0.032)+14.0*smoothstep(55.0,185.0,p.x)+(fbm(vec2(p.x*0.035,1.0))-0.5)*12.0;
if(p.y>h1&&p.x<310.0){
  float mt=clamp((p.y-h1)/38.0,0.0,1.0);
  vec3 m1=mix(vec3(0.15,0.42,0.44),vec3(0.12,0.35,0.38),mt);
  m1=mix(m1,vec3(0.24,0.53,0.42),smoothstep(0.48,0.68,fbm(p*vec2(0.11,0.16)))*(1.0-mt*0.5));
  col=mix(col,m1,smoothstep(0.0,1.4,p.y-h1));
}
float h2=124.0+7.0*sin(p.x*0.025+1.2)+(fbm(vec2(p.x*0.045,4.2))-0.5)*10.0;
if(p.y>h2&&p.x<325.0){
  float br=fbm(p*0.18),tc=billowFbm(p*vec2(0.085,0.11));
  vec3 m2=mix(vec3(0.10,0.29,0.23),vec3(0.24,0.49,0.28),smoothstep(0.28,0.66,tc+(br-0.5)*0.3));
  float mb=exp(-pow((p.y-(h2+12.0+sin(p.x*0.02)*5.0))/5.5,2.0));
  m2=mix(m2,vec3(0.39,0.62,0.32),mb*0.72*smoothstep(0.35,0.65,br));
  col=mix(col,m2,smoothstep(0.0,1.5,p.y-h2));
}
float tAx=486.0-(150.0-p.y)*0.42,tHW=46.0+max(0.0,p.y-95.0)*0.52+(fbm(p*vec2(0.06,0.03))-0.5)*12.0;
float td=max(tHW-abs(p.x-tAx),(p.y<82.0)?(20.0-abs(p.x-(415.0-(75.0-p.y)*0.95))):-99.0);
if(td>0.0&&p.y<156.0){
  float cyl=clamp((p.x-(tAx-tHW))/(2.0*tHW),0.0,1.0),cr=smoothstep(0.32,0.48,fbm(vec2(p.x*0.28+(p.y-100.0)*0.11,p.y*0.055)));
  float dl=smoothstep(0.36,0.68,fbm(p*0.045+vec2(2.1+0.55*cos(u_phase),0.7+0.42*sin(u_phase))))*smoothstep(45.0,105.0,p.y);
  vec3 tCol=mix(vec3(0.16,0.18,0.15),vec3(0.36,0.35,0.29),cr);
  tCol=mix(tCol,vec3(0.58,0.55,0.46),dl*cr*(0.4+0.6*sin(cyl*3.14159)));
  float mm=smoothstep(0.53,0.66,fbm(p*vec2(0.11,0.09)+6.3))*smoothstep(28.0,75.0,p.y);
  tCol=mix(tCol,mix(vec3(0.28,0.47,0.21),vec3(0.56,0.72,0.27),dl*0.8+0.2*noise2(p*0.3)),mm*0.88);
  col=mix(col,tCol,smoothstep(0.0,1.4,td));
}
float slopeY=183.0-(p.x/539.0)*69.0+sin(p.x*0.018)*3.5+(fbm(vec2(p.x*0.08,2.0))-0.5)*4.2;
if(p.y>slopeY){
  vec2 gd=mat2(0.94,-0.34,0.34,0.94)*p;
  float windGlow=0.13*sin(p.x*0.025+p.y*0.015-u_phase*2.0)+0.06*sin(p.x*0.052-u_phase*2.0+1.1);
  float lit=clamp(fbm(p*0.045+1.9)*0.62+fbm(gd*vec2(0.32,0.085))*0.54+exp(-(p.y-slopeY)*0.085)*0.34+windGlow,0.0,1.0);
  lit-=smoothstep(382.0+12.0*sin(u_phase),475.0+10.0*cos(u_phase),p.x)*(1.0-smoothstep(118.0,160.0,p.y))*0.38;
  lit-=exp(-pow((p.x-302.0)/70.0,2.0)-pow((p.y-168.0)/12.0,2.0))*0.42+exp(-pow((p.x-174.0)/22.0,2.0)-pow((p.y-178.0)/8.0,2.0))*0.38;
  lit=clamp(lit,0.06,1.0);
  vec3 gCol=mix(vec3(0.17,0.38,0.19),vec3(0.36,0.60,0.23),smoothstep(0.16,0.40,lit));
  gCol=mix(gCol,vec3(0.62,0.79,0.29),smoothstep(0.42,0.66,lit));
  gCol=mix(gCol,vec3(0.84,0.91,0.46),smoothstep(0.68,0.88,lit));
  col=mix(col,gCol,smoothstep(0.0,1.6,p.y-slopeY));
}
vec2 rp=(p-vec2(124.0,198.0))/vec2(36.0,18.0);
float rDist=length(rp)-1.0+(fbm(p*0.09)-0.5)*0.24;
if(rDist<0.0){
  float rLit=clamp(0.55-rp.x*0.35-rp.y*0.45+(fbm(p*0.24)-0.5)*0.35,0.0,1.0);
  col=mix(col,mix(vec3(0.44,0.43,0.38),vec3(0.76,0.73,0.66),smoothstep(0.25,0.72,rLit)),smoothstep(0.0,-0.08,rDist));
}
fragColor=vec4(clamp(col+paper,0.0,1.0),1.0);
}`;
const GOUACHE_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res, u_face, u_cat, u_hand;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<3;i++){v+=a*noise2(p);p=p*2.05+1.9;a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y),lp=uv*vec2(539.0,208.0);
float fk=smoothstep(14.0,30.0,length(lp-u_face));
float hk=smoothstep(12.0,24.0,length(lp-u_hand));
float vk=smoothstep(12.0,26.0,length(lp-vec2(304.0,128.0)));
float ck=smoothstep(9.0,20.0,length(lp-u_cat));
float pt=fk*hk*min(1.0,vk*0.4+0.6)*ck;
vec2 jit=(vec2(fbm(lp*1.35),fbm(lp*1.35+7.4))-0.5)*1.35*pt,px=1.0/u_res;
vec2 bUV=clamp(uv+jit*vec2(1.0/539.0,1.0/208.0),vec2(0.001),vec2(0.999));
vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
for(int j=-1;j<=0;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.2).rgb;m0+=c;s0+=c*c;}
for(int j=-1;j<=0;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.2).rgb;m1+=c;s1+=c*c;}
for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.2).rgb;m2+=c;s2+=c*c;}
for(int j=0;j<=1;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.2).rgb;m3+=c;s3+=c*c;}
m0*=0.25;m1*=0.25;m2*=0.25;m3*=0.25;
float v0=dot(abs(s0*0.25-m0*m0),vec3(1)),v1=dot(abs(s1*0.25-m1*m1),vec3(1)),v2=dot(abs(s2*0.25-m2*m2),vec3(1)),v3=dot(abs(s3*0.25-m3*m3),vec3(1));
vec3 kw=m0;float minV=v0;
if(v1<minV){minV=v1;kw=m1;}if(v2<minV){minV=v2;kw=m2;}if(v3<minV){minV=v3;kw=m3;}
vec3 col=mix(texture(u_tex,bUV).rgb,kw,0.65*pt);
col*=(1.0-clamp(sqrt(minV)*2.2,0.0,0.12)*pt*0.45);
float paper=(fbm(lp*0.85)-0.5)*0.032+(noise2(lp*2.8)-0.5)*0.022;
fragColor=vec4(pow(clamp(col+paper,0.0,1.0),vec3(0.97)),1.0);
}`;
const OAK_LEAF = new Path2D('M 0 0 C 3 -3, 7 -3.5, 9 -1.5 C 11 -3.2, 15 -2.5, 16 0 C 15 2.5, 11 3.2, 9 1.5 C 7 3.5, 3 3, 0 0 Z');
const PETAL = new Path2D('M 0 0 C -2.8 -2.2, -3.6 -6.2, -1.4 -7.6 C -0.4 -8.2, 0.4 -8.2, 1.4 -7.6 C 3.6 -6.2, 2.8 -2.2, 0 0 Z');
const BELL = new Path2D('M 0 -5.5 C 2.8 -5.2, 4.2 -1.2, 5.2 3.8 C 3.2 2.6, 2.2 4.6, 0 4.8 C -2.2 4.6, -3.2 2.6, -5.2 3.8 C -4.2 -1.2, -2.8 -5.2, 0 -5.5 Z');
const FORE_WING = new Path2D('M 3 0 C 0 -16, -6 -38, -16 -45 C -24 -48, -32 -38, -30 -22 C -28 -10, -15 -1, 3 0 Z');
const HIND_WING = new Path2D('M 1 2 C -14 -7, -33 -6, -42 3 C -48 8, -58 6, -72 11 C -58 10, -47 12, -41 16 C -45 20, -52 25, -59 29 C -48 26, -37 20, -28 16 C -16 15, -5 10, 1 2 Z');
function drawOakCluster(g, cx, cy, count, sx, sy, cA, cB, vCol, seedBase) {
for (let i = 0; i < count; i++) {
const s = seedBase + i, lx = cx + (rnd(s, 1) - 0.5) * sx, ly = cy + (rnd(s, 2) - 0.5) * sy;
const sc = 0.72 + rnd(s, 3) * 0.65, ang = (rnd(s, 4) - 0.5) * 2.4 + 0.3;
g.save(); g.translate(lx, ly); g.rotate(ang); g.scale(sc, sc);
g.fillStyle = i % 2 ? cA : cB; g.fill(OAK_LEAF);
if (vCol && i % 3 === 0) { g.strokeStyle = vCol; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1, 0); g.lineTo(13, 0); g.stroke(); }
g.restore();
}
}
function drawBlossom(g, x, y, sc, type, rot = 0) {
g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
if (type === 'bell') {
g.fillStyle = '#6A60CC'; g.fill(BELL);
g.fillStyle = '#9B92F0'; g.beginPath(); g.ellipse(-1.4, -0.6, 1.5, 3.2, -0.18, 0, TAU); g.fill();
} else {
const cM = type === 'purple' ? '#857BE4' : type === 'yellow' ? '#FACA38' : '#FCF9F2';
const cS = type === 'purple' ? '#675CC8' : type === 'yellow' ? '#DF9E1E' : '#D5DCE6';
for (let p = 0; p < 5; p++) {
g.save(); g.rotate((p / 5) * TAU);
g.fillStyle = cS; g.save(); g.translate(0.4, 0.5); g.fill(PETAL); g.restore();
g.fillStyle = cM; g.fill(PETAL); g.restore();
}
g.fillStyle = type === 'yellow' ? '#C96E12' : '#EEA824';
g.beginPath(); g.arc(0, 0, 2.0, 0, TAU); g.fill();
}
g.restore();
}
const bezPt = (p0, p1, p2, p3, t) => {
const i = 1 - t;
return [
i * i * i * p0[0] + 3 * i * i * t * p1[0] + 3 * i * t * t * p2[0] + t * t * t * p3[0],
i * i * i * p0[1] + 3 * i * i * t * p1[1] + 3 * i * t * t * p2[1] + t * t * t * p3[1]
];
};
const SWAY_BOUGHS = [
{ key: 'ss10_b0', x: 54, y: 12, sx: 125, sy: 28, n: 40, seed: 0, roses: [[46, 22, 0.95], [62, 13, 0.82]] },
{ key: 'ss10_b1', x: 254, y: 48, sx: 90, sy: 30, n: 36, seed: 1000, roses: [[284, 14, 1.15], [262, 42, 0.86]] },
{ key: 'ss10_b2', x: 344, y: 42, sx: 102, sy: 36, n: 40, seed: 1200, roses: [[318, 18, 0.88], [374, 24, 1.0]] },
{ key: 'ss10_b3', x: 486, y: 58, sx: 118, sy: 82, n: 56, seed: 800, roses: [[454, 36, 1.12], [472, 28, 0.95], [510, 27, 1.18], [525, 39, 0.98]] }
];
const CAT_TAIL = new Path2D('M -12 0 C -22 -4, -27 -17, -22 -27 C -19.5 -31, -15 -30, -15 -26 C -15 -22, -19 -17, -17 -11 C -15 -6, -11 -3, -9 0 Z');
const CAT_TORSO = new Path2D('M -14 2 C -17 -8, -12 -22, -3 -28 C 3 -30, 8 -28, 9 -23 C 9.6 -14, 9.2 -5, 10.2 2 C 4 3.8, -8 3.8, -14 2 Z');
const CAT_HEAD = new Path2D('M -5 -26 C -8 -31, -6.5 -37, -2 -40 C -3 -44, -2.5 -47, -1 -48 C 1.5 -46, 3.2 -44, 4.8 -43.5 C 6.5 -45.5, 8.2 -47.5, 9.5 -47.5 C 10.2 -44.5, 9.8 -41.5, 11 -39.5 C 15.2 -38.2, 16.8 -35.5, 15.2 -32.2 C 13.5 -28.8, 9.5 -26.5, 6.5 -25.2 C 2 -24.2, -2.5 -24.5, -5 -26 Z');
const SHOE_P = new Path2D('M -64 1 C -57 -2, -50 1, -48 6 C -55 11, -70 14, -79 11 C -81 7, -73 3, -64 1 Z');
const VEST_P = new Path2D('M -9 -73 C -3 -78, 8 -78, 15 -68 C 22 -55, 26 -42, 27 -34 C 14 -28, -2 -27, -12 -32 C -14 -44, -14 -59, -9 -73 Z');
const FACE_P = new Path2D('M -4 -109 C -9.5 -107, -12.2 -102, -12.6 -98.2 C -13.0 -96.2, -16.8 -94.4, -17.2 -92.8 C -17.4 -91.6, -15.4 -90.6, -14.8 -89.8 C -15.4 -88.7, -15.6 -87.8, -14.8 -87.0 C -15.2 -86.0, -14.8 -85.0, -13.8 -84.3 C -14.1 -83.1, -14.1 -81.0, -12.0 -79.6 C -8.4 -77.9, -2.2 -78.5, 3.2 -81.0 C 8.5 -84.5, 11.0 -94.0, 8.0 -103.0 C 5.0 -108.0, 0.0 -110.0, -4 -109 Z');
const FACE_LINE = new Path2D('M -12.6 -98.2 C -13.0 -96.2, -16.8 -94.4, -17.2 -92.8 C -17.4 -91.6, -15.4 -90.6, -14.8 -89.8 C -15.4 -88.7, -15.6 -87.8, -14.8 -87.0 C -15.2 -86.0, -14.8 -85.0, -13.8 -84.3 C -14.1 -83.1, -14.1 -81.0, -12.0 -79.6 C -8.4 -77.9, -2.5 -78.5, 2.2 -80.6');
const BANGS_P = new Path2D('M -12.5 -101 C -13.5 -106, -9 -111, -1 -112 C 7 -112, 14 -107, 15 -98 C 10 -99, 6 -98, 3 -93 C 2 -98, 0 -101, -3 -102 C -3.5 -98, -5.2 -95.5, -7.5 -94.5 C -7.2 -98, -8.2 -101, -10.2 -102.5 C -10.5 -99.8, -11.4 -98.8, -12.5 -101 Z');
const SLV_P = new Path2D('M -4 -71 C -12 -74, -20 -71, -24 -64 C -26.5 -61, -26.5 -54, -24.5 -48 C -22.5 -43, -16 -40.5, -8 -40.5 C 0 -40.5, 7 -42.5, 11 -46 C 14 -50, 13.5 -58, 10.5 -64 C 7.5 -69, 1.5 -70.5, -4 -71 Z');
const CUFF_P = new Path2D('M -21.8 -59.8 C -25.6 -61.6, -29.4 -59.4, -28.4 -56.0 C -30.4 -54.0, -30.0 -50.2, -27.6 -48.6 C -28.2 -45.8, -24.8 -44.2, -21.8 -46.0 C -19.5 -47.8, -19.2 -56.2, -21.8 -59.8 Z');
const FAR_CUFF_P = new Path2D('M -32.5 -62.2 C -35.5 -65.0, -40.2 -64.6, -42.2 -61.4 C -39.0 -59.6, -35.2 -59.8, -32.5 -62.2 Z');
const FAR_ARM_P = new Path2D('M -38.5 -62.0 C -42.5 -60.6, -46.2 -58.4, -48.8 -55.8 L -45.2 -54.8 C -42.5 -57.2, -39.2 -59.2, -36.5 -60.2 Z');
CELLS[9] = (k, w, h, u) => {
const gouacheBase = bake('ss10_gouache_base', out => {
const tmp = document.createElement('canvas'); tmp.width = CW * RES; tmp.height = CH * RES;
const g = tmp.getContext('2d'); g.scale(RES, RES);
const glBg = glRun('ss10_bg', GOUACHE_BG_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), 0.0);
});
if (glBg) g.drawImage(glBg, 0, 0, CW, CH);
else {
const sg = g.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#1D68B0'); sg.addColorStop(0.62, '#4D99D4'); sg.addColorStop(1, '#66A638');
g.fillStyle = sg; g.fillRect(0, 0, CW, CH);
gouache(g, 82, 102, 56, 36, 0, '#F8F4EC', 71, 0.16);
g.fillStyle = '#5D9C32'; poly(g, [[0, 183], [CW, 114], [CW, CH], [0, CH]]); g.fill();
}
g.strokeStyle = '#23281F'; g.lineCap = 'round';
for (const [x0, y0, cx, cy, x1, y1, w0] of [[442, 46, 365, 22, 292, 34, 8.5], [385, 24, 315, 10, 246, 18, 5.5], [145, 0, 88, 10, 38, 18, 4.2]]) {
g.lineWidth = w0; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
}
for (const [zx, zy, sx, sy, n, sb] of [[162, 6, 115, 22, 32, 200], [286, 20, 145, 42, 56, 400], [408, 26, 155, 58, 66, 600]]) {
drawOakCluster(g, zx, zy + 3, n, sx, sy, '#133725', '#1D4931', null, sb);
drawOakCluster(g, zx, zy, Math.round(n * 0.85), sx * 0.95, sy * 0.9, '#366E33', '#4B873C', '#265224', sb + 70);
drawOakCluster(g, zx - 3, zy - 2, Math.round(n * 0.56), sx * 0.88, sy * 0.82, '#7FB441', '#A6D252', '#C9E874', sb + 140);
}
drawBlossom(g, 134, 10, 0.92, 'white', 1.2); drawBlossom(g, 302, 20, 0.92, 'white', 0.4);
for (let i = 0; i < 135; i++) {
const mx = 10 + rnd(i, 61) * 520, sy = 183 - (mx / 539) * 69, my = sy + 2 + rnd(i, 62) * (206 - sy);
if (my > 207 || (mx > 230 && mx < 362 && my < 172)) continue;
g.fillStyle = i % 3 === 0 ? '#FAF8EE' : i % 2 ? '#DCEB68' : '#F8D448';
g.beginPath(); g.arc(mx, my, 0.8 + rnd(i, 63) * 1.1, 0, TAU); g.fill();
}
const glPost = glRun('ss10_post', GOUACHE_POST_FRAG, (gl, prg) => {
gl.uniform2f(gl.getUniformLocation(prg, 'u_face'), -99, -99);
gl.uniform2f(gl.getUniformLocation(prg, 'u_cat'), -99, -99);
gl.uniform2f(gl.getUniformLocation(prg, 'u_hand'), -99, -99);
}, tmp);
out.drawImage(glPost || tmp, 0, 0, CW, CH);
});
const paperGrain = bake('ss10_paper_grain', g => {
for (let i = 0; i < 2200; i++) {
g.fillStyle = i % 2 ? 'rgba(255,252,244,0.045)' : 'rgba(92,82,68,0.032)';
g.fillRect(rnd(i, 91) * CW, rnd(i, 92) * CH, 1.1 + rnd(i, 93) * 1.6, 0.9 + rnd(i, 94) * 1.3);
}
});
const ph = (u / CYC) * TAU;
k.drawImage(gouacheBase, 0, 0, CW, CH);
const skyWisp = sprite('ss10_sky_wisp', 260, 74, sg => {
for (const [cx, cy, rx, ry, al] of [[72, 34, 48, 13, 0.34], [96, 30, 32, 10, 0.42], [188, 44, 42, 11, 0.30]]) {
for (let i = 0; i < 8; i++) gouache(sg, cx + (rnd(i + cx, 1) - 0.5) * rx, cy + (rnd(i + cy, 2) - 0.5) * ry, 16 + rnd(i, 3) * 12, 6 + rnd(i, 4) * 5, 0, `rgba(252,250,246,${(al * 0.38).toFixed(3)})`, i + cx, 0.18);
}
});
k.save();
k.beginPath(); k.rect(0, 12, 310, 82); k.clip();
const wShift = ((u / CYC) * 260) % 260;
k.drawImage(skyWisp, wShift - 260, 16, 260, 74);
k.drawImage(skyWisp, wShift, 16, 260, 74);
k.restore();
softGlow(k, 74 + Math.cos(ph) * 14, 92 + Math.sin(ph) * 5, 48, [255, 250, 242], 0.18 + 0.08 * Math.sin(ph));
softGlow(k, 198 + Math.cos(ph - 1.1) * 15, 102 - Math.sin(ph - 1.1) * 5, 42, [255, 250, 242], 0.16 + 0.08 * Math.cos(ph));
for (let wi = 0; wi < 2; wi++) {
const wp = ((u / CYC) * 2 + wi) % 2;
if (wp < 1.35) {
const wx0 = -80 + wp * 520;
softGlow(k, wx0, 194 - (wx0 / 539) * 56, 78, [238, 252, 148], 0.17 * Math.sin((wp / 1.35) * Math.PI));
}
}
softGlow(k, 468 + Math.cos(ph) * 11, 86 + Math.sin(ph * 2) * 8, 34, [242, 248, 168], 0.15);
for (let bi = 0; bi < SWAY_BOUGHS.length; bi++) {
const b = SWAY_BOUGHS[bi], pad = 28, sw = b.sx + pad * 2, sh = b.sy + pad * 2;
const bSpr = sprite(b.key, sw, sh, sg => {
const cx = sw * 0.5, cy = sh * 0.5;
drawOakCluster(sg, cx, cy + 3, b.n, b.sx, b.sy, '#133725', '#1D4931', null, b.seed);
drawOakCluster(sg, cx, cy, Math.round(b.n * 0.85), b.sx * 0.95, b.sy * 0.9, '#366E33', '#4B873C', '#265224', b.seed + 70);
drawOakCluster(sg, cx - 3, cy - 2, Math.round(b.n * 0.58), b.sx * 0.88, b.sy * 0.82, '#7FB441', '#A6D252', '#C9E874', b.seed + 140);
for (const [rx, ry, rsc] of b.roses) drawBlossom(sg, cx + (rx - b.x), cy + (ry - b.y), rsc, 'white', rx * 0.13);
});
const bWind = Math.sin(ph * 2 - bi * 0.75) * 6.2 + Math.sin(ph - bi * 0.5) * 2.8;
k.save();
k.translate(b.x + bWind, b.y + Math.cos(ph * 2 - bi * 0.75) * 2.6);
k.rotate(bWind * 0.0065);
k.drawImage(bSpr, -sw * 0.5, -sh * 0.5, sw, sh);
k.restore();
}
const g = k;
const bPos = a => [166 + Math.cos(a) * 54 + Math.sin(a * 2) * 9, 55 - Math.sin(a) * 21 + Math.cos(a * 2) * 6];
const [bx, by] = bPos(ph);
const catY = 177 + Math.sin(ph + 0.6) * 0.6;
const catTilt = Math.max(-0.22, Math.min(0.10, (bx - 195) * 0.0022 + (by - 58) * 0.0032));
g.save(); g.translate(174, catY);
g.save(); g.translate(-10, -2); g.rotate(Math.sin(ph * 2 + 0.4) * 0.30); g.translate(10, 2);
g.fillStyle = '#DCE3EC'; g.fill(CAT_TAIL); g.strokeStyle = '#A8A398'; g.lineWidth = 0.52; g.stroke(CAT_TAIL);
g.restore();
g.fillStyle = '#FBF8F0'; g.fill(CAT_TORSO);
g.save(); g.clip(CAT_TORSO);
g.fillStyle = '#D8E1EC'; g.beginPath(); g.moveTo(-17, 4); g.bezierCurveTo(-14, -10, -8, -20, -4, -29); g.lineTo(-18, -29); g.closePath(); g.fill();
g.fillStyle = '#E6DFD2'; g.beginPath(); g.moveTo(2.5, -18); g.lineTo(5.2, 3); g.lineTo(1.8, 3); g.closePath(); g.fill();
g.restore();
g.strokeStyle = '#A8A398'; g.lineWidth = 0.52; g.stroke(CAT_TORSO);
g.save(); g.translate(1, -26); g.rotate(catTilt); g.translate(-1, 26);
g.fillStyle = '#FBF8F0'; g.fill(CAT_HEAD); g.strokeStyle = '#A8A398'; g.lineWidth = 0.52; g.stroke(CAT_HEAD);
g.fillStyle = '#FBF8F0'; g.fillRect(-3.5, -26.8, 10.5, 3.2);
g.fillStyle = '#F0A49C'; poly(g, [[-0.8, -46.2], [2.0, -43.2], [-1.4, -42.2]]); g.fill();
g.fillStyle = '#1E64A2'; g.beginPath(); g.ellipse(10.6, -37.2, 1.3, 1.75, -0.32, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(10.2, -37.8, 0.55, 0, TAU); g.fill();
g.restore();
g.restore();
const breath = Math.sin(ph) * 1.1;
const lookPitch = Math.atan2(84 - by, Math.max(40, 295 - bx));
const headRot = 0.24 + lookPitch * 0.52;
const wave = lag => -5.5 + Math.sin(ph - lag) * 9.5 + Math.sin(ph * 2 - lag * 1.65) * 5.2;
const w1 = wave(0.35) * 0.55;
const w2 = wave(1.15);
const w3 = wave(1.85);
const wx = Math.cos(ph - 1.1) * 6.5;
const hemW = Math.sin(ph - 0.6) * 1.8 + Math.sin(ph * 2 - 1.1) * 1.2;
g.save(); g.translate(296, 166 + breath);
g.fillStyle = '#BDCCE0';
g.fill(new Path2D(`M 7 -100 C 19 -100, 24 -89, 21 -77 C 38 -70, 56 ${(-48 + w1 * 0.7).toFixed(1)}, 82 ${(-44 + w1).toFixed(1)} C 104 ${(-41 + w2 * 0.85).toFixed(1)}, ${(122 + wx * 0.7).toFixed(1)} ${(-48 + w2).toFixed(1)}, ${(136 + wx).toFixed(1)} ${(-38 + w2).toFixed(1)} C ${(140 + wx).toFixed(1)} ${(-26 + w2 * 0.9).toFixed(1)}, ${(122 + wx * 0.8).toFixed(1)} ${(-12 + w3 * 0.75).toFixed(1)}, 98 ${(-10 + w3 * 0.65).toFixed(1)} C 70 ${(-8 + w1 * 0.5).toFixed(1)}, 42 -16, 22 -32 C 11 -46, 7 -72, 7 -100 Z`));
g.fillStyle = '#F8CCA8'; poly(g, [[-52, -16], [-40, -12], [-52, 6], [-63, 3]]); g.fill();
g.fillStyle = '#F6F2E8'; g.fill(SHOE_P); g.strokeStyle = '#ACA290'; g.lineWidth = 0.65; g.stroke(SHOE_P);
g.fillStyle = '#F1EAE0'; g.fill(FAR_CUFF_P); g.strokeStyle = '#BDB29E'; g.lineWidth = 0.48; g.stroke(FAR_CUFF_P);
g.fillStyle = '#F4C4A4'; g.fill(FAR_ARM_P); g.strokeStyle = '#B88468'; g.lineWidth = 0.46; g.stroke(FAR_ARM_P);
const skirtP = new Path2D(`M -12 -52 C -26 -66.5, -40.5 -66.5, -48.5 -52 C -56.5 -36.5, -61.5 -14, -69 1 C -63 ${(6 + hemW * 0.4).toFixed(1)}, -54 4, -47 ${(8 - hemW * 0.5).toFixed(1)} C -38 11, -28 ${(7 + hemW * 0.6).toFixed(1)}, -18 10 C -6 ${(12 - hemW * 0.6).toFixed(1)}, 6 8, 18 ${(10 + hemW * 0.7).toFixed(1)} C 30 11, 42 ${(5 - hemW * 0.7).toFixed(1)}, 54 ${(3 + hemW * 0.9).toFixed(1)} C 62 2, 68 ${(-1 + hemW).toFixed(1)}, 71 ${(-5 + hemW).toFixed(1)} C 60 -11, 45 -15, 34 -26 C 26 -38, 16 -48, -12 -52 Z`);
const skG = g.createLinearGradient(-46, -64, 36, 12);
skG.addColorStop(0, '#FDFBF4'); skG.addColorStop(0.55, '#F5EFE2'); skG.addColorStop(1, '#E2DDD0');
g.fillStyle = skG; g.fill(skirtP);
g.save(); g.clip(skirtP);
for (const [d, c] of [
['M -45 -46 C -48 -28, -53 -10, -59 6 C -54 7, -49 6, -46 3 C -43 -14, -41 -30, -42 -45 Z', 'rgba(214,204,186,0.62)'],
['M -26 -42 C -25 -24, -27 -6, -29 9 C -23 10, -18 8, -16 5 C -17 -12, -19 -28, -23 -42 Z', 'rgba(208,198,180,0.52)'],
['M 2 -40 C 10 -24, 16 -6, 16 9 C 24 9, 32 7, 36 3 C 28 -10, 18 -26, 8 -41 Z', 'rgba(198,204,196,0.55)'],
['M 18 -40 C 30 -26, 46 -14, 68 -3 L 52 5 C 36 -5, 22 -22, 14 -38 Z', 'rgba(186,198,190,0.58)'],
['M -70 -2 C -42 4, 12 4, 70 -7 L 70 14 L -70 14 Z', 'rgba(218,210,194,0.48)']
]) { g.fillStyle = c; g.fill(new Path2D(d)); }
g.restore();
g.strokeStyle = '#BDB29E'; g.lineWidth = 0.58; g.stroke(skirtP);
g.beginPath(); g.moveTo(-64, -3); g.bezierCurveTo(-45, 2 + hemW * 0.5, -22, 4 - hemW * 0.4, 4, 3 + hemW * 0.5); g.bezierCurveTo(28, 2, 48, -2 + hemW * 0.7, 63, -6 + hemW * 0.8);
g.moveTo(-36, -53); g.quadraticCurveTo(-39, -25, -45, 3); g.moveTo(-14, -46); g.quadraticCurveTo(-9, -20, -10, 6); g.stroke();
g.fillStyle = '#194E8E'; g.fill(VEST_P);
g.save(); g.clip(VEST_P); g.fillStyle = '#0F3364';
g.beginPath(); g.moveTo(-14, -56); g.quadraticCurveTo(4, -52, 8, -26); g.lineTo(-16, -26); g.closePath(); g.fill();
g.restore();
g.strokeStyle = '#E4C46E'; g.lineWidth = 0.8; g.stroke(VEST_P);
for (const [ex, ey, sc] of [[-4, -34, 0.34], [5, -33, 0.38], [14, -35, 0.36], [21, -38, 0.32], [11, -45, 0.30]]) {
g.fillStyle = '#6FB444';
g.beginPath(); g.ellipse(ex - 2.2, ey + 0.8, 1.8, 0.9, -0.4, 0, TAU); g.ellipse(ex + 2.2, ey + 0.8, 1.8, 0.9, 0.4, 0, TAU); g.fill();
drawBlossom(g, ex, ey, sc, 'yellow', ex);
}
g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(120,135,165,0.34)';
g.beginPath(); g.ellipse(-2, -52, 18, 13, -0.15, 0, TAU); g.fill(); g.restore();
g.save(); g.translate(-22, -53); g.rotate(Math.sin(ph - 0.3) * 0.015); g.translate(22, 53);
g.fillStyle = '#FCF9F1'; g.fill(SLV_P);
g.save(); g.clip(SLV_P);
g.fillStyle = '#E2DAC8'; g.fill(new Path2D('M -26 -52 C -17 -46, -2 -45, 13 -52 L 13 -38 L -26 -38 Z'));
g.fillStyle = 'rgba(196,204,202,0.55)'; g.fill(new Path2D('M -19 -47 C -9 -43.5, 3 -43.5, 11 -48.5 L 11 -39 L -19 -39 Z'));
g.restore();
g.strokeStyle = '#BDB29E'; g.lineWidth = 0.58; g.stroke(SLV_P);
g.beginPath(); g.moveTo(-18, -58); g.quadraticCurveTo(-9, -53.5, 0, -56.5); g.stroke();
g.fillStyle = '#FCF9F1'; g.fill(CUFF_P); g.strokeStyle = '#BDB29E'; g.lineWidth = 0.52; g.stroke(CUFF_P);
g.beginPath(); g.moveTo(-25.8, -56.8); g.lineTo(-21.8, -55.8); g.moveTo(-26.2, -50.8); g.lineTo(-22.2, -50.6); g.stroke();
g.fillStyle = '#D2C8B4'; g.beginPath(); g.ellipse(-25.4, -52.4, 2.3, 4.4, 0.08, 0, TAU); g.fill();
const fDrift = Math.sin(ph * 2 - 0.6) * 0.35;
g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(150,158,176,0.30)';
g.fill(new Path2D('M -24.5 -48.6 C -31 -47.2, -37 -46.2, -40.2 -45.5 C -40.0 -42.2, -40.8 -39.5, -42.2 -39.2 C -43.0 -40.5, -43.5 -42.0, -43.8 -42.6 C -45.2 -38.8, -47.2 -35.8, -49.8 -36.5 C -51.0 -38.2, -49.8 -43.2, -47.0 -47.6 C -39.5 -49.8, -31.5 -50.8, -24.5 -51.0 Z'));
g.restore();
const armP = new Path2D(`M -24.2 -56.6 C -30.5 -57.2, -37.2 -55.0, -42.2 -52.0 C -44.5 -50.6, -46.4 -48.6, -47.8 -46.2 C -49.3 -43.6, -50.4 ${(-40.8 + fDrift).toFixed(2)}, -50.8 ${(-38.8 + fDrift).toFixed(2)} C -51.0 ${(-37.8 + fDrift).toFixed(2)}, -50.0 ${(-37.5 + fDrift).toFixed(2)}, -49.4 ${(-38.0 + fDrift).toFixed(2)} C -49.2 ${(-36.7 + fDrift).toFixed(2)}, -48.2 ${(-36.0 + fDrift).toFixed(2)}, -47.3 ${(-36.5 + fDrift).toFixed(2)} C -46.6 ${(-35.9 + fDrift * 0.85).toFixed(2)}, -45.5 ${(-36.2 + fDrift * 0.85).toFixed(2)}, -44.9 ${(-37.4 + fDrift * 0.85).toFixed(2)} C -44.1 -39.2, -43.4 -41.5, -42.7 -43.2 C -42.0 -43.0, -41.8 -40.8, -41.4 ${(-39.6 + fDrift * 0.5).toFixed(2)} C -40.5 ${(-39.2 + fDrift * 0.5).toFixed(2)}, -39.8 -40.8, -39.6 -43.2 C -39.4 -44.8, -39.2 -45.8, -38.8 -46.4 C -34.2 -47.2, -29.0 -48.0, -23.8 -48.4 Z`);
const armG = g.createLinearGradient(-47, -57, -38, -37);
armG.addColorStop(0, '#FEE5CF'); armG.addColorStop(0.55, '#F9CCA9'); armG.addColorStop(1, '#EAAF8E');
g.fillStyle = armG; g.fill(armP);
g.save(); g.clip(armP);
g.fillStyle = 'rgba(255,247,238,0.78)';
g.fill(new Path2D('M -24 -57.0 C -31 -57.2, -37.5 -55.0, -42.6 -52.0 C -45.4 -50.0, -48.0 -45.5, -50.5 -38.5 L -48.8 -38.5 C -46.6 -44.5, -44.2 -48.5, -41.0 -50.2 C -36.0 -52.8, -30.0 -54.2, -24 -54.2 Z'));
g.fillStyle = 'rgba(222,154,124,0.44)';
g.fill(new Path2D('M -24 -49.8 C -30 -49.2, -35.8 -48.2, -39.5 -47.2 C -40.2 -44.2, -41.0 -41.0, -42.2 -39.2 L -38.8 -39.2 L -38.2 -46.6 L -24 -47.8 Z'));
g.restore();
g.strokeStyle = '#B0765A'; g.lineWidth = 0.44; g.stroke(armP);
g.strokeStyle = 'rgba(172,112,84,0.68)'; g.lineWidth = 0.34;
g.beginPath();
g.moveTo(-45.4, -44.2); g.quadraticCurveTo(-46.4, -40.6, -47.2, -36.7 + fDrift);
g.moveTo(-47.2, -44.6); g.quadraticCurveTo(-48.4, -41.2, -49.3, -38.1 + fDrift);
g.moveTo(-40.6, -46.2); g.quadraticCurveTo(-41.7, -44.8, -42.6, -43.2);
g.stroke();
g.restore();
g.fillStyle = '#EEC0A2'; poly(g, [[-6, -81], [-5, -73], [-8, -68], [6, -69], [4, -75], [5, -83]]); g.fill();
g.fillStyle = '#DDA688'; poly(g, [[-6, -81], [-1, -79], [4, -81], [3, -75], [-5, -78]]); g.fill();
g.save(); g.translate(-1, -82); g.rotate(headRot); g.translate(1, 82);
g.fillStyle = '#FEE7D2'; g.fill(FACE_P);
g.save(); g.clip(FACE_P);
softGlow(g, -10.2, -89.0, 7.8, [244, 142, 126], 0.54);
g.fillStyle = 'rgba(224,166,138,0.42)'; poly(g, [[-12.5, -80], [-3, -80], [4, -85], [6, -77], [-14, -77]]); g.fill();
g.restore();
g.strokeStyle = '#AD745C'; g.lineWidth = 0.55; g.stroke(FACE_LINE);
const eyeOpen = 1 - 0.88 * Math.exp(-Math.pow((u - 3.95) * 14, 2));
g.save(); g.translate(-10.4, -95.2); g.rotate(0.06);
if (eyeOpen < 0.28) {
g.strokeStyle = '#4A342E'; g.lineWidth = 0.9;
g.beginPath(); g.moveTo(-1.5, 0.2); g.quadraticCurveTo(0, 1.1, 1.5, 0.1); g.stroke();
} else {
g.scale(1, eyeOpen);
g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, 0, 1.55, 2.65, 0, 0, TAU); g.fill();
const eyeG = g.createLinearGradient(0, -2.4, 0, 2.4);
eyeG.addColorStop(0, '#123E78'); eyeG.addColorStop(0.55, '#2B78BE'); eyeG.addColorStop(1, '#84CAF6');
g.fillStyle = eyeG; g.beginPath(); g.ellipse(-0.35, -0.1 - (headRot - 0.36) * 1.2, 1.25, 2.35, 0, 0, TAU); g.fill();
g.fillStyle = '#0B2448'; g.beginPath(); g.ellipse(-0.4, -0.1 - (headRot - 0.36) * 1.2, 0.62, 1.15, 0, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-0.65, -1.0, 0.58, 0, TAU); g.fill();
g.strokeStyle = '#4A342E'; g.lineWidth = 0.82; g.beginPath(); g.moveTo(-1.5, -1.8); g.quadraticCurveTo(0, -3.1, 1.6, -1.3); g.stroke();
}
g.restore();
g.strokeStyle = '#A4ACB8'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-11.8, -100.0); g.quadraticCurveTo(-9.6, -101.4, -7.2, -100.2); g.stroke();
g.fillStyle = '#FCE0C8'; g.beginPath(); g.ellipse(0.6, -88.5, 2.3, 3.4, 0.2, 0, TAU); g.fill();
g.fillStyle = '#E0A68A'; g.beginPath(); g.arc(0.7, -88.5, 1.1, 0, TAU); g.fill();
g.fillStyle = '#FAF8F2'; g.fill(BANGS_P); g.strokeStyle = '#C2CDD9'; g.lineWidth = 0.48; g.stroke(BANGS_P);
const ahW = Math.sin(ph * 2) * 2.4;
g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.9;
g.beginPath(); g.moveTo(-6, -111); g.quadraticCurveTo(-3, -118 + ahW, 4 + ahW * 0.5, -116 + ahW);
g.moveTo(2, -112); g.quadraticCurveTo(9, -119 - ahW * 0.7, 15 + ahW * 0.6, -114 + ahW * 0.8); g.stroke();
g.fillStyle = '#F7F5EE'; g.fill(new Path2D('M 1 -110 C 14 -112, 22 -102, 21 -89 C 20 -81, 15 -76, 9 -75 C 4 -78, 1 -92, 1 -110 Z'));
g.restore();
const cr = (headRot - 0.38) * 14;
for (const [d, col] of [
[`M 17 ${(-79 + cr).toFixed(1)} C 36 -78, 50 ${(-56 + w1 * 0.8).toFixed(1)}, 74 ${(-52 + w1).toFixed(1)} C 94 ${(-49 + w2 * 0.8).toFixed(1)}, ${(110 + wx * 0.6).toFixed(1)} ${(-58 + w2).toFixed(1)}, ${(128 + wx).toFixed(1)} ${(-48 + w2 * 1.05).toFixed(1)} C ${(118 + wx * 0.8).toFixed(1)} ${(-34 + w2 * 0.95).toFixed(1)}, 94 ${(-33 + w1 * 0.9).toFixed(1)}, 70 ${(-39 + w1 * 0.7).toFixed(1)} C 46 -44, 30 -62, 14 ${(-74 + cr).toFixed(1)} Z`, '#F9F7F1'],
[`M 13 ${(-76 + cr).toFixed(1)} C 32 -68, 48 ${(-42 + w1 * 0.9).toFixed(1)}, 76 ${(-36 + w1 * 1.05).toFixed(1)} C 100 ${(-31 + w2 * 0.9).toFixed(1)}, ${(122 + wx * 0.7).toFixed(1)} ${(-39 + w3 * 0.95).toFixed(1)}, ${(141 + wx * 1.1).toFixed(1)} ${(-29 + w3).toFixed(1)} C ${(128 + wx * 0.9).toFixed(1)} ${(-15 + w3 * 0.9).toFixed(1)}, 98 ${(-14 + w2 * 0.75).toFixed(1)}, 70 ${(-22 + w1 * 0.8).toFixed(1)} C 42 -29, 22 -50, 8 ${(-70 + cr).toFixed(1)} Z`, '#F4F2EB'],
[`M 9 ${(-73 + cr).toFixed(1)} C 23 -54, 42 ${(-30 + w1 * 0.7).toFixed(1)}, 70 ${(-21 + w2 * 0.75).toFixed(1)} C 92 ${(-14 + w3 * 0.8).toFixed(1)}, ${(112 + wx * 0.6).toFixed(1)} ${(-17 + w3 * 0.85).toFixed(1)}, ${(127 + wx * 0.9).toFixed(1)} ${(-18 + w3 * 0.85).toFixed(1)} C ${(110 + wx * 0.7).toFixed(1)} ${(-6 + w3 * 0.75).toFixed(1)}, 78 ${(-5 + w2 * 0.65).toFixed(1)}, 50 ${(-15 + w1 * 0.6).toFixed(1)} C 26 -24, 14 -46, 6 ${(-68 + cr).toFixed(1)} Z`, '#EFECE4']
]) { const p2 = new Path2D(d); g.fillStyle = col; g.fill(p2); g.strokeStyle = '#C2CEDC'; g.lineWidth = 0.5; g.stroke(p2); }
g.fillStyle = 'rgba(182,198,220,0.56)';
g.fill(new Path2D(`M 20 ${(-73 + cr).toFixed(1)} C 38 -56, 66 ${(-38 + w1).toFixed(1)}, ${(106 + wx * 0.7).toFixed(1)} ${(-34 + w2 * 0.95).toFixed(1)} C 88 ${(-26 + w2 * 0.8).toFixed(1)}, 60 ${(-29 + w1 * 0.8).toFixed(1)}, 36 -44 C 22 -53, 16 -65, 20 ${(-73 + cr).toFixed(1)} Z`));
g.fill(new Path2D(`M 15 ${(-65 + cr).toFixed(1)} C 32 -43, 60 ${(-24 + w1 * 0.85).toFixed(1)}, ${(98 + wx * 0.6).toFixed(1)} ${(-17 + w3 * 0.8).toFixed(1)} C 80 ${(-11 + w3 * 0.7).toFixed(1)}, 52 ${(-16 + w1 * 0.7).toFixed(1)}, 30 -31 C 18 -40, 12 -54, 15 ${(-65 + cr).toFixed(1)} Z`));
g.save(); g.translate(0, cr * 0.85);
drawOakCluster(g, 17, -86, 5, 14, 10, '#468238', '#78B244', null, 910);
drawBlossom(g, 14, -89, 0.88, 'white', 0.2); drawBlossom(g, 23, -83, 0.74, 'white', 0.9); drawBlossom(g, 19, -78, 0.52, 'yellow', 0.4);
g.restore();
const rw1 = w1 * 1.1, rw2 = w3 * 0.95, ry0 = -75 + cr * 0.9;
const rib1 = new Path2D(`M 19 ${ry0.toFixed(1)} C 35 -66, 46 ${(-40 + rw1).toFixed(1)}, 68 ${(-28 + rw1).toFixed(1)} C 82 ${(-20 + rw2 * 0.8).toFixed(1)}, ${(94 + wx * 0.6).toFixed(1)} ${(-21 + rw2).toFixed(1)}, ${(109 + wx * 0.9).toFixed(1)} ${(-13 + rw2).toFixed(1)} L ${(103 + wx * 0.9).toFixed(1)} ${(-10 + rw2).toFixed(1)} L ${(105 + wx * 0.9).toFixed(1)} ${(-6 + rw2).toFixed(1)} C ${(90 + wx * 0.6).toFixed(1)} ${(-16 + rw2).toFixed(1)}, 76 ${(-15 + rw2 * 0.8).toFixed(1)}, 62 ${(-23 + rw1).toFixed(1)} C 40 ${(-36 + rw1).toFixed(1)}, 31 -61, 16 ${(ry0 + 3).toFixed(1)} Z`);
const rib2 = new Path2D(`M 22 ${(ry0 - 1).toFixed(1)} C 40 -77, 58 ${(-64 + rw1 * 0.8).toFixed(1)}, ${(88 + wx * 0.7).toFixed(1)} ${(-62 + w2 * 0.85).toFixed(1)} L ${(85 + wx * 0.7).toFixed(1)} ${(-57 + w2 * 0.85).toFixed(1)} C 56 ${(-59 + rw1 * 0.8).toFixed(1)}, 38 -72, 20 ${(ry0 + 2).toFixed(1)} Z`);
g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(135,155,185,0.42)';
g.translate(0, 2.0); g.fill(rib1); g.fill(rib2); g.restore();
g.fillStyle = '#185098'; g.fill(rib1); g.fill(rib2);
const bowP = new Path2D(`M 19 ${ry0.toFixed(1)} C 10 ${(ry0 + 3).toFixed(1)}, 7 ${(ry0 + 11).toFixed(1)}, 13 ${(ry0 + 14).toFixed(1)} C 17 ${(ry0 + 15).toFixed(1)}, 20 ${(ry0 + 7).toFixed(1)}, 20 ${(ry0 + 2).toFixed(1)} C 24 ${(ry0 + 7).toFixed(1)}, 31 ${(ry0 + 10).toFixed(1)}, 34 ${(ry0 + 5).toFixed(1)} C 36 ${ry0.toFixed(1)}, 27 ${(ry0 - 3).toFixed(1)}, 19 ${ry0.toFixed(1)} Z`);
g.fillStyle = '#1C58A6'; g.fill(bowP); g.strokeStyle = '#0D3368'; g.lineWidth = 0.6; g.stroke(bowP);
g.fillStyle = '#FAF8F2';
for (const [dx, dy] of [[12, ry0 + 9], [30, ry0 + 4], ...[0.22, 0.42, 0.60, 0.78, 0.93].map(t => bezPt([18, ry0 + 1], [42, -45 + rw1], [76 + wx * 0.3, -20 + rw2 * 0.8], [105 + wx * 0.9, -10 + rw2], t)), ...[0.32, 0.62, 0.88].map(t => bezPt([21, ry0], [42, -74], [62, -62 + rw1 * 0.8], [86 + wx * 0.7, -60 + w2 * 0.85], t))]) {
g.beginPath(); g.arc(dx, dy, 0.9, 0, TAU); g.fill();
}
g.fillStyle = 'rgba(250,248,242,0.86)';
g.fill(new Path2D(`M 26 ${(ry0 + 1).toFixed(1)} C 46 -62, 72 ${(-50 + w1 * 0.8).toFixed(1)}, 102 ${(-45 + w2 * 0.85).toFixed(1)} C 84 ${(-42 + w2 * 0.75).toFixed(1)}, 56 ${(-52 + w1 * 0.7).toFixed(1)}, 24 ${(ry0 + 4).toFixed(1)} Z`));
g.restore();
for (let pi = 0; pi < 7; pi++) {
const pp = ((pi / 7) + u / CYC) % 1;
const al = Math.min(1, pp / 0.14) * Math.min(1, (1 - pp) / 0.16) * 0.92;
if (al < 0.04) continue;
const sx0 = 268 + ((pi * 39) % 235), sy0 = 18 + (pi % 3) * 10;
const px = sx0 - pp * (95 + (pi % 3) * 32) + Math.sin(pp * 9 + pi * 1.7) * 13;
const py = sy0 + pp * (128 + (pi % 2) * 26) + Math.cos(pp * 7 + pi) * 6;
g.save(); g.translate(px, py); g.rotate(pp * 8.5 + pi * 1.3);
g.scale(0.88, 0.88 * (0.32 + 0.68 * Math.abs(Math.cos(pp * 11 + pi))));
g.globalAlpha = al; g.fillStyle = '#FFFDF8'; g.fill(PETAL);
g.strokeStyle = '#D2DBE6'; g.lineWidth = 0.35; g.stroke(PETAL);
g.restore();
}
for (let i = 1; i <= 24; i++) {
const p = i / 24, [tx, ty] = bPos(ph - p * 1.05);
const jx = Math.sin(ph * 3 + i * 2.3) * 3.8 * p, jy = Math.cos(ph * 2 + i * 1.9) * 3.2 * p + p * 6;
g.fillStyle = `rgba(255,245,178,${(Math.pow(1 - p, 1.25) * 0.92).toFixed(3)})`;
g.beginPath(); g.arc(tx - 6 + jx, ty + 4 + jy, 0.65 + (1 - p) * 1.55, 0, TAU); g.fill();
}
const drawWingPair = (ySc, al, shd) => {
g.save(); g.scale(1, ySc); g.globalAlpha = al;
const wg = g.createLinearGradient(-24, -44, 0, 12);
wg.addColorStop(0, shd ? '#DFC272' : '#EED484'); wg.addColorStop(0.32, '#FFF9D4'); wg.addColorStop(1, '#FBF0B9');
g.fillStyle = wg; g.strokeStyle = '#B89A58'; g.lineWidth = 0.62;
g.fill(HIND_WING); g.stroke(HIND_WING); g.fill(FORE_WING); g.stroke(FORE_WING);
g.strokeStyle = 'rgba(176,144,76,0.55)'; g.lineWidth = 0.45;
g.beginPath(); g.moveTo(1, -1); g.quadraticCurveTo(-12, -18, -21, -41); g.moveTo(0, -1); g.quadraticCurveTo(-14, -14, -26, -28);
g.moveTo(-1, 2); g.quadraticCurveTo(-22, 2, -41, 5); g.moveTo(-2, 3); g.quadraticCurveTo(-22, 9, -37, 15); g.stroke();
for (const [ex, ey, er] of [[-13.5, -22, 4.3], [-25, 6.2, 4.5]]) {
g.fillStyle = '#336CA6'; g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.fill();
g.fillStyle = '#F29A42'; g.beginPath(); g.arc(ex + 0.3, ey, er * 0.44, 0, TAU); g.fill();
g.fillStyle = '#142C4C'; g.beginPath(); g.arc(ex - 0.5, ey - 0.4, er * 0.22, 0, TAU); g.fill();
}
g.restore();
};
const vy = -21 * Math.cos(ph) - 12 * Math.sin(ph * 2), flap = Math.abs(Math.sin(ph * 6));
g.save(); g.translate(bx, by); g.rotate(-0.16 + Math.max(-0.22, Math.min(0.22, vy * 0.0085)));
g.save(); g.translate(3, -2); g.rotate(0.14); drawWingPair(0.28 + 0.62 * Math.abs(Math.sin(ph * 6 + 0.35)), 0.88, true); g.restore();
drawWingPair(0.32 + 0.68 * flap, 1.0, false);
g.fillStyle = '#FAF3D2'; g.strokeStyle = '#BCA46A'; g.lineWidth = 0.5;
g.beginPath(); g.ellipse(0, 2.8, 12.5, 3.3, -0.44, 0, TAU); g.fill(); g.stroke();
g.fillStyle = '#1E242E'; g.beginPath(); g.arc(9.5, -1.6, 1.35, 0, TAU); g.fill();
g.strokeStyle = '#4A5868'; g.lineWidth = 0.72;
g.beginPath(); g.moveTo(10.5, -2.2); g.bezierCurveTo(14, -10, 15, -18, 12.5, -23); g.moveTo(11.2, -1.2); g.bezierCurveTo(17, -7, 22, -13, 24.5, -17); g.stroke();
g.restore();
const gustAt = x => Math.sin(x * 0.024 - ph * 2) * 5.2 + Math.sin(ph - x * 0.01) * 2.2;
g.lineCap = 'round';
for (let i = 0; i < 88; i++) {
const gx = 12 + (i / 88) * 520 + (rnd(i, 51) - 0.5) * 9, bs = 183 - (gx / 539) * 69, gy = bs + 4 + rnd(i, 52) * (208 - bs);
if (gy > 212 || (gx > 232 && gx < 358 && gy < 174)) continue;
const gh = 7 + rnd(i, 53) * 12, sw = (rnd(i, 54) - 0.35) * 6 + gustAt(gx) * (0.65 + gh * 0.035);
g.strokeStyle = i % 3 === 0 ? '#B6DA54' : i % 2 ? '#689E38' : '#2D642B'; g.lineWidth = 1.1 + rnd(i, 55) * 1.1;
g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + sw * 0.4, gy - gh * 0.55, gx + sw, gy - gh); g.stroke();
}
const flowers = [
[18, 154, 'purple', 1.28], [34, 136, 'purple', 1.18], [46, 124, 'purple', 1.06], [14, 178, 'purple', 1.35],
[38, 192, 'white', 0.85], [64, 194, 'white', 0.92], [92, 166, 'yellow', 1.26], [108, 184, 'white', 0.78],
[148, 184, 'white', 0.76], [192, 188, 'white', 0.86], [220, 194, 'yellow', 1.05], [254, 186, 'white', 0.88],
[284, 188, 'yellow', 1.22], [314, 182, 'white', 1.02], [336, 195, 'yellow', 1.12], [358, 192, 'purple', 1.08],
[388, 178, 'bell', 1.15], [416, 168, 'bell', 1.12], [444, 154, 'purple', 1.36], [472, 172, 'bell', 1.22],
[496, 192, 'white', 1.38], [516, 156, 'white', 1.16], [488, 136, 'purple', 1.05], [508, 120, 'purple', 1.12],
[526, 106, 'white', 0.96], [464, 140, 'white', 0.88], [432, 186, 'purple', 1.25], [520, 184, 'white', 1.22]
];
for (let i = 0; i < flowers.length; i++) {
const [fx, fy, tp, sc] = flowers[i], sw = gustAt(fx) * (fy < 186 ? 1.05 : 0.55);
if (fy < 186) { g.strokeStyle = '#31642B'; g.lineWidth = 1.15; g.beginPath(); g.moveTo(fx, Math.min(208, fy + 26)); g.quadraticCurveTo(fx + sw * 0.4, fy + 12, fx + sw, fy + Math.abs(sw) * 0.12); g.stroke(); }
drawBlossom(g, fx + sw, fy + Math.abs(sw) * 0.12, sc, tp, i * 0.5 + sw * 0.035);
}
k.drawImage(paperGrain, 0, 0, CW, CH);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
