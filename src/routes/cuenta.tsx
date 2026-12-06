import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/auth/auth-provider";
import { PageHero } from "@/components/site";
import { getErrorMessage } from "@/lib/error-message";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { services } from "@/data/services";
import { useSiteData } from "@/site/site-data";

export const Route = createFileRoute("/cuenta")({
  validateSearch: (search: Record<string, unknown>) => ({
    siguiente: search.siguiente === "cotizar" ? "cotizar" : undefined,
    servicio:
      typeof search.servicio === "string" &&
      services.some((service) => service.id === search.servicio)
        ? search.servicio
        : undefined,
  }),
  component: AccountPage,
});

function friendlyAuthError(error: unknown): string {
  const message = getErrorMessage(error, "");
  if (message === "EMAIL_CONFIRMATION_REQUIRED") {
    return "Para exigir el código de 6 dígitos, activa Confirm email en Supabase → Authentication → Providers → Email.";
  }
  if (message.includes("Invalid login credentials")) {
    return "El correo o la contraseña no coinciden.";
  }
  if (message.includes("User already registered")) {
    return "Ya existe una cuenta con ese correo. Prueba iniciar sesión.";
  }
  if (message.toLowerCase().includes("password")) {
    return "La contraseña no cumple los requisitos de Supabase.";
  }
  if (message.toLowerCase().includes("token")) {
    return "El código no es válido o ya venció. Solicita uno nuevo e inténtalo otra vez.";
  }
  return message || "No fue posible completar la solicitud. Intenta nuevamente.";
}

function AccountPage() {
  const { siguiente, servicio } = Route.useSearch();
  const {
    user,
    loading,
    configured,
    initializationError,
    signIn,
    signUp,
    verifySignupOtp,
    resendSignupOtp,
    signOut,
  } = useAuth();
  const { loading: siteDataLoading, error: siteDataError } = useSiteData();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupStep, setSignupStep] = useState<"details" | "verify">("details");
  const [pendingSignupEmail, setPendingSignupEmail] = useState("");
  const [signupCode, setSignupCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function continueAfterAuth() {
    if (siguiente === "cotizar") {
      await navigate({ to: "/cotizar", search: { servicio } });
    } else {
      await navigate({ to: "/mis-cotizaciones" });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === "signup" && signupStep === "verify") {
        await verifySignupOtp(pendingSignupEmail, signupCode);
        await continueAfterAuth();
      } else if (mode === "signup") {
        if (siteDataLoading || siteDataError) {
          setError(
            "Antes de crear cuentas, ejecuta la versión actual de supabase/schema.sql en el SQL Editor.",
          );
          return;
        }
        if (!/^9\d{8}$/.test(phone)) {
          setError("Ingresa un celular chileno de 9 dígitos que comience con 9.");
          return;
        }
        const normalizedEmail = email.trim();
        await signUp({
          fullName: fullName.trim(),
          phone: `+56${phone}`,
          email: normalizedEmail,
          password,
        });
        setPendingSignupEmail(normalizedEmail);
        setSignupStep("verify");
        setNotice(`Enviamos un código de 6 dígitos a ${normalizedEmail}.`);
      } else {
        await signIn(email.trim(), password);
        await continueAfterAuth();
      }
    } catch (caught: unknown) {
      setError(friendlyAuthError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function handleResendSignupCode() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await resendSignupOtp(pendingSignupEmail);
      setNotice(`Enviamos otro código a ${pendingSignupEmail}.`);
    } catch (caught: unknown) {
      setError(friendlyAuthError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    setError(null);
    try {
      await signOut();
      setNotice("Sesión cerrada.");
    } catch (caught: unknown) {
      setError(friendlyAuthError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Tu espacio Armonía"
        title="Mi cuenta"
        text="Crea tu cuenta para solicitar sesiones y consultar el estado de tus cotizaciones."
      />
      <section className="mx-auto max-w-2xl px-5 py-16">
        {!configured ? (
          <SupabaseSetupNotice />
        ) : loading ? (
          <p className="text-center text-muted-foreground">Comprobando tu sesión…</p>
        ) : user ? (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-soft">
            <p className="text-sm font-semibold text-primary">Sesión iniciada</p>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              {user.user_metadata.full_name || user.email}
            </h2>
            <p className="mt-1 text-muted-foreground">{user.email}</p>
            {initializationError && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                No se pudo comprobar la sesión: {initializationError}
              </p>
            )}
            {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
            {notice && <p role="status" className="mt-4 text-sm text-primary">{notice}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/cotizar"
                search={{ servicio: undefined }}
                className="bg-aurora-deep rounded-full px-6 py-3 font-semibold text-primary-foreground"
              >
                Solicitar cotización
              </Link>
              <Link
                to="/mis-cotizaciones"
                className="rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary"
              >
                Ver mis cotizaciones
              </Link>
              {user.app_metadata.role === "admin" && (
                <Link
                  to="/administracion"
                  className="rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary"
                >
                  Administrar el sitio
                </Link>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="rounded-full px-5 py-3 font-semibold text-muted-foreground hover:text-primary disabled:opacity-50"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
            <div className="mb-6 flex gap-2 rounded-full bg-muted p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setSignupStep("details");
                  setError(null);
                  setNotice(null);
                }}
                aria-pressed={mode === "signin"}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === "signin" ? "bg-card text-primary shadow-soft" : "text-muted-foreground"}`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setSignupStep("details");
                  setError(null);
                  setNotice(null);
                }}
                aria-pressed={mode === "signup"}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === "signup" ? "bg-card text-primary shadow-soft" : "text-muted-foreground"}`}
              >
                Crear cuenta
              </button>
            </div>

            {mode === "signup" && siteDataError && (
              <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                Actualiza el esquema de Supabase antes de permitir nuevos registros.
              </p>
            )}
            {initializationError && (
              <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                Error al conectar con Supabase: {initializationError}
              </p>
            )}
            {error && (
              <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="mb-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                {notice}
              </p>
            )}

            <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
              {mode === "signup" && signupStep === "verify" ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Escribe el código de 6 dígitos que enviamos a{" "}
                    <strong>{pendingSignupEmail}</strong>.
                  </p>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Código de verificación
                    <input
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      value={signupCode}
                      onChange={(event) =>
                        setSignupCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal tracking-[0.3em] outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleResendSignupCode()}
                    className="text-left text-sm font-semibold text-primary underline disabled:opacity-50"
                  >
                    Reenviar código
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setSignupStep("details");
                      setSignupCode("");
                      setNotice(null);
                      setError(null);
                    }}
                    className="text-left text-sm text-muted-foreground underline disabled:opacity-50"
                  >
                    Volver a los datos
                  </button>
                </>
              ) : mode === "signup" ? (
                <>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Nombre completo
                    <input
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Teléfono / WhatsApp
                    <input
                      autoComplete="tel"
                      type="tel"
                      inputMode="numeric"
                      pattern="9[0-9]{8}"
                      minLength={9}
                      maxLength={9}
                      required
                      value={phone}
                      onChange={(event) => {
                        let digits = event.target.value.replace(/\D/g, "");
                        if (digits.startsWith("56") && digits.length > 9) {
                          digits = digits.slice(2);
                        }
                        setPhone(digits.slice(0, 9));
                      }}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="font-normal text-muted-foreground">
                      Ingresa solo los 9 dígitos, comenzando con 9. El +56 se agrega automáticamente.
                    </span>
                  </label>
                </>
              ) : null}
              {!(mode === "signup" && signupStep === "verify") && (
                <>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Correo electrónico
                    <input
                      autoComplete="email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold">
                    Contraseña
                    <input
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                    {mode === "signup" && (
                      <span className="font-normal text-muted-foreground">
                        Usa al menos 8 caracteres.
                      </span>
                    )}
                  </label>
                </>
              )}
              <button
                type="submit"
                disabled={
                  busy ||
                  (mode === "signup" &&
                    signupStep === "details" &&
                    (siteDataLoading || Boolean(siteDataError)))
                }
                className="bg-aurora-deep mt-2 rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft disabled:cursor-wait disabled:opacity-60"
              >
                {busy
                  ? "Un momento…"
                  : mode === "signup" && signupStep === "verify"
                    ? "Verificar correo"
                    : mode === "signup"
                      ? "Crear mi cuenta"
                    : "Iniciar sesión"}
              </button>
            </form>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              Usaremos tu correo y teléfono para gestionar tus solicitudes de
              atención. No compartimos tus datos públicamente.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
