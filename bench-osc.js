/* bench-osc.js: a live apparatus for timing oscillations (spring-mass and simple pendulum).
   Atlas.benchOsc({ kind:'spring'|'pendulum', module, lab: handle-or-name }) puts a working bench at the top of the simulation:
   stand and clamp, the oscillator, a ruler or protractor, a stopwatch (hand or photogate) and an oscillation counter.
   Start the oscillation, time N swings, and press Record to enter the reading in the Lab table. */
(function () {
  'use strict';
  var A = window.Atlas = window.Atlas || {};
  function $(r, s) { return r.querySelector(s); }
  function f(v, d) { return (+v).toFixed(d); }
  var CSS = '.bo{margin:0 0 16px}.bo canvas{width:100%;height:auto;border-radius:10px;background:#d8d1c3;display:block;touch-action:manipulation}' +
    '.bo .r{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;margin:10px 0}.bo label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--ink-2);min-width:0}' +
    '.bo select{font:500 14px var(--font-body);padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink);max-width:100%}' +
    '.bo input[type=range]{width:min(220px,100%)}.bo output{font:500 13px var(--font-mono);color:var(--ink)}' +
    '.bo .btn{min-height:44px;padding:8px 16px;font-size:15px}.bo .big{background:var(--disc,var(--accent));border-color:var(--disc,var(--accent));color:#fff;font-weight:600}' +
    '.bo .msg{font-size:13px;color:var(--ink-2);margin:4px 0}.bo ol{margin:6px 0 0;padding-left:20px;font-size:13.5px;color:var(--ink-2)}.bo ol li.d{color:var(--ok);font-weight:600}';

  function benchOsc(cfg) {
    if (!document.getElementById('bo-css')) { var st = document.createElement('style'); st.id = 'bo-css'; st.textContent = CSS; document.head.appendChild(st); }
    var spring = cfg.kind === 'spring', host = document.getElementById('simulate');
    var root = document.createElement('div'); root.className = 'bo panel'; root.id = 'bench';
    root.innerHTML = '<h2 class="eyebrow">The experiment bench</h2>' +
      '<p class="msg">' + (spring ? 'Hang a mass, pull it down and let go. Start the stopwatch as the mass passes the pointer, count 20 oscillations, stop it, then press Record.' : 'Choose a length, pull the bob aside a few degrees and let go. Start the stopwatch as the bob passes the middle, count 20 oscillations, stop it, then press Record.') + '</p>' +
      '<canvas width="640" height="560" aria-label="Experiment bench"></canvas>' +
      '<div class="r"><button class="btn big" data-a="go" type="button">Start the oscillation</button><button class="btn" data-a="sw" type="button">Start stopwatch</button><button class="btn" data-a="rec" type="button" disabled>Record reading</button><button class="btn" data-a="rst" type="button">Reset</button></div>' +
      '<div class="r">' +
      (spring ? '<label>Spring<select data-k="sp"><option value="10">Soft spring (about 10 N/m)</option><option value="25" selected>Medium spring (about 25 N/m)</option><option value="60">Stiff spring (about 60 N/m)</option></select></label><label>Mass on the hanger<output data-o="m"></output><input type="range" data-k="m" min="50" max="500" step="50" value="200"></label><label>Pull-down<output data-o="a"></output><input type="range" data-k="a" min="1" max="6" step="0.5" value="3"></label>'
        : '<label>String length<output data-o="l"></output><input type="range" data-k="l" min="40" max="150" step="10" value="80"></label><label>Angle of release<output data-o="a"></output><input type="range" data-k="a" min="2" max="30" step="1" value="5"></label>') +
      '<label>Timer<select data-k="ins"><option value="hand">Hand stopwatch (you press, reaction time included)</option><option value="gate">Photogate timer (starts and stops by itself)</option></select></label></div>' +
      '<ol><li data-s="0">' + (spring ? 'Choose a spring and a mass.' : 'Choose a length.') + '</li><li data-s="1">Press Start the oscillation.</li><li data-s="2">Start the stopwatch when the ' + (spring ? 'mass' : 'bob') + ' passes the middle mark.</li><li data-s="3">Stop it after 20 oscillations. Press Record.</li></ol>';
    var after = host.querySelector('header.top'); if (after && after.nextSibling) host.insertBefore(root, after.nextSibling); else host.insertBefore(root, host.firstChild);
    var cv = $(root, 'canvas'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    var S = { run: false, t: 0, sw: 0, swOn: false, swT: 0, press: 0, count: 0, rec: false, err0: 0, lastT: 0, flash: 0, doneN: -1, N: 20 };
    function q(k) { return root.querySelector('[data-k="' + k + '"]'); }
    function P() {
      if (spring) { var k = +q('sp').value, m = +q('m').value / 1000, A0 = +q('a').value / 100, ms = 0.04, w = Math.sqrt(k / (m + ms / 3)); return { k: k, m: m, A: A0, T: 2 * Math.PI / w, x0: m * 9.8 / k, w: w }; }
      var L = +q('l').value / 100, th = +q('a').value * Math.PI / 180, T0 = 2 * Math.PI * Math.sqrt(L / 9.8), T = T0 * (1 + th * th / 16 + 11 * Math.pow(th, 4) / 3072); return { L: L, th: th, T: T, w: 2 * Math.PI / T };
    }
    function disp(p, t) { var d = Math.exp(-t / 90); return spring ? p.A * Math.cos(p.w * t) * d : p.th * Math.cos(p.w * t) * d; }
    function hum(n) { return 0.14 * Math.sin(n * 12.9898 + 78.233) + 0.06 * Math.cos(n * 3.7); }
    var clampMax = function () { if (!spring) return; var k = +q('sp').value, mx = Math.min(500, Math.floor(k * 0.30 / 9.8 * 1000 / 50) * 50); var s = q('m'); s.max = Math.max(100, mx); if (+s.value > +s.max) s.value = s.max; };
    function labels() { var p = P(); if (spring) { root.querySelector('[data-o="m"]').textContent = (p.m * 1000).toFixed(0) + ' g'; root.querySelector('[data-o="a"]').textContent = (p.A * 100).toFixed(1) + ' cm'; } else { root.querySelector('[data-o="l"]').textContent = (p.L * 100).toFixed(0) + ' cm'; root.querySelector('[data-o="a"]').textContent = (p.th / Math.PI * 180).toFixed(0) + '°'; } }
    function steps() { var d = [true, S.run, S.swOn || S.swT > 0, S.rec]; Array.prototype.forEach.call(root.querySelectorAll('li'), function (li, i) { li.className = d[i] ? 'd' : ''; }); }
    function reset() { S.run = false; S.t = 0; S.swOn = false; S.sw = 0; S.swT = 0; S.count = 0; S.rec = false; S.doneN = -1; $(root, '[data-a="go"]').textContent = 'Start the oscillation'; $(root, '[data-a="sw"]').textContent = 'Start stopwatch'; $(root, '[data-a="rec"]').disabled = true; steps(); }

    function draw() {
      var p = P(), t = S.t, d = disp(p, t), bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#e2dccf'); bg.addColorStop(1, '#c9c1b0'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = '#8c8372'; g.fillRect(0, H - 40, W, 40); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, H - 40, W, 3);
      /* stand: base, rod, clamp arm */
      g.fillStyle = '#3a3f46'; g.fillRect(40, H - 54, 180, 14); g.fillStyle = '#5a6068'; g.fillRect(118, 40, 12, H - 94);
      g.fillStyle = '#2d3238'; g.fillRect(118, 40, 250, 12); g.fillStyle = '#8a9099'; g.fillRect(112, 36, 24, 24);
      var cx = spring ? 280 : 300, top = 52;
      var rem = (!spring);
      if (spring) {
        var pxcm = 6.2, L0 = 70, ext = (p.x0 + d) * 100 * pxcm, len = L0 + ext, yEnd = top + len;
        /* ruler (metre rule, mm marks) beside the spring */
        var rx = 370; g.fillStyle = '#efe6c8'; g.fillRect(rx, top, 44, 100 * pxcm * 0.9 + 20); g.fillStyle = '#222'; g.font = '10px sans-serif';
        for (var mm = 0; mm <= 60; mm++) { var yy = top + L0 + mm * 10 * pxcm / 10 * 1; if (mm % 10 === 0) { g.fillRect(rx, yy, 20, 1.5); g.fillText(String(mm / 1), rx + 24, yy + 3); } else if (mm % 5 === 0) g.fillRect(rx, yy, 13, 1); else if (pxcm >= 5) g.fillRect(rx, yy, 7, 1); }
        g.fillStyle = '#222'; g.font = '11px sans-serif'; g.fillText('cm', rx + 2, top + 12);
        /* the spring */
        g.strokeStyle = '#4b5b6e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, top); var turns = 16; g.lineTo(cx, top + 8);
        for (var i = 0; i <= turns * 2; i++) { var y = top + 8 + (len - 14) * i / (turns * 2); g.lineTo(cx + (i % 2 ? 15 : -15), y); } g.lineTo(cx, yEnd); g.stroke();
        /* hanger and slotted masses */
        g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, yEnd); g.lineTo(cx, yEnd + 16); g.stroke();
        g.fillStyle = '#7a7f87'; g.fillRect(cx - 18, yEnd + 16, 36, 6);
        var nm = Math.round(p.m * 1000 / 50); for (var j = 0; j < nm; j++) { g.fillStyle = j % 2 ? '#b9a14a' : '#c6ad55'; g.fillRect(cx - 24, yEnd + 22 + j * 7, 48, 6); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.strokeRect(cx - 24, yEnd + 22 + j * 7, 48, 6); }
        g.fillStyle = '#222'; g.font = '11px sans-serif'; g.fillText((p.m * 1000).toFixed(0) + ' g', cx + 30, yEnd + 36);
        /* pointer on the mass reads the ruler; fixed marker at equilibrium */
        var yEq = top + L0 + p.x0 * 100 * pxcm; g.strokeStyle = '#d6361e'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 50, yEq + 22); g.lineTo(rx, yEq + 22); g.stroke(); g.fillStyle = '#d6361e'; g.font = '600 11px sans-serif'; g.fillText('middle mark', cx - 100, yEq + 14);
        g.fillStyle = '#222'; g.fillText('reading: ' + f(((yEnd + 22) - (top + L0)) / pxcm, 1) + ' cm', rx - 6, H - 52 + 0);
      } else {
        var pxm = 3.0, Lpx = p.L * 100 * pxm, th = d, bx = cx + Lpx * Math.sin(th), by = top + 30 + Lpx * Math.cos(th);
        /* clamp with cork and string */
        g.fillStyle = '#7a5a3a'; g.fillRect(cx - 14, top + 6, 28, 28); g.strokeStyle = '#333'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, top + 30); g.lineTo(bx, by); g.stroke();
        var gr = g.createRadialGradient(bx - 5, by - 5, 2, bx, by, 16); gr.addColorStop(0, '#f5d27a'); gr.addColorStop(1, '#8a6a12'); g.fillStyle = gr; g.beginPath(); g.arc(bx, by + 14, 15, 0, 7); g.fill();
        g.strokeStyle = '#d6361e'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, top + 30 + Lpx + 30); g.lineTo(cx, top + 30 + Lpx + 60); g.stroke(); g.fillStyle = '#d6361e'; g.font = '600 11px sans-serif'; g.fillText('middle mark', cx - 34, top + 30 + Lpx + 74);
        /* protractor arc */
        g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, top + 30, 60, 0.15, Math.PI - 0.15); g.stroke(); for (var a = -30; a <= 30; a += 10) { var ar = a * Math.PI / 180; g.beginPath(); g.moveTo(cx + 55 * Math.sin(ar), top + 30 + 55 * Math.cos(ar)); g.lineTo(cx + 64 * Math.sin(ar), top + 30 + 64 * Math.cos(ar)); g.stroke(); g.fillStyle = '#333'; g.font = '10px sans-serif'; g.fillText(String(a), cx + 70 * Math.sin(ar) - 6, top + 30 + 74 * Math.cos(ar)); }
        g.fillStyle = '#222'; g.font = '11px sans-serif'; g.fillText('L = ' + (p.L * 100).toFixed(0) + ' cm (to the centre of the bob)', 20, H - 52);
      }
      /* flash at the middle mark */
      if (S.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + S.flash + ')'; g.fillRect(0, 0, 6, H); }
      /* stopwatch and counter, right side */
      var sx = 500, sy = 70; g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(sx, sy + 56, 56, 0, 7); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(sx, sy + 56, 50, 0, 7); g.fill();
      g.strokeStyle = '#333'; for (var tt = 0; tt < 60; tt++) { var ang = tt / 60 * 6.283 - 1.5708; g.lineWidth = tt % 5 ? 1 : 2; g.beginPath(); g.moveTo(sx + 44 * Math.cos(ang), sy + 56 + 44 * Math.sin(ang)); g.lineTo(sx + 49 * Math.cos(ang), sy + 56 + 49 * Math.sin(ang)); g.stroke(); }
      var sec = S.sw; var ang2 = (sec % 60) / 60 * 6.283 - 1.5708; g.strokeStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy + 56); g.lineTo(sx + 42 * Math.cos(ang2), sy + 56 + 42 * Math.sin(ang2)); g.stroke();
      g.fillStyle = '#2b2f36'; g.fillRect(sx - 6, sy - 8, 12, 12); g.fillRect(sx - 4, sy - 14, 8, 8);
      var gate = $(root, '[data-k="ins"]').value === 'gate'; var shown = gate ? f(S.sw, 3) : f(S.sw, 1);
      g.fillStyle = '#9bb083'; g.fillRect(sx - 54, sy + 126, 108, 34); g.strokeStyle = '#222'; g.strokeRect(sx - 54, sy + 126, 108, 34); g.fillStyle = '#1b2a10'; g.font = '600 20px "IBM Plex Mono",monospace'; g.textAlign = 'right'; g.fillText(shown + ' s', sx + 48, sy + 151); g.textAlign = 'left';
      g.fillStyle = '#222'; g.font = '600 11px sans-serif'; g.fillText(gate ? 'PHOTOGATE TIMER' : 'STOPWATCH', sx - 54, sy + 176);
      g.fillStyle = '#2b2f36'; g.fillRect(sx - 54, sy + 200, 108, 54); g.fillStyle = '#7fd36b'; g.font = '600 28px "IBM Plex Mono",monospace'; g.textAlign = 'right'; g.fillText(String(Math.max(0, S.count)), sx + 46, sy + 238); g.textAlign = 'left'; g.fillStyle = '#9fb3c8'; g.font = '10px sans-serif'; g.fillText('OSCILLATIONS COUNTED', sx - 50, sy + 214);
      if (!S.run) { g.fillStyle = 'rgba(0,0,0,.45)'; g.font = '600 13px sans-serif'; g.fillText('Tap the ' + (spring ? 'mass' : 'bob') + ' or press Start to release it', 20, 24); }
    }

    function tick(dt) {
      if (S.run) {
        var p = P(), prev = S.t; S.t += dt;
        /* downward passes through the middle: at T/4, 5T/4, ... */
        var c0 = Math.floor((prev - p.T / 4) / p.T) + 1, c1 = Math.floor((S.t - p.T / 4) / p.T) + 1;
        if (S.t >= p.T / 4) { var nc = Math.max(0, c1 - 1); if (c1 > c0 && S.t >= p.T / 4) S.flash = 0.8; S.count = nc; }
        var gate = $(root, '[data-k="ins"]').value === 'gate';
        if (gate) { var t0 = p.T / 4; if (S.t >= t0) { var tt = Math.min(S.t - t0, S.N * p.T); S.sw = tt; S.swOn = tt < S.N * p.T; S.swT = tt; if (tt >= S.N * p.T && !S.rec) { S.rec = true; $(root, '[data-a="rec"]').disabled = false; steps(); } } }
        else if (S.swOn) S.sw += dt;
      }
      if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 3);
      draw();
    }
    var last = 0; function frame(ts) { var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; tick(dt); requestAnimationFrame(frame); }

    function go() { if (S.run) { reset(); return; } reset(); S.run = true; $(root, '[data-a="go"]').textContent = 'Stop and reset'; steps(); }
    function swPress() {
      var gate = $(root, '[data-k="ins"]').value === 'gate'; if (gate || !S.run) return;
      if (!S.swOn && S.swT === 0) { S.swOn = true; S.press++; S.err0 = hum(S.press); S.sw = Math.max(0, S.err0 * 0); S.swT = 0.0001; $(root, '[data-a="sw"]').textContent = 'Stop stopwatch'; }
      else if (S.swOn) { S.swOn = false; S.press++; S.sw = Math.max(0, S.sw + hum(S.press) - S.err0); S.sw = Math.round(S.sw * 10) / 10; $(root, '[data-a="sw"]').textContent = 'Stopwatch stopped'; S.rec = true; $(root, '[data-a="rec"]').disabled = false; }
      steps();
    }
    function record() {
      var p = P(), t20 = S.sw, n = S.count || S.N, T = t20 / S.N, lab = window.AtlasLabs && window.AtlasLabs[cfg.module];
      if (!lab) return;
      if (spring) lab.addRow({ m: p.m, k: p.k, g: 9.8 }, { T: T, t20: t20, T2: T * T, x: 100 * p.m * 9.8 / p.k });
      else lab.addRow({ L: p.L * 100, A: p.th / Math.PI * 180, g: 9.8 }, { T: T, t20: t20, T2: T * T });
      var tog = document.querySelector('.lab-tog'); if (tog && tog.getAttribute('aria-expanded') !== 'true') tog.click();
      var lb = document.getElementById('lab-' + cfg.module); if (lb) lb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    root.addEventListener('click', function (e) { var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (a === 'go') go(); else if (a === 'sw') swPress(); else if (a === 'rec') record(); else if (a === 'rst') reset(); });
    root.addEventListener('input', function () { clampMax(); labels(); reset(); });
    cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; if (x > 440 && y > 60 && y < 250) swPress(); else if (!S.run) go(); });
    clampMax(); labels(); steps(); requestAnimationFrame(frame);
    return { state: S, P: P };
  }
  A.benchOsc = benchOsc;
})();
