insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('complaint-originals', 'complaint-originals', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('complaint-blurred', 'complaint-blurred', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('complaint-resolutions', 'complaint-resolutions', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('user-avatars', 'user-avatars', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('exported-reports', 'exported-reports', false, 20971520, array['application/pdf', 'text/csv', 'application/json'])
on conflict (id) do nothing;

drop policy if exists "Users can upload own complaint originals" on storage.objects;
create policy "Users can upload own complaint originals" on storage.objects
  for insert with check (
    bucket_id = 'complaint-originals'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users and staff can read complaint originals" on storage.objects;
create policy "Users and staff can read complaint originals" on storage.objects
  for select using (
    bucket_id = 'complaint-originals'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_staff(auth.uid()))
  );

drop policy if exists "Staff can manage blurred and resolution photos" on storage.objects;
create policy "Staff can manage blurred and resolution photos" on storage.objects
  for all using (
    bucket_id in ('complaint-blurred', 'complaint-resolutions', 'exported-reports')
    and public.is_staff(auth.uid())
  );

drop policy if exists "Users can manage own avatar" on storage.objects;
create policy "Users can manage own avatar" on storage.objects
  for all using (
    bucket_id = 'user-avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
