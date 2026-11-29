import { addDays, clinicNow, timeToMinutes, weekday } from '@/lib/dates'

/**
 * Regras de agenda (espelhadas na função SQL `clinic_slots`):
 *  - Segunda a sexta: 08h às 18h, sem 12h (horário de almoço) → último horário 17h
 *  - Sábado: 08h às 12h → último horário 11h
 *  - Domingo: fechado
 */
export const WEEKDAY_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'] as const
export const SATURDAY_SLOTS = ['08:00', '09:00', '10:00', '11:00'] as const

/** Quantos dias à frente o paciente pode agendar pelo site. */
export const BOOKING_WINDOW_DAYS = 90

export function slotsForDate(iso: string): string[] {
  const dow = weekday(iso)
  if (dow === 0) return []
  if (dow === 6) return [...SATURDAY_SLOTS]
  return [...WEEKDAY_SLOTS]
}

export const isClosedDay = (iso: string) => weekday(iso) === 0

export function bookingRange() {
  const today = clinicNow().date
  return { min: today, max: addDays(today, BOOKING_WINDOW_DAYS) }
}

/** Horários livres de um dia, removendo ocupados/bloqueados e horários que já passaram. */
export function freeSlots(iso: string, busy: Iterable<string>) {
  const busySet = new Set(busy)
  const now = clinicNow()
  return slotsForDate(iso).filter((slot) => {
    if (busySet.has(slot)) return false
    if (iso === now.date && timeToMinutes(slot) <= now.minutes) return false
    if (iso < now.date) return false
    return true
  })
}

/** "08:00" → "08h" | "13:30" → "13h30" */
export const formatSlot = (time: string) => {
  const [h, m] = time.split(':')
  return m === '00' ? `${h}h` : `${h}h${m}`
}
