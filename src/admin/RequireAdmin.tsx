import { Navigate, Outlet, useLocation } from 'react-router'
import { LogOut, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/Logo'
import { PageLoader } from '@/components/layout/PageLoader'
import { useAuth } from '@/admin/AuthProvider'

/** Só deixa passar usuários logados com papel "admin" (tabela user_roles). */
export function RequireAdmin() {
  const { status, isAdmin, user, signOut } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader label="Verificando acesso…" />
  if (status === 'signed-out') return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />
  if (!isAdmin) {
    return (
      <div className="grid min-h-dvh place-items-center px-6">
        <div className="border-gold-gradient flex max-w-md flex-col items-center rounded-[1.75rem] bg-navy-800/60 p-10 text-center">
          <Logo size="sm" />
          <ShieldAlert className="mt-8 size-10 text-warning" strokeWidth={1.5} />
          <h1 className="mt-4 font-display text-3xl font-semibold text-pearl">Acesso restrito</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            A conta <span className="text-pearl">{user?.email}</span> não tem permissão de administrador. Peça ao
            responsável para conceder o papel <code className="text-gold-light">admin</code> na tabela{' '}
            <code className="text-gold-light">user_roles</code>.
          </p>
          <Button variant="outline" className="mt-7" onClick={() => void signOut()}>
            <LogOut />
            Sair e entrar com outra conta
          </Button>
        </div>
      </div>
    )
  }
  return <Outlet />
}
