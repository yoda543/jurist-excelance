import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { AssignCaseSelect } from "@/components/admin/assign-case-select";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCurrentProfile } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/roles";
import { getClientNames, getProfileNames, getStaffOptions } from "@/lib/data/lookups";
import { CASE_PRIORITY, CASE_STATUS, SERVICE_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dossiers" };

export default async function AdminCasesPage() {
  const me = await getCurrentProfile();
  const canAssign = isAdminRole(me?.role);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cases")
    .select("id, reference, title, client_id, service_type, status, priority, assigned_to, opened_at, due_date")
    .order("opened_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const [clients, staff, staffOptions] = await Promise.all([
    getClientNames(rows.map((r) => r.client_id)),
    getProfileNames(rows.map((r) => r.assigned_to)),
    canAssign ? getStaffOptions() : Promise.resolve([]),
  ]);

  return (
    <>
      <PageHeader title="Dossiers" description={canAssign ? "Tous les dossiers. Vous pouvez en attribuer le responsable." : "Dossiers dont vous êtes responsable ou membre."} />
      <Card>
        {error ? <QueryError what="les dossiers" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={FolderKanban} title="Aucun dossier" />}
            columns={[
              { key: "ref", header: "Référence", cell: (r) => <span className="font-mono text-xs text-navy">{r.reference}</span> },
              { key: "title", header: "Intitulé", cell: (r) => <div><p className="font-medium text-navy">{r.title}</p><p className="text-xs text-muted">{SERVICE_TYPE[r.service_type]}</p></div> },
              { key: "client", header: "Client", cell: (r) => clients.get(r.client_id) ?? "—" },
              { key: "resp", header: "Responsable", cell: (r) => canAssign
                ? <AssignCaseSelect caseId={r.id} current={r.assigned_to} staff={staffOptions} />
                : (r.assigned_to && staff.get(r.assigned_to)) || "Non affecté" },
              { key: "prio", header: "Priorité", cell: (r) => <StatusBadge value={r.priority} map={CASE_PRIORITY} /> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={CASE_STATUS} /> },
              { key: "date", header: "Ouvert le", cell: (r) => formatDate(r.opened_at) },
              { key: "due", header: "Livraison prévue", cell: (r) => formatDate(r.due_date) },
            ]}
          />
        )}
      </Card>

    </>
  );
}
