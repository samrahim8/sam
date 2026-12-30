/* Sam's own page: one machine per job, each acting out what the job was.
   The engine (stage, ribbon, cursor, screens) is brand/js/lab.js, loaded first. */
(() => {
const { C, E, $, make, clamp, lerp, calm, Stage, machines, pause, Book, ease } = window.Lab;
const px = z => `${z}px "Jersey 10"`;
const say = (g, s, x, y, z, c, al = 'left') => { g.font = px(z); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const go = (t, a, d) => E.out(clamp((t-a)/d));
const scan = (g, w, h, a = .2) => { g.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5); };

/* ---------- Hero: the IBM PC types what Sam makes ---------- */
const ibm = { ...machines.ibm, bg:'disk', bands:['signal','paper','tab','toner'], cur:'hand',
  done(st, m) { m.p = 1; m.text = 'I build things\nyou can\nexperience.'; m.draw(); },
  async act(st, m) {
    const type = async s => { for (const ch of s) { m.text += ch; m.t = 0; m.lamp.style.opacity = Math.random() > .5 ? 1 : 0; await st.wait(ch === ' ' ? .07 : .045); } m.lamp.style.opacity = 0; };
    await st.point(.967, .72, .8); await st.click(m.power);
    st.tw(.45, t => m.p = Math.max(.01, t), E.out); await st.wait(.35);
    st.leave(); await st.zoom(1.3, .482, .275, 3.1);
    await type('I build things\nyou can'); await st.wait(.3); await type('\n');
    for (const a of ['hold.', 'visit.', 'experience.']) {
      await type(a); await st.wait(.8);
      if (a !== 'experience.') while (!m.text.endsWith('\n')) { m.text = m.text.slice(0, -1); m.t = 0; await st.wait(.03); }
    }
    await st.wait(.5); await st.to(1.1, st.rest(m)); await st.wait(1);
  } };

/* ---------- The Extra Times: the typewriter prints Issue 02, then the paper opens and you turn the pages ---------- */
const paper = {
  id:'selectric', ar:.784, tall:2, layout:a => a < 1.15 ? { wide:.72, y:.255 } : { wide:.56, y:.27 }, bg:'disk', bands:['signal','paper','tab','toner'], tail:[-.3,-.16,.5], from:[-.8,.5], cur:'hand',
  setup(st, m) {
    const W = 720, H = 950, g = (m.sheet = make('canvas', 'sheet', m.front, { width:W, height:H })).getContext('2d');
    m.sheet.style.cssText = 'left:22%;width:56%;bottom:81%;transform-origin:50% 50%';
    /* without WebGL the paper still lifts off the roller, it just stays closed */
    m.lift = k => { const e = m.sheet.style; e.zIndex = k ? 5 : ''; e.transform = k ? `translateY(${21*k}%) scale(${1+.42*k})` : ''; e.filter = k ? `drop-shadow(0 ${.5*k}em ${.8*k}em rgba(17,17,15,.45))` : ''; };
    for (const a of [[.2,.128,.6,.011],[.291,.112,.041,.038],[.65,.112,.041,.038]]) st.part(m, ...a);
    m.keys = {}; [['QWERTYUIOP',.237,.0524,.66],['ASDFGHJKL',.248,.0533,.717],['ZXCVBNM',.27,.0545,.773]].forEach(([r, x, d, y]) => [...r].forEach((k, i) => m.keys[k] = st.part(m, x+i*d-.02, y-.025, .04, .05, 'key')));
    const O = '/brand/objects/extra-times-02-', pic = new Image(); pic.src = O+'cover.webp'; pic.onload = () => m.draw(); m.f = 0;
    m.draw = () => {
      const top = H*(1-m.f); g.clearRect(0,0,W,H); if (m.f <= 0) return;
      if (!pic.complete || !pic.naturalWidth) return; g.drawImage(pic, 0, top, W, H);
      if (m.f < 1) { const v = g.createLinearGradient(0,H-40,0,H); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,.28)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = v; g.fillRect(0,Math.max(H-40,top),W,H); g.globalCompositeOperation = 'source-over'; }
    };
    m.tap = ch => { const k = m.keys[ch.toUpperCase()]; if (k) { k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 90); } };

    /* the paper itself. a: off the roller, b: open in the middle, c: closer, to read the back page, page: leaves turned */
    const b = m.book = new Book(make('canvas', 'book', st.box)); m.a = m.b = m.c = m.page = 0; m.grip = null;
    m.fit = () => { b.size(st.W, st.H); m.paint(); };
    m.load = () => b.load([O+'cover.webp', O+'p02-03.webp', O+'p04-05.webp', O+'p06-07.webp', O+'back.webp']);
    const mix = (p, q, k) => { const o = {}; for (const n in p) o[n] = lerp(p[n], q[n], k); return o; };
    m.paint = () => {
      const on = b.ready && b.g && m.a > 0; b.cv.style.visibility = on ? 'visible' : 'hidden'; m.sheet.style.visibility = on ? 'hidden' : ''; if (!on || !st.W) return;
      const s = st.s, W = st.W, H = st.H, x = (.5 + s.x + s.sway*st.mx*.012)*W, y = (.5 + s.y + s.sway*(Math.sin(st.time*1.1)*.006 + st.my*.012))*H, h = .56*m.w*950/720, top = y - m.h/2 + .19*m.h;
      const slot = { cx:x, cy:top - h/2, h, asp:1.32, rot:0 }, front = { cx:x, cy:(.5 + m.y)*H - m.h/2 + .19*m.h - .29*h, h:h*1.42, asp:1.32, rot:0 };
      const pw = Math.min(W*(W < 520 ? .485 : .456), H*.86/1.295), open = { cx:W/2, cy:H*(W < 520 ? .46 : .49), h:pw*1.295, asp:1.295, rot:0 };
      const back = { cx:W/2, cy:open.cy, h:Math.min(H*(W < 520 ? .8 : .9), W*.84*1.327), asp:1.327, rot:0 };
      const o = mix(mix(mix(slot, front, m.a), open, m.b), back, m.c), t = .05*m.b; o.tx = -st.mx*t; o.ty = -st.my*t;
      b.pose(o); b.draw();
      if (m.grip) { const [X, Y] = b.spot(m.grip.i, .96, .9), c = st.c; c.u = .5 + (X-x)/m.w; c.v = .5 + (Y-y)/m.h; }
      m.nav();
    };
    /* The typewriter drops out of the way while the paper is open */
    const down = () => ({ y:m.y + .72, ty:m.y + .5 }), rest = () => { const r = st.rest(m); return { y:r.y, ty:r.ty }; };
    m.away = v => { const f = { ...st.s }, d = down(), r = rest(); return k => { st.s.y = lerp(f.y, v ? d.y : r.y, k); st.s.ty = lerp(f.ty, v ? d.ty : r.ty, k); }; };
    m.turn = async (dir, d = 1.25, hand = false) => {
      const i = dir > 0 ? m.page : m.page - 1, l = b.leaf[i]; if (!l) return;
      if (l.t === 0 || l.t === 1) l.dir = dir;
      const t0 = l.t, t1 = dir > 0 ? 1 : 0, b0 = m.b, c0 = m.c, first = i === 0, mv = first ? m.away(dir > 0) : null; m.page += dir;
      if (hand) { m.grip = { i }; st.tw(.18, k => st.c.o = k); }
      await st.tw(d*Math.max(.35, Math.abs(t1 - t0)), k => { l.t = lerp(t0, t1, k); if (first) { m.b = lerp(b0, t1, E.io(k)); mv(E.io(k)); } if (dir < 0 && c0) m.c = lerp(c0, 0, E.io(clamp(k*1.6))); if (hand && k > .72) st.c.o = 1 - (k-.72)/.28; }, ease);
      l.t = t1; m.grip = null; if (hand) st.c.o = 0;
      if (dir > 0 && i === 3) await st.tw(.95, k => m.c = k, E.io);
    };
    /* All the pages fall shut, one after another, and the paper goes back in front of the typewriter */
    m.shut = async () => {
      const c0 = m.c, b0 = m.b, mv = m.away(false), from = b.leaf.map(l => l.t), n = from.filter(t => t > 0).length; b.leaf.forEach(l => { if (l.t === 1) l.dir = -1; }); m.page = 0;
      const D = .75 + .14*n; await st.tw(D, k => { const T = k*D; m.c = c0*(1 - E.io(clamp(T/.6))); b.leaf.forEach((l, i) => { if (from[i]) l.t = from[i]*(1 - ease((T - (n-1-i)*.14)/.75)); }); const z = E.io(clamp((T - .25)/(D - .25))); m.b = b0*(1 - z); mv(z); }, E.lin);
      b.leaf.forEach(l => { l.t = 0; l.dir = 1; }); m.b = m.c = 0;
    };

    /* Visitors: drag a page, press either half, or use the arrows */
    const bar = make('div', 'turns', st.box), arrow = (n, d) => make('button', '', bar, { type:'button', ariaLabel:n, innerHTML:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` });
    const prev = arrow('Previous page', 'M14 4l-8 8 8 8v-5h6v-6h-6z'), next = arrow('Next page', 'M10 4l8 8-8 8v-5H4v-6h6z');
    m.nav = () => { bar.classList.toggle('on', !!b.ready && m.a === 1); prev.toggleAttribute('aria-disabled', !m.page); };
    const take = f => { st.user = true; st.live = 0; st.c.o = 0; m.grip = null; st.run(f); };
    /* finish whatever was in the air */
    const land = async () => {
      if (m.f < 1) { m.f = 1; m.draw(); } const r = st.rest(m), s = { ...st.s }, a0 = m.a, up = b.leaf.map(l => [l, l.t, l.t > .5 ? 1 : 0]).filter(([, t, z]) => t !== z), c0 = m.c, b0 = m.b;
      m.page = b.leaf.filter(l => l.t > .5).length; const o = m.page ? 1 : 0, c1 = m.page === 4 && !up.length && m.c > .5 ? 1 : 0, mv = m.away(o);
      if (up.length || m.a < 1 || m.b !== o || m.c !== c1 || s.k !== 1) await st.tw(.3, k => { for (const n of ['x','k','r','tx','tk','sway']) st.s[n] = lerp(s[n], r[n], k); mv(k); m.a = lerp(a0, 1, k); m.b = lerp(b0, o, k); m.c = lerp(c0, c1, k); up.forEach(([l, t, z]) => l.t = lerp(t, z, k)); }, E.io);
      m.a = 1;
    };
    const still = p => { m.page = p; m.a = 1; m.f = 1; m.b = p ? 1 : 0; m.c = p === 4 ? 1 : 0; b.leaf.forEach((l, i) => l.t = i < p ? 1 : 0); m.away(p > 0)(1); m.paint(); st.render(); };
    m.step = async dir => {
      if (!await m.load() || !b.g) return; if (calm) return still(dir > 0 ? (m.page + 1) % 5 : Math.max(0, m.page - 1));
      take(async () => { await land(); if (dir > 0) await (m.page === 4 ? m.shut() : m.turn(1, 1)); else if (m.page) await m.turn(-1, 1); });
    };
    prev.onclick = e => { e.stopPropagation(); m.step(-1); }; next.onclick = e => { e.stopPropagation(); m.step(1); };
    let d = null; const box = st.box; box.classList.add('grab');
    const half = e => e.clientX - box.getBoundingClientRect().left > st.W/2 ? 1 : -1;
    box.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.turns') || !b.ready || m.a < 1) return; d = { x:e.clientX, y:e.clientY, id:e.pointerId, go:false, lx:e.clientX, lt:e.timeStamp, v:0 }; });
    box.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x;
      if (!d.go) {
        if (Math.abs(dx) < 7 || calm) return; d.go = true; const dir = d.dir = dx < 0 ? 1 : -1; try { box.setPointerCapture(d.id); } catch {}
        st.user = true; st.run(async () => {}); st.c.o = 0; m.grip = null; m.page = b.leaf.filter(l => l.t > .5).length; b.leaf.forEach(l => { if (l.t > 0 && l.t < 1) l.t = l.t > .5 ? 1 : 0; });
        d.i = dir > 0 ? m.page : m.page - 1; d.l = b.leaf[d.i]; if (!d.l) { d = null; return; } d.l.dir = dir; d.c = m.c; d.mv = d.i === 0 ? m.away(dir > 0) : null; if (d.i) m.b = 1;
      }
      const k = clamp((Math.abs(dx) - 7)*(Math.sign(dx) === -d.dir ? 1 : 0)/(b.pw*(d.i === 0 && d.dir > 0 ? 1.1 : 1.7)));
      d.k = k; d.l.t = d.dir > 0 ? k*.985 + .005 : 1 - k*.985 - .005; if (d.mv) { m.b = d.dir > 0 ? k : 1 - k; d.mv(k); } if (d.dir < 0) m.c = d.c*(1 - clamp(k*2.5));
      d.v = (e.clientX - d.lx)/Math.max(1, e.timeStamp - d.lt); d.lx = e.clientX; d.lt = e.timeStamp;
    });
    const up = e => {
      if (!d || e.pointerId !== d.id) return; const q = d; d = null;
      if (!q.go) { if (e.type === 'pointerup' && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 8) m.step(!m.page || m.page === 4 ? 1 : half(e)); return; }
      const on = e.type === 'pointerup' && (q.k > .4 || -q.v*q.dir > .35);
      take(async () => { if (on) await m.turn(q.dir, .9); else { m.page += q.dir; await m.turn(-q.dir, .7); if (q.dir < 0 && q.i === 3) await st.tw(.5, k => m.c = k, E.io); } });
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    m.shutNow = () => { m.a = m.b = m.c = m.page = 0; m.grip = null; b.leaf.forEach(l => { l.t = 0; l.dir = 1; }); bar.classList.remove('on'); };
    if (calm) m.load().then(ok => ok && still(0));
  },
  reset(st, m) { m.f = 0; m.lift(0); m.shutNow(); m.draw(); m.paint(); }, done(st, m) { m.f = 1; m.draw(); if (m.book.ready) { m.a = 1; m.paint(); } else m.lift(1); },
  tick(dt, st, m) { m.paint(); },
  async act(st, m) {
    const job = st.job, ready = Promise.race([m.load(), new Promise(r => setTimeout(r, 14000, false))]);
    await st.point(.5, .84, .7); await st.click(); st.leave();
    const t = 'The Extra Times', y = st.s.y;
    for (let i = 0; i < t.length; i++) { m.tap(t[i]); m.f = .2*(i+1)/t.length; m.draw(); st.s.y = y + (i % 2)*.003; await st.wait(.085); }
    await st.wait(.35); await st.tw(2.4, k => { m.f = lerp(.2, 1, k); m.draw(); st.s.y = y + (k < 1 ? Math.sin(k*160)*.002 : 0); }, E.io);
    await st.wait(.3); const ok = await ready; if (job !== st.job) return;
    if (!ok) { await st.tw(.75, k => m.lift(k), E.io); return st.wait(1); }
    await st.tw(.75, k => m.a = k, E.io); m.a = 1; await st.wait(.7);
    for (let i = 0; i < 4; i++) { await m.turn(1, i ? 1.25 : 1.4, true); await st.wait(i === 3 ? 1.9 : 1.15); }
    await m.shut(); await st.wait(.6);
  },
};

/* ---------- Advisory: each current project acted out. Tap one in the list, or let it play through ---------- */
const GR = '#a6ffb8', gr = a => `rgba(150,255,172,${a})`;
const rnd = (() => { let s = 7; return () => (s = (s*16807) % 2147483647)/2147483647; })();
const box4 = (g, x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));

/* An empty stadium fills up, seat by seat, then does the wave */
const crowd = []; for (let r = 0; r < 9; r++) { const z = 8 + r*.95, step = z*1.95, n = Math.ceil(560/step); for (let i = 0; i < n; i++) { const x = 256 + (i - (n-1)/2)*step + (r % 2)*step*.5, c = (x-256)/256; crowd.push({ x, y:92 + r*21.5 - c*c*(30 - r*2.4), z, at:.7 + rnd()*2.9 + Math.abs(c)*.4, f:rnd()*60 }); } }
function stadium(g, t) {
  const on = t < .12 ? 0 : t < .2 ? 1 : t < .3 ? .2 : 1;
  for (const s of [-1, 1]) { const x = 256 + s*226; g.fillStyle = gr(.35); box4(g, x-2, 40, 4, 250);
    g.fillStyle = gr(.1*on); g.beginPath(); g.moveTo(x-18, 30); g.lineTo(x+18, 30); g.lineTo(256 - s*150, 384); g.lineTo(256 + s*60, 384); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = on ? gr(.25 + .75*on) : gr(.2); box4(g, x-19 + (i % 3)*13, 14 + (i > 2)*12, 11, 9); } }
  const wave = t > 4.1 ? ((t - 4.1)*330) % 900 - 90 : -999;
  for (const p of crowd) {
    g.fillStyle = gr(.2); box4(g, p.x - p.z*.45, p.y + p.z*.7, p.z*.9, p.z*.35); if (t < p.at) continue;
    const k = E.back(clamp((t - p.at)/.28)), d = Math.abs(p.x - wave), up = d < 62 ? Math.cos(d/62*Math.PI/2) : 0, y = p.y - up*p.z*.9 + (1-k)*p.z;
    g.fillStyle = up > .25 ? '#eafff0' : gr(.78); box4(g, p.x - p.z*.24, y - p.z*.55, p.z*.5, p.z*.5*k); box4(g, p.x - p.z*.42, y, p.z*.86, p.z*.82*k);
    if (up > .25) { box4(g, p.x - p.z*.56, y - p.z*.75, p.z*.2, p.z*.9); box4(g, p.x + p.z*.38, y - p.z*.75, p.z*.2, p.z*.9); }
    if (t > 2.2 && (t*9 + p.f*7.3) % 60 < .35) { g.fillStyle = '#fff'; box4(g, p.x - 7, y - 3, 14, 3); box4(g, p.x - 1.5, y - 8.500, 3, 14); }
  }
  g.fillStyle = '#0c1a11'; g.beginPath(); g.moveTo(-10, 384); g.lineTo(-10, 262); g.quadraticCurveTo(256, 332, 522, 262); g.lineTo(522, 384); g.fill();
  g.fillStyle = gr(.13 + .12*on); g.fill(); g.strokeStyle = GR; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, 262); g.quadraticCurveTo(256, 332, 522, 262); g.stroke();
}

/* An email spins away and comes back as a front page, then the press runs */
function email(g, t) {
  g.fillStyle = GR; box4(g, -180, -132, 360, 264); g.fillStyle = '#0d2015'; box4(g, -175, -100, 350, 227);
  say(g, 'Newsletter', -166, -115, 34, '#0d2015'); for (let i = 0; i < 3; i++) box4(g, 118 + i*18, -121, 12, 12);
  const k = i => clamp((t - .35 - i*.09)/.25); g.fillStyle = GR;
  box4(g, -154, -80, 190*k(0), 20); [[-46,300],[-30,280],[-14,306]].forEach(([y, w], i) => box4(g, -154, y, w*k(i+1), 7));
  g.fillStyle = gr(.35); box4(g, -154, 8, 142*k(5), 100); g.fillStyle = GR; [12,28,44].forEach((y, i) => box4(g, 6, y, [146,120,138][i]*k(6+i), 7)); box4(g, 6, 74, 104*k(9), 32);
  if (k(9) === 1) say(g, 'Read more', 58, 91, 26, '#0d2015', 'center');
}
function front(g) {
  g.fillStyle = '#c9ffd4'; box4(g, -128, -166, 256, 332); const D = '#0d2015'; g.fillStyle = D; box4(g, -116, -154, 232, 3); say(g, 'The Newsletter', 0, -130, 46, D, 'center'); g.fillStyle = D; box4(g, -116, -109, 232, 5); box4(g, -116, -100, 232, 2);
  box4(g, -116, -88, 232, 18); box4(g, -116, -64, 176, 18);
  box4(g, -116, -36, 148, 100); g.fillStyle = '#c9ffd4'; for (let y = 0; y < 10; y++) for (let x = 0; x < 15; x++) { const z = clamp(1 - Math.hypot(x-10, y-3.5)/7)*8; if (z > 1) box4(g, -111 + x*9.6 + (8-z)/2, -31 + y*9.4 + (8-z)/2, z, z); }
  g.fillStyle = D; for (let i = 0; i < 13; i++) box4(g, 42, -36 + i*8, i % 5 === 4 ? 46 : 74, 3); for (let c = 0; c < 3; c++) for (let i = 0; i < 11; i++) box4(g, -116 + c*79, 76 + i*8, (i + c) % 6 === 5 ? 44 : 74, 3);
}
function newspaper(g, t) {
  g.save(); const turn = clamp((t - 1.75)/1.7), out = turn < .5;
  if (t < 3.45) {
    for (let i = 0; i < 18 && turn; i++) { const a = i/18*Math.PI*2 + turn*2, q = (turn*2.4 + i*.37) % 1; g.strokeStyle = gr(.35*Math.sin(turn*Math.PI)); g.lineWidth = 3; g.beginPath(); g.moveTo(256 + Math.cos(a)*(60 + q*180), 192 + Math.sin(a)*(60 + q*180)); g.lineTo(256 + Math.cos(a)*(100 + q*220), 192 + Math.sin(a)*(100 + q*220)); g.stroke(); }
    const z = out ? E.out(clamp(t/.35))*(1 - .92*E.in(turn*2)) : .08 + .97*E.out((turn-.5)*2); g.translate(256, 192); g.rotate(out ? E.in(turn*2)*Math.PI*3 : (1 - E.out((turn-.5)*2))*-Math.PI*3); g.scale(z, z); out ? email(g, t) : front(g);
  } else {
    const q = E.io(clamp((t - 4)/.6)), z = lerp(1.05, .8, q), n = Math.max(0, Math.min(11, Math.floor((t - 4.6)/.2))), dn = clamp(((t - 4.6)/.2) % 1), hit = t < 3.7 ? Math.sin((t-3.45)*70)*5*(1 - (t-3.45)/.25) : 0;
    g.translate(256 + hit, 192 + 4*q); g.scale(z, z);
    for (let i = 0; i < n; i++) { const o = (n - i)*4.5; g.fillStyle = i % 2 ? gr(.75) : gr(.4); box4(g, -128 + o, -166 + o - n*2, 256, 332); g.fillStyle = '#0d2015'; g.fillRect(-128 + o + 254, -166 + o - n*2, 2, 332); }
    g.translate(0, -n*2); front(g); if (t > 4.6 && n < 11) { g.translate(0, -430*(1 - dn*dn)); front(g); }
  }
  g.restore();
}

/* New members walk in, and the lights come on */
const WIN = []; for (let f = 0; f < 3; f++) for (let c = 0; c < 6; c++) WIN.push([112 + c*49, 74 + f*56]);
const ORDER = [13,4,8,16,1,11,6,15,3,9,17,0,12,7,5,14,2,10];
function members(g, t) {
  const FL = 338, DX = 256, GAP = .24, WALK = 1.35; g.fillStyle = gr(.8); g.fillRect(0, FL, 512, 4);
  for (let i = 0; i < 26; i++) { g.fillStyle = gr(.25 + .3*Math.sin(t*2 + i)**2); box4(g, (i*97) % 512, 8 + (i*41) % 46, 3, 3); }
  g.fillStyle = '#12301d'; box4(g, 92, 56, 328, FL-56); g.strokeStyle = GR; g.lineWidth = 4; g.strokeRect(92, 56, 328, FL-56); g.fillStyle = GR; box4(g, 82, 48, 348, 9);
  const inside = clamp((t - .3 - WALK)/GAP, 0, 99);
  WIN.forEach(([x, y], i) => { const k = ORDER.indexOf(i), a = clamp((inside - k)*2.2), blink = a > 0 && a < .5 ? .5 : a; g.fillStyle = a ? gr(.18 + .72*blink) : '#0a1a10'; box4(g, x, y, 41, 42); g.strokeStyle = gr(.55); g.lineWidth = 2; g.strokeRect(x, y, 41, 42);
    if (a) { const b = Math.abs(Math.sin(t*4.2 + i*1.7))*4*a, h = 24 - (i % 3)*2; g.fillStyle = '#0c2114'; box4(g, x + 14, y + 42 - h - b, 13, 12); box4(g, x + 9, y + 42 - h + 13 - b, 23, h - 13 + b); } });
  const near = Math.max(0, ...Array.from({ length:19 }, (_, i) => { const q = (t - .3 - i*GAP)/WALK; return q > .72 && q < 1.12 ? 1 : 0; })); members.open = lerp(members.open || 0, near, .25);
  g.fillStyle = gr(.92); box4(g, DX-33, 266, 66, FL-266); g.fillStyle = '#12301d'; const dw = 31*(1 - .85*members.open); box4(g, DX-32, 268, dw, FL-268); box4(g, DX+32-dw, 268, dw, FL-268); g.strokeStyle = GR; g.lineWidth = 3; g.strokeRect(DX-33, 266, 66, FL-266);
  g.fillStyle = GR; box4(g, DX-62, 238, 124, 26); say(g, 'Members', DX, 252, 34, '#0d2015', 'center');
  for (let i = 0; i < 18; i++) { const q = (t - .3 - i*GAP)/WALK; if (q < 0 || q > 1) continue; const s = i % 2 ? 1 : -1, x = DX + s*(290*(1-q)), leg = Math.sin(t*17 + i)*6, b = Math.abs(Math.sin(t*17 + i))*2, y = FL - 2; g.fillStyle = '#eafff0'; g.globalAlpha = clamp((1-q)*9); box4(g, x-7, y-50-b, 14, 13); box4(g, x-10, y-35-b, 20, 20); box4(g, x-5+leg-3, y-16, 7, 16); box4(g, x+2-leg-3, y-16, 7, 16); g.globalAlpha = 1; }
}
const SCENES = { stadium:[stadium, 7.6], newspaper:[newspaper, 8], members:[members, 8] };
const advice = {
  id:'apple-iic', ar:1.0316, wide:.84, tall:.9, big:1.9, bg:'tab', bands:['disk','paper','signal','toner'], x:.02, y:.02, tail:[.24,-.24,.5], from:[.75,-.7], cur:'hand',
  setup(st, m) {
    const W = 512, H = 384, g = m.g = st.screen(m, W, H, [[.211,.103],[.624,.073],[.655,.397],[.249,.449]], 'crt'), glow = make('canvas', '', null, { width:128, height:96 }), k = glow.getContext('2d');
    const list = [...st.row.querySelectorAll('[data-scene]')], names = list.length ? list.map(b => b.dataset.scene) : ['stadium'];
    m.at = 0; m.s = 0; m.p = 0; m.hold = false;
    m.draw = () => {
      g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.fillStyle = '#0a150e'; g.fillRect(0,0,W,H); const r = g.createRadialGradient(W/2,H/2,20,W/2,H/2,340); r.addColorStop(0,'rgba(60,150,86,.42)'); r.addColorStop(1,'rgba(10,30,16,.15)'); g.fillStyle = r; g.fillRect(0,0,W,H);
      if (!m.p) return scan(g, W, H);
      const h = H*m.p; g.save(); g.beginPath(); g.rect(0, (H-h)/2, W, h); g.clip(); SCENES[names[m.at]][0](g, m.s); g.restore();
      k.drawImage(g.canvas, 0, 0, 128, 96); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .38; g.drawImage(glow, -4, -4, W+8, H+8); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (m.p < 1) { g.fillStyle = gr(1 - m.p); g.fillRect(0, (H-h)/2, W, h); } scan(g, W, H, .22);
    };
    m.mark = () => list.forEach((b, i) => { b.setAttribute('aria-pressed', i === m.at && m.p > 0); b.style.setProperty('--p', i === m.at ? (m.hold || calm ? 1 : clamp(m.s/SCENES[names[i]][1])) : 0); });
    m.go = i => { m.at = i; m.s = calm ? 6.4 : 0; m.p = calm ? 1 : .02; m.draw(); m.mark(); };
    m.look = d => st.zoom(d, .435, .255, 1.75);
    m.next = () => m.go((m.at+1) % names.length);
    const take = i => { m.hold = true; if (!calm && !st.user) { st.user = true; st.c.o = 0; st.run(() => m.look(.6)); } m.go(i); const top = st.box.getBoundingClientRect().top; if (innerWidth < 820 && top < 0) scrollBy({ top:top - 12, behavior:calm ? 'auto' : 'smooth' }); };
    list.forEach((b, i) => b.addEventListener('click', () => take(i))); m.tap = () => take((m.at+1) % names.length); m.end = () => SCENES[names[m.at]][1];
  },
  reset(st, m) { if (!m.hold) { m.at = 0; m.s = 0; m.p = 0; } m.draw(); m.mark(); }, done(st, m) { m.go(m.at); },
  tick(dt, st, m) { if (!m.p) return; m.p = Math.min(1, m.p + dt*4.5); m.s += dt; if (m.s > m.end() && !m.hold) m.next(); m.draw(); m.mark(); },
  async act(st, m) { if (st.user) { if (!m.p) m.go(m.at); return m.look(.8); } await st.wait(.3); await st.point(.62, .86, .8); await st.click(); st.leave(); m.go(m.at); await m.look(1.1); },
};

/* ---------- Message me: what you type shows up on the Macintosh, and Send sends it off in stripes ---------- */
const note = $('#note'), area = note.elements.message, mail = note.elements.email, status = $('.sent', note);
const letter = {
  id:'mac-plus', ar:1.079, wide:.8, tall:.94, big:3, bg:'tab', bands:['signal','paper','disk','toner'], y:.01, tail:[-.24,-.18,.5], from:[-.75,.7], cur:'hand',
  setup(st, m) {
    const W = 512, H = 342, g = m.g = st.screen(m, W, H, [[.482,.105],[.814,.114],[.8,.334],[.472,.316]], 'mono'), K = '#000';
    const grey = (() => { const c = make('canvas', '', null, { width:4, height:4 }), k = c.getContext('2d'); k.fillStyle = K; k.fillRect(0,0,2,2); k.fillRect(2,2,2,2); return g.createPattern(c, 'repeat'); })();
    m.t = 0; m.open = 0; m.hi = ''; m.say = ''; m.fold = 0;
    const wrap = (s, z) => { g.font = px(z); const out = []; for (const line of s.split('\n')) { let l = ''; for (let w of line.split(' ')) { while (g.measureText(w).width > 424) { let n = w.length; while (g.measureText(w.slice(0, n)).width > 424) n--; if (l) out.push(l); l = ''; out.push(w.slice(0, n)); w = w.slice(n); } const q = l ? l+' '+w : w; if (g.measureText(q).width > 424 && l) { out.push(l); l = w; } else l = q; } out.push(l); } return out; };
    m.draw = () => {
      g.fillStyle = '#fff'; g.fillRect(0,0,W,H); g.fillStyle = grey; g.fillRect(0,0,W,H);
      if (m.say) { g.fillStyle = K; g.fillRect(56,98,400,146); g.fillStyle = '#fff'; g.fillRect(60,102,392,138); g.fillStyle = K; g.fillRect(65,107,382,128); g.fillStyle = '#fff'; g.fillRect(67,109,378,124); const l = m.say.split('\n'); l.forEach((s, i) => say(g, s, 256, 173 + (i - (l.length-1)/2)*42, 50, K, 'center')); return; }
      const o = E.out(m.open)*(1 - m.fold); if (o <= .01) return; g.save(); g.translate(256*(1-o), 171*(1-o)); g.scale(o, o);
      g.fillStyle = K; g.fillRect(14,12,486,322); g.fillStyle = '#fff'; g.fillRect(17,15,478,314); g.fillStyle = K; for (let i = 0; i < 6; i++) g.fillRect(22, 20+i*5, 468, 2); g.fillRect(17,51,478,3); g.fillStyle = '#fff'; g.fillRect(186,17,140,33); say(g, 'To: Sam', 256, 34, 38, K, 'center');
      const s = area.value || m.hi; let z = 64, l = wrap(s, z), fit = q => Math.floor(262/(q*.8)); while (z > 38 && l.length > fit(z)) l = wrap(s, z -= 4); const show = l.slice(-fit(z));
      show.forEach((q, i) => say(g, q, 36, 60 + z*.5 + i*z*.8, z, K)); g.font = px(z); if (m.t % 1 < .55) g.fillRect(40 + g.measureText(show[show.length-1]).width, 60 + z*.5 + (show.length-1)*z*.8 - z*.34, 5, z*.66);
      g.restore();
    };
    const cv = make('canvas', 'fly', st.box), x = cv.getContext('2d'); m.air = 0;
    const at = t => { const P = [[.5,.46],[.12,.95],[.3,-.35],[1.25,.02]], u = 1-t, f = i => u*u*u*P[0][i] + 3*u*u*t*P[1][i] + 3*u*t*t*P[2][i] + t*t*t*P[3][i]; return [f(0)*st.W, f(1)*st.H]; };
    m.sky = () => {
      const q = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(st.W*q) || cv.height !== Math.round(st.H*q)) { cv.width = Math.round(st.W*q); cv.height = Math.round(st.H*q); } x.setTransform(q,0,0,q,0,0); x.clearRect(0,0,st.W,st.H); if (!m.air) return;
      const b = Math.max(9, st.W*.024), a = Math.max(0, m.air - .62), z = Math.min(1, m.air), N = 60; ['signal','paper','disk','toner'].forEach((c, i) => { x.strokeStyle = C[c]; x.lineWidth = b + .8; x.lineJoin = 'round'; x.beginPath(); for (let n = 0; n <= N; n++) { const t = lerp(a, z, n/N), [X, Y] = at(t), [X2, Y2] = at(t + .002), L = Math.hypot(X2-X, Y2-Y) || 1, o = (i - 1.5)*b; x.lineTo(X - (Y2-Y)/L*o, Y + (X2-X)/L*o); } x.stroke(); });
      const [X, Y] = at(z), [X2, Y2] = at(z + .002), w = Math.max(74, st.W*.19)*Math.min(1, .35 + m.air*3), h = w*.66; let r = Math.atan2(Y2-Y, X2-X); x.save(); x.translate(X, Y); x.rotate(Math.cos(r) < 0 ? r + Math.PI : r); x.fillStyle = '#fffdf6'; x.strokeStyle = C.toner; x.lineWidth = w*.035; x.lineJoin = 'miter'; x.fillRect(-w/2,-h/2,w,h); x.strokeRect(-w/2,-h/2,w,h); x.beginPath(); x.moveTo(-w/2,-h/2); x.lineTo(0,h*.12); x.lineTo(w/2,-h/2); x.stroke(); x.restore();
    };
    m.look = d => st.zoom(d, .643, .217, Math.min(.56*st.W/(.337*m.w), .62*st.H/(.236*m.h)), .07, -.01);
    m.write = () => { if (m.say) { m.say = ''; m.fold = 0; status.textContent = ''; } m.open = 1; m.draw(); if (!calm && !st.user) { st.user = true; st.c.o = 0; m.hi = ''; st.run(() => m.look(.6)); } };
    area.addEventListener('input', m.write); area.addEventListener('focus', m.write); m.tap = () => area.focus();
    m.send = async text => { m.write(); if (calm) { m.say = text; return m.draw(); } await new Promise(ok => { st.run(async () => { await m.look(.25); await st.tw(.35, t => { m.fold = t; m.draw(); }, E.in); m.say = ''; await st.tw(1.5, t => { m.air = Math.max(.001, t*1.62); m.sky(); }, t => t*t*(3-2*t)*.6 + t*.4); m.air = 0; m.sky(); m.say = text; m.draw(); ok(); }); setTimeout(ok, 4000); }); };
  },
  reset(st, m) { if (!st.user) { m.open = 0; m.hi = ''; } m.draw(); }, done(st, m) { m.open = 1; m.hi = 'Hi Sam,'; m.draw(); },
  tick(dt, st, m) { m.t += dt; m.draw(); },
  async act(st, m) { if (st.user) { m.open = 1; return m.look(.8); } await st.point(.6, .24, .7); await st.click(); st.leave(); st.tw(.4, t => m.open = t, E.lin); await m.look(1.2); for (const c of 'Hi Sam,') { m.hi += c; m.t = 0; await st.wait(.09); } },
};
/* How a message gets to Sam. For now it opens the visitor's own email app, filled in. */
const deliver = (text, from) => { location.href = `mailto:${$('.links a[href^=mailto]').getAttribute('href').slice(7)}?subject=${encodeURIComponent('A message from your site')}&body=${encodeURIComponent(`${text}\n\n${from}`)}`; };
note.addEventListener('submit', async e => {
  e.preventDefault(); const go = $('button', note); if (go.disabled) return; go.disabled = true; document.activeElement?.blur();
  const st = stages.letter; if (st.started) { if (matchMedia('(max-width:819px)').matches) st.box.scrollIntoView({ block:'center', behavior:'smooth' }); await st.m.send('Now press send in\nyour email app.'); }
  status.textContent = 'Your email app should be open with your message in it. Press send there.'; deliver(area.value.trim(), mail.value.trim()); go.disabled = false;
});
/* phones: when the keyboard opens, keep the message box just above it with the screen in view over it */
const vv = window.visualViewport, sit = () => { const f = document.activeElement; if ((f !== area && f !== mail) || innerWidth > 819 || !matchMedia('(pointer:coarse)').matches) return; scrollBy({ top:f.getBoundingClientRect().bottom - (vv.offsetTop + vv.height - 12), behavior:'instant' }); };
if (vv) { vv.addEventListener('resize', sit); for (const f of [area, mail]) f.addEventListener('focus', () => setTimeout(sit, 350)); }
const stages = {};

/* ---------- Switchyards: eight clubs, eight labels ---------- */
const labels = {
  id:'dymo', ar:.9145, tall:.78, layout:a => a < 1.15 ? { wide:.52, x:.225, y:.16 } : { wide:.5, x:.21, y:.09 }, bg:'disk', bands:['signal','paper','tab','toner'], tail:[.2,-.36,.5], from:[.75,-.75], cur:'hand',
  setup(st, m) {
    m.tapes = Array.from({ length:8 }, (_, i) => { const e = make('div', 'tape'); e.innerHTML = `<b>Club ${i+1}</b><b>Sold out</b>`; st.box.insertBefore(e, m.el); return { e, p:0, q:0 }; });
    m.place = () => {
      const { W, H } = st; if (!W) return; const small = W/H < 1.15, w = W*(small ? .44 : .38), h = w*.145, gap = Math.min(h*.24, (H*.9-h*8)/7), top = (H - h*8 - gap*7)/2;
      const mx = (.5+m.x)*W - m.w/2 + m.w*.05, my = (.5+m.y)*H - m.h/2 + m.h*.165;
      m.tapes.forEach((t, i) => { const x0 = mx - w*t.p, y0 = my - h/2, x = lerp(x0, W*.045, t.q), y = lerp(y0, top + i*(h+gap), t.q);
        t.e.style.cssText = `width:${w}px;height:${h}px;font-size:${h*.56}px;visibility:${t.p > .01 ? 'visible' : 'hidden'};transform:translate(${x}px,${y}px)`; });
    };
    m.fit = () => m.place();
  },
  reset(st, m) { m.tapes.forEach(t => t.p = t.q = 0); m.place(); }, done(st, m) { m.tapes.forEach(t => t.p = t.q = 1); m.place(); },
  async act(st, m) {
    await st.point(.45, .62, .8);
    for (let i = 0; i < 8; i++) {
      const t = m.tapes[i], v = Math.max(.32, 1 - i*.16); await st.click();
      await st.tw(.75*v, k => { t.p = k; m.place(); st.s.r = k < 1 ? Math.sin(k*70)*.006 : 0; }, E.lin);
      if (i === 1) st.leave();
      st.tw(.5*v + .1, k => { t.q = k; m.place(); }, E.back); await st.wait(.22*v);
    }
    await st.wait(1);
  },
};

/* ---------- Street FC: the terminal plays the real clips ---------- */
const tv = {
  id:'vt100', ar:.8386, wide:.86, tall:.9, big:1.7, bg:'signal', bands:['disk','paper','tab','toner'], x:.02, y:.06, tail:[-.22,-.24,.5], from:[-.75,-.7], cur:'hand',
  setup(st, m) {
    const W = 480, H = 380, g = m.g = st.screen(m, W, H, [[.158,.16],[.652,.143],[.655,.548],[.178,.588]], 'tube');
    const chips = [...st.row.querySelectorAll('.apps button')];
    m.clips = chips.map(c => { const v = make('video', '', null, { muted:true, loop:true, playsInline:true, preload:'none' }), i = new Image(); v.src = `/video/${c.dataset.clip}.mp4`; i.src = `/video/${c.dataset.clip}.webp`; i.onload = () => m.draw(); return { v, i }; });
    m.at = 0; m.p = 0; m.snow = 0;
    const noise = make('canvas', '', null, { width:96, height:76 }), n = noise.getContext('2d'), d = n.createImageData(96, 76);
    m.draw = () => {
      g.fillStyle = '#0b0d0c'; g.fillRect(0,0,W,H); if (!m.p) return;
      const { v, i } = m.clips[m.at], ready = v.readyState > 1, s = ready ? v : i, sw = ready ? v.videoWidth : i.naturalWidth, sh = ready ? v.videoHeight : i.naturalHeight;
      const h = H*m.p; g.save(); g.beginPath(); g.rect(0,(H-h)/2,W,h); g.clip();
      if (sw) { const ch = sw*H/W; g.drawImage(s, 0, (sh-ch)*(sh/sw > 1.5 ? .3 : .42), sw, ch, 0, 0, W, H); }
      if (m.snow > 0) { for (let k = 0; k < d.data.length; k += 4) { d.data[k] = d.data[k+1] = d.data[k+2] = Math.random()*255; d.data[k+3] = 255; } n.putImageData(d, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = Math.min(1, m.snow*4); g.drawImage(noise, 0, 0, W, H); g.globalAlpha = 1; g.imageSmoothingEnabled = true; }
      scan(g, W, H, .16); const r = g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.82); r.addColorStop(0,'rgba(0,0,0,0)'); r.addColorStop(1,'rgba(0,0,0,.6)'); g.fillStyle = r; g.fillRect(0,0,W,H);
      if (m.p < 1) { g.fillStyle = `rgba(255,255,255,${1-m.p})`; g.fillRect(0,0,W,H); } g.restore();
    };
    m.go = i => { m.clips[m.at].v.pause(); m.at = i; m.snow = calm ? 0 : .35; chips.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); if (!calm) m.clips[i].v.play().catch(() => {}); m.draw(); };
    m.off = () => m.clips.forEach(c => c.v.pause()); m.on = () => { if (!calm && m.p) m.clips[m.at].v.play().catch(() => {}); };
    m.look = d => st.zoom(d, .43, .385, 1.4);
    const take = i => { if (!calm && !st.user) { st.user = true; st.c.o = 0; m.p = 1; st.run(() => m.look(.6)); } m.go(i); };
    chips.forEach((c, i) => c.addEventListener('click', () => take(i))); m.tap = () => take((m.at+1) % m.clips.length);
  },
  reset(st, m) { m.p = 0; m.draw(); }, done(st, m) { m.p = 1; m.draw(); },
  tick(dt, st, m) { if (m.snow > 0) m.snow -= dt; if (m.p) m.draw(); },
  async act(st, m) {
    m.go(m.at); if (st.user) { m.p = 1; return m.look(.8); }
    await st.point(.68, .795, .8); await st.click(); m.snow = .5; st.tw(.4, t => m.p = Math.max(.02, t), E.out); st.leave(); await m.look(1.2);
    for (;;) { await st.wait(4.2); m.go((m.at+1) % m.clips.length); }
  },
};

/* ---------- Guild: free education, caps in the air ---------- */
const caps = {
  id:'mac-portable', ar:.6279, wide:.92, tall:.8, big:2.2, bg:'tab', bands:['signal','paper','disk','toner'], y:.04, tail:[-.2,-.28,.5], from:[-.7,-.75], cur:'hand',
  setup(st, m) {
    const W = 480, H = 400, g = m.g = st.screen(m, W, H, [[.4475,.13],[.702,.159],[.633,.571],[.3815,.517]], 'lcd-tall'), INK = '#1c1f18', LCD = '#b7bfa3', MID = '#7d8670';
    m.kids = Array.from({ length:11 }, (_, i) => { const back = i < 5; return { x:back ? 82 + i*79 : 42 + (i-5)*79, y:back ? 300 : 346, back, h:0, v:0, r:0, w:0, wait:0 }; });
    const cap = (x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = INK; g.strokeStyle = LCD; g.lineWidth = 3; g.beginPath(); g.moveTo(-s*.52,0); g.lineTo(-s*.52,s*.42); g.quadraticCurveTo(0,s*.68,s*.52,s*.42); g.lineTo(s*.52,0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s,0); g.lineTo(0,-s*.42); g.lineTo(s,0); g.lineTo(0,s*.42); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0,0); g.lineTo(s*.8,s*.12); g.lineTo(s*.8,s*.62); g.stroke(); g.restore(); };
    m.draw = () => {
      g.fillStyle = LCD; g.fillRect(0,0,W,H); say(g, 'Tuition', W/2, 40, 50, INK, 'center'); say(g, '$0', W/2, 138, 190, INK, 'center');
      for (const k of m.kids) { const s = k.back ? .86 : 1; g.fillStyle = k.back ? MID : INK; g.strokeStyle = LCD; g.lineWidth = 4; g.beginPath(); g.moveTo(k.x-44*s,H+10); g.quadraticCurveTo(k.x-40*s,k.y+22*s,k.x,k.y+18*s); g.quadraticCurveTo(k.x+40*s,k.y+22*s,k.x+44*s,H+10); g.fill(); g.stroke(); g.fillStyle = LCD; g.strokeStyle = INK; g.beginPath(); g.arc(k.x,k.y,20*s,0,7); g.fill(); g.stroke(); if (k.h > 4) { g.beginPath(); g.moveTo(k.x+30*s,k.y+34*s); g.lineTo(k.x+34*s,k.y-14*s); g.stroke(); } }
      for (const k of m.kids) cap(k.x + Math.sin(k.r)*8, k.y - 16 - k.h, k.r, k.back ? 24 : 28);
    };
    m.toss = () => m.kids.forEach((k, i) => { if (k.h <= 0 && !k.v) { k.wait = Math.random()*.25; k.v = 0; k.up = 380 + Math.random()*190; k.w = Math.round(Math.random()*2+1)*(i % 2 ? 1 : -1); } });
    m.tap = () => { if (calm) return; if (!st.user) { st.user = true; st.c.o = 0; st.run(() => m.look(.6)); } m.toss(); };
    m.look = d => st.zoom(d, .541, .345, 1.95);
  },
  reset(st, m) { m.kids.forEach(k => Object.assign(k, { h:0, v:0, r:0, up:0 })); m.draw(); }, done(st, m) { m.kids.forEach((k, i) => { k.h = 40 + (i*53) % 150; k.r = (i % 5 - 2)*.35; }); m.draw(); },
  tick(dt, st, m) {
    for (const k of m.kids) { if (k.up) { k.wait -= dt; if (k.wait <= 0) { k.v = k.up; k.air = 2*k.up/620; k.up = 0; k.h = .1; k.a = 0; } } else if (k.h > 0) { k.h += k.v*dt; k.v -= 620*dt; k.a += dt; k.r = k.w*Math.PI*2*clamp(k.a/k.air); if (k.h <= 0) k.h = k.v = k.r = 0; } }
    m.draw();
  },
  async act(st, m) { await st.point(.47, .85, .8); await st.click(); st.leave(); await m.look(1.1); for (;;) { m.toss(); await st.wait(4); } },
};

/* ---------- Disney: photos from around the world, and one more ---------- */
const R = [24, 78, 304, 318];
const shots = [
  g => { const [x,y,w,h] = R; g.fillStyle = C.disk; g.fillRect(...R); g.fillStyle = C.tab; g.beginPath(); g.arc(x+228,y+78,34,0,7); g.fill();
    const peak = (cx, top, half, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx-half,y+h); g.lineTo(cx,top); g.lineTo(cx+half,y+h); g.fill(); g.fillStyle = C.paper; const k = .3, t = top + (y+h-top)*k, s = half*k; g.beginPath(); g.moveTo(cx-s,t); g.lineTo(cx,top); g.lineTo(cx+s,t); g.lineTo(cx+s*.45,t-16); g.lineTo(cx,t+8); g.lineTo(cx-s*.45,t-14); g.fill(); };
    peak(x+228,y+150,170,'#0c2787'); peak(x+112,y+92,190,C.toner); },
  g => { const [x,y,w,h] = R; g.fillStyle = C.signal; g.fillRect(...R); g.fillStyle = C.paper; g.beginPath(); g.arc(x+76,y+92,38,0,7); g.fill();
    for (const [cx, top, s] of [[232,150,84],[122,112,128]]) { g.fillStyle = C.tab; g.beginPath(); g.moveTo(x+cx-s,y+250); g.lineTo(x+cx,y+top); g.lineTo(x+cx+s,y+250); g.fill(); g.fillStyle = C.toner; g.beginPath(); g.moveTo(x+cx+s*.3,y+250); g.lineTo(x+cx,y+top); g.lineTo(x+cx+s,y+250); g.fill(); } g.fillStyle = '#c98d00'; g.fillRect(x,y+250,w,h-250); },
  g => { const [x,y,w,h] = R; g.fillStyle = C.tab; g.fillRect(...R); g.fillStyle = C.signal; g.beginPath(); g.arc(x+210,y+190,56,0,7); g.fill(); g.fillStyle = C.disk; g.fillRect(x,y+192,w,h-192); g.fillStyle = C.paper; for (const [a,b,c] of [[160,214,96],[180,236,64],[36,226,60]]) g.fillRect(x+a,y+b,c,5); g.beginPath(); g.ellipse(x+70,y+h+6,190,52,0,0,7); g.fill();
    g.strokeStyle = C.toner; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x+74,y+h-40); g.quadraticCurveTo(x+72,y+170,x+116,y+96); g.stroke(); g.fillStyle = C.toner; for (const a of [-2.9,-2.3,-1.5,-.75,-.1,.45,2.75]) { g.save(); g.translate(x+116,y+94); g.rotate(a); g.beginPath(); g.moveTo(0,-5); g.quadraticCurveTo(48,-30,88,14); g.quadraticCurveTo(44,-4,0,7); g.fill(); g.restore(); } },
  g => { const [x,y,w,h] = R; g.fillStyle = C.disk; g.fillRect(...R); g.fillStyle = C.paper; for (const [a,b] of [[30,40],[76,92],[250,36],[276,118],[36,160],[212,66],[120,28],[266,190]]) g.fillRect(x+a,y+b,5,5); g.fillStyle = C.toner; g.fillRect(x,y+274,w,h-274);
    const body = (cx, top, c, dress) => { g.fillStyle = C.paper; g.beginPath(); g.arc(cx,top,20,0,7); g.fill(); g.fillStyle = c; g.beginPath(); if (dress) { g.moveTo(cx-14,top+26); g.lineTo(cx+14,top+26); g.lineTo(cx+36,y+290); g.lineTo(cx-36,y+290); } else { g.rect(cx-20,top+26,40,y+290-top-26); } g.fill(); };
    body(x+112,y+158,C.paper,0); body(x+192,y+170,C.tab,1); g.strokeStyle = C.paper; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x+130,y+194); g.lineTo(x+153,y+230); g.lineTo(x+180,y+204); g.stroke();
    g.fillStyle = C.signal; const u = 9; ['.##.##.','#######','#######','.#####.','..###..','...#...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') g.fillRect(x+121+i*u, y+62+j*u, u+.5, u+.5); })); },
];
const camera = { ...machines.polaroid, bands:['signal','paper','disk','toner'], cur:'hand',
  setup(st, m) {
    machines.polaroid.setup(st, m); m.n = 0;
    m.paint = () => { const g = m.film.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0,0,352,420); g.save(); g.beginPath(); g.rect(...R); g.clip(); shots[m.n](g); g.restore(); g.fillStyle = `rgba(38,58,54,${m.shade})`; g.fillRect(...R); };
    m.snap = async () => {
      if (m.out > .5) { await st.tw(.45, t => { m.out = 1 + t*2.6; m.place(); }, E.in); m.n = (m.n+1) % shots.length; m.out = 0; m.shade = 1; m.paint(); m.place(); }
      await st.click(m.red); st.tw(.4, t => st.flash.style.opacity = (1-t)*.8, E.out); await st.wait(.25);
      const r = st.s.r; await st.tw(1.1, t => { m.out = t; m.place(); st.s.r = r + (t < 1 ? Math.sin(t*150)*.004 : 0); }, E.lin);
      await st.tw(1.3, t => { m.shade = 1 - t; m.paint(); }, E.lin); await st.wait(1.1);
    };
    m.tap = () => { if (calm) { m.n = (m.n+1) % shots.length; m.paint(); } else if (!st.q.length) st.run(m.snap); };
  },
  reset(st, m) { m.n = 0; m.out = 0; m.shade = 1; m.paint(); m.place(); }, done(st, m) { m.n = 3; m.out = 1; m.shade = 0; m.paint(); m.place(); },
  async act(st, m) { await st.point(.141, .62, .8); for (let i = 0; i < 4; i++) { if (i === 1) st.leave(); await m.snap(); } } };

/* ---------- Lokal Travel: the trackball is the world ---------- */
const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8Af/AAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAADgAAAAAAAAAAAABf+f///4AA+AAAAAB8AAAAAAAAAABwAz4f///wAAYAAAEAAGAAAAAAAAAAAPi/wAf//wAAAAADAAf/4AHAAAAAAAH4n38AP//gAAAAAMBD///8DAAAADwACfw3/gP//gAAA4AMH///////gAAf////59jwH/+AAAP/gA//////////8P//////h+H/gAAAf/z///////////M///////n8D8A+AA+/f///////////AP/////4g4D4AAAH9/////////////Af/////gHgA4AAAP5///////////PwAHgP///gH0AAAAAH4/////////+CMAADAB///4H+AAAAGCx/////////8A8AAAAA////n/gAAAODj/////////wA4AAAAAf///v/wAAAbP///////////AwAAAAAP/////wAAAH////////////AAAAAAAH////8YAAAB///////////9AAAAAAAD////8EAAAB///////////9AAAAAAAD////+AAAAB//5fP//////4AAAAAAAD////gAAAAPxvwPP//////jAAAAAAAD////AAAAAfib//n/////+CAAAAAAAD///+AAAAAfADf/n////+MCAAAAAAAB///8AAAAAOeRP/3/////mOAAAAAAAA///8AAAAAH+AA///////E8AAAAAAAAf//wAAAAAP/gB///////hgAAAAAAAAP//gAAAAAf/7////////gAAAAAAAAAH/gwAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/v/////AAAAAAAAAAC+AAAAAAD/////0X////AAAAAAAAAAAeAQAAAAD////f/D///8gAAAAAAAAAAfEEAAAAH////v/B/z/QAAAAAAAAAAAPMBgAAAD////v+A/B+gAAAAAAAAAAAD8AAAAAD////34AeB/AgAAAAAAAAAAAPAAAAAH////3wAcAfggAAAAAAAAAAADAAAAAD////+AAcAfgAAAAAAAAAAAABDwAAAD////9wAMATAYAAAAAAAAAAAA//AAAB/////gAOAQAIAAAAAAAAAAAAH/gAAA/////gACAIAIAAAAAAAAAAAAH/8AAAfH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAcOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+gAAAAAAAAAAAAP//gAAAD//4AAAAMeggAAAAAAAAAAAP//8AAAB//wAAAAGdg+AAAAAAAAAAAf///AAAA//wAAAACAAPkAAAAAAAAAAP///gAAA//wAAAABwAHwAAAAAAAAAAP///AAAA//wAAAAAAIDYAAAAAAAAAAH///AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgAAAAAAAAAAA//+AAAA//zgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/wAAAAAAAAAAAf/8AAAAf/DAAAAAD//4CAAAAAAAAAAf/4AAAAf/DAAAAAH//8AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAA//AAAAAf8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/4AAAAAAAAAAAAACAH4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB/AAAAAAAAAAAAAAAAAAAGAAAAAAAAB+AAAAAAAAAAAAAAAAAQAMAAAAAAAAB8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAA+AA//+//gAAAAAAAAAAAMAAAAAAADP/+H//////AAAAAAAAAAB+AAAAJf////8////////gAAAAAAPGB/AAAD///////////////gAAAf/////8AAAH//////////////+AABn/////+AAAH///////////////8AAE//////4ABw////////////////8AAAX//////nHg////////////////4AAAf/////////////////////////+A/4H///////////////////////////////////////////////////////////////////////////////////////';
const world = {
  id:'trackman', ar:.8553, wide:.8, tall:.86, big:2, bg:'disk', bands:['signal','paper','tab','toner'], y:.03, tail:[.24,-.26,.5], from:[.75,-.7], cur:'hand',
  setup(st, m) {
    const S = 520, cv = make('canvas', 'globe', m.front, { width:S, height:S }), g = cv.getContext('2d');
    const raw = atob(LAND), land = (la, lo) => { const x = Math.floor((lo+180)/2) % 180, y = Math.min(89, Math.floor((90-la)/2)), i = y*180+x; return raw.charCodeAt(i >> 3) >> (7 - i % 8) & 1; };
    const dots = [], N = 5200, RAD = Math.PI/180; for (let i = 0; i < N; i++) { const y = 1 - 2*(i+.5)/N, lo = (i*137.50776) % 360 - 180; if (land(Math.asin(y)/RAD, lo)) dots.push([y, Math.sqrt(1-y*y), lo*RAD]); }
    const pins = [[9.9,-84],[-13.5,-72],[41.4,2.2],[31.6,-8],[-3.4,37],[27.7,85.3],[18.8,99],[-8.5,115.2],[35,135.7],[64.1,-21.9],[17,-96.7],[-33.9,18.4],[-41.3,174.8],[21,105.8],[38.7,-9.1],[14.6,-90.7]].map(([a, o]) => [Math.sin(a*RAD), Math.cos(a*RAD), o*RAD]);
    m.lon = 1.5; m.tilt = .32; m.v = .35; m.t = 0; m.pins = 0;
    m.draw = () => {
      const c = S/2, r = S*.485, ct = Math.cos(m.tilt), sn = Math.sin(m.tilt); g.clearRect(0,0,S,S);
      let q = g.createRadialGradient(c*.8,c*.66,10,c,c,r); q.addColorStop(0,'#ff7a4b'); q.addColorStop(.55,C.signal); q.addColorStop(1,'#8f2200'); g.fillStyle = q; g.beginPath(); g.arc(c,c,r,0,7); g.fill();
      const at = ([y, k, lo]) => { const a = lo + m.lon, x = k*Math.sin(a), z = k*Math.cos(a); return [x, y*ct - z*sn, y*sn + z*ct]; };
      g.fillStyle = C.paper; for (const d of dots) { const [x, y, z] = at(d); if (z > .04) { const s = 3.1 + 3.7*z; g.beginPath(); g.arc(c+x*r, c-y*r, s, 0, 7); g.fill(); } }
      pins.forEach((p, i) => { const [x, y, z] = at(p), k = E.back(clamp((m.pins - i*.12)/.35)); if (z < .12 || k <= 0) return; const X = c+x*r, Y = c-y*r, h = 34*k*(.55+z*.45), w = (m.t*.7 + i*.37) % 1; g.strokeStyle = C.toner; g.globalAlpha = 1-w; g.lineWidth = 4; g.beginPath(); g.ellipse(X,Y,20*w+3,(20*w+3)*(.5+z*.5),0,0,7); g.stroke(); g.globalAlpha = 1;
        g.fillStyle = C.tab; g.lineWidth = 4; g.beginPath(); g.moveTo(X,Y); g.lineTo(X-h*.34,Y-h*.75); g.arc(X,Y-h,h*.42,Math.PI*.8,Math.PI*2.2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C.toner; g.beginPath(); g.arc(X,Y-h,h*.14,0,7); g.fill(); });
      q = g.createRadialGradient(c*.86,c*.74,r*.5,c,c,r); q.addColorStop(0,'rgba(0,0,0,0)'); q.addColorStop(1,'rgba(0,0,0,.55)'); g.fillStyle = q; g.beginPath(); g.arc(c,c,r+1,0,7); g.fill();
      q = g.createRadialGradient(c*.62,c*.46,2,c*.62,c*.46,r*.34); q.addColorStop(0,'rgba(255,255,255,.6)'); q.addColorStop(.35,'rgba(255,255,255,.2)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(c,c,r,0,7); g.fill();
    };
    m.look = d => st.zoom(d, .235, .42, 1.95);
    st.box.classList.add('grab'); let drag = null;
    st.box.addEventListener('pointerdown', e => { if (e.button) return; drag = [e.clientX, e.clientY, performance.now()]; st.box.setPointerCapture(e.pointerId); if (!calm && !st.user) { st.user = true; st.c.o = 0; m.pins = 9; st.run(() => m.look(.6)); } m.v = 0; });
    st.box.addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(), k = 1/(m.w*.27*Math.max(1, st.s.k)/2), dx = (e.clientX-drag[0])*k; m.lon += dx; m.tilt = clamp(m.tilt + (e.clientY-drag[1])*k*.7, -1, 1); m.v = lerp(m.v, clamp(dx/Math.max(.008, (now-drag[2])/1000), -9, 9), .5); drag = [e.clientX, e.clientY, now]; if (calm) m.draw(); });
    for (const n of ['pointerup','pointercancel']) st.box.addEventListener(n, () => drag = null);
    m.spin = dt => { if (drag) return; m.lon += m.v*dt; const idle = m.v < 0 ? -.3 : .3; m.v += (idle - m.v)*(1 - Math.exp(-dt*1.3)); };
    m.tap = () => {};
  },
  reset(st, m) { if (!st.user) m.pins = 0; m.draw(); }, done(st, m) { m.pins = 9; m.draw(); },
  tick(dt, st, m) { m.t += dt; m.spin(dt); if (m.go) m.pins += dt; m.draw(); },
  async act(st, m) { if (st.user) return m.look(.8); await st.point(.2, .45, .8); await st.click(); st.tw(.45, t => { st.c.u = .2 + t*.1; m.v = 7*t; }, E.out); await st.wait(.4); st.leave(); await m.look(1.2); m.go = true; await st.wait(2); },
};

/* ---------- Kind Words: a rotary phone that dials S A M ---------- */
const REST = [-51.6,-81.3,-111.3,-140.5,-170.7,-201.2,-231.6,-259.9,-287.9,-321.4].map(a => a*Math.PI/180);
const phone = {
  id:'phone', ar:.8711, wide:.84, tall:.84, big:1.5, bg:'tab', bands:['disk','paper','signal','toner'], y:.03, tail:[-.24,-.26,.5], from:[-.75,-.7], cur:'hand',
  setup(st, m) {
    m.turn = 0; m.said = ''; const w = .0647;
    m.holes = REST.map((_, i) => { const e = make('i', 'hole', m.front); e.style.cssText = `width:${w*100}%;height:${w/.8711*100}%;background-position:${i/9*100}% 0`; return e; });
    const stop = make('img', 'stop', m.front, { src:'/brand/objects/phone-stop.webp', alt:'' }); stop.style.cssText = 'left:76.99%;top:63.45%;width:10.97%;height:6.51%';
    m.card = make('b', 'card', m.front);
    m.draw = () => { m.holes.forEach((e, i) => { const a = REST[i] + m.turn; e.style.left = (.6919 + .1201*Math.cos(a) - w/2)*100 + '%'; e.style.top = (.6235 + .12164*Math.sin(a) - w/.8711/2)*100 + '%'; }); m.card.textContent = m.said || 'Sam'; };
    m.dial = async n => { const i = n ? n-1 : 9, max = .06 - REST[i]; await st.tw(.2 + max*.09, t => { m.turn = max*t; m.draw(); if (st.c.o) { const a = REST[i] + m.turn; st.c.u = .6919 + .1201*Math.cos(a); st.c.v = .6235 + .12164*Math.sin(a); } }, E.io); m.said = m.said.length > 2 || m.said === '' ? String(n) : m.said + n; st.live = st.c.o ? 1 : 0; await st.tw(.15 + max*.11, t => { m.turn = max*(1-t); m.draw(); }, E.lin); };
    m.ring = async () => { for (let k = 0; k < 2; k++) { await st.tw(.75, t => { st.s.r = t < 1 ? Math.sin(t*95)*.022 : 0; }, E.lin); await st.wait(.4); } };
    st.box.addEventListener('pointerdown', e => {
      if (calm || e.button || (st.user && st.q.length)) return; const b = m.el.getBoundingClientRect(), x = ((e.clientX-b.left)/b.width - .6919)/.1201, y = ((e.clientY-b.top)/b.height - .6235)/.12164; if (st.s.k > .9 === false) return;
      let best = 1, d = 9; REST.forEach((a, i) => { const q = Math.hypot(x-Math.cos(a), y-Math.sin(a)); if (q < d) { d = q; best = (i+1) % 10; } });
      if (!st.user) { st.user = true; m.said = ''; } st.c.o = 0; st.s.r = 0;
      st.run(async () => { m.turn = 0; const r = st.rest(m); Object.assign(st.s, { x:r.x, y:r.y, k:1, tx:r.tx, ty:r.ty, tk:r.tk, sway:1 }); if (d < 1) await m.dial(best); if (d >= 1 || m.said.length === 3) await m.ring(); });
    });
    m.tap = () => {};
  },
  reset(st, m) { m.turn = 0; m.said = ''; m.draw(); }, done(st, m) { m.said = ''; m.draw(); },
  async act(st, m) {
    m.said = ''; for (const n of [7, 2, 6]) { const a = REST[n-1]; await st.point(.6919 + .1201*Math.cos(a), .6235 + .12164*Math.sin(a), n === 7 ? .8 : .35); await m.dial(n); }
    st.leave(); await st.wait(.3); await m.ring(); m.said = ''; m.draw();
  },
};

/* ---------- Personal Effects: the to-do list, and who runs it ---------- */
const INK = '#1d2a27', LCD = '#a3b8a4', MID = '#6f8a7c';
const list = {
  id:'newton', ar:1.603, tall:2, layout:a => a < 1.15 ? { wide:.68, y:.085 } : { wide:.52, y:.115 }, bg:'signal', bands:['disk','paper','tab','toner'], tail:[.24,-.24,.55], from:[.75,-.75], cur:'hand',
  setup(st, m) {
    const names = (st.box.dataset.list || 'Dad,Patio,Tortillas').split(',');
    const W = 320, H = 490, g = m.g = st.screen(m, W, H, [[.206,.1245],[.795,.0705],[.7435,.679],[.1285,.7095]], 'lcd-tall');
    m.t = 0; m.tick2 = [0,0,0]; m.alert = 0; m.at = 1;
    m.draw = () => {
      const v = g.createLinearGradient(0,0,W,H); v.addColorStop(0,'#a9bda7'); v.addColorStop(1,'#8fa99c'); g.fillStyle = v; g.fillRect(0,0,W,H); g.fillStyle = INK; g.fillRect(0,0,W,58); say(g, 'Today', 160, 31, 40, LCD, 'center');
      names.forEach((s, i) => { const y = 112 + i*82; say(g, String(i+1), 20, y, 56, MID); say(g, s, 56, y, 60, INK); g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = MID; g.fillRect(20,y+38,280,2);
        if (!i) { const k = .5 + .5*Math.sin(m.t*3); g.fillStyle = INK; const u = 4 + k*.5; ['.##.##.','#######','#######','.#####.','..###..','...#...'].forEach((r, a) => [...r].forEach((c, b) => { if (c === '#') g.fillRect(268+(b-.0)*u, y-13+a*u, u+.5, u+.5); })); return; }
        g.strokeRect(266,y-17,34,34); const p = m.tick2[i]; if (p > 0) { g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(272,y-2); const a = clamp(p*2.6), b = clamp((p-.385)/.615); g.lineTo(272+9*a, y-2+12*a); if (b) g.lineTo(281+25*b, y+10-34*b); g.stroke(); g.lineCap = 'butt'; } });
      const p = m.alert; if (p > 0) { g.save(); g.translate(0, (1-p)*150); g.fillStyle = INK; g.fillRect(0,352,W,140); const shake = Math.sin(m.t*40)*3*(m.t % 1 < .5); say(g, 'Baby’s awake', 160+shake, 420, 60, LCD, 'center'); g.restore(); }
      else say(g, 'Asleep', 20, 440, 40, INK), [0,1,2].forEach(i => { const k = (m.t*.55 + i/3) % 1; g.globalAlpha = Math.min(1,(1-k)*2); say(g, 'z', 130+k*46+i*8, 440-k*48, 28+k*26, INK, 'center'); g.globalAlpha = 1; });
    };
    m.attempt = async () => { const i = m.at; await st.tw(.45, t => m.tick2[i] = t, E.lin); await st.wait(.35); st.tw(.3, t => m.alert = t, E.out); await st.wait(.45); await st.tw(.3, t => m.tick2[i] = 1-t, E.lin); await st.wait(1.5); await st.tw(.3, t => m.alert = 1-t, E.in); m.at = 3 - m.at; };
    m.tap = () => { if (calm || (st.user && st.q.length)) return; st.user = true; st.c.o = 0; m.tick2 = [0,0,0]; m.alert = 0; st.run(async () => { Object.assign(st.s, st.rest(m)); await m.attempt(); }); };
  },
  reset(st, m) { m.tick2 = [0,0,0]; m.alert = 0; m.at = 1; m.draw(); }, done(st, m) { m.draw(); },
  tick(dt, st, m) { m.t += dt; m.draw(); },
  async act(st, m) { for (;;) { await st.wait(1.4); const y = m.at === 1 ? .315 : .43; await st.point(.715, y, .7); await st.click(); const go = m.attempt(); await st.wait(.5); st.leave(); await go; } },
};

/* ---------- Start ---------- */
const heroBox = $('.hero-art-box'), hero = new Stage(heroBox, [{ ...ibm, still:$('.hero-art') }]); $('.hero-art').classList.remove('hero-art');
const open = [hero, ...[['.show-phone', phone], ['.show-list', list], ['.show-mac', letter]].map(([q, m]) => new Stage($(q), [{ ...m, still:$('img', $(q)) }]))];
stages.letter = open[3];
const tapped = st => e => { if (!e.target.closest('.motion')) st.m.tap ? (st.started && st.m.tap()) : st.replay(); };
open.forEach(st => st.box.addEventListener('click', tapped(st)));
const jobs = { 'the-extra-times':paper, advisory:advice, switchyards:labels, 'street-fc':tv, 'guild-education':caps, 'the-walt-disney-company':camera, 'lokal-travel':world };
/* the newspaper handles its own presses and drags */
for (const [id, m] of Object.entries(jobs)) {
  const row = document.getElementById(id), box = row && $('.show', row); let st = null; if (!box) continue; /* job renamed or removed in content.json */
  const sync = () => {
    if (!row.open) { if (st) { st.halt(); st.on = false; st.user = false; st.m.off?.(); } return; }
    if (!st) { st = new Stage(box, [{ ...m, still:$('img', box) }], { row }); if (id !== 'the-extra-times') box.addEventListener('click', tapped(st)); if (st.m.off) new IntersectionObserver(([e]) => e.isIntersecting && row.open ? st.m.on() : st.m.off()).observe(box); }
    else if (st.started) { st.on = true; st.fit(); if (calm) st.settle(); else { st.shown = false; st.play(); } }
  };
  row.addEventListener('toggle', sync); if (row.open) sync();
}
const btn = make('button', 'motion', heroBox, { type:'button' }); let still = calm;
const setPause = v => { still = v; pause(v); btn.setAttribute('aria-label', v ? 'Play motion' : 'Pause motion'); btn.innerHTML = v ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>'; };
setPause(calm); btn.addEventListener('click', () => { setPause(!still); if (!still) open.forEach(st => { if (st.started && !st.played) st.play(); }); });
})();
