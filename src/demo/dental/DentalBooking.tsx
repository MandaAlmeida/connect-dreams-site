import { useMemo, useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { MyBookings } from '../barber/BookingPage';
import { Calendar } from '../booking/Calendar';
import { longDate, openDays, slotsFor, staffFor, toISO, type Booking, type useBookings } from '../booking/store';
import { Avatar } from './DentalDemo';

type Store = ReturnType<typeof useBookings>;
export const SERVICE_ICON: Record<string, IconName> = {
  avaliacao: 'tooth', limpeza: 'sparkles', clareamento: 'toothSparkle', ortodontia: 'braces', implante: 'implant',
};
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 11);
export const formatPhone = (v: string) => {
  const d = digits(v);
  if (d.length < 3) return d;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? '-' + d.slice(cut) : ''}`;
};
export const bookingDays = (cfg: BookingConfig) => {
  const limit = new Date();
  limit.setDate(limit.getDate() + 30);
  return openDays(cfg, 30).filter((d) => d <= toISO(limit));
};

/** Agendamento online: tratamento, profissional, data e horário na mesma tela; depois, a confirmação. */
export function DentalBooking({ cfg, store, initialService, panelHref }: { cfg: BookingConfig; store: Store; initialService?: string; panelHref: string }) {
  const days = useMemo(() => bookingDays(cfg), [cfg]);
  const [serviceId, setServiceId] = useState(initialService ?? cfg.services[0].id);
  const [staffId, setStaffId] = useState(staffFor(cfg, serviceId)[0].id);
  const [date, setDate] = useState(() => days.find((d) => slotsFor(cfg, store.list, d, serviceId, staffId).some((s) => s.free)) ?? days[0]);
  const [time, setTime] = useState('');
  const [touched, setTouched] = useState(initialService ? 1 : 0);
  const [confirming, setConfirming] = useState(false);
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<{ field: 'time' | 'client' | 'phone'; text: string } | null>(null);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [done, setDone] = useState<Booking | null>(null);

  const able = staffFor(cfg, serviceId);
  const service = cfg.services.find((s) => s.id === serviceId)!;
  const staff = cfg.staff.find((s) => s.id === staffId)!;
  const slots = slotsFor(cfg, store.list, date, serviceId, staffId, editing?.id).filter((s) => s.free);
  const step = done ? 5 : confirming ? 4 : time ? 3 : Math.min(touched + 1, 3);

  const pick = (n: number, fn: () => void) => { fn(); setTouched((t) => Math.max(t, n)); setTime(''); setError(null); };
  const chooseService = (id: string) => pick(1, () => {
    setServiceId(id);
    const list = staffFor(cfg, id);
    if (!list.some((s) => s.id === staffId)) setStaffId(list[0].id);
  });
  const fail = (field: 'client' | 'phone', text: string) => { setError({ field, text }); document.getElementById('oc-' + field)?.focus(); };

  function next() {
    if (!time) return setError({ field: 'time', text: 'Escolha um horário para continuar.' });
    setConfirming(true);
    window.scrollTo(0, 0);
  }
  function confirm() {
    if (client.trim().length < 2) return fail('client', 'Digite um nome (pode ser fictício).');
    if (digits(phone).length < 10) return fail('phone', 'Digite um WhatsApp com DDD (pode ser fictício).');
    const data = { serviceId, staffId, date, time, client: client.trim(), phone, mine: true };
    if (editing) {
      store.update(editing.id, { ...data, status: 'confirmado' });
      setDone({ ...editing, ...data, status: 'confirmado' });
    } else setDone(store.add(data));
    setEditing(null);
    setConfirming(false);
    setTime('');
    setError(null);
    window.scrollTo(0, 0);
  }
  function reschedule(b: Booking) {
    setEditing(b); setDone(null); setConfirming(false); setTouched(2);
    setServiceId(b.serviceId); setStaffId(b.staffId); setDate(days.includes(b.date) ? b.date : days[0]);
    setTime(''); setClient(b.client); setPhone(b.phone ?? '');
    window.scrollTo(0, 0);
  }

  const err = (f: string) => error?.field === f && <p id={'oe-' + f} className="oerror" role="alert">{error.text}</p>;
  const mine = store.list.filter((b) => b.mine).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  return (
    <main id="agendar" className="owrap obook">
      <ol className="oprogress" aria-label="Etapas do agendamento">
        {['Serviço', 'Profissional', 'Data e horário', 'Confirmar'].map((label, i) => (
          <li key={label} className={i + 1 < step ? 'is-done' : i + 1 === step ? 'is-on' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
            <span>{i + 1 < step ? <Icon name="check" size={16} /> : i + 1}</span> <b>{label}</b>
          </li>
        ))}
      </ol>

      {done ? (
        <section className="ocard odone" role="status">
          <span className="odone__check"><Icon name="check" size={32} /></span>
          <h1 className="otitle">Consulta confirmada!</h1>
          <p>{cfg.services.find((s) => s.id === done.serviceId)!.name} com {cfg.staff.find((s) => s.id === done.staffId)!.name}<br /><strong>{longDate(done.date)}, às {done.time}</strong></p>
          <p className="ohint">Num site de verdade, o paciente recebe a confirmação e um lembrete pelo WhatsApp. A clínica vê a consulta no painel na hora.</p>
          <div className="oactions">
            <a className="obtn" href={panelHref}>Ver no painel da clínica</a>
            <button type="button" className="obtn obtn--line" onClick={() => { setDone(null); setTouched(0); setClient(''); setPhone(''); }}>Marcar outra consulta</button>
          </div>
        </section>
      ) : confirming ? (
        <section className="ocard oconfirm" aria-labelledby="oc-t">
          <div>
            <h1 id="oc-t" className="otitle">Confirme seus dados</h1>
            <p className="ohint">É uma demonstração: use dados fictícios. Nada é enviado, fica só no seu navegador.</p>
            <form onSubmit={(e) => { e.preventDefault(); confirm(); }} noValidate>
              <label htmlFor="oc-client">Nome completo</label>
              <input id="oc-client" className="oinput" value={client} maxLength={40} autoComplete="off" placeholder="Ex.: Maria Silva" onChange={(e) => { setClient(e.target.value); setError(null); }} aria-invalid={error?.field === 'client'} aria-describedby={error?.field === 'client' ? 'oe-client' : undefined} />
              {err('client')}
              <label htmlFor="oc-phone">WhatsApp</label>
              <input id="oc-phone" className="oinput" type="tel" value={phone} autoComplete="off" placeholder="(31) 99999-9999" onChange={(e) => { setPhone(formatPhone(e.target.value)); setError(null); }} aria-invalid={error?.field === 'phone'} aria-describedby={error?.field === 'phone' ? 'oe-phone' : undefined} />
              {err('phone')}
              <div className="oactions">
                <button type="submit" className="obtn">{editing ? 'Confirmar novo horário' : 'Confirmar consulta'} <Icon name="check" size={18} /></button>
                <button type="button" className="obtn obtn--line" onClick={() => setConfirming(false)}>Voltar</button>
              </div>
            </form>
          </div>
          <aside className="osum">
            <h2>Resumo da consulta</h2>
            <dl>
              <div><dt>Tratamento</dt><dd>{service.name}</dd></div>
              <div><dt>Profissional</dt><dd>{staff.name}</dd></div>
              <div><dt>Data</dt><dd>{longDate(date)}</dd></div>
              <div><dt>Horário</dt><dd>{time} ({service.minutes} min)</dd></div>
            </dl>
          </aside>
        </section>
      ) : (
        <section className="ocard" aria-labelledby="ob-t">
          <h1 id="ob-t" className="otitle">{editing ? 'Escolha o novo horário' : 'Agende sua consulta'}</h1>
          {editing && <p className="ohint">Remarcando a consulta de {longDate(editing.date)}, às {editing.time}. <button type="button" className="dlink" onClick={() => { setEditing(null); setClient(''); setPhone(''); }}>Desistir</button></p>}
          <div className="obook__cols">
            <fieldset>
              <legend>Escolha o tratamento</legend>
              {cfg.services.map((s) => (
                <label key={s.id} className="oopt">
                  <input type="radio" name="servico" checked={s.id === serviceId} onChange={() => chooseService(s.id)} />
                  <span><Icon name={SERVICE_ICON[s.id]} size={24} /> <b>{s.name}</b> <i><Icon name="check" size={14} /></i></span>
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Escolha o profissional</legend>
              {able.map((s) => (
                <label key={s.id} className="oopt oopt--staff">
                  <input type="radio" name="profissional" checked={s.id === staffId} onChange={() => pick(2, () => setStaffId(s.id))} />
                  <span><Avatar name={s.name} photo={s.photo} size={44} /> <span><b>{s.name}</b><small>{s.role}</small></span> <i><Icon name="check" size={14} /></i></span>
                </label>
              ))}
              {able.length < cfg.staff.length && <p className="ohint">Só aparece quem faz este tratamento.</p>}
            </fieldset>
            <fieldset>
              <legend>Selecione a data e horário</legend>
              <div className="owhen">
                <Calendar value={date} allowed={days} onChange={(d) => pick(2, () => setDate(d))} />
                <div className="oslots" role="group" aria-label={'Horários de ' + longDate(date)}>
                  {slots.length ? slots.map((s) => (
                    <label key={s.time}>
                      <input type="radio" name="horario" checked={time === s.time} onChange={() => { setTime(s.time); setTouched(2); setError(null); }} />
                      <span>{s.time}</span>
                    </label>
                  )) : <p className="ohint">Sem horários livres neste dia. Escolha outra data.</p>}
                </div>
              </div>
            </fieldset>
          </div>
          <div className="obook__foot">
            {err('time')}
            <button type="button" className="obtn" onClick={next}>Continuar <Icon name="arrowRight" size={20} /></button>
          </div>
        </section>
      )}
      {mine.length > 0 && <MyBookings list={mine} cfg={cfg} store={store} onReschedule={reschedule} />}
    </main>
  );
}
