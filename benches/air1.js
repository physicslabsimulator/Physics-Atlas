/* Live bench: resonance in an air column */
(function () {
  var B = Atlas.bench, TC = 27, D = 3.5;
  var vs = 331.3 * Math.sqrt(1 + TC / 273.15), E = 0.3 * D;
  function loud(f, L) { var lam = vs / f * 100, s = 0; for (var n = 1; n <= 3; n++) { var Ln = (2 * n - 1) * lam / 4 - E; s += 1 / (1 + Math.pow((L - Ln) / 1.4, 2)); } return Math.min(1, s); }
  Atlas.bench({
    module: 'air1', W: 640, H: 520,
    intro: 'A tuning fork sounds above a tall glass tube. Move the water level down the tube until the sound swells: the air column then resonates. Find two resonances, read the two lengths on the scale, and work out the speed of sound.',
    buttons: [{ id: 'fork', label: 'Sound the tuning fork', primary: true }, { id: 'rec', label: 'Record this resonance length' }, { id: 'rst', label: 'Reset' }],
    controls: [{ k: 'f', label: 'Tuning fork', type: 'select', def: '512', opts: [['512', '512 Hz'], ['480', '480 Hz'], ['426', '426 Hz'], ['384', '384 Hz']] },
      { k: 'L', label: 'Water level: length of the air column', min: 5, max: 100, step: 0.5, def: 5, fmt: function (v) { return v.toFixed(1) + ' cm'; } }],
    steps: ['Sound the tuning fork over the tube.', 'Lower the water level slowly and listen: the sound swells at a resonance.', 'Press Record at the first resonance, then find the second one and record it.', 'The page works out v = 2 f (L2 − L1). Repeat with another fork.'],
    init: function (S) { S.on = false; S.amp = 0; S.rec = []; },
    onControl: function (k, S) { if (k === 'f') S.rec = []; },
    act: function (id, S, p, api) {
      if (id === 'fork') { S.on = !S.on; api.btn('fork', S.on ? 'Silence the fork' : 'Sound the tuning fork'); api.done(0); }
      if (id === 'rec') {
        if (!S.on) { api.msg('Sound the fork first.'); return; }
        var l = loud(+p.f, p.L); if (l < 0.75) { api.msg('The sound is weak here, so this is not a resonance. Keep moving the water level until the sound is loudest.'); return; }
        var Lr = Math.round(p.L * 10) / 10; if (S.rec.length && Math.abs(Lr - S.rec[S.rec.length - 1]) < 5) { api.msg('That is the same resonance. Move on to the next one.'); return; }
        S.rec.push(Lr); api.done(2);
        if (S.rec.length >= 2) { var L1 = S.rec[0], L2 = S.rec[1], v = 2 * p.f * (L2 - L1) / 100; api.row({ f: +p.f, Tc: TC, d: D }, { v: v, L1: L1, L2: L2 }); api.msg('L1 = ' + L1 + ' cm, L2 = ' + L2 + ' cm, so v = 2 f (L2 − L1) = <b>' + v.toFixed(1) + ' m/s</b> (the speed of sound at ' + TC + ' °C is about ' + vs.toFixed(0) + ' m/s).'); api.done(3); S.rec = []; }
        else api.msg('First resonance recorded at ' + Lr + ' cm. Now find the next one further down.');
      }
    },
    tick: function (S, dt, p) { var tgt = S.on ? loud(+p.f, p.L) : 0; S.amp += (tgt - S.amp) * Math.min(1, dt * 6); S.ph = (S.ph || 0) + dt * 30; },
    draw: function (g, S, p, W, H) {
      B.table(g, W, H); var f = +p.f, L = p.L, tx = 250, ty = 60, th = 360, tw = 54, px = th / 100;
      /* stand */
      g.fillStyle = '#3a3f46'; g.fillRect(60, H - 54, 170, 14); g.fillRect(130, 50, 10, H - 100); g.fillStyle = '#8a9099'; g.fillRect(138, 120, 110, 8); g.fillRect(238, 112, 16, 24);
      /* glass tube, with water below the level */
      g.fillStyle = 'rgba(200,230,245,.4)'; g.fillRect(tx, ty, tw, th + 20); var wy = ty + L * px; g.fillStyle = 'rgba(70,130,210,.75)'; g.fillRect(tx + 2, wy, tw - 4, ty + th + 20 - wy);
      g.strokeStyle = '#37556a'; g.lineWidth = 2.5; g.strokeRect(tx, ty, tw, th + 20);
      /* centimetre scale */
      g.fillStyle = '#efe6c8'; g.fillRect(tx + tw + 10, ty - 6, 60, th + 12); g.fillStyle = '#222'; for (var c = 0; c <= 100; c++) { var yy = ty + c * px; g.fillRect(tx + tw + 10, yy, c % 10 === 0 ? 22 : c % 5 === 0 ? 15 : 8, 1); if (c % 10 === 0) B.label(g, String(c), tx + tw + 36, yy + 4, '#222', 10); } B.label(g, 'cm', tx + tw + 12, ty - 10, '#222', 10);
      g.strokeStyle = '#d6361e'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + tw + 8, wy); g.lineTo(tx + tw + 74, wy); g.stroke();
      /* hose and reservoir */
      g.strokeStyle = '#2c6bb0'; g.lineWidth = 6; g.beginPath(); g.moveTo(tx + tw / 2, ty + th + 20); g.lineTo(tx + tw / 2, H - 60); g.lineTo(480, H - 60); g.stroke();
      var rl = H - 90 - (1 - L / 100) * 60; g.fillStyle = 'rgba(200,230,245,.45)'; g.fillRect(450, H - 160, 60, 110); g.fillStyle = 'rgba(70,130,210,.8)'; g.fillRect(452, rl, 56, H - 52 - rl); g.strokeStyle = '#37556a'; g.lineWidth = 2; g.strokeRect(450, H - 160, 60, 110); B.label(g, 'water reservoir', 440, H - 168, '#222', 11);
      /* tuning fork above the tube */
      var fx = tx + tw / 2, fy = ty - 30, sh = S.on ? Math.sin(S.ph) * 3 : 0; g.strokeStyle = '#b9bec4'; g.lineWidth = 5; g.beginPath(); g.moveTo(fx, fy + 40); g.lineTo(fx, fy + 14); g.stroke(); g.beginPath(); g.moveTo(fx - 8 - sh, fy - 24); g.lineTo(fx - 8, fy + 14); g.lineTo(fx + 8, fy + 14); g.lineTo(fx + 8 + sh, fy - 24); g.stroke();
      if (S.on) { g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = 1.5; for (var r = 1; r <= 3; r++) { g.beginPath(); g.arc(fx, fy - 4, 18 + r * 14 + ((S.ph * 2) % 14), -2.5, -0.64); g.stroke(); } }
      B.label(g, f + ' Hz fork', fx - 26, fy - 36, '#222', 12);
      /* loudness meter */
      var mx = 470, my = 80; g.fillStyle = '#2b2f36'; g.fillRect(mx, my, 130, 140); B.label(g, 'SOUND LEVEL', mx + 10, my + 18, '#9fb3c8', 11); g.fillStyle = '#1a1f25'; g.fillRect(mx + 20, my + 28, 30, 100);
      var a = S.amp, col = a > 0.75 ? '#7fd36b' : '#e8c13a'; g.fillStyle = col; g.fillRect(mx + 20, my + 128 - a * 100, 30, a * 100); B.label(g, a > 0.75 ? 'LOUD:' : '', mx + 60, my + 70, '#7fd36b', 12); B.label(g, a > 0.75 ? 'resonance!' : '', mx + 60, my + 86, '#7fd36b', 12);
      B.label(g, 'Air column L = ' + (Math.round(L * 10) / 10) + ' cm', 40, 40, '#222', 14);
    }
  });
})();
