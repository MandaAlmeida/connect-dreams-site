import { useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import type { BookingConfig } from '../demos';
import { longDate, toISO, type Booking } from '../booking/store';
import { Avatar } from './DentalDemo';
import { Progress } from './DentalPanel';
import { shortDate, type Patient } from './patients';

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: 'resumo', label: 'Resumo', icon: 'clipboard' },
  { id: 'prontuario', label: 'Prontuário', icon: 'tooth' },
  { id: 'tratamentos', label: 'Tratamentos', icon: 'checks' },
  { id: 'historico', label: 'Histórico', icon: 'history' },
  { id: 'exames', label: 'Exames', icon: 'search' },
  { id: 'documentos', label: 'Documentos', icon: 'file' },
];
// Odontograma na numeração FDI, como o dentista vê: arcada de cima e de baixo.
const TEETH = [
  [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
];

type Props = {
  patient: Patient;
  cfg: BookingConfig;
  bookings: Booking[];
  save: (p: Patient) => void;
  onSchedule: (b?: Booking) => void;
  onCancel: (b: Booking) => void;
};

export function PatientCard({ patient: p, cfg, bookings, save, onSchedule, onCancel }: Props) {
  const [tab, setTab] = useState('resumo');
  const [notes, setNotes] = useState<string | null>(null); // null = lendo
  const [asking, setAsking] = useState(false);

  const now = new Date();
  const stamp = toISO(now) + `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const next = bookings
    .filter((b) => b.client.toLowerCase() === p.name.toLowerCase() && ['pendente', 'confirmado', 'atendimento'].includes(b.status) && b.date + b.time >= stamp)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const { plan } = p;
  const complete = plan.steps.length > 0 && plan.done >= plan.steps.length;

  const visits = (list: typeof p.visits) => list.length ? (
    <ol className="ovisits">{list.map((v) => <li key={v.date + v.kind}><span><Icon name="check" size={12} /></span><p><b>{shortDate(v.date)} · {v.kind}</b><small>{v.text}</small></p></li>)}</ol>
  ) : <p className="ohint">Nenhuma consulta realizada ainda.</p>;
  const files = (list: { name: string; date: string }[], empty: string) => list.length ? (
    <ul className="orows">{list.map((f) => <li key={f.name}><Icon name="file" size={20} /><span className="orows__main"><b>{f.name}</b><small>{shortDate(f.date)}</small></span></li>)}</ul>
  ) : <p className="ohint">{empty}</p>;

  return (
    <section id="ficha" className="obox ofile" aria-label={'Ficha de ' + p.name}>
      <header className="ofile__head">
        <Avatar name={p.name} photo={p.photo} size={84} />
        <div>
          <h2>{p.name}</h2>
          <p>{[p.age && p.age + ' anos', p.cpf && 'CPF: ' + p.cpf].filter(Boolean).join(' · ') || 'Cadastro novo'}</p>
          <p className="ofile__contact">{p.phone && <span><Icon name="phone" size={16} /> {p.phone}</span>}{p.email && <span><Icon name="mail" size={16} /> {p.email}</span>}</p>
        </div>
        <span className="obadge obadge--confirmado">{p.status}</span>
      </header>

      <div className="otabs" role="tablist" aria-label="Ficha do paciente">
        {TABS.map((t, i) => (
          <button key={t.id} id={'tab-' + t.id} type="button" role="tab" aria-selected={tab === t.id} aria-controls="ofile-panel" tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!d) return;
              const to = TABS[(i + d + TABS.length) % TABS.length].id;
              setTab(to);
              document.getElementById('tab-' + to)?.focus();
            }}>
            <Icon name={t.icon} size={16} /> {t.label}
          </button>
        ))}
      </div>

      <div id="ofile-panel" role="tabpanel" aria-labelledby={'tab-' + tab}>
        {tab === 'resumo' && (
          <div className="ofile__grid">
            <div className="osub">
              <p className="osub__label"><Icon name="tooth" size={22} /> Plano de tratamento</p>
              <h3>{plan.name}</h3>
              {plan.steps.length > 0 && <><p className="ohint">Etapas: {plan.done} de {plan.steps.length} concluídas</p><Progress value={plan.done} max={plan.steps.length} /></>}
              <button type="button" className="obtn obtn--line obtn--xs" onClick={() => setTab('tratamentos')}>Ver tratamento <Icon name="arrowRight" size={14} /></button>
            </div>
            <div className="osub">
              <p className="osub__label"><Icon name="calendarDays" size={22} /> Próxima consulta</p>
              {next ? (
                <>
                  <h3 className="ocap">{longDate(next.date)}</h3>
                  <p className="ohint">Às {next.time} · {cfg.services.find((s) => s.id === next.serviceId)?.name}</p>
                  {asking ? (
                    <p className="orows__act"><button type="button" className="dlink dlink--danger" onClick={() => { onCancel(next); setAsking(false); }}>Sim, cancelar</button><button type="button" className="dlink" onClick={() => setAsking(false)}>Não</button></p>
                  ) : (
                    <p className="orows__act"><button type="button" className="obtn obtn--line obtn--xs" onClick={() => onSchedule(next)}>Reagendar</button><button type="button" className="dlink" onClick={() => setAsking(true)}>Cancelar</button></p>
                  )}
                </>
              ) : (
                <><h3>Nada marcado</h3><button type="button" className="obtn obtn--line obtn--xs" onClick={() => onSchedule()}>Marcar consulta</button></>
              )}
            </div>
            <div className="osub">
              <div className="obox__head"><h3>Últimas consultas</h3><button type="button" className="dlink" onClick={() => setTab('historico')}>Ver histórico</button></div>
              {visits(p.visits.slice(0, 3))}
            </div>
            <div className="osub">
              <div className="obox__head"><h3>Observações clínicas</h3>{notes === null && <button type="button" className="oicon" onClick={() => setNotes(p.notes)} aria-label="Editar observações"><Icon name="pencil" size={16} /></button>}</div>
              {notes === null ? <p>{p.notes || 'Nenhuma observação.'}</p> : (
                <form className="oform" onSubmit={(e) => { e.preventDefault(); save({ ...p, notes: notes.trim() }); setNotes(null); }}>
                  <textarea className="oinput" rows={5} maxLength={400} value={notes} autoFocus onChange={(e) => setNotes(e.target.value)} aria-label="Observações clínicas" />
                  <p className="orows__act"><button type="submit" className="obtn obtn--xs">Salvar</button><button type="button" className="dlink" onClick={() => setNotes(null)}>Desistir</button></p>
                </form>
              )}
            </div>
          </div>
        )}

        {tab === 'prontuario' && (
          <div className="osub">
            <h3>Alertas</h3><p>{p.alerts}</p>
            <h3>Odontograma</h3><p className="ohint">Toque em um dente para marcar que ele precisa de atenção.</p>
            <div className="oteeth">
              {TEETH.map((row, i) => <div key={i} role="group" aria-label={i ? 'Arcada inferior' : 'Arcada superior'}>{row.map((n) => {
                const on = p.teeth.includes(n);
                return <button key={n} type="button" aria-pressed={on} aria-label={'Dente ' + n} onClick={() => save({ ...p, teeth: on ? p.teeth.filter((x) => x !== n) : [...p.teeth, n] })}><Icon name="tooth" size={20} /><small>{n}</small></button>;
              })}</div>)}
            </div>
            <p aria-live="polite">{p.teeth.length ? 'Marcados: ' + [...p.teeth].sort((a, b) => a - b).join(', ') : 'Nenhum dente marcado.'}</p>
          </div>
        )}

        {tab === 'tratamentos' && (
          <div className="osub">
            <h3>{plan.name}</h3>
            {plan.steps.length ? (
              <>
                <Progress value={plan.done} max={plan.steps.length} />
                <ol className="osteps">{plan.steps.map((s, i) => <li key={s} className={i < plan.done ? 'is-done' : ''}><span>{i < plan.done ? <Icon name="check" size={14} /> : i + 1}</span> {s}</li>)}</ol>
                <p className="orows__act">
                  <button type="button" className="obtn obtn--xs" disabled={complete} onClick={() => save({ ...p, plan: { ...plan, done: plan.done + 1 } })}>{complete ? 'Tratamento concluído' : 'Concluir etapa'}</button>
                  {plan.done > 0 && <button type="button" className="dlink" onClick={() => save({ ...p, plan: { ...plan, done: plan.done - 1 } })}>Voltar uma etapa</button>}
                </p>
              </>
            ) : (
              <><p className="ohint">Comece por um modelo:</p><p className="orows__act">
                {([['Limpeza e prevenção', ['Avaliação', 'Limpeza', 'Retorno em 6 meses']], ['Clareamento dental', ['Avaliação', '1ª sessão', '2ª sessão', 'Resultado final']]] as [string, string[]][]).map(([name, steps]) => (
                  <button key={name} type="button" className="obtn obtn--line obtn--xs" onClick={() => save({ ...p, status: 'Em tratamento', plan: { name, steps, done: 0 } })}>{name}</button>
                ))}
              </p></>
            )}
            {p.photos && (
              <div className="oevo"><h3>Evolução do tratamento</h3>
                <figure><img src="../demos/odonto/antes.jpg" alt="Dentes amarelados antes do clareamento" width={324} height={204} loading="lazy" /><figcaption>Antes</figcaption></figure>
                <figure><img src="../demos/odonto/depois.jpg" alt="Dentes mais claros depois do clareamento" width={324} height={204} loading="lazy" /><figcaption>Depois</figcaption></figure>
              </div>
            )}
          </div>
        )}
        {tab === 'historico' && <div className="osub">{visits(p.visits)}</div>}
        {tab === 'exames' && <div className="osub">{files(p.exams, 'Nenhum exame anexado.')}</div>}
        {tab === 'documentos' && <div className="osub">{files(p.docs, 'Nenhum documento anexado.')}</div>}
      </div>
    </section>
  );
}
