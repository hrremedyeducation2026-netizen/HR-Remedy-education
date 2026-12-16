-- HR Remedy India Education: Storage buckets and policies.
-- Reuses the seven bucket names already configured in .env (SUPABASE_STORAGE_BUCKET_*)
-- as PUBLIC buckets that hold approved media only, plus one PRIVATE `media-drafts`
-- bucket for unapproved uploads (previewed with short-lived signed URLs).
-- `on conflict do nothing` keeps any bucket that already exists untouched.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media-drafts',    'media-drafts',    false, 20971520, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml','application/pdf']),
  ('website-media',   'website-media',   true,  10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml']),
  ('company-logos',   'company-logos',   true,   2097152, array['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('training-images', 'training-images', true,  10485760, array['image/png','image/jpeg','image/webp','image/avif']),
  ('certificates',    'certificates',    true,  10485760, array['image/png','image/jpeg','image/webp','application/pdf']),
  ('documents',       'documents',       true,  20971520, array['application/pdf']),
  ('trainers',        'trainers',        true,   5242880, array['image/png','image/jpeg','image/webp','image/avif']),
  ('testimonials',    'testimonials',    true,   5242880, array['image/png','image/jpeg','image/webp','image/avif'])
on conflict (id) do nothing;

-- Drafts: editors, content managers and owners may upload, read (for signed previews)
-- and remove draft objects. Nobody else, including anonymous users, can read them.
create policy "media drafts staff read" on storage.objects for select to authenticated
  using (bucket_id = 'media-drafts' and (select app.has_role('owner', 'content_manager', 'editor')));
create policy "media drafts staff upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media-drafts' and (select app.has_role('owner', 'content_manager', 'editor')));
create policy "media drafts staff update" on storage.objects for update to authenticated
  using (bucket_id = 'media-drafts' and (select app.has_role('owner', 'content_manager', 'editor')));
create policy "media drafts staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media-drafts' and (select app.has_role('owner', 'content_manager', 'editor')));

-- Public buckets: only publishers write (approval copies the object here).
-- Reads of public buckets are served by the public object URL.
create policy "public media publisher read" on storage.objects for select to authenticated
  using (bucket_id in ('website-media','company-logos','training-images','certificates','documents','trainers','testimonials')
         and (select app.has_role('owner', 'content_manager')));
create policy "public media publisher insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('website-media','company-logos','training-images','certificates','documents','trainers','testimonials')
              and (select app.has_role('owner', 'content_manager')));
create policy "public media publisher update" on storage.objects for update to authenticated
  using (bucket_id in ('website-media','company-logos','training-images','certificates','documents','trainers','testimonials')
         and (select app.has_role('owner', 'content_manager')));
create policy "public media publisher delete" on storage.objects for delete to authenticated
  using (bucket_id in ('website-media','company-logos','training-images','certificates','documents','trainers','testimonials')
         and (select app.has_role('owner', 'content_manager')));
