import type { ButtonElement as ButtonElementType } from "../../types";
import { useGlobalData } from "../../store";
import { merge_classes } from "../../utils";
import { PlainText } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type TextObjectProps = {
  data: ButtonElementType;
  block_id?: string;
};

export const ButtonElement = (props: TextObjectProps) => {
  const { text, action_id, url, value, style, accessibility_label, confirm } = props.data;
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
          "px-2 pt-0 pb-[1px] text-small h-[28px] min-w-[56px] border rounded whitespace-nowrap font-semibold",
          "slack_blocks_to_jsx__button_element",
          style === "primary"
            ? "bg-green-primary text-white-primary"
            : style === "danger"
              ? "bg-red-primary text-white-primary"
              : "border-black-primary.3 text-black-primary dark:border-dark-border dark:text-dark-text-primary",
        ])}
        onClick={() => ask(undefined)}
      >
        {/* plain_text only: literal, so a URL-shaped label is never a link inside the button */}
        <PlainText data={text} />
      </button>

      {confirm_dialog}
    </>
  );
};
