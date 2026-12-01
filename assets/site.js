/* oneheus — site V4. Small, progressive: the page works fully without this file. */
(function () {
  var root = document.documentElement;

  // Header hairline once the page scrolls
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Reveal: sections rise in; the o and h meet when the film band is on screen
  var targets = document.querySelectorAll('.rise, .meet');
  if (root.classList.contains('motion') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.classList.contains('meet') ? 'met' : 'in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in', 'met'); });
  }

  // Work films: muted loops that play only while on screen (and only if motion is allowed).
  // "Play with sound" restarts one film with sound and mutes the others. Native controls stay without JS.
  var films = Array.prototype.slice.call(document.querySelectorAll('.film-media video'));
  var canMove = root.classList.contains('motion');
  films.forEach(function (v) { v.removeAttribute('controls'); });

  // Hero film: a playlist of cuts, played in order and around again.
  films.forEach(function (v) {
    if (!v.dataset.playlist) return;
    var srcs = v.dataset.playlist.split('|');
    var titles = (v.dataset.titles || '').split('|');
    var posters = (v.dataset.posters || '').split('|');
    var frame = v.closest('.film-media');
    var titleEl = frame.querySelector('[data-film-title]');
    var countEl = frame.querySelector('[data-film-count]');
    var i = 0;
    v.addEventListener('ended', function () {
      i = (i + 1) % srcs.length;
      v.src = srcs[i];
      if (posters[i]) v.poster = posters[i];
      if (titleEl && titles[i]) titleEl.textContent = titles[i];
      if (countEl) countEl.textContent = (i + 1) + '/' + srcs.length;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  var setSound = function (video, on) {
    video.muted = !on;
    var b = video.parentNode.querySelector('.film-sound');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? 'Sound off' : 'Play with sound';
  };
  films.forEach(function (v) {
    var btn = v.parentNode.querySelector('.film-sound');
    btn.addEventListener('click', function () {
      var on = v.muted;
      films.forEach(function (o) { if (o !== v) setSound(o, false); });
      setSound(v, on);
      if (on) { v.currentTime = 0; v.play(); }
      else if (!canMove) v.pause();
    });
  });
  if (films.length && canMove && 'IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else { v.pause(); setSound(v, false); }
      });
    }, { threshold: 0.5 });
    films.forEach(function (v) { vo.observe(v); });
  }

  // Form: this design preview is not connected to anything. Say so; never fake success.
  var form = document.getElementById('connect-form');
  if (form) {
    var note = document.getElementById('form-note');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (form.querySelector('.hp input').value) return; // honeypot
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      note.textContent = 'Not sent: the form isn’t connected yet. Please email us at oneheus@gmail.com.';
    });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
