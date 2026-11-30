import { TOOTH_PATH } from '@/components/brand/ToothMark'

/** Contorno do dente da marca (traço na cor do texto). Leve: um único <path>. */
export function ToothLine({ className, strokeWidth = 2.4 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 64 72" className={className} fill="none" aria-hidden="true">
      <path d={TOOTH_PATH} stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  )
}
