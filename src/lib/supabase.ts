import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** true quando as variáveis do Supabase estão configuradas (senão o site roda em modo demonstração). */
export const isSupabaseConfigured = Boolean(url && key && !url.includes('SEU-PROJETO'))

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'dental-clin-auth',
      },
    })
  : null
