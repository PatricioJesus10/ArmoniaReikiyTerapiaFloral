import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site";
import { INSTAGRAM } from "@/components/site";

export const Route = createFileRoute("/redes")({
  component: SocialPage,
});

function SocialPage() {
  return (
    <>
      <PageHero
        eyebrow="Conecta con Armonía"
        title="Redes y novedades"
        text="Conoce más sobre las sesiones, los espacios de bienestar y las novedades de temporada."
      />
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Instagram
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold">
            Armonía Reiki y Terapia Floral
          </h2>
          <p className="mt-3 text-muted-foreground">
            Sígueme para ver información y novedades de las terapias.
          </p>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noreferrer"
            className="bg-aurora-deep mt-6 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground"
          >
            Abrir Instagram
          </a>
        </div>
      </section>
    </>
  );
}
