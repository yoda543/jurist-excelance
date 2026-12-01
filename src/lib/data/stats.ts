import "server-only";
import { createClient } from "@/lib/supabase/server";

const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** Statistiques calculées à partir des données réelles ; la RLS limite ce que chaque rôle peut agréger. */
export async function getStats() {
  const supabase = await createClient();
  const since = new Date();
  since.setMonth(since.getMonth() - 5, 1);
  since.setHours(0, 0, 0, 0);

  const [leads, quotations, invoices, expenses, cases, clients] = await Promise.all([
    supabase.from("leads").select("entity, service_category, big_iti_subcategory, status, created_at").gte("created_at", since.toISOString()).limit(5000),
    supabase.from("quotations").select("status, total").limit(5000),
    supabase.from("invoices").select("status, total, amount_paid").limit(5000),
    supabase.from("expenses").select("status, amount").limit(5000),
    supabase.from("cases").select("status").limit(5000),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("status", "actif"),
  ]);

  const count = <T,>(rows: T[] | null, key: (r: T) => string) => {
    const m = new Map<string, number>();
    for (const r of rows ?? []) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return m;
  };

  // Demandes par mois (6 derniers mois, y compris les mois sans demande)
  const byMonth: { label: string; value: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    const value = (leads.data ?? []).filter((l) => { const c = new Date(l.created_at); return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth(); }).length;
    byMonth.push({ label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, value });
  }

  const issued = (invoices.data ?? []).filter((i) => !["brouillon", "annulee"].includes(i.status));
  const sum = <T,>(rows: T[], f: (r: T) => number) => rows.reduce((s, r) => s + f(r), 0);

  return {
    error: [leads, quotations, invoices, expenses, cases].some((r) => r.error),
    leadsTotal: leads.data?.length ?? 0,
    leadsByEntity: count(leads.data, (l) => l.entity),
    leadsByCategory: count(leads.data, (l) => l.service_category ?? "autre"),
    leadsBySubcategory: count((leads.data ?? []).filter((l) => l.entity === "big_iti"), (l) => l.big_iti_subcategory ?? "autre"),
    leadsByStatus: count(leads.data, (l) => l.status),
    byMonth,
    quotationsByStatus: count(quotations.data, (q) => q.status),
    quotationsAmountByStatus: (() => { const m = new Map<string, number>(); for (const q of quotations.data ?? []) m.set(q.status, (m.get(q.status) ?? 0) + Number(q.total)); return m; })(),
    invoicesIssued: sum(issued, (i) => Number(i.total)),
    invoicesPaid: sum(issued, (i) => Number(i.amount_paid)),
    invoicesCount: issued.length,
    expensesPaid: sum((expenses.data ?? []).filter((e) => e.status === "payee"), (e) => Number(e.amount)),
    casesByStatus: count(cases.data, (c) => c.status),
    activeClients: clients.count ?? 0,
  };
}
