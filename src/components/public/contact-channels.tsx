import { CalendarDays, Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { site, telHref, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "./whatsapp-icon";

type Channel = { key: string; label: string; value: string; href?: string; external?: boolean; icon: React.ComponentType<{ className?: string }> };

/** Coordonnées réellement renseignées (les autres ne sont pas affichées). */
export function getChannels(): Channel[] {
  const wa = whatsappUrl();
  return [
    site.phone && { key: "phone", label: "Téléphone", value: site.phone, href: telHref(site.phone), icon: Phone },
    wa && { key: "wa", label: "WhatsApp", value: "Écrire sur WhatsApp", href: wa, external: true, icon: WhatsAppIcon },
    site.email && { key: "email", label: "E-mail", value: site.email, href: `mailto:${site.email}`, icon: Mail },
    { key: "address", label: "Localisation", value: site.address ?? `${site.city}, ${site.country}`, icon: MapPin },
    site.openingHours && { key: "hours", label: "Horaires", value: site.openingHours, icon: Clock },
  ].filter(Boolean) as Channel[];
}

export function ContactChannels({ tone = "light", withAppointment = false, className }: { tone?: "light" | "dark"; withAppointment?: boolean; className?: string }) {
  const channels = getChannels();
  const dark = tone === "dark";
  return (
    <ul className={cn("grid gap-5", className)}>
      {channels.map((c) => {
        const inner = (
          <>
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-md", dark ? "border border-gold/30 text-gold" : "bg-navy text-gold")}>
              <c.icon className="size-[18px]" />
            </span>
            <span>
              <span className={cn("block text-xs font-semibold uppercase tracking-wider", dark ? "text-ivory/70" : "text-muted")}>{c.label}</span>
              <span className={cn("mt-0.5 block", dark ? "text-ivory" : "text-navy")}>{c.value}</span>
            </span>
          </>
        );
        return (
          <li key={c.key}>
            {c.href ? (
              <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex items-center gap-4 [&_span:last-child>span:last-child]:transition-colors hover:[&_span:last-child>span:last-child]:text-gold-700">
                {inner}
              </a>
            ) : (
              <div className="flex items-center gap-4">{inner}</div>
            )}
          </li>
        );
      })}
      {withAppointment && (
        <li>
          <Link href="/contact?type=rendez-vous#formulaire" className="flex items-center gap-4">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-md", dark ? "border border-gold/30 text-gold" : "bg-navy text-gold")}>
              <CalendarDays className="size-[18px]" />
            </span>
            <span>
              <span className={cn("block text-xs font-semibold uppercase tracking-wider", dark ? "text-ivory/70" : "text-muted")}>Rendez-vous</span>
              <span className={cn("mt-0.5 block underline-offset-4 hover:underline", dark ? "text-ivory" : "text-navy")}>Demander un rendez-vous</span>
            </span>
          </Link>
        </li>
      )}
    </ul>
  );
}
