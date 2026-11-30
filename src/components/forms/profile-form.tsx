"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { changePasswordAction, updateProfileAction } from "@/actions/profile";
import { profileSchema, type ProfileInput } from "@/lib/validations/profile";
import { passwordChangeSchema, type PasswordChangeInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { applyServerErrors } from "./use-server-errors";

export function ProfileForm({ defaults, showAddress }: { defaults: ProfileInput; showAddress: boolean }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting, isDirty }, reset } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaults,
  });

  const onSubmit = async (values: ProfileInput) => {
    try {
      const result = await updateProfileAction(values);
      if (result.ok) {
        toast.success(result.message);
        reset(values);
      } else {
        applyServerErrors(result, setError);
        toast.error(result.message);
      }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field id="firstName" label="Prénom" required error={errors.firstName?.message}>
        <Input id="firstName" autoComplete="given-name" aria-invalid={!!errors.firstName} {...register("firstName")} />
      </Field>
      <Field id="lastName" label="Nom" required error={errors.lastName?.message}>
        <Input id="lastName" autoComplete="family-name" aria-invalid={!!errors.lastName} {...register("lastName")} />
      </Field>
      <Field id="phone" label="Téléphone" error={errors.phone?.message}>
        <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      {showAddress && (
        <>
          <Field id="city" label="Ville" error={errors.city?.message}>
            <Input id="city" autoComplete="address-level2" {...register("city")} />
          </Field>
          <Field id="address" label="Adresse" error={errors.address?.message} className="sm:col-span-2">
            <Input id="address" autoComplete="street-address" {...register("address")} />
          </Field>
        </>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Enregistrer</Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<PasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
  });

  const onSubmit = async (values: PasswordChangeInput) => {
    try {
      const result = await changePasswordAction(values);
      if (result.ok) {
        toast.success(result.message);
        reset({ password: "", confirmPassword: "" });
      } else {
        applyServerErrors(result, setError);
        toast.error(result.message);
      }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field id="newPassword" label="Nouveau mot de passe" error={errors.password?.message} hint="10 caractères min., majuscule, minuscule et chiffre.">
        <Input id="newPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field id="confirmNewPassword" label="Confirmation" error={errors.confirmPassword?.message}>
        <Input id="confirmNewPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" variant="outline" loading={isSubmitting}>Modifier le mot de passe</Button>
      </div>
    </form>
  );
}
