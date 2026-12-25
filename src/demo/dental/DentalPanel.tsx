import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { Demo } from '../demos';
import { STATUS, brl, dayLabel, longDate, openDays, slotsFor, staffFor, toISO, type Booking, type Status, type useBookings } from '../booking/store';
import { SERVICE_ICON, bookingDays, formatPhone } from './DentalBooking';
import { Avatar, Logo } from './DentalDemo';
import { Modal } from './Modal';
import { PatientCard } from './PatientCard';
import { EMPTY_PLAN, PAYMENTS, ago, shortDate, useClinic, type Patient } from './patients';

type Store = ReturnType<typeof useBookings>;
type View = 'dashboard' | 'agenda' | 'pacientes' | 'tratamentos' | 'financeiro' | 'relatorios' | 'comunicacao' | 'estoque' | 'equipe' | 'configuracoes';
const MENU: { id: View; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'clipboard' },
  { id: 'agenda', label: 'Agenda', icon: 'calendarDays' },
  { id: 'pacientes', label: 'Pacientes', icon: 'users' },
  { id: 'tratamentos', label: 'Tratamentos', icon: 'tooth' },
  { id: 'financeiro', label: 'Financeiro', icon: 'dollar' },
  { id: 'relatorios', label: 'Relatórios', icon: 'chart' },
  { id: 'comunicacao', label: 'Comunicação', icon: 'message' },
  { id: 'estoque', label: 'Estoque', icon: 'package' },
  { id: 'equipe', label: 'Equipe', icon: 'award' },
  { id: 'configuracoes', label: 'Configurações', icon: 'settings' },
];
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Marcar (ou remarcar, com `booking`) uma consulta para um paciente. */
export type Scheduling = { patient: Patient; booking?: Booking };

/** Sistema da clínica: agenda, pacientes e gestão. O que é marcado no site aparece aqui. */
export function DentalPanel({ demo, store, siteHref }: { demo: Demo; store: Store; siteHref: string }) {
  const cfg = demo.booking!;
  const team = demo.dental!.team;
  const clinic = useClinic();
  const { data, patch } = clinic;
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const [adding, setAdding] = useState(false);
  const [scheduling, setScheduling] = useState<Scheduling | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const days = useMemo(() => openDays(cfg, 7), [cfg]);
  const today = toISO(new Date());
  // Fora do expediente, abre no próximo dia que tem consulta.
  const [date, setDate] = useState(() => days.find((d) => store.list.some((b) => b.date === d && b.status !== 'cancelado')) ?? days[0]);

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

  // Quem marcou pelo site e ainda não tem ficha entra como paciente novo.
  const patients = useMemo(() => {
    const known = new Set(data.patients.map((p) => plain(p.name)));
    const fresh: Patient[] = [];
    for (const b of store.list) {
      if (!b.mine || known.has(plain(b.client))) continue;
      known.add(plain(b.client));
      fresh.push({ id: 'site-' + b.id, name: b.client, phone: b.phone ?? '', status: 'Novo', plan: EMPTY_PLAN, alerts: 'Ficha ainda não preenchida.', teeth: [], visits: [], exams: [], docs: [], notes: 'Consulta marcada pelo site.' });
    }
    return [...fresh, ...data.patients];
  }, [data.patients, store.list]);
  const patient = patients.find((p) => p.id === selected) ?? patients.find((p) => p.name === 'João Martins') ?? patients[0];

  const service = (id: string) => cfg.services.find((s) => s.id === id)!;
  const dayList = (d: string) => store.list.filter((b) => b.date === d).sort((a, b) => a.time.localeCompare(b.time));
  const agenda = dayList(date);
  const live = agenda.filter((b) => b.status !== 'cancelado');
  const pending = store.list.filter((b) => b.status === 'pendente' && b.date >= today);
  const online = store.list.filter((b) => b.mine && b.status !== 'cancelado' && b.date >= today);
  const unread = data.messages.filter((m) => !m.read).length;
  const running = patients.filter((p) => p.plan.steps.length > 0 && p.plan.done < p.plan.steps.length);
  // Consultas concluídas pelo visitante entram no caixa.
  const finished = store.list.filter((b) => b.status === 'concluido');
  const income = PAYMENTS.reduce((n, p) => n + p.value, 0) + finished.reduce((n, b) => n + service(b.serviceId).price, 0);
  const forecast = store.list.filter((b) => b.date >= today && ['pendente', 'confirmado', 'atendimento'].includes(b.status)).reduce((n, b) => n + service(b.serviceId).price, 0);
  const label = dayLabel(date);
  const when = label.week === 'Hoje' ? 'de hoje' : label.week === 'Amanhã' ? 'de amanhã' : `de ${label.week}, ${label.dm}`;

  const openPatient = (p?: Patient) => {
    if (!p) return;
    setSelected(p.id);
    setQuery('');
    if (view !== 'dashboard' && view !== 'pacientes') window.location.hash = 'pacientes';
    // Em telas estreitas a ficha fica abaixo da lista.
    if (window.innerWidth <= 1140) setTimeout(() => document.getElementById('ficha')?.scrollIntoView({ block: 'start' }), 60);
  };
  const byName = (name: string) => patients.find((p) => plain(p.name) === plain(name));
  const set = (b: Booking, status: Status) => store.update(b.id, { status });

  const results = query.trim() ? patients.filter((p) => plain(p.name + ' ' + p.plan.name).includes(plain(query.trim()))).slice(0, 6) : [];
  const card = <PatientCard key={patient.id} patient={patient} cfg={cfg} bookings={store.list} save={clinic.savePatient} onSchedule={(booking) => setScheduling({ patient, booking })} onCancel={(b) => set(b, 'cancelado')} />;
  const list = <PatientList patients={patients} current={patient.id} onPick={openPatient} onAdd={() => setAdding(true)} />;

  const dayPicker = (
    <div className="ddays" role="radiogroup" aria-label="Dia">
      {days.map((d) => {
        const l = dayLabel(d);
        const n = dayList(d).filter((b) => b.status !== 'cancelado').length;
        return (
          <label key={d} className="dday">
            <input type="radio" name="opanel-day" checked={date === d} onChange={() => setDate(d)} />
            <span><small>{l.week}</small>{l.dm}<em>{n} {n === 1 ? 'consulta' : 'consultas'}</em></span>
          </label>
        );
      })}
    </div>
  );

  return (
    <div className="opanel">
      <aside className={'oside' + (menu ? ' is-open' : '')}>
        <div className="oside__in">
          <div className="oside__top">
            <Logo brand={demo.dental!.brand} href="#dashboard" />
            <button type="button" className="oside__menu" aria-expanded={menu} aria-controls="oside-nav" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'x' : 'menu'} size={24} /></button>
          </div>
          <nav id="oside-nav" aria-label="Painel">
            {MENU.map((m) => (
              <a key={m.id} href={'#' + m.id} aria-current={view === m.id ? 'page' : undefined} onClick={() => setMenu(false)}>
                <Icon name={m.icon} size={20} /> {m.label}
                {m.id === 'comunicacao' && unread > 0 && <em aria-label={unread + ' não lidas'}>{unread}</em>}
              </a>
            ))}
          </nav>
          <p className="oside__me"><Avatar name="Ana Ribeiro" photo={cfg.staff[0].photo} size={44} /> <span><b>{cfg.staff[0].name}</b><small>Cirurgiã-dentista</small></span></p>
        </div>
      </aside>

      <div className="omain">
        <div className="obar">
          <div className="osearch">
            <Icon name="search" size={18} />
            <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') openPatient(results[0]); }} placeholder="Buscar paciente ou tratamento" aria-label="Buscar paciente ou tratamento" />
            <kbd aria-hidden="true">⌘ K</kbd>
            {query.trim() && (
              <ul className="opop">
                {results.map((p) => <li key={p.id}><button type="button" onClick={() => openPatient(p)}><Avatar name={p.name} photo={p.photo} size={32} /> <span><b>{p.name}</b><small>{p.plan.name}</small></span></button></li>)}
                {!results.length && <li className="ohint">Nenhum paciente encontrado.</li>}
              </ul>
            )}
          </div>
          <div className="obar__right">
            <a className="oicon" href="#comunicacao" aria-label={`Mensagens, ${unread} não lidas`}><Icon name="whatsapp" size={22} /></a>
            <div className="obell">
              <button type="button" className="oicon" aria-expanded={bell} onClick={() => setBell(!bell)} aria-label={`Avisos, ${pending.length + online.length}`}>
                <Icon name="bell" size={22} />{pending.length + online.length > 0 && <i />}
              </button>
              {bell && (
                <ul className="opop opop--right">
                  {online.map((b) => <li key={b.id}><button type="button" onClick={() => { setBell(false); openPatient(byName(b.client)); }}><Icon name="globe" size={18} /> <span><b>{b.client} marcou pelo site</b><small>{service(b.serviceId).name}, {dayLabel(b.date).dm} às {b.time}</small></span></button></li>)}
                  {pending.map((b) => <li key={b.id}><button type="button" onClick={() => { setBell(false); setDate(b.date); window.location.hash = 'agenda'; }}><Icon name="clock" size={18} /> <span><b>{b.client} falta confirmar</b><small>{service(b.serviceId).name}, {dayLabel(b.date).dm} às {b.time}</small></span></button></li>)}
                  {!pending.length && !online.length && <li className="ohint">Nenhum aviso agora.</li>}
                </ul>
              )}
            </div>
            <a className="obtn obtn--line obtn--xs" href={siteHref + '#agendar'}>Marcar pelo site</a>
          </div>
        </div>

        <main className="oview">
          {view === 'dashboard' ? (
            <>
              <div className="oview__head">
                <div><h1>Olá, Dra. Ana!</h1><p>Aqui está o resumo da sua clínica.</p></div>
                <label className="odate"><Icon name="calendarDays" size={18} /><span className="sr-only">Dia da agenda</span>
                  <select value={date} onChange={(e) => setDate(e.target.value)}>
                    {days.map((d) => <option key={d} value={d}>{dayLabel(d).week}, {dayLabel(d).dm}</option>)}
                  </select>
                  <Icon name="chevronDown" size={16} />
                </label>
              </div>
              <ul className="okpis">
                <Kpi icon="users" value={String(patients.length)} label="Pacientes ativos" />
                <Kpi icon="calendarDays" value={String(live.length)} label={'Consultas ' + when} tag={`${live.filter((b) => b.status !== 'pendente').length} confirmadas`} />
                <Kpi icon="tooth" value={String(running.length)} label="Tratamentos em andamento" />
                <Kpi icon="dollar" value={brl(income)} label="Recebido em 30 dias" />
              </ul>
              <div className="odash">
                <section className="obox" aria-labelledby="hoje-t">
                  <div className="obox__head"><h2 id="hoje-t">Agenda {when} <small>({live.length})</small></h2><a href="#agenda">Ver agenda <Icon name="arrowRight" size={14} /></a></div>
                  {live.length ? (
                    <ul className="oagenda">
                      {live.map((b) => (
                        <li key={b.id} className={'is-' + b.status}>
                          <button type="button" onClick={() => openPatient(byName(b.client))}>
                            <strong>{b.time}</strong><span><b>{b.client}</b><small>{service(b.serviceId).name}</small></span><Badge status={b.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="dempty">Nenhuma consulta neste dia.</p>}
                </section>
                {list}
                {card}
              </div>
            </>
          ) : view === 'pacientes' ? (
            <>
              <Head title="Pacientes" text="Ficha completa, plano de tratamento e próximas consultas." />
              <div className="odash odash--two">{list}{card}</div>
            </>
          ) : view === 'agenda' ? (
            <>
              <Head title="Agenda" text="Confirme, inicie e conclua as consultas do dia." />
              {dayPicker}
              <section className="obox" aria-label={'Consultas de ' + longDate(date)}>
                <h2 className="ocap">{longDate(date)}</h2>
                {agenda.length ? (
                  <ul className="orows">
                    {agenda.map((b) => (
                      <li key={b.id} className={'is-' + b.status}>
                        <strong className="onum">{b.time}</strong>
                        <span className="orows__main"><b>{b.client}{b.mine && <span className="dtag">Pelo site</span>}</b><small>{service(b.serviceId).name} · {cfg.staff.find((s) => s.id === b.staffId)?.name}</small></span>
                        <Badge status={b.status} />
                        <span className="orows__act">
                          {b.status === 'pendente' && <button type="button" className="dlink" onClick={() => set(b, 'confirmado')}>Confirmar</button>}
                          {b.status === 'confirmado' && <button type="button" className="dlink" onClick={() => set(b, 'atendimento')}>Iniciar</button>}
                          {b.status === 'atendimento' && <button type="button" className="dlink" onClick={() => set(b, 'concluido')}>Concluir</button>}
                          {(b.status === 'pendente' || b.status === 'confirmado') && <button type="button" className="dlink dlink--danger" onClick={() => set(b, 'cancelado')}>Cancelar</button>}
                          {(b.status === 'concluido' || b.status === 'cancelado') && <button type="button" className="dlink" onClick={() => set(b, 'confirmado')}>Desfazer</button>}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="dempty">Nenhuma consulta neste dia.</p>}
              </section>
            </>
          ) : view === 'tratamentos' ? (
            <>
              <Head title="Tratamentos" text="Em que etapa está cada paciente." />
              <section className="obox"><ul className="orows">
                {patients.filter((p) => p.plan.steps.length).map((p) => (
                  <li key={p.id}>
                    <Avatar name={p.name} photo={p.photo} size={40} />
                    <span className="orows__main"><b>{p.name}</b><small>{p.plan.name}</small></span>
                    <span className="orows__prog"><small>{p.plan.done === p.plan.steps.length ? 'Concluído' : 'Próxima: ' + p.plan.steps[p.plan.done]}</small><Progress value={p.plan.done} max={p.plan.steps.length} /></span>
                    <button type="button" className="dlink" onClick={() => openPatient(p)} aria-label={'Abrir ficha de ' + p.name}>Abrir ficha</button>
                  </li>
                ))}
              </ul></section>
            </>
          ) : view === 'financeiro' ? (
            <>
              <Head title="Financeiro" text="Consultas concluídas na agenda entram aqui." />
              <ul className="okpis okpis--three">
                <Kpi icon="dollar" value={brl(income)} label="Recebido em 30 dias" />
                <Kpi icon="calendarDays" value={brl(forecast)} label="Previsto nas consultas marcadas" />
                <Kpi icon="chart" value={brl(income / (PAYMENTS.length + finished.length))} label="Valor médio por recebimento" />
              </ul>
              <section className="obox"><h2>Recebimentos</h2><ul className="orows">
                {[...finished.map((b) => ({ name: b.client, what: service(b.serviceId).name, value: service(b.serviceId).price, date: b.date, how: 'Na clínica' })),
                  ...PAYMENTS.map((p) => ({ ...p, date: ago(p.days) }))].map((p, i) => (
                  <li key={i}><span className="onum">{shortDate(p.date)}</span><span className="orows__main"><b>{p.name}</b><small>{p.what}</small></span><span className="ohint">{p.how}</span><strong className="onum">{brl(p.value)}</strong></li>
                ))}
              </ul></section>
            </>
          ) : view === 'relatorios' ? (
            <>
              <Head title="Relatórios" text="Consultas marcadas nos próximos 7 dias de atendimento." />
              <div className="ohalf">
                <Bars title="Por tratamento" rows={cfg.services.map((s) => [s.name, store.list.filter((b) => days.includes(b.date) && b.serviceId === s.id && b.status !== 'cancelado').length])} />
                <Bars title="Por dia" rows={days.map((d) => [`${dayLabel(d).week}, ${dayLabel(d).dm}`, dayList(d).filter((b) => b.status !== 'cancelado').length])} />
              </div>
            </>
          ) : view === 'comunicacao' ? (
            <>
              <Head title="Comunicação" text="Mensagens de exemplo. Nada é enviado de verdade." />
              <div className="omsgs">
                {data.messages.map((m) => (
                  <Message key={m.id} m={m} photo={byName(m.name)?.photo} onReply={(reply) => patch({ messages: data.messages.map((x) => (x.id === m.id ? { ...x, reply, read: true } : x)) })} />
                ))}
              </div>
            </>
          ) : view === 'estoque' ? (
            <>
              <Head title="Estoque" text="O sistema avisa quando um material chega ao mínimo." />
              <section className="obox"><ul className="orows">
                {data.stock.map((s) => {
                  const change = (n: number) => patch({ stock: data.stock.map((x) => (x.id === s.id ? { ...x, qty: Math.max(0, x.qty + n) } : x)) });
                  return (
                    <li key={s.id}>
                      <span className="orows__main"><b>{s.name}</b><small>Mínimo: {s.min} {s.unit}</small></span>
                      {s.qty <= s.min ? <span className="obadge obadge--pendente">Repor</span> : <span className="obadge obadge--confirmado">Em dia</span>}
                      <span className="oqty">
                        <button type="button" className="oicon" onClick={() => change(-1)} disabled={!s.qty} aria-label={'Tirar 1 de ' + s.name}><Icon name="minus" size={16} /></button>
                        <strong className="onum" aria-live="polite">{s.qty}</strong>
                        <button type="button" className="oicon" onClick={() => change(1)} aria-label={'Somar 1 em ' + s.name}><Icon name="plus" size={16} /></button>
                      </span>
                    </li>
                  );
                })}
              </ul></section>
            </>
          ) : view === 'equipe' ? (
            <>
              <Head title="Equipe" text={`Consultas ${when} por profissional.`} />
              <div className="othree">
                {cfg.staff.map((s) => {
                  const mine = live.filter((b) => b.staffId === s.id);
                  return (
                    <section key={s.id} className="obox">
                      <p className="owho"><Avatar name={s.name} photo={s.photo} size={56} /> <span><b>{s.name}</b><small>{s.role}<br />{team[s.id].cro}</small></span></p>
                      {mine.length ? <ul className="omini">{mine.map((b) => <li key={b.id}><strong className="onum">{b.time}</strong> {b.client}</li>)}</ul> : <p className="ohint">Sem consultas neste dia.</p>}
                    </section>
                  );
                })}
              </div>
            </>
          ) : (
            <Settings demo={demo} reminders={data.reminders} onReminders={(reminders) => patch({ reminders })} onReset={() => { store.reset(); clinic.reset(); setSelected(''); }} />
          )}
          <p className="opanel__note">Demonstração com dados fictícios, salvos só no seu navegador. No sistema real, o acesso tem login e senha.</p>
        </main>
      </div>

      {adding && <NewPatient exists={(n) => !!byName(n)} onClose={() => setAdding(false)} onSave={(p) => { clinic.savePatient(p); setAdding(false); openPatient(p); }} />}
      {scheduling && <Schedule cfg={cfg} store={store} target={scheduling} onClose={() => setScheduling(null)} />}
    </div>
  );
}

const Head = ({ title, text }: { title: string; text: string }) => <div className="oview__head"><div><h1>{title}</h1><p>{text}</p></div></div>;

function Kpi({ icon, value, label, tag }: { icon: IconName; value: string; label: string; tag?: string }) {
  return <li className="obox okpi"><Icon name={icon} size={36} style={{ strokeWidth: 1.6 }} /><p><strong>{value}</strong><span>{label}</span></p>{tag && <em>{tag}</em>}</li>;
}

export const Badge = ({ status }: { status: Status }) => <span className={'obadge obadge--' + status}>{STATUS[status]}</span>;

export function Progress({ value, max }: { value: number; max: number }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return <span className="oprog"><span role="progressbar" aria-label="Andamento do tratamento" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></span><small className="onum">{pct}%</small></span>;
}

function PatientList({ patients, current, onPick, onAdd }: { patients: Patient[]; current: string; onPick: (p: Patient) => void; onAdd: () => void }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const shown = patients.filter((p) => plain(p.name).includes(plain(q.trim())) && (!status || p.status === status));
  return (
    <section className="obox" aria-labelledby="pac-t">
      <div className="obox__head"><h2 id="pac-t">Pacientes <small>({patients.length})</small></h2><button type="button" className="obtn obtn--xs obtn--square" onClick={onAdd}><Icon name="plus" size={16} /> Novo paciente</button></div>
      <div className="ofilter">
        <input className="oinput" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar paciente" aria-label="Buscar na lista de pacientes" />
        <select className="oinput" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por situação">
          <option value="">Todos</option>
          {['Em tratamento', 'Avaliação', 'Retorno', 'Novo'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <ul className="opatients">
        {shown.map((p) => (
          <li key={p.id}>
            <button type="button" aria-current={p.id === current ? 'true' : undefined} onClick={() => onPick(p)}>
              <Avatar name={p.name} photo={p.photo} size={44} />
              <span><b>{p.name}</b><small>{p.age ? p.age + ' anos · ' : ''}{p.status}</small></span>
              <Icon name="chevronRight" size={18} />
            </button>
          </li>
        ))}
        {!shown.length && <li className="ohint">Nenhum paciente com esse filtro.</li>}
      </ul>
    </section>
  );
}

/** Barras horizontais de uma só cor, com o valor escrito ao lado. */
function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="obox">
      <h2>{title}</h2>
      <ul className="obars">
        {rows.map(([label, n]) => <li key={label}><span>{label}</span><span className="obars__track"><i style={{ width: (n / max) * 100 + '%' }} /></span><strong className="onum">{n}</strong></li>)}
      </ul>
    </section>
  );
}

function Message({ m, photo, onReply }: { m: { name: string; text: string; read: boolean; reply?: string }; photo?: string; onReply: (t: string) => void }) {
  const [text, setText] = useState('');
  return (
    <article className="obox omsg">
      <Avatar name={m.name} photo={photo} size={44} />
      <div>
        <p><b>{m.name}</b> {!m.read && <span className="obadge obadge--pendente">Nova</span>}</p>
        <p>{m.text}</p>
        {m.reply ? <p className="omsg__reply"><b>Clínica:</b> {m.reply}</p> : (
          <form className="ofilter" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onReply(text.trim()); }}>
            <input className="oinput" value={text} onChange={(e) => setText(e.target.value)} maxLength={160} placeholder="Escreva a resposta" aria-label={'Responder ' + m.name} />
            <button type="submit" className="obtn obtn--xs obtn--square" disabled={!text.trim()}>Responder</button>
          </form>
        )}
      </div>
    </article>
  );
}

function Settings({ demo, reminders, onReminders, onReset }: { demo: Demo; reminders: { vespera: boolean; confirmacao: boolean; retorno: boolean }; onReminders: (r: { vespera: boolean; confirmacao: boolean; retorno: boolean }) => void; onReset: () => void }) {
  const [asking, setAsking] = useState(false);
  const opts = [
    ['confirmacao', 'Confirmação assim que a consulta é marcada'], ['vespera', 'Lembrete um dia antes da consulta'], ['retorno', 'Aviso de retorno a cada 6 meses'],
  ] as const;
  return (
    <>
      <Head title="Configurações" text="Lembretes, horários e tratamentos da clínica." />
      <div className="ohalf">
        <section className="obox"><h2>Mensagens automáticas</h2>
          {opts.map(([id, label]) => <label key={id} className="oswitch"><span>{label}</span><input type="checkbox" role="switch" checked={reminders[id]} onChange={(e) => onReminders({ ...reminders, [id]: e.target.checked })} /></label>)}
        </section>
        <section className="obox"><h2>Horário de atendimento</h2><ul className="orows">{demo.hours.map((h) => <li key={h.days}><span className="orows__main">{h.days}</span><strong>{h.time}</strong></li>)}</ul></section>
        <section className="obox"><h2>Tratamentos na agenda</h2><ul className="orows">{demo.booking!.services.map((s) => <li key={s.id}><Icon name={SERVICE_ICON[s.id]} size={20} /><span className="orows__main">{s.name}</span><span className="ohint">{s.minutes} min</span><strong className="onum">{brl(s.price)}</strong></li>)}</ul></section>
        <section className="obox"><h2>Demonstração</h2><p className="ohint">Apaga o que você marcou e editou e volta aos dados de exemplo.</p>
          {asking ? <p className="orows__act"><button type="button" className="dlink dlink--danger" onClick={() => { onReset(); setAsking(false); }}>Sim, reiniciar</button><button type="button" className="dlink" onClick={() => setAsking(false)}>Não</button></p>
            : <button type="button" className="obtn obtn--line obtn--xs" onClick={() => setAsking(true)}>Reiniciar demonstração</button>}
        </section>
      </div>
    </>
  );
}

function NewPatient({ exists, onClose, onSave }: { exists: (n: string) => boolean; onClose: () => void; onSave: (p: Patient) => void }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  return (
    <Modal title="Novo paciente" onClose={onClose}>
      <form className="oform" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (name.trim().length < 2) return setError('Digite o nome do paciente (pode ser fictício).');
        if (exists(name)) return setError('Já existe um paciente com esse nome.');
        onSave({ id: 'p-' + Date.now().toString(36), name: name.trim(), age: Number(age) || undefined, phone, status: 'Novo', plan: EMPTY_PLAN, alerts: 'Ficha ainda não preenchida.', teeth: [], visits: [], exams: [], docs: [], notes: '' });
      }}>
        <label htmlFor="np-n">Nome completo</label>
        <input id="np-n" className="oinput" value={name} maxLength={40} autoComplete="off" onChange={(e) => { setName(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby={error ? 'np-e' : undefined} />
        {error && <p id="np-e" className="oerror" role="alert">{error}</p>}
        <label htmlFor="np-a">Idade (opcional)</label>
        <input id="np-a" className="oinput" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))} />
        <label htmlFor="np-f">WhatsApp (opcional)</label>
        <input id="np-f" className="oinput" type="tel" value={phone} autoComplete="off" placeholder="(31) 99999-9999" onChange={(e) => setPhone(formatPhone(e.target.value))} />
        <p className="ohint">Use dados fictícios: isto é uma demonstração.</p>
        <button type="submit" className="obtn">Salvar paciente</button>
      </form>
    </Modal>
  );
}

function Schedule({ cfg, store, target, onClose }: { cfg: Demo['booking'] & object; store: Store; target: Scheduling; onClose: () => void }) {
  const { patient, booking } = target;
  const days = useMemo(() => bookingDays(cfg), [cfg]);
  const [serviceId, setServiceId] = useState(booking?.serviceId ?? cfg.services[0].id);
  const [staffId, setStaffId] = useState(booking?.staffId ?? staffFor(cfg, serviceId)[0].id);
  const [date, setDate] = useState(booking && days.includes(booking.date) ? booking.date : days[0]);
  const [time, setTime] = useState('');
  const slots = slotsFor(cfg, store.list, date, serviceId, staffId, booking?.id).filter((s) => s.free);
  return (
    <Modal title={(booking ? 'Remarcar consulta de ' : 'Nova consulta para ') + patient.name} onClose={onClose}>
      <form className="oform" onSubmit={(e) => {
        e.preventDefault();
        if (!time) return;
        const data = { serviceId, staffId, date, time };
        if (booking) store.update(booking.id, { ...data, status: 'confirmado' });
        else store.add({ ...data, client: patient.name, mine: false });
        onClose();
      }}>
        <label htmlFor="sc-s">Tratamento</label>
        <select id="sc-s" className="oinput" value={serviceId} onChange={(e) => {
          const list = staffFor(cfg, e.target.value);
          setServiceId(e.target.value);
          if (!list.some((s) => s.id === staffId)) setStaffId(list[0].id);
          setTime('');
        }}>{cfg.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <label htmlFor="sc-p">Profissional</label>
        <select id="sc-p" className="oinput" value={staffId} onChange={(e) => { setStaffId(e.target.value); setTime(''); }}>{staffFor(cfg, serviceId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <label htmlFor="sc-d">Dia</label>
        <select id="sc-d" className="oinput" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }}>{days.map((d) => <option key={d} value={d}>{longDate(d)}</option>)}</select>
        <label htmlFor="sc-h">Horário</label>
        <select id="sc-h" className="oinput" value={time} onChange={(e) => setTime(e.target.value)}>
          <option value="">{slots.length ? 'Escolha um horário' : 'Sem horários livres neste dia'}</option>
          {slots.map((s) => <option key={s.time}>{s.time}</option>)}
        </select>
        <button type="submit" className="obtn" disabled={!time}>{booking ? 'Remarcar' : 'Marcar consulta'}</button>
      </form>
    </Modal>
  );
}
