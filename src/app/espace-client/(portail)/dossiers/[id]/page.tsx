import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Check, Download, FileText, MessageSquareText, Receipt } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentUpload } from "@/components/client/document-upload";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCurrentClient } from "@/lib/data/client";
import { APPOINTMENT_MODE, APPOINTMENT_STATUS, CASE_STATUS, DOCUMENT_TYPE, INVOICE_STATUS, SERVICE_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { cn, formatCurrency, formatDate, formatDateTime, formatFileSize } from "@/lib/utils";

export const metadata: Metadata = { title: "Détail du dossier" };

const STEPS = [
  { key: "ouvert", label: "Ouvert" },
  { key: "en_cours", label: "En cours de traitement" },
  { key: "clos", label: "Clôturé" },
] as const;

function stepIndex(status: string) {
  if (status === "clos" || status === "archive") return 2;
  if (status === "en_cours" || status === "en_attente") return 1;
  return 0;
}

export default async function ClientCaseDetailPage(props: PageProps<"/espace-client/dossiers/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const client = await getCurrentClient();

  // La vue client_cases et la RLS limitent tout aux données du client connecté.
  const { data: kase } = await supabase
    .from("client_cases")
    .select("id, reference, title, description, service_type, status, opened_at, due_date, closed_at")
    .eq("id", id)
    .maybeSingle();
  if (!kase || !client) notFound();

  const [updates, docs, appts, invoices] = await Promise.all([
    supabase.from("case_updates").select("id, content, created_at").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("case_documents").select("id, name, document_type, size_bytes, created_at").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("appointments").select("id, subject, scheduled_at, mode, status").eq("case_id", id).order("scheduled_at", { ascending: false }),
    supabase.from("invoices").select("id, number, total, amount_paid, status, due_date").eq("case_id", id).order("issue_date", { ascending: false }),
  ]);
  const current = stepIndex(kase.status);

  return (
    <>
      <Link href="/espace-client/dossiers" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy">
        <ArrowLeft className="size-4" aria-hidden /> Mes dossiers
      </Link>
      <PageHeader
        title={kase.title}
        description={`${kase.reference} · ${SERVICE_TYPE[kase.service_type] ?? "Prestation"}`}
        actions={<StatusBadge value={kase.status} map={CASE_STATUS} />}
      />

      <Card className="mb-8">
        <CardBody>
          <ol className="grid gap-4 sm:grid-cols-3" aria-label="Avancement du dossier">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex items-center gap-3">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold",
                  i < current ? "border-navy bg-navy text-gold" : i === current ? "border-gold bg-gold-50 text-navy" : "border-navy/15 text-muted")}>
                  {i < current ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span className={cn("text-sm", i <= current ? "font-medium text-navy" : "text-muted")}>{s.label}</span>
              </li>
            ))}
          </ol>
          {kase.status === "en_attente" && <p className="mt-4 rounded-md bg-warning-bg px-4 py-2 text-sm text-warning">Dossier en attente : un élément est attendu. Consultez les dernières mises à jour ci-dessous.</p>}
          <dl className="mt-6 grid gap-4 border-t border-navy/8 pt-6 text-sm sm:grid-cols-3">
            <div><dt className="text-muted">Ouvert le</dt><dd className="mt-0.5 font-medium text-navy">{formatDate(kase.opened_at)}</dd></div>
            <div><dt className="text-muted">Livraison prévue</dt><dd className="mt-0.5 font-medium text-navy">{formatDate(kase.due_date)}</dd></div>
            <div><dt className="text-muted">Clôturé le</dt><dd className="mt-0.5 font-medium text-navy">{formatDate(kase.closed_at)}</dd></div>
          </dl>
          {kase.description && <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-anthracite">{kase.description}</p>}
        </CardBody>
      </Card>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Suivi du dossier</CardTitle></CardHeader>
            {updates.data && updates.data.length > 0 ? (
              <ol className="relative space-y-6 px-6 py-6 before:absolute before:bottom-6 before:left-[31px] before:top-6 before:w-px before:bg-navy/10">
                {updates.data.map((u) => (
                  <li key={u.id} className="relative flex gap-4">
                    <span className="relative z-10 mt-1 size-3 shrink-0 rounded-full border-2 border-gold bg-white" aria-hidden />
                    <div>
                      <p className="text-xs text-muted">{formatDateTime(u.created_at)}</p>
                      <p className="mt-1 whitespace-pre-line text-sm text-anthracite">{u.content}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState icon={MessageSquareText} title="Aucune étape publiée" description="Votre interlocuteur publiera ici les étapes clés de votre dossier." />
            )}
          </Card>

          <Card>
            <CardHeader><CardTitle>Documents du dossier</CardTitle></CardHeader>
            {docs.data && docs.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {docs.data.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy">{d.name}</p>
                      <p className="text-xs text-muted">{DOCUMENT_TYPE[d.document_type]} · {formatFileSize(d.size_bytes)} · {formatDate(d.created_at)}</p>
                    </div>
                    <a href={`/api/documents/${d.id}`} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-navy hover:text-gold-700">
                      <Download className="size-4" aria-hidden /> <span className="hidden sm:inline">Télécharger</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={FileText} title="Aucun document pour l'instant" />
            )}
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Déposer un document</CardTitle></CardHeader>
            <CardBody>
              <DocumentUpload clientId={client.id} cases={[{ id: kase.id, reference: kase.reference, title: kase.title }]} defaultCaseId={kase.id} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Rendez-vous liés</CardTitle></CardHeader>
            {appts.data && appts.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {appts.data.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                    <div><p className="text-sm font-medium text-navy">{formatDateTime(a.scheduled_at)}</p><p className="text-xs text-muted">{a.subject} · {APPOINTMENT_MODE[a.mode]}</p></div>
                    <StatusBadge value={a.status} map={APPOINTMENT_STATUS} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={CalendarDays} title="Aucun rendez-vous lié" />
            )}
          </Card>

          <Card>
            <CardHeader><CardTitle>Factures du dossier</CardTitle></CardHeader>
            {invoices.data && invoices.data.length > 0 ? (
              <ul className="divide-y divide-navy/5">
                {invoices.data.map((i) => (
                  <li key={i.id}>
                    <Link href={`/espace-client/factures/${i.id}`} className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-ivory">
                      <div><p className="font-mono text-xs text-navy">{i.number}</p><p className="text-xs text-muted">Reste dû : {formatCurrency(Number(i.total) - Number(i.amount_paid))}</p></div>
                      <StatusBadge value={i.status} map={INVOICE_STATUS} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Receipt} title="Aucune facture" />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
