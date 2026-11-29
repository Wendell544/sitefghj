import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StaggerGroup, StaggerItem, Reveal } from '@/components/effects/Reveal'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { TreatmentCard } from '@/components/TreatmentCard'
import { TREATMENTS } from '@/data/treatments'

export function FeaturedTreatments() {
  const featured = TREATMENTS.filter((t) => t.featured)
  return (
    <section className="relative overflow-x-clip py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="Tratamentos"
          title={
            <>
              Excelência em cada <GoldItalic>detalhe</GoldItalic> do seu sorriso
            </>
          }
          description="Da prevenção à transformação estética completa, cada tratamento é planejado de forma individual, unindo técnica, arte e cuidado humano."
        />
        <StaggerGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4" stagger={0.1}>
          {featured.map((t, i) => (
            <StaggerItem key={t.slug} className="h-full">
              <TreatmentCard treatment={t} index={i}>
                <Link
                  to={`/tratamentos#${t.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gold-light transition hover:gap-3"
                >
                  Saiba mais <ArrowUpRight className="size-4" />
                </Link>
              </TreatmentCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
        <Reveal className="mt-12 flex justify-center">
          <Button asChild variant="outline" size="lg">
            <Link to="/tratamentos">
              Ver todos os tratamentos <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
