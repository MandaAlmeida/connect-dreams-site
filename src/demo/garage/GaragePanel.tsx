import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { Demo } from '../demos';
import { brl, dayLabel, fromISO, openDays, toISO, type Booking, type Status, type useBookings } from '../booking/store';
import { IMG, PRODUCTS, categoryLabel, plain, productById } from './catalog';
import { Logo } from './GarageDemo';
import { OrderDialog, SaleDialog, ScheduleDialog, type OrderDraft } from './PanelDialogs';
import { BASE, ORDER_STATUS, type Customer, type GarageStore, type Order } from './store';

type Bookings = ReturnType<typeof useBookings>;
type View = 'dashboard' | 'agendamentos' | 'ordens' | 'clientes' | 'veiculos' | 'estoque' | 'vendas' | 'financeiro' | 'relatorios' | 'configuracoes';
const MENU: { id: View; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'agendamentos', label: 'Agendamentos', icon: 'calendarDays' },
  { id: 'ordens', label: 'Ordens de Serviço', icon: 'clipboard' },
  { id: 'clientes', label: 'Clientes', icon: 'users' },
  { id: 'veiculos', label: 'Veículos', icon: 'car' },
  { id: 'estoque', label: 'Estoque', icon: 'package' },
  { id: 'vendas', label: 'Vendas (Balcão)', icon: 'cart' },
  { id: 'financeiro', label: 'Financeiro', icon: 'dollar' },
  { id: 'relatorios', label: 'Relatórios', icon: 'chart' },
  { id: 'configuracoes', label: 'Configurações', icon: 'gear' },
];
const BOOKING_STATUS: Record<Status, string> = { pendente: 'Aguardando', confirmado: 'Confirmado', atendimento: 'Em atendimento', concluido: 'Concluído', cancelado: 'Cancelado' };
const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const shortDate = (iso: string) => fromISO(iso).toLocaleDateString('pt-BR');
const EMPTY_CUSTOMER: Customer = { id: '', name: '', phone: '', since: new Date().getFullYear(), car: { name: 'Veículo não informado' }, notes: '' };

/** Gestão da oficina. O que é agendado ou orçado no site aparece aqui, no mesmo navegador. */
export function GaragePanel({ demo, bookings, garage, siteHref }: { demo: Demo; bookings: Bookings; garage: GarageStore; siteHref: string }) {
  const cfg = demo.booking!;
  const { data } = garage;
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const [query, setQuery] = useState('');
  const [customerId, setCustomerId] = useState('c1');
  const [orderId, setOrderId] = useState<number | null>(1142);
  const [tab, setTab] = useState<'os' | 'historico' | 'notas'>('os');
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [selling, setSelling] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const today = toISO(new Date());
  const days = useMemo(() => openDays(cfg, 7), [cfg]);
  const live = (b: Booking) => b.status !== 'cancelado';
  // Fora do expediente, abre no próximo dia que tem agendamento.
  const [date, setDate] = useState(() => days.find((d) => bookings.list.some((b) => b.date === d && live(b))) ?? days[0]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); }
      if (e.key === 'Escape') { setBell(false); setQuery(''); }
    };
    window.addEventListener('hashchange', refresh);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('hashchange', refresh); window.removeEventListener('keydown', key); };
  }, []);
  const view = MENU.find((m) => '#' + m.id === window.location.hash)?.id ?? 'dashboard';
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  // Quem agendou ou pediu orçamento pelo site e ainda não tem ficha entra como cliente novo.
  const customers = useMemo(() => {
    const known = new Set(data.customers.map((c) => plain(c.name)));
    const fresh: Customer[] = [];
    const add = (id: string, name: string, phone: string, car: Customer['car'], notes: string) => {
      if (known.has(plain(name))) return;
      known.add(plain(name));
      fresh.push({ ...EMPTY_CUSTOMER, id: 'site-' + id, name, phone, car, notes });
    };
    for (const b of bookings.list) {
      if (!b.mine) continue;
      const [name, year] = (b.vehicle ?? '').split(' • ');
      add(b.id, b.client, b.phone ?? '', name ? { name, year: Number(year) || undefined, plate: b.plate } : EMPTY_CUSTOMER.car, 'Cliente veio pelo agendamento do site.');
    }
    for (const s of data.sales) if (s.name) add(s.id, s.name, s.phone, EMPTY_CUSTOMER.car, 'Cliente veio por um pedido de orçamento.');
    return [...fresh, ...data.customers];
  }, [data.customers, data.sales, bookings.list]);

  const byId = (id: string) => customers.find((c) => c.id === id) ?? { ...EMPTY_CUSTOMER, name: 'Cliente' };
  const byName = (name: string) => customers.find((c) => plain(c.name) === plain(name));
  const staffName = (id: string) => cfg.staff.find((s) => s.id === id)?.name ?? '';
  const serviceOf = (b: Booking) => b.notes || cfg.services.find((s) => s.id === b.serviceId)!.name;
  const ordersOf = (id: string) => data.orders.filter((o) => o.customerId === id).sort((a, b) => b.id - a.id);
  const customer = byId(customerId);
  const order = data.orders.find((o) => o.id === orderId && o.customerId === customerId) ?? ordersOf(customerId)[0];

  const agenda = bookings.list.filter((b) => b.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const agendaLive = agenda.filter(live);
  const open = data.orders.filter((o) => o.status !== 'concluida');
  const closed = data.orders.filter((o) => o.closed);
  const sold = data.sales.filter((s) => s.status === 'vendido');
  const quotes = data.sales.filter((s) => s.status === 'novo');
  const low = PRODUCTS.filter((p) => (data.stock[p.id] ?? 0) <= p.min);
  const online = bookings.list.filter((b) => b.mine && live(b) && b.date >= today && b.status === 'confirmado');
  const monthClosed = BASE.closed + closed.length;
  const last = BASE.revenue.length - 1;
  const revenue = BASE.revenue[last] + closed.reduce((n, o) => n + o.value, 0) + sold.reduce((n, s) => n + s.total, 0);
  const growth = (now: number, before: number) => Math.round((now / before - 1) * 100);
  const l = dayLabel(date);
  const when = l.week === 'Hoje' ? 'de hoje' : l.week === 'Amanhã' ? 'de amanhã' : `de ${l.week}, ${l.dm}`;
  const services = useMemo(() => {
    const n = { ...BASE.services };
    for (const o of closed) n[o.service] = (n[o.service] ?? 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [closed]);

  // ---------- Ações ----------
  const show = (id: string, os?: number) => {
    setCustomerId(id);
    setOrderId(os ?? null);
    setTab('os');
    setQuery('');
    if (view !== 'dashboard' && view !== 'clientes' && view !== 'ordens') window.location.hash = os ? 'ordens' : 'clientes';
    // Em telas estreitas a ficha fica abaixo da lista.
    if (window.innerWidth <= 1240) setTimeout(() => document.getElementById('g-ficha')?.scrollIntoView({ block: 'start' }), 60);
  };
  const finish = (o: Order) => {
    garage.saveOrder({ ...o, status: 'concluida', closed: true });
    if (o.bookingId) bookings.update(o.bookingId, { status: 'concluido' });
  };
  const newOrder = (c?: Customer, b?: Booking) => setDraft({
    customerId: c?.id ?? '', service: b ? serviceOf(b) : 'Troca de óleo', status: 'andamento', date: b?.date ?? today, time: b?.time ?? new Date().toTimeString().slice(0, 5),
    staffId: b?.staffId ?? cfg.staff[0].id, value: b ? cfg.services.find((s) => s.id === b.serviceId)!.price : 140, bookingId: b?.id,
  });
  const saveDraft = (o: OrderDraft) => {
    // Cliente que veio do site ganha ficha própria na primeira OS.
    if (o.customerId.startsWith('site-')) garage.saveCustomer(byId(o.customerId));
    garage.saveOrder(o);
    if (o.bookingId && !o.id) bookings.update(o.bookingId, { status: 'atendimento' });
    setCustomerId(o.customerId);
    setOrderId(o.id ?? Math.max(...data.orders.map((x) => x.id)) + 1);
    setTab('os');
    setDraft(null);
  };
  const reset = () => { garage.reset(); bookings.reset(); setCustomerId('c1'); setOrderId(1142); };

  // ---------- Busca ----------
  const q = plain(query.trim());
  const hits = q ? [
    ...customers.filter((c) => plain([c.name, c.car.name, c.car.plate].join(' ')).includes(q)).map((c) => ({ key: c.id, icon: 'user' as IconName, title: c.name, text: [c.car.name, c.car.plate].filter(Boolean).join(' · '), go: () => show(c.id) })),
    ...data.orders.filter((o) => ('os #' + o.id).includes(q) || String(o.id).includes(q)).map((o) => ({ key: 'o' + o.id, icon: 'clipboard' as IconName, title: 'OS #' + o.id, text: byId(o.customerId).name + ' · ' + o.service, go: () => show(o.customerId, o.id) })),
    ...PRODUCTS.filter((p) => plain(p.name + ' ' + p.code + ' ' + p.brand).includes(q)).map((p) => ({ key: p.id, icon: 'package' as IconName, title: p.name, text: `${data.stock[p.id]} em estoque · ${brl(p.price)}`, go: () => { setQuery(''); window.location.hash = 'estoque'; } })),
  ].slice(0, 7) : [];

  const notices = [
    ...online.map((b) => ({ key: b.id, icon: 'calendarDays' as IconName, text: `${b.client} agendou ${serviceOf(b)} pelo site`, href: '#agendamentos', act: () => setDate(b.date) })),
    ...quotes.map((s) => ({ key: s.id, icon: 'cart' as IconName, text: `${s.name} pediu orçamento de ${brl(s.total)}`, href: '#vendas', act: () => {} })),
    ...(low.length ? [{ key: 'low', icon: 'package' as IconName, text: `${low.length} itens com estoque baixo`, href: '#estoque', act: () => {} }] : []),
  ];

  // ---------- Blocos ----------
  const bookingRow = (b: Booking, full = false) => {
    const c = byName(b.client);
    return (
      <li key={b.id} className={'g-row g-row--' + b.status}>
        <b className="g-row__time">{b.time}</b>
        <button type="button" className="g-row__who" onClick={() => c && show(c.id)}><b>{b.client}</b><small>{serviceOf(b)}{full && ` · ${staffName(b.staffId)}`}</small></button>
        <span className="g-row__car"><Icon name="car" size={16} /> {(b.vehicle?.split(' • ')[0] ?? c?.car.name ?? '').split(' ')[1] || '—'}</span>
        <span className={'g-st g-st--' + b.status}>{BOOKING_STATUS[b.status]}</span>
        {full && (
          <span className="g-row__acts">
            {b.status === 'pendente' && <button type="button" className="g-btn g-btn--line g-btn--xs" onClick={() => bookings.update(b.id, { status: 'confirmado' })}>Confirmar</button>}
            {b.status === 'confirmado' && <button type="button" className="g-btn g-btn--line g-btn--xs" onClick={() => newOrder(c, b)}>Abrir OS</button>}
            {(b.status === 'pendente' || b.status === 'confirmado') && <button type="button" className="g-round" aria-label={`Cancelar agendamento de ${b.client}`} onClick={() => bookings.update(b.id, { status: 'cancelado' })}><Icon name="x" size={18} /></button>}
          </span>
        )}
      </li>
    );
  };
  const orderRow = (o: Order) => {
    const c = byId(o.customerId);
    return (
      <li key={o.id}>
        <button type="button" className={'g-os' + (order?.id === o.id ? ' is-on' : '')} onClick={() => show(o.customerId, o.id)}>
          <span className="g-os__id">OS #{o.id}</span>
          <span className="g-os__who"><b>{c.name}</b><small><Icon name="car" size={14} /> {[c.car.name.split(' ')[1] ?? c.car.name, c.car.plate].filter(Boolean).join(' · ')}</small></span>
          <span className="g-os__svc">{o.service}</span>
          <span className={'g-st g-st--' + o.status}>{ORDER_STATUS[o.status]}</span>
          <Icon name="chevronRight" size={18} />
        </button>
      </li>
    );
  };
  const orderList = [...data.orders].sort((a, b) => b.id - a.id);

  const file = (
    <section id="g-ficha" className="g-pcard g-file" aria-label={'Ficha de ' + customer.name}>
      <header>
        <span className="g-file__avatar"><Icon name="user" size={24} /></span>
        <div><h2>{customer.name}</h2><small>Cliente desde {customer.since}</small>{customer.phone && <small>{customer.phone}</small>}</div>
        <button type="button" className="g-round" aria-label={'Agendar serviço para ' + customer.name} onClick={() => setScheduling(customer.name)}><Icon name="calendarDays" size={18} /></button>
        <button type="button" className="g-round" aria-label={'Nova OS para ' + customer.name} onClick={() => newOrder(customer)}><Icon name="plus" size={18} /></button>
      </header>
      <div className="g-file__car">
        {customer.car.img ? <img src={IMG + customer.car.img} alt="" /> : <span><Icon name="car" size={36} style={{ strokeWidth: 1.4 }} /></span>}
        <div><b>{customer.car.name.split(' ').slice(1).join(' ') || customer.car.name}</b>
          <small>{[customer.car.plate && 'Placa: ' + customer.car.plate, customer.car.year && 'Ano: ' + customer.car.year].filter(Boolean).join(' · ')}</small>
          {customer.car.km && <small>KM atual: {customer.car.km.toLocaleString('pt-BR')} km</small>}
        </div>
      </div>
      <div className="g-tabs" role="group" aria-label="Ficha do cliente">
        {([['os', 'Ordem de Serviço'], ['historico', 'Histórico'], ['notas', 'Anotações']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {tab === 'os' && (order ? (
        <>
          <div className="g-file__os">
            <p><b>OS #{order.id}</b><span className={'g-st g-st--' + order.status}>{ORDER_STATUS[order.status]}</span></p>
            <dl>
              <div><dt><Icon name="wrench" size={18} /> Serviço</dt><dd>{order.service}</dd></div>
              <div><dt><Icon name="calendarDays" size={18} /> Entrada</dt><dd>{shortDate(order.date)} às {order.time}</dd></div>
              <div><dt><Icon name="tools" size={18} /> Responsável</dt><dd>{staffName(order.staffId)}</dd></div>
              <div><dt><Icon name="dollar" size={18} /> {order.status === 'concluida' ? 'Valor cobrado' : 'Valor estimado'}</dt><dd>{brl(order.value)}</dd></div>
            </dl>
          </div>
          {order.status !== 'concluida' && (
            <div className="g-file__acts">
              <button type="button" className="g-btn g-btn--ghost" onClick={() => setDraft(order)}><Icon name="pencil" size={18} /> Editar OS</button>
              <button type="button" className="g-btn" onClick={() => finish(order)}><Icon name="check" size={18} /> Finalizar OS</button>
            </div>
          )}
        </>
      ) : <div className="g-empty"><p>Nenhuma ordem de serviço ainda.</p><button type="button" className="g-btn g-btn--sm" onClick={() => newOrder(customer)}>Abrir OS</button></div>)}
      {tab === 'historico' && (
        <ul className="g-hist">
          {ordersOf(customer.id).map((o) => <li key={o.id}><span><b>{o.service}</b><small>OS #{o.id} · {shortDate(o.date)}</small></span><b>{brl(o.value)}</b></li>)}
          {!ordersOf(customer.id).length && <li>Sem serviços registrados.</li>}
        </ul>
      )}
      {tab === 'notas' && (
        <label className="g-notes">Anotações sobre {customer.name.split(' ')[0]}
          <textarea className="g-input" rows={6} value={customer.notes} onChange={(e) => garage.saveCustomer({ ...customer, notes: e.target.value })} />
          <small>Salvo automaticamente neste navegador.</small>
        </label>
      )}
    </section>
  );

  const max = Math.max(...services.map((s) => s[1]));
  const servicesChart = (
    <section className="g-pcard" aria-labelledby="ch-s">
      <h2 id="ch-s">Serviços mais realizados (mês)</h2>
      <ul className="g-hbars">{services.map(([name, n]) => <li key={name}><span>{name}</span><i><i style={{ width: (n / max) * 100 + '%' }} /></i><b>{n}</b></li>)}</ul>
    </section>
  );
  const series = [...BASE.revenue.slice(0, last), revenue];
  const top = Math.ceil(Math.max(...series) / 5000) * 5000;
  const months = series.map((_, i) => { const m = new Date(); m.setDate(1); m.setMonth(m.getMonth() - (last - i)); const s = m.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''); return s[0].toUpperCase() + s.slice(1); });
  const revenueChart = (
    <section className="g-pcard" aria-labelledby="ch-r">
      <h2 id="ch-r">Faturamento dos últimos 6 meses</h2>
      <div className="g-cols">
        <ol aria-hidden="true">{Array.from({ length: top / 5000 + 1 }, (_, i) => <li key={i}>{i === top / 5000 ? '0' : `${(top - i * 5000) / 1000} mil`}</li>)}</ol>
        <ul>{series.map((n, i) => <li key={i} className={i === last ? 'is-now' : ''}><span style={{ height: (n / top) * 100 + '%' }}><b>{reais(n)}</b></span><small>{months[i]}</small></li>)}</ul>
      </div>
    </section>
  );

  const dayPicker = (
    <div className="g-days" role="group" aria-label="Dia">
      {days.map((d) => {
        const x = dayLabel(d);
        const n = bookings.list.filter((b) => b.date === d && live(b)).length;
        return <button key={d} type="button" aria-pressed={d === date} onClick={() => setDate(d)}><small>{x.week}</small><b>{x.dm}</b><small>{n} {n === 1 ? 'serviço' : 'serviços'}</small></button>;
      })}
    </div>
  );
  const kpi = (icon: IconName, value: string, label: string, badge?: string, green?: boolean) => (
    <li className="g-pcard g-kpi"><span className={green ? 'is-green' : ''}><Icon name={icon} size={28} /></span><div><b>{value}</b><small>{label}</small></div>{badge && <em>{badge}</em>}</li>
  );
  const btnOrder = <button type="button" className="g-btn g-btn--ghost" onClick={() => newOrder()}><Icon name="plus" size={18} /> Nova Ordem de Serviço</button>;
  const btnBook = <button type="button" className="g-btn" onClick={() => setScheduling('')}><Icon name="calendarDays" size={18} /> Agendar Serviço</button>;
  const btnSale = <button type="button" className="g-btn" onClick={() => setSelling(true)}><Icon name="plus" size={18} /> Nova venda</button>;
  const page = (title: string, text: string, actions: ReactNode, body: ReactNode) => (
    <><div className="g-ptitle"><div><h1>{title}</h1><p>{text}</p></div><div className="g-actions">{actions}</div></div>{body}</>
  );
  const table = (head: string[], rows: ReactNode) => <div className="g-pcard g-tablebox" tabIndex={0} role="region" aria-label="Tabela"><table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>;

  const views: Record<View, () => ReactNode> = {
    dashboard: () => page('Olá, Carlos! 👋', 'Veja o resumo da oficina hoje.', <>{btnOrder}{btnBook}</>, (
      <>
        <ul className="g-kpis">
          {kpi('calendarDays', String(agendaLive.length), 'Agendamentos ' + when.replace('de ', ''), online.length ? `${online.length} pelo site` : undefined)}
          {kpi('clipboard', String(open.length), 'Ordens em andamento')}
          {kpi('check', String(monthClosed), 'OS concluídas (mês)', `↑ +${growth(monthClosed, BASE.closedBefore)}%`, true)}
          {kpi('layers', reais(revenue), 'Faturamento (mês)', `↑ +${growth(revenue, BASE.revenue[last - 1])}%`)}
        </ul>
        <div className="g-dash-grid">
          <div className="g-dash-grid__a">
            <section className="g-pcard" aria-labelledby="ag-t">
              <div className="g-pcard__head"><h2 id="ag-t">Agenda {when} ({agendaLive.length})</h2><a className="g-more" href="#agendamentos">Ver agenda <Icon name="arrowRight" size={16} /></a></div>
              <ul className="g-rows">{agendaLive.slice(0, 5).map((b) => bookingRow(b))}{!agendaLive.length && <li className="g-muted">Nenhum agendamento neste dia.</li>}</ul>
            </section>
            {low.length > 0 && <div className="g-low"><Icon name="package" size={34} style={{ strokeWidth: 1.6 }} /><span><b>Estoque baixo</b>{low.length} {low.length === 1 ? 'item precisa' : 'itens precisam'} de reposição.</span><a className="g-btn g-btn--ghost g-btn--sm" href="#estoque">Ver itens</a></div>}
          </div>
          <section className="g-pcard g-dash-grid__b" aria-labelledby="os-t">
            <div className="g-pcard__head"><h2 id="os-t">Ordens de Serviço ({data.orders.length})</h2><a className="g-more" href="#ordens">Ver todas <Icon name="arrowRight" size={16} /></a></div>
            <ul className="g-oslist">{orderList.slice(0, 5).map(orderRow)}</ul>
          </section>
          <div className="g-dash-grid__file">{file}</div>
          <div className="g-dash-grid__charts">{servicesChart}{revenueChart}</div>
        </div>
      </>
    )),
    agendamentos: () => page('Agendamentos', 'O que é marcado no site entra aqui na hora.', btnBook, (
      <>{dayPicker}<section className="g-pcard"><h2>Agenda {when}</h2><ul className="g-rows g-rows--full">{agenda.map((b) => bookingRow(b, true))}{!agenda.length && <li className="g-muted">Nenhum agendamento neste dia.</li>}</ul></section></>
    )),
    ordens: () => page('Ordens de Serviço', `${open.length} abertas, ${monthClosed} concluídas no mês.`, btnOrder, (
      <div className="g-split"><section className="g-pcard"><ul className="g-oslist">{orderList.map(orderRow)}</ul></section>{file}</div>
    )),
    clientes: () => page('Clientes', `${customers.length} clientes cadastrados.`, btnBook, (
      <div className="g-split">
        <section className="g-pcard"><ul className="g-oslist">{customers.map((c) => (
          <li key={c.id}><button type="button" className={'g-os g-os--client' + (c.id === customerId ? ' is-on' : '')} onClick={() => show(c.id)}><span className="g-file__avatar"><Icon name="user" size={18} /></span><span className="g-os__who"><b>{c.name}</b><small>{c.phone}</small></span><span className="g-os__svc">{c.car.name}</span><Icon name="chevronRight" size={18} /></button></li>
        ))}</ul></section>{file}
      </div>
    )),
    veiculos: () => page('Veículos', 'Histórico e quilometragem de cada carro.', null, table(['Veículo', 'Placa', 'Ano', 'KM', 'Cliente', 'Último serviço'], customers.filter((c) => c.car.year).map((c) => {
      const o = ordersOf(c.id)[0];
      return <tr key={c.id}><th scope="row">{c.car.name}</th><td>{c.car.plate ?? '—'}</td><td>{c.car.year}</td><td>{c.car.km?.toLocaleString('pt-BR') ?? '—'}</td><td><button type="button" className="g-link" onClick={() => show(c.id)}>{c.name}</button></td><td>{o ? `${o.service}, ${shortDate(o.date)}` : '—'}</td></tr>;
    }))),
    estoque: () => page('Estoque', `${low.length} itens precisam de reposição.`, btnSale, table(['Peça', 'Código', 'Categoria', 'Preço', 'Situação', 'Quantidade'], [...PRODUCTS].sort((a, b) => Number(low.includes(b)) - Number(low.includes(a))).map((p) => {
      const n = data.stock[p.id] ?? 0;
      return (
        <tr key={p.id}><th scope="row"><span className="g-cell"><img src={IMG + p.imgs[0]} alt="" loading="lazy" />{p.name}</span></th><td>{p.code}</td><td>{categoryLabel(p.category)}</td><td>{brl(p.price)}</td>
          <td><span className={'g-st g-st--' + (n <= p.min ? 'pecas' : 'concluida')}>{n === 0 ? 'Em falta' : n <= p.min ? 'Repor' : 'Em dia'}</span></td>
          <td><span className="g-step"><button type="button" disabled={!n} aria-label={'Diminuir ' + p.name} onClick={() => garage.setStock(p.id, n - 1)}><Icon name="minus" size={16} /></button><b>{n}</b><button type="button" aria-label={'Aumentar ' + p.name} onClick={() => garage.setStock(p.id, n + 1)}><Icon name="plus" size={16} /></button></span></td></tr>
      );
    }))),
    vendas: () => page('Vendas (Balcão)', 'Vendas da loja e orçamentos pedidos pelo site.', btnSale, (
      <ul className="g-sales">
        {data.sales.map((s) => {
          const short = s.lines.filter((x) => (data.stock[x.id] ?? 0) < x.qty);
          return (
            <li key={s.id} className="g-pcard">
              <div className="g-pcard__head"><h2>#{s.code} · {s.name || 'Cliente de balcão'}</h2><span className={'g-st g-st--' + (s.status === 'novo' ? 'andamento' : s.status === 'vendido' ? 'concluida' : 'cancelado')}>{s.status === 'novo' ? 'Orçamento novo' : s.status === 'vendido' ? 'Vendido' : 'Recusado'}</span></div>
              <p className="g-muted">{s.origin === 'site' ? 'Pelo site' : 'No balcão'} · {new Date(s.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}{s.phone && ` · ${s.phone}`}</p>
              <ul>{s.lines.map((x) => <li key={x.id}><span>{x.qty}x {productById(x.id)?.name}</span><span>{brl((productById(x.id)?.price ?? 0) * x.qty)}</span></li>)}</ul>
              <p className="g-sales__total">Total <b>{brl(s.total)}</b></p>
              {s.status === 'novo' && <>{short.length > 0 && <p className="g-error">Falta estoque de {short.map((x) => productById(x.id)?.name).join(', ')}.</p>}<div className="g-actions"><button type="button" className="g-btn g-btn--sm" disabled={short.length > 0} onClick={() => garage.closeSale(s.id, 'vendido')}><Icon name="check" size={16} /> Fechar venda</button><button type="button" className="g-btn g-btn--ghost g-btn--sm" onClick={() => garage.closeSale(s.id, 'recusado')}>Recusar</button></div></>}
            </li>
          );
        })}
      </ul>
    )),
    financeiro: () => {
      const forecast = open.reduce((n, o) => n + o.value, 0);
      return page('Financeiro', 'OS finalizadas e vendas entram no caixa sozinhas.', null, (
        <><ul className="g-kpis g-kpis--3">{kpi('dollar', reais(revenue), 'Faturamento (mês)', `↑ +${growth(revenue, BASE.revenue[last - 1])}%`, true)}{kpi('clipboard', reais(forecast), 'A receber de OS abertas')}{kpi('layers', reais(revenue / (monthClosed + sold.length)), 'Valor médio por atendimento')}</ul>
          {revenueChart}
          {table(['Entrada', 'Origem', 'Situação', 'Valor'], <>
            {sold.map((s) => <tr key={s.id}><th scope="row">Venda #{s.code}</th><td>{s.name || 'Balcão'}</td><td><span className="g-st g-st--concluida">Recebido</span></td><td>{brl(s.total)}</td></tr>)}
            {orderList.filter((o) => o.date >= toISO(new Date(Date.now() - 30 * 864e5))).map((o) => <tr key={o.id}><th scope="row">OS #{o.id} · {o.service}</th><td>{byId(o.customerId).name}</td><td><span className={'g-st g-st--' + (o.status === 'concluida' ? 'concluida' : 'pendente')}>{o.status === 'concluida' ? 'Recebido' : 'A receber'}</span></td><td>{brl(o.value)}</td></tr>)}
          </>)}</>
      ));
    },
    relatorios: () => page('Relatórios', 'Desempenho da oficina no mês.', null, (
      <><div className="g-dash-grid__charts">{servicesChart}{revenueChart}</div>
        {table(['Mecânico', 'OS abertas', 'OS concluídas', 'Agendamentos nos próximos 7 dias'], cfg.staff.map((s) => <tr key={s.id}><th scope="row">{s.name}</th><td>{open.filter((o) => o.staffId === s.id).length}</td><td>{data.orders.filter((o) => o.staffId === s.id && o.status === 'concluida').length}</td><td>{bookings.list.filter((b) => b.staffId === s.id && live(b) && days.includes(b.date)).length}</td></tr>))}</>
    )),
    configuracoes: () => page('Configurações', 'Serviços, horários e dados da oficina.', null, (
      <>{table(['Serviço no site', 'Duração', 'A partir de'], cfg.services.map((s) => <tr key={s.id}><th scope="row">{s.name}</th><td>{s.minutes} min</td><td>{brl(s.price)}</td></tr>))}
        <section className="g-pcard g-config"><h2>Horário de atendimento</h2><p>{demo.hours.map((h) => `${h.days}: ${h.time}`).join(' · ')}</p><p className="g-muted">Os horários livres do site seguem esta configuração.</p></section>
        <section className="g-pcard g-config"><h2>Dados da demonstração</h2><p>Agendamentos, ordens e estoque ficam só neste navegador.</p><button type="button" className="g-btn g-btn--ghost g-btn--sm" onClick={reset}><Icon name="history" size={18} /> Reiniciar demonstração</button></section></>
    )),
  };

  return (
    <div className="g-panel g-dark">
      <aside className={'g-side' + (menu ? ' is-open' : '')}>
        <div className="g-side__top"><Logo sub="Gestão da oficina" href="#dashboard" /><button type="button" className="g-menu" aria-expanded={menu} aria-controls="g-side-nav" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'x' : 'menu'} size={24} /></button></div>
        <nav id="g-side-nav" aria-label="Painel">{MENU.map((m) => <a key={m.id} href={'#' + m.id} aria-current={view === m.id ? 'page' : undefined} onClick={() => setMenu(false)}><Icon name={m.icon} size={22} /> {m.label}{m.id === 'vendas' && quotes.length > 0 && <b>{quotes.length}</b>}</a>)}</nav>
        <div className="g-side__user"><img src={IMG + 'carlos.jpg'} alt="" width={46} height={46} /><span><b>Carlos Almeida</b><small>Gerente</small></span></div>
      </aside>
      <div className="g-pmain">
        <header className="g-pbar">
          <div className="g-psearch">
            <Icon name="search" size={20} />
            <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar cliente, veículo, OS ou peça..." aria-label="Buscar cliente, veículo, OS ou peça" />
            <kbd>⌘ K</kbd>
            {q && <ul>{hits.map((h) => <li key={h.key}><button type="button" onClick={h.go}><Icon name={h.icon} size={18} /><span><b>{h.title}</b><small>{h.text}</small></span></button></li>)}{!hits.length && <li className="g-muted">Nada encontrado para “{query}”.</li>}</ul>}
          </div>
          <div className="g-bell">
            <button type="button" className="g-round" aria-expanded={bell} aria-label={`Avisos: ${notices.length}`} onClick={() => setBell(!bell)}><Icon name="bell" size={24} />{notices.length > 0 && <i />}</button>
            {bell && <ul>{notices.map((n) => <li key={n.key}><a href={n.href} onClick={() => { n.act(); setBell(false); }}><Icon name={n.icon} size={18} /> {n.text}</a></li>)}{!notices.length && <li className="g-muted">Nenhum aviso novo.</li>}</ul>}
          </div>
          <a className="g-pbar__site" href={siteHref}><Icon name="globe" size={20} /> Ver o site</a>
        </header>
        <main className={'g-pbody g-pbody--' + view}>{views[view]()}</main>
      </div>
      {draft && <OrderDialog draft={draft} customers={customers} cfg={cfg} onSave={saveDraft} onClose={() => setDraft(null)} />}
      {scheduling !== null && <ScheduleDialog cfg={cfg} bookings={bookings} customers={customers} initial={scheduling} date={date} onDone={(d) => { setDate(d); setScheduling(null); }} onClose={() => setScheduling(null)} />}
      {selling && <SaleDialog garage={garage} onClose={() => setSelling(false)} />}
    </div>
  );
}
