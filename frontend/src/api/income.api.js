import { apiClient } from "./axios";

export async function listIncome(params = {}) {
  const query = {};
  if (params.month) query.month = params.month;
  if (params.category) query.category = params.category;
  const { data } = await apiClient.get("/income", { params: query });
  return data;
}

export async function listIncomeCategories() {
  const { data } = await apiClient.get("/income/categories");
  return data;
}

export async function createIncome(payload) {
  const { data } = await apiClient.post("/income", payload);
  return data;
}

export async function updateIncome(id, payload) {
  const { data } = await apiClient.patch(`/income/${id}`, payload);
  return data;
}

export async function deleteIncome(id) {
  await apiClient.delete(`/income/${id}`);
}
