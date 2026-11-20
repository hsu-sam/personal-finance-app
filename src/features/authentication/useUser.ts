// TODO: replace this stub with the real session lookup (API / auth provider).
// For now a user is "signed in" when localStorage has
// auth-user = {"role":"authenticated"}.
type User = { role: string };

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem("auth-user");
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function useUser() {
  const user = readStoredUser();

  return {
    isLoading: false,
    user,
    isAuthenticated: user?.role === "authenticated",
  };
}
