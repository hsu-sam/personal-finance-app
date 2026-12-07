import type { MeResponse, User } from "../types/usert";
import { api } from "./lib";

export const getUser = async () =>
  (await api.get<MeResponse>("/v1/users/me")).data.data.user;

export type NotificationsPayload = {
  email?: boolean;
  whatsapp?: { enabled?: boolean; phone?: string };
};

export const updateNotifications = async (body: NotificationsPayload) =>
  (
    await api.patch<{ data: { user: User } }>(
      "/v1/users/me/notifications",
      body,
    )
  ).data.data.user;
