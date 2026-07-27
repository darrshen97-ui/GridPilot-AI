import { useEffect, useState } from "react";

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/* Shared breakpoints: compact = phone (stacked layouts, drawer sidebar),
 * narrow = small tablet (drawer sidebar, two-pane still allowed). */
export const useIsCompact = () => useMediaQuery("(max-width: 700px)");
export const useIsNarrow = () => useMediaQuery("(max-width: 980px)");
