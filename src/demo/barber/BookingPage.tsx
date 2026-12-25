import { useMemo, useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { Calendar } from '../booking/Calendar';
import { STATUS, brl, fromISO, longDate, openDays, slotsFor, toISO, type Booking, type Slot, type useBookings } from '../booking/store';

type Store = ReturnType<typeof useBookings>;
/** Escolhas feitas antes de abrir a tela (card de serviço ou agendamento rápido). */
export type Preset = { serviceId?: string; staffId?: string; date?: string };
type Props = { cfg: BookingConfig; store: Store; icons: IconName[]; preset: Preset; panelHref: string };

const ANY = '';
const NOTES_MAX = 200;
const PERIODS = [
  { id: 'manha', label: 'Manhã', icon: 'sun' as const, test: (t: string) => t < '12:00' },
  { id: 'tarde', label: 'Tarde', icon: 'sunset' as const, test: (t: string) => t >= '12:00' && t < '18:00' },
  { id: 'noite', label: 'Noite', icon: 'moon' as const, test: (t: string) => t >= '18:00' },
];
/** Primeiro período do dia que ainda tem horário livre. */
const firstPeriod = (slots: Slot[]) => PERIODS.find((p) => slots.some((s) => s.free && p.test(s.time)))?.id ?? 'manha';
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 11);
const formatPhone = (v: string) => {
  const d = digits(v);
  if (d.length < 3) return d;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? '-' + d.slice(cut) : ''}`;
};
const dateText = (iso: string) => fromISO(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

type Field = 'time' | 'client' | 'phone';
const FIELD_ID: Record<Field, string> = { time: 'passo-horario', client: 'ag-nome', phone: 'ag-fone' };

/** Tela de agendamento: serviço → profissional → data e horário → dados → confirmação. */
export function BookingPage({ cfg, store, icons, preset, panelHref }: Props) {
  // Agenda aberta para os próximos 30 dias.
  const days = useMemo(() => {
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);
    return openDays(cfg, 30).filter((d) => d <= toISO(limit));
  }, [cfg]);
  const [serviceId, setServiceId] = useState(preset.serviceId ?? cfg.services[0].id);
  const [staffId, setStaffId] = useState(preset.staffId ?? (preset.date ? ANY : cfg.staff[0].id));
  const [date, setDate] = useState(preset.date ?? days[0]);
  const [time, setTime] = useState('');
  const [period, setPeriod] = useState('');
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [touched, setTouched] = useState(preset.date ? 2 : preset.serviceId ? 1 : 0); // último passo escolhido
  const [done, setDone] = useState<Booking | null>(null);
  const [editing, setEditing] = useState<Booking | null>(null); // remarcação

  const service = cfg.services.find((s) => s.id === serviceId)!;
  const slots = slotsFor(cfg, store.list, date, serviceId, staffId, editing?.id);
  const chosen = slots.find((s) => s.time === time && s.free);
  const activePeriod = period || firstPeriod(slots);
  const shown = slots.filter((s) => PERIODS.find((p) => p.id === activePeriod)!.test(s.time));
  const staffName = (id?: string) => cfg.staff.find((s) => s.id === id)?.name ?? 'Sem preferência';
  const serviceName = (id: string) => cfg.services.find((s) => s.id === id)?.name ?? '';
  const staffTitle = cfg.staffLabel[0].toUpperCase() + cfg.staffLabel.slice(1);

  const dataOk = client.trim().length >= 2 && digits(phone).length >= 10;
  const step = done ? 6 : chosen ? (dataOk ? 5 : 4) : Math.min(touched, 2) + 1;

  const pick = (n: number, fn: () => void) => {
    fn();
    setTouched((t) => Math.max(t, n));
    setTime('');
    setPeriod('');
    setError(null);
  };

  function fail(field: Field, text: string) {
    setError({ field, text });
    const el = document.getElementById(FIELD_ID[field]);
    el?.scrollIntoView({ block: 'center' });
    if (field !== 'time') el?.focus({ preventScroll: true });
  }

  function confirm() {
    if (!chosen) return fail('time', 'Escolha um horário disponível.');
    if (client.trim().length < 2) return fail('client', 'Digite um nome (pode ser fictício).');
    if (digits(phone).length < 10) return fail('phone', 'Digite um WhatsApp com DDD (pode ser fictício).');
    const data = { serviceId, staffId: chosen.staffId!, date, time, client: client.trim(), phone, notes: notes.trim(), mine: true };
    if (editing) {
      store.update(editing.id, { ...data, status: 'confirmado' });
      setDone({ ...editing, ...data, status: 'confirmado' });
    } else {
      setDone(store.add(data));
    }
    setEditing(null);
    setTime('');
    setError(null);
    window.scrollTo(0, 0);
  }

  function startReschedule(b: Booking) {
    setEditing(b);
    setDone(null);
    setServiceId(b.serviceId);
    setStaffId(b.staffId);
    setDate(days.includes(b.date) ? b.date : days[0]);
    setPeriod('');
    setClient(b.client);
    setPhone(b.phone ?? '');
    setNotes(b.notes ?? '');
    setTime('');
    setTouched(2);
    window.scrollTo(0, 0);
  }

  const mine = store.list
    .filter((b) => b.mine)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const errorFor = (f: Field) => error?.field === f && <p id={'erro-' + f} className="berror" role="alert">{error.text}</p>;

  return (
    <>
      <section className="bbanner">
        <div className="bwrap">
          <p className="bkicker bkicker--line">Agendamento online</p>
          <h1 className="btitle">Reserve seu horário</h1>
          <p className="blede">Escolha o serviço, o {cfg.staffLabel} e o melhor horário para você. É rápido, prático e a confirmação é na hora.</p>
        </div>
      </section>

      <ol className="bwrap bprogress" aria-label="Etapas do agendamento">
        {['Serviço', staffTitle, 'Data e horário', 'Seus dados', 'Confirmação'].map((label, i) => (
          <li key={label} className={i + 1 < step ? 'is-done' : i + 1 === step ? 'is-on' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
            <span>{i + 1 < step ? <Icon name="check" size={18} /> : i + 1}</span> <b>{label}</b>
          </li>
        ))}
      </ol>

      <div className="bwrap">
        {done ? (
          <div className="bframe bdone" role="status">
            <span className="bdone__check"><Icon name="check" size={32} /></span>
            <h2 className="btitle">Agendamento confirmado!</h2>
            <p className="blede">
              {serviceName(done.serviceId)} com {staffName(done.staffId)}
              <br />
              <strong>{longDate(done.date)}, às {done.time}</strong>
            </p>
            <p className="bhint">
              Num site de verdade, o cliente recebe a confirmação e um lembrete pelo WhatsApp, e o {cfg.staffLabel} vê o horário no painel.
            </p>
            <div className="bactions">
              <a className="bbtn" href={panelHref}>Ver no painel do {cfg.staffLabel}</a>
              <button type="button" className="bbtn bbtn--ghost" onClick={() => { setDone(null); setTouched(0); }}>Fazer outro agendamento</button>
            </div>
          </div>
        ) : (
          <div className="bbook">
            <div className="bpanel">
              {editing && (
                <p className="bediting">
                  Remarcando: {serviceName(editing.serviceId)}, {longDate(editing.date)} às {editing.time}.{' '}
                  <button type="button" className="dlink" onClick={() => { setEditing(null); setClient(''); setPhone(''); setNotes(''); }}>Desistir</button>
                </p>
              )}

              <fieldset className="bstep">
                <StepHead icon="scissors" title="1. Escolha o serviço" text="Selecione o serviço desejado." />
                <div className="bopts">
                  {cfg.services.map((s, i) => (
                    <label key={s.id} className="bopt">
                      <input type="radio" name="service" checked={serviceId === s.id} onChange={() => pick(1, () => setServiceId(s.id))} />
                      <span className="bopt__box">
                        <Icon name={icons[i]} size={28} className="bopt__icon" />
                        <b>{s.name}</b>
                        <small>{s.detail}</small>
                        <span className="bopt__foot"><span><Icon name="clock" size={16} /> {s.minutes} min</span> <strong>{brl(s.price)}</strong></span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="bstep">
                <StepHead icon="user" title={`2. Escolha o ${cfg.staffLabel}`} text="Selecione o profissional de sua preferência." />
                <div className="bopts">
                  {[...cfg.staff, { id: ANY, name: 'Sem preferência', role: 'Atendimento pelo próximo disponível', photo: undefined }].map((s) => (
                    <label key={s.id || 'any'} className="bopt">
                      <input type="radio" name="staff" checked={staffId === s.id} onChange={() => pick(2, () => setStaffId(s.id))} />
                      <span className="bopt__box">
                        <span className="bopt__photo">{s.photo ? <img src={s.photo} alt="" width={60} height={60} /> : <Icon name="users" size={26} />}</span>
                        <b>{s.name}</b>
                        <small>{s.role}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="bstep" id="passo-horario">
                <StepHead icon="calendarDays" title="3. Data e horário" text="Escolha o dia e um horário disponível." />
                <div className="bwhen">
                  <Calendar hidePast value={date} allowed={days} onChange={(d) => pick(2, () => setDate(d))} />
                  <div>
                    <p className="bwhen__title"><Icon name="clock" size={22} /> Horários disponíveis</p>
                    {slots.some((s) => s.free) ? (
                      <>
                        <div className="bperiods" role="group" aria-label="Período">
                          {PERIODS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              aria-pressed={activePeriod === p.id}
                              disabled={!slots.some((s) => s.free && p.test(s.time))}
                              onClick={() => { setPeriod(p.id); setTime(''); }}
                            >
                              <Icon name={p.icon} size={20} /> {p.label}
                            </button>
                          ))}
                        </div>
                        <div className="dslots">
                          {shown.map((s) => (
                            <label key={s.time} className={'dslot' + (s.free ? '' : ' is-busy')}>
                              <input type="radio" name="time" disabled={!s.free} checked={time === s.time} onChange={() => { setTime(s.time); setError(null); }} />
                              <span>{s.time}</span>
                            </label>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="dempty">Sem horários livres neste dia. Escolha outro dia ou outro {cfg.staffLabel}.</p>
                    )}
                    {errorFor('time')}
                  </div>
                </div>
              </fieldset>

              <fieldset className="bstep">
                <StepHead icon="user" title="4. Seus dados" text="Informe seus dados para confirmar o agendamento." />
                <p className="bhint">É uma demonstração: use dados fictícios. Nada é enviado, fica só no seu navegador.</p>
                <div className="bfields">
                  <div>
                    <label htmlFor="ag-nome">Nome completo <i aria-hidden="true">*</i></label>
                    <input id="ag-nome" className="binput" required value={client} onChange={(e) => { setClient(e.target.value); setError(null); }} placeholder="Ex.: João Silva" maxLength={40} autoComplete="off" aria-invalid={error?.field === 'client'} aria-describedby={error?.field === 'client' ? 'erro-client' : undefined} />
                    {errorFor('client')}
                  </div>
                  <div>
                    <label htmlFor="ag-fone">WhatsApp <i aria-hidden="true">*</i></label>
                    <input id="ag-fone" className="binput" required type="tel" inputMode="tel" value={phone} onChange={(e) => { setPhone(formatPhone(e.target.value)); setError(null); }} placeholder="(31) 99999-9999" autoComplete="off" aria-invalid={error?.field === 'phone'} aria-describedby={error?.field === 'phone' ? 'erro-phone' : undefined} />
                    {errorFor('phone')}
                  </div>
                  <div className="bfields__full">
                    <label htmlFor="ag-obs">Observações <small>(opcional)</small></label>
                    <textarea id="ag-obs" className="binput" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: Prefiro lateral mais baixa." maxLength={NOTES_MAX} />
                    <p className="bcount">{notes.length} / {NOTES_MAX}</p>
                  </div>
                </div>
              </fieldset>
            </div>

            <aside className="bside">
              <div className="bpanel bsum">
                <h2><Icon name="calendarDays" size={26} /> Resumo do agendamento</h2>
                <dl>
                  <div><dt><Icon name="scissors" size={18} /> Serviço</dt><dd>{service.name} <span>{brl(service.price)}</span></dd></div>
                  <div><dt><Icon name="user" size={18} /> {staffTitle}</dt><dd>{chosen ? staffName(chosen.staffId) : staffName(staffId || undefined)}</dd></div>
                  <div><dt><Icon name="calendarDays" size={18} /> Data</dt><dd>{dateText(date)}</dd></div>
                  <div><dt><Icon name="clock" size={18} /> Horário</dt><dd className={chosen ? '' : 'is-empty'}>{chosen ? time : 'Escolha um horário'}</dd></div>
                  <div><dt><Icon name="timer" size={18} /> Duração</dt><dd>{service.minutes} minutos</dd></div>
                </dl>
                <p className="bsum__total"><span>Total</span> <strong>{brl(service.price)}</strong></p>
                <button type="button" className="bbtn" onClick={confirm}>
                  <Icon name="calendar" size={22} /> {editing ? 'Confirmar novo horário' : 'Confirmar agendamento'} <Icon name="arrowRight" size={20} />
                </button>
                <p className="bsum__safe"><Icon name="shield" size={22} /> Seus dados são usados apenas para o agendamento e não são compartilhados.</p>
              </div>
              <div className="bpanel bperks">
                <img src="../demos/barbearia/produtos.jpg" alt="Pincel de barba, pomada Dom Corte e toalha preta" loading="lazy" width={678} height={360} />
                <ul>
                  {['Confirmação imediata', 'Lembrete automático', 'Reagendamento fácil'].map((t) => (
                    <li key={t}><span><Icon name="check" size={16} /></span> {t}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}

        {mine.length > 0 && <MyBookings list={mine} cfg={cfg} store={store} onReschedule={startReschedule} />}
      </div>
    </>
  );
}

function StepHead({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <legend className="bstep__head">
      <Icon name={icon} size={30} />
      <span><b>{title}</b> <small>{text}</small></span>
    </legend>
  );
}

export function MyBookings({ list, cfg, store, onReschedule }: { list: Booking[]; cfg: BookingConfig; store: Store; onReschedule: (b: Booking) => void }) {
  const [asking, setAsking] = useState('');
  const name = (id: string) => cfg.services.find((s) => s.id === id)?.name;
  const staff = (id: string) => cfg.staff.find((s) => s.id === id)?.name;
  return (
    <section className="dmine" aria-labelledby="meus-t">
      <h2 id="meus-t" className="dmine__title">Meus agendamentos</h2>
      <ul>
        {list.map((b) => (
          <li key={b.id} className={'dmine__item is-' + b.status}>
            <div>
              <p className="dmine__what">{name(b.serviceId)} com {staff(b.staffId)}</p>
              <p className="dmine__when">{longDate(b.date)}, às {b.time}</p>
            </div>
            <span className={'dbadge dbadge--' + b.status}>{STATUS[b.status]}</span>
            {b.status === 'confirmado' && (
              <div className="dmine__actions">
                {asking === b.id ? (
                  <>
                    <span>Cancelar este horário?</span>
                    <button type="button" className="dlink dlink--danger" onClick={() => { store.update(b.id, { status: 'cancelado' }); setAsking(''); }}>Sim, cancelar</button>
                    <button type="button" className="dlink" onClick={() => setAsking('')}>Não</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="dlink" onClick={() => onReschedule(b)}>Remarcar</button>
                    <button type="button" className="dlink" onClick={() => setAsking(b.id)}>Cancelar</button>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
