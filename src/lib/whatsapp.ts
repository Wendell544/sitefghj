import { CLINIC } from '@/lib/clinic'
import { onlyDigits } from '@/lib/format'

/** Link para conversar com a clínica no WhatsApp, com mensagem pré-preenchida. */
export function clinicWhatsAppUrl(message = 'Olá, Dental Clin! Gostaria de agendar uma avaliação. 😊') {
  return `https://wa.me/${CLINIC.whatsappNumber}?text=${encodeURIComponent(message)}`
}

/** Link para a clínica conversar com o paciente (usado no painel admin). */
export function patientWhatsAppUrl(phone: string, message?: string) {
  let digits = onlyDigits(phone)
  if (digits.length <= 11) digits = `55${digits}`
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}
