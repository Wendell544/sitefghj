/**
 * Dados da clínica — edite aqui para refletir em todo o site
 * (rodapé, contato, agendamento, comanda impressa, SEO…).
 */
export const CLINIC = {
  name: 'Dental Clin',
  fullName: 'Dental Clin – Clínica Odontológica',
  legalName: 'Dental Clin – Clínica Odontológica',
  tagline: 'Clínica Odontológica',
  doctor: 'Dr. Klefeson de Oliveira',
  doctorShort: 'Dr. Klefeson',
  doctorTitle: 'Cirurgião-Dentista',
  /** Número do CRO do responsável técnico (exigido pelo CFO em publicidade). Ex.: 'CRO-PB 0000' */
  cro: '',
  /** CNPJ (opcional) — aparece na comanda impressa quando preenchido. */
  cnpj: '',
  slogan:
    'Auxilio pessoas a conquistarem um novo sorriso, renovando sua autoestima; através de um trabalho de excelência.',
  whatsappDisplay: '(83) 9 9623-7823',
  whatsappNumber: '5583996237823',
  phoneHref: 'tel:+5583996237823',
  instagramHandle: 'dentalclincatole',
  instagramUrl: 'https://www.instagram.com/dentalclincatole/',
  threadsUrl: 'https://www.threads.net/@dentalclincatole',
  city: 'Catolé do Rocha',
  state: 'PB',
  cityState: 'Catolé do Rocha – PB',
  /** Endereço completo (rua, número, bairro). Deixe vazio para exibir apenas a cidade. */
  address: '',
  /** Texto usado na busca do mapa / rota do Google Maps. */
  mapQuery: 'Dental Clin Catolé do Rocha PB',
  partnerHospital: 'Hospital Geral da Paraíba',
  stats: {
    cases: 354,
    followers: 8412,
  },
  hours: [
    { label: 'Segunda a Sexta', value: '08h às 18h', days: [1, 2, 3, 4, 5], open: '08:00', close: '18:00' },
    { label: 'Sábado', value: '08h às 12h', days: [6], open: '08:00', close: '12:00' },
    { label: 'Domingo', value: 'Fechado', days: [0], open: null, close: null },
  ],
  timezone: 'America/Fortaleza',
} as const

export const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(
  CLINIC.address ? `${CLINIC.address}, ${CLINIC.cityState}` : CLINIC.mapQuery,
)}&z=15&output=embed`

export const MAP_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  CLINIC.address ? `${CLINIC.address}, ${CLINIC.cityState}` : CLINIC.mapQuery,
)}`
