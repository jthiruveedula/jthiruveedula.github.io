import { OP } from './base.js'

/* CSS holds the finished drawing. Each from() sets a start state and plays once. */
OP.scene('cloud', function ({ gsap, reduced, root }) {
  if (reduced) return function () {};

  var ctx = gsap.context(function () {
    function q(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
    /* already past its line, as after a resize across the breakpoint: keep the finished drawing.
       A once-trigger created past its start kills itself inside create() and throws. */
    function onEnter(el, build, line) {
      line = line || 0.9;
      if (el.getBoundingClientRect().top <= innerHeight * line) return;
      build(gsap.timeline({ scrollTrigger: { trigger: el, start: 'top ' + line * 100 + '%', once: true } }));
    }
    var settle = { y: 16, opacity: 0, duration: 0.25, ease: 'power2.out' };

    /* DRAW: the merge */
    var merge = root.querySelector('.cl-merge');
    var join = merge.querySelector('.cl-join');
    onEnter(join, function (tl) { tl.from(join, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, ease: 'power2.out' }); });

    /* SETTLE: the HCA store */
    var vault = root.querySelector('.cl-vault');
    var lock = vault.querySelector('.cl-lock');
    onEnter(lock, function (tl) { tl.from(lock, Object.assign({}, settle)); });

    /* DRAW the bridge and its way back, SETTLE each phase */
    var bridge = root.querySelector('.cl-bridge');
    var beam = bridge.querySelector('.cl-beam');
    /* triggered by the drawing's top edge, so the way back never waits below its own label */
    onEnter(bridge, function (tl) {
      tl.from(beam, { scaleX: 0, duration: 0.6, ease: 'none' })
        .from(q('.cl-phase'), Object.assign({ stagger: 0.15 }, settle), 0.15)
        .from(bridge.querySelector('.cl-way'), { scaleX: 0, duration: 0.4, ease: 'power2.out' }, '>')
        /* the label arrives with its path, never over blank ground */
        .from(bridge.querySelector('.cl-wayname'), { opacity: 0, duration: 0.25, ease: 'power2.out' }, '<');
    });

    /* TRACK the COBOL token to the test, then GRADE both verdicts.
       Only the drawing in use has a size, so each one waits for its own trigger. */
    q('.cl-fork').forEach(function (svg) {
      var token = svg.querySelector('.cl-tok');
      onEnter(svg, function (tl) {
        tl.from(token, { x: Number(token.getAttribute('data-from')), duration: 0.5, ease: 'power1.inOut' })
        .addLabel('verdict')
        /* the outcome words stay put; only the tick and the cross are graded */
        .from(svg.querySelectorAll('.cl-mark'), { opacity: 0, scale: 0.9, transformOrigin: '50% 50%', duration: 0.25, stagger: 0.2, ease: 'power2.out' }, 'verdict');
      }, 0.85);
    });
  }, root);

  return function () { ctx.revert(); };
});
