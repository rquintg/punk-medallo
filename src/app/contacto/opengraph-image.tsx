import { OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og'
import { ogSections, renderSectionOgImage } from '@/lib/og-sections'

export const alt = ogSections.contacto.alt
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderSectionOgImage('contacto')
}
