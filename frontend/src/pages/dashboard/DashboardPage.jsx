import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../hooks/useDashboard";
import { MONTH_NAMES } from "../../utils/date";
import { formatINR } from "../../utils/money";
import BalanceHero from "../../components/dashboard/BalanceHero";
import IncomeExpenseChart from "../../components/charts/IncomeExpenseChart";
import CategoryBreakdownChart from "../../components/charts/CategoryBreakdownChart";
import RecentLedger from "../../components/dashboard/RecentLedger";
import Button from "../../components/common/Button";

export default function DashboardPage() {
  const { user } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { summary, monthly, recent, loadingSummary, loadingMonthly, error, refresh } =
    useDashboard(year, month);

  const years = [];
  for (let y = now.getFullYear() - 3; y <= now.getFullYear() + 1; y++) {
    years.push(y);
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Financial Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {user?.name}&apos;s Ledger
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={refresh} aria-label="Refresh dashboard">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
          <Link to="/transactions/new">
            <Button variant="accent" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New transaction
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-crimson-deep/30 bg-crimson-tint px-4 py-3 text-sm font-medium text-crimson-deep"
        >
          {error}
        </div>
      )}

      {/* Overall Balance Hero */}
      <BalanceHero summary={summary} loading={loadingSummary} />

      {/* Monthly Analysis Section */}
      <section aria-label="Monthly Financial Summary" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">Monthly Breakdown</h2>
            <p className="text-xs text-muted">
              Cashflow and category expenditure for {MONTH_NAMES[month - 1]} {year}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="dash-month" className="sr-only">
              Month
            </label>
            <select
              id="dash-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="rounded-lg border border-hairline bg-paper px-3 py-1.5 text-sm font-medium text-ink"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>

            <label htmlFor="dash-year" className="sr-only">
              Year
            </label>
            <select
              id="dash-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="rounded-lg border border-hairline bg-paper px-3 py-1.5 text-sm font-medium text-ink"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Monthly summary strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-hairline bg-paper p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Monthly Income
            </p>
            <p className="mt-1 font-money text-xl font-bold text-emerald-deep">
              {formatINR(monthly?.monthlyIncome ?? 0)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {monthly?.incomeTransactionCount ?? 0} entries
            </p>
          </div>
          <div className="sm:border-l sm:border-hairline sm:pl-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Monthly Expenses
            </p>
            <p className="mt-1 font-money text-xl font-bold text-crimson-deep">
              {formatINR(monthly?.monthlyExpenses ?? 0)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {monthly?.expenseTransactionCount ?? 0} entries
            </p>
          </div>
          <div className="sm:border-l sm:border-hairline sm:pl-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Monthly Net
            </p>
            <p
              className={`mt-1 font-money text-xl font-bold ${
                (monthly?.monthlyBalance ?? 0) >= 0 ? "text-ink" : "text-crimson-deep"
              }`}
            >
              {formatINR(monthly?.monthlyBalance ?? 0)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {MONTH_NAMES[month - 1]} {year}
            </p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-hairline bg-paper p-6 shadow-xs">
            <h3 className="mb-4 text-sm font-bold text-ink">Income vs. Expenses</h3>
            <IncomeExpenseChart monthly={monthly} loading={loadingMonthly} />
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-hairline bg-paper p-6 shadow-xs">
            <h3 className="mb-4 text-sm font-bold text-ink">Expense Breakdown by Category</h3>
            <CategoryBreakdownChart
              breakdown={monthly?.categoryBreakdown ?? []}
              totalExpenses={monthly?.monthlyExpenses ?? 0}
              loading={loadingMonthly}
            />
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <RecentLedger items={recent} loading={loadingSummary} />
    </div>
  );
}
