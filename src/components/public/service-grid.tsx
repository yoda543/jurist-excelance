import type { ServiceItem } from "@/lib/services";

export function ServiceGrid({ items }: { items: ServiceItem[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <article key={s.title} className="bg-white p-8">
          <s.icon className="size-6 text-gold-700" aria-hidden />
          <h3 className="mt-5 text-2xl">{s.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{s.description}</p>
        </article>
      ))}
    </div>
  );
}
