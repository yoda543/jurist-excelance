"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { submitClientRequestAction } from "@/actions/client";
import { clientRequestSchema, type ClientRequestInput } from "@/lib/validations/client";
import { REQUEST_TYPES } from "@/lib/validations/contact";
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from "@/content/services";
import { bigItiDomains } from "@/content/big-iti";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { applyServerErrors } from "@/components/forms/use-server-errors";

const radioCard = "flex cursor-pointer items-center gap-2 rounded-md border border-navy/15 bg-white px-3 py-2.5 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03]";

export function ClientRequestForm() {
  const defaults: Partial<ClientRequestInput> = { requestType: "devis", bigItiSubcategory: "", preferredMode: "presentiel" };
  const { register, handleSubmit, watch, reset, setError, formState: { errors, isSubmitting } } = useForm<ClientRequestInput>({
    resolver: zodResolver(clientRequestSchema),
    defaultValues: defaults,
  });
  const requestType = watch("requestType");
  const isBigIti = watch("serviceCategory") === "solutions_digitales";

  const onSubmit = async (values: ClientRequestInput) => {
    try {
      const res = await submitClientRequestAction(values);
      if (res.ok) { toast.success(res.message); reset(defaults); }
      else { applyServerErrors(res, setError); toast.error(res.message); }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-navy">Vous souhaitez</legend>
        <div className="grid grid-cols-2 gap-2">
          {REQUEST_TYPES.map((t) => (
            <label key={t.value} className={radioCard}><input type="radio" value={t.value} {...register("requestType")} className="accent-navy" />{t.label}</label>
          ))}
        </div>
      </fieldset>
      <Field id="cr-cat" label="Catégorie" required error={errors.serviceCategory?.message}>
        <Select id="cr-cat" defaultValue="" aria-invalid={!!errors.serviceCategory} {...register("serviceCategory")}>
          <option value="" disabled>Sélectionnez…</option>
          {SERVICE_CATEGORIES.map((c, i) => <option key={c} value={c}>{i + 1}. {CATEGORY_LABELS[c]}</option>)}
        </Select>
      </Field>
      {isBigIti && (
        <Field id="cr-sub" label="Domaine BIG ITI" required error={errors.bigItiSubcategory?.message} hint="Votre demande sera transmise à BIG ITI, entité technologique du groupe LBF DISTRIBUTION.">
          <Select id="cr-sub" aria-invalid={!!errors.bigItiSubcategory} {...register("bigItiSubcategory")}>
            <option value="">Sélectionnez…</option>
            {bigItiDomains.map((d) => <option key={d.key} value={d.key}>{d.formLabel}</option>)}
          </Select>
        </Field>
      )}
      {requestType === "rendez_vous" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="cr-date" label="Date souhaitée" required error={errors.preferredDate?.message}>
            <Input id="cr-date" type="date" min={new Date().toISOString().slice(0, 10)} {...register("preferredDate")} />
          </Field>
          <Field id="cr-mode" label="Modalité">
            <Select id="cr-mode" {...register("preferredMode")}>
              <option value="presentiel">À nos bureaux</option>
              <option value="visioconference">Visioconférence</option>
              <option value="telephone">Téléphone</option>
            </Select>
          </Field>
        </div>
      )}
      <Field id="cr-msg" label="Votre demande" required error={errors.message?.message}>
        <Textarea id="cr-msg" rows={5} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      <Button type="submit" loading={isSubmitting} className="w-full">Envoyer la demande</Button>
      <p className="text-xs text-muted">Vos coordonnées sont reprises automatiquement depuis votre profil.</p>
    </form>
  );
}
