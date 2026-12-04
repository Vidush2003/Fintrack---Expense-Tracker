import { ArrowDownLeft, ArrowUpRight, TrendingUp, TrendingDown } from "lucide-react";
import { formatINR } from "../../utils/money";
import { Skeleton } from "../common/Skeleton";

export default function BalanceHero({ summary, loading }) {
  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12 rounded-2xl border border-hairline bg-paper p-6 sm:p-8">
        <div className="lg:col-span-7 space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const balance = summary?.balance ?? 0;
  const savingsRate = summary?.savingsRate ?? 0;
  const isPositive = balance >= 0;

  return (
    <section
      aria-label="Overall Financial Position"
      className="grid gap-6 lg:grid-cols-12 rounded-2xl border border-hairline bg-paper p-6 sm:p-8 shadow-xs"
    >
      {/* Dominant Net Position */}
      <div className="lg:col-span-7 flex flex-col justify-between gap-6 lg:border-r lg:border-hairline lg:pr-8">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Net Financial Position
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                savingsRate > 0
                  ? "bg-emerald-tint text-emerald-deep"
                  : savingsRate < 0
                    ? "bg-crimson-tint text-crimson-deep"
                    : "bg-subtle text-muted"
              }`}
            >
              {savingsRate >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {savingsRate}% savings rate
            </span>
          </div>

          <p
            className={`mt-3 font-money text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${
              isPositive ? "text-ink" : "text-crimson-deep"
            }`}
          >
            {formatINR(balance)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline pt-4 text-xs text-muted">
          <span>
            <strong className="font-semibold text-ink">
              {summary?.incomeTransactionCount ?? 0}
            </strong>{" "}
            income entries
          </span>
          <span>
            <strong className="font-semibold text-ink">
              {summary?.expenseTransactionCount ?? 0}
            </strong>{" "}
            expense entries
          </span>
          <span>All-time ledger balance</span>
        </div>
      </div>

      {/* Right Ledger Totals */}
      <div className="lg:col-span-5 flex flex-col justify-center divide-y divide-hairline">
        <div className="pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-tint text-emerald-deep">
              <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Income
              </p>
              <p className="text-xs text-muted">Cumulative inflows</p>
            </div>
          </div>
          <p className="font-money text-lg sm:text-xl font-bold text-emerald-deep">
            {formatINR(totalIncome)}
          </p>
        </div>

        <div className="pt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-crimson-tint text-crimson-deep">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Expenses
              </p>
              <p className="text-xs text-muted">Cumulative outflows</p>
            </div>
          </div>
          <p className="font-money text-lg sm:text-xl font-bold text-crimson-deep">
            {formatINR(totalExpenses)}
          </p>
        </div>
      </div>
    </section>
  );
}
