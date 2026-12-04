import { useCallback, useEffect, useRef, useState } from 'react';
import { FEATURED, pad } from '../content';
import { reveal } from '../hooks/useReveal';
import { Icon } from './Icon';
import './FeaturedCarousel.css';

const AUTOPLAY_MS = 6500;

export function FeaturedCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = FEATURED.length;

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const n = (i + total) % total;
    track.scrollTo({ left: n * track.clientWidth, behavior: 'smooth' });
  }, [total]);

  // Keep the active index in sync with swipes / scrolling.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.round(track.scrollLeft / track.clientWidth)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => { track.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);

  // Autoplay: off with reduced motion, paused on hover/focus and while the tab is hidden.
  useEffect(() => {
    if (paused || total < 2) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => { if (!document.hidden) goTo(active + 1); }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [active, paused, total, goTo]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
  };

  return (
    <section
      className="carousel"
      aria-roledescription="carrossel"
      aria-label="Sites em destaque"
      ref={reveal}
      data-reveal
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false); }}
      onKeyDown={onKey}
    >
      <div className="carousel__track" ref={trackRef}>
        {FEATURED.map((f, i) => (
          <article
            key={f.url}
            className="featured"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}: ${f.name}`}
            aria-hidden={i !== active}
          >
            <div className="featured__mockup" aria-hidden="true">
              <div className="device-laptop">
                <div className="device-laptop__screen">
                  <img src={f.desktop} alt="" width={1440} height={900} loading={i === 0 ? 'eager' : 'lazy'} />
                </div>
                <div className="device-laptop__base" />
              </div>
              <div className="device-phone">
                <img src={f.mobile} alt="" width={600} height={1021} loading={i === 0 ? 'eager' : 'lazy'} />
              </div>
            </div>
            <div className="featured__body">
              <span className="tag tag-accent tag-strong">{i === 0 ? 'Em destaque' : 'No ar'}</span>
              <h3 className="featured__title">{f.name}</h3>
              <p className="featured__segment">{f.segment}</p>
              <p className="featured__text">{f.text}</p>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
                tabIndex={i === active ? undefined : -1}
              >
                Visitar site ao vivo <Icon name="arrowUpRight" size={18} className="btn-arrow btn-arrow-up" />
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="carousel__controls">
        <p className="carousel__count" aria-live="polite">
          <strong>{pad(active + 1)}</strong> / {pad(total)}
        </p>
        <div className="carousel__dots">
          {FEATURED.map((f, i) => (
            <button
              key={f.url}
              type="button"
              className={'carousel__dot' + (i === active ? ' is-active' : '')}
              aria-label={`Ir para ${f.name}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <div className="carousel__arrows">
          <button type="button" className="btn btn-secondary btn-icon" aria-label="Site anterior" onClick={() => goTo(active - 1)}>
            <Icon name="arrowRight" size={18} style={{ transform: 'scaleX(-1)' }} />
          </button>
          <button type="button" className="btn btn-secondary btn-icon" aria-label="Próximo site" onClick={() => goTo(active + 1)}>
            <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
