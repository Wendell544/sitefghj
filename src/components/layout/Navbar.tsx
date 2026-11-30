import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { CalendarDays, Clock, MapPin, Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { NAV_LINKS } from '@/components/layout/nav-links'
import { EASE_LUX } from '@/components/effects/Reveal'
import { CLINIC } from '@/lib/clinic'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const close = () => setOpen(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    setHidden(y > 420 && y > prev + 4)
    if (y < prev - 4) setHidden(false)
  })

  // Trava a rolagem com o menu aberto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hidden && !open ? '-110%' : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_LUX }}
        className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]"
      >
        <div
          className={cn(
            'transition-all duration-500',
            scrolled || open
              ? 'glass border-b border-gold/15 shadow-[0_18px_50px_-30px_rgb(0_0_0/0.9)]'
              : 'border-b border-transparent',
          )}
        >
          <nav className="container-lux flex h-[72px] items-center justify-between gap-6 lg:h-20" aria-label="Principal">
            <Link to="/" onClick={close} aria-label="Dental Clin — página inicial" className="relative z-10 shrink-0">
              <Logo size="sm" className="lg:hidden" />
              <Logo size="md" className="hidden lg:inline-flex" />
            </Link>

            {/* Pílula que "desliza" atrás do link sob o mouse (micro-interação estilo Linear) */}
            <ul className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
              {NAV_LINKS.map((link) => (
                <li key={link.to} onMouseEnter={() => setHovered(link.to)}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'relative isolate block rounded-full px-4 py-2 text-[13.5px] font-semibold tracking-wide transition-colors duration-300 ease-lux active:scale-[0.97]',
                        isActive ? 'text-gold-light' : 'text-pearl/75 hover:text-pearl',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {hovered === link.to && (
                          <motion.span
                            layoutId="nav-hover"
                            className="absolute inset-0 -z-10 rounded-full bg-white/[0.06] ring-1 ring-gold/20"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          />
                        )}
                        {link.label}
                        {isActive && (
                          <motion.span
                            layoutId="nav-underline"
                            className="absolute inset-x-4 -bottom-0.5 h-px bg-gold-gradient shadow-[0_0_10px_rgb(201_168_106/0.8)]"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              <Button asChild size="sm" className="hidden h-10 px-5 sm:inline-flex">
                <Link to="/agendamento" onClick={close}>
                  <CalendarDays />
                  Agendar avaliação
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Fechar menu' : 'Abrir menu'}
                className="relative z-10 grid size-11 place-items-center rounded-full border border-gold/30 bg-white/[0.03] text-pearl transition hover:border-gold lg:hidden"
              >
                <AnimatePresence initial={false} mode="wait">
                  <motion.span
                    key={open ? 'x' : 'menu'}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {open ? <X className="size-5" /> : <Menu className="size-5" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-navy-950/97 px-6 pb-10 pt-28 backdrop-blur-xl lg:hidden"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgb(201_168_106/0.14),transparent_70%)]"
            />
            <ul className="relative flex flex-col">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.55, delay: 0.06 * i + 0.08, ease: EASE_LUX }}
                  className="border-b border-gold/10"
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        'flex items-baseline justify-between py-4 font-display text-[2.4rem] font-medium leading-none transition-[color,scale] duration-500 ease-lux active:scale-[0.98]',
                        isActive ? 'text-gold-gradient italic' : 'text-pearl',
                      )
                    }
                  >
                    {link.label}
                    <span className="font-sans text-xs font-semibold tracking-[0.3em] text-gold/60">0{i + 1}</span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: EASE_LUX }}
              className="relative mt-8 flex flex-col gap-3"
            >
              <Button asChild size="lg">
                <Link to="/agendamento" onClick={close}>
                  <CalendarDays />
                  Agendar avaliação
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer" onClick={close}>
                  <WhatsAppIcon className="size-4" />
                  {CLINIC.whatsappDisplay}
                </a>
              </Button>
              <div className="mt-6 grid gap-3 text-sm text-muted-foreground">
                <a
                  href={CLINIC.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 hover:text-gold-light"
                >
                  <InstagramIcon className="size-4 text-gold" />@{CLINIC.instagramHandle}
                </a>
                <span className="inline-flex items-center gap-3">
                  <MapPin className="size-4 text-gold" />
                  {CLINIC.cityState}
                </span>
                <span className="inline-flex items-center gap-3">
                  <Clock className="size-4 text-gold" />
                  Seg–Sex 08h–18h · Sáb 08h–12h
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
