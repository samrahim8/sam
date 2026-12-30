/* Open Tabs: the tiny screen of an Osborne 1 with every link open in its own tab. Each tab acts out its link.
   Leave it alone and the tabs pile up until it crashes. Scenes are drawn in a 512 x 310 page. */
(() => {
const { C, E, make, clamp, lerp, calm } = window.Lab;
const px = z => `${z}px "Jersey 10"`, W = 512, H = 412, ROW = 48, BAR = 54, PH = 310, TAU = Math.PI*2;
const K = C.toner, WHITE = '#fffdf6', GREEN = '#2fa85a', BRASS = '#e0a93a';
const say = (g, s, x, y, z, c, al = 'left') => { g.font = px(z); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const box = (g, x, y, w, h, c) => { if (c) g.fillStyle = c; g.fillRect(x, y, w, h); };
const dot = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); g.fill(); };
const go = (t, a, d, e = E.out) => e(clamp((t-a)/d));

/* Tru-Tone: big old bulbs drop in, light up one at a time, then blink a color at a time */
const GLOW = [C.signal, C.tab, '#3f74ff', '#fff1cf', GREEN];
function bulbs(g, t) {
  box(g, 0, 0, W, PH, K);
  for (const [r, y0, sag, n, off] of [[0, 6, 44, 6, 0], [1, 142, 50, 5, 3]]) {
    const y = y0 - 190*(1 - E.back(clamp((t - r*.15)/.7))), at = u => [u*W, y + 4*sag*u*(1-u)];
    g.strokeStyle = '#2c6b43'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(...at(i/30)); g.stroke();
    for (let i = 0; i < n; i++) {
      const [x, by] = at((i+.5)/n), id = i + r*6, c = (i + off) % 5, lit = t > .9 + id*.13, chase = t > 2.9, on = lit && (!chase || Math.floor((t-2.9)/.3) % 5 !== c) ? 1 : 0;
      g.save(); g.translate(x, by); g.rotate(Math.sin(t*2.2 + id)*.07 + (i - (n-1)/2)*-.03);
      if (on) { g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(0, 56, 4, 0, 56, 84); q.addColorStop(0, GLOW[c] + 'a8'); q.addColorStop(1, GLOW[c] + '00'); box(g, -90, -34, 180, 180, q); g.globalCompositeOperation = 'source-over'; }
      box(g, -12, -4, 24, 26, '#2c6b43');
      g.globalAlpha = on ? 1 : .34; g.fillStyle = GLOW[c]; g.beginPath(); g.moveTo(-13, 22); g.bezierCurveTo(-36, 50, -26, 82, 0, 106); g.bezierCurveTo(26, 82, 36, 50, 13, 22); g.fill();
      if (on) { dot(g, 0, 54, 11, 19, 'rgba(255,255,255,.62)'); } g.globalAlpha = 1; g.restore();
    }
  }
}

/* Newspaper Club: blank paper runs under the press, comes out printed and folded, and one lands in your hands */
function sheet(g, w, h, big) {
  box(g, 0, 0, w, h, WHITE); const u = w/100; g.fillStyle = K;
  if (big) say(g, 'Newspaper Club', w/2, 11*u, 17*u, K, 'center'); else box(g, 8*u, 6*u, 84*u, 11*u, K);
  box(g, 6*u, 21*u, 88*u, 2*u, K); box(g, 6*u, 28*u, 54*u, 38*u, C.disk); dot(g, 40*u, 44*u, 11*u, 11*u, C.tab);
  g.fillStyle = K; for (let i = 0; i < 6; i++) box(g, 65*u, (29 + i*6.6)*u, (i === 5 ? 18 : 29)*u, 3*u);
  for (let c = 0; c < 3; c++) for (let y = 73; y*u < h - 5*u; y += 7) box(g, (6 + c*30.5)*u, y*u, 26*u, 3*u);
}
function press(g, t) {
  box(g, 0, 0, W, PH, C.tab); const run = t*190, sw = 116, sh = 158;
  g.save(); g.beginPath(); g.rect(0, 18, W, sh); g.clip(); box(g, 0, 18, 150, sh, WHITE);
  for (let i = -1; i < 5; i++) { const x = 150 + ((run % sw) + i*sw); g.save(); g.beginPath(); g.rect(150, 18, W, sh); g.clip(); g.translate(x, 18); sheet(g, sw, sh); box(g, sw-2, 0, 2, sh, 'rgba(17,17,15,.35)'); g.restore(); } g.restore();
  const cyl = (x, w) => { box(g, x, 6, w, sh + 24, K); for (let i = 0; i < 5; i++) { const a = ((i/5 + t*.55) % 1); box(g, x + 4 + (w-8)*(.5 - .5*Math.cos(a*Math.PI)), 6, 5*Math.sin(a*Math.PI) + 1, sh + 24, 'rgba(255,253,246,.42)'); } };
  cyl(92, 62);
  box(g, 0, 292, W, 18, K); for (let i = 0; i < 14; i++) dot(g, ((i*42 - run*.8) % 588 + 588) % 588 - 30, 301, 5, 5, C.tab);
  for (let i = 0; i < 7; i++) { const x = W + 40 + i*106 - Math.max(0, t - .5)*190*.8; const q = ((x % 742) + 742) % 742 - 110; if (t < .5 || x > W + 40) continue; g.save(); g.translate(q, 206); g.beginPath(); g.rect(0, 0, 92, 84); g.clip(); sheet(g, 92, 120); g.restore(); box(g, q, 282, 92, 8, '#d8cfb8'); }
  if (t > 2.7) { const k = go(t, 2.7, .7, E.back), fold = go(t, 3.3, .5, E.io); g.fillStyle = `rgba(17,17,15,${.5*clamp(k)})`; g.fillRect(0, 0, W, PH);
    g.save(); g.translate(256, 155 + (1-clamp(k))*220); g.rotate((1-k)*1.6 - .06); g.scale(k, k); const w = 224, h = 282; g.translate(-w/2, -h/2);
    sheet(g, w, h, true); box(g, 0, h/2 - 1, w, 2, 'rgba(17,17,15,.25)'); const lh = h/2*(1-fold); if (lh > 1) { g.fillStyle = '#d8cfb8'; g.beginPath(); g.moveTo(0, h/2); g.lineTo(w, h/2); g.lineTo(w + 16*(1-fold), h/2 - lh); g.lineTo(-16*(1-fold), h/2 - lh); g.fill(); } g.restore(); }
}

/* Ugmonk: cards snap onto three brass discs, then the day gets checked off */
function cards(g, t) {
  box(g, 0, 0, W, PH, C.disk); const x0 = 112, y0 = 26, w = 318, h = 250, hit = i => .35 + i*.42;
  if (t > hit(0) + .3) box(g, x0 + 28, y0 + 30, w, h, 'rgba(17,17,15,.3)');
  for (let i = 0; i < 5; i++) { const k = go(t, hit(i), .34, E.in); if (t < hit(i)) continue; const o = (4-i)*4; g.save(); g.translate(x0 + o + (1-k)*460, y0 + o + (1-k)*-90); g.rotate((1-k)*.5);
    box(g, 0, 0, w, h, i ? WHITE : K); if (i) { box(g, 0, h-2, w, 2, '#cfc6b0'); box(g, w-2, 0, 2, h, '#cfc6b0'); }
    if (i === 4) { say(g, 'Today', 54, 34, 50, K); box(g, 54, 62, w - 78, 4, K);
      [172, 128, 190, 104].forEach((l, j) => { const y = 92 + j*40, a = go(t, 2.55 + j*.16, .2), d = go(t, 3.35 + j*.42, .2); if (!a) return; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.arc(68, y, 12, 0, TAU); g.stroke(); if (d) dot(g, 68, y, 12*d, 12*d, C.signal); box(g, 94, y-6, l*a, 12, d ? '#c9c0ab' : '#5d5a52'); if (d) box(g, 90, y-2, (l+8)*d, 4, K); }); }
    g.restore(); }
  for (let j = 0; j < 3; j++) { const y = 66 + j*86; let p = 0; for (let i = 0; i < 5; i++) { const q = t - hit(i) - .34; if (q > 0 && q < .22) p = Math.sin(q/.22*Math.PI); }
    const r = (27 + p*7)*go(t, j*.08, .3, E.back); dot(g, x0 + 8, y, r, r, K); dot(g, x0 + 8, y, r-4, r-4, BRASS); dot(g, x0 + 8, y, (r-4)*.68, (r-4)*.68, '#f6d27a'); dot(g, x0 + 8, y, (r-4)*.5, (r-4)*.5, BRASS); }
}

/* Joshua Weissman: dough drops, gets rolled out, thrown in the air and lands in a hot pan */
const DOUGH = '#fbe6bd', CRUST = '#e7bd7c';
function dough(g, t) {
  box(g, 0, 0, W, PH, C.signal); const roll = clamp((t - .7)/1.15), up = clamp((t - 1.95)/1.35), pan = go(t, 2.35, .5), fry = t - 3.3;
  if (t < 3.3) box(g, 0, 262, W, 48, K);
  if (pan) { const x = 226 - (1-pan)*460, y = 226; g.save(); g.strokeStyle = K; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 150, y - 14); g.lineTo(x + 262, y - 62); g.stroke(); dot(g, x, y + 16, 178, 60, K); dot(g, x, y, 178, 60, '#2b2a27'); dot(g, x, y + 3, 158, 49, '#45423c'); g.restore(); }
  if (t < 1.95) { const f = go(t, 0, .42, E.in), sq = t > .42 ? Math.sin(clamp((t-.42)/.28)*Math.PI)*.3 : 0, rx = lerp(56, 158, roll)*(1 + sq), ry = lerp(54, 13, roll)*(1 - sq), y = lerp(-60, 262 - ry, f); dot(g, 256, y + 3, rx, ry, CRUST); dot(g, 256, y, rx, ry, DOUGH);
    if (t > .62) { const a = Math.sin((t - .62)*8.4), x = 256 + a*104, yy = 262 - ry*2 - 24; box(g, x - 96, yy - 7, 192, 14, K); g.fillStyle = '#c98b4d'; g.beginPath(); g.roundRect(x - 66, yy - 23, 132, 46, 12); g.fill(); for (let i = 0; i < 3; i++) { const q = (i/3 + t*1.4*(Math.cos((t-.62)*8.4) > 0 ? 1 : -1) + 9) % 1; box(g, x - 58, yy - 20 + q*36, 116, 3, 'rgba(17,17,15,.22)'); } }
  } else if (t < 3.3) { const y = 236 - Math.sin(up*Math.PI)*176, tilt = .22 + .78*Math.abs(Math.sin(up*Math.PI*2.5)), x = 256 - 30*up, r = 134 + 14*Math.sin(up*Math.PI);
    g.save(); g.translate(x, y); g.rotate(Math.sin(up*9)*.14); dot(g, 0, 5, r, 62*tilt + 4, CRUST); dot(g, 0, 0, r, 62*tilt, DOUGH); for (let i = 0; i < 5; i++) { const a = i/5*TAU + t*9; dot(g, Math.cos(a)*r*.62, Math.sin(a)*38*tilt, 13, 7*tilt, '#f4d59c'); } g.restore();
    for (let i = 0; i < 12; i++) { const a = i*2.4, q = clamp((t - 1.95)/.6); if (q < 1) dot(g, 256 + Math.cos(a)*q*190, 240 - Math.abs(Math.sin(a))*q*110, 4*(1-q), 4*(1-q), WHITE); }
  } else { const sizzle = Math.sin(t*46)*1.4, puff = go(t, 3.4, 1.1), x = 226; dot(g, x, 224 + sizzle, 134, 37, CRUST); dot(g, x, 220 + sizzle - puff*5, 134, 36, DOUGH);
    [[-74,-6,22],[-20,12,18],[34,-10,26],[82,6,17],[-46,-18,14],[8,-22,12]].forEach(([a, b, r], i) => { const k = go(t, 3.45 + i*.15, .4, E.back); dot(g, x + a, 214 + b + sizzle - puff*3, r*k, r*.42*k, '#f3cf90'); const c = go(t, 4.1 + i*.1, .4); dot(g, x + a + 2, 212 + b + sizzle - puff*3, r*.55*c, r*.23*c, '#8a4a1f'); });
    g.strokeStyle = WHITE; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (fry*.7 + i/3) % 1; g.globalAlpha = Math.sin(q*Math.PI)*.85*clamp(fry*2); g.beginPath(); for (let n = 0; n <= 10; n++) g.lineTo(x - 78 + i*78 + Math.sin(n*.7 + t*5)*8, 168 - q*66 - n*7); g.stroke(); } g.globalAlpha = 1; }
}

/* Marcus Milione: a city run, with the stripes trailing behind */
const CITY = [[0,60,96],[62,44,150],[108,70,82],[182,38,128],[222,56,196],[282,46,108],[330,74,140],[408,40,88],[450,60,170],[514,52,112],[570,66,146]];
function runner(g, t) {
  box(g, 0, 0, W, PH, C.paper); dot(g, 372, 176 - go(t, 0, 3.6)*76, 74, 74, C.tab);
  for (const [sp, c, k, y] of [[26, '#d9cdb1', 1.12, 0], [62, C.disk, .82, 0]]) { const o = (t*sp + (sp > 30 ? 190 : 0)) % 640; for (let r = 0; r < 2; r++) for (const [i, [x, w, h]] of CITY.entries()) { const q = x + r*640 - o, hh = h*k; if (q > W || q < -80) continue; box(g, q, 244 - hh, w, hh, c); if (i % 5 === 4) { box(g, q + w/2 - 8, 244 - hh - 20, 16, 20); box(g, q + w/2 - 2, 244 - hh - 48, 4, 30); } if (sp > 30) { g.fillStyle = C.tab; for (let a = 10; a < w - 10; a += 14) for (let b = 14; b < hh - 12; b += 20) if ((a*7 + b*3 + i*11) % 5 < 2) g.fillRect(q + a, 244 - hh + b, 6, 9); } } }
  box(g, 0, 244, W, 66, K); for (let i = 0; i < 6; i++) box(g, ((i*112 - t*330) % 672 + 672) % 672 - 90, 276, 62, 7, C.paper);
  const x = lerp(-70, 236, go(t, .1, 1)), p = t*11.5, bob = Math.abs(Math.sin(p))*9, hy = 176 - bob;
  [C.signal, C.paper, C.tab, K].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 11; g.lineCap = 'butt'; g.beginPath(); for (let n = 0; n <= 24; n++) { const u = n/24; g.lineTo(x - 14 - u*300, 118 + i*10.5 - bob*(1-u) + Math.sin(u*7 - t*9)*13*u); } g.stroke(); });
  const limb = (x1, y1, a, l1, b, l2, c, w, foot) => { const x2 = x1 + Math.sin(a)*l1, y2 = y1 + Math.cos(a)*l1, x3 = x2 + Math.sin(b)*l2, y3 = y2 + Math.cos(b)*l2; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.stroke(); if (foot) { g.strokeStyle = foot; g.lineWidth = 13; g.beginPath(); g.moveTo(x3 - 2, y3 + 2); g.lineTo(x3 + Math.cos(b)*17, y3 + 2 - Math.sin(b)*17); g.stroke(); } };
  const SK = K, S2 = '#3d3a34', leg = (q, c) => { const a = Math.sin(q)*.95 + .18; limb(x, hy, a, 40, a - .35 - Math.max(0, Math.cos(q))*1.35, 42, c, 15, C.signal); g.strokeStyle = WHITE; g.lineWidth = 21; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, hy - 4); g.lineTo(x + Math.sin(a)*26, hy + Math.cos(a)*26); g.stroke(); }, arm = (q, c) => { const a = Math.sin(q)*1; limb(x + 11, hy - 56, a, 27, a + 1.5, 25, c, 11); };
  arm(p, S2); leg(p + Math.PI, S2); g.strokeStyle = C.signal; g.lineWidth = 31; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 1, hy - 10); g.lineTo(x + 10, hy - 48); g.stroke(); leg(p, SK); arm(p + Math.PI, SK); dot(g, x + 21, hy - 87, 17, 19, SK); g.fillStyle = WHITE; g.beginPath(); g.ellipse(x + 20, hy - 92, 19, 17, 0, Math.PI, TAU); g.fill(); box(g, x + 32, hy - 95, 16, 5, WHITE);
}

/* Orenmeetsworld: a plain can tries on labels until one is worth more */
const LABEL = [
  (g, w, h) => { box(g, 0, 0, w, h, '#e4dcc6'); },
  (g, w, h) => { box(g, 0, 0, w, h, C.disk); for (let i = 0; i < 8; i++) box(g, i*w/4, 0, w/8, h, WHITE); },
  (g, w, h) => { box(g, 0, 0, w, h, WHITE); for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) if ((x+y) % 2) box(g, x*w/8, y*h/6, w/8, h/6, K); },
  (g, w, h) => { box(g, 0, 0, w, h, GREEN); for (let i = 0; i < 4; i++) dot(g, w*(i/2), h/2, w*.17, w*.17, C.tab); },
  (g, w, h) => { [C.signal, WHITE, C.disk, K].forEach((c, i) => box(g, 0, h*(.52 + i*.12), w, h*.12 + 1, c)); box(g, 0, 0, w, h*.52, C.signal); for (const x of [.5, 1.5]) dot(g, w*x, h*.27, w*.19, w*.19, WHITE); },
];
function can(g, x, y, w, h, n, wipe, spin = 0) {
  const e = w*.13; g.save(); g.translate(x - w/2, y - h); dot(g, w/2, h, w/2, e, '#8f8a7d'); box(g, 0, 0, w, h, '#cfcabc'); dot(g, w/2, 0, w/2, e, '#efeadc'); dot(g, w/2, 0, w/2 - 6, e*.66, '#b7b1a2');
  const body = i => { g.save(); g.beginPath(); g.moveTo(0, h*.1); g.ellipse(w/2, h*.1, w/2, e, 0, Math.PI, 0, true); g.lineTo(w, h*.9); g.ellipse(w/2, h*.9, w/2, e, 0, 0, Math.PI); g.closePath(); g.clip(); g.translate(-(spin % 1)*w, h*.08); LABEL[i](g, w, h*.98); g.translate(w, 0); LABEL[i](g, w, h*.98); g.restore(); };
  if (n) body(n-1); g.save(); g.beginPath(); g.rect(0, -e, w*wipe, h + e*3); g.clip(); body(n); g.restore();
  const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(17,17,15,.42)'); s.addColorStop(.28, 'rgba(255,255,255,.3)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(17,17,15,.5)'); g.fillStyle = s; g.beginPath(); g.moveTo(0, 0); g.ellipse(w/2, 0, w/2, e, 0, Math.PI, 0, true); g.lineTo(w, h); g.ellipse(w/2, h, w/2, e, 0, 0, Math.PI); g.fill(); g.restore();
}
function label(g, t) {
  box(g, 0, 0, W, PH, C.tab); box(g, 0, 254, W, 16, K); box(g, 0, 270, W, 40, 'rgba(17,17,15,.16)');
  const n = Math.min(4, Math.max(0, Math.floor((t - .3)/.62))), q = clamp((t - .3 - n*.62)/.3), wide = go(t, 3.35, .6, E.io), S = lerp(1, .74, wide);
  for (const i of [-2, 2, -1, 1]) { const k = go(t, 3.45 + Math.abs(i)*.12, .5, E.back); if (k > 0) can(g, 256 + i*104 + Math.sign(i)*(1-k)*300, 252, 96, 144, 4, 1); }
  can(g, 256, 252 - Math.max(0, Math.sin(clamp((t - .3 - n*.62)/.4)*Math.PI))*(n < 4 || t < 3.2 ? 12 : 0), 130*S, 196*S, n, n ? E.io(q) : 1, n && t < 3.2 ? t*.9 : 0);
  const pop = 1 + .35*Math.sin(clamp((t - .3 - n*.62)/.3)*Math.PI), z = lerp(1, 1.12, wide); g.save(); g.translate(lerp(404, 256, wide), lerp(84, 46, wide)); g.rotate(lerp(.1, -.03, wide)); g.scale(pop*z, pop*z); box(g, -52, -30, 104, 60, n === 4 ? C.signal : WHITE); box(g, -52, 24, 104, 6, K); say(g, ['$2', '$4', '$6', '$9', '$24'][n], 0, -2, 56, K, 'center'); g.restore();
}

/* A link without a scene still gets a page: its name, typed out */
const plain = name => (g, t) => { box(g, 0, 0, W, PH, C.paper); const n = Math.floor(t*14), words = name.split(' '), lines = []; g.font = px(76); for (const w of words) { const l = lines[lines.length-1]; if (l && g.measureText(l + ' ' + w).width < 440) lines[lines.length-1] = l + ' ' + w; else lines.push(w); } let c = 0; lines.forEach((l, i) => { say(g, l.slice(0, Math.max(0, n - c)), 36, 155 + (i - (lines.length-1)/2)*66, 76, K); c += l.length; }); };

const ICON = {
  bulbs:['...###...','...###...','..#####..','.#######.','.#######.','.#######.','..#####..','...###...','....#....'],
  press:['#########','#.......#','#########','#...#...#','#...#####','#...#...#','#...#####','#########'],
  cards:['..#######','###.....#','..#.###.#','###.....#','..#.###.#','###.....#','..#######'],
  dough:['.####....','######...','######...','######...','.#####...','.....##..','......##.','.......##'],
  runner:['###......','####..#..','######.#.','########.','#########','.........','#########'],
  label:['..#####..','.#######.','.#.....#.','.#######.','.#######.','.#######.','.#.....#.','..#####..'],
  plain:['#########','#########','#.......#','#.......#','#.......#','#.......#','#########'],
};
/* scene, how long it runs, a good moment to hold still on, tab color, icon color */
const KIND = { bulbs:[bulbs, 5.6, 2.8, K, C.tab], press:[press, 5.2, 4.4, C.tab, K], cards:[cards, 5.8, 4.4, C.disk, C.paper], dough:[dough, 5.8, 5.2, C.signal, K], runner:[runner, 5, 2.4, C.paper, K], label:[label, 5.4, 4.8, C.tab, K] };
const FULL = 54;

window.Lab.tabs = {
  id:'osborne', ar:.74, wide:.94, tall:.9, big:3, bg:'disk', bands:['signal','paper','tab','toner'], y:.03, tail:[-.24,-.24,.5], from:[.75,-.75], cur:'light',
  setup(st, m) {
    const links = [...document.querySelectorAll('[data-tab]')], T = links.map(a => { const k = KIND[a.dataset.tab]; return k ? { k, icon:ICON[a.dataset.tab], name:a.textContent } : { k:[plain(a.textContent), 4.5, 4, C.paper, K], icon:ICON.plain, name:a.textContent }; }), N = T.length;
    const Q = [[.3565,.1974],[.4891,.1686],[.5096,.3085],[.3761,.3431]], g = m.g = st.screen(m, W, H, Q, 'tiny');
    const lamps = [[.15,.3045],[.5672,.209]].map(([x, y]) => { const e = make('i', 'led', m.front); e.style.cssText = `left:${x*100}%;top:${y*100}%`; return e; });
    m.n = 0; m.at = 0; m.s = 0; m.p = 0; m.c = 0; m.mode = 'off'; m.hold = false; m.rows = 1; m.led = 0;
    const kind = i => i < N ? i : (i*5 + Math.floor(i/6)*2 + (i*i) % 3) % N;
    const wide = i => i === m.at && m.n <= N ? 132 : (W - 8 - 132)/Math.max(1, N-1);
    const tabAt = i => { if (m.n > N) return [4 + (i % 6)*84, Math.floor(i/6)*ROW, 84]; let x = 4; for (let j = 0; j < i; j++) x += wide(j); return [x, 0, wide(i)]; };
    const icon = (rows, x, y, u, c) => { g.fillStyle = c; rows.forEach((r, b) => [...r].forEach((ch, a) => { if (ch === '#') g.fillRect(x + (a - r.length/2)*u, y + (b - rows.length/2)*u, u + .4, u + .4); })); };
    m.draw = () => {
      g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; box(g, 0, 0, W, H, '#14120f'); if (!m.p) return;
      const o = m.c, h = m.p < 1 ? Math.max(4, H*clamp((m.p-.3)/.7)) : H*(1-clamp(o/.6)) + 4*(o > 0), w = m.p < 1 ? W*clamp(m.p/.3) : W*(1 - clamp((o-.6)/.4)); if (o >= 1) return;
      g.save(); g.beginPath(); g.rect((W-w)/2, (H-h)/2, w, h); g.clip();
      box(g, 0, 0, W, H, '#4a463f'); const top = m.rows*ROW, a = T[m.at];
      if (m.n > m.at && a) { g.save(); g.translate(0, top + BAR); g.beginPath(); g.rect(0, 0, W, PH); g.clip(); if (m.mode === 'boot') box(g, 0, 0, W, PH, a.k[3]); else a.k[0](g, m.s); g.restore(); }
      for (let i = 0; i < m.n; i++) { const t = T[kind(i)], [x, y, tw] = tabAt(i), on = i === m.at && m.n <= N, lift = on ? 4 : 9; g.fillStyle = t.k[3]; g.beginPath(); g.roundRect(x + 2, y + lift, tw - 4, ROW - lift, [10,10,0,0]); g.fill(); if (!on) { g.fillStyle = 'rgba(17,17,15,.16)'; g.fillRect(x + 2, y + ROW - 4, tw - 4, 4); } icon(t.icon, x + (on ? 34 : tw/2), y + ROW/2 + 3, 3, t.k[4]); if (on) say(g, 'x', x + tw - 26, y + ROW/2, 40, t.k[4], 'center'); }
      box(g, 0, top, W, BAR, a ? a.k[3] : K); g.fillStyle = WHITE; g.beginPath(); g.roundRect(9, top + 7, W - 18, BAR - 14, 8); g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke(); if (m.mode !== 'boot' && a) say(g, a.name, 24, top + BAR/2 - 1, 38, K);
      if (m.mode === 'run' && m.p === 1) box(g, 9, top + BAR - 11, (W-18)*clamp(m.hold ? 1 : m.s/a.k[1]), 4, C.signal);
      if (m.full > .3) { const k = E.back(clamp((m.full-.3)/.25)), x = Math.sin(m.full*60)*4*(m.full < .8); g.save(); g.translate(W/2 + x, H/2); g.scale(k, k); box(g, -206, -78, 412, 156, K); box(g, -198, -70, 396, 140, WHITE); box(g, -190, -62, 380, 124, C.signal); say(g, 'Too many tabs', 0, -3, 68, K, 'center'); g.restore(); }
      if (o || m.p < 1) { g.fillStyle = `rgba(255,253,246,${o ? .35 + o*.65 : 1 - m.p})`; g.fillRect(0, 0, W, H); }
      g.restore(); g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5);
    };
    m.mark = () => { links.forEach((a, i) => { const on = m.mode === 'run' && i === m.at; a.style.setProperty('--p', on ? (m.hold || calm ? 1 : clamp(m.s/T[i].k[1])) : 0); }); lamps[0].style.opacity = m.mode === 'pile' && !m.full ? +(Math.random() > .4) : 0; lamps[1].style.opacity = m.led > 0 && Math.random() > .3 ? 1 : 0; };
    m.go = i => { m.mode = 'run'; m.n = N; m.at = i; m.s = calm ? T[i].k[2] : 0; m.p = Math.max(m.p, calm ? 1 : .02); m.c = m.full = 0; m.rows = 1; m.led = .5; m.over = false; m.draw(); m.mark(); };
    m.boot = () => { Object.assign(m, { mode:'boot', n:0, at:0, s:0, p:.02, c:0, full:0, rows:1, over:false, b:0, led:1.4 }); };
    const near = () => Math.min((innerWidth < 820 ? .62 : .5)*st.W/(.1326*m.w), .78*st.H/(.175*m.h));
    m.look = d => st.zoom(d, .434, .2546, near());
    m.still = () => { const k = near(), x = .066*m.w*k/st.W, y = .2454*m.h*k/st.H; Object.assign(st.s, { k, r:0, x, y, tx:x - .15, ty:y - .3, tk:.7 }); };
    /* The whole life of it: on, through the tabs, too many tabs, crash, and Sam presses Reset */
    m.start = async () => { await st.point(.677, .3716, .8); await st.click(); st.leave(); m.boot(); await st.wait(.2); await m.look(1.15); };
    m.live = async () => { for (;;) { while (!m.over) await st.wait(.15); await st.wait(.25); await st.to(1, st.rest(m)); await st.wait(.5); await m.start(); } };
    const take = (i, hold) => { m.hold = hold; if (!calm) { const first = !st.user || m.over || m.mode === 'off'; st.user = true; if (first) { st.c.o = 0; st.run(async () => { await m.look(.6); await m.live(); }); } } m.go(i); };
    m.free = () => { if (m.hold) { m.hold = false; if (m.mode === 'run') m.s = Math.min(m.s, T[m.at].k[1] - .8); } };
    links.forEach((a, i) => { a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && st.started && take(i, true)); a.addEventListener('pointerleave', m.free); a.addEventListener('focus', () => a.matches(':focus-visible') && st.started && take(i, true)); a.addEventListener('blur', m.free); });
    /* Tap a tab on the little screen to open it; tap anywhere else for the next one */
    m.tap = e => {
      const b = m.el.getBoundingClientRect(), u = (e.clientX - b.left)/b.width - Q[0][0], v = (e.clientY - b.top)/b.height - Q[0][1], ax = Q[1][0]-Q[0][0], ay = Q[1][1]-Q[0][1], bx = Q[3][0]-Q[0][0], by = Q[3][1]-Q[0][1], d = ax*by - ay*bx, X = (u*by - v*bx)/d*W, Y = (ax*v - ay*u)/d*H;
      if (m.mode === 'run' && Math.abs(st.s.r) < .02 && Y > -14 && Y < ROW) for (let i = 0; i < N; i++) { const [x, , w] = tabAt(i); if (X >= x && X < x + w) return take(i, false); }
      take(m.mode === 'run' ? (m.at + 1) % N : 0, false);
    };
    m.step = dt => {
      m.led = Math.max(0, m.led - dt); if (m.mode === 'off') return; m.p = Math.min(1, m.p + dt*3.4);
      if (m.mode === 'boot') { m.b += dt; m.n = Math.min(N, Math.max(0, Math.floor((m.b - .55)/.13))); if (m.b > .55 + N*.13 + .35) m.go(0); }
      else if (m.mode === 'run') { m.s += dt; if (m.s > T[m.at].k[1]) { if (m.hold) { m.s = 0; } else if (m.at < N-1) m.go(m.at+1); else { m.mode = 'pile'; m.b = 0; } } }
      else if (m.mode === 'pile') { m.b += dt; m.s += dt*.3; m.n = Math.min(FULL, N + Math.floor((FULL-N)*(m.b/3.2)**2.3)); m.rows = Math.max(m.rows, lerp(m.rows, Math.ceil(m.n/6), 1 - Math.exp(-dt*16))); if (m.n >= FULL) { m.full += dt; m.rows = 9; } if (m.full > 1.7) m.c = Math.min(1, m.c + dt*3.2); if (m.c >= 1) { m.mode = 'off'; m.p = 0; m.over = true; } }
    };
  },
  reset(st, m) { if (!st.user) { m.mode = 'off'; m.p = 0; m.n = 0; } m.draw(); m.mark(); }, done(st, m) { m.still(); m.go(0); },
  tick(dt, st, m) { m.step(dt); m.draw(); m.mark(); },
  async act(st, m) { if (st.user) { if (m.mode === 'off') m.boot(); await m.look(.8); return m.live(); } await st.wait(.35); await m.start(); await m.live(); },
};
})();
