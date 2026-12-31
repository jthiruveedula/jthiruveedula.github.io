import { OP } from '../shared/base.js'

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
    window.location.href = link.href;
  }, { signal: ac.signal });

  if (reduced) return function () { ac.abort(); };

  /* one idea: the flagged answer leaves Learn, goes round and lands on Release as a pass */
  var ctx = gsap.context(function () {
    gsap.utils.selector(root)('.cz-lp').forEach(function (svg) {
      if (!svg.getBoundingClientRect().width) return;
      var route = svg.querySelector('.cz-route'), mover = svg.querySelector('.cz-mover');
      var red = svg.querySelector('.cz-tok--red'), green = svg.querySelector('.cz-tok--green'), pass = svg.querySelector('.cz-mg');
      var len = route.getTotalLength(), run = { t: 0 };
      function place() {
        var p = route.getPointAtLength(len * run.t);
        mover.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      }
      /* how far along the ring the Evaluate node sits, measured on this drawing's own path */
      var node = svg.querySelectorAll('.cz-nd')[3], nx = node.cx.baseVal.value, ny = node.cy.baseVal.value, at = 0, near = Infinity;
      for (var i = 0; i <= 400; i++) {
        var q = route.getPointAtLength(len * i / 400), d = Math.hypot(q.x - nx, q.y - ny);
        if (d < near) { near = d; at = i / 400; }
      }
      place();
      gsap.set(green, { opacity: 0 });
      gsap.set(pass, { opacity: 0 });
      var tl = gsap.timeline({ paused: true })
        .set(mover, { opacity: 1 })
        .set(red, { opacity: 0 }, 0)
        .to(run, { t: at, duration: 1.3, ease: 'power2.inOut', onUpdate: place }, 0)
        .to(pass, { opacity: 1, duration: .3 }, 1.3)
        .to(run, { t: 1, duration: .8, ease: 'power2.inOut', onUpdate: place }, 1.65)
        .set([red, green], { opacity: 1 }, 2.45)
        .set(mover, { opacity: 0 }, 2.45);
      ScrollTrigger.create({ trigger: svg, start: OP.fits(svg), once: true, onEnter: function () { tl.play(); } });
    });
  }, root);

  return function () { ac.abort(); ctx.revert(); };
});
