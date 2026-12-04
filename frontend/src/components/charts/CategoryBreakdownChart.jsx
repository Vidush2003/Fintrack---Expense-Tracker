import { formatINR } from "../../utils/money";
import { Skeleton } from "../common/Skeleton";

export default function CategoryBreakdownChart({ breakdown = [], totalExpenses = 0, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (!breakdown.length) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-hairline text-xs text-muted">
        No categorized expenses in this period.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {breakdown.map((item) => {
        const pct = totalExpenses > 0 ? Math.round((item.total / totalExpenses) * 100) : 0;
        return (
          <li key={item.category} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-ink truncate">{item.category}</span>
                <span className="text-xs text-muted shrink-0">
                  ({item.count} {item.count === 1 ? "entry" : "entries"})
                </span>
              </div>
              <div className="flex items-baseline gap-2.5 shrink-0">
                <span className="text-xs font-medium text-muted">{pct}%</span>
                <span className="font-money text-sm font-semibold text-ink">
                  {formatINR(item.total)}
                </span>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-ink transition-all duration-300"
                style={{ width: `${Math.max(pct, 2)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
