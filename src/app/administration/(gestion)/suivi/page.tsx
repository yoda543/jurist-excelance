import type { Metadata } from "next";
import { AlarmClock, FolderKanban, UserX, UsersRound } from "lucide-react";
import { AssignCaseSelect } from "@/components/admin/assign-case-select";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { FINANCE_ROLES, ROLE_LABELS, isAdminRole } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";
import { getProfileNames, getStaffOptions } from "@/lib/data/lookups";
import { CASE_PRIORITY, CASE_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { AppRole } from "@/types/database";

export const metadata: Metadata = { title: "Suivi de l'équipe" };

const OPEN_CASE = ["ouvert", "en_cours", "en_attente"] as const;
const OPEN_TASK = ["a_faire", "en_cours"] as const;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      {hint && <p className="mb-4 mt-1 text-sm text-muted">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

export default async function TeamTrackingPage() {
  const me = await requireRole(FINANCE_ROLES, "/administration/connexion");
  const canAssign = isAdminRole(me.role);
  const supabase = await createClient();

  const [workload, cases, tasks, history, staffOptions] = await Promise.all([
    supabase.from("staff_workload").select("*").order("last_name"),
    supabase
      .from("cases")
      .select("id, reference, title, status, priority, assigned_to, due_date, opened_at")
      .in("status", [...OPEN_CASE])
      .order("opened_at", { ascending: false })
      .limit(300),
    supabase.from("case_tasks").select("case_id, status, due_date").in("status", [...OPEN_TASK]).limit(2000),
    supabase.from("assignment_history").select("id, entity, entity_id, case_id, from_user, to_user, changed_by, created_at").order("created_at", { ascending: false }).limit(40),
    canAssign ? getStaffOptions() : Promise.resolve([]),
  ]);

  const team = workload.data ?? [];
  const openCases = cases.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const hist = history.data ?? [];

  const taskCountByCase = new Map<string, { open: number; late: number }>();
  for (const t of tasks.data ?? []) {
    const c = taskCountByCase.get(t.case_id) ?? { open: 0, late: 0 };
    c.open += 1;
    if (t.due_date && t.due_date < today) c.late += 1;
    taskCountByCase.set(t.case_id, c);
  }

  const [names] = await Promise.all([
    getProfileNames([...openCases.map((c) => c.assigned_to), ...hist.flatMap((h) => [h.from_user, h.to_user, h.changed_by])]),
  ]);
  const histCaseIds = [...new Set(hist.map((h) => h.case_id).filter((v): v is string => !!v))];
  const { data: histCases } = histCaseIds.length
    ? await supabase.from("cases").select("id, reference, title").in("id", histCaseIds)
    : { data: [] as { id: string; reference: string; title: string }[] };
  const caseLabel = new Map((histCases ?? []).map((c) => [c.id, `${c.reference} — ${c.title}`]));

  const byRole = new Map<AppRole, { people: number; cases: number; late: number; tasks: number }>();
  for (const m of team) {
    const r = byRole.get(m.role) ?? { people: 0, cases: 0, late: 0, tasks: 0 };
    r.people += 1;
    r.cases += m.open_cases;
    r.late += m.late_cases + m.late_tasks;
    r.tasks += m.open_tasks;
    byRole.set(m.role, r);
  }

  const unassigned = openCases.filter((c) => !c.assigned_to).length;
  const lateTotal = team.reduce((n, m) => n + m.late_cases + m.late_tasks, 0);
  const fullName = (m: { first_name: string; last_name: string; email: string }) =>
    [m.first_name, m.last_name].filter(Boolean).join(" ") || m.email;

  return (
    <>
      <PageHeader
        title="Suivi de l'équipe"
        description={canAssign ? "Charge de chacun, répartition par poste et attributions. Vous pouvez attribuer les dossiers." : "Charge de chacun, répartition par poste et attributions (consultation)."}
      />

      {workload.error || cases.error ? <QueryError what="le suivi de l'équipe" /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Dossiers en cours" value={openCases.length} icon={FolderKanban} href="/administration/dossiers" />
            <StatCard label="Dossiers non attribués" value={unassigned} icon={UserX} hint={unassigned ? "À attribuer" : undefined} />
            <StatCard label="Éléments en retard" value={lateTotal} icon={AlarmClock} hint="Dossiers et tâches après échéance" />
            <StatCard label="Employés actifs" value={team.length} icon={UsersRound} />
          </div>

          <Section title="Charge par employé" hint="Dossiers et tâches ouverts, en retard et terminés pour chaque membre de l'équipe.">
            <Card>
              <DataTable
                rows={team.map((m) => ({ ...m, id: m.profile_id }))}
                empty={<EmptyState icon={UsersRound} title="Aucun employé actif" />}
                columns={[
                  { key: "name", header: "Employé", cell: (m) => <div><p className="font-medium text-navy">{fullName(m)}</p><p className="text-xs text-muted">{m.job_title ?? "—"}</p></div> },
                  { key: "role", header: "Poste", cell: (m) => <Badge tone="navy">{ROLE_LABELS[m.role]}</Badge> },
                  { key: "oc", header: "Dossiers ouverts", cell: (m) => m.open_cases },
                  { key: "lc", header: "Dossiers en retard", cell: (m) => (m.late_cases ? <span className="font-medium text-danger">{m.late_cases}</span> : 0) },
                  { key: "ot", header: "Tâches ouvertes", cell: (m) => m.open_tasks },
                  { key: "lt", header: "Tâches en retard", cell: (m) => (m.late_tasks ? <span className="font-medium text-danger">{m.late_tasks}</span> : 0) },
                  { key: "dt", header: "Tâches terminées", cell: (m) => m.done_tasks },
                ]}
              />
            </Card>
          </Section>

          <Section title="Vue par poste" hint="Totaux regroupés par rôle dans l'entreprise.">
            <Card>
              <DataTable
                rows={[...byRole.entries()].map(([role, v]) => ({ id: role, role, ...v }))}
                empty={<EmptyState icon={UsersRound} title="Aucun poste" />}
                columns={[
                  { key: "role", header: "Poste", cell: (r) => <Badge tone="navy">{ROLE_LABELS[r.role]}</Badge> },
                  { key: "people", header: "Employés", cell: (r) => r.people },
                  { key: "cases", header: "Dossiers ouverts", cell: (r) => r.cases },
                  { key: "tasks", header: "Tâches ouvertes", cell: (r) => r.tasks },
                  { key: "late", header: "En retard", cell: (r) => (r.late ? <span className="font-medium text-danger">{r.late}</span> : 0) },
                ]}
              />
            </Card>
          </Section>

          <Section title="Tous les dossiers en cours" hint="Responsable de chaque dossier et nombre de tâches ouvertes.">
            <Card>
              <DataTable
                rows={openCases}
                empty={<EmptyState icon={FolderKanban} title="Aucun dossier en cours" />}
                columns={[
                  { key: "ref", header: "Référence", cell: (c) => <span className="font-mono text-xs text-navy">{c.reference}</span> },
                  { key: "title", header: "Intitulé", cell: (c) => <span className="font-medium text-navy">{c.title}</span> },
                  { key: "resp", header: "Responsable", cell: (c) => canAssign
                    ? <AssignCaseSelect caseId={c.id} current={c.assigned_to} staff={staffOptions} />
                    : (c.assigned_to && names.get(c.assigned_to)) || "Non affecté" },
                  { key: "tasks", header: "Tâches ouvertes", cell: (c) => { const t = taskCountByCase.get(c.id); return t ? `${t.open}${t.late ? ` (dont ${t.late} en retard)` : ""}` : 0; } },
                  { key: "prio", header: "Priorité", cell: (c) => <StatusBadge value={c.priority} map={CASE_PRIORITY} /> },
                  { key: "status", header: "Statut", cell: (c) => <StatusBadge value={c.status} map={CASE_STATUS} /> },
                  { key: "due", header: "Échéance", cell: (c) => formatDate(c.due_date) },
                ]}
              />
            </Card>
          </Section>

          <Section title="Historique des attributions" hint="Les 40 dernières : qui a attribué quoi, à qui et quand.">
            <Card>
              {history.error ? <QueryError what="l'historique" /> : (
                <DataTable
                  rows={hist}
                  empty={<EmptyState icon={FolderKanban} title="Aucune attribution enregistrée" />}
                  columns={[
                    { key: "date", header: "Date", cell: (h) => formatDate(h.created_at) },
                    { key: "what", header: "Élément", cell: (h) => <div><p className="font-medium text-navy">{h.case_id ? caseLabel.get(h.case_id) ?? "—" : "—"}</p><p className="text-xs text-muted">{h.entity === "dossier" ? "Dossier" : "Tâche"}</p></div> },
                    { key: "from", header: "De", cell: (h) => (h.from_user && names.get(h.from_user)) || "Non affecté" },
                    { key: "to", header: "À", cell: (h) => (h.to_user && names.get(h.to_user)) || "Non affecté" },
                    { key: "by", header: "Par", cell: (h) => (h.changed_by && names.get(h.changed_by)) || "Système" },
                  ]}
                />
              )}
            </Card>
          </Section>
        </>
      )}
    </>
  );
}
