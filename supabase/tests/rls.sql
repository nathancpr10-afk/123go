\set ON_ERROR_STOP on
\set QUIET on
create table public.t_res (n int generated always as identity, ok boolean, label text);
grant all on public.t_res to anon, authenticated;
-- refus(sql) : réussit si la requête échoue OU ne touche aucune ligne.
create function public.refus(label text, q text) returns void language plpgsql as $$
declare c bigint;
begin
  begin execute q; get diagnostics c = row_count;
    if c > 0 then raise exception 'PASSE'; end if;
    insert into public.t_res(ok,label) values (true, label);
  exception when others then insert into public.t_res(ok,label) values (sqlerrm <> 'PASSE', label); end;
end $$;
create function public.permis(label text, q text) returns void language plpgsql as $$
declare c bigint;
begin
  begin execute q; get diagnostics c = row_count; insert into public.t_res(ok,label) values (c > 0, label);
  exception when others then insert into public.t_res(ok,label) values (false, label || ' : ' || sqlerrm); end;
end $$;
create function public.qui(u text, aal text default 'aal1') returns void language sql as
$$ select set_config('request.jwt.claims', case when u = '' then '' else json_build_object('sub',u,'aal',aal)::text end, false) $$;

insert into auth.users values ('00000000-0000-0000-0000-00000000000a','{"name":"Awa","role":"admin"}'),
 ('00000000-0000-0000-0000-00000000000b','{"name":"Boureima"}'), ('00000000-0000-0000-0000-00000000000c','{"name":"Carine"}'),
 ('00000000-0000-0000-0000-0000000000ad','{"name":"Admin"}');
insert into public.admins values ('00000000-0000-0000-0000-0000000000ad');
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set C '00000000-0000-0000-0000-00000000000c'
\set AD '00000000-0000-0000-0000-0000000000ad'

select public.permis('profil créé automatiquement', 'select 1 from public.profiles where name = ''Awa''');
set role authenticated;
select public.qui(:'A');
select public.permis('un vendeur crée sa boutique', format('insert into public.vendors(owner_id,name,category,quartier,city,landmark,phone,hours) values (%L,''Chez Awa'',''local'',''Dogona'',''Bobo'',''Pharmacie'',''70000001'',''{}'')', :'A'));
select public.permis('il ajoute un plat', 'insert into public.dishes(vendor_id,name,price,category) select id,''Riz gras'',1000,''local'' from public.vendors');
select public.refus('il ne se déclare pas vérifié', 'update public.vendors set verified = true');
select public.refus('il ne prolonge pas son abonnement', 'update public.vendors set subscription_expires_at = now() + interval ''1 year''');
select public.refus('il ne note pas sa propre boutique', format('insert into public.reviews(vendor_id,author_id,rating) select id,%L,5 from public.vendors', :'A'));
select public.refus('il ne devient pas administrateur', format('insert into public.admins values (%L)', :'A'));
select public.refus('il ne modifie pas les réglages', 'update public.app_settings set value = ''false''');

select public.qui(:'B');
select public.refus('B ne modifie pas la boutique de A', 'update public.vendors set name = ''Pirate''');
select public.refus('B ne modifie pas le plat de A', 'update public.dishes set price = 50');
select public.refus('B ne supprime pas le plat de A', 'delete from public.dishes');
select public.refus('B n''ajoute pas de plat chez A', 'insert into public.dishes(vendor_id,name,price,category) select id,''Faux'',100,''local'' from public.vendors');
select public.refus('B ne crée pas de boutique au nom de C', format('insert into public.vendors(owner_id,name,category,quartier,city,landmark,phone,hours) values (%L,''Usurpation'',''local'',''x'',''x'',''x'',''70000002'',''{}'')', :'C'));
select public.refus('B ne lit pas le profil de A', format('select 1 from public.profiles where id = %L', :'A'));
select public.refus('B ne se suspend/réactive pas', 'update public.profiles set suspended = false');
select public.permis('B note un plat', format('insert into public.reviews(vendor_id,dish_id,author_id,rating) select vendor_id,id,%L,4 from public.dishes', :'B'));
select public.permis('B note aussi le commerce', format('insert into public.reviews(vendor_id,author_id,rating) select id,%L,5 from public.vendors', :'B'));
select public.refus('pas de deuxième note identique', format('insert into public.reviews(vendor_id,author_id,rating) select id,%L,1 from public.vendors', :'B'));
select public.refus('B ne signe pas un avis au nom de C', format('insert into public.reviews(vendor_id,author_id,rating) select id,%L,1 from public.vendors', :'C'));
select public.permis('B enregistre un plat', format('insert into public.favorites select %L,id from public.dishes', :'B'));
select public.refus('pas de favori au nom de C', format('insert into public.favorites select %L,id from public.dishes', :'C'));
select public.refus('pas d''événement inséré à la main', 'insert into public.events(vendor_id,type) select id,''whatsapp'' from public.vendors');
select public.record_event(id,'whatsapp') from public.vendors; select public.record_event(id,'whatsapp') from public.vendors;
select public.refus('B ne lit pas les statistiques de A', 'select 1 from public.events');
select public.refus('B n''appelle pas le tableau de bord admin', 'select public.admin_dashboard()');
select public.refus('B ne suspend personne', format('select public.admin_set_suspended(''account'',%L,true,''test'')', :'A'));
select public.permis('B dépose une photo dans son dossier', format('insert into storage.objects values (''photos'',%L)', :'B' || '/11111111-1111-1111-1111-111111111111.webp'));
select public.refus('pas de photo dans le dossier de A', format('insert into storage.objects values (''photos'',%L)', :'A' || '/11111111-1111-1111-1111-111111111111.webp'));
select public.refus('pas de fichier .svg', format('insert into storage.objects values (''photos'',%L)', :'B' || '/11111111-1111-1111-1111-111111111111.svg'));
select public.permis('B signale le commerce', format('insert into public.reports(reporter_id,target_type,target_id,reason) select %L,''vendor'',id,''Faux commerce'' from public.vendors', :'B'));

select public.qui(:'A');
select public.permis('A voit 1 contact, sans doublon', 'select 1 from public.events having count(*) = 1');
select public.refus('A ne lit pas les favoris de B', 'select 1 from public.favorites');

reset role; set role anon; select public.qui('');
select public.permis('un visiteur voit les plats', 'select 1 from public.dishes');
select public.permis('un visiteur lit les avis', 'select rating, author_name from public.reviews');
select public.refus('un visiteur ne voit pas qui a écrit (identifiant)', 'select author_id from public.reviews');
select public.refus('un visiteur n''écrit rien', 'update public.dishes set price = 50');
select public.refus('un visiteur ne lit aucun profil', 'select 1 from public.profiles');
select public.refus('un visiteur n''enregistre pas d''événement', 'select public.record_event(id,''whatsapp'') from public.vendors');

reset role; set role authenticated;
select public.qui(:'AD','aal1');
select public.refus('admin sans double authentification refusé', 'select public.admin_dashboard()');
select public.qui(:'AD','aal2');
select public.permis('admin avec MFA voit le tableau de bord', 'select public.admin_dashboard()');
select public.permis('admin suspend la boutique', 'select public.admin_set_suspended(''vendor'',id,true,''Signalement confirmé'') from public.vendors');
select public.permis('l''action est journalisée', 'select 1 from public.admin_audit_log where action = ''suspend''');
reset role; set role anon; select public.qui('');
select public.refus('boutique suspendue : plats cachés', 'select 1 from public.dishes');
reset role; set role authenticated; select public.qui(:'AD','aal2');
select public.permis('admin suspend le compte A', format('select public.admin_set_suspended(''account'',%L,true,''Abus'')', :'A'));
select public.qui(:'A');
select public.refus('compte suspendu : plus de modification, même reconnecté', 'update public.dishes set price = 900');
select public.refus('compte suspendu : plus d''ajout', 'insert into public.dishes(vendor_id,name,price,category) select id,''Encore'',100,''local'' from public.vendors');
select public.qui(:'B');
select public.permis('B supprime son compte', 'select public.delete_my_account()');
reset role;
select public.permis('ses avis restent, anonymisés', 'select 1 from public.reviews where author_id is null and author_name = ''Compte supprimé''');
select public.permis('ses favoris sont supprimés', 'select 1 where not exists (select 1 from public.favorites)');

\pset tuples_only on
select case when ok then 'OK    ' else 'ECHEC ' end || label from public.t_res order by n;
select format('%s / %s réussis', count(*) filter (where ok), count(*)) from public.t_res;
