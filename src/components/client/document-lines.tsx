import { formatCurrency } from "@/lib/utils";

type Item = { id: string; description: string; quantity: number; unit_price: number; amount: number };

/** Détail des lignes et totaux d'un devis ou d'une facture (FCFA). */
export function DocumentLines({ items, subtotal, taxRate, taxAmount, total }: { items: Item[]; subtotal: number; taxRate: number; taxAmount: number; total: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b border-navy/10 text-left text-xs uppercase tracking-wider text-muted">
            <th className="px-6 py-3 font-semibold">Désignation</th>
            <th className="px-3 py-3 text-right font-semibold">Qté</th>
            <th className="px-3 py-3 text-right font-semibold">Prix unitaire</th>
            <th className="px-6 py-3 text-right font-semibold">Montant</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/5">
          {items.map((i) => (
            <tr key={i.id}>
              <td className="px-6 py-3 text-anthracite">{i.description}</td>
              <td className="px-3 py-3 text-right tabular-nums">{Number(i.quantity)}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatCurrency(i.unit_price)}</td>
              <td className="px-6 py-3 text-right font-medium tabular-nums">{formatCurrency(i.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-navy/10 text-sm">
          <tr><td colSpan={3} className="px-6 py-2 text-right text-muted">Sous-total HT</td><td className="px-6 py-2 text-right tabular-nums">{formatCurrency(subtotal)}</td></tr>
          <tr><td colSpan={3} className="px-6 py-2 text-right text-muted">TVA ({Number(taxRate)} %)</td><td className="px-6 py-2 text-right tabular-nums">{formatCurrency(taxAmount)}</td></tr>
          <tr><td colSpan={3} className="px-6 py-3 text-right font-semibold text-navy">Total TTC</td><td className="px-6 py-3 text-right font-display text-xl text-navy tabular-nums">{formatCurrency(total)}</td></tr>
        </tfoot>
      </table>
    </div>
  );
}
