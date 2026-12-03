import { api } from "./lib";

export const getUser = async () => (await api.get("/users/me")).data.data.user;
