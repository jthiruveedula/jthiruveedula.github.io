import { OP } from './base.js'

var played = {}

/* CSS is the finished drawing. from() sets the start states: the three lines draw into one,
   then the record is cut where its fields really end, then the brackets settle. Once each. */
OP.scene('legacy', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced) return
  var wide = matchMedia('(min-width: 768px)').matches

  var ctx = gsap.context(function () {
    function qa(s) { return Array.from(root.querySelectorAll(s)) }
    function when(name, sel, build) {
      if (played[name]) return
      var el = root.querySelector(sel)
      /* already past its line (a resize across the breakpoint): a once-trigger created there throws */
      if (el.getBoundingClientRect().top <= innerHeight * 0.8) { played[name] = true; return }
      var tl = gsap.timeline({ paused: true, onComplete: function () { played[name] = true } })
      build(tl)
      ScrollTrigger.create({ trigger: el, start: 'top 80%', once: true, onEnter: function () { tl.play() } })
    }

    when('merge', '.lg-flow', function (tl) {
      function draw(sel, down, at) {
        var from = { duration: 0.25, ease: 'power2.inOut', clearProps: 'transform' }
        from[down ? 'scaleY' : 'scaleX'] = 0
        tl.from(qa(sel), from, at)
      }
      draw('.lg-in', !wide, 0)
      draw('.lg-bus', wide, 0.25)
      draw('.lg-out', !wide, 0.45)
      draw('.lg-link i', !wide, 0.65)
      draw('.lg-drop, .lg-riser', true, 0.85)
      if (wide) draw('.lg-elbow', false, 1.05)
    })

    when('cut', '.lg-rec', function (tl) {
      var gap = wide ? parseFloat(getComputedStyle(root.querySelector('.lg-rec')).columnGap) || 0 : 0
      /* phone: the rows start closed up, cells touching, so they visibly part */
      var boxes = qa('.lg-cells')
      var rise = wide ? 0 : boxes[1].getBoundingClientRect().top - boxes[0].getBoundingClientRect().bottom + parseFloat(getComputedStyle(boxes[0]).borderTopWidth)
      var cuts = qa('.lg-cut')
      /* the record starts closed up. Wide: the cut marks fall, then the fields part.
         Phone: the rows part first, so the marks fall into the gaps and never across a cell. */
      tl.from(cuts, wide
        ? { scaleY: 0, duration: 0.2, stagger: 0.12, ease: 'power4.in' }
        : { scaleX: 0, duration: 0.2, stagger: 0.12, ease: 'power4.in' }, wide ? 0.1 : 0.45)
      tl.from(qa('.lg-f'), wide
        ? { x: function (i) { return [gap, 0, -gap][i] }, duration: 0.4, ease: 'power2.out', clearProps: 'transform' }
        : { y: function (i) { return -rise * i }, duration: 0.4, ease: 'power2.out', clearProps: 'transform' }, wide ? 0.5 : 0.1)
      if (wide) tl.from(cuts, { x: gap / 2, duration: 0.4, ease: 'power2.out', immediateRender: true }, 0.5)
      tl.from(qa('.lg-br, .lg-k > *'), { y: 16, opacity: 0, duration: 0.25, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.8)
    })
  }, root)
  return function () { ctx.revert() }
})
