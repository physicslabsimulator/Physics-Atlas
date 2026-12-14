/* Live benches: rolling on an incline (rot1), damped oscillator (os1), vibrating string (strmodes), resonating pipe (pipes),
   refraction on a glass block (ro1), single-slit laser (slit), gas molecules in a box (th1) */
(function () {
  var B = Atlas.bench;
  function jit(n) { return Math.sin(n * 12.9898 + 3.1); }
  function gauss() { var u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); }
  function nudge(k, d) { var e = document.querySelector('#bench [data-k="' + k + '"]'); if (!e) return; e.value = Math.min(+e.max, Math.max(+e.min, +e.value + d)); e.dispatchEvent(new Event('input', { bubbles: true })); }
  var V = {};

  V.rot1 = function () {
    Atlas.bench({
      module: 'rot1', W: 640, H: 380,
      intro: 'A ring, a disc or a solid sphere is released at the top of an incline of known length. Start the stopwatch at release, stop it at the bottom, and find the acceleration from the time.',
      buttons: [{ id: 'go', label: 'Release the body', primary: true }, { id: 'rec', label: 'Record the time' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'th', label: 'Angle of the incline', min: 5, max: 60, step: 5, def: 30, fmt: function (v) { return v + '°'; } }, { k: 'k', label: 'Body', type: 'select', def: '0.5', opts: [['1', 'Ring (I = m r²)'], ['0.5', 'Solid disc (I = ½ m r²)'], ['0.4', 'Solid sphere (I = 2/5 m r²)']] }, { k: 'Lm', label: 'Length of the incline', min: 0.5, max: 3, step: 0.1, def: 1.5, fmt: function (v) { return v.toFixed(1) + ' m'; } }],
      steps: ['Choose the angle, the body and the length.', 'Press Release the body.', 'The stopwatch stops at the bottom. Read it.', 'Press Record the time. Try the ring, the disc and the sphere.'],
      init: function (S) { S.t = 0; S.run = false; S.n = 0; },
      onControl: function (k, S) { S.t = 0; S.run = false; },
      act: function (id, S, p, api) {
        var a = 9.8 * Math.sin(p.th * Math.PI / 180) / (1 + +p.k), T = Math.sqrt(2 * p.Lm / a);
        if (id === 'go') { S.t = 0; S.run = true; api.done(1); }
        if (id === 'rec') { if (S.run || S.t <= 0) { api.msg('Wait for the body to reach the bottom first.'); return; } var tm = S.t + jit(++S.n) * 0.01; api.row({ th: p.th, k: +p.k, Lm: p.Lm }, { a: 2 * p.Lm / (tm * tm), t: tm, v: 2 * p.Lm / tm }); api.done(2); api.done(3); }
      },
      tick: function (S, dt, p) { if (S.run) { var a = 9.8 * Math.sin(p.th * Math.PI / 180) / (1 + +p.k), T = Math.sqrt(2 * p.Lm / a); S.t += dt; if (S.t >= T) { S.t = T; S.run = false; } } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var th = p.th * Math.PI / 180, a = 9.8 * Math.sin(th) / (1 + +p.k), s = Math.min(p.Lm, 0.5 * a * S.t * S.t), sc = Math.min(420 / (p.Lm * Math.cos(th)), 250 / (p.Lm * Math.sin(th))), x0 = 60, y0 = 330;
        g.fillStyle = '#9a7a4e'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + p.Lm * Math.cos(th) * sc, y0); g.lineTo(x0, y0 - p.Lm * Math.sin(th) * sc); g.closePath(); g.fill();
        g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - p.Lm * Math.sin(th) * sc); g.lineTo(x0 + p.Lm * Math.cos(th) * sc, y0); g.stroke();
        var d = p.Lm - s, bx = x0 + d * Math.cos(th) * sc, by = y0 - d * Math.sin(th) * sc, r = 16, ox = Math.sin(th) * r, oy = -Math.cos(th) * r;
        g.save(); g.translate(bx + ox, by + oy); g.rotate(-(s * sc) / r * 0 + (s * sc / r)); var k = +p.k;
        g.fillStyle = k === 1 ? 'rgba(0,0,0,0)' : k === 0.5 ? '#c9703a' : '#4c7ab0'; g.strokeStyle = k === 1 ? '#555' : '#222'; g.lineWidth = k === 1 ? 5 : 1.5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(r - 2, 0); g.stroke(); g.restore();
        B.label(g, 'height ' + (p.Lm * Math.sin(th)).toFixed(2) + ' m', x0 + 6, y0 - p.Lm * Math.sin(th) * sc - 6, '#222', 12); B.label(g, p.th + '°', x0 + 40, y0 - 6, '#222', 12);
        B.lcd(g, 440, 30, 170, 50, S.t.toFixed(2) + ' s', 24); B.label(g, 'STOPWATCH', 444, 96, '#222', 11); B.label(g, 'travelled ' + s.toFixed(2) + ' m of ' + p.Lm.toFixed(1) + ' m', 440, 120, '#222', 12);
      }
    });
  };

  V.os1 = function () {
    Atlas.bench({
      module: 'os1', W: 640, H: 400,
      intro: 'A mass hangs on a spring, with a paddle dipped in oil to damp it. A chart recorder draws the motion. Pull the mass down and let go, watch the trace die away, then record the values read from the chart.',
      buttons: [{ id: 'go', label: 'Pull down and release', primary: true }, { id: 'rec', label: 'Record from the chart' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'm', label: 'Mass', min: 0.1, max: 2, step: 0.1, def: 0.5, fmt: function (v) { return v.toFixed(1) + ' kg'; } }, { k: 'k', label: 'Spring constant', min: 5, max: 200, step: 5, def: 40, fmt: function (v) { return v + ' N/m'; } }, { k: 'b', label: 'Oil damping', min: 0.05, max: 5, step: 0.05, def: 0.4, fmt: function (v) { return v.toFixed(2) + ' kg/s'; } }],
      steps: ['Choose the mass, the spring and the oil.', 'Press Pull down and release.', 'Watch how the amplitude falls on the chart.', 'Press Record. Try heavy oil: the motion stops oscillating.'],
      init: function (S) { S.t = -1; S.tr = []; S.n = 0; },
      onControl: function (k, S) { S.t = -1; S.tr = []; },
      act: function (id, S, p, api) {
        var w0 = Math.sqrt(p.k / p.m), gm = p.b / (2 * p.m), wd = w0 > gm ? Math.sqrt(w0 * w0 - gm * gm) : 0;
        if (id === 'go') { S.t = 0; S.tr = []; api.done(1); api.done(2); }
        if (id === 'rec') { if (S.t < 0) { api.msg('Release the mass first.'); return; } var j = 1 + jit(++S.n) * 0.01; api.row({ m: p.m, k: p.k, b: p.b }, { w0: w0 * j, Q: Math.sqrt(p.m * p.k) / p.b * j, wd: wd * j, tau: 2 * p.m / p.b * j }); api.done(3); }
      },
      tick: function (S, dt, p) { if (S.t >= 0) { var w0 = Math.sqrt(p.k / p.m), gm = p.b / (2 * p.m), wd2 = w0 * w0 - gm * gm, x; S.t += dt; if (wd2 > 0) { var wd = Math.sqrt(wd2); x = Math.exp(-gm * S.t) * (Math.cos(wd * S.t) + gm / wd * Math.sin(wd * S.t)); } else { var q = Math.sqrt(-wd2); x = Math.exp(-gm * S.t) * (Math.cosh(q * S.t) + gm / (q || 1e-6) * Math.sinh(q * S.t)); } S.x = x; S.tr.push(x); if (S.tr.length > 600) S.tr.shift(); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var x = S.t < 0 ? 0 : S.x || 0, rest = 180, my = rest + x * 60;
        g.fillStyle = '#555'; g.fillRect(40, 20, 130, 12); g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(105, 32); var n = 12, top = 32, bot = my - 10; for (var i = 1; i <= n; i++) g.lineTo(105 + (i % 2 ? 16 : -16), top + (bot - top) * i / n); g.lineTo(105, bot); g.stroke();
        g.fillStyle = '#b08a3a'; g.fillRect(80, my - 10, 50, 36); B.label(g, p.m.toFixed(1) + ' kg', 84, my + 12, '#222', 11); g.fillStyle = 'rgba(205,160,40,.5)'; g.fillRect(52, 270, 106, 70); g.fillStyle = '#777'; g.fillRect(88, my + 26, 34, 4); g.fillRect(104, my + 26, 2, 294 - my); g.strokeStyle = '#444'; g.strokeRect(52, 270, 106, 70); B.label(g, 'oil bath', 60, 334, '#222', 10);
        g.fillStyle = '#10181a'; g.fillRect(230, 40, 390, 260); g.strokeStyle = 'rgba(80,200,120,.25)'; g.lineWidth = 1; for (i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(230, 40 + i * 260 / 6); g.lineTo(620, 40 + i * 260 / 6); g.stroke(); } g.strokeStyle = '#4dd88c'; g.lineWidth = 2; g.beginPath();
        S.tr.forEach(function (v, i) { var px = 230 + i * 390 / 600, py = 170 - v * 110; if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke(); B.label(g, 'CHART RECORDER   (one division = 0.1 m; time runs to the right)', 234, 316, '#222', 11);
        B.lcd(g, 230, 330, 150, 34, 't = ' + Math.max(0, S.t).toFixed(1) + ' s', 18);
      }
    });
  };

  function resonator(kind) {
    var isS = kind === 'strmodes';
    function modes(p) { var L = isS ? p.L : p.L / 100, v = isS ? Math.sqrt(p.Tn / (p.mu / 1000)) : 331.3 * Math.sqrt(1 + p.Tc / 273.15), f = [], i; for (i = 1; i <= 12; i++) f.push(isS ? i * v / (2 * L) : (p.closed === '1' ? (2 * i - 1) * v / (4 * L) : i * v / (2 * L))); return { f: f, v: v, L: L }; }
    function amp(p) { var m = modes(p), best = 0, bi = -1; m.f.forEach(function (fn, i) { var w = Math.max(1.5, fn * 0.01), a = 1 / (1 + Math.pow((p.f - fn) / w, 2)); if (a > best) { best = a; bi = i; } }); return { a: best, n: bi + 1, m: m }; }
    var controls = isS ? [{ k: 'L', label: 'Vibrating length (bridges)', min: 0.3, max: 1.5, step: 0.05, def: 0.65, fmt: function (v) { return v.toFixed(2) + ' m'; } }, { k: 'Tn', label: 'Tension (hanging weights)', min: 10, max: 200, step: 10, def: 70, fmt: function (v) { return v + ' N'; } }, { k: 'mu', label: 'Wire (mass per metre)', type: 'select', def: '0.6', opts: [['0.2', 'Thin nylon, 0.2 g/m'], ['0.6', 'Steel wire, 0.6 g/m'], ['1.2', 'Thick steel, 1.2 g/m'], ['2.5', 'Wound string, 2.5 g/m'], ['5', 'Heavy bass, 5 g/m']] }]
      : [{ k: 'L', label: 'Length of the pipe', min: 10, max: 200, step: 5, def: 60, fmt: function (v) { return v + ' cm'; } }, { k: 'closed', label: 'The far end', type: 'select', def: '1', opts: [['1', 'Closed'], ['0', 'Open']] }, { k: 'Tc', label: 'Air temperature', min: 0, max: 45, step: 5, def: 25, fmt: function (v) { return v + ' °C'; } }];
    controls.push({ k: 'f', label: 'Signal generator frequency', min: 20, max: isS ? 1500 : 2500, step: 1, def: 100, fmt: function (v) { return v + ' Hz'; } });
    Atlas.bench({
      module: kind, W: 640, H: 360,
      intro: isS ? 'A steel wire stretched over two bridges is driven by an electromagnetic vibrator fed from a signal generator. Turn the frequency up slowly. When the wire resonates it leaps into a standing wave: count the loops to find the harmonic.' : 'A loudspeaker on a signal generator sounds into a pipe. Sweep the frequency. At resonance the pipe rings loudly and the sound meter jumps. Find the fundamental and the higher harmonics.',
      buttons: [{ id: 'dn', label: 'Frequency −1 Hz' }, { id: 'up', label: 'Frequency +1 Hz' }, { id: 'rec', label: 'Record this resonance', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: controls,
      steps: ['Set the setup (length, tension or pipe).', 'Sweep the frequency until the response is large.', 'Fine tune with the ±1 Hz buttons to the peak.', 'Press Record this resonance. Find more than one harmonic.'],
      init: function (S) { S.n = 0; S.ph = 0; },
      onControl: function (k, S) { },
      act: function (id, S, p, api) {
        if (id === 'dn') { nudge('f', -1); return; } if (id === 'up') { nudge('f', 1); return; }
        if (id === 'rec') { var r = amp(p); if (r.a < 0.8) { api.msg('That is not at a resonance. Tune until the response is near its largest.'); return; } var n = r.n, j = 1 + jit(++S.n) * 0.002, f = p.f, vm = isS ? 2 * r.m.L * f / n : (p.closed === '1' ? 4 * r.m.L * f / (2 * n - 1) : 2 * r.m.L * f / n);
          api.row(isS ? { L: p.L, Tn: p.Tn, mu: +p.mu, n: n } : { L: p.L, Tc: p.Tc, closed: +p.closed, n: n }, { f: f, v: vm * j }); api.done(2); api.done(3); }
      },
      tick: function (S, dt, p) { S.ph += dt * Math.min(25, 6 + p.f / 40); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var r = amp(p), m = r.m, a = r.a, n = r.n;
        if (isS) {
          g.fillStyle = '#6b5a3c'; g.fillRect(30, 250, 580, 30); var x1 = 80, x2 = 80 + 480 * Math.min(1, m.L / 1.5) + 0; g.fillStyle = '#c9b27a'; g.fillRect(x1 - 6, 218, 12, 34); g.fillRect(x2 - 6, 218, 12, 34);
          g.strokeStyle = '#d8d8d8'; g.lineWidth = 2; g.beginPath(); for (var i = 0; i <= 120; i++) { var x = x1 + (x2 - x1) * i / 120, y = 220 - a * 55 * Math.sin(n * Math.PI * i / 120) * Math.cos(S.ph); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
          g.fillStyle = '#2a2f36'; g.fillRect(x1 + (x2 - x1) * 0.12, 226, 40, 24); B.label(g, 'vibrator', x1 + (x2 - x1) * 0.12 - 2, 266, '#fff', 10); g.fillStyle = '#555'; g.fillRect(x2 + 20, 190, 4, 60); g.fillStyle = '#8a8f98'; g.fillRect(x2 + 4, 246, 30, 20); B.label(g, p.Tn + ' N', x2 + 8, 262, '#111', 10);
          B.label(g, 'Standing wave: ' + (a > 0.8 ? n + ' loop' + (n > 1 ? 's' : '') : 'no clear loops'), 40, 40, '#222', 14); B.label(g, 'Wire: ' + p.mu + ' g/m, length ' + p.L.toFixed(2) + ' m', 40, 62, '#222', 12);
        } else {
          var L = m.L, px = 90, pw = 100 + 430 * Math.min(1, L / 2) , py = 150; g.fillStyle = '#9a9faa'; g.fillRect(px, py, pw, 70); g.fillStyle = '#d9dde4'; g.fillRect(px, py + 6, pw, 58);
          var grd; for (var i = 0; i < 60; i++) { var xx = px + pw * i / 60, ph = isS ? 0 : Math.cos(n * 3.14159 * (p.closed === '1' ? (2 * n - 1) / n : 1) * i / 60 * (p.closed === '1' ? 0.5 : 1)), shade = Math.abs(p.closed === '1' ? Math.cos((2 * n - 1) * Math.PI / 2 * (1 - i / 60)) : Math.sin(n * Math.PI * i / 60)); g.fillStyle = 'rgba(214,54,30,' + (a * 0.55 * shade * (0.6 + 0.4 * Math.cos(S.ph))) + ')'; g.fillRect(xx, py + 6, pw / 60 + 1, 58); }
          if (p.closed === '1') { g.fillStyle = '#555'; g.fillRect(px + pw, py - 4, 10, 78); }
          g.fillStyle = '#2a2f36'; g.beginPath(); g.moveTo(px - 10, py + 20); g.lineTo(px, py + 10); g.lineTo(px, py + 60); g.lineTo(px - 10, py + 50); g.closePath(); g.fill(); g.fillRect(px - 36, py + 24, 26, 22);
          B.label(g, 'speaker', px - 40, py + 62, '#222', 10); B.label(g, 'Sound meter', 440, 40, '#222', 11); g.fillStyle = '#222'; g.fillRect(440, 50, 160, 20); g.fillStyle = a > 0.8 ? '#d6361e' : '#4a9d5c'; g.fillRect(442, 52, 156 * a, 16); B.label(g, (60 + 40 * a).toFixed(0) + ' dB', 440, 88, '#222', 12);
          B.label(g, (p.closed === '1' ? 'Closed' : 'Open') + ' pipe, ' + p.L + ' cm, air at ' + p.Tc + ' °C', 40, 40, '#222', 13);
        }
        B.lcd(g, 40, 290, 170, 46, p.f + ' Hz', 24); B.label(g, 'SIGNAL GENERATOR', 44, 350, '#222', 10);
      }
    });
  }
  V.strmodes = function () { resonator('strmodes'); };
  V.pipes = function () { resonator('pipes'); };

  V.ro1 = function () {
    Atlas.bench({
      module: 'ro1', W: 640, H: 420,
      intro: 'A ray box shines a thin ray onto a glass block mounted over a protractor. Turn the ray box to set the angle of incidence, then read the angle of refraction on the protractor scale. Try going from glass into air to find the critical angle.',
      buttons: [{ id: 'rec', label: 'Record the reading', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'n1', label: 'First medium (where the ray starts)', type: 'select', def: '1', opts: [['1', 'Air (1.00)'], ['1.33', 'Water (1.33)'], ['1.5', 'Glass (1.50)']] }, { k: 'n2', label: 'Second medium', type: 'select', def: '1.5', opts: [['1', 'Air (1.00)'], ['1.33', 'Water (1.33)'], ['1.5', 'Glass (1.50)'], ['2.4', 'Diamond (2.40)']] }, { k: 'i', label: 'Angle of incidence', min: 0, max: 89, step: 1, def: 40, fmt: function (v) { return v + '°'; } }],
      steps: ['Choose the two media.', 'Turn the ray box with the slider.', 'Read the refracted ray on the protractor.', 'Press Record. Find the critical angle by raising the angle inside glass.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var n1 = +p.n1, n2 = +p.n2, s = n1 / n2 * Math.sin(p.i * Math.PI / 180), cr = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : NaN;
        if (s > 1) { api.row({ n1: n1, n2: n2, i: p.i }, { r: NaN, crit: cr, dev: NaN }); api.msg('Total internal reflection: no refracted ray.'); return; }
        var r = Math.asin(s) * 180 / Math.PI, rm = Math.round((r + jit(++S.n) * 0.3) * 2) / 2; api.row({ n1: n1, n2: n2, i: p.i }, { r: rm, crit: cr, dev: p.i - rm }); api.done(2); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var cx = 320, cy = 210, R = 170, n1 = +p.n1, n2 = +p.n2, i = p.i * Math.PI / 180, s = n1 / n2 * Math.sin(i), tir = s > 1;
        g.fillStyle = '#e9e6dc'; g.beginPath(); g.arc(cx, cy, R + 20, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1; for (var d = 0; d < 360; d += 2) { var a = d * Math.PI / 180, len = d % 10 === 0 ? 14 : 7; g.beginPath(); g.moveTo(cx + R * Math.sin(a), cy - R * Math.cos(a)); g.lineTo(cx + (R + len) * Math.sin(a), cy - (R + len) * Math.cos(a)); g.stroke(); }
        g.fillStyle = 'rgba(120,190,230,' + (0.15 + (n2 - 1) * 0.25) + ')'; g.fillRect(cx - R, cy, 2 * R, R); g.fillStyle = 'rgba(255,255,255,' + (n1 > 1 ? 0.18 : 0) + ')'; g.fillRect(cx - R, cy - R, 2 * R, R);
        g.strokeStyle = '#333'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); g.setLineDash([]); g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.stroke();
        g.lineWidth = 3; g.strokeStyle = '#d6361e'; g.beginPath(); g.moveTo(cx - R * Math.sin(i), cy - R * Math.cos(i)); g.lineTo(cx, cy); g.stroke();
        if (tir) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(i), cy - R * Math.cos(i)); g.stroke(); } else { var r = Math.asin(s); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(r), cy + R * Math.cos(r)); g.stroke(); g.strokeStyle = 'rgba(214,54,30,.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(i), cy - R * Math.cos(i)); g.stroke(); }
        g.save(); g.translate(cx - (R + 14) * Math.sin(i), cy - (R + 14) * Math.cos(i)); g.rotate(i); g.fillStyle = '#2a2f36'; g.fillRect(-18, -22, 36, 24); g.fillStyle = '#e8c13a'; g.fillRect(-4, -2, 8, 4); g.restore();
        B.label(g, 'ray box', 30, 36, '#222', 12); B.label(g, 'n = ' + n1, 30, 200, '#222', 12); B.label(g, 'n = ' + n2, 30, 250, '#222', 12);
        B.label(g, tir ? 'Total internal reflection' : 'Refracted ray at about ' + (Math.asin(s) * 180 / Math.PI).toFixed(1) + '° (read it on the scale)', 30, 400, '#222', 13);
      }
    });
  };

  V.slit = function () {
    Atlas.bench({
      module: 'slit', W: 640, H: 400,
      intro: 'A laser shines through an adjustable slit onto a screen with a millimetre scale. Set the slit width on the micrometer, then tap the screen where you judge the first dark fringe to be. Record to compare your reading with the theory.',
      buttons: [{ id: 'rec', label: 'Record first minimum', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'lam', label: 'Laser colour', type: 'select', def: '650', opts: [['405', 'Violet 405 nm'], ['532', 'Green 532 nm'], ['589', 'Yellow 589 nm'], ['650', 'Red 650 nm']] }, { k: 'a', label: 'Slit width (micrometer)', min: 20, max: 500, step: 10, def: 100, fmt: function (v) { return v + ' µm'; } }, { k: 'D', label: 'Slit to screen distance', min: 0.5, max: 3, step: 0.1, def: 1.5, fmt: function (v) { return v.toFixed(1) + ' m'; } }],
      steps: ['Choose the laser and the slit width.', 'Look at the pattern on the screen.', 'Tap the screen at the first dark fringe on the right.', 'Press Record. Halve the slit and see the pattern double in width.'],
      init: function (S) { S.mark = null; S.n = 0; },
      onControl: function (k, S) { S.mark = null; },
      tap: function (x, y, S, p, api) { var sc = 560 / (Math.max(15, 2.4 * p.lam * 1e-9 * p.D / (p.a * 1e-6) * 1000) * 1); var mm = (x - 320) / sc; if (mm > 0.1) { S.mark = mm; api.msg('Marked at ' + mm.toFixed(1) + ' mm. Press Record.'); api.done(2); } },
      act: function (id, S, p, api) { if (id === 'rec') { if (S.mark == null) { api.msg('Tap the screen at the first dark fringe first.'); return; } var y = S.mark; api.row({ lam: +p.lam, a: p.a, D: p.D }, { th: y / (p.D * 1000) * 1000, y1: y, w: 2 * y }); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var lam = p.lam * 1e-9, a = p.a * 1e-6, D = p.D, y1 = Math.tan(Math.asin(lam / a)) * D * 1000, span = Math.max(15, 2.4 * y1), sc = 560 / span;
        g.fillStyle = '#111'; g.fillRect(40, 120, 560, 150); var col = lam < 4.5e-7 ? [150, 80, 255] : lam < 5.6e-7 ? [60, 255, 90] : lam < 6.2e-7 ? [255, 230, 40] : [255, 40, 40];
        for (var x = 0; x < 560; x += 2) { var mm = (x - 280) / sc, u = Math.PI * a * (mm / 1000) / (lam * D), I = Math.abs(u) < 1e-6 ? 1 : Math.pow(Math.sin(u) / u, 2); g.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + Math.min(1, I * 1.1) + ')'; g.fillRect(40 + x, 120, 2, 150); }
        g.fillStyle = '#efe6c8'; g.fillRect(40, 270, 560, 26); g.fillStyle = '#222'; var st = span > 80 ? 10 : span > 30 ? 5 : span > 15 ? 2 : 1; for (var m = -Math.floor(span / 2 / st) * st; m <= span / 2; m += st) { var px = 320 + m * sc; g.fillRect(px, 270, 1, 10); B.label(g, String(m), px - 8, 292, '#222', 10); } B.label(g, 'mm on the screen', 460, 316, '#222', 11);
        if (S.mark != null) { var px2 = 320 + S.mark * sc; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(px2, 112); g.lineTo(px2, 270); g.stroke(); }
        g.fillStyle = '#2a2f36'; g.fillRect(20, 40, 90, 26); g.fillStyle = 'rgb(' + col.join(',') + ')'; g.fillRect(110, 50, 24, 6); B.label(g, 'laser', 24, 34, '#222', 11); g.fillStyle = '#555'; g.fillRect(150, 30, 10, 60); B.label(g, 'slit ' + p.a + ' µm, screen at ' + p.D.toFixed(1) + ' m', 170, 56, '#222', 12);
        B.label(g, 'Tap the screen to mark the first dark fringe', 140, 360, '#222', 12);
      }
    });
  };

  V.th1 = function () {
    Atlas.bench({
      module: 'th1', W: 640, H: 400,
      intro: 'Gas molecules fly about in a sealed box held at a set temperature. Pick the gas and the temperature, then take a sample: a speed gun measures 80 molecules and gives the root-mean-square, mean and most probable speeds.',
      buttons: [{ id: 'smp', label: 'Take a sample of 80 molecules', primary: true }, { id: 'rec', label: 'Record this sample' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'T', label: 'Temperature', min: 50, max: 1500, step: 50, def: 300, fmt: function (v) { return v + ' K'; } }, { k: 'M', label: 'Gas', type: 'select', def: '28', opts: [['2', 'Hydrogen (2 g/mol)'], ['4', 'Helium (4 g/mol)'], ['28', 'Nitrogen (28 g/mol)'], ['32', 'Oxygen (32 g/mol)'], ['44', 'Carbon dioxide (44 g/mol)'], ['200', 'Mercury vapour (200 g/mol)']] }],
      steps: ['Choose the gas and the temperature.', 'Watch the molecules move: hotter means faster.', 'Take a sample of 80 molecules.', 'Press Record. Compare with the Maxwell–Boltzmann formulae.'],
      init: function (S, p) { S.mol = []; for (var i = 0; i < 50; i++) S.mol.push({ x: Math.random(), y: Math.random(), a: Math.random() * 6.283, f: 0.5 + Math.random() }); S.smp = null; },
      onControl: function (k, S) { S.smp = null; },
      act: function (id, S, p, api) {
        var T = p.T, m = +p.M / 1000;
        if (id === 'smp') { var sum2 = 0, sum1 = 0, n = 80; for (var i = 0; i < n; i++) { var s = Math.sqrt(8.314 * T / m); var vx = gauss() * s, vy = gauss() * s, vz = gauss() * s, v = Math.sqrt(vx * vx + vy * vy + vz * vz); sum2 += v * v; sum1 += v; } S.smp = { rms: Math.sqrt(sum2 / n), mean: sum1 / n }; api.done(2); }
        if (id === 'rec') { if (!S.smp) { api.msg('Take a sample first.'); return; } var r = S.smp.rms; api.row({ T: T, M: +p.M }, { vrms: r, vmean: S.smp.mean, vmp: r * Math.sqrt(2 / 3), KE: 0.5 * m / 6.022e23 * r * r * 1e21 }); api.done(3); }
      },
      tick: function (S, dt, p) { var sp = Math.sqrt(p.T / (+p.M)) * 0.012; S.mol.forEach(function (q) { q.x += Math.cos(q.a) * sp * q.f * dt * 20; q.y += Math.sin(q.a) * sp * q.f * dt * 20; if (q.x < 0 || q.x > 1) { q.a = Math.PI - q.a; q.x = Math.min(1, Math.max(0, q.x)); } if (q.y < 0 || q.y > 1) { q.a = -q.a; q.y = Math.min(1, Math.max(0, q.y)); } }); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); g.fillStyle = '#e8eef2'; g.fillRect(40, 40, 360, 300); g.strokeStyle = '#555'; g.lineWidth = 4; g.strokeRect(40, 40, 360, 300);
        var t = p.T / 1500; S.mol.forEach(function (q) { g.fillStyle = 'hsl(' + (220 - 220 * t) + ',80%,45%)'; g.beginPath(); g.arc(44 + q.x * 352, 44 + q.y * 292, 5 + Math.sqrt(+p.M) * 0.4, 0, 7); g.fill(); });
        g.fillStyle = '#ccc'; g.fillRect(430, 60, 24, 220); g.fillStyle = 'hsl(' + (220 - 220 * t) + ',85%,50%)'; g.fillRect(434, 280 - 216 * p.T / 1500, 16, 216 * p.T / 1500); g.fillStyle = '#ccc'; g.beginPath(); g.arc(442, 292, 20, 0, 7); g.fill(); g.fillStyle = 'hsl(' + (220 - 220 * t) + ',85%,50%)'; g.beginPath(); g.arc(442, 292, 15, 0, 7); g.fill();
        B.label(g, 'thermometer', 416, 336, '#222', 11); B.lcd(g, 480, 60, 140, 36, p.T + ' K', 20); B.label(g, 'Box temperature', 482, 112, '#222', 11);
        B.label(g, 'SPEED GUN (80 molecules)', 480, 170, '#222', 11); if (S.smp) { B.lcd(g, 480, 180, 140, 30, S.smp.rms.toFixed(0) + ' m/s', 16); B.label(g, 'rms', 482, 224, '#222', 11); B.lcd(g, 480, 232, 140, 30, S.smp.mean.toFixed(0) + ' m/s', 16); B.label(g, 'mean', 482, 276, '#222', 11); } else B.label(g, 'no sample yet', 482, 200, '#555', 12);
      }
    });
  };
  Atlas.benchWave2 = function (k) { V[k](); };
})();
