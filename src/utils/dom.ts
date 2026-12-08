/**
 * Whether `e` happened inside `el`, also across shadow roots: a document-level listener sees an
 * event from inside a shadow tree retargeted to the host, so `contains(e.target)` would say "outside".
 */
export const isEventInside = (e: Event, el: Element | null) =>
  !!el &&
  (typeof e.composedPath === "function"
    ? e.composedPath().includes(el)
    : el.contains(e.target as Node));

/** The focused element of `el`'s own root (its shadow root when rendered in one, else the document). */
export const activeElementOf = (el: Element | null) =>
  ((el?.getRootNode() as Document | ShadowRoot | undefined) ?? document)
    .activeElement as HTMLElement | null;
