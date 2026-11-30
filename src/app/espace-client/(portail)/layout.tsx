import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { NotificationBell } from "@/components/layout/notification-bell";
import { requireRole } from "@/lib/auth/session";
import { getRecentNotifications } from "@/lib/data/notifications";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { fullName } from "@/lib/utils";

export const metadata: Metadata = { title: { default: "Espace client", template: "%s · Espace client" }, robots: { index: false } };

export default async function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["client"], "/espace-client/connexion");
  const notifications = await getRecentNotifications();

  return (
    <DashboardShell zone="client" role={profile.role} userName={fullName(profile) || profile.email} roleLabel={ROLE_LABELS[profile.role]} topbar={<NotificationBell items={notifications} viewAllHref="/espace-client/notifications" />}>
      {children}
    </DashboardShell>
  );
}
