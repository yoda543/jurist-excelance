import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryError } from "@/components/dashboard/query-error";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/feedback";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatFileSize } from "@/lib/utils";
import { DOCUMENT_TYPE } from "@/lib/labels";

export const metadata: Metadata = { title: "Mes documents" };

export default async function ClientDocumentsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_documents")
    .select("id, name, document_type, mime_type, size_bytes, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Mes documents" description="Documents mis à votre disposition par le cabinet. Les liens de téléchargement sont sécurisés et temporaires." />
      <Card>
        {error ? <QueryError what="vos documents" /> : (
          <DataTable
            rows={data ?? []}
            empty={<EmptyState icon={FileText} title="Aucun document" description="Les documents partagés par le cabinet apparaîtront ici." />}
            columns={[
              { key: "name", header: "Document", cell: (r) => <span className="font-medium text-navy">{r.name}</span> },
              { key: "type", header: "Type", cell: (r) => DOCUMENT_TYPE[r.document_type] },
              { key: "size", header: "Taille", cell: (r) => formatFileSize(r.size_bytes) },
              { key: "date", header: "Ajouté le", cell: (r) => formatDate(r.created_at) },
              {
                key: "dl", header: "", className: "text-right",
                cell: (r) => (
                  <a href={`/api/documents/${r.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold-700">
                    <Download className="size-4" aria-hidden /> Télécharger
                  </a>
                ),
              },
            ]}
          />
        )}
      </Card>
    </>
  );
}
