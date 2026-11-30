import type { Metadata } from "next";
import { FileSignature } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getClientNames } from "@/lib/data/lookups";
import { QUOTATION_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

export default async function QuotesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotations")
    .select("id, number, client_id, status, issue_date, valid_until, total")
    .order("issue_date", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const clients = await getClientNames(rows.map((r) => r.client_id));

  return (
    <>
      <PageHeader title="Devis" description="Propositions d'honoraires adressées aux clients (montants en FCFA)." />
      <Card>
        {error ? <QueryError what="les devis" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={FileSignature} title="Aucun devis" />}
            columns={[
              { key: "num", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "client", header: "Client", cell: (r) => clients.get(r.client_id) ?? "—" },
              { key: "date", header: "Émis le", cell: (r) => formatDate(r.issue_date) },
              { key: "valid", header: "Valable jusqu'au", cell: (r) => formatDate(r.valid_until) },
              { key: "total", header: "Montant TTC", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(r.total)}</span> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={QUOTATION_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Création de devis avec lignes détaillées, export PDF et conversion en facture : prévus à l&apos;étape « Facturation ».</NextStepNote>
    </>
  );
}
