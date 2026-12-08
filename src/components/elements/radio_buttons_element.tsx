import { useEffect, useRef } from "react";
import type { RadioButtonsElement as RadioButtonsElementType } from "../../types";
import { useElementState, useGlobalData } from "../../store";
import { knownOption, useInstanceId, useResettableState } from "../../utils";
import { TextObject } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type RadioButtonsElementProps = {
  /** the parent input block's label: names the group */
  label?: string;
  data: RadioButtonsElementType;
  block_id?: string;
};

export const RadioButtonsElement = (props: RadioButtonsElementProps) => {
  const { action_id, options, initial_option, focus_on_load, confirm } = props.data;
  const initial_value = initial_option?.value || "";
  const [stored, setSelected] = useResettableState(initial_value, initial_value);
  // A removed option is dropped for good, so it cannot come back selected if restored later.
  const selected = options.some((o) => o.value === stored) ? stored : "";
  if (selected !== stored) setSelected(selected);
  const { hooks } = useGlobalData();
  const inputRef = useRef<HTMLInputElement>(null);
  // The native radio group must be instance-scoped: action_id is only unique per block, and two
  // mounted views can render the same blocks. The payload still reports the block's own ids.
  const group_name = useInstanceId();

  // Runs with the current render's options and hooks, also when a confirm is accepted later.
  const apply = (value: string) => {
    const option = options.find((o) => o.value === value);
    if (!option) return; // the host removed it while the confirm was open
    setSelected(value);
    publish({ type: "radio_buttons", selected_option: knownOption(option) });
    hooks.onAction?.({
      type: "radio_buttons",
      block_id: props.block_id,
      action_id,
      selected_option: knownOption(option),
    });
  };
  const chosen = options.find((o) => o.value === selected);
  const publish = useElementState(props.block_id, action_id, {
    type: "radio_buttons",
    selected_option: chosen ? knownOption(chosen) : null,
  });
  const [ask, confirm_dialog] = useConfirm(
    confirm,
    apply,
    JSON.stringify([action_id, initial_value]),
  );

  useEffect(() => {
    if (focus_on_load && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focus_on_load]);

  return (
    <div id={action_id} className="my-1 flex w-full slack_blocks_to_jsx__radio_buttons_element">
      <fieldset
        className="flex flex-col gap-2"
        aria-label={props.label?.trim() || "Choose an option"}
      >
        {options.map((option, i) => {
          const { text, value, description } = option;

          return (
            // The label wraps its input, so it needs no id/htmlFor that could collide.
            <label key={i} className="flex cursor-pointer items-baseline gap-3 select-none">
              <div>
                <input
                  type="radio"
                  ref={i === 0 ? inputRef : undefined}
                  name={group_name}
                  // Controlled: until a confirm is accepted the previous option stays checked.
                  checked={selected === value}
                  onChange={() => ask(value)}
                />
              </div>

              <div>
                <TextObject data={text} />
                {description && (
                  <TextObject
                    className="text-black-secondary dark:text-dark-text-secondary"
                    data={description}
                  />
                )}
              </div>
            </label>
          );
        })}
      </fieldset>

      {confirm_dialog}
    </div>
  );
};
