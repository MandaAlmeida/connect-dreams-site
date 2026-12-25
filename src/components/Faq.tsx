import { FAQ } from '../content';
import { reveal } from '../hooks/useReveal';
import { Icon } from './Icon';
import { SectionHead } from './SectionHead';
import './Faq.css';

export function Faq() {
  return (
    <section id="duvidas" className="section container" aria-labelledby="duvidas-title">
      <SectionHead
        num="07"
        kicker="Dúvidas"
        titleId="duvidas-title"
        title="Perguntas frequentes"
        lede="Tudo o que costumam nos perguntar antes de contratar. Ficou alguma dúvida? Fale com a gente no WhatsApp."
      />
      <div className="faq" ref={reveal} data-reveal>
        {FAQ.map((f, i) => (
          <details key={f.q} className="faq__item" open={i === 0}>
            <summary className="faq__q">
              <span>{f.q}</span>
              <Icon name="plus" size={20} className="faq__icon" />
            </summary>
            <p className="faq__a">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
