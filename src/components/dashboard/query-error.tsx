import { Alert } from "@/components/ui/feedback";

/** Affiché quand une requête Supabase échoue : on ne masque jamais une erreur par une liste vide. */
export function QueryError({ what }: { what: string }) {
  return (
    <div className="p-5">
      <Alert tone="danger" title={`Impossible de charger ${what}`}>
        Vérifiez la connexion à la base de données et l&apos;application des migrations, puis rechargez la page.
      </Alert>
    </div>
  );
}
