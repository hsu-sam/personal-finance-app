import type { BudgetPayload, BudgetsResponse } from "../types/budget";
import { api } from "./lib";

export const getBudget = async () =>
  (await api.get<BudgetsResponse>("/v1/budgets")).data.data;

export const createBudget = async (body: BudgetPayload) =>
  (await api.post<BudgetsResponse>("/v1/budgets", body)).data;

export const updateBudget = async (id: string, body: Partial<BudgetPayload>) =>
  (await api.patch<BudgetsResponse>(`/v1/budgets/${id}`, body)).data;

export const deleteBudget = async (id: string) =>
  (await api.delete<BudgetsResponse>(`/v1/budgets/${id}`)).data;
