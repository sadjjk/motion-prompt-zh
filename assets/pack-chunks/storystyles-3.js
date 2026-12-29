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
const GOLDLEAF_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.03+vec2(1.7,2.9);a*=0.5;}return v;}
vec3 foilVoronoi(vec2 p){
vec2 ip=floor(p), fp=fract(p);
float md=8.0, md2=8.0; vec2 mr=vec2(0.0);
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 g=vec2(float(i),float(j));
  vec2 o=h22(ip+g);
  vec2 r=g+o-fp;
  float d=dot(r,r);
  if(d<md){md2=md;md=d;mr=o;}else if(d<md2){md2=d;}
}
return vec3(sqrt(md2)-sqrt(md), mr);
}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
float yt=p.y/208.0;

// 1. 日本画矿物排笔丝绢水波底：顶部浅奶油鹅黄横丝绢 -> 中下清透白群粉青至湖蓝细密排笔水纹
vec3 silk=mix(vec3(0.96,0.94,0.77),vec3(0.86,0.90,0.78),smoothstep(0.0,0.36,yt));
silk=mix(silk,vec3(0.67,0.84,0.89),smoothstep(0.32,0.66,yt));
silk=mix(silk,vec3(0.41,0.70,0.84),smoothstep(0.62,1.0,yt));
float hStroke=fbm(vec2(p.x*0.022+0.22*cos(u_phase),p.y*0.85));
float fineSilk=n2(vec2(p.x*0.05,p.y*2.4));
float wave1=sin(p.y*1.65+fbm(p*vec2(0.028,0.22))*4.0-u_phase*2.0);
float wave2=sin(p.y*3.10+n2(p*vec2(0.04,0.35))*3.2+u_phase*2.0);
float wLine=smoothstep(0.54,0.96,wave1)*0.7+smoothstep(0.68,0.98,wave2)*0.35;
float sweep=0.5+0.5*sin(p.x*0.016-u_phase);
silk+=(hStroke-0.5)*0.075+(fineSilk-0.5)*0.032;
silk=mix(silk,vec3(0.95,0.95,0.88),wLine*smoothstep(0.22,0.82,yt)*(0.32+0.28*sweep));
silk=mix(silk,vec3(0.95,0.91,0.73),smoothstep(0.58,0.90,fbm(vec2(p.x*0.014,p.y*0.13)))*(1.0-yt*0.50)*0.38);

// 2. 手工贴碎金箔与砂子云母无骨扇形屏风（圆心 (264,368), R_out=358, R_in=213）
vec2 fc=vec2(264.0,368.0), d=p-fc;
float r=length(d), ang=atan(d.y,d.x);
float deckle=(fbm(p*0.35)-0.5)*0.85;
float rOut=358.5+deckle, rIn=213.0-deckle;
float a0=-2.280+deckle*0.002, a1=-0.862-deckle*0.002;
vec3 col=silk;
if(r>rIn&&r<rOut&&ang>a0&&ang<a1){
  float edge=min(min(r-rIn,rOut-r),min(ang-a0,a1-ang)*r);
  vec2 wp=p+vec2(fbm(p*0.13),fbm(p*0.13+4.2))*5.2;
  vec3 fv1=foilVoronoi(wp*0.15);
  vec3 fv2=foilVoronoi(wp*0.44+3.7);
  float mott=fbm(p*0.09+2.1);
  float crumple=fbm(p*0.26+1.5);
  float fine=fbm(p*0.82+6.3);
  // 传统贴金箔微弱方形搭接箔足（Haku-ashi）
  vec2 leafGrid=fract((p+vec2(fbm(p*0.05)*3.0))/54.0);
  float hakuSeam=smoothstep(0.035,0.0,min(leafGrid.x,leafGrid.y))*0.16;

  float tone=clamp(fv1.y*0.28+fv2.z*0.26+mott*0.26+crumple*0.34+fine*0.16,0.0,1.0);
  vec3 gold=mix(vec3(0.71,0.55,0.30),vec3(0.91,0.80,0.52),smoothstep(0.14,0.54,tone));
  gold=mix(gold,vec3(0.99,0.93,0.75),smoothstep(0.54,0.86,tone));
  float flakeEdge=smoothstep(0.08,0.01,fv2.x)*0.48+smoothstep(0.07,0.01,fv1.x)*0.38+hakuSeam;
  gold=mix(gold,vec3(1.0,0.97,0.84),clamp(flakeEdge*0.44,0.0,0.52));
  // 强化天然茶金云母氧化碎箔斑（复刻原画 207 浓郁古雅碎金箔质感）
  float patina=smoothstep(0.52,0.86,crumple*0.58+mott*0.22+fine*0.20)*(1.0-tone*0.55);
  gold=mix(gold,vec3(0.60,0.45,0.23),patina*0.58);

  // 6.4s 各向异性黄金镜面流光扫掠 + 云母微晶闪烁
  float lightAng=-1.5708+0.74*sin(u_phase);
  float facetTilt=(fv1.z-0.5)*0.25+(fv2.y-0.5)*0.20+(crumple-0.5)*0.16;
  float mainSheen=exp(-pow((ang+facetTilt-lightAng)/0.26,2.0));
  float wideGlow=exp(-pow((ang-lightAng)/0.50,2.0));
  float subAng=-1.5708-0.60*cos(u_phase);
  float subSheen=exp(-pow((ang+facetTilt*0.7-subAng)/0.28,2.0))*0.42;

  gold*=0.92+0.21*wideGlow+0.10*subSheen;
  gold=mix(gold,vec3(1.0,0.98,0.88),clamp(mainSheen*0.70+subSheen*0.36,0.0,0.84));

  vec2 cell=floor(p/1.25);
  vec2 rc=h22(cell);
  float spk=pow(max(0.0,sin(u_phase*2.0+rc.x*25.0+rc.y*19.0)),16.0)*step(0.80,rc.y);
  gold+=vec3(0.50,0.44,0.28)*spk*(0.42+0.90*wideGlow);

  float rim=smoothstep(1.6,0.2,edge);
  gold=mix(gold,vec3(0.82,0.68,0.42),rim*0.26);
  col=mix(col,gold,smoothstep(0.0,1.2,edge));
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const MINERAL_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_face;
uniform vec2 u_bird;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<3;i++){v+=a*n2(p);p=p*2.06+2.3;a*=0.5;}return v;}
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 lp=uv*vec2(539.0,208.0), px=1.0/u_res;

// 1. 少女眼眸唇鼻与青燕头部超清焦点保护（中心 100% 纤毫毕现，外围花卉衣纹融入和纸水彩微渗染）
float fk=smoothstep(18.0,38.0,length(lp-u_face));
float bk=smoothstep(10.0,24.0,length(lp-u_bird));
float softMask=fk*(0.35+0.65*bk);

vec2 fibJit=(vec2(fbm(lp*1.85),fbm(lp*1.85+6.7))-0.5)*0.52*softMask;
vec2 sUV=clamp(uv+fibJit*vec2(1.0/539.0,1.0/208.0),vec2(0.001),vec2(0.999));
vec3 c0=texture(u_tex,sUV).rgb;
vec3 cN=0.25*(texture(u_tex,clamp(sUV+vec2(px.x,0.0),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV-vec2(px.x,0.0),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV+vec2(0.0,px.y),0.001,0.999)).rgb+
              texture(u_tex,clamp(sUV-vec2(0.0,px.y),0.001,0.999)).rgb);
vec3 col=mix(c0,cN,0.28*softMask);

// 2. 金箔屏风温暖黄金环境光向少女侧颜轮廓与青燕白羽的柔和漫射
vec3 wideG=0.25*(texture(u_tex,clamp(uv+px*4.5,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv-px*4.5,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv+vec2(px.x,-px.y)*4.5,0.002,0.998)).rgb+
                 texture(u_tex,clamp(uv+vec2(-px.x,px.y)*4.5,0.002,0.998)).rgb);
float goldBounce=max(0.0,wideG.r*0.55+wideG.g*0.45-wideG.b*0.75)*max(0.0,dot(wideG-col,vec3(0.33)));
col+=vec3(1.0,0.90,0.66)*goldBounce*0.42;

// 3. 天然岩彩矿物细砂（群青花瓣与石绿剑叶上更明显）+ 和纸长纤维与云母微晶闪烁
float blueRich=clamp(col.b-max(col.r,col.g)*0.75,0.0,1.0);
float mineralSand=(n2(lp*3.4)-0.5)*(0.022+0.048*blueRich)*(0.35+0.65*fk);
float washi=(fbm(vec2(lp.x*0.55,lp.y*2.1))-0.5)*0.018+(fbm(lp*1.1)-0.5)*0.015;
float mica=pow(max(0.0,sin(u_phase*2.0+h12(floor(lp*1.4))*31.4)),18.0)*step(0.86,h12(floor(lp*1.4)+7.1));
col+=mineralSand+washi*(0.45+0.55*fk)+vec3(0.24,0.22,0.17)*mica*(0.35+0.65*blueRich)*fk;

// 温润古典和纸色调微调
col=mix(col,col*vec3(1.012,1.004,0.985),0.45);
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const GOLD_FLAKES = Array.from({ length: 34 }, (_, i) => [rnd(i, 1), rnd(i, 2), 0.9 + rnd(i, 3) * 1.5, rnd(i, 4) * TAU]);
function drawNaturalIris(g, cx, cy, sc, flip = 1) {
g.save(); g.translate(cx, cy); g.scale(sc * flip, sc);
g.fillStyle = '#6D8E66'; poly(g, [[-4.5, 4], [-7.5, 23], [0, 37], [6.5, 23], [4.5, 4]]); g.fill();
g.fillStyle = '#D2DBB0';
g.beginPath(); g.moveTo(-4.5, 4); g.quadraticCurveTo(-5, 16, -0.5, 25); g.quadraticCurveTo(3, 15, 3.8, 4); g.closePath(); g.fill();
for (const [dx, dy, rot, sx, sy, cTop, cMid, cBase] of [
[-8.5, -1, -0.22, 1.02, 1.18, '#9DA2F8', '#5650DA', '#31279E'],
[9.0, -1, 0.26, 0.98, 1.12, '#A6ACF9', '#605AE2', '#382EA8'],
[-0.5, -3, -0.04, 1.12, 1.26, '#8B90F2', '#4942CE', '#281F92']
]) {
g.save(); g.translate(dx, dy); g.rotate(rot); g.scale(sx, sy);
const sg = g.createLinearGradient(-4, -36, 4, 6);
sg.addColorStop(0, cTop); sg.addColorStop(0.38, cMid); sg.addColorStop(1, cBase);
g.fillStyle = sg;
g.beginPath(); g.moveTo(0, 6);
g.bezierCurveTo(-4.5, 0, -11.0, -8, -9.2, -17);
g.bezierCurveTo(-11.5, -25, -5.5, -32, 0.8, -36);
g.bezierCurveTo(6.5, -32, 10.2, -24, 8.2, -15);
g.bezierCurveTo(10.0, -7, 4.8, 0, 0, 6);
g.fill();
g.fillStyle = 'rgba(196,204,255,0.46)';
g.beginPath(); g.moveTo(-9.2, -17); g.bezierCurveTo(-11.5, -25, -5.5, -32, 0.8, -36);
g.bezierCurveTo(-2.5, -29, -4.8, -21, -5.2, -12); g.closePath(); g.fill();
g.strokeStyle = 'rgba(26,16,104,0.38)'; g.lineWidth = 0.42;
for (const vx of [-2.4, 0, 2.4]) {
g.beginPath(); g.moveTo(vx * 0.3, 5); g.quadraticCurveTo(vx * 1.3, -15, vx * 0.5, -33); g.stroke();
}
g.restore();
}
for (const dir of [-1, 1]) {
g.fillStyle = 'rgba(218,224,255,0.86)';
g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(dir * 8, -9, dir * 15, -4);
g.quadraticCurveTo(dir * 8, -1, 0, 4); g.fill();
}
for (const [dir, rot, scX, scY] of [[-1, -0.14, 1.02, 1.10], [1, 0.04, 1.12, 0.96]]) {
g.save(); g.scale(dir * scX, scY); g.rotate(rot);
const lg = g.createLinearGradient(2, -4, 38, 25);
lg.addColorStop(0, '#E8EDFF'); lg.addColorStop(0.16, '#6E6AE8');
lg.addColorStop(0.54, '#3D35BA'); lg.addColorStop(0.84, '#2A219A'); lg.addColorStop(1, '#757BEC');
g.fillStyle = lg;
g.beginPath(); g.moveTo(0, 1);
g.bezierCurveTo(8, -8, 23, -8, 33, 2);
g.bezierCurveTo(40, 8, 42, 16, 37, 21);
g.bezierCurveTo(33, 24, 29, 19, 25, 24);
g.bezierCurveTo(20, 29, 15, 23, 12, 18);
g.bezierCurveTo(8, 12, 4, 5, 0, 1);
g.fill();
g.fillStyle = 'rgba(22,12,98,0.32)';
g.beginPath(); g.moveTo(11, 4); g.quadraticCurveTo(25, 9, 32, 22); g.lineTo(25, 24); g.quadraticCurveTo(18, 12, 9, 7); g.fill();
g.strokeStyle = 'rgba(22,12,96,0.42)'; g.lineWidth = 0.40;
for (let v = -3; v <= 4; v++) {
g.beginPath(); g.moveTo(3, 1); g.quadraticCurveTo(18, -2 + v * 1.5, 34 - Math.abs(v) * 1.4, 12 + v * 2.3); g.stroke();
}
g.strokeStyle = 'rgba(255,253,246,0.86)'; g.lineWidth = 0.58;
for (const vy of [-1.8, -0.6, 0.6, 1.8]) {
g.beginPath(); g.moveTo(1.5, 1); g.quadraticCurveTo(9, -1.5 + vy, 16, 2.5 + vy * 1.5); g.stroke();
}
g.fillStyle = '#F8DC4C';
poly(g, [[1.5, 1], [8.5, -0.5], [14.5, 1.8], [8.0, 2.4]]); g.fill();
g.restore();
}
g.save(); g.translate(-3.5, 3); g.rotate(0.11);
const mg = g.createLinearGradient(0, -1, 0, 43);
mg.addColorStop(0, '#F2F5FF'); mg.addColorStop(0.15, '#6863E6');
mg.addColorStop(0.52, '#3A32B6'); mg.addColorStop(0.84, '#261D94'); mg.addColorStop(1, '#6E74EA');
g.fillStyle = mg;
g.beginPath(); g.moveTo(0, -1);
g.bezierCurveTo(6, 2, 16, 10, 19, 21);
g.bezierCurveTo(20.5, 28, 16, 35, 11, 36);
g.bezierCurveTo(7.5, 37, 5.5, 42, 0.5, 41.5);
g.bezierCurveTo(-3.5, 41, -6, 37, -10.5, 38.5);
g.bezierCurveTo(-16, 40, -20.5, 32, -18.5, 22);
g.bezierCurveTo(-17, 11, -6.5, 2, 0, -1);
g.fill();
g.fillStyle = 'rgba(18,10,92,0.32)';
g.beginPath(); g.moveTo(-4, 12); g.quadraticCurveTo(-10, 26, -9, 38); g.lineTo(-15, 36); g.quadraticCurveTo(-14, 22, -6, 11); g.fill();
g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(10, 25, 10, 36.5); g.lineTo(4.5, 40); g.quadraticCurveTo(4.5, 26, 2, 12); g.fill();
g.fillStyle = 'rgba(162,174,255,0.30)';
g.beginPath(); g.moveTo(-1, 13); g.quadraticCurveTo(-1, 28, 0.5, 41); g.lineTo(-5, 39); g.quadraticCurveTo(-4.5, 26, -2.5, 13); g.fill();
g.strokeStyle = 'rgba(18,10,90,0.44)'; g.lineWidth = 0.40;
for (let v = -6; v <= 6; v++) {
g.beginPath(); g.moveTo(v * 0.4, 5); g.quadraticCurveTo(v * 1.7, 21, v * 2.9, 37 - Math.abs(v) * 0.8); g.stroke();
}
g.strokeStyle = 'rgba(255,253,246,0.88)'; g.lineWidth = 0.58;
for (let v = -4; v <= 4; v++) {
g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(v * 0.95, 8, v * 1.65, 15.5 - Math.abs(v) * 0.8); g.stroke();
}
g.fillStyle = '#FFE04A';
poly(g, [[0, -0.5], [-1.3, 7.0], [0, 15.5], [1.3, 7.0]]); g.fill();
g.restore();
g.restore();
}
function drawIrisBud(g, cx, cy, sc) {
g.save(); g.translate(cx, cy); g.scale(sc, sc);
const bg = g.createLinearGradient(-5, -26, 5, 4);
bg.addColorStop(0, '#271E96'); bg.addColorStop(0.52, '#5852DC'); bg.addColorStop(1, '#E8EEFC');
g.fillStyle = bg;
g.beginPath(); g.moveTo(0, -27);
g.bezierCurveTo(5.8, -19, 6.8, -7, 4.0, 4);
g.lineTo(-4.0, 4); g.bezierCurveTo(-6.8, -7, -5.8, -19, 0, -27); g.fill();
g.strokeStyle = 'rgba(236,243,255,0.78)'; g.lineWidth = 0.62;
g.beginPath(); g.moveTo(-0.5, -25); g.quadraticCurveTo(-3.4, -12, -1.0, 2);
g.moveTo(1.8, -21); g.quadraticCurveTo(3.6, -10, 1.5, 2); g.stroke();
g.fillStyle = '#DAE2C8';
g.beginPath(); g.moveTo(-5.0, -6); g.quadraticCurveTo(-6.6, 8, 0, 19); g.quadraticCurveTo(2.6, 6, -5.0, -6); g.fill();
g.fillStyle = '#70926B';
g.beginPath(); g.moveTo(5.2, -8); g.quadraticCurveTo(7.0, 7, 0, 20); g.quadraticCurveTo(-3.0, 8, 5.2, -8); g.fill();
g.restore();
}
function drawDetailedSwallow(k, sx, sy, rot, sc, flapPh) {
k.save(); k.translate(sx, sy); k.rotate(rot); k.scale(sc, sc);
const upLift = 0.86 + 0.18 * Math.sin(flapPh);
const dnLift = 0.82 + 0.22 * Math.sin(flapPh - 0.5);
const sweep = Math.cos(flapPh) * 0.12;
k.save(); k.translate(-2, -2.5); k.rotate(-0.22 + sweep * 0.58); k.scale(1, upLift);
const uwG = k.createLinearGradient(8, 0, -34, -48);
uwG.addColorStop(0, '#264C8C'); uwG.addColorStop(0.55, '#1B386E'); uwG.addColorStop(1, '#132852');
k.fillStyle = uwG;
k.beginPath(); k.moveTo(10, 1);
k.bezierCurveTo(3, -17, -11, -38, -32, -52);
k.bezierCurveTo(-36, -48, -31, -32, -25, -18);
k.bezierCurveTo(-21, -9, -18, -3, -17, 1); k.closePath(); k.fill();
for (let i = 11; i >= 0; i--) {
const q = i / 11;
const ang = mix(-2.14, -1.24, Math.pow(q, 0.88));
const len = mix(54, 19, Math.pow(q, 0.76));
const rx = mix(4, -15, q), ry = -1.2;
featherTuft(k, rx, ry, ang, len + 0.9, 6.6, -0.14, 'rgba(224,238,255,0.82)');
featherTuft(k, rx, ry, ang, len, 5.5, -0.14, i % 2 ? '#19366C' : '#234686');
}
for (let row = 0; row < 2; row++) {
for (let c = 0; c < 7; c++) {
const cq = c / 6, cx0 = mix(4, -14, cq), cy0 = -3 - row * 5.2 - (1 - cq) * 4;
k.strokeStyle = 'rgba(216,232,252,0.68)'; k.lineWidth = 0.62;
k.beginPath(); k.arc(cx0, cy0, 3.2, -2.5, -0.65); k.stroke();
}
}
k.strokeStyle = 'rgba(136,178,232,0.58)'; k.lineWidth = 1.1;
k.beginPath(); k.moveTo(9.5, 0); k.bezierCurveTo(2.5, -17, -11, -37.5, -31.5, -51); k.stroke();
k.restore();
const tailW = Math.sin(flapPh - 0.8) * 1.8;
k.fillStyle = '#152C58';
k.beginPath(); k.moveTo(-12, -2.5); k.quadraticCurveTo(-36, -13, -55, -24 + tailW);
k.lineTo(-50, -20 + tailW); k.quadraticCurveTo(-32, -9, -16, 1.5); k.closePath(); k.fill();
k.beginPath(); k.moveTo(-12, 0.8); k.quadraticCurveTo(-36, -3, -58, -7 + tailW * 0.8);
k.lineTo(-53, -4 + tailW * 0.8); k.quadraticCurveTo(-33, 0, -15, 4.2); k.closePath(); k.fill();
poly(k, [[-10, -3.5], [-30, -8 + tailW * 0.3], [-25, -0.5], [-32, 2 + tailW * 0.3], [-10, 4.0]]); k.fill();
const bg = k.createLinearGradient(-16, -8, 18, 7);
bg.addColorStop(0, '#162F5E'); bg.addColorStop(0.40, '#3C69AA'); bg.addColorStop(0.76, '#1E3E78'); bg.addColorStop(1, '#142A54');
k.fillStyle = bg;
k.beginPath(); k.moveTo(-20, -1.2);
k.bezierCurveTo(-8, -9.0, 9, -8.8, 20.5, -5.0);
k.bezierCurveTo(25.8, -3.6, 28.2, -0.4, 27.2, 2.8);
k.bezierCurveTo(20, 7.8, 2, 9.2, -15, 4.4); k.closePath(); k.fill();
softGlow(k, 2, -4.5, 11, [126, 176, 232], 0.35);
const bellyG = k.createLinearGradient(-12, 1, 14, 9);
bellyG.addColorStop(0, '#EAE0CE'); bellyG.addColorStop(0.45, '#FCF6E8'); bellyG.addColorStop(1, '#F2E8D4');
k.fillStyle = bellyG;
k.beginPath(); k.moveTo(-15, 3.0);
k.bezierCurveTo(-3, 9.8, 11.5, 9.4, 19.2, 4.0);
k.bezierCurveTo(13, 0.8, 1, 0.2, -15, 3.0); k.fill();
const thG = k.createRadialGradient(22, 2.0, 1, 21, 2.2, 8.5);
thG.addColorStop(0, '#F26E40'); thG.addColorStop(1, '#D24A28');
k.fillStyle = thG;
k.beginPath(); k.moveTo(14.2, 4.0); k.quadraticCurveTo(22.8, 6.4, 27.0, 1.8);
k.quadraticCurveTo(23.5, -1.0, 19.5, 0.6); k.quadraticCurveTo(16.5, 1.8, 14.2, 4.0); k.fill();
k.beginPath(); k.ellipse(24.8, -2.8, 2.5, 1.25, 0.22, 0, TAU); k.fill();
k.fillStyle = '#1E1F26';
poly(k, [[26.6, -1.2], [31.8, 0.8], [26.0, 1.8]]); k.fill();
k.beginPath(); k.arc(22.6, -1.3, 1.65, 0, TAU); k.fill();
k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(23.0, -1.7, 0.62, 0, TAU); k.fill();
k.save(); k.translate(-1, 2.5); k.rotate(0.14 - sweep * 0.72); k.scale(1, dnLift);
const dwG = k.createLinearGradient(6, 0, -34, 46);
dwG.addColorStop(0, '#2C5498'); dwG.addColorStop(0.55, '#1E407C'); dwG.addColorStop(1, '#142C5A');
k.fillStyle = dwG;
k.beginPath(); k.moveTo(8.5, -1);
k.bezierCurveTo(2, 16, -13, 36, -36, 47);
k.bezierCurveTo(-36, 41, -28, 27, -21, 14);
k.bezierCurveTo(-17, 6, -15, 1, -15, -1); k.closePath(); k.fill();
for (let i = 11; i >= 0; i--) {
const q = i / 11;
const ang = mix(2.34, 1.32, Math.pow(q, 0.88));
const len = mix(50, 17, Math.pow(q, 0.76));
const rx = mix(2.5, -13.5, q), ry = 1.0;
featherTuft(k, rx, ry, ang, len + 0.9, 6.4, 0.14, 'rgba(228,240,255,0.84)');
featherTuft(k, rx, ry, ang, len, 5.3, 0.14, i % 2 ? '#1E407C' : '#2B5398');
}
for (let row = 0; row < 2; row++) {
for (let c = 0; c < 6; c++) {
const cq = c / 5, cx0 = mix(3, -12, cq), cy0 = 3 + row * 4.8 + (1 - cq) * 3.5;
k.strokeStyle = 'rgba(220,236,254,0.68)'; k.lineWidth = 0.58;
k.beginPath(); k.arc(cx0, cy0, 3.0, 0.6, 2.45); k.stroke();
}
}
k.restore();
k.restore();
}
const GIRL_FACE = new Path2D(
'M -17 -34.5 C -24.5 -31.8, -29.0 -25.2, -29.5 -19.6 ' +
'C -29.8 -17.0, -37.0 -14.2, -38.4 -11.8 ' +
'C -39.2 -10.3, -37.4 -8.8, -36.0 -8.2 ' +
'C -37.2 -7.4, -38.3 -6.5, -38.0 -5.4 ' +
'C -37.6 -4.5, -36.4 -4.1, -35.8 -3.9 ' +
'C -37.1 -3.3, -37.8 -2.1, -37.2 -0.8 ' +
'C -36.7 0.3, -35.9 1.2, -36.2 2.3 ' +
'C -36.7 3.8, -36.9 5.5, -34.9 7.0 ' +
'C -31.6 9.0, -20.5 9.6, -7.2 8.8 ' +
'C 4.0 8.0, 16.0 -2.0, 18.0 -18.0 ' +
'C 17.0 -32.0, -2.0 -39.0, -17 -34.5 Z'
);
const GIRL_UPPER_PROFILE = new Path2D(
'M -25.8 -27.5 C -28.4 -24.2, -29.3 -21.2, -29.5 -19.6 ' +
'C -29.8 -17.0, -37.0 -14.2, -38.4 -11.8 ' +
'C -39.2 -10.3, -37.4 -8.8, -36.0 -8.2 ' +
'C -37.2 -7.4, -38.3 -6.5, -38.0 -5.4 ' +
'C -37.6 -4.5, -36.4 -4.1, -35.8 -3.9 ' +
'C -37.1 -3.3, -37.8 -2.1, -37.2 -0.8 ' +
'C -36.7 0.3, -35.9 1.2, -36.2 2.3 ' +
'C -36.7 3.8, -36.9 5.5, -34.9 7.0 C -31.6 9.0, -21.0 9.5, -9.0 8.8'
);
const GIRL_HAIR_CROWN = new Path2D(
'M -19 -34 C -16 -43, -7 -48, 2 -45 C 12 -50, 27 -48, 38 -40 ' +
'C 48 -35, 55 -24, 54 -11 C 55 1, 49 14, 38 20 ' +
'C 28 25, 16 23, 8 15 C 5 11, 2 8, 0 5 ' +
'C 6 3, 9 -3, 5 -7 C 1 -10, -4 -6, -4 0 ' +
'C -9 -4, -12 -13, -9 -22 C -14 -26, -16 -31, -19 -34 Z'
);
const CAMELLIA_PETAL = new Path2D(
'M 0 0 C -4.4 -3.2, -6.8 -9.8, -3.8 -13.8 C -2.3 -15.4, -0.8 -14.8, 0 -13.6 ' +
'C 0.8 -14.8, 2.3 -15.4, 3.8 -13.8 C 6.8 -9.8, 4.4 -3.2, 0 0 Z'
);
CELLS[4] = (k, w, h, u) => {
const ph = (u / CYC) * TAU, prog = u / CYC;
const breeze = Math.sin(ph) * 6.2 + Math.sin(ph * 2 - 0.7) * 3.4;
const swPos = a => [
134 + 40 * Math.sin(a) - 10 * Math.cos(a),
46 + 16 * Math.cos(a) + 9 * Math.sin(a * 2)
];
const [sx, sy] = swPos(ph);
const [sxPrev, syPrev] = swPos(ph - 0.14);
const swTilt = clamp((sy - syPrev) * 0.045, -0.20, 0.24) + 0.06;
const breath = Math.sin(ph) * 1.1;
const girlPivotX = 295, girlPivotY = 89 + breath;
const lookAng = Math.atan2((girlPivotY - 18) - sy, Math.max(46, (girlPivotX - 36) - sx));
const headRot = 0.16 + clamp((lookAng - 0.22) * 0.36, -0.10, 0.12);
glCompose(k, 'ss05_mineral_post_v8', MINERAL_POST_FRAG, g => {
glLayer(g, 'ss05_goldleaf_v8', GOLDLEAF_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
}, fb => {
const sg = fb.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#F6EEBE'); sg.addColorStop(0.42, '#CFE6DE'); sg.addColorStop(1, '#68A8C8');
fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
fb.fillStyle = '#E8CF92';
fb.beginPath(); fb.arc(264, 368, 358, -2.280, -0.862); fb.arc(264, 368, 213, -0.862, -2.280, true); fb.closePath(); fb.fill();
}, 2);
const sealSpr = sprite('ss05_seal_v6', 22, 22, sg => {
sg.fillStyle = '#C23A2B';
sg.beginPath(); sg.roundRect ? sg.roundRect(3, 3, 14.5, 14.5, 2.2) : sg.rect(3, 3, 14.5, 14.5); sg.fill();
sg.strokeStyle = 'rgba(248,242,228,0.88)'; sg.lineWidth = 0.85; sg.strokeRect(4.5, 4.5, 11.5, 11.5);
sg.beginPath();
sg.moveTo(6.6, 7.0); sg.lineTo(13.8, 7.0); sg.lineTo(13.8, 9.8); sg.lineTo(6.6, 9.8);
sg.moveTo(10.2, 5.5); sg.lineTo(10.2, 14.2);
sg.moveTo(6.6, 12.6); sg.lineTo(13.8, 12.6);
sg.stroke();
});
g.drawImage(sealSpr, 14, 157, 22, 22);
g.save();
const obiG = g.createLinearGradient(340, 168, 405, 208);
obiG.addColorStop(0, '#274B84'); obiG.addColorStop(1, '#19335E');
g.fillStyle = obiG;
poly(g, [[344, 166 + breath], [384, 184 + breath], [412, 208], [338, 208]]); g.fill();
g.strokeStyle = 'rgba(196,212,238,0.38)'; g.lineWidth = 0.65;
g.beginPath(); g.moveTo(348, 173 + breath); g.lineTo(398, 208); g.moveTo(346, 183 + breath); g.lineTo(382, 208); g.stroke();
const neckG = g.createLinearGradient(270, 95, 312, 136);
neckG.addColorStop(0, '#F3BFA0'); neckG.addColorStop(0.36, '#FCE0C6'); neckG.addColorStop(1, '#FFF1DC');
g.fillStyle = neckG;
g.beginPath(); g.moveTo(275, 96 + breath);
g.bezierCurveTo(278, 111 + breath, 276, 125 + breath, 273, 142 + breath);
g.lineTo(314, 132 + breath);
g.bezierCurveTo(308, 118 + breath, 305, 106 + breath, 307, 96 + breath); g.closePath(); g.fill();
softGlow(g, 281, 100 + breath, 11, [224, 148, 118], 0.38);
g.strokeStyle = 'rgba(164,106,82,0.50)'; g.lineWidth = 0.48;
g.beginPath();
g.moveTo(275.2, 98 + breath); g.bezierCurveTo(278, 111 + breath, 276, 123 + breath, 273.5, 134 + breath);
g.moveTo(306.5, 98 + breath); g.bezierCurveTo(305.5, 107 + breath, 308, 116 + breath, 313, 126 + breath);
g.stroke();
g.save(); g.translate(girlPivotX, girlPivotY); g.rotate(headRot); g.scale(1.15, 1.15);
const hw1 = Math.sin(ph * 2 - 0.5) * 3.2 + breeze * 0.30;
const hw2 = Math.sin(ph * 2 - 1.3) * 4.2 + breeze * 0.42;
for (const [pts, w0, al] of [
[[[-19, 8], [-25, 17], [-21 + hw1 * 0.35, 26], [-24 + hw1 * 0.55, 34]], 0.75, 0.62],
[[[-15, 9], [-18, 19], [-14 + hw1 * 0.25, 28], [-17 + hw1 * 0.45, 36]], 0.55, 0.50],
[[[14, 10], [20, 20], [25 + hw1 * 0.35, 28], [22 + hw2 * 0.45, 37]], 0.70, 0.58],
[[[18, 12], [25, 21], [31 + hw2 * 0.45, 27], [34 + hw2 * 0.60, 34]], 0.50, 0.46]
]) {
inkStroke(g, dense(pts, 4), w0, w0 * 0.55, 0.10, `rgba(74,52,42,${al})`);
}
for (const [bx, by, rx, ry, rotB] of [[57, 7, 15.8, 14.2, 0.16], [66, -18, 19.5, 17.8, -0.18]]) {
g.save(); g.translate(bx, by); g.rotate(rotB);
const bunG = g.createRadialGradient(-3, -4, 2, 0, 0, rx * 1.08);
bunG.addColorStop(0, '#5E4436'); bunG.addColorStop(0.55, '#3A2922'); bunG.addColorStop(1, '#251A16');
g.fillStyle = bunG;
for (const [ox, oy, sx0, sy0] of [[0, 0, 1, 1], [-2, -2.5, 0.88, 0.86], [2.5, 1.8, 0.86, 0.88]]) {
g.beginPath(); g.ellipse(ox, oy, rx * sx0, ry * sy0, ox * 0.08, 0, TAU); g.fill();
}
inkStroke(g, dense([[-rx * 0.68, -ry * 0.22], [-rx * 0.1, -ry * 0.78], [rx * 0.58, -ry * 0.40], [rx * 0.78, ry * 0.25]], 5), 0.3, 2.6, 0.25, 'rgba(138,98,72,0.50)');
inkStroke(g, dense([[-rx * 0.50, ry * 0.20], [0, -ry * 0.42], [rx * 0.54, -ry * 0.08], [rx * 0.40, ry * 0.58]], 5), 0.25, 2.1, 0.2, 'rgba(168,124,92,0.42)');
inkStroke(g, dense([[-rx * 0.60, ry * 0.35], [-rx * 0.05, ry * 0.75], [rx * 0.62, ry * 0.38]], 4), 0.25, 2.0, 0.25, 'rgba(32,21,18,0.65)');
g.strokeStyle = 'rgba(72,50,40,0.52)'; g.lineWidth = 0.45;
for (let f = 0; f < 8; f++) {
const fa = (f / 8) * TAU + rotB;
g.beginPath(); g.arc(Math.cos(fa) * 2.2, Math.sin(fa) * 2.0, rx + 1.4 + (f % 2) * 1.2, fa - 0.45, fa + 0.45); g.stroke();
}
g.restore();
}
const faceG = g.createLinearGradient(-38, -26, 6, 8);
faceG.addColorStop(0, '#FFF1DC'); faceG.addColorStop(0.54, '#FCDCC0'); faceG.addColorStop(1, '#F2C3A0');
g.fillStyle = faceG; g.fill(GIRL_FACE);
g.save(); g.clip(GIRL_FACE);
softGlow(g, -22.0, -5.0, 14.8, [242, 138, 108], 0.50);
softGlow(g, -15.0, -12.0, 8.8, [240, 132, 106], 0.34);
softGlow(g, -36.8, -11.4, 4.8, [242, 138, 112], 0.42);
softGlow(g, -34.2, 5.2, 5.4, [240, 144, 118], 0.28);
g.fillStyle = 'rgba(222,152,122,0.26)';
poly(g, [[-35, 6.2], [-18, 7.8], [-6, 7.2], [-6, 10.2], [-35, 9.2]]); g.fill();
softGlow(g, -36.8, -5.2, 3.2, [232, 118, 102], 0.78);
softGlow(g, -36.4, -2.0, 3.0, [244, 148, 132], 0.74);
g.fillStyle = 'rgba(232,120,104,0.72)';
g.beginPath(); g.ellipse(-36.9, -5.1, 2.2, 1.15, 0.25, 0, TAU); g.fill();
g.fillStyle = 'rgba(244,152,136,0.70)';
g.beginPath(); g.ellipse(-36.5, -2.1, 2.0, 1.25, -0.15, 0, TAU); g.fill();
g.fillStyle = 'rgba(255,253,249,0.82)';
g.beginPath(); g.ellipse(-34.2, -15.0, 2.4, 0.65, -0.62, 0, TAU); g.fill();
g.beginPath(); g.arc(-37.5, -11.8, 0.85, 0, TAU); g.arc(-36.8, -2.3, 0.62, 0, TAU); g.fill();
g.restore();
g.strokeStyle = 'rgba(164,106,84,0.74)'; g.lineWidth = 0.52; g.stroke(GIRL_UPPER_PROFILE);
g.strokeStyle = 'rgba(166,84,72,0.68)'; g.lineWidth = 0.48;
g.beginPath(); g.moveTo(-37.6, -4.4); g.quadraticCurveTo(-36.0, -3.8, -34.2, -4.1); g.stroke();
const blink = 1 - 0.92 * Math.exp(-Math.pow((u - 3.2) * 13, 2));
g.save(); g.translate(-18.2, -16.2); g.rotate(0.24);
softGlow(g, 0.2, -1.0, 6.0, [212, 142, 118], 0.28);
if (blink < 0.25) {
g.strokeStyle = '#3B2822'; g.lineWidth = 0.95;
g.beginPath(); g.moveTo(-4.4, 0.1); g.quadraticCurveTo(0.4, 1.8, 5.6, 0.6); g.stroke();
} else {
g.save(); g.scale(1, blink);
g.fillStyle = '#FDFBF7';
g.beginPath(); g.moveTo(-4.3, -0.5); g.quadraticCurveTo(0.6, -4.2, 5.8, 1.0);
g.quadraticCurveTo(0.5, 3.3, -4.3, -0.5); g.fill();
const eg = g.createLinearGradient(-1.6, -3.6, -0.6, 3.6);
eg.addColorStop(0, '#2B1D18'); eg.addColorStop(0.42, '#6E4A38'); eg.addColorStop(1, '#BA8866');
g.fillStyle = eg;
g.beginPath(); g.ellipse(-1.4, -0.3 - (headRot - 0.16) * 2.0, 2.45, 3.65, 0.05, 0, TAU); g.fill();
g.fillStyle = '#1E1411';
g.beginPath(); g.ellipse(-1.6, -0.4 - (headRot - 0.16) * 2.0, 1.05, 1.65, 0.05, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF';
g.beginPath(); g.arc(-2.35, -1.5, 0.98, 0, TAU); g.arc(-0.55, 1.35, 0.46, 0, TAU); g.fill();
g.restore();
inkStroke(g, dense([[-4.6, -0.6], [-1.8, -3.0 * blink], [1.6, -2.4 * blink], [6.2, 1.3]], 5), 0.72, 1.18, 0.22, '#3A261F');
inkStroke(g, [[-3.8, -0.9], [-5.6, -1.7], [-7.1, -2.8]], 0.80, 0.45, 0.10, '#3D2821');
inkStroke(g, [[-2.7, -1.8 * blink], [-4.3, -2.8 * blink], [-5.5, -3.9 * blink]], 0.65, 0.35, 0.08, 'rgba(62,40,33,0.80)');
g.strokeStyle = 'rgba(138,96,76,0.52)'; g.lineWidth = 0.48;
g.beginPath(); g.moveTo(-3.4, -3.4 * blink - 1.2); g.quadraticCurveTo(1.1, -5.1 * blink - 0.9, 5.6, -0.5); g.stroke();
}
g.restore();
inkStroke(g, dense([[-22.8, -26.0], [-16.2, -26.4], [-9.2, -21.0]], 4), 0.40, 0.80, 0.16, 'rgba(98,68,54,0.54)');
const hg = g.createRadialGradient(8, -26, 4, 18, -10, 48);
hg.addColorStop(0, '#5C4436'); hg.addColorStop(0.54, '#3B2B22'); hg.addColorStop(1, '#261B16');
g.fillStyle = hg; g.fill(GIRL_HAIR_CROWN);
g.save(); g.clip(GIRL_HAIR_CROWN);
softGlow(g, 8, -28, 25, [176, 128, 92], 0.34);
softGlow(g, 28, -12, 22, [152, 108, 78], 0.26);
const hairFlows = [
[[[-14, -35], [4, -44], [26, -39], [48, -23]], 3.8, 'rgba(148,106,78,0.44)'],
[[[-10, -30], [8, -37], [29, -31], [49, -18]], 2.6, 'rgba(32,21,17,0.56)'],
[[[-9, -24], [10, -29], [31, -24], [48, -13]], 4.2, 'rgba(166,120,88,0.38)'],
[[[-7, -18], [12, -21], [32, -16], [48, -7]], 2.4, 'rgba(30,20,16,0.52)'],
[[[-5, -13], [14, -14], [32, -9], [47, -1]], 3.6, 'rgba(142,100,74,0.42)'],
[[[-2, -6], [16, -6], [33, -1], [48, 6]], 2.8, 'rgba(162,116,86,0.34)'],
[[[3, 2], [19, 5], [34, 10], [46, 14]], 2.4, 'rgba(32,21,17,0.54)']
];
for (const [pts, wMid, col] of hairFlows) inkStroke(g, dense(pts, 5), 0.3, wMid, 0.3, col);
g.restore();
g.fillStyle = '#FCE0C6';
g.beginPath(); g.ellipse(4.5, 1.5, 4.7, 7.0, 0.40, 0, TAU); g.fill();
softGlow(g, 4.5, 2.2, 4.2, [240, 142, 116], 0.38);
g.strokeStyle = 'rgba(168,110,88,0.68)'; g.lineWidth = 0.50;
g.beginPath(); g.arc(4.8, 1.5, 4.3, -1.0, 1.85); g.stroke();
g.strokeStyle = 'rgba(206,138,114,0.65)'; g.lineWidth = 0.45;
g.beginPath(); g.arc(3.9, 1.8, 2.1, -0.7, 1.85); g.stroke();
const fw = Math.sin(ph * 2 - 0.3) * 2.8 + breeze * 0.28;
inkStroke(g, dense([[-15, -35], [-2, -48], [14, -49], [28, -42]], 5), 1.4, 4.2, 1.0, '#3C2B22');
inkStroke(g, dense([[4, -45], [20, -52], [35, -46], [46, -33]], 5), 0.8, 3.2, 0.6, '#4A362B');
for (const [pts, al] of [
[[[-14, -37], [-3, -51], [12, -50], [24, -43]], 0.62],
[[[6, -47], [20, -54], [34, -48], [43, -38]], 0.54],
[[[-18, -34], [-10, -45], [3, -46]], 0.58]
]) {
inkStroke(g, dense(pts, 4), 0.60, 0.48, 0.10, `rgba(68,48,38,${al})`);
}
g.fillStyle = '#382821';
g.beginPath(); g.moveTo(-7, -37);
g.bezierCurveTo(-21, -46, -33, -38 + fw * 0.12, -35, -22 + fw * 0.22);
g.bezierCurveTo(-31, -30 + fw * 0.14, -22, -35, -13, -32); g.fill();
inkStroke(g, dense([[-8, -37], [-21, -43], [-31, -34 + fw * 0.14], [-34, -22 + fw * 0.22]], 5), 0.5, 1.7, 0.2, 'rgba(138,98,72,0.52)');
g.fillStyle = '#33241E';
g.beginPath(); g.moveTo(-8, -33);
g.bezierCurveTo(-9, -22, -7.5, -11, -2.5, -3);
g.bezierCurveTo(1.5, 3, -2, 9.5, -10 + fw * 0.20, 14.5);
g.bezierCurveTo(-2.5, 11, 4, 4, 3.0, -3);
g.bezierCurveTo(6.5, -10, 5.5, -23, -1, -33); g.fill();
inkStroke(g, dense([[-6, -31], [-6.5, -18], [-2.5, -7], [0, 1]], 5), 0.4, 2.0, 0.3, 'rgba(136,96,70,0.48)');
const wisps = [
[[[-11, -37], [-25, -43], [-37, -33 + fw * 0.22], [-39, -19 + fw * 0.36]], 2.0, 1.0, '#3A2A22'],
[[[-14, -36], [-31, -42], [-42, -30 + fw * 0.32], [-42, -17 + fw * 0.48]], 1.35, 0.70, 'rgba(62,44,36,0.88)'],
[[[-18, -33], [-33, -32], [-40, -19 + fw * 0.38], [-50, -17 + fw * 0.78]], 1.0, 0.50, 'rgba(72,52,42,0.78)'],
[[[-15, -34], [-29, -37], [-38, -25 + fw * 0.30], [-46, -26 + fw * 0.65]], 0.82, 0.42, 'rgba(84,60,48,0.66)'],
[[[-6, -39], [-21, -48], [-34, -40 + fw * 0.28], [-39, -28 + fw * 0.45]], 0.88, 0.45, 'rgba(74,53,43,0.66)'],
[[[-7.5, -19], [-10, -10], [-8.5, -2], [-14 + fw * 0.22, 6]], 0.95, 0.48, 'rgba(58,41,34,0.76)'],
[[[-2, -2], [-8, 5], [-12 + fw * 0.24, 13], [-9 + fw * 0.34, 21]], 0.90, 0.46, 'rgba(68,48,39,0.70)'],
[[[2, 5], [0, 13], [-4 + fw * 0.22, 20], [-2 + fw * 0.32, 27]], 0.68, 0.35, 'rgba(76,54,44,0.58)']
];
for (const [pts, w0, wM, col] of wisps) inkStroke(g, dense(pts, 5), w0, wM, 0.09, col);
const px0 = 44, py0 = -13;
for (const [ang, len, wid, col] of [[-1.05, 19, 5.2, '#2B56AD'], [0.18, 19, 5.0, '#4A78D0'], [-2.35, 13, 4.2, '#C8A262'], [2.20, 15, 4.6, '#2B56AD']]) {
featherTuft(g, px0, py0, ang, len, wid, 0.10, col);
}
for (const [bx, by, rotB, scB] of [[9, 12, 0.95, 0.92], [3, 14, 1.45, 0.86], [-9, 9, 2.2, 0.78], [13, 3, 0.3, 0.74]]) {
g.save(); g.translate(px0 + bx, py0 + by); g.rotate(rotB); g.scale(scB, scB);
g.fillStyle = '#FBF0D2'; g.beginPath(); g.ellipse(0, 0, 5.5, 3.3, 0, 0, TAU); g.fill();
g.fillStyle = '#DFB66C'; g.beginPath(); g.arc(-3.5, 0, 2.0, 0, TAU); g.fill();
g.restore();
}
const tSwing = -headRot + Math.sin(ph * 2 - 0.9) * 0.12 + breeze * 0.013;
g.save(); g.translate(px0 - 7, py0 + 8); g.rotate(tSwing + 0.28);
g.strokeStyle = '#365BA8'; g.lineWidth = 0.85; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 13); g.stroke();
g.fillStyle = '#9EC0F2'; g.beginPath(); g.ellipse(0, 15.8, 2.3, 3.5, 0, 0, TAU); g.fill();
g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-0.6, 14.6, 0.7, 0, TAU); g.fill();
g.restore();
for (const [offX, offAng, tLen, cMain, cEdge] of [[-1.4, 0.02, 58, '#234DB6', '#163992'], [3.2, -0.15, 54, '#88AAE0', '#A4C2F2']]) {
g.save(); g.translate(px0 + offX, py0 + 6); g.rotate(tSwing + offAng);
g.strokeStyle = '#2B4E9A'; g.lineWidth = 1.05;
g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(tSwing * 9, tLen * 0.44, tSwing * 16, tLen * 0.65); g.stroke();
for (const [bq, br, bc] of [[0.18, 1.9, '#E6B852'], [0.35, 2.3, '#DCE8FC'], [0.50, 2.4, '#7DA4E4'], [0.63, 1.9, '#E8BC58']]) {
const bx = tSwing * 16 * bq * bq, by = tLen * bq;
g.fillStyle = bc; g.beginPath(); g.arc(bx, by, br, 0, TAU); g.fill();
}
const tx = tSwing * 16, ty = tLen * 0.65;
g.fillStyle = cMain;
poly(g, [[tx - 1.8, ty], [tx + 1.8, ty], [tx + 4.4 + tSwing * 5, ty + 23], [tx - 3.9 + tSwing * 5, ty + 23]]); g.fill();
g.strokeStyle = cEdge; g.lineWidth = 0.52;
for (const sx0 of [-1.1, 0.2, 1.3]) {
g.beginPath(); g.moveTo(tx + sx0 * 0.5, ty + 1); g.lineTo(tx + sx0 * 1.7 + tSwing * 5, ty + 22.5); g.stroke();
}
g.restore();
}
g.save(); g.translate(px0, py0); g.rotate(0.16 + Math.sin(ph) * 0.04);
for (let p = 0; p < 5; p++) {
g.save(); g.rotate((p / 5) * TAU);
const pg = g.createLinearGradient(0, 0, 0, -14.8);
pg.addColorStop(0, '#EAB964'); pg.addColorStop(0.38, '#FBF1D8'); pg.addColorStop(1, '#FFFDF5');
g.fillStyle = pg; g.fill(CAMELLIA_PETAL);
g.strokeStyle = 'rgba(188,158,110,0.50)'; g.lineWidth = 0.42; g.stroke(CAMELLIA_PETAL);
g.restore();
}
for (let r = 0; r < 14; r++) {
const ra = (r / 14) * TAU, rl = 4.3 + (r % 2) * 1.0;
g.strokeStyle = '#D28E1C'; g.lineWidth = 0.54;
g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ra) * rl, Math.sin(ra) * rl); g.stroke();
g.fillStyle = '#FFE270'; g.beginPath(); g.arc(Math.cos(ra) * (rl + 0.2), Math.sin(ra) * (rl + 0.2), 0.80, 0, TAU); g.fill();
}
g.fillStyle = '#DE9A22'; g.beginPath(); g.arc(0, 0, 2.1, 0, TAU); g.fill();
g.restore();
g.restore();
const slvSway = breeze * 0.18;
g.fillStyle = '#F7EBCE';
poly(g, [[272, 131 + breath], [286, 134 + breath], [254, 208], [224, 208], [244, 168 + breath]]); g.fill();
g.strokeStyle = 'rgba(164,144,116,0.62)'; g.lineWidth = 0.50;
g.beginPath(); g.moveTo(272, 131 + breath); g.quadraticCurveTo(254, 162 + breath, 224, 208); g.stroke();
g.fillStyle = '#6C94C8';
poly(g, [[273, 130 + breath], [281, 132 + breath], [248, 208], [238, 208]]); g.fill();
g.fillStyle = '#FFFDF8';
poly(g, [[274, 129 + breath], [285, 132 + breath], [256, 192 + breath], [246, 192 + breath]]); g.fill();
g.fillStyle = '#FFFDF6';
poly(g, [[305, 121 + breath], [319, 117 + breath], [325, 124 + breath], [308, 132 + breath]]); g.fill();
g.strokeStyle = 'rgba(168,148,120,0.62)'; g.lineWidth = 0.52; g.stroke();
g.fillStyle = '#FFFDF8';
poly(g, [[304, 120 + breath], [310, 120 + breath], [237, 208], [231, 208]]); g.fill();
g.strokeStyle = 'rgba(168,148,120,0.55)'; g.lineWidth = 0.48;
g.beginPath(); g.moveTo(304, 120 + breath); g.lineTo(231, 208); g.stroke();
const colLG = g.createLinearGradient(314, 120, 240, 204);
colLG.addColorStop(0, '#1F427C'); colLG.addColorStop(0.48, '#3B66A6'); colLG.addColorStop(1, '#7CA2D2');
g.fillStyle = colLG;
poly(g, [[309, 120 + breath], [317, 122 + breath], [247, 208], [236, 208]]); g.fill();
const robeP = new Path2D(
`M 317 ${122 + breath} C 300 ${142 + breath}, 268 ${178 + breath}, 245 208 ` +
`L 365 208 C 357 ${174 + breath}, 345 ${144 + breath}, 324 ${124 + breath} Z`
);
const rg = g.createLinearGradient(244, 124, 362, 208);
rg.addColorStop(0, '#FBF3DC'); rg.addColorStop(0.58, '#F6EACC'); rg.addColorStop(1, '#EADAB6');
g.fillStyle = rg; g.fill(robeP);
g.save(); g.clip(robeP);
g.fillStyle = '#FEFBF0';
poly(g, [[317, 122 + breath], [325, 125 + breath], [257, 208], [245, 208]]); g.fill();
g.fillStyle = 'rgba(208,190,158,0.38)';
poly(g, [[282, 168 + breath], [300, 154 + breath], [288, 208], [266, 208]]); g.fill();
poly(g, [[334, 154 + breath], [350, 164 + breath], [360, 208], [340, 208]]); g.fill();
const paintWetIris = (mx, my, msc, rotM) => {
g.save(); g.translate(mx, my); g.rotate(rotM); g.scale(msc, msc);
softGlow(g, 0, 2, 18, [122, 144, 224], 0.24);
g.strokeStyle = 'rgba(96,120,166,0.40)'; g.lineWidth = 1.3;
g.beginPath(); g.moveTo(-6, 26); g.quadraticCurveTo(-2, 10, 1, -2);
g.moveTo(4, 26); g.quadraticCurveTo(8, 12, 15, -4); g.stroke();
for (const [pts, c0, c1] of [
[[[0, 0], [-6, -12], [-2, -23], [3, -14]], 'rgba(134,152,232,0.48)', 'rgba(66,84,186,0.58)'],
[[[1, 0], [8, -10], [12, -19], [4, -12]], 'rgba(154,172,238,0.42)', 'rgba(84,102,198,0.50)'],
[[[0, 1], [-12, -3], [-24, 6], [-18, 14], [-7, 8]], 'rgba(52,70,176,0.68)', 'rgba(118,140,224,0.40)'],
[[[1, 2], [13, -1], [23, 9], [16, 16], [6, 9]], 'rgba(64,84,188,0.60)', 'rgba(134,156,230,0.36)'],
[[[-1, 2], [-7, 13], [-3, 24], [5, 21], [6, 11]], 'rgba(44,62,168,0.72)', 'rgba(108,130,218,0.44)']
]) {
const pg = g.createLinearGradient(0, -18, 0, 22);
pg.addColorStop(0, c0); pg.addColorStop(1, c1);
g.fillStyle = pg; poly(g, dense(pts, 4)); g.fill();
}
g.restore();
};
paintWetIris(308, 166 + breath, 1.02, -0.22);
paintWetIris(288, 198 + breath, 1.05, -0.12);
g.restore();
g.strokeStyle = 'rgba(162,142,114,0.68)'; g.lineWidth = 0.54;
g.stroke(robeP);
g.beginPath(); g.moveTo(325, 125 + breath); g.lineTo(257, 208);
g.moveTo(310, 120 + breath); g.lineTo(236, 208); g.stroke();
const frontSlv = new Path2D(
`M ${182 + slvSway} 208 C ${196 + slvSway} ${190 + breath}, ${216 + slvSway * 0.7} ${182 + breath}, ${236 + slvSway * 0.5} ${185 + breath} ` +
`C ${252 + slvSway * 0.4} ${188 + breath}, 268 ${196 + breath}, 282 208 Z`
);
g.fillStyle = '#FAF1DA'; g.fill(frontSlv);
g.save(); g.clip(frontSlv);
g.strokeStyle = 'rgba(106,138,196,0.48)'; g.lineWidth = 2.8;
g.beginPath(); g.moveTo(196 + slvSway, 208); g.quadraticCurveTo(222 + slvSway * 0.6, 185 + breath, 254, 208); g.stroke();
paintWetIris(230 + slvSway * 0.4, 204 + breath, 0.85, -0.55);
g.restore();
g.strokeStyle = 'rgba(164,144,116,0.65)'; g.lineWidth = 0.54; g.stroke(frontSlv);
g.restore();
g.save(); g.lineCap = 'round';
for (let s = 1; s <= 11; s++) {
const [tx0, ty0] = swPos(ph - s * 0.055), [tx1, ty1] = swPos(ph - (s + 1) * 0.055);
g.strokeStyle = `rgba(255,244,198,${((1 - s / 12) * 0.40).toFixed(3)})`;
g.lineWidth = (1 - s / 12) * 1.8;
g.beginPath(); g.moveTo(tx0 - 18, ty0 + 2); g.lineTo(tx1 - 18, ty1 + 2); g.stroke();
}
g.restore();
drawDetailedSwallow(g, sx, sy, swTilt, 1.12 + 0.05 * Math.sin(ph), ph * 5 - 4.3);
const irisA = sprite('ss05_irisA_v7', 108, 100, sg => drawNaturalIris(sg, 54, 45, 1, 1));
const irisB = sprite('ss05_irisB_v7', 108, 100, sg => drawNaturalIris(sg, 54, 45, 1, -1));
const budSp = sprite('ss05_bud_v7', 32, 58, sg => drawIrisBud(sg, 16, 31, 1));
const leaves = [
[100, 212, -86, 74, '#68896C', '#86A584', 9.2, 0.1], [115, 212, -48, 128, '#759775', '#90B08C', 10.6, 0.4],
[135, 212, -66, 154, '#507458', '#6D9172', 10.2, 0.7], [154, 212, -16, 124, '#7B9C77', '#96B590', 9.8, 1.1],
[174, 212, 16, 118, '#5C8061', '#789B7A', 10.2, 1.5], [192, 212, 62, 98, '#789874', '#92B08C', 9.2, 1.9],
[84, 212, -64, 44, '#56795D', '#729476', 8.6, 2.3],
[406, 212, -24, 116, '#668969', '#82A482', 10.2, 0.3], [428, 212, 18, 142, '#789A76', '#94B490', 10.8, 0.8],
[452, 212, 54, 146, '#4E7256', '#6B8F70', 10.6, 1.3], [472, 212, 82, 136, '#6E906E', '#8AAC88', 10.0, 1.7],
[494, 212, 48, 102, '#5A7E60', '#769A7A', 9.8, 2.1], [516, 212, 30, 92, '#7E9E7A', '#98B692', 9.2, 2.5],
[390, 212, -44, 72, '#55785C', '#719476', 8.8, 2.9]
];
for (const [lx, ly, bendX, lh, cDark, cLit, wid, off] of leaves) {
const sw = breeze * 1.05 + Math.sin(ph * 2 - off) * 5.0;
const spine = dense([[lx, ly], [lx + bendX * 0.42 + sw * 0.45, ly - lh * 0.56], [lx + bendX + sw, ly - lh]], 6);
const rib = ribbon(spine, q => Math.pow(1 - q, 0.78) * (0.42 + 0.58 * Math.sin((1 - q) * Math.PI * 0.82)) * wid);
g.fillStyle = cDark; poly(g, rib); g.fill();
const half = rib.slice(0, spine.length).concat(spine.slice().reverse());
g.fillStyle = cLit; poly(g, half); g.fill();
g.strokeStyle = 'rgba(218,230,196,0.42)'; g.lineWidth = 0.5;
poly(g, spine, false); g.stroke();
}
const buds = [
[164, 212, 160, 103, 0.98, -0.05, 0.5],
[194, 212, 214, 127, 0.92, 0.34, 1.2],
[446, 212, 456, 91, 0.96, 0.12, 1.8],
[508, 212, 524, 146, 0.88, 0.22, 2.4]
];
for (const [sx0, sy0, bx, by, bsc, bRot, off] of buds) {
const sw = breeze * 0.95 + Math.sin(ph * 2 - off) * 4.6;
g.strokeStyle = '#5D8061'; g.lineWidth = 2.5 * bsc;
g.beginPath(); g.moveTo(sx0, sy0); g.quadraticCurveTo((sx0 + bx) * 0.5 + sw * 0.4, (sy0 + by) * 0.5, bx + sw, by + 10); g.stroke();
g.save(); g.translate(bx + sw, by + Math.abs(sw) * 0.12); g.rotate(bRot + sw * 0.015);
g.drawImage(budSp, -16 * bsc, -31 * bsc, 32 * bsc, 58 * bsc);
g.restore();
}
const blooms = [
[140, 212, 130, 153, 1.12, irisA, -0.04, 0.3],
[418, 212, 422, 123, 1.18, irisB, 0.04, 1.1],
[478, 212, 490, 171, 1.04, irisA, 0.08, 2.0]
];
for (const [sx0, sy0, ix, iy, isc, spr, iRot, off] of blooms) {
const sw = breeze * 1.10 + Math.sin(ph * 2 - off) * 5.2;
g.strokeStyle = '#587B5C'; g.lineWidth = 3.0 * isc;
g.beginPath(); g.moveTo(sx0, sy0); g.quadraticCurveTo((sx0 + ix) * 0.5 + sw * 0.45, (sy0 + iy) * 0.52, ix + sw, iy + 14); g.stroke();
g.save(); g.translate(ix + sw, iy + Math.abs(sw) * 0.14); g.rotate(iRot + sw * 0.015);
g.drawImage(spr, -54 * isc, -45 * isc, 108 * isc, 100 * isc);
g.restore();
}
for (const [rx, ry, sz, off] of GOLD_FLAKES) {
const p = (rx + prog) % 1;
const px = 24 + p * 492 + Math.sin(p * TAU + off) * 10;
const py = 12 + ((ry + prog) % 1) * 184;
const fade = Math.sin(p * Math.PI) * Math.sin(((ry + prog) % 1) * Math.PI);
const flash = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(ph * 3 + off), 2);
const al = fade * flash * 0.88;
if (al > 0.02) {
g.fillStyle = off > 3.1 ? `rgba(255,243,184,${al.toFixed(3)})` : `rgba(255,252,236,${al.toFixed(3)})`;
g.save(); g.translate(px, py); g.rotate(ph * 2 + off);
g.fillRect(-sz, -sz * 0.65, sz * 2, sz * 1.3);
g.restore();
}
}
}, (gl, prg) => {
gl.uniform2f(gl.getUniformLocation(prg, 'u_face'), girlPivotX - 24, girlPivotY - 14);
gl.uniform2f(gl.getUniformLocation(prg, 'u_bird'), sx + 18, sy);
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
}, 2);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
