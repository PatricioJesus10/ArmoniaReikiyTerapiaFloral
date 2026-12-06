# Armonía Reiki y Terapias Florales

Sitio web en React, TypeScript, Vite y TanStack Router. Incluye catálogo editable,
registro e inicio de sesión con Supabase, verificación por correo con códigos de
un solo uso, solicitudes de cotización e historial privado por usuario.

## Desarrollo local

```sh
npm install
npm run dev
```

Vite muestra la dirección local en la terminal, normalmente
`http://localhost:5173/`.

## Conectar Supabase

1. Crea un proyecto en Supabase.
2. Abre **SQL Editor**, copia y ejecuta [`supabase/schema.sql`](./supabase/schema.sql).
   Si ya habías instalado el esquema, vuelve a ejecutarlo para aplicar las
   protecciones de OTP y las tablas del panel; el script conserva los precios y
   el contenido que ya hayas editado.
3. Copia `.env.example` a `.env.local`.
4. Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con la URL del
   proyecto y la clave pública/anon de **Project Settings → API**.
5. Reinicia `npm run dev`.

No uses la clave `service_role` en el frontend. La base de datos aplica RLS:
cada cliente solo puede consultar sus propias solicitudes. El precio y el
estado inicial se asignan en PostgreSQL, no se aceptan desde el formulario.

### Códigos de correo

Para exigir códigos de seis dígitos en el registro y antes de cada cotización:

1. En **Authentication → Providers → Email**, activa **Confirm email**.
2. En **Authentication → Email Templates → Confirm signup**, usa `{{ .Token }}`
   en lugar de `{{ .ConfirmationURL }}`. Ejemplo:

   ```html
   <h2>Confirma tu correo</h2>
   <p>Ingresa este código de 6 dígitos en Armonía:</p>
   <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px">{{ .Token }}</p>
   ```

3. En la plantilla **Magic link**, usa también `{{ .Token }}` en lugar de
   `{{ .ConfirmationURL }}`. Esa plantilla entrega el código para validar cada
   cotización.
4. Configura un proveedor SMTP propio en **Project Settings → Authentication →
   SMTP Settings** para entregar correos a tus clientes. El envío SMTP de prueba
   de Supabase puede tener destinatarios limitados.
5. Conserva los límites de frecuencia de correo de Supabase Auth para reducir
   solicitudes automatizadas de códigos. Si más adelante activas CAPTCHA en
   Supabase, primero integra el proveedor CAPTCHA en los formularios para que
   puedan enviar el token de desafío.

La base de datos crea el perfil solo después de confirmar el correo y exige una
autenticación OTP reciente para cada cotización. Cada sesión de código permite
una sola solicitud; además, cada cuenta tiene un máximo de 3 cotizaciones cada
15 minutos y 10 cada 24 horas. Estas validaciones también se aplican si alguien
intenta insertar solicitudes directamente, saltándose la interfaz. Una cuenta
desactivada desde administración no puede cotizar; todavía puede iniciar sesión
y sus datos no se eliminan.

### Acceso de administración

Para habilitar la página `/administracion`, asigna `{"role":"admin"}` en el
`app_metadata` del usuario administrador desde Supabase (no desde
`user_metadata`). La base de datos comprueba ese rol antes de permitir consultar
todas las solicitudes o cambiar sus estados. El panel incluye resumen y estados
de cotizaciones, edición de servicios y precios, activación de cuentas y edición
de textos, horarios, dirección e imágenes públicas. Las imágenes externas deben
usar una URL HTTPS. La asignación de roles de administrador sigue siendo manual
desde Supabase para evitar que un usuario se conceda permisos desde la página.

## Servicios y cotizaciones

El catálogo inicial usa los precios y duraciones de la temporada 2026:

- Reiki Japonés Komyo ReikiDo: 50 min, $20.000 CLP.
- Terapia Floral Personalizada: 50 min, $22.000 CLP (preparado floral incluido).
- Experiencia Armonía (masaje + Reiki): 100 min, $38.000 CLP.
- Masaje de Relajación: 50 min, $22.000 CLP.

Las solicitudes son preferencias de horario, no reservas confirmadas. La
confirmación se coordina después del envío.
