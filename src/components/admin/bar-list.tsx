/** Barres horizontales accessibles (valeurs textuelles lisibles par les lecteurs d'écran). */
export function BarList({ items, format = (n: number) => String(n), tone = "navy" }: { items: { label: string; value: number }[]; format?: (n: number) => string; tone?: "navy" | "gold" }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="text-sm text-muted">Aucune donnée pour le moment.</p>;
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-anthracite">{i.label}</span>
            <span className="font-medium tabular-nums text-navy">{format(i.value)}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy/8" aria-hidden>
            <div className={tone === "gold" ? "h-full rounded-full bg-gold" : "h-full rounded-full bg-navy"} style={{ width: `${Math.max(2, (i.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
