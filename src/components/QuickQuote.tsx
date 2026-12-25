import { track } from '../analytics';
import { useState, type FormEvent } from 'react';
import { waLink } from '../content';
import { Icon } from './Icon';

const SOLUTIONS = ['Site Expresso — R$ 500', 'Site Profissional — R$ 1.000', 'Sistema personalizado', 'Preciso de orientação'];

/** Short quote form for sites: no server, it opens WhatsApp with the answers already written. */
export function QuickQuote() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [solution, setSolution] = useState(SOLUTIONS[0]);
  const [hasSite, setHasSite] = useState('Não');
  const [tried, setTried] = useState(false);
  const nameError = tried && name.trim().length < 2 ? 'Informe seu nome.' : '';

  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (name.trim().length < 2) {
      document.getElementById('q-name')?.focus();
      return;
    }
    const lines = [
      'Olá! Vim pelo site da Connect Dreams e quero um orçamento.',
      `Nome: ${name.trim()}`,
      company.trim() && `Empresa: ${company.trim()}`,
      `Solução: ${solution}`,
      `Já possui site: ${hasSite}`,
    ].filter(Boolean);
    track('generate_lead', { method: 'whatsapp', location: 'orcamento-rapido', label: 'Formulário rápido' });
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  }

  return (
    <form className="contact-form quick" noValidate onSubmit={submit} aria-labelledby="quick-title">
      <div className="field--full">
        <h3 id="quick-title" className="quick__title">Vamos tirar seu projeto do papel?</h3>
        <p className="quick__lede">Conte um pouco sobre seu negócio e solicite um orçamento sem compromisso.</p>
      </div>

      <div className="field field--full">
        <label htmlFor="q-name">Seu nome <span aria-hidden="true">*</span></label>
        <input id="q-name" className="input" type="text" autoComplete="name" maxLength={120} required
          placeholder="Como podemos chamar você?" value={name} onChange={(e) => setName(e.target.value)}
          aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? 'q-name-err' : undefined} />
        {nameError && <span id="q-name-err" className="field__error">{nameError}</span>}
      </div>

      <div className="field field--full">
        <label htmlFor="q-company">Nome da empresa <span className="field__opt">(opcional)</span></label>
        <input id="q-company" className="input" type="text" autoComplete="organization" maxLength={120}
          placeholder="Sua empresa" value={company} onChange={(e) => setCompany(e.target.value)} />
      </div>

      <fieldset className="field field--full">
        <legend>Qual solução você procura?</legend>
        <div className="choices">
          {SOLUTIONS.map((s) => (
            <label key={s} className="choice">
              <input type="radio" name="q-solution" value={s} checked={solution === s} onChange={() => setSolution(s)} />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field field--full">
        <legend>Você já possui um site?</legend>
        <div className="seg">
          {['Sim', 'Não'].map((o) => (
            <label key={o} className="seg__opt">
              <input type="radio" name="q-has-site" value={o} checked={hasSite === o} onChange={() => setHasSite(o)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="contact-form__footer">
        <button type="submit" className="btn btn-primary btn-lg contact-form__submit quick__submit">
          <Icon name="message" size={18} /> <span>Pedir orçamento pelo WhatsApp</span>
          <span className="sr-only">(abre o WhatsApp em nova aba)</span>
        </button>
        <p className="contact-form__privacy">Abre o WhatsApp com suas respostas já escritas; é só enviar.</p>
      </div>
    </form>
  );
}
