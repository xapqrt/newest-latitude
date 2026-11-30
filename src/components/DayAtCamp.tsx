import { useEffect, useState } from 'react'
import InstagramLink from './InstagramLink'
import { COPY } from '../data/copy'
import trek from '../assets/photos/trek-line.webp'
import kayak from '../assets/photos/kayak-kids.webp'
import pottery from '../assets/photos/pottery.webp'
import lake from '../assets/photos/lakeside.webp'
import friends from '../assets/photos/kids-group.webp'
import boulders from '../assets/photos/boulders.webp'

const TILES = [
  { src: trek, tag: 'Morning trail', label: 'Forest treks', alt: 'Kids and guides walking along a forest trail' },
  { src: kayak, tag: 'Midday splash', label: 'Paddling and splashing', alt: 'Kids in life jackets holding up paddles by a lake' },
  { src: pottery, tag: 'Afternoon craft', label: 'Pottery and painting', alt: 'A child holding a clay pot they made' },
  { src: lake, tag: 'Lakeside', label: 'Lake and coracle', alt: 'Families at a lakeside meadow' },
  { src: friends, tag: 'Camp crew', label: 'New friends', alt: 'Kids and guides posing in a field' },
  { src: boulders, tag: 'Golden hour', label: 'Boulders and hilltops', alt: 'Families resting among granite boulders' },
]

export default function DayAtCamp() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  useEffect(() => {
    if (activeIdx === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null)
      else if (e.key === 'ArrowRight') setActiveIdx((prev) => (prev === null ? null : (prev + 1) % TILES.length))
      else if (e.key === 'ArrowLeft') setActiveIdx((prev) => (prev === null ? null : (prev - 1 + TILES.length) % TILES.length))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIdx])

  const activeTile = activeIdx !== null ? TILES[activeIdx] : null

  return (
    <section className="day">
      <div className="programs__head" data-reveal>
        <h2>{COPY.day.heading}</h2>
      </div>
      <div className="day__grid">
        {TILES.map((t, idx) => (
          <figure key={t.label} className="day__tile" data-reveal>
            <button
              type="button"
              className="day__tile-btn"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View ${t.label} photo`}
            >
              <img src={t.src} alt={t.alt} loading="lazy" />
              <span className="day__tag">{t.tag}</span>
              <figcaption>{t.label}</figcaption>
            </button>
          </figure>
        ))}
      </div>
      <div className="day__more" data-reveal><InstagramLink /></div>

      {activeTile && (
        <div
          className="day-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeTile.label}
          onClick={() => setActiveIdx(null)}
        >
          <div className="day-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="day-lightbox__close" onClick={() => setActiveIdx(null)} aria-label="Close photo">×</button>
            <img src={activeTile.src} alt={activeTile.alt} className="day-lightbox__img" />
            <div className="day-lightbox__bar">
              <div>
                <span className="day-lightbox__tag">{activeTile.tag}</span>
                <h3>{activeTile.label}</h3>
              </div>
              <div className="day-lightbox__nav">
                <button
                  type="button"
                  onClick={() => setActiveIdx((prev) => (prev === null ? 0 : (prev - 1 + TILES.length) % TILES.length))}
                  aria-label="Previous photo"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % TILES.length))}
                  aria-label="Next photo"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
