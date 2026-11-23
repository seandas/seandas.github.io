/* Holiday greetings: Thanksgiving, Christmas, New Year.
   Styles live in holidays.css (the site's CSP blocks inline <style>).
   Each greeting plays once per browser (localStorage), then fades away on its own.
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
      confetti: ['🍂', '🍁', '🍂', '🌾'], traveler: '🦃',
      title: 'Happy Thanksgiving!', sub: function () { return 'Wishing you a warm, delicious week.'; }
    },
    {
      id: 'christmas', window: function (y) { return [new Date(y, 11, 18), new Date(y, 11, 29)]; },
      confetti: ['❄️', '❅', '❄️', '⭐'], traveler: '🎅',
      title: 'Merry Christmas!', sub: function () { return 'Warm wishes for a cozy, joyful holiday.'; }
    },
    {
      id: 'newyear', window: function (y) { return [new Date(y, 11, 25), new Date(y + 1, 0, 5)]; },
      confetti: ['🎉', '✨', '🎊', '🎆'], traveler: '🥂',
      title: 'Happy New Year!',
      sub: function (now) { var yr = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear(); return "Here's to a great " + yr + "."; }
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

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wrap = document.createElement('div');
  wrap.className = 'tg-wrap tg-' + pick.id;
  wrap.setAttribute('aria-hidden', 'true');

  if (!reduce) {
    for (var n = 0; n < 22; n++) {
      var l = document.createElement('div');
      l.className = 'tg-leaf';
      l.textContent = pick.confetti[n % pick.confetti.length];
      l.style.left = (Math.random() * 100) + '%';
      l.style.setProperty('--dx', ((Math.random() - 0.5) * 200) + 'px');
      l.style.setProperty('--rot', ((Math.random() - 0.5) * 900) + 'deg');
      l.style.animationDuration = (4 + Math.random() * 3) + 's';
      l.style.animationDelay = (Math.random() * 2.5) + 's';
      wrap.appendChild(l);
    }
  }

  var stage = document.createElement('div');
  stage.className = 'tg-stage';
  var hero = document.createElement('div');
  hero.className = 'tg-hero';
  hero.textContent = pick.traveler;
  stage.appendChild(hero);
  var card = document.createElement('div');
  card.className = 'tg-card';
  var tt = document.createElement('span');
  tt.className = 'tg-t';
  tt.textContent = pick.title;
  card.appendChild(tt);
  var small = document.createElement('small');
  small.textContent = pick.sub(now);
  card.appendChild(small);
  stage.appendChild(card);
  wrap.appendChild(stage);

  function remove() { if (pickKey) set(pickKey); if (wrap.parentNode) wrap.remove(); }
  stage.addEventListener('click', remove);

  document.body.appendChild(wrap);
  if (pickKey) set(pickKey);
  setTimeout(remove, 7200);
})();
