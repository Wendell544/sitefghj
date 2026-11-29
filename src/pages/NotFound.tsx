import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { PageHero } from '@/components/layout/PageHero'
import { GoldItalic } from '@/components/layout/SectionHeading'
import { useSeo } from '@/hooks/useSeo'

export default function NotFound() {
  useSeo({ title: 'Página não encontrada | Dental Clin', description: 'A página procurada não existe.', noindex: true })
  return (
    <PageHero
      eyebrow="Erro 404"
      title={
        <>
          Esta página <GoldItalic>não existe</GoldItalic>
        </>
      }
      description="O endereço pode ter mudado. Que tal voltar para o início ou agendar sua avaliação?"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/">Voltar ao início</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/agendamento">Agendar avaliação</Link>
        </Button>
      </div>
    </PageHero>
  )
}
