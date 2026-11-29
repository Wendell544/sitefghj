import { type RefObject } from 'react'
import { useReducedMotion, useScroll, useTransform } from 'framer-motion'

/** Desloca um elemento verticalmente conforme ele atravessa a tela. */
export function useParallax(ref: RefObject<HTMLElement | null>, distance = 60) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-distance, distance])
}
