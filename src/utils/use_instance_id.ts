import { useEffect, useState } from "react";

let next_id = 0;

/**
 * An id unique to this element instance on the page, used for radio group names: action_id is
 * only unique per block, and two mounted views can render identical blocks.
 *
 * Not `React.useId`: it is only unique within one root, so two independently hydrated roots
 * (two server-rendered Modals, say) got the same radio group name and the browser joined their
 * groups. Instead every instance renders without an id first (on the server, while hydrating and
 * on a client-only mount alike, so the markup never depends on what mounted before) and gets a
 * page-unique one after it mounts. Works the same on React 17, which has no useId.
 */
export const useInstanceId = (): string | undefined => {
  const [id, setId] = useState<string | undefined>(undefined);
  useEffect(() => setId(`sbtj-${++next_id}`), []);
  return id;
};
