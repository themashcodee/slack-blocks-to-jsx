import * as React from "react";

let next_id = 0;
// React 17 has no useId; a per-mount counter is unique per instance (not stable across SSR).
const useCounterId = () => React.useState(() => `sbtj-${++next_id}`)[0];

/**
 * An id unique to this element instance, for DOM ids, label `htmlFor` and radio group names.
 * action_id is only unique per block, and two mounted views can render identical blocks.
 */
export const useInstanceId: () => string =
  (React as { useId?: () => string }).useId ?? useCounterId;
