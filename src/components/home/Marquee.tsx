import { SparkleIcon } from '@/components/brand/icons'
import { TREATMENTS } from '@/data/treatments'

/** Faixa infinita com os tratamentos em dourado. */
export function Marquee() {
  const items = [...TREATMENTS.map((t) => t.name), 'Excelência', 'Autoestima']
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-display text-3xl font-medium italic text-pearl/85 sm:text-4xl">{item}</span>
          <SparkleIcon className="size-4 text-gold" />
        </span>
      ))}
    </div>
  )
  return (
    <div
      aria-hidden
      className="relative flex overflow-hidden border-y border-gold/10 py-7 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="flex animate-marquee motion-reduce:animate-none">
        {row}
        {row}
      </div>
    </div>
  )
}
