import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * The game's buttons, from the design: the mango gradient for the main
 * action, outlined secondaries, underlined text links, and the frosted glass
 * pill. Sizes keep every target at 44px or more.
 */
const buttonVariants = cva('inline-flex items-center justify-center gap-2 text-center', {
  variants: {
    variant: {
      primary: 'bg-linear-120 from-mango-1 to-mango-2 font-extrabold text-white shadow-button',
      outline: 'bg-transparent font-bold inset-ring-2 inset-ring-ink-soft',
      ink: 'bg-transparent font-bold inset-ring-2 inset-ring-ink',
      danger: 'bg-transparent font-bold text-berry inset-ring-2 inset-ring-berry',
      link: 'bg-transparent font-bold underline underline-offset-4',
      glass: 'bg-glass font-bold inset-ring-[1.5px] inset-ring-line-faint',
      close: 'bg-linear-135 from-close-1 to-close-2 font-extrabold text-white shadow-close',
    },
    size: {
      lg: 'min-h-14.5 rounded-button px-4 text-lead',
      md: 'min-h-13 rounded-button px-4',
      sm: 'min-h-11 rounded-button px-3',
      none: '',
    },
  },
  defaultVariants: { variant: 'primary', size: 'lg' },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}

export { Button, buttonVariants };
