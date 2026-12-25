import { useEffect, useReducer, useState, type FormEvent, type ReactNode } from 'react';
import '@fontsource-variable/figtree';
import { waLink } from '../../content';
import { Icon, type IconName } from '../../components/Icon';
import { brl, useBookings } from '../booking/store';
import { demoHref, demoMessage, type Demo, type DemoVersion } from '../demos';
import { DemoBar, vars, type Go } from '../shared';
import { Catalog, type Search } from './CatalogPage';
import { CATEGORIES, IMG, VEHICLES, productById } from './catalog';
import { GarageBooking } from './GarageBooking';
import { GaragePanel } from './GaragePanel';
import { ProductPage } from './ProductPage';
import { QuoteDialog } from './QuoteDialog';
import { useCart, useFavorites, useGarage, type Cart } from './store';
import './garage.css';

const EXT = { target: '_blank', rel: 'noopener noreferrer' };
export type Link = { href: string; target?: string; rel?: string };

export function Logo({ sub, href }: { sub: string; href: string }) {
  return (
    <a className="g-logo" href={href}>
      <svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="24" cy="24" r="19.5" strokeWidth="6" strokeDasharray="7.6 7.715" transform="rotate(-11 24 24)" />
        <path d="M35.500 15.200A14.500 14.500 0 1 0 38.500 24H28" strokeWidth="5" />
        <path d="M22 18.500 31.500 24 22 29.500Z" fill="currentColor" stroke="none" />
      </svg>
      <span><strong>AutoPeças <em>Prime</em></strong><small>{sub}</small></span>
    </a>
  );
}

/** Lista de modelos agrupada por marca, para "Selecione seu veículo". */
export function VehicleSelect({ value, onChange }: { value: string; onChange: (model: string) => void }) {
  return (
    <span className="g-select">
      <Icon name="car" size={22} />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Seu veículo">
        <option value="">Selecione seu veículo</option>
        {Object.entries(VEHICLES).map(([brand, models]) => (
          <optgroup key={brand} label={brand}>
            {models.map((m) => <option key={m.model} value={m.model}>{brand} {m.model}</option>)}
          </optgroup>
        ))}
      </select>
      <Icon name="chevronDown" size={18} />
    </span>
  );
}

export function SearchBar({ initial, onSearch }: { initial: Search; onSearch: (s: Search) => void }) {
  const [q, setQ] = useState(initial.q);
  const [model, setModel] = useState(initial.model);
  useEffect(() => { setQ(initial.q); setModel(initial.model); }, [initial.q, initial.model]);
  const submit = (e: FormEvent) => { e.preventDefault(); onSearch({ q: q.trim(), model }); };
  return (
    <form className="g-search" role="search" onSubmit={submit}>
      <label className="g-search__q">
        <Icon name="search" size={20} />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busque por peça, marca ou código..." aria-label="Peça, marca ou código" />
      </label>
      <VehicleSelect value={model} onChange={setModel} />
      <button type="submit" className="g-btn">Buscar</button>
    </form>
  );
}

/**
 * Demonstração da autopeças com oficina:
 *   expresso      página única, orçamento e agendamento pelo WhatsApp
 *   agendamento   a mesma página + catálogo (#catalogo), produto (#peca/<id>), orçamento e agendamento (#agendar)
 *   painel        gestão da oficina: agenda, ordens de serviço, clientes, estoque, vendas etc.
 */
export function GarageDemo({ demo: d, v, go }: { demo: Demo; v: DemoVersion; go: Go }) {
  const cfg = d.booking!;
  const bookings = useBookings(d.id, cfg);
  const garage = useGarage();
  const cart = useCart();
  const favorites = useFavorites();
  const [search, setSearch] = useState<Search>({ q: '', model: '' });
  const [quoting, setQuoting] = useState(false);
  const [, refresh] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    window.addEventListener('hashchange', refresh);
    return () => window.removeEventListener('hashchange', refresh);
  }, []);

  const online = v === 'agendamento';
  const hash = window.location.hash;
  const [page, arg, extra] = hash.slice(1).split('/').map(safeDecode);
  const product = online && page === 'peca' ? productById(arg) : undefined;
  const screen = !online ? 'home' : product ? 'peca' : page === 'catalogo' || page === 'peca' ? 'catalogo' : page === 'agendar' ? 'agendar' : 'home';

  // Páginas abrem no topo; âncoras da página inicial só existem depois da renderização.
  useEffect(() => {
    if (v === 'painel') return;
    const id = requestAnimationFrame(() => {
      if (screen !== 'home') window.scrollTo({ top: 0, behavior: 'instant' });
      else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, product?.id, v]);

  const shell = (children: ReactNode, track: string) => (
    <div className="dsite dsite--oficina" style={vars(d)} data-track={'demo-' + d.id + track}>
      <DemoBar demo={d} v={v} go={go} />
      {children}
    </div>
  );
  if (v === 'painel') {
    return shell(<GaragePanel demo={d} bookings={bookings} garage={garage} siteHref={demoHref(d.id, false, 'agendamento')} />, '-painel');
  }

  const wa = (action?: string): Link => ({ href: waLink(demoMessage(d, action, v)), ...EXT });
  const book = (service?: string, detail?: string): Link =>
    online ? { href: '#agendar' + (service ? '/' + service : '') + (detail ? '/' + encodeURIComponent(detail) : '') } : wa('Agendar ' + (detail ?? 'serviço'));
  const whats = wa('Falar no WhatsApp');
  const runSearch = (s: Search) => {
    if (!online) {
      window.open(wa('Buscar peça: ' + ([s.q, s.model].filter(Boolean).join(' para ') || 'catálogo')).href, '_blank', 'noopener');
      return;
    }
    setSearch(s);
    window.location.hash = 'catalogo';
  };

  return shell(
    <>
      <Header screen={screen} online={online} whats={whats} cart={cart} onCart={() => setQuoting(true)} book={book()} />
      {screen === 'home' && <Home d={d} online={online} search={search} onSearch={runSearch} book={book} wa={wa} cart={cart} />}
      {screen === 'catalogo' && <Catalog key={arg ?? ''} category={arg ?? ''} search={search} onSearch={setSearch} cart={cart} favorites={favorites} />}
      {product && <ProductPage key={product.id} product={product} cart={cart} favorites={favorites} onQuote={() => setQuoting(true)} wa={wa} />}
      {screen === 'agendar' && <GarageBooking key={arg + '/' + extra} cfg={cfg} store={bookings} initialService={arg} initialDetail={extra} panelHref={demoHref(d.id, false, 'painel')} />}
      {screen !== 'agendar' && <Offer wa={wa('Quero um site para minha loja de autopeças')} dark={screen !== 'home'} />}
      <Footer d={d} whats={whats} dark={screen === 'catalogo' || screen === 'peca'} />
      {quoting && <QuoteDialog cart={cart} garage={garage} panelHref={demoHref(d.id, false, 'painel') + '#vendas'} onClose={() => setQuoting(false)} />}
      <a className="dfloat" {...whats} aria-label="Falar no WhatsApp"><Icon name="whatsapp" size={28} /></a>
    </>,
    online ? '-agendamento' : '',
  );
}
const safeDecode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

function Header({ screen, online, whats, cart, onCart, book }: { screen: string; online: boolean; whats: Link; cart: Cart; onCart: () => void; book: Link }) {
  const [open, setOpen] = useState(false);
  const items: [string, string, boolean][] = [
    ['#inicio', 'Início', screen === 'home'],
    [online ? '#catalogo' : '#categorias', 'Autopeças', screen === 'catalogo' || screen === 'peca'],
    ['#servicos', 'Serviços', false],
    ...(online ? [['#agendar', 'Agendamento', screen === 'agendar'] as [string, string, boolean]] : []),
    ['#sobre', 'Sobre nós', false],
    ['#contato', 'Contato', false],
  ];
  return (
    <header id="inicio" className={'g-head' + (open ? ' is-open' : '')}>
      <div className="g-wrap g-head__in">
        <Logo sub="Peças e serviços automotivos" href="#inicio" />
        <nav id="g-nav" aria-label="Seções da demonstração">
          {items.map(([href, label, on]) => <a key={href} href={href} aria-current={on ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <span className="g-head__info g-head__place"><Icon name="mapPin" size={24} /><span><b>Sete Lagoas/MG</b><small>Rua do Seu Negócio, 123</small></span></span>
        <a className="g-head__info" {...whats} aria-label="Falar no WhatsApp"><Icon name="whatsapp" size={26} /><span><b>(31) 3771-1234</b><small>WhatsApp</small></span></a>
        {online
          ? <button type="button" className="g-cart" onClick={onCart} aria-label={`Orçamento, ${cart.count} ${cart.count === 1 ? 'item' : 'itens'}`}><Icon name="cart" size={24} />{cart.count > 0 && <b key={cart.count}>{cart.count}</b>}</button>
          : <a className="g-btn g-btn--sm g-head__cta" {...book}>Agendar</a>}
        <button type="button" className="g-menu" aria-expanded={open} aria-controls="g-nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={24} /></button>
      </div>
    </header>
  );
}

type HomeProps = {
  d: Demo; online: boolean; search: Search; onSearch: (s: Search) => void; cart: Cart;
  book: (service?: string, detail?: string) => Link; wa: (action?: string) => Link;
};
function Home({ d, online, search, onSearch, book, wa, cart }: HomeProps) {
  const catalog = (cat = '', label = 'Ver autopeças') => (online ? { href: '#catalogo' + (cat && '/' + cat) } : wa(label));
  // Ícone e serviço do agendamento correspondente, na ordem de `services`.
  const services: [IconName, string, string?][] = [['oilCan', 'oleo'], ['brake', 'revisao'], ['engine', 'outro', 'Diagnóstico eletrônico'], ['wheel', 'outro', 'Alinhamento e balanceamento']];
  const featured = ['pastilha', 'oleo', 'bateria', 'farol'].map((id) => productById(id)!);
  const stats: [IconName, string, string][] = [['calendarDays', '+10 anos', 'de experiência'], ['users', '+5.000', 'clientes atendidos'], ['award', 'Garantia', 'nos serviços e peças']];
  return (
    <main>
      <section className="g-hero">
        <img className="g-hero__img" src={IMG + 'topo.jpg'} alt="Carro cinza com o capô aberto dentro da oficina" width={1394} height={682} />
        <div className="g-wrap g-hero__in">
          <p className="g-kicker">{d.hero.kicker}</p>
          <h1>Manutenção e peças para o seu veículo, <em>com confiança.</em></h1>
          <p className="g-hero__lede">{d.hero.lede}</p>
          <div className="g-actions">
            <a className="g-btn" {...book()}><Icon name="calendarDays" size={20} /> {d.hero.cta}</a>
            <a className="g-btn g-btn--ghost" {...catalog('', 'Comprar autopeças')}><Icon name="cart" size={20} /> Comprar autopeças</a>
          </div>
        </div>
      </section>
      <div className="g-wrap g-hero__search"><SearchBar initial={search} onSearch={onSearch} /></div>

      <ul className="g-wrap g-perks">
        {d.perks.map((p) => <li key={p.title}><Icon name={p.icon} size={34} style={{ strokeWidth: 1.6 }} /><span><b>{p.title}</b>{p.text}</span></li>)}
      </ul>

      <section id="categorias" className="g-sec g-sec--soft" aria-labelledby="cat-t">
        <div className="g-wrap">
          <div className="g-sec__head"><h2 id="cat-t">Categorias de Autopeças</h2><a className="g-more" {...catalog()}>Ver todas as categorias <Icon name="arrowRight" size={18} /></a></div>
          <ul className="g-cats">
            {CATEGORIES.map((c) => (
              <li key={c.id}><a {...catalog(c.id, 'Peças: ' + c.label)}><img src={`${IMG}cat-${c.id}.jpg`} alt="" loading="lazy" /><span>{c.label} <Icon name="chevronRight" size={18} /></span></a></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="servicos" className="g-sec g-sec--gray" aria-labelledby="serv-t">
        <div className="g-wrap">
          <div className="g-sec__head"><h2 id="serv-t" className="g-dash">{d.servicesTitle}</h2><a className="g-more" {...book()}>Agendar um serviço <Icon name="arrowRight" size={18} /></a></div>
          <ul className="g-services">
            {d.services.map((s, i) => (
              <li key={s.name}>
                <a {...book(services[i][1], online ? services[i][2] : s.name)}>
                  <Icon name={services[i][0]} size={46} style={{ strokeWidth: 1.4 }} />
                  <h3>{s.name}</h3><p>{s.detail}</p><small>{s.price}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="g-sec" aria-labelledby="dest-t">
        <div className="g-wrap">
          <div className="g-sec__head"><h2 id="dest-t">Autopeças em destaque</h2><a className="g-more" {...catalog()}>Ver mais produtos <Icon name="arrowRight" size={18} /></a></div>
          <ul className="g-feat">
            {featured.map((p) => {
              const n = cart.qtyOf(p.id);
              const link = online ? { href: '#peca/' + p.id } : wa(p.name);
              return (
                <li key={p.id}>
                  <span className="g-feat__img"><img src={IMG + p.imgs[0]} alt="" loading="lazy" /></span>
                  <h3><a {...link}>{p.name}</a></h3>
                  <p>{p.fits === 'all' ? p.fitText : 'Para ' + p.fitText}</p>
                  <span className="g-feat__foot">
                    <b>{brl(p.price)}</b>
                    {online && (
                      <button type="button" onClick={() => cart.add(p.id)} aria-label={`Adicionar ${p.name} ao orçamento${n ? ` (já tem ${n})` : ''}`}>
                        <Icon name={n ? 'check' : 'cart'} size={20} />{n > 0 && <small>{n}</small>}
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="sobre" className="g-sec g-sec--soft" aria-labelledby="sobre-t">
        <div className="g-wrap g-about">
          <img src={IMG + 'fachada.jpg'} alt="Fachada da AutoPeças Prime, com quatro boxes de atendimento" loading="lazy" width={974} height={398} />
          <div>
            <h2 id="sobre-t" className="g-dash">Sobre nós</h2>
            <p>{d.about}</p>
            <ul>{stats.map(([icon, b, t]) => <li key={b}><Icon name={icon} size={32} style={{ strokeWidth: 1.6 }} /><span><b>{b}</b>{t}</span></li>)}</ul>
          </div>
        </div>
        <div className="g-wrap">
          <div className="g-banner">
            <img src={IMG + 'roda.jpg'} alt="" loading="lazy" />
            <h2>Precisa de uma revisão ou de uma peça específica?</h2>
            <p>Fale com nossa equipe, solicite um orçamento ou agende seu atendimento.</p>
            <div className="g-actions">
              <a className="g-btn" {...book()}><Icon name="calendarDays" size={20} /> Agendar serviço</a>
              <a className="g-btn g-btn--ghost" {...wa('Falar no WhatsApp')}><Icon name="whatsapp" size={20} /> Falar no WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Oferta da Connect Dreams: vende este modelo de site para quem está vendo a demonstração. */
function Offer({ wa, dark }: { wa: Link; dark: boolean }) {
  return (
    <section className={'g-offer' + (dark ? ' g-offer--dark' : '')} aria-labelledby="oferta-t">
      <div className="g-wrap"><div className="g-offer__in">
        <img src={IMG + 'oferta.jpg'} alt="Este site de autopeças aberto em um notebook e em um celular" loading="lazy" width={1779} height={1230} />
        <div className="g-offer__copy">
          <p className="g-offer__tag"><Icon name="monitor" size={18} /> Modelo de site</p>
          <h2 id="oferta-t">Tenha um site profissional para sua <em>loja de autopeças.</em></h2>
          <p>Moderno, rápido e pronto para atrair mais clientes e aumentar suas vendas online.</p>
          <div className="g-offer__actions">
            <a className="g-btn" {...wa}>Saiba mais <Icon name="arrowRight" size={20} /></a>
            <a className="g-offer__link" href="../#planos">Ver planos e preços</a>
          </div>
        </div>
      </div></div>
    </section>
  );
}

function Footer({ d, whats, dark }: { d: Demo; whats: Link; dark: boolean }) {
  return (
    <footer id="contato" className={'g-foot' + (dark ? ' g-foot--dark' : '')}>
      <div className="g-wrap g-foot__in">
        <Logo sub="Peças e serviços automotivos" href="#inicio" />
        <div><h2>Onde estamos</h2><p>Rua do Seu Negócio, 123<br />Centro, Sete Lagoas/MG</p></div>
        <div><h2>Horários</h2><p>{d.hours.map((h) => <span key={h.days}>{h.days}: {h.time}<br /></span>)}</p></div>
        <div><h2>Contato</h2><p><a {...whats}>(31) 3771-1234 (WhatsApp)</a></p></div>
      </div>
      <div className="g-wrap g-foot__note">
        <span>{d.business} é uma empresa fictícia. Preços, números e avaliações são exemplos.</span>
        <span>Demonstração feita por <a href="../">Connect Dreams</a></span>
      </div>
    </footer>
  );
}
