import type { ReactNode } from 'react'
import { Reveal } from '@/components/effects/Reveal'
import { SparkleIcon } from '@/components/brand/icons'
import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
  as?: 'h1' | 'h2'
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('eyebrow inline-flex items-center gap-3', className)}>
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold" />
      <SparkleIcon className="size-2.5 text-gold-light" />
      {children}
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
  as: Tag = 'h2',
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-5',
        align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'max-w-2xl items-start text-left',
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag className="text-balance text-[2.45rem] font-medium leading-[1.04] text-pearl sm:text-5xl lg:text-[3.6rem]">
        {title}
      </Tag>
      {description && (
        <p className="max-w-2xl text-pretty text-[15.5px] leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      )}
    </Reveal>
  )
}

/** Palavra/frase em itálico dourado dentro de títulos. */
export function GoldItalic({ children }: { children: ReactNode }) {
  return <em className="text-gold-gradient pr-1 font-medium italic">{children}</em>
}
