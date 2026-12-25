import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { brl } from '../booking/store';
import type { MenuItem, RestaurantConfig } from '../demos';
import { STEPS, defaultPicks, lineFrom, nextStatus, totals, type CartLine, type Mode, type Order, type Payment, type Picks, type RestaurantStore } from './store';

/** Janela lateral/modal acessível: fecha com Esc ou no fundo, foca o primeiro controle. */
export function Sheet({ title, onClose, side, children }: { title: string; onClose: () => void; side?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, input, textarea, a')?.focus();
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', on);
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div className={'rsheet' + (side ? ' rsheet--side' : '')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rsheet__panel" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <button type="button" className="rsheet__close" onClick={onClose} aria-label="Fechar"><Icon name="x" size={18} /></button>
        {children}
      </div>
    </div>
  );
}

function Stepper({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="rstep" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuir"><Icon name="minus" size={16} /></button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Aumentar"><Icon name="plus" size={16} /></button>
    </div>
  );
}

// ---------- Personalizar prato ----------
export function ItemDialog({ item, onClose, onAdd }: { item: MenuItem; onClose: () => void; onAdd: (l: CartLine) => void }) {
  const [picks, setPicks] = useState<Picks>(() => defaultPicks(item));
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);
  const line = lineFrom(item, picks, note, qty);

  const toggle = (optId: string, id: string, one: boolean) =>
    setPicks((p) => {
      const cur = p[optId] ?? [];
      return { ...p, [optId]: one ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });

  return (
    <Sheet title={'Personalizar ' + item.name} onClose={onClose}>
      <img className="ritemdlg__img" src={item.img} alt="" />
      <div className="ritemdlg__body">
        <h2 className="ritemdlg__name">{item.name}</h2>
        <p className="ritemdlg__desc">{item.desc}</p>
        {item.options?.map((o) => (
          <fieldset key={o.id} className="ropt">
            <legend>{o.label} <small>{o.type === 'one' ? 'escolha 1' : 'opcional'}</small></legend>
            {o.choices.map((c) => (
              <label key={c.id} className="ropt__row">
                <input
                  type={o.type === 'one' ? 'radio' : 'checkbox'}
                  name={item.id + '-' + o.id}
                  checked={(picks[o.id] ?? []).includes(c.id)}
                  onChange={() => toggle(o.id, c.id, o.type === 'one')}
                />
                <span>{c.label}</span>
                {c.price ? <em>+ {brl(c.price)}</em> : null}
              </label>
            ))}
          </fieldset>
        ))}
        <label className="rfield">
          <span>Alguma observação?</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} rows={2} placeholder="Ex.: sem cebola, molho à parte" />
        </label>
        <div className="ritemdlg__foot">
          <Stepper value={qty} onChange={setQty} label="Quantidade" />
          <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={() => onAdd(line)}>
            Adicionar · {brl(line.unit * qty)}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

// ---------- Carrinho e pedido ----------
type Step = 'cart' | 'info' | 'pay' | 'review' | 'track';
const PAY: { id: Payment; label: string; hint: string }[] = [
  { id: 'pix', label: 'Pix', hint: 'Pague agora pelo QR code (simulado)' },
  { id: 'cartao', label: 'Cartão na entrega', hint: 'Crédito ou débito na maquininha' },
  { id: 'dinheiro', label: 'Dinheiro', hint: 'Informe se precisa de troco' },
];
const PAY_LABEL: Record<Payment, string> = { pix: 'Pix', cartao: 'Cartão na entrega', dinheiro: 'Dinheiro' };

export function CartDrawer({ cfg, store, onClose }: { cfg: RestaurantConfig; store: RestaurantStore; onClose: () => void }) {
  const mine = store.orders.filter((o) => o.mine);
  const [step, setStep] = useState<Step>(store.cart.length ? 'cart' : 'track');
  const [trackId, setTrackId] = useState(mine[0]?.id ?? '');
  const [mode, setMode] = useState<Mode>('entrega');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<Payment>('pix');
  const [change, setChange] = useState('');
  const [error, setError] = useState('');
  const t = totals(store.cart, mode, cfg);

  const goInfo = () => setStep('info');
  function goPay() {
    if (name.trim().length < 2) return setError('Digite um nome para o pedido (pode ser fictício).');
    if (mode === 'entrega' && address.trim().length < 5) return setError('Digite um endereço de entrega (pode ser fictício).');
    setError('');
    setStep('pay');
  }
  function place() {
    const o = store.placeOrder({ lines: store.cart, mode, address: mode === 'entrega' ? address.trim() : '', name: name.trim(), payment, change: payment === 'dinheiro' ? change : '', subtotal: t.subtotal, fee: t.fee, total: t.total });
    setTrackId(o.id);
    setStep('track');
  }

  const titles: Record<Step, string> = { cart: 'Seu carrinho', info: 'Entrega e dados', pay: 'Pagamento', review: 'Revise seu pedido', track: 'Acompanhe seu pedido' };
  const order = store.orders.find((o) => o.id === trackId);
  const flow: Step[] = ['cart', 'info', 'pay', 'review'];

  return (
    <Sheet title={titles[step]} onClose={onClose} side>
      <div className="rcart">
        <div className="rcart__head">
          {step !== 'cart' && step !== 'track' && (
            <button type="button" className="rcart__back" onClick={() => setStep(flow[flow.indexOf(step) - 1])} aria-label="Voltar"><Icon name="arrowRight" size={18} style={{ transform: 'scaleX(-1)' }} /></button>
          )}
          <h2>{titles[step]}</h2>
          {step !== 'track' && <p className="rcart__eta">Cozinha da Serra · {mode === 'entrega' ? 'entrega em ' + cfg.delivery.minutes : 'retirada em 25 min'}</p>}
          {flow.includes(step) && (
            <ol className="rprogress" aria-label="Etapas">
              {flow.map((s, i) => <li key={s} className={flow.indexOf(step) >= i ? 'is-on' : ''}>{['Carrinho', 'Dados', 'Pagamento', 'Revisão'][i]}</li>)}
            </ol>
          )}
        </div>

        <div className="rcart__body">
          {step === 'cart' && (
            store.cart.length ? (
              <>
                <ul className="rlines">
                  {store.cart.map((l) => (
                    <li key={l.key} className="rline">
                      <img src={l.img} alt="" />
                      <div className="rline__main">
                        <p className="rline__name">{l.name}</p>
                        {(l.summary || l.note) && <p className="rline__meta">{[l.summary, l.note && '“' + l.note + '”'].filter(Boolean).join(' · ')}</p>}
                        <div className="rline__row">
                          <Stepper value={l.qty} min={0} onChange={(n) => store.setQty(l.key, n)} label={'Quantidade de ' + l.name} />
                          <button type="button" className="dlink" onClick={() => store.setQty(l.key, 0)}>Remover</button>
                        </div>
                      </div>
                      <span className="rline__price">{brl(l.unit * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <p className="rfree">
                  {t.missing > 0
                    ? <>Faltam <strong>{brl(t.missing)}</strong> para a entrega grátis.</>
                    : <><Icon name="check" size={16} /> Você ganhou entrega grátis!</>}
                </p>
                <div className="rfree__bar"><span style={{ width: Math.min(100, (t.subtotal / cfg.delivery.freeFrom) * 100) + '%' }} /></div>
              </>
            ) : (
              <p className="dempty">Seu carrinho está vazio. Toque em + no cardápio para adicionar pratos.</p>
            )
          )}

          {step === 'info' && (
            <div className="rform">
              <div className="rmodes" role="radiogroup" aria-label="Como você quer receber">
                {([['entrega', 'Entrega', 'truck', cfg.delivery.minutes], ['retirada', 'Retirar no balcão', 'store', 'grátis · 25 min']] as const).map(([id, label, icon, hint]) => (
                  <label key={id} className={'rmode' + (mode === id ? ' is-on' : '')}>
                    <input type="radio" name="mode" checked={mode === id} onChange={() => setMode(id)} />
                    <Icon name={icon} size={20} />
                    <span>{label}<small>{hint}</small></span>
                  </label>
                ))}
              </div>
              <label className="rfield"><span>Nome</span><input value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="Ex.: Ana (pode ser fictício)" maxLength={40} /></label>
              {mode === 'entrega' && (
                <label className="rfield"><span>Endereço de entrega</span><input value={address} onChange={(e) => { setAddress(e.target.value); setError(''); }} placeholder="Rua, número e bairro (fictício)" maxLength={80} /></label>
              )}
              <p className="rhint">É uma demonstração: não digite dados reais. Nada é enviado.</p>
            </div>
          )}

          {step === 'pay' && (
            <div className="rform">
              {PAY.map((p) => (
                <label key={p.id} className={'rpay' + (payment === p.id ? ' is-on' : '')}>
                  <input type="radio" name="pay" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                  <span>{p.label}<small>{p.hint}</small></span>
                </label>
              ))}
              {payment === 'dinheiro' && (
                <label className="rfield"><span>Troco para quanto?</span><input value={change} onChange={(e) => setChange(e.target.value.replace(/[^\d,]/g, ''))} inputMode="decimal" placeholder="Ex.: 100" maxLength={6} /></label>
              )}
              <p className="rhint">Na demonstração nenhum pagamento é cobrado e nenhum dado de cartão é pedido.</p>
            </div>
          )}

          {step === 'review' && (
            <div className="rreview">
              <ul>
                {store.cart.map((l) => (
                  <li key={l.key}><span>{l.qty}× {l.name}{l.summary && <small>{l.summary}</small>}</span><span>{brl(l.unit * l.qty)}</span></li>
                ))}
              </ul>
              <dl>
                <div><dt>{mode === 'entrega' ? 'Entregar em' : 'Retirada'}</dt><dd>{mode === 'entrega' ? address : 'No balcão do restaurante'}</dd></div>
                <div><dt>Nome</dt><dd>{name}</dd></div>
                <div><dt>Pagamento</dt><dd>{PAY_LABEL[payment]}{payment === 'dinheiro' && change ? ` (troco para R$ ${change})` : ''}</dd></div>
              </dl>
            </div>
          )}

          {step === 'track' && (order ? <Tracking order={order} store={store} /> : <p className="dempty">Você ainda não fez nenhum pedido.</p>)}
          {step === 'track' && mine.length > 1 && (
            <div className="rmyorders">
              <p>Seus outros pedidos</p>
              {mine.filter((o) => o.id !== trackId).map((o) => (
                <button key={o.id} type="button" className="dlink" onClick={() => setTrackId(o.id)}>#{o.code} · {brl(o.total)}</button>
              ))}
            </div>
          )}
        </div>

        {error && <p className="dsum__error rcart__error" role="alert">{error}</p>}

        {step !== 'track' && store.cart.length > 0 && (
          <div className="rcart__foot">
            <dl className="rtotals">
              <div><dt>Subtotal</dt><dd>{brl(t.subtotal)}</dd></div>
              <div><dt>Entrega</dt><dd>{mode === 'retirada' ? 'Retirada grátis' : t.fee ? brl(t.fee) : 'Grátis'}</dd></div>
              <div className="rtotals__total"><dt>Total</dt><dd>{brl(t.total)}</dd></div>
            </dl>
            {step === 'cart' && <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={goInfo}>Continuar <Icon name="arrowRight" size={18} /></button>}
            {step === 'info' && <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={goPay}>Ir para o pagamento <Icon name="arrowRight" size={18} /></button>}
            {step === 'pay' && <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={() => setStep('review')}>Revisar pedido <Icon name="arrowRight" size={18} /></button>}
            {step === 'review' && <button type="button" className="rbtn rbtn--gold rbtn--wide" onClick={place}>Fazer pedido · {brl(t.total)}</button>}
          </div>
        )}
        {step === 'track' && (
          <div className="rcart__foot">
            <button type="button" className="rbtn rbtn--line rbtn--wide" onClick={onClose}>Voltar ao cardápio</button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

/** Acompanhamento: na demonstração o pedido avança sozinho até alguém mexer pelo painel. */
function Tracking({ order: o, store }: { order: Order; store: RestaurantStore }) {
  const { updateOrder } = store;
  useEffect(() => {
    if (!o.auto || o.status === 'entregue' || o.status === 'cancelado') return;
    const n = nextStatus(o);
    if (!n) return;
    const id = window.setTimeout(() => updateOrder(o.id, { status: n }), 9000);
    return () => window.clearTimeout(id);
  }, [o, updateOrder]);

  const steps = STEPS[o.mode];
  const at = steps.findIndex((s) => s.id === o.status);
  return (
    <div className="rtrack">
      <p className="rtrack__code">Pedido #{o.code}</p>
      {o.status === 'cancelado' ? (
        <p className="dempty">Este pedido foi cancelado pelo restaurante.</p>
      ) : (
        <ol className="rtimeline">
          {steps.map((s, i) => (
            <li key={s.id} className={i < at ? 'is-done' : i === at ? 'is-now' : ''}>
              <span className="rtimeline__dot">{i < at ? <Icon name="check" size={14} /> : null}</span>
              <span>{s.label}{i === at && o.status !== 'entregue' && <small>agora</small>}</span>
            </li>
          ))}
        </ol>
      )}
      {o.payment === 'pix' && o.status === 'recebido' && (
        <div className="rpix">
          <div className="rpix__qr" aria-hidden="true" />
          <p>QR code do Pix (simulado). No site real, o pagamento é confirmado na hora.</p>
        </div>
      )}
      <p className="rhint">Demonstração: o status avança sozinho a cada poucos segundos. No painel do restaurante você pode avançar ou cancelar.</p>
      <ul className="rreview__mini">
        {o.lines.map((l) => <li key={l.key}>{l.qty}× {l.name}</li>)}
        <li><strong>Total {brl(o.total)}</strong> · {o.mode === 'entrega' ? 'entrega' : 'retirada'}</li>
      </ul>
    </div>
  );
}
