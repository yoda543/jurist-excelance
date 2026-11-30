import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ActionResult } from "@/actions/types";

/** Reporte les erreurs de validation serveur sur les champs du formulaire. */
export function applyServerErrors<T extends FieldValues>(result: ActionResult, setError: UseFormSetError<T>) {
  if (result.ok || !result.fieldErrors) return;
  for (const [field, messages] of Object.entries(result.fieldErrors)) {
    if (messages?.[0]) setError(field as Path<T>, { type: "server", message: messages[0] });
  }
}

/** Gère le cas d'une redirection lancée par une Server Action (NEXT_REDIRECT). */
export function isRedirectError(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}
