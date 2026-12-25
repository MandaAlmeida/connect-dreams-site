import { Icon } from '../../components/Icon';
import { VEHICLES, yearsOf } from './catalog';

export type CarValue = { brand: string; model: string; year: string };
export const EMPTY_CAR: CarValue = { brand: '', model: '', year: '' };

/** Marca, modelo e ano: cada escolha libera a próxima. */
export function CarFields({ value, onChange, idPrefix, invalid }: { value: CarValue; onChange: (v: CarValue) => void; idPrefix: string; invalid?: string }) {
  const field = (key: keyof CarValue, label: string, options: string[], change: (v: string) => void) => (
    <div>
      <label htmlFor={`${idPrefix}-${key}`}>{label}</label>
      <span className="g-select">
        <select id={`${idPrefix}-${key}`} value={value[key]} disabled={!options.length} aria-invalid={invalid === key || undefined} onChange={(e) => change(e.target.value)}>
          <option value="">Selecione</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <Icon name="chevronDown" size={18} />
      </span>
    </div>
  );
  return (
    <>
      {field('brand', 'Marca', Object.keys(VEHICLES), (brand) => onChange({ brand, model: '', year: '' }))}
      {field('model', 'Modelo', (VEHICLES[value.brand] ?? []).map((m) => m.model), (model) => onChange({ ...value, model, year: '' }))}
      {field('year', 'Ano', yearsOf(value.brand, value.model).map(String), (year) => onChange({ ...value, year }))}
    </>
  );
}
