-- ============================================================================
-- Punk Medallo — esquema completo (tablas, funciones, triggers y RLS)
--
-- Generado con pg_dump 18.1 desde la base de producción (ref bbllqqvatxlviukofnib,
-- PostgreSQL 17.6) el 2026-11-08. Solo schema public: auth y storage los
-- administra Supabase.
--
-- Orden de instalación: schema.sql -> auth.sql -> storage.sql -> seed-config.sql -> seed-catalogo.sql
-- ============================================================================

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;


--
-- Name: estado_pedido; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.estado_pedido AS ENUM (
    'pendiente',
    'pagado',
    'enviado',
    'entregado',
    'cancelado',
    'aprobado',
    'rechazado',
    'anulado',
    'error',
    'preparando'
);


--
-- Name: genero; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.genero AS ENUM (
    'hombre',
    'mujer',
    'unisex'
);


--
-- Name: talla_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.talla_enum AS ENUM (
    'S',
    'M',
    'L',
    'XL'
);


--
-- Name: check_capacidad_boletas(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_capacidad_boletas() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
declare
  activas integer;
  tope integer;
begin
  select count(*) into activas from boletas where tipo_id = new.tipo_id and estado <> 'anulada';
  select cantidad_total into tope from tipos_boleta where id = new.tipo_id;
  if tope is null or activas > tope then
    raise exception 'Capacidad agotada para el tipo de boleta %', new.tipo_id;
  end if;
  return new;
end $$;


--
-- Name: consumir_cupon(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.consumir_cupon(p_cupon_id uuid) RETURNS boolean
    LANGUAGE plpgsql
    AS $$
declare
  v_ok boolean;
begin
  update public.cupones set usos = usos + 1
  where id = p_cupon_id
    and activo
    and (max_usos is null or usos < max_usos)
    and (fecha_inicio is null or fecha_inicio <= now())
    and (fecha_fin is null or fecha_fin >= now())
  returning true into v_ok;
  return coalesce(v_ok, false);
end $$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  INSERT INTO public.perfiles (id, nombre, rol)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    'user'
  );
  RETURN NEW;
END;
$$;


--
-- Name: liberar_cupon(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.liberar_cupon(p_cupon_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
begin
  update public.cupones set usos = greatest(usos - 1, 0)
  where id = p_cupon_id;
end $$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: avisos_stock; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.avisos_stock (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    producto_id text NOT NULL,
    email text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    telefono text,
    talla text,
    color text,
    notificado_at timestamp with time zone,
    contactado_at timestamp with time zone
);


--
-- Name: boletas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.boletas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    firma text NOT NULL,
    pedido_id uuid NOT NULL,
    tipo_id uuid NOT NULL,
    evento_id uuid NOT NULL,
    titular_nombre text NOT NULL,
    titular_email text NOT NULL,
    usuario_id uuid,
    estado text DEFAULT 'valida'::text NOT NULL,
    escaneada_en timestamp with time zone,
    escaneada_por uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT boletas_estado_check CHECK ((estado = ANY (ARRAY['valida'::text, 'usada'::text, 'anulada'::text])))
);


--
-- Name: categorias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categorias (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nombre text NOT NULL,
    slug text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    descripcion text
);


--
-- Name: cupon_redenciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cupon_redenciones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cupon_id uuid NOT NULL,
    email text NOT NULL,
    pedido_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: cupones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cupones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    tipo text NOT NULL,
    valor integer NOT NULL,
    descuento_maximo integer,
    monto_minimo integer DEFAULT 0 NOT NULL,
    fecha_inicio timestamp with time zone,
    fecha_fin timestamp with time zone,
    max_usos integer,
    usos integer DEFAULT 0 NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT cupones_codigo_check CHECK ((codigo = upper(codigo))),
    CONSTRAINT cupones_descuento_maximo_check CHECK (((descuento_maximo IS NULL) OR (descuento_maximo > 0))),
    CONSTRAINT cupones_max_usos_check CHECK (((max_usos IS NULL) OR (max_usos > 0))),
    CONSTRAINT cupones_monto_minimo_check CHECK ((monto_minimo >= 0)),
    CONSTRAINT cupones_tipo_check CHECK ((tipo = ANY (ARRAY['porcentaje'::text, 'fijo'::text, 'envio'::text]))),
    CONSTRAINT cupones_usos_check CHECK ((usos >= 0)),
    CONSTRAINT cupones_valor_check CHECK ((valor > 0))
);


--
-- Name: eventos_boletos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos_boletos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    titulo text NOT NULL,
    descripcion text,
    lugar text NOT NULL,
    fecha_evento timestamp with time zone NOT NULL,
    hora_puertas text,
    edad_minima integer,
    imagen_url text,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    imagen_card_url text
);


--
-- Name: pedido_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pedido_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    pedido_id uuid NOT NULL,
    producto_id text,
    nombre text NOT NULL,
    precio integer NOT NULL,
    talla text,
    color text,
    cantidad integer NOT NULL,
    imagen_url text,
    variante_id uuid,
    tipo_boleta_id uuid,
    evento_id uuid
);


--
-- Name: pedidos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pedidos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    usuario_id uuid,
    nombre_entrega text NOT NULL,
    email text NOT NULL,
    telefono text NOT NULL,
    direccion text NOT NULL,
    ciudad text NOT NULL,
    total integer NOT NULL,
    estado public.estado_pedido DEFAULT 'pendiente'::public.estado_pedido NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    numero_pedido text NOT NULL,
    departamento text DEFAULT ''::text NOT NULL,
    barrio text DEFAULT ''::text NOT NULL,
    notas text DEFAULT ''::text NOT NULL,
    recordatorio_abandono boolean DEFAULT false NOT NULL,
    envio integer DEFAULT 0 NOT NULL,
    acepta_politicas boolean DEFAULT false NOT NULL,
    fecha_aprobado timestamp with time zone,
    fecha_preparando timestamp with time zone,
    fecha_enviado timestamp with time zone,
    fecha_entregado timestamp with time zone,
    metodo_pago text,
    referencia_pago text,
    pagado_at timestamp with time zone,
    recargo integer DEFAULT 0 NOT NULL,
    cupon_id uuid,
    cupon_codigo text,
    descuento integer DEFAULT 0 NOT NULL
);


--
-- Name: perfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.perfiles (
    id uuid NOT NULL,
    nombre text,
    telefono text,
    direccion text,
    ciudad text,
    rol text DEFAULT 'user'::text NOT NULL,
    avatar_url text
);


--
-- Name: producto_imagenes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.producto_imagenes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    producto_id text NOT NULL,
    url text NOT NULL,
    alt text DEFAULT ''::text NOT NULL,
    orden integer DEFAULT 0 NOT NULL,
    color text
);


--
-- Name: producto_variantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.producto_variantes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    producto_id text NOT NULL,
    talla public.talla_enum,
    color text,
    stock integer DEFAULT 0 NOT NULL,
    sku text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: productos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.productos (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    slug text NOT NULL,
    nombre text NOT NULL,
    descripcion text NOT NULL,
    precio integer NOT NULL,
    genero public.genero DEFAULT 'unisex'::public.genero NOT NULL,
    tallas_disponibles text[] DEFAULT '{}'::text[] NOT NULL,
    colores_disponibles text[] DEFAULT '{}'::text[] NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    destacado boolean DEFAULT false NOT NULL,
    fecha_creacion timestamp with time zone DEFAULT now() NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    categoria_id uuid,
    descuento integer DEFAULT 0 NOT NULL,
    owner_id uuid,
    CONSTRAINT productos_descuento_check CHECK (((descuento >= 0) AND (descuento <= 100)))
);


--
-- Name: tienda_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tienda_config (
    key text NOT NULL,
    valor boolean NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    valor_text text,
    tipo text DEFAULT 'boolean'::text,
    CONSTRAINT tienda_config_tipo_check CHECK ((tipo = ANY (ARRAY['boolean'::text, 'number'::text, 'text'::text])))
);


--
-- Name: tipos_boleta; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tipos_boleta (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    evento_id uuid NOT NULL,
    nombre text NOT NULL,
    precio integer NOT NULL,
    cantidad_total integer NOT NULL,
    orden integer DEFAULT 0 NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    CONSTRAINT tipos_boleta_cantidad_total_check CHECK ((cantidad_total > 0)),
    CONSTRAINT tipos_boleta_precio_check CHECK ((precio > 0))
);


--
-- Name: avisos_stock avisos_stock_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.avisos_stock
    ADD CONSTRAINT avisos_stock_pkey PRIMARY KEY (id);


--
-- Name: boletas boletas_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_codigo_key UNIQUE (codigo);


--
-- Name: boletas boletas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_pkey PRIMARY KEY (id);


--
-- Name: categorias categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_pkey PRIMARY KEY (id);


--
-- Name: categorias categorias_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_slug_key UNIQUE (slug);


--
-- Name: cupon_redenciones cupon_redenciones_cupon_id_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupon_redenciones
    ADD CONSTRAINT cupon_redenciones_cupon_id_email_key UNIQUE (cupon_id, email);


--
-- Name: cupon_redenciones cupon_redenciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupon_redenciones
    ADD CONSTRAINT cupon_redenciones_pkey PRIMARY KEY (id);


--
-- Name: cupones cupones_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupones
    ADD CONSTRAINT cupones_codigo_key UNIQUE (codigo);


--
-- Name: cupones cupones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupones
    ADD CONSTRAINT cupones_pkey PRIMARY KEY (id);


--
-- Name: eventos_boletos eventos_boletos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_boletos
    ADD CONSTRAINT eventos_boletos_pkey PRIMARY KEY (id);


--
-- Name: eventos_boletos eventos_boletos_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_boletos
    ADD CONSTRAINT eventos_boletos_slug_key UNIQUE (slug);


--
-- Name: pedido_items pedido_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_pkey PRIMARY KEY (id);


--
-- Name: pedidos pedidos_numero_pedido_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_numero_pedido_key UNIQUE (numero_pedido);


--
-- Name: pedidos pedidos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_pkey PRIMARY KEY (id);


--
-- Name: perfiles perfiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perfiles
    ADD CONSTRAINT perfiles_pkey PRIMARY KEY (id);


--
-- Name: producto_imagenes producto_imagenes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.producto_imagenes
    ADD CONSTRAINT producto_imagenes_pkey PRIMARY KEY (id);


--
-- Name: producto_variantes producto_variantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.producto_variantes
    ADD CONSTRAINT producto_variantes_pkey PRIMARY KEY (id);


--
-- Name: producto_variantes producto_variantes_producto_id_talla_color_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.producto_variantes
    ADD CONSTRAINT producto_variantes_producto_id_talla_color_key UNIQUE (producto_id, talla, color);


--
-- Name: productos productos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_pkey PRIMARY KEY (id);


--
-- Name: productos productos_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_slug_key UNIQUE (slug);


--
-- Name: tienda_config tienda_config_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tienda_config
    ADD CONSTRAINT tienda_config_pkey PRIMARY KEY (key);


--
-- Name: tipos_boleta tipos_boleta_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tipos_boleta
    ADD CONSTRAINT tipos_boleta_pkey PRIMARY KEY (id);


--
-- Name: avisos_stock_producto_email_combo_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX avisos_stock_producto_email_combo_idx ON public.avisos_stock USING btree (producto_id, email, COALESCE(talla, ''::text), COALESCE(color, ''::text));


--
-- Name: idx_boletas_evento_estado; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_boletas_evento_estado ON public.boletas USING btree (evento_id, estado);


--
-- Name: idx_boletas_tipo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_boletas_tipo ON public.boletas USING btree (tipo_id);


--
-- Name: idx_boletas_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_boletas_usuario ON public.boletas USING btree (usuario_id);


--
-- Name: idx_pedido_items_pedido_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pedido_items_pedido_id ON public.pedido_items USING btree (pedido_id);


--
-- Name: idx_pedido_items_tipo_boleta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pedido_items_tipo_boleta ON public.pedido_items USING btree (tipo_boleta_id);


--
-- Name: idx_pedidos_estado_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pedidos_estado_created ON public.pedidos USING btree (estado, created_at);


--
-- Name: idx_pedidos_numero; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pedidos_numero ON public.pedidos USING btree (numero_pedido);


--
-- Name: idx_producto_imagenes_producto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_producto_imagenes_producto ON public.producto_imagenes USING btree (producto_id);


--
-- Name: idx_producto_variantes_producto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_producto_variantes_producto_id ON public.producto_variantes USING btree (producto_id);


--
-- Name: idx_productos_owner; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_productos_owner ON public.productos USING btree (owner_id);


--
-- Name: idx_tipos_evento; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tipos_evento ON public.tipos_boleta USING btree (evento_id);


--
-- Name: boletas trg_capacidad_boletas; Type: TRIGGER; Schema: public; Owner: -
--

CREATE CONSTRAINT TRIGGER trg_capacidad_boletas AFTER INSERT ON public.boletas DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_capacidad_boletas();


--
-- Name: avisos_stock avisos_stock_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.avisos_stock
    ADD CONSTRAINT avisos_stock_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: boletas boletas_escaneada_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_escaneada_por_fkey FOREIGN KEY (escaneada_por) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: boletas boletas_evento_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_evento_id_fkey FOREIGN KEY (evento_id) REFERENCES public.eventos_boletos(id);


--
-- Name: boletas boletas_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON DELETE CASCADE;


--
-- Name: boletas boletas_tipo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_tipo_id_fkey FOREIGN KEY (tipo_id) REFERENCES public.tipos_boleta(id);


--
-- Name: boletas boletas_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletas
    ADD CONSTRAINT boletas_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: cupon_redenciones cupon_redenciones_cupon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupon_redenciones
    ADD CONSTRAINT cupon_redenciones_cupon_id_fkey FOREIGN KEY (cupon_id) REFERENCES public.cupones(id) ON DELETE CASCADE;


--
-- Name: cupon_redenciones cupon_redenciones_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cupon_redenciones
    ADD CONSTRAINT cupon_redenciones_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON DELETE SET NULL;


--
-- Name: pedido_items pedido_items_evento_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_evento_id_fkey FOREIGN KEY (evento_id) REFERENCES public.eventos_boletos(id) ON DELETE SET NULL;


--
-- Name: pedido_items pedido_items_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON DELETE CASCADE;


--
-- Name: pedido_items pedido_items_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id);


--
-- Name: pedido_items pedido_items_tipo_boleta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_tipo_boleta_id_fkey FOREIGN KEY (tipo_boleta_id) REFERENCES public.tipos_boleta(id) ON DELETE SET NULL;


--
-- Name: pedido_items pedido_items_variante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedido_items
    ADD CONSTRAINT pedido_items_variante_id_fkey FOREIGN KEY (variante_id) REFERENCES public.producto_variantes(id);


--
-- Name: pedidos pedidos_cupon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_cupon_id_fkey FOREIGN KEY (cupon_id) REFERENCES public.cupones(id) ON DELETE SET NULL;


--
-- Name: pedidos pedidos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES auth.users(id);


--
-- Name: perfiles perfiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perfiles
    ADD CONSTRAINT perfiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: producto_imagenes producto_imagenes_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.producto_imagenes
    ADD CONSTRAINT producto_imagenes_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: producto_variantes producto_variantes_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.producto_variantes
    ADD CONSTRAINT producto_variantes_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: productos productos_categoria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_categoria_id_fkey FOREIGN KEY (categoria_id) REFERENCES public.categorias(id);


--
-- Name: productos productos_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: tipos_boleta tipos_boleta_evento_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tipos_boleta
    ADD CONSTRAINT tipos_boleta_evento_id_fkey FOREIGN KEY (evento_id) REFERENCES public.eventos_boletos(id) ON DELETE CASCADE;


--
-- Name: categorias Categorias visible para todos; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Categorias visible para todos" ON public.categorias FOR SELECT USING (true);


--
-- Name: producto_imagenes Imágenes visible para todos; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Imágenes visible para todos" ON public.producto_imagenes FOR SELECT USING (true);


--
-- Name: pedido_items Items creados con el pedido; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Items creados con el pedido" ON public.pedido_items FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1
   FROM public.pedidos p
  WHERE ((p.id = pedido_items.pedido_id) AND (p.usuario_id = auth.uid())))));


--
-- Name: pedido_items Items visibles para el dueño del pedido; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Items visibles para el dueño del pedido" ON public.pedido_items FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM public.pedidos p
  WHERE ((p.id = pedido_items.pedido_id) AND (p.usuario_id = auth.uid())))));


--
-- Name: perfiles Perfil actualizable por el propio usuario; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Perfil actualizable por el propio usuario" ON public.perfiles FOR UPDATE USING ((auth.uid() = id));


--
-- Name: perfiles Perfil editable por el propio usuario; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Perfil editable por el propio usuario" ON public.perfiles FOR INSERT WITH CHECK ((auth.uid() = id));


--
-- Name: perfiles Perfil visible para el propio usuario; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Perfil visible para el propio usuario" ON public.perfiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: productos Productos visible para todos; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Productos visible para todos" ON public.productos FOR SELECT USING (true);


--
-- Name: producto_variantes Variantes: delete admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Variantes: delete admin" ON public.producto_variantes FOR DELETE USING (((auth.jwt() IS NOT NULL) AND ((auth.jwt() ->> 'role'::text) = 'service_role'::text)));


--
-- Name: producto_variantes Variantes: insert admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Variantes: insert admin" ON public.producto_variantes FOR INSERT WITH CHECK (((auth.jwt() IS NOT NULL) AND ((auth.jwt() ->> 'role'::text) = 'service_role'::text)));


--
-- Name: producto_variantes Variantes: select público; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Variantes: select público" ON public.producto_variantes FOR SELECT USING (true);


--
-- Name: producto_variantes Variantes: update admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Variantes: update admin" ON public.producto_variantes FOR UPDATE USING (((auth.jwt() IS NOT NULL) AND ((auth.jwt() ->> 'role'::text) = 'service_role'::text)));


--
-- Name: pedidos anon_select_none; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY anon_select_none ON public.pedidos FOR SELECT TO anon USING (false);


--
-- Name: pedidos auth_insert_own_pedidos; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY auth_insert_own_pedidos ON public.pedidos FOR INSERT TO authenticated WITH CHECK ((usuario_id = auth.uid()));


--
-- Name: pedidos auth_select_own_pedidos; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY auth_select_own_pedidos ON public.pedidos FOR SELECT TO authenticated USING ((usuario_id = auth.uid()));


--
-- Name: avisos_stock; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.avisos_stock ENABLE ROW LEVEL SECURITY;

--
-- Name: boletas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.boletas ENABLE ROW LEVEL SECURITY;

--
-- Name: boletas boletas owner read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "boletas owner read" ON public.boletas FOR SELECT USING ((auth.uid() = usuario_id));


--
-- Name: categorias; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;

--
-- Name: cupon_redenciones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cupon_redenciones ENABLE ROW LEVEL SECURITY;

--
-- Name: cupones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cupones ENABLE ROW LEVEL SECURITY;

--
-- Name: cupones cupones select publico; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "cupones select publico" ON public.cupones FOR SELECT USING (true);


--
-- Name: eventos_boletos eventos public read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "eventos public read" ON public.eventos_boletos FOR SELECT USING (true);


--
-- Name: eventos_boletos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.eventos_boletos ENABLE ROW LEVEL SECURITY;

--
-- Name: pedido_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pedido_items ENABLE ROW LEVEL SECURITY;

--
-- Name: pedidos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

--
-- Name: perfiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

--
-- Name: perfiles perfiles: solo super_admin modifica roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "perfiles: solo super_admin modifica roles" ON public.perfiles FOR UPDATE USING (((auth.jwt() IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM public.perfiles perfiles_1
  WHERE ((perfiles_1.id = auth.uid()) AND (perfiles_1.rol = 'super_admin'::text))))));


--
-- Name: producto_imagenes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.producto_imagenes ENABLE ROW LEVEL SECURITY;

--
-- Name: producto_variantes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.producto_variantes ENABLE ROW LEVEL SECURITY;

--
-- Name: productos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

--
-- Name: productos productos_auth_delete_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY productos_auth_delete_own ON public.productos FOR DELETE TO authenticated USING ((owner_id = auth.uid()));


--
-- Name: productos productos_auth_insert_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY productos_auth_insert_own ON public.productos FOR INSERT TO authenticated WITH CHECK ((owner_id = auth.uid()));


--
-- Name: productos productos_auth_select_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY productos_auth_select_own ON public.productos FOR SELECT TO authenticated USING (((owner_id = auth.uid()) OR (owner_id IS NULL)));


--
-- Name: productos productos_auth_update_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY productos_auth_update_own ON public.productos FOR UPDATE TO authenticated USING ((owner_id = auth.uid())) WITH CHECK ((owner_id = auth.uid()));


--
-- Name: tienda_config; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tienda_config ENABLE ROW LEVEL SECURITY;

--
-- Name: tienda_config tienda_config admin manage; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "tienda_config admin manage" ON public.tienda_config USING ((EXISTS ( SELECT 1
   FROM public.perfiles
  WHERE ((perfiles.id = auth.uid()) AND (perfiles.rol = 'super_admin'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM public.perfiles
  WHERE ((perfiles.id = auth.uid()) AND (perfiles.rol = 'super_admin'::text)))));


--
-- Name: tienda_config tienda_config public read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "tienda_config public read" ON public.tienda_config FOR SELECT USING (true);


--
-- Name: tipos_boleta tipos public read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "tipos public read" ON public.tipos_boleta FOR SELECT USING (true);


--
-- Name: tipos_boleta; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tipos_boleta ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--

-- ----------------------------------------------------------------------------
-- Permisos (idénticos a una instalación estándar de Supabase; RLS es la que
-- realmente restringe filas, esto solo habilita el acceso a las tablas)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;

alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
