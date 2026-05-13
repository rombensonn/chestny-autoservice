import { reviews } from '../data/reviews';
import { site } from '../data/site';

function Reviews() {
  return (
    <section className="section reviews-section" id="reviews">
      <div className="container" data-reveal>
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Отзывы клиентов</p>
            <h2>Что отмечают в карточке на Яндекс Картах</h2>
          </div>
          <p>
            Рейтинг {site.name}: 4,5, 11 оценок и 9 отзывов. Ниже — краткие пересказы смыслов из отзывов, без выдуманных
            авторов и деталей.
          </p>
        </div>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <article className="review-card" key={review.title}>
              <span>{review.detail}</span>
              <h3>{review.title}</h3>
              <p>{review.text}</p>
              <small>По отзывам из карточки на Яндекс Картах</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Reviews;
