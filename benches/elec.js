/* Live electronics benches: zener supply (ps1), transistor characteristic (tr1), common-emitter amplifier (am1), op-amp (oa1), rectifier with scope (rc1), LED circuit (dio1), generator with scope (mg1) */
(function () {
  var B = Atlas.bench;
  function jit(n) { return Math.sin(n * 12.9898 + 7.3); }
  function sl(k, label, min, max, step, def, unit, d) { return { k: k, label: label, min: min, max: max, step: step, def: def, fmt: function (v) { return v.toFixed(d || 0) + ' ' + unit; } }; }
  function meter(g, x, y, w, name, val, unit, d) { g.fillStyle = '#2a2f36'; g.fillRect(x, y, w, 62); g.strokeStyle = '#111'; g.strokeRect(x, y, w, 62); B.lcd(g, x + 8, y + 18, w - 16, 36, val, 18); g.fillStyle = '#e2e6ec'; g.font = '10px sans-serif'; g.fillText(name + ' (' + unit + ')', x + 8, y + 13); }
  function wire(g, pts) { g.strokeStyle = '#333'; g.lineWidth = 2.5; g.beginPath(); pts.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); }
  function res(g, x, y, w, lab) { g.fillStyle = '#d9b97a'; g.fillRect(x, y - 7, w, 14); g.strokeStyle = '#333'; g.lineWidth = 1; g.strokeRect(x, y - 7, w, 14); g.fillStyle = '#a03030'; g.fillRect(x + 7, y - 7, 4, 14); g.fillRect(x + 15, y - 7, 4, 14); g.fillStyle = '#222'; g.fillRect(x + w - 14, y - 7, 4, 14); B.label(g, lab, x, y - 12, '#222', 11); }
  function scope(g, x, y, w, h, fn, vdiv, label) { g.fillStyle = '#0b1a12'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(80,220,130,.25)'; g.lineWidth = 1; for (var i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(x + i * w / 8, y); g.lineTo(x + i * w / 8, y + h); g.stroke(); } for (i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(x, y + i * h / 6); g.lineTo(x + w, y + i * h / 6); g.stroke(); } g.strokeStyle = '#4dd88c'; g.lineWidth = 2; g.beginPath(); for (i = 0; i <= w; i += 2) { var v = fn(i / w), py = y + h - (v / vdiv) * (h / 6) - h / 6 * (label.zero || 0); if (i) g.lineTo(x + i, py); else g.moveTo(x + i, py); } g.stroke(); B.label(g, label.t, x + 4, y + h + 14, '#222', 11); }
  var V = {};

  V.ps1 = function () {
    Atlas.bench({
      module: 'ps1', W: 640, H: 340,
      intro: 'A zener diode in parallel with the load holds the output steady. Set the input voltage, the series resistor, the zener and the load, and read the output with a multimeter.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('Vin', 'Input voltage', 5, 30, 1, 12, 'V'), sl('Vz', 'Zener diode', 3.3, 12, 0.1, 5.1, 'V', 1), sl('Rs', 'Series resistor', 50, 1000, 10, 220, 'Ω'), sl('RL', 'Load resistance', 50, 5000, 50, 1000, 'Ω')],
      steps: ['Choose the supply, zener, resistor and load.', 'Read the output voltage.', 'Change the input and watch the output hold steady.', 'Press Record. Lower the load until the zener stops regulating.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var o = ps(p), j = 1 + jit(++S.n) * 0.002; api.row({ Vin: p.Vin, Vz: p.Vz, Rs: p.Rs, RL: p.RL }, { Vo: o.Vo * j, Iz: o.Iz * 1000 * j, IL: o.IL * 1000 * j }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var o = ps(p); wire(g, [[60, 90], [140, 90]]); res(g, 140, 90, 70, 'Rs ' + p.Rs + ' Ω'); wire(g, [[210, 90], [420, 90]]); wire(g, [[60, 90], [60, 250], [420, 250]]); g.fillStyle = '#2a2f36'; g.fillRect(40, 150, 40, 40); B.label(g, p.Vin + ' V', 44, 175, '#fff', 12);
        wire(g, [[320, 90], [320, 140]]); g.fillStyle = o.Vo >= p.Vz - 0.01 ? '#e8c13a' : '#b0b6bf'; g.beginPath(); g.moveTo(310, 140); g.lineTo(330, 140); g.lineTo(320, 160); g.closePath(); g.fill(); g.fillStyle = '#222'; g.fillRect(310, 160, 20, 3); wire(g, [[320, 163], [320, 250]]); B.label(g, 'zener ' + p.Vz + ' V', 330, 155, '#222', 11);
        wire(g, [[420, 90], [420, 140]]); res(g, 405, 170, 0, ''); g.fillStyle = '#d9b97a'; g.fillRect(412, 140, 16, 70); wire(g, [[420, 210], [420, 250]]); B.label(g, 'load ' + p.RL + ' Ω', 436, 180, '#222', 11);
        meter(g, 470, 40, 150, 'DMM: OUTPUT', o.Vo.toFixed(3), 'V'); meter(g, 470, 120, 150, 'mA: LOAD', (o.IL * 1000).toFixed(2), 'mA'); meter(g, 470, 200, 150, 'mA: ZENER', (o.Iz * 1000).toFixed(2), 'mA'); B.label(g, o.Vo >= p.Vz - 0.01 ? 'Regulating at the zener voltage' : 'Not regulating: load too heavy', 40, 300, '#222', 13);
      }
    });
    function ps(p) { var Vth = p.Vin * p.RL / (+p.Rs + +p.RL), Vo = Math.min(Vth, p.Vz), IL = Vo / p.RL, I = (p.Vin - Vo) / p.Rs; return { Vo: Vo, IL: IL, Iz: Math.max(0, I - IL) }; }
  };

  V.tr1 = function () {
    Atlas.bench({
      module: 'tr1', W: 640, H: 340,
      intro: 'A transistor with a variable base supply and a variable collector supply. Meters read the base current in microamps and the collector current in milliamps. Show that the collector current is beta times the base current.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('Ib', 'Base current', 0, 100, 5, 40, 'µA'), sl('beta', 'Transistor (current gain)', 50, 300, 10, 100, ''), sl('Vce', 'Collector-emitter voltage', 0, 12, 0.5, 6, 'V', 1)],
      steps: ['Set the base current and the transistor.', 'Read the collector current.', 'Change Vce and see Ic stay nearly constant.', 'Press Record. Plot Ic against Ib.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var Ic = ic(p), j = 1 + jit(++S.n) * 0.003; api.row({ Ib: p.Ib, beta: p.beta, Vce: p.Vce }, { Ic: Ic * j, Ie: (Ic + p.Ib / 1000) * j, r: p.Ib ? Ic * 1000 / p.Ib * j : NaN }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var Ic = ic(p); g.fillStyle = '#111'; g.beginPath(); g.arc(300, 170, 50, 0, 7); g.fill(); g.fillStyle = '#ddd'; g.font = '12px sans-serif'; g.fillText('npn', 285, 175); g.strokeStyle = '#ddd'; g.lineWidth = 3; g.beginPath(); g.moveTo(285, 150); g.lineTo(285, 190); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(285, 160); g.lineTo(320, 140); g.moveTo(285, 180); g.lineTo(320, 200); g.stroke();
        wire(g, [[320, 140], [320, 60], [450, 60]]); wire(g, [[320, 200], [320, 280], [60, 280]]); wire(g, [[250, 170], [150, 170], [150, 200]]); wire(g, [[150, 240], [150, 280]]); B.label(g, 'collector', 330, 90, '#222', 11); B.label(g, 'emitter', 330, 250, '#222', 11); B.label(g, 'base', 230, 160, '#222', 11);
        meter(g, 40, 70, 170, 'µA: BASE', p.Ib.toFixed(0), 'µA'); meter(g, 450, 40, 170, 'mA: COLLECTOR', Ic.toFixed(2), 'mA'); meter(g, 450, 120, 170, 'DMM: Vce', p.Vce.toFixed(1), 'V');
        B.label(g, p.Vce < 0.3 ? 'Saturated: Ic is reduced' : 'Active region: Ic = β Ib', 40, 320, '#222', 13);
      }
    });
    function ic(p) { return p.beta * p.Ib / 1000 * Math.min(1, p.Vce / 0.3); }
  };

  V.am1 = function () {
    Atlas.bench({
      module: 'am1', W: 640, H: 340,
      intro: 'A common-emitter stage with a collector resistor. Raise the base current: the collector current rises and Vce falls until the transistor saturates. Read Vce on the voltmeter.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('Ib', 'Base current', 1, 100, 1, 20, 'µA'), sl('beta', 'Transistor gain β', 50, 300, 10, 150, ''), sl('Rc', 'Collector resistor', 0.5, 10, 0.5, 2, 'kΩ', 1), sl('Vcc', 'Supply', 3, 20, 1, 12, 'V')],
      steps: ['Choose the supply and Rc.', 'Raise the base current.', 'Watch Vce fall, and Ic reach its limit.', 'Press Record. Find the base current that just saturates it.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var o = am(p), j = 1 + jit(++S.n) * 0.003; api.row({ Ib: p.Ib, beta: p.beta, Rc: p.Rc, Vcc: p.Vcc }, { Ic: o.Ic * j, Vce: o.Vce * j, st: o.st }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var o = am(p); wire(g, [[100, 40], [330, 40]]); wire(g, [[330, 40], [330, 80]]); res(g, 330, 80, 0, ''); g.fillStyle = '#d9b97a'; g.fillRect(322, 80, 16, 64); B.label(g, 'Rc ' + p.Rc + ' kΩ', 346, 118, '#222', 11); wire(g, [[330, 144], [330, 170]]); g.fillStyle = '#111'; g.beginPath(); g.arc(330, 215, 38, 0, 7); g.fill(); wire(g, [[330, 250], [330, 295], [100, 295]]); wire(g, [[250, 215], [200, 215], [200, 245]]);
        g.fillStyle = o.st ? '#2d8a4e' : '#d6361e'; g.beginPath(); g.arc(540, 270, 14, 0, 7); g.fill(); B.label(g, o.st ? 'ACTIVE' : 'SATURATED', 500, 305, '#222', 12);
        meter(g, 40, 70, 150, 'Supply', p.Vcc.toFixed(0), 'V'); meter(g, 440, 40, 180, 'DMM: Vce', o.Vce.toFixed(2), 'V'); meter(g, 440, 120, 180, 'mA: Ic', o.Ic.toFixed(3), 'mA'); meter(g, 440, 200, 180, 'µA: Ib', p.Ib.toFixed(0), 'µA');
      }
    });
    function am(p) { var Ic = p.beta * p.Ib / 1000, V = p.Vcc - Ic * p.Rc; if (V < 0.2) return { Ic: (p.Vcc - 0.2) / p.Rc, Vce: 0.2, st: 0 }; return { Ic: Ic, Vce: V, st: 1 }; }
  };

  V.oa1 = function () {
    Atlas.bench({
      module: 'oa1', W: 640, H: 340,
      intro: 'An op-amp with feedback. Set Rf and Rin, turn the input voltage knob, and read the output. Switch between the inverting and non-inverting wirings. The output clips at ±12 V.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [{ k: 'cfg', label: 'Wiring', type: 'select', def: 'inv', opts: [['inv', 'Inverting amplifier'], ['non', 'Non-inverting amplifier']] }, sl('Rf', 'Feedback resistor Rf', 1, 1000, 1, 100, 'kΩ'), sl('Rin', 'Input resistor Rin', 1, 100, 1, 10, 'kΩ'), sl('Vin', 'Input voltage', -2, 2, 0.1, 0.5, 'V', 1)],
      steps: ['Choose the wiring, Rf and Rin.', 'Turn the input voltage.', 'Read the output voltmeter.', 'Press Record. Raise Vin until the output clips.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var A = -p.Rf / p.Rin, Vo = Math.max(-12, Math.min(12, (p.cfg === 'inv' ? A : 1 + p.Rf / p.Rin) * p.Vin)), j = 1 + jit(++S.n) * 0.003; api.row({ Rf: p.Rf, Rin: p.Rin, Vin: p.Vin }, { Av: A, Vo: Vo * j, Ak: 1 + p.Rf / p.Rin }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var inv = p.cfg === 'inv', A = inv ? -p.Rf / p.Rin : 1 + p.Rf / p.Rin, Vo = Math.max(-12, Math.min(12, A * p.Vin)), clip = Math.abs(A * p.Vin) > 12;
        g.fillStyle = '#e8e4d8'; g.beginPath(); g.moveTo(260, 80); g.lineTo(260, 240); g.lineTo(400, 160); g.closePath(); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 2; g.stroke(); B.label(g, inv ? '−' : '+', 266, 112, '#222', 16); B.label(g, inv ? '+' : '−', 266, 212, '#222', 16);
        res(g, 120, 120, 70, 'Rin ' + p.Rin + ' kΩ'); wire(g, [[60, 120], [120, 120]]); wire(g, [[190, 120], [260, 120]]); wire(g, [[230, 120], [230, 40], [330, 40]]); res(g, 330, 40, 70, 'Rf ' + p.Rf + ' kΩ'); wire(g, [[400, 40], [440, 40], [440, 160]]); wire(g, [[400, 160], [520, 160]]); wire(g, [[230, 200], [260, 200]]);
        meter(g, 30, 190, 150, 'Vin', p.Vin.toFixed(1), 'V'); meter(g, 460, 190, 160, 'DMM: Vout', Vo.toFixed(2), 'V'); B.label(g, (inv ? 'Inverting' : 'Non-inverting') + ': gain ' + A.toFixed(1), 200, 300, '#222', 13); if (clip) B.label(g, 'Output clipping at the supply (±12 V)', 200, 320, '#d6361e', 13);
      }
    });
  };

  V.rc1 = function () {
    Atlas.bench({
      module: 'rc1', W: 640, H: 400,
      intro: 'A transformer feeds a rectifier with a smoothing capacitor and a load. An oscilloscope shows the output. Change the capacitor, the load and half or full wave, and read the ripple from the scope trace.',
      buttons: [{ id: 'rec', label: 'Record the ripple', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('Vp', 'Peak voltage', 3, 30, 1, 12, 'V'), sl('C', 'Smoothing capacitor', 100, 10000, 100, 1000, 'µF'), sl('R', 'Load resistance', 10, 1000, 10, 100, 'Ω'), { k: 'fw', label: 'Rectifier', type: 'select', def: '1', opts: [['1', 'Full wave bridge'], ['0', 'Half wave']] }],
      steps: ['Choose the supply, capacitor and load.', 'Look at the scope trace.', 'Change C and R and watch the ripple.', 'Press Record. Plot ripple against 1/C.'],
      init: function (S) { S.n = 0; S.ph = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var Vr = rp(p), j = 1 + jit(++S.n) * 0.01; api.row({ Vp: p.Vp, C: p.C, R: p.R, fw: +p.fw }, { Vr: Vr * j, Vdc: p.Vp - 0.7 - Vr / 2 }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var f = 50 * (+p.fw ? 2 : 1), Vr = rp(p), Vpk = p.Vp - 0.7, T = 1 / f;
        function tr(x) { var t = x * 0.06, ph = (t % T) / T, up = Math.abs(Math.sin(Math.PI * (+p.fw ? t / T : t / T / 2))); return ph; }
        scope(g, 40, 40, 400, 240, function (x) { var t = x * 0.06, n = Math.floor(t / T), tt = t - n * T, pk = Vpk, droop = Math.min(Vr, Vpk) * (tt / T); var v = pk - droop; if (+p.fw === 0 && n % 2) v = pk - Math.min(Vr, Vpk) * (1 + tt / T) * 0.5; return Math.max(0, v); }, p.Vp / 4, { t: 'SCOPE: output voltage (' + (p.Vp / 4).toFixed(1) + ' V per division, 12 ms across)', zero: 0 });
        B.label(g, (+p.fw ? 'Full wave bridge' : 'Half wave') + ', ' + p.C + ' µF, load ' + p.R + ' Ω', 40, 330, '#222', 13);
        meter(g, 470, 40, 150, 'Ripple p-p', Vr.toFixed(3), 'V'); meter(g, 470, 120, 150, 'DC average', (p.Vp - 0.7 - Vr / 2).toFixed(2), 'V'); B.label(g, 'Ripple = Vp / (f R C)', 470, 215, '#222', 12);
      }
    });
    function rp(p) { var f = 50 * (+p.fw ? 2 : 1); return Math.min(p.Vp / (f * p.R * p.C * 1e-6), p.Vp); }
  };

  V.dio1 = function () {
    Atlas.bench({
      module: 'dio1', W: 640, H: 340,
      intro: 'An LED with a series resistor on a battery supply. The LED glows brighter as the current rises. Read the current on the milliammeter and decide on a safe resistor.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('Vs', 'Supply voltage', 3, 12, 0.5, 9, 'V', 1), sl('R', 'Series resistor', 50, 2000, 10, 330, 'Ω'), { k: 'Vf', label: 'LED colour (forward voltage)', type: 'select', def: '2', opts: [['1.6', 'Red (1.6 V)'], ['2', 'Yellow (2.0 V)'], ['2.2', 'Green (2.2 V)'], ['3.2', 'Blue (3.2 V)']] }],
      steps: ['Choose the supply, resistor and LED.', 'Read the current and look at the glow.', 'Lower R until the LED is too bright.', 'Press Record. A typical LED takes 20 mA at most.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var I = Math.max(0, (p.Vs - +p.Vf) / p.R), j = 1 + jit(++S.n) * 0.003; api.row({ Vs: p.Vs, R: +p.R, Vf: +p.Vf }, { I: I * 1000 * j, PR: I * I * p.R * 1000, PL: I * p.Vf * 1000 }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var vf = +p.Vf, I = Math.max(0, (p.Vs - vf) / p.R), col = vf < 1.8 ? [255, 40, 40] : vf < 2.1 ? [255, 210, 40] : vf < 2.8 ? [60, 230, 90] : [90, 140, 255], br = Math.min(1, I / 0.02);
        wire(g, [[80, 80], [160, 80]]); res(g, 160, 80, 80, 'R ' + p.R + ' Ω'); wire(g, [[240, 80], [380, 80], [380, 130]]); wire(g, [[380, 210], [380, 280], [80, 280], [80, 160]]); g.fillStyle = '#2a2f36'; g.fillRect(60, 160, 40, 80); g.fillStyle = '#c33'; g.fillRect(60, 160, 40, 8); B.label(g, p.Vs.toFixed(1) + ' V', 62, 205, '#fff', 12);
        var gl = g.createRadialGradient(380, 170, 5, 380, 170, 20 + 60 * br); gl.addColorStop(0, 'rgba(' + col.join(',') + ',' + (0.2 + 0.8 * br) + ')'); gl.addColorStop(1, 'rgba(' + col.join(',') + ',0)'); g.fillStyle = gl; g.fillRect(300, 90, 160, 160);
        g.fillStyle = 'rgba(' + col.join(',') + ',' + (0.35 + 0.65 * br) + ')'; g.beginPath(); g.arc(380, 160, 22, Math.PI, 0); g.fillRect(358, 160, 44, 30); g.fill(); g.fillStyle = '#999'; g.fillRect(372, 190, 3, 20); g.fillRect(386, 190, 3, 20);
        meter(g, 470, 40, 150, 'mA: LED current', (I * 1000).toFixed(2), 'mA'); meter(g, 470, 120, 150, 'DMM: across LED', Math.min(vf, p.Vs).toFixed(2), 'V'); B.label(g, I > 0.03 ? 'Too much current: the LED may burn out!' : I === 0 ? 'Supply too low to light this LED' : 'Safe', 40, 320, I > 0.03 ? '#d6361e' : '#222', 13);
      }
    });
  };

  V.mg1 = function () {
    Atlas.bench({
      module: 'mg1', W: 640, H: 400,
      intro: 'A coil spins between the poles of a magnet. Slip rings carry the EMF to an oscilloscope. Set the field, the turns, the area and the speed, then read the peak voltage and the frequency from the trace.',
      buttons: [{ id: 'rec', label: 'Record the readings', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('B', 'Magnetic field', 0.1, 2, 0.1, 0.5, 'T', 1), sl('N', 'Turns', 10, 500, 10, 100, ''), sl('A', 'Coil area', 10, 200, 10, 50, 'cm²'), sl('rpm', 'Speed of rotation', 60, 3000, 60, 600, 'rpm')],
      steps: ['Choose the field, turns and area.', 'Set the speed.', 'Read the peak and the period from the scope.', 'Press Record. Double the speed: the EMF and the frequency double.'],
      init: function (S) { S.n = 0; S.th = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var w = p.rpm * 2 * Math.PI / 60, E = p.N * p.B * p.A * 1e-4 * w, j = 1 + jit(++S.n) * 0.005; api.row({ B: p.B, N: p.N, A: p.A, rpm: p.rpm }, { Em: E * j, f: p.rpm / 60 * j, Erms: E / Math.SQRT2 * j }); api.done(1); api.done(3); } },
      tick: function (S, dt, p) { S.th += dt * Math.min(p.rpm / 60 * 2 * Math.PI, 12); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var w = p.rpm * 2 * Math.PI / 60, E = p.N * p.B * p.A * 1e-4 * w, f = p.rpm / 60;
        g.fillStyle = '#c0392b'; g.fillRect(40, 80, 50, 150); g.fillStyle = '#2f6bb0'; g.fillRect(250, 80, 50, 150); B.label(g, 'N', 60, 160, '#fff', 20); B.label(g, 'S', 268, 160, '#fff', 20);
        var cx = 170, cy = 155, wd = 70 * Math.abs(Math.cos(S.th)) + 4; g.strokeStyle = '#d9a04a'; g.lineWidth = 5; g.strokeRect(cx - wd / 2, cy - 55, wd, 110); g.lineWidth = 2; g.strokeStyle = '#555'; g.beginPath(); g.moveTo(cx, 80); g.lineTo(cx, 40); g.moveTo(cx, 230); g.lineTo(cx, 260); g.stroke();
        var vdiv = Math.max(E / 3, 0.01), per = 1 / f;
        scope(g, 340, 40, 280, 200, function (x) { var t = x * 3 * per * 0 + x * per * 2; return 3 + 2.7 * Math.sin(2 * Math.PI * x * 2) * 1; }, 1, { t: 'SCOPE: ' + vdiv.toFixed(2) + ' V per division, ' + (per * 1000 / 4 * 2).toFixed(1) + ' ms per division', zero: 0 });
        meter(g, 340, 280, 130, 'Peak EMF', E.toFixed(2), 'V'); meter(g, 490, 280, 130, 'Frequency', f.toFixed(1), 'Hz'); B.label(g, 'EMF = N B A ω = ' + E.toFixed(2) + ' V', 40, 320, '#222', 13);
      }
    });
  };
  Atlas.benchElec = function (k) { V[k](); };
})();
