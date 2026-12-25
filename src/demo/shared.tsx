import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { waLink } from '../content';
import { Icon } from '../components/Icon';
import { DEMOS, demoHref, demoMessage, proOf, type Demo, type DemoVersion } from './demos';

/** Peças comuns a todas as demonstrações: barra da Connect Dreams e paleta de cada demo. */

export type Go = (id: string, v?: DemoVersion) => (e: MouseEvent) => void;

/** Nomes curtos para o botão do celular. */
const SHORT_SEGMENT: Record<string, string> = { clinica: 'Clínica', oficina: 'Oficina' };

/** Versões que cada demo oferece (Expresso sempre; versão completa e painel quando existem). */
const versionsOf = (d: Demo): { v: DemoVersion; label: string }[] => {
  const pro = proOf(d);
  return pro
    ? [
        { v: 'expresso', label: 'Site Expresso' },
        { v: pro.v, label: pro.versionName },
        { v: 'painel', label: pro.panelLabel },
      ]
    : [];
};

/**
 * Barra da Connect Dreams: deixa claro que é uma demonstração e leva ao contato.
 * No celular é uma linha só; segmentos e versões ficam no menu que abre pelo nome da demo.
 */
export function DemoBar({ demo, v = 'expresso', go }: { demo?: Demo; v?: DemoVersion; go: Go }) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  // Fecha ao trocar de tela, tocar fora ou apertar Esc.
  useEffect(close, [demo, v]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      toggle.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const segments = DEMOS.map((d) => (
    <a key={d.id} href={demoHref(d.id, false)} onClick={go(d.id)} aria-current={d.id === demo?.id ? 'page' : undefined}>
      {d.segment}
    </a>
  ));
  const versions = demo
    ? versionsOf(demo).map((x) => (
        <a key={x.v} href={demoHref(demo.id, false, x.v)} onClick={go(demo.id, x.v)} aria-current={x.v === v ? 'page' : undefined}>
          {x.v === 'painel' && <Icon name="layers" size={14} />}
          {x.label}
        </a>
      ))
    : [];

  return (
    <div className={'dbar' + (demo ? ' dbar--demo' : '')} role="note" ref={bar}>
      <div className="dbar__inner">
        <a className="dbar__brand" href="../">
          <span className="dbar__mark" aria-hidden="true" />
          <span className="dbar__name">Connect Dreams</span>
        </a>
        {demo && (
          <button ref={toggle} type="button" className="dbar__toggle" aria-expanded={open} aria-controls="dbar-menu" onClick={() => setOpen(!open)}>
            <span><small>Demonstração</small>{SHORT_SEGMENT[demo.id] ?? demo.segment}</span>
            <Icon name="chevronDown" size={16} />
          </button>
        )}
        <p className="dbar__text">
          {demo ? (
            <>
              <strong>Demonstração</strong>
              {proOf(demo) ? '' : ' de Site Expresso (R$ 500)'} · empresa fictícia
            </>
          ) : (
            <><strong>Demonstrações.</strong> Veja como ficaria o site do seu negócio.</>
          )}
        </p>
        <nav className="dbar__switch" aria-label="Outros segmentos">{segments}</nav>
        <a
          className="dbar__cta"
          href={waLink(demo ? demoMessage(demo, undefined, v) : 'Olá! Vi as demonstrações no site da Connect Dreams e quero um site para o meu negócio.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Quero um site<span className="dbar__extra">{' '}assim</span>
        </a>
      </div>
      {versions.length > 0 && (
        <div className="dbar__versions">
          <nav className="dbar__inner" aria-label="Versões da demonstração">{versions}</nav>
        </div>
      )}
      {demo && open && (
        <div id="dbar-menu" className="dbar__menu" onClick={(e) => (e.target as Element).closest('a') && close()}>
          {versions.length > 0 && <nav aria-label="Versões da demonstração"><p>Versão</p>{versions}</nav>}
          <nav aria-label="Outros segmentos"><p>Segmento</p>{segments}</nav>
          <p className="dbar__note">{demo.business} é uma empresa fictícia.</p>
        </div>
      )}
    </div>
  );
}

export const vars = (d: Demo) =>
  ({
    '--d-bg': d.colors.bg,
    '--d-surface': d.colors.surface,
    '--d-text': d.colors.text,
    '--d-accent': d.colors.accent,
    '--d-accent-ink': d.colors.accentInk,
  }) as CSSProperties;
