import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { FilterBar, pick } from "@/components/admin/filter-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { CLIENT_TYPE, ENTITY, PROSPECT_STATUS, REQUEST_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from "@/content/services";
import { APPOINTMENT_MODE } from "@/lib/labels";

export const metadata: Metadata = { title: "Prospects" };

export default async function ProspectsPage(props: PageProps<"/administration/prospects">) {
  const sp = await props.searchParams;
  const entity = pick(sp.entity, ["juris_excellence", "big_iti"] as const);
  const status = pick(sp.status, ["nouveau", "contacte", "qualifie", "converti", "perdu"] as const);
  const type = pick(sp.type, ["information", "devis", "accompagnement", "rendez_vous"] as const);
  const category = pick(sp.categorie, SERVICE_CATEGORIES);

  const supabase = await createClient();
  let q = supabase
    .from("leads")
    .select("id, full_name, email, phone, company_name, client_type, service_interest, message, status, created_at, request_type, preferred_date, preferred_mode, entity", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(200);
  if (entity) q = q.eq("entity", entity);
  if (status) q = q.eq("status", status);
  if (type) q = q.eq("request_type", type);
  if (category) q = q.eq("service_category", category);
  const { data, error, count } = await q;

  return (
    <>
      <PageHeader title="Prospects" description="Demandes reçues via le site et l'espace client. Filtrez par entité, statut, type ou catégorie." />
      <FilterBar
        action="/administration/prospects"
        values={{ entity, status, type, categorie: category }}
        fields={[
          { name: "entity", label: "Entité", options: Object.entries(ENTITY).map(([value, label]) => ({ value, label })) },
          { name: "status", label: "Statut", options: Object.entries(PROSPECT_STATUS).map(([value, v]) => ({ value, label: v.label })) },
          { name: "type", label: "Type de demande", options: Object.entries(REQUEST_TYPE).map(([value, label]) => ({ value, label })) },
          { name: "categorie", label: "Catégorie", options: SERVICE_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })) },
        ]}
      />
      <p className="mb-3 text-sm text-muted" aria-live="polite">{count ?? 0} demande{(count ?? 0) > 1 ? "s" : ""}{count && count > 200 ? " (200 plus récentes affichées)" : ""}</p>
      <Card>
        {error ? <QueryError what="les prospects" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={UserPlus} title="Aucune demande" description="Aucune demande ne correspond à ces critères." />}
            columns={[
              { key: "date", header: "Reçue le", cell: (r) => <span className="whitespace-nowrap text-xs text-muted">{formatDateTime(r.created_at)}</span> },
              {
                key: "name", header: "Contact",
                cell: (r) => (
                  <div>
                    <Link href={`/administration/prospects/${r.id}`} className="font-medium text-navy underline-offset-4 hover:text-gold-700 hover:underline">{r.full_name}</Link>
                    <p className="text-xs text-muted">{r.email}{r.phone ? ` · ${r.phone}` : ""}</p>
                  </div>
                ),
              },
              { key: "type", header: "Profil", cell: (r) => `${CLIENT_TYPE[r.client_type]}${r.company_name ? ` · ${r.company_name}` : ""}` },
              {
                key: "request", header: "Demande",
                cell: (r) => (
                  <div>
                    <p className="font-medium text-navy">{REQUEST_TYPE[r.request_type]}</p>
                    {r.request_type === "rendez_vous" && <p className="text-xs text-muted">{formatDate(r.preferred_date)}{r.preferred_mode ? ` · ${APPOINTMENT_MODE[r.preferred_mode]}` : ""}</p>}
                  </div>
                ),
              },
              {
                key: "service", header: "Entité et catégorie",
                cell: (r) => (
                  <div className="space-y-1">
                    <Badge tone={r.entity === "big_iti" ? "gold" : "navy"}>{ENTITY[r.entity]}</Badge>
                    <p className="max-w-56 text-xs text-anthracite">{r.service_interest ?? "—"}</p>
                  </div>
                ),
              },
              { key: "status", header: "Statut", cell: (r) => <StatusBadge value={r.status} map={PROSPECT_STATUS} /> },
              { key: "go", header: "", className: "text-right", cell: (r) => <Link href={`/administration/prospects/${r.id}`} aria-label={`Ouvrir la demande de ${r.full_name}`} className="inline-flex items-center text-navy hover:text-gold-700"><ChevronRight className="size-4" aria-hidden /></Link> },
            ]}
          />
        )}
      </Card>
    </>
  );
}
