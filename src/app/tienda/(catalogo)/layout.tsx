import type { Metadata } from "next";
import StorefrontMaintenance from "@/components/tienda/storefront-maintenance";
import { getTiendaConfig, LOGO_DEFAULT } from "@/features/tienda/services/tienda-config";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const cfg = await getTiendaConfig();

    if (!cfg.tiendaActiva) {
      return { robots: { index: false, follow: false } };
    }
  } catch {}

  return {};
}

export default async function CatalogoLayout({ children }: { children: React.ReactNode }) {
  let tiendaActiva = true;
  let logoUrl = LOGO_DEFAULT;

  try {
    const cfg = await getTiendaConfig();
    tiendaActiva = cfg.tiendaActiva;
    logoUrl = cfg.logoUrl ?? LOGO_DEFAULT;
  } catch {}

  if (!tiendaActiva) {
    return <StorefrontMaintenance variant="tienda" logoUrl={logoUrl} />;
  }

  return <>{children}</>;
}
