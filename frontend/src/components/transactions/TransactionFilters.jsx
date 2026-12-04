import { Search, X } from "lucide-react";

export default function TransactionFilters({
  search,
  onSearchChange,
  typeFilter,
  onTypeChange,
  month,
  onMonthChange,
  category,
  onCategoryChange,
  categories,
  sortBy,
  onSortChange,
  onClear,
}) {
  const hasActiveFilters = Boolean(search || typeFilter !== "all" || month || category);

  return (
    <div className="rounded-2xl border border-hairline bg-paper p-4 shadow-xs space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search transactions"
            placeholder="Search description or category..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-canvas pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-emerald-deep"
          />
        </div>

        {/* Type */}
        <select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
          className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink"
        >
          <option value="all">All types</option>
          <option value="income">Income only</option>
          <option value="expense">Expenses only</option>
        </select>

        {/* Month */}
        <input
          type="month"
          aria-label="Filter by month"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
          className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink"
        />

        {/* Category */}
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-hairline/70">
        <div className="flex items-center gap-2 text-xs text-muted">
          <label htmlFor="tx-sort" className="font-medium">
            Sort:
          </label>
          <select
            id="tx-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-md border border-hairline bg-canvas px-2 py-1 text-xs font-medium text-ink"
          >
            <option value="date-desc">Date (newest first)</option>
            <option value="date-asc">Date (oldest first)</option>
            <option value="amount-desc">Amount (highest first)</option>
            <option value="amount-asc">Amount (lowest first)</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-deep hover:underline cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
