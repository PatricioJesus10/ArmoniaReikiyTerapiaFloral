create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists is_active boolean not null default true;

do $$
begin
  if not exists (
    select 1
      from pg_constraint
     where conname = 'profiles_phone_format'
       and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_phone_format
      check (phone = '' or phone ~ '^\+569[0-9]{8}$');
  end if;
end;
$$;

create table if not exists public.services (
  id text primary key,
  name text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  price_clp integer not null check (price_clp >= 0),
  is_active boolean not null default true,
  short_description text not null default '',
  description text not null default '',
  includes text[] not null default '{}',
  image_url text,
  display_order integer not null default 0
);

insert into public.services (id, name, duration_minutes, price_clp)
values
  ('reiki-japones', 'Reiki Japonés Komyo ReikiDo', 50, 20000),
  ('terapia-floral', 'Terapia Floral Personalizada', 50, 22000),
  ('experiencia-armonia', 'Experiencia Armonía: Masaje + Reiki', 100, 38000),
  ('masaje-relajacion', 'Masaje de Relajación', 50, 22000)
on conflict (id) do nothing;

alter table public.services
  add column if not exists short_description text not null default '',
  add column if not exists description text not null default '',
  add column if not exists includes text[] not null default '{}',
  add column if not exists image_url text,
  add column if not exists display_order integer not null default 0;

do $$
begin
  if not exists (
    select 1
      from pg_constraint
     where conname = 'services_image_url_https'
       and conrelid = 'public.services'::regclass
  ) then
    alter table public.services
      add constraint services_image_url_https
      check (image_url is null or image_url ~ '^https://[^[:space:]]+$');
  end if;
end;
$$;

update public.services
   set short_description = 'Una pausa para recuperar la calma y conectar contigo.',
       description = 'Sesión de Reiki con imposición suave de manos, en un espacio tranquilo. Te recuestas vestida y te dejas acompañar en una experiencia de relajación profunda.',
       includes = array['Conversación inicial', 'Sesión de 50 minutos', 'Recomendaciones de autocuidado'],
       display_order = 1
 where id = 'reiki-japones' and short_description = '';

update public.services
   set short_description = 'Acompañamiento emocional con esencias florales y preparado personalizado.',
       description = 'Conversamos sobre lo que estás viviendo y preparo una fórmula floral personalizada para acompañar tu proceso emocional.',
       includes = array['Entrevista personalizada', 'Preparado floral incluido', 'Seguimiento por WhatsApp'],
       display_order = 2
 where id = 'terapia-floral' and short_description = '';

update public.services
   set short_description = 'Una experiencia combinada de masaje relajante y Reiki.',
       description = 'Combina masaje relajante y Reiki en una experiencia de 100 minutos para soltar tensiones y regalarte un momento de bienestar.',
       includes = array['Masaje relajante', 'Sesión de Reiki', '100 minutos de experiencia'],
       display_order = 3
 where id = 'experiencia-armonia' and short_description = '';

update public.services
   set short_description = 'Masaje suave para liberar tensiones y recuperar la calma.',
       description = 'Un espacio para desconectar del estrés diario. El masaje se realiza con aceite y movimientos suaves, buscando relajar los músculos y liberar tensiones.',
       includes = array['Masaje de 50 minutos', 'Aceite aromático', 'Recomendaciones de autocuidado'],
       display_order = 4
 where id = 'masaje-relajacion' and short_description = '';

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_email text not null,
  service_id text not null references public.services (id),
  price_clp integer not null check (price_clp >= 0),
  preferred_date date not null,
  preferred_time time not null,
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'pending'
    check (status in ('pending', 'reviewing', 'accepted', 'confirmed', 'rejected', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.quote_requests
  drop constraint if exists quote_requests_status_check;
alter table public.quote_requests
  add constraint quote_requests_status_check
  check (status in ('pending', 'reviewing', 'accepted', 'confirmed', 'rejected', 'cancelled'));

alter table public.quote_requests
  add column if not exists customer_email text;

update public.quote_requests as quote
   set customer_email = profile.email
  from public.profiles as profile
 where quote.user_id = profile.id
   and quote.customer_email is null;

alter table public.quote_requests
  alter column customer_email set not null;

alter table public.quote_requests
  drop constraint if exists quote_requests_user_id_fkey;
alter table public.quote_requests
  add constraint quote_requests_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

create table if not exists public.site_content (
  key text primary key check (
    key in (
      'home_hero_title',
      'home_hero_description',
      'home_welcome_title',
      'home_welcome_description',
      'about_hero_title',
      'about_hero_description',
      'services_hero_title',
      'services_hero_description',
      'booking_hours',
      'business_address',
      'home_welcome_image_url',
      'home_offer_image_url'
    )
  ),
  value text not null check (char_length(value) <= 2000),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

insert into public.site_content (key, value)
values
  ('home_hero_title', 'Regálate un momento para ti'),
  ('home_hero_description', 'Bienestar integral y conexión interior. Tu camino hacia la armonía de cuerpo, mente y alma comienza aquí.'),
  ('home_welcome_title', 'Un momento para volver a ti'),
  ('home_welcome_description', 'Conoce las experiencias, valores y horarios de atención de Armonía. Todas las sesiones se coordinan con reserva previa.'),
  ('about_hero_title', 'Un espacio para ti'),
  ('about_hero_description', 'Armonía reúne Reiki Japonés, terapia floral y masajes en un espacio de pausa, cuidado y conexión interior.'),
  ('services_hero_title', 'Servicios y valores'),
  ('services_hero_description', 'Elige el espacio de bienestar que más te acomode. Todas las sesiones requieren reserva previa.'),
  ('booking_hours', 'Viernes de 15:00 a 20:00 y sábados durante todo el día, siempre con reserva previa.'),
  ('business_address', 'Av. Camilo Henríquez 4106, Puente Alto (a un costado de Mall Plaza Tobalaba).'),
  ('home_welcome_image_url', ''),
  ('home_offer_image_url', '')
on conflict (key) do nothing;

create table if not exists public.quote_verification_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  used_at timestamptz not null default now()
);

alter table public.quote_verification_sessions enable row level security;
revoke all on public.quote_verification_sessions from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  verified_phone text;
begin
  if new.email_confirmed_at is null then
    return new;
  end if;

  verified_phone := coalesce(new.raw_user_meta_data ->> 'phone', '');
  if verified_phone = '' then
    return new;
  end if;

  if verified_phone !~ '^\+569[0-9]{8}$' then
    raise exception 'Ingresa un teléfono celular chileno válido.';
  end if;

  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Cliente'),
    verified_phone
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

create or replace function public.consume_quote_verification()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  claims jsonb := auth.jwt();
  otp_timestamp double precision;
  verified_session_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión para solicitar una cotización.';
  end if;

  select max(nullif(method.value ->> 'timestamp', '')::double precision)
    into otp_timestamp
    from jsonb_array_elements(
      case
        when jsonb_typeof(claims -> 'amr') = 'array' then claims -> 'amr'
        else '[]'::jsonb
      end
    ) as method(value)
   where coalesce(method.value ->> 'method', method.value #>> '{}') = 'otp';

  if otp_timestamp is null
     or to_timestamp(otp_timestamp) < now() - interval '15 minutes'
     or to_timestamp(otp_timestamp) > now() + interval '30 seconds' then
    raise exception 'Verifica tu correo con un código vigente antes de cotizar.';
  end if;

  verified_session_id := nullif(claims ->> 'session_id', '')::uuid;
  if verified_session_id is null then
    raise exception 'No se encontró la sesión de verificación. Solicita un nuevo código.';
  end if;

  insert into public.quote_verification_sessions (session_id, user_id)
  values (verified_session_id, auth.uid())
  on conflict (session_id) do nothing;

  if not found then
    raise exception 'Este código ya fue utilizado. Solicita uno nuevo para otra cotización.';
  end if;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.update_my_profile(
  p_full_name text,
  p_phone text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  safe_name text := trim(coalesce(p_full_name, ''));
begin
  if auth.uid() is null or not public.is_account_active() then
    raise exception 'Esta cuenta no puede editar sus datos.';
  end if;

  if char_length(safe_name) < 2 or char_length(safe_name) > 100 then
    raise exception 'El nombre debe tener entre 2 y 100 caracteres.';
  end if;

  if coalesce(p_phone, '') !~ '^\+569[0-9]{8}$' then
    raise exception 'Ingresa un celular chileno válido.';
  end if;

  update public.profiles
     set full_name = safe_name,
         phone = p_phone
   where id = auth.uid();

  if not found then
    raise exception 'No se encontró el perfil de esta cuenta.';
  end if;

  update auth.users
     set raw_user_meta_data =
           coalesce(raw_user_meta_data, '{}'::jsonb)
           || jsonb_build_object('full_name', safe_name, 'phone', p_phone),
         updated_at = now()
   where id = auth.uid();
end;
$$;

create or replace function public.is_account_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select profile.is_active
        from public.profiles as profile
       where profile.id = (select auth.uid())
    ),
    true
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from auth.users as auth_user
     where auth_user.id = (select auth.uid())
       and coalesce(auth_user.raw_app_meta_data ->> 'role', '') in ('admin', 'owner')
       and public.is_account_active()
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from auth.users as auth_user
     where auth_user.id = (select auth.uid())
       and coalesce(auth_user.raw_app_meta_data ->> 'role', '') = 'owner'
       and public.is_account_active()
  );
$$;

update auth.users
   set raw_app_meta_data =
         coalesce(raw_app_meta_data, '{}'::jsonb)
         || jsonb_build_object('role', 'owner'),
       updated_at = now()
 where lower(email) = lower('armoniareikiyterapiafloral@gmail.com')
   and coalesce(raw_app_meta_data ->> 'role', '') = 'admin';

create or replace function public.prepare_quote_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_price integer;
  verified_email text;
begin
  if auth.uid() is null then
    raise exception 'Verifica tu correo antes de solicitar una cotización.';
  end if;

  if exists (
    select 1
      from public.profiles
     where id = auth.uid()
       and not is_active
  ) then
    raise exception 'Esta cuenta no puede enviar cotizaciones. Contacta a Armonía.';
  end if;

  verified_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  if verified_email = '' then
    raise exception 'No se encontró el correo verificado. Solicita un nuevo código.';
  end if;

  if new.preferred_date < current_date then
    raise exception 'La fecha solicitada debe ser hoy o posterior.';
  end if;

  select price_clp
    into current_price
    from public.services
   where id = new.service_id and is_active;

  if not found then
    raise exception 'El servicio seleccionado no está disponible.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(auth.uid()::text)::bigint
  );

  if (
    select count(*)
      from public.quote_requests
     where user_id = auth.uid()
       and created_at >= now() - interval '15 minutes'
  ) >= 3 then
    raise exception 'Alcanzaste el máximo de 3 cotizaciones cada 15 minutos.';
  end if;

  if (
    select count(*)
      from public.quote_requests
     where user_id = auth.uid()
       and created_at >= now() - interval '24 hours'
  ) >= 10 then
    raise exception 'Alcanzaste el máximo de 10 cotizaciones en 24 horas.';
  end if;

  perform public.consume_quote_verification();

  new.user_id := auth.uid();
  new.customer_email := verified_email;
  new.price_clp := current_price;
  new.status := 'pending';
  return new;
end;
$$;

drop trigger if exists before_quote_request_insert on public.quote_requests;
create trigger before_quote_request_insert
  before insert on public.quote_requests
  for each row execute procedure public.prepare_quote_request();

create or replace function public.admin_set_quote_status(
  p_quote_request_id uuid,
  p_new_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'No tienes permiso para cambiar el estado de las solicitudes.';
  end if;

  if p_new_status not in (
    'pending',
    'reviewing',
    'accepted',
    'confirmed',
    'rejected',
    'cancelled'
  ) then
    raise exception 'El estado solicitado no es válido.';
  end if;

  update public.quote_requests
     set status = p_new_status
   where id = p_quote_request_id;

  if not found then
    raise exception 'No se encontró la solicitud.';
  end if;
end;
$$;

create or replace function public.admin_set_profile_active(
  p_user_id uuid,
  p_is_active boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'No tienes permiso para administrar usuarios.';
  end if;

  if p_user_id = auth.uid() and not p_is_active then
    raise exception 'No puedes desactivar tu propia cuenta de administración.';
  end if;

  if exists (
    select 1
      from auth.users
     where id = p_user_id
       and raw_app_meta_data ->> 'role' = 'owner'
  ) then
    raise exception 'No se puede suspender a la cuenta propietaria.';
  end if;

  update public.profiles
     set is_active = p_is_active
   where id = p_user_id;

  if not found then
    raise exception 'No se encontró la cuenta.';
  end if;
end;
$$;

create or replace function public.admin_list_user_roles()
returns table (user_id uuid, admin_enabled boolean, owner_enabled boolean)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'No tienes permiso para consultar los roles de usuarios.';
  end if;

  return query
    select profile.id,
           coalesce(auth_user.raw_app_meta_data ->> 'role', '') = 'admin',
           coalesce(auth_user.raw_app_meta_data ->> 'role', '') = 'owner'
      from public.profiles as profile
      join auth.users as auth_user on auth_user.id = profile.id;
end;
$$;

create or replace function public.admin_set_user_admin(
  p_user_id uuid,
  p_is_admin boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_app_metadata jsonb;
begin
  if not public.is_owner() then
    raise exception 'No tienes permiso para administrar roles.';
  end if;

  if p_user_id = auth.uid() and not p_is_admin then
    raise exception 'No puedes quitarte tus propios permisos de administración.';
  end if;

  select auth_user.raw_app_meta_data
    into current_app_metadata
    from auth.users as auth_user
    join public.profiles as profile on profile.id = auth_user.id
   where auth_user.id = p_user_id
     and auth_user.email_confirmed_at is not null;

  if not found then
    raise exception 'Solo puedes asignar permisos a una cuenta registrada y confirmada.';
  end if;

  if coalesce(current_app_metadata ->> 'role', '') = 'owner' then
    raise exception 'La cuenta propietaria no se puede modificar desde el panel.';
  end if;

  update auth.users
     set raw_app_meta_data = case
       when p_is_admin then
         coalesce(current_app_metadata, '{}'::jsonb) || jsonb_build_object('role', 'admin')
       else
         coalesce(current_app_metadata, '{}'::jsonb) - 'role'
     end,
         updated_at = now()
   where id = p_user_id;
end;
$$;

create or replace function public.set_site_content_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists set_site_content_metadata on public.site_content;
create trigger set_site_content_metadata
  before insert or update on public.site_content
  for each row execute procedure public.set_site_content_metadata();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.quote_requests enable row level security;
alter table public.site_content enable row level security;

drop policy if exists "Profiles visible to owner and admins" on public.profiles;
create policy "Profiles visible to owner and admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (
    id = (select auth.uid())
    and (select public.is_account_active())
  )
  with check (
    id = (select auth.uid())
    and (select public.is_account_active())
  );

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services for select to anon, authenticated
  using (is_active);

drop policy if exists "Admins read all services" on public.services;
create policy "Admins read all services"
  on public.services for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins update services" on public.services;
create policy "Admins update services"
  on public.services for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins insert services" on public.services;
create policy "Admins insert services"
  on public.services for insert to authenticated
  with check ((select public.is_admin()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'service-images',
  'service-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload service images" on storage.objects;
create policy "Admins upload service images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'service-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins remove service images" on storage.objects;
create policy "Admins remove service images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'service-images'
    and (select public.is_admin())
  );

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "Admins insert site content" on public.site_content;
create policy "Admins insert site content"
  on public.site_content for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update site content" on public.site_content;
create policy "Admins update site content"
  on public.site_content for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Users read their own requests and admins read all" on public.quote_requests;
create policy "Users read their own requests and admins read all"
  on public.quote_requests for select to authenticated
  using (
    (
      user_id = (select auth.uid())
      and (select public.is_account_active())
    )
    or (select public.is_admin())
  );

drop policy if exists "Users create their own requests" on public.quote_requests;
create policy "Users create their own requests"
  on public.quote_requests for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.services
       where services.id = quote_requests.service_id
         and services.is_active
    )
  );

grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant select on public.services to anon, authenticated;
grant update (
  name,
  duration_minutes,
  price_clp,
  is_active,
  short_description,
  description,
  includes,
  image_url,
  display_order
) on public.services to authenticated;
grant insert (
  id,
  name,
  duration_minutes,
  price_clp,
  is_active,
  short_description,
  description,
  includes,
  image_url,
  display_order
) on public.services to authenticated;
grant select, insert on public.quote_requests to authenticated;
grant select on public.site_content to anon, authenticated;
grant insert (key, value), update (value)
  on public.site_content to authenticated;

revoke all on function public.admin_set_quote_status(uuid, text) from public;
grant execute on function public.admin_set_quote_status(uuid, text) to authenticated;
revoke all on function public.admin_set_profile_active(uuid, boolean) from public;
grant execute on function public.admin_set_profile_active(uuid, boolean) to authenticated;
revoke all on function public.admin_list_user_roles() from public;
grant execute on function public.admin_list_user_roles() to authenticated;
revoke all on function public.admin_set_user_admin(uuid, boolean) from public;
grant execute on function public.admin_set_user_admin(uuid, boolean) to authenticated;
revoke all on function public.update_my_profile(text, text) from public;
grant execute on function public.update_my_profile(text, text) to authenticated;
revoke all on function public.is_account_active() from public;
grant execute on function public.is_account_active() to authenticated;
revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
revoke all on function public.consume_quote_verification() from public, anon, authenticated;

notify pgrst, 'reload schema';
