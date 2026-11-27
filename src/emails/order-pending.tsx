import {
  Html,
  Head,
  Font,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Hr,
  Img,
  Preview,
} from '@react-email/components'

interface OrderPendingProps {
  orderNumber: string
  customerName: string
  total: number
  orderUrl: string
  trackingUrl: string
  logoUrl: string
}

function formatPrice(amount: number): string {
  return `$${amount.toLocaleString('es-CO')}`
}

export default function OrderPending({
  orderNumber,
  customerName,
  total,
  orderUrl,
  trackingUrl,
  logoUrl,
}: OrderPendingProps) {
  return (
    <Html lang="es">
      <Head>
        <Font
          fontFamily="Krub"
          fallbackFontFamily="Arial"
          webFont={{
            url: 'https://fonts.gstatic.com/s/krub/v9/sZlLdRyC6CRYbkEaDQ.woff2',
            format: 'woff2',
          }}
        />
      </Head>
      <Preview>Estamos confirmando el pago de tu pedido {orderNumber}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={logoSection}>
            <Img
              src={logoUrl}
              alt="Punk Medallo"
              width={100}
              height={100}
              style={logo}
            />
          </Section>

          <Section style={card}>
            <Heading style={title}>Estamos confirmando tu pago</Heading>
            <Text style={subtitle}>
              {customerName}, recibimos tu pedido{' '}
              <strong style={{ color: '#ff4444' }}>{orderNumber}</strong>.
              Wompi esta procesando el pago y te avisaremos por correo en cuanto
              quede confirmado.
            </Text>

            <Hr style={divider} />

            <Section style={totalRow}>
              <Text style={totalLabel}>Total del pedido</Text>
              <Text style={totalValue}>{formatPrice(total)}</Text>
            </Section>

            <Hr style={divider} />

            <Section style={ctaSection}>
              <Text style={ctaText}>
                Puedes ver el estado de tu pedido en cualquier momento.
              </Text>
              <a href={orderUrl} style={button}>
                Ver mi pedido
              </a>
              <Text style={trackingHint}>
                Tambien puedes rastrearlo sin cuenta en{' '}
                <a href={trackingUrl} style={linkStyle}>
                  /tienda/rastrear
                </a>
              </Text>
            </Section>
          </Section>

          <Section style={footerSection}>
            <Text style={footerText}>Punk Medallo Tienda — Radio 24/7</Text>
            <Text style={footerLink}>
              <a href="https://punkmedallo.com" style={linkStyle}>
                punkmedallo.com
              </a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const body: React.CSSProperties = {
  margin: 0,
  padding: 0,
  backgroundColor: '#181818',
  fontFamily: 'Krub, Arial, Helvetica, sans-serif',
}

const container: React.CSSProperties = {
  maxWidth: 560,
  margin: '0 auto',
  padding: '40px 16px',
}

const logoSection: React.CSSProperties = {
  margin: '0 auto',
  paddingBottom: 32,
}

const logo: React.CSSProperties = {
  display: 'block',
  margin: '0 auto',
  borderRadius: '50%',
  border: '2px solid #a40202',
  objectFit: 'contain',
}

const card: React.CSSProperties = {
  backgroundColor: '#222',
  border: '1px solid rgba(164,2,2,0.3)',
  borderRadius: 12,
  padding: '40px 32px',
}

const title: React.CSSProperties = {
  margin: '0 0 8px 0',
  fontSize: 24,
  color: '#ffffff',
  fontWeight: 700,
  textAlign: 'center',
}

const subtitle: React.CSSProperties = {
  margin: '0 0 24px 0',
  fontSize: 15,
  color: 'rgba(255,255,255,0.6)',
  textAlign: 'center',
  lineHeight: 1.5,
}

const divider: React.CSSProperties = {
  border: 'none',
  height: 1,
  background: 'linear-gradient(to right, transparent, rgba(164,2,2,0.4), transparent)',
  margin: '24px 0',
}

const totalRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}

const totalLabel: React.CSSProperties = {
  margin: 0,
  fontSize: 14,
  color: 'rgba(255,255,255,0.6)',
}

const totalValue: React.CSSProperties = {
  margin: 0,
  fontSize: 22,
  color: '#ffffff',
  fontWeight: 700,
}

const ctaSection: React.CSSProperties = {
  textAlign: 'center',
  margin: '0 0 24px 0',
}

const ctaText: React.CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: 14,
  color: 'rgba(255,255,255,0.7)',
  lineHeight: 1.5,
}

const button: React.CSSProperties = {
  display: 'inline-block',
  backgroundColor: '#dc2626',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 700,
  textDecoration: 'none',
}

const trackingHint: React.CSSProperties = {
  margin: '12px 0 0 0',
  fontSize: 12,
  color: 'rgba(255,255,255,0.4)',
}

const footerSection: React.CSSProperties = {
  textAlign: 'center',
  paddingTop: 24,
}

const footerText: React.CSSProperties = {
  margin: '0 0 4px 0',
  fontSize: 12,
  color: 'rgba(255,255,255,0.25)',
}

const footerLink: React.CSSProperties = {
  margin: 0,
  fontSize: 12,
  color: 'rgba(255,255,255,0.2)',
}

const linkStyle: React.CSSProperties = {
  color: '#ff4444',
  textDecoration: 'none',
}
