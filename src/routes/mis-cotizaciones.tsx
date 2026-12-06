import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/auth/auth-provider";
import { PageHero } from "@/components/site";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { formatCLP } from "@/data/services";
import type { QuoteStatus } from "@/lib/database.types";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/mis-cotizaciones")({
  component: MyQuotesPage,
});

interface QuoteRow {
  id: string;
  service_id: string;
  price_clp: number;
  preferred_date: string;
  preferred_time: string;
  message: string | null;
  status: QuoteStatus;
  created_at: string;
  services: { name: string; duration_minutes: number } | null;
}

const statusLabels: Record<QuoteRow["status"], string> = {
  pending: "Pendiente de revisión",
  reviewing: "En revisión",
  accepted: "Aceptada",
  confirmed: "Confirmada",
  rejected: "Rechazada",
  cancelled: "Cancelada",
};

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "long" }).format(
    new Date(`${date}T12:00:00`),
  );
}

function MyQuotesPage() {
  const { user, loading: authLoading, configured } = useAuth();
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !supabase) return;

    let active = true;
    const client = supabase;
    async function loadQuotes() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: queryError } = await client
          .from("quote_requests")
          .select(
            "id, service_id, price_clp, preferred_date, preferred_time, message, status, created_at, services(name, duration_minutes)",
          )
          .order("created_at", { ascending: false });

        if (!active) return;
        if (queryError) setError(queryError.message);
        else setQuotes(data ?? []);
      } catch (caught: unknown) {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "No se pudieron cargar tus solicitudes.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadQuotes();

    return () => {
      active = false;
    };
  }, [user]);

  return (
    <>
      <PageHero
        eyebrow="Tu espacio Armonía"
        title="Mis cotizaciones"
        text="Revisa aquí tus solicitudes y el estado de cada una."
      />
      <section className="mx-auto max-w-4xl px-5 py-16">
        {!configured ? (
          <SupabaseSetupNotice />
        ) : authLoading ? (
          <p className="text-center text-muted-foreground">Comprobando tu sesión…</p>
        ) : !user ? (
          <div className="rounded-3xl bg-card p-8 text-center shadow-soft">
            <p className="text-muted-foreground">
              Inicia sesión para consultar tus solicitudes.
            </p>
            <Link
              to="/cuenta"
              search={{ siguiente: undefined, servicio: undefined }}
              className="bg-aurora-deep mt-5 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground"
            >
              Ir a mi cuenta
            </Link>
          </div>
        ) : loading ? (
          <p className="text-center text-muted-foreground">Cargando tus solicitudes…</p>
        ) : error ? (
          <p role="alert" className="rounded-2xl bg-destructive/10 p-5 text-destructive">
            No se pudieron cargar tus cotizaciones: {error}
          </p>
        ) : quotes.length === 0 ? (
          <div className="rounded-3xl bg-card p-8 text-center shadow-soft">
            <h2 className="font-display text-2xl font-semibold">
              Aún no tienes solicitudes
            </h2>
            <p className="mt-2 text-muted-foreground">
              Cuando solicites una cotización, aparecerá aquí.
            </p>
            <Link
              to="/cotizar"
              search={{ servicio: undefined }}
              className="bg-aurora-deep mt-5 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground"
            >
              Cotizar un servicio
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {quotes.map((quote) => (
              <article
                key={quote.id}
                className="rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {statusLabels[quote.status]}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold">
                      {quote.services?.name ?? quote.service_id}
                    </h2>
                  </div>
                  <p className="font-semibold text-primary">
                    {formatCLP(quote.price_clp)}
                  </p>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Fecha solicitada: {formatDate(quote.preferred_date)} a las{" "}
                  {quote.preferred_time.slice(0, 5)}
                  {quote.services
                    ? ` · ${quote.services.duration_minutes} min`
                    : ""}
                </p>
                {quote.message && (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                    {quote.message}
                  </p>
                )}
                <p className="mt-4 text-xs text-muted-foreground">
                  Solicitud {quote.id.slice(0, 8)} · enviada{" "}
                  {formatDate(quote.created_at.slice(0, 10))}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
