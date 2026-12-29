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
const FELT_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase, u_lift, u_sway, u_arm, u_headPitch, u_blink;
float hash13(vec3 p3){p3=fract(p3*0.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
float noise3(vec3 x){
vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
           mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm3(vec3 p){float v=0.0,a=0.5;for(int i=0;i<4;i++){v+=a*noise3(p);p=p*2.04+1.7;a*=0.5;}return v;}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdCapsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-r;}
float sdEllipsoid(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/max(k1,1e-4);}
float sdRoundCone(vec3 p,vec3 a,vec3 b,float r1,float r2){
vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1.0/l2;
vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 x=pa*l2-ba*y;
float x2=dot(x,x),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;
if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;
return(sqrt(x2*a2*il2)+y*rr)*il2-r1;
}
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0)-r;}
float sdYarnCurl(vec3 p,vec3 A,vec3 B,vec3 C,float r0,float r1,float freq,float ph){
float bestD=1e5;vec3 prev=A;
float tw=sin(u_phase*2.0-ph)*0.45;
for(int i=1;i<=7;i++){
  float t=float(i)/7.0,it=1.0-t;vec3 cur=it*it*A+2.0*it*t*B+t*t*C;
  float ang=t*freq+ph+tw,amp=0.054*sin(t*3.14159);
  cur+=vec3(cos(ang)*amp,sin(ang)*amp,sin(ang*0.7+1.0)*amp*0.8);
  vec3 pa=p-prev,ba=cur-prev;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);
  float th=(float(i-1)+h)/7.0,r=mix(r0,r1,th)*(0.90+0.16*sin(th*28.0+ph));
  bestD=min(bestD,length(pa-ba*h)-r);prev=cur;
}
return bestD;
}
vec2 opU(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 toPuppet(vec3 p){vec3 q=p;q.y-=u_lift;q.xy=rot2(-u_sway)*(q.xy-vec2(-0.22,-0.46))+vec2(-0.22,-0.46);return q;}
vec3 toHead(vec3 q){
vec3 hp=q-vec3(-0.23,0.145,0.06);
float yaw=0.38+0.065*sin(u_phase+0.5),c=cos(yaw),s=sin(yaw);
hp.xz=mat2(c,s,-s,c)*hp.xz;hp.yz=rot2(u_headPitch)*hp.yz;return hp;
}
vec3 cloudPos(){return vec3(0.112+0.018*cos(u_phase),0.040+u_arm*0.95,0.115);}
vec3 wB(float o){float s=sin(u_phase*2.0-o),c=cos(u_phase*2.0-o);return vec3(-0.024*(0.5+0.5*c),0.038*s,0.014*c);}
vec3 wC(float o){float s=sin(u_phase*2.0-o-0.6),c=cos(u_phase*2.0-o-0.6);return vec3(-0.052*(0.5+0.5*c),0.082*s,0.026*c);}
vec3 mapFuzzTargets(vec3 p){
vec3 q=toPuppet(p),hp=toHead(q),hr=q-vec3(-0.23,0.145,0.06);
float dHair=sdEllipsoid(hp-vec3(-0.03,0.045,-0.055),vec3(0.195,0.195,0.175));
dHair=smax(dHair,-(sdEllipsoid(hp-vec3(0.01,-0.025,0.085),vec3(0.148,0.156,0.145))),0.018);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.03,0.17,0.03),vec3(-0.24,0.25,0.05)+wB(0.0),vec3(-0.49,0.08,0.02)+wC(0.0),0.052,0.038,19.0,0.4),0.022);
dHair=smin(dHair,sdYarnCurl(hr,vec3(0.02,0.18,0.00),vec3(-0.16,0.29,0.00)+wB(0.7),vec3(-0.41,0.19,-0.02)+wC(0.7),0.048,0.034,21.0,1.8),0.022);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.09,0.11,0.08),vec3(-0.31,0.12,0.10)+wB(1.3),vec3(-0.53,-0.03,0.05)+wC(1.3),0.054,0.040,18.0,3.1),0.022);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.10,0.02,0.10),vec3(-0.29,-0.02,0.12)+wB(2.0),vec3(-0.46,-0.15,0.07)+wC(2.0),0.052,0.038,19.0,4.3),0.022);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.05,0.13,0.10),vec3(-0.19,0.05,0.14)+wB(2.6),vec3(-0.32,-0.13,0.11)+wC(2.6),0.046,0.035,17.0,5.4),0.020);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.12,-0.04,0.05),vec3(-0.26,-0.12,0.06)+wB(3.2),vec3(-0.35,-0.21,0.04)+wC(3.2),0.048,0.036,16.0,2.1),0.022);
dHair=smin(dHair,sdYarnCurl(hr,vec3(-0.02,0.18,0.08),vec3(0.08,0.20,0.07)+wB(1.0)*0.4,vec3(0.16,0.14,0.02)+wC(1.0)*0.35,0.044,0.034,16.0,0.9),0.020);
dHair=smin(dHair,sdYarnCurl(hr,vec3(0.07,0.15,-0.02),vec3(0.19,0.11,-0.03)+wB(1.8)*0.45,vec3(0.24,-0.04,-0.04)+wC(1.8)*0.4,0.048,0.036,18.0,2.7),0.020);
vec3 cl=q-cloudPos();
float pf=0.007*sin(u_phase*2.0),pf2=0.006*cos(u_phase*2.0);
float dCloud=length(cl)-(0.122+pf);
dCloud=smin(dCloud,length(cl-vec3(-0.138,0.008,0.028))-(0.090-pf2),0.024);
dCloud=smin(dCloud,length(cl-vec3(-0.072,0.082+pf*0.6,0.022))-(0.092+pf2),0.024);
dCloud=smin(dCloud,length(cl-vec3(0.038,0.094-pf2*0.6,0.018))-(0.096+pf),0.024);
dCloud=smin(dCloud,length(cl-vec3(0.138,0.018,0.022))-(0.088-pf),0.024);
dCloud=smin(dCloud,length(cl-vec3(0.088,-0.062,0.025))-(0.082+pf2),0.024);
dCloud=smin(dCloud,length(cl-vec3(-0.042,-0.068,0.038))-(0.084-pf2),0.024);
dCloud=smin(dCloud,length(cl-vec3(0.012,0.016,0.060))-(0.080+pf*0.5),0.022);
dCloud=smin(dCloud,length(cl-vec3(-0.082,0.022,0.054))-0.072,0.022);
dCloud=smin(dCloud,length(cl-vec3(0.088,0.042,0.048))-0.072,0.022);
return vec3(dHair,dCloud,1.0);
}
vec2 evalCape(vec3 q){
vec3 rel=q-vec3(-0.22,-0.01,0.02),cp=rel;cp.xy=rot2(-0.68)*cp.xy;float len=-cp.y;
float billow=max(len,0.0)*0.075*(0.35+0.65*sin(u_phase*2.0-len*3.2));
cp.x+=billow;
float rad=0.075+pow(max(len,0.0),0.85)*0.56+0.030*sin(cp.x*15.0+len*6.0-u_phase*2.0);
float shellR=length(vec2(cp.x*0.86,cp.z-0.024*sin(cp.x*13.0-u_phase*2.0)));
float dShell=abs(shellR-rad)-0.019,hemLimit=0.50+0.034*cos(cp.x*9.0-u_phase*2.0);
dShell=smax(dShell,-(len-0.01),0.035);dShell=smax(dShell,len-hemLimit,0.018);
float openCut=(cp.x-0.11-len*0.22)*0.86-(cp.z-0.04)*0.35;
dShell=smax(dShell,openCut,0.016);
float dCollar=sdCapsule(q,vec3(-0.34,-0.04,0.10),vec3(-0.18,-0.02,0.14),0.030);
float dCape=smin(dShell,dCollar,0.018);
vec3 pk=cp-vec3(-0.02,-0.28,rad-0.005);pk.xy=rot2(0.18)*pk.xy;
dCape=smin(dCape,sdBox(pk,vec3(0.068,0.024,0.012),0.008),0.006);
vec3 slA=vec3(-0.24,-0.095,0.12),slB=vec3(-0.005,-0.026+u_arm*0.60,0.224),wrB=vec3(0.10,0.010+u_arm*0.92,0.26);
float dSleeve=sdRoundCone(q,slA,slB,0.072,0.064);
dSleeve=smax(dSleeve,-sdCapsule(q,slB,wrB,0.048),0.008);
dCape=smin(dCape,dSleeve,0.020);
float stitch=0.0;
if(cp.z>-0.02){
  float dHem=abs(len-(hemLimit-0.026)),dFront=abs(openCut+0.026);
  if(dHem<0.0075&&mod(atan(cp.x,cp.z)*rad+2.0,0.038)<0.020)stitch=1.0;
  if(dFront<0.0075&&len>0.05&&len<hemLimit-0.02&&mod(len,0.036)<0.019)stitch=1.0;
  if(abs(abs(pk.x)-0.058)<0.006&&abs(pk.y)<0.020&&mod(pk.y+0.5,0.024)<0.013)stitch=1.0;
  if(abs(pk.y+0.016)<0.006&&abs(pk.x)<0.058&&mod(pk.x+0.5,0.026)<0.014)stitch=1.0;
}
vec3 slVec=slB-slA;float slLen=length(slVec),slT=dot(q-slA,slVec/slLen);
if(abs(slT-(slLen-0.024))<0.007&&length(q-slB)<0.078){
  vec3 radial=q-slB;
  if(mod(atan(radial.y,radial.z)+6.28,0.42)<0.22)stitch=1.0;
}
return vec2(dCape-stitch*0.0025,stitch>0.5?4.0:3.0);
}
vec2 mapScene(vec3 p){
vec3 q=toPuppet(p),hp=toHead(q);
float dHead=sdEllipsoid(hp,vec3(0.156,0.168,0.154));
dHead=smin(dHead,length(hp-vec3(-0.068,-0.048,0.095))-0.078,0.048);
dHead=smin(dHead,length(hp-vec3(0.075,-0.048,0.085))-0.074,0.048);
dHead=smin(dHead,sdCapsule(hp,vec3(0.0,-0.14,-0.01),vec3(-0.01,-0.25,-0.01),0.052),0.025);
vec3 eL=hp-vec3(-0.058,0.022,0.122),eR=hp-vec3(0.066,0.024,0.116);
dHead=smax(dHead,-(length(eL)-0.043),0.012);dHead=smax(dHead,-(length(eR)-0.040),0.012);
dHead=smax(dHead,-(sdCapsule(hp,vec3(0.012,-0.068,0.132),vec3(0.015,-0.068,0.165),0.013)),0.007);
dHead=smin(dHead,sdCapsule(hp,vec3(0.008,-0.006,0.138),vec3(0.014,0.002,0.174),0.023),0.014);
vec2 res=vec2(dHead,1.0);
res=opU(res,vec2(min(length(eL-vec3(0,0,-0.005))-0.040,length(eR-vec3(0,0,-0.005))-0.037),8.0));
vec3 gaze=vec3(0.013+0.003*cos(u_phase),0.007+u_arm*0.065,0.015);
float dPupil=min(sdEllipsoid((eL-gaze)*vec3(1,1.0/max(u_blink,0.15),1),vec3(0.024,0.027,0.019)),
                 sdEllipsoid((eR-gaze)*vec3(1,1.0/max(u_blink,0.15),1),vec3(0.022,0.025,0.018)));
res=opU(res,vec2(dPupil,9.0));
float browLift=u_arm*0.045;
res=opU(res,vec2(min(sdCapsule(hp,vec3(-0.088,0.086+browLift,0.112),vec3(-0.036,0.098+browLift,0.132),0.0062),
                     sdCapsule(hp,vec3(0.042,0.098+browLift,0.128),vec3(0.092,0.084+browLift,0.106),0.0060)),10.0));
res=opU(res,vec2(min(length(hp-vec3(-0.142,-0.068,0.045))-0.042,length(hp-vec3(0.142,-0.064,0.035))-0.040),5.0));
vec3 fz=mapFuzzTargets(p);
res=opU(res,vec2(fz.x,2.0));
res=opU(res,evalCape(q));
res=opU(res,vec2(sdEllipsoid(q-vec3(-0.27,-0.30,0.185),vec3(0.023,0.023,0.010)),10.0));
float dSw=smin(sdRoundCone(q,vec3(-0.19,-0.10,0.05),vec3(-0.17,-0.27,0.07),0.085,0.095),
               sdRoundCone(q,vec3(-0.012,-0.027+u_arm*0.58,0.226),vec3(0.058,0.000+u_arm*0.89,0.258),0.046,0.042),0.015);
dSw=smax(dSw,-sdCapsule(q,vec3(0.052,-0.002+u_arm*0.88,0.258),vec3(0.090,0.013+u_arm*0.95,0.268),0.025),0.004);
res=opU(res,vec2(dSw,5.0));
float fold=0.012*sin(atan(q.x+0.28,q.z)*9.0+q.y*12.0);
float dPants=smin(sdRoundCone(q,vec3(-0.28,-0.27,0.02),vec3(-0.42,-0.58,0.01),0.105,0.115),
                  sdRoundCone(q,vec3(-0.17,-0.26,0.06),vec3(-0.24,-0.58,0.06),0.098,0.105),0.025)+fold;
res=opU(res,vec2(dPants,7.0));
float dLad=min(min(sdCapsule(p,vec3(-0.08,-0.56,-0.03),vec3(0.03,-0.14,-0.03),0.020),sdCapsule(p,vec3(0.04,-0.56,0.04),vec3(0.15,-0.14,0.04),0.020)),
               min(sdCapsule(p,vec3(-0.05,-0.44,-0.03),vec3(0.07,-0.44,0.04),0.015),sdCapsule(p,vec3(0.00,-0.25,-0.03),vec3(0.12,-0.25,0.04),0.015)));
res=opU(res,vec2(dLad,10.0));
vec3 cCenter=cloudPos();
vec3 hOrigin=vec3(0.084+0.016*cos(u_phase),0.011+u_arm*0.95,0.266);
float dWrist=sdCapsule(q,vec3(0.052,-0.002+u_arm*0.88,0.256),hOrigin,0.021);
vec3 hp2=q-hOrigin;
hp2.xy=rot2(0.34+u_arm*0.35)*hp2.xy;
hp2.xz=rot2(0.26)*hp2.xz;
float flx=0.004*sin(u_phase*2.0);
float dHand=smin(dWrist,sdEllipsoid(hp2-vec3(0.018,0.001,0.0),vec3(0.034,0.026,0.014)),0.009);
// 对照 Ref 102 原画：手掌贴在云朵前腹外侧(z=0.266)，大拇指微张 26° 柔和伏贴，四根修长毛毡手指微弯包绕云面
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.008,0.015,0.003),vec3(0.036,0.031,0.002),0.0088,0.0076),0.005);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.036,0.031,0.002),vec3(0.060,0.041+flx*0.5,-0.004),0.0076,0.0064),0.003);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.036,0.016,0.002),vec3(0.066,0.020,0.000),0.0084,0.0074),0.004);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.066,0.020,0.000),vec3(0.092-flx,0.021,-0.010-flx),0.0074,0.0062),0.003);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.040,0.004,0.003),vec3(0.072,0.006,0.001),0.0086,0.0076),0.004);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.072,0.006,0.001),vec3(0.100-flx,0.006,-0.011-flx),0.0076,0.0064),0.003);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.038,-0.008,0.002),vec3(0.068,-0.009,0.000),0.0082,0.0072),0.004);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.068,-0.009,0.000),vec3(0.093-flx,-0.011,-0.010-flx),0.0072,0.0060),0.003);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.032,-0.018,0.000),vec3(0.056,-0.021,-0.002),0.0074,0.0064),0.004);
dHand=smin(dHand,sdRoundCone(hp2,vec3(0.056,-0.021,-0.002),vec3(0.077-flx,-0.024,-0.010-flx),0.0064,0.0054),0.003);
res=opU(res,vec2(dHand,1.0));
float dCloud=smax(fz.y+0.011*(fbm3((q-cCenter)*24.0)-0.5),-(dHand-0.003),0.009);
res=opU(res,vec2(dCloud,6.0));
float dDrops=1e5;
for(int k=0;k<4;k++){
  float fk=float(k),dp=fract(u_phase/6.2831853+fk*0.25);
  float sc=smoothstep(0.0,0.14,dp)*smoothstep(1.0,0.85,dp);
  if(sc>0.04){
    float fall=dp*dp*0.56;
    vec3 dc=vec3(0.052+fk*0.064-dp*0.036,cCenter.y-0.082-fall,0.176+0.010*sin(fk*2.1));
    dDrops=min(dDrops,sdRoundCone(q-dc,vec3(0,-0.015*sc,0),vec3(0,(0.024+0.012*dp)*sc,0),0.020*sc,0.004*sc));
  }
}
res=opU(res,vec2(dDrops,11.0));
return res;
}
vec3 calcNormal(vec3 p){vec2 e=vec2(0.0011,0.0);return normalize(vec3(mapScene(p+e.xyy).x-mapScene(p-e.xyy).x,mapScene(p+e.yxy).x-mapScene(p-e.yxy).x,mapScene(p+e.yyx).x-mapScene(p-e.yyx).x));}
float calcAO(vec3 pos,vec3 nor){float occ=0.0,sca=1.0;for(int i=0;i<5;i++){float h=0.010+0.028*float(i);occ+=(h-mapScene(pos+h*nor).x)*sca;sca*=0.72;}return clamp(1.0-3.8*occ,0.06,1.0);}
float calcSoftShadow(vec3 ro,vec3 rd){float res=1.0,t=0.016;for(int i=0;i<16;i++){float h=mapScene(ro+rd*t).x;res=min(res,6.8*h/t);t+=clamp(h,0.012,0.085);if(res<0.02||t>1.30)break;}return clamp(res,0.0,1.0);}
vec4 edgeFlyawayFuzz(float minHair,vec3 pHair,float minCloud,vec3 pCloud){
vec3 fCol=vec3(0.0);float fAlpha=0.0;
vec3 pHq=toPuppet(pHair),pCq=toPuppet(pCloud)-cloudPos();
if(minHair<0.032){
  float band=1.0-minHair/0.032,ang=atan(pHq.y-0.11,pHq.x+0.24);
  vec3 hSeed=pHq-vec3(0.0,0.025*sin(u_phase*2.0),0.0);
  float s1=smoothstep(0.80,0.97,sin(ang*105.0+sin(minHair*220.0)*2.2+fbm3(hSeed*26.0)*7.0));
  float s2=smoothstep(0.85,0.985,sin(ang*62.0-cos(minHair*180.0)*2.4+fbm3(hSeed*18.0+4.0)*8.0));
  fAlpha=clamp((s1*0.48+s2*0.68)*pow(band,1.55),0.0,0.82);
  fCol=mix(vec3(0.06,0.18,0.50),vec3(0.40,0.68,0.96),s2*0.65);
}
if(minCloud<0.036){
  float band=1.0-minCloud/0.036,ang=atan(pCq.y,pCq.x);
  float s1=smoothstep(0.74,0.96,sin(ang*145.0+sin(minCloud*280.0)*2.2+fbm3(pCq*35.0)*7.0));
  float s2=smoothstep(0.82,0.98,sin(ang*90.0-sin(minCloud*210.0)*2.6));
  float a=clamp((s1*0.50+s2*0.65)*pow(band,1.5),0.0,0.85);
  if(a>fAlpha){fCol=vec3(1.0,0.99,0.96);fAlpha=a;}
}
return vec4(fCol,fAlpha);
}
void main(){
vec2 uv=(gl_FragCoord.xy-0.5*u_res)/u_res.y;
if(uv.x>0.38){fragColor=vec4(0.0);return;}
vec3 ro=vec3(-0.05,-0.01,2.35),rd=normalize(vec3(uv,-2.18-0.045*sin(u_phase)));
float t=1.3,m=-1.0,minHair=1e5,minCloud=1e5;vec3 pHair=vec3(0),pCloud=vec3(0);
for(int i=0;i<56;i++){
  vec3 cp=ro+rd*t,fz=mapFuzzTargets(cp);
  if(fz.x<minHair){minHair=fz.x;pHair=cp;}
  if(fz.y<minCloud){minCloud=fz.y;pCloud=cp;}
  vec2 h=mapScene(cp);if(h.x<0.0012){m=h.y;break;}
  t+=h.x*0.92;if(t>3.15)break;
}
if(m<0.0){fragColor=edgeFlyawayFuzz(minHair,pHair,minCloud,pCloud);return;}
vec3 pos=ro+rd*t,nor=calcNormal(pos),q=toPuppet(pos),cC=cloudPos();
vec3 tq=(m==6.0)?(q-cC):(q.z>0.16&&q.x>-0.04)?(q-vec3(0.014*cos(u_phase),u_arm*0.92,0.0)):(m==2.0)?(q-vec3(0.0,0.028*sin(u_phase*2.0),0.0)):q;
if(m<7.5){
  float freq=(m==6.0)?64.0:(m==2.0)?52.0:(m==4.0)?90.0:56.0;
  float amp=(m==1.0)?0.13:(m==6.0)?0.32:(m==4.0)?0.15:0.28;
  vec3 g=vec3(fbm3(tq*freq+vec3(0.14,0,0))-fbm3(tq*freq-vec3(0.14,0,0)),
              fbm3(tq*freq+vec3(0,0.14,0))-fbm3(tq*freq-vec3(0,0.14,0)),
              fbm3(tq*freq+vec3(0,0,0.14))-fbm3(tq*freq-vec3(0,0,0.14)));
  if(m==5.0)g.x+=0.48*cos(tq.x*175.0+tq.y*42.0);
  nor=normalize(nor+g*amp);
}
float ao=calcAO(pos,nor);
vec3 lig=normalize(vec3(-0.56,0.58,0.59)),skyDir=normalize(vec3(0.76,0.32,0.56));
float sh=calcSoftShadow(pos+nor*0.004,lig),fuzz=0.75,specPow=16.0,specStr=0.04;
vec3 col=vec3(0.8);
if(m==1.0){
  vec3 hp=toHead(q);col=vec3(0.95,0.75,0.60);
  float blush=exp(-length(hp-vec3(-0.072,-0.036,0.118))*18.0)+exp(-length(hp-vec3(0.076,-0.034,0.108))*18.0);
  float noseTip=exp(-length(hp-vec3(0.015,0.00,0.172))*28.0);
  col=mix(col,vec3(0.86,0.36,0.25),clamp(blush*0.62+noseTip*0.78,0.0,0.85));
  col=mix(col,vec3(0.58,0.28,0.18),smoothstep(0.77,0.84,noise3(hp*145.0))*clamp(blush*0.85,0.0,0.48));
  col=mix(col,vec3(0.24,0.07,0.05),clamp(exp(-length(hp-vec3(0.016,-0.068,0.148))*55.0)*1.4,0.0,0.94));
  if(q.x>-0.03){
    col=mix(vec3(0.98,0.79,0.63),vec3(0.94,0.56,0.40),clamp((q.x-0.11)*2.4,0.0,0.42));
    sh=mix(0.76,1.0,sh);ao=mix(0.55,1.0,ao);
  }
  fuzz=0.56;
}else if(m==2.0){
  col=mix(vec3(0.025,0.085,0.28),vec3(0.11,0.28,0.66),fbm3(tq*38.0));
  col=mix(col,vec3(0.28,0.52,0.90),smoothstep(0.72,0.88,noise3(tq*105.0))*0.28);fuzz=0.88;
}else if(m==3.0){
  col=mix(vec3(0.46,0.08,0.02),vec3(0.78,0.19,0.05),fbm3(tq*44.0));
  float fl=noise3(tq*155.0);if(fl>0.80)col=mix(col,vec3(0.95,0.55,0.28),0.30);if(fl<0.22)col*=0.72;fuzz=0.88;
}else if(m==4.0){col=vec3(0.95,0.91,0.83);fuzz=0.45;}
else if(m==5.0){
  col=vec3(0.91,0.62,0.11);
  if(q.z>0.16){
    vec3 slS=vec3(-0.015,-0.028+u_arm*0.58,0.222);
    float rib=0.5+0.5*sin(atan(q.y-slS.y,q.z-slS.z)*22.0);
    float knit=0.5+0.5*sin(dot(q-slS,normalize(vec3(0.08,0.029+u_arm*0.32,0.024)))*260.0);
    col*=0.80+0.26*rib*(0.75+0.25*knit);
  }else if(q.y<0.05&&sin(q.y*155.0)>0.45){
    col=vec3(0.95,0.91,0.81);
  }
  fuzz=0.82;
}else if(m==6.0){col=mix(vec3(0.80,0.76,0.71),vec3(0.95,0.93,0.89),fbm3(tq*34.0));fuzz=0.85;}
else if(m==7.0){col=mix(vec3(0.73,0.66,0.56),vec3(0.89,0.84,0.75),(0.5+0.5*sin(q.x*230.0)*sin(q.y*230.0))*0.55+0.2);fuzz=0.52;}
else if(m==8.0){col=vec3(0.97,0.95,0.91);fuzz=0.08;specStr=0.25;specPow=42.0;}
else if(m==9.0){col=mix(vec3(0.06,0.03,0.02),vec3(0.34,0.18,0.09),clamp(-nor.y*0.5+0.5,0.0,1.0));fuzz=0.0;specStr=1.45;specPow=105.0;}
else if(m==10.0){
  if(pos.x<-0.18){col=vec3(0.13,0.10,0.08);vec3 bp=q-vec3(-0.27,-0.30,0.185);if(length(bp.xy-vec2(-0.005,0.003))<0.0035||length(bp.xy-vec2(0.005,-0.003))<0.0035)col=vec3(0.92,0.88,0.80);}
  else col=mix(vec3(0.40,0.27,0.17),vec3(0.58,0.42,0.28),fbm3(pos*28.0));
  fuzz=0.2;specStr=0.14;
}else if(m==11.0){
  float fres=pow(1.0-max(dot(nor,-rd),0.0),2.4);
  vec3 envC=mix(vec3(0.45,0.72,0.90),vec3(0.99,0.97,0.92),clamp(nor.y*0.5+0.5,0.0,1.0));
  fragColor=vec4(envC*(0.72+0.45*fres)+vec3(1.0)*pow(max(dot(reflect(-lig,nor),-rd),0.0),95.0)*1.9,0.88);return;
}
float ndl=dot(nor,lig),wrapDiff=clamp((ndl+0.30)/1.30,0.0,1.0),shadowMix=mix(0.24,1.0,sh);
float sss=smoothstep(-0.32,0.22,ndl)*(1.0-smoothstep(0.12,0.72,ndl))*fuzz;
vec3 sssCol=(m==6.0)?vec3(0.98,0.88,0.72):(m==2.0)?vec3(0.16,0.45,0.94):vec3(0.96,0.38,0.12);
vec3 lin=vec3(1.05,0.96,0.85)*wrapDiff*shadowMix*1.04+vec3(0.48,0.68,0.90)*clamp(0.5+0.5*dot(nor,skyDir),0.0,1.0)*ao*0.34+vec3(0.82,0.64,0.46)*clamp(0.5-0.5*nor.y,0.0,1.0)*ao*0.24;
lin*=mix(0.22,1.0,ao);
vec3 outCol=col*lin+sssCol*sss*0.24*(0.35+0.65*sh)+mix(col,vec3(1.0,0.97,0.88),0.62)*pow(1.0-max(dot(nor,-rd),0.0),2.8)*fuzz*(0.30+0.42*clamp(ndl+0.4,0.0,1.0))*ao;
outCol+=vec3(1.0,0.99,0.95)*pow(max(dot(nor,normalize(lig-rd)),0.0),specPow)*specStr*(0.3+0.7*sh);
if(m==9.0)outCol+=vec3(0.85,0.94,1.0)*pow(max(dot(nor,normalize(skyDir-rd)),0.0),120.0)*0.9;
outCol=pow(clamp(outCol/(outCol+vec3(0.88))*1.74,0.0,1.0),vec3(0.95));
fragColor=vec4(outCol,1.0);
}`;
const blurBake = (key, sw, sh, fn) => sprite(key, sw, sh, out => {
const raw = document.createElement('canvas'); raw.width = Math.ceil(sw * RES); raw.height = Math.ceil(sh * RES);
const g = raw.getContext('2d'); g.scale(RES, RES); fn(g);
out.filter = `blur(${1.05 * RES}px)`; out.drawImage(raw, 0, 0, sw, sh); out.filter = 'none';
});
CELLS[0] = (k, w, h, u) => {
const wallSky = blurBake('ss01_wall_sky', CW + 4, CH + 4, g => {
g.translate(2, 2);
const wg = g.createLinearGradient(0, 0, CW, CH);
wg.addColorStop(0, '#F7EFE2'); wg.addColorStop(0.5, '#EADACA'); wg.addColorStop(1, '#D3BDA3');
g.fillStyle = wg; g.fillRect(0, 0, CW, CH);
const sunBeam = g.createLinearGradient(0, 0, 280, 208);
sunBeam.addColorStop(0, 'rgba(255,246,225,0.55)'); sunBeam.addColorStop(1, 'rgba(210,178,140,0)');
g.fillStyle = sunBeam; g.fillRect(0, 0, 345, CH);
g.fillStyle = 'rgba(138,104,72,0.19)'; poly(g, [[0, 0], [135, 0], [62, 208], [0, 208]]); g.fill();
for (let i = 0; i < 2400; i++) {
g.fillStyle = i % 3 === 0 ? 'rgba(118,88,58,0.18)' : 'rgba(255,252,246,0.48)';
g.fillRect(rnd(i, 11) * CW, rnd(i, 12) * CH, 0.9 + rnd(i, 13) * 2.0, 0.8 + rnd(i, 14) * 1.6);
}
const sg = g.createLinearGradient(340, 0, 340, 148);
sg.addColorStop(0, '#4E8FCE'); sg.addColorStop(1, '#A4CFF0');
g.fillStyle = sg; g.fillRect(300, 0, 239, 148);
});
k.drawImage(wallSky, -2, -2, CW + 4, CH + 4);
const phBg = (u / CYC) * TAU;
const sunSpots = blurBake('ss01_sun_spots', 180, CH, g => {
for (let i = 0; i < 26; i++) softGlow(g, 16 + rnd(i, 1) * 140, rnd(i, 2) * 204, 14 + rnd(i, 4) * 24, [255, 248, 232], 0.56);
});
k.save();
k.globalAlpha = 0.82 + 0.18 * Math.sin(phBg * 2);
k.drawImage(sunSpots, -12 + Math.sin(phBg) * 14, Math.cos(phBg * 2) * 6, 180, CH);
k.restore();
const cloudSpr = blurBake('ss01_win_clouds', 260, 148, g => {
for (const [cx, cy, sc] of [[68, 30, 0.78], [164, 82, 1.06], [230, 38, 0.68]]) {
for (let i = 0; i < 22; i++) {
const ox = (rnd(i + cx, 1) - 0.5) * 64 * sc, oy = (rnd(i + cy, 2) - 0.4) * 26 * sc, r = (10 + rnd(i, 3) * 14) * sc;
softGlow(g, cx + ox, cy + oy, r, oy > 2 ? [210, 208, 218] : [255, 253, 249], oy > 2 ? 0.66 : 0.88);
}
}
});
k.save();
k.beginPath(); k.rect(298, 0, 241, 147); k.clip();
const cloudShift = ((u / CYC) * 260) % 260;
k.drawImage(cloudSpr, 298 - cloudShift, 0, 260, 148);
k.drawImage(cloudSpr, 298 + 260 - cloudShift, 0, 260, 148);
k.restore();
const winFrame = blurBake('ss01_win_frame', CW + 4, CH + 4, g => {
g.translate(2, 2);
const weatheredWood = (pts, cWood, cPaint, vert = true) => {
g.save(); poly(g, pts); g.fillStyle = cWood; g.fill(); g.clip();
let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
g.fillStyle = cPaint;
for (let i = 0; i < 90; i++) {
const rx = x0 + rnd(i + x0, 1) * (x1 - x0), ry = y0 + rnd(i + y0, 2) * (y1 - y0);
const ww = vert ? (1.6 + rnd(i, 3) * 4.5) : (8 + rnd(i, 3) * 22);
const hh = vert ? (8 + rnd(i, 4) * 26) : (1.6 + rnd(i, 4) * 4.5);
g.globalAlpha = 0.45 + rnd(i, 5) * 0.5;
g.fillRect(rx - ww * 0.5, ry - hh * 0.5, ww, hh);
}
g.strokeStyle = 'rgba(38,24,14,0.35)'; g.lineWidth = 0.7; g.stroke(); g.restore();
};
g.fillStyle = 'rgba(72,50,32,0.32)'; g.fillRect(340, 146, 199, 14);
weatheredWood([[340, 136], [539, 130], [539, 147], [340, 152]], '#4A3828', '#255666', false);
weatheredWood([[342, 0], [360, 0], [360, 142], [342, 142]], '#523E2C', '#336D7E', true);
const glGrad = g.createLinearGradient(296, 0, 388, 125);
glGrad.addColorStop(0, 'rgba(235,244,250,0.46)'); glGrad.addColorStop(0.5, 'rgba(155,195,218,0.24)'); glGrad.addColorStop(1, 'rgba(225,240,248,0.42)');
g.fillStyle = glGrad; poly(g, [[298, 0], [388, 0], [388, 126], [298, 106]]); g.fill();
weatheredWood([[295, 0], [309, 0], [309, 110], [295, 106]], '#68513C', '#5697A8', true);
weatheredWood([[375, 0], [391, 0], [391, 130], [375, 126]], '#54402E', '#3A788A', true);
weatheredWood([[296, 96], [390, 118], [390, 130], [296, 108]], '#5C4634', '#4B8B9E', false);
weatheredWood([[296, 36], [390, 51], [390, 60], [296, 45]], '#644E3A', '#5696A8', false);
weatheredWood([[336, 0], [345, 0], [345, 118], [336, 116]], '#5E4936', '#4C8D9F', true);
weatheredWood([[480, 0], [500, 0], [500, 136], [480, 136]], '#483728', '#2E687A', true);
g.fillStyle = 'rgba(165,204,228,0.34)'; g.fillRect(500, 0, 39, 132);
weatheredWood([[498, 56], [539, 52], [539, 62], [498, 66]], '#584434', '#458496', false);
weatheredWood([[498, 120], [539, 116], [539, 132], [498, 136]], '#4C3B2C', '#346E80', false);
g.fillStyle = '#5E4124'; g.fillRect(388, 86, 6, 18); g.fillRect(476, 32, 8, 22);
g.strokeStyle = '#483018'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(478, 42); g.lineTo(468, 46); g.stroke();
g.fillStyle = '#9E5636'; poly(g, [[420, 118], [470, 118], [463, 136], [427, 136]]); g.fill();
g.fillStyle = '#B86A46'; g.fillRect(418, 115, 54, 4.5);
g.strokeStyle = '#5C4028'; g.lineWidth = 1.5;
g.beginPath(); g.moveTo(22, 0); g.quadraticCurveTo(38, 28, 18, 64); g.stroke();
for (let i = 0; i < 20; i++) {
const lx = 8 + rnd(i, 31) * 86, ly = 4 + rnd(i, 32) * 58, r = 6 + rnd(i, 33) * 5;
if (lx > 60 && ly > 36) continue;
gouache(g, lx, ly, r * 0.92, r * 0.78, rnd(i, 34) * 3, i % 3 === 0 ? '#688C44' : i % 2 ? '#446E32' : '#2E5222', i + 80, 0.22);
}
});
k.drawImage(winFrame, -2, -2, CW + 4, CH + 4);
const basketSpr = blurBake('ss01_basket_spr', 66, 108, g => {
g.translate(10, 4);
g.strokeStyle = '#9C7850'; g.lineWidth = 1.8;
g.beginPath(); g.moveTo(20, 0); g.lineTo(6, 56); g.moveTo(23, 0); g.lineTo(44, 56); g.moveTo(21, 0); g.lineTo(25, 56); g.stroke();
for (let i = 0; i < 14; i++) {
const fx = 8 + rnd(i, 41) * 46, fy = 30 + rnd(i, 42) * 24;
g.fillStyle = '#345C2C'; g.beginPath(); g.arc(fx, fy + 4, 4.5, 0, TAU); g.fill();
g.fillStyle = i % 2 ? '#EC7822' : '#C85214'; g.beginPath(); g.arc(fx, fy, 4.2, 0, TAU); g.fill();
}
g.fillStyle = '#8A623C'; poly(g, [[2, 54], [50, 54], [43, 92], [9, 92]]); g.fill();
for (let y = 57; y < 90; y += 3.6) {
for (let x = 6; x < 44; x += 6.5) {
g.fillStyle = ((x + y) % 2 > 1) ? '#A67C52' : '#5E3E22';
g.fillRect(x + (y % 7) * 0.3, y, 5.2, 2.4);
}
}
});
k.save();
k.translate(21, 62); k.rotate(Math.sin(phBg + 0.35) * 0.11);
k.drawImage(basketSpr, -31, -4, 66, 108);
k.restore();
const flSprA = blurBake('ss01_fl_a', 16, 16, g => { g.fillStyle = '#D49218'; g.beginPath(); g.arc(8, 8, 4.8, 0, TAU); g.fill(); });
const flSprB = blurBake('ss01_fl_b', 16, 16, g => { g.fillStyle = '#F2B828'; g.beginPath(); g.arc(8, 8, 4.8, 0, TAU); g.fill(); });
const leafSprA = blurBake('ss01_lf_a', 18, 16, g => { gouache(g, 9, 8, 5.2, 4.2, 0.3, '#3B6A3A', 51, 0.2); });
const leafSprB = blurBake('ss01_lf_b', 18, 16, g => { gouache(g, 9, 8, 5.2, 4.2, -0.2, '#58884A', 52, 0.2); });
const flWind = Math.sin(phBg * 2) * 4.6 + Math.sin(phBg) * 2.2;
k.strokeStyle = 'rgba(54,94,52,0.82)'; k.lineWidth = 1.6;
for (let i = 0; i < 16; i++) {
const sw = (flWind + Math.sin(phBg * 2 - i * 0.5) * 2.4) * (0.65 + rnd(i, 24) * 0.55);
const fx = 412 + rnd(i, 21) * 62 - sw, fy = 86 + rnd(i, 22) * 28 + Math.abs(sw) * 0.18;
k.beginPath(); k.moveTo(445, 116); k.quadraticCurveTo((445 + fx) * 0.5 + sw * 0.25, (116 + fy) * 0.5, fx, fy); k.stroke();
const sc = 0.85 + rnd(i, 23) * 0.35;
k.drawImage(i % 3 === 0 ? flSprA : flSprB, fx - 8 * sc, fy - 8 * sc, 16 * sc, 16 * sc);
}
const ivySw = Math.sin(phBg * 2 - 0.8) * 7.5;
k.strokeStyle = 'rgba(62,94,52,0.78)'; k.lineWidth = 1.3;
k.beginPath(); k.moveTo(428, 122); k.bezierCurveTo(408 - ivySw * 0.4, 148, 414 - ivySw * 0.8, 178, 392 - ivySw, 206); k.stroke();
for (let i = 0; i < 11; i++) {
const q = i / 10, wv = Math.sin(phBg * 2 - q * 2.2) * 7.5 * q;
const lx = 428 - q * 34 + Math.sin(i * 1.9) * 7 - wv, ly = 124 + q * 80;
k.save(); k.translate(lx, ly); k.rotate(i * 0.5 + wv * 0.04);
k.drawImage(i % 2 ? leafSprA : leafSprB, -9, -8, 18, 16); k.restore();
}
const ph = phBg;
const lift = Math.sin(ph) * 0.038;
const sway = Math.sin(ph - 0.4) * 0.082;
const arm = Math.sin(ph + 0.15) * 0.088;
const headPitch = 0.12 - arm * 1.15;
const bPulse = Math.max(Math.exp(-Math.pow((u - 2.15) * 14, 2)), Math.exp(-Math.pow((u - 5.15) * 14, 2)));
const blink = 1 - 0.86 * bPulse;
const glOut = glRun('ss01_felt3d', FELT_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform1f(gl.getUniformLocation(prg, 'u_lift'), lift);
gl.uniform1f(gl.getUniformLocation(prg, 'u_sway'), sway);
gl.uniform1f(gl.getUniformLocation(prg, 'u_arm'), arm);
gl.uniform1f(gl.getUniformLocation(prg, 'u_headPitch'), headPitch);
gl.uniform1f(gl.getUniformLocation(prg, 'u_blink'), blink);
}, null, glScale(k, 2));
const wallShd = sprite('ss01_wall_shd', 280, 200, g => {
softGlow(g, 118, 72, 68, [96, 66, 40], 0.24);
softGlow(g, 108, 146, 82, [88, 58, 34], 0.26);
softGlow(g, 208, 96, 52, [96, 68, 42], 0.18);
});
k.drawImage(wallShd, 38 - sway * 42, 16 - lift * 45, 280, 200);
if (glOut) k.drawImage(glOut, 0, 0, CW, CH);
else {
const fg = k.createLinearGradient(0, 0, CW, CH);
fg.addColorStop(0, '#E8DFCF'); fg.addColorStop(0.55, '#D7C8B2'); fg.addColorStop(1, '#9EB7C8');
k.fillStyle = fg; k.fillRect(0, 0, CW, CH);
gouache(k, 165, 148 + lift * 20, 48, 56, sway, '#C04424', 11, 0.08);
gouache(k, 162, 74 + lift * 20, 30, 30, sway, '#1D468C', 13, 0.12);
gouache(k, 272, 102 - arm * 40, 48, 28, 0, '#F6F3EC', 17, 0.14);
}
const fov = 2.18 + 0.045 * Math.sin(ph);
const cs = Math.cos(sway), sn = Math.sin(sway);
const proj = (qx, qy, qz) => {
const dx = qx + 0.22, dy = qy + 0.46;
const wx = -0.22 + cs * dx - sn * dy, wy = -0.46 + sn * dx + cs * dy + lift;
const s = (fov / (2.35 - qz)) * CH;
return [CW * 0.5 + (wx + 0.05) * s, CH * 0.5 - (wy + 0.01) * s];
};
const cy = 0.040 + arm * 0.95;
k.lineWidth = 0.65;
for (let di = 0; di < 4; di++) {
const dp = ((ph / TAU) + di * 0.25) % 1;
const al = Math.min(1, dp / 0.14) * Math.min(1, (1 - dp) / 0.15) * 0.72;
if (al < 0.05) continue;
const dx = 0.052 + di * 0.064 - dp * 0.036, dy = cy - 0.082 - dp * dp * 0.56, dz = 0.176 + 0.01 * Math.sin(di * 2.1);
const [x0, y0] = proj(0.052 + di * 0.064, cy - 0.055, dz);
const [x1, y1] = proj(dx, dy + 0.022, dz);
k.strokeStyle = `rgba(248,245,238,${al.toFixed(3)})`;
k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
}
};
}
{
const AVANT_BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.03+vec2(2.7,1.4);a*=0.5;}return v;}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
vec2 cyc=vec2(cos(u_phase),sin(u_phase));
// 少女与巨喙之间围合出的醇厚奶油暖杏金光域（对标原画温润杏金而非刺眼柠檬黄）
vec2 sunC=vec2(190.0+18.0*sin(u_phase),120.0-10.0*cos(u_phase));
float rd=length((p-sunC)/vec2(275.0,175.0));
vec3 col=mix(vec3(0.992,0.865,0.545),vec3(0.985,0.745,0.435),smoothstep(0.05,0.48,rd));
col=mix(col,vec3(0.965,0.535,0.335),smoothstep(0.44,0.88,rd));
col=mix(col,vec3(0.915,0.310,0.275),smoothstep(0.80,1.24,rd));
float diag=p.x*0.56+p.y*0.82;
float beam=0.5+0.5*sin(diag*0.045-sin(u_phase)*2.4)*cos(diag*0.022+cos(u_phase)*1.6);
col+=vec3(0.055,0.038,0.012)*smoothstep(0.42,0.94,beam)*(1.0-smoothstep(0.10,0.95,rd));

// 第 1 层：远景暮霭珊瑚杏橙高林海（填满谷底与右后高空，蓬松碎叶团簇边缘）
float sw1=sin(u_phase)*6.8+sin(u_phase*2.0)*2.2;
vec3 bgC[12]=vec3[12](
  vec3(24.0,16.0,34.0),vec3(42.0,108.0,44.0),vec3(88.0,126.0,40.0),vec3(118.0,162.0,30.0),
  vec3(242.0,184.0,28.0),vec3(274.0,162.0,35.0),vec3(308.0,136.0,40.0),
  vec3(356.0,94.0,46.0),vec3(406.0,74.0,52.0),vec3(458.0,64.0,54.0),vec3(506.0,58.0,56.0),vec3(212.0,196.0,22.0)
);
float dBg=1e5;
for(int i=0;i<12;i++){
  vec2 c=bgC[i].xy+vec2(sw1*(0.62+float(i%4)*0.11),cos(u_phase+float(i))*2.0);
  dBg=smin(dBg,length((p-c)/vec2(bgC[i].z,bgC[i].z*0.88))-1.0,0.28);
}
float lf1=fbm(p*0.18+cyc*0.28)*0.22+fbm(p*0.58-cyc*0.2)*0.10;
if(dBg-lf1<0.02){
  vec3 fc=mix(vec3(0.985,0.58,0.35),vec3(0.925,0.35,0.275),smoothstep(-0.42,0.04,dBg)+(lf1-0.16)*1.1);
  col=mix(col,fc,smoothstep(0.022,-0.022,dBg-lf1)*0.92);
}
// 远林纤细分叉暖杏树干群
for(int i=1;i<11;i++){
  float tx=bgC[i].x+sw1*0.48+sin(p.y*0.05+float(i)*2.1)*1.4,ty=bgC[i].y+bgC[i].z*0.18;
  if(p.y>ty){
    float tw=0.85+(p.y-ty)*0.016;
    float td=abs(p.x-tx)-tw;
    vec3 tc=i<4?vec3(0.76,0.28,0.27):vec3(0.97,0.68,0.50);
    if(td<0.7) col=mix(col,tc,smoothstep(0.7,-0.2,td)*0.76);
  }
}

// 第 2 层：中远景错落挺拔的白桦树干林（两侧林间穿插，左受金光右背光 + 柔和黑紫横斑）
float pxB=sin(u_phase)*4.2;
vec4 bTrk[8]=vec4[8](
  vec4(78.0,70.0,6.5,0.0),vec4(106.0,98.0,5.2,0.0),
  vec4(368.0,372.0,6.0,1.0),vec4(392.0,397.0,8.2,1.0),vec4(418.0,424.0,11.5,1.0),
  vec4(450.0,456.0,7.0,0.0),vec4(484.0,492.0,9.5,1.0),vec4(516.0,524.0,8.0,0.0)
);
for(int i=0;i<8;i++){
  float xL=mix(bTrk[i].x,bTrk[i].y,p.y/208.0)+pxB*(0.65+float(i%3)*0.18);
  float w0=bTrk[i].z*(0.88+0.24*(p.y/208.0));
  float topLim=i<2?52.0:34.0;
  if(p.x>=xL&&p.x<=xL+w0&&p.y>topLim){
    float u=(p.x-xL)/w0;
    vec3 lt=bTrk[i].w>0.5?vec3(0.97,0.78,0.66):vec3(0.95,0.70,0.56);
    vec3 dk=bTrk[i].w>0.5?vec3(0.64,0.25,0.30):vec3(0.78,0.28,0.27);
    float litSide=i<2?u:(1.0-u);
    vec3 bc=mix(dk,lt,smoothstep(0.32,0.60,litSide+(lf1-0.15)*0.45));
    float mk=step(0.72,n2(vec2(floor(p.y/6.8),float(i)*9.3+floor(u*2.4))))*step(fract(p.y/6.8),0.32);
    col=mix(bc,vec3(0.16,0.12,0.25),mk*0.80);
  }
}

// 第 3 层：高耸蓬松的朱砂火红多团簇秋林海（右侧压低留出鸦颈下方挺拔白桦林与暖橙暮光天窗！）
float sw2=sin(u_phase-0.5)*10.5+cos(u_phase*2.0)*3.2;
vec3 fgC[12]=vec3[12](
  vec3(16.0,12.0,32.0),vec3(18.0,96.0,40.0),vec3(56.0,114.0,35.0),vec3(92.0,126.0,30.0),vec3(106.0,154.0,25.0),
  vec3(264.0,180.0,26.0),vec3(294.0,166.0,24.0),vec3(304.0,116.0,27.0),vec3(332.0,104.0,35.0),vec3(356.0,108.0,27.0),
  vec3(496.0,96.0,42.0),vec3(532.0,88.0,46.0)
);
for(int i=1;i<11;i++){
  if(i==7||i==9) continue;
  float bend=sw2*0.48*(1.0-clamp((p.y-fgC[i].y)/90.0,0.0,1.0));
  float tx=fgC[i].x+sw2*0.34+bend+sin(p.y*0.06+float(i)*1.7)*1.6,ty=fgC[i].y+4.0;
  if(p.y>ty){
    float tw=1.15+(p.y-ty)*0.022;
    float td=abs(p.x-tx)-tw;
    vec3 trkC=i<5?vec3(0.56,0.17,0.24):vec3(0.94,0.58,0.44);
    if(td<0.8) col=mix(col,trkC,smoothstep(0.8,-0.2,td)*0.88);
    for(int b=0;b<2;b++){
      float by=ty+12.0+float(b)*15.0;
      if(p.y<by+10.0&&p.y>ty-6.0){
        float dir=b==0?1.0:-1.0;
        float bd=abs((p.x-tx)*dir-(by+8.0-p.y)*0.48)-0.7;
        if(bd<0.6&&(p.x-tx)*dir>0.0) col=mix(col,trkC,smoothstep(0.6,-0.2,bd)*0.78);
      }
    }
  }
}
float dFg=1e5;
for(int i=0;i<12;i++){
  vec2 c=fgC[i].xy+vec2(sw2*(0.70+float(i%3)*0.15),sin(u_phase*2.0+float(i))*2.4);
  dFg=smin(dFg,length((p-c)/vec2(fgC[i].z,fgC[i].z*0.86))-1.0,0.22);
}
float lf2=fbm(p*0.22-cyc*0.32)*0.21+fbm(p*0.72+cyc*0.25)*0.11;
float clump=fbm(p*0.10+cyc*0.30);
if(dFg-lf2<0.025){
  vec3 tc=mix(vec3(0.945,0.295,0.225),vec3(0.77,0.15,0.205),smoothstep(-0.42,0.04,dFg)+(clump-0.5)*0.52);
  tc=mix(tc,vec3(0.99,0.54,0.29),smoothstep(0.48,0.78,clump)*smoothstep(0.02,-0.20,dFg)*0.74);
  col=mix(col,tc,smoothstep(0.022,-0.022,dFg-lf2));
}
// 右侧鸦颈下方挺拔穿出红林的白桦树干群（清晰展现原画右侧白桦林韵律！）
for(int i=2;i<8;i++){
  float xL=mix(bTrk[i].x,bTrk[i].y,p.y/208.0)+pxB*(0.65+float(i%3)*0.18);
  float w0=bTrk[i].z*(0.88+0.24*(p.y/208.0));
  if(p.x>=xL&&p.x<=xL+w0&&p.y>34.0&&(i!=2||p.y<98.0)){
    float u=(p.x-xL)/w0;
    vec3 lt=bTrk[i].w>0.5?vec3(0.97,0.79,0.67):vec3(0.95,0.68,0.54);
    vec3 dk=bTrk[i].w>0.5?vec3(0.64,0.25,0.30):vec3(0.78,0.28,0.27);
    vec3 bc=mix(dk,lt,smoothstep(0.32,0.60,(1.0-u)+(lf1-0.15)*0.45));
    float mk=step(0.72,n2(vec2(floor(p.y/6.8),float(i)*9.3+floor(u*2.4))))*step(fract(p.y/6.8),0.32);
    col=mix(bc,vec3(0.16,0.12,0.25),mk*0.80);
  }
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const SILHOUETTE_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res, u_face, u_lamp;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<3;i++){v+=a*n2(p);p=m*p*2.04+1.7;a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 lp=uv*vec2(539.0,208.0),lpx=vec2(1.0/539.0,1.0/208.0);
// 精细保护少女侧颜五官与风灯铁框不被干刷抖动模糊
float keep=smoothstep(10.0,22.0,length(lp-u_face))*smoothstep(7.0,17.0,length(lp-u_lamp));
vec2 jit=vec2(fbm(lp*1.65)-0.5,fbm(lp*1.65+9.2)-0.5)*0.78*keep;
jit+=(vec2(n2(lp*4.2),n2(lp*4.2+5.1))-0.5)*0.36*keep;
vec2 suv=clamp(uv+jit*lpx,vec2(0.001),vec2(0.999));
vec3 col=texture(u_tex,suv).rgb;
float lum=dot(col,vec3(0.299,0.587,0.114));

// 暗部深靛剪影（巨鸦羽毛、树干暗面、岩缝）注入斜向丝网刮刀飞白与纸砂微点
float darkMask=smoothstep(0.26,0.06,lum)*keep;
if(darkMask>0.01){
  vec2 rotP=mat2(0.82,-0.57,0.57,0.82)*lp;
  float scrape=fbm(rotP*vec2(0.16,0.85));
  float fineScr=n2(rotP*vec2(0.55,2.6));
  float fleck=smoothstep(0.58,0.86,scrape*0.72+fineScr*0.38);
  vec3 scCol=mix(vec3(0.32,0.26,0.58),vec3(0.56,0.24,0.32),smoothstep(260.0,490.0,lp.x)*0.55);
  col=mix(col,scCol,fleck*darkMask*0.36);
  float dust=step(0.972,n2(floor(lp*1.6)));
  col+=vec3(0.45,0.38,0.52)*dust*darkMask*0.28;
}

// 全局暖金暮色与风灯火光仅向暗部/中调边缘自然漫射（Halation），保持天空本身醇厚暖杏金不过曝！
vec3 bleed=vec3(0.0);
for(int i=0;i<8;i++){
  float a=float(i)*0.785398;
  vec2 dir=vec2(cos(a),sin(a));
  vec3 c1=texture(u_tex,clamp(suv+dir*lpx*5.0,vec2(0.001),vec2(0.999))).rgb;
  vec3 c2=texture(u_tex,clamp(suv+dir*lpx*13.0,vec2(0.001),vec2(0.999))).rgb;
  float w1=max(0.0,dot(c1,vec3(0.45,0.38,0.12))-0.56);
  float w2=max(0.0,dot(c2,vec3(0.45,0.38,0.12))-0.60);
  bleed+=c1*w1*0.14+c2*w2*0.09;
}
float rcv=smoothstep(0.66,0.12,lum);
col+=bleed*vec3(1.02,0.62,0.30)*rcv*0.72;
float lampD=length(lp-u_lamp);
col+=vec3(1.0,0.70,0.32)*exp(-lampD/48.0)*0.10*rcv*(0.88+0.12*sin(u_phase*3.0));

// 全画幅丝网印刷版画纸张粗纤维凹凸颗粒与温暖胶印对比统御
float paper=(fbm(lp*0.92)-0.5)*0.036+(n2(lp*vec2(3.1,2.4))-0.5)*0.025;
col=clamp(col+paper*(0.65+0.45*lum),0.0,1.0);
fragColor=vec4(col,1.0);
}`;
const LEAF_P = new Path2D('M -1 0 C -0.36 -0.44, 0.36 -0.44, 1 0 C 0.36 0.44, -0.36 0.44, -1 0 Z');
const GIRL_FACE = new Path2D('M -1.4 -65.2 C 2.3 -65.6, 5.2 -63.3, 6.2 -60.2 C 6.6 -58.7, 8.9 -57.4, 9.2 -56.3 C 9.3 -55.5, 7.9 -54.9, 7.6 -54.2 C 8.0 -53.5, 8.0 -52.6, 7.4 -51.9 C 7.6 -51.0, 7.2 -49.8, 5.7 -49.4 C 3.5 -48.8, 0.8 -49.4, -1.2 -51.0 L -1.5 -46.5 L -5.0 -46.5 L -4.5 -53.8 Z');
const GIRL_HAIR_CAP = new Path2D('M 5.2 -62.5 C 3.2 -66.6, -2.6 -67.5, -6.8 -64.0 C -10.0 -61.2, -10.8 -55.4, -8.2 -50.8 C -4.4 -50.3, -1.2 -52.6, 0.5 -56.5 C 1.3 -58.5, 2.8 -61.1, 5.2 -62.5 Z');
const LEAVES = Array.from({ length: 26 }, (_, i) => ({
seed: rnd(i, 1),
y0: -20 + rnd(i, 2) * 202,
sz: (i < 6 ? 8.0 : 3.4) + rnd(i, 3) * (i < 6 ? 5.2 : 4.2),
rot: rnd(i, 4) * TAU,
spd: i % 3 === 0 ? 2 : 1,
col: i % 4 === 0 ? '#FF8848' : i % 2 === 0 ? '#EE4238' : '#C42030'
}));
function makeBirchSprite(key, sw, sh, xTop, xBot, wTop, wBot, darkC, midC, liteC, seed) {
return sprite(key, sw, sh, g => {
const pts = [[xTop, 0], [xTop + wTop, 0], [xBot + wBot, sh], [xBot, sh]];
g.save(); poly(g, pts); g.clip();
const bg = g.createLinearGradient(xBot, sh * 0.5, xTop + wTop, sh * 0.5);
bg.addColorStop(0, darkC); bg.addColorStop(0.38, midC); bg.addColorStop(0.62, liteC); bg.addColorStop(1, liteC);
g.fillStyle = bg; g.fillRect(0, 0, sw, sh);
bristle(g, [[xTop + wTop * 0.36, 4], [xBot + wBot * 0.36, sh - 4]], wBot * 0.48, midC, 0.55, 16, seed + 5);
bristle(g, [[xTop + wTop * 0.72, 6], [xBot + wBot * 0.72, sh - 6]], wBot * 0.38, '#F6E2DA', 0.42, 11, seed + 11);
for (let i = 0; i < 42; i++) {
const q = rnd(seed + 19, i), ly = q * sh, lxBase = mix(xTop, xBot, q), curW = mix(wTop, wBot, q);
const mx = lxBase + rnd(seed + 23, i) * curW * 0.85, mw = 3.5 + rnd(seed + 29, i) * curW * 0.42, mh = 0.8 + rnd(seed + 31, i) * 1.4;
g.fillStyle = i % 3 === 0 ? '#18142C' : '#3C2D4E';
g.beginPath(); g.ellipse(mx, ly, mw * 0.5, mh, 0.18, 0, TAU); g.fill();
}
g.restore();
});
}
function makeFeatherSprite(idx) {
return sprite('ss02_blade_v7_' + idx, 78, 162, g => {
const p = [
[8, 0], [70, 0], [68, 88], [58, 134],
[38, 154], [20, 158], [10, 144], [6, 90]
];
g.save(); poly(g, p); g.clip();
const gr = g.createLinearGradient(38, 0, 26, 158);
gr.addColorStop(0, '#161735');
gr.addColorStop(0.24, idx % 2 ? '#292454' : '#312B62');
gr.addColorStop(0.68, idx === 2 ? '#5B4D8E' : '#4E4380');
gr.addColorStop(1, idx % 2 ? '#6C5D9E' : '#5E5192');
g.fillStyle = gr; g.fillRect(0, 0, 78, 162);
bristle(g, [[48, 12], [32, 150]], 40, idx % 2 ? '#7C6BB8' : '#8876C4', 0.44, 16, 120 + idx * 17);
bristle(g, [[26, 28], [18, 144]], 22, '#9E88D4', 0.28, 10, 210 + idx * 13);
bristle(g, [[54, 52], [38, 148]], 16, '#F29A52', 0.28, 7, 310 + idx * 19);
g.strokeStyle = 'rgba(15,16,38,0.82)'; g.lineWidth = 1.5;
g.beginPath(); g.moveTo(38, 4); g.quadraticCurveTo(32, 84, 26, 154); g.stroke();
for (let s = 0; s < 26; s++) {
g.fillStyle = s % 2 === 0 ? 'rgba(252,196,104,0.62)' : 'rgba(225,210,255,0.40)';
g.fillRect(14 + rnd(idx * 30 + s, 1) * 46, 36 + rnd(idx * 30 + s, 2) * 114, 1.6, 2.2);
}
g.restore();
});
}
function getCliffRSprite() {
return sprite('ss02_cliff_r_v7', 270, 124, g => {
const base = [[2, 124], [32, 88], [58, 46], [84, 18], [134, 8], [218, 4], [270, 8], [270, 124]];
g.save(); poly(g, base); g.clip();
g.fillStyle = '#1C2A46'; g.fillRect(0, 0, 270, 124);
g.fillStyle = '#3B5578'; poly(g, [[32, 88], [58, 46], [84, 18], [142, 38], [88, 84], [38, 124], [2, 124]]); g.fill();
g.fillStyle = '#5C7E9E'; poly(g, [[84, 18], [134, 8], [218, 4], [192, 28], [126, 40]]); g.fill();
g.fillStyle = '#283C5E'; poly(g, [[126, 40], [192, 28], [270, 18], [270, 124], [84, 124]]); g.fill();
g.fillStyle = '#151E38'; poly(g, [[84, 58], [138, 32], [166, 52], [108, 106], [62, 124]]); g.fill();
bristle(g, [[44, 82], [92, 20], [176, 10]], 26, '#84A6C4', 0.56, 15, 51);
bristle(g, [[114, 92], [202, 38], [262, 26]], 34, '#4C6C92', 0.54, 15, 63);
bristle(g, [[14, 118], [62, 64], [92, 48]], 22, '#C85246', 0.38, 10, 77);
bristle(g, [[152, 114], [224, 72], [266, 58]], 28, '#94424E', 0.38, 11, 89);
g.restore();
});
}
function getCliffLSprite() {
return sprite('ss02_cliff_l_v7', 268, 46, g => {
const base = [[0, 14], [92, 8], [164, 7], [196, 10], [238, 2], [248, 20], [258, 46], [0, 46]];
g.save(); poly(g, base); g.clip();
g.fillStyle = '#171F3C'; g.fillRect(0, 0, 268, 46);
g.fillStyle = '#3E5780'; poly(g, [[58, 9], [164, 7], [196, 10], [238, 2], [230, 14], [74, 18]]); g.fill();
g.fillStyle = '#25355A'; poly(g, [[122, 14], [234, 12], [252, 46], [104, 46]]); g.fill();
bristle(g, [[84, 10], [232, 6]], 9, '#8AA8CE', 0.54, 8, 83);
bristle(g, [[118, 26], [238, 18]], 16, '#3B507C', 0.48, 9, 95);
bristle(g, [[16, 32], [92, 22]], 14, '#7E3C4E', 0.34, 7, 103);
g.restore();
});
}
const bezPt2 = (p0, p1, p2, p3, t) => {
const m = 1 - t;
return [
m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]
];
};
CELLS[1] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const pxMid = Math.sin(ph) * 5.0, pxCliffR = Math.sin(ph) * 6.6, pxCliffL = Math.sin(ph) * 4.4;
const pxNear = Math.sin(ph) * 10.2, pxFg = Math.sin(ph) * 14.2;
const lunge = 0.5 - 0.5 * Math.cos(ph) + 0.16 * Math.sin(ph * 2);
const flap = Math.sin(ph - 0.35) + 0.26 * Math.sin(ph * 2 - 0.7);
const gx = 140 + pxCliffL, gy = 188;
const lampAng = Math.sin(ph * 2 - 0.45) * 0.25 + Math.cos(ph) * 0.11;
const handX = gx + 28, handY = gy - 41 + Math.sin(ph * 2) * 2.0;
const lx = handX + Math.sin(lampAng) * 16.5, ly = handY + Math.cos(lampAng) * 16.5;
glCompose(k, 'ss02_post_v7', SILHOUETTE_POST_FRAG, g => {
glLayer(g, 'ss02_dusk_v7', AVANT_BG_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
}, gg => {
const sg = gg.createRadialGradient(190, 120, 16, 250, 110, 340);
sg.addColorStop(0, '#FDE08B'); sg.addColorStop(0.45, '#FAC06E'); sg.addColorStop(0.80, '#F4824E'); sg.addColorStop(1, '#E2443C');
gg.fillStyle = sg; gg.fillRect(0, 0, CW, CH);
}, 2);
const birchBack = makeBirchSprite('ss02_birch_b_v7', 84, 214, 52, 10, 18, 22, '#342240', '#8A4E5A', '#E6C6BC', 15);
const birchFront = makeBirchSprite('ss02_birch_f_v7', 108, 216, 66, 4, 32, 36, '#281F3D', '#7C5D74', '#E0C6C6', 41);
const cliffRSpr = getCliffRSprite();
const cliffLSpr = getCliffLSprite();
g.drawImage(birchBack, 64 + pxMid, -4, 84, 214);
for (let i = 0; i < 7; i++) {
const q = i / 6, fSpr = makeFeatherSprite(i % 3);
const wave = Math.sin(ph - 0.35 - q * 0.72) + 0.25 * Math.sin(ph * 2 - 0.7 - q * 0.95);
const gap = i >= 2 ? 7 : 0;
const fx = mix(42, 212, q) + gap - lunge * (4 + q * 8);
const fy = mix(2, -16, q) + lunge * (4 + q * 7) - wave * (15 - q * 7);
const ang = mix(0.28, 0.36, q) - wave * (0.18 - q * 0.07);
const scY = mix(1.02, 0.48, q), scX = mix(1.08, 0.88, q);
g.save(); g.translate(fx, fy); g.rotate(ang); g.scale(scX, scY);
g.drawImage(fSpr, -39, -4, 78, 162);
g.restore();
}
g.save(); g.translate(0, -flap * 6.8 + lunge * 4.5);
g.fillStyle = '#151633';
poly(g, [
[-18, 28], [156, -10], [238, -18], [218, 14],
[184, 24], [186, 17], [142, 38], [145, 30],
[94, 58], [97, 49], [42, 78], [-18, 96]
]); g.fill();
bristle(g, [[12, 66], [186, 6]], 22, '#4A3F84', 0.36, 10, 44);
g.restore();
g.drawImage(birchFront, -18 + pxNear, -6, 108, 216);
g.drawImage(cliffRSpr, 304 + pxCliffR, 88, 270, 124);
const ankX = 448 + pxCliffR, ankY = 92;
const thighTopX = 456 + pxCliffR * 0.4 - lunge * 7, thighTopY = 14 + lunge * 7;
const hockX = 486 + pxCliffR * 0.5 - lunge * 6, hockY = 48 + lunge * 8;
g.save();
g.beginPath();
g.moveTo(256 - lunge * 15, -36); g.lineTo(554, -36); g.lineTo(554, 62 + lunge * 5);
g.quadraticCurveTo(516, 56 + lunge * 6, hockX + 8, hockY - 4);
g.bezierCurveTo(436, 46 + lunge * 8, 376 - lunge * 10, 38 + lunge * 11, 294 - lunge * 14, 54 + lunge * 15);
g.closePath();
g.fillStyle = '#151633'; g.fill();
g.clip();
const bgChest = g.createLinearGradient(316 - lunge * 14, 12, 466, 50);
bgChest.addColorStop(0, 'rgba(78,66,142,0.58)');
bgChest.addColorStop(0.62, 'rgba(108,84,162,0.54)');
bgChest.addColorStop(1, 'rgba(186,102,84,0.44)');
g.fillStyle = bgChest;
poly(g, dense([
[308 - lunge * 14, 54 + lunge * 15], [382 - lunge * 10, 18 + lunge * 10],
[458 - lunge * 7, 14 + lunge * 7], [472 - lunge * 6, 48 + lunge * 8], [392 - lunge * 10, 40 + lunge * 11]
], 4)); g.fill();
bristle(g, [[322 - lunge * 14, 42 + lunge * 14], [398 - lunge * 10, 24 + lunge * 10], [456 - lunge * 6, 32 + lunge * 7]], 30, '#7A68B8', 0.50, 15, 58);
bristle(g, [[358 - lunge * 12, 38 + lunge * 12], [428 - lunge * 7, 36 + lunge * 9], [458 - lunge * 6, 44 + lunge * 8]], 16, '#E08A62', 0.36, 10, 61);
g.restore();
g.fillStyle = '#13152F';
poly(g, [[thighTopX, thighTopY - 2], [hockX + 16, hockY - 8], [hockX + 13, hockY + 6], [ankX + 13, ankY + 4], [ankX - 12, ankY + 3], [hockX - 11, hockY + 1]]); g.fill();
inkStroke(g, [[thighTopX, thighTopY], [hockX - 10, hockY + 2]], 2.0, 1.6, 0.8, 'rgba(238,168,118,0.72)');
bristle(g, [[hockX - 3, hockY + 4], [ankX - 2, ankY - 2]], 11, '#6C64AE', 0.46, 8, 62);
bristle(g, [[hockX - 8, hockY + 6], [ankX - 8, ankY - 2]], 6, '#D88462', 0.34, 5, 65);
const grip = lunge * 3.0;
const talons = [
[[ankX - 9, ankY], [ankX - 56, ankY + 10], [ankX - 92, ankY + 24], [ankX - 102 + grip * 0.4, ankY + 70], [ankX - 87, ankY + 39], [ankX - 52, ankY + 21], [ankX - 2, ankY + 8]],
[[ankX + 1, ankY + 1], [ankX - 36, ankY + 12], [ankX - 64, ankY + 26], [ankX - 72 + grip * 0.4, ankY + 74], [ankX - 56, ankY + 41], [ankX - 30, ankY + 22], [ankX + 9, ankY + 8]],
[[ankX + 10, ankY + 2], [ankX - 10, ankY + 14], [ankX - 28, ankY + 28], [ankX - 34 + grip * 0.3, ankY + 64], [ankX - 19, ankY + 36], [ankX - 2, ankY + 22], [ankX + 17, ankY + 7]],
[[ankX + 13, ankY], [ankX + 44, ankY - 8], [ankX + 62, ankY + 2], [ankX + 58 - grip * 0.3, ankY + 16], [ankX + 43, ankY + 3], [ankX + 14, ankY + 7]]
];
for (const pts of talons) {
const sm = dense(pts, 3);
const tip = pts[3];
g.fillStyle = 'rgba(8,10,24,0.58)';
g.beginPath(); g.ellipse(tip[0] + 2, tip[1], 4.5, 8, 0.15, 0, TAU); g.fill();
g.fillStyle = '#11132A'; poly(g, sm); g.fill();
inkStroke(g, sm.slice(0, Math.ceil(sm.length * 0.50)), 2.8, 2.2, 0.6, '#6276A2');
}
const hx = 198 - lunge * 15, hy = -4 + lunge * 18, hRot = -lunge * 0.072;
g.save(); g.translate(hx + 82, hy + 46); g.rotate(hRot); g.translate(-82, -46);
g.fillStyle = '#151633';
poly(g, [[8, 60], [9, 14], [22, -46], [262, -46], [226, 36], [156, 48], [104, 54], [58, 66]]); g.fill();
bristle(g, [[20, 38], [42, -18]], 18, '#6656AC', 0.46, 9, 71);
bristle(g, [[112, 28], [178, 30], [224, 24]], 24, '#56489A', 0.38, 11, 79);
for (const [fx, fy, fa, fl, fw, bend] of [
[11, 34, 1.82, 28, 8, 0.08], [14, 16, 1.78, 30, 9, 0.08], [18, -2, 1.74, 32, 10, 0.07]
]) {
featherTuft(g, fx, fy, fa + Math.sin(ph * 2 + fy * 0.05) * 0.025, fl, fw, bend, '#151633');
}
g.save(); g.translate(68, 68); g.rotate(-lunge * 0.058); g.translate(-68, -68);
g.fillStyle = '#2B375D';
g.beginPath(); g.moveTo(56, 70); g.lineTo(114, 52);
g.quadraticCurveTo(54, 92, -2, 138);
g.quadraticCurveTo(24, 102, 56, 70); g.closePath(); g.fill();
bristle(g, [[88, 62], [16, 118]], 8, '#4A5D8C', 0.38, 5, 84);
inkStroke(g, [[106, 55], [48, 96], [-1, 137]], 1.0, 1.8, 0.6, `rgba(255,196,108,${(0.28 + lunge * 0.42).toFixed(3)})`);
g.restore();
g.fillStyle = '#3E517A';
g.beginPath(); g.moveTo(8, 58);
g.lineTo(22, 65); g.lineTo(20, 71); g.lineTo(38, 78); g.lineTo(62, 74);
g.quadraticCurveTo(24, 104, -3, 139);
g.quadraticCurveTo(-8, 94, 8, 58); g.closePath(); g.fill();
g.fillStyle = '#5D76A0';
g.beginPath(); g.moveTo(8, 58); g.lineTo(26, 67);
g.quadraticCurveTo(8, 100, -3, 139);
g.quadraticCurveTo(-8, 94, 8, 58); g.closePath(); g.fill();
bristle(g, [[20, 66], [0, 126]], 10, '#8CA6CE', 0.44, 7, 88);
g.fillStyle = '#11152D'; poly(g, [[11, 76], [20, 71], [7, 94]]); g.fill();
g.strokeStyle = '#10132B'; g.lineWidth = 1.5;
g.beginPath(); g.moveTo(68, 72); g.quadraticCurveTo(24, 104, -3, 139); g.stroke();
g.lineWidth = 0.85;
g.beginPath(); g.moveTo(33, 79); g.lineTo(22, 95); g.moveTo(18, 100); g.lineTo(6, 118); g.stroke();
g.fillStyle = '#3C4C7C';
poly(g, [[38, 76], [78, 63], [134, 30], [120, 47], [130, 45], [104, 59], [114, 58], [62, 76]]); g.fill();
const blink = clamp(1 - Math.pow(Math.max(0, Math.sin(ph * 0.5 - 1.15)), 22) * 0.90, 0.10, 1);
g.save();
g.fillStyle = '#0D0F24';
g.beginPath(); g.moveTo(36, 70);
g.bezierCurveTo(50, 42, 74, 24, 98, 18);
g.bezierCurveTo(99, 48, 74, 77, 36, 70); g.fill();
g.translate(67, 45); g.rotate(-0.66); g.scale(1, blink); g.rotate(0.66); g.translate(-67, -45);
const eg = g.createLinearGradient(38, 68, 95, 22);
eg.addColorStop(0, '#EB3838'); eg.addColorStop(0.55, '#F64642'); eg.addColorStop(1, '#FF564C');
g.fillStyle = eg;
g.beginPath(); g.moveTo(39, 68);
g.bezierCurveTo(52, 43, 74, 26, 95, 21);
g.bezierCurveTo(96, 47, 73, 73, 39, 68); g.fill();
const pxEye = 54.5 - lunge * 1.6 + Math.sin(ph * 2) * 0.9;
g.fillStyle = '#0E1024';
g.beginPath();
g.moveTo(pxEye + 0.5, 48.0);
g.quadraticCurveTo(pxEye + 4.8 - lunge * 0.6, 58.5, pxEye - 0.8, 68.8);
g.quadraticCurveTo(pxEye - 3.8 + lunge * 0.5, 59.0, pxEye + 0.5, 48.0);
g.fill();
g.restore();
g.restore();
g.drawImage(cliffLSpr, -12 + pxCliffL, 182, 268, 46);
softGlow(g, lx - 4, gy + 2, 44, [255, 202, 96], 0.30);
const wind = Math.sin(ph * 2) * 8.0 + Math.cos(ph - 0.4) * 5.0;
for (const [fx, fy, fh] of [[184, 188, 12], [191, 188, 16], [206, 186, 18], [213, 185, 12], [256, 204, 16], [264, 205, 21]]) {
const bx0 = fx + pxCliffL, fsw = Math.sin(ph * 2 + fx * 0.2) * 3.2 + wind * 0.18;
g.strokeStyle = '#2C1E3E'; g.lineWidth = 0.95;
g.beginPath(); g.moveTo(bx0, fy); g.quadraticCurveTo(bx0 + fsw * 0.4, fy - fh * 0.5, bx0 + fsw, fy - fh); g.stroke();
g.fillStyle = '#EC403A'; g.beginPath(); g.arc(bx0 + fsw, fy - fh, 1.9, 0, TAU); g.fill();
if (fh > 15) {
g.beginPath(); g.arc(bx0 + fsw * 0.65 - 2.2, fy - fh * 0.68, 1.4, 0, TAU);
g.arc(bx0 + fsw * 0.75 + 2.2, fy - fh * 0.72, 1.4, 0, TAU); g.fill();
}
}
const glowPulse = 0.88 + 0.12 * Math.sin(ph * 3);
softGlow(g, lx, ly - 3, 66, [255, 204, 96], 0.42 * glowPulse);
softGlow(g, lx, ly - 3, 26, [255, 232, 146], 0.72 * glowPulse);
const w1 = Math.sin(ph * 2 - 0.3) * 7.0 + Math.cos(ph) * 4.0;
const w2 = Math.sin(ph * 2 - 1.05) * 11.2 + Math.cos(ph - 0.6) * 5.6;
const w3 = Math.sin(ph * 2 - 1.75) * 13.5 + Math.cos(ph - 1.1) * 6.6;
g.save(); g.translate(gx, gy);
g.fillStyle = '#78481E';
g.fill(new Path2D(`M -3 -51 C -18 ${(-52 + w1 * 0.32).toFixed(1)}, -34 ${(-45 + w2 * 0.48).toFixed(1)}, -48 ${(-46 + w3 * 0.64).toFixed(1)} L -45 ${(-41 + w3 * 0.64).toFixed(1)} C -32 ${(-40 + w2 * 0.46).toFixed(1)}, -16 ${(-47 + w1 * 0.30).toFixed(1)}, -2 -47 Z`));
g.fillStyle = '#9E622B';
g.fill(new Path2D(`M -3 -52.5 C -21 ${(-56 + w1 * 0.38).toFixed(1)}, -40 ${(-49 + w2 * 0.55).toFixed(1)}, -58 ${(-53 + w3 * 0.72).toFixed(1)} L -54 ${(-46.5 + w3 * 0.72).toFixed(1)} C -37 ${(-43 + w2 * 0.52).toFixed(1)}, -19 ${(-50 + w1 * 0.35).toFixed(1)}, -2 -48.5 Z`));
g.fillStyle = '#333248';
poly(g, [[-6.2, -15], [-2.4, -15], [-4.2, -1], [-8.0, -1]]); g.fill();
poly(g, [[3.4, -15], [7.2, -15], [6.2, -1], [2.4, -1]]); g.fill();
g.fillStyle = '#181A30';
poly(g, [[-8.8, -5.2], [-3.6, -5.2], [-2.2, 0.5], [-9.8, 0.5]]); g.fill();
poly(g, [[2.0, -5.2], [7.0, -5.2], [10.2, -0.5], [9.4, 1.0], [1.8, 1.0]]); g.fill();
const skSway = w1 * 0.24;
const dressP = new Path2D(`M -5 -49 L 6 -49 C 8.8 -35, 13.2 -21, ${(15.2 + skSway).toFixed(1)} -12.5 C 6 -10.6, -6 -11, ${(-14.2 + skSway).toFixed(1)} -13.5 C -10.8 -24, -7.8 -36, -5 -49 Z`);
const dg = g.createLinearGradient(-12, -30, 15, -26);
dg.addColorStop(0, '#2A293F'); dg.addColorStop(0.68, '#3E3B54'); dg.addColorStop(1, '#544F6B');
g.fillStyle = dg; g.fill(dressP);
g.save(); g.clip(dressP);
g.strokeStyle = 'rgba(246,192,94,0.72)'; g.lineWidth = 0.85;
g.beginPath(); g.moveTo(-6, -37.5); g.lineTo(9, -37.2); g.stroke();
const embX = 11.2 + skSway * 0.55, embY = -28.5;
for (let r = 0; r < 5; r++) {
const ra = Math.PI * 0.62 + r * 0.36;
g.beginPath(); g.moveTo(embX, embY); g.lineTo(embX + Math.cos(ra) * 5.2, embY + Math.sin(ra) * 5.2); g.stroke();
}
g.strokeStyle = 'rgba(255,214,122,0.58)';
g.beginPath(); g.moveTo(6.2, -46); g.quadraticCurveTo(10.6, -28, 14.6 + skSway, -12.8); g.stroke();
g.restore();
const relHx = handX - gx, relHy = handY - gy - 4.5;
inkStroke(g, dense([[3.5, -43.5], [14.5, -37.5], [relHx - 1.5, relHy + 0.5]], 4), 5.6, 5.0, 3.5, '#423F5B');
g.fillStyle = '#F7C4A8'; g.beginPath(); g.arc(relHx, relHy, 2.2, 0, TAU); g.fill();
g.save(); g.translate(0, -51); g.rotate(-0.14 - lunge * 0.07); g.translate(0, 51);
g.fillStyle = '#F5BA96'; g.fill(GIRL_FACE);
g.fillStyle = '#E87B70'; g.beginPath(); g.arc(4.2, -54.6, 1.7, 0, TAU); g.fill();
g.fillStyle = '#161830'; g.beginPath(); g.ellipse(4.9, -58.0, 0.85, 1.2, -0.2, 0, TAU); g.fill();
g.fillStyle = '#FFF8E8'; g.beginPath(); g.arc(5.2, -58.4, 0.38, 0, TAU); g.fill();
g.fillStyle = '#181B34'; g.fill(GIRL_HAIR_CAP);
g.fillStyle = '#F5BA96'; g.beginPath(); g.ellipse(-0.6, -55.4, 1.15, 1.7, -0.15, 0, TAU); g.fill();
for (const [hy0, len, lw, phOff] of [
[-65.4, 15, 1.8, 0.0], [-63.6, 20, 2.8, 0.25], [-61.2, 22, 3.2, 0.50],
[-58.8, 21, 3.0, 0.75], [-56.4, 19, 2.6, 1.0], [-54.0, 15, 2.0, 1.25]
]) {
const hw = Math.sin(ph * 2 - 0.5 - phOff) * 3.8;
const hPts = dense([[-5.6, hy0], [-5.6 - len * 0.45, hy0 + 1.0 + hw * 0.45], [-5.6 - len * 0.82, hy0 - 1.1 + hw * 0.85], [-5.6 - len, hy0 + 0.5 + hw]], 4);
inkStroke(g, hPts, lw, lw * 0.66, 0.22, '#181B34');
}
g.strokeStyle = '#181B34'; g.lineWidth = 0.65; g.lineCap = 'round';
for (const [sy0, slen, off] of [[-66.2, 16, 0.2], [-62.0, 24, 0.7], [-57.5, 23, 1.2], [-52.6, 17, 1.7]]) {
const hw = Math.sin(ph * 2 - 0.6 - off) * 4.6;
g.beginPath(); g.moveTo(-6, sy0);
g.bezierCurveTo(-6 - slen * 0.4, sy0 - 2.2 + hw * 0.4, -6 - slen * 0.75, sy0 + 2.0 + hw * 0.8, -6 - slen, sy0 - 0.8 + hw);
g.stroke();
}
g.restore();
const p0 = [-88 + w3 * 0.25, -14 + w3 * 0.80], p1 = [-64, -5.0 + w2 * 0.80], p2 = [-36, -1.5 + w1 * 0.66], p3 = [-8.5, -7.5 + w1 * 0.32];
g.fillStyle = '#7C4516';
g.fill(new Path2D(`M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} C ${(p1[0] + 2).toFixed(1)} ${(p1[1] + 4.8).toFixed(1)}, ${(p2[0] + 2).toFixed(1)} ${(p2[1] + 4.5).toFixed(1)}, ${(p3[0] + 1).toFixed(1)} ${(p3[1] + 2.2).toFixed(1)} L ${p3[0].toFixed(1)} ${p3[1].toFixed(1)} Z`));
const capeP = new Path2D(`M 6 -49 C -16 -45, -48 ${(-32 + w1 * 0.50).toFixed(1)}, ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} C ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}, ${p3[0].toFixed(1)} ${p3[1].toFixed(1)} C -2 -23, 4 -37, 6 -49 Z`);
const cg = g.createLinearGradient(p0[0], p0[1], 6, -49);
cg.addColorStop(0, '#EFA82C'); cg.addColorStop(0.55, '#DC901E'); cg.addColorStop(1, '#BE7216');
g.fillStyle = cg; g.fill(capeP);
g.save(); g.clip(capeP);
g.fillStyle = 'rgba(148,74,12,0.32)';
poly(g, [[4, -48], [mix(p0[0], p1[0], 0.45), mix(p0[1], p1[1], 0.45) + 5], [mix(p1[0], p2[0], 0.3), mix(p1[1], p2[1], 0.3) + 5]]); g.fill();
poly(g, [[5, -47], [mix(p2[0], p3[0], 0.35), mix(p2[1], p3[1], 0.35) + 5], [p3[0] + 2, p3[1] + 2]]); g.fill();
const folkCol = 'rgba(253,222,128,0.86)';
g.strokeStyle = folkCol; g.fillStyle = folkCol; g.lineWidth = 0.85;
g.beginPath();
for (let s = 0; s <= 20; s++) {
const t = s / 20, [bx, by] = bezPt2(p0, p1, p2, p3, t), [bx2, by2] = bezPt2(p0, p1, p2, p3, Math.min(1, t + 0.03));
let tx0 = bx2 - bx, ty0 = by2 - by; const d = Math.hypot(tx0, ty0) || 1;
const px0 = bx + (ty0 / d) * 2.2, py0 = by - (tx0 / d) * 2.2;
s ? g.lineTo(px0, py0) : g.moveTo(px0, py0);
}
g.stroke();
for (let i = 0; i < 11; i++) {
const t = (i + 0.45) / 11.0, [bx, by] = bezPt2(p0, p1, p2, p3, t), [bx2, by2] = bezPt2(p0, p1, p2, p3, Math.min(1, t + 0.035));
let tx0 = bx2 - bx, ty0 = by2 - by; const d = Math.hypot(tx0, ty0) || 1; tx0 /= d; ty0 /= d;
const nx = ty0, ny = -tx0;
const sx0 = bx + nx * 2.4, sy0 = by + ny * 2.4, hgt = 7.5 + (i % 3) * 2.2;
g.beginPath();
g.moveTo(sx0, sy0); g.lineTo(sx0 + nx * hgt, sy0 + ny * hgt);
g.moveTo(sx0 + nx * 2.5, sy0 + ny * 2.5); g.lineTo(sx0 + nx * 4.8 - tx0 * 2.4, sy0 + ny * 4.8 - ty0 * 2.4);
g.moveTo(sx0 + nx * 2.5, sy0 + ny * 2.5); g.lineTo(sx0 + nx * 4.8 + tx0 * 2.4, sy0 + ny * 4.8 + ty0 * 2.4);
g.moveTo(sx0 + nx * 5.4, sy0 + ny * 5.4); g.lineTo(sx0 + nx * 7.4 - tx0 * 1.9, sy0 + ny * 7.4 - ty0 * 1.9);
g.moveTo(sx0 + nx * 5.4, sy0 + ny * 5.4); g.lineTo(sx0 + nx * 7.4 + tx0 * 1.9, sy0 + ny * 7.4 + ty0 * 1.9);
g.stroke();
g.beginPath(); g.arc(sx0 + nx * (hgt + 0.9), sy0 + ny * (hgt + 0.9), 1.05, 0, TAU); g.fill();
}
g.restore();
g.fillStyle = '#EA9F24';
g.beginPath(); g.ellipse(0.5, -49.5, 6.6, 2.7, 0.18, 0, TAU); g.fill();
g.restore();
g.save(); g.translate(handX, handY - 4.5); g.rotate(lampAng);
g.strokeStyle = '#181A32'; g.fillStyle = '#181A32'; g.lineWidth = 1.15;
g.beginPath(); g.arc(0, 3.2, 3.2, 0, TAU); g.stroke();
poly(g, [[-2.0, 6.2], [2.0, 6.2], [7.0, 11.2], [-7.0, 11.2]]); g.fill();
poly(g, [[-6.0, 11.2], [6.0, 11.2], [4.8, 25.8], [-4.8, 25.8]]); g.fill();
poly(g, [[-6.2, 25.8], [6.2, 25.8], [5.2, 27.8], [-5.2, 27.8]]); g.fill();
const lg = g.createRadialGradient(0, 18.5, 0.4, 0, 18.5, 7.8);
lg.addColorStop(0, '#FFFFFF'); lg.addColorStop(0.45, '#FFE888'); lg.addColorStop(1, '#F4982C');
g.fillStyle = lg; poly(g, [[-4.6, 12.2], [4.6, 12.2], [3.6, 24.6], [-3.6, 24.6]]); g.fill();
g.fillStyle = '#FFFDF5';
poly(g, [[0, 13.8], [2.4, 18.5], [0, 23.2], [-2.4, 18.5]]); g.fill();
g.strokeStyle = 'rgba(24,26,50,0.72)'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(-4.4, 12.2); g.lineTo(3.5, 24.6); g.moveTo(4.4, 12.2); g.lineTo(-3.5, 24.6); g.stroke();
g.restore();
for (const [bx, by, rx, ry, rot, col] of [[6, 204, 15, 6.5, -0.5, '#E43E52'], [26, 206, 13, 5.5, -0.2, '#F4684A'], [48, 206, 11, 4.8, 0.3, '#D22E46']]) {
g.save(); g.translate(bx + pxFg, by); g.rotate(rot);
g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.restore();
}
const brSway = Math.sin(ph * 2 - 0.2) * 8.0 + Math.sin(ph) * 4.2;
const stemPts = [[6 + pxFg, 212], [18 + pxFg + brSway * 0.35, 172], [31 + pxFg + brSway * 0.75, 138], [44 + pxFg + brSway, 112]];
inkStroke(g, dense(stemPts, 5), 2.6, 1.8, 0.7, '#161836');
for (const [q, side, ang0, lLen] of [[0.20, -1, -2.22, 24], [0.28, 1, -0.42, 26], [0.42, -1, -2.35, 25], [0.52, 1, -0.36, 24], [0.66, -1, -2.25, 21], [0.75, 1, -0.46, 20], [0.88, -1, -2.12, 17], [1.0, 0, -1.18, 19]]) {
const idx = Math.min(3, Math.floor(q * 3)), fq = q * 3 - idx;
const pA = stemPts[idx], pB = stemPts[Math.min(3, idx + 1)];
const lx0 = mix(pA[0], pB[0], fq), ly0 = mix(pA[1], pB[1], fq);
g.save(); g.translate(lx0, ly0); g.rotate(ang0 + brSway * 0.015 * (side || 1));
g.fillStyle = side > 0 ? '#272C5C' : '#151836';
g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(lLen * 0.48, -5.4, lLen, 0); g.quadraticCurveTo(lLen * 0.48, 5.4, 0, 0); g.fill();
g.restore();
}
for (const [rx, ry, cx, cy, tx, ty, wid, cTop, cBot, phOff] of [
[538, 152, 488, 150, 444, 176, 17, '#FA6442', '#C62834', 0.3],
[542, 192, 478, 178, 412, 208, 22, '#FF7248', '#CE2E38', 0.8],
[512, 212, 458, 196, 404, 214, 16, '#F24C3C', '#B41E30', 1.3]
]) {
const dySw = Math.sin(ph * 2 - phOff) * 5.5;
g.save(); g.translate(pxFg, 0);
g.fillStyle = cTop; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(cx, cy - wid + dySw * 0.5, tx, ty + dySw); g.quadraticCurveTo(cx, cy + dySw * 0.5, rx, ry); g.fill();
g.fillStyle = cBot; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(cx, cy + dySw * 0.5, tx, ty + dySw); g.quadraticCurveTo(cx + 4, cy + wid * 0.85 + dySw * 0.5, rx, ry); g.fill();
g.strokeStyle = '#6E1426'; g.lineWidth = 1.0; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(cx, cy + dySw * 0.5, tx, ty + dySw); g.stroke();
g.restore();
}
for (let i = 0; i < LEAVES.length; i++) {
const L = LEAVES[i], prog = ((u / CYC) * L.spd + L.seed) % 1;
const fx = CW + 36 - prog * (CW + 72);
const fy = L.y0 + prog * 68 + Math.sin(prog * TAU * 1.5 + i) * 14;
if (fy < -16 || fy > CH + 16) continue;
const flip = 0.25 + 0.75 * Math.abs(Math.cos(ph * 2 * L.spd + L.rot));
g.save(); g.translate(fx, fy); g.rotate(L.rot + prog * TAU); g.scale(L.sz, L.sz * flip);
g.fillStyle = L.col; g.fill(LEAF_P);
g.restore();
}
}, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform2f(gl.getUniformLocation(prg, 'u_face'), gx + 3, gy - 57);
gl.uniform2f(gl.getUniformLocation(prg, 'u_lamp'), lx, ly - 3);
}, 3);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
