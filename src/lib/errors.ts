/** Erro com mensagem amigável em português, pronta para exibir ao usuário. */
export class ApiError extends Error {
  code?: string
  constructor(message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

type RawError = { message?: string; code?: string; details?: string; status?: number; name?: string }

/** Traduz erros do Supabase/Postgres/rede para mensagens claras. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  const e = (error ?? {}) as RawError
  const message = e.message ?? ''

  if (e.code === '23505') {
    if (message.includes('appointments_slot_unique'))
      return new ApiError('Este horário acabou de ser reservado. Escolha outro horário.', 'slot_taken')
    if (message.includes('blocked_slots')) return new ApiError('Este horário já está bloqueado.', 'duplicate')
    return new ApiError('Já existe um registro igual a este.', 'duplicate')
  }
  // Mensagens das nossas validações no banco (raise exception … using errcode = 'P0001')
  if (e.code === 'P0001' && message) {
    const code = /indisponível|já passou/i.test(message) ? 'slot_unavailable' : 'validation'
    return new ApiError(message, code)
  }
  if (e.code === '42501' || /row-level security|permission denied/i.test(message))
    return new ApiError('Você não tem permissão para esta ação.', 'forbidden')
  if (/invalid login credentials/i.test(message)) return new ApiError('E-mail ou senha incorretos.', 'auth')
  if (/email not confirmed/i.test(message)) return new ApiError('Confirme seu e-mail antes de entrar.', 'auth')
  if (/failed to fetch|network|load failed|fetch failed/i.test(message))
    return new ApiError('Sem conexão com o servidor. Verifique sua internet e tente novamente.', 'network')
  return new ApiError(message || 'Ocorreu um erro inesperado. Tente novamente.', e.code)
}
