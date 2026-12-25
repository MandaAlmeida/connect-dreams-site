import { useCallback, useEffect, useState } from 'react';
import { toISO } from '../booking/store';

/** Dados fictícios do painel. Tudo fica só no navegador do visitante (localStorage). */
export type Visit = { date: string; kind: string; text: string };
export type Patient = {
  id: string;
  name: string;
  age?: number;
  cpf?: string;
  phone: string;
  email?: string;
  photo?: string;
  status: 'Em tratamento' | 'Avaliação' | 'Retorno' | 'Novo';
  plan: { name: string; steps: string[]; done: number };
  alerts: string;
  teeth: number[];           // dentes marcados no odontograma (numeração FDI)
  visits: Visit[];
  exams: { name: string; date: string }[];
  docs: { name: string; date: string }[];
  notes: string;
  photos?: boolean;          // tem fotos de antes e depois
};
export type Clinic = {
  patients: Patient[];
  messages: { id: string; name: string; text: string; read: boolean; reply?: string }[];
  stock: { id: string; name: string; qty: number; min: number; unit: string }[];
  reminders: { vespera: boolean; confirmacao: boolean; retorno: boolean };
};

/** Data de `n` dias atrás: os exemplos nunca ficam velhos. */
export const ago = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISO(d);
};
export const shortDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};
export const EMPTY_PLAN = { name: 'Plano ainda não definido', steps: [], done: 0 };

const IMG = '../demos/odonto/';
const base = (name: string, age: number, extra: Omit<Partial<Patient>, 'name'> & Pick<Patient, 'plan' | 'visits' | 'status'>): Patient => {
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.');
  return {
    id: slug, name, age, cpf: '***.456.789-**', phone: '(31) 9 9999-0000', email: slug + '@email.com',
    alerts: 'Sem alergias informadas.', teeth: [], exams: [], docs: [{ name: 'Ficha de anamnese', date: extra.visits[extra.visits.length - 1].date }],
    notes: 'Paciente sem contraindicações. Manter acompanhamento.', ...extra,
  };
};

const seed = (): Clinic => ({
  patients: [
    base('João Martins', 32, {
      photo: IMG + 'joao.jpg', status: 'Em tratamento', teeth: [36],
      plan: { name: 'Implante dentário', steps: ['Planejamento', 'Instalação do implante', 'Osseointegração', 'Coroa definitiva'], done: 2 },
      visits: [
        { date: ago(13), kind: 'Retorno', text: 'Avaliação da osseointegração, evolução positiva' },
        { date: ago(24), kind: 'Procedimento', text: 'Instalação do implante, região do dente 36' },
        { date: ago(45), kind: 'Avaliação inicial', text: 'Planejamento do implante e exames solicitados' },
      ],
      exams: [{ name: 'Tomografia, região do dente 36', date: ago(40) }, { name: 'Radiografia panorâmica', date: ago(45) }],
      docs: [{ name: 'Termo de consentimento do implante', date: ago(24) }, { name: 'Ficha de anamnese', date: ago(45) }],
      notes: 'Paciente sem contraindicações. Evolução dentro do esperado. Manter acompanhamento.',
    }),
    base('Fernanda Silva', 28, {
      photo: IMG + 'fernanda.jpg', status: 'Retorno', plan: { name: 'Limpeza e prevenção', steps: ['Limpeza', 'Aplicação de flúor', 'Retorno em 6 meses'], done: 2 },
      visits: [{ date: ago(30), kind: 'Procedimento', text: 'Limpeza e aplicação de flúor' }],
    }),
    base('Carlos Mendes', 41, {
      status: 'Em tratamento', alerts: 'Alergia a penicilina.', plan: { name: 'Aparelho fixo', steps: ['Documentação', 'Instalação', 'Manutenções mensais', 'Contenção'], done: 2 },
      visits: [{ date: ago(28), kind: 'Manutenção', text: 'Troca do fio, sem intercorrências' }, { date: ago(58), kind: 'Procedimento', text: 'Instalação do aparelho fixo' }],
      exams: [{ name: 'Documentação ortodôntica', date: ago(70) }],
    }),
    base('Juliana Costa', 25, {
      photo: IMG + 'juliana-costa.jpg', status: 'Em tratamento', photos: true, plan: { name: 'Clareamento dental', steps: ['Avaliação', '1ª sessão', '2ª sessão', 'Resultado final'], done: 3 },
      visits: [{ date: ago(9), kind: 'Procedimento', text: '2ª sessão de clareamento' }, { date: ago(23), kind: 'Procedimento', text: '1ª sessão de clareamento' }, { date: ago(35), kind: 'Avaliação inicial', text: 'Registro da cor e fotos' }],
      notes: 'Sensibilidade leve após a 1ª sessão. Orientada sobre alimentação.',
    }),
    base('Marcos Oliveira', 36, {
      status: 'Avaliação', teeth: [46], plan: { name: 'Implante dentário', steps: ['Planejamento', 'Instalação do implante', 'Osseointegração', 'Coroa definitiva'], done: 0 },
      visits: [{ date: ago(6), kind: 'Avaliação inicial', text: 'Exames solicitados' }],
    }),
    base('Letícia Rocha', 30, {
      photo: IMG + 'leticia.jpg', status: 'Em tratamento', teeth: [31, 41], plan: { name: 'Tratamento de gengiva', steps: ['Avaliação', 'Raspagem', 'Reavaliação'], done: 1 },
      visits: [{ date: ago(12), kind: 'Avaliação inicial', text: 'Sangramento na gengiva, indicada raspagem' }],
    }),
    base('Marcelo Lima', 47, { status: 'Avaliação', plan: EMPTY_PLAN, visits: [{ date: ago(3), kind: 'Primeiro contato', text: 'Pediu avaliação pelo site' }] }),
    base('Mariana Dias', 22, {
      status: 'Em tratamento', plan: { name: 'Clareamento dental', steps: ['Avaliação', '1ª sessão', '2ª sessão', 'Resultado final'], done: 1 },
      visits: [{ date: ago(15), kind: 'Avaliação inicial', text: 'Registro da cor e fotos' }],
    }),
  ],
  messages: [
    { id: 'm1', name: 'Letícia Rocha', text: 'Oi! Consigo confirmar minha consulta por aqui?', read: false },
    { id: 'm2', name: 'Juliana Costa', text: 'Posso tomar café depois da sessão de clareamento?', read: false },
    { id: 'm3', name: 'Fernanda Silva', text: 'Vocês têm horário mais cedo nessa semana?', read: false },
    { id: 'm4', name: 'João Martins', text: 'Deu tudo certo com o retorno, obrigado!', read: true, reply: 'Que bom, João! Até a próxima consulta.' },
  ],
  stock: [
    { id: 'luvas', name: 'Luvas de procedimento', qty: 14, min: 10, unit: 'caixas' },
    { id: 'anestesico', name: 'Anestésico (tubetes)', qty: 38, min: 50, unit: 'unidades' },
    { id: 'resina', name: 'Resina composta A2', qty: 9, min: 5, unit: 'seringas' },
    { id: 'clareador', name: 'Gel clareador', qty: 3, min: 4, unit: 'kits' },
    { id: 'mascaras', name: 'Máscaras descartáveis', qty: 22, min: 8, unit: 'caixas' },
  ],
  reminders: { vespera: true, confirmacao: true, retorno: false },
});

/** Recebimentos de exemplo dos últimos 30 dias (soma R$ 5.840). */
export const PAYMENTS = [
  { name: 'Juliana Costa', what: 'Clareamento, 2ª sessão', value: 900, days: 9, how: 'Pix' },
  { name: 'João Martins', what: 'Implante, retorno', value: 1800, days: 13, how: 'Cartão' },
  { name: 'Mariana Dias', what: 'Clareamento, entrada', value: 340, days: 15, how: 'Pix' },
  { name: 'João Martins', what: 'Implante, instalação', value: 2400, days: 24, how: 'Cartão' },
  { name: 'Carlos Mendes', what: 'Manutenção do aparelho', value: 180, days: 28, how: 'Dinheiro' },
  { name: 'Fernanda Silva', what: 'Limpeza', value: 220, days: 29, how: 'Pix' },
];

const KEY = 'cd-demo-clinica-dados';
const load = (): Clinic => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && Array.isArray(v.patients) && Array.isArray(v.messages) && Array.isArray(v.stock) && v.reminders) return v;
  } catch {
    /* sem acesso ao armazenamento: usa os exemplos */
  }
  return seed();
};

export function useClinic() {
  const [data, setData] = useState<Clinic>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* modo privado: vale só nesta visita */
    }
  }, [data]);
  const patch = useCallback((p: Partial<Clinic>) => setData((d) => ({ ...d, ...p })), []);
  /** Atualiza o paciente; se ele ainda não tinha ficha (veio do site), cria. */
  const savePatient = useCallback((p: Patient) => {
    setData((d) => ({ ...d, patients: d.patients.some((x) => x.id === p.id) ? d.patients.map((x) => (x.id === p.id ? p : x)) : [p, ...d.patients] }));
  }, []);
  const reset = useCallback(() => setData(seed()), []);
  return { data, patch, savePatient, reset };
}
export type ClinicStore = ReturnType<typeof useClinic>;
