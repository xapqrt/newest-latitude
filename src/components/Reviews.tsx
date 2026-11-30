import { COPY } from '../data/copy'
import { REVIEWS } from '../data/reviews'

export default function Reviews() {
  return (
    <section className="band band--reviews">
      <div className="band__inner">
        <div className="reviews__header" data-reveal>
          <span className="reviews__rating-pill">5.0 ★ Rated by Bangalore Parents</span>
          <h2 className="band__title">{COPY.reviews.heading}</h2>
        </div>
        <div className="reviews__grid">
          {REVIEWS.map((review) => (
            <figure key={review.name + review.detail} className="review" data-reveal>
              <div className="review__top">
                <div className="review__stars" aria-label="5 out of 5 stars">★★★★★</div>
                <span className="review__camp">{review.camp}</span>
              </div>
              <blockquote>“{review.text}”</blockquote>
              <figcaption>
                <span className="review__avatar" aria-hidden="true">{review.name[0]}</span>
                <span><strong>{review.name}</strong><br />{review.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
