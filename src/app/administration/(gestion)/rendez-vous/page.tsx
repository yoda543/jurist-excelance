import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getClientNames, getProfileNames } from "@/lib/data/lookups";
import { APPOINTMENT_MODE, APPOINTMENT_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Rendez-vous" };

export default async function AdminAppointmentsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("id, subject, client_id, staff_id, mode, status, scheduled_at, duration_minutes")
    .order("scheduled_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const [clients, staff] = await Promise.all([getClientNames(rows.map((r) => r.client_id)), getProfileNames(rows.map((r) => r.staff_id))]);

  return (
    <>
      <PageHeader title="Rendez-vous" description="Demandes et rendez-vous planifiés avec les clients." />
      <Card>
        {error ? <QueryError what="les rendez-vous" /> : (
          <DataTable
            rows={rows}
            empty={<EmptyState icon={CalendarDays} title="Aucun rendez-vous" description="Les demandes faites par les clients depuis leur espace apparaîtront ici." />}
            columns={[
              { key: "date", header: "Date", cell: (r) => <span className="whitespace-nowrap font-medium text-navy">{formatDateTime(r.scheduled_at)}</span> },
              { key: "client", header: "Client", cell: (r) => clients.get(r.client_id) ?? "—" },
              { key: "subject", header: "Objet", cell: (r) => r.subject },
              { key: "mode", header: "Modalité", cell: (r) => APPOINTMENT_MODE[r.mode] },
              { key: "staff", header: "Intervenant", cell: (r) => (r.staff_id && staff.get(r.staff_id)) || "À affecter" },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={APPOINTMENT_STATUS} /> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Confirmation, replanification et agenda de l&apos;équipe : prévus à l&apos;étape « Agenda ».</NextStepNote>
    </>
  );
}
