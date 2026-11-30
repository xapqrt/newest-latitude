import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { buildWhatsAppLink } from '../utils/whatsapp'
import TransitionLink from './TransitionLink'
import { COPY } from '../data/copy'
import { prefersReducedMotion } from '../utils/motion'

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

// Skip the video where it would cost more than it adds; the poster still shows.
function shouldPlayVideo() {
  if (prefersReducedMotion()) return false
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (!connection) return true
  return !connection.saveData && !/(^|-)2g$/.test(connection.effectiveType ?? '')
}

function pickVideoSources() {
  if (!shouldPlayVideo()) return null
  const size = window.matchMedia('(orientation: portrait)').matches ? 'phone' : '1080'
  const base = import.meta.env.BASE_URL
  return { av1: `${base}hero/hero-${size}-av1.mp4`, h264: `${base}hero/hero-${size}.mp4` }
}

const HERO_TRUST = [
  '1:3 Guide-to-Child Ratio',
  'First-Aid Certified',
  '1 hr from Bangalore',
]

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [sources] = useState(pickVideoSources)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-headline', { opacity: 0, y: 40, clipPath: 'inset(0 0 100% 0)', duration: 0.75, delay: 0.2, ease: 'power3.out' })
      gsap.from('.hero-sub', { opacity: 0, y: 20, duration: 0.5, delay: 0.45, ease: 'power2.out' })
      gsap.from('.hero-btns > *', { opacity: 0, y: 16, duration: 0.45, delay: 0.6, stagger: 0.08, ease: 'power2.out' })
      gsap.from('.hero-trust', { opacity: 0, y: 12, duration: 0.45, delay: 0.75, ease: 'power2.out' })
    })
    return () => ctx.revert()
  }, [])

  // Only spend battery and data while the hero is on screen.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="hero-wrapper">
      <picture>
        <source media="(orientation: portrait)" srcSet={`${import.meta.env.BASE_URL}hero/hero-poster-phone.webp`} />
        <img className="hero-poster" src={`${import.meta.env.BASE_URL}hero/hero-poster-1080.webp`} alt="" fetchPriority="high" />
      </picture>

      {sources && (
        <video
          ref={videoRef}
          className={`hero-video-bg${playing ? ' hero-video-bg--playing' : ''}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => setPlaying(true)}
        >
          <source src={sources.av1} type='video/mp4; codecs="av01.0.08M.08"' />
          <source src={sources.h264} type="video/mp4" />
        </video>
      )}

      <div className="hero-overlay" />

      <div className="hero-content">
        <h1 className="hero-headline">
          The greatest classroom<br /><em>has no walls.</em>
        </h1>
        <p className="hero-sub">
          {COPY.hero.sub}
        </p>
        <div className="hero-btns">
          <TransitionLink to="/programs" className="btn-primary-hero btn-primary-hero--amber">
            Explore Programs
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
            </svg>
          </TransitionLink>
          <a
            href={buildWhatsAppLink()}
            target="_blank" rel="noopener noreferrer"
            className="btn-ghost-hero"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.975-1.306A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm4.82 13.78c-.21.59-1.22 1.13-1.69 1.2-.44.07-.99.1-1.6-.1-.37-.12-.84-.28-1.45-.54-2.55-1.1-4.21-3.68-4.34-3.85-.13-.17-1.04-1.38-1.04-2.64 0-1.26.66-1.88.89-2.13.23-.25.51-.31.68-.31h.49c.16 0 .37-.06.58.44.21.51.72 1.76.78 1.89.06.13.1.28.02.45-.08.17-.12.28-.25.43-.13.15-.27.33-.38.44-.13.13-.26.27-.11.53.15.26.66 1.09 1.42 1.77.98.87 1.8 1.14 2.06 1.27.26.13.41.11.56-.06.15-.17.65-.76.82-1.02.17-.26.34-.22.58-.13.24.09 1.51.71 1.77.84.26.13.43.19.49.3.06.11.06.64-.15 1.23z"/>
            </svg>
            Chat on WhatsApp
          </a>
        </div>

        <ul className="hero-trust" aria-label="Safety and location highlights">
          {HERO_TRUST.map((item) => (
            <li key={item}>
              <span className="hero-trust__dot" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <a href="#programs" className="hero-scroll-cue" aria-label="Scroll to programs">
          <span>Scroll to explore</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </section>
  )
}
