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
  function showAll() { all('[data-rise]').forEach(function (e) { e.classList.add('is-in'); }); }

  function scene(name, init) { scenes.push({ name: name, init: init }); }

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
        var off = s.init({ gsap: gsap, ScrollTrigger: ScrollTrigger, reduced: reduced, root: root });
        if (typeof off === 'function') cleanups.push(off);
      } catch (e) {
        failed = true;
        console.error('scene ' + s.name, e);
      }
    });
    /* a broken scene drops the whole page to the finished still */
    if (failed && !forceStill) { teardown(); showAll(); run(true); }
  }

  function restart() { teardown(); run(false); if (mqReduce.matches) showAll(); ScrollTrigger.refresh(); }

  function theme() {
    var buttons = all('[data-theme-toggle]');
    function sync() {
      var dark = html.getAttribute('data-theme') === 'dark';
      buttons.forEach(function (b) {
        b.removeAttribute('aria-pressed');
        b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      });
      /* the browser bar follows the page, not only the system setting */
      var ground = getComputedStyle(html).getPropertyValue('--violet-bg').trim();
      if (ground) all('meta[name="theme-color"]').forEach(function (m) { m.content = ground; });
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

  /* any [data-reveal-email] button becomes a mail link; the address is joined only on request */
  function email() {
    var live = doc.createElement('p');
    live.className = 'sr';
    live.setAttribute('aria-live', 'polite');
    doc.body.appendChild(live);
    doc.addEventListener('click', function (ev) {
      var button = ev.target.closest && ev.target.closest('[data-reveal-email]');
      if (!button || !button.isConnected) return;
      var parts = ['jagadeeshthiruveedula77', 'gmail.com'], address = parts.join('@');
      var link = doc.createElement('a');
      link.className = button.className.replace(/\b(jsonly|cz-reveal)\b/g, '').trim() + ' btn--addr';
      link.href = 'mailto:' + address;
      link.append(parts[0], doc.createElement('wbr'), '@' + parts[1]);
      button.replaceWith(link);
      link.focus();
      live.textContent = 'Email address shown: ' + address;
    });
  }

  /* enlarged text wraps the header onto more rows: keep anchor offsets true, and let a tall one scroll away */
  function header() {
    var bar = doc.querySelector('.op-top');
    if (!bar || !('ResizeObserver' in window)) return;
    function fit() {
      var tall = bar.offsetHeight > innerHeight * 0.25 || matchMedia('(max-height: 500px)').matches;
      bar.style.position = tall ? 'static' : '';
      html.style.setProperty('--header-h', (tall ? 0 : bar.offsetHeight) + 'px');
    }
    new ResizeObserver(fit).observe(bar);
    addEventListener('resize', fit);
  }

  function start() {
    try {
      header();
      theme();
      email();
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
      addEventListener('beforeprint', function () {
        showAll();
        all('details').forEach(function (d) { d.open = true; });
        /* paper gets the finished drawing, including scenes not scrolled to yet */
        gsap.globalTimeline.getChildren(false, true, true).forEach(function (t) { t.progress(1); });
      });
    } catch (e) {
      console.error(e);
      html.classList.remove('motion');
      showAll();
    }
  }

  return { scene: scene, start: start };
})();
