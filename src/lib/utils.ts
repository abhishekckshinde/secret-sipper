import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge only knows Tailwind's default type scale. Without this list
 * it reads `text-lead` as a colour and drops `text-white` next to it. Keep in
 * step with the --text-* tokens in globals.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'hero',
        'ending',
        'title',
        'clock',
        'count',
        'card',
        'tag',
        'sheet',
        'kind',
        'answer',
        'level',
        'prompt',
        'award',
        'choice',
        'who',
        'lead',
        'ui',
        'body',
        'note',
        'small',
        'fine',
      ],
    },
  },
});

/** Conditional class names, later Tailwind utilities winning over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
