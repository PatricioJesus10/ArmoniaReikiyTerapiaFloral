import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Reveal } from "@/components/site";
import {
  formatCLP,
} from "@/data/services";
import { useSiteData } from "@/site/site-data";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios y valores · Armonía" },
      {
        name: "description",
        content:
          "Conoce las sesiones de Reiki, terapia floral y masajes de Armonía, sus valores y duración.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { services, content } = useSiteData();

  return (
    <>
      <PageHero
        eyebrow="Reiki · Terapias Florales · Masajes"
        title={content.services_hero_title}
        text={content.services_hero_description}
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={index * 80}>
              <article className="h-full overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <img
                  src={service.image}
                  alt={service.name}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">
                      {service.name}
                    </h2>
                    <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
                      {service.durationMinutes} min
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                  <ul className="mt-5 grid gap-2 text-sm text-muted-foreground">
                    {service.includes.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="font-bold text-primary" aria-hidden="true">
                          ✓
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                    <p className="font-display text-3xl font-semibold text-primary">
                      {formatCLP(service.priceCLP)}
                    </p>
                    <Link
                      to="/cotizar"
                      search={{ servicio: service.id }}
                      className="bg-aurora-deep rounded-full px-5 py-3 text-center text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-105"
                    >
                      Solicitar cotización
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-aurora py-14">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <h2 className="font-display text-3xl font-semibold text-primary">
            Atención con reserva previa
          </h2>
          <p className="mt-3 text-muted-foreground">{content.booking_hours}</p>
          <p className="mt-2 text-sm text-muted-foreground">{content.business_address}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Los valores se muestran en pesos chilenos. La fecha y hora se
            confirman contigo después de recibir la solicitud.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}