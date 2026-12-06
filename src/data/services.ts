import reikiImage from "@/assets/reiki.jpg";
import floralImage from "@/assets/terapia-floral-personalizada.jpg";
import experienceImage from "@/assets/experiencia-armonia.jpg";
import massageImage from "@/assets/masajes.jpg";

export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  priceCLP: number;
  image: string;
  imageUrl: string | null;
  short: string;
  description: string;
  includes: string[];
  isActive: boolean;
}

export const services: Service[] = [
  {
    id: "reiki-japones",
    name: "Reiki Japonés Komyo ReikiDo",
    durationMinutes: 50,
    priceCLP: 20000,
    image: reikiImage,
    imageUrl: null,
    short: "Una pausa para recuperar la calma y conectar contigo.",
    description:
      "Sesión de Reiki con imposición suave de manos, en un espacio tranquilo. Te recuestas vestida y te dejas acompañar en una experiencia de relajación profunda.",
    includes: [
      "Conversación inicial",
      "Sesión de 50 minutos",
      "Recomendaciones de autocuidado",
    ],
    isActive: true,
  },
  {
    id: "terapia-floral",
    name: "Terapia Floral Personalizada",
    durationMinutes: 50,
    priceCLP: 22000,
    image: floralImage,
    imageUrl: null,
    short: "Acompañamiento emocional con esencias florales y preparado personalizado.",
    description:
      "Conversamos sobre lo que estás viviendo y preparo una fórmula floral personalizada para acompañar tu proceso emocional.",
    includes: [
      "Entrevista personalizada",
      "Preparado floral incluido",
      "Seguimiento por WhatsApp",
    ],
    isActive: true,
  },
  {
    id: "experiencia-armonia",
    name: "Experiencia Armonía: Masaje + Reiki",
    durationMinutes: 100,
    priceCLP: 38000,
    image: experienceImage,
    imageUrl: null,
    short: "Una experiencia combinada de masaje relajante y Reiki.",
    description:
      "Combina masaje relajante y Reiki en una experiencia de 100 minutos para soltar tensiones y regalarte un momento de bienestar.",
    includes: [
      "Masaje relajante",
      "Sesión de Reiki",
      "100 minutos de experiencia",
    ],
    isActive: true,
  },
  {
    id: "masaje-relajacion",
    name: "Masaje de Relajación",
    durationMinutes: 50,
    priceCLP: 22000,
    image: massageImage,
    imageUrl: null,
    short: "Masaje suave para liberar tensiones y recuperar la calma.",
    description:
      "Un espacio para desconectar del estrés diario. El masaje se realiza con aceite y movimientos suaves, buscando relajar los músculos y liberar tensiones.",
    includes: [
      "Masaje de 50 minutos",
      "Aceite aromático",
      "Recomendaciones de autocuidado",
    ],
    isActive: true,
  },
];

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const BOOKING_HOURS =
  "Viernes de 15:00 a 20:00 y sábados durante todo el día, siempre con reserva previa.";

export const BUSINESS_ADDRESS =
  "Av. Camilo Henríquez 4106, Puente Alto (a un costado de Mall Plaza Tobalaba).";
