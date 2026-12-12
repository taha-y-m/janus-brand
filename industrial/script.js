/* Janus — brand presentation, Industrial direction */
(function () {
  'use strict';

  var root = document.documentElement;
  var STORAGE_KEY = 'janus-theme';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  /* ---------- Light / dark mode ---------- */

  var themeButtons = document.querySelectorAll('[data-set-theme]');

  function storedTheme() {
    try {
      var t = localStorage.getItem(STORAGE_KEY);
      return t === 'light' || t === 'dark' ? t : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === theme));
    });
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var theme = btn.getAttribute('data-set-theme');
      applyTheme(theme);
      try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* private mode: ignore */ }
    });
  });

  // Follow the system setting until the visitor makes a choice.
  function onSystemChange(e) {
    if (!storedTheme()) applyTheme(e.matches ? 'dark' : 'light');
  }
  if (prefersDark.addEventListener) prefersDark.addEventListener('change', onSystemChange);
  else if (prefersDark.addListener) prefersDark.addListener(onSystemChange);

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  /* ---------- Cover intro ---------- */

  var coverFaces = document.querySelector('.faces--cover');
  var coverSweep = document.querySelector('.cover .sweep');

  function runSweep(el) {
    if (!el || reduceMotion.matches) return;
    el.classList.remove('run');
    void el.offsetWidth;                       // restart the animation
    el.classList.add('run');
  }

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add('is-loaded');
      if (reduceMotion.matches) return;
      // the faces meet after 800ms, then lock with a shutter flash while the strip light sweeps
      setTimeout(function () {
        if (coverFaces) coverFaces.classList.add('is-locked');
        runSweep(coverSweep);
      }, 800);
    });
  });

  var coverBrand = document.querySelector('.cover__brand');
  if (coverBrand) coverBrand.addEventListener('mouseenter', function () { runSweep(coverSweep); });

  /* ---------- Fade up on scroll ---------- */

  var sections = Array.prototype.slice.call(document.querySelectorAll('.section'));

  sections.forEach(function (section) {
    section.querySelectorAll('.reveal').forEach(function (el, i) {
      el.style.setProperty('--i', Math.min(i, 6));
    });
  });

  // Shutters are clipped to zero area, which IntersectionObserver treats as invisible,
  // so watch each section and open all of its shutters together (staggered by --i).
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    sections.forEach(function (s) { revealObserver.observe(s); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Progress indicator ---------- */

  var progressLinks = {};
  document.querySelectorAll('.progress a').forEach(function (a) {
    progressLinks[a.getAttribute('href').slice(1)] = a;
  });

  var counter = document.querySelector('[data-count]');
  function setCurrent(id) {
    var index = sections.findIndex(function (s) { return s.id === id; });
    if (counter && index > -1) counter.textContent = String(index + 1).padStart(2, '0');
    Object.keys(progressLinks).forEach(function (key) {
      if (key === id) progressLinks[key].setAttribute('aria-current', 'true');
      else progressLinks[key].removeAttribute('aria-current');
    });
  }
  setCurrent(sections[0].id);

  if ('IntersectionObserver' in window) {
    var visible = {};
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.intersectionRatio; });
      var best = null, bestRatio = 0;
      sections.forEach(function (s) {
        if ((visible[s.id] || 0) > bestRatio) { best = s.id; bestRatio = visible[s.id]; }
      });
      if (best) setCurrent(best);
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Logo: split-flap flip across the seam ---------- */

  var flap = document.querySelector('.faces--flap');
  var flipButton = document.querySelector('[data-flip]');
  var flapTimer = null;

  function unfold() {
    flap.classList.add('is-flipping');
    flap.classList.remove('is-folded');
  }

  function flip() {
    if (!flap) return;
    if (reduceMotion.matches) return;
    clearTimeout(flapTimer);
    flap.classList.add('is-flipping', 'is-folded');   // fold both halves into the seam
    flapTimer = setTimeout(unfold, 900);              // then open them again
  }

  if (flap) {
    if (!reduceMotion.matches && 'IntersectionObserver' in window) {
      flap.classList.add('is-folded');
      var flapObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          flapTimer = setTimeout(unfold, 500);
          flapObserver.disconnect();
        }
      }, { threshold: 0.6 });
      flapObserver.observe(flap);
    }
    if (flipButton) flipButton.addEventListener('click', flip);
  }

  /* ---------- App screens: tabs ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panel = document.getElementById('screen');

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    var name = tab.getAttribute('data-screen');
    panel.querySelectorAll('[data-screen-panel]').forEach(function (p) {
      p.hidden = p.getAttribute('data-screen-panel') !== name;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- App: looping Day view demo ---------- */
  /* Tasks and times are the ones shown in the app screens. */

  var demo = document.querySelector('.demo');
  if (demo) {
    var blocks = {};
    demo.querySelectorAll('[data-block]').forEach(function (b) { blocks[b.getAttribute('data-block')] = b; });
    var steps = demo.querySelectorAll('[data-step]');

    var BEFORE = { report: [0.5, 1], admin: [1.5, 1], gym: [2.5, 1] };
    var AFTER  = { report: [0.5, 0.5], admin: [2, 1], gym: [3, 1] };

    function place(name, pos, after) {
      var b = blocks[name];
      b.style.setProperty('--start', pos[0]);
      b.style.setProperty('--len', pos[1]);
      b.classList.toggle('is-short', pos[1] <= 0.5);
      var time = b.querySelector('[data-before]');
      if (time) time.textContent = time.getAttribute(after ? 'data-after' : 'data-before');
    }

    function setPhase(phase) {
      demo.setAttribute('data-phase', String(phase));
      place('report', phase >= 2 ? AFTER.report : BEFORE.report, phase >= 2);
      place('admin', phase >= 3 ? AFTER.admin : BEFORE.admin, phase >= 3);
      place('gym', phase >= 3 ? AFTER.gym : BEFORE.gym, phase >= 3);
      steps.forEach(function (s) {
        s.classList.toggle('is-on', Number(s.getAttribute('data-step')) === phase);
      });
    }

    // phase: 0 start · 1 new fixed task lands · 2 shrink · 3 move · 4 fixed stays
    var timeline = [[0, 1400], [1, 1800], [2, 1800], [3, 1800], [4, 3000]];
    var step = 0, demoTimer = null, running = false;

    function tick() {
      setPhase(timeline[step][0]);
      demoTimer = setTimeout(function () {
        step = (step + 1) % timeline.length;
        tick();
      }, timeline[step][1]);
    }
    function start() {
      if (running || reduceMotion.matches) return;
      running = true;
      tick();
    }
    function stop() {
      running = false;
      clearTimeout(demoTimer);
    }

    function showStatic() {
      stop();
      setPhase(4);
      steps.forEach(function (s) { s.classList.add('is-on'); });
    }

    if (reduceMotion.matches) {
      showStatic();
    } else {
      setPhase(0);
      var inView = false;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          inView = entries[0].isIntersecting;
          if (inView && !document.hidden) start(); else stop();
        }, { threshold: 0.3 }).observe(demo.closest('.section') || demo);
      } else {
        start();
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else if (inView) start();
      });
    }

    function onMotionChange() {
      if (reduceMotion.matches) showStatic();
      else { step = 0; start(); }
    }
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionChange);
  }

  /* ---------- Brushed steel: the light sweep follows scroll, and the cursor on hover ---------- */

  var steel = Array.prototype.slice.call(document.querySelectorAll('.steel'));
  var hovered = null, ticking = false;

  function sweepFromScroll() {
    ticking = false;
    var vh = window.innerHeight;
    steel.forEach(function (el) {
      if (el === hovered) return;
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      // 0 as the plate enters at the bottom, 1 as it leaves at the top
      var p = (vh - r.top) / (vh + r.height);
      el.style.setProperty('--sweep', Math.max(0, Math.min(1, p)).toFixed(3));
    });
  }
  function requestSweep() {
    if (!ticking) { ticking = true; requestAnimationFrame(sweepFromScroll); }
  }

  if (!reduceMotion.matches) {
    window.addEventListener('scroll', requestSweep, { passive: true });
    window.addEventListener('resize', requestSweep);
    sweepFromScroll();

    steel.forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        hovered = el;
        var r = el.getBoundingClientRect();
        el.style.setProperty('--sweep', ((e.clientX - r.left) / r.width).toFixed(3));
      });
      el.addEventListener('pointerleave', function () {
        hovered = null;
        requestSweep();
      });
    });
  }

  /* ---------- Lazy images inside closed shutters ---------- */
  /* A clipped shutter has no visible area, so native lazy loading would wait until it opens.
     Load a section's images once it is within one screen of the viewport instead. */

  if ('IntersectionObserver' in window) {
    var preload = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
          if (img.closest('[hidden]') || getComputedStyle(img.closest('figure') || img).display === 'none') return;
          img.loading = 'eager';
        });
        preload.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px 100% 0px' });
    sections.forEach(function (s) { preload.observe(s); });
  }

  /* ---------- Image slots ---------- */
  /* Photos dropped into assets/industrial/ replace the CSS materials, with no code change.
     Each slot is checked once; a missing file leaves the CSS material in place. */

  var SLOTS = {
    'concrete-light.jpg': '--slot-concrete-light',
    'concrete-dark.jpg': '--slot-concrete-dark',
    'steel.jpg': '--slot-steel-img'
  };
  function probeSlots() {
    Object.keys(SLOTS).forEach(function (file) {
      var url = new URL('../assets/industrial/' + file, document.baseURI).href;
      var probe = new Image();
      probe.onload = function () { root.style.setProperty(SLOTS[file], 'url("' + url + '")'); };
      probe.src = url;
    });
  }
  if (document.readyState === 'complete') probeSlots();
  else window.addEventListener('load', probeSlots);
})();
