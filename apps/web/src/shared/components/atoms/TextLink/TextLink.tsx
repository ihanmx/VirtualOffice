import { cva, type VariantProps } from 'class-variance-authority'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/shared/utils/cn'

const textLinkVariants = cva(
  'inline-flex items-center gap-1 rounded-2 transition-colors focus-visible:shadow-glow-sm focus-visible:outline-none [&_svg]:size-3.5',
  {
    variants: {
      tone: {
        /** "Forgot password?" */
        primary: 'text-label-2 font-semibold text-fg-primary hover:text-fg-link-hover',
        /** "← Back to sign in" */
        muted: 'text-label-2 font-semibold text-fg-muted hover:text-fg-default',
      },
    },
    defaultVariants: { tone: 'primary' },
  },
)

export interface TextLinkProps extends LinkProps, VariantProps<typeof textLinkVariants> {}

export function TextLink({ className, tone, ...props }: TextLinkProps) {
  return <Link className={cn(textLinkVariants({ tone }), className)} {...props} />
}
