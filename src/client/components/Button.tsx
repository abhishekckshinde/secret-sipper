import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'glass' | 'link' | 'close';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  wide?: boolean;
};

/** The one button used everywhere. Pick a look with `variant`. */
export function Button({ variant = 'primary', size = 'md', wide, className = '', type = 'button', ...rest }: Props) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, wide && 'btn--wide', className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...rest} />;
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return <Button variant="link" className="btn--back" onClick={onClick}>Back</Button>;
}
