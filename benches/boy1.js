/* Live bench: Boyle's law with a syringe and a pressure gauge */
(function () {
  var B = Atlas.bench, N = 0.004, TK = 300.15, R = 8.314;
  function press(V) { return N * R * TK / (V * 1e-6) / 1000; }
  Atlas.bench({
    module: 'boy1', W: 640, H: 420,
    intro: 'A syringe traps air. Push or pull the plunger to change the volume and read the pressure on the gauge. The temperature stays the same.',
    buttons: [{ id: 'push', label: 'Push the plunger in slowly', primary: true }, { id: 'rec', label: 'Record this reading' }, { id: 'rst', label: 'Reset' }],
    controls: [{ k: 'V', label: 'Plunger: volume of trapped air', min: 40, max: 200, step: 5, def: 160, fmt: function (v) { return v + ' cm³'; } },
      { k: 'ins', label: 'Pressure gauge', type: 'select', def: 'ana', opts: [['ana', 'Bourdon dial gauge (read to about 5 kPa)'], ['dig', 'Digital pressure sensor (0.1 kPa)']] }],
    steps: ['Set a volume with the plunger slider.', 'Read the pressure on the gauge.', 'Press Record this reading.', 'Take at least six different volumes, then open the Lab to plot P against 1/V.'],
    init: function (S, p) { S.V = p.V; S.auto = false; S.n = 0; },
    onControl: function (k, S, p) { if (k === 'V') { S.V = p.V; S.auto = false; } },
    act: function (id, S, p, api) {
      if (id === 'push') { S.auto = !S.auto; if (S.auto && S.V <= 45) S.V = 200; api.btn('push', S.auto ? 'Stop' : 'Push the plunger in slowly'); api.done(0); }
      if (id === 'rec') { var P = reading(S.V, p.ins); api.row({ V: Math.round(S.V), n: N, Tc: 27 }, { P: P, PV: P * S.V / 1000, iV: 1 / S.V }); S.n++; api.done(2); if (S.n >= 6) api.done(3); }
    },
    tick: function (S, dt, p, api) { if (S.auto) { S.V = Math.max(40, S.V - 22 * dt); if (S.V <= 40) { S.auto = false; api.btn('push', 'Push the plunger in slowly'); } var s = document.querySelector('[data-k="V"]'); s.value = Math.round(S.V / 5) * 5; document.querySelector('[data-o="V"]').textContent = Math.round(S.V) + ' cm³'; } },
    draw: function (g, S, p, W, H) {
      B.table(g, W, H); var V = S.V, bx = 40, by = 150, bh = 70, bl = 340, pl = bl * (V / 200);
      /* stand */
      g.fillStyle = '#3a3f46'; g.fillRect(60, H - 54, 170, 14); g.fillRect(140, 100, 10, H - 150); g.fillStyle = '#8a9099'; g.fillRect(128, 160, 34, 22);
      /* barrel */
      g.fillStyle = 'rgba(190,225,240,.55)'; g.fillRect(bx + 60, by, bl, bh); g.strokeStyle = '#37556a'; g.lineWidth = 2; g.strokeRect(bx + 60, by, bl, bh);
      for (var i = 0; i <= 20; i++) { g.beginPath(); g.moveTo(bx + 60 + i * bl / 20, by); g.lineTo(bx + 60 + i * bl / 20, by + (i % 5 ? 8 : 15)); g.stroke(); if (i % 5 === 0) B.label(g, String(i * 10), bx + 52 + i * bl / 20, by - 6, '#222', 10); }
      B.label(g, 'cm³', bx + 60 + bl + 6, by - 6);
      /* trapped air as dots */
      g.fillStyle = 'rgba(40,90,140,.75)'; var cnt = 45; for (var k = 0; k < cnt; k++) { var x = bx + 62 + ((k * 61 + Math.floor(Date.now() / 90) * (k % 3 + 1)) % Math.max(10, pl - 6)), y = by + 8 + ((k * 37 + Math.floor(Date.now() / 110) * (k % 5 + 1)) % (bh - 16)); g.fillRect(x, y, 3, 3); }
      /* plunger */
      var px = bx + 60 + pl; g.fillStyle = '#2e3944'; g.fillRect(px, by + 2, 14, bh - 4); g.fillStyle = '#58646f'; g.fillRect(px + 14, by + bh / 2 - 6, bl + 80 - pl - 12 + 40, 12); g.fillStyle = '#2e3944'; g.fillRect(bx + 60 + bl + 108, by + 10, 10, bh - 20);
      B.label(g, 'Nozzle to gauge', bx - 4, by - 14, '#222', 11);
      g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx + 60, by + bh / 2); g.lineTo(bx + 10, by + bh / 2); g.lineTo(bx + 10, 330); g.lineTo(300, 330); g.lineTo(300, 300); g.stroke();
      /* gauge */
      var cx = 470, cy = 300, r = 84; g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(cx, cy, r + 8, 0, 7); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      var P = press(V), ana = p.ins === 'ana'; g.strokeStyle = '#222';
      for (var t = 0; t <= 300; t += 10) { var a = (-225 + t / 300 * 270) * Math.PI / 180, big = t % 50 === 0; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(cx + (r - (big ? 16 : 9)) * Math.cos(a), cy + (r - (big ? 16 : 9)) * Math.sin(a)); g.lineTo(cx + (r - 2) * Math.cos(a), cy + (r - 2) * Math.sin(a)); g.stroke(); if (big) B.label(g, String(t), cx + (r - 30) * Math.cos(a) - 9, cy + (r - 30) * Math.sin(a) + 4, '#222', 11); }
      var an = (-225 + Math.min(300, P) / 300 * 270) * Math.PI / 180; g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (r - 8) * Math.cos(an), cy + (r - 8) * Math.sin(an)); g.stroke(); g.fillStyle = '#222'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
      B.label(g, 'kPa (absolute)', cx - 36, cy + 40, '#222', 11);
      if (!ana) { B.lcd(g, 300, 220, 140, 40, reading(V, p.ins).toFixed(1) + ' kPa', 20); B.label(g, 'DIGITAL SENSOR', 304, 276, '#222', 11); }
      B.label(g, 'Volume ' + Math.round(V) + ' cm³', 60, H - 56, '#222', 13);
    }
  });
  function reading(V, ins) { var P = press(V); return ins === 'ana' ? Math.round(P / 5) * 5 : Math.round(P * 10) / 10; }
})();
