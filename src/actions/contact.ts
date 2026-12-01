"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validations/contact";
import { CATEGORY_LABELS } from "@/content/services";
import { getBigItiDomain } from "@/content/big-iti";
import type { ActionResult } from "./types";

export async function submitContactAction(input: z.input<typeof contactSchema>): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Veuillez corriger les champs signalés.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  // Champ piège rempli : on répond comme un succès sans rien enregistrer.
  if (parsed.data.website) return { ok: true, message: "Votre demande a bien été transmise." };

  if (!isSupabaseConfigured) {
    return {
      ok: false,
      message: "Le formulaire n'est pas encore relié à notre base de données. Merci de nous contacter par téléphone ou e-mail.",
    };
  }

  // Première barrière : 5 envois / 10 min par adresse IP (la base applique en plus ses propres limites)
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnue";
  if (!rateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60_000 }).ok) {
    return { ok: false, message: "Trop de tentatives. Veuillez patienter quelques minutes avant de renvoyer votre demande." };
  }

  const d = parsed.data;
  const isBigIti = d.serviceCategory === "solutions_digitales";
  const sub = isBigIti && d.bigItiSubcategory ? getBigItiDomain(d.bigItiSubcategory) : undefined;
  const serviceLabel = CATEGORY_LABELS[d.serviceCategory] + (sub ? ` — ${sub.formLabel}` : "");
  const supabase = await createClient();
  // Pas de .select() : les visiteurs ont le droit d'insérer mais pas de relire (RLS).
  const { error } = await supabase.from("leads").insert({
    full_name: d.fullName,
    email: d.email,
    phone: d.phone || null,
    client_type: d.clientType,
    company_name: d.clientType === "entreprise" ? d.companyName || null : null,
    service_interest: serviceLabel,
    entity: isBigIti ? "big_iti" : "juris_excellence",
    service_category: d.serviceCategory,
    big_iti_subcategory: sub?.key ?? null,
    message: d.message,
    request_type: d.requestType,
    preferred_date: d.requestType === "rendez_vous" ? d.preferredDate || null : null,
    preferred_mode: d.requestType === "rendez_vous" ? d.preferredMode ?? null : null,
  });

  if (error) {
    // P0001 : limites anti-abus de la base (doublon, trop de demandes) — message déjà rédigé pour l'utilisateur
    if (error.code === "P0001") return { ok: false, message: error.message };
    console.error("[contact] insertion prospect échouée", error.code, error.message);
    return { ok: false, message: "Votre demande n'a pas pu être enregistrée. Veuillez réessayer." };
  }

  return {
    ok: true,
    message:
      d.requestType === "rendez_vous"
        ? "Votre demande de rendez-vous a bien été transmise. Nous vous recontacterons pour confirmer le créneau."
        : isBigIti
          ? "Votre demande a bien été transmise à BIG ITI, notre entité technologique, qui vous recontactera."
          : "Votre demande a bien été transmise. Un membre de notre équipe vous recontactera.",
  };
}
