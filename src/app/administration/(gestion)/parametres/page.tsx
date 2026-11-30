import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import { env, isSupabaseConfigured } from "@/lib/env";
import { isServiceRoleConfigured } from "@/lib/supabase/admin";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Paramètres" };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-navy">{children}</dd>
    </div>
  );
}

const ok = (v: boolean) => (v ? <Badge tone="success">Configuré</Badge> : <Badge tone="warning">Non configuré</Badge>);

export default async function SettingsPage() {
  const profile = await requireRole(ADMIN_ROLES, "/administration/connexion");
  return (
    <>
      <PageHeader title="Paramètres" description="État de la configuration de la plateforme." />
      <div className="grid max-w-4xl gap-8">
        <Card>
          <CardHeader><CardTitle>Votre compte</CardTitle></CardHeader>
          <CardBody>
            <dl className="divide-y divide-navy/5">
              <Row label="E-mail">{profile.email}</Row>
              <Row label="Rôle">{ROLE_LABELS[profile.role]}</Row>
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Configuration technique</CardTitle></CardHeader>
          <CardBody>
            <dl className="divide-y divide-navy/5">
              <Row label="Connexion Supabase (URL + clé publique)">{ok(isSupabaseConfigured)}</Row>
              <Row label="Clé de service (serveur uniquement)">{ok(isServiceRoleConfigured())}</Row>
              <Row label="URL du site">{env.siteUrl}</Row>
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Coordonnées publiques du cabinet</CardTitle></CardHeader>
          <CardBody>
            <dl className="divide-y divide-navy/5">
              <Row label="Adresse">{site.address ?? <Badge tone="warning">À renseigner</Badge>}</Row>
              <Row label="Téléphone">{site.phone ?? <Badge tone="warning">À renseigner</Badge>}</Row>
              <Row label="E-mail">{site.email ?? <Badge tone="warning">À renseigner</Badge>}</Row>
              <Row label="Horaires">{site.openingHours ?? <Badge tone="warning">À renseigner</Badge>}</Row>
            </dl>
            <p className="mt-4 text-xs text-muted">Renseignées via les variables NEXT_PUBLIC_CONTACT_* (voir .env.example). Édition depuis cette page : étape ultérieure.</p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
