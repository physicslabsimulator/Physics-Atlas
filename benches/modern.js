/* Live modern-physics benches: photocell (pe1), Geiger counter (rad1), Compton spectrometer (cmp1), furnace spectrometer (bbr1), quantum box (box1) */
(function () {
  var B = Atlas.bench;
  function jit(n) { return Math.sin(n * 12.9898 + 9.1); }
  function gauss() { var u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * Math.random()); }
  function sl(k, label, min, max, step, def, unit, d) { return { k: k, label: label, min: min, max: max, step: step, def: def, fmt: function (v) { return v.toFixed(d || 0) + ' ' + unit; } }; }
  function meter(g, x, y, w, name, val, unit) { g.fillStyle = '#2a2f36'; g.fillRect(x, y, w, 62); g.strokeStyle = '#111'; g.strokeRect(x, y, w, 62); B.lcd(g, x + 8, y + 18, w - 16, 36, val, 18); g.fillStyle = '#e2e6ec'; g.font = '10px sans-serif'; g.fillText(name + ' (' + unit + ')', x + 8, y + 13); }
  function rgb(nm) { var r = 0, g = 0, b = 0; if (nm < 380) return [150, 90, 220]; if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else if (nm <= 780) r = 1; else return [170, 40, 40]; return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]; }
  var h = 6.62607015e-34, e = 1.602176634e-19, V = {};

  V.pe1 = function () {
    var METALS = [['2.1', 'Caesium (2.1 eV)'], ['2.3', 'Potassium (2.3 eV)'], ['2.7', 'Sodium (2.7 eV)'], ['2.9', 'Calcium (2.9 eV)'], ['4.3', 'Zinc (4.3 eV)'], ['4.7', 'Copper (4.7 eV)'], ['5.3', 'Platinum (5.3 eV)']];
    Atlas.bench({
      module: 'pe1', W: 640, H: 360,
      intro: 'Light of a chosen frequency falls on a photocell. A retarding voltage opposes the electrons. Raise it until the microammeter reads zero: that voltage is the stopping potential. Try the coarse analogue voltmeter and the precise digital one.',
      buttons: [{ id: 'rec', label: 'Record stopping potential', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('f', 'Frequency of the light', 3, 15, 0.5, 8, '×10¹⁴ Hz', 1), { k: 'W', label: 'Cathode metal', type: 'select', def: '2.3', opts: METALS }, sl('Vr', 'Retarding voltage', 0, 8, 0.01, 0, 'V', 2), { k: 'ins', label: 'Voltmeter', type: 'select', def: 'dig', opts: [['dig', 'Digital (0.001 V)'], ['ana', 'Analogue (0.05 V)']] }],
      steps: ['Choose the frequency and the metal.', 'Check the microammeter shows a current.', 'Raise the retarding voltage until the current just reaches zero.', 'Press Record. Repeat at several frequencies; plot V₀ against f.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var K = Math.max(0, h * p.f * 1e14 / e - p.W); if (K <= 0) { api.msg('No photoelectrons at this frequency: it is below the threshold. Raise the frequency.'); return; } if (cur(p) > 0.02) { api.msg('Current still flows. Raise the retarding voltage until it reads zero.'); return; } var lc = p.ins === 'ana' ? 0.05 : 0.001, v = Math.round(p.Vr / lc) * lc; api.row({ f: p.f, W: +p.W }, { V0: v, K: v }); api.done(2); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var nu = p.f * 1e14, nm = 3e8 / nu * 1e9, col = rgb(nm), K = Math.max(0, h * nu / e - p.W), I = cur(p);
        g.fillStyle = 'rgba(180,200,230,.5)'; g.beginPath(); g.ellipse(300, 170, 110, 70, 0, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#b0b6bf'; g.fillRect(205, 120, 16, 100); g.fillStyle = '#d6dbe3'; g.fillRect(380, 140, 6, 60); B.label(g, 'cathode', 190, 235, '#222', 11); B.label(g, 'collector', 372, 215, '#222', 11);
        g.fillStyle = '#2a2f36'; g.fillRect(40, 60, 70, 50); g.fillStyle = 'rgb(' + col.join(',') + ')'; g.fillRect(110, 80, 12, 10); B.label(g, 'lamp + filter', 36, 130, '#222', 11); if (K > 0 || nm < 800) { g.strokeStyle = 'rgba(' + col.join(',') + ',.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(122, 85); g.lineTo(212, 150); g.stroke(); }
        if (K > 0) { for (var i = 0; i < 6; i++) { var t = ((S.n * 0 + performance.now() / 1000 * (1 + i * 0.1) + i / 6) % 1), x = 221 + t * 160 * Math.max(0.15, 1 - p.Vr / (K + 0.001)), y = 150 + 20 * Math.sin(i * 2.1); if (I > 0.02 || t < 0.3) { g.fillStyle = '#2f6bb0'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } } }
        B.label(g, 'light: ' + nm.toFixed(0) + ' nm   (' + p.f.toFixed(1) + ' × 10¹⁴ Hz)', 140, 40, '#222', 13);
        meter(g, 440, 40, 180, 'µA: PHOTOCURRENT', (I * 10).toFixed(2), 'µA'); var lc = p.ins === 'ana' ? 0.05 : 0.001, v = Math.round(p.Vr / lc) * lc; meter(g, 440, 120, 180, p.ins === 'ana' ? 'ANALOGUE V' : 'DIGITAL V', v.toFixed(p.ins === 'ana' ? 2 : 3), 'V'); B.label(g, K > 0 ? 'Electrons are emitted' : 'No emission: below threshold', 440, 220, '#222', 12);
      }
    });
    function cur(p) { var K = Math.max(0, h * p.f * 1e14 / e - p.W); if (K <= 0) return 0; return Math.max(0, 1 - p.Vr / K); }
  };

  V.rad1 = function () {
    Atlas.bench({
      module: 'rad1', W: 640, H: 360,
      intro: 'A Geiger counter clicks as a radioactive sample decays. Time runs 30 times faster than real time. Read the counts in each 10-second window to get the activity, and so the number of nuclei left.',
      buttons: [{ id: 'go', label: 'Start the sample', primary: true }, { id: 'rec', label: 'Record this reading' }, { id: 'rst', label: 'Reset' }],
      controls: [sl('N0', 'Starting nuclei', 1000, 100000, 1000, 10000, ''), sl('T', 'Half-life of the sample', 20, 300, 10, 100, 's')],
      steps: ['Choose the sample (start count and half-life).', 'Press Start the sample.', 'Read the count rate as time passes.', 'Press Record at different times. Plot ln N against t.'],
      init: function (S) { S.t = 0; S.run = false; S.cnt = 0; S.win = 0; S.rate = 0; S.n = 0; S.clicks = []; },
      onControl: function (k, S) { S.t = 0; S.run = false; S.cnt = 0; S.win = 0; S.rate = 0; },
      act: function (id, S, p, api) { if (id === 'go') { S.run = !S.run; api.btn('go', S.run ? 'Pause' : 'Start the sample'); api.done(1); } if (id === 'rec') { if (S.t <= 0) { api.msg('Start the sample first.'); return; } var lam = Math.LN2 / p.T, N = p.N0 * Math.exp(-lam * S.t), A = lam * N, c = A * 10, Nm = N * (1 + gauss() / Math.sqrt(Math.max(1, c))); api.row({ t: Math.round(S.t / 30) * 30, N0: p.N0, T: p.T }, { N: Nm, lnN: Math.log(Nm), A: A * (1 + gauss() / Math.sqrt(Math.max(1, c))) }); api.done(2); api.done(3); } },
      tick: function (S, dt, p) { if (S.run) { S.t += dt * 30; var lam = Math.LN2 / p.T, A = lam * p.N0 * Math.exp(-lam * S.t); var n = A * dt * 30; S.win += dt; var k = Math.floor(n + Math.random()); for (var i = 0; i < Math.min(k, 3); i++) S.clicks.push(performance.now()); S.cnt += k; if (S.win >= 0.33) { S.rate = S.cnt; S.cnt = 0; S.win = 0; } S.clicks = S.clicks.filter(function (c) { return performance.now() - c < 200; }); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var lam = Math.LN2 / p.T, N = p.N0 * Math.exp(-lam * S.t);
        g.fillStyle = '#2a2f36'; g.fillRect(380, 40, 230, 130); g.strokeStyle = '#111'; g.strokeRect(380, 40, 230, 130); B.lcd(g, 392, 56, 206, 50, S.rate.toFixed(0), 24); B.label(g, 'COUNTS IN THE LAST 10 s OF SAMPLE TIME', 388, 125, '#e2e6ec', 9); B.label(g, 'Activity ≈ counts / 10 s', 388, 150, '#e2e6ec', 11);
        g.fillStyle = '#333'; g.fillRect(60, 220, 80, 70); g.fillStyle = '#e8c13a'; g.beginPath(); g.moveTo(88, 230); g.lineTo(112, 230); g.lineTo(100, 252); g.closePath(); g.fill(); B.label(g, 'sample', 70, 310, '#222', 11); B.label(g, 'time ' + S.t.toFixed(0) + ' s', 60, 200, '#222', 14);
        var cnt = 90; for (var i = 0; i < cnt; i++) { var a = (i * 2.4) % 6.283, r = 6 + (i % 9) * 3.2, alive = i / cnt < N / p.N0; g.fillStyle = alive ? 'rgba(214,54,30,.9)' : 'rgba(150,150,150,.2)'; g.beginPath(); g.arc(100 + r * Math.cos(a) * 0.25 * 4 - 0, 120 + r * Math.sin(a) * 2.5 - 0, 2.5, 0, 7); g.fill(); }
        g.strokeStyle = '#777'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 250); g.lineTo(300, 250); g.stroke(); g.fillStyle = '#4a9d5c'; g.fillRect(300, 230, 60, 40); B.label(g, 'GM tube', 300, 290, '#222', 11);
        g.fillStyle = S.clicks.length ? '#e8c13a' : '#555'; g.beginPath(); g.arc(560, 230, 18, 0, 7); g.fill(); B.label(g, 'click', 545, 270, '#222', 11); B.label(g, 'Nuclei left (hidden): about ' + Math.round(N / 100) * 100, 380, 320, '#222', 12);
      }
    });
  };

  V.cmp1 = function () {
    Atlas.bench({
      module: 'cmp1', W: 640, H: 360,
      intro: 'X-rays of a known wavelength hit a graphite block. A detector on an arm swings to the angle you choose and a crystal spectrometer measures the scattered wavelength. Compare it with the incident one.',
      buttons: [{ id: 'rec', label: 'Record the scattered wavelength', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('lam', 'Incident X-ray wavelength', 1, 100, 1, 20, 'pm'), sl('th', 'Detector angle', 0, 180, 5, 90, '°')],
      steps: ['Choose the X-ray wavelength.', 'Swing the detector arm.', 'Read the scattered wavelength.', 'Press Record. The shift depends on the angle only.'],
      init: function (S) { S.n = 0; },
      act: function (id, S, p, api) { if (id === 'rec') { var dl = 2.4263 * (1 - Math.cos(p.th * Math.PI / 180)), n = jit(++S.n) * 0.02, l2 = p.lam + dl + n; api.row({ lam: p.lam, th: p.th }, { dl: dl + n, l2: l2, E2: 1239.84 / l2 }); api.done(1); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var th = p.th * Math.PI / 180, cx = 260, cy = 190, dl = 2.4263 * (1 - Math.cos(th));
        g.fillStyle = '#2a2f36'; g.fillRect(30, 160, 80, 60); B.label(g, 'X-ray tube', 32, 240, '#222', 11); g.strokeStyle = '#8a4fd6'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 190); g.lineTo(cx - 20, cy); g.stroke(); g.fillStyle = '#222'; g.fillRect(cx - 20, cy - 24, 40, 48); B.label(g, 'graphite', cx - 22, cy + 42, '#222', 11);
        var dx = cx + 110 * Math.cos(-th), dy = cy + 110 * Math.sin(-th); g.strokeStyle = '#888'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(dx, dy); g.stroke(); g.save(); g.translate(dx, dy); g.rotate(-th); g.fillStyle = '#2f6bb0'; g.fillRect(0, -16, 40, 32); g.restore(); g.strokeStyle = 'rgba(138,79,214,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(dx, dy); g.stroke(); B.label(g, 'angle ' + p.th + '°', cx + 30, cy - 40, '#222', 12);
        meter(g, 450, 40, 170, 'Incident λ', p.lam.toFixed(2), 'pm'); meter(g, 450, 120, 170, 'Scattered λ (spectrometer)', (p.lam + dl).toFixed(2), 'pm'); B.label(g, 'detector arm swings from 0° to 180°', 40, 330, '#222', 12);
      }
    });
  };

  V.bbr1 = function () {
    Atlas.bench({
      module: 'bbr1', W: 640, H: 400,
      intro: 'A furnace is heated to a set temperature and a spectrometer plots the light it gives out. Tap the top of the curve to mark the peak wavelength. Record to compare with Wien\'s law and the Stefan–Boltzmann power.',
      buttons: [{ id: 'rec', label: 'Record the peak', primary: true }, { id: 'rst', label: 'Reset' }],
      controls: [sl('T', 'Furnace temperature', 300, 10000, 100, 5800, 'K')],
      steps: ['Choose a temperature.', 'Look at the spectrum and its colour.', 'Tap the top of the curve.', 'Press Record. Plot peak wavelength against 1 / T.'],
      init: function (S) { S.mark = null; S.n = 0; },
      onControl: function (k, S) { S.mark = null; },
      tap: function (x, y, S, p, api) { if (x >= 60 && x <= 600) { S.mark = (x - 60) / 540 * 3000 + 100; api.msg('Marked ' + S.mark.toFixed(0) + ' nm. Press Record.'); api.done(2); } },
      act: function (id, S, p, api) { if (id === 'rec') { if (S.mark == null) { api.msg('Tap the top of the curve first.'); return; } var lm = S.mark; api.row({ T: p.T }, { lm: lm, fm: 3e8 / (lm * 1e-9) / 1e14, P: 5.670374e-8 * Math.pow(p.T, 4) / 1e6 }); api.done(3); } },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var T = p.T; function Bv(l) { var x = l * 1e-9; return 1 / (Math.pow(x, 5) * (Math.exp(1.4388e-2 / (x * T)) - 1)); } var lmax = 2.897771955e-3 / T * 1e9, mx = Bv(lmax);
        g.fillStyle = '#0b1a12'; g.fillRect(60, 40, 540, 260); g.strokeStyle = 'rgba(80,220,130,.25)'; for (var i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(60 + i * 90, 40); g.lineTo(60 + i * 90, 300); g.stroke(); B.label(g, String(100 + i * 500), 50 + i * 90, 316, '#222', 10); }
        g.strokeStyle = '#4dd88c'; g.lineWidth = 2; g.beginPath(); for (var x = 0; x <= 540; x += 2) { var l = 100 + x / 540 * 3000, y = 300 - Bv(l) / mx * 230; if (x) g.lineTo(60 + x, y); else g.moveTo(60, y); } g.stroke(); B.label(g, 'wavelength (nm); the visible band is 380-780 nm', 160, 336, '#222', 11);
        var vx = 60 + (380 - 100) / 3000 * 540, vw = 400 / 3000 * 540; var gr = g.createLinearGradient(vx, 0, vx + vw, 0); [380, 450, 500, 560, 620, 700, 780].forEach(function (nm, k) { var c = rgb(nm); gr.addColorStop(k / 6, 'rgba(' + c.join(',') + ',.3)'); }); g.fillStyle = gr; g.fillRect(vx, 40, vw, 260);
        if (S.mark != null) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(60 + (S.mark - 100) / 3000 * 540, 40); g.lineTo(60 + (S.mark - 100) / 3000 * 540, 300); g.stroke(); }
        var glow = Math.min(1, Math.max(0, (T - 500) / 3000)); g.fillStyle = 'rgb(' + Math.round(80 + 175 * glow) + ',' + Math.round(20 + 200 * Math.pow(glow, 1.5)) + ',' + Math.round(10 + 200 * Math.pow(glow, 3)) + ')'; g.fillRect(480, 340, 110, 40); B.label(g, 'furnace glow', 380, 366, '#222', 11); B.label(g, 'Temperature ' + T + ' K', 60, 30, '#222', 13); B.label(g, 'Tap the curve at its peak', 60, 372, '#222', 12);
      }
    });
  };

  V.box1 = function () {
    Atlas.bench({
      module: 'box1', W: 640, H: 380,
      intro: 'An electron is trapped in a tiny box (a quantum dot). Choose the box width and raise the electron to a level. When it drops one level it gives out a photon: read its wavelength on the spectrometer.',
      buttons: [{ id: 'dn', label: 'Let it drop one level', primary: true }, { id: 'rec', label: 'Record' }, { id: 'rst', label: 'Reset' }],
      controls: [sl('L', 'Width of the box', 0.2, 5, 0.1, 1, 'nm', 1), sl('n', 'Starting level', 1, 6, 1, 3, '')],
      steps: ['Choose the width of the box.', 'Choose the starting level.', 'Press Let it drop one level and read the photon wavelength.', 'Press Record. Narrow the box: the photon becomes bluer.'],
      init: function (S) { S.emit = 0; S.n = 0; },
      onControl: function (k, S) { S.emit = 0; },
      act: function (id, S, p, api) { if (id === 'dn') { if (p.n < 2) { api.msg('Level 1 is the ground state: it cannot drop further. Raise the level.'); return; } S.emit = 1; api.done(2); } if (id === 'rec') { var Ln = p.L * 1e-9, c = h * h / (8 * 9.109e-31 * Ln * Ln) / e, E = p.n * p.n * c; if (p.n < 2) { api.row({ L: p.L, n: p.n }, { E: E, lam: NaN }); return; } if (!S.emit) { api.msg('Let it drop one level first.'); return; } api.row({ L: p.L, n: p.n }, { E: E, lam: 1239.84 / ((p.n * p.n - (p.n - 1) * (p.n - 1)) * c) * (1 + jit(++S.n) * 0.003) }); api.done(3); } },
      tick: function (S, dt) { if (S.emit > 0) S.emit = Math.min(S.emit + dt * 0.3, 3); },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H); var Ln = p.L * 1e-9, c = h * h / (8 * 9.109e-31 * Ln * Ln) / e, wd = 60 + p.L * 36;
        g.fillStyle = '#10151f'; g.fillRect(40, 30, 340, 300); var base = 310, Emax = 36 * c, sc = 240 / Emax; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 40); g.lineTo(60, base); g.lineTo(60 + 40, base); g.stroke();
        for (var n = 1; n <= 6; n++) { var y = base - n * n * c * sc * 1; if (y < 40) continue; g.strokeStyle = n === p.n ? '#e8c13a' : 'rgba(200,210,230,.5)'; g.lineWidth = n === p.n ? 3 : 1.5; g.beginPath(); g.moveTo(60, y); g.lineTo(60 + wd, y); g.stroke(); B.label(g, 'n=' + n, 66 + wd, y + 4, '#cfd6e2', 11); }
        B.label(g, 'box width ' + p.L.toFixed(1) + ' nm; ground level ' + c.toFixed(3) + ' eV', 60, 350, '#222', 12);
        var photon = p.n >= 2 ? 1239.84 / ((p.n * p.n - (p.n - 1) * (p.n - 1)) * c) : 0, col = photon ? rgb(photon) : [90, 90, 90];
        if (S.emit > 0 && p.n >= 2) { var px = 60 + wd + 40 + S.emit * 60; g.strokeStyle = 'rgb(' + col.join(',') + ')'; g.lineWidth = 4; g.beginPath(); for (var i = 0; i < 40; i++) { var xx = px + i * 2, yy = 80 + 10 * Math.sin(i * 0.7); if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
        meter(g, 410, 40, 210, 'SPECTROMETER (photon n→n−1)', S.emit > 0 && p.n >= 2 ? photon.toFixed(1) : '---', 'nm'); g.fillStyle = S.emit > 0 && p.n >= 2 ? 'rgb(' + col.join(',') + ')' : '#444'; g.fillRect(410, 120, 210, 24); B.label(g, photon && photon > 780 ? 'infrared (invisible)' : photon && photon < 380 ? 'ultraviolet (invisible)' : 'visible light', 410, 162, '#222', 12);
      }
    });
  };
  Atlas.benchModern = function (k) { V[k](); };
})();
