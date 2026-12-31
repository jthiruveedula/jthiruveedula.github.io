import { OP } from './base.js'

OP.scene('cloud', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced) return function () {};
  function q(s, from) { return Array.prototype.slice.call((from || root).querySelectorAll(s)); }
  var wide = matchMedia('(min-width:1100px)').matches;
  var aws = root.querySelector('.cl-aws');

  var ctx = gsap.context(function () {
    /* CUT: the slate */
    var slate = root.querySelector('.cl-slate');
    var cut = gsap.timeline();
    cut.fromTo(slate, { '--cut': 0 }, { '--cut': 1, duration: 0.3, ease: 'power3.out' })
      .fromTo(q('.slate__title', slate), { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.3);
    OP.once(slate, cut);

    /* DRAW each stop, SETTLE its figure */
    aws.classList.add('is-live');
    var stops = q('.cl-stop').map(function (stop) {
      var tl = gsap.timeline({ paused: true });
      var lines = q('.cl-dr', stop), ticks = q('.cl-tick', stop), num = q('.cl-fig-n', stop);
      tl.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.02, ease: 'power2.out' }, 0);
      if (num.length) tl.fromTo(num, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 0.25);
      if (ticks.length) {
        tl.fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: 0.25 }, 0.4);
        tl.call(function () { aws.classList.remove('is-live'); }, null, '+=0.1');
      }
      return tl;
    });

    /* TRACK: the record rides the whole pipe */
    var rail = root.querySelector('.cl-rail'), row = root.querySelector('.cl-row');
    function back() { return -Math.max(0, row.offsetLeft); }
    gsap.fromTo(row, { x: back }, {
      x: 0, ease: 'none',
      scrollTrigger: {
        trigger: rail, start: 'top bottom', end: 'top 55%', scrub: 0.5, invalidateOnRefresh: true,
        onUpdate: function (self) { if (wide) stops.forEach(function (tl, i) { if (self.progress >= i * 0.3) tl.play(); }); }
      }
    });
    q('.cl-stop').forEach(function (stop, i) {
      ScrollTrigger.create({
        trigger: stop.querySelector('.cl-fig'), start: wide ? 'top 60%' : 'top 82%', once: true,
        onEnter: function () { gsap.delayedCall(wide ? i * 0.35 : 0, function () { stops[i].play(); }); }
      });
    });

    /* the fork: GRADE blue to purple at the LLM, then TRACK one token each way */
    var svg = q('.cl-fork').filter(function (s) { return s.getBoundingClientRect().width; })[0];
    if (!svg) return;
    var tall = svg.classList.contains('cl-fork--t');
    var f = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%', once: true } });
    var draw = { strokeDasharray: 1, strokeDashoffset: 1 }, done = { strokeDashoffset: 0, duration: 0.5, ease: 'none' };
    f.fromTo(q('.cl-blue', svg), draw, Object.assign({}, done))
      .fromTo(q('.cl-s1', svg), draw, Object.assign({}, done), '+=0.25')
      .fromTo(q('.cl-s2', svg), draw, Object.assign({}, done), '+=0.1');
    var t1 = svg.querySelector('.cl-t1'), t2 = svg.querySelector('.cl-t2');
    var a = tall ? [{ x: -88, y: -158 }, { x: 0, y: -118 }, { x: 0, y: 0 }] : [{ x: -284, y: 80 }, { x: -246, y: 0 }, { x: 0, y: 0 }];
    var b = tall ? [{ x: 88, y: -158 }, { x: 0, y: -118 }, { x: 0, y: 0 }] : [{ x: -82, y: -80 }, { x: -44, y: 0 }, { x: 0, y: 0 }];
    [[t1, a], [t2, b]].forEach(function (p, i) {
      f.fromTo(p[0], Object.assign({ opacity: 0 }, p[1][0]), Object.assign({ opacity: 1, duration: 0.3, immediateRender: true }, p[1][1]), 1.2 + i * 0.5)
        .to(p[0], Object.assign({ duration: 0.5, ease: 'power2.out' }, p[1][2]), '>');
    });
  }, root);

  return function () { aws.classList.remove('is-live'); ctx.revert(); };
});
