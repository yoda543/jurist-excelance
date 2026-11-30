import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function getRecentNotifications(limit = 15) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, link, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}
