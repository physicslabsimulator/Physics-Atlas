/* Live benches: force meter (grav1), lifting rig (grav2), drop tower (grav3), gravimeter (grav4), orrery with stopwatch (grav5), siren and counter (doppler) */
(function () {
  var B = Atlas.bench, G = 6.674e-11;
  function jit(n) { return Math.sin(n * 12.9898 + 5.7); }
  var V = {};
  function sl(k, label, min, max, step, def, unit, d) { return { k: k, label: label, min: min, max: max, step: step, def: def, fmt: function (v) { return v.toFixed(d || 0) + ' ' + unit; } }; }
  function planet(g, x, y, r, c1, c2) { var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  V.grav1 = function () {
    Atlas.bench({
      module: 'grav1', W: 640, H: 340,
      intro: 'Two masses sit a measured distance apart in space. A sensitive force meter between them reads the pull. Change either mass or the distance and watch the reading.',
      buttons: [{ id: 'rec', label: 'Record the force', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('m1', 'Mass 1', 0.1, 100, 0.1, 6, '×10²⁴ kg', 1), sl('m2', 'Mass 2', 0.1, 100, 0.1, 7.3, '×10²² kg', 1), sl('r', 'Distance between the centres', 0.5, 20, 0.01, 3.84, '×10⁸ m', 2)],
      steps: ['Choose the two masses.', 'Set the distance.', 'Read the force meter.', 'Press Record. Double the distance and see the force fall to a quarter.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var F = G * p.m1 * 1e24 * p.m2 * 1e22 / Math.pow(p.r * 1e8, 2), j = 1 + jit(++S.n) * 0.003; api.row({ m1: p.m1, m2: p.m2, r: p.r }, { F: F / 1e20 * j, g1: G * p.m1 * 1e24 / Math.pow(p.r * 1e8, 2) * j }); api.done(2); api.done(3); } },
      draw: function (g, S, p, W, H) {
        g.fillStyle = '#0b1020'; g.fillRect(0, 0, W, H); for (var i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect((i * 97) % W, (i * 53) % H, 1.5, 1.5); }
        var r1 = 20 + Math.cbrt(p.m1) * 12, r2 = 12 + Math.cbrt(p.m2 * 0.01 * 100) * 4, d = 60 + p.r / 20 * 380, x1 = 60 + r1, x2 = x1 + d;
        planet(g, x1, 170, r1, '#7fb6ff', '#1b4a8a'); planet(g, x2, 170, r2, '#ddd', '#777'); g.strokeStyle = '#e8c13a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x1, 245); g.lineTo(x2, 245); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#cfd6e2'; g.font = '12px sans-serif'; g.fillText('r = ' + p.r.toFixed(2) + ' × 10⁸ m', (x1 + x2) / 2 - 40, 262);
        var F = G * p.m1 * 1e24 * p.m2 * 1e22 / Math.pow(p.r * 1e8, 2); B.lcd(g, 430, 30, 190, 46, (F / 1e20).toExponential(2) + ' ×10²⁰ N', 14); g.fillStyle = '#cfd6e2'; g.fillText('FORCE METER', 434, 92);
      }
    });
  };

  V.grav2 = function () {
    Atlas.bench({
      module: 'grav2', W: 640, H: 400,
      intro: 'A space elevator lifts a mass above the Earth. An energy meter integrates the work done against gravity. Compare it with the quick estimate m g h and see where the estimate fails.',
      buttons: [{ id: 'rec', label: 'Record the energy', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('m', 'Mass lifted', 1, 1000, 1, 100, 'kg'), sl('h', 'Height above the surface', 0, 40000, 50, 400, 'km')],
      steps: ['Choose the mass.', 'Raise it to a height.', 'Read the energy meter and the m g h estimate.', 'Press Record. Try 400 km, then 36 000 km.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var M = 5.972e24, R = 6.371e6, r = R + p.h * 1000, U = -G * M * p.m / r / 1e6, U0 = -G * M * p.m / R / 1e6, j = 1 + jit(++S.n) * 0.002; api.row({ m: p.m, h: p.h }, { U: U * j, dU: (U - U0) * j, mgh: p.m * 9.8 * p.h * 1000 / 1e6 }); api.done(2); api.done(3); } },
      draw: function (g, S, p, W, H) {
        g.fillStyle = '#0b1020'; g.fillRect(0, 0, W, H); var cx = 200, cy = 520, R = 300; planet(g, cx, cy, R, '#58a6ff', '#14407a'); g.fillStyle = 'rgba(255,255,255,.7)'; for (var i = 0; i < 50; i++) g.fillRect((i * 131) % W, (i * 71) % 300, 1.5, 1.5);
        var hh = Math.min(1, p.h / 40000), y = cy - R - 12 - hh * 190; g.strokeStyle = '#aaa'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, y + 6); g.stroke(); g.fillStyle = '#d9b44a'; g.fillRect(cx - 12, y - 8, 24, 16); g.fillStyle = '#cfd6e2'; g.font = '12px sans-serif'; g.fillText(p.m + ' kg at ' + p.h + ' km', cx + 22, y + 4);
        var M = 5.972e24, Rr = 6.371e6, r = Rr + p.h * 1000, dU = (-G * M * p.m / r + G * M * p.m / Rr) / 1e6; B.lcd(g, 380, 60, 230, 44, dU.toFixed(2) + ' MJ', 20); g.fillStyle = '#cfd6e2'; g.fillText('ENERGY METER: work done by the lift', 382, 122);
        B.lcd(g, 380, 150, 230, 44, (p.m * 9.8 * p.h * 1000 / 1e6).toFixed(2) + ' MJ', 20); g.fillText('Estimate m g h', 382, 212); g.fillText('The estimate fails at large heights because g falls with height.', 382, 250, 240);
      }
    });
  };

  V.grav3 = function () {
    Atlas.bench({
      module: 'grav3', W: 640, H: 400,
      intro: 'A drop tower on a planet releases a steel ball from a measured height. Two photogates time the fall. From the time, find g, and from g find the escape and orbital speeds.',
      buttons: [{ id: 'go', label: 'Drop the ball', primary: true }, { id: 'rec', label: 'Record g' }, { id: 'rst', label: 'Reset' }],
      controls: [sl('R', 'Radius of the planet', 1000, 70000, 1, 6371, 'km'), sl('M', 'Mass of the planet', 0.05, 10, 0.05, 1, 'Earth masses', 2), sl('h', 'Height of the tower above the surface', 0, 2000, 100, 0, 'km')],
      steps: ['Choose the planet (radius and mass) and the height.', 'Press Drop the ball.', 'Read the fall time from the photogates.', 'Press Record: g = 2d / t². Find the escape speed.'],
      init: function (S) { S.t = -1; S.T = 0; S.n = 0; },
      onControl: function (k, S) { S.t = -1; },
      act: function (id, S, p, api) {
        var gg = G * p.M * 5.972e24 / Math.pow((+p.R + +p.h) * 1000, 2), d = 2, T = Math.sqrt(2 * d / gg);
        if (id === 'go') { S.t = 0; S.T = T; api.done(1); api.done(2); }
        if (id === 'rec') { if (S.t < 0) { api.msg('Drop the ball first.'); return; } var tm = T * (1 + jit(++S.n) * 0.002), gm = 2 * d / (tm * tm), r = (+p.R + +p.h) * 1000; api.row({ h: p.h, R: p.R, M: p.M }, { g: gm, ve: Math.sqrt(2 * gm * r) / 1000, vo: Math.sqrt(gm * r) / 1000 }); api.done(3); }
      },
      tick: function (S, dt) { if (S.t >= 0 && S.t < S.T) S.t = Math.min(S.T, S.t + dt * 0.8); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var gg = G * p.M * 5.972e24 / Math.pow((+p.R + +p.h) * 1000, 2), d = 2, y0 = 40, y1 = 280;
        g.fillStyle = '#6a6f78'; g.fillRect(80, y0 - 10, 90, 8); g.fillRect(120, y0 - 4, 4, y1 - y0 + 24); g.fillStyle = '#222'; g.fillRect(150, y0 + 30, 40, 10); g.fillRect(150, y1 - 20, 40, 10); B.label(g, 'gate 1', 196, y0 + 40, '#222', 10); B.label(g, 'gate 2', 196, y1 - 10, '#222', 10);
        var f = S.t < 0 ? 0 : Math.min(1, 0.5 * gg * S.t * S.t / d), by = y0 + 36 + f * (y1 - 20 - y0 - 36); g.fillStyle = '#9aa2ad'; g.beginPath(); g.arc(122, by, 7, 0, 7); g.fill(); g.strokeStyle = '#222'; g.stroke();
        g.fillStyle = '#9a7a4e'; g.fillRect(0, 322, 640, 18); B.label(g, 'drop distance 2.00 m', 230, 160, '#222', 12);
        B.lcd(g, 380, 60, 200, 46, (S.t < 0 ? 0 : S.t).toFixed(3) + ' s', 22); B.label(g, 'GATE TIMER', 384, 122, '#222', 11); B.label(g, 'Tower at ' + p.h + ' km, planet radius ' + p.R + ' km', 380, 160, '#222', 12);
      }
    });
  };

  V.grav4 = function () {
    Atlas.bench({
      module: 'grav4', W: 640, H: 400,
      intro: 'A portable gravimeter measures g at a chosen latitude and height. Choose the coarse spring balance or the precision superconducting-style meter and compare the least counts.',
      buttons: [{ id: 'rec', label: 'Record g here', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('lat', 'Latitude', 0, 90, 5, 45, '°'), sl('h', 'Height above sea level', 0, 9000, 500, 0, 'm'), { k: 'ins', label: 'Instrument', type: 'select', def: 'fine', opts: [['fine', 'Precision gravimeter (0.0001 m/s²)'], ['coarse', 'Spring balance with 1 kg (0.05 m/s²)']] }],
      steps: ['Choose the latitude and the height.', 'Choose an instrument.', 'Read g.', 'Press Record. The coarse balance cannot see the variation with latitude.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var ph = p.lat * Math.PI / 180, g0 = 9.780327 * (1 + 0.0053024 * Math.pow(Math.sin(ph), 2) - 0.0000058 * Math.pow(Math.sin(2 * ph), 2)) - 3.086e-6 * p.h, lc = p.ins === 'fine' ? 0.0001 : 0.05, gm = Math.round((g0 + jit(++S.n) * lc * 0.8) / lc) * lc; api.row({ lat: p.lat, h: p.h }, { g: gm, cf: 0.0339 * Math.pow(Math.cos(ph), 2) }); api.done(2); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var ph = p.lat * Math.PI / 180, g0 = 9.780327 * (1 + 0.0053024 * Math.pow(Math.sin(ph), 2) - 0.0000058 * Math.pow(Math.sin(2 * ph), 2)) - 3.086e-6 * p.h, fine = p.ins === 'fine', lc = fine ? 0.0001 : 0.05;
        planet(g, 150, 190, 110, '#58a6ff', '#14407a'); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(150, 190, 110, 28, 0, 0, 7); g.stroke(); var px = 150 + 110 * Math.cos(ph) * 0.9, py = 190 - 110 * Math.sin(ph); g.fillStyle = '#d6361e'; g.beginPath(); g.arc(150 + 0 + 105 * Math.cos(ph) * Math.cos(0.6) , 190 - 105 * Math.sin(ph), 6, 0, 7); g.fill(); B.label(g, 'latitude ' + p.lat + '°', 100, 330, '#222', 12);
        if (fine) { g.fillStyle = '#2a2f36'; g.fillRect(320, 60, 280, 160); g.strokeStyle = '#888'; g.strokeRect(320, 60, 280, 160); B.lcd(g, 340, 90, 240, 56, (Math.round(g0 / lc) * lc).toFixed(4), 28); B.label(g, 'm/s²', 548, 170, '#ddd', 12); B.label(g, 'PRECISION GRAVIMETER', 340, 80, '#ddd', 11); }
        else { g.fillStyle = '#ddd'; g.fillRect(330, 40, 14, 20); g.strokeStyle = '#444'; g.lineWidth = 2; g.beginPath(); g.moveTo(337, 60); for (var i = 1; i <= 8; i++) g.lineTo(337 + (i % 2 ? 10 : -10), 60 + i * 12); g.stroke(); g.fillStyle = '#888'; g.fillRect(325, 156, 24, 36); B.label(g, '1 kg', 328, 208, '#222', 11); g.fillStyle = '#efe6c8'; g.fillRect(400, 50, 40, 170); g.fillStyle = '#222'; for (i = 0; i <= 20; i++) g.fillRect(400, 50 + i * 8, i % 5 ? 10 : 20, 1); var v = Math.round(g0 / 0.05) * 0.05; g.fillStyle = '#d6361e'; g.fillRect(396, 50 + (v - 9.7) / 0.15 * 170 * 0.5 + 40, 50, 3); B.label(g, 'reads ' + v.toFixed(2) + ' m/s²', 460, 140, '#222', 13); }
        B.label(g, 'Height ' + p.h + ' m above sea level', 320, 260, '#222', 12);
      }
    });
  };

  V.grav5 = function () {
    Atlas.bench({
      module: 'grav5', W: 640, H: 400,
      intro: 'A planet orbits a star. A reference line marks the starting position. Press Mark each time the planet crosses it: the time between two marks is the period. Time runs at one year per eight seconds.',
      buttons: [{ id: 'mk', label: 'Mark a crossing', primary: true }, { id: 'rec', label: 'Record this orbit' }, { id: 'rst', label: 'Reset' }],
      controls: [sl('a', 'Orbit radius', 0.3, 40, 0.1, 1, 'AU', 1), sl('M', 'Mass of the star', 0.5, 2, 0.1, 1, 'solar masses', 1)],
      steps: ['Choose the orbit radius and the star.', 'Press Mark when the planet crosses the red line.', 'Press Mark again at the next crossing.', 'Press Record. Plot P² against a³.'],
      init: function (S) { S.t = 0; S.marks = []; S.n = 0; },
      onControl: function (k, S) { S.t = 0; S.marks = []; },
      act: function (id, S, p, api) {
        var P = Math.sqrt(Math.pow(p.a, 3) / p.M);
        if (id === 'mk') { S.marks.push(S.t); api.msg(S.marks.length < 2 ? 'First mark at ' + S.t.toFixed(2) + ' yr. Mark the next crossing.' : 'Period measured: ' + (S.marks[S.marks.length - 1] - S.marks[S.marks.length - 2]).toFixed(3) + ' yr'); api.done(1); if (S.marks.length > 1) api.done(2); }
        if (id === 'rec') { if (S.marks.length < 2) { api.msg('Mark two crossings first.'); return; } var Pm = S.marks[S.marks.length - 1] - S.marks[S.marks.length - 2]; Pm = Math.round(Pm * 100) / 100; api.row({ a: p.a, M: p.M }, { P: Pm, P2: Pm * Pm, a3: Math.pow(p.a, 3) }); api.done(3); }
      },
      tick: function (S, dt) { S.t += dt / 8; },
      draw: function (g, S, p, W, H) {
        g.fillStyle = '#0b1020'; g.fillRect(0, 0, W, H); var cx = 220, cy = 200, R = 20 + Math.sqrt(p.a / 40) * 160, P = Math.sqrt(Math.pow(p.a, 3) / p.M), ang = 2 * Math.PI * S.t / P;
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.strokeStyle = '#d6361e'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R + 20, cy); g.stroke();
        planet(g, cx, cy, 14 + p.M * 4, '#fff1a8', '#e8a31a'); planet(g, cx + R * Math.cos(ang), cy - R * Math.sin(ang), 7, '#7fb6ff', '#1b4a8a');
        B.lcd(g, 430, 40, 190, 44, S.t.toFixed(2) + ' yr', 22); g.fillStyle = '#cfd6e2'; g.font = '12px sans-serif'; g.fillText('CLOCK (years)', 434, 100); g.fillText('Marks: ' + (S.marks.map(function (m) { return m.toFixed(2); }).join(', ') || 'none yet'), 434, 130, 190);
      }
    });
  };

  V.doppler = function () {
    Atlas.bench({
      module: 'doppler', W: 640, H: 360,
      intro: 'A siren on a moving truck sounds a steady note. A listener with a frequency counter stands by the road, or also moves. Set the speeds and read the frequency the counter shows.',
      buttons: [{ id: 'go', label: 'Start the truck', primary: true }, { id: 'rec', label: 'Record the frequency' }, { id: 'rst', label: 'Reset' }],
      controls: [sl('f0', 'Siren frequency', 100, 2000, 50, 500, 'Hz'), sl('vs', 'Speed of the truck towards the listener', 0, 150, 5, 30, 'm/s'), sl('vo', 'Speed of the listener towards the truck', 0, 100, 5, 0, 'm/s')],
      steps: ['Choose the siren, the truck speed and the listener speed.', 'Press Start the truck.', 'Read the counter while it approaches.', 'Press Record. Swap the speeds: the shifts differ.'],
      init: function (S) { S.on = false; S.x = 0; S.n = 0; S.rings = []; S.tt = 0; },
      onControl: function (k, S) { S.rings = []; },
      act: function (id, S, p, api) { if (id === 'go') { S.on = !S.on; api.btn('go', S.on ? 'Stop the truck' : 'Start the truck'); api.done(1); } if (id === 'rec') { var c = 343, fp = p.f0 * (c + p.vo) / (c - p.vs), j = 1 + jit(++S.n) * 0.001; api.row({ vs: p.vs, vo: p.vo, f0: p.f0 }, { fp: fp * j, df: fp * j - p.f0 }); api.done(2); api.done(3); } },
      tick: function (S, dt, p) { S.tt += dt; if (S.on) { S.x += dt * 20 * (0.3 + p.vs / 60); if (S.x > 380) S.x = 0; if (S.tt > 0.25) { S.tt = 0; S.rings.push({ x: 60 + S.x, r: 0 }); } } S.rings.forEach(function (q) { q.r += dt * 120; }); S.rings = S.rings.filter(function (q) { return q.r < 400; }); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); g.fillStyle = '#555'; g.fillRect(0, 230, W, 50); g.fillStyle = '#ddd'; for (var i = 0; i < 16; i++) g.fillRect(i * 44, 253, 24, 3);
        S.rings.forEach(function (q) { g.strokeStyle = 'rgba(214,54,30,' + (0.6 - q.r / 700) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, 215, q.r, 0, 7); g.stroke(); });
        var tx = 60 + S.x; g.fillStyle = '#d6361e'; g.fillRect(tx - 30, 190, 60, 32); g.fillStyle = '#2f6bb0'; g.fillRect(tx + 14, 176, 18, 14); g.fillStyle = '#222'; g.beginPath(); g.arc(tx - 18, 224, 7, 0, 7); g.arc(tx + 18, 224, 7, 0, 7); g.fill(); g.fillStyle = '#e8c13a'; g.fillRect(tx - 8, 180, 16, 8);
        g.fillStyle = '#2a2f36'; g.fillRect(540, 182, 24, 40); g.fillStyle = '#222'; g.beginPath(); g.arc(552, 176, 10, 0, 7); g.fill(); B.label(g, 'listener', 520, 242, '#222', 11);
        var c = 343, fp = p.f0 * (c + p.vo) / (c - p.vs); B.lcd(g, 40, 40, 190, 46, (S.on ? fp : p.f0 * (c + p.vo) / c).toFixed(1) + ' Hz', 22); B.label(g, 'FREQUENCY COUNTER', 44, 102, '#222', 11); B.label(g, 'Siren: ' + p.f0 + ' Hz', 260, 62, '#222', 12);
      }
    });
  };
  Atlas.benchGrav = function (k) { V[k](); };
})();
