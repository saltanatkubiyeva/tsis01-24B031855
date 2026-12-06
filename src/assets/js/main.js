/* Progressive enhancement for the language pages.
Everything here is optional: without JavaScript the page is complete,
except the contact form, which stays hidden (GitHub and LinkedIn remain). */
(function () {
  'use strict';

  var root = document.documentElement;

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* storage blocked */
    }
  }

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  // Keeps the mobile browser bar (meta theme-color) in sync with the page theme.
  function syncThemeColor() {
    var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (!bg) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute('content', bg);
    });
  }

  /* ---------- theme toggle ---------- */

  function initTheme() {
    var button = document.querySelector('[data-theme-toggle]');
    if (!button) return;

    function apply(theme) {
      root.setAttribute('data-theme', theme);
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      syncThemeColor();
    }

    apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    button.hidden = false;

    button.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      store('theme', next);
    });
  }

  /* ---------- mobile menu ---------- */

  function initMenu() {
    var header = document.querySelector('.site-header');
    var button = document.querySelector('[data-menu-toggle]');
    var nav = document.getElementById('site-nav');
    if (!header || !button || !nav) return;
    var label = button.querySelector('.visually-hidden');

    var wide = window.matchMedia('(min-width: 1024px)'); // same breakpoint as style.css

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.classList.toggle('menu-open', open);
      label.textContent = open ? button.getAttribute('data-label-close') : button.getAttribute('data-label-open');
    }

    header.classList.add('has-menu');
    button.hidden = false;
    setOpen(false);

    button.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        button.focus();
      }
    });

    onMediaChange(wide, function () {
      if (wide.matches) setOpen(false);
    });
  }

  /* ---------- sticky header height for scroll-margin ---------- */

  // On mobile the top bar is fixed: its height is stored in --header-h so the
  // layout and anchored sections (scroll-margin-top) start below it.
  function initHeaderOffset() {
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    function update() {
      // On desktop the bar is static (no offset needed); on mobile it is fixed.
      var fixed = getComputedStyle(bar).position === 'fixed';
      root.style.setProperty('--header-h', fixed ? bar.offsetHeight + 'px' : '0px');
    }
    update();
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(bar);
    else window.addEventListener('resize', update);
  }

  /* ---------- background spotlight ---------- */

  // Moves the burgundy glow with the pointer. Only for a mouse/trackpad and
  // when the visitor has not asked for reduced motion; otherwise it stays still.
  function initSpotlight() {
    var spot = document.querySelector('.spotlight');
    if (!spot || !window.matchMedia) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var x = 0;
    var y = 0;
    var queued = false;
    window.addEventListener('pointermove', function (event) {
      x = event.clientX;
      y = event.clientY;
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        spot.style.setProperty('--x', x + 'px');
        spot.style.setProperty('--y', y + 'px');
        queued = false;
      });
    }, { passive: true });
  }

  /* ---------- current section: nav aria-current + language links ---------- */

  function initSections() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
    var langLinks = Array.prototype.slice.call(document.querySelectorAll('[data-lang-link]'));
    var ids = ['home'].concat(navLinks.map(function (a) { return a.hash.slice(1); }));
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);

    function setCurrent(id) {
      if (ids.indexOf(id) === -1) return;
      navLinks.forEach(function (a) {
        if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      langLinks.forEach(function (a) {
        var base = '/' + a.getAttribute('data-lang-link') + '/';
        a.setAttribute('href', id === 'home' ? base : base + '#' + id);
      });
    }

    langLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        store('lang', a.getAttribute('data-lang-link'));
      });
    });

    window.addEventListener('hashchange', function () {
      setCurrent(window.location.hash.slice(1));
    });

    if (window.location.hash) setCurrent(window.location.hash.slice(1));

    if (!('IntersectionObserver' in window)) return;

    // A section is "current" while it crosses a thin line 30% down the viewport.
    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      for (var i = sections.length - 1;i >= 0;i--) {
        if (visible[sections[i].id]) {
          setCurrent(sections[i].id);
          return;
        }
      }
    }, { rootMargin: '-30% 0px -69% 0px' });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- reveal on scroll ---------- */

  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var viewport = window.innerHeight || document.documentElement.clientHeight;

    // Anything already on screen stays visible, so nothing blinks on load.
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < viewport) el.classList.add('is-visible');
    });
    root.classList.add('reveal-ready');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
  }

  /* ---------- contact form: validation + mailto ---------- */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function initContact() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    var status = document.getElementById('cf-status');
    var rules = {
      name: function (v) { return v.trim().length > 0; },
      email: function (v) { return EMAIL_RE.test(v.trim()); },
      message: function (v) { return v.trim().length >= 10; }
    };
    var order = ['name', 'email', 'message'];
    var attempted = false;

    function check(name) {
      var input = form.elements[name];
      var error = document.getElementById(input.id + '-error');
      var ok = rules[name](input.value);
      if (ok) {
        input.removeAttribute('aria-invalid');
        error.textContent = '';
      } else {
        input.setAttribute('aria-invalid', 'true');
        error.textContent = error.getAttribute('data-message');
      }
      return ok;
    }

    // Shows a message in the live region. An optional link (the mailto URL)
    // gives visitors a way to retry if their mail app did not open.
    function announce(text, isError, link) {
      status.textContent = '';
      status.classList.toggle('is-error', !!isError);
      // Clear first, then set after a tick, so repeated messages are re-announced.
      window.setTimeout(function () {
        status.textContent = text;
        if (link) {
          var a = document.createElement('a');
          a.href = link.href;
          a.textContent = link.text;
          status.appendChild(document.createTextNode(' '));
          status.appendChild(a);
        }
      }, 100);
    }

    form.hidden = false;

    order.forEach(function (name) {
      form.elements[name].addEventListener('input', function () {
        if (attempted) check(name);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      attempted = true;
      var invalid = order.filter(function (name) { return !check(name); });

      if (invalid.length) {
        announce(form.getAttribute('data-msg-summary'), true);
        form.elements[invalid[0]].focus();
        return;
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var body = message + '\r\n\r\n— ' + name + '\r\n' + email;
      var href = 'mailto:' + form.getAttribute('data-email') +
        '?subject=' + encodeURIComponent(form.getAttribute('data-subject')) +
        '&body=' + encodeURIComponent(body);

      announce(form.getAttribute('data-msg-ok'), false, { href: href, text: form.getAttribute('data-msg-retry') });
      window.location.href = href;
    });
  }

  initTheme();
  initMenu();
  initHeaderOffset();
  initSections();
  initSpotlight();
  initReveal();
  initContact();
})();
