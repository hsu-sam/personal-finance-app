import { isAxiosError } from "axios";

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
};

const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

export function getErrorMessage(
  error: unknown,
  fallback = DEFAULT_MESSAGE,
): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data;
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message;

    if (message?.trim()) return message;
    if (data?.error?.trim()) return data.error;

    if (!error.response) {
      return error.code === "ECONNABORTED"
        ? "The request timed out. Please try again."
        : "Unable to reach the server. Check your connection.";
    }

    return fallback;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
