import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { CalendarPlus, Info, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/brand/icons'
import { GoldDust } from '@/components/effects/FloatingElements'
import { SparkleBurst } from '@/components/effects/SparkleBurst'
import { CLINIC } from '@/lib/clinic'
import { formatDateLong } from '@/lib/dates'
import { formatPhone, publicProcedureName } from '@/lib/format'
import { downloadIcs } from '@/lib/ics'
import { formatSlot } from '@/lib/schedule'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

export type BookingSummary = {
  procedureName: string
  durationMin: number
  date: string
  time: string
  name: string
  phone: string
  notes: string
}

export function buildWhatsAppSummary(s: BookingSummary) {
  return [
    `Olá, ${CLINIC.name}! Acabei de solicitar um agendamento pelo site:`,
    '',
    `🦷 Tratamento: ${publicProcedureName(s.procedureName)}`,
    `📅 Data: ${formatDateLong(s.date)}`,
    `⏰ Horário: ${formatSlot(s.time)}`,
    `👤 Nome: ${s.name.trim()}`,
    `📱 Telefone: ${formatPhone(s.phone)}`,
    s.notes.trim() ? `📝 Observação: ${s.notes.trim()}` : null,
    '',
    'Aguardo a confirmação. Obrigado(a)!',
  ]
    .filter((line) => line !== null)
    .join('\n')
}

export function BookingSuccess({ summary, demo, onReset }: { summary: BookingSummary; demo: boolean; onReset: () => void }) {
  const rows = [
    ['Tratamento', publicProcedureName(summary.procedureName)],
    ['Data', formatDateLong(summary.date)],
    ['Horário', formatSlot(summary.time)],
    ['Paciente', summary.name.trim()],
    ['Telefone', formatPhone(summary.phone)],
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col items-center overflow-hidden text-center"
      role="status"
      aria-live="polite"
    >
      <GoldDust count={16} className="opacity-70" />
      <div className="relative grid size-24 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-gold/20"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.35, 1], opacity: [0, 0.6, 0.35] }}
          transition={{ duration: 1.1 }}
        />
        <SparkleBurst burstKey={1} count={22} radius={150} />
        <svg viewBox="0 0 52 52" className="relative size-20">
          <defs>
            <linearGradient id="check-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F1E2BB" />
              <stop offset="0.5" stopColor="#C9A86A" />
              <stop offset="1" stopColor="#E6D1A1" />
            </linearGradient>
          </defs>
          <motion.circle
            cx="26"
            cy="26"
            r="24"
            fill="none"
            stroke="url(#check-gold)"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />
          <motion.path
            d="M15 27 l7 7 l15 -16"
            fill="none"
            stroke="url(#check-gold)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.7, ease: 'easeOut' }}
          />
        </svg>
      </div>

      <h2 className="relative mt-6 font-display text-4xl font-semibold text-pearl sm:text-5xl">
        Agendamento <span className="text-gold-gradient italic">solicitado!</span>
      </h2>
      <p className="relative mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
        Seu horário foi reservado e aguarda a confirmação da nossa equipe. Para agilizar, envie o resumo pelo WhatsApp.
      </p>

      <dl className="relative mt-8 w-full max-w-md divide-y divide-gold/10 rounded-2xl border border-gold/20 bg-white/[0.03] px-5 text-left">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-3.5">
            <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold/90">{label}</dt>
            <dd className="text-right text-[15px] font-semibold text-pearl">{value}</dd>
          </div>
        ))}
      </dl>

      {demo && (
        <p className="relative mt-5 flex max-w-md items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-left text-xs leading-relaxed text-warning">
          <Info className="mt-0.5 size-4 shrink-0" />
          Modo demonstração: este agendamento ficou salvo apenas neste navegador. Envie o resumo pelo WhatsApp para
          garantir o seu horário.
        </p>
      )}

      <div className="relative mt-8 flex w-full max-w-md flex-col gap-3">
        <Button asChild size="lg" variant="whatsapp">
          <a href={clinicWhatsAppUrl(buildWhatsAppSummary(summary))} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" />
            Enviar resumo no WhatsApp
          </a>
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={() =>
              downloadIcs({
                title: publicProcedureName(summary.procedureName),
                date: summary.date,
                time: summary.time,
                durationMin: summary.durationMin,
              })
            }
          >
            <CalendarPlus />
            Adicionar à agenda
          </Button>
          <Button variant="ghost" onClick={onReset}>
            <RotateCcw />
            Novo agendamento
          </Button>
        </div>
        <Link to="/" className="mt-2 text-sm font-semibold text-gold-light hover:underline">
          Voltar para o início
        </Link>
      </div>
    </motion.div>
  )
}
