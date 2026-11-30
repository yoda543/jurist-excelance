import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentLines } from "@/components/client/document-lines";
import { PrintButton } from "@/components/client/print-button";
import { QuotationResponse } from "@/components/client/quotation-response";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { QUOTATION_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

export default async function ClientQuotationPage(props: PageProps<"/espace-client/devis/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: q } = await supabase
    .from("quotations")
    .select("id, number, status, issue_date, valid_until, subtotal, tax_rate, tax_amount, total, notes")
    .eq("id", id)
    .maybeSingle();
  if (!q) notFound();
  const { data: items } = await supabase.from("quotation_items").select("id, description, quantity, unit_price, amount").eq("quotation_id", id).order("position");
  const expired = q.valid_until ? q.valid_until < new Date().toISOString().slice(0, 10) : false;

  return (
    <>
      <Link href="/espace-client/factures" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy print:hidden">
        <ArrowLeft className="size-4" aria-hidden /> Devis et factures
      </Link>
      <PageHeader title={`Devis ${q.number}`} description={`Émis le ${formatDate(q.issue_date)} · Valable jusqu'au ${formatDate(q.valid_until)}`}
        actions={<><StatusBadge value={q.status} map={QUOTATION_STATUS} /><PrintButton /></>} />
      <Card>
        <CardHeader><CardTitle>Détail</CardTitle></CardHeader>
        <DocumentLines items={items ?? []} subtotal={Number(q.subtotal)} taxRate={Number(q.tax_rate)} taxAmount={Number(q.tax_amount)} total={Number(q.total)} />
        {q.notes && <p className="border-t border-navy/8 px-6 py-4 text-sm text-muted">{q.notes}</p>}
      </Card>
      {q.status === "envoye" && (
        <Card className="mt-8 print:hidden">
          <CardHeader><CardTitle>Votre réponse</CardTitle></CardHeader>
          <CardBody>
            {expired ? <p className="text-sm text-warning">Ce devis a dépassé sa date de validité. Contactez-nous pour le renouveler.</p> : <QuotationResponse quotationId={q.id} />}
          </CardBody>
        </Card>
      )}
    </>
  );
}
