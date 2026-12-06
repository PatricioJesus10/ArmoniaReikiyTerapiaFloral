import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/auth/auth-provider";
import { PageHero } from "@/components/site";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { BOOKING_HOURS, BUSINESS_ADDRESS, formatCLP, services } from "@/data/services";
import { getErrorMessage } from "@/lib/error-message";
import { useSiteData } from "@/site/site-data";
import { requireSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/cotizar")({
  validateSearch: (search: Record<string, unknown>) => ({
    servicio: typeof search.servicio === "string" ? search.servicio : undefined,
  }),
  component: QuotePage,
});

function localToday(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function QuotePage() {
  const { servicio } = Route.useSearch();
  const {
    user,
    loading,
    configured,
    sendQuoteOtp,
    verifyQuoteOtp,
  } = useAuth();
  const {
    services: activeServices,
    content,
    loading: siteDataLoading,
    error: siteDataError,
  } = useSiteData();
  const navigate = useNavigate({ from: "/cotizar" });
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [quoteEmail, setQuoteEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [createdPrice, setCreatedPrice] = useState<number | null>(null);
  const [quoteCodeSent, setQuoteCodeSent] = useState(false);
  const [quoteCode, setQuoteCode] = useState("");
  const [quoteVerified, setQuoteVerified] = useState(false);

  const selectedService =
    activeServices.find((service) => service.id === servicio) ??
    activeServices[0] ??
    services[0];
  const serviceId = selectedService.id;
  const verificationEmail = (user?.email ?? quoteEmail).trim().toLowerCase();

  async function handleSendQuoteCode() {
    const email = verificationEmail;
    if (!email) {
      setError("Ingresa tu correo electrónico para recibir el código.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    setCreatedId(null);
    setCreatedPrice(null);
    try {
      await sendQuoteOtp(email);
      setQuoteEmail(email);
      setQuoteCodeSent(true);
      setNotice(`Enviamos un código de verificación a ${email}. Puede tener 6 u 8 dígitos.`);
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudo enviar el código. Intenta nuevamente."));
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyQuoteCode() {
    const email = verificationEmail;
    if (!email) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await verifyQuoteOtp(email, quoteCode, user?.id);
      setQuoteVerified(true);
      setNotice("Correo verificado. Ahora puedes enviar tu cotización.");
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudo verificar el código. Intenta nuevamente."));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quoteVerified) {
      setError("Verifica tu correo antes de enviar la cotización.");
      return;
    }
    setBusy(true);
    setError(null);
    setCreatedId(null);
    setCreatedPrice(null);

    try {
      const { data, error: insertError } = await requireSupabase()
        .from("quote_requests")
        .insert({
          customer_email: verificationEmail,
          service_id: serviceId,
          preferred_date: date,
          preferred_time: time,
          message: message.trim() || null,
        })
        .select("id, price_clp")
        .single();

      if (insertError) throw insertError;
      setCreatedId(data.id);
      setCreatedPrice(data.price_clp);
      setMessage("");
      setQuoteVerified(false);
      setQuoteCodeSent(false);
      setQuoteCode("");
      setNotice("Para enviar otra solicitud, verifica nuevamente tu correo.");
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudo enviar la solicitud. Intenta nuevamente."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Reserva previa"
        title="Solicita tu cotización"
        text="Elige la experiencia que te interesa y cuéntame qué día te acomoda. Confirmaremos contigo la disponibilidad."
      />
      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          {!configured ? (
            <SupabaseSetupNotice />
          ) : loading ? (
            <p className="rounded-3xl bg-card p-7 text-muted-foreground shadow-soft">
              Comprobando tu sesión…
            </p>
          ) : (
            <div className="rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
              <p className="text-sm text-muted-foreground">
                No necesitas crear una cuenta ni una contraseña. Verificaremos tu
                correo antes de guardar la solicitud.
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                Cuéntame qué necesitas
              </h2>

              {createdId && createdPrice !== null && (
                <div role="status" className="mt-5 rounded-2xl bg-secondary p-4 text-secondary-foreground">
                  <p className="font-semibold">¡Solicitud enviada!</p>
                  <p className="mt-1 text-sm">
                    Referencia {createdId.slice(0, 8)} · valor referencial{" "}
                    {formatCLP(createdPrice)}. La hora queda pendiente de
                    confirmación.
                  </p>
                  <Link
                    to="/mis-cotizaciones"
                    className="mt-3 inline-block text-sm font-semibold underline"
                  >
                    Ver mis cotizaciones
                  </Link>
                </div>
              )}
              {error && (
                <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                  No se pudo completar la verificación o guardar la solicitud: {error}
                </p>
              )}
              {notice && !createdId && (
                <p role="status" className="mt-5 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                  {notice}
                </p>
              )}

              {siteDataLoading ? (
                <p className="mt-6 rounded-xl bg-secondary p-4 text-secondary-foreground">
                  Cargando servicios…
                </p>
              ) : siteDataError ? (
                <p role="alert" className="mt-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
                  Actualiza el esquema de Supabase antes de enviar cotizaciones. Ejecuta
                  la versión actual de supabase/schema.sql en el SQL Editor.
                </p>
              ) : activeServices.length === 0 ? (
                <p role="status" className="mt-6 rounded-xl bg-secondary p-4 text-secondary-foreground">
                  En este momento no hay servicios disponibles para cotizar.
                </p>
              ) : !quoteVerified ? (
                <div className="mt-6 grid gap-4 rounded-2xl bg-secondary/60 p-5">
                  <p className="text-sm text-muted-foreground">
                    Te enviaremos un código de un solo uso. Solo después de
                    verificarlo podrás enviar la cotización.
                  </p>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Correo electrónico
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      value={user?.email ?? quoteEmail}
                      disabled={Boolean(user?.email)}
                      onChange={(event) => {
                        setQuoteEmail(event.target.value);
                        setQuoteCodeSent(false);
                        setQuoteCode("");
                      }}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring disabled:opacity-70"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy || !verificationEmail}
                    onClick={() => void handleSendQuoteCode()}
                    className="bg-aurora-deep rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft disabled:cursor-wait disabled:opacity-60"
                  >
                    {busy
                      ? "Enviando código…"
                      : quoteCodeSent
                        ? "Reenviar código"
                        : "Enviar código de verificación"}
                  </button>
                  {quoteCodeSent && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        void handleVerifyQuoteCode();
                      }}
                      className="grid gap-3"
                    >
                      <label className="grid gap-1.5 text-sm font-semibold">
                        Código de 6 u 8 dígitos
                        <input
                          autoComplete="one-time-code"
                          inputMode="numeric"
                          pattern="[0-9]{6}|[0-9]{8}"
                          maxLength={8}
                          required
                          value={quoteCode}
                          onChange={(event) =>
                            setQuoteCode(
                              event.target.value.replace(/\D/g, "").slice(0, 8),
                            )
                          }
                          className="rounded-xl border border-input bg-background px-4 py-3 font-normal tracking-[0.3em] outline-none focus:ring-2 focus:ring-ring"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={
                          busy ||
                          (quoteCode.length !== 6 && quoteCode.length !== 8)
                        }
                        className="rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary disabled:opacity-50"
                      >
                        {busy ? "Verificando…" : "Verificar código"}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
              <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 grid gap-5">
                <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                  Correo verificado: <strong>{verificationEmail}</strong>
                </p>
                <label className="grid gap-2 text-sm font-semibold">
                  Servicio
                  <select
                    required
                    value={serviceId}
                    onChange={(event) =>
                      void navigate({
                        search: { servicio: event.target.value },
                      })
                    }
                    className="rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
                  >
                    {activeServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} · {service.durationMinutes} min ·{" "}
                        {formatCLP(service.priceCLP)}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold">
                    Fecha preferida
                    <input
                      type="date"
                      required
                      min={localToday()}
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold">
                    Hora preferida
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(event) => setTime(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                </div>

                <label className="grid gap-2 text-sm font-semibold">
                  ¿Algo más que debamos saber? (opcional)
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Cuéntame tus preferencias o consultas."
                    className="resize-y rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="bg-aurora-deep rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft disabled:cursor-wait disabled:opacity-60"
                >
                  {busy ? "Enviando solicitud…" : "Enviar solicitud de cotización"}
                </button>
              </form>
              )}
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                {content.booking_hours} Es una solicitud, no una reserva confirmada. La disponibilidad
                se coordina contigo antes de agendar.
              </p>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-3xl bg-aurora p-6">
          <img
            src={selectedService.image}
            alt=""
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <h2 className="mt-5 font-display text-2xl font-semibold">
            {selectedService.name}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {selectedService.short}
          </p>
          <p className="mt-4 text-xl font-semibold text-primary">
            {formatCLP(selectedService.priceCLP)}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              · {selectedService.durationMinutes} min
            </span>
          </p>
          <p className="mt-5 border-t border-border pt-4 text-sm font-semibold">
            Horarios
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{content.booking_hours || BOOKING_HOURS}</p>
          <p className="mt-4 text-sm text-muted-foreground">{content.business_address || BUSINESS_ADDRESS}</p>
        </aside>
      </section>
    </>
  );
}
