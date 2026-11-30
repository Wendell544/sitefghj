import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarX,
  Check,
  Clock,
  Info,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Stethoscope,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { WhatsAppIcon } from '@/components/brand/icons'
import { PageHero } from '@/components/layout/PageHero'
import { GoldItalic } from '@/components/layout/SectionHeading'
import { BookingCalendar, monthBounds } from '@/components/booking/BookingCalendar'
import { Stepper } from '@/components/booking/Stepper'
import { BookingSuccess, type BookingSummary } from '@/components/booking/BookingSuccess'
import { findTreatment } from '@/data/treatments'
import { normalizeText, procedureMeta } from '@/data/procedure-meta'
import { useSeo } from '@/hooks/useSeo'
import { api, isDemoMode } from '@/lib/api'
import { addDays, formatDateLong, formatDateMedium, parseISODate } from '@/lib/dates'
import { toApiError } from '@/lib/errors'
import { formatPhone, isValidPhone, publicProcedureName } from '@/lib/format'
import { bookingRange, formatSlot, freeSlots, isClosedDay } from '@/lib/schedule'
import type { Procedure } from '@/lib/types'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { haptic } from '@/lib/motion'

const STEPS = ['Tratamento', 'Data', 'Horário', 'Seus dados', 'Confirmação']
const NOTES_MAX = 500

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
}

export default function Booking() {
  useSeo('/agendamento')
  const [searchParams] = useSearchParams()
  const preselectSlug = searchParams.get('tratamento')
  const range = useMemo(() => bookingRange(), [])
  const today = range.min
  /** Primeiro dia com atendimento (hoje, se ainda houver horários; senão o próximo dia aberto) */
  const firstOpenDay = useMemo(() => {
    for (let d = range.min; d <= range.max; d = addDays(d, 1)) {
      if (!isClosedDay(d) && (d !== range.min || freeSlots(d, []).length > 0)) return d
    }
    return range.min
  }, [range])

  // Procedimentos
  const [procedures, setProcedures] = useState<Procedure[] | null>(null)
  const [proceduresError, setProceduresError] = useState<string | null>(null)

  // Assistente
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [procedureId, setProcedureId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [detailsTouched, setDetailsTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [summary, setSummary] = useState<BookingSummary | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Calendário (dias lotados/bloqueados)
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set())
  const [calendarLoading, setCalendarLoading] = useState(false)
  const loadedMonths = useRef(new Set<string>())

  // Horários
  const [busy, setBusy] = useState<string[] | null>(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState<string | null>(null)
  const latestSlotsRequest = useRef<string | null>(null)

  const cardRef = useRef<HTMLDivElement>(null)
  const procedure = procedures?.find((p) => p.id === procedureId) ?? null

  async function loadUnavailable(y: number, m: number, force = false) {
    const key = `${y}-${m}`
    if (!force && loadedMonths.current.has(key)) return
    const { from, to } = monthBounds(y, m)
    const start = from < range.min ? range.min : from
    const end = to > range.max ? range.max : to
    if (start > end) return
    setCalendarLoading(true)
    try {
      const days = await api.getUnavailableDays(start, end)
      loadedMonths.current.add(key)
      setUnavailable((prev) => new Set([...prev, ...days]))
    } catch {
      /* sem a lista, o calendário segue funcionando; os horários são conferidos no passo seguinte */
    } finally {
      setCalendarLoading(false)
    }
  }

  async function loadSlots(day: string) {
    latestSlotsRequest.current = day
    setSlotsLoading(true)
    setSlotsError(null)
    setBusy(null)
    try {
      const result = await api.getBusySlots(day)
      if (latestSlotsRequest.current === day) setBusy(result)
    } catch (error) {
      if (latestSlotsRequest.current === day) setSlotsError(toApiError(error).message)
    } finally {
      if (latestSlotsRequest.current === day) setSlotsLoading(false)
    }
  }

  function retryProcedures() {
    setProceduresError(null)
    api
      .listActiveProcedures()
      .then(setProcedures)
      .catch((error) => setProceduresError(toApiError(error).message))
  }

  // Pré-seleciona o tratamento vindo de /agendamento?tratamento=slug
  const applyPreselection = useEffectEvent((list: Procedure[]) => {
    const treatment = findTreatment(preselectSlug)
    if (!treatment) return
    const match = list.find((p) => normalizeText(p.name).includes(normalizeText(treatment.procedureMatch)))
    if (!match) return
    setProcedureId(match.id)
    setStep(1)
    const { y, m } = parseISODate(firstOpenDay)
    void loadUnavailable(y, m)
  })

  // Carrega os procedimentos ao abrir a página
  useEffect(() => {
    let active = true
    api
      .listActiveProcedures()
      .then((list) => {
        if (!active) return
        setProcedures(list)
        applyPreselection(list)
      })
      .catch((error) => active && setProceduresError(toApiError(error).message))
    return () => {
      active = false
    }
  }, [])

  function goTo(target: number) {
    setDirection(target > step ? 1 : -1)
    setStep(target)
    const top = cardRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (target === 1) {
      const base = parseISODate(date ?? firstOpenDay)
      void loadUnavailable(base.y, base.m)
    }
    if (target === 2 && date) void loadSlots(date)
  }

  function selectProcedure(id: string) {
    haptic(8)
    setProcedureId(id)
    window.setTimeout(() => goTo(1), 180)
  }

  function selectDate(day: string) {
    haptic(8)
    setDate(day)
    setTime(null)
    setNotice(null)
    setDirection(1)
    setStep(2)
    void loadSlots(day)
  }

  function selectTime(slot: string) {
    haptic(10)
    setTime(slot)
    setNotice(null)
    window.setTimeout(() => goTo(3), 180)
  }

  const nameError = name.trim().length < 3 ? 'Informe seu nome completo.' : null
  const phoneError = !isValidPhone(phone) ? 'Informe um WhatsApp/telefone válido com DDD.' : null
  const notesError = notes.length > NOTES_MAX ? `Máximo de ${NOTES_MAX} caracteres.` : null
  const detailsValid = !nameError && !phoneError && !notesError

  const canContinue = [Boolean(procedureId), Boolean(date), Boolean(time), detailsValid, true][step]

  function next() {
    if (step === 3 && !detailsValid) {
      setDetailsTouched(true)
      return
    }
    if (step < 4 && canContinue) goTo(step + 1)
  }

  async function submit() {
    if (!procedure || !date || !time || !detailsValid) return
    setSubmitting(true)
    try {
      await api.createAppointment({
        patient_name: name,
        phone,
        procedure_id: procedure.id,
        date,
        time,
        notes: notes.trim() || undefined,
      })
      setSummary({ procedureName: procedure.name, durationMin: procedure.duration_min, date, time, name, phone, notes })
      setUnavailable(new Set())
      loadedMonths.current.clear()
      haptic([12, 40, 18])
      toast.success('Agendamento solicitado com sucesso!')
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (error) {
      const err = toApiError(error)
      if (err.code === 'slot_taken' || err.code === 'slot_unavailable') {
        setTime(null)
        setNotice(err.message)
        setDirection(-1)
        setStep(2)
        void loadSlots(date)
      } else {
        toast.error(err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setSummary(null)
    setStep(0)
    setDirection(-1)
    setProcedureId(null)
    setDate(null)
    setTime(null)
    setNotes('')
    setDetailsTouched(false)
  }

  const available = date && busy ? freeSlots(date, busy) : []
  const morning = available.filter((s) => s < '12:00')
  const afternoon = available.filter((s) => s >= '12:00')
  const todayHasSlots = freeSlots(today, []).length > 0

  return (
    <>
      <PageHero
        compact
        eyebrow="Agendamento online"
        title={
          <>
            Agende sua <GoldItalic>avaliação</GoldItalic>
          </>
        }
        description="Escolha o tratamento, a data e o horário disponível. Em menos de um minuto o seu horário fica reservado."
      />

      <section className="relative pb-32 pt-2 sm:pb-28">
        <div className="container-lux grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div
            ref={cardRef}
            className="border-gold-gradient relative scroll-mt-28 overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-navy-700/50 to-navy-900/80 p-5 sm:p-9"
          >
            {summary ? (
              <BookingSuccess summary={summary} demo={isDemoMode} onReset={reset} />
            ) : (
              <>
                <Stepper steps={STEPS} current={step} onStepClick={goTo} />
                {isDemoMode && (
                  <p className="mt-5 flex items-center gap-2 rounded-xl border border-warning/25 bg-warning/[0.07] px-3 py-2 text-xs text-warning/90">
                    <Info className="size-3.5 shrink-0" />
                    Modo demonstração — configure o Supabase para salvar os agendamentos no banco de dados.
                  </p>
                )}

                <div className="relative mt-8 min-h-[360px]">
                  <AnimatePresence mode="wait" custom={direction} initial={false}>
                    <motion.div
                      key={step}
                      custom={direction}
                      variants={slide}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {step === 0 && (
                        <StepShell title="Qual tratamento você procura?" subtitle="Na dúvida, escolha Avaliação — é por onde todo sorriso começa.">
                          {proceduresError ? (
                            <ErrorBox message={proceduresError} onRetry={retryProcedures} />
                          ) : !procedures ? (
                            <div className="grid gap-3 sm:grid-cols-2">
                              {Array.from({ length: 6 }, (_, i) => (
                                <Skeleton key={i} className="h-[84px]" />
                              ))}
                            </div>
                          ) : (
                            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Tratamentos">
                              {procedures.map((p) => {
                                const meta = procedureMeta(p.name)
                                const Icon = meta.icon
                                const selected = p.id === procedureId
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => selectProcedure(p.id)}
                                    className={cn(
                                      'group flex items-center gap-4 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow,translate,scale] duration-500 ease-lux hover:-translate-y-0.5 active:scale-[0.98]',
                                      selected
                                        ? 'border-gold bg-gold/[0.12] shadow-[0_0_0_1px_rgb(201_168_106/0.6),0_18px_40px_-24px_rgb(201_168_106/0.8)]'
                                        : 'border-gold/15 bg-white/[0.02] hover:border-gold/50 hover:bg-white/[0.04]',
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        'grid size-12 shrink-0 place-items-center rounded-xl transition-colors',
                                        selected ? 'bg-gold-gradient text-navy' : 'border border-gold/30 text-gold-light',
                                      )}
                                    >
                                      <Icon className="size-5" strokeWidth={1.7} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block font-display text-[1.35rem] font-semibold leading-tight text-pearl">
                                        {publicProcedureName(p.name)}
                                      </span>
                                      <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{meta.hint}</span>
                                    </span>
                                    <span
                                      className={cn(
                                        'grid size-6 shrink-0 place-items-center rounded-full border transition',
                                        selected ? 'border-gold bg-gold text-navy' : 'border-pearl/20',
                                      )}
                                    >
                                      {selected && <Check className="size-3.5" strokeWidth={3} />}
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </StepShell>
                      )}

                      {step === 1 && (
                        <StepShell title="Escolha a melhor data" subtitle="Atendemos de segunda a sexta e aos sábados pela manhã.">
                          <div className="mx-auto max-w-md">
                            <BookingCalendar
                              value={date}
                              onChange={selectDate}
                              min={range.min}
                              max={range.max}
                              today={today}
                              initialView={firstOpenDay}
                              loading={calendarLoading}
                              onMonthChange={(y, m) => void loadUnavailable(y, m)}
                              isDisabled={(d) => isClosedDay(d) || unavailable.has(d) || (d === today && !todayHasSlots)}
                            />
                            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-2">
                                <span className="size-3 rounded-full bg-gold-gradient" /> Selecionado
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <span className="text-pearl/25 line-through">12</span> Indisponível
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <span className="size-1.5 rounded-full bg-gold" /> Hoje
                              </span>
                            </div>
                          </div>
                        </StepShell>
                      )}

                      {step === 2 && date && (
                        <StepShell
                          title="Escolha o horário"
                          subtitle={formatDateLong(date)}
                          action={
                            <Button variant="ghost" size="sm" onClick={() => goTo(1)} className="text-gold-light">
                              <CalendarDays />
                              Trocar data
                            </Button>
                          }
                        >
                          {notice && (
                            <p className="mb-5 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                              <Info className="mt-0.5 size-4 shrink-0" />
                              {notice}
                            </p>
                          )}
                          {slotsError ? (
                            <ErrorBox message={slotsError} onRetry={() => void loadSlots(date)} />
                          ) : slotsLoading || !busy ? (
                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                              {Array.from({ length: 9 }, (_, i) => (
                                <Skeleton key={i} className="h-14 rounded-full" />
                              ))}
                            </div>
                          ) : available.length === 0 ? (
                            <div className="flex flex-col items-center gap-4 rounded-2xl border border-gold/15 bg-white/[0.02] px-6 py-10 text-center">
                              <CalendarX className="size-10 text-gold/70" strokeWidth={1.4} />
                              <p className="font-display text-2xl text-pearl">Sem horários livres nesta data</p>
                              <p className="max-w-sm text-sm text-muted-foreground">
                                Escolha outro dia ou fale com a gente pelo WhatsApp — podemos verificar um encaixe.
                              </p>
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <Button size="sm" onClick={() => goTo(1)}>
                                  <CalendarDays />
                                  Escolher outra data
                                </Button>
                                <Button asChild size="sm" variant="outline">
                                  <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                                    <WhatsAppIcon className="size-4" />
                                    WhatsApp
                                  </a>
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="grid gap-7">
                              {[
                                { label: 'Manhã', slots: morning },
                                { label: 'Tarde', slots: afternoon },
                              ]
                                .filter((g) => g.slots.length)
                                .map((group) => (
                                  <div key={group.label}>
                                    <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-gold/90">
                                      <Clock className="size-3.5" />
                                      {group.label}
                                    </p>
                                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5" role="radiogroup" aria-label={`Horários — ${group.label}`}>
                                      {group.slots.map((slot, i) => {
                                        const selected = slot === time
                                        return (
                                          <motion.button
                                            key={slot}
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            onClick={() => selectTime(slot)}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.04 }}
                                            className={cn(
                                              'h-14 rounded-full border text-base font-bold tracking-wide transition-[border-color,background-color,color,box-shadow,scale] duration-500 ease-lux active:scale-[0.94]',
                                              selected
                                                ? 'border-transparent bg-gold-gradient text-navy shadow-[0_10px_26px_-10px_rgb(201_168_106/0.9)]'
                                                : 'border-gold/25 bg-white/[0.02] text-pearl hover:border-gold hover:bg-gold/10 hover:text-gold-light',
                                            )}
                                          >
                                            {formatSlot(slot)}
                                          </motion.button>
                                        )
                                      })}
                                    </div>
                                  </div>
                                ))}
                              <p className="text-xs text-muted-foreground">
                                Mostramos apenas os horários livres. Duração estimada:{' '}
                                {procedure ? `${procedure.duration_min} min` : '—'}.
                              </p>
                            </div>
                          )}
                        </StepShell>
                      )}

                      {step === 3 && (
                        <StepShell title="Seus dados" subtitle="Usamos seus dados apenas para confirmar e organizar o seu atendimento.">
                          <form
                            className="grid gap-5"
                            onSubmit={(e) => {
                              e.preventDefault()
                              next()
                            }}
                            noValidate
                          >
                            <Field id="booking-name" label="Nome completo" error={detailsTouched ? nameError : null}>
                              <Input
                                id="booking-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onBlur={() => name && setDetailsTouched(true)}
                                placeholder="Nome e sobrenome"
                                autoComplete="name"
                                maxLength={120}
                                aria-invalid={detailsTouched && Boolean(nameError)}
                              />
                            </Field>
                            <Field id="booking-phone" label="WhatsApp / telefone" error={detailsTouched ? phoneError : null}>
                              <Input
                                id="booking-phone"
                                value={phone}
                                onChange={(e) => setPhone(formatPhone(e.target.value))}
                                placeholder="(83) 9 0000-0000"
                                inputMode="tel"
                                autoComplete="tel-national"
                                aria-invalid={detailsTouched && Boolean(phoneError)}
                              />
                            </Field>
                            <Field
                              id="booking-notes"
                              label="Observação (opcional)"
                              error={notesError}
                              hint={`${notes.length}/${NOTES_MAX}`}
                            >
                              <Textarea
                                id="booking-notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Conte o que gostaria de melhorar no seu sorriso, alergias ou outra informação importante."
                                rows={4}
                                maxLength={NOTES_MAX + 50}
                              />
                            </Field>
                            <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
                          </form>
                        </StepShell>
                      )}

                      {step === 4 && procedure && date && time && (
                        <StepShell title="Confira e confirme" subtitle="Revise as informações antes de confirmar o agendamento.">
                          <dl className="divide-y divide-gold/10 rounded-2xl border border-gold/20 bg-white/[0.03] px-5">
                            <ReviewRow icon={Stethoscope} label="Tratamento" value={publicProcedureName(procedure.name)} onEdit={() => goTo(0)} />
                            <ReviewRow icon={CalendarDays} label="Data" value={formatDateLong(date)} onEdit={() => goTo(1)} />
                            <ReviewRow icon={Clock} label="Horário" value={formatSlot(time)} onEdit={() => goTo(2)} />
                            <ReviewRow
                              icon={User}
                              label="Paciente"
                              value={
                                <>
                                  {name.trim()}
                                  <span className="block text-sm font-normal text-muted-foreground">{phone}</span>
                                </>
                              }
                              onEdit={() => goTo(3)}
                            />
                            {notes.trim() && (
                              <div className="py-4 text-sm leading-relaxed text-pearl/80">
                                <span className="mb-1 block text-xs font-bold uppercase tracking-[0.18em] text-gold/90">Observação</span>
                                {notes.trim()}
                              </div>
                            )}
                          </dl>
                          <Button size="lg" className="mt-7 w-full" onClick={submit} disabled={submitting}>
                            {submitting ? <LoaderCircle className="animate-spin" /> : <Check />}
                            {submitting ? 'Confirmando…' : 'Confirmar agendamento'}
                          </Button>
                          <p className="mt-3 text-center text-xs text-muted-foreground">
                            O horário fica reservado e nossa equipe confirma com você pelo WhatsApp.
                          </p>
                        </StepShell>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Navegação (desktop) */}
                {step > 0 && step < 4 && (
                  <div className="mt-8 hidden items-center justify-between border-t border-gold/10 pt-6 sm:flex">
                    <Button variant="ghost" onClick={() => goTo(step - 1)}>
                      <ArrowLeft />
                      Voltar
                    </Button>
                    {step === 3 && (
                      <Button onClick={next}>
                        Revisar agendamento
                        <ArrowRight />
                      </Button>
                    )}
                  </div>
                )}
                {step === 4 && (
                  <div className="mt-6 hidden sm:block">
                    <Button variant="ghost" onClick={() => goTo(3)}>
                      <ArrowLeft />
                      Voltar
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Resumo lateral */}
          {!summary && (
            <aside className="sticky top-28 hidden lg:block">
              <div className="border-gold-gradient rounded-[1.75rem] bg-navy-800/60 p-7">
                <p className="eyebrow">Seu agendamento</p>
                <ul className="mt-6 grid gap-5">
                  <SummaryItem icon={Stethoscope} label="Tratamento" value={procedure ? publicProcedureName(procedure.name) : null} />
                  <SummaryItem icon={CalendarDays} label="Data" value={date ? formatDateMedium(date) : null} />
                  <SummaryItem icon={Clock} label="Horário" value={time ? formatSlot(time) : null} />
                  <SummaryItem icon={User} label="Paciente" value={name.trim().length >= 3 ? name.trim() : null} />
                </ul>
              </div>
              <div className="mt-4 rounded-[1.5rem] border border-gold/15 bg-white/[0.02] p-6">
                <p className="font-display text-xl text-pearl">Prefere falar com a gente?</p>
                <p className="mt-1 text-sm text-muted-foreground">Nossa equipe agenda pelo WhatsApp também.</p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4 text-gold" />
                    Chamar no WhatsApp
                  </a>
                </Button>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* Barra de ações fixa (celular) */}
      {!summary && step > 0 && (
        <div className="glass fixed inset-x-0 bottom-0 z-30 border-t border-gold/15 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:hidden">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={() => goTo(step - 1)} aria-label="Voltar">
              <ArrowLeft />
            </Button>
            {step === 3 ? (
              <Button className="flex-1" onClick={next}>
                Revisar agendamento
                <ArrowRight />
              </Button>
            ) : step === 4 ? (
              <Button className="flex-1" onClick={submit} disabled={submitting}>
                {submitting ? <LoaderCircle className="animate-spin" /> : <Check />}
                {submitting ? 'Confirmando…' : 'Confirmar agendamento'}
              </Button>
            ) : (
              <p className="flex-1 truncate text-sm text-muted-foreground">
                {step === 1 ? 'Toque em uma data disponível' : 'Toque em um horário livre'}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}

function StepShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold leading-tight text-pearl sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-1.5 text-[15px] text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string | null
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-destructive"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function ReviewRow({
  icon: Icon,
  label,
  value,
  onEdit,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: React.ReactNode
  onEdit: () => void
}) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-gold/25 text-gold">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold/90">{label}</dt>
        <dd className="mt-0.5 text-[15px] font-semibold text-pearl">{value}</dd>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Alterar ${label.toLowerCase()}`}
        className="grid size-9 place-items-center rounded-full text-pearl/50 transition hover:bg-gold/10 hover:text-gold-light"
      >
        <Pencil className="size-4" />
      </button>
    </div>
  )
}

function SummaryItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null
}) {
  return (
    <li className="flex items-center gap-4">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl border transition-colors duration-500',
          value ? 'border-transparent bg-gold-gradient text-navy' : 'border-gold/20 text-gold/50',
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
        <span className={cn('block truncate font-display text-lg', value ? 'text-pearl' : 'text-pearl/30')}>{value ?? 'A definir'}</span>
      </span>
    </li>
  )
}

function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-6 py-8 text-center">
      <p className="text-sm text-pearl/90">{message}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RefreshCw />
          Tentar novamente
        </Button>
        <Button asChild size="sm" variant="whatsapp">
          <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" />
            Agendar pelo WhatsApp
          </a>
        </Button>
      </div>
    </div>
  )
}

