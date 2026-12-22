import { useEffect, useLayoutEffect, useState } from "react";

/**
 * False on the server and in the first client render, true from then on. For text only the viewer's
 * browser can know (its time zone, its clock): render something both sides agree on until it flips.
 * It flips in a layout effect, so a client-only mount never paints the first version.
 */
export const useMounted = () => {
  const [mounted, setMounted] = useState(false);
  // decided per call: the server has no window, and tests may define one after import
  (typeof window === "undefined" ? useEffect : useLayoutEffect)(() => setMounted(true), []);
  return mounted;
};
