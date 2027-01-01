-- Private photo storage. Run after schema.sql.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false;

drop policy if exists "members media" on storage.objects;
create policy "members media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_member())
  with check (bucket_id = 'media' and public.is_member());
