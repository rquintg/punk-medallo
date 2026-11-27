# Base de datos — Punk Medallo

Esquema completo de la base de Supabase que usa este proyecto, listo para montar
en un proyecto nuevo desde cero.

- **Origen:** `pg_dump` 18.1 sobre la base de producción (`bbllqqvatxlviukofnib`,
  PostgreSQL 17.6), 2026-11-08.
- **Cubre:** todo el schema `public` (tablas, constraints, índices, funciones,
  triggers, RLS + policies, permisos) + el trigger de `auth.users` + el bucket
  de Storage que usa la app.
- **No contiene datos personales:** `pedidos`, `pedido_items`, `perfiles`,
  `cupon_redenciones`, `avisos_stock` y `boletas` quedan vacías.

## Archivos y orden de instalación

| # | Archivo | Contenido |
|---|---------|-----------|
| 1 | `schema.sql` | Extensiones implícitas, enums, 14 tablas, constraints, índices, funciones, trigger de capacidad, RLS con sus policies y grants |
| 2 | `auth.sql` | Trigger `on_auth_user_created` sobre `auth.users` (crea el perfil al registrarse) |
| 3 | `storage.sql` | Bucket `productos` (público) + 3 policies |
| 4 | `seed-config.sql` | `tienda_config` (19 filas) + `categorias` (2) |
| 5 | `seed-catalogo.sql` | `productos` (5) + `producto_imagenes` (15) + `producto_variantes` (25) |
| Extra | `telefono-co.sql` | Normaliza celulares CO y agrega CHECK en `pedidos`, `perfiles` y `avisos_stock` |
| Extra | `cuenta-perfil.sql` | Agrega `departamento`/`barrio` a `perfiles` y limita el UPDATE del cliente |
| Extra | `productos-updated-at.sql` | Agrega `productos.updated_at` y triggers para variantes/imagenes |

`telefono-co.sql` se ejecuta despues de `schema.sql` (antes o despues de los
seeds da igual). Es idempotente y deja los CHECK como `NOT VALID` para no
romper filas historicas; las escrituras nuevas si quedan validadas.

`cuenta-perfil.sql` tambien es idempotente. Se ejecuta despues de
`telefono-co.sql`: agrega los campos de envio del perfil y revoca el UPDATE
de fila completa para que un cliente no pueda cambiarse el `rol`; solo puede
editar nombre, telefono, direccion, ciudad, departamento, barrio y avatar.

`email-templates/` contiene las plantillas canonicas de Supabase Auth
(confirmacion, recuperacion, cambio de correo, invitacion, magic link y avisos
de seguridad). Se pegan en Auth → Email Templates; no se ejecutan. Ver
`email-templates/README.md` para el mapa de archivos y asuntos.

Ejecutar en el **SQL Editor** de Supabase, en ese orden, uno por uno.

## Paso a paso en un proyecto nuevo

1. **Crear el proyecto** (misma región recomendada: `us-west-2`).
2. **SQL Editor → Run** para cada archivo del 1 al 5.
3. **Auth → URL Configuration**
   - Site URL: `https://TU-DOMINIO`
   - Redirect URLs: `https://TU-DOMINIO/auth/callback` y
     `http://localhost:3000/auth/callback`
   - El proyecto usa **PKCE** (`exchangeCodeForSession` en `/auth/callback`).
4. **Auth → Email Templates**: pegar las plantillas de `email-templates/`
   (`confirmation.html`, `recovery.html`, etc.) y sus asuntos. El detalle esta
   en `email-templates/README.md`.
5. **Storage**: `storage.sql` crea el bucket, pero los **archivos** hay que
   subirlos. Las URLs del seed apuntan al Storage del proyecto viejo
   (`...bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/...`).
   Opciones: re-subir las imágenes desde `/admin` o hacer un `SELECT` de
   `producto_imagenes.url` y reemplazar el host.
6. **Configuración de la tienda** (`tienda_config`): viene de producción.
   Revisar al menos `logo_url` y `live_url`, que también apuntan al proyecto
   viejo.
   | clave | para qué |
   |---|---|
   | `tienda_activa`, `boleteria_activa` | interruptores de mantenimiento |
   | `envio_gratis_umbral`, `envio_tarifa_*` | tarifas por zona |
   | `cod_recargo`, `cod_municipios` | contra entrega |
   | `mas_pedidos_dias`, `mas_pedidos_limit`, `mostrar_*` | home / catálogo |
   | `stock_bajo_umbral`, `page_size` | inventario / paginación |
   | `logo_url`, `mostrar_live`, `live_url`, `live_titulo`, `live_revive` | marca y transmisión |
   Ojo: los valores numéricos viven en `valor_text`, no en `valor`.
7. **Usuarios administradores**: crear los usuarios en Auth y asignar el rol.
   El trigger los crea con rol `user`; después:

   ```sql
   update public.perfiles p
      set rol = 'super_admin'           -- o 'admin' / 'publicador'
    from auth.users u
   where u.id = p.id
     and u.email = 'tu-correo@dominio.com';
   ```

   Roles válidos para el panel: `super_admin`, `admin`, `publicador`.
8. **Variables de entorno** del proyecto en Vercel / `.env.local`:

   | Variable | Uso |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | key pública (anon / publishable) |
   | `SUPABASE_SERVICE_ROLE_KEY` | escrituras de servidor (checkout, admin, webhook) |
   | `NEXT_PUBLIC_SITE_URL` | dominio canónico (emails y redirects) |
   | `ORDER_VERIFY_SECRET` | firma de la cookie de verificación de pedidos |
   | `TICKET_SECRET` | firma HMAC de los QR de boletas |
   | `CRON_SECRET` | protección de `/api/cron/*` |
   | `RESEND_API_KEY`, `EMAIL_FROM` | correos |
   | `NEXT_PUBLIC_WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_KEY`, `WOMPI_EVENTS_KEY` | pagos |
   | `INSTAGRAM_*`, `FACEBOOK_*` | /eventos, /fotos |
   | `GA4_PROPERTY_ID`, `GA4_SERVICE_ACCOUNT_JSON` | /admin/analitica |
   | `BLOG_ID`, `BLOGGER_API_KEY` | /descargas |
   | `NEXT_PUBLIC_WEB3FORMS_KEY` | formulario de contacto |
9. **Wompi**: webhook a `https://TU-DOMINIO/api/webhooks/wompi`.
10. **Cron externo** (cron-job.org, no Vercel cron):
    `GET https://TU-DOMINIO/api/cron/reconciliar-pedidos?secret=<CRON_SECRET>`
    cada 15 min y `GET .../api/cron/abandoned-cart?secret=<CRON_SECRET>`.

## Notas de arquitectura

- **Escrituras RLS**: `pedidos` y `pedido_items` solo tienen policies de
  `SELECT` (dueño) e `INSERT` autenticado. El checkout real escribe con
  **service role** desde `/api/checkout` y `/api/boletas/checkout`. No agregues
  policies de escritura para `anon`: rompían el `INSERT ... RETURNING` y
  permitían crear pedidos falsos con la key pública.
- **`avisos_stock` y `cupon_redenciones`**: RLS sin policies (solo service role).
- **`productos.owner_id`**: aislamiento del rol `publicador`. En el catálogo
  importado va en `NULL` (los usuarios del proyecto viejo no existen acá).
- **`handle_new_user()`** asigna `rol = 'user'`. El panel espera
  `super_admin` / `admin` / `publicador`; `'user'` simplemente no tiene permisos.
- **Enums**: `genero`, `talla_enum`, `estado_pedido`.

## Regenerar este dump

```bash
# Contraseña de la BD: Dashboard → Settings → Database → Connection string
PGPASSWORD="<password>" pg_dump \
  "postgresql://postgres@db.<ref>.supabase.co:5432/postgres?sslmode=require" \
  --schema-only --no-owner --no-privileges --schema=public \
  -f supabase/schema.sql
```

Antes de commitear: quitar las líneas `\restrict` / `\unrestrict` (meta-comandos
de psql que rompen el SQL Editor) y `SET row_security = off;`.

**Nunca** commitear dumps `--data-only` de tablas con datos personales
(`pedidos`, `perfiles`, `boletas`, `avisos_stock`, `cupon_redenciones`). Si
necesitas un respaldo de esas tablas, guárdalo fuera del repo.
