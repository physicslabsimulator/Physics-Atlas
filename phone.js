/* phone.js: makes every drawing fit a phone screen and lets it open full screen.
   - drawings shrink to the width of the screen instead of scrolling sideways
   - a button on each drawing opens it full screen; turning the phone sideways enlarges it further */
(function () {
  'use strict';
  var narrow = function () { return window.matchMedia('(max-width: 820px)').matches; };
  var css = '@media (max-width:900px){#simulate canvas,.panel canvas{width:100%!important;max-width:100%!important;height:auto!important}' +
    '.cvwrap.scrollx{overflow:visible!important}.scrollnote{display:none!important}.stage svg,.plot svg,.cvwrap svg{max-width:100%;height:auto}}' +
    '.at-zwrap{position:relative}.at-zoom{position:absolute;right:8px;top:8px;z-index:3;width:44px;height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.5);background:rgba(10,20,30,.72);color:#fff;font:600 20px/1 sans-serif;cursor:pointer}' +
    '.at-zoom-x{position:fixed;right:12px;top:12px;z-index:100001;min-width:92px;height:48px;border-radius:12px;border:0;background:#fff;color:#111;font:700 16px sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.5)}' +
    '.at-full-bg{position:fixed;inset:0;background:#05080c;z-index:100000}.at-full-hint{position:fixed;left:0;right:0;bottom:10px;text-align:center;color:#9fb3c8;font:13px sans-serif;z-index:100001}' +
    'canvas.at-full{position:fixed!important;z-index:100002;margin:0!important;border-radius:0!important;max-width:none!important}body.at-lock{overflow:hidden}' +
    '@media (min-width:901px) and (pointer:fine){.at-zoom{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var cur = null, bg = null, xb = null, hint = null;
  function fit() {
    if (!cur) return;
    var vw = window.innerWidth, vh = window.innerHeight, ar = cur.width / cur.height, w = vw, h = w / ar;
    if (h > vh - 56) { h = vh - 56; w = h * ar; }
    cur.style.width = w + 'px'; cur.style.height = h + 'px'; cur.style.left = (vw - w) / 2 + 'px'; cur.style.top = (vh - h) / 2 + 'px';
    hint.textContent = vw < vh ? 'Turn your phone sideways for a bigger view.' : 'Tap Close when you are done.';
  }
  function open(c) {
    cur = c; bg = document.createElement('div'); bg.className = 'at-full-bg'; document.body.appendChild(bg);
    xb = document.createElement('button'); xb.className = 'at-zoom-x'; xb.type = 'button'; xb.textContent = 'Close'; document.body.appendChild(xb);
    hint = document.createElement('div'); hint.className = 'at-full-hint'; document.body.appendChild(hint);
    c.classList.add('at-full'); document.body.classList.add('at-lock'); fit();
    xb.addEventListener('click', close);
  }
  function close() {
    if (!cur) return; cur.classList.remove('at-full'); cur.style.width = cur.style.height = cur.style.left = cur.style.top = '';
    [bg, xb, hint].forEach(function (e) { if (e) e.remove(); }); document.body.classList.remove('at-lock'); cur = null;
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 250); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  function wrap(c) {
    if (c.dataset.zoomed || c.width < 200) return; c.dataset.zoomed = '1';
    var par = c.parentNode, w = document.createElement('div'); w.className = 'at-zwrap'; par.insertBefore(w, c); w.appendChild(c);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'at-zoom'; b.setAttribute('aria-label', 'Open this drawing full screen'); b.textContent = '⤢'; w.appendChild(b);
    b.addEventListener('click', function () { open(c); });
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('#simulate canvas, #bench canvas'), wrap); }
  if (document.readyState !== 'loading') setTimeout(scan, 0); document.addEventListener('DOMContentLoaded', function () { setTimeout(scan, 0); });
  window.addEventListener('load', function () { setTimeout(scan, 300); setTimeout(scan, 1500); });
})();
