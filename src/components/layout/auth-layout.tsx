import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./logo";

export function AuthLayout({ eyebrow, title, intro, aside, children }: { eyebrow: string; title: string; intro: string; aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside aria-label="Présentation" className="relative hidden flex-col justify-between overflow-hidden bg-navy p-12 text-ivory lg:flex">
        <div aria-hidden className="absolute right-16 top-0 h-full w-px bg-gold/15" />
        <Logo tone="light" />
        <div className="relative max-w-md">
          <span className="gold-rule" />
          <div className="mt-6 text-ivory/75">{aside}</div>
        </div>
        <p className="text-xs text-ivory/70">Connexion chiffrée · Données hébergées de manière sécurisée</p>
      </aside>
      <div className="flex flex-col px-4 py-8 sm:px-10">
        <header className="flex items-center justify-between">
          <div className="lg:hidden"><Logo compact /></div>
          <Link href="/" className="ml-auto inline-flex items-center gap-2 text-sm text-muted hover:text-navy">
            <ArrowLeft className="size-4" aria-hidden /> Retour au site
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-muted">{intro}</p>
          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
