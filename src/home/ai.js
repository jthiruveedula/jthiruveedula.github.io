import { OP } from './base.js'

var played = {}

/* Each drawing plays once: branches draw, parts settle, the question runs through the gates,
   then the verdicts land. CSS is the finished drawing; only from() sets start states. */
OP.scene('ai', function ({ gsap, ScrollTrigger, reduced, root }) {
  if (reduced) return
  var waiting = []
  var ctx = gsap.context(function () {
    function one(s) { return root.querySelector(s) }
    function all(s) { return Array.prototype.slice.call(root.querySelectorAll(s)) }
    var row = matchMedia('(min-width: 1024px)').matches

    function play(key, el, build, start) {
      if (!el || played[key]) return
      start = start || (row ? 'top 90%' : 'top 95%')
      /* already past its line, as after a resize across the breakpoint: keep the finished drawing.
         A once-trigger created past its start kills itself inside create() and throws. */
      if (el.getBoundingClientRect().top <= innerHeight * parseFloat(start.split(' ')[1]) / 100) { played[key] = true; return }
      var tl = gsap.timeline({ paused: true, onComplete: function () { played[key] = true } })
      build(tl)
      ScrollTrigger.create({ trigger: el, start: start, once: true, onEnter: function () { tl.play() } })
    }
    function draw(tl, el, axis, at, time) {
      var from = { duration: time || 0.25, ease: 'none', clearProps: 'transform' }
      from[axis === 'x' ? 'scaleX' : 'scaleY'] = 0
      tl.from(el, from, at)
    }
    function settle(tl, el, at, each) {
      tl.from(el, { y: 16, opacity: 0, duration: 0.25, stagger: each || 0, ease: 'power2.out', clearProps: 'transform,opacity' }, at)
    }
    function grade(tl, el, at, each) {
      tl.from(el, { scale: 0.9, opacity: 0, duration: 0.25, stagger: each || 0, ease: 'power2.out', clearProps: 'transform,opacity' }, at)
    }

    play('move', one('.ai-move'), function (tl) {
      settle(tl, one('.ai-snow'), 0)
      draw(tl, one('.ai-bar'), 'x', 0.2, 0.6)
      settle(tl, one('.ai-pipe p'), 0.4)
      settle(tl, one('.ai-bq'), 0.75)
    })
    /* the fork and join rails are pseudo-elements: they wait with the agents */
    function agentsIn(tl, parts, links, at) {
      var agents = one('.ai-agents')
      draw(tl, links[1], row ? 'x' : 'y', at, 0.15)
      settle(tl, [parts[2], parts[3]], at + 0.1, 0.1)
      draw(tl, links[2], row ? 'x' : 'y', at + 0.35, 0.15)
      grade(tl, parts[4], at + 0.5)
      agents.classList.add('is-wait'); waiting.push(agents)
      tl.call(function () { agents.classList.remove('is-wait') }, null, at + 0.1)
    }
    var parts = all('.ai-build .ai-part'), links = all('.ai-build > .ai-link')
    play('build', one('.ai-build'), function (tl) {
      settle(tl, parts[0], 0)
      draw(tl, links[0], row ? 'x' : 'y', 0.2, 0.15)
      settle(tl, parts[1], 0.3)
      if (row) agentsIn(tl, parts, links, 0.5)
    })
    /* stacked, the drawing is taller than one trigger: the agents wait for their own */
    if (!row) play('agents', one('.ai-agents'), function (tl) { agentsIn(tl, parts, links, 0) }, 'top 80%')
    play('test', one('.ai-test'), function (tl) {
      draw(tl, one('.ai-back__path'), row ? 'x' : 'y', 0, 0.5)
      settle(tl, one('.ai-back p'), 0.25)
      settle(tl, one('.ai-score'), 0.45)
    })

    /* the question travels the spine; each stage turns from rule to line as it arrives.
       Side by side it is one run; stacked, each leg waits until its own stage is on screen. */
    var flow = one('.ai-flow'), stages = all('.ai-st'), marker = one('.ai-marker')
    /* side by side the marker rides the run through each shape; on a phone it stays on the spine */
    var onRun = matchMedia('(min-width: 768px)').matches
    var wide = matchMedia('(min-width: 1180px)').matches
    function at(i) {
      var s = stages[i]
      var el = s.querySelector(s.classList.contains('gate') ? 'svg' : '.ai-stage')
      var box = el.getBoundingClientRect(), base = flow.getBoundingClientRect()
      return {
        x: onRun ? box.left + box.width / 2 - base.left - marker.offsetLeft - marker.offsetWidth / 2 : 0,
        y: box.top + box.height / 2 - base.top - marker.offsetHeight / 2
      }
    }
    function x(i) { return function () { return at(i).x } }
    function y(i) { return function () { return at(i).y } }
    function leg(tl, i) {
      var s = stages[i]
      s.classList.add('is-wait'); waiting.push(s)
      tl.set(marker, { opacity: 1, x: x(i - 1), y: y(i - 1) })
      tl.to(marker, { x: x(i), y: y(i), duration: 0.2, ease: 'power1.inOut' })
      tl.call(function () { s.classList.remove('is-wait') })
      tl.set(marker, { opacity: 0 })
    }
    function answer(tl, start) {
      draw(tl, one(wide ? '.ai-out' : '.ai-feed'), onRun && !wide ? 'y' : 'x', start, 0.15)
      settle(tl, one('.ai-answer .ai-card'), '>')
      grade(tl, all('.ai-card .chip'), '>', 0.12)
    }
    /* the blocked request is readable from the start; only its verdict lands */
    function verdict(tl, start) { grade(tl, one('.ai-verdict'), start) }
    if (onRun) {
      play('ask', flow, function (tl) {
        stages.forEach(function (s, i) { if (i) leg(tl, i) })
        answer(tl, '>')
        verdict(tl, 0.25)
      }, 'top 75%')
    } else {
      stages.forEach(function (s, i) { if (i) play('ask' + i, s, function (tl) { leg(tl, i) }, 'top 70%') })
      play('answer', one('.ai-answer'), function (tl) { answer(tl, 0) }, 'top 80%')
      play('verdict', one('.ai-verdict'), function (tl) { verdict(tl, 0) }, 'top 80%')
    }

    function result(tl, at) {
      draw(tl, one('.ai-drop'), 'y', at, 0.2)
      settle(tl, one('.ai-res'), '>-0.05')
    }
    play('pick', one('.ai-y'), function (tl) {
      settle(tl, one('.ai-req'), 0)
      draw(tl, one('.ai-top .ai-link'), row ? 'x' : 'y', 0.2, 0.15)
      settle(tl, one('.ai-agent'), 0.3)
      if (!row) return
      draw(tl, one('.ai-bus__in'), 'y', 0.55, 0.15)
      settle(tl, all('.ai-tools li'), 0.65, 0.12)
      result(tl, 1.1)
    }, row ? undefined : 'top 85%')
    if (!row) {
      /* the choices come after the chooser, even when both lines are crossed at once */
      play('tools', one('.ai-tools'), function (tl) { settle(tl, all('.ai-tools li'), 0.5, 0.12) }, 'top 80%')
      play('result', one('.ai-res'), function (tl) { result(tl, 0) }, 'top 85%')
    }
    play('loop', one('.ai-loop'), function (tl) { settle(tl, all('.ai-loop li'), 0, 0.1) })
  }, root)
  return function () {
    waiting.forEach(function (s) { s.classList.remove('is-wait') })
    ctx.revert()
  }
})
