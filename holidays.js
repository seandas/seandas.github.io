/* Holiday greetings: Thanksgiving, Christmas, New Year.
   Styles live in holidays.css (the site's CSP blocks inline <style>).
   Each greeting plays once per browser per year (localStorage), then fades away gracefully.
   Windows (inclusive):
     Thanksgiving  Sunday before US Thanksgiving .. Sunday after
     Christmas     Dec 18 .. Dec 28
     New Year      Dec 25 .. Jan 4
   If windows overlap, a visitor sees whichever they haven't seen yet.
   Preview any time: ?holiday=thanksgiving | christmas | newyear (ignores date and "seen"). */
(function () {
  function thanksgiving(y) {
    var first = 1 + ((4 - new Date(y, 10, 1).getDay() + 7) % 7);
    var tg = first + 21;
    return [new Date(y, 10, tg - 4), new Date(y, 10, tg + 5)];
  }

  var HOLIDAYS = [
    {
      id: 'thanksgiving', window: thanksgiving,
      traveler: '🦃',
      items: ['🍂', '🍁', '🍂', '🌾', '🌰'],
      confettiColors: ['#f59e0b', '#d97706', '#b45309', '#fde68a', '#ea580c'],
      title: 'Happy Thanksgiving!',
      titleHtml: '<span class="tg-tg-amber">Happy</span> <span class="tg-tg-pumpkin">Thanksgiving!</span>',
      sub: function () { return 'Wishing you a warm, delicious holiday season.'; }
    },
    {
      id: 'christmas',
      window: function (y) { return [new Date(y, 11, 18), new Date(y, 11, 29)]; },
      traveler: '🎅',
      items: ['❄️', '❅', '✻', '✨', '⭐'],
      snow: true,
      confettiColors: ['#ef4444', '#22c55e', '#ffffff', '#fbbf24', '#38bdf8'],
      title: 'Merry Christmas!',
      titleHtml: '<span class="tg-xm-red">Merry</span> <span class="tg-xm-green">Christmas!</span>',
      sub: function () { return 'Warm wishes for a cozy, joyful holiday.'; }
    },
    {
      id: 'newyear',
      window: function (y) { return [new Date(y, 11, 25), new Date(y + 1, 0, 5)]; },
      fireworks: true,
      confettiColors: ['#fbbf24', '#f59e0b', '#38bdf8', '#f43f5e', '#a855f7', '#34d399', '#ffffff'],
      title: 'Happy New Year!',
      titleHtml: '<span class="tg-ny-gold">Happy</span> <span class="tg-ny-champagne">New Year!</span>',
      sub: function (now) {
        var yr = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
        return "Here's to a healthy, prosperous " + yr + ".";
      }
    }
  ];

  var now = new Date();
  var m = /[?&]holiday=(\w+)/.exec(location.search);
  var forced = m ? m[1] : (/[?&]thanksgiving=1\b/.test(location.search) ? 'thanksgiving' : null);

  function activeStart(h) {
    for (var y = now.getFullYear() - 1; y <= now.getFullYear(); y++) {
      var w = h.window(y);
      if (now >= w[0] && now < w[1]) return y;
    }
    return null;
  }
  function key(h, y) { return 'holiday-seen-' + h.id + '-' + y; }
  function get(k) { try { return !!localStorage.getItem(k); } catch (e) { return false; } }
  function set(k) { try { localStorage.setItem(k, '1'); } catch (e) {} }

  var pick = null, pickKey = null;
  for (var i = 0; i < HOLIDAYS.length; i++) {
    var h = HOLIDAYS[i];
    if (forced) { if (h.id === forced) { pick = h; break; } continue; }
    var y = activeStart(h);
    if (y !== null && !get(key(h, y))) { pick = h; pickKey = key(h, y); break; }
  }
  if (!pick) return;

  // Lazy-load holiday styles and festive display font only when a holiday is active
  var cssLink = document.createElement('link');
  cssLink.rel = 'stylesheet';
  cssLink.href = 'holidays.css?v=20261122cc';
  document.head.appendChild(cssLink);

  var fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Kaushan+Script&display=swap';
  document.head.appendChild(fontLink);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wrap = document.createElement('div');
  wrap.className = 'tg-wrap tg-' + pick.id;
  wrap.setAttribute('aria-hidden', 'true');

  // Backdrop overlay that softens the page background
  var backdrop = document.createElement('div');
  backdrop.className = 'tg-backdrop';
  wrap.appendChild(backdrop);

  function rnd(a, b) { return a + Math.random() * (b - a); }

  if (!reduce) {
    // 1. Falling items (leaves for Thanksgiving, snowflakes for Christmas)
    if (pick.items) {
      var isTg = pick.id === 'thanksgiving';
      var isXm = pick.id === 'christmas';
      var count = isXm ? 24 : 18;
      for (var n = 0; n < count; n++) {
        var leaf = document.createElement('div');
        leaf.className = 'tg-leaf' + (isXm ? ' tg-snow' : ' tg-fall-leaf');
        leaf.style.left = rnd(2, 98) + '%';
        if (isXm) {
          // Christmas snowflakes: gentle floating fall
          leaf.style.animationDuration = rnd(3.4, 5.2) + 's';
          leaf.style.animationDelay = rnd(0, 0.8) + 's';
          leaf.style.setProperty('--max-op', rnd(0.75, 0.98));
        } else {
          // Thanksgiving leaves: twice the size!
          leaf.style.animationDuration = rnd(2.4, 3.8) + 's';
          leaf.style.animationDelay = rnd(0, 0.6) + 's';
          leaf.style.setProperty('--max-op', rnd(0.8, 1.0));
        }

        var inner = document.createElement('span');
        inner.className = 'tg-leaf-inner';
        inner.textContent = pick.items[n % pick.items.length];

        // Thanksgiving leaves 25% smaller: 2.1rem - 3.3rem
        // Christmas snowflakes 25% smaller: 1.8rem - 2.85rem
        var sz = isTg ? rnd(2.1, 3.3) : (isXm ? rnd(1.8, 2.85) : rnd(1.4, 1.8));
        inner.style.setProperty('--sz', sz.toFixed(2) + 'rem');

        if (isXm) {
          // Floating gentle swaying for snowflakes
          inner.style.setProperty('--sway-x', rnd(24, 48) + 'px');
          inner.style.setProperty('--rot', rnd(20, 50) + 'deg');
          inner.style.setProperty('--sway-dur', rnd(2.2, 3.6) + 's');
        } else {
          // Pendulum swaying for autumn leaves
          inner.style.setProperty('--sway-x', rnd(28, 58) + 'px');
          inner.style.setProperty('--rot', rnd(25, 60) + 'deg');
          inner.style.setProperty('--sway-dur', rnd(1.8, 2.8) + 's');
        }
        leaf.appendChild(inner);

        wrap.appendChild(leaf);
      }
    }

    // 2. Extra soft flurry snow layer for Christmas depth
    if (pick.snow) {
      for (var s = 0; s < 22; s++) {
        var fl = document.createElement('div');
        fl.className = 'tg-flurry';
        var sz = rnd(6, 12);
        fl.style.width = sz + 'px';
        fl.style.height = sz + 'px';
        fl.style.left = rnd(1, 99) + '%';
        fl.style.setProperty('--op', rnd(0.4, 0.8));
        fl.style.setProperty('--drift', rnd(-50, 50) + 'px');
        fl.style.animationDuration = rnd(3.6, 5.4) + 's';
        fl.style.animationDelay = rnd(0, 1.0) + 's';
        wrap.appendChild(fl);
      }
    }

    // 3. Celebratory confetti ribbons (all holidays)
    if (pick.confettiColors) {
      for (var c = 0; c < 30; c++) {
        var conf = document.createElement('div');
        conf.className = 'tg-conf';
        conf.style.background = pick.confettiColors[c % pick.confettiColors.length];
        if (c % 3 === 0) {
          conf.style.setProperty('--cw', '7px');
          conf.style.setProperty('--ch', '7px');
          conf.style.setProperty('--cr', '50%');
        } else {
          conf.style.setProperty('--cw', rnd(6, 10) + 'px');
          conf.style.setProperty('--ch', rnd(10, 16) + 'px');
          conf.style.setProperty('--cr', '2px');
        }
        conf.style.setProperty('--cx', rnd(-45, 45) + 'vw');
        conf.style.setProperty('--cy', rnd(-12, 38) + 'vh');
        conf.style.setProperty('--rot', rnd(-540, 540) + 'deg');
        conf.style.animationDuration = rnd(1.2, 1.8) + 's';
        conf.style.animationDelay = rnd(0.08, 0.3) + 's';
        wrap.appendChild(conf);
      }
    }

    // 4. Fireworks for New Year (bursts left, right, and top sides framing the card)
    if (pick.fireworks) {
      var bursts = [
        { x: 18, y: 22, delay: 0.12, colors: ['#ffd700', '#f43f5e', '#ffffff', '#fbbf24'] },
        { x: 82, y: 20, delay: 0.28, colors: ['#38bdf8', '#a855f7', '#ffffff', '#34d399'] },
        { x: 28, y: 45, delay: 0.48, colors: ['#fbbf24', '#f43f5e', '#38bdf8', '#ffd700'] },
        { x: 74, y: 44, delay: 0.65, colors: ['#34d399', '#38bdf8', '#a855f7', '#ffffff'] }
      ];

      for (var b = 0; b < bursts.length; b++) {
        var burst = bursts[b];
        var sparkCount = 18;
        for (var sp = 0; sp < sparkCount; sp++) {
          var spark = document.createElement('div');
          spark.className = 'tg-spark';
          var color = burst.colors[sp % burst.colors.length];
          spark.style.setProperty('--sc', color);
          spark.style.left = burst.x + '%';
          spark.style.top = burst.y + 'vh';

          var angle = (sp / sparkCount) * Math.PI * 2 + rnd(-0.15, 0.15);
          var dist = rnd(50, 120);
          spark.style.setProperty('--fx', (Math.cos(angle) * dist) + 'px');
          spark.style.setProperty('--fy', (Math.sin(angle) * dist + 15) + 'px');
          spark.style.animationDuration = rnd(0.85, 1.2) + 's';
          spark.style.animationDelay = burst.delay + 's';
          wrap.appendChild(spark);
        }
      }
    }
  }

  // Central greeting card stage
  var stage = document.createElement('div');
  stage.className = 'tg-stage';

  var hero = document.createElement('div');
  hero.className = 'tg-hero';
  if (pick.id === 'newyear') {
    hero.classList.add('tg-hero-toast');
    hero.setAttribute('aria-label', 'Champagne glasses toasting with fireworks explosion');
    hero.innerHTML = [
      '<div class="tg-toast-wrap">',
        '<div class="tg-glass tg-glass-left">',
          '<svg viewBox="0 0 56 110" width="56" height="110" class="tg-flute-svg" aria-hidden="true">',
            '<defs>',
              '<linearGradient id="tg-cg-l" x1="0" y1="0" x2="1" y2="1">',
                '<stop offset="0%" stop-color="#fffbeb"/>',
                '<stop offset="30%" stop-color="#fde047"/>',
                '<stop offset="65%" stop-color="#eab308"/>',
                '<stop offset="100%" stop-color="#b45309"/>',
              '</linearGradient>',
              '<linearGradient id="tg-gr-l" x1="0" y1="0" x2="1" y2="0">',
                '<stop offset="0%" stop-color="rgba(255,255,255,0.9)"/>',
                '<stop offset="50%" stop-color="rgba(255,255,255,0.2)"/>',
                '<stop offset="100%" stop-color="rgba(255,255,255,0.75)"/>',
              '</linearGradient>',
            '</defs>',
            '<ellipse cx="28" cy="104" rx="17" ry="4" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.85)" stroke-width="1.8"/>',
            '<ellipse cx="28" cy="104" rx="12" ry="2.8" fill="none" stroke="rgba(254,240,138,0.4)" stroke-width="1"/>',
            '<line x1="28" y1="68" x2="28" y2="104" stroke="rgba(255,255,255,0.9)" stroke-width="2.8" stroke-linecap="round"/>',
            '<line x1="28" y1="68" x2="28" y2="104" stroke="rgba(254,240,138,0.45)" stroke-width="1.4" stroke-linecap="round"/>',
            '<ellipse cx="28" cy="68" rx="4" ry="2" fill="rgba(255,255,255,0.85)"/>',
            '<path d="M 16 14 Q 17 40 23 60 L 26 66 L 28 68 L 30 66 L 33 60 Q 39 40 40 14 Z" fill="rgba(255,255,255,0.14)" stroke="url(#tg-gr-l)" stroke-width="1.8"/>',
            '<path d="M 18 28 Q 19 43 24 59 L 26 64 L 28 66 L 30 64 L 32 59 Q 37 43 38 28 Q 28 32 18 28 Z" fill="url(#tg-cg-l)"/>',
            '<ellipse cx="28" cy="28" rx="10" ry="2.4" fill="#fffbeb" opacity="0.95"/>',
            '<ellipse cx="28" cy="28" rx="8.5" ry="1.7" fill="#fde047" opacity="0.7"/>',
            '<circle cx="28" cy="62" r="1.3" fill="#ffffff" class="tg-bub tg-bub-1"/>',
            '<circle cx="26" cy="52" r="1.5" fill="#ffffff" class="tg-bub tg-bub-2"/>',
            '<circle cx="29" cy="44" r="1.2" fill="#ffffff" class="tg-bub tg-bub-3"/>',
            '<circle cx="27" cy="36" r="1.6" fill="#ffffff" class="tg-bub tg-bub-1"/>',
            '<circle cx="28" cy="30" r="1.4" fill="#ffffff" class="tg-bub tg-bub-2"/>',
            '<path d="M 18 16 Q 19 38 24 56" stroke="rgba(255,255,255,0.9)" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
            '<path d="M 38 16 Q 37 38 32 56" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" stroke-linecap="round" fill="none"/>',
            '<ellipse cx="28" cy="14" rx="12" ry="2.8" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.5"/>',
          '</svg>',
        '</div>',
        '<div class="tg-clink-burst" aria-hidden="true">',
          '<div class="tg-clink-flash"></div>',
          '<div class="tg-clink-ring"></div>',
          '<div class="tg-clink-ring tg-clink-ring-2"></div>',
          '<div class="tg-clink-star tg-clink-star-1">✨</div>',
          '<div class="tg-clink-star tg-clink-star-2">💥</div>',
          '<div class="tg-clink-star tg-clink-star-3">⭐</div>',
        '</div>',
        '<div class="tg-glass tg-glass-right">',
          '<svg viewBox="0 0 56 110" width="56" height="110" class="tg-flute-svg" aria-hidden="true">',
            '<defs>',
              '<linearGradient id="tg-cg-r" x1="0" y1="0" x2="1" y2="1">',
                '<stop offset="0%" stop-color="#fffbeb"/>',
                '<stop offset="30%" stop-color="#fde047"/>',
                '<stop offset="65%" stop-color="#eab308"/>',
                '<stop offset="100%" stop-color="#b45309"/>',
              '</linearGradient>',
              '<linearGradient id="tg-gr-r" x1="0" y1="0" x2="1" y2="0">',
                '<stop offset="0%" stop-color="rgba(255,255,255,0.75)"/>',
                '<stop offset="50%" stop-color="rgba(255,255,255,0.2)"/>',
                '<stop offset="100%" stop-color="rgba(255,255,255,0.9)"/>',
              '</linearGradient>',
            '</defs>',
            '<ellipse cx="28" cy="104" rx="17" ry="4" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.85)" stroke-width="1.8"/>',
            '<ellipse cx="28" cy="104" rx="12" ry="2.8" fill="none" stroke="rgba(254,240,138,0.4)" stroke-width="1"/>',
            '<line x1="28" y1="68" x2="28" y2="104" stroke="rgba(255,255,255,0.9)" stroke-width="2.8" stroke-linecap="round"/>',
            '<line x1="28" y1="68" x2="28" y2="104" stroke="rgba(254,240,138,0.45)" stroke-width="1.4" stroke-linecap="round"/>',
            '<ellipse cx="28" cy="68" rx="4" ry="2" fill="rgba(255,255,255,0.85)"/>',
            '<path d="M 16 14 Q 17 40 23 60 L 26 66 L 28 68 L 30 66 L 33 60 Q 39 40 40 14 Z" fill="rgba(255,255,255,0.14)" stroke="url(#tg-gr-r)" stroke-width="1.8"/>',
            '<path d="M 18 28 Q 19 43 24 59 L 26 64 L 28 66 L 30 64 L 32 59 Q 37 43 38 28 Q 28 32 18 28 Z" fill="url(#tg-cg-r)"/>',
            '<ellipse cx="28" cy="28" rx="10" ry="2.4" fill="#fffbeb" opacity="0.95"/>',
            '<ellipse cx="28" cy="28" rx="8.5" ry="1.7" fill="#fde047" opacity="0.7"/>',
            '<circle cx="28" cy="62" r="1.3" fill="#ffffff" class="tg-bub tg-bub-2"/>',
            '<circle cx="30" cy="52" r="1.5" fill="#ffffff" class="tg-bub tg-bub-1"/>',
            '<circle cx="27" cy="44" r="1.2" fill="#ffffff" class="tg-bub tg-bub-3"/>',
            '<circle cx="29" cy="36" r="1.6" fill="#ffffff" class="tg-bub tg-bub-2"/>',
            '<circle cx="28" cy="30" r="1.4" fill="#ffffff" class="tg-bub tg-bub-1"/>',
            '<path d="M 38 16 Q 37 38 32 56" stroke="rgba(255,255,255,0.9)" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
            '<path d="M 18 16 Q 19 38 24 56" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" stroke-linecap="round" fill="none"/>',
            '<ellipse cx="28" cy="14" rx="12" ry="2.8" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.5"/>',
          '</svg>',
        '</div>',
      '</div>'
    ].join('');

    // Dynamically inject 32 radial fireworks explosion sparks at the clink contact point
    var burst = hero.querySelector('.tg-clink-burst');
    if (burst) {
      var sparkColors = ['#ffd700', '#ffffff', '#fbbf24', '#f43f5e', '#38bdf8', '#c084fc', '#34d399', '#f97316'];
      for (var sp = 0; sp < 32; sp++) {
        var fsp = document.createElement('div');
        fsp.className = 'tg-fw-spark';
        var angle = (sp / 32) * Math.PI * 2 + rnd(-0.08, 0.08);
        var dist = rnd(45, 135);
        var fx = Math.cos(angle) * dist;
        var fy = Math.sin(angle) * dist + rnd(4, 16);
        fsp.style.setProperty('--fx', fx.toFixed(1) + 'px');
        fsp.style.setProperty('--fy', fy.toFixed(1) + 'px');
        fsp.style.setProperty('--sc', sparkColors[sp % sparkColors.length]);
        fsp.style.setProperty('--sz', rnd(4.5, 7.5).toFixed(1) + 'px');
        if (sp % 4 === 0) {
          fsp.style.setProperty('--del', '0.06s');
        }
        burst.appendChild(fsp);
      }
    }
  } else {
    hero.textContent = pick.traveler;
  }
  stage.appendChild(hero);

  var card = document.createElement('div');
  card.className = 'tg-card';

  var tt = document.createElement('span');
  tt.className = 'tg-t';
  if (pick.titleHtml) {
    tt.innerHTML = pick.titleHtml;
  } else {
    tt.textContent = pick.title;
  }
  card.appendChild(tt);

  var small = document.createElement('small');
  small.textContent = pick.sub(now);
  card.appendChild(small);

  stage.appendChild(card);
  var hint = document.createElement('div');
  hint.className = 'tg-dismiss-hint';
  hint.textContent = 'Click anywhere to close';
  stage.appendChild(hint);
  wrap.appendChild(stage);

  var isClosed = false;
  function remove() {
    if (isClosed) return;
    isClosed = true;
    if (pickKey) set(pickKey);
    wrap.classList.add('tg-closing');
    setTimeout(function () {
      if (wrap.parentNode) wrap.remove();
    }, 350);
  }

  // Dismiss immediately on click, Escape key, or when user starts scrolling/swiping
  wrap.addEventListener('click', remove);
  wrap.addEventListener('wheel', remove, { once: true, passive: true });
  window.addEventListener('scroll', remove, { once: true, passive: true });
  window.addEventListener('wheel', remove, { once: true, passive: true });
  window.addEventListener('touchmove', remove, { once: true, passive: true });
  window.addEventListener('keydown', function onKey(e) {
    if (e.key !== 'Escape') return;   // other keys must not use up the listener
    window.removeEventListener('keydown', onKey);
    remove();
  });

  var mounted = false;
  function mount() {
    if (mounted) return;
    mounted = true;
    document.body.appendChild(wrap);
    if (pickKey) set(pickKey);

    // Fast auto-dismiss after 2.8s so visitors never feel blocked
    setTimeout(remove, 2800);
  }

  cssLink.addEventListener('load', mount, { once: true });
  cssLink.addEventListener('error', mount, { once: true });
  if (cssLink.sheet) mount();
})();
