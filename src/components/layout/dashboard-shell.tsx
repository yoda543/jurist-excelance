"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/database";
import { Logo } from "./logo";
import { adminNav, clientNav } from "./nav-config";

type Props = {
  zone: "client" | "admin";
  role: AppRole;
  userName: string;
  roleLabel: string;
  topbar?: ReactNode;
  children: ReactNode;
};

export function DashboardShell({ zone, role, userName, roleLabel, topbar, children }: Props) {
  const pathname = usePathname();
  // Le menu se ferme automatiquement au changement de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((prev: boolean) => boolean)) =>
    setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);

  const sections = (zone === "admin" ? adminNav : clientNav)
    .map((s) => ({ ...s, items: s.items.filter((i) => !i.roles || i.roles.includes(role)) }))
    .filter((s) => s.items.length > 0);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center border-b border-ivory/10 px-6">
        <Logo tone="light" href={zone === "admin" ? "/administration/dashboard" : "/espace-client/dashboard"} />
      </div>
      <nav aria-label={zone === "admin" ? "Navigation administration" : "Navigation espace client"} className="flex-1 overflow-y-auto px-3 py-6">
        {sections.map((section, i) => (
          <div key={section.title ?? i} className="mb-6">
            {section.title && <p className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ivory/40">{section.title}</p>}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                        active ? "bg-ivory/[0.08] font-medium text-ivory shadow-[inset_2px_0_0_var(--color-gold)]" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory",
                      )}
                    >
                      <item.icon className={cn("size-[18px]", active ? "text-gold" : "text-ivory/45")} aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-ivory/10 p-4">
        <div className="mb-3 px-2">
          <p className="truncate text-sm font-medium text-ivory">{userName}</p>
          <p className="text-xs text-gold">{roleLabel}</p>
        </div>
        <form action={signOutAction}>
          <input type="hidden" name="scope" value={zone} />
          <button type="submit" className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ivory/65 transition-colors hover:bg-ivory/5 hover:text-ivory">
            <LogOut className="size-[18px]" aria-hidden /> Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 bg-navy lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-navy-950/60" aria-label="Fermer le menu" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85vw] bg-navy">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-navy/10 bg-ivory/95 px-4 backdrop-blur sm:px-6 lg:px-10">
          <button type="button" className="grid size-10 place-items-center rounded-md text-navy hover:bg-navy/5 lg:hidden" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <p className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 lg:block">
            {zone === "admin" ? "Administration" : "Espace client"}
          </p>
          <div className="flex items-center gap-2">{topbar}</div>
        </header>
        <main className="px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
