import { Suspense, useState } from 'react'
import { useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat'
import { GoldCursor } from '@/components/effects/GoldCursor'
import { ScrollProgress } from '@/components/effects/ScrollProgress'
import { PageLoader } from '@/components/layout/PageLoader'
import { IntroProvider } from '@/components/intro/IntroContext'

/** Congela o conteúdo da rota que está saindo para a animação de transição. */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return <Suspense fallback={<PageLoader />}>{frozen}</Suspense>
}

export function PublicLayout() {
  const location = useLocation()

  return (
    <IntroProvider>
    <div className="grain relative flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2 focus:text-navy"
      >
        Pular para o conteúdo
      </a>
      <ScrollProgress />
      <Navbar />
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
        }}
      >
        <motion.main
          id="conteudo"
          key={location.pathname}
          className="flex-1"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.25, ease: 'easeIn' } }}
        >
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <WhatsAppFloat hideOnMobile={location.pathname === '/agendamento'} />
      <GoldCursor />
    </div>
    </IntroProvider>
  )
}
