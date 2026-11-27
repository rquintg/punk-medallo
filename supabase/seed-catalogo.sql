-- ============================================================================
-- Punk Medallo — catálogo inicial (productos, imágenes y variantes)
--
-- Generado con pg_dump 18.1 desde la base de producción (ref bbllqqvatxlviukofnib,
-- PostgreSQL 17.6) el 2026-11-08. Solo schema public: auth y storage los
-- administra Supabase.
--
-- Las URLs de imágenes apuntan al Storage del proyecto original: re-sube los archivos y actualiza esas URLs.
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
-- Data for Name: productos; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.productos (id, slug, nombre, descripcion, precio, genero, tallas_disponibles, colores_disponibles, stock, destacado, fecha_creacion, activo, categoria_id, descuento, owner_id) VALUES ('24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'camiseta-mujer-punk-medallo-oficial', 'Camiseta mujer Punk Medallo Oficial', 'Camiseta oficial de Punk Medallo con logo serigrafiado. Algodón premium 100%, costura reforzada y cuello ribeteado.', 80000, 'mujer', '{S,M,L,XL}', '{Negro,Rojo,Blanco}', 0, false, '2026-07-27 09:53:02+00', true, '3721d293-83bb-42b0-8b2f-6d5864faad8a', 0, NULL);
INSERT INTO public.productos (id, slug, nombre, descripcion, precio, genero, tallas_disponibles, colores_disponibles, stock, destacado, fecha_creacion, activo, categoria_id, descuento, owner_id) VALUES ('7c575016-557e-4b42-9191-b69793dc7963', 'parche-punk-medallo', 'Parche Punk Medallo', '', 12000, 'unisex', '{}', '{}', 1, false, '2026-07-27 09:51:01.510249+00', true, '0b257b54-33d8-48e1-b9e6-021a74529705', 5, NULL);
INSERT INTO public.productos (id, slug, nombre, descripcion, precio, genero, tallas_disponibles, colores_disponibles, stock, destacado, fecha_creacion, activo, categoria_id, descuento, owner_id) VALUES ('4c559c87-539f-46b9-b65f-04b5950be053', 'pack-de-stickers-punk-medallo', 'Pack de stickers Punk Medallo', 'Stickers Resistentes al agua de excelente calidad', 10000, 'unisex', '{}', '{Rojo,Blanco}', 87, false, '2026-07-27 09:52:03+00', true, '0b257b54-33d8-48e1-b9e6-021a74529705', 0, NULL);
INSERT INTO public.productos (id, slug, nombre, descripcion, precio, genero, tallas_disponibles, colores_disponibles, stock, destacado, fecha_creacion, activo, categoria_id, descuento, owner_id) VALUES ('fc27d039-95c0-488f-a4bc-28ff5424c86d', 'camiseta-hombre-punk-medallo-oficial', 'Camiseta hombre Punk Medallo Oficial', 'Camiseta oficial de Punk Medallo con logo serigrafiado. Algodón premium 100%, costura reforzada y cuello ribeteado.', 80000, 'hombre', '{S,M,L,XL}', '{Negro,Rojo,Blanco}', 0, false, '2026-07-27 09:53:09+00', true, '3721d293-83bb-42b0-8b2f-6d5864faad8a', 37, NULL);
INSERT INTO public.productos (id, slug, nombre, descripcion, precio, genero, tallas_disponibles, colores_disponibles, stock, destacado, fecha_creacion, activo, categoria_id, descuento, owner_id) VALUES ('64d6c25a-a211-43b7-9aee-4db94b82c15f', 'camisilla-unisex-punk-medallo-oficial', 'Camisilla Unisex Punk medallo oficial', 'Camiseta oficial de Punk Medallo con logo serigrafiado. Algodón premium 100%, costura reforzada y cuello ribeteado.', 60000, 'unisex', '{S,M,L,XL}', '{Negro,Rojo,Blanco}', 0, false, '2026-07-27 09:52:54+00', true, '3721d293-83bb-42b0-8b2f-6d5864faad8a', 10, NULL);


--
-- Data for Name: producto_imagenes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('16623fb1-d7d9-4d2b-ad2a-5f2a5f051470', '4c559c87-539f-46b9-b65f-04b5950be053', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/pack-de-stickers-punk-medallo/87f41c7d-21ae-4d40-af46-f7d6088362dc.png', '', 0, 'Rojo');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('e84dab61-16cd-49e8-bda3-f0d9280b3af7', '4c559c87-539f-46b9-b65f-04b5950be053', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/pack-de-stickers-punk-medallo/efa67bcc-fa8e-4e43-9ba2-5dd9099befb1.png', '', 1, 'Blanco');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('977aae67-65e2-4260-98d0-845a487c0d3d', '7c575016-557e-4b42-9191-b69793dc7963', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/parche-punk-medallo/acbad081-97b3-4bdd-b1bb-5ed2489b36fb.png', '', 0, NULL);
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('54649bcd-b4a0-47fa-af6d-611d31ab31a8', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-hombre-punk-medallo-oficial/934a3f15-c641-4e90-91e3-7c8a9ebb0aa6.png', '', 0, NULL);
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('ebfcf189-2f1d-4f14-b8c2-034e23db1c8f', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-hombre-punk-medallo-oficial/761dd8c1-68cf-489e-ab9d-e3eb5fdc8658.png', '', 1, 'Negro');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('62befdf0-cd85-4864-80e7-6da1ce7dbe2a', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-hombre-punk-medallo-oficial/ba838561-5000-4ec9-9724-c785826c6934.png', '', 3, 'Blanco');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('3b0f964f-c5df-40ae-87de-646a3447ebf0', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-mujer-punk-medallo-oficial/d4b40cb2-fbde-4c23-b0fb-ddadcd961068.png', '', 1, 'Negro');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('706a4c49-832a-46c0-808c-986e1501af8d', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-mujer-punk-medallo-oficial/3daf3684-2d5c-4d00-9389-9d7bdad0dce9.png', '', 2, 'Rojo');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('d6f26054-f738-4023-ba47-cbbee3d6a9e8', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-mujer-punk-medallo-oficial/1321c158-e8a7-441f-9044-b1c01cc19ac4.png', '', 3, 'Blanco');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('7bbdf34d-44cd-4c6e-a13c-c7fd2747fdf8', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-hombre-punk-medallo-oficial/b1b14413-353c-4077-b93a-bb7ade40e1c8.png', '', 2, 'Rojo');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('aec96f46-fa09-4265-8cef-13136c51fd57', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camisilla-unisex-punk-medallo-oficial/c89fedf7-5078-4e43-97f9-63cca2071e69.png', '', 0, NULL);
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('d808078c-63d9-4ed3-bcd2-d5dd1594fa93', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camiseta-mujer-punk-medallo-oficial/71e5e353-5472-4d17-9d4a-2d614fd1ed8b.png', '', 0, NULL);
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('620a3682-9057-43fb-96d2-e5813b120329', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camisilla-unisex-punk-medallo-oficial/f0287321-348f-4742-9749-2b6f17bb7863.png', '', 1, 'Negro');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('2f3356c3-2863-4756-8e8a-52d0bf04909f', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camisilla-unisex-punk-medallo-oficial/115be792-6081-4323-8501-69dabfb66bb4.png', '', 2, 'Blanco');
INSERT INTO public.producto_imagenes (id, producto_id, url, alt, orden, color) VALUES ('6ece2f92-9054-4857-8b89-272fa77e3077', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'https://bbllqqvatxlviukofnib.supabase.co/storage/v1/object/public/productos/camisilla-unisex-punk-medallo-oficial/63041c82-db6b-487d-a917-bd124281e106.png', '', 3, 'Rojo');


--
-- Data for Name: producto_variantes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('3b299d45-bb11-421b-9073-bda4a19a86c6', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'S', 'Rojo', 4, NULL, '2026-07-27 08:58:32.08938+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('b9612c2c-c7b1-49df-a79c-011948fffb32', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'S', 'Negro', 4, NULL, '2026-07-27 09:20:58.91548+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('9eb25127-08a3-4a7d-b100-bb9226f893d2', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'M', 'Rojo', 4, NULL, '2026-07-27 08:59:01.857301+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('a785bdbd-d995-49f0-a5e2-35d57623b0b2', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'S', 'Blanco', 1, NULL, '2026-08-16 01:57:54.156004+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('ad53745b-10e9-433b-9897-99ba2cbf3083', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'L', 'Negro', 7, NULL, '2026-07-27 08:55:09.545662+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('e2927809-e1ee-439d-9844-b46df1c676ac', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'M', 'Negro', 6, NULL, '2026-07-27 09:11:51.243624+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('49d778ec-a761-43b5-94ac-2a4e43233841', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'M', 'Negro', 3, NULL, '2026-07-27 09:21:04.120437+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('e2b2b9a4-08db-44b7-9001-68b3e3ce8278', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'M', 'Blanco', 0, NULL, '2026-08-13 22:30:23.02543+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('946be9d1-90ad-4f1d-a197-33faa6b868a5', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'M', 'Blanco', 3, NULL, '2026-07-27 09:21:49.580887+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('e2eeadee-2dd3-49fd-8326-af678ccce483', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'M', 'Blanco', 1, NULL, '2026-07-27 09:12:22.566035+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('48811417-89c1-4aed-85d7-59b3cd656616', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'S', 'Blanco', 5, NULL, '2026-07-27 09:12:13.592382+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('ee543297-722f-4383-9a11-a16911c844c6', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'L', 'Blanco', 3, NULL, '2026-07-27 09:00:55.510424+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('e6b38d3c-4821-4d63-807d-f8142a4f41be', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'XL', 'Negro', 1, NULL, '2026-07-27 08:55:20.714342+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('0ddd8624-e57e-415c-b11e-06dd4a624d55', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'S', 'Rojo', 4, NULL, '2026-07-27 09:11:57.803246+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('bb97952d-a3f1-4754-91f9-00d371820a9c', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'XL', 'Blanco', 2, NULL, '2026-07-27 09:01:11.95616+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('70480b85-e618-485c-a396-4ada1d03ad6a', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'S', 'Negro', 8, NULL, '2026-07-27 09:11:35.486652+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('d662c4cd-f702-4476-90d3-450dd94fe4ca', '24af36f2-06ca-4e2e-a559-6abb7cbe062c', 'M', 'Rojo', 2, NULL, '2026-07-27 09:12:04.905056+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('ee811707-2e27-4638-a7bf-ac7ad06440d7', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'S', 'Rojo', 4, NULL, '2026-07-27 09:21:17.448632+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('a0124b53-4426-4a58-a5ba-f4ba460e462d', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'M', 'Rojo', 5, NULL, '2026-07-27 09:21:26.505851+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('def601b1-c750-4c91-b015-2eb03e6f23a0', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'S', 'Blanco', 4, NULL, '2026-07-27 09:21:35.434594+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('09bc1218-9b6f-4b72-a0e9-f2f11a999a75', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'L', 'Blanco', 0, '4', '2026-07-27 09:21:59.208709+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('b75ef18c-6fc2-49ae-9e0c-68f6655c8fa5', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'XL', 'Blanco', 4, NULL, '2026-07-27 09:22:07.071617+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('8e1af346-9c11-4092-bc00-e77d3a986ad8', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'S', 'Negro', 10, NULL, '2026-07-27 08:54:36.403342+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('3256aee4-baf2-463b-939f-7dbad9f7378e', 'fc27d039-95c0-488f-a4bc-28ff5424c86d', 'M', 'Negro', 10, NULL, '2026-07-27 08:54:43.44964+00');
INSERT INTO public.producto_variantes (id, producto_id, talla, color, stock, sku, created_at) VALUES ('06aacca4-afba-419e-98c0-7207edc35018', '64d6c25a-a211-43b7-9aee-4db94b82c15f', 'L', 'Negro', 3, NULL, '2026-07-27 09:21:11.185663+00');


--
-- PostgreSQL database dump complete
--
