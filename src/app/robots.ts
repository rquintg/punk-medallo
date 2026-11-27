import type { MetadataRoute } from 'next'

const SITE_URL = 'https://punkmedallo.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/cuenta/',
          '/tienda/checkout',
          '/tienda/compra',
          '/tienda/orden',
          '/tienda/rastrear',
          '/auth/',
          '/api/',
        ],
      },
      {
        userAgent: ['AhrefsBot', 'SemrushBot'],
        crawlDelay: 10,
      },
      {
        userAgent: ['Googlebot', 'Bingbot'],
        allow: '/',
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
