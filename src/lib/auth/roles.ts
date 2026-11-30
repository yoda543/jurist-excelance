import type { AppRole } from "@/types/database";

export const STAFF_ROLES = ["super_admin", "admin", "juriste", "assistant", "comptable"] as const satisfies readonly AppRole[];
export const ADMIN_ROLES = ["super_admin", "admin"] as const satisfies readonly AppRole[];
export const FINANCE_ROLES = ["super_admin", "admin", "comptable"] as const satisfies readonly AppRole[];
export const RECEPTION_ROLES = ["super_admin", "admin", "assistant", "juriste"] as const satisfies readonly AppRole[];

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super administrateur",
  admin: "Administrateur",
  juriste: "Juriste",
  assistant: "Assistant(e)",
  comptable: "Comptable",
  client: "Client",
};

export function isStaffRole(role: AppRole | null | undefined): boolean {
  return !!role && (STAFF_ROLES as readonly AppRole[]).includes(role);
}

export function isAdminRole(role: AppRole | null | undefined): boolean {
  return !!role && (ADMIN_ROLES as readonly AppRole[]).includes(role);
}

export function homeForRole(role: AppRole | null | undefined) {
  return isStaffRole(role) ? "/administration/dashboard" : "/espace-client/dashboard";
}
