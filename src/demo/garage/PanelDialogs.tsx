import { useState, type FormEvent, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { brl, slotsFor, type useBookings } from '../booking/store';
import { bookingDays } from '../dental/DentalBooking';
import { Modal } from '../dental/Modal';
import { PRODUCTS } from './catalog';
import { prettyDate } from './GarageBooking';
import { Stepper } from './QuoteDialog';
import { ORDER_STATUS, linesTotal, type Customer, type GarageStore, type Line, type Order, type OrderStatus } from './store';

export type OrderDraft = Omit<Order, 'id'> & { id?: number };
const SERVICES = ['Troca de óleo', 'Revisão geral', 'Troca de pastilhas', 'Suspensão', 'Bateria', 'Diagnóstico eletrônico', 'Alinhamento e balanceamento'];

function Pick({ id, label, value, onChange, children, invalid }: { id: string; label: string; value: string; onChange: (v: string) => void; children: ReactNode; invalid?: boolean }) {
  return (
    <div className="g-field">
      <label htmlFor={id}>{label}</label>
      <span className="g-select"><select id={id} value={value} aria-invalid={invalid || undefined} onChange={(e) => onChange(e.target.value)}>{children}</select><Icon name="chevronDown" size={18} /></span>
    </div>
  );
}

/** Abrir ou editar uma ordem de serviço. */
export function OrderDialog({ draft, customers, cfg, onSave, onClose }: { draft: OrderDraft; customers: Customer[]; cfg: BookingConfig; onSave: (o: OrderDraft) => void; onClose: () => void }) {
  const [o, setO] = useState(draft);
  const [value, setValue] = useState(draft.value.toFixed(2).replace('.', ','));
  const [error, setError] = useState('');
  const set = (patch: Partial<OrderDraft>) => setO((x) => ({ ...x, ...patch }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(value.replace(/\./g, '').replace(',', '.'));
    if (!o.customerId) return setError('Escolha o cliente.');
    if (!value.trim() || !Number.isFinite(n) || n < 0) return setError('Digite um valor válido, como 189,90.');
    onSave({ ...o, value: n });
  };
  return (
    <Modal title={o.id ? `Editar OS #${o.id}` : 'Nova Ordem de Serviço'} onClose={onClose}>
      <form className="g-form" onChange={() => setError('')} onSubmit={submit} noValidate>
        <Pick id="os-c" label="Cliente" value={o.customerId} onChange={(customerId) => set({ customerId })} invalid={!!error && !o.customerId}>
          <option value="">Selecione</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.car.name}</option>)}
        </Pick>
        <Pick id="os-s" label="Serviço" value={o.service} onChange={(service) => set({ service })}>{[...new Set([o.service, ...SERVICES])].map((s) => <option key={s}>{s}</option>)}</Pick>
        <Pick id="os-r" label="Responsável" value={o.staffId} onChange={(staffId) => set({ staffId })}>{cfg.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Pick>
        <Pick id="os-t" label="Situação" value={o.status} onChange={(v) => set({ status: v as OrderStatus })}>{(['andamento', 'pecas'] as const).map((s) => <option key={s} value={s}>{ORDER_STATUS[s]}</option>)}</Pick>
        <div className="g-field"><label htmlFor="os-v">Valor estimado (R$)</label><input id="os-v" className="g-input" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></div>
        <p className="g-error" role="alert">{error}</p>
        <button type="submit" className="g-btn">{o.id ? 'Salvar OS' : 'Abrir OS'}</button>
      </form>
    </Modal>
  );
}

/** Agendar pelo painel, usando os mesmos horários livres do site. */
export function ScheduleDialog({ cfg, bookings, customers, initial, date: start, onDone, onClose }: { cfg: BookingConfig; bookings: ReturnType<typeof useBookings>; customers: Customer[]; initial: string; date: string; onDone: (date: string) => void; onClose: () => void }) {
  const days = bookingDays(cfg);
  const [client, setClient] = useState(initial);
  const [serviceId, setServiceId] = useState(cfg.services[0].id);
  const [date, setDate] = useState(days.includes(start) ? start : days[0]);
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const slots = slotsFor(cfg, bookings.list, date, serviceId, '').filter((s) => s.free);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = customers.find((x) => x.name === client);
    const slot = slots.find((s) => s.time === time);
    if (!c) return setError('Escolha o cliente.');
    if (!slot) return setError('Escolha um horário.');
    bookings.add({ serviceId, staffId: slot.staffId!, date, time, client: c.name, phone: c.phone, mine: false, vehicle: c.car.year ? `${c.car.name} • ${c.car.year}` : undefined, plate: c.car.plate });
    onDone(date);
  };
  return (
    <Modal title="Agendar Serviço" onClose={onClose}>
      <form className="g-form" onChange={() => setError('')} onSubmit={submit} noValidate>
        <Pick id="ag-c" label="Cliente" value={client} onChange={setClient} invalid={!!error && !client}><option value="">Selecione</option>{customers.map((c) => <option key={c.id} value={c.name}>{c.name} · {c.car.name}</option>)}</Pick>
        <Pick id="ag-s" label="Serviço" value={serviceId} onChange={(v) => { setServiceId(v); setTime(''); }}>{cfg.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Pick>
        <Pick id="ag-d" label="Data" value={date} onChange={(v) => { setDate(v); setTime(''); }}>{days.map((d) => <option key={d} value={d}>{prettyDate(d)}</option>)}</Pick>
        <Pick id="ag-h" label="Horário" value={time} onChange={setTime} invalid={!!error && !time}><option value="">{slots.length ? 'Selecione' : 'Sem horários neste dia'}</option>{slots.map((s) => <option key={s.time}>{s.time}</option>)}</Pick>
        <p className="g-error" role="alert">{error}</p>
        <button type="submit" className="g-btn">Agendar</button>
      </form>
    </Modal>
  );
}

/** Venda de balcão: baixa o estoque e soma no faturamento. */
export function SaleDialog({ garage, onClose }: { garage: GarageStore; onClose: () => void }) {
  const [name, setName] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState('');
  const stock = (id: string) => garage.data.stock[id] ?? 0;
  const change = (id: string, qty: number) => { setError(''); setLines((l) => (qty < 1 ? l.filter((x) => x.id !== id) : l.map((x) => (x.id === id ? { ...x, qty } : x)))); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!lines.length) return setError('Adicione pelo menos uma peça.');
    garage.addSale({ name: name.trim(), phone: '', lines, origin: 'balcao' });
    onClose();
  };
  return (
    <Modal title="Nova venda" onClose={onClose}>
      <form className="g-form" onChange={() => setError('')} onSubmit={submit}>
        <Pick id="v-p" label="Adicionar peça" value="" onChange={(id) => { if (id) { setLines((l) => [...l, { id, qty: 1 }]); setError(''); } }}>
          <option value="">Selecione</option>
          {PRODUCTS.filter((p) => !lines.some((l) => l.id === p.id)).map((p) => <option key={p.id} value={p.id} disabled={!stock(p.id)}>{p.name} · {brl(p.price)} ({stock(p.id)} em estoque)</option>)}
        </Pick>
        <ul className="g-form__lines">{lines.map((l) => { const p = PRODUCTS.find((x) => x.id === l.id)!; return <li key={l.id}><span>{p.name}<small>{brl(p.price * l.qty)}</small></span><Stepper qty={l.qty} max={stock(l.id)} name={p.name} onChange={(n) => change(l.id, n)} /></li>; })}</ul>
        <div className="g-field"><label htmlFor="v-n">Cliente (opcional)</label><input id="v-n" className="g-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <p className="g-quote__total">Total <b>{brl(linesTotal(lines))}</b></p>
        <p className="g-error" role="alert">{error}</p>
        <button type="submit" className="g-btn"><Icon name="check" size={18} /> Fechar venda</button>
      </form>
    </Modal>
  );
}
