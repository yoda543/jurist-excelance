import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { PasswordForm, ProfileForm } from "@/components/forms/profile-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentProfile } from "@/lib/auth/session";
import { CLIENT_TYPE } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ClientProfilePage() {
  const profile = (await getCurrentProfile())!; // garanti par le layout (requireRole)
  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("type, company_name, address, city")
    .eq("profile_id", profile.id)
    .maybeSingle();

  return (
    <>
      <PageHeader title="Mon profil" description="Vos informations personnelles et la sécurité de votre compte." />
      <div className="grid max-w-4xl gap-8">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Informations personnelles</CardTitle>
              <p className="mt-1 text-sm text-muted">{profile.email}</p>
            </div>
            {client && <Badge tone="gold">{CLIENT_TYPE[client.type]}{client.company_name ? ` · ${client.company_name}` : ""}</Badge>}
          </CardHeader>
          <CardBody>
            <ProfileForm
              showAddress={!!client}
              defaults={{
                firstName: profile.first_name,
                lastName: profile.last_name,
                phone: profile.phone ?? "",
                address: client?.address ?? "",
                city: client?.city ?? "",
              }}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Mot de passe</CardTitle></CardHeader>
          <CardBody><PasswordForm /></CardBody>
        </Card>
      </div>
    </>
  );
}
