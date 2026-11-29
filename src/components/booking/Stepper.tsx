import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Indicador de etapas do agendamento. */
export function Stepper({ steps, current, onStepClick }: { steps: string[]; current: number; onStepClick?: (index: number) => void }) {
  const progress = (current / (steps.length - 1)) * 100
  return (
    <div>
      {/* Mobile: compacto */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
            Passo {current + 1} de {steps.length}
          </span>
          <span className="font-display text-xl font-semibold text-pearl">{steps[current]}</span>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
          <motion.div
            className="h-full rounded-full bg-gold-gradient"
            initial={false}
            animate={{ width: `${((current + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Desktop */}
      <ol className="relative hidden items-start justify-between sm:flex" aria-label="Etapas do agendamento">
        <div aria-hidden className="absolute left-[18px] right-[18px] top-[18px] h-px bg-gold/15">
          <motion.div
            className="h-full bg-gold-gradient"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        {steps.map((label, i) => {
          const done = i < current
          const active = i === current
          const clickable = done && onStepClick
          return (
            <li key={label} className="relative flex w-20 flex-col items-center text-center first:items-start first:text-left last:items-end last:text-right">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(i)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'grid size-9 place-items-center rounded-full border text-sm font-bold transition-all duration-500',
                  done && 'border-transparent bg-gold-gradient text-navy hover:brightness-110',
                  active && 'border-gold bg-navy-900 text-gold-light shadow-[0_0_0_6px_rgb(201_168_106/0.12)]',
                  !done && !active && 'border-gold/20 bg-navy-900 text-pearl/40',
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </button>
              <span className={cn('mt-2.5 whitespace-nowrap text-xs font-semibold', active ? 'text-pearl' : done ? 'text-gold-light/80' : 'text-pearl/40')}>
                {label}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
