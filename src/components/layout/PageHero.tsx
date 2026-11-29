import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { FloatingElements, GoldDust } from '@/components/effects/FloatingElements'
import { EASE_LUX } from '@/components/effects/Reveal'
import { Eyebrow } from '@/components/layout/SectionHeading'

type PageHeroProps = {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
}

/** Cabeçalho das páginas internas. */
export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgb(201_168_106/0.16),transparent_70%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hairline" />
      <FloatingElements preset="minimal" />
      <GoldDust count={14} className="opacity-60" />
      <div className="container-lux relative flex flex-col items-center text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE_LUX }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.08, ease: EASE_LUX }}
          className="mt-6 max-w-4xl text-balance text-[2.9rem] font-medium leading-[1.02] text-pearl sm:text-6xl lg:text-7xl"
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.18, ease: EASE_LUX }}
            className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {description}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.28, ease: EASE_LUX }}
            className="mt-9"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  )
}
