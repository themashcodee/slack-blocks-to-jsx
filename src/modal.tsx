import { useCallback, useRef } from "react";
import { BlockList, useActiveTheme } from "./block_list";
import { PlainText } from "./components/composition_objects";
import { ElementState, GlobalProvider, ViewState } from "./store";
import { Block, TextObject } from "./types";
import { decodeSlackText, merge_classes } from "./utils";
import { safeUrl } from "./utils/safe_url";
import type { MessageProps } from "./message";

export type ModalView = {
  /** Accepted so a `views.open` payload can be passed as is. */
  type?: "modal";
  title: TextObject<"plain_text">;
  /** The primary button. Omit it and the footer only shows the close button, as in Slack. */
  submit?: TextObject<"plain_text">;
  /** The secondary button. Defaults to "Cancel". */
  close?: TextObject<"plain_text">;
  /** Disables the submit button. */
  submit_disabled?: boolean;
  blocks: Block[];
};

export type ModalProps = Pick<
  MessageProps,
  "theme" | "data" | "hooks" | "urlTransform" | "className" | "style"
> & {
  view: ModalView;
  /** App icon shown left of the title. */
  logo?: string;
  /**
   * Gets Slack's `view.state`: the current value of every element that has a `block_id` and an
   * `action_id`, including untouched initial values.
   */
  onSubmit?: (state: ViewState) => void;
  /** Called by both the header X and the footer close button. */
  onClose?: () => void;
};

/**
 * Slack's modal chrome around `view.blocks`. A plain box, not a portal or overlay: the host
 * decides where it sits. The body scrolls once the box hits its max height.
 */
export const Modal = (props: ModalProps) => {
  const { view, logo, theme, data, hooks, urlTransform, className = "", style } = props;
  const activeTheme = useActiveTheme(theme);
  // The logo is an <img src> sink like any other: it follows the host's urlTransform.
  const safe_logo = logo ? (urlTransform ?? safeUrl)(logo, "image") : undefined;

  // ponytail: a ref, not state: values are only read on submit, so typing never re-renders the modal
  // Null-prototype maps: block_id and action_id come from the rendered blocks, and a key like
  // "__proto__" or "constructor" must stay a plain key, never reach Object.prototype.
  const values = useRef<ViewState["values"]>(Object.create(null));
  const reportState = useCallback(
    (block_id: string, action_id: string, state: ElementState | null) => {
      const block = (values.current[block_id] = Object.prototype.hasOwnProperty.call(
        values.current,
        block_id,
      )
        ? values.current[block_id]
        : Object.create(null));
      if (state) block[action_id] = state;
      else {
        delete block[action_id];
        if (!Object.keys(block).length) delete values.current[block_id];
      }
    },
    [],
  );

  return (
    <GlobalProvider data={data} hooks={hooks} urlTransform={urlTransform} reportState={reportState}>
      <div id="slack_blocks_to_jsx" data-theme={activeTheme}>
        <div
          role="dialog"
          aria-label={decodeSlackText(view.title.text)}
          className={merge_classes([
            "slack_blocks_to_jsx styles_enabled slack_blocks_to_jsx__modal",
            "flex flex-col w-full max-w-[520px] max-h-[85vh] overflow-hidden rounded-lg",
            "border border-solid border-black-primary.3 dark:border-dark-border",
            "bg-white-primary text-black-primary dark:bg-dark-bg-primary dark:text-dark-text-primary",
            "shadow-[0_18px_48px_0_rgba(0,0,0,0.35)]",
            className,
          ])}
          style={style}
        >
          <div className="flex items-center gap-3 px-6 py-5 shrink-0 slack_blocks_to_jsx__modal_header">
            {safe_logo && <img src={safe_logo} alt="" className="w-6 h-6 rounded shrink-0" />}
            <h2 className="grow font-black text-[22px] leading-7 truncate">
              <PlainText data={view.title} />
            </h2>
            <button
              type="button"
              aria-label="Close"
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded text-black-secondary dark:text-dark-text-secondary hover:bg-gray-secondary dark:hover:bg-dark-bg-secondary"
              onClick={props.onClose}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grow min-h-0 overflow-y-auto px-6 pb-4 slack_blocks_to_jsx__modal_body">
            <BlockList blocks={view.blocks} />
          </div>

          <div className="flex justify-end gap-3 px-6 py-4 shrink-0 border-0 border-t border-solid border-gray-primary dark:border-dark-border slack_blocks_to_jsx__modal_footer">
            <button
              type="button"
              className="h-9 min-w-[80px] px-3 rounded font-bold text-[15px] border border-solid border-black-primary.3 dark:border-dark-border text-black-primary dark:text-dark-text-primary"
              onClick={props.onClose}
            >
              <PlainText data={view.close ?? { type: "plain_text", text: "Cancel" }} />
            </button>

            {view.submit && (
              <button
                type="button"
                disabled={view.submit_disabled}
                className="h-9 min-w-[80px] px-3 rounded font-bold text-[15px] bg-green-primary text-white-primary disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() =>
                  props.onSubmit?.({ values: JSON.parse(JSON.stringify(values.current)) })
                }
              >
                <PlainText data={view.submit} />
              </button>
            )}
          </div>
        </div>
      </div>
    </GlobalProvider>
  );
};
