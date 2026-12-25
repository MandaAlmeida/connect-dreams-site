import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { brl } from '../booking/store';
import { BRANDS, CATEGORIES, IMG, PRODUCTS, brandOf, categoryLabel, fitsModel, plain, type Product } from './catalog';
import { SearchBar } from './GarageDemo';
import type { Cart, useFavorites } from './store';

export type Search = { q: string; model: string };
type Favorites = ReturnType<typeof useFavorites>;
type Sort = 'relevantes' | 'menor' | 'maior' | 'nome';

export function Heart({ product, favorites }: { product: Product; favorites: Favorites }) {
  const on = favorites.has(product.id);
  return (
    <button type="button" className={'g-heart' + (on ? ' is-on' : '')} aria-pressed={on} aria-label={`Favoritar ${product.name}`} onClick={() => favorites.toggle(product.id)}>
      <Icon name="heart" size={22} />
    </button>
  );
}

export function Catalog({ category, search, onSearch, cart, favorites }: { category: string; search: Search; onSearch: (s: Search) => void; cart: Cart; favorites: Favorites }) {
  const [cats, setCats] = useState<string[]>(CATEGORIES.some((c) => c.id === category) ? [category] : []);
  const [brands, setBrands] = useState<string[]>([]);
  const [brandQuery, setBrandQuery] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [sort, setSort] = useState<Sort>('relevantes');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState(false); // só no celular

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const words = plain(search.q).split(/\s+/).filter(Boolean);
  const found = PRODUCTS.filter((p) => {
    const text = plain([p.name, p.brand, p.code, categoryLabel(p.category), p.fitText].join(' '));
    return words.every((w) => text.includes(w)) && (!search.model || fitsModel(p, search.model));
  });
  const results = found
    .filter((p) => (!cats.length || cats.includes(p.category)) && (!brands.length || brands.includes(p.brand)) && (!onlyFav || favorites.has(p.id)))
    .sort((a, b) => (sort === 'menor' ? a.price - b.price : sort === 'maior' ? b.price - a.price : sort === 'nome' ? a.name.localeCompare(b.name) : b.sold - a.sold));
  const active = cats.length + brands.length + (onlyFav ? 1 : 0);
  const clear = () => { setCats([]); setBrands([]); setOnlyFav(false); onSearch({ q: '', model: '' }); };

  const check = (label: string, on: boolean, change: () => void, count?: number) => (
    <label key={label} className="g-check"><input type="checkbox" checked={on} onChange={change} /><span>{label}{count !== undefined && <small> ({count})</small>}</span></label>
  );

  return (
    <main className="g-dark g-catalog">
      <div className="g-catalog__hero">
        <img src={IMG + 'catalogo.jpg'} alt="" width={1744} height={306} />
        <div className="g-wrap">
          <nav className="g-crumbs" aria-label="Caminho"><a href="#inicio"><Icon name="home" size={16} /> Início</a><Icon name="chevronRight" size={14} /><span aria-current="page">Autopeças</span></nav>
          <h1>Catálogo de Autopeças</h1>
          <p>Encontre a peça ideal para o seu veículo. Qualidade, procedência e o melhor custo-benefício.</p>
        </div>
      </div>

      <div className="g-wrap g-catalog__in">
        <aside className={'g-filters' + (filters ? ' is-open' : '')} aria-label="Filtros">
          <button type="button" className="g-filters__toggle" aria-expanded={filters} onClick={() => setFilters(!filters)}><Icon name="filter" size={20} /> Filtros{active > 0 && <b>{active}</b>} <Icon name="chevronDown" size={18} /></button>
          <h2><Icon name="filter" size={20} /> Filtros</h2>
          <div className="g-filters__body">
            <details open>
              <summary>Categoria <Icon name="chevronDown" size={18} /></summary>
              {check('Todas as categorias', !cats.length, () => setCats([]))}
              {CATEGORIES.map((c) => check(c.label, cats.includes(c.id), () => setCats(toggle(cats, c.id)), found.filter((p) => p.category === c.id).length))}
            </details>
            <details open>
              <summary>Marca <Icon name="chevronDown" size={18} /></summary>
              <label className="g-filters__q"><Icon name="search" size={16} /><input type="search" value={brandQuery} onChange={(e) => setBrandQuery(e.target.value)} placeholder="Buscar marca..." aria-label="Buscar marca" /></label>
              {BRANDS.filter((b) => plain(b).includes(plain(brandQuery))).map((b) => check(b, brands.includes(b), () => setBrands(toggle(brands, b)), found.filter((p) => p.brand === b).length))}
            </details>
            {check('Só favoritos', onlyFav, () => setOnlyFav(!onlyFav))}
          </div>
        </aside>

        <section aria-labelledby="res-t">
          <SearchBar initial={search} onSearch={onSearch} />
          <div className="g-results">
            <h2 id="res-t" aria-live="polite">Resultados <small>({results.length} {results.length === 1 ? 'produto' : 'produtos'}{search.model && ` para ${brandOf(search.model)} ${search.model}`})</small></h2>
            <label className="g-results__sort"><span>Ordenar por:</span>
              <span className="g-select"><select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="relevantes">Mais relevantes</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="nome">Nome (A a Z)</option>
              </select><Icon name="chevronDown" size={18} /></span>
            </label>
            <div className="g-views" role="group" aria-label="Exibição">
              <button type="button" aria-pressed={view === 'grid'} aria-label="Ver em grade" onClick={() => setView('grid')}><Icon name="grid" size={22} /></button>
              <button type="button" aria-pressed={view === 'list'} aria-label="Ver em lista" onClick={() => setView('list')}><Icon name="list" size={22} /></button>
            </div>
          </div>

          {results.length ? (
            <ul className={'g-products g-products--' + view}>
              {results.map((p) => <ProductCard key={p.id} p={p} cart={cart} favorites={favorites} />)}
            </ul>
          ) : (
            <div className="g-empty"><p>Nenhuma peça encontrada com esses filtros.</p><button type="button" className="g-btn" onClick={clear}>Limpar busca e filtros</button></div>
          )}
        </section>
      </div>
    </main>
  );
}

function ProductCard({ p, cart, favorites }: { p: Product; cart: Cart; favorites: Favorites }) {
  const n = cart.qtyOf(p.id);
  return (
    <li className="g-product">
      <span className={'g-product__img' + (p.photo ? ' is-photo' : '')}><img src={IMG + p.imgs[0]} alt="" loading="lazy" /></span>
      {p.tag && <Tag tag={p.tag} />}
      <Heart product={p} favorites={favorites} />
      <div className="g-product__body">
        <h3><a href={'#peca/' + p.id}>{p.name}</a></h3>
        <p className="g-product__meta">{p.brand} · {p.extra ?? 'Cód. ' + p.code}</p>
        <p className="g-product__fit"><Icon name="car" size={18} /> <span><b>Compatível:</b> {p.fitText}</span></p>
        <p className="g-product__price">{p.old && <s>{brl(p.old)}</s>} {brl(p.price)}</p>
      </div>
      <button type="button" className={'g-btn g-btn--line' + (n ? ' is-added' : '')} onClick={() => cart.add(p.id)} aria-label={`Adicionar ${p.name} ao orçamento`}>
        <Icon name={n ? 'check' : 'cart'} size={18} /> <span aria-live="polite">{n ? `No orçamento (${n})` : 'Adicionar ao orçamento'}</span>
      </button>
    </li>
  );
}

export function Tag({ tag }: { tag: NonNullable<Product['tag']> }) {
  return <span className={'g-tag' + (tag === 'Original' ? ' g-tag--green' : '')}><Icon name={tag === 'Original' ? 'check' : 'flame'} size={14} /> {tag}</span>;
}
