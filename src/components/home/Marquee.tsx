import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { SparkleIcon } from '@/components/brand/icons'
import { TREATMENTS } from '@/data/treatments'

/**
 * Faixa infinita com os tratamentos em dourado.
 * Reage à rolagem: anda junto com o scroll e "entorta" levemente conforme a velocidade
 * (skew via transform — efeito vivo e leve).
 */
export function Marquee() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 40, stiffness: 300 })
  const skewX = useTransform(velocity, [-2500, 0, 2500], [8, 0, -8], { clamp: true })
  const x = useTransform(scrollY, [0, 6000], [0, -600])

  const items = [...TREATMENTS.map((t) => t.name), 'Excelência', 'Autoestima']
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-display text-3xl font-medium italic text-pearl/85 sm:text-4xl">{item}</span>
          <SparkleIcon className="size-4 text-gold" />
        </span>
      ))}
    </div>
  )
  return (
    <div
      aria-hidden
      className="relative flex overflow-hidden border-y border-gold/10 py-7 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
    >
      <motion.div style={reduce ? undefined : { x, skewX }} className="flex">
        <div className="flex animate-marquee motion-reduce:animate-none">
          {row}
          {row}
        </div>
      </motion.div>
    </div>
  )
}
