// Call of the Dropbear: the dropping Dropbear, the diagnosis roller and the handout viewer.
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Quarantine tape: repeat the text so the scroll loops without a gap.
  var tape = document.querySelector('.tape span');
  if (tape) tape.textContent += tape.textContent;

  // The Dropbear drops once, a few seconds after the page loads, and again whenever it is clicked.
  var hero = document.querySelector('.hero');
  var drop = document.getElementById('drop');
  if (hero && drop && !reduce) {
    var dropNow = function () {
      var h = hero.offsetHeight, d = drop.offsetHeight;
      drop.style.setProperty('--land', Math.max(120, Math.round(h - d * 0.8)) + 'px');
      drop.classList.remove('falling');
      void drop.offsetWidth;
      drop.classList.add('falling');
      setTimeout(function () {
        hero.classList.remove('thud'); void hero.offsetWidth; hero.classList.add('thud');
      }, 3400 * 0.16);
    };
    drop.addEventListener('click', dropNow);
    drop.addEventListener('animationend', function () { drop.classList.remove('falling'); });
    setTimeout(function () { if (window.scrollY < hero.offsetHeight / 2) dropNow(); }, 2600);
  }

  // Medical Officer's Diagnosis: roll 1D100 (00 counts as 100).
  var btn = document.getElementById('rollBtn');
  var out = document.getElementById('rollOut');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.diag tbody tr'));
  var rowFor = function (n) {
    return rows.filter(function (r) { return n >= +r.dataset.lo && n <= +r.dataset.hi; })[0];
  };
  var show = function (n) {
    rows.forEach(function (r) { r.classList.remove('hit', 'flick'); });
    var r = rowFor(n);
    r.classList.add('hit');
    var name = r.cells[1].firstChild.textContent.trim();
    var note = r.querySelector('small').textContent;
    var num = n === 100 ? '00' : (n < 10 ? '0' + n : '' + n);
    out.textContent = 'Rolled ' + num + ': ' + name + ' (' + note + ').';
  };
  if (btn && out && rows.length) {
    btn.addEventListener('click', function () {
      var buf = new Uint32Array(1);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      var n = (buf[0] % 100) + 1;
      if (reduce) { show(n); return; }
      btn.disabled = true;
      var i = 0, steps = 10;
      var tick = function () {
        if (i >= steps) { btn.disabled = false; show(n); return; }
        rows.forEach(function (r) { r.classList.remove('hit', 'flick'); });
        rows[Math.floor(Math.random() * rows.length)].classList.add('flick');
        out.textContent = 'Rolling…';
        i++;
        setTimeout(tick, 50 + i * 12);
      };
      tick();
    });
  }

  // Handout viewer.
  var viewer = document.getElementById('viewer');
  var sheets = Array.prototype.slice.call(document.querySelectorAll('.sheet'));
  if (viewer && viewer.showModal && sheets.length) {
    var img = document.getElementById('viewerImg');
    var title = document.getElementById('viewerTitle');
    var at = 0;
    var open = function (i) {
      at = (i + sheets.length) % sheets.length;
      var s = sheets[at], src = s.querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      title.textContent = s.dataset.title || src.alt;
      if (!viewer.open) viewer.showModal();
    };
    sheets.forEach(function (s, i) { s.addEventListener('click', function () { open(i); }); });
    document.getElementById('viewerClose').addEventListener('click', function () { viewer.close(); });
    document.getElementById('viewerPrev').addEventListener('click', function () { open(at - 1); });
    document.getElementById('viewerNext').addEventListener('click', function () { open(at + 1); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer || e.target.classList.contains('viewer-stage')) viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') open(at - 1);
      else if (e.key === 'ArrowRight') open(at + 1);
    });
  }
})();
