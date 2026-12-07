// Pure budget calculations: no React, dates passed in as ISO strings.
export type TxLike = { type: "income" | "expense"; date: string; amount: number; category: string };
export type BillLike = { status: "Planned" | "Due Soon" | "Paid"; dueDate: string };
export type EffectiveBillStatus = "Planned" | "Due Soon" | "Paid" | "Overdue";

const inMonth = (t: TxLike, month: string) => t.date.startsWith(month);

export function monthlyTotals(transactions: TxLike[], month: string) {
  let income = 0, expenses = 0;
  for (const t of transactions) {
    if (!inMonth(t, month)) continue;
    if (t.type === "income") income += t.amount; else expenses += t.amount;
  }
  return { income, expenses, balance: income - expenses };
}

export function spendingByCategory(transactions: TxLike[], month: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of transactions) {
    if (t.type !== "expense" || !inMonth(t, month)) continue;
    out[t.category] = (out[t.category] ?? 0) + t.amount;
  }
  return out;
}

export function budgetProgress(spent: number, limit: number): { percent: number; state: "ok" | "near" | "over" } {
  const percent = limit > 0 ? Math.round((spent / limit) * 10000) / 100 : 0;
  return { percent, state: percent > 100 ? "over" : percent >= 90 ? "near" : "ok" };
}

const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export function effectiveBillStatus(bill: BillLike, todayISO: string): EffectiveBillStatus {
  if (bill.status === "Paid") return "Paid";
  if (bill.dueDate < todayISO) return "Overdue";
  if (bill.status === "Due Soon" || bill.dueDate <= addDays(todayISO, 7)) return "Due Soon";
  return "Planned";
}

export function monthsIn(dates: string[]): string[] {
  return [...new Set(dates.map((d) => d.slice(0, 7)))].sort().reverse();
}
