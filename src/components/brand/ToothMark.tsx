import { useId } from 'react'
import { cn } from '@/lib/utils'

export const TOOTH_PATH =
  'M20 6C13 6 7 11 7 20c0 7 2.5 12 4.5 18 2 6 2.5 14 4.5 22 1.2 5 5.5 6 7.5 1 2-6 3-15 8.5-15s6.5 9 8.5 15c2 5 6.3 4 7.5-1 2-8 2.5-16 4.5-22 2-6 4.5-11 4.5-18 0-9-6-14-13-14-5 0-8 2.5-12 2.5S25 6 20 6Z'

type ToothMarkProps = {
  className?: string
  /** "line" = contorno dourado | "solid" = preenchido em dourado | "pearl" = 3D perolado */
  variant?: 'line' | 'solid' | 'pearl'
  strokeWidth?: number
  title?: string
}

/** Emblema de dente da marca Dental Clin. */
export function ToothMark({ className, variant = 'line', strokeWidth = 2.6, title }: ToothMarkProps) {
  const id = useId().replace(/:/g, '')
  const gold = `gold-${id}`
  const pearl = `pearl-${id}`
  const shade = `shade-${id}`

  return (
    <svg
      viewBox="0 0 64 72"
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      fill="none"
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={gold} x1="8" y1="4" x2="58" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F4E6C2" />
          <stop offset="0.35" stopColor="#D8BC82" />
          <stop offset="0.6" stopColor="#B8955A" />
          <stop offset="1" stopColor="#E9D3A0" />
        </linearGradient>
        <radialGradient id={pearl} cx="0.36" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#F5F1E8" />
          <stop offset="0.8" stopColor="#D9D2C2" />
          <stop offset="1" stopColor="#B9B09C" />
        </radialGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {variant === 'line' && (
        <path d={TOOTH_PATH} stroke={`url(#${gold})`} strokeWidth={strokeWidth} strokeLinejoin="round" />
      )}
      {variant === 'solid' && <path d={TOOTH_PATH} fill={`url(#${gold})`} />}
      {variant === 'pearl' && (
        <>
          <path d={TOOTH_PATH} fill={`url(#${pearl})`} stroke={`url(#${gold})`} strokeWidth={1.4} />
          <path
            d="M17 12c-4 1.5-5.5 5-5 9.5"
            stroke={`url(#${shade})`}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <ellipse cx="22" cy="15" rx="3.2" ry="2" fill="#fff" opacity="0.85" />
        </>
      )}
    </svg>
  )
}
