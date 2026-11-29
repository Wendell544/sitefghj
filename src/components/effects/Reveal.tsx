import type { ReactNode } from 'react'
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion'

export const EASE_LUX = [0.22, 1, 0.36, 1] as const

type RevealProps = HTMLMotionProps<'div'> & {
  delay?: number
  y?: number
  x?: number
  duration?: number
  children?: ReactNode
}

/** Entrada suave ao rolar a página. */
export function Reveal({ delay = 0, y = 28, x = 0, duration = 0.9, children, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration, delay, ease: EASE_LUX }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

const groupVariants: Variants = {
  hidden: {},
  show: (stagger: number = 0.1) => ({ transition: { staggerChildren: stagger, delayChildren: 0.05 } }),
}

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE_LUX } },
}

export function StaggerGroup({
  stagger = 0.1,
  children,
  ...props
}: HTMLMotionProps<'div'> & { stagger?: number; children?: ReactNode }) {
  return (
    <motion.div
      variants={groupVariants}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, ...props }: HTMLMotionProps<'div'> & { children?: ReactNode }) {
  return (
    <motion.div variants={itemVariants} {...props}>
      {children}
    </motion.div>
  )
}
