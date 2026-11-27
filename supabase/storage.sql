-- ============================================================================
-- Punk Medallo — bucket de Storage y sus políticas
--
-- El schema `storage` lo administra Supabase: acá solo se replica lo que usa
-- la app (bucket 'productos' público + policies). Ejecutar después de
-- schema.sql.
-- ============================================================================

-- Bucket público donde viven imágenes de productos, logo y flyers de eventos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'productos',
  'productos',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Lectura pública (catálogo, OG images, correos)
drop policy if exists "productos: select público" on storage.objects;
create policy "productos: select público" on storage.objects
  for select
  using (bucket_id = 'productos');

-- Escrituras solo con service role (las Server Actions del admin)
drop policy if exists "productos: insert admin" on storage.objects;
create policy "productos: insert admin" on storage.objects
  for insert
  with check (
    bucket_id = 'productos'
    and auth.jwt() is not null
    and (auth.jwt() ->> 'role') = 'service_role'
  );

drop policy if exists "productos: delete admin" on storage.objects;
create policy "productos: delete admin" on storage.objects
  for delete
  using (
    bucket_id = 'productos'
    and auth.jwt() is not null
    and (auth.jwt() ->> 'role') = 'service_role'
  );
