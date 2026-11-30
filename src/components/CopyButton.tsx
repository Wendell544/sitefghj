import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { copyText } from '@/lib/clipboard'
import { haptic } from '@/lib/motion'

/** Botão "Copiar" com troca animada do ícone, vibração curta e toast de confirmação. */
export function CopyButton({
  text,
  label = 'Copiar',
  successMessage = 'Copiado!',
  className,
  variant = 'outline',
  size = 'sm',
}: {
  text: string
  label?: string
  successMessage?: string
  className?: string
  variant?: 'outline' | 'ghost' | 'default'
  size?: 'sm' | 'default' | 'lg'
}) {
  const [copied, setCopied] = useState(false)

  async function onClick() {
    const ok = await copyText(text)
    if (!ok) {
      toast.error('Não foi possível copiar automaticamente', { description: text })
      return
    }
    setCopied(true)
    haptic(10)
    toast.success(successMessage, { description: text })
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button type="button" variant={variant} size={size} onClick={onClick} className={className} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? 'ok' : 'copy'}
          initial={{ scale: 0.4, rotate: -40, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
          className="inline-flex"
        >
          {copied ? <Check className="text-success" /> : <Copy />}
        </motion.span>
      </AnimatePresence>
      {copied ? 'Copiado!' : label}
    </Button>
  )
}
