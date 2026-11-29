import type { LucideIcon } from 'lucide-react'
import { Gem, Hospital, Layers, ShieldPlus, Smile, Sparkles, Sun, Anchor } from 'lucide-react'

export type Treatment = {
  slug: string
  name: string
  icon: LucideIcon
  /** Frase curta para os cards */
  short: string
  description: string
  benefits: string[]
  indications: string
  /** Trecho usado para pré-selecionar o procedimento no agendamento */
  procedureMatch: string
  featured?: boolean
}

export const TREATMENTS: Treatment[] = [
  {
    slug: 'lentes-de-contato-dental',
    name: 'Lentes de contato dental',
    icon: Gem,
    short: 'Lâminas ultrafinas de porcelana que transformam cor, formato e harmonia do sorriso com naturalidade.',
    description:
      'As lentes de contato dental são lâminas cerâmicas ultrafinas, confeccionadas sob medida e cimentadas sobre a face visível dos dentes. Corrigem cor, formato, pequenos desalinhamentos e espaços, com resultado natural e duradouro — em muitos casos com desgaste mínimo do esmalte.',
    benefits: [
      'Sorriso harmônico, planejado para o seu rosto',
      'Alta resistência e estabilidade de cor',
      'Desgaste mínimo do dente, quando indicado',
      'Brilho e translucidez semelhantes ao dente natural',
    ],
    indications: 'Dentes escurecidos, desgastados, com espaços ou pequenas irregularidades de forma.',
    procedureMatch: 'lentes',
    featured: true,
  },
  {
    slug: 'facetas-em-resina',
    name: 'Facetas em resina',
    icon: Sparkles,
    short: 'Transformação estética esculpida diretamente nos dentes, com resina composta de alta performance.',
    description:
      'As facetas em resina composta são esculpidas camada por camada diretamente sobre os dentes, devolvendo forma, cor e brilho ao sorriso. Uma alternativa versátil e com excelente custo-benefício, que permite ajustes e reparos ao longo do tempo.',
    benefits: [
      'Resultado rápido, muitas vezes em poucas sessões',
      'Técnica conservadora e reversível em muitos casos',
      'Excelente custo-benefício',
      'Permite reparos e polimentos de manutenção',
    ],
    indications: 'Pequenas fraturas, manchas, dentes curtos ou com formato irregular e fechamento de espaços.',
    procedureMatch: 'faceta',
    featured: true,
  },
  {
    slug: 'restauracoes-indiretas',
    name: 'Restaurações indiretas',
    icon: Layers,
    short: 'Inlays, onlays e overlays feitos sob medida para restaurar dentes com precisão e resistência.',
    description:
      'Quando um dente perde grande parte da sua estrutura, as restaurações indiretas (inlays, onlays e overlays) devolvem forma, função e resistência. São confeccionadas fora da boca, com precisão de encaixe e anatomia natural, e depois cimentadas ao dente.',
    benefits: [
      'Maior resistência e durabilidade',
      'Adaptação precisa e anatomia natural',
      'Preserva mais estrutura que uma coroa total',
      'Cor que se integra ao restante do sorriso',
    ],
    indications: 'Dentes posteriores com restaurações extensas, fraturas ou grande perda de estrutura.',
    procedureMatch: 'restaura',
  },
  {
    slug: 'clareamento-dental',
    name: 'Clareamento dental',
    icon: Sun,
    short: 'Dentes visivelmente mais brancos com protocolos seguros, personalizados e supervisionados.',
    description:
      'O clareamento dental remove pigmentações acumuladas ao longo dos anos e deixa os dentes visivelmente mais claros. É realizado com acompanhamento profissional — em consultório, caseiro supervisionado ou combinado — para um resultado seguro e confortável.',
    benefits: [
      'Sorriso mais claro e luminoso',
      'Protocolo definido para o seu caso',
      'Acompanhamento profissional em todas as etapas',
      'Excelente preparo para lentes e facetas',
    ],
    indications: 'Dentes amarelados ou escurecidos por alimentação, café, tabaco ou envelhecimento natural.',
    procedureMatch: 'clareamento',
    featured: true,
  },
  {
    slug: 'ortodontia',
    name: 'Ortodontia',
    icon: Smile,
    short: 'Alinhamento dos dentes e correção da mordida para um sorriso saudável e equilibrado.',
    description:
      'A ortodontia corrige dentes tortos, apinhados ou espaçados e problemas de mordida, melhorando a estética, a mastigação e a saúde da gengiva. O tratamento é planejado individualmente e acompanhado com manutenções periódicas.',
    benefits: [
      'Dentes alinhados e mordida correta',
      'Facilita a higiene e previne problemas futuros',
      'Melhora a função mastigatória',
      'Base ideal para tratamentos estéticos',
    ],
    indications: 'Apinhamentos, diastemas, mordida cruzada, aberta ou profunda e preparo para cirurgia ortognática.',
    procedureMatch: 'ortod',
  },
  {
    slug: 'implantes-dentarios',
    name: 'Implantes dentários',
    icon: Anchor,
    short: 'Reposição de dentes perdidos com firmeza, segurança e aparência natural.',
    description:
      'O implante dentário é uma raiz artificial de titânio instalada no osso, que recebe uma coroa confeccionada sob medida. Devolve a função mastigatória, a estética e a autoconfiança, com aparência e sensação muito próximas às de um dente natural.',
    benefits: [
      'Firmeza para mastigar e sorrir sem preocupação',
      'Preserva o osso e os dentes vizinhos',
      'Estética natural e duradoura',
      'Planejamento cuidadoso de cada etapa',
    ],
    indications: 'Perda de um ou mais dentes, ou substituição de próteses móveis desconfortáveis.',
    procedureMatch: 'implante',
    featured: true,
  },
  {
    slug: 'limpeza-e-prevencao',
    name: 'Limpeza e prevenção',
    icon: ShieldPlus,
    short: 'Profilaxia, remoção de tártaro e orientação para manter seu sorriso saudável por mais tempo.',
    description:
      'A limpeza profissional remove placa bacteriana e tártaro que a escovação não alcança, previne cáries e doenças gengivais e mantém o brilho do sorriso. Inclui avaliação, polimento e orientações personalizadas de higiene.',
    benefits: [
      'Prevenção de cáries e problemas na gengiva',
      'Hálito fresco e dentes mais brilhantes',
      'Diagnóstico precoce de alterações',
      'Prolonga a durabilidade de lentes e facetas',
    ],
    indications: 'Recomendado a cada 6 meses para todas as idades, ou conforme orientação profissional.',
    procedureMatch: 'limpeza',
  },
  {
    slug: 'cirurgia-ortognatica',
    name: 'Cirurgia ortognática',
    icon: Hospital,
    short: 'Correção das bases ósseas da face em parceria com equipe hospitalar no Hospital Geral da Paraíba.',
    description:
      'A cirurgia ortognática corrige discrepâncias entre maxila e mandíbula — como o Padrão III facial — melhorando mordida, respiração e harmonia do rosto. O tratamento integra preparo ortodôntico, planejamento virtual 3D e a cirurgia, realizada em parceria com equipe hospitalar no Hospital Geral da Paraíba.',
    benefits: [
      'Mordida funcional e estável',
      'Equilíbrio e harmonia facial',
      'Planejamento virtual 3D',
      'Equipe multidisciplinar em ambiente hospitalar',
    ],
    indications: 'Assimetrias faciais, Padrão II ou III, mordida aberta esquelética e desarmonias entre maxila e mandíbula.',
    procedureMatch: 'avalia',
  },
]

export const findTreatment = (slug?: string | null) => TREATMENTS.find((t) => t.slug === slug)
