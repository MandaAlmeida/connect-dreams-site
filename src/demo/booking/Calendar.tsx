import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { fromISO, toISO } from './store';

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type Props = {
  value: string;
  onChange: (iso: string) => void;
  /** Dias que podem ser escolhidos (abertos e dentro do prazo de agendamento). */
  allowed: string[];
  /** Esconde as semanas que já passaram. */
  hidePast?: boolean;
};

/** Calendário do mês: dias fechados, passados ou fora do prazo aparecem hachurados. */
export function Calendar({ value, onChange, allowed, hidePast }: Props) {
  const first = fromISO(allowed[0]);
  const last = fromISO(allowed[allowed.length - 1]);
  const [month, setMonth] = useState(() => {
    const v = fromISO(value);
    return new Date(v.getFullYear(), v.getMonth(), 1);
  });
  const ok = new Set(allowed);

  const canPrev = month > new Date(first.getFullYear(), first.getMonth(), 1);
  const canNext = month < new Date(last.getFullYear(), last.getMonth(), 1);
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  const cells: (string | null)[] = Array(month.getDay()).fill(null);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= days; d++) cells.push(toISO(new Date(month.getFullYear(), month.getMonth(), d)));
  while (cells.length % 7) cells.push(null);

  const title = month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const today = toISO(new Date());
  if (hidePast) {
    while (cells.length > 7 && cells.slice(0, 7).every((c) => !c || c < today)) cells.splice(0, 7);
  }

  return (
    <div className="dcal">
      <div className="dcal__head">
        <p className="dcal__title" aria-live="polite">{title[0].toUpperCase() + title.slice(1)}</p>
        <div className="dcal__nav">
          <button type="button" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Mês anterior">
            <Icon name="arrowRight" size={16} style={{ transform: 'scaleX(-1)' }} />
          </button>
          <button type="button" onClick={() => shift(1)} disabled={!canNext} aria-label="Próximo mês">
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      </div>
      <div className="dcal__grid">
        {WEEK.map((w) => <span key={w} className="dcal__wd" aria-hidden="true">{w}</span>)}
        {cells.map((iso, i) =>
          iso ? (
            <button
              key={iso}
              type="button"
              className={'dcal__day' + (iso === value ? ' is-on' : '') + (iso === today ? ' is-today' : '')}
              disabled={!ok.has(iso)}
              aria-pressed={iso === value}
              aria-label={fromISO(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) + (ok.has(iso) ? '' : ', indisponível')}
              onClick={() => onChange(iso)}
            >
              {fromISO(iso).getDate()}
            </button>
          ) : (
            <span key={'x' + i} className="dcal__day is-blank" aria-hidden="true" />
          ),
        )}
      </div>
    </div>
  );
}
