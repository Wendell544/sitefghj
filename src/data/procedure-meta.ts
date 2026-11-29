import type { LucideIcon } from 'lucide-react'
import { Anchor, Gem, Layers, ShieldPlus, Smile, Sparkle, Sparkles, Stethoscope, Sun } from 'lucide-react'

export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const META: { match: RegExp; icon: LucideIcon; hint: string }[] = [
  { match: /avalia/, icon: Stethoscope, hint: 'Primeira consulta: diagnóstico e plano de tratamento' },
  { match: /lente/, icon: Gem, hint: 'Lâminas ultrafinas de porcelana sob medida' },
  { match: /faceta/, icon: Sparkles, hint: 'Transformação estética em resina composta' },
  { match: /restaura/, icon: Layers, hint: 'Inlays, onlays e overlays sob medida' },
  { match: /clarea/, icon: Sun, hint: 'Dentes mais brancos com acompanhamento' },
  { match: /limpeza|profilax/, icon: ShieldPlus, hint: 'Profilaxia e remoção de tártaro' },
  { match: /ortod|aparelho/, icon: Smile, hint: 'Manutenção e acompanhamento do aparelho' },
  { match: /implante/, icon: Anchor, hint: 'Reposição de dentes com firmeza e naturalidade' },
]

/** Ícone e descrição curta exibidos para um procedimento no agendamento. */
export function procedureMeta(name: string) {
  const normalized = normalizeText(name)
  return META.find((m) => m.match.test(normalized)) ?? { icon: Sparkle, hint: 'Atendimento personalizado' }
}
