-- Suivi des plantages, index manquants et politiques RLS optimisées.
create table public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  message text not null,
  stack text,
  page text,
  user_agent text
);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;
grant select on public.client_errors to authenticated;
create policy ce_sel on public.client_errors for select to authenticated using ((select public.is_admin()));
create index client_errors_created_idx on public.client_errors (created_at desc);

create function public.log_client_error(p_kind text, p_message text, p_stack text default null, p_page text default null, p_ua text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(p_message,'') = '' then return; end if;
  if (select count(*) from public.client_errors where created_at > now() - interval '1 hour') >= 200 then return; end if;
  if exists (select 1 from public.client_errors where message = left(p_message,500) and created_at > now() - interval '10 minutes') then return; end if;
  insert into public.client_errors (kind, message, stack, page, user_agent)
  values (left(coalesce(p_kind,'error'),20), left(p_message,500), left(p_stack,2000), left(p_page,200), left(p_ua,300));
end $$;
revoke execute on function public.log_client_error(text,text,text,text,text) from public;
grant execute on function public.log_client_error(text,text,text,text,text) to anon, authenticated;

create index if not exists events_dish_idx on public.events (dish_id);
create index if not exists favorites_dish_idx on public.favorites (dish_id);
create index if not exists reviews_author_idx on public.reviews (author_id);
create index if not exists reviews_dish_idx on public.reviews (dish_id);

alter policy p_sel on public.profiles using (id = (select auth.uid()) or public.is_admin());
alter policy p_upd on public.profiles using (id = (select auth.uid()) and public.is_active()) with check (id = (select auth.uid()));
alter policy v_sel on public.vendors using (public.vendor_is_public(id) or owner_id = (select auth.uid()) or public.is_admin());
alter policy v_ins on public.vendors with check (owner_id = (select auth.uid()) and public.is_active());
alter policy v_upd on public.vendors using (owner_id = (select auth.uid()) and public.is_active()) with check (owner_id = (select auth.uid()));
alter policy r_sel on public.reviews using ((not hidden_by_admin and public.vendor_is_public(vendor_id)) or author_id = (select auth.uid()) or public.is_admin());
alter policy r_ins on public.reviews with check (author_id = (select auth.uid()) and public.is_active() and public.vendor_is_public(vendor_id) and not public.owns_vendor(vendor_id));
alter policy r_upd on public.reviews using (author_id = (select auth.uid()) and public.is_active()) with check (author_id = (select auth.uid()));
alter policy r_del on public.reviews using (author_id = (select auth.uid()) and public.is_active());
alter policy f_all on public.favorites using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and public.is_active());
alter policy fa_all on public.favorites_vendors_archive using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter policy rp_sel on public.reports using (reporter_id = (select auth.uid()) or public.is_admin());
alter policy rp_ins on public.reports with check (reporter_id = (select auth.uid()) and public.is_active());
