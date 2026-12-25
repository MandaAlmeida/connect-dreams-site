import type { IconName } from '../components/Icon';
import type { Status } from './booking/store';

/**
 * Demonstrações por segmento: modelos de Site Expresso com empresas fictícias.
 * Para criar outra, copie um bloco, troque o `id` (vira /demo/?s=<id>) e os textos.
 * Todos os botões abrem o WhatsApp da Connect Dreams avisando de qual demonstração o cliente veio.
 */
export type Demo = {
  id: string;
  segment: string;           // como aparece nos cards e na barra superior
  business: string;          // nome fictício
  theme: 'dark' | 'light';
  colors: { bg: string; surface: string; text: string; accent: string; accentInk: string };
  tagline: string;           // texto curto do card no site principal
  hero: { kicker: string; title: string; lede: string; cta: string };
  panel: { title: string; rows: { label: string; value: string; on?: boolean }[]; foot: string };
  servicesTitle: string;
  services: { name: string; detail: string; price: string }[];
  perks: { icon: IconName; title: string; text: string }[];
  about: string;
  hours: { days: string; time: string }[];
  /** Versão com agendamento online + painel (barbearia e clínica). */
  booking?: BookingConfig;
  /** Visual "premium" com fotos (por enquanto, só a barbearia). */
  premium?: Premium;
  /** Restaurante: cardápio, pedidos, reservas e painel. */
  restaurant?: RestaurantConfig;
  /** Clínica odontológica: visual próprio com fotos, agendamento e painel. */
  dental?: DentalConfig;
  /** Autopeças e oficina: site com catálogo e orçamento, agendamento e painel (peças em garage/catalog.ts). */
  garage?: { cover: string };
};

export type MenuOption = {
  id: string;
  label: string;
  /** one = escolha uma (obrigatória); many = adicionais opcionais */
  type: 'one' | 'many';
  choices: { id: string; label: string; price?: number }[];
};
export type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  img: string;
  tag?: string;
  options?: MenuOption[];
};
export type RestaurantConfig = {
  versionName: string;
  priceLabel: string;
  name: [string, string];      // ["Cozinha da Serra", "Restaurante"]
  since: string;
  heroLine: string;
  hero: string;
  /** Foto do topo da página do cardápio, da reserva e da história. */
  menuHero: string;
  reservePhoto: string;
  storyPhoto: string;
  menu: { id: string; name: string; items: MenuItem[] }[];
  delivery: { fee: number; freeFrom: number; minutes: string };
  ambience: { src: string; alt: string }[];
  /** Turnos de reserva por dia da semana (0 = domingo). */
  shifts: Record<number, [string, string][]>;
  tablesPerSlot: number;
  maxPeople: number;
  areas: string[];
  sampleClients: string[];
};

/** Visual "premium" com fotos (barbearia). Arquivos em public/demos/<id>/. */
export type Premium = {
  brand: [string, string];     // logo em texto: ["DOM CORTE", "Barbearia Premium"]
  heroTitle: [string, string]; // [parte branca, parte dourada]
  hero: { src: string; alt: string };
  features: { icon: IconName; label: string }[];
  /** Nota de EXEMPLO (empresa fictícia): a página sempre a identifica assim. */
  rating: { value: string; count: string };
  serviceIcons: IconName[];    // um por serviço, na ordem de `services`
  story: { title: [string, string]; text: string[]; src: string; alt: string; stats: { value: string; label: string }[] };
  /** Fotos do Unsplash (licença Unsplash: uso comercial gratuito). Link original no comentário ao lado. */
  gallery: { src: string; alt: string }[];
};

export type DentalConfig = {
  brand: [string, string];
  heroTitle: [string, string]; // [parte escura, parte em destaque]
  cover: string;
  /** `serviceId` é o serviço que já vem escolhido ao abrir o agendamento por este card. */
  treatments: { icon: IconName; name: string; text: string; serviceId: string }[];
  /** Registro profissional (CRO) e texto do perfil, por id do profissional. Dados fictícios. */
  team: Record<string, { name: string; cro: string; bio: string; tags: string[] }>;
  reviews: { name: string; photo?: string; text: string }[];
};

export type BookingConfig = {
  /** Nome da versão completa, como aparece na barra e nos cards. */
  versionName: string;
  /** Preço exibido para a versão completa. Troque quando o valor estiver definido. */
  priceLabel: string;
  staffLabel: string;       // "barbeiro"
  /** Nome do painel e texto do botão nos cards, quando os padrões não servem. */
  panelLabel?: string;
  cta?: string;
  staff: { id: string; name: string; role: string; photo?: string }[];
  services: { id: string; name: string; detail?: string; minutes: number; price: number; staffIds?: string[] }[];
  /** Horário de funcionamento por dia da semana (0 = domingo). null = fechado. */
  open: Record<number, [string, string] | null>;
  slotMinutes: number;
  /** Nomes usados nos agendamentos de exemplo que já aparecem no painel. */
  sampleClients: string[];
  /** Situação dos primeiros exemplos, na ordem (os demais ficam confirmados). */
  sampleStatuses?: Status[];
};

export type DemoVersion = 'expresso' | 'agendamento' | 'pedidos' | 'painel';

/** Versão completa de cada demo (se houver): id na URL, nome e nome do painel. */
export function proOf(d: Demo): { v: DemoVersion; versionName: string; panelLabel: string; priceLabel: string; cta: string; icon: 'clock' | 'bag' } | null {
  if (d.booking) return { v: 'agendamento', versionName: d.booking.versionName, panelLabel: d.booking.panelLabel ?? 'Painel do ' + d.booking.staffLabel, priceLabel: d.booking.priceLabel, cta: d.booking.cta ?? 'Testar agendamento online', icon: 'clock' };
  if (d.restaurant) return { v: 'pedidos', versionName: d.restaurant.versionName, panelLabel: 'Painel do restaurante', priceLabel: d.restaurant.priceLabel, cta: 'Testar pedidos e reservas', icon: 'bag' };
  return null;
}

/** Foto de capa do card (caminho relativo à pasta /demo/), quando o modelo tem fotos. */
export const demoPhoto = (d: Demo) => d.premium?.gallery[0].src ?? d.restaurant?.hero ?? d.dental?.cover ?? d.garage?.cover;

export const DEMOS: Demo[] = [
  {
    id: 'barbearia',
    segment: 'Barbearia',
    business: 'Dom Corte Barbearia',
    theme: 'dark',
    colors: { bg: '#090909', surface: '#121211', text: '#f7f5f0', accent: '#f6c44c', accentInk: '#141008' },
    tagline: 'Agenda de horários, tabela de preços e botão para marcar pelo WhatsApp.',
    hero: {
      kicker: 'Barbearia em Sete Lagoas/MG',
      title: 'Corte de verdade, feito por profissionais.',
      lede: 'Estilo, cuidado e atendimento de qualidade. Agende seu horário e viva a experiência Dom Corte.',
      cta: 'Agendar horário',
    },
    panel: {
      title: 'Horários de hoje',
      rows: [
        { label: '09:00', value: 'Ocupado' },
        { label: '10:30', value: 'Livre', on: true },
        { label: '13:00', value: 'Ocupado' },
        { label: '15:30', value: 'Livre', on: true },
        { label: '18:00', value: 'Livre', on: true },
      ],
      foot: 'Atualizado pelo próprio barbeiro',
    },
    servicesTitle: 'Serviços e preços',
    services: [
      { name: 'Corte masculino', detail: 'Máquina e tesoura, com acabamento profissional.', price: 'R$ 40,00' },
      { name: 'Barba completa', detail: 'Toalha quente e navalha para um acabamento perfeito.', price: 'R$ 30,00' },
      { name: 'Corte + barba', detail: 'O combo mais pedido, com economia e praticidade.', price: 'R$ 60,00' },
      { name: 'Pigmentação', detail: 'Realce do visual com resultado natural.', price: 'R$ 35,00' },
    ],
    perks: [
      { icon: 'zap', title: 'Sem fila', text: 'Horário marcado, atendimento na hora certa.' },
      { icon: 'sparkles', title: 'Ambiente climatizado', text: 'Café, música e TV com o jogo do dia.' },
      { icon: 'checks', title: 'Pix e cartão', text: 'Pague como preferir, inclusive por aproximação.' },
    ],
    about: 'Uma barbearia de bairro com atendimento caprichado. Aqui cada cliente tem o seu barbeiro, e o corte sai do jeito que você pediu.',
    hours: [
      { days: 'Terça a sexta', time: '9h às 20h' },
      { days: 'Sábado', time: '8h às 17h' },
      { days: 'Domingo e segunda', time: 'Fechado' },
    ],
    premium: {
      brand: ['DOM CORTE', 'Barbearia Premium'],
      heroTitle: ['Corte de verdade, feito por', 'profissionais.'],
      hero: { src: '../demos/barbearia/topo.jpg', alt: 'Barbeiro ruivo de barba cheia, com tesoura e navalha nas mãos' },
      features: [
        { icon: 'scissors', label: 'Profissionais experientes' },
        { icon: 'star', label: 'Ambiente confortável' },
        { icon: 'coffee', label: 'Café e bons momentos' },
      ],
      rating: { value: '4,9', count: '+250 avaliações' },
      serviceIcons: ['scissors', 'beard', 'crown', 'pipette'],
      story: {
        title: ['Nossa', 'história'],
        text: [
          'A Dom Corte nasceu em 1998, numa cadeira só, no Centro de Sete Lagoas. Hoje são três barbeiros, café passado na hora e o mesmo cuidado de sempre.',
          'Aqui a conversa é boa, o corte sai do jeito que você pediu e o horário marcado é respeitado.',
        ],
        src: '../demos/barbearia/historia.jpg', // unsplash.com/photos/EW_rqoSdDes
        alt: 'Interior da barbearia com cadeiras de couro preto e parede de tijolos',
        stats: [
          { value: '25+', label: 'anos de barbearia' },
          { value: '3', label: 'barbeiros' },
          { value: '4,9', label: 'nota média (exemplo)' },
        ],
      },
      gallery: [
        { src: '../demos/barbearia/g1.jpg', alt: 'Barba sendo aparada com tesoura' }, // unsplash.com/photos/4k60yfGy7fU
        { src: '../demos/barbearia/g2.jpg', alt: 'Barbeiro cortando o cabelo com tesoura e pente' }, // unsplash.com/photos/tgPrIYnW3g4
        { src: '../demos/barbearia/g3.jpg', alt: 'Máquinas, tesoura, pente e pomadas sobre a bancada' }, // unsplash.com/photos/MNu0n-3BIKs
        { src: '../demos/barbearia/g4.jpg', alt: 'Cadeira de barbeiro cromada' }, // unsplash.com/photos/dU6eE_j2My8
        { src: '../demos/barbearia/g5.jpg', alt: 'Cliente na cadeira com toalha quente' }, // unsplash.com/photos/IvQeAVeJULw
        { src: '../demos/barbearia/g6.jpg', alt: 'Acabamento do corte com tesoura de desbaste' }, // unsplash.com/photos/DrG4V5skbMY
      ],
    },
    booking: {
      versionName: 'Site com agendamento',
      priceLabel: 'Valor sob consulta',
      staffLabel: 'barbeiro',
      staff: [
        { id: 'rafael', name: 'Rafael', role: 'Degradê e cortes modernos', photo: '../demos/barbearia/rafael.jpg' },
        { id: 'lucas', name: 'Lucas', role: 'Barba e acabamento', photo: '../demos/barbearia/lucas.jpg' },
        { id: 'bruno', name: 'Bruno', role: 'Cortes clássicos', photo: '../demos/barbearia/bruno.jpg' },
      ],
      services: [
        { id: 'corte', name: 'Corte masculino', detail: 'Corte tradicional com acabamento.', minutes: 30, price: 40 },
        { id: 'barba', name: 'Barba completa', detail: 'Barba, toalha quente e finalização.', minutes: 30, price: 30 },
        { id: 'combo', name: 'Corte + barba', detail: 'O combo mais pedido da casa.', minutes: 60, price: 60 },
        { id: 'pigmentacao', name: 'Pigmentação', detail: 'Realce de visual com resultado natural.', minutes: 30, price: 35 },
      ],
      open: { 0: null, 1: null, 2: ['09:00', '20:00'], 3: ['09:00', '20:00'], 4: ['09:00', '20:00'], 5: ['09:00', '20:00'], 6: ['08:00', '17:00'] },
      slotMinutes: 30,
      sampleClients: ['Carlos M.', 'Diego S.', 'Henrique A.', 'Matheus R.', 'Paulo V.', 'Thiago L.', 'Vinícius C.', 'André P.'],
    },
  },
  {
    id: 'restaurante',
    segment: 'Restaurante',
    business: 'Cozinha da Serra',
    theme: 'dark',
    colors: { bg: '#130d09', surface: '#1f1611', text: '#f5ecdd', accent: '#f2c14e', accentInk: '#1a1207' },
    tagline: 'Cardápio com fotos, pedidos para entrega ou retirada e reserva de mesa.',
    hero: {
      kicker: 'Comida mineira · Sete Lagoas',
      title: 'Comida mineira de verdade, do fogão a lenha para a sua mesa.',
      lede: 'Veja o cardápio do dia e faça seu pedido pelo WhatsApp. Entregamos na cidade toda ou você retira no balcão.',
      cta: 'Fazer meu pedido',
    },
    panel: {
      title: 'Prato do dia · quarta',
      rows: [
        { label: 'Feijão tropeiro com torresmo', value: 'R$ 32' },
        { label: 'Frango com quiabo', value: 'R$ 29' },
        { label: 'Marmitex executivo', value: 'R$ 22' },
        { label: 'Entrega', value: 'até 40 min', on: true },
      ],
      foot: 'Pedidos das 11h às 14h30',
    },
    restaurant: {
      versionName: 'Site com pedidos e reservas',
      priceLabel: 'Valor sob consulta',
      name: ['Cozinha da Serra', 'Restaurante'],
      since: '2011',
      heroLine: '15 anos de comida mineira em Sete Lagoas',
      hero: '../demos/restaurante/hero-prato.jpg', // unsplash.com/photos/JJ7Je0Kz8MI
      menuHero: '../demos/restaurante/cardapio-hero.jpg', // unsplash.com/photos/oyUqUV1Q0Zg
      reservePhoto: '../demos/restaurante/reserva.jpg', // unsplash.com/photos/B9u0niA8UEM
      storyPhoto: '../demos/restaurante/historia.jpg', // unsplash.com/photos/bKRxFUY981c
      delivery: { fee: 7, freeFrom: 120, minutes: '40 a 50 min' },
      menu: [
        {
          id: 'pratos',
          name: 'Pratos principais',
          items: [
            { id: 'picanha', name: 'Picanha na chapa', desc: 'Para 2 pessoas, com arroz, feijão tropeiro e vinagrete', price: 119, img: '../demos/restaurante/picanha.jpg', tag: 'Mais pedido',
              options: [
                { id: 'ponto', label: 'Ponto da carne', type: 'one', choices: [{ id: 'mal', label: 'Mal passada' }, { id: 'ponto', label: 'Ao ponto' }, { id: 'bem', label: 'Bem passada' }] },
                { id: 'extra', label: 'Adicionais', type: 'many', choices: [{ id: 'farofa', label: 'Farofa extra', price: 6 }, { id: 'mandioca', label: 'Mandioca frita', price: 12 }] },
              ] },
            { id: 'costelinha', name: 'Costelinha ao molho', desc: 'Cozida lentamente, com angu e couve', price: 52, img: '../demos/restaurante/costelinha.jpg' },
            { id: 'contrafile', name: 'Contra-filé com fritas', desc: 'Grelhado, com arroz e salada', price: 49, img: '../demos/restaurante/contrafile.jpg',
              options: [{ id: 'ponto', label: 'Ponto da carne', type: 'one', choices: [{ id: 'mal', label: 'Mal passado' }, { id: 'ponto', label: 'Ao ponto' }, { id: 'bem', label: 'Bem passado' }] }] },
            { id: 'frango', name: 'Frango caipira assado', desc: 'Meio frango com batatas e farofa', price: 44, img: '../demos/restaurante/frango.jpg' },
            { id: 'carne-panela', name: 'Carne de panela', desc: 'Com batatas, arroz e feijão', price: 42, img: '../demos/restaurante/carne-panela.jpg' },
          ],
        },
        {
          id: 'petiscos',
          name: 'Petiscos',
          items: [
            { id: 'pao-queijo', name: 'Pão de queijo da casa', desc: 'Porção com 10, saído do forno', price: 18, img: '../demos/restaurante/pao-de-queijo.jpg', tag: 'Saído do forno',
              options: [{ id: 'qtd', label: 'Tamanho', type: 'one', choices: [{ id: '10', label: '10 unidades' }, { id: '20', label: '20 unidades', price: 14 }] }] },
            { id: 'espetinhos', name: 'Tábua de espetinhos', desc: 'Frango, linguiça e carne, com molhos da casa', price: 46, img: '../demos/restaurante/espetinhos.jpg' },
            { id: 'caldo', name: 'Caldo de feijão', desc: 'Com torresmo e cheiro-verde', price: 16, img: '../demos/restaurante/caldo.jpg' },
            { id: 'fritas', name: 'Batata frita rústica', desc: 'Com alecrim e maionese da casa', price: 24, img: '../demos/restaurante/fritas.jpg',
              options: [{ id: 'extra', label: 'Adicionais', type: 'many', choices: [{ id: 'cheddar', label: 'Cheddar', price: 6 }, { id: 'bacon', label: 'Bacon', price: 7 }] }] },
          ],
        },
        {
          id: 'bebidas',
          name: 'Bebidas',
          items: [
            { id: 'suco', name: 'Suco natural', desc: '500 ml', price: 11, img: '../demos/restaurante/suco.jpg',
              options: [
                { id: 'sabor', label: 'Sabor', type: 'one', choices: [{ id: 'laranja', label: 'Laranja' }, { id: 'maracuja', label: 'Maracujá' }, { id: 'abacaxi', label: 'Abacaxi com hortelã' }] },
                { id: 'acucar', label: 'Açúcar', type: 'one', choices: [{ id: 'com', label: 'Com açúcar' }, { id: 'sem', label: 'Sem açúcar' }] },
              ] },
            { id: 'caipirinha', name: 'Caipirinha de limão', desc: 'Cachaça mineira artesanal', price: 22, img: '../demos/restaurante/caipirinha.jpg' },
            { id: 'cerveja', name: 'Chope', desc: 'Caneca de 400 ml', price: 14, img: '../demos/restaurante/cerveja.jpg' },
            { id: 'drinks', name: 'Drinks da casa', desc: 'Pergunte pelo drink do dia', price: 26, img: '../demos/restaurante/drinks.jpg' },
          ],
        },
        {
          id: 'sobremesas',
          name: 'Sobremesas',
          items: [
            { id: 'pudim', name: 'Pudim de leite', desc: 'Receita da vó, com calda de caramelo', price: 14, img: '../demos/restaurante/pudim.jpg' },
            { id: 'pudim-dl', name: 'Pudim de doce de leite', desc: 'Doce de leite de Minas', price: 16, img: '../demos/restaurante/pudim-doce-leite.jpg' },
            { id: 'brownie', name: 'Brownie com sorvete', desc: 'Brownie da casa com sorvete de creme e calda', price: 22, img: '../demos/restaurante/brownie.jpg' }, // unsplash.com/photos/vhlMKoHdmDc
          ],
        },
      ],
      ambience: [
        { src: '../demos/restaurante/amb1.jpg', alt: 'Mesa comprida posta com velas para um jantar' }, // unsplash.com/photos/0hAdietsUrE
        { src: '../demos/restaurante/amb2.jpg', alt: 'Salão do restaurante à meia-luz' }, // unsplash.com/photos/EjHiN2KxTO4
        { src: '../demos/restaurante/amb3.jpg', alt: 'Área reservada com mesas de madeira' }, // unsplash.com/photos/4OcwZ7SwsJI
        { src: '../demos/restaurante/amb4.jpg', alt: 'Prato servido com vinho na mesa' }, // unsplash.com/photos/cH5IPjaAYyo
      ],
      shifts: {
        0: [['11:30', '15:30']],
        2: [['11:30', '14:30'], ['19:00', '22:30']],
        3: [['11:30', '14:30'], ['19:00', '22:30']],
        4: [['11:30', '14:30'], ['19:00', '22:30']],
        5: [['11:30', '14:30'], ['19:00', '23:00']],
        6: [['11:30', '15:30'], ['19:00', '23:00']],
      },
      tablesPerSlot: 4,
      maxPeople: 12,
      areas: ['Salão', 'Varanda'],
      sampleClients: ['Família Souza', 'Marina L.', 'Roberto e Ana', 'Cláudia M.', 'Equipe Lagoa Tech', 'Jorge P.', 'Patrícia S.', 'Lucas e amigos'],
    },
    servicesTitle: 'Cardápio',
    services: [
      { name: 'Self-service por quilo', detail: 'Almoço de segunda a sábado', price: 'R$ 69/kg' },
      { name: 'Marmitex', detail: 'Arroz, feijão, mistura e salada', price: 'R$ 22' },
      { name: 'Feijoada (sábado)', detail: 'Serve duas pessoas', price: 'R$ 75' },
      { name: 'Sobremesas caseiras', detail: 'Doce de leite, ambrosia e pudim', price: 'R$ 9' },
    ],
    perks: [
      { icon: 'rocket', title: 'Entrega rápida', text: 'Motoboy próprio para a cidade toda.' },
      { icon: 'sparkles', title: 'Feito na hora', text: 'Tempero caseiro, sem nada congelado.' },
      { icon: 'mapPin', title: 'Fácil de chegar', text: 'Estacionamento em frente ao restaurante.' },
    ],
    about: 'Receitas de família servidas há mais de dez anos. O cardápio muda todo dia, e o pedido sai do WhatsApp direto para a cozinha.',
    hours: [
      { days: 'Terça a sexta', time: '11h30 às 14h30 · 19h às 22h30' },
      { days: 'Sábado', time: '11h30 às 15h30 · 19h às 23h' },
      { days: 'Domingo', time: '11h30 às 15h30' },
      { days: 'Segunda', time: 'Fechado' },
    ],
  },
  {
    id: 'clinica',
    segment: 'Clínica odontológica',
    business: 'Odonto Lagoa',
    theme: 'light',
    colors: { bg: '#fbfdfd', surface: '#eef6f5', text: '#0c1f29', accent: '#00695f', accentInk: '#ffffff' },
    tagline: 'Tratamentos, equipe, agendamento de consulta e painel com agenda e pacientes.',
    hero: {
      kicker: 'Saúde bucal e bem-estar',
      title: 'Sorriso saudável para uma vida mais confiante.',
      lede: 'Tratamentos modernos, atendimento humanizado e tecnologia de ponta para cuidar do seu sorriso em todas as fases da vida.',
      cta: 'Agendar consulta',
    },
    panel: {
      title: 'Agenda da semana',
      rows: [
        { label: 'Avaliação inicial', value: 'Gratuita', on: true },
        { label: 'Primeiro horário livre', value: 'Quinta, 9h' },
        { label: 'Convênios', value: 'Principais aceitos' },
        { label: 'Emergência', value: 'Mesmo dia', on: true },
      ],
      foot: 'Confirmação pelo WhatsApp',
    },
    servicesTitle: 'Tratamentos',
    services: [
      { name: 'Limpeza e prevenção', detail: 'Check-up completo com orientação', price: 'a partir de R$ 150' },
      { name: 'Clareamento', detail: 'No consultório ou caseiro', price: 'a partir de R$ 600' },
      { name: 'Ortodontia', detail: 'Aparelho fixo ou alinhador', price: 'sob avaliação' },
      { name: 'Implantes', detail: 'Planejamento com exame digital', price: 'sob avaliação' },
    ],
    perks: [
      { icon: 'checks', title: 'Equipe especializada', text: 'Cada tratamento com o profissional certo.' },
      { icon: 'sparkles', title: 'Atendimento sem pressa', text: 'Tudo explicado antes de começar.' },
      { icon: 'message', title: 'Lembrete da consulta', text: 'Aviso pelo WhatsApp um dia antes.' },
    ],
    about: 'Uma clínica pensada para quem tem receio de dentista: ambiente tranquilo, explicação clara de cada etapa e orçamento antes de qualquer tratamento.',
    hours: [
      { days: 'Segunda a sexta', time: '8h às 19h' },
      { days: 'Sábado', time: '8h às 12h' },
      { days: 'Domingo', time: 'Fechado' },
    ],
    dental: {
      brand: ['Odonto Lagoa', 'Clínica odontológica'],
      heroTitle: ['Sorriso saudável para uma vida', 'mais confiante.'],
      cover: '../demos/odonto/topo-celular.jpg',
      treatments: [
        { icon: 'tooth', name: 'Clínico Geral', text: 'Prevenção, diagnóstico e cuidados de rotina.', serviceId: 'avaliacao' },
        { icon: 'braces', name: 'Ortodontia', text: 'Aparelho fixo, alinhadores e correção do sorriso.', serviceId: 'ortodontia' },
        { icon: 'implant', name: 'Implantes', text: 'Mais segurança, estabilidade e qualidade de vida.', serviceId: 'implante' },
        { icon: 'toothSparkle', name: 'Estética Dental', text: 'Clareamento, lentes de contato e harmonização do sorriso.', serviceId: 'clareamento' },
        { icon: 'gum', name: 'Periodontia', text: 'Saúde da gengiva e prevenção de perdas dentárias.', serviceId: 'limpeza' },
        { icon: 'tooth', name: 'Cirurgia Oral', text: 'Extrações, sisos e outros procedimentos.', serviceId: 'avaliacao' },
      ],
      team: {
        ana: { name: 'Dra. Ana Ribeiro', cro: 'CRO-MG 12345', bio: 'Atende adultos e crianças, do check-up à estética. Explica cada etapa antes de começar e acompanha o paciente até o fim do tratamento.', tags: ['Avaliação inicial', 'Limpeza e prevenção', 'Clareamento dental'] },
        marcos: { name: 'Dr. Marcos Alves', cro: 'CRO-MG 67890', bio: 'Cuida do planejamento e da instalação de implantes, com exame digital e retorno em cada fase da cicatrização.', tags: ['Implante dentário', 'Cirurgia oral', 'Avaliação inicial'] },
        juliana: { name: 'Dra. Juliana Castro', cro: 'CRO-MG 54321', bio: 'Trabalha com aparelho fixo e alinhadores para adolescentes e adultos, com consultas de manutenção no horário marcado.', tags: ['Aparelho fixo', 'Alinhadores', 'Manutenção'] },
      },
      reviews: [
        { name: 'Rafael C.', photo: '../demos/odonto/rafael.jpg', text: 'Atendimento excelente! Equipe muito atenciosa e resultado acima das minhas expectativas.' },
        { name: 'Mariana S.', photo: '../demos/odonto/mariana.jpg', text: 'Ambiente acolhedor, profissionais qualificados e muito cuidado em cada detalhe. Recomendo!' },
        { name: 'Daniel M.', photo: '../demos/odonto/daniel.jpg', text: 'Fiz meu implante e foi uma experiência tranquila. Hoje estou muito satisfeito!' },
        { name: 'Patrícia L.', text: 'Marquei pelo site em dois minutos e fui atendida no horário certinho.' },
        { name: 'Eduardo N.', text: 'Levei meu filho com medo de dentista e ele saiu de lá pedindo para voltar.' },
      ],
    },
    booking: {
      versionName: 'Site com agendamento',
      priceLabel: 'Valor sob consulta',
      staffLabel: 'dentista',
      staff: [
        { id: 'ana', name: 'Dra. Ana Ribeiro', role: 'Clínica Geral e Estética Dental', photo: '../demos/odonto/ana.jpg' },
        { id: 'marcos', name: 'Dr. Marcos Alves', role: 'Implantodontia', photo: '../demos/odonto/marcos.jpg' },
        { id: 'juliana', name: 'Dra. Juliana Castro', role: 'Ortodontia', photo: '../demos/odonto/juliana.jpg' },
      ],
      // Valores usados só no painel (financeiro). O site não anuncia preço de tratamento.
      services: [
        { id: 'avaliacao', name: 'Avaliação inicial', minutes: 30, price: 120 },
        { id: 'limpeza', name: 'Limpeza e prevenção', minutes: 60, price: 220, staffIds: ['ana'] },
        { id: 'clareamento', name: 'Clareamento dental', minutes: 60, price: 600, staffIds: ['ana'] },
        { id: 'ortodontia', name: 'Ortodontia', minutes: 30, price: 180, staffIds: ['juliana'] },
        { id: 'implante', name: 'Implante dentário', minutes: 60, price: 1800, staffIds: ['marcos'] },
      ],
      open: { 0: null, 1: ['08:00', '19:00'], 2: ['08:00', '19:00'], 3: ['08:00', '19:00'], 4: ['08:00', '19:00'], 5: ['08:00', '19:00'], 6: ['08:00', '12:00'] },
      slotMinutes: 30,
      // Mesmos nomes dos pacientes de exemplo em dental/patients.ts.
      sampleClients: ['Marcelo Lima', 'Carlos Mendes', 'Letícia Rocha', 'João Martins', 'Juliana Costa', 'Fernanda Silva', 'Marcos Oliveira', 'Mariana Dias'],
      sampleStatuses: ['confirmado', 'confirmado', 'pendente', 'confirmado', 'pendente', 'pendente'],
    },
  },
  {
    id: 'oficina',
    segment: 'Oficina mecânica',
    business: 'AutoPeças Prime',
    theme: 'light',
    colors: { bg: '#fafafb', surface: '#ffffff', text: '#11151c', accent: '#ffa800', accentInk: '#14110a' },
    tagline: 'Autopeças e serviços no mesmo site, com orçamento e agendamento.',
    hero: {
      kicker: 'Autopeças e oficina mecânica',
      title: 'Manutenção e peças para o seu veículo, com confiança.',
      lede: 'Serviços mecânicos especializados e um catálogo completo de autopeças, com qualidade e garantia.',
      cta: 'Agendar serviço',
    },
    panel: { title: '', rows: [], foot: '' }, // não usado: a oficina tem visual próprio
    servicesTitle: 'Nossos Serviços',
    services: [
      { name: 'Troca de óleo', detail: 'Óleo e filtro com a especificação correta.', price: 'a partir de R$ 140' },
      { name: 'Revisão de freios', detail: 'Pastilhas, discos e sistema completo.', price: 'a partir de R$ 250' },
      { name: 'Diagnóstico eletrônico', detail: 'Identificação precisa de falhas via scanner.', price: 'R$ 80' },
      { name: 'Alinhamento e balanceamento', detail: 'Mais estabilidade, segurança e vida útil dos pneus.', price: 'R$ 90' },
    ],
    perks: [
      { icon: 'truck', title: 'Entrega rápida', text: 'Em Sete Lagoas e região' },
      { icon: 'shield', title: 'Peças de qualidade', text: 'Marcas reconhecidas' },
      { icon: 'tools', title: 'Serviço especializado', text: 'Mecânicos experientes' },
      { icon: 'card', title: 'Pagamento facilitado', text: 'Pix, cartão e parcelamento' },
    ],
    about: 'Há mais de 10 anos em Sete Lagoas, unimos autopeças de qualidade e serviços mecânicos em um só lugar, com atendimento transparente, profissionais qualificados e foco na sua segurança.',
    hours: [
      { days: 'Segunda a sexta', time: '8h às 18h' },
      { days: 'Sábado', time: '8h às 12h' },
      { days: 'Domingo', time: 'Fechado' },
    ],
    garage: { cover: '../demos/oficina/topo.jpg' },
    booking: {
      versionName: 'Loja + agendamento',
      priceLabel: 'sob consulta',
      staffLabel: 'mecânico',
      panelLabel: 'Painel da oficina',
      cta: 'Testar loja e agendamento',
      staff: [
        { id: 'eduardo', name: 'Eduardo', role: 'Mecânico' },
        { id: 'andre', name: 'André', role: 'Mecânico e eletricista' },
        { id: 'sergio', name: 'Sérgio', role: 'Suspensão e alinhamento' },
      ],
      services: [
        { id: 'oleo', name: 'Troca de óleo', minutes: 60, price: 140 },
        { id: 'revisao', name: 'Revisão geral', minutes: 120, price: 250 },
        { id: 'suspensao', name: 'Suspensão', minutes: 120, price: 180, staffIds: ['sergio', 'eduardo'] },
        { id: 'bateria', name: 'Bateria', minutes: 30, price: 60 },
        { id: 'outro', name: 'Outro serviço', minutes: 60, price: 80 },
      ],
      open: { 0: null, 1: ['08:00', '18:00'], 2: ['08:00', '18:00'], 3: ['08:00', '18:00'], 4: ['08:00', '18:00'], 5: ['08:00', '18:00'], 6: ['08:00', '12:00'] },
      slotMinutes: 30,
      // Mesmos nomes dos clientes de exemplo em garage/store.ts.
      sampleClients: ['João Martins', 'Fernanda Silva', 'Marcos Oliveira', 'Letícia Rocha', 'Rafael Costa', 'Juliana Dias', 'Paulo Henrique', 'Beatriz Nunes'],
      sampleStatuses: ['confirmado', 'confirmado', 'confirmado', 'pendente', 'pendente'],
    },
  },
];

export const demoHref = (id: string, fromRoot = true, v: DemoVersion = 'expresso') =>
  (fromRoot ? './demo/' : './') + '?s=' + id + (v === 'expresso' ? '' : '&v=' + v);

export const versionLabel = (d: Demo, v: DemoVersion) => {
  const pro = proOf(d);
  if (!pro || v === 'expresso') return 'Site Expresso';
  return v === 'painel' ? pro.panelLabel : pro.versionName;
};

export const demoMessage = (d: Demo, action?: string, v: DemoVersion = 'expresso') =>
  `Olá! Vi a demonstração de site para ${d.segment.toLowerCase()} (${versionLabel(d, v)}) no site da Connect Dreams` +
  (action ? ` (cliquei em "${action}")` : '') +
  ' e quero um site assim para o meu negócio.';
