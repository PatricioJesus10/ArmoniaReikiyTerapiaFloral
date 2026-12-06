import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { services as defaultServices, type Service } from "@/data/services";
import defaultServiceImage from "@/assets/armonia-bienvenida.jpg";
import { getErrorMessage } from "@/lib/error-message";
import { supabase } from "@/lib/supabase";

export const defaultSiteContent = {
  home_hero_title: "Regálate un momento para ti",
  home_hero_description:
    "Bienestar integral y conexión interior. Tu camino hacia la armonía de cuerpo, mente y alma comienza aquí.",
  home_welcome_title: "Un momento para volver a ti",
  home_welcome_description:
    "Conoce las experiencias, valores y horarios de atención de Armonía. Todas las sesiones se coordinan con reserva previa.",
  about_hero_title: "Un espacio para ti",
  about_hero_description:
    "Armonía reúne Reiki Japonés, terapia floral y masajes en un espacio de pausa, cuidado y conexión interior.",
  services_hero_title: "Servicios y valores",
  services_hero_description:
    "Elige el espacio de bienestar que más te acomode. Todas las sesiones requieren reserva previa.",
  booking_hours:
    "Viernes de 15:00 a 20:00 y sábados durante todo el día, siempre con reserva previa.",
  business_address:
    "Av. Camilo Henríquez 4106, Puente Alto (a un costado de Mall Plaza Tobalaba).",
  home_welcome_image_url: "",
  home_offer_image_url: "",
} as const;

export type SiteContentKey = keyof typeof defaultSiteContent;
export type SiteContent = Record<SiteContentKey, string>;

interface SiteDataContextValue {
  allServices: Service[];
  services: Service[];
  content: SiteContent;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [allServices, setAllServices] = useState(defaultServices);
  const [content, setContent] = useState<SiteContent>({
    ...defaultSiteContent,
  });
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [serviceResult, contentResult] = await Promise.all([
        supabase
          .from("services")
          .select(
            "id, name, duration_minutes, price_clp, is_active, short_description, description, includes, image_url, display_order",
          )
          .order("display_order", { ascending: true }),
        supabase.from("site_content").select("key, value"),
      ]);

      if (serviceResult.error) throw serviceResult.error;
      if (contentResult.error) throw contentResult.error;

      const fallbacks = new Map(defaultServices.map((service) => [service.id, service]));
      const mappedServices = serviceResult.data.map((row) => {
        const fallback = fallbacks.get(row.id);
        return {
          id: row.id,
          name: row.name,
          durationMinutes: row.duration_minutes,
          priceCLP: row.price_clp,
          image:
            row.image_url?.startsWith("https://")
              ? row.image_url
              : fallback?.image ?? defaultServiceImage,
          imageUrl: row.image_url,
          short: row.short_description,
          description: row.description,
          includes: row.includes ?? [],
          isActive: row.is_active,
        };
      });

      const nextContent: SiteContent = { ...defaultSiteContent };
      for (const row of contentResult.data) {
        if (Object.prototype.hasOwnProperty.call(nextContent, row.key)) {
          nextContent[row.key as SiteContentKey] = row.value;
        }
      }

      setAllServices(mappedServices);
      setContent(nextContent);
      setError(null);
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, "No se pudo cargar el contenido."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      allServices,
      services: allServices.filter((service) => service.isActive),
      content,
      loading,
      error,
      refresh,
    }),
    [allServices, content, loading, error, refresh],
  );

  return (
    <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const context = useContext(SiteDataContext);
  if (!context) {
    throw new Error("useSiteData debe usarse dentro de SiteDataProvider.");
  }
  return context;
}
