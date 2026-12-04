import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, ArrowRight, Receipt } from "lucide-react";
import { formatINR } from "../../utils/money";
import { formatDate } from "../../utils/date";
import { Skeleton } from "../common/Skeleton";
import EmptyState from "../common/EmptyState";
import Button from "../common/Button";

export default function RecentLedger({ items, loading }) {
  return (
    <section
      aria-label="Recent Transactions"
      className="rounded-2xl border border-hairline bg-paper p-6 shadow-xs"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-ink">Recent Activity</h2>
          <p className="text-xs text-muted">Latest income and expense entries</p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
        >
          View full ledger
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Record your first income or expense to populate your financial ledger."
          action={
            <Link to="/transactions/new">
              <Button variant="accent" size="sm">
                Record first entry
              </Button>
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-hairline">
          {items.map((tx) => {
            const isIncome = tx.type === "income";
            return (
              <li
                key={`${tx.type}-${tx.id}`}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isIncome
                        ? "bg-emerald-tint text-emerald-deep"
                        : "bg-crimson-tint text-crimson-deep"
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-muted">
                      <span className="font-medium text-ink/75">{tx.category}</span> ·{" "}
                      {formatDate(tx.date)}
                    </p>
                  </div>
                </div>

                <p
                  className={`font-money text-sm font-bold shrink-0 ${
                    isIncome ? "text-emerald-deep" : "text-crimson-deep"
                  }`}
                >
                  {isIncome ? "+" : "−"}
                  {formatINR(tx.amount)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
