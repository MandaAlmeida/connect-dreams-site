import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { STATUS, brl, dayLabel, longDate, openDays, toISO, type useBookings } from './store';

type Store = ReturnType<typeof useBookings>;
type Props = { cfg: BookingConfig; store: Store; business: string; siteHref: string };

/** Painel do dono: agenda do dia, números da semana e ações em cada agendamento. */
export function AdminPanel({ cfg, store, business, siteHref }: Props) {
  const days = useMemo(() => openDays(cfg, 7), [cfg]);
  const [date, setDate] = useState(days[0]);
  const [staff, setStaff] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const svc = (id: string) => cfg.services.find((s) => s.id === id);
  const who = (id: string) => cfg.staff.find((s) => s.id === id)?.name ?? '';
  const today = toISO(new Date());
  const inWeek = store.list.filter((b) => days.includes(b.date));
  const live = inWeek.filter((b) => b.status !== 'cancelado');

  const stats = [
    { label: 'Agendamentos hoje', value: String(store.list.filter((b) => b.date === today && b.status !== 'cancelado').length), icon: 'clock' as const },
    { label: 'Próximos 7 dias', value: String(live.length), icon: 'checks' as const },
    { label: 'Faturamento previsto', value: brl(live.reduce((n, b) => n + (svc(b.serviceId)?.price ?? 0), 0)), icon: 'zap' as const },
    { label: 'Cancelamentos', value: String(inWeek.length - live.length), icon: 'x' as const },
  ];

  const rows = store.list
    .filter((b) => b.date === date && (!staff || b.staffId === staff))
    .sort((a, b) => a.time.localeCompare(b.time));
  const count = (d: string) => store.list.filter((b) => b.date === d && b.status !== 'cancelado').length;

  return (
    <main className="dadmin dwrap">
      <div className="dadmin__head">
        <div>
          <p className="dhero__kicker"><Icon name="layers" size={16} /> Painel do {cfg.staffLabel}</p>
          <h1 className="dadmin__title">{business}</h1>
          <p className="dadmin__lede">
            Os agendamentos feitos no site aparecem aqui na hora. Num site de verdade, este painel tem login e senha.
          </p>
        </div>
        <a className="dbtn dbtn--ghost" href={siteHref}>Fazer um agendamento</a>
      </div>

      <ul className="dstats">
        {stats.map((s) => (
          <li key={s.label} className="dstat">
            <span className="dperk__icon"><Icon name={s.icon} size={18} /></span>
            <span className="dstat__value">{s.value}</span>
            <span className="dstat__label">{s.label}</span>
          </li>
        ))}
      </ul>

      <section className="dagenda" aria-labelledby="agenda-t">
        <div className="dagenda__bar">
          <h2 id="agenda-t" className="dagenda__title">Agenda de {longDate(date)}</h2>
          <label className="dselect">
            <span className="sr-only">Filtrar por {cfg.staffLabel}</span>
            <select value={staff} onChange={(e) => setStaff(e.target.value)}>
              <option value="">Todos os {cfg.staffLabel}s</option>
              {cfg.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        </div>

        <div className="ddays" role="radiogroup" aria-label="Dia">
          {days.map((d) => {
            const l = dayLabel(d);
            const n = count(d);
            return (
              <label key={d} className="dday">
                <input type="radio" name="admin-day" checked={date === d} onChange={() => setDate(d)} />
                <span><small>{l.week}</small>{l.dm}<em>{n} {n === 1 ? 'horário' : 'horários'}</em></span>
              </label>
            );
          })}
        </div>

        {rows.length ? (
          <ul className="drows">
            {rows.map((b) => {
              const s = svc(b.serviceId);
              return (
                <li key={b.id} className={'drow is-' + b.status}>
                  <span className="drow__time">{b.time}</span>
                  <div className="drow__main">
                    <p className="drow__client">
                      {b.client}
                      {b.mine && <span className="dtag">Feito por você agora</span>}
                    </p>
                    <p className="drow__meta">{s?.name} · {s?.minutes} min · com {who(b.staffId)}{b.phone ? ` · ${b.phone}` : ''}</p>
                    {b.notes && <p className="drow__meta">Obs.: {b.notes}</p>}
                  </div>
                  <span className="drow__price">{brl(s?.price ?? 0)}</span>
                  <span className={'dbadge dbadge--' + b.status}>{STATUS[b.status]}</span>
                  <div className="drow__actions">
                    {b.status === 'confirmado' ? (
                      <>
                        <button type="button" className="dlink" onClick={() => store.update(b.id, { status: 'concluido' })}>Concluir</button>
                        <button type="button" className="dlink dlink--danger" onClick={() => store.update(b.id, { status: 'cancelado' })}>Cancelar</button>
                      </>
                    ) : (
                      <button type="button" className="dlink" onClick={() => store.update(b.id, { status: 'confirmado' })}>Desfazer</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="dempty">Nenhum agendamento neste dia{staff ? ` para ${who(staff)}` : ''}.</p>
        )}
      </section>

      <div className="dadmin__reset">
        {confirmReset ? (
          <>
            <span>Apagar os agendamentos que você fez e voltar aos exemplos?</span>
            <button type="button" className="dlink dlink--danger" onClick={() => { store.reset(); setConfirmReset(false); }}>Sim, reiniciar</button>
            <button type="button" className="dlink" onClick={() => setConfirmReset(false)}>Não</button>
          </>
        ) : (
          <button type="button" className="dlink" onClick={() => setConfirmReset(true)}>Reiniciar demonstração</button>
        )}
      </div>
    </main>
  );
}
