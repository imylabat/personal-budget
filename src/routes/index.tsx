import { createFileRoute } from "@tanstack/react-router";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { useBudget, usd, EXPENSE_CATEGORIES } from "@/lib/budget-store";
import { monthlyTotals, monthsIn, spendingByCategory } from "@/lib/calculations";
import { DEFAULT_MONTH, MonthSelect } from "@/components/month-select";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Personal Budget" },
      { name: "description", content: "Your income, expenses, balance and spending by category." },
      { property: "og:title", content: "Dashboard — Personal Budget" },
      { property: "og:description", content: "Your income, expenses, balance and spending by category." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Dashboard() {
  const { transactions } = useBudget();
  const [month, setMonth] = useState(DEFAULT_MONTH);
  const { income, expenses, balance } = monthlyTotals(transactions, month);
  const spend = spendingByCategory(transactions, month);
  const byCat = EXPENSE_CATEGORIES.map((c) => ({ name: c, value: Math.round((spend[c] ?? 0) * 100) / 100 })).filter((d) => d.value > 0);

  const stats = [
    { label: "Total income", value: income, icon: ArrowUpRight, cls: "text-primary" },
    { label: "Total expenses", value: expenses, icon: ArrowDownRight, cls: "text-destructive" },
    { label: "Balance", value: balance, icon: Wallet, cls: balance >= 0 ? "text-primary" : "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <MonthSelect value={month} onChange={setMonth} months={monthsIn(transactions.map((t) => t.date))} />
      </div>
      <p className="rounded-lg border border-primary/30 bg-accent px-4 py-2 text-sm text-accent-foreground">
        Showing sample data for December 2026 — add, edit or delete it to make it yours.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className={`mt-1 text-2xl font-semibold tabular-nums ${s.cls}`}>{usd(s.value)}</p>
              </div>
              <div className="rounded-full bg-accent p-2.5"><s.icon className={`h-5 w-5 ${s.cls}`} /></div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Spending by category</CardTitle></CardHeader>
        <CardContent className="h-80">
          {byCat.length === 0 ? (
            <p className="text-sm text-muted-foreground">No expenses yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={2}>
                  {byCat.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => usd(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
