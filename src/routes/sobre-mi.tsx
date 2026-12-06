import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Reveal } from "@/components/site";
import {
  BOOKING_HOURS,
  BUSINESS_ADDRESS,
} from "@/data/services";
import { useSiteData } from "@/site/site-data";
import founderImage from "@/assets/jessica-conejero-armonia.jpeg";
import welcomeImage from "@/assets/armonia-bienvenida.jpg";

export const Route = createFileRoute("/sobre-mi")({
  component: AboutPage,
});

const therapies = [
  {
    title: "Terapia Floral",
    description:
      "Fórmulas personalizadas orientadas a armonizar las emociones, gestionar el estrés y acompañar procesos personales desde el equilibrio interior.",
  },
  {
    title: "Reiki",
    description:
      "Canalización de energía vital para promover la relajación profunda, desbloquear tensiones físicas o emocionales y restaurar tu vitalidad.",
  },
  {
    title: "Masajes de Bienestar",
    description:
      "Sesiones enfocadas en el alivio corporal, el descanso y la renovación física y mental.",
  },
];

function AboutPage() {
  const { content } = useSiteData();

  return (
    <>
      <PageHero
        eyebrow="Bienestar y autocuidado"
        title={content.about_hero_title}
        text={content.about_hero_description}
      />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14 md:py-24">
        <Reveal>
          <div className="bg-aurora rounded-[2rem] p-3 shadow-soft">
            <img
              src={founderImage}
              alt="Jessica Conejero, fundadora de Armonía Reiki y Terapias Florales."
              loading="lazy"
              className="mx-auto h-auto w-full rounded-[1.5rem]"
            />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Fundadora de Armonía
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold text-primary md:text-5xl">
            Jessica Conejero
          </h2>
          <p className="mt-2 text-lg font-semibold text-secondary-foreground">
            Reiki y Terapias Florales
          </p>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Mi propósito es ofrecerte un espacio de pausa, contención y
            bienestar integral donde puedas reconectar contigo mismo. A través
            de un acompañamiento cercano y personalizado en Puente Alto, integro
            distintas herramientas de sanación natural para ayudarte a liberar
            tensiones, equilibrar tu energía y recuperar la calma en tu día a
            día.
          </p>
          <Link
            to="/cotizar"
            search={{ servicio: undefined }}
            className="bg-aurora-deep mt-7 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Conversemos sobre tu sesión
          </Link>
        </Reveal>
      </section>

      <section className="bg-muted/60 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Acompañamiento personalizado
            </p>
            <h2 className="mt-3 text-center font-display text-4xl font-semibold text-primary md:text-5xl">
              ¿Cómo trabajamos juntos?
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {therapies.map((therapy, index) => (
              <Reveal key={therapy.title} delay={index * 100}>
                <article className="h-full rounded-3xl border border-border bg-card p-7 shadow-soft transition-transform duration-300 hover:-translate-y-1">
                  <div className="bg-aurora-deep mb-5 h-1.5 w-12 rounded-full" />
                  <h3 className="font-display text-2xl font-semibold text-primary">
                    {therapy.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {therapy.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
        <Reveal>
          <div className="rounded-3xl bg-card p-7 shadow-soft sm:p-9">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Un espacio hecho para ti
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-primary md:text-4xl">
              Cada sesión respeta tu ritmo
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Cada sesión está pensada a tu medida, respetando tus tiempos y
              necesidades. Todas nuestras prácticas son terapias
              complementarias enfocadas en el bienestar integral y no reemplazan
              la atención ni los tratamientos médicos.
            </p>
            <div className="mt-7 border-t border-border pt-5">
              <h3 className="font-semibold text-primary">Atención en Puente Alto</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {content.booking_hours || BOOKING_HOURS}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {content.business_address || BUSINESS_ADDRESS}
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <img
            src={content.home_welcome_image_url || welcomeImage}
            alt="Bienvenida a Armonía, Reiki y Terapias Florales."
            loading="lazy"
            className="mx-auto w-full max-w-lg rounded-[2rem] shadow-soft"
          />
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
