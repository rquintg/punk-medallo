const BASE = process.env.SITEMAP_BASE_URL ?? process.argv[2] ?? 'http://localhost:3000'
const WORKERS = 8

let errors = 0

function fail(message) {
  errors += 1
  console.log(`  ERROR ${message}`)
}

function localize(url) {
  const parsed = new URL(url)
  if (parsed.hostname === 'punkmedallo.com' || parsed.hostname === 'www.punkmedallo.com') {
    return new URL(`${parsed.pathname}${parsed.search}`, BASE).toString()
  }
  return url
}

async function getConfig() {
  try {
    const config = await fetch(new URL('/api/tienda-config', BASE)).then((response) => response.json())
    return {
      tiendaActiva: config?.tiendaActiva !== false,
      boleteriaActiva: config?.boleteriaActiva !== false,
    }
  } catch {
    return { tiendaActiva: true, boleteriaActiva: true }
  }
}

async function checkUrl(loc) {
  try {
    const response = await fetch(localize(loc), { redirect: 'manual' })

    if (response.status !== 200) {
      fail(`${loc} respondio ${response.status}`)
      return
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('text/html')) {
      fail(`${loc} no es HTML: ${contentType}`)
      return
    }

    const html = await response.text()
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? ''
    const robots = [...html.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(
      (match) => match[1],
    )

    if (canonical !== loc) fail(`${loc} canonical ${canonical || 'vacio'}`)
    if (robots.some((value) => value.includes('noindex'))) fail(`${loc} tiene noindex`)
  } catch (error) {
    fail(`${loc} fallo: ${error instanceof Error ? error.message : String(error)}`)
  }
}

console.log(`Revisando sitemap en ${BASE}`)

const response = await fetch(new URL('/sitemap.xml', BASE))
const xml = await response.text()

if (!response.ok) fail(`sitemap respondio ${response.status}`)
if (!xml.includes('<urlset')) fail('el sitemap no contiene <urlset>')

const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const lastModifiedValues = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(
  (match) => match[1],
)
const duplicates = locations.filter((loc, index) => locations.indexOf(loc) !== index)
const futureLimit = Date.now() + 86_400_000

if (locations.length === 0) fail('el sitemap no tiene URLs')
for (const loc of new Set(duplicates)) fail(`URL duplicada: ${loc}`)

for (const value of lastModifiedValues) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) fail(`lastmod invalido: ${value}`)
  else if (date.getTime() > futureLimit) fail(`lastmod en el futuro: ${value}`)
}

const { tiendaActiva, boleteriaActiva } = await getConfig()

if (!tiendaActiva) {
  for (const loc of locations.filter((url) => new URL(url).pathname.startsWith('/tienda'))) {
    fail(`tienda en mantenimiento pero sigue en sitemap: ${loc}`)
  }
}

if (!boleteriaActiva) {
  for (const loc of locations.filter((url) => new URL(url).pathname.startsWith('/boletas'))) {
    fail(`boleteria en mantenimiento pero sigue en sitemap: ${loc}`)
  }
}

console.log(`Tienda: ${tiendaActiva ? 'activa' : 'en mantenimiento'}`)
console.log(`Boleteria: ${boleteriaActiva ? 'activa' : 'en mantenimiento'}`)
console.log(`URLs: ${locations.length}`)
console.log(`lastmod: ${lastModifiedValues.length}`)
console.log(`duplicadas: ${new Set(duplicates).size}`)

let index = 0
async function worker() {
  while (index < locations.length) {
    const loc = locations[index++]
    await checkUrl(loc)
  }
}

await Promise.all(Array.from({ length: WORKERS }, worker))

console.log(`\n${errors === 0 ? 'Sin errores' : `${errors} errores`}`)
process.exit(errors === 0 ? 0 : 1)
