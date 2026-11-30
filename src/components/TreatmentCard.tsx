import type { ReactNode } from 'react'
import { TiltCard } from '@/components/effects/TiltCard'
import { SpotlightCard } from '@/components/effects/Spotlight'
import type { Treatment } from '@/data/treatments'
import { cn } from '@/lib/utils'

/** Card de tratamento: inclina em 3D, acende um holofote que segue o cursor e ilumina a borda. */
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
      <SpotlightCard className="border-gold-gradient group h-full overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-navy-700/60 via-navy-800/60 to-navy-900/80 shadow-lux-sm transition-shadow duration-700 ease-lux hover:shadow-lux-lg">
        <article className="relative flex h-full flex-col p-7 sm:p-8" data-cursor-label="Ver">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-48 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60"
          />
          <div className="relative flex items-start justify-between">
            <span className="grid size-14 place-items-center rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/20 to-transparent text-gold-light shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-[rotate,scale] duration-700 ease-lux group-hover:-rotate-6 group-hover:scale-110">
              <Icon className="size-6" strokeWidth={1.6} />
            </span>
            <span className="font-display text-2xl italic text-gold/40 transition-colors duration-500 group-hover:text-gold/70">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <h3 className="relative mt-7 font-display text-[1.9rem] font-semibold leading-tight text-pearl">{treatment.name}</h3>
          <p className="relative mt-3 text-[15px] leading-relaxed text-muted-foreground">{treatment.short}</p>
          {children && <div className="relative mt-auto pt-7">{children}</div>}
        </article>
      </SpotlightCard>
    </TiltCard>
  )
}
