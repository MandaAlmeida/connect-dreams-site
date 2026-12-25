import { TESTIMONIALS } from '../content';
import { reveal, stagger } from '../hooks/useReveal';
import { SectionHead } from './SectionHead';
import './Testimonials.css';

/** Renders only when TESTIMONIALS has at least one real, authorized quote. */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section id="depoimentos" className="section container" aria-labelledby="depoimentos-title">
      <SectionHead kicker="Depoimentos" titleId="depoimentos-title" title="Quem já está no ar conta como foi." />
      <ul className="testimonials">
        {TESTIMONIALS.map((t, i) => (
          <li key={t.name + t.company} ref={reveal} data-reveal style={stagger(i % 3)}>
            <figure className="testimonial">
              <blockquote>“{t.quote}”</blockquote>
              <figcaption><strong>{t.name}</strong><span>{t.company}</span></figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
