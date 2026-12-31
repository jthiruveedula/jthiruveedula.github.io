import { OP } from './base.js'

/* CSS holds the finished drawing. Each from() sets a start state and plays once. */
OP.scene('cloud', function ({ gsap, reduced, root }) {
  if (reduced) return function () {};

  var ctx = gsap.context(function () {
    function q(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
    function onEnter(el) { return gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } }); }
    var settle = { y: 16, opacity: 0, duration: 0.25, ease: 'power2.out' };

    /* DRAW: the merge */
    var merge = root.querySelector('.cl-merge');
    onEnter(merge).from(merge.querySelector('.cl-join'), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, ease: 'power2.out' });

    /* SETTLE: the HCA store */
    var vault = root.querySelector('.cl-vault');
    onEnter(vault).from(vault.querySelector('.cl-lock'), Object.assign({}, settle));

    /* DRAW the bridge and its way back, SETTLE each phase */
    var bridge = root.querySelector('.cl-bridge');
    onEnter(bridge)
      .from(bridge.querySelector('.cl-beam'), { scaleX: 0, duration: 0.6, ease: 'none' })
      .from(q('.cl-phase'), Object.assign({ stagger: 0.15 }, settle), 0.15)
      .from(bridge.querySelector('.cl-way'), { scaleX: 0, duration: 0.4, ease: 'power2.out' }, '>');

    /* TRACK the COBOL token to the test, then GRADE both verdicts.
       Only the drawing in use has a size, so each one waits for its own trigger. */
    q('.cl-fork').forEach(function (svg) {
      var token = svg.querySelector('.cl-tok');
      onEnter(svg)
        .from(token, { x: Number(token.getAttribute('data-from')), duration: 0.9, ease: 'power1.inOut' })
        .addLabel('verdict')
        .from(svg.querySelectorAll('.cl-grade'), { opacity: 0, duration: 0.25, stagger: 0.2, ease: 'power2.out' }, 'verdict')
        .from(svg.querySelectorAll('.cl-mark'), { scale: 0.9, transformOrigin: '50% 50%', duration: 0.25, stagger: 0.2, ease: 'power2.out' }, 'verdict');
    });
  }, root);

  return function () { ctx.revert(); };
});
