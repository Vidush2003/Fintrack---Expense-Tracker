import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2, Receipt } from "lucide-react";
import { formatINR } from "../../utils/money";
import { formatDate } from "../../utils/date";
import { Skeleton } from "../common/Skeleton";
import EmptyState from "../common/EmptyState";

export default function TransactionLedger({ items, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-hairline bg-paper p-6 space-y-3">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={Receipt}
        title="No matching transactions"
        description="Try clearing your filters or record a new income or expense entry."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-paper shadow-xs">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-hairline bg-subtle/50 text-[11px] font-bold uppercase tracking-wider text-muted">
              <th className="px-5 py-3.5">Entry</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5 text-right">Amount</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline text-sm">
            {items.map((tx) => {
              const isIncome = tx.type === "income";
              return (
                <tr
                  key={`${tx.type}-${tx.id}`}
                  className="hover:bg-subtle/35 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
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
                      <div>
                        <p className="font-semibold text-ink">
                          {tx.description || tx.category}
                        </p>
                        <p className="text-xs text-muted capitalize">{tx.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded-md border border-hairline bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-muted whitespace-nowrap">
                    {formatDate(tx.date)}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-right font-money font-bold whitespace-nowrap ${
                      isIncome ? "text-emerald-deep" : "text-crimson-deep"
                    }`}
                  >
                    {isIncome ? "+" : "−"}
                    {formatINR(tx.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        aria-label={`Edit ${tx.category}`}
                        className="rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        aria-label={`Delete ${tx.category}`}
                        className="rounded-lg p-1.5 text-muted hover:bg-crimson-tint hover:text-crimson-deep transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <ul className="md:hidden divide-y divide-hairline">
        {items.map((tx) => {
          const isIncome = tx.type === "income";
          return (
            <li key={`${tx.type}-${tx.id}`} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isIncome
                        ? "bg-emerald-tint text-emerald-deep"
                        : "bg-crimson-tint text-crimson-deep"
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-muted">
                      {tx.category} · {formatDate(tx.date)}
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
              </div>
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  className="text-xs font-semibold text-ink hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx)}
                  className="text-xs font-semibold text-crimson-deep hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
