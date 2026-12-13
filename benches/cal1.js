/* Live bench: calorimetry, the method of mixtures */
(function () {
  var B = Atlas.bench, CW = 4186, MC = 0.05, CC = 385;
  var MET = { Cu: ['Copper', 385, '#d98a5a'], Al: ['Aluminium', 900, '#c8cfd5'], Fe: ['Iron', 450, '#6e747c'], Pb: ['Lead', 128, '#7a7e86'] };
  function fin(p) { var mw = p.mw / 1000, ms = p.ms / 1000, cs = MET[p.met][1]; return (mw * CW * 25 + MC * CC * 25 + ms * cs * 100) / (mw * CW + MC * CC + ms * cs); }
  function rd(T, ins) { return ins === 'merc' ? Math.round(T) : Math.round(T * 10) / 10; }
  Atlas.bench({
    module: 'cal1', W: 640, H: 460,
    intro: 'Heat a metal block in boiling water, drop it into cool water in a calorimeter, stir, and read the highest temperature. From the rise in the water you can find the metal’s specific heat.',
    buttons: [{ id: 'burn', label: 'Light the burner', primary: true }, { id: 'move', label: 'Move the hot block into the calorimeter' }, { id: 'rec', label: 'Record the final temperature' }, { id: 'rst', label: 'Reset' }],
    controls: [{ k: 'met', label: 'Metal block', type: 'select', def: 'Cu', opts: [['Cu', 'Copper'], ['Al', 'Aluminium'], ['Fe', 'Iron'], ['Pb', 'Lead']] },
      { k: 'ms', label: 'Mass of the block', min: 50, max: 300, step: 25, def: 150, fmt: function (v) { return v + ' g'; } },
      { k: 'mw', label: 'Water in the calorimeter', min: 50, max: 300, step: 25, def: 150, fmt: function (v) { return v + ' g'; } },
      { k: 'ins', label: 'Thermometer', type: 'select', def: 'dig', opts: [['merc', 'Mercury (1 °C)'], ['dig', 'Digital (0.1 °C)']] }],
    steps: ['Choose the metal, its mass and the mass of water.', 'Light the burner and wait until the bath boils (100 °C).', 'Move the hot block into the calorimeter. The water warms up.', 'When the temperature stops rising, press Record the final temperature.'],
    init: function (S) { S.bath = 25; S.burn = false; S.moved = false; S.tw = 25; S.tb = 25; S.t = 0; S.rec = false; },
    onControl: function (k, S, p, api) { S.moved = false; S.t = 0; S.tw = 25; S.tb = S.burn ? S.bath : 25; },
    act: function (id, S, p, api) {
      if (id === 'burn') { S.burn = !S.burn; api.btn('burn', S.burn ? 'Put the burner out' : 'Light the burner'); api.done(0); }
      if (id === 'move') { if (S.bath < 99) { api.msg('The block is not at 100 °C yet. Wait for the bath to boil.'); return; } if (S.moved) return; S.moved = true; S.t = 0; S.tb = 100; api.done(2); }
      if (id === 'rec') { if (!S.moved || S.t < 8) { api.msg('Move the block in and let the temperature settle first.'); return; } var Tf = rd(S.tw, p.ins), mw = p.mw / 1000, ms = p.ms / 1000, cs = MET[p.met][1], c = (mw * CW + MC * CC) * (Tf - 25) / (ms * (100 - Tf)); api.row({ mw: p.mw, Tw: 25, ms: p.ms, Ts: 100, cs: cs }, { Tf: Tf, dT: Tf - 25, cest: c }); api.msg('Specific heat found: <b>' + Math.round(c) + ' J/(kg K)</b>. Accepted value for ' + MET[p.met][0].toLowerCase() + ': ' + cs + '.'); api.done(3); }
    },
    tick: function (S, dt, p) {
      if (S.burn && S.bath < 100) S.bath = Math.min(100, S.bath + 14 * dt); if (!S.burn && S.bath > 25) S.bath = Math.max(25, S.bath - 5 * dt);
      if (!S.moved) S.tb = S.bath; else { S.t += dt; var tf = fin(p); S.tw = tf + (25 - tf) * Math.exp(-S.t / 2.5) * 1; S.tb = tf + (100 - tf) * Math.exp(-S.t / 2.5); }
    },
    draw: function (g, S, p, W, H) {
      B.table(g, W, H); var m = MET[p.met], mass = p.ms;
      /* burner and water bath */
      g.fillStyle = '#555'; g.fillRect(70, H - 90, 130, 14); g.fillRect(100, H - 140, 70, 50); if (S.burn) { var fl = 14 + Math.sin(Date.now() / 80) * 4; g.fillStyle = '#3b8bff'; g.beginPath(); g.moveTo(120, H - 140); g.lineTo(135, H - 140 - fl - 14); g.lineTo(150, H - 140); g.fill(); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(128, H - 140); g.lineTo(135, H - 140 - fl); g.lineTo(142, H - 140); g.fill(); }
      g.fillStyle = '#6a6f78'; g.fillRect(70, H - 210, 130, 6); g.fillRect(80, H - 210, 6, 70); g.fillRect(184, H - 210, 6, 70);
      var bx = 85, by = H - 300, bw = 100, bh = 90; if (!S.moved || S.t < 0.3) { g.fillStyle = 'rgba(120,180,230,.6)'; g.fillRect(bx, by + 30, bw, bh - 30); g.strokeStyle = '#37556a'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh); if (S.bath > 90) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; for (var i = 0; i < 6; i++) { g.beginPath(); g.arc(bx + 14 + i * 14, by + bh - 8 - ((Date.now() / 12 + i * 31) % 55), 3, 0, 7); g.stroke(); } } g.fillStyle = m[2]; g.fillRect(bx + 28, by + 40, 44, 34); g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + 50, by + 40); g.lineTo(bx + 50, by - 20); g.stroke(); }
      else { g.strokeStyle = '#37556a'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh); }
      B.label(g, 'Water bath ' + rd(S.bath, 'dig').toFixed(1) + ' °C', 70, H - 310, '#222', 12);
      /* calorimeter: copper can in an insulating jacket */
      var cx = 330, cy = 200, cw = 150, ch = 190; g.fillStyle = '#d8d0b2'; g.fillRect(cx - 18, cy - 8, cw + 36, ch + 26); g.strokeStyle = '#8a8060'; g.lineWidth = 2; g.strokeRect(cx - 18, cy - 8, cw + 36, ch + 26);
      var cg = g.createLinearGradient(cx, 0, cx + cw, 0); cg.addColorStop(0, '#9b5230'); cg.addColorStop(.5, '#e0a070'); cg.addColorStop(1, '#8a4a28'); g.fillStyle = cg; g.fillRect(cx, cy, cw, ch);
      var lv = cy + ch - 30 - p.mw / 300 * 100; var warm = Math.max(0, Math.min(1, (S.tw - 25) / 30)); g.fillStyle = 'rgba(' + Math.round(110 + 110 * warm) + ',' + Math.round(170 - 20 * warm) + ',' + Math.round(225 - 120 * warm) + ',.85)'; g.fillRect(cx + 5, lv, cw - 10, cy + ch - lv - 4);
      if (S.moved) { var drop = Math.min(1, S.t / 0.8); g.fillStyle = m[2]; g.fillRect(cx + 50, cy + ch - 56 - (1 - drop) * 120, 50, 38); }
      /* stirrer and thermometer */
      g.strokeStyle = '#444'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 30, cy - 50); g.lineTo(cx + 30, cy + ch - 20); g.stroke(); g.beginPath(); g.moveTo(cx + 18, cy + ch - 20); g.lineTo(cx + 42, cy + ch - 20); g.stroke(); B.label(g, 'stirrer', cx + 4, cy - 56, '#222', 11);
      var tx = cx + 112; g.fillStyle = p.ins === 'merc' ? '#f4f1e6' : '#cfd5da'; g.fillRect(tx - 6, cy - 70, 12, ch + 30); g.strokeStyle = '#222'; g.lineWidth = 1.2; g.strokeRect(tx - 6, cy - 70, 12, ch + 30);
      var fr = Math.max(0, Math.min(1, (S.tw - 15) / 45)); var tp = cy + ch - 10 - fr * (ch + 10); g.fillStyle = p.ins === 'merc' ? '#d6361e' : '#2b6fd6'; g.fillRect(tx - 2.5, tp, 5, cy + ch - tp - 6);
      if (p.ins === 'dig') B.lcd(g, 470, 150, 150, 46, rd(S.tw, 'dig').toFixed(1) + ' °C', 22); else { B.label(g, 'Mercury thermometer: ' + rd(S.tw, 'merc') + ' °C', 440, 170, '#222', 13); }
      B.label(g, 'Calorimeter (copper can, 50 g) in its jacket', cx - 40, cy + ch + 34, '#222', 11);
      B.label(g, 'Block: ' + m[0].toLowerCase() + ', ' + mass + ' g, ' + (S.moved ? rd(S.tb, 'dig').toFixed(1) : rd(S.bath, 'dig').toFixed(1)) + ' °C', 340, 70, '#222', 13);
    }
  });
})();
