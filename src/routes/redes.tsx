import { createFileRoute, Link } from "@tanstack/react-router";
import {
  INSTAGRAM,
  InstagramIcon,
  PageHero,
} from "@/components/site";
import { formatCLP } from "@/data/services";
import { useSiteData } from "@/site/site-data";

export const Route = createFileRoute("/redes")({
  component: SocialPage,
});

const instagramTopics = [
  {
    number: "01",
    title: "Conoce las terapias",
    text: "Información sencilla sobre Reiki, terapia floral y masajes de bienestar.",
  },
  {
    number: "02",
    title: "Ideas para tu autocuidado",
    text: "Inspiración para hacer una pausa, descansar y conectar contigo en tu día a día.",
  },
  {
    number: "03",
    title: "Novedades de Armonía",
    text: "Revisa las publicaciones y novedades compartidas en el perfil.",
  },
];

function SocialPage() {
  const { services } = useSiteData();

  return (
    <>
      <PageHero
        eyebrow="Conecta con Armonía"
        title="Redes y novedades"
        text="Un espacio para conocer las terapias, encontrar inspiración para tu bienestar y estar al tanto de las novedades."
      />

      <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
        <div className="grid items-center gap-8 rounded-3xl border border-primary/15 bg-card p-7 shadow-soft sm:p-10 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-white shadow-soft md:mx-0">
            <InstagramIcon className="h-10 w-10" />
          </div>
          <div className="text-center md:text-left">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Instagram
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              Armonía Reiki y Terapia Floral
            </h2>
            <p className="mt-3 text-muted-foreground">
              Sígueme para descubrir más sobre las sesiones y las novedades de
              Armonía.
            </p>
          </div>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:scale-105"
          >
            <InstagramIcon className="h-5 w-5" />
            Visitar Instagram
          </a>
        </div>

        <div className="mt-14">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Un poco de Armonía
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              ¿Qué encontrarás en las redes?
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {instagramTopics.map((topic) => (
              <article
                key={topic.number}
                className="rounded-3xl border border-border bg-card p-6 shadow-soft transition-transform hover:-translate-y-1"
              >
                <p className="font-display text-3xl text-primary/60">
                  {topic.number}
                </p>
                <h3 className="mt-4 font-display text-2xl font-semibold">
                  {topic.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {topic.text}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Terapias
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                Encuentra tu próxima pausa
              </h2>
            </div>
            <Link
              to="/servicios"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Ver todos los servicios
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-display text-xl font-semibold">
                    {service.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {service.short}
                  </p>
                  <p className="mt-2 font-semibold text-primary">
                    {formatCLP(service.priceCLP)}
                  </p>
                </div>
                <Link
                  to="/cotizar"
                  search={{ servicio: service.id }}
                  className="inline-flex shrink-0 justify-center rounded-full border border-primary/30 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
                >
                  Cotizar
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
