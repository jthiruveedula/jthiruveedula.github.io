import { OP } from './base.js'

OP.scene('opening', function ({ reduced, root }) {
  if (reduced || !('IntersectionObserver' in window)) return function () {};
  var past = root.querySelector('.op-past');
  if (!past || past.getBoundingClientRect().top < innerHeight * 0.6) return function () {};
  var io = new IntersectionObserver(function (list) {
    if (!list[0].isIntersecting) return;
    past.classList.add('is-drawing');
    io.disconnect();
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(past.querySelector('.op-map'));
  return function () { io.disconnect(); past.classList.remove('is-drawing'); };
});
