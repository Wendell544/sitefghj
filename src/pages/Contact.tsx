import { useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { PageIntro } from '@/site/ui/PageIntro'
import { Button } from '@/site/ui/Button'
import { CopyButton } from '@/site/ui/CopyButton'
import { WhatsAppIcon, InstagramIcon } from '@/components/brand/icons'
import { TREATMENTS } from '@/data/treatments'
import { useSeo } from '@/hooks/useSeo'
import { CLINIC, MAP_DIRECTIONS_URL, MAP_EMBED_URL } from '@/lib/clinic'
import { clinicNow, weekday } from '@/lib/dates'
import { getOpenStatus } from '@/lib/hours'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

export default function Contact() {
  useSeo('/contato')
  const status = useMemo(() => getOpenStatus(), [])
  const today = useMemo(() => weekday(clinicNow().date), [])

  return (
    <div data-page="/contato">
      <PageIntro
        label="Contato"
        title={
          <>
            Vamos <em className="text-gold">conversar?</em>
          </>
        }
        description="Tire dúvidas, peça orientações ou agende sua avaliação. Respondemos pelo WhatsApp em horário comercial."
      />

      <section data-scene="drift" className="bg-navy-900 pb-24 text-pearl sm:pb-36" aria-label="Canais de atendimento">
        <div className="site-container">
          <Reveal stagger={0.08} y={40} className="grid gap-4 lg:grid-cols-3">
            <article data-tilt="4" className="contact-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-10 lg:col-span-2">
              <p className="label-caps flex items-center gap-3 text-gold">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </p>
              <a
                href={clinicWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 font-display text-[clamp(2.6rem,7vw,6rem)] leading-none tracking-[-0.02em] transition-colors hover:text-gold-light"
              >
                {CLINIC.whatsappDisplay}
              </a>
              <p className="mt-4 text-pearl/60">Agendamentos, dúvidas e orientações — o jeito mais rápido de falar com a gente.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-10">
                <Button href={clinicWhatsAppUrl()} icon={<WhatsAppIcon className="size-4" />} magnetic>
                  Conversar agora
                </Button>
                <CopyButton value={CLINIC.whatsappDisplay} label="Copiar número" />
                <a
                  href={CLINIC.phoneHref}
                  className="inline-flex items-center gap-2 rounded-full bg-pearl/[0.06] px-4 py-2.5 text-sm font-semibold transition-[background-color,scale] duration-300 hover:bg-pearl/10 active:scale-95"
                >
                  <Phone className="size-4" />
                  Ligar
                </a>
              </div>
            </article>

            <article data-tilt="4" className="contact-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-10">
              <p className="label-caps flex items-center justify-between gap-3 text-gold">
                Horários
                <span className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.58rem]', status.open ? 'bg-success/15 text-success' : 'bg-pearl/[0.06] text-pearl/60')}>
                  <span className={cn('size-1.5 rounded-full', status.open ? 'bg-success' : 'bg-pearl/40')} />
                  {status.open ? 'Aberto agora' : 'Fechado agora'}
                </span>
              </p>
              <ul className="mt-6 grid gap-1">
                {CLINIC.hours.map((h) => {
                  const isToday = (h.days as readonly number[]).includes(today)
                  return (
                    <li key={h.label} className={cn('flex items-center justify-between gap-4 rounded-xl px-3 py-3', isToday && 'bg-pearl/[0.05]')}>
                      <span className={isToday ? 'font-semibold text-pearl' : 'text-pearl/70'}>
                        {h.label}
                        {isToday && <span className="label-caps ml-2 text-[0.55rem] text-gold">hoje</span>}
                      </span>
                      <span className={isToday ? 'text-pearl' : 'text-pearl/55'}>{h.value}</span>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-auto pt-6 text-sm text-pearl/50">{status.label}</p>
            </article>

            <article data-tilt="4" className="contact-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-10">
              <p className="label-caps flex items-center gap-3 text-gold">
                <InstagramIcon className="size-4" /> Instagram
              </p>
              <a
                href={CLINIC.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 font-display text-[clamp(2rem,3.4vw,3rem)] leading-none transition-colors hover:text-gold-light"
              >
                @{CLINIC.instagramHandle}
              </a>
              <p className="mt-4 text-pearl/60">Mais de {CLINIC.stats.cases} transformações publicadas. Acompanhe os casos de perto.</p>
              <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-u mt-auto inline-flex items-center gap-2 pt-8 font-semibold text-gold-light">
                Ver no Instagram <ArrowUpRight className="size-4" />
              </a>
            </article>

            <article data-tilt="4" className="contact-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-10 lg:col-span-2">
              <p className="label-caps flex items-center gap-3 text-gold">
                <MapPin className="size-4" /> Onde estamos
              </p>
              <p className="mt-6 font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-tight">{CLINIC.address || CLINIC.cityState}</p>
              {CLINIC.address && <p className="mt-2 text-pearl/60">{CLINIC.cityState}</p>}
              <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-10">
                <Button href={MAP_DIRECTIONS_URL} variant="outline" magnetic>
                  Como chegar
                </Button>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <MessageForm />
      <MapBlock />
    </div>
  )
}

/** Formulário rápido: monta a mensagem e abre o WhatsApp (nenhum dado fica salvo no site). */
function MessageForm() {
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const text = [
      `Olá, ${CLINIC.name}! Meu nome é ${name.trim() || '(não informado)'}.`,
      topic ? `Tenho interesse em: ${topic}.` : null,
      message.trim() || null,
    ]
      .filter(Boolean)
      .join('\n')
    window.open(clinicWhatsAppUrl(text), '_blank', 'noopener,noreferrer')
  }

  const field = 'w-full rounded-2xl bg-navy-900/[0.05] px-5 py-4 text-navy-900 outline-none ring-1 ring-navy-900/10 transition-[box-shadow,background-color] placeholder:text-navy-900/40 focus:bg-white focus:ring-2 focus:ring-[var(--gold-ink)]'

  return (
    <section data-scene-cover className="bg-pearl py-24 text-navy-900 sm:py-36" aria-labelledby="mensagem-titulo">
      <div className="site-container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <Reveal y={16} className="flex items-center gap-4">
            <span aria-hidden className="h-px w-10 bg-[var(--gold-ink)]" />
            <span className="label-caps text-[var(--gold-ink)]">Mensagem rápida</span>
          </Reveal>
          <SplitReveal id="mensagem-titulo" className="display-l mt-7">
            Conte o que você <em className="text-[var(--gold-ink)]">procura.</em>
          </SplitReveal>
          <Reveal y={20} className="mt-6 max-w-md text-navy-900/65">
            <p>Escreva sua dúvida e toque em enviar: a mensagem abre pronta no WhatsApp da clínica. Nenhum dado fica salvo no site.</p>
          </Reveal>
        </div>
        <Reveal y={40}>
          <form onSubmit={onSubmit} className="grid gap-5">
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Seu nome</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos te chamar?" autoComplete="name" maxLength={80} className={field} />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Tratamento de interesse</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cn(field, 'appearance-none')}>
                <option value="">Selecione (opcional)</option>
                {TREATMENTS.map((t) => (
                  <option key={t.slug} value={t.name}>
                    {t.name}
                  </option>
                ))}
                <option value="Avaliação">Avaliação</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Mensagem</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={600}
                placeholder="Escreva sua dúvida ou o melhor horário para você…"
                className={cn(field, 'resize-none')}
              />
            </label>
            <div className="pt-2">
              <Button type="submit" variant="dark" size="lg" icon={<WhatsAppIcon className="size-4" />}>
                Enviar pelo WhatsApp
              </Button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

/** Mapa só carrega quando a pessoa pede: a página fica leve e nada é enviado ao Google antes disso. */
function MapBlock() {
  const [show, setShow] = useState(false)
  return (
    <section data-scene="field" className="bg-navy-900 py-24 text-pearl sm:py-28" aria-label="Mapa">
      <div className="site-container">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy-800 sm:aspect-[16/7]">
          {show ? (
            // oxlint-disable-next-line react/iframe-missing-sandbox
            <iframe title={`Mapa — ${CLINIC.name}, ${CLINIC.cityState}`} src={MAP_EMBED_URL} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="map-placeholder absolute inset-0 flex flex-col items-center justify-center gap-6 p-8 text-center">
              <MapPin className="size-10 text-gold" strokeWidth={1.4} />
              <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-tight">{CLINIC.address || CLINIC.cityState}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={() => setShow(true)} magnetic>
                  Ver mapa
                </Button>
                <Button href={MAP_DIRECTIONS_URL} variant="outline" magnetic>
                  Como chegar
                </Button>
              </div>
              <p className="max-w-sm text-xs text-pearl/45">O mapa do Google só é carregado quando você toca em “Ver mapa”.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
