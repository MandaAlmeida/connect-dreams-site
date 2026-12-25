import { useRef, useState, type KeyboardEvent } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { brl } from '../booking/store';
import { Modal } from '../dental/Modal';
import { Heart } from './CatalogPage';
import { IMG, VEHICLES, brandOf, categoryLabel, fitsModel, type Product } from './catalog';
import type { Link } from './GarageDemo';
import { CarFields, EMPTY_CAR } from './CarFields';
import type { Cart, useFavorites } from './store';

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: 'detalhes', label: 'Detalhes', icon: 'file' },
  { id: 'compatibilidade', label: 'Compatibilidade', icon: 'car' },
  { id: 'avaliacoes', label: 'Avaliações (27)', icon: 'star' },
  { id: 'perguntas', label: 'Perguntas', icon: 'help' },
];
const REVIEWS = [
  ['Marcos O.', 'Peça certa para o carro e chegou no mesmo dia. Atendimento muito bom.'],
  ['Letícia R.', 'Comprei e já deixei para instalar na oficina. Serviço rápido e bem explicado.'],
  ['Rafael C.', 'Tirei a dúvida de compatibilidade pelo WhatsApp antes de comprar. Recomendo.'],
];
const PERK_ICONS: IconName[] = ['shield', 'snowflake', 'clock'];

export function ProductPage({ product: p, cart, favorites, onQuote, wa }: { product: Product; cart: Cart; favorites: ReturnType<typeof useFavorites>; onQuote: () => void; wa: (action?: string) => Link }) {
  const [img, setImg] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [tab, setTab] = useState('detalhes');
  const [car, setCar] = useState(EMPTY_CAR);
  const tabs = useRef<HTMLDivElement>(null);
  const openTab = (id: string, focus = false) => {
    setTab(id);
    if (focus) requestAnimationFrame(() => tabs.current?.querySelector<HTMLElement>('#t-' + id)?.focus());
  };
  const keys = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (step) openTab(TABS[(TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length].id, true);
  };
  const quote = () => { if (!cart.qtyOf(p.id)) cart.add(p.id); onQuote(); };
  const brands = p.fits === 'all' ? Object.keys(VEHICLES) : [...new Set(p.fits.map((v) => brandOf(v.model)))];
  const complete = car.brand && car.model && car.year;
  const ok = complete && fitsModel(p, car.model, Number(car.year));

  const specs = (
    <section className="g-box">
      <h2><Icon name="gear" size={28} /> Especificações Técnicas</h2>
      <dl className="g-specs">{p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );

  return (
    <main className="g-dark g-pdp">
      <div className="g-wrap">
        <nav className="g-crumbs" aria-label="Caminho">
          <a href="#inicio"><Icon name="home" size={16} /> Início</a><Icon name="chevronRight" size={14} />
          <a href="#catalogo">Autopeças</a><Icon name="chevronRight" size={14} />
          <a href={'#catalogo/' + p.category}>{categoryLabel(p.category)}</a><Icon name="chevronRight" size={14} />
          <span aria-current="page">{p.name}</span>
        </nav>

        <div className={'g-pdp__top' + (p.imgs.length > 1 ? '' : ' is-single')}>
          {p.imgs.length > 1 && (
            <div className="g-thumbs" role="group" aria-label="Fotos do produto">
              {p.imgs.map((src, i) => <button key={src} type="button" aria-pressed={i === img} aria-label={`Foto ${i + 1} de ${p.imgs.length}`} onClick={() => setImg(i)}><img src={IMG + src} alt="" /></button>)}
            </div>
          )}
          <div className={'g-pdp__photo' + (p.photo ? ' is-photo' : '')}>
            <img src={IMG + p.imgs[img]} alt={`${p.name} ${p.brand}`} />
            {p.tag && <span className="g-pill">{p.tag}</span>}
            <button type="button" onClick={() => setZoom(true)} aria-label="Ampliar foto"><Icon name="expand" size={20} /></button>
          </div>
          <div className="g-pdp__info">
            <p className="g-kicker">{categoryLabel(p.category)}</p>
            <h1>{p.name}</h1>
            <p className="g-muted">{p.brand} · Código: {p.code}</p>
            <p className="g-stars"><span aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={18} />)}</span> 4,9 (27 avaliações de exemplo)</p>
            <p className="g-pdp__desc">{p.desc}</p>
            <ul className="g-pdp__perks">{p.perks.map((t, i) => <li key={t}><Icon name={PERK_ICONS[i]} size={28} style={{ strokeWidth: 1.6 }} /> {t}</li>)}</ul>
          </div>
          <aside className="g-buy" aria-label="Orçamento">
            <div className="g-buy__top"><span className="g-stock"><Icon name="check" size={16} /> Em estoque</span><Heart product={p} favorites={favorites} /></div>
            <p className="g-buy__price">{p.old && <s>{brl(p.old)}</s>}{brl(p.price)}</p>
            <p>ou em até 6x de {brl(Math.ceil((p.price / 6) * 100) / 100)} sem juros</p>
            <button type="button" className="g-btn" onClick={quote}><Icon name="cart" size={20} /> Solicitar orçamento</button>
            <a className="g-btn g-btn--ghost" {...wa('Dúvida sobre ' + p.name)}><Icon name="whatsapp" size={20} /> Tirar dúvidas no WhatsApp</a>
            <ul>
              <li><Icon name="truck" size={26} style={{ strokeWidth: 1.6 }} /><span><b>Entrega em Sete Lagoas e região</b>Consulte o prazo no orçamento</span></li>
              <li><Icon name="store" size={26} style={{ strokeWidth: 1.6 }} /><span><b>Retirada na loja</b>Rua do Seu Negócio, 123 – Centro</span></li>
            </ul>
          </aside>
        </div>

        <div className="g-tabs" role="tablist" aria-label="Informações do produto" ref={tabs} onKeyDown={keys}>
          {TABS.map((t) => <button key={t.id} id={'t-' + t.id} type="button" role="tab" aria-selected={tab === t.id} aria-controls="g-tabpanel" tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)}><Icon name={t.icon} size={20} /> {t.label}</button>)}
        </div>

        <div id="g-tabpanel" role="tabpanel" aria-labelledby={'t-' + tab} className={'g-pdp__panel' + (tab === 'detalhes' ? '' : ' is-one')}>
          {tab === 'detalhes' && (
            <>
              {specs}
              <section className="g-box">
                <h2><Icon name="car" size={28} /> Compatibilidade</h2>
                <p>Compatível com {p.fits === 'all' ? 'diversos veículos, entre eles:' : 'modelos das marcas:'}</p>
                <ul className="g-chips">{brands.map((b) => <li key={b}>{b}</li>)}</ul>
                <div className="g-fitcta">
                  <Icon name="car" size={34} />
                  <span><b>Verifique a compatibilidade com o seu veículo</b>Informe marca, modelo e ano para confirmar.</span>
                  <button type="button" className="g-btn g-btn--ghost g-btn--sm" onClick={() => openTab('compatibilidade', true)}>Consultar compatibilidade <Icon name="arrowRight" size={16} /></button>
                </div>
              </section>
            </>
          )}
          {tab === 'compatibilidade' && (
            <section className="g-box">
              <h2><Icon name="car" size={28} /> Serve no meu carro?</h2>
              <div className="g-fields"><CarFields value={car} onChange={setCar} idPrefix="fit" /></div>
              <div role="status">
                {complete && (
                  <p className={'g-fit ' + (ok ? 'is-ok' : 'is-no')}>
                    <Icon name={ok ? 'check' : 'x'} size={20} />
                    <span>{ok ? `Esta peça é compatível com ${car.brand} ${car.model} ${car.year}.` : `Esta peça não consta como compatível com ${car.brand} ${car.model} ${car.year}. Fale com a gente para achar a certa.`}</span>
                  </p>
                )}
              </div>
              {p.fits !== 'all' && <ul className="g-fitlist">{p.fits.map((v) => <li key={v.model}><b>{brandOf(v.model)} {v.model}</b> {v.from} a {v.to}</li>)}</ul>}
            </section>
          )}
          {tab === 'avaliacoes' && (
            <section className="g-box">
              <h2><Icon name="star" size={28} /> Avaliações de exemplo</h2>
              <ul className="g-reviews">{REVIEWS.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ul>
            </section>
          )}
          {tab === 'perguntas' && (
            <section className="g-box">
              <h2><Icon name="help" size={28} /> Perguntas frequentes</h2>
              <div className="g-faq">
                <details open><summary>Vocês instalam a peça? <Icon name="chevronDown" size={18} /></summary><p>Sim. Peça o orçamento e agende a instalação na oficina, no mesmo endereço da loja.</p></details>
                <details><summary>Qual é a garantia? <Icon name="chevronDown" size={18} /></summary><p>{p.specs.find(([k]) => k === 'Garantia')?.[1] ?? '3 meses'} contra defeito de fabricação, com nota fiscal.</p></details>
                <details><summary>Posso trocar se não servir? <Icon name="chevronDown" size={18} /></summary><p>Pode, em até 7 dias, com a peça sem uso e na embalagem original.</p></details>
              </div>
            </section>
          )}
        </div>
      </div>
      {zoom && <Modal title={p.name} wide onClose={() => setZoom(false)}><img className="g-zoom" src={IMG + p.imgs[img]} alt={`${p.name}, foto ampliada`} /></Modal>}
    </main>
  );
}
