import { useCallback, useEffect, useRef, useState } from 'react'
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
  const visiblePrograms = getVisiblePrograms()
  const [activeIndex, setActiveIndex] = useState(0)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(true)

  const syncScrollState = useCallback(() => {
    const wrap = trackWrapRef.current
    if (!wrap) return
    const { scrollLeft, scrollWidth, clientWidth } = wrap
    setCanScrollPrev(scrollLeft > 8)
    setCanScrollNext(scrollLeft < scrollWidth - clientWidth - 8)

    const cards = Array.from(wrap.querySelectorAll<HTMLElement>('.program-card'))
    if (!cards.length) return
    let closest = 0
    let minDist = Infinity
    cards.forEach((card, idx) => {
      const dist = Math.abs(card.offsetLeft - wrap.scrollLeft - 32)
      if (dist < minDist) {
        minDist = dist
        closest = idx
      }
    })
    setActiveIndex(closest)
  }, [])

  useEffect(() => {
    const wrap = trackWrapRef.current
    if (!wrap) return
    syncScrollState()
    wrap.addEventListener('scroll', syncScrollState, { passive: true })
    window.addEventListener('resize', syncScrollState, { passive: true })

    // Desktop click-and-drag without hijacking vertical wheel scrolling
    let isDown = false
    let startX = 0
    let startScrollLeft = 0
    let moved = false

    const onMouseDown = (e: MouseEvent) => {
      if (window.matchMedia('(max-width: 860px)').matches) return
      isDown = true
      moved = false
      startX = e.pageX
      startScrollLeft = wrap.scrollLeft
      wrap.classList.add('is-dragging')
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return
      const dx = e.pageX - startX
      if (Math.abs(dx) > 4) moved = true
      wrap.scrollLeft = startScrollLeft - dx
    }
    const onMouseUp = () => {
      if (!isDown) return
      isDown = false
      wrap.classList.remove('is-dragging')
    }
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }

    wrap.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    wrap.addEventListener('click', onClickCapture, true)

    return () => {
      wrap.removeEventListener('scroll', syncScrollState)
      window.removeEventListener('resize', syncScrollState)
      wrap.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      wrap.removeEventListener('click', onClickCapture, true)
    }
  }, [syncScrollState])

  const scrollByCard = (dir: -1 | 1) => {
    const wrap = trackWrapRef.current
    if (!wrap) return
    const card = wrap.querySelector<HTMLElement>('.program-card')
    const step = (card?.offsetWidth ?? 420) + 24
    wrap.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const scrollToCard = (idx: number) => {
    const wrap = trackWrapRef.current
    if (!wrap) return
    const cards = wrap.querySelectorAll<HTMLElement>('.program-card')
    const target = cards[idx]
    if (!target) return
    wrap.scrollTo({ left: target.offsetLeft - 32, behavior: 'smooth' })
  }

  return (
    <section className="programs-section" id="programs">
      <div className="programs-header">
        <div className="programs-header-left">
          <span className="programs-label">Our Programs</span>
          <h2>{COPY.programs.heading}</h2>
          <p>{COPY.programs.sub}</p>
        </div>
        <div className="programs-header-actions">
          <div className="programs-arrows" aria-label="Carousel controls">
            <button
              type="button"
              className="programs-arrow-btn"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous program"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="programs-arrow-btn"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              aria-label="Next program"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <TransitionLink to="/programs" className="programs-view-all">
            View all programs
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
            </svg>
          </TransitionLink>
        </div>
      </div>

      <div ref={trackWrapRef} className="programs-track-wrap">
        <div className="programs-track">
          {visiblePrograms.map((p) => {
            const imgSrc = PHOTO_OVERRIDE[p.id] ?? p.img
            return (
              <TransitionLink
                key={p.id}
                to={p.href}
                className="program-card"
                draggable={false}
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
                  <p className="program-card__desc">{p.desc}</p>
                  <div className="program-card__footer">
                    <span className="program-card__price">{p.price ?? 'Custom pricing'}</span>
                    <span className="program-card__cta">
                      Explore
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
                      </svg>
                    </span>
                  </div>
                </div>
              </TransitionLink>
            )
          })}
        </div>
      </div>

      <div className="programs-dots" role="tablist" aria-label="Program slides">
        {visiblePrograms.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`programs-dot${idx === activeIndex ? ' is-active' : ''}`}
            onClick={() => scrollToCard(idx)}
            aria-label={`Show ${p.title}`}
            aria-selected={idx === activeIndex}
          />
        ))}
      </div>
    </section>
  )
}
