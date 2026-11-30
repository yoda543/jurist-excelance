import "server-only";
import { createPublicClient } from "@/lib/supabase/public";

/** Partenaires publiés depuis l'administration (aucun partenaire fictif). */
export async function getPublishedPartners(limit?: number) {
  const supabase = createPublicClient();
  if (!supabase) return [];
  let q = supabase
    .from("partners")
    .select("id, name, category, description, website_url, logo_path")
    .eq("is_published", true)
    .order("sort_order")
    .order("name");
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) console.error("[partenaires]", error.message);
  return data ?? [];
}

/** Témoignages publiés — uniquement ceux dont le consentement a été recueilli (contrainte en base). */
export async function getPublishedTestimonials(limit = 6) {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author_name, author_title, content")
    .eq("is_published", true)
    .order("sort_order")
    .limit(limit);
  if (error) console.error("[témoignages]", error.message);
  return data ?? [];
}
