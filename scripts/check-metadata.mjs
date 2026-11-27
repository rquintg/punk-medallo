import sharp from 'sharp'

const BASE = process.env.METADATA_BASE_URL ?? process.argv[2] ?? 'http://localhost:3000'
const SITE = 'https://punkmedallo.com'
const MAX_OG_BYTES = 300 * 1024

const publicRoutes = [
  '/',
  '/about',
  '/amigos',
  '/contacto',
  '/eventos',
  '/fotos',
  '/radio',
  '/descargas',
  '/editor-mp3',
  '/tienda',
  '/tienda/ofertas',
  '/tienda/categoria/camisetas',
  '/tienda/pack-de-stickers-punk-medallo',
  '/boletas',
  '/politica-de-privacidad',
  '/politica-de-cambios',
  '/politica-de-cookies',
  '/terminos',
  '/terminos-boleteria',
]

const privateRoutes = [
  '/login',
  '/registro',
  '/auth/codigo',
  '/tienda/checkout',
  '/tienda/rastrear',
  '/tienda/buscar',
]

let errors = 0
let storeActive = true
let boleteriaActive = true

try {
  const config = await fetch(new URL('/api/tienda-config', BASE)).then((response) => response.json())
  storeActive = config?.tiendaActiva !== false
  boleteriaActive = config?.boleteriaActiva !== false
} catch {
  storeActive = true
  boleteriaActive = true
}

function isStoreRoute(route) {
  return route === '/tienda' || route.startsWith('/tienda/')
}

function isBoletasRoute(route) {
  return route === '/boletas' || route.startsWith('/boletas/')
}

function localize(url) {
  const parsed = new URL(url)
  if (parsed.hostname === 'punkmedallo.com' || parsed.hostname === 'www.punkmedallo.com') {
    return new URL(`${parsed.pathname}${parsed.search}`, BASE).toString()
  }
  return url
}

function fail(message) {
  errors += 1
  console.log(`  ERROR ${message}`)
}

function value(html, pattern) {
  const match = html.match(pattern)
  return match?.[1]?.replaceAll('&amp;', '&') ?? null
}

async function checkPublic(route) {
  if (isStoreRoute(route) && !storeActive) return
  if (isBoletasRoute(route) && !boleteriaActive) return

  console.log(`\n${route}`)
  const response = await fetch(new URL(route, BASE))

  if (!response.ok) {
    fail(`respondio ${response.status}`)
    return
  }

  const html = await response.text()
  const title = value(html, /<title>([^<]*)<\/title>/)
  const description = value(html, /<meta name="description" content="([^"]*)"/)
  const canonical = value(html, /<link rel="canonical" href="([^"]+)"/)
  const robots = value(html, /<meta name="robots" content="([^"]+)"/)
  const ogTitle = value(html, /<meta property="og:title" content="([^"]*)"/)
  const ogImage = value(html, /<meta property="og:image" content="([^"]*)"/)
  const ogWidth = value(html, /<meta property="og:image:width" content="([^"]*)"/)
  const ogHeight = value(html, /<meta property="og:image:height" content="([^"]*)"/)
  const ogType = value(html, /<meta property="og:image:type" content="([^"]*)"/)
  const ogAlt = value(html, /<meta property="og:image:alt" content="([^"]*)"/)
  const twitterCard = value(html, /<meta name="twitter:card" content="([^"]*)"/)
  const twitterImage = value(html, /<meta name="twitter:image" content="([^"]*)"/)

  const expectedCanonical = `${SITE}${route === '/' ? '' : route}`
  if (!title) fail('sin title')
  if (!description) fail('sin description')
  if (description && description.length > 160) {
    fail(`description de ${description.length} caracteres`)
  }
  if (canonical !== expectedCanonical) {
    fail(`canonical incorrecto: ${canonical}`)
  }
  if (robots?.includes('noindex')) fail(`robots inesperado: ${robots}`)
  if (!ogTitle) fail('sin og:title')
  if (!ogImage) fail('sin og:image')
  if (!ogAlt) fail('sin og:image:alt')
  if (ogWidth !== '1200' || ogHeight !== '630') {
    fail(`dimensiones declaradas ${ogWidth}x${ogHeight}`)
  }
  if (ogType !== 'image/jpeg') fail(`tipo declarado ${ogType}`)
  if (twitterCard !== 'summary_large_image') fail('twitter:card incorrecto')
  if (!twitterImage) fail('sin twitter:image')

  if (!ogImage) return

  const imageResponse = await fetch(localize(ogImage))
  if (!imageResponse.ok) {
    fail(`og:image respondio ${imageResponse.status}`)
    return
  }

  const contentType = imageResponse.headers.get('content-type') ?? ''
  if (!contentType.startsWith('image/jpeg')) {
    fail(`og:image content-type ${contentType}`)
    return
  }

  const buffer = Buffer.from(await imageResponse.arrayBuffer())
  if (buffer.length > MAX_OG_BYTES) {
    fail(`og:image pesa ${(buffer.length / 1024).toFixed(0)} KB`)
  }

  const metadata = await sharp(buffer).metadata()
  if (metadata.width !== 1200 || metadata.height !== 630) {
    fail(`og:image mide ${metadata.width}x${metadata.height}`)
  }

  console.log(
    `  OK  title ${title.length} | desc ${description?.length ?? 0} | og ${(buffer.length / 1024).toFixed(0)} KB`,
  )
}

async function checkPrivate(route) {
  console.log(`\n${route} (privada)`)
  const response = await fetch(new URL(route, BASE))

  if (!response.ok) {
    fail(`respondio ${response.status}`)
    return
  }

  const html = await response.text()
  const robots = value(html, /<meta name="robots" content="([^"]+)"/)

  if (!robots?.includes('noindex')) {
    fail(`robots inesperado: ${robots}`)
  } else {
    console.log('  OK')
  }
}

console.log(`Revisando metadatos en ${BASE}`)
console.log(`Tienda: ${storeActive ? 'activa' : 'en mantenimiento'}`)
console.log(`Boleteria: ${boleteriaActive ? 'activa' : 'en mantenimiento'}`)

for (const route of publicRoutes) {
  await checkPublic(route)
}

for (const route of privateRoutes) {
  await checkPrivate(route)
}

console.log(`\n${errors === 0 ? 'Sin errores' : `${errors} errores`}`)
process.exit(errors === 0 ? 0 : 1)
