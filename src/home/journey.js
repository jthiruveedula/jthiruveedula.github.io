import { OP } from './base.js'

OP.scene('journey', function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.jr-nav a'));
  /* the record-shape view is gone: hide any button that still asks for it */
  Array.prototype.forEach.call(document.querySelectorAll('[data-open-compare]'), function (b) { b.hidden = true; });
  if (!('IntersectionObserver' in window)) return function () {};
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });

  function set(cur) {
    links.forEach(function (a, i) {
      if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  /* the section crossing a thin band 40% down the screen belongs to the last link at or before it */
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      if (!x.isIntersecting) return;
      var cur = 0;
      targets.forEach(function (t, i) {
        if (t && (t === x.target || x.target.contains(t) || t.compareDocumentPosition(x.target) & Node.DOCUMENT_POSITION_FOLLOWING)) cur = i;
      });
      set(cur);
      end();
    });
  }, { rootMargin: '-40% 0px -59% 0px' });
  Array.prototype.forEach.call(document.querySelectorAll('main section'), function (s) { io.observe(s); });
  /* the last section may be too short to reach the band */
  function end() { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) set(links.length - 1); }
  addEventListener('scroll', end, { passive: true });
  set(0);
  return function () { io.disconnect(); removeEventListener('scroll', end); };
});
