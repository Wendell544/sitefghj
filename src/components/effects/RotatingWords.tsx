import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Palavra que troca sozinha com animação vertical (sem "pular" o layout:
 * todas as palavras ocupam a mesma célula de grid, a mais longa reserva o espaço).
 */
export function RotatingWords({
  words,
  interval = 2600,
  active = true,
  className,
  wordClassName,
}: {
  words: string[]
  interval?: number
  active?: boolean
  className?: string
  wordClassName?: string
}) {
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce || !active || words.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), interval)
    return () => window.clearInterval(id)
  }, [reduce, active, interval, words.length])

  return (
    <span className={cn('relative inline-grid overflow-hidden pb-[0.08em] align-bottom', className)}>
      {words.map((w) => (
        <span key={w} aria-hidden className={cn('invisible col-start-1 row-start-1', wordClassName)}>
          {w}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[index]}
          aria-hidden
          className={cn('col-start-1 row-start-1', wordClassName)}
          initial={{ y: '105%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-105%', opacity: 0 }}
          transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only">{words[0]}</span>
    </span>
  )
}
