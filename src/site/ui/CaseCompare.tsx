import { CompareSlider } from '@/site/ui/CompareSlider'
import { SmileIllustration } from '@/components/SmileIllustration'
import type { ResultCase } from '@/data/results'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

/** Antes/depois de um caso: foto real quando existir; senão, ilustração (identificada como tal). */
export function CaseCompare({ item, className, hint = true }: { item: ResultCase; className?: string; hint?: boolean }) {
  const beforeSrc = photo(item.before)
  const afterSrc = photo(item.after)
  const real = Boolean(beforeSrc && afterSrc)
  const img = (src: string, alt: string) => (
    <img src={src} alt={alt} className="h-full w-full object-cover" draggable={false} loading="lazy" decoding="async" />
  )

  return (
    <div className={cn('relative', className)}>
      <CompareSlider
        hint={hint}
        label={`Comparar antes e depois: ${item.title}`}
        className="aspect-[16/10]"
        before={real ? img(beforeSrc!, `${item.title} — antes`) : <SmileIllustration scenario={item.scenario} state="before" />}
        after={real ? img(afterSrc!, `${item.title} — depois`) : <SmileIllustration scenario={item.scenario} state="after" />}
      />
      {!real && (
        <span className="label-caps pointer-events-none absolute bottom-4 left-4 rounded-full bg-navy-950/75 px-3 py-1.5 text-[0.55rem] text-pearl/60">
          Ilustração
        </span>
      )}
    </div>
  )
}
