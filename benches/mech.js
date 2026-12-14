/* Live mechanics benches: dynamics track (mo1), projectile launcher (mo2), Torricelli tank (fm1), Atwood machine (lm1) */
(function () {
  var B = Atlas.bench, G0 = 9.8;
  function jit(n) { return Math.sin(n * 12.9898 + 2.2); }
  var V = {};
  V.mo1 = function () {
    Atlas.bench({
      module: 'mo1', W: 640, H: 380,
      intro: 'A trolley on a straight track is pulled by a falling weight over a pulley. Give it a push, release it, and read its position on the metre scale at times you choose. Record the readings.',
      buttons: [{ id: 'go', label: 'Release the trolley', primary: true }, { id: 'rec', label: 'Record position now' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'mh', label: 'Hanging weight', min: 20, max: 200, step: 20, def: 100, fmt: function (v) { return v + ' g'; } }, { k: 'u', label: 'Initial push speed', min: 0, max: 1, step: 0.1, def: 0.2, fmt: function (v) { return v.toFixed(1) + ' m/s'; } }],
      steps: ['Choose the weight and the push.', 'Press Release the trolley.', 'Press Record position now at times of your choice.', 'Open the Lab to see s against t and v against t.'],
      init: function (S) { S.run = false; S.t = 0; },
      onControl: function (k, S) { S.run = false; S.t = 0; },
      act: function (id, S, p, api) { var a = p.mh / 1000 * G0 / (0.5 + p.mh / 1000); if (id === 'go') { S.run = true; S.t = 0; api.done(1); } if (id === 'rec') { if (!S.run && S.t <= 0) { api.msg('Release the trolley first.'); return; } var s = p.u * S.t + 0.5 * a * S.t * S.t; api.row({ t: Math.round(S.t * 10) / 10, u: p.u, a: Math.round(a * 100) / 100 }, { s: s, v: p.u + a * S.t, v2: Math.pow(p.u + a * S.t, 2) }); api.done(2); } },
      tick: function (S, dt, p) { if (S.run) { var a = p.mh / 1000 * G0 / (0.5 + p.mh / 1000), s = p.u * (S.t + dt) + 0.5 * a * Math.pow(S.t + dt, 2); if (s >= 1.9) S.run = false; else S.t += dt; } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var a = p.mh / 1000 * G0 / (0.5 + p.mh / 1000), s = p.u * S.t + 0.5 * a * S.t * S.t, x0 = 40, sc = 290;
        g.fillStyle = '#6b6f76'; g.fillRect(x0 - 10, 200, 2 * sc + 40, 14); g.fillStyle = '#efe6c8'; g.fillRect(x0 - 10, 214, 2 * sc + 40, 30); g.fillStyle = '#222'; for (var c = 0; c <= 200; c++) { g.fillRect(x0 + c * sc / 100, 214, 1, c % 10 === 0 ? 14 : c % 5 === 0 ? 9 : 5); if (c % 20 === 0) B.label(g, String(c), x0 + c * sc / 100 - 6, 240, '#222', 10); } B.label(g, 'cm', x0 + 2 * sc + 6, 240);
        var tx = x0 + s * sc; g.fillStyle = '#2f6bb0'; g.fillRect(tx - 6, 168, 70, 30); g.fillStyle = '#222'; g.beginPath(); g.arc(tx + 6, 202, 6, 0, 7); g.arc(tx + 52, 202, 6, 0, 7); g.fill(); g.fillStyle = '#e8c13a'; g.fillRect(tx - 10, 176, 6, 14);
        B.label(g, 'trolley 0.5 kg', tx, 160, '#222', 11); g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + 64, 180); g.lineTo(x0 + 2 * sc + 20, 180); g.stroke();
        g.fillStyle = '#6a6f78'; g.beginPath(); g.arc(x0 + 2 * sc + 24, 182, 12, 0, 7); g.fill(); var hy = 196 + s * sc * 0.6; g.beginPath(); g.moveTo(x0 + 2 * sc + 36, 182); g.lineTo(x0 + 2 * sc + 36, hy); g.stroke(); g.fillStyle = '#c6ad55'; g.fillRect(x0 + 2 * sc + 20, hy, 32, 20); B.label(g, p.mh + ' g', x0 + 2 * sc + 20, hy + 34, '#222', 11);
        B.lcd(g, 40, 60, 150, 44, S.t.toFixed(2) + ' s', 20); B.label(g, 'STOPWATCH', 44, 120, '#222', 11); B.label(g, 'a = ' + a.toFixed(2) + ' m/s²   s = ' + (s * 100).toFixed(1) + ' cm   v = ' + (p.u + a * S.t).toFixed(2) + ' m/s', 220, 90, '#222', 13);
      }
    });
  };
  V.mo2 = function () {
    Atlas.bench({
      module: 'mo2', W: 640, H: 380,
      intro: 'A spring launcher fires a steel ball across the room. Set the angle, the speed and the planet, press Fire, and read where the ball lands on the tape measure.',
      buttons: [{ id: 'go', label: 'Fire', primary: true }, { id: 'rec', label: 'Record this shot' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'th', label: 'Launch angle', min: 5, max: 85, step: 5, def: 45, fmt: function (v) { return v + '°'; } }, { k: 'u', label: 'Launch speed', min: 5, max: 40, step: 1, def: 20, fmt: function (v) { return v + ' m/s'; } }, { k: 'g', label: 'Where you are', type: 'select', def: '9.8', opts: [['9.8', 'Earth (9.8 m/s²)'], ['1.62', 'Moon (1.62 m/s²)'], ['3.71', 'Mars (3.71 m/s²)']] }],
      steps: ['Set the angle, speed and planet.', 'Press Fire.', 'Read where the ball lands on the tape.', 'Press Record this shot. Try complementary angles.'],
      init: function (S) { S.t = -1; S.tr = []; },
      onControl: function (k, S) { S.t = -1; S.tr = []; },
      act: function (id, S, p, api) { var th = p.th * Math.PI / 180, g = +p.g; if (id === 'go') { S.t = 0; S.tr = []; api.done(1); } if (id === 'rec') { if (S.t < 0) { api.msg('Fire first.'); return; } var Rr = Math.round(p.u * p.u * Math.sin(2 * th) / g * 100) / 100 + jit(++S.n || (S.n = 1)) * 0.03; api.row({ th: p.th, u: p.u, g: g }, { R: Rr, H: Math.pow(p.u * Math.sin(th), 2) / (2 * g), Tf: 2 * p.u * Math.sin(th) / g }); api.done(2); api.done(3); } },
      tick: function (S, dt, p) { if (S.t >= 0) { var th = p.th * Math.PI / 180, g = +p.g, T = 2 * p.u * Math.sin(th) / g; S.t = Math.min(S.t + dt * 1, T + 0.5); var tt = Math.min(S.t, T); S.tr.push([p.u * Math.cos(th) * tt, p.u * Math.sin(th) * tt - 0.5 * g * tt * tt]); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var th = p.th * Math.PI / 180, gr = +p.g, R = p.u * p.u * Math.sin(2 * th) / gr, Hm = Math.pow(p.u * Math.sin(th), 2) / (2 * gr), mx = Math.max(R, 10) * 1.1, my = Math.max(Hm, 5) * 1.4, sc = Math.min(560 / mx, 250 / my), x0 = 40, y0 = 300;
        g.fillStyle = '#efe6c8'; g.fillRect(x0, y0 + 4, mx * sc, 24); g.fillStyle = '#222'; var st = mx > 80 ? 10 : mx > 30 ? 5 : 2; for (var m = 0; m <= mx; m += st) { g.fillRect(x0 + m * sc, y0 + 4, 1, 10); B.label(g, String(m), x0 + m * sc - 6, y0 + 26, '#222', 10); } B.label(g, 'm', x0 + mx * sc + 4, y0 + 26);
        g.fillStyle = '#3a3f46'; g.save(); g.translate(x0, y0); g.rotate(-th); g.fillRect(-10, -7, 60, 14); g.restore(); g.fillStyle = '#555'; g.fillRect(x0 - 20, y0 - 4, 40, 8);
        g.strokeStyle = 'rgba(214,54,30,.7)'; g.lineWidth = 2; g.beginPath(); S.tr.forEach(function (q, i) { var px = x0 + q[0] * sc, py = y0 - q[1] * sc; if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke();
        if (S.tr.length) { var q = S.tr[S.tr.length - 1]; g.fillStyle = '#222'; g.beginPath(); g.arc(x0 + q[0] * sc, y0 - q[1] * sc, 7, 0, 7); g.fill(); }
        if (S.t > 0 && S.tr.length && S.tr[S.tr.length - 1][1] <= 0.001) B.label(g, 'Landed at ' + S.tr[S.tr.length - 1][0].toFixed(2) + ' m', x0 + S.tr[S.tr.length - 1][0] * sc - 40, y0 - 14, '#d6361e', 13);
        B.label(g, 'g = ' + gr + ' m/s²', 40, 36, '#222', 13);
      }
    });
  };
  V.fm1 = function () {
    Atlas.bench({
      module: 'fm1', W: 640, H: 400,
      intro: 'A tall tank of water stands on a table with a tap on its side. Open the tap and measure where the jet lands on the floor ruler. The depth of the hole changes the speed and the range.',
      buttons: [{ id: 'go', label: 'Open the tap', primary: true }, { id: 'rec', label: 'Record where it lands' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'h', label: 'Depth of the hole below the surface', min: 0.1, max: 0.9, step: 0.05, def: 0.3, fmt: function (v) { return v.toFixed(2) + ' m'; } }, { k: 'H', label: 'Height of water in the tank', min: 0.5, max: 1.2, step: 0.1, def: 1, fmt: function (v) { return v.toFixed(1) + ' m'; } }],
      steps: ['Choose the depth of the hole and the water height.', 'Open the tap.', 'Read where the jet lands on the floor ruler.', 'Record. Try a hole halfway down: that gives the longest jet.'],
      init: function (S) { S.on = false; S.t = 0; },
      onControl: function (k, S) { S.on = false; },
      act: function (id, S, p, api) { if (id === 'go') { S.on = !S.on; api.btn('go', S.on ? 'Close the tap' : 'Open the tap'); api.done(1); } if (id === 'rec') { if (!S.on) { api.msg('Open the tap first.'); return; } var vv = Math.sqrt(2 * G0 * Math.min(p.h, p.H)), tt = Math.sqrt(2 * (p.H - Math.min(p.h, p.H)) / G0); api.row({ h: p.h, H: p.H, g: G0 }, { vv: vv, x: vv * tt + jit(++S.n || 1) * 0.01, t: tt }); api.done(2); api.done(3); } },
      tick: function (S, dt) { S.t += dt; },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var sc = 240, x0 = 80, ty = H - 40, hh = Math.min(p.h, p.H), tank = 1.3 * sc * 0.75;
        g.fillStyle = '#8a5c30'; g.fillRect(40, ty - 70, 560, 30); g.fillStyle = 'rgba(210,235,250,.35)'; g.fillRect(x0, ty - 70 - p.H * sc * 0.75 - 20, 110, p.H * sc * 0.75 + 20 + 0); g.fillStyle = 'rgba(80,140,220,.7)'; g.fillRect(x0 + 3, ty - 70 - p.H * sc * 0.75, 104, p.H * sc * 0.75); g.strokeStyle = '#37556a'; g.lineWidth = 3; g.strokeRect(x0, ty - 70 - p.H * sc * 0.75 - 20, 110, p.H * sc * 0.75 + 20);
        var hy = ty - 70 - p.H * sc * 0.75 + hh * sc * 0.75; g.fillStyle = '#555'; g.fillRect(x0 + 100, hy - 5, 24, 10);
        var vv = Math.sqrt(2 * G0 * hh), fall = (p.H - hh), ground = ty - 40 + 0;
        g.fillStyle = '#efe6c8'; g.fillRect(x0 + 100, ty - 38, 480, 22); g.fillStyle = '#222'; for (var c = 0; c <= 160; c += 5) { var xx = x0 + 124 + c / 100 * sc * 0.0 + c * sc / 100 * 0.75 * 1; if (xx > 590) break; g.fillRect(xx, ty - 38, 1, c % 20 === 0 ? 12 : 6); if (c % 20 === 0) B.label(g, (c / 100).toFixed(1), xx - 8, ty - 18, '#222', 9); } B.label(g, 'm', 600, ty - 20);
        if (S.on) { g.strokeStyle = 'rgba(70,130,215,.9)'; g.lineWidth = 3; g.beginPath(); var T = Math.sqrt(2 * fall / G0); for (var i = 0; i <= 40; i++) { var t = T * i / 40, X = vv * t, Y = 0.5 * G0 * t * t; var px = x0 + 124 + X * sc * 0.75, py = hy + Y * sc * 0.75; if (py > ty - 38) break; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
        B.label(g, 'v = ' + vv.toFixed(2) + ' m/s,  range = ' + (vv * Math.sqrt(2 * fall / G0)).toFixed(2) + ' m', 40, 30, '#222', 13);
      }
    });
  };
  V.lm1 = function () {
    Atlas.bench({
      module: 'lm1', W: 640, H: 440,
      intro: 'Two masses hang over a light pulley on a string. Release them and time how long the heavier one takes to fall 1 m, then work out the acceleration.',
      buttons: [{ id: 'go', label: 'Release the masses', primary: true }, { id: 'sw', label: 'Start stopwatch' }, { id: 'rec', label: 'Record the fall time' }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'm1', label: 'Heavier mass', min: 80, max: 300, step: 20, def: 160, fmt: function (v) { return v + ' g'; } }, { k: 'm2', label: 'Lighter mass', min: 60, max: 280, step: 20, def: 100, fmt: function (v) { return v + ' g'; } }, { k: 'ins', label: 'Timer', type: 'select', def: 'hand', opts: [['hand', 'Hand stopwatch (reaction time included)'], ['gate', 'Photogates (start and stop by themselves)']] }],
      steps: ['Choose two masses, the first heavier.', 'Press Release the masses.', 'Start the stopwatch as they move and stop it when the heavy mass reaches the 1 m mark. Press Record.', 'a = 2 s / t squared; compare with the formula in the Lab.'],
      init: function (S) { S.run = false; S.t = 0; S.sw = 0; S.swOn = false; S.fin = false; },
      onControl: function (k, S) { S.run = false; S.t = 0; S.sw = 0; S.swOn = false; S.fin = false; },
      act: function (id, S, p, api) {
        if (p.m1 <= p.m2) { api.msg('Make the left mass heavier than the right.'); return; } var a = (p.m1 - p.m2) / (p.m1 + p.m2) * G0;
        if (id === 'go') { S.run = true; S.t = 0; S.sw = 0; S.swOn = false; S.fin = false; api.done(1); }
        if (id === 'sw') { if (p.ins === 'gate' || !S.run) return; if (!S.swOn && S.sw === 0) { S.swOn = true; S.s0 = jit(++S.n || (S.n = 1)) * 0.07; api.btn('sw', 'Stop stopwatch'); } else if (S.swOn) { S.swOn = false; S.sw = Math.max(0, Math.round((S.sw + jit(S.n + 3) * 0.07 - S.s0) * 10) / 10); api.btn('sw', 'Stopwatch stopped'); S.fin = true; } }
        if (id === 'rec') { if (!S.fin) { api.msg('Time the fall first.'); return; } var tt = p.ins === 'gate' ? Math.sqrt(2 / a) : S.sw, am = 2 / (tt * tt); api.row({ m1: p.m1, m2: p.m2 }, { a: am, T: 2 * p.m1 * p.m2 / (p.m1 + p.m2) / 1000 * G0, t: tt }); api.msg('t = ' + tt.toFixed(p.ins === 'gate' ? 3 : 1) + ' s, so a = 2 s / t² = <b>' + am.toFixed(2) + ' m/s²</b>. Formula: ' + a.toFixed(2) + ' m/s².'); api.done(2); api.done(3); }
      },
      tick: function (S, dt, p, api) { if (p.m1 <= p.m2) return; var a = (p.m1 - p.m2) / (p.m1 + p.m2) * G0; if (S.run) { if (0.5 * a * (S.t + dt) * (S.t + dt) >= 1) { S.run = false; S.t = Math.sqrt(2 / a); if (p.ins === 'gate') { S.sw = S.t; S.fin = true; } } else S.t += dt; if (S.swOn) S.sw += dt; if (p.ins === 'gate' && S.run) S.sw = S.t; } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var a = p.m1 > p.m2 ? (p.m1 - p.m2) / (p.m1 + p.m2) * G0 : 0, s = 0.5 * a * S.t * S.t, sc = 250, cx = 260, top = 70;
        g.fillStyle = '#3a3f46'; g.fillRect(90, H - 54, 150, 14); g.fillRect(150, 40, 10, H - 90); g.fillRect(150, 40, 130, 10); g.fillStyle = '#6a6f78'; g.beginPath(); g.arc(cx, top + 6, 30, 0, 7); g.fill(); g.fillStyle = '#c9c1b0'; g.beginPath(); g.arc(cx, top + 6, 6, 0, 7); g.fill();
        var lx = cx - 30, rx = cx + 30, ly = top + 40 + s * sc * 0.8, ry = top + 40 + 1 * sc * 0.8 - s * sc * 0.8; g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, top + 6); g.lineTo(lx, ly); g.moveTo(rx, top + 6); g.lineTo(rx, ry); g.stroke();
        function mass(x, y, m) { g.fillStyle = '#c6ad55'; var w = 22 + m / 12, h = 14 + m / 25; g.fillRect(x - w / 2, y, w, h); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(x - w / 2, y, w, h); B.label(g, m + ' g', x - 12, y + h + 14, '#222', 11); }
        mass(lx, ly, p.m1); mass(rx, ry, p.m2);
        g.fillStyle = '#efe6c8'; g.fillRect(310, top + 40, 36, sc * 0.8 + 6); g.fillStyle = '#222'; for (var c = 0; c <= 100; c += 5) { g.fillRect(310, top + 40 + c * 0.8 * sc / 100, c % 10 === 0 ? 16 : 8, 1); if (c % 20 === 0) B.label(g, String(c), 330, top + 44 + c * 0.8 * sc / 100, '#222', 9); } B.label(g, 'cm', 310, top + 32);
        var gate = p.ins === 'gate'; B.lcd(g, 430, 110, 160, 44, S.sw.toFixed(gate ? 3 : 1) + ' s', 22); B.label(g, gate ? 'PHOTOGATE TIMER' : 'STOPWATCH', 432, 170, '#222', 11);
        B.label(g, 'a = ' + a.toFixed(2) + ' m/s² from the formula (try to find it yourself)', 40, H - 56, '#555', 11);
      }
    });
  };
  Atlas.benchMech = function (kind) { V[kind](); };
})();
