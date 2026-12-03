import { api } from "./lib";

export const getUser = async () =>
  (await api.get("/v1/users/me")).data.data.user;
