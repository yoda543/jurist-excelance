import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getProfileNames } from "@/lib/data/lookups";
import { EXPENSE_CATEGORY, EXPENSE_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dépenses" };

export default async function ExpensesPage() {
  const supabase = await createClient();
  // RLS : comptabilité et administrateurs voient tout, les autres uniquement leurs notes de frais.
  const { data, error } = await supabase
    .from("expenses")
    .select("id, number, category, description, supplier, amount, expense_date, status, recorded_by, is_rebillable")
    .order("expense_date", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const authors = await getProfileNames(rows.map((r) => r.recorded_by));
  const totalPaid = rows.filter((r) => r.status === "payee").reduce((s, r) => s + Number(r.amount), 0);

  return (
    <>
      <PageHeader title="Dépenses" description={`Charges et notes de frais (montants en FCFA). Total payé sur la période affichée : ${formatCurrency(totalPaid)}.`} />
      <Card>
        {error ? <QueryError what="les dépenses" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={Wallet} title="Aucune dépense enregistrée" />}
            columns={[
              { key: "num", header: "Numéro", cell: (r) => <span className="font-mono text-xs text-navy">{r.number}</span> },
              { key: "date", header: "Date", cell: (r) => formatDate(r.expense_date) },
              { key: "cat", header: "Catégorie", cell: (r) => EXPENSE_CATEGORY[r.category] },
              { key: "desc", header: "Description", cell: (r) => <div><p className="text-navy">{r.description}</p>{r.supplier && <p className="text-xs text-muted">{r.supplier}</p>}</div> },
              { key: "by", header: "Saisie par", cell: (r) => (r.recorded_by && authors.get(r.recorded_by)) || "—" },
              { key: "amount", header: "Montant", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{formatCurrency(r.amount)}</span> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={EXPENSE_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Saisie des dépenses, dépôt des justificatifs et circuit d&apos;approbation : étape « Finances ».</NextStepNote>
    </>
  );
}
