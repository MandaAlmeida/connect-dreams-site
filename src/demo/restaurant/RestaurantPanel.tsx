import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { brl, dayLabel, longDate, toISO } from '../booking/store';
import type { RestaurantConfig } from '../demos';
import { STEPS, nextStatus, reservationDays, type Order, type OrderStatus, type RestaurantStore } from './store';

const COLS: { id: string; label: string; has: OrderStatus[] }[] = [
  { id: 'novos', label: 'Novos', has: ['recebido'] },
  { id: 'preparo', label: 'Em preparo', has: ['preparo'] },
  { id: 'saida', label: 'Saiu / pronto', has: ['saiu', 'pronto'] },
  { id: 'fim', label: 'Finalizados', has: ['entregue', 'cancelado'] },
];
const PAY = { pix: 'Pix', cartao: 'Cartão', dinheiro: 'Dinheiro' } as const;
const ago = (t: number) => {
  const m = Math.max(0, Math.round((Date.now() - t) / 60e3));
  return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`;
};

/** Painel do dono: pedidos em colunas (novos → finalizados) e reservas por dia. */
export function RestaurantPanel({ cfg, store, siteHref }: { cfg: RestaurantConfig; store: RestaurantStore; siteHref: string }) {
  const [tab, setTab] = useState<'pedidos' | 'reservas'>('pedidos');
  const [confirmReset, setConfirmReset] = useState(false);
  const days = useMemo(() => reservationDays(cfg, 7), [cfg]);
  const [date, setDate] = useState(days[0]);
  const today = toISO(new Date());

  const live = store.orders.filter((o) => o.status !== 'cancelado');
  const revenue = live.reduce((n, o) => n + o.total, 0);
  const resToday = store.reservations.filter((r) => r.date === today && r.status !== 'cancelada');
  const stats = [
    { label: 'Pedidos hoje', value: String(live.length), icon: 'bag' as const },
    { label: 'Faturamento do dia', value: brl(revenue), icon: 'zap' as const },
    { label: 'Ticket médio', value: brl(live.length ? revenue / live.length : 0), icon: 'checks' as const },
    { label: 'Reservas hoje', value: `${resToday.length} · ${resToday.reduce((n, r) => n + r.people, 0)} pessoas`, icon: 'users' as const },
  ];

  const advance = (o: Order) => {
    const n = nextStatus(o);
    if (n) store.updateOrder(o.id, { status: n, auto: false });
  };
  const label = (o: Order) => STEPS[o.mode].find((s) => s.id === o.status)?.label ?? 'Cancelado';
  const nextLabel = (o: Order) => {
    const n = nextStatus(o);
    return n ? STEPS[o.mode].find((s) => s.id === n)!.label : '';
  };

  const rows = store.reservations.filter((r) => r.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const resCount = (d: string) => store.reservations.filter((r) => r.date === d && r.status !== 'cancelada').length;

  return (
    <main className="dadmin dwrap rpanel">
      <div className="dadmin__head">
        <div>
          <p className="rkicker"><Icon name="layers" size={16} /> Painel do restaurante</p>
          <h1 className="dadmin__title">{cfg.name[0]}</h1>
          <p className="dadmin__lede">
            Pedidos e reservas feitos no site aparecem aqui na hora. Num site de verdade, este painel tem login e senha e avisa com som quando chega pedido.
          </p>
        </div>
        <a className="rbtn rbtn--line" href={siteHref}>Fazer um pedido ou reserva</a>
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

      <div className="rpanel__tabs" role="tablist" aria-label="Seções do painel">
        {(['pedidos', 'reservas'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={'rtab' + (tab === t ? ' is-on' : '')} onClick={() => setTab(t)}>
            {t === 'pedidos' ? 'Pedidos' : 'Reservas'}
          </button>
        ))}
      </div>

      {tab === 'pedidos' ? (
        <div className="rkanban">
          {COLS.map((c) => {
            const list = store.orders.filter((o) => c.has.includes(o.status)).sort((a, b) => b.createdAt - a.createdAt);
            return (
              <section key={c.id} className="rkanban__col" aria-label={c.label}>
                <h2 className="rkanban__title">{c.label} <span>{list.length}</span></h2>
                {list.length ? list.map((o) => (
                  <article key={o.id} className={'rorder is-' + o.status}>
                    <header className="rorder__head">
                      <strong>#{o.code}</strong>
                      <span>{ago(o.createdAt)}</span>
                    </header>
                    <p className="rorder__client">
                      {o.name}
                      {o.mine && <span className="dtag">Feito por você agora</span>}
                    </p>
                    <ul className="rorder__lines">
                      {o.lines.map((l) => <li key={l.key}>{l.qty}× {l.name}{l.summary && <small> · {l.summary}</small>}{l.note && <small> · “{l.note}”</small>}</li>)}
                    </ul>
                    <p className="rorder__meta">
                      <Icon name={o.mode === 'entrega' ? 'truck' : 'store'} size={14} />
                      {o.mode === 'entrega' ? o.address : 'Retirada no balcão'}
                    </p>
                    <p className="rorder__meta">{PAY[o.payment]}{o.change ? ` · troco p/ R$ ${o.change}` : ''} · <strong>{brl(o.total)}</strong></p>
                    <p className={'rorder__status is-' + o.status}>{label(o)}</p>
                    {o.status !== 'entregue' && o.status !== 'cancelado' ? (
                      <div className="rorder__actions">
                        <button type="button" className="rbtn rbtn--gold rbtn--sm" onClick={() => advance(o)}>{nextLabel(o)} <Icon name="arrowRight" size={14} /></button>
                        <button type="button" className="dlink dlink--danger" onClick={() => store.updateOrder(o.id, { status: 'cancelado', auto: false })}>Cancelar</button>
                      </div>
                    ) : o.status === 'cancelado' ? (
                      <div className="rorder__actions">
                        <button type="button" className="dlink" onClick={() => store.updateOrder(o.id, { status: 'recebido', auto: false })}>Desfazer</button>
                      </div>
                    ) : null}
                  </article>
                )) : <p className="rkanban__empty">Nenhum pedido aqui.</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <section className="dagenda" aria-labelledby="rres-t">
          <h2 id="rres-t" className="dagenda__title">Reservas de {longDate(date)}</h2>
          <div className="ddays" role="radiogroup" aria-label="Dia">
            {days.map((d) => {
              const l = dayLabel(d);
              const n = resCount(d);
              return (
                <label key={d} className="dday">
                  <input type="radio" name="rpanel-day" checked={date === d} onChange={() => setDate(d)} />
                  <span><small>{l.week}</small>{l.dm}<em>{n} {n === 1 ? 'reserva' : 'reservas'}</em></span>
                </label>
              );
            })}
          </div>
          {rows.length ? (
            <ul className="drows">
              {rows.map((r) => (
                <li key={r.id} className={'drow rresrow is-' + r.status}>
                  <span className="drow__time">{r.time}</span>
                  <div className="drow__main">
                    <p className="drow__client">
                      {r.name}
                      {r.mine && <span className="dtag">Feita por você agora</span>}
                    </p>
                    <p className="drow__meta">{r.people} {r.people === 1 ? 'pessoa' : 'pessoas'} · {r.area}{r.occasion ? ' · ' + r.occasion : ''} · {r.code}</p>
                  </div>
                  <span className={'rbadge rbadge--' + r.status}>{r.status === 'confirmada' ? 'Confirmada' : r.status === 'chegou' ? 'Chegou' : 'Cancelada'}</span>
                  <div className="drow__actions">
                    {r.status === 'confirmada' ? (
                      <>
                        <button type="button" className="dlink" onClick={() => store.updateReservation(r.id, { status: 'chegou' })}>Chegou</button>
                        <button type="button" className="dlink dlink--danger" onClick={() => store.updateReservation(r.id, { status: 'cancelada' })}>Cancelar</button>
                      </>
                    ) : (
                      <button type="button" className="dlink" onClick={() => store.updateReservation(r.id, { status: 'confirmada' })}>Desfazer</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dempty">Nenhuma reserva neste dia.</p>
          )}
        </section>
      )}

      <div className="dadmin__reset">
        {confirmReset ? (
          <>
            <span>Apagar os pedidos e reservas que você fez e voltar aos exemplos?</span>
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
