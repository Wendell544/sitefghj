/**
 * MODO DEMONSTRAÇÃO
 * Usado automaticamente quando VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não estão
 * configuradas. Os dados ficam apenas no navegador (localStorage) e as mesmas regras
 * do banco são aplicadas — ótimo para conhecer o site e o painel antes de configurar
 * o Supabase. Em produção, configure o Supabase (veja o README).
 */
import type { AppointmentEvent, DataApi } from '@/lib/api'
import { addDays, clinicNow, timeToMinutes } from '@/lib/dates'
import { ApiError } from '@/lib/errors'
import { onlyDigits } from '@/lib/format'
import { BOOKING_WINDOW_DAYS, slotsForDate } from '@/lib/schedule'
import {
  comandaSubtotal,
  type Appointment,
  type AuthUser,
  type BlockedSlot,
  type Comanda,
  type Procedure,
} from '@/lib/types'

export const DEMO_CREDENTIALS = { email: 'admin@dentalclin.demo', password: 'demo1234' }

const STORE_KEY = 'dental-clin-demo-v1'
const SESSION_KEY = 'dental-clin-demo-session'

type Store = {
  procedures: Procedure[]
  appointments: Appointment[]
  blocked: BlockedSlot[]
  comandas: Comanda[]
  comandaSeq: number
}

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

const nowIso = () => new Date().toISOString()
const wait = (ms = 280) => new Promise((resolve) => setTimeout(resolve, ms))

let memoryStore: Store | null = null
let memorySession: string | null = null

function seed(): Store {
  const created = nowIso()
  const procedures: Procedure[] = [
    ['Avaliação', 100, 60],
    ['Lentes de contato (elemento)', 1200, 120],
    ['Faceta em resina', 450, 90],
    ['Restauração indireta', 800, 90],
    ['Clareamento', 900, 60],
    ['Limpeza', 180, 60],
    ['Manutenção ortodôntica', 150, 30],
    ['Implante', 3500, 120],
  ].map(([name, price, duration]) => ({
    id: uid(),
    name: name as string,
    price: price as number,
    duration_min: duration as number,
    active: true,
    created_at: created,
  }))

  // Alguns agendamentos de exemplo para o painel não começar vazio
  const today = clinicNow().date
  const nextOpenDays: string[] = []
  for (let i = 0; nextOpenDays.length < 3 && i < 10; i++) {
    const d = addDays(today, i)
    if (slotsForDate(d).length) nextOpenDays.push(d)
  }
  const find = (name: string) => procedures.find((p) => p.name.startsWith(name))!
  const sample = (
    name: string,
    phone: string,
    procedure: Procedure,
    date: string,
    time: string,
    status: Appointment['status'],
    notes: string | null = null,
  ): Appointment => ({
    id: uid(),
    patient_name: name,
    phone,
    procedure_id: procedure.id,
    procedure_name: procedure.name,
    date,
    time,
    notes,
    status,
    created_at: created,
  })
  const appointments: Appointment[] = [
    sample('Paciente Exemplo 1', '83999990001', find('Avaliação'), nextOpenDays[0], '17:00', 'confirmado', 'Primeira consulta'),
    sample('Paciente Exemplo 2', '83999990002', find('Clareamento'), nextOpenDays[1], '09:00', 'pendente'),
    sample('Paciente Exemplo 3', '83999990003', find('Lentes'), nextOpenDays[1], '14:00', 'pendente', 'Quer ver o planejamento digital'),
    sample('Paciente Exemplo 4', '83999990004', find('Limpeza'), nextOpenDays[2], '10:00', 'confirmado'),
  ]

  const items = [
    { procedure_id: find('Avaliação').id, name: 'Avaliação', qty: 1, unit_price: 100 },
    { procedure_id: find('Limpeza').id, name: 'Limpeza', qty: 1, unit_price: 180 },
  ]
  const comandas: Comanda[] = [
    {
      id: uid(),
      number: 1,
      appointment_id: null,
      patient_name: 'Paciente Exemplo 1',
      phone: '83999990001',
      cpf: null,
      items,
      discount: 30,
      payment_method: 'Pix',
      installments: 1,
      notes: 'Comanda de exemplo (modo demonstração).',
      total: comandaSubtotal(items) - 30,
      created_at: created,
      updated_at: created,
    },
  ]

  return { procedures, appointments, blocked: [], comandas, comandaSeq: 1 }
}

function load(): Store {
  if (memoryStore) return memoryStore
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      memoryStore = JSON.parse(raw) as Store
      return memoryStore
    }
  } catch {
    /* localStorage indisponível (aba anônima, bloqueio de cookies…) */
  }
  memoryStore = seed()
  save(memoryStore)
  return memoryStore
}

function save(store: Store) {
  memoryStore = store
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {
    /* segue apenas em memória */
  }
}

function getSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) ?? memorySession
  } catch {
    return memorySession
  }
}

function setSession(email: string | null) {
  memorySession = email
  try {
    if (email) localStorage.setItem(SESSION_KEY, email)
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* ignore */
  }
}

function requireAdmin() {
  if (!getSession()) throw new ApiError('Você não tem permissão para esta ação.', 'forbidden')
}

const fail = (message: string, code = 'validation'): never => {
  throw new ApiError(message, code)
}

function busySlots(store: Store, date: string) {
  const dayBlocked = store.blocked.some((b) => b.date === date && b.time === null)
  return slotsForDate(date).filter(
    (slot) =>
      dayBlocked ||
      store.blocked.some((b) => b.date === date && b.time === slot) ||
      store.appointments.some((a) => a.date === date && a.time === slot && a.status !== 'cancelado'),
  )
}

function assertSlotFree(store: Store, date: string, time: string, ignoreId?: string) {
  const taken = store.appointments.some(
    (a) => a.id !== ignoreId && a.date === date && a.time === time && a.status !== 'cancelado',
  )
  if (taken) fail('Este horário acabou de ser reservado. Escolha outro horário.', 'slot_taken')
}

export function createDemoApi(): DataApi {
  const authListeners = new Set<(user: AuthUser | null) => void>()
  const appointmentListeners = new Set<(event: AppointmentEvent) => void>()
  const currentUser = (): AuthUser | null => {
    const email = getSession()
    return email ? { id: 'demo-admin', email } : null
  }
  const emitAppointments = (event: AppointmentEvent) => appointmentListeners.forEach((cb) => cb(event))

  return {
    mode: 'demo',

    async listActiveProcedures() {
      await wait(250)
      return load()
        .procedures.filter((p) => p.active)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    },

    async getBusySlots(date) {
      await wait(220)
      return busySlots(load(), date)
    },

    async getUnavailableDays(from, to) {
      await wait(150)
      const store = load()
      const days: string[] = []
      for (let d = from; d <= to; d = addDays(d, 1)) {
        const slots = slotsForDate(d)
        if (slots.length && busySlots(store, d).length >= slots.length) days.push(d)
      }
      return days
    },

    async createAppointment(input) {
      await wait(500)
      const store = load()
      const name = input.patient_name.trim().replace(/\s+/g, ' ')
      const phone = onlyDigits(input.phone)
      const notes = input.notes?.trim() || null
      const now = clinicNow()

      if (name.length < 3 || name.length > 120) fail('Informe seu nome completo.')
      if (phone.length < 10 || phone.length > 13) fail('Informe um telefone válido com DDD.')
      if (notes && notes.length > 500) fail('A observação deve ter no máximo 500 caracteres.')
      const procedure = store.procedures.find((p) => p.id === input.procedure_id && p.active)
      if (!procedure) fail('Este tratamento não está disponível para agendamento online.')
      if (input.date < now.date || input.date > addDays(now.date, BOOKING_WINDOW_DAYS))
        fail(`Escolha uma data entre hoje e os próximos ${BOOKING_WINDOW_DAYS} dias.`)
      if (!slotsForDate(input.date).includes(input.time)) fail('Horário fora do expediente da clínica.')
      if (input.date === now.date && timeToMinutes(input.time) <= now.minutes)
        fail('Este horário já passou. Escolha outro horário.', 'slot_unavailable')
      if (store.blocked.some((b) => b.date === input.date && (b.time === null || b.time === input.time)))
        fail('Horário indisponível. Escolha outro horário.', 'slot_unavailable')
      assertSlotFree(store, input.date, input.time)
      const pending = store.appointments.filter(
        (a) => a.phone === phone && a.status === 'pendente' && a.date >= now.date,
      ).length
      if (pending >= 3) fail('Você já possui agendamentos pendentes. Fale com a clínica pelo WhatsApp.')

      const record: Appointment = {
        id: uid(),
        patient_name: name,
        phone,
        procedure_id: procedure!.id,
        procedure_name: procedure!.name,
        date: input.date,
        time: input.time,
        notes,
        status: 'pendente',
        created_at: nowIso(),
      }
      save({ ...store, appointments: [...store.appointments, record] })
      emitAppointments({ type: 'INSERT', record })
    },

    async getUser() {
      return currentUser()
    },

    onAuthChange(callback) {
      authListeners.add(callback)
      return () => authListeners.delete(callback)
    },

    async signIn(email, password) {
      await wait(500)
      if (email.trim().toLowerCase() !== DEMO_CREDENTIALS.email || password !== DEMO_CREDENTIALS.password)
        throw new ApiError('E-mail ou senha incorretos.', 'auth')
      setSession(DEMO_CREDENTIALS.email)
      authListeners.forEach((cb) => cb(currentUser()))
    },

    async signOut() {
      setSession(null)
      authListeners.forEach((cb) => cb(null))
    },

    async isAdmin() {
      return Boolean(getSession())
    },

    async listAppointments(range) {
      requireAdmin()
      await wait(200)
      return load()
        .appointments.filter((a) => (!range?.from || a.date >= range.from) && (!range?.to || a.date <= range.to))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    },

    async getAppointment(id) {
      requireAdmin()
      await wait(120)
      return load().appointments.find((a) => a.id === id) ?? null
    },

    async createAppointmentAdmin(input) {
      requireAdmin()
      await wait(250)
      const store = load()
      if (input.status !== 'cancelado') assertSlotFree(store, input.date, input.time)
      const procedure = store.procedures.find((p) => p.id === input.procedure_id)
      const record: Appointment = {
        id: uid(),
        patient_name: input.patient_name.trim(),
        phone: onlyDigits(input.phone),
        procedure_id: input.procedure_id,
        procedure_name: input.procedure_name || procedure?.name || 'Procedimento',
        date: input.date,
        time: input.time,
        notes: input.notes?.trim() || null,
        status: input.status,
        created_at: nowIso(),
      }
      save({ ...store, appointments: [...store.appointments, record] })
      emitAppointments({ type: 'INSERT', record })
    },

    async updateAppointment(id, patch) {
      requireAdmin()
      await wait(180)
      const store = load()
      const current = store.appointments.find((a) => a.id === id)
      if (!current) fail('Agendamento não encontrado.')
      const next = { ...current!, ...patch }
      if (next.status !== 'cancelado') assertSlotFree(store, next.date, next.time, id)
      save({ ...store, appointments: store.appointments.map((a) => (a.id === id ? next : a)) })
      emitAppointments({ type: 'UPDATE', record: next })
    },

    async deleteAppointment(id) {
      requireAdmin()
      await wait(180)
      const store = load()
      save({
        ...store,
        appointments: store.appointments.filter((a) => a.id !== id),
        comandas: store.comandas.map((c) => (c.appointment_id === id ? { ...c, appointment_id: null } : c)),
      })
      emitAppointments({ type: 'DELETE' })
    },

    subscribeAppointments(callback) {
      appointmentListeners.add(callback)
      return () => appointmentListeners.delete(callback)
    },

    async listBlockedSlots(fromDate) {
      requireAdmin()
      await wait(180)
      return load()
        .blocked.filter((b) => !fromDate || b.date >= fromDate)
        .sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')))
    },

    async createBlockedSlot(input) {
      requireAdmin()
      await wait(200)
      const store = load()
      if (store.blocked.some((b) => b.date === input.date && b.time === input.time))
        fail('Este horário já está bloqueado.', 'duplicate')
      const record: BlockedSlot = {
        id: uid(),
        date: input.date,
        time: input.time,
        reason: input.reason?.trim() || null,
        created_at: nowIso(),
      }
      save({ ...store, blocked: [...store.blocked, record] })
    },

    async deleteBlockedSlot(id) {
      requireAdmin()
      await wait(150)
      const store = load()
      save({ ...store, blocked: store.blocked.filter((b) => b.id !== id) })
    },

    async listProcedures() {
      requireAdmin()
      await wait(180)
      return [...load().procedures].sort(
        (a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'pt-BR'),
      )
    },

    async saveProcedure({ id, ...input }) {
      requireAdmin()
      await wait(200)
      const store = load()
      if (input.name.trim().length < 2) fail('Informe o nome do procedimento.')
      if (input.price < 0) fail('O preço não pode ser negativo.')
      if (id) {
        save({ ...store, procedures: store.procedures.map((p) => (p.id === id ? { ...p, ...input } : p)) })
      } else {
        save({ ...store, procedures: [...store.procedures, { id: uid(), created_at: nowIso(), ...input }] })
      }
    },

    async deleteProcedure(id) {
      requireAdmin()
      await wait(150)
      const store = load()
      save({
        ...store,
        procedures: store.procedures.filter((p) => p.id !== id),
        appointments: store.appointments.map((a) => (a.procedure_id === id ? { ...a, procedure_id: null } : a)),
      })
    },

    async listComandas() {
      requireAdmin()
      await wait(180)
      return [...load().comandas].sort((a, b) => b.number - a.number)
    },

    async getComanda(id) {
      requireAdmin()
      await wait(120)
      return load().comandas.find((c) => c.id === id) ?? null
    },

    async saveComanda({ id, ...input }) {
      requireAdmin()
      await wait(250)
      const store = load()
      if (input.patient_name.trim().length < 2) fail('Informe o nome do paciente.')
      if (input.items.some((i) => !i.name.trim() || !(i.qty > 0) || !(i.unit_price >= 0)))
        fail('Itens da comanda inválidos: informe nome, quantidade e valor de cada item.')
      const subtotal = comandaSubtotal(input.items)
      const discount = Math.min(Math.max(input.discount, 0), subtotal)
      const base = {
        ...input,
        discount,
        installments: input.payment_method === 'Cartão de crédito' ? input.installments : 1,
        total: Math.max(subtotal - discount, 0),
        updated_at: nowIso(),
      }
      if (id) {
        const current = store.comandas.find((c) => c.id === id)
        if (!current) fail('Comanda não encontrada.')
        const updated: Comanda = { ...current!, ...base }
        save({ ...store, comandas: store.comandas.map((c) => (c.id === id ? updated : c)) })
        return updated
      }
      const number = store.comandaSeq + 1
      const created: Comanda = { id: uid(), number, created_at: nowIso(), ...base }
      save({ ...store, comandas: [...store.comandas, created], comandaSeq: number })
      return created
    },

    async deleteComanda(id) {
      requireAdmin()
      await wait(150)
      const store = load()
      save({ ...store, comandas: store.comandas.filter((c) => c.id !== id) })
    },
  }
}
