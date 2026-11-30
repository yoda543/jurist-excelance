import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { requireRole } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Rapports" };

export default async function ReportsPage() {
  await requireRole(ADMIN_ROLES, "/administration/connexion");
  return (
    <>
      <PageHeader title="Rapports" description="Indicateurs d'activité et de chiffre d'affaires." />
      <Card>
        <EmptyState
          icon={BarChart3}
          title="Module non encore développé"
          description="Les rapports (activité par période, chiffre d'affaires encaissé, délais de traitement, exports) seront construits à partir des données réelles une fois les modules dossiers et facturation opérationnels."
        />
      </Card>
    </>
  );
}
