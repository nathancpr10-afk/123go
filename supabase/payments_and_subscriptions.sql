-- OBSOLÈTE au lancement : ne pas exécuter. Voir supabase/migrations/ (testées par supabase/tests/run.sh).
-- 123go — Migration : Abonnements, demandes de paiement Mobile Money & détection APK
-- Décisions verrouillées :
--   1. Mois gratuit : tous les vendeurs inscrits pendant le lancement, puis 1 000 F / mois.
--   2. Échec de détection : validation manuelle depuis le dashboard administrateur.
--   3. Compte unique : un même profil auth.users peut être client et vendeur.

-- 1. Plans d'abonnement
create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,               -- ex: 'launch_monthly'
  label text not null,                     -- ex: 'Offre de lancement'
  price_xof integer not null check (price_xof >= 0),
  duration_days integer not null default 30 check (duration_days > 0),
  free_trial_days integer not null default 30 check (free_trial_days >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.subscription_plans (code, label, price_xof, duration_days, free_trial_days)
values ('launch_monthly', 'Offre de lancement', 1000, 30, 30)
on conflict (code) do nothing;

-- 2. Demandes de paiement (ne jamais supprimer : règle permanente)
do $$ begin
create type public.payment_request_status as enum (
  'pending',        -- En attente
  'detected',       -- Paiement détecté
  'insufficient',   -- Montant insuffisant
  'overpaid',       -- Montant supérieur
  'to_review',      -- À vérifier
  'confirmed',      -- Confirmé
  'cancelled'       -- Annulé
);
exception when duplicate_object then null;
end $$;

create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,          -- ex: '123GO-P8K42'
  seller_id uuid not null,
  owner_id uuid not null references auth.users(id),
  plan_code text not null references public.subscription_plans(code),
  network text not null check (network in ('orange_money', 'moov_money', 'telecel_money', 'wave')),
  sender_phone text not null,
  recipient_phone text not null,           -- copié depuis app_settings à la création (jamais codé en dur)
  expected_amount_xof integer not null check (expected_amount_xof > 0),
  status public.payment_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_requests_owner on public.payment_requests(owner_id);
create index if not exists idx_payment_requests_status on public.payment_requests(status);
create index if not exists idx_payment_requests_ref on public.payment_requests(reference);

-- 3. Transactions détectées (dédoublonnées par provider_tx_id)
create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  provider_tx_id text unique not null,     -- empêche tout double crédit
  network text not null check (network in ('orange_money', 'moov_money', 'telecel_money', 'wave')),
  sender_phone text,
  amount_xof integer not null check (amount_xof > 0),
  raw_reference text,
  matched_request_id uuid references public.payment_requests(id),
  unassigned boolean not null default true,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_payment_tx_unassigned on public.payment_transactions(unassigned) where unassigned = true;

-- 4. Appareils APK Android (123go Payment Monitor)
create table if not exists public.payment_devices (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  api_key_hash text not null,
  active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Politiques RLS strictes (validation exclusivement côté serveur / service_role)
alter table public.subscription_plans enable row level security;
alter table public.payment_requests enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.payment_devices enable row level security;

-- Plans visibles publiquement en lecture seule
create policy "plans_select_public"
  on public.subscription_plans for select
  using (active = true);

-- Un vendeur peut lire uniquement ses propres demandes de paiement
create policy "payment_requests_select_own"
  on public.payment_requests for select
  using (auth.uid() = owner_id);

-- Configuration serveur (numéro de réception, etc.). Lecture publique du seul numéro de réception.
create table if not exists public.app_settings (
  key text primary key,
  value text not null
);
alter table public.app_settings enable row level security;
-- La valeur est saisie par le service_role (SQL editor / admin). Seul le numéro de réception est lisible ;
-- sans cette policy, la vérification d'insertion ci-dessous ne le voit pas et refuse toute demande.
create policy "app_settings_select_recipient"
  on public.app_settings for select
  using (key = 'payment_recipient_phone');

-- Un vendeur peut créer une demande en statut 'pending' uniquement pour lui-même,
-- vers le numéro de réception configuré côté serveur.
create policy "payment_requests_insert_own"
  on public.payment_requests for insert
  with check (
    auth.uid() = owner_id
    and status = 'pending'
    and recipient_phone = (select value from public.app_settings where key = 'payment_recipient_phone')
    and expected_amount_xof = (select price_xof from public.subscription_plans where code = plan_code and active)
  );

-- Aucune policy UPDATE/DELETE client sur payment_requests :
-- seul le backend (service_role) ou un admin peut confirmer/annuler une demande.

-- Aucune policy client sur payment_transactions ni payment_devices :
-- accès réservé exclusivement au service_role (Edge Functions / admin).
