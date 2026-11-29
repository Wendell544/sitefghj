import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

/** Botão flutuante de WhatsApp com pulso dourado. */
export function WhatsAppFloat({ raised = false }: { raised?: boolean }) {
  const [bubble, setBubble] = useState(false)

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = sessionStorage.getItem('dc-wa-bubble') === '1'
    } catch {
      /* armazenamento indisponível */
    }
    if (dismissed) return
    const show = window.setTimeout(() => setBubble(true), 6000)
    const hide = window.setTimeout(() => setBubble(false), 16000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  function dismiss() {
    setBubble(false)
    try {
      sessionStorage.setItem('dc-wa-bubble', '1')
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className={cn(
        'fixed right-4 z-40 flex items-end gap-3 transition-[bottom] duration-500 sm:right-6',
        raised ? 'bottom-[calc(6.5rem+env(safe-area-inset-bottom))]' : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:bottom-6',
      )}
    >
      <AnimatePresence>
        {bubble && (
          <motion.div
            initial={{ opacity: 0, x: 16, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="glass border-gold-gradient relative mb-2 hidden max-w-[220px] rounded-2xl rounded-br-sm px-4 py-3 text-sm text-pearl shadow-2xl sm:block"
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Fechar aviso"
              className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border border-gold/30 bg-navy-900 text-pearl/70 hover:text-gold"
            >
              <X className="size-3" />
            </button>
            <p className="font-semibold text-gold-light">Olá! 👋</p>
            <p className="mt-0.5 leading-snug text-pearl/80">Tire suas dúvidas e agende pelo WhatsApp.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={clinicWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Conversar no WhatsApp"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="relative grid size-[60px] place-items-center rounded-full"
      >
        <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-gold/70" />
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-gold/50 [animation-delay:1.2s]"
        />
        <span className="relative grid size-full place-items-center rounded-full bg-gold-gradient text-navy shadow-[0_14px_34px_-8px_rgb(201_168_106/0.8)]">
          <WhatsAppIcon className="size-7" />
        </span>
        <span aria-hidden className="absolute right-0.5 top-0.5 size-3.5 rounded-full border-2 border-navy bg-[#25d366]" />
      </motion.a>
    </div>
  )
}
