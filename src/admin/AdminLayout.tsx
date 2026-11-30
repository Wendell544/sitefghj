import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { CalendarDays, CalendarX, ExternalLink, FlaskConical, LogOut, Receipt, Search, Stethoscope } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { PageLoader } from '@/components/layout/PageLoader'
import { useAuth } from '@/admin/AuthProvider'
import { CommandPalette } from '@/admin/components/CommandPalette'
import { useSeo } from '@/hooks/useSeo'
import { isDemoMode } from '@/lib/api'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/admin', label: 'Agenda', icon: CalendarDays, end: true },
  { to: '/admin/bloqueios', label: 'Bloqueios', icon: CalendarX },
  { to: '/admin/procedimentos', label: 'Procedimentos', icon: Stethoscope },
  { to: '/admin/comandas', label: 'Comandas', icon: Receipt },
]

export function AdminLayout() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [paletteOpen, setPaletteOpen] = useState(false)
  useSeo({ title: 'Painel administrativo | Dental Clin', description: 'Área restrita da Dental Clin.', noindex: true })

  // Atalhos: ⌘K / Ctrl+K em qualquer lugar; "/" quando não estiver digitando
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]')
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh bg-navy-950/40 lg:pl-72">
      {/* Barra lateral (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-gold/12 bg-navy-950/90 px-5 py-7 backdrop-blur-xl lg:flex">
        <Link to="/admin" className="px-2">
          <Logo size="sm" />
        </Link>
        <p className="mt-2 px-2 text-[10px] font-bold uppercase tracking-[0.3em] text-gold/70">Painel da clínica</p>
        {isDemoMode && <DemoBadge className="mx-2 mt-5" />}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="group mx-1 mt-6 flex items-center gap-3 rounded-xl border border-gold/20 bg-white/[0.03] px-3.5 py-2.5 text-left text-sm text-pearl/55 transition-[border-color,color,scale] duration-500 ease-lux hover:border-gold/50 hover:text-pearl active:scale-[0.98]"
        >
          <Search className="size-4 text-gold" />
          <span className="flex-1">Buscar ou executar…</span>
          <kbd className="rounded-md border border-gold/25 px-1.5 py-0.5 text-[10px] font-semibold text-pearl/50">Ctrl K</kbd>
        </button>
        <nav className="mt-5 grid gap-1" aria-label="Painel">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-xl px-4 py-3 text-[14.5px] font-semibold transition-[color,scale] duration-500 ease-lux active:scale-[0.98]',
                  isActive ? 'text-navy' : 'text-pearl/70 hover:bg-white/[0.04] hover:text-pearl',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav"
                      className="absolute inset-0 rounded-xl bg-gold-gradient shadow-[0_10px_30px_-12px_rgb(201_168_106/0.8)]"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <Icon className="relative size-[18px]" />
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto grid gap-2 border-t border-gold/10 pt-5">
          <p className="truncate px-2 text-xs text-muted-foreground" title={user?.email ?? ''}>
            {user?.email}
          </p>
          <Link to="/" className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm text-pearl/70 hover:text-gold-light">
            <ExternalLink className="size-4" />
            Ver site
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center gap-2 rounded-xl px-2 py-2 text-left text-sm text-pearl/70 hover:text-destructive"
          >
            <LogOut className="size-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Topo (celular/tablet) */}
      <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold/12 px-4 lg:hidden">
        <Link to="/admin">
          <Logo size="sm" showTagline={false} />
        </Link>
        <div className="flex items-center gap-2">
          {isDemoMode && <DemoBadge compact />}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Buscar ou executar"
            className="grid size-10 place-items-center rounded-full border border-gold/25 text-pearl/80 transition-[scale] duration-300 active:scale-[0.94]"
          >
            <Search className="size-4" />
          </button>
          <Link to="/" aria-label="Ver site" className="grid size-10 place-items-center rounded-full border border-gold/25 text-pearl/80">
            <ExternalLink className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            aria-label="Sair"
            className="grid size-10 place-items-center rounded-full border border-gold/25 text-pearl/80"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:px-10 lg:pb-16">
        <Suspense fallback={<PageLoader />}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </Suspense>
      </main>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Abas inferiores (celular/tablet) */}
      <nav
        aria-label="Painel"
        className="glass fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-gold/12 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-[color,scale] duration-300 active:scale-95',
                isActive ? 'text-gold-light' : 'text-pearl/55',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('grid h-7 w-12 place-items-center rounded-full transition-colors', isActive && 'bg-gold/15')}>
                  <Icon className="size-[18px]" />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function DemoBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      title="Sem Supabase configurado: os dados ficam salvos apenas neste navegador."
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 font-semibold text-warning',
        compact ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px]',
        className,
      )}
    >
      <FlaskConical className="size-3.5" />
      {compact ? 'Demo' : 'Modo demonstração'}
    </span>
  )
}
