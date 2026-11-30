import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { CASE_STATUS, SERVICE_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes dossiers" };

export default async function ClientCasesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_cases")
    .select("id, reference, title, service_type, status, opened_at, due_date")
    .order("opened_at", { ascending: false });

  return (
    <>
      <PageHeader title="Mes dossiers" description="Les dossiers ouverts par le cabinet à votre nom." />
      <Card>
        {error ? <QueryError what="vos dossiers" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={FolderKanban} title="Aucun dossier" description="Lorsque le cabinet ouvrira un dossier pour vous, il apparaîtra ici." />}
            columns={[
              { key: "ref", header: "Référence", cell: (r) => <span className="font-mono text-xs text-navy">{r.reference}</span> },
              { key: "title", header: "Intitulé", cell: (r) => <Link href={`/espace-client/dossiers/${r.id}`} className="font-medium text-navy underline-offset-4 hover:text-gold-700 hover:underline">{r.title}</Link> },
              { key: "cat", header: "Prestation", cell: (r) => SERVICE_TYPE[r.service_type] ?? "—" },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={CASE_STATUS} /> },
              { key: "opened", header: "Ouvert le", cell: (r) => formatDate(r.opened_at) },
              { key: "due", header: "Livraison prévue", cell: (r) => formatDate(r.due_date) },
              { key: "go", header: "", className: "text-right", cell: (r) => <Link href={`/espace-client/dossiers/${r.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold-700">Voir <ChevronRight className="size-4" aria-hidden /></Link> },
            ]}
          />
        )}
      </Card>
    </>
  );
}
