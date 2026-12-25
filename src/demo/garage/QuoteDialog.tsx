import { useState, type FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import { brl } from '../booking/store';
import { formatPhone } from '../dental/DentalBooking';
import { Modal } from '../dental/Modal';
import { IMG, productById } from './catalog';
import type { Cart, GarageStore, Sale } from './store';

export function Stepper({ qty, name, onChange, max = 99 }: { qty: number; name: string; onChange: (n: number) => void; max?: number }) {
  return (
    <span className="g-step">
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={(qty === 1 ? 'Remover ' : 'Diminuir ') + name}><Icon name={qty === 1 ? 'trash' : 'minus'} size={16} /></button>
      <b aria-live="polite">{qty}</b>
      <button type="button" disabled={qty >= max} onClick={() => onChange(qty + 1)} aria-label={'Aumentar ' + name}><Icon name="plus" size={16} /></button>
    </span>
  );
}

/** Peças separadas pelo cliente. Ao enviar, o pedido aparece em "Vendas (Balcão)" no painel. */
export function QuoteDialog({ cart, garage, panelHref, onClose }: { cart: Cart; garage: GarageStore; panelHref: string; onClose: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<{ field: string; text: string } | null>(null);
  const [sent, setSent] = useState<Sale | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const fail = (field: string, text: string) => { setError({ field, text }); document.getElementById(field)?.focus(); };
    if (name.trim().length < 2) return fail('q-name', 'Digite um nome (pode ser fictício).');
    if (phone.replace(/\D/g, '').length < 10) return fail('q-phone', 'Digite um WhatsApp com DDD (pode ser fictício).');
    setSent(garage.addSale({ name: name.trim(), phone, lines: cart.lines, origin: 'site' }));
    cart.clear();
  };

  if (sent) {
    return (
      <Modal title="Orçamento enviado" onClose={onClose}>
        <div className="g-sent" role="status">
          <span className="g-sent__check"><Icon name="check" size={30} /></span>
          <p><b>Pedido #{sent.code}</b>, {brl(sent.total)}. No site real, a loja responde pelo WhatsApp com prazo e entrega.</p>
          <p className="g-muted">Nesta demonstração nada é enviado: o pedido só aparece no painel, neste navegador.</p>
          <div className="g-actions"><a className="g-btn" href={panelHref}>Ver no painel da oficina</a><button type="button" className="g-btn g-btn--line" onClick={onClose}>Continuar no site</button></div>
        </div>
      </Modal>
    );
  }
  return (
    <Modal title="Seu orçamento" onClose={onClose}>
      {cart.lines.length === 0 ? (
        <div className="g-sent"><p>Você ainda não separou nenhuma peça.</p><a className="g-btn" href="#catalogo" onClick={onClose}>Ver o catálogo</a></div>
      ) : (
        <form className="g-quote" onChange={() => setError(null)} onSubmit={submit} noValidate>
          <ul>
            {cart.lines.map((l) => {
              const p = productById(l.id)!;
              return (
                <li key={l.id}>
                  <img src={IMG + p.imgs[0]} alt="" />
                  <span><b>{p.name}</b><small>{p.brand} · {brl(p.price)}</small></span>
                  <Stepper qty={l.qty} name={p.name} onChange={(n) => cart.setQty(l.id, n)} />
                </li>
              );
            })}
          </ul>
          <p className="g-quote__total">Total estimado <b>{brl(cart.total)}</b></p>
          <label htmlFor="q-name">Nome</label>
          <input id="q-name" className="g-input" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} aria-invalid={error?.field === 'q-name' || undefined} aria-describedby="q-err" />
          <label htmlFor="q-phone">WhatsApp</label>
          <input id="q-phone" className="g-input" value={phone} inputMode="tel" autoComplete="tel" placeholder="(31) 9 9999-9999" onChange={(e) => setPhone(formatPhone(e.target.value))} aria-invalid={error?.field === 'q-phone' || undefined} aria-describedby="q-err" />
          <p id="q-err" className="g-error" role="alert">{error?.text}</p>
          <button type="submit" className="g-btn"><Icon name="message" size={18} /> Enviar orçamento</button>
        </form>
      )}
    </Modal>
  );
}
