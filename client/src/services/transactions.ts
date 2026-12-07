import type {
  TransactionPayload,
  TransactionQuery,
  TransactionResponse,
  TransactionsResponse,
} from "../types/transaction";
import { api } from "./lib";

export const getTransactions = async ({
  search,
  sort,
  category,
  page,
}: TransactionQuery) =>
  (
    await api.get<TransactionsResponse>("/v1/transactions", {
      params: {
        ...(search && { search }),
        sort,
        ...(category && { category }),
        page,
      },
    })
  ).data.data;

export const createTransaction = async (body: TransactionPayload) =>
  (await api.post<TransactionResponse>("/v1/transactions", body)).data.data;

export const updateTransaction = async (
  id: string,
  body: Partial<TransactionPayload>,
) =>
  (await api.patch<TransactionResponse>(`/v1/transactions/${id}`, body)).data
    .data;

export const deleteTransaction = async (id: string) => {
  await api.delete(`/v1/transactions/${id}`);
};
