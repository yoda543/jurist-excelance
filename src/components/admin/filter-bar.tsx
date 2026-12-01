import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label, Select } from "@/components/ui/form-controls";

export type FilterField = { name: string; label: string; options: { value: string; label: string }[] };

/** Filtres en méthode GET : l'état reste dans l'URL (partageable, rechargeable). */
export function FilterBar({ action, fields, values }: { action: string; fields: FilterField[]; values: Record<string, string | undefined> }) {
  const active = fields.some((f) => values[f.name]);
  return (
    <form method="get" action={action} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-navy/10 bg-white p-4">
      {fields.map((f) => (
        <div key={f.name} className="min-w-44 flex-1">
          <Label htmlFor={`f-${f.name}`}>{f.label}</Label>
          <Select id={`f-${f.name}`} name={f.name} defaultValue={values[f.name] ?? ""}>
            <option value="">Tous</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </div>
      ))}
      <Button type="submit">Filtrer</Button>
      {active && <Link href={action} className="pb-3 text-sm text-muted underline underline-offset-4 hover:text-navy">Réinitialiser</Link>}
    </form>
  );
}

/** Valeur de paramètre d'URL restreinte à une liste autorisée. */
export function pick<T extends string>(value: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
}
