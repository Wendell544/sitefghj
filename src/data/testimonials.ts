/**
 * ⚠️  DEPOIMENTOS DE EXEMPLO
 * Substitua pelos relatos reais dos pacientes (com autorização por escrito) e
 * depois mude TESTIMONIALS_ARE_SAMPLES para `false`. Enquanto estiver `true`, o site
 * exibe um aviso discreto informando que os depoimentos são ilustrativos — assim
 * nenhum depoimento fictício é apresentado como real (Código de Ética Odontológica / CDC).
 */
export const TESTIMONIALS_ARE_SAMPLES = true

export type Testimonial = {
  name: string
  treatment: string
  text: string
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Paciente de lentes de contato',
    treatment: 'Lentes de contato dental',
    text: 'Eu escondia o sorriso nas fotos e hoje não consigo parar de sorrir. Cada detalhe foi pensado com muito cuidado, do planejamento ao resultado final.',
  },
  {
    name: 'Paciente de facetas',
    treatment: 'Facetas em resina',
    text: 'Atendimento impecável e um resultado muito natural. Todo mundo percebeu a diferença, mas ninguém imagina que eu fiz facetas.',
  },
  {
    name: 'Paciente de clareamento',
    treatment: 'Clareamento dental',
    text: 'Fiz o clareamento com acompanhamento em todas as etapas e me senti segura do início ao fim. O resultado superou o que eu esperava.',
  },
  {
    name: 'Paciente de implante',
    treatment: 'Implante dentário',
    text: 'Voltei a mastigar e a sorrir com confiança. Explicaram tudo com paciência e cumpriram cada etapa do que foi planejado.',
  },
  {
    name: 'Paciente de ortodontia',
    treatment: 'Ortodontia',
    text: 'Equipe atenciosa e pontual. Meu sorriso ficou alinhado e minha autoestima foi lá em cima!',
  },
]
