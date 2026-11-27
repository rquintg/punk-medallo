-- ============================================================================
-- Punk Medallo — datos de configuración (tienda_config + categorías)
--
-- Generado con pg_dump 18.1 desde la base de producción (ref bbllqqvatxlviukofnib,
-- PostgreSQL 17.6) el 2026-11-08. Solo schema public: auth y storage los
-- administra Supabase.
--
-- Sin datos personales.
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
-- Data for Name: categorias; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.categorias (id, nombre, slug, created_at, descripcion) VALUES ('0b257b54-33d8-48e1-b9e6-021a74529705', 'Accesorios', 'accesorios', '2026-07-25 14:15:36.334022+00', 'Accesorios Punk Medallo');
INSERT INTO public.categorias (id, nombre, slug, created_at, descripcion) VALUES ('3721d293-83bb-42b0-8b2f-6d5864faad8a', 'Camisetas', 'camisetas', '2026-07-25 14:15:36.334022+00', 'Merch Punk Medallo');


--
-- Data for Name: tienda_config; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('mostrar_mas_pedidos', true, '2026-08-21 01:58:09.635+00', NULL, 'boolean');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('mostrar_ofertas', false, '2026-08-21 01:58:12.322+00', NULL, 'boolean');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('envio_gratis_umbral', true, '2026-08-21 02:30:40.521707+00', '150000', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('envio_tarifa_antioquia', true, '2026-08-21 02:30:40.521707+00', '10000', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('envio_tarifa_centro', true, '2026-08-21 02:30:40.521707+00', '15000', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('envio_tarifa_resto', true, '2026-08-21 02:30:40.521707+00', '20000', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('cod_recargo', true, '2026-08-21 02:30:40.521707+00', '5000', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('cod_municipios', true, '2026-08-21 02:30:40.521707+00', 'medellin,bello,itagui,envigado,sabaneta', 'text');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('mas_pedidos_limit', true, '2026-08-21 02:30:40.521707+00', '4', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('stock_bajo_umbral', true, '2026-08-21 02:30:40.521707+00', '10', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('page_size', true, '2026-08-21 02:30:40.521707+00', '12', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('mas_pedidos_dias', true, '2026-08-21 02:37:44.258+00', '30', 'number');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('logo_url', true, '2026-08-26 01:22:14.814+00', '', 'text');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('boleteria_activa', false, '2026-09-18 09:45:14.753+00', 'false', 'boolean');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('live_url', true, '2026-09-26 21:15:48.824+00', 'https://www.youtube.com/watch?v=-TlFfMQI3PQ', 'text');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('live_revive', true, '2026-09-26 21:16:08.624+00', 'true', 'boolean');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('live_titulo', true, '2026-09-26 21:16:59.79+00', 'Homenaje a alexis el crespo', 'text');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('mostrar_live', false, '2026-10-05 03:02:04.618+00', 'false', 'boolean');
INSERT INTO public.tienda_config (key, valor, updated_at, valor_text, tipo) VALUES ('tienda_activa', true, '2026-11-05 21:14:25.906+00', 'true', 'boolean');


--
-- PostgreSQL database dump complete
--
