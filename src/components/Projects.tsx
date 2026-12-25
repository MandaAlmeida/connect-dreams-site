import { CATEGORIES, CONFIG, pad, publishedProjects } from '../content';
import { useCategoryFilter } from '../hooks/useCategoryFilter';
import { projectHref } from '../hooks/useProjectRoute';
import { reveal, stagger } from '../hooks/useReveal';
import { DEMOS, demoHref, demoPhoto, proOf } from '../demo/demos';
import { FeaturedCarousel } from './FeaturedCarousel';
import { Icon } from './Icon';
import { hueOf, ProjectCover } from './ProjectCover';
import { SectionHead } from './SectionHead';
import './Projects.css';

export function Projects() {
  const [filter, setFilter] = useCategoryFilter(CATEGORIES);
  const visible = filter === 'all' ? publishedProjects : publishedProjects.filter((p) => p.category === filter);

  const filters = [{ key: 'all', label: 'Todos', count: publishedProjects.length }]
    .concat(CATEGORIES.map((c) => ({ key: c, label: c, count: publishedProjects.filter((p) => p.category === c).length })))
    .filter((f) => f.key === 'all' || f.count > 0 || f.key === filter);

  return (
    <section id="projetos" className="section container" aria-labelledby="projetos-title">
      <SectionHead
        num="03"
        kicker="Portfólio"
        titleId="projetos-title"
        title="Sites e sistemas que já estão no ar."
        lede="Negócios reais que hoje recebem clientes pela internet. Abra cada projeto para ver o desafio, a solução e as telas."
      />

      <FeaturedCarousel />

      <div className="filters" role="group" aria-label="Filtrar projetos por categoria">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            className={'chip' + (f.key === 'all' ? '' : ' hue-' + hueOf(f.key)) + (filter === f.key ? ' is-active' : '')}
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
          >
            {f.key !== 'all' && <span className="chip__dot" aria-hidden="true" />}
            {f.label}
            <span className="chip__count">{f.count}</span>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length === 1 ? '1 projeto' : visible.length + ' projetos'}
      </p>

      {visible.length > 0 ? (
        <ul className="project-grid">
          {visible.map((p, i) => {
            const num = pad(publishedProjects.indexOf(p) + 1);
            return (
              <li key={p.id} ref={reveal} data-reveal style={stagger(i % 3)}>
                <article className="project-card">
                  <div className="project-card__media">
                    <ProjectCover project={p} num={num} />
                    {CONFIG.showDemoLabels && p.demo && <span className="tag tag-strong project-card__badge">Demo</span>}
                  </div>
                  <div className="project-card__body">
                    <h3 className="project-card__title">
                      {/* One link per card; its ::after makes the whole card clickable. */}
                      <a href={projectHref(p.id)} className="project-card__link">{p.name}</a>
                    </h3>
                    <p className="project-card__summary">{p.summary}</p>
                    <div className="project-card__foot">
                      <span className={'tag project-card__cat hue-' + hueOf(p.category)}>{p.category}</span>
                      <span className="project-card__go" aria-hidden="true">
                        <Icon name="arrowUpRight" size={18} />
                      </span>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <p>Ainda não há projetos publicados nesta categoria.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setFilter('all')}>Ver todos os projetos</button>
        </div>
      )}

      <div className="demos" aria-labelledby="demos-title">
        <div className="demos__head">
          <h3 id="demos-title" className="demos__title">Veja como ficaria o site do seu negócio</h3>
          <p className="demos__lede">Modelos por segmento, com empresas fictícias. Abra, navegue e imagine com o seu nome, suas fotos e seus preços. Em todos dá para testar também a versão completa.</p>
        </div>
        <ul className="demos__grid">
          {DEMOS.map((d) => {
            const pro = proOf(d);
            const photo = demoPhoto(d);
            return (
            <li key={d.id}>
              <div className="demo-card">
                <span className="demo-card__swatch" style={{
                    background: photo
                      ? `linear-gradient(0deg, rgba(12, 9, 7, 0.85) 0%, transparent 70%), center 30% / cover url(${photo.replace('../', './')})`
                      : `radial-gradient(120% 90% at 100% 0%, ${d.colors.accent}88, transparent 60%), ${d.colors.bg}`,
                    color: photo ? '#fff' : d.colors.text,
                  }} aria-hidden="true">
                  {d.business}
                </span>
                {/* O link do nome cobre o card inteiro; o link da versão completa fica por cima. */}
                <a className="demo-card__name" href={demoHref(d.id)} target="_blank" rel="noopener">{d.segment}</a>
                <span className="demo-card__text">{d.tagline}</span>
                <span className="demo-card__go" aria-hidden="true">Ver Site Expresso <Icon name="arrowUpRight" size={16} /></span>
                {pro && (
                  <a className="demo-card__pro" href={demoHref(d.id, true, pro.v)} target="_blank" rel="noopener">
                    <Icon name={pro.icon} size={16} /> {pro.cta}
                  </a>
                )}
              </div>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
