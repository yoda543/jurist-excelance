import {
  BarChart3, Building2, CalendarDays, CreditCard, Wallet, FileSignature, FileText, FolderKanban,
  Bell, Boxes, ClipboardList, Handshake, LayoutDashboard, Receipt, Send, Settings, UserCircle, UserPlus, Users, UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "@/types/database";

export type NavItem = { href: string; label: string; icon: LucideIcon; roles?: readonly AppRole[] };
export type NavSection = { title?: string; items: NavItem[] };

const ADMINS = ["super_admin", "admin"] as const;
const FINANCE_VIEW = ["super_admin", "admin", "comptable"] as const;
const NOT_FINANCE = ["super_admin", "admin", "juriste", "assistant"] as const;

export const clientNav: NavSection[] = [
  {
    items: [
      { href: "/espace-client/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
      { href: "/espace-client/dossiers", label: "Mes dossiers", icon: FolderKanban },
      { href: "/espace-client/documents", label: "Mes documents", icon: FileText },
      { href: "/espace-client/factures", label: "Devis et factures", icon: Receipt },
      { href: "/espace-client/rendez-vous", label: "Rendez-vous", icon: CalendarDays },
      { href: "/espace-client/demandes", label: "Mes demandes", icon: Send },
      { href: "/espace-client/notifications", label: "Notifications", icon: Bell },
      { href: "/espace-client/profil", label: "Mon profil", icon: UserCircle },
    ],
  },
];

export const adminNav: NavSection[] = [
  { items: [{ href: "/administration/dashboard", label: "Tableau de bord", icon: LayoutDashboard }] },
  {
    title: "Relation client",
    items: [
      { href: "/administration/prospects", label: "Prospects", icon: UserPlus, roles: NOT_FINANCE },
      { href: "/administration/clients", label: "Clients", icon: Users },
      { href: "/administration/dossiers", label: "Dossiers", icon: FolderKanban },
      { href: "/administration/rendez-vous", label: "Rendez-vous", icon: CalendarDays },
    ],
  },
  {
    title: "Finances",
    items: [
      { href: "/administration/devis", label: "Devis", icon: FileSignature },
      { href: "/administration/factures", label: "Factures", icon: Receipt },
      { href: "/administration/paiements", label: "Paiements", icon: CreditCard },
      { href: "/administration/depenses", label: "Dépenses", icon: Wallet },
    ],
  },
  {
    title: "Cabinet",
    items: [
      { href: "/administration/suivi", label: "Suivi de l'équipe", icon: ClipboardList, roles: FINANCE_VIEW },
      { href: "/administration/employes", label: "Employés", icon: UsersRound, roles: ADMINS },
      { href: "/administration/services", label: "Services", icon: Boxes },
      { href: "/administration/partenaires", label: "Partenaires", icon: Handshake },
      { href: "/administration/rapports", label: "Statistiques", icon: BarChart3, roles: ADMINS },
      { href: "/administration/parametres", label: "Paramètres", icon: Settings, roles: ADMINS },
    ],
  },
];

export const zoneIcon = { client: UserCircle, admin: Building2 };
