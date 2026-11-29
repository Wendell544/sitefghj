import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Clock,
  Hourglass,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  StickyNote,
  Trash2,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { WhatsAppIcon } from '@/components/brand/icons'
import { AdminPageHeader, EmptyState, StatCard, STATUS_DOT } from '@/admin/components/AdminUi'
import { AppointmentFormDialog } from '@/admin/components/AppointmentFormDialog'
import { ConfirmDelete } from '@/admin/components/ConfirmDelete'
import { api } from '@/lib/api'
import { CLINIC } from '@/lib/clinic'
import { addDays, clinicNow, formatDateLong, formatDateShort } from '@/lib/dates'
import { toApiError } from '@/lib/errors'
import { formatPhone, publicProcedureName } from '@/lib/format'
import { formatSlot } from '@/lib/schedule'
import { APPOINTMENT_STATUSES, STATUS_LABEL, type Appointment, type AppointmentStatus, type Procedure } from '@/lib/types'
import { patientWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

type View = 'hoje' | 'semana' | 'todos'

function whatsappMessage(a: Appointment) {
  const first = a.patient_name.split(' ')[0]
  const when = `${formatDateLong(a.date).toLowerCase()} às ${formatSlot(a.time)}`
  if (a.status === 'cancelado')
    return `Olá, ${first}! Aqui é da ${CLINIC.name}. Vimos que o seu horário de ${when} foi cancelado. Gostaria de remarcar? 😊`
  if (a.status === 'concluido') return `Olá, ${first}! Aqui é da ${CLINIC.name}. Obrigado pela visita! Como você está se sentindo? 😊`
  return `Olá, ${first}! Aqui é da ${CLINIC.name} 😊 Passando para confirmar o seu horário de ${publicProcedureName(a.procedure_name)} na ${when}. Podemos confirmar?`
}

export default function Agenda() {
  const [view, setView] = useState<View>('hoje')
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'todos'>('todos')
  const [search, setSearch] = useState('')
  const [appointments, setAppointments] = useState<Appointment[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [procedures, setProcedures] = useState<Procedure[]>([])
  const [dialog, setDialog] = useState<{ open: boolean; appointment: Appointment | null }>({ open: false, appointment: null })
  const [refreshing, setRefreshing] = useState(false)

  const today = clinicNow().date
  const range = useMemo(() => {
    if (view === 'hoje') return { from: today, to: today }
    if (view === 'semana') return { from: today, to: addDays(today, 6) }
    return undefined
  }, [view, today])

  const fetchAppointments = useCallback(async () => {
    try {
      const list = await api.listAppointments(range)
      setAppointments(list)
      setError(null)
    } catch (err) {
      setError(toApiError(err).message)
    }
  }, [range])

  // Recarrega ao trocar a aba
  useEffect(() => {
    let active = true
    api
      .listAppointments(range)
      .then((list) => {
        if (!active) return
        setAppointments(list)
        setError(null)
      })
      .catch((err) => active && setError(toApiError(err).message))
    return () => {
      active = false
    }
  }, [range])

  // Procedimentos (para o formulário de novo agendamento)
  useEffect(() => {
    api
      .listProcedures()
      .then(setProcedures)
      .catch(() => undefined)
  }, [])

  // Tempo real: novos agendamentos aparecem sozinhos
  useEffect(() => {
    return api.subscribeAppointments((event) => {
      if (event.type === 'INSERT' && event.record) {
        toast.success('Novo agendamento!', {
          description: `${event.record.patient_name} · ${formatDateShort(event.record.date)} às ${formatSlot(event.record.time)}`,
        })
      }
      void fetchAppointments()
    })
  }, [fetchAppointments])

  async function refresh() {
    setRefreshing(true)
    await fetchAppointments()
    setRefreshing(false)
  }

  async function changeStatus(a: Appointment, status: AppointmentStatus) {
    const previous = appointments
    setAppointments((list) => list?.map((x) => (x.id === a.id ? { ...x, status } : x)) ?? null)
    try {
      await api.updateAppointment(a.id, { status })
      toast.success(`Status alterado para "${STATUS_LABEL[status]}".`)
    } catch (err) {
      setAppointments(previous)
      toast.error(toApiError(err).message)
    }
  }

  async function remove(a: Appointment) {
    try {
      await api.deleteAppointment(a.id)
      setAppointments((list) => list?.filter((x) => x.id !== a.id) ?? null)
      toast.success('Agendamento excluído.')
    } catch (err) {
      toast.error(toApiError(err).message)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const digits = q.replace(/\D/g, '')
    return (appointments ?? []).filter((a) => {
      if (statusFilter !== 'todos' && a.status !== statusFilter) return false
      if (!q) return true
      return a.patient_name.toLowerCase().includes(q) || (digits.length >= 3 && a.phone.includes(digits))
    })
  }, [appointments, statusFilter, search])

  const groups = useMemo(() => {
    const map = new Map<string, Appointment[]>()
    for (const a of filtered) map.set(a.date, [...(map.get(a.date) ?? []), a])
    const entries = [...map.entries()]
    // Em "Todos": próximos primeiro, depois o histórico (mais recente primeiro)
    if (view === 'todos') {
      const upcoming = entries.filter(([d]) => d >= today).sort(([a], [b]) => a.localeCompare(b))
      const past = entries.filter(([d]) => d < today).sort(([a], [b]) => b.localeCompare(a))
      return [...upcoming, ...past]
    }
    return entries.sort(([a], [b]) => a.localeCompare(b))
  }, [filtered, view, today])

  const stats = useMemo(() => {
    const list = appointments ?? []
    const active = list.filter((a) => a.status !== 'cancelado')
    const now = clinicNow()
    const next = active
      .filter((a) => a.date > now.date || (a.date === now.date && a.time >= now.time))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
    return {
      total: active.length,
      pending: list.filter((a) => a.status === 'pendente').length,
      confirmed: list.filter((a) => a.status === 'confirmado').length,
      next,
    }
  }, [appointments])

  const viewLabel = view === 'hoje' ? 'hoje' : view === 'semana' ? 'nos próximos 7 dias' : 'no total'

  return (
    <div className="grid gap-8">
      <AdminPageHeader
        title="Agenda"
        description={formatDateLong(today)}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing}>
              <RefreshCw className={cn(refreshing && 'animate-spin')} />
              Atualizar
            </Button>
            <Button size="sm" onClick={() => setDialog({ open: true, appointment: null })}>
              <Plus />
              Novo agendamento
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard index={0} icon={CalendarDays} label="Agendamentos" value={stats.total} hint={`ativos ${viewLabel}`} />
        <StatCard index={1} icon={Hourglass} label="Pendentes" value={stats.pending} hint="aguardando confirmação" />
        <StatCard index={2} icon={CalendarCheck} label="Confirmados" value={stats.confirmed} hint={viewLabel} />
        <StatCard
          index={3}
          icon={Clock}
          label="Próximo"
          value={stats.next ? formatSlot(stats.next.time) : '—'}
          hint={stats.next ? `${stats.next.patient_name} · ${formatDateShort(stats.next.date)}` : 'nenhum horário à frente'}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="hoje">Hoje</TabsTrigger>
            <TabsTrigger value="semana">Semana</TabsTrigger>
            <TabsTrigger value="todos">Todos</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gold/70" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar nome ou telefone"
              className="h-10 pl-11"
              aria-label="Buscar paciente"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as AppointmentStatus | 'todos')}>
            <SelectTrigger size="sm" className="h-10 sm:w-48" aria-label="Filtrar por status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              {APPOINTMENT_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <EmptyState icon={RefreshCw} title="Não foi possível carregar a agenda" description={error} action={<Button onClick={refresh}>Tentar novamente</Button>} />
      ) : !appointments ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title={appointments.length ? 'Nenhum resultado para o filtro' : `Nenhum agendamento ${viewLabel}`}
          description="Os agendamentos feitos pelo site aparecem aqui automaticamente."
          action={
            <Button variant="outline" onClick={() => setDialog({ open: true, appointment: null })}>
              <Plus />
              Lançar agendamento
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8">
          {groups.map(([date, items]) => (
            <section key={date} aria-label={formatDateLong(date)}>
              <h2 className="mb-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-gold/90">
                {date === today ? 'Hoje · ' : ''}
                {formatDateLong(date)}
                <span className="h-px flex-1 bg-gold/15" />
                <span className="font-sans text-xs normal-case tracking-normal text-muted-foreground">
                  {items.length} {items.length === 1 ? 'paciente' : 'pacientes'}
                </span>
              </h2>
              <ul className="grid gap-3">
                <AnimatePresence initial={false}>
                  {items.map((a) => (
                    <motion.li
                      key={a.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={cn(
                        'border-gold-gradient grid gap-4 rounded-2xl bg-navy-800/60 p-4 sm:grid-cols-[88px_1fr_auto] sm:items-center sm:p-5',
                        a.status === 'cancelado' && 'opacity-60',
                      )}
                    >
                      <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-1">
                        <span className="font-display text-3xl font-semibold leading-none text-gold-light">{formatSlot(a.time)}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          <span className={cn('size-1.5 rounded-full', STATUS_DOT[a.status])} />
                          {STATUS_LABEL[a.status]}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[16px] font-bold text-pearl">
                          <UserRound className="size-4 shrink-0 text-gold/80" />
                          <span className="truncate">{a.patient_name}</span>
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatPhone(a.phone)} · <span className="text-pearl/80">{a.procedure_name}</span>
                        </p>
                        {a.notes && (
                          <p className="mt-2 flex items-start gap-2 text-sm text-pearl/70">
                            <StickyNote className="mt-0.5 size-3.5 shrink-0 text-gold/70" />
                            <span className="line-clamp-2">{a.notes}</span>
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <Select value={a.status} onValueChange={(v) => void changeStatus(a, v as AppointmentStatus)}>
                          <SelectTrigger size="sm" className="h-9 w-[150px]" aria-label={`Status de ${a.patient_name}`}>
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
                        <Button asChild size="icon-sm" variant="whatsapp" aria-label={`WhatsApp de ${a.patient_name}`} title="WhatsApp do paciente">
                          <a href={patientWhatsAppUrl(a.phone, whatsappMessage(a))} target="_blank" rel="noopener noreferrer">
                            <WhatsAppIcon className="size-4" />
                          </a>
                        </Button>
                        <Button asChild size="icon-sm" variant="outline" aria-label="Gerar comanda" title="Gerar comanda">
                          <Link to={`/admin/comandas/nova?agendamento=${a.id}`}>
                            <Receipt />
                          </Link>
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          aria-label="Editar agendamento"
                          title="Editar / remarcar"
                          onClick={() => setDialog({ open: true, appointment: a })}
                        >
                          <Pencil />
                        </Button>
                        <ConfirmDelete
                          title="Excluir agendamento?"
                          description={`O agendamento de ${a.patient_name} em ${formatDateShort(a.date)} às ${formatSlot(a.time)} será removido definitivamente. Para apenas liberar o horário, prefira o status "Cancelado".`}
                          onConfirm={() => void remove(a)}
                          trigger={
                            <Button size="icon-sm" variant="ghost" aria-label="Excluir agendamento" title="Excluir" className="text-pearl/50 hover:text-destructive">
                              <Trash2 />
                            </Button>
                          }
                        />
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}
        </div>
      )}

      <AppointmentFormDialog
        open={dialog.open}
        appointment={dialog.appointment}
        procedures={procedures}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        onSaved={() => void fetchAppointments()}
      />
    </div>
  )
}
