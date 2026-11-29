import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'
import { PublicLayout } from '@/components/layout/PublicLayout'
import Home from '@/pages/Home'
import Treatments from '@/pages/Treatments'
import Results from '@/pages/Results'
import About from '@/pages/About'
import Contact from '@/pages/Contact'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="tratamentos" element={<Treatments />} />
            <Route path="resultados" element={<Results />} />
            <Route path="sobre" element={<About />} />
            <Route path="contato" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <Toaster />
      </MotionConfig>
    </BrowserRouter>
  )
}
