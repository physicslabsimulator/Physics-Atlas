/* lab.js: the "Lab" bench shared by the sims.
   Atlas.lab({ module, title, inputs:[{k,label,unit,min,max,step,def,d}], outputs:[{k,label,unit,d}],
               measure(values) -> {outputKey: number}, note, instruments:[{n,lc}] })
   The learner picks one independent input (swept) and one dependent output, keeps the rest fixed,
   takes readings into a table, may add calculated columns, plots a graph by hand or automatically,
   and downloads a PDF (diagonal "Physics Atlas" watermark) or a saved-readings file. */
(function () {
  'use strict';
  var A = window.Atlas = window.Atlas || {};
  var SITE = 'Physics Atlas';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(v, d) { if (v == null || !isFinite(v)) return '-'; d = d == null ? 3 : d; var a = Math.abs(v); if (a !== 0 && (a >= 1e6 || a < 1e-3)) return v.toExponential(2); return (+v.toFixed(d)).toString(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CSS = '.lab-tog{font:600 14px var(--font-body);padding:10px 16px;border-radius:10px;border:1px solid var(--disc,var(--accent));background:var(--disc,var(--accent));color:#fff;cursor:pointer}' +
    '.lab-tog[aria-expanded=true]{background:transparent;color:var(--disc,var(--accent))}' +
    '.lab{margin-top:14px}.lab[hidden]{display:none}.lab h3{font:700 15px var(--font-display);margin:16px 0 6px}' +
    '.lab-row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin:6px 0}.lab label{font-size:12.5px;color:var(--ink-2);display:flex;flex-direction:column;gap:3px}' +
    '.lab select,.lab input[type=number],.lab input[type=text]{font:14px var(--font-mono);padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);min-width:0;width:110px}.lab select{width:100%;max-width:360px;text-overflow:ellipsis}.lab-row>label{max-width:100%;min-width:0}' +
    '.lab button.b{font:600 13px var(--font-body);padding:8px 12px;border-radius:9px;border:1px solid var(--line);background:var(--panel-2);color:var(--ink);cursor:pointer}' +
    '.lab button.b.p{background:var(--disc,var(--accent));border-color:var(--disc,var(--accent));color:#fff}.lab button.b:disabled{opacity:.45;cursor:default}' +
    '.lab-fixed{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.lab-tw{overflow-x:auto;border:1px solid var(--line);border-radius:10px}' +
    '.lab table{border-collapse:collapse;width:100%;font:13px var(--font-mono)}.lab th,.lab td{padding:6px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.lab th{background:var(--panel-2);font-weight:600}' +
    '.lab canvas{width:100%;max-width:640px;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--panel);touch-action:manipulation}' +
    '.lab .res{font:13px var(--font-mono);background:var(--panel-2);border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}.lab .hint{font-size:13px;color:var(--ink-2);margin:4px 0}.lab .err{color:var(--bad)}';

  function lsq(xs, ys) {
    var n = xs.length; if (n < 2) return null;
    var sx = 0, sy = 0, sxx = 0, sxy = 0, i; for (i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; }
    var den = n * sxx - sx * sx; if (Math.abs(den) < 1e-300) return null;
    var m = (n * sxy - sx * sy) / den, c = (sy - m * sx) / n, my = sy / n, st = 0, sr = 0;
    for (i = 0; i < n; i++) { st += Math.pow(ys[i] - my, 2); sr += Math.pow(ys[i] - (m * xs[i] + c), 2); }
    return { m: m, c: c, r2: st ? 1 - sr / st : 1 };
  }
  function niceStep(span, ticks) {
    var raw = span / ticks, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }

  /* custom calculated column: only numbers, column names a..z, + - * / ^ ( ) and a few functions */
  function compile(expr, names) {
    var s = String(expr).replace(/\^/g, '**'), allowed = /^[0-9a-zA-Z_+\-*\/().,\s]*$/;
    if (!allowed.test(s)) return null;
    var ids = s.match(/[A-Za-z_][A-Za-z_0-9]*/g) || [], ok = ['sqrt', 'sin', 'cos', 'tan', 'log', 'ln', 'exp', 'abs', 'pi'];
    for (var i = 0; i < ids.length; i++) if (names.indexOf(ids[i]) < 0 && ok.indexOf(ids[i]) < 0) return null;
    try {
      var f = new Function(names.concat(['sqrt', 'sin', 'cos', 'tan', 'log', 'ln', 'exp', 'abs', 'pi']).join(','), '"use strict";return (' + s + ');');
      return function (vals) { return f.apply(null, vals.concat([Math.sqrt, Math.sin, Math.cos, Math.tan, Math.log10, Math.log, Math.exp, Math.abs, Math.PI])); };
    } catch (e) { return null; }
  }

  /* ---------- a very small PDF writer (Helvetica, lines, text, rotated watermark) ---------- */
  function pdf(pages) {
    var objs = [], W = 595, H = 842;
    function add(s) { objs.push(s); return objs.length; }
    function pe(s) { return String(s).replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, function (c) { return { '\u03a9': 'ohm', '\u00b0': ' deg', '\u00b2': '^2', '\u00b3': '^3', '\u03bc': 'u', '\u00d7': 'x', '\u2212': '-', '\u00b1': '+/-', '\u03b8': 'theta', '\u03bb': 'lambda', '\u03c0': 'pi' }[c] || '?'; }); }
    var font = 1, bold = 2, catalog = 3, pagesObj = 4; objs.length = 4;
    objs[0] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
    objs[1] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';
    var kids = [];
    pages.forEach(function (p) {
      var c = '';
      /* diagonal watermark, repeated, drawn first so the data stays readable on top */
      var a = 45 * Math.PI / 180, cs = Math.cos(a).toFixed(4), sn = Math.sin(a).toFixed(4);
      [[110, 150], [300, 380], [150, 640], [380, 640], [60, 400]].forEach(function (pt) {
        c += 'q 0.88 g ' + cs + ' ' + sn + ' -' + sn + ' ' + cs + ' ' + pt[0] + ' ' + pt[1] + ' cm BT /F2 54 Tf 0 0 Td (' + SITE + ') Tj ET Q\n';
      });
      p.forEach(function (o) {
        if (o.t === 'text') c += 'BT /' + (o.b ? 'F2' : 'F1') + ' ' + (o.s || 10) + ' Tf ' + o.x + ' ' + (H - o.y) + ' Td (' + pe(o.v) + ') Tj ET\n';
        else if (o.t === 'line') c += (o.w || 0.6) + ' w ' + (o.g != null ? o.g + ' G ' : '0 G ') + o.x1 + ' ' + (H - o.y1) + ' m ' + o.x2 + ' ' + (H - o.y2) + ' l S\n';
        else if (o.t === 'dot') c += (o.col || '0.1 0.4 0.7') + ' rg ' + (o.x - 2.2) + ' ' + (H - o.y - 2.2) + ' 4.4 4.4 re f 0 g\n';
        else if (o.t === 'rect') c += '0.6 w ' + o.x + ' ' + (H - o.y - o.h) + ' ' + o.w + ' ' + o.h + ' re S\n';
      });
      var cid = add('<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream');
      kids.push(add('<< /Type /Page /Parent ' + pagesObj + ' 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Contents ' + cid + ' 0 R /Resources << /Font << /F1 ' + font + ' 0 R /F2 ' + bold + ' 0 R >> >> >>'));
    });
    objs[2] = '<< /Type /Catalog /Pages ' + pagesObj + ' 0 R >>';
    objs[3] = '<< /Type /Pages /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xr = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + catalog + ' 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    var u = new Uint8Array(out.length); for (var i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return new Blob([u], { type: 'application/pdf' });
  }
  function download(blob, name) { var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  /* ---------- the bench ---------- */
  function lab(cfg) {
    if (!document.getElementById('lab-css')) { var st = el('style'); st.id = 'lab-css'; st.textContent = CSS; document.head.appendChild(st); }
    var host = document.getElementById('simulate') || document.body;
    var tog = el('button', 'lab-tog', 'Open the Lab: take readings, tabulate and plot'); tog.type = 'button'; tog.setAttribute('aria-expanded', 'false');
    var root = el('div', 'lab panel'); root.hidden = true; root.id = 'lab-' + cfg.module;
    var wrap = el('div'); wrap.style.cssText = 'margin-top:14px'; wrap.appendChild(tog); wrap.appendChild(root); host.appendChild(wrap);
    tog.addEventListener('click', function () { var o = root.hidden; root.hidden = !o; tog.setAttribute('aria-expanded', String(o)); tog.textContent = o ? 'Close the Lab' : 'Open the Lab: take readings, tabulate and plot'; });

    var st = { ind: cfg.inputs[0].k, dep: cfg.outputs[0].k, fixed: {}, rows: [], cols: [], showGraph: false, mode: 'auto', man: { ox: 0, oy: 0, sx: 1, sy: 1, pts: [] }, inst: 0 };
    cfg.inputs.forEach(function (i) { st.fixed[i.k] = i.def; });
    var inp = function (k) { return cfg.inputs.filter(function (i) { return i.k === k; })[0]; };
    var outp = function (k) { return cfg.outputs.filter(function (o) { return o.k === k; })[0]; };

    function sensitive() { return cfg.instruments && cfg.instruments[st.inst]; }

    function take(xv) {
      var v = {}; cfg.inputs.forEach(function (i) { v[i.k] = st.fixed[i.k]; }); v[st.ind] = xv;
      var o = cfg.measure(v, sensitive()), row = { inp: v, out: o, shown: o };
      st.rows.push(row);
    }
    function xs() { return st.rows.map(function (r) { return r.inp[st.ind]; }); }
    function ys() { return st.rows.map(function (r) { return r.shown[st.dep]; }); }
    function names() { return [st.ind].concat(cfg.outputs.map(function (o) { return o.k; })).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
    function colVal(c, r) { var f = compile(c.expr, names()); if (!f) return NaN; var v = names().map(function (n) { return n === st.ind && r.inp[n] != null ? r.inp[n] : r.shown[n] != null ? r.shown[n] : r.inp[n]; }); try { return f(v); } catch (e) { return NaN; } }

    function pdfPages() {
      var p = [], y = 60, L = 50;
      p.push({ t: 'text', x: L, y: y, v: SITE + ' - ' + (cfg.title || 'Lab report'), s: 16, b: 1 }); y += 20;
      p.push({ t: 'text', x: L, y: y, v: 'Independent: ' + inp(st.ind).label + '    Dependent: ' + outp(st.dep).label + '    ' + new Date().toISOString().slice(0, 10), s: 9 }); y += 14;
      var fx = cfg.inputs.filter(function (i) { return i.k !== st.ind; }).map(function (i) { return i.label + ' = ' + fmt(st.fixed[i.k], i.d) + ' ' + (i.unit || ''); }).join(';  ');
      if (fx) { p.push({ t: 'text', x: L, y: y, v: 'Kept constant: ' + fx.slice(0, 110), s: 8.5 }); y += 14; }
      var heads = ['#', inp(st.ind).label + ' (' + (inp(st.ind).unit || '') + ')', outp(st.dep).label + ' (' + (outp(st.dep).unit || '') + ')'].concat(st.cols.map(function (c) { return c.name; }));
      var cw = 470 / (heads.length - 1), cx = function (i) { return i ? L + 30 + (i - 1) * cw : L; }; y += 6;
      heads.forEach(function (h, i) { p.push({ t: 'text', x: cx(i), y: y, v: h.slice(0, i ? Math.floor(cw / 4.4) : 3), s: 8.5, b: 1 }); }); y += 4;
      p.push({ t: 'line', x1: L, y1: y, x2: L + 500, y2: y }); y += 12;
      st.rows.forEach(function (r, n) {
        if (y > 440) return;
        var vals = [n + 1, fmt(r.inp[st.ind], inp(st.ind).d), fmt(r.shown[st.dep], outp(st.dep).d)].concat(st.cols.map(function (c) { return fmt(colVal(c, r), 4); }));
        vals.forEach(function (v, i) { p.push({ t: 'text', x: cx(i), y: y, v: String(v), s: 9 }); }); y += 13;
      });
      var X = xs(), Y = ys(), fit = lsq(X, Y);
      if (fit) { y = Math.max(y + 10, 0); p.push({ t: 'text', x: L, y: y, v: 'Least-squares line: y = ' + fmt(fit.m, 4) + ' x + ' + fmt(fit.c, 4) + '   (R^2 = ' + fmt(fit.r2, 4) + ')', s: 9, b: 1 }); y += 14; }
      var gy0 = 480, gx0 = 90, gw = 420, gh = 260;
      if (st.rows.length) {
        var xmin = Math.min.apply(null, X.concat(0)), xmax = Math.max.apply(null, X), ymin = Math.min.apply(null, Y.concat(0)), ymax = Math.max.apply(null, Y);
        if (xmax === xmin) xmax = xmin + 1; if (ymax === ymin) ymax = ymin + 1;
        var px = function (x) { return gx0 + (x - xmin) / (xmax - xmin) * gw; }, py = function (v) { return gy0 + gh - (v - ymin) / (ymax - ymin) * gh; };
        p.push({ t: 'rect', x: gx0, y: gy0, w: gw, h: gh });
        var sx = niceStep(xmax - xmin, 6), sy = niceStep(ymax - ymin, 6), t;
        for (t = Math.ceil(xmin / sx) * sx; t <= xmax + 1e-9; t += sx) { p.push({ t: 'line', x1: px(t), y1: gy0, x2: px(t), y2: gy0 + gh, g: 0.85 }); p.push({ t: 'text', x: px(t) - 8, y: gy0 + gh + 12, v: fmt(t, 3), s: 7.5 }); }
        for (t = Math.ceil(ymin / sy) * sy; t <= ymax + 1e-9; t += sy) { p.push({ t: 'line', x1: gx0, y1: py(t), x2: gx0 + gw, y2: py(t), g: 0.85 }); p.push({ t: 'text', x: gx0 - 34, y: py(t) + 3, v: fmt(t, 3), s: 7.5 }); }
        if (fit) p.push({ t: 'line', x1: px(xmin), y1: py(fit.m * xmin + fit.c), x2: px(xmax), y2: py(fit.m * xmax + fit.c), g: 0.4, w: 0.8 });
        X.forEach(function (x, i) { p.push({ t: 'dot', x: px(x), y: py(Y[i]) }); });
        p.push({ t: 'text', x: gx0 + gw / 2 - 40, y: gy0 + gh + 26, v: inp(st.ind).label + ' (' + (inp(st.ind).unit || '') + ')', s: 9 });
        p.push({ t: 'text', x: gx0, y: gy0 - 6, v: outp(st.dep).label + ' (' + (outp(st.dep).unit || '') + ') against ' + inp(st.ind).label, s: 9, b: 1 });
      }
      p.push({ t: 'text', x: L, y: 800, v: 'Made with ' + SITE + ' (physicslabsimulator.github.io/Physics-Atlas): a free digital physics lab.', s: 8 });
      return [p];
    }

    function render() {
      var h = '';
      h += '<h3>1. Choose what to vary and what to measure</h3><div class="lab-row">' +
        '<label>Independent variable (you change it)<select id="l-ind">' + cfg.inputs.map(function (i) { return '<option value="' + i.k + '"' + (i.k === st.ind ? ' selected' : '') + '>' + esc(i.label) + (i.unit ? ' (' + esc(i.unit) + ')' : '') + '</option>'; }).join('') + '</select></label>' +
        '<label>Dependent variable (you measure it)<select id="l-dep">' + cfg.outputs.map(function (o) { return '<option value="' + o.k + '"' + (o.k === st.dep ? ' selected' : '') + '>' + esc(o.label) + (o.unit ? ' (' + esc(o.unit) + ')' : '') + '</option>'; }).join('') + '</select></label>';
      if (cfg.instruments && cfg.instruments.length) h += '<label>Instrument<select id="l-ins">' + cfg.instruments.map(function (q, i) { return '<option value="' + i + '"' + (i === st.inst ? ' selected' : '') + '>' + esc(q.n) + (q.lc ? ' (least count ' + q.lc + ')' : '') + '</option>'; }).join('') + '</select></label>';
      h += '</div><h3>2. Everything else is held constant</h3><div class="lab-fixed">';
      cfg.inputs.filter(function (i) { return i.k !== st.ind; }).forEach(function (i) {
        h += '<label>' + esc(i.label) + (i.unit ? ' (' + esc(i.unit) + ')' : '') + '<input type="number" data-fx="' + i.k + '" value="' + st.fixed[i.k] + '" min="' + i.min + '" max="' + i.max + '" step="' + i.step + '"></label>';
      });
      var I = inp(st.ind);
      h += '</div><h3>3. Take readings</h3><div class="lab-row"><label>' + esc(I.label) + (I.unit ? ' (' + esc(I.unit) + ')' : '') + '<input type="number" id="l-x" value="' + (st.nextx != null ? st.nextx : I.def) + '" min="' + I.min + '" max="' + I.max + '" step="' + I.step + '"></label>' +
        '<button class="b p" id="l-take" type="button">Take reading</button>' +
        '<button class="b" id="l-sweep" type="button">Take 8 readings across the range</button><button class="b" id="l-clear" type="button">Clear table</button></div>';
      h += '<p class="hint" id="l-msg"></p>';
      var th = '<tr><th>#</th><th>' + esc(I.label) + (I.unit ? ', ' + esc(I.unit) : '') + '</th><th>' + esc(outp(st.dep).label) + (outp(st.dep).unit ? ', ' + esc(outp(st.dep).unit) : '') + '</th>' + st.cols.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr>';
      var tb = st.rows.map(function (r, n) { return '<tr><td>' + (n + 1) + '</td><td>' + fmt(r.inp[st.ind], I.d) + '</td><td>' + fmt(r.shown[st.dep], outp(st.dep).d) + '</td>' + st.cols.map(function (c) { return '<td>' + fmt(colVal(c, r), 4) + '</td>'; }).join('') + '</tr>'; }).join('');
      h += '<div class="lab-tw"><table>' + th + (tb || '<tr><td colspan="' + (3 + st.cols.length) + '" style="text-align:left">No readings yet.</td></tr>') + '</table></div>';
      h += '<h3>4. Calculate</h3><div class="lab-row"><label>New column name<input type="text" id="l-cn" placeholder="e.g. T2"></label><label>Formula using ' + names().join(', ') + '<input type="text" id="l-ce" placeholder="e.g. ' + st.dep + '^2" style="width:190px"></label><button class="b" id="l-addc" type="button">Add column</button></div><p class="hint err" id="l-cerr"></p>';
      var X = xs(), Y = ys(), fit = lsq(X, Y), res = '';
      if (Y.length) { var mean = Y.reduce(function (a, b) { return a + b; }, 0) / Y.length; res += 'Mean of ' + esc(outp(st.dep).label) + ' = ' + fmt(mean, 4) + '<br>'; }
      if (fit) res += 'Best-fit line: ' + esc(outp(st.dep).label) + ' = ' + fmt(fit.m, 4) + ' x ' + esc(I.label) + ' + ' + fmt(fit.c, 4) + '&nbsp; (R&sup2; = ' + fmt(fit.r2, 4) + ')<br>Slope = ' + fmt(fit.m, 4) + ', intercept = ' + fmt(fit.c, 4);
      if (res) h += '<div class="res">' + res + '</div>';
      h += '<h3>5. Graph (only when you ask for it)</h3><div class="lab-row"><button class="b" id="l-gtog" type="button">' + (st.showGraph ? 'Hide the graph' : 'Show the graph') + '</button>';
      if (st.showGraph) h += '<button class="b' + (st.mode === 'auto' ? ' p' : '') + '" id="l-mauto" type="button">Plot automatically</button><button class="b' + (st.mode === 'man' ? ' p' : '') + '" id="l-mman" type="button">Plot by hand</button>';
      h += '</div>';
      if (st.showGraph) {
        if (st.mode === 'man') {
          var m = st.man;
          h += '<p class="hint">Choose where the origin sits and the scale of each axis, then click Plot next point to place your readings one by one.</p><div class="lab-row">' +
            '<label>x at origin<input type="number" id="m-ox" value="' + m.ox + '"></label><label>y at origin<input type="number" id="m-oy" value="' + m.oy + '"></label>' +
            '<label>x per grid square<input type="number" id="m-sx" value="' + m.sx + '"></label><label>y per grid square<input type="number" id="m-sy" value="' + m.sy + '"></label>' +
            '<button class="b" id="m-next" type="button">Plot next point (' + m.pts.length + ' of ' + st.rows.length + ')</button><button class="b" id="m-all" type="button">Plot all</button><button class="b" id="m-clr" type="button">Clear points</button></div>';
        }
        h += '<canvas id="l-cv" width="640" height="420" aria-label="Graph of the readings"></canvas>';
      }
      h += '<h3>6. Keep your data</h3><div class="lab-row"><button class="b p" id="l-pdf" type="button">Download the lab report (PDF)</button><button class="b" id="l-save" type="button">Save the readings (file)</button><button class="b" id="l-load" type="button">Open saved readings</button><input type="file" id="l-file" accept=".json,application/json" hidden></div>';
      if (cfg.note) h += '<p class="hint">' + esc(cfg.note) + '</p>';
      root.innerHTML = h;
      bind(); if (st.showGraph) drawGraph();
    }

    function drawGraph() {
      var cv = root.querySelector('#l-cv'), g = cv.getContext('2d'), W = cv.width, Hh = cv.height, mL = 64, mB = 46, mT = 22, mR = 18;
      var cs = getComputedStyle(document.body), ink = cs.getPropertyValue('--ink').trim() || '#111', grid = cs.getPropertyValue('--grid').trim() || '#ddd', acc = cs.getPropertyValue('--disc').trim() || '#0a7e8c';
      if (acc.indexOf('var(') === 0) acc = cs.getPropertyValue('--accent').trim() || '#0a7e8c';
      g.clearRect(0, 0, W, Hh); g.font = '12px monospace'; g.fillStyle = ink; g.strokeStyle = grid; g.lineWidth = 1;
      var X = xs(), Y = ys(), I = inp(st.ind), D = outp(st.dep), xmin, xmax, ymin, ymax, pts;
      if (st.mode === 'man') {
        var m = st.man, gx = +m.sx || 1, gy = +m.sy || 1; xmin = +m.ox; ymin = +m.oy; xmax = xmin + gx * 10; ymax = ymin + gy * 8; pts = m.pts.map(function (i) { return [X[i], Y[i]]; });
      } else {
        xmin = Math.min.apply(null, X.concat(0)); xmax = Math.max.apply(null, X.length ? X : [1]); ymin = Math.min.apply(null, Y.concat(0)); ymax = Math.max.apply(null, Y.length ? Y : [1]);
        if (xmax === xmin) xmax = xmin + 1; if (ymax === ymin) ymax = ymin + 1; xmax += (xmax - xmin) * 0.04; ymax += (ymax - ymin) * 0.06; pts = X.map(function (x, i) { return [x, Y[i]]; });
      }
      var px = function (x) { return mL + (x - xmin) / (xmax - xmin) * (W - mL - mR); }, py = function (v) { return Hh - mB - (v - ymin) / (ymax - ymin) * (Hh - mB - mT); };
      var sx = st.mode === 'man' ? (+st.man.sx || 1) : niceStep(xmax - xmin, 8), sy = st.mode === 'man' ? (+st.man.sy || 1) : niceStep(ymax - ymin, 6), t;
      g.textAlign = 'center';
      for (t = Math.ceil(xmin / sx - 1e-9) * sx; t <= xmax + 1e-9; t += sx) { g.beginPath(); g.moveTo(px(t), mT); g.lineTo(px(t), Hh - mB); g.stroke(); g.fillText(fmt(t, 3), px(t), Hh - mB + 15); }
      g.textAlign = 'right';
      for (t = Math.ceil(ymin / sy - 1e-9) * sy; t <= ymax + 1e-9; t += sy) { g.beginPath(); g.moveTo(mL, py(t)); g.lineTo(W - mR, py(t)); g.stroke(); g.fillText(fmt(t, 3), mL - 6, py(t) + 4); }
      g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(mL, mT); g.lineTo(mL, Hh - mB); g.lineTo(W - mR, Hh - mB); g.stroke();
      g.textAlign = 'center'; g.fillText(I.label + (I.unit ? ' (' + I.unit + ')' : ''), (mL + W - mR) / 2, Hh - 8);
      g.save(); g.translate(14, (mT + Hh - mB) / 2); g.rotate(-Math.PI / 2); g.fillText(D.label + (D.unit ? ' (' + D.unit + ')' : ''), 0, 0); g.restore();
      var fit = st.mode === 'auto' ? lsq(X, Y) : null;
      if (fit) { g.strokeStyle = acc; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(px(xmin), py(fit.m * xmin + fit.c)); g.lineTo(px(xmax), py(fit.m * xmax + fit.c)); g.stroke(); g.setLineDash([]); }
      g.fillStyle = acc; pts.forEach(function (p) { if (p[0] < xmin || p[0] > xmax || p[1] < ymin || p[1] > ymax) return; g.beginPath(); g.arc(px(p[0]), py(p[1]), 4, 0, 7); g.fill(); });
      if (st.mode === 'man' && pts.some(function (p) { return p[0] > xmax || p[1] > ymax; })) { g.fillStyle = ink; g.textAlign = 'left'; g.fillText('Some points lie off this scale: choose a larger scale.', mL + 8, mT + 14); }
    }

    function bind() {
      var q = function (s) { return root.querySelector(s); };
      var on = function (s, ev, f) { var e = q(s); if (e) e.addEventListener(ev, f); };
      on('#l-ind', 'change', function (e) { st.ind = e.target.value; st.rows = []; st.man.pts = []; st.nextx = null; render(); });
      on('#l-dep', 'change', function (e) { st.dep = e.target.value; st.man.pts = []; render(); });
      on('#l-ins', 'change', function (e) { st.inst = +e.target.value; render(); });
      Array.prototype.forEach.call(root.querySelectorAll('[data-fx]'), function (e) { e.addEventListener('change', function () { var i = inp(e.dataset.fx), v = parseFloat(e.value); if (isFinite(v)) st.fixed[i.k] = Math.min(i.max, Math.max(i.min, v)); st.rows = []; st.man.pts = []; render(); }); });
      function msg(t) { q('#l-msg').textContent = t; }
      on('#l-take', 'click', function () { var I = inp(st.ind), v = parseFloat(q('#l-x').value); if (!isFinite(v) || v < I.min || v > I.max) { msg('Enter a value between ' + I.min + ' and ' + I.max + '.'); return; } take(v); st.nextx = Math.min(I.max, +(v + I.step * 5).toFixed(6)); render(); });
      on('#l-sweep', 'click', function () { var I = inp(st.ind); for (var i = 0; i < 8; i++) take(+(I.min + (I.max - I.min) * i / 7).toFixed(6)); render(); });
      on('#l-clear', 'click', function () { st.rows = []; st.man.pts = []; render(); });
      on('#l-addc', 'click', function () { var n = q('#l-cn').value.trim() || 'col', e = q('#l-ce').value.trim(); if (!compile(e, names())) { q('#l-cerr').textContent = 'That formula is not valid. Use the names shown, numbers, + - * / ^ and brackets.'; return; } st.cols.push({ name: n, expr: e }); render(); });
      on('#l-gtog', 'click', function () { st.showGraph = !st.showGraph; render(); });
      on('#l-mauto', 'click', function () { st.mode = 'auto'; render(); });
      on('#l-mman', 'click', function () { st.mode = 'man'; render(); });
      ['ox', 'oy', 'sx', 'sy'].forEach(function (k) { on('#m-' + k, 'change', function (e) { var v = parseFloat(e.target.value); if (isFinite(v) && ((k !== 'sx' && k !== 'sy') || v > 0)) st.man[k] = v; render(); }); });
      on('#m-next', 'click', function () { if (st.man.pts.length < st.rows.length) st.man.pts.push(st.man.pts.length); render(); });
      on('#m-all', 'click', function () { st.man.pts = st.rows.map(function (r, i) { return i; }); render(); });
      on('#m-clr', 'click', function () { st.man.pts = []; render(); });
      on('#l-pdf', 'click', function () { download(pdf(pdfPages()), (cfg.module || 'lab') + '-lab-report.pdf'); });
      on('#l-save', 'click', function () { download(new Blob([JSON.stringify({ site: SITE, module: cfg.module, ind: st.ind, dep: st.dep, fixed: st.fixed, rows: st.rows, cols: st.cols })], { type: 'application/json' }), (cfg.module || 'lab') + '-readings.json'); });
      on('#l-load', 'click', function () { q('#l-file').click(); });
      on('#l-file', 'change', function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var d = JSON.parse(r.result); if (d.module !== cfg.module) { msg('These readings are from a different experiment.'); return; } st.ind = d.ind; st.dep = d.dep; st.fixed = d.fixed; st.rows = d.rows; st.cols = d.cols || []; st.man.pts = []; render(); } catch (x) { msg('That file could not be read.'); } }; r.readAsText(f); });
    }
    render();
    var handle = { state: st, render: render, take: take, addRow: function (inp, out) { st.rows.push({ inp: inp, out: out, shown: out }); render(); } };
    window.AtlasLabs = window.AtlasLabs || {}; window.AtlasLabs[cfg.module] = handle;
    return handle;
  }
  A.lab = lab;
  A.labTools = { lsq: lsq, pdf: pdf, compile: compile };
})();
