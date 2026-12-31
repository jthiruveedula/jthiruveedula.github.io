import { OP } from '../shared/base.js'

OP.scene('legacy', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced) return function () {};
  var ctx = gsap.context(function () {
    var strip = root.querySelector('.lg-strip');

    /* the one motion: two cuts fall, then the three fields separate */
    var cut = gsap.timeline({ paused: true })
      .fromTo(root.querySelectorAll('.lg-rule'), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: 'power2.inOut', stagger: 0.35 }, 0.2)
      .fromTo(root.querySelectorAll('.lg-group'), {
        opacity: 0,
        x: function (i) { return window.innerWidth < 768 ? 0 : [14, 0, -14][i]; },
        y: function (i) { return window.innerWidth < 768 ? [8, 0, -8][i] : 0; }
      }, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out' }, 1.05);
    ScrollTrigger.create({ trigger: strip, start: 'top 70%', once: true, onEnter: function () { cut.play(); } });
  }, root);
  return function () { ctx.revert(); };
});
