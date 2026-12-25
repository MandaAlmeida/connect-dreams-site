import { useEffect, useReducer, useState, type FormEvent, type ReactNode } from 'react';
import { waLink } from '../../content';
import { Icon, type IconName } from '../../components/Icon';
import { AdminPanel } from '../booking/AdminPanel';
import { longDate, openDays, useBookings } from '../booking/store';
import { demoHref, demoMessage, type BookingConfig, type Demo, type DemoVersion, type Premium } from '../demos';
import { DemoBar, vars, type Go } from '../shared';
import { BookingPage, type Preset } from './BookingPage';
import { MapArt } from './MapArt';
import './barber.css';

const EXT = { target: '_blank', rel: 'noopener noreferrer' };
const IMG = '../demos/barbearia/';
const ADDRESS = ['Rua do Seu Negócio, 123', 'Centro, Sete Lagoas/MG'];
// Endereço fictício: os links abrem o Centro de Sete Lagoas. No site real, vão para a empresa.
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Centro%2C+Sete+Lagoas+MG';
const ROUTE = 'https://www.google.com/maps/dir/?api=1&destination=Centro%2C+Sete+Lagoas+MG';

type Props = { demo: Demo; v: DemoVersion; go: Go };
type Cta = { href: string; label: string; props: Record<string, string> };

/**
 * Demonstração da barbearia, em três telas:
 *   expresso            página única, agendamento pelo WhatsApp
 *   agendamento         a mesma página + tela de agendamento online (#agendar)
 *   painel              agenda do barbeiro
 */
export function BarberDemo({ demo: d, v, go }: Props) {
  const p = d.premium!;
  const cfg = d.booking!;
  const store = useBookings(d.id, cfg);
  const [preset, setPreset] = useState<Preset>({});
  const [, refresh] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    window.addEventListener('hashchange', refresh);
    return () => window.removeEventListener('hashchange', refresh);
  }, []);

  const online = v === 'agendamento';
  const hash = window.location.hash;
  const booking = online && hash === '#agendar';

  // Ao trocar de tela, a âncora só existe depois da renderização: rola até ela aqui.
  useEffect(() => {
    if (!hash) return;
    const id = requestAnimationFrame(() => {
      const el = document.getElementById(hash.slice(1));
      if (booking && !preset.date) window.scrollTo(0, 0);
      else if (booking) document.getElementById('passo-horario')?.scrollIntoView();
      else el?.scrollIntoView();
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking, v]);

  const shell = (children: ReactNode, track: string) => (
    <div className="dsite dsite--dark dsite--premium" style={vars(d)} data-track={'demo-' + d.id + track}>
      <DemoBar demo={d} v={v} go={go} />
      {children}
    </div>
  );

  if (v === 'painel') {
    return shell(
      <AdminPanel cfg={cfg} store={store} business={d.business} siteHref={demoHref(d.id, false, 'agendamento') + '#agendar'} />,
      '-painel',
    );
  }

  const wa = (action?: string) => waLink(demoMessage(d, action, v));
  const cta: Cta = online
    ? { href: '#agendar', label: d.hero.cta, props: {} }
    : { href: wa(d.hero.cta), label: d.hero.cta, props: EXT };

  return shell(
    <>
      <Header p={p} online={online} booking={booking} cta={cta} wa={wa('Falar no WhatsApp')} />

      {booking ? (
        <main id="agendar">
          <BookingPage cfg={cfg} store={store} icons={p.serviceIcons} preset={preset} panelHref={demoHref(d.id, false, 'painel')} />
        </main>
      ) : (
        <main>
          <Hero d={d} p={p} cta={cta} wa={wa('Falar no WhatsApp')} />
          <Services
            d={d}
            p={p}
            link={(i) =>
              online
                ? { href: '#agendar', onClick: () => setPreset({ serviceId: cfg.services[i].id }) }
                : { href: wa('Agendar ' + d.services[i].name), ...EXT }
            }
          />
          <HowTo online={online} staff={cfg.staffLabel} cta={cta} />
          <Story p={p} />
          <Gallery p={p} />
          {online ? <VisitOnline d={d} p={p} cfg={cfg} onPick={setPreset} /> : <VisitExpress d={d} cta={cta} />}
          <Final wa={wa()} />
        </main>
      )}

      <footer className="bfoot bwrap">
        <span>{d.business} é uma empresa fictícia.</span>
        <span>Demonstração feita por <a href="../">Connect Dreams</a></span>
      </footer>

      <a className="dfloat" href={wa()} {...EXT} aria-label="Falar no WhatsApp">
        <Icon name="whatsapp" size={28} />
      </a>
    </>,
    online ? '-agendamento' : '',
  );
}

function Header({ p, online, booking, cta, wa }: { p: Premium; online: boolean; booking: boolean; cta: Cta; wa: string }) {
  const [open, setOpen] = useState(false);
  const items = [
    { href: '#inicio', label: 'Início', on: !booking },
    { href: '#servicos', label: 'Serviços' },
    { href: online ? '#agendar' : '#como-agendar', label: 'Agendar', on: booking },
    { href: '#sobre', label: 'Sobre' },
    { href: '#galeria', label: 'Galeria' },
    { href: '#local', label: 'Contato' },
  ];
  return (
    <header className={'bhead' + (open ? ' is-open' : '')} id={booking ? undefined : 'inicio'}>
      <div className="bwrap bhead__inner">
        <a className="blogo" href="#inicio">
          {booking && <Icon name="scissors" size={34} />}
          <span>
            <strong>{p.brand[0]}</strong>
            <small>{p.brand[1]}</small>
          </span>
        </a>
        <button type="button" className="bhead__menu" aria-expanded={open} aria-controls="bnav" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'x' : 'menu'} size={24} />
        </button>
        <nav id="bnav" className="bnav" aria-label="Seções da demonstração">
          {items.map((i) => (
            <a key={i.label} href={i.href} aria-current={i.on ? 'page' : undefined} onClick={() => setOpen(false)}>{i.label}</a>
          ))}
        </nav>
        {booking ? (
          <a className="bbtn bbtn--sm" href={wa} {...EXT}><Icon name="whatsapp" size={20} /> Falar no WhatsApp</a>
        ) : (
          <a className="bbtn bbtn--sm" href={cta.href} {...cta.props}><Icon name="calendarDays" size={20} /> {cta.label}</a>
        )}
      </div>
    </header>
  );
}

function Hero({ d, p, cta, wa }: { d: Demo; p: Premium; cta: Cta; wa: string }) {
  return (
    <section className="bhero">
      <div className="bwrap bhero__inner">
        <div className="bhero__copy">
          <p className="bkicker">{d.hero.kicker}</p>
          <h1 className="bhero__title">{p.heroTitle[0]} <em>{p.heroTitle[1]}</em></h1>
          <p className="bhero__lede">{d.hero.lede}</p>
          <div className="bactions">
            <a className="bbtn" href={cta.href} {...cta.props}><Icon name="calendarDays" size={22} /> {cta.label}</a>
            <a className="bbtn bbtn--ghost" href={wa} {...EXT}><Icon name="whatsapp" size={20} /> Falar no WhatsApp</a>
          </div>
          <Features items={p.features} />
        </div>
        <div className="bhero__media">
          <img src={p.hero.src} alt={p.hero.alt} width={1308} height={1034} />
          <div className="brating">
            <p><span className="bstars" aria-hidden="true">★★★★★</span> <strong aria-label={`Nota ${p.rating.value} de 5`}>{p.rating.value}</strong></p>
            <small>{p.rating.count} (exemplo)</small>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Linha de ícones com divisórias, usada no topo, no contato e na chamada final. */
function Features({ items, center }: { items: { icon: IconName; label: string }[]; center?: boolean }) {
  return (
    <ul className={'bfeats' + (center ? ' bfeats--center' : '')}>
      {items.map((f) => (
        <li key={f.label}><Icon name={f.icon} size={28} /> <span>{f.label}</span></li>
      ))}
    </ul>
  );
}

function Services({ d, p, link }: { d: Demo; p: Premium; link: (i: number) => { href: string; onClick?: () => void } }) {
  const best = 2; // "Corte + barba"
  return (
    <section id="servicos" className="bsection bwrap" aria-labelledby="servicos-t">
      <div className="bsection__head">
        <div>
          <p className="bkicker">Nossos serviços</p>
          <h2 id="servicos-t" className="btitle">{d.servicesTitle}</h2>
        </div>
        <p>Cortes clássicos, modernos e cuidados com a barba, do jeito que você precisa.</p>
      </div>
      <ul className="bservices">
        {d.services.map((s, i) => (
          <li key={s.name} className="bcard bservice">
            <span className="bservice__icon"><Icon name={p.serviceIcons[i]} size={26} /></span>
            <h3>{s.name}</h3>
            <p className="bservice__text">{s.detail}</p>
            <p className="bservice__price">{s.price} {i === best && <span className="btag">Mais escolhido</span>}</p>
            <a className={'bbtn bbtn--pill' + (i === best ? '' : ' bbtn--line')} {...link(i)} aria-label={'Agendar ' + s.name}>Agendar</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HowTo({ online, staff, cta }: { online: boolean; staff: string; cta: Cta }) {
  const steps: { icon: IconName; label: string }[] = [
    { icon: 'calendarDays', label: 'Escolha o serviço' },
    { icon: 'user', label: `Defina o ${staff}` },
    { icon: 'clock', label: 'Selecione o horário' },
    { icon: 'check', label: 'Confirme' },
  ];
  return (
    <section id="como-agendar" className="bsection bwrap bhow" aria-labelledby="como-t">
      <img className="bhow__img" src={IMG + 'cadeira.jpg'} alt="Cadeira de couro preto diante da bancada da barbearia" loading="lazy" width={948} height={590} />
      <div>
        <p className="bkicker bkicker--line">{online ? 'Agende online' : 'Agende pelo WhatsApp'}</p>
        <h2 id="como-t" className="btitle">Marque seu horário em poucos cliques.</h2>
        <p className="blede">
          Escolha o serviço, o {staff} e o melhor horário para você.{' '}
          {online ? 'É rápido, prático e a confirmação é na hora.' : 'É rápido, prático e a confirmação chega na conversa.'}
        </p>
        <ol className="bsteps">
          {steps.map((s, i) => (
            <li key={s.label}>
              <span className="bsteps__icon"><Icon name={s.icon} size={22} /></span>
              <span><b>{i + 1}.</b> {s.label}</span>
            </li>
          ))}
        </ol>
        <a className="bbtn" href={cta.href} {...cta.props}><Icon name="calendarDays" size={22} /> Agendar agora</a>
      </div>
    </section>
  );
}

function Story({ p }: { p: Premium }) {
  return (
    <section id="sobre" className="bsection bwrap bstory" aria-labelledby="sobre-t">
      <div>
        <p className="bkicker bkicker--line">Sobre</p>
        <h2 id="sobre-t" className="btitle">{p.story.title[0]} <em>{p.story.title[1]}</em></h2>
        {p.story.text.map((t) => <p key={t} className="blede">{t}</p>)}
        <ul className="bstats">
          {p.story.stats.map((s) => <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>)}
        </ul>
      </div>
      <img src={p.story.src} alt={p.story.alt} loading="lazy" width={1400} height={930} />
    </section>
  );
}

function Gallery({ p }: { p: Premium }) {
  return (
    <section id="galeria" className="bsection bwrap" aria-labelledby="galeria-t">
      <p className="bkicker bkicker--line">Galeria</p>
      <h2 id="galeria-t" className="btitle">Nossos <em>cortes</em></h2>
      <ul className="bgallery">
        {p.gallery.map((g) => <li key={g.src}><img src={g.src} alt={g.alt} loading="lazy" /></li>)}
      </ul>
    </section>
  );
}

/** Contato do Site Expresso: mapa, horário de funcionamento e chamada para o WhatsApp. */
function VisitExpress({ d, cta }: { d: Demo; cta: Cta }) {
  return (
    <section id="local" className="bvisit" aria-labelledby="local-t">
      <div className="bwrap bvisit__inner">
        <div className="bframe bplace">
          <div className="bplace__head">
            <Icon name="mapPin" size={36} />
            <h2 id="local-t">Nossa localização</h2>
            <span>Visite a Dom Corte</span>
          </div>
          <div className="bplace__map">
            <MapArt theme="light" />
            <div className="bplace__card">
              <strong>{d.business}</strong>
              <span>{ADDRESS[0]}, {ADDRESS[1]}</span>
              <a href={MAPS} {...EXT}>Ver no Google Maps</a>
            </div>
          </div>
          <div className="bplace__addr">
            <Icon name="mapPin" size={28} />
            <p>{ADDRESS[0]}<br />{ADDRESS[1]}</p>
            <a className="bbtn bbtn--xs bbtn--line" href={ROUTE} {...EXT}><Icon name="navigation" size={16} /> Traçar rota</a>
          </div>
          <h3 className="bplace__hours-t"><Icon name="clock" size={28} /> Horário de funcionamento</h3>
          <ul className="bplace__hours">
            {d.hours.map((h) => (
              <li key={h.days}>
                <Icon name="calendar" size={16} /> <span>{h.days}</span>
                <strong className={h.time === 'Fechado' ? 'is-closed' : ''}>{h.time}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="bkicker bkicker--line">{d.business}</p>
          <p className="btitle bvisit__title">Estilo, cuidado e atendimento <em className="is-italic">premium.</em></p>
          <p className="blede">Mais do que um corte, uma experiência completa. Conheça nossos serviços e agende seu horário, do seu jeito.</p>
          <Features
            center
            items={[
              { icon: 'scissors', label: 'Cortes modernos' },
              { icon: 'beard', label: 'Barba completa' },
              { icon: 'crown', label: 'Profissionais experientes' },
              { icon: 'armchair', label: 'Ambiente exclusivo' },
            ]}
          />
          <div className="bactions">
            <a className="bbtn bbtn--glow" href={cta.href} {...cta.props}><Icon name="calendarDays" size={24} /> Agendar agora <Icon name="arrowRight" size={22} /></a>
            <a className="bbtn bbtn--line" href="#servicos">Conhecer serviços</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Contato da versão com agendamento: horários, agendamento rápido e mapa. */
function VisitOnline({ d, p, cfg, onPick }: { d: Demo; p: Premium; cfg: BookingConfig; onPick: (x: Preset) => void }) {
  const [days] = useState(() => openDays(cfg, 14));
  const [pick, setPick] = useState({ serviceId: '', staffId: '', date: '' });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onPick({ serviceId: pick.serviceId || undefined, staffId: pick.staffId || undefined, date: pick.date || days[0] });
    window.location.hash = 'agendar';
  };
  const field = (key: keyof typeof pick, icon: IconName, label: string, empty: string, options: [string, string][]) => (
    <label className="bselect">
      <Icon name={icon} size={28} />
      <span>{label}</span>
      <select value={pick[key]} onChange={(e) => setPick({ ...pick, [key]: e.target.value })}>
        <option value="">{empty}</option>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <Icon name="chevronDown" size={20} />
    </label>
  );
  return (
    <section id="local" className="bsection bwrap" aria-labelledby="local-t">
      <div className="bquick">
        <div>
          <p className="bkicker bkicker--line">{d.business}</p>
          <h2 id="local-t" className="btitle">Horários, endereço e <em className="is-italic">agendamento</em></h2>
          <p className="blede">Escolha o melhor horário, agende online e venha viver a experiência Dom Corte.</p>
          <ul className="bhours">
            {d.hours.map((h) => (
              <li key={h.days}><Icon name="calendarDays" size={24} /> <span>{h.days}</span> <strong>{h.time}</strong></li>
            ))}
            <li>
              <Icon name="mapPin" size={26} />
              <span>{ADDRESS[0]}<br />{ADDRESS[1]}</span>
              <a className="bbtn bbtn--xs bbtn--ghost" href={ROUTE} {...EXT}><Icon name="navigation" size={16} /> Traçar rota</a>
            </li>
          </ul>
        </div>
        <div className="bframe bquick__card">
          <form onSubmit={submit}>
            <div className="bquick__head">
              <Icon name="calendarDays" size={36} />
              <div>
                <h3>Agende seu horário</h3>
                <p>Rápido, prático e sem filas.</p>
              </div>
            </div>
            {field('serviceId', 'scissors', 'Serviço', 'Selecione o serviço', cfg.services.map((s) => [s.id, s.name]))}
            {field('staffId', 'user', 'Profissional', `Escolha o ${cfg.staffLabel}`, cfg.staff.map((s) => [s.id, s.name]))}
            {field('date', 'calendar', 'Data', 'Selecione a data', days.map((x) => [x, longDate(x)]))}
            <button type="submit" className="bbtn"><Icon name="calendar" size={22} /> Ver horários disponíveis <Icon name="arrowRight" size={18} /></button>
          </form>
          <img src={IMG + 'poltrona.jpg'} alt="" loading="lazy" />
        </div>
      </div>

      <div className="bmap">
        <MapArt theme="dark" />
        <div className="bmap__card">
          <img src={IMG + 'fachada.jpg'} alt="Fachada da Dom Corte à noite" loading="lazy" width={306} height={258} />
          <div>
            <h3>{d.business}</h3>
            <p>{ADDRESS[0]}<br />{ADDRESS[1]}</p>
            <p><span className="bstars" aria-hidden="true">★</span> <strong>{p.rating.value}</strong> ({p.rating.count}, exemplo)</p>
          </div>
          <a className="bbtn bbtn--xs bbtn--ghost" href={MAPS} {...EXT}><Icon name="mapPin" size={18} /> Ver no Google Maps <Icon name="arrowUpRight" size={16} /></a>
        </div>
      </div>
    </section>
  );
}

function Final({ wa }: { wa: string }) {
  return (
    <section className="bwrap bfinal" aria-labelledby="final-t">
      <div className="bframe bfinal__split">
        <img src={IMG + 'telas.jpg'} alt="O site da Dom Corte aberto em um notebook e em um celular" loading="lazy" width={1265} height={893} />
        <div>
          <h2 id="final-t" className="btitle">Pronto para ter um <em>site assim?</em></h2>
          <p className="blede">Um site profissional, moderno e com agendamento online, que facilita a vida do seu cliente e organiza a rotina da sua barbearia.</p>
          <Features
            center
            items={[
              { icon: 'calendarDays', label: 'Agendamento online' },
              { icon: 'devices', label: '100% responsivo' },
              { icon: 'growth', label: 'Mais organização e clientes' },
            ]}
          />
          <div className="bactions">
            <a className="bbtn bbtn--pill" href={wa} {...EXT}><Icon name="whatsapp" size={24} /> Quero um site assim</a>
            <a className="bbtn bbtn--pill bbtn--line" href="../#planos">Ver planos e preços</a>
          </div>
        </div>
      </div>
    </section>
  );
}
