/* Live circuit benches: Wheatstone bridge, metre bridge, potentiometer (EMF ratio and internal resistance) */
(function () {
  var B = Atlas.bench;
  function galv(g, cx, cy, r, ang, lab) {
    g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(cx, cy, r + 7, 0, 7); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = '#222'; g.lineWidth = 1; for (var t = -30; t <= 30; t += 5) { var a = (-90 + t * 1.5) * Math.PI / 180; g.beginPath(); g.moveTo(cx + (r - (t % 10 ? 6 : 12)) * Math.cos(a), cy + (r - (t % 10 ? 6 : 12)) * Math.sin(a)); g.lineTo(cx + (r - 2) * Math.cos(a), cy + (r - 2) * Math.sin(a)); g.stroke(); }
    g.fillStyle = '#222'; g.font = '10px sans-serif'; g.fillText('0', cx - 3, cy - r + 24); g.fillText('G', cx - 4, cy + 22);
    var a = (-90 + Math.max(-45, Math.min(45, ang)) * 1.5) * Math.PI / 180; g.strokeStyle = '#c0392b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx + (r - 6) * Math.cos(a), cy + 6 + (r - 6) * Math.sin(a)); g.stroke();
    if (lab) B.label(g, lab, cx - 36, cy + r + 22, '#222', 11);
  }
  function key(g, x, y, on) { g.fillStyle = '#4a4f57'; g.fillRect(x - 24, y, 48, 10); g.fillStyle = on ? '#3ddc84' : '#b9bec4'; g.fillRect(x - 6, y - (on ? 3 : 12), 12, on ? 8 : 14); B.label(g, on ? 'key closed' : 'key open', x - 24, y + 24, '#222', 11); }
  function rbox(g, x, y, val, w) { g.fillStyle = '#3b4c3b'; g.fillRect(x, y, w || 170, 60); g.strokeStyle = '#111'; g.strokeRect(x, y, w || 170, 60); B.lcd(g, x + 12, y + 10, (w || 170) - 24, 28, val, 18); B.label(g, 'RESISTANCE BOX', x + 14, y + 54, '#cfe6cf', 10); }
  var A = Atlas;

  A.benchBridge = function (kind) {
    var wb = kind === 'wb1';
    var X = wb ? [['82', 'Unknown resistor 1'], ['375', 'Unknown resistor 2'], ['1440', 'Unknown resistor 3']] : [['3.2', 'Unknown resistor 1'], ['7.5', 'Unknown resistor 2'], ['12.4', 'Unknown resistor 3']];
    var controls = wb ? [{ k: 'x', label: 'Unknown resistor in the fourth arm', type: 'select', def: '1', opts: X.map(function (q, i) { return [i, q[1]]; }) },
        { k: 'rat', label: 'Ratio arms P : Q', type: 'select', def: '10', opts: [['10', '100 Ω : 100 Ω (ratio 1)'], ['1', '100 Ω : 10 Ω (ratio 10)'], ['100', '10 Ω : 100 Ω (ratio 0.1)']] },
        { k: 'R', label: 'Resistance box R', min: 0, max: 5000, step: 1, def: 100, fmt: function (v) { return v + ' Ω'; } }]
      : [{ k: 'x', label: 'Unknown resistor in the right gap', type: 'select', def: '1', opts: X.map(function (q, i) { return [i, q[1]]; }) },
        { k: 'R', label: 'Resistance box in the left gap', min: 1, max: 20, step: 0.5, def: 5, fmt: function (v) { return v + ' Ω'; } },
        { k: 'l', label: 'Jockey position along the wire', min: 0, max: 100, step: 0.1, def: 30, fmt: function (v) { return v.toFixed(1) + ' cm'; } }];
    Atlas.bench({
      module: kind, W: 640, H: 440,
      intro: wb ? 'Four resistors form a diamond with a battery across one diagonal and a galvanometer across the other. Close the key and change the resistance box until the galvanometer shows no deflection: the bridge is balanced and the unknown follows from P/Q = R/S.' : 'A one-metre wire stretched over a scale, with the resistance box and the unknown resistor in the two gaps. Close the key, slide the jockey until the galvanometer reads zero, and read the balance length l.',
      buttons: [{ id: 'key', label: 'Close the key', primary: true }, { id: 'dn', label: wb ? '− 1 Ω' : '− 1 mm' }, { id: 'up', label: wb ? '+ 1 Ω' : '+ 1 mm' }, { id: 'rec', label: 'Record the balance' }, { id: 'rst', label: 'Reset' }],
      controls: controls, steps: wb ? ['Choose the unknown and a ratio.', 'Close the key.', 'Change R until the needle is at zero.', 'Press Record the balance. Try other ratios and unknowns.'] : ['Choose the unknown and a value of R.', 'Close the key.', 'Slide the jockey until the needle is at zero.', 'Press Record the balance. Use several values of R.'],
      init: function (S) { S.key = false; S.n = 0; },
      onControl: function () { },
      act: function (id, S, p, api) {
        var kn = wb ? 'R' : 'l', s = document.querySelector('[data-k="' + kn + '"]');
        if (id === 'key') { S.key = !S.key; api.btn('key', S.key ? 'Open the key' : 'Close the key'); api.done(1); }
        if (id === 'dn' || id === 'up') { var d = wb ? 1 : 0.1; s.value = Math.max(+s.min, Math.min(+s.max, +s.value + (id === 'up' ? d : -d))); document.querySelector('[data-o="' + kn + '"]').textContent = wb ? (+s.value) + ' Ω' : (+s.value).toFixed(1) + ' cm'; }
        if (id === 'rec') {
          if (!S.key) { api.msg('Close the key first.'); return; }
          var xt = +X[+p.x][0];
          if (wb) { var P = p.rat === '10' ? 100 : p.rat === '1' ? 100 : 10, Q = p.rat === '10' ? 100 : p.rat === '1' ? 10 : 100, Sx = Q * p.R / P; if (Math.abs(p.R * Q / P - xt) / xt > 0.012 && Math.abs(p.R * Q / P - xt) > 0.5) { api.msg('The needle is not at zero. Adjust R first.'); return; } var xe = Q * p.R / P; api.row({ P: P, Q: Q, X: xt }, { R: p.R, Xc: xe, err: (xe - xt) / xt * 100 }); api.msg('Balanced: S = Q R / P = ' + xe.toFixed(1) + ' Ω (true value ' + xt + ' Ω).'); }
          else { var l0 = 100 * p.R / (p.R + xt); if (Math.abs(p.l - l0) > 1.2) { api.msg('The needle is not at zero. Move the jockey.'); return; } var xe2 = p.R * (100 - p.l) / p.l; api.row({ R: p.R, X: xt }, { l: p.l, Xc: xe2, err: (xe2 - xt) / xt * 100 }); api.msg('Balanced at l = ' + p.l.toFixed(1) + ' cm: X = R (100 − l) / l = ' + xe2.toFixed(2) + ' Ω (true value ' + xt + ' Ω).'); }
          api.done(2); api.done(3);
        }
      },
      tick: function (S, dt, p) {
        var xt = +X[+p.x][0], tgt = 0;
        if (S.key) { if (wb) { var P = p.rat === '10' ? 100 : p.rat === '1' ? 100 : 10, Q = p.rat === '10' ? 100 : p.rat === '1' ? 10 : 100; tgt = (p.R / (p.R + xt * P / Q * 1) - 0) ; var a = p.R * Q, b = xt * P; tgt = (a - b) / (a + b) * 80; } else { tgt = (p.l / 100 - p.R / (p.R + xt)) * 90; } }
        S.ang = (S.ang || 0) + (tgt - (S.ang || 0)) * Math.min(1, dt * 8);
      },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var xt = X[+p.x][0];
        if (!wb) {
          /* board with a metre wire, copper strips and gaps */
          g.fillStyle = '#c9a86a'; g.fillRect(30, 130, 580, 190); g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.strokeRect(30, 130, 580, 190);
          var x0 = 70, sc = 5.0; g.fillStyle = '#efe6c8'; g.fillRect(x0 - 6, 250, 100 * sc + 12, 28); g.fillStyle = '#222'; for (var c = 0; c <= 100; c++) { g.fillRect(x0 + c * sc, 250, 1, c % 10 === 0 ? 14 : c % 5 === 0 ? 9 : 5); if (c % 10 === 0) B.label(g, String(c), x0 + c * sc - 6, 274, '#222', 10); }
          g.strokeStyle = '#8a8f96'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 240); g.lineTo(x0 + 100 * sc, 240); g.stroke();
          g.fillStyle = '#b87333'; g.fillRect(40, 150, 50, 90); g.fillRect(x0 + 100 * sc + 20 - 30, 150, 60, 90); g.fillRect(x0 + 100 * sc / 2 - 70, 150, 140, 12);
          g.fillStyle = '#d8d0b2'; g.fillRect(x0 + 100 * sc / 2 - 70, 150, 12, 12);
          rbox(g, 100, 80, p.R + ' Ω', 150); B.label(g, 'R (left gap)', 100, 74, '#222', 11);
          g.fillStyle = '#6a5a3a'; g.fillRect(x0 + 100 * sc - 110, 82, 100, 50); B.label(g, 'X ' + (S.rec ? '' : 'unknown'), x0 + 100 * sc - 100, 112, '#fff', 12);
          /* jockey */
          var jx = x0 + p.l * sc; g.fillStyle = '#2b2f36'; g.fillRect(jx - 5, 190, 10, 52); g.fillStyle = '#e8c13a'; g.fillRect(jx - 9, 180, 18, 14); g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(jx, 187); g.lineTo(jx, 150); g.lineTo(330, 150); g.stroke();
          B.label(g, 'jockey ' + p.l.toFixed(1) + ' cm', jx - 28, 176, '#222', 11); key(g, 70, 345, S.key);
          galv(g, 550, 215, 50, S.ang || 0, 'GALVANOMETER');
        } else {
          /* the bridge as a diamond on a board */
          g.fillStyle = '#d8d0b2'; g.fillRect(30, 40, 580, 330); g.strokeStyle = '#8a8060'; g.strokeRect(30, 40, 580, 330);
          var P = p.rat === '10' ? 100 : p.rat === '1' ? 100 : 10, Q = p.rat === '10' ? 100 : p.rat === '1' ? 10 : 100;
          var cx = 260, cy = 205, d = 120; g.strokeStyle = '#333'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - d); g.lineTo(cx + d * 1.4, cy); g.lineTo(cx, cy + d); g.lineTo(cx - d * 1.4, cy); g.closePath(); g.stroke();
          function res(x, y, lab, val) { g.fillStyle = '#d8b878'; g.fillRect(x - 36, y - 13, 72, 26); g.strokeStyle = '#222'; g.lineWidth = 2; g.strokeRect(x - 36, y - 13, 72, 26); g.fillStyle = '#222'; g.font = '600 12px sans-serif'; g.fillText(lab + ' ' + val, x - 30, y + 4); }
          res(cx - d * 0.7, cy - d / 2, 'P', P + ' Ω'); res(cx + d * 0.7, cy - d / 2, 'Q', Q + ' Ω'); res(cx - d * 0.7, cy + d / 2, 'R', p.R + ' Ω'); res(cx + d * 0.7, cy + d / 2, 'S', '?');
          g.strokeStyle = '#555'; g.beginPath(); g.moveTo(cx, cy - d); g.lineTo(cx, cy + d); g.stroke(); galv(g, cx, cy, 34, S.ang || 0);
          key(g, cx + d * 1.4 + 70, 120, S.key); rbox(g, 430, 250, p.R + ' Ω', 160); B.label(g, 'Battery 3 V', cx - 36, cy - d - 12, '#222', 12);
          B.label(g, 'Balanced when P/Q = R/S', 50, 360, '#222', 12);
        }
        B.label(g, S.key ? 'Key closed: watch the needle' : 'Key open: no current in the galvanometer', 40, 36, '#222', 13);
      }
    });
  };

  A.benchPot = function (kind) {
    var ir = kind === 'ir1', E1 = 1.5, E2 = 1.1, GR = 0.002, RIN = 1.0;
    var controls = ir ? [{ k: 'R', label: 'Resistance box R across the cell', type: 'select', def: '6', opts: [['2', '2 Ω'], ['4', '4 Ω'], ['6', '6 Ω'], ['10', '10 Ω']] }, { k: 'l', label: 'Jockey position along the wire', min: 0, max: 1000, step: 0.5, def: 400, fmt: function (v) { return v.toFixed(1) + ' cm'; } }]
      : [{ k: 'cell', label: 'Cell connected to the galvanometer', type: 'select', def: '1', opts: [['1', 'Cell 1'], ['2', 'Cell 2']] }, { k: 'l', label: 'Jockey position along the wire', min: 0, max: 1000, step: 0.5, def: 400, fmt: function (v) { return v.toFixed(1) + ' cm'; } }];
    function Eeff(p, S) { if (ir) return S.closed ? E1 * (+p.R) / (+p.R + RIN) : E1; return p.cell === '1' ? E1 : E2; }
    Atlas.bench({
      module: kind, W: 640, H: 440,
      intro: ir ? 'A potentiometer wire carries a steady current from a driver cell. Balance the test cell against it, first with the key open (its EMF) and then with a resistance box across it (its terminal voltage). The two balance lengths give the internal resistance.' : 'A ten-metre potentiometer wire carries a steady current from a driver cell. Balance each cell in turn against the wire; the balance lengths are in the ratio of the EMFs.',
      buttons: [{ id: 'key', label: ir ? 'Close the key K2 (cell delivers current into R)' : 'Close the key', primary: true }, { id: 'dn', label: '− 1 cm' }, { id: 'up', label: '+ 1 cm' }, { id: 'rec', label: 'Record this balance length' }, { id: 'rst', label: 'Reset' }],
      controls: controls, steps: ir ? ['With K2 open, slide the jockey to the null point. Record l1.', 'Close K2 and find the new null point. Record l2.', 'The page works out r = R (l1 − l2) / l2.', 'Repeat with other values of R.'] : ['Connect cell 1. Slide the jockey to the null point and record l1.', 'Connect cell 2 and record l2.', 'The page gives E1/E2 = l1/l2.', 'Repeat to improve the ratio.'],
      init: function (S) { S.closed = false; S.rec = null; S.rec1 = null; S.ang = 0; },
      onControl: function () { },
      act: function (id, S, p, api) {
        var s = document.querySelector('[data-k="l"]');
        if (id === 'key') { if (ir) { S.closed = !S.closed; api.btn('key', S.closed ? 'Open the key K2 (back to the open-circuit balance)' : 'Close the key K2 (cell delivers current into R)'); } else api.msg('The key is closed: the cell is connected through the galvanometer.'); }
        if (id === 'dn' || id === 'up') { s.value = Math.max(0, Math.min(1000, +s.value + (id === 'up' ? 1 : -1))); document.querySelector('[data-o="l"]').textContent = (+s.value).toFixed(1) + ' cm'; }
        if (id === 'rec') {
          var E = Eeff(p, S), l0 = E / GR; if (Math.abs(p.l - l0) > 2.5) { api.msg('The needle is not at zero. Move the jockey until it is.'); return; }
          if (ir) { if (!S.closed) { S.rec1 = p.l; api.msg('Open-circuit balance l1 = ' + p.l.toFixed(1) + ' cm. Now close K2 and find l2.'); api.done(0); } else { if (S.rec1 == null) { api.msg('First record l1 with the key open.'); return; } var l1 = S.rec1, l2 = p.l, r = +p.R * (l1 - l2) / l2; api.row({ R: +p.R, rin: RIN, E: E1 }, { l1: l1, l2: l2, r: r }); api.msg('r = R (l1 − l2) / l2 = ' + (+p.R) + ' × (' + l1.toFixed(1) + ' − ' + l2.toFixed(1) + ') / ' + l2.toFixed(1) + ' = <b>' + r.toFixed(2) + ' Ω</b> (true value ' + RIN + ' Ω).'); api.done(1); api.done(2); S.rec1 = null; } }
          else { if (S.rec == null || S.rec.cell === p.cell) { S.rec = { cell: p.cell, l: p.l, first: S.rec ? S.rec.first : p.cell }; api.msg('Recorded cell ' + p.cell + ': l = ' + p.l.toFixed(1) + ' cm. Now connect the other cell.'); api.done(0); if (S.rec.other != null) { } }
            if (S.rec && S.rec.cell !== p.cell) { var a = S.rec.l, b = p.l; var l1b = p.cell === '1' ? b : a, l2b = p.cell === '1' ? a : b; api.row({ E1: E1, E2: E2 }, { l1: l1b, l2: l2b, ratio: l1b / l2b }); api.msg('E1/E2 = l1/l2 = ' + l1b.toFixed(1) + ' / ' + l2b.toFixed(1) + ' = <b>' + (l1b / l2b).toFixed(3) + '</b> (true ' + (E1 / E2).toFixed(3) + ').'); api.done(1); api.done(2); S.rec = null; } }
        }
      },
      tick: function (S, dt, p) { var E = Eeff(p, S), tgt = (GR * p.l - E) * 60; S.ang += (tgt - S.ang) * Math.min(1, dt * 8); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var x0 = 40, sc = 0.56; g.fillStyle = '#c9a86a'; g.fillRect(20, 150, 600, 120); g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.strokeRect(20, 150, 600, 120);
        g.strokeStyle = '#8a8f96'; g.lineWidth = 2.5; for (var w = 0; w < 10; w++) { var yy = 172 + (w % 2) * 14; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + 100 * 10 * sc * 1, yy); g.stroke(); }
        g.fillStyle = '#efe6c8'; g.fillRect(x0 - 4, 228, 1000 * sc + 8, 30); g.fillStyle = '#222'; for (var c = 0; c <= 100; c++) { g.fillRect(x0 + c * 10 * sc, 228, 1, c % 10 === 0 ? 14 : 7); if (c % 20 === 0) B.label(g, String(c * 10), x0 + c * 10 * sc - 8, 256, '#222', 10); } B.label(g, 'cm', x0 + 1000 * sc + 8, 256);
        var jx = x0 + p.l * sc; g.fillStyle = '#2b2f36'; g.fillRect(jx - 4, 184, 8, 40); g.fillStyle = '#e8c13a'; g.fillRect(jx - 9, 174, 18, 14); g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(jx, 178); g.lineTo(jx, 130); g.lineTo(330, 130); g.stroke(); B.label(g, p.l.toFixed(1) + ' cm', jx - 22, 218, '#222', 11);
        galv(g, 330, 70, 36, S.ang, ''); B.label(g, 'galvanometer', 290, 118, '#222', 10);
        g.fillStyle = '#1d4a7a'; g.fillRect(40, 300, 70, 40); B.label(g, 'driver cell 2 V', 36, 360, '#222', 11); g.fillStyle = '#6a3a1d'; g.fillRect(150, 300, 60, 40); B.label(g, ir ? 'test cell' : (p.cell === '1' ? 'cell 1' : 'cell 2'), 150, 360, '#222', 11);
        if (ir) { rbox(g, 260, 290, p.R + ' Ω', 120); key(g, 450, 310, S.closed); }
        B.label(g, 'Potential gradient 0.002 V per cm along the wire', 40, 40, '#222', 13);
      }
    });
  };
})();
