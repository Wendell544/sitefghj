import { AnimatedCounter } from '@/components/effects/AnimatedCounter'
import { StaggerGroup, StaggerItem } from '@/components/effects/Reveal'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { CLINIC } from '@/lib/clinic'
import { TREATMENTS } from '@/data/treatments'

const STATS = [
  { value: CLINIC.stats.cases, suffix: '+', label: 'Casos publicados', detail: 'no Instagram da clínica' },
  { value: Math.floor(CLINIC.stats.followers / 100) * 100, suffix: '+', label: 'Seguidores', detail: 'acompanhando nosso trabalho' },
  { value: TREATMENTS.length, suffix: '', label: 'Tratamentos', detail: 'da prevenção à estética' },
  { value: 6, suffix: '', label: 'Dias por semana', detail: 'segunda a sábado' },
]

export function Stats() {
  return (
    <section id="numeros" className="relative scroll-mt-24 border-y border-gold/10 bg-navy-950/60">
      <StaggerGroup className="container-lux grid grid-cols-2 lg:grid-cols-4" stagger={0.12}>
        {STATS.map((s, i) => (
          <StaggerItem
            key={s.label}
            className={[
              'relative',
              i % 2 === 0 ? 'border-r border-gold/10' : '',
              i < 2 ? 'border-b border-gold/10 lg:border-b-0' : '',
              i === 1 ? 'lg:border-r' : '',
            ].join(' ')}
          >
            {/* Cada número reage ao cursor/toque com um holofote suave */}
            <SpotlightCard edge={false} size={320} className="flex h-full flex-col items-center overflow-hidden px-3 py-10 text-center sm:py-14">
              <AnimatedCounter
                value={s.value}
                suffix={s.suffix}
                className="text-gold-gradient font-display text-5xl font-semibold leading-none sm:text-6xl"
              />
              <span className="mt-3 text-[13px] font-bold uppercase tracking-[0.2em] text-pearl">{s.label}</span>
              <span className="mt-1 text-[13px] text-muted-foreground">{s.detail}</span>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  )
}
