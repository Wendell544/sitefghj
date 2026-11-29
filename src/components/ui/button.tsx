import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-semibold tracking-wide transition-all duration-300 outline-none select-none disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-gold-gradient text-navy shadow-[0_12px_32px_-12px_rgb(201_168_106/0.75)] hover:-translate-y-0.5 hover:shadow-[0_18px_44px_-14px_rgb(201_168_106/0.9)] before:absolute before:inset-0 before:-translate-x-[120%] before:bg-[linear-gradient(110deg,transparent_25%,rgb(255_255_255/0.55)_50%,transparent_75%)] before:transition-transform before:duration-700 hover:before:translate-x-[120%]",
        outline:
          'border border-gold/45 bg-white/[0.02] text-pearl backdrop-blur-sm hover:border-gold hover:bg-gold/10 hover:text-gold-light',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-navy-600',
        ghost: 'text-pearl/80 hover:bg-white/[0.06] hover:text-pearl',
        destructive: 'bg-destructive/90 text-white hover:bg-destructive',
        whatsapp:
          'bg-[#1fae5b] text-white shadow-[0_12px_30px_-14px_rgb(31_174_91/0.9)] hover:-translate-y-0.5 hover:bg-[#22c063]',
        link: 'h-auto rounded-none px-0 text-gold underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-6 text-sm',
        sm: 'h-9 px-4 text-[13px]',
        lg: 'h-13 px-8 text-[15px]',
        icon: 'size-10',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
