import { API_BASE_URL } from "../constants/app";
import type { OverviewResponse, FinanceResponse } from "../types";

export async function fetchOverview(): Promise<OverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/overview`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Overview request failed: ${response.status}`);
  }

  return response.json() as Promise<OverviewResponse>;
}

export async function fetchFinance(): Promise<FinanceResponse> {
  const response = await fetch(`${API_BASE_URL}/finance`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Finance request failed: ${response.status}`);
  }

  return response.json() as Promise<FinanceResponse>;
}
