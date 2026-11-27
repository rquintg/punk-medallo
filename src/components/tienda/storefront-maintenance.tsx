import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Camera,
  Clock,
  Disc3,
  Download,
  Mail,
  MapPin,
  Package,
  Radio,
  ShoppingBag,
  Ticket,
  type LucideIcon,
} from "lucide-react";

type MaintenanceVariant = "tienda" | "boletas";

interface MaintenanceItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface MaintenanceLink {
  icon: LucideIcon;
  label: string;
  href: string;
}

interface MaintenanceCopy {
  eyebrow: string;
  titleA: string;
  titleB: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  asideTitle: string;
  asideItems: MaintenanceItem[];
  links: MaintenanceLink[];
}

const WHATSAPP_NUMBER = "573014453392";
const CONTACT_EMAIL = "info@punkmedallo.com";

const COPY: Record<MaintenanceVariant, MaintenanceCopy> = {
  tienda: {
    eyebrow: "Tienda oficial · Punk Medallo",
    titleA: "Tienda en",
    titleB: "mantenimiento",
    description:
      "Estamos ajustando el catálogo, los precios y los envíos. Volvemos pronto para que lleves el ruido contigo.",
    primaryLabel: "Escríbenos por WhatsApp",
    secondaryLabel: "Rastrear pedido",
    secondaryHref: "/tienda/rastrear",
    asideTitle: "Qué estamos preparando",
    asideItems: [
      {
        icon: ShoppingBag,
        title: "Camisetas y hoodies",
        description: "Merch oficial para el ruido diario.",
      },
      {
        icon: Disc3,
        title: "Discos y casetes",
        description: "Ediciones físicas y material de la banda.",
      },
      {
        icon: Package,
        title: "Accesorios",
        description: "Parches, stickers y ediciones limitadas.",
      },
    ],
    links: [
      { icon: Radio, label: "Radio 24/7", href: "/radio" },
      { icon: Download, label: "Descargas", href: "/descargas" },
      { icon: Camera, label: "Registro fotográfico", href: "/fotos" },
      { icon: Ticket, label: "Toques", href: "/eventos" },
    ],
  },
  boletas: {
    eyebrow: "Boletería · Punk Medallo",
    titleA: "Boletería en",
    titleB: "mantenimiento",
    description:
      "Estamos preparando la próxima fecha. Mientras tanto, revisa los toques o escríbenos para resolver tus dudas.",
    primaryLabel: "Escríbenos por WhatsApp",
    secondaryLabel: "Ver toques",
    secondaryHref: "/eventos",
    asideTitle: "Mientras preparamos la boletería",
    asideItems: [
      {
        icon: Ticket,
        title: "Próxima fecha",
        description: "Estamos coordinando la siguiente jornada.",
      },
      {
        icon: MapPin,
        title: "Sedes y ciudades",
        description: "Medellín y nuevas plazas.",
      },
      {
        icon: Clock,
        title: "Avisos",
        description: "Publicaremos todo en /eventos.",
      },
    ],
    links: [
      { icon: Radio, label: "Radio 24/7", href: "/radio" },
      { icon: CalendarDays, label: "Toques", href: "/eventos" },
      { icon: Download, label: "Descargas", href: "/descargas" },
      { icon: Mail, label: "Contacto", href: "/contacto" },
    ],
  },
};

interface Props {
  variant: MaintenanceVariant;
  logoUrl?: string | null;
}

export default function StorefrontMaintenance({ variant, logoUrl }: Props) {
  const copy = COPY[variant];
  const whatsappText =
    variant === "tienda"
      ? "Hola, quiero consultar por la tienda de Punk Medallo."
      : "Hola, quiero consultar por la boletería de Punk Medallo.";
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`;

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-background">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_14%,rgba(220,38,38,0.18),transparent_38%),radial-gradient(circle_at_88%_82%,rgba(220,38,38,0.08),transparent_40%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:44px_44px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          {logoUrl ? (
            <div className="relative h-14 w-44 overflow-hidden">
              <Image
                src={logoUrl}
                alt="Punk Medallo"
                fill
                unoptimized
                sizes="176px"
                className="object-contain object-left"
              />
            </div>
          ) : (
            <span className="text-xl font-black uppercase tracking-tight text-white">
              Punk <span className="text-primary">Medallo</span>
            </span>
          )}

          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
            Volvemos pronto
          </span>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-primary">
              {copy.eyebrow}
            </p>

            <h1 className="mt-5 text-5xl font-black uppercase leading-[0.88] tracking-tight text-white sm:text-6xl md:text-7xl">
              {copy.titleA}
              <br />
              <span className="text-primary">{copy.titleB}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-neutral-400 sm:text-lg">
              {copy.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-primary-hover"
              >
                {copy.primaryLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href={copy.secondaryHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-primary hover:text-primary"
              >
                {copy.secondaryLabel}
              </Link>
            </div>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
            >
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>

            <div className="mt-10 border-t border-white/10 pt-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">
                Mientras tanto
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
                {copy.links.map((link) => {
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-neutral-300 transition-colors hover:text-primary"
                    >
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      {link.label}
                      <ArrowUpRight
                        className="h-3 w-3 text-neutral-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                {variant === "tienda" ? (
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Ticket className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <h2 className="text-lg font-black uppercase tracking-tight text-white">
                {copy.asideTitle}
              </h2>
            </div>

            <ul className="mt-6 space-y-5">
              {copy.asideItems.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.title} className="flex gap-3 border-b border-white/10 pb-5 last:border-0 last:pb-0">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-white">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-neutral-400">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 border-t border-white/10 pt-5 text-[10px] leading-5 text-neutral-500">
              Si tienes un pedido en curso, puedes rastrearlo desde{" "}
              <Link href="/tienda/rastrear" className="text-neutral-300 underline underline-offset-4 hover:text-primary">
                /tienda/rastrear
              </Link>
              .
            </p>
          </aside>
        </div>

        <p className="mt-12 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-600">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Estado: mantenimiento · Punk Medallo
        </p>
      </div>
    </section>
  );
}
