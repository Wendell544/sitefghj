import type { ReactNode } from 'react'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

type PhotoProps = {
  /** nome do arquivo em src/assets/photos (sem extensão) */
  name: string
  alt: string
  className?: string
  fallback: ReactNode
  priority?: boolean
}

/** Mostra a foto real se existir; caso contrário, a arte de reserva. */
export function Photo({ name, alt, className, fallback, priority = false }: PhotoProps) {
  const src = photo(name)
  if (!src) return <>{fallback}</>
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={cn('h-full w-full object-cover', className)}
      draggable={false}
    />
  )
}
