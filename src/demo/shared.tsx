import type { CSSProperties, MouseEvent } from 'react';
import { waLink } from '../content';
import { Icon } from '../components/Icon';
import { DEMOS, demoHref, demoMessage, proOf, type Demo, type DemoVersion } from './demos';

/** Peças comuns a todas as demonstrações: barra da Connect Dreams e paleta de cada demo. */

export type Go = (id: string, v?: DemoVersion) => (e: MouseEvent) => void;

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

/** Barra da Connect Dreams: deixa claro que é uma demonstração e leva ao contato. */
export function DemoBar({ demo, v = 'expresso', go }: { demo?: Demo; v?: DemoVersion; go: Go }) {
  return (
    <div className="dbar" role="note">
      <div className="dbar__inner">
        <a className="dbar__brand" href="../">
          <span className="dbar__mark" aria-hidden="true" />
          Connect Dreams
        </a>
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
        <nav className="dbar__switch" aria-label="Outros segmentos">
          {DEMOS.map((d) => (
            <a key={d.id} href={demoHref(d.id, false)} onClick={go(d.id)} aria-current={d.id === demo?.id ? 'page' : undefined}>
              {d.segment}
            </a>
          ))}
        </nav>
        <a
          className="dbar__cta"
          href={waLink(demo ? demoMessage(demo, undefined, v) : 'Olá! Vi as demonstrações no site da Connect Dreams e quero um site para o meu negócio.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Quero um site assim
        </a>
      </div>
      {demo && proOf(demo) && (
        <div className="dbar__versions">
          <nav className="dbar__inner" aria-label="Versões da demonstração">
            {versionsOf(demo).map((x) => (
              <a key={x.v} href={demoHref(demo.id, false, x.v)} onClick={go(demo.id, x.v)} aria-current={x.v === v ? 'page' : undefined}>
                {x.v === 'painel' && <Icon name="layers" size={14} />}
                {x.label}
              </a>
            ))}
          </nav>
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
