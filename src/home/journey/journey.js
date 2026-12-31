import { OP } from '../shared/base.js'

OP.scene('journey', function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.jr-nav a'));
  /* the record-shape view is gone: hide any button that still asks for it */
  Array.prototype.forEach.call(document.querySelectorAll('[data-open-compare]'), function (b) { b.hidden = true; });
  if (!('IntersectionObserver' in window)) return function () {};
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var raf = 0;
  function mark() {
    raf = 0;
    var line = innerHeight * 0.4, cur = 0;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) cur = links.length - 1;
    /* the last part of the page belongs to no nav link until Contact arrives */
    var code = document.getElementById('toolkit');
    if (code && cur < links.length - 1 && code.getBoundingClientRect().top <= line) cur = -1;
    links.forEach(function (a, i) {
      if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function soon() { if (!raf) raf = requestAnimationFrame(mark); }
  addEventListener('scroll', soon, { passive: true });
  mark();
  return function () { removeEventListener('scroll', soon); cancelAnimationFrame(raf); };
});
