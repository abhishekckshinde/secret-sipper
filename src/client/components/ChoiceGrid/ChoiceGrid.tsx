import type { ReactNode } from 'react';
import './ChoiceGrid.css';

type Option<T> = { value: T; content: ReactNode };
type Props<T> = { options: readonly Option<T>[]; value: T; onChange: (value: T) => void; columns: number; look: 'tile' | 'pill' };

/** A row of buttons where exactly one is picked (mood level, game length). */
export function ChoiceGrid<T extends string | number>({ options, value, onChange, columns, look }: Props<T>) {
  return (
    <div className="choice-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} className={`choice choice--${look}`} onClick={() => onChange(o.value)}>
          {o.content}
        </button>
      ))}
    </div>
  );
}
