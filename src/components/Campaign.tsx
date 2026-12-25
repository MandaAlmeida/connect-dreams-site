import { CAMPAIGN, waLink } from '../content';
import { reveal } from '../hooks/useReveal';
import { Icon } from './Icon';
import './Campaign.css';

/** Temporary "Conecte-se a 2027" campaign band. Turn it off with CAMPAIGN.enabled = false. */
export function Campaign() {
  if (!CAMPAIGN.enabled) return null;
  return (
    <section className="container campaign-wrap" aria-labelledby="campanha-title">
      <div className="campaign" ref={reveal} data-reveal>
        <p className="campaign__kicker">{CAMPAIGN.kicker}</p>
        <h2 id="campanha-title" className="campaign__title">{CAMPAIGN.title}</h2>
        <p className="campaign__text">{CAMPAIGN.text}</p>
        <div className="campaign__foot">
          <p className="campaign__price">
            <span>{CAMPAIGN.priceLabel}</span>
            <strong>{CAMPAIGN.price}</strong>
          </p>
          <a href={waLink(CAMPAIGN.message)} target="_blank" rel="noopener noreferrer" className="btn btn-lg campaign__cta">
            {CAMPAIGN.cta} <Icon name="arrowRight" size={18} className="btn-arrow" />
            <span className="sr-only">(abre o WhatsApp em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
