import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { normalizeImage } from '@/lib/og-image'

export const OG_SIZE = {
  width: 1200,
  height: 630,
} as const

export const OG_CONTENT_TYPE = 'image/jpeg'

export type OgImageVariant = 'cover' | 'poster' | 'photo' | 'product' | 'brand'

export interface OgImageConfig {
  eyebrow: string
  title: string
  subtitle?: string
  image?: string | null
  variant?: OgImageVariant
  cache?: string
}

interface OgFonts {
  anton: Buffer
  barlow: Buffer
  logo: string
}

let fontsPromise: Promise<OgFonts> | null = null

function loadFonts(): Promise<OgFonts> {
  if (fontsPromise) return fontsPromise

  fontsPromise = Promise.all([
    readFile(join(process.cwd(), 'public/fonts/Anton-Regular.ttf')),
    readFile(join(process.cwd(), 'public/fonts/Barlow-SemiBold.ttf')),
    readFile(join(process.cwd(), 'public/images/Logo-Punk-Medallo-2024 Blanco.png')),
  ]).then(([anton, barlow, logo]) => ({
    anton,
    barlow,
    logo: `data:image/png;base64,${logo.toString('base64')}`,
  }))

  return fontsPromise
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1).trim()}…` : value
}

function titleSize(title: string): number {
  if (title.length > 48) return 46
  if (title.length > 36) return 56
  return 68
}

function panelFor(variant: OgImageVariant): {
  width: number
  height: number
  top: number
  right: number
  fit: 'cover' | 'contain'
  background: string
  padding: number
} {
  if (variant === 'poster') {
    return {
      width: 312,
      height: 432,
      top: 82,
      right: 72,
      fit: 'contain',
      background: '#080808',
      padding: 0,
    }
  }

  if (variant === 'cover') {
    return {
      width: 356,
      height: 356,
      top: 137,
      right: 82,
      fit: 'cover',
      background: '#080808',
      padding: 0,
    }
  }

  if (variant === 'product') {
    return {
      width: 376,
      height: 376,
      top: 127,
      right: 72,
      fit: 'contain',
      background: '#f5f5f5',
      padding: 18,
    }
  }

  return {
    width: 430,
    height: 322,
    top: 154,
    right: 64,
    fit: 'cover',
    background: '#080808',
    padding: 0,
  }
}

export async function renderOgImage({
  eyebrow,
  title,
  subtitle,
  image,
  variant = 'brand',
  cache = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
}: OgImageConfig): Promise<Response> {
  const panel = panelFor(variant)
  const [fonts, preparedImage] = await Promise.all([
    loadFonts(),
    image
      ? normalizeImage(image, {
          width: panel.width,
          height: panel.height,
          fit: panel.fit,
          quality: 82,
          background: panel.background,
        })
      : Promise.resolve(null),
  ])

  const hasImage = Boolean(preparedImage)
  const cleanTitle = truncate(title, 54)
  const cleanSubtitle = subtitle ? truncate(subtitle, 72) : null

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          background: '#080808',
          fontFamily: 'Barlow',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundImage:
              'linear-gradient(115deg, rgba(220,38,38,0.24) 0%, rgba(8,8,8,0) 40%, rgba(8,8,8,0) 100%)',
          }}
        />

        {!hasImage ? (
          <div
            style={{
              position: 'absolute',
              right: 26,
              bottom: 150,
              display: 'flex',
              color: 'rgba(255,255,255,0.06)',
              fontFamily: 'Anton',
              fontSize: 190,
              lineHeight: 0.8,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
            }}
          >
            Punk Medallo
          </div>
        ) : null}

        <div
          style={{
            position: 'absolute',
            top: 64,
            bottom: 64,
            left: 64,
            width: 6,
            background: '#dc2626',
          }}
        />

        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px 64px 48px 98px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: hasImage ? 640 : 980 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requiere img */}
              <img src={fonts.logo} alt="" width={92} style={{ objectFit: 'contain' }} />
              <div
                style={{
                  display: 'flex',
                  color: '#dc2626',
                  fontSize: 19,
                  fontWeight: 600,
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                }}
              >
                {eyebrow}
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 20,
                color: '#f5f5f5',
                fontFamily: 'Anton',
                fontSize: titleSize(cleanTitle),
                lineHeight: 0.94,
                letterSpacing: '-0.01em',
                textTransform: 'uppercase',
                maxWidth: hasImage ? 640 : 1000,
              }}
            >
              {cleanTitle}
            </div>
            {cleanSubtitle ? (
              <div
                style={{
                  display: 'flex',
                  marginTop: 20,
                  color: '#a1a1aa',
                  fontSize: 25,
                  lineHeight: 1.25,
                  maxWidth: hasImage ? 560 : 900,
                }}
              >
                {cleanSubtitle}
              </div>
            ) : null}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 38, height: 2, background: '#dc2626' }} />
            <div
              style={{
                display: 'flex',
                color: 'rgba(255,255,255,0.45)',
                fontSize: 16,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
              }}
            >
              punkmedallo.com
            </div>
          </div>
        </div>

        {preparedImage ? (
          <div
            style={{
              position: 'absolute',
              top: panel.top,
              right: panel.right,
              width: panel.width,
              height: panel.height,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: panel.background,
              border: '1px solid rgba(255,255,255,0.12)',
              padding: panel.padding,
              overflow: 'hidden',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requiere img */}
            <img
              src={preparedImage}
              alt=""
              width={panel.width - panel.padding * 2}
              height={panel.height - panel.padding * 2}
              style={{ width: '100%', height: '100%', objectFit: panel.fit }}
            />
          </div>
        ) : null}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Anton', data: fonts.anton, weight: 400, style: 'normal' },
        { name: 'Barlow', data: fonts.barlow, weight: 600, style: 'normal' },
      ],
    },
  )

  const png = Buffer.from(await imageResponse.arrayBuffer())
  const jpeg = await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer()

  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': OG_CONTENT_TYPE,
      'Cache-Control': cache,
    },
  })
}
