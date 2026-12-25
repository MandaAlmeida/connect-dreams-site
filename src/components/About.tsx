import { ABOUT, ABOUT_INTRO } from '../content';
import { reveal, stagger } from '../hooks/useReveal';
import { Icon } from './Icon';
import './About.css';

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

export function About() {
  const a = ABOUT_INTRO;
  return (
    <section id="sobre" className="section container" aria-labelledby="sobre-title">
      <p className="kicker"><span>06</span><span>Sobre nós</span></p>
      <div className="about">
        <figure className="about__photo" ref={reveal} data-reveal>
          {a.photo ? (
            <img src={a.photo} alt={'Foto de ' + a.name} width={800} height={1000} loading="lazy" />
          ) : (
            <div className="about__photo-empty" aria-hidden="true">{initials(a.name)}</div>
          )}
          <figcaption>
            <strong>{a.name}</strong>
            <span>{a.role}</span>
          </figcaption>
        </figure>

        <div className="about__text" ref={reveal} data-reveal style={stagger(1)}>
          <h2 id="sobre-title" className="about__title">{a.title}</h2>
          {a.paragraphs.map((p) => (
            <p key={p} className="about__p">{p}</p>
          ))}
        </div>
      </div>

      <ul className="about__grid">
        {ABOUT.map((c, i) => (
          <li key={c.title} className="about__item" ref={reveal} data-reveal style={stagger(i)}>
            <span className="about__icon"><Icon name={c.icon} size={20} /></span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
