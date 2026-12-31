import { authClient } from "./auth-client";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export async function getJwtToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    return null;
  }
  return data.token;
}

export async function authFetch(path, options = {}) {
  const token = await getJwtToken();
  const headers = {
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
}

export function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `BDT ${num.toLocaleString("en-BD")}`;
}

export function formatDate(dateValue) {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getDashboardHome(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}
