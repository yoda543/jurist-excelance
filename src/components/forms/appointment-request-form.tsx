"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { requestAppointmentAction } from "@/actions/profile";
import { appointmentRequestSchema, type AppointmentRequestInput } from "@/lib/validations/profile";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { applyServerErrors } from "./use-server-errors";

export function AppointmentRequestForm() {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<AppointmentRequestInput>({
    resolver: zodResolver(appointmentRequestSchema),
    defaultValues: { mode: "presentiel" },
  });

  const onSubmit = async (values: AppointmentRequestInput) => {
    try {
      const result = await requestAppointmentAction(values);
      if (result.ok) {
        toast.success(result.message);
        reset({ mode: "presentiel", subject: "", scheduledAt: "", notes: "" });
      } else {
        applyServerErrors(result, setError);
        toast.error(result.message);
      }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field id="subject" label="Objet" required error={errors.subject?.message}>
        <Input id="subject" aria-invalid={!!errors.subject} {...register("subject")} />
      </Field>
      <Field id="mode" label="Modalité" error={errors.mode?.message}>
        <Select id="mode" {...register("mode")}>
          <option value="presentiel">À nos bureaux</option>
          <option value="visioconference">Visioconférence</option>
          <option value="telephone">Téléphone</option>
        </Select>
      </Field>
      <Field id="scheduledAt" label="Date et heure souhaitées" required error={errors.scheduledAt?.message} hint="Heure d'Abidjan (GMT). Le cabinet confirmera ou proposera un autre créneau.">
        <Input id="scheduledAt" type="datetime-local" aria-invalid={!!errors.scheduledAt} {...register("scheduledAt")} />
      </Field>
      <Field id="notes" label="Précisions" error={errors.notes?.message}>
        <Textarea id="notes" rows={4} {...register("notes")} />
      </Field>
      <Button type="submit" loading={isSubmitting} className="w-full">Envoyer la demande</Button>
    </form>
  );
}
