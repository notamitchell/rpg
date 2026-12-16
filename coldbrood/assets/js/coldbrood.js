// Cold Brood: page effects. Each block runs only when its section is on the page.
var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hero parallax: as the page scrolls, the moon sinks behind the horizon while the cicada lifts off it and hangs in the sky.
(function () {
  var moon = document.getElementById('moon'), hero = document.querySelector('.hero');
  if (!moon || !hero || still) return;
  var ticking = false;
  function update() {
    ticking = false;
    var y = Math.min(window.scrollY, hero.offsetHeight);
    moon.style.setProperty('--moon-y', (y * 1.2).toFixed(1) + 'px');
    moon.style.setProperty('--cicada-y', (y * -0.45).toFixed(1) + 'px');
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// Ken Burns panoramas: each .kb pans and zooms between the shots in data-shots [x, y, zoom, x2, y2, zoom2, seconds].
(function () {
  var GAP = 2.5;
  [].forEach.call(document.querySelectorAll('.kb[data-shots]'), function (box) {
    var img = box.querySelector('img');
    if (!img || !img.animate) return;
    var SHOTS = JSON.parse(box.dataset.shots), anim = null;
    function cam(x, y, z, W, H, iw, ih) {
      var s = Math.max(W / iw, H / ih) * z;
      var tx = Math.min(0, Math.max(W - iw * s, W / 2 - x * iw * s));
      var ty = Math.min(0, Math.max(H - ih * s, H / 2 - y * ih * s));
      return 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    }
    function build() {
      var iw = img.naturalWidth, ih = img.naturalHeight, W = box.clientWidth, H = box.clientHeight;
      if (!iw || !W) return;
      img.style.width = iw + 'px'; img.style.height = ih + 'px';
      var total = 0, t = 0, frames = [];
      SHOTS.forEach(function (k) { total += k[6] + GAP; });
      SHOTS.forEach(function (k) {
        frames.push({ transform: cam(k[0], k[1], k[2], W, H, iw, ih), offset: t / total, easing: 'ease-in-out' });
        t += k[6];
        frames.push({ transform: cam(k[3], k[4], k[5], W, H, iw, ih), offset: t / total, easing: 'ease-in-out' });
        t += GAP;
      });
      frames.push({ transform: frames[0].transform, offset: 1 });
      var at = anim ? anim.currentTime : 0;
      if (anim) anim.cancel();
      if (still) { img.style.transform = frames[0].transform; return; }
      anim = img.animate(frames, { duration: total * 1000, iterations: Infinity });
      anim.currentTime = at || 0;
    }
    if (img.complete && img.naturalWidth) build(); else img.addEventListener('load', build);
    window.addEventListener('resize', build);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
      if (anim) { if (e[0].isIntersecting) anim.play(); else anim.pause(); }
    }).observe(box);
  });
})();

// Missing pet posters: each one collected adds 1 to Science (Geography – Ballarat).
(function () {
  var board = document.getElementById('board'); if (!board) return;
  var posters = board.querySelectorAll('.poster'), out = document.getElementById('skill'), bar = document.getElementById('skillBar');
  function update() {
    var n = board.querySelectorAll('.poster[aria-pressed="true"]').length;
    out.textContent = n + '%';
    bar.style.width = (n / posters.length * 100) + '%';
  }
  [].forEach.call(posters, function (p) {
    p.addEventListener('click', function () {
      p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      update();
    });
  });
})();

// "A RAT": lift Holmes's hand off the map.
(function () {
  var map = document.getElementById('ratMap'), btn = document.getElementById('ratBtn'); if (!map || !btn) return;
  var word = document.getElementById('ratWord');
  btn.addEventListener('click', function () {
    var up = map.classList.toggle('lifted');
    btn.textContent = up ? 'Cover it again' : 'Raise your hand';
    btn.setAttribute('aria-pressed', up);
    word.setAttribute('aria-label', up ? 'BALLARAT' : 'A RAT');
  });
})();

// Perpetual winter: roll 1D10 on the weather table.
(function () {
  var btn = document.getElementById('rollBtn'); if (!btn) return;
  var die = document.getElementById('die'), out = document.getElementById('rollOut');
  var rows = document.querySelectorAll('#weather tbody tr');
  btn.addEventListener('click', function () {
    var n = 1 + Math.floor(Math.random() * 10);
    die.classList.remove('spin'); void die.offsetWidth; if (!still) die.classList.add('spin');
    die.textContent = n;
    [].forEach.call(rows, function (r) {
      var lo = +r.dataset.lo, hi = +(r.dataset.hi || r.dataset.lo), hit = n >= lo && n <= hi;
      r.classList.toggle('hit', hit);
      if (hit) out.innerHTML = '<b>' + r.cells[1].textContent + '.</b> ' + r.cells[2].textContent + ' ' + r.cells[3].textContent;
    });
  });
})();

// Handout viewer
(function () {
  var dlg = document.getElementById('viewer');
  if (!dlg || !dlg.showModal) return;
  var img = document.getElementById('viewerImg'), title = document.getElementById('viewerTitle'), count = document.getElementById('viewerCount'), stage = document.getElementById('viewerStage');
  var sheets = [];
  [].forEach.call(document.querySelectorAll('.desk figure'), function (fig) {
    var imgs = [].slice.call(fig.querySelectorAll('.sheet img')).sort(function (a, b) { return a.classList.contains('under') - b.classList.contains('under'); });
    var first = sheets.length;
    imgs.forEach(function (im) {
      sheets.push({ src: im.getAttribute('src').replace('/handouts/', '/handouts/large/'), name: im.alt, alt: im.alt });
    });
    fig.querySelector('.sheet').addEventListener('click', function () { open(first); });
  });
  var at = 0;
  function show(n) {
    at = (n + sheets.length) % sheets.length;
    var s = sheets[at];
    stage.classList.remove('zoom'); stage.scrollTop = 0;
    img.src = s.src; img.alt = s.alt; title.textContent = s.name; count.textContent = (at + 1) + ' / ' + sheets.length;
    var nxt = new Image(); nxt.src = sheets[(at + 1) % sheets.length].src;
  }
  function open(n) { show(n); dlg.showModal(); }
  document.getElementById('viewerPrev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('viewerNext').addEventListener('click', function () { show(at + 1); });
  document.getElementById('viewerClose').addEventListener('click', function () { dlg.close(); });
  img.addEventListener('click', function (e) { e.stopPropagation(); stage.classList.toggle('zoom'); });
  stage.addEventListener('click', function (e) { if (e.target === stage) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
})();

// The 1927 film: swap the poster for the YouTube player on click, so YouTube loads nothing until then.
(function () {
  var a = document.getElementById('filmVideo'); if (!a) return;
  a.addEventListener('click', function (e) {
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.id + '?autoplay=1&rel=0';
    f.title = 'In and Around Ballarat (1927)';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    a.replaceWith(f);
    f.focus();
  });
})();
