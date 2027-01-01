-- Fonctions, déclencheurs, droits et RLS. Tout est refusé par défaut.
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a join public.profiles p on p.id = a.user_id
                 where a.user_id = auth.uid() and not p.suspended)
     and coalesce(auth.jwt() ->> 'aal','') = 'aal2'   -- double authentification obligatoire
$$;
create function public.is_active() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not suspended) $$;
create function public.owns_vendor(v uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.vendors where id = v and owner_id = auth.uid()) $$;
create function public.vendor_is_public(v uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.vendors x join public.profiles p on p.id = x.owner_id
    where x.id = v and not x.suspended and not p.suspended
      and (coalesce((select value = 'true'::jsonb from public.app_settings where key = 'launch_free'), false)
           or x.subscription_expires_at > now())) $$;

-- Profil créé automatiquement à l'inscription. Le nom vient des métadonnées, jamais le rôle.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id, left(coalesce(new.raw_user_meta_data ->> 'name',''), 80));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
create trigger vendors_touch before update on public.vendors for each row execute function public.touch();
create trigger dishes_touch before update on public.dishes for each row execute function public.touch();

create function public.review_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.dish_id is not null and not exists (select 1 from public.dishes where id = new.dish_id and vendor_id = new.vendor_id) then
    raise exception 'Ce plat n''appartient pas à ce commerce.';
  end if;
  new.author_name := (select name from public.profiles where id = new.author_id);
  return new;
end $$;
create trigger reviews_guard before insert or update of vendor_id, dish_id, rating, comment on public.reviews
  for each row execute function public.review_guard();

-- Anti-abus : plafonds par compte.
create function public.limit_dishes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.dishes where vendor_id = new.vendor_id) >= 60 then raise exception 'Limite de 60 plats atteinte.'; end if;
  return new;
end $$;
create trigger dishes_limit before insert on public.dishes for each row execute function public.limit_dishes();
create function public.limit_reports() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where reporter_id = new.reporter_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Trop de signalements aujourd''hui.'; end if;
  return new;
end $$;
create trigger reports_limit before insert on public.reports for each row execute function public.limit_reports();

-- Statistiques : plus d'insertion libre. Compte connecté, cible vérifiée, une fois par heure.
create function public.record_event(p_vendor uuid, p_type text, p_dish uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_active() or public.owns_vendor(p_vendor) or not public.vendor_is_public(p_vendor) then return; end if;
  if p_dish is not null and not exists (select 1 from public.dishes where id = p_dish and vendor_id = p_vendor) then return; end if;
  if (select count(*) from public.events where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 200 then return; end if;
  if exists (select 1 from public.events where user_id = auth.uid() and vendor_id = p_vendor and type = p_type
             and dish_id is not distinct from p_dish and created_at > now() - interval '1 hour') then return; end if;
  insert into public.events (vendor_id, dish_id, user_id, type) values (p_vendor, p_dish, auth.uid(), p_type);
end $$;

-- Suppression de son propre compte : boutique et plats supprimés, avis anonymisés.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Non connecté.'; end if;
  update public.reviews set author_name = 'Compte supprimé' where author_id = auth.uid();
  delete from auth.users where id = auth.uid();
end $$;

-- Droits : on retire tout, puis on accorde colonne par colonne.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.is_active(), public.owns_vendor(uuid), public.vendor_is_public(uuid) to anon, authenticated;
grant execute on function public.record_event(uuid,text,uuid), public.delete_my_account() to authenticated;

grant select on public.app_settings, public.vendors, public.dishes to anon, authenticated;
grant select (id, vendor_id, dish_id, author_name, rating, comment, quartier, created_at, hidden_by_admin) on public.reviews to anon, authenticated;
grant select (author_id) on public.reviews to authenticated;
grant select on public.profiles, public.favorites, public.favorites_vendors_archive, public.events, public.reports, public.admin_audit_log to authenticated;
grant update (name) on public.profiles to authenticated;
grant insert (owner_id, legacy_id, name, description, announcement, category, quartier, city, landmark, lat, lng, precise_location, phone, hours, force_closed, force_open, avatar_path, color) on public.vendors to authenticated;
grant update (name, description, announcement, category, quartier, city, landmark, lat, lng, precise_location, phone, hours, force_closed, force_open, avatar_path, color) on public.vendors to authenticated;
grant insert (vendor_id, legacy_id, name, description, price, category, custom_category, photo_paths, available, archived) on public.dishes to authenticated;
grant update (name, description, price, category, custom_category, photo_paths, available, archived) on public.dishes to authenticated;
grant delete on public.dishes to authenticated;
grant insert (vendor_id, dish_id, author_id, rating, comment, quartier) on public.reviews to authenticated;
grant update (rating, comment, quartier) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;
grant insert, delete on public.favorites to authenticated;
grant insert on public.favorites_vendors_archive to authenticated;
grant insert (reporter_id, target_type, target_id, reason) on public.reports to authenticated;

alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.app_settings enable row level security;
alter table public.vendors enable row level security;
alter table public.dishes enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.favorites_vendors_archive enable row level security;
alter table public.events enable row level security;
alter table public.reports enable row level security;
alter table public.admin_audit_log enable row level security;

create policy p_sel on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy p_upd on public.profiles for update using (id = auth.uid() and public.is_active()) with check (id = auth.uid());
create policy s_sel on public.app_settings for select using (public or public.is_admin());
create policy v_sel on public.vendors for select using (public.vendor_is_public(id) or owner_id = auth.uid() or public.is_admin());
create policy v_ins on public.vendors for insert with check (owner_id = auth.uid() and public.is_active());
create policy v_upd on public.vendors for update using (owner_id = auth.uid() and public.is_active()) with check (owner_id = auth.uid());
create policy d_sel on public.dishes for select using (
  (not archived and not hidden_by_admin and public.vendor_is_public(vendor_id)) or public.owns_vendor(vendor_id) or public.is_admin());
create policy d_ins on public.dishes for insert with check (public.owns_vendor(vendor_id) and public.is_active());
create policy d_upd on public.dishes for update using (public.owns_vendor(vendor_id) and public.is_active()) with check (public.owns_vendor(vendor_id));
create policy d_del on public.dishes for delete using (public.owns_vendor(vendor_id) and public.is_active());
create policy r_sel on public.reviews for select using ((not hidden_by_admin and public.vendor_is_public(vendor_id)) or author_id = auth.uid() or public.is_admin());
create policy r_ins on public.reviews for insert with check (author_id = auth.uid() and public.is_active() and public.vendor_is_public(vendor_id) and not public.owns_vendor(vendor_id));
create policy r_upd on public.reviews for update using (author_id = auth.uid() and public.is_active()) with check (author_id = auth.uid());
create policy r_del on public.reviews for delete using (author_id = auth.uid() and public.is_active());
create policy f_all on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_active());
create policy fa_all on public.favorites_vendors_archive for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy e_sel on public.events for select using (public.owns_vendor(vendor_id) or public.is_admin());
create policy rp_sel on public.reports for select using (reporter_id = auth.uid() or public.is_admin());
create policy rp_ins on public.reports for insert with check (reporter_id = auth.uid() and public.is_active());
create policy al_sel on public.admin_audit_log for select using (public.is_admin());
