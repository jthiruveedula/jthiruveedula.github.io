/* Closing: the flagged answer goes round the loop once, then ships; the dashboard bars settle. */
import { OP } from './base.js';

var looped = false, settled = false;

OP.scene('closing', function (env) {
  var gsap = env.gsap, ScrollTrigger = env.ScrollTrigger, root = env.root;
  if (env.reduced) return;
  var timelines = [];
  /* already past its line (a resize across the breakpoint): a once-trigger created there throws */
  var past = function (el, at) { return el.getBoundingClientRect().top <= window.innerHeight * at; };

  var ctx = gsap.context(function () {
    var ring = root.querySelector('.cz-ring'), track = root.querySelector('.cz-track');
    var ladder = window.matchMedia('(max-width: 767px)').matches;
    if (ring && !looped && !past(ring, ladder ? .6 : .85)) {
      var rail = track.querySelector('rect');
      var mark = track.querySelector('.cz-mark');
      var centre = function (name) {
        var r = track.querySelector('.cz-n--' + name + ' .cz-dot').getBoundingClientRect();
        var t = track.getBoundingClientRect();
        return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top };
      };
      /* stops in travel order, offsets measured from Release, where the marker rests.
         Improve goes back to Evaluate along the half-weight return, not on to Frame. */
      var seg = function (n) {
        var r = track.querySelector('.cz-b' + n).getBoundingClientRect();
        var t = track.getBoundingClientRect();
        return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top };
      };
      var route = function () {
        var w = track.offsetWidth, h = track.offsetHeight;
        var half = parseFloat(getComputedStyle(rail).strokeWidth) / 2;
        var tr = { x: w - half, y: half }, bl = { x: half, y: h - half }, br = { x: w - half, y: h - half };
        var improve = centre('improve'), evaluate = centre('evaluate'), side = seg(2).x;
        var back = ladder
          /* the ladder's return runs through the label column, so go back up the bare left rail */
          ? [evaluate]
          : [{ x: side, y: improve.y }, { x: side, y: seg(3).y }, { x: evaluate.x, y: seg(3).y }, evaluate, tr, br];
        var pts = [centre('watch'), centre('learn')].concat(ladder ? [] : [bl], [improve], back, [centre('release')]);
        var end = pts[pts.length - 1];
        return pts.map(function (p) { return { x: p.x - end.x, y: p.y - end.y }; });
      };

      var loop = gsap.timeline({ paused: true, onComplete: function () { looped = true; } });
      timelines.push(loop);
      /* rail and return branch are static lines: only the flagged answer travels */
      loop.from(ring.querySelector('.cz-fail'), { scale: .9, opacity: 0, duration: .25 }, .2);
      var pts = route();
      loop.set(mark, { x: pts[0].x, y: pts[0].y }, 0);
      /* the whole run takes about 1.2s, so the pass lands while the ring is still on screen */
      var leg = .85 / (pts.length - 1);
      pts.slice(1).forEach(function (p) { loop.to(mark, { x: p.x, y: p.y, duration: leg, ease: 'none' }); });
      loop.from(ring.querySelector('.cz-pass'), { scale: .9, opacity: 0, duration: .25 })
        .set(mark, { clearProps: 'transform' });
      ScrollTrigger.create({ trigger: ring, start: ladder ? 'top 60%' : 'top 85%', once: true, onEnter: function () { loop.play(); } });
    }

    var board = root.querySelector('.cz-board');
    if (board && !settled && !past(board, .8)) {
      var bars = gsap.timeline({ paused: true, onComplete: function () { settled = true; } });
      timelines.push(bars);
      /* no opacity on the silhouette: the chart's name is set inside it */
      bars.from(board.querySelectorAll('.cz-chart i'),
        { y: 16, duration: .25, stagger: .03, ease: 'power2.out', clearProps: 'transform' })
        .from(board.querySelectorAll('.cz-hbars i, .cz-cap i'),
          { y: 16, opacity: 0, duration: .25, stagger: .03, ease: 'power2.out', clearProps: 'transform,opacity' }, 0);
      ScrollTrigger.create({ trigger: board, start: 'top 80%', once: true, onEnter: function () { bars.play(); } });
    }
  }, root);

  /* paper shows the finished state */
  var finish = function () { timelines.forEach(function (t) { t.progress(1); }); };
  window.addEventListener('beforeprint', finish);

  return function () {
    window.removeEventListener('beforeprint', finish);
    ctx.revert();
  };
});
