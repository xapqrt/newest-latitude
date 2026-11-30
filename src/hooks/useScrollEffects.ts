import { useEffect, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../utils/motion'

/** Staggered GSAP reveals via IntersectionObserver + desktop parallax on scene photos. */
export function useScrollEffects(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current
    if (!root || prefersReducedMotion()) return

    const grids = Array.from(root.querySelectorAll<HTMLElement>('.day__grid, .why__grid, .reviews__grid'))
    const gridChildren = new Set<HTMLElement>()
    grids.forEach((grid) => {
      grid.querySelectorAll<HTMLElement>('[data-reveal]').forEach((child) => gridChildren.add(child))
    })

    const standaloneReveals = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (el) => !gridChildren.has(el)
    )

    let observer: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            const target = entry.target as HTMLElement

            if (grids.includes(target)) {
              const items = Array.from(target.querySelectorAll<HTMLElement>('[data-reveal]'))
              gsap.to(items, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out',
                overwrite: 'auto',
                clearProps: 'transform',
              })
            } else {
              gsap.to(target, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                ease: 'power3.out',
                overwrite: 'auto',
                clearProps: 'transform',
              })
            }
            observer?.unobserve(target)
          })
        },
        { rootMargin: '0px 0px 80px 0px', threshold: 0.02 }
      )

      standaloneReveals.forEach((node) => {
        const rect = node.getBoundingClientRect()
        if (rect.top < window.innerHeight + 80) {
          gsap.set(node, { opacity: 1, y: 0, scale: 1 })
        } else {
          gsap.set(node, { opacity: 0, y: 26, scale: 0.98 })
          observer?.observe(node)
        }
      })

      grids.forEach((grid) => {
        const items = Array.from(grid.querySelectorAll<HTMLElement>('[data-reveal]'))
        if (!items.length) return
        const rect = grid.getBoundingClientRect()
        if (rect.top < window.innerHeight + 80) {
          gsap.set(items, { opacity: 1, y: 0, scale: 1 })
        } else {
          gsap.set(items, { opacity: 0, y: 28, scale: 0.97 })
          observer?.observe(grid)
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

      if (window.matchMedia('(min-width: 861px)').matches) {
        gsap.utils.toArray<HTMLElement>('.scene__slice img').forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.08, yPercent: -3 },
            {
              scale: 1.08,
              yPercent: 3,
              ease: 'none',
              scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
            }
          )
        })
      }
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
