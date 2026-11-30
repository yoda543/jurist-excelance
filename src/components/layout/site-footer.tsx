import Link from "next/link";
import { publicNav, site } from "@/lib/site";
import { services } from "@/content/services";
import { ContactChannels } from "@/components/public/contact-channels";
import { COMPLIANCE_TEXT } from "@/content/company";
import Image from "next/image";
import { Logo } from "./logo";
import { BIG_ITI_URL } from "@/content/big-iti";

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 text-ivory/70">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed">{site.description}</p>
          <div className="mt-8 flex items-center gap-4 rounded-lg border border-ivory/10 p-4">
            <Image src="/images/brand/logo-lbf.png" alt="Logo LBF" width={56} height={57} className="size-14 rounded object-cover" />
            <p className="text-xs leading-relaxed">
              Une entité du groupe <span className="font-semibold text-ivory">LBF DISTRIBUTION</span>, aux côtés de{" "}
              <a href={BIG_ITI_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold hover:text-gold-300">BIG ITI</a>, entité technologique du groupe.
            </p>
          </div>
        </div>
        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Navigation</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {publicNav.map((item) => (
              <li key={item.href}><Link href={item.href} className="transition-colors hover:text-gold">{item.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Nos offres</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="transition-colors hover:text-gold">{s.shortTitle}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Nous joindre</p>
          <ContactChannels tone="dark" withAppointment className="mt-5 text-sm" />
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-page py-6">
          <p className="max-w-4xl text-xs leading-relaxed text-ivory/45">{COMPLIANCE_TEXT}</p>
          <div className="mt-5 flex flex-col gap-2 text-xs text-ivory/45 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} {site.legalName} · {site.city}, {site.country}</p>
            <div className="flex gap-5">
              <Link href="/espace-client/connexion" className="hover:text-ivory/80">Espace client</Link>
              <Link href="/administration/connexion" className="hover:text-ivory/80">Accès équipe</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
