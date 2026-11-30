import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react'
import { EASE_OUT_EXPO } from '@/lib/motion'

/** Curva padrão do site (mantida com este nome por compatibilidade). */
export const EASE_LUX = EASE_OUT_EXPO

/* --------------------------------------------------------------------------
   Um ÚNICO IntersectionObserver para a página inteira: quando o elemento
   entra na tela recebe a classe .is-revealed e o CSS faz a transição
   (opacity + transform, só GPU). Depois disso o elemento deixa de ser observado.
--------------------------------------------------------------------------- */
let observer: IntersectionObserver | null = null

function getObserver() {
  if (observer || typeof window === 'undefined' || !('IntersectionObserver' in window)) return observer
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer?.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0 },
  )
  return observer
}

/** Hook: devolve uma ref; o elemento aparece suavemente ao entrar na tela. */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = getObserver()
    if (!io) {
      el.classList.add('is-revealed') // navegador sem IntersectionObserver: mostra direto
      return
    }
    io.observe(el)
    return () => io.unobserve(el)
  }, [])
  return ref
}

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  /** atraso em segundos */
  delay?: number
  /** deslocamento inicial em px */
  y?: number
  x?: number
  /** escala inicial (ex.: 0.96) */
  scale?: number
  children?: ReactNode
}

/** Entrada suave ao rolar (fade + leve deslocamento). */
export function Reveal({ as: Tag = 'div', delay = 0, y = 26, x = 0, scale = 1, style, children, ...rest }: RevealProps) {
  const ref = useReveal<HTMLElement>()
  const vars = {
    '--reveal-delay': `${Math.round(delay * 1000)}ms`,
    '--reveal-y': `${y}px`,
    '--reveal-x': `${x}px`,
    '--reveal-scale': scale,
  } as CSSProperties
  return (
    <Tag ref={ref} data-reveal="" style={{ ...vars, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

type StaggerItemProps = RevealProps & { index?: number; stagger?: number }

/** Grupo em cascata: cada <StaggerItem> filho entra um pouco depois do anterior. */
export function StaggerGroup({
  stagger = 0.08,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { stagger?: number; children?: ReactNode }) {
  // Numera só os <StaggerItem> (outros filhos, como linhas decorativas, ficam como estão)
  const { items } = Children.toArray(children).reduce<{ items: ReactNode[]; count: number }>(
    (acc, child) =>
      isValidElement(child) && child.type === StaggerItem
        ? {
            items: [...acc.items, cloneElement(child as ReactElement<StaggerItemProps>, { index: acc.count, stagger })],
            count: acc.count + 1,
          }
        : { items: [...acc.items, child], count: acc.count },
    { items: [], count: 0 },
  )
  return <div {...rest}>{items}</div>
}

export function StaggerItem({ index = 0, stagger = 0.08, delay = 0, ...props }: StaggerItemProps) {
  // limita a espera total para listas longas não demorarem a aparecer
  return <Reveal delay={delay + Math.min(index * stagger, 0.6)} {...props} />
}
