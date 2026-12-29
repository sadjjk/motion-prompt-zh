/* Motion Prompt · pack "storystyles" · MIT License (c) 2026 sadjjk · https://github.com/lhlGitHub/frame-atlas */
MotionPrompt.pack('storystyles', function () {
  // @kit
  // 叙事与绘本画风（539x208、6.4s 无缝循环；纯函数依赖 u，3x 超清离屏笔刷烘焙 + 局部精灵 + 实时动态微笔触）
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

  // 二维连续值噪声与分形布朗运动（FBM）：驱动云峰、金箔氧化斑、树皮青苔、岩彩颗粒聚落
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

  // 3x 超清全幅静态基底层与局部透明部件精灵缓存（不读写主画布像素矩阵，完美支持详情页 3x 矢量缩放）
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
  // 中锋可变粗细铁线/游丝勾线（起笔顿、行笔匀、收笔尖）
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
  // 真实水粉/蛋彩圆润笔肚块：用连续谐波代替生硬多边形锯齿，可选叠半透明水渍微深边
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
  // 多鬃毛干刷飞白笔触：沿路径散开多根长短粗细微错的鬃毛丝，营造手绘干笔飞白肌理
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
  // 方向性锥度毛羽簇：用于逆光神鹿成束金毛、猛禽炸毛与针毡绒丝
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

  // 共享单例惰性离屏 WebGL2 着色器引擎（跨分片共享单一上下文，避免拆片后创建多个 WebGL2 上下文抢占 GPU；配 Canvas 2D 降级兜底，保持 scalable: true）
  const _glPool = (typeof globalThis !== 'undefined' && (globalThis.__mpStoryGL || (globalThis.__mpStoryGL = { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null })))
    || { cv: null, gl: null, tex: null, unavailable: false, progs: {}, stCv: null, stCtx: null };
  function glRun(key, fragSrc, setUni, texCanvas = null, scale = RES) {
    if (_glPool.unavailable) return null;
    const W = CW * scale, H = CH * scale;
    if (!_glPool.cv) {
      _glPool.cv = document.createElement('canvas'); _glPool.cv.width = W; _glPool.cv.height = H;
      const ctx = _glPool.cv.getContext && _glPool.cv.getContext('webgl2', { premultipliedAlpha: false });
      // Node build.mjs evalPack 的 inert Proxy 上所有属性同引用，通过常量不等式区分真实浏览器 WebGL2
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
  // 全画幅媒介与光学统御合成管线：将离屏高分 2D 舞台（可含 glLayer 背景 + 高密体积笔触角色前景）送入 WebGL2 后处理着色器统一施加笔触/纸绢肌理/实时水影/柔焦/全局色温；无 WebGL2 时自动原样回退至 2D 舞台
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
  // @element 01
  // 01 毛毡布艺定格（★ 极限标杆）：WebGL2 3D SDF 微距毛毡木偶雕塑（倾身托云、穿堂风吹毛线卷发与斗篷、4 颗循环滴落玻璃雨滴）+ 浅景深木窗流云吊篮摇曳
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
      // 1. 静态灰泥墙与窗外晴空底色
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

      // 2. 动态环境层：窗外积云匀速横越 + 左墙暖阳树影光斑呼吸摇曳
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

      // 3. 剥漆青蓝旧木窗框、半透玻璃反光、陶盆与左上藤蔓基底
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

      // 4. 动态近景植物：穿堂风吹拂窗台绒球黄花与常春藤 + 左侧编织花篮钟摆摇晃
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

      // 5. 满帧 60fps/120fps 连续时间丝滑渲染（取消抽帧阶梯，2x 原生 Retina WebGL2 + 预烘焙软投影零 filter 阻塞）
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

  // @element 02
  // 02 先锋几何剪影：GLSL 丝网版画高耸火红秋林海与流转暖金天幕 + 全画幅版画刮刀干刷/光学暖金漫射统御合成 + 拱颈鹰钩巨喙赤眼巨鸦挥翼俯冲对峙民俗金斗篷提灯少女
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

    // 全画幅丝网版画与刮刀干刷光学统御后处理着色器（消除矢量刀割边缘，注入暗部紫蓝/暗红刮刀飞白、版画棉纸颗粒与暖金光学漫射）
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

    // 斜向丝网干刷白桦巨干精灵（柔和紫灰背光至暖灰粉受光干刷过渡 + 扁平顺皮黑紫横裂斑）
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

    // 宽幅板状丝网刮刀飞羽精灵（温润浓郁灰紫罗兰 + 原画标志性金杏橙版画套色飞白斑！）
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
        // 原画左翼羽毛上的金杏与橘红丝网套色干刷斑点！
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
        // 对标原画右侧巨岩：顶部较平缓（y=8..14），左侧在 x=56..96 陡峭斜落入谷底！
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
        // 对标原画左下崖台：少女脚下平实，向右略凹后在崖尖 (238, 2) 峭拔昂起！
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

        // 巨鸦斜对角宽幅板状灰紫罗兰刮刀飞羽群（饱满下垂至原画高度 + 42px 磅礴扇翅 + 白桦旁斜透金光羽隙）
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

        // 上层深靛黑紫主翼肩（宽幅自然阶梯羽缘而非等距三角齿，左上角斜切敞开露出火红秋林冠！）
        g.save(); g.translate(0, -flap * 6.8 + lunge * 4.5);
        g.fillStyle = '#151633';
        poly(g, [
          [-18, 28], [156, -10], [238, -18], [218, 14],
          [184, 24], [186, 17], [142, 38], [145, 30],
          [94, 58], [97, 49], [42, 78], [-18, 96]
        ]); g.fill();
        bristle(g, [[12, 66], [186, 6]], 22, '#4A3F84', 0.36, 10, 44);
        g.restore();

        // 最左前景斜穿画幅的双色白桦巨干
        g.drawImage(birchFront, -18 + pxNear, -6, 108, 216);

        // 右侧平缓顶面陡峭左坡的刮刀巨岩（右移露出前爪趾背悬空衬红林的立体张力！）
        g.drawImage(cliffRSpr, 304 + pxCliffR, 88, 270, 124);

        // 巨鸦干净紧绷的魁梧紫罗兰拱颈（裁切内部干刷不溢出！）+ Z 字形猛禽折角大腿与锥形跗跖小腿 + 硬朗铁钩四巨爪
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

        // 原画标志性猛禽大腿前折亮金/浅紫轮廓线 + 向踝部自然收细的锥度跗跖骨小腿
        g.fillStyle = '#13152F';
        poly(g, [[thighTopX, thighTopY - 2], [hockX + 16, hockY - 8], [hockX + 13, hockY + 6], [ankX + 13, ankY + 4], [ankX - 12, ankY + 3], [hockX - 11, hockY + 1]]); g.fill();
        inkStroke(g, [[thighTopX, thighTopY], [hockX - 10, hockY + 2]], 2.0, 1.6, 0.8, 'rgba(238,168,118,0.72)');
        bristle(g, [[hockX - 3, hockY + 4], [ankX - 2, ankY - 2]], 11, '#6C64AE', 0.46, 8, 62);
        bristle(g, [[hockX - 8, hockY + 6], [ankX - 8, ankY - 2]], 6, '#D88462', 0.34, 5, 65);

        // 四根硬朗骨节折角、悬空探出岩脊并垂直下钩扣入岩石左陡坡的钢铁猛禽巨爪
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

        // 霸气俯冲鸦首（顺滑额骨竖直冠羽不横叉胡须 + 拱颈底线一气呵成无折角 + 陡峭鹰钩长喙 + 饱满红宝石凶眼）
        const hx = 198 - lunge * 15, hy = -4 + lunge * 18, hRot = -lunge * 0.072;
        g.save(); g.translate(hx + 82, hy + 46); g.rotate(hRot); g.translate(-82, -46);
        g.fillStyle = '#151633';
        poly(g, [[8, 60], [9, 14], [22, -46], [262, -46], [226, 36], [156, 48], [104, 54], [58, 66]]); g.fill();
        bristle(g, [[20, 38], [42, -18]], 18, '#6656AC', 0.46, 9, 71);
        bristle(g, [[112, 28], [178, 30], [224, 24]], 24, '#56489A', 0.38, 11, 79);
        // 顺着额骨向上/向下紧贴炸开的竖直锋利冠羽（还原原画额侧竖直金光裂口，告别横叉胡须！）
        for (const [fx, fy, fa, fl, fw, bend] of [
          [11, 34, 1.82, 28, 8, 0.08], [14, 16, 1.78, 30, 9, 0.08], [18, -2, 1.74, 32, 10, 0.07]
        ]) {
          featherTuft(g, fx, fy, fa + Math.sin(ph * 2 + fy * 0.05) * 0.025, fl, fw, bend, '#151633');
        }

        // 下喙（从陡峭喙尖 (-2, 138) 一路顺滑衔接至眼后口角 (114, 52)，构成原画宏伟流线！）
        g.save(); g.translate(68, 68); g.rotate(-lunge * 0.058); g.translate(-68, -68);
        g.fillStyle = '#2B375D';
        g.beginPath(); g.moveTo(56, 70); g.lineTo(114, 52);
        g.quadraticCurveTo(54, 92, -2, 138);
        g.quadraticCurveTo(24, 102, 56, 70); g.closePath(); g.fill();
        bristle(g, [[88, 62], [16, 118]], 8, '#4A5D8C', 0.38, 5, 84);
        inkStroke(g, [[106, 55], [48, 96], [-1, 137]], 1.0, 1.8, 0.6, `rgba(255,196,108,${(0.28 + lunge * 0.42).toFixed(3)})`);
        g.restore();

        // 上喙（对标原画陡峭有力外拱鹰钩长喙：从额根 (8, 58) 陡峭外拱弯落至 (-3, 139)！）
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

        // 眼下原画标志性冷灰蓝紫颧羽切面与顺颈向后挑出的短锐颊羽尖
        g.fillStyle = '#3C4C7C';
        poly(g, [[38, 76], [78, 63], [134, 30], [120, 47], [130, 45], [104, 59], [114, 58], [62, 76]]); g.fill();

        // 宽阔饱满 64x28px 斜向红宝石杏仁怒眼（上睑微拱怒眉 + 下睑饱满圆弧 + 前下 1/3 弯月黑竖瞳）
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

        // 左下微昂嶙峋断崖石台、风灯地面暖光与三果灵动野草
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

        // 精雕绘本提灯少女（微屈肘上提手腕 + 无封顶线的灵动东欧民俗剪纸花穗琥珀金大斗篷）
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

        // 醇厚琥珀金大斗篷 + 单底边开放生长的东欧民俗剪纸花穗丛（无生硬上封口线！）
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

        // 精致铁艺玻璃风灯（从微抬手腕自然悬垂）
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

        // 最前景大视差左下弯曲深靛对生叶枝条 + 右下柔和垂拱的暖橙红大阔叶（不过度遮挡青石！）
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

        // 26 片被鸦翅狂风卷着横穿全画幅的翻转秋叶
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
  // @element 03
  // 03 荧光夜林：GLSL 折叠 S 形丝绸北极光、繁茂分叉远古密林与多股白沫叠水溪瀑 + 全画幅实时水波镜面反射/双半径荧光柔晕/厚涂笔触统御 + 千簇紫色星河花海、荷叶褶荧光巨蕈与回眸昂首星环神鹿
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

    // 全画幅奇幻原画厚涂笔触、实时溪流水波平面反射与双半径生物荧光柔晕统御着色器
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

    // 漫山遍野“群青紫罗兰星河”细腻厚涂发光苔原花海笔刷（对标原画深邃群青紫—紫罗兰细碎星沙质感，告别艳粉爆米花团！）
    function paintStarryMeadow(g, x0, y0, x1, y1, spreadY, count, sc0, sc1, seed) {
      for (let s = 0; s < 5; s++) {
        const q = (s + 0.5) / 5, gx = mix(x0, x1, q), gy = mix(y0, y1, q);
        softGlow(g, gx, gy, spreadY * 2.1, s % 2 ? [116, 68, 224] : [52, 178, 222], 0.17);
      }
      // 第 1 遍：底层深墨青与暗靛紫苔藓草丛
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
      // 第 2 遍：如紫色星沙般细碎密集的群青紫、紫罗兰与星点薰衣草粉/冰青微花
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

    // 预烘焙野生斜生不对称荷叶褶荧光喇叭巨蕈精灵（深幽海蓝根部 -> 半透明冰青紫罗兰纵向凹凸菌褶 -> 灰紫与薰衣草荷叶波浪唇缘，告别T字对称雨伞！）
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
        // 不对称野生斜向扇形喇叭口（一侧高扬舒展、另一侧柔美低垂，底部收进幽暗青苔影）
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
        // 后侧微露的柔和灰紫罗兰荷叶伞盖顶面（双唇立体翻边，还原原画斜侧视鸡油菌/喇叭菌饱满花冠！）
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

        // 主体斜向扇形漏斗：柔薰衣草灰紫冠缘 -> 深紫罗兰中段 -> 幽青蓝菌褶束 -> 深海暗蓝根部（无灯泡亮白底！）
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

        // 雕刻立体凹凸明暗纵向菌褶与深色背光沟槽（还原原画厚涂写实菌褶肌理！）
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

    // 预烘焙近景细腻野生群青紫罗兰花穗簇 & 纤巧弯茎冰青白水滴球茎花精灵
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

    // 苍劲纯粹深墨青螺旋卷蕨剪影（靠背后明亮青蓝林雾自然衬出硬朗蜗牛卷轮廓！）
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
        // 中远景两侧苍劲倾斜分叉古树（完全去除右上圆坨坨 gouache 球，交由背景着色器高频针阔碎叶深林自然呈现！）
        for (const [bx, w0, col, lean] of [[42, 14, '#071E3E', 9], [122, 18, '#092244', 11], [158, 12.5, '#0B2A50', 14], [194, 9.5, '#0F3560', 16], [492, 13, '#071E3E', -9]]) {
          inkStroke(g, dense([[ox + bx, 136], [ox + bx + lean * 0.5, 64], [ox + bx + lean, 0]], 5), w0, w0 * 0.76, w0 * 0.54, col);
          inkStroke(g, dense([[ox + bx + lean * 0.55, 56], [ox + bx + lean + 22, 26], [ox + bx + lean + 46, 2]], 4), w0 * 0.44, w0 * 0.24, 0.9, col);
          inkStroke(g, dense([[ox + bx + lean * 0.42, 72], [ox + bx + lean - 16, 44], [ox + bx + lean - 30, 18]], 4), w0 * 0.36, w0 * 0.20, 0.8, col);
        }

        // 左中叠翠覆苔双岩丘与陡峭嶙峋鹰嘴岩角神鹿山（对标原画硬朗台阶状青蓝岩石折面！）
        g.fillStyle = '#05132B';
        poly(g, [
          [ox + 52, 138], [ox + 96, 116], [ox + 122, 103], [ox + 146, 98], [ox + 166, 105],
          [ox + 184, 102], [ox + 210, 114], [ox + 236, 125], [ox + 256, 134], [ox + 274, 121],
          [ox + 286, 108], [ox + 298, 104], [ox + 306, 95.5], [ox + 322, 95.0], [ox + 345, 95.8],
          [ox + 358, 102], [ox + 378, 114], [ox + 412, 118], [ox + 476, 110],
          [ox + 476, 154], [ox + 52, 154]
        ]); g.fill();
        // 棱角分明的极光青蓝受光岩石块面与深海蓝石缝（不把整个山坡淹没在花里，清晰保留青蓝苔岩体积！）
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

        // 左中远丘顶部的冰青发光灌木 + 沿神鹿山腰斜向流淌的纤细群青紫星河花带（收敛带宽以露出上方嶙峋青石山体！）
        g.drawImage(getFloraSprite(2), ox + 122, 78, 24, 23);
        g.drawImage(getFloraSprite(3), ox + 184, 84, 20, 19);
        paintStarryMeadow(g, ox + 244, 136, ox + 422, 108, 5.8, 560, 0.45, 0.72, 101);
        paintStarryMeadow(g, ox + 156, 122, ox + 232, 134, 4.8, 190, 0.42, 0.64, 203);
      });
    }

    function getMidArchSprite() {
      return sprite('ss03_mid_arch_v9', CW + 32, CH, g => {
        const ox = 16;
        // 瀑布正上方的原画标志性中景覆苔拦水礁石岛坎（让小瀑布真实从苔石坝坎上跌落，告别平湖白横杠！）
        g.fillStyle = '#06162E';
        poly(g, dense([[ox + 194, 149], [ox + 206, 138], [ox + 228, 135], [ox + 252, 138], [ox + 276, 149], [ox + 242, 151]], 3)); g.fill();
        gouache(g, ox + 232, 141, 24, 5.5, -0.04, '#144462', 71, 0.22);
        bristle(g, [[ox + 210, 141], [ox + 256, 143]], 6, '#2E8A9C', 0.55, 7, 73);
        g.drawImage(getFloraSprite(1), ox + 212, 114, 24, 23);

        // 左岸斜伸入溪的覆苔泥石坡（在 x=204 止步完整敞开中央白沫叠水小瀑布！）
        g.fillStyle = '#051226';
        poly(g, dense([[ox - 16, 132], [ox + 110, 138], [ox + 162, 148], [ox + 198, 154], [ox + 188, 176], [ox + 218, 208], [ox - 16, 208]], 5)); g.fill();
        g.fillStyle = '#0F3258';
        poly(g, dense([[ox + 64, 138], [ox + 128, 140], [ox + 178, 150], [ox + 154, 165], [ox + 84, 158]], 4)); g.fill();

        // 右岸起伏青苔坡
        g.fillStyle = '#051226';
        poly(g, dense([[ox + 555, 112], [ox + 448, 128], [ox + 362, 150], [ox + 286, 155], [ox + 344, 178], [ox + 416, 208], [ox + 555, 208]], 5)); g.fill();
        g.fillStyle = '#10365C';
        poly(g, dense([[ox + 522, 120], [ox + 438, 134], [ox + 366, 154], [ox + 414, 170], [ox + 522, 150]], 4)); g.fill();

        paintStarryMeadow(g, ox + 52, 154, ox + 198, 202, 13.5, 660, 0.68, 1.15, 307);
        paintStarryMeadow(g, ox + 348, 168, ox + 516, 192, 12.5, 520, 0.68, 1.12, 409);

        // 右岸从巨木斜扎入溪泥的不对称粗壮扭曲板状老树根拱穴（右上极粗厚、向左下分叉收细，拱穴高窄幽深并透微光，彻底告别对称绿眉毛桥！）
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
          // 拱穴深处隐约透出的一抹幽蓝水雾微光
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
          // 不均匀块状树瘤青苔与顺根扭曲的暗青橄榄树皮（零均匀绿眉毛条！）
          for (let k0 = 1; k0 < topD.length - 1; k0 += 3) {
            const [kx, ky] = topD[k0];
            gouache(g, kx, ky + 3.5, 8 + (k0 % 4) * 3, 4.5, -0.25, k0 % 2 ? '#133E4C' : '#1B525A', ri * 30 + k0, 0.32);
          }
          bristle(g, topD.slice(0, Math.floor(topD.length * 0.78)), 14, '#1E5E68', 0.62, 12, 80 + ri * 13);
          bristle(g, topD.slice(2, Math.floor(topD.length * 0.62)), 7, '#3A9694', 0.44, 7, 110 + ri * 17);
          g.restore();
        }
        // 在树根脚爪缝隙间自然点缀少量紫罗兰碎花，使巨根真正长进花海苔坡里！
        paintStarryMeadow(g, ox + 292, 160, ox + 392, 168, 4.5, 140, 0.58, 0.85, 611);

        // 溪水中半浸润的圆润厚重黑青溪石（去除卡通发光椭圆描边圈，改用自然水平水波切线与顶部湿苔极光漫反射！）
        const ROCKS = [
          [202, 166, 10, 3.8], [282, 163, 11, 4.0], [224, 183, 16, 6.2], [292, 179, 15, 5.8],
          [348, 193, 24, 8.8], [256, 199, 14, 5.2], [402, 195, 22, 8.0], [446, 199, 28, 10.0], [306, 204, 21, 7.2]
        ];
        for (let i = 0; i < ROCKS.length; i++) {
          const [rx, ry, rw, rh] = ROCKS[i];
          g.fillStyle = 'rgba(2,6,16,0.78)';
          g.beginPath(); g.ellipse(ox + rx, ry + rh * 0.45, rw * 1.08, rh * 0.52, 0, 0, TAU); g.fill();
          // 上半圆拱厚重暗礁石体（底部平切浸入镜面溪水！）
          g.save();
          g.beginPath(); g.rect(ox + rx - rw * 1.3, ry - rh * 1.5, rw * 2.6, rh * 1.85); g.clip();
          gouache(g, ox + rx, ry + rh * 0.15, rw, rh, (i % 3 - 1) * 0.05, '#040C1C', rx + i, 0.15);
          gouache(g, ox + rx - rw * 0.08, ry - rh * 0.15, rw * 0.82, rh * 0.65, -0.04, '#0F3450', rx + 17, 0.17);
          gouache(g, ox + rx - rw * 0.14, ry - rh * 0.36, rw * 0.50, rh * 0.32, -0.06, '#1E5E78', rx + 31, 0.18);
          g.restore();
          // 水石交界处横向轻柔水纹微光丝
          g.strokeStyle = 'rgba(98,236,232,0.34)'; g.lineWidth = 0.7;
          g.beginPath(); g.moveTo(ox + rx - rw * 0.92, ry + rh * 0.34); g.lineTo(ox + rx + rw * 0.88, ry + rh * 0.34); g.stroke();
        }
      });
    }

    function getFgTreeSprite() {
      return sprite('ss03_fg_trees_v7', CW + 40, CH, g => {
        const ox = 20;
        g.fillStyle = '#040A16';
        // 左侧参天古木主干、盘根底座与横跨顶部的苍劲拱枝（左上留出透气夜空林隙！）
        const lBody = dense([
          [ox - 20, 142], [ox + 8, 114], [ox + 30, 74], [ox + 56, 32], [ox + 78, 0],
          [ox + 132, 0], [ox + 108, 34], [ox + 86, 76], [ox + 74, 122], [ox + 68, 158],
          [ox + 92, 192], [ox + 112, 208], [ox - 20, 208]
        ], 4);
        poly(g, lBody); g.fill();
        inkStroke(g, dense([[ox + 44, 60], [ox + 14, 32], [ox - 16, 10]], 4), 16, 10, 4.5, '#040A16');
        inkStroke(g, dense([[ox + 96, 42], [ox + 158, 16], [ox + 236, 0]], 4), 20, 12, 4.5, '#040A16');
        inkStroke(g, dense([[ox + 148, 19], [ox + 202, 23], [ox + 262, 6]], 4), 9.5, 5.5, 1.8, '#040A16');

        // 右侧参天分叉古木主干与左伸拱枝（右上留出细碎树叶孔隙透出青翠极光！）
        const rBody = dense([
          [ox + 559, 146], [ox + 520, 112], [ox + 496, 64], [ox + 484, 22], [ox + 476, 0],
          [ox + 440, 0], [ox + 452, 36], [ox + 462, 80], [ox + 458, 126], [ox + 464, 156],
          [ox + 436, 188], [ox + 416, 208], [ox + 559, 208]
        ], 4);
        poly(g, rBody); g.fill();
        inkStroke(g, dense([[ox + 486, 56], [ox + 518, 26], [ox + 554, 6]], 4), 15, 9.5, 4, '#040A16');
        inkStroke(g, dense([[ox + 456, 42], [ox + 406, 15], [ox + 346, 0]], 4), 17, 10.5, 3.5, '#040A16');

        // 左主干厚涂树皮块面、极光青蓝受光棱与左下巨蕈紫罗兰反光
        g.save(); poly(g, lBody); g.clip();
        bristle(g, [[ox + 116, 4], [ox + 82, 68], [ox + 66, 138]], 26, '#144662', 0.68, 16, 11);
        bristle(g, [[ox + 94, 8], [ox + 58, 72], [ox + 42, 138]], 28, '#1E6276', 0.54, 15, 17);
        bristle(g, [[ox + 78, 38], [ox + 56, 88]], 16, '#3EA4C6', 0.60, 11, 23);
        bristle(g, [[ox + 46, 116], [ox + 20, 166], [ox + 50, 198]], 36, '#563694', 0.62, 16, 29);
        bristle(g, [[ox + 62, 128], [ox + 58, 188]], 18, '#8856CC', 0.50, 11, 33);
        g.restore();

        // 右主干厚涂树皮块面、极光青绿沟壑与右下巨蕈紫罗兰反光
        g.save(); poly(g, rBody); g.clip();
        bristle(g, [[ox + 450, 8], [ox + 466, 76], [ox + 460, 144]], 24, '#154C68', 0.66, 15, 41);
        bristle(g, [[ox + 472, 18], [ox + 486, 84], [ox + 506, 142]], 26, '#1F6074', 0.52, 14, 47);
        bristle(g, [[ox + 468, 84], [ox + 486, 138], [ox + 456, 188]], 32, '#5E3A9E', 0.62, 15, 53);
        bristle(g, [[ox + 494, 94], [ox + 522, 152]], 22, '#8C58CE', 0.52, 11, 59);
        g.restore();

        // 顶部拱枝周围透气错落的 150 片深墨青与幽蓝受光森林碎叶簇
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

        // 岩巅半透明冰青白立体回眸神鹿（修长纤腿稳立岩巅、鹿躯带冰青次表面透光、昂首回望左上极光并绽放星灵光环）
        const deerLift = 0.5 - 0.5 * Math.cos(ph);
        const ringP = ((u / CYC) + 0.52) % 1;
        if (ringP < 0.72) {
          const rq = ringP / 0.72, rr = 4 + rq * 42, ra = Math.sin(rq * Math.PI) * (1 - rq * 0.45) * 0.56;
          g.strokeStyle = `rgba(162,255,244,${ra.toFixed(3)})`; g.lineWidth = 1.3 * (1 - rq * 0.6);
          g.beginPath(); g.ellipse(dx - 4, dy - 22, rr, rr * 0.60, -0.1, 0, TAU); g.stroke();
        }
        fastGlow(g, 'ice', dx - 1, dy - 12, 32, 0.46 + 0.16 * deerLift);
        const liftHoof = Math.max(0, Math.sin(ph - 0.55)) * 2.6;
        // 远侧纤腿（幽冰青透光区分空间层次）
        inkStroke(g, dense([[dx - 3.8, dy - 8.2], [dx - 3.4, dy - 3.6], [dx - 3.0, dy + 0.6]], 3), 1.35, 0.9, 0.6, '#8CECE8');
        inkStroke(g, dense([[dx + 4.8, dy - 8.8], [dx + 6.4, dy - 4.0], [dx + 5.6, dy + 0.7]], 3), 1.65, 0.95, 0.6, '#8CECE8');
        // 半透明冰青白渐变鹿躯（背脊受极光呈纯白，腹侧泛冰青蓝立体感）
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

        // 左中卷蕨背后的中景青蓝雾晕与斜生粉紫喇叭菌衬底
        fastGlow(g, 'cyan', 118 + pxMid, 126, 44, 0.30);
        g.drawImage(getChanterelleSprite(0), 86 + pxMid * 0.85, 102, 42, 46);

        // 中景覆苔树根拱桥、千簇群青紫星河花海与湿润溪石层
        g.drawImage(getMidArchSprite(), -16 + pxMid, 0, CW + 32, CH);
        fastGlow(g, 'cyan', 248 + pxMid * 0.4, 159, 30, 0.30 + 0.10 * Math.sin(ph * 2));

        // 溪面轻柔水波纹涟漪
        for (const [rx, ry, maxR, off, isPurp] of [[252, 165, 20, 0.0, false], [312, 187, 26, 0.38, false], [278, 179, 18, 0.72, true]]) {
          const rp = ((u / CYC) * 2 + off) % 1;
          const rad = 5 + rp * maxR, al = Math.sin(rp * Math.PI) * (1 - rp * 0.4) * 0.32;
          g.strokeStyle = isPurp ? `rgba(196,128,250,${al.toFixed(3)})` : `rgba(106,248,238,${al.toFixed(3)})`;
          g.lineWidth = 0.75 - rp * 0.3;
          g.beginPath(); g.ellipse(rx + pxMid * 0.5, ry, rad, rad * 0.18, 0, 0, TAU); g.stroke();
        }

        // 24 簇随森林生物电脉冲依次呼吸绽放并迎风摇曳的近景野生群青紫花穗与冰青球茎花
        for (let i = 0; i < FLORA_SPOTS.length; i++) {
          const [fx, fy, fsc, vIdx] = FLORA_SPOTS[i];
          const wx = fx + pxMid, pulse = bioWave(fx, fy), fsw = Math.sin(ph * 2 + fx * 0.06) * 0.08;
          fastGlow(g, vIdx >= 2 ? 'cyan' : 'purp', wx, fy - 7 * fsc, 16 * fsc, 0.14 + 0.24 * pulse);
          g.save(); g.translate(wx, fy); g.rotate(fsw); g.scale(fsc, fsc);
          g.globalAlpha = 0.78 + 0.22 * pulse;
          g.drawImage(getFloraSprite(vIdx), -22, -38, 44, 42);
          g.restore();
        }

        // 左下与右下水岸边晶莹剔透的弯柄冰青小伞菌簇
        for (const [sx, sy, sh, dir] of [[94, 198, 9.5, -0.8], [103, 193, 12.5, -0.4], [112, 199, 8.0, 0.5], [123, 195, 11.0, 0.9], [132, 202, 7.5, 0.7], [426, 192, 10.0, -0.7], [435, 196, 7.8, 0.6]]) {
          const wx = sx + pxMid, p = bioWave(sx, sy), sw = Math.sin(ph * 2 + sx) * 1.0 + dir * 1.1;
          fastGlow(g, 'cyan', wx + sw, sy - sh, 8.5, 0.28 + 0.30 * p);
          g.strokeStyle = 'rgba(112,244,238,0.76)'; g.lineWidth = 0.9;
          g.beginPath(); g.moveTo(wx, sy); g.quadraticCurveTo(wx + sw * 0.4, sy - sh * 0.55, wx + sw, sy - sh); g.stroke();
          g.fillStyle = `rgba(154,255,248,${(0.80 + 0.20 * p).toFixed(3)})`;
          g.beginPath(); g.ellipse(wx + sw, sy - sh, 2.7, 1.8, dir * 0.14, Math.PI, TAU); g.fill();
        }

        // 左中近景 8 株高挑苍劲的深墨青螺旋卷蕨群
        for (const [fx, fy, fh, dir, off] of [
          [94, 156, 62, 1, 0.0], [108, 164, 49, 1, 0.5], [122, 170, 56, 1, 1.0], [136, 175, 41, 1, 1.5],
          [149, 180, 29, -1, 2.0], [82, 160, 46, -1, 0.8], [116, 176, 33, 1, 1.3], [412, 186, 35, -1, 1.2]
        ]) {
          const fSw = Math.sin(ph - off) * 7.2 + Math.sin(ph * 2 - off * 1.3) * 4.0;
          drawFiddlehead(g, fx + pxMid * 1.06, fy, fh, dir, fSw);
        }

        // 最前景大视差参天古木拱框 + 16 缕横跨顶枝与极光前方的串珠碎叶青苔垂藤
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

        // 左上古木幽蓝树舌菌 + 左右近景野生斜生荷叶褶荧光喇叭巨蕈簇 + 前景幽暗苔坡掩根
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

        // 46 颗从菌褶与花海间螺旋升腾的双色柔光孢子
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
  // @element 04
  // 04 东方几何史诗：glCompose 全画幅破晓丁达尔晨岚与实时水波镜面统御 + 粉灰青折面喀斯特仙山双飞瀑 + 连绵重檐古城关繁花桃林石板古道 + 实时角色水下倒影 + 3/4 背影高头骏马踏水与 S 形红纛队列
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

    // 全画幅破晓丁达尔空气雾、实时平面水面镜像与东方重彩丝绢统御后处理着色器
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

        // 层 2A：中景山巅小孤亭、半山青绿弧形梯田与飞檐仙阁群（视差 +0.32）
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

        // 层 2B：连绵灰青古城垣、蜿蜒入城石板古道、斜向桃林绿草河岸、重檐主城楼与如云粉紫樱桃林（视差 +0.52）
        const gateArch = bake('ss04_gate_v6', bg => {
          // 远后方连绵敌楼、城内街阁与山麓碉楼群（左至右层叠延伸，彻底告别孤立小门感）
          for (const [bx, by, sc, al] of [[52, 89, 0.78, 0.85], [76, 85, 0.86, 0.90], [100, 91, 0.76, 0.92], [216, 89, 0.90, 0.94], [246, 99, 0.78, 0.86], [274, 103, 0.70, 0.78], [312, 97, 0.72, 0.68]]) {
            bg.save(); bg.globalAlpha = al;
            bg.fillStyle = '#A3AEC4'; bg.fillRect(bx - 15 * sc, by, 30 * sc, 42 * sc);
            bg.fillStyle = '#8E9BB4'; bg.fillRect(bx + 2 * sc, by, 13 * sc, 42 * sc);
            drawPavilion(bg, bx, by, sc * 1.12, '#4A6072', '#EAE6E4');
            bg.restore();
          }
          // 宏伟灰青紫主城垣（带砖石明暗分面与雉堞女墙垛口）
          bg.fillStyle = '#A2ACC0'; poly(bg, [[90, 94], [212, 94], [219, 136], [83, 136]]); bg.fill();
          bg.fillStyle = '#8A96AE'; poly(bg, [[176, 94], [212, 94], [219, 136], [180, 136]]); bg.fill();
          bg.strokeStyle = 'rgba(122,134,158,0.35)'; bg.lineWidth = 0.6;
          for (let y = 101; y < 134; y += 6.5) { bg.beginPath(); bg.moveTo(88, y); bg.lineTo(215, y); bg.stroke(); }
          for (let x = 91; x < 211; x += 5.8) { bg.fillStyle = x > 175 ? '#828FA6' : '#ABB5C8'; bg.fillRect(x, 91.0, 3.8, 3.2); }
          bg.fillStyle = '#7D89A0'; bg.fillRect(142, 98, 20, 4.5);

          // 高挑优雅拱形城门洞 + 破晓暖金透光与城内远街古楼剪影
          const ag = bg.createLinearGradient(152, 104, 152, 137);
          ag.addColorStop(0, '#F0B69C'); ag.addColorStop(0.48, '#FCD8AE'); ag.addColorStop(1, '#FFF3D6');
          bg.fillStyle = '#6A7890';
          bg.beginPath(); bg.arc(152, 114, 12.6, Math.PI, 0); bg.lineTo(164.6, 137); bg.lineTo(139.4, 137); bg.closePath(); bg.fill();
          bg.fillStyle = ag;
          bg.beginPath(); bg.arc(152, 115, 10.6, Math.PI, 0); bg.lineTo(162.6, 137); bg.lineTo(141.4, 137); bg.closePath(); bg.fill();
          bg.fillStyle = 'rgba(218,162,142,0.50)';
          bg.fillRect(144, 119, 3.2, 18); bg.fillRect(156.5, 117, 3.8, 20); bg.fillRect(150, 124, 2.2, 13);

          // 城门前蜿蜒向右下浅溪延伸的石板古道缓坡 + 左右绿草河岸与护城耳房（彻底打破水平水线断层！）
          const rg = bg.createLinearGradient(152, 134, 182, 160);
          rg.addColorStop(0, '#E8DFDE'); rg.addColorStop(0.5, '#C4CEDE'); rg.addColorStop(1, '#9EB4C8');
          bg.fillStyle = rg;
          poly(bg, [[139, 135], [165, 135], [202, 154], [150, 159], [122, 146]]); bg.fill();
          // 右侧城脚柔缓淡青岸坡与左侧翠绿桃林斜草坡
          bg.fillStyle = '#8FA8A4'; poly(bg, [[165, 135], [238, 136], [260, 151], [196, 153]]); bg.fill();
          const gg = bg.createLinearGradient(30, 124, 155, 156);
          gg.addColorStop(0, '#4E725E'); gg.addColorStop(0.55, '#6B8F74'); gg.addColorStop(1, '#84A48A');
          bg.fillStyle = gg;
          poly(bg, [[-10, 118], [96, 128], [142, 138], [160, 155], [88, 156], [-10, 145]]); bg.fill();
          // 城门前左右两座白墙青瓦门房
          drawPavilion(bg, 121, 132, 0.84, '#465C6E', '#EFEBE6');
          drawPavilion(bg, 198, 132, 0.88, '#465C6E', '#EAE6E2');
          // 左侧斜岸边湿润圆润青灰护岸石群
          for (const [rx, ry, rw, rh] of [[96, 146, 12, 5.5], [114, 149, 10, 4.2], [130, 153, 9.5, 3.8], [145, 156, 8, 3.0], [78, 144, 14, 6.5]]) {
            bg.fillStyle = '#384F58'; bg.beginPath(); bg.ellipse(rx, ry, rw, rh, 0.08, 0, TAU); bg.fill();
            bg.fillStyle = '#65808A'; bg.beginPath(); bg.ellipse(rx - rw * 0.15, ry - rh * 0.22, rw * 0.78, rh * 0.65, 0.05, 0, TAU); bg.fill();
          }

          // ★ 高耸优雅重檐歇山顶主城楼（灰青蓝受光瓦面 + 细密瓦垄 + 弯月高翘飞檐与鸱吻，告别死黑屋顶！）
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
            // 纵向青灰瓦垄细线与檐口亮线
            bg.strokeStyle = 'rgba(138,166,188,0.34)'; bg.lineWidth = 0.55;
            for (let tx = -rw * 0.42; tx <= rw * 0.42; tx += 3.6) {
              bg.beginPath(); bg.moveTo(152 + tx * 0.88, ry + 0.6); bg.lineTo(152 + tx, ry + rh - 0.5); bg.stroke();
            }
            bg.strokeStyle = '#7894A8'; bg.lineWidth = 0.8;
            bg.beginPath(); bg.moveTo(152 - rw * 0.44, ry + rh - 0.6); bg.lineTo(152 + rw * 0.44, ry + rh - 0.6); bg.stroke();
          }
          // 歇山顶高挑主坡屋面与两端弯月高翘鸱吻正脊
          const topRG = bg.createLinearGradient(152, 56, 152, 74);
          topRG.addColorStop(0, '#5D778B'); topRG.addColorStop(1, '#394E5F');
          bg.fillStyle = topRG; poly(bg, [[133, 59.5], [171, 59.5], [185, 74], [119, 74]]); bg.fill();
          bg.strokeStyle = '#2B3D4B'; bg.lineWidth = 1.6;
          bg.beginPath(); bg.moveTo(132, 59.5); bg.lineTo(172, 59.5); bg.stroke();
          bg.fillStyle = '#2E4150';
          poly(bg, [[128, 55], [131.5, 48.5], [134.5, 52], [134, 60.5], [129.5, 60.5]]); bg.fill();
          poly(bg, [[176, 55], [172.5, 48.5], [169.5, 52], [170, 60.5], [174.5, 60.5]]); bg.fill();

          // ★ 如云似雾四层梦幻粉紫樱桃林（虬曲紫褐桃枝 + 95 团蓬松渐变花云 + 120 颗碎樱花高光）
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
        // 城楼檐下随晨风微晃的暖橘金大宫灯与招展小红旗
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
        // 石板旱道上成群结队步入城门洞的远方微缩旅人剪影（10 槽位无缝接力）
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

        // 远空振翅飞越朝阳峡谷的 8 只洁白水鸟
        for (let i = 0; i < 8; i++) {
          const p = (prog + i / 8) % 1, al = Math.sin(p * Math.PI) * 0.92;
          const bx = 256 + p * 82 - camX * 0.15, by = 60 - p * 30 + Math.sin(i * 2.1) * 3.8 + Math.sin(ph * 3 + i) * 1.3;
          const fl = Math.sin(ph * 5 + i * 0.9) * 2.2;
          g.strokeStyle = `rgba(255,250,244,${al.toFixed(3)})`; g.lineWidth = 0.95;
          g.beginPath(); g.moveTo(bx - 2.9, by + fl * 0.5); g.quadraticCurveTo(bx - 1.0, by - 1.9, bx, by);
          g.quadraticCurveTo(bx + 1.0, by - 1.9, bx + 2.9, by + fl * 0.5); g.stroke();
        }

        // 层 3：浅滩溪水真实角色倒影 + 圆润折面鹅卵石 + S 形涉水长队 + 3/4 背影高头骏马侠客（视差 +0.85）
        g.save(); g.translate(camX * 0.85, 0);

        // ★ 3.0 溪中涉水英雄与高头骏马的专属水下垂直波纹倒影（脚底精准对称 + 横向水纹拉散，赋予水面灵魂级镜面清透感！）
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
        // 远中景涉水人物与大红旌旗水下波纹倒影（拉长柔化，还原原画清澈溪面长倒影）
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
        // 大红旌旗在水面上的柔和胭脂红摇曳倒影
        g.fillStyle = 'rgba(178,88,92,0.28)';
        poly(g, [[274, 180], [292 + f1 * 0.25, 183], [304 + f3 * 0.45, 206], [276 + f2 * 0.3, 207]]); g.fill();
        drawRippleCuts(288, 182, 28, 22);

        // 近景高头骏马四条动态长腿与马腹紫袍的水下清晰镜像倒影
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

        // 3.1 溪中圆润多折面湿润鹅卵石滩（配水下深影与分段碎白水丝，告别白铁圈）
        for (const [sx, sy, rx, ry] of STONES) {
          g.fillStyle = 'rgba(24,42,50,0.32)';
          g.beginPath(); g.ellipse(sx + 0.6, sy + ry * 0.68, rx * 0.98, ry * 0.78, 0, 0, TAU); g.fill();
          g.fillStyle = '#293D46';
          g.beginPath(); g.moveTo(sx - rx, sy + 0.2);
          g.quadraticCurveTo(sx - rx * 0.72, sy - ry * 1.15, sx - rx * 0.05, sy - ry * 1.05);
          g.quadraticCurveTo(sx + rx * 0.76, sy - ry * 0.98, sx + rx, sy + 0.2);
          g.quadraticCurveTo(sx + rx * 0.6, sy + ry * 0.48, sx, sy + ry * 0.48);
          g.quadraticCurveTo(sx - rx * 0.65, sy + ry * 0.48, sx - rx, sy + 0.2); g.fill();
          // 顶部受破晓天光的灰青蓝立体折面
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
        // 水面翠绿小圆睡莲荷叶群
        for (const [lx, ly, lr] of [[190, 202, 7.2], [206, 205, 6.0], [222, 199, 5.2], [240, 204, 6.8], [254, 206, 5.0], [176, 205, 5.4]]) {
          g.fillStyle = 'rgba(26,46,44,0.28)'; g.beginPath(); g.ellipse(lx + 0.5, ly + 0.9, lr, lr * 0.26, 0, 0, TAU); g.fill();
          g.fillStyle = '#587E62'; g.beginPath(); g.ellipse(lx, ly, lr, lr * 0.26, 0, 0.25, TAU - 0.12); g.lineTo(lx, ly); g.fill();
          g.fillStyle = '#759B78'; g.beginPath(); g.ellipse(lx - lr * 0.2, ly - 0.2, lr * 0.55, lr * 0.14, 0, 0, TAU); g.fill();
        }

        // 3.2 浅溪至河岸古道 S 形无缝接力涉水商旅队列（6 槽位）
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
        // 远中景副旗手（x=194）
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

        // 3.3 中景三大英雄角色（多折面立体披风 + 细碎踏水水花）
        // ① 竹编斗笠蓑衣背木箱持枪侠客 (x=226, y=169)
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

        // ② 双手斜擎胭脂朱砂祥云大旌旗的立体披肩青袍旗手 (x=262, y=174)
        {
          const st = Math.sin(ph * 2 + 0.4), rp = (prog * 2 + 0.7) % 1;
          g.strokeStyle = `rgba(232,246,255,${((1 - rp) * 0.40).toFixed(3)})`; g.lineWidth = 0.75;
          g.beginPath(); g.ellipse(262 + rp * 5, 175, 8 + rp * 13, 1.2 + rp * 1.8, 0, 0, TAU); g.stroke();
          g.strokeStyle = '#433534'; g.lineWidth = 1.85;
          g.beginPath(); g.moveTo(266, 156); g.quadraticCurveTo(273, 114, 281, 73); g.moveTo(269, 82.5); g.lineTo(295, 76.5); g.stroke();
          g.fillStyle = '#C45E5C'; g.fillRect(269.8, 82.5, 1.3, 4.2); g.fillRect(293.2, 77, 1.3, 4.2);
          // 浸润在破晓晨岚中的古雅灰玫瑰胭脂朱红双燕尾大旌旗（对标原画 203 温润雾化红旗色调）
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
          // 修长挺拔青袍下摆 + 分层披肩短氅与右抬握杆大袖（彻底告别肥胖绿六边形！）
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

        // ③ 多折面立体飞扬丁香紫斗篷背箭壶侠客 (x=308, y=180)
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
          // 4 道放射状垂坠立体折面的丁香紫灰斗篷（彻底告别单块紫色平涂板！）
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

        // ★ 3.4 近景灵魂主角：3/4 后背透视青灰高头骏马（骨节锥度长腿四拍踏水）+ 如意云纹短氅绛紫长袍侠客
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

          // 四条大腿肌肉宽厚楔形收束至球节细腱的矫健马腿（彻底告别板凳插细棍！）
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

          // 3/4 后背透视骏马躯干：浑圆宽厚青灰大马臀 + 顺马胸弧度自然斜兜的暖米灰护胸马衣（告别脖子下挂垂直方白板！）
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
          // 顺马胸曲线自然弧形斜裹的暖沙米护胸马衣与立体阴影褶
          g.fillStyle = '#D8C7AE';
          g.beginPath(); g.moveTo(-45.5, -73);
          g.bezierCurveTo(-48, -58, -43, -43, -31, -35.5);
          g.lineTo(-24, -39);
          g.bezierCurveTo(-28, -50, -30, -61, -32, -67); g.closePath(); g.fill();
          g.fillStyle = '#B8A58D';
          g.beginPath(); g.moveTo(-36, -69); g.bezierCurveTo(-36, -55, -33, -44, -24, -39); g.lineTo(-29, -36.5);
          g.bezierCurveTo(-37, -45, -40, -57, -39, -70); g.closePath(); g.fill();
          // 马鼻梁受光面、马臀浑圆亮灰青受光面与腹下暗面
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

          // 金边褐鞍褥 + 侠客 3/4 背侧饱满深绛紫宽袖与镶金边长袍后摆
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

          // 硕大饱满豆青圆柱卷囊（含左端圆形螺旋卷口！）+ 回纹螺旋棕褐大皮箱囊 + 翠玉圆璧与鹅黄丝穗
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

          // ★ 侠客原画级 3/4 背侧短氅光影分面：左半肩背光暖灰紫绘浅白如意卷云纹 + 右半背受破晓晨光暖米灰白！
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

        // 层 4A：最右近景大视差持红缨长矛魁梧护卫（多折面灰青战袍与深黑细革带，彻底去除违和亮块，视差 +1.35）
        {
          const gx = 500 + camX * 1.35, gy = 207 - Math.abs(Math.sin(ph * 2 + 1.1)) * 1.6;
          const gSw = wind * 0.22;
          g.save(); g.translate(gx, gy);
          g.fillStyle = '#202E33'; g.fillRect(-16, -15, 8.5, 16); g.fillRect(6, -15, 8.5, 16);
          g.fillStyle = 'rgba(240,250,255,0.72)';
          g.beginPath(); g.ellipse(-11.5, -0.3, 6.8, 0.8, 0, 0, TAU); g.ellipse(10.5, -0.3, 6.8, 0.8, 0, 0, TAU); g.fill();
          // 完整连通上躯干与下摆的多折面灰青战袍（彻底消除披肩与腰带之间的漏白空隙！）
          g.fillStyle = '#566E72'; poly(g, [[-18, -92], [-27, -14], [25 + gSw, -13], [20 + gSw * 0.5, -92]]); g.fill();
          g.fillStyle = '#42585C'; poly(g, [[-7, -92], [5, -92], [6 + gSw * 0.3, -13.5], [-10, -13.5]]); g.fill();
          g.fillStyle = '#32464A'; poly(g, [[4, -92], [20 + gSw * 0.5, -92], [25 + gSw, -13], [5 + gSw * 0.3, -13]]); g.fill();
          g.fillStyle = '#485F63'; poly(g, [[-21, -86], [-37, -52], [-31, -24], [-18, -28], [-15, -62]]); g.fill();
          // 右侧握矛宽大灰青衣袖（三道垂坠立体折面）
          g.fillStyle = '#6A8084'; poly(g, [[12, -84], [37, -77], [38 + gSw, -35], [16 + gSw * 0.4, -44]]); g.fill();
          g.fillStyle = '#546A6E'; poly(g, [[22, -81], [37, -77], [38 + gSw, -35], [25 + gSw * 0.6, -39]]); g.fill();
          g.fillStyle = '#3F5458'; poly(g, [[16 + gSw * 0.4, -44], [38 + gSw, -35], [35 + gSw, -22], [18 + gSw * 0.4, -30]]); g.fill();
          // 深墨黑细束腰革带与宽阔硬折面多层灰青披肩甲领
          g.fillStyle = '#22282B'; g.fillRect(-17.5, -65, 36.5, 3.8);
          g.fillStyle = '#6F8689'; poly(g, [[-9, -108], [-36, -86], [-18, -74], [10, -75], [35, -84], [9, -108]]); g.fill();
          g.fillStyle = '#405659'; poly(g, [[1, -108], [9, -108], [35, -84], [10, -75], [0, -75]]); g.fill();
          g.strokeStyle = '#29393D'; g.lineWidth = 1.0;
          g.beginPath(); g.moveTo(-22, -88); g.lineTo(-10, -75); g.moveTo(1, -108); g.lineTo(0, -14); g.stroke();
          g.fillStyle = '#E5B79A'; poly(g, [[-9.5, -109], [-10, -119], [-2.5, -119], [-2.5, -107]]); g.fill();
          g.fillStyle = '#182024'; poly(g, [[-8, -119.5], [4, -119.5], [6.5, -107], [-3, -107]]); g.fill();
          poly(g, [[2, -119], [8, -125.5], [10, -122], [4.5, -117]]); g.fill();
          // 高耸柳叶双面银尖长矛与双飘红缨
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

        // 层 4B：前景最大视差诗意框景（立体裂面覆苔岸石、蓬松羽毛白芦苇穗、紫花兰草 + 受光苍青古枝对生绿叶垂藤，视差 +1.55）
        g.save(); g.translate(camX * 1.55, 0);
        // 左下圆浑厚重裂面覆苔巨石群（曲线圆润带青苔绒顶与水下深影，告别尖角五边形！）
        g.fillStyle = 'rgba(22,38,44,0.38)'; g.fillRect(-26, 186, 148, 22);
        g.fillStyle = '#24373D';
        g.beginPath(); g.moveTo(-26, 114); g.bezierCurveTo(6, 104, 42, 114, 66, 138);
        g.bezierCurveTo(80, 154, 88, 174, 90, 192); g.lineTo(-26, 208); g.closePath(); g.fill();
        g.fillStyle = '#3B545C';
        g.beginPath(); g.moveTo(-26, 116); g.bezierCurveTo(2, 108, 32, 116, 48, 142);
        g.quadraticCurveTo(24, 162, -26, 154); g.closePath(); g.fill();
        g.fillStyle = '#4E6972'; poly(g, [[4, 127], [32, 125], [50, 148], [22, 157]]); g.fill();
        // 毛茸茸层叠青苔石顶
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

        // 修长弯弧兰草水草剑叶丛
        for (const [bx, lean, bh, colL] of [[-6, 24, 58, '#2C4B42'], [8, 36, 68, '#3B6150'], [22, -18, 52, '#29463E'], [38, 32, 62, '#466E58'], [56, 26, 48, '#345848'], [74, 30, 44, '#3F6652'], [92, 22, 38, '#2E4E42'], [114, 18, 32, '#3B604E']]) {
          const lSw = wind * 0.55 + Math.sin(ph * 2 - bx * 0.04) * 4.5;
          const sp = dense([[bx, 208], [bx + lean * 0.45 + lSw * 0.4, 208 - bh * 0.55], [bx + lean + lSw, 208 - bh]], 5);
          g.fillStyle = colL; poly(g, ribbon(sp, q => (1 - q) * 3.4)); g.fill();
        }
        // ★ 7 支毛茸茸蓬松暖白羽毛状弯垂芦苇大花穗（双侧不对称纤柔半透明羽丝簇）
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
        // 左下前景紫罗兰水生花穗丛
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

        // ★ 左上立体苍青受光苔纹古树干 + 自然分叉细枝绿叶 + 11 串轻盈对生心形/卵形半透绿叶垂藤（彻底告别冰糖葫芦！）
        g.fillStyle = '#192928';
        poly(g, [[-26, 0], [56, 0], [30, 17], [16, 45], [20, 72], [28, 96], [20, 100], [8, 74], [2, 48], [-26, 94]]); g.fill();
        poly(g, [[22, 18], [62, 6], [98, 0], [136, 0], [164, 11], [202, 9], [234, 17], [258, 14], [232, 20], [200, 13], [160, 16], [124, 5], [92, 6], [58, 16], [34, 28]]); g.fill();
        poly(g, [[124, 4], [150, 19], [178, 24], [204, 32], [176, 27], [146, 22]]); g.fill();
        // 古树干立体苍青受光树皮与斑驳青苔亮面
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
          // 错落对生、朝向灵动的心形/卵圆形半透绿叶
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
        // 横枝梢头舒展的翠绿对生细叶簇
        for (const [lx, ly, ang, scL] of [[168, 12, 0.3, 1.0], [184, 13, -0.4, 1.1], [198, 11, 0.2, 0.95], [214, 15, 0.5, 1.05], [228, 18, -0.3, 1.0], [244, 16, 0.25, 0.9], [256, 15, 0.1, 0.85], [162, 22, 0.4, 0.95], [180, 25, -0.25, 1.0], [198, 30, 0.35, 0.9]]) {
          const dx = wind * 0.14, dy = Math.sin(ph * 2 + lx) * 1.1;
          featherTuft(g, lx + dx, ly + dy, ang, 7.2 * scL, 3.0 * scL, 0.1, '#3A5E4A');
          featherTuft(g, lx + dx, ly + dy, ang + 0.9, 5.8 * scL, 2.5 * scL, -0.1, '#588060');
        }
        g.restore();

        // 28 片乘破晓春风斜穿全画幅浅溪的粉白桃花瓣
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
  // @element 05
  // 05 金箔岩彩：glCompose 全画幅和纸岩彩矿物云母与金扇暖光统御 + GLSL 鹅黄湖蓝排笔丝绢与碎金箔扇流光 + 水彩彩铅清丽侧颜万缕茶褐发丝簪茶花少女追燕 + 毛绒流线青燕俯冲 + 日本画波浪大垂瓣花菖蒲摇曳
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

    // 全画幅岩彩矿物细砂、和纸纤维水彩渗染与金箔暖光漫射统御着色器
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

    // ★ 日本画写实花菖蒲（鸢尾）：高挑饱满内抱波浪大旗瓣 + 不对称三维翻折荷叶大垂瓣 + 融于白羽细脉的雅致金黄细蕊（告别扁平三叶草与大黄三角！）
    function drawNaturalIris(g, cx, cy, sc, flip = 1) {
      g.save(); g.translate(cx, cy); g.scale(sc * flip, sc);
      g.fillStyle = '#6D8E66'; poly(g, [[-4.5, 4], [-7.5, 23], [0, 37], [6.5, 23], [4.5, 4]]); g.fill();
      g.fillStyle = '#D2DBB0';
      g.beginPath(); g.moveTo(-4.5, 4); g.quadraticCurveTo(-5, 16, -0.5, 25); g.quadraticCurveTo(3, 15, 3.8, 4); g.closePath(); g.fill();

      // 1. 高耸饱满、层叠内抱的三片波浪大旗瓣（Standards：高挑舒展，带清透淡紫水彩受光翻边）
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

      // 2. 左右不对称三维拱起外翻的波浪褶边宽大侧垂瓣（左瓣微低舒展，右瓣横拱翻卷）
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
        // 纤细放射胡粉白丝脉 + 雅致窄细金黄蕊丝（绝不大块刺眼！）
        g.strokeStyle = 'rgba(255,253,246,0.86)'; g.lineWidth = 0.58;
        for (const vy of [-1.8, -0.6, 0.6, 1.8]) {
          g.beginPath(); g.moveTo(1.5, 1); g.quadraticCurveTo(9, -1.5 + vy, 16, 2.5 + vy * 1.5); g.stroke();
        }
        g.fillStyle = '#F8DC4C';
        poly(g, [[1.5, 1], [8.5, -0.5], [14.5, 1.8], [8.0, 2.4]]); g.fill();
        g.restore();
      }

      // 3. 偏左前大弧度翻卷垂落、带四重荷叶波浪起伏边的主大垂瓣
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
      // 螺旋紧裹的花瓣白脉折纹
      g.strokeStyle = 'rgba(236,243,255,0.78)'; g.lineWidth = 0.62;
      g.beginPath(); g.moveTo(-0.5, -25); g.quadraticCurveTo(-3.4, -12, -1.0, 2);
      g.moveTo(1.8, -21); g.quadraticCurveTo(3.6, -10, 1.5, 2); g.stroke();
      g.fillStyle = '#DAE2C8';
      g.beginPath(); g.moveTo(-5.0, -6); g.quadraticCurveTo(-6.6, 8, 0, 19); g.quadraticCurveTo(2.6, 6, -5.0, -6); g.fill();
      g.fillStyle = '#70926B';
      g.beginPath(); g.moveTo(5.2, -8); g.quadraticCurveTo(7.0, 7, 0, 20); g.quadraticCurveTo(-3.0, 8, 5.2, -8); g.fill();
      g.restore();
    }

    // ★ 宽幅后掠扇形叠羽毛绒大青燕（饱满弯翼 + 12 片圆头紧叠银白边飞羽 + 自然微扬燕尾 + 暖白绒腹朱砂颔）
    function drawDetailedSwallow(k, sx, sy, rot, sc, flapPh) {
      k.save(); k.translate(sx, sy); k.rotate(rot); k.scale(sc, sc);
      const upLift = 0.86 + 0.18 * Math.sin(flapPh);
      const dnLift = 0.82 + 0.22 * Math.sin(flapPh - 0.5);
      const sweep = Math.cos(flapPh) * 0.12;

      // 1. 远侧宽幅微后掠扇形大上翼（不直插成尺，翼面宽厚饱满、后缘片片圆头白边飞羽紧密相叠）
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

      // 2. 适中优雅微弯剪刀燕尾（告别僵直长铁丝！）+ 圆润丝绒琉璃蓝背 + 暖白绒腹 + 朱砂红喉颊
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

      // 3. 近侧宽幅弯月下翼（片片紧叠白缘飞羽弯向少女前方）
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

    // ★ 原画 207 黄金清纯幼态比例少女纯侧颜三次贝塞尔解剖（原点在耳前枢轴 (290,89)，温润娇俏不尖突）
    const GIRL_FACE = new Path2D(
      'M -17 -34.5 C -24.5 -31.8, -29.0 -25.2, -29.5 -19.6 ' + // 饱满圆润少女前额 -> 微凹秀气山根
      'C -29.8 -17.0, -37.0 -14.2, -38.4 -11.8 ' +             // 短巧柔和鼻梁 -> 圆润微翘琼鼻尖
      'C -39.2 -10.3, -37.4 -8.8, -36.0 -8.2 ' +               // 小巧鼻尖圆弧 -> 鼻底
      'C -37.2 -7.4, -38.3 -6.5, -38.0 -5.4 ' +                // 短巧人中 -> 水润微启樱桃上唇
      'C -37.6 -4.5, -36.4 -4.1, -35.8 -3.9 ' +                // 柔美微收唇缝
      'C -37.1 -3.3, -37.8 -2.1, -37.2 -0.8 ' +                // 饱满柔润下唇
      'C -36.7 0.3, -35.9 1.2, -36.2 2.3 ' +                    // 柔和颏沟
      'C -36.7 3.8, -36.9 5.5, -34.9 7.0 ' +                   // 圆润柔和少女小下巴
      'C -31.6 9.0, -20.5 9.6, -7.2 8.8 ' +                    // 优雅平缓斜下颌线收至耳下
      'C 4.0 8.0, 16.0 -2.0, 18.0 -18.0 ' +                    // 后颅包络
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
    // 起伏分瓣蓬松松软茶褐发冠轮廓（彻底打破光滑圆弧泳帽感！）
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
      // 基准 +0.16 rad 温柔昂起娇俏小下巴仰望飞燕，完美复刻原画 207 仰首倾角！
      const headRot = 0.16 + clamp((lookAng - 0.22) * 0.36, -0.10, 0.12);

      glCompose(k, 'ss05_mineral_post_v8', MINERAL_POST_FRAG, g => {
        // 1. GLSL 排笔鹅黄湖蓝丝绢水波 + 手工贴碎金箔扇屏流光扫掠
        glLayer(g, 'ss05_goldleaf_v8', GOLDLEAF_FRAG, (gl, prg) => {
          gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
        }, fb => {
          const sg = fb.createLinearGradient(0, 0, 0, CH);
          sg.addColorStop(0, '#F6EEBE'); sg.addColorStop(0.42, '#CFE6DE'); sg.addColorStop(1, '#68A8C8');
          fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
          fb.fillStyle = '#E8CF92';
          fb.beginPath(); fb.arc(264, 368, 358, -2.280, -0.862); fb.arc(264, 368, 213, -0.862, -2.280, true); fb.closePath(); fb.fill();
        }, 2);

        // 2. 左下角金石朱砂篆刻红印章（保持仅留原创朱砂篆印、不写汉字）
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

        // ★ 3. 灵魂主角：水彩彩铅呼吸感仰望侧颜少女 + 万缕蓬松茶褐空气发丝 + 立体白山茶琉璃流苏
        g.save();
        // 后腰深群青织锦宽带（Obi）
        const obiG = g.createLinearGradient(340, 168, 405, 208);
        obiG.addColorStop(0, '#274B84'); obiG.addColorStop(1, '#19335E');
        g.fillStyle = obiG;
        poly(g, [[344, 166 + breath], [384, 184 + breath], [412, 208], [338, 208]]); g.fill();
        g.strokeStyle = 'rgba(196,212,238,0.38)'; g.lineWidth = 0.65;
        g.beginPath(); g.moveTo(348, 173 + breath); g.lineTo(398, 208); g.moveTo(346, 183 + breath); g.lineTo(382, 208); g.stroke();

        // 修长温润蜜杏天鹅粉颈（底端完整收束入和服双侧交领内，严丝合缝无外露边角！）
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

        // 头部 1.15x 饱满原画气场比例与实时仰望旋转组
        g.save(); g.translate(girlPivotX, girlPivotY); g.rotate(headRot); g.scale(1.15, 1.15);

        // 3A. 颈前与后颈随春风轻舞的纤细茶褐绒发丝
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

        // 3B. 后脑紧凑蓬松上下双圆盘发髻（多股旋卷深浅栗茶发束 + 外缘散逸毛发丝，告别光滑黑铁饼！）
        for (const [bx, by, rx, ry, rotB] of [[57, 7, 15.8, 14.2, 0.16], [66, -18, 19.5, 17.8, -0.18]]) {
          g.save(); g.translate(bx, by); g.rotate(rotB);
          const bunG = g.createRadialGradient(-3, -4, 2, 0, 0, rx * 1.08);
          bunG.addColorStop(0, '#5E4436'); bunG.addColorStop(0.55, '#3A2922'); bunG.addColorStop(1, '#251A16');
          g.fillStyle = bunG;
          for (const [ox, oy, sx0, sy0] of [[0, 0, 1, 1], [-2, -2.5, 0.88, 0.86], [2.5, 1.8, 0.86, 0.88]]) {
            g.beginPath(); g.ellipse(ox, oy, rx * sx0, ry * sy0, ox * 0.08, 0, TAU); g.fill();
          }
          // 盘髻交织暖栗茶与深胡桃立体旋卷发股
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

        // 3C. 沐浴金扇暖光的温润蜜杏肌肤 + 多层珊瑚蜜桃红晕 + 晶莹鼻尖唇珠高光（告别苍白冷粉脸！）
        const faceG = g.createLinearGradient(-38, -26, 6, 8);
        faceG.addColorStop(0, '#FFF1DC'); faceG.addColorStop(0.54, '#FCDCC0'); faceG.addColorStop(1, '#F2C3A0');
        g.fillStyle = faceG; g.fill(GIRL_FACE);
        g.save(); g.clip(GIRL_FACE);
        softGlow(g, -22.0, -5.0, 14.8, [242, 138, 108], 0.50);
        softGlow(g, -15.0, -12.0, 8.8, [240, 132, 106], 0.34);
        softGlow(g, -36.8, -11.4, 4.8, [242, 138, 112], 0.42);
        softGlow(g, -34.2, 5.2, 5.4, [240, 144, 118], 0.28);
        // 下颌底缘柔和暖杏反光影
        g.fillStyle = 'rgba(222,152,122,0.26)';
        poly(g, [[-35, 6.2], [-18, 7.8], [-6, 7.2], [-6, 10.2], [-35, 9.2]]); g.fill();
        // 水润微启樱桃小唇（柔和珊瑚朱粉渐变晕染，无生硬三角黑框）
        softGlow(g, -36.8, -5.2, 3.2, [232, 118, 102], 0.78);
        softGlow(g, -36.4, -2.0, 3.0, [244, 148, 132], 0.74);
        g.fillStyle = 'rgba(232,120,104,0.72)';
        g.beginPath(); g.ellipse(-36.9, -5.1, 2.2, 1.15, 0.25, 0, TAU); g.fill();
        g.fillStyle = 'rgba(244,152,136,0.70)';
        g.beginPath(); g.ellipse(-36.5, -2.1, 2.0, 1.25, -0.15, 0, TAU); g.fill();
        // 鼻梁、小鼻尖与下唇珠晶莹暖白高光
        g.fillStyle = 'rgba(255,253,249,0.82)';
        g.beginPath(); g.ellipse(-34.2, -15.0, 2.4, 0.65, -0.62, 0, TAU); g.fill();
        g.beginPath(); g.arc(-37.5, -11.8, 0.85, 0, TAU); g.arc(-36.8, -2.3, 0.62, 0, TAU); g.fill();
        g.restore();
        // 温润细腻的淡赭红彩铅侧颜勾线 + 轻柔唇缝点染
        g.strokeStyle = 'rgba(164,106,84,0.74)'; g.lineWidth = 0.52; g.stroke(GIRL_UPPER_PROFILE);
        g.strokeStyle = 'rgba(166,84,72,0.68)'; g.lineWidth = 0.48;
        g.beginPath(); g.moveTo(-37.6, -4.4); g.quadraticCurveTo(-36.0, -3.8, -34.2, -4.1); g.stroke();

        // ★ 3D. 清澈灵动仰望琥珀茶褐大眼眸（局部 (-18.2, -16.2)，暖茶睫毛微翘、明亮双眼神光）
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
          // 琥珀暖茶晶莹大虹膜（通透盛满金扇暖光，向上凝望飞燕）
          const eg = g.createLinearGradient(-1.6, -3.6, -0.6, 3.6);
          eg.addColorStop(0, '#2B1D18'); eg.addColorStop(0.42, '#6E4A38'); eg.addColorStop(1, '#BA8866');
          g.fillStyle = eg;
          g.beginPath(); g.ellipse(-1.4, -0.3 - (headRot - 0.16) * 2.0, 2.45, 3.65, 0.05, 0, TAU); g.fill();
          g.fillStyle = '#1E1411';
          g.beginPath(); g.ellipse(-1.6, -0.4 - (headRot - 0.16) * 2.0, 1.05, 1.65, 0.05, 0, TAU); g.fill();
          // 清亮主眼神高光与水润副反光
          g.fillStyle = '#FFFFFF';
          g.beginPath(); g.arc(-2.35, -1.5, 0.98, 0, TAU); g.arc(-0.55, 1.35, 0.46, 0, TAU); g.fill();
          g.restore();
          // 温柔暖深茶褐上眼睑与自然微翘纤细长睫毛（完整舒展至眼尾！）
          inkStroke(g, dense([[-4.6, -0.6], [-1.8, -3.0 * blink], [1.6, -2.4 * blink], [6.2, 1.3]], 5), 0.72, 1.18, 0.22, '#3A261F');
          inkStroke(g, [[-3.8, -0.9], [-5.6, -1.7], [-7.1, -2.8]], 0.80, 0.45, 0.10, '#3D2821');
          inkStroke(g, [[-2.7, -1.8 * blink], [-4.3, -2.8 * blink], [-5.5, -3.9 * blink]], 0.65, 0.35, 0.08, 'rgba(62,40,33,0.80)');
          g.strokeStyle = 'rgba(138,96,76,0.52)'; g.lineWidth = 0.48;
          g.beginPath(); g.moveTo(-3.4, -3.4 * blink - 1.2); g.quadraticCurveTo(1.1, -5.1 * blink - 0.9, 5.6, -0.5); g.stroke();
        }
        g.restore();
        // 轻柔带毛流呼吸感的淡茶细弯眉
        inkStroke(g, dense([[-22.8, -26.0], [-16.2, -26.4], [-9.2, -21.0]], 4), 0.40, 0.80, 0.16, 'rgba(98,68,54,0.54)');

        // ★ 3E. 水彩大笔肚深浅栗茶蓬松秀发（用自然宽窄交叠水彩发束取代等距平行细线，还原手绘松软真发质感！）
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

        // 精巧温润小耳廓
        g.fillStyle = '#FCE0C6';
        g.beginPath(); g.ellipse(4.5, 1.5, 4.7, 7.0, 0.40, 0, TAU); g.fill();
        softGlow(g, 4.5, 2.2, 4.2, [240, 142, 116], 0.38);
        g.strokeStyle = 'rgba(168,110,88,0.68)'; g.lineWidth = 0.50;
        g.beginPath(); g.arc(4.8, 1.5, 4.3, -1.0, 1.85); g.stroke();
        g.strokeStyle = 'rgba(206,138,114,0.65)'; g.lineWidth = 0.45;
        g.beginPath(); g.arc(3.9, 1.8, 2.1, -0.7, 1.85); g.stroke();

        // ★ 3F. 头顶空气发包、大 C 形蓬松刘海、退至眼尾后方 (-7.5) 绝不遮眼的柔厚侧发帘与 10 缕风动茶褐游丝！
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
        // 额前大 C 形高拱蓬松空气刘海主发簇
        g.fillStyle = '#382821';
        g.beginPath(); g.moveTo(-7, -37);
        g.bezierCurveTo(-21, -46, -33, -38 + fw * 0.12, -35, -22 + fw * 0.22);
        g.bezierCurveTo(-31, -30 + fw * 0.14, -22, -35, -13, -32); g.fill();
        inkStroke(g, dense([[-8, -37], [-21, -43], [-31, -34 + fw * 0.14], [-34, -22 + fw * 0.22]], 5), 0.5, 1.7, 0.2, 'rgba(138,98,72,0.52)');
        // 位于眼尾后方 (-7.5 -> 0) 的松软侧鬓发帘（100% 完整露出清澈大眼与温柔眼尾！）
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

        // ★ 3G. 暖奶杏色五瓣山茶花簪、簇拥垂瓣与 62px 修长饱满琉璃珠群青双长流苏
        const px0 = 44, py0 = -13;
        for (const [ang, len, wid, col] of [[-1.05, 19, 5.2, '#2B56AD'], [0.18, 19, 5.0, '#4A78D0'], [-2.35, 13, 4.2, '#C8A262'], [2.20, 15, 4.6, '#2B56AD']]) {
          featherTuft(g, px0, py0, ang, len, wid, 0.10, col);
        }
        // 花下簇拥垂落的四枚温暖奶杏小花瓣与小花蕾（对标原画 207 花簪繁复层次）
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
        // 温润奶杏暖黄渐变五瓣山茶主花 + 浓郁橘金花蕊（告别惨白塑料贴花）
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
        g.restore(); // 结束头部旋转组

        // ★ 3H. 真实日式和服左右双襟锐角 V 形叠领与写意水彩花菖蒲侧影（远侧左前襟自然包裹前颈根，近侧 48° 群青斜领修长斜叠！）
        const slvSway = breeze * 0.18;
        // 远侧左肩前襟（从前颈根 (272, 131) 自然向下斜裹至胸前 (226, 208)，含奶白外襟、浅天青叠领与素白内襟，100% 包住前颈底！）
        g.fillStyle = '#F7EBCE';
        poly(g, [[272, 131 + breath], [286, 134 + breath], [254, 208], [224, 208], [244, 168 + breath]]); g.fill();
        g.strokeStyle = 'rgba(164,144,116,0.62)'; g.lineWidth = 0.50;
        g.beginPath(); g.moveTo(272, 131 + breath); g.quadraticCurveTo(254, 162 + breath, 224, 208); g.stroke();
        g.fillStyle = '#6C94C8';
        poly(g, [[273, 130 + breath], [281, 132 + breath], [248, 208], [238, 208]]); g.fill();
        g.fillStyle = '#FFFDF8';
        poly(g, [[274, 129 + breath], [285, 132 + breath], [256, 192 + breath], [246, 192 + breath]]); g.fill();

        // 颈后微立洁白衣纹拔领角
        g.fillStyle = '#FFFDF6';
        poly(g, [[305, 121 + breath], [319, 117 + breath], [325, 124 + breath], [308, 132 + breath]]); g.fill();
        g.strokeStyle = 'rgba(168,148,120,0.62)'; g.lineWidth = 0.52; g.stroke();

        // 近侧右肩沿修长斜肩以 48° 流畅斜插胸前的三层主交领（贴颈窄素白半襟 + 水彩深浅群青斜领带）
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
        // 暖白外主领缘与柔和衣袖铅笔褶影
        g.fillStyle = '#FEFBF0';
        poly(g, [[317, 122 + breath], [325, 125 + breath], [257, 208], [245, 208]]); g.fill();
        g.fillStyle = 'rgba(208,190,158,0.38)';
        poly(g, [[282, 168 + breath], [300, 154 + breath], [288, 208], [266, 208]]); g.fill();
        poly(g, [[334, 154 + breath], [350, 164 + breath], [360, 208], [340, 208]]); g.fill();

        // 日本水彩湿画法晕染的不对称花菖蒲侧影花斑（深浅水渍交融，告别对称五角海草！）
        const paintWetIris = (mx, my, msc, rotM) => {
          g.save(); g.translate(mx, my); g.rotate(rotM); g.scale(msc, msc);
          softGlow(g, 0, 2, 18, [122, 144, 224], 0.24);
          g.strokeStyle = 'rgba(96,120,166,0.40)'; g.lineWidth = 1.3;
          g.beginPath(); g.moveTo(-6, 26); g.quadraticCurveTo(-2, 10, 1, -2);
          g.moveTo(4, 26); g.quadraticCurveTo(8, 12, 15, -4); g.stroke();
          // 不对称波浪垂瓣与轻透水彩旗瓣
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

        // 左前低缓柔美的搭膝浅弧衣袖（压低高度，完美衬托少女修长纤秀侧身）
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

        // 4. 左上方毛绒流线大青燕流风金砂尾迹 + 俯冲悬停对视
        g.save(); g.lineCap = 'round';
        for (let s = 1; s <= 11; s++) {
          const [tx0, ty0] = swPos(ph - s * 0.055), [tx1, ty1] = swPos(ph - (s + 1) * 0.055);
          g.strokeStyle = `rgba(255,244,198,${((1 - s / 12) * 0.40).toFixed(3)})`;
          g.lineWidth = (1 - s / 12) * 1.8;
          g.beginPath(); g.moveTo(tx0 - 18, ty0 + 2); g.lineTo(tx1 - 18, ty1 + 2); g.stroke();
        }
        g.restore();
        drawDetailedSwallow(g, sx, sy, swTilt, 1.12 + 0.05 * Math.sin(ph), ph * 5 - 4.3);

        // ★ 5. 前景左右两大簇日本画写实波浪大垂瓣花菖蒲与锐利宝剑尖石绿剑叶（大幅迎风摇曳）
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

        // 6. 34 颗斜穿全画幅飘舞闪烁的真金箔碎屑与云母微尘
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
  // @element 06
  // 06 凯尔特纹样动画：《海洋之歌》级手绘水彩奇幻史诗——GLSL 翡翠星海双线金星涡与流云层峦 + 3x 水彩石砌茅草聚落与圆顶圣殿 + 浮雕古石碑、蓬松火红螺旋卷发海织金斗篷少女与白海豹仰首追随星灵牡鹿 + glCompose 冷压水彩纸肌理与星辉柔晕统御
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

    // 全画幅《海洋之歌》300g 冷压水彩纸颗粒凹凸、湿边微渗染与精准暖金星灵柔晕后处理着色器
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

    // 立体石刻阴阳浮雕双螺旋（阴刻凹槽暗影 + 凸起宽石带 + 受光高光棱）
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
    // 手绘水彩爱尔兰乱石砌墙、厚茅草斜顶、石烟囱与暖烛花窗小屋
    function drawCelticCottage(g, hx, hy, sc, seed, hasChimney = true) {
      g.save(); g.translate(hx, hy); g.scale(sc, sc);
      // 屋底草影
      gouache(g, 0, 7.5, 13, 2.8, 0, 'rgba(24,48,36,0.48)', seed, 0.2);
      // 乱石受光主墙与背光侧山墙
      g.fillStyle = '#73847B'; poly(g, [[-9.5, -2.2], [3.2, -2.2], [3.2, 7.2], [-9.5, 7.2]]); g.fill();
      g.fillStyle = '#3D524B'; poly(g, [[3.2, -2.2], [10.4, -2.2], [10.4, 7.2], [3.2, 7.2]]); g.fill();
      g.fillStyle = '#536860'; poly(g, [[3.2, -2.2], [6.8, -8.8], [10.4, -2.2]]); g.fill();
      // 细密乱石砌块颗粒肌理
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
      // 厚实松软的金棕茅草屋顶 + 干刷草秆与青苔斑
      g.fillStyle = '#2B3A32'; poly(g, [[-11.2, -1.0], [-2.8, -10.2], [7.2, -10.0], [11.6, -1.0]]); g.fill();
      const thatchFront = dense([[-11.4, -1.4], [-7.2, -6.2], [-3.0, -10.2], [1.2, -5.8], [4.6, -1.4]], 3);
      g.fillStyle = '#AA8E52'; poly(g, thatchFront); g.fill();
      const thatchSide = dense([[-3.0, -10.2], [6.8, -9.8], [11.6, -1.5], [4.2, -1.4]], 3);
      g.fillStyle = '#7D6538'; poly(g, thatchSide); g.fill();
      bristle(g, [[-9.5, -2.2], [-2.8, -9.2]], 5.5, '#CFAF68', 0.55, 6, seed + 11);
      bristle(g, [[0.5, -8.8], [8.5, -2.2]], 6.0, '#5A4726', 0.48, 6, seed + 17);
      gouache(g, -1.5, -8.8, 3.8, 1.4, -0.15, 'rgba(104,142,62,0.55)', seed + 23, 0.25);
      // 温暖橘金灯火木门与小花窗
      softGlow(g, -4.2, 2.8, 6.5, [255, 206, 102], 0.42);
      g.fillStyle = '#3B2818'; g.fillRect(-2.0, 2.2, 2.6, 5.0);
      g.fillStyle = '#F5B856'; g.fillRect(-1.5, 2.8, 1.6, 3.8);
      g.fillStyle = '#FFE694'; g.fillRect(-6.8, 1.2, 2.8, 3.0); g.fillRect(5.4, 1.4, 2.2, 2.6);
      g.strokeStyle = '#38463E'; g.lineWidth = 0.55;
      g.strokeRect(-6.8, 1.2, 2.8, 3.0); g.strokeRect(5.4, 1.4, 2.2, 2.6);
      g.restore();
    }
    // 竖向簇生紫粉欧石楠花穗与翠绿野草丛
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

    // 《海洋之歌》级纯真灵动凯尔特小少女微仰侧颜（圆润饱满额头、短巧微翘小圆鼻、柔和樱唇与紧致小下巴）
    const GIRL_FACE = new Path2D('M 6.5 -22.2 C 9.8 -21.5, 11.2 -18.2, 11.2 -14.8 C 11.2 -13.4, 11.0 -12.4, 11.7 -11.4 C 12.6 -10.2, 13.8 -9.5, 13.7 -8.5 C 13.6 -7.6, 12.4 -7.1, 11.8 -6.7 C 12.5 -6.0, 12.6 -5.3, 11.9 -4.7 C 12.4 -4.1, 12.2 -3.3, 11.5 -2.8 C 11.1 -2.2, 11.6 -0.8, 10.5 0.7 C 8.9 2.5, 4.6 2.8, 0.4 1.3 C -4.8 -0.8, -7.8 -8.5, -6.2 -17.5 C -4.6 -21.8, 1.2 -23.2, 6.5 -22.2 Z');
    const GIRL_FACE_LINE = new Path2D('M 10.5 -18.6 C 11.1 -16.8, 11.2 -14.8, 11.2 -14.8 C 11.2 -13.4, 11.0 -12.4, 11.7 -11.4 C 12.6 -10.2, 13.8 -9.5, 13.7 -8.5 C 13.6 -7.6, 12.4 -7.1, 11.8 -6.7 C 12.5 -6.0, 12.6 -5.3, 11.9 -4.7 C 12.4 -4.1, 12.2 -3.3, 11.5 -2.8 C 11.1 -2.2, 11.6 -0.8, 10.5 0.7 C 8.9 2.4, 5.0 2.7, 1.0 1.5');

    // 带蓬松波浪肚与螺旋回勾卷梢（Ringlet Hook）的轻量水彩火红卷发束绘制器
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
        // 1. GLSL 翡翠夜空、双线金青星涡、远天水彩积云海、像素级 FBM 水彩层峦断崖与碧海波光
        glLayer(g, 'ss06_celtic_bg_v9', CELTIC_BG_FRAG, (gl, prg) => {
          gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
          gl.uniform1f(gl.getUniformLocation(prg, 'u_camX'), camX);
          gl.uniform1f(gl.getUniformLocation(prg, 'u_camY'), camY);
        }, fb => {
          const sg = fb.createLinearGradient(0, 0, 0, CH);
          sg.addColorStop(0, '#0B3A42'); sg.addColorStop(0.52, '#7AB0A2'); sg.addColorStop(1, '#0E424A');
          fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
        }, 2);

        // 2. 远中景 3x 水彩手绘奇幻世界：山脊古遗迹、织金巨石圆环门、圆顶圣殿、乱石茅草屋聚落、干垒石墙与竖向玄武岩柱状海崖
        const farRealm = sprite('ss06_far_realm_v10', CW + 36, CH + 12, fg => {
          fg.translate(18, 6);
          // 仅在左中景 GLSL 水彩山脊上轻叠半透明干刷岩缝与山巅古遗迹小立石（保留 100% GLSL 有机水彩山脉层次）
          bristle(fg, [[218, 45], [221, 90]], 12, 'rgba(116,154,142,0.32)', 0.35, 8, 41);
          bristle(fg, [[264, 41], [267, 94]], 14, 'rgba(124,162,150,0.34)', 0.36, 9, 43);
          fg.fillStyle = '#1E3838';
          for (const [rx, ry, rw, rh] of [[248, 37, 3.0, 5.2], [253, 37, 2.2, 4.0], [279, 41, 2.2, 4.6], [283, 42, 1.8, 3.6], [260, 104, 5.5, 11], [296, 98, 7.5, 16]]) {
            poly(fg, [[rx - rw * 0.5, ry], [rx - rw * 0.35, ry - rh], [rx + rw * 0.35, ry - rh + 1.2], [rx + rw * 0.5, ry]]); fg.fill();
          }

          // 右山巅：立体青苔织金凯尔特圆环巨石门与古立石阵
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

          // 在 GLSL 水彩山坡上仅轻点暗绿林木簇、蜿蜒石板道与干刷崖缝（彻底去掉平涂绿坡与条形码竖条断崖）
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

          // 右坡顶恢宏凯尔特圆顶大圣殿（发光拱廊 + 编织纹穹顶 + 双尖塔石针）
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

          // 8 栋错落有致的爱尔兰乱石茅草屋村落 + 蜿蜒干垒石矮墙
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
          // 仅叠半透明水彩干刷断崖裂隙与草甸毛边，融合下方 GLSL FBM 岩石肌理
          bristle(fg, [[304, 121], [308, 152]], 10, 'rgba(130,158,146,0.34)', 0.36, 7, 161);
          bristle(fg, [[352, 121], [355, 154]], 12, 'rgba(136,164,152,0.36)', 0.38, 8, 163);
          bristle(fg, [[276, 120], [394, 122]], 6.5, '#78A646', 0.72, 12, 167);
          bristle(fg, [[416, 113], [546, 114]], 5.5, '#74A244', 0.68, 10, 173);

          // 海湾多切面青苔礁石群与细密自然拍礁碎浪花（彻底告别荷包蛋大圆块）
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

        // 3. 顺着峡谷岩石折面蜿蜒跌落的分阶山涧双溪瀑、仅限左中景山谷的轻柔水彩薄霭与袅袅石屋炊烟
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

        // 严格限制在左中景山谷（x=68..258）的半透明乳青水彩薄霭，既烘托红发少女轮廓，又保持右侧石屋村落 100% 清透锐利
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

        // 村落与圣殿石烟囱飘出的柔润水彩白炊烟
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

        // 4. 天际跨空昂首奔跃的神圣凯尔特发光星灵牡鹿（繁复连贯涡卷骨骼灵体 + 多叉卷曲皇冠大鹿角 + 星涡流光尾迹）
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
        // 躯体内部连贯繁复的凯尔特双线涡卷肋纹、肩臀大螺旋与颈部编织纹（严格复刻原画 209 灵鹿内纹）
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
        // 灵鹿耳朵与发光灵眸
        g.fillStyle = 'rgba(255,248,204,0.88)';
        poly(g, [[22.5, -24.2], [17.2, -27.2], [20.4, -22.2]]); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(30.2, -20.6, 1.45, 0.92, -0.18, 0, TAU); g.fill();

        drawStagLeg(19.5, 7.5, 0.54 + sF1 * 0.58, -0.45 - Math.max(0, -sF1) * 0.75, 12, 12, 0.95);
        drawStagLeg(-23.5, 10, -0.45 + sB1 * 0.56, 0.38 + Math.max(0, sB1) * 0.65, 13, 12, 0.95);

        // 宏伟舒展的双层多叉卷曲皇冠大鹿角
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

        // 5. 海湾乘浪摇曳的凯尔特螺旋方帆双古船 + 《海洋之歌》多层水彩双线大涡卷海浪与飞溅浪花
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

        // 三排推进起伏的水彩双线几何涡卷海浪 + 崖脚礁石拍岸大涡卷与水雾浪沫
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
        // 原画标志性三大涡卷浪冠（白海豹崖下 x=272、右岸边 x=516、右下前景 x=496）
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

        // 6. 左中景多切面水彩岩石草岬 + 浑然一体奶白小海豹 + 蓬松火红螺旋卷发海织金斗篷少女（±5.6px 视差）
        const midBluff = sprite('ss06_mid_bluff_v7', 320, 102, bg => {
          bg.fillStyle = '#213635';
          poly(bg, [[16, 102], [24, 38], [184, 25], [242, 30], [274, 58], [298, 102]]); bg.fill();
          // 棱角分明的海岸花岗岩切面与裂隙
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
        // 丰茂水彩翠绿草甸、岩石干刷裂纹、浓密石楠绿叶底丛与紫粉花海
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

        // 小白海豹：零接缝浑然一体水彩奶白圆润流线身躯 + 微仰追鹿 + 淡青灰凯尔特连环螺旋斑纹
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
        // 欢快轻拍草地的前鳍肢
        g.save(); g.translate(9.5, 14.5); g.rotate(Math.sin(ph * 2) * 0.14);
        g.fillStyle = '#E4E2D6'; g.strokeStyle = 'rgba(92,118,110,0.75)'; g.lineWidth = 0.75;
        g.beginPath(); g.ellipse(5.5, 3.2, 8.0, 2.8, 0.24, 0, TAU); g.fill(); g.stroke();
        g.restore();
        // 湿润乌亮大圆眼、黑鼻头与纤细银白胡须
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

        // 灵魂主角：《海洋之歌》蓬松火红螺旋卷发云海与深青蓝双股织金斗篷小少女
        const girlLook = Math.atan2(gy - 16 - stagY, Math.max(45, stagX - gx));
        const headRot = clamp(-0.15 - (girlLook - 0.32) * 0.50, -0.32, 0.05);
        const hw1 = Math.sin(ph - 0.35) * 6.8 + Math.sin(ph * 2 - 0.6) * 2.8;
        const hw2 = Math.sin(ph - 1.08) * 11.5 + Math.sin(ph * 2 - 1.4) * 4.4;
        const hw3 = Math.sin(ph - 1.80) * 15.2 + Math.sin(ph * 2 - 2.1) * 5.4;
        const hxw = Math.cos(ph - 0.85) * 5.8;

        g.save(); g.translate(gx, gy); g.scale(1.13, 1.13);
        const hc = headRot * 10.5;
        // 底层蓬松顺背倾泻的火红水彩卷发云底团（从头顶 y=-39 圆润饱满连贯流泻至斗篷肩背，零凹陷台阶）
        g.fillStyle = '#4E1206';
        g.fill(new Path2D(`M 2 ${(-39 + hc).toFixed(1)} C -12 -42, -28 ${(-34 + hw1 * 0.45).toFixed(1)}, -43 ${(-22 + hw1 * 0.75).toFixed(1)} C -55 ${(-22 + hw2 * 0.7).toFixed(1)}, -69 ${(-9 + hw2 * 0.85).toFixed(1)}, ${(-81 + hxw * 0.8).toFixed(1)} ${(4 + hw3 * 0.9).toFixed(1)} C ${(-89 + hxw).toFixed(1)} ${(12 + hw3).toFixed(1)}, ${(-82 + hxw * 0.9).toFixed(1)} ${(22 + hw3 * 0.95).toFixed(1)}, ${(-85 + hxw).toFixed(1)} ${(30 + hw3).toFixed(1)} C ${(-74 + hxw * 0.8).toFixed(1)} ${(38 + hw3 * 0.85).toFixed(1)}, -56 ${(36 + hw2 * 0.8).toFixed(1)}, -40 ${(30 + hw2 * 0.65).toFixed(1)} C -26 ${(28 + hw1 * 0.5).toFixed(1)}, -14 18, -3 -6 Z`));
        for (const [cx0, cy0, rx, ry, col, sd] of [
          [-30, -12 + hw1 * 0.55, 21, 14, '#761E0A', 501], [-52, 2 + hw2 * 0.75, 24, 16, '#8A260D', 503],
          [-64, 18 + hw3 * 0.8, 20, 14, '#701C09', 507], [-35, 14 + hw1 * 0.65, 21, 14, '#80220B', 509]
        ]) gouache(g, cx0, cy0, rx, ry, -0.32, col, sd, 0.28);

        // 斗篷内亚麻灰白刺绣宽袖长袍与温柔轻抚白海豹背脊的小手
        g.fillStyle = '#D8D2C2'; poly(g, [[2, 4], [15.5, 6], [22, 60], [-1, 64]]); g.fill();
        g.fillStyle = '#ECE6D8'; g.strokeStyle = 'rgba(116,104,88,0.75)'; g.lineWidth = 0.68;
        poly(g, dense([[4, 21], [15.5, 23], [22, 44], [8.5, 47.5]], 3)); g.fill(); g.stroke();
        g.strokeStyle = '#B89B58'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(9.2, 45.8); g.lineTo(20.8, 42.8); g.stroke();
        g.fillStyle = '#FAD6BC'; g.strokeStyle = 'rgba(164,104,78,0.78)'; g.lineWidth = 0.50;
        g.beginPath(); g.moveTo(14.5, 44); g.quadraticCurveTo(22.5, 44, 26.8, 49.2); g.quadraticCurveTo(25.6, 51.2, 21.5, 49.6);
        g.quadraticCurveTo(24.5, 52.2, 21.4, 52.6); g.quadraticCurveTo(18.5, 52.2, 16.5, 50.8); g.quadraticCurveTo(14, 49.5, 11.2, 46.2); g.closePath(); g.fill(); g.stroke();

        // 深孔雀青蓝水彩肌理大斗篷 + 双股织金麻花宽滚边与三大涡卷刺绣组花
        const cw1 = hw1 * 0.36, cw2 = hw2 * 0.45;
        const capeP = new Path2D(`M -8 -2 C -27 ${(12 + cw1 * 0.4).toFixed(1)}, -58 ${(28 + cw1).toFixed(1)}, -98 ${(55 + cw2).toFixed(1)} C -106 ${(61 + cw2).toFixed(1)}, -97 ${(72 + cw2 * 0.7).toFixed(1)}, -78 ${(75 + cw1 * 0.6).toFixed(1)} C -50 ${(77 + cw1 * 0.4).toFixed(1)}, -20 73.5, 4.5 64.5 C 12.5 42, 15.5 18, 12.2 2 Z`);
        const capeG = g.createLinearGradient(-98, 18, 14, 75);
        capeG.addColorStop(0, '#1E6E88'); capeG.addColorStop(0.48, '#124D64'); capeG.addColorStop(1, '#082C3C');
        g.fillStyle = capeG; g.fill(capeP);
        g.save(); g.clip(capeP);
        // 立体明暗垂褶与水彩织物笔触
        g.fillStyle = 'rgba(56,152,182,0.36)';
        g.fill(new Path2D(`M -10 4 C -36 ${(20 + cw1 * 0.6).toFixed(1)}, -68 ${(38 + cw2 * 0.8).toFixed(1)}, -98 ${(58 + cw2).toFixed(1)} L -84 ${(66 + cw2 * 0.75).toFixed(1)} C -54 ${(44 + cw1 * 0.65).toFixed(1)}, -26 24, -4 8 Z`));
        g.fillStyle = 'rgba(6,28,40,0.48)';
        g.fill(new Path2D(`M -6 10 C -26 28, -54 ${(46 + cw1 * 0.7).toFixed(1)}, -78 ${(64 + cw2 * 0.7).toFixed(1)} L -64 ${(70 + cw1 * 0.6).toFixed(1)} C -40 50, -18 30, 0 12 Z`));
        bristle(g, [[-12, 10], [-48, 36 + cw1 * 0.6], [-86, 58 + cw2 * 0.8]], 18, '#2E88A4', 0.24, 12, 521);
        // 织金锦缎底带 + 连续凯尔特双股编织金滚边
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
        // 严格复刻原画斗篷下摆繁复连环金涡卷与交织组花
        doubleSpiral(g, -47, 50 + cw1 * 0.5, 16.5, 1.8, 0.2, 2.05, 1, '#E6CE82', '#0D3D50', 2.4, 0.9);
        doubleSpiral(g, -74, 57 + cw2 * 0.65, 11.6, 1.4, 2.1, 1.85, -1, '#DEC476', '#0D3D50', 2.1, 0.8);
        doubleSpiral(g, -27, 56 + cw1 * 0.35, 8.8, 1.2, -0.9, 1.65, 1, '#E6CE82', '#0D3D50', 1.85, 0.7);
        triskeleMotif(g, -21, 35 + cw1 * 0.28, 9.5, '#E4CA7E', 1.35, 0.3);
        triskeleMotif(g, -4, 18, 5.8, '#DEC476', 1.05, -0.2);
        g.restore();
        g.strokeStyle = 'rgba(7,34,46,0.85)'; g.lineWidth = 0.82; g.stroke(capeP);

        // 厚重立体堆叠深青兜帽领圈与精雕古金凯尔特编织圆胸针
        const hoodP = new Path2D('M -18.5 -3.0 C -21.5 4.2, -10.5 11.2, 3.2 9.4 C 12.8 8.2, 16.4 2.8, 13.0 -3.2 C 6.2 -6.8, -8.5 -8.5, -18.5 -3.0 Z');
        g.fillStyle = '#14546B'; g.fill(hoodP);
        g.fillStyle = '#20728E'; g.fill(new Path2D('M -17.0 -2.5 C -13.5 3.5, -4.5 6.8, 7.5 5.2 C 3.5 1.2, -6.5 -4.5, -17.0 -2.5 Z'));
        g.strokeStyle = '#082B3A'; g.lineWidth = 0.82; g.stroke(hoodP);
        g.fillStyle = '#EDD484'; g.strokeStyle = '#6E501A'; g.lineWidth = 0.85;
        g.beginPath(); g.arc(10.0, 3.0, 5.2, 0, TAU); g.fill(); g.stroke();
        g.strokeStyle = '#B28832'; g.lineWidth = 0.6; g.beginPath(); g.arc(10.0, 3.0, 4.0, 0, TAU); g.stroke();
        triskeleMotif(g, 10.0, 3.0, 3.8, '#7A5818', 0.82, ph * 0.25);

        // 温润纤秀脖颈与温暖蜜桃水彩侧颜（高蓬发冠 + 纯真圆润少女神韵）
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

        // 小巧耳廓与高高蓬起圆润饱满的火红波浪卷发顶冠
        g.fillStyle = '#F4C1A2'; g.strokeStyle = 'rgba(166,102,76,0.75)'; g.lineWidth = 0.46;
        g.beginPath(); g.ellipse(0.8, -7.0, 2.05, 2.95, -0.12, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#D48E70'; g.beginPath(); g.arc(0.9, -7.0, 0.88, 0, TAU); g.fill();
        const crownP = new Path2D('M 11.0 -18.6 C 10.8 -27.5, 3.2 -32.2, -6.2 -30.5 C -13.2 -30.8, -18.4 -25.2, -19.0 -17.2 C -19.5 -10.2, -14.2 -2.6, -7.4 -0.5 C -4.2 -2.8, -1.8 -4.8, -0.5 -7.2 C -0.3 -10.0, 1.5 -10.6, 2.8 -9.6 C 2.1 -13.4, 5.4 -17.4, 11.0 -18.6 Z');
        g.fillStyle = '#BD3E14'; g.fill(crownP);
        lushCurlStrand(g, [[10.8, -18.6], [8.5, -24.2], [2.2, -21.8], [-3.2, -16.5]], 3.2, 3.0, '#E86C20', '#8A260C', '#FFA84C');
        lushCurlStrand(g, [[8.4, -23.5], [2.0, -29.2], [-6.2, -26.2], [-12.5, -19.5]], 4.0, 4.4, '#D65018', '#80220A', '#FCA046');
        lushCurlStrand(g, [[3.2, -15.5], [0.5, -13.2], [-1.8, -10.5]], 2.1, 1.8, '#EA7022', null, '#FFB054');
        g.restore();

        // 从高蓬圆发冠（y=-38..-34）圆润连贯倾泻至斗篷肩背的 20 缕多层次螺旋火红卷发云海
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

        // 头顶、额际与发海四周 10 缕轻盈飞扬的 C/S 形螺旋细卷发丝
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

        // 7. 左前景 ±13px 大视差框景：沧桑水彩花岗岩、S 切线贯通阴阳浮雕双螺旋与颗粒绒毛青苔古石碑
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

          // 左侧风化斜面：古铜沙金立体交织凯尔特石雕带（自然融入暗部石面）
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

          // 主碑面：无直棍硬接、顺切线自然 S 流转的宽带立体阴阳石刻浮雕大双螺旋
          mg.strokeStyle = 'rgba(34,48,46,0.68)'; mg.lineWidth = 5.4;
          mg.beginPath(); mg.arc(58, 44, 24.5, -Math.PI * 0.78, Math.PI * 0.72); mg.stroke();
          mg.beginPath(); mg.arc(52, 107, 26.2, Math.PI * 0.22, Math.PI * 1.78); mg.stroke();
          carvedReliefSpiral(mg, 58, 44, 21.8, 2.2, 0.72 * Math.PI, 2.15, 1, 4.2, 'rgba(34,48,46,0.80)', 'rgba(182,190,178,0.90)', 'rgba(232,236,226,0.85)');
          carvedReliefSpiral(mg, 52, 107, 23.6, 2.4, -0.28 * Math.PI, 2.25, -1, 4.4, 'rgba(34,48,46,0.80)', 'rgba(178,186,174,0.90)', 'rgba(230,234,224,0.84)');

          // 岩石风化裂纹、地衣水彩颗粒与石碑边缘毛茸茸的细碎颗粒真青苔簇（告别绿鸡蛋椭圆块）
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
  // @element 07
  // 07 东方复古赛璐璐：上美影/古典动画灵魂级还原——GLSL 晚霞流云烟紫暮山与古亭红枫湖面水影 + 2.5D 木格窗朦胧枫影与斜阳光束呼吸 + 修长古典云鬓丹凤眼仕女抬腕拈枫端详、藕粉披帛广袖迎风三阶柔浪 + 沧桑古枫枝多层次透光写实枫簇 + glCompose 35mm 胶片赤橙柔晕与绛紫暗部色温统御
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

    // 全画幅 1980s 35mm 柯达赛璐璐胶片光学统御着色器：赤橙高光柔晕（Halation）、绛紫暗部胶片曲线、边缘柔焦与细腻银盐颗粒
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

    // 3 款姿态各异、裂瓣修长尖秀带自然微锯齿的写实东方红枫叶片（彻底告别黑粗框几何印章阵列）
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

    // 上美影/《花木兰》级古典仕女修长鹅蛋尖下巴 3/4 微俯美人脸、圆润挺拔高髻与偏分蓬松松软双云鬓 Path2D
    const LADY_BUN = new Path2D('M -30.5 -27.5 C -38.5 -44.5, -27.0 -63.5, -9.2 -63.0 C 4.2 -62.5, 12.2 -52.0, 8.8 -39.5 C -3.5 -43.5, -18.8 -39.5, -30.5 -27.5 Z');
    const LADY_BAND = new Path2D('M -27.4 -28.0 C -19.8 -41.8, -1.8 -45.8, 9.2 -39.5 C 11.0 -36.2, 10.8 -32.6, 8.2 -30.0 C -2.2 -38.5, -16.8 -36.0, -24.5 -23.5 Z');
    const LADY_FACE = new Path2D('M 11.8 -26.8 C 18.2 -26.2, 21.2 -21.2, 21.0 -15.6 C 20.9 -13.0, 20.3 -11.0, 20.8 -7.8 C 21.3 -3.4, 18.2 6.2, 12.4 11.6 C 9.8 13.8, 6.0 12.0, 1.4 7.6 C -3.0 3.2, -6.2 -3.2, -6.5 -11.4 C -6.8 -20.8, 2.5 -27.6, 11.8 -26.8 Z');
    // 左耳前与左下颌底缘柔和温润的月牙形玫瑰暖棕赛璐璐暗面（保持整张鹅蛋脸通透红润，不生硬切半）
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
        // 1. GLSL 1980s 上美影绛紫绯红晚霞、流云、烟紫暮山与含古亭红枫水影的熔金湖波
        glLayer(g, 'ss07_cel_bg_v7', CEL_BG_FRAG, (gl, prg) => {
          gl.uniform1f(gl.getUniformLocation(prg, 'u_phase'), ph);
          gl.uniform1f(gl.getUniformLocation(prg, 'u_camX'), camX);
        }, fb => {
          const sg = fb.createLinearGradient(0, 0, 0, CH);
          sg.addColorStop(0, '#582238'); sg.addColorStop(0.58, '#F6864C'); sg.addColorStop(1, '#441C26');
          fb.fillStyle = sg; fb.fillRect(0, 0, CW, CH);
        }, 2);

        // 2. 远岸烟紫丹枫林、太湖奇石矶与透出落日余晖的重檐飞檐古水亭
        const farShore = sprite('ss07_far_shore_v7', CW + 36, CH + 12, fg => {
          fg.translate(18, 6);
          for (const [tx, ty, rx, ry, col] of [
            [148, 122, 24, 11, '#5A2C3E'], [184, 124, 26, 10, '#663142'], [294, 126, 22, 8.5, '#6C3344'],
            [324, 125, 24, 9, '#7E3A46'], [358, 127, 20, 7.5, '#683140']
          ]) gouache(fg, tx, ty, rx, ry, 0, col, tx, 0.20);

          // 湖畔叠石矶与斜展水粉红枫树（对照原画 x=376..456）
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

          // 重檐翘角黛瓦飞檐水榭古亭（立柱间透出温暖落日金辉，对照原画 x=446..536）
          const px = 492;
          softGlow(fg, px - 4, 108, 28, [255, 182, 96], 0.34);
          fg.fillStyle = '#2C1922'; fg.fillRect(px - 33, 123, 66, 9.5);
          fg.fillStyle = '#5E2E32'; fg.fillRect(px - 33, 123, 66, 1.8);
          for (const cx of [px - 24, px - 10, px + 10, px + 24]) {
            fg.fillStyle = '#381B20'; fg.fillRect(cx - 1.7, 93, 3.4, 30.5);
            fg.fillStyle = '#9C4B38'; fg.fillRect(cx - 1.7, 93, 1.1, 30.5);
          }
          // 檐下雕花挂落横楣与亭内美人靠木栏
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

        // 3. 中景夕阳绯红浸染回纹镂空木雕凭栏（坐槛顶面洒满斜阳橘金暖光）
        const railing = sprite('ss07_railing_v7', CW + 36, 82, rg => {
          rg.translate(18, 8);
          const y0 = 6;
          rg.fillStyle = '#A85236'; rg.fillRect(112, y0 - 2.4, 445, 2.6);
          rg.fillStyle = '#311512'; rg.fillRect(112, y0, 445, 5.6);
          rg.strokeStyle = INK; rg.lineWidth = 0.95; rg.strokeRect(112, y0 - 2.4, 445, 8.0);
          rg.fillStyle = '#8E442E'; rg.fillRect(112, y0 + 36, 445, 2.4);
          rg.fillStyle = '#2C1310'; rg.fillRect(112, y0 + 38.4, 445, 6.4);
          // 凭栏宽木坐槛（带原画右下斜阳橘金亮斑带）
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

        // 中景窗外随秋风翻飞飘落的 13 片写实透光红枫（在仕女身后飘过，绝不遮挡清丽美人脸庞）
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

        // 4. 灵魂核心主角：修长清丽唐宋云鬓丹凤眼古典仕女（完整保留无腕缝精准拈枫右手与膝上微垂左手解剖结构）
        const headTilt = 0.075 + Math.sin(ph - 0.3) * 0.042;
        const pw1 = Math.sin(ph - 0.35) * 7.2 + Math.sin(ph * 2 - 0.6) * 2.8;
        const pw2 = Math.sin(ph - 1.10) * 12.4 + Math.sin(ph * 2 - 1.4) * 4.4;
        const pw3 = Math.sin(ph - 1.85) * 16.8 + Math.sin(ph * 2 - 2.1) * 5.4;
        const pxw = Math.cos(ph - 0.9) * 6.2;

        g.save(); g.translate(lx, ly); g.scale(1.15, 1.15);

        // 顺着脖颈后方垂落至左肩胸后的三段饱满波浪乌黑粗发辫（严格复刻原画 214 耳后颈侧标志性乌黑柔顺垂发轮廓）
        const drapeHair = new Path2D(`M -16.5 -18 C -26.5 -9, -23.5 1, -29.5 11 C -35.5 21, -31.5 ${(33 + pw1 * 0.22).toFixed(1)}, -40.5 ${(48 + pw2 * 0.35).toFixed(1)} C -46.5 ${(58 + pw2 * 0.4).toFixed(1)}, -34 ${(62 + pw1 * 0.3).toFixed(1)}, -21 48 C -12 34, -8 10, -4 -12 Z`);
        g.fillStyle = '#0D0609'; g.fill(drapeHair);

        // 绕向身后左方迎风大幅翻涌的藕粉色丝绸披帛长尾（三阶行波）
        const piboTail = new Path2D(`M -34 38 C -56 ${(32 + pw1 * 0.7).toFixed(1)}, -82 ${(44 + pw2 * 0.9).toFixed(1)}, ${(-112 + pxw).toFixed(1)} ${(34 + pw3).toFixed(1)} C ${(-104 + pxw * 0.9).toFixed(1)} ${(52 + pw3 * 0.95).toFixed(1)}, -76 ${(64 + pw2 * 0.85).toFixed(1)}, -46 ${(58 + pw1 * 0.6).toFixed(1)} Z`);
        g.fillStyle = '#B85A64'; g.fill(piboTail);
        g.fillStyle = '#E48A90';
        g.fill(new Path2D(`M -34 38 C -56 ${(32 + pw1 * 0.7).toFixed(1)}, -82 ${(44 + pw2 * 0.9).toFixed(1)}, ${(-112 + pxw).toFixed(1)} ${(34 + pw3).toFixed(1)} C -84 ${(49 + pw2 * 0.9).toFixed(1)}, -58 ${(40 + pw1 * 0.7).toFixed(1)}, -36 44 Z`));
        g.strokeStyle = INK; g.lineWidth = 0.82; g.stroke(piboTail);

        // ===== 完整保留精修通过的右侧垂肘斜开宽袖、无腕缝一体小臂与拈枫右手解剖结构 =====
        const wx = 45.5 + armDriftX * 0.85, wy = 15.0 - armLift * 0.85;
        const slvSway = pw1 * 0.45;
        const cuffX = 32.5 + armDriftX * 0.28, cuffY = 48.0 - armLift * 0.22;
        const pinchX = wx - 1.8 + Math.sin(ph - 0.2) * 0.7, pinchY = wy - 17.2;

        // 1) 右侧杏黄后袖底与斜向右上敞开的藕粉内袖窝
        const rSleeveBack = new Path2D(`M 12 14 C 22 22, 30 34, ${(cuffX - 6.5).toFixed(1)} ${(cuffY - 4.5).toFixed(1)} L ${(cuffX + 9.5).toFixed(1)} ${(cuffY + 4.5).toFixed(1)} C ${(cuffX + 12.5 + slvSway * 0.4).toFixed(1)} 66, ${(44 + slvSway * 0.75).toFixed(1)} 82, ${(36 + slvSway * 0.8).toFixed(1)} 92 L 14 78 Z`);
        g.fillStyle = '#B26A36'; g.fill(rSleeveBack); g.strokeStyle = INK; g.lineWidth = 0.82; g.stroke(rSleeveBack);
        const pinkCuff = new Path2D(`M ${(cuffX - 7.8).toFixed(1)} ${(cuffY - 3.2).toFixed(1)} C ${(cuffX - 4.5).toFixed(1)} ${(cuffY - 8.5).toFixed(1)}, ${(cuffX + 8.5).toFixed(1)} ${(cuffY - 2.5).toFixed(1)}, ${(cuffX + 10.8).toFixed(1)} ${(cuffY + 4.2).toFixed(1)} C ${(cuffX + 11.8).toFixed(1)} ${(cuffY + 14.5).toFixed(1)}, ${(44 + slvSway * 0.6).toFixed(1)} 78, ${(36 + slvSway * 0.7).toFixed(1)} 89 L ${(27 + slvSway * 0.5).toFixed(1)} 84 Z`);
        g.fillStyle = '#D87A80'; g.fill(pinkCuff); g.stroke(pinkCuff);
        g.fillStyle = '#562026';
        g.beginPath(); g.ellipse(cuffX + 1.6, cuffY + 0.6, 7.6, 3.3, 0.46, 0, TAU); g.fill();

        // 2) 浑然一体无腕缝的「小臂 + 纤细皓腕 + 扎实掌心 + 斜仰手背 + 修长食指」基底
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

        // 掌心内侧自然弯曲微收的中指、无名指与小指叠层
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

        // 3) 夹在拇食二指捏点 (pinchX, pinchY) 之间的细劲叶柄与浓郁火红朱砂五裂红枫
        const leafSpin = 0.82 + 0.18 * Math.cos(ph * 2);
        const leafRoll = -0.20 + Math.sin(ph) * 0.14;
        g.save(); g.translate(pinchX, pinchY); g.rotate(leafRoll);
        softGlow(g, -3, -19, 22, [255, 86, 46], 0.26 + 0.08 * Math.sin(ph * 2));
        g.strokeStyle = '#5E1510'; g.lineWidth = 1.05;
        g.beginPath(); g.moveTo(1.2, 3.2); g.quadraticCurveTo(0.1, -5.4, -0.8, -14.2); g.stroke();
        painterlyMaple(g, -1.0, -20.6, 1.52 * leafSpin, 1.48, -0.08, '#CE221C', '#F84C2C', 0, 0.38);
        g.restore();

        // 4) 最前层：指腹精准按住叶柄捏点 (pinchX, pinchY) 的秀气大拇指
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

        // 5) 盖在小臂根部外侧的杏黄前袖片（夕阳橘金受光面 + 暖琥珀焦糖棕暗部）
        const rSleeveFront = new Path2D(`M 13 15 C 21 25, 27 36, ${(cuffX - 7.5).toFixed(1)} ${(cuffY - 2.2).toFixed(1)} C ${(cuffX - 2.0).toFixed(1)} ${(cuffY + 2.8).toFixed(1)}, ${(cuffX + 4.8).toFixed(1)} ${(cuffY + 5.6).toFixed(1)}, ${(cuffX + 10.2).toFixed(1)} ${(cuffY + 4.8).toFixed(1)} C ${(cuffX + 11.5).toFixed(1)} 66, ${(45 + slvSway * 0.75).toFixed(1)} 82, ${(35 + slvSway * 0.8).toFixed(1)} 93 C ${(23 + slvSway * 0.5).toFixed(1)} 88, 15 68, 10 44 Z`);
        g.fillStyle = '#EAA056'; g.fill(rSleeveFront);
        g.save(); g.clip(rSleeveFront);
        g.fillStyle = '#BC723A';
        g.fill(new Path2D(`M 10 38 C 21 54, 28 74, ${(38 + slvSway * 0.8).toFixed(1)} 95 L 8 95 Z`));
        g.restore();
        g.strokeStyle = INK; g.lineWidth = 0.84; g.stroke(rSleeveFront);

        // 绯红铺展长裙、朱砂丹红诃子胸襦、古金织锦抹胸边与深绛紫束腰蝴蝶垂结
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

        // 晚霞暖象牙白中衣交领、珊瑚胭脂外领缘与夕阳橘金受光杏黄左肩宽袖大衫
        const innerCollar = new Path2D('M -13.5 -7.5 L 16 22 L 21.8 18 L -6.2 -12.5 Z');
        g.fillStyle = '#F2D6B8'; g.fill(innerCollar); g.stroke(innerCollar);
        const pinkCollar = new Path2D('M -19.5 -3.5 L 12 29 L 17.8 23 L -12.8 -8.5 Z');
        g.fillStyle = '#D86E68'; g.fill(pinkCollar); g.stroke(pinkCollar);

        const lRobe = new Path2D(`M -22 -3 C -40 8, -50 32, -56 62 C -62 86, ${(-72 + pw1 * 0.4).toFixed(1)} 108, ${(-80 + pw2 * 0.45).toFixed(1)} 128 L 28 128 C 22 104, 12 86, 2 74 C -2 54, 4 36, 12 28 Z`);
        g.fillStyle = '#BC723C'; g.fill(lRobe);
        g.save(); g.clip(lRobe);
        // 左肩与外袖受木窗斜阳照亮的暖橘金高光面（精准复刻原画 214 衣肩斜阳光影）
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

        // 环绕左臂弯迎风飘卷的藕粉色丝绸大披帛 + 完整保留膝上微垂左手解剖结构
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

        // 修长秀雅天鹅颈、锁骨柔影与上美影古典云鬓丹凤眼绝世仕女（黄金头身比 + 温婉弯柳叶眉 + 清亮微垂丹凤明眸 + 留白高鼻梁）
        g.fillStyle = '#EA9477'; poly(g, [[-9.2, -20], [3.0, -17], [9.8, 15], [-6.8, -2]]); g.fill();
        g.fillStyle = '#C66C5A'; poly(g, [[-9.2, -20], [1.8, -12.5], [-0.8, 3.5], [-7.6, -3.5]]); g.fill();
        g.strokeStyle = 'rgba(154,68,54,0.52)'; g.lineWidth = 0.52;
        g.beginPath(); g.moveTo(1.2, 2.5); g.quadraticCurveTo(4.2, 9.5, 8.2, 15.5); g.stroke();
        g.strokeStyle = INK; g.lineWidth = 0.76;
        g.beginPath(); g.moveTo(-8.5, -15.5); g.lineTo(-6.4, -2); g.moveTo(2.8, -14.5); g.lineTo(9.4, 14); g.stroke();

        g.save(); g.translate(-1.0, -25.4); g.scale(1.22, 1.22); g.rotate(headTilt + 0.025);
        // 圆润挺拔乌黑大高髻与珊瑚红束发丝带
        g.fillStyle = '#0D0609'; g.fill(LADY_BUN); g.strokeStyle = INK; g.lineWidth = 0.78; g.stroke(LADY_BUN);
        g.fillStyle = '#DC7076'; g.fill(LADY_BAND);
        g.strokeStyle = '#A64650'; g.lineWidth = 0.58;
        g.beginPath(); g.moveTo(-23.5, -29); g.quadraticCurveTo(-10, -40.5, 7.5, -35); g.stroke();
        g.strokeStyle = INK; g.lineWidth = 0.72; g.stroke(LADY_BAND);

        // 沐浴在夕阳橘粉柔光中的鹅蛋尖下巴美人脸 + 左颊下颌柔和月牙玫瑰暖棕阴影
        const faceG = g.createLinearGradient(20, -18, -5, 10);
        faceG.addColorStop(0, '#F5A383'); faceG.addColorStop(0.58, '#EC9375'); faceG.addColorStop(1, '#DC8268');
        g.fillStyle = faceG; g.fill(LADY_FACE);
        g.save(); g.clip(LADY_FACE);
        g.fillStyle = 'rgba(196,104,86,0.82)'; g.fill(LADY_ROSE_SHD);
        softGlow(g, 11.4, -3.5, 9.5, [238, 96, 82], 0.44);
        softGlow(g, 15.5, -16.8, 8.8, [255, 194, 150], 0.30);
        g.restore();
        g.strokeStyle = INK; g.lineWidth = 0.74; g.stroke(LADY_CHIN_LINE);

        // 修长舒展古典斜飞柳叶眉（眉头柔起，眉峰优雅微扬斜飞入鬓）
        inkStroke(g, [[11.2, -13.8], [6.2, -16.3], [0.4, -17.6], [-4.6, -17.2]], 0.30, 0.82, 0.14, '#1B0809');
        inkStroke(g, [[17.0, -14.0], [19.2, -15.2], [20.7, -14.4]], 0.24, 0.54, 0.14, 'rgba(32,10,12,0.82)');

        // 低眉垂眸凝视指尖红枫的狭长东方丹凤眼（柔美半垂厚实黑睫 + 潇洒上挑飞凤尾 + 温润乌黑深瞳）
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

        // 远侧右眼：顺右眼窝透视露出微垂浓黑上睫与深邃右瞳
        if (blink > 0.28) {
          g.fillStyle = '#160506';
          g.beginPath(); g.ellipse(19.0, -8.7, 1.35, 1.15, -0.1, 0, TAU); g.fill();
        }
        inkStroke(g, [[16.8, -8.5], [19.0, -9.5 + lidDrop * 0.4], [21.4, -9.5]], 0.22, 0.96, 0.16, '#100304');

        // 留白高鼻梁 + 精巧秀挺小琼鼻尖与珊瑚微影
        g.fillStyle = 'rgba(178,78,62,0.54)';
        poly(g, [[16.2, -1.6], [18.7, -2.1], [17.2, -0.4]]); g.fill();
        g.strokeStyle = '#7A3228'; g.lineWidth = 0.52;
        g.beginPath(); g.moveTo(18.2, -3.1); g.quadraticCurveTo(19.1, -1.8, 18.1, -1.1); g.quadraticCurveTo(17.2, -0.8, 16.3, -1.3); g.stroke();

        // 黄金人中下巴比例：小巧饱满、双峰分明的古典点绛朱砂樱唇
        g.fillStyle = '#A41D1F';
        g.beginPath(); g.moveTo(11.6, 5.1); g.quadraticCurveTo(13.3, 3.8, 14.3, 4.6); g.quadraticCurveTo(15.3, 3.8, 16.5, 5.1); g.quadraticCurveTo(14.1, 5.8, 11.6, 5.1); g.fill();
        g.fillStyle = '#DE362C';
        g.beginPath(); g.moveTo(12.1, 5.3); g.quadraticCurveTo(14.2, 8.0, 16.1, 5.3); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,224,208,0.72)'; g.beginPath(); g.ellipse(14.2, 6.2, 0.82, 0.35, 0, 0, TAU); g.fill();

        // 如墨丝滑的偏分蓬松松软双云鬓、左耳廓与轻晃水滴白珍珠金耳坠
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

        // 左侧斜插重瓣金秋菊步摇发簪与双串钟摆金珠流苏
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

        g.restore(); // end head
        g.restore(); // end lady

        // 5. 左侧近景 ±8.2px 视差：晚霞琥珀窗纸（映出斜阳光带与朦胧枫枝树影）、回纹小方几、晚霞暖釉梅瓶与青铜博山香炉
        const fgX = camX * 8.2, fgY = camY * 1.8;
        const fgRoom = sprite('ss07_fg_room_v7', 164, CH + 20, rg => {
          rg.translate(22, 10);
          const pg = rg.createLinearGradient(0, 0, 96, 142);
          pg.addColorStop(0, '#78382A'); pg.addColorStop(0.5, '#A65238'); pg.addColorStop(1, '#682E22');
          rg.fillStyle = pg; rg.fillRect(-22, -10, 118, 152);
          // 窗纸上的夕阳斜射暖橘金光带与窗外朦胧枫枝剪影（复刻原画 214 左窗格朦胧树影）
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

          // 左下中式回纹雕花小方几
          rg.fillStyle = '#883F2B'; poly(rg, [[-22, 166], [116, 166], [122, 172], [-22, 172]]); rg.fill();
          rg.fillStyle = '#3A1813'; rg.fillRect(-22, 172, 144, 8);
          rg.fillStyle = '#230D0B'; rg.fillRect(-22, 180, 136, 34);
          rg.fillStyle = '#5E291E'; rg.fillRect(96, 180, 12, 34);
          rg.strokeStyle = '#5C281E'; rg.lineWidth = 2.4;
          rg.strokeRect(4, 186, 82, 14);
          rg.strokeStyle = INK; rg.lineWidth = 1.05;
          rg.beginPath(); rg.moveTo(-22, 166); rg.lineTo(116, 166); rg.lineTo(122, 172); rg.lineTo(-22, 172); rg.stroke();

          // 晚霞暖杏藕荷釉色红枫纹梅瓶（融入夕阳紫红环境色温，告别刺眼冷白）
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

          // 受斜阳映亮古铜金边的镂空博山香炉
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

        // 梅瓶中随穿堂秋风微颤的写实透光红枫插枝（纤细曲折枝条 + 多姿态红枫叶）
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

        // 博山炉顶升起的柔润暖粉白袅袅篆烟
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

        // 6. 穿过木格窗横洒入室的暖橘绯红丁达尔斜阳光束呼吸（动态扫掠光影强化 quadDiff）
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

        // 7. 右上伸入画面的沧桑曲折古枫主干与疏密错落、无粗黑死框的多层次夕阳透光写实红枫叶簇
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
            // 参照原画 214 右上角：有沧桑树节转折与夕阳暖赤褐底反光边的古枫粗主干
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
              // 古枫树干下缘受夕阳与湖光映照的赤铜树皮高光边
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

        // 8. 5 片近景透光大红枫在右侧前景 3D 翻飞掠过（与后景 13 片共 18 片落枫，绝不遮挡仕女面部）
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
  // @element 08
  // 08 青蓝工笔夜色：GLSL 宋代古绢檀香雾青冷月、穿月流云与碎金月波 + 宋式海棠雕花石桥凭栏回眸仕女（三白法游丝描、双环云髻金步摇、262px 三维翻折蝉翼流云素纱）+ 歇山重檐楼阁烟树与分染荷塘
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

    // 全画幅宋元古绢设色统御后处理着色器（双层古绢经纬丝织肌理 + 矿物颜料微渗染柔化硬边 + 焦点五官保护 + 檀香雾青色调映射与绢本暖晕）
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
    // 远近双层 26 缕修长古柳垂丝（考虑向左风摆偏移后，在 x=180..250 彻底留出满月天窗，任何相位均不遮月！）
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

    // 宋式青白石多层仰覆莲瓣精雕望柱（温润藕檀青砂岩斑驳肌理）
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
      // 柱身海棠竖凹框线
      g.strokeStyle = 'rgba(82,84,90,0.40)'; g.lineWidth = 0.48;
      g.strokeRect(-3.6, 3.6, 7.2, h0 - 7.2);
      g.strokeStyle = 'rgba(218,212,208,0.35)';
      g.beginPath(); g.moveTo(-3.6, 3.6); g.lineTo(-3.6, h0 - 3.6); g.stroke();
      // 束腰须弥仰覆莲座
      g.fillStyle = '#969497'; g.strokeStyle = 'rgba(80,82,88,0.72)'; g.lineWidth = 0.52;
      poly(g, [[-7.2, 0.4], [7.2, 0.4], [5.8, -2.0], [-5.8, -2.0]]); g.fill(); g.stroke();
      g.fillStyle = '#868589'; g.fillRect(-5.0, -3.8, 10.0, 1.8); g.strokeRect(-5.0, -3.8, 10.0, 1.8);
      poly(g, [[-6.5, -3.8], [6.5, -3.8], [5.5, -5.6], [-5.5, -5.6]]);
      g.fillStyle = '#ABA6A5'; g.fill(); g.stroke();
      // 瓣瓣分明的宋式多层宝珠莲花望柱头
      const hg = g.createRadialGradient(-2.2, -12.5, 1.2, 0, -11.5, 10.0);
      hg.addColorStop(0, warm ? '#D8CCC4' : '#CBC5C1');
      hg.addColorStop(0.56, '#A39F9F');
      hg.addColorStop(1, '#797C82');
      g.fillStyle = hg;
      g.beginPath(); g.moveTo(-5.5, -5.6);
      g.bezierCurveTo(-9.0, -9.8, -7.2, -16.2, 0, -19.6);
      g.bezierCurveTo(7.2, -16.2, 9.0, -9.8, 5.5, -5.6); g.closePath(); g.fill(); g.stroke();
      // 立体浮雕五莲瓣棱线（明暗双线浮雕）
      for (const ox of [-3.2, -1.3, 1.3, 3.2]) {
        g.strokeStyle = 'rgba(76,78,84,0.48)'; g.lineWidth = 0.46;
        g.beginPath(); g.moveTo(ox * 0.72, -5.7); g.quadraticCurveTo(ox * 1.48, -12.2, 0, -18.8); g.stroke();
        g.strokeStyle = 'rgba(226,220,214,0.34)'; g.lineWidth = 0.36;
        g.beginPath(); g.moveTo(ox * 0.72 - 0.35, -5.9); g.quadraticCurveTo(ox * 1.48 - 0.35, -12.2, -0.2, -18.6); g.stroke();
      }
      g.restore();
    }
    // 宋代院体工笔多层分染粉荷（胡粉瓣根退晕至胭脂藕粉瓣尖 + 鹅黄莲蓬金蕊）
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
        // 瓣脉极细淡胭脂丝纹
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

    // 工笔三矾九染卷边荷叶（墨竹青叶面分染 + 自然波浪翻卷淡豆青叶背 + 娟丝放射叶脉）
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
      // 娟丝放射细叶脉与叶脐淡青眼
      g.strokeStyle = 'rgba(138,166,152,0.16)'; g.lineWidth = 0.36;
      for (let k0 = 0; k0 < 14; k0++) {
        const a = (k0 / 14) * TAU + seed * 0.2;
        g.beginPath(); g.moveTo(cx, cy + 0.8);
        g.quadraticCurveTo(cx + Math.cos(a + 0.08) * rx * 0.45, cy + Math.sin(a + 0.08) * ry * 0.45, cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88);
        g.stroke();
      }
      g.fillStyle = 'rgba(146,172,156,0.38)'; g.beginPath(); g.ellipse(cx, cy + 0.8, 1.8, 1.0, 0, 0, TAU); g.fill();
      // 两段自然波浪翻卷的灰豆青叶背（形成原画工笔荷叶正背冷暖深浅对比）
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

    // 宋式歇山重檐水榭楼阁（飞翘翼角、鸱吻正脊、细密花青瓦垄与朦胧暖杏木格亮窗）
    function drawSongPavilion(g, px, py, pw, sc, hasWing = false) {
      g.save(); g.translate(px, py); g.scale(sc, sc);
      softGlow(g, 0, 6, pw * 0.82, [242, 192, 144], 0.30);
      // 右侧延伸低矮连廊（复刻原画 215 左主殿右侧庑廊）
      if (hasWing) {
        g.fillStyle = '#9D938D'; g.fillRect(pw * 0.40, 5.5, pw * 0.56, 8.5);
        for (let wx = pw * 0.45; wx < pw * 0.90; wx += 5.5) {
          g.fillStyle = 'rgba(238,196,154,0.52)'; g.fillRect(wx, 7.2, 3.2, 4.8);
        }
        g.fillStyle = '#3B4A56';
        poly(g, [[pw * 0.36, 5.8], [pw * 0.44, 1.8], [pw * 0.94, 1.8], [pw * 1.04, 5.8]]); g.fill();
      }
      // 下层殿身木格长窗与白石廊柱
      g.fillStyle = '#A89D94'; g.fillRect(-pw * 0.44, 1.5, pw * 0.88, 13.5);
      for (let wx = -pw * 0.38; wx <= pw * 0.32; wx += 6.2) {
        softGlow(g, wx + 2.1, 8.2, 5.0, [248, 204, 152], 0.48);
        g.fillStyle = 'rgba(246,208,162,0.76)'; g.fillRect(wx, 3.8, 4.2, 8.4);
        // 细密宋式直棂窗格线
        g.strokeStyle = 'rgba(92,78,74,0.48)'; g.lineWidth = 0.35;
        g.strokeRect(wx, 3.8, 4.2, 8.4);
        g.beginPath(); g.moveTo(wx + 2.1, 3.8); g.lineTo(wx + 2.1, 12.2);
        g.moveTo(wx, 7.6); g.lineTo(wx + 4.2, 7.6); g.stroke();
      }
      // 下层飞翘屋檐（温润雾花青黛瓦，绝不用死黑）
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
        // 细密瓦垄线与檐口瓦当浅辉
        g.strokeStyle = 'rgba(138,156,168,0.22)'; g.lineWidth = 0.35;
        for (let u0 = -0.86; u0 <= 0.86; u0 += 0.14) {
          g.beginPath(); g.moveTo(u0 * wTop, yBase - hEave + 0.5); g.lineTo(u0 * wBot * 0.94, yBase + 0.8); g.stroke();
        }
      };
      drawEave(1.6, pw * 0.45, pw * 0.70, 6.2, 2.4);
      // 二层平坐暗窗与斗拱挑檐层
      g.fillStyle = '#535B63'; g.fillRect(-pw * 0.34, -7.8, pw * 0.68, 3.6);
      for (let wx = -pw * 0.28; wx <= pw * 0.24; wx += 5.4) {
        g.fillStyle = 'rgba(242,202,158,0.58)'; g.fillRect(wx, -7.2, 3.2, 2.4);
      }
      // 上层歇山重檐与两端高耸鸱吻
      drawEave(-7.4, pw * 0.22, pw * 0.50, 7.2, 2.6);
      g.strokeStyle = '#5A6B78'; g.lineWidth = 0.75;
      g.beginPath(); g.moveTo(-pw * 0.23, -14.6); g.lineTo(pw * 0.23, -14.6); g.stroke();
      g.fillStyle = '#435360';
      poly(g, [[-pw * 0.23, -14.4], [-pw * 0.26, -16.8], [-pw * 0.20, -15.2]]); g.fill();
      poly(g, [[pw * 0.23, -14.4], [pw * 0.26, -16.8], [pw * 0.20, -15.2]]); g.fill();
      g.restore();
    }

    // 宋画院体 3/4 低头微俯鹅蛋秀脸解剖（完整柔润左远颊弧线，五官全在脸廓内，绝不戳破左轮廓！）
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

        // 1. 预烘焙 3x 超清宋式歇山重檐楼阁、半掩氤氲烟树、自然错落烟粉夜樱、暗檀雕花古水亭与左上苍劲斜裂老柳主干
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
          // 对照原画 215 自然疏密错落的低饱和烟藕粉夜樱树（仅左岸伞冠樱与右中岸山脚繁樱，告别排排坐）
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

          // 右侧桥后墨青荷树丛与远侧桥栏双莲花望柱
          for (let i = 0; i < 20; i++) {
            const hx = 432 + (i % 6) * 18.5, hy = 78 + Math.floor(i / 6) * 11.5;
            gouache(g, hx, hy, 14.5, 8.8, 0.18, i % 2 ? '#344942' : '#435A51', i + 220, 0.20);
          }
          drawLotusPost(g, 486, 108, 28, 0.86, 1);
          drawLotusPost(g, 518, 103, 26, 0.80, 1);

          // 右上飞檐翘角宋式古水亭与沉静暗紫檀镂空冰裂挂落（低压暗调衬托暖杏大纱灯）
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

          // 左上苍劲斜裂老柳主干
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

        // 2. 远近双白鹭大跨度掠水滑翔（秀气灵动，融于古绢夜色）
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

        // 3. 右上古亭饱满温润的长圆暖杏折枝竹梅纹大绢纱宫灯（对齐原画 215 宫灯大小与位置）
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

        // 4. 仕女桥栏内侧高挑修长衣裙、宋锦淡缃杏短衫与敞口垂入石栏后的瀑布广袖（底摆被石桥栏板自然掩映，彻底消灭悬空椭圆袖兜！）
        const hemW = Math.sin(ph - 0.8) * 12.0 + Math.sin(ph * 2 - 1.2) * 4.2;
        const slvSw = Math.sin(ph - 0.5) * 7.2 + Math.sin(ph * 2 - 0.9) * 2.4;
        {
          // 远侧左袖向望柱伸展
          const farSlvG = st.createLinearGradient(lx0 + 4, ly0 - 9, lx0 + 42, ly0 + 30);
          farSlvG.addColorStop(0, '#E8CEB4'); farSlvG.addColorStop(1, '#CFC9C4');
          st.fillStyle = farSlvG; st.strokeStyle = 'rgba(124,116,114,0.52)'; st.lineWidth = 0.42;
          const farSlv = new Path2D(`M ${lx0 + 4} ${ly0 - 9} C ${lx0 + 18} ${ly0 - 4}, ${lx0 + 30} ${ly0 + 3}, ${lx0 + 42} ${ly0 + 11} L ${lx0 + 38} ${ly0 + 34} C ${lx0 + 25} ${ly0 + 35}, ${lx0 + 14} ${ly0 + 23}, ${lx0 + 2} ${ly0 + 8} Z`);
          st.fill(farSlv); st.stroke(farSlv);

          // 宽阔优雅倾泻而下的檀香象牙白齐胸曳地长裙（从腰胸斜曳至左下 x≈228，底缘隐入石栏后方）
          const skG = st.createLinearGradient(lx0 + 12, ly0 + 6, lx0 - 138, ly0 + 124);
          skG.addColorStop(0, '#EFE2D3'); skG.addColorStop(0.45, '#E2D7CE'); skG.addColorStop(1, '#ADAFC0');
          const skirtP = new Path2D(`M ${lx0 - 11.5} ${ly0 + 6} C ${lx0 - 20} ${ly0 + 38}, ${lx0 - 66} ${ly0 + 78 + hemW * 0.42}, ${lx0 - 152} ${ly0 + 122 + hemW * 0.72} L ${lx0 + 24} ${ly0 + 126} C ${lx0 + 22} ${ly0 + 84}, ${lx0 + 19} ${ly0 + 42}, ${lx0 + 14.5} ${ly0 + 6} Z`);
          st.fillStyle = skG; st.fill(skirtP);
          st.save(); st.clip(skirtP);
          // 立体绢本明暗衣褶分染带与豆青色内裙门垂带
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

          // 上身淡缃杏宋锦绣花短衫 + 素白交领抹胸 + 灰豆青齐胸瑞草束带
          const topG = st.createLinearGradient(lx0 - 13, ly0 - 16, lx0 + 16, ly0 + 14);
          topG.addColorStop(0, '#E9CFB3'); topG.addColorStop(1, '#D7BA9C');
          const bodice = new Path2D(`M ${lx0 - 11} ${ly0 - 11} C ${lx0 - 4} ${ly0 - 18.5}, ${lx0 + 8} ${ly0 - 17.5}, ${lx0 + 14.5} ${ly0 - 8} L ${lx0 + 15.5} ${ly0 + 11} L ${lx0 - 12} ${ly0 + 10} Z`);
          st.fillStyle = topG; st.strokeStyle = 'rgba(130,116,108,0.52)'; st.lineWidth = 0.42; st.fill(bodice); st.stroke(bodice);
          st.fillStyle = '#F3ECE4';
          poly(st, [[lx0 - 6.5, ly0 - 16.5], [lx0 + 3.5, ly0 - 17.8], [lx0 - 2.2, ly0 + 2.5], [lx0 - 9.8, ly0 + 0.5]]); st.fill(); st.stroke();
          st.fillStyle = '#A7B5AE'; st.fillRect(lx0 - 11.8, ly0 + 1.5, 24.5, 5.8); st.strokeRect(lx0 - 11.8, ly0 + 1.5, 24.5, 5.8);

          // 近侧瀑布大广袖（自肩头斜伸向望柱顶，宽大袖袂一直自然流泻垂入石桥栏板后方，与原画 215 完全一致！）
          const slvG = st.createLinearGradient(lx0 - 4, ly0 - 10, lx0 + 32, ly0 + 76);
          slvG.addColorStop(0, '#EAD0B4'); slvG.addColorStop(0.32, '#EAE0D5'); slvG.addColorStop(1, '#BFB8B6');
          const nearSlv = new Path2D(`M ${lx0 - 1} ${ly0 - 10.5} C ${lx0 + 13} ${ly0 - 5}, ${lx0 + 26} ${ly0 + 3}, ${lx0 + 37} ${ly0 + 11} L ${lx0 + 33 + slvSw * 0.35} ${ly0 + 72} L ${lx0 - 8 + slvSw * 0.65} ${ly0 + 82} C ${lx0 - 10 + slvSw * 0.3} ${ly0 + 46}, ${lx0 - 8} ${ly0 + 10}, ${lx0 - 1} ${ly0 - 10.5} Z`);
          st.fillStyle = slvG; st.fill(nearSlv);
          // 肩臂处温润淡缃杏披肩过渡与宋锦暗花纹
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

        // 5. 预烘焙 3x 超清宋式双层海棠如意开光浮雕石拱桥（修长低缓斜升，完整展露仕女高挑修长曳地长裙！）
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

        // 5.5 真实 180° 空间翻转折叠的 282px 三维蝉翼流云素纱巨浪（上下缘真实交叉翻面，折叠节点凝聚胡粉柔光棱，腹面清透如烟！）
        {
          const capeG = st.createLinearGradient(lx0 + 18, ly0 - 14, lx0 - 18, ly0 + 48);
          capeG.addColorStop(0, 'rgba(238,240,244,0.28)');
          capeG.addColorStop(0.55, 'rgba(228,234,240,0.18)');
          capeG.addColorStop(1, 'rgba(218,228,236,0)');
          st.fillStyle = capeG;
          poly(st, [[lx0 + 6, ly0 - 18], [lx0 + 22, ly0 + 4], [lx0 + 16, ly0 + 44], [lx0 - 16, ly0 + 36], [lx0 - 12, ly0 - 10]]); st.fill();

          const shawls = [
            // [ax, ay, spanX, dropY, sWaveAmp, travelAmp, wid, alpha, off]
            [lx0 - 3, ly0 - 15, 282, 64, 23, 38.0, 34, 0.23, 0.0],
            [lx0 + 2, ly0 - 2,  260, 74, 19, 34.0, 31, 0.21, 1.48],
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
              // 带符号余弦扭转角：令丝绸上下缘在空中真实交叉翻面（180° 三维丝带翻转！）
              const twist = Math.cos(q * 5.6 - ph + off * 1.2);
              const envW = wid * (0.10 + 0.90 * Math.sin(q * Math.PI * 0.88));
              const dy = envW * 0.5 * twist, dx = envW * 0.14 * (1 - Math.abs(twist));
              E1.push([cx - dx, cy - dy, Math.abs(twist), q]);
              E2.push([cx + dx + 3.5 * q, cy + dy + 2.2 * Math.sin(q * 5 - ph), Math.abs(twist), q]);
            }
            for (let i = 0; i < 48; i++) {
              const a0 = E1[i], a1 = E1[i + 1], b1 = E2[i + 1], b0 = E2[i];
              const q = a0[3], fade = (1 - Math.pow(q, 2.4));
              // 翻转折叠收窄处双层丝纱聚光微浓，正面舒展处清透如烟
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

        // 6. 1.32x 原画级高挑比例仕女真正逆时针低头微俯 (-0.15 rad) 3/4 鹅蛋容颜、抱面云鬓双环高髻与搭柱双柔荑
        {
          // Canvas 2D 中脸朝左 (-x) 时，逆时针负角 (-0.15 rad) 使下巴温柔向下收、视线俯瞰左下荷塘！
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

          // 紧凑优雅的双环高云髻与中分蓬松抱面蝉鬓（额前自然中分微蓬露出秀额，云髻带环孔透气感与散逸细发丝）
          st.fillStyle = '#1B1F26';
          st.fill(new Path2D('M -7.4 -19.2 C -12.0 -18.0, -13.5 -13.2, -11.1 -8.6 C -10.5 -12.5, -9.2 -15.4, -7.2 -16.6 C -4.2 -14.2, -0.4 -10.4, 2.3 -6.2 C 1.1 -2.4, 1.6 0.8, 3.7 2.2 C 8.0 -1.2, 11.2 -7.8, 10.2 -15.0 C 8.6 -21.8, -1.0 -22.8, -7.4 -19.2 Z'));
          st.fill(new Path2D('M -0.2 -19.0 C -0.8 -28.4, 7.5 -33.0, 13.6 -27.2 C 20.6 -29.2, 25.8 -21.8, 20.4 -14.5 C 16.0 -9.5, 7.0 -10.2, 2.4 -14.2 Z'));
          // 双环云髻环心微深立体阴影与柔和发束丝缕光泽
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
          // 鬓旁与云髻外缘极细柔顺散逸发丝（消除块状剪影边缘）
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
          // 步摇严格顺应物理重力垂直悬垂并随风轻晃（精确正切补偿局部旋转角 headTilt）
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

          // 轻搭在 (418, 99.5) 主莲花石望柱头上的双柔荑玉手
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
        // 7. 左下与桥前高低错落大视差摇曳工笔卷边分染荷盖、盛放粉荷与含苞莲蕾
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

        // 14 片乘着月夜湖风从右向左翩然飘舞的淡藕粉夜樱花瓣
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

        // 26 点自荷丛袅袅升腾飞舞的温润暖金流萤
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

        // 8. 顶部与左上 26 缕远近双层迎风飘拂的轻盈古柳细丝与狭长尖柳叶（摆幅 26~42px 行波）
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
  // @element 09
  // 09 逆光笔触绘本：GLSL 幽林丁达尔晨光束 + 全画幅 Kuwahara 厚涂水粉与浅景深散景统御 + 无黑边体积光影丸子头汉服小女孩递出花苞灯（0.00px 贯穿花茎）与长毛流花冠雪白巨鹿呼吸金雾互动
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

    // 全画幅绘本厚涂水粉 Kuwahara 统御 + 多焦点五官/花茎保护 + 左右下角前景真实镜头光学散景 DoF + 花苞灯暖金辉光着色器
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

    // 立体透光奶油五瓣白花（带青灰花瓣背影、温暖橘黄花心与奶油亮蕊）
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
    // 治愈系幼态饱满圆润苹果肌儿童侧颜解剖（饱满圆凸娃娃额、柔和微凹山根、短巧微翘圆鼻珠、微翘甜唇与肉嘟嘟圆下巴）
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
    // 顺着圆润额顶向耳上柔美弯拢的蓬松发冠（100% 干净露出饱满娃娃额与整张苹果肌小脸，绝无刺进脸颊的黑发尖！）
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
      // ★ 红线锁定：正向刚体运动学（Forward Kinematics）确保指尖世界握点 (gripX, gripY) 与花茎/花苞灯 0.00px 严丝合缝零断线！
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

      // 实时追踪焦点世界坐标供 IMPASTO_POST_FRAG focusMask 精准保护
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

        // 1. 预烘焙 3x 超清幽林交错古枝、苍劲左古树、立体覆苔溪石、盘曲裂纹针叶绒苔老树根桥与右岸双伞菌金绿苔坡
        const stage = bake('ss09_stage_v11', g => {
          // 远中景幽林交错斜伸古树虬枝与悬垂发光细藤（补齐原画 216 森林纵深枝干层次）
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
          // 高处悬垂的幽林微光藤丝与细叶
          for (const [vx, vh, s] of [[76, 56, 1], [116, 44, 2], [204, 48, 3], [332, 62, 4]]) {
            g.strokeStyle = 'rgba(84,158,142,0.46)'; g.lineWidth = 0.7;
            g.beginPath(); g.moveTo(vx, 0); g.quadraticCurveTo(vx + (s % 2 ? 4 : -4), vh * 0.5, vx + (s % 2 ? 2 : -2), vh); g.stroke();
            for (let l = 8; l < vh; l += 8) {
              gouache(g, vx + (l % 16 === 0 ? 2.2 : -2.2), l, 2.5, 1.2, l * 0.3, l > vh * 0.6 ? 'rgba(192,232,126,0.62)' : 'rgba(72,146,124,0.56)', s * 30 + l, 0.16);
            }
          }

          // 左侧近景苍劲古树干（厚重裂纹树皮 + 右侧逆光翡翠金绿青苔边）
          g.fillStyle = '#0B2B3A';
          poly(g, dense([[0, 0], [56, 0], [43, 76], [48, 152], [32, 192], [0, 192]], 4)); g.fill();
          bristle(g, [[16, 8], [14, 86], [18, 168]], 16, '#184A5E', 0.45, 11, 7);
          bristle(g, [[34, 4], [30, 80], [36, 158]], 12, '#2B6E82', 0.52, 11, 11);
          bristle(g, [[43, 8], [39, 78], [44, 148]], 5.5, '#9ED89E', 0.52, 8, 19);
          bristle(g, [[45, 14], [41, 72], [45, 128]], 2.6, '#E8F296', 0.56, 5, 23);

          // 溪中真实立体块面覆苔岩石（深青灰立体石体 + 绒毛苔顶 + 溪水碎银波纹线，彻底告别假荷叶感！）
          for (const [rx, ry, rw, rh, s] of [[228, 198, 25, 11.5, 1], [282, 191, 21, 9.8, 2], [378, 187, 19, 8.6, 3], [434, 199, 36, 12.8, 4]]) {
            const rockPts = dense([
              [rx - rw, ry + rh * 0.45], [rx - rw * 0.78, ry - rh * 0.42], [rx - rw * 0.15, ry - rh * 0.88],
              [rx + rw * 0.52, ry - rh * 0.66], [rx + rw * 0.96, ry + rh * 0.35], [rx + rw * 0.4, ry + rh * 0.62], [rx - rw * 0.5, ry + rh * 0.62]
            ], 4);
            const rkG = g.createLinearGradient(rx, ry - rh, rx + rw * 0.4, ry + rh);
            rkG.addColorStop(0, '#4E6B6E'); rkG.addColorStop(0.5, '#294854'); rkG.addColorStop(1, '#18323E');
            g.fillStyle = rkG; poly(g, rockPts); g.fill();
            // 岩石顶部细碎绵密绒毛青苔冠
            bristle(g, [[rx - rw * 0.65, ry - rh * 0.32], [rx - rw * 0.1, ry - rh * 0.76], [rx + rw * 0.55, ry - rh * 0.48]], rh * 0.52, '#588E44', 0.78, 9, s * 13);
            bristle(g, [[rx - rw * 0.48, ry - rh * 0.52], [rx + rw * 0.05, ry - rh * 0.84], [rx + rw * 0.42, ry - rh * 0.62]], rh * 0.28, '#CBE264', 0.82, 7, s * 17);
            // 石脚拍岸清亮溪水白沫弧
            g.strokeStyle = 'rgba(226,250,248,0.58)'; g.lineWidth = 0.85;
            g.beginPath(); g.moveTo(rx - rw * 0.94, ry + rh * 0.48);
            g.quadraticCurveTo(rx - rw * 0.2, ry + rh * 0.74, rx + rw * 0.92, ry + rh * 0.45); g.stroke();
          }

          // 右岸天鹅绒金绿厚青苔圆丘（细密针叶草绒交织，彻底消除孤立大绿斑点！）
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

          // 右侧两朵半透明透光暖杏大伞菌（带橘褐菌褶暖影与奶油透光菌顶）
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

          // 粗壮沧桑盘曲裂纹老树根拱桥（加厚老树干立体扭曲棱面、暖灰褐受光老树皮、右端分叉扎溪粗根与厚实天鹅绒金绿青苔毯！）
          const arch = dense([
            [38, 182], [124, 142], [228, 135], [316, 149], [396, 178],
            [374, 191], [312, 172], [254, 166], [202, 163], [134, 176], [52, 201]
          ], 6);
          g.fillStyle = '#1E3537'; poly(g, arch); g.fill();
          // 分叉扎入溪水与桥腹的老树根枝桠与树节（复刻原画 216 苍劲粗根结构）
          g.fillStyle = '#2A403F';
          poly(g, dense([[284, 164], [332, 172], [372, 189], [352, 193], [314, 177]], 4)); g.fill();
          poly(g, dense([[176, 163], [146, 176], [122, 188], [138, 172]], 4)); g.fill();
          poly(g, [[232, 161], [262, 169], [252, 173], [222, 164]]); g.fill();
          // 受花灯与天光映照的暖灰褐立体树皮棱块与深青沟壑裂纹
          bristle(g, [[58, 186], [146, 158], [234, 149], [326, 163], [386, 183]], 19, '#5C6658', 0.68, 17, 41);
          bristle(g, [[184, 150], [244, 148], [304, 158], [356, 174]], 11, '#8C8266', 0.56, 11, 53);
          bristle(g, [[78, 180], [168, 158], [254, 157], [348, 177]], 11, '#132629', 0.72, 14, 49);
          bristle(g, [[120, 171], [208, 160], [288, 166]], 6.5, '#3D4E4A', 0.60, 9, 57);
          // 桥腹垂挂的幽林细青苔须
          g.strokeStyle = 'rgba(54,108,78,0.62)'; g.lineWidth = 0.8;
          for (let i = 0; i < 20; i++) {
            const q = 0.18 + (i / 20) * 0.62, bx = mix(52, 370, q), by = 190 - Math.sin(q * Math.PI) * 28;
            g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (i % 2 ? 1.2 : -1.2), by + 4 + rnd(i, 11) * 6); g.stroke();
          }
          // 桥脊厚实起伏的三层绵密针叶天鹅绒青苔层（花苞灯下方 x≈195..295 流金发亮！）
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
        // 2. 溪面扩散金色涟漪环 + 桥脊溪畔摇曳逆光小白花簇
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

        // 3. 桥左毛茸茸冷暖体积光影花环小白兔（森林冰青背影 + 花灯暖金胸颊受光面 + 边缘璀璨发光金绒毛，零黑框线！）
        {
          const rx = 89, ry = 152.5 + Math.sin(ph * 2 + 0.5) * 0.9;
          const rHeadTilt = -0.11 - reach * 0.13 + Math.sin(ph * 2) * 0.04;
          const earSw1 = Math.sin(ph * 2 + 0.3) * 0.22 + reach * 0.10;
          const earSw2 = Math.sin(ph * 2 - 0.6) * 0.26 + reach * 0.08;
          st.save(); st.translate(rx, ry); st.scale(1.15, 1.15);
          softGlow(st, 5, -14, 26, [255, 224, 136], 0.36);
          gouache(st, -15.5, -4.5, 4.6, 4.3, 0, '#D4E4EC', 11, 0.22);
          gouache(st, -14.8, -5.0, 3.6, 3.4, 0, '#FAF8F0', 12, 0.20);
          // 蹲坐圆润兔身：左背冷青蓝森林环境影 -> 中调象牙白 -> 右胸暖杏金受光渐变
          const rg = st.createLinearGradient(-15, -2, 14, -22);
          rg.addColorStop(0, '#8FB2C4'); rg.addColorStop(0.46, '#DCE8EE'); rg.addColorStop(0.80, '#FAF6EA'); rg.addColorStop(1, '#FFF3CC');
          st.fillStyle = rg;
          st.beginPath(); st.moveTo(-13, 0.5);
          st.bezierCurveTo(-16.8, -8, -11.6, -19.8, -2.5, -21.6);
          st.bezierCurveTo(4.6, -23, 9.6, -19, 10.6, -11.5);
          st.bezierCurveTo(13.2, -7, 15.6, -3.5, 14.5, -0.5);
          st.bezierCurveTo(11, 1.5, 5, 1.2, 2, 0.5);
          st.bezierCurveTo(-2, 1.8, -9, 1.8, -13, 0.5); st.closePath(); st.fill();
          // 厚涂水粉毛团块面与背脊逆光发光金绒
          gouache(st, -7.5, -7.5, 6.5, 5.2, -0.4, 'rgba(130,168,188,0.46)', 15, 0.18);
          gouache(st, 7.5, -8.5, 5.5, 6.2, 0.2, 'rgba(255,238,186,0.58)', 16, 0.16);
          bristle(st, [[-14, -9], [-5.5, -20.8], [4, -22.2]], 3.6, '#FCE494', 0.90, 8, 31);
          bristle(st, [[10.5, -13], [14.2, -5.5]], 2.6, '#FFE89E', 0.82, 5, 33);

          st.save(); st.translate(7.2, -20); st.rotate(rHeadTilt);
          // 远侧兔耳（冷青白背影 + 金边）
          st.save(); st.translate(-2, -10); st.rotate(-0.48 - earSw2);
          st.fillStyle = '#B8D0DC';
          st.beginPath(); st.moveTo(0, 0); st.bezierCurveTo(-8, -9, -17, -16, -20, -13); st.bezierCurveTo(-19, -7, -9, -1, -2, 3); st.closePath(); st.fill();
          inkStroke(st, [[-19, -13], [0, 0]], 0.8, 1.4, 0.6, '#FCE69E');
          st.restore();
          // 兔头立体冷暖渐变
          const rhG = st.createLinearGradient(-7, -2, 15, -9);
          rhG.addColorStop(0, '#C8DCE6'); rhG.addColorStop(0.5, '#F8F6EE'); rhG.addColorStop(1, '#FFF2CA');
          st.fillStyle = rhG;
          st.beginPath(); st.moveTo(-6.5, -1); st.bezierCurveTo(-7.6, -8.6, -2.5, -14.6, 4.2, -13.6);
          st.bezierCurveTo(10.2, -12.6, 14.4, -8.5, 14.8, -5.0); st.bezierCurveTo(14.6, -0.6, 9.2, 2.2, 2, 1.6);
          st.bezierCurveTo(-2.5, 1.4, -5.5, 0.8, -6.5, -1); st.closePath(); st.fill();
          softGlow(st, 10.5, -4.2, 4.5, [248, 162, 138], 0.36);
          // 近侧半透明透光粉金大长耳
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

        // 4. 桥左灵魂主角：彻底无黑边、纯靠冷暖体积光影与厚涂笔触塑形的丸子头汉服小女孩（复刻原画 216 治愈绘本神韵！）
        {
          const headRot = -0.04 - reach * 0.08 + Math.sin(ph - 0.4) * 0.03;
          const ribW1 = Math.sin(ph * 2 - 0.5) * 9.5 + Math.sin(ph - 0.2) * 5.5;
          const ribW2 = Math.sin(ph * 2 - 1.3) * 12.5 + Math.cos(ph - 0.8) * 6.5;

          // 后腰暖朱砂飘带（受光亮橙面 + 背光茜红暗面）与冷暖厚涂俯跪汉服裙裾（零矢量黑框线！）
          const waistRib = new Path2D(`M 135 124 C 122 127, 111 ${133 + ribW1 * 0.25}, 103 ${141 + ribW1 * 0.3} L 113 ${145 + ribW1 * 0.25} C 121 138, 129 132, 138 128 Z`);
          st.fillStyle = '#C84828'; st.fill(waistRib);
          inkStroke(st, [[135, 124.5], [118, 131 + ribW1 * 0.15], [104, 141 + ribW1 * 0.3]], 1.4, 1.8, 0.8, '#FA9A4B');

          const skG = st.createLinearGradient(112, 124, 194, 142);
          skG.addColorStop(0, '#9FB8C4'); skG.addColorStop(0.36, '#CFD6D2'); skG.addColorStop(0.72, '#F4E4C8'); skG.addColorStop(1, '#FFF3CE');
          const gSkirt = new Path2D('M 141 116 C 126 121, 114 131, 110 143 C 122 148.5, 156 147.5, 190 142 C 195 136, 191 124, 179 119 Z');
          st.fillStyle = skG; st.fill(gSkirt);
          st.save(); st.clip(gSkirt);
          // 汉服背光侧冷青蓝灰与淡紫灰水粉厚涂颜料块面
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
          // 后腰饱满立体橘红大蝴蝶结（亮金橙高光褶 + 深茜红窝影）
          const bow = new Path2D('M 139 118 C 130 111, 123 116, 128 124 C 131 128, 137 125, 141 122 C 138 126, 133 130, 138 133.5 C 144 134.5, 147 126, 143 120 Z');
          const bowG = st.createLinearGradient(125, 113, 145, 133);
          bowG.addColorStop(0, '#FA9248'); bowG.addColorStop(0.55, '#E45B32'); bowG.addColorStop(1, '#A6341C');
          st.fillStyle = bowG; st.fill(bow);

          // 进入与 gripX, gripY 100% 同构的正向刚体前倾坐标系
          st.save(); st.translate(pivX, pivY); st.rotate(bodyLean); st.translate(-pivX, -pivY);
          const slvSw = Math.sin(ph * 2 - 0.8) * 3.8;
          // 宽大蓬松右袖自然向前包覆至前臂中段 (sx≈211)，使露出的圆润幼童小前臂比例与原画 216 完全一致！
          const sx = 210.5 + reach * 5.8, sy = 100.2 - reach * 4.6;
          // 宽袖袖洞内部温暖琥珀深棕柔和暗窝
          st.fillStyle = '#7E4C36';
          st.beginPath(); st.ellipse(sx - 1.0, sy + 4.8, 4.2, 8.2, -0.28, 0, TAU); st.fill();

          // 圆润肉乎乎无黑边小前臂与花茎后侧托持拇指（精确抵达锁定的 locWristX, locWristY -> locGripX, locGripY！）
          const armG = st.createLinearGradient(sx - 3, sy + 6, locGripX + 3, locGripY - 3);
          armG.addColorStop(0, '#DF9676'); armG.addColorStop(0.45, '#FAD0AC'); armG.addColorStop(0.85, '#FFE8BF'); armG.addColorStop(1, '#FFF6D6');
          st.fillStyle = armG;
          const foreArm = new Path2D(`M ${(sx - 4.0).toFixed(1)} ${(sy + 0.8).toFixed(1)} C ${(sx + 5).toFixed(1)} ${(sy - 3.6).toFixed(1)}, ${(locWristX - 6.5).toFixed(1)} ${(locWristY - 3.4).toFixed(1)}, ${(locWristX + 0.6).toFixed(1)} ${(locWristY - 2.7).toFixed(1)} L ${(locWristX + 1.3).toFixed(1)} ${(locWristY + 2.5).toFixed(1)} C ${(locWristX - 6).toFixed(1)} ${(locWristY + 4.2).toFixed(1)}, ${(sx + 6).toFixed(1)} ${(sy + 6.8).toFixed(1)}, ${(sx - 3.0).toFixed(1)} ${(sy + 8.0).toFixed(1)} Z`);
          st.fill(foreArm);
          // 前臂上沿逆光奶油亮金边 + 下沿温柔蜜桃体积暖影（零生硬黑线！）
          inkStroke(st, [[sx - 1.5, sy + 0.4], [(sx + locWristX) * 0.5, (sy + locWristY) * 0.5 - 3.0], [locWristX + 0.5, locWristY - 2.4]], 0.9, 1.35, 0.8, 'rgba(255,246,184,0.92)');
          inkStroke(st, [[sx - 1.5, sy + 7.2], [(sx + locWristX) * 0.5, (sy + locWristY) * 0.5 + 3.6], [locWristX + 0.8, locWristY + 2.2]], 0.8, 1.2, 0.6, 'rgba(206,122,94,0.58)');
          // 花茎后方托持的大拇指（暖杏肤色无黑边）
          st.fillStyle = '#F0BA94';
          st.fill(new Path2D(`M ${(locWristX + 1.0).toFixed(1)} ${(locWristY + 1.8).toFixed(1)} C ${(locWristX + 4.2).toFixed(1)} ${(locWristY + 2.6).toFixed(1)}, ${(locGripX - 0.8).toFixed(1)} ${(locGripY + 2.5).toFixed(1)}, ${(locGripX + 0.9).toFixed(1)} ${(locGripY + 0.8).toFixed(1)} C ${(locGripX + 1.5).toFixed(1)} ${(locGripY - 0.4).toFixed(1)}, ${(locWristX + 5.2).toFixed(1)} ${(locWristY - 0.6).toFixed(1)}, ${(locWristX + 1.5).toFixed(1)} ${(locWristY - 0.5).toFixed(1)} Z`));

          // 丰盈垂拂桥面的宽大透光汉服右大袖（受近处花苞灯照耀泛出浓郁琥珀暖金半透明光晕！）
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

          // 上衣、厚重织金暖橘红配翠绿交领、近侧冷暖厚涂宽左袖与扶桥支撑左小手（无黑边！）
          const torsoP = new Path2D('M 144 121 C 148 107, 160 100, 177 101 C 185 106, 188 117, 183 126 C 170 129, 154 127, 144 121 Z');
          const tg = st.createLinearGradient(144, 114, 186, 116);
          tg.addColorStop(0, '#AEBFC8'); tg.addColorStop(0.45, '#E8DFCE'); tg.addColorStop(1, '#FFF1CF');
          st.fillStyle = tg; st.fill(torsoP);
          // 织锦暖橘红宽交领与翡翠青内领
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

          // 扶在桥面青苔上的圆润无黑边左小手
          st.fillStyle = 'rgba(32,64,38,0.48)'; st.beginPath(); st.ellipse(181, 141.5, 8.8, 2.3, 0, 0, TAU); st.fill();
          const lhG = st.createLinearGradient(172, 140, 189, 137);
          lhG.addColorStop(0, '#E29C7C'); lhG.addColorStop(0.6, '#FAD6B4'); lhG.addColorStop(1, '#FFF2CE');
          st.fillStyle = lhG;
          st.fill(new Path2D('M 172.5 136.5 C 175.8 135.0, 180.8 135.6, 184.8 137.2 C 187.5 138.2, 189.4 139.8, 188.8 141.0 C 187.8 142.1, 184.5 141.9, 181.8 141.5 C 178.5 141.7, 174.5 141.1, 172.2 139.5 Z'));
          st.strokeStyle = 'rgba(192,118,90,0.48)'; st.lineWidth = 0.42;
          st.beginPath(); st.moveTo(182.5, 139.2); st.lineTo(187.4, 140.4); st.moveTo(181.2, 140.3); st.lineTo(185.6, 141.2); st.stroke();
          // 1.15x 可爱幼童头身比：完全无黑边球面体积光影儿童侧颜、琥珀大圆眼、冷暖松软厚涂大丸子头与发光碎金绒发
          st.save(); st.translate(174.5, 90.2); st.rotate(headRot); st.scale(1.15, 1.15);
          // 两条受逆光与花灯双面映照的暖橘红发带（受光亮金橙顶边 + 橘红主面 + 背光冷茜红暗面）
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

          // 后脑深青黛墨蓝发底垫层（浸润幽林环境天光，绝不用死黑！）
          st.fillStyle = '#182A34';
          st.beginPath(); st.ellipse(-3.2, -6.2, 16.6, 16.6, -0.2, 0, TAU); st.fill();
          // 颈窝温柔蜜桃玫瑰暖影
          const nkG = st.createLinearGradient(-4, 7, 5, 13);
          nkG.addColorStop(0, '#C8765E'); nkG.addColorStop(1, '#F2B896');
          st.fillStyle = nkG; poly(st, [[-4.2, 6.8], [4.2, 6.8], [5.2, 14.2], [-4.2, 14.2]]); st.fill();

          // 球面体积光影儿童侧颜（零矢量黑框线！后颊蜜桃玫瑰暖影 -> 饱满苹果肌珊瑚红晕 -> 前额鼻尖下巴花灯奶油杏金高光！）
          const fg2 = st.createLinearGradient(-7, -8, 15.5, 4);
          fg2.addColorStop(0, '#CE7D64'); fg2.addColorStop(0.38, '#F2B694'); fg2.addColorStop(0.76, '#FFE2BE'); fg2.addColorStop(1, '#FFF6DA');
          st.fillStyle = fg2; st.fill(GIRL_FACE);
          st.save(); st.clip(GIRL_FACE);
          // 后颊与下颌柔和玫瑰蜜桃体积暗影
          softGlow(st, -2.5, 5.5, 9.5, [196, 106, 84], 0.52);
          // 饱满鼓鼓的幼态苹果肌蜜桃珊瑚暖腮红
          softGlow(st, 8.8, 3.0, 6.8, [244, 122, 94], 0.66);
          // 朝向花苞灯的前额、圆翘鼻尖、苹果肌前缘与小圆下巴璀璨奶油杏金实时受光晕
          const litA = 0.72 + reach * 0.26;
          softGlow(st, 12.2, -7.5, 6.5, [255, 244, 196], litA * 0.68);
          softGlow(st, 14.8, -1.2, 4.2, [255, 248, 208], litA * 0.85);
          softGlow(st, 13.0, 7.6, 5.0, [255, 242, 188], litA * 0.72);
          st.strokeStyle = `rgba(255,245,184,${litA.toFixed(3)})`; st.lineWidth = 1.65;
          st.stroke(GIRL_LIT_RIM);
          st.restore();
          // 仅在鼻珠底与下巴底缘轻托极柔和半透明蜜桃暗影（彻底告别棕色框脸硬线！）
          st.strokeStyle = 'rgba(186,102,78,0.42)'; st.lineWidth = 0.45;
          st.beginPath(); st.moveTo(14.8, -0.4); st.quadraticCurveTo(14.1, 0.8, 13.6, 1.3);
          st.moveTo(9.5, 11.1); st.quadraticCurveTo(4.2, 11.6, -1.2, 9.4); st.stroke();

          // 又大又圆、纯真好奇且映着花苞灯暖金反光的治愈系琥珀大眼睛
          const gBlink = 1 - 0.9 * Math.exp(-Math.pow((u - 4.1) * 13, 2));
          st.save(); st.translate(9.6, -2.1); st.rotate(-0.05);
          if (gBlink < 0.3) {
            st.strokeStyle = '#3E2219'; st.lineWidth = 0.95;
            st.beginPath(); st.moveTo(-2.4, 0.4); st.quadraticCurveTo(0.2, -1.1, 2.4, 0.5); st.stroke();
          } else {
            st.scale(1, gBlink);
            // 柔和暖白眼白与大圆琥珀深棕虹膜
            st.fillStyle = '#FFFDF7'; st.beginPath(); st.ellipse(0, 0.1, 2.15, 2.85, 0, 0, TAU); st.fill();
            const irG = st.createLinearGradient(0, -2.6, 0.6, 2.6);
            irG.addColorStop(0, '#26130E'); irG.addColorStop(0.52, '#5C301C'); irG.addColorStop(1, '#E89A3C');
            st.fillStyle = irG; st.beginPath(); st.ellipse(0.42, 0.1, 1.72, 2.55, 0, 0, TAU); st.fill();
            // 瞳孔深核与下半部透亮琥珀金月牙反光、左上清亮大高光斑
            st.fillStyle = '#1E0E0A'; st.beginPath(); st.ellipse(0.40, -0.15, 0.95, 1.35, 0, 0, TAU); st.fill();
            st.fillStyle = 'rgba(252,186,78,0.85)'; st.beginPath(); st.ellipse(0.58, 1.35, 1.05, 0.68, -0.15, 0, TAU); st.fill();
            st.fillStyle = '#FFFDF8'; st.beginPath(); st.arc(-0.05, -1.05, 0.82, 0, TAU); st.fill();
            st.fillStyle = '#FFF2B2'; st.beginPath(); st.arc(1.12, 0.95, 0.40, 0, TAU); st.fill();
            // 柔和浓密微翘上眼睑与 3 根纤巧上翘睫毛
            inkStroke(st, [[-2.25, -0.6], [0.1, -2.95], [2.25, -1.1]], 0.55, 1.15, 0.65, '#301913');
            st.strokeStyle = '#361C15'; st.lineWidth = 0.55;
            st.beginPath();
            st.moveTo(-1.8, -1.2); st.lineTo(-2.6, -1.8);
            st.moveTo(-0.8, -2.3); st.lineTo(-1.3, -3.1);
            st.moveTo(0.6, -2.5); st.lineTo(0.5, -3.3);
            st.stroke();
          }
          st.restore();
          // 柔和弯弯幼态淡暖棕眉与微微上扬的治愈微笑甜唇
          inkStroke(st, [[7.2, -7.8], [9.8, -9.3], [12.1, -7.9]], 0.45, 0.78, 0.38, 'rgba(84,52,38,0.82)');
          st.fillStyle = 'rgba(232,116,96,0.55)'; st.beginPath(); st.ellipse(13.4, 3.8, 1.1, 0.7, -0.2, 0, TAU); st.fill();
          inkStroke(st, [[11.4, 4.6], [13.2, 5.4], [14.6, 4.2]], 0.42, 0.78, 0.38, '#C4523E');

          // 蓬松松软冷暖厚涂大丸子发髻、透气弧形弯刘海与耳畔柔鬓（深青黛墨蓝 + 森林天青环境光 + 花灯琥珀暖棕受光面！）
          st.fillStyle = '#182B36'; st.fill(GIRL_HAIR_CAP);
          // 发冠冷暖厚涂水粉发束块面
          gouache(st, -8.5, -15.5, 11.2, 8.2, -0.25, '#254252', 209, 0.16);
          gouache(st, -3.5, -18.2, 9.5, 4.8, -0.15, 'rgba(64,104,122,0.55)', 211, 0.16);
          gouache(st, 5.6, -15.8, 8.8, 5.2, 0.25, '#3E322C', 210, 0.15);
          gouache(st, 9.2, -13.2, 6.2, 3.6, 0.42, 'rgba(132,88,56,0.62)', 212, 0.15);
          // 前额透气弧形弯刘海发缕与耳前自然微卷柔鬓（轻盈柔和，不遮挡清亮眼眸）
          featherTuft(st, 7.6, -16.4, 0.96, 8.8, 3.0, 0.36, 'rgba(38,44,50,0.88)');
          featherTuft(st, 10.2, -15.0, 1.06, 7.8, 2.3, 0.40, 'rgba(84,58,42,0.84)');
          featherTuft(st, 12.0, -13.4, 1.16, 6.2, 1.7, 0.36, 'rgba(136,94,62,0.80)');
          featherTuft(st, 3.8, -10.5, 1.56, 14.8, 3.2, -0.20, 'rgba(27,45,54,0.92)');
          featherTuft(st, 4.8, -8.4, 1.50, 12.2, 2.0, -0.26, 'rgba(78,56,42,0.82)');
          // 蜜桃粉润小巧耳廓
          const earG = st.createLinearGradient(-1.5, 0, 2.2, 4.5);
          earG.addColorStop(0, '#DF9276'); earG.addColorStop(1, '#FAD0AE');
          st.fillStyle = earG; st.beginPath(); st.ellipse(0.3, 2.3, 2.1, 2.9, -0.15, 0, TAU); st.fill();
          st.fillStyle = 'rgba(196,112,86,0.45)'; st.beginPath(); st.ellipse(0.4, 2.4, 0.9, 1.4, -0.15, 0, TAU); st.fill();

          // 松软蓬松的旋转厚涂大丸子发髻（10 簇冷暖水粉团簇交织出真实空气蓬松感！）
          for (const [bx, by, rx, ry, rot, col, sd] of [
            [-21.5, -16.5, 14.6, 13.6, -0.3, '#172933', 1],
            [-25.2, -19.8, 11.4, 8.8, 0.25, '#264454', 2],
            [-22.0, -24.0, 9.6, 6.8, -0.15, '#385E70', 3],
            [-17.2, -22.2, 10.2, 7.6, -0.42, '#4A3A30', 4],
            [-13.2, -13.2, 10.6, 9.2, 0.32, '#1D2D36', 5],
            [-18.5, -12.5, 9.2, 6.4, 0.45, '#362D2A', 6],
            [-15.0, -19.0, 7.5, 4.8, -0.35, 'rgba(122,86,56,0.56)', 7]
          ]) gouache(st, bx, by, rx, ry, rot, col, sd + 200, 0.20);
          // 丸子头盘发丝缕弧线
          bristle(st, [[-31, -14], [-25, -26], [-14, -24]], 4.5, '#4A7284', 0.46, 6, 231);
          bristle(st, [[-24, -10], [-16, -15], [-12, -22]], 4.0, '#7C583C', 0.44, 5, 237);

          // ★ 沿丸子头顶缘、前额刘海边缘与后颈炸开的 22 根晶莹透亮金色逆光碎绒发丝！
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

          // 发间嫩绿小叶与两朵立体透光奶油黄心五瓣白花
          for (const [lx1, ly1, ang, c] of [[-17.8, -8.8, -0.6, '#5E9A42'], [-12.2, -16.5, 0.4, '#92C64C'], [-14.5, -4.8, -1.2, '#4E883C']]) {
            gouache(st, lx1, ly1, 4.5, 2.0, ang, c, 91, 0.15);
          }
          whiteBlossom(st, -15.0, -11.5, 5.9, 0.3);
          whiteBlossom(st, -11.0, -17.2, 4.3, 1.1);
          st.restore();
          st.restore();
        }

        // 5. ★ 100% 锁定零脱节：一气呵成贯穿花茎 + 南瓜棱瓣发光花苞小灯笼 + 叠在花茎正前方的无黑边捏茎纤指（任意相位 0.00px 严丝合缝！）
        {
          const glowR = 54 + reach * 24 + Math.sin(ph * 3) * 4;
          softGlow(st, lampX, lampY, glowR, [255, 210, 92], 0.60 + reach * 0.24);
          softGlow(st, lampX, lampY, glowR * 0.44, [255, 245, 180], 0.78 + reach * 0.20);
          const calyxX = lampX + Math.sin(lampRot) * 10.2;
          const calyxY = lampY - Math.cos(lampRot) * 10.2;

          // 唯一一整根连续不断裂的柔韧花茎：左端卷尾 -> 精确穿过世界握点 (gripX, gripY) -> 上拱悬垂插入旋转花萼中心 (calyxX, calyxY)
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

          // 在花茎正上方叠画无黑边体积光影近侧手背与轻捏花茎的食指、中指（形成真实前后夹持！）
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

          // 南瓜棱瓣半透明暖金花苞小灯笼与双卷须翠绿花萼
          st.save(); st.translate(lampX, lampY); st.rotate(lampRot);
          const lg = st.createRadialGradient(0, 1.5, 1.5, 0, 1, 14.0);
          lg.addColorStop(0, '#FFFFF6'); lg.addColorStop(0.46, '#FFE382'); lg.addColorStop(0.82, '#F4AC46'); lg.addColorStop(1, '#E2882E');
          st.fillStyle = lg;
          st.beginPath(); st.moveTo(0, -10.5);
          st.bezierCurveTo(13.8, -9, 14.8, 6.2, 0, 13.8);
          st.bezierCurveTo(-14.8, 6.2, -13.8, -9, 0, -10.5); st.fill();
          // 柔和透光瓣棱线与底部晶莹花尖亮珠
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
        // 6. 桥右神兽主角：多关节联动的花冠雪白森林巨鹿（顺骨骼肌肉流泻的百束修长蓬松厚涂白/金/冰青长毛流，彻底告别圆斑迷彩！）
        const deerTorsoSp = sprite('ss09_deer_torso_v11', 208, 158, g => {
          softGlow(g, 110, 64, 86, [255, 226, 140], 0.32);
          // 趴卧在青苔丘上的两只厚实蓬松大雪白前爪（带分趾冰青体积影、逆光金绒与草尖掩映）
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

          // 顺着肩背胸肋流线丝滑流泻的修长锥度厚涂长毛流（冰青天蓝暗部挑染 + 暖鹅黄/象牙白受光长毛束！）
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
            // 严格顺应肩颈向胸腹后臀倾泻的自然长毛流线角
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

          // 胸前顺着胸廓弧度柔顺蓬松披拂的逆光金白绒毛层（温润贴合，绝不向外炸刺）
          bristle(g, [[66, 64], [58, 92], [68, 116]], 7.8, '#FCE28E', 0.84, 11, 89);
          for (let i = 0; i < 12; i++) {
            const q = i / 11, cx = 63 - Math.sin(q * Math.PI) * 6, cy = 64 + q * 48;
            featherTuft(g, cx + 3, cy, 1.28 - q * 0.32, 10.5 + (i % 3) * 2.2, 5.4, 0.22, i % 2 ? 'rgba(255,253,242,0.88)' : 'rgba(252,226,146,0.82)');
          }
          bristle(g, [[92, 38], [146, 17], [206, 10]], 7.2, '#FAD06C', 0.85, 12, 71);
        });

        const deerHeadSp = sprite('ss09_deer_head_v11', 240, 162, g => {
          softGlow(g, 88, 92, 72, [255, 222, 132], 0.36);
          // 远侧琥珀象牙立体分叉大鹿角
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

          // 优雅饱满的灵鹿侧颜与修长脖颈（柔和额鼻微弧、圆润饱满粉褐吻端、修长治愈微笑嘴角）
          const headNeck = dense([
            [222, 43], [168, 53], [124, 58], [93, 64], [74, 79], [52, 97], [35, 110], [31, 116],
            [37, 123], [54, 121], [74, 114], [102, 105], [142, 113], [182, 127], [222, 125]
          ], 6);
          const hg = g.createLinearGradient(32, 82, 212, 118);
          hg.addColorStop(0, '#FFFDF6'); hg.addColorStop(0.50, '#F5F0E6'); hg.addColorStop(1, '#BED6E2');
          g.fillStyle = hg; poly(g, headNeck); g.fill();

          // 面颊至脖颈顺流而下的丝滑长毛簇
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

          // 鹿颈下沿顺着脖颈切线柔顺贴合流泻的蓬松逆光金白绒毛（彻底告别垂直向下的尖刺！）
          bristle(g, [[78, 112], [106, 105], [146, 114], [182, 126]], 6.8, '#FCE28E', 0.82, 10, 93);
          for (let i = 0; i < 12; i++) {
            const q = i / 11, nx = mix(102, 176, q), ny = mix(105, 124, q);
            featherTuft(g, nx, ny - 1.5, 0.34 + q * 0.22, 12 + (i % 3) * 2.5, 4.8, 0.14, i % 2 ? 'rgba(255,253,244,0.9)' : 'rgba(252,226,142,0.85)');
          }
          bristle(g, [[33, 111], [62, 88], [94, 63], [148, 54], [202, 46]], 6.6, '#FACC66', 0.85, 12, 73);
          bristle(g, [[34, 110], [64, 87], [96, 62], [150, 53]], 3.6, '#FFFFF4', 0.95, 9, 74);

          // 光学零接缝 Alpha 线性羽化消融进底层躯干长毛流
          g.save();
          g.globalCompositeOperation = 'destination-out';
          const fadeG = g.createLinearGradient(166, 0, 222, 0);
          fadeG.addColorStop(0, 'rgba(0,0,0,0)'); fadeG.addColorStop(0.55, 'rgba(0,0,0,0.45)'); fadeG.addColorStop(1, 'rgba(0,0,0,1)');
          g.fillStyle = fadeG; g.fillRect(166, 38, 62, 98);
          g.restore();

          // 温润圆巧暖粉灰褐鹿鼻、修长温柔微笑嘴线、珊瑚仙气眼晕与闭目微笑长睫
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
          // 额角冰青天蓝与暖金灵鹿仙纹
          for (const [mx, my, rx, ry, rot, c, s] of [
            [81, 76.5, 5.8, 2.0, -0.52, 'rgba(102,168,198,0.78)', 5],
            [68.5, 83.0, 4.2, 1.5, -0.58, 'rgba(102,168,198,0.68)', 7],
            [94.5, 81.5, 5.0, 1.8, -0.42, 'rgba(248,196,88,0.78)', 6],
            [103, 77.0, 4.2, 1.5, -0.38, 'rgba(248,196,88,0.62)', 8]
          ]) gouache(g, mx, my, rx, ry, rot, c, s, 0.10);

          // 额顶玉角尖 + 近侧立体象牙琥珀大皇冠鹿角与缠绕繁花翠藤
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
          // 爪底深陷青苔坡的前景掩映金绿草尖
          for (let i = 0; i < 22; i++) {
            const gx = 352 + i * 7.4, gy = 145 - Math.min(15, i * 0.85) + (i % 2) * 1.6;
            featherTuft(st, gx, gy, -1.35 + Math.sin(ph * 2 + i) * 0.1, 6.2, 2.2, 0.12, i % 2 ? '#E8EE78' : '#8CC048');
          }
          for (let i = 0; i < 16; i++) {
            const q = i / 15, mx = mix(430, 536, q), my = torsoY + mix(38, 12, q);
            const wv = Math.sin(ph * 2 - 2.6 - q * 4.0) * 0.09;
            featherTuft(st, mx, my, -0.24 + wv, 14 + (i % 3) * 3, 3.8, 0.12, i % 2 ? '#F8CB64' : '#FFF9E0');
          }

          // 独立关节旋转俯仰前探的修长鹿颈、鹿首、花冠大鹿角与扇动冰青长耳
          const ndx = 33 - 188, ndy = 116 - 90;
          const noseX = deerPivX + ndx * Math.cos(neckRot) - ndy * Math.sin(neckRot);
          const noseY = deerPivY + ndx * Math.sin(neckRot) + ndy * Math.cos(neckRot);

          st.save(); st.translate(deerPivX, deerPivY); st.rotate(neckRot); st.translate(-188, -90);
          // 左前鹿角悬垂摇曳的翠绿弧形白花藤（复刻原画 216 经典花藤弧线！）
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

          // 巨鹿探鼻靠近花苞灯时呼出的闪烁扩散暖金星尘光雾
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

        // 7. 顶部 4 簇带深林细枝串联、层叠透光金绿枝叶与五瓣白花的树冠华盖 (摆幅 9~14px)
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

        // 8. 乘着晨光气流横穿全画幅升腾的 46 颗闪烁金色花粉与柔焦散景光斑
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

        // 9. 左右下角 2.5D 大视差摇曳五瓣白花丛与深青翠绿草叶框景（经 IMPASTO_POST_FRAG 真实光学散景虚化为梦幻奶油前景！）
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
  // @element 10
  // 10 植物童话水粉（★ 极限标杆）：WebGL2 动态积云风浪水粉风景 + 三次贝塞尔 Path2D 少女白猫实时仰首追蝶与银发飘舞 + Kuwahara 水粉滤波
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

    // 预编译静态角色解剖 Path2D 常量（每帧 0 字符串解析开销，60fps/120fps 满帧零 GC 抖动）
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
      // 首帧一次性烘焙 3x WebGL2 吉卜力水粉风景 + Kuwahara 桑原水粉笔触统御基底（运行时 0 texImage2D 阻塞，120fps 满帧丝滑）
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

      // 连续时间满帧 60fps/120fps 丝滑驱动（彻底取消 96 拍阶梯跳变）
      const ph = (u / CYC) * TAU;
      k.drawImage(gouacheBase, 0, 0, CW, CH);

      // 1. 晴空丝滑横越的高空水粉轻云与积云呼吸亮晕 + 草坡阵风麦浪阳光波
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

      // 草坡从左向右丝滑扫过的两道夏日阳光风浪 + 古树干游走叶隙暖光
      for (let wi = 0; wi < 2; wi++) {
        const wp = ((u / CYC) * 2 + wi) % 2;
        if (wp < 1.35) {
          const wx0 = -80 + wp * 520;
          softGlow(k, wx0, 194 - (wx0 / 539) * 56, 78, [238, 252, 148], 0.17 * Math.sin((wp / 1.35) * Math.PI));
        }
      }
      softGlow(k, 468 + Math.cos(ph) * 11, 86 + Math.sin(ph * 2) * 8, 34, [242, 248, 168], 0.15);

      // 2. 4 大簇迎风丝滑摇曳的前景受光橡树枝叶与白蔷薇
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

        // 端坐草坡的小白猫：独立摇摆蓬松尾巴 + 实时仰俯追随凤蝶的圆脑袋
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

        // 童话少女：实时仰首追随大凤蝶 + 托举升力长风掀起三层云卷银发与深钴蓝白波点丝带四象限行波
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

        // 远侧右膝荷叶袖边与远侧右前臂（被近侧拱起的白裙左膝自然半掩，形成原画双臂抱膝纵深层次）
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

        // 对照 Ref 217 原画：多层花瓣荷叶大袖口 + 斜搭白裙膝面内的饱满前臂 + 虎口留白与五指清晰分层的 3/4 背侧立体纤手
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

        // 天鹅颈 + 实时追蝶仰首侧颜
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

        // 多束云卷状 S 形波浪银发 + S 形深钴蓝白波点丝带（四象限托举长风行波，蓬松悬空不塌地）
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

        // 7 片从右上方树冠随风旋转飘落的白蔷薇花瓣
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

        // 左上晴空大弧线盘旋的奶油黄长尾大凤蝶 + 贴合历史飞行弧线的闪烁金粉星尘尾迹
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

        // 前景穿插草叶与 28 朵童话野花群落（从左向右推进的草坡阵风行波）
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
  // @end
  return { width: CW, height: CH, cycle: CYC, cells: CELLS, fonts: [] };
});
