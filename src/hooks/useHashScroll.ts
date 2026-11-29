import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Rola até a âncora (#id) da URL depois que a página termina de entrar. */
export function useHashScroll(delay = 450) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [hash, delay])
}
