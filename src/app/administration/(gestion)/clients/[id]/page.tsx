import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { clientDisplayName } from "@/lib/data/lookups";
import { APPOINTMENT_STATUS, CASE_STATUS, CLIENT_STATUS, CLIENT_TYPE, INVOICE_STATUS, SERVICE_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Fiche client" };

export default async function ClientDetailPage(props: PageProps<"/administration/clients/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  // La RLS limite l'accès : un juriste ne voit que les clients liés à ses dossiers.
  const { data: c } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  const [cases, invoices, appts] = await Promise.all([
    supabase.from("cases").select("id, reference, title, service_type, status, opened_at").eq("client_id", id).order("opened_at", { ascending: false }),
    supabase.from("invoices").select("id, number, total, amount_paid, status").eq("client_id", id).order("issue_date", { ascending: false }),
    supabase.from("appointments").select("id, subject, scheduled_at, status").eq("client_id", id).order("scheduled_at", { ascending: false }).limit(10),
  ]);
  const due = (invoices.data ?? []).filter((i) => ["emise", "partiellement_payee", "en_retard"].includes(i.status)).reduce((s, i) => s + (Number(i.total) - Number(i.amount_paid)), 0);

  return (
    <>
      <Link href="/administration/clients" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy"><ArrowLeft className="size-4" aria-hidden /> Clients</Link>
      <PageHeader title={clientDisplayName(c)} description={`${CLIENT_TYPE[c.type]} · client depuis le ${formatDate(c.created_at)}`} actions={<StatusBadge value={c.status} map={CLIENT_STATUS} />} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Dossiers</CardTitle></CardHeader>
            {cases.data && cases.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {cases.data.map((k) => (
                  <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
                    <div><p className="text-sm font-medium text-navy">{k.title}</p><p className="text-xs text-muted"><span className="font-mono">{k.reference}</span> · {SERVICE_TYPE[k.service_type]} · ouvert le {formatDate(k.opened_at)}</p></div>
                    <StatusBadge value={k.status} map={CASE_STATUS} />
                  </li>
                ))}
              </ul>
            ) : <CardBody><p className="text-sm text-muted">Aucun dossier visible.</p></CardBody>}
          </Card>
          <Card>
            <CardHeader><CardTitle>Factures</CardTitle>{due > 0 && <Badge tone="warning">Reste dû : {formatCurrency(due)}</Badge>}</CardHeader>
            {invoices.data && invoices.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {invoices.data.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                    <div><p className="font-mono text-xs text-navy">{i.number}</p><p className="text-xs text-muted">{formatCurrency(i.total)} · payé {formatCurrency(i.amount_paid)}</p></div>
                    <StatusBadge value={i.status} map={INVOICE_STATUS} />
                  </li>
                ))}
              </ul>
            ) : <CardBody><p className="text-sm text-muted">Aucune facture visible.</p></CardBody>}
          </Card>
          <Card>
            <CardHeader><CardTitle>Rendez-vous récents</CardTitle></CardHeader>
            {appts.data && appts.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {appts.data.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-6 py-3.5"><div><p className="text-sm font-medium text-navy">{formatDateTime(a.scheduled_at)}</p><p className="text-xs text-muted">{a.subject}</p></div><StatusBadge value={a.status} map={APPOINTMENT_STATUS} /></li>
                ))}
              </ul>
            ) : <CardBody><p className="text-sm text-muted">Aucun rendez-vous.</p></CardBody>}
          </Card>
        </div>
        <Card className="h-fit">
          <CardHeader><CardTitle>Coordonnées</CardTitle></CardHeader>
          <CardBody className="space-y-4 text-sm">
            {c.email && <p className="flex items-start gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden /><a href={`mailto:${c.email}`} className="break-all text-navy hover:underline">{c.email}</a></p>}
            {c.phone && <p className="flex items-start gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden /><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="text-navy hover:underline">{c.phone}</a></p>}
            {(c.address || c.city) && <p className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden /><span>{[c.address, c.district, c.city, c.country].filter(Boolean).join(", ")}</span></p>}
            {c.type === "entreprise" && (
              <dl className="space-y-2 border-t border-navy/8 pt-4">
                {c.contact_person && <div><dt className="text-muted">Interlocuteur</dt><dd className="text-navy">{c.contact_person}{c.contact_position ? ` (${c.contact_position})` : ""}</dd></div>}
                {c.rccm && <div><dt className="text-muted">RCCM</dt><dd className="font-mono text-navy">{c.rccm}</dd></div>}
                {c.tax_id && <div><dt className="text-muted">N° de compte contribuable</dt><dd className="font-mono text-navy">{c.tax_id}</dd></div>}
              </dl>
            )}
            <p className="border-t border-navy/8 pt-4 text-xs text-muted">Espace en ligne : {c.profile_id ? "actif" : "aucun compte"}</p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
