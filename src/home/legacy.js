import { OP } from './base.js'

OP.scene('legacy', function ({ gsap, reduced, root }) {
  if (reduced) return function () {};
  var ctx = gsap.context(function () {
    function q(s) { return root.querySelector(s); }
    function qa(s) { return Array.from(root.querySelectorAll(s)); }
    var flow = q('.lg-flow'), gate = q('.lg-gate'), token = q('.lg-token');

    /* a point on the drawing, measured when the tween starts */
    function at(sel, axis) {
      return function () {
        var a = flow.getBoundingClientRect(), b = q(sel).getBoundingClientRect();
        return axis === 'x' ? b.left + b.width / 2 - a.left : b.top + b.height / 2 - a.top;
      };
    }
    function draw(tl, sel, axis, time) {
      var from = {}, to = { duration: 0.34, ease: 'power2.inOut', stagger: 0.08 };
      from[axis] = 0; to[axis] = 1;
      tl.fromTo(qa(sel), from, to, time);
    }

    /* draw the fan-in, then the record tracks through Talend into the platform and down */
    var fan = gsap.timeline({ paused: true });
    draw(fan, '.lg-in', 'scaleX', 0);
    draw(fan, '.lg-bus', 'scaleY', 0.34);
    draw(fan, '.lg-out, .lg-link .lg-w', 'scaleX', 0.66);
    draw(fan, '.lg-drop', 'scaleY', 1.7);
    fan.set(token, { opacity: 1 }, 0.4)
      .fromTo(token, { x: at('.lg-src li:nth-child(2)', 'x'), y: at('.lg-src li:nth-child(2)', 'y') },
        { x: at('.lg-drum', 'x'), y: at('.lg-drum', 'y'), duration: 1.3, ease: 'power1.inOut', immediateRender: false }, 0.4)
      .to(token, { y: function () { return flow.offsetHeight + 24; }, duration: 0.45, ease: 'power2.in' }, 1.75)
      .set(token, { opacity: 0 }, 2.2);
    gsap.set(token, { opacity: 0 });
    OP.once(flow, fan);
    fan.timeScale(1);

    /* two cuts fall, the three fields settle apart, the blue pipe carries them out */
    var cut = gsap.timeline({ paused: true })
      .fromTo(qa('.lg-rule'), { scaleY: 0 }, { scaleY: 1, duration: 0.18, ease: 'power4.in', stagger: 0.16 }, 0.2)
      .fromTo(qa('.lg-group'), {
        opacity: 0,
        x: function (i) { return window.innerWidth < 768 ? 0 : [14, 0, -14][i]; },
        y: -14
      }, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: 'back.out(1.5)', stagger: 0.06 }, 0.65)
      .fromTo(q('.lg-exit__pipe'), { clipPath: 'inset(0% 0% -100px 100%)' },
        { clipPath: 'inset(0% 0% -100px 0%)', duration: 0.6, ease: 'power2.inOut', clearProps: 'clipPath' }, 1.1);
    OP.once(gate.querySelector('.lg-fields'), cut);
    cut.timeScale(1);
  }, root);
  return function () { ctx.revert(); };
});
