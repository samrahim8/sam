// Holiday layer: string of C9 bulbs, warm room light, grain. Runs only when <html> has .holiday.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('holiday')) return;

  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#E0463A', '#49B36B', '#3D7BE0', '#F08A2C', '#F3C84B'];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function defs(svg, id, blur) {
    var d = el('defs', {}, svg);
    var f = el('filter', { id: id, x: '-300%', y: '-300%', width: '700%', height: '700%' }, d);
    el('feGaussianBlur', { stdDeviation: blur }, f);
  }

  // One C9 bulb hanging from (x, y): colored light cast on the wall, glow, socket, glass, shine.
  function bulb(parent, x, y, color, scale, opts) {
    var g = el('g', { class: 'hl-bulb', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (opts.tilt || 0) + ') scale(' + scale + ')' }, parent);
    if (opts.cast) el('circle', { class: 'hl-cast', cx: 0, cy: 16, r: 46, fill: color, opacity: 0.2, style: '--o:.2', filter: 'url(#' + opts.filter + 'Big)' }, g);
    el('ellipse', { class: 'hl-glow', cx: 0, cy: 13, rx: 11, ry: 14, fill: color, opacity: 0.6, style: '--o:.6', filter: 'url(#' + opts.filter + ')' }, g);
    el('rect', { x: -3.2, y: -1, width: 6.4, height: 6.5, rx: 1.2, fill: '#162219' }, g);
    el('path', { class: 'hl-glass', d: 'M-4.8 5.2C-7.4 9.5 -6.8 16.6 0 20.6C6.8 16.6 7.4 9.5 4.8 5.2Z', fill: color }, g);
    el('path', { class: 'hl-shine', d: 'M-2.1 8.2C-3.1 11.2 -2.6 14.4 -1 16.4', stroke: '#fff', 'stroke-width': 1.2, fill: 'none', opacity: 0.55, 'stroke-linecap': 'round' }, g);
    if (opts.dead) g.classList.add('off');
    if (opts.twinkle && !reduced) {
      g.classList.add('hl-twinkle');
      [].forEach.call(g.querySelectorAll('.hl-glow, .hl-cast'), function (n) { n.style.animationDelay = opts.delay + 's'; });
    }
    g.addEventListener('click', function () { g.classList.toggle('off'); });
    return g;
  }

  // Warm light + grain overlays
  var warm = document.createElement('div'); warm.className = 'hl-warm'; warm.setAttribute('aria-hidden', 'true');
  var grain = document.createElement('div'); grain.className = 'hl-grain'; grain.setAttribute('aria-hidden', 'true');
  document.body.prepend(warm);
  document.body.appendChild(grain);

  // Light that follows the mouse (or drifts on its own on touch screens)
  var glow = document.createElement('div'); glow.className = 'hl-cursor'; glow.setAttribute('aria-hidden', 'true');
  warm.after(glow);
  (function () {
    if (!/[?&]glow=1/.test(location.search)) return; // TEMP: testing gate
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var tx = innerWidth * 0.5, ty = innerHeight * 0.38, x = tx, y = ty, t0 = performance.now(), moved = false;
    var bulbsCache = [], cacheAt = 0;
    function cacheBulbs() {
      bulbsCache = [].map.call(document.querySelectorAll('.hl-bulb'), function (b) {
        var r = b.getBoundingClientRect();
        return { el: b, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY,
                 glow: b.querySelector('.hl-glow'), cast: b.querySelector('.hl-cast'), hot: false };
      });
      cacheAt = performance.now();
    }
    function set(name, v) { glow.style.setProperty(name, v.toFixed(1) + 'px'); }
    function frame(now) {
      if (document.hidden) { requestAnimationFrame(frame); return; }
      var t = (now - t0) / 1000;
      if (!fine && !moved) { // touch: slow drift around the page
        tx = innerWidth * (0.5 + 0.32 * Math.sin(t * 0.21));
        ty = innerHeight * (0.42 + 0.26 * Math.sin(t * 0.17 + 1.3));
      }
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      var a = t * 0.9, r = 120;
      set('--x', x); set('--y', y);
      set('--rx', x + Math.cos(a) * r); set('--ry', y + Math.sin(a) * r * 0.8);
      set('--gx', x + Math.cos(a + Math.PI) * r); set('--gy', y + Math.sin(a + Math.PI) * r * 0.8);
      // bulbs near the light brighten
      if (fine) {
        if (now - cacheAt > 1500) cacheBulbs();
        var px = x + scrollX, py = y + scrollY;
        for (var i = 0; i < bulbsCache.length; i++) {
          var b = bulbsCache[i], d = Math.hypot(b.x - px, b.y - py), k = Math.max(0, 1 - d / 190);
          if (k > 0 || b.hot) {
            if (b.glow && !b.el.classList.contains('hl-twinkle')) b.glow.style.opacity = k > 0 ? (0.6 + 0.4 * k).toFixed(2) : '';
            if (b.cast && !b.el.classList.contains('hl-twinkle')) b.cast.style.opacity = k > 0 ? (0.2 + 0.35 * k).toFixed(2) : '';
            b.hot = k > 0;
          }
        }
      }
      requestAnimationFrame(frame);
    }
    if (reduced) { glow.classList.add('on'); return; }
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; if (fine) moved = true; glow.classList.add('on'); }, { passive: true });
    addEventListener('touchmove', function (e) { var p = e.touches[0]; if (p) { tx = p.clientX; ty = p.clientY; moved = true; } }, { passive: true });
    addEventListener('touchend', function () { moved = false; }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { if (fine) glow.classList.remove('on'); });
    addEventListener('resize', function () { cacheAt = 0; });
    if (!fine) glow.classList.add('on');
    requestAnimationFrame(frame);
  })();

  // Top strand: draped swoops across the full width
  var wrap = document.createElement('div');
  wrap.className = 'hl-strand';
  wrap.setAttribute('aria-hidden', 'true');
  document.body.prepend(wrap);

  function drawTop(first) {
    var W = Math.max(320, document.documentElement.clientWidth);
    var phone = W < 640;
    var swoops = Math.max(2, Math.round(W / (phone ? 200 : 470)));
    var span = W / swoops, sag = phone ? 30 : 56, top = 4;
    var spacing = phone ? 40 : 50, scale = phone ? 0.95 : 1.12;
    wrap.innerHTML = '';
    var svg = el('svg', { viewBox: '0 0 ' + W + ' 150', preserveAspectRatio: 'none' }, wrap);
    defs(svg, 'hlG', 4.5); defs(svg, 'hlGBig', 18);
    var wire = '', paths = [];
    for (var s = 0; s < swoops; s++) {
      var x0 = s * span, x1 = x0 + span, xm = x0 + span / 2;
      var d = 'M' + x0 + ' ' + top + 'Q' + xm + ' ' + (top + sag * 2) + ' ' + x1 + ' ' + top;
      wire += d;
      paths.push(el('path', { d: d, fill: 'none' }, svg));
    }
    el('path', { d: wire, fill: 'none', stroke: '#0D1D14', 'stroke-width': 1.6 }, svg);
    var layer = el('g', {}, svg);
    var n = 0, deadAt = Math.max(3, Math.floor(swoops * Math.max(2, Math.round(span / spacing)) * 0.62));
    paths.forEach(function (p) {
      var len = p.getTotalLength(), count = Math.max(2, Math.round(span / spacing));
      for (var i = 0; i < count; i++) {
        var pt = p.getPointAtLength(len * (i + 0.5) / count);
        var tilt = ((n * 37) % 15) - 7;
        bulb(layer, pt.x, pt.y, COLORS[n % COLORS.length], scale, {
          filter: 'hlG', cast: true, tilt: tilt, dead: n === deadAt,
          twinkle: n % 6 === 2, delay: (n % 5) * 0.7
        });
        n++;
      }
      p.remove();
    });
    // Lights come on like a strand being plugged in. Visible by default; the flicker only plays over it.
    if (first && !reduced && layer.animate) {
      layer.animate([
        { opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.3 }, { opacity: 0.15, offset: 0.42 },
        { opacity: 1, offset: 0.55 }, { opacity: 0.45, offset: 0.66 }, { opacity: 1, offset: 0.78 }, { opacity: 1 }
      ], { duration: 1300, easing: 'linear' });
    }
  }
  drawTop(true);
  var t;
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { drawTop(false); }, 150); });

  // Christmas room in place of the printing press: TV + VCR, VHS tapes, window with a palm in lights,
  // a Christmas list, and the tree with presents. Objects open the matching section above.
  // The drawing lives in assets/holiday-scene.svg (room coordinates, scaled 0.6 inside #hsAll).
  var press = document.querySelector('.printing-press');
  if (press) {
    if (!document.querySelector('link[data-hl-font]')) {
      var f = document.createElement('link');
      f.rel = 'stylesheet'; f.setAttribute('data-hl-font', '');
      f.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap';
      document.head.appendChild(f);
    }
    var foot = document.createElement('footer');
    foot.className = 'hl-scene';
    foot.setAttribute('aria-label', 'A living room on Christmas Eve');
    var svg = el('svg', { viewBox: '0 0 870 400', role: 'group' }, foot);
    press.parentNode.insertBefore(foot, press.nextSibling);
    fetch('/assets/holiday-scene.svg').then(function (r) { return r.text(); }).then(function (txt) {
    var doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    [].forEach.call(doc.documentElement.childNodes, function (n) { svg.appendChild(document.importNode(n, true)); });
    var $ = function (id) { return svg.querySelector('#hs-' + id); };

    function along(id, n, scale, deadIndex, offset) {
      var p = $(id), len = p.getTotalLength(), parent = $('bulbs');
      for (var i = 0; i < n; i++) {
        var pt = p.getPointAtLength(len * (i + 0.5) / n);
        bulb(parent, pt.x, pt.y, COLORS[(i + offset) % COLORS.length], scale, {
          filter: 'hs-glow', tilt: ((i * 37) % 13) - 6, dead: i === deadIndex,
          twinkle: (i + offset) % 5 === 2, delay: (i % 4) * 0.8
        });
      }
    }
    along('strand1', 4, 0.9, -1, 0);
    along('strand2', 6, 1, -1, 2);
    along('strand3', 8, 1.05, 5, 1);
    along('strand4', 10, 1.1, -1, 3);

    // palm wrapped in lights
    var trunk = $('palmTrunk'), tl = trunk.getTotalLength(), win = trunk.parentNode;
    for (var i = 0; i <= 60; i += 2) {
      var t = i / 60, pt = trunk.getPointAtLength(tl * t), x = pt.x + Math.sin(t * Math.PI * 14) * 6;
      if (Math.cos(t * Math.PI * 14) > -0.2) {
        var c = COLORS[(i / 2) % COLORS.length];
        el('circle', { cx: x, cy: pt.y, r: 5, fill: c, opacity: 0.5, filter: 'url(#hs-glow-sm)' }, win);
        el('circle', { cx: x, cy: pt.y, r: 2, fill: c }, win);
      }
    }
    ['roofLights1', 'roofLights2'].forEach(function (id, k) {
      var r = $(id), rl = r.getTotalLength(), parent = r.parentNode;
      for (var j = 0; j < 11; j++) {
        var q = r.getPointAtLength(rl * (j + 0.5) / 11), c = k ? '#F3C84B' : COLORS[j % COLORS.length];
        el('circle', { cx: q.x, cy: q.y + 2, r: 4, fill: c, opacity: 0.45, filter: 'url(#hs-glow-sm)' }, parent);
        el('circle', { cx: q.x, cy: q.y + 2, r: 1.6, fill: c }, parent);
      }
    });
    [[640,210],[690,236],[718,198],[790,214],[872,268],[662,292],[808,296],[860,190],[700,330],[650,392],[876,382]].forEach(function (p, i) {
      el('circle', { cx: p[0], cy: p[1], r: i % 3 ? 1 : 1.6, opacity: i % 2 ? 0.6 : 0.9, fill: '#EDE7D4' }, $('stars'));
    });

    // VHS tapes, one per job
    var jobs = ['Newspaper Department', 'Consulting', 'Switchyards', 'Street FC', 'Guild', 'Disney', 'Lokal Travel'];
    var light = [false, true, false, false, true, false, false];
    jobs.forEach(function (name, i) {
      var y = 720 - (i + 1) * 28, g = el('g', { transform: 'translate(' + [0, 4, -3, 2, -2, 5, -1][i] + ' 0)' }, $('tapes'));
      el('rect', { x: 440, y: y, width: 124, height: 5, fill: light[i] ? '#F3EEDF' : '#3A4640' }, g);
      el('rect', { x: 440, y: y + 5, width: 124, height: 22, fill: light[i] ? 'url(#hs-tapeLight)' : 'url(#hs-tapeDark)' }, g);
      el('rect', { x: 440, y: y + 25, width: 124, height: 2, fill: '#000', opacity: 0.45 }, g);
      el('rect', { x: 448, y: y + 8, width: 108, height: 15, fill: '#EEE8D6' }, g);
      el('path', { d: 'M448 ' + (y + 12) + 'H556', stroke: '#C8423A', 'stroke-width': 0.8 }, g);
      el('rect', { x: 561, y: y, width: 3, height: 27, fill: '#F6BE6A', opacity: 0.45 }, g);
      el('text', { x: 502, y: y + 21, 'text-anchor': 'middle', class: 'hs-hand', 'font-size': name.length > 14 ? 12.5 : 14 }, g).textContent = name;
    });

    // Objects open their section
    function openSection(id) {
      var item = document.getElementById(id);
      if (!item) return;
      if (!item.classList.contains('open')) item.querySelector('.trigger').click();
      item.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    function hot(id, fn) {
      var g = $(id);
      g.addEventListener('click', fn);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    }
    hot('hot-presents', function () { openSection('projects'); });
    hot('hot-tapes', function () { openSection('work'); });
    hot('hot-list', function () { openSection('personal-effects'); });

    // The TV plays the Street FC tape
    var playing = null;
    hot('hot-tv', function () {
      var clip = svg.querySelector('[clip-path="url(#hs-screenClip)"]');
      if (playing) { playing.remove(); playing = null; return; }
      playing = el('g', {}, clip);
      el('rect', { x: 166, y: 394, width: 208, height: 136, fill: '#0B1712' }, playing);
      el('image', { href: '/streetfc-secreto.gif', x: 166, y: 394, width: 208, height: 136, preserveAspectRatio: 'xMidYMid slice', opacity: 0.92 }, playing);
      el('rect', { x: 166, y: 394, width: 208, height: 136, fill: 'url(#hs-scan)' }, playing);
      el('rect', { x: 166, y: 394, width: 208, height: 136, fill: '#3A6CD0', opacity: 0.12 }, playing);
      el('text', { x: 182, y: 414, 'font-family': 'Instrument Sans', 'font-weight': 700, 'font-size': 11, fill: '#EDE7D4', 'letter-spacing': 1.5 }, playing).textContent = 'PLAY';
      el('text', { x: 358, y: 414, 'text-anchor': 'end', 'font-family': 'Instrument Sans', 'font-weight': 700, 'font-size': 11, fill: '#EDE7D4', 'letter-spacing': 1.5 }, playing).textContent = 'STREET FC';
    });

    // Phones: drop the window and slide the tree over so everything stays big enough
    function fit() {
      var phone = document.documentElement.clientWidth < 640;
      svg.querySelector('#hsWindow').style.display = phone ? 'none' : '';
      svg.querySelector('#hsRight').setAttribute('transform', phone ? 'translate(-404 0)' : '');
      svg.setAttribute('viewBox', phone ? '0 0 628 400' : '0 0 870 400');
      // keep the wall and floor fading out inside the visible width
      var m = svg.querySelector('#hs-maskX rect');
      if (m) m.setAttribute('width', phone ? '1046' : '1470');
    }
    fit();
    addEventListener('resize', fit);
    });
  }
})();
