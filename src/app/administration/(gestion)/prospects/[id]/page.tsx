import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { LeadStatusForm } from "@/components/admin/lead-status-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCurrentProfile } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/roles";
import { APPOINTMENT_MODE, CLIENT_TYPE, ENTITY, PROSPECT_STATUS, REQUEST_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Demande" };

export default async function LeadDetailPage(props: PageProps<"/administration/prospects/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const { data: l } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
  if (!l) notFound();

  // Le journal est réservé aux administrateurs (RLS)
  const history = isAdminRole(profile?.role)
    ? (await supabase.from("activity_logs").select("id, action, created_at, metadata").eq("entity", "leads").eq("entity_id", id).order("created_at", { ascending: false }).limit(20)).data ?? []
    : [];

  return (
    <>
      <Link href="/administration/prospects" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy"><ArrowLeft className="size-4" aria-hidden /> Prospects</Link>
      <PageHeader title={l.full_name} description={`${REQUEST_TYPE[l.request_type]} · reçue le ${formatDateTime(l.created_at)}`} actions={<StatusBadge value={l.status} map={PROSPECT_STATUS} />} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Demande</CardTitle><Badge tone={l.entity === "big_iti" ? "gold" : "navy"}>{ENTITY[l.entity]}</Badge></CardHeader>
            <CardBody>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div><dt className="text-muted">Catégorie</dt><dd className="mt-0.5 font-medium text-navy">{l.service_interest ?? "—"}</dd></div>
                <div><dt className="text-muted">Profil</dt><dd className="mt-0.5 font-medium text-navy">{CLIENT_TYPE[l.client_type]}{l.company_name ? ` · ${l.company_name}` : ""}</dd></div>
                {l.request_type === "rendez_vous" && (
                  <div className="sm:col-span-2"><dt className="text-muted">Rendez-vous souhaité</dt><dd className="mt-0.5 font-medium text-navy">{formatDate(l.preferred_date)}{l.preferred_mode ? ` · ${APPOINTMENT_MODE[l.preferred_mode]}` : ""}</dd></div>
                )}
                <div className="sm:col-span-2"><dt className="text-muted">Provenance</dt><dd className="mt-0.5 text-anthracite">{l.source === "espace_client" ? "Espace client (compte existant)" : "Formulaire du site public"}</dd></div>
              </dl>
              <p className="mt-6 whitespace-pre-line rounded-md bg-ivory p-4 text-sm leading-relaxed text-anthracite">{l.message}</p>
            </CardBody>
          </Card>
          <Card>
            <CardHeader><CardTitle>Coordonnées</CardTitle></CardHeader>
            <CardBody className="space-y-3 text-sm">
              <p className="flex items-center gap-3"><Mail className="size-4 text-gold-700" aria-hidden /><a href={`mailto:${l.email}`} className="text-navy hover:underline">{l.email}</a></p>
              {l.phone && <p className="flex items-center gap-3"><Phone className="size-4 text-gold-700" aria-hidden /><a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="text-navy hover:underline">{l.phone}</a></p>}
            </CardBody>
          </Card>
          {history.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Historique</CardTitle></CardHeader>
              <ul className="divide-y divide-navy/5">
                {history.map((h) => {
                  const st = (h.metadata as Record<string, unknown> | null)?.status as [string, string] | undefined;
                  return (
                    <li key={h.id} className="px-6 py-3 text-sm">
                      <span className="text-navy">{h.action === "insert" ? "Demande reçue" : st ? `Statut : ${PROSPECT_STATUS[st[0]]?.label ?? st[0]} → ${PROSPECT_STATUS[st[1]]?.label ?? st[1]}` : "Mise à jour"}</span>
                      <span className="ml-2 text-xs text-muted">{formatDateTime(h.created_at)}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>
        <Card className="h-fit">
          <CardHeader><CardTitle>Suivi</CardTitle></CardHeader>
          <CardBody><LeadStatusForm id={l.id} status={l.status} notes={l.notes ?? ""} /></CardBody>
        </Card>
      </div>
    </>
  );
}
