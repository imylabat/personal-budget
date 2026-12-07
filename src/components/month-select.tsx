import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const DEFAULT_MONTH = "2026-12";
export const monthLabel = (m: string) => new Date(m + "-01T00:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" });

export function MonthSelect({ value, onChange, months, allowAll }: { value: string; onChange: (v: string) => void; months: string[]; allowAll?: boolean }) {
  const opts = months.includes(value) || value === "All" ? months : [value, ...months];
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-44" aria-label="Month"><SelectValue /></SelectTrigger>
      <SelectContent>
        {allowAll && <SelectItem value="All">All months</SelectItem>}
        {opts.map((m) => <SelectItem key={m} value={m}>{monthLabel(m)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
