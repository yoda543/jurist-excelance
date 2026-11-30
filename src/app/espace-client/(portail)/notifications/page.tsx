import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { markAllNotificationsReadAction } from "@/actions/notifications";
import { PageHeader } from "@/components/dashboard/page-header";
import { NotificationList } from "@/components/client/notification-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Notifications" };

export default async function ClientNotificationsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("id, title, body, link, read_at, created_at").order("created_at", { ascending: false }).limit(100);
  const items = data ?? [];
  const unread = items.filter((n) => !n.read_at).length;

  return (
    <>
      <PageHeader title="Notifications" description={unread ? `${unread} notification${unread > 1 ? "s" : ""} non lue${unread > 1 ? "s" : ""}.` : "Vous êtes à jour."}
        actions={unread > 0 ? <form action={markAllNotificationsReadAction}><Button type="submit" variant="outline" size="sm">Tout marquer comme lu</Button></form> : undefined} />
      <Card>
        {items.length === 0 ? <EmptyState icon={Bell} title="Aucune notification" description="Vous serez informé ici de l'avancement de vos dossiers, des nouveaux documents et des rendez-vous." /> : <NotificationList items={items} />}
      </Card>
    </>
  );
}
