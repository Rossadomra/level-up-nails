/* ================================================================
   Level Up Nails — Main JS
   IIFE pattern · GSAP + ScrollTrigger · no ES modules
   ================================================================ */
(function () {
  'use strict';

  function safe(fn, name) {
    try { return fn(); }
    catch (e) { console.warn('[LUN] ' + name + ':', e.message); }
  }

  /* ================================================================
     SPLASH
     ================================================================ */
  function initSplash() {
    var el = document.getElementById('splash');
    if (!el) return;

    function hide() {
      el.classList.add('out');
      setTimeout(function () { el.style.display = 'none'; }, 900);
    }

    // Hide after loading or 2.2s max
    if (document.readyState === 'complete') {
      setTimeout(hide, 800);
    } else {
      window.addEventListener('load', function () { setTimeout(hide, 400); });
      setTimeout(hide, 2200);
    }
    // Absolute safety net
    setTimeout(hide, 4500);
  }


  /* ================================================================
     NAV
     ================================================================ */
  function initNav() {
    var nav = document.getElementById('nav');
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!nav) return;

    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    if (toggle && links) {
      toggle.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        toggle.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      links.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          links.classList.remove('open');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Smooth anchor scroll
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  /* ================================================================
     REVEAL (IntersectionObserver)
     ================================================================ */
  function initReveal() {
    var els = document.querySelectorAll('.reveal, .service-row');
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-on');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -50px 0px' });

    els.forEach(function (el) { io.observe(el); });

    // Safety net — reveal everything after 6s
    setTimeout(function () {
      document.querySelectorAll('.reveal:not(.is-on), .service-row:not(.is-on)').forEach(function (el) {
        el.classList.add('is-on');
      });
    }, 6000);
  }

  /* ================================================================
     COUNT-UP (hero stats)
     ================================================================ */
  function initCountUp() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10);
        var duration = 2000;
        var suffix = '+';
        var start = null;

        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / duration, 1);
          var val = Math.round(easeOutCubic(p) * target);
          el.textContent = val.toLocaleString() + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.2 });

    els.forEach(function (el) { io.observe(el); });
  }


  /* ================================================================
     GALLERY — drag scroll (touch & mouse)
     ================================================================ */
  function initDragScroll() {
    var wrap = document.querySelector('.works-scroll-wrap');
    if (!wrap) return;

    var isDown = false, startX, scrollLeft;

    wrap.addEventListener('mousedown', function (e) {
      isDown = true;
      wrap.style.cursor = 'grabbing';
      startX = e.pageX - wrap.offsetLeft;
      scrollLeft = wrap.scrollLeft;
    });
    wrap.addEventListener('mouseleave', function () { isDown = false; wrap.style.cursor = 'grab'; });
    wrap.addEventListener('mouseup',    function () { isDown = false; wrap.style.cursor = 'grab'; });
    wrap.addEventListener('mousemove',  function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - wrap.offsetLeft;
      var walk = (x - startX) * 1.8;
      wrap.scrollLeft = scrollLeft - walk;
    });
  }

  /* ================================================================
     CONTACT FORM
     ================================================================ */
  function initForm() {
    var form = document.getElementById('contactForm');
    var success = document.getElementById('formSuccess');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(function () {
        if (success) { success.hidden = false; }
        form.reset();
        btn.textContent = 'Send Message →';
        btn.disabled = false;
        setTimeout(function () { if (success) success.hidden = true; }, 5000);
      }, 1000);
    });
  }


  /* ================================================================
     BOOT
     ================================================================ */
  function boot() {
    safe(initSplash, 'splash');
    safe(initNav, 'nav');
    safe(initReveal, 'reveal');
    safe(initCountUp, 'countUp');
    safe(initDragScroll, 'dragScroll');
    safe(initForm, 'form');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
