import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { AnimatePresence } from 'framer-motion'
import { IntroPresentation } from '@/components/intro/IntroPresentation'
import { prefersReducedMotion } from '@/lib/motion'

const SEEN_KEY = 'dental-clin-intro-v1'

type IntroState = {
  /** true quando a apresentação terminou (ou não vai tocar) — o hero pode animar */
  done: boolean
}

const IntroContext = createContext<IntroState>({ done: true })

/** A apresentação toca só na página inicial, uma vez por sessão e sem "reduzir movimento". */
function shouldPlay(pathname: string) {
  if (pathname !== '/' || prefersReducedMotion()) return false
  try {
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return true
  }
}

export function IntroProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [initiallyPlaying] = useState(() => shouldPlay(pathname))
  const [playing, setPlaying] = useState(initiallyPlaying)
  const [done, setDone] = useState(!initiallyPlaying)

  // Trava a rolagem enquanto a apresentação está na tela
  useEffect(() => {
    if (!playing) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = ''
    }
  }, [playing])

  const handleOpen = useCallback(() => setDone(true), [])
  const handleFinish = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* navegação anônima: tudo bem tocar de novo */
    }
    setPlaying(false)
  }, [])

  return (
    <IntroContext.Provider value={{ done }}>
      {children}
      <AnimatePresence>{playing && <IntroPresentation onOpen={handleOpen} onFinish={handleFinish} />}</AnimatePresence>
    </IntroContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useIntro = () => useContext(IntroContext)
