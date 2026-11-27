-- Normalizacion de celulares colombianos.
--
-- Ejecutar despues de schema.sql. Es idempotente.
-- Deja los telefonos en formato local de 10 digitos (sin +57, espacios ni guiones)
-- y agrega un CHECK para que las escrituras nuevas no guarden formatos raros.
--
-- Los CHECK quedan NOT VALID para no romper filas historicas con datos viejos
-- (por ejemplo el placeholder '—' de pedidos de boleteria). Las filas nuevas y
-- las actualizadas si se validan. Cuando los datos historicos esten limpios:
--
--   alter table public.pedidos validate constraint pedidos_telefono_co_check;
--   alter table public.perfiles validate constraint perfiles_telefono_co_check;
--   alter table public.avisos_stock validate constraint avisos_stock_telefono_co_check;

create or replace function public.normalizar_telefono_co(p_telefono text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when d like '0057%' and length(d) = 14 then substr(d, 5)
    when d like '57%' and length(d) = 12 then substr(d, 3)
    else d
  end
  from (
    select regexp_replace(coalesce(p_telefono, ''), '[^0-9]', '', 'g') as d
  ) s;
$$;

-- Solo normaliza valores que quedan como celular CO valido.
update public.pedidos
   set telefono = public.normalizar_telefono_co(telefono)
 where telefono is not null
   and public.normalizar_telefono_co(telefono) ~ '^3[0-9]{9}$'
   and telefono is distinct from public.normalizar_telefono_co(telefono);

update public.perfiles
   set telefono = public.normalizar_telefono_co(telefono)
 where telefono is not null
   and public.normalizar_telefono_co(telefono) ~ '^3[0-9]{9}$'
   and telefono is distinct from public.normalizar_telefono_co(telefono);

update public.avisos_stock
   set telefono = public.normalizar_telefono_co(telefono)
 where telefono is not null
   and public.normalizar_telefono_co(telefono) ~ '^3[0-9]{9}$'
   and telefono is distinct from public.normalizar_telefono_co(telefono);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'pedidos_telefono_co_check'
  ) then
    alter table public.pedidos
      add constraint pedidos_telefono_co_check
      check (telefono = '' or telefono ~ '^3[0-9]{9}$') not valid;
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'perfiles_telefono_co_check'
  ) then
    alter table public.perfiles
      add constraint perfiles_telefono_co_check
      check (
        telefono is null
        or telefono = ''
        or telefono ~ '^3[0-9]{9}$'
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'avisos_stock_telefono_co_check'
  ) then
    alter table public.avisos_stock
      add constraint avisos_stock_telefono_co_check
      check (
        telefono is null
        or telefono = ''
        or telefono ~ '^3[0-9]{9}$'
      ) not valid;
  end if;
end
$$;
