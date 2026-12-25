import { useCallback, useEffect, useState } from 'react';
import type { MenuItem, RestaurantConfig } from '../demos';
import { toISO } from '../booking/store';

/**
 * Carrinho, pedidos e reservas do restaurante de demonstração.
 * Tudo fica só no navegador do visitante (localStorage); nada é enviado nem cobrado.
 */

export type Picks = Record<string, string[]>; // opção -> escolhas
export type CartLine = {
  key: string;
  itemId: string;
  name: string;
  img: string;
  qty: number;
  unit: number;      // preço unitário já com adicionais
  summary: string;   // "Ao ponto · Farofa extra"
  note: string;
  picks: Picks;
};

export type Mode = 'entrega' | 'retirada';
export type Payment = 'pix' | 'cartao' | 'dinheiro';
export type OrderStatus = 'recebido' | 'preparo' | 'saiu' | 'pronto' | 'entregue' | 'cancelado';
export type Order = {
  id: string;
  code: string;
  lines: CartLine[];
  mode: Mode;
  address: string;
  name: string;
  payment: Payment;
  change: string;
  subtotal: number;
  fee: number;
  total: number;
  status: OrderStatus;
  auto: boolean;   // avança sozinho na demonstração até alguém mexer no painel
  mine: boolean;
  createdAt: number;
};

export type ResStatus = 'confirmada' | 'chegou' | 'cancelada';
export type Reservation = {
  id: string;
  code: string;
  date: string;
  time: string;
  people: number;
  area: string;
  name: string;
  occasion: string;
  status: ResStatus;
  mine: boolean;
  createdAt: number;
};

/** Etapas do pedido, conforme entrega ou retirada. */
export const STEPS: Record<Mode, { id: OrderStatus; label: string }[]> = {
  entrega: [
    { id: 'recebido', label: 'Pedido recebido' },
    { id: 'preparo', label: 'Em preparo' },
    { id: 'saiu', label: 'Saiu para entrega' },
    { id: 'entregue', label: 'Entregue' },
  ],
  retirada: [
    { id: 'recebido', label: 'Pedido recebido' },
    { id: 'preparo', label: 'Em preparo' },
    { id: 'pronto', label: 'Pronto para retirar' },
    { id: 'entregue', label: 'Retirado' },
  ],
};
export const nextStatus = (o: Order): OrderStatus | null => {
  const steps = STEPS[o.mode];
  const i = steps.findIndex((s) => s.id === o.status);
  return i >= 0 && i < steps.length - 1 ? steps[i + 1].id : null;
};

// ---------- Preço e opções ----------
export function lineFrom(item: MenuItem, picks: Picks, note: string, qty = 1): CartLine {
  let unit = item.price;
  const parts: string[] = [];
  for (const opt of item.options ?? []) {
    for (const id of picks[opt.id] ?? []) {
      const c = opt.choices.find((x) => x.id === id);
      if (!c) continue;
      unit += c.price ?? 0;
      parts.push(c.label);
    }
  }
  const key = item.id + '|' + JSON.stringify(picks) + '|' + note.trim();
  return { key, itemId: item.id, name: item.name, img: item.img, qty, unit, summary: parts.join(' · '), note: note.trim(), picks };
}

/** Escolhas padrão: a primeira opção de cada "escolha uma", nenhum adicional. */
export const defaultPicks = (item: MenuItem): Picks =>
  Object.fromEntries((item.options ?? []).map((o) => [o.id, o.type === 'one' ? [o.choices[0].id] : []]));

export const totals = (lines: CartLine[], mode: Mode, cfg: RestaurantConfig) => {
  const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const fee = mode === 'entrega' && subtotal > 0 && subtotal < cfg.delivery.freeFrom ? cfg.delivery.fee : 0;
  return { subtotal, fee, total: subtotal + fee, missing: Math.max(0, cfg.delivery.freeFrom - subtotal) };
};

// ---------- Reservas: horários ----------
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export function reservationDays(cfg: RestaurantConfig, n = 30) {
  const out: string[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  for (let i = 0; i <= n; i++) {
    if (cfg.shifts[d.getDay()]?.length) out.push(toISO(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/** Horários de reserva do dia (a cada 30 min, até 1 h antes de fechar), com mesas livres. */
export function reservationSlots(cfg: RestaurantConfig, list: Reservation[], date: string, ignoreId?: string) {
  const day = new Date(date + 'T00:00').getDay();
  const now = new Date();
  const isToday = date === toISO(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + 60;
  const out: { time: string; left: number }[] = [];
  for (const [a, b] of cfg.shifts[day] ?? []) {
    for (let t = toMin(a); t <= toMin(b) - 60; t += 30) {
      if (isToday && t < nowMin) continue;
      const time = toTime(t);
      const used = list.filter((r) => r.date === date && r.time === time && r.status !== 'cancelada' && r.id !== ignoreId).length;
      out.push({ time, left: Math.max(0, cfg.tablesPerSlot - used) });
    }
  }
  return out;
}

// ---------- Exemplos iniciais ----------
const code = (n: number) => String(1040 + n);

function seedOrders(cfg: RestaurantConfig): Order[] {
  const items = cfg.menu.flatMap((c) => c.items);
  const pick = (i: number) => items[(i * 5) % items.length];
  const statuses: OrderStatus[] = ['recebido', 'preparo', 'preparo', 'saiu', 'entregue', 'entregue'];
  return statuses.map((status, i) => {
    const a = pick(i);
    const b = items[(i * 5 + 7) % items.length];
    const lines = [lineFrom(a, defaultPicks(a), '', 1 + (i % 2)), lineFrom(b, defaultPicks(b), '', 1)];
    const mode: Order['mode'] = i % 3 === 1 ? 'retirada' : 'entrega';
    const t = totals(lines, mode, cfg);
    return {
      id: 'ex-' + i,
      code: code(i),
      lines,
      mode,
      address: mode === 'entrega' ? 'Rua de Exemplo, ' + (100 + i * 37) + ' · Centro' : '',
      name: cfg.sampleClients[i % cfg.sampleClients.length],
      payment: (['pix', 'cartao', 'dinheiro'] as const)[i % 3],
      change: '',
      ...t,
      status: mode === 'retirada' && status === 'saiu' ? 'pronto' : status,
      auto: false,
      mine: false,
      createdAt: Date.now() - (6 - i) * 14 * 60e3,
    };
  });
}

function seedReservations(cfg: RestaurantConfig): Reservation[] {
  const days = reservationDays(cfg, 7).slice(0, 5);
  const out: Reservation[] = [];
  let k = 0;
  days.forEach((date, di) => {
    const slots = reservationSlots(cfg, out, date);
    const n = [4, 3, 3, 2, 2][di] ?? 2;
    for (let i = 0; i < n && slots.length; i++) {
      const s = slots[(k * 5 + i * 3) % slots.length];
      out.push({
        id: 'rx-' + k,
        code: 'R' + (200 + k),
        date,
        time: s.time,
        people: 2 + ((k * 3) % 6),
        area: cfg.areas[k % cfg.areas.length],
        name: cfg.sampleClients[(k + 2) % cfg.sampleClients.length],
        occasion: k % 4 === 0 ? 'Aniversário' : '',
        status: 'confirmada',
        mine: false,
        createdAt: Date.now() - (20 - k) * 36e5,
      });
      k++;
    }
  });
  return out;
}

// ---------- Hook ----------
function usePersisted<T>(key: string, seed: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      /* sem armazenamento: usa o padrão */
    }
    return seed();
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* modo privado */
    }
  }, [key, value]);
  // Site e painel em abas diferentes ficam sincronizados.
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === key && e.newValue) setValue(JSON.parse(e.newValue) as T);
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, [key]);
  return [value, setValue] as const;
}

export function useRestaurant(demoId: string, cfg: RestaurantConfig) {
  const [cart, setCart] = usePersisted<CartLine[]>(`cd-demo-${demoId}-cart`, () => []);
  const [orders, setOrders] = usePersisted<Order[]>(`cd-demo-${demoId}-orders`, () => seedOrders(cfg));
  const [reservations, setReservations] = usePersisted<Reservation[]>(`cd-demo-${demoId}-reservations`, () => seedReservations(cfg));

  const addToCart = useCallback((line: CartLine) => {
    setCart((c) => {
      const same = c.find((l) => l.key === line.key);
      return same ? c.map((l) => (l.key === line.key ? { ...l, qty: l.qty + line.qty } : l)) : [...c, line];
    });
  }, [setCart]);
  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, [setCart]);

  const placeOrder = useCallback((o: Omit<Order, 'id' | 'code' | 'status' | 'auto' | 'mine' | 'createdAt'>) => {
    const created: Order = { ...o, id: 'o-' + Date.now().toString(36), code: String(1100 + Math.floor(Math.random() * 800)), status: 'recebido', auto: true, mine: true, createdAt: Date.now() };
    setOrders((l) => [created, ...l]);
    setCart([]);
    return created;
  }, [setOrders, setCart]);
  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setOrders((l) => l.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, [setOrders]);

  const reserve = useCallback((r: Omit<Reservation, 'id' | 'code' | 'status' | 'mine' | 'createdAt'>) => {
    const created: Reservation = { ...r, id: 'r-' + Date.now().toString(36), code: 'R' + (300 + Math.floor(Math.random() * 600)), status: 'confirmada', mine: true, createdAt: Date.now() };
    setReservations((l) => [...l, created]);
    return created;
  }, [setReservations]);
  const updateReservation = useCallback((id: string, patch: Partial<Reservation>) => {
    setReservations((l) => l.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, [setReservations]);

  const reset = useCallback(() => {
    setCart([]);
    setOrders(seedOrders(cfg));
    setReservations(seedReservations(cfg));
  }, [cfg, setCart, setOrders, setReservations]);

  return { cart, addToCart, setQty, orders, placeOrder, updateOrder, reservations, reserve, updateReservation, reset };
}
export type RestaurantStore = ReturnType<typeof useRestaurant>;
