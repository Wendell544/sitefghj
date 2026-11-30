import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, AtSign, CalendarDays, Clock, MapPin, Navigation, Phone, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/icons'
import { PageHero } from '@/components/layout/PageHero'
import { GoldItalic } from '@/components/layout/SectionHeading'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/effects/Reveal'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { CopyButton } from '@/components/CopyButton'
import { TREATMENTS } from '@/data/treatments'
import { useSeo } from '@/hooks/useSeo'
import { CLINIC, MAP_DIRECTIONS_URL, MAP_EMBED_URL } from '@/lib/clinic'
import { getOpenStatus } from '@/lib/hours'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

export default function Contact() {
  useSeo('/contato')
  const status = useMemo(() => getOpenStatus(), [])
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const lines = [
      `Olá, Dental Clin! Meu nome é ${name.trim() || '—'}.`,
      topic ? `Tenho interesse em: ${topic}.` : '',
      message.trim(),
    ].filter(Boolean)
    window.open(clinicWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer')
  }

  const channels = [
    {
      icon: <WhatsAppIcon className="size-6" />,
      label: 'WhatsApp',
      value: CLINIC.whatsappDisplay,
      href: clinicWhatsAppUrl(),
      cta: 'Iniciar conversa',
      primary: true,
    },
    {
      icon: <InstagramIcon className="size-6" />,
      label: 'Instagram',
      value: `@${CLINIC.instagramHandle}`,
      href: CLINIC.instagramUrl,
      cta: 'Seguir',
    },
    {
      icon: <AtSign className="size-6" />,
      label: 'Threads',
      value: `@${CLINIC.instagramHandle}`,
      href: CLINIC.threadsUrl,
      cta: 'Acompanhar',
    },
  ]

  return (
    <>
      <PageHero
        eyebrow="Contato"
        title={
          <>
            Vamos conversar sobre o seu <GoldItalic>sorriso</GoldItalic>?
          </>
        }
        description="Tire dúvidas, peça informações ou agende sua avaliação. Nossa equipe responde com atenção e carinho."
      />

      <section className="relative pb-20 pt-4">
        <div className="container-lux grid gap-6 lg:grid-cols-[1fr_1.05fr]">
          <div className="grid gap-5">
            <StaggerGroup className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3" stagger={0.08}>
              {channels.map((c) => (
                <StaggerItem key={c.label}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'border-gold-gradient lift group block h-full overflow-hidden rounded-[1.5rem] transition-[translate,box-shadow,scale,background-color] duration-700 ease-lux active:scale-[0.98]',
                      c.primary
                        ? 'bg-gradient-to-br from-gold/25 via-navy-700/60 to-navy-800/70'
                        : 'bg-navy-800/50 hover:bg-navy-700/50',
                    )}
                  >
                    <SpotlightCard className="flex h-full flex-col rounded-[1.5rem] p-6">
                    <span
                      className={cn(
                        'grid size-12 place-items-center rounded-xl',
                        c.primary ? 'bg-gold-gradient text-navy' : 'border border-gold/30 text-gold-light',
                      )}
                    >
                      {c.icon}
                    </span>
                    <span className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-gold">{c.label}</span>
                    <span className="mt-1 break-all font-display text-2xl font-semibold text-pearl">{c.value}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-gold-light">
                      {c.cta}
                      <ArrowUpRight className="size-4 transition-transform duration-500 ease-lux group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                    </SpotlightCard>
                  </a>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal className="border-gold-gradient rounded-[1.5rem] bg-navy-800/50 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-3 font-display text-3xl font-semibold text-pearl">
                  <Clock className="size-6 text-gold" strokeWidth={1.6} />
                  Horários
                </h2>
                <span
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
                    status.open ? 'border-success/40 bg-success/10 text-success' : 'border-pearl/15 text-muted-foreground',
                  )}
                >
                  <span className={cn('size-2 rounded-full', status.open ? 'animate-pulse bg-success' : 'bg-pearl/40')} />
                  {status.label}
                </span>
              </div>
              <ul className="mt-6 grid gap-1">
                {CLINIC.hours.map((h) => (
                  <li key={h.label} className="flex items-center justify-between border-b border-gold/10 py-3 last:border-0">
                    <span className="text-pearl/80">{h.label}</span>
                    <span className={cn('font-semibold', h.open ? 'text-pearl' : 'text-muted-foreground')}>{h.value}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-gold/15 bg-white/[0.02] p-4">
                <MapPin className="mt-0.5 size-5 shrink-0 text-gold" />
                <p className="text-sm leading-relaxed text-pearl/80">
                  {CLINIC.address && <span className="block text-pearl">{CLINIC.address}</span>}
                  {CLINIC.cityState}
                </p>
              </div>
              {/* Ações rápidas */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <CopyButton text={CLINIC.whatsappDisplay} label="Copiar número" successMessage="Número copiado!" className="w-full" />
                <Button asChild size="sm" variant="ghost" className="w-full text-gold-light">
                  <a href={CLINIC.phoneHref}>
                    <Phone />
                    Ligar agora
                  </a>
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="border-gold-gradient rounded-[1.5rem] bg-gradient-to-b from-navy-700/50 to-navy-900/70 p-6 sm:p-10">
            <p className="eyebrow">Mensagem rápida</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-pearl">
              Fale com a gente pelo <span className="text-gold-gradient italic">WhatsApp</span>
            </h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Preencha abaixo e sua mensagem abrirá pronta no WhatsApp da clínica.
            </p>
            <form onSubmit={onSubmit} className="mt-8 grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="contact-name">Seu nome</Label>
                <Input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como podemos te chamar?"
                  autoComplete="name"
                  required
                  maxLength={80}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-topic">Tratamento de interesse</Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger id="contact-topic">
                    <SelectValue placeholder="Selecione (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {TREATMENTS.map((t) => (
                      <SelectItem key={t.slug} value={t.name}>
                        {t.name}
                      </SelectItem>
                    ))}
                    <SelectItem value="Outro assunto">Outro assunto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-message">Mensagem</Label>
                <Textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva sua dúvida ou o melhor horário para você…"
                  rows={5}
                  maxLength={800}
                />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit" size="lg" className="sm:flex-1">
                  <Send />
                  Enviar no WhatsApp
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/agendamento">
                    <CalendarDays />
                    Agendar online
                  </Link>
                </Button>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      <section className="relative pb-24 sm:pb-32">
        <div className="container-lux">
          <Reveal className="border-gold-gradient relative flex flex-col overflow-hidden rounded-[2rem] bg-navy-800">
            <iframe
              title={`Mapa — ${CLINIC.name}, ${CLINIC.cityState}`}
              src={MAP_EMBED_URL}
              className="h-[320px] w-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.9)_sepia(0.25)_hue-rotate(180deg)] sm:h-[460px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              // O Google Maps precisa de scripts + same-origin (é outra origem; não acessa o site).
              // oxlint-disable-next-line react/iframe-missing-sandbox
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              allowFullScreen
            />
            <div className="flex flex-col gap-4 border-t border-gold/15 p-6 sm:glass sm:absolute sm:bottom-6 sm:left-6 sm:max-w-sm sm:rounded-2xl sm:border sm:border-gold/20 sm:p-5">
              <div>
                <p className="eyebrow">Onde estamos</p>
                <p className="mt-2 font-display text-2xl font-semibold text-pearl">{CLINIC.fullName}</p>
                <p className="text-sm text-muted-foreground">{CLINIC.address || CLINIC.cityState}</p>
              </div>
              <Button asChild size="sm" className="w-fit">
                <a href={MAP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
                  <Navigation />
                  Como chegar
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
