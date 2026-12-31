import { OP } from './base.js'

var played = false

/* Below 1200 the strip sits under the fold: it draws stop to stop, once, when scrolled to.
   Everything on the first screen settles from opening.css, which applies before the first paint, so nothing blinks. */
OP.scene('opening', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced || played || matchMedia('(min-width: 1200px)').matches) return
  var strip = root.querySelector('.op-strip')
  /* already on screen: hiding it again to animate it would read as a flash */
  if (strip.getBoundingClientRect().top < innerHeight) return
  var stops = Array.prototype.slice.call(strip.querySelectorAll('.op-stop'))
  var stacked = matchMedia('(min-width: 768px)').matches
  /* from 768 the strip reads oldest first, the reverse of the document */
  if (stacked) stops.reverse()
  var segs = stops.map(function (s) { return s.querySelector('.op-seg') })
  var marks = stops.map(function (s) { return [s.querySelector('.stop'), s.querySelector('.op-stop__t')] }).flat()

  var ctx = gsap.context(function () {
    var tl = gsap.timeline({ paused: true, onComplete: function () { played = true } })
    tl.from(segs, stacked
      ? { scaleY: 0, transformOrigin: 'top', duration: 0.1, stagger: 0.07, ease: 'none', clearProps: 'transform' }
      : { scaleX: 0, transformOrigin: 'left', duration: 0.1, stagger: 0.07, ease: 'none', clearProps: 'transform' })
    tl.from(marks, { y: 16, opacity: 0, duration: 0.25, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.15)
    ScrollTrigger.create({ trigger: strip, start: 'top 85%', once: true, onEnter: function () { tl.play() } })
  }, root)
  return function () { ctx.revert() }
})
