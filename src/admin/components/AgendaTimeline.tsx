import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarPlus, Lock, Plus, StickyNote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { WhatsAppIcon } from '@/components/brand/icons'
import { STATUS_DOT } from '@/admin/components/AdminUi'
import { WEEKDAY_SHORT, addDays, clinicNow, formatDateLong, weekday } from '@/lib/dates'
import { formatPhone } from '@/lib/format'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { formatSlot, isClosedDay, slotsForDate } from '@/lib/schedule'
import { APPOINTMENT_STATUSES, STATUS_LABEL, type Appointment, type AppointmentStatus, type BlockedSlot } from '@/lib/types'
import { patientWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

const STATUS_BAR: Record<AppointmentStatus, string> = {
  pendente: 'bg-warning',
  confirmado: 'bg-info',
  concluido: 'bg-success',
  cancelado: 'bg-destructive',
}

type Props = {
  today: string
  day: string
  onDayChange: (day: string) => void
  appointments: Appointment[]
  blocks: BlockedSlot[]
  onCreate: (date: string, time: string) => void
  onOpen: (appointment: Appointment) => void
  onStatus: (appointment: Appointment, status: AppointmentStatus) => void
  whatsappMessage: (appointment: Appointment) => string
}

/**
 * Linha do tempo do dia: faixa de 14 dias + horários da clínica.
 * Horário livre → um toque abre o "novo agendamento" já com data e hora.
 * Mostra bloqueios (hachurado), encaixes fora da grade e o marcador "Agora".
 */
export function AgendaTimeline({ today, day, onDayChange, appointments, blocks, onCreate, onOpen, onStatus, whatsappMessage }: Props) {
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(today, i)), [today])
  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const a of appointments) if (a.status !== 'cancelado') map.set(a.date, (map.get(a.date) ?? 0) + 1)
    return map
  }, [appointments])

  const dayAppointments = appointments.filter((a) => a.date === day)
  const dayBlocks = blocks.filter((b) => b.date === day)
  const wholeDay = dayBlocks.find((b) => b.time === null)
  const slots = slotsForDate(day)
  const times = [...new Set([...slots, ...dayAppointments.map((a) => a.time)])].sort()
  const now = clinicNow()
  const nowHour = day === today ? now.time.slice(0, 2) : null

  return (
    <div className="grid gap-5">
      {/* Faixa de dias */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Escolha o dia">
        {days.map((d) => {
          const selected = d === day
          const closed = isClosedDay(d)
          const count = counts.get(d) ?? 0
          return (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={`${formatDateLong(d)}: ${count} agendamento(s)`}
              onClick={() => onDayChange(d)}
              className={cn(
                'relative isolate flex w-[4.25rem] shrink-0 flex-col items-center gap-1 rounded-2xl border px-2 py-3 transition-[border-color,color,scale] duration-500 ease-lux active:scale-95',
                selected ? 'border-transparent text-navy' : 'border-gold/15 text-pearl/80 hover:border-gold/45',
                closed && !selected && 'opacity-50',
              )}
            >
              {selected && (
                <motion.span
                  layoutId="agenda-day"
                  className="absolute inset-0 -z-10 rounded-2xl bg-gold-gradient shadow-[0_10px_26px_-10px_rgb(201_168_106/0.9)]"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">{d === today ? 'Hoje' : WEEKDAY_SHORT[weekday(d)]}</span>
              <span className="font-display text-2xl font-semibold leading-none">{Number(d.slice(8))}</span>
              <span className="flex h-2 items-center gap-0.5">
                {closed ? (
                  <span className="text-[9px] font-semibold uppercase">fech.</span>
                ) : (
                  Array.from({ length: Math.min(count, 4) }, (_, i) => (
                    <span key={i} className={cn('size-1.5 rounded-full', selected ? 'bg-navy' : 'bg-gold')} />
                  ))
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div className="border-gold-gradient rounded-[1.5rem] bg-navy-800/50 p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
          <h2 className="font-display text-2xl font-semibold text-pearl">{formatDateLong(day)}</h2>
          {wholeDay ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/35 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
              <Lock className="size-3" />
              Dia bloqueado{wholeDay.reason ? ` · ${wholeDay.reason}` : ''}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              {dayAppointments.filter((a) => a.status !== 'cancelado').length} de {slots.length} horários ocupados
            </span>
          )}
        </div>

        {times.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold/20 px-6 py-12 text-center">
            <p className="font-display text-2xl text-pearl">Domingo — clínica fechada</p>
            <p className="text-sm text-muted-foreground">Precisa atender alguém? Lance um encaixe com horário livre.</p>
            <Button size="sm" variant="outline" onClick={() => onCreate(day, '09:00')}>
              <CalendarPlus />
              Lançar encaixe
            </Button>
          </div>
        ) : (
          <ol className="grid gap-2">
            {times.map((time) => {
              const items = dayAppointments.filter((a) => a.time === time)
              const active = items.filter((a) => a.status !== 'cancelado')
              const block = wholeDay ?? dayBlocks.find((b) => b.time === time)
              const past = day < today || (day === today && time < now.time)
              const isNow = nowHour !== null && time.slice(0, 2) === nowHour
              return (
                <li key={time} className="grid grid-cols-[3.25rem_1fr] items-start gap-3 sm:grid-cols-[4rem_1fr]">
                  <span className="flex flex-col items-end pt-2.5">
                    <span className={cn('font-display text-xl font-semibold leading-none', isNow ? 'text-gold-light' : past ? 'text-pearl/30' : 'text-pearl/75')}>
                      {formatSlot(time)}
                    </span>
                    {isNow && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.16em] text-gold">
                        <span className="relative flex size-1.5">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold" />
                          <span className="relative inline-flex size-1.5 rounded-full bg-gold" />
                        </span>
                        Agora
                      </span>
                    )}
                  </span>
                  <div className={cn('grid gap-2', isNow && 'rounded-2xl ring-1 ring-gold/30 ring-offset-4 ring-offset-navy-800')}>
                    <AnimatePresence initial={false}>
                      {items.map((a) => (
                        <motion.div
                          key={a.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -16 }}
                          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                          className={cn(
                            'glass lift group relative flex items-center gap-3 overflow-hidden rounded-xl border border-gold/15 py-2.5 pl-4 pr-2.5',
                            a.status === 'cancelado' && 'opacity-55',
                          )}
                        >
                          <span aria-hidden className={cn('absolute inset-y-0 left-0 w-1', STATUS_BAR[a.status])} />
                          <button
                            type="button"
                            onClick={() => onOpen(a)}
                            className="min-w-0 flex-1 text-left transition-[scale] duration-300 active:scale-[0.99]"
                            aria-label={`Editar agendamento de ${a.patient_name}`}
                          >
                            <span className="block truncate text-[15px] font-bold text-pearl">{a.patient_name}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {a.procedure_name} · {formatPhone(a.phone)}
                            </span>
                            {a.notes && (
                              <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-pearl/60">
                                <StickyNote className="size-3 shrink-0 text-gold/70" />
                                {a.notes}
                              </span>
                            )}
                          </button>
                          <Select value={a.status} onValueChange={(v) => onStatus(a, v as AppointmentStatus)}>
                            <SelectTrigger size="sm" className="h-8 w-[8.5rem] shrink-0 text-xs" aria-label={`Status de ${a.patient_name}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {APPOINTMENT_STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  <span className={cn('size-2 rounded-full', STATUS_DOT[s])} />
                                  {STATUS_LABEL[s]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button asChild size="icon-sm" variant="whatsapp" className="hidden shrink-0 sm:inline-flex" aria-label={`WhatsApp de ${a.patient_name}`}>
                            <a href={patientWhatsAppUrl(a.phone, whatsappMessage(a))} target="_blank" rel="noopener noreferrer">
                              <WhatsAppIcon className="size-4" />
                            </a>
                          </Button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {active.length === 0 &&
                      (block ? (
                        <div className="hatch flex items-center gap-2 rounded-xl border border-destructive/25 px-4 py-3 text-sm text-pearl/60">
                          <Lock className="size-3.5 text-destructive" />
                          Bloqueado{block.reason ? ` · ${block.reason}` : ''}
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={past}
                          onClick={() => onCreate(day, time)}
                          className="group flex items-center justify-between rounded-xl border border-dashed border-gold/20 px-4 py-3 text-left text-sm text-pearl/45 transition-[border-color,background-color,color,scale] duration-500 ease-lux hover:border-gold/60 hover:bg-gold/[0.06] hover:text-gold-light active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gold/20 disabled:hover:bg-transparent disabled:hover:text-pearl/45"
                        >
                          <span>{past ? 'Horário passado' : 'Livre — toque para agendar'}</span>
                          {!past && <Plus className="size-4 opacity-40 transition-[opacity,rotate] duration-500 ease-lux group-hover:rotate-90 group-hover:opacity-100" />}
                        </button>
                      ))}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </div>
  )
}
