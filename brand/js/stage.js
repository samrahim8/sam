/* Computer Lab motion. No libraries.
   Three rules: the ribbon is how things move, the cursor makes things happen, the machines really work.
   Every position below is a fraction of the photo (0 to 1), measured off the cutouts in brand/objects. */
(() => {
const C = { paper:'#FCF3DF', toner:'#11110F', signal:'#FF480C', disk:'#123BC6', tab:'#FFBC13' };
const $ = (s, r = document) => r.querySelector(s);
const make = (t, c, p, a = {}) => { const e = document.createElement(t); if (c) e.className = c; Object.assign(e, a); if (p) p.append(e); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HALT = Symbol('halt');
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  lin: t => t,
  io: t => t < .5 ? 4*t*t*t : 1 - (-2*t + 2)**3 / 2,
  out: t => 1 - (1 - t)**4,
  in: t => t*t*t,
  back: t => 1 + 2.1*(t - 1)**3 + 1.1*(t - 1)**2,
};
let paused = calm;
const stages = [];
const font = Promise.all([document.fonts.load('40px "Jersey 10"'), document.fonts.load('700 40px "Inter"')]).catch(() => {});

/* ---------- The ribbon: a striped trail of the machine's own silhouette ---------- */
const FS = `precision highp float;
uniform vec2 R,O,S,V,B;uniform float A,K,P;uniform vec3 c0,c1,c2,c3;uniform sampler2D T;
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 o=vec4(0.);float ca=cos(A),sa=sin(A);
for(int i=0;i<120;i++){float t=(float(i)+fract(P))/120.;vec2 c=mix(mix(O,B,t),mix(B,V,t),t);vec2 d=p-c;
d=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/(S*mix(1.,K,t));
if(abs(d.x)<1.&&abs(d.y)<1.){float a=smoothstep(.3,.7,texture2D(T,d*.5+.5).a);if(a>0.){
float b=mod(floor((float(i)-floor(P)+960.)/10.),4.);vec3 k=b<.5?c0:b<1.5?c1:b<2.5?c2:c3;
o+=(1.-o.a)*a*vec4(k,1.);if(o.a>.98)break;}}}gl_FragColor=o;}`;
class Ribbon {
  constructor(cv) {
    this.cv = cv;
    const g = this.g = cv.getContext('webgl', { alpha:true, premultipliedAlpha:true, antialias:false });
    if (!g) return;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
    const p = this.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { this.g = null; return; }
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['R','O','S','V','B','A','K','P','c0','c1','c2','c3']) this.u[n] = g.getUniformLocation(p, n);
    this.tex = new Map();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.g = null; });
  }
  size(w, h) { const q = this.q = Math.min(devicePixelRatio || 1, 1.5); this.cv.width = Math.round(w*q); this.cv.height = Math.round(h*q); }
  shape(img) {
    const g = this.g; if (!g) return;
    let t = this.tex.get(img);
    if (!t) {
      const c = document.createElement('canvas'), k = 640 / Math.max(img.naturalWidth, img.naturalHeight);
      c.width = Math.round(img.naturalWidth*k); c.height = Math.round(img.naturalHeight*k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
      for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER, g.LINEAR],[g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
      this.tex.set(img, t);
    } else g.bindTexture(g.TEXTURE_2D, t);
  }
  colors(list) {
    const g = this.g; if (!g) return;
    list.forEach((h, i) => g.uniform3f(this.u['c'+i], ...[1,3,5].map(j => parseInt(h.substr(j, 2), 16) / 255)));
  }
  clear() { const g = this.g; if (g) { g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); } }
  draw(o) {
    const g = this.g, u = this.u, q = this.q; if (!g) return;
    this.clear();
    if (o.w < 2) return;
    g.uniform2f(u.R, this.cv.width, this.cv.height);
    g.uniform2f(u.O, o.x*q, o.y*q); g.uniform2f(u.V, o.tx*q, o.ty*q); g.uniform2f(u.B, o.bx*q, o.by*q);
    g.uniform2f(u.S, o.w*q/2, o.h*q/2); g.uniform1f(u.A, o.r); g.uniform1f(u.K, o.tk); g.uniform1f(u.P, o.p % 40);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}

/* Safari draws tilted elements a little off, so there the screen is drawn flat out of sight and laid onto the photo in thin strips. All iPhone browsers are Safari inside. */
const strips = /AppleWebKit/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent);
function lay(cv, flat, q, W, H, round) {
  const P = q.map(p => [p[0]*W, p[1]*H]), xs = P.map(p => p[0]), ys = P.map(p => p[1]), l = Math.min(...xs)-1, t = Math.min(...ys)-1, bw = Math.max(...xs)+1-l, bh = Math.max(...ys)+1-t;
  const k = Math.min(1.5, 1100/bw), cw = Math.round(bw*k), ch = Math.round(bh*k); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  Object.assign(cv.style, { left:l+'px', top:t+'px', width:bw+'px', height:bh+'px' });
  const [A, B, D, F] = P, e1 = [B[0]-D[0], B[1]-D[1]], e2 = [F[0]-D[0], F[1]-D[1]], s = [A[0]-B[0]+D[0]-F[0], A[1]-B[1]+D[1]-F[1]], d = e1[0]*e2[1] - e2[0]*e1[1], g = (s[0]*e2[1] - e2[0]*s[1])/d, h = (e1[0]*s[1] - s[0]*e1[1])/d;
  const at = (u, v) => { const z = g*u + h*v + 1; return [0, 1].map(i => (((B[i]-A[i]+g*B[i])*u + (F[i]-A[i]+h*F[i])*v + A[i])/z - (i ? t : l))*k); };
  const w = flat.width, hh = flat.height, x = cv.getContext('2d'), N = 48; x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,cw,ch); x.imageSmoothingQuality = 'high';
  if (round) { const f = flat.getContext('2d'); f.save(); f.setTransform(1,0,0,1,0,0); f.globalAlpha = 1; f.globalCompositeOperation = 'destination-in'; f.fillStyle = '#000'; f.beginPath(); f.roundRect(0,0,w,hh,round); f.fill(); f.restore(); }
  for (let i = 0; i < N; i++) { const a = at(i/N, 0), b = at((i+1)/N, 0), c = at(i/N, 1), sx = i*w/N, sw = Math.min(w/N + 1.5, w - sx), n = w/N; x.setTransform((b[0]-a[0])/n, (b[1]-a[1])/n, (c[0]-a[0])/hh, (c[1]-a[1])/hh, a[0], a[1]); x.drawImage(flat, sx, 0, sw, hh, 0, 0, sw, hh); }
}

/* Map a flat element onto four corners of a photo, like a screen seen at an angle */
function pin(el, w, h, q, W, H) {
  const [x0,y0,x1,y1,x2,y2,x3,y3] = q.flatMap(p => [p[0]*W, p[1]*H]);
  const dx1 = x1-x2, dx2 = x3-x2, sx = x0-x1+x2-x3, dy1 = y1-y2, dy2 = y3-y2, sy = y0-y1+y2-y3, d = dx1*dy2 - dx2*dy1;
  const g = (sx*dy2 - dx2*sy)/d, i = (dx1*sy - sx*dy1)/d;
  const a = x1-x0+g*x1, b = x3-x0+i*x3, c = y1-y0+g*y1, e = y3-y0+i*y3;
  el.style.transform = `matrix3d(${a/w},${c/w},0,${g/w},${b/h},${e/h},0,${i/h},0,0,1,0,${x0},${y0},0,1)`;
}

/* ---------- A stage: one color field, one machine at a time ---------- */
class Stage {
  constructor(box, cast, opts = {}) {
    Object.assign(this, { box, cast, q: [], i: 0, on: false, user: false, px: 0, py: 0, mx: 0, my: 0, time: 0, phase: 0, live: 0 }, opts);
    box.classList.add('stage');
    this.rib = new Ribbon(make('canvas', 'rib', box)); this.rib.cv.setAttribute('aria-hidden', 'true');
    this.s = { x:0, y:0, k:1, r:0, tx:0, ty:0, tk:1, sway:1 };
    this.c = { u:.5, v:.5, o:0, s:1 };
    for (const m of cast) this.build(m);
    this.cur = make('img', 'cur', box, { alt:'' });
    this.ring = make('i', 'ring', box);
    this.flash = make('i', 'flash', box);
    new ResizeObserver(() => this.fit()).observe(box);
    new IntersectionObserver(es => { this.on = es[es.length-1].isIntersecting; if (this.on && !this.started) this.begin(); }, { threshold:.15 }).observe(box);
    box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); this.px = clamp((e.clientX-b.left)/b.width*2-1,-1,1); this.py = clamp((e.clientY-b.top)/b.height*2-1,-1,1); this.hover = true; });
    box.addEventListener('pointerleave', () => { this.px = this.py = 0; this.hover = false; });
    stages.push(this);
  }
  build(m) {
    m.el = make('div', 'obj', this.box);
    m.back = make('div', 'back', m.el);
    if (m.still) { m.img = m.still; m.el.append(m.img); } else m.img = make('img', '', m.el, { src:`/brand/objects/${m.id}.webp`, alt:'', decoding:'async' });
    m.front = make('div', 'front', m.el);
    m.el.style.visibility = 'hidden';
    m.big = m.big || 1;
    m.setup?.(this, m);
    if (m.lay) { const d = m.draw; m.draw = () => { d(); m.lay(); }; m.lay(); }
  }
  get m() { return this.cast[this.i]; }
  fit() {
    const W = this.W = this.box.clientWidth, H = this.H = this.box.clientHeight; if (!W || !H) return;
    this.rib.size(W, H);
    for (const m of this.cast) {
      if (m.layout) Object.assign(m, m.layout(W/H));
      m.w = Math.min(m.wide*W, m.tall*H/m.ar); m.h = m.w*m.ar;
      m.el.style.width = m.w*m.big + 'px'; m.el.style.height = m.h*m.big + 'px';
      m.fit?.(m.w*m.big, m.h*m.big);
    }
    this.render();
  }
  async begin() {
    this.started = true;
    await Promise.all([font, ...this.cast.slice(0, 1).map(m => m.img.decode().catch(() => {}))]);
    this.fit(); this.box.classList.add('ready');
    if (calm) return this.settle();
    this.play();
  }
  /* Finished pose with nothing moving, for people who ask for less motion */
  settle() { this.show(0); this.shown = true; Object.assign(this.s, this.rest(this.m)); this.m.done?.(this, this.m); this.render(); }
  rest(m) { return { x:m.x||0, y:m.y||0, k:1, r:m.r||0, tx:(m.x||0)+(m.tail?.[0] ?? -.2), ty:(m.y||0)+(m.tail?.[1] ?? -.22), tk:m.tail?.[2] ?? .55, sway:1 }; }
  show(i) {
    this.i = i; const m = this.m;
    this.cast.forEach(o => o.el.style.visibility = o === m ? 'visible' : 'hidden');
    this.box.style.backgroundColor = C[m.bg];
    this.rib.colors(m.bands.map(b => C[b])); if (this.rib.g) this.rib.shape(m.img);
    this.cur.src = `/brand/marks/cursor-${m.cur || 'dark'}.svg`; this.c.o = 0;
    m.reset?.(this, m);
  }
  /* time */
  tw(d, f, e = E.io) { const p = new Promise((ok, no) => this.q.push({ t:0, d, f, e, ok, no })); p.catch(() => {}); return p; }
  wait(d) { return this.tw(d, () => {}); }
  to(d, goal, e) { const a = { ...this.s }; return this.tw(d, t => { for (const k in goal) this.s[k] = lerp(a[k], goal[k], t); }, e); }
  halt() { const q = this.q; this.q = []; q.forEach(t => t.no(HALT)); }
  run(f) { this.halt(); const id = this.job = {}; Promise.resolve().then(() => id === this.job && f()).catch(e => { if (e !== HALT) throw e; }); }
  play() { this.played = true; this.shown = false; this.run(async () => { await this.enter(this.i); await this.m.act?.(this, this.m); }); }
  /* Click a finished scene to watch it again */
  replay() { if (!paused && this.started && !this.q.length) this.play(); }
  async enter(i) {
    if (!this.shown || this.i !== i) this.show(i);
    this.shown = true;
    const m = this.m, r = this.rest(m), f = m.from || [-.75, -.7];
    await m.img.decode().catch(() => {});
    if (this.rib.g) this.rib.shape(m.img);
    Object.assign(this.s, { x:f[0], y:f[1], k:.03, r:r.r - .7*Math.sign(-f[0]||1), tx:f[0], ty:f[1], tk:.4, sway:0 });
    const a = { ...this.s };
    this.to(1.15, { x:r.x, k:r.k, r:r.r }, E.back);
    this.tw(1.15, t => this.s.y = lerp(a.y, r.y, t), E.out);
    this.tw(1.15, t => this.s.tk = lerp(1, .05, t), E.out);
    await this.wait(.85);
    this.to(1.1, { tx:r.tx, ty:r.ty, tk:r.tk, sway:1 }, E.io);
    await this.wait(.75);
  }
  /* Move the camera so a spot on the machine sits in the middle of the stage */
  zoom(d, u, v, k, dx = 0, dy = 0) {
    const m = this.m;
    return this.to(d, { k, r:0, x:dx - (u-.5)*m.w*k/this.W, y:dy - (v-.5)*m.h*k/this.H, tx:dx - (u-.5)*m.w*k/this.W - .15, ty:dy - (v-.5)*m.h*k/this.H - .3, tk:.7 });
  }
  /* cursor */
  async point(u, v, d = .7) {
    const c = this.c;
    if (!c.o) { c.u = u + .35; c.v = v + .5; this.tw(.15, t => c.o = t); }
    const a = c.u, b = c.v; await this.tw(d, t => { c.u = lerp(a, u, t); c.v = lerp(b, v, t); });
  }
  async click(part) {
    part?.classList.add('down');
    try { await this.tw(.08, t => this.c.s = lerp(1, .8, t)); this.live = 1; await this.wait(.07); }
    finally { part?.classList.remove('down'); this.c.s = 1; }
  }
  leave() { const c = this.c, u = c.u, v = c.v; return this.tw(.5, t => { c.u = u + t*.5; c.v = v + t*.8; c.o = 1 - t; }, E.in); }
  /* A piece of the photo that can move on its own: a key, a button, a reel */
  part(m, x, y, w, h, cls = '', tag = 'i') {
    const e = make(tag, 'part ' + cls, m.front), f = make('i', '', e);
    Object.assign(e.style, { left:x*100+'%', top:y*100+'%', width:w*100+'%', height:h*100+'%' });
    f.style.background = `url("${m.img.currentSrc || m.img.src}") ${x/(1-w)*100}% ${y/(1-h)*100}% / ${100/w}% ${100/h}%`;
    e.face = f; if (tag === 'button') e.type = 'button';
    return e;
  }
  screen(m, w, h, quad, cls = '') {
    const cv = make('canvas', 'screen ' + cls, m.front, { width:w, height:h }), prev = m.fit;
    if (strips) {
      const flat = make('canvas', '', null, { width:w, height:h }); let W, H; m.lay = () => W && lay(cv, flat, quad, W, H, { mono:12, crt:34, tube:34, tiny:22 }[cls]); cv.style.borderRadius = 0;
      m.fit = (a, b) => { prev?.(a, b); W = a; H = b; m.lay(); }; return flat.getContext('2d');
    }
    cv.style.width = w+'px'; cv.style.height = h+'px';
    m.fit = (W, H) => { prev?.(W, H); pin(cv, w, h, quad, W, H); };
    return cv.getContext('2d');
  }
  tick(dt) {
    this.time += dt; this.phase += dt*7;
    const e = 1 - Math.exp(-dt*5);
    this.mx += (this.px - this.mx)*e; this.my += (this.py - this.my)*e;
    for (const t of [...this.q]) {
      if (!this.q.includes(t)) continue;
      t.t += dt; const p = clamp(t.t / t.d); t.f(t.e(p));
      if (p >= 1) { this.q.splice(this.q.indexOf(t), 1); t.ok(); }
    }
    this.live = Math.max(0, this.live - dt*2.4);
    this.m.tick?.(dt, this, this.m);
    this.render();
  }
  render() {
    const { s, c, W, H, m } = this; if (!W || !m.w || !this.shown) return;
    const w = this.time, sx = s.sway*(Math.sin(w*.7)*.03 - this.mx*.2), sy = s.sway*(Math.cos(w*.55)*.03 - this.my*.18);
    const x = (.5 + s.x + s.sway*this.mx*.012)*W, y = (.5 + s.y + s.sway*(Math.sin(w*1.1)*.006 + this.my*.012))*H, k = Math.max(0, s.k);
    m.el.style.transform = `translate(${x - m.w*m.big/2}px,${y - m.h*m.big/2}px) rotate(${s.r}rad) scale(${k/m.big})`;
    const tx = (.5 + s.tx + sx)*W, ty = (.5 + s.ty + sy)*H;
    this.rib.draw({ x, y, r:s.r, w:m.w*k, h:m.h*k, tx, ty, tk:s.tk, bx:(x+tx)/2 - sy*W*.5, by:(y+ty)/2 + sx*H*.5, p:this.phase });
    const du = (c.u-.5)*m.w*k, dv = (c.v-.5)*m.h*k, cr = Math.cos(s.r), sr = Math.sin(s.r), cx = x + du*cr - dv*sr, cy = y + du*sr + dv*cr;
    this.cur.style.opacity = c.o; this.cur.style.transform = `translate(${cx}px,${cy}px) translate(-4.6%,-2.2%) scale(${c.s})`;
    this.ring.style.opacity = this.live; this.ring.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${.4 + (1-this.live)*1.3})`;
  }
}
let last = 0;
requestAnimationFrame(function loop(t) {
  const dt = Math.min(.05, (t - last)/1000); last = t;
  for (const s of stages) if (s.on && s.started && s.W && (!paused || s.user)) s.tick(dt);
  requestAnimationFrame(loop);
});

/* ---------- Hero machines ---------- */
const ibm = {
  id:'ibm-pc', ar:.662, wide:.84, tall:.84, big:2, bg:'signal', bands:['disk','paper','tab','toner'], x:.015, y:.05, tail:[-.2,-.3,.5], from:[-.6,-.75], cur:'dark',
  setup(st, m) {
    m.g = st.screen(m, 640, 480, [[.402,.106],[.588,.132],[.553,.446],[.379,.402]], 'crt');
    m.power = st.part(m, .953, .69, .027, .058);
    m.lamp = make('i', 'lamp', m.front); m.lamp.style.cssText = 'left:52.4%;top:73.6%;width:.8%;height:1%';
    m.draw = () => {
      const g = m.g, p = m.p; g.clearRect(0, 0, 640, 480); if (!p) return;
      const h = 480*clamp((p-.35)/.65)**.6 + 5, w = 640*clamp(p/.35);
      g.save(); g.beginPath(); g.rect(320-w/2, 240-h/2, w, h); g.clip();
      const r = g.createRadialGradient(320,240,20,320,240,420); r.addColorStop(0,'rgba(120,74,0,.62)'); r.addColorStop(1,'rgba(48,26,0,.35)'); g.fillStyle = r; g.fillRect(0,0,640,480);
      if (p < 1) { g.fillStyle = `rgba(255,236,190,${1-p})`; g.fillRect(0,0,640,480); }
      g.font = '108px "Jersey 10"'; g.textBaseline = 'top'; g.shadowColor = 'rgba(255,170,0,.75)'; g.shadowBlur = 16;
      const lines = m.text.split('\n');
      lines.forEach((l, i) => { g.fillStyle = i === 2 ? C.paper : C.tab; g.fillText(l, 48, 70 + i*112); });
      const end = lines[lines.length-1];
      if (m.t % 1 < .55) g.fillRect(54 + g.measureText(end).width, 70 + (lines.length-1)*112 + 25, 36, 66);
      g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 480; y += 6) g.fillRect(0, y, 640, 2);
      g.restore();
    };
  },
  reset(st, m) { m.p = 0; m.text = ''; m.t = 0; m.draw(); m.lamp.style.opacity = 0; },
  tick(dt, st, m) { if (m.p) { m.t += dt; m.draw(); } },
  done(st, m) { m.p = 1; m.text = 'What do you\nwant to make?'; m.draw(); },
  async act(st, m) {
    const type = async s => { for (const ch of s) { m.text += ch; m.t = 0; m.lamp.style.opacity = Math.random() > .5 ? 1 : 0; await st.wait(ch === ' ' ? .07 : .045); } m.lamp.style.opacity = 0; };
    await st.point(.967, .72, .8); await st.click(m.power);
    st.tw(.45, t => m.p = Math.max(.01, t), E.out); await st.wait(.35);
    st.leave(); await st.zoom(1.3, .482, .275, 3.1);
    await type('What do you\nwant to make?'); await st.wait(.35); await type('\n');
    for (const a of ['a website', 'an app', 'a game', 'a magazine']) {
      await type(a); await st.wait(.6);
      if (a !== 'a magazine') while (!m.text.endsWith('\n')) { m.text = m.text.slice(0, -1); m.t = 0; await st.wait(.022); }
    }
    await st.wait(.5); await st.to(1.1, st.rest(m)); await st.wait(1);
  },
};

const polaroid = {
  id:'sx70', ar:.967, wide:.6, tall:.66, bg:'tab', bands:['signal','paper','disk','toner'], x:.13, y:-.09, tail:[.2,-.3,.5], from:[.75,-.75], cur:'light',
  setup(st, m) {
    m.red = st.part(m, .106, .583, .07, .073, 'round');
    m.film = make('canvas', 'film', m.back, { width:352, height:420 });
    m.shade = 1; m.out = 0;
    m.paint = () => {
      const g = m.film.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0,0,352,420);
      g.save(); g.beginPath(); g.rect(24,78,304,318); g.clip(); g.fillStyle = C.disk; g.fillRect(24,78,304,318);
      g.fillStyle = `rgba(38,58,54,${m.shade})`; g.fillRect(24,78,304,318); g.restore();
    };
    m.fit = (W, H) => { m.W = W; m.H = H; m.place(); };
    m.place = () => {
      if (!m.W) return;
      const ux = .455*m.W, uy = .092*m.H, vx = -.36*m.W, vy = .205*m.H, x0 = .055*m.W - vx*(1-m.out), y0 = .868*m.H - vy*(1-m.out);
      m.film.style.transform = `matrix(${ux/352},${uy/352},${vx/420},${vy/420},${x0},${y0})`;
      m.film.style.visibility = m.out > .01 ? '' : 'hidden';
    };
  },
  reset(st, m) { m.out = 0; m.shade = 1; m.paint(); m.place(); },
  done(st, m) { m.out = 1; m.shade = 0; m.paint(); m.place(); },
  async act(st, m) {
    await st.point(.141, .62, .8); await st.click(m.red);
    st.tw(.4, t => st.flash.style.opacity = (1-t)*.8, E.out);
    await st.wait(.3); st.leave();
    const r = st.s.r; await st.tw(1.5, t => { m.out = t; m.place(); st.s.r = r + (t < 1 ? Math.sin(t*190)*.004 : 0); }, E.lin);
    await st.tw(2.4, t => { m.shade = 1 - t; m.paint(); }, E.lin);
    await st.wait(1.5);
  },
};

/* Opening a row closes the one above it: keep the row you clicked where it was on screen */
document.querySelectorAll('details[name]>summary').forEach(s => s.addEventListener('click', () => { const y = s.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy({ top:s.getBoundingClientRect().top - y, behavior:'instant' })); }));

/* brand/js/book.js and brand/js/sam.js build on this */
window.Lab = { C, E, $, make, clamp, lerp, calm, HALT, Stage, machines:{ ibm, polaroid }, pause(v) { paused = v; document.documentElement.classList.toggle('paused', v); } };
})();
