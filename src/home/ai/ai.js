import { OP } from '../shared/base.js'

OP.scene('ai', function ({ gsap, ScrollTrigger, reduced, root }) {
  /* everything is drawn at rest; motion only replays how it got there */
  if (reduced) return;
  var ctx = gsap.context(function (self) {
    function one(s) { return root.querySelector(s); }
    function all(s) { return [].slice.call(root.querySelectorAll(s)); }
    /* a drawing taller than a phone screen waits until most of it is in view */
    var phone = matchMedia('(max-width: 767.98px)').matches;
    function when(el, phoneStart, fn) { ScrollTrigger.create({ trigger: el, start: phone ? phoneStart : 'top 65%', once: true, onEnter: fn }); }

    /* answers: a bad prompt stops at gate one, a good one passes all the way */
    var links = all('.ai-ans > .ai-l'), dots = all('.ai-ans > .ai-l > i'), t = gsap.timeline({ paused: true });
    function travel(i) {
      var l = links[i];
      function dir() { return parseFloat(getComputedStyle(l).getPropertyValue('--dir')) || 1; }
      return {
        x: function () { return l.offsetWidth > l.offsetHeight ? dir() * l.offsetWidth : 0; },
        y: function () { return l.offsetWidth > l.offsetHeight ? 0 : l.offsetHeight; }
      };
    }
    function run(i, seconds) {
      t.set(dots[i], { opacity: 1 })
        .fromTo(dots[i], { x: 0, y: 0 }, Object.assign(travel(i), { duration: seconds, ease: 'none', immediateRender: false }))
        .set(dots[i], { opacity: 0 });
    }
    t.set(dots[0], { backgroundColor: 'var(--stop)' });
    run(0, 0.4);
    t.fromTo('.ai-ans .ai-gate1', { '--stem': 0 }, { '--stem': 1, duration: 0.3 })
        .fromTo('.ai-ans .ai-stop', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, '<')
      .set(dots[0], { clearProps: 'backgroundColor' }, '+=0.4');
    dots.forEach(function (d, i) { run(i, 0.22); });
    t.fromTo('.ai-card .ai-thread', { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power2.out' });
    when(one('.ai-ans'), 'top 15%', function () { t.play(); });

    /* agent: the request arrives, one tool is chosen, the result comes back */
    var fig = one('.ai-y'), dot = one('.ai-run');
    gsap.set('.ai-lit', { opacity: 0 });
    when(fig, 'top 30%', function () {
      self.add(function () {
        var o = fig.getBoundingClientRect();
        function box(s) {
          var r = fig.querySelector(s).getBoundingClientRect();
          return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top,
            x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
        }
        var req = box('.ai-req .ai-ico'), ag = box('.ai-agent .sym'), tool = box('.ai-picked .dg-node'),
          res = box('.ai-res .ai-ico'), tools = box('.ai-tools'), into, out;
        if (matchMedia('(min-width: 1180px)').matches) {
          into = [[tools.l + 20, ag.y], [tools.l + 20, tool.y], [tool.l, tool.y]];
          out = [[tool.r, tool.y], [tools.r - 20, tool.y], [tools.r - 20, res.y], [res.x, res.y]];
        } else {
          into = [[ag.x, tool.y], [tool.l, tool.y]];
          out = [[ag.x, tool.y], [res.x, res.y]];
        }
        var s = gsap.timeline();
        /* each leg takes its share of the time by length, so the dot keeps one speed round corners */
        function path(from, points, seconds) {
          var legs = points.map(function (p, i) { var a = i ? points[i - 1] : from; return Math.hypot(p[0] - a[0], p[1] - a[1]); });
          var total = legs.reduce(function (n, d) { return n + d; }, 0) || 1;
          points.forEach(function (p, i) { s.to(dot, { x: p[0], y: p[1], duration: seconds * legs[i] / total, ease: 'none' }); });
        }
        s.set(dot, { x: req.x, y: req.y, opacity: 1 });
        path([req.x, req.y], [[ag.x, ag.y]], 0.5);
        s.to('.ai-tools li:not(.ai-picked)', { opacity: 0.45, duration: 0.3 })
          .to('.ai-lit', { opacity: 1, duration: 0.3 }, '<');
        path([ag.x, ag.y], into, 0.45);
        s.set(dot, { opacity: 0 }).set(dot, { x: out[0][0], y: out[0][1], opacity: 1 }, '+=0.15');
        path(out[0], out.slice(1), 0.35);
        s.set(dot, { opacity: 0 })
          .fromTo('.ai-res', { y: 8 }, { y: 0, duration: 0.3, ease: 'power2.out' })
          .to('.ai-tools li:not(.ai-picked)', { opacity: 1, duration: 0.3 }, '<');
      });
    });
  }, root);
  return function () { ctx.revert(); };
});
