import type { Metadata } from "next";
import { Handshake } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { NextStepNote } from "@/components/dashboard/next-step-note";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Partenaires" };

export default async function AdminPartnersPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partners")
    .select("id, name, category, website_url, is_published, sort_order")
    .order("sort_order")
    .order("name");

  return (
    <>
      <PageHeader title="Partenaires" description="Partenaires affichés sur la page publique « Partenaires » lorsqu'ils sont publiés." />
      <Card>
        {error ? <QueryError what="les partenaires" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={Handshake} title="Aucun partenaire" description="La page publique affiche un message d'attente tant qu'aucun partenaire n'est publié." />}
            columns={[
              { key: "name", header: "Nom", cell: (r) => <span className="font-medium text-navy">{r.name}</span> },
              { key: "cat", header: "Catégorie", cell: (r) => r.category ?? "—" },
              { key: "web", header: "Site", cell: (r) => r.website_url ? <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-2">{new URL(r.website_url).hostname}</a> : "—" },
              { key: "order", header: "Ordre", cell: (r) => r.sort_order },
              { key: "pub", header: "Publication", cell: (r) => r.is_published ? <Badge tone="success">Publié</Badge> : <Badge>Masqué</Badge> },
            ]}
          />
        )}
      </Card>
      <NextStepNote>Ajout, édition, envoi de logo et gestion des actualités : étape « Contenus du site ».</NextStepNote>
    </>
  );
}
