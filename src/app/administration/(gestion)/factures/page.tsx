import type { Metadata } from "next";
import { Receipt } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getClientNames } from "@/lib/data/lookups";
import { INVOICE_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Factures" };

export default async function InvoicesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("id, number, client_id, status, issue_date, due_date, total, amount_paid")
    .order("issue_date", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const clients = await getClientNames(rows.map((r) => r.client_id));

  return (
    <>
      <PageHeader title="Factures" description="Factures émises et suivi des encaissements (montants en FCFA)." />
      <Card>
        {error ? <QueryError what="les factures" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={Receipt} title="Aucune facture" />}
            columns={[
              { key: "num", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "client", header: "Client", cell: (r) => clients.get(r.client_id) ?? "—" },
              { key: "date", header: "Émise le", cell: (r) => formatDate(r.issue_date) },
              { key: "due", header: "Échéance", cell: (r) => formatDate(r.due_date) },
              { key: "total", header: "Total TTC", className: "text-right", cell: (r) => <span className="tabular-nums">{formatCurrency(r.total)}</span> },
              { key: "rest", header: "Reste dû", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(Number(r.total) - Number(r.amount_paid))}</span> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={INVOICE_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Le montant payé et le statut sont recalculés automatiquement en base à chaque paiement. Création et export PDF : étape « Facturation ».</NextStepNote>
    </>
  );
}
