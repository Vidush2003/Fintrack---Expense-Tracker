import { apiClient } from "./axios";

export async function listExpenses(params = {}) {
  const query = {};
  if (params.month) query.month = params.month;
  if (params.category) query.category = params.category;
  const { data } = await apiClient.get("/expenses", { params: query });
  return data;
}

export async function listExpenseCategories() {
  const { data } = await apiClient.get("/expenses/categories");
  return data;
}

export async function createExpense(payload) {
  const { data } = await apiClient.post("/expenses", payload);
  return data;
}

export async function updateExpense(id, payload) {
  const { data } = await apiClient.patch(`/expenses/${id}`, payload);
  return data;
}

export async function deleteExpense(id) {
  await apiClient.delete(`/expenses/${id}`);
}
