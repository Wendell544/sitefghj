import { BeforeAfterSlider } from '@/components/BeforeAfterSlider'
import { SmileIllustration } from '@/components/SmileIllustration'
import type { ResultCase } from '@/data/results'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

/** Antes/depois de um caso: usa as fotos reais quando existirem; senão, ilustração identificada. */
export function ResultCompare({ item, className, hint }: { item: ResultCase; className?: string; hint?: boolean }) {
  const beforeSrc = photo(item.before)
  const afterSrc = photo(item.after)
  const hasPhotos = Boolean(beforeSrc && afterSrc)

  return (
    <div className={cn('relative', className)}>
      <BeforeAfterSlider
        hint={hint}
        label={`Comparar antes e depois: ${item.title}`}
        before={
          hasPhotos ? (
            <img src={beforeSrc} alt={`${item.title} — antes`} className="h-full w-full object-cover" draggable={false} loading="lazy" />
          ) : (
            <SmileIllustration scenario={item.scenario} state="before" />
          )
        }
        after={
          hasPhotos ? (
            <img src={afterSrc} alt={`${item.title} — depois`} className="h-full w-full object-cover" draggable={false} loading="lazy" />
          ) : (
            <SmileIllustration scenario={item.scenario} state="after" />
          )
        }
      />
      {!hasPhotos && (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-navy-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-pearl/60 backdrop-blur">
          Ilustração
        </span>
      )}
    </div>
  )
}
