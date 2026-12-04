import { apiClient } from "./axios";

export async function fetchDashboardSummary() {
  const { data } = await apiClient.get("/dashboard/summary");
  return data;
}

export async function fetchMonthlySummary({ year, month }) {
  const { data } = await apiClient.get("/dashboard/monthly", {
    params: { year, month },
  });
  return data;
}
