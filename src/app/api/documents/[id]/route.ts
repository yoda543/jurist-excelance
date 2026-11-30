import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Téléchargement sécurisé : la ligne n'est lisible que si la RLS l'autorise
 * (équipe, ou client propriétaire d'un document visible). On génère alors une
 * URL signée de courte durée.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/documents/[id]">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Identifiant invalide" }, { status: 400 });

  if (!isSupabaseConfigured) return NextResponse.json({ error: "Service non configuré" }, { status: 503 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { data: doc } = await supabase
    .from("case_documents")
    .select("storage_path, name")
    .eq("id", id)
    .maybeSingle();
  if (!doc) return NextResponse.json({ error: "Document introuvable" }, { status: 404 });

  const { data, error } = await supabase.storage
    .from("case_documents")
    .createSignedUrl(doc.storage_path, 60, { download: doc.name });
  if (error || !data) return NextResponse.json({ error: "Fichier indisponible" }, { status: 404 });

  return NextResponse.redirect(data.signedUrl);
}
