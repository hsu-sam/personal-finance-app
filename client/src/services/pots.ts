import { api } from "./lib";
import type {
  PotPayload,
  TransferPotPayload,
  PotResponse,
  PotsResponse,
} from "../types/pots";

export const getPots = async () =>
  (await api.get<PotsResponse>("/v1/pots")).data.data;

export const createPots = async (body: PotPayload) =>
  (await api.post<PotResponse>("/v1/pots", body)).data;

export const updatePot = async (id: string, body: Partial<PotPayload>) =>
  (await api.patch<PotResponse>(`/v1/pots/${id}`, body)).data;

export const depositPot = async (id: string, body: TransferPotPayload) =>
  (await api.post<PotResponse>(`/v1/pots/${id}/deposit`, body)).data;

export const withdrawPot = async (id: string, body: TransferPotPayload) =>
  (await api.post<PotResponse>(`/v1/pots/${id}/withdraw`, body)).data;

export const deletePot = async (id: string) =>
  (await api.delete<PotResponse>(`/v1/pots/${id}`)).data;
