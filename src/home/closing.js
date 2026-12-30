import { OP } from './base.js'

OP.scene('closing', function ({ gsap, ScrollTrigger, reduced, root }) {
  var button = root.querySelector('.cz-reveal'), live = root.querySelector('.cz-live'), ac = new AbortController();
  if (button) button.addEventListener('click', function () {
    var address = ['jagadeeshthiruveedula77', 'gmail.com'].join('@');
    var link = document.createElement('a');
    link.className = 'btn btn--primary';
    link.href = 'mailto:' + address;
    link.textContent = address;
    button.replaceWith(link);
    link.focus();
    if (live) live.textContent = 'Email address shown: ' + address;
  }, { signal: ac.signal });

  if (reduced) return function () { ac.abort(); };

  var ctx = gsap.context(function () {
    var q = gsap.utils.selector(root);
    function shown(el) { return el.getBoundingClientRect().width > 0; }
    function drawn(paths, tl, dur, at) {
      paths.forEach(function (p) {
        var n = p.getTotalLength();
        tl.fromTo(p, { strokeDasharray: n + ' ' + n, strokeDashoffset: n },
          { strokeDashoffset: 0, duration: dur, ease: 'none', clearProps: 'strokeDasharray,strokeDashoffset', immediateRender: true }, at);
      });
    }

    /* DRAW the pipe and the return last, SETTLE the arcs, TRACK the flagged answer */
    q('.cz-lp').filter(shown).forEach(function (svg) {
      var one = function (s) { return [svg.querySelector(s)]; };
      var mover = svg.querySelector('.cz-mover'), green = one('.cz-tok--green');
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', mover.getAttribute('data-path'));
      var run = { t: 0 }, len = path.getTotalLength();
      var tl = gsap.timeline({ paused: true });
      drawn(one('.cz-lead'), tl, .4, 0);
      drawn(one('.cz-ring'), tl, .8, .4);
      drawn(one('.cz-back'), tl, .3, 1.2);
      tl.from(svg.querySelectorAll('.cz-arc'), { opacity: 0, y: -8, duration: .35, stagger: .12 }, 1.3)
        .from(green, { opacity: 0, duration: .01 }, 3.9)
        .fromTo(run, { t: 0 }, { t: 1, duration: 1.6, ease: 'power1.inOut', onUpdate: function () {
          var p = path.getPointAtLength(len * run.t);
          mover.setAttribute('cx', p.x); mover.setAttribute('cy', p.y);
          mover.style.opacity = run.t > 0 && run.t < 1 ? 1 : 0;
          mover.style.fill = run.t > .8 ? 'var(--pass)' : '';
        } }, 2.3);
      ScrollTrigger.create({ trigger: svg, start: 'top 70%', once: true, onEnter: function () { tl.play(); } });
    });

    q('.cz-screen').forEach(function (screen) {
      var tl = gsap.timeline();
      drawn([].slice.call(screen.querySelectorAll('.cz-draw')), tl, .6, 0);
      tl.from(screen.querySelectorAll('.cz-tile'), { y: 10, opacity: 0, duration: .3, stagger: .08 }, 0);
      OP.once(screen, tl);
    });

    /* one token leaves the themes and travels up */
    q('.cz-up').forEach(function (dot) {
      var t = gsap.from(dot, { attr: { cy: 44 }, opacity: 0, duration: 1, ease: 'power1.inOut', paused: true });
      ScrollTrigger.create({ trigger: dot.closest('.cz-hand'), start: 'top 90%', once: true, onEnter: function () { t.play(); } });
    });

    q('.cz-end').forEach(function (end) {
      var tl = gsap.timeline();
      drawn([].slice.call(end.querySelectorAll('.cz-thread path')), tl, .4, 0);
      tl.from(end.querySelectorAll('.cz-ans, .cz-srcs li'), { y: 8, opacity: 0, duration: .3, stagger: .08 }, 0);
      OP.once(end, tl);
    });
  }, root);

  return function () { ac.abort(); ctx.revert(); };
});
