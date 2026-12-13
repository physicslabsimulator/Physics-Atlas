/* Live bench: cooling of hot water in a beaker */
(function () {
  var B = Atlas.bench, TS = 25;
  var K = { open: 0.05, lid: 0.025, ins: 0.01 };
  function temp(p, t) { return TS + (p.T0 - TS) * Math.exp(-K[p.cov] * t); }
  function read(T, ins) { return ins === 'merc' ? Math.round(T) : Math.round(T * 10) / 10; }
  function mmss(t) { var s = Math.floor(t * 60), m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  Atlas.bench({
    module: 'cool1', W: 640, H: 440,
    intro: 'Pour hot water into the beaker and start the clock. Watch the thermometer as the water cools into the room (25 °C) and record the temperature every few minutes. One real second stands for the number of minutes you choose.',
    buttons: [{ id: 'go', label: 'Pour the hot water and start the clock', primary: true }, { id: 'rec', label: 'Record time and temperature' }, { id: 'rst', label: 'Reset' }],
    controls: [{ k: 'T0', label: 'Temperature of the water poured in', min: 60, max: 95, step: 5, def: 80, fmt: function (v) { return v + ' °C'; } },
      { k: 'cov', label: 'The beaker is', type: 'select', def: 'open', opts: [['open', 'open to the air'], ['lid', 'covered with a lid'], ['ins', 'wrapped in insulation']] },
      { k: 'ins', label: 'Thermometer', type: 'select', def: 'merc', opts: [['merc', 'Mercury thermometer (read to 1 °C)'], ['dig', 'Digital thermometer (0.1 °C)']] },
      { k: 'sp', label: 'Clock speed', type: 'select', def: '0.5', opts: [['0.25', '1 second = 15 s of real time'], ['0.5', '1 second = 30 s of real time'], ['1', '1 second = 1 minute of real time']] }],
    steps: ['Choose the starting temperature and the beaker.', 'Press Pour the hot water and start the clock.', 'Press Record every few minutes of clock time.', 'Take eight or more readings, then open the Lab and plot ln(T − room) against time.'],
    init: function (S) { S.run = false; S.t = 0; S.n = 0; },
    onControl: function (k, S, p, api) { if (k === 'T0' || k === 'cov') { S.run = false; S.t = 0; api.btn('go', 'Pour the hot water and start the clock'); } },
    act: function (id, S, p, api) {
      if (id === 'go') { S.run = !S.run; if (S.run) { api.done(1); } api.btn('go', S.run ? 'Pause the clock' : 'Continue the clock'); }
      if (id === 'rec') { if (S.t <= 0) { api.msg('Start the clock first.'); return; } var T = read(temp(p, S.t), p.ins); api.row({ t: Math.round(S.t * 10) / 10, T0: p.T0, Ts: TS, k: K[p.cov] }, { T: T, lnT: Math.log(Math.max(T - TS, 1e-6)) }); S.n++; api.done(2); if (S.n >= 8) api.done(3); }
    },
    tick: function (S, dt, p) { if (S.run) S.t += dt * (+p.sp) * 1 * (1 / 1) * (60 / 60) * 1; },
    draw: function (g, S, p, W, H) {
      B.table(g, W, H); var T = S.t > 0 || S.run ? temp(p, S.t) : p.T0, hot = (T - 25) / 70;
      /* beaker */
      var bx = 200, by = 130, bw = 180, bh = 220; g.fillStyle = 'rgba(210,235,250,.35)'; g.fillRect(bx, by, bw, bh);
      var wl = by + 50; g.fillStyle = 'rgba(' + Math.round(70 + 150 * hot) + ',' + Math.round(150 - 20 * hot) + ',' + Math.round(220 - 150 * hot) + ',.75)'; g.fillRect(bx + 4, wl, bw - 8, bh - 54);
      g.strokeStyle = '#37556a'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(bx + bw, by); g.stroke();
      for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(bx + 4, by + 50 + i * 30); g.lineTo(bx + 18, by + 50 + i * 30); g.stroke(); B.label(g, String(100 * (6 - i)) + ' mL', bx + 22, by + 54 + i * 30, '#355', 9); }
      if (p.cov === 'lid') { g.fillStyle = '#7a5a3a'; g.fillRect(bx - 6, by - 10, bw + 12, 10); } if (p.cov === 'ins') { g.fillStyle = 'rgba(190,160,100,.8)'; g.fillRect(bx - 12, by + 20, 12, bh - 20); g.fillRect(bx + bw, by + 20, 12, bh - 20); }
      /* steam */
      if (p.cov === 'open' && hot > 0.25) { g.strokeStyle = 'rgba(255,255,255,' + Math.min(.8, hot) + ')'; g.lineWidth = 2; for (var s = 0; s < 4; s++) { g.beginPath(); var ph = Date.now() / 600 + s; g.moveTo(bx + 30 + s * 40, wl); g.bezierCurveTo(bx + 20 + s * 40 + Math.sin(ph) * 10, wl - 20, bx + 40 + s * 40 - Math.sin(ph) * 10, wl - 40, bx + 30 + s * 40, wl - 60); g.stroke(); } }
      /* thermometer */
      var tx = 320, ty = 40, th = 270, merc = p.ins === 'merc'; g.fillStyle = merc ? '#f4f1e6' : '#cfd5da'; g.fillRect(tx - 7, ty, 14, th); g.strokeStyle = '#222'; g.lineWidth = 1.5; g.strokeRect(tx - 7, ty, 14, th);
      var frac = (T - 0) / 110, top = ty + th - 14 - frac * (th - 30); g.fillStyle = merc ? '#d6361e' : '#2b6fd6'; g.fillRect(tx - 3, top, 6, ty + th - top - 6);
      for (var d = 0; d <= 110; d += 10) { var yy = ty + th - 14 - d / 110 * (th - 30); g.fillStyle = '#222'; g.fillRect(tx + 7, yy, d % 50 === 0 ? 10 : 6, 1); if (d % 20 === 0) B.label(g, String(d), tx + 20, yy + 3, '#222', 10); }
      if (!merc) { B.lcd(g, 440, 100, 150, 46, read(T, p.ins).toFixed(1) + ' °C', 22); B.label(g, 'DIGITAL THERMOMETER', 444, 162, '#222', 11); }
      B.lcd(g, 440, 210, 150, 46, mmss(S.t), 24); B.label(g, 'CLOCK (min:s of real time)', 440, 274, '#222', 11);
      B.label(g, 'Room 25 °C', 40, H - 56, '#222', 13); B.label(g, 'Water now ' + read(T, p.ins) + ' °C', 40, 70, '#222', 14);
    }
  });
})();
