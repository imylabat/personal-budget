import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, EXPENSE_CATEGORIES, useBudget, usd, fmtDate, type Category, type Transaction } from "@/lib/budget-store";
import { monthsIn } from "@/lib/calculations";
import { MonthSelect } from "@/components/month-select";
import { ConfirmDelete } from "@/components/confirm-delete";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — Personal Budget" },
      { name: "description", content: "Add, edit and filter your income and expenses." },
      { property: "og:title", content: "Transactions — Personal Budget" },
      { property: "og:description", content: "Add, edit and filter your income and expenses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Transactions,
});

const empty = (): Transaction => ({ id: "", type: "expense", date: "2026-12-15", amount: 0, category: "Groceries", note: "" });

function Transactions() {
  const { transactions, setData } = useBudget();
  const [filter, setFilter] = useState<string>("All");
  const [month, setMonth] = useState("All");
  const [editing, setEditingRaw] = useState<Transaction | null>(null);
  const [error, setError] = useState("");
  const setEditing = (t: Transaction | null) => { setEditingRaw(t); setError(""); };

  const list = transactions.filter((t) => (filter === "All" || t.category === filter) && (month === "All" || t.date.startsWith(month))).sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!editing) return;
    if (!(editing.amount > 0)) return setError("Amount must be a positive number.");
    if (!editing.date) return setError("Date is required.");
    const tx = { ...editing, category: editing.type === "income" ? ("Income" as const) : editing.category };
    setData((d) => ({
      ...d,
      transactions: tx.id ? d.transactions.map((t) => (t.id === tx.id ? tx : t)) : [...d.transactions, { ...tx, id: crypto.randomUUID() }],
    }));
    setEditing(null);
  };
  const remove = (id: string) => setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <div className="flex gap-2">
          <MonthSelect value={month} onChange={setMonth} months={monthsIn(transactions.map((t) => t.date))} allowAll />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40" aria-label="Filter by category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={() => setEditing(empty())}><Plus className="h-4 w-4" /> Add</Button>
        </div>
      </div>
      <Card>
        <CardContent className="divide-y p-0">
          {list.length === 0 && <p className="p-6 text-sm text-muted-foreground">No transactions.</p>}
          {list.map((t) => (
            <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-medium">{t.note || t.category}</p>
                <p className="text-sm text-muted-foreground">{fmtDate(t.date)} · {t.category}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className={`mr-2 font-semibold tabular-nums ${t.type === "income" ? "text-primary" : "text-foreground"}`}>
                  {t.type === "income" ? "+" : "−"}{usd(t.amount)}
                </span>
                <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setEditing(t)}><Pencil className="h-4 w-4" /></Button>
                <ConfirmDelete title="Delete this transaction?" onConfirm={() => remove(t.id)}>
                  <Button size="icon" variant="ghost" aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                </ConfirmDelete>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Edit transaction" : "Add transaction"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Type">
                {(["expense", "income"] as const).map((ty) => (
                  <Button key={ty} type="button" variant={editing.type === ty ? "default" : "outline"}
                    onClick={() => setEditing({ ...editing, type: ty, category: ty === "income" ? "Income" : editing.category === "Income" ? "Groceries" : editing.category })}>
                    {ty === "income" ? "Income" : "Expense"}
                  </Button>
                ))}
              </div>
              {editing.type === "expense" && (
                <div className="grid gap-2">
                  <Label>Category</Label>
                  <Select value={editing.category} onValueChange={(v) => setEditingRaw({ ...editing, category: v as Category })}>
                    <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                    <SelectContent>{EXPENSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2"><Label htmlFor="amt">Amount (USD)</Label>
                  <Input id="amt" type="number" min="0" step="0.01" value={editing.amount || ""} onChange={(e) => setEditingRaw({ ...editing, amount: parseFloat(e.target.value) || 0 })} /></div>
                <div className="grid gap-2"><Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={editing.date} onChange={(e) => setEditingRaw({ ...editing, date: e.target.value })} /></div>
              </div>
              <div className="grid gap-2"><Label htmlFor="note">Note</Label>
                <Input id="note" value={editing.note} onChange={(e) => setEditingRaw({ ...editing, note: e.target.value })} /></div>
            </div>
          )}
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
