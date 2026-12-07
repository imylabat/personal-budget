import { describe, expect, it } from "vitest";
import { budgetProgress, effectiveBillStatus, monthlyTotals, spendingByCategory, type TxLike } from "@/lib/calculations";

const txs: TxLike[] = [
  { type: "income", date: "2026-12-01", amount: 1000, category: "Income" },
  { type: "expense", date: "2026-12-02", amount: 300, category: "Rent" },
  { type: "expense", date: "2026-12-03", amount: 50, category: "Groceries" },
  { type: "expense", date: "2026-12-04", amount: 25, category: "Groceries" },
  { type: "expense", date: "2026-11-30", amount: 999, category: "Rent" },
  { type: "income", date: "2026-11-15", amount: 500, category: "Income" },
];

describe("monthlyTotals", () => {
  it("sums only the given month and computes balance", () => {
    expect(monthlyTotals(txs, "2026-12")).toEqual({ income: 1000, expenses: 375, balance: 625 });
  });
});

describe("spendingByCategory", () => {
  it("groups expenses by category for the month", () => {
    expect(spendingByCategory(txs, "2026-12")).toEqual({ Rent: 300, Groceries: 75 });
  });
});

describe("budgetProgress", () => {
  it("is ok at 50%", () => expect(budgetProgress(50, 100).state).toBe("ok"));
  it("is near at 90%", () => expect(budgetProgress(90, 100).state).toBe("near"));
  it("is over at 110%", () => expect(budgetProgress(110, 100)).toEqual({ percent: 110, state: "over" }));
});

describe("effectiveBillStatus", () => {
  const today = "2026-12-07";
  it("is Paid for a paid bill even if past due", () => expect(effectiveBillStatus({ status: "Paid", dueDate: "2026-12-01" }, today)).toBe("Paid"));
  it("is Overdue for an unpaid past-due bill", () => expect(effectiveBillStatus({ status: "Due Soon", dueDate: "2026-12-06" }, today)).toBe("Overdue"));
  it("is Due Soon for an unpaid bill due within 7 days", () => expect(effectiveBillStatus({ status: "Planned", dueDate: "2026-12-14" }, today)).toBe("Due Soon"));
  it("is Planned otherwise", () => expect(effectiveBillStatus({ status: "Planned", dueDate: "2026-12-20" }, today)).toBe("Planned"));
});
