import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/* One Pipeline foundation: scene registry, motion helpers, theme, reveal. */
export const OP = (function () {
  var doc = document, html = doc.documentElement;
  var scenes = [], cleanups = [], io = null;
  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var mqMobile = matchMedia('(max-width: 1023.98px)');
  var mqDark = matchMedia('(prefers-color-scheme: dark)');

  function all(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function headerH() {
    var h = doc.querySelector('.op-top');
    return h ? h.offsetHeight : parseFloat(getComputedStyle(html).getPropertyValue('--header-h')) || 0;
  }
  function showAll() { all('[data-rise]').forEach(function (e) { e.classList.add('is-in'); }); }

  function scene(name, init) { scenes.push({ name: name, init: init }); }

  function framed(el, extra) {
    function tall() { return el.offsetHeight > innerHeight - headerH() - 120; }
    var cfg = {
      trigger: el,
      start: function () { return tall() ? 'top 70%' : 'bottom bottom'; },
      end: function () { return tall() ? 'bottom 60%' : 'top ' + headerH() + 'px'; },
      scrub: 0.5,
      invalidateOnRefresh: true
    };
    for (var k in extra) cfg[k] = extra[k];
    return cfg;
  }

  function once(el, timeline) {
    timeline.pause();
    var d = timeline.duration();
    if (d > 0.6) timeline.timeScale(d / 0.6);
    return ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () { timeline.play(); } });
  }

  function teardown() {
    cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
  }

  function run(forceStill) {
    var reduced = forceStill || mqReduce.matches, failed = false;
    html.classList.toggle('motion', !reduced);
    scenes.forEach(function (s) {
      var root = doc.querySelector('[data-scene="' + s.name + '"]');
      if (!root) return;
      try {
        var off = s.init({ gsap: gsap, ScrollTrigger: ScrollTrigger, reduced: reduced, isMobile: mqMobile.matches, root: root });
        if (typeof off === 'function') cleanups.push(off);
      } catch (e) {
        failed = true;
        console.error('scene ' + s.name, e);
      }
    });
    /* a broken scene drops the whole page to the finished still */
    if (failed && !forceStill) { teardown(); showAll(); run(true); }
  }

  /* paper gets every story at its end; paper width can cross the mobile breakpoint, so stay still */
  var printing = false;
  function restart() { teardown(); run(printing); if (printing || mqReduce.matches) showAll(); ScrollTrigger.refresh(); }

  function theme() {
    var buttons = all('[data-theme-toggle]');
    function sync() {
      var dark = html.getAttribute('data-theme') === 'dark';
      buttons.forEach(function (b) {
        b.removeAttribute('aria-pressed');
        b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      });
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        try { localStorage.setItem('op-theme', next); } catch { /* storage blocked: the choice lasts for this visit */ }
        sync();
      });
    });
    mqDark.addEventListener('change', function () {
      var stored = null;
      try { stored = localStorage.getItem('op-theme'); } catch { /* storage blocked: follow the system */ }
      if (stored) return;
      html.setAttribute('data-theme', mqDark.matches ? 'dark' : 'light');
      sync();
    });
    sync();
  }

  function rise() {
    var els = all('[data-rise]');
    if (!('IntersectionObserver' in window)) return showAll();
    io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px', threshold: 0 });
    els.forEach(function (e) { io.observe(e); });
    /* keyboard focus must never land on something still hidden */
    doc.addEventListener('focusin', function (ev) {
      for (var n = ev.target; n && n.nodeType === 1; n = n.parentNode) if (n.hasAttribute('data-rise')) n.classList.add('is-in');
    });
    /* failsafe: whatever is on screen must be visible */
    setTimeout(function () {
      els.forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) e.classList.add('is-in');
      });
    }, 2500);
  }

  function start() {
    try {
      theme();
      gsap.registerPlugin(ScrollTrigger);
      run(false);
      rise();
      ScrollTrigger.refresh();
      mqReduce.addEventListener('change', restart);
      mqMobile.addEventListener('change', restart);
      /* layout changes (disclosures, late reflow) move trigger positions */
      var main = doc.querySelector('main'), timer = 0, last = main.offsetHeight;
      if ('ResizeObserver' in window) new ResizeObserver(function () {
        if (main.offsetHeight === last) return;
        last = main.offsetHeight;
        clearTimeout(timer);
        timer = setTimeout(function () { ScrollTrigger.refresh(); }, 200);
      }).observe(main);
      html.dataset.ready = '';
      addEventListener('beforeprint', function () {
        printing = true;
        restart();
        all('details').forEach(function (d) { d.open = true; });
      });
      addEventListener('afterprint', function () { printing = false; restart(); });
    } catch (e) {
      console.error(e);
      html.classList.remove('motion');
      showAll();
    }
  }

  /* a drawing that fits the screen plays once all of it shows; a taller one when its top nears the header */
  function fits(el) {
    return function () { return el.getBoundingClientRect().height < innerHeight - headerH() - 40 ? 'bottom 95%' : 'top 15%'; };
  }
  return { scene: scene, fits: fits, framed: framed, once: once, headerH: headerH, start: start };
})();
