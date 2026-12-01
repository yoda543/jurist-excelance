import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FolderKanban, Receipt, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCurrentProfile } from "@/lib/auth/session";
import { PROSPECT_STATUS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ENTITY } from "@/lib/labels";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function AdminDashboard() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const [prospects, bigIti, clients, cases, appts, unpaid, recent] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "nouveau"),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "nouveau").eq("entity", "big_iti"),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("status", "actif"),
    supabase.from("cases").select("id", { count: "exact", head: true }).in("status", ["ouvert", "en_cours", "en_attente"]),
    supabase.from("appointments").select("id", { count: "exact", head: true }).gte("scheduled_at", nowIso).in("status", ["demande", "confirme"]),
    supabase.from("invoices").select("total, amount_paid").in("status", ["emise", "partiellement_payee", "en_retard"]),
    supabase.from("leads").select("id, full_name, service_interest, status, created_at, entity").order("created_at", { ascending: false }).limit(6),
  ]);

  const outstanding = (unpaid.data ?? []).reduce((sum, i) => sum + (Number(i.total) - Number(i.amount_paid)), 0);

  return (
    <>
      <PageHeader title={`Bonjour${profile?.first_name ? `, ${profile.first_name}` : ""}`} description="Vue d'ensemble de l'activité du cabinet, en temps réel." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Nouvelles demandes" value={prospects.count ?? 0} icon={UserPlus} href="/administration/prospects" hint={`dont ${bigIti.count ?? 0} pour BIG ITI`} />
        <StatCard label="Clients actifs" value={clients.count ?? 0} icon={Users} href="/administration/clients" />
        <StatCard label="Dossiers en cours" value={cases.count ?? 0} icon={FolderKanban} href="/administration/dossiers" />
        <StatCard label="Rendez-vous à venir" value={appts.count ?? 0} icon={CalendarDays} href="/administration/rendez-vous" />
        <StatCard label="Reste à encaisser" value={formatCurrency(outstanding)} icon={Receipt} href="/administration/factures" />
      </div>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Dernières demandes reçues</CardTitle>
          <Link href="/administration/prospects" className="text-sm font-medium text-gold-700 hover:underline">Tout voir</Link>
        </CardHeader>
        {recent.data && recent.data.length > 0 ? (
          <ul className="divide-y divide-navy/5">
            {recent.data.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-navy">{p.full_name}</p>
                  <p className="text-xs text-muted">{p.service_interest ?? "—"} · {formatDateTime(p.created_at)}</p>
                </div>
                <div className="flex items-center gap-2"><Badge tone={p.entity === "big_iti" ? "gold" : "navy"}>{ENTITY[p.entity]}</Badge><StatusBadge value={p.status} map={PROSPECT_STATUS} /></div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={UserPlus} title="Aucune demande pour le moment" description="Les demandes envoyées via le formulaire de contact du site apparaîtront ici." />
        )}
      </Card>
    </>
  );
}
