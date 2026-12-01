import type { Metadata } from "next";
import { FileSignature } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { FilterBar, pick } from "@/components/admin/filter-bar";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getClientNames } from "@/lib/data/lookups";
import { QUOTATION_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

const STATUSES = ["brouillon", "envoye", "accepte", "refuse", "expire"] as const;

export default async function QuotesPage(props: PageProps<"/administration/devis">) {
  const sp = await props.searchParams;
  const status = pick(sp.status, STATUSES);
  const supabase = await createClient();

  // Totaux sur l'ensemble des devis visibles, indépendamment du filtre
  const [all, list] = await Promise.all([
    supabase.from("quotations").select("status, total").limit(5000),
    (() => {
      let q = supabase.from("quotations").select("id, number, client_id, status, issue_date, valid_until, total").order("issue_date", { ascending: false }).limit(200);
      if (status) q = q.eq("status", status);
      return q;
    })(),
  ]);
  const rows = list.data ?? [];
  const clients = await getClientNames(rows.map((r) => r.client_id));
  const by = (st: string) => (all.data ?? []).filter((q) => q.status === st);
  const sum = (st: string) => by(st).reduce((s, q) => s + Number(q.total), 0);
  const today = new Date().toISOString().slice(0, 10);

  const kpis = [
    { l: "En attente de réponse", n: by("envoye").length, a: sum("envoye") },
    { l: "Acceptés", n: by("accepte").length, a: sum("accepte") },
    { l: "Refusés", n: by("refuse").length, a: sum("refuse") },
    { l: "Brouillons", n: by("brouillon").length, a: sum("brouillon") },
  ];

  return (
    <>
      <PageHeader title="Devis" description="Suivi des propositions d'honoraires adressées aux clients (montants en FCFA)." />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="rounded-lg border border-navy/10 bg-white p-5">
            <p className="text-sm text-muted">{k.l}</p>
            <p className="mt-1 font-display text-3xl text-navy">{k.n}</p>
            <p className="mt-0.5 text-xs text-muted">{formatCurrency(k.a)}</p>
          </div>
        ))}
      </div>
      <FilterBar action="/administration/devis" values={{ status }} fields={[{ name: "status", label: "Statut", options: STATUSES.map((value) => ({ value, label: QUOTATION_STATUS[value]!.label })) }]} />
      <Card>
        {list.error ? <QueryError what="les devis" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={FileSignature} title="Aucun devis" description={status ? "Aucun devis ne correspond à ce statut." : undefined} />}
            columns={[
              { key: "num", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "client", header: "Client", cell: (r) => clients.get(r.client_id) ?? "—" },
              { key: "date", header: "Émis le", cell: (r) => formatDate(r.issue_date) },
              { key: "valid", header: "Valable jusqu'au", cell: (r) => <span className={r.status === "envoye" && r.valid_until && r.valid_until < today ? "font-medium text-danger" : undefined}>{formatDate(r.valid_until)}{r.status === "envoye" && r.valid_until && r.valid_until < today ? " (dépassée)" : ""}</span> },
              { key: "total", header: "Montant TTC", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(r.total)}</span> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={QUOTATION_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Création de devis avec lignes détaillées, envoi au client et export PDF : prévus à l&apos;étape « Facturation ». Le client accepte ou refuse depuis son espace.</NextStepNote>
    </>
  );
}
