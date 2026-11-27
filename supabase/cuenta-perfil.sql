-- Perfil de cliente y hardening de permisos.
--
-- Ejecutar despues de schema.sql y telefono-co.sql. Es idempotente.
-- Agrega los campos de envio que faltaban y evita que un usuario pueda
-- cambiarse el rol desde el cliente (la policy de UPDATE permitia toda la fila).

alter table public.perfiles
  add column if not exists departamento text not null default '';

alter table public.perfiles
  add column if not exists barrio text not null default '';

-- El perfil lo crea el trigger handle_new_user (security definer).
revoke insert, update, delete on public.perfiles from anon;
revoke insert, update, delete on public.perfiles from authenticated;

-- El usuario solo puede editar sus datos de contacto/perfil, nunca el rol.
grant update (
  nombre,
  telefono,
  direccion,
  ciudad,
  departamento,
  barrio,
  avatar_url
) on public.perfiles to authenticated;
