"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, UserRound, X } from "lucide-react";
import { publicNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";

export function SiteHeader() {
  const pathname = usePathname();
  // Le menu se ferme automatiquement au changement de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((prev: boolean) => boolean)) =>
    setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/85">
      <div className="container-page flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {publicNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "relative py-2 text-sm font-medium transition-colors",
                    isActive(item.href) ? "text-navy after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-gold" : "text-anthracite/80 hover:text-navy",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink href="/espace-client/connexion" variant="ghost" size="sm">
            <UserRound className="size-4" aria-hidden /> Espace client
          </ButtonLink>
          <ButtonLink href="/contact" size="sm">Prendre rendez-vous</ButtonLink>
        </div>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-md text-navy hover:bg-navy/5 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Navigation mobile" className="border-t border-navy/10 bg-ivory lg:hidden">
          <ul className="container-page flex flex-col py-4">
            {publicNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn("block border-b border-navy/5 py-3 text-base", isActive(item.href) ? "font-semibold text-navy" : "text-anthracite")}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 grid gap-3 sm:grid-cols-2">
              <ButtonLink href="/espace-client/connexion" variant="outline">Espace client</ButtonLink>
              <ButtonLink href="/contact">Prendre rendez-vous</ButtonLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
