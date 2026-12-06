import {Link , useRouterState } from "@tanstack/react-router";
import { useEffect , useRef, useState, type ReactNode } from "react";
import logo from "@/assets/armonia_logo.png";
import { useAuth } from "@/auth/auth-provider";
import { SiteDataProvider, useSiteData } from "@/site/site-data";
import { services } from "@/data/services";

export const WHATSAPP =  "56965698629";
export const INSTAGRAM = "https://www.instagram.com/armoniareikiyterapiafloral/";
export const wa = (text: string) => 
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export { logo };
export { services };

const nav = [
    {to: "/", label: "Inicio"},
    {to: "/sobre-mi", label: "Sobre mi" },
    {to: "/servicios", label: "Servicios" },
    {to: "/redes", label: "Redes" },
    {to: "/cotizar", label: "Cotizar" },
] as const;



export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteDataProvider>
      <SiteLayoutContent>{children}</SiteLayoutContent>
    </SiteDataProvider>
  );
}

function SiteLayoutContent({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { error: siteDataError } = useSiteData();
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Intro />
      <Header />
      {siteDataError && (
        <p role="alert" className="bg-destructive/10 px-5 py-3 text-center text-sm text-destructive">
          No se pudo cargar el contenido actualizado: {siteDataError}
        </p>
      )}
      <main key={path} className="page-in">{children}</main>
      <Footer />
      <div role="group" aria-label="Redes de contacto" className="fixed bottom-6 right-5 z-50 flex items-center gap-3 sm:right-6">
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noreferrer"
          aria-label="Visitar Instagram de Armonía"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-white shadow-soft transition-transform hover:scale-110"
        >
          <InstagramIcon className="h-7 w-7" />
        </a>
        <a href={wa("Hola Jessica, quisiera hacer una consulta 🌸")} target="_blank" rel="noreferrer" aria-label="Escribir por WhatsApp"
          className="animate-pulse-ring flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-soft transition-transform hover:scale-110">
          <WhatsIcon className="h-7 w-7" />
        </a>
      </div>
    </div>
  );
}

function Intro() {
  return (
    <div aria-hidden="true" className="intro bg-aurora fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6">
      <img src={logo} alt="" className="intro-logo h-40 w-40 rounded-full shadow-soft" />
      <p className="intro-text font-display text-3xl font-semibold uppercase text-primary">Armonía</p>
    </div>
  );
}

function Header() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 md:flex md:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img src={logo} alt="Logo Armonía" className="h-11 w-11 shrink-0 rounded-full" />
          <span className="text-gradient truncate font-display text-2xl font-semibold">Armonía</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2 md:order-last">
          {(user?.app_metadata.role === "admin" ||
            user?.app_metadata.role === "owner") && (
            <Link
              to="/administracion"
              className="hidden shrink-0 rounded-full border border-primary/30 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary sm:inline-flex"
            >
              Administrar
            </Link>
          )}
          <Link
            to="/cuenta"
            search={{ siguiente: undefined, servicio: undefined }}
            className="shrink-0 rounded-full border border-primary/30 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary sm:px-5"
          >
            {user ? "Mi cuenta" : "Ingresar"}
          </Link>
          <Link
            to="/cotizar"
            search={{ servicio: undefined }}
            className="bg-aurora-deep shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-90 sm:px-5"
          >
            Cotizar
          </Link>
        </div>
        <nav className="col-span-2 -mx-1 flex gap-1 overflow-x-auto text-sm font-semibold text-muted-foreground md:mx-0">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
              className="shrink-0 rounded-full px-4 py-2 transition-colors hover:text-primary"
              activeProps={{ className: "bg-secondary text-secondary-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-aurora mt-0 border-t border-border py-14 text-center text-sm text-muted-foreground">
      <img src={logo} alt="" className="mx-auto h-16 w-16 rounded-full shadow-soft" />
      <p className="text-gradient mt-4 font-display text-2xl italic">Conecta contigo… vive en armonía.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-5 font-semibold">
        {nav.map((n) => <Link key={n.to} to={n.to} className="hover:text-primary">{n.label}</Link>)}
      </div>
      <div className="mt-6 flex justify-center gap-5">
        <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram de Armonía" className="text-primary transition-transform hover:scale-110">
          <InstagramIcon className="h-6 w-6" />
        </a>
        <a href={wa("Hola Jessica 🌸")} target="_blank" rel="noreferrer" aria-label="WhatsApp de Armonía" className="text-whatsapp transition-transform hover:scale-110">
          <WhatsIcon className="h-6 w-6" />
        </a>
      </div>
      <p className="mt-5">© {new Date().getFullYear()} Armonía · Reiki y Terapias Florales · Jessica Conejero</p>
    </footer>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <section className="bg-aurora relative overflow-hidden">
      <div className="absolute -right-20 -top-20 h-72 w-72 animate-breathe rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-10 h-72 w-72 animate-breathe rounded-full bg-secondary blur-3xl" />
      <div className="relative mx-auto max-w-4xl px-5 py-20 text-center md:py-28">
        <p className="animate-rise mb-4 inline-block rounded-full bg-card px-4 py-1 text-sm font-semibold text-secondary-foreground">{eyebrow}</p>
        <h1 className="text-gradient animate-rise font-display text-5xl font-semibold leading-tight md:text-7xl">{title}</h1>
        <p className="animate-rise mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{text}</p>
      </div>
    </section>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${shown ? "reveal-in" : ""} ${className}`}>{children}</div>;
}

export function CtaBand() {
  return (
    <section className="bg-aurora-deep py-20 text-center text-primary-foreground">
      <Reveal>
        <h2 className="font-display text-4xl font-semibold md:text-5xl">¿Lista para regalarte un momento para ti?</h2>
        <p className="mx-auto mt-3 max-w-xl opacity-90">Cotiza tu sesión en un minuto o escríbeme directamente.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/cotizar" search={{ servicio: undefined }} className="rounded-full bg-card px-7 py-3 font-semibold text-primary shadow-soft transition-transform hover:scale-105">Cotizar mi sesión</Link>
          <a href={wa("Hola Jessica 🌸")} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-whatsapp px-7 py-3 font-semibold transition-transform hover:scale-105">
            <WhatsIcon className="h-5 w-5" /> WhatsApp
          </a>
        </div>
      </Reveal>
    </section>
  );
}

export function WhatsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.480-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.610-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.080c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.870 9.870 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.890 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}


