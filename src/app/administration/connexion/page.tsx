import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginMessages } from "@/components/layout/login-messages";
import { LoginForm } from "@/components/forms/login-form";
import { getCurrentProfile } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Connexion — Administration", robots: { index: false, follow: false } };

export default async function AdminLoginPage(props: PageProps<"/administration/connexion">) {
  const sp = await props.searchParams;
  const profile = await getCurrentProfile();
  if (profile?.is_active && isStaffRole(profile.role)) redirect("/administration/dashboard");

  return (
    <AuthLayout
      eyebrow="Administration"
      title="Accès équipe"
      intro="Espace réservé aux collaborateurs du cabinet."
      aside={<p className="font-display text-3xl leading-snug text-ivory">Application interne de gestion Juris-Excellence.</p>}
    >
      <LoginMessages error={typeof sp.error === "string" ? sp.error : undefined} />
      <LoginForm scope="admin" next={typeof sp.next === "string" ? sp.next : undefined} />
    </AuthLayout>
  );
}
