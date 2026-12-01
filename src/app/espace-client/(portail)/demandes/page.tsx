import type { Metadata } from "next";
import { Send } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { ClientRequestForm } from "@/components/client/client-request-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { REQUEST_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes demandes" };
const TYPE = { information: "Information", devis: "Devis", accompagnement: "Accompagnement", rendez_vous: "Rendez-vous" } as const;

export default async function ClientRequestsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_requests")
    .select("id, request_type, entity, service_interest, message, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Mes demandes" description="Envoyez une nouvelle demande au cabinet ou à BIG ITI et suivez son traitement." />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="min-w-0">
          <CardHeader><CardTitle>Demandes envoyées</CardTitle></CardHeader>
          {error ? <QueryError what="vos demandes" /> : (
            <DataTable rows={data ?? []} empty={<EmptyState icon={Send} title="Aucune demande" description="Utilisez le formulaire pour envoyer votre première demande." />}
              columns={[
                { key: "d", header: "Envoyée le", cell: (r) => <span className="whitespace-nowrap text-xs text-muted">{formatDateTime(r.created_at)}</span> },
                { key: "t", header: "Demande", cell: (r) => <div><p className="font-medium text-navy">{TYPE[r.request_type]}</p><p className="text-xs text-muted">{r.service_interest}</p></div> },
                { key: "e", header: "Destinataire", cell: (r) => <Badge tone={r.entity === "big_iti" ? "gold" : "navy"}>{r.entity === "big_iti" ? "BIG ITI" : "JURIS-EXCELLENCE"}</Badge> },
                { key: "s", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={REQUEST_STATUS} /> },
              ]} />
          )}
        </Card>
        <Card className="h-fit"><CardHeader><CardTitle>Nouvelle demande</CardTitle></CardHeader><CardBody><ClientRequestForm /></CardBody></Card>
      </div>
    </>
  );
}
