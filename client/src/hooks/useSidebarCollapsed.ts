import { useCallback, useState } from "react";

const STORAGE_KEY = "sidebar-collapsed";

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    // Storage can be blocked (private mode, disabled cookies)
    return false;
  }
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readStored);

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore: the toggle still works for this session
      }
      return next;
    });
  }, []);

  return { collapsed, toggle };
}
