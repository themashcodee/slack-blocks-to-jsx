import type { KeyboardEvent } from "react";

/**
 * onKeyDown for single-line inputs: Enter has no action in the renderer, so it must not submit a
 * <form> the host renders the preview in. An IME uses Enter to commit its composition; leave that.
 */
export const preventEnterSubmit = (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) e.preventDefault();
};
