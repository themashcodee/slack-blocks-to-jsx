import { useEffect, useRef } from "react";
import type { RadioButtonsElement as RadioButtonsElementType } from "../../types";
import { useGlobalData } from "../../store";
import { useInstanceId, useResettableState } from "../../utils";
import { TextObject } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type RadioButtonsElementProps = {
  data: RadioButtonsElementType;
  block_id?: string;
};

export const RadioButtonsElement = (props: RadioButtonsElementProps) => {
  const { action_id, options, initial_option, focus_on_load, confirm } = props.data;
  const initial_value = initial_option?.value || "";
  const [selected, setSelected] = useResettableState(initial_value, initial_value);
  const { hooks } = useGlobalData();
  const inputRef = useRef<HTMLInputElement>(null);
  const uid = useInstanceId();
  const [ask, confirm_dialog] = useConfirm(confirm);

  useEffect(() => {
    if (focus_on_load && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focus_on_load]);

  return (
    <div id={action_id} className="my-1 flex w-full slack_blocks_to_jsx__radio_buttons_element">
      <fieldset className="flex flex-col gap-2">
        {options.map((option, i) => {
          const { text, value, description } = option;

          return (
            <label
              key={i}
              className="flex cursor-pointer items-baseline gap-3 select-none"
              htmlFor={`${uid}-${i}`}
            >
              <div>
                <input
                  type="radio"
                  ref={i === 0 ? inputRef : undefined}
                  id={`${uid}-${i}`}
                  // Instance-scoped: action_id is only unique per block, and two mounted views
                  // can render the same blocks. The payload still reports the block's own ids.
                  name={uid}
                  // Controlled: until a confirm is accepted the previous option stays checked.
                  checked={selected === value}
                  onChange={() =>
                    ask(() => {
                      setSelected(value);
                      hooks.onAction?.({
                        type: "radio_buttons",
                        block_id: props.block_id,
                        action_id,
                        selected_option: option,
                      });
                    })
                  }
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
