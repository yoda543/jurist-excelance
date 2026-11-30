import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { publicNav, site } from "@/lib/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-ivory/75">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed">{site.description}</p>
        </div>
        <div className="md:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Navigation</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {publicNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-gold">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Nous joindre</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>{site.address ?? `${site.city}, ${site.country}`}</span>
            </li>
            {site.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-gold">{site.phone}</a>
              </li>
            )}
            {site.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <a href={`mailto:${site.email}`} className="hover:text-gold">{site.email}</a>
              </li>
            )}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/espace-client/connexion" className="text-ivory hover:text-gold">Espace client →</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ivory/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}. Tous droits réservés.</p>
          <Link href="/administration/connexion" className="hover:text-ivory/80">Accès équipe</Link>
        </div>
      </div>
    </footer>
  );
}
