import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { EXPENSE_CATEGORIES, useBudget, usd } from "@/lib/budget-store";
import { budgetProgress, monthsIn, spendingByCategory } from "@/lib/calculations";
import { DEFAULT_MONTH, MonthSelect, monthLabel } from "@/components/month-select";

export const Route = createFileRoute("/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — Personal Budget" },
      { name: "description", content: "Monthly spending limits per category." },
      { property: "og:title", content: "Budgets — Personal Budget" },
      { property: "og:description", content: "Monthly spending limits per category." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Budgets,
});

function Budgets() {
  const { budgets, transactions, setData } = useBudget();
  const [month, setMonth] = useState(DEFAULT_MONTH);
  const spend = spendingByCategory(transactions, month);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Budgets</h1>
          <p className="text-sm text-muted-foreground">Monthly limits for {monthLabel(month)}</p>
        </div>
        <MonthSelect value={month} onChange={setMonth} months={monthsIn(transactions.map((t) => t.date))} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {EXPENSE_CATEGORIES.map((c) => {
          const limit = budgets[c] ?? 0;
          const spent = spend[c] ?? 0;
          const { percent, state } = budgetProgress(spent, limit);
          const over = state === "over";
          const near = state === "near";
          const pct = Math.min(100, percent);
          return (
            <Card key={c} className={over ? "border-destructive" : near ? "border-warning" : ""}>
              <CardContent className="space-y-3 p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <h2 className="truncate font-medium">{c}</h2>
                  <label className="flex items-center gap-1 text-sm text-muted-foreground">
                    Limit $
                    <Input aria-label={`${c} limit`} type="number" min="0" className="h-8 w-24" value={limit || ""}
                      onChange={(e) => { const v = parseFloat(e.target.value) || 0; setData((d) => ({ ...d, budgets: { ...d.budgets, [c]: v } })); }} />
                  </label>
                </div>
                <Progress value={pct} className={over ? "[&>div]:bg-destructive" : near ? "[&>div]:bg-warning" : ""} />
                <div className="flex justify-between text-sm">
                  <span className="tabular-nums">{usd(spent)} spent</span>
                  <span className="text-muted-foreground tabular-nums">{limit > 0 ? `${usd(Math.max(0, limit - spent))} left` : "No limit set"}</span>
                </div>
                {near && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-warning">
                    <AlertTriangle className="h-4 w-4" /> Near limit
                  </p>
                )}
                {over && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                    <AlertTriangle className="h-4 w-4" /> Over budget by {usd(spent - limit)}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
