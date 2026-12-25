import { PLAN_TERMS, PLANS, waLink } from '../content';
import { reveal, stagger } from '../hooks/useReveal';
import { Icon } from './Icon';
import { SectionHead } from './SectionHead';
import './Plans.css';

export function Plans() {
  return (
    <section id="planos" className="section container" aria-labelledby="planos-title">
      <SectionHead
        num="02"
        kicker="Planos e preços"
        titleId="planos-title"
        title="Escolha o plano e coloque sua empresa no ar."
        lede="Preço fechado, sem surpresa. Você fala direto com a gente pelo WhatsApp e já sabe quanto vai investir. As condições estão logo abaixo dos planos."
      />

      <ul className="plan-grid">
        {PLANS.map((p, i) => (
          <li key={p.id} ref={reveal} data-reveal style={stagger(i)}>
            <article className={'plan' + (p.featured ? ' plan--featured' : '')} aria-labelledby={'plano-' + p.id}>
              <div className="plan__top">
                <h3 id={'plano-' + p.id} className="plan__name">{p.name}</h3>
                {p.badge && <span className="plan__badge">{p.badge}</span>}
              </div>
              <p className="plan__price">
                <span className="plan__amount">{p.price}</span>
                <span className="plan__note">{p.priceNote}</span>
              </p>
              <p className="plan__ideal">{p.ideal}</p>

              <p className="label plan__label">{p.deadline ? 'Incluso' : 'Pode incluir'}</p>
              <ul className="plan__list">
                {p.includes.map((item) => (
                  <li key={item}><Icon name="check" size={15} />{item}</li>
                ))}
              </ul>

              {p.deadline && (
                <p className="plan__deadline"><Icon name="zap" size={15} />{p.deadline}</p>
              )}

              <a
                href={waLink(p.message)}
                target="_blank"
                rel="noopener noreferrer"
                className={'btn btn-lg plan__cta ' + (p.featured ? 'btn-primary' : 'btn-secondary')}
              >
                {p.cta} <Icon name="arrowRight" size={18} className="btn-arrow" />
                <span className="sr-only">(abre o WhatsApp em nova aba)</span>
              </a>
            </article>
          </li>
        ))}
      </ul>

      <dl className="plan-terms" ref={reveal} data-reveal>
        {PLAN_TERMS.map((t) => (
          <div key={t.title}>
            <dt>{t.title}</dt>
            <dd>{t.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
