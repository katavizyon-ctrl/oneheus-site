/* oneheus — site V4. Small, progressive: the page works fully without this file. */
(function () {
  var root = document.documentElement;
  // Contact email: change it here only (fills every [data-email] link and the menu). TODO: hello@oneheus.com later.
  var CONTACT_EMAIL = 'hello@oneheus.com';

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
    var items = [['#work', 'Work'], ['#about', 'About'], ['#services', 'Services'], ['#how', 'How it works'], ['#connect', "Let’s connect"], ['#faq', 'FAQ']];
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

  // Films: no autoplay. Native controls play each film with sound; starting one film pauses the others.
  var films = Array.prototype.slice.call(document.querySelectorAll('.film-media video'));
  films.forEach(function (v) {
    v.addEventListener('play', function () {
      films.forEach(function (o) { if (o !== v) o.pause(); });
    });
  });

  // Behind the name: each click plays the brand name once, from the start. Never together with a film.
  var say = document.querySelector('.bn-say');
  if (say && window.Audio) {
    var clip = new Audio();
    var idle = function () { say.classList.remove('is-playing'); };
    clip.preload = 'none';
    clip.src = 'assets/oneheus-pronunciation.mp3';
    clip.addEventListener('playing', function () { say.classList.add('is-playing'); });
    ['pause', 'ended', 'error'].forEach(function (n) { clip.addEventListener(n, idle); });
    films.forEach(function (v) { v.addEventListener('play', function () { clip.pause(); }); });
    say.addEventListener('click', function () {
      films.forEach(function (v) { v.pause(); });
      if (clip.error) clip.load();
      clip.currentTime = 0;
      clip.play().catch(idle);
    });
    say.hidden = false;
  }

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

  // Mobile film strip: dots and a counter so people know there is more to swipe to
  (function () {
    var grid = document.querySelector('.film-grid');
    if (!grid) return;
    var items = grid.querySelectorAll('.film-item');
    if (items.length < 2) return;
    var bar = document.createElement('div');
    bar.className = 'strip-nav';
    bar.setAttribute('aria-hidden', 'true');
    var dots = document.createElement('span');
    dots.className = 'strip-dots';
    var count = document.createElement('span');
    count.className = 'strip-count';
    items.forEach(function (_, i) {
      var d = document.createElement('i');
      if (i === 0) d.className = 'on';
      dots.appendChild(d);
    });
    bar.appendChild(dots); bar.appendChild(count);
    grid.parentNode.insertBefore(bar, grid.nextSibling);
    function update() {
      var step = items[1].offsetLeft - items[0].offsetLeft;
      var i = Math.max(0, Math.min(items.length - 1, Math.round(grid.scrollLeft / step)));
      if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 4) i = items.length - 1;
      dots.querySelectorAll('i').forEach(function (d, k) { d.className = k === i ? 'on' : ''; });
      count.textContent = (i + 1) + ' / ' + items.length + ' · swipe for more';
    }
    grid.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
