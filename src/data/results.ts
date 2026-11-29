import type { SmileScenario } from '@/components/SmileIllustration'

export type ResultCategory = 'lentes' | 'facetas' | 'clareamento' | 'ortodontia' | 'reabilitacao'

export const RESULT_CATEGORIES: { id: ResultCategory | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'lentes', label: 'Lentes de contato' },
  { id: 'facetas', label: 'Facetas' },
  { id: 'clareamento', label: 'Clareamento' },
  { id: 'ortodontia', label: 'Ortodontia' },
  { id: 'reabilitacao', label: 'Reabilitação' },
]

export type ResultCase = {
  id: string
  title: string
  category: ResultCategory
  description: string
  /**
   * Nomes dos arquivos (sem extensão) em src/assets/photos/.
   * Ex.: coloque "caso-1-antes.jpg" e "caso-1-depois.jpg" na pasta.
   * Enquanto as fotos não existirem, o site mostra uma ilustração (marcada como tal).
   */
  before: string
  after: string
  /** Ilustração usada enquanto não houver fotos */
  scenario: SmileScenario
}

export const RESULT_CASES: ResultCase[] = [
  {
    id: 'caso-1',
    title: 'Lentes de contato em porcelana',
    category: 'lentes',
    description: 'Harmonização de cor, formato e proporção dos dentes anteriores.',
    before: 'caso-1-antes',
    after: 'caso-1-depois',
    scenario: 'veneers',
  },
  {
    id: 'caso-2',
    title: 'Fechamento de espaços',
    category: 'facetas',
    description: 'Facetas em resina para fechar diastemas com naturalidade.',
    before: 'caso-2-antes',
    after: 'caso-2-depois',
    scenario: 'gaps',
  },
  {
    id: 'caso-3',
    title: 'Clareamento supervisionado',
    category: 'clareamento',
    description: 'Protocolo combinado para um sorriso visivelmente mais claro.',
    before: 'caso-3-antes',
    after: 'caso-3-depois',
    scenario: 'whitening',
  },
  {
    id: 'caso-4',
    title: 'Alinhamento ortodôntico',
    category: 'ortodontia',
    description: 'Correção de apinhamento e rotações dos dentes anteriores.',
    before: 'caso-4-antes',
    after: 'caso-4-depois',
    scenario: 'ortho',
  },
  {
    id: 'caso-5',
    title: 'Reabilitação de dentes desgastados',
    category: 'reabilitacao',
    description: 'Recuperação do comprimento e da forma dos dentes com restaurações estéticas.',
    before: 'caso-5-antes',
    after: 'caso-5-depois',
    scenario: 'worn',
  },
  {
    id: 'caso-6',
    title: 'Transformação completa do sorriso',
    category: 'lentes',
    description: 'Planejamento estético com lentes de contato dental de canino a canino.',
    before: 'caso-6-antes',
    after: 'caso-6-depois',
    scenario: 'veneers',
  },
]
