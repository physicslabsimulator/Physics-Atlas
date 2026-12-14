/* Live benches: resistors (ammeter-voltmeter), capacitors and inductors (LCR meter) in series and parallel */
(function () {
  var B = Atlas.bench;
  var CFG = {
    rs1: { sym: 'R', unit: 'Ω', vals: [10, 22, 33, 47, 68, 100], def: [47, 68], eq: function (a, b, par) { return par ? a * b / (a + b) : a + b; } },
    cp1: { sym: 'C', unit: 'µF', vals: [1, 2.2, 3.3, 4.7, 10, 22], def: [4.7, 10], eq: function (a, b, par) { return par ? a + b : a * b / (a + b); } },
    in1: { sym: 'L', unit: 'mH', vals: [1, 2.2, 4.7, 10, 22, 47], def: [10, 22], eq: function (a, b, par) { return par ? a * b / (a + b) : a + b; } }
  };
  function jit(n) { return Math.sin(n * 12.9898 + 1.3); }
  Atlas.benchCombine = function (kind) {
    var c = CFG[kind], isR = kind === 'rs1', opts = c.vals.map(function (v) { return [v, v + ' ' + c.unit]; });
    var controls = [{ k: 'a', label: c.sym + '₁ (from the component tray)', type: 'select', def: c.def[0], opts: opts }, { k: 'b', label: c.sym + '₂', type: 'select', def: c.def[1], opts: opts },
      { k: 'con', label: 'Connect them', type: 'select', def: 'ser', opts: [['ser', 'in series'], ['par', 'in parallel']] }];
    controls.push(isR ? { k: 'ins', label: 'Meters', type: 'select', def: 'ana', opts: [['ana', 'Analogue ammeter and voltmeter (coarse)'], ['dig', 'Digital multimeters (fine)']] }
      : { k: 'ins', label: 'LCR meter', type: 'select', def: 'hand', opts: [['hand', 'Handheld LCR meter (about 1 %)'], ['bench', 'Precision LCR bridge (about 0.1 %)']] });
    Atlas.bench({
      module: kind, W: 640, H: 420,
      intro: isR ? 'Two resistors from the tray, a 6 V battery, an ammeter and a voltmeter. Connect the pair in series or in parallel, close the key, read the current and the voltage, and find the equivalent resistance as V / I.' : 'Two ' + (kind === 'cp1' ? 'capacitors' : 'inductors') + ' from the tray and an LCR meter. Measure each one alone, then connect the pair in series or in parallel and measure the combination.',
      buttons: isR ? [{ id: 'key', label: 'Close the key', primary: true }, { id: 'rec', label: 'Record the reading' }, { id: 'rst', label: 'Reset' }] : [{ id: 'm1', label: 'Measure ' + c.sym + '₁ alone', primary: true }, { id: 'm2', label: 'Measure ' + c.sym + '₂ alone' }, { id: 'mp', label: 'Measure the pair' }, { id: 'rec', label: 'Record the reading' }, { id: 'rst', label: 'Reset' }],
      controls: controls, steps: isR ? ['Choose R₁, R₂ and the connection.', 'Close the key.', 'Read the ammeter and the voltmeter.', 'Press Record. Compare V/I with the formula, in series and in parallel.'] : ['Choose the two components.', 'Measure each one alone.', 'Measure the pair in series and in parallel.', 'Press Record and compare with the formula.'],
      init: function (S) { S.key = false; S.disp = null; S.n = 0; S.last = null; },
      onControl: function (k, S) { S.disp = null; S.last = null; },
      act: function (id, S, p, api) {
        var a = +p.a, b = +p.b, par = p.con === 'par', fine = (p.ins === 'dig' || p.ins === 'bench');
        if (isR) {
          if (id === 'key') { S.key = !S.key; api.btn('key', S.key ? 'Open the key' : 'Close the key'); api.done(1); }
          if (id === 'rec') { if (!S.key) { api.msg('Close the key first.'); return; } var Re = c.eq(a, b, par), I = 6 / Re, V = 6, Ir = fine ? Math.round(I * 1000) / 1000 : Math.round(I / 0.02) * 0.02, Vr = fine ? V : Math.round(V / 0.2) * 0.2; if (Ir <= 0) { api.msg('The ammeter shows no deflection: it is too coarse for this current. Use the digital meters.'); return; } var Rm = Vr / Ir; api.row({ a: a, b: b }, { ser: Rm, par: Rm, Rm: Rm, Rf: Re, err: (Rm - Re) / Re * 100 }); api.msg((par ? 'Parallel' : 'Series') + ': V = ' + Vr.toFixed(2) + ' V, I = ' + Ir.toFixed(3) + ' A, so R = V/I = <b>' + Rm.toFixed(1) + ' Ω</b>. Formula: ' + Re.toFixed(1) + ' Ω.'); api.done(2); api.done(3); }
        } else {
          var acc = p.ins === 'hand' ? 0.01 : 0.001;
          if (id === 'm1' || id === 'm2' || id === 'mp') { var t = id === 'm1' ? a : id === 'm2' ? b : c.eq(a, b, par), v = t * (1 + acc * jit(++S.n)); S.disp = { v: v, what: id === 'm1' ? c.sym + '₁' : id === 'm2' ? c.sym + '₂' : 'pair, ' + (par ? 'parallel' : 'series'), id: id }; S.last = S.last || {}; S.last[id] = v; api.done(1); }
          if (id === 'rec') { if (!S.last || S.last.mp == null) { api.msg('Measure the pair first.'); return; } var Rf = c.eq(a, b, par), m = S.last.mp; api.row({ a: a, b: b }, { ser: m, par: m, Rm: m, Rf: Rf, err: (m - Rf) / Rf * 100 }); api.msg('Measured ' + m.toFixed(3) + ' ' + c.unit + ', formula ' + Rf.toFixed(3) + ' ' + c.unit + ' (' + ((m - Rf) / Rf * 100).toFixed(2) + ' %).'); api.done(2); api.done(3); }
        }
      },
      tick: function () { },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var a = +p.a, b = +p.b, par = p.con === 'par';
        /* breadboard */
        g.fillStyle = '#f1efe8'; g.fillRect(20, 120, 400, 200); g.strokeStyle = '#999'; g.strokeRect(20, 120, 400, 200); g.fillStyle = '#aaa'; for (var x = 32; x < 410; x += 14) for (var y = 132; y < 312; y += 14) g.fillRect(x, y, 3, 3);
        function comp(x, y, lab) { if (isR) { g.fillStyle = '#d8b878'; g.fillRect(x, y - 9, 70, 18); var bands = ['#7a4a1a', '#222', '#c0392b', '#d4af37']; for (var i = 0; i < 4; i++) { g.fillStyle = bands[i]; g.fillRect(x + 12 + i * 12, y - 9, 6, 18); } } else if (kind === 'cp1') { g.fillStyle = '#2a5fb0'; g.fillRect(x + 8, y - 22, 54, 44); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText('— µF', x + 14, y + 4); } else { g.strokeStyle = '#b87333'; g.lineWidth = 4; g.beginPath(); for (var j = 0; j < 4; j++) g.arc(x + 14 + j * 14, y, 7, Math.PI, 0); g.stroke(); } g.strokeStyle = '#444'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.moveTo(x + 60, y); g.lineTo(x + 80, y); g.stroke(); B.label(g, lab, x + 10, y - 26, '#222', 12); }
        if (!par) { comp(60, 190, c.sym + '₁ = ' + a + ' ' + c.unit); comp(220, 190, c.sym + '₂ = ' + b + ' ' + c.unit); g.strokeStyle = '#2b6fd6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(140, 190); g.lineTo(210, 190); g.stroke(); }
        else { comp(120, 160, c.sym + '₁ = ' + a + ' ' + c.unit); comp(120, 250, c.sym + '₂ = ' + b + ' ' + c.unit); g.strokeStyle = '#2b6fd6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(110, 160); g.lineTo(100, 160); g.lineTo(100, 250); g.lineTo(110, 250); g.moveTo(200, 160); g.lineTo(220, 160); g.lineTo(220, 250); g.lineTo(200, 250); g.stroke(); }
        B.label(g, par ? 'Connected in parallel' : 'Connected in series', 40, 340, '#222', 13);
        if (isR) {
          var Re = c.eq(a, b, par), I = S.key ? 6 / Re : 0, ana = p.ins === 'ana';
          /* battery and key */
          g.fillStyle = '#1d4a7a'; g.fillRect(450, 300, 80, 36); B.label(g, '6 V battery', 450, 354, '#222', 11); g.fillStyle = '#4a4f57'; g.fillRect(560, 320, 48, 10); g.fillStyle = S.key ? '#3ddc84' : '#b9bec4'; g.fillRect(578, S.key ? 316 : 308, 12, S.key ? 8 : 14);
          function meter(x, y, val, lab, full, fmt) { if (ana) { g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(x, y, 52, 0, 7); g.fill(); g.strokeStyle = '#222'; for (var t = 0; t <= 10; t++) { var an = (-150 + t * 12) * Math.PI / 180; g.lineWidth = t % 5 ? 1 : 2; g.beginPath(); g.moveTo(x + 40 * Math.cos(an), y + 40 * Math.sin(an) + 8); g.lineTo(x + 50 * Math.cos(an), y + 50 * Math.sin(an) + 8); g.stroke(); } var a2 = (-150 + Math.min(1, val / full) * 120) * Math.PI / 180; g.strokeStyle = '#c0392b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 44 * Math.cos(a2), y + 8 + 44 * Math.sin(a2)); g.stroke(); B.label(g, lab + ' 0–' + full, x - 32, y + 38, '#222', 11); } else { B.lcd(g, x - 54, y - 22, 108, 40, fmt(val), 20); B.label(g, lab, x - 30, y + 36, '#222', 11); } }
          meter(520, 100, I, 'AMMETER (A)', 1.2, function (v) { return v.toFixed(3) + ' A'; }); meter(520, 220, S.key ? 6 : 0, 'VOLTMETER (V)', 6, function (v) { return v.toFixed(3) + ' V'; });
          if (ana) { B.label(g, 'Analogue scales: 1 small division = 0.02 A, 0.2 V', 430, 40, '#222', 11); }
        } else {
          g.fillStyle = '#e8c13a'; g.fillRect(440, 110, 170, 150); g.strokeStyle = '#7a5f00'; g.strokeRect(440, 110, 170, 150); B.label(g, p.ins === 'hand' ? 'HANDHELD LCR METER' : 'PRECISION LCR BRIDGE', 452, 130, '#222', 11);
          var val = S.disp ? S.disp.v : null; B.lcd(g, 452, 144, 146, 44, val == null ? '--' : (p.ins === 'hand' ? val.toFixed(2) : val.toFixed(3)) + ' ' + c.unit, 16); B.label(g, S.disp ? 'measuring ' + S.disp.what : 'nothing connected', 452, 210, '#222', 11);
          B.label(g, p.ins === 'hand' ? 'accuracy about 1 %' : 'accuracy about 0.1 %', 452, 232, '#222', 11);
        }
      }
    });
  };
})();
