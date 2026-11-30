import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentLines } from "@/components/client/document-lines";
import { PrintButton } from "@/components/client/print-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { INVOICE_STATUS, PAYMENT_METHOD } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Facture" };

export default async function ClientInvoicePage(props: PageProps<"/espace-client/factures/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: inv } = await supabase
    .from("invoices")
    .select("id, number, status, issue_date, due_date, subtotal, tax_rate, tax_amount, total, amount_paid, notes, quotation_id")
    .eq("id", id)
    .maybeSingle();
  if (!inv) notFound();

  const [items, payments] = await Promise.all([
    supabase.from("invoice_items").select("id, description, quantity, unit_price, amount").eq("invoice_id", id).order("position"),
    supabase.from("payments").select("id, amount, method, reference, paid_at, status").eq("invoice_id", id).order("paid_at", { ascending: false }),
  ]);
  const remaining = Number(inv.total) - Number(inv.amount_paid);

  return (
    <>
      <Link href="/espace-client/factures" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy print:hidden">
        <ArrowLeft className="size-4" aria-hidden /> Devis et factures
      </Link>
      <PageHeader title={`Facture ${inv.number}`} description={`Émise le ${formatDate(inv.issue_date)} · Échéance ${formatDate(inv.due_date)}`}
        actions={<><StatusBadge value={inv.status} map={INVOICE_STATUS} /><PrintButton /></>} />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader><CardTitle>Détail</CardTitle></CardHeader>
          <DocumentLines items={items.data ?? []} subtotal={Number(inv.subtotal)} taxRate={Number(inv.tax_rate)} taxAmount={Number(inv.tax_amount)} total={Number(inv.total)} />
          {inv.notes && <p className="border-t border-navy/8 px-6 py-4 text-sm text-muted">{inv.notes}</p>}
        </Card>

        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Règlement</CardTitle></CardHeader>
            <CardBody>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Total TTC</dt><dd className="tabular-nums">{formatCurrency(inv.total)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Déjà réglé</dt><dd className="tabular-nums">{formatCurrency(inv.amount_paid)}</dd></div>
                <div className="flex justify-between border-t border-navy/10 pt-3"><dt className="font-semibold text-navy">Reste à payer</dt><dd className="font-display text-2xl text-navy tabular-nums">{formatCurrency(remaining)}</dd></div>
              </dl>
              {remaining > 0 && (
                <p className="mt-5 flex gap-2 rounded-md bg-info-bg p-3 text-xs leading-relaxed text-info">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  Le paiement en ligne n&apos;est pas disponible. Réglez auprès du cabinet (espèces, virement, chèque ou Mobile Money) en rappelant le numéro {inv.number}.
                </p>
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader><CardTitle>Historique des paiements</CardTitle></CardHeader>
            {payments.data && payments.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {payments.data.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                    <div><p className="text-sm font-medium tabular-nums text-navy">{formatCurrency(p.amount)}</p><p className="text-xs text-muted">{formatDate(p.paid_at)} · {PAYMENT_METHOD[p.method]}{p.reference ? ` · ${p.reference}` : ""}</p></div>
                    {p.status === "annule" ? <Badge tone="danger">Annulé</Badge> : <Badge tone="success">Reçu</Badge>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-6 py-6 text-sm text-muted">Aucun paiement enregistré.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
