export function SupabaseSetupNotice() {
  return (
    <section className="rounded-3xl border border-primary/20 bg-card p-6 shadow-soft">
      <h2 className="font-display text-2xl font-semibold text-primary">
        Falta conectar Supabase
      </h2>
      <p className="mt-2 text-muted-foreground">
        La página ya está preparada para cuentas y cotizaciones. Para activarlas:
      </p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
        <li>
          Crea un proyecto en Supabase y ejecuta{" "}
          <code className="rounded bg-muted px-1">supabase/schema.sql</code> en
          el SQL Editor.
        </li>
        <li>
          Copia <code className="rounded bg-muted px-1">.env.example</code> como{" "}
          <code className="rounded bg-muted px-1">.env.local</code> y completa
          la URL del proyecto y la clave pública/anon.
        </li>
        <li>
          Reinicia el servidor con{" "}
          <code className="rounded bg-muted px-1">npm run dev</code>.
        </li>
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        No pongas la clave service_role en el navegador ni en el archivo .env
        público.
      </p>
    </section>
  );
}
