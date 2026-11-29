import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowLeft, FileDown, LoaderCircle, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/Logo'
import { ToothMark } from '@/components/brand/ToothMark'
import { useSeo } from '@/hooks/useSeo'
import { api } from '@/lib/api'
import { CLINIC } from '@/lib/clinic'
import { formatDateShort, formatDateTime } from '@/lib/dates'
import { toApiError } from '@/lib/errors'
import { formatCpf, formatCurrency, formatPhone, padNumber } from '@/lib/format'
import { formatSlot } from '@/lib/schedule'
import { comandaSubtotal, type Appointment, type Comanda } from '@/lib/types'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

type Format = 'a4' | '80mm'

/** A4 fixo; na térmica a altura da página acompanha o tamanho do cupom (uma única tira, sem quebra). */
const pageCss = (format: Format, thermalHeightMm: number) =>
  format === 'a4'
    ? '@page { size: A4 portrait; margin: 12mm; }'
    : `@page { size: 80mm ${thermalHeightMm}mm; margin: 3mm 2mm; }`

const PX_TO_MM = 25.4 / 96

const paymentLine = (c: Comanda) =>
  c.payment_method === 'Cartão de crédito' && c.installments > 1
    ? `${c.payment_method} · ${c.installments}x de ${formatCurrency(c.total / c.installments)}`
    : c.payment_method === 'Cartão de crédito'
      ? `${c.payment_method} · à vista`
      : c.payment_method

export default function ComandaPrint() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const format: Format = searchParams.get('formato') === '80mm' ? '80mm' : 'a4'
  const autoPrint = searchParams.get('auto') === '1'
  const [comanda, setComanda] = useState<Comanda | null>(null)
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [thermalHeightMm, setThermalHeightMm] = useState(220)

  // Mede o cupom (80 mm) para que a página impressa tenha exatamente o comprimento dele.
  // Ref de callback com limpeza (React 19): observa enquanto o cupom estiver na tela.
  const measureThermal = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      setThermalHeightMm(Math.ceil(entry.target.scrollHeight * PX_TO_MM) + 8)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // O título vira o nome sugerido do PDF ao "Salvar como PDF"
  const fileTitle = comanda
    ? `Comanda ${padNumber(comanda.number)} - ${comanda.patient_name} - Dental Clin`
    : 'Comanda | Dental Clin'
  useSeo({ title: fileTitle, description: 'Comanda de atendimento Dental Clin.', noindex: true })

  useEffect(() => {
    if (!id) return
    let active = true
    api
      .getComanda(id)
      .then(async (c) => {
        if (!active) return
        if (!c) {
          setError('Comanda não encontrada.')
          return
        }
        setComanda(c)
        if (c.appointment_id) {
          const a = await api.getAppointment(c.appointment_id).catch(() => null)
          if (active) setAppointment(a)
        }
      })
      .catch((err) => active && setError(toApiError(err).message))
    return () => {
      active = false
    }
  }, [id])

  // "Salvar e imprimir": abre a janela de impressão automaticamente (uma única vez)
  useEffect(() => {
    if (!comanda || !autoPrint) return
    const timer = window.setTimeout(() => {
      window.print()
      setSearchParams({ formato: format }, { replace: true })
    }, 700)
    return () => window.clearTimeout(timer)
  }, [comanda, autoPrint, format, setSearchParams])

  return (
    <div className="min-h-dvh bg-[#1b1f29] print:min-h-0 print:bg-white">
      <style>{pageCss(format, thermalHeightMm)}</style>

      {/* Barra de ferramentas (não sai na impressão) */}
      <div className="glass sticky top-0 z-20 border-b border-gold/15 print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/admin/comandas" className="inline-flex items-center gap-2 text-sm text-pearl/70 hover:text-gold-light">
            <ArrowLeft className="size-4" />
            Comandas
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-gold/25 bg-white/[0.03] p-1" role="radiogroup" aria-label="Formato de impressão">
              {(
                [
                  ['a4', 'A4'],
                  ['80mm', 'Térmica 80mm'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={format === value}
                  onClick={() => setSearchParams({ formato: value }, { replace: true })}
                  className={cn(
                    'h-8 rounded-full px-4 text-[13px] font-semibold transition-all',
                    format === value ? 'bg-gold-gradient text-navy' : 'text-pearl/70 hover:text-pearl',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => window.print()} disabled={!comanda}>
              <Printer />
              Imprimir
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.print()} disabled={!comanda} title='Na janela de impressão, escolha "Salvar como PDF"'>
              <FileDown />
              Salvar PDF
            </Button>
          </div>
        </div>
        <p className="pb-2 text-center text-[11px] text-muted-foreground">
          Para gerar PDF, escolha <strong className="text-pearl/80">“Salvar como PDF”</strong> como destino na janela de
          impressão. {format === '80mm' && 'Na térmica, selecione o papel 80 mm e margens mínimas.'}
        </p>
      </div>

      <div className="flex justify-center px-3 py-8 print:block print:p-0">
        {error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-pearl">{error}</p>
        ) : !comanda ? (
          <LoaderCircle className="mt-20 size-8 animate-spin text-gold" />
        ) : format === 'a4' ? (
          <A4Sheet comanda={comanda} appointment={appointment} />
        ) : (
          <ThermalSheet comanda={comanda} appointment={appointment} contentRef={measureThermal} />
        )}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   A4 — layout elegante (dourado + azul-marinho), também ótimo em PDF
--------------------------------------------------------------------------- */
function A4Sheet({ comanda: c, appointment }: { comanda: Comanda; appointment: Appointment | null }) {
  const subtotal = comandaSubtotal(c.items)
  return (
    <article className="relative w-[210mm] max-w-full bg-white p-[14mm] font-sans text-[10.5pt] leading-normal text-[#0B0F1A] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] [print-color-adjust:exact] print:w-auto print:max-w-none print:p-0 print:shadow-none sm:min-h-[297mm] print:min-h-0">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[5px] bg-[linear-gradient(90deg,#9C7C45,#E6D1A1,#C9A86A,#E6D1A1,#9C7C45)] print:hidden" />

      <header className="flex items-start justify-between gap-6 border-b-2 border-[#C9A86A] pb-5">
        <div>
          <Logo tone="dark" size="md" />
          <p className="mt-3 text-[9pt] text-[#4a4f5c]">
            {CLINIC.doctor} · {CLINIC.doctorTitle}
            {CLINIC.cro ? ` · ${CLINIC.cro}` : ''}
          </p>
        </div>
        <div className="text-right text-[8.5pt] leading-relaxed text-[#4a4f5c]">
          <p className="text-[9.5pt] font-bold text-[#0B0F1A]">{CLINIC.fullName}</p>
          {CLINIC.cnpj && <p>CNPJ {CLINIC.cnpj}</p>}
          {CLINIC.address && <p>{CLINIC.address}</p>}
          <p>{CLINIC.cityState}</p>
          <p>WhatsApp {CLINIC.whatsappDisplay}</p>
          <p>Instagram @{CLINIC.instagramHandle}</p>
        </div>
      </header>

      <section className="mt-6 flex items-end justify-between gap-6">
        <div>
          <p className="text-[7.5pt] font-bold uppercase tracking-[0.32em] text-[#9C7C45]">Comanda de atendimento</p>
          <h1 className="mt-1 font-display text-[30pt] font-semibold leading-none">Nº {padNumber(c.number)}</h1>
        </div>
        <div className="text-right text-[9pt] leading-relaxed text-[#4a4f5c]">
          <p>
            Emitida em <strong className="text-[#0B0F1A]">{formatDateTime(c.created_at)}</strong>
          </p>
          {appointment && (
            <p>
              Atendimento: <strong className="text-[#0B0F1A]">{formatDateShort(appointment.date)} às {formatSlot(appointment.time)}</strong>
            </p>
          )}
        </div>
      </section>

      <section className="mt-5 grid grid-cols-[2fr_1fr_1fr] gap-4 rounded-lg border border-[#e8dfca] bg-[#fbf8f1] px-5 py-4">
        <Info label="Paciente" value={c.patient_name} strong />
        <Info label="Telefone" value={c.phone ? formatPhone(c.phone) : '—'} />
        <Info label="CPF" value={c.cpf ? formatCpf(c.cpf) : '—'} />
      </section>

      <table className="mt-6 w-full border-collapse text-[10pt]">
        <thead>
          <tr className="border-b-2 border-[#0B0F1A] text-left text-[7.5pt] font-bold uppercase tracking-[0.18em] text-[#4a4f5c]">
            <th className="py-2 pr-3 font-bold">Procedimento</th>
            <th className="w-[14mm] py-2 text-center font-bold">Qtd.</th>
            <th className="w-[32mm] py-2 text-right font-bold">Valor unit.</th>
            <th className="w-[32mm] py-2 text-right font-bold">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {c.items.map((item, i) => (
            <tr key={i} className={cn('border-b border-[#ece6d8]', i % 2 === 1 && 'bg-[#fcfaf6]')}>
              <td className="py-2.5 pr-3 font-semibold">{item.name}</td>
              <td className="py-2.5 text-center">{item.qty}</td>
              <td className="py-2.5 text-right">{formatCurrency(item.unit_price)}</td>
              <td className="py-2.5 text-right font-semibold">{formatCurrency(item.qty * item.unit_price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="mt-6 grid grid-cols-[1fr_72mm] items-start gap-6 [break-inside:avoid]">
        <div className="grid gap-3">
          <div className="rounded-lg border border-[#e8dfca] px-4 py-3">
            <p className="text-[7.5pt] font-bold uppercase tracking-[0.2em] text-[#9C7C45]">Forma de pagamento</p>
            <p className="mt-1 text-[10.5pt] font-semibold">{paymentLine(c)}</p>
          </div>
          {c.notes && (
            <div className="rounded-lg border border-[#e8dfca] px-4 py-3">
              <p className="text-[7.5pt] font-bold uppercase tracking-[0.2em] text-[#9C7C45]">Observações</p>
              <p className="mt-1 whitespace-pre-line text-[9.5pt] leading-relaxed text-[#2b2f3a]">{c.notes}</p>
            </div>
          )}
        </div>
        <dl className="overflow-hidden rounded-lg border border-[#e8dfca] text-[10pt]">
          <div className="flex justify-between px-4 py-2">
            <dt className="text-[#4a4f5c]">Subtotal</dt>
            <dd>{formatCurrency(subtotal)}</dd>
          </div>
          <div className="flex justify-between border-t border-[#ece6d8] px-4 py-2">
            <dt className="text-[#4a4f5c]">Desconto</dt>
            <dd>{c.discount > 0 ? `− ${formatCurrency(c.discount)}` : formatCurrency(0)}</dd>
          </div>
          <div className="flex items-center justify-between bg-[#0B0F1A] px-4 py-3.5 text-white">
            <dt className="text-[8pt] font-bold uppercase tracking-[0.28em] text-[#E6D1A1]">Total</dt>
            <dd className="font-display text-[22pt] font-semibold leading-none text-[#E6D1A1]">{formatCurrency(c.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-14 grid grid-cols-[1fr_auto] items-end gap-10 [break-inside:avoid]">
        <div className="grid grid-cols-2 gap-10">
          <Signature label="Assinatura do paciente" sub={c.patient_name} />
          <Signature label={CLINIC.doctor} sub={`${CLINIC.doctorTitle}${CLINIC.cro ? ` · ${CLINIC.cro}` : ''}`} />
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <QRCodeSVG value={clinicWhatsAppUrl()} size={92} level="M" fgColor="#0B0F1A" bgColor="#FFFFFF" />
          <p className="text-[7pt] font-semibold uppercase tracking-[0.14em] text-[#4a4f5c]">WhatsApp da clínica</p>
        </div>
      </section>

      <footer className="mt-10 border-t border-[#e8dfca] pt-4 text-center [break-inside:avoid]">
        <p className="font-display text-[15pt] italic text-[#9C7C45]">Obrigado por confiar seu sorriso a nós ✦</p>
        <p className="mt-1 text-[7.5pt] text-[#8a8f99]">
          Documento sem valor fiscal · {CLINIC.fullName} · {CLINIC.cityState}
        </p>
      </footer>
    </article>
  )
}

function Info({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[7.5pt] font-bold uppercase tracking-[0.2em] text-[#9C7C45]">{label}</p>
      <p className={cn('mt-0.5 truncate', strong ? 'text-[12pt] font-bold' : 'text-[10.5pt] font-semibold')}>{value}</p>
    </div>
  )
}

function Signature({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="text-center">
      <div className="h-10 border-b border-[#0B0F1A]" />
      <p className="mt-1.5 text-[9pt] font-semibold">{label}</p>
      <p className="text-[7.5pt] text-[#6b707c]">{sub}</p>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Térmica 80 mm — preto puro, compacto e legível
--------------------------------------------------------------------------- */
function ThermalSheet({
  comanda: c,
  appointment,
  contentRef,
}: {
  comanda: Comanda
  appointment: Appointment | null
  contentRef: React.Ref<HTMLDivElement>
}) {
  const subtotal = comandaSubtotal(c.items)
  return (
    <article className="w-[80mm] bg-white px-[2mm] py-[5mm] font-sans text-[9pt] leading-snug text-black shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)] print:w-[76mm] print:p-0 print:shadow-none">
      <div ref={contentRef}>
      <header className="flex flex-col items-center text-center">
        <ThermalTooth />
        <p className="mt-1 text-[15pt] font-extrabold uppercase tracking-[0.12em]">Dental Clin</p>
        <p className="text-[7.5pt] font-bold uppercase tracking-[0.3em]">Clínica Odontológica</p>
        <p className="mt-1.5 text-[8pt]">
          {CLINIC.doctor}
          {CLINIC.cro ? ` · ${CLINIC.cro}` : ''}
        </p>
        {CLINIC.cnpj && <p className="text-[8pt]">CNPJ {CLINIC.cnpj}</p>}
        {CLINIC.address && <p className="text-[8pt]">{CLINIC.address}</p>}
        <p className="text-[8pt]">{CLINIC.cityState}</p>
        <p className="text-[8pt]">WhatsApp {CLINIC.whatsappDisplay}</p>
        <p className="text-[8pt]">@{CLINIC.instagramHandle}</p>
      </header>

      <Dash />
      <div className="text-center">
        <p className="text-[12pt] font-extrabold">COMANDA Nº {padNumber(c.number)}</p>
        <p className="text-[8pt]">{formatDateTime(c.created_at)}</p>
        {appointment && (
          <p className="text-[8pt]">
            Atendimento {formatDateShort(appointment.date)} às {formatSlot(appointment.time)}
          </p>
        )}
      </div>
      <Dash />

      <div className="grid gap-0.5 text-[8.5pt]">
        <p>
          <strong>Paciente:</strong> {c.patient_name}
        </p>
        {c.phone && (
          <p>
            <strong>Telefone:</strong> {formatPhone(c.phone)}
          </p>
        )}
        {c.cpf && (
          <p>
            <strong>CPF:</strong> {formatCpf(c.cpf)}
          </p>
        )}
      </div>
      <Dash />

      <ul className="grid gap-1.5">
        {c.items.map((item, i) => (
          <li key={i}>
            <p className="font-bold">{item.name}</p>
            <p className="flex justify-between text-[8.5pt]">
              <span>
                {item.qty} x {formatCurrency(item.unit_price)}
              </span>
              <span className="font-semibold">{formatCurrency(item.qty * item.unit_price)}</span>
            </p>
          </li>
        ))}
      </ul>
      <Dash />

      <dl className="grid gap-0.5 text-[9pt]">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Desconto</dt>
          <dd>{c.discount > 0 ? `- ${formatCurrency(c.discount)}` : formatCurrency(0)}</dd>
        </div>
        <div className="mt-1 flex items-center justify-between border-y-2 border-black py-1.5">
          <dt className="text-[11pt] font-extrabold">TOTAL</dt>
          <dd className="text-[14pt] font-extrabold">{formatCurrency(c.total)}</dd>
        </div>
      </dl>
      <p className="mt-1.5 text-[8.5pt]">
        <strong>Pagamento:</strong> {paymentLine(c)}
      </p>
      {c.notes && (
        <p className="mt-1 whitespace-pre-line text-[8pt]">
          <strong>Obs.:</strong> {c.notes}
        </p>
      )}
      <Dash />

      <div className="flex flex-col items-center gap-1 text-center">
        <QRCodeSVG value={clinicWhatsAppUrl()} size={104} level="M" fgColor="#000000" bgColor="#FFFFFF" />
        <p className="text-[7.5pt] font-bold uppercase">Fale conosco no WhatsApp</p>
      </div>

      <div className="mt-7 text-center">
        <div className="mx-auto w-[85%] border-b border-black" />
        <p className="mt-1 text-[8pt]">Assinatura do paciente</p>
      </div>

      <Dash />
      <p className="text-center text-[9pt] font-bold">Obrigado por confiar seu sorriso a nós!</p>
      <p className="mt-0.5 text-center text-[7pt]">Documento sem valor fiscal</p>
      </div>
    </article>
  )
}

function Dash() {
  return <div aria-hidden className="my-2.5 border-t border-dashed border-black" />
}

function ThermalTooth() {
  return <ToothMark variant="solid" className="h-9 w-8 [&_path]:fill-black" />
}
