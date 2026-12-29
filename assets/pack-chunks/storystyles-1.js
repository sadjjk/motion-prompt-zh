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
const BIOLUM_BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_phase;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(0.8,-0.6,0.6,0.8);for(int i=0;i<4;i++){v+=a*n2(p);p=m*p*2.03+vec2(1.9,3.1);a*=0.5;}return v;}
void main(){
vec2 p=vec2(gl_FragCoord.x/u_res.x*539.0,(1.0-gl_FragCoord.y/u_res.y)*208.0);
vec2 cyc=vec2(cos(u_phase),sin(u_phase));
// 幽邃午夜群青夜空至翡翠青蓝林雾谷渐变
vec3 col=mix(vec3(0.020,0.048,0.130),vec3(0.062,0.245,0.455),smoothstep(0.0,92.0,p.y));
col=mix(col,vec3(0.105,0.425,0.615),smoothstep(64.0,124.0,p.y)*(1.0-smoothstep(126.0,178.0,p.y))*0.78);
col=mix(col,vec3(0.022,0.080,0.190),smoothstep(136.0,208.0,p.y));

// 星空闪烁微星与极光天窗纤细四角亮星
if(p.y<104.0){
  vec2 sc=floor(p/6.2),sf=fract(p/6.2)-0.5;
  float r=h12(sc);
  if(r>0.82){
    float tw=0.42+0.58*sin(u_phase*2.0+r*41.0);
    col+=vec3(0.70,0.95,1.0)*exp(-dot(sf,sf)*44.0)*tw*(1.0-p.y/106.0);
  }
  vec2 stars[4]=vec2[4](vec2(309.0,34.0),vec2(335.0,14.0),vec2(272.0,46.0),vec2(378.0,20.0));
  for(int s=0;s<4;s++){
    vec2 d=abs(p-stars[s]);
    float cr=(exp(-d.x*1.7)*exp(-d.y*0.38)+exp(-d.y*1.7)*exp(-d.x*0.38))*(0.62+0.38*sin(u_phase*2.0+float(s)*1.9));
    col+=vec3(0.84,1.0,0.98)*cr*0.88;
  }
}

// 远景第 0 层：全宽连绵幽暗深林（高频针阔碎叶冠顶遮罩 + 密林树干，彻底告别圆球树冠与底部亮缝！）
float pxFar=sin(u_phase)*2.2;
float canopyN=fbm(vec2(p.x*0.18,p.y*0.26)+cyc*0.08)*0.62+fbm(p*0.75)*0.28+n2(p*1.9)*0.12;
// 神鹿右后方连绵起伏的真实碎叶远林带 (x=342..505)
if(p.x>340.0&&p.x<515.0&&p.y<128.0){
  float crownTop=48.0+10.0*sin(p.x*0.055)+6.0*cos(p.x*0.14)-(canopyN-0.45)*16.0;
  float edge=smoothstep(340.0,356.0,p.x)*smoothstep(515.0,485.0,p.x);
  if(p.y>crownTop&&edge>0.01){
    // 树冠层(y<84)浓密碎叶带林隙透气孔，下方(y>=84)密集古树干林与林间幽雾
    float inCrown=smoothstep(90.0,74.0,p.y);
    float trkPat=0.5+0.5*sin(p.x*0.78+sin(p.y*0.06)*1.2)*cos(p.x*0.33+1.4);
    float gap=(1.0-inCrown)*smoothstep(0.58,0.88,trkPat)*0.55+inCrown*smoothstep(0.76,0.92,canopyN)*0.45;
    vec3 fDark=mix(vec3(0.036,0.135,0.285),vec3(0.058,0.215,0.405),clamp((p.y-48.0)/75.0,0.0,1.0));
    col=mix(col,fDark,(1.0-gap)*edge*0.92);
  }
}
// 极光下方远谷朦胧针叶林影与左侧远林
for(int i=0;i<24;i++){
  float fi=float(i),h=h12(vec2(fi,4.3));
  float cx=10.0+fi*14.8+(h-0.5)*8.0+pxFar*0.65;
  if(cx>348.0) continue;
  bool inVal=(cx>236.0);
  float topY=inVal?(76.0+h*24.0):(8.0+h*22.0);
  float tw=(inVal?1.35:2.4+2.0*h)*(1.0+max(0.0,p.y-72.0)*0.009);
  float tx=cx+sin(p.y*0.045+fi)*1.6;
  vec3 fCol=inVal?vec3(0.072,0.285,0.485):vec3(0.052,0.198,0.395);
  if(p.y>topY&&p.y<138.0&&abs(p.x-tx)<tw){
    col=mix(col,fCol,inVal?0.58:0.88);
  }
}

// 三维立体回旋 S 形折叠丝绸北极光（严格整数倍周期无缝闭合，神鹿上方清晰 S 翡翠内折并向右上壮阔冲天！）
if(p.x>120.0&&p.x<536.0&&p.y<114.0){
  vec3 aur=vec3(0.0);
  float vSilk=0.68+0.32*sin(p.x*0.36+sin(p.x*0.09-u_phase)*1.6+cos(u_phase*2.0)*1.0);
  float vRay=0.76+0.24*sin(p.x*1.08-sin(u_phase*2.0)*1.4);
  for(int i=0;i<68;i++){
    float q=float(i)/67.0;
    float sFold=-44.0*sin((q-0.55)*9.2)*exp(-pow((q-0.55)/0.21,2.0));
    float ax=mix(174.0,456.0,q)+sFold+16.0*sin(u_phase+q*3.8)+5.5*cos(u_phase*2.0-q*6.0);
    float ay=mix(80.0,3.0,smoothstep(0.06,0.99,q))+11.5*sin(q*5.8-u_phase)+4.2*cos(q*10.2+u_phase*2.0);
    float bw=5.6+2.2*sin(q*2.8+0.2);
    float dx=abs(p.x-ax);
    if(dx<bw*2.7){
      float wx=exp(-pow(dx/bw,2.0));
      float dy=ay-p.y;
      float hgt=52.0+40.0*sin(q*2.9+0.15)+8.0*sin(u_phase+q*4.0);
      if(dy>-3.8&&dy<hgt*1.55){
        float bottomEdge=exp(-pow(dy/2.0,2.0))*1.85+exp(-pow((dy-2.4)/5.0,2.0))*0.58;
        float upT=clamp(dy/hgt,0.0,1.5);
        float curt=smoothstep(-3.0,1.6,dy)*exp(-max(0.0,dy)/(hgt*0.56))*smoothstep(1.48,0.25,upT);
        float ray=(0.40+0.60*sin(q*46.0+u_phase*2.0+sin(q*8.0-u_phase)*2.0))*vSilk*vRay;
        float env=smoothstep(0.0,0.07,q)*smoothstep(1.0,0.93,q);
        vec3 cEdge=vec3(0.54,1.0,0.88);
        vec3 cCurt=mix(vec3(0.12,0.95,0.80),vec3(0.08,0.72,0.86),clamp(upT*1.05,0.0,1.0));
        cCurt=mix(cCurt,vec3(0.18,0.40,0.90),smoothstep(0.46,1.10,upT));
        aur+=(cEdge*bottomEdge*0.70+cCurt*curt*(0.38+0.88*ray))*wx*env*0.25;
      }
    }
  }
  if(p.x>432.0&&p.y<84.0){
    float rGlow=exp(-pow((p.x-492.0)/36.0,2.0))*exp(-pow((p.y-26.0)/34.0,2.0))*vSilk;
    aur+=vec3(0.15,0.88,0.78)*rGlow*0.46;
  }
  col+=vec3(1.0)-exp(-aur*1.32);
}

// 中远景参天分叉巨木群（还原原画左中 x=142..220 伸出粗壮弯枝穿过极光前方的苍劲巨树！）
float xs[8]=float[8](92.0,136.0,178.0,214.0,362.0,392.0,422.0,452.0);
for(int i=0;i<8;i++){
  float fi=float(i),h=h12(vec2(fi,7.9));
  float cx=xs[i]+pxFar*(i<4?1.6:1.2);
  float topY=(i>=4)?(48.0+h*14.0):(0.0);
  float tw=(i==1?8.5:(i==2?7.2:(i<4?4.8:2.8+1.2*h)))*(1.0+max(0.0,p.y-64.0)*0.012);
  float lean=(i==2)?(74.0-p.y)*0.16:((i==3)?(82.0-p.y)*0.24:sin(p.y*0.04+fi*2.0)*2.4);
  float tx=cx+lean;
  vec3 tc=(i<4)?vec3(0.028,0.108,0.242):vec3(0.032,0.122,0.265);
  if(p.y>topY&&p.y<138.0){
    float dTrk=abs(p.x-tx)-tw;
    if(dTrk<0.6){
      float rim=smoothstep(tw*0.25,tw,(i<4)?(p.x-tx):(tx-p.x));
      vec3 litTc=mix(tc,vec3(0.11,0.44,0.58),rim*0.58*smoothstep(122.0,20.0,p.y));
      col=mix(col,litTc,smoothstep(0.6,-0.3,dTrk)*0.96);
    }
    for(int b=0;b<2;b++){
      float by=topY+(i<4?38.0:20.0)+float(b)*28.0+h*10.0;
      float dir=(b==0)?1.0:-1.0;
      if(p.y<by&&p.y>by-38.0){
        float bx0=tx+dir*(by-p.y)*(0.56+0.18*h)+sin(p.y*0.11)*1.4;
        float bd=abs(p.x-bx0)-tw*(0.42-0.007*(by-p.y));
        if(bd<0.6) col=mix(col,tc,smoothstep(0.6,-0.2,bd)*0.94);
      }
    }
  }
}

// 流淌的青蓝体积林雾、极光丁达尔斜射光束与左中卷蕨背后的高对比荧光雾谷
float mist=fbm(vec2(p.x*0.016,p.y*0.042)+cyc*0.52)*exp(-pow((p.y-112.0)/35.0,2.0));
float fernMist=exp(-pow((p.x-124.0)/54.0,2.0)-pow((p.y-124.0)/32.0,2.0))*0.36;
float godRay=0.5+0.5*sin((p.x*0.72+p.y*0.45)*0.042-sin(u_phase)*2.3);
col+=vec3(0.11,0.60,0.72)*(mist*(0.44+0.36*godRay)+fernMist);

// 蜿蜒溪流基底与原画同款宽幅多股丝滑白沫叠水小瀑布
float sMid=188.0+smoothstep(130.0,154.0,p.y)*62.0+smoothstep(154.0,208.0,p.y)*76.0+sin(p.y*0.11)*7.5;
float sHalf=18.0+smoothstep(130.0,208.0,p.y)*88.0;
if(p.y>130.0&&abs(p.x-sMid)<sHalf){
  float wt=clamp((p.y-130.0)/78.0,0.0,1.0);
  vec3 wc=mix(vec3(0.085,0.38,0.58),vec3(0.022,0.095,0.225),wt);
  float rip=fbm(vec2(p.x*0.08,p.y*0.44)+vec2(cyc.x*0.45,cyc.y*0.88));
  float aurX=sMid+16.0*sin(u_phase+wt*2.4);
  wc+=vec3(0.15,0.88,0.82)*exp(-pow((p.x-aurX)/(sHalf*0.45),2.0))*(0.26+0.48*smoothstep(0.38,0.80,rip));
  wc+=vec3(0.56,0.26,0.88)*exp(-pow((abs(p.x-sMid)-sHalf*0.62)/(sHalf*0.26),2.0))*(0.24+0.34*smoothstep(0.42,0.80,rip));
  for(int c=0;c<2;c++){
    float cy=(c==0?138.0:150.0)+sin((p.x-sMid)*0.12)*0.8,ch=c==0?4.5:10.2;
    float wLim=c==0?20.0:28.0,cx0=c==0?194.0:248.0;
    float band=smoothstep(cy-1.0,cy+1.2,p.y)*smoothstep(cy+ch+1.6,cy+ch-0.8,p.y)*smoothstep(wLim,wLim*0.52,abs(p.x-cx0));
    if(band>0.005){
      float streams=0.38+0.62*sin(p.x*1.25+sin(p.y*0.4)*1.2)*cos(p.x*0.62+cos(u_phase*2.0)*1.1);
      float silk=fbm(vec2(p.x*0.32,(p.y-cy)*0.16)+vec2(cyc.x*0.2,cyc.y*0.55));
      float crest=exp(-pow((p.y-cy-0.9)/1.6,2.0));
      wc=mix(wc,vec3(0.66,0.99,0.96),band*(0.34+0.50*streams*(0.48+silk)+0.40*crest));
    }
    float foam=exp(-pow((p.y-(cy+ch))/2.6,2.0))*smoothstep(wLim*1.12,wLim*0.28,abs(p.x-cx0));
    wc+=vec3(0.48,0.97,0.93)*foam*(0.48+0.20*sin(p.x*0.38-sin(u_phase*2.0)*2.0));
  }
  col=mix(col,wc,smoothstep(0.0,2.5,sHalf-abs(p.x-sMid)));
}
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const BIOLUM_POST_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res, u_deer;
uniform float u_phase;
void main(){
vec2 uv=vec2(gl_FragCoord.x/u_res.x,1.0-gl_FragCoord.y/u_res.y);
vec2 lp=uv*vec2(539.0,208.0),lpx=vec2(1.0/539.0,1.0/208.0);
// 精细保护神鹿鹿角与晶莹轮廓不被厚涂笔触模糊
float keep=smoothstep(10.0,22.0,length(lp-u_deer));

// 1. 轻柔 4 象限 Kuwahara 概念原画湿润厚涂笔触融合（彻底消除多边形贴纸感）
vec3 rawC=texture(u_tex,uv).rgb;
vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
vec2 st=lpx*0.65;
for(int j=-1;j<=0;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,clamp(uv+vec2(i,j)*st,0.001,0.999)).rgb;m0+=c;s0+=c*c;}
for(int j=-1;j<=0;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,clamp(uv+vec2(i,j)*st,0.001,0.999)).rgb;m1+=c;s1+=c*c;}
for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec3 c=texture(u_tex,clamp(uv+vec2(i,j)*st,0.001,0.999)).rgb;m2+=c;s2+=c*c;}
for(int j=0;j<=1;j++)for(int i=-1;i<=0;i++){vec3 c=texture(u_tex,clamp(uv+vec2(i,j)*st,0.001,0.999)).rgb;m3+=c;s3+=c*c;}
m0*=0.25;m1*=0.25;m2*=0.25;m3*=0.25;
float v0=dot(abs(s0*0.25-m0*m0),vec3(1)),v1=dot(abs(s1*0.25-m1*m1),vec3(1)),v2=dot(abs(s2*0.25-m2*m2),vec3(1)),v3=dot(abs(s3*0.25-m3*m3),vec3(1));
vec3 kw=m0;float minV=v0;
if(v1<minV){minV=v1;kw=m1;}if(v2<minV){minV=v2;kw=m2;}if(v3<minV){minV=v3;kw=m3;}
vec3 col=mix(rawC,kw,0.56*keep);

// 2. 溪流实时波纹平面反射与湿润菲涅尔光泽（自动排除遮挡的暗黑溪石与紫粉亮花瓣）
if(lp.y>154.0){
  float xL=186.0+(lp.y-154.0)*0.88,xR=292.0+(lp.y-154.0)*2.55;
  float inStream=smoothstep(xL,xL+10.0,lp.x)*smoothstep(xR,xR-12.0,lp.x)*smoothstep(154.0,162.0,lp.y);
  float isWater=smoothstep(0.06,0.14,col.b)*smoothstep(0.16,0.02,col.r-col.g*0.65);
  float wMask=inStream*isWater;
  if(wMask>0.01){
    float wt=(lp.y-154.0)/54.0;
    float wave=sin(lp.y*2.4+u_phase*2.0+lp.x*0.05)*3.4+cos(lp.y*4.8-u_phase*2.0)*1.5;
    float reflY=clamp(150.0-(lp.y-152.0)*1.85,6.0,146.0);
    vec2 rUV=clamp(vec2((lp.x+wave*(0.5+wt))/539.0,reflY/208.0),vec2(0.002),vec2(0.998));
    vec3 rCol=texture(u_tex,rUV).rgb;
    float fres=0.34+0.26*wt;
    col=mix(col,col*0.62+rCol*vec3(0.75,0.95,1.05)*0.72,wMask*fres);
    float spec=smoothstep(0.78,0.98,sin(lp.y*3.1+u_phase*2.0+sin(lp.x*0.09)*2.2));
    col+=vec3(0.16,0.72,0.78)*spec*wMask*0.18;
  }
}

// 3. 双半径 10 点黄金螺旋梦幻生物荧光柔晕（Optical Bioluminescent Bloom）
vec3 bloom=vec3(0.0);
for(int i=0;i<10;i++){
  float fi=float(i),ang=fi*2.39996+0.3,rad=(2.6+fi*1.45);
  vec2 bUV=clamp(uv+vec2(cos(ang),sin(ang))*lpx*rad,vec2(0.001),vec2(0.999));
  vec3 bc=texture(u_tex,bUV).rgb;
  float hi=max(max(bc.r,bc.g),bc.b);
  float w=smoothstep(0.46,0.92,hi)/(1.0+fi*0.18);
  bloom+=bc*w;
}
col+=bloom*0.052;
fragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
const SPORES = Array.from({ length: 46 }, (_, i) => ({
sx: rnd(i, 1),
seed: rnd(i, 2),
r: 0.65 + rnd(i, 3) * 1.45,
spd: i % 3 === 0 ? 2 : 1,
isCyan: rnd(i, 4) > 0.42
}));
function getGlowSprite(kind) {
return sprite('ss03_glow_v7_' + kind, 64, 64, g => {
const c = kind === 'cyan' ? [76, 250, 236] : kind === 'ice' ? [168, 255, 248] : [196, 108, 255];
softGlow(g, 32, 32, 31, c, 0.85);
});
}
function fastGlow(g, kind, x, y, r, alpha) {
if (alpha <= 0.005) return;
g.save(); g.globalAlpha = clamp(alpha, 0, 1);
g.drawImage(getGlowSprite(kind), x - r, y - r, r * 2, r * 2);
g.restore();
}
function paintStarryMeadow(g, x0, y0, x1, y1, spreadY, count, sc0, sc1, seed) {
for (let s = 0; s < 5; s++) {
const q = (s + 0.5) / 5, gx = mix(x0, x1, q), gy = mix(y0, y1, q);
softGlow(g, gx, gy, spreadY * 2.1, s % 2 ? [116, 68, 224] : [52, 178, 222], 0.17);
}
for (let i = 0; i < Math.floor(count * 0.6); i++) {
const t = rnd(seed, i), jit = (rnd(seed + 3, i) - 0.5) * 2;
const px = mix(x0, x1, t) + (rnd(seed + 5, i) - 0.5) * 14;
const py = mix(y0, y1, t) + jit * spreadY * (0.6 + 0.4 * Math.sin(t * Math.PI));
const sc = mix(sc0, sc1, clamp((py - 102) / 96, 0, 1));
g.fillStyle = i % 3 === 0 ? '#0B2444' : i % 2 ? '#141B4C' : '#1E1D5A';
g.beginPath();
g.ellipse(px, py, (1.6 + rnd(seed + 7, i) * 1.9) * sc, (0.75 + rnd(seed + 9, i) * 0.95) * sc, (rnd(seed + 11, i) - 0.5) * 1.1, 0, TAU);
g.fill();
}
for (let i = 0; i < count; i++) {
const t = rnd(seed + 17, i), v = (rnd(seed + 19, i) - 0.5) * Math.pow(rnd(seed + 21, i), 0.55) * 2;
const cl = Math.sin(t * 16 + seed) * 2.6;
const px = mix(x0, x1, t) + (rnd(seed + 23, i) - 0.5) * 12;
const py = mix(y0, y1, t) + v * spreadY * (0.55 + 0.45 * Math.sin(t * Math.PI)) + cl * 0.45;
const sc = mix(sc0, sc1, clamp((py - 102) / 96, 0, 1)) * (0.65 + 0.45 * rnd(seed + 29, i));
const pick = rnd(seed + 31, i);
if (pick < 0.42) g.fillStyle = 'rgba(72,56,184,0.88)';
else if (pick < 0.74) g.fillStyle = 'rgba(116,72,222,0.90)';
else if (pick < 0.90) g.fillStyle = 'rgba(176,104,246,0.90)';
else if (pick < 0.96) g.fillStyle = 'rgba(236,158,255,0.92)';
else g.fillStyle = 'rgba(98,246,242,0.90)';
const rx = (0.68 + rnd(seed + 37, i) * 0.85) * sc, ry = (0.48 + rnd(seed + 41, i) * 0.65) * sc;
g.beginPath(); g.ellipse(px, py, rx, ry, (rnd(seed + 43, i) - 0.5) * 1.6, 0, TAU); g.fill();
}
}
function getChanterelleSprite(variant) {
return sprite('ss03_shroom_v9_' + variant, 96, 108, g => {
if (variant === 3) {
const cg = g.createLinearGradient(18, 36, 78, 64);
cg.addColorStop(0, '#74EEFC'); cg.addColorStop(0.48, '#2288CE'); cg.addColorStop(1, '#0C2B5E');
g.fillStyle = cg;
g.beginPath();
for (let i = 0; i <= 32; i++) {
const a = (i / 32) * TAU, ruf = 1 + 0.14 * Math.sin(a * 6 + 0.5) + 0.06 * Math.cos(a * 9);
const px = 48 + Math.cos(a) * 27 * ruf, py = 52 + Math.sin(a) * 12 * ruf;
i ? g.lineTo(px, py) : g.moveTo(px, py);
}
g.closePath(); g.fill();
g.fillStyle = 'rgba(8,28,68,0.58)';
g.beginPath(); g.ellipse(50, 55, 19, 6.5, 0.08, 0, Math.PI); g.fill();
g.strokeStyle = 'rgba(156,246,255,0.62)'; g.lineWidth = 0.85;
for (let i = 0; i < 9; i++) {
const q = (i - 4) / 4.5;
g.beginPath(); g.moveTo(48 + q * 8, 59); g.quadraticCurveTo(48 + q * 17, 54, 48 + q * 24, 48 + Math.abs(q) * 4); g.stroke();
}
return;
}
const dir = variant === 0 ? 1 : -1;
const baseX = 48 - dir * 16, botY = 98;
const rim = [];
for (let i = 0; i <= 28; i++) {
const q = i / 28;
const x0 = mix(12, 86, q);
const tilt = (q - 0.5) * dir * -15;
const arch = -Math.sin(q * Math.PI) * 14;
const lobe = Math.sin(q * Math.PI * 4.5 + variant * 1.3) * 5.2 + Math.cos(q * Math.PI * 8) * 2.2;
rim.push([x0, 32 + tilt + arch + lobe]);
}
const capG = g.createLinearGradient(16, 12, 80, 36);
capG.addColorStop(0, '#9E6AD4'); capG.addColorStop(0.5, '#583A9E'); capG.addColorStop(1, '#31246E');
g.fillStyle = capG;
g.beginPath();
for (let i = 0; i <= 28; i++) {
const [rx0, ry0] = rim[i], q = i / 28;
const dome = Math.sin(q * Math.PI) * 10.5 + Math.sin(q * Math.PI * 3 + variant) * 2.2;
i === 0 ? g.moveTo(rx0, ry0) : g.lineTo(rx0, ry0 - dome);
}
for (let i = 28; i >= 0; i--) g.lineTo(rim[i][0], rim[i][1] + 2);
g.closePath(); g.fill();
const bodyG = g.createLinearGradient(48 + dir * 8, 16, baseX, botY);
bodyG.addColorStop(0, '#C880E6');
bodyG.addColorStop(0.24, '#7E4EC2');
bodyG.addColorStop(0.55, '#3594C8');
bodyG.addColorStop(0.80, '#184A86');
bodyG.addColorStop(1, '#07142E');
g.fillStyle = bodyG;
g.beginPath();
g.moveTo(rim[0][0], rim[0][1]);
for (let i = 1; i < rim.length; i++) g.lineTo(rim[i][0], rim[i][1]);
g.bezierCurveTo(72, 54, baseX + 14, 72, baseX + 6, botY);
g.lineTo(baseX - 6, botY);
g.bezierCurveTo(baseX - 10, 72, 24, 54, rim[0][0], rim[0][1]);
g.closePath(); g.fill();
g.save(); g.clip();
const sideG = g.createLinearGradient(12, 42, 84, 48);
sideG.addColorStop(0, dir > 0 ? 'rgba(8,16,48,0.52)' : 'rgba(96,226,248,0.22)');
sideG.addColorStop(0.5, 'rgba(32,20,76,0.16)');
sideG.addColorStop(1, dir > 0 ? 'rgba(96,226,248,0.24)' : 'rgba(8,16,48,0.52)');
g.fillStyle = sideG; g.fillRect(0, 0, 96, 108);
for (let i = 1; i < rim.length - 1; i++) {
const [rx0, ry0] = rim[i], q = (i / (rim.length - 1)) - 0.5;
g.strokeStyle = i % 2 === 0 ? 'rgba(126,232,248,0.46)' : 'rgba(22,18,64,0.44)';
g.lineWidth = i % 3 === 0 ? 1.1 : 0.75;
g.beginPath();
g.moveTo(baseX + q * 9, botY - 8);
g.bezierCurveTo(baseX + dir * 6 + q * 16, 68, 48 + q * 48, 46, rx0, ry0);
g.stroke();
}
g.restore();
g.strokeStyle = 'rgba(232,176,252,0.68)'; g.lineWidth = 0.95;
poly(g, rim, false); g.stroke();
});
}
function getFloraSprite(variant) {
return sprite('ss03_flora_v8_' + variant, 44, 42, g => {
const isCyan = variant >= 2, seed = variant * 37 + 11;
for (let i = 0; i < 10; i++) {
const ang = -1.1 + (i / 9) * 2.2, len = 6 + rnd(seed, i) * 6;
g.save(); g.translate(22 + (rnd(seed + 2, i) - 0.5) * 9, 38); g.rotate(ang);
g.fillStyle = isCyan ? '#0A2B46' : '#151948';
g.beginPath(); g.ellipse(0, -len * 0.5, 1.2, len * 0.5, 0, 0, TAU); g.fill();
g.restore();
}
const cnt = isCyan ? 5 : 13;
for (let i = 0; i < cnt; i++) {
const bx = 22 + (rnd(seed + 5, i) - 0.5) * 14;
const tx = 22 + (rnd(seed + 7, i) - 0.5) * (isCyan ? 24 : 28);
const ty = 36 - ((isCyan ? 11 : 6) + rnd(seed + 13, i) * (isCyan ? 15 : 15));
g.strokeStyle = isCyan ? 'rgba(56,204,214,0.72)' : 'rgba(98,64,198,0.68)';
g.lineWidth = isCyan ? 0.9 : 0.75;
g.beginPath(); g.moveTo(bx, 38); g.quadraticCurveTo((bx + tx) * 0.5, (38 + ty) * 0.52, tx, ty); g.stroke();
if (isCyan) {
softGlow(g, tx, ty, 4.5, [86, 248, 240], 0.48);
g.fillStyle = '#B8FCF6';
g.beginPath(); g.ellipse(tx, ty, 1.35, 2.3, (tx - bx) * 0.04, 0, TAU); g.fill();
} else {
g.fillStyle = i % 3 === 0 ? '#5C54DC' : i % 2 ? '#985CE4' : '#DF8CFA';
for (let p = 0; p < 4; p++) {
const pa = (p / 4) * TAU + i * 0.7;
g.beginPath(); g.ellipse(tx + Math.cos(pa) * 1.1, ty + Math.sin(pa) * 0.88, 1.0, 0.62, pa, 0, TAU); g.fill();
}
}
}
});
}
function drawFiddlehead(g, x, y, hgt, dir, sway) {
const mx = x + dir * hgt * 0.14 + sway * 0.48, my = y - hgt * 0.54;
const tx = x + dir * hgt * 0.28 + sway, ty = y - hgt;
const stem = dense([[x, y], [mx, my], [tx, ty]], 6);
inkStroke(g, stem, 4.0, 2.6, 1.4, '#051022');
g.fillStyle = '#06142A';
for (let i = 2; i < stem.length - 3; i += 2) {
const [px, py] = stem[i], q = 1 - i / stem.length, lf = 2.1 + q * 3.2;
for (const s of [-1, 1]) {
g.beginPath(); g.ellipse(px + s * lf * 0.72, py - 0.7, lf, 1.0, s * 0.42, 0, TAU); g.fill();
}
}
const cx = tx + dir * 4.6, cy = ty + 3.3;
const sp = spiralPts(cx, cy, 7.5, 0.9, dir > 0 ? Math.PI * 1.05 : -0.05, 1.85, dir, 22);
inkStroke(g, sp, 2.5, 2.0, 1.1, '#051022');
}
function getMidFarSprite() {
return sprite('ss03_mid_far_v8', CW + 24, CH, g => {
const ox = 12;
for (const [bx, w0, col, lean] of [[42, 14, '#071E3E', 9], [122, 18, '#092244', 11], [158, 12.5, '#0B2A50', 14], [194, 9.5, '#0F3560', 16], [492, 13, '#071E3E', -9]]) {
inkStroke(g, dense([[ox + bx, 136], [ox + bx + lean * 0.5, 64], [ox + bx + lean, 0]], 5), w0, w0 * 0.76, w0 * 0.54, col);
inkStroke(g, dense([[ox + bx + lean * 0.55, 56], [ox + bx + lean + 22, 26], [ox + bx + lean + 46, 2]], 4), w0 * 0.44, w0 * 0.24, 0.9, col);
inkStroke(g, dense([[ox + bx + lean * 0.42, 72], [ox + bx + lean - 16, 44], [ox + bx + lean - 30, 18]], 4), w0 * 0.36, w0 * 0.20, 0.8, col);
}
g.fillStyle = '#05132B';
poly(g, [
[ox + 52, 138], [ox + 96, 116], [ox + 122, 103], [ox + 146, 98], [ox + 166, 105],
[ox + 184, 102], [ox + 210, 114], [ox + 236, 125], [ox + 256, 134], [ox + 274, 121],
[ox + 286, 108], [ox + 298, 104], [ox + 306, 95.5], [ox + 322, 95.0], [ox + 345, 95.8],
[ox + 358, 102], [ox + 378, 114], [ox + 412, 118], [ox + 476, 110],
[ox + 476, 154], [ox + 52, 154]
]); g.fill();
for (const [pts, c] of [
[[[274, 121], [286, 108], [298, 104], [306, 95.5], [316, 95.2], [312, 106], [294, 118]], '#164A72'],
[[[315, 95.2], [332, 95.0], [346, 95.8], [357, 101], [340, 106], [318, 104]], '#1F628A'],
[[[292, 118], [316, 107], [342, 108], [326, 120], [282, 127]], '#0D2E52'],
[[[114, 108], [146, 98], [166, 105], [152, 117], [118, 119]], '#144268'],
[[[167, 105], [184, 102], [208, 113], [190, 121], [164, 116]], '#1A527A']
]) {
g.fillStyle = c; poly(g, pts.map(([x, y]) => [ox + x, y])); g.fill();
}
bristle(g, [[ox + 304, 96.5], [ox + 332, 95.5], [ox + 354, 100]], 5.5, '#44A8BE', 0.58, 8, 19);
bristle(g, [[ox + 124, 103], [ox + 152, 101], [ox + 188, 106]], 6.5, '#328CA6', 0.50, 8, 23);
g.drawImage(getFloraSprite(2), ox + 122, 78, 24, 23);
g.drawImage(getFloraSprite(3), ox + 184, 84, 20, 19);
paintStarryMeadow(g, ox + 244, 136, ox + 422, 108, 5.8, 560, 0.45, 0.72, 101);
paintStarryMeadow(g, ox + 156, 122, ox + 232, 134, 4.8, 190, 0.42, 0.64, 203);
});
}
function getMidArchSprite() {
return sprite('ss03_mid_arch_v9', CW + 32, CH, g => {
const ox = 16;
g.fillStyle = '#06162E';
poly(g, dense([[ox + 194, 149], [ox + 206, 138], [ox + 228, 135], [ox + 252, 138], [ox + 276, 149], [ox + 242, 151]], 3)); g.fill();
gouache(g, ox + 232, 141, 24, 5.5, -0.04, '#144462', 71, 0.22);
bristle(g, [[ox + 210, 141], [ox + 256, 143]], 6, '#2E8A9C', 0.55, 7, 73);
g.drawImage(getFloraSprite(1), ox + 212, 114, 24, 23);
g.fillStyle = '#051226';
poly(g, dense([[ox - 16, 132], [ox + 110, 138], [ox + 162, 148], [ox + 198, 154], [ox + 188, 176], [ox + 218, 208], [ox - 16, 208]], 5)); g.fill();
g.fillStyle = '#0F3258';
poly(g, dense([[ox + 64, 138], [ox + 128, 140], [ox + 178, 150], [ox + 154, 165], [ox + 84, 158]], 4)); g.fill();
g.fillStyle = '#051226';
poly(g, dense([[ox + 555, 112], [ox + 448, 128], [ox + 362, 150], [ox + 286, 155], [ox + 344, 178], [ox + 416, 208], [ox + 555, 208]], 5)); g.fill();
g.fillStyle = '#10365C';
poly(g, dense([[ox + 522, 120], [ox + 438, 134], [ox + 366, 154], [ox + 414, 170], [ox + 522, 150]], 4)); g.fill();
paintStarryMeadow(g, ox + 52, 154, ox + 198, 202, 13.5, 660, 0.68, 1.15, 307);
paintStarryMeadow(g, ox + 348, 168, ox + 516, 192, 12.5, 520, 0.68, 1.12, 409);
const ROOTS = [
{
top: [[352, 156], [372, 128], [402, 108], [436, 98], [472, 92], [496, 122]],
bot: [[478, 134], [454, 116], [428, 114], [406, 124], [386, 144], [366, 158]],
spurs: [[[384, 130], [368, 148], [356, 164]], [[426, 114], [420, 138], [416, 155]]]
},
{
top: [[296, 162], [316, 138], [344, 126], [374, 124], [404, 138], [418, 158]],
bot: [[402, 160], [384, 144], [364, 138], [344, 140], [326, 151], [310, 164]],
spurs: [[[334, 138], [322, 155], [314, 167]], [[376, 136], [382, 152], [386, 165]]]
}
];
for (let ri = 0; ri < ROOTS.length; ri++) {
const R = ROOTS[ri];
g.fillStyle = 'rgba(2,6,16,0.92)';
poly(g, dense(R.bot.map(([x, y]) => [ox + x, y]), 4)); g.fill();
const holeC = R.bot[2];
softGlow(g, ox + holeC[0] - 4, holeC[1] + 12, 14, [52, 168, 212], 0.24);
g.strokeStyle = '#0D3244'; g.lineWidth = 0.9;
for (let m = 1; m < R.bot.length - 1; m++) {
const [mx, my] = R.bot[m], mh = 5 + ((ri * 7 + m * 5) % 8);
g.beginPath(); g.moveTo(ox + mx, my - 1); g.lineTo(ox + mx + (m % 2 ? 1 : -1), my + mh); g.stroke();
}
const topD = dense(R.top.map(([x, y]) => [ox + x, y]), 4);
const body = topD.concat(dense(R.bot.map(([x, y]) => [ox + x, y]), 4));
g.fillStyle = '#050F1E'; poly(g, body); g.fill();
for (const sp of R.spurs) inkStroke(g, dense(sp.map(([x, y]) => [ox + x, y]), 3), 6.4, 3.8, 1.2, '#050F1E');
g.save(); poly(g, body); g.clip();
for (let k0 = 1; k0 < topD.length - 1; k0 += 3) {
const [kx, ky] = topD[k0];
gouache(g, kx, ky + 3.5, 8 + (k0 % 4) * 3, 4.5, -0.25, k0 % 2 ? '#133E4C' : '#1B525A', ri * 30 + k0, 0.32);
}
bristle(g, topD.slice(0, Math.floor(topD.length * 0.78)), 14, '#1E5E68', 0.62, 12, 80 + ri * 13);
bristle(g, topD.slice(2, Math.floor(topD.length * 0.62)), 7, '#3A9694', 0.44, 7, 110 + ri * 17);
g.restore();
}
paintStarryMeadow(g, ox + 292, 160, ox + 392, 168, 4.5, 140, 0.58, 0.85, 611);
const ROCKS = [
[202, 166, 10, 3.8], [282, 163, 11, 4.0], [224, 183, 16, 6.2], [292, 179, 15, 5.8],
[348, 193, 24, 8.8], [256, 199, 14, 5.2], [402, 195, 22, 8.0], [446, 199, 28, 10.0], [306, 204, 21, 7.2]
];
for (let i = 0; i < ROCKS.length; i++) {
const [rx, ry, rw, rh] = ROCKS[i];
g.fillStyle = 'rgba(2,6,16,0.78)';
g.beginPath(); g.ellipse(ox + rx, ry + rh * 0.45, rw * 1.08, rh * 0.52, 0, 0, TAU); g.fill();
g.save();
g.beginPath(); g.rect(ox + rx - rw * 1.3, ry - rh * 1.5, rw * 2.6, rh * 1.85); g.clip();
gouache(g, ox + rx, ry + rh * 0.15, rw, rh, (i % 3 - 1) * 0.05, '#040C1C', rx + i, 0.15);
gouache(g, ox + rx - rw * 0.08, ry - rh * 0.15, rw * 0.82, rh * 0.65, -0.04, '#0F3450', rx + 17, 0.17);
gouache(g, ox + rx - rw * 0.14, ry - rh * 0.36, rw * 0.50, rh * 0.32, -0.06, '#1E5E78', rx + 31, 0.18);
g.restore();
g.strokeStyle = 'rgba(98,236,232,0.34)'; g.lineWidth = 0.7;
g.beginPath(); g.moveTo(ox + rx - rw * 0.92, ry + rh * 0.34); g.lineTo(ox + rx + rw * 0.88, ry + rh * 0.34); g.stroke();
}
});
}
function getFgTreeSprite() {
return sprite('ss03_fg_trees_v7', CW + 40, CH, g => {
const ox = 20;
g.fillStyle = '#040A16';
const lBody = dense([
[ox - 20, 142], [ox + 8, 114], [ox + 30, 74], [ox + 56, 32], [ox + 78, 0],
[ox + 132, 0], [ox + 108, 34], [ox + 86, 76], [ox + 74, 122], [ox + 68, 158],
[ox + 92, 192], [ox + 112, 208], [ox - 20, 208]
], 4);
poly(g, lBody); g.fill();
inkStroke(g, dense([[ox + 44, 60], [ox + 14, 32], [ox - 16, 10]], 4), 16, 10, 4.5, '#040A16');
inkStroke(g, dense([[ox + 96, 42], [ox + 158, 16], [ox + 236, 0]], 4), 20, 12, 4.5, '#040A16');
inkStroke(g, dense([[ox + 148, 19], [ox + 202, 23], [ox + 262, 6]], 4), 9.5, 5.5, 1.8, '#040A16');
const rBody = dense([
[ox + 559, 146], [ox + 520, 112], [ox + 496, 64], [ox + 484, 22], [ox + 476, 0],
[ox + 440, 0], [ox + 452, 36], [ox + 462, 80], [ox + 458, 126], [ox + 464, 156],
[ox + 436, 188], [ox + 416, 208], [ox + 559, 208]
], 4);
poly(g, rBody); g.fill();
inkStroke(g, dense([[ox + 486, 56], [ox + 518, 26], [ox + 554, 6]], 4), 15, 9.5, 4, '#040A16');
inkStroke(g, dense([[ox + 456, 42], [ox + 406, 15], [ox + 346, 0]], 4), 17, 10.5, 3.5, '#040A16');
g.save(); poly(g, lBody); g.clip();
bristle(g, [[ox + 116, 4], [ox + 82, 68], [ox + 66, 138]], 26, '#144662', 0.68, 16, 11);
bristle(g, [[ox + 94, 8], [ox + 58, 72], [ox + 42, 138]], 28, '#1E6276', 0.54, 15, 17);
bristle(g, [[ox + 78, 38], [ox + 56, 88]], 16, '#3EA4C6', 0.60, 11, 23);
bristle(g, [[ox + 46, 116], [ox + 20, 166], [ox + 50, 198]], 36, '#563694', 0.62, 16, 29);
bristle(g, [[ox + 62, 128], [ox + 58, 188]], 18, '#8856CC', 0.50, 11, 33);
g.restore();
g.save(); poly(g, rBody); g.clip();
bristle(g, [[ox + 450, 8], [ox + 466, 76], [ox + 460, 144]], 24, '#154C68', 0.66, 15, 41);
bristle(g, [[ox + 472, 18], [ox + 486, 84], [ox + 506, 142]], 26, '#1F6074', 0.52, 14, 47);
bristle(g, [[ox + 468, 84], [ox + 486, 138], [ox + 456, 188]], 32, '#5E3A9E', 0.62, 15, 53);
bristle(g, [[ox + 494, 94], [ox + 522, 152]], 22, '#8C58CE', 0.52, 11, 59);
g.restore();
for (let i = 0; i < 150; i++) {
const isR = i >= 80;
const lx = ox + (isR ? 345 + rnd(i, 1) * 208 : -12 + rnd(i, 1) * 272);
const ly = rnd(i, 2) * ((lx - ox < 52 || lx - ox > 492) ? 30 : 25);
g.save(); g.translate(lx, ly); g.rotate((rnd(i, 3) - 0.5) * 2.4);
g.fillStyle = i % 5 === 0 ? '#0C2C4A' : '#040B18';
g.beginPath(); g.ellipse(0, 0, 4.6 + rnd(i, 4) * 3.6, 1.8 + rnd(i, 5) * 1.1, 0, 0, TAU); g.fill();
g.restore();
}
});
}
const FLORA_SPOTS = [
[118, 130, 0.72, 2], [142, 134, 0.80, 2], [176, 146, 0.76, 0], [234, 145, 0.68, 1],
[130, 156, 0.88, 0], [150, 166, 0.96, 1], [168, 176, 1.02, 0], [186, 188, 1.05, 1],
[202, 198, 0.98, 0], [142, 186, 0.94, 1], [160, 198, 1.00, 0], [84, 182, 0.88, 1],
[414, 108, 0.80, 2], [434, 112, 0.76, 3], [388, 168, 0.90, 0], [412, 174, 0.96, 1],
[436, 178, 1.00, 0], [468, 142, 0.94, 3], [486, 136, 0.88, 2], [358, 174, 0.86, 1],
[452, 186, 0.98, 2], [474, 182, 1.02, 0], [496, 174, 1.04, 1], [516, 182, 0.98, 0]
];
CELLS[2] = (k, w, h, u) => {
const ph = (u / CYC) * TAU;
const pxMidFar = Math.sin(ph) * 3.8;
const pxMid = Math.sin(ph) * 7.6;
const pxFg = Math.sin(ph) * 14.0;
const bioWave = (x, y) => 0.5 + 0.5 * Math.sin(ph * 2 - (x * 0.013 + y * 0.018));
const dx = 335 + pxMidFar, dy = 95.5;
glCompose(k, 'ss03_post_v8', BIOLUM_POST_FRAG, g => {
glLayer(g, 'ss03_aurora_v8', BIOLUM_BG_FRAG, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
}, gg => {
const sg = gg.createLinearGradient(0, 0, 0, CH);
sg.addColorStop(0, '#050C1D'); sg.addColorStop(0.5, '#103870'); sg.addColorStop(1, '#06152C');
gg.fillStyle = sg; gg.fillRect(0, 0, CW, CH);
}, 2);
g.drawImage(getMidFarSprite(), -12 + pxMidFar, 0, CW + 24, CH);
const deerLift = 0.5 - 0.5 * Math.cos(ph);
const ringP = ((u / CYC) + 0.52) % 1;
if (ringP < 0.72) {
const rq = ringP / 0.72, rr = 4 + rq * 42, ra = Math.sin(rq * Math.PI) * (1 - rq * 0.45) * 0.56;
g.strokeStyle = `rgba(162,255,244,${ra.toFixed(3)})`; g.lineWidth = 1.3 * (1 - rq * 0.6);
g.beginPath(); g.ellipse(dx - 4, dy - 22, rr, rr * 0.60, -0.1, 0, TAU); g.stroke();
}
fastGlow(g, 'ice', dx - 1, dy - 12, 32, 0.46 + 0.16 * deerLift);
const liftHoof = Math.max(0, Math.sin(ph - 0.55)) * 2.6;
inkStroke(g, dense([[dx - 3.8, dy - 8.2], [dx - 3.4, dy - 3.6], [dx - 3.0, dy + 0.6]], 3), 1.35, 0.9, 0.6, '#8CECE8');
inkStroke(g, dense([[dx + 4.8, dy - 8.8], [dx + 6.4, dy - 4.0], [dx + 5.6, dy + 0.7]], 3), 1.65, 0.95, 0.6, '#8CECE8');
const dg = g.createLinearGradient(dx - 4, dy - 12, dx + 4, dy - 5);
dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(0.55, '#D8FFF9'); dg.addColorStop(1, '#84E8EA');
g.fillStyle = dg;
g.fill(new Path2D(`M ${(dx - 6.8).toFixed(2)} ${(dy - 9.0).toFixed(2)} C ${(dx - 6.2).toFixed(2)} ${(dy - 11.0).toFixed(2)}, ${(dx - 3.8).toFixed(2)} ${(dy - 11.6).toFixed(2)}, ${(dx - 1.2).toFixed(2)} ${(dy - 10.8).toFixed(2)} C ${(dx + 1.8).toFixed(2)} ${(dy - 10.2).toFixed(2)}, ${(dx + 5.0).toFixed(2)} ${(dy - 11.2).toFixed(2)}, ${(dx + 7.4).toFixed(2)} ${(dy - 10.0).toFixed(2)} C ${(dx + 8.5).toFixed(2)} ${(dy - 10.2).toFixed(2)}, ${(dx + 9.2).toFixed(2)} ${(dy - 9.6).toFixed(2)}, ${(dx + 9.5).toFixed(2)} ${(dy - 8.6).toFixed(2)} C ${(dx + 8.5).toFixed(2)} ${(dy - 8.6).toFixed(2)}, ${(dx + 7.8).toFixed(2)} ${(dy - 7.8).toFixed(2)}, ${(dx + 6.8).toFixed(2)} ${(dy - 6.7).toFixed(2)} C ${(dx + 4.2).toFixed(2)} ${(dy - 6.1).toFixed(2)}, ${(dx + 1.2).toFixed(2)} ${(dy - 7.0).toFixed(2)}, ${(dx - 2.2).toFixed(2)} ${(dy - 6.5).toFixed(2)} C ${(dx - 4.8).toFixed(2)} ${(dy - 5.9).toFixed(2)}, ${(dx - 6.9).toFixed(2)} ${(dy - 6.9).toFixed(2)}, ${(dx - 6.8).toFixed(2)} ${(dy - 9.0).toFixed(2)} Z`));
inkStroke(g, dense([[dx - 5.4, dy - 7.8], [dx - 6.8 - deerLift * 0.9, dy - 3.8 - liftHoof * 0.65], [dx - 6.0 - deerLift * 0.7, dy + 0.6 - liftHoof]], 3), 1.55, 0.95, 0.65, '#EEFFFD');
inkStroke(g, dense([[dx + 6.2, dy - 8.6], [dx + 8.3, dy - 3.8], [dx + 7.4, dy + 0.8]], 3), 1.95, 1.0, 0.65, '#EEFFFD');
const hx = dx - 6.8 + deerLift * 1.8, hy = dy - 17.2 - deerLift * 2.8;
inkStroke(g, dense([[dx - 5.2, dy - 9.2], [dx - 7.2 + deerLift * 0.5, dy - 13.2 - deerLift * 1.3], [hx, hy]], 4), 2.8, 1.95, 1.4, '#F6FFFE');
g.save(); g.translate(hx, hy); g.rotate(-0.16 + deerLift * 0.24);
g.fillStyle = '#FFFFFF';
g.fill(new Path2D('M 1.2 -1.2 C -0.8 -1.8, -3.2 -1.0, -4.8 -0.1 C -4.9 0.5, -3.4 1.1, -1.2 1.2 C 0.4 1.2, 1.4 0.4, 1.2 -1.2 Z'));
g.fill(new Path2D('M 0.6 -0.9 C 1.8 -2.6, 3.2 -3.0, 3.6 -2.2 C 2.8 -1.2, 1.6 -0.6, 0.6 -0.9 Z'));
inkStroke(g, dense([[0.2, -1.2], [-2.4, -5.6], [-1.0, -9.8], [-3.4, -12.8]], 4), 1.05, 0.75, 0.32, '#FFFFFF');
inkStroke(g, dense([[0.6, -1.1], [2.4, -5.4], [4.8, -9.0], [3.8, -12.0]], 4), 1.0, 0.72, 0.32, '#C8FFF8');
g.strokeStyle = '#ECFFFC'; g.lineWidth = 0.68; g.lineCap = 'round';
g.beginPath();
g.moveTo(-1.5, -3.8); g.quadraticCurveTo(-4.4, -5.4, -5.6, -7.4);
g.moveTo(-1.5, -7.2); g.quadraticCurveTo(-4.0, -8.8, -5.0, -10.8);
g.moveTo(2.0, -4.2); g.quadraticCurveTo(0.8, -6.6, 1.2, -8.8);
g.moveTo(3.8, -7.4); g.quadraticCurveTo(6.0, -8.6, 6.8, -10.4);
g.stroke();
g.restore();
fastGlow(g, 'cyan', 118 + pxMid, 126, 44, 0.30);
g.drawImage(getChanterelleSprite(0), 86 + pxMid * 0.85, 102, 42, 46);
g.drawImage(getMidArchSprite(), -16 + pxMid, 0, CW + 32, CH);
fastGlow(g, 'cyan', 248 + pxMid * 0.4, 159, 30, 0.30 + 0.10 * Math.sin(ph * 2));
for (const [rx, ry, maxR, off, isPurp] of [[252, 165, 20, 0.0, false], [312, 187, 26, 0.38, false], [278, 179, 18, 0.72, true]]) {
const rp = ((u / CYC) * 2 + off) % 1;
const rad = 5 + rp * maxR, al = Math.sin(rp * Math.PI) * (1 - rp * 0.4) * 0.32;
g.strokeStyle = isPurp ? `rgba(196,128,250,${al.toFixed(3)})` : `rgba(106,248,238,${al.toFixed(3)})`;
g.lineWidth = 0.75 - rp * 0.3;
g.beginPath(); g.ellipse(rx + pxMid * 0.5, ry, rad, rad * 0.18, 0, 0, TAU); g.stroke();
}
for (let i = 0; i < FLORA_SPOTS.length; i++) {
const [fx, fy, fsc, vIdx] = FLORA_SPOTS[i];
const wx = fx + pxMid, pulse = bioWave(fx, fy), fsw = Math.sin(ph * 2 + fx * 0.06) * 0.08;
fastGlow(g, vIdx >= 2 ? 'cyan' : 'purp', wx, fy - 7 * fsc, 16 * fsc, 0.14 + 0.24 * pulse);
g.save(); g.translate(wx, fy); g.rotate(fsw); g.scale(fsc, fsc);
g.globalAlpha = 0.78 + 0.22 * pulse;
g.drawImage(getFloraSprite(vIdx), -22, -38, 44, 42);
g.restore();
}
for (const [sx, sy, sh, dir] of [[94, 198, 9.5, -0.8], [103, 193, 12.5, -0.4], [112, 199, 8.0, 0.5], [123, 195, 11.0, 0.9], [132, 202, 7.5, 0.7], [426, 192, 10.0, -0.7], [435, 196, 7.8, 0.6]]) {
const wx = sx + pxMid, p = bioWave(sx, sy), sw = Math.sin(ph * 2 + sx) * 1.0 + dir * 1.1;
fastGlow(g, 'cyan', wx + sw, sy - sh, 8.5, 0.28 + 0.30 * p);
g.strokeStyle = 'rgba(112,244,238,0.76)'; g.lineWidth = 0.9;
g.beginPath(); g.moveTo(wx, sy); g.quadraticCurveTo(wx + sw * 0.4, sy - sh * 0.55, wx + sw, sy - sh); g.stroke();
g.fillStyle = `rgba(154,255,248,${(0.80 + 0.20 * p).toFixed(3)})`;
g.beginPath(); g.ellipse(wx + sw, sy - sh, 2.7, 1.8, dir * 0.14, Math.PI, TAU); g.fill();
}
for (const [fx, fy, fh, dir, off] of [
[94, 156, 62, 1, 0.0], [108, 164, 49, 1, 0.5], [122, 170, 56, 1, 1.0], [136, 175, 41, 1, 1.5],
[149, 180, 29, -1, 2.0], [82, 160, 46, -1, 0.8], [116, 176, 33, 1, 1.3], [412, 186, 35, -1, 1.2]
]) {
const fSw = Math.sin(ph - off) * 7.2 + Math.sin(ph * 2 - off * 1.3) * 4.0;
drawFiddlehead(g, fx + pxMid * 1.06, fy, fh, dir, fSw);
}
g.drawImage(getFgTreeSprite(), -20 + pxFg, 0, CW + 40, CH);
g.strokeStyle = '#040A16'; g.fillStyle = '#051020'; g.lineWidth = 1.25;
for (const [vx, vLen] of [
[94, 48], [114, 68], [136, 40], [158, 58], [180, 46], [202, 62], [224, 38], [248, 28],
[282, 24], [346, 34], [364, 48], [384, 64], [404, 44], [422, 54], [440, 38]
]) {
const bx = vx + pxFg, sw1 = Math.sin(ph - vx * 0.03) * 5.2, sw2 = Math.sin(ph * 2 - vx * 0.05) * 4.0 + sw1 * 1.35;
g.beginPath(); g.moveTo(bx, 0); g.bezierCurveTo(bx + sw1 * 0.5, vLen * 0.36, bx + sw1, vLen * 0.7, bx + sw2, vLen); g.stroke();
const steps = Math.max(3, Math.floor(vLen / 9));
for (let l = 1; l <= steps; l++) {
const q = l / (steps + 0.4), lx0 = bx + mix(sw1 * 0.25, sw2, q), ly0 = vLen * q;
g.beginPath();
g.ellipse(lx0 - 1.8, ly0, 2.2, 0.95, -0.45, 0, TAU);
g.ellipse(lx0 + 1.8, ly0 + 1.4, 2.2, 0.95, 0.45, 0, TAU);
g.fill();
}
}
for (const [mx, my, w0, h0, rot, varIdx] of [
[56, 54, 38, 34, -0.10, 3], [74, 68, 34, 30, 0.14, 3],
[26, 148, 66, 74, 0.08, 0], [54, 166, 76, 80, 0.22, 0], [6, 174, 50, 56, -0.14, 0],
[512, 114, 78, 82, -0.16, 1], [486, 138, 54, 60, -0.22, 1], [528, 146, 50, 56, 0.14, 1]
]) {
const wx = mx + pxFg + Math.sin(ph + my * 0.05) * 1.4, p = bioWave(mx, my);
const nod = Math.sin(ph * 2 - mx * 0.04) * 0.042;
fastGlow(g, varIdx === 3 ? 'cyan' : 'purp', wx, my - h0 * 0.12, w0 * 0.80, 0.18 + 0.20 * p);
g.save(); g.translate(wx, my + h0 * 0.36); g.rotate(rot + nod);
g.drawImage(getChanterelleSprite(varIdx), -w0 * 0.5, -h0 * 0.86, w0, h0);
g.restore();
}
g.fillStyle = '#040B18';
poly(g, dense([[-24 + pxFg, 184], [26 + pxFg, 190], [68 + pxFg, 198], [92 + pxFg, 208], [-24 + pxFg, 208]], 3)); g.fill();
poly(g, dense([[474 + pxFg, 208], [496 + pxFg, 184], [532 + pxFg, 164], [564 + pxFg, 156], [564 + pxFg, 208]], 3)); g.fill();
g.drawImage(getFloraSprite(0), 4 + pxFg, 170, 32, 30);
g.drawImage(getFloraSprite(1), 498 + pxFg, 160, 34, 32);
for (let i = 0; i < SPORES.length; i++) {
const S = SPORES[i], prog = ((u / CYC) * S.spd + S.seed) % 1;
const px = 22 + S.sx * 494 + Math.sin(prog * TAU * 1.5 + i) * 14 + pxMid * 0.5;
const py = 204 - prog * 178;
const al = Math.sin(prog * Math.PI);
fastGlow(g, S.isCyan ? 'cyan' : 'purp', px, py, S.r * 4.5, al * 0.46);
g.fillStyle = S.isCyan ? `rgba(148,255,246,${(al * 0.94).toFixed(3)})` : `rgba(232,162,255,${(al * 0.94).toFixed(3)})`;
g.beginPath(); g.arc(px, py, S.r, 0, TAU); g.fill();
}
}, (gl, prg) => {
gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
gl.uniform2f(gl.getUniformLocation(prg, 'u_deer'), dx - 2, dy - 12);
}, 3);
};
}
return { width: 539, height: 208, cycle: 6.4, cells: CELLS, fonts: [] };
});
