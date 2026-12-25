import { useCallback, useEffect, useState } from 'react';
import type { BookingConfig } from '../demos';

/**
 * Agendamentos de demonstração. Ficam só no navegador do visitante (localStorage):
 * nada vai para servidor, e "Reiniciar demonstração" volta aos exemplos.
 */
/** 'pendente' e 'atendimento' só aparecem no painel da clínica. */
export type Status = 'pendente' | 'confirmado' | 'atendimento' | 'concluido' | 'cancelado';
export type Booking = {
  id: string;
  serviceId: string;
  staffId: string;
  date: string;   // AAAA-MM-DD (horário local)
  time: string;   // HH:MM
  client: string;
  status: Status;
  mine: boolean;  // feito por este visitante (aparece em "Meus agendamentos")
  phone?: string;
  notes?: string;
  /** Só na oficina. */
  vehicle?: string;
  plate?: string;
  createdAt: number;
};

export const STATUS: Record<Status, string> = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  atendimento: 'Em atendimento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

// ---------- Datas e horários ----------
export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const dayLabel = (iso: string) => {
  const d = fromISO(iso);
  const today = toISO(new Date());
  const tomorrow = toISO(new Date(Date.now() + 864e5));
  const dm = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  return { week: iso === today ? 'Hoje' : iso === tomorrow ? 'Amanhã' : WEEK[d.getDay()], dm };
};
export const longDate = (iso: string) =>
  fromISO(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Próximos `n` dias em que o negócio abre, a partir de hoje. */
export function openDays(cfg: BookingConfig, n: number, from = new Date()) {
  const out: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; out.length < n && i < 60; i++) {
    if (cfg.open[d.getDay()]) out.push(toISO(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

const active = (b: Booking) => b.status !== 'cancelado';

/** Um horário está livre para um profissional se o serviço inteiro cabe sem bater em outro agendamento. */
function staffFree(cfg: BookingConfig, list: Booking[], staffId: string, date: string, start: number, minutes: number, ignoreId?: string) {
  return !list.some((b) => {
    if (!active(b) || b.staffId !== staffId || b.date !== date || b.id === ignoreId) return false;
    const s = toMin(b.time);
    const e = s + (cfg.services.find((x) => x.id === b.serviceId)?.minutes ?? cfg.slotMinutes);
    return start < e && s < start + minutes;
  });
}

/** Profissionais que fazem o serviço (todos, quando o serviço não restringe). */
export const staffFor = (cfg: BookingConfig, serviceId: string) => {
  const ids = cfg.services.find((s) => s.id === serviceId)?.staffIds;
  return ids ? cfg.staff.filter((s) => ids.includes(s.id)) : cfg.staff;
};

export type Slot = { time: string; free: boolean; staffId?: string };

/** Horários do dia para o serviço escolhido. staffId vazio = "sem preferência" (qualquer profissional livre). */
export function slotsFor(cfg: BookingConfig, list: Booking[], date: string, serviceId: string, staffId: string, ignoreId?: string): Slot[] {
  const hours = cfg.open[fromISO(date).getDay()];
  if (!hours) return [];
  const minutes = cfg.services.find((s) => s.id === serviceId)?.minutes ?? cfg.slotMinutes;
  const [open, close] = hours.map(toMin);
  const now = new Date();
  const isToday = date === toISO(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + 30; // pelo menos 30 min de antecedência
  const out: Slot[] = [];
  for (let t = open; t + minutes <= close; t += cfg.slotMinutes) {
    if (isToday && t < nowMin) continue;
    const candidates = staffId ? [staffId] : staffFor(cfg, serviceId).map((s) => s.id);
    const who = candidates.find((id) => staffFree(cfg, list, id, date, t, minutes, ignoreId));
    out.push({ time: toTime(t), free: !!who, staffId: who });
  }
  return out;
}

// ---------- Exemplos iniciais ----------
/** Gera agendamentos de exemplo nos próximos dias, para o painel e a agenda não começarem vazios. */
function seed(cfg: BookingConfig): Booking[] {
  const days = openDays(cfg, 7);
  const out: Booking[] = [];
  let k = 0;
  days.forEach((date, di) => {
    const perDay = [5, 4, 4, 3, 3, 2, 2][di] ?? 2;
    for (let i = 0; i < perDay; i++) {
      const service = cfg.services[(k * 3 + di) % cfg.services.length];
      const able = staffFor(cfg, service.id);
      const staff = able[(k + i) % able.length];
      const slots = slotsFor(cfg, out, date, service.id, staff.id).filter((s) => s.free);
      if (!slots.length) continue;
      const slot = slots[(k * 7 + i * 5) % slots.length];
      out.push({
        id: 'ex-' + k,
        serviceId: service.id,
        staffId: staff.id,
        date,
        time: slot.time,
        client: cfg.sampleClients[k % cfg.sampleClients.length],
        status: cfg.sampleStatuses?.[k] ?? 'confirmado',
        mine: false,
        createdAt: Date.now() - (20 - k) * 36e5,
      });
      k++;
    }
  });
  return out;
}

// ---------- Hook ----------
const keyFor = (demoId: string) => `cd-demo-${demoId}-bookings`;

function load(demoId: string, cfg: BookingConfig): Booking[] {
  try {
    const raw = localStorage.getItem(keyFor(demoId));
    if (raw) {
      const list = JSON.parse(raw) as Booking[];
      if (Array.isArray(list)) {
        // Exemplos vencidos (visita antiga): renova a agenda e mantém o que o visitante marcou.
        const today = toISO(new Date());
        return list.some((b) => b.date >= today) ? list : [...seed(cfg), ...list.filter((b) => b.mine)];
      }
    }
  } catch {
    /* sem acesso ao armazenamento: usa os exemplos */
  }
  return seed(cfg);
}

export function useBookings(demoId: string, cfg: BookingConfig) {
  const [list, setList] = useState<Booking[]>(() => load(demoId, cfg));

  useEffect(() => {
    try {
      localStorage.setItem(keyFor(demoId), JSON.stringify(list));
    } catch {
      /* modo privado: vale só nesta visita */
    }
  }, [demoId, list]);

  // Site e painel abertos em abas diferentes ficam sincronizados.
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === keyFor(demoId)) setList(load(demoId, cfg));
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, [demoId, cfg]);

  const add = useCallback((b: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const created: Booking = { ...b, id: 'b-' + Date.now().toString(36), createdAt: Date.now(), status: 'confirmado' };
    setList((l) => [...l, created]);
    return created;
  }, []);
  const update = useCallback((id: string, patch: Partial<Booking>) => {
    setList((l) => l.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);
  const reset = useCallback(() => setList(seed(cfg)), [cfg]);

  return { list, add, update, reset };
}
