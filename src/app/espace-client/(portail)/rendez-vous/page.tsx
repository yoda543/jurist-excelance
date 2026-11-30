import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { AppointmentRequestForm } from "@/components/forms/appointment-request-form";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { APPOINTMENT_MODE, APPOINTMENT_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Rendez-vous" };

export default async function ClientAppointmentsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("id, subject, mode, status, scheduled_at, duration_minutes")
    .order("scheduled_at", { ascending: false });

  return (
    <>
      <PageHeader title="Rendez-vous" description="Consultez vos rendez-vous et proposez un nouveau créneau." />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader><CardTitle>Mes rendez-vous</CardTitle></CardHeader>
          {error ? <QueryError what="vos rendez-vous" /> : (
            <DataTable
              rows={data ?? []}
              empty={<EmptyState icon={CalendarDays} title="Aucun rendez-vous" description="Utilisez le formulaire pour proposer un créneau au cabinet." />}
              columns={[
                { key: "date", header: "Date", cell: (r) => <span className="font-medium text-navy">{formatDateTime(r.scheduled_at)}</span> },
                { key: "subject", header: "Objet", cell: (r) => r.subject },
                { key: "mode", header: "Modalité", cell: (r) => APPOINTMENT_MODE[r.mode] ?? r.mode },
                { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={APPOINTMENT_STATUS} /> },
              ]}
            />
          )}
        </Card>
        <Card className="h-fit">
          <CardHeader><CardTitle>Demander un rendez-vous</CardTitle></CardHeader>
          <CardBody><AppointmentRequestForm /></CardBody>
        </Card>
      </div>
    </>
  );
}
