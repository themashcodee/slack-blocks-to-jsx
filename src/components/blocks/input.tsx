import { Fragment } from "react";
import { elementKey, getElementComponent } from "..";
import { InputBlock } from "../../types";
import { decodeSlackText } from "../../utils";
import { PlainText, TextObject } from "../composition_objects";

type InputProps = {
  data: InputBlock;
};

// Elements that accept a dispatch_action_config, so pressing enter can dispatch an action.
const TEXT_INPUTS = ["plain_text_input", "email_text_input", "url_text_input", "number_input"];

export const Input = (props: InputProps) => {
  const { element: given_element, label, block_id, hint, optional, dispatch_action } = props.data;

  // Keyed by action_id like actions-block children: a different element in the same block is a
  // new field, never one that inherits the previous field's typed value.
  const element = given_element ? (
    <Fragment key={elementKey(given_element, 0)}>
      {getElementComponent(given_element, block_id, decodeSlackText(label.text))}
    </Fragment>
  ) : null;

  // Slack shows the enter hint only when enter actually dispatches an action. Here it is Slack's
  // visual hint only: the renderer has no Enter action (onAction reports every change instead).
  const triggers =
    given_element && "dispatch_action_config" in given_element
      ? given_element.dispatch_action_config?.trigger_actions_on
      : undefined;
  const show_enter_hint =
    dispatch_action === true &&
    !!given_element &&
    TEXT_INPUTS.includes(given_element.type) &&
    (!triggers || triggers.includes("on_enter_pressed"));

  return (
    <div
      id={block_id}
      className="mt-2 mb-1 text-primary slack_blocks_to_jsx__input flex w-full text-black-primary dark:text-dark-text-primary"
    >
      <div className="grow">
        <div className="flex flex-col gap-2">
          <div className="font-bold dark:text-dark-text-primary slack_blocks_to_jsx__input_label">
            <PlainText data={label} />
            {optional && (
              <span className="font-normal text-black-secondary dark:text-dark-text-secondary">
                {" "}
                (optional)
              </span>
            )}
          </div>

          <div className="mb-1 flex flex-col gap-1">
            <div className="relative shrink-0">{element}</div>

            {(hint || show_enter_hint) && (
              <div className="text-black-secondary dark:text-dark-text-secondary text-small flex gap-1">
                {hint && (
                  <div className="inline">
                    <TextObject data={hint} />
                  </div>
                )}

                {show_enter_hint && <p>↵ Please 'enter' to submit</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
