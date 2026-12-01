import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

/** Tableau responsive : défilement horizontal maîtrisé sur mobile. */
export function DataTable<T extends { id: string | number }>({ columns, rows, empty, label = "Tableau" }: { columns: Column<T>[]; rows: T[]; empty: ReactNode; label?: string }) {
  if (rows.length === 0) return <>{empty}</>;
  return (
    <div className="relative overflow-x-auto" role="region" aria-label={`${label} (défilement horizontal possible)`} tabIndex={0}>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-navy/10 bg-ivory/60">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted", c.className)}>
                {c.header || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/[0.06]">
          {rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-ivory/50">
              {columns.map((c) => (
                <td key={c.key} className={cn("px-5 py-3.5 align-middle", c.className)}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
