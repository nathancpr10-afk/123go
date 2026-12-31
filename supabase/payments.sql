-- 123go — paiements et abonnements (à exécuter après schema.sql). PAS ENCORE BRANCHÉ à l'application.
-- La base applique les règles : le navigateur du vendeur ne peut ni confirmer, ni modifier, ni effacer.

create table admins (user_id uuid primary key references profiles(id));
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create table payment_settings (id boolean primary key default true check (id), price_fcfa int not null default 1000, validity_days int not null default 7, subscription_days int not null default 30);
insert into payment_settings default values;

create table payment_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete restrict,
  operator text not null check (operator in ('Orange Money','Moov Money','Telecel Money','Wave')),
  amount int not null,
  reference text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'created' check (status in ('created','awaiting_verification','confirmed','rejected')),
  reject_reason text
);
create unique index one_open_request on payment_requests (vendor_id, operator) where status in ('created','awaiting_verification');

create table incoming_transactions (
  event_id text primary key,                     -- créé par le téléphone moniteur : renvoi = même ligne
  operator text not null, operator_tx_id text,
  amount int not null check (amount > 0),
  received_at timestamptz not null,
  sender text, recipient text not null, reference text,
  status text not null default 'unassigned' check (status in ('unassigned','linked','counted','disputed')),
  request_id uuid references payment_requests(id) on delete restrict,
  dispute_reason text
);
create unique index one_operator_tx on incoming_transactions (operator, upper(operator_tx_id)) where operator_tx_id is not null;
create unique index one_counted_per_request on incoming_transactions (request_id) where status = 'counted';

create table audit_log (
  seq bigint generated always as identity primary key,
  at timestamptz not null default now(),
  type text not null, actor text not null, subject text not null, detail text not null default ''
);

-- Journal en ajout seul, et aucune suppression des données financières (même pour un administrateur).
create or replace function forbid_change() returns trigger language plpgsql as
$$ begin raise exception 'Enregistrement financier : modification ou suppression interdite'; end $$;
create trigger audit_append_only before update or delete on audit_log for each row execute function forbid_change();
create trigger audit_no_truncate before truncate on audit_log for each statement execute function forbid_change();
create trigger requests_no_delete before delete on payment_requests for each row execute function forbid_change();
create trigger tx_no_delete before delete on incoming_transactions for each row execute function forbid_change();

create or replace function audit(p_type text, p_subject text, p_detail text default '') returns void
language sql security definer set search_path = public as
$$ insert into audit_log (type, actor, subject, detail) values (p_type, coalesce(auth.uid()::text, 'monitor'), p_subject, p_detail) $$;

alter table admins enable row level security;
alter table payment_settings enable row level security;
alter table payment_requests enable row level security;
alter table incoming_transactions enable row level security;
alter table audit_log enable row level security;
create policy "demandes: le vendeur lit les siennes, l'admin tout" on payment_requests for select
  using (is_admin() or exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "transferts: admin" on incoming_transactions for select using (is_admin());
create policy "journal: admin" on audit_log for select using (is_admin());
create policy "réglages: lecture" on payment_settings for select using (true);
-- Aucune politique d'écriture : tout passe par les fonctions ci-dessous.

create or replace function create_payment_request(p_operator text) returns payment_requests
language plpgsql security definer set search_path = public as $$
declare v uuid; s payment_settings; r payment_requests;
begin
  select id into v from vendors where owner_id = auth.uid();
  if v is null then raise exception 'Aucune boutique'; end if;
  select * into r from payment_requests where vendor_id = v and operator = p_operator
    and (status = 'awaiting_verification' or (status = 'created' and expires_at > now()));
  if found then return r; end if;
  -- Une demande jamais signalée et expirée reste dans l'historique : on la clôt pour en ouvrir une autre.
  update payment_requests set status = 'rejected', reject_reason = 'Expirée sans transfert signalé'
    where vendor_id = v and operator = p_operator and status = 'created' and expires_at <= now();
  select * into s from payment_settings;
  insert into payment_requests (vendor_id, operator, amount, reference, expires_at)
  values (v, p_operator, s.price_fcfa, '123GO-' || upper(substr(md5(gen_random_uuid()::text), 1, 8)), now() + make_interval(days => s.validity_days))
  returning * into r;
  perform audit('request_created', r.id::text, p_operator);
  return r;
end $$;

create or replace function declare_transfer(p_request uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update payment_requests r set status = 'awaiting_verification'
   where r.id = p_request and r.status = 'created'
     and exists (select 1 from vendors v where v.id = r.vendor_id and v.owner_id = auth.uid());
  if not found then raise exception 'Demande introuvable ou déjà signalée'; end if;
  perform audit('transfer_declared', p_request::text);
end $$;

-- Appelée uniquement par le serveur qui authentifie le téléphone moniteur (rôle service).
create or replace function ingest_transaction(p_event text, p_operator text, p_tx text, p_amount int, p_received timestamptz, p_sender text, p_recipient text, p_reference text)
returns text language plpgsql security definer set search_path = public as $$
declare r uuid;
begin
  if exists (select 1 from incoming_transactions t where t.event_id = p_event
      or (t.operator = p_operator and p_tx is not null and upper(t.operator_tx_id) = upper(p_tx))
      or (t.operator = p_operator and (p_tx is null or t.operator_tx_id is null) and t.amount = p_amount and t.recipient = p_recipient
          and t.sender is not distinct from p_sender and t.reference is not distinct from p_reference
          and abs(extract(epoch from t.received_at - p_received)) < 120)) then
    perform audit('duplicate_ignored', p_event);
    return 'duplicate';
  end if;
  -- Rapprochement par référence seulement, jamais par montant.
  select id into r from payment_requests where upper(reference) = upper(p_reference) and status in ('created','awaiting_verification');
  insert into incoming_transactions values (p_event, p_operator, p_tx, p_amount, p_received, p_sender, p_recipient, p_reference,
    case when r is null then 'unassigned' else 'linked' end, r, null);
  perform audit('transaction_received', p_event);
  return case when r is null then 'unassigned' else 'linked' end;
end $$;

create or replace function attach_transaction(p_event text, p_request uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Réservé à l''administration'; end if;
  if not exists (select 1 from payment_requests where id = p_request and status <> 'confirmed') then raise exception 'Demande indisponible'; end if;
  update incoming_transactions set status = 'linked', request_id = p_request where event_id = p_event and status in ('unassigned','linked');
  if not found then raise exception 'Transfert indisponible'; end if;
  perform audit('attached', p_event, p_request::text);
end $$;

create or replace function detach_transaction(p_event text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Réservé à l''administration'; end if;
  update incoming_transactions set status = 'unassigned', request_id = null where event_id = p_event and status = 'linked';
  if not found then raise exception 'Transfert indisponible'; end if;
  perform audit('detached', p_event);
end $$;

create or replace function confirm_payment(p_request uuid, p_event text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare r payment_requests; t incoming_transactions; d int; starts timestamptz; ends timestamptz;
begin
  if not is_admin() then raise exception 'Réservé à l''administration'; end if;
  select * into r from payment_requests where id = p_request for update;
  select * into t from incoming_transactions where event_id = p_event for update;
  if r.id is null or r.status not in ('created','awaiting_verification') then raise exception 'Demande déjà traitée ou introuvable'; end if;
  if t.event_id is null or t.status <> 'linked' or t.request_id is distinct from r.id then raise exception 'Transfert non rattaché à cette demande'; end if;
  if t.amount < r.amount then raise exception 'Montant reçu insuffisant'; end if;
  select subscription_days into d from payment_settings;
  select greatest(now(), coalesce(subscription_expires_at, now())) into starts from vendors where id = r.vendor_id for update;
  ends := starts + make_interval(days => d);
  update payment_requests set status = 'confirmed' where id = r.id;
  update incoming_transactions set status = 'counted' where event_id = t.event_id;
  update vendors set subscription_expires_at = ends where id = r.vendor_id;
  perform audit('confirmed', r.id::text, p_event);
  perform audit('subscription_extended', r.vendor_id::text, starts::text || ' -> ' || ends::text);
  return ends;
end $$;

create or replace function reject_payment(p_request uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Réservé à l''administration'; end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'Motif obligatoire'; end if;
  update payment_requests set status = 'rejected', reject_reason = p_reason where id = p_request and status in ('created','awaiting_verification');
  if not found then raise exception 'Demande déjà traitée'; end if;
  update incoming_transactions set status = 'unassigned', request_id = null where request_id = p_request and status = 'linked';
  perform audit('rejected', p_request::text, p_reason);
end $$;

create or replace function dispute_transaction(p_event text, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Réservé à l''administration'; end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'Motif obligatoire'; end if;
  update incoming_transactions set status = 'disputed', dispute_reason = p_reason where event_id = p_event;
  if not found then raise exception 'Transfert introuvable'; end if;
  perform audit('disputed', p_event, p_reason);   -- l'abonnement n'est pas modifié, rien n'est remboursé
end $$;

revoke execute on function audit(text,text,text), ingest_transaction(text,text,text,int,timestamptz,text,text,text) from public;
