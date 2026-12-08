import { useState } from "react";

/**
 * `useState` that resets to `initial` whenever `key` changes, so an element follows a new
 * `initial_option` / `initial_options` / `initial_value` from the host. Adjusts during render
 * (React's documented pattern) instead of in an effect, so the stale value never paints.
 */
export const useResettableState = <T>(initial: T, key: string) => {
  const [state, setState] = useState(initial);
  const [prev_key, setPrevKey] = useState(key);

  if (key !== prev_key) {
    setPrevKey(key);
    setState(initial);
  }

  return [state, setState] as const;
};
