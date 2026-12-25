import { useEffect, useState, type CSSProperties } from 'react';
import { waLink } from '../../content';
import { Icon, type IconName } from '../../components/Icon';
import { brl } from '../booking/store';
import { demoHref, demoMessage, type Demo, type DemoVersion, type MenuItem, type RestaurantConfig } from '../demos';
import { DemoBar, vars, type Go } from '../shared';
import { CartDrawer, ItemDialog } from './Cart';
import { RestaurantPanel } from './RestaurantPanel';
import { Reservations } from './Reservations';
import { totals, useRestaurant, type RestaurantStore } from './store';
import './restaurant.css';

/** Restaurante: Site Expresso (cardápio + WhatsApp) ou completo (pedidos, reservas e painel). */
export function RestaurantDemo({ demo, v, go }: { demo: Demo; v: DemoVersion; go: Go }) {
  const cfg = demo.restaurant!;
  const store = useRestaurant(demo.id, cfg);
  return (
    <div className="rsite" style={vars(demo)} data-track={'demo-' + demo.id + '-' + v}>
      <DemoBar demo={demo} v={v} go={go} />
      {v === 'painel' ? (
        <RestaurantPanel cfg={cfg} store={store} siteHref={demoHref(demo.id, false, 'pedidos')} />
      ) : (
        <RestaurantSite d={demo} cfg={cfg} store={store} pro={v === 'pedidos'} />
      )}
    </div>
  );
}

type Page = 'inicio' | 'cardapio';
const CAT_ICON: Record<string, IconName> = { pratos: 'cloche', petiscos: 'drumstick', bebidas: 'cupSoda', sobremesas: 'cake' };
const ext = { target: '_blank', rel: 'noopener noreferrer' };

/** Página atual vem do endereço: #cardapio abre o cardápio; qualquer outra âncora volta ao início. */
function usePage(): Page {
  const read = (): Page => (window.location.hash === '#cardapio' ? 'cardapio' : 'inicio');
  const [page, setPage] = useState<Page>(read);
  useEffect(() => {
    const on = () => {
      const next = read();
      setPage(next);
      const h = window.location.hash;
      window.setTimeout(() => {
        if (next === 'cardapio' || !h || h === '#topo') window.scrollTo({ top: 0 });
        else document.querySelector(h)?.scrollIntoView();
      }, 0);
    };
    window.addEventListener('hashchange', on);
    // Ao abrir o endereço já com uma âncora, a seção só existe depois da montagem.
    const h = window.location.hash;
    if (h && h !== '#cardapio') window.setTimeout(() => document.querySelector(h)?.scrollIntoView(), 50);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return page;
}

function RestaurantSite({ d, cfg, store, pro }: { d: Demo; cfg: RestaurantConfig; store: RestaurantStore; pro: boolean }) {
  const v: DemoVersion = pro ? 'pedidos' : 'expresso';
  const wa = (action?: string) => waLink(demoMessage(d, action, v));
  const page = usePage();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState('');
  const count = store.cart.reduce((n, l) => n + l.qty, 0);
  const { subtotal } = totals(store.cart, 'entrega', cfg);
  const myOrders = store.orders.filter((o) => o.mine);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2200);
  };
  const pick = (item: MenuItem) => {
    if (item.options?.length) setOpen(item);
    else {
      store.addToCart({ key: item.id + '|{}|', itemId: item.id, name: item.name, img: item.img, qty: 1, unit: item.price, summary: '', note: '', picks: {} });
      flash(item.name + ' adicionado ao carrinho');
    }
  };
  const card = (it: MenuItem) => <DishCard key={it.id} it={it} pro={pro} wa={wa} onPick={pick} />;
  const items = cfg.menu.flatMap((c) => c.items);

  const nav: [string, string][] = [['#topo', 'Início'], ['#cardapio', 'Cardápio'], ['#reservar', 'Reservas'], ['#sobre', 'Sobre'], ['#ambiente', 'Ambiente'], ['#contato', 'Contato']];

  return (
    <>
      <header className="rhead" id="topo">
        <div className="dwrap rhead__inner">
          <a className="rlogo" href="#topo" aria-label={cfg.name[0] + ', início'}>
            <Icon name="chefHat" size={34} />
            <span className="rlogo__text">
              <span>{cfg.name[0]}</span>
              <small>{cfg.name[1]}</small>
            </span>
          </a>
          <nav className="rnav" aria-label="Seções do restaurante">
            {nav.map(([href, label]) => {
              const on = page === 'cardapio' ? href === '#cardapio' : href === '#topo';
              return <a key={href} href={href} aria-current={on ? 'page' : undefined} className={on ? 'is-on' : ''}>{label}</a>;
            })}
          </nav>
          <div className="rhead__actions">
            {pro && myOrders.length > 0 && (
              <button type="button" className="rbtn rbtn--line rbtn--sm rhead__orders" onClick={() => setDrawer(true)}>
                <Icon name="truck" size={16} /> Meu pedido
              </button>
            )}
            {pro && (
              <button type="button" className="rcartbtn" onClick={() => setDrawer(true)} aria-label={`Carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`}>
                <Icon name="bag" size={20} />
                {count > 0 && <span>{count}</span>}
              </button>
            )}
            <a className="rbtn rbtn--gold rbtn--sm" href="#reservar"><Icon name="calendar" size={16} /> Reservar mesa</a>
          </div>
        </div>
      </header>

      <main>
        {page === 'inicio' ? (
          <>
            <section className="rhero">
              <img className="rhero__photo" src={cfg.hero} alt="Picanha grelhada servida na frigideira com alecrim" />
              <div className="dwrap rhero__inner">
                <p className="rkicker"><Icon name="mapPin" size={15} /> Sete Lagoas / MG</p>
                <h1 className="rhero__title">Sabores da culinária mineira, com o <em>toque da Serra.</em></h1>
                <p className="rhero__lede">Pratos caseiros, ingredientes selecionados e aquele sabor que faz você se sentir em casa.</p>
                <div className="rhero__actions">
                  <a className="rbtn rbtn--gold" href="#reservar"><Icon name="utensils" size={18} /> Reservar mesa</a>
                  <a className="rbtn rbtn--line" href="#cardapio"><Icon name="clipboard" size={18} /> {pro ? 'Ver cardápio e pedir' : 'Ver cardápio'}</a>
                </div>
                <Features list={[['leaf', 'Ingredientes frescos'], ['cloche', 'Pratos especiais'], ['users', 'Ambiente aconchegante'], ['star', 'Alta avaliação']]} />
              </div>
            </section>

            <section className="rsection dwrap" aria-labelledby="dest-t">
              <SectionHead id="dest-t" title="Destaques da casa" link={['#cardapio', 'Ver cardápio completo']} />
              <div className="rgrid rgrid--3">{['picanha', 'costelinha', 'frango'].map((id) => card(items.find((x) => x.id === id)!))}</div>
            </section>

            <Reservations d={d} cfg={cfg} store={store} pro={pro} wa={wa} />

            <section id="sobre" className="rsection dwrap rstory" aria-labelledby="story-t">
              <div>
                <p className="rkicker">Nossa história</p>
                <h2 id="story-t" className="rtitle">Tradição e sabor desde {cfg.since}.</h2>
                <p className="rtext">
                  Nascemos em Sete Lagoas com a missão de servir uma comida mineira de verdade, feita com carinho, qualidade e receitas da família.
                  Hoje são 80 lugares, varanda para os dias quentes e o mesmo tempero de sempre.
                </p>
                <ul className="rstats">
                  <li><strong>15</strong><span>anos de casa</span></li>
                  <li><strong>80</strong><span>lugares</span></li>
                  <li><strong>4,8</strong><span>nota média (exemplo)</span></li>
                </ul>
                <a className="rbtn rbtn--line" href="#ambiente">Conheça nosso ambiente <Icon name="arrowRight" size={18} /></a>
              </div>
              <img className="rstory__photo" src={cfg.storyPhoto} alt="Entrada do restaurante com luzes acesas e o salão ao fundo" loading="lazy" />
            </section>

            <section id="ambiente" className="rsection dwrap" aria-labelledby="amb-t">
              <SectionHead id="amb-t" title="Nosso ambiente" />
              <ul className="ramb">
                {cfg.ambience.map((a) => <li key={a.src}><img src={a.src} alt={a.alt} loading="lazy" /></li>)}
              </ul>
            </section>
          </>
        ) : (
          <MenuPage cfg={cfg} pro={pro} card={card} />
        )}

        <section id="contato" className="dwrap rinfo" aria-label="Endereço, horários e redes sociais">
          <div className="rinfo__item">
            <Icon name="mapPin" size={26} />
            <div>
              <p className="rinfo__title">Rua do Seu Negócio, 123</p>
              <p>Centro, Sete Lagoas/MG</p>
              <a className="rlink" href="https://www.google.com/maps/search/?api=1&query=Sete+Lagoas+MG" {...ext}>Ver no mapa <Icon name="arrowUpRight" size={14} /></a>
            </div>
          </div>
          <div className="rinfo__item">
            <Icon name="clock" size={26} />
            <div>
              <p className="rinfo__title">Horário de funcionamento</p>
              <ul className="rinfo__hours">
                {d.hours.map((h) => <li key={h.days}><span>{h.days}:</span> {h.time}</li>)}
              </ul>
            </div>
          </div>
          <div className="rinfo__item rinfo__social">
            <p className="rinfo__title">Siga a gente</p>
            <div>
              <a href="#contato" aria-label="Instagram (exemplo)"><Icon name="instagram" size={18} /></a>
              <a href="#contato" aria-label="Facebook (exemplo)"><Icon name="facebook" size={18} /></a>
              <a href={wa('WhatsApp do restaurante')} {...ext} aria-label="WhatsApp"><Icon name="whatsapp" size={18} /></a>
            </div>
          </div>
        </section>

        <section className="dwrap" aria-labelledby="cta-t">
          <div className="rcta" style={{ '--cta-photo': `url(${cfg.ambience[1].src})` } as CSSProperties}>
            <div className="rcta__devices" aria-hidden="true">
              <div className="rlaptop">
                <div className="rlaptop__screen"><img src="../demos/restaurante/mockup-desktop.jpg" alt="" loading="lazy" /></div>
                <div className="rlaptop__base" />
              </div>
              <div className="rphone"><img src="../demos/restaurante/mockup-phone.jpg" alt="" loading="lazy" /></div>
            </div>
            <div className="rcta__body">
              <p className="rcta__pill"><Icon name="monitor" size={18} /> Site para restaurante</p>
              <h2 id="cta-t" className="rcta__title">Quer um site assim <span>para o <em>seu restaurante?</em></span></h2>
              <p className="rcta__text">
                {pro
                  ? 'Tenha um site moderno, bonito e completo, com cardápio digital, pedidos, reservas de mesas e muito mais para atrair, atender e fidelizar seus clientes.'
                  : 'Tenha um site moderno e bonito, com cardápio com fotos, pedidos pelo WhatsApp, horários e localização para atrair e atender mais clientes.'}
              </p>
              <ul className="rcta__perks">
                {(pro
                  ? ([['utensils', 'Cardápio digital'], ['calendar', 'Reservas de mesas'], ['cart', 'Pedidos online'], ['chart', 'Mais vendas para o seu negócio']] as const)
                  : ([['utensils', 'Cardápio digital'], ['whatsapp', 'Pedidos pelo WhatsApp'], ['mapPin', 'Horários e localização'], ['chart', 'Mais clientes para o seu negócio']] as const)
                ).map(([icon, label]) => <li key={label}><Icon name={icon} size={30} /><span>{label}</span></li>)}
              </ul>
              <div className="rcta__actions">
                <a className="rbtn rbtn--gold rbtn--pill" href={wa()} {...ext}><Icon name="whatsapp" size={22} /> Quero um site como este</a>
                <a className="rbtn rbtn--line rbtn--pill" href="../#planos">Ver planos e preços</a>
              </div>
              <p className="rcta__price">
                {pro ? `${cfg.versionName}: ${cfg.priceLabel.toLowerCase()}.` : 'Site Expresso: R$ 500, pagamento único, pronto em até 5 dias úteis.'}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="dfoot dwrap rfoot">
        <span>{d.business} é uma empresa fictícia. Fotos: Unsplash.</span>
        <a href="../">Demonstração feita por Connect Dreams</a>
      </footer>

      {pro && count > 0 && !drawer && (
        <button type="button" className="rcartbar" onClick={() => setDrawer(true)}>
          <span className="rcartbar__count">{count}</span>
          Ver carrinho
          <strong>{brl(subtotal)}</strong>
        </button>
      )}
      {!pro && (
        <a className="dfloat" href={wa()} {...ext} aria-label="Falar no WhatsApp"><Icon name="message" size={26} /></a>
      )}
      {toast && <p className="rtoast" role="status">{toast}</p>}

      {open && (
        <ItemDialog
          item={open}
          onClose={() => setOpen(null)}
          onAdd={(line) => {
            store.addToCart(line);
            setOpen(null);
            flash(line.name + ' adicionado ao carrinho');
          }}
        />
      )}
      {drawer && <CartDrawer cfg={cfg} store={store} onClose={() => setDrawer(false)} />}
    </>
  );
}

function Features({ list }: { list: [IconName, string][] }) {
  return (
    <ul className="rfeatures">
      {list.map(([icon, label]) => <li key={label}><Icon name={icon} size={30} /><span>{label}</span></li>)}
    </ul>
  );
}

function SectionHead({ id, title, link, onLink }: { id: string; title: string; link?: [string, string]; onLink?: () => void }) {
  return (
    <div className="rhead2">
      <h2 id={id} className="rtitle rtitle--line">{title}</h2>
      {link && (
        <a className="rlink" href={link[0]} onClick={onLink ? (e) => { e.preventDefault(); onLink(); } : undefined}>
          {link[1]} <Icon name="arrowRight" size={16} />
        </a>
      )}
    </div>
  );
}

function DishCard({ it, pro, wa, onPick }: { it: MenuItem; pro: boolean; wa: (a?: string) => string; onPick: (i: MenuItem) => void }) {
  return (
    <article className="rdish">
      <div className="rdish__media">
        <img src={it.img} alt={it.name} loading="lazy" />
        {it.tag && <span className="rdish__tag"><Icon name="star" size={13} /> {it.tag}</span>}
        {it.options?.length ? <span className="rdish__opt">Personalizável</span> : null}
      </div>
      <div className="rdish__body">
        <div className="rdish__text">
          <h3 className="rdish__name">{it.name}</h3>
          <p className="rdish__desc">{it.desc}</p>
        </div>
        <div className="rdish__foot">
          <span className="rdish__price">{brl(it.price)}</span>
          {pro ? (
            <button type="button" className="rdish__add" onClick={() => onPick(it)} aria-label={'Adicionar ' + it.name}>
              <Icon name="plus" size={20} />
            </button>
          ) : (
            <a className="rdish__add" href={wa('Pedir ' + it.name)} {...ext} aria-label={'Pedir ' + it.name + ' pelo WhatsApp'}>
              <Icon name="whatsapp" size={18} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Página do cardápio: topo com foto, abas por categoria e cards com foto. */
function MenuPage({ cfg, pro, card }: { cfg: RestaurantConfig; pro: boolean; card: (i: MenuItem) => JSX.Element }) {
  const [cat, setCat] = useState('todos');
  const byId = (id: string) => cfg.menu.find((c) => c.id === id)!;
  const choose = (id: string) => {
    setCat(id);
    document.getElementById('rtabs')?.scrollIntoView({ block: 'start' });
  };
  // "Todos": uma linha por categoria, com até 3 cards; "Ver ..." abre a categoria inteira.
  const order = ['pratos', 'petiscos', 'sobremesas', 'bebidas'];

  return (
    <>
      <section className="rhero rhero--menu">
        <img className="rhero__photo" src={cfg.menuHero} alt="Carne na grelha com fumaça" />
        <div className="dwrap rhero__inner">
          <p className="rkicker rkicker--line">Nosso cardápio</p>
          <h1 className="rhero__title">Sabores que contam <em>histórias.</em></h1>
          <p className="rhero__lede">
            Pratos preparados com ingredientes selecionados, receitas de família e o verdadeiro sabor mineiro.
            {pro ? ' Toque em + para montar seu pedido, com entrega ou retirada.' : ' Toque no botão do prato para pedir pelo WhatsApp.'}
          </p>
          <Features list={[['leaf', 'Ingredientes frescos'], ['cloche', 'Receitas tradicionais'], ['gem', 'Qualidade em cada prato']]} />
        </div>
      </section>

      <div className="dwrap rmenu">
        <div className="rtabs" id="rtabs" role="group" aria-label="Categorias do cardápio">
          {[{ id: 'todos', name: 'Todos' }, ...cfg.menu].map((c) => (
            <button key={c.id} type="button" className={'rtab' + (cat === c.id ? ' is-on' : '')} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
              <Icon name={CAT_ICON[c.id] ?? 'utensils'} size={20} /> {c.name}
            </button>
          ))}
        </div>

        {cat === 'todos' ? (
          <div className="rblocks">
            {order.map((id) => {
              const c = byId(id);
              return (
                <section key={id} className="rblock" aria-labelledby={'cat-' + id}>
                  <SectionHead id={'cat-' + id} title={c.name} link={c.items.length > 3 ? ['#cardapio', id === 'pratos' ? 'Ver todos' : 'Ver ' + c.name.toLowerCase()] : undefined} onLink={() => choose(id)} />
                  <div className="rgrid rgrid--3">{c.items.slice(0, 3).map(card)}</div>
                </section>
              );
            })}
          </div>
        ) : (
          <section className="rblock" aria-labelledby={'cat-' + cat}>
            <SectionHead id={'cat-' + cat} title={byId(cat).name} link={['#cardapio', 'Ver todo o cardápio']} onLink={() => choose('todos')} />
            <div className="rgrid rgrid--3">{byId(cat).items.map(card)}</div>
          </section>
        )}
      </div>
    </>
  );
}
