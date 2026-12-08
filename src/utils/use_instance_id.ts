import * as React from "react";

let next_id = 0;
// Becomes true after the first client effect. Effects never run on the server, so there it stays
// false and every render is deterministic.
let hydrated = false;

// React 17 has no useId. Server render and hydration render no id (so the markup matches); the
// id is assigned in an effect after mount. Mounts after that get one immediately.
const useFallbackId = (): string | undefined => {
  const [id, setId] = React.useState(() => (hydrated ? `sbtj-${++next_id}` : undefined));
  React.useEffect(() => {
    hydrated = true;
    if (id === undefined) setId(`sbtj-${++next_id}`);
  }, []);
  return id;
};

/**
 * An id unique to this element instance, used for radio group names: action_id is only unique
 * per block, and two mounted views can render identical blocks. `React.useId` where available
 * (SSR-stable); on React 17 it is `undefined` until the element mounts.
 */
export const useInstanceId: () => string | undefined =
  (React as { useId?: () => string }).useId ?? useFallbackId;
