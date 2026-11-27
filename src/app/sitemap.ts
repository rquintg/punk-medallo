import type { MetadataRoute } from "next";
import { getArchive } from "@/features/descargas/services/archivo";
import { getPostById } from "@/features/descargas/services/blogger";
import { parsePostToAlbums } from "@/features/descargas/utils/parse-content";
import { qualifiedSlugBase } from "@/features/descargas/utils/slug";
import { bandSlug } from "@/features/descargas/utils/album";
import { getProductosFiltrados } from "@/features/tienda/services/products";
import { getCategorias } from "@/features/tienda/services/categorias";
import { getTiendaConfig } from "@/features/tienda/services/tienda-config";

const SITE_URL = "https://punkmedallo.com";

const staticRoutes = [
  "",
  "/descargas",
  "/tienda",
  "/tienda/ofertas",
  "/radio",
  "/fotos",
  "/eventos",
  "/editor-mp3",
  "/about",
  "/amigos",
  "/contacto",
  "/politica-de-privacidad",
  "/politica-de-cookies",
  "/politica-de-cambios",
  "/terminos",
  "/terminos-boleteria",
] as const;

export const revalidate = 3600;

function fechaValida(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let cfg: { tiendaActiva: boolean; boleteriaActiva: boolean } | null = null;
  try {
    cfg = await getTiendaConfig();
  } catch {}
  const tiendaActiva = cfg?.tiendaActiva ?? true;
  const boleteriaActiva = cfg?.boleteriaActiva ?? false;

  const entries: MetadataRoute.Sitemap = staticRoutes
    .filter((route) => !(route.startsWith("/tienda") && !tiendaActiva))
    .map((route) => ({
      url: `${SITE_URL}${route}`,
    }));

  let albumEntries: MetadataRoute.Sitemap = [];
  try {
    const archive = await getArchive();
    const seenSlugs = new Set<string>();
    const pushAlbum = (slug: string, post: { updated?: string | null }) => {
      if (seenSlugs.has(slug)) return;
      seenSlugs.add(slug);
      const lastModified = fechaValida(post.updated);
      albumEntries.push({
        url: `${SITE_URL}/descargas/${slug}`,
        ...(lastModified ? { lastModified } : {}),
      });
    };
    for (const post of archive.posts) {
      if (!post.id || !post.url) continue;
      let pathname = "";
      try {
        pathname = new URL(post.url as string).pathname;
      } catch {
        pathname = "";
      }
      const base = qualifiedSlugBase(pathname, archive.duplicatedBases);
      if (!base) continue;
      try {
        const full = await getPostById(post.id);
        const albums = parsePostToAlbums(full, archive.duplicatedBases);
        const slugs = albums.length > 0 ? albums.map((a) => a.slug) : [base];
        for (const slug of slugs) pushAlbum(slug, post);
      } catch {
        pushAlbum(base, post);
      }
    }
  } catch {
    albumEntries = [];
  }

  let bandEntries: MetadataRoute.Sitemap = [];
  try {
    const archive = await getArchive();
    const seenSlugs = new Set<string>();
    bandEntries = archive.bands
      .map((band) => bandSlug(band.name))
      .filter((slug) => {
        if (seenSlugs.has(slug)) return false;
        seenSlugs.add(slug);
        return true;
      })
      .map((slug) => ({
        url: `${SITE_URL}/descargas/banda/${slug}`,
      }));
  } catch {
    bandEntries = [];
  }

  let productEntries: MetadataRoute.Sitemap = [];
  if (tiendaActiva) {
    try {
      const productos = await getProductosFiltrados();
      productEntries = productos.map((p) => {
        const lastModified =
          fechaValida(p.updatedAt) ?? fechaValida(p.fechaCreacion);
        return {
          url: `${SITE_URL}/tienda/${p.slug}`,
          ...(lastModified ? { lastModified } : {}),
        };
      });
    } catch {
      productEntries = [];
    }
  }

  let categoriaEntries: MetadataRoute.Sitemap = [];
  if (tiendaActiva) {
    try {
      const categorias = await getCategorias();
      categoriaEntries = categorias.map((c) => ({
        url: `${SITE_URL}/tienda/categoria/${c.slug}`,
      }));
    } catch {
      categoriaEntries = [];
    }
  }

  let boletasEntries: MetadataRoute.Sitemap = [];
  if (boleteriaActiva) {
    try {
      const { listarEventosActivos } = await import('@/features/boletas/services/public');
      const eventos = await listarEventosActivos();
      boletasEntries = [
        { url: `${SITE_URL}/boletas` },
        ...eventos.map((e) => {
          const lastModified = fechaValida(e.fechaEvento);
          return {
            url: `${SITE_URL}/boletas/${e.slug}`,
            ...(lastModified ? { lastModified } : {}),
          };
        }),
      ];
    } catch {
      boletasEntries = [];
    }
  }

  return [
    ...entries,
    ...albumEntries,
    ...bandEntries,
    ...productEntries,
    ...categoriaEntries,
    ...boletasEntries,
  ];
}
