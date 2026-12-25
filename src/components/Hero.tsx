import { useEffect, useState } from 'react';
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
  { icon: 'zap', title: 'Entrega a partir de 5 dias úteis' },
  { icon: 'phone', title: 'Adaptado para celular' },
  { icon: 'message', title: 'Integração com WhatsApp' },
  { icon: 'mapPin', title: 'Atendimento personalizado' },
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
        <span className="hero__dot" aria-hidden="true" /> Criação de sites em Sete Lagoas e região
      </p>
      <h1 id="hero-title" className="hero__title rise rise-2">
        Seu negócio merece ser encontrado, <em>lembrado e escolhido.</em>
      </h1>
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__lede rise rise-3">
            Criamos sites profissionais que valorizam sua empresa, apresentam seus serviços e transformam visitantes em
            oportunidades de negócio pelo WhatsApp.
          </p>
          <p className="hero__price rise rise-3">
            <strong>A partir de R$ 500</strong>
            <span>Pagamento único pelo desenvolvimento</span>
          </p>
          <div className="hero__actions rise rise-4">
            <a href="#planos" className="btn btn-primary btn-lg">
              Quero meu site profissional <Icon name="arrowRight" size={18} className="btn-arrow" />
            </a>
            <a href="#projetos" className="btn btn-secondary btn-lg">Conhecer nossos projetos</a>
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
            <div className="hero-service">
              <span className="hero-service__icon"><Icon name={h.icon} size={22} /></span>
              <span className="hero-service__title">{h.title}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
