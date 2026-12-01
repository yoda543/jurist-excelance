import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Receipt } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { INVOICE_STATUS, QUOTATION_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis et factures" };

export default async function ClientInvoicesPage() {
  const supabase = await createClient();
  // La RLS exclut les brouillons : le client ne voit que les documents émis.
  const [invoices, quotations] = await Promise.all([
    supabase.from("invoices").select("id, number, issue_date, due_date, total, amount_paid, status").order("issue_date", { ascending: false }),
    supabase.from("quotations").select("id, number, issue_date, valid_until, total, status").order("issue_date", { ascending: false }),
  ]);
  const toPay = (invoices.data ?? []).filter((i) => ["emise", "partiellement_payee", "en_retard"].includes(i.status)).reduce((s, i) => s + (Number(i.total) - Number(i.amount_paid)), 0);
  const awaiting = (quotations.data ?? []).filter((q) => q.status === "envoye").length;

  return (
    <>
      <PageHeader title="Devis et factures" description="Consultez vos devis, vos factures et l'état de vos règlements (montants en FCFA)." />
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-navy/10 bg-white p-5"><p className="text-sm text-muted">Reste à payer</p><p className="mt-1 font-display text-3xl text-navy">{formatCurrency(toPay)}</p></div>
        <div className="rounded-lg border border-navy/10 bg-white p-5"><p className="text-sm text-muted">Devis en attente de votre réponse</p><p className="mt-1 font-display text-3xl text-navy">{awaiting}</p></div>
      </div>

      <Card className="mb-8">
        <CardHeader><CardTitle>Devis</CardTitle></CardHeader>
        {quotations.error ? <QueryError what="vos devis" /> : (
          <DataTable label="Devis" rows={quotations.data ?? []} empty={<EmptyState icon={Receipt} title="Aucun devis" description="Les devis que nous vous adressons apparaîtront ici." />}
            columns={[
              { key: "n", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "d", header: "Émis le", cell: (r) => formatDate(r.issue_date) },
              { key: "v", header: "Valable jusqu'au", cell: (r) => formatDate(r.valid_until) },
              { key: "t", header: "Montant TTC", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(r.total)}</span> },
              { key: "s", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={QUOTATION_STATUS} /> },
              { key: "g", header: "", className: "text-right", cell: (r) => <Link href={`/espace-client/devis/${r.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold-700">Voir <ChevronRight className="size-4" aria-hidden /></Link> },
            ]} />
        )}
      </Card>

      <Card>
        <CardHeader><CardTitle>Factures</CardTitle></CardHeader>
        {invoices.error ? <QueryError what="vos factures" /> : (
          <DataTable label="Factures" rows={invoices.data ?? []} empty={<EmptyState icon={Receipt} title="Aucune facture" description="Vos factures apparaîtront ici dès leur émission." />}
            columns={[
              { key: "n", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "d", header: "Émise le", cell: (r) => formatDate(r.issue_date) },
              { key: "e", header: "Échéance", cell: (r) => formatDate(r.due_date) },
              { key: "t", header: "Total TTC", className: "text-right", cell: (r) => <span className="tabular-nums">{formatCurrency(r.total)}</span> },
              { key: "r", header: "Reste à payer", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(Number(r.total) - Number(r.amount_paid))}</span> },
              { key: "s", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={INVOICE_STATUS} /> },
              { key: "g", header: "", className: "text-right", cell: (r) => <Link href={`/espace-client/factures/${r.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold-700">Voir <ChevronRight className="size-4" aria-hidden /></Link> },
            ]} />
        )}
      </Card>
    </>
  );
}
