import { useEffect, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../utils/motion'

/** Reveal [data-reveal] elements reliably via IntersectionObserver and apply subtle parallax to [data-parallax]. */
export function useScrollEffects(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current
    if (!root || prefersReducedMotion()) return

    const revealNodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    let observer: IntersectionObserver | null = null

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            const el = entry.target as HTMLElement
            gsap.to(el, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' })
            observer?.unobserve(el)
          })
        },
        { rootMargin: '0px 0px 80px 0px', threshold: 0.01 }
      )

      revealNodes.forEach((node) => {
        const rect = node.getBoundingClientRect()
        if (rect.top < window.innerHeight + 80) {
          gsap.set(node, { opacity: 1, y: 0 })
        } else {
          gsap.set(node, { opacity: 0, y: 20 })
          observer?.observe(node)
        }
      })
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((node) => {
        gsap.fromTo(
          node,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: 'none',
            scrollTrigger: { trigger: node.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.3 },
          }
        )
      })
    }, root)

    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
      ctx.revert()
    }
  }, [scope])
}
