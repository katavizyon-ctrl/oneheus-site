/* oneheus — site V4. Small, progressive: the page works fully without this file. */
(function () {
  var root = document.documentElement;
  // Contact email: change it here only (fills every [data-email] link and the menu). TODO: hello@oneheus.com later.
  var CONTACT_EMAIL = 'oneheus@gmail.com';

  // Header hairline once the page scrolls
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Menu: one big full-screen menu on every screen size (built here, so no-JS pages keep their plain links)
  var navEl = head && head.querySelector('.nav');
  if (navEl) {
    var base = (navEl.querySelector('.nav-link').getAttribute('href').indexOf('index.html') === 0) ? 'index.html' : '';
    var items = [['#work', 'Work'], ['#services', 'Services'], ['#how', 'How it works'], ['#about', 'About'], ['#faq', 'FAQ'], ['#connect', "Let’s connect"]];
    var toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', 'menu-panel');
    toggle.innerHTML = '<span class="nt-label">Menu</span><span class="nt-lines" aria-hidden="true"><i></i><i></i></span>';
    var panel = document.createElement('div');
    panel.id = 'menu-panel'; panel.className = 'menu-panel'; panel.hidden = true;
    panel.innerHTML = '<nav aria-label="Sections"><ol>' + items.map(function (it) {
      return '<li><a href="' + base + it[0] + '">' + it[1] + '</a></li>';
    }).join('') + '</ol></nav><p class="menu-foot"><span>Independent creative studio</span><a href="mailto:' + CONTACT_EMAIL + '" data-email>' + CONTACT_EMAIL + '</a></p>';
    navEl.insertBefore(toggle, navEl.querySelector('.nav-cta'));
    head.appendChild(panel);
    var label = toggle.querySelector('.nt-label');
    var setMenu = function (open) {
      panel.hidden = !open;
      head.classList.toggle('menu-open', open);
      root.classList.toggle('menu-lock', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', function () { setMenu(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setMenu(false); toggle.focus(); } });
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

  // Films: no autoplay. Native controls stay on; a poster shows until someone presses play.
  // "Play with sound" restarts that film with sound. Starting one film pauses the others.
  var films = Array.prototype.slice.call(document.querySelectorAll('.film-media video'));
  var setSound = function (video, on) {
    video.muted = !on;
    var b = video.parentNode.querySelector('.film-sound');
    if (!b) return;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? 'Sound off' : 'Play with sound';
  };
  films.forEach(function (v) {
    var btn = v.parentNode.querySelector('.film-sound');
    if (btn) btn.addEventListener('click', function () {
      var on = v.muted;
      setSound(v, on);
      if (on) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    v.addEventListener('play', function () {
      films.forEach(function (o) { if (o !== v) { o.pause(); setSound(o, false); } });
    });
    v.addEventListener('volumechange', function () { setSound(v, !v.muted); });
  });

  // Contact email: one constant at the top of this file
  document.querySelectorAll('[data-email]').forEach(function (a) {
    a.textContent = CONTACT_EMAIL;
    if (a.tagName === 'A') a.setAttribute('href', 'mailto:' + CONTACT_EMAIL);
  });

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
      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) {
        note.textContent = 'Not sent: the form isn’t connected yet. Please email us at ' + CONTACT_EMAIL + '.';
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; note.textContent = 'Sending…';
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          form.reset();
          window.location.href = 'thanks.html';
        })
        .catch(function () {
          note.textContent = 'Not sent. Something went wrong. Please email us at ' + CONTACT_EMAIL + '.';
        })
        .then(function () { btn.disabled = false; });
    });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
