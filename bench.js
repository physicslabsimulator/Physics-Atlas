/* bench.js: a small framework for live experiment benches.
   Atlas.bench({ module, intro, W, H, controls, buttons, steps, init, tick, draw, act, tap, record })
   It builds the panel (canvas, buttons, controls, step list, message line), runs the animation loop,
   passes taps on the canvas to the experiment, and sends recorded readings to the Lab table. */
(function () {
  'use strict';
  var A = window.Atlas = window.Atlas || {};
  var CSS = '.bn{margin:0 0 16px}.bn canvas{width:100%;height:auto;border-radius:10px;background:#d8d1c3;display:block;touch-action:manipulation}' +
    '.bn .r{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;margin:10px 0}.bn label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--ink-2);min-width:0}' +
    '.bn select{font:500 14px var(--font-body);padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink);max-width:100%}' +
    '.bn input[type=range]{width:min(230px,100%)}.bn output{font:500 13px var(--font-mono);color:var(--ink)}' +
    '.bn .btn{min-height:44px;padding:8px 16px;font-size:15px}.bn .big{background:var(--disc,var(--accent));border-color:var(--disc,var(--accent));color:#fff;font-weight:600}' +
    '.bn .msg{font-size:13.5px;color:var(--ink-2);margin:4px 0}.bn .msg b{color:var(--ink)}.bn ol{margin:6px 0 0;padding-left:20px;font-size:13.5px;color:var(--ink-2)}.bn ol li.d{color:var(--ok);font-weight:600}';
  function bench(cfg) {
    if (!document.getElementById('bn-css')) { var st = document.createElement('style'); st.id = 'bn-css'; st.textContent = CSS; document.head.appendChild(st); }
    var host = document.getElementById('simulate'), W = cfg.W || 640, H = cfg.H || 520;
    var root = document.createElement('div'); root.className = 'bn panel'; root.id = 'bench';
    var h = '<h2 class="eyebrow">The experiment bench</h2><p class="msg">' + cfg.intro + '</p><canvas width="' + W + '" height="' + H + '" aria-label="Experiment bench"></canvas><p class="msg" id="bn-msg" aria-live="polite"></p><div class="r">';
    cfg.buttons.forEach(function (b) { h += '<button class="btn' + (b.primary ? ' big' : '') + '" data-a="' + b.id + '" type="button">' + b.label + '</button>'; });
    h += '</div><div class="r">';
    cfg.controls.forEach(function (c) {
      if (c.type === 'select') h += '<label>' + c.label + '<select data-k="' + c.k + '">' + c.opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(c.def) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      else h += '<label>' + c.label + '<output data-o="' + c.k + '"></output><input type="range" data-k="' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.def + '"></label>';
    });
    h += '</div><ol>' + cfg.steps.map(function (s, i) { return '<li data-s="' + i + '">' + s + '</li>'; }).join('') + '</ol>';
    root.innerHTML = h;
    var after = host.querySelector('header.top'); if (after && after.nextSibling) host.insertBefore(root, after.nextSibling); else host.insertBefore(root, host.firstChild);
    var cv = root.querySelector('canvas'), g = cv.getContext('2d'), S = { done: {} };
    function P() { var p = {}; cfg.controls.forEach(function (c) { var e = root.querySelector('[data-k="' + c.k + '"]'); p[c.k] = c.type === 'select' ? e.value : +e.value; }); return p; }
    function labels() { var p = P(); cfg.controls.forEach(function (c) { if (c.type === 'select') return; var o = root.querySelector('[data-o="' + c.k + '"]'); o.textContent = c.fmt ? c.fmt(p[c.k], p) : p[c.k]; }); }
    function steps() { Array.prototype.forEach.call(root.querySelectorAll('li'), function (li, i) { li.className = S.done[i] ? 'd' : ''; }); }
    var api = {
      msg: function (t) { root.querySelector('#bn-msg').innerHTML = t || ''; },
      done: function (i) { S.done[i] = true; steps(); },
      reset: function () { S = { done: {} }; cfg.init(S, P(), api); api.msg(''); steps(); },
      row: function (inp, out) { var lab = window.AtlasLabs && window.AtlasLabs[cfg.module]; if (!lab) return; lab.addRow(inp, out); var tog = document.querySelector('.lab-tog'); if (tog && tog.getAttribute('aria-expanded') !== 'true') tog.click(); api.msg('Reading recorded in the Lab table below.'); },
      btn: function (id, label) { var b = root.querySelector('[data-a="' + id + '"]'); if (b && label != null) b.textContent = label; return b; }
    };
    cfg.init(S, P(), api);
    root.addEventListener('click', function (e) { var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (a) { if (a === 'rst') api.reset(); else cfg.act(a, S, P(), api); steps(); } });
    root.addEventListener('input', function (e) { labels(); if (cfg.onControl) cfg.onControl(e.target.getAttribute('data-k'), S, P(), api); });
    cv.addEventListener('click', function (e) { if (!cfg.tap) return; var r = cv.getBoundingClientRect(); cfg.tap((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, S, P(), api); steps(); });
    labels(); steps();
    var last = 0; function frame(ts) { var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; var p = P(); cfg.tick && cfg.tick(S, dt, p, api); cfg.draw(g, S, p, W, H); requestAnimationFrame(frame); } requestAnimationFrame(frame);
    return { S: S, api: api };
  }
  /* shared drawing helpers */
  bench.table = function (g, W, H) { var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#e2dccf'); bg.addColorStop(1, '#c9c1b0'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = '#8c8372'; g.fillRect(0, H - 40, W, 40); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, H - 40, W, 3); };
  bench.lcd = function (g, x, y, w, h, txt, fs) { g.fillStyle = '#9bb083'; g.fillRect(x, y, w, h); g.strokeStyle = '#222'; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); g.fillStyle = '#1b2a10'; g.font = '600 ' + (fs || Math.floor(h * 0.6)) + 'px "IBM Plex Mono",monospace'; g.textAlign = 'right'; g.fillText(txt, x + w - 8, y + h * 0.72); g.textAlign = 'left'; };
  bench.label = function (g, t, x, y, col, size) { g.fillStyle = col || '#222'; g.font = (size || 11) + 'px sans-serif'; g.fillText(t, x, y); };
  A.bench = bench;
})();
