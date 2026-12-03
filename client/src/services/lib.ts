import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error?.config?.url ?? "";
    const isAuthRequest =
      url.endsWith("/auth/login") || url.endsWith("/users/me");

    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      window.location.pathname !== "/login"
    ) {
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);
