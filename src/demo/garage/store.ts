import { useCallback, useEffect, useState } from 'react';
import { toISO } from '../booking/store';
import { PRODUCTS, productById } from './catalog';

/**
 * Orçamento, vendas, clientes, ordens de serviço e estoque da oficina de demonstração.
 * Tudo fica só no navegador do visitante (localStorage); nada é enviado nem cobrado.
 */
export type Car = { name: string; year?: number; plate?: string; km?: number; img?: string };
export type Customer = { id: string; name: string; phone: string; since: number; car: Car; notes: string };

export type OrderStatus = 'andamento' | 'pecas' | 'concluida';
export const ORDER_STATUS: Record<OrderStatus, string> = { andamento: 'Em andamento', pecas: 'Aguardando peças', concluida: 'Concluída' };
export type Order = {
  id: number;
  customerId: string;
  service: string;
  status: OrderStatus;
  date: string;
  time: string;
  staffId: string;
  value: number;
  bookingId?: string;
  closed?: boolean;      // finalizada nesta demonstração: soma nos números do mês
};

export type Line = { id: string; qty: number };
export type Sale = {
  id: string;
  code: number;
  name: string;
  phone: string;
  lines: Line[];
  total: number;
  origin: 'site' | 'balcao';
  status: 'novo' | 'vendido' | 'recusado';
  createdAt: number;
};
export type Garage = { seededOn: string; customers: Customer[]; orders: Order[]; stock: Record<string, number>; sales: Sale[] };

/** Números de exemplo do mês, somados ao que for feito na demonstração. */
export const BASE = {
  revenue: [7600, 9900, 11700, 13100, 15100, 18460],
  closed: 24,
  closedBefore: 21,
  services: { 'Troca de óleo': 10, 'Revisão geral': 6, 'Suspensão': 5, 'Bateria': 3 } as Record<string, number>,
};

export const linesTotal = (lines: Line[]) => lines.reduce((n, l) => n + (productById(l.id)?.price ?? 0) * l.qty, 0);

const ago = (days: number) => toISO(new Date(Date.now() - days * 864e5));

function seed(): Garage {
  const c = (id: string, name: string, phone: string, since: number, car: Car, notes = ''): Customer => ({ id, name, phone, since, car, notes });
  const o = (id: number, customerId: string, service: string, status: OrderStatus, days: number, time: string, staffId: string, value: number): Order =>
    ({ id, customerId, service, status, date: ago(days), time, staffId, value });
  return {
    seededOn: toISO(new Date()),
    customers: [
      c('c1', 'João Martins', '(31) 99999-0101', 2024, { name: 'Hyundai HB20 Comfort', year: 2021, plate: 'PYA-4E32', km: 54320, img: 'hb20.jpg' }, 'Prefere ser avisado pelo WhatsApp. Pediu para guardar as peças trocadas.'),
      c('c2', 'Fernanda Silva', '(31) 99999-0102', 2023, { name: 'Chevrolet Onix', year: 2019, plate: 'QID-7C91', km: 71200 }),
      c('c3', 'Marcos Oliveira', '(31) 99999-0103', 2022, { name: 'Toyota Corolla', year: 2020, plate: 'BEX-1B54', km: 63850 }, 'Aguardando chegada das pastilhas.'),
      c('c4', 'Letícia Rocha', '(31) 99999-0104', 2025, { name: 'Hyundai Creta', year: 2022, plate: 'SJK-8D21', km: 38400 }),
      c('c5', 'Rafael Costa', '(31) 99999-0105', 2021, { name: 'Chevrolet S10', year: 2018, plate: 'GHT-9A12', km: 128900 }),
      c('c6', 'Juliana Dias', '(31) 99999-0106', 2025, { name: 'Volkswagen Polo', year: 2020, plate: 'RFA-2B67', km: 47100 }),
      c('c7', 'Paulo Henrique', '(31) 99999-0107', 2024, { name: 'Fiat Argo', year: 2021, plate: 'RMK-5D08', km: 52600 }),
      c('c8', 'Beatriz Nunes', '(31) 99999-0108', 2023, { name: 'Ford Ka', year: 2017, plate: 'PXN-3401', km: 89300 }),
    ],
    orders: [
      o(1142, 'c1', 'Troca de óleo', 'andamento', 0, '08:00', 'eduardo', 189.9),
      o(1141, 'c2', 'Revisão geral', 'andamento', 0, '09:30', 'andre', 420),
      o(1140, 'c3', 'Troca de pastilhas', 'pecas', 1, '11:00', 'eduardo', 319.9),
      o(1139, 'c4', 'Suspensão', 'concluida', 2, '14:00', 'sergio', 680),
      o(1138, 'c5', 'Diagnóstico eletrônico', 'concluida', 3, '15:30', 'andre', 80),
      o(1121, 'c1', 'Alinhamento e balanceamento', 'concluida', 96, '10:00', 'sergio', 90),
      o(1098, 'c1', 'Troca de óleo', 'concluida', 188, '08:30', 'eduardo', 179.9),
    ],
    stock: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.stock])),
    sales: [
      { id: 's1', code: 301, name: 'Paulo Henrique', phone: '(31) 99999-0107', lines: [{ id: 'disco', qty: 2 }, { id: 'oleo', qty: 1 }], total: 829.7, origin: 'site', status: 'novo', createdAt: Date.now() - 36e5 },
    ],
  };
}

function usePersisted<T>(key: string, init: () => T, valid: (v: T) => boolean = () => true) {
  const read = useCallback((): T => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const v = JSON.parse(raw) as T;
        if (v && typeof v === 'object' && valid(v)) return v;
      }
    } catch {
      /* sem acesso ao armazenamento: usa os exemplos */
    }
    return init();
    // `init` e `valid` são fixos por chave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const [value, setValue] = useState<T>(read);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* modo privado: vale só nesta visita */
    }
  }, [key, value]);
  // Site e painel abertos em abas diferentes ficam sincronizados.
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === key) setValue(read()); };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, [key, read]);
  return [value, setValue] as const;
}

/** Peças que o visitante separou para orçamento. */
export function useCart() {
  const [lines, setLines] = usePersisted<Line[]>('cd-demo-oficina-orcamento', () => [], (v) => Array.isArray(v) && v.every((l) => !!productById(l.id)));
  const setQty = useCallback((id: string, qty: number) => {
    setLines((ls) => (qty < 1 ? ls.filter((l) => l.id !== id) : ls.some((l) => l.id === id) ? ls.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l)) : [...ls, { id, qty }]));
  }, [setLines]);
  const qtyOf = (id: string) => lines.find((l) => l.id === id)?.qty ?? 0;
  return { lines, count: lines.reduce((n, l) => n + l.qty, 0), total: linesTotal(lines), qtyOf, setQty, add: (id: string) => setQty(id, qtyOf(id) + 1), clear: () => setLines([]) };
}
export type Cart = ReturnType<typeof useCart>;

export function useFavorites() {
  const [ids, setIds] = usePersisted<string[]>('cd-demo-oficina-favoritos', () => [], Array.isArray);
  return { has: (id: string) => ids.includes(id), toggle: (id: string) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])) };
}

export function useGarage() {
  // Exemplos com mais de uma semana são renovados, para as datas continuarem fazendo sentido.
  const [data, setData] = usePersisted<Garage>('cd-demo-oficina-painel', seed, (v) => Array.isArray(v.orders) && v.seededOn >= ago(7));

  const saveOrder = useCallback((o: Omit<Order, 'id'> & { id?: number }) => {
    setData((d) => {
      const id = o.id ?? Math.max(...d.orders.map((x) => x.id)) + 1;
      const next: Order = { ...o, id };
      return { ...d, orders: d.orders.some((x) => x.id === id) ? d.orders.map((x) => (x.id === id ? next : x)) : [next, ...d.orders] };
    });
  }, [setData]);
  const saveCustomer = useCallback((c: Customer) => {
    setData((d) => ({ ...d, customers: d.customers.some((x) => x.id === c.id) ? d.customers.map((x) => (x.id === c.id ? c : x)) : [c, ...d.customers] }));
  }, [setData]);
  const setStock = useCallback((id: string, qty: number) => setData((d) => ({ ...d, stock: { ...d.stock, [id]: Math.max(0, qty) } })), [setData]);

  /** Registra um pedido de orçamento (site) ou uma venda de balcão (já baixa o estoque). */
  const addSale = (s: Pick<Sale, 'name' | 'phone' | 'lines' | 'origin'>) => {
    const code = Math.max(300, ...data.sales.map((x) => x.code)) + 1;
    const sale: Sale = { ...s, id: 's' + Date.now().toString(36), code, total: linesTotal(s.lines), status: s.origin === 'balcao' ? 'vendido' : 'novo', createdAt: Date.now() };
    setData((d) => ({ ...d, sales: [sale, ...d.sales], stock: s.origin === 'balcao' ? take(d.stock, s.lines) : d.stock }));
    return sale;
  };
  const closeSale = (id: string, status: 'vendido' | 'recusado') =>
    setData((d) => {
      const s = d.sales.find((x) => x.id === id);
      if (!s || s.status !== 'novo') return d;
      return { ...d, sales: d.sales.map((x) => (x.id === id ? { ...x, status } : x)), stock: status === 'vendido' ? take(d.stock, s.lines) : d.stock };
    });
  const reset = useCallback(() => setData(seed()), [setData]);
  return { data, saveOrder, saveCustomer, setStock, addSale, closeSale, reset };
}
export type GarageStore = ReturnType<typeof useGarage>;

const take = (stock: Record<string, number>, lines: Line[]) => {
  const next = { ...stock };
  for (const l of lines) next[l.id] = Math.max(0, (next[l.id] ?? 0) - l.qty);
  return next;
};
