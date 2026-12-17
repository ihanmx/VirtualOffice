import { cva, type VariantProps } from 'class-variance-authority'

/**
 * Button styles — source: docs/ui/components/Buttons.png.
 * Each variant follows the board's 4 states: default → hover → pressed (active) → disabled.
 */
export const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap select-none',
    'font-brand font-normal transition-colors duration-150',
    'focus-visible:shadow-glow-sm focus-visible:outline-none',
    'disabled:cursor-not-allowed aria-busy:cursor-wait',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        /** Primary CTA: brand gradient, solid primary on hover/press. */
        gradient: [
          'bg-brand-gradient text-fg-inverse',
          'hover:bg-action-primary-hover hover:bg-none',
          'active:bg-action-primary-pressed active:bg-none',
          'disabled:bg-action-primary-disabled disabled:bg-none',
        ],
        primary: [
          'bg-action-primary text-white',
          'hover:bg-action-primary-hover active:bg-action-primary-pressed',
          'disabled:bg-action-primary-disabled',
        ],
        /** Secondary outline (teal). */
        outline: [
          'border border-action-secondary bg-transparent text-fg-secondary',
          'hover:border-action-secondary-hover hover:text-action-secondary-hover',
          'active:border-action-secondary-pressed active:text-action-secondary-pressed',
          'disabled:border-line-disabled disabled:text-fg-disabled',
        ],
        /** Neutral outline used for secondary actions such as "Register your company". */
        neutral: [
          'border border-line bg-transparent text-fg-muted',
          'hover:bg-action-ghost-hover hover:text-fg-default active:bg-action-ghost',
          'disabled:border-line-disabled disabled:text-fg-disabled',
        ],
        /** Light outline on dark cards ("Compare plans", "View students"). */
        inverse: [
          'border border-fg-inverse/40 bg-transparent text-fg-inverse/80',
          'hover:bg-fg-inverse/10 hover:text-fg-inverse active:bg-fg-inverse/15',
          'disabled:border-line-disabled disabled:text-fg-disabled',
        ],
        /** Destructive action (Leave call, Delete…). */
        danger: [
          'bg-error text-white hover:bg-error-hover active:bg-error-pressed',
          'disabled:bg-action-primary-disabled',
        ],
        link: [
          'bg-transparent text-fg-primary',
          'hover:text-action-primary-hover active:text-action-primary-pressed',
          'disabled:text-icon-disabled',
        ],
      },
      size: {
        sm: 'h-8 rounded-4 px-3 text-label-3 [&_svg]:size-3.5',
        md: 'h-10 rounded-8 px-4 text-label-2 [&_svg]:size-4',
        lg: 'h-12 rounded-8 px-5 text-body-1 [&_svg]:size-4',
        xl: 'h-14 rounded-8 px-6 text-label-1 [&_svg]:size-5',
      },
      iconOnly: {
        true: 'px-0',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    compoundVariants: [
      { variant: 'link', className: 'h-auto px-0' },
      { iconOnly: true, size: 'sm', className: 'w-8' },
      { iconOnly: true, size: 'md', className: 'w-10' },
      { iconOnly: true, size: 'lg', className: 'w-12' },
      { iconOnly: true, size: 'xl', className: 'w-14' },
    ],
    defaultVariants: {
      variant: 'gradient',
      size: 'lg',
    },
  },
)

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
