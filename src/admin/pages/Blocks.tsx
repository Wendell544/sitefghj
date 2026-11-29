import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Ban, CalendarX, LoaderCircle, Lock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { AdminPageHeader, EmptyState, Panel } from '@/admin/components/AdminUi'
import { ConfirmDelete } from '@/admin/components/ConfirmDelete'
import { api } from '@/lib/api'
import { clinicNow, formatDateLong, formatDateShort } from '@/lib/dates'
import { toApiError } from '@/lib/errors'
import { formatSlot, isClosedDay, slotsForDate } from '@/lib/schedule'
import type { BlockedSlot } from '@/lib/types'
import { cn } from '@/lib/utils'

type Mode = 'dia' | 'horario'

export default function Blocks() {
  const today = clinicNow().date
  const [blocks, setBlocks] = useState<BlockedSlot[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [date, setDate] = useState(today)
  const [mode, setMode] = useState<Mode>('dia')
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchBlocks = useCallback(async () => {
    try {
      setBlocks(await api.listBlockedSlots(today))
      setError(null)
    } catch (err) {
      setError(toApiError(err).message)
    }
  }, [today])

  useEffect(() => {
    let active = true
    api
      .listBlockedSlots(today)
      .then((list) => active && setBlocks(list))
      .catch((err) => active && setError(toApiError(err).message))
    return () => {
      active = false
    }
  }, [today])

  const slots = slotsForDate(date)
  const closed = date ? isClosedDay(date) : false
  const blockedTimes = useMemo(
    () => new Set((blocks ?? []).filter((b) => b.date === date).map((b) => b.time ?? '*')),
    [blocks, date],
  )
  const dayAlreadyBlocked = blockedTimes.has('*')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!date) return toast.error('Escolha a data.')
    if (date < today) return toast.error('Escolha uma data a partir de hoje.')
    if (mode === 'horario' && !time) return toast.error('Escolha o horário a bloquear.')
    setSaving(true)
    try {
      await api.createBlockedSlot({ date, time: mode === 'dia' ? null : time, reason })
      // Avisa se já existem pacientes agendados no período bloqueado
      try {
        const sameDay = await api.listAppointments({ from: date, to: date })
        const conflicts = sameDay.filter((a) => a.status !== 'cancelado' && (mode === 'dia' || a.time === time))
        if (conflicts.length) {
          toast.warning(`Atenção: ${conflicts.length} agendamento(s) neste período`, {
            description: 'O bloqueio não desmarca pacientes. Avise-os pelo WhatsApp e remarque pela Agenda.',
            duration: 9000,
          })
        }
      } catch {
        /* aviso opcional */
      }
      toast.success(mode === 'dia' ? 'Dia bloqueado.' : `Horário ${formatSlot(time)} bloqueado.`)
      setReason('')
      setTime('')
      await fetchBlocks()
    } catch (err) {
      toast.error(toApiError(err).message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(block: BlockedSlot) {
    try {
      await api.deleteBlockedSlot(block.id)
      setBlocks((list) => list?.filter((b) => b.id !== block.id) ?? null)
      toast.success('Bloqueio removido.')
    } catch (err) {
      toast.error(toApiError(err).message)
    }
  }

  const grouped = useMemo(() => {
    const map = new Map<string, BlockedSlot[]>()
    for (const b of blocks ?? []) map.set(b.date, [...(map.get(b.date) ?? []), b])
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [blocks])

  return (
    <div className="grid gap-8">
      <AdminPageHeader
        title="Bloqueios"
        description="Feche o dia inteiro (feriados, férias, cursos) ou horários específicos. Eles somem do agendamento online na hora."
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Panel className="h-fit">
          <h2 className="font-display text-2xl font-semibold text-pearl">Novo bloqueio</h2>
          <form onSubmit={onSubmit} className="mt-5 grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="block-date">Data</Label>
              <Input
                id="block-date"
                type="date"
                min={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  setTime('')
                }}
                required
              />
              {date && <p className="text-xs text-muted-foreground">{formatDateLong(date)}</p>}
            </div>

            <div className="grid gap-2">
              <Label>Tipo</Label>
              <div className="grid grid-cols-2 gap-2 rounded-full border border-gold/20 bg-white/[0.03] p-1" role="radiogroup">
                {(
                  [
                    ['dia', 'Dia inteiro'],
                    ['horario', 'Horário'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={mode === value}
                    onClick={() => setMode(value)}
                    className={cn(
                      'h-9 rounded-full text-[13px] font-semibold transition-all',
                      mode === value ? 'bg-gold-gradient text-navy shadow' : 'text-pearl/70 hover:text-pearl',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {mode === 'horario' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="grid gap-2 overflow-hidden">
                  <Label htmlFor="block-time">Horário</Label>
                  <Select value={time} onValueChange={setTime} disabled={!slots.length}>
                    <SelectTrigger id="block-time">
                      <SelectValue placeholder={slots.length ? 'Selecione' : 'Sem atendimento neste dia'} />
                    </SelectTrigger>
                    <SelectContent>
                      {slots.map((s) => (
                        <SelectItem key={s} value={s} disabled={blockedTimes.has(s) || dayAlreadyBlocked}>
                          {formatSlot(s)}
                          {blockedTimes.has(s) && ' — já bloqueado'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid gap-2">
              <Label htmlFor="block-reason">Motivo (opcional)</Label>
              <Input id="block-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex.: Feriado, congresso, manutenção" maxLength={120} />
            </div>

            {closed && <p className="rounded-xl border border-gold/15 bg-white/[0.03] p-3 text-xs text-muted-foreground">Domingo já é fechado para agendamentos.</p>}
            {dayAlreadyBlocked && <p className="rounded-xl border border-warning/25 bg-warning/10 p-3 text-xs text-warning">Este dia já está totalmente bloqueado.</p>}

            <Button type="submit" disabled={saving || closed || dayAlreadyBlocked}>
              {saving ? <LoaderCircle className="animate-spin" /> : <Lock />}
              {mode === 'dia' ? 'Bloquear dia inteiro' : 'Bloquear horário'}
            </Button>
          </form>
        </Panel>

        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-gold/90">Próximos bloqueios</h2>
          {error ? (
            <EmptyState icon={Ban} title="Não foi possível carregar" description={error} action={<Button onClick={() => void fetchBlocks()}>Tentar novamente</Button>} />
          ) : !blocks ? (
            <div className="grid gap-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : grouped.length === 0 ? (
            <EmptyState icon={CalendarX} title="Nenhum bloqueio programado" description="Todos os horários de atendimento estão abertos para agendamento online." />
          ) : (
            <ul className="grid gap-3">
              <AnimatePresence initial={false}>
                {grouped.map(([day, items]) => (
                  <motion.li
                    key={day}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="border-gold-gradient rounded-2xl bg-navy-800/60 p-4 sm:p-5"
                  >
                    <p className="font-display text-xl font-semibold text-pearl">{formatDateLong(day)}</p>
                    <ul className="mt-3 grid gap-2">
                      {items.map((b) => (
                        <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                          <span className="flex min-w-0 items-center gap-3">
                            {b.time ? <Badge variant="warning">{formatSlot(b.time)}</Badge> : <Badge variant="destructive">Dia inteiro</Badge>}
                            <span className="truncate text-sm text-pearl/75">{b.reason || 'Sem motivo informado'}</span>
                          </span>
                          <ConfirmDelete
                            title="Remover bloqueio?"
                            description={`${b.time ? `O horário ${formatSlot(b.time)}` : 'O dia inteiro'} de ${formatDateShort(b.date)} volta a ficar disponível para agendamento online.`}
                            confirmLabel="Remover"
                            onConfirm={() => void remove(b)}
                            trigger={
                              <Button size="icon-sm" variant="ghost" aria-label="Remover bloqueio" className="text-pearl/50 hover:text-destructive">
                                <Trash2 />
                              </Button>
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
