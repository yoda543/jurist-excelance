"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, UserRound, X } from "lucide-react";
import { publicNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";

/** Élément de navigation actif : correspondance la plus précise. */
function activeHref(pathname: string) {
  return publicNav
    .map((i) => i.href)
    .filter((h) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`)))
    .sort((a, b) => b.length - a.length)[0];
}

export function SiteHeader() {
  const pathname = usePathname();
  // Le menu se ferme automatiquement au changement de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [scrolled, setScrolled] = useState(false);
  const current = activeHref(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={cn("sticky top-0 z-40 border-b bg-ivory/95 backdrop-blur transition-shadow supports-[backdrop-filter]:bg-ivory/85", scrolled ? "border-navy/10 shadow-[0_1px_12px_rgb(16_30_53/0.06)]" : "border-transparent")}>
      <div className="container-page flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden xl:block">
          <ul className="flex items-center gap-6 2xl:gap-8">
            {publicNav.filter((i) => i.desktop !== false).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current === item.href ? "page" : undefined}
                  className={cn(
                    "relative whitespace-nowrap py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform",
                    current === item.href ? "text-navy after:scale-x-100" : "text-anthracite/80 after:scale-x-0 hover:text-navy hover:after:scale-x-100",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <ButtonLink href="/espace-client/connexion" variant="ghost" size="sm" aria-label="Espace client" title="Espace client">
            <UserRound className="size-4" aria-hidden /> <span className="hidden 2xl:inline">Espace client</span>
          </ButtonLink>
          <ButtonLink href="/contact?type=accompagnement" size="sm">Demander un accompagnement</ButtonLink>
        </div>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-md text-navy hover:bg-navy/5 xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Navigation mobile" className="h-[calc(100dvh-5rem)] overflow-y-auto border-t border-navy/10 bg-ivory xl:hidden">
          <ul className="container-page flex flex-col py-4">
            {publicNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current === item.href ? "page" : undefined}
                  className={cn("flex items-center justify-between border-b border-navy/5 py-3.5 text-base", current === item.href ? "font-semibold text-navy" : "text-anthracite")}
                >
                  {item.label}
                  {current === item.href && <span className="size-1.5 rounded-full bg-gold" aria-hidden />}
                </Link>
              </li>
            ))}
            <li className="mt-6 grid gap-3 sm:grid-cols-2">
              <ButtonLink href="/contact?type=accompagnement" size="lg">Demander un accompagnement</ButtonLink>
              <ButtonLink href="/espace-client/connexion" variant="outline" size="lg">Espace client</ButtonLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
