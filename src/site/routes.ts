import { lazy } from 'react'

/**
 * Páginas internas carregadas sob demanda. Os "loaders" também são usados para
 * pré-carregar a página quando o mouse passa sobre um link (a troca fica instantânea).
 */
const loaders = {
  '/tratamentos': () => import('@/pages/Treatments'),
  '/resultados': () => import('@/pages/Results'),
  '/sobre': () => import('@/pages/About'),
  '/contato': () => import('@/pages/Contact'),
  '/agendamento': () => import('@/pages/Booking'),
} as const

type LazyPath = keyof typeof loaders

export const TreatmentsPage = lazy(loaders['/tratamentos'])
export const ResultsPage = lazy(loaders['/resultados'])
export const AboutPage = lazy(loaders['/sobre'])
export const ContactPage = lazy(loaders['/contato'])
export const BookingPage = lazy(loaders['/agendamento'])

/** Começa a baixar a página (sem esperar). Devolve a promessa para quem quiser aguardar. */
export function preloadRoute(path: string): Promise<unknown> {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  const loader = loaders[clean as LazyPath]
  return loader ? loader().catch(() => undefined) : Promise.resolve()
}
