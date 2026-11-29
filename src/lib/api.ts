import type { SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { createDemoApi } from '@/lib/demo-api'
import { toApiError } from '@/lib/errors'
import type {
  AdminAppointmentInput,
  Appointment,
  AppointmentPatch,
  AuthUser,
  BlockedSlot,
  Comanda,
  ComandaInput,
  NewAppointment,
  Procedure,
  ProcedureInput,
} from '@/lib/types'

export type AppointmentEvent = { type: 'INSERT' | 'UPDATE' | 'DELETE'; record?: Appointment }

/** Camada de dados do site. Implementada com Supabase ou, sem configuração, em modo demonstração. */
export interface DataApi {
  mode: 'supabase' | 'demo'

  // ---- público (site) ----
  listActiveProcedures(): Promise<Procedure[]>
  /** Horários ocupados/bloqueados de uma data (somente horários, sem dados pessoais) */
  getBusySlots(date: string): Promise<string[]>
  /** Datas sem nenhum horário livre no intervalo */
  getUnavailableDays(from: string, to: string): Promise<string[]>
  createAppointment(input: NewAppointment): Promise<void>

  // ---- autenticação ----
  getUser(): Promise<AuthUser | null>
  onAuthChange(callback: (user: AuthUser | null) => void): () => void
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  isAdmin(): Promise<boolean>

  // ---- painel administrativo ----
  listAppointments(range?: { from?: string; to?: string }): Promise<Appointment[]>
  getAppointment(id: string): Promise<Appointment | null>
  createAppointmentAdmin(input: AdminAppointmentInput): Promise<void>
  updateAppointment(id: string, patch: AppointmentPatch): Promise<void>
  deleteAppointment(id: string): Promise<void>
  subscribeAppointments(callback: (event: AppointmentEvent) => void): () => void

  listBlockedSlots(fromDate?: string): Promise<BlockedSlot[]>
  createBlockedSlot(input: { date: string; time: string | null; reason?: string | null }): Promise<void>
  deleteBlockedSlot(id: string): Promise<void>

  listProcedures(): Promise<Procedure[]>
  saveProcedure(input: ProcedureInput & { id?: string }): Promise<void>
  deleteProcedure(id: string): Promise<void>

  listComandas(): Promise<Comanda[]>
  getComanda(id: string): Promise<Comanda | null>
  saveComanda(input: ComandaInput & { id?: string }): Promise<Comanda>
  deleteComanda(id: string): Promise<void>
}

// ---------------------------------------------------------------------------
// Normalização (numeric do Postgres pode chegar como string em alguns cenários)
// ---------------------------------------------------------------------------
const toProcedure = (row: Record<string, unknown>): Procedure => ({
  id: String(row.id),
  name: String(row.name),
  price: Number(row.price ?? 0),
  duration_min: Number(row.duration_min ?? 60),
  active: Boolean(row.active),
  created_at: String(row.created_at ?? ''),
})

const toComanda = (row: Record<string, unknown>): Comanda => ({
  id: String(row.id),
  number: Number(row.number),
  appointment_id: (row.appointment_id as string | null) ?? null,
  patient_name: String(row.patient_name),
  phone: (row.phone as string | null) ?? null,
  cpf: (row.cpf as string | null) ?? null,
  items: Array.isArray(row.items)
    ? (row.items as Record<string, unknown>[]).map((i) => ({
        procedure_id: (i.procedure_id as string | null) ?? null,
        name: String(i.name ?? ''),
        qty: Number(i.qty ?? 1),
        unit_price: Number(i.unit_price ?? 0),
      }))
    : [],
  discount: Number(row.discount ?? 0),
  payment_method: String(row.payment_method ?? 'Pix'),
  installments: Number(row.installments ?? 1),
  notes: (row.notes as string | null) ?? null,
  total: Number(row.total ?? 0),
  created_at: String(row.created_at ?? ''),
  updated_at: String(row.updated_at ?? ''),
})

async function run<T>(promise: PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  let result: { data: T; error: unknown }
  try {
    result = await promise
  } catch (error) {
    throw toApiError(error)
  }
  if (result.error) throw toApiError(result.error)
  return result.data
}

// ---------------------------------------------------------------------------
// Implementação Supabase
// ---------------------------------------------------------------------------
function createSupabaseApi(sb: SupabaseClient): DataApi {
  const toUser = (u: { id: string; email?: string | null } | null | undefined): AuthUser | null =>
    u ? { id: u.id, email: u.email ?? null } : null

  return {
    mode: 'supabase',

    async listActiveProcedures() {
      const rows = await run(
        sb.from('procedures').select('id, name, price, duration_min, active, created_at').eq('active', true).order('name'),
      )
      return (rows ?? []).map(toProcedure)
    },

    async getBusySlots(date) {
      const data = await run(sb.rpc('get_busy_slots', { _date: date }))
      return Array.isArray(data) ? (data as string[]) : []
    },

    async getUnavailableDays(from, to) {
      const data = await run(sb.rpc('get_unavailable_days', { _from: from, _to: to }))
      return Array.isArray(data) ? (data as string[]) : []
    },

    async createAppointment(input) {
      // Sem .select(): o visitante não tem permissão de leitura (return=minimal)
      await run(
        sb.from('appointments').insert({
          patient_name: input.patient_name,
          phone: input.phone,
          procedure_id: input.procedure_id,
          procedure_name: '-', // o banco preenche com o nome oficial do procedimento
          date: input.date,
          time: input.time,
          notes: input.notes || null,
        }),
      )
    },

    async getUser() {
      const { data } = await sb.auth.getSession()
      return toUser(data.session?.user)
    },

    onAuthChange(callback) {
      // setTimeout: o Supabase recomenda não chamar a API dentro deste callback (evita travamento)
      const { data } = sb.auth.onAuthStateChange((_event, session) => {
        const user = toUser(session?.user)
        window.setTimeout(() => callback(user), 0)
      })
      return () => data.subscription.unsubscribe()
    },

    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
      if (error) throw toApiError(error)
    },

    async signOut() {
      await sb.auth.signOut()
    },

    async isAdmin() {
      const data = await run(sb.rpc('is_admin'))
      return data === true
    },

    async listAppointments(range) {
      let query = sb.from('appointments').select('*').order('date').order('time')
      if (range?.from) query = query.gte('date', range.from)
      if (range?.to) query = query.lte('date', range.to)
      const rows = await run(query)
      return (rows ?? []) as Appointment[]
    },

    async getAppointment(id) {
      const row = await run(sb.from('appointments').select('*').eq('id', id).maybeSingle())
      return (row as Appointment | null) ?? null
    },

    async createAppointmentAdmin(input) {
      await run(sb.from('appointments').insert({ ...input, notes: input.notes || null }))
    },

    async updateAppointment(id, patch) {
      await run(sb.from('appointments').update(patch).eq('id', id))
    },

    async deleteAppointment(id) {
      await run(sb.from('appointments').delete().eq('id', id))
    },

    subscribeAppointments(callback) {
      const channel = sb
        .channel('painel-agendamentos')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, (payload) => {
          callback({
            type: payload.eventType as AppointmentEvent['type'],
            record: (payload.new && 'id' in payload.new ? payload.new : undefined) as Appointment | undefined,
          })
        })
        .subscribe()
      return () => {
        void sb.removeChannel(channel)
      }
    },

    async listBlockedSlots(fromDate) {
      let query = sb.from('blocked_slots').select('*').order('date').order('time', { nullsFirst: true })
      if (fromDate) query = query.gte('date', fromDate)
      const rows = await run(query)
      return (rows ?? []) as BlockedSlot[]
    },

    async createBlockedSlot(input) {
      await run(sb.from('blocked_slots').insert({ date: input.date, time: input.time, reason: input.reason || null }))
    },

    async deleteBlockedSlot(id) {
      await run(sb.from('blocked_slots').delete().eq('id', id))
    },

    async listProcedures() {
      const rows = await run(sb.from('procedures').select('*').order('active', { ascending: false }).order('name'))
      return (rows ?? []).map(toProcedure)
    },

    async saveProcedure({ id, ...input }) {
      if (id) await run(sb.from('procedures').update(input).eq('id', id))
      else await run(sb.from('procedures').insert(input))
    },

    async deleteProcedure(id) {
      await run(sb.from('procedures').delete().eq('id', id))
    },

    async listComandas() {
      const rows = await run(sb.from('comandas').select('*').order('number', { ascending: false }))
      return (rows ?? []).map(toComanda)
    },

    async getComanda(id) {
      const row = await run(sb.from('comandas').select('*').eq('id', id).maybeSingle())
      return row ? toComanda(row) : null
    },

    async saveComanda({ id, ...input }) {
      const row = id
        ? await run(sb.from('comandas').update(input).eq('id', id).select('*').single())
        : await run(sb.from('comandas').insert(input).select('*').single())
      return toComanda(row)
    },

    async deleteComanda(id) {
      await run(sb.from('comandas').delete().eq('id', id))
    },
  }
}

export const api: DataApi = isSupabaseConfigured && supabase ? createSupabaseApi(supabase) : createDemoApi()

export const isDemoMode = api.mode === 'demo'
