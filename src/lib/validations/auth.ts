import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254);

export const passwordSchema = z
  .string()
  .min(10, "10 caractères minimum")
  .max(72, "72 caractères maximum")
  .regex(/[a-z]/, "Au moins une lettre minuscule")
  .regex(/[A-Z]/, "Au moins une lettre majuscule")
  .regex(/[0-9]/, "Au moins un chiffre");

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+0-9 ().-]*$/, "Numéro de téléphone invalide");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Mot de passe requis").max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    clientType: z.enum(["particulier", "entreprise"]),
    firstName: z.string().trim().min(1, "Prénom requis").max(80),
    lastName: z.string().trim().min(1, "Nom requis").max(80),
    companyName: z.string().trim().max(160).optional().or(z.literal("")),
    phone: phoneSchema.optional().or(z.literal("")),
    email,
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v, "Vous devez accepter les conditions"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas",
  })
  .refine((d) => d.clientType === "particulier" || (d.companyName ?? "").length > 1, {
    path: ["companyName"],
    message: "Raison sociale requise pour une entreprise",
  });
export type SignupInput = z.infer<typeof signupSchema>;

export const passwordChangeSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas",
  });
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
