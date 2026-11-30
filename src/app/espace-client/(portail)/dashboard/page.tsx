import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FileText, FolderKanban, Receipt } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { getCurrentProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function ClientDashboard() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  // La RLS limite automatiquement chaque requête aux données du client connecté.
  const [cases, docs, appts, invoices, updates] = await Promise.all([
    supabase.from("client_cases").select("id", { count: "exact", head: true }).in("status", ["ouvert", "en_cours", "en_attente"]),
    supabase.from("case_documents").select("id", { count: "exact", head: true }),
    supabase.from("appointments").select("id", { count: "exact", head: true }).gte("scheduled_at", nowIso).in("status", ["demande", "confirme"]),
    supabase.from("invoices").select("id", { count: "exact", head: true }).in("status", ["emise", "partiellement_payee", "en_retard"]),
    supabase.from("case_updates").select("id, content, created_at, case_id").order("created_at", { ascending: false }).limit(5),
  ]);

  return (
    <>
      <PageHeader title={`Bonjour${profile?.first_name ? `, ${profile.first_name}` : ""}`} description="Retrouvez ici l'essentiel de votre relation avec le cabinet." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Dossiers en cours" value={cases.count ?? 0} icon={FolderKanban} href="/espace-client/dossiers" />
        <StatCard label="Documents disponibles" value={docs.count ?? 0} icon={FileText} href="/espace-client/documents" />
        <StatCard label="Rendez-vous à venir" value={appts.count ?? 0} icon={CalendarDays} href="/espace-client/rendez-vous" />
        <StatCard label="Factures en attente" value={invoices.count ?? 0} icon={Receipt} />
      </div>
      <Card className="mt-8">
        <CardHeader><CardTitle>Dernières mises à jour de vos dossiers</CardTitle></CardHeader>
        {updates.data && updates.data.length > 0 ? (
          <ul className="divide-y divide-navy/5">
            {updates.data.map((u) => (
              <li key={u.id} className="px-6 py-4">
                <p className="text-sm text-anthracite">{u.content}</p>
                <p className="mt-1 text-xs text-muted">{formatDateTime(u.created_at)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <CardBody>
            <EmptyState icon={FolderKanban} title="Aucune mise à jour pour l'instant" description="Les étapes de vos dossiers publiées par le cabinet apparaîtront ici." action={<Link href="/espace-client/rendez-vous" className="text-sm font-medium text-navy underline underline-offset-4">Demander un rendez-vous</Link>} />
          </CardBody>
        )}
      </Card>
    </>
  );
}
