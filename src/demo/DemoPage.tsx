import { useEffect, useState, type CSSProperties } from 'react';
import { waLink } from '../content';
import { Icon } from '../components/Icon';
import { BarberDemo } from './barber/BarberDemo';
import { DentalDemo } from './dental/DentalDemo';
import { GarageDemo } from './garage/GarageDemo';
import { RestaurantDemo } from './restaurant/RestaurantDemo';
import { DEMOS, demoHref, demoMessage, proOf, demoPhoto, type Demo, type DemoVersion } from './demos';
import { DemoBar, vars, type Go } from './shared';

type Route = { id: string | null; v: DemoVersion };
const readRoute = (): Route => {
  const q = new URLSearchParams(window.location.search);
  const v = q.get('v');
  return { id: q.get('s'), v: v === 'agendamento' || v === 'pedidos' || v === 'painel' ? v : 'expresso' };
};

export function DemoPage() {
  const [route, setRoute] = useState(readRoute);

  // Trocar de segmento/versão sem recarregar, mantendo o botão "voltar" do navegador funcionando.
  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  const demo = DEMOS.find((d) => d.id === route.id);
  // Só aceita a versão pedida se a demo tiver essa versão.
  const pro = demo ? proOf(demo) : null;
  const v: DemoVersion = pro && (route.v === pro.v || route.v === 'painel') ? route.v : 'expresso';

  useEffect(() => {
    document.title = demo
      ? `Demonstração: ${v === 'painel' ? 'painel' : 'site'} para ${demo.segment.toLowerCase()} | Connect Dreams`
      : 'Demonstrações de sites por segmento | Connect Dreams';
    window.scrollTo(0, 0);
  }, [demo, v]);

  const go: Go = (next, nv = 'expresso') => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, '', demoHref(next, false, nv));
    setRoute({ id: next, v: nv });
  };

  if (!demo) return <Chooser go={go} />;
  if (demo.restaurant) return <RestaurantDemo demo={demo} v={v} go={go} />;
  if (demo.dental && demo.booking) return <DentalDemo demo={demo} v={v} go={go} />;
  if (demo.garage && demo.booking) return <GarageDemo demo={demo} v={v} go={go} />;
  if (demo.premium && demo.booking) return <BarberDemo demo={demo} v={v} go={go} />;
  return <DemoSite demo={demo} go={go} />;
}

function Chooser({ go }: { go: Go }) {
  return (
    <>
      <DemoBar go={go} />
      <main className="chooser" data-track="demo-lista">
        <p className="chooser__kicker">Demonstrações por segmento</p>
        <h1 className="chooser__title">Veja como ficaria o site do seu negócio.</h1>
        <p className="chooser__lede">
          Modelos de site com empresas fictícias. Teste também a versão completa de cada um: agendamento, pedidos, reservas, loja de peças e o painel do dono. O seu é feito com o seu nome, suas fotos, seus serviços e seus preços.
        </p>
        <ul className="chooser__grid">
          {DEMOS.map((d) => {
            const pro = proOf(d);
            const photo = demoPhoto(d);
            return (
            <li key={d.id}>
              <a className="chooser__card" href={demoHref(d.id, false)} onClick={go(d.id)} style={{ ...vars(d), ...(photo ? { '--d-photo': `url(${photo})` } : {}) } as CSSProperties}>
                <span className="chooser__swatch" aria-hidden="true">{d.business}</span>
                <span className="chooser__name">{d.segment}</span>
                <span className="chooser__text">{d.tagline}</span>
                <span className="chooser__go">Ver Site Expresso <Icon name="arrowRight" size={16} /></span>
              </a>
              {pro && (
                <a className="chooser__pro" href={demoHref(d.id, false, pro.v)} onClick={go(d.id, pro.v)}>
                  <Icon name={pro.icon} size={16} /> {pro.cta}
                </a>
              )}
            </li>
            );
          })}
        </ul>
        <p className="chooser__back"><a href="../">← Voltar para o site da Connect Dreams</a></p>
      </main>
    </>
  );
}


function DemoSite({ demo: d, go }: { demo: Demo; go: Go }) {
  const wa = (action?: string) => waLink(demoMessage(d, action));
  const ext = { target: '_blank', rel: 'noopener noreferrer' };
  const cta = { href: wa(d.hero.cta), label: d.hero.cta };

  return (
    <div className={'dsite dsite--' + d.theme} style={vars(d)} data-track={'demo-' + d.id}>
      <DemoBar demo={d} go={go} />

      <header className="dsite__head">
        <div className="dwrap dsite__head-inner">
          <span className="dsite__logo">{d.business}</span>
          <nav className="dsite__nav" aria-label="Seções da demonstração">
            <a href="#servicos">{d.servicesTitle}</a>
            <a href="#sobre">Sobre</a>
            <a href="#local">Como chegar</a>
          </nav>
          <a className="dbtn dbtn--sm" href={cta.href} {...ext}>{cta.label}</a>
        </div>
      </header>

      <main>
        <section className="dhero dwrap">
          <div className="dhero__copy">
            <p className="dhero__kicker"><Icon name="mapPin" size={16} /> {d.hero.kicker}</p>
            <h1 className="dhero__title">{d.hero.title}</h1>
            <p className="dhero__lede">{d.hero.lede}</p>
            <div className="dhero__actions">
              <a className="dbtn" href={cta.href} {...ext}>
                <Icon name="message" size={18} /> {cta.label}
              </a>
              <a className="dbtn dbtn--ghost" href="#servicos">Ver {d.servicesTitle.toLowerCase()}</a>
            </div>
          </div>
          <div className="dpanel" aria-label={d.panel.title}>
            <p className="dpanel__title">{d.panel.title}</p>
            <ul>
              {d.panel.rows.map((r) => (
                <li key={r.label}>
                  <span>{r.label}</span>
                  <span className={'dpanel__val' + (r.on ? ' is-on' : '')}>{r.value}</span>
                </li>
              ))}
            </ul>
            <p className="dpanel__foot">{d.panel.foot}</p>
          </div>
        </section>

        <section className="dperks dwrap" aria-label="Diferenciais">
          {d.perks.map((p) => (
            <div key={p.title} className="dperk">
              <span className="dperk__icon"><Icon name={p.icon} size={20} /></span>
              <div>
                <h2 className="dperk__title">{p.title}</h2>
                <p className="dperk__text">{p.text}</p>
              </div>
            </div>
          ))}
        </section>

        <section id="servicos" className="dsection dwrap" aria-labelledby="servicos-t">
          <h2 id="servicos-t" className="dsection__title">{d.servicesTitle}</h2>
          <ul className="dmenu">
            {d.services.map((s) => (
              <li key={s.name}>
                <div>
                  <h3 className="dmenu__name">{s.name}</h3>
                  <p className="dmenu__detail">{s.detail}</p>
                </div>
                <span className="dmenu__price">{s.price}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="sobre" className="dsection dwrap dabout" aria-labelledby="sobre-t">
          <h2 id="sobre-t" className="dsection__title">Sobre a {d.business}</h2>
          <p>{d.about}</p>
        </section>

        <section id="local" className="dsection dwrap dlocal" aria-labelledby="local-t">
          <div>
            <h2 id="local-t" className="dsection__title">Horários e endereço</h2>
            <ul className="dhours">
              {d.hours.map((h) => (
                <li key={h.days}><Icon name="clock" size={16} /> <span>{h.days}</span> <strong>{h.time}</strong></li>
              ))}
            </ul>
            <p className="daddress"><Icon name="mapPin" size={16} /> Rua do Seu Negócio, 123 · Centro, Sete Lagoas/MG</p>
          </div>
          {/* No site real, aqui entra o mapa do Google com a localização da empresa. */}
          <div className="dmap" role="img" aria-label="Espaço do mapa do Google com a localização da empresa">
            <span className="dmap__pin"><Icon name="mapPin" size={28} /></span>
            <span className="dmap__note">Mapa do Google com a sua localização</span>
          </div>
        </section>

        <section className="dfinal dwrap">
          <h2>Pronto para ter um site assim?</h2>
          <p>
            Este modelo é um Site Expresso: R$ 500, pagamento único, entregue em até 5 dias úteis com o seu nome, suas fotos e seus preços.
          </p>
          <div className="dhero__actions">
            <a className="dbtn" href={wa()} {...ext}>
              <Icon name="message" size={18} /> Quero um site assim
            </a>
            <a className="dbtn dbtn--ghost" href="../#planos">Ver planos e preços</a>
          </div>
        </section>
      </main>

      <footer className="dfoot dwrap">
        <span>{d.business} é uma empresa fictícia.</span>
        <a href="../">Demonstração feita por Connect Dreams</a>
      </footer>

      <a className="dfloat" href={wa()} {...ext} aria-label="Falar no WhatsApp">
        <Icon name="message" size={26} />
      </a>
    </div>
  );
}
