import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { getVisiblePrograms } from '../data/programs'
import TransitionLink from './TransitionLink'
import { COPY } from '../data/copy'
import { optimizeImage, imageSrcSet } from '../utils/images'
import campsite from '../assets/photos/campsite-tents.webp'

const PHOTO_OVERRIDE: Record<string, string> = { 'junior-adventurers': campsite }

export function ProgramPanels() {
  return (
    <div className="programs__list">
      {getVisiblePrograms().map((p, i) => (
        <TransitionLink key={p.id} to={p.href} className={`panel${i % 2 ? ' panel--right' : ''}`} data-reveal>
          <img data-parallax className="panel__img" src={PHOTO_OVERRIDE[p.id] ?? p.img} alt={p.title} loading="lazy" />
          <span className={`panel__badge panel__badge--${p.audience}`}>{p.audience === 'family' ? 'Family · all ages' : 'Kids · 7–12'}</span>
          <div className="panel__shade" />
          <div className="panel__body">
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <div className="panel__meta">
              <span>{p.duration}</span>
              <span>{p.price ?? 'Ask us for pricing'}</span>
            </div>
            <span className="panel__cta">See the plan <i aria-hidden="true">→</i></span>
          </div>
        </TransitionLink>
      ))}
    </div>
  )
}

export default function Programs() {
  const trackWrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const visiblePrograms = getVisiblePrograms()

  // Drag / wheel horizontal scroll on desktop; native touch scroll on mobile
  useEffect(() => {
    const wrap = trackWrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return

    let x = 0
    let targetX = 0
    let isDragging = false
    let startX = 0
    let startScrollX = 0
    let raf = 0
    let rafActive = false

    const isTouchViewport = () => window.matchMedia('(max-width: 860px)').matches

    const maxX = () => {
      const overflow = track.scrollWidth - wrap.clientWidth
      return overflow > 0 ? -(overflow + 64) : 0
    }
    const clamp = (v: number) => Math.max(maxX(), Math.min(0, v))

    const render = () => {
      x += (targetX - x) * 0.1
      gsap.set(track, { x })
      if (Math.abs(targetX - x) > 0.1) {
        raf = requestAnimationFrame(render)
      } else {
        rafActive = false
      }
    }

    const scheduleRaf = () => {
      if (!rafActive) {
        rafActive = true
        raf = requestAnimationFrame(render)
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (isTouchViewport()) return
      const atStart = targetX >= 0 && e.deltaY < 0
      const atEnd = targetX <= maxX() && e.deltaY > 0
      if (atStart || atEnd) return
      e.preventDefault()
      targetX = clamp(targetX - e.deltaY * 1.2)
      scheduleRaf()
    }
    wrap.addEventListener('wheel', onWheel, { passive: false })

    const onMouseDown = (e: MouseEvent) => {
      if (isTouchViewport()) return
      isDragging = true
      startX = e.clientX
      startScrollX = targetX
      wrap.style.cursor = 'grabbing'
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      targetX = clamp(startScrollX + (e.clientX - startX))
      scheduleRaf()
    }
    const onMouseUp = () => {
      isDragging = false
      wrap.style.cursor = 'grab'
    }
    wrap.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)

    return () => {
      cancelAnimationFrame(raf)
      wrap.removeEventListener('wheel', onWheel)
      wrap.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  return (
    <section className="programs-section">
      <div className="programs-header">
        <div className="programs-header-left">
          <span className="programs-label">Our Programs</span>
          <h2>{COPY.programs.heading}</h2>
          <p>{COPY.programs.sub}</p>
        </div>
        <TransitionLink to="/programs" className="programs-view-all">
          View all programs
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
          </svg>
        </TransitionLink>
      </div>

      <div ref={trackWrapRef} className="programs-track-wrap">
        <div ref={trackRef} className="programs-track">
          {visiblePrograms.map((p) => {
            const imgSrc = PHOTO_OVERRIDE[p.id] ?? p.img
            return (
              <TransitionLink
                key={p.id}
                to={p.href}
                className="program-card"
                draggable={false}
                onMouseMove={(e) => {
                  const card = e.currentTarget
                  const rect = card.getBoundingClientRect()
                  const rx = (((e.clientY - rect.top) / rect.height) - 0.5) * -10
                  const ry = (((e.clientX - rect.left) / rect.width) - 0.5) * 10
                  card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.02)`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = ''
                }}
              >
                <img
                  src={optimizeImage(imgSrc)}
                  alt={p.title}
                  className="program-card__img"
                  draggable={false}
                  loading="lazy"
                  srcSet={imageSrcSet(imgSrc)}
                />
                <span className={`program-card__badge program-card__badge--${p.audience}`}>
                  {p.audience === 'family' ? 'Family · all ages' : 'Kids · 7–12'}
                </span>
                <div className="program-card__gradient" />
                <div className="program-card__body">
                  <div className="program-card__title">{p.title}</div>
                  <div className="program-card__meta">
                    <span>⏱ {p.duration}</span>
                    <span>📍 {p.location}</span>
                  </div>
                  <div className="program-card__desc">{p.desc}</div>
                  <span className="program-card__cta">
                    Discover
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
                    </svg>
                  </span>
                </div>
              </TransitionLink>
            )
          })}
        </div>
      </div>

      <p className="programs-drag-hint">← drag or swipe to explore →</p>
    </section>
  )
}
