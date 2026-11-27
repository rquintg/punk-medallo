-- Lastmod real para el sitemap de productos.
--
-- Ejecutar despues de schema.sql. Es idempotente.
-- productos.updated_at cambia cuando se edita el producto, una variante
-- (stock/talla/color) o una imagen. Asi /sitemap.xml no marca todo como
-- modificado hoy.

alter table public.productos
  add column if not exists updated_at timestamp with time zone default now();

update public.productos
   set updated_at = fecha_creacion
 where updated_at is null;

alter table public.productos
  alter column updated_at set default now();

create or replace function public.set_productos_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists productos_set_updated_at on public.productos;
create trigger productos_set_updated_at
  before update on public.productos
  for each row execute function public.set_productos_updated_at();

create or replace function public.touch_producto_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pid text;
begin
  pid := coalesce(new.producto_id, old.producto_id);
  update public.productos
     set updated_at = now()
   where id = pid;
  return coalesce(new, old);
end;
$$;

drop trigger if exists producto_variantes_touch_producto on public.producto_variantes;
create trigger producto_variantes_touch_producto
  after insert or update or delete on public.producto_variantes
  for each row execute function public.touch_producto_updated_at();

drop trigger if exists producto_imagenes_touch_producto on public.producto_imagenes;
create trigger producto_imagenes_touch_producto
  after insert or update or delete on public.producto_imagenes
  for each row execute function public.touch_producto_updated_at();
