import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { NotificationBell } from "@/components/layout/notification-bell";
import { requireRole } from "@/lib/auth/session";
import { getRecentNotifications } from "@/lib/data/notifications";
import { ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import { fullName } from "@/lib/utils";

export const metadata: Metadata = { title: { default: "Administration", template: "%s · Administration" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(STAFF_ROLES, "/administration/connexion");
  const notifications = await getRecentNotifications();

  return (
    <DashboardShell zone="admin" role={profile.role} userName={fullName(profile) || profile.email} roleLabel={ROLE_LABELS[profile.role]} topbar={<NotificationBell items={notifications} viewAllHref="/administration/dashboard" />}>
      {children}
    </DashboardShell>
  );
}
