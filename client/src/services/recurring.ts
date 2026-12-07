import type {
  PayResponse,
  RecurringHistory,
  RecurringListResponse,
  RecurringPayload,
  RecurringQuery,
  RecurringResponse,
} from "../types/recurring";
import { api } from "./lib";

export const getRecurring = async ({
  kind,
  search,
  sort,
  filter,
  page,
  limit,
}: RecurringQuery) =>
  (
    await api.get<RecurringListResponse>("/v1/recurring", {
      params: { kind, ...(search && { search }), sort, filter, page, limit },
    })
  ).data.data;

export const createRecurring = async (body: RecurringPayload) =>
  (await api.post<RecurringResponse>("/v1/recurring", body)).data.data.item;

export const updateRecurring = async (id: string, body: RecurringPayload) =>
  (await api.patch<RecurringResponse>(`/v1/recurring/${id}`, body)).data.data
    .item;

export const payRecurring = async (id: string) =>
  (await api.post<PayResponse>(`/v1/recurring/${id}/pay`)).data.data;

export const getRecurringHistory = async (id: string) =>
  (await api.get<{ data: RecurringHistory }>(`/v1/recurring/${id}/history`))
    .data.data;

export const deleteRecurring = async (id: string) => {
  await api.delete(`/v1/recurring/${id}`);
};
