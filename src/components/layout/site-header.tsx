"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { publicNav, type NavItem } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";

/** Un élément est actif si la page courante est lui-même ou l'un de ses sous-liens. */
function isActive(pathname: string, item: NavItem) {
  const hrefs = [item.href, ...(item.children?.map((c) => c.href) ?? [])];
  return hrefs.some((h) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`)));
}

export function SiteHeader() {
  const pathname = usePathname();
  // Le menu se ferme automatiquement au changement de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [scrolled, setScrolled] = useState(false);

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
          <ul className="flex items-center gap-7">
            {publicNav.filter((i) => i.desktop !== false).map((item) => {
              const active = isActive(pathname, item);
              const link = cn(
                "relative inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform",
                active ? "text-navy after:scale-x-100" : "text-anthracite/80 after:scale-x-0 hover:text-navy hover:after:scale-x-100",
              );
              return (
                <li key={item.href} className="group relative">
                  <Link href={item.href} aria-current={active && !item.children ? "page" : undefined} className={link}>
                    {item.label}
                    {item.children && <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden />}
                  </Link>
                  {item.children && (
                    <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <ul className="overflow-hidden rounded-lg border border-navy/10 bg-white py-2 shadow-xl">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className={cn("block px-4 py-2.5 text-sm transition-colors hover:bg-ivory", pathname === c.href ? "font-semibold text-navy" : "text-anthracite")}>
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <ButtonLink href="/espace-client/connexion" variant="ghost" size="sm" aria-label="Espace client" title="Espace client">
            <UserRound className="size-4" aria-hidden /> <span className="hidden 2xl:inline">Espace client</span>
          </ButtonLink>
          <ButtonLink href="/demande-de-devis" size="sm">Demander un devis</ButtonLink>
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
            {publicNav.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined}
                    className={cn("flex items-center justify-between border-b border-navy/5 py-3.5 text-base", active ? "font-semibold text-navy" : "text-anthracite")}>
                    {item.label}
                    {active && <span className="size-1.5 rounded-full bg-gold" aria-hidden />}
                  </Link>
                  {item.children && (
                    <ul className="border-b border-navy/5 pb-2 pl-4">
                      {item.children.filter((c) => c.href !== item.href).map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className={cn("block py-2.5 text-[0.95rem]", pathname === c.href ? "font-semibold text-navy" : "text-muted")}>{c.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
            <li className="mt-6 grid gap-3 sm:grid-cols-2">
              <ButtonLink href="/demande-de-devis" size="lg">Demander un devis</ButtonLink>
              <ButtonLink href="/espace-client/connexion" variant="outline" size="lg">Espace client</ButtonLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
