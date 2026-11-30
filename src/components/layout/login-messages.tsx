import { Alert } from "@/components/ui/feedback";
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from "@/lib/env";

const MESSAGES: Record<string, string> = {
  lien_invalide: "Le lien utilisé est invalide ou a expiré. Veuillez vous reconnecter ou recommencer la procédure.",
  compte_inactif: "Votre compte est désactivé. Contactez le cabinet.",
};

export function LoginMessages({ error }: { error?: string }) {
  return (
    <div className="mb-6 space-y-3 empty:hidden">
      {!isSupabaseConfigured && <Alert tone="warning" title="Configuration requise">{SUPABASE_NOT_CONFIGURED_MESSAGE}</Alert>}
      {error && MESSAGES[error] && <Alert tone="danger">{MESSAGES[error]}</Alert>}
    </div>
  );
}
