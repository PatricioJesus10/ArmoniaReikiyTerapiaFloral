import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, Reveal, WhatsIcon, logo, wa } from "@/components/site";
import summerOffer from "@/assets/verano-2026.jpg";
import welcomeImage from "@/assets/armonia-bienvenida.jpg";
import { formatCLP } from "@/data/services";
import { useSiteData } from "@/site/site-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Armonía · Reiki y Terapias Florales | Jessica Conejero" },
      { name: "description", content: "Sesiones de Reiki Japonés, terapias florales y bienestar integral. Cotiza tu sesión y conversa por WhatsApp." },
      { property: "og:title", content: "Armonía · Reiki y Terapias Florales" },
      { property: "og:description", content: "Bienestar integral y conexión interior. Armonía para cuerpo, mente y alma." },
    ],
  }),
  component: Index,
});

const benefits = [
  { t: "Reduce el estrés", d: "Calma la mente y disminuye la ansiedad del día a día." },
  { t: "Mejora el descanso", d: "Favorece un sueño más profundo y reparador." },
  { t: "Equilibrio emocional", d: "Te ayuda a soltar emociones y a reencontrarte." },
  { t: "Bienestar físico", d: "Libera tensiones acumuladas en el cuerpo." },
  { t: "Autoconocimiento", d: "Abre espacio para escucharte y conectar contigo." },
  { t: "Energía renovada", d: "Sales con una sensación de ligereza y vitalidad." },
];
const steps = [
  { n: "01", t: "Conversamos", d: "Me cuentas cómo te sientes y qué buscas." },
  { n: "02", t: "Preparamos el espacio", d: "Un ambiente tranquilo, con aromas y música suave." },
  { n: "03", t: "La sesión", d: "Te recuestas vestida y solo te dejas llevar." },
  { n: "04", t: "Integración", d: "Compartimos lo vivido y te llevas recomendaciones." },
];
const principles = ["Solo por hoy, no te enojes.", "Solo por hoy, no te preocupes.", "Solo por hoy, sé agradecida.", "Solo por hoy, trabaja con honestidad.", "Solo por hoy, sé amable con todos los seres."];
const faqs = [
  { q: "¿Necesito alguna preparación?", a: "Solo ven con ropa cómoda y la disposición de regalarte un momento para ti. Evita comidas pesadas justo antes." },
  { q: "¿El Reiki a distancia funciona igual?", a: "Sí, la sesión a distancia se realiza en un horario acordado mientras descansas en tu hogar." },
  { q: "¿Cuántas sesiones necesito?", a: "Depende de cada persona; en la primera conversación vemos juntas lo que te hace sentido." },
  { q: "¿Reemplaza un tratamiento médico?", a: "No. Es una terapia complementaria que acompaña, nunca sustituye, la atención de salud." },
  { q: "¿Qué se siente durante una sesión?", a: "Cada experiencia es distinta: calor en las manos, hormigueo, sueño o simplemente mucha tranquilidad." },
];

function Index() {
  const { services, content } = useSiteData();

  return (
    <>
      <section className="bg-aurora relative overflow-hidden">
        <div className="absolute -left-20 top-10 h-80 w-80 animate-breathe rounded-full bg-primary/20 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <div className="animate-rise relative">
            <p className="mb-4 inline-block rounded-full bg-card px-4 py-1 text-sm font-semibold text-secondary-foreground">Reiki · Terapias Florales · Bienestar</p>
            <h1 className="font-display text-5xl font-semibold leading-tight text-primary md:text-7xl">
              <em className="text-gradient">{content.home_hero_title}</em>
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              {content.home_hero_description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/cotizar" search={{ servicio: undefined }} className="bg-aurora-deep rounded-full px-7 py-3 font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-105">Cotizar mi sesión</Link>
              <Link to="/servicios" className="rounded-full border border-primary/30 bg-card px-7 py-3 font-semibold text-primary transition-transform hover:scale-105">Ver servicios</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-sm">
            <div className="absolute -inset-6 animate-spin-slow rounded-full border-2 border-dashed border-primary/25" />
            <div className="absolute inset-0 animate-breathe rounded-full bg-primary/20 blur-3xl" />
            <img src={logo} alt="Armonía, Reiki y Terapias Florales" fetchPriority="high" className="animate-float relative h-full w-full rounded-full shadow-soft" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Reveal>
            <h2 className="text-gradient font-display text-5xl font-semibold">¿Qué es el Reiki?</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Reiki es una palabra japonesa que une <strong>Rei</strong> (energía universal) y <strong>Ki</strong> (energía vital).
              Es una práctica creada por Mikao Usui a comienzos del siglo XX que, mediante la imposición suave de manos, invita
              a un estado de relajación profunda donde el cuerpo y la mente encuentran su propio equilibrio.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Es una terapia complementaria, segura y no invasiva, apta para todas las edades. No reemplaza la atención médica: la acompaña.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <img src={services[0].image} alt="Sesión de Reiki" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-soft" />
          </Reveal>
        </div>
      </section>

      <section className="bg-muted/60 py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal><h2 className="text-center font-display text-5xl font-semibold text-primary">Beneficios</h2></Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b, i) => (
              <Reveal key={b.t} delay={i * 90}>
                <div className="group h-full rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-soft">
                  <div className="bg-aurora-deep mb-3 h-1.5 w-10 rounded-full transition-all duration-500 group-hover:w-24" />
                  <h3 className="font-display text-2xl font-semibold">{b.t}</h3>
                  <p className="mt-1 text-muted-foreground">{b.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal><h2 className="text-center font-display text-5xl font-semibold text-primary">Lo que hago</h2></Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.name} delay={i * 120}>
              <Link to="/cotizar" search={{ servicio: s.id }} className="group block overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <div className="overflow-hidden"><img src={s.image} alt={s.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
                <div className="p-6">
                  <h3 className="font-display text-2xl font-semibold">{s.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.short}</p>
                  <p className="mt-4 font-semibold text-primary">{formatCLP(s.priceCLP)}</p>
                  <p className="mt-2 text-sm font-semibold text-primary">Cotizar este servicio →</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-aurora py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <Reveal>
              <img
              src={content.home_welcome_image_url || welcomeImage}
              alt="Bienvenida a Armonía, Reiki y Terapias Florales"
              loading="lazy"
              className="mx-auto w-full max-w-md rounded-3xl shadow-soft"
            />
          </Reveal>
          <Reveal delay={120}>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-primary">
              Temporada de verano 2026
            </p>
            <h2 className="font-display text-4xl font-semibold text-primary">
              {content.home_welcome_title}
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
            {content.home_welcome_description}
            </p>
            <Link
              to="/servicios"
              className="bg-aurora-deep mt-6 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft"
            >
              Ver servicios y valores
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20">
        <Reveal>
          <img
            src={content.home_offer_image_url || summerOffer}
            alt="Servicios y valores de verano 2026 de Armonía"
            loading="lazy"
            className="mx-auto max-h-[52rem] w-auto max-w-full rounded-3xl shadow-soft"
          />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Afiche de temporada 2026. Los cupos promocionales de diciembre son
            limitados y están sujetos a confirmación.
          </p>
        </Reveal>
      </section>

      <section className="bg-aurora py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal><h2 className="text-center font-display text-5xl font-semibold text-primary">¿Cómo es una sesión?</h2></Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary/30 bg-card font-display text-3xl font-semibold text-primary shadow-soft">{s.n}</div>
                <h3 className="mt-4 font-display text-2xl font-semibold">{s.t}</h3>
                <p className="mt-1 text-muted-foreground">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <Reveal><h2 className="font-display text-5xl font-semibold text-primary">Los 5 principios del Reiki</h2>
          <p className="mt-3 text-muted-foreground">Una guía sencilla para vivir cada día con más calma.</p></Reveal>
        <ol className="mt-10 grid gap-3">
          {principles.map((p, i) => (
            <Reveal key={p} delay={i * 100}>
              <li className="rounded-2xl border border-border bg-card px-6 py-4 font-display text-2xl italic text-foreground">{p}</li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-24">
        <Reveal><h2 className="text-center font-display text-5xl font-semibold text-primary">Preguntas frecuentes</h2></Reveal>
        <div className="mt-10 grid gap-3">
          {faqs.map((f, i) => (
            <Reveal key={f.q} delay={i * 80}>
              <details className="group rounded-2xl border border-border bg-card p-5 transition-shadow open:shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}<span className="shrink-0 text-primary transition-transform duration-300 group-open:rotate-45">＋</span>
                </summary>
                <p className="mt-3 text-muted-foreground">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-center text-muted-foreground">
          ¿Otra duda? <a href={wa("Hola Jessica, tengo una pregunta 🌿")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline"><WhatsIcon className="h-4 w-4 text-whatsapp" />Pregúntame por WhatsApp</a>
        </p>
      </section>
      <CtaBand />
    </>
  );
}
