import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  CalendarPlus,
  CalendarX,
  CornerDownLeft,
  ExternalLink,
  LogOut,
  Receipt,
  ReceiptText,
  Search,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { useAuth } from '@/admin/AuthProvider'
import { normalizeText } from '@/data/procedure-meta'
import { api } from '@/lib/api'
import { formatDateShort } from '@/lib/dates'
import { formatPhone } from '@/lib/format'
import { haptic } from '@/lib/motion'
import { formatSlot } from '@/lib/schedule'
import type { Appointment } from '@/lib/types'
import { cn } from '@/lib/utils'

type Command = {
  id: string
  group: 'Ações' | 'Ir para' | 'Pacientes' | 'Conta'
  label: string
  hint?: string
  icon: LucideIcon
  keywords?: string
  run: () => void
}

/**
 * Paleta de comandos (⌘K / Ctrl+K) — estilo Linear/Raycast:
 * busque ações, páginas e pacientes; navegue com ↑ ↓ e Enter.
 */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [patients, setPatients] = useState<Appointment[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  // Sempre que a paleta abre, começa com a busca limpa (qualquer que tenha sido o jeito de fechar)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setQuery('')
      setActive(0)
    }
  }

  // Carrega os pacientes (agendamentos) quando a paleta abre
  useEffect(() => {
    if (!open) return
    let alive = true
    api
      .listAppointments()
      .then((list) => alive && setPatients(list))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [open])

  const commands = useMemo<Command[]>(() => {
    const go = (path: string) => {
      onOpenChange(false)
      navigate(path)
    }
    const base: Command[] = [
      { id: 'novo-agendamento', group: 'Ações', label: 'Novo agendamento', hint: 'Encaixe, telefone, WhatsApp', icon: CalendarPlus, keywords: 'agendar marcar consulta encaixe', run: () => go('/admin?novo=1') },
      { id: 'nova-comanda', group: 'Ações', label: 'Nova comanda', hint: 'Itens, desconto e pagamento', icon: ReceiptText, keywords: 'recibo pagamento conta', run: () => go('/admin/comandas/nova') },
      { id: 'bloquear', group: 'Ações', label: 'Bloquear dia ou horário', hint: 'Feriados, cursos, folgas', icon: CalendarX, keywords: 'feriado fechar folga', run: () => go('/admin/bloqueios') },
      { id: 'novo-procedimento', group: 'Ações', label: 'Novo procedimento', hint: 'Nome, valor e duração', icon: Stethoscope, keywords: 'preco valor tratamento', run: () => go('/admin/procedimentos?novo=1') },
      { id: 'ir-agenda', group: 'Ir para', label: 'Agenda', icon: CalendarDays, run: () => go('/admin') },
      { id: 'ir-bloqueios', group: 'Ir para', label: 'Bloqueios', icon: CalendarX, run: () => go('/admin/bloqueios') },
      { id: 'ir-procedimentos', group: 'Ir para', label: 'Procedimentos', icon: Stethoscope, run: () => go('/admin/procedimentos') },
      { id: 'ir-comandas', group: 'Ir para', label: 'Comandas', icon: Receipt, run: () => go('/admin/comandas') },
      { id: 'ir-site', group: 'Ir para', label: 'Ver o site', icon: ExternalLink, keywords: 'pagina inicial', run: () => go('/') },
      { id: 'sair', group: 'Conta', label: 'Sair do painel', icon: LogOut, keywords: 'logout', run: () => { onOpenChange(false); void signOut() } },
    ]
    // Pacientes únicos (último agendamento de cada um)
    const seen = new Map<string, Appointment>()
    for (const a of [...patients].sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time))) {
      const key = normalizeText(a.patient_name)
      if (!seen.has(key)) seen.set(key, a)
    }
    const people: Command[] = [...seen.values()].map((a) => ({
      id: `paciente-${a.id}`,
      group: 'Pacientes',
      label: a.patient_name,
      hint: `${formatDateShort(a.date)} às ${formatSlot(a.time)} · ${formatPhone(a.phone)}`,
      icon: UserRound,
      keywords: `${a.phone} ${a.procedure_name}`,
      run: () => go(`/admin?busca=${encodeURIComponent(a.patient_name)}`),
    }))
    return [...base, ...people]
  }, [patients, navigate, onOpenChange, signOut])

  const results = useMemo(() => {
    const q = normalizeText(query.trim())
    const digits = query.replace(/\D/g, '')
    const filtered = commands.filter((c) => {
      if (!q) return c.group !== 'Pacientes' // sem busca: só ações e páginas
      const haystack = normalizeText(`${c.label} ${c.hint ?? ''} ${c.keywords ?? ''}`)
      return haystack.includes(q) || (digits.length >= 3 && (c.keywords ?? '').includes(digits))
    })
    return filtered.slice(0, 12)
  }, [commands, query])

  const groups = useMemo(() => {
    const order: Command['group'][] = ['Pacientes', 'Ações', 'Ir para', 'Conta']
    return order.map((g) => ({ group: g, items: results.filter((r) => r.group === g) })).filter((g) => g.items.length)
  }, [results])
  const flat = groups.flatMap((g) => g.items)
  const safeActive = Math.min(active, Math.max(flat.length - 1, 0))

  function run(cmd: Command | undefined) {
    if (!cmd) return
    haptic(8)
    cmd.run()
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(Math.min(i, flat.length - 1) + 1, flat.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(Math.min(i, flat.length - 1) - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(flat[safeActive])
    }
  }

  // mantém o item ativo visível
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${safeActive}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [safeActive])

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount onKeyDown={onKeyDown} aria-describedby={undefined}>
              <motion.div
                className="border-gold-gradient glass fixed left-1/2 top-[12vh] z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[1.5rem] shadow-lux-lg"
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              >
                <DialogPrimitive.Title className="sr-only">Paleta de comandos</DialogPrimitive.Title>
                <div className="flex items-center gap-3 border-b border-gold/15 px-5">
                  <Search className="size-5 shrink-0 text-gold" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setActive(0)
                    }}
                    placeholder="Buscar paciente, ação ou página…"
                    className="h-14 w-full bg-transparent text-[15px] text-pearl outline-none placeholder:text-pearl/35"
                    aria-label="Buscar comandos"
                    aria-activedescendant={flat[safeActive] ? `cmd-${flat[safeActive].id}` : undefined}
                    aria-controls="cmd-list"
                  />
                  <kbd className="hidden rounded-md border border-gold/25 px-1.5 py-0.5 text-[10px] font-semibold text-pearl/50 sm:block">ESC</kbd>
                </div>
                <div ref={listRef} id="cmd-list" role="listbox" className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
                  {flat.length === 0 ? (
                    <p className="px-4 py-10 text-center text-sm text-muted-foreground">Nada encontrado para “{query}”.</p>
                  ) : (
                    groups.map((g) => (
                      <div key={g.group} className="mb-1">
                        <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.22em] text-gold/80">{g.group}</p>
                        {g.items.map((cmd) => {
                          const index = flat.indexOf(cmd)
                          const isActive = index === safeActive
                          const Icon = cmd.icon
                          return (
                            <button
                              key={cmd.id}
                              id={`cmd-${cmd.id}`}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              data-index={index}
                              onMouseMove={() => setActive(index)}
                              onClick={() => run(cmd)}
                              className="relative isolate flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-[scale] duration-200 active:scale-[0.99]"
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="cmd-active"
                                  className="absolute inset-0 -z-10 rounded-xl bg-gold/12 ring-1 ring-gold/30"
                                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                                />
                              )}
                              <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg border', isActive ? 'border-transparent bg-gold-gradient text-navy' : 'border-gold/20 text-gold')}>
                                <Icon className="size-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-pearl">{cmd.label}</span>
                                {cmd.hint && <span className="block truncate text-xs text-muted-foreground">{cmd.hint}</span>}
                              </span>
                              {isActive && <CornerDownLeft className="size-4 shrink-0 text-gold/70" />}
                            </button>
                          )
                        })}
                      </div>
                    ))
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-gold/10 px-5 py-2.5 text-[11px] text-muted-foreground">
                  <span>↑ ↓ navegar · Enter abrir</span>
                  <span className="hidden sm:inline">Digite o nome ou telefone do paciente</span>
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
