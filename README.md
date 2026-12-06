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

### Códigos de correo y datos de registro

El sitio acepta códigos de verificación de 6 u 8 dígitos, según el largo
configurado en Supabase. Si prefieres que sean de seis, ajusta **OTP length** en
Authentication → Providers → Email. Para recibirlos por correo:

1. En **Authentication → Providers → Email**, activa **Confirm email**.
2. En **Authentication → URL Configuration**, agrega las URLs de desarrollo
   `http://127.0.0.1:5173/**` y `http://localhost:5173/**` a **Redirect URLs**.
   El flujo del sitio devuelve la confirmación al mismo origen desde el que se
   creó la cuenta; evita configurar una dirección IP como destino.
3. En **Authentication → Email Templates → Confirm signup**, usa `{{ .Token }}`
   en lugar de `{{ .ConfirmationURL }}`. Ejemplo:

   ```html
   <h2>Confirma tu correo</h2>
   <p>Ingresa el código de verificación en Armonía:</p>
   <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px">{{ .Token }}</p>
   ```

4. En la plantilla **Magic link**, usa también `{{ .Token }}` en lugar de
   `{{ .ConfirmationURL }}`. Esa plantilla entrega el código para validar cada
   cotización, incluso si la persona no creó una cuenta previamente.
5. Configura un proveedor SMTP propio en **Project Settings → Authentication →
   SMTP Settings** para entregar correos a tus clientes. El envío SMTP de prueba
   de Supabase puede tener destinatarios limitados.
6. Conserva los límites de frecuencia de correo de Supabase Auth para reducir
   solicitudes automatizadas de códigos. Si más adelante activas CAPTCHA en
   Supabase, primero integra el proveedor CAPTCHA en los formularios para que
   puedan enviar el token de desafío.

Para cotizar no hace falta crear una cuenta ni una contraseña: se ingresa un
correo, se confirma el código recibido y luego se envía la solicitud. Supabase
mantiene una identidad de acceso sin contraseña para verificar el código; el
correo guardado en cada solicitud se toma del token verificado, no de un valor
que el navegador pueda falsificar. El perfil normal solo se crea al completar
el registro con teléfono.

La base de datos exige una autenticación OTP reciente para cada cotización.
Cada sesión de código permite una sola solicitud; además, cada identidad tiene
un máximo de 3 cotizaciones cada 15 minutos y 10 cada 24 horas. Estas
validaciones también se aplican si alguien intenta insertar solicitudes
directamente, saltándose la interfaz. Supabase Auth también limita el envío de
códigos; conserva esos límites activos y configura CAPTCHA si tu proyecto lo
requiere. Una cuenta registrada desactivada desde administración no puede
cotizar; sus datos no se eliminan.

El teléfono acepta `9XXXXXXXX`, `569XXXXXXXX` o `+569XXXXXXXX` y se guarda
normalizado como número chileno internacional.

### Acceso de administración

La cuenta propietaria es `armoniareikiyterapiafloral@gmail.com`. Debe estar
registrada, tener el correo confirmado y el rol `admin` en `app_metadata`
(nunca en `user_metadata`) antes de ejecutar el esquema. El SQL eleva esa cuenta
a `owner`; después, cierra e inicia sesión para renovar sus permisos. Si la
cuenta todavía no tiene ese rol, asígnalo a esa cuenta desde Supabase
Authentication → Users → Edit user → App Metadata y vuelve a ejecutar el SQL.
Nunca pongas la clave `service_role` en el frontend.

Solo la cuenta `owner` puede otorgar o quitar permisos de administrador y
suspender o restaurar cuentas. Los demás administradores pueden gestionar el
contenido, servicios y cotizaciones, pero no pueden modificar cuentas ni roles.
La suspensión es reversible y conserva el historial de cotizaciones; no se
eliminan físicamente cuentas desde el panel. Quien reciba un rol debe cerrar
sesión y volver a entrar. La base de datos comprueba los permisos antes de cada
operación administrativa.

El panel permite revisar y filtrar cotizaciones, asignar estados (pendiente, en
revisión, aceptada, confirmada, rechazada o cancelada), crear y editar servicios,
activar/desactivar servicios y, para la cuenta propietaria, gestionar cuentas y
administradores; también permite
editar textos principales, horarios, dirección e imágenes públicas. Para crear
un servicio nuevo se genera su identificador desde el nombre; si existe una
cuenta nueva que deba administrar, primero debe registrarse y confirmar su
correo. Las imágenes externas deben usar una URL HTTPS. Al ejecutar el esquema
se crea el bucket público `service-images`, que admite imágenes JPG, PNG y WebP
de hasta 5 MB; solo los administradores activos pueden cargarlas desde el
formulario de servicios.

Desde **Mi cuenta → Mis datos**, cada usuario puede cambiar su nombre y
teléfono. Los cambios de correo se solicitan a Supabase Auth y solo se aplican
después de completar la confirmación enviada por Supabase.

## Publicar en Netlify

1. Importa el repositorio en Netlify y configura el comando de compilación
   `npm run build` y el directorio de publicación `dist`. El archivo
   [`public/_redirects`](./public/_redirects) conserva las rutas de la app al
   recargar páginas como `/administracion` o `/cuenta`.
2. En **Site configuration → Environment variables**, agrega
   `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los valores públicos de
   Supabase. No agregues `service_role` ni subas `.env.local` al repositorio.
3. En Supabase → Authentication → URL Configuration, establece como **Site URL**
   el dominio de Netlify y agrega `https://TU-SITIO.netlify.app/**` a **Redirect
   URLs**. Conserva también las URLs locales si seguirás desarrollando.
4. Comprueba en Supabase que el SMTP, las plantillas de correo y la confirmación
   de email siguen configurados para el dominio publicado.
5. Inicia un nuevo deploy después de guardar variables de entorno. La
   compilación se puede comprobar localmente con `npm run build`.

## Servicios y cotizaciones

El catálogo inicial usa los precios y duraciones de la temporada 2026:

- Reiki Japonés Komyo ReikiDo: 50 min, $20.000 CLP.
- Terapia Floral Personalizada: 50 min, $22.000 CLP (preparado floral incluido).
- Experiencia Armonía (masaje + Reiki): 100 min, $38.000 CLP.
- Masaje de Relajación: 50 min, $22.000 CLP.

Las solicitudes son preferencias de horario, no reservas confirmadas. La
confirmación se coordina después del envío.
