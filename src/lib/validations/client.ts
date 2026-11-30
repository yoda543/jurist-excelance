import { z } from "zod";
import { SERVICE_CATEGORIES } from "@/content/services";
import { BIG_ITI_SUBCATEGORIES } from "@/content/big-iti";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "application/msword": "Word",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/vnd.ms-excel": "Excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel",
  "text/plain": "Texte",
};

export const CLIENT_DOCUMENT_TYPES = ["piece_identite", "justificatif", "contrat", "courrier", "formulaire", "autre"] as const;

export const registerDocumentSchema = z.object({
  caseId: z.string().uuid(),
  storagePath: z.string().min(10).max(400),
  name: z.string().trim().min(1).max(255),
  documentType: z.enum(CLIENT_DOCUMENT_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_UPLOAD_BYTES),
  mimeType: z.string().refine((m) => m in ALLOWED_UPLOAD_TYPES, "Type de fichier non autorisé"),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
});
export type RegisterDocumentInput = z.infer<typeof registerDocumentSchema>;

export const clientRequestSchema = z
  .object({
    requestType: z.enum(["information", "devis", "accompagnement", "rendez_vous"]),
    serviceCategory: z.enum(SERVICE_CATEGORIES, { message: "Sélectionnez une catégorie" }),
    bigItiSubcategory: z.enum(BIG_ITI_SUBCATEGORIES).optional().or(z.literal("")),
    preferredDate: z.string().optional().or(z.literal("")),
    preferredMode: z.enum(["presentiel", "visioconference", "telephone"]).optional(),
    message: z.string().trim().min(10, "10 caractères minimum").max(5000),
  })
  .superRefine((d, ctx) => {
    if (d.serviceCategory === "solutions_digitales" && !d.bigItiSubcategory) {
      ctx.addIssue({ code: "custom", path: ["bigItiSubcategory"], message: "Choisissez le domaine BIG ITI concerné" });
    }
    if (d.requestType === "rendez_vous") {
      const today = new Date().toISOString().slice(0, 10);
      if (!d.preferredDate || d.preferredDate < today) {
        ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "Choisissez une date à venir" });
      }
    }
  });
export type ClientRequestInput = z.infer<typeof clientRequestSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254),
});
