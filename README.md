# Armonía Reiki y Terapias Florales

Plataforma web integral diseñada para la difusión, gestión y solicitud de terapias complementarias y bienestar. Permite a los visitantes explorar los tratamientos disponibles, solicitar cotizaciones de manera rápida y segura sin necesidad de crear una cuenta previa, y ofrece un panel privado tanto para clientes como para la administración del centro.

---

## ¿Qué ofrece la plataforma?

### Para visitantes y clientes
* **Catálogo de terapias:** Presentación detallada de cada sesión (descripción, duración y valores actualizados), con opciones enfocadas en el equilibrio energético y la relajación.
* **Cotizaciones ágiles sin contraseña:** Cualquier persona puede solicitar una cotización ingresando su correo electrónico y validándolo mediante un código de un solo uso (OTP), sin fricciones ni formularios largos de registro.
* **Área privada ("Mi cuenta"):** Los usuarios que decidan registrarse pueden consultar el historial y estado de sus cotizaciones, además de actualizar sus datos personales (nombre, teléfono y correo electrónico).
* **Coordinación flexible:** Las solicitudes permiten indicar preferencias de horario para facilitar la posterior confirmación personalizada de la hora.

### Para la administración del centro
* **Gestión de solicitudes:** Panel centralizado para revisar, filtrar y actualizar el estado de cada cotización (*pendiente, en revisión, aceptada, confirmada, rechazada* o *cancelada*).
* **Catálogo autoadministrable:** Posibilidad de crear nuevos servicios, editar precios o duraciones, subir fotografías y activar o desactivar terapias según disponibilidad.
* **Edición de contenido público:** Control directo sobre los textos principales del sitio, horarios de atención, dirección e imágenes generales sin necesidad de modificar código.
* **Control de roles y cuentas:** Sistema jerárquico donde la cuenta propietaria puede designar administradores adicionales y gestionar el acceso de usuarios.

---

## Catálogo inicial de terapias (Temporada 2026)

| Terapia | Duración | Valor | Detalles |
| :--- | :---: | :---: | :--- |
| **Reiki Japonés Komyo ReikiDo** | 50 min | $20.000 CLP | Sesión tradicional de armonización energética. |
| **Terapia Floral Personalizada** | 50 min | $22.000 CLP | Evaluación individual e incluye preparado floral. |
| **Masaje de Relajación** | 50 min | $22.000 CLP | Terapia corporal para liberar tensiones físicas. |
| **Experiencia Armonía** | 100 min | $38.000 CLP | Sesión combinada de masaje de relajación + Reiki. |

*(Nota: Las solicitudes enviadas desde la web representan preferencias de horario; la reserva definitiva se coordina directamente tras el envío).*

---

## Arquitectura y Seguridad

El proyecto está construido como una Single Page Application (SPA) moderna utilizando **React**, **TypeScript**, **Vite** y **TanStack Router**, respaldada por **Supabase** para base de datos, autenticación y almacenamiento de imágenes.

* **Validación de identidad:** Los correos de cada cotización provienen directamente de tokens verificados por el servidor, evitando suplantaciones desde el navegador.
* **Protección contra abuso:** Límites integrados en base de datos para el envío de solicitudes por identidad y validación de sesión OTP reciente por cada cotización.
* **Privacidad de datos:** Políticas de seguridad a nivel de fila (RLS) que garantizan que cada cliente solo pueda visualizar su propio historial, además de normalización automática de teléfonos chilenos (`+569XXXXXXXX`).

---

## Guía rápida de instalación y despliegue

### 1. Desarrollo local
```bash
npm install
npm run dev
