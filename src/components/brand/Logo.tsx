import { cn } from '@/lib/utils'
import { ToothMark } from '@/components/brand/ToothMark'

type LogoProps = {
  className?: string
  /** "light" para fundos escuros (site) · "dark" para fundos claros (impressão) */
  tone?: 'light' | 'dark'
  showTagline?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: { mark: 'h-8 w-7', word: 'text-[1.55rem]', tag: 'text-[0.5rem] tracking-[0.34em]' },
  md: { mark: 'h-10 w-9', word: 'text-[1.9rem]', tag: 'text-[0.55rem] tracking-[0.36em]' },
  lg: { mark: 'h-16 w-14', word: 'text-[3rem]', tag: 'text-[0.78rem] tracking-[0.42em]' },
}

/** Logotipo Dental Clin — releitura de luxo da marca original. */
export function Logo({ className, tone = 'light', showTagline = true, size = 'md' }: LogoProps) {
  const s = sizes[size]
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <ToothMark className={s.mark} variant="line" />
      <span className="flex flex-col leading-none">
        <span className={cn('font-display font-semibold leading-[0.9] tracking-tight', s.word)}>
          <span className={tone === 'light' ? 'text-pearl' : 'text-[#0B0F1A]'}>Dental</span>
          <span className={cn('ml-0.5 italic', tone === 'light' ? 'text-gold-gradient' : 'text-[#9C7C45]')}>Clin</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 font-sans font-semibold uppercase',
              s.tag,
              tone === 'light' ? 'text-gold/90' : 'text-[#9C7C45]',
            )}
          >
            Clínica Odontológica
          </span>
        )}
      </span>
    </span>
  )
}
