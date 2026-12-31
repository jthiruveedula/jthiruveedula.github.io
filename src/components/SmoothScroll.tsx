import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/lib/hooks'

gsap.registerPlugin(ScrollTrigger)

/** Sticky-header clearance for every programmatic jump (anchors, deep links). */
const HEADER_OFFSET = 72

const RESTORE_MAX_MS = 4000
/** How long the restored position must stay put before it counts as settled. */
const RESTORE_HOLD_MS = 1000
const VISITOR_INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Scroll position saved for a reload or a back/forward visit to this path, else 0. */
function savedScroll(key: string): number {
  const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (nav?.type !== 'reload' && nav?.type !== 'back_forward') return 0
  try {
    return Number(sessionStorage.getItem(key)) || 0
  } catch {
    return 0 // storage blocked
  }
}

interface SmoothScrollProps {
  children: ReactNode
}

/**
 * Lenis smooth-scroll provider.
 *
 * - Disabled under prefers-reduced-motion (native scroll remains).
 * - Integrates with GSAP ScrollTrigger via scrollerProxy/ticker.
 * - Adds a global click listener so anchor links (href="#id") scroll smoothly.
 * - Adds `html.lenis` styling hooks.
 */
export default function SmoothScroll({ children }: SmoothScrollProps) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return

    const html = document.documentElement
    html.classList.add('lenis', 'lenis-smooth')

    const instance = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    })

    instance.on('scroll', ScrollTrigger.update)

    // Named so it can actually be removed. The anonymous version leaked: in
    // StrictMode dev the stale callback kept calling .raf() on a destroyed Lenis
    // every frame, and this build adds per-frame scroll work on top of it.
    const tick = (time: number) => {
      instance.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // Deep-link and restored-scroll correctness. The browser restoring a scroll
    // position before triggers exist is one half of how v5 landed on a blank
    // frame; a lazy chunk resolving and changing document height — firing neither
    // scroll nor resize — is the other.
    history.scrollRestoration = 'manual'
    const hash = window.location.hash
    const scrollKey = `scroll:${window.location.pathname}`
    const restoreY = hash ? 0 : savedScroll(scrollKey)
    const restoreUntil = performance.now() + RESTORE_MAX_MS
    let raf = 0
    let heldSince = 0
    // Manual restoration means the browser no longer puts a reloaded page back where it was, so do it here,
    // once the page is tall enough. Late layout and ScrollTrigger refreshes can move it again, so keep
    // correcting until the position holds. Any input from the visitor in the meantime wins.
    const stopRestore = () => {
      cancelAnimationFrame(raf)
      for (const type of VISITOR_INPUT) window.removeEventListener(type, stopRestore)
    }
    const restore = () => {
      const now = performance.now()
      if (now > restoreUntil || (heldSince && now - heldSince > RESTORE_HOLD_MS)) return stopRestore()
      raf = requestAnimationFrame(restore)
      if (html.scrollHeight - window.innerHeight < restoreY) return
      if (Math.abs(window.scrollY - restoreY) <= 2) {
        heldSince ||= now
        return
      }
      heldSince = 0
      instance.resize()
      instance.scrollTo(restoreY, { immediate: true, force: true })
      ScrollTrigger.update()
    }
    raf = requestAnimationFrame(() => {
      if (hash && document.querySelector(hash)) {
        instance.scrollTo(hash, { immediate: true, offset: -HEADER_OFFSET })
      }
      ScrollTrigger.refresh()
      if (restoreY) {
        for (const type of VISITOR_INPUT) window.addEventListener(type, stopRestore, { passive: true })
        restore()
      }
    })
    const saveScroll = () => {
      try {
        sessionStorage.setItem(scrollKey, String(Math.round(window.scrollY)))
      } catch {
        // storage blocked: a reload starts at the top
      }
    }
    window.addEventListener('pagehide', saveScroll)
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    void document.fonts?.ready.then(() => ScrollTrigger.refresh())

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!target) return
      const id = target.getAttribute('href')
      if (!id || id === '#') return
      e.preventDefault()
      instance.scrollTo(id, { offset: -HEADER_OFFSET })
      // Lenis intercepts the click, so native fragment navigation — the browser
      // moving focus to the target — never fires. Without this, a keyboard
      // visitor's tab order snaps back to the top of the page after every jump.
      let dest: Element | null = null
      try {
        dest = document.querySelector(id)
      } catch {
        // id came straight off an href and can be CSS-invalid (e.g. a numeric
        // id) even though it's a valid HTML id — don't crash the click handler.
      }
      if (dest instanceof HTMLElement) {
        dest.setAttribute('tabindex', '-1')
        dest.focus({ preventScroll: true })
      }
    }
    document.addEventListener('click', handleAnchorClick)

    return () => {
      stopRestore()
      window.removeEventListener('load', onLoad)
      window.removeEventListener('pagehide', saveScroll)
      gsap.ticker.remove(tick)
      document.removeEventListener('click', handleAnchorClick)
      instance.destroy()
      html.classList.remove('lenis', 'lenis-smooth')
      ScrollTrigger.update()
    }
  }, [reduced])

  return <>{children}</>
}
