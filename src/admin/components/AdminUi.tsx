import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { AnimatedCounter } from '@/components/effects/AnimatedCounter'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { STATUS_LABEL, type AppointmentStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl font-semibold leading-tight text-pearl sm:text-5xl">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  index = 0,
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  hint?: ReactNode
  index?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="lift rounded-2xl"
    >
      <SpotlightCard size={300} className="border-gold-gradient h-full overflow-hidden rounded-2xl bg-gradient-to-b from-navy-700/50 to-navy-850/80 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:tracking-[0.2em]">{label}</span>
        <Icon className="size-4 shrink-0 text-gold" />
      </div>
      <div className="mt-3 font-display text-4xl font-semibold leading-none text-pearl">
        {typeof value === 'number' ? <AnimatedCounter value={value} duration={1.2} /> : value}
      </div>
      {hint && <div className="mt-2 truncate text-xs text-muted-foreground">{hint}</div>}
      </SpotlightCard>
    </motion.div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold/20 px-6 py-14 text-center">
      <Icon className="size-10 text-gold/60" strokeWidth={1.3} />
      <p className="font-display text-2xl text-pearl">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

const STATUS_VARIANT: Record<AppointmentStatus, 'warning' | 'info' | 'success' | 'destructive'> = {
  pendente: 'warning',
  confirmado: 'info',
  concluido: 'success',
  cancelado: 'destructive',
}

export const STATUS_DOT: Record<AppointmentStatus, string> = {
  pendente: 'bg-warning',
  confirmado: 'bg-info',
  concluido: 'bg-success',
  cancelado: 'bg-destructive',
}

export function StatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  return (
    <Badge variant={STATUS_VARIANT[status]} className={className}>
      <span className={cn('size-1.5 rounded-full', STATUS_DOT[status])} />
      {STATUS_LABEL[status]}
    </Badge>
  )
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('border-gold-gradient rounded-[1.5rem] bg-gradient-to-b from-navy-700/40 to-navy-850/80 p-5 sm:p-7', className)}>
      {children}
    </div>
  )
}
