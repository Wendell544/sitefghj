/**
 * Metadados de SEO por página. Este arquivo é usado tanto pelo app (document.title,
 * meta description…) quanto pelo build (gera HTML com as tags certas para cada rota,
 * para que WhatsApp, Instagram, Facebook e Google leiam o título/descrição corretos).
 * Não importe nada do navegador aqui.
 */
export type SeoEntry = {
  title: string
  description: string
  noindex?: boolean
}

export const SITE_NAME = 'Dental Clin – Clínica Odontológica'

export const SEO_KEYWORDS = [
  'dentista Catolé do Rocha',
  'lentes de contato dental Catolé',
  'lentes de contato dental Catolé do Rocha',
  'facetas em resina Catolé do Rocha',
  'clareamento dental Catolé do Rocha',
  'implante dentário Catolé do Rocha',
  'ortodontia Catolé do Rocha',
  'clínica odontológica Catolé do Rocha',
  'Dental Clin',
  'Dr. Klefeson de Oliveira',
].join(', ')

export const SEO_ROUTES = {
  '/': {
    title: 'Dental Clin – Clínica Odontológica | Dentista em Catolé do Rocha – PB',
    description:
      'Clínica odontológica do Dr. Klefeson de Oliveira em Catolé do Rocha – PB. Lentes de contato dental, facetas, clareamento, implantes e ortodontia. Agende sua avaliação.',
  },
  '/tratamentos': {
    title: 'Tratamentos | Lentes de contato dental, facetas e clareamento em Catolé do Rocha',
    description:
      'Lentes de contato dental, facetas em resina, restaurações indiretas, clareamento, ortodontia, implantes, limpeza e cirurgia ortognática em Catolé do Rocha – PB.',
  },
  '/resultados': {
    title: 'Resultados | Antes e depois – Dental Clin Catolé do Rocha',
    description:
      'Veja transformações de sorriso realizadas pela Dental Clin: lentes de contato dental, facetas, clareamento e reabilitações em Catolé do Rocha – PB.',
  },
  '/sobre': {
    title: 'Sobre | Dr. Klefeson de Oliveira – Dentista em Catolé do Rocha',
    description:
      'Conheça o Dr. Klefeson de Oliveira e a estrutura da Dental Clin, clínica odontológica de excelência em estética do sorriso em Catolé do Rocha – PB.',
  },
  '/contato': {
    title: 'Contato | WhatsApp, Instagram e localização – Dental Clin',
    description:
      'Fale com a Dental Clin pelo WhatsApp (83) 9 9623-7823. Atendimento de segunda a sexta das 08h às 18h e sábado das 08h às 12h em Catolé do Rocha – PB.',
  },
  '/agendamento': {
    title: 'Agendar avaliação | Dental Clin – Dentista em Catolé do Rocha',
    description:
      'Agende sua avaliação online na Dental Clin em poucos passos: escolha o tratamento, a data e o horário disponível. Confirmação pelo WhatsApp.',
  },
} satisfies Record<string, SeoEntry>

export type SeoPath = keyof typeof SEO_ROUTES
