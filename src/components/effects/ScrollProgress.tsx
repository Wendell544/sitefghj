import { motion, useScroll, useSpring } from 'framer-motion'

/** Linha dourada de progresso de leitura no topo da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gold-gradient shadow-[0_0_12px_rgb(201_168_106/0.7)]"
      style={{ scaleX }}
    />
  )
}
