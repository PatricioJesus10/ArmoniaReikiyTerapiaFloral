import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site";
import { BOOKING_HOURS, BUSINESS_ADDRESS } from "@/data/services";
import { useSiteData } from "@/site/site-data";
import welcomeImage from "@/assets/armonia-bienvenida.jpg";

export const Route = createFileRoute("/sobre-mi")({
  component: AboutPage,
});

function AboutPage() {
  const { content } = useSiteData();

  return (
    <>
      <PageHero
        eyebrow="Bienestar y autocuidado"
        title={content.about_hero_title}
        text={content.about_hero_description}
      />
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-16 md:grid-cols-2">
        <img
          src={content.home_welcome_image_url || welcomeImage}
          alt="Bienvenida a Armonía, Reiki y Terapias Florales"
          loading="lazy"
          className="mx-auto w-full max-w-md rounded-3xl shadow-soft"
        />
        <div>
          <h2 className="font-display text-3xl font-semibold text-primary">
            Regálate un momento para ti
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Cada atención comienza con una conversación para conocer lo que
            buscas. Las sesiones son complementarias y no sustituyen la atención
            ni las indicaciones de profesionales de salud.
          </p>
          <p className="mt-5 font-semibold">Horarios</p>
          <p className="mt-1 text-muted-foreground">{content.booking_hours || BOOKING_HOURS}</p>
          <p className="mt-4 text-muted-foreground">{content.business_address || BUSINESS_ADDRESS}</p>
        </div>
      </section>
    </>
  );
}
