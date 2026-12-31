import { OP } from './base.js'

var played = false

/* Plays once: the strip draws stop to stop, the stops settle, then the figures, then the sample answer.
   CSS is the finished drawing; only from() sets start states, so no script means nothing is missing. */
OP.scene('opening', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced || played) return
  var strip = root.querySelector('.op-strip')
  var stops = Array.prototype.slice.call(strip.querySelectorAll('.op-stop'))
  var row = matchMedia('(min-width: 1200px)').matches
  var stacked = !row && matchMedia('(min-width: 768px)').matches
  /* from 768 the strip reads oldest first, the reverse of the document */
  if (row || stacked) stops.reverse()
  var segs = stops.map(function (s) { return s.querySelector('.op-seg') })
  var marks = stops.map(function (s) { return [s.querySelector('.stop'), s.querySelector('.op-stop__t')] }).flat()

  var ctx = gsap.context(function () {
    function settle(tl, targets, each, at) {
      tl.from(targets, { y: 16, opacity: 0, duration: 0.25, stagger: each, ease: 'power2.out', clearProps: 'transform,opacity' }, at)
    }
    function draw(tl) {
      tl.from(segs, stacked
        ? { scaleY: 0, transformOrigin: 'top', duration: 0.1, stagger: 0.07, ease: 'none', clearProps: 'transform' }
        : { scaleX: 0, transformOrigin: 'left', duration: 0.1, stagger: 0.07, ease: 'none', clearProps: 'transform' })
      settle(tl, marks, 0.03, 0.15)
    }
    function rest(tl) {
      settle(tl, root.querySelectorAll('.op-figs li'), 0.08, '>-0.1')
      settle(tl, root.querySelector('.op-card'), 0, '>-0.1')
    }
    var done = function () { played = true }
    var tl = gsap.timeline({ onComplete: done })
    if (strip.getBoundingClientRect().top < innerHeight) {
      draw(tl)
      rest(tl)
    } else {
      rest(tl)
      var later = gsap.timeline({ paused: true })
      draw(later)
      ScrollTrigger.create({ trigger: strip, start: 'top 85%', once: true, onEnter: function () { later.play() } })
    }
  }, root)
  return function () { ctx.revert() }
})
