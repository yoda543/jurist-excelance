"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { getCurrentClient } from "@/lib/data/client";
import { clientRequestSchema, registerDocumentSchema } from "@/lib/validations/client";
import { CATEGORY_LABELS } from "@/content/services";
import { getBigItiDomain } from "@/content/big-iti";
import { fullName } from "@/lib/utils";
import type { ActionResult } from "./types";

const NOT_CLIENT: ActionResult = { ok: false, message: "Session expirée. Veuillez vous reconnecter." };

/** Enregistre un document déjà déposé dans le Storage par le client. */
export async function registerUploadedDocumentAction(input: z.input<typeof registerDocumentSchema>): Promise<ActionResult> {
  const [profile, client] = await Promise.all([getCurrentProfile(), getCurrentClient()]);
  if (!profile || !client) return NOT_CLIENT;

  const parsed = registerDocumentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Informations du document invalides." };
  const d = parsed.data;

  // Le chemin doit appartenir au client et au dossier choisis
  if (!d.storagePath.startsWith(`${client.id}/${d.caseId}/`) || d.storagePath.includes("..")) {
    return { ok: false, message: "Emplacement de fichier invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("case_documents").insert({
    case_id: d.caseId,
    client_id: client.id,
    name: d.name,
    description: d.description || null,
    document_type: d.documentType,
    confidentiality: "client",
    storage_path: d.storagePath,
    mime_type: d.mimeType,
    size_bytes: d.sizeBytes,
    uploaded_by: profile.id,
  });
  if (error) {
    console.error("[documents] enregistrement échoué", error.code, error.message);
    return { ok: false, message: "Le document a été transféré mais n'a pas pu être enregistré. Contactez le cabinet." };
  }

  revalidatePath("/espace-client/documents");
  revalidatePath(`/espace-client/dossiers/${d.caseId}`);
  revalidatePath("/espace-client/dashboard");
  return { ok: true, message: "Document déposé. Le responsable de votre dossier en est informé." };
}

export async function respondToQuotationAction(quotationId: string, accept: boolean): Promise<ActionResult> {
  const client = await getCurrentClient();
  if (!client) return NOT_CLIENT;
  if (!z.string().uuid().safeParse(quotationId).success) return { ok: false, message: "Devis invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_quotation", { p_quotation: quotationId, p_accept: accept });
  if (error) return { ok: false, message: error.message || "La réponse n'a pas pu être enregistrée." };

  revalidatePath(`/espace-client/devis/${quotationId}`);
  revalidatePath("/espace-client/factures");
  return { ok: true, message: accept ? "Devis accepté. Nous revenons vers vous pour la suite." : "Devis refusé. Merci de votre réponse." };
}

export async function cancelAppointmentAction(appointmentId: string, reason?: string): Promise<ActionResult> {
  const client = await getCurrentClient();
  if (!client) return NOT_CLIENT;
  if (!z.string().uuid().safeParse(appointmentId).success) return { ok: false, message: "Rendez-vous invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_my_appointment", { p_appointment: appointmentId, p_reason: reason?.slice(0, 500) ?? null });
  if (error) return { ok: false, message: error.message || "L'annulation a échoué." };

  revalidatePath("/espace-client/rendez-vous");
  revalidatePath("/espace-client/dashboard");
  return { ok: true, message: "Rendez-vous annulé. Le cabinet en est informé." };
}

/** Nouvelle demande depuis l'espace client, rattachée automatiquement au compte. */
export async function submitClientRequestAction(input: z.input<typeof clientRequestSchema>): Promise<ActionResult> {
  const [profile, client] = await Promise.all([getCurrentProfile(), getCurrentClient()]);
  if (!profile || !client) return NOT_CLIENT;

  const parsed = clientRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Veuillez corriger les champs signalés.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;
  const isBigIti = d.serviceCategory === "solutions_digitales";
  const sub = isBigIti && d.bigItiSubcategory ? getBigItiDomain(d.bigItiSubcategory) : undefined;

  const supabase = await createClient();
  const { error } = await supabase.from("leads").insert({
    full_name: fullName(profile) || client.company_name || profile.email,
    email: profile.email,
    phone: profile.phone,
    client_type: client.type,
    company_name: client.company_name,
    message: d.message,
    request_type: d.requestType,
    entity: isBigIti ? "big_iti" : "juris_excellence",
    service_category: d.serviceCategory,
    big_iti_subcategory: sub?.key ?? null,
    service_interest: CATEGORY_LABELS[d.serviceCategory] + (sub ? ` — ${sub.formLabel}` : ""),
    preferred_date: d.requestType === "rendez_vous" ? d.preferredDate || null : null,
    preferred_mode: d.requestType === "rendez_vous" ? d.preferredMode ?? null : null,
    source: "espace_client",
    client_id: client.id,
  });
  if (error) {
    if (error.code === "P0001") return { ok: false, message: error.message };
    console.error("[demande client] insertion échouée", error.code, error.message);
    return { ok: false, message: "Votre demande n'a pas pu être enregistrée. Veuillez réessayer." };
  }

  revalidatePath("/espace-client/demandes");
  return {
    ok: true,
    message: isBigIti ? "Demande transmise à BIG ITI, qui vous recontactera." : "Demande transmise. Nous vous recontactons rapidement.",
  };
}
