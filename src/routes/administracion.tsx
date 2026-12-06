import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/auth/auth-provider";
import { PageHero } from "@/components/site";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { formatCLP, type Service } from "@/data/services";
import type { QuoteStatus } from "@/lib/database.types";
import { getErrorMessage } from "@/lib/error-message";
import { supabase } from "@/lib/supabase";
import {
  defaultSiteContent,
  type SiteContent,
  type SiteContentKey,
  useSiteData,
} from "@/site/site-data";

export const Route = createFileRoute("/administracion")({
  component: AdminPage,
});

type AdminTab = "overview" | "quotes" | "services" | "users" | "content";

interface AdminQuote {
  id: string;
  user_id: string;
  customer_email: string;
  price_clp: number;
  preferred_date: string;
  preferred_time: string;
  message: string | null;
  status: QuoteStatus;
  created_at: string;
  profiles: { full_name: string; email: string; phone: string } | null;
  services: { name: string } | null;
}

interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  is_active: boolean;
  admin_enabled: boolean;
  owner_enabled: boolean;
  created_at: string;
}

interface ServiceDraft {
  id: string;
  name: string;
  duration: string;
  price: string;
  isActive: boolean;
  short: string;
  description: string;
  includes: string;
  imageUrl: string;
}

interface NewServiceDraft {
  name: string;
  duration: string;
  price: string;
  short: string;
  description: string;
  includes: string;
  imageUrl: string;
}

const serviceImageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const statuses: { value: QuoteStatus; label: string }[] = [
  { value: "pending", label: "Pendiente" },
  { value: "reviewing", label: "En revisión" },
  { value: "accepted", label: "Aceptada" },
  { value: "confirmed", label: "Confirmada" },
  { value: "rejected", label: "Rechazada" },
  { value: "cancelled", label: "Cancelada" },
];

const emptyNewService: NewServiceDraft = {
  name: "",
  duration: "50",
  price: "",
  short: "",
  description: "",
  includes: "",
  imageUrl: "",
};

const tabs: { value: AdminTab; label: string }[] = [
  { value: "overview", label: "Resumen" },
  { value: "quotes", label: "Cotizaciones" },
  { value: "services", label: "Servicios" },
  { value: "users", label: "Usuarios" },
  { value: "content", label: "Contenido" },
];

const contentFields: {
  key: SiteContentKey;
  label: string;
  multiline?: boolean;
  image?: boolean;
}[] = [
  { key: "home_hero_title", label: "Título principal" },
  { key: "home_hero_description", label: "Texto principal", multiline: true },
  { key: "home_welcome_title", label: "Título de bienvenida" },
  {
    key: "home_welcome_description",
    label: "Texto de bienvenida",
    multiline: true,
  },
  { key: "about_hero_title", label: "Título de «Sobre mí»" },
  {
    key: "about_hero_description",
    label: "Texto de «Sobre mí»",
    multiline: true,
  },
  { key: "services_hero_title", label: "Título de servicios" },
  {
    key: "services_hero_description",
    label: "Texto de servicios",
    multiline: true,
  },
  { key: "booking_hours", label: "Horarios de atención", multiline: true },
  { key: "business_address", label: "Dirección", multiline: true },
  {
    key: "home_welcome_image_url",
    label: "Imagen de bienvenida (URL HTTPS; vacío usa la imagen original)",
    image: true,
  },
  {
    key: "home_offer_image_url",
    label: "Afiche de temporada (URL HTTPS; vacío usa el afiche original)",
    image: true,
  },
];

function displayError(error: unknown): string {
  return getErrorMessage(error, "Ocurrió un error inesperado.");
}

function createServiceDraft(service: Service): ServiceDraft {
  return {
    id: service.id,
    name: service.name,
    duration: String(service.durationMinutes),
    price: String(service.priceCLP),
    isActive: service.isActive,
    short: service.short,
    description: service.description,
    includes: service.includes.join("\n"),
    imageUrl: service.imageUrl ?? "",
  };
}

function AdminPage() {
  const { user, loading: authLoading, configured } = useAuth();
  const { allServices, content, refresh: refreshSiteData } = useSiteData();
  const [quotes, setQuotes] = useState<AdminQuote[]>([]);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ServiceDraft>>({});
  const [newService, setNewService] = useState<NewServiceDraft>({
    ...emptyNewService,
  });
  const [newServiceImageFile, setNewServiceImageFile] = useState<File | null>(null);
  const [contentDraft, setContentDraft] = useState<SiteContent>({
    ...defaultSiteContent,
  });
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loadingData, setLoadingData] = useState(true);
  const [savingService, setSavingService] = useState<string | null>(null);
  const [creatingService, setCreatingService] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const [quoteFilter, setQuoteFilter] = useState<QuoteStatus | "all">("all");
  const [quoteSearch, setQuoteSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isAdmin =
    user?.app_metadata.role === "admin" ||
    user?.app_metadata.role === "owner";
  const isOwner = user?.app_metadata.role === "owner";

  const loadAdminData = useCallback(async () => {
    if (!supabase) {
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setError(null);
    try {
      const [quoteResult, profileResult, roleResult] = await Promise.all([
        supabase
          .from("quote_requests")
          .select(
            "id, user_id, customer_email, price_clp, preferred_date, preferred_time, message, status, created_at, services(name)",
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("id, email, full_name, phone, is_active, created_at")
          .order("created_at", { ascending: false }),
        supabase.rpc("admin_list_user_roles"),
      ]);

      if (quoteResult.error) throw quoteResult.error;
      if (profileResult.error) throw profileResult.error;
      if (roleResult.error) throw roleResult.error;
      const admins = new Set(
        (roleResult.data ?? [])
          .filter((role) => role.admin_enabled)
          .map((role) => role.user_id),
      );
      const owners = new Set(
        (roleResult.data ?? [])
          .filter((role) => role.owner_enabled)
          .map((role) => role.user_id),
      );
      const profilesById = new Map(
        (profileResult.data ?? []).map((profile) => [profile.id, profile]),
      );
      setQuotes(
        (quoteResult.data ?? []).map((quote) => ({
          ...quote,
          profiles: profilesById.get(quote.user_id) ?? null,
        })),
      );
      setProfiles(
        (profileResult.data ?? []).map((profile) => ({
          ...profile,
          admin_enabled: admins.has(profile.id),
          owner_enabled: owners.has(profile.id),
        })),
      );
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void loadAdminData();
  }, [isAdmin, loadAdminData]);

  useEffect(() => {
    setDrafts(
      Object.fromEntries(allServices.map((service) => [service.id, createServiceDraft(service)])),
    );
  }, [allServices]);

  useEffect(() => {
    setContentDraft(content);
  }, [content]);

  async function updateStatus(id: string, status: QuoteStatus) {
    if (!supabase) return;
    setUpdating(id);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await supabase.rpc(
        "admin_set_quote_status",
        {
          p_quote_request_id: id,
          p_new_status: status,
        },
      );
      if (updateError) throw updateError;
      await loadAdminData();
      setNotice("Se actualizó el estado de la cotización.");
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setUpdating(null);
    }
  }

  async function setProfileActive(profile: AdminProfile) {
    if (!supabase) return;
    setUpdating(profile.id);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await supabase.rpc(
        "admin_set_profile_active",
        {
          p_user_id: profile.id,
          p_is_active: !profile.is_active,
        },
      );
      if (updateError) throw updateError;
      await loadAdminData();
      setNotice(
        profile.is_active
          ? "La cuenta ya no puede enviar cotizaciones."
          : "La cuenta puede enviar cotizaciones nuevamente.",
      );
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setUpdating(null);
    }
  }

  async function setProfileAdmin(profile: AdminProfile) {
    if (!supabase) return;
    setUpdating(profile.id);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await supabase.rpc(
        "admin_set_user_admin",
        {
          p_user_id: profile.id,
          p_is_admin: !profile.admin_enabled,
        },
      );
      if (updateError) throw updateError;
      await loadAdminData();
      setNotice(
        profile.admin_enabled
          ? "Se quitaron los permisos. El usuario debe volver a iniciar sesión."
          : "Se asignaron permisos de administrador. El usuario debe volver a iniciar sesión.",
      );
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setUpdating(null);
    }
  }

  function updateServiceDraft<K extends keyof ServiceDraft>(
    id: string,
    key: K,
    value: ServiceDraft[K],
  ) {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [key]: value },
    }));
  }

  async function saveService(draft: ServiceDraft) {
    if (!supabase) return;
    const price = Number(draft.price);
    const duration = Number(draft.duration);
    const imageUrl = draft.imageUrl.trim();

    if (!draft.name.trim() || !Number.isInteger(price) || price < 0) {
      setError("Ingresa un nombre y un precio válido para el servicio.");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1) {
      setError("La duración debe ser un número de minutos mayor que cero.");
      return;
    }
    if (imageUrl && !/^https:\/\/\S+$/i.test(imageUrl)) {
      setError("Las imágenes deben usar una URL HTTPS válida.");
      return;
    }

    setSavingService(draft.id);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await supabase
        .from("services")
        .update({
          name: draft.name.trim(),
          duration_minutes: duration,
          price_clp: price,
          is_active: draft.isActive,
          short_description: draft.short.trim(),
          description: draft.description.trim(),
          includes: draft.includes
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
          image_url: imageUrl || null,
        })
        .eq("id", draft.id);
      if (updateError) throw updateError;

      await refreshSiteData();
      setNotice("Se guardaron los cambios del servicio.");
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setSavingService(null);
    }
  }

  async function createService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    const name = newService.name.trim();
    const id = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const duration = Number(newService.duration);
    const price = Number(newService.price);
    const imageUrl = newService.imageUrl.trim();

    if (!id || !name || allServices.some((service) => service.id === id)) {
      setError(
        id
          ? "Ya existe un servicio con ese nombre. Cambia el nombre para crear otro."
          : "El nombre debe incluir letras o números.",
      );
      return;
    }
    if (
      !newService.price.trim() ||
      !Number.isInteger(price) ||
      price < 0 ||
      !Number.isInteger(duration) ||
      duration < 1
    ) {
      setError("Ingresa un precio válido y una duración mayor que cero.");
      return;
    }
    if (imageUrl && !/^https:\/\/\S+$/i.test(imageUrl)) {
      setError("Las imágenes deben usar una URL HTTPS válida.");
      return;
    }
    if (newServiceImageFile) {
      if (!serviceImageExtensions[newServiceImageFile.type]) {
        setError("El archivo debe ser JPG, PNG o WebP.");
        return;
      }
      if (newServiceImageFile.size > 5 * 1024 * 1024) {
        setError("La imagen no puede superar los 5 MB.");
        return;
      }
    }

    setCreatingService(true);
    setError(null);
    setNotice(null);
    let uploadedImagePath: string | null = null;
    try {
      let serviceImageUrl = imageUrl || null;
      if (newServiceImageFile) {
        const extension = serviceImageExtensions[newServiceImageFile.type];
        uploadedImagePath = `${id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("service-images")
          .upload(uploadedImagePath, newServiceImageFile, {
            cacheControl: "3600",
            contentType: newServiceImageFile.type,
            upsert: false,
          });
        if (uploadError) throw uploadError;
        serviceImageUrl = supabase.storage
          .from("service-images")
          .getPublicUrl(uploadedImagePath).data.publicUrl;
      }

      const { error: insertError } = await supabase.from("services").insert({
        id,
        name,
        duration_minutes: duration,
        price_clp: price,
        is_active: true,
        short_description: newService.short.trim(),
        description: newService.description.trim(),
        includes: newService.includes
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        image_url: serviceImageUrl,
        display_order: allServices.length + 1,
      });
      if (insertError) {
        if (uploadedImagePath) {
          const { error: cleanupError } = await supabase.storage
            .from("service-images")
            .remove([uploadedImagePath]);
          if (cleanupError) {
            throw new Error(
              `${displayError(insertError)} No se pudo limpiar el archivo subido: ${displayError(cleanupError)}`,
            );
          }
        }
        throw insertError;
      }

      setNewService({ ...emptyNewService });
      setNewServiceImageFile(null);
      await refreshSiteData();
      setNotice("Se agregó el nuevo servicio al catálogo.");
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setCreatingService(false);
    }
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    for (const field of contentFields.filter((item) => item.image)) {
      const value = contentDraft[field.key].trim();
      if (value && !/^https:\/\/\S+$/i.test(value)) {
        setError(`${field.label}: usa una URL HTTPS válida o deja el campo vacío.`);
        return;
      }
    }

    setSavingContent(true);
    setError(null);
    setNotice(null);
    try {
      const { error: updateError } = await supabase
        .from("site_content")
        .upsert(
          contentFields.map(({ key }) => ({
            key,
            value: contentDraft[key].trim(),
          })),
          { onConflict: "key" },
        );
      if (updateError) throw updateError;

      await refreshSiteData();
      setNotice("Se guardó el contenido de la página.");
    } catch (caught: unknown) {
      setError(displayError(caught));
    } finally {
      setSavingContent(false);
    }
  }

  const pendingCount = quotes.filter((quote) => quote.status === "pending").length;
  const reviewingCount = quotes.filter((quote) => quote.status === "reviewing").length;
  const acceptedCount = quotes.filter((quote) => quote.status === "accepted").length;
  const confirmedCount = quotes.filter((quote) => quote.status === "confirmed").length;
  const visibleQuotes = quotes.filter((quote) => {
    const matchesStatus = quoteFilter === "all" || quote.status === quoteFilter;
    const search = quoteSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      [
        quote.profiles?.full_name,
        quote.customer_email,
        quote.services?.name,
      ].some((value) => value?.toLowerCase().includes(search));
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <PageHero
        eyebrow="Gestión privada"
        title="Administración del sitio"
        text="Gestiona las cotizaciones, los servicios, las cuentas y el contenido público."
      />
      <section className="admin-surface mx-auto max-w-6xl px-5 py-12 sm:py-16">
        {!configured ? (
          <SupabaseSetupNotice />
        ) : authLoading ? (
          <p className="text-center text-muted-foreground">Comprobando permisos…</p>
        ) : !user ? (
          <div className="rounded-3xl bg-card p-8 text-center shadow-soft">
            <p className="text-muted-foreground">
              Inicia sesión con una cuenta autorizada para administrar.
            </p>
            <Link
              to="/cuenta"
              search={{ siguiente: undefined, servicio: undefined }}
              className="bg-aurora-deep mt-5 inline-flex rounded-full px-6 py-3 font-semibold text-primary-foreground"
            >
              Ir a mi cuenta
            </Link>
          </div>
        ) : !isAdmin ? (
          <p role="alert" className="rounded-2xl bg-destructive/10 p-5 text-destructive">
            Esta cuenta no tiene permisos de administración.
          </p>
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto rounded-full bg-muted p-1">
              {tabs.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={tab === item.value}
                  onClick={() => {
                    setTab(item.value);
                    setError(null);
                    setNotice(null);
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                    tab === item.value
                      ? "bg-card text-primary shadow-soft"
                      : "text-muted-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="mt-5 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
                {notice}
              </p>
            )}

            {loadingData ? (
              <p className="py-12 text-center text-muted-foreground">
                Cargando información de administración…
              </p>
            ) : tab === "overview" ? (
              <div className="mt-6 grid gap-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  {[
                    { label: "Cotizaciones", value: quotes.length },
                    { label: "Pendientes", value: pendingCount },
                    { label: "En revisión", value: reviewingCount },
                    { label: "Aceptadas", value: acceptedCount },
                    { label: "Confirmadas", value: confirmedCount },
                    { label: "Usuarios", value: profiles.length },
                  ].map((item) => (
                    <article
                      key={item.label}
                      className="admin-card rounded-2xl border border-border bg-card p-5 shadow-soft"
                    >
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="mt-2 font-display text-4xl font-semibold text-primary">
                        {item.value}
                      </p>
                    </article>
                  ))}
                </div>
                <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">
                      Actividad reciente
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {confirmedCount} cotizaciones confirmadas
                    </p>
                  </div>
                  {quotes.length === 0 ? (
                    <p className="mt-4 text-muted-foreground">
                      Todavía no hay cotizaciones.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-border">
                      {quotes.slice(0, 5).map((quote) => (
                        <li
                          key={quote.id}
                          className="flex flex-wrap justify-between gap-2 py-3"
                        >
                          <span>
                            <strong>
                              {quote.profiles?.full_name || quote.customer_email}
                            </strong>
                            {" · "}
                            {quote.services?.name || "Servicio"}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {quote.preferred_date} · {statuses.find((item) => item.value === quote.status)?.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={() => setTab("quotes")}
                    className="mt-4 text-sm font-semibold text-primary underline"
                  >
                    Ver todas las cotizaciones
                  </button>
                </div>
              </div>
            ) : tab === "quotes" ? (
              quotes.length === 0 ? (
                <p className="mt-6 rounded-3xl bg-card p-8 text-center text-muted-foreground shadow-soft">
                  Todavía no hay cotizaciones.
                </p>
              ) : (
                <div className="mt-6 grid gap-4">
                  <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:grid-cols-[minmax(0,1fr)_14rem]">
                    <label className="grid gap-1 text-sm font-semibold">
                      Buscar cliente o servicio
                      <input
                        type="search"
                        value={quoteSearch}
                        onChange={(event) => setQuoteSearch(event.target.value)}
                        placeholder="Nombre, correo o servicio"
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold">
                      Filtrar por estado
                      <select
                        value={quoteFilter}
                        onChange={(event) =>
                          setQuoteFilter(event.target.value as QuoteStatus | "all")
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      >
                        <option value="all">Todos los estados</option>
                        {statuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {visibleQuotes.length === 0 ? (
                    <p className="rounded-3xl bg-card p-8 text-center text-muted-foreground shadow-soft">
                      No hay cotizaciones que coincidan con el filtro.
                    </p>
                  ) : visibleQuotes.map((quote) => (
                    <article
                      key={quote.id}
                      className="admin-card rounded-3xl border border-border bg-card p-6 shadow-soft"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-5">
                        <div>
                          <p className="text-sm font-semibold text-primary">
                            {quote.profiles?.full_name || "Cliente"}
                          </p>
                          <h2 className="mt-1 font-display text-2xl font-semibold">
                            {quote.services?.name || "Servicio"}
                          </h2>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {quote.customer_email}
                            {quote.profiles?.phone
                              ? ` · ${quote.profiles.phone}`
                              : ""}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {quote.preferred_date} a las {quote.preferred_time.slice(0, 5)}
                          </p>
                          {quote.message && (
                            <p className="mt-3 whitespace-pre-wrap text-sm">
                              {quote.message}
                            </p>
                          )}
                        </div>
                        <div className="grid gap-2">
                          <p className="font-semibold text-primary">
                            {formatCLP(quote.price_clp)}
                          </p>
                          <label className="grid gap-1 text-xs font-semibold">
                            Estado
                            <select
                              aria-label={`Estado de cotización ${quote.id.slice(0, 8)}`}
                              value={quote.status}
                              disabled={updating === quote.id}
                              onChange={(event) => {
                                const nextStatus = statuses.find(
                                  (item) => item.value === event.target.value,
                                )?.value;
                                if (nextStatus) void updateStatus(quote.id, nextStatus);
                              }}
                              className="rounded-xl border border-input bg-background px-3 py-2 text-sm disabled:opacity-60"
                            >
                              {statuses.map((status) => (
                                <option key={status.value} value={status.value}>
                                  {status.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : tab === "services" ? (
              <div className="mt-6 grid gap-5">
                <form
                  onSubmit={(event) => void createService(event)}
                  className="admin-card grid gap-4 rounded-3xl border border-primary/20 bg-card p-6 shadow-soft sm:p-8"
                >
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                      Ampliar catálogo
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold">
                      Agregar un servicio
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Se publicará al guardarlo. Puedes ocultarlo después sin perder sus datos.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-sm font-semibold">
                      Nombre
                      <input
                        required
                        maxLength={100}
                        value={newService.name}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, name: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold">
                      Precio (CLP)
                      <input
                        required
                        type="number"
                        min={0}
                        step={1000}
                        value={newService.price}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, price: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold">
                      Duración (minutos)
                      <input
                        required
                        type="number"
                        min={1}
                        step={5}
                        value={newService.duration}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, duration: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold">
                      Descripción breve
                      <input
                        maxLength={180}
                        value={newService.short}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, short: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                      Descripción
                      <textarea
                        rows={3}
                        maxLength={2000}
                        value={newService.description}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, description: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                      Incluye (un elemento por línea)
                      <textarea
                        rows={3}
                        value={newService.includes}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, includes: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                      Imagen (URL HTTPS; opcional)
                      <input
                        type="url"
                        value={newService.imageUrl}
                        onChange={(event) =>
                          setNewService((current) => ({ ...current, imageUrl: event.target.value }))
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                      O sube una imagen desde tu dispositivo (JPG, PNG o WebP; máximo 5 MB)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                          setNewServiceImageFile(event.target.files?.[0] ?? null)
                        }
                        className="rounded-xl border border-input bg-background px-3 py-2 font-normal file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-4 file:py-2 file:font-semibold file:text-secondary-foreground"
                      />
                      {newServiceImageFile && (
                        <span className="flex items-center gap-3 text-xs font-normal text-muted-foreground">
                          {newServiceImageFile.name}
                          <button
                            type="button"
                            onClick={() => setNewServiceImageFile(null)}
                            className="font-semibold text-primary underline"
                          >
                            Quitar archivo
                          </button>
                        </span>
                      )}
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={creatingService}
                    className="account-primary-button bg-aurora-deep w-fit rounded-full px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {creatingService ? "Agregando…" : "Agregar servicio"}
                  </button>
                </form>
                {allServices.map((service) => {
                  const draft = drafts[service.id];
                  if (!draft) return null;
                  return (
                    <article
                      key={service.id}
                      className="admin-card grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-soft md:grid-cols-[12rem_minmax(0,1fr)]"
                    >
                      <img
                        src={service.image}
                        alt=""
                        className="aspect-[4/3] w-full rounded-2xl object-cover"
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-sm font-semibold">
                          Nombre
                          <input
                            value={draft.name}
                            onChange={(event) => updateServiceDraft(service.id, "name", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold">
                          Precio (CLP)
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            value={draft.price}
                            onChange={(event) => updateServiceDraft(service.id, "price", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold">
                          Duración (minutos)
                          <input
                            type="number"
                            min={1}
                            step={5}
                            value={draft.duration}
                            onChange={(event) => updateServiceDraft(service.id, "duration", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold">
                          Descripción breve
                          <input
                            value={draft.short}
                            onChange={(event) => updateServiceDraft(service.id, "short", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                          Descripción
                          <textarea
                            rows={3}
                            value={draft.description}
                            onChange={(event) => updateServiceDraft(service.id, "description", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                          Incluye (un elemento por línea)
                          <textarea
                            rows={3}
                            value={draft.includes}
                            onChange={(event) => updateServiceDraft(service.id, "includes", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                          Imagen (URL HTTPS; vacío usa la imagen predeterminada)
                          <input
                            type="url"
                            value={draft.imageUrl}
                            onChange={(event) => updateServiceDraft(service.id, "imageUrl", event.target.value)}
                            className="rounded-xl border border-input bg-background px-3 py-2 font-normal"
                          />
                        </label>
                        <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={draft.isActive}
                            onChange={(event) => updateServiceDraft(service.id, "isActive", event.target.checked)}
                            className="h-4 w-4 accent-primary"
                          />
                          Servicio visible y disponible para cotizar
                        </label>
                        <button
                          type="button"
                          disabled={savingService === service.id}
                          onClick={() => void saveService(draft)}
                          className="bg-aurora-deep rounded-full px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50 sm:col-span-2 sm:justify-self-start"
                        >
                          {savingService === service.id ? "Guardando…" : "Guardar servicio"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : tab === "users" ? (
              profiles.length === 0 ? (
                <p className="mt-6 rounded-3xl bg-card p-8 text-center text-muted-foreground shadow-soft">
                  Todavía no hay cuentas registradas.
                </p>
              ) : (
                <div className="admin-list-enter mt-6 grid gap-4">
                  <p className="rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">
                    Para dar acceso a alguien nuevo, debe registrarse y confirmar su correo primero. Después podrás asignarle el rol desde aquí; necesitará iniciar sesión nuevamente para que se apliquen los permisos.
                  </p>
                  {profiles.map((profile) => (
                    <article
                      key={profile.id}
                      className="admin-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-soft"
                    >
                      <div>
                        <p className="font-semibold">
                          {profile.full_name || "Sin nombre"}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {profile.email} · {profile.phone || "Sin teléfono"}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Registrado {new Date(profile.created_at).toLocaleDateString("es-CL")}
                          {" · "}
                          {profile.is_active ? "Cuenta activa" : "Cuenta desactivada"}
                          {" · "}
                          {profile.owner_enabled
                            ? "Propietaria del sitio"
                            : profile.admin_enabled
                              ? "Administrador"
                              : "Cliente"}
                        </p>
                      </div>
                      {isOwner && !profile.owner_enabled && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={updating === profile.id || profile.id === user.id}
                            onClick={() => void setProfileAdmin(profile)}
                            className="account-secondary-button rounded-full border border-primary/30 px-5 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {profile.id === user.id
                              ? "Tu cuenta propietaria"
                              : profile.admin_enabled
                                ? "Quitar admin"
                                : "Hacer admin"}
                          </button>
                          <button
                            type="button"
                            disabled={updating === profile.id || profile.id === user.id}
                            onClick={() => void setProfileActive(profile)}
                            className="account-secondary-button rounded-full border border-primary/30 px-5 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updating === profile.id
                              ? "Actualizando…"
                              : profile.is_active
                                ? "Suspender cuenta"
                                : "Restaurar cuenta"}
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )
            ) : (
              <form
                onSubmit={(event) => void saveContent(event)}
                className="mt-6 grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
              >
                {contentFields.map((field) => (
                  <label key={field.key} className="grid gap-1.5 text-sm font-semibold">
                    {field.label}
                    {field.multiline ? (
                      <textarea
                        rows={3}
                        maxLength={2000}
                        value={contentDraft[field.key]}
                        onChange={(event) =>
                          setContentDraft((current) => ({
                            ...current,
                            [field.key]: event.target.value,
                          }))
                        }
                        className="rounded-xl border border-input bg-background px-4 py-3 font-normal"
                      />
                    ) : (
                      <input
                        type={field.image ? "url" : "text"}
                        maxLength={2000}
                        value={contentDraft[field.key]}
                        onChange={(event) =>
                          setContentDraft((current) => ({
                            ...current,
                            [field.key]: event.target.value,
                          }))
                        }
                        className="rounded-xl border border-input bg-background px-4 py-3 font-normal"
                      />
                    )}
                  </label>
                ))}
                <button
                  type="submit"
                  disabled={savingContent}
                  className="bg-aurora-deep rounded-full px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50 sm:justify-self-start"
                >
                  {savingContent ? "Guardando…" : "Guardar contenido"}
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
