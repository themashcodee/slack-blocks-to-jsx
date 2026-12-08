import { useEffect, useRef, useState } from "react";
import type { OverflowMenuElement as OverflowMenuElementType, TextObject } from "../../types";
import { useGlobalData } from "../../store";
import { isEventInside } from "../../utils";
import { PlainText } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type OverflowMenuElementProps = {
  block_id?: string;
  data: OverflowMenuElementType;
};

// Only a text object's declared fields: unknown extras in the block JSON never reach the payload.
const knownText = ({ type, text, emoji, verbatim }: TextObject): TextObject =>
  ({
    type,
    text,
    ...(emoji === undefined ? {} : { emoji }),
    ...(verbatim === undefined ? {} : { verbatim }),
  }) as TextObject;

export const OverflowMenuElement = (props: OverflowMenuElementProps) => {
  const { action_id, options, confirm } = props.data;
  const [visible, setVisible] = useState(false);
  const { hooks, urlTransform } = useGlobalData();

  const root_ref = useRef<HTMLDivElement>(null);
  const trigger_ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Containment, not ids: a mousedown on an option's text must not close the menu before the
    // option's click fires.
    const handleClickOutside = (e: MouseEvent) => {
      if (!isEventInside(e, root_ref.current)) setVisible(false);
    };

    // the document the element lives in: a preview rendered into an iframe has its own
    const doc = root_ref.current?.ownerDocument ?? document;
    doc.addEventListener("mousedown", handleClickOutside);

    return () => {
      doc.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Runs with the current render's options and hooks, also when a confirm is accepted later: an
  // option the host removed meanwhile is dropped. Same url rule as a button: with onAction the
  // host owns navigation.
  const apply = (value: string) => {
    const option = options.slice(0, 5).find((o) => o.value === value);
    if (!option) return;
    const safe_url = urlTransform(option.url, "link");
    if (hooks.onAction) {
      hooks.onAction({
        type: "overflow",
        block_id: props.block_id,
        action_id,
        // Only the option's known fields, with its url replaced by the filtered one (or
        // dropped): no field of the payload carries a url that failed urlTransform, including
        // unknown extras in the block JSON.
        selected_option: {
          text: knownText(option.text),
          value: option.value,
          ...(option.description ? { description: knownText(option.description) } : {}),
          url: safe_url,
        },
        ...(safe_url ? { url: safe_url } : {}),
      });
    } else if (safe_url) {
      window.open(safe_url, "_blank", "noopener,noreferrer");
    }
  };
  const [ask, confirm_dialog] = useConfirm(
    confirm,
    apply,
    JSON.stringify([action_id, options.map((o) => [o.value, o.url])]),
  );

  return (
    <div
      ref={root_ref}
      id={action_id}
      className="relative inline-flex slack_blocks_to_jsx__overflow_menu_element"
      // Tab past the last option moves focus out: the popup closes with it. Only a real focus
      // destination counts; a click elsewhere is the mousedown listener's.
      onBlur={(e) => {
        if (visible && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node))
          setVisible(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && visible) {
          // an open popup consumes Escape; once closed, Escape is the host's again
          e.preventDefault();
          e.stopPropagation();
          setVisible(false);
          trigger_ref.current?.focus();
        }
      }}
    >
      <button
        type="button"
        id={`overflow_menu_button_${action_id}`}
        ref={trigger_ref}
        aria-expanded={visible}
        className="flex items-center justify-center w-7 h-7 rounded border border-black-primary.3 dark:border-dark-border text-black-primary dark:text-dark-text-primary hover:bg-gray-100 dark:hover:bg-dark-bg-secondary"
        onClick={() => setVisible((prev) => !prev)}
        aria-label="More options"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          viewBox="0 0 16 16"
          className="w-4 h-4"
        >
          <circle cx="8" cy="3" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="8" cy="13" r="1.5" />
        </svg>
      </button>

      {visible && (
        <div
          id={`overflow_menu_popup_${action_id}`}
          className="absolute top-[30px] right-0 bg-white-secondary dark:bg-dark-bg-secondary border border-gray-primary dark:border-dark-border rounded-[6px] shadow-custom_shadow-1 w-[200px] max-h-[240px] overflow-auto py-1 z-20"
        >
          <div className="flex flex-col">
            {options.slice(0, 5).map((option, i) => (
              // Native buttons: Tab reaches them, Enter/Space choose.
              <button
                type="button"
                key={i}
                className="w-full text-left h-7 px-4 flex items-center select-none cursor-pointer text-small hover:bg-blue-primary hover:text-white-primary focus:bg-blue-primary focus:text-white-primary focus:outline-none dark:hover:bg-dark-link text-black-primary dark:text-dark-text-primary"
                onClick={() => {
                  setVisible(false);
                  trigger_ref.current?.focus();
                  ask(option.value);
                }}
              >
                {/* plain_text only: literal, so no link inside the option button */}
                <PlainText data={option.text} />
              </button>
            ))}
          </div>
        </div>
      )}

      {confirm_dialog}
    </div>
  );
};
