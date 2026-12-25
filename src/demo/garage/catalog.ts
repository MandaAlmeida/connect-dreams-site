/** Catálogo da AutoPeças Prime (empresa fictícia): preços, códigos, avaliações e compatibilidade são exemplos. */

export const IMG = '../demos/oficina/';

export type Vehicle = { model: string; from: number; to: number };
const NOW = new Date().getFullYear();

/** Marcas e modelos usados na busca, no agendamento e na consulta de compatibilidade. */
export const VEHICLES: Record<string, Vehicle[]> = {
  Chevrolet: [{ model: 'Onix', from: 2013, to: NOW }, { model: 'Prisma', from: 2013, to: 2019 }, { model: 'S10', from: 2012, to: NOW }],
  Fiat: [{ model: 'Argo', from: 2017, to: NOW }, { model: 'Palio', from: 2008, to: 2017 }, { model: 'Siena', from: 2008, to: 2016 }],
  Ford: [{ model: 'Ka', from: 2008, to: 2021 }],
  Hyundai: [{ model: 'Creta', from: 2017, to: NOW }, { model: 'HB20', from: 2013, to: NOW }],
  Toyota: [{ model: 'Corolla', from: 2010, to: NOW }],
  Volkswagen: [{ model: 'Gol', from: 2008, to: 2022 }, { model: 'Polo', from: 2017, to: NOW }, { model: 'Voyage', from: 2008, to: 2022 }],
};
export const brandOf = (model: string) => Object.keys(VEHICLES).find((b) => VEHICLES[b].some((v) => v.model === model)) ?? '';
export const yearsOf = (brand: string, model: string) => {
  const v = VEHICLES[brand]?.find((x) => x.model === model);
  return v ? Array.from({ length: v.to - v.from + 1 }, (_, i) => v.to - i) : [];
};

export const CATEGORIES = [
  { id: 'freios', label: 'Freios' },
  { id: 'suspensao', label: 'Suspensão' },
  { id: 'lubrificantes', label: 'Lubrificantes' },
  { id: 'baterias', label: 'Baterias' },
  { id: 'iluminacao', label: 'Iluminação' },
  { id: 'correias', label: 'Correias' },
  { id: 'ignicao', label: 'Ignição' },
  { id: 'filtros', label: 'Filtros' },
];
export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? '';

export type Product = {
  id: string;
  name: string;
  brand: string;
  code: string;
  extra?: string;          // "Sintético · 1 litro"
  category: string;
  imgs: string[];          // a primeira é a capa
  photo?: boolean;         // foto com cenário (ocupa o card inteiro); as demais têm fundo branco
  price: number;
  old?: number;
  tag?: 'Mais vendido' | 'Original' | 'Promoção';
  fitText: string;
  fits: 'all' | Vehicle[];
  desc: string;
  perks: [string, string, string];
  specs: [string, string][];
  stock: number;
  min: number;             // abaixo ou igual a isto, o painel avisa
  sold: number;            // ordem de "Mais relevantes"
};

const f = (model: string, from: number, to: number): Vehicle => ({ model, from, to });

export const PRODUCTS: Product[] = [
  {
    id: 'pastilha', name: 'Pastilha de Freio Dianteira', brand: 'Bosch', code: 'BFP-237', category: 'freios', imgs: ['pastilha.jpg'], price: 189.9, tag: 'Mais vendido',
    fitText: 'Onix, Prisma (2013 – 2021)', fits: [f('Onix', 2013, 2021), f('Prisma', 2013, 2019)],
    desc: 'Jogo de pastilhas dianteiras com baixo ruído e frenagem firme no uso urbano e na estrada.',
    perks: ['Frenagem firme', 'Baixo ruído', 'Maior durabilidade'],
    specs: [['Tipo', 'Cerâmica'], ['Posição', 'Dianteira'], ['Conteúdo', 'Jogo com 4 pastilhas'], ['Garantia', '3 meses']], stock: 14, min: 4, sold: 98,
  },
  {
    id: 'oleo', name: 'Óleo de Motor 5W-30', brand: 'Mobil', code: 'MS530', extra: 'Sintético · 1 litro', category: 'lubrificantes', imgs: ['oleo.jpg'], price: 49.9,
    fitText: 'Diversos veículos', fits: 'all',
    desc: 'Óleo sintético que protege o motor desde a partida. Confira a especificação no manual do veículo.',
    perks: ['Protege na partida', 'Estável no calor', 'Motor mais limpo'],
    specs: [['Viscosidade', '5W-30'], ['Base', 'Sintética'], ['Volume', '1 litro'], ['Aplicação', 'Gasolina, etanol e flex']], stock: 42, min: 12, sold: 95,
  },
  {
    id: 'bateria', name: 'Bateria 60Ah', brand: 'Moura', code: 'M60FD', category: 'baterias', imgs: ['bateria.jpg'], price: 569.9,
    fitText: 'Linha leve (12V)', fits: 'all',
    desc: 'Bateria selada, livre de manutenção, para carros de passeio. Instalação grátis na oficina.',
    perks: ['Livre de manutenção', 'Partida rápida', 'Instalação grátis'],
    specs: [['Tensão', '12 V'], ['Capacidade', '60 Ah'], ['Polo positivo', 'Direito'], ['Garantia', '18 meses']], stock: 6, min: 3, sold: 90,
  },
  {
    id: 'amortecedor', name: 'Amortecedor Dianteiro', brand: 'Cofap', code: 'GP32845', category: 'suspensao', imgs: ['amortecedor.jpg'], price: 329.9,
    fitText: 'HB20 (2013 – 2020)', fits: [f('HB20', 2013, 2020)],
    desc: 'Amortecedor pressurizado que devolve a estabilidade original do carro em curvas e pisos irregulares.',
    perks: ['Mais estabilidade', 'Conforto ao rodar', 'Encaixe original'],
    specs: [['Tipo', 'Pressurizado a gás'], ['Posição', 'Dianteiro'], ['Venda', 'Por unidade'], ['Garantia', '6 meses']], stock: 2, min: 4, sold: 84,
  },
  {
    id: 'filtro-ar', name: 'Filtro de Ar', brand: 'Mann Filter', code: 'C29021', category: 'filtros', imgs: ['filtro-ar.jpg'], price: 79.9, tag: 'Original',
    fitText: 'Gol, Voyage (2008 – 2022)', fits: [f('Gol', 2008, 2022), f('Voyage', 2008, 2022)],
    desc: 'Retém poeira e impurezas antes que cheguem ao motor. Troca recomendada a cada 10 mil km.',
    perks: ['Motor protegido', 'Consumo em dia', 'Troca simples'],
    specs: [['Tipo', 'Painel de papel'], ['Troca', 'A cada 10.000 km'], ['Conteúdo', '1 unidade'], ['Garantia', '3 meses']], stock: 18, min: 5, sold: 80,
  },
  {
    id: 'vela', name: 'Vela de Ignição (Jogo c/ 4)', brand: 'NGK', code: 'BKR6E', category: 'ignicao', imgs: ['vela.jpg'], price: 149.9,
    fitText: 'Fiat, VW, Chevrolet', fits: [f('Palio', 2008, 2017), f('Siena', 2008, 2016), f('Argo', 2017, NOW), f('Gol', 2008, 2022), f('Voyage', 2008, 2022), f('Onix', 2013, 2019), f('Prisma', 2013, 2019)],
    desc: 'Jogo com quatro velas para partida fácil, marcha lenta regular e consumo equilibrado.',
    perks: ['Partida fácil', 'Consumo equilibrado', 'Jogo completo'],
    specs: [['Eletrodo', 'Níquel'], ['Rosca', '14 mm'], ['Conteúdo', '4 velas'], ['Troca', 'A cada 30.000 km']], stock: 3, min: 5, sold: 76,
  },
  {
    id: 'correia', name: 'Correia Dentada', brand: 'Gates', code: '40891', category: 'correias', imgs: ['correia.jpg'], price: 229.9,
    fitText: 'Palio, Siena 1.0 / 1.4', fits: [f('Palio', 2008, 2017), f('Siena', 2008, 2016)],
    desc: 'Mantém o motor sincronizado. Trocar no prazo evita um dos consertos mais caros do carro.',
    perks: ['Alta resistência', 'Encaixe preciso', 'Trabalha em silêncio'],
    specs: [['Material', 'Borracha com fibra'], ['Troca', 'A cada 50.000 km'], ['Conteúdo', '1 correia'], ['Garantia', '6 meses']], stock: 7, min: 3, sold: 70,
  },
  {
    id: 'farol', name: 'Farol Dianteiro (Lado Direito)', brand: 'Valeo', code: 'FDR-8201', category: 'iluminacao', imgs: ['farol.jpg'], price: 799.9, old: 899.9, tag: 'Promoção',
    fitText: 'Onix (2017 – 2021)', fits: [f('Onix', 2017, 2021)],
    desc: 'Farol completo com lente em policarbonato. Alinhamento do facho incluso na instalação.',
    perks: ['Lente resistente', 'Facho regulável', 'Encaixe original'],
    specs: [['Lado', 'Direito (passageiro)'], ['Lente', 'Policarbonato'], ['Lâmpada', 'Não inclusa'], ['Garantia', '3 meses']], stock: 1, min: 2, sold: 66,
  },
  {
    id: 'disco', name: 'Disco de Freio Dianteiro Ventilado', brand: 'Bosch', code: 'DFV-2890', category: 'freios', imgs: ['disco.jpg', 'disco-borda.jpg', 'disco-cubo.jpg', 'disco-par.jpg'], photo: true, price: 389.9, tag: 'Original',
    fitText: 'VW, Chevrolet, Fiat, Ford', fits: [f('Gol', 2013, 2022), f('Polo', 2017, NOW), f('Voyage', 2013, 2022), f('Onix', 2013, NOW), f('Prisma', 2013, 2019), f('Argo', 2017, NOW), f('Ka', 2014, 2021)],
    desc: 'Disco de freio dianteiro ventilado de alta performance, com excelente dissipação de calor e maior segurança nas frenagens.',
    perks: ['Mais segurança na frenagem', 'Melhor dissipação de calor', 'Maior durabilidade'],
    specs: [['Tipo', 'Ventilado'], ['Posição', 'Dianteiro'], ['Diâmetro externo', '280 mm'], ['Espessura', '24 mm'], ['Furação', '6 furos'], ['Material', 'Ferro fundido de alta resistência']], stock: 9, min: 4, sold: 64,
  },
  {
    id: 'oleo-4l', name: 'Óleo de Motor 10W-40 (Galão)', brand: 'ACDelco', code: 'AC1040', extra: 'Semissintético · 4 litros', category: 'lubrificantes', imgs: ['cat-lubrificantes.jpg'], price: 139.9,
    fitText: 'Diversos veículos', fits: 'all',
    desc: 'Galão com a quantidade certa para uma troca completa na maioria dos carros populares.',
    perks: ['Rende uma troca', 'Uso diário', 'Bom custo-benefício'],
    specs: [['Viscosidade', '10W-40'], ['Base', 'Semissintética'], ['Volume', '4 litros'], ['Aplicação', 'Gasolina, etanol e flex']], stock: 16, min: 6, sold: 58,
  },
  {
    id: 'filtro-oleo', name: 'Filtro de Óleo (Refil)', brand: 'Mann Filter', code: 'HU7116', category: 'filtros', imgs: ['cat-filtros.jpg'], price: 39.9,
    fitText: 'Polo, Creta, HB20', fits: [f('Polo', 2017, NOW), f('Creta', 2017, NOW), f('HB20', 2013, NOW)],
    desc: 'Refil de filtro de óleo. O ideal é trocar junto com o óleo, em toda revisão.',
    perks: ['Óleo limpo', 'Troca simples', 'Vedação inclusa'],
    specs: [['Tipo', 'Refil de papel'], ['Troca', 'A cada 10.000 km'], ['Conteúdo', '1 refil com vedação'], ['Garantia', '3 meses']], stock: 25, min: 8, sold: 52,
  },
  {
    id: 'kit-correia', name: 'Kit Correia com Tensor', brand: 'Gates', code: 'KS-216', category: 'correias', imgs: ['cat-correias.jpg'], price: 349.9, old: 389.9, tag: 'Promoção',
    fitText: 'Gol, Voyage, Palio', fits: [f('Gol', 2008, 2022), f('Voyage', 2008, 2022), f('Palio', 2008, 2017)],
    desc: 'Correia e tensor no mesmo kit, para trocar tudo de uma vez e pagar uma mão de obra só.',
    perks: ['Kit completo', 'Uma mão de obra só', 'Alta resistência'],
    specs: [['Conteúdo', 'Correia e tensor'], ['Material', 'Borracha com fibra'], ['Troca', 'A cada 50.000 km'], ['Garantia', '6 meses']], stock: 5, min: 2, sold: 46,
  },
];
export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);

/** A peça serve no modelo? Sem ano, basta o modelo constar na lista. */
export const fitsModel = (p: Product, model: string, year?: number) =>
  p.fits === 'all' || p.fits.some((v) => v.model === model && (!year || (year >= v.from && year <= v.to)));

export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
