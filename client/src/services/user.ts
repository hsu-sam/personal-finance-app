import type { Currency } from "../utils/money";
import type { MeResponse, User } from "../types/usert";
import { api } from "./lib";

export const getUser = async () =>
  (await api.get<MeResponse>("/v1/users/me")).data.data.user;

export type NotificationsPayload = { email: boolean };

export const updateNotifications = async (body: NotificationsPayload) =>
  (
    await api.patch<{ data: { user: User } }>(
      "/v1/users/me/notifications",
      body,
    )
  ).data.data.user;

export const updateCurrency = async (currency: Currency) =>
  (
    await api.patch<{ data: { user: User } }>("/v1/users/me/currency", {
      currency,
    })
  ).data.data.user;
