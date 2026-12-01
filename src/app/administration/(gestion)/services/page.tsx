import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Info } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { bigItiDomains } from "@/content/big-iti";
import { services } from "@/content/services";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("leads").select("service_category, big_iti_subcategory, created_at").limit(5000);
  const since = new Date().getTime() - 30 * 86_400_000;
  const total = new Map<string, number>(), recent = new Map<string, number>(), sub = new Map<string, number>();
  for (const l of data ?? []) {
    const k = l.service_category ?? "autre";
    total.set(k, (total.get(k) ?? 0) + 1);
    if (new Date(l.created_at).getTime() >= since) recent.set(k, (recent.get(k) ?? 0) + 1);
    if (l.big_iti_subcategory) sub.set(l.big_iti_subcategory, (sub.get(l.big_iti_subcategory) ?? 0) + 1);
  }

  return (
    <>
      <PageHeader title="Services" description="Catalogue commercial publié sur le site et nombre de demandes reçues pour chaque offre." />
      <Card>
        <CardHeader><CardTitle>Les 8 offres (6 domaines + 2 formules)</CardTitle></CardHeader>
        {error ? <QueryError what="les statistiques des services" /> : (
          <DataTable
            label="Offres du catalogue"
            rows={services.map((s) => ({ id: s.slug, ...s }))}
            empty={null}
            columns={[
              { key: "n", header: "N°", cell: (r) => <span className="font-display text-navy">{r.number}</span> },
              { key: "t", header: "Offre", cell: (r) => <Link href={`/services/${r.slug}`} target="_blank" className="inline-flex items-center gap-1.5 font-medium text-navy hover:text-gold-700">{r.shortTitle} <ExternalLink className="size-3.5" aria-hidden /></Link> },
              { key: "k", header: "Type", cell: (r) => (r.kind === "formule" ? "Formule" : "Domaine") },
              { key: "e", header: "Entité", cell: (r) => <Badge tone={r.entity === "big_iti" ? "gold" : "navy"}>{r.entity === "big_iti" ? "BIG ITI" : "JURIS-EXCELLENCE"}</Badge> },
              { key: "r", header: "30 derniers jours", className: "text-right", cell: (r) => <span className="tabular-nums">{recent.get(r.category) ?? 0}</span> },
              { key: "a", header: "Total", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{total.get(r.category) ?? 0}</span> },
            ]}
          />
        )}
      </Card>
      <Card className="mt-8">
        <CardHeader><CardTitle>Demandes BIG ITI par domaine</CardTitle></CardHeader>
        <DataTable
          label="Domaines BIG ITI"
          rows={bigItiDomains.map((d) => ({ id: d.key, ...d }))}
          empty={null}
          columns={[
            { key: "l", header: "", cell: (r) => <span className="font-display text-gold-700">{r.letter}</span> },
            { key: "t", header: "Domaine", cell: (r) => <span className="font-medium text-navy">{r.title}</span> },
            { key: "i", header: "Prestations", cell: (r) => <span className="text-xs text-muted">{r.items.length}</span> },
            { key: "a", header: "Demandes", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{sub.get(r.key) ?? 0}</span> },
          ]}
        />
      </Card>
      <CardBody className="px-0">
        <p className="flex gap-2 text-xs leading-relaxed text-muted"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span className="min-w-0 [overflow-wrap:anywhere]">Les textes du catalogue (descriptions, prestations, étapes) sont définis dans le code du site (<code>src/content/services.ts</code> et <code>src/content/big-iti.ts</code>). Leur modification depuis cette interface n&apos;est pas encore disponible.</span></p>
      </CardBody>
    </>
  );
}
