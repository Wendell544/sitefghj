import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { api } from '@/lib/api'
import { todayISO } from '@/lib/dates'
import { toApiError } from '@/lib/errors'
import { formatPhone, isValidPhone } from '@/lib/format'
import { slotsForDate } from '@/lib/schedule'
import { APPOINTMENT_STATUSES, STATUS_LABEL, type Appointment, type AppointmentStatus, type Procedure } from '@/lib/types'

const CUSTOM_TIME = '__custom__'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  procedures: Procedure[]
  /** Quando informado, edita (remarca) o agendamento */
  appointment?: Appointment | null
  /** Data/horário já escolhidos (ex.: clique num horário livre da linha do tempo) */
  initial?: { date: string; time: string } | null
  onSaved: () => void
}

/** Novo agendamento manual (telefone, encaixe) ou edição/remarcação de um existente. */
export function AppointmentFormDialog({ open, onOpenChange, procedures, appointment, initial, onSaved }: Props) {
  const editing = Boolean(appointment)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [procedureId, setProcedureId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [timeChoice, setTimeChoice] = useState('')
  const [customTime, setCustomTime] = useState('')
  const [status, setStatus] = useState<AppointmentStatus>('confirmado')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  // Preenche o formulário ao abrir (ajuste de estado durante a renderização, sem efeito)
  const [lastOpenKey, setLastOpenKey] = useState<string | null>(null)
  const openKey = open ? (appointment?.id ?? `novo-${initial?.date ?? ''}-${initial?.time ?? ''}`) : null
  if (openKey !== lastOpenKey) {
    setLastOpenKey(openKey)
    if (openKey) {
      const startDate = appointment?.date ?? initial?.date ?? todayISO()
      const startTime = appointment?.time ?? initial?.time ?? ''
      const slots = slotsForDate(startDate)
      setName(appointment?.patient_name ?? '')
      setPhone(appointment ? formatPhone(appointment.phone) : '')
      setProcedureId(appointment?.procedure_id ?? '')
      setDate(startDate)
      setTimeChoice(startTime ? (slots.includes(startTime) ? startTime : CUSTOM_TIME) : '')
      setCustomTime(startTime)
      setStatus(appointment?.status ?? 'confirmado')
      setNotes(appointment?.notes ?? '')
    }
  }

  const slots = slotsForDate(date)
  const time = timeChoice === CUSTOM_TIME ? customTime : timeChoice
  const procedure = procedures.find((p) => p.id === procedureId)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) return toast.error('Informe o nome do paciente.')
    if (!isValidPhone(phone)) return toast.error('Informe um telefone válido com DDD.')
    if (!date) return toast.error('Informe a data.')
    if (!/^\d{2}:\d{2}$/.test(time)) return toast.error('Informe o horário.')
    setSaving(true)
    try {
      const payload = {
        patient_name: name.trim(),
        phone,
        procedure_id: procedure?.id ?? null,
        procedure_name: procedure?.name ?? appointment?.procedure_name ?? 'Avaliação',
        date,
        time,
        notes: notes.trim() || null,
        status,
      }
      if (appointment) await api.updateAppointment(appointment.id, payload)
      else await api.createAppointmentAdmin(payload)
      toast.success(editing ? 'Agendamento atualizado.' : 'Agendamento criado.')
      onSaved()
      onOpenChange(false)
    } catch (error) {
      toast.error(toApiError(error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? 'Editar agendamento' : 'Novo agendamento'}</DialogTitle>
          <DialogDescription>
            {editing
              ? 'Remarque, altere o status ou corrija os dados do paciente.'
              : 'Lance agendamentos feitos por telefone/WhatsApp ou encaixes fora da grade.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="ap-name">Paciente</Label>
              <Input id="ap-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ap-phone">Telefone</Label>
              <Input
                id="ap-phone"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="(83) 9 0000-0000"
                inputMode="tel"
                required
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ap-procedure">Procedimento</Label>
            <Select value={procedureId} onValueChange={setProcedureId}>
              <SelectTrigger id="ap-procedure">
                <SelectValue placeholder={appointment?.procedure_name ?? 'Selecione'} />
              </SelectTrigger>
              <SelectContent>
                {procedures.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                    {!p.active && ' (inativo)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="ap-date">Data</Label>
              <Input id="ap-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ap-time">Horário</Label>
              <Select value={timeChoice} onValueChange={setTimeChoice}>
                <SelectTrigger id="ap-time">
                  <SelectValue placeholder={slots.length ? 'Selecione' : 'Encaixe'} />
                </SelectTrigger>
                <SelectContent>
                  {slots.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                  <SelectItem value={CUSTOM_TIME}>Outro horário (encaixe)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {timeChoice === CUSTOM_TIME && (
            <div className="grid gap-2">
              <Label htmlFor="ap-custom-time">Horário do encaixe</Label>
              <Input id="ap-custom-time" type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)} required />
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="ap-status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as AppointmentStatus)}>
              <SelectTrigger id="ap-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {APPOINTMENT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ap-notes">Observação</Label>
            <Textarea id="ap-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          <DialogFooter className="mt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <LoaderCircle className="animate-spin" />}
              {editing ? 'Salvar alterações' : 'Criar agendamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
