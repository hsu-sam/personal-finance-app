import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebouncedValue } from "./useDebouncedValue";

/**
 * Search, sort, filters and page kept in the URL, so a refresh, the back
 * button and shared links keep them. The search box updates the URL 300 ms
 * after typing stops.
 */
export const useListUrlState = () => {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  /** Any change other than the page itself starts again from page 1. */
  const update = useCallback(
    (changes: Record<string, string | null>, replace = false) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          if (!("page" in changes)) next.delete("page");
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput.trim());

  // The URL changed without typing (back button, a link): show its search.
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    if (search !== searchInput.trim()) setSearchInput(search);
  }

  useEffect(() => {
    // Typing shouldn't fill the history with one entry per word.
    if (debouncedSearch !== search) {
      update({ search: debouncedSearch || null }, true);
    }
    // Only a new debounced value should write to the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  return { params, update, search, searchInput, setSearchInput, page };
};
