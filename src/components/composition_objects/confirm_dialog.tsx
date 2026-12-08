import React, { useEffect, useRef, useState } from "react";
import type { ConfirmDialogObject } from "../../types";
import { PlainText, TextObject } from "./text_object";
import { activeElementOf, isEventInside, merge_classes } from "../../utils";

type ConfirmDialogProps = {
  data: ConfirmDialogObject;
  onConfirm: () => void;
  onCancel: () => void;
};

let dialog_count = 0;

type OpenDialog = { panel: () => HTMLElement | null; focus_first: () => void };
// Open dialogs per document, oldest first. Only the newest one holds focus, so two dialogs open
// at once (two previews, or one opened from behind another) never fight over it. Per document: a
// dialog in an iframe cannot see focus moves in the parent page, so it must not disarm its trap.
const stacks = new WeakMap<Document, OpenDialog[]>();

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const { data, onConfirm, onCancel } = props;
  const { title, text, confirm, deny, style } = data;
  const panel_ref = useRef<HTMLDivElement>(null);
  const deny_ref = useRef<HTMLButtonElement>(null);
  // The dialog only ever renders after a user interaction, never on the server, so a client-side
  // id is hydration-safe and exists from the first render (useInstanceId has none on React 17
  // until after mount, which would leave the dialog unnamed when it takes focus).
  const [n] = useState(() => ++dialog_count);
  const id = `sbtj-confirm-${n}`;

  // Focus moves into the dialog on open and back to the opener on close (when it still exists).
  useEffect(() => {
    // the panel's own root: inside a shadow root, document.activeElement is only the host
    const opener = activeElementOf(panel_ref.current);
    // the dialog's own cancel button, never whatever a link hook rendered in the message
    const first = () => deny_ref.current?.focus();
    const entry = { panel: () => panel_ref.current, focus_first: first };
    const doc = panel_ref.current?.ownerDocument ?? document;
    const open_dialogs = stacks.get(doc) ?? [];
    stacks.set(doc, open_dialogs);
    open_dialogs.push(entry);
    first();
    // Focus stays inside the newest dialog for its lifetime, even when something behind it calls
    // .focus() (a block with focus_on_load mounted meanwhile, say). Older dialogs stand aside.
    const keep_inside = (e: FocusEvent) => {
      if (open_dialogs[open_dialogs.length - 1] !== entry) return;
      if (!isEventInside(e, panel_ref.current)) first();
    };
    // Also on the panel's shadow root: a focus move between two elements inside the same shadow
    // tree never reaches the document as a change.
    const root = panel_ref.current?.getRootNode();
    const targets: Array<Document | ShadowRoot> =
      root && root !== doc ? [doc, root as ShadowRoot] : [doc];
    targets.forEach((t) => t.addEventListener("focusin", keep_inside as EventListener));
    return () => {
      targets.forEach((t) => t.removeEventListener("focusin", keep_inside as EventListener));
      const was_top = open_dialogs[open_dialogs.length - 1] === entry;
      open_dialogs.splice(open_dialogs.indexOf(entry), 1);
      // An older dialog closing under a newer one leaves focus alone.
      if (!was_top) return;
      const below = open_dialogs[open_dialogs.length - 1];
      // Back to the opener, unless a dialog is still open and the opener is not inside it.
      if (opener?.isConnected && (!below || below.panel()?.contains(opener))) opener.focus();
      else below?.focus_first();
    };
  }, []);

  // Escape cancels; Tab cycles between the dialog's own buttons, so nothing behind it (such as a
  // modal's Submit) is reachable while a choice is pending.
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      // only this dialog: not also a host <dialog> (or anything else) Escape would close
      e.preventDefault();
      return onCancel();
    }
    if (e.key !== "Tab") return;
    // every tabbable in the dialog (a link in the message too), in DOM order
    // ...skipping what the host took out of the tab order (tabIndex -1), disabled or hidden
    const items = Array.from(
      panel_ref.current?.querySelectorAll<HTMLElement>(TABBABLE) ?? [],
    ).filter(
      (el) => el.tabIndex >= 0 && !el.hasAttribute("disabled") && !el.closest("[hidden], [inert]"),
    );
    const i = items.indexOf(activeElementOf(panel_ref.current) as HTMLElement);
    const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
    e.preventDefault();
    items[next]?.focus();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center slack_blocks_to_jsx__confirm_dialog"
      // A later dialog paints above an earlier one, matching focus (the newest holds it), so the
      // pointer and the keyboard always act on the same dialog.
      // ponytail: z-index only orders dialogs sharing a stacking context; a host ancestor with
      // its own z-index/transform needs a portal into one shared overlay layer instead.
      style={{ zIndex: 50 + n }}
    >
      {/* the backdrop covers the viewport, so it is what an outside click lands on */}
      <div
        className="absolute inset-0 bg-black-primary/50 dark:bg-black-primary/70"
        onClick={onCancel}
      />

      <div
        ref={panel_ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        onKeyDown={onKeyDown}
        className="relative z-10 w-full max-w-[400px] bg-white-primary dark:bg-dark-bg-secondary rounded-lg shadow-lg border border-gray-primary dark:border-dark-border"
      >
        <div className="px-5 pt-4 pb-3 border-b border-gray-primary dark:border-dark-border">
          <div
            id={`${id}-title`}
            className="font-semibold text-black-primary dark:text-dark-text-primary"
          >
            <PlainText data={title} />
          </div>
        </div>

        <div
          id={`${id}-text`}
          className="px-5 py-4 text-small text-black-primary dark:text-dark-text-primary"
        >
          <TextObject data={text} />
        </div>

        <div className="flex justify-end gap-2 px-5 pb-4">
          <button
            type="button"
            className="px-3 py-1.5 text-small font-semibold rounded border border-black-primary.3 dark:border-dark-border text-black-primary dark:text-dark-text-primary hover:bg-gray-100 dark:hover:bg-dark-bg-secondary"
            ref={deny_ref}
            onClick={onCancel}
          >
            <PlainText data={deny} />
          </button>

          <button
            type="button"
            className={merge_classes([
              "px-3 py-1.5 text-small font-semibold rounded",
              style === "danger"
                ? "bg-red-primary text-white-primary"
                : "bg-green-primary text-white-primary",
            ])}
            onClick={onConfirm}
          >
            <PlainText data={confirm} />
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Holds a choice until the user confirms it. `ask(intent)` applies it at once without `confirm`,
 * otherwise shows the dialog. Only the intent is stored, never a callback: on confirm it goes to
 * the `apply` of the current render, so it sees the current hooks, options and selection (and
 * `apply` drops it if they no longer allow it). A pending choice dies when `confirm` is removed or
 * `identity` (the element's definition, as a structural key such as `JSON.stringify([...])`)
 * changes, so it can never be revived later.
 * Render `dialog` next to the element.
 */
export function useConfirm<T>(
  confirm: ConfirmDialogObject | undefined,
  apply: (intent: T) => void,
  identity = "",
) {
  const [pending, setPending] = useState<{ intent: T; identity: string } | null>(null);
  const ask = (intent: T) => (confirm ? setPending({ intent, identity }) : apply(intent));

  const dialog =
    pending && confirm && pending.identity === identity ? (
      <ConfirmDialog
        data={confirm}
        onConfirm={() => {
          setPending(null);
          apply(pending.intent);
        }}
        onCancel={() => setPending(null)}
      />
    ) : null;
  if (pending && !dialog) setPending(null);

  return [ask, dialog] as const;
}
