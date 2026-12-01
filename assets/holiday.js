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

  // Christmas room in place of the printing press: TV + VCR, VHS tapes, window with a palm in lights,
  // a Christmas list, and the tree with presents. Objects open the matching section above.
  var SCENE = "<defs>\n        <filter id=\"hs-glow\" x=\"-200%\" y=\"-200%\" width=\"500%\" height=\"500%\">\n          <feGaussianBlur stdDeviation=\"7\"/>\n        </filter>\n        <filter id=\"hs-glow-sm\" x=\"-200%\" y=\"-200%\" width=\"500%\" height=\"500%\">\n          <feGaussianBlur stdDeviation=\"3.5\"/>\n        </filter>\n        <radialGradient id=\"hs-treeWarm\" cx=\"50%\" cy=\"50%\" r=\"50%\">\n          <stop offset=\"0\" stop-color=\"#F3C84B\" stop-opacity=\".22\"/>\n          <stop offset=\".55\" stop-color=\"#F08A2C\" stop-opacity=\".07\"/>\n          <stop offset=\"1\" stop-color=\"#F08A2C\" stop-opacity=\"0\"/>\n        </radialGradient>\n        <radialGradient id=\"hs-tvCool\" cx=\"50%\" cy=\"50%\" r=\"50%\">\n          <stop offset=\"0\" stop-color=\"#5B8BE8\" stop-opacity=\".22\"/>\n          <stop offset=\"1\" stop-color=\"#5B8BE8\" stop-opacity=\"0\"/>\n        </radialGradient>\n        <linearGradient id=\"hs-screen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n          <stop offset=\"0\" stop-color=\"#3A6CD0\"/>\n          <stop offset=\"1\" stop-color=\"#244E9E\"/>\n        </linearGradient>\n        <linearGradient id=\"hs-nightSky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n          <stop offset=\"0\" stop-color=\"#0B1B13\"/>\n          <stop offset=\"1\" stop-color=\"#16301F\"/>\n        </linearGradient>\n        <pattern id=\"hs-scan\" width=\"4\" height=\"4\" patternUnits=\"userSpaceOnUse\">\n          <rect width=\"4\" height=\"2\" fill=\"#000\" opacity=\".12\"/>\n        </pattern>\n        <clipPath id=\"hs-winClip\"><rect x=\"612\" y=\"182\" width=\"276\" height=\"326\"/></clipPath>\n        <clipPath id=\"hs-screenClip\"><rect x=\"166\" y=\"394\" width=\"208\" height=\"136\" rx=\"18\"/></clipPath>\n      </defs>\n<g id=\"hsAll\" transform=\"translate(-54 -72) scale(0.6)\">\n<ellipse cx=\"1300\" cy=\"430\" rx=\"420\" ry=\"360\" fill=\"url(#hs-treeWarm)\"/>\n      <ellipse cx=\"270\" cy=\"470\" rx=\"260\" ry=\"200\" fill=\"url(#hs-tvCool)\"/>\n<path class=\"hsl\" d=\"M90 720H1560\"/><path class=\"hsl thin\" d=\"M90 734H1560\"/>\n<g id=\"hsWindow\"><!-- ===== WINDOW ===== -->\n      <g>\n        <rect x=\"612\" y=\"182\" width=\"276\" height=\"326\" fill=\"url(#hs-nightSky)\"/>\n        <g clip-path=\"url(#hs-winClip)\">\n          <g id=\"hs-stars\" fill=\"#EDE7D4\"></g>\n          <circle cx=\"842\" cy=\"226\" r=\"16\" fill=\"#EDE7D4\" opacity=\".9\"/>\n          <circle cx=\"836\" cy=\"221\" r=\"15\" fill=\"#0B1B13\"/>\n          <!-- neighbor roofline -->\n          <path d=\"M600 470L660 438L720 470V520H600Z\" fill=\"#0A1A11\" stroke=\"#2F4A38\" stroke-width=\"1.2\"/>\n          <path d=\"M760 480L830 446L900 480V520H760Z\" fill=\"#0A1A11\" stroke=\"#2F4A38\" stroke-width=\"1.2\"/>\n          <path id=\"hs-roofLights1\" d=\"M604 470L660 440L718 470\" fill=\"none\" stroke=\"#2F4A38\" stroke-width=\"1\"/>\n          <path id=\"hs-roofLights2\" d=\"M764 480L830 448L898 480\" fill=\"none\" stroke=\"#2F4A38\" stroke-width=\"1\"/>\n          <rect x=\"676\" y=\"482\" width=\"14\" height=\"16\" fill=\"#F3C84B\" opacity=\".55\"/>\n          <!-- palm -->\n          <path id=\"hs-palmTrunk\" d=\"M770 520C772 470 760 400 742 318\" fill=\"none\" stroke=\"#3B5A46\" stroke-width=\"9\" stroke-linecap=\"round\"/>\n          <g fill=\"none\" stroke=\"#3B5A46\" stroke-width=\"3.5\" stroke-linecap=\"round\">\n            <path d=\"M742 318C716 296 684 296 656 312\"/>\n            <path d=\"M742 318C726 284 700 270 672 268\"/>\n            <path d=\"M742 318C750 282 772 266 800 262\"/>\n            <path d=\"M742 318C772 300 806 304 830 324\"/>\n            <path d=\"M742 318C764 322 790 340 800 366\"/>\n            <path d=\"M742 318C720 326 700 346 694 372\"/>\n          </g>\n          <path id=\"hs-palmSpiral\" d=\"\" fill=\"none\"/>\n        </g>\n        <!-- frame -->\n        <rect class=\"hsl\" x=\"604\" y=\"174\" width=\"292\" height=\"342\" rx=\"2\"/>\n        <rect class=\"hsl\" x=\"612\" y=\"182\" width=\"276\" height=\"326\"/>\n        <path class=\"hsl\" d=\"M750 182V508M612 345H888\"/>\n        <rect class=\"hsf\" x=\"590\" y=\"516\" width=\"320\" height=\"14\" rx=\"2\"/>\n        <!-- curtains -->\n        <path class=\"hsf\" d=\"M566 150C580 250 572 420 590 540L620 540C606 420 612 250 600 150Z\"/>\n        <path class=\"hsf\" d=\"M934 150C920 250 928 420 910 540L880 540C894 420 888 250 900 150Z\"/>\n        <path class=\"hsl\" d=\"M548 150H952\"/>\n        <circle class=\"hsf\" cx=\"548\" cy=\"150\" r=\"6\"/><circle class=\"hsf\" cx=\"952\" cy=\"150\" r=\"6\"/>\n        <!-- poinsettia on sill -->\n        <path class=\"hsf2\" d=\"M732 516L738 494H762L768 516Z\"/>\n        <g fill=\"#C8423A\" stroke=\"#7E2722\" stroke-width=\"1\" transform=\"translate(750 492) scale(1.6) translate(-750 -492)\">\n          <path d=\"M750 492L736 476L752 482Z\"/><path d=\"M750 492L766 474L756 484Z\"/>\n          <path d=\"M750 492L732 490L746 498Z\"/><path d=\"M750 492L770 492L756 498Z\"/>\n          <path d=\"M750 492L748 470L754 484Z\"/>\n        </g>\n        <circle cx=\"750\" cy=\"490\" r=\"3.5\" fill=\"#F3C84B\"/>\n      </g>\n\n      </g>\n<!-- ===== TV + VCR (Work) ===== -->\n      <g class=\"hs-hot\" id=\"hs-hot-tv\" tabindex=\"0\" role=\"button\" aria-label=\"TV\">\n        <rect class=\"hs-halo\" x=\"128\" y=\"356\" width=\"284\" height=\"220\" rx=\"26\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 6\"/>\n        <!-- stand -->\n        <rect class=\"hsf\" x=\"110\" y=\"572\" width=\"320\" height=\"148\" rx=\"4\"/>\n        <path class=\"hsl thin\" d=\"M110 646H430M270 646V720\"/>\n        <circle class=\"hsl\" cx=\"250\" cy=\"683\" r=\"3\"/><circle class=\"hsl\" cx=\"290\" cy=\"683\" r=\"3\"/>\n        <path class=\"hsl\" d=\"M126 720V732M414 720V732\"/>\n        <!-- VCR -->\n        <rect class=\"hsf2\" x=\"138\" y=\"588\" width=\"264\" height=\"40\" rx=\"3\"/>\n        <rect x=\"160\" y=\"600\" width=\"120\" height=\"8\" rx=\"2\" fill=\"#0F2318\" stroke=\"var(--line)\" stroke-width=\"1\"/>\n        <rect x=\"318\" y=\"598\" width=\"68\" height=\"20\" rx=\"2\" fill=\"#0B1712\"/>\n        <text class=\"hs-clock\" x=\"352\" y=\"614\" text-anchor=\"middle\" font-family=\"Instrument Sans\" font-weight=\"700\" font-size=\"15\" fill=\"#6CF08E\" letter-spacing=\"1\">12:00</text>\n        <circle cx=\"298\" cy=\"608\" r=\"2.5\" fill=\"#C8423A\"/>\n        <!-- CRT -->\n        <rect class=\"hsf\" x=\"140\" y=\"370\" width=\"260\" height=\"198\" rx=\"22\"/>\n        <rect class=\"hsf2\" x=\"150\" y=\"380\" width=\"240\" height=\"166\" rx=\"20\"/>\n        <g class=\"hs-flicker\">\n          <rect x=\"166\" y=\"394\" width=\"208\" height=\"136\" rx=\"18\" fill=\"url(#hs-screen)\"/>\n          <rect x=\"166\" y=\"394\" width=\"208\" height=\"136\" rx=\"18\" fill=\"url(#hs-scan)\"/>\n          <rect x=\"166\" y=\"394\" width=\"208\" height=\"136\" rx=\"18\" fill=\"#5B8BE8\" opacity=\".25\" filter=\"url(#hs-glow)\"/>\n          <g clip-path=\"url(#hs-screenClip)\">\n            <text x=\"184\" y=\"420\" font-family=\"Instrument Sans\" font-weight=\"700\" font-size=\"11\" fill=\"#EDE7D4\" letter-spacing=\"1.5\">PLAY</text>\n            <text x=\"356\" y=\"420\" text-anchor=\"end\" font-family=\"Instrument Sans\" font-weight=\"700\" font-size=\"11\" fill=\"#EDE7D4\" letter-spacing=\"1.5\">CH 03</text>\n            <text x=\"270\" y=\"470\" text-anchor=\"middle\" font-family=\"Instrument Serif\" font-size=\"26\" fill=\"#EDE7D4\">Press play</text>\n            <rect x=\"214\" y=\"492\" width=\"112\" height=\"5\" rx=\"2.5\" fill=\"#EDE7D4\" opacity=\".35\"/>\n            <rect x=\"214\" y=\"492\" width=\"70\" height=\"5\" rx=\"2.5\" fill=\"#EDE7D4\"/>\n          </g>\n        </g>\n        <circle class=\"hsl\" cx=\"362\" cy=\"556\" r=\"3\"/><circle class=\"hsl\" cx=\"376\" cy=\"556\" r=\"3\"/>\n        <path class=\"hsl thin\" d=\"M170 556H250\"/>\n        <!-- rabbit ears -->\n        <path class=\"hsl\" d=\"M262 370L236 300M278 370L312 296\"/>\n        <circle class=\"hsf\" cx=\"236\" cy=\"300\" r=\"3\"/><circle class=\"hsf\" cx=\"312\" cy=\"296\" r=\"3\"/>\n        <path class=\"hsf2\" d=\"M254 370Q270 356 286 370Z\"/>\n        <text class=\"hs-label\" x=\"270\" y=\"344\" text-anchor=\"middle\">Press play</text>\n      </g>\n\n      \n<!-- ===== VHS stack (Work) ===== -->\n      <g class=\"hs-hot\" id=\"hs-hot-tapes\" tabindex=\"0\" role=\"button\" aria-label=\"Work\">\n        <rect class=\"hs-halo\" x=\"430\" y=\"514\" width=\"146\" height=\"212\" rx=\"10\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 6\"/>\n        <g id=\"hs-tapes\"></g>\n        <text class=\"hs-label\" x=\"501\" y=\"500\" text-anchor=\"middle\">Work</text>\n      </g>\n\n      \n<g id=\"hsRight\"><!-- ===== Christmas list (Personal Effects) ===== -->\n      <g class=\"hs-hot\" id=\"hs-hot-list\" tabindex=\"0\" role=\"button\" aria-label=\"Personal Effects\">\n        <g transform=\"rotate(-3 1020 390)\">\n          <rect class=\"hs-halo\" x=\"944\" y=\"290\" width=\"152\" height=\"196\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 6\"/>\n          <rect x=\"954\" y=\"300\" width=\"132\" height=\"176\" fill=\"#EDE7D4\"/>\n          <path d=\"M954 300H1086V476H954Z\" fill=\"none\" stroke=\"#C9C2AA\" stroke-width=\"1\"/>\n          <g stroke=\"#9DB3C9\" stroke-width=\".8\" opacity=\".7\">\n            <path d=\"M960 346H1080M960 368H1080M960 390H1080M960 412H1080M960 434H1080M960 456H1080\"/>\n          </g>\n          <path d=\"M972 300V476\" stroke=\"#D9938B\" stroke-width=\".9\" opacity=\".8\"/>\n          <text class=\"hs-hand\" x=\"1020\" y=\"332\" font-size=\"21\" text-anchor=\"middle\">Christmas list</text>\n          <g fill=\"none\" stroke=\"#1E3B2B\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\".6\">\n            <path d=\"M994 361C1012 356 1030 364 1050 358S1070 360 1076 357\"/>\n            <path d=\"M994 383C1010 378 1026 386 1044 380\"/>\n            <path d=\"M994 405C1014 400 1034 408 1056 402S1068 404 1074 402\"/>\n          </g>\n          <text class=\"hs-hand\" x=\"978\" y=\"366\" font-size=\"17\">1</text>\n          <text class=\"hs-hand\" x=\"978\" y=\"388\" font-size=\"17\">2</text>\n          <text class=\"hs-hand\" x=\"978\" y=\"410\" font-size=\"17\">3</text>\n          <rect x=\"992\" y=\"292\" width=\"56\" height=\"16\" fill=\"#E8DFBE\" opacity=\".75\" transform=\"rotate(4 1020 300)\"/>\n        </g>\n        <text class=\"hs-label\" x=\"1020\" y=\"276\" text-anchor=\"middle\">Personal Effects</text>\n      </g>\n\n      <!-- ===== TREE ===== -->\n      <g id=\"hs-tree\">\n        <!-- stand -->\n        <path class=\"hsf2\" d=\"M1262 648H1338L1346 700H1254Z\"/>\n        <path class=\"hsl thin\" d=\"M1258 674H1342\"/>\n        <rect class=\"hsf\" x=\"1290\" y=\"626\" width=\"20\" height=\"24\"/>\n        <!-- tiers -->\n        <path class=\"hsf\" d=\"M1300 470L1110 640Q1150 628 1180 642Q1215 626 1245 644Q1272 628 1300 644Q1328 628 1355 644Q1385 626 1420 642Q1450 628 1490 640Z\"/>\n        <path class=\"hsf2\" d=\"M1300 360L1150 520Q1185 508 1212 522Q1240 506 1270 524Q1300 508 1330 524Q1360 506 1388 522Q1415 508 1450 520Z\"/>\n        <path class=\"hsf\" d=\"M1300 260L1190 400Q1220 390 1244 402Q1270 388 1300 404Q1330 388 1356 402Q1380 390 1410 400Z\"/>\n        <path class=\"hsf2\" d=\"M1300 172L1226 290Q1250 282 1270 292Q1300 278 1330 292Q1350 282 1374 290Z\"/>\n        <!-- tinsel garland -->\n        <g fill=\"none\" stroke=\"#D6C38D\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-dasharray=\"1 6\" opacity=\".9\">\n          <path d=\"M1250 262Q1300 300 1352 262\"/>\n          <path d=\"M1214 372Q1300 420 1390 368\"/>\n          <path d=\"M1170 492Q1300 552 1432 486\"/>\n          <path d=\"M1136 608Q1300 676 1466 604\"/>\n        </g>\n        <!-- light strands (bulbs placed by script) -->\n        <path id=\"hs-strand1\" d=\"M1262 238Q1300 262 1340 236\" fill=\"none\" stroke=\"#0E2117\" stroke-width=\"1.2\"/>\n        <path id=\"hs-strand2\" d=\"M1226 330Q1300 372 1376 326\" fill=\"none\" stroke=\"#0E2117\" stroke-width=\"1.2\"/>\n        <path id=\"hs-strand3\" d=\"M1186 440Q1300 494 1418 436\" fill=\"none\" stroke=\"#0E2117\" stroke-width=\"1.2\"/>\n        <path id=\"hs-strand4\" d=\"M1150 560Q1300 620 1452 556\" fill=\"none\" stroke=\"#0E2117\" stroke-width=\"1.2\"/>\n        <!-- star -->\n        <g transform=\"translate(1300 168)\">\n          <path d=\"M0-30L8.8-9.3L31-9.3L13.1 3.6L19.8 25L0 12.2L-19.8 25L-13.1 3.6L-31-9.3L-8.8-9.3Z\" fill=\"#F3C84B\" opacity=\".55\" filter=\"url(#hs-glow)\"/>\n          <path d=\"M0-24L7-7.4L24.8-7.4L10.5 2.9L15.8 20L0 9.8L-15.8 20L-10.5 2.9L-24.8-7.4L-7-7.4Z\" fill=\"#F3C84B\" stroke=\"#B88A1E\" stroke-width=\"1\"/>\n        </g>\n        <g id=\"hs-bulbs\"></g>\n      </g>\n\n      <!-- ===== PRESENTS (Current Projects) ===== -->\n      <g class=\"hs-hot\" id=\"hs-hot-presents\" tabindex=\"0\" role=\"button\" aria-label=\"Current Projects\">\n        <rect class=\"hs-halo\" x=\"1106\" y=\"604\" width=\"390\" height=\"124\" rx=\"12\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 6\"/>\n        <!-- box 1 -->\n        <g>\n          <rect x=\"1124\" y=\"642\" width=\"112\" height=\"78\" fill=\"#8E2F2A\" stroke=\"var(--line)\" stroke-width=\"1.6\"/>\n          <rect x=\"1172\" y=\"642\" width=\"16\" height=\"78\" fill=\"#D6C38D\"/>\n          <rect x=\"1124\" y=\"672\" width=\"112\" height=\"14\" fill=\"#D6C38D\"/>\n          <path d=\"M1180 642C1160 618 1144 628 1160 640M1180 642C1200 618 1216 628 1200 640\" fill=\"none\" stroke=\"#D6C38D\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n          \n        </g>\n        <!-- box 2 -->\n        <g>\n          <rect x=\"1262\" y=\"666\" width=\"148\" height=\"54\" fill=\"#2E5E8C\" stroke=\"var(--line)\" stroke-width=\"1.6\"/>\n          <rect x=\"1328\" y=\"666\" width=\"16\" height=\"54\" fill=\"#EDE7D4\"/>\n          <path d=\"M1336 666C1314 646 1298 656 1316 664M1336 666C1358 646 1374 656 1356 664\" fill=\"none\" stroke=\"#EDE7D4\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n          <g transform=\"rotate(3 1334 698)\">\n            <rect x=\"1270\" y=\"688\" width=\"128\" height=\"22\" rx=\"3\" fill=\"#EDE7D4\"/>\n            <text class=\"hs-hand\" x=\"1334\" y=\"704\" font-size=\"13\" text-anchor=\"middle\">The Performance Review</text>\n          </g>\n        </g>\n        <!-- box 3 -->\n        <g>\n          <rect x=\"1426\" y=\"626\" width=\"86\" height=\"94\" fill=\"#C9A23A\" stroke=\"var(--line)\" stroke-width=\"1.6\"/>\n          <rect x=\"1462\" y=\"626\" width=\"14\" height=\"94\" fill=\"#1E3B2B\"/>\n          <rect x=\"1426\" y=\"664\" width=\"86\" height=\"14\" fill=\"#1E3B2B\"/>\n          <path d=\"M1469 626C1452 604 1438 614 1452 624M1469 626C1486 604 1500 614 1486 624\" fill=\"none\" stroke=\"#1E3B2B\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n          <g transform=\"rotate(-5 1457 700)\">\n            <rect x=\"1398\" y=\"690\" width=\"118\" height=\"22\" rx=\"3\" fill=\"#EDE7D4\"/>\n            <text class=\"hs-hand\" x=\"1457\" y=\"706\" font-size=\"13\" text-anchor=\"middle\">Newspaper Department</text>\n          </g>\n        </g>\n        <g transform=\"rotate(-7 1168 704)\">\n            <rect x=\"1132\" y=\"694\" width=\"92\" height=\"22\" rx=\"3\" fill=\"#EDE7D4\"/>\n            <text class=\"hs-hand\" x=\"1178\" y=\"710\" font-size=\"13\" text-anchor=\"middle\">The Extra Times</text>\n          </g>\n        <text class=\"hs-label\" x=\"1310\" y=\"756\" text-anchor=\"middle\">Current Projects</text>\n      </g>\n</g>\n</g>";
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
    var svg = el('svg', { viewBox: '0 0 870 380', role: 'group' }, foot);
    svg.innerHTML = SCENE;
    press.parentNode.insertBefore(foot, press.nextSibling);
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
    var cases = ['#1A1F1B', '#E7E2D0', '#1A1F1B', '#1A1F1B', '#E7E2D0', '#1A1F1B', '#1A1F1B'];
    jobs.forEach(function (name, i) {
      var y = 720 - (i + 1) * 28, g = el('g', { transform: 'translate(' + [0, 4, -3, 2, -2, 5, -1][i] + ' 0)' }, $('tapes'));
      el('rect', { x: 440, y: y, width: 124, height: 26, rx: 2, fill: cases[i], stroke: '#B9C2AC', 'stroke-width': 1.2 }, g);
      el('rect', { x: 448, y: y + 5, width: 108, height: 17, fill: '#EDE7D4' }, g);
      el('path', { d: 'M448 ' + (y + 10) + 'H556', stroke: '#C8423A', 'stroke-width': 0.8 }, g);
      el('text', { x: 502, y: y + 19.5, 'text-anchor': 'middle', class: 'hs-hand', 'font-size': name.length > 14 ? 12.5 : 14.5 }, g).textContent = name;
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
      svg.setAttribute('viewBox', phone ? '0 0 628 380' : '0 0 870 380');
    }
    fit();
    addEventListener('resize', fit);
  }
})();
