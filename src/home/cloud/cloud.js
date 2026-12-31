import { OP } from '../shared/base.js'

OP.scene('cloud', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced) return function () {};
  function q(s, from) { return Array.prototype.slice.call((from || root).querySelectorAll(s)); }

  var ctx = gsap.context(function () {
    /* NRG, the one motion: the bridge is drawn, each phase is ticked, the old side steps back, the way back appears */
    var nrg = root.querySelector('.cl-nrg');
    /* AWS is live (blue) while the bridge is crossed, then steps back to its resting grey */
    var aws = q('.cl-aws', nrg)[0];
    aws.classList.add('is-live', 'is-story');
    var sw = gsap.timeline({ paused: true })
      .fromTo(q('.cl-bridge', nrg), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' })
      .fromTo(q('.cl-tick', nrg), { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.3, ease: 'power2.out' })
      .call(function () { aws.classList.remove('is-live'); }, null, '+=0.1')
      .fromTo(q('.cl-back', nrg), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' })
      .fromTo(q('.cl-head, .cl-waylab', nrg), { opacity: 0 }, { opacity: 1, duration: 0.15 })
      .call(function () { aws.classList.remove('is-story'); });
    ScrollTrigger.create({ trigger: nrg, start: 'top 65%', once: true, onEnter: function () { sw.play(); } });

    /* the record rides the whole pipe */
    var rail = root.querySelector('.cl-rail'), row = root.querySelector('.cl-row');
    gsap.fromTo(row, { x: function () { return -Math.max(0, row.offsetLeft); } }, {
      x: 0, ease: 'none',
      scrollTrigger: { trigger: rail, start: 'top bottom', end: 'top 55%', scrub: 0.5, invalidateOnRefresh: true }
    });

    /* the fork: blue to purple at the LLM, then one token each way */
    var svg = q('.cl-fork').filter(function (s) { return s.getBoundingClientRect().width; })[0];
    if (!svg) return;
    var tall = svg.classList.contains('cl-fork--t');
    var f = gsap.timeline({ scrollTrigger: { trigger: svg, start: OP.fits(svg), once: true } });
    var draw = { strokeDasharray: 1, strokeDashoffset: 1 }, done = { strokeDashoffset: 0, duration: 0.5, ease: 'none' };
    f.fromTo(q('.cl-blue', svg), draw, Object.assign({}, done))
      .fromTo(q('.cl-s1', svg), draw, Object.assign({}, done), '+=0.25')
      .fromTo(q('.cl-s2', svg), draw, Object.assign({}, done), '+=0.1');
    var t1 = svg.querySelector('.cl-t1'), t2 = svg.querySelector('.cl-t2');
    var a = tall ? [{ x: -88, y: -118 }, { x: 0, y: -94 }, { x: 0, y: 0 }] : [{ x: -284, y: 80 }, { x: -246, y: 0 }, { x: 0, y: 0 }];
    var b = tall ? [{ x: 88, y: -118 }, { x: 0, y: -94 }, { x: 0, y: 0 }] : [{ x: -82, y: -80 }, { x: -44, y: 0 }, { x: 0, y: 0 }];
    [[t1, a], [t2, b]].forEach(function (p) {
      f.fromTo(p[0], Object.assign({ opacity: 0 }, p[1][0]), Object.assign({ opacity: 1, duration: 0.3, immediateRender: true }, p[1][1]), '>')
        .to(p[0], Object.assign({ duration: 0.5, ease: 'power2.out' }, p[1][2]), '>');
    });
  }, root);

  return function () { root.querySelector('.cl-aws').classList.remove('is-live', 'is-story'); ctx.revert(); };
});
