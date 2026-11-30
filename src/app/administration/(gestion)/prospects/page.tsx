import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { CLIENT_TYPE, PROSPECT_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";
import { APPOINTMENT_MODE } from "@/lib/labels";

const REQUEST_LABEL = { information: "Information", devis: "Devis", accompagnement: "Accompagnement", rendez_vous: "Rendez-vous" } as const;

export const metadata: Metadata = { title: "Prospects" };

export default async function ProspectsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, full_name, email, phone, company_name, client_type, service_interest, message, status, created_at, request_type, preferred_date, preferred_mode, entity")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <PageHeader title="Prospects" description="Demandes reçues via le formulaire du site (accueil et administrateurs : toutes ; juristes : celles qui leur sont affectées)." />
      <Card>
        {error ? <QueryError what="les prospects" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={UserPlus} title="Aucun prospect" description="Chaque demande envoyée depuis la page Contact sera enregistrée ici et notifiée aux administrateurs." />}
            columns={[
              { key: "date", header: "Reçue le", cell: (r) => <span className="whitespace-nowrap text-xs text-muted">{formatDateTime(r.created_at)}</span> },
              {
                key: "name", header: "Contact",
                cell: (r) => (
                  <div>
                    <p className="font-medium text-navy">{r.full_name}</p>
                    <p className="text-xs text-muted"><a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a>{r.phone ? ` · ${r.phone}` : ""}</p>
                  </div>
                ),
              },
              { key: "type", header: "Type", cell: (r) => `${CLIENT_TYPE[r.client_type]}${r.company_name ? ` · ${r.company_name}` : ""}` },
              {
                key: "request", header: "Demande",
                cell: (r) => (
                  <div>
                    <p className="font-medium text-navy">{REQUEST_LABEL[r.request_type]}</p>
                    {r.request_type === "rendez_vous" && (
                      <p className="text-xs text-muted">{formatDate(r.preferred_date)}{r.preferred_mode ? ` · ${APPOINTMENT_MODE[r.preferred_mode]}` : ""}</p>
                    )}
                  </div>
                ),
              },
              {
                key: "service", header: "Catégorie",
                cell: (r) => (
                  <div className="space-y-1">
                    <Badge tone={r.entity === "big_iti" ? "gold" : "navy"}>{r.entity === "big_iti" ? "BIG ITI" : "JURIS-EXCELLENCE"}</Badge>
                    <p className="text-xs text-anthracite">{r.service_interest ?? "—"}</p>
                  </div>
                ),
              },
              { key: "msg", header: "Message", cell: (r) => <p className="line-clamp-2 max-w-xs text-xs text-muted" title={r.message}>{r.message}</p> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={PROSPECT_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Qualification, affectation et conversion en client : prévues à l&apos;étape « Gestion commerciale ».</NextStepNote>
    </>
  );
}
