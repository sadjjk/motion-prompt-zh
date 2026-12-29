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
const BACKLIT_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
uniform vec2 u_lamp;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.04+vec2(2.4,1.6);a*=0.5;}return v;}
float flowFbm(vec2 p, vec2 vel, float t0){
float t1=fract(t0+0.5);
float w0=0.5-0.5*cos(t0*6.2831853);
return mix(fbm(p-vel*t1+vec2(13.7,6.9)),fbm(p-vel*t0),w0);
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float t0=fract(u_phase/6.2831853);
// 梦幻冷青松石幽林水粉基底渐变
vec3 col=mix(vec3(0.06,0.23,0.34),vec3(0.18,0.48,0.59),smoothstep(0.0,118.0,p.y));
col=mix(col,vec3(0.11,0.33,0.44),smoothstep(120.0,208.0,p.y));
// 远中景带自然树干弯曲与受光苔边的多层幽林古树群
for(int L=0;L<3;L++){
  float fl=float(L),sp=25.0+fl*16.0;
  float warp=sin(p.y*0.024+fl*2.1)*4.0+(fbm(p*vec2(0.032,0.022)+fl*4.0)-0.5)*7.0;
  float cell=floor((p.x+warp+fl*17.0)/sp),h=h12(vec2(cell,fl*5.7));
  float cx=(cell+0.20+0.58*h)*sp-fl*17.0;
  float tw=(4.2+fl*4.4)*(0.68+0.58*h);
  float side=p.x+warp-cx;
  float d=tw-abs(side);
  if(p.y<172.0&&d>0.0){
    vec3 tc=L==0?vec3(0.14,0.41,0.52):(L==1?vec3(0.09,0.30,0.41):vec3(0.06,0.21,0.31));
    // 树干左侧受丁达尔晨光微染青金苔边
    float rim=smoothstep(tw*0.35,tw, -side)*float(L>0)*0.16;
    tc+=vec3(0.22,0.42,0.32)*rim;
    col=mix(col,tc,smoothstep(0.0,3.0,d)*0.64);
  }
}
// 幽林高处繁茂水粉远叶团簇与梦幻林隙散景光斑
float foliage=smoothstep(0.38,0.76,fbm(p*vec2(0.038,0.048)+vec2(1.2,3.4)))*(1.0-smoothstep(48.0,148.0,p.y));
col=mix(col,vec3(0.10,0.35,0.43),foliage*0.48);
float mistF=flowFbm(p*vec2(0.012,0.028),vec2(2.8,-0.9),t0);
float mistEnv=exp(-pow((p.x-242.0)/182.0,2.0)-pow((p.y-94.0)/78.0,2.0));
col+=vec3(0.22,0.56,0.55)*(0.52+0.68*mistF)*mistEnv*0.42;

// 左上树冠叶隙斜射而下、大幅扫掠呼吸的多束璀璨丁达尔金色体积晨光
float sweep=sin(u_phase)*35.0+cos(u_phase*2.0)*11.5;
float coord=(p.x-sweep*0.65)*0.76-p.y*0.54;
float r1=pow(0.5+0.5*sin(coord*0.074-u_phase),2.2);
float r2=pow(0.5+0.5*sin(coord*0.138+u_phase*2.0+1.1),2.6);
float r3=smoothstep(0.44,0.86,flowFbm(vec2(coord*0.028,p.y*0.012),vec2(2.3,-1.6),t0));
float rayEnv=smoothstep(8.0,92.0,p.x*0.76-p.y*0.54)*smoothstep(362.0,162.0,p.x*0.76-p.y*0.54)*(1.0-smoothstep(96.0,192.0,p.y));
float godRay=(r1*0.66+r2*0.50+r3*0.62)*rayEnv;
col+=vec3(0.99,0.94,0.62)*godRay*0.35;

// 花苞灯实时暖金空间散射柔光
float ld=length(p-u_lamp);
col+=vec3(1.0,0.83,0.42)*exp(-ld*0.023)*0.28;

// 桥下清澈碧蓝林溪、宽笔水粉柔波与花灯金色倒影光斑
if(p.y>=165.0&&p.x>46.0){
  float wt=(p.y-165.0)/43.0;
  vec3 wc=mix(vec3(0.20,0.48,0.60),vec3(0.11,0.30,0.42),wt);
  float softWave=fbm(vec2(p.x*0.048-t0*1.6,p.y*0.26));
  float glt=smoothstep(0.54,0.78,softWave+0.24*sin(p.y*0.88-u_phase*2.0+p.x*0.032));
  float lampRefl=exp(-pow((p.x-u_lamp.x-sin(p.y*0.25-u_phase*2.0)*5.5)/48.0,2.0));
  wc+=vec3(1.0,0.87,0.50)*lampRefl*(0.26+0.46*glt);
  wc+=vec3(0.36,0.70,0.74)*glt*0.28;
  col=mix(col,wc,smoothstep(165.0,169.5,p.y));
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const IMPASTO_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res, u_face, u_hand, u_deer, u_rabbit, u_lamp;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<3;i++){v+=a*n2(p);p=p*2.05+1.9;a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y),lp=uv*vec2(539.0,208.0);
// 精密四焦点保护遮罩：小女孩侧颜五官、握花茎小手与连续花茎区（100% 零抖动零断线！）、巨鹿微笑眼鼻、小白兔头部
float fk=smoothstep(15.0,31.0,length(lp-u_face));
float hk=smoothstep(18.0,34.0,length(lp-u_hand));
float dk=smoothstep(16.0,34.0,length(lp-u_deer));
float rk=smoothstep(10.0,22.0,length(lp-u_rabbit));
float pt=fk*hk*dk*rk;

vec2 px=1.0/u_res;
// 亚像素水粉画笔鬃毛微肌理抖动（彻底打碎数码几何硬边）
vec2 jit=(vec2(fbm(lp*1.32),fbm(lp*1.32+7.4))-0.5)*1.28*pt;
vec2 bUV=clamp(uv+jit*vec2(1.0/539.0,1.0/208.0),vec2(0.001),vec2(0.999));

// 4 象限桑原（Kuwahara）水粉/油画棒厚涂颜料块面聚类滤波
vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
for(int j=-1;j<=0;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.25).rgb;m0+=c;s0+=c*c;}
for(int j=-1;j<=0;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.25).rgb;m1+=c;s1+=c*c;}
for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.25).rgb;m2+=c;s2+=c*c;}
for(int j=0;j<=1;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,bUV+vec2(i,j)*px*1.25).rgb;m3+=c;s3+=c*c;}
m0*=0.25;m1*=0.25;m2*=0.25;m3*=0.25;
float v0=dot(abs(s0*0.25-m0*m0),vec3(1)),v1=dot(abs(s1*0.25-m1*m1),vec3(1)),v2=dot(abs(s2*0.25-m2*m2),vec3(1)),v3=dot(abs(s3*0.25-m3*m3),vec3(1));
vec3 kw=m0;float minV=v0;
if(v1<minV){minV=v1;kw=m1;}if(v2<minV){minV=v2;kw=m2;}if(v3<minV){minV=v3;kw=m3;}
vec3 col=mix(texture(u_tex,bUV).rgb,kw,0.68*pt);
// 水粉颜料厚涂笔触堆积微暗边立体感
col*=(1.0-clamp(sqrt(minV)*1.9,0.0,0.10)*pt*0.42);

// 左右下角近景花草框景真实光学镜头圆斑浅景深虚化（Optical Bokeh DoF，复刻原画 216 奶油柔焦白花前景！）
float dL=1.0-smoothstep(0.38,1.0,length((lp-vec2(18.0,196.0))/vec2(118.0,88.0)));
float dR=1.0-smoothstep(0.35,1.0,length((lp-vec2(520.0,198.0))/vec2(98.0,70.0)));
float dof=max(dL,dR);
if(dof>0.015){
  vec3 acc=col*1.2;float wSum=1.2;
  float rad=dof*5.4;
  for(int k=0;k<8;k++){
    float fk0=float(k);
    float ang=fk0*2.399963,rr=sqrt((fk0+0.6)/8.6)*rad;
    vec2 sUV=clamp(uv+vec2(cos(ang),sin(ang))*rr*vec2(1.0/539.0,1.0/208.0),vec2(0.002),vec2(0.998));
    vec3 sc=texture(u_tex,sUV).rgb;
    // 镜头高光圆斑加权：让前景白花与金蕊在虚化时绽放奶油散景光斑
    float w=1.0+dot(sc,vec3(0.333))*1.6;
    acc+=sc*w;wSum+=w;
  }
  col=mix(col,acc/wSum,smoothstep(0.0,0.65,dof)*0.88);
}

// 围绕花苞灯的温暖金色光学散射圣光柔晕
float ld=length(lp-u_lamp);
col+=vec3(1.0,0.82,0.40)*exp(-ld*0.042)*0.11;
col+=vec3(1.0,0.93,0.65)*exp(-ld*0.11)*0.09;

// 绘本水粉冷压粗纹画布微颗粒肌理
float canvasTex=(fbm(lp*0.78)-0.5)*0.028+(n2(lp*2.7)-0.5)*0.018;
fragColor=vec4(pow(clamp(col+canvasTex,0.0,1.0),vec3(0.975)),1.0);
}`;
const POLLEN = Array.from({ length: 46 }, (_, i) => [rnd(i, 1), rnd(i, 2), rnd(i, 3), rnd(i, 4) * TAU]);
function whiteBlossom(g, x, y, r, rot, soft = false) {
g.save(); g.translate(x, y); g.rotate(rot);
if (soft) {
softGlow(g, 0, 0, r * 1.4, [236, 246, 255], 0.38);
for (let i = 0; i < 5; i++) {
const a = (i / 5) * TAU, px = Math.cos(a) * r * 0.54, py = Math.sin(a) * r * 0.54;
gouache(g, px, py, r * 0.48, r * 0.36, a, 'rgba(248,250,246,0.84)', i + 21, 0.08);
}
softGlow(g, 0, 0, r * 0.42, [250, 198, 76], 0.92);
} else {
for (let i = 0; i < 5; i++) {
const a = (i / 5) * TAU, px = Math.cos(a) * r * 0.54, py = Math.sin(a) * r * 0.54;
gouache(g, px + 0.35, py + 0.45, r * 0.47, r * 0.35, a, 'rgba(156,188,204,0.65)', i + 5, 0.08);
gouache(g, px, py, r * 0.46, r * 0.34, a, i % 2 ? '#FCF9EE' : '#FFFDF6', i + 11, 0.08);
}
softGlow(g, 0, 0, r * 0.36, [252, 196, 72], 0.72);
g.fillStyle = '#EE9E34'; g.beginPath(); g.arc(0, 0, r * 0.22, 0, TAU); g.fill();
g.fillStyle = '#FFF7CA'; g.beginPath(); g.arc(-r * 0.07, -r * 0.07, r * 0.10, 0, TAU); g.fill();
}
g.restore();
}
const GIRL_FACE = new Path2D(
'M -2.5 -14.8 C 6.2 -15.2, 12.8 -11.8, 13.3 -6.2 ' +
'C 13.4 -4.4, 12.8 -3.4, 13.3 -2.6 ' +
'C 13.8 -1.8, 15.3 -1.0, 15.4 0.1 ' +
'C 15.5 1.1, 14.2 1.8, 13.8 2.4 ' +
'C 14.8 3.3, 14.8 4.4, 13.9 5.2 ' +
'C 14.5 6.0, 14.2 7.4, 13.2 8.6 ' +
'C 12.0 10.2, 9.8 11.3, 6.8 11.5 ' +
'C 2.5 11.8, -1.8 10.2, -4.6 7.0 ' +
'C -8.2 3.0, -8.8 -8.6, -2.5 -14.8 Z'
);
const GIRL_LIT_RIM = new Path2D(
'M 11.6 -10.8 C 13.0 -8.5, 13.3 -6.8, 13.3 -6.2 ' +
'C 13.4 -4.4, 12.8 -3.4, 13.3 -2.6 ' +
'C 13.8 -1.8, 15.3 -1.0, 15.4 0.1 ' +
'C 15.5 1.1, 14.2 1.8, 13.8 2.4 ' +
'C 14.8 3.3, 14.8 4.4, 13.9 5.2 ' +
'C 14.5 6.0, 14.2 7.4, 13.2 8.6 ' +
'C 12.0 10.2, 9.8 11.3, 6.8 11.5'
);
const GIRL_HAIR_CAP = new Path2D(
'M -6.2 10.4 C -16.4 7.4, -21.4 -3.0, -18.4 -14.2 ' +
'C -14.4 -22.8, -1.8 -24.4, 9.4 -19.8 ' +
'C 13.8 -17.8, 14.8 -14.2, 13.2 -10.2 ' +
'C 11.8 -12.6, 8.8 -13.2, 5.6 -11.2 ' +
'C 3.2 -9.6, 1.8 -6.5, 1.4 -2.2 ' +
'C 0.5 -4.2, -0.8 -5.4, -2.0 -5.6 ' +
'C -0.8 -0.4, -2.2 5.6, -6.2 10.4 Z'
);
const CANOPY_LEAF = new Path2D('M 0 0 C 3.8 -4.2, 9.2 -4.0, 14.2 0 C 9.2 4.0, 3.8 4.2, 0 0 Z');
CELLS[8] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const reach = 0.5 - 0.5 * Math.cos(ph);
const breath = Math.sin(ph * 2 - 0.4);
const pivX = 160, pivY = 128;
const bodyLean = reach * 0.10 + Math.sin(ph * 2 - 0.3) * 0.018;
const cosB = Math.cos(bodyLean), sinB = Math.sin(bodyLean);
const locWristX = 227 + reach * 10 + Math.sin(ph) * 2.0;
const locWristY = 93.5 - reach * 8.5 + breath * 0.9;
const locGripX = locWristX + 8.6, locGripY = locWristY - 1.4;
const gripX = pivX + (locGripX - pivX) * cosB - (locGripY - pivY) * sinB;
const gripY = pivY + (locGripX - pivX) * sinB + (locGripY - pivY) * cosB;
const stemSw = Math.sin(ph - 0.7) * 5.8 + Math.sin(ph * 2 - 1.1) * 2.2;
const lampRot = -stemSw * 0.036;
const lampX = gripX + 11.5 + stemSw;
const lampY = gripY + 29.5 + Math.abs(stemSw) * 0.2;
const locFaceX = 183, locFaceY = 89;
const faceWX = pivX + (locFaceX - pivX) * cosB - (locFaceY - pivY) * sinB;
const faceWY = pivY + (locFaceX - pivX) * sinB + (locFaceY - pivY) * cosB;
const deerPivX = 448 - reach * 14, deerPivY = 84 + reach * 4 + Math.sin(ph + 0.8) * 2.0;
const neckRot = 0.065 - reach * 0.135 + Math.sin(ph * 2 - 0.5) * 0.018;
const deerEyeWX = deerPivX + (64 - 188) * Math.cos(neckRot) - (102 - 90) * Math.sin(neckRot);
const deerEyeWY = deerPivY + (64 - 188) * Math.sin(neckRot) + (102 - 90) * Math.cos(neckRot);
glCompose(k, 'ss09_post_v11', IMPASTO_POST_FRAG, st => {
glLayer(st, 'ss09_backlit_v11', BACKLIT_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform2f(gl.getUniformLocation(prg, 'u_lamp'), lampX, lampY);
}, g => {
const fg = g.createLinearGradient(0, 0, CW, CH);
fg.addColorStop(0, '#10394C'); fg.addColorStop(0.52, '#286C85'); fg.addColorStop(1, '#16465A');
g.fillStyle = fg; g.fillRect(0, 0, CW, CH);
}, 2);
const stage = bake('ss09_stage_v11', g => {
for (const [pts, w0, w1, c] of [
[[[42, 74], [88, 42], [138, 12], [164, 0]], 7.5, 2.5, 'rgba(16,58,74,0.72)'],
[[[88, 42], [126, 48], [162, 36]], 3.8, 1.2, 'rgba(20,66,82,0.62)'],
[[[36, 118], [76, 86], [108, 66]], 5.5, 1.8, 'rgba(14,52,68,0.66)'],
[[[312, 0], [344, 38], [362, 78]], 5.0, 1.8, 'rgba(18,64,78,0.52)'],
[[[228, 0], [212, 32], [192, 54]], 3.6, 1.1, 'rgba(22,72,86,0.46)']
]) {
const sm = dense(pts, 5);
inkStroke(g, sm, w0, (w0 + w1) * 0.55, w1, c);
bristle(g, sm, w0 * 0.45, 'rgba(154,218,176,0.28)', 0.5, 4, 17);
}
for (const [vx, vh, s] of [[76, 56, 1], [116, 44, 2], [204, 48, 3], [332, 62, 4]]) {
g.strokeStyle = 'rgba(84,158,142,0.46)'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(vx, 0); g.quadraticCurveTo(vx + (s % 2 ? 4 : -4), vh * 0.5, vx + (s % 2 ? 2 : -2), vh); g.stroke();
for (let l = 8; l < vh; l += 8) {
gouache(g, vx + (l % 16 === 0 ? 2.2 : -2.2), l, 2.5, 1.2, l * 0.3, l > vh * 0.6 ? 'rgba(192,232,126,0.62)' : 'rgba(72,146,124,0.56)', s * 30 + l, 0.16);
}
}
g.fillStyle = '#0B2B3A';
poly(g, dense([[0, 0], [56, 0], [43, 76], [48, 152], [32, 192], [0, 192]], 4)); g.fill();
bristle(g, [[16, 8], [14, 86], [18, 168]], 16, '#184A5E', 0.45, 11, 7);
bristle(g, [[34, 4], [30, 80], [36, 158]], 12, '#2B6E82', 0.52, 11, 11);
bristle(g, [[43, 8], [39, 78], [44, 148]], 5.5, '#9ED89E', 0.52, 8, 19);
bristle(g, [[45, 14], [41, 72], [45, 128]], 2.6, '#E8F296', 0.56, 5, 23);
for (const [rx, ry, rw, rh, s] of [[228, 198, 25, 11.5, 1], [282, 191, 21, 9.8, 2], [378, 187, 19, 8.6, 3], [434, 199, 36, 12.8, 4]]) {
const rockPts = dense([
[rx - rw, ry + rh * 0.45], [rx - rw * 0.78, ry - rh * 0.42], [rx - rw * 0.15, ry - rh * 0.88],
[rx + rw * 0.52, ry - rh * 0.66], [rx + rw * 0.96, ry + rh * 0.35], [rx + rw * 0.4, ry + rh * 0.62], [rx - rw * 0.5, ry + rh * 0.62]
], 4);
const rkG = g.createLinearGradient(rx, ry - rh, rx + rw * 0.4, ry + rh);
rkG.addColorStop(0, '#4E6B6E'); rkG.addColorStop(0.5, '#294854'); rkG.addColorStop(1, '#18323E');
g.fillStyle = rkG; poly(g, rockPts); g.fill();
bristle(g, [[rx - rw * 0.65, ry - rh * 0.32], [rx - rw * 0.1, ry - rh * 0.76], [rx + rw * 0.55, ry - rh * 0.48]], rh * 0.52, '#588E44', 0.78, 9, s * 13);
bristle(g, [[rx - rw * 0.48, ry - rh * 0.52], [rx + rw * 0.05, ry - rh * 0.84], [rx + rw * 0.42, ry - rh * 0.62]], rh * 0.28, '#CBE264', 0.82, 7, s * 17);
g.strokeStyle = 'rgba(226,250,248,0.58)'; g.lineWidth = 0.85;
g.beginPath(); g.moveTo(rx - rw * 0.94, ry + rh * 0.48);
g.quadraticCurveTo(rx - rw * 0.2, ry + rh * 0.74, rx + rw * 0.92, ry + rh * 0.45); g.stroke();
}
g.fillStyle = '#1D4446';
poly(g, dense([[334, 190], [384, 147], [466, 128], [539, 136], [539, 208], [334, 208]], 5)); g.fill();
softGlow(g, 438, 138, 76, [224, 242, 112], 0.34);
bristle(g, [[344, 178], [396, 148], [466, 132], [536, 140]], 26, '#3D7642', 0.78, 22, 27);
bristle(g, [[356, 168], [412, 141], [474, 130], [535, 138]], 17, '#78AC48', 0.80, 18, 31);
bristle(g, [[372, 156], [434, 134], [488, 130], [528, 135]], 10, '#CADE5A', 0.82, 15, 35);
bristle(g, [[392, 146], [452, 130], [496, 129]], 5.5, '#F8F694', 0.86, 12, 39);
for (let i = 0; i < 150; i++) {
const mx = 344 + rnd(i, 3) * 192;
const hillY = 186 - 57 * Math.sin(clamp((mx - 334) / 215) * Math.PI * 0.68);
const my = hillY - 2 + rnd(i, 4) * 32;
const isTop = my < hillY + 7;
const col = isTop ? (i % 3 === 0 ? '#FAF698' : '#C2DF58') : (i % 2 ? '#5A9044' : '#2F623F');
featherTuft(g, mx, my + 2.5, -1.45 + (rnd(i, 5) - 0.5) * 0.6, isTop ? 5.2 : 4.2, 2.2, 0.1, col);
}
for (const [mx, my, sc] of [[501, 122, 1.08], [520, 135, 0.78]]) {
const stG = g.createLinearGradient(mx - 3 * sc, my, mx + 3 * sc, my);
stG.addColorStop(0, '#FFF5D6'); stG.addColorStop(1, '#C8B89E');
g.fillStyle = stG;
poly(g, [[mx - 2.2 * sc, my], [mx + 2.2 * sc, my], [mx + 3.4 * sc, my + 18 * sc], [mx - 2.8 * sc, my + 18 * sc]]); g.fill();
g.fillStyle = '#B87444'; g.beginPath(); g.ellipse(mx, my + 1.8 * sc, 15.2 * sc, 3.4 * sc, 0, 0, TAU); g.fill();
const mg = g.createLinearGradient(mx, my - 11.5 * sc, mx, my + 2 * sc);
mg.addColorStop(0, '#FFF6C8'); mg.addColorStop(0.52, '#F0B870'); mg.addColorStop(1, '#CF864C');
g.fillStyle = mg;
poly(g, dense([[mx - 16 * sc, my + 1.5 * sc], [mx - 8.5 * sc, my - 7.2 * sc], [mx, my - 10.4 * sc], [mx + 9 * sc, my - 6.8 * sc], [mx + 16 * sc, my + 1.5 * sc]], 4)); g.fill();
inkStroke(g, [[mx - 15 * sc, my + 1 * sc], [mx, my - 9.8 * sc], [mx + 15 * sc, my + 1 * sc]], 0.7, 1.6, 0.7, '#FFFFE0');
}
const arch = dense([
[38, 182], [124, 142], [228, 135], [316, 149], [396, 178],
[374, 191], [312, 172], [254, 166], [202, 163], [134, 176], [52, 201]
], 6);
g.fillStyle = '#1E3537'; poly(g, arch); g.fill();
g.fillStyle = '#2A403F';
poly(g, dense([[284, 164], [332, 172], [372, 189], [352, 193], [314, 177]], 4)); g.fill();
poly(g, dense([[176, 163], [146, 176], [122, 188], [138, 172]], 4)); g.fill();
poly(g, [[232, 161], [262, 169], [252, 173], [222, 164]]); g.fill();
bristle(g, [[58, 186], [146, 158], [234, 149], [326, 163], [386, 183]], 19, '#5C6658', 0.68, 17, 41);
bristle(g, [[184, 150], [244, 148], [304, 158], [356, 174]], 11, '#8C8266', 0.56, 11, 53);
bristle(g, [[78, 180], [168, 158], [254, 157], [348, 177]], 11, '#132629', 0.72, 14, 49);
bristle(g, [[120, 171], [208, 160], [288, 166]], 6.5, '#3D4E4A', 0.60, 9, 57);
g.strokeStyle = 'rgba(54,108,78,0.62)'; g.lineWidth = 0.8;
for (let i = 0; i < 20; i++) {
const q = 0.18 + (i / 20) * 0.62, bx = mix(52, 370, q), by = 190 - Math.sin(q * Math.PI) * 28;
g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (i % 2 ? 1.2 : -1.2), by + 4 + rnd(i, 11) * 6); g.stroke();
}
bristle(g, [[46, 177], [128, 144], [228, 137], [316, 151], [374, 173]], 15, '#2B663C', 0.88, 18, 61);
bristle(g, [[54, 173], [134, 142], [228, 135], [312, 149], [362, 169]], 10, '#6CA646', 0.86, 15, 67);
bristle(g, [[180, 137], [238, 135], [296, 144]], 7.2, '#ECF076', 0.92, 13, 71);
for (let i = 0; i < 250; i++) {
const q = i / 249, bx = mix(48, 368, q);
const spineY = 172 - Math.sin(q * Math.PI) * 36.8;
const dy = (rnd(i, 6) - 0.36) * 9.5, by = spineY + dy;
const lampHot = Math.exp(-Math.pow((bx - 246) / 56, 2));
const col = (dy < 0.8 && lampHot > 0.32)
? (i % 2 ? '#FFF8A0' : '#D8EC5E')
: (dy < 2.2 ? (lampHot > 0.16 ? '#AAD84E' : '#7CB446') : (i % 2 ? '#447A40' : '#245238'));
featherTuft(g, bx, by + 2.2, -1.4 + (q - 0.45) * 0.6 + (rnd(i, 7) - 0.5) * 0.5, 4.0 + rnd(i, 8) * 2.5, 2.0 + rnd(i, 9) * 0.9, 0.12, col);
}
for (let i = 0; i < 48; i++) {
const q = 0.12 + (i / 48) * 0.74, bx = mix(50, 366, q), by = 169.5 - Math.sin(q * Math.PI) * 36.2;
g.strokeStyle = (bx > 195 && bx < 298) ? '#FFF9AA' : '#CAE668'; g.lineWidth = 0.75;
g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 1, by - 2.5, bx + (rnd(i, 9) - 0.35) * 3.4, by - 3.6 - rnd(i, 10) * 4.4); g.stroke();
}
});
st.drawImage(stage, 0, 0, CW, CH);
st.strokeStyle = 'rgba(255,236,166,0.58)'; st.lineWidth = 1.0;
for (let i = 0; i < 3; i++) {
const p = ((u / CYC) + i / 3) % 1;
st.globalAlpha = Math.sin(p * Math.PI) * 0.64;
st.beginPath(); st.ellipse(lampX - 4, 189, 14 + p * 45, 2.5 + p * 5.6, 0, 0, TAU); st.stroke();
}
st.globalAlpha = 1;
for (const [fx, fy, sc, off] of [[314, 133, 3.4, 0.2], [330, 127, 3.8, 0.9], [344, 135, 3.2, 1.6], [298, 137, 2.9, 2.3], [216, 128, 2.6, 1.2]]) {
const fsw = Math.sin(ph * 2 + off) * 2.6;
st.strokeStyle = fx < 260 ? '#CBE664' : '#84B64C'; st.lineWidth = 0.9;
st.beginPath(); st.moveTo(fx, fy + 15); st.quadraticCurveTo(fx + fsw * 0.5, fy + 7.5, fx + fsw, fy); st.stroke();
whiteBlossom(st, fx + fsw, fy, sc, off);
}
{
const rx = 89, ry = 152.5 + Math.sin(ph * 2 + 0.5) * 0.9;
const rHeadTilt = -0.11 - reach * 0.13 + Math.sin(ph * 2) * 0.04;
const earSw1 = Math.sin(ph * 2 + 0.3) * 0.22 + reach * 0.10;
const earSw2 = Math.sin(ph * 2 - 0.6) * 0.26 + reach * 0.08;
st.save(); st.translate(rx, ry); st.scale(1.15, 1.15);
softGlow(st, 5, -14, 26, [255, 224, 136], 0.36);
gouache(st, -15.5, -4.5, 4.6, 4.3, 0, '#D4E4EC', 11, 0.22);
gouache(st, -14.8, -5.0, 3.6, 3.4, 0, '#FAF8F0', 12, 0.20);
const rg = st.createLinearGradient(-15, -2, 14, -22);
rg.addColorStop(0, '#8FB2C4'); rg.addColorStop(0.46, '#DCE8EE'); rg.addColorStop(0.80, '#FAF6EA'); rg.addColorStop(1, '#FFF3CC');
st.fillStyle = rg;
st.beginPath(); st.moveTo(-13, 0.5);
st.bezierCurveTo(-16.8, -8, -11.6, -19.8, -2.5, -21.6);
st.bezierCurveTo(4.6, -23, 9.6, -19, 10.6, -11.5);
st.bezierCurveTo(13.2, -7, 15.6, -3.5, 14.5, -0.5);
st.bezierCurveTo(11, 1.5, 5, 1.2, 2, 0.5);
st.bezierCurveTo(-2, 1.8, -9, 1.8, -13, 0.5); st.closePath(); st.fill();
gouache(st, -7.5, -7.5, 6.5, 5.2, -0.4, 'rgba(130,168,188,0.46)', 15, 0.18);
gouache(st, 7.5, -8.5, 5.5, 6.2, 0.2, 'rgba(255,238,186,0.58)', 16, 0.16);
bristle(st, [[-14, -9], [-5.5, -20.8], [4, -22.2]], 3.6, '#FCE494', 0.90, 8, 31);
bristle(st, [[10.5, -13], [14.2, -5.5]], 2.6, '#FFE89E', 0.82, 5, 33);
st.save(); st.translate(7.2, -20); st.rotate(rHeadTilt);
st.save(); st.translate(-2, -10); st.rotate(-0.48 - earSw2);
st.fillStyle = '#B8D0DC';
st.beginPath(); st.moveTo(0, 0); st.bezierCurveTo(-8, -9, -17, -16, -20, -13); st.bezierCurveTo(-19, -7, -9, -1, -2, 3); st.closePath(); st.fill();
inkStroke(st, [[-19, -13], [0, 0]], 0.8, 1.4, 0.6, '#FCE69E');
st.restore();
const rhG = st.createLinearGradient(-7, -2, 15, -9);
rhG.addColorStop(0, '#C8DCE6'); rhG.addColorStop(0.5, '#F8F6EE'); rhG.addColorStop(1, '#FFF2CA');
st.fillStyle = rhG;
st.beginPath(); st.moveTo(-6.5, -1); st.bezierCurveTo(-7.6, -8.6, -2.5, -14.6, 4.2, -13.6);
st.bezierCurveTo(10.2, -12.6, 14.4, -8.5, 14.8, -5.0); st.bezierCurveTo(14.6, -0.6, 9.2, 2.2, 2, 1.6);
st.bezierCurveTo(-2.5, 1.4, -5.5, 0.8, -6.5, -1); st.closePath(); st.fill();
softGlow(st, 10.5, -4.2, 4.5, [248, 162, 138], 0.36);
st.save(); st.translate(0, -10.5); st.rotate(-0.18 + earSw1);
st.fillStyle = '#F6F5EE';
st.beginPath(); st.moveTo(0, 0); st.bezierCurveTo(-7, -11, -15, -19, -19.8, -16); st.bezierCurveTo(-19, -10, -10, -2, -3, 3); st.closePath(); st.fill();
const epG = st.createLinearGradient(-3, -2, -16, -13);
epG.addColorStop(0, '#F49A8E'); epG.addColorStop(1, '#FAD0A8');
st.fillStyle = epG;
st.beginPath(); st.moveTo(-2, -1); st.bezierCurveTo(-7, -9, -14, -15, -17.0, -13); st.bezierCurveTo(-16, -8, -9, -2, -4, 2); st.closePath(); st.fill();
bristle(st, [[-19, -15.8], [-9, -8.5], [0, 0]], 2.4, '#FFF6BC', 0.92, 6, 35);
st.restore();
bristle(st, [[1, -13.6], [9.5, -11.6], [14.4, -6]], 2.8, '#FFF2AA', 0.90, 6, 37);
st.fillStyle = '#2A1814'; st.beginPath(); st.arc(7.4, -7.0, 1.95, 0, TAU); st.fill();
st.fillStyle = '#C87A32'; st.beginPath(); st.arc(7.7, -6.3, 0.78, 0, TAU); st.fill();
st.fillStyle = '#FFFFFF'; st.beginPath(); st.arc(8.0, -7.6, 0.70, 0, TAU); st.fill();
st.fillStyle = '#EE8E84'; st.beginPath(); st.arc(14.1, -5.2, 1.0, 0, TAU); st.fill();
for (let i = 0; i < 7; i++) {
const wx = -5.4 + i * 2.1, wy = 0.9 + Math.sin(i * 1.1) * 1.0;
gouache(st, wx, wy, 2.3, 1.3, i * 0.7, i % 2 ? '#528C3E' : '#8CC24C', i + 5, 0.16);
if (i % 2 === 1) whiteBlossom(st, wx, wy - 0.3, 2.1, i);
}
st.restore();
st.restore();
}
{
const headRot = -0.04 - reach * 0.08 + Math.sin(ph - 0.4) * 0.03;
const ribW1 = Math.sin(ph * 2 - 0.5) * 9.5 + Math.sin(ph - 0.2) * 5.5;
const ribW2 = Math.sin(ph * 2 - 1.3) * 12.5 + Math.cos(ph - 0.8) * 6.5;
const waistRib = new Path2D(`M 135 124 C 122 127, 111 ${133 + ribW1 * 0.25}, 103 ${141 + ribW1 * 0.3} L 113 ${145 + ribW1 * 0.25} C 121 138, 129 132, 138 128 Z`);
st.fillStyle = '#C84828'; st.fill(waistRib);
inkStroke(st, [[135, 124.5], [118, 131 + ribW1 * 0.15], [104, 141 + ribW1 * 0.3]], 1.4, 1.8, 0.8, '#FA9A4B');
const skG = st.createLinearGradient(112, 124, 194, 142);
skG.addColorStop(0, '#9FB8C4'); skG.addColorStop(0.36, '#CFD6D2'); skG.addColorStop(0.72, '#F4E4C8'); skG.addColorStop(1, '#FFF3CE');
const gSkirt = new Path2D('M 141 116 C 126 121, 114 131, 110 143 C 122 148.5, 156 147.5, 190 142 C 195 136, 191 124, 179 119 Z');
st.fillStyle = skG; st.fill(gSkirt);
st.save(); st.clip(gSkirt);
for (const [gx, gy, rx, ry, ang, col, sd] of [
[121, 136, 13, 6.5, -0.35, 'rgba(132,164,178,0.62)', 301],
[134, 141, 15, 5.8, -0.12, 'rgba(148,172,182,0.52)', 302],
[148, 132, 12, 5.5, -0.25, 'rgba(182,182,192,0.42)', 303],
[176, 135, 14, 6.5, 0.15, 'rgba(255,232,168,0.64)', 304]
]) gouache(st, gx, gy, rx, ry, ang, col, sd, 0.18);
for (const [ex, ey] of [[125, 139], [137, 137], [149, 139], [162, 136]]) {
gouache(st, ex, ey, 3.6, 1.6, -0.3, 'rgba(116,162,92,0.62)', ex, 0.16);
gouache(st, ex + 2.2, ey - 1.8, 2.2, 2.0, 0, 'rgba(238,154,98,0.60)', ey, 0.16);
}
st.restore();
const bow = new Path2D('M 139 118 C 130 111, 123 116, 128 124 C 131 128, 137 125, 141 122 C 138 126, 133 130, 138 133.5 C 144 134.5, 147 126, 143 120 Z');
const bowG = st.createLinearGradient(125, 113, 145, 133);
bowG.addColorStop(0, '#FA9248'); bowG.addColorStop(0.55, '#E45B32'); bowG.addColorStop(1, '#A6341C');
st.fillStyle = bowG; st.fill(bow);
st.save(); st.translate(pivX, pivY); st.rotate(bodyLean); st.translate(-pivX, -pivY);
const slvSw = Math.sin(ph * 2 - 0.8) * 3.8;
const sx = 210.5 + reach * 5.8, sy = 100.2 - reach * 4.6;
st.fillStyle = '#7E4C36';
st.beginPath(); st.ellipse(sx - 1.0, sy + 4.8, 4.2, 8.2, -0.28, 0, TAU); st.fill();
const armG = st.createLinearGradient(sx - 3, sy + 6, locGripX + 3, locGripY - 3);
armG.addColorStop(0, '#DF9676'); armG.addColorStop(0.45, '#FAD0AC'); armG.addColorStop(0.85, '#FFE8BF'); armG.addColorStop(1, '#FFF6D6');
st.fillStyle = armG;
const foreArm = new Path2D(`M ${(sx - 4.0).toFixed(1)} ${(sy + 0.8).toFixed(1)} C ${(sx + 5).toFixed(1)} ${(sy - 3.6).toFixed(1)}, ${(locWristX - 6.5).toFixed(1)} ${(locWristY - 3.4).toFixed(1)}, ${(locWristX + 0.6).toFixed(1)} ${(locWristY - 2.7).toFixed(1)} L ${(locWristX + 1.3).toFixed(1)} ${(locWristY + 2.5).toFixed(1)} C ${(locWristX - 6).toFixed(1)} ${(locWristY + 4.2).toFixed(1)}, ${(sx + 6).toFixed(1)} ${(sy + 6.8).toFixed(1)}, ${(sx - 3.0).toFixed(1)} ${(sy + 8.0).toFixed(1)} Z`);
st.fill(foreArm);
inkStroke(st, [[sx - 1.5, sy + 0.4], [(sx + locWristX) * 0.5, (sy + locWristY) * 0.5 - 3.0], [locWristX + 0.5, locWristY - 2.4]], 0.9, 1.35, 0.8, 'rgba(255,246,184,0.92)');
inkStroke(st, [[sx - 1.5, sy + 7.2], [(sx + locWristX) * 0.5, (sy + locWristY) * 0.5 + 3.6], [locWristX + 0.8, locWristY + 2.2]], 0.8, 1.2, 0.6, 'rgba(206,122,94,0.58)');
st.fillStyle = '#F0BA94';
st.fill(new Path2D(`M ${(locWristX + 1.0).toFixed(1)} ${(locWristY + 1.8).toFixed(1)} C ${(locWristX + 4.2).toFixed(1)} ${(locWristY + 2.6).toFixed(1)}, ${(locGripX - 0.8).toFixed(1)} ${(locGripY + 2.5).toFixed(1)}, ${(locGripX + 0.9).toFixed(1)} ${(locGripY + 0.8).toFixed(1)} C ${(locGripX + 1.5).toFixed(1)} ${(locGripY - 0.4).toFixed(1)}, ${(locWristX + 5.2).toFixed(1)} ${(locWristY - 0.6).toFixed(1)}, ${(locWristX + 1.5).toFixed(1)} ${(locWristY - 0.5).toFixed(1)} Z`));
const dropX = sx - 4.5 + slvSw * 0.5, dropY = sy + 36.5 + slvSw * 0.35;
const rArmG = st.createLinearGradient(174, 106, sx + 4, dropY);
rArmG.addColorStop(0, '#C8CCD0'); rArmG.addColorStop(0.38, '#F6EAD0'); rArmG.addColorStop(0.76, '#FFE39C'); rArmG.addColorStop(1, '#FFF3B8');
const rSleeve = new Path2D(`M 173 106 C 186 101, ${(sx - 10).toFixed(1)} ${(sy - 0.5).toFixed(1)}, ${(sx + 1.2).toFixed(1)} ${(sy - 1.8).toFixed(1)} C ${(sx + 2.6).toFixed(1)} ${(sy + 11).toFixed(1)}, ${(sx + 0.5 + slvSw * 0.3).toFixed(1)} ${(sy + 24).toFixed(1)}, ${dropX.toFixed(1)} ${dropY.toFixed(1)} C ${(dropX - 15).toFixed(1)} ${(dropY + 4.5).toFixed(1)}, 181 ${(137 + slvSw * 0.4).toFixed(1)}, 170 123 Z`);
st.fillStyle = rArmG; st.fill(rSleeve);
st.save(); st.clip(rSleeve);
softGlow(st, sx - 2, sy + 16, 24, [255, 212, 106], 0.55);
gouache(st, 181, 118, 11, 6, 0.3, 'rgba(156,176,186,0.42)', 311, 0.18);
gouache(st, sx - 9, sy + 24, 10, 5.5, -0.4, 'rgba(242,186,96,0.44)', 312, 0.18);
for (const [ox, oy, ang] of [[-11, 18, -0.5], [-17, 25, -0.2], [-8, 28, -0.8]]) {
gouache(st, sx + ox + slvSw * 0.25, sy + oy, 3.5, 1.5, ang, 'rgba(230,176,78,0.56)', 55, 0.15);
gouache(st, sx + ox + 2.2 + slvSw * 0.25, sy + oy - 1.8, 2.1, 1.9, 0, 'rgba(148,184,94,0.50)', 59, 0.15);
}
st.restore();
inkStroke(st, [[sx + 0.8, sy - 1.4], [sx + 1.2 + slvSw * 0.15, sy + 17], [dropX - 0.3, dropY - 0.4]], 1.0, 1.8, 1.0, 'rgba(255,244,172,0.92)');
const torsoP = new Path2D('M 144 121 C 148 107, 160 100, 177 101 C 185 106, 188 117, 183 126 C 170 129, 154 127, 144 121 Z');
const tg = st.createLinearGradient(144, 114, 186, 116);
tg.addColorStop(0, '#AEBFC8'); tg.addColorStop(0.45, '#E8DFCE'); tg.addColorStop(1, '#FFF1CF');
st.fillStyle = tg; st.fill(torsoP);
const colG = st.createLinearGradient(162, 100, 180, 124);
colG.addColorStop(0, '#C84826'); colG.addColorStop(0.6, '#EA6838'); colG.addColorStop(1, '#F89E4C');
st.fillStyle = colG;
st.fill(new Path2D('M 163 100.5 C 171 100.5, 178 106, 180.5 119.5 L 173.5 124.5 C 171 112.5, 166.5 105, 160 103 Z'));
inkStroke(st, [[162.5, 101.8], [170.5, 108.5], [173.8, 123]], 1.1, 1.5, 1.0, '#4E8C4A');
inkStroke(st, [[166.5, 102], [174.5, 109], [177.5, 121]], 0.5, 0.8, 0.5, 'rgba(255,228,136,0.72)');
const lSleeve = new Path2D(`M 158 105 C 168 105, 176 113, 178 127 L 175 139.5 C 162 141.5, 149 ${138.5 + slvSw * 0.25}, 144 131 C 144 119, 150 109, 158 105 Z`);
const lSlvG = st.createLinearGradient(144, 112, 178, 139);
lSlvG.addColorStop(0, '#A8BEC8'); lSlvG.addColorStop(0.45, '#E4DDD0'); lSlvG.addColorStop(1, '#FFEEC8');
st.fillStyle = lSlvG; st.fill(lSleeve);
gouache(st, 152, 124, 7.5, 5.5, -0.3, 'rgba(138,168,182,0.48)', 321, 0.18);
gouache(st, 169, 130, 6.5, 6.0, 0.2, 'rgba(255,232,168,0.52)', 322, 0.18);
for (const [ex, ey] of [[155, 132], [163, 135]]) gouache(st, ex, ey, 3.8, 1.6, -0.3, 'rgba(120,164,94,0.58)', ex, 0.15);
st.fillStyle = 'rgba(32,64,38,0.48)'; st.beginPath(); st.ellipse(181, 141.5, 8.8, 2.3, 0, 0, TAU); st.fill();
const lhG = st.createLinearGradient(172, 140, 189, 137);
lhG.addColorStop(0, '#E29C7C'); lhG.addColorStop(0.6, '#FAD6B4'); lhG.addColorStop(1, '#FFF2CE');
st.fillStyle = lhG;
st.fill(new Path2D('M 172.5 136.5 C 175.8 135.0, 180.8 135.6, 184.8 137.2 C 187.5 138.2, 189.4 139.8, 188.8 141.0 C 187.8 142.1, 184.5 141.9, 181.8 141.5 C 178.5 141.7, 174.5 141.1, 172.2 139.5 Z'));
st.strokeStyle = 'rgba(192,118,90,0.48)'; st.lineWidth = 0.42;
st.beginPath(); st.moveTo(182.5, 139.2); st.lineTo(187.4, 140.4); st.moveTo(181.2, 140.3); st.lineTo(185.6, 141.2); st.stroke();
st.save(); st.translate(174.5, 90.2); st.rotate(headRot); st.scale(1.15, 1.15);
for (const [yOff, wA, wB, lenX, cDark, cMain] of [
[-4.2, ribW1, ribW2, 54, '#B43A22', '#E86036'],
[1.5, ribW1 * 0.8 + 4, -ribW2 * 0.85 + 6, 46, '#C44828', '#F48648']
]) {
const rb = new Path2D(`M -16 ${-6 + yOff} C -28 ${-4 + wA * 0.5}, -40 ${6 + wA}, ${-16 - lenX} ${10 + wB} L ${-14 - lenX} ${15 + wB} C -38 ${11 + wA}, -26 ${1 + wA * 0.5}, -15 ${-2 + yOff} Z`);
const rg0 = st.createLinearGradient(-16, -6 + yOff, -16 - lenX, 14 + wB);
rg0.addColorStop(0, cDark); rg0.addColorStop(0.45, cMain); rg0.addColorStop(1, '#FFA854');
st.fillStyle = rg0; st.fill(rb);
inkStroke(st, [[-16, -5.6 + yOff], [-34, 3 + wA * 0.75], [-16 - lenX, 10.2 + wB]], 0.7, 1.1, 0.5, '#FFE49A');
}
st.fillStyle = '#182A34';
st.beginPath(); st.ellipse(-3.2, -6.2, 16.6, 16.6, -0.2, 0, TAU); st.fill();
const nkG = st.createLinearGradient(-4, 7, 5, 13);
nkG.addColorStop(0, '#C8765E'); nkG.addColorStop(1, '#F2B896');
st.fillStyle = nkG; poly(st, [[-4.2, 6.8], [4.2, 6.8], [5.2, 14.2], [-4.2, 14.2]]); st.fill();
const fg2 = st.createLinearGradient(-7, -8, 15.5, 4);
fg2.addColorStop(0, '#CE7D64'); fg2.addColorStop(0.38, '#F2B694'); fg2.addColorStop(0.76, '#FFE2BE'); fg2.addColorStop(1, '#FFF6DA');
st.fillStyle = fg2; st.fill(GIRL_FACE);
st.save(); st.clip(GIRL_FACE);
softGlow(st, -2.5, 5.5, 9.5, [196, 106, 84], 0.52);
softGlow(st, 8.8, 3.0, 6.8, [244, 122, 94], 0.66);
const litA = 0.72 + reach * 0.26;
softGlow(st, 12.2, -7.5, 6.5, [255, 244, 196], litA * 0.68);
softGlow(st, 14.8, -1.2, 4.2, [255, 248, 208], litA * 0.85);
softGlow(st, 13.0, 7.6, 5.0, [255, 242, 188], litA * 0.72);
st.strokeStyle = `rgba(255,245,184,${litA.toFixed(3)})`; st.lineWidth = 1.65;
st.stroke(GIRL_LIT_RIM);
st.restore();
st.strokeStyle = 'rgba(186,102,78,0.42)'; st.lineWidth = 0.45;
st.beginPath(); st.moveTo(14.8, -0.4); st.quadraticCurveTo(14.1, 0.8, 13.6, 1.3);
st.moveTo(9.5, 11.1); st.quadraticCurveTo(4.2, 11.6, -1.2, 9.4); st.stroke();
const gBlink = 1 - 0.9 * Math.exp(-Math.pow((u - 4.1) * 13, 2));
st.save(); st.translate(9.6, -2.1); st.rotate(-0.05);
if (gBlink < 0.3) {
st.strokeStyle = '#3E2219'; st.lineWidth = 0.95;
st.beginPath(); st.moveTo(-2.4, 0.4); st.quadraticCurveTo(0.2, -1.1, 2.4, 0.5); st.stroke();
} else {
st.scale(1, gBlink);
st.fillStyle = '#FFFDF7'; st.beginPath(); st.ellipse(0, 0.1, 2.15, 2.85, 0, 0, TAU); st.fill();
const irG = st.createLinearGradient(0, -2.6, 0.6, 2.6);
irG.addColorStop(0, '#26130E'); irG.addColorStop(0.52, '#5C301C'); irG.addColorStop(1, '#E89A3C');
st.fillStyle = irG; st.beginPath(); st.ellipse(0.42, 0.1, 1.72, 2.55, 0, 0, TAU); st.fill();
st.fillStyle = '#1E0E0A'; st.beginPath(); st.ellipse(0.40, -0.15, 0.95, 1.35, 0, 0, TAU); st.fill();
st.fillStyle = 'rgba(252,186,78,0.85)'; st.beginPath(); st.ellipse(0.58, 1.35, 1.05, 0.68, -0.15, 0, TAU); st.fill();
st.fillStyle = '#FFFDF8'; st.beginPath(); st.arc(-0.05, -1.05, 0.82, 0, TAU); st.fill();
st.fillStyle = '#FFF2B2'; st.beginPath(); st.arc(1.12, 0.95, 0.40, 0, TAU); st.fill();
inkStroke(st, [[-2.25, -0.6], [0.1, -2.95], [2.25, -1.1]], 0.55, 1.15, 0.65, '#301913');
st.strokeStyle = '#361C15'; st.lineWidth = 0.55;
st.beginPath();
st.moveTo(-1.8, -1.2); st.lineTo(-2.6, -1.8);
st.moveTo(-0.8, -2.3); st.lineTo(-1.3, -3.1);
st.moveTo(0.6, -2.5); st.lineTo(0.5, -3.3);
st.stroke();
}
st.restore();
inkStroke(st, [[7.2, -7.8], [9.8, -9.3], [12.1, -7.9]], 0.45, 0.78, 0.38, 'rgba(84,52,38,0.82)');
st.fillStyle = 'rgba(232,116,96,0.55)'; st.beginPath(); st.ellipse(13.4, 3.8, 1.1, 0.7, -0.2, 0, TAU); st.fill();
inkStroke(st, [[11.4, 4.6], [13.2, 5.4], [14.6, 4.2]], 0.42, 0.78, 0.38, '#C4523E');
st.fillStyle = '#182B36'; st.fill(GIRL_HAIR_CAP);
gouache(st, -8.5, -15.5, 11.2, 8.2, -0.25, '#254252', 209, 0.16);
gouache(st, -3.5, -18.2, 9.5, 4.8, -0.15, 'rgba(64,104,122,0.55)', 211, 0.16);
gouache(st, 5.6, -15.8, 8.8, 5.2, 0.25, '#3E322C', 210, 0.15);
gouache(st, 9.2, -13.2, 6.2, 3.6, 0.42, 'rgba(132,88,56,0.62)', 212, 0.15);
featherTuft(st, 7.6, -16.4, 0.96, 8.8, 3.0, 0.36, 'rgba(38,44,50,0.88)');
featherTuft(st, 10.2, -15.0, 1.06, 7.8, 2.3, 0.40, 'rgba(84,58,42,0.84)');
featherTuft(st, 12.0, -13.4, 1.16, 6.2, 1.7, 0.36, 'rgba(136,94,62,0.80)');
featherTuft(st, 3.8, -10.5, 1.56, 14.8, 3.2, -0.20, 'rgba(27,45,54,0.92)');
featherTuft(st, 4.8, -8.4, 1.50, 12.2, 2.0, -0.26, 'rgba(78,56,42,0.82)');
const earG = st.createLinearGradient(-1.5, 0, 2.2, 4.5);
earG.addColorStop(0, '#DF9276'); earG.addColorStop(1, '#FAD0AE');
st.fillStyle = earG; st.beginPath(); st.ellipse(0.3, 2.3, 2.1, 2.9, -0.15, 0, TAU); st.fill();
st.fillStyle = 'rgba(196,112,86,0.45)'; st.beginPath(); st.ellipse(0.4, 2.4, 0.9, 1.4, -0.15, 0, TAU); st.fill();
for (const [bx, by, rx, ry, rot, col, sd] of [
[-21.5, -16.5, 14.6, 13.6, -0.3, '#172933', 1],
[-25.2, -19.8, 11.4, 8.8, 0.25, '#264454', 2],
[-22.0, -24.0, 9.6, 6.8, -0.15, '#385E70', 3],
[-17.2, -22.2, 10.2, 7.6, -0.42, '#4A3A30', 4],
[-13.2, -13.2, 10.6, 9.2, 0.32, '#1D2D36', 5],
[-18.5, -12.5, 9.2, 6.4, 0.45, '#362D2A', 6],
[-15.0, -19.0, 7.5, 4.8, -0.35, 'rgba(122,86,56,0.56)', 7]
]) gouache(st, bx, by, rx, ry, rot, col, sd + 200, 0.20);
bristle(st, [[-31, -14], [-25, -26], [-14, -24]], 4.5, '#4A7284', 0.46, 6, 231);
bristle(st, [[-24, -10], [-16, -15], [-12, -22]], 4.0, '#7C583C', 0.44, 5, 237);
const hairFl = Math.sin(ph * 2) * 1.8;
st.lineCap = 'round';
st.strokeStyle = 'rgba(255,236,154,0.88)'; st.lineWidth = 0.72;
st.beginPath();
st.moveTo(-35.2, -18.5); st.bezierCurveTo(-34.2, -31.5, -19.5, -34.2, -10.5, -24.5);
st.moveTo(-8.0, -22.8); st.bezierCurveTo(1.2, -25.0, 10.8, -21.6, 15.0, -13.2);
for (const [x0, y0, cx, cy, x1, y1] of [
[-33, -22, -37, -27 + hairFl, -34, -31 + hairFl],
[-28, -28, -25, -36 + hairFl, -17, -34 + hairFl],
[-20, -29, -15, -35 - hairFl * 0.7, -9, -30 - hairFl * 0.7],
[-4, -23.2, 2, -28.5 - hairFl, 9.5, -25.2 - hairFl],
[6.5, -21.2, 12.5, -24.5 + hairFl * 0.6, 16.5, -18.8 + hairFl * 0.6],
[12.5, -16.2, 16.8, -16.5, 17.6, -11.8],
[13.4, -12.5, 16.2, -10.2, 15.2, -6.5],
[-14, 7.5, -18, 10.5 + hairFl * 0.5, -16, 14.2 + hairFl * 0.5]
]) { st.moveTo(x0, y0); st.quadraticCurveTo(cx, cy, x1, y1); }
st.stroke();
st.strokeStyle = 'rgba(255,204,108,0.62)'; st.lineWidth = 0.50;
st.beginPath();
for (const [x0, y0, cx, cy, x1, y1] of [
[-35, -15, -39, -19, -37, -24], [-24, -30, -20, -37, -13, -33],
[2, -22.5, 8, -26.5, 13.5, -21.5], [4.5, 1.5, 6.2, 4.8, 4.2, 7.8]
]) { st.moveTo(x0, y0); st.quadraticCurveTo(cx, cy, x1, y1); }
st.stroke();
for (const [lx1, ly1, ang, c] of [[-17.8, -8.8, -0.6, '#5E9A42'], [-12.2, -16.5, 0.4, '#92C64C'], [-14.5, -4.8, -1.2, '#4E883C']]) {
gouache(st, lx1, ly1, 4.5, 2.0, ang, c, 91, 0.15);
}
whiteBlossom(st, -15.0, -11.5, 5.9, 0.3);
whiteBlossom(st, -11.0, -17.2, 4.3, 1.1);
st.restore();
st.restore();
}
{
const glowR = 54 + reach * 24 + Math.sin(ph * 3) * 4;
softGlow(st, lampX, lampY, glowR, [255, 210, 92], 0.60 + reach * 0.24);
softGlow(st, lampX, lampY, glowR * 0.44, [255, 245, 180], 0.78 + reach * 0.20);
const calyxX = lampX + Math.sin(lampRot) * 10.2;
const calyxY = lampY - Math.cos(lampRot) * 10.2;
st.strokeStyle = '#78B246'; st.lineWidth = 1.52; st.lineCap = 'round'; st.lineJoin = 'round';
st.beginPath();
st.moveTo(gripX - 6.2 + stemSw * 0.22, gripY + 11.4);
st.bezierCurveTo(gripX - 6.8 + stemSw * 0.12, gripY + 6.0, gripX - 3.6, gripY + 1.8, gripX, gripY);
st.bezierCurveTo(gripX + 5.8, gripY - 2.6, calyxX + 1.5, calyxY - 12.5, calyxX, calyxY);
st.stroke();
st.strokeStyle = 'rgba(248,250,166,0.78)'; st.lineWidth = 0.56;
st.beginPath();
st.moveTo(gripX, gripY - 0.4);
st.bezierCurveTo(gripX + 5.8, gripY - 3.0, calyxX + 1.5, calyxY - 12.8, calyxX, calyxY);
st.stroke();
st.save(); st.translate(pivX, pivY); st.rotate(bodyLean); st.translate(-pivX, -pivY);
const fhG = st.createLinearGradient(locWristX, locWristY + 2, locGripX + 2, locGripY - 3);
fhG.addColorStop(0, '#EEB48E'); fhG.addColorStop(0.55, '#FFE2BE'); fhG.addColorStop(1, '#FFF7D8');
const frontHandP = new Path2D(`M ${(locWristX - 0.4).toFixed(1)} ${(locWristY - 2.6).toFixed(1)} C ${(locWristX + 3.4).toFixed(1)} ${(locWristY - 4.4).toFixed(1)}, ${(locGripX - 0.6).toFixed(1)} ${(locGripY - 3.6).toFixed(1)}, ${(locGripX + 1.9).toFixed(1)} ${(locGripY - 0.8).toFixed(1)} C ${(locGripX + 2.6).toFixed(1)} ${(locGripY + 0.5).toFixed(1)}, ${(locGripX + 0.8).toFixed(1)} ${(locGripY + 1.6).toFixed(1)}, ${(locGripX - 0.8).toFixed(1)} ${(locGripY + 0.6).toFixed(1)} C ${(locGripX - 1.8).toFixed(1)} ${(locGripY + 1.8).toFixed(1)}, ${(locWristX + 3.5).toFixed(1)} ${(locWristY + 2.5).toFixed(1)}, ${(locWristX + 0.2).toFixed(1)} ${(locWristY + 2.2).toFixed(1)} Z`);
st.fillStyle = fhG; st.fill(frontHandP);
st.strokeStyle = 'rgba(192,116,86,0.52)'; st.lineWidth = 0.42;
st.beginPath(); st.moveTo(locWristX + 4.4, locWristY - 0.8); st.quadraticCurveTo(locGripX - 1.4, locGripY - 0.9, locGripX + 0.6, locGripY + 0.4); st.stroke();
st.strokeStyle = 'rgba(255,248,192,0.88)'; st.lineWidth = 0.65;
st.beginPath(); st.moveTo(locWristX + 0.5, locWristY - 2.8); st.quadraticCurveTo(locGripX - 1.2, locGripY - 3.4, locGripX + 1.6, locGripY - 1.0); st.stroke();
st.restore();
st.save(); st.translate(lampX, lampY); st.rotate(lampRot);
const lg = st.createRadialGradient(0, 1.5, 1.5, 0, 1, 14.0);
lg.addColorStop(0, '#FFFFF6'); lg.addColorStop(0.46, '#FFE382'); lg.addColorStop(0.82, '#F4AC46'); lg.addColorStop(1, '#E2882E');
st.fillStyle = lg;
st.beginPath(); st.moveTo(0, -10.5);
st.bezierCurveTo(13.8, -9, 14.8, 6.2, 0, 13.8);
st.bezierCurveTo(-14.8, 6.2, -13.8, -9, 0, -10.5); st.fill();
st.strokeStyle = 'rgba(222,128,38,0.48)'; st.lineWidth = 0.72;
st.beginPath(); st.ellipse(0, 0.8, 5.5, 11.4, 0, 0, TAU); st.stroke();
st.fillStyle = '#FFFFF6'; st.beginPath(); st.arc(0, 11.2, 1.6, 0, TAU); st.fill();
st.strokeStyle = '#86BC4E'; st.lineWidth = 0.95;
st.beginPath();
st.moveTo(0, -10.6); st.bezierCurveTo(-4.6, -13.6, -8.6, -10.5, -7.2, -7.8);
st.moveTo(0, -10.6); st.bezierCurveTo(4.6, -13.6, 8.6, -10.5, 7.2, -7.8);
st.stroke();
st.fillStyle = '#92C654';
poly(st, [[-4.8, -9.2], [0, -12.0], [4.8, -9.2], [2.4, -7.6], [-2.4, -7.6]]); st.fill();
st.restore();
for (let i = 0; i < 14; i++) {
const sp = ((i / 14) + (u / CYC) * 2) % 1;
const ang = i * 2.1 + sp * 4.2;
const sx = lampX + Math.cos(ang) * (9 + sp * 19), sy = lampY + 4 + Math.sin(ang) * 6 - sp * 17;
const sal = Math.sin(sp * Math.PI) * (0.68 + reach * 0.32);
st.fillStyle = `rgba(255,248,188,${sal.toFixed(3)})`;
st.beginPath(); st.arc(sx, sy, 0.7 + (1 - sp) * 1.15, 0, TAU); st.fill();
}
}
const deerTorsoSp = sprite('ss09_deer_torso_v11', 208, 158, g => {
softGlow(g, 110, 64, 86, [255, 226, 140], 0.32);
for (const [px, py, sc] of [[10, 116, 0.96], [62, 111, 1.08]]) {
const paw = dense([[px, py + 14], [px + 12 * sc, py - 9 * sc], [px + 48 * sc, py - 15 * sc], [px + 66 * sc, py + 4 * sc], [px + 22 * sc, py + 16 * sc]], 5);
const pg = g.createLinearGradient(px, py - 14, px + 54, py + 15);
pg.addColorStop(0, '#FFFDF4'); pg.addColorStop(0.52, '#EFECE4'); pg.addColorStop(1, '#A6C6D6');
g.fillStyle = pg; poly(g, paw); g.fill();
for (let f = 0; f < 10; f++) {
const fq = f / 9;
featherTuft(g, px + 14 + fq * 42, py - 7 + fq * 4, 2.75 - fq * 0.25, 18 * sc, 5.5, 0.12, f % 2 ? 'rgba(255,252,240,0.75)' : 'rgba(156,194,210,0.48)');
}
bristle(g, [[px + 2, py + 6], [px + 18, py - 9], [px + 48, py - 14]], 5.2, '#FFF5BE', 0.90, 10, px + 9);
for (const [tx, ty] of [[px + 7, py + 12], [px + 17, py + 14], [px + 28, py + 13]]) {
inkStroke(g, [[tx, ty], [tx + 10, ty - 7], [tx + 19, ty - 9]], 1.4, 1.1, 0.4, 'rgba(116,156,174,0.52)');
}
}
const body = dense([[208, 10], [146, 17], [92, 38], [62, 68], [55, 98], [68, 118], [110, 126], [208, 128]], 6);
const bg2 = g.createLinearGradient(62, 18, 198, 126);
bg2.addColorStop(0, '#FFFDF5'); bg2.addColorStop(0.46, '#F2EEE4'); bg2.addColorStop(1, '#9EC2D4');
g.fillStyle = bg2; poly(g, body); g.fill();
g.save(); poly(g, body); g.clip();
for (const [pts, w0, col] of [
[[[90, 52], [144, 40], [186, 62], [206, 98]], 26, 'rgba(124,174,196,0.38)'],
[[[78, 84], [130, 72], [172, 94], [198, 126]], 26, 'rgba(98,152,178,0.42)'],
[[[96, 38], [150, 26], [202, 34]], 18, 'rgba(250,214,132,0.38)']
]) inkStroke(g, dense(pts, 6), w0 * 0.6, w0, w0 * 0.85, col);
for (let i = 0; i < 92; i++) {
const u0 = rnd(i, 21), v0 = rnd(i, 22);
const fx = 64 + u0 * 140;
const archY = 18 + (1 - u0) * 26 - Math.sin(u0 * Math.PI) * 9;
const fy = archY + v0 * 96;
const ang = (u0 < 0.28) ? (1.25 - u0 * 1.4) : (-0.18 + u0 * 0.65 + v0 * 0.38);
const len = 22 + rnd(i, 23) * 14, wid = 5.2 + rnd(i, 24) * 3.4;
const col = v0 < 0.22 ? (i % 2 ? 'rgba(255,250,220,0.82)' : 'rgba(250,214,126,0.62)')
: v0 < 0.56 ? (i % 3 === 0 ? 'rgba(142,188,208,0.50)' : 'rgba(252,250,242,0.78)')
: (i % 2 ? 'rgba(116,166,190,0.52)' : 'rgba(236,244,246,0.68)');
featherTuft(g, fx, fy, ang, len, wid, 0.14, col);
}
bristle(g, [[86, 46], [142, 34], [198, 48]], 14, '#FFFDF4', 0.58, 12, 81);
bristle(g, [[78, 72], [134, 62], [186, 86]], 14, '#8CBAD0', 0.44, 11, 83);
g.restore();
bristle(g, [[66, 64], [58, 92], [68, 116]], 7.8, '#FCE28E', 0.84, 11, 89);
for (let i = 0; i < 12; i++) {
const q = i / 11, cx = 63 - Math.sin(q * Math.PI) * 6, cy = 64 + q * 48;
featherTuft(g, cx + 3, cy, 1.28 - q * 0.32, 10.5 + (i % 3) * 2.2, 5.4, 0.22, i % 2 ? 'rgba(255,253,242,0.88)' : 'rgba(252,226,146,0.82)');
}
bristle(g, [[92, 38], [146, 17], [206, 10]], 7.2, '#FAD06C', 0.85, 12, 71);
});
const deerHeadSp = sprite('ss09_deer_head_v11', 240, 162, g => {
softGlow(g, 88, 92, 72, [255, 222, 132], 0.36);
const backAntlers = [
[[130, 58], [162, 34], [202, 22], [234, 4]],
[[152, 42], [146, 18], [153, 3]],
[[184, 28], [195, 7]]
];
for (const pts of backAntlers) {
const sm = dense(pts, 6);
inkStroke(g, sm, 9.2, 6.0, 2.6, '#C88E46');
inkStroke(g, sm.map(([x, y]) => [x - 1.0, y - 1.0]), 5.0, 3.2, 1.4, '#FDECA8');
}
const headNeck = dense([
[222, 43], [168, 53], [124, 58], [93, 64], [74, 79], [52, 97], [35, 110], [31, 116],
[37, 123], [54, 121], [74, 114], [102, 105], [142, 113], [182, 127], [222, 125]
], 6);
const hg = g.createLinearGradient(32, 82, 212, 118);
hg.addColorStop(0, '#FFFDF6'); hg.addColorStop(0.50, '#F5F0E6'); hg.addColorStop(1, '#BED6E2');
g.fillStyle = hg; poly(g, headNeck); g.fill();
g.save(); poly(g, headNeck); g.clip();
softGlow(g, 52, 112, 24, [255, 232, 162], 0.55);
inkStroke(g, dense([[104, 86], [156, 80], [216, 94]], 5), 14, 24, 28, 'rgba(132,178,198,0.36)');
for (let i = 0; i < 44; i++) {
const u0 = rnd(i, 31), v0 = rnd(i, 32);
const fx = 94 + u0 * 120, fy = 52 + v0 * 68;
const ang = -0.10 + u0 * 0.26 + (v0 - 0.5) * 0.24;
const col = v0 < 0.28 ? (i % 2 ? 'rgba(255,250,220,0.80)' : 'rgba(250,212,124,0.58)')
: (i % 3 === 0 ? 'rgba(144,188,206,0.48)' : 'rgba(250,250,244,0.74)');
featherTuft(g, fx, fy, ang, 18 + rnd(i, 33) * 10, 4.8 + rnd(i, 34) * 2.6, 0.12, col);
}
g.restore();
bristle(g, [[78, 112], [106, 105], [146, 114], [182, 126]], 6.8, '#FCE28E', 0.82, 10, 93);
for (let i = 0; i < 12; i++) {
const q = i / 11, nx = mix(102, 176, q), ny = mix(105, 124, q);
featherTuft(g, nx, ny - 1.5, 0.34 + q * 0.22, 12 + (i % 3) * 2.5, 4.8, 0.14, i % 2 ? 'rgba(255,253,244,0.9)' : 'rgba(252,226,142,0.85)');
}
bristle(g, [[33, 111], [62, 88], [94, 63], [148, 54], [202, 46]], 6.6, '#FACC66', 0.85, 12, 73);
bristle(g, [[34, 110], [64, 87], [96, 62], [150, 53]], 3.6, '#FFFFF4', 0.95, 9, 74);
g.save();
g.globalCompositeOperation = 'destination-out';
const fadeG = g.createLinearGradient(166, 0, 222, 0);
fadeG.addColorStop(0, 'rgba(0,0,0,0)'); fadeG.addColorStop(0.55, 'rgba(0,0,0,0.45)'); fadeG.addColorStop(1, 'rgba(0,0,0,1)');
g.fillStyle = fadeG; g.fillRect(166, 38, 62, 98);
g.restore();
const nsG = g.createLinearGradient(31, 111, 41, 120);
nsG.addColorStop(0, '#E2B6A2'); nsG.addColorStop(1, '#A67E6E');
g.fillStyle = nsG;
poly(g, dense([[31.5, 114.5], [35, 111.5], [40.5, 113.5], [38.5, 119.5], [33, 119]], 3)); g.fill();
inkStroke(g, dense([[39.5, 120.2], [54, 117.5], [68.5, 108.5]], 4), 0.55, 0.95, 0.45, 'rgba(106,78,66,0.85)');
softGlow(g, 80, 88, 13.5, [246, 142, 112], 0.58);
inkStroke(g, dense([[64.5, 96.2], [77.5, 92.2], [91.5, 82.5]], 5), 0.65, 2.35, 0.55, '#2C1B16');
for (const [ex, ey, dx, dy] of [[69, 95.0, -3.4, 2.4], [75, 93.2, -3.0, 2.7], [81, 90.2, -2.4, 2.6], [86.5, 86.5, -1.8, 2.3]]) {
inkStroke(g, [[ex, ey], [ex + dx, ey + dy]], 0.85, 0.6, 0.2, '#2C1B16');
}
for (const [mx, my, rx, ry, rot, c, s] of [
[81, 76.5, 5.8, 2.0, -0.52, 'rgba(102,168,198,0.78)', 5],
[68.5, 83.0, 4.2, 1.5, -0.58, 'rgba(102,168,198,0.68)', 7],
[94.5, 81.5, 5.0, 1.8, -0.42, 'rgba(248,196,88,0.78)', 6],
[103, 77.0, 4.2, 1.5, -0.38, 'rgba(248,196,88,0.62)', 8]
]) gouache(g, mx, my, rx, ry, rot, c, s, 0.10);
inkStroke(g, [[93, 63], [91, 45]], 4.6, 3.0, 1.0, '#FFF2B6');
const frontAntlers = [
[[106, 62], [83, 41], [75, 19], [88, 2]],
[[81, 37], [55, 27], [43, 10]],
[[79, 21], [104, 9], [123, 2]],
[[112, 58], [136, 40], [168, 26], [196, 12]]
];
for (const pts of frontAntlers) {
const sm = dense(pts, 6);
inkStroke(g, sm, 9.6, 6.4, 2.6, '#D49A4C');
inkStroke(g, sm.map(([x, y]) => [x - 1.1, y - 1.1]), 5.4, 3.4, 1.4, '#FFF7C8');
bristle(g, sm, 4.4, '#B47834', 0.38, 5, 501);
}
for (let i = 0; i < 15; i++) {
gouache(g, 94 + i * 3.8, 63 - i * 1.9 + (i % 2) * 2.2, 3.9, 1.9, -0.5, i % 2 ? '#4E8C3C' : '#9ACE4E', i + 400, 0.16);
}
for (const [fx, fy, fr] of [[47, 15, 7.6], [84, 12, 9.0], [116, 11, 7.8], [150, 13, 7.4], [188, 12, 8.2], [220, 14, 8.6], [230, 30, 7.0]]) {
whiteBlossom(g, fx, fy, fr, fx * 0.13);
}
});
const deerEarSp = sprite('ss09_deer_ear_v10', 82, 56, g => {
const ear = dense([[8, 41], [34, 17], [72, 7], [76, 12], [51, 41], [16, 47]], 5);
const eg = g.createLinearGradient(8, 43, 74, 9);
eg.addColorStop(0, '#F5F6F0'); eg.addColorStop(0.48, '#86B8D0'); eg.addColorStop(1, '#609AB6');
g.fillStyle = eg; poly(g, ear); g.fill();
featherTuft(g, 18, 40, -0.46, 38, 10.5, 0.08, 'rgba(250,208,112,0.74)');
featherTuft(g, 24, 42, -0.38, 28, 7.5, 0.10, 'rgba(255,248,214,0.78)');
bristle(g, [[10, 40], [41, 15], [72, 8]], 4.8, '#FCE48E', 0.92, 8, 88);
});
{
const torsoY = 10 + Math.sin(ph + 0.8) * 2.2;
st.drawImage(deerTorsoSp, 334, torsoY, 208, 158);
for (let i = 0; i < 22; i++) {
const gx = 352 + i * 7.4, gy = 145 - Math.min(15, i * 0.85) + (i % 2) * 1.6;
featherTuft(st, gx, gy, -1.35 + Math.sin(ph * 2 + i) * 0.1, 6.2, 2.2, 0.12, i % 2 ? '#E8EE78' : '#8CC048');
}
for (let i = 0; i < 16; i++) {
const q = i / 15, mx = mix(430, 536, q), my = torsoY + mix(38, 12, q);
const wv = Math.sin(ph * 2 - 2.6 - q * 4.0) * 0.09;
featherTuft(st, mx, my, -0.24 + wv, 14 + (i % 3) * 3, 3.8, 0.12, i % 2 ? '#F8CB64' : '#FFF9E0');
}
const ndx = 33 - 188, ndy = 116 - 90;
const noseX = deerPivX + ndx * Math.cos(neckRot) - ndy * Math.sin(neckRot);
const noseY = deerPivY + ndx * Math.sin(neckRot) + ndy * Math.cos(neckRot);
st.save(); st.translate(deerPivX, deerPivY); st.rotate(neckRot); st.translate(-188, -90);
const vineSw = Math.sin(ph - 0.6) * 7.8 - neckRot * 42;
st.strokeStyle = '#84B84C'; st.lineWidth = 1.35;
st.beginPath(); st.moveTo(46, 15); st.bezierCurveTo(21 + vineSw, 42, 48 + vineSw * 0.6, 62, 94, 62); st.stroke();
for (const [vx, vy, ang] of [[31 + vineSw * 0.7, 33, -0.6], [42 + vineSw * 0.8, 46, -0.3], [58 + vineSw * 0.5, 56, 0.2]]) {
gouache(st, vx - 3, vy - 2, 4.4, 1.9, ang, '#9ED252', 61, 0.15);
}
whiteBlossom(st, 35 + vineSw * 0.72, 36, 7.4, 0.4);
whiteBlossom(st, 46 + vineSw * 0.82, 47, 6.6, 1.2);
st.drawImage(deerHeadSp, 0, 0, 240, 162);
softGlow(st, 40, 116, 30, [255, 216, 100], 0.28 + reach * 0.44);
for (let i = 0; i < 24; i++) {
const q = i / 23;
const mx = mix(40, 198, q), my = q < 0.42 ? mix(105, 62, q / 0.42) : mix(62, 46, (q - 0.42) / 0.58);
const wv = Math.sin(ph * 2 - q * 5.2) * 0.10;
featherTuft(st, mx, my, -0.56 + q * 0.34 + wv, 10 + (i % 3) * 2.6, 3.0, -0.08, i % 2 ? '#FAD06A' : '#FFFDF0');
}
const earRot = Math.sin(ph * 2 + 0.4) * 0.14 - reach * 0.09;
st.save(); st.translate(116, 71); st.rotate(earRot); st.translate(-10, -41);
st.drawImage(deerEarSp, 0, 0, 82, 56);
st.restore();
st.restore();
const breathMist = Math.pow(reach, 1.25);
if (breathMist > 0.04) {
softGlow(st, (noseX + lampX) * 0.5, (noseY + lampY) * 0.5, 30, [255, 232, 144], breathMist * 0.46);
for (let i = 0; i < 18; i++) {
const bp = ((i / 18) + (u / CYC) * 2) % 1;
const bx = noseX - 3 - bp * 27 + Math.sin(bp * 7 + i) * 5;
const by = noseY + 2 + Math.sin(i * 1.9) * 6 * bp - bp * bp * 14;
const bal = Math.sin(bp * Math.PI) * breathMist * 0.94;
st.fillStyle = `rgba(255,246,184,${bal.toFixed(3)})`;
st.beginPath(); st.arc(bx, by, 0.8 + (1 - bp) * 1.35, 0, TAU); st.fill();
}
}
}
const CANOPY_CLUSTERS = [
['ss09_cp0_v10', 54, 17, 124, 56, 32, 10, [[82, 22, 7.0], [96, 32, 5.6], [42, 18, 6.0]]],
['ss09_cp1_v10', 166, 13, 126, 48, 30, 50, [[142, 18, 6.4], [198, 13, 6.8]]],
['ss09_cp2_v10', 274, 13, 106, 46, 24, 90, [[252, 24, 6.4], [294, 12, 6.6]]],
['ss09_cp3_v10', 474, 15, 136, 48, 28, 130, [[444, 13, 7.4], [492, 23, 8.0], [510, 14, 7.0]]]
];
for (let ci = 0; ci < CANOPY_CLUSTERS.length; ci++) {
const [ckey, cx, cy, sw, sh, cnt, sb, fls] = CANOPY_CLUSTERS[ci];
const cSp = sprite(ckey, sw, sh, g => {
g.strokeStyle = 'rgba(42,66,46,0.72)'; g.lineWidth = 1.1;
g.beginPath(); g.moveTo(sw * 0.15, 2); g.quadraticCurveTo(sw * 0.5, sh * 0.42, sw * 0.85, sh * 0.65);
g.moveTo(sw * 0.75, 2); g.quadraticCurveTo(sw * 0.45, sh * 0.35, sw * 0.25, sh * 0.58); g.stroke();
for (let i = 0; i < cnt; i++) {
const lx = 10 + rnd(sb + i, 1) * (sw - 20), ly = 5 + rnd(sb + i, 2) * (sh - 14);
const col = i % 4 === 0 ? '#F4F890' : i % 3 === 0 ? '#B6E056' : i % 2 ? '#78B646' : '#326E3E';
featherTuft(g, lx - 4, ly - 3, 0.75 + (rnd(sb + i, 3) - 0.5) * 0.9, 13.5, 6.6, 0.12, col);
}
for (const [fx, fy, fr] of fls) whiteBlossom(g, fx - (cx - sw * 0.5), fy - (cy - sh * 0.5), fr, fx * 0.1);
});
const cSw = Math.sin(ph - ci * 0.7) * 9.0 + Math.sin(ph * 2 - ci * 0.9) * 3.4;
st.save(); st.translate(cx + cSw, cy + Math.cos(ph - ci * 0.7) * 2.4);
st.rotate(cSw * 0.008);
st.drawImage(cSp, -sw * 0.5, -sh * 0.5, sw, sh);
st.restore();
}
for (let i = 0; i < POLLEN.length; i++) {
const [rx, ry, rz, off] = POLLEN[i];
const p = (ry + u / CYC) % 1;
const px = 22 + rx * 498 + (p - 0.5) * 58 + Math.sin(p * TAU + off) * 12;
const py = 196 - p * 178;
const al = Math.sin(p * Math.PI) * (0.46 + 0.50 * (0.5 + 0.5 * Math.sin(ph * 3 + off)));
if (al < 0.04) continue;
if (i % 5 === 0) softGlow(st, px, py, 6.0 + rz * 6.0, [255, 238, 156], al * 0.36);
st.fillStyle = `rgba(255,244,168,${al.toFixed(3)})`;
st.beginPath(); st.arc(px, py, 0.85 + rz * 1.45, 0, TAU); st.fill();
}
const fgLeft = sprite('ss09_fg_left_v10', 142, 112, g => {
for (let i = 0; i < 18; i++) {
const lx = 2 + i * 7.4, h0 = 36 + (i % 4) * 16, bend = (i % 3 - 1) * 6.5;
inkStroke(g, [[lx, 112], [lx + 7 + bend * 0.4, 112 - h0 * 0.5], [lx + 15 + bend, 112 - h0]], 5.2, 3.2, 0.6, i % 3 === 0 ? '#5C984A' : i % 2 ? '#245E56' : '#113C48');
}
for (const [fx, fy, fr] of [[24, 34, 9.8], [48, 56, 11.0], [22, 85, 16.5], [65, 82, 9.0], [98, 72, 7.5], [75, 48, 6.5]]) {
whiteBlossom(g, fx, fy, fr, fx * 0.15, true);
}
});
const fgRight = sprite('ss09_fg_right_v10', 128, 90, g => {
for (let i = 0; i < 16; i++) {
const lx = 122 - i * 7.2, h0 = 34 + (i % 3) * 15, bend = (i % 3 - 1) * 5.5;
inkStroke(g, [[lx, 90], [lx - 7 + bend * 0.4, 90 - h0 * 0.5], [lx - 15 + bend, 90 - h0]], 5.4, 3.2, 0.6, i % 2 ? '#12404C' : '#2C6850');
}
for (const [fx, fy, fr] of [[56, 52, 11.0], [88, 36, 9.6], [104, 62, 13.0], [32, 66, 7.6]]) {
whiteBlossom(g, fx, fy, fr, fx * 0.17, true);
}
});
const fgSwL = Math.sin(ph + 0.3) * 12.2 + Math.sin(ph * 2 + 0.5) * 3.2;
const fgSwR = Math.sin(ph + 1.9) * 11.6 + Math.sin(ph * 2 + 1.4) * 3.0;
st.save(); st.translate(-14 + fgSwL, 104); st.rotate(fgSwL * 0.006);
st.drawImage(fgLeft, 0, 0, 142, 112); st.restore();
st.save(); st.translate(430 + fgSwR, 124); st.rotate(fgSwR * 0.006);
st.drawImage(fgRight, 0, 0, 128, 90); st.restore();
}, (gl, prg) => {
gl.uniform2f(gl.getUniformLocation(prg, 'u_face'), faceWX, faceWY);
gl.uniform2f(gl.getUniformLocation(prg, 'u_hand'), (gripX + lampX) * 0.5, (gripY + lampY) * 0.5 - 5.0);
gl.uniform2f(gl.getUniformLocation(prg, 'u_deer'), deerEyeWX, deerEyeWY);
gl.uniform2f(gl.getUniformLocation(prg, 'u_rabbit'), 98.0, 125.0);
gl.uniform2f(gl.getUniformLocation(prg, 'u_lamp'), lampX, lampY);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
