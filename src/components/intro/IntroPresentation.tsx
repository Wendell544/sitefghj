import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { TOOTH_PATH } from '@/components/brand/ToothMark'
import { GoldDust } from '@/components/effects/FloatingElements'
import { EASE_IN_QUICK, EASE_OUT_EXPO, haptic } from '@/lib/motion'

/**
 * Apresentação de abertura (estilo keynote):
 *  1. o dente dourado se desenha sozinho   (0s → 1,2s)
 *  2. a marca "Dental Clin" sobe da máscara (0,9s)
 *  3. três frases curtas em crossfade        (1,6s → 4,1s)
 *  4. a "cortina" abre em duas metades e revela o site (4,1s)
 * Pode ser pulada a qualquer momento (botão, toque/clique, Esc/Enter/Espaço).
 * Só usa transform e opacity (60fps também no celular).
 */
const WORDS = ['Planejamento sob medida.', 'Técnica e sensibilidade artística.', 'Seu novo sorriso começa aqui.']

/** Linha do tempo (ms): traço do logo → marca → uma frase a cada WORD_MS → cortina abre */
const BRAND_AT = 900
const WORDS_AT = 1500
const WORD_MS = 950 // cada frase fica totalmente legível por ~0,6–0,8s, já contando a pausa do fade-through
const TOTAL_MS = WORDS_AT + WORDS.length * WORD_MS // 4350

type Phase = 'draw' | 'brand' | 'words' | 'exit'

export function IntroPresentation({ onOpen, onFinish }: { onOpen: () => void; onFinish: () => void }) {
  const [phase, setPhase] = useState<Phase>('draw')
  const [word, setWord] = useState(0)
  const exiting = useRef(false)
  const skipRef = useRef<HTMLButtonElement>(null)
  const uid = useId().replace(/:/g, '')

  const exit = useCallback(() => {
    if (exiting.current) return
    exiting.current = true
    setPhase('exit')
    onOpen()
  }, [onOpen])

  const skip = useCallback(() => {
    haptic(8)
    exit()
  }, [exit])

  // Linha do tempo
  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase((p) => (p === 'exit' ? p : 'brand')), BRAND_AT),
      window.setTimeout(() => setPhase((p) => (p === 'exit' ? p : 'words')), WORDS_AT),
      ...WORDS.slice(1).map((_, i) => window.setTimeout(() => setWord(i + 1), WORDS_AT + (i + 1) * WORD_MS)),
      window.setTimeout(exit, TOTAL_MS),
    ]
    skipRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (['Escape', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        skip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('keydown', onKey)
    }
  }, [exit, skip])

  const opened = phase === 'exit'
  const showBrand = phase !== 'draw'
  const curtain = { duration: 1.05, ease: EASE_OUT_EXPO, delay: 0.25 }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Apresentação Dental Clin"
      className="fixed inset-0 z-[95] cursor-pointer select-none overflow-hidden"
      onClick={skip}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      {/* Cortinas (metades de cima e de baixo) */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1/2 bg-navy-950"
        animate={{ y: opened ? '-100%' : 0 }}
        transition={curtain}
        onAnimationComplete={() => opened && onFinish()}
      />
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-navy-950"
        animate={{ y: opened ? '100%' : 0 }}
        transition={curtain}
      />
      {/* Fio dourado que acende no centro antes de a cortina abrir */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-1/2 h-px origin-center bg-gold-gradient shadow-[0_0_18px_rgb(230_209_161/0.9)]"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={opened ? { scaleX: 1, opacity: [0, 1, 0] } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
      />

      {/* Conteúdo */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        animate={opened ? { opacity: 0, scale: 1.06, y: -12 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
      >
        <div aria-hidden className="absolute left-1/2 top-1/2 size-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[90px]" />
        <GoldDust count={22} className="opacity-80" />

        <svg viewBox="0 0 64 72" className="relative h-24 w-[86px] drop-shadow-[0_0_28px_rgb(201_168_106/0.55)] sm:h-28 sm:w-[100px]" aria-hidden>
          <defs>
            <linearGradient id={`intro-gold-${uid}`} x1="8" y1="4" x2="58" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F4E6C2" />
              <stop offset="0.4" stopColor="#D8BC82" />
              <stop offset="0.7" stopColor="#B8955A" />
              <stop offset="1" stopColor="#E9D3A0" />
            </linearGradient>
            <radialGradient id={`intro-pearl-${uid}`} cx="0.36" cy="0.28" r="0.85">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.5" stopColor="#F5F1E8" />
              <stop offset="1" stopColor="#BDB4A0" />
            </radialGradient>
          </defs>
          <motion.path
            d={TOOTH_PATH}
            fill={`url(#intro-pearl-${uid})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: showBrand ? 1 : 0 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          />
          <motion.path
            d={TOOTH_PATH}
            fill="none"
            stroke={`url(#intro-gold-${uid})`}
            strokeWidth={1.7}
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ pathLength: { duration: 1.25, ease: EASE_OUT_EXPO }, opacity: { duration: 0.2 } }}
          />
        </svg>

        <div className="relative mt-7 overflow-hidden pb-1">
          <motion.p
            className="font-display text-[3.4rem] font-semibold leading-none text-pearl sm:text-7xl"
            initial={{ y: '115%' }}
            animate={{ y: showBrand ? 0 : '115%' }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO }}
          >
            Dental<span className="text-gold-gradient pl-1 italic">Clin</span>
          </motion.p>
        </div>
        <motion.p
          className="relative mt-3 whitespace-nowrap text-[9.5px] font-bold uppercase tracking-[0.22em] text-gold min-[400px]:text-[10.5px] min-[400px]:tracking-[0.3em] sm:text-xs sm:tracking-[0.38em]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: showBrand ? 1 : 0, y: showBrand ? 0 : 10 }}
          transition={{ duration: 0.8, delay: 0.25, ease: EASE_OUT_EXPO }}
        >
          Clínica Odontológica · Catolé do Rocha
        </motion.p>
        <motion.span
          aria-hidden
          className="relative mt-6 block h-px w-40 origin-center bg-gold-gradient"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: showBrand ? 1 : 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease: EASE_OUT_EXPO }}
        />

        <div className="relative mt-7 h-10 w-full max-w-md" aria-live="polite">
          {/*
            Fade-through: a frase que sai some rápido (0,2s, curva de saída) e a nova só
            entra quando ela termina — o texto nunca se sobrepõe no mesmo lugar.
          */}
          <AnimatePresence initial={false}>
            {phase === 'words' && (
              <motion.p
                key={word}
                className="absolute inset-x-0 font-display text-[1.6rem] italic leading-tight text-pearl/90 sm:text-3xl"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: word === 0 ? 0 : 0.2, ease: EASE_OUT_EXPO } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: EASE_IN_QUICK } }}
              >
                {WORDS[word]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Progresso + pular */}
      <motion.div
        className="absolute inset-x-0 bottom-0 px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-5">
          <div className="h-px flex-1 overflow-hidden bg-pearl/10">
            <motion.div
              className="h-full origin-left bg-gold-gradient"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: TOTAL_MS / 1000, ease: 'linear' }}
            />
          </div>
          <button
            ref={skipRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              skip()
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-navy-900/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-pearl/80 backdrop-blur-md transition-[scale,color,border-color] duration-300 ease-lux hover:border-gold hover:text-gold-light active:scale-[0.97]"
          >
            Pular
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
