import * as React from "react";

let next_id = 0;

// React 17 has no useId. Every instance renders without an id first, on the server, while
// hydrating and on a client-only mount alike, so the markup never depends on what mounted before
// (another root may hydrate later). The id is assigned after this instance mounts.
const useFallbackId = (): string | undefined => {
  const [id, setId] = React.useState<string | undefined>(undefined);
  React.useEffect(() => setId(`sbtj-${++next_id}`), []);
  return id;
};

/**
 * An id unique to this element instance, used for radio group names: action_id is only unique
 * per block, and two mounted views can render identical blocks. `React.useId` where available
 * (SSR-stable); on React 17 it is `undefined` until the element mounts.
 */
export const useInstanceId: () => string | undefined =
  (React as { useId?: () => string }).useId ?? useFallbackId;
