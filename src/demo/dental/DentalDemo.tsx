import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import '@fontsource-variable/noto-sans';
import '@fontsource-variable/noto-serif/wght-italic.css';
import { waLink } from '../../content';
import { Icon, type IconName } from '../../components/Icon';
import { useBookings } from '../booking/store';
import { demoHref, demoMessage, type BookingConfig, type Demo, type DemoVersion, type DentalConfig } from '../demos';
import { DemoBar, vars, type Go } from '../shared';
import { DentalBooking } from './DentalBooking';
import { DentalPanel } from './DentalPanel';
import { Modal } from './Modal';
import './dental.css';

const EXT = { target: '_blank', rel: 'noopener noreferrer' };
const IMG = '../demos/odonto/';
const ADDRESS = ['Rua do Seu Negócio, 123', 'Centro, Sete Lagoas/MG'];
// Endereço fictício: o link abre o Centro de Sete Lagoas. No site real, vai para a clínica.
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Centro%2C+Sete+Lagoas+MG';

type Link = { href: string; target?: string; rel?: string; onClick?: () => void };

export function Logo({ brand, href }: { brand: [string, string]; href: string }) {
  return (
    <a className="ologo" href={href}>
      <Icon name="tooth" size={44} style={{ strokeWidth: 1.5 }} />
      <span><strong>{brand[0]}</strong><small>{brand[1]}</small></span>
    </a>
  );
}

/**
 * Demonstração da clínica odontológica:
 *   expresso      página única, consulta marcada pelo WhatsApp
 *   agendamento   a mesma página + agendamento online (#agendar)
 *   painel        sistema da clínica: agenda, pacientes, financeiro etc.
 */
export function DentalDemo({ demo: d, v, go }: { demo: Demo; v: DemoVersion; go: Go }) {
  const c = d.dental!;
  const cfg = d.booking!;
  const store = useBookings(d.id, cfg);
  const [serviceId, setServiceId] = useState<string>();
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
    if (!hash || v === 'painel') return;
    const id = requestAnimationFrame(() => {
      if (booking) window.scrollTo(0, 0);
      else document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking, v]);

  const shell = (children: ReactNode, track: string) => (
    <div className="dsite dsite--light dsite--odonto" style={vars(d)} data-track={'demo-' + d.id + track}>
      <DemoBar demo={d} v={v} go={go} />
      {children}
    </div>
  );

  if (v === 'painel') {
    return shell(<DentalPanel demo={d} store={store} siteHref={demoHref(d.id, false, 'agendamento')} />, '-painel');
  }

  const wa = (action?: string) => waLink(demoMessage(d, action, v));
  const book = (service?: string, label?: string): Link =>
    online
      ? { href: '#agendar', onClick: () => setServiceId(service) }
      : { href: wa(label ? 'Agendar ' + label : d.hero.cta), ...EXT };
  const whats: Link = { href: wa('Falar no WhatsApp'), ...EXT };

  return shell(
    <>
      <Header d={d} c={c} booking={booking} book={book()} whats={whats} />
      {booking ? (
        <DentalBooking cfg={cfg} store={store} initialService={serviceId} panelHref={demoHref(d.id, false, 'painel')} />
      ) : (
        <main>
          <Hero d={d} c={c} online={online} book={book()} whats={whats} />
          <Treatments c={c} book={book} />
          <About />
          <Team cfg={cfg} c={c} book={book} />
          <Reviews c={c} />
          <Contact d={d} book={book()} whats={whats} />
          <Offer online={online} wa={wa('Quero um site para minha clínica')} />
        </main>
      )}
      <footer className="ofoot owrap">
        <span>{d.business} é uma empresa fictícia. Profissionais, CROs e avaliações são exemplos.</span>
        <span>Demonstração feita por <a href="../">Connect Dreams</a></span>
      </footer>
      <a className="dfloat" {...whats} aria-label="Falar no WhatsApp"><Icon name="whatsapp" size={28} /></a>
    </>,
    online ? '-agendamento' : '',
  );
}

function Header({ d, c, booking, book, whats }: { d: Demo; c: DentalConfig; booking: boolean; book: Link; whats: Link }) {
  const [open, setOpen] = useState(false);
  const items = [
    ['#inicio', 'Início'], ['#tratamentos', 'Tratamentos'], ['#sobre', 'Sobre'],
    ['#equipe', 'Equipe'], ['#depoimentos', 'Depoimentos'], ['#contato', 'Contato'],
  ];
  return (
    <header id={booking ? undefined : 'inicio'}>
      <div className="otop">
        <div className="owrap otop__inner">
          <span><Icon name="mapPin" size={16} /> {ADDRESS.join(' – ')}</span>
          <span className="otop__hours"><Icon name="clock" size={16} /> Seg a Sex: {d.hours[0].time} <i aria-hidden="true">|</i> Sáb: {d.hours[1].time}</span>
          <a {...whats} aria-label="Falar no WhatsApp"><Icon name="whatsapp" size={18} /></a>
        </div>
      </div>
      <div className={'ohead' + (open ? ' is-open' : '')}>
        <div className="owrap ohead__inner">
          <Logo brand={c.brand} href="#inicio" />
          <nav id="onav" className="onav" aria-label="Seções da demonstração">
            {items.map(([href, label], i) => (
              <a key={href} href={href} aria-current={i === 0 && !booking ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>
            ))}
          </nav>
          {booking
            ? <a className="obtn obtn--sm" {...whats}><Icon name="whatsapp" size={18} /> Tirar dúvidas</a>
            : <a className="obtn obtn--sm" {...book}><Icon name="calendarDays" size={18} /> {d.hero.cta}</a>}
          <button type="button" className="ohead__menu" aria-expanded={open} aria-controls="onav" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'x' : 'menu'} size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}

// Recorte da foto acompanhando a curva do design (coordenadas do viewBox 586 x 378).
const WAVE = 'M39 0C9 36-3 78 6 126C16 178 48 212 66 256C82 298 84 338 74 378';

function Hero({ d, c, online, book, whats }: { d: Demo; c: DentalConfig; online: boolean; book: Link; whats: Link }) {
  const feats: [IconName, string][] = [
    ['shield', 'Profissionais especializados'], ['gem', 'Estrutura moderna'],
    ['heart', 'Atendimento humanizado'], ['star', 'Cuidado em cada detalhe'],
  ];
  return (
    <section className="ohero">
      <div className="ohero__media">
        <svg className="ohero__photo" viewBox="0 0 586 378" role="img" aria-label="Paciente sorrindo na cadeira do dentista">
          <defs><clipPath id="oclip"><path d={WAVE + 'H586V0Z'} /></clipPath></defs>
          <image href={IMG + 'topo.jpg'} width="586" height="378" clipPath="url(#oclip)" />
          <path d={WAVE} fill="none" stroke="var(--d-accent)" strokeWidth="3" />
        </svg>
        <img className="ohero__mobile" src={IMG + 'topo-celular.jpg'} alt="Paciente sorrindo na cadeira do dentista" width={950} height={855} />
        <div className="oquick">
          <p className="oquick__title"><Icon name="calendarDays" size={32} /> <strong>{online ? 'Agende sua consulta online' : 'Agende pelo WhatsApp'}</strong></p>
          <ul>
            {['Escolha o tratamento', 'Defina o melhor horário', online ? 'Confirmação na hora' : 'Confirmação na conversa'].map((t) => (
              <li key={t}><Icon name="check" size={14} /> {t}</li>
            ))}
          </ul>
          <a className="obtn obtn--sm" {...book}>Agendar agora <Icon name="arrowRight" size={18} /></a>
        </div>
      </div>
      <div className="owrap ohero__inner">
        <div className="ohero__copy">
          <p className="okicker">{d.hero.kicker}</p>
          <h1>{c.heroTitle[0]} <em>{c.heroTitle[1]}</em></h1>
          <p className="ohero__lede">{d.hero.lede}</p>
          <div className="oactions">
            <a className="obtn" {...book}><Icon name="calendarDays" size={20} /> {d.hero.cta}</a>
            <a className="obtn obtn--line" {...whats}><Icon name="whatsapp" size={20} /> Falar no WhatsApp</a>
          </div>
          <ul className="ofeats">
            {feats.map(([icon, label]) => <li key={label}><Icon name={icon} size={26} style={{ strokeWidth: 1.6 }} /> {label}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Treatments({ c, book }: { c: DentalConfig; book: (service: string, label: string) => Link }) {
  return (
    <section id="tratamentos" className="osection owrap" aria-labelledby="trat-t">
      <p className="okicker">Nossos tratamentos</p>
      <h2 id="trat-t" className="otitle">Soluções completas para a saúde do seu sorriso</h2>
      <p className="olede">Do cuidado preventivo aos tratamentos mais avançados, tudo em um só lugar.</p>
      <ul className="otreats">
        {c.treatments.map((t) => (
          <li key={t.name}>
            <a className="otreat" {...book(t.serviceId, t.name)} aria-label={`Agendar ${t.name}`}>
              <span className="otreat__icon"><Icon name={t.icon} size={38} style={{ strokeWidth: 1.5 }} /></span>
              <span className="otreat__text"><b>{t.name}</b><small>{t.text}</small></span>
              <span className="ogo"><Icon name="arrowRight" size={16} /></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function About() {
  const stats: [IconName, string, string][] = [
    ['users', '+3.000', 'pacientes atendidos'], ['calendarDays', '15 anos', 'de experiência'], ['award', 'Avaliação 4,9', 'no Google (exemplo)'],
  ];
  return (
    <section id="sobre" className="osection owrap oabout" aria-labelledby="sobre-t">
      <img src={IMG + 'clinica.jpg'} alt="Recepção da clínica, com balcão de mármore, poltronas e o logo Odonto Lagoa iluminado" loading="lazy" width={1130} height={500} />
      <div>
        <p className="okicker">Sobre a clínica</p>
        <h2 id="sobre-t" className="otitle">Cuidado, tecnologia e confiança para você</h2>
        <p className="olede">A Odonto Lagoa é uma clínica especializada em oferecer tratamentos odontológicos completos, com equipe qualificada, ambiente acolhedor e foco total na sua saúde e bem-estar.</p>
        <ul className="ostats">
          {stats.map(([icon, value, label]) => (
            <li key={label}><Icon name={icon} size={30} style={{ strokeWidth: 1.6 }} /> <span><b>{value}</b>{label}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Team({ cfg, c, book }: { cfg: BookingConfig; c: DentalConfig; book: (service?: string, label?: string) => Link }) {
  const [open, setOpen] = useState(''); // id do profissional ou 'todos'
  const shown = cfg.staff.filter((s) => open === 'todos' || s.id === open);
  return (
    <section id="equipe" className="osection owrap" aria-labelledby="equipe-t">
      <div className="osection__head">
        <div>
          <p className="okicker">Nossa equipe</p>
          <h2 id="equipe-t" className="otitle">Profissionais que cuidam do seu sorriso</h2>
          <p className="olede">Uma equipe experiente, atualizada e comprometida com o seu bem-estar.</p>
        </div>
        <button type="button" className="obtn obtn--line obtn--sm" onClick={() => setOpen('todos')}>Conheça a equipe <Icon name="arrowRight" size={18} /></button>
      </div>
      <ul className="oteam">
        {cfg.staff.map((s) => (
          <li key={s.id}>
            <img src={s.photo} alt="" loading="lazy" width={324} height={324} />
            <div>
              <h3>{s.name}</h3>
              <p>{s.role}</p>
              <p>{c.team[s.id].cro}</p>
              <button type="button" className="obtn obtn--line obtn--xs" onClick={() => setOpen(s.id)} aria-label={'Ver perfil de ' + s.name}>Ver perfil <Icon name="arrowRight" size={14} /></button>
            </div>
          </li>
        ))}
      </ul>
      {open && (
        <Modal title={open === 'todos' ? 'Nossa equipe' : 'Perfil profissional'} onClose={() => setOpen('')}>
          <ul className="oprofiles">
            {shown.map((s) => {
              const t = c.team[s.id];
              return (
                <li key={s.id}>
                  <img src={s.photo} alt="" width={88} height={88} />
                  <div>
                    <h3>{s.name}</h3>
                    <p className="ohint">{s.role} · {t.cro}</p>
                    <p>{t.bio}</p>
                    <p className="otags">{t.tags.map((x) => <span key={x}>{x}</span>)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <a className="obtn" {...book()} onClickCapture={() => setOpen('')}><Icon name="calendarDays" size={20} /> Agendar consulta</a>
        </Modal>
      )}
    </section>
  );
}

function Reviews({ c }: { c: DentalConfig }) {
  const track = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = track.current!;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
    const end = el.scrollWidth - el.clientWidth;
    // No fim, volta ao começo (e vice-versa).
    const left = dir > 0 ? (el.scrollLeft >= end - 4 ? 0 : el.scrollLeft + step) : el.scrollLeft <= 4 ? end : el.scrollLeft - step;
    el.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <section id="depoimentos" className="owrap owrap--wide" aria-labelledby="dep-t">
      <div className="oreviews">
        <div className="oreviews__head">
          <h2 id="dep-t" className="otitle">O que nossos pacientes dizem</h2>
          <p className="olede">Depoimentos de exemplo. No seu site entram os dos seus pacientes.</p>
        </div>
        <ul ref={track} className="oreviews__track" tabIndex={0} aria-label="Depoimentos">
          {c.reviews.map((r) => (
            <li key={r.name}>
              <div className="oreview__who">
                <Avatar name={r.name} photo={r.photo} size={48} />
                <p><b>{r.name}</b><span className="ostars" role="img" aria-label="5 de 5 estrelas">★★★★★</span></p>
              </div>
              <p>“{r.text}”</p>
            </li>
          ))}
        </ul>
        <div className="oreviews__nav">
          <button type="button" className="oicon" onClick={() => move(-1)} aria-label="Depoimento anterior"><Icon name="chevronRight" size={20} style={{ transform: 'scaleX(-1)' }} /></button>
          <button type="button" className="oicon" onClick={() => move(1)} aria-label="Próximo depoimento"><Icon name="chevronRight" size={20} /></button>
        </div>
      </div>
    </section>
  );
}

function Contact({ d, book, whats }: { d: Demo; book: Link; whats: Link }) {
  return (
    <section id="contato" className="owrap owrap--wide" aria-labelledby="contato-t">
      <div className="ocontact">
        <div>
          <h2 id="contato-t" className="otitle">Agende sua consulta</h2>
          <p>Entre em contato, tire suas dúvidas ou faça seu agendamento.</p>
          <a className="obtn obtn--white" {...book}><Icon name="calendarDays" size={20} /> {d.hero.cta}</a>
          <a className="obtn obtn--clear" {...whats}><Icon name="whatsapp" size={20} /> Falar no WhatsApp</a>
        </div>
        <ul className="ocontact__list">
          <li><Icon name="mapPin" size={22} /> <span>{ADDRESS[0]}<br />{ADDRESS[1]}</span></li>
          <li><Icon name="clock" size={22} /> <span>Seg a Sex: {d.hours[0].time}<br />Sáb: {d.hours[1].time}</span></li>
          <li><Icon name="phone" size={22} /> <span>(31) 9 9999-0000</span></li>
          <li><Icon name="mail" size={22} /> <span>contato@odontolagoa.com.br</span></li>
        </ul>
        <div className="omap">
          <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa ilustrativo com a localização da clínica">
            <rect width="400" height="180" fill="#e9edf0" />
            <g transform="rotate(-24 200 90)" stroke="#fff" strokeWidth="5">
              {[-120, -75, -30, 15, 60, 105, 150, 195, 240, 285].map((y) => <path key={y} d={`M-100 ${y}H500`} />)}
              {[-60, 0, 60, 120, 180, 240, 300, 360, 420].map((x) => <path key={x} d={`M${x} -200V400`} />)}
              <path d="M-100 118H500M236 -200V400" stroke="#fbe3a2" strokeWidth="12" />
            </g>
            <path d="M210 96c-6-15-22-22-22-39a22 22 0 0 1 44 0c0 17-16 24-22 39Z" fill="#00695f" /><circle cx="210" cy="57" r="8" fill="#fff" />
          </svg>
          <a className="obtn obtn--white obtn--xs" href={MAPS} {...EXT}>Ver no Google Maps <Icon name="arrowRight" size={14} /></a>
        </div>
      </div>
    </section>
  );
}

/** Oferta da Connect Dreams para quem está vendo o modelo (não faz parte do site da clínica). */
function Offer({ online, wa }: { online: boolean; wa: string }) {
  return (
    <section className="owrap owrap--wide" aria-labelledby="oferta-t">
      <div className="ooffer">
        <img src={IMG + 'oferta.jpg'} alt="O site da Odonto Lagoa aberto em um notebook e em um celular" loading="lazy" width={1908} height={1230} />
        <div className="ooffer__copy">
          <p className="ooffer__pill"><Icon name="monitor" size={20} /> Modelo de Site</p>
          <h2 id="oferta-t">Tenha um site profissional para sua <em>clínica odontológica</em></h2>
          <p className="ooffer__text">{online ? 'Moderno, responsivo e pronto para agendamentos online.' : 'Moderno, responsivo e pronto para receber agendamentos pelo WhatsApp.'}</p>
          <div className="ooffer__actions">
            <a className="ooffer__btn" href={wa} {...EXT}>Saiba mais <Icon name="chevronRight" size={20} /></a>
            <a className="ooffer__link" href="../#planos">Ver planos e preços</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Foto redonda ou as iniciais, quando não há foto. */
export function Avatar({ name, photo, size }: { name: string; photo?: string; size: number }) {
  const parts = name.replace(/^Dra?\.\s/, '').split(' ');
  const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  return (
    <span className="oavatar" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {photo ? <img src={photo} alt="" width={size} height={size} loading="lazy" /> : initials}
    </span>
  );
}
