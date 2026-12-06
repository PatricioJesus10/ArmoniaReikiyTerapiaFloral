import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/auth/auth-provider";
import { PageHero } from "@/components/site";
import { getErrorMessage } from "@/lib/error-message";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { normalizeChileanMobile, sanitizeChileanPhoneInput } from "@/lib/phone";
import { services } from "@/data/services";
import { useSiteData } from "@/site/site-data";
import { requireSupabase } from "@/lib/supabase";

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
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes("error sending confirmation email") ||
    normalizedMessage.includes("sending confirmation email")
  ) {
    return "Supabase no pudo enviar el correo de confirmación. Configura y verifica un SMTP propio en Authentication → Emails → SMTP Settings y revisa Authentication → Logs para ver el rechazo exacto. No desactives la confirmación del correo.";
  }
  if (
    normalizedMessage.includes("rate limit") ||
    normalizedMessage.includes("too many requests")
  ) {
    return "Supabase limitó los intentos de envío. Espera al menos un minuto antes de volver a probar y revisa Authentication → Rate Limits.";
  }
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
  const [showPassword, setShowPassword] = useState(false);
  const [signupStep, setSignupStep] = useState<"details" | "verify">("details");
  const [pendingSignupEmail, setPendingSignupEmail] = useState("");
  const [signupCode, setSignupCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);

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
        const normalizedPhone = normalizeChileanMobile(phone);
        if (!normalizedPhone) {
          setError("Ingresa un celular chileno como 9XXXXXXXX, 569XXXXXXXX o +569XXXXXXXX.");
          return;
        }
        const normalizedEmail = email.trim();
        await signUp({
          fullName: fullName.trim(),
          phone: normalizedPhone,
          email: normalizedEmail,
          password,
        });
        setPendingSignupEmail(normalizedEmail);
        setSignupStep("verify");
        setNotice(`Enviamos un código de verificación a ${normalizedEmail}. Puede tener 6 u 8 dígitos.`);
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
      <section className="account-page mx-auto max-w-2xl px-5 py-16">
        {!configured ? (
          <SupabaseSetupNotice />
        ) : loading ? (
          <p className="text-center text-muted-foreground">Comprobando tu sesión…</p>
        ) : user ? (
          <div className="account-card-enter rounded-3xl border border-border bg-card p-7 shadow-soft">
            <p className="text-sm font-semibold text-primary">Sesión iniciada</p>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              {displayName ?? user.user_metadata.full_name ?? user.email}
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
                className="account-primary-button bg-aurora-deep rounded-full px-6 py-3 font-semibold text-primary-foreground"
              >
                Solicitar cotización
              </Link>
              <Link
                to="/mis-cotizaciones"
                className="account-secondary-button rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary"
              >
                Ver mis cotizaciones
              </Link>
              {(user.app_metadata.role === "admin" ||
                user.app_metadata.role === "owner") && (
                <Link
                  to="/administracion"
                  className="account-secondary-button rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary"
                >
                  Administrar el sitio
                </Link>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="account-secondary-button rounded-full px-5 py-3 font-semibold text-muted-foreground hover:text-primary disabled:opacity-50"
              >
                Cerrar sesión
              </button>
            </div>
            <ProfileEditor
              email={user.email ?? ""}
              fullName={String(user.user_metadata.full_name ?? "")}
              phone={String(user.user_metadata.phone ?? "")}
              onProfileSaved={setDisplayName}
            />
          </div>
        ) : (
          <div className="account-card-enter rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
            <div className="mb-6 flex gap-2 rounded-full bg-muted p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setSignupStep("details");
                  setShowPassword(false);
                  setError(null);
                  setNotice(null);
                }}
                aria-pressed={mode === "signin"}
                className={`account-tab flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === "signin" ? "account-tab-active bg-card text-primary shadow-soft" : "text-muted-foreground"}`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setSignupStep("details");
                  setShowPassword(false);
                  setError(null);
                  setNotice(null);
                }}
                aria-pressed={mode === "signup"}
                className={`account-tab flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === "signup" ? "account-tab-active bg-card text-primary shadow-soft" : "text-muted-foreground"}`}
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
              <p role="alert" className="account-feedback mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="account-feedback mb-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                {notice}
              </p>
            )}

            {mode === "signup" && (
              <ol className="account-progress mb-5 grid grid-cols-2 gap-3" aria-label="Progreso de creación de cuenta">
                <li
                  aria-current={signupStep === "details" ? "step" : undefined}
                  className={`account-progress-step ${signupStep === "details" ? "account-progress-current" : "account-progress-complete"}`}
                >
                  <span className="account-progress-number">1</span>
                  <span>Tus datos</span>
                </li>
                <li
                  aria-current={signupStep === "verify" ? "step" : undefined}
                  className={`account-progress-step ${signupStep === "verify" ? "account-progress-current" : ""}`}
                >
                  <span className="account-progress-number">2</span>
                  <span>Verifica tu correo</span>
                </li>
              </ol>
            )}

            <form
              key={`${mode}-${signupStep}`}
              onSubmit={(event) => void handleSubmit(event)}
              className="account-step-enter grid gap-4"
            >
              {mode === "signup" && signupStep === "verify" ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Escribe el código de 6 u 8 dígitos que enviamos a{" "}
                    <strong>{pendingSignupEmail}</strong>.
                  </p>
                  <label className="account-field grid gap-1.5 text-sm font-semibold">
                    Código de verificación
                    <input
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      pattern="[0-9]{6}|[0-9]{8}"
                      maxLength={8}
                      required
                      value={signupCode}
                      onChange={(event) =>
                        setSignupCode(event.target.value.replace(/\D/g, "").slice(0, 8))
                      }
                      className="account-code-input rounded-xl border border-input bg-background px-4 py-3 font-normal tracking-[0.3em] outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleResendSignupCode()}
                    className="account-text-button text-left text-sm font-semibold text-primary underline disabled:opacity-50"
                  >
                    {busy && <span className="account-spinner" aria-hidden="true" />}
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
                    className="account-text-button text-left text-sm text-muted-foreground underline disabled:opacity-50"
                  >
                    Volver a los datos
                  </button>
                </>
              ) : mode === "signup" ? (
                <>
                  <label className="account-field grid gap-1.5 text-sm font-semibold">
                    Nombre completo
                    <input
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <label className="account-field grid gap-1.5 text-sm font-semibold">
                    Teléfono / WhatsApp
                    <input
                      autoComplete="tel"
                      type="tel"
                      inputMode="tel"
                      pattern="\+?(9[0-9]{8}|569[0-9]{8})"
                      maxLength={12}
                      required
                      value={phone}
                      onChange={(event) => {
                        setPhone(sanitizeChileanPhoneInput(event.target.value));
                      }}
                      className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="account-field-hint font-normal text-muted-foreground">
                      Puedes escribir 9XXXXXXXX, 569XXXXXXXX o +569XXXXXXXX.
                    </span>
                  </label>
                </>
              ) : null}
              {!(mode === "signup" && signupStep === "verify") && (
                <>
                  <label className="account-field grid gap-1.5 text-sm font-semibold">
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
                  <div className="account-field grid gap-1.5 text-sm font-semibold">
                    <label htmlFor="account-password">Contraseña</label>
                    <div className="account-password-field">
                      <input
                        id="account-password"
                        autoComplete={mode === "signup" ? "new-password" : "current-password"}
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((visible) => !visible)}
                        className="account-password-toggle rounded-full border border-primary/25 px-4 py-2 text-sm font-semibold text-primary"
                      >
                        {showPassword ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                    {mode === "signup" && (
                      <span className="font-normal text-muted-foreground">
                        Usa al menos 8 caracteres.
                      </span>
                    )}
                  </div>
                </>
              )}
              <button
                type="submit"
                disabled={
                  busy ||
                  (mode === "signup" &&
                    signupStep === "details" &&
                    (siteDataLoading || Boolean(siteDataError))) ||
                  (mode === "signup" &&
                    signupStep === "verify" &&
                    signupCode.length !== 6 &&
                    signupCode.length !== 8)
                }
                className="account-primary-button bg-aurora-deep mt-2 rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-soft disabled:cursor-wait disabled:opacity-60"
              >
                {busy && <span className="account-spinner" aria-hidden="true" />}
                {busy
                  ? "Un momento…"
                  : mode === "signup" && signupStep === "verify"
                    ? "Verificar correo"
                    : mode === "signup"
                      ? "Crear mi cuenta"
                    : "Iniciar sesión"}
              </button>
            </form>
            <p className="account-form-note mt-5 text-xs leading-relaxed text-muted-foreground">
              Usaremos tu correo y teléfono para gestionar tus solicitudes de
              atención. No compartimos tus datos públicamente.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

function ProfileEditor({
  email: currentEmail,
  fullName: initialName,
  phone: initialPhone,
  onProfileSaved,
}: {
  email: string;
  fullName: string;
  phone: string;
  onProfileSaved: (name: string) => void;
}) {
  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [newEmail, setNewEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [requestingEmailChange, setRequestingEmailChange] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = fullName.trim();
    const normalizedPhone = normalizeChileanMobile(phone);
    if (name.length < 2 || name.length > 100) {
      setError("El nombre debe tener entre 2 y 100 caracteres.");
      return;
    }
    if (!normalizedPhone) {
      setError("Ingresa un celular chileno válido.");
      return;
    }

    setSavingProfile(true);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await requireSupabase().rpc(
        "update_my_profile",
        {
          p_full_name: name,
          p_phone: normalizedPhone,
        },
      );
      if (updateError) throw updateError;

      setFullName(name);
      setPhone(normalizedPhone);
      onProfileSaved(name);
      setNotice("Se guardaron tu nombre y teléfono.");
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudieron guardar tus datos."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function requestEmailChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = newEmail.trim().toLowerCase();
    if (!email) {
      setError("Ingresa el nuevo correo electrónico.");
      return;
    }
    if (email === currentEmail.trim().toLowerCase()) {
      setError("Ingresa una dirección distinta a tu correo actual.");
      return;
    }

    setRequestingEmailChange(true);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await requireSupabase().auth.updateUser(
        { email },
        { emailRedirectTo: window.location.origin },
      );
      if (updateError) throw updateError;
      setNewEmail("");
      setNotice(
        `Enviamos la confirmación a ${email}. Tu correo cambiará cuando completes la verificación de Supabase.`,
      );
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudo solicitar el cambio de correo."));
    } finally {
      setRequestingEmailChange(false);
    }
  }

  return (
    <section className="mt-9 border-t border-border pt-7">
      <h3 className="font-display text-2xl font-semibold">Mis datos</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Actualiza tu nombre y teléfono. Los cambios de correo requieren confirmación.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
          {notice}
        </p>
      )}
      <form onSubmit={(event) => void saveProfile(event)} className="mt-5 grid gap-4">
        <label className="grid gap-1.5 text-sm font-semibold">
          Nombre completo
          <input
            autoComplete="name"
            minLength={2}
            maxLength={100}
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
            inputMode="tel"
            pattern="\+?(9[0-9]{8}|569[0-9]{8})"
            maxLength={12}
            required
            value={phone}
            onChange={(event) => setPhone(sanitizeChileanPhoneInput(event.target.value))}
            className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <button
          type="submit"
          disabled={savingProfile}
          className="account-primary-button bg-aurora-deep w-fit rounded-full px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50"
        >
          {savingProfile ? "Guardando…" : "Guardar mis datos"}
        </button>
      </form>

      <form onSubmit={(event) => void requestEmailChange(event)} className="mt-8 grid gap-4">
        <p className="text-sm text-muted-foreground">
          Correo actual: <strong>{currentEmail}</strong>
        </p>
        <label className="grid gap-1.5 text-sm font-semibold">
          Nuevo correo electrónico
          <input
            autoComplete="email"
            type="email"
            required
            value={newEmail}
            onChange={(event) => setNewEmail(event.target.value)}
            className="rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <button
          type="submit"
          disabled={requestingEmailChange}
          className="account-secondary-button w-fit rounded-full border border-primary/30 px-6 py-3 font-semibold text-primary disabled:opacity-50"
        >
          {requestingEmailChange ? "Enviando confirmación…" : "Solicitar cambio de correo"}
        </button>
      </form>
    </section>
  );
}
