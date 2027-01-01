-- OBSOLÈTE au lancement : ne pas exécuter. Voir supabase/migrations/ (testées par supabase/tests/run.sh).
-- 123go — schéma Supabase prévu (à brancher à la place du stockage local)
-- Principe : les autorisations sont appliquées PAR LA BASE (RLS), jamais seulement par l'interface.

create type user_role as enum ('client', 'vendor');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role user_role not null default 'client',   -- défini à l'inscription, non modifiable par l'utilisateur
  created_at timestamptz default now()
);

create table vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references profiles(id) on delete cascade,
  name text not null, description text, category text not null,
  quartier text not null, city text default 'Ouagadougou', landmark text,
  lat double precision, lng double precision, precise_location boolean default false,
  phone text not null,                       -- numéro PUBLIC du commerce (pas celui du compte)
  hours jsonb not null, force_closed boolean default false,
  verified boolean default false,            -- modifiable uniquement par un administrateur (service role)
  avatar_url text, subscription_plan text, subscription_expires_at timestamptz
);

create table dishes (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  name text not null, description text, price integer not null check (price >= 50),
  category text not null, photo_url text, available boolean default true,
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null, quartier text, photo_url text,
  created_at timestamptz default now(),
  unique (vendor_id, author_id)
);

create table favorites (
  user_id uuid not null references profiles(id) on delete cascade,
  dish_id uuid references dishes(id) on delete cascade,
  vendor_id uuid references vendors(id) on delete cascade,
  created_at timestamptz default now(),
  check (dish_id is not null or vendor_id is not null)
);

create table events (   -- visibilité uniquement (pas des ventes)
  id bigint generated always as identity primary key,
  vendor_id uuid not null references vendors(id) on delete cascade,
  type text not null check (type in ('dish_view','profile_visit','directions','favorite','whatsapp','qr_scan')),
  dish_id uuid, created_at timestamptz default now()
);

-- Row Level Security
alter table profiles  enable row level security;
alter table vendors   enable row level security;
alter table dishes    enable row level security;
alter table reviews   enable row level security;
alter table favorites enable row level security;
alter table events    enable row level security;

create or replace function is_vendor() returns boolean language sql stable as
  $$ select exists (select 1 from profiles where id = auth.uid() and role = 'vendor') $$;

-- profils : chacun ne lit/modifie que le sien (les données privées ne sont jamais publiques)
create policy "profil: lecture perso" on profiles for select using (id = auth.uid());
create policy "profil: maj perso"     on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));

-- vendeurs : lecture publique si abonnement actif ; écriture par le propriétaire seulement
create policy "vendeurs: lecture publique" on vendors for select using (subscription_expires_at > now() or owner_id = auth.uid());
create policy "vendeurs: création" on vendors for insert with check (owner_id = auth.uid() and is_vendor());
create policy "vendeurs: maj propriétaire" on vendors for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- plats : lecture publique ; CRUD par le propriétaire de la vitrine
create policy "plats: lecture" on dishes for select using (true);
create policy "plats: écriture propriétaire" on dishes for all
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- avis : lecture publique ; un utilisateur connecté écrit/modifie les siens, jamais sur sa propre vitrine
create policy "avis: lecture" on reviews for select using (true);
create policy "avis: écriture" on reviews for all
  using (author_id = auth.uid())
  with check (author_id = auth.uid() and not exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

create policy "favoris: perso" on favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- événements : insertion par tous, lecture par le vendeur concerné uniquement
create policy "events: insertion" on events for insert with check (true);
create policy "events: lecture propriétaire" on events for select
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- Un vendeur ne peut ni se déclarer vérifié ni prolonger lui-même son abonnement :
-- ces deux colonnes sont réservées au service_role et à l'administrateur.
create or replace function protect_vendor_columns() returns trigger language plpgsql as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.verified := false;
      new.subscription_expires_at := now() + interval '30 days';
    else
      new.verified := old.verified;
      new.subscription_expires_at := old.subscription_expires_at;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists vendors_protect_columns on vendors;
create trigger vendors_protect_columns before insert or update on vendors
  for each row execute function protect_vendor_columns();
