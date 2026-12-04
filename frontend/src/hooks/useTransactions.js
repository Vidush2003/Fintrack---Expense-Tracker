import { useCallback, useEffect, useState } from "react";
import {
  listIncome,
  listIncomeCategories,
  createIncome,
  updateIncome,
  deleteIncome,
} from "../api/income.api";
import {
  listExpenses,
  listExpenseCategories,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api/expense.api";
import { getErrorMessage } from "../utils/errors";

export function useTransactions({ month = "", category = "", typeFilter = "all" } = {}) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (month) params.month = month;
      if (category) params.category = category;

      const [incomes, expenses, incCats, expCats] = await Promise.all([
        typeFilter === "expense" ? Promise.resolve([]) : listIncome(params),
        typeFilter === "income" ? Promise.resolve([]) : listExpenses(params),
        listIncomeCategories(),
        listExpenseCategories(),
      ]);

      const merged = [
        ...incomes.map((i) => ({ ...i, type: "income" })),
        ...expenses.map((e) => ({ ...e, type: "expense" })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));

      setItems(merged);
      setCategories(Array.from(new Set([...incCats, ...expCats])).sort());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load transactions."));
    } finally {
      setLoading(false);
    }
  }, [month, category, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const addTransaction = useCallback(
    async (type, payload) => {
      const created =
        type === "income" ? await createIncome(payload) : await createExpense(payload);
      await load();
      return created;
    },
    [load],
  );

  const editTransaction = useCallback(
    async (type, id, payload) => {
      const updated =
        type === "income"
          ? await updateIncome(id, payload)
          : await updateExpense(id, payload);
      await load();
      return updated;
    },
    [load],
  );

  const removeTransaction = useCallback(async (type, id) => {
    if (type === "income") {
      await deleteIncome(id);
    } else {
      await deleteExpense(id);
    }
    setItems((prev) => prev.filter((item) => !(item.id === id && item.type === type)));
  }, []);

  return {
    items,
    categories,
    loading,
    error,
    reload: load,
    addTransaction,
    editTransaction,
    removeTransaction,
  };
}
