import { api } from "./lib";
import type { PotsResponse } from "../types/pots";

export const getPots = async () =>
  (await api.get<PotsResponse>("/v1/pots")).data.data;
