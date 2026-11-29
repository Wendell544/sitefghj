import type { ReactNode } from 'react'
import { TiltCard } from '@/components/effects/TiltCard'
import type { Treatment } from '@/data/treatments'
import { cn } from '@/lib/utils'

/** Card de tratamento com inclinação 3D e brilho. */
export function TreatmentCard({
  treatment,
  index,
  children,
  className,
}: {
  treatment: Treatment
  index: number
  children?: ReactNode
  className?: string
}) {
  const Icon = treatment.icon
  return (
    <TiltCard className={cn('h-full rounded-[1.75rem]', className)}>
      <article className="border-gold-gradient group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-navy-700/60 via-navy-800/60 to-navy-900/80 p-7 transition-shadow duration-500 hover:shadow-[0_30px_80px_-30px_rgb(201_168_106/0.35)] sm:p-8">
        <div
          aria-hidden
          className="absolute -right-16 -top-16 size-48 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60"
        />
        <div className="relative flex items-start justify-between">
          <span className="grid size-14 place-items-center rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/20 to-transparent text-gold-light shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
            <Icon className="size-6" strokeWidth={1.6} />
          </span>
          <span className="font-display text-2xl italic text-gold/40">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="relative mt-7 font-display text-[1.9rem] font-semibold leading-tight text-pearl">{treatment.name}</h3>
        <p className="relative mt-3 text-[15px] leading-relaxed text-muted-foreground">{treatment.short}</p>
        {children && <div className="relative mt-auto pt-7">{children}</div>}
      </article>
    </TiltCard>
  )
}
