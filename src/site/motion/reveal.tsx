import { useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { usePageEntered } from '@/site/motion/PageTransition'

type Common = {
  as?: ElementType
  className?: string
  style?: CSSProperties
  id?: string
  children?: ReactNode
  /** atraso em segundos */
  delay?: number
  /** onde começa: 'top 88%' = quando o topo do elemento passa de 88% da altura da tela */
  start?: string
  /** 'scroll' (padrão) ou 'enter' — anima assim que a página entra (topo da página) */
  trigger?: 'scroll' | 'enter'
}

/**
 * Surge subindo (opacity + translateY). Com `stagger`, anima os filhos diretos em sequência.
 */
export function Reveal({
  as: Tag = 'div',
  y = 44,
  stagger,
  delay = 0,
  start = 'top 88%',
  trigger = 'scroll',
  className,
  style,
  id,
  children,
}: Common & { y?: number; stagger?: number }) {
  const ref = useRef<HTMLElement>(null)
  const entered = usePageEntered()

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      const targets = stagger ? Array.from(el.children) : el
      gsap.set(targets, { opacity: 0, y })
      if (!entered) return
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        delay,
        stagger: stagger ?? 0,
        ease: 'expo.out',
        scrollTrigger: trigger === 'scroll' ? { trigger: el, start, once: true } : undefined,
      })
    },
    { dependencies: [entered], scope: ref },
  )

  return (
    <Tag ref={ref} className={className} style={style} id={id}>
      {children}
    </Tag>
  )
}

/**
 * Título que surge LETRA POR LETRA: cada letra sobe de trás de uma máscara (uma por linha),
 * com um leve giro que assenta no lugar. Refaz a divisão sozinho quando a fonte carrega ou a
 * largura muda. O texto continua o mesmo para leitores de tela (rótulo no elemento).
 */
export function SplitReveal({
  as: Tag = 'h2',
  delay = 0,
  start = 'top 86%',
  trigger = 'scroll',
  stagger = 0.022,
  duration = 1.25,
  className,
  style,
  id,
  children,
}: Common & { stagger?: number; duration?: number }) {
  const ref = useRef<HTMLElement>(null)
  const entered = usePageEntered()

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      SplitText.create(el, {
        type: 'lines,words,chars',
        mask: 'lines',
        linesClass: 'split-line',
        charsClass: 'split-char',
        autoSplit: true,
        onSplit(self) {
          gsap.set(self.chars, { yPercent: 118, rotate: 7, transformOrigin: '0% 100%' })
          if (!entered) return
          return gsap.to(self.chars, {
            yPercent: 0,
            rotate: 0,
            duration,
            delay,
            stagger,
            ease: 'expo.out',
            scrollTrigger: trigger === 'scroll' ? { trigger: el, start, once: true } : undefined,
          })
        },
      })
    },
    { dependencies: [entered], scope: ref, revertOnUpdate: true },
  )

  return (
    <Tag ref={ref} className={className} style={style} id={id}>
      {children}
    </Tag>
  )
}

/**
 * Texto que "acende" palavra por palavra conforme a rolagem (scrub).
 * Palavras entre *asteriscos* ficam em itálico dourado.
 */
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      const words = el.querySelectorAll('[data-word]')
      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: 0.6 },
        },
      )
    },
    { scope: ref },
  )

  const tokens = text.split(/\s+/)
  return (
    <p ref={ref} className={className}>
      {tokens.map((token, i) => {
        const accent = token.startsWith('*')
        const clean = token.replace(/\*/g, '')
        return (
          <span key={i}>
            <span data-word className={accent ? 'font-display italic text-gold' : undefined}>
              {clean}
            </span>{' '}
          </span>
        )
      })}
    </p>
  )
}

/** Número que conta até o valor quando aparece na tela */
export function Counter({
  value,
  prefix = '',
  suffix = '',
  duration = 2.2,
  delay = 0,
  trigger = 'scroll',
  className,
}: {
  value: number
  prefix?: string
  suffix?: string
  duration?: number
  delay?: number
  /** 'scroll' (padrão): conta ao aparecer · 'enter': conta assim que a página entra (topo) */
  trigger?: 'scroll' | 'enter'
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const entered = usePageEntered()
  const format = (n: number) => `${prefix}${Math.round(n).toLocaleString('pt-BR')}${suffix}`

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      const state = { n: 0 }
      el.textContent = format(0)
      if (!entered) return
      gsap.to(state, {
        n: value,
        duration,
        delay,
        ease: 'expo.out',
        onUpdate: () => {
          el.textContent = format(state.n)
        },
        scrollTrigger: trigger === 'scroll' ? { trigger: el, start: 'top 92%', once: true } : undefined,
      })
    },
    { scope: ref, dependencies: [value, entered], revertOnUpdate: true },
  )

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}

/** Recalcula as posições das animações (ex.: depois que imagens/fonte carregam) */
export const refreshScroll = () => ScrollTrigger.refresh()
