import { useMemo, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { dayLabel, fromISO, longDate } from '../booking/store';
import type { Demo, RestaurantConfig } from '../demos';
import { Sheet } from './Cart';
import { reservationDays, reservationSlots, type Reservation, type RestaurantStore } from './store';

const OCCASIONS = ['', 'Aniversário', 'Encontro', 'Reunião de trabalho', 'Família'];
const ext = { target: '_blank', rel: 'noopener noreferrer' };

const dayMonth = (iso: string) => fromISO(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
/** "Hoje, 25 de dezembro" na lista de reservas; no campo, a forma curta "Hoje, 25/12". */
const dateLabel = (iso: string) => `${dayLabel(iso).week}, ${dayMonth(iso)}`;
const shortDate = (iso: string) => `${dayLabel(iso).week}, ${dayLabel(iso).dm}`;

function Select({ icon, label, value, onChange, children }: { icon: IconName; label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="rselect">
      <span className="sr-only">{label}</span>
      <Icon name={icon} size={18} />
      <select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
      <Icon name="chevronDown" size={16} />
    </label>
  );
}

/**
 * Reserva de mesa. Completo: data, pessoas e horário com mesas livres; confirma numa janela.
 * Expresso: os mesmos campos montam o pedido de reserva e abrem o WhatsApp.
 */
export function Reservations({ cfg, store, pro, wa }: { d: Demo; cfg: RestaurantConfig; store: RestaurantStore; pro: boolean; wa: (a?: string) => string }) {
  const list = pro ? store.reservations : [];
  const days = useMemo(() => reservationDays(cfg, 30).filter((d) => reservationSlots(cfg, [], d).length), [cfg]);
  const [date, setDate] = useState(days[0]);
  const [people, setPeople] = useState(2);
  const [pickedTime, setTime] = useState('');
  const [sheet, setSheet] = useState(false);

  const slots = reservationSlots(cfg, list, date);
  const time = slots.find((s) => s.time === pickedTime && s.left)?.time ?? slots.find((s) => s.left)?.time ?? '';
  const mine = store.reservations.filter((r) => r.mine && r.status !== 'cancelada');
  const ask = `Reservar mesa: ${dateLabel(date)}, ${people} ${people === 1 ? 'pessoa' : 'pessoas'}, ${time}`;

  return (
    <>
    <section id="reservar" className="rreserve" aria-labelledby="res-t">
      <img className="rreserve__photo" src={cfg.reservePhoto} alt="Mesa posta com flores e taças no salão" loading="lazy" />
      <div className="dwrap rreserve__inner">
        <div className="rreserve__body">
          <p className="rkicker">Reserve sua mesa</p>
          <h2 id="res-t" className="rtitle">Garanta sua mesa em poucos cliques.</h2>
          <p className="rtext">
            Escolha a data, o horário e o número de pessoas.{' '}
            {pro ? 'É rápido, prático e a confirmação é na hora.' : 'A gente confirma pelo WhatsApp em poucos minutos.'}
          </p>

          <div className="rreserve__form">
            <Select icon="calendar" label="Data" value={date} onChange={(v) => { setDate(v); setTime(''); }}>
              {days.map((d) => <option key={d} value={d}>{shortDate(d)}</option>)}
            </Select>
            <Select icon="users" label="Pessoas" value={String(people)} onChange={(v) => setPeople(Number(v))}>
              {Array.from({ length: cfg.maxPeople }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'pessoa' : 'pessoas'}</option>)}
            </Select>
            <Select icon="clock" label="Horário" value={time} onChange={setTime}>
              {slots.map((s) => (
                <option key={s.time} value={s.time} disabled={!s.left}>
                  {s.time}{pro && !s.left ? ' (lotado)' : ''}
                </option>
              ))}
            </Select>
          </div>
          {pro && time && (() => {
            const left = slots.find((s) => s.time === time)?.left ?? 0;
            return <p className="rhint rreserve__left">{left === 1 ? 'Última mesa livre' : `${left} mesas livres`} às {time}.</p>;
          })()}
          {pro ? (
            <button type="button" className="rbtn rbtn--gold rbtn--lg rbtn--wide" onClick={() => setSheet(true)} disabled={!time}>
              <Icon name="calendar" size={20} /> Reservar agora
            </button>
          ) : (
            <a className="rbtn rbtn--gold rbtn--lg rbtn--wide" href={wa(ask)} {...ext}>
              <Icon name="whatsapp" size={20} /> Reservar pelo WhatsApp
            </a>
          )}
          {people >= cfg.maxPeople && <p className="rhint">Grupos maiores: o restaurante combina pelo WhatsApp.</p>}

          {mine.length > 0 && (
            <div className="rmine">
              <p className="rmine__title">Suas reservas</p>
              <ul>
                {mine.map((r) => (
                  <li key={r.id}>
                    <span><strong>{r.code}</strong> · {dateLabel(r.date)} às {r.time} · {r.people} {r.people === 1 ? 'pessoa' : 'pessoas'} · {r.area}{r.status === 'chegou' ? ' · atendida' : ''}</span>
                    {r.status === 'confirmada' && (
                      <button type="button" className="dlink dlink--danger" onClick={() => store.updateReservation(r.id, { status: 'cancelada' })}>Cancelar</button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
    {/* Fora da seção: a seção isola o empilhamento e a janela ficaria por baixo do resto da página. */}
    {sheet && <ConfirmSheet cfg={cfg} store={store} date={date} time={time} people={people} onClose={() => setSheet(false)} />}
    </>
  );
}

function ConfirmSheet({ cfg, store, date, time, people, onClose }: { cfg: RestaurantConfig; store: RestaurantStore; date: string; time: string; people: number; onClose: () => void }) {
  const [area, setArea] = useState(cfg.areas[0]);
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState<Reservation | null>(null);

  function confirm() {
    if (name.trim().length < 2) return setError('Digite um nome para a reserva (pode ser fictício).');
    setDone(store.reserve({ date, time, people, area, name: name.trim(), occasion }));
  }

  return (
    <Sheet title={done ? 'Mesa reservada' : 'Confirmar reserva'} onClose={onClose}>
      <div className="rconfirm">
        {done ? (
          <div className="rdone" role="status">
            <span className="rdone__icon"><Icon name="check" size={28} /></span>
            <h3>Mesa reservada!</h3>
            <p>
              Reserva <strong>{done.code}</strong> para <strong>{done.people} {done.people === 1 ? 'pessoa' : 'pessoas'}</strong>, {longDate(done.date)} às <strong>{done.time}</strong>, no {done.area === 'Varanda' ? 'espaço da varanda' : 'salão'}.
            </p>
            <p className="rhint">No site real, o cliente recebe a confirmação e um lembrete no WhatsApp. O restaurante vê a reserva no painel.</p>
            <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={onClose}>Fechar</button>
          </div>
        ) : (
          <>
            <h2 className="rconfirm__title">Confirmar reserva</h2>
            <ul className="rconfirm__sum">
              <li><Icon name="calendar" size={18} /> {longDate(date)}</li>
              <li><Icon name="clock" size={18} /> {time}</li>
              <li><Icon name="users" size={18} /> {people} {people === 1 ? 'pessoa' : 'pessoas'}</li>
            </ul>
            <div className="rarea" role="radiogroup" aria-label="Onde prefere sentar">
              {cfg.areas.map((a) => (
                <label key={a} className={area === a ? 'is-on' : ''}>
                  <input type="radio" name="rarea" checked={area === a} onChange={() => setArea(a)} />
                  {a}
                </label>
              ))}
            </div>
            <label className="rfield"><span>Nome</span><input value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="Ex.: Ana (pode ser fictício)" maxLength={40} /></label>
            <label className="rfield">
              <span>Ocasião (opcional)</span>
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                {OCCASIONS.map((o) => <option key={o} value={o}>{o || 'Nenhuma'}</option>)}
              </select>
            </label>
            {error && <p className="dsum__error" role="alert">{error}</p>}
            <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={confirm}>
              <Icon name="check" size={18} /> Confirmar reserva
            </button>
            <p className="rhint">Demonstração: não digite dados reais. Nada é enviado.</p>
          </>
        )}
      </div>
    </Sheet>
  );
}
