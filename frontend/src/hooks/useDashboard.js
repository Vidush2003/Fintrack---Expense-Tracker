import { useCallback, useEffect, useState } from "react";
import { fetchDashboardSummary, fetchMonthlySummary } from "../api/dashboard.api";
import { listIncome } from "../api/income.api";
import { listExpenses } from "../api/expense.api";
import { getErrorMessage } from "../utils/errors";

export function useDashboard(year, month) {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingMonthly, setLoadingMonthly] = useState(true);
  const [error, setError] = useState("");

  const loadOverall = useCallback(async () => {
    setLoadingSummary(true);
    setError("");
    try {
      const [sumData, incomes, expenses] = await Promise.all([
        fetchDashboardSummary(),
        listIncome(),
        listExpenses(),
      ]);
      setSummary(sumData);

      const merged = [
        ...incomes.map((item) => ({ ...item, type: "income" })),
        ...expenses.map((item) => ({ ...item, type: "expense" })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));

      setRecent(merged.slice(0, 6));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard summary."));
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  const loadMonthly = useCallback(async () => {
    setLoadingMonthly(true);
    try {
      const data = await fetchMonthlySummary({ year, month });
      setMonthly(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load monthly summary."));
    } finally {
      setLoadingMonthly(false);
    }
  }, [year, month]);

  useEffect(() => {
    loadOverall();
  }, [loadOverall]);

  useEffect(() => {
    loadMonthly();
  }, [loadMonthly]);

  return {
    summary,
    monthly,
    recent,
    loadingSummary,
    loadingMonthly,
    error,
    refresh: () => {
      loadOverall();
      loadMonthly();
    },
  };
}
