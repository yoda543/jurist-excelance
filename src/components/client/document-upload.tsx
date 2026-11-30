"use client";

import { useRef, useState } from "react";
import { FileUp, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerUploadedDocumentAction } from "@/actions/client";
import { ALLOWED_UPLOAD_TYPES, CLIENT_DOCUMENT_TYPES, MAX_UPLOAD_BYTES } from "@/lib/validations/client";
import { DOCUMENT_TYPE } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/form-controls";
import { cn, formatFileSize } from "@/lib/utils";

type CaseOption = { id: string; reference: string; title: string };

function safeFileName(name: string) {
  const base = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-");
  return base.slice(-100) || "document";
}

/**
 * Dépôt direct dans le bucket privé (aucune limite de taille côté serveur web),
 * puis enregistrement de la fiche document par une action serveur contrôlée.
 */
export function DocumentUpload({ clientId, cases, defaultCaseId }: { clientId: string; cases: CaseOption[]; defaultCaseId?: string }) {
  const [caseId, setCaseId] = useState(defaultCaseId ?? (cases.length === 1 ? cases[0]!.id : ""));
  const [docType, setDocType] = useState<(typeof CLIENT_DOCUMENT_TYPES)[number]>("justificatif");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  if (cases.length === 0) {
    return <p className="text-sm text-muted">Le dépôt de documents sera possible dès qu&apos;un dossier aura été ouvert à votre nom.</p>;
  }

  const pick = (f: File | undefined | null) => {
    setError(null);
    if (!f) return;
    if (!(f.type in ALLOWED_UPLOAD_TYPES)) return setError("Format non accepté. Formats autorisés : PDF, images (JPEG, PNG, WebP), Word, Excel, texte.");
    if (f.size > MAX_UPLOAD_BYTES) return setError(`Fichier trop volumineux (${formatFileSize(f.size)}). Taille maximale : 25 Mo.`);
    setFile(f);
  };

  const submit = async () => {
    if (!caseId) return setError("Choisissez le dossier concerné.");
    if (!file) return setError("Choisissez un fichier.");
    setBusy(true);
    setError(null);
    try {
      const path = `${clientId}/${caseId}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
      const supabase = createClient();
      const { error: upErr } = await supabase.storage.from("documents").upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) {
        setError("Le transfert du fichier a échoué. Vérifiez votre connexion et réessayez.");
        return;
      }
      const res = await registerUploadedDocumentAction({
        caseId, storagePath: path, name: file.name.slice(0, 255), documentType: docType,
        sizeBytes: file.size, mimeType: file.type, description,
      });
      if (res.ok) {
        toast.success(res.message);
        setFile(null);
        setDescription("");
        if (input.current) input.current.value = "";
      } else {
        setError(res.message);
      }
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="up-case" label="Dossier concerné" required>
          <Select id="up-case" value={caseId} onChange={(e) => setCaseId(e.target.value)}>
            <option value="" disabled>Sélectionnez…</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.reference} — {c.title}</option>)}
          </Select>
        </Field>
        <Field id="up-type" label="Type de document" required>
          <Select id="up-type" value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)}>
            {CLIENT_DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{DOCUMENT_TYPE[t]}</option>)}
          </Select>
        </Field>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
        className={cn("rounded-lg border-2 border-dashed p-6 text-center transition-colors", drag ? "border-gold bg-gold-50" : "border-navy/15 bg-ivory/60")}
      >
        {file ? (
          <div className="flex items-center justify-between gap-4 text-left">
            <div className="flex min-w-0 items-center gap-3">
              <FileUp className="size-6 shrink-0 text-gold-700" aria-hidden />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-navy">{file.name}</p>
                <p className="text-xs text-muted">{formatFileSize(file.size)} · {ALLOWED_UPLOAD_TYPES[file.type]}</p>
              </div>
            </div>
            <button type="button" onClick={() => { setFile(null); if (input.current) input.current.value = ""; }} className="grid size-9 shrink-0 place-items-center rounded-md text-muted hover:bg-navy/5 hover:text-navy" aria-label="Retirer le fichier">
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <label htmlFor="up-file" className="flex cursor-pointer flex-col items-center gap-2">
            <UploadCloud className="size-8 text-gold-700" aria-hidden />
            <span className="text-sm font-medium text-navy">Glissez un fichier ici ou cliquez pour parcourir</span>
            <span className="text-xs text-muted">PDF, images, Word, Excel — 25 Mo maximum</span>
          </label>
        )}
        <input ref={input} id="up-file" type="file" className="sr-only" accept={Object.keys(ALLOWED_UPLOAD_TYPES).join(",")} onChange={(e) => pick(e.target.files?.[0])} />
      </div>

      <Field id="up-desc" label="Commentaire (facultatif)">
        <Textarea id="up-desc" rows={2} className="min-h-0" value={description} maxLength={1000} onChange={(e) => setDescription(e.target.value)} />
      </Field>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      <Button type="button" onClick={submit} loading={busy} disabled={!file}>Déposer le document</Button>
      <p className="text-xs text-muted">Les documents déposés sont stockés dans un espace privé et visibles uniquement par vous et l&apos;équipe en charge de votre dossier.</p>
    </div>
  );
}
