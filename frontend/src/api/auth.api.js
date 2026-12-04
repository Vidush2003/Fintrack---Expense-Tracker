import { apiClient } from "./axios";

export async function registerUser(payload) {
  const { data } = await apiClient.post("/auth/register", payload, { _skipAuth: true });
  return data;
}

export async function loginUser(payload) {
  const { data } = await apiClient.post("/auth/login", payload, { _skipAuth: true });
  return data;
}

export async function logoutUser(RefreshToken) {
  await apiClient.post("/auth/logout", { RefreshToken }, { _skipAuth: true });
}

export async function fetchMe() {
  const { data } = await apiClient.get("/auth/me");
  return data;
}
