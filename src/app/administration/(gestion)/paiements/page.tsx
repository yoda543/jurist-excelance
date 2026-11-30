import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { PAYMENT_METHOD } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Paiements" };

export default async function PaymentsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("id, invoice_id, amount, method, reference, paid_at, status")
    .order("paid_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const invoiceIds = [...new Set(rows.map((r) => r.invoice_id))];
  const { data: invoices } = invoiceIds.length
    ? await supabase.from("invoices").select("id, number").in("id", invoiceIds)
    : { data: [] as { id: string; number: string }[] };
  const numbers = new Map((invoices ?? []).map((i) => [i.id, i.number]));

  return (
    <>
      <PageHeader title="Paiements" description="Encaissements enregistrés sur les factures. Un paiement n'est jamais supprimé : il est annulé avec un motif." />
      <Card>
        {error ? <QueryError what="les paiements" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={CreditCard} title="Aucun paiement enregistré" />}
            columns={[
              { key: "date", header: "Date", cell: (r) => formatDate(r.paid_at) },
              { key: "inv", header: "Facture", cell: (r) => <span className="font-mono text-xs text-navy">{numbers.get(r.invoice_id) ?? "—"}</span> },
              { key: "method", header: "Moyen", cell: (r) => PAYMENT_METHOD[r.method] },
              { key: "ref", header: "Référence", cell: (r) => r.reference ?? "—" },
              { key: "status", header: "Statut", cell: (r) => r.status === "valide" ? <Badge tone="success">Validé</Badge> : <Badge tone="danger">Annulé</Badge> },
              { key: "amount", header: "Montant", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(r.amount)}</span> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Saisie des paiements (espèces, virement, chèque, Mobile Money) : étape « Facturation ». Aucun paiement en ligne n&apos;est activé.</NextStepNote>
    </>
  );
}
