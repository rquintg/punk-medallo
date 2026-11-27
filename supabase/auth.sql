-- ============================================================================
-- Punk Medallo — trigger de creación de perfil en auth.users
--
-- La función `public.handle_new_user()` viene en schema.sql. Este trigger vive
-- en el schema `auth` (administrado por Supabase), por eso no lo incluye el
-- pg_dump de `public` y se aplica aparte.
--
-- Ejecutar DESPUÉS de schema.sql: SQL Editor → pegar → Run.
-- ============================================================================

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nota: la función crea el perfil con rol 'user'. Los roles reales del panel
-- son super_admin / admin / publicador (ver README): después de crear los
-- usuarios administradores hay que actualizar `perfiles.rol` a mano.
