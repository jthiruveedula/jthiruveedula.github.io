import { OP } from './base.js'

OP.scene('ai', function ({ gsap, reduced, root }) {
  /* everything is drawn at rest; motion only replays how it got there */
  if (reduced) return;
  var ctx = gsap.context(function () {
    function one(s) { return root.querySelector(s); }
    function all(s) { return [].slice.call(root.querySelectorAll(s)); }
    var wide = matchMedia('(min-width: 1180px)').matches;
    function grow() { return wide ? { scaleX: 0 } : { scaleY: 0 }; }
    function full(o) { return Object.assign(wide ? { scaleX: 1 } : { scaleY: 1 }, o); }

    /* 6: the plug crosses, the row flows, agents and card settle */
    var t6 = gsap.timeline();
    t6.fromTo('.ai-pipe', grow(), full({ duration: 0.6, ease: 'power2.inOut' }))
      .fromTo('.ai-gcp > .ai-l > i', { '--p': 0, opacity: 1 }, { '--p': 1, duration: 0.25, stagger: 0.18, ease: 'none' })
      .to('.ai-gcp > .ai-l > i', { opacity: 0, duration: 0.1 })
      .fromTo('.ai-agents > li, .ai-out', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.12 }, 0.9)
      .fromTo('.ai-back__line', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.5 })
      .set('.ai-back__line', { clearProps: 'clipPath' });
    OP.once(one('.ai-w'), t6);

    /* 7: pipe drawn back from the card, a bad prompt stops at gate one, a good one passes */
    var links = all('.ai-ans > .ai-l'), dots = all('.ai-ans > .ai-l > i'), t7 = gsap.timeline();
    t7.fromTo(links.slice().reverse(), grow(), full({ duration: 0.14, stagger: 0.14, ease: 'none' }))
      .fromTo(dots[0], { '--p': 0, opacity: 1, backgroundColor: 'var(--stop)' }, { '--p': 1, duration: 0.45, immediateRender: false })
      .fromTo('.ai-ans .ai-stop', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 })
      .set(dots[0], { opacity: 0, clearProps: 'backgroundColor' });
    dots.forEach(function (d) {
      t7.fromTo(d, { '--p': 0, opacity: 1 }, { '--p': 1, duration: 0.25, ease: 'none', immediateRender: false }).set(d, { opacity: 0 });
    });
    t7.fromTo('.ai-card .ai-thread', { scaleX: 0 }, { scaleX: 1, duration: 0.4 });
    OP.once(one('.ai-ans'), t7);

    /* 8: one request takes the Rust branch and returns; then the strip draws */
    var t8 = gsap.timeline();
    t8.fromTo('.ai-in > i', { '--p': 0, opacity: 1 }, { '--p': 1, duration: 0.5, ease: 'none' })
      .set('.ai-in > i', { opacity: 0 })
      .fromTo('.ai-picked', { x: -14, opacity: 0.35 }, { x: 0, opacity: 1, duration: 0.4 })
      .fromTo('.ai-res', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
    OP.once(one('.ai-y'), t8);
    var t9 = gsap.timeline();
    t9.fromTo('.ai-ring > li', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, stagger: 0.18 })
      .fromTo('.ai-curl', { opacity: 0 }, { opacity: 1, duration: 0.3 });
    OP.once(one('.ai-ring'), t9);
  }, root);
  return function () { ctx.revert(); };
});
