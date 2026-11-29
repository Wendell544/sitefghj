import { CLINIC } from '@/lib/clinic'
import { clinicNow, timeToMinutes, weekday } from '@/lib/dates'

/** Informa se a clínica está aberta agora (fuso de Catolé do Rocha). */
export function getOpenStatus() {
  const now = clinicNow()
  const dow = weekday(now.date)
  const today = CLINIC.hours.find((h) => (h.days as readonly number[]).includes(dow))
  if (today?.open && today.close) {
    const open = timeToMinutes(today.open)
    const close = timeToMinutes(today.close)
    if (now.minutes >= open && now.minutes < close) {
      return { open: true, label: `Aberto agora · até ${today.close.slice(0, 2)}h` }
    }
    if (now.minutes < open) return { open: false, label: `Fechado · abre hoje às ${today.open.slice(0, 2)}h` }
  }
  return { open: false, label: 'Fechado agora' }
}
