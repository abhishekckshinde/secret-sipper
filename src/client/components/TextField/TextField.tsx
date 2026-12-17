import type { InputHTMLAttributes } from 'react';
import './TextField.css';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & { label: string; onChange: (value: string) => void };

/** A single-line text box. The label is for screen readers; the placeholder shows on screen. */
export function TextField({ label, onChange, className = '', ...rest }: Props) {
  return <input aria-label={label} autoComplete="off" className={`text-field ${className}`} onChange={(e) => onChange(e.target.value)} {...rest} />;
}
