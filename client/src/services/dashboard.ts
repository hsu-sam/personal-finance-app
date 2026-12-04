import { api } from "./lib";
import type { SummaryResponse } from "../types/dashboard";

export const getSummary = async () =>
  (await api.get<SummaryResponse>("/v1/transactions/summary")).data.data;
