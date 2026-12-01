import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { BarList } from "@/components/admin/bar-list";
import { Alert } from "@/components/ui/feedback";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/roles";
import { getBigItiDomain } from "@/content/big-iti";
import { CATEGORY_LABELS, type ServiceCategory } from "@/content/services";
import { getStats } from "@/lib/data/stats";
import { CASE_STATUS, ENTITY, PROSPECT_STATUS, QUOTATION_STATUS } from "@/lib/labels";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Statistiques" };

const toItems = (m: Map<string, number>, label: (k: string) => string) =>
  [...m.entries()].map(([k, value]) => ({ label: label(k), value })).sort((a, b) => b.value - a.value);

export default async function ReportsPage() {
  await requireRole(ADMIN_ROLES, "/administration/connexion");
  const s = await getStats();
  const rate = s.invoicesIssued > 0 ? Math.round((s.invoicesPaid / s.invoicesIssued) * 100) : null;

  return (
    <>
      <PageHeader title="Statistiques" description="Indicateurs calculés en temps réel à partir des données enregistrées. Aucun chiffre n'est estimé ou simulé." />
      {s.error && <Alert tone="danger" title="Certaines données n'ont pas pu être chargées" className="mb-6">Vérifiez la connexion à la base de données et l&apos;application des migrations.</Alert>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { l: "Demandes (6 mois)", v: String(s.leadsTotal) },
          { l: "Clients actifs", v: String(s.activeClients) },
          { l: "Facturé (hors brouillons)", v: formatCurrency(s.invoicesIssued), h: `${s.invoicesCount} facture${s.invoicesCount > 1 ? "s" : ""}` },
          { l: "Encaissé", v: formatCurrency(s.invoicesPaid), h: rate === null ? undefined : `${rate} % du facturé` },
        ].map((k) => (
          <div key={k.l} className="rounded-lg border border-navy/10 bg-white p-5 shadow-[var(--shadow-card)]">
            <p className="text-sm text-muted">{k.l}</p>
            <p className="mt-2 font-display text-3xl text-navy">{k.v}</p>
            {k.h && <p className="mt-1 text-xs text-muted">{k.h}</p>}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Demandes par mois</CardTitle></CardHeader><CardBody><BarList items={s.byMonth} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Demandes par entité</CardTitle></CardHeader><CardBody><BarList tone="gold" items={toItems(s.leadsByEntity, (k) => ENTITY[k] ?? k)} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Demandes par catégorie</CardTitle></CardHeader><CardBody><BarList items={toItems(s.leadsByCategory, (k) => CATEGORY_LABELS[k as ServiceCategory] ?? "Autre")} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Demandes BIG ITI par domaine</CardTitle></CardHeader><CardBody><BarList tone="gold" items={toItems(s.leadsBySubcategory, (k) => getBigItiDomain(k)?.title ?? k)} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Traitement des demandes</CardTitle></CardHeader><CardBody><BarList items={toItems(s.leadsByStatus, (k) => PROSPECT_STATUS[k]?.label ?? k)} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Dossiers par statut</CardTitle></CardHeader><CardBody><BarList items={toItems(s.casesByStatus, (k) => CASE_STATUS[k]?.label ?? k)} /></CardBody></Card>
        <Card>
          <CardHeader><CardTitle>Devis par statut</CardTitle></CardHeader>
          <CardBody><BarList items={toItems(s.quotationsByStatus, (k) => `${QUOTATION_STATUS[k]?.label ?? k} · ${formatCurrency(s.quotationsAmountByStatus.get(k) ?? 0)}`)} /></CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Dépenses payées</CardTitle></CardHeader>
          <CardBody>
            <p className="font-display text-3xl text-navy">{formatCurrency(s.expensesPaid)}</p>
            <p className="mt-1 text-xs text-muted">Total des dépenses au statut « payée ». Résultat net : à calculer par la comptabilité (hors périmètre de ce tableau).</p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
