import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from '@/components/ui/lazy-toaster'
import { PageLoader } from '@/components/layout/PageLoader'
import { SiteLayout } from '@/site/layout/SiteLayout'
import { AboutPage, BookingPage, ContactPage, ResultsPage, TreatmentsPage } from '@/site/routes'
import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'

const AdminRoutes = lazy(() => import('@/admin/AdminRoutes'))

/** "/" na Vercel/Netlify · "/sitefghj" no GitHub Pages */
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="tratamentos" element={<TreatmentsPage />} />
          <Route path="resultados" element={<ResultsPage />} />
          <Route path="sobre" element={<AboutPage />} />
          <Route path="contato" element={<ContactPage />} />
          <Route path="agendamento" element={<BookingPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="admin/*"
          element={
            <Suspense fallback={<PageLoader label="Abrindo o painel…" />}>
              <AdminRoutes />
            </Suspense>
          }
        />
      </Routes>
      <Toaster />
    </BrowserRouter>
  )
}
