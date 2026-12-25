/* ============================================================
   CONTEÚDO EDITÁVEL: altere aqui sem mexer no layout.
   ============================================================ */
import type { IconName } from "./components/Icon";

export const CONFIG = {
  companyName: "Connect Dreams",
  // Mostra selos "Demo" / "Provisório" e avisos de configuração.
  showDemoLabels: false,
  // Endpoint que recebe POST JSON do formulário: a Edge Function `contact` do Supabase,
  // definida em VITE_CONTACT_ENDPOINT (.env.local). Vazio = valida, mas NÃO envia e avisa.
  form: { endpoint: import.meta.env.VITE_CONTACT_ENDPOINT ?? "" },
  contacts: {
    whatsapp: "5531999632923", // apenas dígitos com DDI, ex.: '5511999999999'
    email: "contatoconnectdreams@gmail.com", // ex.: 'contato@suaempresa.com.br'
    linkedin: "https://www.linkedin.com/in/amanda-almeida-bab4541ab/", // URL completa da página da empresa
    github: "https://github.com/MandaAlmeida", // URL completa da organização
  },
  profiles: {
    // links pessoais da seção "Sobre mim"
    linkedin: "https://www.linkedin.com/in/amanda-almeida-bab4541ab/",
    github: "https://github.com/MandaAlmeida",
    portfolio: "",
  },
  privacyUrl: "", // preencha quando a política estiver publicada
};

export const CATEGORIES = [
  "Aplicações web",
  "Sistemas empresariais",
  "Aplicativos mobile",
  "Inteligência artificial",
  "APIs e back-end",
  "Automações e integrações",
  "Projetos personalizados",
] as const;

export type Project = {
  /** Também é o endereço do projeto: #/projetos/<id> */
  id: string;
  demo?: boolean;
  published?: boolean;
  category: (typeof CATEGORIES)[number];
  name: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  demoUrl: string;
  /** Texto do botão do demoUrl. Padrão: "Ver demonstração". Use "Ver site" para sites em produção. */
  demoLabel?: string;
  repoUrl: string;
  /** URL da capa. Vazio = capa tipográfica gerada. */
  cover?: string;
  /** Capturas de tela (src + descrição para leitores de tela). Vazio = blocos de exemplo. */
  gallery: { src: string; alt: string; portrait?: boolean }[];
};

/** Arquivos em public/ (funciona em qualquer subpasta de hospedagem). */
const asset = (path: string) => import.meta.env.BASE_URL + path;
const GTS = "projects/gestao-contabil-crm/";
const GTW = "projects/goldtech-site/";
const ATL = "projects/atual-autopecas/";
const GAL = "projects/galeria-de-arte/";
const TOT = "projects/total-pecas/";

/* ---------- WhatsApp: cada botão abre a conversa com uma mensagem pronta ---------- */
export const waLink = (message: string) =>
  `https://wa.me/${CONFIG.contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export const WA_MESSAGES = {
  geral: "Olá! Vim pelo site da Connect Dreams e gostaria de saber mais sobre a criação de um site.",
  expresso: "Olá! Vim pelo site da Connect Dreams e quero contratar o Site Expresso (R$ 500).",
  profissional: "Olá! Vim pelo site da Connect Dreams e quero contratar o Site Profissional (R$ 1.000).",
  sobMedida: "Olá! Vim pelo site da Connect Dreams e gostaria de um orçamento para um projeto sob medida.",
  campanha: "Olá! Vim pelo site da Connect Dreams e quero conectar meu negócio a 2027 (campanha Conecte-se a 2027).",
};

/* ---------- Planos e preços ---------- */
export type Plan = {
  id: string;
  name: string;
  price: string;
  priceNote: string;
  badge?: string;
  featured?: boolean;
  ideal: string;
  includes: string[];
  deadline?: string;
  cta: string;
  message: string;
};

export const PLANS: Plan[] = [
  {
    id: "expresso",
    name: "Site Expresso",
    price: "R$ 500",
    priceNote: "Pagamento único",
    ideal: "Ideal para pequenos negócios que querem começar sua presença digital.",
    includes: [
      "Página única (One-Page)",
      "Apresentação da empresa e dos serviços",
      "Botão flutuante de WhatsApp",
      "Mapa de localização",
      "Design adaptado para celular",
    ],
    deadline: "Entrega em até 5 dias úteis",
    cta: "Quero começar",
    message: WA_MESSAGES.expresso,
  },
  {
    id: "profissional",
    name: "Site Profissional",
    price: "R$ 1.000",
    priceNote: "Pagamento único",
    badge: "Mais escolhido",
    featured: true,
    ideal: "Ideal para empresas que desejam fortalecer sua marca e conquistar novas oportunidades.",
    includes: [
      "Até 4 páginas (Início, Sobre, Serviços/Produtos, Contato)",
      "Botões de WhatsApp estratégicos",
      "Formulário de orçamento",
      "SEO local otimizado para o Google",
    ],
    deadline: "Entrega a partir de 10 dias úteis, conforme o tamanho do site",
    cta: "Quero meu site",
    message: WA_MESSAGES.profissional,
  },
  {
    id: "sob-medida",
    name: "Sistemas & Projetos Sob Medida",
    price: "Sob consulta",
    priceNote: "orçamento personalizado",
    ideal: "Para operações que precisam de mais do que um site.",
    includes: [
      "Catálogo completo de produtos",
      "Painéis administrativos",
      "Integrações com outros sistemas",
      "Aplicativos",
    ],
    cta: "Solicitar Orçamento",
    message: WA_MESSAGES.sobMedida,
  },
];

/* Condições comerciais, exibidas abaixo dos planos. Confirmadas pela Amanda em 24/12/2026. */
export const PLAN_TERMS: { title: string; text: string }[] = [
  { title: "Pagamento", text: "Pix, cartão de crédito em até 5x ou entrada + restante na entrega." },
  { title: "Domínio", text: "Pago à parte, direto no Registro.br (cerca de R$ 40/ano). Nós configuramos tudo." },
  {
    title: "Hospedagem e suporte",
    text: "Opcional, R$ 79/mês: hospedagem, suporte e alterações. Sem o plano, o site fica no ar em hospedagem básica gratuita, sem ajustes nem suporte.",
  },
  { title: "Ajustes", text: "3 rodadas de ajustes inclusas antes da entrega." },
  { title: "Prazo", text: "Contado a partir do recebimento das informações e materiais (logo, fotos, textos)." },
];

/* ---------- Campanha temporária (desligue com enabled: false) ---------- */
export const CAMPAIGN = {
  enabled: true,
  kicker: "Connect Dreams — Conecte-se a 2027",
  title: "O próximo ano merece mais do que novos planos. Merece novas conexões.",
  text: "Dê o primeiro passo para transformar sua presença digital e abrir as portas para novas oportunidades.",
  priceLabel: "Sites profissionais a partir de",
  price: "R$ 500",
  cta: "Quero conectar meu negócio a 2027",
  message: WA_MESSAGES.campanha,
};

/* ---------- Perguntas frequentes (antes do contato) ---------- */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "Preciso pagar mensalidade pelo site?",
    a: "Não. O desenvolvimento tem pagamento único. O plano de hospedagem e suporte (R$ 79/mês) é opcional: sem ele, o site fica no ar em uma hospedagem básica gratuita, sem ajustes nem suporte. O domínio (.com.br) é pago à parte, direto no Registro.br.",
  },
  {
    q: "Quais são as formas de pagamento?",
    a: "Pix, cartão de crédito em até 5x ou entrada + restante na entrega.",
  },
  {
    q: "Em quanto tempo meu site ficará pronto?",
    a: "O Site Expresso fica pronto em até 5 dias úteis. O Site Profissional leva a partir de 10 dias úteis: o prazo final depende do número de páginas, dos recursos e do conteúdo, e é combinado com você no orçamento. Projetos maiores, como lojas e sistemas, ganham um cronograma próprio. Os prazos contam a partir do recebimento das suas informações (logo, fotos, serviços e endereço).",
  },
  {
    q: "Preciso ter conhecimento de tecnologia?",
    a: "Não. Você só envia as informações do seu negócio. Nós desenvolvemos, configuramos e publicamos tudo, e entregamos o site pronto para receber clientes.",
  },
  {
    q: "Meu site funcionará no celular?",
    a: "Sim. Todos os sites são feitos para funcionar bem no celular, no tablet e no computador.",
  },
  {
    q: "Meu site aparecerá no Google?",
    a: "Sim, o site é preparado para ser encontrado no Google, e o Site Profissional inclui SEO local para buscas na sua região. A posição nos resultados depende do Google e da concorrência, por isso não prometemos o primeiro lugar.",
  },
  {
    q: "Posso solicitar alterações depois da entrega?",
    a: "Sim. Antes da entrega, 3 rodadas de ajustes já estão inclusas. Depois, as alterações são feitas pelo plano de hospedagem e suporte.",
  },
];

/* ---------- Depoimentos: só aparecem quando houver pelo menos um (use textos reais, com autorização) ---------- */
export const TESTIMONIALS: { quote: string; name: string; company: string }[] = [];

/* ---------- Portfólio: carrossel de sites em destaque (notebook + celular) ---------- */
export type Featured = {
  name: string;
  segment: string;
  url: string;
  text: string;
  desktop: string;
  mobile: string;
};

export const FEATURED: Featured[] = [
  {
    name: "Total Comércio de Peças",
    segment: "Autopeças · Divinópolis e Nova Serrana",
    url: "https://totalcomerciodepecas.com.br/",
    text: "Vitrine digital desenvolvida para facilitar o contato de clientes locais e agilizar pedidos de orçamento via WhatsApp.",
    desktop: asset(TOT + "desktop.jpg"),
    mobile: asset(TOT + "mobile.jpg"),
  },
  {
    name: "Atual Autopeças",
    segment: "Autopeças · Sete Lagoas",
    url: "https://atualautopecassetelagoas.com.br/",
    text: "Site em domínio próprio que leva quem pesquisa peças no Google direto ao orçamento pelo WhatsApp, com categorias, marcas e rota até a loja.",
    desktop: asset(ATL + "mockup-desktop.jpg"),
    mobile: asset(ATL + "mockup-mobile.jpg"),
  },
  {
    name: "Gold Tech Sistemas",
    segment: "Software para varejo · Sete Lagoas",
    url: "https://goldtechsistemas.vercel.app/",
    text: "Landing page que apresenta o sistema, mostra a confiança de mais de 230 clientes e transforma visitas em pedidos de demonstração.",
    desktop: asset(GTW + "mockup-desktop.jpg"),
    mobile: asset(GTW + "mockup-mobile.jpg"),
  },
];

// Para ocultar um projeto sem apagá-lo, use published: false.
export const PROJECTS: Project[] = [
  {
    id: "total-pecas",
    published: true,
    category: "Aplicações web",
    name: "Site da Total Comércio de Peças",
    summary:
      "Vitrine digital de uma rede de autopeças de Divinópolis e Nova Serrana, feita para levar clientes locais direto ao orçamento pelo WhatsApp.",
    problem:
      "Com duas lojas em cidades diferentes, o cliente precisava descobrir rápido qual unidade fica mais perto, como chegar e como pedir um orçamento sem precisar ligar.",
    solution:
      "Site responsivo com hero de chamada direta, seção institucional, diferenciais de qualidade e preço, cartões das duas lojas com endereço, telefone, WhatsApp e rota no mapa, página de garantia, formulário de contato e botão flutuante de WhatsApp em todas as telas.",
    stack: ["HTML", "CSS", "JavaScript", "Google Maps", "WhatsApp"],
    demoUrl: "https://totalcomerciodepecas.com.br/",
    demoLabel: "Ver site",
    repoUrl: "",
    cover: asset(TOT + "desktop.jpg"),
    gallery: [
      {
        src: asset(TOT + "quem-somos.jpg"),
        alt: "Seção Quem Somos e faixa com os diferenciais qualidade e procedência e melhor preço da cidade",
      },
      {
        src: asset(TOT + "lojas.jpg"),
        alt: "Cartões das lojas de Divinópolis e Nova Serrana com endereço, telefone, WhatsApp e botão Como chegar",
      },
      {
        src: asset(TOT + "garantia.jpg"),
        alt: "Seção Nossa Garantia com a lista de compromissos da loja",
      },
      {
        src: asset(TOT + "contato.jpg"),
        alt: "Seção Fale Conosco com e-mails, telefones, horário de funcionamento e formulário de mensagem",
      },
      {
        src: asset(TOT + "mobile.jpg"),
        alt: "Versão do site no celular, com chamada principal e botões de WhatsApp e orçamento",
        portrait: true,
      },
    ],
  },
  {
    id: "gestao-contabil-crm",
    published: true,
    category: "Sistemas empresariais",
    name: "Gestão para escritórios de contabilidade",
    summary:
      "Sistema de gestão que reúne clientes, mensalidades, serviços, certificados digitais, renovações e Sintegra em um só painel.",
    problem:
      "Escritórios de contabilidade acompanham clientes, cobranças, certificados digitais e obrigações fiscais em controles separados, e os vencimentos acabam passando sem aviso.",
    solution:
      "Sistema com painéis de clientes e financeiro, contas a pagar e receber, serviços com NF-e e NFC-e, despesas fixas, controle de validade de certificados e renovações, prazos do Sintegra, anotações e calendário de tarefas. Notificações automáticas de vencimento (inclusive no navegador) e relatórios em PDF e Excel. Login com recuperação de senha, tema claro e escuro.",
    stack: [
      "React",
      "TypeScript",
      "Firebase",
      "Tailwind CSS",
      "shadcn/ui",
      "Recharts",
    ],
    demoUrl: "https://gestao-contabil-crm.vercel.app/",
    repoUrl: "https://github.com/MandaAlmeida/gestao-contabil-crm",
    cover: asset(GTS + "capa.jpg"),
    gallery: [
      {
        src: asset(GTS + "dashboard-financeiro.jpg"),
        alt: "Visão financeira do mês com entradas, saídas, saldo, valores a receber e detalhamento por origem",
      },
      {
        src: asset(GTS + "clientes.jpg"),
        alt: "Lista de clientes com busca, filtros, tipo fiscal ou gerencial, contato e pendências de cada um",
      },
      {
        src: asset(GTS + "financeiro.jpg"),
        alt: "Mensalidades com totais recebidos, a receber e vencidos, filtros e botão para dar baixa em cada cobrança",
      },
      {
        src: asset(GTS + "servicos.jpg"),
        alt: "Serviços avulsos com valores a receber, vencimentos e campos para anexar NF-e e NFC-e",
      },
      {
        src: asset(GTS + "despesas.jpg"),
        alt: "Despesas do escritório com totais pagos, a pagar e vencidos, despesas fixas e status de pagamento",
      },
      {
        src: asset(GTS + "certificados.jpg"),
        alt: "Certificados digitais A1 e A3 por cliente, com vencimento, prazo restante e status",
      },
      {
        src: asset(GTS + "renovacao.jpg"),
        alt: "Quadro de renovações com colunas por status, de pendente a renovado, e totais de cada etapa",
      },
      {
        src: asset(GTS + "sintegra.jpg"),
        alt: "Obrigações do Sintegra por cliente, com prazo, acesso remoto e status",
      },
      {
        src: asset(GTS + "anotacoes.jpg"),
        alt: "Anotações com lista lateral, busca e editor de texto com salvamento automático",
      },
      {
        src: asset(GTS + "calendario.jpg"),
        alt: "Calendário do mês com tarefas e vencimentos, agenda do dia e próximos 7 dias",
      },
      {
        src: asset(GTS + "configuracoes.jpg"),
        alt: "Configurações com abas de perfil, preferências, notificações e segurança",
      },
    ],
  },
  {
    id: "goldtech-site",
    published: true,
    category: "Aplicações web",
    name: "Site da Gold Tech Sistemas",
    summary:
      "Site de apresentação de um sistema de gestão para o varejo de Sete Lagoas, feito para gerar pedidos de demonstração.",
    problem:
      "A Gold Tech precisava de uma presença digital que mostrasse de forma clara o que o sistema faz, para quais segmentos serve e por que confiar nele, e que transformasse visitas em contatos comerciais.",
    solution:
      "Página única com contadores de resultados, história da empresa, carrossel de segmentos atendidos, os nove módulos do sistema, telas reais, depoimentos de clientes, perguntas frequentes e formulário de contato, além de botão flutuante de WhatsApp. Leve e adaptado do celular ao computador.",
    stack: ["HTML", "CSS", "JavaScript", "Formspree", "Vercel"],
    demoUrl: "https://goldtechsistemas.vercel.app/",
    demoLabel: "Ver site",
    repoUrl: "https://github.com/goldtechsistemas/Goldtechsistemas",
    cover: asset(GTW + "hero.jpg"),
    gallery: [
      {
        src: asset(GTW + "sobre.jpg"),
        alt: "Seção Nossa História com a trajetória e a proposta de valor da Gold Tech",
      },
      {
        src: asset(GTW + "nichos.jpg"),
        alt: "Carrossel de segmentos atendidos, como restaurantes, óticas, açougues e padarias",
      },
      {
        src: asset(GTW + "recursos.jpg"),
        alt: "Grade com os nove módulos do ERP: fiscal, estoque, financeiro, PDV, relatórios e outros",
      },
      {
        src: asset(GTW + "interfaces.jpg"),
        alt: "Telas reais do sistema: dashboard, frente de caixa e financeiro",
      },
      {
        src: asset(GTW + "depoimentos.jpg"),
        alt: "Depoimentos de clientes com foto, nome e empresa",
      },
      {
        src: asset(GTW + "contato.jpg"),
        alt: "Formulário de contato e canais diretos por WhatsApp, e-mail e Instagram",
      },
    ],
  },
  {
    id: "atual-autopecas",
    published: true,
    category: "Aplicações web",
    name: "Site da Atual Autopeças",
    summary:
      "Site institucional de uma rede de autopeças de Sete Lagoas, feito para levar quem pesquisa direto ao orçamento pelo WhatsApp.",
    problem:
      "Quem procura peças pela internet precisa descobrir rápido se a loja tem o que o carro precisa, se as marcas são confiáveis, onde ela fica e como pedir um orçamento sem perder tempo.",
    solution:
      "Site leve e adaptado para celular, com a fachada da loja logo na abertura, categorias de produtos que abrem o orçamento já direcionado no WhatsApp, vitrine de marcas, seção institucional com o estoque, avaliações do Google, mapa com rota até a loja e botão flutuante de contato. Publicado em domínio próprio, com medição dos contatos recebidos.",
    stack: [
      "HTML",
      "CSS",
      "JavaScript",
      "Phosphor Icons",
      "Google Maps",
      "Google Tag Manager",
    ],
    demoUrl: "https://atualautopecassetelagoas.com.br/",
    demoLabel: "Ver site",
    repoUrl: "https://github.com/MandaAlmeida/atual-autopecas",
    cover: asset(ATL + "inicio.jpg"),
    gallery: [
      {
        src: asset(ATL + "produtos.jpg"),
        alt: "Seção de produtos com seis categorias, de suspensão a acessórios, cada uma com link para consultar preço",
      },
      {
        src: asset(ATL + "marcas.jpg"),
        alt: "Vitrine de marcas parceiras e vantagens da loja, como equipe especializada e maior estoque da cidade",
      },
      {
        src: asset(ATL + "quem-somos.jpg"),
        alt: "Seção quem somos com foto do estoque, texto sobre a rede e garantias de nota fiscal e orçamento rápido",
      },
    ],
  },
  {
    id: "galeria-de-arte",
    published: false, // oculto do site; volte para true para reexibir
    category: "Aplicações web",
    name: "Galeria de Arte: Mestres da Pintura",
    summary:
      "Museu digital educativo com dez grandes pintores, do Renascimento à arte contemporânea, cada um com uma sala própria.",
    problem:
      "Conteúdo sobre história da arte costuma chegar aos estudantes como texto corrido e imagens soltas, sem a experiência de percorrer uma exposição e comparar artistas e épocas.",
    solution:
      "Site em React com uma sala por artista (biografia, linha do tempo, estilo, obras, curiosidades e legado, cada sala com paleta própria), acervo de 39 obras com filtros por artista, movimento e período, visita virtual pelas dez salas navegável pelo teclado, busca e visualização ampliada das imagens. Obras em domínio público. Desenvolvido sob encomenda para a professora Bruna Neves.",
    stack: ["React", "Vite", "JavaScript", "CSS", "Phosphor Icons"],
    demoUrl: "https://galeria-de-arte-tan.vercel.app/",
    demoLabel: "Ver site",
    repoUrl: "https://github.com/MandaAlmeida/galeria-de-arte",
    cover: asset(GAL + "inicio.jpg"),
    gallery: [
      {
        src: asset(GAL + "obras.jpg"),
        alt: "Acervo com 39 obras e filtros por título, artista, movimento e período",
      },
      {
        src: asset(GAL + "sala-artista.jpg"),
        alt: "Sala de Vincent van Gogh com ficha biográfica, retrato, obras e nota da curadoria sobre fundo inspirado na pintura",
      },
      {
        src: asset(GAL + "visita-virtual.jpg"),
        alt: "Visita virtual na sala 1 de 10, com obras emolduradas, legendas e mapa da exposição",
      },
    ],
  },
];

export type Service = {
  enabled: boolean;
  icon: IconName;
  title: string;
  description: string;
  benefits: string[];
};

// enabled: false oculta o serviço do site.
export const SERVICES: Service[] = [
  {
    enabled: true,
    icon: "code",
    title: "Sistemas web",
    description:
      "Sistemas completos, da tela que sua equipe usa até os dados guardados com segurança, pensados para o dia a dia.",
    benefits: [
      "Interfaces rápidas e acessíveis",
      "Preparado para crescer com a empresa",
      "Fácil de manter e evoluir",
    ],
  },
  {
    enabled: true,
    icon: "layers",
    title: "Projeto completo, ponta a ponta",
    description:
      "Uma única equipe cuida de tudo: do visual às regras do seu negócio e à publicação, sem você precisar coordenar vários fornecedores.",
    benefits: [
      "Um único ponto de contato",
      "Entregas em etapas",
      "Menos dependência de terceiros",
    ],
  },
  {
    enabled: false,
    icon: "share",
    title: "APIs e integrações",
    description:
      "APIs bem desenhadas e integrações confiáveis entre os sistemas que o seu negócio já usa.",
    benefits: [
      "Contratos claros e documentados",
      "Tratamento de falhas e reprocessamento",
      "Segurança e autenticação adequadas",
    ],
  },
  {
    enabled: true,
    icon: "phone",
    title: "Aplicativos",
    description:
      "Aplicativos mobile para clientes ou equipes internas, conectados ao restante da sua operação.",
    benefits: [
      "Uma base de código para iOS e Android",
      "Modo offline quando necessário",
      "Publicação nas lojas",
    ],
  },
  {
    enabled: true,
    icon: "package",
    title: "Plataformas personalizadas",
    description:
      "Quando nenhum software pronto resolve, construímos a ferramenta que se encaixa no seu processo.",
    benefits: [
      "Feito para o seu fluxo real",
      "Sem licenças por usuário",
      "Evolução sob seu controle",
    ],
  },
  {
    enabled: false,
    icon: "sparkles",
    title: "Integrações com IA",
    description:
      "Uso prático de inteligência artificial para classificar, resumir, extrair dados e apoiar decisões.",
    benefits: [
      "Casos de uso com retorno claro",
      "Revisão humana onde importa",
      "Custos e privacidade sob controle",
    ],
  },
  {
    enabled: false,
    icon: "zap",
    title: "Automação de processos",
    description:
      "Tarefas repetitivas transformadas em fluxos automáticos, monitorados e fáceis de ajustar.",
    benefits: [
      "Menos trabalho manual",
      "Menos erros de digitação",
      "Histórico de cada execução",
    ],
  },
  {
    enabled: false,
    icon: "compass",
    title: "Consultoria e evolução",
    description:
      "Diagnóstico de sistemas existentes e um plano realista para modernizá-los sem parar a operação.",
    benefits: [
      "Mapa de riscos e prioridades",
      "Modernização gradual",
      "Apoio às decisões de arquitetura",
    ],
  },
  {
    enabled: false,
    icon: "wrench",
    title: "Manutenção e otimização",
    description:
      "Correção de problemas, melhoria de desempenho e atualização de dependências em sistemas em produção.",
    benefits: [
      "Diagnóstico de gargalos",
      "Atualizações seguras",
      "Acompanhamento contínuo",
    ],
  },
];

export const STEPS: {
  icon: IconName;
  title: string;
  text: string;
}[] = [
  {
    icon: "message",
    title: "Escolha seu plano",
    text: "Você escolhe entre o Site Expresso ou o Site Profissional direto pelo WhatsApp.",
  },
  {
    icon: "package",
    title: "Envie suas informações",
    text: "Você preenche um formulário rápido com seu logo, fotos, serviços e endereço.",
  },
  {
    icon: "rocket",
    title: "Site no ar a partir de 5 dias úteis",
    text: "Nós desenvolvemos, configuramos tudo e entregamos pronto para receber clientes, no prazo combinado para o seu projeto.",
  },
];

/* Seção "Sobre nós": apresentação da fundadora + três cards curtos. */
export const ABOUT_INTRO = {
  title: "Tecnologia feita por pessoas, para pessoas.",
  name: "Amanda Almeida",
  role: "Desenvolvedora Full Stack e fundadora da Connect Dreams",
  // Foto profissional em public/ (ex.: asset("amanda.jpg")). Vazio = iniciais.
  photo: "",
  paragraphs: [
    "Olá, sou Amanda Almeida, desenvolvedora Full Stack e fundadora da Connect Dreams.",
    "A Connect Dreams nasceu em Sete Lagoas com um propósito: tornar a tecnologia mais acessível para empresas que desejam crescer, conquistar novos clientes e simplificar seus processos.",
    "Acredito que cada negócio tem uma história, necessidades e sonhos diferentes. Por isso, desenvolvemos soluções personalizadas, com atendimento próximo, transparência e compromisso em cada etapa.",
    "Mais do que criar sites e sistemas, queremos conectar seu negócio a novas possibilidades.",
  ],
};

export const ABOUT: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "compass",
    title: "Valores",
    text: "Proximidade com o cliente, transparência nas decisões e responsabilidade com o que entregamos.",
  },
  {
    icon: "sparkles",
    title: "Diferenciais",
    text: "Nada de modelo pronto e genérico: cada solução parte da forma como sua empresa já trabalha.",
  },
  {
    icon: "checks",
    title: "Compromisso",
    text: "Acompanhamos de perto, da ideia ao site no ar, com atendimento direto e sem intermediários.",
  },
];

export const FOUNDER = {
  name: "[Seu nome]",
  role: "[Cargo, ex.: fundador e responsável técnico]",
  bio: "[Apresente-se em duas ou três frases: quem você é, o que te levou ao desenvolvimento de software e que tipo de problema você mais gosta de resolver.]",
  quote:
    "[Sua filosofia de trabalho em uma frase: o princípio que guia como você constrói software.]",
  photo: "", // URL da foto. Vazio = bloco com iniciais.
  placeholder: true,
};

export const ME = [
  {
    title: "Formação",
    text: "[Curso, instituição e período. Inclua especializações e certificações reais, se houver.]",
  },
  {
    title: "Experiência",
    text: "[Principais experiências profissionais e o tipo de sistema em que você trabalhou.]",
  },
  {
    title: "Especialidades",
    text: "[Ex.: desenvolvimento fullstack, APIs, bancos de dados, cloud, IA aplicada. Mantenha apenas o que se aplica.]",
  },
  {
    title: "Como eu trabalho",
    text: "[Como você conduz um projeto: comunicação, prioridades, qualidade e acompanhamento.]",
  },
];

export const MY_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "NestJS",
  "Python",
  "PostgreSQL",
  "MongoDB",
  "Docker",
  "Azure",
];

export const BUDGETS = [
  "Até R$ 2 mil",
  "R$ 2 mil a R$ 5 mil",
  "R$ 5 mil a R$ 10 mil",
  "R$ 10 mil a R$ 30 mil",
  "R$ 30 mil a R$ 80 mil",
  "Acima de R$ 80 mil",
  "Ainda não sei",
];

export const CONTACT_PREFS = ["E-mail", "WhatsApp", "Ligação"] as const;

export const NAV = [
  { id: "inicio", label: "Início" },
  { id: "planos", label: "Planos" },
  { id: "projetos", label: "Portfólio" },
  { id: "processo", label: "Como funciona" },
  { id: "sobre", label: "Sobre nós" },
  // { id: 'sobre-mim', label: 'Sobre mim' }, // seção desativada por enquanto (ver App.tsx)
  { id: "contato", label: "Contato" },
];

/* ============================================================ */

export const publishedProjects = PROJECTS.filter((p) => p.published !== false);
export const enabledServices = SERVICES.filter((s) => s.enabled);
// Opções de "Tipo de projeto" no formulário: os planos de site, os serviços ativos (enabled: true) e "Outro".
export const projectTypes = [
  "Site Expresso",
  "Site Profissional",
  ...enabledServices.map((s) => s.title),
  "Outro",
];

// "Vamos conversar" no detalhe de um projeto: categoria do projeto -> serviço equivalente.
const CATEGORY_TO_SERVICE: Record<string, string> = {
  "Aplicações web": "Sistemas web",
  "Sistemas empresariais": "Plataformas personalizadas",
  "Aplicativos mobile": "Aplicativos",
  "APIs e back-end": "APIs e integrações",
  "Automações e integrações": "Automação de processos",
  "Inteligência artificial": "Integrações com IA",
  "Projetos personalizados": "Plataformas personalizadas",
};
export const typeForCategory = (category: string) => {
  const t = CATEGORY_TO_SERVICE[category];
  return t && projectTypes.includes(t) ? t : "Outro";
};
export const pad = (n: number) => String(n).padStart(2, "0");
