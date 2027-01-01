-- Photos : bucket public en lecture, écriture limitée au dossier de son propre compte.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos','photos', true, 524288, array['image/webp','image/jpeg']) on conflict (id) do nothing;
create policy photos_ins on storage.objects for insert to authenticated with check (
  bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active()
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)$'
  and (select count(*) from storage.objects o where o.bucket_id = 'photos' and (storage.foldername(o.name))[1] = auth.uid()::text) < 400);
create policy photos_del on storage.objects for delete to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_sel on storage.objects for select to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
