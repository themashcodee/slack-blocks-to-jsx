import type { ButtonElement as ButtonElementType } from "../../types";
import { useGlobalData } from "../../store";
import { merge_classes } from "../../utils";
import { PlainText } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type TextObjectProps = {
  data: ButtonElementType;
  block_id?: string;
  /** Slack drops the minimum width inside a card and shortens a long label to fit the row. */
  in_card?: boolean;
};

const BUTTON_CLASSES = {
  default:
    "px-2 pt-0 pb-[1px] text-small h-[28px] min-w-[56px] border rounded whitespace-nowrap font-semibold",
  card: "block px-2 pt-0 pb-[1px] text-small h-[28px] min-w-0 max-w-full rounded whitespace-normal font-bold hover:shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]",
};

const STYLE_CLASSES = {
  default: {
    primary: "bg-green-primary text-white-primary",
    danger: "bg-red-primary text-white-primary",
    none: "border-black-primary.3 text-black-primary dark:border-dark-border dark:text-dark-text-primary",
  },
  card: {
    primary: "bg-green-primary dark:bg-[rgb(23,126,86)] text-white-primary",
    danger: "bg-red-primary dark:bg-[rgb(211,48,93)] text-white-primary",
    none: "border border-[rgba(94,93,96,0.45)] dark:border-[rgba(121,124,129,0.5)] bg-white-primary dark:bg-dark-bg-primary text-black-primary dark:text-white-secondary hover:bg-white-secondary dark:hover:bg-dark-bg-secondary",
  },
};

export const ButtonElement = (props: TextObjectProps) => {
  const { text, action_id, url, value, style, accessibility_label, confirm } = props.data;
  const variant = props.in_card ? "card" : "default";
  const { hooks, urlTransform } = useGlobalData();

  // With onAction the host owns navigation: report the url, never open it. Either way only a url
  // that passed urlTransform leaves the library.
  const activate = () => {
    const safe_url = urlTransform(url, "link");
    if (hooks.onAction) {
      hooks.onAction({
        type: "button",
        block_id: props.block_id,
        action_id,
        ...(value === undefined ? {} : { value }),
        ...(safe_url ? { url: safe_url } : {}),
      });
      return;
    }
    // noopener: the new tab gets no `window.opener` handle back to the host page.
    if (safe_url) window.open(safe_url, "_blank", "noopener,noreferrer");
  };

  // A changed url or value cancels a pending confirm: the user never agreed to the new target or
  // item, and activate() would report the current one.
  const [ask, confirm_dialog] = useConfirm(
    confirm,
    activate,
    JSON.stringify([action_id, url, value]),
  );

  return (
    <>
      <button
        type="button"
        id={action_id}
        aria-label={accessibility_label}
        className={merge_classes([
          BUTTON_CLASSES[variant],
          "slack_blocks_to_jsx__button_element",
          STYLE_CLASSES[variant][
            style === "primary" ? "primary" : style === "danger" ? "danger" : "none"
          ],
        ])}
        onClick={() => ask(undefined)}
      >
        {/* plain_text only: literal, so a URL-shaped label is never a link inside the button */}
        {props.in_card ? (
          <span className="line-clamp-1">
            <PlainText data={text} />
          </span>
        ) : (
          <PlainText data={text} />
        )}
      </button>

      {confirm_dialog}
    </>
  );
};
