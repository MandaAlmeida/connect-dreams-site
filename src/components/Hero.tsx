import { useEffect, useState } from 'react';
import { WA_MESSAGES, pad, waLink } from '../content';
import { reveal, stagger } from '../hooks/useReveal';
import { Icon } from './Icon';
import './Hero.css';

const LOG: [string, string][] = [
  ['✓', 'botão do WhatsApp ······ ok'], ['✓', 'versão para celular ···· ok'], ['✓', 'aparece no Google ······ ok'],
  ['✓', 'mapa da loja ··········· ok'], ['✓', 'formulário de orçamento  ok'], ['›', 'novo contato pelo site · +1'],
  ['✓', 'site rápido ············ ok'], ['›', 'pedido de orçamento ···· +1'],
];
const PIPE = ['Plano', 'Informações', 'Criação', 'No ar'];
const HIGHLIGHTS = [
  { icon: 'zap', title: 'Site no ar em até 7 dias' },
  { icon: 'message', title: 'Orçamentos direto no WhatsApp' },
  { icon: 'search', title: 'Sua empresa encontrada no Google' },
  { icon: 'phone', title: 'Perfeito no celular' },
] as const;

function useTick(ms: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let id: number | undefined;
    const start = () => { id = window.setInterval(() => setTick((t) => t + 1), ms); };
    const stop = () => window.clearInterval(id);
    // Pause while the tab is hidden.
    const onVis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => { stop(); document.removeEventListener('visibilitychange', onVis); };
  }, [ms]);
  return tick;
}

export function Hero() {
  const tick = useTick(1400);
  const stage = tick % (PIPE.length + 1);
  const progress = Math.min(stage / PIPE.length, 1);
  const lines = [2, 1, 0].map((k) => ({ k, line: LOG[(tick - k + LOG.length * 10) % LOG.length] }));

  return (
    <section id="inicio" className="hero container" aria-labelledby="hero-title">
      <p className="hero__eyebrow rise">
        <span className="hero__dot" aria-hidden="true" /> Desenvolvimento Web e Sistemas Sob Medida
      </p>
      <h1 id="hero-title" className="hero__title rise rise-2">
        <em>Venda mais e organize sua empresa</em> com sites e sistemas sob medida.
      </h1>
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__lede rise rise-3">
            Coloque sua empresa no Google e profissionalize seu atendimento no WhatsApp com tecnologia rápida, moderna e
            feita para o seu negócio crescer.{' '}
            <strong>Planos a partir de R$ 500.</strong>
          </p>
          <div className="hero__actions rise rise-4">
            <a href="#planos" className="btn btn-primary btn-lg">
              Ver Planos e Preços <Icon name="arrowRight" size={18} className="btn-arrow" />
            </a>
            <a href={waLink(WA_MESSAGES.geral)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">
              <Icon name="message" size={18} /> Falar no WhatsApp
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </div>
        </div>

        <figure className="terminal rise rise-3" aria-label="Ilustração: cliente encontra o site e pede orçamento pelo WhatsApp">
          <div className="terminal__bar" aria-hidden="true">
            <span className="terminal__dots"><i /><i /><i /></span>
            <span className="terminal__path">seunegocio.com.br</span>
            <span className="terminal__branch"><Icon name="globe" size={13} /> no ar</span>
          </div>
          <div className="terminal__body" aria-hidden="true">
            <div className="chat">
              <p className="chat__head"><Icon name="message" size={14} /> WhatsApp · novo contato</p>
              <p className="chat__msg chat__msg--in">Olá! Encontrei vocês no Google. Fazem orçamento?</p>
              <p className="chat__msg chat__msg--out">Fazemos sim! Me conta o que você precisa.</p>
              <p className="chat__msg chat__msg--in">Vou mandar as fotos aqui mesmo.</p>
              <p className="chat__typing"><i /><i /><i /></p>
            </div>
            <div className="terminal__side">
              <p className="terminal__pipe-head">Seu site</p>
              <div className="terminal__progress"><span style={{ transform: `scaleX(${progress})` }} /></div>
              <ol className="terminal__pipe">
                {PIPE.map((label, i) => {
                  const state = i < stage ? 'done' : i === stage ? 'running' : 'queued';
                  return (
                    <li key={label} className={'step step--' + state}>
                      <span className="step__dot">{state === 'done' && <Icon name="check" size={10} />}</span>
                      <span className="step__label">{label}</span>
                      <span className="step__status">{state === 'done' ? 'ok' : state === 'running' ? 'agora' : 'a seguir'}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          <div className="terminal__log" aria-hidden="true">
            {lines.map(({ k, line }) => (
              <div key={tick - k} className={'log log--' + k}>
                <span className="log__mark">{line[0]}</span>
                <span>{line[1]}</span>
              </div>
            ))}
          </div>
        </figure>
      </div>

      <ul className="hero__services">
        {HIGHLIGHTS.map((h, i) => (
          <li key={h.title} ref={reveal} data-reveal style={stagger(i)}>
            <a href="#planos" className="hero-service">
              <span className="hero-service__icon"><Icon name={h.icon} size={22} /></span>
              <span className="hero-service__title">{h.title}</span>
              <span className="hero-service__num">{pad(i + 1)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
