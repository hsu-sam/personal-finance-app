import { api } from "./lib";
import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  ResetPasswordPayload,
  SignupPayload,
} from "../types/auth";

export const signup = async (body: SignupPayload) =>
  (await api.post<MessageResponse>("/v1/users/signup", body)).data;

export const login = async (body: LoginPayload) =>
  (await api.post<AuthResponse>("/v1/users/login", body)).data;

export const logout = async () =>
  (await api.post<MessageResponse>("/v1/users/logout")).data;

export const forgotPassword = async (body: ForgotPasswordPayload) =>
  (await api.post<MessageResponse>("/v1/users/forgot-password", body)).data;

export const resetPassword = async ({
  token,
  ...body
}: ResetPasswordPayload & { token: string }) =>
  (
    await api.patch<MessageResponse>(
      `/v1/users/reset-password/${encodeURIComponent(token)}`,
      body,
    )
  ).data;

export const verifyEmail = async (token: string) =>
  (
    await api.patch<AuthResponse>(
      `/v1/users/verify-email/${encodeURIComponent(token)}`,
    )
  ).data;
