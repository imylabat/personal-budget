import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const CATEGORIES = ["Income", "Rent", "Groceries", "Transport", "Subscriptions", "Utilities"] as const;
export type Category = (typeof CATEGORIES)[number];
export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c !== "Income");

export type Transaction = { id: string; type: "income" | "expense"; date: string; amount: number; category: Category; note: string };
export type StoredBillStatus = "Planned" | "Due Soon" | "Paid";
export type BillStatus = StoredBillStatus | "Overdue";
export const BILL_COLUMNS: BillStatus[] = ["Planned", "Due Soon", "Paid", "Overdue"];
export type Bill = { id: string; name: string; amount: number; dueDate: string; category: Category; status: StoredBillStatus };

type Data = { transactions: Transaction[]; budgets: Record<string, number>; bills: Bill[] };

const SEED: Data = {
  transactions: [
    { id: "t1", type: "income", date: "2026-12-01", amount: 4200, category: "Income", note: "Salary" },
    { id: "t2", type: "income", date: "2026-12-15", amount: 650, category: "Income", note: "Freelance project" },
    { id: "t3", type: "expense", date: "2026-12-01", amount: 1650, category: "Rent", note: "December rent" },
    { id: "t4", type: "expense", date: "2026-12-03", amount: 124.38, category: "Groceries", note: "Whole Foods" },
    { id: "t5", type: "expense", date: "2026-12-10", amount: 87.12, category: "Groceries", note: "Trader Joe's" },
    { id: "t6", type: "expense", date: "2026-12-05", amount: 127, category: "Transport", note: "Monthly transit pass" },
    { id: "t7", type: "expense", date: "2026-12-12", amount: 48.5, category: "Transport", note: "Gas" },
    { id: "t8", type: "expense", date: "2026-12-04", amount: 15.49, category: "Subscriptions", note: "Netflix" },
    { id: "t9", type: "expense", date: "2026-12-06", amount: 11.99, category: "Subscriptions", note: "Spotify" },
    { id: "t10", type: "expense", date: "2026-12-08", amount: 96.4, category: "Utilities", note: "Electricity" },
    { id: "t11", type: "expense", date: "2026-12-09", amount: 65, category: "Utilities", note: "Internet" },
  ],
  budgets: { Rent: 1650, Groceries: 450, Transport: 160, Subscriptions: 25, Utilities: 200 },
  bills: [
    { id: "b1", name: "Rent", amount: 1650, dueDate: "2026-12-01", category: "Rent", status: "Paid" },
    { id: "b2", name: "Electricity", amount: 96.4, dueDate: "2026-12-08", category: "Utilities", status: "Paid" },
    { id: "b3", name: "Water & Sewer", amount: 42.75, dueDate: "2026-12-05", category: "Utilities", status: "Planned" },
    { id: "b4", name: "Phone plan", amount: 55, dueDate: "2026-12-18", category: "Utilities", status: "Due Soon" },
    { id: "b5", name: "Adobe Creative Cloud", amount: 22.99, dueDate: "2026-12-20", category: "Subscriptions", status: "Due Soon" },
    { id: "b6", name: "Car insurance", amount: 138, dueDate: "2026-12-28", category: "Transport", status: "Planned" },
    { id: "b7", name: "iCloud storage", amount: 2.99, dueDate: "2026-12-30", category: "Subscriptions", status: "Planned" },
  ],
};

const KEY = "personal-budget:v1";
type Ctx = Data & { setData: (fn: (d: Data) => Data) => void };
const BudgetContext = createContext<Ctx | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [data, setState] = useState<Data>(SEED);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw) as Data);
    } catch { /* ignore corrupt storage */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(data));
  }, [data, loaded]);
  return <BudgetContext.Provider value={{ ...data, setData: setState }}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  const c = useContext(BudgetContext);
  if (!c) throw new Error("useBudget outside provider");
  return c;
}

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
