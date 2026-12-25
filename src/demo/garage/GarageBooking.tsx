import { useMemo, useState, type FormEvent } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { fromISO, slotsFor, toISO, STATUS, type Booking, type useBookings } from '../booking/store';
import { bookingDays, formatPhone } from '../dental/DentalBooking';
import { CarFields, EMPTY_CAR } from './CarFields';
import { IMG } from './catalog';

export const SERVICE_ICON: Record<string, IconName> = { oleo: 'oilCan', revisao: 'brake', suspensao: 'tools', bateria: 'battery', outro: 'gear' };
/** "Seg, 28 de dez de 2026" */
export const prettyDate = (iso: string) => {
  const d = fromISO(iso);
  const s = `${d.toLocaleDateString('pt-BR', { weekday: 'short' })}, ${d.getDate()} de ${d.toLocaleDateString('pt-BR', { month: 'short' })} de ${d.getFullYear()}`.replace(/\./g, '');
  return s[0].toUpperCase() + s.slice(1);
};

type Props = { cfg: BookingConfig; store: ReturnType<typeof useBookings>; initialService?: string; initialDetail?: string; panelHref: string };

/** Agendamento em uma tela só: serviço, veículo, data e contato, com o resumo ao lado. */
export function GarageBooking({ cfg, store, initialService, initialDetail, panelHref }: Props) {
  const days = useMemo(() => bookingDays(cfg), [cfg]);
  const free = (d: string, s: string) => slotsFor(cfg, store.list, d, s, '').filter((x) => x.free);
  const [serviceId, setServiceId] = useState(cfg.services.find((s) => s.id === initialService)?.id ?? cfg.services[0].id);
  const [detail, setDetail] = useState(initialDetail ?? '');
  const [car, setCar] = useState(EMPTY_CAR);
  const [plate, setPlate] = useState('');
  const [date, setDate] = useState(() => days.find((d) => free(d, serviceId).length) ?? days[0]);
  const [time, setTime] = useState('');
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<{ field: string; text: string } | null>(null);
  const [done, setDone] = useState<Booking | null>(null);

  const service = cfg.services.find((s) => s.id === serviceId)!;
  const slots = free(date, serviceId);
  const label = serviceId === 'outro' && detail.trim() ? detail.trim() : service.name;
  const vehicle = car.model ? `${car.brand} ${car.model}${car.year ? ' • ' + car.year : ''}` : '';

  function submit(e: FormEvent) {
    e.preventDefault();
    const slot = slots.find((s) => s.time === time);
    const fail = (field: string, text: string) => { setError({ field, text }); document.getElementById('b-' + field)?.focus(); };
    if (serviceId === 'outro' && detail.trim().length < 3) return fail('detail', 'Conte em poucas palavras o que o carro precisa.');
    if (!car.brand) return fail('brand', 'Escolha a marca do veículo.');
    if (!car.model) return fail('model', 'Escolha o modelo do veículo.');
    if (!car.year) return fail('year', 'Escolha o ano do veículo.');
    if (plate && !/^[A-Z]{3}\d[A-Z\d]\d{2}$/.test(plate)) return fail('plate', 'Confira a placa: 7 caracteres, como ABC1D23.');
    if (!slot) return fail('time', 'Escolha um horário.');
    if (client.trim().length < 2) return fail('client', 'Digite um nome (pode ser fictício).');
    if (phone.replace(/\D/g, '').length < 10) return fail('phone', 'Digite um WhatsApp com DDD (pode ser fictício).');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail('email', 'Confira o e-mail.');
    setError(null);
    setDone(store.add({ serviceId, staffId: slot.staffId!, date, time, client: client.trim(), phone, mine: true, vehicle, plate: plate || undefined, notes: serviceId === 'outro' ? detail.trim() : undefined }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  const restart = () => { setDone(null); setTime(''); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const bad = (f: string) => ({ 'aria-invalid': error?.field === f || undefined, 'aria-describedby': error?.field === f ? 'b-err' : undefined });
  const err = (...fields: string[]) => error && fields.includes(error.field) && <p id="b-err" className="g-error" role="alert">{error.text}</p>;

  const today = toISO(new Date());
  const mine = store.list.filter((b) => b.mine && b.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const nameOf = (b: Booking) => b.notes || cfg.services.find((s) => s.id === b.serviceId)!.name;
  const summary = (rows: [IconName, string, string][]) => (
    <dl className="g-sum">{rows.map(([icon, k, v]) => <div key={k}><dt><Icon name={icon} size={22} /> {k}</dt><dd>{v || <span className="g-muted">A escolher</span>}</dd></div>)}</dl>
  );
  const step = (n: number, title: string, text: string) => <legend><i>{n}</i><span><b>{title}</b><small>{text}</small></span></legend>;

  return (
    <main className="g-book">
      <div className="g-crumbbar"><nav className="g-wrap g-crumbs" aria-label="Caminho"><a href="#inicio"><Icon name="home" size={18} /> Início</a><Icon name="chevronRight" size={14} /><span aria-current="page">Agendamento de serviço</span></nav></div>
      <div className="g-wrap">
        <div className="g-book__title">
          <span><Icon name="calendar" size={44} /></span>
          <div>
            <h1>{done ? 'Agendamento confirmado' : 'Agende seu serviço'}</h1>
            <p>{done ? `${done.client}, esperamos você na oficina.` : 'Escolha o serviço, informe os dados do seu veículo e selecione a data e horário.'}</p>
          </div>
        </div>

        {done ? (
          <section className="g-card g-booked" role="status">
            {summary([['tools', 'Serviço', nameOf(done)], ['car', 'Veículo', done.vehicle ?? ''], ['calendarDays', 'Data', prettyDate(done.date)], ['clock', 'Horário', done.time], ['user', 'Mecânico', cfg.staff.find((s) => s.id === done.staffId)!.name]])}
            <p className="g-note"><Icon name="info" size={22} /> <span>No site real, a confirmação chega no WhatsApp do cliente. Aqui, o agendamento só aparece no painel, neste navegador.</span></p>
            <div className="g-actions"><a className="g-btn" href={panelHref}>Ver no painel da oficina</a><button type="button" className="g-btn g-btn--line" onClick={restart}>Agendar outro serviço</button></div>
          </section>
        ) : (
          <form className="g-book__grid" onChange={() => setError(null)} onSubmit={submit} noValidate>
            <div className="g-book__steps">
              <fieldset className="g-card">
                {step(1, 'Serviço desejado', 'Selecione o tipo de serviço')}
                <div className="g-opts">
                  {cfg.services.map((s) => (
                    <label key={s.id}>
                      <input type="radio" name="b-service" checked={s.id === serviceId} onChange={() => { setServiceId(s.id); setTime(''); if (!free(date, s.id).length) setDate(days.find((d) => free(d, s.id).length) ?? date); }} />
                      <span><Icon name={SERVICE_ICON[s.id]} size={34} style={{ strokeWidth: 1.6 }} />{s.name}<i><Icon name="check" size={14} /></i></span>
                    </label>
                  ))}
                </div>
                {serviceId === 'outro' && (
                  <div className="g-field"><label htmlFor="b-detail">O que o carro precisa?</label><input id="b-detail" className="g-input" value={detail} maxLength={80} placeholder="Ex.: luz da injeção acesa" onChange={(e) => setDetail(e.target.value)} {...bad('detail')} />{err('detail')}</div>
                )}
              </fieldset>
              <fieldset className="g-card">
                {step(2, 'Dados do veículo', 'Informe as informações do seu carro')}
                <div className="g-fields g-fields--4">
                  <CarFields value={car} onChange={setCar} idPrefix="b" invalid={error?.field} />
                  <div><label htmlFor="b-plate">Placa (opcional)</label><input id="b-plate" className="g-input" value={plate} maxLength={7} placeholder="Ex.: ABC1D23" autoCapitalize="characters" onChange={(e) => setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} {...bad('plate')} /></div>
                </div>
                {err('brand', 'model', 'year', 'plate')}
              </fieldset>
              <fieldset className="g-card">
                {step(3, 'Data e horário', 'Escolha um dia e horário disponível')}
                <div className="g-fields g-fields--2">
                  <span className="g-select g-select--icon"><Icon name="calendarDays" size={22} /><select id="b-date" aria-label="Data" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }}>{days.map((d) => <option key={d} value={d} disabled={!free(d, serviceId).length}>{prettyDate(d)}</option>)}</select><Icon name="chevronDown" size={18} /></span>
                  <span className="g-select g-select--icon"><Icon name="clock" size={22} /><select id="b-time" aria-label="Horário" value={time} onChange={(e) => setTime(e.target.value)} {...bad('time')}><option value="">Escolha o horário</option>{slots.map((s) => <option key={s.time}>{s.time}</option>)}</select><Icon name="chevronDown" size={18} /></span>
                </div>
                {err('time')}
              </fieldset>
              <fieldset className="g-card">
                {step(4, 'Seus dados', 'Para confirmarmos o agendamento')}
                <div className="g-fields">
                  <div><label htmlFor="b-client">Nome completo</label><input id="b-client" className="g-input" value={client} autoComplete="name" placeholder="Ex.: Amanda Almeida" onChange={(e) => setClient(e.target.value)} {...bad('client')} /></div>
                  <div><label htmlFor="b-phone">Telefone (WhatsApp)</label><input id="b-phone" className="g-input" value={phone} inputMode="tel" autoComplete="tel" placeholder="(31) 9 9999-9999" onChange={(e) => setPhone(formatPhone(e.target.value))} {...bad('phone')} /></div>
                  <div><label htmlFor="b-email">E-mail (opcional)</label><input id="b-email" className="g-input" type="email" value={email} autoComplete="email" placeholder="seu@email.com" onChange={(e) => setEmail(e.target.value)} {...bad('email')} /></div>
                </div>
                {err('client', 'phone', 'email')}
              </fieldset>
            </div>

            <aside className="g-card g-book__side" aria-label="Resumo do agendamento">
              <img src={IMG + 'oleo-servico.jpg'} alt="Óleo novo sendo colocado no motor" width={836} height={326} />
              <h2>Resumo do agendamento</h2>
              {summary([['wrench', 'Serviço', label], ['car', 'Veículo', vehicle], ['calendarDays', 'Data', prettyDate(date)], ['clock', 'Horário', time]])}
              <p className="g-note"><Icon name="info" size={22} /> <span>Você receberá a confirmação do agendamento no seu WhatsApp.</span></p>
              <button type="submit" className="g-btn"><Icon name="calendarDays" size={22} /> Confirmar agendamento</button>
            </aside>
          </form>
        )}

        {mine.length > 0 && (
          <section className="g-card g-mine" aria-labelledby="mine-t">
            <h2 id="mine-t">Meus agendamentos</h2>
            <ul>
              {mine.map((b) => (
                <li key={b.id}>
                  <span><b>{nameOf(b)}</b><small>{b.vehicle}</small></span>
                  <span>{prettyDate(b.date)}, {b.time}</span>
                  <span className={'g-st g-st--' + b.status}>{STATUS[b.status]}</span>
                  {b.status === 'confirmado' && <button type="button" className="g-link" onClick={() => store.update(b.id, { status: 'cancelado' })}>Cancelar</button>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
