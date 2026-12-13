/* Live optical bench for the four lens experiments (u-v, displacement, convex and concave with an auxiliary lens) */
(function () {
  var B = Atlas.bench, X0 = 40, PX = 5.6, Y = 250;
  function ex(cm) { return X0 + cm * PX; }
  function jit(n) { return Math.sin(n * 12.9898 + 4.1) * 0.5; }
  Atlas.benchLens = function (kind) {
    var cfg = { uv1: { f: 15 }, ds1: { f: 15 }, ax1: { fx: 60, f1: 15 }, cx1: { fx: -30, f1: 12 } }[kind];
    var title = { uv1: 'convex lens (u-v)', ds1: 'convex lens (displacement)', ax1: 'weak convex lens with an auxiliary convex lens', cx1: 'concave lens with an auxiliary convex lens' }[kind];
    function fEff(p) { if (kind === 'uv1' || kind === 'ds1') return +p.fl; var m = p.lens; if (m === 'aux') return cfg.f1; if (m === 'unk') return cfg.fx; return 1 / (1 / cfg.f1 + 1 / cfg.fx); }
    var controls = [], steps, intro, buttons = [{ id: 'rec', label: 'Record this reading', primary: true }, { id: 'rays', label: 'Show or hide the rays' }, { id: 'rst', label: 'Reset' }];
    if (kind === 'uv1') {
      controls = [{ k: 'fl', label: 'Lens', type: 'select', def: '15', opts: [['10', 'Lens A (marked f = 10 cm)'], ['15', 'Lens B (marked f = 15 cm)'], ['20', 'Lens C (marked f = 20 cm)']] },
        { k: 'O', label: 'Position of the lit object on the bench', min: 0, max: 40, step: 0.5, def: 25, fmt: function (v) { return v.toFixed(1) + ' cm'; } },
        { k: 'S', label: 'Position of the screen', min: 50, max: 100, step: 0.5, def: 80, fmt: function (v) { return v.toFixed(1) + ' cm'; } }];
      steps = ['Choose a lens and place the object.', 'Slide the screen until the image is sharpest.', 'Press Record this reading (u and v are taken from the scale).', 'Repeat for six or more object positions, then open the Lab to plot 1/v against 1/u.'];
      intro = 'A lit object, a convex lens fixed at the 50 cm mark and a screen on an optical bench. Move the object, slide the screen until the image is sharp, and note u and v.';
    } else if (kind === 'ds1') {
      controls = [{ k: 'D', label: 'Distance from object to screen', min: 50, max: 100, step: 5, def: 80, fmt: function (v) { return v + ' cm'; } },
        { k: 'X', label: 'Position of the lens', min: 10, max: 90, step: 0.5, def: 30, fmt: function (v) { return v.toFixed(1) + ' cm'; } }];
      steps = ['Fix the object at 0 and the screen at D (more than 4 f).', 'Slide the lens until a sharp image forms. Press Record this position.', 'Slide it to the second position where the image is sharp again. Record that too.', 'The page finds d and f = (D² − d²) / 4D.'];
      intro = 'The object and screen are fixed a distance D apart. A convex lens gives a sharp image in two different positions. The distance d between them gives the focal length.';
    } else {
      var weak = kind === 'ax1';
      controls = [{ k: 'lens', label: 'Lenses on the carrier', type: 'select', def: 'aux', opts: [['aux', 'Auxiliary convex lens alone (marked f = ' + cfg.f1 + ' cm)'], ['unk', weak ? 'The weak convex lens alone' : 'The concave lens alone'], ['both', 'Both lenses in contact']] },
        { k: 'O', label: 'Position of the lit object', min: 0, max: 38, step: 0.5, def: 20, fmt: function (v) { return v.toFixed(1) + ' cm'; } },
        { k: 'S', label: 'Position of the screen', min: 50, max: 100, step: 0.5, def: 80, fmt: function (v) { return v.toFixed(1) + ' cm'; } }];
      steps = ['First find the focal length of the auxiliary lens alone (u–v readings).', 'Put both lenses in contact and find the focal length of the combination.', 'Record several readings for the combination.', 'The Lab gives the focal length of the unknown lens from 1/f = 1/f1 + 1/f2.'];
      intro = weak ? 'A weak convex lens has too long a focal length to form a sharp image on this bench. Put a strong convex lens in contact with it so that the pair forms real images, measure the combination, and work out the weak lens.' : 'A concave lens never forms a real image. Put a stronger convex lens in contact with it so that the pair forms real images, measure the combination, and work out the concave lens.';
    }
    var fU = function (S, p) { return p; };
    Atlas.bench({
      module: kind, W: 640, H: 400, intro: intro, controls: controls, steps: steps, buttons: buttons,
      init: function (S) { S.rays = true; S.rec = []; S.n = 0; },
      onControl: function (k, S) { if (kind !== 'ds1' || k === 'D') S.rec = []; },
      act: function (id, S, p, api) {
        if (id === 'rays') { S.rays = !S.rays; return; }
        if (id !== 'rec') return;
        if (kind === 'uv1' || kind === 'ax1' || kind === 'cx1') {
          var f = fEff(p), u = 50 - p.O, v0 = u > f ? u * f / (u - f) : NaN, v = p.S - 50;
          if (!isFinite(v0)) { api.msg('No real image forms for this lens and object position: the object is at or inside the focal length.'); return; }
          if (Math.abs(v - v0) > 0.045 * v0 + 0.8) { api.msg('The image is not sharp. Move the screen until the image is as clear as you can make it, then record.'); return; }
          var vm = Math.round((v + jit(++S.n) * Math.max(0.6, 0.03 * v0)) * 10) / 10, fc = u * vm / (u + vm);
          if (kind === 'uv1') api.row({ f: +p.fl, u: Math.round(u * 10) / 10 }, { v: vm, m: vm / u, iu: 1 / u, iv: 1 / vm, fc: fc });
          else { var f1 = cfg.f1, fx = (p.lens === 'both') ? fc * f1 / (f1 - fc) : NaN; api.row({ fx: cfg.fx, f1: cfg.f1, u: Math.round(u * 10) / 10 }, { v: vm, fc: fc, fxe: isFinite(fx) ? fx : 0 }); if (p.lens === 'both') api.msg('For the pair f = ' + fc.toFixed(1) + ' cm, so the unknown lens has f = f₁ f / (f₁ − f) = <b>' + fx.toFixed(1) + ' cm</b>.'); else api.msg('This lens alone: u = ' + u.toFixed(1) + ' cm, v = ' + vm + ' cm, f = <b>' + fc.toFixed(1) + ' cm</b>.'); }
          api.done(2);
        } else {
          var D = p.D, fl = cfg.f, disc = D * D - 4 * D * fl; if (disc < 0) { api.msg('D must be more than 4 f for two sharp positions.'); return; }
          var x1 = (D - Math.sqrt(disc)) / 2, x2 = (D + Math.sqrt(disc)) / 2, ok1 = Math.abs(p.X - x1) < 1.2, ok2 = Math.abs(p.X - x2) < 1.2;
          if (!ok1 && !ok2) { api.msg('The image is not sharp here. Slide the lens until it is.'); return; }
          S.rec.push(Math.round((p.X + jit(++S.n) * 0.5) * 10) / 10); api.done(1);
          if (S.rec.length >= 2) { var a = Math.min(S.rec[0], S.rec[1]), b = Math.max(S.rec[0], S.rec[1]), d = b - a; if (d < 1) { api.msg('Those are the same position. Find the other one.'); S.rec.pop(); return; } var fe = (D * D - d * d) / (4 * D); api.row({ f: fl, D: D }, { x1: a, x2: b, d: d, fe: fe }); api.msg('Positions ' + a + ' cm and ' + b + ' cm: d = ' + d.toFixed(1) + ' cm, so f = (D² − d²) / 4D = <b>' + fe.toFixed(2) + ' cm</b>.'); api.done(3); S.rec = []; }
          else api.msg('First position noted at ' + S.rec[0] + ' cm. Find the second.');
        }
      },
      draw: function (g, S, p, W, H) {
        B.table(g, W, H);
        /* the bench rail with a scale */
        g.fillStyle = '#6b4a2a'; g.fillRect(X0 - 10, Y + 70, 100 * PX + 20, 22); g.fillStyle = '#efe6c8'; g.fillRect(X0 - 10, Y + 92, 100 * PX + 20, 26); g.fillStyle = '#222';
        for (var c = 0; c <= 100; c++) { g.fillRect(ex(c), Y + 92, 1, c % 10 === 0 ? 14 : c % 5 === 0 ? 9 : 5); if (c % 10 === 0) B.label(g, String(c), ex(c) - 7, Y + 114, '#222', 10); } B.label(g, 'cm', ex(100) + 6, Y + 114);
        var objX, lensX, scrX, f = (kind === 'ds1') ? cfg.f : fEff(p);
        if (kind === 'ds1') { objX = 0; scrX = p.D; lensX = p.X; } else { objX = p.O; lensX = 50; scrX = p.S; }
        var u = lensX - objX, vth = u > f && f > 0 ? u * f / (u - f) : NaN, vdist = scrX - lensX, hObj = 46;
        /* rays */
        if (S.rays && f > 0 && isFinite(vth)) { g.strokeStyle = 'rgba(214,54,30,.55)'; g.lineWidth = 1.3; var ix = ex(lensX + vth), iy = Y - (-hObj * vth / u); [[-hObj * 0.0 - 0, 0]].forEach(function () { }); g.beginPath(); g.moveTo(ex(objX), Y - hObj); g.lineTo(ex(lensX), Y - hObj); g.lineTo(ix, Y + hObj * vth / u); g.moveTo(ex(objX), Y - hObj); g.lineTo(ex(lensX), Y); g.lineTo(ix, Y + hObj * vth / u); g.stroke(); }
        /* object: a lit arrow on a lamp box */
        g.fillStyle = '#e8c13a'; g.fillRect(ex(objX) - 22, Y - 70, 20, 140); g.fillStyle = '#2b2f36'; g.fillRect(ex(objX) - 30, Y - 78, 10, 156); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex(objX) - 12, Y); g.lineTo(ex(objX) - 12, Y - hObj); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(ex(objX) - 12, Y - hObj - 6); g.lineTo(ex(objX) - 18, Y - hObj + 6); g.lineTo(ex(objX) - 6, Y - hObj + 6); g.fill();
        B.label(g, 'lit object', ex(objX) - 30, Y - 86, '#222', 11);
        /* carriers and lens(es) */
        function lens(x, fx, w) { var cv = fx > 0; g.fillStyle = 'rgba(160,210,235,.6)'; g.strokeStyle = '#2b5d78'; g.lineWidth = 2; g.beginPath(); if (cv) { g.moveTo(x, Y - 62); g.quadraticCurveTo(x + w, Y, x, Y + 62); g.quadraticCurveTo(x - w, Y, x, Y - 62); } else { g.moveTo(x - w, Y - 62); g.lineTo(x + w, Y - 62); g.quadraticCurveTo(x - w * 0.2, Y, x + w, Y + 62); g.lineTo(x - w, Y + 62); g.quadraticCurveTo(x + w * 0.2, Y, x - w, Y - 62); } g.fill(); g.stroke(); }
        g.fillStyle = '#3a3f46'; g.fillRect(ex(lensX) - 14, Y + 62, 28, 8); g.fillRect(ex(lensX) - 3, Y + 62, 6, 8);
        if (kind === 'uv1' || kind === 'ds1') lens(ex(lensX), 1, 12);
        else { if (p.lens === 'aux') lens(ex(lensX), 1, 12); else if (p.lens === 'unk') lens(ex(lensX), cfg.fx, kind === 'ax1' ? 5 : 11); else { lens(ex(lensX) - 6, 1, 12); lens(ex(lensX) + 7, cfg.fx, kind === 'ax1' ? 5 : 11); } }
        /* screen with the image, blurred by defocus */
        g.fillStyle = '#3a3f46'; g.fillRect(ex(scrX) - 14, Y + 62, 28, 8); g.fillStyle = '#f4f1e8'; g.fillRect(ex(scrX) - 4, Y - 90, 8, 152); g.strokeStyle = '#555'; g.strokeRect(ex(scrX) - 4, Y - 90, 8, 152);
        B.label(g, 'screen', ex(scrX) - 18, Y - 98, '#222', 11);
        if (isFinite(vth)) { var blur = Math.min(14, Math.abs(vdist - vth) * 1.6), m = vth / u, ih = hObj * m, bright = 1 / (1 + blur / 3); g.save(); var N = 7; for (var q = 0; q < N; q++) { var ang = q / N * 6.283, dx = Math.cos(ang) * blur * 0.6, dy = Math.sin(ang) * blur * 0.6; g.strokeStyle = 'rgba(214,40,30,' + (0.5 * bright / 1.4) + ')'; g.lineWidth = 4 + blur * 0.5; g.beginPath(); g.moveTo(ex(scrX) + 12 + dx, Y + dy); g.lineTo(ex(scrX) + 12 + dx, Y + ih + dy); g.stroke(); } g.restore(); }
        B.label(g, kind === 'ds1' ? 'D = ' + p.D + ' cm' : 'u = ' + u.toFixed(1) + ' cm,  v = ' + vdist.toFixed(1) + ' cm', 40, 30, '#222', 14);
        if (kind === 'ax1' || kind === 'cx1') B.label(g, 'Focal length of what is on the carrier: ' + (p.lens === 'unk' ? 'unknown' : 'see the readings'), 40, 50, '#555', 11);
        if (!isFinite(vth) && kind !== 'ds1') B.label(g, f > 0 ? 'Object inside the focal length: no real image' : 'This lens alone gives no real image', 40, 70, '#d6361e', 13);
        if (kind === 'ds1' && p.D < 4 * cfg.f) B.label(g, 'D is less than 4 f: no sharp image anywhere', 40, 70, '#d6361e', 13);
      }
    });
  };
})();
