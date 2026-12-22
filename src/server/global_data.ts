import type { GlobalStore } from "../store/useGlobalContext";

/**
 * The server entry's store. Server components have no context, so `Message` sets the store, draws
 * the whole message in one synchronous pass, and puts the previous one back.
 */
let current: GlobalStore | undefined;

export const withGlobalData = <T>(store: GlobalStore, draw: () => T): T => {
  const previous = current;
  current = store;
  try {
    return draw();
  } finally {
    current = previous;
  }
};

export const useGlobalData = (): GlobalStore => {
  if (current === undefined) throw new Error("Slack blocks must be drawn inside Message");
  return current;
};

export const useElementState = () => () => {};
