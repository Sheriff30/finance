import { cva } from 'class-variance-authority';

/** The design's button: ink, beige or red. */
export const actionButton = cva(
  'type-4-bold focus-ring rounded-box flex h-13.25 shrink-0 cursor-pointer items-center justify-center px-4 whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      look: {
        ink: 'bg-ink hover:bg-ink-soft text-white',
        beige: 'bg-beige text-ink hover:border-border-strong border border-transparent hover:bg-white',
        danger: 'bg-danger hover:bg-danger/80 text-white',
      },
    },
    defaultVariants: { look: 'ink' },
  },
);
