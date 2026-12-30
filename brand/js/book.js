/* A newspaper that opens and turns its pages. No libraries. Loads after lab.js.
   Each leaf is a sheet of paper bent around its fold in WebGL: the outside edge leads, the bottom corner leads the top,
   and the fold follows. t = 0 is flat on the right, t = 1 is flat on the left. */
(() => {
const N = 4, COLS = 44, ROWS = 12, LAG = .72, SKEW = .3, CAM = 3.3;
const ss = x => { x = Math.min(1, Math.max(0, x)); return x*x*(3 - 2*x); };
const BEND = `
uniform vec2 V;uniform vec4 G;uniform vec3 Q;uniform vec2 T;uniform vec2 L;
vec3 put(vec3 p){ /* p: page widths from the fold, 0..1 down, height in page widths */
  vec2 d=vec2((p.x-G.z)*G.x,(p.y-.5)*G.y);float h=p.z*G.x;
  d=vec2(d.x*cos(G.w)-d.y*sin(G.w),d.x*sin(G.w)+d.y*cos(G.w));
  h+=d.x*T.x+d.y*T.y;return vec3(Q.xy+d,h);}
vec4 see(vec3 q){float w=1.-q.z/Q.z;vec2 o=Q.xy/V*2.-1.,n=q.xy/V*2.-1.;vec2 c=o*w+(n-o);return vec4(c.x,-c.y,-q.z/Q.z*w,w);}`;
const VS = `attribute vec2 a;varying vec2 uv;varying float ph;varying float X;${BEND}
void main(){float t=L.y>0.?L.x:1.-L.x;t+=${SKEW.toFixed(2)}*(a.y-.5)*t*(1.-t)*4.*.5;float x=0.,z=0.,f=0.;
for(int i=0;i<24;i++){float s=(float(i)+.5)/24.*a.x;f=3.14159265*smoothstep(0.,1.,t*${(1+LAG).toFixed(2)}-${LAG.toFixed(2)}*(1.-s));x+=cos(f);z+=sin(f);}
x*=a.x/24.;z*=a.x/24.;ph=3.14159265*smoothstep(0.,1.,t*${(1+LAG).toFixed(2)}-${LAG.toFixed(2)}*(1.-a.x));
if(L.y<0.){x=-x;ph=3.14159265-ph;}
uv=a;X=x;gl_Position=see(put(vec3(x,a.y,z+Lz)));}`.replace('attribute vec2 a;', 'attribute vec2 a;uniform float Lz;');
const FS = `precision highp float;varying vec2 uv;varying float ph;varying float X;uniform sampler2D A,B;uniform vec4 S;uniform float O;
void main(){bool front=gl_FrontFacing;vec2 r=uv,l=vec2(1.-uv.x,uv.y);
vec4 c=front?texture2D(A,r):texture2D(B,l),o=front?texture2D(B,l):texture2D(A,r);
float k=front?1.:-1.,d=(-sin(ph)*-.46+cos(ph)*.888)*k,b=sin(ph);
float s=mix(.5,1.,clamp(d/.888,0.,1.))+max(0.,d-.888)*.5;
vec3 q=c.rgb*s*mix(vec3(1.),o.rgb/max(o.a,.01),.2*b);
float sh=smoothstep(S.x-S.z,S.x+S.z,X)*(1.-smoothstep(S.y-S.z,S.y+S.z,X))*S.w;
gl_FragColor=vec4(q*(1.-sh),c.a)*O;if(gl_FragColor.a<.02)discard;}`;
const GVS = `attribute vec2 a;varying vec2 p;uniform vec4 E;${BEND}
void main(){p=vec2(mix(E.x-E.z,E.y+E.z,a.x),mix(-E.z*.8,1.+E.z*.8,a.y));gl_Position=see(put(vec3(p,-.02))+vec3(0.,G.y*.035,0.));}`;
const GFS = `precision highp float;varying vec2 p;uniform vec4 E;
void main(){float b=E.z,x=smoothstep(E.x-b,E.x+b,p.x)*(1.-smoothstep(E.y-b,E.y+b,p.x)),y=smoothstep(-b*.8,b*.8,p.y)*(1.-smoothstep(1.-b*.8,1.+b*.8,p.y));gl_FragColor=vec4(.07,.03,.02,1.)*x*y*E.w;}`;

/* Where a point on a leaf is, in page widths: the same sum the shader does */
function bend(t, dir, u, v = .5) {
  let q = dir > 0 ? t : 1 - t, x = 0, z = 0; q += SKEW*(v - .5)*q*(1 - q)*2;
  for (let i = 0; i < 24; i++) { const f = Math.PI*ss(q*(1 + LAG) - LAG*(1 - (i + .5)/24*u)); x += Math.cos(f); z += Math.sin(f); }
  return [x*u/24*dir, z*u/24];
}

class Book {
  constructor(cv) {
    this.cv = cv; this.leaf = Array.from({ length:N }, () => ({ t:0, dir:1 }));
    const g = this.g = cv.getContext('webgl', { alpha:true, premultipliedAlpha:true, antialias:true }); if (!g) return;
    const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v],[g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, 'precision highp float;' + s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { this.g = null; return null; } const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const k = g.getActiveUniform(p, i).name; u[k] = g.getUniformLocation(p, k); } return { p, u }; };
    this.page = prog(VS, FS); this.floor = prog(GVS, GFS); if (!this.g) return;
    const pts = [], idx = []; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) pts.push(i/COLS, j/ROWS);
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { const a = j*(COLS+1) + i, b = a + COLS + 1; idx.push(a, b, a+1, a+1, b, b+1); }
    this.n = idx.length;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthFunc(g.LEQUAL);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.g = null; cv.style.visibility = 'hidden'; });
  }
  /* src: the cover, the open spreads in order, then the back page */
  load(src) {
    return this.loading ||= (async () => {
      if (!this.g) return false;
      const im = await Promise.all(src.map(async s => { const i = new Image(); i.src = s; await i.decode(); return i; }));
      const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), g = this.g, last = im.length - 1; this.tex = [];
      const max = g.getExtension('EXT_texture_filter_anisotropic');
      for (let p = 0; p < N*2; p++) {
        await new Promise(r => setTimeout(r, 30)); if (!this.g) return false;
        x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,1024,1024);
        if (!p) x.drawImage(im[0], 0, 0, 1024, 1024);
        else if (p === N*2-1) x.drawImage(im[last], 0, 0, 1024, 1024);
        else { const i = im[(p+1) >> 1], h = i.naturalWidth/2; x.drawImage(i, p % 2 ? 0 : h, 0, h, i.naturalHeight, 0, 0, 1024, 1024); }
        const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        if (max) g.texParameterf(g.TEXTURE_2D, max.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        this.tex.push(t);
      }
      return this.ready = true;
    })().catch(() => false);
  }
  size(w, h) { this.W = w; this.H = h; const q = Math.min(devicePixelRatio || 1, 2); this.cv.width = Math.round(w*q); this.cv.height = Math.round(h*q); }
  /* o: cx, cy = middle of the paper, h = page height, asp = height over width, rot, tx/ty = tilt */
  pose(o) {
    const L = this.leaf, w = o.h/o.asp; this.o = o; this.pw = w;
    this.off = .5*(1 - ss(L[0].t)) - .5*ss(L[N-1].t);
  }
  /* A spot on a leaf, in stage pixels */
  spot(i, u, v) {
    const o = this.o, [x, z] = bend(this.leaf[i].t, this.leaf[i].dir, u, v), a = (x - this.off)*this.pw, b = (v - .5)*o.h, c = Math.cos(o.rot), s = Math.sin(o.rot), k = 1/(1 - z/CAM);
    return [o.cx + (a*c - b*s)*k, o.cy + (a*s + b*c)*k];
  }
  draw() {
    const g = this.g, o = this.o; if (!g || !this.ready || !o) return;
    const L = this.leaf, w = this.pw;
    g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0,0,0,0); g.clearDepth(1); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const base = u => { g.uniform2f(u.V, this.W, this.H); g.uniform4f(u.G, w, o.h, this.off, o.rot); g.uniform3f(u.Q, o.cx, o.cy, w*CAM); g.uniform2f(u.T, o.tx||0, o.ty||0); };
    /* how far the pages in the air reach, for their shadows */
    let lo = 9, hi = -9, up = 0, xl = 9, xr = -9; const air = [];
    L.forEach((l, i) => {
      if (l.t <= 0) return void (xl = Math.min(xl, 0), xr = 1);
      if (l.t >= 1) return void (xr = Math.max(xr, 0), xl = -1);
      air.push(i); for (let s = 0; s <= 8; s++) { const [x, z] = bend(l.t, l.dir, s/8); lo = Math.min(lo, x - .16*z); hi = Math.max(hi, x + .5*z); up = Math.max(up, z); xl = Math.min(xl, x); xr = Math.max(xr, x); }
    });
    g.disable(g.DEPTH_TEST); g.useProgram(this.floor.p); base(this.floor.u); g.uniform4f(this.floor.u.E, xl, xr, .1, .5); g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
    g.enable(g.DEPTH_TEST); g.useProgram(this.page.p); const u = this.page.u; base(u); g.uniform1i(u.A, 0); g.uniform1i(u.B, 1);
    const one = (i, z, op, sh) => { const l = L[i]; g.uniform2f(u.L, l.t, l.dir); g.uniform1f(u.Lz, z); g.uniform1f(u.O, op); g.uniform4f(u.S, lo, hi, .05 + up*.3, sh);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex[i*2]); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tex[i*2+1]); g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0); };
    const right = L.findIndex(l => l.t <= 0), left = L.findLastIndex(l => l.t >= 1), dark = Math.min(.46, up*1.4);
    if (right >= 0) one(right, 0, air.length ? Math.min(1, L[air[air.length-1]].t*40) : 1, dark);
    if (left >= 0) one(left, 0, air.length ? Math.min(1, (1 - L[air[0]].t)*40) : 1, dark);
    air.sort((a, b) => { const A = L[a].t > .5, B = L[b].t > .5; return A !== B ? (A ? -1 : 1) : A ? a - b : b - a; });
    for (const i of air) one(i, .004 + .003*(N - i + (2*i - N)*L[i].t), 1, 0);
  }
}
window.Lab.Book = Book; window.Lab.ease = ss;
})();
