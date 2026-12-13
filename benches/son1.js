/* Live bench: sonometer with a tuning fork and a paper rider */
(function () {
  var B = Atlas.bench, MU = 0.001;
  function fw(L, load) { return Math.sqrt(load * 9.8 / MU) / (2 * L / 100); }
  Atlas.bench({
    module: 'son1', W: 640, H: 440,
    intro: 'A stretched wire on a hollow box. Strike a tuning fork and set its foot on the box. Slide the movable bridge until the wire resonates with the fork: the paper rider on the wire is then thrown off.',
    buttons: [{ id: 'fork', label: 'Strike the fork and place it on the box', primary: true }, { id: 'dn', label: '− 1 mm' }, { id: 'up', label: '+ 1 mm' }, { id: 'rec', label: 'Record this length' }, { id: 'rst', label: 'Reset' }],
    controls: [{ k: 'f', label: 'Tuning fork', type: 'select', def: '288', opts: [['256', '256 Hz'], ['288', '288 Hz'], ['320', '320 Hz'], ['341', '341 Hz']] },
      { k: 'load', label: 'Load on the hanger', type: 'select', def: '2', opts: [['1', '1 kg (T = 9.8 N)'], ['2', '2 kg (T = 19.6 N)'], ['3', '3 kg (T = 29.4 N)'], ['4', '4 kg (T = 39.2 N)']] },
      { k: 'L', label: 'Vibrating length of the wire', min: 15, max: 60, step: 0.1, def: 40, fmt: function (v) { return v.toFixed(1) + ' cm'; } }],
    steps: ['Choose a fork and a load.', 'Strike the fork and place it on the box.', 'Slide the bridge until the paper rider falls off, then fine-tune with the 1 mm buttons.', 'Press Record this length. Repeat with other loads or forks.'],
    init: function (S) { S.on = false; S.fell = false; S.t = 0; S.n = 0; },
    onControl: function (k, S) { S.fell = false; },
    act: function (id, S, p, api) {
      var s = document.querySelector('[data-k="L"]');
      if (id === 'fork') { S.on = true; S.fell = false; S.t = 0; api.done(1); api.msg('The fork is sounding. Move the bridge.'); }
      if (id === 'dn' || id === 'up') { s.value = Math.max(15, Math.min(60, +s.value + (id === 'up' ? 0.1 : -0.1))); document.querySelector('[data-o="L"]').textContent = (+s.value).toFixed(1) + ' cm'; S.fell = false; }
      if (id === 'rec') { var d = Math.abs(fw(p.L, +p.load) - +p.f) / +p.f; if (!S.on || d > 0.012) { api.msg('The rider has not been thrown off, so the wire is not in resonance. Adjust the bridge.'); return; } api.row({ L: Math.round(p.L * 10) / 10, Tn: +p.load * 9.8, mu: 1 }, { f: +p.f, f2: p.f * p.f }); S.n++; api.done(2); api.done(3); api.msg('Recorded: L = ' + p.L.toFixed(1) + ' cm gives f = (1 / 2L) √(T/μ) = ' + fw(p.L, +p.load).toFixed(0) + ' Hz, close to the fork’s ' + p.f + ' Hz.'); }
    },
    tick: function (S, dt, p) { S.t += dt; var d = Math.abs(fw(p.L, +p.load) - +p.f) / +p.f; S.res = S.on && d < 0.008; if (S.res && S.t > 0.4) S.fell = true; S.amp = S.on ? 1 / (1 + Math.pow(d / 0.012, 2)) : 0; },
    draw: function (g, S, p, W, H) {
      B.table(g, W, H); var L = p.L, x0 = 100, sc = 7.4, y = 220;
      /* box */
      var wd = g.createLinearGradient(0, 160, 0, 290); wd.addColorStop(0, '#b27f4c'); wd.addColorStop(1, '#8a5c30'); g.fillStyle = wd; g.fillRect(70, 170, 520, 100); g.strokeStyle = '#4a2f14'; g.lineWidth = 2; g.strokeRect(70, 170, 520, 100);
      g.fillStyle = '#4a2f14'; g.beginPath(); g.ellipse(330, 240, 26, 12, 0, 0, 7); g.fill();
      /* metre scale along the box */
      g.fillStyle = '#efe6c8'; g.fillRect(70, 150, 520, 18); g.fillStyle = '#222'; for (var c = 0; c <= 70; c++) { var xx = x0 + c * sc; g.fillRect(xx, 168 - (c % 10 === 0 ? 12 : c % 5 === 0 ? 8 : 5), 1, c % 10 === 0 ? 12 : c % 5 === 0 ? 8 : 5); if (c % 10 === 0) B.label(g, String(c), xx - 6, 148, '#222', 10); }
      /* bridges and wire */
      var bx1 = x0, bx2 = x0 + L * sc; g.fillStyle = '#222'; g.fillRect(bx1 - 4, 190, 8, 24); g.fillStyle = '#e8c13a'; g.fillRect(bx2 - 4, 190, 8, 24); B.label(g, 'fixed bridge', bx1 - 28, 236, '#fff', 10); B.label(g, 'movable bridge', bx2 - 36, 236, '#fff', 10);
      var amp = S.on ? (S.res ? 5 : 1.2) * S.amp : 0; g.strokeStyle = '#d8dce0'; g.lineWidth = 1.6; g.beginPath(); for (var i = 0; i <= 60; i++) { var x = bx1 + (bx2 - bx1) * i / 60; var yy = 202 + Math.sin(Math.PI * i / 60) * Math.sin(Date.now() / 25) * amp; if (i) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke();
      g.beginPath(); g.moveTo(bx2, 202); g.lineTo(540, 202); g.lineTo(560, 202); g.stroke(); g.beginPath(); g.moveTo(bx1, 202); g.lineTo(80, 202); g.stroke();
      /* paper rider */
      if (S.on) { var rx = (bx1 + bx2) / 2, ry = S.fell ? 202 - Math.min(70, (S.t - 0.4) * 80) + Math.max(0, (S.t - 1.0)) * 140 : 196; if (!(S.fell && ry > 330)) { g.fillStyle = '#e03b3b'; g.beginPath(); g.moveTo(rx - 7, ry - 8); g.lineTo(rx, ry); g.lineTo(rx + 7, ry - 8); g.closePath(); g.fill(); } if (S.fell) B.label(g, 'The rider is thrown off!', rx - 60, 120, '#d6361e', 14); }
      /* pulley and load */
      g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(560, 202); g.lineTo(590, 202); g.stroke(); g.fillStyle = '#6a6f78'; g.beginPath(); g.arc(596, 207, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(607, 207); g.lineTo(607, 300); g.stroke();
      var n = +p.load; g.fillStyle = '#7a7f87'; g.fillRect(591, 300, 32, 6); for (var j = 0; j < n; j++) { g.fillStyle = j % 2 ? '#b9a14a' : '#c6ad55'; g.fillRect(588, 306 + j * 14, 38, 12); g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeRect(588, 306 + j * 14, 38, 12); } B.label(g, n + ' kg', 560, 322, '#222', 11);
      /* fork */
      if (S.on) { var sh = Math.sin(Date.now() / 20) * 2; g.strokeStyle = '#b9bec4'; g.lineWidth = 5; g.beginPath(); g.moveTo(330, 170); g.lineTo(330, 120); g.stroke(); g.beginPath(); g.moveTo(322 - sh, 60); g.lineTo(322, 100); g.lineTo(338, 100); g.lineTo(338 + sh, 60); g.stroke(); }
      B.label(g, 'L = ' + (Math.round(L * 10) / 10) + ' cm   fork ' + p.f + ' Hz   wire 1 g/m', 40, H - 56, '#222', 13);
    }
  });
})();
