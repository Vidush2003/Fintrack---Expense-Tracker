import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { formatINR } from "../../utils/money";
import { MONTH_NAMES } from "../../utils/date";
import { Skeleton } from "../common/Skeleton";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-hairline bg-paper px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-ink">{item.name}</p>
      <p className="mt-0.5 font-money font-bold text-ink">{formatINR(item.amount)}</p>
      <p className="text-muted">{item.count} transactions</p>
    </div>
  );
}

export default function IncomeExpenseChart({ monthly, loading }) {
  if (loading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const hasData =
    (monthly?.monthlyIncome ?? 0) > 0 || (monthly?.monthlyExpenses ?? 0) > 0;

  if (!hasData) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-hairline text-xs text-muted">
        No income or expense activity recorded for{" "}
        {MONTH_NAMES[(monthly?.month ?? 1) - 1]} {monthly?.year}.
      </div>
    );
  }

  const data = [
    {
      name: "Income",
      amount: monthly?.monthlyIncome ?? 0,
      count: monthly?.incomeTransactionCount ?? 0,
      fill: "#0E6245",
    },
    {
      name: "Expenses",
      amount: monthly?.monthlyExpenses ?? 0,
      count: monthly?.expenseTransactionCount ?? 0,
      fill: "#B42318",
    },
  ];

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }} barSize={56}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E4DD" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#5E6470", fontSize: 12, fontWeight: 600 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={72}
            tick={{ fill: "#5E6470", fontSize: 11 }}
            tickFormatter={(v) => `₹${Math.round(v / 100).toLocaleString("en-IN")}`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F1EB" }} />
          <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
