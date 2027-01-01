-- Où Manger : schéma cible (projet Supabase NEUF). Remplace schema.sql, conservé pour l'historique.
-- payments_and_subscriptions.sql n'est PAS à exécuter au lancement (aucun paiement).

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);
-- Un compte est toujours client. Il est aussi vendeur s'il possède une boutique.
create table public.admins (user_id uuid primary key references public.profiles(id) on delete cascade);

create table public.app_settings (key text primary key, value jsonb not null, public boolean not null default false);
insert into public.app_settings values ('launch_free','true',true), ('trial_days','null',true);

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  legacy_id text,
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 600),
  announcement text check (char_length(announcement) <= 200),
  category text not null check (category in ('attieke','foutou','local','fastfood','grillades','patisserie','autre')),
  quartier text not null check (char_length(quartier) between 1 and 80),
  city text not null check (char_length(city) between 1 and 80),
  landmark text not null check (char_length(landmark) between 1 and 160),
  lat double precision check (lat between -90 and 90), lng double precision check (lng between -180 and 180),
  precise_location boolean not null default false,
  phone text not null check (phone ~ '^[0-9]{8}$'),  -- numéro PUBLIC du commerce
  hours jsonb not null check (pg_column_size(hours) < 1000),
  force_closed boolean not null default false, force_open boolean not null default false,
  avatar_path text check (avatar_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)$'), color text check (color ~ '^#[0-9A-Fa-f]{6}$'),
  verified boolean not null default false,            -- administrateur seulement
  suspended boolean not null default false,           -- administrateur seulement
  subscription_expires_at timestamptz,                -- administrateur seulement
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  legacy_id text,
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 600),
  price integer not null check (price between 50 and 1000000),
  category text not null check (category in ('attieke','foutou','local','fastfood','grillades','patisserie','autre')),
  custom_category text check (char_length(custom_category) <= 40),
  photo_paths text[] not null default '{}' check (cardinality(photo_paths) <= 5
    and (cardinality(photo_paths) = 0 or array_to_string(photo_paths, ',') ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)(,[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg))*$')),
  available boolean not null default true, archived boolean not null default false,
  hidden_by_admin boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (vendor_id, legacy_id)
);
create index on public.dishes (vendor_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete cascade,   -- null : avis sur le commerce
  author_id uuid references public.profiles(id) on delete set null, -- compte supprimé : avis anonymisé
  author_name text not null default '',
  rating smallint check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  quartier text not null default '' check (char_length(quartier) <= 80),
  hidden_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  check (rating is not null or comment <> '')
);
create unique index reviews_un_par_cible on public.reviews (vendor_id, author_id, dish_id) nulls not distinct where author_id is not null;

create table public.favorites (   -- plats uniquement
  user_id uuid not null references public.profiles(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, dish_id)
);
-- Anciens favoris vendeurs : archivés, jamais affichés, récupérables.
create table public.favorites_vendors_archive (
  user_id uuid not null references public.profiles(id) on delete cascade,
  vendor_legacy_id text not null, archived_at timestamptz not null default now(),
  primary key (user_id, vendor_legacy_id)
);

create table public.events (
  id bigint generated always as identity primary key,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('dish_view','profile_visit','directions','favorite','whatsapp')),
  created_at timestamptz not null default now()
);
create index on public.events (vendor_id, created_at);
create index on public.events (user_id, created_at);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('vendor','dish','review')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 300),
  status text not null default 'open' check (status in ('open','accepted','rejected','appealed')),
  resolution text, handled_by uuid, handled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid not null, action text not null, target text not null, detail jsonb,
  created_at timestamptz not null default now()
);
