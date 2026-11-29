import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/lazy-toaster'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { PageLoader } from '@/components/layout/PageLoader'
import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'

// Páginas internas carregadas sob demanda (a página inicial abre mais rápido no celular)
const Treatments = lazy(() => import('@/pages/Treatments'))
const Results = lazy(() => import('@/pages/Results'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))
const Booking = lazy(() => import('@/pages/Booking'))
const AdminRoutes = lazy(() => import('@/admin/AdminRoutes'))

/** "/" na Vercel/Netlify · "/sitefghj" no GitHub Pages */
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="tratamentos" element={<Treatments />} />
            <Route path="resultados" element={<Results />} />
            <Route path="sobre" element={<About />} />
            <Route path="contato" element={<Contact />} />
            <Route path="agendamento" element={<Booking />} />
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
      </MotionConfig>
    </BrowserRouter>
  )
}
