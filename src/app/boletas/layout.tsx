import type { Metadata } from "next";
import StorefrontMaintenance from "@/components/tienda/storefront-maintenance";
import { getTiendaConfig, LOGO_DEFAULT } from "@/features/tienda/services/tienda-config";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const cfg = await getTiendaConfig();

    if (!cfg.boleteriaActiva) {
      return { robots: { index: false, follow: false } };
    }
  } catch {}

  return {};
}

export default async function BoletasLayout({ children }: { children: React.ReactNode }) {
  let boleteriaActiva = true;
  let logoUrl = LOGO_DEFAULT;

  try {
    const cfg = await getTiendaConfig();
    boleteriaActiva = cfg.boleteriaActiva;
    logoUrl = cfg.logoUrl ?? LOGO_DEFAULT;
  } catch {}

  if (!boleteriaActiva) {
    return <StorefrontMaintenance variant="boletas" logoUrl={logoUrl} />;
  }

  return <>{children}</>;
}
