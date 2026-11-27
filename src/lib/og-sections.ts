import { renderOgImage, type OgImageConfig } from '@/lib/og'

export const STATIC_OG_CACHE =
  'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800'

interface OgSection extends OgImageConfig {
  alt: string
}

export const ogSections = {
  home: {
    eyebrow: 'Sitio oficial',
    title: 'Punk Medallo',
    subtitle: 'Radio 24/7, archivo y merch del punk de Medellin',
    image: '/images/hero/hero-1.jpeg',
    variant: 'photo',
    alt: 'Punk Medallo - Radio 24/7',
  },
  tienda: {
    eyebrow: 'Tienda oficial',
    title: 'Merch de Punk Medallo',
    subtitle: 'Camisetas, discos y accesorios · Envios a Colombia',
    image: undefined,
    variant: 'brand',
    alt: 'Tienda oficial de Punk Medallo',
  },
  ofertas: {
    eyebrow: 'Tienda oficial',
    title: 'Ofertas',
    subtitle: 'Descuentos en el merch oficial de Punk Medallo',
    image: undefined,
    variant: 'brand',
    alt: 'Ofertas de la tienda oficial de Punk Medallo',
  },
  boletas: {
    eyebrow: 'Boleteria',
    title: 'Boletas',
    subtitle: 'Entradas con QR para los toques de Punk Medallo',
    image: '/images/hero/hero-1.jpeg',
    variant: 'photo',
    alt: 'Boletas de los eventos de Punk Medallo',
  },
  eventos: {
    eyebrow: 'Agenda',
    title: 'Proximos toques',
    subtitle: 'Fechas, lugares y precios del punk en Medellin',
    image: '/images/toques.webp',
    variant: 'poster',
    alt: 'Proximos toques de Punk Medallo',
  },
  fotos: {
    eyebrow: 'Archivo visual',
    title: 'Registro fotografico',
    subtitle: 'Fotos de toques, backstage y la escena local',
    image: '/images/fondo.jpeg',
    variant: 'photo',
    alt: 'Registro fotografico de Punk Medallo',
  },
  descargas: {
    eyebrow: 'Archivo sonoro',
    title: 'Descargas',
    subtitle: 'Discos, demos y material de la escena punk',
    image: '/images/hero/hero-1.jpeg',
    variant: 'cover',
    alt: 'Descargas de Punk Medallo',
  },
  about: {
    eyebrow: 'La banda',
    title: 'Acerca de',
    subtitle: 'Punk desde Medellin, Colombia',
    image: '/images/punk_medallo.jpg',
    variant: 'photo',
    alt: 'Acerca de Punk Medallo',
  },
  amigos: {
    eyebrow: 'Escena local',
    title: 'Paginas amigas',
    subtitle: 'Bandas, colectivos y espacios que apoyamos',
    image: '/images/fondo.jpeg',
    variant: 'photo',
    alt: 'Paginas amigas de Punk Medallo',
  },
  contacto: {
    eyebrow: 'Contacto',
    title: 'Hablemos',
    subtitle: 'Booking, prensa y colaboraciones',
    image: '/images/hero/hero-1.jpeg',
    variant: 'photo',
    alt: 'Contacto de Punk Medallo',
  },
  radio: {
    eyebrow: 'Radio 24/7',
    title: 'Radio Punk Medallo',
    subtitle: 'Punk local y de todo el mundo, sin pausa',
    image: '/images/radio_ruid.png',
    variant: 'cover',
    alt: 'Radio 24/7 de Punk Medallo',
  },
  editor: {
    eyebrow: 'Herramientas',
    title: 'Editor MP3',
    subtitle: 'Edita titulos, artistas y portadas desde el navegador',
    image: undefined,
    variant: 'brand',
    alt: 'Editor MP3 de Punk Medallo',
  },
  legal: {
    eyebrow: 'Informacion legal',
    title: 'Politicas',
    subtitle: 'Cambios, privacidad y compras de Punk Medallo',
    image: undefined,
    variant: 'brand',
    alt: 'Politicas de Punk Medallo',
  },
} satisfies Record<string, OgSection>

export type OgSectionKey = keyof typeof ogSections

export function renderSectionOgImage(key: OgSectionKey): Promise<Response> {
  const section = ogSections[key]

  return renderOgImage({
    eyebrow: section.eyebrow,
    title: section.title,
    subtitle: section.subtitle,
    image: section.image,
    variant: section.variant,
    cache: STATIC_OG_CACHE,
  })
}
