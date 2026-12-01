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

  // Small strand over the printing press
  var press = document.querySelector('.printing-press');
  if (press) {
    var fs = el('svg', { class: 'hl-footer-strand', viewBox: '0 0 560 46', 'aria-hidden': 'true' });
    defs(fs, 'hlF', 3); defs(fs, 'hlFBig', 10);
    var fp = el('path', { d: 'M10 6Q140 40 280 10Q420 40 550 6', fill: 'none', stroke: '#0D1D14', 'stroke-width': 1.3 }, fs);
    press.insertBefore(fs, press.firstChild);
    var fl = fp.getTotalLength();
    for (var i = 0; i < 12; i++) {
      var q = fp.getPointAtLength(fl * (i + 0.5) / 12);
      bulb(fs, q.x, q.y, COLORS[(i + 2) % COLORS.length], 0.8, { filter: 'hlF', cast: true, tilt: ((i * 29) % 13) - 6, twinkle: i % 5 === 1, delay: i * 0.4 });
    }
  }
})();
