import type { Metadata } from "next";
import { UsersRound } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { InviteEmployeeForm } from "@/components/admin/invite-employee-form";
import { requireRole } from "@/lib/auth/session";
import { isServiceRoleConfigured } from "@/lib/supabase/admin";
import { ADMIN_ROLES, ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { USER_STATUS } from "@/lib/labels";

export const metadata: Metadata = { title: "Employés" };

export default async function EmployeesPage() {
  const me = await requireRole(ADMIN_ROLES, "/administration/connexion");
  const supabase = await createClient();
  const [{ data: staff, error }, { data: hr }] = await Promise.all([
    supabase.from("profiles").select("id, first_name, last_name, email, phone, role, status, created_at").in("role", [...STAFF_ROLES]).order("last_name"),
    supabase.from("employees").select("profile_id, job_title, department, hire_date"),
  ]);
  const hrByProfile = new Map((hr ?? []).map((e) => [e.profile_id, e]));

  return (
    <>
      <PageHeader title="Employés" description="Comptes de l'équipe ayant accès à l'application interne." />
      <Card>
        {error ? <QueryError what="l'équipe" /> : (
          <DataTable
            rows={staff ?? []}
            empty={<EmptyState icon={UsersRound} title="Aucun membre d'équipe" />}
            columns={[
              { key: "name", header: "Nom", cell: (r) => <div><p className="font-medium text-navy">{[r.first_name, r.last_name].filter(Boolean).join(" ") || "—"}</p><p className="text-xs text-muted">{r.email}</p></div> },
              { key: "role", header: "Rôle", cell: (r) => <Badge tone="navy">{ROLE_LABELS[r.role]}</Badge> },
              { key: "job", header: "Fonction", cell: (r) => hrByProfile.get(r.id)?.job_title ?? "—" },
              { key: "dept", header: "Service", cell: (r) => hrByProfile.get(r.id)?.department ?? "—" },
              { key: "active", header: "Accès", cell: (r) => <StatusBadge value={r.status} map={USER_STATUS} /> },
              { key: "since", header: "Compte créé", cell: (r) => formatDate(r.created_at) },
            ]}
          />
        )}
      </Card>
      <Card className="mt-8 p-6">
        <h2 className="font-display text-xl text-navy">Inviter un collaborateur</h2>
        <p className="mb-5 mt-1 text-sm text-muted">Le collaborateur reçoit un e-mail pour activer son compte et choisir son mot de passe.</p>
        <InviteEmployeeForm canCreateSuperAdmin={me.role === "super_admin"} enabled={isServiceRoleConfigured()} />
      </Card>
    </>
  );
}
