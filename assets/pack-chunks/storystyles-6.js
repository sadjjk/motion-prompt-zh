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
const GONGBI_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.03+vec2(1.5,2.7);a*=0.5;}return v;}
float flowFbm(vec2 p, vec2 vel, float t0){
float t1=fract(t0+0.5);
float w0=0.5-0.5*cos(t0*6.2831853);
return mix(fbm(p-vel*t1+vec2(17.3,9.1)),fbm(p-vel*t0),w0);
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float t0=fract(u_phase/6.2831853);
vec2 mc=vec2(203.0+sin(u_phase)*4.0,33.5-2.2*cos(u_phase));
float cldField1=flowFbm(p*vec2(0.014,0.058),vec2(7.2,0.0),t0);
float cldField2=flowFbm(p*vec2(0.010,0.044)+vec2(4.7,2.3),vec2(5.5,0.0),t0);
float moonBreath=0.26+0.74*sin(u_phase+0.45);
vec3 col;
if(p.y<92.0){
  // 宋代古绢檀香藕灰雾青夜空（随穿月流云开合产生丰沛清辉流转）
  vec3 skyTop=mix(vec3(0.27,0.34,0.41),vec3(0.47,0.54,0.61),moonBreath);
  vec3 skyBot=mix(vec3(0.39,0.45,0.51),vec3(0.62,0.65,0.69),moonBreath);
  col=mix(skyTop,skyBot,pow(p.y/92.0,0.86));
  float md=length(p-mc);
  col+=vec3(0.95,0.71,0.54)*exp(-md*0.024)*(0.48*moonBreath);
  vec3 mCol=mix(vec3(0.96,0.73,0.56),vec3(0.89,0.62,0.48),clamp((p.y-mc.y+10.8)/21.6,0.0,1.0));
  col=mix(col,mCol,smoothstep(11.2,9.8,md));
  float cMask2=smoothstep(0.28,0.72,cldField2)*exp(-pow((p.y-23.0)/20.0,2.0));
  float cMask1=smoothstep(0.27,0.68,cldField1)*exp(-pow((p.y-42.0)/19.0,2.0));
  vec3 litCloud=mix(vec3(0.58,0.62,0.67),vec3(0.82,0.71,0.64),exp(-md*0.028));
  col=mix(col,litCloud,cMask2*0.68);
  col=mix(col,mix(vec3(0.33,0.40,0.47),vec3(0.65,0.59,0.58),exp(-md*0.032)),cMask1*0.84);
  float mFar=64.0-26.0*smoothstep(220.0,435.0,p.x)-6.0*exp(-pow((p.x-96.0)/75.0,2.0))+(fbm(vec2(p.x*0.022,1.3))-0.5)*8.5;
  if(p.y>mFar) col=mix(col,vec3(0.33,0.41,0.47)*(0.78+0.34*moonBreath),smoothstep(0.0,3.0,p.y-mFar)*0.88);
  float mNear=75.0-25.0*smoothstep(250.0,450.0,p.x)-8.0*exp(-pow((p.x-148.0)/85.0,2.0))+(fbm(vec2(p.x*0.034,3.9))-0.5)*9.0;
  if(p.y>mNear) col=mix(col,vec3(0.27,0.36,0.40)*(0.80+0.30*moonBreath),smoothstep(0.0,2.4,p.y-mNear)*0.94);
  float shoreMist=smoothstep(0.20,0.68,flowFbm(p*vec2(0.013,0.068),vec2(-6.0,0.0),t0))*exp(-pow((p.y-87.0)/11.5,2.0));
  col=mix(col,vec3(0.63,0.68,0.72),shoreMist*0.76);
}else{
  // 深沉静谧花青石青绢本湖面 + 舒展水波行进与暖杏橘金横向碎波月影
  float wt=(p.y-92.0)/116.0;
  vec3 wTop=mix(vec3(0.27,0.36,0.44),vec3(0.47,0.55,0.62),moonBreath);
  vec3 wMid=mix(vec3(0.19,0.27,0.35),vec3(0.34,0.43,0.51),moonBreath);
  col=mix(wTop,wMid,smoothstep(0.0,0.52,wt));
  col=mix(col,mix(vec3(0.15,0.22,0.29),vec3(0.23,0.31,0.39),moonBreath),smoothstep(0.48,1.0,wt));
  float wNoise=flowFbm(p*vec2(0.022,0.15),vec2(3.0,-1.8),t0);
  float swell=0.5+0.5*sin(p.y*0.64-u_phase*2.0+wNoise*5.8+sin(p.x*0.025+u_phase)*2.0);
  float bigSwell=0.5+0.5*sin(p.x*0.018+p.y*0.06-u_phase*2.0);
  float ripple=smoothstep(0.34,0.84,swell)*(0.45+0.55*wNoise);
  col=mix(col,col*0.78,smoothstep(0.64,0.16,swell)*0.50);
  col+=vec3(0.13,0.17,0.22)*(ripple*0.68+bigSwell*0.42)*(1.0-wt*0.28)*0.72;
  float pathShift=195.0+sin(u_phase)*21.0+sin(p.y*0.15-u_phase*2.0)*7.5;
  float moonPath=exp(-pow((p.x-pathShift)/(18.0+wt*26.0),2.0))*(1.0-wt*0.30);
  float pavLight=exp(-pow((p.x-155.0)/26.0,2.0))*exp(-wt*2.3)+exp(-pow((p.x-252.0)/16.0,2.0))*exp(-wt*3.3)*0.65;
  float glt=smoothstep(0.40,0.85,sin(p.y*1.02-u_phase*3.0+wNoise*6.2));
  col+=vec3(0.92,0.67,0.49)*moonPath*(0.22+0.50*glt)*(0.48+0.72*moonBreath);
  col+=vec3(0.89,0.67,0.49)*pavLight*(0.16+0.32*glt);
  // 随风横流青纱水雾潮
  float mist1=smoothstep(0.28,0.74,flowFbm(p*vec2(0.011,0.048),vec2(6.6,0.0),t0))*exp(-wt*2.1);
  float mist2=smoothstep(0.30,0.75,flowFbm(p*vec2(0.009,0.036)+vec2(6.2,3.8),vec2(5.4,0.0),t0))*exp(-pow((wt-0.46)/0.32,2.0));
  col=mix(col,vec3(0.60,0.66,0.72),mist1*0.60+mist2*0.48+exp(-wt*11.0)*0.24);
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const GONGBI_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res, u_face, u_hand, u_lantern, u_moon;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<3;i++){v+=a*n2(p);p=p*2.04+1.7;a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y),lp=uv*vec2(539.0,208.0);
// 焦点保护遮罩：仕女面容云髻步摇与凭栏纤手保持 100% 游丝描锐度
float fk=smoothstep(18.0,38.0,length(lp-u_face));
float hk=smoothstep(12.0,26.0,length(lp-u_hand));
float focus=fk*hk;
vec2 px=1.0/u_res;
vec2 jit=(vec2(n2(lp*1.7),n2(lp*1.7+5.3))-0.5)*0.52*focus;
vec2 bUV=clamp(uv+jit*vec2(1.0/539.0,1.0/208.0),vec2(0.001),vec2(0.999));
vec3 c0=texture(u_tex,bUV).rgb;
vec3 cBlur=(
  texture(u_tex,bUV+vec2(px.x,0.0)*0.95).rgb+
  texture(u_tex,bUV-vec2(px.x,0.0)*0.95).rgb+
  texture(u_tex,bUV+vec2(0.0,px.y)*0.95).rgb+
  texture(u_tex,bUV-vec2(0.0,px.y)*0.95).rgb
)*0.25;
vec3 col=mix(c0,cBlur,0.36*focus);
// 宋画檀香暖藕古绢色调统御（微添檀香藕紫暖意，托起过深死黑但保留花青水色层次）
float lum=dot(col,vec3(0.299,0.587,0.114));
col=mix(col,vec3(0.47,0.47,0.50),0.06);
vec3 shadowLift=vec3(0.14,0.18,0.21)*(1.0-smoothstep(0.0,0.22,lum));
col+=shadowLift*(0.24+0.32*fk);
col*=mix(vec3(1.0),vec3(0.99,0.965,0.945),smoothstep(0.45,0.95,lum)*0.68);
// 宫灯与满月的温润绢本光学柔晕
float ld=length(lp-u_lantern),md=length(lp-u_moon);
col+=vec3(0.96,0.74,0.50)*exp(-ld*0.032)*0.10;
col+=vec3(0.94,0.70,0.52)*exp(-md*0.030)*0.07;
// 双层细密宋代古绢经纬丝缕与熟宣颗粒
float warp=sin(lp.x*3.4)*0.0050+sin(lp.y*3.8)*0.0060;
float patina=(fbm(lp*vec2(0.45,0.95))-0.5)*0.025+(n2(lp*2.6)-0.5)*0.014;
col=clamp(col+warp+patina,0.0,1.0);
fragColor=vec4(col,1.0);
}`;
const FIREFLIES = Array.from({ length: 26 }, (_, i) => [rnd(i, 1), rnd(i, 2), rnd(i, 3) * TAU, 0.72 + rnd(i, 4) * 0.90]);
const SAKURA_PETALS = Array.from({ length: 14 }, (_, i) => [rnd(i, 11), rnd(i, 12), rnd(i, 13) * TAU]);
const WILLOW_STRANDS = [
[5, 76, 88, 26, 0.0, 1], [13, 64, 100, 29, 0.25, 0], [22, 52, 110, 31, 0.5, 1], [31, 42, 114, 33, 0.75, 1],
[41, 32, 110, 31, 1.0, 0], [52, 24, 106, 30, 1.25, 1], [63, 16, 102, 29, 1.5, 1], [75, 9, 98, 28, 1.75, 0],
[87, 4, 94, 27, 2.0, 1], [100, 0, 90, 26, 2.25, 1], [113, 0, 84, 24, 2.5, 0], [126, 0, 76, 22, 2.75, 1],
[139, 0, 66, 20, 3.0, 1], [152, 0, 52, 16, 3.25, 0], [166, 0, 34, 12, 3.5, 1], [180, 0, 16, 7, 3.75, 0],
[254, 0, 44, 15, 4.0, 0], [266, 0, 64, 20, 4.25, 1], [278, 0, 74, 22, 4.5, 1], [290, 0, 70, 21, 4.75, 0],
[302, 0, 64, 19, 5.0, 1], [314, 0, 54, 17, 5.25, 1], [326, 0, 44, 15, 5.5, 0], [338, 0, 34, 12, 5.75, 1],
[350, 0, 26, 10, 6.0, 0], [362, 0, 18, 8, 6.2, 1]
];
const WILLOW_LEAF = new Path2D('M 0 0 C 3.2 -1.05, 6.8 -0.85, 10.2 0 C 6.8 0.85, 3.2 1.05, 0 0 Z');
function drawLotusPost(g, px, py, h0 = 44, sc = 1, warm = 0) {
g.save(); g.translate(px, py); g.scale(sc, sc);
const pg = g.createLinearGradient(-6.2, 0, 6.8, 0);
pg.addColorStop(0, warm ? '#C2B7B1' : '#B5B0AF');
pg.addColorStop(0.48, warm ? '#A89F9D' : '#9B999B');
pg.addColorStop(1, '#7A7D83');
g.fillStyle = pg; g.strokeStyle = 'rgba(84,86,92,0.72)'; g.lineWidth = 0.56;
g.fillRect(-6.0, 0, 12.0, h0); g.strokeRect(-6.0, 0, 12.0, h0);
for (let i = 0; i < 16; i++) {
g.fillStyle = i % 2 ? 'rgba(88,90,96,0.18)' : 'rgba(222,216,210,0.16)';
g.fillRect(-4.8 + rnd(i + px, 1) * 7.6, rnd(i + py, 2) * (h0 - 4), 2.2, 1.6);
}
g.strokeStyle = 'rgba(82,84,90,0.40)'; g.lineWidth = 0.48;
g.strokeRect(-3.6, 3.6, 7.2, h0 - 7.2);
g.strokeStyle = 'rgba(218,212,208,0.35)';
g.beginPath(); g.moveTo(-3.6, 3.6); g.lineTo(-3.6, h0 - 3.6); g.stroke();
g.fillStyle = '#969497'; g.strokeStyle = 'rgba(80,82,88,0.72)'; g.lineWidth = 0.52;
poly(g, [[-7.2, 0.4], [7.2, 0.4], [5.8, -2.0], [-5.8, -2.0]]); g.fill(); g.stroke();
g.fillStyle = '#868589'; g.fillRect(-5.0, -3.8, 10.0, 1.8); g.strokeRect(-5.0, -3.8, 10.0, 1.8);
poly(g, [[-6.5, -3.8], [6.5, -3.8], [5.5, -5.6], [-5.5, -5.6]]);
g.fillStyle = '#ABA6A5'; g.fill(); g.stroke();
const hg = g.createRadialGradient(-2.2, -12.5, 1.2, 0, -11.5, 10.0);
hg.addColorStop(0, warm ? '#D8CCC4' : '#CBC5C1');
hg.addColorStop(0.56, '#A39F9F');
hg.addColorStop(1, '#797C82');
g.fillStyle = hg;
g.beginPath(); g.moveTo(-5.5, -5.6);
g.bezierCurveTo(-9.0, -9.8, -7.2, -16.2, 0, -19.6);
g.bezierCurveTo(7.2, -16.2, 9.0, -9.8, 5.5, -5.6); g.closePath(); g.fill(); g.stroke();
for (const ox of [-3.2, -1.3, 1.3, 3.2]) {
g.strokeStyle = 'rgba(76,78,84,0.48)'; g.lineWidth = 0.46;
g.beginPath(); g.moveTo(ox * 0.72, -5.7); g.quadraticCurveTo(ox * 1.48, -12.2, 0, -18.8); g.stroke();
g.strokeStyle = 'rgba(226,220,214,0.34)'; g.lineWidth = 0.36;
g.beginPath(); g.moveTo(ox * 0.72 - 0.35, -5.9); g.quadraticCurveTo(ox * 1.48 - 0.35, -12.2, -0.2, -18.6); g.stroke();
}
g.restore();
}
function gongbiLotus(g, x, y, sc, mode = 'open') {
g.save(); g.translate(x, y); g.scale(sc, sc);
g.strokeStyle = '#344741'; g.lineWidth = 1.35;
g.beginPath(); g.moveTo(0, 1); g.quadraticCurveTo(-1.2, 14, -0.5, 30); g.stroke();
const layers = mode === 'open'
? [[-1.14, 14.2, 5.8], [1.14, 14.2, 5.8], [-0.80, 16.8, 6.4], [0.80, 16.8, 6.4], [-0.46, 18.4, 6.4], [0.46, 18.4, 6.4], [-0.18, 19.6, 6.2], [0.18, 19.6, 6.2], [0, 20.4, 6.5]]
: mode === 'half'
? [[-0.58, 14.6, 5.3], [0.58, 14.6, 5.3], [-0.26, 17.0, 5.6], [0.26, 17.0, 5.6], [0, 18.2, 5.8]]
: [[-0.22, 14.4, 4.6], [0.22, 14.4, 4.6], [0, 16.8, 5.2]];
for (const [ang, r0, w0] of layers) {
g.save(); g.rotate(ang);
const pg = g.createLinearGradient(0, -r0, 0, 2);
pg.addColorStop(0, '#C5868D'); pg.addColorStop(0.46, '#DCb2B5'); pg.addColorStop(1, '#EBE1DA');
g.fillStyle = pg; g.strokeStyle = 'rgba(128,88,94,0.52)'; g.lineWidth = 0.38;
g.beginPath(); g.moveTo(0, 1.6);
g.bezierCurveTo(-w0, -r0 * 0.30, -w0 * 0.74, -r0 * 0.84, 0, -r0);
g.bezierCurveTo(w0 * 0.74, -r0 * 0.84, w0, -r0 * 0.30, 0, 1.6);
g.fill(); g.stroke();
g.strokeStyle = 'rgba(168,116,122,0.24)'; g.lineWidth = 0.28;
g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r0 * 0.86); g.stroke();
g.restore();
}
if (mode === 'open') {
g.fillStyle = '#CEAB6E'; g.beginPath(); g.ellipse(0, -5.8, 3.6, 1.6, 0, 0, TAU); g.fill();
g.fillStyle = '#EBD296';
for (let s = -2.6; s <= 2.6; s += 1.3) { g.beginPath(); g.arc(s, -5.8 + Math.abs(s) * 0.15, 0.42, 0, TAU); g.fill(); }
}
g.restore();
}
function gongbiPad(g, cx, cy, rx, ry, seed, tone = 0) {
const gPad = g.createRadialGradient(cx - rx * 0.18, cy - ry * 0.18, 2, cx, cy, rx * 1.05);
if (tone === 0) { gPad.addColorStop(0, '#445B51'); gPad.addColorStop(0.65, '#354941'); gPad.addColorStop(1, '#293B35'); }
else if (tone === 1) { gPad.addColorStop(0, '#51695D'); gPad.addColorStop(0.65, '#3E544A'); gPad.addColorStop(1, '#31443C'); }
else { gPad.addColorStop(0, '#3B5047'); gPad.addColorStop(0.65, '#2D3F38'); gPad.addColorStop(1, '#23332E'); }
g.fillStyle = gPad; g.strokeStyle = 'rgba(34,48,43,0.62)'; g.lineWidth = 0.52;
const pts = [];
for (let i = 0; i <= 56; i++) {
const a = (i / 56) * TAU;
const notch = Math.exp(-Math.pow((a - 1.25) * 3.8, 2)) * 0.19;
const wv = (1 - notch) + 0.082 * Math.sin(a * 7 + seed) + 0.044 * Math.cos(a * 13 - seed * 1.3);
pts.push([cx + Math.cos(a) * rx * wv, cy + Math.sin(a) * ry * wv]);
}
poly(g, pts); g.fill(); g.stroke();
g.strokeStyle = 'rgba(138,166,152,0.16)'; g.lineWidth = 0.36;
for (let k0 = 0; k0 < 14; k0++) {
const a = (k0 / 14) * TAU + seed * 0.2;
g.beginPath(); g.moveTo(cx, cy + 0.8);
g.quadraticCurveTo(cx + Math.cos(a + 0.08) * rx * 0.45, cy + Math.sin(a + 0.08) * ry * 0.45, cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88);
g.stroke();
}
g.fillStyle = 'rgba(146,172,156,0.38)'; g.beginPath(); g.ellipse(cx, cy + 0.8, 1.8, 1.0, 0, 0, TAU); g.fill();
for (const [aStart, aSpan, depth] of [[-0.65 + (seed % 2) * 0.3, 1.55, 0.78], [2.15 + (seed % 3) * 0.2, 1.15, 0.84]]) {
g.fillStyle = 'rgba(104,130,118,0.58)'; g.strokeStyle = 'rgba(56,76,68,0.48)'; g.lineWidth = 0.42;
g.beginPath();
for (let i = 0; i <= 18; i++) {
const a = aStart + (i / 18) * aSpan;
const wv = 1 + 0.082 * Math.sin(a * 7 + seed) + 0.044 * Math.cos(a * 13 - seed * 1.3);
const px = cx + Math.cos(a) * rx * wv, py = cy + Math.sin(a) * ry * wv;
i ? g.lineTo(px, py) : g.moveTo(px, py);
}
for (let i = 18; i >= 0; i--) {
const a = aStart + (i / 18) * aSpan;
const fold = mix(depth, 0.96, Math.pow(Math.abs(i / 9 - 1), 1.4));
g.lineTo(cx + Math.cos(a) * rx * fold, cy + Math.sin(a) * ry * fold);
}
g.closePath(); g.fill(); g.stroke();
}
}
function drawSongPavilion(g, px, py, pw, sc, hasWing = false) {
g.save(); g.translate(px, py); g.scale(sc, sc);
softGlow(g, 0, 6, pw * 0.82, [242, 192, 144], 0.30);
if (hasWing) {
g.fillStyle = '#9D938D'; g.fillRect(pw * 0.40, 5.5, pw * 0.56, 8.5);
for (let wx = pw * 0.45; wx < pw * 0.90; wx += 5.5) {
g.fillStyle = 'rgba(238,196,154,0.52)'; g.fillRect(wx, 7.2, 3.2, 4.8);
}
g.fillStyle = '#3B4A56';
poly(g, [[pw * 0.36, 5.8], [pw * 0.44, 1.8], [pw * 0.94, 1.8], [pw * 1.04, 5.8]]); g.fill();
}
g.fillStyle = '#A89D94'; g.fillRect(-pw * 0.44, 1.5, pw * 0.88, 13.5);
for (let wx = -pw * 0.38; wx <= pw * 0.32; wx += 6.2) {
softGlow(g, wx + 2.1, 8.2, 5.0, [248, 204, 152], 0.48);
g.fillStyle = 'rgba(246,208,162,0.76)'; g.fillRect(wx, 3.8, 4.2, 8.4);
g.strokeStyle = 'rgba(92,78,74,0.48)'; g.lineWidth = 0.35;
g.strokeRect(wx, 3.8, 4.2, 8.4);
g.beginPath(); g.moveTo(wx + 2.1, 3.8); g.lineTo(wx + 2.1, 12.2);
g.moveTo(wx, 7.6); g.lineTo(wx + 4.2, 7.6); g.stroke();
}
const drawEave = (yBase, wTop, wBot, hEave, lift) => {
const rg = g.createLinearGradient(0, yBase - hEave, 0, yBase + 1.5);
rg.addColorStop(0, '#475764'); rg.addColorStop(1, '#33424E');
g.fillStyle = rg; g.strokeStyle = 'rgba(40,52,62,0.72)'; g.lineWidth = 0.48;
g.beginPath();
g.moveTo(-wBot, yBase - lift);
g.quadraticCurveTo(-wTop * 1.06, yBase - hEave * 0.35, -wTop, yBase - hEave);
g.lineTo(wTop, yBase - hEave);
g.quadraticCurveTo(wTop * 1.06, yBase - hEave * 0.35, wBot, yBase - lift);
g.quadraticCurveTo(wBot * 0.72, yBase + 1.5, wBot * 0.46, yBase + 1.4);
g.lineTo(-wBot * 0.46, yBase + 1.4);
g.quadraticCurveTo(-wBot * 0.72, yBase + 1.5, -wBot, yBase - lift);
g.closePath(); g.fill(); g.stroke();
g.strokeStyle = 'rgba(138,156,168,0.22)'; g.lineWidth = 0.35;
for (let u0 = -0.86; u0 <= 0.86; u0 += 0.14) {
g.beginPath(); g.moveTo(u0 * wTop, yBase - hEave + 0.5); g.lineTo(u0 * wBot * 0.94, yBase + 0.8); g.stroke();
}
};
drawEave(1.6, pw * 0.45, pw * 0.70, 6.2, 2.4);
g.fillStyle = '#535B63'; g.fillRect(-pw * 0.34, -7.8, pw * 0.68, 3.6);
for (let wx = -pw * 0.28; wx <= pw * 0.24; wx += 5.4) {
g.fillStyle = 'rgba(242,202,158,0.58)'; g.fillRect(wx, -7.2, 3.2, 2.4);
}
drawEave(-7.4, pw * 0.22, pw * 0.50, 7.2, 2.6);
g.strokeStyle = '#5A6B78'; g.lineWidth = 0.75;
g.beginPath(); g.moveTo(-pw * 0.23, -14.6); g.lineTo(pw * 0.23, -14.6); g.stroke();
g.fillStyle = '#435360';
poly(g, [[-pw * 0.23, -14.4], [-pw * 0.26, -16.8], [-pw * 0.20, -15.2]]); g.fill();
poly(g, [[pw * 0.23, -14.4], [pw * 0.26, -16.8], [pw * 0.20, -15.2]]); g.fill();
g.restore();
}
const LADY_FACE = new Path2D(
'M -4.5 -17.8 C -9.0 -17.2, -11.0 -13.6, -11.1 -9.8 ' +
'C -11.2 -7.6, -11.4 -5.2, -10.9 -3.0 ' +
'C -10.3 -0.6, -8.8 2.2, -6.4 3.4 ' +
'C -4.2 4.3, -1.0 2.6, 1.6 -0.8 ' +
'C 3.8 -4.4, 3.8 -14.0, -4.5 -17.8 Z'
);
const LADY_CHIN = new Path2D(
'M -11.0 -11.4 C -11.2 -8.2, -11.4 -5.2, -10.9 -3.0 ' +
'C -10.3 -0.6, -8.8 2.2, -6.4 3.4 ' +
'C -4.2 4.3, -1.2 2.6, 1.3 -0.4'
);
CELLS[7] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const breath = Math.sin(ph) * 1.4, bodySw = Math.sin(ph - 0.4) * 2.6;
const lx0 = 376 + bodySw, ly0 = 83 + breath;
const lAng = Math.sin(ph + 0.4) * 0.24;
const lanX = 464 + Math.sin(lAng) * 31, lanY = 24 + Math.cos(lAng) * 31;
const moonX = 203 + Math.sin(ph) * 3.2, moonY = 33.5 - Math.cos(ph) * 2.0;
glCompose(k, 'ss08_post_v13', GONGBI_POST_FRAG, st => {
glLayer(st, 'ss08_gongbi_v13', GONGBI_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
}, g => {
const sg = g.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#586674'); sg.addColorStop(0.44, '#77828C'); sg.addColorStop(1, '#273644');
g.fillStyle = sg; g.fillRect(0, 0, CW, CH);
}, 2);
const backStage = bake('ss08_back_v11', g => {
for (let i = 0; i < 64; i++) {
const tx = 4 + i * 8.2, baseH = 77 - (tx > 255 ? (tx - 255) * 0.12 : 0) + Math.sin(i * 0.85) * 5.2;
gouache(g, tx, baseH, 8 + rnd(i, 1) * 7, 5.5 + rnd(i, 2) * 4.5, (rnd(i, 3) - 0.5) * 0.4, i % 2 ? 'rgba(58,73,76,0.70)' : 'rgba(70,85,89,0.56)', i + 10, 0.25);
}
drawSongPavilion(g, 155, 64, 62, 1.0, true);
drawSongPavilion(g, 252, 53, 42, 0.82, false);
for (let pass = 0; pass < 2; pass++) {
for (let i = 0; i < 84; i++) {
const tx = 2 + i * 6.4 + pass * 3.1;
const isFrontOfPav = (tx > 134 && tx < 182) || (tx > 240 && tx < 266);
const baseH = (isFrontOfPav ? 79.8 : 74.2) - (tx > 265 ? (tx - 265) * 0.098 : 0) + Math.sin(i * 1.35 + pass) * 5.0;
const rx = 5.8 + rnd(i, pass + 4) * 6.6, ry = 4.4 + rnd(i, pass + 6) * 4.8;
const col = pass === 0
? (i % 3 === 0 ? 'rgba(48,64,63,0.86)' : 'rgba(57,74,72,0.80)')
: (i % 2 ? 'rgba(68,85,83,0.58)' : 'rgba(43,58,57,0.66)');
gouache(g, tx, baseH + pass * 2.2, rx, ry, (rnd(i, 8) - 0.5) * 0.5, col, i + pass * 130, 0.26);
}
}
for (const [sx, sy, spreadX, spreadY, cnt] of [[54, 78, 28, 12, 46], [208, 83, 16, 7, 16], [282, 74, 34, 14, 58], [322, 78, 18, 9, 20]]) {
g.strokeStyle = 'rgba(56,48,52,0.52)'; g.lineWidth = 0.62;
g.beginPath();
g.moveTo(sx, sy + 9); g.quadraticCurveTo(sx - 4, sy + 3, sx - 8, sy - 2);
g.moveTo(sx, sy + 6); g.quadraticCurveTo(sx + 5, sy + 2, sx + 9, sy - 3);
g.stroke();
for (let i = 0; i < cnt; i++) {
const px = sx + (rnd(i + sx, 1) - 0.5) * spreadX;
const py = sy - 3.5 + (rnd(i + sy, 2) - 0.5) * spreadY;
const r = 0.85 + rnd(i + sx, 3) * 1.55;
const c = i % 3 === 0 ? 'rgba(206,172,178,0.56)' : i % 2 ? 'rgba(182,146,154,0.54)' : 'rgba(150,120,128,0.46)';
gouache(g, px, py, r * 1.28, r * 0.90, rnd(i, 5) * 3, c, i + sx * 3, 0.24);
}
}
const mg = g.createLinearGradient(0, 76, 0, 94);
mg.addColorStop(0, 'rgba(148,162,172,0)');
mg.addColorStop(0.58, 'rgba(148,162,172,0.34)');
mg.addColorStop(1, 'rgba(124,142,154,0.10)');
g.fillStyle = mg; g.fillRect(0, 76, CW, 18);
for (let i = 0; i < 20; i++) {
const hx = 432 + (i % 6) * 18.5, hy = 78 + Math.floor(i / 6) * 11.5;
gouache(g, hx, hy, 14.5, 8.8, 0.18, i % 2 ? '#344942' : '#435A51', i + 220, 0.20);
}
drawLotusPost(g, 486, 108, 28, 0.86, 1);
drawLotusPost(g, 518, 103, 26, 0.80, 1);
const eaveG = g.createLinearGradient(372, 0, 539, 28);
eaveG.addColorStop(0, '#41515E'); eaveG.addColorStop(0.55, '#34434E'); eaveG.addColorStop(1, '#2B3843');
g.fillStyle = eaveG; g.strokeStyle = 'rgba(38,48,58,0.78)'; g.lineWidth = 0.62;
g.beginPath();
g.moveTo(380, 0);
g.quadraticCurveTo(372, 2.8, 368, 1.2);
g.quadraticCurveTo(394, 14.0, 454, 21.8);
g.quadraticCurveTo(498, 26.5, 539, 28.8);
g.lineTo(539, 0); g.closePath(); g.fill(); g.stroke();
g.strokeStyle = 'rgba(130,148,160,0.26)'; g.lineWidth = 0.52;
for (let rx = 390; rx < 538; rx += 6.2) {
const ey = 7.8 + (rx - 390) * 0.140;
g.beginPath(); g.moveTo(rx + 5, 0); g.lineTo(rx - 3, ey); g.stroke();
g.fillStyle = 'rgba(132,148,160,0.38)';
g.beginPath(); g.arc(rx - 3, ey + 0.4, 1.05, 0, TAU); g.fill();
}
g.fillStyle = '#473B3E'; g.strokeStyle = 'rgba(46,36,38,0.76)'; g.lineWidth = 0.58;
g.fillRect(498, 23.8, 8.8, 92); g.strokeRect(498, 23.8, 8.8, 92);
g.fillRect(434, 19.8, 105, 5.0); g.strokeRect(434, 19.8, 105, 5.0);
g.strokeStyle = 'rgba(84,68,70,0.78)'; g.lineWidth = 0.72;
g.strokeRect(439, 24.8, 59, 13.5); g.strokeRect(506.8, 24.8, 31, 13.5);
for (let gx = 442.5; gx < 496; gx += 7.6) {
g.strokeRect(gx, 27.0, 5.0, 9.0);
g.beginPath(); g.moveTo(gx - 2.2, 31.5); g.lineTo(gx + 7.2, 31.5); g.stroke();
}
for (let gx = 510; gx < 536; gx += 7.6) {
g.strokeRect(gx, 27.0, 5.0, 9.0);
g.beginPath(); g.moveTo(gx - 2.0, 31.5); g.lineTo(gx + 7.0, 31.5); g.stroke();
}
for (const [qx, dir] of [[498, -1], [506.8, 1]]) {
g.strokeRect(qx, 38.3, dir * 16.5, 10.0);
g.strokeRect(qx, 41.2, dir * 11.5, 11.0);
g.strokeRect(qx, 38.3, dir * 7.5, 19.5);
}
g.fillStyle = '#39423F';
poly(g, dense([[0, 106], [15, 83], [27, 60], [46, 40], [75, 24], [104, 0], [72, 0], [47, 16], [22, 31], [8, 55], [0, 70]], 4)); g.fill();
poly(g, dense([[44, 37], [72, 26], [110, 11], [140, 0], [120, 0], [78, 17], [48, 28]], 4)); g.fill();
poly(g, [[18, 66], [34, 58], [52, 62], [32, 66]]); g.fill();
bristle(g, [[2, 98], [19, 71], [40, 37], [82, 10]], 11.5, '#646F69', 0.56, 13, 41);
bristle(g, [[5, 102], [24, 67], [50, 35], [92, 6]], 5.8, '#28312E', 0.60, 10, 47);
bristle(g, [[50, 34], [90, 16], [130, 1]], 5.2, '#66726B', 0.48, 8, 53);
bristle(g, [[0, 78], [15, 53], [37, 26]], 4.2, '#76827B', 0.36, 6, 59);
});
st.drawImage(backStage, 0, 0, CW, CH);
for (const [cx0, cy0, rx0, ry0, sc, phOff] of [[166, 109, 92, 9.0, 0.84, 0], [118, 100, 62, 5.2, 0.48, 0.88]]) {
const t = ph + phOff;
const ex = cx0 + Math.cos(t) * rx0, ey = cy0 + Math.sin(t * 2) * ry0;
const egDir = -Math.sin(t) >= 0 ? 1 : -1;
const eFlap = Math.sin(ph * 4 + phOff * 2) * 10.5;
st.save(); st.translate(ex, ey + 9.5 * sc); st.scale(egDir * sc * 0.9, sc * 0.30);
st.fillStyle = 'rgba(210,220,228,0.18)';
st.beginPath(); st.ellipse(0, 0, 15, 4.5 + Math.abs(eFlap) * 0.35, 0, 0, TAU); st.fill();
st.restore();
st.save(); st.translate(ex, ey); st.scale(egDir * sc, sc); st.rotate(-0.04 + Math.cos(t * 2) * 0.05);
st.strokeStyle = 'rgba(82,98,108,0.70)'; st.fillStyle = '#D8E0E6'; st.lineWidth = 0.48;
st.beginPath(); st.moveTo(-2, -1); st.quadraticCurveTo(-8, -11 + eFlap * 0.7, -18, -14 + eFlap); st.quadraticCurveTo(-11, -3 + eFlap * 0.3, -4, 1); st.fill(); st.stroke();
poly(st, dense([[-14, 1.8], [-4, -1.6], [6, -1.1], [14, -4.8], [18, -4.2], [14, -1.4], [5, 2.1], [-7, 2.3]], 4));
st.fillStyle = '#EAEFF2'; st.fill(); st.stroke();
st.beginPath(); st.moveTo(-13, 1.6); st.lineTo(-24, 3.2); st.stroke();
st.strokeStyle = '#CCA060'; st.lineWidth = 0.76; st.beginPath(); st.moveTo(18, -4.3); st.lineTo(23.0, -3.9); st.stroke();
st.fillStyle = '#F2F5F7'; st.strokeStyle = 'rgba(82,98,108,0.70)'; st.lineWidth = 0.48;
st.beginPath(); st.moveTo(-1, 0); st.quadraticCurveTo(3, -13 - eFlap * 0.8, -10, -19 - eFlap); st.quadraticCurveTo(-11, -5 - eFlap * 0.35, -5, 1.5); st.fill(); st.stroke();
st.restore();
}
softGlow(st, lanX, lanY, 54, [246, 198, 140], 0.48 + 0.16 * Math.sin(ph * 2 + 0.6));
st.save(); st.translate(464, 23.8); st.rotate(-lAng);
st.strokeStyle = '#46383A'; st.lineWidth = 0.85;
st.beginPath(); st.moveTo(0, 0); st.lineTo(0, 11.2); st.stroke();
const lg = st.createRadialGradient(0, 28.5, 2.5, 0, 28.5, 17.5);
lg.addColorStop(0, '#FFF2D6'); lg.addColorStop(0.56, '#EFC498'); lg.addColorStop(1, '#D49A70');
st.fillStyle = lg; st.strokeStyle = 'rgba(102,76,66,0.68)'; st.lineWidth = 0.56;
st.beginPath(); st.ellipse(0, 28.5, 13.2, 17.0, 0, 0, TAU); st.fill(); st.stroke();
st.strokeStyle = 'rgba(136,96,76,0.32)'; st.lineWidth = 0.42;
st.beginPath(); st.ellipse(0, 28.5, 6.5, 16.7, 0, 0, TAU);
st.moveTo(-6.2, 36); st.quadraticCurveTo(-0.5, 27, 7.0, 20);
st.moveTo(0.8, 27.5); st.lineTo(5.8, 29.5); st.moveTo(1.2, 27.2); st.lineTo(4.6, 24.0);
st.moveTo(-1.8, 30.8); st.lineTo(-6.8, 28.2); st.moveTo(-1.5, 31.0); st.lineTo(-5.2, 33.5); st.stroke();
st.fillStyle = '#443638'; st.fillRect(-6.8, 10.6, 13.6, 2.4); st.fillRect(-6.0, 44.4, 12.0, 2.4);
const tSw = Math.sin(ph - 0.35) * 7.4 + Math.sin(ph * 2 - 0.7) * 2.4;
st.strokeStyle = '#A64844'; st.lineWidth = 1.3;
st.beginPath(); st.moveTo(0, 46.8); st.quadraticCurveTo(tSw * 0.45, 57, tSw, 68); st.stroke();
st.fillStyle = '#D69A5E'; st.beginPath(); st.arc(0, 48.2, 1.3, 0, TAU); st.fill();
st.restore();
const hemW = Math.sin(ph - 0.8) * 12.0 + Math.sin(ph * 2 - 1.2) * 4.2;
const slvSw = Math.sin(ph - 0.5) * 7.2 + Math.sin(ph * 2 - 0.9) * 2.4;
{
const farSlvG = st.createLinearGradient(lx0 + 4, ly0 - 9, lx0 + 42, ly0 + 30);
farSlvG.addColorStop(0, '#E8CEB4'); farSlvG.addColorStop(1, '#CFC9C4');
st.fillStyle = farSlvG; st.strokeStyle = 'rgba(124,116,114,0.52)'; st.lineWidth = 0.42;
const farSlv = new Path2D(`M ${lx0 + 4} ${ly0 - 9} C ${lx0 + 18} ${ly0 - 4}, ${lx0 + 30} ${ly0 + 3}, ${lx0 + 42} ${ly0 + 11} L ${lx0 + 38} ${ly0 + 34} C ${lx0 + 25} ${ly0 + 35}, ${lx0 + 14} ${ly0 + 23}, ${lx0 + 2} ${ly0 + 8} Z`);
st.fill(farSlv); st.stroke(farSlv);
const skG = st.createLinearGradient(lx0 + 12, ly0 + 6, lx0 - 138, ly0 + 124);
skG.addColorStop(0, '#EFE2D3'); skG.addColorStop(0.45, '#E2D7CE'); skG.addColorStop(1, '#ADAFC0');
const skirtP = new Path2D(`M ${lx0 - 11.5} ${ly0 + 6} C ${lx0 - 20} ${ly0 + 38}, ${lx0 - 66} ${ly0 + 78 + hemW * 0.42}, ${lx0 - 152} ${ly0 + 122 + hemW * 0.72} L ${lx0 + 24} ${ly0 + 126} C ${lx0 + 22} ${ly0 + 84}, ${lx0 + 19} ${ly0 + 42}, ${lx0 + 14.5} ${ly0 + 6} Z`);
st.fillStyle = skG; st.fill(skirtP);
st.save(); st.clip(skirtP);
st.fillStyle = 'rgba(148,166,158,0.52)';
st.fill(new Path2D(`M ${lx0 + 3} ${ly0 + 8} C ${lx0 - 2} ${ly0 + 48}, ${lx0 - 12} ${ly0 + 88}, ${lx0 - 24} ${ly0 + 126} L ${lx0 - 4} ${ly0 + 126} C ${lx0 + 6} ${ly0 + 86}, ${lx0 + 13} ${ly0 + 46}, ${lx0 + 12} ${ly0 + 8} Z`));
for (const [xTop, xBot, wBot, col] of [
[-7, -124, 28, 'rgba(162,154,154,0.34)'],
[-2, -78, 22, 'rgba(154,148,150,0.30)'],
[6, -42, 16, 'rgba(146,152,158,0.28)']
]) {
st.fillStyle = col;
st.fill(new Path2D(`M ${lx0 + xTop} ${ly0 + 16} C ${lx0 + xTop - 16} ${ly0 + 54}, ${lx0 + xBot * 0.6} ${ly0 + 90 + hemW * 0.4}, ${lx0 + xBot} ${ly0 + 124 + hemW * 0.6} L ${lx0 + xBot + wBot} ${ly0 + 124 + hemW * 0.5} C ${lx0 + (xBot + wBot) * 0.55} ${ly0 + 88}, ${lx0 + xTop - 6} ${ly0 + 50}, ${lx0 + xTop + 4} ${ly0 + 16} Z`));
}
st.restore();
st.strokeStyle = 'rgba(126,118,120,0.52)'; st.lineWidth = 0.42; st.stroke(skirtP);
for (const f of [0.12, 0.28, 0.46, 0.64, 0.80, 0.92]) {
st.beginPath(); st.moveTo(lx0 - 9 + f * 20, ly0 + 12);
st.bezierCurveTo(lx0 - 24 + f * 24, ly0 + 50, lx0 - 72 + f * 62, ly0 + 90 + hemW * (1 - f) * 0.45, lx0 - 134 + f * 116, ly0 + 122 + hemW * (1 - f) * 0.7);
st.stroke();
}
const topG = st.createLinearGradient(lx0 - 13, ly0 - 16, lx0 + 16, ly0 + 14);
topG.addColorStop(0, '#E9CFB3'); topG.addColorStop(1, '#D7BA9C');
const bodice = new Path2D(`M ${lx0 - 11} ${ly0 - 11} C ${lx0 - 4} ${ly0 - 18.5}, ${lx0 + 8} ${ly0 - 17.5}, ${lx0 + 14.5} ${ly0 - 8} L ${lx0 + 15.5} ${ly0 + 11} L ${lx0 - 12} ${ly0 + 10} Z`);
st.fillStyle = topG; st.strokeStyle = 'rgba(130,116,108,0.52)'; st.lineWidth = 0.42; st.fill(bodice); st.stroke(bodice);
st.fillStyle = '#F3ECE4';
poly(st, [[lx0 - 6.5, ly0 - 16.5], [lx0 + 3.5, ly0 - 17.8], [lx0 - 2.2, ly0 + 2.5], [lx0 - 9.8, ly0 + 0.5]]); st.fill(); st.stroke();
st.fillStyle = '#A7B5AE'; st.fillRect(lx0 - 11.8, ly0 + 1.5, 24.5, 5.8); st.strokeRect(lx0 - 11.8, ly0 + 1.5, 24.5, 5.8);
const slvG = st.createLinearGradient(lx0 - 4, ly0 - 10, lx0 + 32, ly0 + 76);
slvG.addColorStop(0, '#EAD0B4'); slvG.addColorStop(0.32, '#EAE0D5'); slvG.addColorStop(1, '#BFB8B6');
const nearSlv = new Path2D(`M ${lx0 - 1} ${ly0 - 10.5} C ${lx0 + 13} ${ly0 - 5}, ${lx0 + 26} ${ly0 + 3}, ${lx0 + 37} ${ly0 + 11} L ${lx0 + 33 + slvSw * 0.35} ${ly0 + 72} L ${lx0 - 8 + slvSw * 0.65} ${ly0 + 82} C ${lx0 - 10 + slvSw * 0.3} ${ly0 + 46}, ${lx0 - 8} ${ly0 + 10}, ${lx0 - 1} ${ly0 - 10.5} Z`);
st.fillStyle = slvG; st.fill(nearSlv);
const shG = st.createLinearGradient(lx0, ly0 - 10, lx0 + 14, ly0 + 18);
shG.addColorStop(0, 'rgba(228,196,162,0.72)'); shG.addColorStop(1, 'rgba(228,196,162,0)');
st.fillStyle = shG; st.fill(nearSlv);
st.strokeStyle = 'rgba(182,142,108,0.36)'; st.lineWidth = 0.38;
st.beginPath(); st.arc(lx0 + 5.5, ly0 - 1.5, 3.4, 0, TAU); st.arc(lx0 + 11.5, ly0 + 4.5, 2.6, 0, TAU); st.stroke();
st.strokeStyle = 'rgba(122,118,120,0.52)'; st.lineWidth = 0.44; st.stroke(nearSlv);
st.beginPath();
st.moveTo(lx0 + 6, ly0 + 8); st.quadraticCurveTo(lx0 + 8 + slvSw * 0.5, ly0 + 38, lx0 + 10 + slvSw * 0.75, ly0 + 74);
st.moveTo(lx0 + 15, ly0 + 11); st.quadraticCurveTo(lx0 + 17 + slvSw * 0.45, ly0 + 40, lx0 + 20 + slvSw * 0.68, ly0 + 70);
st.moveTo(lx0 + 24, ly0 + 13); st.quadraticCurveTo(lx0 + 26 + slvSw * 0.35, ly0 + 38, lx0 + 27 + slvSw * 0.55, ly0 + 66);
st.stroke();
}
const frontBridge = bake('ss08_front_bridge_v13', g => {
const bgB = g.createLinearGradient(215, 158, 525, 208);
bgB.addColorStop(0, '#ABA5A5'); bgB.addColorStop(0.55, '#939095'); bgB.addColorStop(1, '#767982');
const bridgeShape = ctx => {
ctx.beginPath(); ctx.moveTo(212, 208);
ctx.bezierCurveTo(306, 184, 404, 152, 539, 136);
ctx.lineTo(539, 208); ctx.closePath();
};
g.fillStyle = bgB; bridgeShape(g); g.fill();
g.save(); bridgeShape(g); g.clip();
softGlow(g, 474, 134, 92, [238, 198, 158], 0.18);
for (let i = 0; i < 240; i++) {
g.fillStyle = i % 3 === 0 ? 'rgba(92,102,98,0.13)' : i % 2 ? 'rgba(72,74,82,0.14)' : 'rgba(222,216,210,0.14)';
g.fillRect(212 + rnd(i, 1) * 327, 134 + rnd(i, 2) * 74, 2.2 + rnd(i, 3) * 3.2, 1.6 + rnd(i, 4) * 2.0);
}
g.strokeStyle = 'rgba(70,74,82,0.28)'; g.lineWidth = 0.54;
for (let r = 0; r < 6; r++) {
const yo = r * 10.2;
g.beginPath(); g.moveTo(212, 212 - yo); g.bezierCurveTo(306, 188 - yo * 0.78, 404, 156 - yo * 0.62, 539, 140 - yo * 0.55); g.stroke();
for (let x = 224 + (r % 2) * 17; x < 536; x += 34) {
const t = (x - 212) / 327;
const ty = (1 - t) * (1 - t) * 208 + 2 * (1 - t) * t * 165 + t * t * 136 + r * 8.8;
g.beginPath(); g.moveTo(x, ty - 4.2); g.lineTo(x, ty + 4.2); g.stroke();
}
}
g.restore();
const archG = g.createLinearGradient(408, 165, 520, 208);
archG.addColorStop(0, '#2B3B46'); archG.addColorStop(1, '#364855');
g.fillStyle = archG;
g.beginPath(); g.moveTo(408, 208); g.quadraticCurveTo(482, 160, 539, 181); g.lineTo(539, 208); g.closePath(); g.fill();
g.strokeStyle = 'rgba(134,158,172,0.18)'; g.lineWidth = 0.6;
for (let wy = 188; wy < 206; wy += 5.5) {
g.beginPath(); g.moveTo(436 + (206 - wy) * 0.8, wy); g.lineTo(535, wy); g.stroke();
}
g.strokeStyle = 'rgba(80,84,92,0.72)'; g.lineWidth = 0.72;
g.beginPath(); g.moveTo(394, 208); g.quadraticCurveTo(480, 149, 539, 170);
g.moveTo(408, 208); g.quadraticCurveTo(482, 160, 539, 181); g.stroke();
g.strokeStyle = 'rgba(214,208,204,0.32)'; g.lineWidth = 0.48;
g.beginPath(); g.moveTo(396, 208); g.quadraticCurveTo(480, 151, 539, 172); g.stroke();
const railSegs = [[[192, 205], [244, 187], 0], [[256, 182], [412, 135], 0], [[424, 131], [518, 121], 1]];
for (const [[x0, y0], [x1, y1], warm] of railSegs) {
const rg = g.createLinearGradient(x0, y0, x1, y1 + 27);
rg.addColorStop(0, warm ? '#B5ABA7' : '#A9A4A5');
rg.addColorStop(1, '#8E8D93');
g.fillStyle = rg; g.strokeStyle = 'rgba(82,84,92,0.68)'; g.lineWidth = 0.60;
poly(g, [[x0, y0], [x1, y1], [x1, y1 + 28], [x0, y0 + 28]]); g.fill(); g.stroke();
g.fillStyle = warm ? '#C5BAB4' : '#BAB4B3';
poly(g, [[x0 - 1, y0 - 3.4], [x1 + 1, y1 - 3.4], [x1 + 1, y1 + 0.8], [x0 - 1, y0 + 0.8]]); g.fill(); g.stroke();
g.strokeStyle = 'rgba(74,78,86,0.48)'; g.lineWidth = 0.52;
poly(g, [[x0 + 5.5, y0 + 4.2], [x1 - 5.5, y1 + 4.2], [x1 - 5.5, y1 + 22.8], [x0 + 5.5, y0 + 22.8]]); g.stroke();
g.strokeStyle = 'rgba(222,216,210,0.34)'; g.lineWidth = 0.42;
g.beginPath(); g.moveTo(x0 + 5.5, y0 + 22.8); g.lineTo(x1 - 5.5, y1 + 22.8); g.lineTo(x1 - 5.5, y1 + 4.2); g.stroke();
const segLen = Math.hypot(x1 - x0, y1 - y0);
if (segLen > 52) {
const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5 + 13.5, ang = Math.atan2(y1 - y0, x1 - x0);
const hw = Math.min(36, segLen * 0.30);
g.save(); g.translate(mx, my); g.rotate(ang);
const hPts = dense([
[-hw, 0], [-hw * 0.72, -5.6], [-hw * 0.25, -5.2], [0, -7.5], [hw * 0.25, -5.2], [hw * 0.72, -5.6],
[hw, 0], [hw * 0.72, 5.6], [hw * 0.25, 5.2], [0, 7.5], [-hw * 0.25, 5.2], [-hw * 0.72, 5.6]
], 4);
g.fillStyle = 'rgba(186,180,178,0.46)'; poly(g, hPts); g.fill();
g.strokeStyle = 'rgba(76,80,88,0.50)'; g.lineWidth = 0.50; g.stroke();
g.save(); g.translate(-0.5, -0.5); g.strokeStyle = 'rgba(228,222,216,0.42)'; g.lineWidth = 0.40; poly(g, hPts); g.stroke(); g.restore();
g.fillStyle = 'rgba(206,200,196,0.52)'; g.strokeStyle = 'rgba(84,86,94,0.42)'; g.lineWidth = 0.42;
g.beginPath(); g.ellipse(0, 0, hw * 0.36, 3.1, 0, 0, TAU); g.fill(); g.stroke();
g.beginPath(); g.arc(-hw * 0.42, 0, 1.7, 0, TAU); g.arc(hw * 0.42, 0, 1.7, 0, TAU); g.fill(); g.stroke();
g.restore();
}
}
drawLotusPost(g, 250, 179, 36, 1.0, 0);
drawLotusPost(g, 418, 120, 50, 1.08, 1);
drawLotusPost(g, 524, 115, 46, 1.04, 1);
});
st.drawImage(frontBridge, 0, 0, CW, CH);
{
const capeG = st.createLinearGradient(lx0 + 18, ly0 - 14, lx0 - 18, ly0 + 48);
capeG.addColorStop(0, 'rgba(238,240,244,0.28)');
capeG.addColorStop(0.55, 'rgba(228,234,240,0.18)');
capeG.addColorStop(1, 'rgba(218,228,236,0)');
st.fillStyle = capeG;
poly(st, [[lx0 + 6, ly0 - 18], [lx0 + 22, ly0 + 4], [lx0 + 16, ly0 + 44], [lx0 - 16, ly0 + 36], [lx0 - 12, ly0 - 10]]); st.fill();
const shawls = [
[lx0 - 3, ly0 - 15, 282, 64, 23, 38.0, 34, 0.23, 0.0],
[lx0 + 2, ly0 - 2, 260, 74, 19, 34.0, 31, 0.21, 1.48],
[lx0 + 1, ly0 + 14, 198, 86, 16, 28.0, 28, 0.19, 2.92]
];
for (const [ax, ay, span, drop, sAmp, amp, wid, al, off] of shawls) {
const E1 = [], E2 = [];
const stretch = span + Math.sin(ph + off) * 28;
for (let i = 0; i <= 48; i++) {
const q = i / 48, env = Math.pow(q, 0.78);
const standingS = Math.sin(q * Math.PI * 2.85 - 0.35) * sAmp * Math.pow(q, 0.55);
const wc = standingS + Math.sin(q * 6.6 - ph + off) * amp * env + Math.sin(q * 10.2 - ph * 2 + off) * (amp * 0.28) * q;
const cx = ax - Math.pow(q, 0.92) * stretch + Math.cos(q * 4.2 - ph + off) * 11 * q;
const cy = ay + Math.pow(q, 0.86) * drop + wc;
const twist = Math.cos(q * 5.6 - ph + off * 1.2);
const envW = wid * (0.10 + 0.90 * Math.sin(q * Math.PI * 0.88));
const dy = envW * 0.5 * twist, dx = envW * 0.14 * (1 - Math.abs(twist));
E1.push([cx - dx, cy - dy, Math.abs(twist), q]);
E2.push([cx + dx + 3.5 * q, cy + dy + 2.2 * Math.sin(q * 5 - ph), Math.abs(twist), q]);
}
for (let i = 0; i < 48; i++) {
const a0 = E1[i], a1 = E1[i + 1], b1 = E2[i + 1], b0 = E2[i];
const q = a0[3], fade = (1 - Math.pow(q, 2.4));
const foldBoost = 1 + (1 - a0[2]) * 0.95;
const segA = Math.min(0.42, al * fade * foldBoost);
if (segA < 0.008) continue;
st.fillStyle = `rgba(234,239,245,${segA.toFixed(3)})`;
poly(st, [[a0[0], a0[1]], [a1[0], a1[1]], [b1[0], b1[1]], [b0[0], b0[1]]]); st.fill();
}
const rimG = st.createLinearGradient(ax, ay, ax - stretch, ay + drop);
rimG.addColorStop(0, `rgba(240,241,245,${Math.min(0.48, al * 1.85).toFixed(3)})`);
rimG.addColorStop(0.72, `rgba(232,237,244,${Math.min(0.38, al * 1.45).toFixed(3)})`);
rimG.addColorStop(1, 'rgba(220,230,240,0)');
st.strokeStyle = rimG; st.lineWidth = 0.48;
poly(st, E1, false); st.stroke(); poly(st, E2, false); st.stroke();
}
}
{
const headTilt = -0.15 + Math.sin(ph + 0.3) * 0.052;
st.fillStyle = '#F0DFD2'; st.strokeStyle = 'rgba(148,114,106,0.48)'; st.lineWidth = 0.40;
poly(st, [[lx0 - 4.4, ly0 - 25], [lx0 + 3.2, ly0 - 25], [lx0 + 4.8, ly0 - 11], [lx0 - 3.8, ly0 - 10]]); st.fill(); st.stroke();
st.save(); st.translate(lx0 - 1.6, ly0 - 24.2); st.rotate(headTilt); st.scale(1.32, 1.32);
st.fillStyle = '#1B1F26';
st.fill(new Path2D('M -9.2 -17.5 C -12.6 -15.5, -13.2 -10.5, -11.4 -5.8 L -9.8 -7.5 Z'));
st.fill(new Path2D('M -0.2 -10 C 6.2 -10, 8.8 -0.5, 7.2 18.5 C 4.8 20.5, 2.0 17.8, 1.4 10.5 C 1.0 2.8, -0.2 -4, -0.2 -10 Z'));
st.strokeStyle = 'rgba(84,98,112,0.46)'; st.lineWidth = 0.34;
st.beginPath(); st.moveTo(3.8, -6); st.quadraticCurveTo(5.4, 5, 4.2, 16.8);
st.moveTo(5.6, -5); st.quadraticCurveTo(6.8, 6, 5.8, 17.5); st.stroke();
const faceG = st.createLinearGradient(-11.2, -16, 2.8, 3.8);
faceG.addColorStop(0, '#F6E8DC'); faceG.addColorStop(0.56, '#EFD8C8'); faceG.addColorStop(1, '#E3C7B5');
st.fillStyle = faceG; st.fill(LADY_FACE);
st.save(); st.clip(LADY_FACE);
softGlow(st, -7.2, -13.0, 4.8, [255, 250, 244], 0.38);
softGlow(st, -6.4, 2.3, 3.2, [255, 250, 244], 0.34);
softGlow(st, -4.6, -4.2, 5.2, [224, 132, 128], 0.42);
softGlow(st, -9.8, -5.0, 3.0, [224, 132, 128], 0.30);
st.strokeStyle = 'rgba(252,218,182,0.52)'; st.lineWidth = 0.70;
st.beginPath(); st.moveTo(1.8, -13.2); st.quadraticCurveTo(3.1, -5, -0.3, 2.2); st.stroke();
st.restore();
st.strokeStyle = 'rgba(142,102,96,0.66)'; st.lineWidth = 0.32; st.stroke(LADY_CHIN);
st.fillStyle = '#B8484A'; st.beginPath(); st.arc(-7.9, -10.8, 0.44, 0, TAU); st.fill();
st.strokeStyle = 'rgba(54,48,52,0.72)'; st.lineWidth = 0.34;
st.beginPath();
st.moveTo(-6.6, -10.3); st.quadraticCurveTo(-4.1, -11.2, -1.5, -9.3);
st.moveTo(-9.0, -10.5); st.quadraticCurveTo(-10.0, -11.1, -10.8, -10.3);
st.stroke();
st.strokeStyle = 'rgba(166,108,102,0.48)'; st.lineWidth = 0.30;
st.beginPath();
st.moveTo(-7.9, -8.8); st.quadraticCurveTo(-8.8, -6.2, -8.9, -4.2);
st.quadraticCurveTo(-8.8, -3.5, -7.8, -3.5);
st.stroke();
const blink = 1 - 0.88 * Math.exp(-Math.pow((u - 2.6) * 12, 2));
st.save(); st.translate(-9.6, -7.7); st.rotate(-0.05);
softGlow(st, -0.5, 0, 1.8, [220, 130, 130], 0.32);
if (blink >= 0.35) {
st.save(); st.scale(1, blink * 0.78);
st.fillStyle = '#FAF6F2'; st.beginPath(); st.ellipse(0, 0.12, 1.05, 0.58, 0, 0, TAU); st.fill();
st.fillStyle = '#221D22'; st.beginPath(); st.arc(-0.18, 0.10, 0.52, 0, TAU); st.fill();
st.restore();
}
st.strokeStyle = '#282024'; st.lineWidth = 0.40;
st.beginPath(); st.moveTo(-1.15, 0.18); st.quadraticCurveTo(-0.1, -0.52 * blink, 0.95, 0.08);
st.moveTo(-1.1, 0.18); st.lineTo(-1.45, 0.02); st.stroke();
st.restore();
st.save(); st.translate(-4.6, -7.3); st.rotate(0.08);
softGlow(st, 1.5, -0.1, 2.5, [220, 128, 130], 0.42);
if (blink < 0.35) {
st.strokeStyle = '#282024'; st.lineWidth = 0.46;
st.beginPath(); st.moveTo(-2.1, 0.12); st.quadraticCurveTo(0, 0.68, 2.5, -0.10); st.stroke();
} else {
st.save(); st.scale(1, blink * 0.80);
st.fillStyle = '#FAF6F2'; st.beginPath(); st.ellipse(0.1, 0.14, 1.95, 0.82, 0, 0, TAU); st.fill();
st.fillStyle = '#201B20'; st.beginPath(); st.arc(-0.42, 0.12, 0.78, 0, TAU); st.fill();
st.fillStyle = '#FFFFFF'; st.beginPath(); st.arc(-0.68, -0.14, 0.24, 0, TAU); st.fill();
st.restore();
st.strokeStyle = '#261E22'; st.lineWidth = 0.46;
st.beginPath(); st.moveTo(-2.0, 0.22); st.quadraticCurveTo(0.0, -0.78 * blink, 2.6, -0.12);
st.moveTo(2.1, -0.08); st.lineTo(2.9, -0.28); st.stroke();
}
st.restore();
st.fillStyle = '#C85A5C';
st.beginPath(); st.ellipse(-7.7, -0.8, 1.12, 0.54, 0.05, 0, TAU); st.fill();
st.fillStyle = '#A63A3E';
st.beginPath(); st.arc(-7.85, -0.76, 0.38, 0, TAU); st.fill();
st.fillStyle = '#1B1F26';
st.fill(new Path2D('M -7.4 -19.2 C -12.0 -18.0, -13.5 -13.2, -11.1 -8.6 C -10.5 -12.5, -9.2 -15.4, -7.2 -16.6 C -4.2 -14.2, -0.4 -10.4, 2.3 -6.2 C 1.1 -2.4, 1.6 0.8, 3.7 2.2 C 8.0 -1.2, 11.2 -7.8, 10.2 -15.0 C 8.6 -21.8, -1.0 -22.8, -7.4 -19.2 Z'));
st.fill(new Path2D('M -0.2 -19.0 C -0.8 -28.4, 7.5 -33.0, 13.6 -27.2 C 20.6 -29.2, 25.8 -21.8, 20.4 -14.5 C 16.0 -9.5, 7.0 -10.2, 2.4 -14.2 Z'));
st.fillStyle = 'rgba(12,15,19,0.55)';
st.beginPath(); st.ellipse(7.2, -24.2, 2.6, 1.8, -0.4, 0, TAU); st.ellipse(17.2, -20.2, 2.8, 2.0, 0.3, 0, TAU); st.fill();
st.strokeStyle = 'rgba(108,124,140,0.46)'; st.lineWidth = 0.38;
st.beginPath();
st.moveTo(-6.6, -18.2); st.quadraticCurveTo(0.8, -15.8, 7.0, -10.2);
st.moveTo(-4.5, -19.8); st.quadraticCurveTo(3.2, -17.4, 8.6, -12.0);
st.moveTo(-8.2, -17.4); st.quadraticCurveTo(-11.2, -14.6, -11.3, -10.6);
st.moveTo(3.0, -25.2); st.quadraticCurveTo(9.2, -29.5, 13.0, -23.5);
st.moveTo(13.0, -24.2); st.quadraticCurveTo(20.0, -26.2, 19.5, -16.8);
st.stroke();
st.strokeStyle = 'rgba(30,35,42,0.68)'; st.lineWidth = 0.28;
st.beginPath();
st.moveTo(0.6, -7.0); st.quadraticCurveTo(-0.6, -1.5, -0.1, 4.6);
st.moveTo(-11.0, -10.8); st.quadraticCurveTo(-12.2, -7.0, -11.4, -3.4);
st.moveTo(19.5, -26.5); st.quadraticCurveTo(23.8, -26.8, 24.5, -23.2);
st.stroke();
st.fillStyle = '#EED8C8'; st.beginPath(); st.ellipse(1.5, -4.5, 1.15, 2.1, 0.15, 0, TAU); st.fill();
const eSw = Math.sin(headTilt) * 5.6 + Math.sin(ph * 2 - 0.3) * 1.1;
st.strokeStyle = '#CFA66C'; st.lineWidth = 0.32;
st.beginPath(); st.moveTo(1.5, -2.4); st.lineTo(1.5 + eSw, 3.2); st.stroke();
st.fillStyle = '#EFF3F0'; st.beginPath(); st.arc(1.5 + eSw, 3.8, 0.68, 0, TAU); st.fill();
st.fillStyle = '#9E4442'; st.beginPath(); st.ellipse(5.2, -19.2, 2.9, 1.4, -0.32, 0, TAU); st.fill();
for (const [fx, fy, fr] of [[8.8, -17.4, 2.4], [12.6, -15.8, 1.85]]) {
st.fillStyle = '#DFB676';
for (let a = 0; a < 5; a++) {
st.beginPath(); st.arc(fx + Math.cos(a * TAU / 5) * fr * 0.54, fy + Math.sin(a * TAU / 5) * fr * 0.54, fr * 0.44, 0, TAU); st.fill();
}
st.fillStyle = '#FCECC8'; st.beginPath(); st.arc(fx, fy, fr * 0.25, 0, TAU); st.fill();
}
st.strokeStyle = '#D8AE6E'; st.lineWidth = 0.52;
st.beginPath(); st.moveTo(12.0, -16.8); st.lineTo(22.2, -17.6); st.stroke();
for (let s = 0; s < 3; s++) {
const sx = 14.8 + s * 2.8, sy = -16.8 - s * 0.25, sLen = s === 1 ? 19.5 : 15.5;
const gComp = Math.tan(headTilt) * sLen;
const sw = gComp + Math.sin(ph * 2 - s * 0.65) * 3.2 + Math.sin(ph - s * 0.4) * 1.6;
st.strokeStyle = 'rgba(226,188,124,0.82)'; st.lineWidth = 0.32;
st.beginPath(); st.moveTo(sx, sy); st.quadraticCurveTo(sx + gComp * 0.5 + (sw - gComp) * 0.45, sy + sLen * 0.5, sx + sw, sy + sLen); st.stroke();
for (let b = 1; b <= 4; b++) {
const q = b / 4, bx = sx + gComp * q + (sw - gComp) * q * q, by = sy + sLen * q;
st.fillStyle = b === 4 ? '#E2B46E' : '#F4EFE8';
st.beginPath(); st.arc(bx, by, b === 4 ? 0.74 : 0.50, 0, TAU); st.fill();
}
}
st.restore();
st.fillStyle = '#F2E1D6'; st.strokeStyle = 'rgba(146,110,102,0.62)'; st.lineWidth = 0.38;
st.beginPath(); st.moveTo(408, 100.6); st.quadraticCurveTo(416.5, 97.4, 423.5, 100.6);
st.quadraticCurveTo(425.5, 103.2, 423.8, 104.6); st.quadraticCurveTo(417.5, 101.4, 408, 103.2); st.closePath(); st.fill(); st.stroke();
st.fillStyle = '#F7E9DF';
st.beginPath(); st.moveTo(400, 102.6); st.quadraticCurveTo(411.5, 98.3, 420.5, 101.6);
st.quadraticCurveTo(424.6, 105.0, 423.2, 108.0); st.quadraticCurveTo(421.0, 107.6, 418.5, 104.8);
st.quadraticCurveTo(412.0, 103.6, 400, 106.2); st.closePath(); st.fill(); st.stroke();
st.fillStyle = '#EAE0D5'; st.strokeStyle = 'rgba(122,118,120,0.52)'; st.lineWidth = 0.42;
st.beginPath(); st.moveTo(397, 100.2); st.quadraticCurveTo(403, 102.0, 402, 108.5); st.lineTo(395, 110.2); st.closePath(); st.fill(); st.stroke();
}
const padConfigs = [
['ss08_p0_v10', 22, 143, 37, 17, 1, 1, 11.0], ['ss08_p1_v10', 122, 168, 38, 14.5, 2, 0, 11.6],
['ss08_p2_v10', 42, 188, 49, 20, 3, 0, 13.8], ['ss08_p3_v10', 142, 198, 50, 19, 4, 2, 13.2],
['ss08_p4_v10', 216, 193, 36, 15, 5, 1, 12.2], ['ss08_p5_v10', 298, 195, 45, 18, 6, 0, 14.0]
];
for (const [key, hx, hy, rx, ry, seed, tone, amp] of padConfigs) {
const sw = Math.sin(ph + seed * 0.85) * amp + Math.sin(ph * 2 + seed) * 2.8;
const padSp = sprite(key, rx * 2 + 12, ry * 2 + 12, g => gongbiPad(g, rx + 6, ry + 6, rx, ry, seed, tone));
st.save(); st.translate(hx + sw, hy + Math.cos(ph + seed) * 3.0);
st.rotate(sw * 0.011);
st.drawImage(padSp, -(rx + 6), -(ry + 6), rx * 2 + 12, ry * 2 + 12);
st.fillStyle = 'rgba(232,244,248,0.72)';
st.beginPath(); st.arc(Math.sin(ph * 2 + seed) * 5.0, 1.0, 1.25, 0, TAU); st.fill();
st.restore();
}
const lOpen = sprite('ss08_lo_v10', 60, 54, g => gongbiLotus(g, 30, 29, 1.26, 'open'));
const lHalf = sprite('ss08_lh_v10', 46, 46, g => gongbiLotus(g, 23, 25, 0.96, 'half'));
const lBud = sprite('ss08_lb_v10', 36, 46, g => gongbiLotus(g, 18, 24, 0.95, 'bud'));
for (const [sp, lx1, ly1, swAmp, off, dw, dh] of [
[lOpen, 62, 172, 13.8, 0.2, 60, 54],
[lBud, 84, 137, 11.5, 0.9, 34, 44],
[lHalf, 136, 154, 11.2, 1.7, 42, 42],
[lHalf, 194, 172, 12.2, 2.4, 44, 44]
]) {
const lsw = Math.sin(ph + off) * swAmp + Math.sin(ph * 2 + off) * 2.3;
st.save(); st.translate(lx1 + lsw, ly1 + 18); st.rotate(lsw * 0.015);
st.drawImage(sp, -dw * 0.5, -dh + 8, dw, dh);
st.restore();
}
for (let i = 0; i < SAKURA_PETALS.length; i++) {
const [rx, ry, off] = SAKURA_PETALS[i];
const p = (rx + u / CYC) % 1;
const px = 445 - p * 425 + Math.sin(p * TAU * 2 + off) * 14;
const py = 24 + ry * 125 + p * 34 + Math.cos(p * TAU + off) * 9;
const al = Math.sin(p * Math.PI) * 0.72;
if (al < 0.04) continue;
st.save(); st.translate(px, py); st.rotate(p * 9 + off);
st.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p * 10 + off)));
st.fillStyle = `rgba(232,196,204,${al.toFixed(3)})`;
st.beginPath(); st.ellipse(0, 0, 2.5, 1.4, 0, 0, TAU); st.fill();
st.restore();
}
for (let i = 0; i < FIREFLIES.length; i++) {
const [rx, ry, off, sc] = FIREFLIES[i];
const p = (ry + u / CYC) % 1;
const fx = 16 + rx * 335 - p * 36 + Math.sin(p * TAU + off) * 14;
const fy = 200 - p * 136 + Math.cos(ph * 2 + off) * 4.2;
const al = Math.sin(p * Math.PI) * (0.40 + 0.56 * (0.5 + 0.5 * Math.sin(ph * 3 + off)));
if (al < 0.04) continue;
softGlow(st, fx, fy, 6.8 * sc, [246, 218, 148], al * 0.46);
st.fillStyle = `rgba(255,244,196,${al.toFixed(3)})`;
st.beginPath(); st.arc(fx, fy, 1.05 * sc, 0, TAU); st.fill();
}
for (let i = 0; i < WILLOW_STRANDS.length; i++) {
const [wx0, wy0, len, amp0, off, fg] = WILLOW_STRANDS[i];
const amp = amp0 * 1.40;
const w1 = -amp * 0.42 + Math.sin(ph - off * 0.52) * amp * 0.82 + Math.sin(ph * 2 - off * 0.75) * amp * 0.28;
const w2 = -amp * 0.72 + Math.sin(ph - off * 0.52 - 0.58) * amp * 1.15 + Math.sin(ph * 2 - off * 0.75 - 0.9) * amp * 0.38;
const c1x = wx0 + w1 * 0.46, c1y = wy0 + len * 0.46;
const ex1 = wx0 + w2, ey1 = wy0 + len;
st.strokeStyle = fg ? 'rgba(46,62,56,0.80)' : 'rgba(70,86,82,0.52)';
st.lineWidth = fg ? 0.56 : 0.44;
st.beginPath(); st.moveTo(wx0, wy0); st.quadraticCurveTo(c1x, c1y, ex1, ey1); st.stroke();
const leafCnt = Math.max(4, Math.round(len / 9.0));
for (let s = 1; s <= leafCnt; s++) {
const q = s / (leafCnt + 0.4), iq = 1 - q;
const px = iq * iq * wx0 + 2 * iq * q * c1x + q * q * ex1;
const py = iq * iq * wy0 + 2 * iq * q * c1y + q * q * ey1;
const tx = 2 * iq * (c1x - wx0) + 2 * q * (ex1 - c1x);
const ty = 2 * iq * (c1y - wy0) + 2 * q * (ey1 - c1y);
const side = (s + i) % 2 ? 1 : -1;
const ang = Math.atan2(ty, tx) + side * 0.32 + Math.sin(ph * 2 + s) * 0.08;
st.save(); st.translate(px, py); st.rotate(ang);
st.fillStyle = !fg ? 'rgba(82,100,94,0.62)' : (s % 3 === 0 ? '#5C7363' : s % 2 ? '#455C51' : '#364B42');
st.fill(WILLOW_LEAF);
st.restore();
}
}
}, (gl, prg) => {
gl.uniform2f(gl.getUniformLocation(prg, 'u_face'), lx0 - 5.5, ly0 - 33.0);
gl.uniform2f(gl.getUniformLocation(prg, 'u_hand'), 416.0, 95.5);
gl.uniform2f(gl.getUniformLocation(prg, 'u_lantern'), lanX, lanY);
gl.uniform2f(gl.getUniformLocation(prg, 'u_moon'), moonX, moonY);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
