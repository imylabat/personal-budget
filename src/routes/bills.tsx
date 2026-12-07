import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRightLeft, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDelete } from "@/components/confirm-delete";
import { effectiveBillStatus } from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BILL_COLUMNS, EXPENSE_CATEGORIES, useBudget, usd, fmtDate, type Bill, type BillStatus, type Category } from "@/lib/budget-store";

export const Route = createFileRoute("/bills")({
  head: () => ({
    meta: [
      { title: "Bill Payment Pipeline — Personal Budget" },
      { name: "description", content: "Track bills from planned to paid on a kanban board." },
      { property: "og:title", content: "Bill Payment Pipeline — Personal Budget" },
      { property: "og:description", content: "Track bills from planned to paid on a kanban board." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Bills,
});

const DOT: Record<BillStatus, string> = { Planned: "bg-muted-foreground", "Due Soon": "bg-chart-4", Paid: "bg-primary", Overdue: "bg-destructive" };

function Bills() {
  const { bills, setData } = useBudget();
  const [over, setOver] = useState<BillStatus | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const move = (id: string, status: BillStatus) => {
    if (status === "Overdue") return;
    setData((d) => ({ ...d, bills: d.bills.map((b) => (b.id === id ? { ...b, status } : b)) }));
  };
  const [editing, setEditing] = useState<Bill | null>(null);
  const [error, setError] = useState("");
  const open = (b: Bill | null) => { setEditing(b); setError(""); };
  const save = () => {
    if (!editing) return;
    if (!editing.name.trim()) return setError("Name is required.");
    if (!(editing.amount > 0)) return setError("Amount must be a positive number.");
    if (!editing.dueDate) return setError("Due date is required.");
    const bill = { ...editing, name: editing.name.trim() };
    setData((d) => ({ ...d, bills: bill.id ? d.bills.map((b) => (b.id === bill.id ? bill : b)) : [...d.bills, { ...bill, id: crypto.randomUUID() }] }));
    setEditing(null);
  };
  const remove = (id: string) => setData((d) => ({ ...d, bills: d.bills.filter((b) => b.id !== id) }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Bill Payment Pipeline</h1>
        <Button onClick={() => open({ id: "", name: "", amount: 0, dueDate: today, category: "Utilities", status: "Planned" })}><Plus className="h-4 w-4" /> Add Bill</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {BILL_COLUMNS.map((col) => {
          const items = bills.filter((b) => effectiveBillStatus(b, today) === col);
          return (
            <section key={col} aria-label={col} data-testid={`column-${col}`}
              onDragOver={(e) => { e.preventDefault(); setOver(col); }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) move(id, col); setOver(null); }}
              className={`flex min-h-48 flex-col gap-3 rounded-xl border bg-muted/50 p-3 transition-colors ${over === col ? "border-primary bg-accent" : ""}`}>
              <header className="flex items-center justify-between px-1">
                <h2 className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2 w-2 rounded-full ${DOT[col]}`} />{col}</h2>
                <span className="text-xs text-muted-foreground tabular-nums">{usd(items.reduce((s, b) => s + b.amount, 0))}</span>
              </header>
              {items.map((b) => (
                <article key={b.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", b.id)}
                  className="cursor-grab rounded-lg border bg-card p-3 shadow-xs active:cursor-grabbing">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                    <div className="flex min-w-0 items-center gap-1">
                      <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <h3 className="truncate font-medium">{b.name}</h3>
                    </div>
                    <span className="font-semibold tabular-nums">{usd(b.amount)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="min-w-0 text-xs text-muted-foreground">
                      Due {fmtDate(b.dueDate)} <Badge variant="secondary" className="ml-1">{b.category}</Badge>
                    </div>
                    <div className="flex shrink-0">
                    <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Edit ${b.name}`} onClick={() => open(b)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <ConfirmDelete title={`Delete ${b.name}?`} onConfirm={() => remove(b.id)}>
                      <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Delete ${b.name}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </ConfirmDelete>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label={`Move ${b.name}`}><ArrowRightLeft className="h-3.5 w-3.5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Move to</DropdownMenuLabel>
                        {BILL_COLUMNS.filter((c) => c !== col && c !== "Overdue").map((c) => (
                          <DropdownMenuItem key={c} onSelect={() => move(b.id, c)}>{c}</DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    </div>
                  </div>
                </article>
              ))}
              {items.length === 0 && <p className="px-1 text-xs text-muted-foreground">Drop bills here</p>}
            </section>
          );
        })}
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Edit bill" : "Add bill"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4">
              <div className="grid gap-2"><Label htmlFor="bname">Name</Label>
                <Input id="bname" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2"><Label htmlFor="bamt">Amount (USD)</Label>
                  <Input id="bamt" type="number" min="0" step="0.01" value={editing.amount || ""} onChange={(e) => setEditing({ ...editing, amount: parseFloat(e.target.value) || 0 })} /></div>
                <div className="grid gap-2"><Label htmlFor="bdate">Due date</Label>
                  <Input id="bdate" type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} /></div>
              </div>
              <div className="grid gap-2"><Label>Category</Label>
                <Select value={editing.category} onValueChange={(v) => setEditing({ ...editing, category: v as Category })}>
                  <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                  <SelectContent>{EXPENSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select></div>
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
