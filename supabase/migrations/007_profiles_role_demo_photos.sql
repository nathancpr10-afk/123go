-- 007 : rôle du compte porté par le profil (inscrit au trigger d'authentification),
-- et photos de démonstration locales autorisées dans dishes.photo_paths.
-- Les vraies photos restent limitées aux objets du bucket `photos`
-- (<uuid utilisateur>/<uuid>.webp|jpg) ; les chemins `images/...` ne désignent
-- que les visuels fournis avec l'application (démonstration), jamais des données privées.

alter table public.profiles
  add column role text not null default 'client'
  check (role in ('client', 'vendor'));

-- Les propriétaires de boutique existants sont des vendeurs.
update public.profiles p
set role = 'vendor'
where exists (select 1 from public.vendors v where v.owner_id = p.id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'name', ''), 80),
    case when new.raw_user_meta_data ->> 'role' = 'vendor' then 'vendor' else 'client' end
  );
  return new;
end $$;

alter table public.dishes drop constraint dishes_photo_paths_check;
alter table public.dishes add constraint dishes_photo_paths_check check (
  cardinality(photo_paths) <= 5
  and (cardinality(photo_paths) = 0
    or array_to_string(photo_paths, ',') ~ '^([0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)|images/[a-z0-9/_.\-]+\.(webp|jpg|png))(,([0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)|images/[a-z0-9/_.\-]+\.(webp|jpg|png)))*$'));
