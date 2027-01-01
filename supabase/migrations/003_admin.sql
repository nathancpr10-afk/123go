-- API d'administration : fonctions appelées par POST /rest/v1/rpc/<nom>.
-- Chacune vérifie le rôle côté serveur (is_admin + double authentification) et journalise les écritures.
create function public.require_admin() returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_admin() then raise exception 'Accès refusé.' using errcode = '42501'; end if; end $$;
create function public.admin_log(a text, t text, d jsonb default null) returns void language sql security definer set search_path = '' as
$$ insert into public.admin_audit_log (admin_id, action, target, detail) values (auth.uid(), a, t, d) $$;

create function public.admin_dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin();
  return jsonb_build_object(
    'accounts', (select count(*) from public.profiles),
    'vendors', (select count(*) from public.vendors),
    'clients_only', (select count(*) from public.profiles p where not exists (select 1 from public.vendors v where v.owner_id = p.id)),
    'dishes', (select count(*) from public.dishes),
    'open_reports', (select count(*) from public.reports where status in ('open','appealed')),
    'signups_7d', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'db_bytes', pg_database_size(current_database()));
end $$;

create function public.admin_set_suspended(p_type text, p_id uuid, p_value boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  if coalesce(char_length(p_reason),0) < 3 then raise exception 'Motif obligatoire.'; end if;
  if p_type = 'account' then
    if p_id = auth.uid() then raise exception 'Impossible de se suspendre soi-même.'; end if;
    update public.profiles set suspended = p_value where id = p_id;
  elsif p_type = 'vendor' then update public.vendors set suspended = p_value where id = p_id;
  elsif p_type = 'dish' then update public.dishes set hidden_by_admin = p_value where id = p_id;
  elsif p_type = 'review' then update public.reviews set hidden_by_admin = p_value where id = p_id;
  else raise exception 'Type inconnu.'; end if;
  if not found then raise exception 'Introuvable.'; end if;
  perform public.admin_log(case when p_value then 'suspend' else 'restore' end, p_type || ':' || p_id, jsonb_build_object('reason', p_reason));
end $$;

create function public.admin_set_verified(p_vendor uuid, p_value boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  update public.vendors set verified = p_value where id = p_vendor;
  if not found then raise exception 'Introuvable.'; end if;
  perform public.admin_log('verify', 'vendor:' || p_vendor, to_jsonb(p_value));
end $$;

create function public.admin_resolve_report(p_id uuid, p_status text, p_resolution text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  update public.reports set status = p_status, resolution = p_resolution, handled_by = auth.uid(), handled_at = now() where id = p_id;
  if not found then raise exception 'Introuvable.'; end if;
  perform public.admin_log('report', 'report:' || p_id, jsonb_build_object('status', p_status, 'resolution', p_resolution));
end $$;

create function public.admin_set_setting(p_key text, p_value jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  if p_key not in ('launch_free','trial_days') then raise exception 'Réglage inconnu.'; end if;
  update public.app_settings set value = p_value where key = p_key;
  perform public.admin_log('setting', p_key, p_value);
end $$;

revoke execute on function public.require_admin(), public.admin_log(text,text,jsonb), public.admin_dashboard(),
  public.admin_set_suspended(text,uuid,boolean,text), public.admin_set_verified(uuid,boolean),
  public.admin_resolve_report(uuid,text,text), public.admin_set_setting(text,jsonb) from public, anon, authenticated;
grant execute on function public.admin_dashboard(), public.admin_set_suspended(text,uuid,boolean,text), public.admin_set_verified(uuid,boolean),
  public.admin_resolve_report(uuid,text,text), public.admin_set_setting(text,jsonb) to authenticated;
