import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { clientDisplayName } from "@/lib/data/lookups";
import { CLIENT_STATUS, CLIENT_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, type, status, first_name, last_name, company_name, email, phone, city, profile_id, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <PageHeader title="Clients" description="Particuliers et entreprises suivis par le cabinet." />
      <Card>
        {error ? <QueryError what="les clients" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={Users} title="Aucun client" description="Les clients inscrits depuis l'espace client apparaissent automatiquement ici." />}
            columns={[
              { key: "name", header: "Client", cell: (r) => <div><Link href={`/administration/clients/${r.id}`} className="font-medium text-navy underline-offset-4 hover:text-gold-700 hover:underline">{clientDisplayName(r)}</Link><p className="text-xs text-muted">{r.email ?? "—"}</p></div> },
              { key: "type", header: "Type", cell: (r) => CLIENT_TYPE[r.type] },
              { key: "phone", header: "Téléphone", cell: (r) => r.phone ?? "—" },
              { key: "city", header: "Ville", cell: (r) => r.city ?? "—" },
              { key: "account", header: "Espace en ligne", cell: (r) => r.profile_id ? <Badge tone="success">Actif</Badge> : <Badge>Aucun</Badge> },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={CLIENT_STATUS} /> },
              { key: "since", header: "Depuis", cell: (r) => formatDate(r.created_at) },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Création manuelle et modification des fiches clients : prévues à l&apos;étape « Gestion des clients ».</NextStepNote>
    </>
  );
}
